# Graph Report - OmniOS  (2026-12-23)

## Corpus Check
- 213 files · ~219,427 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: .woff2 8, (none) 5, .ico 1)

## Summary
- 2245 nodes · 6625 edges · 108 communities (89 shown, 19 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4c7a1940`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public.bills
- start
- shop.ts
- public.stores
- successFx
- universe.ts
- public.usage_events
- draft.ts
- Hisaab.tsx
- Money.tsx
- v2/Home.tsx
- Voice.tsx
- parse.ts
- visibleInterval
- App.tsx
- common.tsx
- i18n.tsx
- call
- build-universe.mjs
- Merchant walkthrough — simulated, not real feedback
- Tap
- ui2/index.ts
- core.tsx
- BillCard.tsx
- supabase.ts
- Orders.tsx
- 0036_sponsored.sql
- Admin.tsx
- live-only-functions.sql
- Analytics.tsx
- speech.ts
- Wapas.tsx
- assistant.ts
- 0041_pilot_tools.sql
- compilerOptions
- match.ts
- package.json
- Poochho.tsx
- compilerOptions
- Parts.tsx
- live-only-functions.sql
- offlineQueue.ts
- PLAN.md — Digi Udyog: idea, phases and plan (updated 21 Dec 2026)
- admin/index.ts
- Pricing plan (draft, 30 Nov 2026) — to be confirmed by the owner
- devDependencies
- homeData.ts
- 0014_bag_shop.sql
- parse
- Digi Udyog — Product Overview
- login/index.ts
- ReviewScreen
- Distributor side: design (nothing built yet)
- normalize.ts
- README.md
- understand/index.ts
- eslint.config.js
- Next steps (updated 22 Dec 2026)
- Offline plan (built 21 Dec 2026)
- HomeTools.tsx
- CLAUDE.md — standing rules for every session in this repo
- Monetisation plan: plans, payments, revenue, sponsored items
- ItemArt.tsx
- Backend notes (Supabase)
- Product
- DESIGN-v2.md: the second look at `/v2`
- DESIGN.md — Digi Udyog v3 ("Clean counter")
- 6. Features (live)
- scripts
- StorePage
- Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked.
- Ask-anything assistant ("Poochho") — plan
- 0016_login_lockout.sql
- omnios
- ONLINE_STORE.md — flows (agreed 23 Nov 2026)
- call
- vite.config.ts
- Settings.tsx
- REVENUE.md — how Digi Udyog earns
- sw.js
- 0043_order_alerts.sql
- Store.tsx
- tsconfig.json
- vercel.json
- V2-CLASSES.md
- isSure
- merchant-walkthrough.md
- App
- Digi Udyog
- push.ts
- order-push/index.ts
- hear/index.ts
- public.pay_udhaar
- NetNote.tsx
- ui1/index.ts
- OrderBell
- Ctx
- Tool

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 134 edges
2. `Tap()` - 112 edges
3. `useT()` - 95 edges
4. `navigate()` - 87 edges
5. `successFx()` - 77 edges
6. `rupees()` - 75 edges
7. `errorFx()` - 74 edges
8. `public.stores` - 73 edges
9. `toast()` - 70 edges
10. `public.items` - 59 edges

## Surprising Connections (you probably didn't know these)
- `The gaps` --references--> `loadShop()`  [INFERRED]
  docs/offline-plan.md → app/src/lib/shop.ts
- `How it loads` --references--> `lookOf()`  [INFERRED]
  DESIGN-v2.md → app/src/lib/router.ts
- `toggle()` --indirect_call--> `KEY()`  [INFERRED]
  app/src/screens/Admin.tsx → app/src/voice/flavour.ts
- `mark()` --calls--> `Icon()`  [EXTRACTED]
  app/src/ui2/Plans.tsx → app/src/components/Icon.tsx
- `gapText()` --calls--> `rupees()`  [EXTRACTED]
  app/src/screens/Hisaab.tsx → app/src/lib/i18n.tsx

## Import Cycles
- None detected.

## Communities (108 total, 19 thin omitted)

### Community 0 - "public.bills"
Cohesion: 0.07
Nodes (51): public.add_customer(), public._customer(), customers_name, public.bill_lines, public.bills, public._customer(), public.customer_balances, public.customers (+43 more)

### Community 1 - "start"
Cohesion: 0.16
Nodes (14): Clip, hear(), hearOn(), offUntil(), record(), release(), start(), live() (+6 more)

### Community 2 - "shop.ts"
Cohesion: 0.09
Nodes (39): cached, attach(), Boot, bootAt(), BootRaw, fetchBoot(), loadShop(), num() (+31 more)

### Community 3 - "public.stores"
Cohesion: 0.08
Nodes (50): public.request_item(), public.stores, payments_campaign_idx, payments_paid_on_idx, payments_store_idx, public.app_settings, public.audit_log, public.discounts (+42 more)

### Community 4 - "successFx"
Cohesion: 0.08
Nodes (52): push(), toast(), buzz(), errorFx(), successFx(), tone(), makeLogo(), refreshOrders() (+44 more)

### Community 5 - "universe.ts"
Cohesion: 0.08
Nodes (42): pub, SItem, src, aliasesOf(), autoHi(), build(), fetchFile(), fetchPointer() (+34 more)

### Community 6 - "public.usage_events"
Cohesion: 0.07
Nodes (36): public.admin_analytics2(), public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.usage_events, public.device_ping(), public.device_revoke() (+28 more)

### Community 7 - "draft.ts"
Cohesion: 0.13
Nodes (22): Customer, priceOf(), Draft, dropSaid(), Line, lineFrom(), mergeSaid(), packetRate() (+14 more)

### Community 8 - "Hisaab.tsx"
Cohesion: 0.08
Nodes (34): say(), readCache(), swr(), Bar, bucketize(), clean(), Close, CloseInfo (+26 more)

### Community 9 - "Money.tsx"
Cohesion: 0.09
Nodes (42): dd(), Billing, CYCLE, Due, LIMITS, OPEN_LIMIT, PAID_PLANS, PaidRow (+34 more)

### Community 10 - "v2/Home.tsx"
Cohesion: 0.08
Nodes (57): Icon(), BottomBar(), tab(), FlowBar(), rupees(), useNewOrders(), navigate(), keepSize() (+49 more)

### Community 11 - "Voice.tsx"
Cohesion: 0.12
Nodes (32): MicProps, canUndo(), markClash(), AnswerView(), billText(), firstLine(), FlFoot(), fmtQty() (+24 more)

### Community 12 - "parse.ts"
Cohesion: 0.07
Nodes (45): Candidate, unitOf(), isNumberWord(), ADDRESS, baseAmt(), cleanName(), CUSTOMER_TAIL, dimOf() (+37 more)

### Community 13 - "visibleInterval"
Cohesion: 0.60
Nodes (4): visibleInterval(), start(), stop(), vis()

### Community 14 - "App.tsx"
Cohesion: 0.11
Nodes (34): AllReceipts, AskedList, Aur, Bags, BillDetail, Bills, Damage, DeadStock (+26 more)

### Community 15 - "common.tsx"
Cohesion: 0.08
Nodes (42): useL(), useStore(), caughtFrom(), daysSince(), ItemCatcher(), add(), mic(), read() (+34 more)

### Community 16 - "i18n.tsx"
Cohesion: 0.08
Nodes (35): Logo(), P, back(), Period, PeriodBar(), PeriodKey, periodOf(), rangeInstants() (+27 more)

### Community 17 - "call"
Cohesion: 0.14
Nodes (24): call(), Discounts(), PlanCard(), save(), Plans(), SettingsCard(), toPaise(), Brand (+16 more)

### Community 18 - "build-universe.mjs"
Cohesion: 0.08
Nodes (25): aliasEnc(), align(), body, CH(), dedupe(), dedupeV(), ens, hash (+17 more)

### Community 19 - "Merchant walkthrough — simulated, not real feedback"
Cohesion: 0.20
Nodes (10): Fixed today, Measured (facts), Measured (facts), Merchant walkthrough — simulated, not real feedback, Not done / next (ranked), Ratings (judgement) [guessing], Round 2 — after the second batch of changes (same day), Still open (+2 more)

### Community 20 - "Tap"
Cohesion: 0.06
Nodes (64): Owner(), NumberSheet(), Ask, AskHost(), askText(), EmptyText(), HomeBtn(), LoadError() (+56 more)

### Community 22 - "core.tsx"
Cohesion: 0.13
Nodes (24): ago(), csvCell(), fullTime(), saveFile(), Browse, Cell(), Data(), csv() (+16 more)

### Community 23 - "BillCard.tsx"
Cohesion: 0.18
Nodes (22): BillData, BillLine, L3, CxBrand(), CxError(), CxLangs(), CxSkeleton(), ERR (+14 more)

### Community 24 - "supabase.ts"
Cohesion: 0.07
Nodes (36): deviceKey(), deviceLabel(), LoginResult, storeLogin(), SUPABASE_KEY, SUPABASE_URL, Ctx, due() (+28 more)

### Community 25 - "Orders.tsx"
Cohesion: 0.08
Nodes (52): notifyFx(), arrivals, check(), countPhones(), Counts, counts, L3, minsLeft() (+44 more)

### Community 26 - "0036_sponsored.sql"
Cohesion: 0.19
Nodes (18): public.my_sponsored(), public.sponsor_brands, public.sponsor_campaign_items, public.sponsor_campaigns, public.sponsor_event(), public.sponsor_events, public.sponsor_store_optouts, public._sponsored() (+10 more)

### Community 27 - "Admin.tsx"
Cohesion: 0.10
Nodes (22): Admin(), toggle(), Dashboard(), act(), refresh(), fromHash(), Mode, Shop (+14 more)

### Community 28 - "live-only-functions.sql"
Cohesion: 0.09
Nodes (23): public.customer_edit_order(), public.order_action(), public.order_line_available(), public.request_status(), bill_lines_bill_id_idx, bill_lines_item_id_idx, bills_customer_id_idx, bills_order_id_idx (+15 more)

### Community 29 - "Analytics.tsx"
Cohesion: 0.12
Nodes (24): A2, An, Analytics(), Daily(), DAYS, Deep(), Heat(), hr() (+16 more)

### Community 30 - "speech.ts"
Cohesion: 0.13
Nodes (17): addSegment(), combineAlternatives(), key(), listen(), all(), commit(), finish(), startOne() (+9 more)

### Community 31 - "Wapas.tsx"
Cohesion: 0.14
Nodes (19): BILL_T, BillCard(), billMessage(), CAT, itemName(), units, withVariant(), clock() (+11 more)

### Community 32 - "assistant.ts"
Cohesion: 0.09
Nodes (30): addDays(), entity(), EXAMPLES, HI, hi(), Intent, iso(), lastDays() (+22 more)

### Community 33 - "0041_pilot_tools.sql"
Cohesion: 0.07
Nodes (48): public.day_summary(), public.pay_supplier(), public.set_stock(), public.stock_check(), public.add_stock(), public.items, public.stock_moves, supplier_entries_supplier_id_idx (+40 more)

### Community 34 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 35 - "match.ts"
Cohesion: 0.11
Nodes (31): findCustomer(), lineHit(), load(), pick(), rank(), bigrams(), counts, dice() (+23 more)

### Community 36 - "package.json"
Cohesion: 0.22
Nodes (9): dependencies, @fontsource/ibm-plex-sans-devanagari@^5.3.1, preact@^11.3.0, qrcode@^1.5.4, @supabase/postgrest-js@^2.119.2, @supabase/supabase-js@^2.119.2, @fontsource/ibm-plex-sans-devanagari, preact (+1 more)

### Community 37 - "Poochho.tsx"
Cohesion: 0.21
Nodes (14): plan(), historyFrom(), speechSupported(), Answer, format(), when(), hour(), J (+6 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 39 - "Parts.tsx"
Cohesion: 0.10
Nodes (18): Act, adb, num(), Alert, Attention(), COLS, Delta(), Detail (+10 more)

### Community 40 - "live-only-functions.sql"
Cohesion: 0.14
Nodes (9): public.bill_customer(), public.briefing(), public.public_balance(), public.request_bags(), public.set_bill_lang(), public.set_store_slug(), public.want_feature(), public.briefing() (+1 more)

### Community 41 - "offlineQueue.ts"
Cohesion: 0.14
Nodes (33): billTotal(), enqueue(), enqueueBill(), enqueuePay(), flushQueue(), isOffline(), isTmp(), mark() (+25 more)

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
Nodes (18): devDependencies, eslint@^10.17.0, @types/qrcode@^1.5.5, @types/react@^19.1.2, @types/react-dom@^19.1.2, typescript@~6.0.0, vite@^8.4.5, vitest@^5.1.2 (+10 more)

### Community 46 - "homeData.ts"
Cohesion: 0.21
Nodes (9): isLow(), Bar, dayPhase(), DayPt, istDay(), Phase, HD, Row (+1 more)

### Community 47 - "0014_bag_shop.sql"
Cohesion: 0.29
Nodes (11): bag_order_lines_order_idx, bag_order_lines_product_idx, bag_orders_status_idx, bag_orders_store_idx, public.bag_order_lines, public.bag_orders, public.bag_products, public.cancel_bag_order() (+3 more)

### Community 48 - "parse"
Cohesion: 0.10
Nodes (30): tokenize(), DEV_DIGITS, devToAscii(), ENG_ONES, ENG_TENS, FRACTION, MULT, numKey() (+22 more)

### Community 49 - "Digi Udyog — Product Overview"
Cohesion: 0.15
Nodes (13): 10. Competitive landscape, 11. Business model (draft), 12. Phase 2 (intentionally not detailed), 13. Glossary, 1. Summary, 2. The problem, 3. The solution and its rules, 4. Users (+5 more)

### Community 50 - "login/index.ts"
Cohesion: 0.28
Nodes (12): cors, deviceHash(), insert(), json(), legacyPassword(), login(), rest(), sessionIdOf() (+4 more)

### Community 51 - "ReviewScreen"
Cohesion: 0.12
Nodes (21): UpiQr(), caseAsk(), itemLabel(), ItemPicker(), LineRow(), opt(), priceOf(), opened() (+13 more)

### Community 52 - "Distributor side: design (nothing built yet)"
Cohesion: 0.18
Nodes (11): Data (new tables, all with row-level security), Distributor side: design (nothing built yet), Goal, Not in v1, Open questions for the owner, Risks (ranked), Screens, Test before building more (pilot plan) (+3 more)

### Community 53 - "normalize.ts"
Cohesion: 0.09
Nodes (23): AiOut, BRAND_RE, BRANDS, CASE_WORDS, CaseWord, correct(), dec(), DV_C (+15 more)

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
Nodes (37): PlusNote(), rsPaise(), usePlusPrice(), offerFor(), PlanInfo, refreshPlan(), subs, trialLeft() (+29 more)

### Community 60 - "CLAUDE.md — standing rules for every session in this repo"
Cohesion: 0.50
Nodes (3): Always on, CLAUDE.md — standing rules for every session in this repo, Owner rules (short form; details in DECISIONS.md)

### Community 61 - "Monetisation plan: plans, payments, revenue, sponsored items"
Cohesion: 0.20
Nodes (9): 0. Owner answers (20 Dec) that change the brief, 1. Conflicts with the code (and what I'll do), 2. Data model (migrations 0032–0036, additive, safe to re-run, RLS on all), 3. Edge functions, 4. Screens, 5. Entitlement map (as built on 20 Dec; today's limits are in docs/pricing.md), 6. Build order (app keeps working after each step), 7. Risks [judgement] (+1 more)

### Community 62 - "ItemArt.tsx"
Cohesion: 0.15
Nodes (16): AISLE, AisleArt(), Art(), artOf(), BY_CAT, CAT, DRAW, GRAIN (+8 more)

### Community 63 - "Backend notes (Supabase)"
Cohesion: 0.17
Nodes (12): Admin edge function (send `{action, ...}` with the admin's bearer token), Assumptions and risks, Backend notes (Supabase), Fast gates (0038, 21 Dec), How to apply (history: first rollout of 0014–0018), Login lockout, Money (0032–0037), New tables (all RLS on, no direct writes from the app) (+4 more)

### Community 64 - "Product"
Cohesion: 0.22
Nodes (8): Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose, Users

### Community 66 - "DESIGN-v2.md: the second look at `/v2`"
Cohesion: 0.29
Nodes (7): lookOf(), Before changing it, Colour: blue and amber, two complementary colours, DESIGN-v2.md: the new look, at `/`, Direction, How it loads, Rules

### Community 67 - "DESIGN.md — Digi Udyog v3 ("Clean counter")"
Cohesion: 0.29
Nodes (7): Colour, DESIGN.md — Digi Udyog v3 ("Clean counter"), Motion, Principles (what made it pass), Screens (built), Shape & touch, Type

### Community 68 - "6. Features (live)"
Cohesion: 0.25
Nodes (8): 6.1 Billing, 6.2 Udhaar (credit) khata, 6.3 Stock (Maal), 6.4 Hisaab (accounts), 6.5 Customer side, 6.6 Admin dashboard, 6.7 Settings, 6. Features (live)

### Community 69 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, preview, test, universe

### Community 70 - "StorePage"
Cohesion: 0.15
Nodes (20): addMine(), Brand(), catOf(), devId(), get(), itemsWord(), MeSheet(), save() (+12 more)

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

### Community 76 - "call"
Cohesion: 0.09
Nodes (28): dt(), Load(), useLoad(), Bags(), CreateStore(), Demand(), Export(), get() (+20 more)

### Community 78 - "Settings.tsx"
Cohesion: 0.16
Nodes (14): setSound(), soundEnabled(), queuedCount(), clearPlanCache(), get(), setTheme(), Theme, theme() (+6 more)

### Community 79 - "REVENUE.md — how Digi Udyog earns"
Cohesion: 0.50
Nodes (3): 1. Current / planned (Phase 1), 2. Future, REVENUE.md — how Digi Udyog earns

### Community 81 - "0043_order_alerts.sql"
Cohesion: 0.18
Nodes (14): order_new, order_push, orders_reply_by, public._expire_orders(), public.order_accept(), public._order_new(), public._order_push(), public.push_claim() (+6 more)

### Community 82 - "Store.tsx"
Cohesion: 0.09
Nodes (27): LANGS, logoUrl(), CAT, CAT_ORDER, CATS, clockIn(), ERR, Fail() (+19 more)

### Community 93 - "isSure"
Cohesion: 0.60
Nodes (6): toLine(), isSure(), extendsOnly(), line(), lineOf(), same()

### Community 94 - "merchant-walkthrough.md"
Cohesion: 0.14
Nodes (13): Measured, Measured, Real feedback from the owner, same day, Round 1: three ideas, pick one, Round 1: three quiet sketches, Round 2 and 3: objections and fixes, Round 2: the finish, Round 3: every screen, real tasks (+5 more)

### Community 95 - "App"
Cohesion: 0.12
Nodes (14): Admin, App(), BalancePage, BillPage, OrderPage, StorePage, I18nProvider(), savedLang() (+6 more)

### Community 96 - "Digi Udyog"
Cohesion: 0.40
Nodes (5): Digi Udyog, For developers, How it is built, Run with Docker, What works today

### Community 99 - "push.ts"
Cohesion: 0.35
Nodes (10): able(), keyBytes(), onIphone(), pushOff(), pushOn(), pushRefresh(), PushState, pushState() (+2 more)

### Community 100 - "order-push/index.ts"
Cohesion: 0.36
Nodes (9): b64(), EC, Keys, keys(), read(), rest(), send(), SVC (+1 more)

### Community 101 - "hear/index.ts"
Cohesion: 0.29
Nodes (3): BUDGET_MIN, cors, PER_DAY

### Community 102 - "public.pay_udhaar"
Cohesion: 0.21
Nodes (6): public.open_flags(), public.pay_udhaar(), public.resolve_flag(), public.sync_flags, sync_flags_open_idx, udhaar_store_client_key_uq

### Community 103 - "NetNote.tsx"
Cohesion: 0.50
Nodes (3): NeedsNet(), NetNote(), useOnline()

### Community 104 - "ui1/index.ts"
Cohesion: 0.20
Nodes (4): @fontsource/hanken-grotesk@^5.3.0, @fontsource/martel-sans@^5.3.1, @fontsource/hanken-grotesk, @fontsource/martel-sans

### Community 105 - "OrderBell"
Cohesion: 0.67
Nodes (3): OrderBell(), useOrderAlert(), useOrderCounts()

## Knowledge Gaps
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `lookOf()` connect `DESIGN-v2.md: the second look at `/v2`` to `i18n.tsx`, `App`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `public.bills` be split into smaller, more focused modules?**
  _Cohesion score 0.06964006259780908 - nodes in this community are weakly interconnected._
- **Why does `DESIGN-v2.md: the new look, at `/`` connect `DESIGN-v2.md: the second look at `/v2`` to `README.md`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `shop.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0858843537414966 - nodes in this community are weakly interconnected._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.0814111261872456 - nodes in this community are weakly interconnected._
- **Should `successFx` be split into smaller, more focused modules?**
  _Cohesion score 0.08455625436757512 - nodes in this community are weakly interconnected._
- **Should `universe.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07770582793709528 - nodes in this community are weakly interconnected._