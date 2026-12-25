-- delivery-checks.sql: checks for migrations 0060 and 0061 (home delivery, and delivery staff, which are closed for now and opened here inside the test).
-- Safe on the live database: runs as the TEST shop inside a block that always ends with an error, so ALL of it is rolled back.
do $$
declare rep text := ''; sid uuid := '3c5ff93b-d15b-4579-9c34-ce78dbc23ed0'; own uuid; ad uuid; r1 uuid := gen_random_uuid(); r2 uuid := gen_random_uuid(); a uuid; t1 text; t2 text; o uuid; o2 uuid; e text; j jsonb; n int; home jsonb := '{"address":"12, Zz gali","area":"Zz nagar"}'; l jsonb; r record; st0 numeric;
begin
  select user_id into own from public.store_users where store_id = sid limit 1;
  select id into ad from auth.users where id in (select user_id from public.admins) limit 1;
  update public.plans set features = features || 'delivery'::text where id = 'pro' and not ('delivery' = any (features)); -- hidden for now (0063): opened inside the test only
  insert into auth.users (id, email) values (r1, 'zz1@staff.invalid'), (r2, 'zz2@staff.invalid');
  -- 1 the shop cannot switch it on by itself
  rep := rep || case when not has_column_privilege('authenticated', 'public.stores', 'delivery_ok', 'update') then 'PASS' else 'FAIL' end || ' 1 a shop has no right to write the switch' || chr(10);
  perform set_config('request.jwt.claims', json_build_object('sub', own, 'role', 'authenticated')::text, true);
  begin perform public.delivery_allow(sid, true); e := 'taken'; exception when others then e := sqlerrm; end;
  rep := rep || case when e = 'admins_only' then 'PASS' else 'FAIL ' || e end || ' 2 only Admin turns it on' || chr(10);
  insert into public.items (store_id, name, unit, price, stock, stock_known) values (sid, 'Zz trip a', 'pc', 100, 10, true) returning id into a;
  l := jsonb_build_array(jsonb_build_object('item_id', a, 'qty', 2));
  begin perform public.place_order('test-dukaan', 'Zz', '9000000001', l, null, null, home); e := 'taken'; exception when others then e := sqlerrm; end;
  rep := rep || case when e = 'no_delivery' then 'PASS' else 'FAIL ' || e end || ' 3 no delivery order while it is off' || chr(10);
  perform set_config('request.jwt.claims', json_build_object('sub', ad, 'role', 'authenticated')::text, true);
  update public.stores set online_on = false where id = sid;
  begin perform public.delivery_allow(sid, true); e := 'taken'; exception when others then e := sqlerrm; end;
  rep := rep || case when e = 'not_ready' then 'PASS' else 'FAIL ' || e end || ' 4 Admin cannot turn it on for a shop that is not ready' || chr(10);
  update public.stores set online_on = true, phone = coalesce(phone, '9000000009') where id = sid;
  j := public.delivery_allow(sid, true);
  rep := rep || case when (j->>'ok')::boolean and (j->>'live')::boolean and (j->>'staff_max')::int = 0 then 'PASS' else 'FAIL' end || ' 5 on and live without staff; staff accounts are closed' || chr(10);
  -- the shop takes one out itself
  perform set_config('request.jwt.claims', json_build_object('sub', own, 'role', 'authenticated')::text, true);
  t1 := public.place_order('test-dukaan', 'Zz', '9000000002', l, null, null, home); select id into o from public.orders where token = t1;
  perform public.order_accept(o, 30);
  begin perform public.order_go(o); e := 'taken'; exception when others then e := sqlerrm; end;
  perform public.order_action(o, 'packing', null); perform public.order_action(o, 'ready', null); perform public.order_go(o);
  rep := rep || case when e = 'bad_step' and public.order_status(t1)->>'out_at' is not null and public.order_status(t1)->>'rider' is null then 'PASS' else 'FAIL ' || e end || ' 5b the shop takes an order out itself, only once it is packed' || chr(10);
  perform public.order_action(o, 'rejected', 'Zz');
  update public.plans set limits = limits || '{"staff":3}' where id = 'pro';
  insert into public.store_staff (user_id, store_id, name, can, email, pin_tag) values (r1, sid, 'Zz Ramesh', '{deliver}', 'zz1@staff.invalid', 'zz1'), (r2, sid, 'Zz Suresh', '{deliver}', 'zz2@staff.invalid', 'zz2');
  perform set_config('request.jwt.claims', json_build_object('sub', own, 'role', 'authenticated')::text, true);
  j := public.delivery_set('{"min":150,"areas":["Zz nagar"," ","Zz nagar"],"later":true}');
  rep := rep || case when (j->>'live')::boolean and j->'areas' = '["Zz nagar"]' and public.store_public('test-dukaan')->'home'->>'min' = '150' then 'PASS' else 'FAIL ' || j::text end || ' 6 live, and the shop page says so' || chr(10);
  begin perform public.place_order('test-dukaan', 'Zz', '9000000001', l, null, null, '{"address":"12, Zz gali","area":"Door"}'); e := 'taken'; exception when others then e := sqlerrm; end;
  rep := rep || case when e = 'bad_area' then 'PASS' else 'FAIL ' || e end || ' 7 an area the shop does not go to' || chr(10);
  begin perform public.place_order('test-dukaan', 'Zz', '9000000001', jsonb_build_array(jsonb_build_object('item_id', a, 'qty', 1)), null, null, home); e := 'taken'; exception when others then e := sqlerrm; end;
  rep := rep || case when e = 'below_min' then 'PASS' else 'FAIL ' || e end || ' 8 below the smallest order' || chr(10);
  begin perform public.place_order('test-dukaan', 'Zz', '9000000001', l, null, null, '{"address":"  ","area":"Zz nagar"}'); e := 'taken'; exception when others then e := sqlerrm; end;
  rep := rep || case when e = 'need_address' then 'PASS' else 'FAIL ' || e end || ' 9 no address, no order' || chr(10);
  t1 := public.place_order('test-dukaan', 'Zz', '9000000001', l, null, null, home); select id into o from public.orders where token = t1;
  t2 := public.place_order('test-dukaan', 'Zz', '9000000001', l); select id into o2 from public.orders where token = t2;
  rep := rep || case when public.order_status(t1)->>'mode' = 'delivery' and public.order_status(t2)->>'mode' = 'pickup' then 'PASS' else 'FAIL' end || ' 10 delivery and pickup side by side' || chr(10);
  perform public.order_accept(o, 30); perform public.order_accept(o2, 30);
  begin perform public.order_send(o, r1); e := 'taken'; exception when others then e := sqlerrm; end;
  rep := rep || case when e = 'bad_step' then 'PASS' else 'FAIL ' || e end || ' 11 not sent before it is packed' || chr(10);
  perform public.order_action(o, 'ready', null); perform public.order_action(o2, 'ready', null);
  begin perform public.order_send(o2, r1); e := 'taken'; exception when others then e := sqlerrm; end;
  rep := rep || case when e = 'bad_step' then 'PASS' else 'FAIL ' || e end || ' 12 a pickup order is not sent out' || chr(10);
  perform public.order_send(o, r1); j := public.order_status(t1);
  rep := rep || case when j->>'rider' = 'Zz Ramesh' and j->>'out_at' is not null then 'PASS' else 'FAIL' end || ' 13 the customer sees who is coming' || chr(10);
  -- the staff phone
  perform set_config('request.jwt.claims', json_build_object('sub', r1, 'role', 'authenticated')::text, true);
  perform set_config('request.path', '/rest/v1/customers', true);
  rep := rep || case when public.my_store_id() is null then 'PASS' else 'FAIL' end || ' 14 staff cannot read any table of the shop' || chr(10);
  n := 0; foreach e in array array['save_bill','undo_bill','order_action','order_send','delivery_set','staff_list','staff_cash_in','today_summary','my_plan','order_accept','shop_pulse'] loop
    perform set_config('request.path', '/rest/v1/rpc/' || e, true); if public.my_store_id() is not null then n := n + 1; end if; end loop;
  rep := rep || case when n = 0 then 'PASS' else 'FAIL ' || n end || ' 15 staff cannot bill, undo, move orders, see sales or touch settings' || chr(10);
  perform set_config('request.path', '/rest/v1/rpc/rider_home', true); j := public.rider_home();
  rep := rep || case when jsonb_array_length(j->'orders') = 1 and (j->'orders'->0->>'total')::numeric = 200 and j->'orders'->0->>'address' = '12, Zz gali' then 'PASS' else 'FAIL ' || j::text end || ' 16 only the own delivery, with address and amount' || chr(10);
  perform set_config('request.jwt.claims', json_build_object('sub', r2, 'role', 'authenticated')::text, true);
  perform set_config('request.path', '/rest/v1/rpc/rider_done', true);
  begin perform public.rider_done(o, 'cash'); e := 'taken'; exception when others then e := sqlerrm; end;
  rep := rep || case when e = 'not_yours' then 'PASS' else 'FAIL ' || e end || ' 17 another staff member''s delivery is refused' || chr(10);
  perform set_config('request.jwt.claims', json_build_object('sub', r1, 'role', 'authenticated')::text, true);
  perform public.rider_back(o, 'nohome'); select * into r from public.orders where id = o;
  rep := rep || case when r.status = 'ready' and r.rider is null and r.back_reason = 'nohome' then 'PASS' else 'FAIL' end || ' 18 nobody home: back at the shop, still ready' || chr(10);
  perform set_config('request.jwt.claims', json_build_object('sub', own, 'role', 'authenticated')::text, true); perform set_config('request.path', '', true);
  perform public.order_send(o, r1);
  perform set_config('request.jwt.claims', json_build_object('sub', r1, 'role', 'authenticated')::text, true); perform set_config('request.path', '/rest/v1/rpc/rider_done', true);
  perform public.rider_done(o, 'cash'); perform public.rider_done(o, 'cash');
  select o1.*, b.total, b.pay, b.by_user into r from public.orders o1 join public.bills b on b.id = o1.bill_id where o1.id = o; select count(*) into n from public.bills where order_id = o; select stock into st0 from public.items where id = a;
  rep := rep || case when r.status = 'done' and r.total = 200 and r.pay = 'cash' and r.by_user = r1 and n = 1 and st0 = 8 then 'PASS' else 'FAIL' end || ' 19 delivered: one bill even when pressed twice, stock down once' || chr(10);
  j := public.rider_home();
  rep := rep || case when (j->>'cash')::numeric = 200 and jsonb_array_length(j->'orders') = 0 and j->'done'->0->>'phone' is null then 'PASS' else 'FAIL' end || ' 20 cash with the staff member; the number is gone after delivery' || chr(10);
  perform set_config('request.jwt.claims', json_build_object('sub', own, 'role', 'authenticated')::text, true); perform set_config('request.path', '', true);
  begin perform public.staff_set(r1, null, null, false); e := 'taken'; exception when others then e := sqlerrm; end;
  rep := rep || case when e = 'staff_open' then 'PASS' else 'FAIL ' || e end || ' 21 not removed while holding cash' || chr(10);
  begin perform public.staff_cash_in(r1, 150); e := 'taken'; exception when others then e := sqlerrm; end;
  perform public.staff_cash_in(r1, 200);
  select x into j from jsonb_array_elements(public.staff_list()) x where x->>'id' = r1::text;
  rep := rep || case when e = 'changed' and (j->>'cash')::numeric = 0 and (j->>'today')::int = 1 then 'PASS' else 'FAIL ' || e end || ' 22 cash handed in, only at the amount on the screen' || chr(10);
  perform public.undo_bill(r.bill_id); select * into r from public.orders where id = o; select stock into st0 from public.items where id = a;
  rep := rep || case when r.status = 'ready' and r.rider is null and r.delivered_at is null and st0 = 10 then 'PASS' else 'FAIL' end || ' 23 bill undone: the order waits at the shop again' || chr(10);
  perform public.order_send(o, r1);
  perform set_config('request.jwt.claims', json_build_object('sub', r1, 'role', 'authenticated')::text, true); perform set_config('request.path', '/rest/v1/rpc/rider_done', true);
  perform public.rider_done(o, 'later'); select * into r from public.orders where id = o;
  rep := rep || case when r.status = 'ready' and r.paid = 'later' and r.bill_id is null then 'PASS' else 'FAIL' end || ' 24 pays later: given, and the owner still writes the bill' || chr(10);
  -- phones: 2 for the owner, staff not counted, one phone each
  perform set_config('request.jwt.claims', '{}', true); perform set_config('request.path', '', true);
  update public.store_devices set revoked = true where store_id = sid;
  for n in 1..3 loop e := public.login_finish(own, 'TEST', 'zz', gen_random_uuid(), 'Zz', 'zzk' || n, false)->>'result'; end loop;
  rep := rep || case when e = 'phones' then 'PASS' else 'FAIL ' || e end || ' 25 the third phone of the owner is asked to replace one' || chr(10);
  for n in 1..2 loop e := public.login_finish(r1, 'TEST', 'zz', gen_random_uuid(), 'Zz', 'zzs' || n, false)->>'result'; end loop;
  select count(*) into n from public.store_devices where user_id = r1 and not revoked;
  rep := rep || case when e = 'ok' and n = 1 and (public.plan_usage(sid)->>'phones')::int = 2 then 'PASS' else 'FAIL ' || e || n end || ' 26 staff sign in beside them, one phone each' || chr(10);
  perform set_config('request.jwt.claims', json_build_object('sub', own, 'role', 'authenticated')::text, true);
  rep := rep || case when (public.staff_owner()->>'max')::int = 3 then 'PASS' else 'FAIL' end || ' 27 three staff accounts in the plan' || chr(10);
  raise exception 'ROLLED BACK%', chr(10) || rep;
end $$;
