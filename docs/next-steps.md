# Next steps (updated 22 Dec 2026)

## Where things stand (21 Dec)
- Done since 1 Dec: rename to Digi Udyog; v2 look on every screen; customer online shop and khata pages; shop logo upload; plans and manual payments (Pilot free, Pilot Pro ₹99/month, 2 phones each); sponsored items; Sarvam speech within the ₹100 credit; speed work for old phones (front end and back end); a full detail pass on every screen.
- Done 21 Dec: money docs and checks (`supabase/checks/plan-checks.sql`, 20 checks pass).
- Done 21 Dec: offline version: bills and udhaar (bills, payments, new people) work with no net for up to a day, also after a restart, and sync once with the sale time; other screens say they need internet; a "Yeh dekh lein" card on Home when two phones clash (`docs/offline-plan.md`).
- Done 22 Dec: pilot plans (Pilot free, Pilot Plus ₹149/month) with limits and a free week; 10 shop tools; prices and wholesale words by voice; admin collections; second look at `/v2`.
- **Next: 3 to 5 real shops, one week, `/v2` next to the current look.** The design has had several rounds against made-up owners; another round will not teach us more. Watch three things: can they save a spoken udhaar bill unaided, do they come back on day 3, which look do they ask to keep.
- Then: fix what they hit. Distributor side about 4 months after the pilot starts ([distributor.md](distributor.md)).
- Items below marked done are kept for history; prices in the "Owner-only" line are the retired 30 Nov ones.


## During the submission review (to 2 Dec): freeze
Only invisible optimisations: speed, caching, bundle size, bug fixes that do not change what a user sees. No new screens, no copy changes, no logo change. Re-run `cd app && npx tsc -b && npx vitest run && npx vite build` before every push.

## Done 1 Dec
- Admin **Logs** tab: live activity feed of every logged event (voice bills heard vs saved, bills, returns, galla, stock, receipts, orders, AI calls, app opens) with filters, search, CSV, and a "voice accuracy" card (share of lines right first time).

## After 2 Dec, in this order
1. **Real-shop pilots (owner does the finding and onboarding, not coding).** 3-5 shops on Android + Chrome for a week. Read the logged "heard vs saved" data (`voice_save` events) and fix the top recognition errors first.
2. **Offline fallback, part 2.** The app shell already opens offline (service worker). Still to build: queue returns, udhaar payments and stock-in while offline with idempotent keys, a "will sync" banner, tests.
3. **Fix what pilots show.** Real phones (including an iPhone 6s), real prices, real udhaar flows. No new features until the top 10 problems are closed.
4. **Before any real shop** (owner decided to keep the admin password as is for now and handle these later after pilots): change the admin password; have the Terms and Conditions read by a lawyer; decide how a shop is onboarded (who gives the code and PIN).
5. ~~**Logo**~~: done (logo A, favicon and app icons updated).
6. **Later, only if pilots ask for it:** better speech recognition (Sarvam: now live within the ₹100 credit), daily WhatsApp summary, real payments for Plans (they are "coming soon" today), GST invoices, staff logins.

## Owner-only items
Find pilot shops; admin password; lawyer review; logo choice; decide if/when to turn on paid plans (prices on the Plans page: Dukaan 99 a month, Plus 249 a month, yearly 25% off).

## Open question for the owner
After the review, is the goal a competition result, real pilots, or both? Both is possible but pilots come first if the app is to survive real use.

## Upgrade ideas (all added 1 Dec; do after pilots unless noted)
- [ ] **Error log**: record crashes and failed saves from the shop's phone into the Logs tab (a shop that hits a bug otherwise just stops using the app).
- [x] **Offline saving** of bills and payments (done 21 Dec; returns and stock-in still need internet, by owner choice), with a "will sync" banner (app shell already works offline).
- [ ] **"Needs attention" list in admin**: shops with no bills for 3 days, many fixed voice lines, or failed saves.
- [ ] **Daily WhatsApp summary** to the owner: today's sales and who owes money.
- [ ] **Voice accuracy review**: weekly read of the "heard vs saved" log; fix top mistakes; add real mishearings as aliases.
- [ ] **Real prices check**: compare pilot shops' prices with the catalogue; update.
- [ ] **Interest follow-up**: contact shops that tapped "Mujhe chahiye" on Plans.
- [ ] **Better speech (Sarvam)**: only if pilots show Chrome recognition is the weak point (owner not trying it now).
- [ ] **Paid plans**: real payments and the Premium switch (Plans page is "coming soon" today).
- [ ] **GST invoices, staff logins, distributor ordering** (Plus plan): only if shops ask. Design written, awaiting approval: [docs/distributor.md](distributor.md).
- Merchant walkthrough (simulated, 19 Dec): [docs/merchant-walkthrough.md](merchant-walkthrough.md).
- [ ] **Move old styles** (`df7-pages.css`, NumberSheet) to the v2 look; audit screens for repeated text.
- [ ] **Show returns on the e-bill**; admin card for login alerts.
- [ ] **Owner-only**: find pilot shops; lawyer review of Terms; logo choice; change admin password (kept as is for now).
