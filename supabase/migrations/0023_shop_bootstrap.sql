-- 0023: one round trip for the billing screen's shop data (applied live 30 Nov 2026). Replaces 6 requests incl. a large bill_lines read.
create or replace function public.shop_bootstrap() returns jsonb language sql stable security definer set search_path = '' as $$
  with s as (select public._store() as id)
  select jsonb_build_object(
    'items', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'catalog_id', i.catalog_id, 'name', i.name, 'name_hi', i.name_hi, 'unit', i.unit, 'loose', i.loose, 'price', i.price,
        'learned_price', i.learned_price, 'stock', i.stock, 'stock_known', i.stock_known, 'hidden_online', i.hidden_online)) from public.items i, s where i.store_id = s.id), '[]'::jsonb),
    'aliases', coalesce((select jsonb_agg(jsonb_build_object('alias', a.alias, 'item_id', a.item_id)) from public.item_aliases a, s where a.store_id = s.id), '[]'::jsonb),
    'customers', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'tag', c.tag, 'phone', c.phone, 'balance', c.balance) order by c.last_at desc nulls last)
        from public.customer_balances c, s where c.store_id = s.id), '[]'::jsonb),
    'last_prices', coalesce((select jsonb_agg(jsonb_build_object('item_id', x.item_id, 'price', x.price)) from (
        select distinct on (l.item_id) l.item_id, l.price from public.bill_lines l join public.bills b on b.id = l.bill_id, s
        where l.store_id = s.id and b.status = 'saved' and l.item_id is not null order by l.item_id, b.created_at desc) x), '[]'::jsonb),
    'flavour', coalesce((select jsonb_agg(jsonb_build_object('family', f.family, 'match_id', f.match_id, 'n', f.n)) from public.flavour_sales f, s where f.store_id = s.id), '[]'::jsonb)
  )
$$;
revoke all on function public.shop_bootstrap() from public, anon;
grant execute on function public.shop_bootstrap() to authenticated;
