-- The tools of Pilot Plus: day close, order list, month's khata, damage claims, dead stock, savings box, rate alerts, asked-for list.
-- Free for everyone: how long a customer has owed (the counter reminder), in shop_bootstrap.
-- Every paid function starts with _need(feature) from 0040. Money in the new tables is integer paise. Additive and safe to re-run.

-- ---------- tables (the shop reads and writes them only through the functions below) ----------
create table if not exists public.day_closes (
  store_id uuid not null references public.stores(id) on delete cascade,
  day date not null,
  opening_paise bigint not null default 0 check (opening_paise >= 0),
  expected_paise bigint not null,
  counted_paise bigint not null check (counted_paise >= 0),
  udhaar_cash boolean not null default true,          -- was the udhaar collected that day cash (else UPI)
  closed_at timestamptz not null default now(),
  primary key (store_id, day)
);
create table if not exists public.asked_items (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  item_id uuid references public.items(id) on delete set null,
  name text not null check (length(name) between 1 and 80),
  done boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists asked_items_store_idx on public.asked_items (store_id, created_at desc) where not done;
create index if not exists asked_items_item_idx on public.asked_items (item_id);
create table if not exists public.damage_items (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  item_id uuid not null references public.items(id) on delete cascade,
  supplier_id uuid references public.suppliers(id) on delete set null,
  qty numeric not null check (qty > 0),
  why text not null check (why in ('expiry','damage')),
  value_paise bigint,                                  -- qty x buying price when known
  status text not null default 'open' check (status in ('open','sent','got','lost')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists damage_items_store_idx on public.damage_items (store_id, status, created_at desc);
create index if not exists damage_items_item_idx on public.damage_items (item_id);
create index if not exists damage_items_supplier_idx on public.damage_items (supplier_id);
create table if not exists public.gullaks (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  name text not null check (length(name) between 1 and 60),
  goal_paise bigint not null check (goal_paise > 0),
  target_on date not null,
  done boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index if not exists gullaks_one_open on public.gullaks (store_id) where not done;
create table if not exists public.gullak_moves (
  id uuid primary key default gen_random_uuid(),
  gullak_id uuid not null references public.gullaks(id) on delete cascade,
  store_id uuid not null references public.stores(id) on delete cascade,
  amount_paise bigint not null check (amount_paise <> 0),
  created_at timestamptz not null default now()
);
create index if not exists gullak_moves_gullak_idx on public.gullak_moves (gullak_id);
create index if not exists gullak_moves_store_idx on public.gullak_moves (store_id);
create table if not exists public.rate_alerts (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  item_id uuid not null references public.items(id) on delete cascade,
  old_paise bigint not null check (old_paise > 0),
  new_paise bigint not null check (new_paise > 0),
  status text not null default 'open' check (status in ('open','done','ignored')),
  created_at timestamptz not null default now()
);
create unique index if not exists rate_alerts_one_open on public.rate_alerts (item_id) where status = 'open';
create index if not exists rate_alerts_store_idx on public.rate_alerts (store_id, status);
do $$ declare t text; begin
  foreach t in array array['day_closes','asked_items','damage_items','gullaks','gullak_moves','rate_alerts'] loop
    execute 'alter table public.' || t || ' enable row level security';
    execute 'revoke all on public.' || t || ' from anon, authenticated';
  end loop;
end $$;

-- ---------- buying price ----------
alter table public.items add column if not exists cost numeric check (cost is null or cost > 0);   -- latest buying price per unit, from supplier receipts
alter table public.stock_moves drop constraint if exists stock_moves_reason_check;
alter table public.stock_moves add constraint stock_moves_reason_check check (reason in ('opening','stock_in','bill','undo','return','count','damage'));

-- As before, plus: each receipt line may carry the buying rate. It is kept on the item, and a higher rate than last time opens one alert.
create or replace function public.save_receipt(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s uuid := public._store(); sup uuid; n int; tot numeric := coalesce((p->>'total')::numeric, 0); paid numeric := coalesce((p->>'paid')::numeric, 0); nm text := trim(coalesce(p->>'supplier',''));
  l jsonb; it uuid; r numeric; was numeric;
begin
  if tot < 0 or paid < 0 or paid > tot then raise exception 'bad_amount'; end if;
  n := public.add_stock(jsonb_build_object('reason','stock_in','lines', p->'lines'));
  if nm <> '' then
    insert into public.suppliers(store_id, name) values (s, nm) on conflict (store_id, lower(name)) do nothing;
    select id into sup from public.suppliers where store_id = s and lower(name) = lower(nm);
    if tot > 0 then insert into public.supplier_entries(store_id, supplier_id, amount, kind, lines, note, items) values (s, sup, tot, 'receipt', n, left(p->>'note', 200),
      (select coalesce(jsonb_agg(jsonb_build_object('name', x->>'name', 'name_hi', x->>'name_hi', 'unit', x->>'unit', 'qty', x->'qty', 'rate', x->'rate')), '[]'::jsonb) from jsonb_array_elements(coalesce(p->'lines','[]'::jsonb)) x)); end if;
    if paid > 0 then insert into public.supplier_entries(store_id, supplier_id, amount, kind) values (s, sup, -paid, 'payment'); end if;
  end if;
  for l in select * from jsonb_array_elements(coalesce(p->'lines','[]'::jsonb)) loop
    r := round((l->>'rate')::numeric, 2);
    if r is null or r <= 0 then continue; end if;
    it := public._item(s, l);
    select cost into was from public.items where id = it;
    update public.items set cost = r where id = it;
    if was is not null and r >= was * 1.01 then
      insert into public.rate_alerts (store_id, item_id, old_paise, new_paise) values (s, it, round(was * 100), round(r * 100))
      on conflict (item_id) where status = 'open' do update set new_paise = excluded.new_paise, created_at = now();
    elsif was is not null and r < was then
      delete from public.rate_alerts where item_id = it and status = 'open' and old_paise >= round(r * 100);   -- the rate came back down
    end if;
  end loop;
  update public.asked_items a set done = true where a.store_id = s and not a.done and exists (select 1 from jsonb_array_elements(coalesce(p->'lines','[]'::jsonb)) x where lower(x->>'name') = lower(a.name));
  insert into public.usage_events(store_id, kind, meta) values (s, 'receipt', jsonb_build_object('lines', n, 'total', tot, 'photo', coalesce((p->>'photo')::boolean, false)));
  return jsonb_build_object('lines', n, 'due', (select due from public.supplier_balances where id = sup));
end $$;

-- Who brought this item last (receipts keep names, so the match is by name).
create or replace function public._last_supplier(p_store uuid, p_name text) returns uuid language sql stable security definer set search_path = '' as $$
  select e.supplier_id from public.supplier_entries e
  where e.store_id = p_store and e.kind = 'receipt' and exists (select 1 from jsonb_array_elements(coalesce(e.items, '[]'::jsonb)) x where lower(x->>'name') = lower(p_name))
  order by e.created_at desc limit 1
$$;

-- ---------- 1. day close ----------
create or replace function public.day_close_info() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare s uuid := public._need('day_close'); d date := public._today();
begin
  return jsonb_build_object('day', d, 'sum', public.today_summary(),
    'supplier_paid', coalesce((select -sum(e.amount) from public.supplier_entries e where e.store_id = s and e.kind = 'payment' and e.created_at >= (d::timestamp at time zone 'Asia/Kolkata')), 0),
    'opening_paise', coalesce((select c.opening_paise from public.day_closes c where c.store_id = s order by c.day desc limit 1), 0),
    'closed', (select to_jsonb(c) from public.day_closes c where c.store_id = s and c.day = d),
    'last', coalesce((select jsonb_agg(to_jsonb(x) order by x.day desc) from (select * from public.day_closes c where c.store_id = s and c.day < d order by c.day desc limit 7) x), '[]'::jsonb));
end $$;
-- p: counted_paise, opening_paise, udhaar_cash. The expected cash is worked out here, never taken from the phone. Closing again replaces today's.
create or replace function public.day_close(p jsonb) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare s uuid := public._need('day_close'); t jsonb := public.today_summary(); op bigint := coalesce((p->>'opening_paise')::bigint, 0); cash boolean := coalesce((p->>'udhaar_cash')::boolean, true); r public.day_closes;
begin
  insert into public.day_closes (store_id, day, opening_paise, expected_paise, counted_paise, udhaar_cash)
  values (s, public._today(), op, op + round((t->>'cash')::numeric * 100) + case when cash then round((t->>'udhaar_collected')::numeric * 100) else 0 end, (p->>'counted_paise')::bigint, cash)
  on conflict (store_id, day) do update set opening_paise = excluded.opening_paise, expected_paise = excluded.expected_paise, counted_paise = excluded.counted_paise, udhaar_cash = excluded.udhaar_cash, closed_at = now()
  returning * into r;
  return to_jsonb(r);
end $$;

-- ---------- 2. order list ----------
-- Items running out (as ask_low_stock) with 7 days' worth to order, plus what customers asked for; each with the supplier who brought it last.
create or replace function public.order_list() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare s uuid := public._need('order_list');
begin
  return (
    with sold as (
      select l.item_id, sum(l.qty - l.returned_qty) / 14.0 per_day from public.bill_lines l join public.bills b on b.id = l.bill_id
      where l.store_id = s and b.status = 'saved' and b.created_at > now() - interval '14 days' and l.item_id is not null group by l.item_id),
    low as (
      select i.id, i.name, i.name_hi, i.unit, i.stock, greatest(ceil(coalesce(sold.per_day, 0) * 7 - greatest(i.stock, 0)), 1) qty, false asked, 0 n
      from public.items i left join sold on sold.item_id = i.id
      where i.store_id = s and i.stock_known and (i.stock <= 0 or (sold.per_day > 0 and i.stock / sold.per_day <= 3))
      order by i.stock / nullif(sold.per_day, 0) nulls last limit 60),
    ask as (
      select max(a.item_id::text)::uuid id, min(a.name) name, max(i.name_hi) name_hi, coalesce(max(i.unit), 'pc') unit, null::numeric stock, 1::numeric qty, true asked, count(*)::int n
      from public.asked_items a left join public.items i on i.id = a.item_id
      where a.store_id = s and not a.done and a.created_at > now() - interval '30 days' group by lower(a.name) order by count(*) desc limit 40),
    x as (select * from low union all select * from ask where not exists (select 1 from low where low.id = ask.id or lower(low.name) = lower(ask.name)))
    select coalesce(jsonb_agg(to_jsonb(x) || jsonb_build_object('supplier', (select jsonb_build_object('id', sp.id, 'name', sp.name, 'phone', sp.phone) from public.suppliers sp where sp.id = public._last_supplier(s, x.name)))), '[]'::jsonb) from x);
end $$;
create or replace function public.supplier_phone(p_supplier uuid, p_phone text) returns void language plpgsql volatile security definer set search_path = '' as $$
declare s uuid := public._store(); ph text := right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 10);
begin
  if ph !~ '^[6-9][0-9]{9}$' then raise exception 'bad_phone'; end if;
  update public.suppliers set phone = ph where id = p_supplier and store_id = s;
  if not found then raise exception 'not_found'; end if;
end $$;

-- ---------- 3. the month's khata ----------
create or replace function public.month_khata(p_month date default null) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare s uuid := public._need('month_khata'); m date := date_trunc('month', coalesce(p_month, (public._today() - interval '1 month')::date))::date;
  a timestamptz := (m::timestamp at time zone 'Asia/Kolkata'); z timestamptz := ((m + interval '1 month')::timestamp at time zone 'Asia/Kolkata');
begin
  return jsonb_build_object('month', m, 'rows', coalesce((select jsonb_agg(to_jsonb(q) order by q.closing desc, q.name) from (
    select c.id, c.name, c.tag, c.phone, c.share_token,
      coalesce(sum(u.amount) filter (where u.created_at < a), 0) opening,
      coalesce(sum(u.amount) filter (where u.created_at >= a and u.kind <> 'payment'), 0) given,
      coalesce(-sum(u.amount) filter (where u.created_at >= a and u.kind = 'payment'), 0) paid,
      coalesce(sum(u.amount), 0) closing
    from public.customers c join public.udhaar_entries u on u.customer_id = c.id and u.created_at < z
    where c.store_id = s group by c.id
    having bool_or(u.created_at >= a) or sum(u.amount) > 0) q), '[]'::jsonb));
end $$;

-- ---------- 4. expiry and damage ----------
-- p: lines [{item_id|catalog_id|name.., qty}], why expiry|damage. Takes the goods off the stock and puts them on the supplier's claim list.
create or replace function public.damage_add(p jsonb) returns int language plpgsql volatile security definer set search_path = '' as $$
declare s uuid := public._need('damage'); l jsonb; it public.items; q numeric; n int := 0; d uuid;
begin
  if coalesce(p->>'why', '') not in ('expiry','damage') then raise exception 'bad_reason'; end if;
  for l in select * from jsonb_array_elements(coalesce(p->'lines', '[]')) loop
    q := (l->>'qty')::numeric;
    if q is null or q <= 0 then raise exception 'bad_line'; end if;
    select * into it from public.items where id = public._item(s, l);
    insert into public.damage_items (store_id, item_id, supplier_id, qty, why, value_paise) values (s, it.id, public._last_supplier(s, it.name), q, p->>'why', round(q * it.cost * 100)) returning id into d;
    if it.stock_known then
      update public.items set stock = stock - q where id = it.id;
      insert into public.stock_moves (store_id, item_id, delta, reason, ref_id) values (s, it.id, -q, 'damage', d);
    end if;
    n := n + 1;
  end loop;
  return n;
end $$;
create or replace function public.damage_list() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare s uuid := public._need('damage');
begin
  return coalesce((select jsonb_agg(jsonb_build_object('id', d.id, 'name', i.name, 'name_hi', i.name_hi, 'unit', i.unit, 'qty', d.qty, 'why', d.why, 'value_paise', d.value_paise, 'status', d.status, 'at', d.created_at,
      'supplier', case when sp.id is not null then jsonb_build_object('id', sp.id, 'name', sp.name, 'phone', sp.phone) end) order by d.created_at desc)
    from public.damage_items d join public.items i on i.id = d.item_id left join public.suppliers sp on sp.id = d.supplier_id
    where d.store_id = s and (d.status in ('open','sent') or d.updated_at > now() - interval '30 days')), '[]'::jsonb);
end $$;
-- sent = told the distributor; got = money or goods came back; lost = no claim. 'remove' takes back a wrong entry and restores the stock.
create or replace function public.damage_set(p_ids uuid[], p_status text) returns void language plpgsql volatile security definer set search_path = '' as $$
declare s uuid := public._need('damage'); d record;
begin
  if p_status = 'remove' then
    for d in delete from public.damage_items where id = any (p_ids) and store_id = s and status = 'open' returning * loop
      if exists (select 1 from public.stock_moves m where m.ref_id = d.id and m.reason = 'damage') then
        update public.items set stock = stock + d.qty where id = d.item_id;
        insert into public.stock_moves (store_id, item_id, delta, reason, ref_id) values (s, d.item_id, d.qty, 'undo', d.id);
      end if;
    end loop;
    return;
  end if;
  if p_status not in ('sent','got','lost') then raise exception 'bad_status'; end if;
  update public.damage_items set status = p_status, updated_at = now() where id = any (p_ids) and store_id = s;
end $$;

-- ---------- 5. dead stock ----------
-- Known stock, in the shop for N days or more, none sold in N days. Money stuck = stock x buying price (selling price when that is not known).
create or replace function public.dead_stock(p_days int default 30) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare s uuid := public._need('dead_stock'); n int := least(greatest(coalesce(p_days, 30), 7), 365);
begin
  return coalesce((select jsonb_agg(to_jsonb(q) order by q.stuck desc nulls last) from (
    select i.id, i.name, i.name_hi, i.unit, i.stock, (i.cost is not null) at_cost, round(i.stock * coalesce(i.cost, i.price, i.learned_price)) stuck,
      (select max(b.created_at) from public.bill_lines l join public.bills b on b.id = l.bill_id where l.item_id = i.id and b.status = 'saved') last_sold
    from public.items i where i.store_id = s and i.stock_known and i.stock > 0
      and coalesce((select min(m.created_at) from public.stock_moves m where m.item_id = i.id), i.created_at) < now() - make_interval(days => n)
      and not exists (select 1 from public.bill_lines l join public.bills b on b.id = l.bill_id where l.item_id = i.id and b.status = 'saved' and b.created_at > now() - make_interval(days => n))) q), '[]'::jsonb);
end $$;

-- ---------- 6. savings box ----------
create or replace function public.gullak() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare s uuid := public._need('gullak');
begin
  return (select jsonb_build_object('id', g.id, 'name', g.name, 'goal_paise', g.goal_paise, 'target_on', g.target_on, 'today', public._today(),
      'saved_paise', coalesce((select sum(m.amount_paise) from public.gullak_moves m where m.gullak_id = g.id), 0),
      'today_paise', coalesce((select sum(m.amount_paise) from public.gullak_moves m where m.gullak_id = g.id and m.created_at >= (public._today()::timestamp at time zone 'Asia/Kolkata')), 0),
      'moves', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'amount_paise', x.amount_paise, 'at', x.created_at) order by x.created_at desc) from (select * from public.gullak_moves m where m.gullak_id = g.id order by m.created_at desc limit 20) x), '[]'::jsonb))
    from public.gullaks g where g.store_id = s and not g.done);
end $$;
create or replace function public.gullak_set(p_name text, p_goal_paise bigint, p_target date) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare s uuid := public._need('gullak');
begin
  if p_target <= public._today() then raise exception 'bad_date'; end if;
  insert into public.gullaks (store_id, name, goal_paise, target_on) values (s, trim(p_name), p_goal_paise, p_target)
  on conflict (store_id) where not done do update set name = excluded.name, goal_paise = excluded.goal_paise, target_on = excluded.target_on;
  return public.gullak();
end $$;
create or replace function public.gullak_put(p_paise bigint) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare s uuid := public._need('gullak'); g uuid;
begin
  select id into g from public.gullaks where store_id = s and not done for update;
  if g is null then raise exception 'not_found'; end if;
  if coalesce((select sum(amount_paise) from public.gullak_moves where gullak_id = g), 0) + p_paise < 0 then raise exception 'not_enough'; end if;
  insert into public.gullak_moves (gullak_id, store_id, amount_paise) values (g, s, p_paise);
  return public.gullak();
end $$;
create or replace function public.gullak_finish() returns void language plpgsql volatile security definer set search_path = '' as $$
declare s uuid := public._need('gullak'); begin update public.gullaks set done = true where store_id = s and not done; end $$;

-- ---------- 7. rate went up ----------
-- Suggested selling price keeps the same share of profit, rounded up to a whole rupee.
create or replace function public.rate_alerts_open() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare s uuid := public._need('rate_alert');
begin
  return coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'name', i.name, 'name_hi', i.name_hi, 'unit', i.unit, 'loose', i.loose, 'old_paise', r.old_paise, 'new_paise', r.new_paise, 'at', r.created_at,
      'price', coalesce(i.price, i.learned_price), 'suggest', ceil(round(coalesce(i.price, i.learned_price) * r.new_paise / r.old_paise, 2))) order by r.created_at desc)
    from public.rate_alerts r join public.items i on i.id = r.item_id where r.store_id = s and r.status = 'open'), '[]'::jsonb);
end $$;
create or replace function public.rate_alert_close(p_id uuid, p_price numeric default null) returns void language plpgsql volatile security definer set search_path = '' as $$
declare s uuid := public._need('rate_alert'); it uuid;
begin
  if p_price is not null and (p_price <= 0 or p_price > 1000000) then raise exception 'bad_price'; end if;
  update public.rate_alerts set status = case when p_price is null then 'ignored' else 'done' end where id = p_id and store_id = s and status = 'open' returning item_id into it;
  if it is null then raise exception 'not_found'; end if;
  if p_price is not null then update public.items set price = p_price where id = it and store_id = s; end if;
end $$;

-- ---------- 8. asked for, but not in the shop ----------
create or replace function public.asked_add(p jsonb) returns int language plpgsql volatile security definer set search_path = '' as $$
declare s uuid := public._need('asked_list'); n int;
begin
  insert into public.asked_items (store_id, item_id, name)
  select s, (select i.id from public.items i where i.id = nullif(x->>'item_id', '')::uuid and i.store_id = s), left(trim(x->>'name'), 80) from jsonb_array_elements(p) x where trim(coalesce(x->>'name', '')) <> '' limit 20;
  get diagnostics n = row_count; return n;
end $$;
create or replace function public.asked_list() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare s uuid := public._need('asked_list');
begin
  return coalesce((select jsonb_agg(to_jsonb(q) order by q.n desc, q.last_at desc) from (
    select min(a.name) name, max(i.name_hi) name_hi, count(*)::int n, count(*) filter (where a.created_at > now() - interval '7 days')::int week, max(a.created_at) last_at
    from public.asked_items a left join public.items i on i.id = a.item_id where a.store_id = s and not a.done and a.created_at > now() - interval '30 days' group by lower(a.name)) q), '[]'::jsonb);
end $$;
create or replace function public.asked_done(p_name text) returns void language plpgsql volatile security definer set search_path = '' as $$
declare s uuid := public._need('asked_list'); begin update public.asked_items set done = true where store_id = s and lower(name) = lower(trim(p_name)) and not done; end $$;

-- ---------- what needs attention now (the badges on Home) ----------
create or replace function public.tools_today() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare s uuid := public._store(); f text[]; dead jsonb;
begin
  select p.features into f from public.plans p where p.id = public.effective_plan(s)->>'plan';
  if not ('day_close' = any (f)) then return '{}'::jsonb; end if;
  dead := public.dead_stock(30);
  return jsonb_build_object(
    'rates', (select count(*) from public.rate_alerts r where r.store_id = s and r.status = 'open'),
    'asked', (select count(distinct lower(a.name)) from public.asked_items a where a.store_id = s and not a.done and a.created_at > now() - interval '7 days'),
    'damage', (select count(*) from public.damage_items d where d.store_id = s and d.status = 'open'),
    'dead', jsonb_array_length(dead), 'dead_rs', coalesce((select sum((x->>'stuck')::numeric) from jsonb_array_elements(dead) x), 0),
    'closed', exists (select 1 from public.day_closes c where c.store_id = s and c.day = public._today()));
end $$;

-- ---------- how long a customer has owed: from the first entry after the khata was last clear ----------
create or replace function public._owe_since(p_store uuid) returns table (customer_id uuid, since timestamptz) language sql stable security definer set search_path = '' as $$
  with r as (select u.customer_id cid, u.created_at, u.id, sum(u.amount) over (partition by u.customer_id order by u.created_at, u.id) run from public.udhaar_entries u where u.store_id = p_store),
  z as (select r.cid, max(r.created_at) filter (where r.run <= 0) clear_at from r group by r.cid)
  select r.cid, min(r.created_at) from r join z on z.cid = r.cid where z.clear_at is null or r.created_at > z.clear_at group by r.cid
$$;

CREATE OR REPLACE FUNCTION public.shop_bootstrap()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  with s as (select public._store() as id)
  select jsonb_build_object(
    'items', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'catalog_id', i.catalog_id, 'name', i.name, 'name_hi', i.name_hi, 'unit', i.unit, 'loose', i.loose, 'price', i.price,
        'learned_price', i.learned_price, 'stock', i.stock, 'stock_known', i.stock_known, 'hidden_online', i.hidden_online)) from public.items i, s where i.store_id = s.id), '[]'::jsonb),
    'aliases', coalesce((select jsonb_agg(jsonb_build_object('alias', a.alias, 'item_id', a.item_id)) from public.item_aliases a, s where a.store_id = s.id), '[]'::jsonb),
    'customers', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'tag', c.tag, 'phone', c.phone, 'balance', c.balance, 'since', case when c.balance > 0 then w.since end) order by c.last_at desc nulls last)
        from s join public.customer_balances c on c.store_id = s.id left join public._owe_since(s.id) w on w.customer_id = c.id), '[]'::jsonb),
    'last_prices', coalesce((select jsonb_agg(jsonb_build_object('item_id', x.item_id, 'price', x.price)) from (
        select distinct on (l.item_id) l.item_id, l.price from public.bill_lines l join public.bills b on b.id = l.bill_id, s
        where l.store_id = s.id and b.status = 'saved' and l.item_id is not null order by l.item_id, b.created_at desc) x), '[]'::jsonb),
    'flavour', coalesce((select jsonb_agg(jsonb_build_object('family', f.family, 'match_id', f.match_id, 'n', f.n)) from public.flavour_sales f, s where f.store_id = s.id), '[]'::jsonb),
    'top', coalesce((select jsonb_agg(jsonb_build_object('item_id', t.item_id, 'n', t.n) order by t.n desc) from (
        select l.item_id, count(distinct l.bill_id) n from public.bill_lines l join public.bills b on b.id = l.bill_id, s
        where l.store_id = s.id and b.status = 'saved' and l.item_id is not null and b.created_at > now() - interval '90 days'
        group by l.item_id order by n desc limit 40) t), '[]'::jsonb)
  )
$function$;

do $$ declare f text; begin
  foreach f in array array['public._last_supplier(uuid,text)','public._owe_since(uuid)'] loop
    execute 'revoke all on function ' || f || ' from public, anon, authenticated';
  end loop;
  foreach f in array array['public.save_receipt(jsonb)','public.shop_bootstrap()','public.day_close_info()','public.day_close(jsonb)','public.order_list()','public.supplier_phone(uuid,text)','public.month_khata(date)',
    'public.damage_add(jsonb)','public.damage_list()','public.damage_set(uuid[],text)','public.dead_stock(int)','public.gullak()','public.gullak_set(text,bigint,date)','public.gullak_put(bigint)','public.gullak_finish()',
    'public.rate_alerts_open()','public.rate_alert_close(uuid,numeric)','public.asked_add(jsonb)','public.asked_list()','public.asked_done(text)','public.tools_today()'] loop
    execute 'revoke all on function ' || f || ' from public, anon';
    execute 'grant execute on function ' || f || ' to authenticated';
  end loop;
end $$;
