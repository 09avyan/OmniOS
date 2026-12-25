# Backend notes (Supabase)

## Status
All migrations up to 0063 are applied to the live project (`msqmuvqhbxyrhogbhtta`, Singapore) and all five functions are deployed (25 Dec 2026). The history below explains each part.

## Added on 25 Dec 2026 (0060)
- **0060 home delivery:** see [online-store.md](online-store.md). Pilot Plus is now 2 phones; staff phones are not counted as shop phones. Phones already logged in stay; the limit is checked at the next login.

- **0063** hides home delivery and staff accounts: no plan has the feature, so nobody can turn it on.
- **0062 deleting a shop** is all or nothing (`admin_store_delete`; before, a shop with a recorded payment stayed without a login). An open phone gets "no_store" on its next question (30 seconds at most), asks `shop_gone`, clears everything it kept (`app/src/lib/gone.ts`) and opens the login page. Payments stay as income, without the shop.
- **0061:** Pilot Plus ₹99; staff accounts closed; `order_go` for a shop that delivers itself.

## Added on 24 Dec 2026 (0048–0053)
- **0048 helpers:** each helper has their own PIN and sign-in; `can` says what they may do (money, rates, udhaar, undo). The database refuses the rest, not only the app. RPCs `staff_list`, `staff_set`; `login` takes `{staff: "add" | "pin"}`.
- **0049 tools, database side only, no screens yet:** `profit_report`, `set_costs`, `setup_items` (first day), `expiry_add/list/done`, `codes_all`, `code_save`, `code_guess` (barcodes), `gst_setup/bill/make`. `understand` also reads a page of an old khata (`{image, mime, page: "khata"}`).
- **0050 hearing:** `hear` asks Google's free speech service first (30 calls a minute, 300 a day for all shops together), then Sarvam. `hear_gate` says which may be used. Pilot Plus has 90 minutes a month, both services counted together.
- **Spoken text** goes to Sarvam's text model first; the free Gemini 4 model is the backup, because it answered none of 11 test sentences in time. Photos use Gemini 4 only, with up to 4 tries.
- **0051 locks:** a shop cannot write its own usage counts below zero, page errors go in through `page_error` (short text, no personal data), at most 60 online orders an hour for a shop and 200 lines an order. The website sends a strict list of allowed sources (`app/vercel.json`); a change to the script inside `app/index.html` needs its new hash there, and a test checks it.
- **0052 account:** `my_plan()` also returns `account`: the last 6 subscription payments (amount, day, how, receipt number), the next amount and day, and where to pay. Never the reference, notes or who received it. Helpers get nothing.
- **0053 several phones (limit is 2 since 0060):** `shop_rev` has one row per shop. Every function that saves something calls `_touch(store)` first, so phones of one shop save one after the other (before: 33 of 40 bills failed when 5 phones saved the same items at once; after: 0 of 200). A new function that writes for a shop must do the same. The app sends `ask: true`; if the same bill (named customer: same items within 15 min; walk-in: same 2+ items, quantities and total within 3 min), payment (same person and amount, 15 min), supplier bill (3 days) or stock (15 min) exists, the server saves nothing and raises `same_bill`, `same_pay`, `same_receipt` or `same_stock` with the earlier entry in `details`; `same_ok: true` saves it anyway. Entries made offline cannot ask: they are saved and go on the "Check these" list. `shop_pulse()` is asked every 30 s by the open app: open orders and the change number; a new number makes open screens load again. Checks: `supabase/checks/five-phones-checks.sql`.
- **App errors** from shop and customer pages appear in Admin, Reports as "App error", once for each error and visit.

## Money (0032–0037)
- Tables: `plans`, `discounts`, `store_subscriptions` (one active per shop; old ones `replaced`), `payments` (paise, receipt numbers per financial year), `plan_requests`, `audit_log`, sponsor tables. RLS on all; shops read only through RPCs.
- `effective_plan(store)`: active paid subscription (including 7 grace days) → Pilot if the shop is a pilot → Free. Computed on read.
- `plan_check(store, what)`: `phone`, `receipt`, `ai`, `hear` against the plan's limits. Shop app: `my_plan()`, `request_plan()`.
- Admin (service role, via the admin function, every change audited): `admin_record_payment`, `admin_void_payment`, `admin_extend`, `admin_mark_pilot`, `admin_set_plan`, `admin_revenue`, sponsor functions (0037).
- Checks: `supabase/checks/plan-checks.sql` (now 29 checks; rolls itself back).

## Fast gates (0038, 21 Dec)
The voice, AI and login functions each make **one** database call before doing work, instead of 4–6:
- `hear_gate(budget_from, budget_sec, per_day)` and `ai_gate(what, per_hour)` run with the shop's own login token through PostgREST. They check the shop is active and the phone not removed, the Sarvam budget and 402 state, the plan limit (fail-open) and the rate limit. They return `{store}` or `{off|error, why}`.
- `login_finish(...)` (service role only) clears wrong-PIN counts, finds the shop, checks the phone limit (`{result:'phones'}` at the limit unless the owner chooses to replace the oldest phone), records the phone and returns the shop.
- Usage rows are written in the background after the answer is sent. If the gate itself fails, `hear` and `understand` answer 503 (busy) rather than run without a check.
- Log out ends only that phone's session (`scope=local`); the shop's other phone stays signed in.

## Pilot plans and tools (0040, 0041, 22 Dec)
- `my_plan()` returns the plan, where it came from (`paid`, `trial`, `pilot`, `free`), limits, features and today's use. `store_trials` holds the one free week.
- Every paid tool starts with `_need('<feature>')`, which raises `plan` (42501) when the shop's plan lacks it. The app only hides; the database decides. Exception: the history limit (21 or 14 days) is applied on screen only.
- Tools: `day_close`, `order_list`, `month_khata`, `damage_*`, `dead_stock`, `gullak_*`, `rate_alerts_*`, `asked_*`, `tools_today`.
- Checks: `supabase/checks/plan-checks.sql` (29) and `supabase/checks/tools-checks.sql` (24), rolled back.
- `supabase/live-only-functions.sql` holds functions that exist on the live project but in no migration. When rebuilding from zero: after 0011 (later files need it) and once more after the last migration (it also holds the newer live versions of three functions). On 22 Dec every function, column and access rule was compared with live: the same.

## Offline sync (0039, 21 Dec)
- `save_bill` takes `made_at` (phone time, trusted within 48 h) and returns `customer_id`; offline sales below zero stock or to a name that already exists add a `sync_flags` row.
- `pay_udhaar({customer_id, amount, client_key, made_at})`: retry-safe; the same amount for the same person within 15 min from offline adds a `dup_payment` flag.
- `open_flags()` lists open flags; `resolve_flag(id, 'set'|'remove'|'ok', value)` fixes one (set stock / undo the later payment / keep).
- Checks: `supabase/checks/offline-checks.sql` (14, rolled back).

## How to apply (history: first rollout of 0014–0018)
1. Apply migrations in the order in `supabase/migrations/_apply_order.txt`: 0014 bags, 0015 bills, 0016 login, 0017 assistant, 0018 admin. All additive and safe to re-run.
2. Deploy functions: `login` (after 0016), `admin` (after 0014 + 0016 + 0018).
3. Check afterwards: prices in `bag_products`, then place a test bag order from the TEST shop.

## New tables (all RLS on, no direct writes from the app)
| Table | Purpose | Who can read |
|---|---|---|
| bag_products | 3 branded bag packs: kind, name, pack_qty, price, cost | nobody directly (cost is secret); shops use `list_bag_products()`, admin uses service role |
| bag_orders | one order per shop, status new/confirmed/packed/dispatched/delivered/cancelled, address snapshot | own shop; admins |
| bag_order_lines | snapshot of name, qty (packs), price, cost | own shop (cost column hidden); admin via service role |
| login_fails | one row per wrong PIN (code + device hash) | service role only |
| login_alerts | "someone tried your PIN" | via `recent_login_alerts()` |
Changed: `bills.client_key` (unique per shop when set), `bill_lines.match_id`. `bag_requests` is untouched.

Seed prices are ASSUMPTIONS to verify with suppliers: compostable bag M pack of 100 sells 199 (cost 120); paper bag M printed pack of 50 sells 249 (cost 160); cotton printed bag pack of 10 sells 199 (cost 110). Change them in Admin (`bag_products_update`).

## Shop RPCs (authenticated)
- Bags: `list_bag_products()`, `place_bag_order({note,address,lines:[{product_id,qty}]})` returns id, `my_bag_orders()`, `cancel_bag_order(id)` (only while status is new).
- Bills: `save_bill(p)` now accepts `p.client_key` (any unique string per bill attempt); a repeat returns the same JSON as the first save. `undo_bill(id)` raises `too_old` after 30 minutes and takes back flavour counts (not below 0).
- Login: `recent_login_alerts()` returns the last 20 alerts (kind device_locked / shop_locked, device label, time).
- Assistant (read only, own shop, jsonb, India dates inclusive): ask_sales, ask_top_items, ask_slow_items, ask_low_stock, ask_item_stock, ask_customer_balance, ask_top_debtors, ask_customer_history, ask_supplier_due, ask_last_price, ask_cash_expected, ask_bill_count, ask_busiest_hour, ask_udhaar_collected, ask_profit_estimate (returns null: no item cost stored yet), ask_bill_search, ask_online_orders. Name lookups are fuzzy (contains or trigram similarity).
  - Low stock = stock 0 or less, or 3 days or fewer left at the last 14 days sales rate.
  - Cash expected = cash bills + all udhaar payments received that day (payment mode is not stored).

## Login lockout
Device id = short hash of IP + device label (raw IP never stored). 5 wrong PINs from one device lock that device for 10 minutes; 20 wrong PINs across all devices in 10 minutes lock the shop for 10 minutes. Each lock writes a `login_alerts` row. Success clears that device's count. Responses now also carry `scope: "device"|"shop"` when locked (extra field, old app ignores it). `reset_pin` also clears the device counts. 6-digit PIN and the 4 to 6 digit move are unchanged. Caveat: a shop whose phones share one IP and same label share a device count.

## Admin edge function (send `{action, ...}` with the admin's bearer token)
Existing and unchanged: bootstrap, list_stores, create_store, reset_pin, set_status, delete_store.
New:
- `overview` KPIs: shops total/active/paused, new shops 30d, bills and sales today/7d/30d, udhaar outstanding, AI calls 7d, `daily_sales_30d`, `top_shops_30d` (10).
- `shops_list`, `shop_detail {store_id}`, `usage_events` (counts by kind 7d/30d + daily).
- `bag_products_list`, `bag_products_update {id, price?, cost?, active?}`, `bag_orders_list {status?}`, `bag_order_set_status {id,status}`, `bag_margin_report` (revenue, cost, margin per kind per month, cancelled excluded).
- `requests`: bag_requests, item_requests, feature_interest counts.
- `export_csv {kind: shops|bills|bag_orders, from?, to?}` returns `{csv}` (dates YYYY-MM-DD India time; formula-looking cells are prefixed with an apostrophe).
Reports run in SQL functions `admin_*` (migration 0018) executable only by the service role.

## Assumptions and risks
- AI calls are counted from usage_events kinds ai, understand, ask, gemini, voice_ai. If the app logs a different kind, edit the list in 0018 (`admin_overview`).
- Live tables not in the repo (orders, suppliers, supplier_balances, item_requests, feature_interest, bag_requests) were assumed to have `store_id` (suppliers, orders, item_requests) and `created_at`; check on first run. 0017 and 0018 are SQL language functions parsed at create time, so a wrong column name fails the apply loudly, not silently.
- Not run against a database; syntax was checked by reading only. Apply to a branch or the TEST data first.
- save_bill/public_bill/undo_bill are full re-creations of the 0012/0002 definitions; diff them against live (`pg_get_functiondef`) before applying in case something changed after 0012.
- Old flavour counts for bills saved before 0015 are decremented by item catalog id or family (best effort).
