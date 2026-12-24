# Graph Report - OmniOS  (2026-12-24)

## Corpus Check
- 262 files · ~262,434 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: .woff2 8, (none) 5, .ico 1)

## Summary
- 2667 nodes · 8375 edges · 112 communities (88 shown, 24 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 46 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `31763db8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public.bills
- Icon
- shop.ts
- public.stores
- useT
- universe.ts
- call
- Voice.tsx
- Hisaab.tsx
- Money.tsx
- Today.tsx
- Desk.tsx
- parse.ts
- anon
- App.tsx
- common.tsx
- vitest
- Sponsored.tsx
- build-universe.mjs
- HomeTools.tsx
- toast
- useLoad
- Reports.tsx
- BillCard.tsx
- authed
- Bags
- 0036_sponsored.sql
- build-aisles.mjs
- public.orders
- start
- speech.ts
- shopList.ts
- assistant.ts
- 0041_pilot_tools.sql
- compilerOptions
- Parts.tsx
- package.json
- Wapas
- compilerOptions
- offlineQueue.ts
- live-only-functions.sql
- main.tsx
- successFx
- admin/index.ts
- Pricing plan (draft, 30 Nov 2026) — to be confirmed by the owner
- eslint@^10.17.0
- match.ts
- 0014_bag_shop.sql
- supabase.ts
- Adverts.tsx
- login/index.ts
- isSure
- Distributor side: agreed plan (nothing built yet)
- Online shop: how it works
- README.md
- understand/index.ts
- eslint.config.js
- Ask-anything assistant ("Poochho") — plan
- Offline plan (built 21 Dec 2026)
- Digi Udyog
- Udhaar.tsx
- Monetisation plan: plans, payments, revenue, sponsored items
- ItemArt.tsx
- Backend notes (Supabase)
- Product
- Said
- public.pay_udhaar
- DESIGN.md — Digi Udyog v3 ("Clean counter")
- scripts
- StorePage
- Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked.
- 0016_login_lockout.sql
- omnios
- logo.ts
- vite.config.ts
- ReviewScreen
- Digi Udyog
- sw.js
- rupees
- Store.tsx
- tsconfig.json
- vercel.json
- V2-CLASSES.md
- screens/Orders.tsx
- merchant-walkthrough.md
- public.briefing
- Design rules: no screen may look made by AI
- hear/index.ts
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
5. `call()` - 89 edges
6. `rupees()` - 85 edges
7. `successFx()` - 82 edges
8. `errorFx()` - 81 edges
9. `public.stores` - 79 edges
10. `toast()` - 73 edges

## Surprising Connections (you probably didn't know these)
- `The gaps` --references--> `loadShop()`  [INFERRED]
  docs/offline-plan.md → app/src/lib/shop.ts
- `top()` --calls--> `matchName()`  [EXTRACTED]
  app/src/voice/__tests__/flavour.test.ts → app/src/voice/match.ts
- `when()` --calls--> `dayWord()`  [EXTRACTED]
  app/src/screens/Poochho.tsx → app/src/lib/when.ts
- `useTheme()` --indirect_call--> `KEY()`  [INFERRED]
  app/src/screens/desk/Desk.tsx → app/src/voice/flavour.ts
- `askName()` --calls--> `askText()`  [EXTRACTED]
  app/src/screens/Voice.tsx → app/src/components/ui.tsx

## Import Cycles
- None detected.

## Communities (112 total, 24 thin omitted)

### Community 0 - "public.bills"
Cohesion: 0.07
Nodes (63): public.add_customer(), public._customer(), public.day_summary(), public.public_balance(), customers_name, public.add_stock(), public.bill_lines, public.bills (+55 more)

### Community 1 - "Icon"
Cohesion: 0.08
Nodes (52): Icon(), AskHost(), BottomBar(), tab(), FlowBar(), Tap(), UpiSheet(), navigate() (+44 more)

### Community 2 - "shop.ts"
Cohesion: 0.13
Nodes (24): attach(), refresh(), firstLine(), chooseFlavour(), counts(), famCache, familyMembers(), FlavourChoice (+16 more)

### Community 3 - "public.stores"
Cohesion: 0.08
Nodes (53): public.stores, payments_campaign_idx, payments_paid_on_idx, payments_store_idx, public.app_settings, public.audit_log, public.discounts, public.next_receipt_no() (+45 more)

### Community 4 - "useT"
Cohesion: 0.08
Nodes (47): itemName(), LoadError(), NotFound(), TopBar(), Key, useT(), billTotal(), pendingEffects() (+39 more)

### Community 5 - "universe.ts"
Cohesion: 0.06
Nodes (50): withVariant(), pub, SItem, src, aliasesOf(), autoHi(), build(), fetchFile() (+42 more)

### Community 6 - "call"
Cohesion: 0.08
Nodes (35): call(), PlanCard(), save(), Plans(), SettingsCard(), Bags(), CreateStore(), Demand() (+27 more)

### Community 7 - "Voice.tsx"
Cohesion: 0.06
Nodes (64): MicProps, nameHit(), canUndo(), Customer, priceOf(), Shop, AnswerView(), billText() (+56 more)

### Community 8 - "Hisaab.tsx"
Cohesion: 0.06
Nodes (48): say(), back(), Period, PeriodBar(), PeriodKey, periodOf(), HomeBtn(), historyFrom() (+40 more)

### Community 9 - "Money.tsx"
Cohesion: 0.05
Nodes (77): dd(), Billing, CYCLE, Discounts(), Due, LIMITS, OPEN_LIMIT, PAID_PLANS (+69 more)

### Community 10 - "Today.tsx"
Cohesion: 0.11
Nodes (31): Chart(), active(), add(), before(), daily(), M, MEASURES, n() (+23 more)

### Community 11 - "Desk.tsx"
Cohesion: 0.13
Nodes (17): Find(), fromHash(), Shell(), go(), open(), Places(), DAY, Help() (+9 more)

### Community 12 - "parse.ts"
Cohesion: 0.05
Nodes (66): Candidate, unitOf(), DEV_DIGITS, ENG_ONES, ENG_TENS, FRACTION, isNumberWord(), MULT (+58 more)

### Community 13 - "anon"
Cohesion: 0.07
Nodes (37): public.admin_analytics2(), public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.usage_events, public.device_ping(), public.device_revoke() (+29 more)

### Community 14 - "App.tsx"
Cohesion: 0.07
Nodes (51): Admin, AllReceipts, App(), AskedList, Aur, Bags, BalancePage, BillDetail (+43 more)

### Community 15 - "common.tsx"
Cohesion: 0.07
Nodes (55): PlusNote(), rsPaise(), usePlusPrice(), Say, useL(), custLabel(), markDirty(), Caught (+47 more)

### Community 16 - "vitest"
Cohesion: 0.14
Nodes (11): ShopMatchable, soldBefore(), L(), P(), fullShop(), TestShop, NOISE, CASES (+3 more)

### Community 17 - "Sponsored.tsx"
Cohesion: 0.14
Nodes (18): Sponsored, Brand, Campaign, CampaignForm(), save(), CampaignReport(), Item, List (+10 more)

### Community 18 - "build-universe.mjs"
Cohesion: 0.08
Nodes (25): aliasEnc(), align(), body, CH(), dedupe(), dedupeV(), ens, hash (+17 more)

### Community 19 - "HomeTools.tsx"
Cohesion: 0.10
Nodes (31): offerFor(), PlanInfo, refreshPlan(), subs, trialLeft(), usePlan(), BASE, Current() (+23 more)

### Community 20 - "toast"
Cohesion: 0.13
Nodes (21): push(), toast(), invalidateShop(), load(), remove(), sel(), StockCheck(), nm() (+13 more)

### Community 21 - "useLoad"
Cohesion: 0.06
Nodes (76): num(), Adverts(), Results(), At, NAV, Health, HEALTH, healthOf() (+68 more)

### Community 22 - "Reports.tsx"
Cohesion: 0.10
Nodes (29): csvCell(), saveFile(), csv(), csv(), csv(), csv(), moneyCsv(), A2 (+21 more)

### Community 23 - "BillCard.tsx"
Cohesion: 0.13
Nodes (34): BILL_T, BillCard(), BillData, BillLine, billMessage(), CAT, L3, units (+26 more)

### Community 24 - "authed"
Cohesion: 0.22
Nodes (9): authed(), bucket(), current(), invoke(), nearExpiry(), refresh(), save(), schedule() (+1 more)

### Community 25 - "Bags"
Cohesion: 0.25
Nodes (8): Bags(), cancel(), load(), loadOrders(), nm(), place(), plain(), RowSk()

### Community 26 - "0036_sponsored.sql"
Cohesion: 0.15
Nodes (19): public.customer_edit_order(), public.request_item(), public.my_sponsored(), public.place_order(), public.sponsor_brands, public.sponsor_campaign_items, public.sponsor_campaigns, public.sponsor_event() (+11 more)

### Community 27 - "build-aisles.mjs"
Cohesion: 0.13
Nodes (18): AISLE, aisle(), all, by, FLAVOUR, guess(), has, { items } (+10 more)

### Community 28 - "public.orders"
Cohesion: 0.16
Nodes (17): public.ask_online_orders(), order_new, order_push, orders_reply_by, public._expire_orders(), public.order_accept(), public._order_new(), public._order_push() (+9 more)

### Community 29 - "start"
Cohesion: 0.09
Nodes (31): Clip, hear(), hearOn(), markClash(), offUntil(), record(), release(), TypeBox() (+23 more)

### Community 30 - "speech.ts"
Cohesion: 0.11
Nodes (21): addSegment(), combineAlternatives(), key(), listen(), all(), commit(), finish(), startOne() (+13 more)

### Community 31 - "shopList.ts"
Cohesion: 0.15
Nodes (22): alike(), byName(), I, packsOf(), sizeNum(), splitSize(), buildFind(), Doc (+14 more)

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
Cohesion: 0.04
Nodes (81): Admin(), A2, An, Analytics(), Daily(), DAYS, Deep(), Heat() (+73 more)

### Community 36 - "package.json"
Cohesion: 0.14
Nodes (19): dependencies, @fontsource/anek-devanagari@^5.3.1, @fontsource/ibm-plex-sans-devanagari@^5.3.1, @fontsource/mukta@^5.3.0, preact@^11.3.0, qrcode@^1.5.4, @supabase/postgrest-js@^2.119.2, @supabase/supabase-js@^2.119.2 (+11 more)

### Community 37 - "Wapas"
Cohesion: 0.36
Nodes (8): Wapas(), L(), lineHit(), load(), nm(), pick(), rank(), save()

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 39 - "offlineQueue.ts"
Cohesion: 0.24
Nodes (15): enqueue(), enqueueBill(), flushQueue(), mark(), QKind, Queued, queued, queuedCount() (+7 more)

### Community 40 - "live-only-functions.sql"
Cohesion: 0.08
Nodes (24): public.bill_customer(), public.order_action(), public.order_line_available(), public.request_status(), public.set_bill_lang(), public.set_stock(), public.set_store_slug(), public.stock_check() (+16 more)

### Community 41 - "main.tsx"
Cohesion: 0.18
Nodes (9): applyTheme(), get(), setTheme(), Theme, theme(), UNDO_MS, DESK, iosOld (+1 more)

### Community 42 - "successFx"
Cohesion: 0.14
Nodes (23): buzz(), errorFx(), successFx(), tapFx(), tone(), makeLogo(), AdminLogin(), submit() (+15 more)

### Community 43 - "admin/index.ts"
Cohesion: 0.15
Nodes (8): BAG_STATUS, BROWSE, cors, db, fail(), json(), rpc(), toCsv()

### Community 44 - "Pricing plan (draft, 30 Nov 2026) — to be confirmed by the owner"
Cohesion: 0.12
Nodes (17): 10.1 What is real today (checked in the code), 10.2 The weakest points (advisor view), 10.3 Rules proposed (to confirm), 10.4 Owner answers (16 Dec), 10. Subscription details: plan for when payments switch on (16 Dec 2026) — NOT BUILT, 1. What each shop costs us (so price never loses money), 2. Plans we tested, 3. Three very different merchants (simulated reactions) (+9 more)

### Community 45 - "eslint@^10.17.0"
Cohesion: 0.33
Nodes (4): eslint@^10.17.0, @types/react-dom@^19.1.2, eslint, @types/react-dom

### Community 46 - "match.ts"
Cohesion: 0.10
Nodes (35): findCustomer(), parentNames(), AiOut, catalogIndex(), bigrams(), buildIndex(), counts, dice() (+27 more)

### Community 47 - "0014_bag_shop.sql"
Cohesion: 0.17
Nodes (12): bag_order_lines_order_idx, bag_order_lines_product_idx, bag_orders_status_idx, bag_orders_store_idx, public.bag_order_lines, public.bag_orders, public.bag_products, public.cancel_bag_order() (+4 more)

### Community 48 - "supabase.ts"
Cohesion: 0.06
Nodes (37): ShopMark(), askText(), pushAsk(), deviceKey(), deviceLabel(), LoginResult, storeLogin(), setSound() (+29 more)

### Community 49 - "Adverts.tsx"
Cohesion: 0.15
Nodes (15): Brand, Campaign, Form(), save(), Item, Known, List, nameOf() (+7 more)

### Community 50 - "login/index.ts"
Cohesion: 0.28
Nodes (12): cors, deviceHash(), insert(), json(), legacyPassword(), login(), rest(), sessionIdOf() (+4 more)

### Community 51 - "isSure"
Cohesion: 0.60
Nodes (6): toLine(), isSure(), extendsOnly(), line(), lineOf(), same()

### Community 52 - "Distributor side: agreed plan (nothing built yet)"
Cohesion: 0.22
Nodes (9): Data (new tables, all with row-level security), Decided by the owner, Distributor side: agreed plan (nothing built yet), Goal, Later, Risks, Start signal, Version 1, step by step (+1 more)

### Community 53 - "Online shop: how it works"
Cohesion: 0.50
Nodes (4): How customers find it, Online shop: how it works, What the customer does (no login), What the shop does

### Community 55 - "understand/index.ts"
Cohesion: 0.24
Nodes (9): ask(), cors, found(), json(), log(), models(), RECEIPT_SCHEMA, sarvamText() (+1 more)

### Community 56 - "eslint.config.js"
Cohesion: 0.11
Nodes (20): devDependencies, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.8, globals@^17.15.0, @types/qrcode@^1.5.5, @types/react@^19.1.2, typescript@~6.0.0 (+12 more)

### Community 57 - "Ask-anything assistant ("Poochho") — plan"
Cohesion: 0.29
Nodes (6): Ask-anything assistant ("Poochho") — plan, Build order, How it works, Phase 2 (actions, later), Question types (first set), Safety

### Community 58 - "Offline plan (built 21 Dec 2026)"
Cohesion: 0.22
Nodes (8): Build (5 steps), Checks (done = all pass), Not in this plan, Offline plan (built 21 Dec 2026), Result (21 Dec, all checks pass), Risks, The gaps, What already works (checked in code)

### Community 59 - "Digi Udyog"
Cohesion: 0.33
Nodes (6): Digi Udyog, For developers, How it is built, Run with Docker, What works today, Where things are

### Community 60 - "Udhaar.tsx"
Cohesion: 0.07
Nodes (47): Chips(), SortBy(), Logo(), P, NumberSheet(), Ask, EmptyText(), Sheet() (+39 more)

### Community 61 - "Monetisation plan: plans, payments, revenue, sponsored items"
Cohesion: 0.20
Nodes (9): 0. Owner answers (20 Dec) that change the brief, 1. Conflicts with the code (and what I'll do), 2. Data model (migrations 0032–0036, additive, safe to re-run, RLS on all), 3. Edge functions, 4. Screens, 5. Entitlement map (as built on 20 Dec; today's limits are in docs/pricing.md), 6. Build order (app keeps working after each step), 7. Risks [judgement] (+1 more)

### Community 62 - "ItemArt.tsx"
Cohesion: 0.11
Nodes (20): AISLE, AisleArt(), Art(), artOf(), BY_CAT, CAT, DRAW, GRAIN (+12 more)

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
Cohesion: 0.25
Nodes (7): Colour, DESIGN.md — Digi Udyog v3 ("Clean counter"), Motion, Principles (what made it pass), Screens (built), Shape & touch, Type

### Community 69 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, preview, test, universe

### Community 70 - "StorePage"
Cohesion: 0.20
Nodes (29): price(), catOf(), StorePage(), add(), addMany(), back(), basket(), catLabel() (+21 more)

### Community 71 - "Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked."
Cohesion: 0.17
Nodes (12): 23 Dec 2026: shop app round, 24 Dec 2026: all three sides redesigned again (owner), Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked., Login security (23 Nov 2026), Money (20–21 Dec 2026, owner), Offline (21 Dec 2026, owner), Pilot plans and tools (22 Dec 2026, owner), Second look at /v2 (22 Dec 2026, owner) (+4 more)

### Community 73 - "0016_login_lockout.sql"
Cohesion: 0.48
Nodes (6): login_alerts_store_idx, login_fails_code_at_idx, login_fails_dev_idx, public.login_alerts, public.login_fails, public.recent_login_alerts()

### Community 74 - "omnios"
Cohesion: 0.33
Nodes (5): build, ports, restart, services, omnios

### Community 78 - "ReviewScreen"
Cohesion: 0.16
Nodes (21): UpiQr(), enqueuePay(), isOffline(), isTmp(), newClientKey(), offlineOk(), collect(), later() (+13 more)

### Community 79 - "Digi Udyog"
Cohesion: 0.33
Nodes (5): Commands (run in `app/`), Digi Udyog, Not obvious from the code, Shipping, Working style

### Community 81 - "rupees"
Cohesion: 0.21
Nodes (17): rangeInstants(), rupees(), All, KEEP, Mark, markedAt(), read(), setMark() (+9 more)

### Community 82 - "Store.tsx"
Cohesion: 0.08
Nodes (48): Stepper(), addMine(), Cart, cartKey(), CAT, catalogOf(), get(), getJson() (+40 more)

### Community 93 - "screens/Orders.tsx"
Cohesion: 0.06
Nodes (72): OrderBell(), notifyFx(), arrivals, check(), countPhones(), Counts, counts, L3 (+64 more)

### Community 94 - "merchant-walkthrough.md"
Cohesion: 0.14
Nodes (13): Measured, Measured, Real feedback from the owner, same day, Round 1: three ideas, pick one, Round 1: three quiet sketches, Round 2 and 3: objections and fixes, Round 2: the finish, Round 3: every screen, real tasks (+5 more)

### Community 95 - "public.briefing"
Cohesion: 0.27
Nodes (4): public.briefing(), public.request_bags(), public.briefing(), public.today_summary()

### Community 96 - "Design rules: no screen may look made by AI"
Cohesion: 0.20
Nodes (10): Admin, `/v2/admin` (`app/src/screens/desk/desk.css`), Customer pages, `/s /o /b /k` (`app/src/ui2/customer.css`), Design rules: no screen may look made by AI, Do instead, First look, `/v2`, Measures every screen must pass, Never use, Shopkeeper app, `/` (`app/src/ui2/shop.css`) (+2 more)

### Community 97 - "hear/index.ts"
Cohesion: 0.18
Nodes (7): cached, session, toggle(), KEY(), BUDGET_MIN, cors, PER_DAY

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
Cohesion: 0.20
Nodes (4): @fontsource/hanken-grotesk@^5.3.0, @fontsource/martel-sans@^5.3.1, @fontsource/hanken-grotesk, @fontsource/martel-sans

### Community 105 - "normalize.ts"
Cohesion: 0.10
Nodes (23): itemsIn(), BRAND_RE, BRANDS, CASE_WORDS, CaseWord, correct(), dec(), DV_C (+15 more)

### Community 106 - "shop.ts"
Cohesion: 0.10
Nodes (28): NetNote(), useOnline(), useQueued(), useNewOrders(), Boot, bootAt(), BootRaw, fetchBoot() (+20 more)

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

- **Why does `loadShop()` connect `Hisaab.tsx` to `Icon`, `shop.ts`, `useT`, `universe.ts`, `Voice.tsx`, `common.tsx`, `toast`, `start`, `speech.ts`, `Wapas`, `match.ts`, `supabase.ts`, `Offline plan (built 21 Dec 2026)`, `Udhaar.tsx`, `shop.ts`?**
  _High betweenness centrality (0.121) - this node is a cross-community bridge._
- **Should `public.bills` be split into smaller, more focused modules?**
  _Cohesion score 0.06722689075630252 - nodes in this community are weakly interconnected._
- **Why does `The gaps` connect `Offline plan (built 21 Dec 2026)` to `Hisaab.tsx`?**
  _High betweenness centrality (0.113) - this node is a cross-community bridge._
- **Should `Icon` be split into smaller, more focused modules?**
  _Cohesion score 0.07738095238095238 - nodes in this community are weakly interconnected._
- **Should `shop.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1282051282051282 - nodes in this community are weakly interconnected._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.07701863354037267 - nodes in this community are weakly interconnected._
- **Should `useT` be split into smaller, more focused modules?**
  _Cohesion score 0.07740112994350283 - nodes in this community are weakly interconnected._