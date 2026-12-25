-- 0063 Home delivery and staff accounts are hidden until all of it is finished (owner, 25 Dec 2026).
-- Without the feature no shop is "ready", so nobody, Admin included, can turn delivery on, and no customer sees it.
-- To open: put 'delivery' back into features, limits.staff = 3, and DELIVERY = true in app/src/lib/delivery.ts.
update public.plans set features = array_remove(array_remove(features, 'delivery'), 'staff_soon') where features && array['delivery','staff_soon'];
update public.stores set delivery_ok = false where delivery_ok;
