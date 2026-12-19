-- Admin: the customer side (online orders) at a glance. Read-only, service role only (called by the admin edge function).
-- Customer phones leave the database as the last 4 digits only.
create or replace function public.admin_online() returns jsonb language sql stable security definer set search_path = '' as $$
  with d as (select (now() at time zone 'Asia/Kolkata')::date today),
  o as (
    select o.id, o.store_id, o.status, o.customer_name, o.phone, o.created_at, o.updated_at,
           (o.created_at at time zone 'Asia/Kolkata')::date as day,
           coalesce((select sum(l.qty * l.price) from public.order_lines l where l.order_id = o.id and l.available), 0) as value,
           (select count(*) from public.order_lines l where l.order_id = o.id) as n_lines
    from public.orders o where o.created_at > now() - interval '31 days'
  ),
  open_st as (select unnest(array['new','accepted','packing','ready','billing']) s)
  select jsonb_build_object(
    'today', (select count(*) from o, d where o.day = d.today),
    'week', (select count(*) from o, d where o.day > d.today - 7),
    'open', (select count(*) from public.orders x where x.status in (select s from open_st)),
    'stuck', (select count(*) from public.orders x where x.status = 'new' and x.created_at < now() - interval '30 minutes'),
    'value7', (select coalesce(sum(value), 0) from o, d where o.day > d.today - 7 and o.status not in ('rejected','cancelled')),
    'status7', coalesce((select jsonb_object_agg(status, n) from (select status, count(*) n from o, d where o.day > d.today - 7 group by status) t), '{}'::jsonb),
    'customers30', (select count(distinct phone) from o),
    'repeat30', (select count(*) from (select phone from o group by phone having count(*) > 1) r),
    'shops_on', (select count(*) from public.stores s where s.online_on and s.status = 'active' and s.public_slug is not null),
    'shops_total', (select count(*) from public.stores),
    'shops_logo', (select count(*) from public.stores s where s.logo_path is not null),
    'requests7', (select count(*) from public.item_requests r where r.created_at > now() - interval '7 days'),
    'recent', coalesce((select jsonb_agg(r order by r.at desc) from (
        select o.id, o.store_id as sid, s.name as shop, o.customer_name as name, right(o.phone, 4) as ph4, o.status, o.created_at as at, o.updated_at as upd, o.value, o.n_lines as lines
        from o join public.stores s on s.id = o.store_id order by o.created_at desc limit 40) r), '[]'::jsonb),
    'top_requests', coalesce((select jsonb_agg(t order by t.n desc) from (
        select r.name, count(*) as n, count(distinct r.store_id) as shops from public.item_requests r
        where r.created_at > now() - interval '30 days' group by r.name order by count(*) desc limit 10) t), '[]'::jsonb),
    'shops', coalesce((select jsonb_agg(t order by t.week desc, t.name) from (
        select s.id, s.name, s.code, s.public_slug as slug, s.online_on as on, s.logo_path is not null as logo,
               (select count(*) from o, d where o.store_id = s.id and o.day > d.today - 7) as week,
               (select count(*) from public.orders x where x.store_id = s.id and x.status in (select st.s from open_st st)) as open,
               (select max(x.created_at) from public.orders x where x.store_id = s.id) as last
        from public.stores s limit 300) t), '[]'::jsonb)
  )
$$;
revoke all on function public.admin_online() from public, anon, authenticated;
grant execute on function public.admin_online() to service_role;
