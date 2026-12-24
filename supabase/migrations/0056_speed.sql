-- Speed only, nothing changes for the shop: balances add up this shop's rows instead of every shop's, the 30-second order check
-- finds the shop once instead of once per order, and low stock, billing start data and admin analytics read less. Safe to run twice.
-- 3 balance views that only add up the rows asked for
create or replace view public.customer_balances with (security_invoker = true) as
 select c.id, c.store_id, c.name, c.tag, c.phone, c.share_token, b.balance, b.last_at from public.customers c
 cross join lateral (select coalesce(sum(u.amount),0)::numeric(12,2) as balance, max(u.created_at) as last_at from public.udhaar_entries u where u.customer_id = c.id) b;
create index if not exists supplier_entries_supplier_id_idx on public.supplier_entries (supplier_id);
create or replace view public.supplier_balances with (security_invoker = true) as
 select s.id, s.store_id, s.name, s.phone, b.due, b.last_at from public.suppliers s
 cross join lateral (select coalesce(sum(e.amount),0) as due, max(e.created_at) as last_at from public.supplier_entries e where e.supplier_id = s.id) b;
create index if not exists supplier_entries_store_idx on public.supplier_entries (store_id);

create index if not exists orders_store_created_idx on public.orders (store_id, created_at desc);
create or replace function public.shop_pulse() returns jsonb language sql stable security definer set search_path = '' as $$
  with s as materialized (select public._store() as id)
  select jsonb_build_object('rev', coalesce((select r.rev from public.shop_rev r where r.store_id = s.id), 0),
    'inbox', case when public._may('owner') then (select count(*) from public.messages m where m.store_id = s.id and not m.from_shop and m.read_at is null) else 0 end,
    'orders', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'status', o.status)) from public.orders o
      where o.store_id = s.id and o.status in ('new','accepted','packing','ready','billing')), '[]'::jsonb)) from s
$$;

-- 7 ask_low_stock: start from the last 14 days of bills, not from every line ever
CREATE OR REPLACE FUNCTION public.ask_low_stock(p_limit integer DEFAULT 10)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  with s as (select public._store() id), sold as (
    select l.item_id, sum(l.qty - l.returned_qty) q from public.bill_lines l join public.bills b on b.id = l.bill_id, s
    where b.store_id = s.id and b.status = 'saved' and b.created_at > now() - interval '14 days' and l.item_id is not null group by l.item_id)
  select coalesce(jsonb_agg(x order by x.days_left asc nulls first), '[]'::jsonb) from (
    select i.name, i.unit, i.stock, case when sold.q > 0 then round(i.stock / (sold.q / 14.0), 1) end days_left
    from public.items i join s on s.id = i.store_id left join sold on sold.item_id = i.id
    where i.stock_known and (i.stock <= 0 or (sold.q > 0 and i.stock / (sold.q / 14.0) <= 3))
    order by 4 asc nulls first limit least(greatest(coalesce(p_limit,10),1),50)) x
$function$;

-- 8 shop_bootstrap: same for the top-40 list (apply after fix5)
CREATE OR REPLACE FUNCTION public.shop_bootstrap()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  with s as materialized (select public._store() as id)
  select jsonb_build_object(
    'items', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'catalog_id', i.catalog_id, 'name', i.name, 'name_hi', i.name_hi, 'unit', i.unit, 'loose', i.loose, 'price', i.price,
        'learned_price', i.learned_price, 'stock', i.stock, 'stock_known', i.stock_known, 'hidden_online', i.hidden_online)) from public.items i, s where i.store_id = s.id), '[]'::jsonb),
    'aliases', coalesce((select jsonb_agg(jsonb_build_object('alias', a.alias, 'item_id', a.item_id)) from public.item_aliases a, s where a.store_id = s.id), '[]'::jsonb),
    'customers', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'tag', c.tag, 'phone', c.phone, 'balance', c.balance, 'since', case when c.balance > 0 then w.since end) order by c.last_at desc nulls last)
        from s join public.customer_balances c on c.store_id = s.id left join public._owe_since(s.id) w on w.customer_id = c.id), '[]'::jsonb),
    'last_prices', coalesce((select jsonb_agg(jsonb_build_object('item_id', i.id, 'price', x.price)) from s join public.items i on i.store_id = s.id and i.price is null and i.learned_price is null
        cross join lateral (select l.price from public.bill_lines l join public.bills b on b.id = l.bill_id where l.item_id = i.id and b.status = 'saved' order by b.created_at desc limit 1) x), '[]'::jsonb),
    'flavour', coalesce((select jsonb_agg(jsonb_build_object('family', f.family, 'match_id', f.match_id, 'n', f.n)) from public.flavour_sales f, s where f.store_id = s.id), '[]'::jsonb),
    'top', coalesce((select jsonb_agg(jsonb_build_object('item_id', t.item_id, 'n', t.n) order by t.n desc) from (
        select l.item_id, count(distinct l.bill_id) n from public.bill_lines l join public.bills b on b.id = l.bill_id, s
        where b.store_id = s.id and b.status = 'saved' and l.item_id is not null and b.created_at > now() - interval '90 days'
        group by l.item_id order by n desc limit 40) t), '[]'::jsonb)
  )
$function$;

-- 6 admin_analytics: one pass instead of 30
CREATE OR REPLACE FUNCTION public.admin_analytics()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
with d as (select generate_series((now() at time zone 'Asia/Kolkata')::date - 29, (now() at time zone 'Asia/Kolkata')::date, interval '1 day')::date as day),
b as (select b.store_id, b.total, b.pay, (b.created_at at time zone 'Asia/Kolkata') ist from public.bills b where b.status = 'saved' and b.created_at > now() - interval '31 days'),
u as (select e.store_id, e.kind, (e.at at time zone 'Asia/Kolkata') ist from public.usage_events e where e.at > now() - interval '31 days')
select jsonb_build_object(
 'daily', (select jsonb_agg(jsonb_build_object('day', d.day, 'active_shops', coalesce(a.n,0), 'bills', coalesce(s.n,0), 'sales', coalesce(s.t,0)) order by d.day) from d
     left join (select ist::date as day, count(*) n, sum(total) t from b group by 1) s using (day)
     left join (select day, count(*) n from (select ist::date as day, store_id from b union select ist::date, store_id from u) x group by 1) a using (day)),
 'wau', (select count(distinct store_id) from u where ist > (now() at time zone 'Asia/Kolkata') - interval '7 days'),
 'mau', (select count(distinct store_id) from u where ist > (now() at time zone 'Asia/Kolkata') - interval '30 days'),
 'shops', (select count(*) from public.stores),
 'funnel', jsonb_build_object(
   'shops', (select count(*) from public.stores),
   'with_bill', (select count(distinct store_id) from public.bills where status = 'saved'),
   'with_10_bills', (select count(*) from (select store_id from public.bills where status = 'saved' group by 1 having count(*) >= 10) q),
   'with_udhaar', (select count(distinct store_id) from public.udhaar_entries),
   'with_stock', (select count(distinct store_id) from public.items where stock_known),
   'with_receipt', (select count(distinct store_id) from public.usage_events where kind = 'receipt')),
 'pay_mix', (select coalesce(jsonb_object_agg(pay, jsonb_build_object('bills', n, 'sales', s)), '{}'::jsonb) from (select pay, count(*) n, sum(total) s from b group by pay) q),
 'hours', (select coalesce(jsonb_agg(jsonb_build_object('hour', h, 'bills', n) order by h), '[]'::jsonb) from (select extract(hour from ist)::int h, count(*) n from b group by 1) q),
 'features', (select coalesce(jsonb_agg(jsonb_build_object('kind', kind, 'n', n, 'shops', sh) order by n desc), '[]'::jsonb) from (select kind, count(*) n, count(distinct store_id) sh from u group by kind) q),
 'top_items', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (select l.name, sum(l.qty - l.returned_qty) qty, sum(l.amount) amount, count(distinct l.store_id) shops
     from public.bill_lines l join public.bills bb on bb.id = l.bill_id where bb.status = 'saved' and bb.created_at > now() - interval '30 days' group by l.name order by sum(l.amount) desc limit 15) x),
 'avg_bill', (select coalesce(round(avg(total),2),0) from b)
)
$function$;
