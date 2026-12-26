# Graph Report - OmniOS  (2026-12-26)

## Corpus Check
- 335 files · ~332,020 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 17 file(s) not represented in the graph (top: .woff2 8, (none) 5, .webmanifest 2)

## Summary
- 3265 nodes · 10458 edges · 136 communities (105 shown, 31 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 73 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `778661c4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public.items
- ref_react
- shop.ts
- public.stores
- draft.ts
- universe.ts
- match.ts
- understand
- ItemSetup.tsx
- desk/Money.tsx
- Today.tsx
- 0053_five_phones.sql
- parse.ts
- public.usage_events
- Admin.tsx
- vitest
- ai.ts
- main.tsx
- build-universe.mjs
- Pilot PRO feature ideas (26 Dec 2026)
- errorFx
- Desk.tsx
- Reports.tsx
- OrderStatus.tsx
- 0065_net_limits.sql
- homeLogic.ts
- crash.ts
- build-aisles.mjs
- public.orders
- Barcode billing: plan (26 Dec 2026, a proposal, nothing built)
- listen
- StorePage
- assistant.ts
- 0041_pilot_tools.sql
- compilerOptions
- useLoad
- package.json
- common.tsx
- compilerOptions
- useT
- Till
- Shops.tsx
- admin/index.ts
- Pricing plan
- devDependencies
- 0049_shop_tools.sql
- Settings.tsx
- call
- login/index.ts
- supabase.ts
- Distributor side: agreed plan (nothing built yet)
- Online shop: how it works
- README.md
- understand/index.ts
- rupees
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
- normalize.ts
- vite.config.ts
- store.tsx
- Digi Udyog
- sw.js
- store/Home.tsx
- usual.ts
- tsconfig.json
- vercel.json
- V2-CLASSES.md
- store/Search.tsx
- `/v2` rebuilt from zero (22 Dec 2026)
- screens/Orders.tsx
- Design rules: no screen may look made by AI
- Store.tsx
- Merchant walkthrough — simulated, not real feedback
- Second look at `/v2`: three rounds (21–22 Dec 2026)
- order-push/index.ts
- hear/index.ts
- ShopDetails.tsx
- Digi Udyog: the product in one file
- ui1/index.ts
- live-only-functions.sql
- Next steps (25 Dec 2026)
- orders.ts
- Grab
- push.ts
- docs/revenue.md — how Digi Udyog earns
- Ctx
- ui2/index.ts
- App.tsx
- HomeActs.tsx
- Shell
- 0044_undo.sql
- OrderDetail
- Orders
- KEY
- useOrderMoves
- record
- eslint.config.js
- prefs.ts
- Tool
- twice.ts
- Tap
- public.store_staff
- Icon
- OwnerApp.tsx

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 168 edges
2. `Tap()` - 126 edges
3. `public.stores` - 125 edges
4. `navigate()` - 108 edges
5. `useT()` - 106 edges
6. `public.items` - 99 edges
7. `errorFx()` - 97 edges
8. `successFx()` - 95 edges
9. `call()` - 89 edges
10. `rupees()` - 88 edges

## Surprising Connections (you probably didn't know these)
- `The gaps` --references--> `loadShop()`  [INFERRED]
  docs/offline-plan.md → app/src/lib/shop.ts
- `ask()` --indirect_call--> `KEY()`  [INFERRED]
  supabase/functions/understand/index.ts → app/src/voice/flavour.ts
- `useDelivery()` --indirect_call--> `staff()`  [INFERRED]
  app/src/lib/delivery.ts → supabase/functions/login/index.ts
- `session` --indirect_call--> `KEY()`  [INFERRED]
  app/src/lib/supabase.ts → app/src/voice/flavour.ts
- `save()` --indirect_call--> `KEY()`  [INFERRED]
  app/src/lib/supabase.ts → app/src/voice/flavour.ts

## Import Cycles
- 2-file cycle: `app/src/lib/basics.ts -> app/src/lib/i18n.tsx -> app/src/lib/basics.ts`

## Communities (136 total, 31 thin omitted)

### Community 0 - "public.items"
Cohesion: 0.05
Nodes (85): public.add_customer(), public.bill_customer(), public._customer(), public.day_summary(), public.public_balance(), public.set_bill_lang(), customers_name, public.add_stock() (+77 more)

### Community 1 - "ref_react"
Cohesion: 0.09
Nodes (35): back(), Period, PeriodBar(), PeriodKey, periodOf(), PlusNote(), usePlusPrice(), historyFrom() (+27 more)

### Community 2 - "shop.ts"
Cohesion: 0.10
Nodes (33): attach(), Boot, bootAt(), BootRaw, Customer, fetchBoot(), loadShop(), num() (+25 more)

### Community 3 - "public.stores"
Cohesion: 0.07
Nodes (57): public.stores, payments_campaign_idx, payments_paid_on_idx, payments_store_idx, public.app_settings, public.audit_log, public.discounts, public.next_receipt_no() (+49 more)

### Community 4 - "draft.ts"
Cohesion: 0.06
Nodes (47): nameHit(), findCustomer(), priceOf(), opened(), addOne(), applyMatch(), reopen(), buildDraft() (+39 more)

### Community 5 - "universe.ts"
Cohesion: 0.06
Nodes (50): pub, SItem, src, add(), aliasesOf(), autoHi(), build(), buildRow() (+42 more)

### Community 6 - "match.ts"
Cohesion: 0.15
Nodes (23): namesOfRow(), pairs(), universeFinder(), alike(), wordsIn(), lineHit(), load(), pick() (+15 more)

### Community 7 - "understand"
Cohesion: 0.38
Nodes (8): understand(), correctionRest(), isConfirm(), NEG, removeRest(), SKIP, words(), YES

### Community 8 - "ItemSetup.tsx"
Cohesion: 0.09
Nodes (25): withVariant(), listReader(), Read, docs, extra, first(), N, norm() (+17 more)

### Community 9 - "desk/Money.tsx"
Cohesion: 0.05
Nodes (71): Billing, CYCLE, Discounts(), Due, LIMITS, OPEN_LIMIT, PAID_PLANS, PaidRow (+63 more)

### Community 10 - "Today.tsx"
Cohesion: 0.09
Nodes (40): Chart(), active(), add(), before(), daily(), M, MEASURES, n() (+32 more)

### Community 11 - "0053_five_phones.sql"
Cohesion: 0.11
Nodes (20): public._lines_key(), public._rev_stmt(), public.shop_rev, public._touch(), public._twin(), public._twin_receipt(), public._twin_stock(), rev_customers (+12 more)

### Community 12 - "parse.ts"
Cohesion: 0.06
Nodes (52): ask(), Candidate, MatchIndex, matchName(), unitOf(), isNumberWord(), ADDRESS, baseAmt() (+44 more)

### Community 13 - "public.usage_events"
Cohesion: 0.06
Nodes (47): public.admin_analytics2(), public.usage_events, public.device_ping(), public.device_revoke(), public.my_store_id(), public.store_devices, store_devices_store, bag_order_lines_order_idx (+39 more)

### Community 14 - "Admin.tsx"
Cohesion: 0.14
Nodes (20): Admin(), AdminLogin(), submit(), signOut(), useAdmin(), Dashboard(), act(), refresh() (+12 more)

### Community 15 - "vitest"
Cohesion: 0.08
Nodes (36): Shop, ShopMatchable, PACKS, buildIndex(), DEV_DIGITS, ENG_ONES, ENG_TENS, FRACTION (+28 more)

### Community 16 - "ai.ts"
Cohesion: 0.06
Nodes (43): Clip, hear(), hearOn(), markClash(), offUntil(), start(), live(), viaSarvam() (+35 more)

### Community 17 - "main.tsx"
Cohesion: 0.17
Nodes (5): Safe, DESK, ADMIN, iosOld, start()

### Community 18 - "build-universe.mjs"
Cohesion: 0.07
Nodes (25): aliasEnc(), align(), body, CH(), dedupe(), dedupeV(), ens, hash (+17 more)

### Community 19 - "Pilot PRO feature ideas (26 Dec 2026)"
Cohesion: 0.11
Nodes (17): Ask each shop (no app, no pitch), Counter helper (the strongest signal), Evidence, Fear and paperwork, Launch: parcel point (42) and local demand (41), Loan sales record (39), More sales, new kinds, Needs many shops or a partner (after the pilot) (+9 more)

### Community 20 - "errorFx"
Cohesion: 0.07
Nodes (71): askPick(), askText(), pushAsk(), Sheet(), toast(), BACK, DState, mapUrl() (+63 more)

### Community 21 - "Desk.tsx"
Cohesion: 0.05
Nodes (84): Act, num(), Adverts(), to(), Brand, Campaign, Form(), save() (+76 more)

### Community 22 - "Reports.tsx"
Cohesion: 0.10
Nodes (29): csvCell(), saveFile(), csv(), csv(), csv(), csv(), csv(), moneyCsv() (+21 more)

### Community 23 - "OrderStatus.tsx"
Cohesion: 0.07
Nodes (65): BILL_T, BillCard(), BillData, BillLine, CAT, L3, units, BACK (+57 more)

### Community 24 - "0065_net_limits.sql"
Cohesion: 0.13
Nodes (14): public.my_usual(), public._opens_day(), public._order_new(), public.shop_details_get(), public.shop_details_set(), a_phone_10, net_guard, net_hits_k_at (+6 more)

### Community 25 - "homeLogic.ts"
Cohesion: 0.31
Nodes (7): Bar, dayPhase(), DayPt, istDay(), Phase, vsYesterday(), weekBars()

### Community 26 - "crash.ts"
Cohesion: 0.39
Nodes (5): report(), safePath(), sent, watchErrors(), worth()

### Community 27 - "build-aisles.mjs"
Cohesion: 0.13
Nodes (18): AISLE, aisle(), all, by, FLAVOUR, guess(), has, { items } (+10 more)

### Community 28 - "public.orders"
Cohesion: 0.06
Nodes (41): public.customer_edit_order(), public.order_line_available(), public.request_item(), bill_lines_bill_id_idx, bill_lines_item_id_idx, bills_customer_id_idx, bills_order_id_idx, item_aliases_item_id_idx (+33 more)

### Community 29 - "Barcode billing: plan (26 Dec 2026, a proposal, nothing built)"
Cohesion: 0.25
Nodes (7): Barcode billing: plan (26 Dec 2026), Decided by the owner (26 Dec 2026), How it works, MRP rules, Order of work, Weakest points first, What the shopkeeper sees

### Community 30 - "listen"
Cohesion: 0.10
Nodes (23): addSegment(), combineAlternatives(), key(), listen(), all(), commit(), finish(), startOne() (+15 more)

### Community 31 - "StorePage"
Cohesion: 0.15
Nodes (26): addMine(), addShop(), cartKey(), get(), getJson(), kept(), put(), readCart() (+18 more)

### Community 32 - "assistant.ts"
Cohesion: 0.09
Nodes (31): addDays(), entity(), EXAMPLES, HI, hi(), Intent, iso(), lastDays() (+23 more)

### Community 33 - "0041_pilot_tools.sql"
Cohesion: 0.07
Nodes (42): public.pay_supplier(), supplier_entries_supplier_id_idx, public.ask_supplier_due(), asked_items_item_idx, asked_items_store_idx, damage_items_item_idx, damage_items_store_idx, damage_items_supplier_idx (+34 more)

### Community 34 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 35 - "useLoad"
Cohesion: 0.04
Nodes (98): A2, An, Analytics(), Daily(), DAYS, Deep(), Heat(), hr() (+90 more)

### Community 36 - "package.json"
Cohesion: 0.14
Nodes (19): dependencies, @fontsource/anek-devanagari@^5.3.1, @fontsource/ibm-plex-sans-devanagari@^5.3.1, @fontsource-variable/figtree@^5.3.1, preact@^11.3.0, qrcode@^1.5.4, @supabase/postgrest-js@^2.119.2, @supabase/supabase-js@^2.119.2 (+11 more)

### Community 37 - "common.tsx"
Cohesion: 0.08
Nodes (50): NumberSheet(), say(), rsPaise(), Say, useL(), speechSupported(), useStore(), Caught (+42 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 40 - "useT"
Cohesion: 0.07
Nodes (39): itemName(), EmptyText(), HomeBtn(), LoadError(), TopBar(), useT(), share(), Brief (+31 more)

### Community 42 - "Shops.tsx"
Cohesion: 0.12
Nodes (19): easyPin(), Shop, Health, HEALTH, healthOf(), COLS, digits(), K (+11 more)

### Community 43 - "admin/index.ts"
Cohesion: 0.15
Nodes (8): BAG_STATUS, BROWSE, cors, db, fail(), json(), rpc(), toCsv()

### Community 44 - "Pricing plan"
Cohesion: 0.09
Nodes (22): 10.1 What is real today (checked in the code), 10.2 The weakest points (advisor view), 10.3 Rules proposed (to confirm), 10.4 Owner answers (16 Dec), 10. Subscription details: plan for when payments switch on (16 Dec 2026) — NOT BUILT, 1. What each shop costs us (so price never loses money), 2. Plans we tested, 3. Three very different merchants (simulated reactions) (+14 more)

### Community 45 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint@^10.17.0, @types/qrcode@^1.5.5, @types/react@^19.1.2, @types/react-dom@^19.1.2, typescript@~6.0.0, vite@^8.4.5, vitest@^5.1.2 (+6 more)

### Community 47 - "0049_shop_tools.sql"
Cohesion: 0.14
Nodes (17): item_codes_code, item_codes_item, line_cost, public.code_guess(), public.code_save(), public.codes_all(), public.expiries, public.expiry_add() (+9 more)

### Community 48 - "Settings.tsx"
Cohesion: 0.08
Nodes (52): NetNote(), ShopMark(), BAR, CALL, notifyFx(), ring(), setSound(), soundEnabled() (+44 more)

### Community 49 - "call"
Cohesion: 0.12
Nodes (16): Sponsored, Brand, Campaign, CampaignForm(), save(), Item, List, nameOf() (+8 more)

### Community 50 - "login/index.ts"
Cohesion: 0.31
Nodes (14): cors, deviceHash(), insert(), json(), legacyPassword(), login(), rest(), sessionIdOf() (+6 more)

### Community 51 - "supabase.ts"
Cohesion: 0.12
Nodes (19): SUPABASE_KEY, SUPABASE_URL, authed(), AuthEvent, bucket(), current(), db, FnResult (+11 more)

### Community 52 - "Distributor side: agreed plan (nothing built yet)"
Cohesion: 0.22
Nodes (9): Data (new tables, all with row-level security), Decided by the owner, Distributor side: agreed plan (nothing built yet), Goal, Later, Risks, Start signal, Version 1, step by step (+1 more)

### Community 53 - "Online shop: how it works"
Cohesion: 0.18
Nodes (11): Built on 25 Dec 2026 (migration 0058), Home delivery: built in part, HIDDEN (25 Dec 2026, migrations 0060 to 0063), How customers find it, Online shop: how it works, Order of work, Plan: the full order, step by step (25 Dec 2026; mostly built, see above), Reaching the shop without the QR (25 Dec 2026, migration 0059), The flow we want (+3 more)

### Community 55 - "understand/index.ts"
Cohesion: 0.17
Nodes (10): ask(), cors, json(), KHATA_SCHEMA, log(), RECEIPT_SCHEMA, sarvamText(), SCHEMA (+2 more)

### Community 56 - "rupees"
Cohesion: 0.05
Nodes (87): Chips(), SortBy(), rangeInstants(), rupees(), Entry, I18n, Key, Lang (+79 more)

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
Cohesion: 0.20
Nodes (17): public.my_sponsored(), public.sponsor_brands, public.sponsor_campaign_items, public.sponsor_campaigns, public.sponsor_event(), public.sponsor_events, public.sponsor_store_optouts, public._sponsored() (+9 more)

### Community 61 - "Monetisation plan: plans, payments, revenue, sponsored items"
Cohesion: 0.20
Nodes (9): 0. Owner answers (20 Dec) that change the brief, 1. Conflicts with the code (and what I'll do), 2. Data model (migrations 0032–0036, additive, safe to re-run, RLS on all), 3. Edge functions, 4. Screens, 5. Entitlement map (as built on 20 Dec; today's limits are in docs/pricing.md), 6. Build order (app keeps working after each step), 7. Risks [judgement] (+1 more)

### Community 62 - "ItemArt.tsx"
Cohesion: 0.12
Nodes (27): pics(), CatPic(), CatPic2(), other(), hasPhoto(), AISLE, AisleArt(), Art() (+19 more)

### Community 63 - "Backend notes (Supabase)"
Cohesion: 0.14
Nodes (14): Added on 24 Dec 2026 (0048–0053), Added on 25 Dec 2026 (0060), Admin edge function (send `{action, ...}` with the admin's bearer token), Assumptions and risks, Backend notes (Supabase), Fast gates (0038, 21 Dec), How to apply (history: first rollout of 0014–0018), Login lockout (+6 more)

### Community 64 - "Product"
Cohesion: 0.22
Nodes (8): Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose, Users

### Community 65 - "ui2/Plans.tsx"
Cohesion: 0.14
Nodes (22): DELIVERY, downs, offerFor(), PlanInfo, refreshPlan(), subs, trialLeft(), usePlanDown() (+14 more)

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
Nodes (35): public.request_status(), public.hear_gate(), public.sarvam_seconds(), flood_lines, flood_orders, flood_requests, public._flood_guard(), public.shop_pulse() (+27 more)

### Community 74 - "omnios"
Cohesion: 0.33
Nodes (5): build, ports, restart, services, omnios

### Community 76 - "normalize.ts"
Cohesion: 0.09
Nodes (24): itemsIn(), BRAND_RE, BRANDS, CASE_WORDS, CaseWord, correct(), dec(), devToLatin() (+16 more)

### Community 78 - "store.tsx"
Cohesion: 0.18
Nodes (15): deviceKey(), deviceLabel(), LoginResult, storeLogin(), clearIfGone(), rememberShop(), shopKeys(), Ctx (+7 more)

### Community 79 - "Digi Udyog"
Cohesion: 0.25
Nodes (7): Commands (run in `app/`), Digi Udyog, Not obvious from the code, Saving usage (owner's priority), Shipping, Standing reminder (owner), Working style

### Community 81 - "store/Home.tsx"
Cohesion: 0.08
Nodes (42): addSearch(), changedPrices(), OPEN, at(), CAT, CAT_GROUPS, CAT_ORDER, CATS (+34 more)

### Community 82 - "usual.ts"
Cohesion: 0.13
Nodes (12): ask(), askEarly(), Res, send(), WHAT, pub, rpc, asked (+4 more)

### Community 93 - "store/Search.tsx"
Cohesion: 0.10
Nodes (44): alike(), brandsIn(), byName(), I, packsOf(), perWhole(), sizeNum(), splitSize() (+36 more)

### Community 94 - "`/v2` rebuilt from zero (22 Dec 2026)"
Cohesion: 0.29
Nodes (7): Measured, Real feedback from the owner, same day, Round 1: three quiet sketches, Round 2 and 3: objections and fixes, Scores [guessing], Second round of real feedback from the owner (22 Dec 2026), `/v2` rebuilt from zero (22 Dec 2026)

### Community 95 - "screens/Orders.tsx"
Cohesion: 0.14
Nodes (23): backWord(), loadDelivery(), tell(), useDelivery(), load(), minsLeft(), whenBy(), Alt (+15 more)

### Community 96 - "Design rules: no screen may look made by AI"
Cohesion: 0.20
Nodes (10): Admin, `/v2/admin` (`app/src/screens/desk/desk.css`), Customer pages, `/s /o /b /k` (`app/src/ui2/customer.css`), Design rules: no screen may look made by AI, Do instead, First look, Measures every screen must pass, Never use, Shopkeeper app, `/` (`app/src/ui2/shop.css`) (+2 more)

### Community 97 - "Store.tsx"
Cohesion: 0.09
Nodes (31): Tab, Cart, Item, nameOk(), phoneOk(), Seen, units, wipeMe() (+23 more)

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

### Community 102 - "ShopDetails.tsx"
Cohesion: 0.25
Nodes (13): makeLogo(), changed(), Details, Form, formOf(), mobile(), wrong(), d (+5 more)

### Community 103 - "Digi Udyog: the product in one file"
Cohesion: 0.25
Nodes (8): Digi Udyog: the product in one file, Later, Others in this field, Risks, The idea, The item list ("Universe"), The problem, Words

### Community 104 - "ui1/index.ts"
Cohesion: 0.25
Nodes (4): @fontsource/hanken-grotesk@^5.3.0, @fontsource/martel-sans@^5.3.1, @fontsource/hanken-grotesk, @fontsource/martel-sans

### Community 106 - "live-only-functions.sql"
Cohesion: 0.15
Nodes (7): public.briefing(), public.order_action(), public.request_bags(), public.set_stock(), public.set_store_slug(), public.stock_check(), public.want_feature()

### Community 107 - "Next steps (25 Dec 2026)"
Cohesion: 0.29
Nodes (7): In work: start here in a new chat, Later, if shops ask, Next steps (25 Dec 2026), Now, Only the owner can do, To do later: home delivery with staff accounts (all of it hidden until finished, owner 25 Dec), Waiting for the owner

### Community 108 - "orders.ts"
Cohesion: 0.13
Nodes (17): Alert, arrivals, check(), Counts, counts, L3, READY_IN, Reason (+9 more)

### Community 109 - "Grab"
Cohesion: 1.00
Nodes (3): Grab(), end(), put()

### Community 110 - "push.ts"
Cohesion: 0.23
Nodes (15): countPhones(), noShows(), phone10(), able(), keyBytes(), onIphone(), pushOff(), pushOn() (+7 more)

### Community 111 - "docs/revenue.md — how Digi Udyog earns"
Cohesion: 0.50
Nodes (4): 1. Current / planned (Phase 1), 2. Future, 3. Recommended order (proposal, 23 Dec 2026; waiting for the owner), docs/revenue.md — how Digi Udyog earns

### Community 114 - "App.tsx"
Cohesion: 0.22
Nodes (14): Admin, App(), BalancePage, BillPage, Desk, FindShop, OrderPage, OwnerApp (+6 more)

### Community 115 - "HomeActs.tsx"
Cohesion: 0.21
Nodes (12): visibleInterval(), start(), stop(), vis(), PushState, AcceptSheet(), COLS, lname() (+4 more)

### Community 116 - "Shell"
Cohesion: 0.20
Nodes (11): Find(), fromHash(), Shell(), go(), open(), Places(), Ic(), findTasks() (+3 more)

### Community 119 - "OrderDetail"
Cohesion: 0.21
Nodes (13): packedOf(), savePacked(), ticks(), LineSheet(), save(), set(), OrderDetail(), bill() (+5 more)

### Community 120 - "Orders"
Cohesion: 0.29
Nodes (11): orderCode(), stageOf(), initials(), money(), Orders(), list(), load(), reqStatus() (+3 more)

### Community 121 - "KEY"
Cohesion: 0.31
Nodes (7): codeWatcher(), newBillOn(), packCode(), cached, session, toggle(), KEY()

### Community 122 - "useOrderMoves"
Cohesion: 0.46
Nodes (8): refreshOrders(), useOrderMoves(), accept(), later(), move(), own(), run(), send()

### Community 126 - "record"
Cohesion: 0.36
Nodes (6): record(), gated(), go(), hold(), length(), release()

### Community 129 - "eslint.config.js"
Cohesion: 0.18
Nodes (10): @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.8, globals@^17.15.0, typescript-eslint@^8.76.0, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 130 - "prefs.ts"
Cohesion: 0.32
Nodes (6): applyTheme(), get(), setTheme(), Theme, theme(), UNDO_MS

### Community 143 - "twice.ts"
Cohesion: 0.29
Nodes (7): rpc, agoWord(), Err, Kind, Twin, twinOf(), twinText()

### Community 145 - "Tap"
Cohesion: 0.11
Nodes (31): Banner(), Logo(), P, Ask, BottomBar(), tab2(), FlowBar(), MicProps (+23 more)

### Community 146 - "public.store_staff"
Cohesion: 0.08
Nodes (29): public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.login_attempts, login_alerts_store_idx, login_fails_code_at_idx, login_fails_dev_idx (+21 more)

### Community 155 - "Icon"
Cohesion: 0.06
Nodes (57): billMessage(), Done(), Icon(), tapFx(), canUndo(), shopNow(), Just, JUST_MS (+49 more)

### Community 159 - "OwnerApp.tsx"
Cohesion: 0.08
Nodes (46): NeedsNet(), AskHost(), ToastHost(), savedLang(), I18nProvider(), AllReceipts, AskedList, Aur (+38 more)

## Knowledge Gaps
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `loadShop()` connect `shop.ts` to `universe.ts`, `match.ts`, `understand`, `parse.ts`, `vitest`, `errorFx`, `listen`, `common.tsx`, `useT`, `rupees`, `Offline plan (built 21 Dec 2026)`, `ItemArt.tsx`, `Icon`?**
  _High betweenness centrality (0.116) - this node is a cross-community bridge._
- **Should `public.items` be split into smaller, more focused modules?**
  _Cohesion score 0.045244344456942885 - nodes in this community are weakly interconnected._
- **Why does `The gaps` connect `Offline plan (built 21 Dec 2026)` to `shop.ts`?**
  _High betweenness centrality (0.114) - this node is a cross-community bridge._
- **Should `ref_react` be split into smaller, more focused modules?**
  _Cohesion score 0.08888888888888889 - nodes in this community are weakly interconnected._
- **Should `shop.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10241820768136557 - nodes in this community are weakly interconnected._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.06903622693096377 - nodes in this community are weakly interconnected._
- **Should `draft.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0625 - nodes in this community are weakly interconnected._