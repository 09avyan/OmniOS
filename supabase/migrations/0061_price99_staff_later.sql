-- 0061 Pilot Plus costs 99 rupees. Staff accounts are "coming soon": none can be made until they are planned with the owner.
-- Home delivery works without them: the shop takes the order itself and makes the bill when it is handed over.
-- To open staff accounts later: put limits.staff back to 3 and take 'staff_soon' out of features.
update public.plans set price_month_paise = 9900 where id = 'pilot_pro' and price_month_paise = 14900;  -- only the old price: a later change in Admin stays
update public.plans set limits = limits || '{"staff":0}'::jsonb, features = case when 'staff_soon' = any (features) then features else features || 'staff_soon'::text end
 where id in ('plus','pro','pilot_pro');

-- live no longer asks for a staff member
create or replace function public._delivery_state(p_store uuid) returns jsonb language sql stable security definer set search_path to '' as $$
  select x || jsonb_build_object('ready', (x->>'active')::boolean and (x->>'plan')::boolean and (x->>'online')::boolean and (x->>'link')::boolean and (x->>'phone')::boolean,
    'live', (x->>'ok')::boolean and (x->>'on')::boolean and (x->>'active')::boolean and (x->>'plan')::boolean and (x->>'online')::boolean and (x->>'link')::boolean)
  from (select jsonb_build_object('ok', s.delivery_ok, 'on', s.delivery_on, 'min', s.delivery_min, 'areas', to_jsonb(s.delivery_areas), 'later', s.delivery_later,
      'active', s.status = 'active', 'plan', coalesce('delivery' = any (p.features), false), 'online', s.online_on, 'link', s.public_slug is not null, 'phone', nullif(s.phone, '') is not null,
      'staff', (select count(*) from public.store_staff t where t.store_id = s.id and t.active and 'deliver' = any (t.can)), 'staff_max', coalesce((p.limits->>'staff')::int, 0)) x
    from public.stores s left join public.plans p on p.id = public.effective_plan(s.id)->>'plan' where s.id = p_store) q
$$;

-- the shop itself takes the order out: on the way, with nobody's name on it
create or replace function public.order_go(p_order uuid) returns void language plpgsql security definer set search_path to '' as $$
declare s uuid := public._store();
begin
  perform public._touch(s);
  update public.orders set rider = null, out_at = now(), back_reason = null, updated_at = now()
   where id = p_order and store_id = s and mode = 'delivery' and status = 'ready' and delivered_at is null;
  if not found then raise exception 'bad_step'; end if;
end $$;
revoke all on function public.order_go(uuid) from public, anon;
grant execute on function public.order_go(uuid) to authenticated;
