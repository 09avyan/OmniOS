-- Better hearing: Google's free speech service first, Sarvam (paid per second) second. hear_gate now says which of the two may be used:
-- {store, free, paid}. free = the free daily calls, shared by all shops, are not used up. paid = Sarvam still has credit.
-- Pilot Plus gets 90 minutes a month (was 45), counted for both services together. Additive; safe to re-run.

create or replace function public.sarvam_seconds(p_from timestamptz)
returns numeric language sql stable security definer set search_path = '' as $$
  select coalesce(sum(coalesce((meta->>'secs')::numeric, 8)), 0)
  from public.usage_events where kind = 'hear' and (meta->>'ok')::boolean and at >= p_from and meta->>'by' is distinct from 'free'
$$;

-- one function only: two versions with different arguments make the API refuse the call
drop function if exists public.hear_gate(timestamptz, numeric, int);
create or replace function public.hear_gate(p_budget_from timestamptz, p_budget_sec numeric, p_per_day int, p_free_day int default 0)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare sto uuid := public.my_store_id(); pc jsonb; n int; is_free boolean; is_paid boolean;
begin
  if sto is null then return jsonb_build_object('error', 'no_store'); end if;
  -- Google's day starts at midnight Pacific time
  is_free := (select count(*) from public.usage_events where kind = 'hear' and meta->>'by' = 'free'
              and at >= date_trunc('day', now() at time zone 'America/Los_Angeles') at time zone 'America/Los_Angeles') < p_free_day;
  -- Sarvam said "pay" in the last 12 hours, or its credit is used up
  is_paid := not exists (select 1 from public.usage_events where kind = 'hear' and meta->>'status' = '402' and at >= now() - interval '12 hours')
             and public.sarvam_seconds(p_budget_from) < p_budget_sec;
  if not is_free and not is_paid then return jsonb_build_object('off', true, 'why', 'budget'); end if;
  begin
    pc := public.plan_check(sto, 'hear');
    if (pc->>'ok')::boolean is false then return jsonb_build_object('off', true, 'why', 'plan', 'limit', pc->'limit', 'used', pc->'used'); end if;
  exception when others then null; -- fail open: a broken plan check never blocks billing
  end;
  select count(*) into n from public.usage_events where store_id = sto and kind = 'hear' and at >= now() - interval '24 hours';
  if n >= p_per_day then return jsonb_build_object('error', 'limit'); end if;
  return jsonb_build_object('store', sto, 'free', is_free, 'paid', is_paid);
end $$;
revoke all on function public.hear_gate(timestamptz, numeric, int, int) from public, anon;
grant execute on function public.hear_gate(timestamptz, numeric, int, int) to authenticated, service_role;

update public.plans set limits = jsonb_set(limits, '{sarvam_min_month}', '90') where id = 'pilot_pro' and (limits->>'sarvam_min_month')::int < 90;

notify pgrst, 'reload schema';
