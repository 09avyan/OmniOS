# Graph Report - OmniOS  (2026-12-26)

## Corpus Check
- 335 files · ~332,156 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 17 file(s) not represented in the graph (top: .woff2 8, (none) 5, .webmanifest 2)

## Summary
- 3264 nodes · 10449 edges · 129 communities (96 shown, 33 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 72 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fcbb7b7a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public.items
- Hisaab.tsx
- vitest
- public.stores
- Voice.tsx
- universe.ts
- Pages.tsx
- ui2/Home.tsx
- shop.ts
- desk/Money.tsx
- Today.tsx
- 0053_five_phones.sql
- parse.ts
- public.usage_events
- Admin.tsx
- store.tsx
- ItemSetup.tsx
- main.tsx
- build-universe.mjs
- Pilot PRO feature ideas (26 Dec 2026)
- errorFx
- Desk.tsx
- Reports.tsx
- OrderStatus.tsx
- 0065_net_limits.sql
- aisle.ts
- twice.ts
- build-aisles.mjs
- public.orders
- Barcode billing: plan (26 Dec 2026, a proposal, nothing built)
- listen
- Store.tsx
- assistant.ts
- 0041_pilot_tools.sql
- compilerOptions
- call
- package.json
- Tap
- compilerOptions
- Icon
- Till
- Desk.tsx
- admin/index.ts
- Pricing plan
- devDependencies
- 0049_shop_tools.sql
- Udhaar.tsx
- eslint.config.js
- login/index.ts
- load
- Distributor side: agreed plan (nothing built yet)
- Online shop: how it works
- README.md
- KEY
- Icon
- Ask-anything assistant ("Poochho") — plan
- Offline plan (built 21 Dec 2026)
- Digi Udyog
- 0036_sponsored.sql
- Monetisation plan: plans, payments, revenue, sponsored items
- ItemArt.tsx
- Backend notes (Supabase)
- Product
- Scan.tsx
- DESIGN.md — Digi Udyog v3 ("Clean counter")
- scripts
- KEY
- Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked.
- public.orders
- omnios
- commands.ts
- vite.config.ts
- ShopDetails
- Digi Udyog
- sw.js
- cust.ts
- cust.ts
- tsconfig.json
- vercel.json
- V2-CLASSES.md
- crash.ts
- `/v2` rebuilt from zero (22 Dec 2026)
- screens/Orders.tsx
- Design rules: no screen may look made by AI
- ui1/index.ts
- Merchant walkthrough — simulated, not real feedback
- Second look at `/v2`: three rounds (21–22 Dec 2026)
- order-push/index.ts
- soldBefore.test.ts
- i18n.tsx
- Digi Udyog: the product in one file
- ui1/index.ts
- live-only-functions.sql
- Next steps (25 Dec 2026)
- vite.config.ts
- supabase.ts
- docs/revenue.md — how Digi Udyog earns
- Ctx
- ui2/index.ts
- App.tsx
- homeLogic.ts
- 0044_undo.sql
- prefs.ts
- matchName
- barcode.ts
- Grab
- Tool
- navigate
- public.store_staff
- OwnerApp.tsx

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 167 edges
2. `public.stores` - 125 edges
3. `Tap()` - 124 edges
4. `navigate()` - 108 edges
5. `useT()` - 106 edges
6. `public.items` - 99 edges
7. `errorFx()` - 98 edges
8. `successFx()` - 95 edges
9. `rupees()` - 89 edges
10. `call()` - 89 edges

## Surprising Connections (you probably didn't know these)
- `The gaps` --references--> `loadShop()`  [INFERRED]
  docs/offline-plan.md → app/src/lib/shop.ts
- `useDelivery()` --indirect_call--> `staff()`  [INFERRED]
  app/src/lib/delivery.ts → supabase/functions/login/index.ts
- `ask()` --indirect_call--> `KEY()`  [INFERRED]
  supabase/functions/understand/index.ts → app/src/voice/flavour.ts
- `askName()` --calls--> `askText()`  [EXTRACTED]
  app/src/screens/Voice.tsx → app/src/components/ui.tsx
- `save()` --indirect_call--> `billLinePayload()`  [INFERRED]
  app/src/screens/Voice.tsx → app/src/voice/draft.ts

## Import Cycles
- 2-file cycle: `app/src/lib/basics.ts -> app/src/lib/i18n.tsx -> app/src/lib/basics.ts`

## Communities (129 total, 33 thin omitted)

### Community 0 - "public.items"
Cohesion: 0.05
Nodes (85): public.add_customer(), public.bill_customer(), public._customer(), public.day_summary(), public.public_balance(), public.set_bill_lang(), customers_name, public.add_stock() (+77 more)

### Community 1 - "Hisaab.tsx"
Cohesion: 0.09
Nodes (25): say(), Bar, bucketize(), clean(), Close, CloseInfo, day(), Galla() (+17 more)

### Community 2 - "vitest"
Cohesion: 0.07
Nodes (47): Shop, ShopMatchable, catalogIndex(), buildIndex(), DEV_DIGITS, ENG_ONES, ENG_TENS, FRACTION (+39 more)

### Community 3 - "public.stores"
Cohesion: 0.07
Nodes (57): public.stores, payments_campaign_idx, payments_paid_on_idx, payments_store_idx, public.app_settings, public.audit_log, public.discounts, public.next_receipt_no() (+49 more)

### Community 4 - "Voice.tsx"
Cohesion: 0.04
Nodes (92): MicProps, canScan(), nameHit(), newClientKey(), Customer, priceOf(), billText(), caseAsk() (+84 more)

### Community 5 - "universe.ts"
Cohesion: 0.05
Nodes (70): findCustomer(), pub, SItem, src, add(), aliasesOf(), autoHi(), build() (+62 more)

### Community 6 - "Pages.tsx"
Cohesion: 0.11
Nodes (30): CxNote(), LANGS, Stepper(), catalogOf(), Item, itemsWord(), nameOf(), price() (+22 more)

### Community 7 - "ui2/Home.tsx"
Cohesion: 0.09
Nodes (37): back(), Period, PeriodBar(), PeriodKey, periodOf(), rangeInstants(), All, KEEP (+29 more)

### Community 8 - "shop.ts"
Cohesion: 0.10
Nodes (33): attach(), Boot, bootAt(), BootRaw, fetchBoot(), loadShop(), num(), own (+25 more)

### Community 9 - "desk/Money.tsx"
Cohesion: 0.08
Nodes (50): Billing, CYCLE, Discounts(), Due, LIMITS, OPEN_LIMIT, PAID_PLANS, PaidRow (+42 more)

### Community 10 - "Today.tsx"
Cohesion: 0.09
Nodes (38): Chart(), active(), add(), before(), daily(), M, MEASURES, n() (+30 more)

### Community 11 - "0053_five_phones.sql"
Cohesion: 0.11
Nodes (20): public._lines_key(), public._rev_stmt(), public.shop_rev, public._touch(), public._twin(), public._twin_receipt(), public._twin_stock(), rev_customers (+12 more)

### Community 12 - "parse.ts"
Cohesion: 0.04
Nodes (73): listReader(), qtyFor(), Matchable, BRAND_RE, BRANDS, CASE_WORDS, CaseWord, correct() (+65 more)

### Community 13 - "public.usage_events"
Cohesion: 0.06
Nodes (47): public.admin_analytics2(), public.usage_events, public.device_ping(), public.device_revoke(), public.my_store_id(), public.store_devices, store_devices_store, bag_order_lines_order_idx (+39 more)

### Community 14 - "Admin.tsx"
Cohesion: 0.08
Nodes (30): Admin(), AdminLogin(), submit(), signOut(), useAdmin(), Dashboard(), act(), refresh() (+22 more)

### Community 15 - "store.tsx"
Cohesion: 0.17
Nodes (16): deviceKey(), deviceLabel(), LoginResult, storeLogin(), clearIfGone(), rememberShop(), shopKeys(), Ctx (+8 more)

### Community 16 - "ItemSetup.tsx"
Cohesion: 0.23
Nodes (9): AISLES, Have, ItemSetup(), money(), New, Picker(), Mine(), own() (+1 more)

### Community 17 - "main.tsx"
Cohesion: 0.17
Nodes (5): Safe, DESK, ADMIN, iosOld, start()

### Community 18 - "build-universe.mjs"
Cohesion: 0.07
Nodes (25): aliasEnc(), align(), body, CH(), dedupe(), dedupeV(), ens, hash (+17 more)

### Community 19 - "Pilot PRO feature ideas (26 Dec 2026)"
Cohesion: 0.11
Nodes (17): Ask each shop (no app, no pitch), Counter helper (the strongest signal), Evidence, Fear and paperwork, Launch: parcel point (42) and local demand (41), Loan sales record (39), More sales, new kinds, Needs many shops or a partner (after the pilot) (+9 more)

### Community 20 - "errorFx"
Cohesion: 0.07
Nodes (83): NumberSheet(), askPick(), askText(), pushAsk(), Sheet(), toast(), rupees(), buzz() (+75 more)

### Community 21 - "Desk.tsx"
Cohesion: 0.05
Nodes (82): num(), PilotRow, Adverts(), to(), Results(), Billing, Codes(), Collect() (+74 more)

### Community 22 - "Reports.tsx"
Cohesion: 0.10
Nodes (32): csvCell(), saveFile(), csv(), csv(), csv(), csv(), csv(), moneyCsv() (+24 more)

### Community 23 - "OrderStatus.tsx"
Cohesion: 0.09
Nodes (50): BILL_T, BillCard(), BillData, BillLine, billMessage(), CAT, L3, units (+42 more)

### Community 24 - "0065_net_limits.sql"
Cohesion: 0.13
Nodes (14): public.my_usual(), public._opens_day(), public._order_new(), public.shop_details_get(), public.shop_details_set(), a_phone_10, net_guard, net_hits_k_at (+6 more)

### Community 25 - "aisle.ts"
Cohesion: 0.10
Nodes (32): alike(), brandsIn(), byName(), I, packsOf(), perWhole(), sizeNum(), splitSize() (+24 more)

### Community 26 - "twice.ts"
Cohesion: 0.25
Nodes (8): Lang, rpc, agoWord(), Err, Kind, Twin, twinOf(), twinText()

### Community 27 - "build-aisles.mjs"
Cohesion: 0.13
Nodes (18): AISLE, aisle(), all, by, FLAVOUR, guess(), has, { items } (+10 more)

### Community 28 - "public.orders"
Cohesion: 0.06
Nodes (41): public.customer_edit_order(), public.order_line_available(), public.request_item(), bill_lines_bill_id_idx, bill_lines_item_id_idx, bills_customer_id_idx, bills_order_id_idx, item_aliases_item_id_idx (+33 more)

### Community 29 - "Barcode billing: plan (26 Dec 2026, a proposal, nothing built)"
Cohesion: 0.29
Nodes (7): Barcode billing: plan (26 Dec 2026), Decided by the owner (26 Dec 2026), How it works, MRP rules, Order of work, Weakest points first, What the shopkeeper sees

### Community 30 - "listen"
Cohesion: 0.11
Nodes (21): addSegment(), combineAlternatives(), key(), listen(), all(), commit(), finish(), startOne() (+13 more)

### Community 31 - "Store.tsx"
Cohesion: 0.09
Nodes (43): Tab, addMine(), get(), getJson(), put(), readSearches(), saveCart(), saveSearches() (+35 more)

### Community 32 - "assistant.ts"
Cohesion: 0.13
Nodes (21): addDays(), entity(), EXAMPLES, HI, hi(), Intent, iso(), lastDays() (+13 more)

### Community 33 - "0041_pilot_tools.sql"
Cohesion: 0.07
Nodes (42): public.pay_supplier(), supplier_entries_supplier_id_idx, public.ask_supplier_due(), asked_items_item_idx, asked_items_store_idx, damage_items_item_idx, damage_items_store_idx, damage_items_supplier_idx (+34 more)

### Community 34 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 35 - "call"
Cohesion: 0.04
Nodes (88): A2, An, Analytics(), Daily(), DAYS, Deep(), Heat(), hr() (+80 more)

### Community 36 - "package.json"
Cohesion: 0.14
Nodes (19): dependencies, @fontsource/anek-devanagari@^5.3.1, @fontsource/ibm-plex-sans-devanagari@^5.3.1, @fontsource-variable/figtree@^5.3.1, preact@^11.3.0, qrcode@^1.5.4, @supabase/postgrest-js@^2.119.2, @supabase/supabase-js@^2.119.2 (+11 more)

### Community 37 - "Tap"
Cohesion: 0.08
Nodes (37): Caught, caughtFrom(), daysSince(), ItemCatcher(), payloadOf(), run(), saidParam(), useTool() (+29 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 40 - "Icon"
Cohesion: 0.07
Nodes (37): Clip, hear(), hearOn(), markClash(), offUntil(), record(), gated(), go() (+29 more)

### Community 42 - "Desk.tsx"
Cohesion: 0.07
Nodes (35): easyPin(), Shop, At, Find(), fromHash(), NAV, Shell(), go() (+27 more)

### Community 43 - "admin/index.ts"
Cohesion: 0.15
Nodes (8): BAG_STATUS, BROWSE, cors, db, fail(), json(), rpc(), toCsv()

### Community 44 - "Pricing plan"
Cohesion: 0.09
Nodes (23): 10.1 What is real today (checked in the code), 10.2 The weakest points (advisor view), 10.3 Rules proposed (to confirm), 10.4 Owner answers (16 Dec), 10. Subscription details: plan for when payments switch on (16 Dec 2026) — NOT BUILT, 1. What each shop costs us (so price never loses money), 2. Plans we tested, 3. Three very different merchants (simulated reactions) (+15 more)

### Community 45 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint@^10.17.0, @types/qrcode@^1.5.5, @types/react@^19.1.2, @types/react-dom@^19.1.2, typescript@~6.0.0, vite@^8.4.5, vitest@^5.1.2 (+6 more)

### Community 47 - "0049_shop_tools.sql"
Cohesion: 0.14
Nodes (17): item_codes_code, item_codes_item, line_cost, public.code_guess(), public.code_save(), public.codes_all(), public.expiries, public.expiry_add() (+9 more)

### Community 48 - "Udhaar.tsx"
Cohesion: 0.05
Nodes (59): Chips(), SortBy(), NetNote(), billTotal(), enqueue(), enqueueBill(), flushQueue(), mark() (+51 more)

### Community 49 - "eslint.config.js"
Cohesion: 0.18
Nodes (10): @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.8, globals@^17.15.0, typescript-eslint@^8.76.0, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 50 - "login/index.ts"
Cohesion: 0.31
Nodes (14): cors, deviceHash(), insert(), json(), legacyPassword(), login(), rest(), sessionIdOf() (+6 more)

### Community 51 - "load"
Cohesion: 0.67
Nodes (4): lineHit(), load(), pick(), rank()

### Community 52 - "Distributor side: agreed plan (nothing built yet)"
Cohesion: 0.22
Nodes (9): Data (new tables, all with row-level security), Decided by the owner, Distributor side: agreed plan (nothing built yet), Goal, Later, Risks, Start signal, Version 1, step by step (+1 more)

### Community 53 - "Online shop: how it works"
Cohesion: 0.18
Nodes (11): Built on 25 Dec 2026 (migration 0058), Home delivery: built in part, HIDDEN (25 Dec 2026, migrations 0060 to 0063), How customers find it, Online shop: how it works, Order of work, Plan: the full order, step by step (25 Dec 2026; mostly built, see above), Reaching the shop without the QR (25 Dec 2026, migration 0059), The flow we want (+3 more)

### Community 55 - "KEY"
Cohesion: 0.05
Nodes (31): cached, authed(), bucket(), current(), invoke(), nearExpiry(), refresh(), save() (+23 more)

### Community 56 - "Icon"
Cohesion: 0.06
Nodes (68): Banner(), itemName(), Done(), Icon(), Logo(), P, Ask, AskHost() (+60 more)

### Community 57 - "Ask-anything assistant ("Poochho") — plan"
Cohesion: 0.29
Nodes (6): Ask-anything assistant ("Poochho") — plan, Build order, How it works, Phase 2 (actions, later), Question types (first set), Safety

### Community 58 - "Offline plan (built 21 Dec 2026)"
Cohesion: 0.22
Nodes (8): Build (5 steps), Checks (done = all pass), Not in this plan, Offline plan (built 21 Dec 2026), Result (21 Dec, all checks pass), Risks, The gaps, What already works (checked in code)

### Community 59 - "Digi Udyog"
Cohesion: 0.33
Nodes (6): Digi Udyog, For developers, How it is built, Run with Docker, What works today, Where things are

### Community 60 - "0036_sponsored.sql"
Cohesion: 0.20
Nodes (17): public.my_sponsored(), public.sponsor_brands, public.sponsor_campaign_items, public.sponsor_campaigns, public.sponsor_event(), public.sponsor_events, public.sponsor_store_optouts, public._sponsored() (+9 more)

### Community 61 - "Monetisation plan: plans, payments, revenue, sponsored items"
Cohesion: 0.20
Nodes (9): 0. Owner answers (20 Dec) that change the brief, 1. Conflicts with the code (and what I'll do), 2. Data model (migrations 0032–0036, additive, safe to re-run, RLS on all), 3. Edge functions, 4. Screens, 5. Entitlement map (as built on 20 Dec; today's limits are in docs/pricing.md), 6. Build order (app keeps working after each step), 7. Risks [judgement] (+1 more)

### Community 62 - "ItemArt.tsx"
Cohesion: 0.09
Nodes (30): pics(), AddKey(), Card(), CatPic(), CatPic2(), other(), hasPhoto(), Shop (+22 more)

### Community 63 - "Backend notes (Supabase)"
Cohesion: 0.14
Nodes (14): Added on 24 Dec 2026 (0048–0053), Added on 25 Dec 2026 (0060), Admin edge function (send `{action, ...}` with the admin's bearer token), Assumptions and risks, Backend notes (Supabase), Fast gates (0038, 21 Dec), How to apply (history: first rollout of 0014–0018), Login lockout (+6 more)

### Community 64 - "Product"
Cohesion: 0.22
Nodes (8): Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose, Users

### Community 65 - "Scan.tsx"
Cohesion: 0.11
Nodes (38): PlusNote(), rsPaise(), usePlusPrice(), DELIVERY, Say, useL(), downs, offerFor() (+30 more)

### Community 67 - "DESIGN.md — Digi Udyog v3 ("Clean counter")"
Cohesion: 0.29
Nodes (7): Colour, DESIGN.md — Digi Udyog v3 ("Clean counter"), Motion, Principles (what made it pass), Screens (built), Shape & touch, Type

### Community 69 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, preview, test, universe

### Community 71 - "Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked."
Cohesion: 0.12
Nodes (16): 23 Dec 2026: shop app round, 24 Dec 2026: all three sides redesigned again (owner), 24 Dec 2026, evening (owner), 24 Dec 2026, later the same day (owner), 25 Dec 2026, evening (owner), 25 Dec 2026, night (owner), Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked., Login security (23 Nov 2026) (+8 more)

### Community 73 - "public.orders"
Cohesion: 0.07
Nodes (35): public.request_status(), public.hear_gate(), public.sarvam_seconds(), flood_lines, flood_orders, flood_requests, public._flood_guard(), public.shop_pulse() (+27 more)

### Community 74 - "omnios"
Cohesion: 0.33
Nodes (5): build, ports, restart, services, omnios

### Community 76 - "commands.ts"
Cohesion: 0.31
Nodes (8): itemsIn(), DROP, flat(), itemsSaid(), isDrop(), keepNum(), Rule, RULES

### Community 77 - "vite.config.ts"
Cohesion: 0.12
Nodes (16): Act, Brand, Campaign, CampaignForm(), save(), Item, List, nameOf() (+8 more)

### Community 78 - "ShopDetails"
Cohesion: 0.16
Nodes (15): SUPABASE_KEY, SUPABASE_URL, makeLogo(), changed(), Details, Form, formOf(), mobile() (+7 more)

### Community 79 - "Digi Udyog"
Cohesion: 0.25
Nodes (7): Commands (run in `app/`), Digi Udyog, Not obvious from the code, Saving usage (owner's priority), Shipping, Standing reminder (owner), Working style

### Community 81 - "cust.ts"
Cohesion: 0.09
Nodes (31): addSearch(), airy(), Cart, cartKey(), CAT, changedPrices(), hit(), Kept (+23 more)

### Community 82 - "cust.ts"
Cohesion: 0.09
Nodes (38): at(), CAT, CAT_GROUPS, CAT_ORDER, clockIn(), dayName(), hourText(), M (+30 more)

### Community 93 - "crash.ts"
Cohesion: 0.39
Nodes (5): report(), safePath(), sent, watchErrors(), worth()

### Community 94 - "`/v2` rebuilt from zero (22 Dec 2026)"
Cohesion: 0.29
Nodes (7): Measured, Real feedback from the owner, same day, Round 1: three quiet sketches, Round 2 and 3: objections and fixes, Scores [guessing], Second round of real feedback from the owner (22 Dec 2026), `/v2` rebuilt from zero (22 Dec 2026)

### Community 95 - "screens/Orders.tsx"
Cohesion: 0.05
Nodes (94): backWord(), useDelivery(), Alert, arrivals, check(), countPhones(), Counts, counts (+86 more)

### Community 96 - "Design rules: no screen may look made by AI"
Cohesion: 0.20
Nodes (10): Admin, `/v2/admin` (`app/src/screens/desk/desk.css`), Customer pages, `/s /o /b /k` (`app/src/ui2/customer.css`), Design rules: no screen may look made by AI, Do instead, First look, Measures every screen must pass, Never use, Shopkeeper app, `/` (`app/src/ui2/shop.css`) (+2 more)

### Community 97 - "ui1/index.ts"
Cohesion: 0.25
Nodes (4): @fontsource/hanken-grotesk@^5.3.0, @fontsource/martel-sans@^5.3.1, @fontsource/hanken-grotesk, @fontsource/martel-sans

### Community 98 - "Merchant walkthrough — simulated, not real feedback"
Cohesion: 0.20
Nodes (10): Fixed today, Measured (facts), Measured (facts), Merchant walkthrough — simulated, not real feedback, Not done / next (ranked), Ratings (judgement) [guessing], Round 2 — after the second batch of changes (same day), Still open (+2 more)

### Community 99 - "Second look at `/v2`: three rounds (21–22 Dec 2026)"
Cohesion: 0.33
Nodes (6): Measured, Round 1: three ideas, pick one, Round 2: the finish, Round 3: every screen, real tasks, Scores [guessing], Second look at `/v2`: three rounds (21–22 Dec 2026)

### Community 100 - "order-push/index.ts"
Cohesion: 0.36
Nodes (9): b64(), EC, Keys, keys(), read(), rest(), send(), SVC (+1 more)

### Community 102 - "i18n.tsx"
Cohesion: 0.16
Nodes (16): ShopMark(), BAR, CALL, notifyFx(), ring(), setSound(), soundEnabled(), TUNE (+8 more)

### Community 103 - "Digi Udyog: the product in one file"
Cohesion: 0.25
Nodes (8): Digi Udyog: the product in one file, Later, Others in this field, Risks, The idea, The item list ("Universe"), The problem, Words

### Community 104 - "ui1/index.ts"
Cohesion: 0.15
Nodes (15): Brand, Campaign, Form(), save(), Item, Known, List, nameOf() (+7 more)

### Community 106 - "live-only-functions.sql"
Cohesion: 0.15
Nodes (7): public.briefing(), public.order_action(), public.request_bags(), public.set_stock(), public.set_store_slug(), public.stock_check(), public.want_feature()

### Community 107 - "Next steps (25 Dec 2026)"
Cohesion: 0.29
Nodes (7): In work: start here in a new chat, Later, if shops ask, Next steps (25 Dec 2026), Now, Only the owner can do, To do later: home delivery with staff accounts (all of it hidden until finished, owner 25 Dec), Waiting for the owner

### Community 110 - "supabase.ts"
Cohesion: 0.10
Nodes (22): BACK, DState, loadDelivery(), mapUrl(), setDelivery(), Staff, subs, tell() (+14 more)

### Community 111 - "docs/revenue.md — how Digi Udyog earns"
Cohesion: 0.50
Nodes (4): 1. Current / planned (Phase 1), 2. Future, 3. Recommended order (proposal, 23 Dec 2026; waiting for the owner), docs/revenue.md — how Digi Udyog earns

### Community 114 - "App.tsx"
Cohesion: 0.22
Nodes (14): Admin, App(), BalancePage, BillPage, Desk, FindShop, OrderPage, OwnerApp (+6 more)

### Community 116 - "homeLogic.ts"
Cohesion: 0.31
Nodes (7): Bar, dayPhase(), DayPt, istDay(), Phase, vsYesterday(), weekBars()

### Community 120 - "prefs.ts"
Cohesion: 0.32
Nodes (6): applyTheme(), get(), setTheme(), Theme, theme(), UNDO_MS

### Community 121 - "matchName"
Cohesion: 0.13
Nodes (16): withVariant(), norm(), isGeneric(), BY_WORD, Kind, kindChoices(), kindOf(), KINDS (+8 more)

### Community 124 - "Grab"
Cohesion: 1.00
Nodes (3): Grab(), end(), put()

### Community 145 - "navigate"
Cohesion: 0.11
Nodes (33): plan(), historyFrom(), depth(), goBack(), navigate(), speechSupported(), clock(), dayWord() (+25 more)

### Community 146 - "public.store_staff"
Cohesion: 0.08
Nodes (29): public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.login_attempts, login_alerts_store_idx, login_fails_code_at_idx, login_fails_dev_idx (+21 more)

### Community 159 - "OwnerApp.tsx"
Cohesion: 0.08
Nodes (46): NeedsNet(), ToastHost(), savedLang(), I18nProvider(), AllReceipts, AskedList, Aur, Bags (+38 more)

## Knowledge Gaps
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `loadShop()` connect `shop.ts` to `vitest`, `Voice.tsx`, `universe.ts`, `errorFx`, `listen`, `Tap`, `Udhaar.tsx`, `load`, `Icon`, `Offline plan (built 21 Dec 2026)`, `ItemArt.tsx`, `Scan.tsx`, `navigate`?**
  _High betweenness centrality (0.098) - this node is a cross-community bridge._
- **Should `public.items` be split into smaller, more focused modules?**
  _Cohesion score 0.045244344456942885 - nodes in this community are weakly interconnected._
- **Why does `The gaps` connect `Offline plan (built 21 Dec 2026)` to `shop.ts`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **Should `Hisaab.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09247311827956989 - nodes in this community are weakly interconnected._
- **Should `vitest` be split into smaller, more focused modules?**
  _Cohesion score 0.0689484126984127 - nodes in this community are weakly interconnected._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.06903622693096377 - nodes in this community are weakly interconnected._
- **Should `Voice.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.043013815695769834 - nodes in this community are weakly interconnected._