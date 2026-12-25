-- Speed only: the start call read an item's whole sales history to find its last price, one item at a time (31 of 35 ms). Now one pass over the few items that have no price. Safe to run twice.
create or replace function public.shop_bootstrap() returns jsonb language sql stable security definer set search_path to '' as $function$
  with s as materialized (select public._store() as id)
  select jsonb_build_object(
    'items', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'catalog_id', i.catalog_id, 'name', i.name, 'name_hi', i.name_hi, 'unit', i.unit, 'loose', i.loose, 'price', i.price,
        'learned_price', i.learned_price, 'stock', i.stock, 'stock_known', i.stock_known, 'hidden_online', i.hidden_online)) from public.items i, s where i.store_id = s.id), '[]'::jsonb),
    'aliases', coalesce((select jsonb_agg(jsonb_build_object('alias', a.alias, 'item_id', a.item_id)) from public.item_aliases a, s where a.store_id = s.id), '[]'::jsonb),
    'customers', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'tag', c.tag, 'phone', c.phone, 'balance', c.balance, 'since', case when c.balance > 0 then w.since end) order by c.last_at desc nulls last)
        from s join public.customer_balances c on c.store_id = s.id left join public._owe_since(s.id) w on w.customer_id = c.id), '[]'::jsonb),
    'last_prices', coalesce((select jsonb_agg(jsonb_build_object('item_id', x.item_id, 'price', x.price)) from (
        select distinct on (l.item_id) l.item_id, l.price from s join public.items i on i.store_id = s.id and i.price is null and i.learned_price is null
          join public.bill_lines l on l.item_id = i.id join public.bills b on b.id = l.bill_id and b.status = 'saved' order by l.item_id, b.created_at desc) x), '[]'::jsonb),
    'flavour', coalesce((select jsonb_agg(jsonb_build_object('family', f.family, 'match_id', f.match_id, 'n', f.n)) from public.flavour_sales f, s where f.store_id = s.id), '[]'::jsonb),
    'top', coalesce((select jsonb_agg(jsonb_build_object('item_id', t.item_id, 'n', t.n) order by t.n desc) from (
        select l.item_id, count(distinct l.bill_id) n from public.bill_lines l join public.bills b on b.id = l.bill_id, s
        where b.store_id = s.id and b.status = 'saved' and l.item_id is not null and b.created_at > now() - interval '90 days'
        group by l.item_id order by n desc limit 40) t), '[]'::jsonb)
  )
$function$;
