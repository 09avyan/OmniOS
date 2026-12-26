-- 0066 Visits: what merchants say when the owner visits or calls them, and what to improve because of it.
-- Admin only, by row-level security (is_admin). The admin screen reads and writes these directly; save_visit writes a visit and its sayings together.

create table if not exists public.merchant_topics (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 2 and 80),
  status text not null default 'open' check (status in ('open','planned','done','no')),
  note text check (length(note) <= 500),
  created_at timestamptz not null default now());
create unique index if not exists merchant_topics_title on public.merchant_topics (lower(title));

create table if not exists public.merchant_visits (
  id uuid primary key, -- made on the phone, so sending twice saves once
  store_id uuid references public.stores(id) on delete set null, -- empty: a shop that is not with us (or was removed)
  shop_name text not null check (length(shop_name) between 2 and 80),
  person text check (length(person) <= 80),
  phone text check (phone ~ '^\d{10}$'),
  area text check (length(area) <= 80),
  visited_on date not null,
  how text not null default 'visit' check (how in ('visit','call','whatsapp')),
  mood text check (mood in ('happy','ok','unhappy')),
  pay text check (pay in ('yes','maybe','no')),
  uses_now text check (length(uses_now) <= 200),
  note text check (length(note) <= 4000),
  next_step text check (length(next_step) <= 300),
  next_on date,
  next_done boolean not null default false,
  created_at timestamptz not null default now());
create index if not exists merchant_visits_store on public.merchant_visits (store_id);
create index if not exists merchant_visits_day on public.merchant_visits (visited_on desc);

create table if not exists public.merchant_sayings (
  id uuid primary key default gen_random_uuid(),
  visit_id uuid not null references public.merchant_visits(id) on delete cascade,
  pos int not null default 0,
  kind text not null check (kind in ('problem','wish','confused','refused','like')),
  part text not null default 'other' check (length(part) <= 20),
  said text not null check (length(said) between 1 and 2000),
  weight int not null default 2 check (weight between 1 and 3),
  topic_id uuid references public.merchant_topics(id) on delete set null);
create index if not exists merchant_sayings_visit on public.merchant_sayings (visit_id);
create index if not exists merchant_sayings_topic on public.merchant_sayings (topic_id);

do $$ declare t text; begin
  foreach t in array array['merchant_topics','merchant_visits','merchant_sayings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('drop policy if exists admin_only on public.%I', t);
    execute format('create policy admin_only on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
  end loop;
end $$;

-- The improvement with this name, made when it is new. Empty name: none.
create or replace function public._topic(p_title text) returns uuid language plpgsql security invoker set search_path = '' as $$
declare t text := btrim(regexp_replace(coalesce(p_title, ''), '\s+', ' ', 'g')); r uuid;
begin
  if t = '' then return null; end if;
  insert into public.merchant_topics (title) values (t) on conflict (lower(title)) do nothing;
  select id into r from public.merchant_topics where lower(title) = lower(t);
  return r;
end $$;

create or replace function public.save_visit(p jsonb) returns uuid language plpgsql security invoker set search_path = '' as $$
declare v uuid := (p->>'id')::uuid; s uuid := nullif(p->>'store_id', '')::uuid;
begin
  if not public.is_admin() then raise exception 'Admins only' using errcode = '42501'; end if;
  insert into public.merchant_visits as m (id, store_id, shop_name, person, phone, area, visited_on, how, mood, pay, uses_now, note, next_step, next_on, next_done)
  values (v, s, coalesce((select name from public.stores where id = s), btrim(p->>'shop_name')), nullif(btrim(p->>'person'), ''), nullif(p->>'phone', ''), nullif(btrim(p->>'area'), ''),
    (p->>'visited_on')::date, p->>'how', nullif(p->>'mood', ''), nullif(p->>'pay', ''), nullif(btrim(p->>'uses_now'), ''), nullif(btrim(p->>'note'), ''), nullif(btrim(p->>'next_step'), ''), nullif(p->>'next_on', '')::date, coalesce((p->>'next_done')::boolean, false))
  on conflict (id) do update set store_id = excluded.store_id, shop_name = excluded.shop_name, person = excluded.person, phone = excluded.phone, area = excluded.area, visited_on = excluded.visited_on, how = excluded.how,
    mood = excluded.mood, pay = excluded.pay, uses_now = excluded.uses_now, note = excluded.note, next_step = excluded.next_step, next_on = excluded.next_on, next_done = excluded.next_done;
  delete from public.merchant_sayings where visit_id = v;
  insert into public.merchant_sayings (visit_id, pos, kind, part, said, weight, topic_id)
  select v, o::int, x->>'kind', x->>'part', btrim(x->>'said'), (x->>'weight')::int, public._topic(x->>'topic') from jsonb_array_elements(coalesce(p->'sayings', '[]')) with ordinality e(x, o);
  return v;
end $$;

-- Put one saying under an improvement, or under none.
create or replace function public.saying_topic(p_id uuid, p_title text) returns void language plpgsql security invoker set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Admins only' using errcode = '42501'; end if;
  update public.merchant_sayings set topic_id = public._topic(p_title) where id = p_id;
end $$;
revoke all on function public._topic(text), public.save_visit(jsonb), public.saying_topic(uuid, text) from public, anon;
grant execute on function public._topic(text), public.save_visit(jsonb), public.saying_topic(uuid, text) to authenticated;
