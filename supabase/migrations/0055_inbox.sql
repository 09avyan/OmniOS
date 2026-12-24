-- 0055: messages between Admin and a shop, both ways, inside the app. Safe to re-run.
-- A shop reads and writes only its own; a helper's login sees none (they can be about payments). Phones reach the table through these functions only.
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  store_id uuid not null references public.stores(id) on delete cascade,
  from_shop boolean not null,
  body text not null check (char_length(body) between 1 and 1500),
  who text, -- the admin who wrote it; never sent to the shop
  created_at timestamptz not null default now(),
  read_at timestamptz -- when the other side opened it
);
create index if not exists messages_store_idx on public.messages (store_id, id desc);
create index if not exists messages_unread_idx on public.messages (store_id, from_shop) where read_at is null;
alter table public.messages enable row level security;
revoke all on public.messages from anon, authenticated;

-- ---------- the shop ----------
create or replace function public.inbox() returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare s uuid := public._store();
begin
  if not public._may('owner') then raise exception 'staff' using errcode = '42501', hint = 'owner'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'mine', m.from_shop, 'body', m.body, 'at', m.created_at, 'read', m.read_at is not null) order by m.id), '[]')
          from (select * from public.messages x where x.store_id = s order by x.id desc limit 100) m);
end $$;

create or replace function public.inbox_seen(p_last bigint) returns void language plpgsql security definer set search_path to '' as $$
declare s uuid := public._store();
begin
  if not public._may('owner') then raise exception 'staff' using errcode = '42501', hint = 'owner'; end if;
  update public.messages set read_at = now() where store_id = s and not from_shop and read_at is null and id <= p_last;
end $$;

create or replace function public.inbox_send(p_body text) returns bigint language plpgsql security definer set search_path to '' as $$
declare s uuid := public._store(); b text := trim(coalesce(p_body, '')); r bigint;
begin
  if not public._may('owner') then raise exception 'staff' using errcode = '42501', hint = 'owner'; end if;
  if b = '' or char_length(b) > 1500 then raise exception 'bad_text'; end if;
  if (select count(*) from public.messages m where m.store_id = s and m.from_shop and m.created_at > now() - interval '1 hour') >= 30 then raise exception 'too_many'; end if;
  insert into public.messages (store_id, from_shop, body) values (s, true, b) returning id into r;
  return r;
end $$;

-- the number on the inbox icon comes with the question every open phone already asks each 30 seconds
create or replace function public.shop_pulse() returns jsonb language sql stable security definer set search_path = '' as $$
  with s as (select public._store() as id)
  select jsonb_build_object('rev', coalesce((select r.rev from public.shop_rev r where r.store_id = s.id), 0),
    'inbox', case when public._may('owner') then (select count(*) from public.messages m where m.store_id = s.id and not m.from_shop and m.read_at is null) else 0 end,
    'orders', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'status', o.status)) from public.orders o
      where o.store_id = s.id and o.status in ('new','accepted','packing','ready','billing')), '[]'::jsonb)) from s
$$;

-- ---------- admin (the "admin" function calls these; no phone can) ----------
create or replace function public.admin_inbox() returns jsonb language sql stable security definer set search_path to '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('store_id', s.id, 'code', s.code, 'name', s.name, 'owner', s.owner_name, 'phone', s.phone, 'area', s.area, 'status', s.status,
    'unread', (select count(*) from public.messages u where u.store_id = s.id and u.from_shop and u.read_at is null),
    'last', l.body, 'last_mine', not l.from_shop, 'last_read', l.read_at is not null, 'at', l.created_at) order by l.id desc nulls last, s.name), '[]')
  from public.stores s left join lateral (select * from public.messages m where m.store_id = s.id order by m.id desc limit 1) l on true
$$;

create or replace function public.admin_thread(p_store uuid) returns jsonb language plpgsql security definer set search_path to '' as $$
begin
  update public.messages set read_at = now() where store_id = p_store and from_shop and read_at is null;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'mine', not m.from_shop, 'body', m.body, 'at', m.created_at, 'read', m.read_at is not null, 'who', m.who) order by m.id), '[]')
          from (select * from public.messages x where x.store_id = p_store order by x.id desc limit 200) m);
end $$;

-- p_msgs: [{store_id, body}], so each shop can get its own name and amount in the text
create or replace function public.admin_message(p_who text, p_msgs jsonb) returns jsonb language plpgsql security definer set search_path to '' as $$
declare n int;
begin
  if jsonb_typeof(p_msgs) is distinct from 'array' or jsonb_array_length(p_msgs) not between 1 and 500 then raise exception 'Choose at least one shop'; end if;
  if exists (select 1 from jsonb_array_elements(p_msgs) x where char_length(trim(coalesce(x->>'body', ''))) not between 1 and 1500) then raise exception 'Write a message of up to 1500 letters'; end if;
  insert into public.messages (store_id, from_shop, body, who)
  select s.id, false, trim(x->>'body'), p_who from jsonb_array_elements(p_msgs) x join public.stores s on s.id = (x->>'store_id')::uuid;
  get diagnostics n = row_count;
  perform public._audit(p_who, 'message', 'store', case when n = 1 then p_msgs->0->>'store_id' end, null, jsonb_build_object('shops', n, 'text', left(p_msgs->0->>'body', 200)));
  return jsonb_build_object('sent', n);
end $$;

revoke all on function public.inbox(), public.inbox_seen(bigint), public.inbox_send(text) from public, anon;
grant execute on function public.inbox(), public.inbox_seen(bigint), public.inbox_send(text) to authenticated;
revoke all on function public.admin_inbox(), public.admin_thread(uuid), public.admin_message(text, jsonb) from public, anon, authenticated;
grant execute on function public.admin_inbox(), public.admin_thread(uuid), public.admin_message(text, jsonb) to service_role;
