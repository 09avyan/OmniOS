-- Admin: change a shop's details, set up its items by ticking them, and clear a shop's records. Service role only (called by the admin function).
create or replace function public.admin_store_edit(p_who text, p jsonb) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare st uuid := (p->>'store_id')::uuid; b jsonb; a jsonb;
begin
  select to_jsonb(s) into b from public.stores s where id = st;
  if b is null then raise exception 'Shop not found'; end if;
  if p ? 'name' and length(trim(coalesce(p->>'name',''))) not between 2 and 60 then raise exception 'Shop name: 2 to 60 letters'; end if;
  if nullif(p->>'phone','') is not null and p->>'phone' !~ '^\d{10}$' then raise exception 'Phone: 10 digits'; end if;
  if nullif(p->>'pincode','') is not null and p->>'pincode' !~ '^[1-9]\d{5}$' then raise exception 'Pincode: 6 digits'; end if;
  if nullif(p->>'upi_id','') is not null and p->>'upi_id' !~ '^[A-Za-z0-9._-]{2,64}@[A-Za-z0-9.-]{2,32}$' then raise exception 'UPI ID looks wrong'; end if;
  if p ? 'language' and coalesce(p->>'language','') not in ('hi','hinglish','en') then raise exception 'Bad language'; end if;
  update public.stores s set
    name = case when p ? 'name' then trim(p->>'name') else s.name end,
    owner_name = case when p ? 'owner_name' then left(nullif(trim(p->>'owner_name'),''),80) else s.owner_name end,
    phone = case when p ? 'phone' then nullif(p->>'phone','') else s.phone end,
    area = case when p ? 'area' then left(nullif(trim(p->>'area'),''),80) else s.area end,
    city = case when p ? 'city' then left(nullif(trim(p->>'city'),''),60) else s.city end,
    pincode = case when p ? 'pincode' then nullif(p->>'pincode','') else s.pincode end,
    upi_id = case when p ? 'upi_id' then nullif(p->>'upi_id','') else s.upi_id end,
    language = case when p ? 'language' then p->>'language' else s.language end,
    open_at = case when p ? 'open_at' then nullif(p->>'open_at','')::time else s.open_at end,
    close_at = case when p ? 'close_at' then nullif(p->>'close_at','')::time else s.close_at end,
    online_on = case when p ? 'online_on' then (p->>'online_on')::boolean else s.online_on end
  where id = st returning to_jsonb(s) into a;
  perform public._audit(p_who, 'edit_shop', 'store', st::text,
    (select jsonb_object_agg(k, v) from jsonb_each(b) x(k, v) where a->k is distinct from v),
    (select jsonb_object_agg(k, v) from jsonb_each(a) x(k, v) where b->k is distinct from v));
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.admin_shop_items(p_store uuid) returns jsonb
language sql stable security definer set search_path to '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', i.id, 'catalog_id', i.catalog_id, 'name', i.name, 'unit', i.unit, 'loose', i.loose, 'price', i.price,
    'stock', i.stock, 'stock_known', i.stock_known,
    'used', exists (select 1 from public.bill_lines l where l.item_id = i.id) or exists (select 1 from public.stock_moves m where m.item_id = i.id)
            or exists (select 1 from public.order_lines o where o.item_id = i.id)) order by i.name), '[]'::jsonb)
  from public.items i where i.store_id = p_store
$$;

-- add: [{catalog_id,name,name_hi,unit,loose,price}]  price: [{id,price}]  remove: [id] (only items with no sale, stock or order, so history never breaks)
create or replace function public.admin_shop_items_set(p_who text, p jsonb) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare st uuid := (p->>'store_id')::uuid; l jsonb; pr numeric; na int := 0; nu int := 0; nr int := 0; n int;
begin
  if not exists (select 1 from public.stores where id = st) then raise exception 'Shop not found'; end if;
  if jsonb_array_length(coalesce(p->'add','[]')) > 1000 or jsonb_array_length(coalesce(p->'price','[]')) > 1000 or jsonb_array_length(coalesce(p->'remove','[]')) > 1000 then raise exception 'Too many at once (1000)'; end if;
  for l in select * from jsonb_array_elements(coalesce(p->'add','[]')) loop
    pr := nullif(l->>'price','')::numeric;
    if length(trim(coalesce(l->>'name',''))) not between 2 and 120 then raise exception 'Item name: 2 to 120 letters'; end if;
    if pr is not null and (pr <= 0 or pr > 100000) then raise exception 'Bad price for %', l->>'name'; end if;
    if exists (select 1 from public.items i where i.store_id = st and (i.catalog_id = nullif(l->>'catalog_id','') or lower(i.name) = lower(trim(l->>'name')))) then continue; end if;
    insert into public.items (store_id, catalog_id, name, name_hi, unit, loose, price)
    values (st, nullif(l->>'catalog_id',''), trim(l->>'name'), nullif(l->>'name_hi',''), coalesce(nullif(l->>'unit',''),'pc'), coalesce((l->>'loose')::boolean,false), round(pr,2));
    na := na + 1;
  end loop;
  for l in select * from jsonb_array_elements(coalesce(p->'price','[]')) loop
    pr := nullif(l->>'price','')::numeric;
    if pr is not null and (pr <= 0 or pr > 100000) then raise exception 'Bad price'; end if;
    update public.items set price = round(pr,2) where id = (l->>'id')::uuid and store_id = st; get diagnostics n = row_count; nu := nu + n;
  end loop;
  delete from public.items i where i.store_id = st and i.id in (select x::uuid from jsonb_array_elements_text(coalesce(p->'remove','[]')) x)
    and not exists (select 1 from public.bill_lines b where b.item_id = i.id) and not exists (select 1 from public.stock_moves m where m.item_id = i.id)
    and not exists (select 1 from public.order_lines o where o.item_id = i.id);
  get diagnostics nr = row_count;
  perform public._audit(p_who, 'set_items', 'store', st::text, null, jsonb_build_object('added', na, 'priced', nu, 'removed', nr));
  return jsonb_build_object('ok', true, 'added', na, 'priced', nu, 'removed', nr);
end $$;

-- 'sales' clears bills, udhaar, orders and stock history but keeps items, customers and suppliers; 'all' clears those too. Login, plan, payments and settings always stay.
create or replace function public.admin_store_wipe(p_who text, p_store uuid, p_what text, p_code text) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare t text; n int; total int := 0; c text;
  a text[] := array['asked_items','damage_items','day_closes','flavour_sales','gullak_moves','gullaks','item_requests','rate_alerts','sync_flags','undo_log','order_lines','orders','supplier_entries','udhaar_entries','stock_moves','bill_lines','bills'];
begin
  select code into c from public.stores where id = p_store;
  if c is null then raise exception 'Shop not found'; end if;
  if p_code is distinct from c then raise exception 'Type the shop code to confirm'; end if;
  if p_what not in ('sales','all') then raise exception 'Bad choice'; end if;
  if p_what = 'all' then a := a || array['item_aliases','items','customers','suppliers']; end if;
  foreach t in array a loop
    execute format('delete from public.%I where store_id = $1', t) using p_store; get diagnostics n = row_count; total := total + n;
  end loop;
  if p_what = 'sales' then update public.items set stock = 0, stock_known = false where store_id = p_store; end if;
  perform public._audit(p_who, 'wipe_' || p_what, 'store', p_store::text, jsonb_build_object('rows', total), null);
  return jsonb_build_object('ok', true, 'rows', total);
end $$;

do $$ declare f text; begin
  foreach f in array array['admin_store_edit(text,jsonb)','admin_shop_items(uuid)','admin_shop_items_set(text,jsonb)','admin_store_wipe(text,uuid,text,text)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon, authenticated';
    execute 'grant execute on function public.' || f || ' to service_role';
  end loop;
end $$;
