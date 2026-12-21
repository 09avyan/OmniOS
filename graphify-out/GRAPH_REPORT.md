# Graph Report - OmniOS  (2026-12-21)

## Corpus Check
- 167 files · ~163,762 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: (none) 5, .woff2 5, .ico 1)

## Summary
- 1765 nodes · 4751 edges · 93 communities (77 shown, 16 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9be805da`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public.bills
- Icon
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
- Load
- registry.tsx
- call
- build-universe.mjs
- Distributor side: design (for approval, nothing built yet)
- Orders.tsx
- Settings.tsx
- core.tsx
- StorePage
- supabase.ts
- parse
- 0036_sponsored.sql
- Parts.tsx
- 0013_fk_indexes.sql
- Store.tsx
- listen
- stt2.test.ts
- assistant.ts
- useLoad
- compilerOptions
- match.ts
- package.json
- Balance.tsx
- compilerOptions
- Plans.tsx
- BillCard.tsx
- store.tsx
- PLAN.md — Digi Udyog: idea, phases and plan (updated 21 Dec 2026)
- admin/index.ts
- Pricing plan (draft, 30 Nov 2026) — to be confirmed by the owner
- devDependencies
- Receipt.tsx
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
- understand
- ai.ts
- offlineQueue.ts
- swr.ts
- Monetisation plan: plans, payments, revenue, sponsored items
- main.tsx
- Backend notes (Supabase)
- Product
- Poochho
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
- Rec
- REVENUE.md — how Digi Udyog earns
- Ctx
- useBrief
- tsconfig.json
- vercel.json
- V2-CLASSES.md

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 99 edges
2. `useT()` - 82 edges
3. `Tap()` - 81 edges
4. `successFx()` - 63 edges
5. `errorFx()` - 60 edges
6. `rupees()` - 56 edges
7. `navigate()` - 53 edges
8. `toast()` - 51 edges
9. `public.stores` - 51 edges
10. `Voice()` - 49 edges

## Surprising Connections (you probably didn't know these)
- `toggle()` --indirect_call--> `KEY()`  [INFERRED]
  app/src/screens/Admin.tsx → app/src/voice/flavour.ts
- `flipSpon()` --calls--> `toast()`  [EXTRACTED]
  app/src/screens/Settings.tsx → app/src/components/ui.tsx
- `cancel()` --calls--> `errorFx()`  [EXTRACTED]
  app/src/screens/Store.tsx → app/src/lib/feedback.ts
- `TERMS` --calls--> `useT()`  [EXTRACTED]
  app/src/screens/Extras.tsx → app/src/lib/i18n.tsx
- `read()` --indirect_call--> `KEY()`  [INFERRED]
  app/src/lib/offlineQueue.ts → app/src/voice/flavour.ts

## Import Cycles
- None detected.

## Communities (93 total, 16 thin omitted)

### Community 0 - "public.bills"
Cohesion: 0.08
Nodes (48): customers_name, public.add_stock(), public.bill_lines, public.bills, public._customer(), public.customer_balances, public.customers, public._item() (+40 more)

### Community 1 - "Icon"
Cohesion: 0.11
Nodes (43): Icon(), NumberSheet(), AskHost(), BottomBar(), tab(), FlowBar(), HomeBtn(), LoadError() (+35 more)

### Community 2 - "shop.ts"
Cohesion: 0.08
Nodes (43): attach(), Boot, Customer, fetchBoot(), findCustomer(), loadShop(), num(), priceOf() (+35 more)

### Community 3 - "public.stores"
Cohesion: 0.09
Nodes (39): public.stores, payments_campaign_idx, payments_paid_on_idx, payments_store_idx, public.app_settings, public.audit_log, public.discounts, public.next_receipt_no() (+31 more)

### Community 4 - "successFx"
Cohesion: 0.11
Nodes (41): toast(), errorFx(), successFx(), makeLogo(), invalidateShop(), BillDetail(), load(), remove() (+33 more)

### Community 5 - "universe.ts"
Cohesion: 0.08
Nodes (40): pub, SItem, src, aliasesOf(), autoHi(), build(), fetchFile(), fetchPointer() (+32 more)

### Community 6 - "anon"
Cohesion: 0.08
Nodes (25): public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.device_ping(), public.device_revoke(), public.login_attempts, public.my_store_id() (+17 more)

### Community 7 - "ui.tsx"
Cohesion: 0.08
Nodes (27): Logo(), P, Ask, askText(), MicProps, push(), pushAsk(), TabId (+19 more)

### Community 8 - "Hisaab.tsx"
Cohesion: 0.09
Nodes (35): back(), Period, PeriodBar(), PeriodKey, periodOf(), rangeInstants(), ArtBills(), BillRow (+27 more)

### Community 9 - "Money.tsx"
Cohesion: 0.10
Nodes (38): dd(), Billing, Due, LIMITS, PAID_PLANS, Pay, PayForm(), submit() (+30 more)

### Community 10 - "v2/Home.tsx"
Cohesion: 0.09
Nodes (38): Actions(), Bills(), Brief, CardHead(), clock(), dateLine(), dayMonth(), DAYS_HG (+30 more)

### Community 11 - "Voice.tsx"
Cohesion: 0.12
Nodes (35): billMessage(), Sheet(), UpiQr(), UpiSheet(), rupees(), isOffline(), newClientKey(), canUndo() (+27 more)

### Community 12 - "parse.ts"
Cohesion: 0.09
Nodes (37): isNumberWord(), ADDRESS, baseAmt(), cleanName(), CUSTOMER_TAIL, dimOf(), dropTailEnd(), dropTailStart() (+29 more)

### Community 13 - "normalize.ts"
Cohesion: 0.07
Nodes (35): heardNumber(), BRAND_RE, BRANDS, correct(), dec(), DV_C, DV_M, DV_V (+27 more)

### Community 14 - "App.tsx"
Cohesion: 0.11
Nodes (35): Admin, AllReceipts, App(), Bags, BalancePage, BillDetail, BillPage, Bills (+27 more)

### Community 15 - "Load"
Cohesion: 0.11
Nodes (32): A2, An, Analytics(), Daily(), DAYS, Deep(), Heat(), hr() (+24 more)

### Community 16 - "registry.tsx"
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
Nodes (27): advance(), BAR, initials(), lineTot(), lname(), money(), OLine, Order (+19 more)

### Community 21 - "Settings.tsx"
Cohesion: 0.11
Nodes (22): buzz(), notifyFx(), setSound(), soundEnabled(), tapFx(), tone(), isPaid(), setSpeakOn() (+14 more)

### Community 22 - "core.tsx"
Cohesion: 0.15
Nodes (22): ago(), csvCell(), fullTime(), saveFile(), Browse, Cell(), Data(), csv() (+14 more)

### Community 23 - "StorePage"
Cohesion: 0.13
Nodes (24): addMine(), Brand(), calm(), CatIcon(), catOf(), devId(), Fail(), get() (+16 more)

### Community 24 - "supabase.ts"
Cohesion: 0.12
Nodes (19): SUPABASE_KEY, SUPABASE_URL, authed(), AuthEvent, bucket(), current(), db, FnResult (+11 more)

### Community 25 - "parse"
Cohesion: 0.15
Nodes (21): Shop, start(), live(), viaSarvam(), catalogIndex(), parse(), Parsed, Best (+13 more)

### Community 26 - "0036_sponsored.sql"
Cohesion: 0.16
Nodes (18): public.my_sponsored(), public.place_order(), public.sponsor_brands, public.sponsor_campaign_items, public.sponsor_campaigns, public.sponsor_event(), public.sponsor_events, public.sponsor_store_optouts (+10 more)

### Community 27 - "Parts.tsx"
Cohesion: 0.11
Nodes (17): adb, num(), Alert, Attention(), COLS, Delta(), Detail, idle() (+9 more)

### Community 28 - "0013_fk_indexes.sql"
Cohesion: 0.10
Nodes (18): bill_lines_bill_id_idx, bill_lines_item_id_idx, bills_customer_id_idx, bills_order_id_idx, item_aliases_item_id_idx, item_requests_item_id_idx, item_requests_store_id_idx, order_lines_item_id_idx (+10 more)

### Community 29 - "Store.tsx"
Cohesion: 0.09
Nodes (20): LANGS, logoUrl(), CAT, CAT_ICON, CAT_ORDER, CATS, ERR, Head() (+12 more)

### Community 30 - "listen"
Cohesion: 0.17
Nodes (15): addSegment(), combineAlternatives(), key(), listen(), all(), commit(), finish(), startOne() (+7 more)

### Community 31 - "stt2.test.ts"
Cohesion: 0.17
Nodes (16): loadUniverse(), universeMatchables(), load(), CATALOG, buildIndex(), Matchable, L(), P() (+8 more)

### Community 32 - "assistant.ts"
Cohesion: 0.15
Nodes (18): addDays(), entity(), Intent, iso(), lastDays(), norm(), NUMW, pad() (+10 more)

### Community 33 - "useLoad"
Cohesion: 0.16
Nodes (15): Admin(), toggle(), useLoad(), Dashboard(), act(), refresh(), fromHash(), Mode (+7 more)

### Community 34 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 35 - "match.ts"
Cohesion: 0.19
Nodes (19): lineHit(), load(), pick(), rank(), bigrams(), counts, dice(), Entry (+11 more)

### Community 36 - "package.json"
Cohesion: 0.14
Nodes (18): dependencies, @fontsource/hanken-grotesk@^5.3.0, @fontsource/mukta@^5.3.0, @fontsource/palanquin@^5.3.1, preact@^11.3.0, qrcode@^1.5.4, @supabase/postgrest-js@^2.119.2, @supabase/supabase-js@^2.119.2 (+10 more)

### Community 37 - "Balance.tsx"
Cohesion: 0.23
Nodes (16): CxBrand(), CxError(), CxLangs(), CxSkeleton(), ERR, initials(), Letterhead(), readLang() (+8 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 39 - "Plans.tsx"
Cohesion: 0.20
Nodes (15): offerFor(), PlanInfo, refreshPlan(), subs, usePlan(), BASE, Current(), day() (+7 more)

### Community 40 - "BillCard.tsx"
Cohesion: 0.18
Nodes (15): BILL_T, BillCard(), BillData, BillLine, CAT, itemName(), L3, units (+7 more)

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
Cohesion: 0.13
Nodes (15): 10.1 What is real today (checked in the code), 10.2 The weakest points (advisor view), 10.3 Rules proposed (to confirm), 10.4 Owner answers (16 Dec), 10. Subscription details: plan for when payments switch on (16 Dec 2026) — NOT BUILT, 1. What each shop costs us (so price never loses money), 2. Plans we tested, 3. Three very different merchants (simulated reactions) (+7 more)

### Community 45 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint@^10.17.0, @types/qrcode@^1.5.5, @types/react@^19.1.2, @types/react-dom@^19.1.2, typescript@~6.0.0, vite@^8.4.5, vitest@^5.1.2 (+6 more)

### Community 46 - "Receipt.tsx"
Cohesion: 0.18
Nodes (11): AiReceipt, amt(), Rcpt, Receipt(), addLine(), onFile(), RItem, RLine (+3 more)

### Community 47 - "0014_bag_shop.sql"
Cohesion: 0.29
Nodes (11): bag_order_lines_order_idx, bag_order_lines_product_idx, bag_orders_status_idx, bag_orders_store_idx, public.bag_order_lines, public.bag_orders, public.bag_products, public.cancel_bag_order() (+3 more)

### Community 48 - "public.usage_events"
Cohesion: 0.20
Nodes (11): public.usage_events, bills_created_idx, public.admin_overview(), public.admin_shops_list(), public.admin_usage_summary(), usage_events_kind_at_idx, public.sarvam_seconds(), usage_events_kind_at (+3 more)

### Community 49 - "Digi Udyog — Product Overview"
Cohesion: 0.15
Nodes (13): 10. Competitive landscape, 11. Business model (draft), 12. Phase 2 (intentionally not detailed), 13. Glossary, 1. Summary, 2. The problem, 3. The solution and its rules, 4. Users (+5 more)

### Community 50 - "login/index.ts"
Cohesion: 0.28
Nodes (12): cors, deviceHash(), insert(), json(), legacyPassword(), login(), rest(), sessionIdOf() (+4 more)

### Community 51 - "Poochho.tsx"
Cohesion: 0.24
Nodes (10): EXAMPLES, Parsed, Answer, format(), hour(), J, num(), qty() (+2 more)

### Community 52 - "KEY"
Cohesion: 0.17
Nodes (8): cached, clearPlanCache(), session, KEY(), saveHistory(), BUDGET_MIN, cors, PER_DAY

### Community 53 - "sarvam.ts"
Cohesion: 0.20
Nodes (7): Clip, hear(), hearOn(), markClash(), offUntil(), record(), release()

### Community 54 - "README.md"
Cohesion: 0.17
Nodes (6): PROJECT.md — OmniOS brief (owner: Avyan). Read at the start of every session., Digi Udyog, For developers, How it is built, Run with Docker, What works today

### Community 55 - "understand/index.ts"
Cohesion: 0.24
Nodes (9): ask(), cors, found(), json(), log(), models(), RECEIPT_SCHEMA, sarvamText() (+1 more)

### Community 56 - "eslint.config.js"
Cohesion: 0.18
Nodes (10): @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.8, globals@^17.15.0, typescript-eslint@^8.76.0, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 57 - "understand"
Cohesion: 0.27
Nodes (9): applyTheme(), get(), setTheme(), speakOn(), speakRate(), Theme, theme(), UNDO_MS (+1 more)

### Community 58 - "ai.ts"
Cohesion: 0.27
Nodes (10): AiOut, askAi(), needsAi(), isSure(), extendsOnly(), line(), lineOf(), same() (+2 more)

### Community 59 - "offlineQueue.ts"
Cohesion: 0.40
Nodes (9): enqueueBill(), flushQueue(), Queued, queuedCount(), read(), startQueueSync(), go(), useQueued() (+1 more)

### Community 60 - "swr.ts"
Cohesion: 0.31
Nodes (8): fetchedAt, k(), mem, readCache(), swr(), writeCache(), useRpc(), load()

### Community 61 - "Monetisation plan: plans, payments, revenue, sponsored items"
Cohesion: 0.20
Nodes (9): 0. Owner answers (20 Dec) that change the brief, 1. Conflicts with the code (and what I'll do), 2. Data model (migrations 0032–0036, additive, safe to re-run, RLS on all), 3. Edge functions, 4. Screens, 5. Entitlement map (what is enforced today), 6. Build order (app keeps working after each step), 7. Risks [judgement] (+1 more)

### Community 62 - "main.tsx"
Cohesion: 0.22
Nodes (3): @fontsource/martel-sans@^5.3.1, iosOld, @fontsource/martel-sans

### Community 63 - "Backend notes (Supabase)"
Cohesion: 0.22
Nodes (9): Admin edge function (send `{action, ...}` with the admin's bearer token), Assumptions and risks, Backend notes (Supabase), Fast gates (0038, 21 Dec), How to apply (history: first rollout of 0014–0018), Login lockout, New tables (all RLS on, no direct writes from the app), Shop RPCs (authenticated) (+1 more)

### Community 64 - "Product"
Cohesion: 0.22
Nodes (8): Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose, Users

### Community 65 - "Poochho"
Cohesion: 0.39
Nodes (7): plan(), speak(), speechSupported(), mic(), Poochho(), ask(), mic()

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
Cohesion: 0.29
Nodes (6): Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked., Login security (23 Nov 2026), UI redo #3 (23 Nov 2026, owner), UI redo #5 (24 Nov 2026, owner), UI redo process (23 Nov 2026, owner), Universe pricing (24 Nov 2026, owner)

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

### Community 79 - "REVENUE.md — how Digi Udyog earns"
Cohesion: 0.50
Nodes (3): 1. Current / planned (Phase 1), 2. Future, REVENUE.md — how Digi Udyog earns

## Knowledge Gaps
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Icon()` connect `Icon` to `successFx`, `ui.tsx`, `Hisaab.tsx`, `v2/Home.tsx`, `Voice.tsx`, `Orders.tsx`, `Settings.tsx`, `StorePage`, `Store.tsx`, `useLoad`, `Balance.tsx`, `Plans.tsx`, `BillCard.tsx`, `Receipt.tsx`, `Poochho.tsx`, `Poochho`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `public.bills` be split into smaller, more focused modules?**
  _Cohesion score 0.08484848484848485 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `stt2.test.ts` to `shop.ts`, `universe.ts`, `Money.tsx`, `v2/Home.tsx`, `normalize.ts`, `registry.tsx`, `parse`, `listen`, `assistant.ts`, `package.json`, `devDependencies`, `correction.ts`, `vite.config.ts`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `Icon` be split into smaller, more focused modules?**
  _Cohesion score 0.10651629072681704 - nodes in this community are weakly interconnected._
- **Why does `KEY()` connect `KEY` to `shop.ts`, `supabase.ts`, `useLoad`, `Plans.tsx`, `offlineQueue.ts`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `shop.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07676767676767676 - nodes in this community are weakly interconnected._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.08853410740203194 - nodes in this community are weakly interconnected._