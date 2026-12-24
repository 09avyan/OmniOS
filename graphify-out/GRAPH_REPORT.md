# Graph Report - OmniOS  (2026-12-24)

## Corpus Check
- 257 files · ~262,296 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: .woff2 8, (none) 5, .ico 1)

## Summary
- 2645 nodes · 8115 edges · 99 communities (80 shown, 19 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 48 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b0d66f48`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public.bills
- Icon
- shop.ts
- public.stores
- rupees
- universe.ts
- normalize.ts
- Voice.tsx
- useT
- Money.tsx
- Today.tsx
- Desk.tsx
- parse.ts
- anon
- App.tsx
- common.tsx
- docs/plan.md — Digi Udyog: idea, phases and plan (updated 21 Dec 2026)
- Sponsored.tsx
- build-universe.mjs
- HomeTools.tsx
- useT
- useLoad
- Reports.tsx
- BillCard.tsx
- supabase.ts
- App
- 0036_sponsored.sql
- build-aisles.mjs
- public.orders
- start
- speech.ts
- aisle.test.ts
- assistant.ts
- 0041_pilot_tools.sql
- compilerOptions
- Parts.tsx
- package.json
- Orders.tsx
- compilerOptions
- Admin.tsx
- live-only-functions.sql
- homeLogic.ts
- docs/design-v2.md: the new look, at `/`
- admin/index.ts
- Pricing plan (draft, 30 Nov 2026) — to be confirmed by the owner
- devDependencies
- match.ts
- 0014_bag_shop.sql
- 6. Features (live)
- Digi Udyog — Product Overview
- login/index.ts
- correction.ts
- Distributor side: agreed plan (nothing built yet)
- docs/online-store.md — flows (agreed 23 Nov 2026)
- README.md
- understand/index.ts
- eslint.config.js
- Ask-anything assistant ("Poochho") — plan
- Offline plan (built 21 Dec 2026)
- Digi Udyog
- Settings.tsx
- Monetisation plan: plans, payments, revenue, sponsored items
- ItemArt.tsx
- Backend notes (Supabase)
- Product
- Tool
- public.pay_udhaar
- DESIGN.md — Digi Udyog v3 ("Clean counter")
- scripts
- StorePage
- Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked.
- 0016_login_lockout.sql
- omnios
- vite.config.ts
- offlineQueue.ts
- Digi Udyog
- sw.js
- useBrief
- Store.tsx
- tsconfig.json
- vercel.json
- V2-CLASSES.md
- merchant-walkthrough.md
- public.briefing
- order-push/index.ts
- ui1/index.ts
- useT
- Ctx
- Ctx

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 142 edges
2. `Tap()` - 118 edges
3. `useT()` - 102 edges
4. `navigate()` - 96 edges
5. `call()` - 89 edges
6. `rupees()` - 82 edges
7. `successFx()` - 82 edges
8. `errorFx()` - 80 edges
9. `public.stores` - 79 edges
10. `toast()` - 73 edges

## Surprising Connections (you probably didn't know these)
- `The gaps` --references--> `loadShop()`  [INFERRED]
  docs/offline-plan.md → app/src/lib/shop.ts
- `How it loads` --references--> `lookOf()`  [INFERRED]
  docs/design-v2.md → app/src/lib/router.ts
- `flipSpon()` --calls--> `toast()`  [EXTRACTED]
  app/src/screens/Settings.tsx → app/src/components/ui.tsx
- `askName()` --calls--> `askText()`  [EXTRACTED]
  app/src/screens/Voice.tsx → app/src/components/ui.tsx
- `gapText()` --calls--> `rupees()`  [EXTRACTED]
  app/src/screens/Hisaab.tsx → app/src/lib/i18n.tsx

## Import Cycles
- None detected.

## Communities (99 total, 19 thin omitted)

### Community 0 - "public.bills"
Cohesion: 0.07
Nodes (63): public.add_customer(), public._customer(), public.day_summary(), public.public_balance(), customers_name, public.add_stock(), public.bill_lines, public.bills (+55 more)

### Community 1 - "Icon"
Cohesion: 0.09
Nodes (48): Icon(), NetNote(), AskHost(), BottomBar(), tab(), FlowBar(), Tap(), UpiSheet() (+40 more)

### Community 2 - "shop.ts"
Cohesion: 0.07
Nodes (46): attach(), Boot, bootAt(), BootRaw, Customer, fetchBoot(), loadShop(), num() (+38 more)

### Community 3 - "public.stores"
Cohesion: 0.08
Nodes (53): public.stores, payments_campaign_idx, payments_paid_on_idx, payments_store_idx, public.app_settings, public.audit_log, public.discounts, public.next_receipt_no() (+45 more)

### Community 4 - "rupees"
Cohesion: 0.06
Nodes (56): Chips(), SortBy(), rangeInstants(), nameHit(), rupees(), All, KEEP, Mark (+48 more)

### Community 5 - "universe.ts"
Cohesion: 0.08
Nodes (39): pub, SItem, src, aliasesOf(), autoHi(), build(), fetchFile(), fetchPointer() (+31 more)

### Community 6 - "normalize.ts"
Cohesion: 0.08
Nodes (27): AiOut, isSure(), extendsOnly(), line(), lineOf(), same(), BRAND_RE, BRANDS (+19 more)

### Community 7 - "Voice.tsx"
Cohesion: 0.05
Nodes (76): MicProps, UpiQr(), canUndo(), priceOf(), Shop, ShopMatchable, billText(), caseAsk() (+68 more)

### Community 8 - "useT"
Cohesion: 0.08
Nodes (39): say(), back(), PeriodBar(), periodOf(), historyFrom(), speechSupported(), k(), readCache() (+31 more)

### Community 9 - "Money.tsx"
Cohesion: 0.05
Nodes (82): call(), Billing, CYCLE, Discounts(), Due, LIMITS, OPEN_LIMIT, PAID_PLANS (+74 more)

### Community 10 - "Today.tsx"
Cohesion: 0.09
Nodes (41): waLink(), Chart(), active(), add(), before(), daily(), M, MEASURES (+33 more)

### Community 11 - "Desk.tsx"
Cohesion: 0.07
Nodes (36): Act, Shop, signOut(), At, Desk(), Find(), fromHash(), NAV (+28 more)

### Community 12 - "parse.ts"
Cohesion: 0.05
Nodes (72): itemsIn(), Candidate, correct(), tokenize(), unitOf(), DEV_DIGITS, devToAscii(), ENG_ONES (+64 more)

### Community 13 - "anon"
Cohesion: 0.07
Nodes (37): public.admin_analytics2(), public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.usage_events, public.device_ping(), public.device_revoke() (+29 more)

### Community 14 - "App.tsx"
Cohesion: 0.09
Nodes (39): AllReceipts, AskedList, Aur, Bags, BillDetail, Bills, Damage, DeadStock (+31 more)

### Community 15 - "common.tsx"
Cohesion: 0.08
Nodes (38): custLabel(), useStore(), Caught, caughtFrom(), daysSince(), ItemCatcher(), payloadOf(), run() (+30 more)

### Community 16 - "docs/plan.md — Digi Udyog: idea, phases and plan (updated 21 Dec 2026)"
Cohesion: 0.12
Nodes (16): 10. Timeline, 11. Risks, 12. Open decisions / owner-only items, 1. The idea, 2. The problem, 3. Users, 4. Product principles (hard rules), 5. Phases (+8 more)

### Community 17 - "Sponsored.tsx"
Cohesion: 0.14
Nodes (18): Sponsored, Brand, Campaign, CampaignForm(), save(), CampaignReport(), Item, List (+10 more)

### Community 18 - "build-universe.mjs"
Cohesion: 0.08
Nodes (25): aliasEnc(), align(), body, CH(), dedupe(), dedupeV(), ens, hash (+17 more)

### Community 19 - "HomeTools.tsx"
Cohesion: 0.08
Nodes (45): PlusNote(), rsPaise(), usePlusPrice(), Say, useL(), useNewOrders(), offerFor(), PlanInfo (+37 more)

### Community 20 - "useT"
Cohesion: 0.06
Nodes (65): NumberSheet(), NotFound(), push(), toast(), TopBar(), buzz(), errorFx(), successFx() (+57 more)

### Community 21 - "useLoad"
Cohesion: 0.06
Nodes (75): num(), useLoad(), Adverts(), Brand, Campaign, Form(), save(), Item (+67 more)

### Community 22 - "Reports.tsx"
Cohesion: 0.11
Nodes (24): csvCell(), saveFile(), csv(), csv(), csv(), csv(), moneyCsv(), A2 (+16 more)

### Community 23 - "BillCard.tsx"
Cohesion: 0.12
Nodes (33): BILL_T, BillCard(), BillData, BillLine, billMessage(), CAT, itemName(), L3 (+25 more)

### Community 24 - "supabase.ts"
Cohesion: 0.07
Nodes (27): SUPABASE_KEY, SUPABASE_URL, cached, authed(), AuthEvent, bucket(), current(), db (+19 more)

### Community 25 - "App"
Cohesion: 0.20
Nodes (10): Admin, App(), BalancePage, BillPage, Desk, OrderPage, StorePage, ToastHost() (+2 more)

### Community 26 - "0036_sponsored.sql"
Cohesion: 0.15
Nodes (19): public.customer_edit_order(), public.request_item(), public.my_sponsored(), public.place_order(), public.sponsor_brands, public.sponsor_campaign_items, public.sponsor_campaigns, public.sponsor_event() (+11 more)

### Community 27 - "build-aisles.mjs"
Cohesion: 0.12
Nodes (19): AISLE, aisle(), all, by, FLAVOUR, guess(), has, { items } (+11 more)

### Community 28 - "public.orders"
Cohesion: 0.16
Nodes (17): public.ask_online_orders(), order_new, order_push, orders_reply_by, public._expire_orders(), public.order_accept(), public._order_new(), public._order_push() (+9 more)

### Community 29 - "start"
Cohesion: 0.15
Nodes (15): Clip, hear(), hearOn(), markClash(), offUntil(), record(), release(), start() (+7 more)

### Community 30 - "speech.ts"
Cohesion: 0.11
Nodes (20): addSegment(), combineAlternatives(), key(), listen(), all(), commit(), finish(), startOne() (+12 more)

### Community 31 - "aisle.test.ts"
Cohesion: 0.44
Nodes (7): alike(), byName(), I, packsOf(), sizeNum(), splitSize(), all

### Community 32 - "assistant.ts"
Cohesion: 0.07
Nodes (38): addDays(), entity(), EXAMPLES, HI, hi(), Intent, iso(), lastDays() (+30 more)

### Community 33 - "0041_pilot_tools.sql"
Cohesion: 0.07
Nodes (41): public.pay_supplier(), supplier_entries_supplier_id_idx, public.ask_supplier_due(), asked_items_item_idx, asked_items_store_idx, damage_items_item_idx, damage_items_store_idx, damage_items_supplier_idx (+33 more)

### Community 34 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 35 - "Parts.tsx"
Cohesion: 0.04
Nodes (86): A2, An, Analytics(), Daily(), DAYS, Deep(), Heat(), hr() (+78 more)

### Community 36 - "package.json"
Cohesion: 0.15
Nodes (17): dependencies, @fontsource/anek-devanagari@^5.3.1, @fontsource/ibm-plex-sans-devanagari@^5.3.1, preact@^11.3.0, qrcode@^1.5.4, @supabase/postgrest-js@^2.119.2, @supabase/supabase-js@^2.119.2, name (+9 more)

### Community 37 - "Orders.tsx"
Cohesion: 0.06
Nodes (80): notifyFx(), arrivals, check(), countPhones(), Counts, counts, L3, minsLeft() (+72 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 39 - "Admin.tsx"
Cohesion: 0.16
Nodes (15): Admin(), useAdmin(), Dashboard(), act(), refresh(), fromHash(), Mode, Planned() (+7 more)

### Community 40 - "live-only-functions.sql"
Cohesion: 0.08
Nodes (24): public.bill_customer(), public.order_action(), public.order_line_available(), public.request_status(), public.set_bill_lang(), public.set_stock(), public.set_store_slug(), public.stock_check() (+16 more)

### Community 41 - "homeLogic.ts"
Cohesion: 0.33
Nodes (6): Bar, dayPhase(), DayPt, istDay(), Phase, weekBars()

### Community 42 - "docs/design-v2.md: the new look, at `/`"
Cohesion: 0.22
Nodes (8): linkId(), lookOf(), Before changing it, Colour: blue and amber, two complementary colours, Direction, docs/design-v2.md: the new look, at `/`, How it loads, Rules

### Community 43 - "admin/index.ts"
Cohesion: 0.15
Nodes (8): BAG_STATUS, BROWSE, cors, db, fail(), json(), rpc(), toCsv()

### Community 44 - "Pricing plan (draft, 30 Nov 2026) — to be confirmed by the owner"
Cohesion: 0.11
Nodes (17): 10.1 What is real today (checked in the code), 10.2 The weakest points (advisor view), 10.3 Rules proposed (to confirm), 10.4 Owner answers (16 Dec), 10. Subscription details: plan for when payments switch on (16 Dec 2026) — NOT BUILT, 1. What each shop costs us (so price never loses money), 2. Plans we tested, 3. Three very different merchants (simulated reactions) (+9 more)

### Community 45 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint@^10.17.0, @types/qrcode@^1.5.5, @types/react@^19.1.2, @types/react-dom@^19.1.2, typescript@~6.0.0, vite@^8.4.5, vitest@^5.1.2 (+6 more)

### Community 46 - "match.ts"
Cohesion: 0.09
Nodes (43): findCustomer(), parentNames(), lineHit(), load(), pick(), rank(), CATALOG, catalogIndex() (+35 more)

### Community 47 - "0014_bag_shop.sql"
Cohesion: 0.17
Nodes (12): bag_order_lines_order_idx, bag_order_lines_product_idx, bag_orders_status_idx, bag_orders_store_idx, public.bag_order_lines, public.bag_orders, public.bag_products, public.cancel_bag_order() (+4 more)

### Community 48 - "6. Features (live)"
Cohesion: 0.25
Nodes (8): 6.1 Billing, 6.2 Udhaar (credit) khata, 6.3 Stock (Maal), 6.4 Hisaab (accounts), 6.5 Customer side, 6.6 Admin dashboard, 6.7 Settings, 6. Features (live)

### Community 49 - "Digi Udyog — Product Overview"
Cohesion: 0.14
Nodes (13): 10. Competitive landscape, 11. Business model (draft), 12. Phase 2 (intentionally not detailed), 13. Glossary, 1. Summary, 2. The problem, 3. The solution and its rules, 4. Users (+5 more)

### Community 50 - "login/index.ts"
Cohesion: 0.28
Nodes (12): cors, deviceHash(), insert(), json(), legacyPassword(), login(), rest(), sessionIdOf() (+4 more)

### Community 51 - "correction.ts"
Cohesion: 0.39
Nodes (7): correctionRest(), isConfirm(), NEG, removeRest(), SKIP, words(), YES

### Community 52 - "Distributor side: agreed plan (nothing built yet)"
Cohesion: 0.22
Nodes (9): Data (new tables, all with row-level security), Decided by the owner, Distributor side: agreed plan (nothing built yet), Goal, Later, Risks, Start signal, Version 1, step by step (+1 more)

### Community 53 - "docs/online-store.md — flows (agreed 23 Nov 2026)"
Cohesion: 0.33
Nodes (5): Customer flow (/s/<name>, no login), docs/online-store.md — flows (agreed 23 Nov 2026), How customers find it, Merchant flow (app), Other agreed changes

### Community 54 - "README.md"
Cohesion: 0.16
Nodes (9): Later, if shops ask, Next steps (23 Dec 2026), Now, Only the owner can do, 1. Current / planned (Phase 1), 2. Future, 3. Recommended order (proposal, 23 Dec 2026; waiting for the owner), docs/revenue.md — how Digi Udyog earns (+1 more)

### Community 55 - "understand/index.ts"
Cohesion: 0.24
Nodes (9): ask(), cors, found(), json(), log(), models(), RECEIPT_SCHEMA, sarvamText() (+1 more)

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

### Community 60 - "Settings.tsx"
Cohesion: 0.09
Nodes (30): ShopMark(), askText(), pushAsk(), deviceKey(), deviceLabel(), LoginResult, storeLogin(), setSound() (+22 more)

### Community 61 - "Monetisation plan: plans, payments, revenue, sponsored items"
Cohesion: 0.20
Nodes (9): 0. Owner answers (20 Dec) that change the brief, 1. Conflicts with the code (and what I'll do), 2. Data model (migrations 0032–0036, additive, safe to re-run, RLS on all), 3. Edge functions, 4. Screens, 5. Entitlement map (as built on 20 Dec; today's limits are in docs/pricing.md), 6. Build order (app keeps working after each step), 7. Risks [judgement] (+1 more)

### Community 62 - "ItemArt.tsx"
Cohesion: 0.11
Nodes (21): pack(), AISLE, AisleArt(), Art(), artOf(), BY_CAT, CAT, DRAW (+13 more)

### Community 63 - "Backend notes (Supabase)"
Cohesion: 0.15
Nodes (12): Admin edge function (send `{action, ...}` with the admin's bearer token), Assumptions and risks, Backend notes (Supabase), Fast gates (0038, 21 Dec), How to apply (history: first rollout of 0014–0018), Login lockout, Money (0032–0037), New tables (all RLS on, no direct writes from the app) (+4 more)

### Community 64 - "Product"
Cohesion: 0.22
Nodes (8): Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose, Users

### Community 66 - "public.pay_udhaar"
Cohesion: 0.23
Nodes (6): public.open_flags(), public.pay_udhaar(), public.resolve_flag(), public.sync_flags, sync_flags_open_idx, udhaar_store_client_key_uq

### Community 67 - "DESIGN.md — Digi Udyog v3 ("Clean counter")"
Cohesion: 0.29
Nodes (7): Colour, DESIGN.md — Digi Udyog v3 ("Clean counter"), Motion, Principles (what made it pass), Screens (built), Shape & touch, Type

### Community 69 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, preview, test, universe

### Community 70 - "StorePage"
Cohesion: 0.12
Nodes (32): addMine(), Brand(), clockIn(), devId(), Fail(), get(), Head(), itemsWord() (+24 more)

### Community 71 - "Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked."
Cohesion: 0.11
Nodes (17): 23 Dec 2026: shop app round, 24 Dec 2026: all three sides redesigned again (owner), Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked., Login security (23 Nov 2026), Money (20–21 Dec 2026, owner), Offline (21 Dec 2026, owner), Pilot plans and tools (22 Dec 2026, owner), Second look at /v2 (22 Dec 2026, owner) (+9 more)

### Community 73 - "0016_login_lockout.sql"
Cohesion: 0.48
Nodes (6): login_alerts_store_idx, login_fails_code_at_idx, login_fails_dev_idx, public.login_alerts, public.login_fails, public.recent_login_alerts()

### Community 74 - "omnios"
Cohesion: 0.33
Nodes (5): build, ports, restart, services, omnios

### Community 78 - "offlineQueue.ts"
Cohesion: 0.08
Nodes (38): billTotal(), enqueue(), enqueueBill(), enqueuePay(), flushQueue(), isOffline(), isTmp(), mark() (+30 more)

### Community 79 - "Digi Udyog"
Cohesion: 0.33
Nodes (5): Commands (run in `app/`), Digi Udyog, Not obvious from the code, Shipping, Working style

### Community 82 - "Store.tsx"
Cohesion: 0.09
Nodes (21): LANGS, useWide(), CAT, CAT_ORDER, CATS, ERR, Item, Lang (+13 more)

### Community 94 - "merchant-walkthrough.md"
Cohesion: 0.08
Nodes (23): Fixed today, Measured, Measured, Measured (facts), Measured (facts), Merchant walkthrough — simulated, not real feedback, Not done / next (ranked), Ratings (judgement) [guessing] (+15 more)

### Community 95 - "public.briefing"
Cohesion: 0.27
Nodes (4): public.briefing(), public.request_bags(), public.briefing(), public.today_summary()

### Community 100 - "order-push/index.ts"
Cohesion: 0.36
Nodes (9): b64(), EC, Keys, keys(), read(), rest(), send(), SVC (+1 more)

### Community 104 - "ui1/index.ts"
Cohesion: 0.17
Nodes (6): @fontsource/hanken-grotesk@^5.3.0, @fontsource/martel-sans@^5.3.1, @fontsource/mukta@^5.3.0, @fontsource/hanken-grotesk, @fontsource/martel-sans, @fontsource/mukta

### Community 106 - "useT"
Cohesion: 0.06
Nodes (62): OrderBell(), Owner(), Logo(), P, Period, PeriodKey, Ask, EmptyText() (+54 more)

## Knowledge Gaps
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `loadShop()` connect `shop.ts` to `Icon`, `rupees`, `Voice.tsx`, `useT`, `common.tsx`, `HomeTools.tsx`, `useT`, `speech.ts`, `assistant.ts`, `match.ts`, `Offline plan (built 21 Dec 2026)`, `useT`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `public.bills` be split into smaller, more focused modules?**
  _Cohesion score 0.06722689075630252 - nodes in this community are weakly interconnected._
- **Why does `The gaps` connect `Offline plan (built 21 Dec 2026)` to `shop.ts`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Should `Icon` be split into smaller, more focused modules?**
  _Cohesion score 0.09427609427609428 - nodes in this community are weakly interconnected._
- **Should `shop.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07329462989840348 - nodes in this community are weakly interconnected._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.07701863354037267 - nodes in this community are weakly interconnected._
- **Should `rupees` be split into smaller, more focused modules?**
  _Cohesion score 0.06376811594202898 - nodes in this community are weakly interconnected._