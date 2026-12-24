-- 0046: the admin's register needs, for every shop, how many bills it made on each of the last 30 days, and its phone.
-- Same function as 0018 with three more fields (phone, owner_name, days). Reading only. Can be run twice.
create or replace function public.admin_shops_list() returns jsonb language sql stable security definer set search_path = '' as $$
  with t as (select (now() at time zone 'Asia/Kolkata')::date today),
  b as (select store_id, count(*) n, sum(total) t, max(created_at) last_bill from public.bills where status = 'saved' and created_at > now() - interval '30 days' group by store_id),
  pd as (select store_id, (created_at at time zone 'Asia/Kolkata')::date as d, count(*) n from public.bills where status = 'saved' and created_at > now() - interval '31 days' group by 1, 2),
  dy as (select s.id, jsonb_agg(coalesce(pd.n, 0) order by g.i desc) days from public.stores s cross join generate_series(0, 29) g(i) cross join t
         left join pd on pd.store_id = s.id and pd.d = t.today - g.i group by s.id),
  u as (select store_id, max(at) last_use from public.usage_events group by store_id),
  ud as (select store_id, sum(bal) o from (select store_id, customer_id, sum(amount) bal from public.udhaar_entries group by 1,2 having sum(amount) > 0) z group by store_id),
  dv as (select store_id, count(*) n from public.store_devices where not revoked group by store_id)
  select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'code', s.code, 'name', s.name, 'status', s.status, 'area', s.area, 'created_at', s.created_at,
    'phone', s.phone, 'owner_name', s.owner_name, 'days', dy.days,
    'last_active', greatest(u.last_use, b.last_bill), 'bills_30d', coalesce(b.n,0), 'sales_30d', coalesce(b.t,0), 'udhaar_outstanding', coalesce(ud.o,0), 'phones', coalesce(dv.n,0)) order by s.created_at desc), '[]'::jsonb)
  from public.stores s left join dy on dy.id = s.id left join b on b.store_id = s.id left join u on u.store_id = s.id left join ud on ud.store_id = s.id left join dv on dv.store_id = s.id
$$;
revoke all on function public.admin_shops_list() from public, anon, authenticated;
grant execute on function public.admin_shops_list() to service_role;
