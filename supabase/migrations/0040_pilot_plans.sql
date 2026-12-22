-- Pilot plans, final: free Pilot and Pilot Plus (₹149 a month, monthly only), the free week, question limit.
-- Launch plans (Free / Plus / Pro, with a quarterly price) are stored switched off until the owner launches.
-- Additive and safe to re-run, except that re-running resets the five plan rows to these numbers.

-- ---------- quarterly price and cycle (launch plans only) ----------
alter table public.plans add column if not exists price_quarter_paise int check (price_quarter_paise is null or price_quarter_paise >= 0);
alter table public.store_subscriptions drop constraint if exists store_subscriptions_cycle_check;
alter table public.store_subscriptions add constraint store_subscriptions_cycle_check check (cycle in ('month','quarter','year','pilot','custom'));
alter table public.plan_requests drop constraint if exists plan_requests_cycle_check;
alter table public.plan_requests add constraint plan_requests_cycle_check check (cycle in ('month','quarter','year'));

-- ---------- the plans ----------
-- limits: phones, history_days (absent = all), asks_day (questions by mic; absent = unlimited), sarvam_min_month, receipts_month, ai_day
-- features: only things that exist in the app; Pro also lists what is coming (the app marks those "coming soon")
insert into public.plans (id, name, sort, price_month_paise, price_quarter_paise, price_year_paise, limits, features, active) values
  ('pilot', 'Pilot', 0, 0, null, null, '{"phones":1,"history_days":21,"asks_day":5,"sarvam_min_month":0,"receipts_month":40,"ai_day":100}', '{}', true),
  ('pilot_pro', 'Pilot Plus', 1, 14900, null, null, '{"phones":2,"sarvam_min_month":45,"receipts_month":60,"ai_day":100}',
    '{offline,better_hearing,day_close,order_list,month_khata,damage,dead_stock,gullak,rate_alert,asked_list}', true),
  ('free', 'Free', 2, 0, null, null, '{"phones":1,"history_days":14,"asks_day":5,"sarvam_min_month":0,"receipts_month":15,"ai_day":20}', '{}', true),
  ('plus', 'Plus', 3, 24900, 64900, null, '{"phones":2,"sarvam_min_month":60,"receipts_month":60,"ai_day":100}',
    '{offline,better_hearing,day_close,order_list,month_khata,damage,dead_stock,gullak,rate_alert,asked_list}', false),
  ('pro', 'Pro', 4, 39900, 99900, null, '{"phones":3,"sarvam_min_month":90,"receipts_month":100,"ai_day":150}',
    '{offline,better_hearing,day_close,order_list,month_khata,damage,dead_stock,gullak,rate_alert,asked_list,forecast,auto_vasooli,auto_bill,order_taker,ask_reports}', false)
on conflict (id) do update set name = excluded.name, sort = excluded.sort, price_month_paise = excluded.price_month_paise, price_quarter_paise = excluded.price_quarter_paise,
  price_year_paise = excluded.price_year_paise, limits = excluded.limits, features = excluded.features, active = excluded.active, updated_at = now();

-- no 50% off any more
update public.discounts set active = false where code = 'PILOT50';
delete from public.app_settings where key = 'pilot50_launch';

-- ---------- the free week ----------
-- A pilot shop with 14 good days (5 or more bills that day) gets Pilot Plus free for 7 days, once, by itself.
create table if not exists public.store_trials (
  store_id uuid primary key references public.stores(id) on delete cascade,
  starts_on date not null,
  ends_on date not null check (ends_on >= starts_on),
  created_at timestamptz not null default now()
);
alter table public.store_trials enable row level security;
revoke all on public.store_trials from anon, authenticated;

create or replace function public._good_days(p_store uuid) returns int language sql stable security definer set search_path = '' as $$
  select count(*)::int from (select 1 from public.bills b where b.store_id = p_store and b.status = 'saved'
    group by (b.created_at at time zone 'Asia/Kolkata')::date having count(*) >= 5) d
$$;

-- Called when the shop opens the app. Does nothing for shops that are not in the pilot, had their week, or have ever paid.
create or replace function public._free_week(p_store uuid) returns void language plpgsql security definer set search_path = '' as $$
declare today date := (now() at time zone 'Asia/Kolkata')::date;
begin
  if not exists (select 1 from public.stores s where s.id = p_store and s.is_pilot)
     or exists (select 1 from public.store_trials t where t.store_id = p_store)
     or exists (select 1 from public.store_subscriptions ss where ss.store_id = p_store) then return; end if;
  if public._good_days(p_store) >= 14 then
    insert into public.store_trials (store_id, starts_on, ends_on) values (p_store, today, today + 6) on conflict do nothing;
  end if;
end $$;

create or replace function public.effective_plan(p_store uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare today date := (now() at time zone 'Asia/Kolkata')::date; s record; pil boolean;
begin
  select ss.plan_id, ss.ends_on, ss.grace_days into s from public.store_subscriptions ss
   where ss.store_id = p_store and ss.status = 'active' and ss.starts_on <= today and today <= ss.ends_on + ss.grace_days
   limit 1;
  if found then
    return jsonb_build_object('plan', s.plan_id, 'ends_on', s.ends_on, 'in_grace', today > s.ends_on, 'days_left', s.ends_on - today, 'source', 'paid');
  end if;
  -- the free week a busy pilot shop earns (0040): Pilot Plus until it ends, then back to the free pilot by itself
  select tr.ends_on into s from public.store_trials tr where tr.store_id = p_store and tr.starts_on <= today and today <= tr.ends_on;
  if found then
    return jsonb_build_object('plan', 'pilot_pro', 'ends_on', s.ends_on, 'in_grace', false, 'days_left', s.ends_on - today, 'source', 'trial');
  end if;
  select st.is_pilot into pil from public.stores st where st.id = p_store;
  if coalesce(pil, false) then
    return jsonb_build_object('plan', 'pilot', 'ends_on', null, 'in_grace', false, 'days_left', null, 'source', 'pilot');
  end if;
  return jsonb_build_object('plan', 'free', 'ends_on', null, 'in_grace', false, 'days_left', null, 'source', 'free');
end $$;

create or replace function public.my_plan() returns jsonb language plpgsql volatile security definer set search_path = '' as $$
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
    'contact', (select a.value from public.app_settings a where a.key = 'contact')
  );
end $$;

create or replace function public.request_plan(p_plan text, p_cycle text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.my_store_id();
begin
  if sid is null then raise exception 'no store'; end if;
  if p_cycle not in ('month','quarter','year') then raise exception 'bad cycle'; end if;
  if not exists (select 1 from public.plans p where p.id = p_plan and p.active and case p_cycle when 'month' then p.price_month_paise when 'quarter' then p.price_quarter_paise else p.price_year_paise end > 0) then raise exception 'bad plan'; end if;
  insert into public.plan_requests (store_id, plan_id, cycle) values (sid, p_plan, p_cycle)
  on conflict (store_id) where status = 'open' do update set plan_id = excluded.plan_id, cycle = excluded.cycle, created_at = now();
  return jsonb_build_object('plan', p_plan, 'cycle', p_cycle, 'at', now());
end $$;

-- One question asked by mic: counts it, and says no after the plan's daily number.
create or replace function public.ask_use() returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare sid uuid := public._store(); lim int; n int;
begin
  select (p.limits->>'asks_day')::int into lim from public.plans p where p.id = public.effective_plan(sid)->>'plan';
  select count(*) into n from public.usage_events e where e.store_id = sid and e.kind = 'ask' and e.at >= (public._today()::timestamp at time zone 'Asia/Kolkata');
  if lim is not null and n >= lim then return jsonb_build_object('ok', false, 'limit', lim, 'used', n); end if;
  insert into public.usage_events (store_id, kind) values (sid, 'ask');
  return jsonb_build_object('ok', true, 'limit', lim, 'used', n + 1);
end $$;

-- Paid tools: the caller's shop, or an error 'plan' when its plan does not include the tool.
create or replace function public._need(p_feature text) returns uuid language plpgsql stable security definer set search_path = '' as $$
declare sid uuid := public._store();
begin
  if not exists (select 1 from public.plans p where p.id = public.effective_plan(sid)->>'plan' and p_feature = any (p.features)) then
    raise exception 'plan' using errcode = '42501', hint = p_feature; end if;
  return sid;
end $$;

-- ---------- admin ----------
create or replace function public._monthly_paise(p_cycle text, p_price int, p_starts date, p_ends date) returns numeric language sql immutable set search_path = '' as $$
  select case p_cycle when 'month' then p_price::numeric when 'pilot' then p_price::numeric when 'quarter' then p_price / 3.0 when 'year' then p_price / 12.0
    else p_price / greatest(1.0, (p_ends - p_starts + 1) / 30.4375) end
$$;

create or replace function public.admin_billing() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'today', public._today(),
    'stores', coalesce((select jsonb_agg(x order by x->>'name') from (
      select jsonb_build_object('id', s.id, 'code', s.code, 'name', s.name, 'area', s.area, 'city', s.city, 'pincode', s.pincode, 'phone', s.phone,
        'status', s.status, 'is_pilot', s.is_pilot, 'cluster', s.pilot_cluster, 'eff', public.effective_plan(s.id),
        'sub', (select jsonb_build_object('id', ss.id, 'plan', ss.plan_id, 'cycle', ss.cycle, 'starts_on', ss.starts_on, 'ends_on', ss.ends_on, 'grace_days', ss.grace_days, 'price', ss.price_paise)
                from public.store_subscriptions ss where ss.store_id = s.id and ss.status = 'active'),
        'last_sub', (select jsonb_build_object('plan', ss.plan_id, 'ends_on', ss.ends_on, 'status', ss.status) from public.store_subscriptions ss where ss.store_id = s.id order by ss.ends_on desc limit 1),
        'request', (select jsonb_build_object('id', r.id, 'plan', r.plan_id, 'cycle', r.cycle, 'at', r.created_at) from public.plan_requests r where r.store_id = s.id and r.status = 'open'),
        'last_paid', (select max(p.paid_on) from public.payments p where p.store_id = s.id and not p.voided),
        'trial', (select jsonb_build_object('starts_on', tr.starts_on, 'ends_on', tr.ends_on) from public.store_trials tr where tr.store_id = s.id),
        'good_days', case when s.is_pilot then public._good_days(s.id) end,
        'bills7', (select count(*) from public.bills b where b.store_id = s.id and b.status = 'saved' and b.created_at > now() - interval '7 days'),
        'last_bill', (select max(b.created_at) from public.bills b where b.store_id = s.id and b.status = 'saved')) x
      from public.stores s) t), '[]'),
    'plans', (select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'month', p.price_month_paise, 'quarter', p.price_quarter_paise, 'year', p.price_year_paise, 'limits', p.limits, 'features', to_jsonb(p.features), 'active', p.active) order by p.sort), '[]') from public.plans p),
    'payments', (select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'store_id', p.store_id, 'store', st.name, 'code', st.code, 'source', p.source, 'amount', p.amount_paise, 'method', p.method,
        'reference', p.reference, 'paid_on', p.paid_on, 'receipt_no', p.receipt_no, 'by', p.received_by) order by p.paid_on desc, p.created_at desc), '[]')
      from public.payments p left join public.stores st on st.id = p.store_id where not p.voided and p.paid_on >= date_trunc('month', public._today())::date - 31),
    'discounts', (select coalesce(jsonb_agg(to_jsonb(d) || jsonb_build_object('used', (select count(*) from public.store_subscriptions ss where ss.discount_id = d.id)) order by d.created_at), '[]') from public.discounts d),
    'settings', (select coalesce(jsonb_object_agg(a.key, a.value), '{}') from public.app_settings a)
  )
$$;

create or replace function public.admin_record_payment(p_who text, p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  st uuid := (p->>'store_id')::uuid; pl text := p->>'plan_id'; cyc text := coalesce(p->>'cycle', 'month');
  amt int := (p->>'amount_paise')::int; paid date := coalesce((p->>'paid_on')::date, public._today());
  cur public.store_subscriptions; disc uuid; base date; newend date; sub_id uuid; pay public.payments; before jsonb;
begin
  if st is null or not exists (select 1 from public.stores where id = st) then raise exception 'store not found'; end if;
  if not exists (select 1 from public.plans where id = pl and price_month_paise > 0) then raise exception 'pick a paid plan'; end if;
  if cyc not in ('month','quarter','year','custom') then raise exception 'bad cycle'; end if;
  if amt is null or amt <= 0 then raise exception 'amount must be more than 0'; end if;
  if coalesce(p->>'method', '') not in ('upi','cash','bank') then raise exception 'method: upi, cash or bank'; end if;
  -- money is collected by hand: nothing is saved until every detail is filled in
  if length(trim(coalesce(p->>'reference', ''))) < 3 then raise exception 'reference needed: UPI/bank transaction number, or who gave the cash'; end if;
  if nullif(p->>'paid_on', '') is null then raise exception 'paid-on date needed'; end if;
  if paid > public._today() then raise exception 'paid-on date is in the future'; end if;
  if nullif(p->>'discount_code', '') is not null then
    select id into disc from public.discounts where code = upper(p->>'discount_code') and active;
    if disc is null then raise exception 'unknown discount code'; end if;
  end if;

  select * into cur from public.store_subscriptions where store_id = st and status = 'active' for update;
  before := to_jsonb(cur);
  -- same plan and still within grace: extend from the paid-till date; otherwise start today
  if cur.id is not null and cur.plan_id = pl and cur.ends_on + cur.grace_days >= public._today() then
    base := cur.ends_on + 1;
  else
    base := public._today();
  end if;
  newend := case cyc when 'month' then (base + interval '1 month')::date - 1
                     when 'quarter' then (base + interval '3 months')::date - 1
                     when 'year' then (base + interval '1 year')::date - 1
                     else (p->>'until')::date end;
  if newend is null or newend < base then raise exception 'custom cycle needs an "until" date after %', base; end if;

  if cur.id is not null and cur.plan_id = pl and base = cur.ends_on + 1 then
    update public.store_subscriptions set ends_on = newend, cycle = cyc, price_paise = amt, discount_id = coalesce(disc, discount_id),
      grace_days = coalesce((p->>'grace_days')::int, grace_days) where id = cur.id returning id into sub_id;
  else
    if cur.id is not null then update public.store_subscriptions set status = 'replaced' where id = cur.id; end if;
    insert into public.store_subscriptions (store_id, plan_id, cycle, starts_on, ends_on, grace_days, price_paise, discount_id, note, created_by)
    values (st, pl, cyc, base, newend, coalesce((p->>'grace_days')::int, 7), amt, disc, nullif(p->>'note', ''), p_who) returning id into sub_id;
  end if;

  insert into public.payments (store_id, subscription_id, source, amount_paise, method, reference, paid_on, received_by, note, receipt_no)
  values (st, sub_id, 'subscription', amt, p->>'method', nullif(p->>'reference', ''), paid, p_who,
    nullif(concat_ws(' · ', nullif(p->>'note', ''),
      case when (p->>'list_paise')::int > amt then 'list ₹' || ((p->>'list_paise')::int / 100) || ', discount ₹' || (((p->>'list_paise')::int - amt) / 100) end,
      nullif(p->>'discount_note', '')), ''),
    public.next_receipt_no(paid))
  returning * into pay;

  update public.plan_requests set status = 'done', closed_at = now() where store_id = st and status = 'open';
  perform public._audit(p_who, 'record_payment', 'store', st::text, before,
    jsonb_build_object('payment', to_jsonb(pay), 'subscription', (select to_jsonb(ss) from public.store_subscriptions ss where ss.id = sub_id)));
  return jsonb_build_object('payment', to_jsonb(pay), 'ends_on', newend, 'eff', public.effective_plan(st));
end $$;

create or replace function public.admin_plan_update(p_who text, p_id text, p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare b public.plans; a public.plans;
begin
  select * into b from public.plans where id = p_id for update;
  if b.id is null then raise exception 'plan not found'; end if;
  if p_id = 'free' and coalesce((p->>'month')::int, 0) <> 0 then raise exception 'Free stays at ₹0'; end if;
  update public.plans set
    name = coalesce(nullif(trim(p->>'name'), ''), name),
    price_month_paise = coalesce((p->>'month')::int, price_month_paise),
    price_quarter_paise = case when p ? 'quarter' then (p->>'quarter')::int else price_quarter_paise end,
    price_year_paise = case when p ? 'year' then (p->>'year')::int else price_year_paise end,
    limits = case when p ? 'limits' then limits || (p->'limits') else limits end,
    features = case when p ? 'features' then array(select jsonb_array_elements_text(p->'features')) else features end,
    active = coalesce((p->>'active')::boolean, active),
    updated_at = now()
  where id = p_id returning * into a;
  perform public._audit(p_who, 'plan_update', 'plan', p_id, to_jsonb(b), to_jsonb(a));
  return to_jsonb(a);
end $$;

create or replace function public.admin_revenue() returns jsonb language sql stable security definer set search_path = '' as $$
  with t as (select public._today() d),
  live as (  -- subscriptions that count right now (not in grace)
    select ss.*, s.code, s.name, s.phone from public.store_subscriptions ss join public.stores s on s.id = ss.store_id, t
    where ss.status = 'active' and ss.starts_on <= t.d and t.d <= ss.ends_on
  ),
  months as (select generate_series(date_trunc('month', (select d from t)) - interval '11 months', date_trunc('month', (select d from t)), interval '1 month')::date m),
  pay as (select date_trunc('month', p.paid_on)::date m, p.source, sum(p.amount_paise) a from public.payments p where not p.voided group by 1, 2),
  bags as (select date_trunc('month', (b.updated_at at time zone 'Asia/Kolkata'))::date m, sum(round(b.total * 100)) a from public.bag_orders b where b.status = 'delivered' group by 1),
  eff as (select s.id, s.is_pilot, public.effective_plan(s.id) e from public.stores s)
  select jsonb_build_object(
    'mrr', (select coalesce(round(sum(public._monthly_paise(cycle, price_paise, starts_on, ends_on))), 0) from live),
    'month', (select jsonb_build_object(
        'subscription', coalesce((select a from pay where m = date_trunc('month', t.d)::date and source = 'subscription'), 0),
        'sponsor', coalesce((select a from pay where m = date_trunc('month', t.d)::date and source = 'sponsor'), 0),
        'other', coalesce((select a from pay where m = date_trunc('month', t.d)::date and source = 'other'), 0),
        'bags', coalesce((select a from bags where m = date_trunc('month', t.d)::date), 0)) from t),
    'by_plan', (select coalesce(jsonb_object_agg(p, n), '{}') from (select e->>'plan' p, count(*) n from eff where e->>'source' = 'paid' group by 1) x),
    'pilot', (select jsonb_build_object('stores', count(*) filter (where is_pilot), 'pilot_pro', count(*) filter (where is_pilot and e->>'source' = 'paid' and e->>'plan' = 'pilot_pro'),
               'trial', count(*) filter (where e->>'source' = 'trial'),
               'paid_other', count(*) filter (where is_pilot and e->>'source' = 'paid' and e->>'plan' <> 'pilot_pro')) from eff),
    'table', (select jsonb_agg(jsonb_build_object('m', mo.m,
        'subscription', coalesce((select a from pay where pay.m = mo.m and source = 'subscription'), 0),
        'sponsor', coalesce((select a from pay where pay.m = mo.m and source = 'sponsor'), 0),
        'other', coalesce((select a from pay where pay.m = mo.m and source = 'other'), 0),
        'bags', coalesce((select a from bags where bags.m = mo.m), 0)) order by mo.m desc) from months mo),
    'due7', (select coalesce(jsonb_agg(jsonb_build_object('store_id', store_id, 'code', code, 'name', name, 'phone', phone, 'plan', plan_id, 'cycle', cycle, 'ends_on', ends_on, 'price', price_paise) order by ends_on), '[]')
             from live, t where ends_on between t.d and t.d + 7),
    'grace', (select coalesce(jsonb_agg(jsonb_build_object('store_id', ss.store_id, 'code', s.code, 'name', s.name, 'phone', s.phone, 'plan', ss.plan_id, 'cycle', ss.cycle, 'ends_on', ss.ends_on, 'price', ss.price_paise, 'grace_until', ss.ends_on + ss.grace_days) order by ss.ends_on), '[]')
              from public.store_subscriptions ss join public.stores s on s.id = ss.store_id, t where ss.status = 'active' and t.d > ss.ends_on and t.d <= ss.ends_on + ss.grace_days),
    'expired', (select coalesce(jsonb_agg(jsonb_build_object('store_id', x.store_id, 'code', x.code, 'name', x.name, 'phone', x.phone, 'plan', x.plan_id, 'cycle', x.cycle, 'ends_on', x.ends_on, 'price', x.price_paise) order by x.ends_on desc), '[]')
               from (select distinct on (ss.store_id) ss.*, s.code, s.name, s.phone from public.store_subscriptions ss join public.stores s on s.id = ss.store_id
                     where ss.status in ('active','cancelled') order by ss.store_id, ss.ends_on desc) x, t
               where x.ends_on + case when x.status = 'active' then x.grace_days else 0 end < t.d and x.ends_on >= t.d - 30
                 and (public.effective_plan(x.store_id)->>'source') <> 'paid'),
    'pay_upi', (select value from public.app_settings where key = 'pay_upi')
  )
$$;

do $$ declare f text; begin
  foreach f in array array['public._good_days(uuid)','public._free_week(uuid)','public._need(text)','public.effective_plan(uuid)','public._monthly_paise(text,int,date,date)','public.admin_billing()',
    'public.admin_record_payment(text,jsonb)','public.admin_plan_update(text,text,jsonb)','public.admin_revenue()'] loop
    execute 'revoke all on function ' || f || ' from public, anon, authenticated';
    execute 'grant execute on function ' || f || ' to service_role';
  end loop;
  foreach f in array array['public.my_plan()','public.request_plan(text,text)','public.ask_use()'] loop
    execute 'revoke all on function ' || f || ' from public, anon';
    execute 'grant execute on function ' || f || ' to authenticated';
  end loop;
end $$;
