# Graph Report - OmniOS  (2026-12-21)

## Corpus Check
- 175 files · ~172,765 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: (none) 5, .woff2 5, .ico 1)

## Summary
- 1835 nodes · 5004 edges · 97 communities (80 shown, 17 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `43af4d02`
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
- registry.tsx
- call
- build-universe.mjs
- Distributor side: design (for approval, nothing built yet)
- go
- Settings.tsx
- core.tsx
- BillCard.tsx
- supabase.ts
- Udhaar.tsx
- 0036_sponsored.sql
- Parts.tsx
- 0013_fk_indexes.sql
- Analytics.tsx
- listen
- stt2.test.ts
- assistant.ts
- useLoad
- compilerOptions
- match.ts
- package.json
- homeLogic.ts
- compilerOptions
- call
- Icon
- Bills.tsx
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
- Offline plan (built 21 Dec 2026)
- offlineQueue.ts
- CLAUDE.md — standing rules for every session in this repo
- Monetisation plan: plans, payments, revenue, sponsored items
- main.tsx
- Backend notes (Supabase)
- Product
- Wapas
- DESIGN.md — Digi Udyog v3 ("Clean counter")
- 6. Features (live)
- scripts
- public.briefing
- Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked.
- Ask-anything assistant ("Poochho") — plan
- 0016_login_lockout.sql
- omnios
- ONLINE_STORE.md — flows (agreed 23 Nov 2026)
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
- swr.ts
- useBrief

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 104 edges
2. `useT()` - 85 edges
3. `Tap()` - 85 edges
4. `successFx()` - 67 edges
5. `errorFx()` - 63 edges
6. `rupees()` - 59 edges
7. `navigate()` - 56 edges
8. `toast()` - 56 edges
9. `public.stores` - 52 edges
10. `Voice()` - 49 edges

## Surprising Connections (you probably didn't know these)
- `The gaps` --references--> `loadShop()`  [INFERRED]
  docs/offline-plan.md → app/src/lib/shop.ts
- `toggle()` --indirect_call--> `KEY()`  [INFERRED]
  app/src/screens/Admin.tsx → app/src/voice/flavour.ts
- `cached` --indirect_call--> `KEY()`  [INFERRED]
  app/src/lib/plan.ts → app/src/voice/flavour.ts
- `session` --indirect_call--> `KEY()`  [INFERRED]
  app/src/lib/supabase.ts → app/src/voice/flavour.ts
- `TERMS` --calls--> `useT()`  [EXTRACTED]
  app/src/screens/Extras.tsx → app/src/lib/i18n.tsx

## Import Cycles
- None detected.

## Communities (97 total, 17 thin omitted)

### Community 0 - "public.bills"
Cohesion: 0.07
Nodes (53): customers_name, public.add_stock(), public.bill_lines, public.bills, public._customer(), public.customer_balances, public.customers, public._item() (+45 more)

### Community 1 - "Extras.tsx"
Cohesion: 0.25
Nodes (8): Bags(), cancel(), load(), loadOrders(), nm(), place(), plain(), RowSk()

### Community 2 - "shop.ts"
Cohesion: 0.10
Nodes (34): attach(), Boot, BootRaw, fetchBoot(), loadShop(), num(), refresh(), ShopItem (+26 more)

### Community 3 - "public.stores"
Cohesion: 0.09
Nodes (36): payments_campaign_idx, payments_paid_on_idx, payments_store_idx, public.app_settings, public.audit_log, public.discounts, public.next_receipt_no(), public.payments (+28 more)

### Community 4 - "successFx"
Cohesion: 0.14
Nodes (34): push(), toast(), storeLogin(), errorFx(), successFx(), makeLogo(), invalidateShop(), markDirty() (+26 more)

### Community 5 - "universe.ts"
Cohesion: 0.08
Nodes (40): pub, SItem, src, aliasesOf(), autoHi(), build(), fetchFile(), fetchPointer() (+32 more)

### Community 6 - "anon"
Cohesion: 0.11
Nodes (20): public.device_ping(), public.device_revoke(), public.login_attempts, public.my_store_id(), public.store_devices, store_devices_store, public.undo_bill(), public.admin_bag_margin() (+12 more)

### Community 7 - "ui.tsx"
Cohesion: 0.08
Nodes (28): Logo(), P, Ask, askText(), MicProps, pushAsk(), TabId, TABS (+20 more)

### Community 8 - "Hisaab.tsx"
Cohesion: 0.14
Nodes (23): Bar, bucketize(), clean(), day(), Galla(), log(), mic(), heardNumber() (+15 more)

### Community 9 - "Money.tsx"
Cohesion: 0.10
Nodes (36): Discounts(), Due, LIMITS, PAID_PLANS, Pay, PayForm(), submit(), PilotRowFull (+28 more)

### Community 10 - "v2/Home.tsx"
Cohesion: 0.13
Nodes (32): rupees(), navigate(), Actions(), Bills(), Brief, CardHead(), clock(), dateLine() (+24 more)

### Community 11 - "Voice.tsx"
Cohesion: 0.10
Nodes (37): UpiQr(), Customer, priceOf(), billText(), fmtQty(), itemLabel(), ItemPicker(), LineRow() (+29 more)

### Community 12 - "parse.ts"
Cohesion: 0.09
Nodes (41): unitOf(), isNumberWord(), ADDRESS, baseAmt(), cleanName(), CUSTOMER_TAIL, dimOf(), dropTailEnd() (+33 more)

### Community 13 - "normalize.ts"
Cohesion: 0.08
Nodes (31): BRAND_RE, BRANDS, correct(), dec(), DV_C, DV_M, DV_V, FILLER (+23 more)

### Community 14 - "App.tsx"
Cohesion: 0.06
Nodes (61): Admin, AllReceipts, App(), Bags, BalancePage, BillDetail, BillPage, Bills (+53 more)

### Community 15 - "public.save_bill"
Cohesion: 0.15
Nodes (7): public.open_flags(), public.pay_udhaar(), public.resolve_flag(), public.save_bill(), public.sync_flags, sync_flags_open_idx, udhaar_store_client_key_uq

### Community 16 - "registry.tsx"
Cohesion: 0.09
Nodes (23): Admin(), toggle(), Dashboard(), refresh(), fromHash(), Mode, Shop, phoneMode() (+15 more)

### Community 17 - "call"
Cohesion: 0.14
Nodes (16): Brand, Campaign, CampaignForm(), save(), Item, List, nameOf(), Pick (+8 more)

### Community 18 - "build-universe.mjs"
Cohesion: 0.08
Nodes (25): aliasEnc(), align(), body, CH(), dedupe(), dedupeV(), ens, hash (+17 more)

### Community 19 - "Distributor side: design (for approval, nothing built yet)"
Cohesion: 0.06
Nodes (29): Data (new tables, all with row-level security), Distributor side: design (for approval, nothing built yet), Goal, Not in v1, Open questions for the owner, Risks (ranked), Screens, Test before building more (pilot plan) (+21 more)

### Community 20 - "go"
Cohesion: 0.67
Nodes (3): go(), load(), toggle()

### Community 21 - "Settings.tsx"
Cohesion: 0.13
Nodes (20): buzz(), notifyFx(), setSound(), soundEnabled(), tapFx(), tone(), clearPlanCache(), applyTheme() (+12 more)

### Community 22 - "core.tsx"
Cohesion: 0.14
Nodes (22): csvCell(), fullTime(), saveFile(), Browse, Cell(), Data(), csv(), label() (+14 more)

### Community 23 - "BillCard.tsx"
Cohesion: 0.20
Nodes (20): L3, CxBrand(), CxError(), CxLangs(), CxSkeleton(), ERR, initials(), Letterhead() (+12 more)

### Community 24 - "supabase.ts"
Cohesion: 0.05
Nodes (47): deviceKey(), deviceLabel(), LoginResult, SUPABASE_KEY, SUPABASE_URL, cached, offerFor(), PlanInfo (+39 more)

### Community 25 - "Udhaar.tsx"
Cohesion: 0.21
Nodes (20): enqueuePay(), isOffline(), isTmp(), newClientKey(), useQueued(), custLabel(), ago(), Cust (+12 more)

### Community 26 - "0036_sponsored.sql"
Cohesion: 0.11
Nodes (26): public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.stores, public.store_public(), stores_city_idx, stores_pincode_idx (+18 more)

### Community 27 - "Parts.tsx"
Cohesion: 0.09
Nodes (27): Act, adb, ago(), dt(), num(), LABEL, On, Online() (+19 more)

### Community 28 - "0013_fk_indexes.sql"
Cohesion: 0.14
Nodes (13): bill_lines_bill_id_idx, bill_lines_item_id_idx, bills_customer_id_idx, bills_order_id_idx, item_aliases_item_id_idx, item_requests_item_id_idx, item_requests_store_id_idx, order_lines_item_id_idx (+5 more)

### Community 29 - "Analytics.tsx"
Cohesion: 0.20
Nodes (16): A2, An, Analytics(), Daily(), DAYS, Deep(), Heat(), hr() (+8 more)

### Community 30 - "listen"
Cohesion: 0.13
Nodes (17): addSegment(), combineAlternatives(), key(), listen(), all(), commit(), finish(), startOne() (+9 more)

### Community 31 - "stt2.test.ts"
Cohesion: 0.13
Nodes (17): ShopMatchable, loadUniverse(), universeMatchables(), load(), soldBefore(), buildIndex(), L(), P() (+9 more)

### Community 32 - "assistant.ts"
Cohesion: 0.13
Nodes (17): addDays(), entity(), EXAMPLES, Intent, iso(), lastDays(), NUMW, pad() (+9 more)

### Community 33 - "useLoad"
Cohesion: 0.16
Nodes (15): dd(), Load(), useLoad(), Billing, Pill(), Pilot(), planName(), Revenue() (+7 more)

### Community 34 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 35 - "match.ts"
Cohesion: 0.12
Nodes (28): norm(), findCustomer(), toLine(), AiOut, askAi(), bigrams(), Candidate, counts (+20 more)

### Community 36 - "package.json"
Cohesion: 0.15
Nodes (16): dependencies, @fontsource/hanken-grotesk@^5.3.0, @fontsource/palanquin@^5.3.1, preact@^11.3.0, qrcode@^1.5.4, @supabase/postgrest-js@^2.119.2, @supabase/supabase-js@^2.119.2, name (+8 more)

### Community 37 - "homeLogic.ts"
Cohesion: 0.31
Nodes (7): Bar, dayPhase(), DayPt, istDay(), Phase, vsYesterday(), weekBars()

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 39 - "call"
Cohesion: 0.13
Nodes (22): call(), Bags(), CreateStore(), Export(), get(), FEAT, Line, Margin (+14 more)

### Community 40 - "Icon"
Cohesion: 0.09
Nodes (45): Icon(), NumberSheet(), AskHost(), BottomBar(), tab(), FlowBar(), HomeBtn(), LoadError() (+37 more)

### Community 41 - "Bills.tsx"
Cohesion: 0.16
Nodes (18): back(), Period, PeriodBar(), PeriodKey, periodOf(), rangeInstants(), canUndo(), ArtBills() (+10 more)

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
Cohesion: 0.11
Nodes (28): parse(), plan(), speakOn(), speakRate(), markClash(), speak(), speechSupported(), Answer (+20 more)

### Community 52 - "KEY"
Cohesion: 0.29
Nodes (3): BUDGET_MIN, cors, PER_DAY

### Community 53 - "sarvam.ts"
Cohesion: 0.22
Nodes (6): Clip, hear(), hearOn(), offUntil(), record(), release()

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
Nodes (9): 0. Owner answers (20 Dec) that change the brief, 1. Conflicts with the code (and what I'll do), 2. Data model (migrations 0032–0036, additive, safe to re-run, RLS on all), 3. Edge functions, 4. Screens, 5. Entitlement map (what is enforced today), 6. Build order (app keeps working after each step), 7. Risks [judgement] (+1 more)

### Community 62 - "main.tsx"
Cohesion: 0.18
Nodes (5): @fontsource/martel-sans@^5.3.1, @fontsource/mukta@^5.3.0, iosOld, @fontsource/martel-sans, @fontsource/mukta

### Community 63 - "Backend notes (Supabase)"
Cohesion: 0.18
Nodes (11): Admin edge function (send `{action, ...}` with the admin's bearer token), Assumptions and risks, Backend notes (Supabase), Fast gates (0038, 21 Dec), How to apply (history: first rollout of 0014–0018), Login lockout, Money (0032–0037), New tables (all RLS on, no direct writes from the app) (+3 more)

### Community 64 - "Product"
Cohesion: 0.22
Nodes (8): Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose, Users

### Community 66 - "Wapas"
Cohesion: 0.43
Nodes (7): Wapas(), L(), lineHit(), load(), pick(), rank(), save()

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
Cohesion: 0.22
Nodes (8): Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked., Login security (23 Nov 2026), Money (20–21 Dec 2026, owner), Offline (21 Dec 2026, owner), UI redo #3 (23 Nov 2026, owner), UI redo #5 (24 Nov 2026, owner), UI redo process (23 Nov 2026, owner), Universe pricing (24 Nov 2026, owner)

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
Cohesion: 0.15
Nodes (19): Shop, start(), live(), viaSarvam(), catalogIndex(), Best, isOwn(), pickBest() (+11 more)

### Community 94 - "screens/Home.tsx"
Cohesion: 0.26
Nodes (9): isPaid(), useStore(), clock(), Home(), HomeSkeleton(), Row, Sum, useOnline() (+1 more)

### Community 96 - "swr.ts"
Cohesion: 0.18
Nodes (13): NetNote(), useOnline(), bootAt(), fetchedAt, k(), mem, readCache(), swr() (+5 more)

## Knowledge Gaps
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Icon()` connect `Icon` to `Extras.tsx`, `successFx`, `ui.tsx`, `Hisaab.tsx`, `v2/Home.tsx`, `Voice.tsx`, `App.tsx`, `registry.tsx`, `Settings.tsx`, `BillCard.tsx`, `supabase.ts`, `Udhaar.tsx`, `Bills.tsx`, `BillCard.tsx`, `Poochho.tsx`, `Wapas`, `StorePage`, `Store.tsx`, `screens/Home.tsx`, `swr.ts`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `public.bills` be split into smaller, more focused modules?**
  _Cohesion score 0.06918918918918919 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `stt2.test.ts` to `shop.ts`, `universe.ts`, `Money.tsx`, `Voice.tsx`, `normalize.ts`, `registry.tsx`, `listen`, `assistant.ts`, `package.json`, `homeLogic.ts`, `devDependencies`, `Poochho.tsx`, `offlineQueue.ts`, `vite.config.ts`, `pickBest.ts`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `shop.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Why does `successFx()` connect `successFx` to `Extras.tsx`, `ui.tsx`, `Hisaab.tsx`, `Voice.tsx`, `App.tsx`, `registry.tsx`, `Settings.tsx`, `supabase.ts`, `Udhaar.tsx`, `Icon`, `Bills.tsx`, `Wapas`, `StorePage`, `Store.tsx`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.09013605442176871 - nodes in this community are weakly interconnected._
- **Should `successFx` be split into smaller, more focused modules?**
  _Cohesion score 0.13655761024182078 - nodes in this community are weakly interconnected._