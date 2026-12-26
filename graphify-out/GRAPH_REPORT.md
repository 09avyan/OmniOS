# Graph Report - OmniOS  (2026-12-26)

## Corpus Check
- 336 files · ~332,566 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 17 file(s) not represented in the graph (top: .woff2 8, (none) 5, .webmanifest 2)

## Summary
- 3268 nodes · 10472 edges · 130 communities (95 shown, 35 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 73 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bba4b2e6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public.items
- ref_react
- shop.ts
- public.stores
- draft.ts
- universe.ts
- Basket.tsx
- Sponsored.tsx
- flavour.ts
- desk/Money.tsx
- Today.tsx
- 0053_five_phones.sql
- parse.ts
- public.usage_events
- Admin.tsx
- record
- Voice.tsx
- main.tsx
- build-universe.mjs
- Pilot PRO feature ideas (26 Dec 2026)
- errorFx
- Desk.tsx
- Reports.tsx
- OrderStatus.tsx
- 0065_net_limits.sql
- aisle.ts
- push.ts
- build-aisles.mjs
- public.orders
- Barcode billing: plan (26 Dec 2026, a proposal, nothing built)
- listen
- StorePage
- assistant.ts
- 0041_pilot_tools.sql
- compilerOptions
- useLoad
- package.json
- parseItems
- compilerOptions
- Icon
- Till
- Shops.tsx
- admin/index.ts
- Pricing plan
- devDependencies
- 0049_shop_tools.sql
- offlineQueue.ts
- Adverts.tsx
- login/index.ts
- match.ts
- Distributor side: agreed plan (nothing built yet)
- Online shop: how it works
- README.md
- understand/index.ts
- rupees
- Ask-anything assistant ("Poochho") — plan
- Offline plan (built 21 Dec 2026)
- Digi Udyog
- 0036_sponsored.sql
- Monetisation plan: plans, payments, revenue, sponsored items
- ItemArt.tsx
- Backend notes (Supabase)
- Product
- ui2/Plans.tsx
- DESIGN.md — Digi Udyog v3 ("Clean counter")
- scripts
- useBrief
- Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked.
- public.orders
- omnios
- normalize.ts
- vite.config.ts
- ShopDetails.tsx
- Digi Udyog
- sw.js
- store/Home.tsx
- cust.ts
- tsconfig.json
- vercel.json
- V2-CLASSES.md
- Store.tsx
- `/v2` rebuilt from zero (22 Dec 2026)
- screens/Orders.tsx
- Design rules: no screen may look made by AI
- SalesChart
- Merchant walkthrough — simulated, not real feedback
- Second look at `/v2`: three rounds (21–22 Dec 2026)
- order-push/index.ts
- hear/index.ts
- Settings.tsx
- Digi Udyog: the product in one file
- ui1/index.ts
- live-only-functions.sql
- Next steps (25 Dec 2026)
- Clip
- Rec
- Ctx
- docs/revenue.md — how Digi Udyog earns
- Ctx
- ui2/index.ts
- App.tsx
- Grab
- splitQty
- 0044_undo.sql
- KEY
- eslint.config.js
- Tool
- i18n.tsx
- navigate
- public.store_staff
- OwnerApp.tsx

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 168 edges
2. `Tap()` - 126 edges
3. `public.stores` - 125 edges
4. `navigate()` - 108 edges
5. `useT()` - 106 edges
6. `public.items` - 99 edges
7. `errorFx()` - 97 edges
8. `successFx()` - 95 edges
9. `call()` - 89 edges
10. `rupees()` - 88 edges

## Surprising Connections (you probably didn't know these)
- `The gaps` --references--> `loadShop()`  [INFERRED]
  docs/offline-plan.md → app/src/lib/shop.ts
- `ask()` --indirect_call--> `KEY()`  [INFERRED]
  supabase/functions/understand/index.ts → app/src/voice/flavour.ts
- `useDelivery()` --indirect_call--> `staff()`  [INFERRED]
  app/src/lib/delivery.ts → supabase/functions/login/index.ts
- `dayLabel()` --calls--> `dayWord()`  [EXTRACTED]
  app/src/screens/Bills.tsx → app/src/lib/when.ts
- `gapText()` --calls--> `rupees()`  [EXTRACTED]
  app/src/screens/Hisaab.tsx → app/src/lib/basics.ts

## Import Cycles
- 2-file cycle: `app/src/lib/basics.ts -> app/src/lib/i18n.tsx -> app/src/lib/basics.ts`

## Communities (130 total, 35 thin omitted)

### Community 0 - "public.items"
Cohesion: 0.05
Nodes (85): public.add_customer(), public.bill_customer(), public._customer(), public.day_summary(), public.public_balance(), public.set_bill_lang(), customers_name, public.add_stock() (+77 more)

### Community 1 - "ref_react"
Cohesion: 0.05
Nodes (59): itemName(), say(), back(), Period, PeriodBar(), PeriodKey, periodOf(), rangeInstants() (+51 more)

### Community 2 - "shop.ts"
Cohesion: 0.08
Nodes (40): attach(), Boot, bootAt(), BootRaw, fetchBoot(), loadShop(), num(), own (+32 more)

### Community 3 - "public.stores"
Cohesion: 0.07
Nodes (57): public.stores, payments_campaign_idx, payments_paid_on_idx, payments_store_idx, public.app_settings, public.audit_log, public.discounts, public.next_receipt_no() (+49 more)

### Community 4 - "draft.ts"
Cohesion: 0.07
Nodes (48): Customer, findCustomer(), priceOf(), Shop, buildDraft(), caseSize(), distinctItems(), Draft (+40 more)

### Community 5 - "universe.ts"
Cohesion: 0.06
Nodes (52): pub, SItem, src, add(), aliasesOf(), autoHi(), buildRow(), fetchFile() (+44 more)

### Community 6 - "Basket.tsx"
Cohesion: 0.21
Nodes (13): changedPrices(), nameOk(), phoneOk(), Seen, wipeMe(), phoneMsg(), Basket(), Fields() (+5 more)

### Community 7 - "Sponsored.tsx"
Cohesion: 0.12
Nodes (16): Sponsored, Brand, Campaign, CampaignForm(), save(), Item, List, nameOf() (+8 more)

### Community 8 - "flavour.ts"
Cohesion: 0.18
Nodes (16): withVariant(), norm(), own(), chooseFlavour(), counts(), famCache, familyMembers(), FlavourChoice (+8 more)

### Community 9 - "desk/Money.tsx"
Cohesion: 0.08
Nodes (48): Billing, CYCLE, Discounts(), Due, LIMITS, OPEN_LIMIT, PAID_PLANS, PaidRow (+40 more)

### Community 10 - "Today.tsx"
Cohesion: 0.09
Nodes (38): Chart(), active(), add(), before(), daily(), M, MEASURES, n() (+30 more)

### Community 11 - "0053_five_phones.sql"
Cohesion: 0.11
Nodes (20): public._lines_key(), public._rev_stmt(), public.shop_rev, public._touch(), public._twin(), public._twin_receipt(), public._twin_stock(), rev_customers (+12 more)

### Community 12 - "parse.ts"
Cohesion: 0.05
Nodes (64): catalogIndex(), Matchable, MatchIndex, matchName(), readNumber(), ADDRESS, baseAmt(), CUSTOMER_TAIL (+56 more)

### Community 13 - "public.usage_events"
Cohesion: 0.06
Nodes (47): public.admin_analytics2(), public.usage_events, public.device_ping(), public.device_revoke(), public.my_store_id(), public.store_devices, store_devices_store, bag_order_lines_order_idx (+39 more)

### Community 14 - "Admin.tsx"
Cohesion: 0.08
Nodes (33): Admin(), AdminLogin(), submit(), signOut(), useAdmin(), Dashboard(), act(), refresh() (+25 more)

### Community 15 - "record"
Cohesion: 0.22
Nodes (8): record(), gated(), go(), hold(), length(), release(), play(), makeVad()

### Community 16 - "Voice.tsx"
Cohesion: 0.04
Nodes (84): billMessage(), MicProps, tapFx(), hear(), hearOn(), markClash(), offUntil(), shopNow() (+76 more)

### Community 17 - "main.tsx"
Cohesion: 0.13
Nodes (11): Safe, savedLang(), report(), safePath(), sent, watchErrors(), worth(), DESK (+3 more)

### Community 18 - "build-universe.mjs"
Cohesion: 0.08
Nodes (25): aliasEnc(), align(), body, CH(), dedupe(), dedupeV(), ens, hash (+17 more)

### Community 19 - "Pilot PRO feature ideas (26 Dec 2026)"
Cohesion: 0.11
Nodes (17): Ask each shop (no app, no pitch), Counter helper (the strongest signal), Evidence, Fear and paperwork, Launch: parcel point (42) and local demand (41), Loan sales record (39), More sales, new kinds, Needs many shops or a partner (after the pilot) (+9 more)

### Community 20 - "errorFx"
Cohesion: 0.06
Nodes (82): NotFound(), toast(), buzz(), errorFx(), successFx(), tone(), enqueuePay(), isOffline() (+74 more)

### Community 21 - "Desk.tsx"
Cohesion: 0.05
Nodes (81): num(), PilotRow, Adverts(), to(), Results(), ItemSetup(), Billing, Codes() (+73 more)

### Community 22 - "Reports.tsx"
Cohesion: 0.10
Nodes (32): csvCell(), saveFile(), csv(), csv(), csv(), csv(), csv(), moneyCsv() (+24 more)

### Community 23 - "OrderStatus.tsx"
Cohesion: 0.10
Nodes (46): BILL_T, BillCard(), BillData, BillLine, CAT, L3, units, BACK (+38 more)

### Community 24 - "0065_net_limits.sql"
Cohesion: 0.13
Nodes (14): public.my_usual(), public._opens_day(), public._order_new(), public.shop_details_get(), public.shop_details_set(), a_phone_10, net_guard, net_hits_k_at (+6 more)

### Community 25 - "aisle.ts"
Cohesion: 0.15
Nodes (25): alike(), brandsIn(), byName(), I, packsOf(), perWhole(), sizeNum(), splitSize() (+17 more)

### Community 26 - "push.ts"
Cohesion: 0.40
Nodes (9): minsLeft(), able(), keyBytes(), pushOff(), pushOn(), pushRefresh(), pushState(), saveLang() (+1 more)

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
Cohesion: 0.16
Nodes (11): addSegment(), combineAlternatives(), key(), all(), commit(), finish(), startOne(), text() (+3 more)

### Community 31 - "StorePage"
Cohesion: 0.08
Nodes (44): addMine(), addShop(), cartKey(), CAT, get(), getJson(), Kept, kept() (+36 more)

### Community 32 - "assistant.ts"
Cohesion: 0.11
Nodes (26): addDays(), entity(), EXAMPLES, HI, hi(), Intent, iso(), lastDays() (+18 more)

### Community 33 - "0041_pilot_tools.sql"
Cohesion: 0.07
Nodes (42): public.pay_supplier(), supplier_entries_supplier_id_idx, public.ask_supplier_due(), asked_items_item_idx, asked_items_store_idx, damage_items_item_idx, damage_items_store_idx, damage_items_supplier_idx (+34 more)

### Community 34 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 35 - "useLoad"
Cohesion: 0.04
Nodes (100): A2, An, Analytics(), Daily(), DAYS, Deep(), Heat(), hr() (+92 more)

### Community 36 - "package.json"
Cohesion: 0.14
Nodes (19): dependencies, @fontsource/anek-devanagari@^5.3.1, @fontsource/ibm-plex-sans-devanagari@^5.3.1, @fontsource-variable/figtree@^5.3.1, preact@^11.3.0, qrcode@^1.5.4, @supabase/postgrest-js@^2.119.2, @supabase/supabase-js@^2.119.2 (+11 more)

### Community 37 - "parseItems"
Cohesion: 0.19
Nodes (16): read(), itemsIn(), isSure(), extendsOnly(), line(), lineOf(), same(), unitOf() (+8 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 40 - "Icon"
Cohesion: 0.06
Nodes (67): Done(), Chips(), SortBy(), Icon(), Logo(), P, NumberSheet(), Ask (+59 more)

### Community 42 - "Shops.tsx"
Cohesion: 0.08
Nodes (31): easyPin(), Act, Shop, At, Find(), NAV, Health, HEALTH (+23 more)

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

### Community 48 - "offlineQueue.ts"
Cohesion: 0.16
Nodes (20): NetNote(), billTotal(), enqueue(), enqueueBill(), flushQueue(), mark(), pendingEffects(), QKind (+12 more)

### Community 49 - "Adverts.tsx"
Cohesion: 0.15
Nodes (15): Brand, Campaign, Form(), save(), Item, Known, List, nameOf() (+7 more)

### Community 50 - "login/index.ts"
Cohesion: 0.31
Nodes (14): cors, deviceHash(), insert(), json(), legacyPassword(), login(), rest(), sessionIdOf() (+6 more)

### Community 51 - "match.ts"
Cohesion: 0.25
Nodes (10): bigrams(), Candidate, counts, dice(), Entry, gramsOf(), lookUp(), orders() (+2 more)

### Community 52 - "Distributor side: agreed plan (nothing built yet)"
Cohesion: 0.22
Nodes (9): Data (new tables, all with row-level security), Decided by the owner, Distributor side: agreed plan (nothing built yet), Goal, Later, Risks, Start signal, Version 1, step by step (+1 more)

### Community 53 - "Online shop: how it works"
Cohesion: 0.18
Nodes (11): Built on 25 Dec 2026 (migration 0058), Home delivery: built in part, HIDDEN (25 Dec 2026, migrations 0060 to 0063), How customers find it, Online shop: how it works, Order of work, Plan: the full order, step by step (25 Dec 2026; mostly built, see above), Reaching the shop without the QR (25 Dec 2026, migration 0059), The flow we want (+3 more)

### Community 55 - "understand/index.ts"
Cohesion: 0.17
Nodes (10): ask(), cors, json(), KHATA_SCHEMA, log(), RECEIPT_SCHEMA, sarvamText(), SCHEMA (+2 more)

### Community 56 - "rupees"
Cohesion: 0.07
Nodes (47): rupees(), All, KEEP, Mark, markedAt(), read(), setMark(), canUndo() (+39 more)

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
Nodes (29): CatPic(), CatPic2(), other(), hasPhoto(), AISLE, AisleArt(), Art(), artOf() (+21 more)

### Community 63 - "Backend notes (Supabase)"
Cohesion: 0.14
Nodes (14): Added on 24 Dec 2026 (0048–0053), Added on 25 Dec 2026 (0060), Admin edge function (send `{action, ...}` with the admin's bearer token), Assumptions and risks, Backend notes (Supabase), Fast gates (0038, 21 Dec), How to apply (history: first rollout of 0014–0018), Login lockout (+6 more)

### Community 64 - "Product"
Cohesion: 0.22
Nodes (8): Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose, Users

### Community 65 - "ui2/Plans.tsx"
Cohesion: 0.05
Nodes (76): PlusNote(), rsPaise(), usePlusPrice(), DELIVERY, useL(), downs, offerFor(), PlanInfo (+68 more)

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

### Community 76 - "normalize.ts"
Cohesion: 0.06
Nodes (38): Segment, BRAND_RE, BRANDS, CASE_WORDS, CaseWord, correct(), dec(), DV_C (+30 more)

### Community 78 - "ShopDetails.tsx"
Cohesion: 0.06
Nodes (47): deviceKey(), deviceLabel(), LoginResult, storeLogin(), SUPABASE_KEY, SUPABASE_URL, clearIfGone(), rememberShop() (+39 more)

### Community 79 - "Digi Udyog"
Cohesion: 0.25
Nodes (7): Commands (run in `app/`), Digi Udyog, Not obvious from the code, Saving usage (owner's priority), Shipping, Standing reminder (owner), Working style

### Community 81 - "store/Home.tsx"
Cohesion: 0.07
Nodes (47): OPEN, at(), CAT, CAT_GROUPS, CAT_ORDER, clockIn(), dayName(), GOES (+39 more)

### Community 82 - "cust.ts"
Cohesion: 0.16
Nodes (19): LANGS, Stepper(), airy(), catalogOf(), itemsWord(), nameOf(), price(), qtyText() (+11 more)

### Community 93 - "Store.tsx"
Cohesion: 0.11
Nodes (35): addSearch(), Cart, hit(), Item, readSearches(), saveSearches(), units, catOf() (+27 more)

### Community 94 - "`/v2` rebuilt from zero (22 Dec 2026)"
Cohesion: 0.29
Nodes (7): Measured, Real feedback from the owner, same day, Round 1: three quiet sketches, Round 2 and 3: objections and fixes, Scores [guessing], Second round of real feedback from the owner (22 Dec 2026), `/v2` rebuilt from zero (22 Dec 2026)

### Community 95 - "screens/Orders.tsx"
Cohesion: 0.05
Nodes (89): Banner(), Tap(), useDelivery(), Alert, arrivals, check(), countPhones(), Counts (+81 more)

### Community 96 - "Design rules: no screen may look made by AI"
Cohesion: 0.20
Nodes (10): Admin, `/v2/admin` (`app/src/screens/desk/desk.css`), Customer pages, `/s /o /b /k` (`app/src/ui2/customer.css`), Design rules: no screen may look made by AI, Do instead, First look, Measures every screen must pass, Never use, Shopkeeper app, `/` (`app/src/ui2/shop.css`) (+2 more)

### Community 97 - "SalesChart"
Cohesion: 0.60
Nodes (4): SalesChart(), fmt(), label(), short()

### Community 98 - "Merchant walkthrough — simulated, not real feedback"
Cohesion: 0.20
Nodes (10): Fixed today, Measured (facts), Measured (facts), Merchant walkthrough — simulated, not real feedback, Not done / next (ranked), Ratings (judgement) [guessing], Round 2 — after the second batch of changes (same day), Still open (+2 more)

### Community 99 - "Second look at `/v2`: three rounds (21–22 Dec 2026)"
Cohesion: 0.33
Nodes (6): Measured, Round 1: three ideas, pick one, Round 2: the finish, Round 3: every screen, real tasks, Scores [guessing], Second look at `/v2`: three rounds (21–22 Dec 2026)

### Community 100 - "order-push/index.ts"
Cohesion: 0.36
Nodes (9): b64(), EC, Keys, keys(), read(), rest(), send(), SVC (+1 more)

### Community 101 - "hear/index.ts"
Cohesion: 0.20
Nodes (6): BUDGET_MIN, clean(), cors, free(), PER_DAY, SITES

### Community 102 - "Settings.tsx"
Cohesion: 0.14
Nodes (18): ShopMark(), notifyFx(), ring(), setSound(), soundEnabled(), queuedCount(), clearPlanCache(), applyTheme() (+10 more)

### Community 103 - "Digi Udyog: the product in one file"
Cohesion: 0.25
Nodes (8): Digi Udyog: the product in one file, Later, Others in this field, Risks, The idea, The item list ("Universe"), The problem, Words

### Community 104 - "ui1/index.ts"
Cohesion: 0.25
Nodes (4): @fontsource/hanken-grotesk@^5.3.0, @fontsource/martel-sans@^5.3.1, @fontsource/hanken-grotesk, @fontsource/martel-sans

### Community 106 - "live-only-functions.sql"
Cohesion: 0.15
Nodes (7): public.briefing(), public.order_action(), public.request_bags(), public.set_stock(), public.set_store_slug(), public.stock_check(), public.want_feature()

### Community 107 - "Next steps (25 Dec 2026)"
Cohesion: 0.29
Nodes (7): In work: start here in a new chat, Later, if shops ask, Next steps (25 Dec 2026), Now, Only the owner can do, To do later: home delivery with staff accounts (all of it hidden until finished, owner 25 Dec), Waiting for the owner

### Community 111 - "docs/revenue.md — how Digi Udyog earns"
Cohesion: 0.50
Nodes (4): 1. Current / planned (Phase 1), 2. Future, 3. Recommended order (proposal, 23 Dec 2026; waiting for the owner), docs/revenue.md — how Digi Udyog earns

### Community 114 - "App.tsx"
Cohesion: 0.22
Nodes (14): Admin, App(), BalancePage, BillPage, Desk, FindShop, OrderPage, OwnerApp (+6 more)

### Community 115 - "Grab"
Cohesion: 1.00
Nodes (3): Grab(), end(), put()

### Community 121 - "KEY"
Cohesion: 0.27
Nodes (8): codeWatcher(), newBillOn(), packCode(), cached, session, toggle(), KEY(), saveHistory()

### Community 129 - "eslint.config.js"
Cohesion: 0.18
Nodes (10): @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.8, globals@^17.15.0, typescript-eslint@^8.76.0, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 143 - "i18n.tsx"
Cohesion: 0.07
Nodes (41): askPick(), askText(), pushAsk(), UpiQr(), UpiSheet(), BACK, backWord(), DState (+33 more)

### Community 145 - "navigate"
Cohesion: 0.17
Nodes (21): nameHit(), useOrderCounts(), depth(), goBack(), navigate(), clock(), dayWord(), keepSize() (+13 more)

### Community 146 - "public.store_staff"
Cohesion: 0.08
Nodes (29): public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.login_attempts, login_alerts_store_idx, login_fails_code_at_idx, login_fails_dev_idx (+21 more)

### Community 159 - "OwnerApp.tsx"
Cohesion: 0.09
Nodes (42): NeedsNet(), ToastHost(), I18nProvider(), AllReceipts, AskedList, Aur, Bags, BillDetail (+34 more)

## Knowledge Gaps
- **35 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `loadShop()` connect `shop.ts` to `ref_react`, `universe.ts`, `Voice.tsx`, `errorFx`, `parseItems`, `Icon`, `rupees`, `Offline plan (built 21 Dec 2026)`, `ItemArt.tsx`, `ui2/Plans.tsx`, `navigate`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Should `public.items` be split into smaller, more focused modules?**
  _Cohesion score 0.045244344456942885 - nodes in this community are weakly interconnected._
- **Why does `The gaps` connect `Offline plan (built 21 Dec 2026)` to `shop.ts`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Should `ref_react` be split into smaller, more focused modules?**
  _Cohesion score 0.051643192488262914 - nodes in this community are weakly interconnected._
- **Should `shop.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07547169811320754 - nodes in this community are weakly interconnected._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.06903622693096377 - nodes in this community are weakly interconnected._
- **Should `draft.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06538461538461539 - nodes in this community are weakly interconnected._