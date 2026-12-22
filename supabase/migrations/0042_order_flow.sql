-- Online orders: an order can be closed after packing (nobody came, item ran out) and a "ready" order can go back to packing.
-- Before this an uncollected order stayed open for ever and counted towards that customer's limit of 3 open orders.
-- "Ready" is refused when no item is left in the order. Safe to re-run.
create or replace function public.order_action(p_order uuid, p_status text, p_reason text)
returns void language plpgsql security definer set search_path = '' as $$
declare s uuid := public._store(); cur text;
begin
  select status into cur from public.orders where id = p_order and store_id = s for update;
  if cur is null then raise exception 'not_found'; end if;
  if not ((cur = 'new' and p_status in ('accepted','rejected'))
       or (cur = 'accepted' and p_status in ('packing','ready','billing','rejected'))
       or (cur = 'packing' and p_status in ('ready','billing','rejected'))
       or (cur = 'ready' and p_status in ('packing','billing','rejected'))
       or (cur = 'billing' and p_status in ('ready','rejected'))) then
    raise exception 'bad_step';
  end if;
  if p_status = 'ready' and not exists (select 1 from public.order_lines l where l.order_id = p_order and l.available) then
    raise exception 'no_items';
  end if;
  update public.orders set status = p_status, reason = case when p_status = 'rejected' then left(p_reason, 120) else reason end, updated_at = now() where id = p_order;
end $$;
