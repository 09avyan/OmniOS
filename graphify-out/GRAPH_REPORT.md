# Graph Report - OmniOS  (2026-12-24)

## Corpus Check
- 267 files · ~269,911 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: .woff2 8, (none) 5, .ico 1)

## Summary
- 2744 nodes · 8566 edges · 107 communities (83 shown, 24 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 47 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fe65e639`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public.bills
- Icon
- shop.ts
- public.stores
- rupees
- universe.ts
- Udhaar.tsx
- Voice.tsx
- Hisaab.tsx
- Money.tsx
- Today.tsx
- App
- parse.ts
- anon
- App.tsx
- common.tsx
- route.ts
- 0048_staff.sql
- build-universe.mjs
- HomeTools.tsx
- successFx
- useLoad
- Reports.tsx
- BillCard.tsx
- orders.ts
- custText.ts
- 0036_sponsored.sql
- build-aisles.mjs
- public.orders
- understand
- speech.ts
- shopList.ts
- assistant.ts
- 0041_pilot_tools.sql
- compilerOptions
- call
- package.json
- hear/index.ts
- compilerOptions
- offlineQueue.ts
- live-only-functions.sql
- main.tsx
- admin/index.ts
- Pricing plan (draft, 30 Nov 2026) — to be confirmed by the owner
- devDependencies
- 0049_shop_tools.sql
- supabase.ts
- call
- login/index.ts
- Picker
- Distributor side: agreed plan (nothing built yet)
- Online shop: how it works
- README.md
- understand/index.ts
- eslint.config.js
- Ask-anything assistant ("Poochho") — plan
- Offline plan (built 21 Dec 2026)
- Digi Udyog
- useT
- Monetisation plan: plans, payments, revenue, sponsored items
- ItemArt.tsx
- Backend notes (Supabase)
- Product
- Said
- DESIGN.md — Digi Udyog v3 ("Clean counter")
- scripts
- StorePage
- Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked.
- 0016_login_lockout.sql
- omnios
- vite.config.ts
- universe.test.ts
- Digi Udyog
- sw.js
- unpacker
- Store.tsx
- tsconfig.json
- vercel.json
- V2-CLASSES.md
- screens/Orders.tsx
- merchant-walkthrough.md
- Design rules: no screen may look made by AI
- Merchant walkthrough — simulated, not real feedback
- Shelf
- order-push/index.ts
- Digi Udyog: the product in one file
- ui1/index.ts
- normalize.ts
- shop.ts
- Next steps (24 Dec 2026)
- Ctx
- docs/revenue.md — how Digi Udyog earns
- Ctx
- useBrief
- Tool

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 146 edges
2. `Tap()` - 118 edges
3. `useT()` - 102 edges
4. `navigate()` - 98 edges
5. `public.stores` - 90 edges
6. `call()` - 89 edges
7. `rupees()` - 85 edges
8. `successFx()` - 82 edges
9. `errorFx()` - 81 edges
10. `public.items` - 75 edges

## Surprising Connections (you probably didn't know these)
- `The gaps` --references--> `loadShop()`  [INFERRED]
  docs/offline-plan.md → app/src/lib/shop.ts
- `public.gst_setup()` --writes_to--> `public.stores`  [EXTRACTED]
  supabase/migrations/0049_shop_tools.sql → supabase/migrations/0001_stores_auth.sql
- `arrow()` --calls--> `Icon()`  [EXTRACTED]
  app/src/screens/Store.tsx → app/src/components/Icon.tsx
- `mark()` --calls--> `Icon()`  [EXTRACTED]
  app/src/ui2/Plans.tsx → app/src/components/Icon.tsx
- `gapText()` --calls--> `rupees()`  [EXTRACTED]
  app/src/screens/Hisaab.tsx → app/src/lib/i18n.tsx

## Import Cycles
- None detected.

## Communities (107 total, 24 thin omitted)

### Community 0 - "public.bills"
Cohesion: 0.05
Nodes (74): public.add_customer(), public._customer(), public.day_summary(), public.public_balance(), customers_name, public.add_stock(), public.bill_lines, public.bills (+66 more)

### Community 1 - "Icon"
Cohesion: 0.08
Nodes (58): Icon(), NetNote(), BottomBar(), tab(), FlowBar(), Tap(), useOnline(), navigate() (+50 more)

### Community 2 - "shop.ts"
Cohesion: 0.10
Nodes (29): cached, attach(), refresh(), session, toggle(), useTheme(), firstLine(), billLinePayload() (+21 more)

### Community 3 - "public.stores"
Cohesion: 0.08
Nodes (52): public.stores, payments_campaign_idx, payments_paid_on_idx, payments_store_idx, public.app_settings, public.audit_log, public.discounts, public.next_receipt_no() (+44 more)

### Community 4 - "rupees"
Cohesion: 0.08
Nodes (42): rangeInstants(), ShopMark(), rupees(), All, KEEP, Mark, markedAt(), read() (+34 more)

### Community 5 - "universe.ts"
Cohesion: 0.11
Nodes (29): autoHi(), build(), fetchFile(), fetchPointer(), findInUniverse(), formsCache, formsOf(), mm (+21 more)

### Community 6 - "Udhaar.tsx"
Cohesion: 0.08
Nodes (34): Chips(), SortBy(), LoadError(), useQueued(), clock(), dayWord(), TMRW, TODAY (+26 more)

### Community 7 - "Voice.tsx"
Cohesion: 0.06
Nodes (66): MicProps, UpiQr(), nameHit(), canUndo(), Customer, priceOf(), billText(), caseAsk() (+58 more)

### Community 8 - "Hisaab.tsx"
Cohesion: 0.07
Nodes (40): itemName(), say(), back(), Period, PeriodBar(), PeriodKey, periodOf(), historyFrom() (+32 more)

### Community 9 - "Money.tsx"
Cohesion: 0.05
Nodes (66): Billing, CYCLE, Due, LIMITS, OPEN_LIMIT, PAID_PLANS, PaidRow, Pay (+58 more)

### Community 10 - "Today.tsx"
Cohesion: 0.07
Nodes (47): waLink(), Chart(), active(), add(), before(), daily(), M, MEASURES (+39 more)

### Community 11 - "App"
Cohesion: 0.12
Nodes (14): Admin, App(), BalancePage, BillPage, Desk, OrderPage, StorePage, ToastHost() (+6 more)

### Community 12 - "parse.ts"
Cohesion: 0.04
Nodes (76): add(), mic(), read(), itemsIn(), correct(), tokenize(), unitOf(), DEV_DIGITS (+68 more)

### Community 13 - "anon"
Cohesion: 0.06
Nodes (43): public.admin_analytics2(), public.usage_events, public.device_ping(), public.device_revoke(), public.login_attempts, public.my_store_id(), public.store_devices, store_devices_store (+35 more)

### Community 14 - "App.tsx"
Cohesion: 0.10
Nodes (37): AllReceipts, AskedList, Aur, Bags, BillDetail, Bills, Damage, DeadStock (+29 more)

### Community 15 - "common.tsx"
Cohesion: 0.07
Nodes (43): Say, custLabel(), useStore(), Caught, caughtFrom(), daysSince(), ItemCatcher(), Locked() (+35 more)

### Community 16 - "route.ts"
Cohesion: 0.09
Nodes (27): Clip, hear(), hearOn(), markClash(), offUntil(), record(), gated(), go() (+19 more)

### Community 17 - "0048_staff.sql"
Cohesion: 0.11
Nodes (18): public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.device_ping(), public.login_finish(), public._may(), public.my_store_id() (+10 more)

### Community 18 - "build-universe.mjs"
Cohesion: 0.08
Nodes (25): aliasEnc(), align(), body, CH(), dedupe(), dedupeV(), ens, hash (+17 more)

### Community 19 - "HomeTools.tsx"
Cohesion: 0.12
Nodes (28): PlusNote(), rsPaise(), usePlusPrice(), offerFor(), PlanInfo, refreshPlan(), subs, trialLeft() (+20 more)

### Community 20 - "successFx"
Cohesion: 0.06
Nodes (72): NumberSheet(), NotFound(), push(), toast(), TopBar(), errorFx(), successFx(), tone() (+64 more)

### Community 21 - "useLoad"
Cohesion: 0.05
Nodes (80): num(), At, Desk(), Find(), fromHash(), NAV, Shell(), go() (+72 more)

### Community 22 - "Reports.tsx"
Cohesion: 0.10
Nodes (28): csvCell(), saveFile(), csv(), csv(), csv(), csv(), moneyCsv(), A2 (+20 more)

### Community 23 - "BillCard.tsx"
Cohesion: 0.13
Nodes (35): BILL_T, BillCard(), BillData, BillLine, billMessage(), CAT, L3, units (+27 more)

### Community 24 - "orders.ts"
Cohesion: 0.08
Nodes (34): arrivals, countPhones(), Counts, counts, L3, minsLeft(), noShows(), phone10() (+26 more)

### Community 25 - "custText.ts"
Cohesion: 0.18
Nodes (10): CAT, CAT_GROUPS, CAT_ORDER, CATS, clockIn(), M, NEWER, OPENS (+2 more)

### Community 26 - "0036_sponsored.sql"
Cohesion: 0.15
Nodes (20): public.customer_edit_order(), public.request_item(), public.my_sponsored(), public.place_order(), public.sponsor_brands, public.sponsor_campaign_items, public.sponsor_campaigns, public.sponsor_event() (+12 more)

### Community 27 - "build-aisles.mjs"
Cohesion: 0.13
Nodes (18): AISLE, aisle(), all, by, FLAVOUR, guess(), has, { items } (+10 more)

### Community 28 - "public.orders"
Cohesion: 0.07
Nodes (34): public.order_line_available(), public.request_status(), bill_lines_bill_id_idx, bill_lines_item_id_idx, bills_customer_id_idx, bills_order_id_idx, item_aliases_item_id_idx, item_requests_item_id_idx (+26 more)

### Community 29 - "understand"
Cohesion: 0.18
Nodes (15): TypeBox(), Voice(), understand(), needsAi(), command(), correctionRest(), isConfirm(), NEG (+7 more)

### Community 30 - "speech.ts"
Cohesion: 0.11
Nodes (20): addSegment(), combineAlternatives(), key(), listen(), all(), commit(), finish(), startOne() (+12 more)

### Community 31 - "shopList.ts"
Cohesion: 0.15
Nodes (23): alike(), byName(), I, packsOf(), sizeNum(), splitSize(), buildFind(), Doc (+15 more)

### Community 32 - "assistant.ts"
Cohesion: 0.10
Nodes (29): addDays(), entity(), EXAMPLES, HI, hi(), Intent, iso(), lastDays() (+21 more)

### Community 33 - "0041_pilot_tools.sql"
Cohesion: 0.07
Nodes (41): public.pay_supplier(), supplier_entries_supplier_id_idx, public.ask_supplier_due(), asked_items_item_idx, asked_items_store_idx, damage_items_item_idx, damage_items_store_idx, damage_items_supplier_idx (+33 more)

### Community 34 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 35 - "call"
Cohesion: 0.04
Nodes (103): Admin(), A2, An, Analytics(), Daily(), DAYS, Deep(), Heat() (+95 more)

### Community 36 - "package.json"
Cohesion: 0.15
Nodes (17): dependencies, @fontsource/anek-devanagari@^5.3.1, @fontsource/ibm-plex-sans-devanagari@^5.3.1, preact@^11.3.0, qrcode@^1.5.4, @supabase/postgrest-js@^2.119.2, @supabase/supabase-js@^2.119.2, name (+9 more)

### Community 37 - "hear/index.ts"
Cohesion: 0.29
Nodes (3): BUDGET_MIN, cors, PER_DAY

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 39 - "offlineQueue.ts"
Cohesion: 0.17
Nodes (26): billTotal(), enqueue(), enqueueBill(), enqueuePay(), flushQueue(), isOffline(), isTmp(), mark() (+18 more)

### Community 40 - "live-only-functions.sql"
Cohesion: 0.13
Nodes (11): public.bill_customer(), public.briefing(), public.order_action(), public.request_bags(), public.set_bill_lang(), public.set_stock(), public.set_store_slug(), public.stock_check() (+3 more)

### Community 41 - "main.tsx"
Cohesion: 0.18
Nodes (9): applyTheme(), get(), setTheme(), Theme, theme(), UNDO_MS, DESK, iosOld (+1 more)

### Community 43 - "admin/index.ts"
Cohesion: 0.15
Nodes (8): BAG_STATUS, BROWSE, cors, db, fail(), json(), rpc(), toCsv()

### Community 44 - "Pricing plan (draft, 30 Nov 2026) — to be confirmed by the owner"
Cohesion: 0.12
Nodes (17): 10.1 What is real today (checked in the code), 10.2 The weakest points (advisor view), 10.3 Rules proposed (to confirm), 10.4 Owner answers (16 Dec), 10. Subscription details: plan for when payments switch on (16 Dec 2026) — NOT BUILT, 1. What each shop costs us (so price never loses money), 2. Plans we tested, 3. Three very different merchants (simulated reactions) (+9 more)

### Community 45 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint@^10.17.0, @types/qrcode@^1.5.5, @types/react@^19.1.2, @types/react-dom@^19.1.2, typescript@~6.0.0, vite@^8.4.5, vitest@^5.1.2 (+6 more)

### Community 47 - "0049_shop_tools.sql"
Cohesion: 0.12
Nodes (16): item_codes_code, item_codes_item, line_cost, public.code_guess(), public.code_save(), public.codes_all(), public.expiries, public.expiry_add() (+8 more)

### Community 48 - "supabase.ts"
Cohesion: 0.08
Nodes (31): deviceKey(), deviceLabel(), LoginResult, storeLogin(), SUPABASE_KEY, SUPABASE_URL, Ctx, due() (+23 more)

### Community 49 - "call"
Cohesion: 0.05
Nodes (58): AdminLogin(), submit(), call(), Discounts(), PlanCard(), save(), Plans(), SettingsCard() (+50 more)

### Community 50 - "login/index.ts"
Cohesion: 0.31
Nodes (14): cors, deviceHash(), insert(), json(), legacyPassword(), login(), rest(), sessionIdOf() (+6 more)

### Community 51 - "Picker"
Cohesion: 0.24
Nodes (8): withVariant(), norm(), money(), Picker(), Mine(), own(), Price(), isGeneric()

### Community 52 - "Distributor side: agreed plan (nothing built yet)"
Cohesion: 0.22
Nodes (9): Data (new tables, all with row-level security), Decided by the owner, Distributor side: agreed plan (nothing built yet), Goal, Later, Risks, Start signal, Version 1, step by step (+1 more)

### Community 53 - "Online shop: how it works"
Cohesion: 0.50
Nodes (4): How customers find it, Online shop: how it works, What the customer does (no login), What the shop does

### Community 55 - "understand/index.ts"
Cohesion: 0.22
Nodes (10): ask(), cors, found(), json(), KHATA_SCHEMA, log(), models(), RECEIPT_SCHEMA (+2 more)

### Community 56 - "eslint.config.js"
Cohesion: 0.18
Nodes (10): @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.8, globals@^17.15.0, typescript-eslint@^8.76.0, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 57 - "Ask-anything assistant ("Poochho") — plan"
Cohesion: 0.29
Nodes (6): Ask-anything assistant ("Poochho") — plan, Build order, How it works, Phase 2 (actions, later), Question types (first set), Safety

### Community 58 - "Offline plan (built 21 Dec 2026)"
Cohesion: 0.22
Nodes (8): Build (5 steps), Checks (done = all pass), Not in this plan, Offline plan (built 21 Dec 2026), Result (21 Dec, all checks pass), Risks, The gaps, What already works (checked in code)

### Community 59 - "Digi Udyog"
Cohesion: 0.33
Nodes (6): Digi Udyog, For developers, How it is built, Run with Docker, What works today, Where things are

### Community 60 - "useT"
Cohesion: 0.05
Nodes (61): Logo(), P, Ask, askText(), EmptyText(), HomeBtn(), pushAsk(), TabId (+53 more)

### Community 61 - "Monetisation plan: plans, payments, revenue, sponsored items"
Cohesion: 0.20
Nodes (9): 0. Owner answers (20 Dec) that change the brief, 1. Conflicts with the code (and what I'll do), 2. Data model (migrations 0032–0036, additive, safe to re-run, RLS on all), 3. Edge functions, 4. Screens, 5. Entitlement map (as built on 20 Dec; today's limits are in docs/pricing.md), 6. Build order (app keeps working after each step), 7. Risks [judgement] (+1 more)

### Community 62 - "ItemArt.tsx"
Cohesion: 0.12
Nodes (21): AISLE, AisleArt(), Art(), artOf(), BY_CAT, CAT, DRAW, GRAIN (+13 more)

### Community 63 - "Backend notes (Supabase)"
Cohesion: 0.15
Nodes (12): Admin edge function (send `{action, ...}` with the admin's bearer token), Assumptions and risks, Backend notes (Supabase), Fast gates (0038, 21 Dec), How to apply (history: first rollout of 0014–0018), Login lockout, Money (0032–0037), New tables (all RLS on, no direct writes from the app) (+4 more)

### Community 64 - "Product"
Cohesion: 0.22
Nodes (8): Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose, Users

### Community 67 - "DESIGN.md — Digi Udyog v3 ("Clean counter")"
Cohesion: 0.25
Nodes (7): Colour, DESIGN.md — Digi Udyog v3 ("Clean counter"), Motion, Principles (what made it pass), Screens (built), Shape & touch, Type

### Community 69 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, preview, test, universe

### Community 70 - "StorePage"
Cohesion: 0.19
Nodes (29): price(), catOf(), Drawer(), StorePage(), add(), addMany(), back(), basket() (+21 more)

### Community 71 - "Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked."
Cohesion: 0.17
Nodes (12): 23 Dec 2026: shop app round, 24 Dec 2026: all three sides redesigned again (owner), Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked., Login security (23 Nov 2026), Money (20–21 Dec 2026, owner), Offline (21 Dec 2026, owner), Pilot plans and tools (22 Dec 2026, owner), Second look at /v2 (22 Dec 2026, owner) (+4 more)

### Community 73 - "0016_login_lockout.sql"
Cohesion: 0.48
Nodes (6): login_alerts_store_idx, login_fails_code_at_idx, login_fails_dev_idx, public.login_alerts, public.login_fails, public.recent_login_alerts()

### Community 74 - "omnios"
Cohesion: 0.33
Nodes (5): build, ports, restart, services, omnios

### Community 78 - "universe.test.ts"
Cohesion: 0.25
Nodes (4): pub, SItem, src, PackedFile

### Community 79 - "Digi Udyog"
Cohesion: 0.33
Nodes (5): Commands (run in `app/`), Digi Udyog, Not obvious from the code, Shipping, Working style

### Community 81 - "unpacker"
Cohesion: 0.53
Nodes (6): aliasesOf(), unpacker(), nm(), vrow(), words(), unpackUniverse()

### Community 82 - "Store.tsx"
Cohesion: 0.11
Nodes (36): Stepper(), addMine(), Cart, cartKey(), CAT, catalogOf(), get(), getJson() (+28 more)

### Community 93 - "screens/Orders.tsx"
Cohesion: 0.10
Nodes (52): OrderBell(), Owner(), AskHost(), Sheet(), UpiSheet(), useL(), useT(), check() (+44 more)

### Community 94 - "merchant-walkthrough.md"
Cohesion: 0.14
Nodes (13): Measured, Measured, Real feedback from the owner, same day, Round 1: three ideas, pick one, Round 1: three quiet sketches, Round 2 and 3: objections and fixes, Round 2: the finish, Round 3: every screen, real tasks (+5 more)

### Community 96 - "Design rules: no screen may look made by AI"
Cohesion: 0.20
Nodes (10): Admin, `/v2/admin` (`app/src/screens/desk/desk.css`), Customer pages, `/s /o /b /k` (`app/src/ui2/customer.css`), Design rules: no screen may look made by AI, Do instead, First look, `/v2`, Measures every screen must pass, Never use, Shopkeeper app, `/` (`app/src/ui2/shop.css`) (+2 more)

### Community 98 - "Merchant walkthrough — simulated, not real feedback"
Cohesion: 0.20
Nodes (10): Fixed today, Measured (facts), Measured (facts), Merchant walkthrough — simulated, not real feedback, Not done / next (ranked), Ratings (judgement) [guessing], Round 2 — after the second batch of changes (same day), Still open (+2 more)

### Community 100 - "order-push/index.ts"
Cohesion: 0.36
Nodes (9): b64(), EC, Keys, keys(), read(), rest(), send(), SVC (+1 more)

### Community 103 - "Digi Udyog: the product in one file"
Cohesion: 0.25
Nodes (8): Digi Udyog: the product in one file, Later, Others in this field, Risks, The idea, The item list ("Universe"), The problem, Words

### Community 104 - "ui1/index.ts"
Cohesion: 0.17
Nodes (6): @fontsource/hanken-grotesk@^5.3.0, @fontsource/martel-sans@^5.3.1, @fontsource/mukta@^5.3.0, @fontsource/hanken-grotesk, @fontsource/martel-sans, @fontsource/mukta

### Community 105 - "normalize.ts"
Cohesion: 0.06
Nodes (52): findCustomer(), parentNames(), lineHit(), load(), pick(), rank(), AiOut, askAi() (+44 more)

### Community 106 - "shop.ts"
Cohesion: 0.09
Nodes (34): Boot, bootAt(), BootRaw, fetchBoot(), num(), Shop, ShopItem, ShopMatchable (+26 more)

### Community 107 - "Next steps (24 Dec 2026)"
Cohesion: 0.40
Nodes (5): Later, if shops ask, Next steps (24 Dec 2026), Now, Only the owner can do, Waiting for the owner

### Community 111 - "docs/revenue.md — how Digi Udyog earns"
Cohesion: 0.50
Nodes (4): 1. Current / planned (Phase 1), 2. Future, 3. Recommended order (proposal, 23 Dec 2026; waiting for the owner), docs/revenue.md — how Digi Udyog earns

## Knowledge Gaps
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `loadShop()` connect `rupees` to `Icon`, `shop.ts`, `Udhaar.tsx`, `Voice.tsx`, `Hisaab.tsx`, `parse.ts`, `common.tsx`, `HomeTools.tsx`, `successFx`, `understand`, `Offline plan (built 21 Dec 2026)`, `useT`, `normalize.ts`, `shop.ts`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **Should `public.bills` be split into smaller, more focused modules?**
  _Cohesion score 0.053211351755041075 - nodes in this community are weakly interconnected._
- **Why does `The gaps` connect `Offline plan (built 21 Dec 2026)` to `rupees`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **Should `Icon` be split into smaller, more focused modules?**
  _Cohesion score 0.07960199004975124 - nodes in this community are weakly interconnected._
- **Should `shop.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1028225806451613 - nodes in this community are weakly interconnected._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.0784313725490196 - nodes in this community are weakly interconnected._
- **Should `rupees` be split into smaller, more focused modules?**
  _Cohesion score 0.08245981830887492 - nodes in this community are weakly interconnected._