-- Same results, far less work. (1) today_summary filtered bills by casting every row's time to a date, which
-- cannot use the (store_id, status, created_at) index; it now uses a time range. (2) briefing found the
-- "days in a row" streak with up to 366 separate lookups; it now reads the bill dates once.
create or replace function public.today_summary()
returns jsonb language sql stable security definer set search_path to '' as $$
  with s as (select public._store() as id),
  r as (select ((now() at time zone 'Asia/Kolkata')::date::timestamp at time zone 'Asia/Kolkata') as t0),
  b as (select bl.total, bl.pay from public.bills bl, s, r where bl.store_id = s.id and bl.status = 'saved'
        and bl.created_at >= r.t0 and bl.created_at < r.t0 + interval '1 day')
  select jsonb_build_object(
    'sales', coalesce((select sum(total) from b), 0),
    'cash', coalesce((select sum(total) from b where pay = 'cash'), 0),
    'upi', coalesce((select sum(total) from b where pay = 'upi'), 0),
    'udhaar_given', coalesce((select sum(total) from b where pay = 'udhaar'), 0),
    'udhaar_collected', coalesce((select -sum(u.amount) from public.udhaar_entries u, s, r where u.store_id = s.id and u.kind = 'payment'
        and u.created_at >= r.t0 and u.created_at < r.t0 + interval '1 day'), 0),
    'bills', (select count(*) from b))
$$;

create or replace function public.briefing()
returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare s uuid := public.my_store_id(); today date := (now() at time zone 'Asia/Kolkata')::date; streak int := 0; start date; r jsonb;
begin
  if s is null then return null; end if;
  -- streak: consecutive days with at least one saved bill, ending today (or yesterday if none yet today), at most 366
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
