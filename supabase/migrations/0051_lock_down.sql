-- 0051: close the ways the shop's own login or a stranger could misuse the server. Additive, safe to run twice.

-- 1. A phone may write only its own four kinds of usage rows. Before this, a changed app could write a "hear" row with minus
--    seconds and use the paid speech service without a limit. Rows of the server (hear, ai, order, error ...) come from the server only.
drop policy if exists usage_insert on public.usage_events;
create policy usage_insert on public.usage_events for insert to authenticated
  with check (store_id = (select public.my_store_id()) and kind in ('open', 'voice', 'voice_save', 'galla') and coalesce(pg_column_size(meta), 0) < 20000);

-- 2. The database rights match the rules: visitors without a login touch no table (their pages use functions only), and a signed-in
--    phone writes only where a rule allows it. Row-level security already refused the rest; this is the second lock.
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
do $$ declare t text; begin
  for t in select c.relname from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'v') loop
    execute format('revoke insert, delete, truncate, references, trigger on public.%I from authenticated', t);
    if t not in ('stores', 'items', 'customers', 'bag_requests') then execute format('revoke update on public.%I from authenticated', t); end if;
  end loop;
end $$;
grant insert on public.usage_events to authenticated;
-- New tables and functions start closed for visitors; a migration that wants them open must say so.
alter default privileges for role postgres in schema public revoke all on tables from anon;
alter default privileges for role postgres in schema public revoke all on functions from anon;
alter default privileges for role postgres revoke execute on functions from public;

-- 3. The public shop page needs no login, so a script could flood a shop with false orders. Limits far above any real day.
create or replace function public._flood_guard() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if tg_table_name = 'orders' then -- nested on purpose: one line with "and" reads new.order_id on tables that have none, and every order fails
    if (select count(*) from public.orders o where o.store_id = new.store_id and o.created_at > now() - interval '1 hour') >= 60 then raise exception 'too_many'; end if;
  elsif tg_table_name = 'item_requests' then
    if (select count(*) from public.item_requests r where r.store_id = new.store_id and r.created_at > now() - interval '1 day') >= 100 then raise exception 'too_many'; end if;
  elsif (select count(*) from public.order_lines l where l.order_id = new.order_id) >= 200 then raise exception 'too_many';
  end if;
  return new;
end $$;
revoke all on function public._flood_guard() from public, anon, authenticated;
drop trigger if exists flood_orders on public.orders;
create trigger flood_orders before insert on public.orders for each row execute function public._flood_guard();
drop trigger if exists flood_requests on public.item_requests;
create trigger flood_requests before insert on public.item_requests for each row execute function public._flood_guard();
drop trigger if exists flood_lines on public.order_lines;
create trigger flood_lines before insert on public.order_lines for each row execute function public._flood_guard();
