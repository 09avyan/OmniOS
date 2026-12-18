-- One request for everything the Home screen shows (was 7 separate requests on every open).
-- Trusted function like the other shop functions (_store() is only callable from these); every part is
-- filtered to the caller's own shop by _store(), which stops with 'no_store' if the caller has no shop.
create or replace function public.home_data(p_from date, p_to date)
returns jsonb language sql stable security definer set search_path to '' as $$
  with s as (select public._store() as id),
  day_start as (select ((now() at time zone 'Asia/Kolkata')::date::timestamp at time zone 'Asia/Kolkata') as t)
  select jsonb_build_object(
    'sum', public.today_summary(),
    'brief', public.briefing(),
    'week', public.day_series(p_from, p_to),
    'low', public.ask_low_stock(3),
    'owing', (select count(*) from public.customer_balances c, s where c.store_id = s.id and c.balance > 0),
    'sups', coalesce((select jsonb_agg(x order by x.due desc) from (
        select sb.id, sb.name, sb.due from public.supplier_balances sb, s where sb.store_id = s.id and sb.due > 0
        order by sb.due desc limit 3) x), '[]'::jsonb),
    'rows', coalesce((select jsonb_agg(r order by r.created_at desc) from (
        select b.id, b.total, b.pay, b.created_at,
          (select jsonb_build_object('name', c.name) from public.customers c where c.id = b.customer_id) as customers,
          coalesce((select jsonb_agg(jsonb_build_object('name', l.name)) from public.bill_lines l where l.bill_id = b.id), '[]'::jsonb) as bill_lines
        from public.bills b, s, day_start d
        where b.store_id = s.id and b.status = 'saved' and b.created_at >= d.t
        order by b.created_at desc limit 5) r), '[]'::jsonb)
  )
$$;
revoke all on function public.home_data(date, date) from public, anon;
grant execute on function public.home_data(date, date) to authenticated;
