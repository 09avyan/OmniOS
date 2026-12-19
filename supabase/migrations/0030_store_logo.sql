-- Shop logo: the owner uploads it from "Meri online dukaan"; the customer store and order pages show it.
-- File lives in the public `logos` bucket at <store_id>/logo.webp (logo.png where the phone cannot make webp); stores.logo_path keeps that path plus a ?v= stamp so phones fetch the new one.
alter table public.stores add column if not exists logo_path text;
alter table public.stores drop constraint if exists stores_logo_path_ok;
alter table public.stores add constraint stores_logo_path_ok check (logo_path is null or logo_path ~ '^[0-9a-f-]{36}/logo\.(webp|png)(\?v=[0-9]{1,15})?$');
grant update (logo_path) on public.stores to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('logos', 'logos', true, 524288, array['image/webp','image/png'])
on conflict (id) do update set public = true, file_size_limit = 524288, allowed_mime_types = array['image/webp','image/png'];

-- an owner may write only inside their own shop's folder (reading is public through the bucket URL)
drop policy if exists logos_own_select on storage.objects;
drop policy if exists logos_own_insert on storage.objects;
drop policy if exists logos_own_update on storage.objects;
drop policy if exists logos_own_delete on storage.objects;
create policy logos_own_select on storage.objects for select to authenticated using (bucket_id = 'logos' and (storage.foldername(name))[1] = public.my_store_id()::text);
create policy logos_own_insert on storage.objects for insert to authenticated with check (bucket_id = 'logos' and (storage.foldername(name))[1] = public.my_store_id()::text);
create policy logos_own_update on storage.objects for update to authenticated using (bucket_id = 'logos' and (storage.foldername(name))[1] = public.my_store_id()::text) with check (bucket_id = 'logos' and (storage.foldername(name))[1] = public.my_store_id()::text);
create policy logos_own_delete on storage.objects for delete to authenticated using (bucket_id = 'logos' and (storage.foldername(name))[1] = public.my_store_id()::text);

CREATE OR REPLACE FUNCTION public.store_public(p_slug text)
 RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
  select jsonb_build_object('name', s.name, 'area', s.area, 'online_on', s.online_on, 'logo', s.logo_path,
    'items', (select coalesce(jsonb_agg(jsonb_build_object('id', i.id, 'name', i.name, 'name_hi', i.name_hi, 'catalog_id', i.catalog_id, 'unit', i.unit,
       'price', coalesce(i.price, i.learned_price), 'in_stock', (not i.stock_known) or i.stock > 0) order by i.name), '[]')
       from public.items i where i.store_id = s.id and not i.hidden_online and coalesce(i.price, i.learned_price) is not null))
  from public.stores s where s.public_slug = lower(p_slug) and s.status = 'active'
$function$;

CREATE OR REPLACE FUNCTION public.order_status(p_token text)
 RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
  select jsonb_build_object('store', s.name, 'slug', s.public_slug, 'phone', s.phone, 'area', s.area, 'logo', s.logo_path, 'status', o.status, 'reason', o.reason, 'name', o.customer_name, 'at', o.created_at,
    'bill', b.share_token,
    'lines', (select jsonb_agg(jsonb_build_object('item_id', l.item_id, 'name', l.name, 'catalog_id', i.catalog_id, 'name_hi', i.name_hi, 'unit', l.unit, 'qty', l.qty, 'price', l.price, 'available', l.available) order by l.name)
              from public.order_lines l left join public.items i on i.id = l.item_id where l.order_id = o.id))
  from public.orders o join public.stores s on s.id = o.store_id left join public.bills b on b.id = o.bill_id
  where o.token = p_token and length(p_token) >= 10
$function$;
