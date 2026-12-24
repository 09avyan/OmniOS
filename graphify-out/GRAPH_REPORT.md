# Graph Report - OmniOS  (2026-12-24)

## Corpus Check
- 272 files · ~274,037 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: .woff2 8, (none) 5, .ico 1)

## Summary
- 2780 nodes · 8693 edges · 117 communities (95 shown, 22 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 45 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `72349977`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public.bills
- v2/Home.tsx
- shop.ts
- public.stores
- cust.ts
- universe.ts
- navigate
- Voice.tsx
- Hisaab.tsx
- Money.tsx
- Today.tsx
- App
- parse.ts
- anon
- App.tsx
- common.tsx
- route.ts
- Voice.tsx
- build-universe.mjs
- Shops.tsx
- successFx
- useLoad
- Logs.tsx
- BillCard.tsx
- normalize.ts
- Admin.tsx
- 0036_sponsored.sql
- build-aisles.mjs
- public.orders
- Voice
- speech.ts
- shopList.ts
- assistant.ts
- 0041_pilot_tools.sql
- compilerOptions
- call
- package.json
- Stock.tsx
- compilerOptions
- shop.ts
- live-only-functions.sql
- main.tsx
- admin/index.ts
- Pricing plan (draft, 30 Nov 2026) — to be confirmed by the owner
- devDependencies
- 0049_shop_tools.sql
- supabase.ts
- call
- login/index.ts
- public.gst_make
- Distributor side: agreed plan (nothing built yet)
- Online shop: how it works
- README.md
- understand/index.ts
- eslint.config.js
- Ask-anything assistant ("Poochho") — plan
- Offline plan (built 21 Dec 2026)
- Digi Udyog
- useT
- Monetisation plan: plans, payments, revenue, sponsored items
- ItemArt.tsx
- Backend notes (Supabase)
- Product
- universe.test.ts
- public.bag_orders
- DESIGN.md — Digi Udyog v3 ("Clean counter")
- scripts
- StorePage
- Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked.
- 0016_login_lockout.sql
- omnios
- store.tsx
- vite.config.ts
- Adverts.tsx
- Digi Udyog
- sw.js
- public._flood_guard
- Store.tsx
- tsconfig.json
- vercel.json
- V2-CLASSES.md
- screens/Orders.tsx
- merchant-walkthrough.md
- Owner
- Design rules: no screen may look made by AI
- listen
- Merchant walkthrough — simulated, not real feedback
- Poochho
- order-push/index.ts
- hear/index.ts
- commands.ts
- Digi Udyog: the product in one file
- ui1/index.ts
- match.ts
- ShopMark.tsx
- Next steps (24 Dec 2026)
- crash.ts
- Ctx
- unpacker
- docs/revenue.md — how Digi Udyog earns
- Ctx
- useBrief
- Tool
- format
- KEY

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 145 edges
2. `Tap()` - 118 edges
3. `useT()` - 102 edges
4. `navigate()` - 98 edges
5. `public.stores` - 90 edges
6. `call()` - 89 edges
7. `rupees()` - 87 edges
8. `successFx()` - 82 edges
9. `errorFx()` - 81 edges
10. `public.items` - 75 edges

## Surprising Connections (you probably didn't know these)
- `The gaps` --references--> `loadShop()`  [INFERRED]
  docs/offline-plan.md → app/src/lib/shop.ts
- `ask()` --indirect_call--> `KEY()`  [INFERRED]
  supabase/functions/understand/index.ts → app/src/voice/flavour.ts
- `session` --indirect_call--> `KEY()`  [INFERRED]
  app/src/lib/supabase.ts → app/src/voice/flavour.ts
- `save()` --indirect_call--> `KEY()`  [INFERRED]
  app/src/lib/supabase.ts → app/src/voice/flavour.ts
- `start()` --calls--> `App()`  [EXTRACTED]
  app/src/main.tsx → app/src/App.tsx

## Import Cycles
- None detected.

## Communities (117 total, 22 thin omitted)

### Community 0 - "public.bills"
Cohesion: 0.06
Nodes (72): public.add_customer(), public._customer(), public.day_summary(), public.public_balance(), customers_name, public.add_stock(), public.bill_lines, public.bills (+64 more)

### Community 1 - "v2/Home.tsx"
Cohesion: 0.06
Nodes (56): NetNote(), rangeInstants(), All, KEEP, Mark, markedAt(), read(), setMark() (+48 more)

### Community 2 - "shop.ts"
Cohesion: 0.15
Nodes (19): firstLine(), billLinePayload(), chooseFlavour(), counts(), famCache, familyMembers(), FlavourChoice, FlavourHistory (+11 more)

### Community 3 - "public.stores"
Cohesion: 0.08
Nodes (53): public.stores, payments_campaign_idx, payments_paid_on_idx, payments_store_idx, public.app_settings, public.audit_log, public.discounts, public.next_receipt_no() (+45 more)

### Community 4 - "cust.ts"
Cohesion: 0.14
Nodes (23): addMine(), Cart, cartKey(), CAT, get(), getJson(), itemsWord(), Mine (+15 more)

### Community 5 - "universe.ts"
Cohesion: 0.11
Nodes (30): autoHi(), build(), fetchFile(), fetchPointer(), findInUniverse(), formsCache, formsOf(), mm (+22 more)

### Community 6 - "navigate"
Cohesion: 0.08
Nodes (40): Chips(), SortBy(), nameHit(), { base: BASE, ui2 }, depth(), goBack(), navigate(), custLabel() (+32 more)

### Community 7 - "Voice.tsx"
Cohesion: 0.07
Nodes (38): Customer, priceOf(), Shop, ShopMatchable, reopen(), customItem(), distinctItems(), Draft (+30 more)

### Community 8 - "Hisaab.tsx"
Cohesion: 0.09
Nodes (38): back(), Period, PeriodBar(), PeriodKey, periodOf(), historyFrom(), readCache(), swr() (+30 more)

### Community 9 - "Money.tsx"
Cohesion: 0.05
Nodes (65): Billing, CYCLE, Due, LIMITS, OPEN_LIMIT, PAID_PLANS, PaidRow, Pay (+57 more)

### Community 10 - "Today.tsx"
Cohesion: 0.10
Nodes (34): Chart(), active(), add(), before(), daily(), M, MEASURES, n() (+26 more)

### Community 11 - "App"
Cohesion: 0.17
Nodes (11): Admin, App(), BalancePage, BillPage, Desk, OrderPage, StorePage, here() (+3 more)

### Community 12 - "parse.ts"
Cohesion: 0.07
Nodes (53): unitOf(), isNumberWord(), readNumber(), ADDRESS, baseAmt(), cleanName(), CUSTOMER_TAIL, dimOf() (+45 more)

### Community 13 - "anon"
Cohesion: 0.06
Nodes (50): public.admin_analytics2(), public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.usage_events, public.device_ping(), public.device_revoke() (+42 more)

### Community 14 - "App.tsx"
Cohesion: 0.11
Nodes (36): AllReceipts, AskedList, Aur, Bags, BillDetail, Bills, Damage, DeadStock (+28 more)

### Community 15 - "common.tsx"
Cohesion: 0.08
Nodes (51): PlusNote(), rsPaise(), usePlusPrice(), Entry, I18n, LANGS, S, Say (+43 more)

### Community 16 - "route.ts"
Cohesion: 0.09
Nodes (31): AiOut, askAi(), asked, likelyNames(), needsAi(), isSure(), extendsOnly(), line() (+23 more)

### Community 17 - "Voice.tsx"
Cohesion: 0.09
Nodes (35): billMessage(), MicProps, UpiQr(), canUndo(), billText(), caseAsk(), fmtQty(), itemLabel() (+27 more)

### Community 18 - "build-universe.mjs"
Cohesion: 0.08
Nodes (25): aliasEnc(), align(), body, CH(), dedupe(), dedupeV(), ens, hash (+17 more)

### Community 19 - "Shops.tsx"
Cohesion: 0.11
Nodes (20): Shop, Health, HEALTH, healthOf(), DAY, Help(), WORDS, COLS (+12 more)

### Community 20 - "successFx"
Cohesion: 0.06
Nodes (82): EmptyText(), LoadError(), toast(), TopBar(), errorFx(), successFx(), Key, rupees() (+74 more)

### Community 21 - "useLoad"
Cohesion: 0.05
Nodes (95): num(), Adverts(), Results(), At, Desk(), Find(), fromHash(), NAV (+87 more)

### Community 22 - "Logs.tsx"
Cohesion: 0.15
Nodes (20): csvCell(), fullTime(), saveFile(), csv(), Ev, KINDS, Logs(), csv() (+12 more)

### Community 23 - "BillCard.tsx"
Cohesion: 0.11
Nodes (40): BILL_T, BillCard(), BillData, BillLine, CAT, itemName(), L3, units (+32 more)

### Community 24 - "normalize.ts"
Cohesion: 0.07
Nodes (33): BRAND_RE, BRANDS, CASE_WORDS, CaseWord, correct(), dec(), DV_C, DV_M (+25 more)

### Community 25 - "Admin.tsx"
Cohesion: 0.17
Nodes (17): Admin(), AdminLogin(), submit(), signOut(), useAdmin(), Dashboard(), act(), refresh() (+9 more)

### Community 26 - "0036_sponsored.sql"
Cohesion: 0.15
Nodes (20): public.customer_edit_order(), public.request_item(), public.my_sponsored(), public.place_order(), public.sponsor_brands, public.sponsor_campaign_items, public.sponsor_campaigns, public.sponsor_event() (+12 more)

### Community 27 - "build-aisles.mjs"
Cohesion: 0.13
Nodes (18): AISLE, aisle(), all, by, FLAVOUR, guess(), has, { items } (+10 more)

### Community 28 - "public.orders"
Cohesion: 0.16
Nodes (17): orders_bill_id_idx, public.ask_online_orders(), order_new, order_push, orders_reply_by, public._expire_orders(), public.order_accept(), public._order_new() (+9 more)

### Community 29 - "Voice"
Cohesion: 0.09
Nodes (30): Clip, hear(), hearOn(), markClash(), offUntil(), record(), gated(), go() (+22 more)

### Community 30 - "speech.ts"
Cohesion: 0.13
Nodes (13): addSegment(), key(), all(), ListenError, makeStabiliser(), lcp(), NOTHING_STOP, QUIET_STOP (+5 more)

### Community 31 - "shopList.ts"
Cohesion: 0.14
Nodes (25): alike(), brandsIn(), byName(), I, packsOf(), perWhole(), sizeNum(), splitSize() (+17 more)

### Community 32 - "assistant.ts"
Cohesion: 0.14
Nodes (17): addDays(), HI, hi(), Intent, iso(), lastDays(), norm(), NUMW (+9 more)

### Community 33 - "0041_pilot_tools.sql"
Cohesion: 0.07
Nodes (41): public.pay_supplier(), supplier_entries_supplier_id_idx, public.ask_supplier_due(), asked_items_item_idx, asked_items_store_idx, damage_items_item_idx, damage_items_store_idx, damage_items_supplier_idx (+33 more)

### Community 34 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 35 - "call"
Cohesion: 0.05
Nodes (77): A2, An, Analytics(), Daily(), DAYS, Deep(), Heat(), hr() (+69 more)

### Community 36 - "package.json"
Cohesion: 0.14
Nodes (19): dependencies, @fontsource/anek-devanagari@^5.3.1, @fontsource/ibm-plex-sans-devanagari@^5.3.1, @fontsource-variable/figtree@^5.3.1, preact@^11.3.0, qrcode@^1.5.4, @supabase/postgrest-js@^2.119.2, @supabase/supabase-js@^2.119.2 (+11 more)

### Community 37 - "Stock.tsx"
Cohesion: 0.07
Nodes (53): NumberSheet(), askText(), speechSupported(), useStore(), day(), Galla(), gapText(), log() (+45 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 39 - "shop.ts"
Cohesion: 0.08
Nodes (37): billTotal(), enqueue(), enqueueBill(), flushQueue(), mark(), pendingEffects(), QKind, Queued (+29 more)

### Community 40 - "live-only-functions.sql"
Cohesion: 0.07
Nodes (25): public.bill_customer(), public.order_action(), public.order_line_available(), public.request_status(), public.set_bill_lang(), public.set_stock(), public.set_store_slug(), public.stock_check() (+17 more)

### Community 41 - "main.tsx"
Cohesion: 0.16
Nodes (10): startQueueSync(), applyTheme(), get(), setTheme(), Theme, theme(), UNDO_MS, DESK (+2 more)

### Community 43 - "admin/index.ts"
Cohesion: 0.15
Nodes (8): BAG_STATUS, BROWSE, cors, db, fail(), json(), rpc(), toCsv()

### Community 44 - "Pricing plan (draft, 30 Nov 2026) — to be confirmed by the owner"
Cohesion: 0.12
Nodes (17): 10.1 What is real today (checked in the code), 10.2 The weakest points (advisor view), 10.3 Rules proposed (to confirm), 10.4 Owner answers (16 Dec), 10. Subscription details: plan for when payments switch on (16 Dec 2026) — NOT BUILT, 1. What each shop costs us (so price never loses money), 2. Plans we tested, 3. Three very different merchants (simulated reactions) (+9 more)

### Community 45 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint@^10.17.0, @types/qrcode@^1.5.5, @types/react@^19.1.2, @types/react-dom@^19.1.2, typescript@~6.0.0, vite@^8.4.5, vitest@^5.1.2 (+6 more)

### Community 47 - "0049_shop_tools.sql"
Cohesion: 0.19
Nodes (15): item_codes_code, item_codes_item, line_cost, public.code_guess(), public.code_save(), public.codes_all(), public.expiries, public.expiry_add() (+7 more)

### Community 48 - "supabase.ts"
Cohesion: 0.14
Nodes (16): authed(), AuthEvent, bucket(), current(), db, FnResult, invoke(), Listener (+8 more)

### Community 49 - "call"
Cohesion: 0.07
Nodes (41): call(), Discounts(), PlanCard(), save(), Plans(), SettingsCard(), toPaise(), CreateStore() (+33 more)

### Community 50 - "login/index.ts"
Cohesion: 0.31
Nodes (14): cors, deviceHash(), insert(), json(), legacyPassword(), login(), rest(), sessionIdOf() (+6 more)

### Community 51 - "public.gst_make"
Cohesion: 0.18
Nodes (5): public.briefing(), public.request_bags(), public.briefing(), public.today_summary(), public.gst_make()

### Community 52 - "Distributor side: agreed plan (nothing built yet)"
Cohesion: 0.22
Nodes (9): Data (new tables, all with row-level security), Decided by the owner, Distributor side: agreed plan (nothing built yet), Goal, Later, Risks, Start signal, Version 1, step by step (+1 more)

### Community 53 - "Online shop: how it works"
Cohesion: 0.50
Nodes (4): How customers find it, Online shop: how it works, What the customer does (no login), What the shop does

### Community 55 - "understand/index.ts"
Cohesion: 0.17
Nodes (10): ask(), cors, json(), KHATA_SCHEMA, log(), RECEIPT_SCHEMA, sarvamText(), SCHEMA (+2 more)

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

### Community 60 - "useT"
Cohesion: 0.07
Nodes (53): Icon(), Logo(), P, NeedsNet(), Ask, AskHost(), BottomBar(), tab() (+45 more)

### Community 61 - "Monetisation plan: plans, payments, revenue, sponsored items"
Cohesion: 0.20
Nodes (9): 0. Owner answers (20 Dec) that change the brief, 1. Conflicts with the code (and what I'll do), 2. Data model (migrations 0032–0036, additive, safe to re-run, RLS on all), 3. Edge functions, 4. Screens, 5. Entitlement map (as built on 20 Dec; today's limits are in docs/pricing.md), 6. Build order (app keeps working after each step), 7. Risks [judgement] (+1 more)

### Community 62 - "ItemArt.tsx"
Cohesion: 0.11
Nodes (19): AISLE, AisleArt(), Art(), artOf(), BY_CAT, CAT, DRAW, GRAIN (+11 more)

### Community 63 - "Backend notes (Supabase)"
Cohesion: 0.15
Nodes (12): Admin edge function (send `{action, ...}` with the admin's bearer token), Assumptions and risks, Backend notes (Supabase), Fast gates (0038, 21 Dec), How to apply (history: first rollout of 0014–0018), Login lockout, Money (0032–0037), New tables (all RLS on, no direct writes from the app) (+4 more)

### Community 64 - "Product"
Cohesion: 0.22
Nodes (8): Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose, Users

### Community 65 - "universe.test.ts"
Cohesion: 0.13
Nodes (14): pub, SItem, src, loadUniverse(), norm(), PackedFile, universeMatchables(), load() (+6 more)

### Community 66 - "public.bag_orders"
Cohesion: 0.32
Nodes (11): bag_order_lines_order_idx, bag_order_lines_product_idx, bag_orders_status_idx, bag_orders_store_idx, public.bag_order_lines, public.bag_orders, public.bag_products, public.cancel_bag_order() (+3 more)

### Community 67 - "DESIGN.md — Digi Udyog v3 ("Clean counter")"
Cohesion: 0.25
Nodes (7): Colour, DESIGN.md — Digi Udyog v3 ("Clean counter"), Motion, Principles (what made it pass), Screens (built), Shape & touch, Type

### Community 69 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, preview, test, universe

### Community 70 - "StorePage"
Cohesion: 0.15
Nodes (33): Stepper(), price(), stepOf(), catOf(), Buy(), StorePage(), add(), addMany() (+25 more)

### Community 71 - "Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked."
Cohesion: 0.17
Nodes (12): 23 Dec 2026: shop app round, 24 Dec 2026: all three sides redesigned again (owner), Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked., Login security (23 Nov 2026), Money (20–21 Dec 2026, owner), Offline (21 Dec 2026, owner), Pilot plans and tools (22 Dec 2026, owner), Second look at /v2 (22 Dec 2026, owner) (+4 more)

### Community 73 - "0016_login_lockout.sql"
Cohesion: 0.48
Nodes (6): login_alerts_store_idx, login_fails_code_at_idx, login_fails_dev_idx, public.login_alerts, public.login_fails, public.recent_login_alerts()

### Community 74 - "omnios"
Cohesion: 0.33
Nodes (5): build, ports, restart, services, omnios

### Community 76 - "store.tsx"
Cohesion: 0.23
Nodes (12): deviceKey(), deviceLabel(), LoginResult, storeLogin(), Ctx, due(), logUsage(), State (+4 more)

### Community 78 - "Adverts.tsx"
Cohesion: 0.16
Nodes (14): Brand, Campaign, Form(), Item, Known, List, nameOf(), Reach (+6 more)

### Community 79 - "Digi Udyog"
Cohesion: 0.33
Nodes (5): Commands (run in `app/`), Digi Udyog, Not obvious from the code, Shipping, Working style

### Community 81 - "public._flood_guard"
Cohesion: 0.20
Nodes (6): public.hear_gate(), public.sarvam_seconds(), flood_lines, flood_orders, flood_requests, public._flood_guard()

### Community 82 - "Store.tsx"
Cohesion: 0.08
Nodes (28): catalogOf(), Item, nameOf(), sized(), units, CAT, CAT_GROUPS, CAT_ORDER (+20 more)

### Community 93 - "screens/Orders.tsx"
Cohesion: 0.06
Nodes (82): notifyFx(), Lang, arrivals, check(), countPhones(), Counts, counts, L3 (+74 more)

### Community 94 - "merchant-walkthrough.md"
Cohesion: 0.14
Nodes (13): Measured, Measured, Real feedback from the owner, same day, Round 1: three ideas, pick one, Round 1: three quiet sketches, Round 2 and 3: objections and fixes, Round 2: the finish, Round 3: every screen, real tasks (+5 more)

### Community 95 - "Owner"
Cohesion: 0.33
Nodes (5): OrderBell(), Owner(), I18nProvider(), savedLang(), useOrderAlert()

### Community 96 - "Design rules: no screen may look made by AI"
Cohesion: 0.20
Nodes (10): Admin, `/v2/admin` (`app/src/screens/desk/desk.css`), Customer pages, `/s /o /b /k` (`app/src/ui2/customer.css`), Design rules: no screen may look made by AI, Do instead, First look, `/v2`, Measures every screen must pass, Never use, Shopkeeper app, `/` (`app/src/ui2/shop.css`) (+2 more)

### Community 97 - "listen"
Cohesion: 0.27
Nodes (8): say(), combineAlternatives(), listen(), commit(), finish(), startOne(), text(), start()

### Community 98 - "Merchant walkthrough — simulated, not real feedback"
Cohesion: 0.20
Nodes (10): Fixed today, Measured (facts), Measured (facts), Merchant walkthrough — simulated, not real feedback, Not done / next (ranked), Ratings (judgement) [guessing], Round 2 — after the second batch of changes (same day), Still open (+2 more)

### Community 99 - "Poochho"
Cohesion: 0.27
Nodes (9): entity(), EXAMPLES, parse(), plan(), NOW, q(), Poochho(), ask() (+1 more)

### Community 100 - "order-push/index.ts"
Cohesion: 0.36
Nodes (9): b64(), EC, Keys, keys(), read(), rest(), send(), SVC (+1 more)

### Community 101 - "hear/index.ts"
Cohesion: 0.20
Nodes (6): BUDGET_MIN, clean(), cors, free(), PER_DAY, SITES

### Community 102 - "commands.ts"
Cohesion: 0.29
Nodes (8): DROP, flat(), itemsSaid(), isDrop(), keepNum(), Rule, RULES, path()

### Community 103 - "Digi Udyog: the product in one file"
Cohesion: 0.25
Nodes (8): Digi Udyog: the product in one file, Later, Others in this field, Risks, The idea, The item list ("Universe"), The problem, Words

### Community 104 - "ui1/index.ts"
Cohesion: 0.17
Nodes (6): @fontsource/hanken-grotesk@^5.3.0, @fontsource/martel-sans@^5.3.1, @fontsource/mukta@^5.3.0, @fontsource/hanken-grotesk, @fontsource/martel-sans, @fontsource/mukta

### Community 105 - "match.ts"
Cohesion: 0.10
Nodes (37): findCustomer(), lineHit(), load(), pick(), rank(), catalogIndex(), bigrams(), buildIndex() (+29 more)

### Community 106 - "ShopMark.tsx"
Cohesion: 0.36
Nodes (5): ShopMark(), SUPABASE_KEY, SUPABASE_URL, logoUrl(), Store

### Community 107 - "Next steps (24 Dec 2026)"
Cohesion: 0.40
Nodes (5): Later, if shops ask, Next steps (24 Dec 2026), Now, Only the owner can do, Waiting for the owner

### Community 108 - "crash.ts"
Cohesion: 0.43
Nodes (5): report(), safePath(), sent, watchErrors(), worth()

### Community 110 - "unpacker"
Cohesion: 0.53
Nodes (6): aliasesOf(), unpacker(), nm(), vrow(), words(), unpackUniverse()

### Community 111 - "docs/revenue.md — how Digi Udyog earns"
Cohesion: 0.50
Nodes (4): 1. Current / planned (Phase 1), 2. Future, 3. Recommended order (proposal, 23 Dec 2026; waiting for the owner), docs/revenue.md — how Digi Udyog earns

### Community 115 - "format"
Cohesion: 0.40
Nodes (5): format(), when(), hour(), num(), qty()

### Community 116 - "KEY"
Cohesion: 0.40
Nodes (5): cached, session, toggle(), KEY(), saveHistory()

## Knowledge Gaps
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `loadShop()` connect `shop.ts` to `v2/Home.tsx`, `navigate`, `common.tsx`, `Voice.tsx`, `successFx`, `Voice`, `Stock.tsx`, `Offline plan (built 21 Dec 2026)`, `useT`, `universe.test.ts`, `Poochho`, `match.ts`?**
  _High betweenness centrality (0.107) - this node is a cross-community bridge._
- **Should `public.bills` be split into smaller, more focused modules?**
  _Cohesion score 0.05595959595959596 - nodes in this community are weakly interconnected._
- **Why does `The gaps` connect `Offline plan (built 21 Dec 2026)` to `shop.ts`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **Should `v2/Home.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.061018437225636525 - nodes in this community are weakly interconnected._
- **Should `shop.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1471861471861472 - nodes in this community are weakly interconnected._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.07660455486542443 - nodes in this community are weakly interconnected._
- **Should `cust.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14130434782608695 - nodes in this community are weakly interconnected._