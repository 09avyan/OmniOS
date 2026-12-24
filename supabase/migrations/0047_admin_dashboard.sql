-- 0047: the admin's first screen lets you switch between bills, sales, online orders and money, for any day.
-- Same function as 0046; `days` (30 days of bills) becomes `trend`: four lists of 60 days each, today last, so a month can be set beside the month before.
-- `paid` = what the shop paid us, in rupees: plans by the day of payment, bags by the day of delivery. Reading only. Can be run twice.
create or replace function public.admin_shops_list() returns jsonb language sql stable security definer set search_path = '' as $$
  with t as (select (now() at time zone 'Asia/Kolkata')::date today),
  b as (select store_id, count(*) n, sum(total) t, max(created_at) last_bill from public.bills where status = 'saved' and created_at > now() - interval '30 days' group by store_id),
  pb as (select store_id, (created_at at time zone 'Asia/Kolkata')::date d, count(*) n, round(sum(total)) s from public.bills where status = 'saved' and created_at > now() - interval '61 days' group by 1, 2),
  po as (select store_id, (created_at at time zone 'Asia/Kolkata')::date d, count(*) n from public.orders where created_at > now() - interval '61 days' group by 1, 2),
  pp as (select store_id, d, round(sum(a)) a from (
           select store_id, paid_on d, amount_paise / 100.0 a from public.payments where not voided and store_id is not null and paid_on > current_date - 62
           union all select store_id, (updated_at at time zone 'Asia/Kolkata')::date, total from public.bag_orders where status = 'delivered' and updated_at > now() - interval '61 days') x group by 1, 2),
  tr as (select s.id, jsonb_build_object('bills', jsonb_agg(coalesce(pb.n, 0) order by g.i desc), 'sales', jsonb_agg(coalesce(pb.s, 0) order by g.i desc),
           'orders', jsonb_agg(coalesce(po.n, 0) order by g.i desc), 'paid', jsonb_agg(coalesce(pp.a, 0) order by g.i desc)) trend
         from public.stores s cross join generate_series(0, 59) g(i) cross join t
         left join pb on pb.store_id = s.id and pb.d = t.today - g.i left join po on po.store_id = s.id and po.d = t.today - g.i left join pp on pp.store_id = s.id and pp.d = t.today - g.i group by s.id),
  u as (select store_id, max(at) last_use from public.usage_events group by store_id),
  ud as (select store_id, sum(bal) o from (select store_id, customer_id, sum(amount) bal from public.udhaar_entries group by 1,2 having sum(amount) > 0) z group by store_id),
  dv as (select store_id, count(*) n from public.store_devices where not revoked group by store_id)
  select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'code', s.code, 'name', s.name, 'status', s.status, 'area', s.area, 'created_at', s.created_at,
    'phone', s.phone, 'owner_name', s.owner_name, 'trend', tr.trend,
    'last_active', greatest(u.last_use, b.last_bill), 'bills_30d', coalesce(b.n,0), 'sales_30d', coalesce(b.t,0), 'udhaar_outstanding', coalesce(ud.o,0), 'phones', coalesce(dv.n,0)) order by s.created_at desc), '[]'::jsonb)
  from public.stores s left join tr on tr.id = s.id left join b on b.store_id = s.id left join u on u.store_id = s.id left join ud on ud.store_id = s.id left join dv on dv.store_id = s.id
$$;
revoke all on function public.admin_shops_list() from public, anon, authenticated;
grant execute on function public.admin_shops_list() to service_role;
