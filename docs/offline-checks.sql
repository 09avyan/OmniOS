-- offline-checks.sql: checks for migration 0039 (offline bills and udhaar payments, the two-phone check list).
-- Safe on the live database: runs as the TEST shop inside a block that always ends with an error, so ALL of it is rolled back.
-- Run as the service role (Supabase SQL editor). The last query prints one line per check: PASS or FAIL.

do $$
declare
  rep text[] := '{}';
  sid uuid := '3c5ff93b-d15b-4579-9c34-ce78dbc23ed0';   -- TEST shop
  it uuid; r jsonb; r2 jsonb; b1 uuid; c1 uuid; c2 uuid; n int; st numeric; t timestamptz; bal numeric; fl jsonb; f uuid; err text;
  nm text := 'Zz Offline ' || substr(md5(random()::text), 1, 5);
begin
  begin
    perform set_config('request.jwt.claims', json_build_object('sub', (select user_id from public.store_users where store_id = sid limit 1), 'role', 'authenticated')::text, true);
    insert into public.items (store_id, name, unit, stock, stock_known) values (sid, nm || ' item', 'pc', 1, true) returning id into it;

    -- stock and the sale time
    r := public.save_bill(jsonb_build_object('pay', 'cash', 'client_key', 'oc-1', 'lines', jsonb_build_array(jsonb_build_object('item_id', it, 'qty', 1, 'price', 10))));
    select stock into st from public.items where id = it;
    rep := rep || format('%s  1 online sale of the last packet: stock 0, no flag: %s', case when st = 0 and not exists (select 1 from public.sync_flags where item_id = it) then 'PASS' else 'FAIL' end, st);
    r := public.save_bill(jsonb_build_object('pay', 'cash', 'client_key', 'oc-2', 'made_at', (now() - interval '2 hours')::text, 'lines', jsonb_build_array(jsonb_build_object('item_id', it, 'qty', 1, 'price', 10))));
    b1 := (r->>'bill_id')::uuid;
    select stock into st from public.items where id = it;
    select count(*) into n from public.sync_flags where item_id = it and kind = 'neg_stock' and resolved_at is null;
    rep := rep || format('%s  2 offline sale of the same packet: stock -1, one stock flag: stock %s, flags %s', case when st = -1 and n = 1 then 'PASS' else 'FAIL' end, st, n);
    select created_at into t from public.bills where id = b1;
    rep := rep || format('%s  3 offline bill keeps its sale time (2 h ago): %s', case when abs(extract(epoch from (now() - interval '2 hours') - t)) < 5 then 'PASS' else 'FAIL' end, t);
    r2 := public.save_bill(jsonb_build_object('pay', 'cash', 'client_key', 'oc-2', 'made_at', now()::text, 'lines', jsonb_build_array(jsonb_build_object('item_id', it, 'qty', 1, 'price', 10))));
    select stock into st from public.items where id = it;
    rep := rep || format('%s  4 the same offline bill sent again: same bill, stock unchanged: %s', case when r2->>'bill_id' = b1::text and st = -1 then 'PASS' else 'FAIL' end, st);
    r := public.save_bill(jsonb_build_object('pay', 'cash', 'client_key', 'oc-3', 'made_at', (now() - interval '5 days')::text, 'lines', jsonb_build_array(jsonb_build_object('item_id', it, 'qty', 1, 'price', 10))));
    select created_at into t from public.bills where id = (r->>'bill_id')::uuid;
    select count(*) into n from public.sync_flags where item_id = it and kind = 'neg_stock' and resolved_at is null;
    rep := rep || format('%s  5 a "made at" older than 48 h is not trusted (gets now), still one stock flag: %s, flags %s', case when now() - t < interval '1 minute' and n = 1 then 'PASS' else 'FAIL' end, t, n);

    -- same new name on two phones (names are unique per shop)
    r := public.save_bill(jsonb_build_object('pay', 'udhaar', 'customer', nm, 'new_customer', true, 'client_key', 'oc-4', 'lines', jsonb_build_array(jsonb_build_object('item_id', it, 'qty', 1, 'price', 100))));
    c1 := (r->>'customer_id')::uuid;
    r := public.save_bill(jsonb_build_object('pay', 'udhaar', 'customer', lower(nm), 'new_customer', true, 'client_key', 'oc-5', 'made_at', now()::text, 'lines', jsonb_build_array(jsonb_build_object('item_id', it, 'qty', 1, 'price', 50))));
    c2 := (r->>'customer_id')::uuid;
    select count(*) into n from public.sync_flags where customer_id = c1 and other_id = (r->>'bill_id')::uuid and kind = 'dup_customer';
    select balance into bal from public.customer_balances where id = c1;
    rep := rep || format('%s  6 the same "new" name from an offline phone: bill saved to the existing person (balance 150), one name flag: %s, flags %s', case when c2 = c1 and bal = 150 and n = 1 then 'PASS' else 'FAIL' end, bal, n);

    -- same payment on two phones
    r := public.pay_udhaar(jsonb_build_object('customer_id', c1, 'amount', 30, 'client_key', 'op-1'));
    r := public.pay_udhaar(jsonb_build_object('customer_id', c1, 'amount', 30, 'client_key', 'op-2', 'made_at', (now() - interval '5 minutes')::text));
    r2 := public.pay_udhaar(jsonb_build_object('customer_id', c1, 'amount', 30, 'client_key', 'op-2', 'made_at', now()::text));
    select count(*) into n from public.sync_flags where customer_id = c1 and kind = 'dup_payment';
    select balance into bal from public.customer_balances where id = c1;
    rep := rep || format('%s  7 same payment from two phones: both kept (balance 90), one flag; a resend adds nothing: balance %s, flags %s', case when bal = 90 and n = 1 and r2->>'entry_id' = r->>'entry_id' then 'PASS' else 'FAIL' end, bal, n);
    begin perform public.pay_udhaar(jsonb_build_object('customer_id', c1, 'amount', 0)); err := 'saved'; exception when others then err := sqlerrm; end;
    rep := rep || format('%s  8 a payment of 0 is refused: %s', case when err = 'bad_amount' then 'PASS' else 'FAIL' end, err);

    fl := public.open_flags();
    rep := rep || format('%s  9 the check list shows 3 open items: %s', case when jsonb_array_length(fl) = 3 then 'PASS' else 'FAIL' end, jsonb_array_length(fl));

    -- one-tap fixes
    select id into f from public.sync_flags where item_id = it and kind = 'neg_stock';
    perform public.resolve_flag(f, 'set', 3);
    select stock into st from public.items where id = it;
    rep := rep || format('%s 10 fix: real count 3 sets stock to 3: %s', case when st = 3 then 'PASS' else 'FAIL' end, st);
    select id into f from public.sync_flags where customer_id = c1 and kind = 'dup_payment';
    perform public.resolve_flag(f, 'remove');
    perform public.resolve_flag(f, 'remove');
    select balance into bal from public.customer_balances where id = c1;
    rep := rep || format('%s 11 fix: "remove one" cancels the later payment once (balance 120, even if tapped twice): %s', case when bal = 120 then 'PASS' else 'FAIL' end, bal);
    select id into f from public.sync_flags where customer_id = c1 and kind = 'dup_customer';
    perform public.resolve_flag(f, 'ok');
    begin perform public.resolve_flag(f, 'set', 1); err := 'done'; exception when others then err := sqlerrm; end;
    rep := rep || format('%s 12 fix: "yes, same person" closes the name item; a wrong action on it is ignored once closed: %s', case when err = 'done' then 'PASS' else 'FAIL' end, err);
    rep := rep || format('%s 13 the check list is empty after the fixes: %s', case when jsonb_array_length(public.open_flags()) = 0 then 'PASS' else 'FAIL' end, public.open_flags());
    begin perform public.resolve_flag(gen_random_uuid(), 'ok'); err := 'done'; exception when others then err := sqlerrm; end;
    rep := rep || format('%s 14 fixing an unknown item is refused: %s', case when err = 'not_found' then 'PASS' else 'FAIL' end, err);

    raise exception using errcode = 'P0099', message = 'roll back';
  exception when sqlstate 'P0099' then null;  -- everything above is undone; rep (a variable) survives
  end;
  perform set_config('offline_checks.report', array_to_string(rep, E'\n'), false);
end $$;
select line from unnest(string_to_array(current_setting('offline_checks.report'), E'\n')) line;
