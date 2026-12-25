-- Changes nothing. Every row must say PASS.
select n, case when ok then 'PASS' else 'FAIL' end from (values
  ('finds by name', (select jsonb_array_length(public.shop_find('test dukaan')) >= 1)),
  ('finds by phone', (select jsonb_array_length(public.shop_find((select phone from public.stores where code = 'TEST'))) >= 1)),
  ('board words alone find nothing', (select jsonb_array_length(public.shop_find('kirana store')) = 0)),
  ('an area finds nothing', (select jsonb_array_length(public.shop_find('indore')) = 0)),
  ('empty finds nothing', (select jsonb_array_length(public.shop_find('')) = 0)),
  ('no code, no phone in the answer', (select not (public.shop_find('test dukaan')->0 ?| array['code','phone','id'])))
) v(n, ok);
