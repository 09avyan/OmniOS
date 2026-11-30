-- 0025: daily sales series for the Hisaab chart (applied live 30 Nov 2026).
create or replace function public.day_series(p_from date, p_to date) returns jsonb language sql stable security definer set search_path = '' as $$
  with s as (select public._store() as id),
  r as (select public._ist_from(p_from) as a, public._ist_to(least(coalesce(p_to, p_from), p_from + 365)) as z),
  d as (select generate_series(p_from, least(coalesce(p_to, p_from), p_from + 365), interval '1 day')::date as day)
  select coalesce(jsonb_agg(jsonb_build_object('day', d.day, 'sales', coalesce(x.sales, 0), 'bills', coalesce(x.bills, 0)) order by d.day), '[]'::jsonb)
  from d left join (
    select (b.created_at at time zone 'Asia/Kolkata')::date as day, sum(b.total) as sales, count(*) as bills
    from public.bills b, s, r where b.store_id = s.id and b.status = 'saved' and b.created_at >= r.a and b.created_at < r.z group by 1) x on x.day = d.day
$$;
revoke all on function public.day_series(date, date) from public, anon;
grant execute on function public.day_series(date, date) to authenticated;
