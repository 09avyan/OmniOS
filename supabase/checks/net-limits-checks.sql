-- Checks for migration 0065 (one connection cannot flood a shop). Run as the database owner; everything is taken back at the end.
-- Result: an error whose text lists PASS or FAIL per line.
do $$
declare rep text := ''; slug text; it uuid; n int := 0; e text := ''; i int; l jsonb;
begin
  select s.public_slug, x.id into slug, it from public.stores s join public.items x on x.store_id = s.id where s.code = 'TEST' and x.price > 0 and not x.hidden_online limit 1;
  l := jsonb_build_array(jsonb_build_object('item_id', it, 'qty', 1));
  perform set_config('request.headers', '{"cf-connecting-ip":"203.0.113.7"}', true);
  for i in 1..12 loop
    begin perform public.place_order(slug, 'Check', '90000008' || (10 + i), l); n := n + 1; exception when others then e := sqlerrm; end;
  end loop;
  rep := rep || case when n = 10 and e = 'too_many' then 'PASS' else 'FAIL ' || n || e end || ' the 11th order in an hour from one connection is refused' || E'\n';
  perform set_config('request.headers', '{"cf-connecting-ip":"203.0.113.8"}', true);
  begin perform public.place_order(slug, 'Check', '9000000850', l); rep := rep || 'PASS'; exception when others then rep := rep || 'FAIL ' || sqlerrm; end;
  rep := rep || ' another customer can still order' || E'\n';
  e := ''; begin perform public.place_order(slug, 'Check', '+91 12345', l); exception when others then e := sqlerrm; end;
  rep := rep || case when e = 'need_name_phone' then 'PASS' else 'FAIL ' || e end || ' a made-up number is refused' || E'\n';
  perform set_config('request.headers', '{"cf-connecting-ip":"2001:db8:1:2:aaaa::1"}', true);
  for i in 1..10 loop perform public._net_ok('x', 10, interval '1 hour'); end loop;
  perform set_config('request.headers', '{"cf-connecting-ip":"2001:db8:1:2:bbbb::9"}', true);
  rep := rep || case when not public._net_ok('x', 10, interval '1 hour') then 'PASS' else 'FAIL' end || ' the same home on IPv6 counts as one' || E'\n';
  n := 0; for i in 1..25 loop perform public.page_error(jsonb_build_object('msg', 'netcheck', 'slug', slug)); end loop;
  select count(*) into n from public.usage_events where kind = 'error' and meta->>'msg' = 'netcheck';
  rep := rep || case when n = 20 then 'PASS' else 'FAIL ' || n end || ' error reports stop at 20 an hour' || E'\n';
  e := ''; begin update public.items set price = -1 where id = it; exception when others then e := sqlerrm; end;
  rep := rep || case when e like '%items_price_not_negative%' then 'PASS' else 'FAIL ' || e end || ' a price below zero is refused' || E'\n';
  raise exception '%', E'\n' || rep;
end $$;
