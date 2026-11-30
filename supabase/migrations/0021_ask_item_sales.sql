-- 0021: "aaj kitni cheeni biki?" — units and rupees sold of the named item(s) in a period (applied live 30 Nov 2026).
create or replace function public.ask_item_sales(p_names text[], p_from date, p_to date) returns jsonb language sql stable security definer set search_path = '' as $$
  with s as (select public._store() as id), r as (select public._ist_from(p_from) as a, public._ist_to(coalesce(p_to, p_from)) as z)
  select jsonb_build_object('rows', coalesce(jsonb_agg(x order by x.amount desc), '[]'::jsonb)) from (
    select l.name, l.unit, sum(l.qty - l.returned_qty) as qty, sum(l.amount) as amount, count(distinct l.bill_id) as bills
    from public.bill_lines l join public.bills b on b.id = l.bill_id, s, r
    where l.store_id = s.id and b.status = 'saved' and b.created_at >= r.a and b.created_at < r.z
      and exists (select 1 from unnest(p_names) as n where lower(l.name) = lower(n) or extensions.similarity(lower(l.name), lower(n)) > 0.6)
    group by l.name, l.unit order by sum(l.amount) desc limit 5) x
$$;
revoke all on function public.ask_item_sales(text[], date, date) from public, anon;
grant execute on function public.ask_item_sales(text[], date, date) to authenticated;
