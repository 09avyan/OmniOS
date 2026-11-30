-- 0022: returns ("wapas"). Applied live 30 Nov 2026 (tested on TEST: udhaar bill, partial return, over-return rejected, undo restores balance + stock).
create or replace function public.return_items(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s uuid := public._store(); bb record; x jsonb; l record; q numeric; per numeric; refund numeric := 0; bal numeric;
begin
  select * into bb from public.bills where id = (p->>'bill_id')::uuid and store_id = s for update;
  if bb is null or bb.status <> 'saved' then raise exception 'not_found'; end if;
  for x in select * from jsonb_array_elements(coalesce(p->'lines', '[]'::jsonb)) loop
    q := (x->>'qty')::numeric;
    select * into l from public.bill_lines where id = (x->>'line_id')::uuid and bill_id = bb.id for update;
    if l is null then raise exception 'bad_line'; end if;
    if q is null or q <= 0 or q > l.qty - l.returned_qty then raise exception 'bad_qty'; end if;
    per := case when l.qty > 0 then l.amount / l.qty else 0 end;
    refund := refund + round(q * per, 2);
    update public.bill_lines set returned_qty = returned_qty + q where id = l.id;
    if l.item_id is not null then
      update public.items set stock = stock + q where id = l.item_id;
      insert into public.stock_moves (store_id, item_id, delta, reason, ref_id) values (s, l.item_id, q, 'return', bb.id);
    end if;
  end loop;
  if refund <= 0 then raise exception 'nothing_to_return'; end if;
  update public.bills set total = greatest(total - refund, 0) where id = bb.id;
  if bb.pay = 'udhaar' and bb.customer_id is not null then
    insert into public.udhaar_entries (store_id, customer_id, amount, kind, bill_id) values (s, bb.customer_id, -refund, 'return', bb.id);
    select balance into bal from public.customer_balances where id = bb.customer_id;
  end if;
  insert into public.usage_events (store_id, kind, meta) values (s, 'return', jsonb_build_object('bill', bb.id, 'refund', refund));
  return jsonb_build_object('refund', refund, 'pay', bb.pay, 'balance', bal);
end $$;
revoke all on function public.return_items(jsonb) from public, anon;
grant execute on function public.return_items(jsonb) to authenticated;
