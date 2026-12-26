# Graph Report - OmniOS  (2026-12-26)

## Corpus Check
- 340 files · ~337,575 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 17 file(s) not represented in the graph (top: .woff2 8, (none) 5, .webmanifest 2)

## Summary
- 3333 nodes · 10651 edges · 130 communities (97 shown, 33 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 76 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9c1954a6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public.items
- useT
- ref_node_fs
- public.stores
- Voice.tsx
- universe.ts
- cust.ts
- ui2/Home.tsx
- shop.ts
- desk/Money.tsx
- Today.tsx
- 0053_five_phones.sql
- parse.ts
- public.usage_events
- Ctx
- Visits.tsx
- ItemSetup.tsx
- main.tsx
- build-universe.mjs
- Pilot PRO feature ideas (26 Dec 2026)
- errorFx
- Reports.tsx
- Adverts.tsx
- OrderStatus.tsx
- 0065_net_limits.sql
- splitSize
- twice.ts
- build-aisles.mjs
- public.orders
- Barcode billing: plan (26 Dec 2026)
- addSegment
- StorePage
- assistant.ts
- 0041_pilot_tools.sql
- compilerOptions
- call
- package.json
- useL
- compilerOptions
- ai.ts
- Till
- Shops.tsx
- admin/index.ts
- Pricing plan
- devDependencies
- 0049_shop_tools.sql
- offlineQueue.ts
- eslint.config.js
- login/index.ts
- Store.tsx
- Distributor side: agreed plan (nothing built yet)
- Online shop: how it works
- README.md
- understand/index.ts
- match.ts
- Ask-anything assistant ("Poochho") — plan
- Offline plan (built 21 Dec 2026)
- Digi Udyog
- 0036_sponsored.sql
- Monetisation plan: plans, payments, revenue, sponsored items
- ItemArt.tsx
- Backend notes (Supabase)
- Product
- ui2/Plans.tsx
- DESIGN.md — Digi Udyog v3 ("Clean counter")
- scripts
- useBrief
- Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked.
- public.orders
- omnios
- understand
- Rider.tsx
- supabase.ts
- Digi Udyog
- sw.js
- 0066_visits.sql
- store/Home.tsx
- tsconfig.json
- vercel.json
- V2-CLASSES.md
- Desk.tsx
- `/v2` rebuilt from zero (22 Dec 2026)
- screens/Orders.tsx
- Design rules: no screen may look made by AI
- ui1/index.ts
- Merchant walkthrough — simulated, not real feedback
- Second look at `/v2`: three rounds (21–22 Dec 2026)
- order-push/index.ts
- Maal.tsx
- Settings.tsx
- Digi Udyog: the product in one file
- normalize.ts
- crash.ts
- Next steps (25 Dec 2026)
- vite.config.ts
- Rec
- Icon
- docs/revenue.md — how Digi Udyog earns
- Ctx
- ui2/index.ts
- App.tsx
- Grab
- homeLogic.ts
- KEY
- prefs.ts
- draft.ts
- record
- Tool
- Poochho.tsx
- OwnerApp.tsx

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 167 edges
2. `public.stores` - 127 edges
3. `Tap()` - 124 edges
4. `navigate()` - 108 edges
5. `useT()` - 106 edges
6. `public.items` - 99 edges
7. `errorFx()` - 98 edges
8. `successFx()` - 95 edges
9. `rupees()` - 89 edges
10. `call()` - 89 edges

## Surprising Connections (you probably didn't know these)
- `The gaps` --references--> `loadShop()`  [INFERRED]
  docs/offline-plan.md → app/src/lib/shop.ts
- `ask()` --indirect_call--> `KEY()`  [INFERRED]
  supabase/functions/understand/index.ts → app/src/voice/flavour.ts
- `useDelivery()` --indirect_call--> `staff()`  [INFERRED]
  app/src/lib/delivery.ts → supabase/functions/login/index.ts
- `useTheme()` --indirect_call--> `KEY()`  [INFERRED]
  app/src/screens/desk/Desk.tsx → app/src/voice/flavour.ts
- `Activity()` --indirect_call--> `csvCell()`  [INFERRED]
  app/src/screens/desk/Reports.tsx → app/src/screens/admin/core.tsx

## Import Cycles
- 2-file cycle: `app/src/lib/basics.ts -> app/src/lib/i18n.tsx -> app/src/lib/basics.ts`

## Communities (130 total, 33 thin omitted)

### Community 0 - "public.items"
Cohesion: 0.04
Nodes (88): public.add_customer(), public.bill_customer(), public._customer(), public.day_summary(), public.public_balance(), public.set_bill_lang(), customers_name, public.add_stock() (+80 more)

### Community 1 - "useT"
Cohesion: 0.06
Nodes (56): itemName(), back(), Period, PeriodBar(), PeriodKey, periodOf(), LoadError(), NotFound() (+48 more)

### Community 2 - "ref_node_fs"
Cohesion: 0.20
Nodes (5): canScan(), CodeList, codeWatcher(), packCode(), PACKS

### Community 3 - "public.stores"
Cohesion: 0.06
Nodes (59): public.stores, payments_campaign_idx, payments_paid_on_idx, payments_store_idx, public.app_settings, public.audit_log, public.discounts, public.next_receipt_no() (+51 more)

### Community 4 - "Voice.tsx"
Cohesion: 0.07
Nodes (40): billMessage(), MicProps, loadCodes(), shopNow(), ListenError, billText(), caseAsk(), fmtQty() (+32 more)

### Community 5 - "universe.ts"
Cohesion: 0.06
Nodes (49): pub, SItem, src, add(), aliasesOf(), autoHi(), build(), buildRow() (+41 more)

### Community 6 - "cust.ts"
Cohesion: 0.09
Nodes (39): LANGS, Stepper(), airy(), cartKey(), CAT, catalogOf(), get(), getJson() (+31 more)

### Community 7 - "ui2/Home.tsx"
Cohesion: 0.06
Nodes (58): rangeInstants(), All, KEEP, Mark, markedAt(), read(), setMark(), useOrderCounts() (+50 more)

### Community 8 - "shop.ts"
Cohesion: 0.10
Nodes (35): attach(), Boot, bootAt(), BootRaw, fetchBoot(), loadShop(), num(), own (+27 more)

### Community 9 - "desk/Money.tsx"
Cohesion: 0.04
Nodes (86): dd(), Billing, CYCLE, Discounts(), Due, LIMITS, OPEN_LIMIT, PAID_PLANS (+78 more)

### Community 10 - "Today.tsx"
Cohesion: 0.07
Nodes (51): Shop, waLink(), Chart(), Health, HEALTH, healthOf(), active(), add() (+43 more)

### Community 11 - "0053_five_phones.sql"
Cohesion: 0.10
Nodes (20): public._lines_key(), public._rev_stmt(), public.shop_rev, public._touch(), public._twin(), public._twin_receipt(), public._twin_stock(), rev_customers (+12 more)

### Community 12 - "parse.ts"
Cohesion: 0.05
Nodes (61): matchName(), unitOf(), isNumberWord(), ADDRESS, baseAmt(), cleanName(), CUSTOMER_TAIL, dimOf() (+53 more)

### Community 13 - "public.usage_events"
Cohesion: 0.05
Nodes (64): public.admin_analytics2(), public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.usage_events, public.device_ping(), public.device_revoke() (+56 more)

### Community 15 - "Visits.tsx"
Cohesion: 0.09
Nodes (39): followUps(), HOW, KIND, MOOD, PART, PAY, rank(), Said (+31 more)

### Community 16 - "ItemSetup.tsx"
Cohesion: 0.12
Nodes (19): withVariant(), nameHit(), norm(), AISLES, Have, money(), New, Picker() (+11 more)

### Community 17 - "main.tsx"
Cohesion: 0.15
Nodes (7): Safe, savedLang(), I18nProvider(), DESK, ADMIN, iosOld, start()

### Community 18 - "build-universe.mjs"
Cohesion: 0.07
Nodes (31): aliasEnc(), align(), body, byId, CH(), codeBody, codeHash, codes (+23 more)

### Community 19 - "Pilot PRO feature ideas (26 Dec 2026)"
Cohesion: 0.11
Nodes (17): Ask each shop (no app, no pitch), Counter helper (the strongest signal), Evidence, Fear and paperwork, Launch: parcel point (42) and local demand (41), Loan sales record (39), More sales, new kinds, Needs many shops or a partner (after the pilot) (+9 more)

### Community 20 - "errorFx"
Cohesion: 0.07
Nodes (78): toast(), rupees(), buzz(), errorFx(), successFx(), tone(), billTotal(), enqueuePay() (+70 more)

### Community 21 - "Reports.tsx"
Cohesion: 0.06
Nodes (77): num(), Adverts(), Results(), ItemSetup(), Codes(), Collect(), Income(), amt() (+69 more)

### Community 22 - "Adverts.tsx"
Cohesion: 0.10
Nodes (26): csvCell(), saveFile(), csv(), csv(), csv(), csv(), Brand, Campaign (+18 more)

### Community 23 - "OrderStatus.tsx"
Cohesion: 0.10
Nodes (47): BILL_T, BillCard(), BillData, BillLine, CAT, L3, units, BACK (+39 more)

### Community 24 - "0065_net_limits.sql"
Cohesion: 0.10
Nodes (20): login_alerts_store_idx, login_fails_code_at_idx, login_fails_dev_idx, public.login_alerts, public.login_fails, public.recent_login_alerts(), public.my_usual(), public._opens_day() (+12 more)

### Community 25 - "splitSize"
Cohesion: 0.14
Nodes (26): alike(), brandsIn(), byName(), I, packsOf(), perWhole(), sizeNum(), splitSize() (+18 more)

### Community 26 - "twice.ts"
Cohesion: 0.29
Nodes (7): rpc, agoWord(), Err, Kind, Twin, twinOf(), twinText()

### Community 27 - "build-aisles.mjs"
Cohesion: 0.13
Nodes (18): AISLE, aisle(), all, by, FLAVOUR, guess(), has, { items } (+10 more)

### Community 28 - "public.orders"
Cohesion: 0.05
Nodes (47): public.customer_edit_order(), public.order_action(), public.order_line_available(), public.request_item(), public.request_status(), public.set_stock(), public.set_store_slug(), public.stock_check() (+39 more)

### Community 29 - "Barcode billing: plan (26 Dec 2026)"
Cohesion: 0.29
Nodes (7): Barcode billing: plan (26 Dec 2026), Decided by the owner (26 Dec 2026), How it works, MRP rules, Order of work, Weakest points first, What the shopkeeper sees

### Community 30 - "addSegment"
Cohesion: 0.16
Nodes (11): addSegment(), combineAlternatives(), key(), all(), commit(), finish(), startOne(), text() (+3 more)

### Community 31 - "StorePage"
Cohesion: 0.11
Nodes (31): addMine(), addSearch(), addShop(), put(), readCart(), readSearches(), saveCart(), saveSearches() (+23 more)

### Community 32 - "assistant.ts"
Cohesion: 0.13
Nodes (21): addDays(), entity(), EXAMPLES, HI, hi(), Intent, iso(), lastDays() (+13 more)

### Community 33 - "0041_pilot_tools.sql"
Cohesion: 0.07
Nodes (42): public.pay_supplier(), supplier_entries_supplier_id_idx, public.ask_supplier_due(), asked_items_item_idx, asked_items_store_idx, damage_items_item_idx, damage_items_store_idx, damage_items_supplier_idx (+34 more)

### Community 34 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 35 - "call"
Cohesion: 0.04
Nodes (102): A2, An, Analytics(), Daily(), DAYS, Deep(), Heat(), hr() (+94 more)

### Community 36 - "package.json"
Cohesion: 0.14
Nodes (19): dependencies, @fontsource/anek-devanagari@^5.3.1, @fontsource/ibm-plex-sans-devanagari@^5.3.1, @fontsource-variable/figtree@^5.3.1, preact@^11.3.0, qrcode@^1.5.4, @supabase/postgrest-js@^2.119.2, @supabase/supabase-js@^2.119.2 (+11 more)

### Community 37 - "useL"
Cohesion: 0.08
Nodes (52): NumberSheet(), say(), Say, useL(), useStore(), Caught, caughtFrom(), daysSince() (+44 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 40 - "ai.ts"
Cohesion: 0.08
Nodes (32): Clip, hear(), hearOn(), markClash(), offUntil(), start(), live(), viaSarvam() (+24 more)

### Community 42 - "Shops.tsx"
Cohesion: 0.27
Nodes (9): easyPin(), Act, COLS, digits(), K, NewShop(), save(), pin6() (+1 more)

### Community 43 - "admin/index.ts"
Cohesion: 0.15
Nodes (8): BAG_STATUS, BROWSE, cors, db, fail(), json(), rpc(), toCsv()

### Community 44 - "Pricing plan"
Cohesion: 0.09
Nodes (23): 10.1 What is real today (checked in the code), 10.2 The weakest points (advisor view), 10.3 Rules proposed (to confirm), 10.4 Owner answers (16 Dec), 10. Subscription details: plan for when payments switch on (16 Dec 2026) — NOT BUILT, 1. What each shop costs us (so price never loses money), 2. Plans we tested, 3. Three very different merchants (simulated reactions) (+15 more)

### Community 45 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint@^10.17.0, @types/qrcode@^1.5.5, @types/react@^19.1.2, @types/react-dom@^19.1.2, typescript@~6.0.0, vite@^8.4.5, vitest@^5.1.2 (+6 more)

### Community 47 - "0049_shop_tools.sql"
Cohesion: 0.09
Nodes (19): public.briefing(), public.request_bags(), item_codes_code, item_codes_item, line_cost, public.code_guess(), public.code_save(), public.codes_all() (+11 more)

### Community 48 - "offlineQueue.ts"
Cohesion: 0.24
Nodes (15): enqueue(), enqueueBill(), flushQueue(), mark(), QKind, Queued, queued, queuedCount() (+7 more)

### Community 49 - "eslint.config.js"
Cohesion: 0.18
Nodes (10): @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.8, globals@^17.15.0, typescript-eslint@^8.76.0, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 50 - "login/index.ts"
Cohesion: 0.31
Nodes (14): cors, deviceHash(), insert(), json(), legacyPassword(), login(), rest(), sessionIdOf() (+6 more)

### Community 51 - "Store.tsx"
Cohesion: 0.08
Nodes (53): Tab, Cart, hit(), price(), catOf(), T, useWide(), Basket() (+45 more)

### Community 52 - "Distributor side: agreed plan (nothing built yet)"
Cohesion: 0.22
Nodes (9): Data (new tables, all with row-level security), Decided by the owner, Distributor side: agreed plan (nothing built yet), Goal, Later, Risks, Start signal, Version 1, step by step (+1 more)

### Community 53 - "Online shop: how it works"
Cohesion: 0.18
Nodes (11): Built on 25 Dec 2026 (migration 0058), Home delivery: built in part, HIDDEN (25 Dec 2026, migrations 0060 to 0063), How customers find it, Online shop: how it works, Order of work, Plan: the full order, step by step (25 Dec 2026; mostly built, see above), Reaching the shop without the QR (25 Dec 2026, migration 0059), The flow we want (+3 more)

### Community 55 - "understand/index.ts"
Cohesion: 0.17
Nodes (10): ask(), cors, json(), KHATA_SCHEMA, log(), RECEIPT_SCHEMA, sarvamText(), SCHEMA (+2 more)

### Community 56 - "match.ts"
Cohesion: 0.12
Nodes (26): findCustomer(), namesOfRow(), pairs(), parentNames(), universeFinder(), alike(), wordsIn(), Wapas() (+18 more)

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
Cohesion: 0.14
Nodes (16): AISLE, AisleArt(), Art(), artOf(), BY_CAT, CAT, DRAW, GRAIN (+8 more)

### Community 63 - "Backend notes (Supabase)"
Cohesion: 0.14
Nodes (14): Added on 24 Dec 2026 (0048–0053), Added on 25 Dec 2026 (0060), Admin edge function (send `{action, ...}` with the admin's bearer token), Assumptions and risks, Backend notes (Supabase), Fast gates (0038, 21 Dec), How to apply (history: first rollout of 0014–0018), Login lockout (+6 more)

### Community 64 - "Product"
Cohesion: 0.22
Nodes (8): Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose, Users

### Community 65 - "ui2/Plans.tsx"
Cohesion: 0.12
Nodes (28): PlusNote(), rsPaise(), usePlusPrice(), downs, offerFor(), PlanInfo, refreshPlan(), subs (+20 more)

### Community 67 - "DESIGN.md — Digi Udyog v3 ("Clean counter")"
Cohesion: 0.29
Nodes (7): Colour, DESIGN.md — Digi Udyog v3 ("Clean counter"), Motion, Principles (what made it pass), Screens (built), Shape & touch, Type

### Community 69 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, preview, test, universe

### Community 71 - "Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked."
Cohesion: 0.12
Nodes (16): 23 Dec 2026: shop app round, 24 Dec 2026: all three sides redesigned again (owner), 24 Dec 2026, evening (owner), 24 Dec 2026, later the same day (owner), 25 Dec 2026, evening (owner), 25 Dec 2026, night (owner), Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked., Login security (23 Nov 2026) (+8 more)

### Community 73 - "public.orders"
Cohesion: 0.07
Nodes (35): public.hear_gate(), public.sarvam_seconds(), flood_lines, flood_orders, flood_requests, public._flood_guard(), public.shop_pulse(), orders_client_key (+27 more)

### Community 74 - "omnios"
Cohesion: 0.33
Nodes (5): build, ports, restart, services, omnios

### Community 76 - "understand"
Cohesion: 0.15
Nodes (21): understand(), command(), DROP, flat(), isReturn(), itemsSaid(), isDrop(), keepNum() (+13 more)

### Community 77 - "Rider.tsx"
Cohesion: 0.13
Nodes (24): askPick(), askText(), pushAsk(), Sheet(), UpiQr(), UpiSheet(), BACK, DState (+16 more)

### Community 78 - "supabase.ts"
Cohesion: 0.06
Nodes (48): deviceKey(), deviceLabel(), LoginResult, storeLogin(), SUPABASE_KEY, SUPABASE_URL, clearIfGone(), rememberShop() (+40 more)

### Community 79 - "Digi Udyog"
Cohesion: 0.25
Nodes (7): Commands (run in `app/`), Digi Udyog, Not obvious from the code, Saving usage (owner's priority), Shipping, Standing reminder (owner), Working style

### Community 81 - "0066_visits.sql"
Cohesion: 0.26
Nodes (12): public.shop_details_set(), merchant_sayings_topic, merchant_sayings_visit, merchant_topics_title, merchant_visits_day, merchant_visits_store, public.merchant_sayings, public.merchant_topics (+4 more)

### Community 82 - "store/Home.tsx"
Cohesion: 0.07
Nodes (40): changedPrices(), OPEN, Seen, at(), CAT, CAT_GROUPS, CAT_ORDER, CATS (+32 more)

### Community 93 - "Desk.tsx"
Cohesion: 0.09
Nodes (33): DELIVERY, Admin(), signOut(), useAdmin(), Dashboard(), fromHash(), Mode, byId() (+25 more)

### Community 94 - "`/v2` rebuilt from zero (22 Dec 2026)"
Cohesion: 0.29
Nodes (7): Measured, Real feedback from the owner, same day, Round 1: three quiet sketches, Round 2 and 3: objections and fixes, Scores [guessing], Second round of real feedback from the owner (22 Dec 2026), `/v2` rebuilt from zero (22 Dec 2026)

### Community 95 - "screens/Orders.tsx"
Cohesion: 0.05
Nodes (94): backWord(), loadDelivery(), tell(), useDelivery(), load(), Alert, arrivals, check() (+86 more)

### Community 96 - "Design rules: no screen may look made by AI"
Cohesion: 0.20
Nodes (10): Admin, `/v2/admin` (`app/src/screens/desk/desk.css`), Customer pages, `/s /o /b /k` (`app/src/ui2/customer.css`), Design rules: no screen may look made by AI, Do instead, First look, Measures every screen must pass, Never use, Shopkeeper app, `/` (`app/src/ui2/shop.css`) (+2 more)

### Community 97 - "ui1/index.ts"
Cohesion: 0.25
Nodes (4): @fontsource/hanken-grotesk@^5.3.0, @fontsource/martel-sans@^5.3.1, @fontsource/hanken-grotesk, @fontsource/martel-sans

### Community 98 - "Merchant walkthrough — simulated, not real feedback"
Cohesion: 0.20
Nodes (10): Fixed today, Measured (facts), Measured (facts), Merchant walkthrough — simulated, not real feedback, Not done / next (ranked), Ratings (judgement) [guessing], Round 2 — after the second batch of changes (same day), Still open (+2 more)

### Community 99 - "Second look at `/v2`: three rounds (21–22 Dec 2026)"
Cohesion: 0.33
Nodes (6): Measured, Round 1: three ideas, pick one, Round 2: the finish, Round 3: every screen, real tasks, Scores [guessing], Second look at `/v2`: three rounds (21–22 Dec 2026)

### Community 100 - "order-push/index.ts"
Cohesion: 0.36
Nodes (9): b64(), EC, Keys, keys(), read(), rest(), send(), SVC (+1 more)

### Community 101 - "Maal.tsx"
Cohesion: 0.17
Nodes (11): Chips(), SortBy(), ForecastCard(), CAT, Flt, fmt(), Maal(), load() (+3 more)

### Community 102 - "Settings.tsx"
Cohesion: 0.15
Nodes (15): ShopMark(), BAR, CALL, notifyFx(), ring(), setSound(), soundEnabled(), TUNE (+7 more)

### Community 103 - "Digi Udyog: the product in one file"
Cohesion: 0.25
Nodes (8): Digi Udyog: the product in one file, Later, Others in this field, Risks, The idea, The item list ("Universe"), The problem, Words

### Community 104 - "normalize.ts"
Cohesion: 0.06
Nodes (40): Segment, BRAND_RE, BRANDS, CASE_WORDS, CaseWord, correct(), dec(), DV_C (+32 more)

### Community 106 - "crash.ts"
Cohesion: 0.36
Nodes (5): report(), safePath(), sent, watchErrors(), worth()

### Community 107 - "Next steps (25 Dec 2026)"
Cohesion: 0.29
Nodes (7): In work: start here in a new chat, Later, if shops ask, Next steps (25 Dec 2026), Now, Only the owner can do, To do later: home delivery with staff accounts (all of it hidden until finished, owner 25 Dec), Waiting for the owner

### Community 110 - "Icon"
Cohesion: 0.05
Nodes (74): Banner(), Done(), Icon(), Logo(), P, Ask, BottomBar(), tab2() (+66 more)

### Community 111 - "docs/revenue.md — how Digi Udyog earns"
Cohesion: 0.50
Nodes (4): 1. Current / planned (Phase 1), 2. Future, 3. Recommended order (proposal, 23 Dec 2026; waiting for the owner), docs/revenue.md — how Digi Udyog earns

### Community 114 - "App.tsx"
Cohesion: 0.22
Nodes (14): Admin, App(), BalancePage, BillPage, Desk, FindShop, OrderPage, OwnerApp (+6 more)

### Community 115 - "Grab"
Cohesion: 1.00
Nodes (3): Grab(), end(), put()

### Community 116 - "homeLogic.ts"
Cohesion: 0.33
Nodes (6): Bar, dayPhase(), DayPt, istDay(), Phase, weekBars()

### Community 119 - "KEY"
Cohesion: 0.13
Nodes (11): cached, session, toggle(), KEY(), saveHistory(), BUDGET_MIN, clean(), cors (+3 more)

### Community 120 - "prefs.ts"
Cohesion: 0.32
Nodes (6): applyTheme(), get(), setTheme(), Theme, theme(), UNDO_MS

### Community 121 - "draft.ts"
Cohesion: 0.06
Nodes (51): Customer, priceOf(), Shop, opened(), addOne(), applyMatch(), row(), caseSize() (+43 more)

### Community 122 - "record"
Cohesion: 0.36
Nodes (6): record(), gated(), go(), hold(), length(), release()

### Community 145 - "Poochho.tsx"
Cohesion: 0.14
Nodes (19): plan(), listen(), NOTHING_STOP, QUIET_STOP, silenceFor(), speechSupported(), log(), mic() (+11 more)

### Community 159 - "OwnerApp.tsx"
Cohesion: 0.08
Nodes (48): NeedsNet(), NetNote(), AskHost(), ToastHost(), useOnline(), useQueued(), AllReceipts, AskedList (+40 more)

## Knowledge Gaps
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `loadShop()` connect `shop.ts` to `Voice.tsx`, `universe.ts`, `ui2/Home.tsx`, `errorFx`, `useL`, `Store.tsx`, `match.ts`, `Offline plan (built 21 Dec 2026)`, `understand`, `Icon`, `Poochho.tsx`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Should `public.items` be split into smaller, more focused modules?**
  _Cohesion score 0.04302567661346287 - nodes in this community are weakly interconnected._
- **Why does `The gaps` connect `Offline plan (built 21 Dec 2026)` to `shop.ts`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Should `useT` be split into smaller, more focused modules?**
  _Cohesion score 0.06409130816505706 - nodes in this community are weakly interconnected._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.06200411401704378 - nodes in this community are weakly interconnected._
- **Should `Voice.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07428571428571429 - nodes in this community are weakly interconnected._
- **Should `universe.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.061367621274108705 - nodes in this community are weakly interconnected._