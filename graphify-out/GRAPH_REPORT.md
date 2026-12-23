# Graph Report - OmniOS  (2026-12-23)

## Corpus Check
- 237 files · ~235,924 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: .woff2 8, (none) 5, .ico 1)

## Summary
- 2429 nodes · 7392 edges · 116 communities (96 shown, 20 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 45 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2d8b502d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public.bills
- vitest
- flavour.test.ts
- public.stores
- Settings.tsx
- universe.ts
- public.undo_action
- Voice.tsx
- Hisaab.tsx
- Money.tsx
- v2/Home.tsx
- Voice
- parse.ts
- anon
- App.tsx
- common.tsx
- call
- call
- build-universe.mjs
- Merchant walkthrough — simulated, not real feedback
- useT
- match.ts
- core.tsx
- BillCard.tsx
- supabase.ts
- orders.ts
- 0036_sponsored.sql
- public.pay_udhaar
- live-only-functions.sql
- Parts.tsx
- speech.ts
- aisle.test.ts
- assistant.ts
- 0041_pilot_tools.sql
- compilerOptions
- inr
- package.json
- OrderDetail
- compilerOptions
- Admin.tsx
- public.briefing
- offlineQueue.ts
- PLAN.md — Digi Udyog: idea, phases and plan (updated 21 Dec 2026)
- admin/index.ts
- Pricing plan (draft, 30 Nov 2026) — to be confirmed by the owner
- devDependencies
- Udhaar.tsx
- 0014_bag_shop.sql
- Orders.tsx
- Digi Udyog — Product Overview
- login/index.ts
- Voice.tsx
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
- registry.tsx
- vite.config.ts
- Owner
- REVENUE.md — how Digi Udyog earns
- sw.js
- 0043_order_alerts.sql
- Store.tsx
- tsconfig.json
- vercel.json
- V2-CLASSES.md
- ui2/index.ts
- merchant-walkthrough.md
- ItemSetup.tsx
- Today.tsx
- format
- order-push/index.ts
- listen
- Poochho
- norm
- ui1/index.ts
- universe.test.ts
- ui.tsx
- commands.ts
- push.ts
- useBrief
- Ctx
- Tool
- unpacker
- visibleInterval
- SalesChart
- Ask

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
  DESIGN-v2.md → app/src/lib/router.ts
- `flipSpon()` --calls--> `toast()`  [EXTRACTED]
  app/src/screens/Settings.tsx → app/src/components/ui.tsx
- `askName()` --calls--> `askText()`  [EXTRACTED]
  app/src/screens/Voice.tsx → app/src/components/ui.tsx
- `dayLabel()` --calls--> `dayWord()`  [EXTRACTED]
  app/src/screens/Bills.tsx → app/src/lib/when.ts

## Import Cycles
- None detected.

## Communities (116 total, 20 thin omitted)

### Community 0 - "public.bills"
Cohesion: 0.07
Nodes (61): public.add_customer(), public.bill_customer(), public._customer(), public.day_summary(), customers_name, public.add_stock(), public.bill_lines, public.bills (+53 more)

### Community 1 - "vitest"
Cohesion: 0.16
Nodes (19): viaSarvam(), has(), parse(), Best, isOwn(), pickBest(), PickContext, recentOf() (+11 more)

### Community 2 - "flavour.test.ts"
Cohesion: 0.13
Nodes (21): firstLine(), billLinePayload(), chooseFlavour(), counts(), famCache, familyMembers(), FlavourChoice, FlavourHistory (+13 more)

### Community 3 - "public.stores"
Cohesion: 0.09
Nodes (45): public.request_item(), public.stores, payments_campaign_idx, payments_paid_on_idx, payments_store_idx, public.app_settings, public.audit_log, public.discounts (+37 more)

### Community 4 - "Settings.tsx"
Cohesion: 0.14
Nodes (17): ShopMark(), askText(), pushAsk(), buzz(), setSound(), soundEnabled(), tapFx(), tone() (+9 more)

### Community 5 - "universe.ts"
Cohesion: 0.14
Nodes (17): fetchFile(), fetchPointer(), formsCache, mm, Packed, PName, PVariant, Row (+9 more)

### Community 6 - "public.undo_action"
Cohesion: 0.16
Nodes (4): public.undo_action(), public.undo_log, undo_log_store, public.admin_store_edit()

### Community 7 - "Voice.tsx"
Cohesion: 0.09
Nodes (35): nameHit(), priceOf(), Shop, ShopMatchable, reopen(), customItem(), Draft, draftTotal() (+27 more)

### Community 8 - "Hisaab.tsx"
Cohesion: 0.08
Nodes (38): back(), Period, PeriodBar(), PeriodKey, periodOf(), rangeInstants(), PlusNote(), rsPaise() (+30 more)

### Community 9 - "Money.tsx"
Cohesion: 0.07
Nodes (52): dd(), Billing, CYCLE, Discounts(), Due, LIMITS, OPEN_LIMIT, PAID_PLANS (+44 more)

### Community 10 - "v2/Home.tsx"
Cohesion: 0.09
Nodes (56): Icon(), NetNote(), BottomBar(), tab(), FlowBar(), NotFound(), Tap(), rupees() (+48 more)

### Community 11 - "Voice"
Cohesion: 0.10
Nodes (25): Clip, hear(), hearOn(), markClash(), offUntil(), record(), release(), TypeBox() (+17 more)

### Community 12 - "parse.ts"
Cohesion: 0.05
Nodes (55): read(), itemsIn(), AiOut, Candidate, isSure(), extendsOnly(), line(), lineOf() (+47 more)

### Community 13 - "anon"
Cohesion: 0.07
Nodes (36): public.admin_analytics2(), public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.usage_events, public.device_ping(), public.device_revoke() (+28 more)

### Community 14 - "App.tsx"
Cohesion: 0.10
Nodes (37): AllReceipts, AskedList, Aur, Bags, BillDetail, Bills, Damage, DeadStock (+29 more)

### Community 15 - "common.tsx"
Cohesion: 0.08
Nodes (54): NumberSheet(), Say, useL(), useStore(), Caught, caughtFrom(), daysSince(), ItemCatcher() (+46 more)

### Community 16 - "call"
Cohesion: 0.13
Nodes (28): call(), dt(), Load(), useLoad(), Pilot(), PlanPanel(), Bags(), Demand() (+20 more)

### Community 17 - "call"
Cohesion: 0.15
Nodes (17): Sponsored, Brand, Campaign, CampaignForm(), CampaignReport(), Item, List, nameOf() (+9 more)

### Community 18 - "build-universe.mjs"
Cohesion: 0.08
Nodes (25): aliasEnc(), align(), body, CH(), dedupe(), dedupeV(), ens, hash (+17 more)

### Community 19 - "Merchant walkthrough — simulated, not real feedback"
Cohesion: 0.20
Nodes (10): Fixed today, Measured (facts), Measured (facts), Merchant walkthrough — simulated, not real feedback, Not done / next (ranked), Ratings (judgement) [guessing], Round 2 — after the second batch of changes (same day), Still open (+2 more)

### Community 20 - "useT"
Cohesion: 0.06
Nodes (85): EmptyText(), HomeBtn(), LoadError(), push(), toast(), TopBar(), errorFx(), successFx() (+77 more)

### Community 21 - "match.ts"
Cohesion: 0.08
Nodes (51): attach(), Boot, bootAt(), BootRaw, Customer, fetchBoot(), findCustomer(), loadShop() (+43 more)

### Community 22 - "core.tsx"
Cohesion: 0.12
Nodes (26): adb, ago(), csvCell(), fullTime(), saveFile(), Browse, Cell(), Data() (+18 more)

### Community 23 - "BillCard.tsx"
Cohesion: 0.12
Nodes (34): BILL_T, BillCard(), BillData, BillLine, billMessage(), CAT, itemName(), L3 (+26 more)

### Community 24 - "supabase.ts"
Cohesion: 0.05
Nodes (44): deviceKey(), deviceLabel(), LoginResult, storeLogin(), SUPABASE_KEY, SUPABASE_URL, logoUrl(), makeLogo() (+36 more)

### Community 25 - "orders.ts"
Cohesion: 0.13
Nodes (21): notifyFx(), arrivals, check(), Counts, counts, L3, orderCode(), packedOf() (+13 more)

### Community 26 - "0036_sponsored.sql"
Cohesion: 0.15
Nodes (24): public.admin_discount_upsert(), public.admin_extend(), public.admin_plan_update(), public.admin_request_close(), public.admin_void_payment(), public.my_sponsored(), public.sponsor_brands, public.sponsor_campaign_items (+16 more)

### Community 27 - "public.pay_udhaar"
Cohesion: 0.21
Nodes (6): public.open_flags(), public.pay_udhaar(), public.resolve_flag(), public.sync_flags, sync_flags_open_idx, udhaar_store_client_key_uq

### Community 28 - "live-only-functions.sql"
Cohesion: 0.07
Nodes (31): public.customer_edit_order(), public.order_action(), public.order_line_available(), public.public_balance(), public.request_status(), public.set_bill_lang(), public.set_stock(), public.set_store_slug() (+23 more)

### Community 29 - "Parts.tsx"
Cohesion: 0.13
Nodes (13): Alert, Attention(), COLS, Delta(), Detail, idle(), Ov, Overview() (+5 more)

### Community 30 - "speech.ts"
Cohesion: 0.14
Nodes (12): addSegment(), combineAlternatives(), key(), all(), ListenError, makeStabiliser(), lcp(), Rec (+4 more)

### Community 31 - "aisle.test.ts"
Cohesion: 0.44
Nodes (6): alike(), I, packsOf(), sizeNum(), splitSize(), all

### Community 32 - "assistant.ts"
Cohesion: 0.16
Nodes (14): addDays(), HI, Intent, iso(), lastDays(), NUMW, pad(), Parsed (+6 more)

### Community 33 - "0041_pilot_tools.sql"
Cohesion: 0.09
Nodes (38): public.pay_supplier(), supplier_entries_supplier_id_idx, public.ask_supplier_due(), asked_items_item_idx, asked_items_store_idx, damage_items_item_idx, damage_items_store_idx, damage_items_supplier_idx (+30 more)

### Community 34 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 35 - "inr"
Cohesion: 0.12
Nodes (23): A2, An, Analytics(), Daily(), DAYS, Deep(), Heat(), hr() (+15 more)

### Community 36 - "package.json"
Cohesion: 0.17
Nodes (14): dependencies, @fontsource/ibm-plex-sans-devanagari@^5.3.1, preact@^11.3.0, qrcode@^1.5.4, @supabase/postgrest-js@^2.119.2, @supabase/supabase-js@^2.119.2, name, private (+6 more)

### Community 37 - "OrderDetail"
Cohesion: 0.13
Nodes (24): AskHost(), Sheet(), UpiSheet(), AcceptSheet(), lineTot(), money(), OrderDetail(), bill() (+16 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 39 - "Admin.tsx"
Cohesion: 0.18
Nodes (15): Admin(), AdminLogin(), submit(), Dashboard(), act(), refresh(), Desk, fromHash() (+7 more)

### Community 40 - "public.briefing"
Cohesion: 0.27
Nodes (4): public.briefing(), public.request_bags(), public.briefing(), public.today_summary()

### Community 41 - "offlineQueue.ts"
Cohesion: 0.06
Nodes (38): All, KEEP, Mark, read(), setMark(), billTotal(), enqueue(), enqueueBill() (+30 more)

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

### Community 46 - "Udhaar.tsx"
Cohesion: 0.07
Nodes (34): Chips(), SortBy(), markedAt(), useQueued(), useNewOrders(), fetchedAt, k(), mem (+26 more)

### Community 47 - "0014_bag_shop.sql"
Cohesion: 0.29
Nodes (11): bag_order_lines_order_idx, bag_order_lines_product_idx, bag_orders_status_idx, bag_orders_store_idx, public.bag_order_lines, public.bag_orders, public.bag_products, public.cancel_bag_order() (+3 more)

### Community 48 - "Orders.tsx"
Cohesion: 0.13
Nodes (21): countPhones(), minsLeft(), noShows(), phone10(), READY_IN, Stage, STAGES, onIphone() (+13 more)

### Community 49 - "Digi Udyog — Product Overview"
Cohesion: 0.15
Nodes (13): 10. Competitive landscape, 11. Business model (draft), 12. Phase 2 (intentionally not detailed), 13. Glossary, 1. Summary, 2. The problem, 3. The solution and its rules, 4. Users (+5 more)

### Community 50 - "login/index.ts"
Cohesion: 0.28
Nodes (12): cors, deviceHash(), insert(), json(), legacyPassword(), login(), rest(), sessionIdOf() (+4 more)

### Community 51 - "Voice.tsx"
Cohesion: 0.10
Nodes (33): MicProps, UpiQr(), canUndo(), billText(), caseAsk(), fmtQty(), itemLabel(), ItemPicker() (+25 more)

### Community 52 - "Distributor side: design (nothing built yet)"
Cohesion: 0.18
Nodes (11): Data (new tables, all with row-level security), Distributor side: design (nothing built yet), Goal, Not in v1, Open questions for the owner, Risks (ranked), Screens, Test before building more (pilot plan) (+3 more)

### Community 53 - "normalize.ts"
Cohesion: 0.06
Nodes (42): BRAND_RE, BRANDS, CASE_WORDS, CaseWord, correct(), dec(), DV_C, DV_M (+34 more)

### Community 54 - "README.md"
Cohesion: 0.13
Nodes (6): PROJECT.md — OmniOS brief (owner: Avyan). Read at the start of every session., Digi Udyog, For developers, How it is built, Run with Docker, What works today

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
Cohesion: 0.11
Nodes (24): offerFor(), PlanInfo, refreshPlan(), subs, trialLeft(), BASE, Current(), day() (+16 more)

### Community 60 - "CLAUDE.md — standing rules for every session in this repo"
Cohesion: 0.50
Nodes (3): Always on, CLAUDE.md — standing rules for every session in this repo, Owner rules (short form; details in DECISIONS.md)

### Community 61 - "Monetisation plan: plans, payments, revenue, sponsored items"
Cohesion: 0.20
Nodes (9): 0. Owner answers (20 Dec) that change the brief, 1. Conflicts with the code (and what I'll do), 2. Data model (migrations 0032–0036, additive, safe to re-run, RLS on all), 3. Edge functions, 4. Screens, 5. Entitlement map (as built on 20 Dec; today's limits are in docs/pricing.md), 6. Build order (app keeps working after each step), 7. Risks [judgement] (+1 more)

### Community 62 - "ItemArt.tsx"
Cohesion: 0.13
Nodes (19): AISLE, AisleArt(), Art(), artOf(), BY_CAT, CAT, DRAW, GRAIN (+11 more)

### Community 63 - "Backend notes (Supabase)"
Cohesion: 0.17
Nodes (12): Admin edge function (send `{action, ...}` with the admin's bearer token), Assumptions and risks, Backend notes (Supabase), Fast gates (0038, 21 Dec), How to apply (history: first rollout of 0014–0018), Login lockout, Money (0032–0037), New tables (all RLS on, no direct writes from the app) (+4 more)

### Community 64 - "Product"
Cohesion: 0.22
Nodes (8): Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose, Users

### Community 66 - "DESIGN-v2.md: the second look at `/v2`"
Cohesion: 0.33
Nodes (6): Before changing it, Colour: blue and amber, two complementary colours, DESIGN-v2.md: the new look, at `/`, Direction, How it loads, Rules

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
Cohesion: 0.17
Nodes (21): catOf(), clockIn(), Fail(), itemsWord(), OrderPage(), cancel(), price(), Stepper() (+13 more)

### Community 71 - "Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked."
Cohesion: 0.18
Nodes (11): 23 Dec 2026: shop app round, Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked., Login security (23 Nov 2026), Money (20–21 Dec 2026, owner), Offline (21 Dec 2026, owner), Pilot plans and tools (22 Dec 2026, owner), Second look at /v2 (22 Dec 2026, owner), UI redo #3 (23 Nov 2026, owner) (+3 more)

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

### Community 76 - "registry.tsx"
Cohesion: 0.10
Nodes (18): Act, CreateStore(), Export(), get(), FEAT, Line, Margin, Order (+10 more)

### Community 78 - "Owner"
Cohesion: 0.11
Nodes (17): Admin, App(), BalancePage, BillPage, OrderBell(), OrderPage, Owner(), StorePage (+9 more)

### Community 79 - "REVENUE.md — how Digi Udyog earns"
Cohesion: 0.50
Nodes (3): 1. Current / planned (Phase 1), 2. Future, REVENUE.md — how Digi Udyog earns

### Community 81 - "0043_order_alerts.sql"
Cohesion: 0.18
Nodes (14): order_new, order_push, orders_reply_by, public._expire_orders(), public.order_accept(), public._order_new(), public._order_push(), public.push_claim() (+6 more)

### Community 82 - "Store.tsx"
Cohesion: 0.09
Nodes (29): useWide(), addMine(), Brand(), CAT, CAT_ORDER, CATS, devId(), ERR (+21 more)

### Community 94 - "merchant-walkthrough.md"
Cohesion: 0.14
Nodes (13): Measured, Measured, Real feedback from the owner, same day, Round 1: three ideas, pick one, Round 1: three quiet sketches, Round 2 and 3: objections and fixes, Round 2: the finish, Round 3: every screen, real tasks (+5 more)

### Community 95 - "ItemSetup.tsx"
Cohesion: 0.27
Nodes (7): AISLES, Have, money(), New, Picker(), Mine(), Price()

### Community 96 - "Today.tsx"
Cohesion: 0.07
Nodes (40): num(), Shop, ShopsLoad, HealthTag(), HI, Ic(), Seg(), At (+32 more)

### Community 99 - "format"
Cohesion: 0.40
Nodes (5): format(), when(), hour(), num(), qty()

### Community 100 - "order-push/index.ts"
Cohesion: 0.36
Nodes (9): b64(), EC, Keys, keys(), read(), rest(), send(), SVC (+1 more)

### Community 101 - "listen"
Cohesion: 0.24
Nodes (10): say(), listen(), commit(), finish(), startOne(), text(), mic(), add() (+2 more)

### Community 102 - "Poochho"
Cohesion: 0.24
Nodes (11): entity(), EXAMPLES, parse(), plan(), historyFrom(), speechSupported(), NOW, q() (+3 more)

### Community 103 - "norm"
Cohesion: 0.23
Nodes (12): autoHi(), build(), findInUniverse(), formsOf(), norm(), parentNames(), sizeForms(), spokenAliases() (+4 more)

### Community 104 - "ui1/index.ts"
Cohesion: 0.20
Nodes (4): @fontsource/hanken-grotesk@^5.3.0, @fontsource/martel-sans@^5.3.1, @fontsource/hanken-grotesk, @fontsource/martel-sans

### Community 105 - "universe.test.ts"
Cohesion: 0.20
Nodes (7): pub, SItem, src, PackedFile, slug(), universeItem(), variantsOf()

### Community 106 - "ui.tsx"
Cohesion: 0.07
Nodes (45): Logo(), P, TabId, TABS, TABS2, ToastMsg, Entry, I18n (+37 more)

### Community 107 - "commands.ts"
Cohesion: 0.29
Nodes (9): hi(), norm(), DROP, flat(), itemsSaid(), isDrop(), keepNum(), Rule (+1 more)

### Community 108 - "push.ts"
Cohesion: 0.47
Nodes (8): able(), keyBytes(), pushOff(), pushOn(), pushRefresh(), pushState(), saveLang(), worker()

### Community 112 - "unpacker"
Cohesion: 0.53
Nodes (6): aliasesOf(), unpacker(), nm(), vrow(), words(), unpackUniverse()

### Community 113 - "visibleInterval"
Cohesion: 0.60
Nodes (4): visibleInterval(), start(), stop(), vis()

### Community 114 - "SalesChart"
Cohesion: 0.60
Nodes (4): SalesChart(), fmt(), label(), short()

## Knowledge Gaps
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `lookOf()` connect `Owner` to `DESIGN-v2.md: the second look at `/v2``, `ui.tsx`?**
  _High betweenness centrality (0.098) - this node is a cross-community bridge._
- **Should `public.bills` be split into smaller, more focused modules?**
  _Cohesion score 0.06935057302380253 - nodes in this community are weakly interconnected._
- **Why does `How it loads` connect `DESIGN-v2.md: the second look at `/v2`` to `Owner`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Should `flavour.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12666666666666668 - nodes in this community are weakly interconnected._
- **Why does `DESIGN-v2.md: the new look, at `/`` connect `DESIGN-v2.md: the second look at `/v2`` to `README.md`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.08524590163934426 - nodes in this community are weakly interconnected._
- **Should `Settings.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13852813852813853 - nodes in this community are weakly interconnected._