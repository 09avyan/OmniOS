-- tools-checks.sql: checks for the Pilot Plus tools (migration 0041) and the question limit, run as the TEST shop.
-- Safe on the live database: everything happens inside a block that ends with an error, which undoes all of it.
-- The last query prints one line per check: PASS or FAIL.
do $$
declare rep text[] := '{}'; uid uuid; sid uuid; r jsonb; x jsonb; today date := (now() at time zone 'Asia/Kolkata')::date; a uuid; b uuid; c uuid; st numeric; no_plan int := 0; f text; k int;
begin
  begin
    select su.user_id, s.id into uid, sid from public.stores s join public.store_users su on su.store_id = s.id where s.code = 'TEST' limit 1;
    perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
    delete from public.store_subscriptions where store_id = sid; delete from public.store_trials where store_id = sid;
    delete from public.usage_events where store_id = sid and kind = 'ask';
    update public.stores set is_pilot = true where id = sid;

    -- free pilot: tools refused, 5 questions a day
    foreach f in array array['select public.day_close_info()','select public.order_list()','select public.month_khata()','select public.damage_list()','select public.dead_stock()','select public.gullak()','select public.rate_alerts_open()','select public.asked_list()'] loop
      begin execute f; exception when others then if sqlerrm = 'plan' then no_plan := no_plan + 1; end if; end;
    end loop;
    rep := rep || format('%s  1 free pilot: all 8 paid tools refused by the database (%s)', case when no_plan = 8 then 'PASS' else 'FAIL' end, no_plan);
    rep := rep || format('%s  2 free pilot: no badges on Home', case when public.tools_today() = '{}'::jsonb then 'PASS' else 'FAIL' end);
    for k in 1..5 loop r := public.ask_use(); end loop; x := public.ask_use();
    rep := rep || format('%s  3 five questions allowed, the sixth refused: %s', case when (r->>'ok')::boolean and not (x->>'ok')::boolean then 'PASS' else 'FAIL' end, x);

    -- Pilot Plus
    insert into public.store_subscriptions (store_id, plan_id, cycle, starts_on, ends_on, price_paise) values (sid, 'pilot_pro', 'month', today, today + 29, 14900);
    r := public.ask_use();
    rep := rep || format('%s  4 Pilot Plus: questions have no limit: %s', case when (r->>'ok')::boolean and r->'limit' = 'null'::jsonb then 'PASS' else 'FAIL' end, r);
    r := public.my_plan();
    rep := rep || format('%s  5 my_plan: %s, %s features, no quarterly price for shops', case when r->>'plan' = 'pilot_pro' and jsonb_array_length(r->'features') = 10 and (select bool_and(p->>'quarter' is null) from jsonb_array_elements(r->'plans') p) then 'PASS' else 'FAIL' end, r->>'name', jsonb_array_length(r->'features'));

    -- receipt with a buying rate, then a higher one: one alert, price suggestion keeps the profit share
    perform public.save_receipt('{"supplier":"ZZ Traders","total":400,"paid":0,"lines":[{"name":"ZZ Cheeni","unit":"kg","loose":true,"qty":10,"rate":40}]}');
    select id into a from public.items where store_id = sid and name = 'ZZ Cheeni'; update public.items set price = 45 where id = a;
    rep := rep || format('%s  6 first receipt: buying price kept, no alert', case when (select cost from public.items where id = a) = 40 and jsonb_array_length(public.rate_alerts_open()) = 0 then 'PASS' else 'FAIL' end);
    perform public.save_receipt('{"supplier":"ZZ Traders","total":440,"paid":0,"lines":[{"name":"ZZ Cheeni","unit":"kg","qty":10,"rate":44}]}');
    r := public.rate_alerts_open()->0;
    rep := rep || format('%s  7 rate 40 -> 44: alert, sell 45 -> suggest %s', case when (r->>'suggest')::numeric = 50 and (r->>'old_paise')::int = 4000 then 'PASS' else 'FAIL' end, r->>'suggest');
    perform public.rate_alert_close((r->>'id')::uuid, 50);
    rep := rep || format('%s  8 new price taken: selling price %s, alert gone', case when (select price from public.items where id = a) = 50 and jsonb_array_length(public.rate_alerts_open()) = 0 then 'PASS' else 'FAIL' end, (select price from public.items where id = a));
    rep := rep || format('%s  9 receipt still adds stock and supplier due (%s, %s)', case when (select stock from public.items where id = a) = 20 and (select due from public.supplier_balances where store_id = sid and name = 'ZZ Traders') = 840 then 'PASS' else 'FAIL' end, (select stock from public.items where id = a), (select due from public.supplier_balances where store_id = sid and name = 'ZZ Traders'));

    -- damage: stock down, value at buying price, supplier known, take back restores
    perform public.damage_add(jsonb_build_object('why','expiry','lines', jsonb_build_array(jsonb_build_object('item_id', a, 'qty', 2))));
    r := (select x2 from jsonb_array_elements(public.damage_list()) x2 where x2->>'name' = 'ZZ Cheeni');
    rep := rep || format('%s 10 damage: stock 18, value 8800 paise, supplier ZZ Traders: %s', case when (select stock from public.items where id = a) = 18 and (r->>'value_paise')::int = 8800 and r->'supplier'->>'name' = 'ZZ Traders' then 'PASS' else 'FAIL' end, r->>'value_paise');
    perform public.damage_set(array[(r->>'id')::uuid], 'remove');
    rep := rep || format('%s 11 wrong entry taken back: stock %s', case when (select stock from public.items where id = a) = 20 then 'PASS' else 'FAIL' end, (select stock from public.items where id = a));

    -- dead stock: only after 30 days in the shop without a sale
    rep := rep || format('%s 12 new stock is not dead stock', case when not exists (select 1 from jsonb_array_elements(public.dead_stock()) q where q->>'name' = 'ZZ Cheeni') then 'PASS' else 'FAIL' end);
    update public.stock_moves set created_at = now() - interval '40 days' where item_id = a;
    r := (select q from jsonb_array_elements(public.dead_stock()) q where q->>'name' = 'ZZ Cheeni');
    rep := rep || format('%s 13 40 days unsold: money stuck ₹%s (20 x 44)', case when (r->>'stuck')::numeric = 880 and (r->>'at_cost')::boolean then 'PASS' else 'FAIL' end, r->>'stuck');

    -- asked-for list, and it reaches the order list with a low item and its supplier
    perform public.asked_add(jsonb_build_array(jsonb_build_object('name','ZZ Oreo'), jsonb_build_object('name','zz oreo')));
    r := (select q from jsonb_array_elements(public.asked_list()) q where lower(q->>'name') = 'zz oreo');
    rep := rep || format('%s 14 asked twice, one row: %s', case when (r->>'n')::int = 2 then 'PASS' else 'FAIL' end, r->>'n');
    update public.items set stock = 0 where id = a;
    r := public.order_list();
    rep := rep || format('%s 15 order list has the finished item (from ZZ Traders) and the asked item', case when (select q->'supplier'->>'name' from jsonb_array_elements(r) q where q->>'name' = 'ZZ Cheeni') = 'ZZ Traders' and exists (select 1 from jsonb_array_elements(r) q where lower(q->>'name') = 'zz oreo' and (q->>'asked')::boolean) then 'PASS' else 'FAIL' end);
    perform public.asked_done('ZZ OREO');
    rep := rep || format('%s 16 asked item marked done', case when not exists (select 1 from jsonb_array_elements(public.asked_list()) q where lower(q->>'name') = 'zz oreo') then 'PASS' else 'FAIL' end);

    -- khata: cleared once, owing again; "since" counts from the first bill after it was clear. Month statement adds up.
    insert into public.customers (store_id, name) values (sid, 'ZZ Sharma') returning id into b;
    insert into public.udhaar_entries (store_id, customer_id, amount, kind, created_at) values (sid, b, 500, 'bill', now() - interval '90 days'), (sid, b, -500, 'payment', now() - interval '80 days'), (sid, b, 300, 'bill', now() - interval '40 days'), (sid, b, 550, 'bill', now() - interval '1 day');
    r := (select q from jsonb_array_elements(public.shop_bootstrap()->'customers') q where q->>'id' = b::text);
    rep := rep || format('%s 17 owes 850 since 40 days ago: %s', case when (r->>'balance')::numeric = 850 and (r->>'since')::timestamptz::date = (now() - interval '40 days')::date then 'PASS' else 'FAIL' end, r->>'since');
    insert into public.udhaar_entries (store_id, customer_id, amount, kind, created_at) values (sid, b, -100, 'payment', now());
    r := (select q from jsonb_array_elements(public.month_khata(date_trunc('month', today)::date)->'rows') q where q->>'id' = b::text);
    rep := rep || format('%s 18 month khata: opening + given - paid = closing (%s + %s - %s = %s)', case when (r->>'opening')::numeric + (r->>'given')::numeric - (r->>'paid')::numeric = (r->>'closing')::numeric and (r->>'closing')::numeric = 750 then 'PASS' else 'FAIL' end, r->>'opening', r->>'given', r->>'paid', r->>'closing');

    -- day close: expected cash is worked out by the database
    x := public.today_summary();
    r := public.day_close('{"counted_paise":100000,"opening_paise":50000,"udhaar_cash":true}');
    st := 50000 + round((x->>'cash')::numeric * 100) + round((x->>'udhaar_collected')::numeric * 100);
    rep := rep || format('%s 19 day close: expected %s paise', case when (r->>'expected_paise')::numeric = st then 'PASS' else 'FAIL' end, r->>'expected_paise');
    perform public.day_close('{"counted_paise":90000,"opening_paise":50000,"udhaar_cash":false}');
    r := public.day_close_info();
    rep := rep || format('%s 20 closing again replaces today: counted %s, opening remembered %s', case when (r->'closed'->>'counted_paise')::int = 90000 and (r->>'opening_paise')::int = 50000 then 'PASS' else 'FAIL' end, r->'closed'->>'counted_paise', r->>'opening_paise');

    -- savings box
    update public.gullaks set done = true where store_id = sid;
    perform public.gullak_set('Fridge', 1000000, today + 50); perform public.gullak_put(20000); r := public.gullak_put(5000);
    rep := rep || format('%s 21 gullak: saved %s of %s', case when (r->>'saved_paise')::int = 25000 then 'PASS' else 'FAIL' end, r->>'saved_paise', r->>'goal_paise');
    begin perform public.gullak_put(-30000); f := 'taken'; exception when others then f := sqlerrm; end;
    rep := rep || format('%s 22 cannot take out more than is in it (%s)', case when f = 'not_enough' then 'PASS' else 'FAIL' end, f);

    r := public.tools_today();
    rep := rep || format('%s 23 Home badges: %s', case when (r->>'closed')::boolean and (r->>'dead')::int >= 0 then 'PASS' else 'FAIL' end, r);

    -- another shop's rows cannot be touched
    insert into public.stores (code, name) values ('ZZTOOLS1', 'other') returning id into c;
    insert into public.items (store_id, name) values (c, 'ZZ Other') returning id into b;
    begin perform public.damage_add(jsonb_build_object('why','damage','lines', jsonb_build_array(jsonb_build_object('item_id', b, 'qty', 1)))); f := 'taken'; exception when others then f := sqlerrm; end;
    rep := rep || format('%s 24 another shop''s item is refused (%s)', case when f = 'bad_item' then 'PASS' else 'FAIL' end, f);
    raise exception using errcode = 'P0099', message = 'roll back';
  exception when sqlstate 'P0099' then null;
  end;
  perform set_config('tools_checks.report', array_to_string(rep, E'\n'), false);
end $$;
select line from unnest(string_to_array(current_setting('tools_checks.report'), E'\n')) as line;
