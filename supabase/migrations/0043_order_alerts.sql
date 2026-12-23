-- Online orders: phone notification for a new order, a pickup time, and an order nobody answered closes itself after 30 minutes.
-- The 30 minutes start when the shop opens (open_at / close_at, set by the owner). Additive; safe to re-run.
-- Notifications carry no order or customer data: they only wake the phone, which shows "New online order".

alter table public.stores add column if not exists open_at time not null default '08:00';
alter table public.stores add column if not exists close_at time not null default '21:00';
grant update (open_at, close_at) on public.stores to authenticated;
alter table public.orders add column if not exists ready_by timestamptz;
alter table public.orders add column if not exists reply_by timestamptz;
alter table public.orders add column if not exists pushed_at timestamptz;
create index if not exists orders_reply_by on public.orders (reply_by) where status = 'new';

-- When the shop is next open: now if open, else the next opening time. Same opening and closing time = open all day.
create or replace function public._opens(p_open time, p_close time, p_now timestamptz default now()) returns timestamptz language sql stable set search_path = '' as $$
  select case
    when p_open = p_close
      or (p_open < p_close and l.t >= p_open and l.t < p_close)
      or (p_open > p_close and (l.t >= p_open or l.t < p_close)) then p_now
    when l.t < p_open then (l.d + p_open) at time zone 'Asia/Kolkata'
    else (l.d + 1 + p_open) at time zone 'Asia/Kolkata' end
  from (select (p_now at time zone 'Asia/Kolkata')::time as t, (p_now at time zone 'Asia/Kolkata')::date as d) l
$$;

-- ---------- phones that want a notification ----------
create table if not exists public.push_subs (
  endpoint text primary key,
  store_id uuid not null references public.stores(id) on delete cascade,
  session_id uuid,
  created_at timestamptz not null default now()
);
create index if not exists push_subs_store on public.push_subs (store_id);
alter table public.push_subs enable row level security;
revoke all on table public.push_subs from public, anon, authenticated;
-- The key pair that signs notifications. Made by the server function itself on first use; only the server can read it.
create table if not exists public.push_keys (
  id int primary key default 1 check (id = 1),
  public_key text not null,
  private_jwk jsonb not null
);
alter table public.push_keys enable row level security;
revoke all on table public.push_keys from public, anon, authenticated;
grant all on table public.push_subs, public.push_keys to service_role;

create or replace function public.push_key() returns text language sql stable security definer set search_path = '' as $$
  select k.public_key from public.push_keys k where public._store() is not null
$$;
-- Only the real push services of the browsers are accepted, so the server never calls an address someone made up.
create or replace function public.push_save(p_endpoint text) returns void language plpgsql security definer set search_path = '' as $$
declare s uuid := public._store();
begin
  if length(p_endpoint) > 1000 or p_endpoint !~ '^https://(fcm\.googleapis\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)/' then raise exception 'bad_endpoint'; end if;
  insert into public.push_subs (endpoint, store_id, session_id) values (p_endpoint, s, public.my_session_id())
  on conflict (endpoint) do update set store_id = excluded.store_id, session_id = excluded.session_id, created_at = now();
  delete from public.push_subs p where p.store_id = s and p.endpoint not in (select x.endpoint from public.push_subs x where x.store_id = s order by x.created_at desc limit 10);
end $$;
create or replace function public.push_drop(p_endpoint text) returns void language sql security definer set search_path = '' as $$
  delete from public.push_subs p where p.endpoint = p_endpoint and p.store_id = public._store()
$$;
-- For the server function: takes the order once, and gives the addresses to wake (phones removed from the shop get nothing).
create or replace function public.push_claim(p_order uuid) returns setof text language plpgsql security definer set search_path = '' as $$
declare s uuid;
begin
  update public.orders o set pushed_at = now() where o.id = p_order and o.pushed_at is null and o.status = 'new' and o.created_at > now() - interval '15 minutes' returning o.store_id into s;
  return query select p.endpoint from public.push_subs p where p.store_id = s
    and not exists (select 1 from public.store_devices d where d.session_id = p.session_id and d.revoked);
end $$;

-- ---------- a new order: set the time to answer by, then wake the shop's phones ----------
create or replace function public._order_new() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.reply_by is null then
    select public._opens(s.open_at, s.close_at) + interval '30 minutes' into new.reply_by from public.stores s where s.id = new.store_id;
  end if;
  return new;
end $$;
drop trigger if exists order_new on public.orders;
create trigger order_new before insert on public.orders for each row execute function public._order_new();

create or replace function public._order_push() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.push_subs p where p.store_id = new.store_id) then
    perform net.http_post(url := 'https://msqmuvqhbxyrhogbhtta.supabase.co/functions/v1/order-push', body := jsonb_build_object('order', new.id));
  end if;
  return null;
exception when others then return null; -- a notification must never stop an order
end $$;
drop trigger if exists order_push on public.orders;
create trigger order_push after insert on public.orders for each row execute function public._order_push();

-- ---------- nobody answered ----------
create or replace function public._expire_orders() returns int language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  update public.orders set status = 'rejected', reason = 'No reply from the shop', updated_at = now() where status = 'new' and reply_by < now();
  get diagnostics n = row_count;
  return n;
end $$;

-- ---------- accept with a pickup time ----------
create or replace function public.order_accept(p_order uuid, p_min int) returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_min is null or p_min not between 5 and 240 then raise exception 'bad_time'; end if;
  perform public.order_action(p_order, 'accepted', null);
  update public.orders set ready_by = now() + make_interval(mins => p_min) where id = p_order and store_id = public._store();
end $$;

-- ---------- what the customer sees ----------
create or replace function public.order_status(p_token text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('store', s.name, 'slug', s.public_slug, 'phone', s.phone, 'area', s.area, 'logo', s.logo_path, 'status', o.status, 'reason', o.reason, 'name', o.customer_name, 'at', o.created_at,
    'ready_by', o.ready_by, 'reply_by', o.reply_by,
    'bill', b.share_token,
    'lines', (select jsonb_agg(jsonb_build_object('item_id', l.item_id, 'name', l.name, 'catalog_id', i.catalog_id, 'name_hi', i.name_hi, 'unit', l.unit, 'qty', l.qty, 'price', l.price, 'available', l.available) order by l.name)
              from public.order_lines l left join public.items i on i.id = l.item_id where l.order_id = o.id))
  from public.orders o join public.stores s on s.id = o.store_id left join public.bills b on b.id = o.bill_id
  where o.token = p_token and length(p_token) >= 10
$$;
create or replace function public.store_public(p_slug text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', s.name, 'area', s.area, 'online_on', s.online_on, 'logo', s.logo_path,
    'opens', nullif(public._opens(s.open_at, s.close_at), now()),
    'items', (select coalesce(jsonb_agg(jsonb_build_object('id', i.id, 'name', i.name, 'name_hi', i.name_hi, 'catalog_id', i.catalog_id, 'unit', i.unit,
       'price', coalesce(i.price, i.learned_price), 'in_stock', (not i.stock_known) or i.stock > 0) order by i.name), '[]')
       from public.items i where i.store_id = s.id and not i.hidden_online and coalesce(i.price, i.learned_price) is not null),
    'sponsored', (select coalesce(jsonb_agg(jsonb_build_object('item_id', x.item_id, 'campaign_id', x.campaign_id, 'catalog_id', x.catalog_id, 'offer', x.offer)), '[]')
       from public._sponsored(s.id) x))
  from public.stores s where s.public_slug = lower(p_slug) and s.status = 'active'
$$;

revoke all on function public._opens(time, time, timestamptz), public._order_new(), public._order_push(), public._expire_orders(), public.push_claim(uuid) from public, anon, authenticated;
revoke all on function public.push_key(), public.push_save(text), public.push_drop(text), public.order_accept(uuid, int) from public, anon;
grant execute on function public.push_key(), public.push_save(text), public.push_drop(text), public.order_accept(uuid, int) to authenticated, service_role;
grant execute on function public.push_claim(uuid) to service_role;

-- Both are free parts of Supabase. A plain Postgres (local test copy) does not have them; everything else still works there.
do $$ begin
  create extension if not exists pg_net;
exception when others then raise notice 'no pg_net here'; end $$;
do $$ begin
  create extension if not exists pg_cron;
  perform cron.schedule('expire-orders', '* * * * *', 'select public._expire_orders()');
  perform cron.schedule('cron-log-tidy', '20 21 * * *', $c$delete from cron.job_run_details where end_time < now() - interval '2 days'$c$);
exception when others then raise notice 'no pg_cron here'; end $$;
