-- A customer finds their shop without the QR: by its name, or by the shop's full phone number (if the shop shows its number).
-- Only shops that take online orders. No list without a search and no search by area: one shop never leads its customers to another.
-- Words that stand on every board (kirana, store) find nothing by themselves, for the same reason.
-- The login code is never returned, and the phone is not sent back either.
create or replace function public.shop_find(p_q text, p_q2 text default null) returns jsonb language sql stable security definer set search_path = '' as $$
  with a as (select btrim(regexp_replace(lower(left(coalesce(p_q,''), 40)), g.w, ' ', 'g')) q, btrim(regexp_replace(lower(left(coalesce(p_q2,''), 40)), g.w, ' ', 'g')) q2, right(regexp_replace(left(coalesce(p_q,''), 40), '\D', '', 'g'), 10) ph
    from (select '\m(kirana|kiraana|general|provision|provisions|store|stores|shop|dukaan|dukan|traders|trader|mart|super|bazaar|bazar|and|the)\M' w) g)
  select coalesce(jsonb_agg(jsonb_build_object('slug', x.public_slug, 'name', x.name, 'area', x.area, 'logo', x.logo_path) order by x.r desc, x.name), '[]') from (
    select s.public_slug, s.name, s.area, s.logo_path, m.r from public.stores s, a, lateral (select case
        when length(a.ph) = 10 then case when s.show_phone and right(regexp_replace(coalesce(s.phone,''), '\D', '', 'g'), 10) = a.ph then 2 else 0 end
        else greatest(
          case when length(a.q) >= 3 then greatest(case when position(a.q in lower(s.name)) > 0 then 1 else 0 end, extensions.word_similarity(a.q, lower(s.name))) else 0 end,
          case when length(a.q2) >= 3 then greatest(case when position(a.q2 in lower(s.name)) > 0 then 1 else 0 end, extensions.word_similarity(a.q2, lower(s.name))) else 0 end) end r) m
    where s.status = 'active' and s.online_on and s.public_slug is not null and m.r >= 0.5
    order by m.r desc, s.name limit 8) x
$$;
revoke all on function public.shop_find(text, text) from public;
grant execute on function public.shop_find(text, text) to anon, authenticated;

-- the khata page can now lead to the online shop too
create or replace function public.public_balance(p_token text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('store', s.name, 'area', s.area, 'phone', s.phone, 'upi', s.upi_id, 'customer', c.name, 'lang', c.lang,
    'slug', case when s.online_on and s.status = 'active' then s.public_slug end,
    'balance', coalesce((select sum(amount) from public.udhaar_entries u where u.customer_id = c.id), 0),
    'updated', (select max(created_at) from public.udhaar_entries u where u.customer_id = c.id),
    'entries', (select coalesce(jsonb_agg(x order by x->>'at' desc), '[]') from (
       select jsonb_build_object('amount', u.amount, 'kind', u.kind, 'at', u.created_at, 'bill', b.share_token) x
       from public.udhaar_entries u left join public.bills b on b.id = u.bill_id
       where u.customer_id = c.id order by u.created_at desc limit 30) t))
  from public.customers c join public.stores s on s.id = c.store_id
  where c.share_token = p_token and length(p_token) >= 10
$$;
