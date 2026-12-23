-- Undo for the owner's own mistakes, for 24 hours: udhaar payment, opening udhaar, stock added or counted, returned items, supplier payment, savings box. Bills keep undo_bill (30 minutes -> 24 hours).
-- The wrong row is removed (so every balance and report is right by itself) and a copy is kept in undo_log.
create table if not exists public.undo_log (
  id bigint generated always as identity primary key,
  store_id uuid not null references public.stores(id) on delete cascade,
  kind text not null, data jsonb not null, at timestamptz not null default now()
);
create index if not exists undo_log_store on public.undo_log(store_id, at desc);
alter table public.undo_log enable row level security;
revoke all on public.undo_log from anon, authenticated;
grant select on public.undo_log to authenticated;
drop policy if exists undo_log_read on public.undo_log;
create policy undo_log_read on public.undo_log for select to authenticated using (store_id = (select public.my_store_id()) or (select public.is_admin()));

do $$ begin
  execute replace(pg_get_functiondef('public.undo_bill(uuid)'::regprocedure), '30 minutes', '24 hours');
end $$;

create or replace function public._ts(t timestamptz) returns text language sql immutable set search_path = '' as $$ select to_char(t at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') $$;

-- What the shop did in the last 24 hours and can take back, newest first.
create or replace function public.recent_actions() returns jsonb language sql stable security definer set search_path = '' as $$
  with s as (select public._store() id), a as (
    select 'bill' k, b.id::text ref, b.created_at at, c.name who, b.total amount, 0 n, b.pay note
      from public.bills b left join public.customers c on c.id = b.customer_id where b.store_id = (select id from s) and b.status = 'saved' and b.created_at > now() - interval '24 hours'
    union all
    select case u.kind when 'payment' then 'pay' else 'opening' end, u.id::text, u.created_at, c.name, abs(u.amount), 0, null
      from public.udhaar_entries u join public.customers c on c.id = u.customer_id where u.store_id = (select id from s) and u.kind in ('payment','opening') and u.created_at > now() - interval '24 hours'
    union all
    select case m.reason when 'count' then 'count' when 'return' then 'return' else 'stock' end, public._ts(m.created_at), m.created_at, min(i.name),
           (select sum(e.amount) from public.supplier_entries e where e.store_id = (select id from s) and e.created_at = m.created_at and e.kind = 'receipt'), count(*)::int, null
      from public.stock_moves m join public.items i on i.id = m.item_id
      where m.store_id = (select id from s) and m.reason in ('stock_in','opening','count','return') and m.created_at > now() - interval '24 hours' group by m.created_at, m.reason
    union all
    select 'supplier', e.id::text, e.created_at, p.name, -e.amount, 0, null
      from public.supplier_entries e join public.suppliers p on p.id = e.supplier_id where e.store_id = (select id from s) and e.kind = 'payment' and e.created_at > now() - interval '24 hours'
        and not exists (select 1 from public.supplier_entries r where r.store_id = e.store_id and r.created_at = e.created_at and r.kind = 'receipt')
    union all
    select 'gullak', g.id::text, g.created_at, null, g.amount_paise / 100.0, 0, null
      from public.gullak_moves g where g.store_id = (select id from s) and g.created_at > now() - interval '24 hours'
  )
  select coalesce(jsonb_agg(to_jsonb(x) order by x.at desc), '[]') from (select * from a order by at desc limit 60) x
$$;

create or replace function public.undo_action(p_kind text, p_ref text) returns void language plpgsql security definer set search_path = '' as $$
declare s uuid := public._store(); lim timestamptz := now() - interval '24 hours'; d jsonb; r record; t timestamptz; b public.bills; l public.bill_lines; back numeric := 0; want numeric;
begin
  if p_kind = 'bill' then perform public.undo_bill(p_ref::uuid); return; end if;
  if p_kind in ('pay','opening') then
    delete from public.udhaar_entries u where u.id = p_ref::bigint and u.store_id = s and u.kind = case p_kind when 'pay' then 'payment' else 'opening' end and u.created_at > lim returning to_jsonb(u) into d;
  elsif p_kind = 'supplier' then
    delete from public.supplier_entries e where e.id = p_ref::uuid and e.store_id = s and e.kind = 'payment' and e.created_at > lim returning to_jsonb(e) into d;
  elsif p_kind = 'gullak' then
    delete from public.gullak_moves g where g.id = p_ref::uuid and g.store_id = s and g.created_at > lim returning to_jsonb(g) into d;
    if d is not null and coalesce((select sum(amount_paise) from public.gullak_moves where gullak_id = (d->>'gullak_id')::uuid), 0) < 0 then raise exception 'not_enough'; end if;
  elsif p_kind in ('stock','count','return') then
    t := p_ref::timestamptz;
    if t <= lim then raise exception 'too_old'; end if;
    select jsonb_agg(to_jsonb(m)) into d from public.stock_moves m where m.store_id = s and m.created_at = t and m.reason = any (case p_kind when 'stock' then array['stock_in','opening'] else array[p_kind] end);
    if d is not null and p_kind = 'return' then
      -- the bill takes its items and its money back
      select * into b from public.bills where id = (d->0->>'ref_id')::uuid and store_id = s for update;
      if b.id is null or b.status <> 'saved' then raise exception 'not_found'; end if;
      for r in select item_id, delta from public.stock_moves where store_id = s and created_at = t and reason = 'return' loop
        select * into l from public.bill_lines where bill_id = b.id and item_id = r.item_id and returned_qty >= r.delta order by id limit 1 for update;
        if l.id is null then raise exception 'cannot'; end if;
        update public.bill_lines set returned_qty = returned_qty - r.delta where id = l.id;
        back := back + round(r.delta * case when l.qty > 0 then l.amount / l.qty else 0 end);
      end loop;
      select (meta->>'refund')::numeric into want from public.usage_events where store_id = s and kind = 'return' and at = t limit 1;
      if want is distinct from back then raise exception 'cannot'; end if;   -- a line without an item was part of it: better no undo than a wrong bill
      update public.bills set total = total + back where id = b.id;
      delete from public.udhaar_entries where store_id = s and bill_id = b.id and kind = 'return' and created_at = t;
    end if;
    for r in select id, item_id, delta from public.stock_moves m where m.store_id = s and m.created_at = t and m.reason = any (case p_kind when 'stock' then array['stock_in','opening'] else array[p_kind] end) loop
      -- counted by hand after this: the count is the truth, leave the stock alone
      update public.items i set stock = i.stock - r.delta where i.id = r.item_id and not exists (select 1 from public.stock_moves c where c.item_id = r.item_id and c.reason = 'count' and c.created_at > t);
      delete from public.stock_moves where id = r.id;
    end loop;
    if d is not null and p_kind = 'stock' then -- the supplier's bill (and what was paid with it) came with this stock
      d := jsonb_build_object('moves', d, 'supplier', (select jsonb_agg(to_jsonb(e)) from public.supplier_entries e where e.store_id = s and e.created_at = t));
      delete from public.supplier_entries where store_id = s and created_at = t;
    end if;
  else raise exception 'bad_kind';
  end if;
  if d is null then raise exception 'not_found'; end if;
  insert into public.undo_log (store_id, kind, data) values (s, p_kind, d);
end $$;
revoke all on function public._ts(timestamptz), public.recent_actions(), public.undo_action(text, text) from public, anon;
grant execute on function public.recent_actions(), public.undo_action(text, text) to authenticated;
