-- 0048: helpers in a shop. Each helper has a PIN of their own (same shop code), and the owner ticks what they may do.
-- A helper is a separate sign-in, made by the `login` function. Everything still belongs to the shop: my_store_id() answers for both.
-- What a helper may not do is refused HERE, not only hidden in the app: whole requests in _staff_ok(), changes to money and prices in triggers.
-- Ticks (can): 'money' = totals, profit, cash drawer, suppliers' dues; 'rates' = change selling and buying prices; 'udhaar' = give or collect udhaar;
--   'undo' = cancel bills, take things back. Can be run twice.
create table if not exists public.store_staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  store_id uuid not null references public.stores(id) on delete cascade,
  name text not null check (length(name) between 1 and 40),
  can text[] not null default '{udhaar}',
  active boolean not null default true,
  email text not null,          -- the hidden sign-in name; helpers never see it
  pin_tag text not null,        -- keyed hash of shop code + PIN, to find the helper a PIN belongs to
  created_at timestamptz not null default now()
);
create unique index if not exists store_staff_pin on public.store_staff (store_id, pin_tag) where active;
alter table public.store_staff enable row level security;
revoke all on public.store_staff from public, anon, authenticated;
grant select (user_id, store_id, name, can, active) on public.store_staff to authenticated;
drop policy if exists staff_read_self on public.store_staff;
create policy staff_read_self on public.store_staff for select using (user_id = (select auth.uid()));

alter table public.store_devices add column if not exists user_id uuid;
alter table public.bills add column if not exists by_user uuid default auth.uid();

-- true for the owner; for a helper only what is ticked
create or replace function public._may(p_what text) returns boolean language sql stable security definer set search_path to '' as $$
  select not exists (select 1 from public.store_staff st where st.user_id = auth.uid() and not (p_what = any (st.can)))
$$;

-- which requests a helper's phone may make. Nested calls are fine: the path is the one the phone asked for.
create or replace function public._staff_ok(p_can text[]) returns boolean language plpgsql stable set search_path to '' as $$
declare fn text := split_part(coalesce(current_setting('request.path', true), ''), '/rpc/', 2);
begin
  if fn = '' then return true; end if;
  if fn like 'staff\_%' or fn in ('device_revoke','request_plan','request_bags','place_bag_order','cancel_bag_order','sponsor_optout','recent_login_alerts') then return false; end if;
  if fn in ('home_data','today_summary','day_summary','day_series','day_close','day_close_info','month_khata','briefing','forecast','dead_stock','pay_supplier','profit_report','set_costs',
            'gullak','gullak_put','gullak_set','gullak_finish','ask_sales','ask_bill_count','ask_busiest_hour','ask_cash_expected','ask_top_items','ask_item_sales','ask_profit_estimate',
            'ask_udhaar_collected','ask_supplier_due','ask_top_debtors','rate_alerts_open','rate_alert_close') then return 'money' = any (p_can); end if;
  if fn in ('undo_bill','undo_action','return_items') then return 'undo' = any (p_can); end if;
  return true;
end $$;

create or replace function public.my_store_id() returns uuid language sql stable security definer set search_path to '' as $$
  select x.store_id from (
    select su.store_id from public.store_users su where su.user_id = auth.uid()
    union all
    select st.store_id from public.store_staff st where st.user_id = auth.uid() and st.active and public._staff_ok(st.can)
  ) x join public.stores s on s.id = x.store_id and s.status = 'active'
  where not exists (select 1 from public.store_devices d where d.session_id = public.my_session_id() and d.revoked)
  limit 1
$$;

create or replace function public._staff_guard() returns trigger language plpgsql set search_path to '' as $$
begin
  if auth.uid() is null then return new; end if; -- the server itself (admin)
  if tg_table_name = 'items' and not public._may('rates') then raise exception 'staff' using errcode = '42501', hint = 'rates'; end if;
  if tg_table_name = 'udhaar_entries' and not public._may('udhaar') then raise exception 'staff' using errcode = '42501', hint = 'udhaar'; end if;
  if tg_table_name = 'stores' and not public._may('owner') then raise exception 'staff' using errcode = '42501', hint = 'owner'; end if;
  return new;
end $$;
drop trigger if exists staff_items on public.items;
create trigger staff_items before update of price, name, name_hi, hidden_online on public.items for each row
  when (old.price is distinct from new.price or old.name is distinct from new.name or old.name_hi is distinct from new.name_hi or old.hidden_online is distinct from new.hidden_online)
  execute function public._staff_guard();
drop trigger if exists staff_udhaar on public.udhaar_entries;
create trigger staff_udhaar before insert on public.udhaar_entries for each row execute function public._staff_guard();
drop trigger if exists staff_stores on public.stores;
create trigger staff_stores before update on public.stores for each row execute function public._staff_guard();

revoke all on function public._staff_guard() from public, anon, authenticated;

-- the owner's own shop, for the `login` function when a helper is added or gets a new PIN. A helper never passes: _staff_ok refuses staff_*.
create or replace function public.staff_owner() returns jsonb language sql stable security definer set search_path to '' as $$
  select jsonb_build_object('store', s.id, 'code', s.code, 'n', (select count(*) from public.store_staff t where t.store_id = s.id and t.active)) from public.stores s where s.id = public._store()
$$;
create or replace function public.staff_list() returns jsonb language sql stable security definer set search_path to '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', t.user_id, 'name', t.name, 'can', t.can, 'active', t.active,
    'seen', (select max(d.last_seen) from public.store_devices d where d.user_id = t.user_id),
    'bills', (select count(*) from public.bills b where b.store_id = t.store_id and b.by_user = t.user_id and b.status = 'saved' and b.created_at >= public._ist_from(null))) order by t.active desc, t.created_at), '[]'::jsonb)
  from public.store_staff t where t.store_id = public._store()
$$;
create or replace function public.staff_set(p_id uuid, p_name text, p_can text[], p_active boolean) returns void language plpgsql security definer set search_path to '' as $$
declare s uuid := public._store();
begin
  update public.store_staff set name = coalesce(nullif(left(trim(p_name), 40), ''), name), active = active and coalesce(p_active, true),
    can = coalesce((select array_agg(x) from unnest(p_can) x where x in ('money','rates','udhaar','undo')), case when p_can is null then can else '{}' end)
  where user_id = p_id and store_id = s;
  if not found then raise exception 'not_found'; end if;
  -- removed: every phone they are signed in on stops now
  if p_active is false then update public.store_devices set revoked = true where user_id = p_id and store_id = s; end if;
end $$;

-- same as 0038, and a helper's phone is known by the helper's name
create or replace function public.login_finish(p_user uuid, p_code text, p_device text, p_sid uuid, p_label text, p_key text, p_replace boolean) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare sto uuid; st jsonb; pc jsonb; known boolean := false; hp jsonb; nm text;
begin
  delete from public.login_fails where code = p_code and device = p_device;
  delete from public.login_attempts where code = p_code;
  if random() < 0.02 then delete from public.login_fails where at < now() - interval '1 day'; end if;

  select t.name, jsonb_build_object('name', t.name, 'can', t.can) into nm, hp from public.store_staff t where t.user_id = p_user and t.active;
  select s.id, jsonb_build_object('id', s.id, 'code', s.code, 'name', s.name, 'owner_name', s.owner_name, 'language', s.language, 'status', s.status, 'upi_id', s.upi_id)
    into sto, st from public.stores s where s.id = coalesce((select su.store_id from public.store_users su where su.user_id = p_user), (select t.store_id from public.store_staff t where t.user_id = p_user and t.active));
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
    exception when others then null;
    end;
  end if;

  if p_sid is not null then
    insert into public.store_devices (store_id, session_id, label, device_key, user_id) values (sto, p_sid, left(coalesce(nm || ', ', '') || coalesce(p_label, 'Phone'), 60), p_key, p_user)
    on conflict (session_id) do update set store_id = excluded.store_id, label = excluded.label, user_id = excluded.user_id,
      device_key = coalesce(excluded.device_key, public.store_devices.device_key);
  end if;
  return jsonb_build_object('result', 'ok', 'staff', hp, 'store', case when st->>'status' = 'active' then st else null end);
end $$;

-- same as before, for helpers too: a removed helper's phone is told to sign out
create or replace function public.device_ping(p_label text, p_key text default null) returns boolean language plpgsql security definer set search_path to '' as $$
declare sid uuid := public.my_session_id(); sto uuid; rev boolean; k text := nullif(left(coalesce(p_key,''),64),''); act boolean; nm text;
begin
  select su.store_id into sto from public.store_users su where su.user_id = auth.uid();
  if sto is null then
    select t.store_id, t.active, t.name into sto, act, nm from public.store_staff t where t.user_id = auth.uid();
    if act is false then return false; end if;
  end if;
  if sto is null or sid is null then return true; end if;
  insert into public.store_devices(store_id, session_id, label, device_key, user_id) values (sto, sid, left(coalesce(nm || ', ', '') || coalesce(p_label,'Phone'),60), k, auth.uid())
  on conflict (session_id) do update set last_seen = now(), user_id = excluded.user_id, device_key = coalesce(excluded.device_key, public.store_devices.device_key) returning revoked into rev;
  if k is not null and not rev then
    delete from public.store_devices where store_id = sto and device_key = k and session_id <> sid and not revoked;
  end if;
  return not rev;
end $$;

do $$ declare f text; begin
  foreach f in array array['staff_owner()','staff_list()','staff_set(uuid,text,text[],boolean)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon'; execute 'grant execute on function public.' || f || ' to authenticated';
  end loop;
end $$;
revoke all on function public._may(text) from public, anon; grant execute on function public._may(text) to authenticated, service_role;
revoke all on function public.login_finish(uuid,text,text,uuid,text,text,boolean) from public, anon, authenticated; grant execute on function public.login_finish(uuid,text,text,uuid,text,text,boolean) to service_role;
