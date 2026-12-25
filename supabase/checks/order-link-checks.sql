-- order-link-checks.sql: checks for migration 0058 (online orders and the shop).
-- Safe on the live database: runs as the TEST shop inside a block that always ends with an error, so ALL of it is rolled back (no notification leaves either).
do $$
declare rep text := ''; sid uuid := '3c5ff93b-d15b-4579-9c34-ce78dbc23ed0'; a uuid; b uuid; t1 text; t2 text; o uuid; ln uuid; u timestamptz; e text; r record; j jsonb; n int; k text := md5(random()::text);
begin
  perform set_config('request.jwt.claims', json_build_object('sub', (select user_id from public.store_users where store_id = sid limit 1), 'role', 'authenticated')::text, true);
  insert into public.items (store_id, name, unit, price) values (sid, 'Zz link a', 'pc', 10) returning id into a;
  insert into public.items (store_id, name, unit, price) values (sid, 'Zz link b', 'pc', 12) returning id into b;
  j := jsonb_build_array(jsonb_build_object('item_id', a, 'qty', 3));
  t1 := public.place_order('test-dukaan', 'Zz', '9000000001', j, 'similar', k);
  t2 := public.place_order('test-dukaan', 'Zz', '9000000001', j, 'similar', k);
  rep := rep || case when t1 = t2 then 'PASS' else 'FAIL' end || ' 1 same basket twice = one order' || chr(10);
  t2 := public.place_order('test-dukaan', 'Zz', '9000000001', j);
  rep := rep || case when t1 <> t2 then 'PASS' else 'FAIL' end || ' 2 an older page (no key) still orders' || chr(10);
  select id, updated_at into o, u from public.orders where token = t1; select id into ln from public.order_lines where order_id = o;
  insert into public.push_subs (endpoint, store_id) values ('https://fcm.googleapis.com/zz-check', sid);
  update public.orders set pushed_at = now(), reply_by = now() + interval '24 minutes' where id = o;
  perform public._ring_orders(); select rings, pushed_at into r from public.orders where id = o;
  rep := rep || case when r.rings = 1 and r.pushed_at is null then 'PASS' else 'FAIL' end || ' 3 rings again after 5 minutes' || chr(10);
  perform public._ring_orders(); select rings into n from public.orders where id = o;
  rep := rep || case when n = 1 then 'PASS' else 'FAIL' end || ' 4 but not every minute' || chr(10);
  begin perform public.order_accept(o, 30, u - interval '1 second'); e := 'taken'; exception when others then e := sqlerrm; end;
  rep := rep || case when e = 'changed' then 'PASS' else 'FAIL ' || e end || ' 5 a changed order is not accepted' || chr(10);
  perform public.order_accept(o, 30, u); select status, ready_by into r from public.orders where id = o;
  rep := rep || case when r.status = 'accepted' then 'PASS' else 'FAIL' end || ' 6 the order as seen is accepted' || chr(10);
  perform public.order_later(o, 10); select ready_by - r.ready_by = interval '10 minutes' as ok into r from public.orders where id = o;
  rep := rep || case when r.ok then 'PASS' else 'FAIL' end || ' 7 ten minutes more' || chr(10);
  perform public.order_line_set(ln, 2); select qty, asked_qty into r from public.order_lines where id = ln;
  rep := rep || case when r.qty = 2 and r.asked_qty = 3 then 'PASS' else 'FAIL' end || ' 8 two instead of three' || chr(10);
  begin perform public.order_line_set(ln, 4); e := 'taken'; exception when others then e := sqlerrm; end;
  rep := rep || case when e = 'bad_qty' then 'PASS' else 'FAIL ' || e end || ' 9 never more than asked' || chr(10);
  perform public.order_line_set(ln, 3, b); j := public.order_status(t1)->'lines'->0;
  rep := rep || case when j->>'name' = 'Zz link b' and j->>'asked_name' = 'Zz link a' and (j->>'price')::numeric = 12 then 'PASS' else 'FAIL' end || ' 10 a similar item, and the customer sees what it replaced' || chr(10);
  begin perform public.order_line_set((select l.id from public.order_lines l where l.store_id <> sid limit 1), 1); e := 'taken'; exception when others then e := sqlerrm; end;
  rep := rep || case when e = 'bad_step' then 'PASS' else 'FAIL ' || e end || ' 11 another shop''s order cannot be touched' || chr(10);
  raise exception 'ROLLED BACK%', chr(10) || rep;
end $$;
