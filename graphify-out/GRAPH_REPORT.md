# Graph Report - OmniOS  (2026-12-22)

## Corpus Check
- 200 files · ~208,004 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: .woff2 8, (none) 5, .ico 1)

## Summary
- 2135 nodes · 6156 edges · 103 communities (83 shown, 20 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 34 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `90be5f0f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public.bills
- live-only-functions.sql
- shop.ts
- public.stores
- successFx
- universe.ts
- anon
- Icon
- Hisaab.tsx
- Money.tsx
- v2/Home.tsx
- draft.ts
- parse.ts
- Udhaar.tsx
- App.tsx
- common.tsx
- registry.tsx
- call
- build-universe.mjs
- Merchant walkthrough — simulated, not real feedback
- useT
- main.tsx
- core.tsx
- BillCard.tsx
- supabase.ts
- Tool
- 0036_sponsored.sql
- Parts.tsx
- live-only-functions.sql
- Analytics.tsx
- listen
- ask
- assistant.ts
- 0041_pilot_tools.sql
- compilerOptions
- shop.ts
- package.json
- vitest
- compilerOptions
- registry.tsx
- App
- ai.ts
- PLAN.md — Digi Udyog: idea, phases and plan (updated 21 Dec 2026)
- admin/index.ts
- Pricing plan (draft, 30 Nov 2026) — to be confirmed by the owner
- devDependencies
- BillCard.tsx
- 0014_bag_shop.sql
- normalize.ts
- Digi Udyog — Product Overview
- login/index.ts
- Voice.tsx
- Distributor side: design (nothing built yet)
- listen
- README.md
- understand/index.ts
- eslint.config.js
- Next steps (updated 22 Dec 2026)
- Offline plan (built 21 Dec 2026)
- HomeTools.tsx
- CLAUDE.md — standing rules for every session in this repo
- Monetisation plan: plans, payments, revenue, sponsored items
- commands.ts
- Backend notes (Supabase)
- Product
- DESIGN-v2.md: the second look at `/v2`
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
- `/v2` rebuilt from zero (22 Dec 2026)
- Digi Udyog
- Udhaar.tsx
- useBrief
- Rec
- prefs.ts
- itemsIn

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 127 edges
2. `Tap()` - 106 edges
3. `useT()` - 90 edges
4. `navigate()` - 80 edges
5. `successFx()` - 74 edges
6. `rupees()` - 71 edges
7. `errorFx()` - 71 edges
8. `public.stores` - 69 edges
9. `toast()` - 65 edges
10. `public.items` - 57 edges

## Surprising Connections (you probably didn't know these)
- `The gaps` --references--> `loadShop()`  [INFERRED]
  docs/offline-plan.md → app/src/lib/shop.ts
- `toggle()` --indirect_call--> `KEY()`  [INFERRED]
  app/src/screens/Admin.tsx → app/src/voice/flavour.ts
- `start()` --calls--> `App()`  [EXTRACTED]
  app/src/main.tsx → app/src/App.tsx
- `askName()` --calls--> `askText()`  [EXTRACTED]
  app/src/screens/Voice.tsx → app/src/components/ui.tsx
- `savedMode()` --indirect_call--> `KEY()`  [INFERRED]
  app/src/screens/Admin.tsx → app/src/voice/flavour.ts

## Import Cycles
- None detected.

## Communities (103 total, 20 thin omitted)

### Community 0 - "public.bills"
Cohesion: 0.06
Nodes (61): public.set_bill_lang(), customers_name, public.add_stock(), public.bill_lines, public.bills, public._customer(), public.customer_balances, public.customers (+53 more)

### Community 1 - "live-only-functions.sql"
Cohesion: 0.07
Nodes (17): public.add_customer(), public.bill_customer(), public.briefing(), public._customer(), public.customer_edit_order(), public.day_summary(), public.order_action(), public.order_line_available() (+9 more)

### Community 2 - "shop.ts"
Cohesion: 0.09
Nodes (35): attach(), Boot, bootAt(), BootRaw, fetchBoot(), loadShop(), num(), refresh() (+27 more)

### Community 3 - "public.stores"
Cohesion: 0.08
Nodes (51): public.stores, payments_campaign_idx, payments_paid_on_idx, payments_store_idx, public.app_settings, public.audit_log, public.discounts, public.next_receipt_no() (+43 more)

### Community 4 - "successFx"
Cohesion: 0.05
Nodes (91): push(), toast(), buzz(), errorFx(), successFx(), tapFx(), tone(), makeLogo() (+83 more)

### Community 5 - "universe.ts"
Cohesion: 0.10
Nodes (35): aliasesOf(), autoHi(), build(), fetchFile(), fetchPointer(), findInUniverse(), formsCache, formsOf() (+27 more)

### Community 6 - "anon"
Cohesion: 0.07
Nodes (36): public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.usage_events, public.device_ping(), public.device_revoke(), public.login_attempts (+28 more)

### Community 7 - "Icon"
Cohesion: 0.07
Nodes (37): Logo(), P, Ask, Sheet(), TabId, TABS, TABS2, ToastMsg (+29 more)

### Community 8 - "Hisaab.tsx"
Cohesion: 0.11
Nodes (27): rupees(), Bar, bucketize(), clean(), Close, CloseInfo, day(), Galla() (+19 more)

### Community 9 - "Money.tsx"
Cohesion: 0.09
Nodes (42): dd(), Billing, CYCLE, Due, LIMITS, OPEN_LIMIT, PAID_PLANS, PaidRow (+34 more)

### Community 10 - "v2/Home.tsx"
Cohesion: 0.10
Nodes (43): Icon(), AskHost(), BottomBar(), tab(), FlowBar(), Tap(), navigate(), PlusNote() (+35 more)

### Community 11 - "draft.ts"
Cohesion: 0.11
Nodes (25): Customer, priceOf(), Draft, dropSaid(), Line, lineFrom(), linesReady(), mergeSaid() (+17 more)

### Community 12 - "parse.ts"
Cohesion: 0.07
Nodes (53): isCase(), unitOf(), isNumberWord(), readNumber(), ADDRESS, baseAmt(), cleanName(), CUSTOMER_TAIL (+45 more)

### Community 13 - "Udhaar.tsx"
Cohesion: 0.09
Nodes (33): NetNote(), useOnline(), useQueued(), custLabel(), fetchedAt, k(), mem, readCache() (+25 more)

### Community 14 - "App.tsx"
Cohesion: 0.11
Nodes (35): AllReceipts, AskedList, Aur, Bags, BillDetail, Bills, Damage, DeadStock (+27 more)

### Community 15 - "common.tsx"
Cohesion: 0.09
Nodes (49): NumberSheet(), speechSupported(), useStore(), markDirty(), Caught, caughtFrom(), daysSince(), ItemCatcher() (+41 more)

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
Cohesion: 0.20
Nodes (10): Fixed today, Measured (facts), Measured (facts), Merchant walkthrough — simulated, not real feedback, Not done / next (ranked), Ratings (judgement) [guessing], Round 2 — after the second batch of changes (same day), Still open (+2 more)

### Community 20 - "useT"
Cohesion: 0.07
Nodes (49): BillCard(), itemName(), askText(), EmptyText(), HomeBtn(), LoadError(), pushAsk(), TopBar() (+41 more)

### Community 21 - "main.tsx"
Cohesion: 0.15
Nodes (4): @fontsource/mukta@^5.3.0, iosOld, start(), @fontsource/mukta

### Community 22 - "core.tsx"
Cohesion: 0.13
Nodes (23): csvCell(), fullTime(), saveFile(), Browse, Cell(), Data(), csv(), label() (+15 more)

### Community 23 - "BillCard.tsx"
Cohesion: 0.20
Nodes (21): L3, CxBrand(), CxError(), CxLangs(), CxSkeleton(), ERR, initials(), Letterhead() (+13 more)

### Community 24 - "supabase.ts"
Cohesion: 0.06
Nodes (37): deviceKey(), deviceLabel(), LoginResult, storeLogin(), SUPABASE_KEY, SUPABASE_URL, cached, Ctx (+29 more)

### Community 26 - "0036_sponsored.sql"
Cohesion: 0.17
Nodes (18): public.my_sponsored(), public.place_order(), public.sponsor_brands, public.sponsor_campaign_items, public.sponsor_campaigns, public.sponsor_event(), public.sponsor_events, public.sponsor_store_optouts (+10 more)

### Community 27 - "Parts.tsx"
Cohesion: 0.10
Nodes (18): Act, adb, num(), Alert, Attention(), COLS, Delta(), Detail (+10 more)

### Community 28 - "live-only-functions.sql"
Cohesion: 0.11
Nodes (17): bill_lines_bill_id_idx, bill_lines_item_id_idx, bills_customer_id_idx, bills_order_id_idx, item_aliases_item_id_idx, item_requests_item_id_idx, item_requests_store_id_idx, order_lines_item_id_idx (+9 more)

### Community 29 - "Analytics.tsx"
Cohesion: 0.12
Nodes (24): A2, An, Analytics(), Daily(), DAYS, Deep(), Heat(), hr() (+16 more)

### Community 30 - "listen"
Cohesion: 0.18
Nodes (11): addSegment(), combineAlternatives(), key(), all(), ListenError, makeStabiliser(), lcp(), Segment (+3 more)

### Community 31 - "ask"
Cohesion: 0.29
Nodes (7): format(), when(), hour(), num(), ask(), mic(), qty()

### Community 32 - "assistant.ts"
Cohesion: 0.14
Nodes (20): addDays(), entity(), EXAMPLES, HI, Intent, iso(), lastDays(), NUMW (+12 more)

### Community 33 - "0041_pilot_tools.sql"
Cohesion: 0.09
Nodes (35): supplier_entries_supplier_id_idx, public.ask_supplier_due(), asked_items_item_idx, asked_items_store_idx, damage_items_item_idx, damage_items_store_idx, damage_items_supplier_idx, gullak_moves_gullak_idx (+27 more)

### Community 34 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 35 - "shop.ts"
Cohesion: 0.09
Nodes (37): findCustomer(), pub, SItem, src, loadUniverse(), PackedFile, parentNames(), universeMatchables() (+29 more)

### Community 36 - "package.json"
Cohesion: 0.13
Nodes (21): dependencies, @fontsource/hanken-grotesk@^5.3.0, @fontsource/ibm-plex-sans-devanagari@^5.3.1, @fontsource/martel-sans@^5.3.1, @fontsource/palanquin@^5.3.1, preact@^11.3.0, qrcode@^1.5.4, @supabase/postgrest-js@^2.119.2 (+13 more)

### Community 37 - "vitest"
Cohesion: 0.25
Nodes (11): understand(), command(), correctionRest(), isConfirm(), NEG, removeRest(), SKIP, words() (+3 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 39 - "registry.tsx"
Cohesion: 0.11
Nodes (23): dt(), Load(), useLoad(), Bags(), Demand(), FEAT, Interest(), Line (+15 more)

### Community 40 - "App"
Cohesion: 0.17
Nodes (11): Admin, App(), BalancePage, BillPage, OrderPage, StorePage, ToastHost(), I18nProvider() (+3 more)

### Community 41 - "ai.ts"
Cohesion: 0.24
Nodes (11): toLine(), AiOut, askAi(), needsAi(), isSure(), extendsOnly(), line(), lineOf() (+3 more)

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
Cohesion: 0.22
Nodes (9): BILL_T, BillData, BillLine, billMessage(), CAT, units, withVariant(), norm() (+1 more)

### Community 47 - "0014_bag_shop.sql"
Cohesion: 0.20
Nodes (12): public.admin_analytics2(), bag_order_lines_order_idx, bag_order_lines_product_idx, bag_orders_status_idx, bag_orders_store_idx, public.bag_order_lines, public.bag_orders, public.bag_products (+4 more)

### Community 48 - "normalize.ts"
Cohesion: 0.07
Nodes (36): BRAND_RE, BRANDS, CASE_WORDS, CaseWord, correct(), dec(), DV_C, DV_M (+28 more)

### Community 49 - "Digi Udyog — Product Overview"
Cohesion: 0.15
Nodes (13): 10. Competitive landscape, 11. Business model (draft), 12. Phase 2 (intentionally not detailed), 13. Glossary, 1. Summary, 2. The problem, 3. The solution and its rules, 4. Users (+5 more)

### Community 50 - "login/index.ts"
Cohesion: 0.28
Nodes (12): cors, deviceHash(), insert(), json(), legacyPassword(), login(), rest(), sessionIdOf() (+4 more)

### Community 51 - "Voice.tsx"
Cohesion: 0.07
Nodes (48): MicProps, UpiQr(), canUndo(), Clip, hear(), hearOn(), markClash(), offUntil() (+40 more)

### Community 52 - "Distributor side: design (nothing built yet)"
Cohesion: 0.18
Nodes (11): Data (new tables, all with row-level security), Distributor side: design (nothing built yet), Goal, Not in v1, Open questions for the owner, Risks (ranked), Screens, Test before building more (pilot plan) (+3 more)

### Community 53 - "listen"
Cohesion: 0.29
Nodes (8): say(), listen(), commit(), finish(), startOne(), text(), log(), mic()

### Community 54 - "README.md"
Cohesion: 0.14
Nodes (7): Measured, Round 1: three ideas, pick one, Round 2: the finish, Round 3: every screen, real tasks, Scores [guessing], Second look at `/v2`: three rounds (21–22 Dec 2026), PROJECT.md — OmniOS brief (owner: Avyan). Read at the start of every session.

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

### Community 59 - "HomeTools.tsx"
Cohesion: 0.10
Nodes (31): offerFor(), PlanInfo, refreshPlan(), subs, trialLeft(), usePlan(), BASE, Current() (+23 more)

### Community 60 - "CLAUDE.md — standing rules for every session in this repo"
Cohesion: 0.50
Nodes (3): Always on, CLAUDE.md — standing rules for every session in this repo, Owner rules (short form; details in DECISIONS.md)

### Community 61 - "Monetisation plan: plans, payments, revenue, sponsored items"
Cohesion: 0.20
Nodes (9): 0. Owner answers (20 Dec) that change the brief, 1. Conflicts with the code (and what I'll do), 2. Data model (migrations 0032–0036, additive, safe to re-run, RLS on all), 3. Edge functions, 4. Screens, 5. Entitlement map (as built on 20 Dec; today's limits are in docs/pricing.md), 6. Build order (app keeps working after each step), 7. Risks [judgement] (+1 more)

### Community 62 - "commands.ts"
Cohesion: 0.29
Nodes (9): hi(), norm(), DROP, flat(), itemsSaid(), isDrop(), keepNum(), Rule (+1 more)

### Community 63 - "Backend notes (Supabase)"
Cohesion: 0.15
Nodes (12): Admin edge function (send `{action, ...}` with the admin's bearer token), Assumptions and risks, Backend notes (Supabase), Fast gates (0038, 21 Dec), How to apply (history: first rollout of 0014–0018), Login lockout, Money (0032–0037), New tables (all RLS on, no direct writes from the app) (+4 more)

### Community 64 - "Product"
Cohesion: 0.22
Nodes (8): Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose, Users

### Community 66 - "DESIGN-v2.md: the second look at `/v2`"
Cohesion: 0.33
Nodes (6): Before changing it, Colour, by the golden ratio, DESIGN-v2.md: the second look at `/v2`, Direction, How it loads, Rules

### Community 67 - "DESIGN.md — Digi Udyog v3 ("Clean counter")"
Cohesion: 0.29
Nodes (7): Colour, DESIGN.md — Digi Udyog v3 ("Clean counter"), Motion, Principles (what made it pass), Screens (built), Shape & touch, Type

### Community 68 - "6. Features (live)"
Cohesion: 0.25
Nodes (8): 6.1 Billing, 6.2 Udhaar (credit) khata, 6.3 Stock (Maal), 6.4 Hisaab (accounts), 6.5 Customer side, 6.6 Admin dashboard, 6.7 Settings, 6. Features (live)

### Community 69 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, preview, test, universe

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
Cohesion: 0.15
Nodes (20): addMine(), Brand(), calm(), CatIcon(), catOf(), devId(), get(), itemsWord() (+12 more)

### Community 79 - "REVENUE.md — how Digi Udyog earns"
Cohesion: 0.50
Nodes (3): 1. Current / planned (Phase 1), 2. Future, REVENUE.md — how Digi Udyog earns

### Community 82 - "Store.tsx"
Cohesion: 0.08
Nodes (25): LANGS, logoUrl(), CAT, CAT_ICON, CAT_ORDER, CATS, ERR, Fail() (+17 more)

### Community 93 - "pickBest.ts"
Cohesion: 0.18
Nodes (15): Shop, nameScore(), Best, isOwn(), pickBest(), PickContext, recentOf(), recentSet (+7 more)

### Community 94 - "`/v2` rebuilt from zero (22 Dec 2026)"
Cohesion: 0.33
Nodes (6): Measured, Real feedback from the owner, same day, Round 1: three quiet sketches, Round 2 and 3: objections and fixes, Scores [guessing], `/v2` rebuilt from zero (22 Dec 2026)

### Community 95 - "Digi Udyog"
Cohesion: 0.40
Nodes (5): Digi Udyog, For developers, How it is built, Run with Docker, What works today

### Community 96 - "Udhaar.tsx"
Cohesion: 0.11
Nodes (26): back(), Period, PeriodBar(), PeriodKey, periodOf(), rangeInstants(), historyFrom(), supabase (+18 more)

### Community 101 - "prefs.ts"
Cohesion: 0.32
Nodes (6): applyTheme(), get(), setTheme(), Theme, theme(), UNDO_MS

### Community 102 - "itemsIn"
Cohesion: 0.50
Nodes (4): add(), mic(), read(), itemsIn()

## Knowledge Gaps
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Icon()` connect `v2/Home.tsx` to `successFx`, `Icon`, `Hisaab.tsx`, `Udhaar.tsx`, `App.tsx`, `common.tsx`, `registry.tsx`, `useT`, `BillCard.tsx`, `BillCard.tsx`, `Voice.tsx`, `HomeTools.tsx`, `StorePage`, `Store.tsx`, `Udhaar.tsx`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `public.bills` be split into smaller, more focused modules?**
  _Cohesion score 0.06255012028869286 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `vitest` to `shop.ts`, `successFx`, `Money.tsx`, `draft.ts`, `parse.ts`, `Udhaar.tsx`, `registry.tsx`, `listen`, `assistant.ts`, `shop.ts`, `package.json`, `devDependencies`, `normalize.ts`, `HomeTools.tsx`, `vite.config.ts`, `pickBest.ts`, `Udhaar.tsx`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `live-only-functions.sql` be split into smaller, more focused modules?**
  _Cohesion score 0.07301587301587302 - nodes in this community are weakly interconnected._
- **Why does `public.stores` connect `public.stores` to `public.bills`, `live-only-functions.sql`, `anon`, `0036_sponsored.sql`, `live-only-functions.sql`, `0041_pilot_tools.sql`, `0014_bag_shop.sql`, `0016_login_lockout.sql`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Should `shop.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09390243902439024 - nodes in this community are weakly interconnected._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.07701863354037267 - nodes in this community are weakly interconnected._