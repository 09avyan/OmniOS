-- visits-checks.sql: checks for migration 0066 (visit log). Everything happens inside a block that always ends with an error, so ALL of it is rolled back.
do $$
declare rep text := ''; s uuid; a uuid; o uuid := gen_random_uuid(); v uuid := gen_random_uuid(); n int; e text; j jsonb;
begin
  select user_id into a from public.admins limit 1;
  insert into public.stores (code, name, status) values ('ZZVISIT','Zz Visit','active') returning id into s;
  insert into auth.users (id, email) values (o, 'zzvisit@staff.invalid');
  insert into public.store_users (user_id, store_id) values (o, s);
  j := jsonb_build_object('id', v, 'store_id', s, 'visited_on', '2026-12-26', 'how', 'visit', 'mood', 'ok', 'sayings', jsonb_build_array(
    jsonb_build_object('kind','problem','part','bill','said','Zz slow','weight',3,'topic','Zz Faster  bill'), jsonb_build_object('kind','wish','part','bill','said','Zz quick','weight',1,'topic','zz faster bill'), jsonb_build_object('kind','like','part','voice','said','Zz good','weight',2,'topic','')));
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  perform public.save_visit(j); perform public.save_visit(j);
  select count(*) into n from public.merchant_sayings where visit_id = v;
  rep := rep || case when n = 3 and (select shop_name from public.merchant_visits where id = v) = 'Zz Visit' then 'PASS' else 'FAIL ' || n end || ' 1 saved twice is there once, with the name of the shop' || chr(10);
  select count(*) into n from public.merchant_topics where title ilike 'zz%';
  rep := rep || case when n = 1 then 'PASS' else 'FAIL ' || n end || ' 2 the same improvement is made once' || chr(10);
  perform public.saying_topic((select id from public.merchant_sayings where visit_id = v and said = 'Zz slow'), '');
  rep := rep || case when (select topic_id from public.merchant_sayings where visit_id = v and said = 'Zz slow') is null then 'PASS' else 'FAIL' end || ' 3 a saying can be taken out' || chr(10);
  perform set_config('request.jwt.claims', json_build_object('sub', o, 'role', 'authenticated')::text, true);
  begin perform public.save_visit(j); e := 'saved'; exception when insufficient_privilege then e := 'refused'; end;
  select count(*) into n from public.merchant_visits;
  rep := rep || case when e = 'refused' and n = 0 then 'PASS' else 'FAIL ' || e || n end || ' 4 a shop can neither read nor write it' || chr(10);
  begin insert into public.merchant_topics (title) values ('Zz hack'); e := 'saved'; exception when insufficient_privilege then e := 'refused'; end;
  rep := rep || case when e = 'refused' then 'PASS' else 'FAIL' end || ' 5 also not around the function' || chr(10);
  reset role;
  perform public.admin_store_delete('zz', s);
  rep := rep || case when (select store_id is null and shop_name = 'Zz Visit' from public.merchant_visits where id = v) then 'PASS' else 'FAIL' end || ' 6 the notes outlive a removed shop' || chr(10);
  rep := rep || case when not has_table_privilege('anon', 'public.merchant_visits', 'select') and not has_function_privilege('anon', 'public.save_visit(jsonb)', 'execute') then 'PASS' else 'FAIL' end || ' 7 closed to the public' || chr(10);
  raise exception 'ROLLED BACK%', chr(10) || rep;
end $$;
