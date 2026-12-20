-- Admin money: billing, payments, plans, discounts, settings, revenue and pilot reports.
-- Service role only (called by the admin edge function, which passes the admin's email as p_who).
-- Every change writes one audit_log row. Additive and safe to re-run.

create or replace function public._audit(p_who text, p_action text, p_entity text, p_id text, p_before jsonb, p_after jsonb) returns void
language sql security definer set search_path = '' as $$
  insert into public.audit_log (who, action, entity, entity_id, before, after) values (coalesce(nullif(p_who, ''), 'unknown'), p_action, p_entity, p_id, p_before, p_after)
$$;

create or replace function public._today() returns date language sql stable set search_path = '' as $$ select (now() at time zone 'Asia/Kolkata')::date $$;

-- Monthly value of a subscription in paise (for MRR).
create or replace function public._monthly_paise(p_cycle text, p_price int, p_starts date, p_ends date) returns numeric language sql immutable set search_path = '' as $$
  select case p_cycle when 'month' then p_price::numeric when 'pilot' then p_price::numeric when 'year' then p_price / 12.0
    else p_price / greatest(1.0, (p_ends - p_starts + 1) / 30.4375) end
$$;

-- ---------- Billing list ----------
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
        'last_paid', (select max(p.paid_on) from public.payments p where p.store_id = s.id and not p.voided)) x
      from public.stores s) t), '[]'),
    'plans', (select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'month', p.price_month_paise, 'year', p.price_year_paise, 'limits', p.limits, 'features', to_jsonb(p.features), 'active', p.active) order by p.sort), '[]') from public.plans p),
    'discounts', (select coalesce(jsonb_agg(to_jsonb(d) || jsonb_build_object('used', (select count(*) from public.store_subscriptions ss where ss.discount_id = d.id)) order by d.created_at), '[]') from public.discounts d),
    'settings', (select coalesce(jsonb_object_agg(a.key, a.value), '{}') from public.app_settings a)
  )
$$;

-- ---------- One store: history ----------
create or replace function public.admin_store_billing(p_store uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'eff', public.effective_plan(p_store), 'usage', public.plan_usage(p_store),
    'subs', (select coalesce(jsonb_agg(to_jsonb(ss) order by ss.created_at desc), '[]') from public.store_subscriptions ss where ss.store_id = p_store),
    'payments', (select coalesce(jsonb_agg(to_jsonb(p) order by p.paid_on desc, p.created_at desc), '[]') from public.payments p where p.store_id = p_store),
    'requests', (select coalesce(jsonb_agg(to_jsonb(r) order by r.created_at desc), '[]') from public.plan_requests r where r.store_id = p_store),
    'audit', (select coalesce(jsonb_agg(to_jsonb(a) order by a.at desc), '[]') from (select * from public.audit_log a where a.entity = 'store' and a.entity_id = p_store::text order by a.at desc limit 50) a)
  )
$$;

-- ---------- Record a payment (creates or extends the subscription in one go) ----------
-- p: store_id, plan_id, cycle month|year|custom, until (custom only), amount_paise, list_paise, discount_code, discount_note,
--    method, reference, paid_on, note, grace_days
create or replace function public.admin_record_payment(p_who text, p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  st uuid := (p->>'store_id')::uuid; pl text := p->>'plan_id'; cyc text := coalesce(p->>'cycle', 'month');
  amt int := (p->>'amount_paise')::int; paid date := coalesce((p->>'paid_on')::date, public._today());
  cur public.store_subscriptions; disc uuid; base date; newend date; sub_id uuid; pay public.payments; before jsonb;
begin
  if st is null or not exists (select 1 from public.stores where id = st) then raise exception 'store not found'; end if;
  if not exists (select 1 from public.plans where id = pl and price_month_paise > 0) then raise exception 'pick a paid plan'; end if;
  if cyc not in ('month','year','custom') then raise exception 'bad cycle'; end if;
  if amt is null or amt <= 0 then raise exception 'amount must be more than 0'; end if;
  if coalesce(p->>'method', '') not in ('upi','cash','bank') then raise exception 'method: upi, cash or bank'; end if;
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

-- Sponsor or other money in (no subscription). p: source sponsor|other, campaign_id, store_id, amount_paise, method, reference, paid_on, note
create or replace function public.admin_record_other_payment(p_who text, p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare pay public.payments; src text := coalesce(p->>'source', 'other'); paid date := coalesce((p->>'paid_on')::date, public._today());
begin
  if src not in ('sponsor','other') then raise exception 'source: sponsor or other'; end if;
  if coalesce((p->>'amount_paise')::int, 0) <= 0 then raise exception 'amount must be more than 0'; end if;
  if coalesce(p->>'method', '') not in ('upi','cash','bank') then raise exception 'method: upi, cash or bank'; end if;
  if src = 'sponsor' and nullif(p->>'campaign_id', '') is null then raise exception 'sponsor payments need a campaign'; end if;
  insert into public.payments (store_id, source, campaign_id, amount_paise, method, reference, paid_on, received_by, note, receipt_no)
  values (nullif(p->>'store_id', '')::uuid, src, nullif(p->>'campaign_id', '')::uuid, (p->>'amount_paise')::int, p->>'method', nullif(p->>'reference', ''),
    paid, p_who, nullif(p->>'note', ''), public.next_receipt_no(paid)) returning * into pay;
  perform public._audit(p_who, 'record_payment', case when src = 'sponsor' then 'campaign' else 'payment' end,
    coalesce(pay.campaign_id::text, pay.id::text), null, to_jsonb(pay));
  return to_jsonb(pay);
end $$;

create or replace function public.admin_void_payment(p_who text, p_id uuid, p_reason text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare b public.payments; a public.payments;
begin
  if length(trim(coalesce(p_reason, ''))) < 3 then raise exception 'a reason is needed'; end if;
  select * into b from public.payments where id = p_id for update;
  if b.id is null then raise exception 'payment not found'; end if;
  if b.voided then raise exception 'already voided'; end if;
  update public.payments set voided = true, void_reason = trim(p_reason) where id = p_id returning * into a;
  perform public._audit(p_who, 'void_payment', case when b.store_id is not null then 'store' when b.campaign_id is not null then 'campaign' else 'payment' end,
    coalesce(b.store_id::text, b.campaign_id::text, b.id::text), to_jsonb(b), to_jsonb(a));
  return to_jsonb(a);
end $$;

-- Put a store on a plan without a payment (free months, pilot pro by hand, correcting a mistake). p: store_id, plan_id, cycle, starts_on, ends_on, price_paise, grace_days, note
-- plan_id 'free' = end the current subscription now.
create or replace function public.admin_set_plan(p_who text, p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st uuid := (p->>'store_id')::uuid; cur public.store_subscriptions; n public.store_subscriptions;
begin
  if st is null or not exists (select 1 from public.stores where id = st) then raise exception 'store not found'; end if;
  select * into cur from public.store_subscriptions where store_id = st and status = 'active' for update;
  if p->>'plan_id' = 'free' then
    if cur.id is null then raise exception 'store has no active plan'; end if;
    update public.store_subscriptions set status = 'cancelled', note = concat_ws(' · ', note, nullif(p->>'note', '')) where id = cur.id;
    perform public._audit(p_who, 'cancel_plan', 'store', st::text, to_jsonb(cur), null);
    return public.effective_plan(st);
  end if;
  if not exists (select 1 from public.plans where id = p->>'plan_id') or p->>'plan_id' in ('free','pilot') then raise exception 'pick a plan to sell (pilot is a store flag)'; end if;
  if (p->>'ends_on')::date is null then raise exception 'paid-till date needed'; end if;
  if cur.id is not null then update public.store_subscriptions set status = 'replaced' where id = cur.id; end if;
  insert into public.store_subscriptions (store_id, plan_id, cycle, starts_on, ends_on, grace_days, price_paise, note, created_by)
  values (st, p->>'plan_id', coalesce(nullif(p->>'cycle', ''), 'custom'), coalesce((p->>'starts_on')::date, public._today()), (p->>'ends_on')::date,
    coalesce((p->>'grace_days')::int, 7), coalesce((p->>'price_paise')::int, 0), nullif(p->>'note', ''), p_who) returning * into n;
  update public.plan_requests set status = 'done', closed_at = now() where store_id = st and status = 'open';
  perform public._audit(p_who, 'set_plan', 'store', st::text, to_jsonb(cur), to_jsonb(n));
  return public.effective_plan(st);
end $$;

create or replace function public.admin_extend(p_who text, p_store uuid, p_days int, p_note text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare b public.store_subscriptions; a public.store_subscriptions;
begin
  if p_days is null or p_days = 0 or abs(p_days) > 400 then raise exception 'days: 1 to 400 (negative shortens)'; end if;
  select * into b from public.store_subscriptions where store_id = p_store and status = 'active' for update;
  if b.id is null then raise exception 'store has no active plan'; end if;
  if b.ends_on + p_days < b.starts_on then raise exception 'would end before it starts'; end if;
  update public.store_subscriptions set ends_on = ends_on + p_days, note = concat_ws(' · ', note, nullif(p_note, '')) where id = b.id returning * into a;
  perform public._audit(p_who, 'extend', 'store', p_store::text, to_jsonb(b), to_jsonb(a));
  return public.effective_plan(p_store);
end $$;

-- Pilot flag and cluster for many stores at once. p: ids uuid[], on bool, cluster text (null = leave)
create or replace function public.admin_mark_pilot(p_who text, p jsonb) returns int language plpgsql security definer set search_path = '' as $$
declare r record; n int := 0;
begin
  for r in select s.* from public.stores s where s.id in (select jsonb_array_elements_text(p->'ids')::uuid) for update loop
    update public.stores set is_pilot = coalesce((p->>'on')::boolean, is_pilot), pilot_cluster = case when p ? 'cluster' then nullif(p->>'cluster', '') else pilot_cluster end where id = r.id;
    perform public._audit(p_who, 'pilot', 'store', r.id::text, jsonb_build_object('is_pilot', r.is_pilot, 'cluster', r.pilot_cluster),
      (select jsonb_build_object('is_pilot', s.is_pilot, 'cluster', s.pilot_cluster) from public.stores s where s.id = r.id));
    n := n + 1;
  end loop;
  return n;
end $$;

-- City and pincode (sponsored targeting). p: store_id, city, pincode
create or replace function public.admin_store_place(p_who text, p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare b jsonb; st uuid := (p->>'store_id')::uuid;
begin
  select jsonb_build_object('city', city, 'pincode', pincode) into b from public.stores where id = st;
  if b is null then raise exception 'store not found'; end if;
  update public.stores set city = nullif(trim(p->>'city'), ''), pincode = nullif(trim(p->>'pincode'), '') where id = st;
  perform public._audit(p_who, 'place', 'store', st::text, b, jsonb_build_object('city', nullif(trim(p->>'city'), ''), 'pincode', nullif(trim(p->>'pincode'), '')));
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.admin_request_close(p_who text, p_id uuid, p_status text, p_note text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare b public.plan_requests; a public.plan_requests;
begin
  if p_status not in ('done','dropped') then raise exception 'status: done or dropped'; end if;
  select * into b from public.plan_requests where id = p_id and status = 'open' for update;
  if b.id is null then raise exception 'request not open'; end if;
  update public.plan_requests set status = p_status, note = nullif(p_note, ''), closed_at = now() where id = p_id returning * into a;
  perform public._audit(p_who, 'plan_request_' || p_status, 'store', b.store_id::text, to_jsonb(b), to_jsonb(a));
  return to_jsonb(a);
end $$;

-- Plans: price changes apply to NEW subscriptions only (existing ones keep their own price_paise). p: name, month, year, limits, features, active
create or replace function public.admin_plan_update(p_who text, p_id text, p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare b public.plans; a public.plans;
begin
  select * into b from public.plans where id = p_id for update;
  if b.id is null then raise exception 'plan not found'; end if;
  if p_id = 'free' and coalesce((p->>'month')::int, 0) <> 0 then raise exception 'Free stays at ₹0'; end if;
  update public.plans set
    name = coalesce(nullif(trim(p->>'name'), ''), name),
    price_month_paise = coalesce((p->>'month')::int, price_month_paise),
    price_year_paise = case when p ? 'year' then (p->>'year')::int else price_year_paise end,
    limits = case when p ? 'limits' then limits || (p->'limits') else limits end,
    features = case when p ? 'features' then array(select jsonb_array_elements_text(p->'features')) else features end,
    active = coalesce((p->>'active')::boolean, active),
    updated_at = now()
  where id = p_id returning * into a;
  perform public._audit(p_who, 'plan_update', 'plan', p_id, to_jsonb(b), to_jsonb(a));
  return to_jsonb(a);
end $$;

-- p: id (absent = new), code, kind, value, plan_ids, first_cycle_only, valid_from, valid_to, max_uses, note, active
create or replace function public.admin_discount_upsert(p_who text, p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare b public.discounts; a public.discounts;
begin
  if nullif(p->>'id', '') is not null then select * into b from public.discounts where id = (p->>'id')::uuid for update; end if;
  if b.id is null then
    insert into public.discounts (code, kind, value, plan_ids, first_cycle_only, valid_from, valid_to, max_uses, note, active)
    values (upper(trim(p->>'code')), p->>'kind', (p->>'value')::int, coalesce(array(select jsonb_array_elements_text(p->'plan_ids')), '{}'),
      coalesce((p->>'first_cycle_only')::boolean, false), (p->>'valid_from')::date, (p->>'valid_to')::date, (p->>'max_uses')::int, nullif(p->>'note', ''), coalesce((p->>'active')::boolean, true))
    returning * into a;
  else
    update public.discounts set
      kind = coalesce(p->>'kind', kind), value = coalesce((p->>'value')::int, value),
      plan_ids = case when p ? 'plan_ids' then array(select jsonb_array_elements_text(p->'plan_ids')) else plan_ids end,
      first_cycle_only = coalesce((p->>'first_cycle_only')::boolean, first_cycle_only),
      valid_from = case when p ? 'valid_from' then (p->>'valid_from')::date else valid_from end,
      valid_to = case when p ? 'valid_to' then (p->>'valid_to')::date else valid_to end,
      max_uses = case when p ? 'max_uses' then (p->>'max_uses')::int else max_uses end,
      note = case when p ? 'note' then nullif(p->>'note', '') else note end,
      active = coalesce((p->>'active')::boolean, active)
    where id = b.id returning * into a;
  end if;
  perform public._audit(p_who, 'discount', 'discount', a.id::text, to_jsonb(b), to_jsonb(a));
  return to_jsonb(a);
end $$;

-- Settings: contact {name, phone}, pay_upi {vpa, name}, pilot50_launch "YYYY-MM-DD" (also sets PILOT50's dates: launch .. launch + 30)
create or replace function public.admin_settings_set(p_who text, p_key text, p_value jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare b jsonb; d date;
begin
  if p_key not in ('contact','pay_upi','pilot50_launch') then raise exception 'unknown setting'; end if;
  if p_key = 'contact' and coalesce(p_value->>'phone', '') !~ '^[6-9][0-9]{9}$' then raise exception 'contact phone: 10 digits'; end if;
  if p_key = 'pay_upi' and coalesce(p_value->>'vpa', '') !~ '^[A-Za-z0-9._-]{2,}@[A-Za-z]{2,}$' then raise exception 'UPI ID looks wrong'; end if;
  select value into b from public.app_settings where key = p_key;
  insert into public.app_settings (key, value, updated_at) values (p_key, p_value, now()) on conflict (key) do update set value = excluded.value, updated_at = now();
  if p_key = 'pilot50_launch' then
    d := (p_value #>> '{}')::date;
    update public.discounts set valid_from = d, valid_to = d + 30 where code = 'PILOT50';
  end if;
  perform public._audit(p_who, 'settings', 'settings', p_key, b, p_value);
  return p_value;
end $$;

-- ---------- Revenue ----------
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
    'pilot', (select jsonb_build_object('stores', count(*) filter (where is_pilot), 'pilot_pro', count(*) filter (where is_pilot and e->>'plan' = 'pilot_pro'),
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

-- Rows for CSV export. what: payments | subscriptions
create or replace function public.admin_money_rows(p_what text) returns jsonb language sql stable security definer set search_path = '' as $$
  select case p_what
    when 'payments' then (select coalesce(jsonb_agg(jsonb_build_object('receipt_no', p.receipt_no, 'paid_on', p.paid_on, 'store', s.code, 'source', p.source, 'campaign_id', p.campaign_id,
        'amount_rupees', round(p.amount_paise / 100.0, 2), 'method', p.method, 'reference', p.reference, 'received_by', p.received_by, 'note', p.note, 'voided', p.voided, 'void_reason', p.void_reason) order by p.paid_on, p.receipt_no), '[]')
      from public.payments p left join public.stores s on s.id = p.store_id)
    when 'subscriptions' then (select coalesce(jsonb_agg(jsonb_build_object('store', s.code, 'name', s.name, 'plan', ss.plan_id, 'cycle', ss.cycle, 'starts_on', ss.starts_on, 'ends_on', ss.ends_on,
        'grace_days', ss.grace_days, 'price_rupees', round(ss.price_paise / 100.0, 2), 'status', ss.status, 'note', ss.note, 'created_by', ss.created_by, 'created_at', ss.created_at) order by ss.created_at), '[]')
      from public.store_subscriptions ss join public.stores s on s.id = ss.store_id)
  end
$$;

-- ---------- Pilot ----------
create or replace function public.admin_pilot() returns jsonb language sql stable security definer set search_path = '' as $$
  with t as (select public._today() d, now() - interval '30 days' since)
  select coalesce(jsonb_agg(x order by x->>'cluster' nulls last, x->>'name'), '[]') from (
    select jsonb_build_object('id', s.id, 'code', s.code, 'name', s.name, 'cluster', s.pilot_cluster, 'eff', public.effective_plan(s.id),
      'bill_days', (select count(distinct (b.created_at at time zone 'Asia/Kolkata')::date) from public.bills b, t where b.store_id = s.id and b.status = 'saved' and b.created_at >= t.since),
      'bills', (select count(*) from public.bills b, t where b.store_id = s.id and b.status = 'saved' and b.created_at >= t.since),
      'stock_weeks', (select count(distinct date_trunc('week', e.at at time zone 'Asia/Kolkata')) from public.usage_events e, t where e.store_id = s.id and e.kind = 'stock_check' and e.at >= now() - interval '28 days'),
      'stock_counts', (select count(*) from public.usage_events e, t where e.store_id = s.id and e.kind = 'stock_check' and e.at >= t.since),
      'receipts', (select count(*) from public.usage_events e, t where e.store_id = s.id and e.kind = 'ai' and e.meta->>'what' = 'receipt' and e.at >= t.since),
      'first_bill', (select min(b.created_at) from public.bills b where b.store_id = s.id and b.status = 'saved')) x
    from public.stores s where s.is_pilot) y
$$;

do $$ declare f text; begin
  foreach f in array array['public._audit(text,text,text,text,jsonb,jsonb)','public._today()','public._monthly_paise(text,int,date,date)',
    'public.admin_billing()','public.admin_store_billing(uuid)','public.admin_record_payment(text,jsonb)','public.admin_record_other_payment(text,jsonb)',
    'public.admin_void_payment(text,uuid,text)','public.admin_set_plan(text,jsonb)','public.admin_extend(text,uuid,int,text)','public.admin_mark_pilot(text,jsonb)',
    'public.admin_store_place(text,jsonb)','public.admin_request_close(text,uuid,text,text)','public.admin_plan_update(text,text,jsonb)',
    'public.admin_discount_upsert(text,jsonb)','public.admin_settings_set(text,text,jsonb)','public.admin_revenue()','public.admin_money_rows(text)','public.admin_pilot()'] loop
    execute 'revoke all on function ' || f || ' from public, anon, authenticated';
    execute 'grant execute on function ' || f || ' to service_role';
  end loop;
end $$;
