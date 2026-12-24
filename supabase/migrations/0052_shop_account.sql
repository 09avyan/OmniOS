-- 0052: what Admin records about a shop's payments shows in that shop's app: my_plan() gains "account".
-- Only what is the shop's own business: its last 6 receipts, the next amount and date, and where to pay. Never notes, who took the money,
-- transaction numbers, reasons for cancelled entries or anything about other shops. A helper's login gets nothing.
create or replace function public._account(p_store uuid) returns jsonb language sql stable security definer set search_path to '' as $$
  select jsonb_build_object(
    'paid', (select coalesce(jsonb_agg(jsonb_build_object('amount', q.amount_paise, 'on', q.paid_on, 'method', q.method, 'no', q.receipt_no) order by q.paid_on desc, q.created_at desc), '[]')
             from (select * from public.payments y where y.store_id = p_store and y.source = 'subscription' and not y.voided order by y.paid_on desc, y.created_at desc limit 6) q),
    'next', (select jsonb_build_object('amount', ss.price_paise, 'cycle', ss.cycle, 'by', ss.ends_on, 'stops_on', ss.ends_on + ss.grace_days)
             from public.store_subscriptions ss where ss.store_id = p_store and ss.status = 'active' and ss.price_paise > 0 and ss.ends_on < date '2090-01-01' -- 2099 = given for good
             order by ss.ends_on desc limit 1),
    'pay_to', (select jsonb_build_object('vpa', a.value->>'vpa', 'name', a.value->>'name') from public.app_settings a where a.key = 'pay_upi' and nullif(a.value->>'vpa', '') is not null))
$$;
revoke all on function public._account(uuid) from public, anon, authenticated;

create or replace function public.my_plan() returns jsonb language plpgsql security definer set search_path to '' as $$
declare sid uuid := public.my_store_id(); ep jsonb; pl record;
begin
  if sid is null then raise exception 'no store'; end if;
  perform public._free_week(sid);
  ep := public.effective_plan(sid);
  select p.name, p.limits, p.features into pl from public.plans p where p.id = ep->>'plan';
  return ep || jsonb_build_object(
    'name', pl.name, 'limits', pl.limits, 'features', to_jsonb(pl.features),
    'usage', public.plan_usage(sid),
    'is_pilot', (select st.is_pilot from public.stores st where st.id = sid),
    'plans', (select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'month', p.price_month_paise, 'quarter', p.price_quarter_paise, 'year', p.price_year_paise,
                'limits', p.limits, 'features', to_jsonb(p.features)) order by p.sort), '[]') from public.plans p where p.active),
    'trial', (select jsonb_build_object('starts_on', tr.starts_on, 'ends_on', tr.ends_on) from public.store_trials tr where tr.store_id = sid),
    'request', (select jsonb_build_object('plan', r.plan_id, 'cycle', r.cycle, 'at', r.created_at) from public.plan_requests r where r.store_id = sid and r.status = 'open'),
    'contact', (select a.value from public.app_settings a where a.key = 'contact'),
    'account', case when public._may('owner') then public._account(sid) end
  );
end $$;
revoke all on function public.my_plan() from public, anon;
grant execute on function public.my_plan() to authenticated;
