-- Entitlements: which plan a shop is on right now, what it has used, and the checks the edge functions call.
-- Computed on read (no cron): a store past ends_on + grace_days is Free everywhere the moment the date passes.
-- Dates and month/day boundaries are India time (Asia/Kolkata). Additive and safe to re-run.

create index if not exists usage_events_store_kind_at on public.usage_events (store_id, kind, at);

-- { plan, ends_on, in_grace, days_left, source: paid|pilot|free }
create or replace function public.effective_plan(p_store uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare today date := (now() at time zone 'Asia/Kolkata')::date; s record; pil boolean;
begin
  select ss.plan_id, ss.ends_on, ss.grace_days into s from public.store_subscriptions ss
   where ss.store_id = p_store and ss.status = 'active' and ss.starts_on <= today and today <= ss.ends_on + ss.grace_days
   limit 1;
  if found then
    return jsonb_build_object('plan', s.plan_id, 'ends_on', s.ends_on, 'in_grace', today > s.ends_on, 'days_left', s.ends_on - today, 'source', 'paid');
  end if;
  select st.is_pilot into pil from public.stores st where st.id = p_store;
  if coalesce(pil, false) then
    return jsonb_build_object('plan', 'pilot', 'ends_on', null, 'in_grace', false, 'days_left', null, 'source', 'pilot');
  end if;
  return jsonb_build_object('plan', 'free', 'ends_on', null, 'in_grace', false, 'days_left', null, 'source', 'free');
end $$;

-- This month's receipts and Sarvam minutes, today's AI text help, and logged-in phones.
create or replace function public.plan_usage(p_store uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  with b as (
    select (date_trunc('month', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata') as m0,
           (date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata') as d0
  )
  select jsonb_build_object(
    'receipts', (select count(*) from public.usage_events e, b where e.store_id = p_store and e.kind = 'ai' and e.meta->>'what' = 'receipt' and e.at >= b.m0),
    'sarvam_sec', (select coalesce(sum(case when (e.meta->>'secs') ~ '^[0-9]+(\.[0-9]+)?$' then (e.meta->>'secs')::numeric else 0 end), 0)
                   from public.usage_events e, b where e.store_id = p_store and e.kind = 'hear' and e.meta->>'ok' = 'true' and e.at >= b.m0),
    'ai_today', (select count(*) from public.usage_events e, b where e.store_id = p_store and e.kind = 'ai' and coalesce(e.meta->>'what', 'voice') = 'voice' and e.at >= b.d0),
    'phones', (select count(*) from public.store_devices d where d.store_id = p_store and not d.revoked)
  )
$$;

-- Edge functions ask before doing paid work. what: hear | ai | receipt | phone (a NEW phone logging in).
-- Returns { ok, code, limit, used, plan }. code is what the app turns into a friendly message.
create or replace function public.plan_check(p_store uuid, p_what text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare ep jsonb := public.effective_plan(p_store); pl record; u jsonb := public.plan_usage(p_store); lim numeric; used numeric;
begin
  select p.limits, p.features into pl from public.plans p where p.id = ep->>'plan';
  if not found then select p.limits, p.features into pl from public.plans p where p.id = 'free'; end if;
  if p_what = 'hear' then
    lim := coalesce((pl.limits->>'sarvam_min_month')::numeric, 0) * 60; used := (u->>'sarvam_sec')::numeric;
    if not ('better_hearing' = any(pl.features)) or used >= lim then
      return jsonb_build_object('ok', false, 'code', 'plan_hear', 'limit', lim / 60, 'used', round(used / 60), 'plan', ep->>'plan');
    end if;
  elsif p_what = 'ai' then
    lim := coalesce((pl.limits->>'ai_day')::numeric, 0); used := (u->>'ai_today')::numeric;
    if used >= lim then return jsonb_build_object('ok', false, 'code', 'plan_ai', 'limit', lim, 'used', used, 'plan', ep->>'plan'); end if;
  elsif p_what = 'receipt' then
    lim := coalesce((pl.limits->>'receipts_month')::numeric, 0); used := (u->>'receipts')::numeric;
    if used >= lim then return jsonb_build_object('ok', false, 'code', 'plan_receipt', 'limit', lim, 'used', used, 'plan', ep->>'plan'); end if;
  elsif p_what = 'phone' then
    lim := coalesce((pl.limits->>'phones')::numeric, 1); used := (u->>'phones')::numeric;
    if used >= lim then return jsonb_build_object('ok', false, 'code', 'plan_phones', 'limit', lim, 'used', used, 'plan', ep->>'plan'); end if;
  else
    return jsonb_build_object('ok', false, 'code', 'bad_check');
  end if;
  return jsonb_build_object('ok', true, 'limit', lim, 'used', used, 'plan', ep->>'plan');
end $$;

-- Shop app: everything the Plans screen and the gates need, in one request.
create or replace function public.my_plan() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare sid uuid := public.my_store_id(); ep jsonb; pl record;
begin
  if sid is null then raise exception 'no store'; end if;
  ep := public.effective_plan(sid);
  select p.name, p.limits, p.features into pl from public.plans p where p.id = ep->>'plan';
  return ep || jsonb_build_object(
    'name', pl.name, 'limits', pl.limits, 'features', to_jsonb(pl.features),
    'usage', public.plan_usage(sid),
    'is_pilot', (select st.is_pilot from public.stores st where st.id = sid),
    'plans', (select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'month', p.price_month_paise, 'year', p.price_year_paise,
                'limits', p.limits, 'features', to_jsonb(p.features)) order by p.sort), '[]') from public.plans p where p.active),
    'request', (select jsonb_build_object('plan', r.plan_id, 'cycle', r.cycle, 'at', r.created_at) from public.plan_requests r where r.store_id = sid and r.status = 'open'),
    'contact', (select a.value from public.app_settings a where a.key = 'contact')
  );
end $$;

-- "Mujhe yeh plan chahiye": one open request per shop (asking again updates it). The owner sees it in Admin → Billing.
create or replace function public.request_plan(p_plan text, p_cycle text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.my_store_id();
begin
  if sid is null then raise exception 'no store'; end if;
  if p_cycle not in ('month','year') then raise exception 'bad cycle'; end if;
  if not exists (select 1 from public.plans p where p.id = p_plan and p.active and p.price_month_paise > 0) then raise exception 'bad plan'; end if;
  insert into public.plan_requests (store_id, plan_id, cycle) values (sid, p_plan, p_cycle)
  on conflict (store_id) where status = 'open' do update set plan_id = excluded.plan_id, cycle = excluded.cycle, created_at = now();
  return jsonb_build_object('plan', p_plan, 'cycle', p_cycle, 'at', now());
end $$;

revoke all on function public.effective_plan(uuid), public.plan_usage(uuid), public.plan_check(uuid, text), public.my_plan(), public.request_plan(text, text) from public, anon, authenticated;
grant execute on function public.effective_plan(uuid), public.plan_usage(uuid), public.plan_check(uuid, text) to service_role;
grant execute on function public.my_plan(), public.request_plan(text, text) to authenticated;
