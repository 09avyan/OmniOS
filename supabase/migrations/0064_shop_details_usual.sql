-- 0064 The shop's own details, set in the shop app and used on every customer page; and a customer's usual items.
-- Additive; safe to run again.
alter table public.stores add column if not exists address text;
alter table public.stores add column if not exists notice text;                -- one line for customers, such as "Diwali par 5 baje band"
alter table public.stores add column if not exists weekly_off smallint;         -- 0 Sunday ... 6 Saturday; null = open every day
alter table public.stores add column if not exists closed_on date;              -- "closed today": only for that day
do $$ begin
  alter table public.stores add constraint stores_weekly_off_day check (weekly_off between 0 and 6);
exception when duplicate_object then null; end $$;

-- When the shop is next open, with the weekly day off and "closed today". After midnight a shop open past midnight still counts as the day before.
create or replace function public._opens_day(p_open time, p_close time, p_off smallint, p_closed date, p_now timestamptz default now()) returns timestamptz language plpgsql stable set search_path = '' as $$
declare t timestamptz := public._opens(p_open, p_close, p_now); l timestamp; d date;
begin
  for i in 1..9 loop
    l := t at time zone 'Asia/Kolkata';
    d := case when p_open > p_close and l::time < p_close then l::date - 1 else l::date end;
    if (p_off is null or extract(dow from d) <> p_off) and (p_closed is null or d <> p_closed) then return t; end if;
    t := (d + 1 + case when p_open = p_close then time '00:00' else p_open end) at time zone 'Asia/Kolkata';
  end loop;
  return t;
end $$;
revoke all on function public._opens_day(time, time, smallint, date, timestamptz) from public, anon, authenticated;

create or replace function public._order_new() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.reply_by is null then
    select public._opens_day(s.open_at, s.close_at, s.weekly_off, s.closed_on) + interval '30 minutes' into new.reply_by from public.stores s where s.id = new.store_id;
  end if;
  return new;
end $$;

-- The shopkeeper saves only the fields that are sent. Returns the shop as it now is.
create or replace function public.shop_details_set(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare sid uuid := public.my_store_id(); ph text := right(regexp_replace(coalesce(p->>'phone', ''), '\D', '', 'g'), 10); r public.stores;
begin
  if sid is null then raise exception 'no_store' using errcode = '42501'; end if;
  if p ? 'name' and length(btrim(coalesce(p->>'name', ''))) < 2 then raise exception 'bad_name'; end if;
  if p ? 'phone' and btrim(coalesce(p->>'phone', '')) <> '' and ph !~ '^[6-9]\d{9}$' then raise exception 'bad_phone'; end if;
  if p ? 'upi_id' and btrim(coalesce(p->>'upi_id', '')) !~ '^([\w.-]{2,}@[A-Za-z][A-Za-z0-9.-]+)?$' then raise exception 'bad_upi'; end if;
  update public.stores s set
    name = case when p ? 'name' then left(btrim(p->>'name'), 60) else s.name end,
    phone = case when p ? 'phone' then nullif(case when btrim(coalesce(p->>'phone', '')) = '' then '' else ph end, '') else s.phone end,
    area = case when p ? 'area' then nullif(left(btrim(p->>'area'), 40), '') else s.area end,
    address = case when p ? 'address' then nullif(left(btrim(p->>'address'), 140), '') else s.address end,
    notice = case when p ? 'notice' then nullif(left(btrim(p->>'notice'), 100), '') else s.notice end,
    upi_id = case when p ? 'upi_id' then nullif(btrim(p->>'upi_id'), '') else s.upi_id end,
    open_at = coalesce(nullif(p->>'open_at', '')::time, s.open_at),
    close_at = coalesce(nullif(p->>'close_at', '')::time, s.close_at),
    weekly_off = case when p ? 'weekly_off' then (p->>'weekly_off')::smallint else s.weekly_off end,
    show_phone = coalesce((p->>'show_phone')::boolean, s.show_phone),
    closed_on = case when p ? 'closed_today' then case when (p->>'closed_today')::boolean then (now() at time zone 'Asia/Kolkata')::date end else s.closed_on end
  where s.id = sid returning * into r;
  return public._shop_details(r);
end $$;
create or replace function public._shop_details(r public.stores) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('name', r.name, 'phone', r.phone, 'area', r.area, 'address', r.address, 'notice', r.notice, 'weekly_off', r.weekly_off, 'show_phone', r.show_phone, 'upi_id', r.upi_id, 'logo', r.logo_path, 'online_on', r.online_on,
    'open_at', to_char(r.open_at, 'HH24:MI'), 'close_at', to_char(r.close_at, 'HH24:MI'), 'closed_today', coalesce(r.closed_on = (now() at time zone 'Asia/Kolkata')::date, false),
    'slug', r.public_slug, 'opens', nullif(public._opens_day(r.open_at, r.close_at, r.weekly_off, r.closed_on), now()))
$$;
create or replace function public.shop_details_get() returns jsonb language sql stable security definer set search_path = '' as $$
  select public._shop_details(s) from public.stores s where s.id = public.my_store_id()
$$;
revoke all on function public._shop_details(public.stores), public.shop_details_get(), public.shop_details_set(jsonb) from public, anon, authenticated;
grant execute on function public.shop_details_get(), public.shop_details_set(jsonb) to authenticated;

-- What a customer usually buys at one shop. The order links kept on their own phone are the only key: no login, and nobody can ask by phone number.
-- Only orders the shop said yes to, the newest 10; only things really given. qty = the amount bought most often (the newest one wins a tie).
create or replace function public.my_usual(p_slug text, p_tokens text[]) returns jsonb language sql stable security definer set search_path = '' as $$
  with o as (
    select o.id, o.created_at from public.orders o join public.stores s on s.id = o.store_id
    where s.public_slug = lower(p_slug) and s.status = 'active' and o.token = any (p_tokens[1:20]) and length(o.token) >= 10 and o.status not in ('new', 'rejected', 'cancelled')
    order by o.created_at desc limit 10),
  l as (select ol.item_id, ol.qty, ol.price, o.id oid, o.created_at from o join public.order_lines ol on ol.order_id = o.id where ol.available and ol.item_id is not null and ol.qty > 0),
  q as (select distinct on (item_id) item_id, qty from (select item_id, qty, count(*) n, max(created_at) at from l group by 1, 2) x order by item_id, n desc, at desc)
  select jsonb_build_object('orders', (select count(*) from o), 'last_at', (select max(created_at) from o),
    'items', coalesce((select jsonb_agg(jsonb_build_object('item_id', x.item_id, 'times', x.times, 'last_at', x.last_at, 'qty', q.qty, 'paid', x.paid, 'name', i.name, 'name_hi', i.name_hi, 'catalog_id', i.catalog_id, 'unit', i.unit) order by x.times desc, x.last_at desc, i.name)
      from (select item_id, count(distinct oid) times, max(created_at) last_at, (array_agg(price order by created_at desc))[1] paid from l group by 1) x
      join q using (item_id) join public.items i on i.id = x.item_id), '[]'))
$$;
revoke all on function public.my_usual(text, text[]) from public;
grant execute on function public.my_usual(text, text[]) to anon, authenticated;

-- The shop's page, and one order: the new details; the number is shown only if the shop shows it.
do $$
declare d text;
begin
  select pg_get_functiondef('public.store_public(text)'::regprocedure) into d;
  if d not like '%_opens_day%' then
    d := replace(d, 'nullif(public._opens(s.open_at, s.close_at), now())', 'nullif(public._opens_day(s.open_at, s.close_at, s.weekly_off, s.closed_on), now()), ''address'', s.address, ''notice'', s.notice, ''weekly_off'', s.weekly_off, ''closed_today'', coalesce(s.closed_on = (now() at time zone ''Asia/Kolkata'')::date, false)');
    if d not like '%_opens_day%' then raise exception 'store_public has changed: edit 0064'; end if;
    execute d;
  end if;
  select pg_get_functiondef('public.order_status(text)'::regprocedure) into d;
  if d not like '%_opens_day%' then
    d := replace(d, '''phone'', s.phone,', '''phone'', case when s.show_phone then s.phone end, ''shop_address'', s.address, ''opens'', nullif(public._opens_day(s.open_at, s.close_at, s.weekly_off, s.closed_on), now()),');
    if d not like '%_opens_day%' then raise exception 'order_status has changed: edit 0064'; end if;
    execute d;
  end if;
end $$;
