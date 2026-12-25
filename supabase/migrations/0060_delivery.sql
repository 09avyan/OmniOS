-- 0060 Home delivery by the shop's own staff, delivery-only staff accounts, 2 phones + 3 staff in the paid plans.
-- Who may use it: Admin turns it on for one shop at a time (delivery_allow), only when that shop is ready for it.
-- A staff account made for deliveries can ask the server for nothing but its own deliveries (rider_* functions).
alter table public.stores add column if not exists delivery_ok boolean not null default false;  -- Admin only: shops have no right to write this column
alter table public.stores add column if not exists delivery_on boolean not null default true;   -- the shop's own pause
alter table public.stores add column if not exists delivery_min numeric not null default 0;     -- smallest order, rupees
alter table public.stores add column if not exists delivery_areas text[] not null default '{}'; -- empty = any address
alter table public.stores add column if not exists delivery_later boolean not null default false; -- the customer may pay later

alter table public.orders add column if not exists mode text not null default 'pickup';
alter table public.orders add column if not exists address text;
alter table public.orders add column if not exists area text;
alter table public.orders add column if not exists rider uuid references public.store_staff(user_id) on delete set null;
alter table public.orders add column if not exists out_at timestamptz;
alter table public.orders add column if not exists delivered_at timestamptz;
alter table public.orders add column if not exists paid text;
alter table public.orders add column if not exists cash_in_at timestamptz; -- the owner took the cash from the staff member
alter table public.orders add column if not exists back_reason text;
do $$ begin
  alter table public.orders add constraint orders_mode_chk check (mode in ('pickup','delivery') and (paid is null or paid in ('cash','upi','later')));
exception when duplicate_object then null; end $$;
create index if not exists orders_rider on public.orders (rider) where rider is not null;

update public.plans set limits = limits || '{"phones":2,"staff":3}'::jsonb, features = case when 'delivery' = any (features) then features else features || 'delivery'::text end
 where id in ('plus','pro','pilot_pro');

-- ---------- what a delivery account may ask ----------

create or replace function public._staff_ok(p_can text[]) returns boolean language plpgsql stable set search_path to '' as $$
declare fn text := split_part(coalesce(current_setting('request.path', true), ''), '/rpc/', 2);
begin
  -- a delivery account: its own deliveries and nothing else, not even by reading a table directly
  if 'deliver' = any (p_can) then return fn like 'rider\_%'; end if;
  if fn = '' then return true; end if;
  if fn like 'staff\_%' or fn in ('device_revoke','request_plan','request_bags','place_bag_order','cancel_bag_order','sponsor_optout','recent_login_alerts') then return false; end if;
  if fn in ('home_data','today_summary','day_summary','day_series','day_close','day_close_info','month_khata','briefing','forecast','dead_stock','pay_supplier','profit_report','set_costs',
            'gullak','gullak_put','gullak_set','gullak_finish','ask_sales','ask_bill_count','ask_busiest_hour','ask_cash_expected','ask_top_items','ask_item_sales','ask_profit_estimate',
            'ask_udhaar_collected','ask_supplier_due','ask_top_debtors','rate_alerts_open','rate_alert_close') then return 'money' = any (p_can); end if;
  if fn in ('undo_bill','undo_action','return_items') then return 'undo' = any (p_can); end if;
  return true;
end $$;


-- ---------- phones: the owner's count against the plan, staff have one phone each ----------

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
               where d.store_id = p_store and not exists (select 1 from public.store_staff t where t.user_id = d.user_id) and not d.revoked and d.last_seen > now() - interval '30 days')
  )
$$;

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
    known := exists (select 1 from public.store_devices where store_id = sto and device_key = p_key and not revoked and (user_id is null or user_id = p_user));
  end if;
  if hp is not null then -- one phone for each staff member: the new one closes the old one
    update public.store_devices set revoked = true where user_id = p_user and session_id is distinct from p_sid and not revoked;
  elsif not known then
    begin
      pc := public.plan_check(sto, 'phone');
      if (pc->>'ok')::boolean is false then
        if not coalesce(p_replace, false) then
          return jsonb_build_object('result', 'phones', 'limit', pc->'limit', 'used', pc->'used');
        end if;
        update public.store_devices set revoked = true where id in (
          select id from public.store_devices where store_id = sto and not revoked and not exists (select 1 from public.store_staff x where x.user_id = store_devices.user_id) and last_seen > now() - interval '30 days'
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

create or replace function public.staff_owner() returns jsonb language sql stable security definer set search_path to '' as $$
  select jsonb_build_object('store', s.id, 'code', s.code, 'max', coalesce((select (p.limits->>'staff')::int from public.plans p where p.id = public.effective_plan(s.id)->>'plan'), 0), 'n', (select count(*) from public.store_staff t where t.store_id = s.id and t.active)) from public.stores s where s.id = public._store()
$$;

create or replace function public.staff_set(p_id uuid, p_name text, p_can text[], p_active boolean) returns void language plpgsql security definer set search_path to '' as $$
declare s uuid := public._store();
begin
  if p_active is false and exists (select 1 from public.orders o where o.rider = p_id and o.store_id = s and ((o.status = 'ready' and o.out_at is not null and o.delivered_at is null) or (o.paid = 'cash' and o.cash_in_at is null))) then raise exception 'staff_open'; end if;
  update public.store_staff set name = coalesce(nullif(left(trim(p_name), 40), ''), name), active = active and coalesce(p_active, true),
    can = coalesce((select array_agg(x) from unnest(p_can) x where x in ('money','rates','udhaar','undo','deliver')), case when p_can is null then can else '{}' end)
  where user_id = p_id and store_id = s;
  if not found then raise exception 'not_found'; end if;
  -- removed: every phone they are signed in on stops now
  if p_active is false then update public.store_devices set revoked = true where user_id = p_id and store_id = s; end if;
end $$;

create or replace function public.staff_list() returns jsonb language sql stable security definer set search_path to '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', t.user_id, 'name', t.name, 'can', t.can, 'active', t.active,
    'out', (select count(*) from public.orders o where o.rider = t.user_id and o.status = 'ready' and o.out_at is not null and o.delivered_at is null),
    'cash', (select coalesce(sum(b.total), 0) from public.orders o join public.bills b on b.id = o.bill_id where o.rider = t.user_id and o.paid = 'cash' and o.cash_in_at is null),
    'today', (select count(*) from public.orders o where o.rider = t.user_id and o.delivered_at >= public._ist_from(null)),
    'seen', (select max(d.last_seen) from public.store_devices d where d.user_id = t.user_id),
    'bills', (select count(*) from public.bills b where b.store_id = t.store_id and b.by_user = t.user_id and b.status = 'saved' and b.created_at >= public._ist_from(null))) order by t.active desc, t.created_at), '[]'::jsonb)
  from public.store_staff t where t.store_id = public._store()
$$;


-- ---------- is this shop ready for delivery? ----------
create or replace function public._delivery_state(p_store uuid) returns jsonb language sql stable security definer set search_path to '' as $$
  select x || jsonb_build_object('ready', (x->>'active')::boolean and (x->>'plan')::boolean and (x->>'online')::boolean and (x->>'link')::boolean and (x->>'phone')::boolean,
    'live', (x->>'ok')::boolean and (x->>'on')::boolean and (x->>'active')::boolean and (x->>'plan')::boolean and (x->>'online')::boolean and (x->>'link')::boolean and (x->>'staff')::int > 0)
  from (select jsonb_build_object('ok', s.delivery_ok, 'on', s.delivery_on, 'min', s.delivery_min, 'areas', to_jsonb(s.delivery_areas), 'later', s.delivery_later,
      'active', s.status = 'active', 'plan', coalesce('delivery' = any (p.features), false), 'online', s.online_on, 'link', s.public_slug is not null, 'phone', nullif(s.phone, '') is not null,
      'staff', (select count(*) from public.store_staff t where t.store_id = s.id and t.active and 'deliver' = any (t.can)), 'staff_max', coalesce((p.limits->>'staff')::int, 0)) x
    from public.stores s left join public.plans p on p.id = public.effective_plan(s.id)->>'plan' where s.id = p_store) q
$$;
revoke all on function public._delivery_state(uuid) from public, anon, authenticated;

create or replace function public.delivery_state(p_store uuid default null) returns jsonb language plpgsql stable security definer set search_path to '' as $$
begin
  if p_store is not null and public.is_admin() then return public._delivery_state(p_store); end if;
  return public._delivery_state(public._store());
end $$;

-- Admin's switch, one shop at a time. On: only a shop that is ready. Off: always; orders already accepted are still delivered.
create or replace function public.delivery_allow(p_store uuid, p_on boolean) returns jsonb language plpgsql security definer set search_path to '' as $$
begin
  if not public.is_admin() then raise exception 'admins_only' using errcode = '42501'; end if;
  if p_on and not coalesce((public._delivery_state(p_store)->>'ready')::boolean, false) then raise exception 'not_ready'; end if;
  update public.stores set delivery_ok = p_on where id = p_store and delivery_ok <> p_on;
  if found then perform public._audit(auth.jwt()->>'email', case when p_on then 'delivery_on' else 'delivery_off' end, 'store', p_store::text, null, null); end if;
  return public._delivery_state(p_store);
end $$;

-- the shop's own settings
create or replace function public.delivery_set(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $$
declare s uuid := public._store();
begin
  if not public._may('owner') then raise exception 'staff' using errcode = '42501'; end if;
  update public.stores set
    delivery_on = coalesce((p->>'on')::boolean, delivery_on),
    delivery_min = case when p ? 'min' then least(greatest(coalesce((p->>'min')::numeric, 0), 0), 5000) else delivery_min end,
    delivery_later = coalesce((p->>'later')::boolean, delivery_later),
    delivery_areas = case when p ? 'areas' then coalesce((select array_agg(a order by n) from (select left(trim(v), 40) a, min(n) n from jsonb_array_elements_text(p->'areas') with ordinality e(v, n) where trim(v) <> '' group by 1 order by 2 limit 20) q), '{}') else delivery_areas end
  where id = s;
  return public._delivery_state(s);
end $$;

-- ---------- the customer ----------
-- Checks a delivery address against the shop's rules and puts it on the order. Called after the order's lines are in.
create or replace function public._to_home(p_order uuid, p_to jsonb) returns void language plpgsql security definer set search_path to '' as $$
declare s public.stores; st jsonb; a text := left(trim(coalesce(p_to->>'area', '')), 40); ad text := left(regexp_replace(trim(coalesce(p_to->>'address', '')), '\s+', ' ', 'g'), 200);
begin
  select x.* into s from public.stores x join public.orders o on o.store_id = x.id where o.id = p_order;
  st := public._delivery_state(s.id);
  if not (st->>'live')::boolean then raise exception 'no_delivery'; end if;
  if length(ad) < 5 then raise exception 'need_address'; end if;
  if cardinality(s.delivery_areas) > 0 and not (a = any (s.delivery_areas)) then raise exception 'bad_area'; end if;
  if (select coalesce(sum(round(l.qty * l.price)), 0) from public.order_lines l where l.order_id = p_order) < s.delivery_min then raise exception 'below_min'; end if;
  update public.orders set mode = 'delivery', address = ad, area = nullif(a, '') where id = p_order;
end $$;
revoke all on function public._to_home(uuid, jsonb) from public, anon, authenticated;

drop function if exists public.place_order(text, text, text, jsonb, text, text);

create or replace function public.place_order(p_slug text, p_name text, p_phone text, p_lines jsonb, p_if_out text default null, p_key text default null, p_to jsonb default null) returns text
language plpgsql security definer set search_path = '' as $$
declare s record; o uuid; tok text; l jsonb; it record; ph text := regexp_replace(coalesce(p_phone,''), '\D', '', 'g'); n int := 0;
begin
  select * into s from public.stores where public_slug = lower(p_slug) and status = 'active';
  if s is null then raise exception 'no_store'; end if;
  if not s.online_on then raise exception 'closed'; end if;
  if length(ph) < 10 or nullif(trim(p_name),'') is null then raise exception 'need_name_phone'; end if;
  -- the same basket sent twice (bad network): the first order, not a second one. The key is made on the phone and never shown.
  if length(p_key) between 16 and 64 then
    perform pg_advisory_xact_lock(hashtextextended(p_key, 0));
    select token into tok from public.orders where store_id = s.id and client_key = p_key and phone = ph;
    if tok is not null then return tok; end if;
  end if;
  if (select count(*) from public.orders where store_id = s.id and phone = ph and status in ('new','accepted','packing','ready')) >= 3 then raise exception 'too_many'; end if;
  insert into public.orders (store_id, customer_name, phone, if_out, client_key) values (s.id, left(trim(p_name), 60), ph, case when p_if_out in ('call','similar','skip') then p_if_out end, case when length(p_key) between 16 and 64 then p_key end) returning id, token into o, tok;
  for l in select * from jsonb_array_elements(coalesce(p_lines,'[]')) loop
    select * into it from public.items where id = (l->>'item_id')::uuid and store_id = s.id and not hidden_online;
    if it is null or coalesce(it.price, it.learned_price) is null or coalesce((l->>'qty')::numeric,0) <= 0 then continue; end if;
    insert into public.order_lines (order_id, store_id, item_id, name, unit, qty, price) values (o, s.id, it.id, it.name, it.unit, least((l->>'qty')::numeric, 999), coalesce(it.price, it.learned_price));
    n := n + 1;
  end loop;
  if n = 0 then raise exception 'empty'; end if;
  if p_to is not null then perform public._to_home(o, p_to); end if;
  insert into public.usage_events (store_id, kind) values (s.id, 'order');
  -- sponsored attribution; never let it break an order
  begin
    insert into public.sponsor_events (campaign_id, store_id, catalog_id, kind, qty, order_id)
    select x.campaign_id, s.id, x.catalog_id, 'order', ol.qty, o
    from public._sponsored(s.id) x join public.order_lines ol on ol.order_id = o and ol.item_id = x.item_id;
  exception when others then null;
  end;
  return tok;
end $$;

revoke all on function public.place_order(text, text, text, jsonb, text, text, jsonb) from public;
grant execute on function public.place_order(text, text, text, jsonb, text, text, jsonb) to anon, authenticated;

create or replace function public.customer_edit_order(p_token text, p_lines jsonb, p_cancel boolean, p_if_out text default null) returns void language plpgsql security definer set search_path = '' as $$
declare o record; l jsonb; it record;
begin
  select * into o from public.orders where token = p_token and length(p_token) >= 10 for update;
  if o is null then raise exception 'not_found'; end if;
  if o.status <> 'new' then raise exception 'locked'; end if;
  if p_cancel then update public.orders set status = 'cancelled', updated_at = now() where id = o.id; return; end if;
  delete from public.order_lines where order_id = o.id;
  for l in select * from jsonb_array_elements(coalesce(p_lines,'[]')) loop
    select * into it from public.items where id = (l->>'item_id')::uuid and store_id = o.store_id and not hidden_online;
    if it is null or coalesce(it.price, it.learned_price) is null or coalesce((l->>'qty')::numeric,0) <= 0 then continue; end if;
    insert into public.order_lines (order_id, store_id, item_id, name, unit, qty, price) values (o.id, o.store_id, it.id, it.name, it.unit, least((l->>'qty')::numeric,999), coalesce(it.price, it.learned_price));
  end loop;
  if not exists (select 1 from public.order_lines where order_id = o.id) then update public.orders set status = 'cancelled' where id = o.id; end if;
  if o.mode = 'delivery' and (select coalesce(sum(round(l.qty * l.price)), 0) from public.order_lines l where l.order_id = o.id) < (select x.delivery_min from public.stores x where x.id = o.store_id)
     and exists (select 1 from public.order_lines where order_id = o.id) then raise exception 'below_min'; end if;
  update public.orders set updated_at = now(), if_out = case when p_if_out in ('call','similar','skip') then p_if_out else if_out end where id = o.id;
end $$;

create or replace function public.order_status(p_token text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('store', s.name, 'slug', s.public_slug, 'phone', s.phone, 'area', s.area, 'logo', s.logo_path, 'status', o.status, 'reason', o.reason, 'name', o.customer_name, 'at', o.created_at,
    'ready_by', o.ready_by, 'reply_by', o.reply_by, 'if_out', o.if_out, 'close_at', to_char(s.close_at, 'HH24:MI'),
    'bill', b.share_token, 'mode', o.mode, 'address', concat_ws(', ', o.address, o.area), 'out_at', case when o.status = 'ready' then o.out_at end, 'rider', (select t.name from public.store_staff t where t.user_id = o.rider), 'delivered_at', o.delivered_at, 'paid', o.paid, 'back', o.back_reason,
    'lines', (select jsonb_agg(jsonb_build_object('item_id', l.item_id, 'name', l.name, 'catalog_id', i.catalog_id, 'name_hi', i.name_hi, 'unit', l.unit, 'qty', l.qty, 'price', l.price, 'available', l.available, 'asked_qty', l.asked_qty, 'asked_name', l.asked_name) order by l.name)
              from public.order_lines l left join public.items i on i.id = l.item_id where l.order_id = o.id))
  from public.orders o join public.stores s on s.id = o.store_id left join public.bills b on b.id = o.bill_id
  where o.token = p_token and length(p_token) >= 10
$$;

create or replace function public.store_public(p_slug text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', s.name, 'area', s.area, 'online_on', s.online_on, 'home', case when (public._delivery_state(s.id)->>'live')::boolean then jsonb_build_object('min', s.delivery_min, 'areas', to_jsonb(s.delivery_areas), 'later', s.delivery_later) end, 'logo', s.logo_path,
    'phone', case when s.show_phone then s.phone end,
    'open_at', to_char(s.open_at, 'HH24:MI'), 'close_at', to_char(s.close_at, 'HH24:MI'),
    'opens', nullif(public._opens(s.open_at, s.close_at), now()),
    'items', (select coalesce(jsonb_agg(jsonb_build_object('id', i.id, 'name', i.name, 'name_hi', i.name_hi, 'catalog_id', i.catalog_id, 'unit', i.unit,
       'price', coalesce(i.price, i.learned_price), 'in_stock', (not i.stock_known) or i.stock > 0) order by i.name), '[]')
       from public.items i where i.store_id = s.id and not i.hidden_online and coalesce(i.price, i.learned_price) is not null),
    -- on at least 3 saved bills in the last 30 days; the page is told which items, never how many
    'most', (select coalesce(jsonb_agg(m.item_id order by m.n desc), '[]') from (
       select l.item_id, count(*) n from public.bills b join public.bill_lines l on l.bill_id = b.id
       where b.store_id = s.id and b.status = 'saved' and b.created_at > now() - interval '30 days' and l.item_id is not null
       group by 1 having count(*) >= 3 order by 2 desc limit 24) m),
    'sponsored', (select coalesce(jsonb_agg(jsonb_build_object('item_id', x.item_id, 'campaign_id', x.campaign_id, 'catalog_id', x.catalog_id, 'offer', x.offer)), '[]')
       from public._sponsored(s.id) x))
  from public.stores s where s.public_slug = lower(p_slug) and s.status = 'active'
$$;


-- ---------- the shop ----------
-- an order that goes back to packing, is closed, or loses its bill starts its delivery again from nothing
create or replace function public._order_trip() returns trigger language plpgsql set search_path to '' as $$
begin
  if new.status in ('packing','rejected') or (old.status = 'done' and new.status = 'ready') then
    new.rider := null; new.out_at := null; new.delivered_at := null; new.paid := null; new.cash_in_at := null; new.back_reason := null;
  end if;
  return new;
end $$;
drop trigger if exists order_trip on public.orders;
create trigger order_trip before update of status on public.orders for each row when (old.status is distinct from new.status) execute function public._order_trip();

-- p_rider null = it is back at the shop
create or replace function public.order_send(p_order uuid, p_rider uuid) returns void language plpgsql security definer set search_path to '' as $$
declare s uuid := public._store(); o record;
begin
  perform public._touch(s);
  select * into o from public.orders where id = p_order and store_id = s for update;
  if o.id is null or o.mode <> 'delivery' or o.status <> 'ready' or o.delivered_at is not null then raise exception 'bad_step'; end if;
  if p_rider is not null and not exists (select 1 from public.store_staff t where t.user_id = p_rider and t.store_id = s and t.active and 'deliver' = any (t.can)) then raise exception 'no_staff'; end if;
  update public.orders set rider = p_rider, out_at = case when p_rider is not null then now() end, back_reason = null, updated_at = now() where id = p_order;
end $$;

-- the owner counted the cash. The amount must be the one on the screen: a delivery finished a second ago is not settled unseen.
create or replace function public.staff_cash_in(p_id uuid, p_amount numeric) returns void language plpgsql security definer set search_path to '' as $$
declare s uuid := public._store(); due numeric;
begin
  perform public._touch(s);
  select coalesce(sum(b.total), 0) into due from public.orders o join public.bills b on b.id = o.bill_id where o.store_id = s and o.rider = p_id and o.paid = 'cash' and o.cash_in_at is null;
  if due <> p_amount then raise exception 'changed'; end if;
  update public.orders set cash_in_at = now() where store_id = s and rider = p_id and paid = 'cash' and cash_in_at is null and bill_id is not null;
end $$;

-- ---------- the delivery staff ----------
create or replace function public.rider_home() returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare s uuid := public._store(); me record; sh record;
begin
  select t.* into me from public.store_staff t where t.user_id = auth.uid() and t.active and 'deliver' = any (t.can);
  if me.user_id is null then raise exception 'staff' using errcode = '42501'; end if;
  select * into sh from public.stores where id = s;
  return jsonb_build_object('name', me.name, 'shop', sh.name, 'phone', sh.phone, 'upi', sh.upi_id, 'city', sh.city, 'later', sh.delivery_later,
    'cash', (select coalesce(sum(b.total), 0) from public.orders o join public.bills b on b.id = o.bill_id where o.rider = me.user_id and o.paid = 'cash' and o.cash_in_at is null),
    'orders', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'token', o.token, 'name', o.customer_name, 'phone', o.phone, 'address', o.address, 'area', o.area, 'out_at', o.out_at,
        'total', (select coalesce(sum(round(l.qty * l.price)), 0) from public.order_lines l where l.order_id = o.id and l.available),
        'lines', (select jsonb_agg(jsonb_build_object('name', l.name, 'name_hi', i.name_hi, 'catalog_id', i.catalog_id, 'unit', l.unit, 'qty', l.qty) order by l.name) from public.order_lines l left join public.items i on i.id = l.item_id where l.order_id = o.id and l.available)) order by o.out_at)
      from public.orders o where o.rider = me.user_id and o.store_id = s and o.status = 'ready' and o.out_at is not null and o.delivered_at is null), '[]'::jsonb),
    -- finished today: no phone number and no address any more
    'done', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'token', o.token, 'name', o.customer_name, 'paid', o.paid, 'at', o.delivered_at, 'total', coalesce(b.total, (select sum(round(l.qty * l.price)) from public.order_lines l where l.order_id = o.id and l.available))) order by o.delivered_at desc)
      from public.orders o left join public.bills b on b.id = o.bill_id where o.rider = me.user_id and o.store_id = s and o.delivered_at >= public._ist_from(null)), '[]'::jsonb));
end $$;

-- Handed over. Cash or UPI: the bill is made here, once. Later: the goods are given, the owner writes the bill or udhaar.
create or replace function public.rider_done(p_order uuid, p_paid text) returns jsonb language plpgsql security definer set search_path to '' as $$
declare s uuid := public._store(); o record; r jsonb; c uuid;
begin
  if p_paid is null or p_paid not in ('cash','upi','later') then raise exception 'bad_pay'; end if;
  perform public._touch(s);
  select * into o from public.orders where id = p_order and store_id = s and rider = auth.uid() for update;
  if o.id is null then raise exception 'not_yours'; end if;
  if o.delivered_at is not null then return jsonb_build_object('ok', true, 'again', true); end if; -- the answer was lost on a bad network and the button pressed again
  if o.mode <> 'delivery' or o.status <> 'ready' or o.out_at is null then raise exception 'not_yours'; end if;
  if p_paid = 'later' then
    if not (select x.delivery_later from public.stores x where x.id = s) then raise exception 'bad_pay'; end if;
  else
    select id into c from public.customers where store_id = s and right(regexp_replace(coalesce(phone, ''), '\D', '', 'g'), 10) = right(o.phone, 10) order by created_at limit 1;
    r := public.save_bill(jsonb_build_object('order_id', o.id, 'pay', p_paid, 'customer_id', c, 'client_key', 'trip-' || o.id || '-' || extract(epoch from o.out_at)::bigint,
      'lines', (select jsonb_agg(jsonb_build_object('item_id', l.item_id, 'name', l.name, 'unit', l.unit, 'qty', l.qty, 'price', l.price)) from public.order_lines l where l.order_id = o.id and l.available)));
  end if;
  update public.orders set delivered_at = now(), paid = p_paid, updated_at = now() where id = o.id;
  return jsonb_build_object('ok', true, 'total', r->'total');
end $$;

create or replace function public.rider_back(p_order uuid, p_reason text) returns void language plpgsql security definer set search_path to '' as $$
declare s uuid := public._store();
begin
  perform public._touch(s);
  update public.orders set out_at = null, rider = null, back_reason = case when p_reason in ('nohome','noanswer','address','refused') then p_reason else 'nohome' end, updated_at = now()
   where id = p_order and store_id = s and rider = auth.uid() and status = 'ready' and out_at is not null and delivered_at is null;
  if not found then raise exception 'not_yours'; end if;
end $$;

revoke all on function public.delivery_state(uuid), public.delivery_allow(uuid, boolean), public.delivery_set(jsonb), public.order_send(uuid, uuid), public.staff_cash_in(uuid, numeric), public.rider_home(), public.rider_done(uuid, text), public.rider_back(uuid, text), public._order_trip() from public, anon;
grant execute on function public.delivery_state(uuid), public.delivery_allow(uuid, boolean), public.delivery_set(jsonb), public.order_send(uuid, uuid), public.staff_cash_in(uuid, numeric), public.rider_home(), public.rider_done(uuid, text), public.rider_back(uuid, text) to authenticated;
