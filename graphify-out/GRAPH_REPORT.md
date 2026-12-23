# Graph Report - OmniOS  (2026-12-23)

## Corpus Check
- 238 files · ~238,705 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: .woff2 8, (none) 5, .ico 1)

## Summary
- 2425 nodes · 7417 edges · 110 communities (90 shown, 20 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 43 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a1bac798`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public.bills
- Udhaar.tsx
- shop.ts
- public.stores
- Udhaar.tsx
- universe.ts
- vitest
- Voice.tsx
- useT
- Money.tsx
- v2/Home.tsx
- Voice
- parse.ts
- anon
- App.tsx
- common.tsx
- docs/plan.md — Digi Udyog: idea, phases and plan (updated 21 Dec 2026)
- call
- build-universe.mjs
- HomeTools.tsx
- useT
- match.ts
- core.tsx
- BillCard.tsx
- supabase.ts
- Icon
- 0036_sponsored.sql
- Load
- live-only-functions.sql
- MeSheet
- speech.ts
- aisle.test.ts
- assistant.ts
- 0041_pilot_tools.sql
- compilerOptions
- Parts.tsx
- package.json
- Orders.tsx
- compilerOptions
- useLoad
- public.briefing
- build
- docs/design-v2.md: the new look, at `/`
- admin/index.ts
- Pricing plan (draft, 30 Nov 2026) — to be confirmed by the owner
- devDependencies
- universe.test.ts
- 0014_bag_shop.sql
- 6. Features (live)
- Digi Udyog — Product Overview
- login/index.ts
- ReviewScreen
- Distributor side: design (nothing built yet)
- docs/online-store.md — flows (agreed 23 Nov 2026)
- README.md
- understand/index.ts
- eslint.config.js
- Ask-anything assistant ("Poochho") — plan
- Offline plan (built 21 Dec 2026)
- Digi Udyog
- unpacker
- Monetisation plan: plans, payments, revenue, sponsored items
- ItemArt.tsx
- Backend notes (Supabase)
- Product
- Rec
- Maal.tsx
- DESIGN.md — Digi Udyog v3 ("Clean counter")
- scripts
- StorePage
- Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked.
- 0016_login_lockout.sql
- omnios
- registry.tsx
- vite.config.ts
- offlineQueue.ts
- Digi Udyog
- sw.js
- useBrief
- Store.tsx
- tsconfig.json
- vercel.json
- V2-CLASSES.md
- ui2/index.ts
- merchant-walkthrough.md
- store.tsx
- Today.tsx
- App
- main.tsx
- KEY
- order-push/index.ts
- Shop
- packs.test.ts
- hear/index.ts
- ui1/index.ts
- logo.ts
- ui.tsx
- isSure
- Ctx
- Tool

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 143 edges
2. `Tap()` - 119 edges
3. `useT()` - 102 edges
4. `navigate()` - 97 edges
5. `rupees()` - 83 edges
6. `successFx()` - 82 edges
7. `errorFx()` - 79 edges
8. `public.stores` - 77 edges
9. `toast()` - 73 edges
10. `public.items` - 64 edges

## Surprising Connections (you probably didn't know these)
- `The gaps` --references--> `loadShop()`  [INFERRED]
  docs/offline-plan.md → app/src/lib/shop.ts
- `How it loads` --references--> `lookOf()`  [INFERRED]
  docs/design-v2.md → app/src/lib/router.ts
- `goCat()` --calls--> `navigate()`  [EXTRACTED]
  app/src/screens/Store.tsx → app/src/lib/router.ts
- `itemSheet()` --indirect_call--> `kindOf()`  [INFERRED]
  app/src/screens/Store.tsx → app/src/ui2/ItemArt.tsx
- `cancel()` --calls--> `errorFx()`  [EXTRACTED]
  app/src/screens/Store.tsx → app/src/lib/feedback.ts

## Import Cycles
- None detected.

## Communities (110 total, 20 thin omitted)

### Community 0 - "public.bills"
Cohesion: 0.06
Nodes (73): public.add_customer(), public.bill_customer(), public._customer(), public.day_summary(), public.order_action(), public.public_balance(), public.set_bill_lang(), public.set_stock() (+65 more)

### Community 1 - "Udhaar.tsx"
Cohesion: 0.15
Nodes (27): rangeInstants(), ShopMark(), rupees(), contacts(), Owes, reminded(), remindUrl(), depth() (+19 more)

### Community 2 - "shop.ts"
Cohesion: 0.10
Nodes (31): attach(), Boot, bootAt(), BootRaw, Customer, fetchBoot(), loadShop(), num() (+23 more)

### Community 3 - "public.stores"
Cohesion: 0.07
Nodes (55): public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.stores, payments_campaign_idx, payments_paid_on_idx, payments_store_idx (+47 more)

### Community 4 - "Udhaar.tsx"
Cohesion: 0.08
Nodes (34): Period, LoadError(), fetchedAt, k(), mem, readCache(), swr(), clock() (+26 more)

### Community 5 - "universe.ts"
Cohesion: 0.14
Nodes (17): fetchFile(), fetchPointer(), formsCache, mm, Packed, PName, PVariant, Row (+9 more)

### Community 6 - "vitest"
Cohesion: 0.07
Nodes (47): loadUniverse(), universeMatchables(), load(), catalogIndex(), buildIndex(), Matchable, correct(), tokenize() (+39 more)

### Community 7 - "Voice.tsx"
Cohesion: 0.08
Nodes (35): priceOf(), reopen(), customItem(), distinctItems(), Draft, Kept, keptDraft(), KeptLine (+27 more)

### Community 8 - "useT"
Cohesion: 0.07
Nodes (46): itemName(), back(), PeriodBar(), periodOf(), historyFrom(), listen(), silenceFor(), speechSupported() (+38 more)

### Community 9 - "Money.tsx"
Cohesion: 0.09
Nodes (40): Billing, CYCLE, Due, LIMITS, OPEN_LIMIT, PAID_PLANS, PaidRow, Pay (+32 more)

### Community 10 - "v2/Home.tsx"
Cohesion: 0.08
Nodes (40): useNewOrders(), Actions(), Bills(), Brief, CardHead(), dateLine(), dayMonth(), DAYS_HG (+32 more)

### Community 11 - "Voice"
Cohesion: 0.07
Nodes (51): billMessage(), MicProps, canUndo(), Clip, hear(), hearOn(), markClash(), offUntil() (+43 more)

### Community 12 - "parse.ts"
Cohesion: 0.07
Nodes (46): read(), itemsIn(), unitOf(), isNumberWord(), ADDRESS, baseAmt(), cleanName(), CUSTOMER_TAIL (+38 more)

### Community 13 - "anon"
Cohesion: 0.07
Nodes (34): public.admin_analytics2(), public.usage_events, public.device_ping(), public.device_revoke(), public.login_attempts, public.my_store_id(), public.store_devices, store_devices_store (+26 more)

### Community 14 - "App.tsx"
Cohesion: 0.10
Nodes (37): AllReceipts, AskedList, Aur, Bags, BillDetail, Bills, Damage, DeadStock (+29 more)

### Community 15 - "common.tsx"
Cohesion: 0.07
Nodes (54): NumberSheet(), say(), PlusNote(), rsPaise(), usePlusPrice(), Say, useL(), useStore() (+46 more)

### Community 16 - "docs/plan.md — Digi Udyog: idea, phases and plan (updated 21 Dec 2026)"
Cohesion: 0.12
Nodes (16): 10. Timeline, 11. Risks, 12. Open decisions / owner-only items, 1. The idea, 2. The problem, 3. Users, 4. Product principles (hard rules), 5. Phases (+8 more)

### Community 17 - "call"
Cohesion: 0.13
Nodes (25): call(), Discounts(), PlanCard(), save(), Plans(), SettingsCard(), toPaise(), Sponsored (+17 more)

### Community 18 - "build-universe.mjs"
Cohesion: 0.08
Nodes (25): aliasEnc(), align(), body, CH(), dedupe(), dedupeV(), ens, hash (+17 more)

### Community 19 - "HomeTools.tsx"
Cohesion: 0.09
Nodes (33): offerFor(), PlanInfo, refreshPlan(), subs, trialLeft(), usePlan(), BASE, Current() (+25 more)

### Community 20 - "useT"
Cohesion: 0.09
Nodes (53): NotFound(), toast(), errorFx(), successFx(), billTotal(), pendingEffects(), invalidateShop(), markDirty() (+45 more)

### Community 21 - "match.ts"
Cohesion: 0.07
Nodes (45): nameHit(), findCustomer(), lineHit(), load(), pick(), rank(), AiOut, bigrams() (+37 more)

### Community 22 - "core.tsx"
Cohesion: 0.14
Nodes (22): csvCell(), fullTime(), saveFile(), Browse, Cell(), Data(), csv(), label() (+14 more)

### Community 23 - "BillCard.tsx"
Cohesion: 0.13
Nodes (29): BILL_T, BillCard(), BillData, BillLine, CAT, L3, units, CxBrand() (+21 more)

### Community 24 - "supabase.ts"
Cohesion: 0.14
Nodes (16): authed(), AuthEvent, bucket(), current(), db, FnResult, invoke(), Listener (+8 more)

### Community 25 - "Icon"
Cohesion: 0.06
Nodes (53): OrderBell(), Owner(), Icon(), AskHost(), askText(), BottomBar(), tab(), EmptyText() (+45 more)

### Community 26 - "0036_sponsored.sql"
Cohesion: 0.15
Nodes (20): public.customer_edit_order(), public.request_item(), public.my_sponsored(), public.place_order(), public.sponsor_brands, public.sponsor_campaign_items, public.sponsor_campaigns, public.sponsor_event() (+12 more)

### Community 27 - "Load"
Cohesion: 0.17
Nodes (16): Act, Load(), PlanPanel(), Card(), AISLES, Have, ItemSetup(), New (+8 more)

### Community 28 - "live-only-functions.sql"
Cohesion: 0.07
Nodes (36): public.order_line_available(), public.request_status(), bill_lines_bill_id_idx, bill_lines_item_id_idx, bills_customer_id_idx, bills_order_id_idx, item_aliases_item_id_idx, item_requests_item_id_idx (+28 more)

### Community 29 - "MeSheet"
Cohesion: 0.36
Nodes (8): addMine(), devId(), get(), save(), put(), readMine(), place(), keep()

### Community 30 - "speech.ts"
Cohesion: 0.14
Nodes (13): addSegment(), combineAlternatives(), key(), all(), commit(), finish(), startOne(), text() (+5 more)

### Community 31 - "aisle.test.ts"
Cohesion: 0.44
Nodes (7): alike(), byName(), I, packsOf(), sizeNum(), splitSize(), all

### Community 32 - "assistant.ts"
Cohesion: 0.10
Nodes (29): addDays(), entity(), EXAMPLES, HI, hi(), Intent, iso(), lastDays() (+21 more)

### Community 33 - "0041_pilot_tools.sql"
Cohesion: 0.07
Nodes (41): public.pay_supplier(), supplier_entries_supplier_id_idx, public.ask_supplier_due(), asked_items_item_idx, asked_items_store_idx, damage_items_item_idx, damage_items_store_idx, damage_items_supplier_idx (+33 more)

### Community 34 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 35 - "Parts.tsx"
Cohesion: 0.07
Nodes (46): A2, An, Analytics(), Daily(), DAYS, Deep(), Heat(), hr() (+38 more)

### Community 36 - "package.json"
Cohesion: 0.17
Nodes (14): dependencies, @fontsource/ibm-plex-sans-devanagari@^5.3.1, preact@^11.3.0, qrcode@^1.5.4, @supabase/postgrest-js@^2.119.2, @supabase/supabase-js@^2.119.2, name, private (+6 more)

### Community 37 - "Orders.tsx"
Cohesion: 0.06
Nodes (79): notifyFx(), Lang, arrivals, check(), countPhones(), Counts, counts, L3 (+71 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 39 - "useLoad"
Cohesion: 0.09
Nodes (26): Admin(), AdminLogin(), submit(), Dashboard(), act(), refresh(), Desk, fromHash() (+18 more)

### Community 40 - "public.briefing"
Cohesion: 0.27
Nodes (4): public.briefing(), public.request_bags(), public.briefing(), public.today_summary()

### Community 41 - "build"
Cohesion: 0.17
Nodes (15): withVariant(), build(), findInUniverse(), formsOf(), norm(), parentNames(), sizeForms(), slug() (+7 more)

### Community 42 - "docs/design-v2.md: the new look, at `/`"
Cohesion: 0.29
Nodes (7): lookOf(), Before changing it, Colour: blue and amber, two complementary colours, Direction, docs/design-v2.md: the new look, at `/`, How it loads, Rules

### Community 43 - "admin/index.ts"
Cohesion: 0.15
Nodes (8): BAG_STATUS, BROWSE, cors, db, fail(), json(), rpc(), toCsv()

### Community 44 - "Pricing plan (draft, 30 Nov 2026) — to be confirmed by the owner"
Cohesion: 0.11
Nodes (17): 10.1 What is real today (checked in the code), 10.2 The weakest points (advisor view), 10.3 Rules proposed (to confirm), 10.4 Owner answers (16 Dec), 10. Subscription details: plan for when payments switch on (16 Dec 2026) — NOT BUILT, 1. What each shop costs us (so price never loses money), 2. Plans we tested, 3. Three very different merchants (simulated reactions) (+9 more)

### Community 45 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint@^10.17.0, @types/qrcode@^1.5.5, @types/react@^19.1.2, @types/react-dom@^19.1.2, typescript@~6.0.0, vite@^8.4.5, vitest@^5.1.2 (+6 more)

### Community 46 - "universe.test.ts"
Cohesion: 0.25
Nodes (4): pub, SItem, src, PackedFile

### Community 47 - "0014_bag_shop.sql"
Cohesion: 0.29
Nodes (11): bag_order_lines_order_idx, bag_order_lines_product_idx, bag_orders_status_idx, bag_orders_store_idx, public.bag_order_lines, public.bag_orders, public.bag_products, public.cancel_bag_order() (+3 more)

### Community 48 - "6. Features (live)"
Cohesion: 0.25
Nodes (8): 6.1 Billing, 6.2 Udhaar (credit) khata, 6.3 Stock (Maal), 6.4 Hisaab (accounts), 6.5 Customer side, 6.6 Admin dashboard, 6.7 Settings, 6. Features (live)

### Community 49 - "Digi Udyog — Product Overview"
Cohesion: 0.15
Nodes (13): 10. Competitive landscape, 11. Business model (draft), 12. Phase 2 (intentionally not detailed), 13. Glossary, 1. Summary, 2. The problem, 3. The solution and its rules, 4. Users (+5 more)

### Community 50 - "login/index.ts"
Cohesion: 0.28
Nodes (12): cors, deviceHash(), insert(), json(), legacyPassword(), login(), rest(), sessionIdOf() (+4 more)

### Community 51 - "ReviewScreen"
Cohesion: 0.12
Nodes (26): UpiQr(), enqueueBill(), enqueuePay(), flushQueue(), isOffline(), isTmp(), newClientKey(), tmpMap() (+18 more)

### Community 52 - "Distributor side: design (nothing built yet)"
Cohesion: 0.18
Nodes (11): Data (new tables, all with row-level security), Distributor side: design (nothing built yet), Goal, Not in v1, Open questions for the owner, Risks (ranked), Screens, Test before building more (pilot plan) (+3 more)

### Community 53 - "docs/online-store.md — flows (agreed 23 Nov 2026)"
Cohesion: 0.33
Nodes (5): Customer flow (/s/<name>, no login), docs/online-store.md — flows (agreed 23 Nov 2026), How customers find it, Merchant flow (app), Other agreed changes

### Community 54 - "README.md"
Cohesion: 0.15
Nodes (8): Later, if shops ask, Next steps (23 Dec 2026), Now, Only the owner can do, 1. Current / planned (Phase 1), 2. Future, docs/revenue.md — how Digi Udyog earns, PROJECT.md — OmniOS brief (owner: Avyan). Read at the start of every session.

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

### Community 60 - "unpacker"
Cohesion: 0.36
Nodes (8): aliasesOf(), autoHi(), unpacker(), nm(), vrow(), words(), unpackUniverse(), vhi()

### Community 61 - "Monetisation plan: plans, payments, revenue, sponsored items"
Cohesion: 0.20
Nodes (9): 0. Owner answers (20 Dec) that change the brief, 1. Conflicts with the code (and what I'll do), 2. Data model (migrations 0032–0036, additive, safe to re-run, RLS on all), 3. Edge functions, 4. Screens, 5. Entitlement map (as built on 20 Dec; today's limits are in docs/pricing.md), 6. Build order (app keeps working after each step), 7. Risks [judgement] (+1 more)

### Community 62 - "ItemArt.tsx"
Cohesion: 0.11
Nodes (23): money(), Picker(), Mine(), Price(), AISLE, AisleArt(), Art(), artOf() (+15 more)

### Community 63 - "Backend notes (Supabase)"
Cohesion: 0.15
Nodes (12): Admin edge function (send `{action, ...}` with the admin's bearer token), Assumptions and risks, Backend notes (Supabase), Fast gates (0038, 21 Dec), How to apply (history: first rollout of 0014–0018), Login lockout, Money (0032–0037), New tables (all RLS on, no direct writes from the app) (+4 more)

### Community 64 - "Product"
Cohesion: 0.22
Nodes (8): Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose, Users

### Community 66 - "Maal.tsx"
Cohesion: 0.13
Nodes (14): Chips(), SortBy(), ForecastCard(), CAT, Flt, fmt(), Maal(), load() (+6 more)

### Community 67 - "DESIGN.md — Digi Udyog v3 ("Clean counter")"
Cohesion: 0.29
Nodes (7): Colour, DESIGN.md — Digi Udyog v3 ("Clean counter"), Motion, Principles (what made it pass), Screens (built), Shape & touch, Type

### Community 69 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, preview, test, universe

### Community 70 - "StorePage"
Cohesion: 0.16
Nodes (22): Brand(), catOf(), clockIn(), Fail(), itemsWord(), MeSheet(), OrderPage(), cancel() (+14 more)

### Community 71 - "Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked."
Cohesion: 0.17
Nodes (11): 23 Dec 2026: shop app round, Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked., Login security (23 Nov 2026), Money (20–21 Dec 2026, owner), Offline (21 Dec 2026, owner), Pilot plans and tools (22 Dec 2026, owner), Second look at /v2 (22 Dec 2026, owner), UI redo #3 (23 Nov 2026, owner) (+3 more)

### Community 73 - "0016_login_lockout.sql"
Cohesion: 0.48
Nodes (6): login_alerts_store_idx, login_fails_code_at_idx, login_fails_dev_idx, public.login_alerts, public.login_fails, public.recent_login_alerts()

### Community 74 - "omnios"
Cohesion: 0.33
Nodes (5): build, ports, restart, services, omnios

### Community 76 - "registry.tsx"
Cohesion: 0.09
Nodes (25): useLoad(), Pilot(), Bags(), CreateStore(), Demand(), Export(), get(), FEAT (+17 more)

### Community 78 - "offlineQueue.ts"
Cohesion: 0.18
Nodes (16): NeedsNet(), NetNote(), enqueue(), mark(), QKind, Queued, queued, queuedCount() (+8 more)

### Community 79 - "Digi Udyog"
Cohesion: 0.33
Nodes (5): Commands (run in `app/`), Digi Udyog, Not obvious from the code, Shipping, Working style

### Community 82 - "Store.tsx"
Cohesion: 0.08
Nodes (23): LANGS, logoUrl(), Store, useWide(), CAT, CAT_ORDER, CATS, ERR (+15 more)

### Community 94 - "merchant-walkthrough.md"
Cohesion: 0.08
Nodes (23): Fixed today, Measured, Measured, Measured (facts), Measured (facts), Merchant walkthrough — simulated, not real feedback, Not done / next (ranked), Ratings (judgement) [guessing] (+15 more)

### Community 95 - "store.tsx"
Cohesion: 0.23
Nodes (12): deviceKey(), deviceLabel(), LoginResult, storeLogin(), Ctx, due(), logUsage(), State (+4 more)

### Community 96 - "Today.tsx"
Cohesion: 0.08
Nodes (35): adb, Shop, ShopsLoad, HealthTag(), HI, Ic(), Seg(), At (+27 more)

### Community 97 - "App"
Cohesion: 0.14
Nodes (12): Admin, App(), BalancePage, BillPage, OrderPage, StorePage, ToastHost(), I18nProvider() (+4 more)

### Community 98 - "main.tsx"
Cohesion: 0.21
Nodes (8): applyTheme(), get(), setTheme(), Theme, theme(), UNDO_MS, iosOld, start()

### Community 99 - "KEY"
Cohesion: 0.24
Nodes (10): All, KEEP, Mark, markedAt(), read(), setMark(), cached, session (+2 more)

### Community 100 - "order-push/index.ts"
Cohesion: 0.36
Nodes (9): b64(), EC, Keys, keys(), read(), rest(), send(), SVC (+1 more)

### Community 101 - "Shop"
Cohesion: 0.36
Nodes (9): Shop, start(), live(), viaSarvam(), acceptSarvam(), bestReading(), names(), recent() (+1 more)

### Community 102 - "packs.test.ts"
Cohesion: 0.32
Nodes (3): pack(), packOf(), PACKS

### Community 103 - "hear/index.ts"
Cohesion: 0.29
Nodes (3): BUDGET_MIN, cors, PER_DAY

### Community 104 - "ui1/index.ts"
Cohesion: 0.20
Nodes (4): @fontsource/hanken-grotesk@^5.3.0, @fontsource/martel-sans@^5.3.1, @fontsource/hanken-grotesk, @fontsource/martel-sans

### Community 105 - "logo.ts"
Cohesion: 0.40
Nodes (3): SUPABASE_KEY, SUPABASE_URL, makeLogo()

### Community 106 - "ui.tsx"
Cohesion: 0.12
Nodes (23): Logo(), P, PeriodKey, Ask, push(), TabId, TABS, TABS2 (+15 more)

### Community 107 - "isSure"
Cohesion: 0.80
Nodes (5): isSure(), extendsOnly(), line(), lineOf(), same()

## Knowledge Gaps
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `loadShop()` connect `shop.ts` to `Udhaar.tsx`, `Udhaar.tsx`, `vitest`, `useT`, `v2/Home.tsx`, `Voice`, `parse.ts`, `common.tsx`, `useT`, `match.ts`, `Icon`, `Offline plan (built 21 Dec 2026)`, `Maal.tsx`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `public.bills` be split into smaller, more focused modules?**
  _Cohesion score 0.0553290623179965 - nodes in this community are weakly interconnected._
- **Why does `The gaps` connect `Offline plan (built 21 Dec 2026)` to `shop.ts`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `Udhaar.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14795008912655971 - nodes in this community are weakly interconnected._
- **Should `shop.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10241820768136557 - nodes in this community are weakly interconnected._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.07484909456740442 - nodes in this community are weakly interconnected._
- **Should `Udhaar.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08383838383838384 - nodes in this community are weakly interconnected._