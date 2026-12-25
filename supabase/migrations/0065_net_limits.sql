-- One internet connection cannot flood a shop (0064 and before: only a limit for the whole shop, so one person could use it up for everybody).
-- The address is never stored, only a short hash that is deleted after a day. Safe to run twice.
create table if not exists public.net_hits (k text not null, at timestamptz not null default now());
create index if not exists net_hits_k_at on public.net_hits (k, at);
alter table public.net_hits enable row level security;
revoke all on public.net_hits from anon, authenticated;

-- cf-connecting-ip is written by the network edge, a visitor cannot set it. No address (jobs, SQL editor): no limit.
create or replace function public._net_ok(p_what text, p_max int, p_per interval) returns boolean language plpgsql security definer set search_path = '' as $$
declare ip text := nullif(current_setting('request.headers', true), '')::json->>'cf-connecting-ip'; h text;
begin
  if ip is null then return true; end if;
  if position(':' in ip) > 0 then ip := array_to_string((string_to_array(ip, ':'))[1:4], ':'); end if; -- one home has a whole block of IPv6 addresses
  h := p_what || ':' || left(encode(extensions.digest(ip || current_date::text, 'sha256'), 'hex'), 20);
  if (select count(*) from public.net_hits n where n.k = h and n.at > now() - p_per) >= p_max then return false; end if;
  insert into public.net_hits (k) values (h);
  if random() < 0.02 then delete from public.net_hits where at < now() - interval '1 day'; end if;
  return true;
end $$;
revoke all on function public._net_ok(text, int, interval) from public, anon, authenticated;

create or replace function public._flood_guard() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'orders' then
    if not public._net_ok('order' || new.store_id, 10, interval '1 hour') then raise exception 'too_many'; end if;
    if (select count(*) from public.orders o where o.store_id = new.store_id and o.created_at > now() - interval '1 hour') >= 60 then raise exception 'too_many'; end if;
  elsif tg_table_name = 'item_requests' then
    if not public._net_ok('ask' || new.store_id, 20, interval '1 hour') then raise exception 'too_many'; end if;
    if (select count(*) from public.item_requests r where r.store_id = new.store_id and r.created_at > now() - interval '1 day') >= 100 then raise exception 'too_many'; end if;
  elsif (select count(*) from public.order_lines l where l.order_id = new.order_id) >= 200 then raise exception 'too_many';
  end if;
  return new;
end $$;

-- a real Indian mobile number, always kept as its ten digits: 91 or 0 in front no longer makes it "another" phone
create or replace function public._phone_10() returns trigger language plpgsql set search_path = '' as $$
begin
  new.phone := right(regexp_replace(coalesce(new.phone, ''), '\D', '', 'g'), 10);
  if new.phone !~ '^[6-9]\d{9}$' then raise exception 'need_name_phone'; end if;
  return new;
end $$;
drop trigger if exists a_phone_10 on public.item_requests;
create trigger a_phone_10 before insert on public.item_requests for each row execute function public._phone_10();
revoke all on function public._phone_10() from public, anon, authenticated;

create or replace function public.place_order(p_slug text, p_name text, p_phone text, p_lines jsonb, p_if_out text default null, p_key text default null, p_to jsonb default null) returns text language plpgsql security definer set search_path = '' as $$
declare s record; o uuid; tok text; l jsonb; it record; ph text := right(regexp_replace(coalesce(p_phone,''), '\D', '', 'g'), 10); n int := 0; q numeric;
begin
  select * into s from public.stores where public_slug = lower(p_slug) and status = 'active';
  if s is null then raise exception 'no_store'; end if;
  if not s.online_on then raise exception 'closed'; end if;
  if ph !~ '^[6-9]\d{9}$' or nullif(trim(p_name),'') is null then raise exception 'need_name_phone'; end if;
  if jsonb_typeof(p_lines) is distinct from 'array' then raise exception 'empty'; end if;
  if jsonb_array_length(p_lines) > 200 then raise exception 'too_many'; end if;
  -- the same basket sent twice (bad network): the first order, not a second one. The key is made on the phone and never shown.
  if length(p_key) between 16 and 64 then
    perform pg_advisory_xact_lock(hashtextextended(p_key, 0));
    select token into tok from public.orders where store_id = s.id and client_key = p_key and phone = ph;
    if tok is not null then return tok; end if;
  end if;
  if (select count(*) from public.orders where store_id = s.id and phone = ph and status in ('new','accepted','packing','ready')) >= 3 then raise exception 'too_many'; end if;
  insert into public.orders (store_id, customer_name, phone, if_out, client_key) values (s.id, left(trim(p_name), 60), ph, case when p_if_out in ('call','similar','skip') then p_if_out end, case when length(p_key) between 16 and 64 then p_key end) returning id, token into o, tok;
  for l in select * from jsonb_array_elements(p_lines) loop
    select * into it from public.items where id = (l->>'item_id')::uuid and store_id = s.id and not hidden_online;
    q := round(least((l->>'qty')::numeric, 999), 3);
    if it is null or coalesce(it.price, it.learned_price) is null or coalesce(q, 0) <= 0 then continue; end if;
    insert into public.order_lines (order_id, store_id, item_id, name, unit, qty, price) values (o, s.id, it.id, it.name, it.unit, q, coalesce(it.price, it.learned_price));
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

-- advert counts and error reports: a script cannot fill the tables or fake a brand's numbers
create or replace function public._net_guard() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'sponsor_events' then if new.kind = 'order' or public._net_ok('ad', 200, interval '1 hour') then return new; end if;
  elsif new.kind <> 'error' or public._net_ok('err', 20, interval '1 hour') then return new; end if;
  return null;
end $$;
revoke all on function public._net_guard() from public, anon, authenticated;
drop trigger if exists net_guard on public.sponsor_events;
create trigger net_guard before insert on public.sponsor_events for each row execute function public._net_guard();
drop trigger if exists net_guard on public.usage_events;
create trigger net_guard before insert on public.usage_events for each row when (new.kind = 'error') execute function public._net_guard();

-- an error on a page without a shop (login, find a shop) has nowhere to go; it used to fail on the empty shop
create or replace function public.page_error(p jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare s uuid := public.my_store_id();
begin
  if s is null and nullif(p->>'slug','') is not null then select id into s from public.stores where public_slug = lower(p->>'slug'); end if;
  if s is null or (select count(*) from public.usage_events u where u.kind = 'error' and u.at > now() - interval '1 day' and u.store_id = s) >= 60 then return; end if;
  insert into public.usage_events (store_id, kind, meta) values (s, 'error', jsonb_strip_nulls(jsonb_build_object('msg', left(p->>'msg', 300), 'at', left(p->>'at', 600), 'path', left(p->>'path', 80), 'build', left(p->>'build', 40), 'phone', left(p->>'phone', 80))));
end $$;

-- a price below zero can never be saved
alter table public.items drop constraint if exists items_price_not_negative;
alter table public.items add constraint items_price_not_negative check (price >= 0 and learned_price >= 0) not valid;

-- login: wrong PINs counted for one connection over all shop codes, not only for one shop
alter table public.login_fails add column if not exists net text;
create index if not exists login_fails_net_at on public.login_fails (net, at);
