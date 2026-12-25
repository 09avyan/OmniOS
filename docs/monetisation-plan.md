# Monetisation plan: plans, payments, revenue, sponsored items

Status: **BUILT and live** (20–21 Dec 2026, migrations 0032–0037; fast checks 0038). Written 20 Dec as the plan; kept as the record of why.
What changed after this plan (22 Dec, migration 0040): shops see **Pilot** (free) and **Pilot Plus** (₹99/month since 25 Dec, monthly only). Launch plans Free / Plus ₹249 / Pro ₹399 are stored but off. Everything below about ₹99 prices, yearly plans and PILOT50 is history. Live prices and limits: docs/pricing.md. Checks: supabase/checks/plan-checks.sql.

## 0. Owner answers (20 Dec) that change the brief
| Brief said | Owner decided |
|---|---|
| Prices | Brief's plans and prices replace the 30 Nov ones (Dukaan ₹99 / Plus ₹249 and "3 months free then half price" are retired). |
| Shop pays by UPI link → "Maine pay kar diya" claim → admin confirms | **Manual only.** The merchant pays the owner by UPI or cash; the owner records it in Admin; access starts the moment it is saved. No claim flow in the shop app. Admin's "Record payment" form asks for the discount every time (any amount, any reason), so prices stay flexible. |
| Payments "coming soon" (16 Dec decision) | Live now (manual). Free limits apply to every shop that is not on a pilot or paid plan. |
| Sponsored items | Build now, with the plans. |
| Don't apply migrations | Claude applies migrations and deploys functions itself, in a safe order, then pushes the app. |

So the brief's `payment_claims` table and the shop "Pay by UPI" button are **dropped**. The shop's Plans screen shows the plan, paid-till date, grace banner, prices, and "Pay karne ke liye <owner name/phone> ko call/WhatsApp karein".

## 1. Conflicts with the code (and what I'll do)
1. **No Universe table.** The catalogue is a file in the app (`app/public/universe/u.<hash>.json`, 1.2 MB). Sponsored items store `catalog_id` as text (no foreign key). Admin search loads that same file.
2. **Online-order tables and `place_order` are live but missing from the repo migrations.** First migration copies the live definition of `place_order` into the repo, then changes it.
3. **Bags counted once:** bag revenue comes from `bag_orders` with status `delivered` (rupees → paise). `payments.source` keeps `subscription | sponsor | other` (no `bags`), so nothing is counted twice.
4. **Forecast is already open to everyone** (Forecast screen). It stays open. "Unlock forecast" only records `forecast_unlocked_at` (shown in Pilot); gating it later is one line.
5. **"In stock"** = the store page's rule: stock not tracked counts as in stock; tracked and 0 = out. A strict rule would hide sponsored items in most shops.
6. **Pilot window is not defined in the brief.** New column `stores.pilot_until` (date). Admin sets it when marking a store as pilot (default: today + 90 days, editable).
7. **Receipts and AI** are both logged as `usage_events.kind = 'ai'`; `meta.what = 'receipt'` or `'voice'` tells them apart. Sarvam minutes = sum of `meta.secs` of `kind = 'hear'`. No new logging needed.
8. **Admin menu:** the 5 new screens go in a new group **"Money"** (Billing, Revenue, Plans, Pilot, Sponsored) so "Business" doesn't grow to 10.
9. **Phone limit:** checked when a NEW phone logs in. Phones already logged in are never kicked out on a downgrade; the owner removes one in Settings to free a slot.

## 2. Data model (migrations 0032–0036, additive, safe to re-run, RLS on all)
**0032_plans.sql**
- `plans(id text pk, name, price_month_paise int, price_year_paise int null, limits jsonb {phones, receipts_month, receipt_nudge, sarvam_min_month, ai_day}, features text[], active bool, sort int)`. Seed free, plus, pro, pilot, pilot_pro per the brief.
- `discounts(id, code unique, kind percent|flat|credit, value int, plan_ids text[], first_cycle_only bool, valid_from, valid_to, max_uses, note)`. Seed `PILOT50` (50%, plus/pro, first cycle, valid_from null until admin sets the launch date).
- `store_subscriptions(id, store_id, plan_id, cycle month|year|pilot|custom, starts_on date, ends_on date, grace_days int default 7, price_paise, discount_id, status active|cancelled|replaced, note, created_by, created_at)`; partial unique index on `(store_id) where status = 'active'`; index on `ends_on`.
- `payments(id, store_id null, subscription_id null, source subscription|sponsor|other, campaign_id null, amount_paise int, method upi|cash|bank|razorpay, reference, paid_on date, received_by, note, voided bool, void_reason, receipt_no unique, created_at)`. `receipt_no` = `DU/2026-27/0001`, from a per-financial-year counter table `receipt_counters(fy text pk, n int)`. Never deleted, only voided. TODO comment: `razorpay` reserved, not built.
- `stores` + `is_pilot bool, pilot_cluster text, pilot_until date, pincode text, city text, forecast_unlocked_at timestamptz`.
- `audit_log(id, at, who, action, entity, entity_id, before jsonb, after jsonb)`; index `(entity, entity_id, at)`.
- `app_settings(key pk, value jsonb)`: owner UPI ID and name/phone for the shop screen and WhatsApp reminders, PILOT50 launch date.

**0033_entitlements.sql**
- `effective_plan(store)` → `{plan, ends_on, in_grace, days_left, source paid|pilot|free}`: active subscription with today (India date) ≤ `ends_on + grace_days` → its plan; else `is_pilot and today ≤ pilot_until` → `pilot`; else `free`. Computed on read, no cron.
- `plan_usage(store)` → this month's receipts and Sarvam minutes, today's AI fallbacks.
- `my_plan()` (shop RPC) → effective plan + name + limits + features + usage + prices of all active plans + owner contact.
- `plan_check(store, what)` (service role) → `{ok, code}` for `hear | ai | receipt | phone`; used by the edge functions.

**0034_admin_money.sql** — service-role `admin_*` functions: `admin_billing()`, `admin_store_billing(store)`, `admin_set_plan`, `admin_record_payment` (creates payment + extends/creates subscription in one transaction, asks discount), `admin_void_payment`, `admin_extend`, `admin_cancel_sub`, `admin_mark_pilot(stores[], cluster, until)`, `admin_plan_update`, `admin_discount_upsert`, `admin_revenue()`, `admin_pilot()`, `admin_unlock_forecast`, `admin_settings_set`. Every write also writes `audit_log`.

**0035_sponsored.sql**
- `sponsor_brands`, `sponsor_campaigns`, `sponsor_campaign_items(campaign, catalog_id text, offer text ≤ 40)`, `sponsor_store_optouts(store, campaign null = all, by shop|admin, at)`, `sponsor_events(campaign, store, catalog_id, kind view|add|order, device_hash, day, qty, order_id)` with a unique index on `(campaign, store, catalog_id, device_hash, day, kind) where kind <> 'order'`; indexes `(campaign, day)`, `(store, day)`.
- `sponsored_for_store(store)`: live campaigns (status live and now between starts/ends) targeting the store (all / city / pincodes / store ids), not opted out, item stocked with the same `catalog_id`, visible online, priced, in stock. Max 2 by priority, then a stable daily order (hash of campaign + day).
- `store_public(slug)` returns an extra `sponsored` array (item id, campaign id, label, offer).
- `sponsor_event(slug, campaign, catalog_id, kind, device)`: anon, view/add only, rejects anything not currently sponsored there, dedupes on the unique index.
- `place_order` writes `order` events for lines in a live campaign for that store.
- `sponsor_optout(on bool)` and `my_sponsored()` for the shop app.

**0036_admin_sponsored.sql** — `admin_sponsor_*` (brands, campaigns CRUD with status changes, eligibility preview, campaign report per shop / per day, CSV by area). No customer phones anywhere (device hash only).

## 3. Edge functions
- `hear`: after the login check, `plan_check(store,'hear')` → feature `better_hearing` + monthly Sarvam minutes. Keeps the global budget guard. Blocked → `{off:true, why:'plan'}` (the app already falls back to the phone's own hearing; it shows a one-time upgrade hint).
- `understand`: voice → daily AI cap; receipt → monthly receipt cap. Blocked → `{error:'plan_limit', what}` 429. The bill still goes through on the phone's reading.
- `login`: new phone and active phones ≥ limit → `{result:'phones', limit}`; the app says "Is plan mein N phone. Purana phone Settings se hatayein ya plan badhayein".
- `admin`: one `case` per new admin action.

## 4. Screens
**Shop app (Hinglish/Hindi/English, large)**
- `useEntitlements()` hook: `my_plan()` cached in memory + localStorage, refreshed on app open, every 60 s while open, and on focus. Replaces `isPremium()`.
- Plans: current plan, "Paid till 12 Mar", grace banner ("Plan 3 din mein khatam hoga"), real prices (monthly/yearly), "How to pay" (call/WhatsApp the owner). Home "Plan" row hides while paid.
- Limit messages: friendly line + "Plan dekhein" button.
- Settings → "Mere store par sponsored items": what shows now + one on/off switch.

**Customer store page:** "Sponsored · प्रायोजित" strip above the list, max 2, shop's own price, same add button. View logged once a day per item when on screen (IntersectionObserver); add logged on add-to-cart. Anonymous device id in localStorage.

**Admin (English, group "Money")**
1. Billing: all stores, chip (Paid · Due in 7 days · In grace · Expired · Free · Pilot · Pilot Pro), filters, search. Drawer: change plan, record payment (amount pre-filled from price, discount asked), extend, cancel, void, history, audit. Bulk: mark pilot / cluster / pilot-until.
2. Revenue: MRR, yearly run-rate, collected this month by source (subscriptions, bags, sponsored), paying stores by plan, Pilot → Pilot Pro conversion, 12-month table, renewals due in 7 days (wa.me reminder with UPI ID, amount, note `DU-<code>-<plan>-<cycle>`), in grace, expired in 30 days, CSV exports.
3. Plans: edit prices/limits/features (applies to new subscriptions only), discounts, settings (UPI ID, contact, PILOT50 launch date).
4. Pilot: per pilot store, last 30 days: active days, bills/day, stock counts, receipts, "regular use" badge, Unlock forecast.
5. Sponsored: brands, campaigns, create wizard (brand → items → targeting with live preview → dates → money → review → live), detail with per-shop/per-day tables, pause/resume/end, opt-outs, CSV brand report by area.

## 5. Entitlement map (as built on 20 Dec; today's limits are in docs/pricing.md)
| Gate | free | plus | pro | pilot | pilot_pro |
|---|---|---|---|---|---|
| Phones | 2 | 4 | 6 | 4 | 6 |
| Receipt photos / month | 15 | 60 (nudge 40) | 100 | 40 | 60 |
| Sarvam minutes / month | 0 | 60 | 120 | 30 | 30 |
| AI text help / day | 20 | 100 | 150 | 100 | 100 |
Other feature keys are stored but gate nothing yet.

## 6. Build order (app keeps working after each step)
1. 0032 + 0033 applied → `admin` function deployed → Admin Billing/Revenue/Plans/Pilot pushed. TEST shop marked pilot first so it keeps Sarvam.
2. Shop app: `useEntitlements`, Plans screen, limit messages pushed **before** enforcement goes on.
3. `hear` / `understand` / `login` deployed with enforcement.
4. 0035 + 0036 → admin Sponsored → store page strip + Settings switch.
5. Tests (hook + gating UI, status chips, wa.me/UPI text builder), `supabase/checks/plan-checks.sql` (paid, last day, in grace, expired, pilot, pilot_pro, cancelled), docs/backend.md, DECISIONS.md, docs/revenue.md.

## 7. Risks [judgement]
- Sponsored items have almost no traffic today (1 shop, 1 real order in 30 days); reports will show near zero until shops grow. [certain]
- Prices are on their 3rd round, all from simulated merchants; first real payments are the real test. [likely]
- Device ids on the store page can be reset, so views can be inflated; it doesn't affect money (flat agreed amount). [likely]
