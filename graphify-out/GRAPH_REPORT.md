# Graph Report - OmniOS  (2026-12-25)

## Corpus Check
- 331 files · ~398,871 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .woff2 25, (none) 5, .ico 1)

## Summary
- 3296 nodes · 10045 edges · 149 communities (110 shown, 39 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 71 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `12a30371`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public.items
- v2/Home.tsx
- shop.ts
- public.stores
- match.ts
- universe.ts
- normalize.ts
- k.js
- Hisaab.tsx
- desk/Money.tsx
- Today.tsx
- store/Home.tsx
- parse.ts
- public.usage_events
- App.tsx
- public.save_bill
- route.ts
- main.tsx
- build-universe.mjs
- m.js
- errorFx
- Adverts.tsx
- Reports.tsx
- OrderStatus.tsx
- public.messages
- adm.js
- app.js
- build-aisles.mjs
- public.orders
- mh.js
- listen
- catalog.ts
- assistant.ts
- 0041_pilot_tools.sql
- compilerOptions
- useLoad
- package.json
- common.tsx
- compilerOptions
- custText.ts
- draft.ts
- Till
- ItemSetup.tsx
- admin/index.ts
- Pricing plan
- devDependencies
- 0049_shop_tools.sql
- Bills.tsx
- Sponsored.tsx
- login/index.ts
- Poochho.tsx
- Distributor side: agreed plan (nothing built yet)
- Online shop: how it works
- README.md
- understand/index.ts
- ui.tsx
- Ask-anything assistant ("Poochho") — plan
- Offline plan (built 21 Dec 2026)
- Digi Udyog
- 0036_sponsored.sql
- Monetisation plan: plans, payments, revenue, sponsored items
- ItemArt.tsx
- Backend notes (Supabase)
- Product
- adm3.js
- Adverts.tsx
- DESIGN.md — Digi Udyog v3 ("Clean counter")
- scripts
- StorePage
- Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked.
- public._flood_guard
- omnios
- a.js
- vite.config.ts
- ch.js
- Digi Udyog
- sw.js
- store/Search.tsx
- cust.ts
- tsconfig.json
- vercel.json
- V2-CLASSES.md
- crash.ts
- `/v2` rebuilt from zero (22 Dec 2026)
- screens/Orders.tsx
- Design rules: no screen may look made by AI
- Store.tsx
- Merchant walkthrough — simulated, not real feedback
- Second look at `/v2`: three rounds (21–22 Dec 2026)
- order-push/index.ts
- hear/index.ts
- 0016_login_lockout.sql
- Digi Udyog: the product in one file
- ui1/index.ts
- twice.ts
- Poochho.tsx
- Next steps (24 Dec 2026)
- cu.js
- matchName
- ui2/index.ts
- docs/revenue.md — how Digi Udyog earns
- Ctx
- useBrief
- Tool
- PhonePe Business: layout facts (gathered 25 Dec 2026)
- adm2.js
- aisleOf.ts
- vitest
- base.js
- pack.mjs
- _this
- App
- record
- icons.js
- eslint.config.js
- store.tsx
- core.tsx
- supabase.ts
- Extras.tsx
- ic.js
- pictures/README.md
- tri/README.md
- i.js
- fold
- Receipt
- lazyUniverse
- correction.ts
- soldBefore.test.ts
- nameOf
- Clip
- packs.test.ts
- Ctx

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 170 edges
2. `Tap()` - 127 edges
3. `navigate()` - 113 edges
4. `useT()` - 104 edges
5. `public.stores` - 99 edges
6. `rupees()` - 92 edges
7. `call()` - 89 edges
8. `public.items` - 88 edges
9. `errorFx()` - 84 edges
10. `successFx()` - 83 edges

## Surprising Connections (you probably didn't know these)
- `The gaps` --references--> `loadShop()`  [INFERRED]
  docs/offline-plan.md → app/src/lib/shop.ts
- `ask()` --indirect_call--> `KEY()`  [INFERRED]
  supabase/functions/understand/index.ts → app/src/voice/flavour.ts
- `undo()` --indirect_call--> `old()`  [INFERRED]
  docs/design-source/merchant-home/tri/k.js → app/src/screens/desk/parts.tsx
- `toggle()` --indirect_call--> `KEY()`  [INFERRED]
  app/src/screens/Admin.tsx → app/src/voice/flavour.ts
- `session` --indirect_call--> `KEY()`  [INFERRED]
  app/src/lib/supabase.ts → app/src/voice/flavour.ts

## Import Cycles
- None detected.

## Communities (149 total, 39 thin omitted)

### Community 0 - "public.items"
Cohesion: 0.06
Nodes (71): public.bill_customer(), public.day_summary(), public.set_stock(), customers_name, public.add_stock(), public.bill_lines, public.bills, public._customer() (+63 more)

### Community 1 - "v2/Home.tsx"
Cohesion: 0.07
Nodes (64): Owner(), NetNote(), rangeInstants(), ShopMark(), BottomBar(), tab(), Tap(), rupees() (+56 more)

### Community 2 - "shop.ts"
Cohesion: 0.15
Nodes (22): cached, refresh(), chooseFlavour(), counts(), famCache, familyMembers(), FlavourChoice, FlavourHistory (+14 more)

### Community 3 - "public.stores"
Cohesion: 0.08
Nodes (53): public.stores, payments_campaign_idx, payments_paid_on_idx, payments_store_idx, public.app_settings, public.audit_log, public.discounts, public.next_receipt_no() (+45 more)

### Community 4 - "match.ts"
Cohesion: 0.12
Nodes (24): spokenAliases(), catalogIndex(), bigrams(), buildIndex(), Candidate, counts, dice(), Entry (+16 more)

### Community 5 - "universe.ts"
Cohesion: 0.07
Nodes (48): pub, SItem, src, add(), aliasesOf(), autoHi(), build(), buildRow() (+40 more)

### Community 6 - "normalize.ts"
Cohesion: 0.08
Nodes (36): BRAND_RE, BRANDS, CASE_WORDS, CaseWord, correct(), dec(), DV_C, DV_M (+28 more)

### Community 7 - "k.js"
Cohesion: 0.08
Nodes (17): BILL, DUE, im(), kul(), L(), LOW, LOW9, NEW (+9 more)

### Community 8 - "Hisaab.tsx"
Cohesion: 0.10
Nodes (31): back(), Period, PeriodBar(), PeriodKey, periodOf(), historyFrom(), Bar, bucketize() (+23 more)

### Community 9 - "desk/Money.tsx"
Cohesion: 0.05
Nodes (73): Billing, CYCLE, Discounts(), Due, LIMITS, OPEN_LIMIT, PAID_PLANS, PaidRow (+65 more)

### Community 10 - "Today.tsx"
Cohesion: 0.12
Nodes (30): Chart(), active(), add(), before(), daily(), M, MEASURES, n() (+22 more)

### Community 11 - "store/Home.tsx"
Cohesion: 0.12
Nodes (28): hourText(), stripName(), tileName(), logoUrl(), HomeBody(), pics(), HomeHead(), HoursLine() (+20 more)

### Community 12 - "parse.ts"
Cohesion: 0.06
Nodes (58): FILLER, isCase(), PayWord, SEPARATORS, unitOf(), isNumberWord(), ADDRESS, baseAmt() (+50 more)

### Community 13 - "public.usage_events"
Cohesion: 0.05
Nodes (60): public.admin_analytics2(), public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.usage_events, public.device_ping(), public.device_revoke() (+52 more)

### Community 14 - "App.tsx"
Cohesion: 0.10
Nodes (38): AllReceipts, AskedList, Aur, Bags, BillDetail, Bills, Damage, DeadStock (+30 more)

### Community 15 - "public.save_bill"
Cohesion: 0.14
Nodes (11): public.open_flags(), public.pay_udhaar(), public.resolve_flag(), public.save_bill(), public.sync_flags, sync_flags_open_idx, udhaar_store_client_key_uq, public.open_flags() (+3 more)

### Community 16 - "route.ts"
Cohesion: 0.15
Nodes (15): live(), viaSarvam(), pickBest(), acceptSarvam(), bestReading(), names(), recent(), rulesSure() (+7 more)

### Community 17 - "main.tsx"
Cohesion: 0.18
Nodes (10): applyTheme(), get(), setTheme(), Theme, theme(), UNDO_MS, DESK, V4 (+2 more)

### Community 18 - "build-universe.mjs"
Cohesion: 0.09
Nodes (20): aliasEnc(), body, CH(), dedupe(), dedupeV(), ens, hash, here (+12 more)

### Community 19 - "m.js"
Cohesion: 0.12
Nodes (23): AL, cats(), CK(), CT, EX, G, Ghi, head() (+15 more)

### Community 20 - "errorFx"
Cohesion: 0.05
Nodes (92): Chips(), SortBy(), toast(), buzz(), errorFx(), successFx(), tone(), makeLogo() (+84 more)

### Community 21 - "Adverts.tsx"
Cohesion: 0.05
Nodes (80): num(), waLink(), At, Find(), NAV, Health, HEALTH, healthOf() (+72 more)

### Community 22 - "Reports.tsx"
Cohesion: 0.07
Nodes (46): csvCell(), fullTime(), saveFile(), Browse, csv(), label(), RowDrawer(), ShopRef (+38 more)

### Community 23 - "OrderStatus.tsx"
Cohesion: 0.13
Nodes (35): BillCard(), itemName(), L3, withVariant(), BACK, Bar(), CxBrand(), CxError() (+27 more)

### Community 24 - "public.messages"
Cohesion: 0.09
Nodes (20): public._lines_key(), public._rev_stmt(), public.shop_pulse(), public.shop_rev, public._touch(), public._twin(), public._twin_receipt(), public._twin_stock() (+12 more)

### Community 25 - "adm.js"
Cohesion: 0.10
Nodes (20): CO, D, feed, FN, HB, hl(), HR, k() (+12 more)

### Community 26 - "app.js"
Cohesion: 0.09
Nodes (34): B(), b1, b2, base(), chips, day(), day0(), dn (+26 more)

### Community 27 - "build-aisles.mjs"
Cohesion: 0.16
Nodes (14): AISLE, aisle(), all, by, FLAVOUR, guess(), has, { items } (+6 more)

### Community 28 - "public.orders"
Cohesion: 0.06
Nodes (40): public.customer_edit_order(), public.order_line_available(), public.request_item(), bill_lines_bill_id_idx, bill_lines_item_id_idx, bills_customer_id_idx, bills_order_id_idx, item_aliases_item_id_idx (+32 more)

### Community 29 - "mh.js"
Cohesion: 0.15
Nodes (16): cats(), CT, G, Ghi, HK, home(), L1, L2() (+8 more)

### Community 30 - "listen"
Cohesion: 0.11
Nodes (20): say(), addSegment(), combineAlternatives(), key(), listen(), all(), commit(), finish() (+12 more)

### Community 31 - "catalog.ts"
Cohesion: 0.15
Nodes (22): alike(), byName(), I, packsOf(), perWhole(), sizeNum(), buildFind(), Doc (+14 more)

### Community 32 - "assistant.ts"
Cohesion: 0.09
Nodes (30): addDays(), entity(), EXAMPLES, HI, hi(), Intent, iso(), lastDays() (+22 more)

### Community 33 - "0041_pilot_tools.sql"
Cohesion: 0.06
Nodes (47): public.pay_supplier(), supplier_entries_supplier_id_idx, public.ask_supplier_due(), asked_items_item_idx, asked_items_store_idx, damage_items_item_idx, damage_items_store_idx, damage_items_supplier_idx (+39 more)

### Community 34 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 35 - "useLoad"
Cohesion: 0.05
Nodes (74): A2, An, Analytics(), Daily(), DAYS, Deep(), Heat(), hr() (+66 more)

### Community 36 - "package.json"
Cohesion: 0.13
Nodes (20): dependencies, @fontsource/anek-devanagari@^5.3.1, @fontsource/hanken-grotesk@^5.3.0, @fontsource/ibm-plex-sans-devanagari@^5.3.1, @fontsource-variable/figtree@^5.3.1, preact@^11.3.0, qrcode@^1.5.4, @supabase/postgrest-js@^2.119.2 (+12 more)

### Community 37 - "common.tsx"
Cohesion: 0.08
Nodes (53): NumberSheet(), PlusNote(), rsPaise(), usePlusPrice(), askText(), Say, useL(), Caught (+45 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 39 - "custText.ts"
Cohesion: 0.08
Nodes (27): BILL_T, BillData, BillLine, CAT, units, changedPrices(), Seen, at() (+19 more)

### Community 40 - "draft.ts"
Cohesion: 0.04
Nodes (103): billMessage(), HomeBtn(), nameHit(), useT(), canUndo(), goBack(), hear(), hearOn() (+95 more)

### Community 42 - "ItemSetup.tsx"
Cohesion: 0.16
Nodes (14): fromHash(), Shell(), go(), open(), Places(), AISLES, Have, ItemSetup() (+6 more)

### Community 43 - "admin/index.ts"
Cohesion: 0.15
Nodes (8): BAG_STATUS, BROWSE, cors, db, fail(), json(), rpc(), toCsv()

### Community 44 - "Pricing plan"
Cohesion: 0.11
Nodes (19): 10.1 What is real today (checked in the code), 10.2 The weakest points (advisor view), 10.3 Rules proposed (to confirm), 10.4 Owner answers (16 Dec), 10. Subscription details: plan for when payments switch on (16 Dec 2026) — NOT BUILT, 1. What each shop costs us (so price never loses money), 2. Plans we tested, 3. Three very different merchants (simulated reactions) (+11 more)

### Community 45 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint@^10.17.0, @types/qrcode@^1.5.5, @types/react@^19.1.2, @types/react-dom@^19.1.2, typescript@~6.0.0, vite@^8.4.5, vitest@^5.1.2 (+6 more)

### Community 47 - "0049_shop_tools.sql"
Cohesion: 0.06
Nodes (28): public.add_customer(), public.briefing(), public._customer(), public.order_action(), public.public_balance(), public.request_bags(), public.set_bill_lang(), public.set_store_slug() (+20 more)

### Community 48 - "Bills.tsx"
Cohesion: 0.08
Nodes (41): LoadError(), NotFound(), Lang, useNewOrders(), fetchBoot(), fetchedAt, k(), mem (+33 more)

### Community 49 - "Sponsored.tsx"
Cohesion: 0.12
Nodes (16): Sponsored, Brand, Campaign, CampaignForm(), save(), Item, List, nameOf() (+8 more)

### Community 50 - "login/index.ts"
Cohesion: 0.31
Nodes (14): cors, deviceHash(), insert(), json(), legacyPassword(), login(), rest(), sessionIdOf() (+6 more)

### Community 51 - "Poochho.tsx"
Cohesion: 0.16
Nodes (18): plan(), attach(), loadShop(), ShopMap, speechSupported(), Answer, format(), hour() (+10 more)

### Community 52 - "Distributor side: agreed plan (nothing built yet)"
Cohesion: 0.22
Nodes (9): Data (new tables, all with row-level security), Decided by the owner, Distributor side: agreed plan (nothing built yet), Goal, Later, Risks, Start signal, Version 1, step by step (+1 more)

### Community 53 - "Online shop: how it works"
Cohesion: 0.25
Nodes (8): How customers find it, Online shop: how it works, Order of work, Plan: the full order, step by step (25 Dec 2026, waiting for the owner), The flow we want, What the customer does (no login), What the shop does, Where an order can go wrong today

### Community 55 - "understand/index.ts"
Cohesion: 0.17
Nodes (10): ask(), cors, json(), KHATA_SCHEMA, log(), RECEIPT_SCHEMA, sarvamText(), SCHEMA (+2 more)

### Community 56 - "ui.tsx"
Cohesion: 0.04
Nodes (64): Banner(), Done(), Logo(), P, Ask, AskHost(), askPick(), EmptyText() (+56 more)

### Community 57 - "Ask-anything assistant ("Poochho") — plan"
Cohesion: 0.29
Nodes (6): Ask-anything assistant ("Poochho") — plan, Build order, How it works, Phase 2 (actions, later), Question types (first set), Safety

### Community 58 - "Offline plan (built 21 Dec 2026)"
Cohesion: 0.22
Nodes (8): Build (5 steps), Checks (done = all pass), Not in this plan, Offline plan (built 21 Dec 2026), Result (21 Dec, all checks pass), Risks, The gaps, What already works (checked in code)

### Community 59 - "Digi Udyog"
Cohesion: 0.33
Nodes (6): Digi Udyog, For developers, How it is built, Run with Docker, What works today, Where things are

### Community 60 - "0036_sponsored.sql"
Cohesion: 0.19
Nodes (18): public.my_sponsored(), public.sponsor_brands, public.sponsor_campaign_items, public.sponsor_campaigns, public.sponsor_event(), public.sponsor_events, public.sponsor_store_optouts, public._sponsored() (+10 more)

### Community 61 - "Monetisation plan: plans, payments, revenue, sponsored items"
Cohesion: 0.20
Nodes (9): 0. Owner answers (20 Dec) that change the brief, 1. Conflicts with the code (and what I'll do), 2. Data model (migrations 0032–0036, additive, safe to re-run, RLS on all), 3. Edge functions, 4. Screens, 5. Entitlement map (as built on 20 Dec; today's limits are in docs/pricing.md), 6. Build order (app keeps working after each step), 7. Risks [judgement] (+1 more)

### Community 62 - "ItemArt.tsx"
Cohesion: 0.13
Nodes (19): other(), AISLE, AisleArt(), Art(), artOf(), BY_CAT, CAT, DRAW (+11 more)

### Community 63 - "Backend notes (Supabase)"
Cohesion: 0.14
Nodes (13): Added on 24 Dec 2026 (0048–0053), Admin edge function (send `{action, ...}` with the admin's bearer token), Assumptions and risks, Backend notes (Supabase), Fast gates (0038, 21 Dec), How to apply (history: first rollout of 0014–0018), Login lockout, Money (0032–0037) (+5 more)

### Community 64 - "Product"
Cohesion: 0.22
Nodes (8): Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose, Users

### Community 65 - "adm3.js"
Cohesion: 0.13
Nodes (14): IN, kk(), MM, OR, phs, RD, S10, S11 (+6 more)

### Community 66 - "Adverts.tsx"
Cohesion: 0.14
Nodes (19): Act, Adverts(), to(), Brand, Campaign, Form(), save(), Item (+11 more)

### Community 67 - "DESIGN.md — Digi Udyog v3 ("Clean counter")"
Cohesion: 0.29
Nodes (7): Colour, DESIGN.md — Digi Udyog v3 ("Clean counter"), Motion, Principles (what made it pass), Screens (built), Shape & touch, Type

### Community 69 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, preview, test, universe

### Community 70 - "StorePage"
Cohesion: 0.14
Nodes (20): addSearch(), itemsOf(), FirstWords(), Finder(), StorePage(), add(), addMany(), back() (+12 more)

### Community 71 - "Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked."
Cohesion: 0.13
Nodes (15): 23 Dec 2026: shop app round, 24 Dec 2026: all three sides redesigned again (owner), 24 Dec 2026, evening (owner), 24 Dec 2026, later the same day (owner), 25 Dec 2026, evening (owner), Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked., Login security (23 Nov 2026), Money (20–21 Dec 2026, owner) (+7 more)

### Community 73 - "public._flood_guard"
Cohesion: 0.20
Nodes (7): public.request_status(), public.hear_gate(), public.sarvam_seconds(), flood_lines, flood_orders, flood_requests, public._flood_guard()

### Community 74 - "omnios"
Cohesion: 0.33
Nodes (5): build, ports, restart, services, omnios

### Community 76 - "a.js"
Cohesion: 0.15
Nodes (15): A, dock(), go(), home(), I(), ib(), key(), ln() (+7 more)

### Community 78 - "ch.js"
Cohesion: 0.18
Nodes (9): best, cts(), g1, g2, g3, H, im(), inb (+1 more)

### Community 79 - "Digi Udyog"
Cohesion: 0.29
Nodes (6): Commands (run in `app/`), Digi Udyog, Not obvious from the code, Saving usage (owner's priority), Shipping, Working style

### Community 81 - "store/Search.tsx"
Cohesion: 0.19
Nodes (25): brandsIn(), splitSize(), hit(), price(), readSearches(), saveSearches(), catOf(), Basket() (+17 more)

### Community 82 - "cust.ts"
Cohesion: 0.13
Nodes (31): LANGS, addMine(), airy(), cartKey(), CAT, get(), getJson(), itemsWord() (+23 more)

### Community 93 - "crash.ts"
Cohesion: 0.43
Nodes (5): report(), safePath(), sent, watchErrors(), worth()

### Community 94 - "`/v2` rebuilt from zero (22 Dec 2026)"
Cohesion: 0.29
Nodes (7): Measured, Real feedback from the owner, same day, Round 1: three quiet sketches, Round 2 and 3: objections and fixes, Scores [guessing], Second round of real feedback from the owner (22 Dec 2026), `/v2` rebuilt from zero (22 Dec 2026)

### Community 95 - "screens/Orders.tsx"
Cohesion: 0.06
Nodes (83): OrderBell(), notifyFx(), ring(), Alert, arrivals, check(), countPhones(), Counts (+75 more)

### Community 96 - "Design rules: no screen may look made by AI"
Cohesion: 0.20
Nodes (10): Admin, `/v2/admin` (`app/src/screens/desk/desk.css`), Customer pages, `/s /o /b /k` (`app/src/ui2/customer.css`), Design rules: no screen may look made by AI, Do instead, First look, `/v2`, Measures every screen must pass, Never use, Shopkeeper app, `/` (`app/src/ui2/shop.css`) (+2 more)

### Community 97 - "Store.tsx"
Cohesion: 0.13
Nodes (21): Stepper(), Tab, Cart, catalogOf(), Item, nameOf(), stepOf(), units (+13 more)

### Community 98 - "Merchant walkthrough — simulated, not real feedback"
Cohesion: 0.20
Nodes (10): Fixed today, Measured (facts), Measured (facts), Merchant walkthrough — simulated, not real feedback, Not done / next (ranked), Ratings (judgement) [guessing], Round 2 — after the second batch of changes (same day), Still open (+2 more)

### Community 99 - "Second look at `/v2`: three rounds (21–22 Dec 2026)"
Cohesion: 0.33
Nodes (6): Measured, Round 1: three ideas, pick one, Round 2: the finish, Round 3: every screen, real tasks, Scores [guessing], Second look at `/v2`: three rounds (21–22 Dec 2026)

### Community 100 - "order-push/index.ts"
Cohesion: 0.36
Nodes (9): b64(), EC, Keys, keys(), read(), rest(), send(), SVC (+1 more)

### Community 101 - "hear/index.ts"
Cohesion: 0.20
Nodes (6): BUDGET_MIN, clean(), cors, free(), PER_DAY, SITES

### Community 102 - "0016_login_lockout.sql"
Cohesion: 0.48
Nodes (6): login_alerts_store_idx, login_fails_code_at_idx, login_fails_dev_idx, public.login_alerts, public.login_fails, public.recent_login_alerts()

### Community 103 - "Digi Udyog: the product in one file"
Cohesion: 0.25
Nodes (8): Digi Udyog: the product in one file, Later, Others in this field, Risks, The idea, The item list ("Universe"), The problem, Words

### Community 104 - "ui1/index.ts"
Cohesion: 0.22
Nodes (3): @fontsource/martel-sans@^5.3.1, @fontsource/hanken-grotesk, @fontsource/martel-sans

### Community 105 - "twice.ts"
Cohesion: 0.29
Nodes (7): rpc, agoWord(), Err, Kind, Twin, twinOf(), twinText()

### Community 106 - "Poochho.tsx"
Cohesion: 0.08
Nodes (52): Icon(), TopBar(), downs, offerFor(), PlanInfo, refreshPlan(), subs, trialLeft() (+44 more)

### Community 107 - "Next steps (24 Dec 2026)"
Cohesion: 0.33
Nodes (6): In work (24 Dec, evening): start here in a new chat, Later, if shops ask, Next steps (24 Dec 2026), Now, Only the owner can do, Waiting for the owner

### Community 108 - "cu.js"
Cohesion: 0.25
Nodes (3): add(), cd(), S

### Community 109 - "matchName"
Cohesion: 0.18
Nodes (15): AiOut, askAi(), asked, likelyNames(), isSure(), extendsOnly(), line(), lineOf() (+7 more)

### Community 111 - "docs/revenue.md — how Digi Udyog earns"
Cohesion: 0.50
Nodes (4): 1. Current / planned (Phase 1), 2. Future, 3. Recommended order (proposal, 23 Dec 2026; waiting for the owner), docs/revenue.md — how Digi Udyog earns

### Community 115 - "PhonePe Business: layout facts (gathered 25 Dec 2026)"
Cohesion: 0.18
Nodes (10): 1. Home, top to bottom (only the LEFT half of one Home shot is visible), 2. Bottom navigation (exact labels), 3. Pages, 4. Visual system, 5. Merchant reviews on layout/use, Common to the apps [inf], Google Pay for Business (G = https://apps.apple.com/in/app/google-pay-for-business/id6475613159), Paytm for Business (B = https://apps.apple.com/in/app/paytm-for-business/id1351301966) (+2 more)

### Community 116 - "adm2.js"
Cohesion: 0.29
Nodes (5): DUE, MH, S5, S6, S8

### Community 117 - "aisleOf.ts"
Cohesion: 0.39
Nodes (4): aisleOf(), read(), NAMES, WORDS

### Community 119 - "vitest"
Cohesion: 0.19
Nodes (12): L(), P(), fullShop(), TestShop, NOISE, lines(), read(), CASES (+4 more)

### Community 121 - "pack.mjs"
Cohesion: 0.10
Nodes (13): t(), {chromium}, css(), here, out, S, shot(), T (+5 more)

### Community 126 - "App"
Cohesion: 0.13
Nodes (13): Admin, App(), BalancePage, BillPage, Desk, OrderPage, StorePage, I18nProvider() (+5 more)

### Community 127 - "record"
Cohesion: 0.36
Nodes (6): record(), gated(), go(), hold(), length(), release()

### Community 129 - "eslint.config.js"
Cohesion: 0.18
Nodes (10): @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.8, globals@^17.15.0, typescript-eslint@^8.76.0, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 130 - "store.tsx"
Cohesion: 0.20
Nodes (13): deviceKey(), deviceLabel(), LoginResult, storeLogin(), Ctx, due(), logUsage(), State (+5 more)

### Community 131 - "core.tsx"
Cohesion: 0.08
Nodes (34): Admin(), toggle(), AdminLogin(), adb, Shop, signOut(), useAdmin(), Dashboard() (+26 more)

### Community 132 - "supabase.ts"
Cohesion: 0.12
Nodes (19): SUPABASE_KEY, SUPABASE_URL, authed(), AuthEvent, bucket(), current(), db, FnResult (+11 more)

### Community 134 - "Extras.tsx"
Cohesion: 0.17
Nodes (11): Key, BagOrder, BagProduct, Bags(), load(), loadOrders(), nm(), plain() (+3 more)

### Community 140 - "fold"
Cohesion: 0.23
Nodes (10): namesOfRow(), pairs(), universeFinder(), alike(), wordsIn(), lineHit(), load(), pick() (+2 more)

### Community 141 - "Receipt"
Cohesion: 0.24
Nodes (8): amt(), ItemPicker(), Receipt(), addLine(), onFile(), read(), shrink(), toLine()

### Community 142 - "lazyUniverse"
Cohesion: 0.31
Nodes (4): Finder, lazyUniverse(), addRows(), sliced()

### Community 143 - "correction.ts"
Cohesion: 0.39
Nodes (7): correctionRest(), isConfirm(), NEG, removeRest(), SKIP, words(), YES

### Community 145 - "nameOf"
Cohesion: 0.40
Nodes (5): align(), items, nameOf(), unitize(), use()

## Knowledge Gaps
- **39 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `loadShop()` connect `Poochho.tsx` to `v2/Home.tsx`, `shop.ts`, `match.ts`, `universe.ts`, `errorFx`, `common.tsx`, `draft.ts`, `Bills.tsx`, `ui.tsx`, `Offline plan (built 21 Dec 2026)`, `Store.tsx`, `Poochho.tsx`, `fold`, `Receipt`, `lazyUniverse`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `public.items` be split into smaller, more focused modules?**
  _Cohesion score 0.05767543859649123 - nodes in this community are weakly interconnected._
- **Why does `The gaps` connect `Offline plan (built 21 Dec 2026)` to `Poochho.tsx`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `v2/Home.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06886338393187708 - nodes in this community are weakly interconnected._
- **Should `shop.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14666666666666667 - nodes in this community are weakly interconnected._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.07645875251509054 - nodes in this community are weakly interconnected._
- **Should `match.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11904761904761904 - nodes in this community are weakly interconnected._