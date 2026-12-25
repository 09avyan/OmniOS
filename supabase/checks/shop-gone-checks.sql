-- shop-gone-checks.sql: checks for migration 0062 (deleting a shop). Makes its own shop inside a block that always ends with an error, so ALL of it is rolled back.
do $$
declare rep text := ''; s uuid; o uuid := gen_random_uuid(); st uuid := gen_random_uuid(); sub uuid; pay uuid; r record; left_over int := 0; n int; e text; before int; shops int;
begin
  select count(*) into before from public.items; select count(*) into shops from public.stores;
  insert into public.stores (code, name, status, public_slug) values ('ZZGONE','Zz Gone','active','zz-gone') returning id into s;
  insert into auth.users (id, email) values (o,'zzgone@staff.invalid'),(st,'zzgone2@staff.invalid');
  insert into public.store_users (user_id, store_id) values (o, s);
  insert into public.store_staff (user_id, store_id, name, can, email, pin_tag) values (st, s, 'Zz', '{deliver}', 'zzgone2@staff.invalid', 'zzg');
  insert into public.items (store_id, name, unit, price) values (s, 'Zz item', 'pc', 10);
  insert into public.customers (store_id, name) values (s, 'Zz cust');
  perform public.admin_record_payment('zz', jsonb_build_object('store_id', s, 'plan_id', 'pilot_pro', 'cycle', 'month', 'amount_paise', 9900, 'method', 'cash', 'reference', 'Zz test', 'paid_on', public._today()));
  select id, subscription_id into pay, sub from public.payments where store_id = s;
  perform set_config('request.jwt.claims', json_build_object('sub', o, 'role', 'authenticated')::text, true);
  rep := rep || case when sub is not null and public.my_store_id() = s and not public.shop_gone(s) then 'PASS' else 'FAIL' end || ' 1 a shop with a payment works' || chr(10);
  perform public.admin_store_delete('zz', s);
  for r in select c.table_name t from information_schema.columns c join pg_class k on k.relname=c.table_name and k.relkind='r' and k.relnamespace='public'::regnamespace where table_schema='public' and column_name='store_id' loop
    execute format('select count(*) from public.%I where store_id = $1', r.t) into n using s; left_over := left_over + n; end loop;
  rep := rep || case when left_over = 0 and not exists (select 1 from auth.users where id in (o, st)) then 'PASS' else 'FAIL ' || left_over end || ' 2 nothing left in any table, logins gone' || chr(10);
  rep := rep || case when (select amount_paise from public.payments where id = pay) = 9900 then 'PASS' else 'FAIL' end || ' 3 our income record is kept' || chr(10);
  begin perform public.shop_pulse(); e := 'answered'; exception when others then e := sqlstate || sqlerrm; end;
  rep := rep || case when e = '42501no_store' and public.shop_gone(s) and public.device_ping('Zz','zz') = false and public.store_public('zz-gone') is null then 'PASS' else 'FAIL ' || e end || ' 4 an open phone is refused and told' || chr(10);
  rep := rep || case when (select count(*) from public.items) = before and (select count(*) from public.stores) = shops then 'PASS' else 'FAIL' end || ' 5 other shops untouched' || chr(10);
  rep := rep || case when not has_function_privilege('authenticated','public.admin_store_delete(text,uuid)','execute') then 'PASS' else 'FAIL' end || ' 6 only the admin function may delete' || chr(10);
  raise exception 'ROLLED BACK%', chr(10) || rep;
end $$;
