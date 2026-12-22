-- plan-checks.sql: checks for the money rules (plans, payments, grace, limits).
-- Safe on the live database: it makes a throwaway shop, runs every check, then undoes ALL of it
-- (the work runs in an inner block that always ends with an error, which rolls it back).
-- Nothing is left behind, and no receipt number is used up (receipt numbers come from a table, also rolled back).
-- Run as the service role (Supabase SQL editor). The last query prints one line per check: PASS or FAIL.

do $$
declare
  rep text[] := '{}';
  today date := (now() at time zone 'Asia/Kolkata')::date;
  sid uuid; r jsonb; e1 date; e2 date; n int; err text;
  procedure_ok boolean;
begin
  begin  -- inner block: everything here is rolled back at the end
    -- shop with nothing paid
    insert into public.stores (code, name) values ('ZZ' || upper(substr(md5(random()::text), 1, 6)), 'Plan checks (rolled back)') returning id into sid;
    update public.stores set is_pilot = false where id = sid;

    r := public.effective_plan(sid);
    rep := rep || format('%s  1 new shop is on Free: %s', case when r->>'plan' = 'free' then 'PASS' else 'FAIL' end, r->>'plan');

    -- phone limit: Free allows 1 phone
    r := public.plan_check(sid, 'phone');
    rep := rep || format('%s  2 no phone in yet, the first is allowed: %s', case when (r->>'ok')::boolean then 'PASS' else 'FAIL' end, r);
    insert into public.store_devices (store_id, session_id) values (sid, gen_random_uuid());
    r := public.plan_check(sid, 'phone');
    rep := rep || format('%s  3 one phone in, a second is refused (plan_phones): %s', case when r->>'code' = 'plan_phones' then 'PASS' else 'FAIL' end, r);

    -- receipt photos: Free allows 15 a month
    insert into public.usage_events (store_id, kind, meta) select sid, 'ai', '{"what":"receipt"}'::jsonb from generate_series(1, 14);
    r := public.plan_check(sid, 'receipt');
    rep := rep || format('%s  4 14 receipts this month, the 15th is allowed: %s', case when (r->>'ok')::boolean then 'PASS' else 'FAIL' end, r);
    insert into public.usage_events (store_id, kind, meta) values (sid, 'ai', '{"what":"receipt"}'::jsonb);
    r := public.plan_check(sid, 'receipt');
    rep := rep || format('%s  5 15 receipts used, the 16th is refused (plan_receipt): %s', case when r->>'code' = 'plan_receipt' then 'PASS' else 'FAIL' end, r);

    -- pilot shop
    update public.stores set is_pilot = true where id = sid;
    r := public.effective_plan(sid);
    rep := rep || format('%s  6 pilot shop is on Pilot: %s', case when r->>'plan' = 'pilot' then 'PASS' else 'FAIL' end, r->>'plan');

    -- "I want this" request, then the admin records ₹149 for Pilot Plus (one month)
    insert into public.plan_requests (store_id, plan_id, cycle) values (sid, 'pilot_pro', 'month');
    r := public.admin_record_payment('plan-checks', jsonb_build_object('store_id', sid, 'plan_id', 'pilot_pro', 'cycle', 'month', 'amount_paise', 14900, 'method', 'upi', 'reference', 'UTR123456', 'paid_on', today));
    e1 := (r->>'ends_on')::date;
    rep := rep || format('%s  7 ₹149 paid: Pilot Plus until %s (today + 1 month - 1 day)',
      case when r->'eff'->>'plan' = 'pilot_pro' and e1 = (today + interval '1 month')::date - 1 then 'PASS' else 'FAIL' end, e1);
    rep := rep || format('%s  8 payment stored as 14900 paise, source subscription, receipt %s',
      case when (r->'payment'->>'amount_paise')::int = 14900 and r->'payment'->>'source' = 'subscription' and r->'payment'->>'receipt_no' like 'DU/%' then 'PASS' else 'FAIL' end,
      r->'payment'->>'receipt_no');
    select count(*) into n from public.plan_requests where store_id = sid and status = 'open';
    rep := rep || format('%s  9 the open "I want this" request is closed by the payment', case when n = 0 then 'PASS' else 'FAIL' end);

    -- paying again early extends from the paid-till date, not from today
    r := public.admin_record_payment('plan-checks', jsonb_build_object('store_id', sid, 'plan_id', 'pilot_pro', 'cycle', 'month', 'amount_paise', 14900, 'method', 'cash', 'reference', 'Raju bhai', 'paid_on', today));
    e2 := (r->>'ends_on')::date;
    rep := rep || format('%s 10 second payment extends %s -> %s (no days lost)',
      case when e2 = (e1 + 1 + interval '1 month')::date - 1 then 'PASS' else 'FAIL' end, e1, e2);
    select count(*) into n from public.store_subscriptions where store_id = sid and status = 'active';
    rep := rep || format('%s 11 still exactly one active subscription (%s)', case when n = 1 then 'PASS' else 'FAIL' end, n);

    -- grace: 3 days past the end, still on the plan and flagged in_grace
    update public.store_subscriptions set starts_on = today - 40, ends_on = today - 3 where store_id = sid and status = 'active';
    r := public.effective_plan(sid);
    rep := rep || format('%s 12 3 days past paid-till: still Pilot Plus, in grace: %s',
      case when r->>'plan' = 'pilot_pro' and (r->>'in_grace')::boolean then 'PASS' else 'FAIL' end, r);

    -- past the 7 grace days: back to Pilot (pilot shop) or Free (others), with no job needed
    update public.store_subscriptions set starts_on = today - 40, ends_on = today - 8 where store_id = sid and status = 'active';
    r := public.effective_plan(sid);
    rep := rep || format('%s 13 8 days past (grace 7): back to Pilot: %s', case when r->>'plan' = 'pilot' then 'PASS' else 'FAIL' end, r->>'plan');
    update public.stores set is_pilot = false where id = sid;
    r := public.effective_plan(sid);
    rep := rep || format('%s 14 same, not a pilot shop: back to Free: %s', case when r->>'plan' = 'free' then 'PASS' else 'FAIL' end, r->>'plan');

    -- paying after it ran out starts from today and replaces the old subscription
    r := public.admin_record_payment('plan-checks', jsonb_build_object('store_id', sid, 'plan_id', 'pilot_pro', 'cycle', 'month', 'amount_paise', 14900, 'method', 'upi', 'reference', 'UTR123456', 'paid_on', today));
    select count(*) into n from public.store_subscriptions where store_id = sid and status = 'replaced';
    rep := rep || format('%s 15 payment after expiry starts today (until %s), old one marked replaced (%s)',
      case when (r->>'ends_on')::date = (today + interval '1 month')::date - 1 and n = 1 then 'PASS' else 'FAIL' end, r->>'ends_on', n);

    -- bad payments are refused
    foreach err in array array[
      '{"plan_id":"free","amount_paise":100,"method":"upi"}', '{"plan_id":"pilot_pro","amount_paise":0,"method":"upi"}',
      '{"plan_id":"pilot_pro","amount_paise":14900,"method":"cheque"}', '{"plan_id":"pilot_pro","amount_paise":14900,"method":"upi","reference":"UTR1","paid_on":"2026-12-01","discount_code":"NOPE"}',
      '{"plan_id":"pilot_pro","amount_paise":14900,"method":"upi","paid_on":"2026-12-01"}', '{"plan_id":"pilot_pro","amount_paise":14900,"method":"cash","reference":"Raju bhai"}',
      '{"plan_id":"pilot_pro","amount_paise":14900,"method":"cash","reference":"Raju bhai","paid_on":"2099-01-01"}'] loop
      procedure_ok := false;
      begin
        perform public.admin_record_payment('plan-checks', err::jsonb || jsonb_build_object('store_id', sid));
      exception when others then procedure_ok := true;
      end;
      rep := rep || format('%s 16 refused: %s', case when procedure_ok then 'PASS' else 'FAIL' end, err);
    end loop;

    -- revenue reports count a yearly price as one twelfth a month
    rep := rep || format('%s 17 yearly ₹1,499 counts as %s paise a month',
      case when round(public._monthly_paise('year', 149900, today, today), 2) = 12491.67 then 'PASS' else 'FAIL' end,
      round(public._monthly_paise('year', 149900, today, today), 2));

    rep := rep || format('%s 18 quarterly ₹649 counts as %s paise a month',
      case when round(public._monthly_paise('quarter', 64900, today, today), 2) = 21633.33 then 'PASS' else 'FAIL' end, round(public._monthly_paise('quarter', 64900, today, today), 2));

    -- the free week: a pilot shop with 14 good days (5+ bills) gets Pilot Plus for 7 days, once, and only if it never paid
    declare s2 uuid; begin
      insert into public.stores (code, name, is_pilot) values ('ZZ' || upper(substr(md5(random()::text), 1, 6)), 'Free week checks (rolled back)', true) returning id into s2;
      insert into public.bills (store_id, pay, subtotal, total, created_at) select s2, 'cash', 10, 10, ((today - d)::timestamp + interval '12 hours') at time zone 'Asia/Kolkata' from generate_series(1, 14) d, generate_series(1, 5) k where not (d = 14 and k = 5);
      perform public._free_week(s2);
      rep := rep || format('%s 19 13 good days (and one with 4 bills): no free week yet, plan %s', case when public._good_days(s2) = 13 and public.effective_plan(s2)->>'plan' = 'pilot' then 'PASS' else 'FAIL' end, public.effective_plan(s2)->>'plan');
      insert into public.bills (store_id, pay, subtotal, total, created_at) values (s2, 'cash', 10, 10, ((today - 14)::timestamp + interval '12 hours') at time zone 'Asia/Kolkata');
      perform public._free_week(s2); r := public.effective_plan(s2);
      rep := rep || format('%s 20 14 good days: Pilot Plus free until %s', case when r->>'plan' = 'pilot_pro' and r->>'source' = 'trial' and (r->>'ends_on')::date = today + 6 then 'PASS' else 'FAIL' end, r->>'ends_on');
      update public.store_trials set starts_on = today - 7, ends_on = today - 1 where store_id = s2;
      perform public._free_week(s2); r := public.effective_plan(s2);
      rep := rep || format('%s 21 the week is over: back to Pilot, no second week: %s', case when r->>'plan' = 'pilot' then 'PASS' else 'FAIL' end, r->>'plan');
      r := public.plan_check(s2, 'hear');
      rep := rep || format('%s 22 free Pilot has no better voice: %s', case when (r->>'ok')::boolean is false then 'PASS' else 'FAIL' end, r);
      r := (select x from jsonb_array_elements(public.admin_billing()->'stores') x where x->>'id' = s2::text);
      rep := rep || format('%s 23 admin sees the free week and good days: %s, %s', case when r->'trial'->>'ends_on' is not null and (r->>'good_days')::int = 14 then 'PASS' else 'FAIL' end, r->'trial'->>'ends_on', r->>'good_days');
    end;

    raise exception using errcode = 'P0099', message = 'roll back';
  exception when sqlstate 'P0099' then
    null;  -- everything above is undone; rep (a variable) survives
  end;
  perform set_config('plan_checks.report', array_to_string(rep, E'\n'), false);
end $$;

select line from unnest(string_to_array(current_setting('plan_checks.report'), E'\n')) as line;
