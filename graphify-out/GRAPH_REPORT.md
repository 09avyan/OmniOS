# Graph Report - OmniOS  (2026-12-22)

## Corpus Check
- 197 files · ~207,793 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: .woff2 6, (none) 5, .ico 1)

## Summary
- 2110 nodes · 6156 edges · 100 communities (83 shown, 17 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 35 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `280a56a9`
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
- Tap
- Money.tsx
- v2/Home.tsx
- Voice.tsx
- parse.ts
- normalize.ts
- App.tsx
- common.tsx
- registry.tsx
- call
- build-universe.mjs
- Merchant walkthrough — simulated, not real feedback
- Orders.tsx
- main.tsx
- core.tsx
- BillCard.tsx
- supabase.ts
- NetNote.tsx
- 0036_sponsored.sql
- Parts.tsx
- live-only-functions.sql
- Analytics.tsx
- listen
- ShopMatchable
- assistant.ts
- 0041_pilot_tools.sql
- compilerOptions
- shop.ts
- package.json
- App
- compilerOptions
- call
- Receipt.tsx
- Bills.tsx
- PLAN.md — Digi Udyog: idea, phases and plan (updated 21 Dec 2026)
- admin/index.ts
- Pricing plan (draft, 30 Nov 2026) — to be confirmed by the owner
- devDependencies
- BillCard.tsx
- 0014_bag_shop.sql
- Maal.tsx
- Digi Udyog — Product Overview
- login/index.ts
- understand
- Distributor side: design (nothing built yet)
- universe.test.ts
- README.md
- understand/index.ts
- eslint.config.js
- Next steps (updated 22 Dec 2026)
- Offline plan (built 21 Dec 2026)
- offlineQueue.ts
- CLAUDE.md — standing rules for every session in this repo
- Monetisation plan: plans, payments, revenue, sponsored items
- ui2/index.ts
- Backend notes (Supabase)
- Product
- unpacker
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
- unpackUniverseAsync
- HomeTools.tsx
- useBrief

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 127 edges
2. `Tap()` - 106 edges
3. `useT()` - 88 edges
4. `navigate()` - 80 edges
5. `successFx()` - 74 edges
6. `errorFx()` - 71 edges
7. `rupees()` - 71 edges
8. `public.stores` - 69 edges
9. `toast()` - 65 edges
10. `public.items` - 57 edges

## Surprising Connections (you probably didn't know these)
- `The gaps` --references--> `loadShop()`  [INFERRED]
  docs/offline-plan.md → app/src/lib/shop.ts
- `toggle()` --indirect_call--> `KEY()`  [INFERRED]
  app/src/screens/Admin.tsx → app/src/voice/flavour.ts
- `PlanCard` --indirect_call--> `p()`  [INFERRED]
  app/src/screens/plus/HomeTools.tsx → app/src/screens/plus/plus.test.ts
- `start()` --calls--> `App()`  [EXTRACTED]
  app/src/main.tsx → app/src/App.tsx
- `flipSpon()` --calls--> `toast()`  [EXTRACTED]
  app/src/screens/Settings.tsx → app/src/components/ui.tsx

## Import Cycles
- None detected.

## Communities (100 total, 17 thin omitted)

### Community 0 - "public.bills"
Cohesion: 0.06
Nodes (62): public.add_customer(), public.day_summary(), public.public_balance(), customers_name, public.add_stock(), public.bill_lines, public.bills, public._customer() (+54 more)

### Community 1 - "Extras.tsx"
Cohesion: 0.28
Nodes (6): Bags(), load(), loadOrders(), nm(), plain(), RowSk()

### Community 2 - "shop.ts"
Cohesion: 0.09
Nodes (26): cached, session, firstLine(), billLinePayload(), chooseFlavour(), counts(), famCache, familyMembers() (+18 more)

### Community 3 - "public.stores"
Cohesion: 0.08
Nodes (50): public.stores, payments_campaign_idx, payments_paid_on_idx, payments_store_idx, public.app_settings, public.audit_log, public.discounts, public.next_receipt_no() (+42 more)

### Community 4 - "successFx"
Cohesion: 0.09
Nodes (62): toast(), buzz(), errorFx(), successFx(), tapFx(), tone(), makeLogo(), enqueuePay() (+54 more)

### Community 5 - "universe.ts"
Cohesion: 0.13
Nodes (25): autoHi(), build(), findInUniverse(), formsCache, formsOf(), mm, Packed, parentNames() (+17 more)

### Community 6 - "anon"
Cohesion: 0.07
Nodes (36): public.admin_analytics2(), public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.usage_events, public.device_ping(), public.device_revoke() (+28 more)

### Community 7 - "ui.tsx"
Cohesion: 0.07
Nodes (37): Logo(), P, Ask, AskHost(), push(), Sheet(), TabId, TABS (+29 more)

### Community 8 - "Tap"
Cohesion: 0.07
Nodes (57): NumberSheet(), HomeBtn(), LoadError(), Tap(), TopBar(), useT(), historyFrom(), goBack() (+49 more)

### Community 9 - "Money.tsx"
Cohesion: 0.09
Nodes (42): dd(), Billing, CYCLE, Due, LIMITS, OPEN_LIMIT, PAID_PLANS, PaidRow (+34 more)

### Community 10 - "v2/Home.tsx"
Cohesion: 0.08
Nodes (52): Icon(), BottomBar(), tab(), FlowBar(), rupees(), navigate(), gapText(), useNewOrders() (+44 more)

### Community 11 - "Voice.tsx"
Cohesion: 0.09
Nodes (46): MicProps, priceOf(), Shop, keepSize(), billText(), caseAsk(), fmtQty(), itemLabel() (+38 more)

### Community 12 - "parse.ts"
Cohesion: 0.06
Nodes (48): Candidate, unitOf(), isNumberWord(), ADDRESS, baseAmt(), cleanName(), CUSTOMER_TAIL, dimOf() (+40 more)

### Community 13 - "normalize.ts"
Cohesion: 0.06
Nodes (48): BRAND_RE, BRANDS, CASE_WORDS, CaseWord, correct(), dec(), DV_C, DV_M (+40 more)

### Community 14 - "App.tsx"
Cohesion: 0.11
Nodes (34): AllReceipts, AskedList, Bags, BillDetail, Bills, Damage, DeadStock, Galla (+26 more)

### Community 15 - "common.tsx"
Cohesion: 0.08
Nodes (51): Caught, caughtFrom(), daysSince(), ItemCatcher(), add(), mic(), read(), itemsIn() (+43 more)

### Community 16 - "registry.tsx"
Cohesion: 0.10
Nodes (23): Admin(), toggle(), ago(), Dashboard(), act(), refresh(), fromHash(), Mode (+15 more)

### Community 17 - "call"
Cohesion: 0.11
Nodes (28): call(), Discounts(), PlanCard(), save(), Plans(), SettingsCard(), toPaise(), CreateStore() (+20 more)

### Community 18 - "build-universe.mjs"
Cohesion: 0.08
Nodes (25): aliasEnc(), align(), body, CH(), dedupe(), dedupeV(), ens, hash (+17 more)

### Community 19 - "Merchant walkthrough — simulated, not real feedback"
Cohesion: 0.12
Nodes (16): Fixed today, Measured, Measured (facts), Measured (facts), Merchant walkthrough — simulated, not real feedback, Not done / next (ranked), Ratings (judgement) [guessing], Round 1: three ideas, pick one (+8 more)

### Community 20 - "Orders.tsx"
Cohesion: 0.12
Nodes (29): useStore(), advance(), BAR, initials(), lineTot(), lname(), money(), OLine (+21 more)

### Community 21 - "main.tsx"
Cohesion: 0.15
Nodes (8): applyTheme(), get(), setTheme(), Theme, theme(), UNDO_MS, iosOld, start()

### Community 22 - "core.tsx"
Cohesion: 0.13
Nodes (23): csvCell(), fullTime(), saveFile(), Browse, Cell(), Data(), csv(), label() (+15 more)

### Community 23 - "BillCard.tsx"
Cohesion: 0.20
Nodes (21): L3, CxBrand(), CxError(), CxLangs(), CxSkeleton(), ERR, initials(), Letterhead() (+13 more)

### Community 24 - "supabase.ts"
Cohesion: 0.07
Nodes (35): deviceKey(), deviceLabel(), LoginResult, storeLogin(), SUPABASE_KEY, SUPABASE_URL, Ctx, due() (+27 more)

### Community 25 - "NetNote.tsx"
Cohesion: 0.47
Nodes (4): NeedsNet(), NetNote(), useOnline(), useQueued()

### Community 26 - "0036_sponsored.sql"
Cohesion: 0.20
Nodes (17): public.my_sponsored(), public.sponsor_brands, public.sponsor_campaign_items, public.sponsor_campaigns, public.sponsor_event(), public.sponsor_events, public.sponsor_store_optouts, public._sponsored() (+9 more)

### Community 27 - "Parts.tsx"
Cohesion: 0.10
Nodes (18): Act, adb, num(), Alert, Attention(), COLS, Delta(), Detail (+10 more)

### Community 28 - "live-only-functions.sql"
Cohesion: 0.07
Nodes (28): public.bill_customer(), public.customer_edit_order(), public.order_action(), public.order_line_available(), public.request_item(), public.request_status(), public.set_stock(), public.set_store_slug() (+20 more)

### Community 29 - "Analytics.tsx"
Cohesion: 0.12
Nodes (24): A2, An, Analytics(), Daily(), DAYS, Deep(), Heat(), hr() (+16 more)

### Community 30 - "listen"
Cohesion: 0.12
Nodes (18): say(), addSegment(), combineAlternatives(), key(), listen(), all(), commit(), finish() (+10 more)

### Community 31 - "ShopMatchable"
Cohesion: 0.29
Nodes (3): ShopMatchable, soldBefore(), shop()

### Community 32 - "assistant.ts"
Cohesion: 0.09
Nodes (32): addDays(), entity(), EXAMPLES, HI, hi(), Intent, iso(), lastDays() (+24 more)

### Community 33 - "0041_pilot_tools.sql"
Cohesion: 0.08
Nodes (39): public.pay_supplier(), supplier_entries_supplier_id_idx, public.ask_supplier_due(), asked_items_item_idx, asked_items_store_idx, damage_items_item_idx, damage_items_store_idx, damage_items_supplier_idx (+31 more)

### Community 34 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 35 - "shop.ts"
Cohesion: 0.11
Nodes (41): attach(), Boot, BootRaw, Customer, fetchBoot(), findCustomer(), loadShop(), num() (+33 more)

### Community 36 - "package.json"
Cohesion: 0.14
Nodes (19): dependencies, @fontsource/hanken-grotesk@^5.3.0, @fontsource/martel-sans@^5.3.1, @fontsource/palanquin@^5.3.1, preact@^11.3.0, qrcode@^1.5.4, @supabase/postgrest-js@^2.119.2, @supabase/supabase-js@^2.119.2 (+11 more)

### Community 37 - "App"
Cohesion: 0.14
Nodes (13): Admin, App(), BalancePage, BillPage, OrderPage, paint(), StorePage, ToastHost() (+5 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 39 - "call"
Cohesion: 0.11
Nodes (23): dt(), Load(), useLoad(), Bags(), Demand(), FEAT, Interest(), Line (+15 more)

### Community 40 - "Receipt.tsx"
Cohesion: 0.16
Nodes (16): askText(), pushAsk(), AiReceipt, amt(), ItemPicker(), Rcpt, Receipt(), addLine() (+8 more)

### Community 41 - "Bills.tsx"
Cohesion: 0.16
Nodes (17): back(), Period, PeriodBar(), PeriodKey, periodOf(), rangeInstants(), depth(), Place (+9 more)

### Community 42 - "PLAN.md — Digi Udyog: idea, phases and plan (updated 21 Dec 2026)"
Cohesion: 0.12
Nodes (16): 10. Timeline, 11. Risks, 12. Open decisions / owner-only items, 1. The idea, 2. The problem, 3. Users, 4. Product principles (hard rules), 5. Phases (+8 more)

### Community 43 - "admin/index.ts"
Cohesion: 0.15
Nodes (8): BAG_STATUS, BROWSE, cors, db, fail(), json(), rpc(), toCsv()

### Community 44 - "Pricing plan (draft, 30 Nov 2026) — to be confirmed by the owner"
Cohesion: 0.12
Nodes (17): 10.1 What is real today (checked in the code), 10.2 The weakest points (advisor view), 10.3 Rules proposed (to confirm), 10.4 Owner answers (16 Dec), 10. Subscription details: plan for when payments switch on (16 Dec 2026) — NOT BUILT, 1. What each shop costs us (so price never loses money), 2. Plans we tested, 3. Three very different merchants (simulated reactions) (+9 more)

### Community 45 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint@^10.17.0, @types/qrcode@^1.5.5, @types/react@^19.1.2, @types/react-dom@^19.1.2, typescript@~6.0.0, vite@^8.4.5, vitest@^5.1.2 (+6 more)

### Community 46 - "BillCard.tsx"
Cohesion: 0.21
Nodes (12): BILL_T, BillCard(), BillData, BillLine, billMessage(), CAT, itemName(), units (+4 more)

### Community 47 - "0014_bag_shop.sql"
Cohesion: 0.29
Nodes (11): bag_order_lines_order_idx, bag_order_lines_product_idx, bag_orders_status_idx, bag_orders_store_idx, public.bag_order_lines, public.bag_orders, public.bag_products, public.cancel_bag_order() (+3 more)

### Community 48 - "Maal.tsx"
Cohesion: 0.23
Nodes (9): EmptyText(), ForecastCard(), CAT, fmt(), low(), Maal(), load(), units (+1 more)

### Community 49 - "Digi Udyog — Product Overview"
Cohesion: 0.15
Nodes (13): 10. Competitive landscape, 11. Business model (draft), 12. Phase 2 (intentionally not detailed), 13. Glossary, 1. Summary, 2. The problem, 3. The solution and its rules, 4. Users (+5 more)

### Community 50 - "login/index.ts"
Cohesion: 0.28
Nodes (12): cors, deviceHash(), insert(), json(), legacyPassword(), login(), rest(), sessionIdOf() (+4 more)

### Community 51 - "understand"
Cohesion: 0.16
Nodes (18): understand(), AiOut, askAi(), needsAi(), correctionRest(), isConfirm(), NEG, removeRest() (+10 more)

### Community 52 - "Distributor side: design (nothing built yet)"
Cohesion: 0.18
Nodes (11): Data (new tables, all with row-level security), Distributor side: design (nothing built yet), Goal, Not in v1, Open questions for the owner, Risks (ranked), Screens, Test before building more (pilot plan) (+3 more)

### Community 53 - "universe.test.ts"
Cohesion: 0.22
Nodes (4): pub, SItem, src, PackedFile

### Community 54 - "README.md"
Cohesion: 0.11
Nodes (10): Before changing it, DESIGN-v2.md: the second look at `/v2`, Rules, The idea, PROJECT.md — OmniOS brief (owner: Avyan). Read at the start of every session., Digi Udyog, For developers, How it is built (+2 more)

### Community 55 - "understand/index.ts"
Cohesion: 0.24
Nodes (9): ask(), cors, found(), json(), log(), models(), RECEIPT_SCHEMA, sarvamText() (+1 more)

### Community 56 - "eslint.config.js"
Cohesion: 0.18
Nodes (10): @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.8, globals@^17.15.0, typescript-eslint@^8.76.0, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 57 - "Next steps (updated 22 Dec 2026)"
Cohesion: 0.25
Nodes (8): After 2 Dec, in this order, Done 1 Dec, During the submission review (to 2 Dec): freeze, Next steps (updated 22 Dec 2026), Open question for the owner, Owner-only items, Upgrade ideas (all added 1 Dec; do after pilots unless noted), Where things stand (21 Dec)

### Community 58 - "Offline plan (built 21 Dec 2026)"
Cohesion: 0.22
Nodes (8): Build (5 steps), Checks (done = all pass), Not in this plan, Offline plan (built 21 Dec 2026), Result (21 Dec, all checks pass), Risks, The gaps, What already works (checked in code)

### Community 59 - "offlineQueue.ts"
Cohesion: 0.20
Nodes (17): billTotal(), enqueue(), enqueueBill(), flushQueue(), mark(), pendingEffects(), QKind, Queued (+9 more)

### Community 60 - "CLAUDE.md — standing rules for every session in this repo"
Cohesion: 0.50
Nodes (3): Always on, CLAUDE.md — standing rules for every session in this repo, Owner rules (short form; details in DECISIONS.md)

### Community 61 - "Monetisation plan: plans, payments, revenue, sponsored items"
Cohesion: 0.20
Nodes (9): 0. Owner answers (20 Dec) that change the brief, 1. Conflicts with the code (and what I'll do), 2. Data model (migrations 0032–0036, additive, safe to re-run, RLS on all), 3. Edge functions, 4. Screens, 5. Entitlement map (as built on 20 Dec; today's limits are in docs/pricing.md), 6. Build order (app keeps working after each step), 7. Risks [judgement] (+1 more)

### Community 62 - "ui2/index.ts"
Cohesion: 0.25
Nodes (4): @fontsource/ibm-plex-sans-devanagari@^5.3.1, @fontsource/mukta@^5.3.0, @fontsource/ibm-plex-sans-devanagari, @fontsource/mukta

### Community 63 - "Backend notes (Supabase)"
Cohesion: 0.17
Nodes (12): Admin edge function (send `{action, ...}` with the admin's bearer token), Assumptions and risks, Backend notes (Supabase), Fast gates (0038, 21 Dec), How to apply (history: first rollout of 0014–0018), Login lockout, Money (0032–0037), New tables (all RLS on, no direct writes from the app) (+4 more)

### Community 64 - "Product"
Cohesion: 0.22
Nodes (8): Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose, Users

### Community 66 - "unpacker"
Cohesion: 0.53
Nodes (6): aliasesOf(), unpacker(), nm(), vrow(), words(), unpackUniverse()

### Community 67 - "DESIGN.md — Digi Udyog v3 ("Clean counter")"
Cohesion: 0.29
Nodes (7): Colour, DESIGN.md — Digi Udyog v3 ("Clean counter"), Motion, Principles (what made it pass), Screens (built), Shape & touch, Type

### Community 68 - "6. Features (live)"
Cohesion: 0.25
Nodes (8): 6.1 Billing, 6.2 Udhaar (credit) khata, 6.3 Stock (Maal), 6.4 Hisaab (accounts), 6.5 Customer side, 6.6 Admin dashboard, 6.7 Settings, 6. Features (live)

### Community 69 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, preview, test, universe

### Community 70 - "public.briefing"
Cohesion: 0.27
Nodes (4): public.briefing(), public.request_bags(), public.briefing(), public.today_summary()

### Community 71 - "Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked."
Cohesion: 0.18
Nodes (10): Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked., Login security (23 Nov 2026), Money (20–21 Dec 2026, owner), Offline (21 Dec 2026, owner), Pilot plans and tools (22 Dec 2026, owner), Second look at /v2 (22 Dec 2026, owner), UI redo #3 (23 Nov 2026, owner), UI redo #5 (24 Nov 2026, owner) (+2 more)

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
Cohesion: 0.12
Nodes (26): addMine(), aisle(), Brand(), calm(), CatIcon(), catOf(), devId(), Fail() (+18 more)

### Community 79 - "REVENUE.md — how Digi Udyog earns"
Cohesion: 0.50
Nodes (3): 1. Current / planned (Phase 1), 2. Future, REVENUE.md — how Digi Udyog earns

### Community 82 - "Store.tsx"
Cohesion: 0.09
Nodes (21): LANGS, logoUrl(), AISLE, CAT, CAT_ICON, CAT_ORDER, CATS, ERR (+13 more)

### Community 93 - "pickBest.ts"
Cohesion: 0.10
Nodes (25): Clip, hear(), hearOn(), markClash(), offUntil(), record(), release(), start() (+17 more)

### Community 94 - "screens/Home.tsx"
Cohesion: 0.13
Nodes (16): clock(), dayWord(), TODAY, YDAY, ymd(), dayLabel(), Home(), HomeSkeleton() (+8 more)

### Community 95 - "unpackUniverseAsync"
Cohesion: 0.40
Nodes (5): fetchFile(), fetchPointer(), unpackUniverseAsync(), warmUniverse(), yieldNow()

### Community 96 - "HomeTools.tsx"
Cohesion: 0.09
Nodes (35): offerFor(), PlanInfo, refreshPlan(), subs, trialLeft(), usePlan(), bootAt(), readCache() (+27 more)

## Knowledge Gaps
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Icon()` connect `v2/Home.tsx` to `Extras.tsx`, `successFx`, `ui.tsx`, `Tap`, `Voice.tsx`, `common.tsx`, `registry.tsx`, `Orders.tsx`, `BillCard.tsx`, `NetNote.tsx`, `Receipt.tsx`, `Bills.tsx`, `BillCard.tsx`, `Maal.tsx`, `StorePage`, `Store.tsx`, `screens/Home.tsx`, `HomeTools.tsx`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `public.bills` be split into smaller, more focused modules?**
  _Cohesion score 0.06332992849846783 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `normalize.ts` to `shop.ts`, `Money.tsx`, `v2/Home.tsx`, `Voice.tsx`, `registry.tsx`, `listen`, `ShopMatchable`, `assistant.ts`, `shop.ts`, `package.json`, `devDependencies`, `understand`, `universe.test.ts`, `offlineQueue.ts`, `vite.config.ts`, `pickBest.ts`, `screens/Home.tsx`, `HomeTools.tsx`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **Should `shop.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08901515151515152 - nodes in this community are weakly interconnected._
- **Why does `call()` connect `call` to `successFx`, `Money.tsx`, `registry.tsx`, `core.tsx`, `Parts.tsx`, `Analytics.tsx`, `call`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.08095884215287201 - nodes in this community are weakly interconnected._
- **Should `successFx` be split into smaller, more focused modules?**
  _Cohesion score 0.09207161125319693 - nodes in this community are weakly interconnected._