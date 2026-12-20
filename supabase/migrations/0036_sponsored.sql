-- Sponsored items: a brand pays to have its product shown at the top of shop pages (max 2 per page).
-- The shop's own item and price are shown; nothing is added that the shop doesn't stock. Customers stay anonymous
-- (a random device id, hashed). Re-runnable. Admin functions: 0037.

create table if not exists public.sponsor_brands (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (length(trim(name)) between 2 and 80),
  contact text, note text,
  created_at timestamptz not null default now()
);

create table if not exists public.sponsor_campaigns (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.sponsor_brands(id),
  name text not null check (length(trim(name)) between 2 and 80),
  status text not null default 'draft' check (status in ('draft','live','paused','ended')),
  starts_on date not null,
  ends_on date not null,
  -- {"all":true} or any of {"cities":[..], "pincodes":[..], "stores":[uuid..]}
  target jsonb not null default '{"all":true}',
  priority int not null default 0,
  price_paise int not null default 0 check (price_paise >= 0),
  note text,
  created_at timestamptz not null default now(),
  check (ends_on >= starts_on)
);

create table if not exists public.sponsor_campaign_items (
  campaign_id uuid not null references public.sponsor_campaigns(id) on delete cascade,
  catalog_id text not null,
  offer text check (offer is null or length(offer) <= 40),
  primary key (campaign_id, catalog_id)
);

create table if not exists public.sponsor_store_optouts (
  store_id uuid primary key references public.stores(id) on delete cascade,
  by text not null check (by in ('shop','admin')),
  at timestamptz not null default now()
);

create table if not exists public.sponsor_events (
  id bigint generated always as identity primary key,
  campaign_id uuid not null references public.sponsor_campaigns(id),
  store_id uuid not null references public.stores(id) on delete cascade,
  catalog_id text not null,
  kind text not null check (kind in ('view','add','order')),
  device_hash text,
  day date not null default ((now() at time zone 'Asia/Kolkata')::date),
  qty numeric,
  order_id uuid,
  at timestamptz not null default now()
);
create unique index if not exists sponsor_events_once on public.sponsor_events (campaign_id, store_id, catalog_id, device_hash, day, kind) where kind <> 'order';
create index if not exists sponsor_events_campaign_day on public.sponsor_events (campaign_id, day);
create index if not exists sponsor_events_store_day on public.sponsor_events (store_id, day);

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'payments_campaign_fk') then
    alter table public.payments add constraint payments_campaign_fk foreign key (campaign_id) references public.sponsor_campaigns(id) not valid;
  end if;
end $$;

alter table public.sponsor_brands enable row level security;
alter table public.sponsor_campaigns enable row level security;
alter table public.sponsor_campaign_items enable row level security;
alter table public.sponsor_store_optouts enable row level security;
alter table public.sponsor_events enable row level security;
-- no policies: every read and write goes through the functions below

-- Does a campaign's target include this store?
create or replace function public._sponsor_targets(t jsonb, s public.stores) returns boolean language sql immutable set search_path = '' as $$
  select coalesce((t->>'all')::boolean, false)
      or (t ? 'cities' and lower(coalesce(s.city, '')) in (select lower(x) from jsonb_array_elements_text(t->'cities') x))
      or (t ? 'pincodes' and coalesce(s.pincode, '') in (select x from jsonb_array_elements_text(t->'pincodes') x))
      or (t ? 'stores' and s.id::text in (select x from jsonb_array_elements_text(t->'stores') x))
$$;

-- What a store's page shows now: live campaigns for this store, item stocked here, visible, priced, in stock.
-- Max 2 items, by priority, then a stable order for the day (so it doesn't jump on every reload).
-- p_ignore_optout: the shop's own Settings screen shows what WOULD show even while switched off.
create or replace function public._sponsored(p_store uuid, p_ignore_optout boolean default false)
returns table (item_id uuid, campaign_id uuid, catalog_id text, brand text, offer text)
language sql stable security definer set search_path = '' as $$
  with c as (
    select distinct on (i.id) i.id item_id, sc.id campaign_id, ci.catalog_id, b.name brand, ci.offer, sc.priority,
      md5(sc.id::text || ci.catalog_id || public._today()::text) shuffle
    from public.stores s
    join public.sponsor_campaigns sc on sc.status = 'live' and public._today() between sc.starts_on and sc.ends_on and public._sponsor_targets(sc.target, s)
    join public.sponsor_brands b on b.id = sc.brand_id
    join public.sponsor_campaign_items ci on ci.campaign_id = sc.id
    join public.items i on i.store_id = s.id and i.catalog_id = ci.catalog_id and not i.hidden_online
      and coalesce(i.price, i.learned_price) is not null and ((not i.stock_known) or i.stock > 0)
    where s.id = p_store and s.status = 'active'
      and (p_ignore_optout or not exists (select 1 from public.sponsor_store_optouts o where o.store_id = s.id))
    order by i.id, sc.priority desc, shuffle
  )
  select item_id, campaign_id, catalog_id, brand, offer from c order by priority desc, shuffle limit 2
$$;

-- Store page: same as before, plus "sponsored" (max 2).
create or replace function public.store_public(p_slug text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', s.name, 'area', s.area, 'online_on', s.online_on, 'logo', s.logo_path,
    'items', (select coalesce(jsonb_agg(jsonb_build_object('id', i.id, 'name', i.name, 'name_hi', i.name_hi, 'catalog_id', i.catalog_id, 'unit', i.unit,
       'price', coalesce(i.price, i.learned_price), 'in_stock', (not i.stock_known) or i.stock > 0) order by i.name), '[]')
       from public.items i where i.store_id = s.id and not i.hidden_online and coalesce(i.price, i.learned_price) is not null),
    'sponsored', (select coalesce(jsonb_agg(jsonb_build_object('item_id', x.item_id, 'campaign_id', x.campaign_id, 'catalog_id', x.catalog_id, 'offer', x.offer)), '[]')
       from public._sponsored(s.id) x))
  from public.stores s where s.public_slug = lower(p_slug) and s.status = 'active'
$$;

-- Customer page logs a view (once a day per item per device) or an add. Only for items sponsored on that page right now.
create or replace function public.sponsor_event(p_slug text, p_campaign uuid, p_catalog text, p_kind text, p_device text) returns void
language plpgsql security definer set search_path = '' as $$
declare sid uuid;
begin
  if p_kind not in ('view','add') or length(coalesce(p_device, '')) not between 8 and 64 then return; end if;
  select id into sid from public.stores where public_slug = lower(p_slug) and status = 'active';
  if sid is null or not exists (select 1 from public._sponsored(sid) x where x.campaign_id = p_campaign and x.catalog_id = p_catalog) then return; end if;
  insert into public.sponsor_events (campaign_id, store_id, catalog_id, kind, device_hash)
  values (p_campaign, sid, p_catalog, p_kind, left(md5(p_device || ':' || sid::text), 16))
  on conflict do nothing;
end $$;

-- place_order: unchanged, plus an "order" event for each line that was sponsored on this shop's page.
create or replace function public.place_order(p_slug text, p_name text, p_phone text, p_lines jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare s record; o uuid; tok text; l jsonb; it record; ph text := regexp_replace(coalesce(p_phone,''), '\D', '', 'g'); n int := 0;
begin
  select * into s from public.stores where public_slug = lower(p_slug) and status = 'active';
  if s is null then raise exception 'no_store'; end if;
  if not s.online_on then raise exception 'closed'; end if;
  if length(ph) < 10 or nullif(trim(p_name),'') is null then raise exception 'need_name_phone'; end if;
  if (select count(*) from public.orders where store_id = s.id and phone = ph and status in ('new','accepted','packing','ready')) >= 3 then raise exception 'too_many'; end if;
  insert into public.orders (store_id, customer_name, phone) values (s.id, left(trim(p_name), 60), ph) returning id, token into o, tok;
  for l in select * from jsonb_array_elements(coalesce(p_lines,'[]')) loop
    select * into it from public.items where id = (l->>'item_id')::uuid and store_id = s.id and not hidden_online;
    if it is null or coalesce(it.price, it.learned_price) is null or coalesce((l->>'qty')::numeric,0) <= 0 then continue; end if;
    insert into public.order_lines (order_id, store_id, item_id, name, unit, qty, price) values (o, s.id, it.id, it.name, it.unit, least((l->>'qty')::numeric, 999), coalesce(it.price, it.learned_price));
    n := n + 1;
  end loop;
  if n = 0 then raise exception 'empty'; end if;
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

-- Shop app: what's sponsored on my page, and switch it on/off.
create or replace function public.my_sponsored() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'on', not exists (select 1 from public.sponsor_store_optouts o where o.store_id = public.my_store_id()),
    'by_admin', exists (select 1 from public.sponsor_store_optouts o where o.store_id = public.my_store_id() and o.by = 'admin'),
    'items', (select coalesce(jsonb_agg(jsonb_build_object('name', i.name, 'brand', x.brand, 'offer', x.offer)), '[]')
       from public._sponsored(public.my_store_id(), true) x join public.items i on i.id = x.item_id))
$$;

create or replace function public.sponsor_optout(p_on boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.my_store_id();
begin
  if sid is null then raise exception 'no store'; end if;
  if p_on then
    -- turning it back on: a shop can't undo an admin's switch-off
    delete from public.sponsor_store_optouts where store_id = sid and by = 'shop';
  else
    insert into public.sponsor_store_optouts (store_id, by) values (sid, 'shop') on conflict (store_id) do nothing;
  end if;
  return public.my_sponsored();
end $$;

revoke all on function public._sponsor_targets(jsonb, public.stores), public._sponsored(uuid, boolean), public.sponsor_event(text, uuid, text, text, text),
  public.my_sponsored(), public.sponsor_optout(boolean) from public, anon, authenticated;
grant execute on function public._sponsored(uuid, boolean) to service_role;
grant execute on function public.sponsor_event(text, uuid, text, text, text) to anon, authenticated;
grant execute on function public.my_sponsored(), public.sponsor_optout(boolean) to authenticated;
