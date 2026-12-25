-- 0062 A deleted shop is gone everywhere, at once.
-- Before: the login was deleted first and the shop second, and a shop with a recorded payment could not be deleted at all
-- (it stayed, without a login). And a phone that was still logged in was told "all fine".

-- Admin's delete: everything or nothing. Payments stay as our own income record, without the shop.
create or replace function public.admin_store_delete(p_who text, p_store uuid) returns void language plpgsql security definer set search_path to '' as $$
declare s record; u uuid[];
begin
  select id, code, name into s from public.stores where id = p_store for update;
  if s.id is null then raise exception 'Shop not found'; end if;
  select array_agg(x) into u from (select user_id x from public.store_users where store_id = p_store union select user_id from public.store_staff where store_id = p_store) q
   where not exists (select 1 from public.admins a where a.user_id = x);
  update public.payments set subscription_id = null where subscription_id in (select id from public.store_subscriptions where store_id = p_store);
  delete from public.login_attempts where code = s.code;
  delete from public.login_fails where code = s.code;
  delete from public.stores where id = p_store;
  delete from auth.users where id = any (u); -- ends every session of the shop and its staff
  perform public._audit(p_who, 'store_delete', 'store', p_store::text, jsonb_build_object('code', s.code, 'name', s.name), null);
end $$;
revoke all on function public.admin_store_delete(text, uuid) from public, anon, authenticated;
grant execute on function public.admin_store_delete(text, uuid) to service_role;

-- A phone asks whether its shop still exists. Open to all, because a deleted shop's login no longer works; it needs the shop's long id and says only yes or no.
create or replace function public.shop_gone(p_store uuid) returns boolean language sql stable security definer set search_path to '' as $$
  select p_store is not null and not exists (select 1 from public.stores where id = p_store)
$$;
revoke all on function public.shop_gone(uuid) from public;
grant execute on function public.shop_gone(uuid) to anon, authenticated;

-- a login that belongs to no shop any more: log this phone out (said "true" before)
create or replace function public.device_ping(p_label text, p_key text default null) returns boolean language plpgsql security definer set search_path to '' as $$
declare sid uuid := public.my_session_id(); sto uuid; rev boolean; k text := nullif(left(coalesce(p_key,''),64),''); act boolean; nm text;
begin
  select su.store_id into sto from public.store_users su where su.user_id = auth.uid();
  if sto is null then
    select t.store_id, t.active, t.name into sto, act, nm from public.store_staff t where t.user_id = auth.uid();
    if act is false then return false; end if;
  end if;
  if sto is null then return false; end if;
  if sid is null then return true; end if;
  insert into public.store_devices(store_id, session_id, label, device_key, user_id) values (sto, sid, left(coalesce(nm || ', ', '') || coalesce(p_label,'Phone'),60), k, auth.uid())
  on conflict (session_id) do update set last_seen = now(), user_id = excluded.user_id, device_key = coalesce(excluded.device_key, public.store_devices.device_key) returning revoked into rev;
  if k is not null and not rev then
    delete from public.store_devices where store_id = sto and device_key = k and session_id <> sid and not revoked;
  end if;
  return not rev;
end $$;
