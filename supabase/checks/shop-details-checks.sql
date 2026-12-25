-- shop-details-checks.sql: checks for migration 0064 (shop details, day off, usual items).
-- Safe on the live database: runs as the TEST shop inside a block that always ends with an error, so ALL of it is rolled back.
do $$
declare rep text := ''; sid uuid := '3c5ff93b-d15b-4579-9c34-ce78dbc23ed0'; a uuid; b uuid; t text[] := '{}'; k text; j jsonb; e text; q int; ok boolean;
  sat timestamptz := '2026-12-26 10:00+05:30'; -- a Saturday
begin
  perform set_config('request.jwt.claims', json_build_object('sub', (select user_id from public.store_users where store_id = sid limit 1), 'role', 'authenticated')::text, true);
  ok := public._opens_day('08:00', '21:00', null, null, sat) = sat and public._opens_day('08:00', '21:00', 6::smallint, null, sat) = '2026-12-27 08:00+05:30' and public._opens_day('08:00', '21:00', 0::smallint, '2026-12-26', sat) = '2026-12-28 08:00+05:30';
  rep := rep || case when ok then 'PASS' else 'FAIL' end || ' 1 day off, and closed today before a day off' || chr(10);
  ok := public._opens_day('18:00', '02:00', 6::smallint, null, '2026-12-26 01:00+05:30') = '2026-12-26 01:00+05:30' and public._opens_day('18:00', '02:00', 6::smallint, null, '2026-12-27 01:00+05:30') = '2026-12-27 18:00+05:30' and public._opens_day('00:00', '00:00', 6::smallint, null, sat) = '2026-12-27 00:00+05:30';
  rep := rep || case when ok then 'PASS' else 'FAIL' end || ' 2 past midnight belongs to the day before; open all day' || chr(10);
  j := public.shop_details_set('{"name":"Zz Dukaan","phone":"+91 98765 43210","address":"14, Zz Gali","notice":"Zz","weekly_off":3,"closed_today":true}');
  ok := j->>'phone' = '9876543210' and j->>'name' = 'Zz Dukaan' and (j->>'closed_today')::boolean and j->>'opens' is not null and j->>'open_at' = '08:00';
  rep := rep || case when ok then 'PASS' else 'FAIL ' || j::text end || ' 3 saved, and what was not sent stays' || chr(10);
  j := public.store_public('test-dukaan');
  rep := rep || case when j->>'address' = '14, Zz Gali' and j->>'notice' = 'Zz' and j->>'name' = 'Zz Dukaan' and (j->>'weekly_off')::int = 3 then 'PASS' else 'FAIL' end || ' 4 the customer page has it' || chr(10);
  begin perform public.shop_details_set('{"phone":"12345"}'); e := 'taken'; exception when others then e := sqlerrm; end;
  begin perform public.shop_details_set('{"name":" x "}'); e := e || ' taken'; exception when others then e := e || ' ' || sqlerrm; end;
  begin perform public.shop_details_set('{"upi_id":"98765 ybl"}'); e := e || ' taken'; exception when others then e := e || ' ' || sqlerrm; end;
  if public.shop_details_set('{"upi_id":"98765@ybl"}')->>'upi_id' <> '98765@ybl' then e := e || ' upi'; end if;
  rep := rep || case when e = 'bad_phone bad_name bad_upi' then 'PASS' else 'FAIL ' || e end || ' 5 a wrong number, an empty name or a wrong UPI ID is refused' || chr(10);
  insert into public.items (store_id, name, unit, price) values (sid, 'Zz usual a', 'pc', 10) returning id into a;
  insert into public.items (store_id, name, unit, price) values (sid, 'Zz usual b', 'pc', 12) returning id into b;
  foreach q in array array[2, 5, 2] loop
    k := public.place_order('test-dukaan', 'Zz', '90000009' || (10 + q + cardinality(t)), jsonb_build_array(jsonb_build_object('item_id', a, 'qty', q), jsonb_build_object('item_id', b, 'qty', 1)));
    t := t || k; update public.orders set status = 'done', created_at = now() - make_interval(days => 9 - cardinality(t)) where token = k;
  end loop;
  update public.order_lines set available = false where item_id = b and order_id = (select id from public.orders where token = t[1]);
  t := t || public.place_order('test-dukaan', 'Zz', '9000000999', jsonb_build_array(jsonb_build_object('item_id', b, 'qty', 9)));
  j := public.my_usual('test-dukaan', t);
  ok := (j->>'orders')::int = 3 and j->'items'->0->>'item_id' = a::text and (j->'items'->0->>'qty')::numeric = 2 and (j->'items'->0->>'times')::int = 3 and (j->'items'->1->>'times')::int = 2 and (j->'items'->1->>'qty')::numeric = 1;
  rep := rep || case when ok then 'PASS' else 'FAIL ' || j::text end || ' 6 usual: amount bought most often; not given and not yet accepted do not count' || chr(10);
  rep := rep || case when public.my_usual('test-dukaan', array['zzzzzzzzzzzz'])->'items' = '[]' and public.my_usual('other-shop', t)->'items' = '[]' then 'PASS' else 'FAIL' end || ' 7 no order link, or another shop: nothing' || chr(10);
  perform public.shop_details_set('{"show_phone":false}');
  rep := rep || case when public.order_status(t[1])->>'phone' is null and public.store_public('test-dukaan')->>'phone' is null then 'PASS' else 'FAIL' end || ' 8 a hidden number is hidden on the order page too' || chr(10);
  raise exception E'\n%', rep;
end $$;
