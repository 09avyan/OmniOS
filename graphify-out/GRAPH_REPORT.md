# Graph Report - OmniOS  (2026-12-25)

## Corpus Check
- 359 files · ~420,276 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 34 file(s) not represented in the graph (top: .woff2 25, (none) 5, .webmanifest 2)

## Summary
- 3465 nodes · 10614 edges · 153 communities (107 shown, 46 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 75 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1545ac9d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public.items
- Hisaab.tsx
- shop.ts
- public.stores
- Voice.tsx
- universe.ts
- homeLogic.ts
- k.js
- i18n.tsx
- desk/Money.tsx
- Today.tsx
- public.messages
- parse.ts
- public.usage_events
- App.tsx
- vitest
- ai.ts
- main.tsx
- build-universe.mjs
- m.js
- errorFx
- Adverts.tsx
- Reports.tsx
- OrderStatus.tsx
- custText.ts
- adm.js
- app.js
- build-aisles.mjs
- public.orders
- mh.js
- listen
- shopFind.ts
- assistant.ts
- 0041_pilot_tools.sql
- compilerOptions
- useLoad
- package.json
- common.tsx
- compilerOptions
- Icon
- Till
- Desk.tsx
- admin/index.ts
- Pricing plan
- devDependencies
- 0049_shop_tools.sql
- offlineQueue.ts
- call
- login/index.ts
- draft.ts
- Distributor side: agreed plan (nothing built yet)
- Online shop: how it works
- README.md
- understand/index.ts
- ref_react
- Ask-anything assistant ("Poochho") — plan
- Offline plan (built 21 Dec 2026)
- Digi Udyog
- 0036_sponsored.sql
- Monetisation plan: plans, payments, revenue, sponsored items
- ItemArt.tsx
- Backend notes (Supabase)
- Product
- adm3.js
- DESIGN.md — Digi Udyog v3 ("Clean counter")
- scripts
- 0065_net_limits.sql
- Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked.
- public.place_order
- omnios
- a.js
- vite.config.ts
- ch.js
- Digi Udyog
- sw.js
- Store.tsx
- cust.ts
- tsconfig.json
- vercel.json
- V2-CLASSES.md
- Store.tsx
- `/v2` rebuilt from zero (22 Dec 2026)
- screens/Orders.tsx
- Design rules: no screen may look made by AI
- cust.ts
- Merchant walkthrough — simulated, not real feedback
- Second look at `/v2`: three rounds (21–22 Dec 2026)
- order-push/index.ts
- hear/index.ts
- navigate
- Digi Udyog: the product in one file
- ui1/index.ts
- common.tsx
- Next steps (24 Dec 2026)
- cu.js
- live-only-functions.sql
- store.tsx
- docs/revenue.md — how Digi Udyog earns
- Ctx
- useBrief
- ItemSetup.tsx
- PhonePe Business: layout facts (gathered 25 Dec 2026)
- adm2.js
- savedLang
- ShopDetails.tsx
- base.js
- pack.mjs
- _this
- App
- 0044_undo.sql
- icons.js
- eslint.config.js
- prefs.ts
- authed
- ic.js
- pictures/README.md
- tri/README.md
- i.js
- ui2/index.ts
- Grab
- Poochho
- commands.ts
- listen
- public.store_staff
- record
- format
- Clip
- Rec
- Ctx

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 166 edges
2. `public.stores` - 125 edges
3. `Tap()` - 121 edges
4. `navigate()` - 108 edges
5. `useT()` - 106 edges
6. `public.items` - 99 edges
7. `errorFx()` - 97 edges
8. `successFx()` - 94 edges
9. `call()` - 89 edges
10. `rupees()` - 87 edges

## Surprising Connections (you probably didn't know these)
- `The gaps` --references--> `loadShop()`  [INFERRED]
  docs/offline-plan.md → app/src/lib/shop.ts
- `ask()` --indirect_call--> `KEY()`  [INFERRED]
  supabase/functions/understand/index.ts → app/src/voice/flavour.ts
- `useDelivery()` --indirect_call--> `staff()`  [INFERRED]
  app/src/lib/delivery.ts → supabase/functions/login/index.ts
- `undo()` --indirect_call--> `old()`  [INFERRED]
  docs/design-source/merchant-home/tri/k.js → app/src/screens/desk/parts.tsx
- `dayLabel()` --calls--> `dayWord()`  [EXTRACTED]
  app/src/screens/Bills.tsx → app/src/lib/when.ts

## Import Cycles
- None detected.

## Communities (153 total, 46 thin omitted)

### Community 0 - "public.items"
Cohesion: 0.05
Nodes (85): public.add_customer(), public.bill_customer(), public._customer(), public.day_summary(), public.public_balance(), public.set_bill_lang(), customers_name, public.add_stock() (+77 more)

### Community 1 - "Hisaab.tsx"
Cohesion: 0.08
Nodes (35): back(), Period, PeriodBar(), PeriodKey, periodOf(), historyFrom(), ArtBills(), BillRow (+27 more)

### Community 2 - "shop.ts"
Cohesion: 0.07
Nodes (53): attach(), Boot, bootAt(), BootRaw, Customer, fetchBoot(), findCustomer(), loadShop() (+45 more)

### Community 3 - "public.stores"
Cohesion: 0.07
Nodes (57): public.stores, payments_campaign_idx, payments_paid_on_idx, payments_store_idx, public.app_settings, public.audit_log, public.discounts, public.next_receipt_no() (+49 more)

### Community 4 - "Voice.tsx"
Cohesion: 0.06
Nodes (66): MicProps, hear(), hearOn(), markClash(), offUntil(), shopNow(), setJust(), billText() (+58 more)

### Community 5 - "universe.ts"
Cohesion: 0.05
Nodes (58): pub, SItem, src, add(), aliasesOf(), autoHi(), build(), buildRow() (+50 more)

### Community 6 - "homeLogic.ts"
Cohesion: 0.31
Nodes (7): Bar, dayPhase(), DayPt, istDay(), Phase, vsYesterday(), weekBars()

### Community 7 - "k.js"
Cohesion: 0.08
Nodes (16): BILL, DUE, im(), kul(), L(), LOW, LOW9, NEW (+8 more)

### Community 8 - "i18n.tsx"
Cohesion: 0.06
Nodes (46): Rider, ShopMark(), UpiQr(), UpiSheet(), BACK, DState, loadDelivery(), mapUrl() (+38 more)

### Community 9 - "desk/Money.tsx"
Cohesion: 0.05
Nodes (72): Billing, CYCLE, Discounts(), Due, LIMITS, OPEN_LIMIT, PAID_PLANS, PaidRow (+64 more)

### Community 10 - "Today.tsx"
Cohesion: 0.09
Nodes (40): Chart(), active(), add(), before(), daily(), M, MEASURES, n() (+32 more)

### Community 11 - "public.messages"
Cohesion: 0.11
Nodes (20): public._lines_key(), public._rev_stmt(), public.shop_rev, public._touch(), public._twin(), public._twin_receipt(), public._twin_stock(), rev_customers (+12 more)

### Community 12 - "parse.ts"
Cohesion: 0.04
Nodes (89): BRAND_RE, BRANDS, CASE_WORDS, CaseWord, correct(), dec(), DV_C, DV_M (+81 more)

### Community 13 - "public.usage_events"
Cohesion: 0.06
Nodes (47): public.admin_analytics2(), public.usage_events, public.device_ping(), public.device_revoke(), public.my_store_id(), public.store_devices, store_devices_store, bag_order_lines_order_idx (+39 more)

### Community 14 - "App.tsx"
Cohesion: 0.10
Nodes (39): AllReceipts, AskedList, Aur, Bags, BillDetail, Bills, Damage, DeadStock (+31 more)

### Community 15 - "vitest"
Cohesion: 0.08
Nodes (31): loadUniverse(), PACKS, CATALOG, catalogIndex(), nameKey(), Matchable, MatchIndex, devToLatin() (+23 more)

### Community 16 - "ai.ts"
Cohesion: 0.13
Nodes (16): AiOut, askAi(), asked, likelyNames(), isSure(), extendsOnly(), line(), lineOf() (+8 more)

### Community 17 - "main.tsx"
Cohesion: 0.15
Nodes (10): Safe, report(), safePath(), sent, watchErrors(), worth(), DESK, ADMIN (+2 more)

### Community 18 - "build-universe.mjs"
Cohesion: 0.08
Nodes (25): aliasEnc(), align(), body, CH(), dedupe(), dedupeV(), ens, hash (+17 more)

### Community 19 - "m.js"
Cohesion: 0.12
Nodes (23): AL, cats(), CK(), CT, EX, G, Ghi, head() (+15 more)

### Community 20 - "errorFx"
Cohesion: 0.06
Nodes (85): askPick(), NotFound(), toast(), buzz(), errorFx(), successFx(), tone(), rupees() (+77 more)

### Community 21 - "Adverts.tsx"
Cohesion: 0.05
Nodes (80): num(), Adverts(), Brand, Campaign, Form(), save(), Item, Known (+72 more)

### Community 22 - "Reports.tsx"
Cohesion: 0.10
Nodes (29): csvCell(), saveFile(), csv(), csv(), csv(), csv(), csv(), moneyCsv() (+21 more)

### Community 23 - "OrderStatus.tsx"
Cohesion: 0.09
Nodes (53): BILL_T, BillCard(), BillData, BillLine, billMessage(), CAT, itemName(), L3 (+45 more)

### Community 24 - "custText.ts"
Cohesion: 0.08
Nodes (35): addSearch(), changedPrices(), nameOk(), phoneOk(), Seen, at(), CAT, CAT_GROUPS (+27 more)

### Community 25 - "adm.js"
Cohesion: 0.10
Nodes (20): CO, D, feed, FN, HB, hl(), HR, k() (+12 more)

### Community 26 - "app.js"
Cohesion: 0.09
Nodes (34): B(), b1, b2, base(), chips, day(), day0(), dn (+26 more)

### Community 27 - "build-aisles.mjs"
Cohesion: 0.13
Nodes (18): AISLE, aisle(), all, by, FLAVOUR, guess(), has, { items } (+10 more)

### Community 28 - "public.orders"
Cohesion: 0.06
Nodes (41): public.customer_edit_order(), public.order_line_available(), public.request_item(), bill_lines_bill_id_idx, bill_lines_item_id_idx, bills_customer_id_idx, bills_order_id_idx, item_aliases_item_id_idx (+33 more)

### Community 29 - "mh.js"
Cohesion: 0.15
Nodes (16): cats(), CT, G, Ghi, HK, home(), L1, L2() (+8 more)

### Community 30 - "listen"
Cohesion: 0.16
Nodes (13): addSegment(), combineAlternatives(), key(), all(), ListenError, makeStabiliser(), lcp(), NOTHING_STOP (+5 more)

### Community 31 - "shopFind.ts"
Cohesion: 0.24
Nodes (13): buildFind(), Doc, far(), find(), fit(), Found, keyOf(), sizeKey() (+5 more)

### Community 32 - "assistant.ts"
Cohesion: 0.14
Nodes (16): addDays(), HI, hi(), Intent, iso(), lastDays(), norm(), NUMW (+8 more)

### Community 33 - "0041_pilot_tools.sql"
Cohesion: 0.07
Nodes (42): public.pay_supplier(), supplier_entries_supplier_id_idx, public.ask_supplier_due(), asked_items_item_idx, asked_items_store_idx, damage_items_item_idx, damage_items_store_idx, damage_items_supplier_idx (+34 more)

### Community 34 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 35 - "useLoad"
Cohesion: 0.04
Nodes (96): A2, An, Analytics(), Daily(), DAYS, Deep(), Heat(), hr() (+88 more)

### Community 36 - "package.json"
Cohesion: 0.14
Nodes (18): dependencies, @fontsource/anek-devanagari@^5.3.1, @fontsource/ibm-plex-sans-devanagari@^5.3.1, @fontsource-variable/figtree@^5.3.1, preact@^11.3.0, qrcode@^1.5.4, @supabase/postgrest-js@^2.119.2, @supabase/supabase-js@^2.119.2 (+10 more)

### Community 37 - "common.tsx"
Cohesion: 0.06
Nodes (50): NumberSheet(), askText(), pushAsk(), speechSupported(), askArea(), askMin(), log(), mic() (+42 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 40 - "Icon"
Cohesion: 0.06
Nodes (68): Owner(), Done(), Icon(), Logo(), P, NetNote(), Ask, AskHost() (+60 more)

### Community 42 - "Desk.tsx"
Cohesion: 0.08
Nodes (35): easyPin(), Admin(), AdminLogin(), signOut(), useAdmin(), savedMode(), At, Desk() (+27 more)

### Community 43 - "admin/index.ts"
Cohesion: 0.15
Nodes (8): BAG_STATUS, BROWSE, cors, db, fail(), json(), rpc(), toCsv()

### Community 44 - "Pricing plan"
Cohesion: 0.10
Nodes (21): 10.1 What is real today (checked in the code), 10.2 The weakest points (advisor view), 10.3 Rules proposed (to confirm), 10.4 Owner answers (16 Dec), 10. Subscription details: plan for when payments switch on (16 Dec 2026) — NOT BUILT, 1. What each shop costs us (so price never loses money), 2. Plans we tested, 3. Three very different merchants (simulated reactions) (+13 more)

### Community 45 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint@^10.17.0, @types/qrcode@^1.5.5, @types/react@^19.1.2, @types/react-dom@^19.1.2, typescript@~6.0.0, vite@^8.4.5, vitest@^5.1.2 (+6 more)

### Community 47 - "0049_shop_tools.sql"
Cohesion: 0.14
Nodes (17): item_codes_code, item_codes_item, line_cost, public.code_guess(), public.code_save(), public.codes_all(), public.expiries, public.expiry_add() (+9 more)

### Community 48 - "offlineQueue.ts"
Cohesion: 0.20
Nodes (17): billTotal(), enqueue(), enqueueBill(), flushQueue(), mark(), pendingEffects(), QKind, Queued (+9 more)

### Community 49 - "call"
Cohesion: 0.08
Nodes (32): call(), PlanCard(), save(), Plans(), SettingsCard(), CreateStore(), Export(), get() (+24 more)

### Community 50 - "login/index.ts"
Cohesion: 0.31
Nodes (14): cors, deviceHash(), insert(), json(), legacyPassword(), login(), rest(), sessionIdOf() (+6 more)

### Community 51 - "draft.ts"
Cohesion: 0.08
Nodes (32): priceOf(), Shop, ShopMatchable, opened(), addOne(), applyMatch(), caseSize(), Draft (+24 more)

### Community 52 - "Distributor side: agreed plan (nothing built yet)"
Cohesion: 0.22
Nodes (9): Data (new tables, all with row-level security), Decided by the owner, Distributor side: agreed plan (nothing built yet), Goal, Later, Risks, Start signal, Version 1, step by step (+1 more)

### Community 53 - "Online shop: how it works"
Cohesion: 0.18
Nodes (11): Built on 25 Dec 2026 (migration 0058), Home delivery: built in part, HIDDEN (25 Dec 2026, migrations 0060 to 0063), How customers find it, Online shop: how it works, Order of work, Plan: the full order, step by step (25 Dec 2026; mostly built, see above), Reaching the shop without the QR (25 Dec 2026, migration 0059), The flow we want (+3 more)

### Community 55 - "understand/index.ts"
Cohesion: 0.17
Nodes (10): ask(), cors, json(), KHATA_SCHEMA, log(), RECEIPT_SCHEMA, sarvamText(), SCHEMA (+2 more)

### Community 56 - "ref_react"
Cohesion: 0.06
Nodes (54): OrderBell(), Banner(), Chips(), SortBy(), nameHit(), refreshOrders(), useNewOrders(), useOrderAlert() (+46 more)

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
Cohesion: 0.13
Nodes (17): AISLE, AisleArt(), Art(), artOf(), BY_CAT, CAT, DRAW, GRAIN (+9 more)

### Community 63 - "Backend notes (Supabase)"
Cohesion: 0.14
Nodes (14): Added on 24 Dec 2026 (0048–0053), Added on 25 Dec 2026 (0060), Admin edge function (send `{action, ...}` with the admin's bearer token), Assumptions and risks, Backend notes (Supabase), Fast gates (0038, 21 Dec), How to apply (history: first rollout of 0014–0018), Login lockout (+6 more)

### Community 64 - "Product"
Cohesion: 0.22
Nodes (8): Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose, Users

### Community 65 - "adm3.js"
Cohesion: 0.13
Nodes (14): IN, kk(), MM, OR, phs, RD, S10, S11 (+6 more)

### Community 67 - "DESIGN.md — Digi Udyog v3 ("Clean counter")"
Cohesion: 0.29
Nodes (7): Colour, DESIGN.md — Digi Udyog v3 ("Clean counter"), Motion, Principles (what made it pass), Screens (built), Shape & touch, Type

### Community 69 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, preview, test, universe

### Community 70 - "0065_net_limits.sql"
Cohesion: 0.13
Nodes (14): public.my_usual(), public._opens_day(), public._order_new(), public.shop_details_get(), public.shop_details_set(), a_phone_10, net_guard, net_hits_k_at (+6 more)

### Community 71 - "Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked."
Cohesion: 0.13
Nodes (15): 23 Dec 2026: shop app round, 24 Dec 2026: all three sides redesigned again (owner), 24 Dec 2026, evening (owner), 24 Dec 2026, later the same day (owner), 25 Dec 2026, evening (owner), Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked., Login security (23 Nov 2026), Money (20–21 Dec 2026, owner) (+7 more)

### Community 73 - "public.place_order"
Cohesion: 0.07
Nodes (35): public.request_status(), public.hear_gate(), public.sarvam_seconds(), flood_lines, flood_orders, flood_requests, public._flood_guard(), public.shop_pulse() (+27 more)

### Community 74 - "omnios"
Cohesion: 0.33
Nodes (5): build, ports, restart, services, omnios

### Community 76 - "a.js"
Cohesion: 0.15
Nodes (15): A, dock(), go(), home(), I(), ib(), key(), ln() (+7 more)

### Community 78 - "ch.js"
Cohesion: 0.18
Nodes (9): best, cts(), g1, g2, g3, H, im(), inb (+1 more)

### Community 79 - "Digi Udyog"
Cohesion: 0.25
Nodes (7): Commands (run in `app/`), Digi Udyog, Not obvious from the code, Saving usage (owner's priority), Shipping, Standing reminder (owner), Working style

### Community 81 - "Store.tsx"
Cohesion: 0.09
Nodes (39): Tab, Cart, units, dayName(), hourText(), T, logoUrl(), useWide() (+31 more)

### Community 82 - "cust.ts"
Cohesion: 0.12
Nodes (29): addMine(), addShop(), put(), readCart(), saveCart(), again(), homeOk(), devId() (+21 more)

### Community 93 - "Store.tsx"
Cohesion: 0.12
Nodes (34): alike(), brandsIn(), byName(), I, packsOf(), perWhole(), sizeNum(), splitSize() (+26 more)

### Community 94 - "`/v2` rebuilt from zero (22 Dec 2026)"
Cohesion: 0.29
Nodes (7): Measured, Real feedback from the owner, same day, Round 1: three quiet sketches, Round 2 and 3: objections and fixes, Scores [guessing], Second round of real feedback from the owner (22 Dec 2026), `/v2` rebuilt from zero (22 Dec 2026)

### Community 95 - "screens/Orders.tsx"
Cohesion: 0.05
Nodes (92): Sheet(), backWord(), useDelivery(), useL(), Alert, arrivals, check(), countPhones() (+84 more)

### Community 96 - "Design rules: no screen may look made by AI"
Cohesion: 0.20
Nodes (10): Admin, `/v2/admin` (`app/src/screens/desk/desk.css`), Customer pages, `/s /o /b /k` (`app/src/ui2/customer.css`), Design rules: no screen may look made by AI, Do instead, First look, Measures every screen must pass, Never use, Shopkeeper app, `/` (`app/src/ui2/shop.css`) (+2 more)

### Community 97 - "cust.ts"
Cohesion: 0.10
Nodes (35): Stepper(), airy(), cartKey(), CAT, catalogOf(), get(), getJson(), Item (+27 more)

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
Cohesion: 0.13
Nodes (11): cached, session, toggle(), useTheme(), KEY(), BUDGET_MIN, clean(), cors (+3 more)

### Community 102 - "navigate"
Cohesion: 0.13
Nodes (27): rangeInstants(), All, KEEP, Mark, markedAt(), read(), setMark(), contacts() (+19 more)

### Community 103 - "Digi Udyog: the product in one file"
Cohesion: 0.25
Nodes (8): Digi Udyog: the product in one file, Later, Others in this field, Risks, The idea, The item list ("Universe"), The problem, Words

### Community 104 - "ui1/index.ts"
Cohesion: 0.25
Nodes (4): @fontsource/hanken-grotesk@^5.3.0, @fontsource/martel-sans@^5.3.1, @fontsource/hanken-grotesk, @fontsource/martel-sans

### Community 106 - "common.tsx"
Cohesion: 0.11
Nodes (34): PlusNote(), rsPaise(), usePlusPrice(), DELIVERY, Say, downs, offerFor(), PlanInfo (+26 more)

### Community 107 - "Next steps (24 Dec 2026)"
Cohesion: 0.29
Nodes (7): In work: start here in a new chat, Later, if shops ask, Next steps (25 Dec 2026), Now, Only the owner can do, To do later: home delivery with staff accounts (all of it hidden until finished, owner 25 Dec), Waiting for the owner

### Community 108 - "cu.js"
Cohesion: 0.25
Nodes (3): add(), cd(), S

### Community 109 - "live-only-functions.sql"
Cohesion: 0.15
Nodes (7): public.briefing(), public.order_action(), public.request_bags(), public.set_stock(), public.set_store_slug(), public.stock_check(), public.want_feature()

### Community 110 - "store.tsx"
Cohesion: 0.18
Nodes (15): deviceKey(), deviceLabel(), LoginResult, storeLogin(), clearIfGone(), rememberShop(), shopKeys(), Ctx (+7 more)

### Community 111 - "docs/revenue.md — how Digi Udyog earns"
Cohesion: 0.50
Nodes (4): 1. Current / planned (Phase 1), 2. Future, 3. Recommended order (proposal, 23 Dec 2026; waiting for the owner), docs/revenue.md — how Digi Udyog earns

### Community 114 - "ItemSetup.tsx"
Cohesion: 0.23
Nodes (9): Act, AISLES, Have, ItemSetup(), money(), New, Picker(), Mine() (+1 more)

### Community 115 - "PhonePe Business: layout facts (gathered 25 Dec 2026)"
Cohesion: 0.18
Nodes (10): 1. Home, top to bottom (only the LEFT half of one Home shot is visible), 2. Bottom navigation (exact labels), 3. Pages, 4. Visual system, 5. Merchant reviews on layout/use, Common to the apps [inf], Google Pay for Business (G = https://apps.apple.com/in/app/google-pay-for-business/id6475613159), Paytm for Business (B = https://apps.apple.com/in/app/paytm-for-business/id1351301966) (+2 more)

### Community 116 - "adm2.js"
Cohesion: 0.29
Nodes (5): DUE, MH, S5, S6, S8

### Community 119 - "ShopDetails.tsx"
Cohesion: 0.23
Nodes (14): makeLogo(), changed(), Details, Form, formOf(), mobile(), wrong(), d (+6 more)

### Community 121 - "pack.mjs"
Cohesion: 0.10
Nodes (13): t(), {chromium}, css(), here, out, S, shot(), T (+5 more)

### Community 126 - "App"
Cohesion: 0.15
Nodes (12): Admin, App(), BalancePage, BillPage, Desk, FindShop, OrderPage, StorePage (+4 more)

### Community 129 - "eslint.config.js"
Cohesion: 0.18
Nodes (10): @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.8, globals@^17.15.0, typescript-eslint@^8.76.0, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 130 - "prefs.ts"
Cohesion: 0.32
Nodes (6): applyTheme(), get(), setTheme(), Theme, theme(), UNDO_MS

### Community 132 - "authed"
Cohesion: 0.12
Nodes (19): SUPABASE_KEY, SUPABASE_URL, authed(), AuthEvent, bucket(), current(), db, FnResult (+11 more)

### Community 141 - "Grab"
Cohesion: 1.00
Nodes (3): Grab(), end(), put()

### Community 142 - "Poochho"
Cohesion: 0.27
Nodes (9): entity(), EXAMPLES, parse(), plan(), NOW, q(), Poochho(), ask() (+1 more)

### Community 143 - "commands.ts"
Cohesion: 0.29
Nodes (8): DROP, flat(), itemsSaid(), isDrop(), keepNum(), Rule, RULES, path()

### Community 145 - "listen"
Cohesion: 0.39
Nodes (6): say(), listen(), commit(), finish(), startOne(), text()

### Community 146 - "public.store_staff"
Cohesion: 0.08
Nodes (29): public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.login_attempts, login_alerts_store_idx, login_fails_code_at_idx, login_fails_dev_idx (+21 more)

### Community 147 - "record"
Cohesion: 0.36
Nodes (6): record(), gated(), go(), hold(), length(), release()

### Community 148 - "format"
Cohesion: 0.40
Nodes (5): format(), when(), hour(), num(), qty()

## Knowledge Gaps
- **46 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `loadShop()` connect `shop.ts` to `Voice.tsx`, `universe.ts`, `vitest`, `errorFx`, `common.tsx`, `Icon`, `ref_react`, `Offline plan (built 21 Dec 2026)`, `ItemArt.tsx`, `common.tsx`, `Poochho`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `public.items` be split into smaller, more focused modules?**
  _Cohesion score 0.045244344456942885 - nodes in this community are weakly interconnected._
- **Why does `The gaps` connect `Offline plan (built 21 Dec 2026)` to `shop.ts`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Should `Hisaab.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07505285412262157 - nodes in this community are weakly interconnected._
- **Should `shop.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06836158192090395 - nodes in this community are weakly interconnected._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.06903622693096377 - nodes in this community are weakly interconnected._
- **Should `Voice.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06199285946121389 - nodes in this community are weakly interconnected._