# Graph Report - OmniOS  (2026-12-21)

## Corpus Check
- 172 files · ~169,446 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: (none) 5, .woff2 5, .ico 1)

## Summary
- 1801 nodes · 4813 edges · 99 communities (81 shown, 18 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 29 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `88446843`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public.bills
- Extras.tsx
- shop.ts
- public.stores
- successFx
- universe.ts
- anon
- ui.tsx
- Hisaab.tsx
- Money.tsx
- v2/Home.tsx
- Voice.tsx
- parse.ts
- normalize.ts
- App.tsx
- public.save_bill
- useLoad
- call
- build-universe.mjs
- Distributor side: design (for approval, nothing built yet)
- Orders.tsx
- Settings.tsx
- core.tsx
- BillCard.tsx
- supabase.ts
- Udhaar.tsx
- 0036_sponsored.sql
- Parts.tsx
- 0013_fk_indexes.sql
- useLoad
- listen
- stt2.test.ts
- assistant.ts
- Admin.tsx
- compilerOptions
- match.ts
- package.json
- homeLogic.ts
- compilerOptions
- Plans.tsx
- Icon
- store.tsx
- PLAN.md — Digi Udyog: idea, phases and plan (updated 21 Dec 2026)
- admin/index.ts
- Pricing plan (draft, 30 Nov 2026) — to be confirmed by the owner
- devDependencies
- BillCard.tsx
- 0014_bag_shop.sql
- public.usage_events
- Digi Udyog — Product Overview
- login/index.ts
- Poochho.tsx
- KEY
- sarvam.ts
- README.md
- understand/index.ts
- eslint.config.js
- 10. Subscription details: plan for when payments switch on (16 Dec 2026) — NOT BUILT
- understand
- offlineQueue.ts
- CLAUDE.md — standing rules for every session in this repo
- Monetisation plan: plans, payments, revenue, sponsored items
- prefs.ts
- Backend notes (Supabase)
- Product
- correction.ts
- DESIGN.md — Digi Udyog v3 ("Clean counter")
- 6. Features (live)
- scripts
- public.briefing
- Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked.
- Ask-anything assistant ("Poochho") — plan
- 0016_login_lockout.sql
- omnios
- ONLINE_STORE.md — flows (agreed 23 Nov 2026)
- visibleInterval
- vite.config.ts
- StorePage
- REVENUE.md — how Digi Udyog earns
- Ctx
- Store.tsx
- tsconfig.json
- vercel.json
- V2-CLASSES.md
- pickBest.ts
- screens/Home.tsx
- Rec
- swr.ts
- useBrief

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 99 edges
2. `useT()` - 82 edges
3. `Tap()` - 81 edges
4. `successFx()` - 63 edges
5. `errorFx()` - 60 edges
6. `rupees()` - 56 edges
7. `navigate()` - 53 edges
8. `public.stores` - 52 edges
9. `toast()` - 51 edges
10. `Voice()` - 49 edges

## Surprising Connections (you probably didn't know these)
- `The gaps` --references--> `loadShop()`  [INFERRED]
  docs/offline-plan.md → app/src/lib/shop.ts
- `toggle()` --indirect_call--> `KEY()`  [INFERRED]
  app/src/screens/Admin.tsx → app/src/voice/flavour.ts
- `udhaar_store_client_key_uq` --indexes--> `public.udhaar_entries`  [EXTRACTED]
  supabase/migrations/0039_offline_sync.sql → supabase/migrations/0002_items_bills_udhaar.sql
- `TERMS` --calls--> `useT()`  [EXTRACTED]
  app/src/screens/Extras.tsx → app/src/lib/i18n.tsx
- `ids()` --calls--> `parse()`  [EXTRACTED]
  app/src/voice/__tests__/parse.test.ts → app/src/voice/parse.ts

## Import Cycles
- None detected.

## Communities (99 total, 18 thin omitted)

### Community 0 - "public.bills"
Cohesion: 0.07
Nodes (53): customers_name, public.add_stock(), public.bill_lines, public.bills, public._customer(), public.customer_balances, public.customers, public._item() (+45 more)

### Community 1 - "Extras.tsx"
Cohesion: 0.19
Nodes (10): Key, BagOrder, BagProduct, Bags(), load(), loadOrders(), nm(), plain() (+2 more)

### Community 2 - "shop.ts"
Cohesion: 0.11
Nodes (32): attach(), Boot, fetchBoot(), loadShop(), num(), refresh(), Shop, ShopItem (+24 more)

### Community 3 - "public.stores"
Cohesion: 0.09
Nodes (36): payments_campaign_idx, payments_paid_on_idx, payments_store_idx, public.app_settings, public.audit_log, public.discounts, public.next_receipt_no(), public.payments (+28 more)

### Community 4 - "successFx"
Cohesion: 0.09
Nodes (47): toast(), errorFx(), successFx(), makeLogo(), canUndo(), invalidateShop(), BillDetail(), load() (+39 more)

### Community 5 - "universe.ts"
Cohesion: 0.08
Nodes (38): pub, SItem, src, aliasesOf(), autoHi(), build(), fetchFile(), fetchPointer() (+30 more)

### Community 6 - "anon"
Cohesion: 0.11
Nodes (20): public.device_ping(), public.device_revoke(), public.login_attempts, public.my_store_id(), public.store_devices, store_devices_store, public.undo_bill(), public.admin_bag_margin() (+12 more)

### Community 7 - "ui.tsx"
Cohesion: 0.08
Nodes (30): Logo(), P, Ask, push(), Sheet(), TabId, TABS, ToastMsg (+22 more)

### Community 8 - "Hisaab.tsx"
Cohesion: 0.09
Nodes (33): back(), Period, PeriodBar(), PeriodKey, periodOf(), rangeInstants(), ArtBills(), BillRow (+25 more)

### Community 9 - "Money.tsx"
Cohesion: 0.10
Nodes (38): dd(), Billing, Due, LIMITS, PAID_PLANS, Pay, PayForm(), submit() (+30 more)

### Community 10 - "v2/Home.tsx"
Cohesion: 0.11
Nodes (36): rupees(), navigate(), useNewOrders(), Actions(), Bills(), Brief, CardHead(), clock() (+28 more)

### Community 11 - "Voice.tsx"
Cohesion: 0.11
Nodes (30): MicProps, Customer, priceOf(), billText(), fmtQty(), itemLabel(), LineRow(), opt() (+22 more)

### Community 12 - "parse.ts"
Cohesion: 0.09
Nodes (40): extractPay(), isNumberWord(), ADDRESS, baseAmt(), cleanName(), CUSTOMER_TAIL, dimOf(), dropTailEnd() (+32 more)

### Community 13 - "normalize.ts"
Cohesion: 0.07
Nodes (34): heardNumber(), BRAND_RE, BRANDS, correct(), dec(), DV_C, DV_M, DV_V (+26 more)

### Community 14 - "App.tsx"
Cohesion: 0.11
Nodes (35): Admin, AllReceipts, App(), Bags, BalancePage, BillDetail, BillPage, Bills (+27 more)

### Community 15 - "public.save_bill"
Cohesion: 0.15
Nodes (7): public.open_flags(), public.pay_udhaar(), public.resolve_flag(), public.save_bill(), public.sync_flags, sync_flags_open_idx, udhaar_store_client_key_uq

### Community 16 - "useLoad"
Cohesion: 0.07
Nodes (25): Demand(), FEAT, Interest(), Line, Margin, Order, Prod, Req (+17 more)

### Community 17 - "call"
Cohesion: 0.10
Nodes (31): AdminLogin(), submit(), Act, call(), Discounts(), PlanCard(), save(), Plans() (+23 more)

### Community 18 - "build-universe.mjs"
Cohesion: 0.08
Nodes (25): aliasEnc(), align(), body, CH(), dedupe(), dedupeV(), ens, hash (+17 more)

### Community 19 - "Distributor side: design (for approval, nothing built yet)"
Cohesion: 0.06
Nodes (29): Data (new tables, all with row-level security), Distributor side: design (for approval, nothing built yet), Goal, Not in v1, Open questions for the owner, Risks (ranked), Screens, Test before building more (pilot plan) (+21 more)

### Community 20 - "Orders.tsx"
Cohesion: 0.12
Nodes (26): BAR, initials(), lineTot(), lname(), money(), OLine, Order, OrderDetail() (+18 more)

### Community 21 - "Settings.tsx"
Cohesion: 0.15
Nodes (17): askText(), pushAsk(), buzz(), notifyFx(), setSound(), soundEnabled(), tapFx(), tone() (+9 more)

### Community 22 - "core.tsx"
Cohesion: 0.15
Nodes (22): ago(), csvCell(), fullTime(), saveFile(), Browse, Cell(), Data(), csv() (+14 more)

### Community 23 - "BillCard.tsx"
Cohesion: 0.20
Nodes (20): L3, CxBrand(), CxError(), CxLangs(), CxSkeleton(), ERR, initials(), Letterhead() (+12 more)

### Community 24 - "supabase.ts"
Cohesion: 0.12
Nodes (19): SUPABASE_KEY, SUPABASE_URL, authed(), AuthEvent, bucket(), current(), db, FnResult (+11 more)

### Community 25 - "Udhaar.tsx"
Cohesion: 0.20
Nodes (10): custLabel(), ago(), Cust, Entry, initials(), RowSk(), UdhaarList(), CustomerPicker() (+2 more)

### Community 26 - "0036_sponsored.sql"
Cohesion: 0.11
Nodes (26): public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.stores, public.store_public(), stores_city_idx, stores_pincode_idx (+18 more)

### Community 27 - "Parts.tsx"
Cohesion: 0.11
Nodes (17): adb, num(), Alert, Attention(), COLS, Delta(), Detail, idle() (+9 more)

### Community 28 - "0013_fk_indexes.sql"
Cohesion: 0.14
Nodes (13): bill_lines_bill_id_idx, bill_lines_item_id_idx, bills_customer_id_idx, bills_order_id_idx, item_aliases_item_id_idx, item_requests_item_id_idx, item_requests_store_id_idx, order_lines_item_id_idx (+5 more)

### Community 29 - "useLoad"
Cohesion: 0.11
Nodes (32): A2, An, Analytics(), Daily(), DAYS, Deep(), Heat(), hr() (+24 more)

### Community 30 - "listen"
Cohesion: 0.16
Nodes (16): addSegment(), combineAlternatives(), key(), listen(), all(), commit(), finish(), startOne() (+8 more)

### Community 31 - "stt2.test.ts"
Cohesion: 0.20
Nodes (14): loadUniverse(), universeMatchables(), load(), buildIndex(), L(), P(), fullShop(), TestShop (+6 more)

### Community 32 - "assistant.ts"
Cohesion: 0.14
Nodes (18): addDays(), entity(), EXAMPLES, Intent, iso(), lastDays(), norm(), NUMW (+10 more)

### Community 33 - "Admin.tsx"
Cohesion: 0.16
Nodes (15): Admin(), toggle(), useLoad(), Dashboard(), act(), refresh(), fromHash(), Mode (+7 more)

### Community 34 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 35 - "match.ts"
Cohesion: 0.11
Nodes (27): findCustomer(), parentNames(), spokenAliases(), lineHit(), load(), pick(), rank(), CATALOG (+19 more)

### Community 36 - "package.json"
Cohesion: 0.13
Nodes (20): dependencies, @fontsource/hanken-grotesk@^5.3.0, @fontsource/martel-sans@^5.3.1, @fontsource/mukta@^5.3.0, @fontsource/palanquin@^5.3.1, preact@^11.3.0, qrcode@^1.5.4, @supabase/postgrest-js@^2.119.2 (+12 more)

### Community 37 - "homeLogic.ts"
Cohesion: 0.14
Nodes (14): Bar, dayPhase(), DayPt, istDay(), Phase, vsYesterday(), weekBars(), Build (5 steps) (+6 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 39 - "Plans.tsx"
Cohesion: 0.20
Nodes (15): offerFor(), PlanInfo, refreshPlan(), subs, usePlan(), BASE, Current(), day() (+7 more)

### Community 40 - "Icon"
Cohesion: 0.15
Nodes (32): Icon(), NumberSheet(), AskHost(), BottomBar(), tab(), FlowBar(), HomeBtn(), LoadError() (+24 more)

### Community 41 - "store.tsx"
Cohesion: 0.21
Nodes (13): deviceKey(), deviceLabel(), LoginResult, storeLogin(), Ctx, due(), logUsage(), State (+5 more)

### Community 42 - "PLAN.md — Digi Udyog: idea, phases and plan (updated 21 Dec 2026)"
Cohesion: 0.12
Nodes (16): 10. Timeline, 11. Risks, 12. Open decisions / owner-only items, 1. The idea, 2. The problem, 3. Users, 4. Product principles (hard rules), 5. Phases (+8 more)

### Community 43 - "admin/index.ts"
Cohesion: 0.15
Nodes (8): BAG_STATUS, BROWSE, cors, db, fail(), json(), rpc(), toCsv()

### Community 44 - "Pricing plan (draft, 30 Nov 2026) — to be confirmed by the owner"
Cohesion: 0.17
Nodes (12): 1. What each shop costs us (so price never loses money), 2. Plans we tested, 3. Three very different merchants (simulated reactions), 4. What the loop tells us, 5. Recommended launch (for pilots), 6. Numbers to sanity-check (assumptions), 7. Questions for the owner (answer when we build the pricing page), 8. Owner decisions (30 Nov) and the plan for the Plans page — NOT BUILT YET (plan first) (+4 more)

### Community 45 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint@^10.17.0, @types/qrcode@^1.5.5, @types/react@^19.1.2, @types/react-dom@^19.1.2, typescript@~6.0.0, vite@^8.4.5, vitest@^5.1.2 (+6 more)

### Community 46 - "BillCard.tsx"
Cohesion: 0.21
Nodes (12): BILL_T, BillCard(), BillData, BillLine, billMessage(), CAT, itemName(), units (+4 more)

### Community 47 - "0014_bag_shop.sql"
Cohesion: 0.29
Nodes (11): bag_order_lines_order_idx, bag_order_lines_product_idx, bag_orders_status_idx, bag_orders_store_idx, public.bag_order_lines, public.bag_orders, public.bag_products, public.cancel_bag_order() (+3 more)

### Community 48 - "public.usage_events"
Cohesion: 0.18
Nodes (11): public.usage_events, bills_created_idx, public.admin_overview(), public.admin_shops_list(), public.admin_usage_summary(), usage_events_kind_at_idx, public.sarvam_seconds(), usage_events_kind_at (+3 more)

### Community 49 - "Digi Udyog — Product Overview"
Cohesion: 0.15
Nodes (13): 10. Competitive landscape, 11. Business model (draft), 12. Phase 2 (intentionally not detailed), 13. Glossary, 1. Summary, 2. The problem, 3. The solution and its rules, 4. Users (+5 more)

### Community 50 - "login/index.ts"
Cohesion: 0.28
Nodes (12): cors, deviceHash(), insert(), json(), legacyPassword(), login(), rest(), sessionIdOf() (+4 more)

### Community 51 - "Poochho.tsx"
Cohesion: 0.19
Nodes (18): Parsed, plan(), speakOn(), speakRate(), speak(), speechSupported(), Answer, format() (+10 more)

### Community 52 - "KEY"
Cohesion: 0.18
Nodes (7): cached, clearPlanCache(), session, KEY(), BUDGET_MIN, cors, PER_DAY

### Community 53 - "sarvam.ts"
Cohesion: 0.16
Nodes (13): Clip, hear(), hearOn(), markClash(), offUntil(), record(), release(), topItems() (+5 more)

### Community 54 - "README.md"
Cohesion: 0.17
Nodes (6): PROJECT.md — OmniOS brief (owner: Avyan). Read at the start of every session., Digi Udyog, For developers, How it is built, Run with Docker, What works today

### Community 55 - "understand/index.ts"
Cohesion: 0.24
Nodes (9): ask(), cors, found(), json(), log(), models(), RECEIPT_SCHEMA, sarvamText() (+1 more)

### Community 56 - "eslint.config.js"
Cohesion: 0.18
Nodes (10): @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.8, globals@^17.15.0, typescript-eslint@^8.76.0, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 57 - "10. Subscription details: plan for when payments switch on (16 Dec 2026) — NOT BUILT"
Cohesion: 0.40
Nodes (5): 10.1 What is real today (checked in the code), 10.2 The weakest points (advisor view), 10.3 Rules proposed (to confirm), 10.4 Owner answers (16 Dec), 10. Subscription details: plan for when payments switch on (16 Dec 2026) — NOT BUILT

### Community 58 - "understand"
Cohesion: 0.27
Nodes (10): AiOut, askAi(), needsAi(), isSure(), extendsOnly(), line(), lineOf(), same() (+2 more)

### Community 59 - "offlineQueue.ts"
Cohesion: 0.31
Nodes (10): enqueueBill(), flushQueue(), isOffline(), newClientKey(), Queued, queuedCount(), read(), startQueueSync() (+2 more)

### Community 60 - "CLAUDE.md — standing rules for every session in this repo"
Cohesion: 0.50
Nodes (3): Always on, CLAUDE.md — standing rules for every session in this repo, Owner rules (short form; details in DECISIONS.md)

### Community 61 - "Monetisation plan: plans, payments, revenue, sponsored items"
Cohesion: 0.20
Nodes (9): 0. Owner answers (20 Dec) that change the brief, 1. Conflicts with the code (and what I'll do), 2. Data model (migrations 0032–0036, additive, safe to re-run, RLS on all), 3. Edge functions, 4. Screens, 5. Entitlement map (what is enforced today), 6. Build order (app keeps working after each step), 7. Risks [judgement] (+1 more)

### Community 62 - "prefs.ts"
Cohesion: 0.16
Nodes (7): applyTheme(), get(), setTheme(), Theme, theme(), UNDO_MS, iosOld

### Community 63 - "Backend notes (Supabase)"
Cohesion: 0.20
Nodes (10): Admin edge function (send `{action, ...}` with the admin's bearer token), Assumptions and risks, Backend notes (Supabase), Fast gates (0038, 21 Dec), How to apply (history: first rollout of 0014–0018), Login lockout, Money (0032–0037), New tables (all RLS on, no direct writes from the app) (+2 more)

### Community 64 - "Product"
Cohesion: 0.22
Nodes (8): Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose, Users

### Community 66 - "correction.ts"
Cohesion: 0.39
Nodes (6): correctionRest(), isConfirm(), NEG, SKIP, words(), YES

### Community 67 - "DESIGN.md — Digi Udyog v3 ("Clean counter")"
Cohesion: 0.25
Nodes (7): Colour, DESIGN.md — Digi Udyog v3 ("Clean counter"), Motion, Principles (what made it pass), Screens (built), Shape & touch, Type

### Community 68 - "6. Features (live)"
Cohesion: 0.25
Nodes (8): 6.1 Billing, 6.2 Udhaar (credit) khata, 6.3 Stock (Maal), 6.4 Hisaab (accounts), 6.5 Customer side, 6.6 Admin dashboard, 6.7 Settings, 6. Features (live)

### Community 69 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, preview, test, universe

### Community 71 - "Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked."
Cohesion: 0.25
Nodes (7): Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked., Login security (23 Nov 2026), Money (20–21 Dec 2026, owner), UI redo #3 (23 Nov 2026, owner), UI redo #5 (24 Nov 2026, owner), UI redo process (23 Nov 2026, owner), Universe pricing (24 Nov 2026, owner)

### Community 72 - "Ask-anything assistant ("Poochho") — plan"
Cohesion: 0.29
Nodes (6): Ask-anything assistant ("Poochho") — plan, Build order, How it works, Phase 2 (actions, later), Question types (first set), Safety

### Community 73 - "0016_login_lockout.sql"
Cohesion: 0.48
Nodes (6): login_alerts_store_idx, login_fails_code_at_idx, login_fails_dev_idx, public.login_alerts, public.login_fails, public.recent_login_alerts()

### Community 74 - "omnios"
Cohesion: 0.33
Nodes (5): build, ports, restart, services, omnios

### Community 75 - "ONLINE_STORE.md — flows (agreed 23 Nov 2026)"
Cohesion: 0.33
Nodes (5): Customer flow (/s/<name>, no login), How customers find it, Merchant flow (app), ONLINE_STORE.md — flows (agreed 23 Nov 2026), Other agreed changes

### Community 76 - "visibleInterval"
Cohesion: 0.60
Nodes (4): visibleInterval(), start(), stop(), vis()

### Community 78 - "StorePage"
Cohesion: 0.13
Nodes (24): addMine(), Brand(), calm(), CatIcon(), catOf(), devId(), Fail(), get() (+16 more)

### Community 79 - "REVENUE.md — how Digi Udyog earns"
Cohesion: 0.50
Nodes (3): 1. Current / planned (Phase 1), 2. Future, REVENUE.md — how Digi Udyog earns

### Community 82 - "Store.tsx"
Cohesion: 0.09
Nodes (20): LANGS, logoUrl(), CAT, CAT_ICON, CAT_ORDER, CATS, ERR, Head() (+12 more)

### Community 93 - "pickBest.ts"
Cohesion: 0.20
Nodes (13): catalogIndex(), Best, isOwn(), pickBest(), PickContext, recentOf(), recentSet, scoreParsed() (+5 more)

### Community 94 - "screens/Home.tsx"
Cohesion: 0.27
Nodes (8): useQueued(), isPaid(), clock(), Home(), HomeSkeleton(), Row, Sum, useOnline()

### Community 96 - "swr.ts"
Cohesion: 0.31
Nodes (8): fetchedAt, k(), mem, readCache(), swr(), writeCache(), useRpc(), load()

## Knowledge Gaps
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Icon()` connect `Icon` to `Extras.tsx`, `successFx`, `ui.tsx`, `Hisaab.tsx`, `v2/Home.tsx`, `Voice.tsx`, `Orders.tsx`, `Settings.tsx`, `BillCard.tsx`, `Udhaar.tsx`, `Admin.tsx`, `Plans.tsx`, `BillCard.tsx`, `Poochho.tsx`, `StorePage`, `Store.tsx`, `screens/Home.tsx`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `public.bills` be split into smaller, more focused modules?**
  _Cohesion score 0.06918918918918919 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `stt2.test.ts` to `shop.ts`, `universe.ts`, `Money.tsx`, `Voice.tsx`, `normalize.ts`, `useLoad`, `listen`, `assistant.ts`, `package.json`, `homeLogic.ts`, `devDependencies`, `correction.ts`, `vite.config.ts`, `pickBest.ts`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `shop.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._
- **Why does `KEY()` connect `KEY` to `shop.ts`, `supabase.ts`, `Admin.tsx`, `Plans.tsx`, `offlineQueue.ts`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.09013605442176871 - nodes in this community are weakly interconnected._
- **Should `successFx` be split into smaller, more focused modules?**
  _Cohesion score 0.0936026936026936 - nodes in this community are weakly interconnected._