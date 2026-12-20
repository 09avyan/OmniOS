-- Admin side of sponsored items (0036). Service role only, called through the admin edge function. Every write is audited.
-- No customer phone numbers anywhere: reports count views/adds by hashed device and orders by count.

create or replace function public.admin_sponsor_list() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'brands', (select coalesce(jsonb_agg(to_jsonb(b) order by b.name), '[]') from public.sponsor_brands b),
    'campaigns', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', c.id, 'brand_id', c.brand_id, 'brand', b.name, 'name', c.name, 'status', c.status, 'starts_on', c.starts_on, 'ends_on', c.ends_on,
        'target', c.target, 'priority', c.priority, 'price_paise', c.price_paise, 'note', c.note,
        'items', (select coalesce(jsonb_agg(jsonb_build_object('catalog_id', ci.catalog_id, 'offer', ci.offer)), '[]') from public.sponsor_campaign_items ci where ci.campaign_id = c.id),
        'views', (select count(*) from public.sponsor_events e where e.campaign_id = c.id and e.kind = 'view'),
        'adds', (select count(*) from public.sponsor_events e where e.campaign_id = c.id and e.kind = 'add'),
        'orders', (select count(distinct e.order_id) from public.sponsor_events e where e.campaign_id = c.id and e.kind = 'order'),
        'paid_paise', (select coalesce(sum(p.amount_paise), 0) from public.payments p where p.campaign_id = c.id and not p.voided)
      ) order by (c.status = 'live') desc, c.starts_on desc), '[]')
      from public.sponsor_campaigns c join public.sponsor_brands b on b.id = c.brand_id),
    'optouts', (select coalesce(jsonb_agg(jsonb_build_object('store_id', o.store_id, 'code', s.code, 'name', s.name, 'by', o.by, 'at', o.at)), '[]')
      from public.sponsor_store_optouts o join public.stores s on s.id = o.store_id))
$$;

create or replace function public.admin_sponsor_brand(p_who text, p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare b public.sponsor_brands; a public.sponsor_brands;
begin
  if nullif(p->>'id', '') is null then
    insert into public.sponsor_brands (name, contact, note) values (trim(p->>'name'), nullif(p->>'contact', ''), nullif(p->>'note', '')) returning * into a;
  else
    select * into b from public.sponsor_brands where id = (p->>'id')::uuid for update;
    if b.id is null then raise exception 'brand not found'; end if;
    update public.sponsor_brands set name = trim(coalesce(p->>'name', name)), contact = nullif(p->>'contact', ''), note = nullif(p->>'note', '')
      where id = b.id returning * into a;
  end if;
  perform public._audit(p_who, 'sponsor_brand', 'sponsor_brand', a.id::text, to_jsonb(b), to_jsonb(a));
  return to_jsonb(a);
end $$;

-- Create or edit a campaign with its items in one go. p.items = [{catalog_id, offer}] (max 20).
create or replace function public.admin_sponsor_campaign(p_who text, p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare b public.sponsor_campaigns; a public.sponsor_campaigns; t jsonb := coalesce(p->'target', '{"all":true}');
begin
  if jsonb_typeof(t) <> 'object' or not (t ? 'all' or t ? 'cities' or t ? 'pincodes' or t ? 'stores') then raise exception 'pick where it shows'; end if;
  if jsonb_array_length(coalesce(p->'items', '[]')) not between 1 and 20 then raise exception 'pick 1 to 20 items'; end if;
  if nullif(p->>'id', '') is null then
    insert into public.sponsor_campaigns (brand_id, name, starts_on, ends_on, target, priority, price_paise, note)
    values ((p->>'brand_id')::uuid, trim(p->>'name'), (p->>'starts_on')::date, (p->>'ends_on')::date, t,
      coalesce((p->>'priority')::int, 0), coalesce((p->>'price_paise')::int, 0), nullif(p->>'note', '')) returning * into a;
  else
    select * into b from public.sponsor_campaigns where id = (p->>'id')::uuid for update;
    if b.id is null then raise exception 'campaign not found'; end if;
    if b.status = 'ended' then raise exception 'an ended campaign cannot be changed'; end if;
    update public.sponsor_campaigns set brand_id = (p->>'brand_id')::uuid, name = trim(p->>'name'), starts_on = (p->>'starts_on')::date,
      ends_on = (p->>'ends_on')::date, target = t, priority = coalesce((p->>'priority')::int, 0), price_paise = coalesce((p->>'price_paise')::int, 0),
      note = nullif(p->>'note', '') where id = b.id returning * into a;
    delete from public.sponsor_campaign_items where campaign_id = a.id;
  end if;
  insert into public.sponsor_campaign_items (campaign_id, catalog_id, offer)
  select a.id, x->>'catalog_id', nullif(left(trim(coalesce(x->>'offer', '')), 40), '')
  from jsonb_array_elements(p->'items') x where nullif(x->>'catalog_id', '') is not null
  on conflict do nothing;
  perform public._audit(p_who, 'sponsor_campaign', 'campaign', a.id::text, to_jsonb(b), to_jsonb(a) || jsonb_build_object('items', p->'items'));
  return to_jsonb(a);
end $$;

create or replace function public.admin_sponsor_status(p_who text, p_id uuid, p_status text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare b public.sponsor_campaigns; a public.sponsor_campaigns;
begin
  if p_status not in ('live','paused','ended') then raise exception 'status: live, paused or ended'; end if;
  select * into b from public.sponsor_campaigns where id = p_id for update;
  if b.id is null then raise exception 'campaign not found'; end if;
  if b.status = 'ended' then raise exception 'already ended'; end if;
  update public.sponsor_campaigns set status = p_status where id = p_id returning * into a;
  perform public._audit(p_who, 'sponsor_status', 'campaign', p_id::text, to_jsonb(b), to_jsonb(a));
  return to_jsonb(a);
end $$;

-- Which shops a target + items would reach (for the create form's live preview).
create or replace function public.admin_sponsor_preview(p jsonb) returns jsonb language sql stable security definer set search_path = '' as $$
  with cat as (select x->>'catalog_id' id from jsonb_array_elements(coalesce(p->'items', '[]')) x)
  select coalesce(jsonb_agg(jsonb_build_object('store_id', s.id, 'code', s.code, 'name', s.name, 'city', s.city, 'pincode', s.pincode,
      'stocked', (select count(*) from public.items i where i.store_id = s.id and i.catalog_id in (select id from cat) and not i.hidden_online
                    and coalesce(i.price, i.learned_price) is not null and ((not i.stock_known) or i.stock > 0)),
      'opted_out', exists (select 1 from public.sponsor_store_optouts o where o.store_id = s.id),
      'online_on', s.online_on) order by s.name), '[]')
  from public.stores s
  where s.status = 'active' and public._sponsor_targets(coalesce(p->'target', '{"all":true}'), s)
$$;

-- Campaign report: per shop and per day. Used for the brand report and the CSV.
create or replace function public.admin_sponsor_report(p_id uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'by_store', (select coalesce(jsonb_agg(r order by r->>'name'), '[]') from (
      select jsonb_build_object('code', s.code, 'name', s.name, 'city', s.city, 'pincode', s.pincode,
        'views', count(*) filter (where e.kind = 'view'), 'adds', count(*) filter (where e.kind = 'add'),
        'orders', count(distinct e.order_id) filter (where e.kind = 'order'), 'qty', coalesce(sum(e.qty) filter (where e.kind = 'order'), 0)) r
      from public.sponsor_events e join public.stores s on s.id = e.store_id where e.campaign_id = p_id group by s.id) t),
    'by_day', (select coalesce(jsonb_agg(r order by r->>'day'), '[]') from (
      select jsonb_build_object('day', e.day, 'views', count(*) filter (where e.kind = 'view'), 'adds', count(*) filter (where e.kind = 'add'),
        'orders', count(distinct e.order_id) filter (where e.kind = 'order')) r
      from public.sponsor_events e where e.campaign_id = p_id group by e.day) t))
$$;

-- Admin switch-off for one shop (on = true removes any switch-off).
create or replace function public.admin_sponsor_optout(p_who text, p_store uuid, p_on boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_on then delete from public.sponsor_store_optouts where store_id = p_store;
  else insert into public.sponsor_store_optouts (store_id, by) values (p_store, 'admin') on conflict (store_id) do update set by = 'admin', at = now();
  end if;
  perform public._audit(p_who, 'sponsor_optout', 'store', p_store::text, null, jsonb_build_object('on', p_on));
  return jsonb_build_object('store_id', p_store, 'on', p_on);
end $$;

do $$ declare f text; begin
  foreach f in array array['public.admin_sponsor_list()','public.admin_sponsor_brand(text,jsonb)','public.admin_sponsor_campaign(text,jsonb)',
    'public.admin_sponsor_status(text,uuid,text)','public.admin_sponsor_preview(jsonb)','public.admin_sponsor_report(uuid)',
    'public.admin_sponsor_optout(text,uuid,boolean)'] loop
    execute 'revoke all on function ' || f || ' from public, anon, authenticated';
    execute 'grant execute on function ' || f || ' to service_role';
  end loop;
end $$;
