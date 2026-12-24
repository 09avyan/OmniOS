-- 0049: first-day setup, profit, expiry dates, barcodes, GST invoice, and app errors for Admin. Only adds. Can be run twice.

-- ---------- buying price at the time of sale (profit) ----------
alter table public.bill_lines add column if not exists cost numeric;
create or replace function public._line_cost() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if new.cost is null and new.item_id is not null then select i.cost into new.cost from public.items i where i.id = new.item_id; end if;
  return new;
end $$;
drop trigger if exists line_cost on public.bill_lines;
create trigger line_cost before insert on public.bill_lines for each row execute function public._line_cost();

-- Profit is only counted on lines whose buying price is known; the rest is reported as "not known", never guessed.
create or replace function public.profit_report(p_from date, p_to date) returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare s uuid := public._store();
begin
  return (with l as (
      select bl.item_id, coalesce(i.name, bl.name) name, i.name_hi, i.catalog_id, bl.unit, bl.qty - bl.returned_qty q, i.price,
        bl.price * (bl.qty - bl.returned_qty) * case when b.subtotal > 0 then 1 - b.discount / b.subtotal else 1 end rs, coalesce(bl.cost, i.cost) c
      from public.bill_lines bl join public.bills b on b.id = bl.bill_id left join public.items i on i.id = bl.item_id
      where b.store_id = s and b.status = 'saved' and bl.qty > bl.returned_qty and b.created_at >= public._ist_from(p_from) and b.created_at < public._ist_to(p_to)),
    g as (select item_id, max(name) name, max(name_hi) name_hi, max(catalog_id) catalog_id, max(unit) unit, max(price) price, sum(q) q, sum(rs) rs, sum(rs - c * q) p, bool_and(c is not null) known, max(c) c from l group by item_id, case when item_id is null then name end)
    select jsonb_build_object('sales', coalesce(round(sum(rs)), 0), 'known', coalesce(round(sum(rs) filter (where c is not null)), 0),
      'profit', coalesce(round(sum(rs - c * q) filter (where c is not null)), 0),
      'top', coalesce((select jsonb_agg(x) from (select name, name_hi, catalog_id, unit, q qty, round(rs) sales, round(p) profit from g where known order by p desc limit 8) x), '[]'::jsonb),
      'loss', coalesce((select jsonb_agg(x) from (select item_id, name, name_hi, catalog_id, unit, q qty, round(p) profit, c cost, price from g where known and p <= 0 order by p limit 8) x), '[]'::jsonb),
      'missing', coalesce((select jsonb_agg(x) from (select item_id, name, name_hi, catalog_id, unit, price, round(rs) sales from g where not known and item_id is not null order by rs desc limit 30) x), '[]'::jsonb),
      'missing_n', (select count(*) from g where not known and item_id is not null)) from l);
end $$;
create or replace function public.set_costs(p jsonb) returns int language plpgsql security definer set search_path to '' as $$
declare s uuid := public._store(); l jsonb; n int := 0; r numeric;
begin
  if not public._may('rates') then raise exception 'staff' using errcode = '42501', hint = 'rates'; end if;
  for l in select * from jsonb_array_elements(coalesce(p, '[]'::jsonb)) loop
    r := round((l->>'cost')::numeric, 2);
    if r is null or r < 0 or r > 1000000 then raise exception 'bad_amount'; end if;
    update public.items set cost = nullif(r, 0) where id = (l->>'item_id')::uuid and store_id = s;
    if found then n := n + 1; end if;
  end loop;
  return n;
end $$;

-- ---------- first-day setup: many items with their prices in one go ----------
create or replace function public.setup_items(p jsonb) returns int language plpgsql security definer set search_path to '' as $$
declare s uuid := public._store(); l jsonb; it uuid; r numeric; n int := 0;
begin
  if not public._may('rates') then raise exception 'staff' using errcode = '42501', hint = 'rates'; end if;
  if jsonb_array_length(coalesce(p, '[]'::jsonb)) > 500 then raise exception 'too_many'; end if;
  for l in select * from jsonb_array_elements(coalesce(p, '[]'::jsonb)) loop
    if nullif(trim(l->>'name'), '') is null then raise exception 'bad_line'; end if;
    it := public._item(s, l - 'said');
    r := round((l->>'price')::numeric, 2);
    if r is not null and r > 0 and r <= 1000000 then update public.items set price = r where id = it; end if;
    n := n + 1;
  end loop;
  insert into public.usage_events (store_id, kind, meta) values (s, 'setup', jsonb_build_object('items', n));
  return n;
end $$;

-- ---------- expiry dates ----------
create table if not exists public.expiries (
  id uuid primary key default gen_random_uuid(), store_id uuid not null references public.stores(id) on delete cascade, item_id uuid not null references public.items(id) on delete cascade,
  expires_on date not null, qty numeric, status text not null default 'open' check (status in ('open','done')), created_at timestamptz not null default now());
create index if not exists expiries_open on public.expiries (store_id, expires_on) where status = 'open';
create index if not exists expiries_item on public.expiries (item_id);
alter table public.expiries enable row level security;
revoke all on public.expiries from public, anon, authenticated;
create or replace function public.expiry_add(p jsonb) returns uuid language plpgsql security definer set search_path to '' as $$
declare s uuid := public._store(); d date := (p->>'on')::date; q numeric := (p->>'qty')::numeric; v uuid;
begin
  if d is null or d < public._today() - 365 or d > public._today() + 3650 then raise exception 'bad_date'; end if;
  if q is not null and (q <= 0 or q > 100000) then raise exception 'bad_qty'; end if;
  insert into public.expiries (store_id, item_id, expires_on, qty) values (s, public._item(s, (p->'item') - 'said'), d, q) returning id into v;
  return v;
end $$;
create or replace function public.expiry_list() returns jsonb language sql stable security definer set search_path to '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', e.id, 'item_id', i.id, 'name', i.name, 'name_hi', i.name_hi, 'catalog_id', i.catalog_id, 'unit', i.unit, 'on', e.expires_on, 'days', e.expires_on - public._today(), 'qty', e.qty) order by e.expires_on, i.name), '[]'::jsonb)
  from public.expiries e join public.items i on i.id = e.item_id where e.store_id = public._store() and e.status = 'open'
$$;
create or replace function public.expiry_done(p_id uuid) returns void language sql security definer set search_path to '' as $$
  update public.expiries set status = 'done' where id = p_id and store_id = public._store()
$$;

-- ---------- barcodes: the shop scans once, says which item it is, and it is known from then on ----------
create table if not exists public.item_codes (
  store_id uuid not null references public.stores(id) on delete cascade, code text not null check (code ~ '^[0-9A-Za-z-]{4,32}$'),
  item_id uuid not null references public.items(id) on delete cascade, created_at timestamptz not null default now(), primary key (store_id, code));
create index if not exists item_codes_code on public.item_codes (code);
create index if not exists item_codes_item on public.item_codes (item_id);
alter table public.item_codes enable row level security;
revoke all on public.item_codes from public, anon, authenticated;
create or replace function public.codes_all() returns jsonb language sql stable security definer set search_path to '' as $$
  select coalesce(jsonb_object_agg(c.code, coalesce(i.catalog_id, 'shop:' || i.id)), '{}'::jsonb) from public.item_codes c join public.items i on i.id = c.item_id where c.store_id = public._store()
$$;
create or replace function public.code_save(p_code text, p_item jsonb) returns uuid language plpgsql security definer set search_path to '' as $$
declare s uuid := public._store(); v uuid;
begin
  v := public._item(s, p_item - 'said');
  insert into public.item_codes (store_id, code, item_id) values (s, trim(p_code), v) on conflict (store_id, code) do update set item_id = excluded.item_id;
  return v;
end $$;
-- a code this shop has not met: the list item other shops chose for it most (list ids only, nothing about the shops)
create or replace function public.code_guess(p_code text) returns text language sql stable security definer set search_path to '' as $$
  select i.catalog_id from public.item_codes c join public.items i on i.id = c.item_id
  where public._store() is not null and c.code = trim(p_code) and i.catalog_id is not null group by 1 order by count(*) desc, 1 limit 1
$$;

-- ---------- GST invoice ----------
alter table public.stores add column if not exists gstin text, add column if not exists gst_name text, add column if not exists gst_addr text, add column if not exists gst_scheme text;
alter table public.items add column if not exists gst numeric, add column if not exists hsn text;
create table if not exists public.gst_invoices (
  id uuid primary key default gen_random_uuid(), store_id uuid not null references public.stores(id) on delete cascade, bill_id uuid not null unique references public.bills(id) on delete cascade,
  fy text not null, no int not null, made_on date not null, doc jsonb not null, created_at timestamptz not null default now(), unique (store_id, fy, no));
alter table public.gst_invoices enable row level security;
revoke all on public.gst_invoices from public, anon, authenticated;
create or replace function public.gst_setup(p_gstin text, p_name text, p_addr text, p_scheme text) returns void language plpgsql security definer set search_path to '' as $$
declare s uuid := public._store(); g text := upper(regexp_replace(coalesce(p_gstin,''), '\s', '', 'g'));
begin
  if g !~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$' then raise exception 'bad_gstin'; end if;
  if nullif(trim(p_name),'') is null or nullif(trim(p_addr),'') is null then raise exception 'bad_name'; end if;
  update public.stores set gstin = g, gst_name = left(trim(p_name), 100), gst_addr = left(trim(p_addr), 200), gst_scheme = case when p_scheme = 'composition' then 'composition' else 'regular' end where id = s;
end $$;
-- what the invoice screen needs: the bill's lines with the rate remembered for each item, and the invoice if it was already made
create or replace function public.gst_bill(p_bill uuid) returns jsonb language sql stable security definer set search_path to '' as $$
  select jsonb_build_object('shop', (select jsonb_build_object('gstin', s.gstin, 'name', coalesce(s.gst_name, s.name), 'addr', s.gst_addr, 'scheme', s.gst_scheme) from public.stores s where s.id = b.store_id),
    'invoice', (select g.doc from public.gst_invoices g where g.bill_id = b.id),
    'lines', (select coalesce(jsonb_agg(jsonb_build_object('id', l.id, 'name', l.name, 'catalog_id', i.catalog_id, 'qty', l.qty - l.returned_qty, 'unit', l.unit, 'gst', i.gst, 'hsn', i.hsn) order by l.id), '[]'::jsonb) from public.bill_lines l left join public.items i on i.id = l.item_id where l.bill_id = b.id and l.qty > l.returned_qty))
  from public.bills b where b.id = p_bill and b.store_id = public._store() and b.status = 'saved'
$$;
-- Prices already include tax (kirana MRP), so tax is taken out of the amount. Numbers run without gaps inside each financial year; an invoice never changes once made.
create or replace function public.gst_make(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $$
declare s uuid := public._store(); b record; st record; old jsonb; l record; r jsonb; rate numeric; gross bigint; tax bigint; rows jsonb := '[]'; d date := public._today(); f text; nn int; tot bigint := 0; ttax bigint := 0; res jsonb; buyer jsonb := coalesce(p->'buyer', '{}'); bg text; k numeric;
begin
  select * into st from public.stores where id = s for update; -- one at a time, so two phones cannot take the same number
  select * into b from public.bills where id = (p->>'bill_id')::uuid and store_id = s and status = 'saved';
  if b.id is null then raise exception 'not_found'; end if;
  select doc into old from public.gst_invoices where bill_id = b.id; if old is not null then return old; end if;
  if st.gstin is null then raise exception 'no_gstin'; end if;
  bg := upper(regexp_replace(coalesce(buyer->>'gstin',''), '\s', '', 'g'));
  if bg <> '' and bg !~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$' then raise exception 'bad_gstin'; end if;
  k := case when b.subtotal > 0 then 1 - b.discount / b.subtotal else 1 end;
  for l in select bl.*, i.id iid from public.bill_lines bl left join public.items i on i.id = bl.item_id where bl.bill_id = b.id and bl.qty > bl.returned_qty order by bl.id loop
    select x into r from jsonb_array_elements(coalesce(p->'lines','[]')) x where x->>'id' = l.id::text;
    rate := (r->>'gst')::numeric;
    if st.gst_scheme <> 'composition' and (rate is null or rate not in (0, 0.25, 3, 5, 12, 18, 28, 40)) then raise exception 'bad_rate'; end if;
    if st.gst_scheme = 'composition' then rate := 0; end if;
    gross := round(l.price * (l.qty - l.returned_qty) * k * 100); tax := gross - round(gross * 100 / (100 + rate));
    if l.iid is not null and r is not null and st.gst_scheme <> 'composition' then update public.items set gst = rate, hsn = coalesce(nullif(left(regexp_replace(coalesce(r->>'hsn',''), '\D', '', 'g'), 8), ''), hsn) where id = l.iid; end if;
    rows := rows || jsonb_build_object('name', l.name, 'hsn', nullif(left(regexp_replace(coalesce(r->>'hsn',''), '\D', '', 'g'), 8), ''), 'qty', l.qty - l.returned_qty, 'unit', l.unit, 'rate', rate, 'taxable', gross - tax, 'cgst', tax / 2, 'sgst', tax - tax / 2, 'total', gross);
    tot := tot + gross; ttax := ttax + tax;
  end loop;
  f := case when extract(month from d) >= 4 then to_char(d, 'YYYY') || '-' || to_char(d + interval '1 year', 'YY') else to_char(d - interval '1 year', 'YYYY') || '-' || to_char(d, 'YY') end;
  select coalesce(max(no), 0) + 1 into nn from public.gst_invoices where store_id = s and fy = f;
  res := jsonb_build_object('no', nn, 'fy', f, 'on', d, 'bill_on', (b.created_at at time zone 'Asia/Kolkata')::date, 'pay', b.pay, 'scheme', st.gst_scheme,
    'shop', jsonb_build_object('name', st.gst_name, 'addr', st.gst_addr, 'gstin', st.gstin, 'phone', st.phone),
    'buyer', jsonb_build_object('name', left(coalesce(buyer->>'name',''), 100), 'addr', left(coalesce(buyer->>'addr',''), 200), 'gstin', nullif(bg, '')), 'lines', rows, 'tax', ttax, 'total', tot);
  insert into public.gst_invoices (store_id, bill_id, fy, no, made_on, doc) values (s, b.id, f, nn, d, res);
  return res;
end $$;

-- ---------- app errors, for Admin ----------
-- Kept with the other usage events (kind 'error'). A customer's page has no login, so it names the shop's link instead. At most 60 a day for each shop.
create or replace function public.page_error(p jsonb) returns void language plpgsql security definer set search_path to '' as $$
declare s uuid := public.my_store_id();
begin
  if s is null and nullif(p->>'slug','') is not null then select id into s from public.stores where public_slug = lower(p->>'slug'); end if;
  if (select count(*) from public.usage_events u where u.kind = 'error' and u.at > now() - interval '1 day' and u.store_id is not distinct from s) >= 60 then return; end if;
  insert into public.usage_events (store_id, kind, meta) values (s, 'error', jsonb_strip_nulls(jsonb_build_object('msg', left(p->>'msg', 300), 'at', left(p->>'at', 600), 'path', left(p->>'path', 80), 'build', left(p->>'build', 40), 'phone', left(p->>'phone', 80))));
end $$;

do $$ declare f text; begin
  foreach f in array array['profit_report(date,date)','set_costs(jsonb)','setup_items(jsonb)','expiry_add(jsonb)','expiry_list()','expiry_done(uuid)','codes_all()','code_save(text,jsonb)','code_guess(text)','gst_setup(text,text,text,text)','gst_bill(uuid)','gst_make(jsonb)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon'; execute 'grant execute on function public.' || f || ' to authenticated';
  end loop;
end $$;
revoke all on function public.page_error(jsonb) from public; grant execute on function public.page_error(jsonb) to anon, authenticated;
revoke all on function public._line_cost() from public, anon, authenticated;
