-- 0054: the customers' shop page (owner approved the pictures on 24 Dec 2026).
-- An order carries what to do when something is finished; the page shows hours, the shop's phone (its own switch) and what this shop sells most. Safe to re-run.
alter table public.orders add column if not exists if_out text;
do $$ begin
  alter table public.orders add constraint orders_if_out_chk check (if_out in ('call','similar','skip'));
exception when duplicate_object then null; end $$;
alter table public.stores add column if not exists show_phone boolean not null default true;
grant update (show_phone) on public.stores to authenticated;

create or replace function public.store_public(p_slug text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', s.name, 'area', s.area, 'online_on', s.online_on, 'logo', s.logo_path,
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

-- one more argument with a default: phones that still hold the older page keep working. The older form has to go, or a call with 4 arguments fits both.
drop function if exists public.place_order(text, text, text, jsonb);
create or replace function public.place_order(p_slug text, p_name text, p_phone text, p_lines jsonb, p_if_out text default null) returns text
language plpgsql security definer set search_path = '' as $$
declare s record; o uuid; tok text; l jsonb; it record; ph text := regexp_replace(coalesce(p_phone,''), '\D', '', 'g'); n int := 0;
begin
  select * into s from public.stores where public_slug = lower(p_slug) and status = 'active';
  if s is null then raise exception 'no_store'; end if;
  if not s.online_on then raise exception 'closed'; end if;
  if length(ph) < 10 or nullif(trim(p_name),'') is null then raise exception 'need_name_phone'; end if;
  if (select count(*) from public.orders where store_id = s.id and phone = ph and status in ('new','accepted','packing','ready')) >= 3 then raise exception 'too_many'; end if;
  insert into public.orders (store_id, customer_name, phone, if_out) values (s.id, left(trim(p_name), 60), ph, case when p_if_out in ('call','similar','skip') then p_if_out end) returning id, token into o, tok;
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
revoke all on function public.place_order(text, text, text, jsonb, text) from public;
grant execute on function public.place_order(text, text, text, jsonb, text) to anon, authenticated;

drop function if exists public.customer_edit_order(text, jsonb, boolean);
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
  update public.orders set updated_at = now(), if_out = case when p_if_out in ('call','similar','skip') then p_if_out else if_out end where id = o.id;
end $$;
revoke all on function public.customer_edit_order(text, jsonb, boolean, text) from public;
grant execute on function public.customer_edit_order(text, jsonb, boolean, text) to anon, authenticated;

create or replace function public.order_status(p_token text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('store', s.name, 'slug', s.public_slug, 'phone', s.phone, 'area', s.area, 'logo', s.logo_path, 'status', o.status, 'reason', o.reason, 'name', o.customer_name, 'at', o.created_at,
    'ready_by', o.ready_by, 'reply_by', o.reply_by, 'if_out', o.if_out, 'close_at', to_char(s.close_at, 'HH24:MI'),
    'bill', b.share_token,
    'lines', (select jsonb_agg(jsonb_build_object('item_id', l.item_id, 'name', l.name, 'catalog_id', i.catalog_id, 'name_hi', i.name_hi, 'unit', l.unit, 'qty', l.qty, 'price', l.price, 'available', l.available) order by l.name)
              from public.order_lines l left join public.items i on i.id = l.item_id where l.order_id = o.id))
  from public.orders o join public.stores s on s.id = o.store_id left join public.bills b on b.id = o.bill_id
  where o.token = p_token and length(p_token) >= 10
$$;
