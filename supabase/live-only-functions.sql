-- Functions that were first created straight on the live database (Nov 2026) and were missing from supabase/migrations.
-- Copied from the live database on 22 Dec 2026, unchanged. Live already has them: do NOT need to run there.
-- For a rebuild from zero: run after 0011 (they use columns from 0005, 0008 and 0011).
create or replace function public.add_customer(p_name text, p_phone text, p_tag text, p_opening numeric) returns uuid language plpgsql security definer set search_path = '' as $$
declare s uuid := public._store(); v uuid;
begin
  if nullif(trim(p_name),'') is null then raise exception 'no_name'; end if;
  insert into public.customers (store_id, name, phone, tag) values (s, trim(p_name), nullif(trim(p_phone),''), nullif(trim(p_tag),'')) returning id into v;
  if coalesce(p_opening,0) <> 0 then insert into public.udhaar_entries (store_id, customer_id, amount, kind) values (s, v, p_opening, 'opening'); end if;
  return v;
exception when unique_violation then raise exception 'same_name';
end $$;

create or replace function public.day_summary(p_from date, p_to date) returns jsonb language sql stable security definer set search_path = '' as $$
  with s as (select public.my_store_id() as id),
  b as (select bb.* from public.bills bb, s where bb.store_id = s.id and bb.status = 'saved'
        and (bb.created_at at time zone 'Asia/Kolkata')::date between p_from and p_to),
  u as (select uu.* from public.udhaar_entries uu, s where uu.store_id = s.id and uu.kind = 'payment'
        and (uu.created_at at time zone 'Asia/Kolkata')::date between p_from and p_to)
  select jsonb_build_object(
    'sales', coalesce((select sum(total) from b), 0),
    'cash', coalesce((select sum(total) from b where pay = 'cash'), 0),
    'upi', coalesce((select sum(total) from b where pay = 'upi'), 0),
    'udhaar_given', coalesce((select sum(total) from b where pay = 'udhaar'), 0),
    'udhaar_collected', coalesce((select -sum(amount) from u), 0),
    'bills', (select count(*) from b),
    'days', (select count(distinct (created_at at time zone 'Asia/Kolkata')::date) from b),
    'busy_hour', (select extract(hour from created_at at time zone 'Asia/Kolkata')::int from b group by 1 order by count(*) desc limit 1),
    'supplier_due', (select sum(e.amount) from public.supplier_entries e, s where e.store_id = s.id),
    'suppliers', (select count(*) from public.suppliers x, s where x.store_id = s.id),
    'top', coalesce((select jsonb_agg(t) from (
        select bl.name, i.catalog_id, i.name_hi, sum(bl.qty) qty, max(bl.unit) unit, sum(bl.amount) amount
        from public.bill_lines bl join b on b.id = bl.bill_id left join public.items i on i.id = bl.item_id
        group by bl.name, i.catalog_id, i.name_hi order by sum(bl.amount) desc limit 5) t), '[]'::jsonb))
$$;

create or replace function public.briefing() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare s uuid := public.my_store_id(); today date := (now() at time zone 'Asia/Kolkata')::date; streak int := 0; start date; r jsonb;
begin
  if s is null then return null; end if;
  with days as (
    select distinct (created_at at time zone 'Asia/Kolkata')::date as dd from public.bills
    where store_id = s and status = 'saved' and created_at >= ((today - 367)::timestamp at time zone 'Asia/Kolkata'))
  select case when exists (select 1 from days where dd = today) then today else today - 1 end into start;
  with days as (
    select distinct (created_at at time zone 'Asia/Kolkata')::date as dd from public.bills
    where store_id = s and status = 'saved' and created_at >= ((today - 367)::timestamp at time zone 'Asia/Kolkata')),
  ranked as (select dd, (start - dd) as k, (row_number() over (order by dd desc) - 1)::int as rn from days where dd <= start)
  select least(366, count(*)) into streak from ranked where k = rn;
  select jsonb_build_object(
    'yday', public.day_summary(today - 1, today - 1) - 'top',
    'udhaar_total', coalesce((select sum(balance) from public.customer_balances where store_id = s and balance > 0), 0),
    'collect', coalesce((select jsonb_agg(c) from (
        select id, name, tag, phone, balance, share_token, (today - (last_at at time zone 'Asia/Kolkata')::date) as days
        from public.customer_balances where store_id = s and balance > 0
        order by balance * greatest(1, today - (last_at at time zone 'Asia/Kolkata')::date) desc nulls last limit 3) c), '[]'::jsonb),
    'streak', streak,
    'check_done', exists (select 1 from public.usage_events where store_id = s and kind = 'stock_check'
        and at >= (today::timestamp at time zone 'Asia/Kolkata') and at < ((today + 1)::timestamp at time zone 'Asia/Kolkata')),
    'check', coalesce((select jsonb_agg(i) from (
        select it.id, it.catalog_id, it.name, it.name_hi, it.unit, it.loose, it.stock from public.items it
        where it.store_id = s and it.stock_known and it.stock > 0
          and exists (select 1 from public.bill_lines bl where bl.item_id = it.id and bl.store_id = s)
        order by md5(it.id::text || today::text) limit 3) i), '[]'::jsonb)
  ) into r;
  return r;
end $$;

create or replace function public.order_action(p_order uuid, p_status text, p_reason text) returns void language plpgsql security definer set search_path = '' as $$
declare s uuid := public._store(); cur text;
begin
  select status into cur from public.orders where id = p_order and store_id = s for update;
  if cur is null then raise exception 'not_found'; end if;
  if not ((cur = 'new' and p_status in ('accepted','rejected')) or (cur = 'accepted' and p_status in ('packing','ready','rejected'))
       or (cur = 'packing' and p_status = 'ready') or (cur in ('ready','packing','accepted') and p_status = 'billing') or (cur = 'billing' and p_status = 'ready')) then
    raise exception 'bad_step';
  end if;
  update public.orders set status = p_status, reason = case when p_status = 'rejected' then left(p_reason, 120) else reason end, updated_at = now() where id = p_order;
end $$;

create or replace function public.order_line_available(p_line uuid, p_available boolean) returns void language plpgsql security definer set search_path = '' as $$
declare s uuid := public._store();
begin
  update public.order_lines l set available = p_available from public.orders o
  where l.id = p_line and l.store_id = s and o.id = l.order_id and o.status in ('new','accepted','packing');
end $$;

create or replace function public.customer_edit_order(p_token text, p_lines jsonb, p_cancel boolean) returns void language plpgsql security definer set search_path = '' as $$
declare o record; l jsonb; it record;
begin
  select * into o from public.orders where token = p_token and length(p_token) >= 10 for update;
  if o is null then raise exception 'not_found'; end if;
  if o.status <> 'new' then raise exception 'locked'; end if;
  if p_cancel then update public.orders set status = 'cancelled', updated_at = now() where id = o.id; return; end if;
  delete from public.order_lines where order_id = o.id;
  for l in select * from jsonb_array_elements(coalesce(p_lines,'[]')) loop
    select * into it from public.items where id = (l->>'item_id')::uuid and store_id = o.store_id and not hidden_online;
    if it is null or coalesce(it.price, it.learned_price) is null or coalesce((l->>'qty')::numeric,0) <= 0 then continue; end if;
    insert into public.order_lines (order_id, store_id, item_id, name, unit, qty, price) values (o.id, o.store_id, it.id, it.name, it.unit, least((l->>'qty')::numeric,999), coalesce(it.price, it.learned_price));
  end loop;
  if not exists (select 1 from public.order_lines where order_id = o.id) then update public.orders set status = 'cancelled' where id = o.id; end if;
  update public.orders set updated_at = now() where id = o.id;
end $$;

create or replace function public.pay_supplier(p_supplier uuid, p_amount numeric) returns numeric language plpgsql security definer set search_path = '' as $$
declare s uuid := public._store();
begin
  if p_amount is null or p_amount <= 0 then raise exception 'bad_amount'; end if;
  if not exists (select 1 from public.suppliers where id = p_supplier and store_id = s) then raise exception 'not_found'; end if;
  insert into public.supplier_entries(store_id, supplier_id, amount, kind) values (s, p_supplier, -p_amount, 'payment');
  return (select due from public.supplier_balances where id = p_supplier);
end $$;

create or replace function public.public_balance(p_token text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('store', s.name, 'area', s.area, 'phone', s.phone, 'upi', s.upi_id, 'customer', c.name, 'lang', c.lang,
    'balance', coalesce((select sum(amount) from public.udhaar_entries u where u.customer_id = c.id), 0),
    'updated', (select max(created_at) from public.udhaar_entries u where u.customer_id = c.id),
    'entries', (select coalesce(jsonb_agg(x order by x->>'at' desc), '[]') from (
       select jsonb_build_object('amount', u.amount, 'kind', u.kind, 'at', u.created_at, 'bill', b.share_token) x
       from public.udhaar_entries u left join public.bills b on b.id = u.bill_id
       where u.customer_id = c.id order by u.created_at desc limit 30) t))
  from public.customers c join public.stores s on s.id = c.store_id
  where c.share_token = p_token and length(p_token) >= 10
$$;

create or replace function public.request_item(p_slug text, p_item uuid, p_name text, p_phone text) returns void language plpgsql security definer set search_path = '' as $$
declare s uuid; it record; ph text := regexp_replace(coalesce(p_phone,''), '\D', '', 'g');
begin
  select id into s from public.stores where public_slug = lower(p_slug) and status = 'active';
  select * into it from public.items where id = p_item and store_id = s;
  if s is null or it is null then raise exception 'not_found'; end if;
  if length(ph) < 10 or nullif(trim(p_name),'') is null then raise exception 'need_name_phone'; end if;
  if exists (select 1 from public.item_requests where store_id = s and item_id = p_item and phone = ph and status in ('open','ordered')) then return; end if;
  insert into public.item_requests (store_id, item_id, name, customer_name, phone) values (s, p_item, it.name, left(trim(p_name),60), ph);
end $$;

create or replace function public.request_status(p_item uuid, p_status text) returns integer language plpgsql security definer set search_path = '' as $$
declare s uuid := public._store(); n int;
begin
  if p_status not in ('ordered','arrived','closed') then raise exception 'bad'; end if;
  update public.item_requests set status = p_status where store_id = s and item_id = p_item and status in ('open','ordered');
  get diagnostics n = row_count; return n;
end $$;

create or replace function public.set_stock(p_item uuid, p_qty numeric) returns void language plpgsql security definer set search_path = '' as $$
declare s uuid := public._store(); cur numeric;
begin
  if p_qty is null or p_qty < 0 then raise exception 'bad_qty'; end if;
  select stock into cur from public.items where id = p_item and store_id = s for update;
  if cur is null then raise exception 'not_found'; end if;
  update public.items set stock = p_qty, stock_known = true where id = p_item;
  insert into public.stock_moves (store_id, item_id, delta, reason) values (s, p_item, p_qty - cur, 'count');
end $$;

create or replace function public.set_store_slug(p_store uuid, p_slug text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admins_only' using errcode = '42501'; end if;
  if lower(p_slug) !~ '^[a-z0-9-]{4,40}$' then raise exception 'bad_slug'; end if;
  update public.stores set public_slug = lower(p_slug) where id = p_store;
exception when unique_violation then raise exception 'slug_taken';
end $$;

create or replace function public.stock_check(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s uuid := public._store(); l jsonb; cur numeric; q numeric; out jsonb := '[]'::jsonb; miss int := 0;
begin
  for l in select * from jsonb_array_elements(coalesce(p->'lines','[]')) loop
    q := (l->>'counted')::numeric;
    if q is null or q < 0 then raise exception 'bad_qty'; end if;
    select stock into cur from public.items where id = (l->>'item_id')::uuid and store_id = s for update;
    if cur is null then raise exception 'not_found'; end if;
    if q <> cur then
      miss := miss + 1;
      update public.items set stock = q, stock_known = true where id = (l->>'item_id')::uuid;
      insert into public.stock_moves (store_id, item_id, delta, reason) values (s, (l->>'item_id')::uuid, q - cur, 'count');
    end if;
    out := out || jsonb_build_object('item_id', l->>'item_id', 'was', cur, 'counted', q);
  end loop;
  insert into public.usage_events (store_id, kind, meta) values (s, 'stock_check', jsonb_build_object('items', jsonb_array_length(out), 'mismatch', miss));
  return out;
end $$;

create or replace function public.want_feature(p_feature text) returns void language sql security definer set search_path = '' as $$
  insert into public.feature_interest(store_id, feature) select public.my_store_id(), p_feature where public.my_store_id() is not null
  on conflict do nothing $$;

-- bill_customer: used inside save_bill (0012, 0015, 0039)
create or replace function public.bill_customer(p jsonb) returns uuid language plpgsql security definer set search_path = '' as $$
declare s uuid := public._store(); c uuid;
begin
  if nullif(p->>'customer_id','') is not null then
    select id into c from public.customers where id = (p->>'customer_id')::uuid and store_id = s;
  elsif (p->>'new_customer')::boolean then
    insert into public.customers (store_id, name, tag) values (s, trim(p->>'customer'), nullif(trim(p->>'tag'),'')) returning id into c;
  else c := public._customer(s, p->>'customer'); end if;
  if c is not null and nullif(regexp_replace(coalesce(p->>'phone',''), '\D', '', 'g'),'') is not null then
    update public.customers set phone = regexp_replace(p->>'phone', '\D', '', 'g') where id = c;
  end if;
  return c;
end $$;

create or replace function public.request_bags(p_qty integer, p_note text) returns uuid language plpgsql security definer set search_path = '' as $$
declare s uuid := public.my_store_id(); r uuid;
begin
  if s is null then raise exception 'no_store'; end if;
  if exists (select 1 from public.bag_requests where store_id = s and status = 'new') then raise exception 'already_open'; end if;
  insert into public.bag_requests(store_id, qty, note) values (s, p_qty, left(nullif(trim(p_note),''), 200)) returning id into r;
  insert into public.usage_events(store_id, kind, meta) values (s, 'bags', jsonb_build_object('qty', p_qty));
  return r;
end $$;
-- also live but not used by the app today: forecast()

-- admin panel, "analytics2" action
create or replace function public.admin_analytics2() returns jsonb language sql stable security definer set search_path = '' as $$
with b as (select b.store_id, b.total, b.pay, (b.created_at at time zone 'Asia/Kolkata') as ist from public.bills b where b.status = 'saved' and b.created_at > now() - interval '60 days')
select jsonb_build_object(
  'weekday_hour', (select coalesce(jsonb_agg(jsonb_build_object('dow', d, 'hour', h, 'bills', n)), '[]'::jsonb) from (select extract(dow from ist)::int as d, extract(hour from ist)::int as h, count(*) as n from b group by 1, 2) q),
  'leaderboard', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
      select s.code, s.name, coalesce(sum(b.total), 0) as sales, count(b.*) as bills,
        coalesce((select sum(cb.balance) from public.customer_balances cb where cb.store_id = s.id and cb.balance > 0), 0) as udhaar_outstanding
      from public.stores s left join b on b.store_id = s.id and b.ist > (now() at time zone 'Asia/Kolkata') - interval '30 days' group by s.id order by 3 desc limit 10) x),
  'udhaar_aging', (select coalesce(jsonb_agg(jsonb_build_object('bucket', bucket, 'customers', n, 'amount', amt) order by ord), '[]'::jsonb) from (
      select case when last_at > now() - interval '7 days' then '0-7 days' when last_at > now() - interval '30 days' then '8-30 days' when last_at > now() - interval '60 days' then '31-60 days' else '60+ days' end as bucket,
             case when last_at > now() - interval '7 days' then 1 when last_at > now() - interval '30 days' then 2 when last_at > now() - interval '60 days' then 3 else 4 end as ord,
             count(*) as n, sum(balance) as amt
      from public.customer_balances where balance > 0 group by 1, 2) q),
  'returns', (select jsonb_build_object('returns_30d', count(*), 'refund_30d', coalesce(sum((meta->>'refund')::numeric), 0)) from public.usage_events where kind = 'return' and at > now() - interval '30 days'),
  'voice', (select jsonb_build_object('saved', count(*), 'lines', coalesce(sum(jsonb_array_length(meta->'lines')), 0),
      'fixed_lines', coalesce(sum((select count(*) from jsonb_array_elements(meta->'lines') l where (l->>'fixed')::boolean)), 0)) from public.usage_events where kind = 'voice_save' and at > now() - interval '30 days'),
  'growth', (select coalesce(jsonb_agg(jsonb_build_object('week', w, 'shops', n) order by w), '[]'::jsonb) from (select date_trunc('week', created_at)::date as w, count(*) as n from public.stores group by 1) q),
  'bags', (select jsonb_build_object('orders', count(*), 'revenue', coalesce(sum(total), 0), 'open', count(*) filter (where status in ('new','confirmed','packed','dispatched'))) from public.bag_orders where status <> 'cancelled'),
  'totals', jsonb_build_object('bills', (select count(*) from public.bills where status = 'saved'), 'customers', (select count(*) from public.customers),
      'items', (select count(*) from public.items), 'udhaar_outstanding', (select coalesce(sum(balance), 0) from public.customer_balances where balance > 0))
)
$$;
revoke execute on function public.admin_analytics2() from public, anon, authenticated;
grant execute on function public.admin_analytics2() to service_role;

revoke execute on function public.add_customer(text,text,text,numeric), public.day_summary(date,date), public.briefing(), public.order_action(uuid,text,text), public.order_line_available(uuid,boolean), public.customer_edit_order(text,jsonb,boolean),
  public.pay_supplier(uuid,numeric), public.public_balance(text), public.request_item(text,uuid,text,text), public.request_status(uuid,text), public.set_stock(uuid,numeric), public.set_store_slug(uuid,text), public.stock_check(jsonb), public.want_feature(text) from public, anon;
revoke execute on function public.bill_customer(jsonb), public.request_bags(integer,text) from public, anon;
grant execute on function public.bill_customer(jsonb), public.request_bags(integer,text) to authenticated, service_role;
grant execute on function public.add_customer(text,text,text,numeric), public.day_summary(date,date), public.briefing(), public.order_action(uuid,text,text), public.order_line_available(uuid,boolean), public.customer_edit_order(text,jsonb,boolean),
  public.pay_supplier(uuid,numeric), public.public_balance(text), public.request_item(text,uuid,text,text), public.request_status(uuid,text), public.set_stock(uuid,numeric), public.set_store_slug(uuid,text), public.stock_check(jsonb), public.want_feature(text) to authenticated, service_role;
grant execute on function public.customer_edit_order(text,jsonb,boolean), public.public_balance(text), public.request_item(text,uuid,text,text) to anon;

-- ---------- newer on live than in the migrations (found 22 Dec 2026 by comparing every function) ----------
-- 0002, 0003 and 0022 hold older versions of these, so run this file once more after the last migration.
create or replace function public._customer(p_store uuid, p_name text) returns uuid language plpgsql security definer set search_path = '' as $$
declare v uuid;
begin
  if nullif(trim(p_name),'') is null then return null; end if;
  select id into v from public.customers where store_id = p_store and lower(name) = lower(trim(p_name)) and tag is null limit 1;
  if v is null then select id into v from public.customers where store_id = p_store and lower(name) = lower(trim(p_name)) order by created_at limit 1; end if;
  if v is null then insert into public.customers (store_id, name) values (p_store, trim(p_name)) returning id into v; end if;
  return v;
end $$;
create or replace function public.set_bill_lang(p_token text, p_lang text) returns void language sql security definer set search_path = '' as $$
  update public.customers c set lang = p_lang from public.bills b
  where b.share_token = p_token and length(p_token) >= 10 and c.id = b.customer_id and p_lang in ('hi','hinglish','en')
$$;
-- return_items: live refunds whole rupees, 0022 refunded paise. Same function otherwise.
do $$ begin
  execute replace(pg_get_functiondef('public.return_items(jsonb)'::regprocedure), 'round(q * per, 2)', 'round(q * per)');
exception when undefined_function then null; end $$;   -- first run, before 0022
revoke all on function public._customer(uuid, text), public.bill_customer(jsonb) from public, anon, authenticated;
