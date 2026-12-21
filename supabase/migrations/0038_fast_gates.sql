-- One database round trip per voice / AI / login call instead of 4-6 (speed on slow phones, less server work).
-- hear_gate / ai_gate run as the signed-in shop (the function forwards the user's token), so PostgREST checks the token
-- and my_store_id() applies the usual rules (shop active, this phone not logged out). login_finish is service role only.
-- Re-runnable.

-- Sarvam "better hearing": every check the hear function used to make one by one. Returns {store} or {off/error ...}.
create or replace function public.hear_gate(p_budget_from timestamptz, p_budget_sec numeric, p_per_day int)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare sto uuid := public.my_store_id(); pc jsonb; n int;
begin
  if sto is null then return jsonb_build_object('error', 'no_store'); end if;
  -- Sarvam said "pay" in the last 12 hours -> off (the app keeps the phone's own hearing)
  if exists (select 1 from public.usage_events where kind = 'hear' and meta->>'status' = '402' and at >= now() - interval '12 hours') then
    return jsonb_build_object('off', true, 'why', 'credits');
  end if;
  if public.sarvam_seconds(p_budget_from) >= p_budget_sec then return jsonb_build_object('off', true, 'why', 'budget'); end if;
  begin
    pc := public.plan_check(sto, 'hear');
    if (pc->>'ok')::boolean is false then return jsonb_build_object('off', true, 'why', 'plan', 'limit', pc->'limit', 'used', pc->'used'); end if;
  exception when others then null; -- fail open: a broken plan check never blocks billing
  end;
  select count(*) into n from public.usage_events where store_id = sto and kind = 'hear' and at >= now() - interval '24 hours';
  if n >= p_per_day then return jsonb_build_object('error', 'limit'); end if;
  return jsonb_build_object('store', sto);
end $$;

-- Gemini helper: fair-use per hour + plan limit (p_what: 'ai' spoken text, 'receipt' photo).
create or replace function public.ai_gate(p_what text, p_per_hour int)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare sto uuid := public.my_store_id(); pc jsonb; n int;
begin
  if sto is null then return jsonb_build_object('error', 'no_store'); end if;
  select count(*) into n from public.usage_events where store_id = sto and kind = 'ai' and at >= now() - interval '1 hour';
  if n >= p_per_hour then return jsonb_build_object('error', 'limit'); end if;
  begin
    pc := public.plan_check(sto, case when p_what = 'receipt' then 'receipt' else 'ai' end);
    if (pc->>'ok')::boolean is false then
      return jsonb_build_object('error', pc->>'code', 'limit', pc->'limit', 'used', pc->'used', 'plan', pc->'plan');
    end if;
  exception when others then null; -- fail open
  end;
  return jsonb_build_object('store', sto);
end $$;

revoke all on function public.hear_gate(timestamptz, numeric, int) from public, anon;
revoke all on function public.ai_gate(text, int) from public, anon;
grant execute on function public.hear_gate(timestamptz, numeric, int) to authenticated, service_role;
grant execute on function public.ai_gate(text, int) to authenticated, service_role;

-- After a right PIN: find the shop, phone-limit check (only a NEW phone), optional "log out my oldest phone",
-- register this phone, clear fail rows. Was 4-6 calls from the login function.
create or replace function public.login_finish(p_user uuid, p_code text, p_device text, p_sid uuid, p_label text, p_key text, p_replace boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare sto uuid; st jsonb; pc jsonb; known boolean := false;
begin
  delete from public.login_fails where code = p_code and device = p_device;
  delete from public.login_attempts where code = p_code;
  if random() < 0.02 then delete from public.login_fails where at < now() - interval '1 day'; end if;

  select su.store_id, jsonb_build_object('id', s.id, 'code', s.code, 'name', s.name, 'owner_name', s.owner_name, 'language', s.language, 'status', s.status, 'upi_id', s.upi_id)
    into sto, st from public.store_users su join public.stores s on s.id = su.store_id where su.user_id = p_user;
  if sto is null then return jsonb_build_object('result', 'ok', 'store', null); end if;

  if p_key is not null then
    known := exists (select 1 from public.store_devices where store_id = sto and device_key = p_key and not revoked);
  end if;
  if not known then
    begin
      pc := public.plan_check(sto, 'phone');
      if (pc->>'ok')::boolean is false then
        if not coalesce(p_replace, false) then
          return jsonb_build_object('result', 'phones', 'limit', pc->'limit', 'used', pc->'used');
        end if;
        update public.store_devices set revoked = true where id in (
          select id from public.store_devices where store_id = sto and not revoked and last_seen > now() - interval '30 days'
          order by last_seen asc limit greatest(1, (pc->>'used')::int - (pc->>'limit')::int + 1));
      end if;
    exception when others then null; -- fail open: never lock a shop out because of the plan check
    end;
  end if;

  if p_sid is not null then
    insert into public.store_devices (store_id, session_id, label, device_key) values (sto, p_sid, coalesce(p_label, 'Phone'), p_key)
    on conflict (session_id) do update set store_id = excluded.store_id, label = excluded.label,
      device_key = coalesce(excluded.device_key, public.store_devices.device_key);
  end if;
  -- only an active shop is sent; a paused one goes through the app's normal check (which shows "shop paused")
  return jsonb_build_object('result', 'ok', 'store', case when st->>'status' = 'active' then st else null end);
end $$;

revoke all on function public.login_finish(uuid, text, text, uuid, text, text, boolean) from public, anon, authenticated;
grant execute on function public.login_finish(uuid, text, text, uuid, text, text, boolean) to service_role;
