-- 0039: offline bills + udhaar payments. ADDITIVE and re-runnable.
--  * save_bill: optional p.made_at (the time the bill was made on the phone; trusted only within the last 48 h), returns customer_id.
--  * pay_udhaar(p jsonb): log_payment with client_key (never saved twice) and made_at. log_payment stays as it was.
--  * sync_flags: things to check after two phones worked offline (stock below zero, same payment twice, a "new" name that already existed:
--    names are unique per shop, so that bill goes to the existing person's khata and the owner confirms it).
--    Only items that came in from an offline phone (made_at sent) raise flags. resolve_flag(): the one-tap fixes.

alter table public.udhaar_entries add column if not exists client_key text;
create unique index if not exists udhaar_store_client_key_uq on public.udhaar_entries (store_id, client_key) where client_key is not null;

create table if not exists public.sync_flags (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  kind text not null check (kind in ('neg_stock', 'dup_payment', 'dup_customer')),
  item_id uuid references public.items(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete cascade,
  other_id uuid,           -- dup_customer: the bill that went to the existing name
  entry_id bigint,         -- dup_payment: the later payment (udhaar_entries.id)
  amount numeric,
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolution text
);
alter table public.sync_flags add column if not exists entry_id bigint;
create index if not exists sync_flags_open_idx on public.sync_flags (store_id) where resolved_at is null;
alter table public.sync_flags enable row level security;
drop policy if exists sync_flags_read on public.sync_flags;
create policy sync_flags_read on public.sync_flags for select using (store_id = (select public.my_store_id()) or (select public.is_admin()));

-- The phone's own time for an offline entry; anything missing, in the future or older than 48 h falls back to now.
create or replace function public._made_at(v text) returns timestamptz language plpgsql stable set search_path = '' as $$
declare t timestamptz;
begin
  begin t := nullif(v, '')::timestamptz; exception when others then return now(); end;
  if t is null or t > now() + interval '5 minutes' or t < now() - interval '48 hours' then return now(); end if;
  return t;
end $$;

create or replace function public.save_bill(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  s uuid := public._store(); c uuid; b uuid; l jsonb; it uuid; sub numeric := 0; disc numeric := round(coalesce((p->>'discount')::numeric, 0));
  q numeric; pr numeric; known boolean; unrec boolean := false; tok text; tot numeric; fam text;
  ck text := nullif(left(p->>'client_key', 80), '');
  mid text;
  offline boolean := nullif(p->>'made_at', '') is not null;   -- 0039
  at timestamptz := public._made_at(p->>'made_at');           -- 0039
  left_stock numeric; dup uuid;
begin
  if ck is not null then
    select b0.id, b0.share_token, b0.total, b0.has_unrecorded, b0.customer_id into b, tok, tot, unrec, c
      from public.bills b0 where b0.store_id = s and b0.client_key = ck;
    if b is not null then
      return jsonb_build_object('bill_id', b, 'share_token', tok, 'total', tot, 'has_unrecorded', unrec, 'customer_id', c,
        'balance', (select balance from public.customer_balances where id = c));
    end if;
    unrec := false; c := null; tot := null;
  end if;
  if jsonb_array_length(coalesce(p->'lines','[]')) = 0 then raise exception 'no_lines'; end if;
  if p->>'pay' not in ('cash','upi','udhaar') then raise exception 'bad_pay'; end if;
  -- 0039: a name added as new on an offline phone may exist by now (the other phone added it). Names are unique per shop,
  -- so the bill goes to that person (never stuck in the phone's queue) and the owner confirms it on the check list.
  if offline and coalesce((p->>'new_customer')::boolean, false) then
    select o.id into dup from public.customers o where o.store_id = s and lower(o.name) = lower(trim(p->>'customer'))
      and coalesce(lower(o.tag), '') = coalesce(lower(nullif(trim(p->>'tag'), '')), '');
    if dup is not null then p := p - 'new_customer' || jsonb_build_object('customer_id', dup); end if;
  end if;
  c := public.bill_customer(p);
  if p->>'pay' = 'udhaar' and c is null then raise exception 'udhaar_needs_customer'; end if;
  insert into public.bills (store_id, customer_id, pay, subtotal, discount, total, voice_text, client_key, created_at)
  values (s, c, p->>'pay', 0, 0, 0, left(p->>'voice_text', 500), ck, at)
  on conflict (store_id, client_key) where client_key is not null do nothing
  returning id, share_token into b, tok;
  if b is null then
    select b0.id, b0.share_token, b0.total, b0.has_unrecorded, b0.customer_id into b, tok, tot, unrec, c
      from public.bills b0 where b0.store_id = s and b0.client_key = ck;
    return jsonb_build_object('bill_id', b, 'share_token', tok, 'total', tot, 'has_unrecorded', unrec, 'customer_id', c,
      'balance', (select balance from public.customer_balances where id = c));
  end if;

  for l in select * from jsonb_array_elements(p->'lines') loop
    q := (l->>'qty')::numeric; pr := (l->>'price')::numeric;
    if q is null or q <= 0 or pr is null or pr < 0 then raise exception 'bad_line'; end if;
    it := public._item(s, l);
    fam := nullif(left(l->>'family', 80), '');
    mid := case when fam is not null then coalesce(nullif(left(l->>'catalog_id', 120), ''), fam) end;
    insert into public.bill_lines (bill_id, store_id, item_id, name, qty, unit, price, amount, variant, variant_hi, family, match_id)
      select b, s, it, i.name, q, i.unit, pr, round(q * pr), nullif(left(l->>'variant', 80), ''), nullif(left(l->>'variant_hi', 80), ''), fam, mid
      from public.items i where i.id = it;
    if fam is not null then
      insert into public.flavour_sales (store_id, family, match_id, n)
      values (s, fam, mid, 1)
      on conflict (store_id, family, match_id) do update set n = public.flavour_sales.n + 1, last_at = now();
    end if;
    sub := sub + round(q * pr);
    select stock_known into known from public.items where id = it;
    if not known then unrec := true; end if;
    update public.items set stock = stock - q where id = it returning stock into left_stock;
    insert into public.stock_moves (store_id, item_id, delta, reason, ref_id) values (s, it, -q, 'bill', b);
    -- 0039: an offline sale took a tracked item below zero (two phones sold the last packet)
    if offline and known and left_stock < 0 and not exists (select 1 from public.sync_flags f where f.store_id = s and f.item_id = it and f.kind = 'neg_stock' and f.resolved_at is null) then
      insert into public.sync_flags (store_id, kind, item_id, amount) values (s, 'neg_stock', it, left_stock);
    end if;
    update public.items set learned_price = pr
      where id = it and price is null and 3 = (
        select count(*) from (select bl.price from public.bill_lines bl join public.bills bb on bb.id = bl.bill_id
          where bl.item_id = it and bb.status = 'saved' order by bb.created_at desc limit 3) x where x.price = pr);
  end loop;

  if disc < 0 or disc > sub then raise exception 'bad_discount'; end if;
  tot := sub - disc;
  update public.bills set subtotal = sub, discount = disc, total = tot, has_unrecorded = unrec where id = b;
  if p->>'pay' = 'udhaar' then
    insert into public.udhaar_entries (store_id, customer_id, amount, kind, bill_id, created_at) values (s, c, tot, 'bill', b, at);
  end if;
  if nullif(p->>'order_id','') is not null then update public.orders set status = 'done', bill_id = b, updated_at = now() where id = (p->>'order_id')::uuid and store_id = s; update public.bills set order_id = (p->>'order_id')::uuid where id = b; end if;
  if dup is not null then insert into public.sync_flags (store_id, kind, customer_id, other_id, amount) values (s, 'dup_customer', dup, b, tot); end if;
  insert into public.usage_events (store_id, kind, meta) values (s, 'bill', jsonb_build_object('voice', p ? 'voice_text', 'offline', offline));
  return jsonb_build_object('bill_id', b, 'share_token', tok, 'total', tot, 'has_unrecorded', unrec, 'customer_id', c,
    'balance', (select balance from public.customer_balances where id = c));
end $$;

-- Udhaar payment, safe to retry: {customer_id, amount, client_key, made_at}
create or replace function public.pay_udhaar(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  s uuid := public._store(); cu uuid; amt numeric; e bigint; dup bigint;
  ck text := nullif(left(p->>'client_key', 80), '');
  offline boolean := nullif(p->>'made_at', '') is not null;
  at timestamptz := public._made_at(p->>'made_at');
begin
  begin cu := (p->>'customer_id')::uuid; amt := (p->>'amount')::numeric; exception when others then raise exception 'bad_input'; end;
  if amt is null or amt <= 0 then raise exception 'bad_amount'; end if;
  if not exists (select 1 from public.customers where id = cu and store_id = s) then raise exception 'not_found'; end if;
  insert into public.udhaar_entries (store_id, customer_id, amount, kind, client_key, created_at) values (s, cu, -amt, 'payment', ck, at)
    on conflict (store_id, client_key) where client_key is not null do nothing returning id into e;
  if e is null then
    select id, customer_id into e, cu from public.udhaar_entries where store_id = s and client_key = ck;
  else
    insert into public.usage_events (store_id, kind, meta) values (s, 'payment', jsonb_build_object('offline', offline));
    if offline then
      select u.id into dup from public.udhaar_entries u where u.store_id = s and u.customer_id = cu and u.kind = 'payment' and u.amount = -amt and u.id <> e
        and u.created_at between at - interval '15 minutes' and at + interval '15 minutes' order by u.created_at limit 1;
      if dup is not null then insert into public.sync_flags (store_id, kind, customer_id, entry_id, amount) values (s, 'dup_payment', cu, e, amt); end if;
    end if;
  end if;
  return jsonb_build_object('entry_id', e, 'customer_id', cu, 'balance', (select balance from public.customer_balances where id = cu));
end $$;

-- One-tap fixes. action: 'ok' (all kinds: leave as is), 'set' (neg_stock: real count in p_value),
-- 'remove' (dup_payment: cancel the later payment).
create or replace function public.resolve_flag(p_id uuid, p_action text, p_value numeric default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s uuid := public._store(); f public.sync_flags; cur numeric; amt numeric;
begin
  select * into f from public.sync_flags where id = p_id and store_id = s for update;
  if f.id is null then raise exception 'not_found'; end if;
  if f.resolved_at is not null then return jsonb_build_object('ok', true, 'already', true); end if;
  if p_action = 'set' and f.kind = 'neg_stock' then
    if p_value is null or p_value < 0 then raise exception 'bad_amount'; end if;
    select stock into cur from public.items where id = f.item_id and store_id = s for update;
    update public.items set stock = p_value, stock_known = true where id = f.item_id;
    insert into public.stock_moves (store_id, item_id, delta, reason) values (s, f.item_id, p_value - cur, 'count');
  elsif p_action = 'remove' and f.kind = 'dup_payment' then
    select -amount into amt from public.udhaar_entries where id = f.entry_id and store_id = s and kind = 'payment';
    if amt is not null then insert into public.udhaar_entries (store_id, customer_id, amount, kind) values (s, f.customer_id, amt, 'undo'); end if;
  elsif p_action <> 'ok' then raise exception 'bad_action';
  end if;
  update public.sync_flags set resolved_at = now(), resolution = p_action where id = f.id;
  return jsonb_build_object('ok', true);
end $$;

-- Open flags with names, for the Home "Check these" card.
create or replace function public.open_flags() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', f.id, 'kind', f.kind, 'amount', f.amount, 'at', f.created_at,
    'item', i.name, 'item_hi', i.name_hi, 'unit', i.unit, 'stock', i.stock, 'customer', c.name, 'tag', c.tag,
    'bill', case when f.kind = 'dup_customer' then f.other_id end) order by f.created_at), '[]'::jsonb)
  from public.sync_flags f
  left join public.items i on i.id = f.item_id
  left join public.customers c on c.id = f.customer_id
  where f.store_id = public._store() and f.resolved_at is null
$$;

revoke all on function public._made_at(text) from public, anon, authenticated;
revoke all on function public.pay_udhaar(jsonb), public.resolve_flag(uuid, text, numeric), public.open_flags() from public, anon;
grant execute on function public.pay_udhaar(jsonb), public.resolve_flag(uuid, text, numeric), public.open_flags() to authenticated, service_role;
revoke all on table public.sync_flags from anon;
