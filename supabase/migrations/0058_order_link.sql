-- Online orders and the shop, closer together: the phone rings again until someone answers, one basket is one order,
-- no accepting an order that changed meanwhile, less of an item or a similar one, and a later ready time.
-- Only adds; safe to re-run. Older pages keep working (new arguments have defaults).
alter table public.orders add column if not exists client_key text;
alter table public.orders add column if not exists rings int not null default 0;
alter table public.order_lines add column if not exists asked_qty numeric;
alter table public.order_lines add column if not exists asked_name text;
create unique index if not exists orders_client_key on public.orders (store_id, client_key) where client_key is not null;

-- ---------- 1. ring again 5, 12 and 20 minutes into the half hour, while the order is still unanswered ----------
create or replace function public.push_claim(p_order uuid) returns setof text language plpgsql security definer set search_path = '' as $$
declare s uuid;
begin
  update public.orders o set pushed_at = now() where o.id = p_order and o.pushed_at is null and o.status = 'new' and (o.created_at > now() - interval '15 minutes' or o.reply_by > now()) returning o.store_id into s;
  return query select p.endpoint from public.push_subs p where p.store_id = s
    and not exists (select 1 from public.store_devices d where d.session_id = p.session_id and d.revoked);
end $$;
create or replace function public._ring_orders() returns int language plpgsql security definer set search_path = '' as $$
declare r record; n int := 0;
begin
  for r in update public.orders o set rings = o.rings + 1, pushed_at = null
    where o.status = 'new' and o.reply_by > now() and o.rings < 3
      and now() >= o.reply_by - make_interval(mins => (array[25, 18, 10])[o.rings + 1])
      and exists (select 1 from public.push_subs p where p.store_id = o.store_id) returning o.id loop
    perform net.http_post(url := 'https://msqmuvqhbxyrhogbhtta.supabase.co/functions/v1/order-push', body := jsonb_build_object('order', r.id));
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public._ring_orders(), public.push_claim(uuid) from public, anon, authenticated;
grant execute on function public.push_claim(uuid) to service_role;
do $$ begin
  perform cron.schedule('ring-orders', '* * * * *', 'select public._ring_orders()');
exception when undefined_function or invalid_schema_name then raise notice 'no cron here'; end $$;

-- ---------- 2. one basket, one order ----------
drop function if exists public.place_order(text, text, text, jsonb, text);
create or replace function public.place_order(p_slug text, p_name text, p_phone text, p_lines jsonb, p_if_out text default null, p_key text default null) returns text
language plpgsql security definer set search_path = '' as $$
declare s record; o uuid; tok text; l jsonb; it record; ph text := regexp_replace(coalesce(p_phone,''), '\D', '', 'g'); n int := 0;
begin
  select * into s from public.stores where public_slug = lower(p_slug) and status = 'active';
  if s is null then raise exception 'no_store'; end if;
  if not s.online_on then raise exception 'closed'; end if;
  if length(ph) < 10 or nullif(trim(p_name),'') is null then raise exception 'need_name_phone'; end if;
  -- the same basket sent twice (bad network): the first order, not a second one. The key is made on the phone and never shown.
  if length(p_key) between 16 and 64 then
    perform pg_advisory_xact_lock(hashtextextended(p_key, 0));
    select token into tok from public.orders where store_id = s.id and client_key = p_key and phone = ph;
    if tok is not null then return tok; end if;
  end if;
  if (select count(*) from public.orders where store_id = s.id and phone = ph and status in ('new','accepted','packing','ready')) >= 3 then raise exception 'too_many'; end if;
  insert into public.orders (store_id, customer_name, phone, if_out, client_key) values (s.id, left(trim(p_name), 60), ph, case when p_if_out in ('call','similar','skip') then p_if_out end, case when length(p_key) between 16 and 64 then p_key end) returning id, token into o, tok;
  for l in select * from jsonb_array_elements(coalesce(p_lines,'[]')) loop
    select * into it from public.items where id = (l->>'item_id')::uuid and store_id = s.id and not hidden_online;
    if it is null or coalesce(it.price, it.learned_price) is null or coalesce((l->>'qty')::numeric,0) <= 0 then continue; end if;
    insert into public.order_lines (order_id, store_id, item_id, name, unit, qty, price) values (o, s.id, it.id, it.name, it.unit, least((l->>'qty')::numeric, 999), coalesce(it.price, it.learned_price));
    n := n + 1;
  end loop;
  if n = 0 then raise exception 'empty'; end if;
  insert into public.usage_events (store_id, kind) values (s.id, 'order');
  -- sponsored attribution; never let it break an order
  begin
    insert into public.sponsor_events (campaign_id, store_id, catalog_id, kind, qty, order_id)
    select x.campaign_id, s.id, x.catalog_id, 'order', ol.qty, o
    from public._sponsored(s.id) x join public.order_lines ol on ol.order_id = o and ol.item_id = x.item_id;
  exception when others then null;
  end;
  return tok;
end $$;
revoke all on function public.place_order(text, text, text, jsonb, text, text) from public;
grant execute on function public.place_order(text, text, text, jsonb, text, text) to anon, authenticated;

-- ---------- 3. accept only what was seen ----------
drop function if exists public.order_accept(uuid, int);
create or replace function public.order_accept(p_order uuid, p_min int, p_seen timestamptz default null) returns void language plpgsql security definer set search_path = '' as $$
declare s uuid := public._store(); u timestamptz;
begin
  if p_min is null or p_min not between 5 and 240 then raise exception 'bad_time'; end if;
  perform public._touch(s); -- the shop's row first, like every other save
  select updated_at into u from public.orders where id = p_order and store_id = s for update;
  if p_seen is not null and u is distinct from p_seen then raise exception 'changed'; end if;
  perform public.order_action(p_order, 'accepted', null);
  update public.orders set ready_by = now() + make_interval(mins => p_min) where id = p_order and store_id = s;
end $$;
revoke all on function public.order_accept(uuid, int, timestamptz) from public, anon;
grant execute on function public.order_accept(uuid, int, timestamptz) to authenticated;

-- ---------- 4. less of an item, or a similar one ----------
create or replace function public.order_line_set(p_line uuid, p_qty numeric, p_item uuid default null) returns void language plpgsql security definer set search_path = '' as $$
declare s uuid := public._store(); l record; i record;
begin
  perform public._touch(s);
  select ol.* into l from public.order_lines ol join public.orders o on o.id = ol.order_id
    where ol.id = p_line and ol.store_id = s and o.status in ('new','accepted','packing') for update of o, ol;
  if l is null then raise exception 'bad_step'; end if;
  if p_qty is null or p_qty <= 0 or p_qty > 999 then raise exception 'bad_qty'; end if;
  if p_item is not null and p_item is distinct from l.item_id then
    select * into i from public.items where id = p_item and store_id = s;
    if i is null or coalesce(i.price, i.learned_price) is null then raise exception 'no_price'; end if;
    update public.order_lines set item_id = i.id, name = i.name, unit = i.unit, price = coalesce(i.price, i.learned_price), qty = p_qty, available = true,
      asked_name = coalesce(asked_name, l.name), asked_qty = coalesce(asked_qty, l.qty) where id = p_line;
  else
    if p_qty > coalesce(l.asked_qty, l.qty) then raise exception 'bad_qty'; end if; -- never more than was asked
    update public.order_lines set qty = p_qty, available = true, asked_qty = coalesce(asked_qty, l.qty) where id = p_line;
  end if;
end $$;
revoke all on function public.order_line_set(uuid, numeric, uuid) from public, anon;
grant execute on function public.order_line_set(uuid, numeric, uuid) to authenticated;

-- ---------- 5. a later ready time ----------
create or replace function public.order_later(p_order uuid, p_min int) returns void language plpgsql security definer set search_path = '' as $$
declare s uuid := public._store();
begin
  if p_min is null or p_min not between 5 and 240 then raise exception 'bad_time'; end if;
  perform public._touch(s);
  update public.orders set ready_by = greatest(ready_by, now()) + make_interval(mins => p_min) where id = p_order and store_id = s and status in ('accepted','packing');
  if not found then raise exception 'bad_step'; end if;
end $$;
revoke all on function public.order_later(uuid, int) from public, anon;
grant execute on function public.order_later(uuid, int) to authenticated;

-- ---------- the customer sees what changed ----------
create or replace function public.order_status(p_token text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('store', s.name, 'slug', s.public_slug, 'phone', s.phone, 'area', s.area, 'logo', s.logo_path, 'status', o.status, 'reason', o.reason, 'name', o.customer_name, 'at', o.created_at,
    'ready_by', o.ready_by, 'reply_by', o.reply_by, 'if_out', o.if_out, 'close_at', to_char(s.close_at, 'HH24:MI'),
    'bill', b.share_token,
    'lines', (select jsonb_agg(jsonb_build_object('item_id', l.item_id, 'name', l.name, 'catalog_id', i.catalog_id, 'name_hi', i.name_hi, 'unit', l.unit, 'qty', l.qty, 'price', l.price, 'available', l.available, 'asked_qty', l.asked_qty, 'asked_name', l.asked_name) order by l.name)
              from public.order_lines l left join public.items i on i.id = l.item_id where l.order_id = o.id))
  from public.orders o join public.stores s on s.id = o.store_id left join public.bills b on b.id = o.bill_id
  where o.token = p_token and length(p_token) >= 10
$$;
