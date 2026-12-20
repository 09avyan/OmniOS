-- 0035: a "phone" for the plan limit = a logged-in phone used in the last 30 days (not every session ever made).
-- Old, unused rows stop counting on their own; nobody is locked out by phones they no longer use.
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
    'phones', (select count(distinct coalesce(d.device_key, d.session_id::text)) from public.store_devices d
               where d.store_id = p_store and not d.revoked and d.last_seen > now() - interval '30 days')
  )
$$;
create index if not exists store_devices_store_seen on public.store_devices (store_id, last_seen desc) where not revoked;
revoke all on function public.plan_usage(uuid) from public, anon, authenticated;
grant execute on function public.plan_usage(uuid) to service_role;
