-- 0053: up to 5 phones in one shop, no double entries, no clashes. ADDITIVE and re-runnable. Run it again after live-only-functions.sql.
--  * shop_rev: one row per shop. Every save takes this row first (_touch), so two phones save one after the other and never block each other
--    half way (two bills with the same items in another order could). Its number also tells the other phones that something changed.
--  * The same thing entered twice (bill, udhaar payment, supplier bill, stock that came in): the app sends "ask"; the server then saves nothing and
--    answers with the earlier entry, the owner says "same one" or "new one", and "same_ok" saves it. A bill or payment made offline cannot ask:
--    it is saved and goes on the "Check these" list (sync_flags).
--  * shop_pulse(): the one small question an open app asks every 30 s: open online orders + the change number.
--  * Paid plans: 5 phones.
create table if not exists public.shop_rev (
  store_id uuid primary key references public.stores(id) on delete cascade,
  rev bigint not null default 1
);
alter table public.shop_rev enable row level security;   -- no policy: only the functions below read it
revoke all on table public.shop_rev from public, anon, authenticated;

create or replace function public._touch(p_store uuid) returns void language sql security definer set search_path = '' as $$
  insert into public.shop_rev (store_id) values (p_store) on conflict (store_id) do update set rev = public.shop_rev.rev + 1
$$;

-- What the app needs to ask "is this the same one?"
create or replace function public._twin(p_bill uuid, p_total numeric, p_at timestamptz, p_by uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('bill_id', p_bill, 'total', p_total, 'secs', greatest(0, extract(epoch from now() - p_at))::int,
    'by', (select st.name from public.store_staff st where st.user_id = p_by and st.user_id is distinct from auth.uid()))
$$;
-- The items of a bill as one comparable text, with or without quantities.
create or replace function public._lines_key(p_bill uuid, p_qty boolean) returns text language sql stable security definer set search_path = '' as $$
  select string_agg(x.item_id::text || case when p_qty then ':' || trim_scale(x.q)::text else '' end, ',' order by x.item_id)
  from (select l.item_id, sum(l.qty) q from public.bill_lines l where l.bill_id = p_bill group by l.item_id) x
$$;

alter table public.sync_flags drop constraint if exists sync_flags_kind_check;
alter table public.sync_flags add constraint sync_flags_kind_check check (kind in ('neg_stock', 'dup_payment', 'dup_customer', 'dup_bill'));

create or replace function public.save_bill(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  s uuid := public._store(); c uuid; b uuid; l jsonb; it uuid; sub numeric := 0; disc numeric := round(coalesce((p->>'discount')::numeric, 0));
  q numeric; pr numeric; known boolean; unrec boolean := false; tok text; tot numeric; fam text;
  ck text := nullif(left(p->>'client_key', 80), '');
  mid text;
  offline boolean := nullif(p->>'made_at', '') is not null;   -- 0039
  at timestamptz := public._made_at(p->>'made_at');           -- 0039
  left_stock numeric; dup uuid; tw record; ask boolean := coalesce((p->>'ask')::boolean, false); same_ok boolean := coalesce((p->>'same_ok')::boolean, false); -- 0053
begin
  perform public._touch(s);   -- 0053: the shop's phones save one after the other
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
  -- 0053: this online order already has a bill (the other phone made it)
  if nullif(p->>'order_id','') is not null then
    select b1.id, b1.total, b1.created_at, b1.by_user into tw from public.bills b1 where b1.order_id = (p->>'order_id')::uuid and b1.store_id = s and b1.status = 'saved' limit 1;
    if tw.id is not null then
      if ask and not same_ok then raise exception 'same_bill' using detail = public._twin(tw.id, tw.total, tw.created_at, tw.by_user) || '{"order":true}'; end if;
      p := p - 'order_id';   -- a second bill on purpose: the order keeps its first one
    end if;
  end if;
  -- 0039, 0053: a name added as new may exist by now (the other phone added it). Names are unique per shop,
  -- so the bill goes to that person (never refused) and the owner confirms it on the check list.
  if coalesce((p->>'new_customer')::boolean, false) then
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
  -- 0053: the same bill made twice? A named customer: the same items within 15 minutes (one item only: also the same total). A walk-in: the same 2 or more items, quantities and total within 3 minutes.
  if (ask or offline) and not same_ok then
    select t.id, t.total, t.created_at, t.by_user into tw from public.bills t
     where t.store_id = s and t.status = 'saved' and t.id <> b and t.customer_id is not distinct from c
       and t.created_at between at - case when c is null then interval '3 minutes' else interval '15 minutes' end and at + case when c is null then interval '3 minutes' else interval '15 minutes' end
       and case when c is null then t.total = tot and jsonb_array_length(p->'lines') > 1 else t.total = tot or jsonb_array_length(p->'lines') > 1 end
       and public._lines_key(t.id, c is null) = public._lines_key(b, c is null)
     order by t.created_at desc limit 1;
    if tw.id is not null then
      if ask then raise exception 'same_bill' using detail = public._twin(tw.id, tw.total, tw.created_at, tw.by_user); end if; -- everything above is taken back
      insert into public.sync_flags (store_id, kind, customer_id, other_id, amount) values (s, 'dup_bill', c, b, tot);
    end if;
  end if;
  if p->>'pay' = 'udhaar' then
    insert into public.udhaar_entries (store_id, customer_id, amount, kind, bill_id, created_at) values (s, c, tot, 'bill', b, at);
  end if;
  if nullif(p->>'order_id','') is not null then update public.orders set status = 'done', bill_id = b, updated_at = now() where id = (p->>'order_id')::uuid and store_id = s; update public.bills set order_id = (p->>'order_id')::uuid where id = b; end if;
  if dup is not null then insert into public.sync_flags (store_id, kind, customer_id, other_id, amount) values (s, 'dup_customer', dup, b, tot); end if;
  insert into public.usage_events (store_id, kind, meta) values (s, 'bill', jsonb_build_object('voice', p ? 'voice_text', 'offline', offline));
  return jsonb_build_object('bill_id', b, 'share_token', tok, 'total', tot, 'has_unrecorded', unrec, 'customer_id', c,
    'balance', (select balance from public.customer_balances where id = c));
end $$;

create or replace function public.pay_udhaar(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  s uuid := public._store(); cu uuid; amt numeric; e bigint; dup bigint; dup_at timestamptz; -- 0053
  ck text := nullif(left(p->>'client_key', 80), '');
  offline boolean := nullif(p->>'made_at', '') is not null;
  at timestamptz := public._made_at(p->>'made_at');
begin
  perform public._touch(s);
  begin cu := (p->>'customer_id')::uuid; amt := (p->>'amount')::numeric; exception when others then raise exception 'bad_input'; end;
  if amt is null or amt <= 0 then raise exception 'bad_amount'; end if;
  if not exists (select 1 from public.customers where id = cu and store_id = s) then raise exception 'not_found'; end if;
  insert into public.udhaar_entries (store_id, customer_id, amount, kind, client_key, created_at) values (s, cu, -amt, 'payment', ck, at)
    on conflict (store_id, client_key) where client_key is not null do nothing returning id into e;
  if e is null then
    select id, customer_id into e, cu from public.udhaar_entries where store_id = s and client_key = ck;
  else
    insert into public.usage_events (store_id, kind, meta) values (s, 'payment', jsonb_build_object('offline', offline));
    -- 0053: the same amount from the same person within 15 minutes: ask, or (made offline) put it on the check list
    if (offline or coalesce((p->>'ask')::boolean, false)) and not coalesce((p->>'same_ok')::boolean, false) then
      select u.id, u.created_at into dup, dup_at from public.udhaar_entries u where u.store_id = s and u.customer_id = cu and u.kind = 'payment' and u.amount = -amt and u.id <> e
        and u.created_at between at - interval '15 minutes' and at + interval '15 minutes' order by u.created_at limit 1;
      if dup is not null and not offline then raise exception 'same_pay' using detail = public._twin(null, amt, dup_at, null); end if;
      if dup is not null then insert into public.sync_flags (store_id, kind, customer_id, entry_id, amount) values (s, 'dup_payment', cu, e, amt); end if;
    end if;
  end if;
  return jsonb_build_object('entry_id', e, 'customer_id', cu, 'balance', (select balance from public.customer_balances where id = cu));
end $$;

create or replace function public.resolve_flag(p_id uuid, p_action text, p_value numeric default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s uuid := public._store(); f public.sync_flags; cur numeric; amt numeric;
begin
  perform public._touch(s);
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
  elsif p_action = 'remove' and f.kind = 'dup_bill' then
    if not public._may('undo') then raise exception 'staff' using errcode = '42501', hint = 'undo'; end if;
    if exists (select 1 from public.bills where id = f.other_id and store_id = s and status = 'saved') then perform public.undo_bill(f.other_id); end if;
  elsif p_action <> 'ok' then raise exception 'bad_action';
  end if;
  update public.sync_flags set resolved_at = now(), resolution = p_action where id = f.id;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.open_flags() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', f.id, 'kind', f.kind, 'amount', f.amount, 'at', f.created_at,
    'item', i.name, 'item_hi', i.name_hi, 'unit', i.unit, 'stock', i.stock, 'customer', c.name, 'tag', c.tag,
    'bill', case when f.kind in ('dup_customer', 'dup_bill') then f.other_id end) order by f.created_at), '[]'::jsonb)
  from public.sync_flags f
  left join public.items i on i.id = f.item_id
  left join public.customers c on c.id = f.customer_id
  where f.store_id = public._store() and f.resolved_at is null
$$;

-- A supplier's bill typed or photographed twice: same supplier and total within 3 days.
create or replace function public._twin_receipt(p_store uuid, p jsonb) returns void language plpgsql stable security definer set search_path = '' as $$
declare t record; tot numeric := coalesce((p->>'total')::numeric, 0);
begin
  if not coalesce((p->>'ask')::boolean, false) or tot <= 0 then return; end if;
  select e.amount, e.created_at into t from public.supplier_entries e join public.suppliers x on x.id = e.supplier_id
   where e.store_id = p_store and e.kind = 'receipt' and e.amount = tot and lower(x.name) = lower(trim(coalesce(p->>'supplier', ''))) and e.created_at > now() - interval '3 days'
   order by e.created_at desc limit 1;
  if found then raise exception 'same_receipt' using detail = public._twin(null, t.amount, t.created_at, null); end if;
end $$;
-- Stock added twice: the same items in the same quantities within 15 minutes.
create or replace function public._twin_stock(p_store uuid, p jsonb) returns void language plpgsql stable security definer set search_path = '' as $$
declare ids uuid[]; k text; n int; t timestamptz;
begin
  if not coalesce((p->>'ask')::boolean, false) or coalesce(p->>'reason', 'stock_in') <> 'stock_in' then return; end if;
  select array_agg(x.id), string_agg(x.id::text || ':' || trim_scale(x.q)::text, ',' order by x.id, x.q), count(*) filter (where x.id is null) into ids, k, n from (
    select coalesce((select i.id from public.items i where i.store_id = p_store and i.id = nullif(l->>'item_id', '')::uuid),
                    (select i.id from public.items i where i.store_id = p_store and i.catalog_id = nullif(l->>'catalog_id', '')),
                    (select i.id from public.items i where i.store_id = p_store and lower(i.name) = lower(l->>'name') limit 1)) id, (l->>'qty')::numeric q
    from jsonb_array_elements(coalesce(p->'lines', '[]')) l) x;
  if n > 0 then return; end if;   -- an item the shop never had: not the same entry
  select m.created_at into t from public.stock_moves m where m.store_id = p_store and m.item_id = any (ids) and m.reason = 'stock_in' and m.created_at > now() - interval '15 minutes'
   group by m.created_at having string_agg(m.item_id::text || ':' || trim_scale(m.delta)::text, ',' order by m.item_id, m.delta) = k order by m.created_at desc limit 1;
  if t is not null then raise exception 'same_stock' using detail = public._twin(null, null, t, null); end if;
end $$;

-- Every other save takes the shop's row first too. Patched in place, so the newest version of each function is kept.
do $$ declare f record; d text; x text; begin
  for f in select p.oid, p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'
    and p.proname in ('add_stock','save_receipt','undo_bill','undo_action','return_items','set_stock','stock_check','order_action','order_line_available','pay_supplier','add_customer','log_payment',
      'damage_add','damage_set','rate_alert_close','setup_items','set_costs','gst_make') loop
    d := pg_get_functiondef(f.oid);
    x := case f.proname when 'save_receipt' then E'  perform public._twin_receipt(s, p);\n' when 'add_stock' then E'  perform public._twin_stock(s, p);\n' else '' end;
    if position('public._touch(' in d) = 0 then execute regexp_replace(d, E'\nbegin\n', E'\nbegin\n  perform public._touch(s);\n' || x, 'i'); end if;
  end loop;
end $$;

-- Prices, names and phone numbers are changed straight in the tables: these take the shop's row first too (before any item is held, so nothing can block).
create or replace function public._rev_stmt() returns trigger language plpgsql security definer set search_path = '' as $$
declare s uuid := public.my_store_id();   -- null for the server itself (admin, a customer's page)
begin if s is not null then perform public._touch(s); end if; return null; end $$;
drop trigger if exists rev_items on public.items;
create trigger rev_items before update of price, name, name_hi, hidden_online on public.items for each statement execute function public._rev_stmt();
drop trigger if exists rev_customers on public.customers;
create trigger rev_customers before update of name, phone, tag on public.customers for each statement execute function public._rev_stmt();

create or replace function public.shop_pulse() returns jsonb language sql stable security definer set search_path = '' as $$
  with s as (select public._store() as id)
  select jsonb_build_object('rev', coalesce((select r.rev from public.shop_rev r where r.store_id = s.id), 0),
    'orders', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'status', o.status)) from public.orders o
      where o.store_id = s.id and o.status in ('new','accepted','packing','ready','billing')), '[]'::jsonb)) from s
$$;

update public.plans set limits = limits || '{"phones": 5}' where id in ('pilot_pro', 'plus', 'pro') and (limits->>'phones')::int < 5;

revoke all on function public._touch(uuid), public._twin(uuid, numeric, timestamptz, uuid), public._lines_key(uuid, boolean), public._twin_receipt(uuid, jsonb), public._twin_stock(uuid, jsonb), public._rev_stmt(), public.shop_pulse() from public, anon, authenticated;
grant execute on function public.shop_pulse() to authenticated, service_role;
