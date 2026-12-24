-- shop-tools-checks.sql: checks for helpers (0048) and shop tools (0049), run as the TEST shop. Safe on the live database: it all ends in an error that undoes everything.
do $$
declare rep text[] := '{}'; uid uuid; sid uuid; hid uuid := gen_random_uuid(); r jsonb; x jsonb; a uuid; b uuid; bid uuid; today date := (now() at time zone 'Asia/Kolkata')::date; ok boolean; n int;
begin
  begin
    select su.user_id, s.id into uid, sid from public.stores s join public.store_users su on su.store_id = s.id where s.code = 'TEST';
    perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
    -- setup + profit
    n := public.setup_items('[{"name":"Check item A","unit":"pc","price":50},{"name":"Check item B","unit":"kg","loose":true,"price":100}]');
    select id into a from public.items where store_id = sid and name = 'Check item A'; select id into b from public.items where store_id = sid and name = 'Check item B';
    rep := rep || format('%s  1 setup: two items with prices', case when n = 2 and (select price from public.items where id = a) = 50 then 'PASS' else 'FAIL' end);
    perform public.set_costs(jsonb_build_array(jsonb_build_object('item_id', a, 'cost', 40)));
    x := public.profit_report(today, today);
    r := public.save_bill(jsonb_build_object('pay','cash','discount',0,'lines', jsonb_build_array(jsonb_build_object('item_id', a, 'qty', 3, 'price', 50), jsonb_build_object('item_id', b, 'qty', 0.5, 'price', 100)))); bid := (r->>'bill_id')::uuid;
    perform public.set_costs(jsonb_build_array(jsonb_build_object('item_id', a, 'cost', 49)));
    r := public.profit_report(today, today);
    rep := rep || format('%s  2 profit: 3 x (50-40) = 30 at the price of that day, unknown item left out (%s)', case when (r->>'profit')::numeric - (x->>'profit')::numeric = 30 and (r->>'sales')::numeric - (x->>'sales')::numeric = 200 and (r->>'known')::numeric - (x->>'known')::numeric = 150 then 'PASS' else 'FAIL' end, (r->>'profit')::numeric - (x->>'profit')::numeric);
    -- expiry
    perform public.expiry_add(jsonb_build_object('item', jsonb_build_object('item_id', a), 'on', today + 5, 'qty', 4));
    select e into x from jsonb_array_elements(public.expiry_list()) e where e->>'item_id' = a::text;
    rep := rep || format('%s  3 expiry: 5 days left', case when (x->>'days')::int = 5 then 'PASS' else 'FAIL' end);
    perform public.expiry_done((x->>'id')::uuid);
    rep := rep || format('%s  4 expiry: done goes off the list', case when not exists (select 1 from jsonb_array_elements(public.expiry_list()) e where e->>'item_id' = a::text) then 'PASS' else 'FAIL' end);
    -- barcode
    perform public.code_save('8901234567890', jsonb_build_object('item_id', a));
    rep := rep || format('%s  5 barcode remembered', case when public.codes_all()->>'8901234567890' = 'shop:' || a then 'PASS' else 'FAIL' end);
    -- GST
    begin perform public.gst_setup('ABC', 'x', 'y', 'regular'); ok := false; exception when others then ok := sqlerrm = 'bad_gstin'; end;
    rep := rep || format('%s  6 a wrong GSTIN is refused', case when ok then 'PASS' else 'FAIL' end);
    perform public.gst_setup('23ABCDE1234F1Z5', 'Check Traders', 'Rajwada, Indore', 'regular');
    x := public.gst_bill(bid);
    r := public.gst_make(jsonb_build_object('bill_id', bid, 'buyer', jsonb_build_object('name','Ramesh'), 'lines', (select jsonb_agg(jsonb_build_object('id', l->>'id', 'gst', 5, 'hsn', '1101')) from jsonb_array_elements(x->'lines') l)));
    rep := rep || format('%s  7 GST: 200.00 at 5%% = 9.52 tax, halves add up (%s)', case when (r->>'total')::int = 20000 and (r->>'tax')::int = (select sum((l->>'cgst')::int + (l->>'sgst')::int) from jsonb_array_elements(r->'lines') l) and (r->>'tax')::int between 951 and 953 then 'PASS' else 'FAIL' end, r->>'tax');
    rep := rep || format('%s  8 GST: asking again gives the same number', case when public.gst_make(jsonb_build_object('bill_id', bid)) = r then 'PASS' else 'FAIL' end);
    -- helper: may bill for cash, may not see money, change a price, give udhaar, cancel a bill or manage helpers
    insert into auth.users (id, email) values (hid, 'check@staff.invalid');
    insert into public.store_staff (user_id, store_id, name, can, email, pin_tag) values (hid, sid, 'Raju', '{}', 'check@staff.invalid', 'check');
    perform set_config('request.jwt.claims', json_build_object('sub', hid, 'role', 'authenticated')::text, true);
    perform set_config('request.path', '/rpc/save_bill', true);
    r := public.save_bill(jsonb_build_object('pay','cash','discount',0,'lines', jsonb_build_array(jsonb_build_object('item_id', a, 'qty', 1, 'price', 50))));
    rep := rep || format('%s  9 helper makes a cash bill, marked as theirs', case when (select by_user from public.bills where id = (r->>'bill_id')::uuid) = hid then 'PASS' else 'FAIL' end);
    begin perform public.save_bill(jsonb_build_object('pay','udhaar','discount',0,'customer','Check Person','new_customer',true,'lines', jsonb_build_array(jsonb_build_object('item_id', a, 'qty', 1, 'price', 50)))); ok := false; exception when others then ok := sqlerrm = 'staff'; end;
    rep := rep || format('%s 10 helper without the tick cannot give udhaar', case when ok then 'PASS' else 'FAIL' end);
    begin update public.items set price = 1 where id = a; ok := false; exception when others then ok := sqlerrm = 'staff'; end;
    rep := rep || format('%s 11 ... nor change a price', case when ok then 'PASS' else 'FAIL' end);
    perform set_config('request.path', '/rpc/undo_bill', true);
    begin perform public.undo_bill(bid); ok := false; exception when others then ok := sqlerrm = 'no_store'; end;
    rep := rep || format('%s 12 ... nor cancel a bill', case when ok then 'PASS' else 'FAIL' end);
    perform set_config('request.path', '/rpc/profit_report', true);
    begin perform public.profit_report(today, today); ok := false; exception when others then ok := sqlerrm = 'no_store'; end;
    rep := rep || format('%s 13 ... nor see profit', case when ok then 'PASS' else 'FAIL' end);
    perform set_config('request.path', '/rpc/staff_list', true);
    begin perform public.staff_list(); ok := false; exception when others then ok := sqlerrm = 'no_store'; end;
    rep := rep || format('%s 14 ... nor manage helpers', case when ok then 'PASS' else 'FAIL' end);
    begin update public.stores set upi_id = 'x@y' where id = sid; ok := false; exception when others then ok := sqlerrm = 'staff'; end;
    rep := rep || format('%s 15 ... nor change the shop''s UPI', case when ok then 'PASS' else 'FAIL' end);
    -- owner removes the helper
    perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
    perform public.staff_set(hid, null, null, false);
    perform set_config('request.jwt.claims', json_build_object('sub', hid, 'role', 'authenticated')::text, true);
    perform set_config('request.path', '/rpc/save_bill', true);
    rep := rep || format('%s 16 a removed helper has no shop', case when public.my_store_id() is null then 'PASS' else 'FAIL' end);
    raise exception 'undo';
  exception when others then if sqlerrm <> 'undo' then rep := rep || ('FAIL  stopped: ' || sqlerrm); end if;
  end;
  perform set_config('checks.out', array_to_string(rep, E'\n'), false);
end $$;
select current_setting('checks.out');
