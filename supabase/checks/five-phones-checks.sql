-- five-phones-checks.sql: checks for migration 0053 (up to 5 phones: nothing entered twice, no clashes).
-- Safe on the live database: runs as the TEST shop inside a block that always ends with an error, so ALL of it is rolled back.
-- Run as the service role (Supabase SQL editor). The last query prints one line per check: PASS or FAIL.
-- Two phones saving at the very same moment cannot be tried in one block: that was done with two real sessions (docs/backend.md).

do $$
declare
  rep text[] := '{}';
  sid uuid := '3c5ff93b-d15b-4579-9c34-ce78dbc23ed0';   -- TEST shop
  a uuid; z uuid; c1 uuid; b1 uuid; b2 uuid; o uuid; r jsonb; n int; n0 int; st numeric; err text; det text; r0 bigint; r1 bigint; f uuid; bal numeric; k int := 0;
  nm text := 'Zz Phones ' || substr(md5(random()::text), 1, 5);
  one jsonb; two jsonb;
begin
  begin
    perform set_config('request.jwt.claims', json_build_object('sub', (select user_id from public.store_users where store_id = sid limit 1), 'role', 'authenticated')::text, true);
    insert into public.items (store_id, name, unit, stock, stock_known, price) values (sid, nm || ' a', 'pc', 50, true, 10) returning id into a;
    insert into public.items (store_id, name, unit, stock, stock_known, price) values (sid, nm || ' z', 'pc', 50, true, 20) returning id into z;
    one := jsonb_build_array(jsonb_build_object('item_id', a, 'qty', 1, 'price', 10));
    two := one || jsonb_build_array(jsonb_build_object('item_id', z, 'qty', 2, 'price', 20));
    rep := rep || format('%s  1 Pilot Plus allows 5 phones, the free pilot 1', case when (select (limits->>'phones')::int from public.plans where id = 'pilot_pro') = 5 and (select (limits->>'phones')::int from public.plans where id = 'pilot') = 1 then 'PASS' else 'FAIL' end);

    r := public.save_bill(jsonb_build_object('pay', 'udhaar', 'customer', nm, 'new_customer', true, 'client_key', 'fp-1', 'ask', true, 'lines', two));
    b1 := (r->>'bill_id')::uuid; c1 := (r->>'customer_id')::uuid;
    begin r := public.save_bill(jsonb_build_object('pay', 'cash', 'customer_id', c1, 'client_key', 'fp-2', 'ask', true, 'lines', two)); err := 'saved'; det := '{}';
    exception when others then get stacked diagnostics err = message_text, det = pg_exception_detail; end;
    select stock into st from public.items where id = a; select count(*) into n from public.bills where customer_id = c1;
    rep := rep || format('%s  2 the same bill from a second phone: asks, names the first bill, saves nothing: %s, stock %s, bills %s', case when err = 'same_bill' and (det::jsonb)->>'bill_id' = b1::text and ((det::jsonb)->>'total')::numeric = 50 and st = 49 and n = 1 then 'PASS' else 'FAIL' end, err, st, n);
    r := public.save_bill(jsonb_build_object('pay', 'cash', 'customer_id', c1, 'client_key', 'fp-2', 'ask', true, 'same_ok', true, 'lines', two));
    rep := rep || format('%s  3 "it is a new bill": saved', case when (r->>'bill_id')::uuid <> b1 then 'PASS' else 'FAIL' end);
    r := public.save_bill(jsonb_build_object('pay', 'cash', 'customer_id', c1, 'client_key', 'fp-3', 'ask', true, 'lines', one));
    rep := rep || format('%s  4 the same customer with other items: saved without a question', case when r->>'bill_id' is not null then 'PASS' else 'FAIL' end);

    r := public.save_bill(jsonb_build_object('pay', 'cash', 'client_key', 'fp-4', 'ask', true, 'lines', one));
    r := public.save_bill(jsonb_build_object('pay', 'cash', 'client_key', 'fp-5', 'ask', true, 'lines', one));
    rep := rep || format('%s  5 two walk-ins buy one packet each: no question', case when r->>'bill_id' is not null then 'PASS' else 'FAIL' end);
    r := public.save_bill(jsonb_build_object('pay', 'cash', 'client_key', 'fp-6', 'ask', true, 'lines', two)); b2 := (r->>'bill_id')::uuid;
    begin r := public.save_bill(jsonb_build_object('pay', 'upi', 'client_key', 'fp-7', 'ask', true, 'lines', two)); err := 'saved'; exception when others then err := sqlerrm; end;
    rep := rep || format('%s  6 a walk-in bill of 2 items made twice: asks: %s', case when err = 'same_bill' then 'PASS' else 'FAIL' end, err);
    begin r := public.save_bill(jsonb_build_object('pay', 'cash', 'client_key', 'fp-8', 'ask', true, 'lines', jsonb_set(two, '{0,qty}', '3'))); err := 'saved'; exception when others then err := sqlerrm; end;
    rep := rep || format('%s  7 a walk-in with other quantities: no question: %s', case when err = 'saved' then 'PASS' else 'FAIL' end, err);
    r := public.save_bill(jsonb_build_object('pay', 'cash', 'client_key', 'fp-6', 'ask', true, 'lines', two));
    rep := rep || format('%s  8 the same phone sends the same bill again after a lost reply: the first bill comes back, no question', case when r->>'bill_id' = b2::text then 'PASS' else 'FAIL' end);

    select stock into st from public.items where id = a;
    r := public.save_bill(jsonb_build_object('pay', 'cash', 'customer_id', c1, 'client_key', 'fp-9', 'made_at', now()::text, 'lines', two)); b2 := (r->>'bill_id')::uuid;
    select count(*), min(id::text)::uuid into n, f from public.sync_flags where other_id = b2 and kind = 'dup_bill' and resolved_at is null;
    perform public.resolve_flag(f, 'remove'); perform public.resolve_flag(f, 'remove');
    rep := rep || format('%s  9 the same bill made offline: saved, one line on the check list, "remove one" cancels it once and gives the stock back', case when n = 1 and (select status from public.bills where id = b2) = 'undone' and (select stock from public.items where id = a) = st then 'PASS' else 'FAIL' end);

    insert into public.orders (store_id, token, customer_name, phone, status) values (sid, 'zzphones' || substr(md5(random()::text), 1, 8), nm, '9999999999', 'ready') returning id into o;
    r := public.save_bill(jsonb_build_object('pay', 'cash', 'client_key', 'fp-10', 'ask', true, 'order_id', o, 'lines', jsonb_set(two, '{0,qty}', '5'))); b1 := (r->>'bill_id')::uuid;
    begin r := public.save_bill(jsonb_build_object('pay', 'cash', 'client_key', 'fp-11', 'ask', true, 'order_id', o, 'lines', jsonb_set(two, '{0,qty}', '6'))); err := 'saved'; det := '{}';
    exception when others then get stacked diagnostics err = message_text, det = pg_exception_detail; end;
    rep := rep || format('%s 10 an online order that already has a bill: asks: %s', case when err = 'same_bill' and (det::jsonb)->>'order' = 'true' and (det::jsonb)->>'bill_id' = b1::text then 'PASS' else 'FAIL' end, err);
    r := public.save_bill(jsonb_build_object('pay', 'cash', 'client_key', 'fp-11', 'ask', true, 'same_ok', true, 'order_id', o, 'lines', jsonb_set(two, '{0,qty}', '6')));
    rep := rep || format('%s 11 a second bill on purpose: the order keeps its first bill', case when (select bill_id from public.orders where id = o) = b1 then 'PASS' else 'FAIL' end);

    r := public.save_bill(jsonb_build_object('pay', 'cash', 'customer', upper(nm), 'new_customer', true, 'client_key', 'fp-12', 'ask', true, 'lines', jsonb_set(one, '{0,qty}', '7')));
    err := r->>'customer_id';
    rep := rep || format('%s 12 a "new" name the other phone just added: the bill joins that person', case when err = c1::text then 'PASS' else 'FAIL' end);

    r := public.pay_udhaar(jsonb_build_object('customer_id', c1, 'amount', 20, 'client_key', 'fpp-1', 'ask', true));
    begin r := public.pay_udhaar(jsonb_build_object('customer_id', c1, 'amount', 20, 'client_key', 'fpp-2', 'ask', true)); err := 'saved'; exception when others then err := sqlerrm; end;
    select balance into bal from public.customer_balances where id = c1;
    rep := rep || format('%s 13 the same payment written on two phones: asks, counted once: %s, balance %s', case when err = 'same_pay' and bal = 30 then 'PASS' else 'FAIL' end, err, bal);
    r := public.pay_udhaar(jsonb_build_object('customer_id', c1, 'amount', 20, 'client_key', 'fpp-2', 'ask', true, 'same_ok', true));
    rep := rep || format('%s 14 "paid again": counted: balance %s', case when (r->>'balance')::numeric = 10 then 'PASS' else 'FAIL' end, r->>'balance');

    select stock into st from public.items where id = z;
    r := public.save_receipt(jsonb_build_object('supplier', nm, 'total', 500, 'paid', 0, 'ask', true, 'lines', jsonb_build_array(jsonb_build_object('item_id', z, 'qty', 10, 'rate', 15))));
    begin r := public.save_receipt(jsonb_build_object('supplier', lower(nm), 'total', 500, 'paid', 0, 'ask', true, 'lines', jsonb_build_array(jsonb_build_object('item_id', z, 'qty', 10, 'rate', 15)))); err := 'saved'; exception when others then err := sqlerrm; end;
    rep := rep || format('%s 15 the same supplier bill twice: asks, stock counted once: %s', case when err = 'same_receipt' and (select stock from public.items where id = z) = st + 10 then 'PASS' else 'FAIL' end, err);
    update public.stock_moves set created_at = now() - interval '1 hour' where item_id in (a, z);   -- one block has one clock: put the earlier entries back in time
    n := public.add_stock(jsonb_build_object('reason', 'stock_in', 'ask', true, 'lines', jsonb_build_array(jsonb_build_object('item_id', a, 'qty', 4), jsonb_build_object('item_id', z, 'qty', 6))));
    begin n := public.add_stock(jsonb_build_object('reason', 'stock_in', 'ask', true, 'lines', jsonb_build_array(jsonb_build_object('item_id', z, 'qty', 6), jsonb_build_object('item_id', a, 'qty', 4)))); err := 'saved'; exception when others then err := sqlerrm; end;
    rep := rep || format('%s 16 the same stock added twice, in another order: asks: %s', case when err = 'same_stock' then 'PASS' else 'FAIL' end, err);

    select rev into r0 from public.shop_rev where store_id = sid;
    perform public.set_stock(a, 9); select rev into r1 from public.shop_rev where store_id = sid; if r1 > r0 then k := k + 1; end if; r0 := r1;
    update public.items set price = 11 where id = a; select rev into r1 from public.shop_rev where store_id = sid; if r1 > r0 then k := k + 1; end if; r0 := r1;
    update public.items set stock = 8 where id = a; select rev into r1 from public.shop_rev where store_id = sid; if r1 = r0 then k := k + 1; end if;
    begin perform public.pay_udhaar(jsonb_build_object('customer_id', c1, 'amount', 20, 'client_key', 'fpp-3', 'ask', true)); exception when others then null; end;
    select rev into r1 from public.shop_rev where store_id = sid; if r1 = r0 then k := k + 1; end if;
    r := public.shop_pulse();
    rep := rep || format('%s 17 the change number goes up with a count and a new price, not with a question (%s of 4), and the pulse gives it', case when k = 4 and (r->>'rev')::bigint = r1 and jsonb_typeof(r->'orders') = 'array' then 'PASS' else 'FAIL' end, k);
    select count(*) into n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and position('public._touch(s)' in pg_get_functiondef(p.oid)) > 0
      and p.proname in ('save_bill','pay_udhaar','resolve_flag','add_stock','save_receipt','undo_bill','undo_action','return_items','set_stock','stock_check','order_action','order_line_available','pay_supplier','add_customer','log_payment','damage_add','damage_set','rate_alert_close','setup_items','set_costs','gst_make');
    rep := rep || format('%s 18 every save takes the shop''s row first: %s of 21', case when n = 21 then 'PASS' else 'FAIL' end, n);
    rep := rep || format('%s 19 visitors cannot ask for the pulse, and no phone can touch the change number itself', case when not has_function_privilege('anon', 'public.shop_pulse()', 'execute') and has_function_privilege('authenticated', 'public.shop_pulse()', 'execute')
      and not has_function_privilege('authenticated', 'public._touch(uuid)', 'execute') and not has_table_privilege('authenticated', 'public.shop_rev', 'select') then 'PASS' else 'FAIL' end);

    raise exception using errcode = 'P0099', message = 'roll back';
  exception when sqlstate 'P0099' then null;  -- everything above is undone; rep (a variable) survives
  end;
  perform set_config('five_phones.report', array_to_string(rep, E'\n'), false);
end $$;
select line from unnest(string_to_array(current_setting('five_phones.report'), E'\n')) line;
