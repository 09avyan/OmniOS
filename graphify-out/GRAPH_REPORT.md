# Graph Report - OmniOS  (2026-12-26)

## Corpus Check
- 335 files · ~331,887 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 17 file(s) not represented in the graph (top: .woff2 8, (none) 5, .webmanifest 2)

## Summary
- 3262 nodes · 10431 edges · 133 communities (101 shown, 32 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 72 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0b743731`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public.items
- rupees
- vitest
- public.stores
- kinds.ts
- universe.ts
- cust.ts
- Icon
- shop.ts
- desk/Money.tsx
- Today.tsx
- public.messages
- parse.ts
- public.usage_events
- registry.tsx
- vitest
- Voice.tsx
- main.tsx
- build-universe.mjs
- m.js
- useT
- useLoad
- Reports.tsx
- OrderStatus.tsx
- public.save_bill
- adm.js
- rupees
- build-aisles.mjs
- public.orders
- mh.js
- listen
- splitSize
- assistant.ts
- 0041_pilot_tools.sql
- compilerOptions
- call
- package.json
- Tap
- compilerOptions
- ai.ts
- Till
- Desk.tsx
- admin/index.ts
- Pricing plan
- devDependencies
- 0049_shop_tools.sql
- ReviewScreen
- orders.ts
- login/index.ts
- supabase.ts
- Distributor side: agreed plan (nothing built yet)
- Online shop: how it works
- README.md
- understand/index.ts
- navigate
- Ask-anything assistant ("Poochho") — plan
- Offline plan (built 21 Dec 2026)
- Digi Udyog
- 0036_sponsored.sql
- Monetisation plan: plans, payments, revenue, sponsored items
- ItemArt.tsx
- Backend notes (Supabase)
- Product
- navigate
- DESIGN.md — Digi Udyog v3 ("Clean counter")
- scripts
- core.tsx
- Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked.
- public.orders
- omnios
- Adverts.tsx
- Sponsored.tsx
- ch.js
- Digi Udyog
- sw.js
- custText.ts
- store/Home.tsx
- tsconfig.json
- vercel.json
- V2-CLASSES.md
- Pic
- `/v2` rebuilt from zero (22 Dec 2026)
- screens/Orders.tsx
- Design rules: no screen may look made by AI
- push.ts
- Merchant walkthrough — simulated, not real feedback
- Second look at `/v2`: three rounds (21–22 Dec 2026)
- order-push/index.ts
- hear/index.ts
- Adverts.tsx
- Digi Udyog: the product in one file
- Adverts.tsx
- common.tsx
- Next steps (25 Dec 2026)
- Rider.tsx
- HomeActs.tsx
- Rider.tsx
- docs/revenue.md — how Digi Udyog earns
- Ctx
- OrderDetail
- OrderDetail
- Ctx
- delivery.ts
- Orders
- prefs.ts
- matchName
- useOrderMoves
- barcode.ts
- Grab
- Tool
- Poochho.tsx
- public.login_fails
- savedLang

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 167 edges
2. `public.stores` - 125 edges
3. `Tap()` - 124 edges
4. `navigate()` - 108 edges
5. `useT()` - 106 edges
6. `public.items` - 99 edges
7. `errorFx()` - 97 edges
8. `successFx()` - 95 edges
9. `call()` - 89 edges
10. `rupees()` - 89 edges

## Surprising Connections (you probably didn't know these)
- `The gaps` --references--> `loadShop()`  [INFERRED]
  docs/offline-plan.md → app/src/lib/shop.ts
- `ask()` --indirect_call--> `KEY()`  [INFERRED]
  supabase/functions/understand/index.ts → app/src/voice/flavour.ts
- `useDelivery()` --indirect_call--> `staff()`  [INFERRED]
  app/src/lib/delivery.ts → supabase/functions/login/index.ts
- `gapText()` --calls--> `rupees()`  [EXTRACTED]
  app/src/screens/Hisaab.tsx → app/src/lib/basics.ts
- `toggle()` --indirect_call--> `KEY()`  [INFERRED]
  app/src/screens/Admin.tsx → app/src/voice/flavour.ts

## Import Cycles
- 2-file cycle: `app/src/lib/basics.ts -> app/src/lib/i18n.tsx -> app/src/lib/basics.ts`

## Communities (133 total, 32 thin omitted)

### Community 0 - "public.items"
Cohesion: 0.05
Nodes (85): public.add_customer(), public.bill_customer(), public._customer(), public.day_summary(), public.public_balance(), public.set_bill_lang(), customers_name, public.add_stock() (+77 more)

### Community 1 - "rupees"
Cohesion: 0.07
Nodes (43): billMessage(), itemName(), back(), Period, PeriodBar(), PeriodKey, periodOf(), rangeInstants() (+35 more)

### Community 2 - "vitest"
Cohesion: 0.12
Nodes (16): Shop, ShopMatchable, buildIndex(), L(), P(), fullShop(), TestShop, NOISE (+8 more)

### Community 3 - "public.stores"
Cohesion: 0.07
Nodes (57): public.stores, payments_campaign_idx, payments_paid_on_idx, payments_store_idx, public.app_settings, public.audit_log, public.discounts, public.next_receipt_no() (+49 more)

### Community 4 - "kinds.ts"
Cohesion: 0.07
Nodes (47): nameHit(), findCustomer(), priceOf(), opened(), addOne(), applyMatch(), reopen(), understand() (+39 more)

### Community 5 - "universe.ts"
Cohesion: 0.05
Nodes (59): withVariant(), pub, SItem, src, add(), aliasesOf(), autoHi(), build() (+51 more)

### Community 6 - "cust.ts"
Cohesion: 0.10
Nodes (37): Stepper(), addSearch(), addShop(), airy(), cartKey(), CAT, catalogOf(), changedPrices() (+29 more)

### Community 7 - "Icon"
Cohesion: 0.08
Nodes (43): Chips(), SortBy(), Icon(), BottomBar(), tab2(), FlowBar(), Tap(), All (+35 more)

### Community 8 - "shop.ts"
Cohesion: 0.09
Nodes (37): cached, attach(), Boot, bootAt(), BootRaw, Customer, fetchBoot(), loadShop() (+29 more)

### Community 9 - "desk/Money.tsx"
Cohesion: 0.05
Nodes (69): Billing, CYCLE, Discounts(), Due, LIMITS, OPEN_LIMIT, PAID_PLANS, PaidRow (+61 more)

### Community 10 - "Today.tsx"
Cohesion: 0.06
Nodes (46): easyPin(), Shop, Chart(), Health, HEALTH, healthOf(), active(), add() (+38 more)

### Community 11 - "public.messages"
Cohesion: 0.11
Nodes (20): public._lines_key(), public._rev_stmt(), public.shop_rev, public._touch(), public._twin(), public._twin_receipt(), public._twin_stock(), rev_customers (+12 more)

### Community 12 - "parse.ts"
Cohesion: 0.06
Nodes (58): unitOf(), isNumberWord(), readNumber(), ADDRESS, baseAmt(), cleanName(), CUSTOMER_TAIL, dimOf() (+50 more)

### Community 13 - "public.usage_events"
Cohesion: 0.06
Nodes (47): public.admin_analytics2(), public.usage_events, public.device_ping(), public.device_revoke(), public.my_store_id(), public.store_devices, store_devices_store, bag_order_lines_order_idx (+39 more)

### Community 14 - "registry.tsx"
Cohesion: 0.10
Nodes (22): Admin(), AdminLogin(), submit(), Dashboard(), act(), refresh(), fromHash(), Mode (+14 more)

### Community 15 - "vitest"
Cohesion: 0.36
Nodes (6): record(), gated(), go(), hold(), length(), release()

### Community 16 - "Voice.tsx"
Cohesion: 0.06
Nodes (57): HomeBtn(), MicProps, canScan(), canUndo(), hear(), hearOn(), markClash(), offUntil() (+49 more)

### Community 17 - "main.tsx"
Cohesion: 0.13
Nodes (11): Safe, savedLang(), report(), safePath(), sent, watchErrors(), worth(), DESK (+3 more)

### Community 18 - "build-universe.mjs"
Cohesion: 0.07
Nodes (25): aliasEnc(), align(), body, CH(), dedupe(), dedupeV(), ens, hash (+17 more)

### Community 19 - "m.js"
Cohesion: 0.11
Nodes (17): Ask each shop (no app, no pitch), Counter helper (the strongest signal), Evidence, Fear and paperwork, Launch: parcel point (42) and local demand (41), Loan sales record (39), More sales, new kinds, Needs many shops or a partner (after the pilot) (+9 more)

### Community 20 - "useT"
Cohesion: 0.06
Nodes (82): Done(), askText(), EmptyText(), LoadError(), Sheet(), toast(), TopBar(), errorFx() (+74 more)

### Community 21 - "useLoad"
Cohesion: 0.06
Nodes (71): num(), Adverts(), Results(), ItemSetup(), Collect(), How(), Income(), amt() (+63 more)

### Community 22 - "Reports.tsx"
Cohesion: 0.07
Nodes (40): csvCell(), fullTime(), saveFile(), csv(), ShopRef, Ev, KINDS, Logs() (+32 more)

### Community 23 - "OrderStatus.tsx"
Cohesion: 0.09
Nodes (49): BILL_T, BillCard(), BillData, BillLine, CAT, L3, units, BACK (+41 more)

### Community 24 - "public.save_bill"
Cohesion: 0.13
Nodes (14): public.my_usual(), public._opens_day(), public._order_new(), public.shop_details_get(), public.shop_details_set(), a_phone_10, net_guard, net_hits_k_at (+6 more)

### Community 25 - "adm.js"
Cohesion: 0.13
Nodes (26): alike(), brandsIn(), byName(), I, packsOf(), perWhole(), sizeNum(), splitSize() (+18 more)

### Community 26 - "rupees"
Cohesion: 0.10
Nodes (38): NotFound(), rupees(), Lang, enqueuePay(), isOffline(), isTmp(), newClientKey(), offlineOk() (+30 more)

### Community 27 - "build-aisles.mjs"
Cohesion: 0.13
Nodes (18): AISLE, aisle(), all, by, FLAVOUR, guess(), has, { items } (+10 more)

### Community 28 - "public.orders"
Cohesion: 0.06
Nodes (41): public.customer_edit_order(), public.order_line_available(), public.request_item(), bill_lines_bill_id_idx, bill_lines_item_id_idx, bills_customer_id_idx, bills_order_id_idx, item_aliases_item_id_idx (+33 more)

### Community 29 - "mh.js"
Cohesion: 0.29
Nodes (7): Barcode billing: plan (26 Dec 2026), Decided by the owner (26 Dec 2026), How it works, MRP rules, Order of work, Weakest points first, What the shopkeeper sees

### Community 30 - "listen"
Cohesion: 0.10
Nodes (18): addSegment(), combineAlternatives(), key(), all(), commit(), finish(), startOne(), text() (+10 more)

### Community 31 - "splitSize"
Cohesion: 0.13
Nodes (26): addMine(), put(), saveCart(), itemsOf(), again(), homeOk(), devId(), keepCopy() (+18 more)

### Community 32 - "assistant.ts"
Cohesion: 0.09
Nodes (30): addDays(), entity(), EXAMPLES, HI, hi(), Intent, iso(), lastDays() (+22 more)

### Community 33 - "0041_pilot_tools.sql"
Cohesion: 0.07
Nodes (42): public.pay_supplier(), supplier_entries_supplier_id_idx, public.ask_supplier_due(), asked_items_item_idx, asked_items_store_idx, damage_items_item_idx, damage_items_store_idx, damage_items_supplier_idx (+34 more)

### Community 34 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 35 - "call"
Cohesion: 0.04
Nodes (85): A2, An, Analytics(), Daily(), DAYS, Deep(), Heat(), hr() (+77 more)

### Community 36 - "package.json"
Cohesion: 0.09
Nodes (25): dependencies, @fontsource/anek-devanagari@^5.3.1, @fontsource/hanken-grotesk@^5.3.0, @fontsource/ibm-plex-sans-devanagari@^5.3.1, @fontsource/martel-sans@^5.3.1, @fontsource/mukta@^5.3.0, @fontsource-variable/figtree@^5.3.1, preact@^11.3.0 (+17 more)

### Community 37 - "Tap"
Cohesion: 0.08
Nodes (51): NumberSheet(), PlusNote(), rsPaise(), usePlusPrice(), Say, useL(), useStore(), Caught (+43 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 40 - "ai.ts"
Cohesion: 0.07
Nodes (37): live(), viaSarvam(), AiOut, askAi(), asked, likelyNames(), needsAi(), catalogIndex() (+29 more)

### Community 42 - "Desk.tsx"
Cohesion: 0.11
Nodes (26): Act, adb, signOut(), useAdmin(), At, Desk(), Find(), fromHash() (+18 more)

### Community 43 - "admin/index.ts"
Cohesion: 0.15
Nodes (8): BAG_STATUS, BROWSE, cors, db, fail(), json(), rpc(), toCsv()

### Community 44 - "Pricing plan"
Cohesion: 0.09
Nodes (23): 10.1 What is real today (checked in the code), 10.2 The weakest points (advisor view), 10.3 Rules proposed (to confirm), 10.4 Owner answers (16 Dec), 10. Subscription details: plan for when payments switch on (16 Dec 2026) — NOT BUILT, 1. What each shop costs us (so price never loses money), 2. Plans we tested, 3. Three very different merchants (simulated reactions) (+15 more)

### Community 45 - "devDependencies"
Cohesion: 0.08
Nodes (26): devDependencies, eslint@^10.17.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.8, globals@^17.15.0, @preact/preset-vite@^2.10.6, @types/qrcode@^1.5.5 (+18 more)

### Community 47 - "0049_shop_tools.sql"
Cohesion: 0.14
Nodes (17): item_codes_code, item_codes_item, line_cost, public.code_guess(), public.code_save(), public.codes_all(), public.expiries, public.expiry_add() (+9 more)

### Community 48 - "ReviewScreen"
Cohesion: 0.20
Nodes (17): billTotal(), enqueue(), enqueueBill(), flushQueue(), mark(), pendingEffects(), QKind, Queued (+9 more)

### Community 49 - "orders.ts"
Cohesion: 0.13
Nodes (17): Alert, arrivals, check(), Counts, counts, L3, READY_IN, Reason (+9 more)

### Community 50 - "login/index.ts"
Cohesion: 0.31
Nodes (14): cors, deviceHash(), insert(), json(), legacyPassword(), login(), rest(), sessionIdOf() (+6 more)

### Community 51 - "supabase.ts"
Cohesion: 0.13
Nodes (23): namesOfRow(), pairs(), universeFinder(), alike(), wordsIn(), lineHit(), load(), pick() (+15 more)

### Community 52 - "Distributor side: agreed plan (nothing built yet)"
Cohesion: 0.22
Nodes (9): Data (new tables, all with row-level security), Decided by the owner, Distributor side: agreed plan (nothing built yet), Goal, Later, Risks, Start signal, Version 1, step by step (+1 more)

### Community 53 - "Online shop: how it works"
Cohesion: 0.18
Nodes (11): Built on 25 Dec 2026 (migration 0058), Home delivery: built in part, HIDDEN (25 Dec 2026, migrations 0060 to 0063), How customers find it, Online shop: how it works, Order of work, Plan: the full order, step by step (25 Dec 2026; mostly built, see above), Reaching the shop without the QR (25 Dec 2026, migration 0059), The flow we want (+3 more)

### Community 55 - "understand/index.ts"
Cohesion: 0.17
Nodes (10): ask(), cors, json(), KHATA_SCHEMA, log(), RECEIPT_SCHEMA, sarvamText(), SCHEMA (+2 more)

### Community 56 - "navigate"
Cohesion: 0.09
Nodes (31): Banner(), Logo(), P, Ask, push(), TabId, TABS2, ToastMsg (+23 more)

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
Cohesion: 0.11
Nodes (20): other(), AISLE, Art(), artOf(), BY_CAT, CAT, DRAW, GRAIN (+12 more)

### Community 63 - "Backend notes (Supabase)"
Cohesion: 0.14
Nodes (14): Added on 24 Dec 2026 (0048–0053), Added on 25 Dec 2026 (0060), Admin edge function (send `{action, ...}` with the admin's bearer token), Assumptions and risks, Backend notes (Supabase), Fast gates (0038, 21 Dec), How to apply (history: first rollout of 0014–0018), Login lockout (+6 more)

### Community 64 - "Product"
Cohesion: 0.22
Nodes (8): Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose, Users

### Community 65 - "navigate"
Cohesion: 0.10
Nodes (36): DELIVERY, DState, setDelivery(), Staff, subs, downs, offerFor(), PlanInfo (+28 more)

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

### Community 76 - "Adverts.tsx"
Cohesion: 0.06
Nodes (35): read(), itemsIn(), BRAND_RE, BRANDS, CASE_WORDS, CaseWord, correct(), dec() (+27 more)

### Community 77 - "Sponsored.tsx"
Cohesion: 0.12
Nodes (16): Sponsored, Brand, Campaign, CampaignForm(), save(), Item, List, nameOf() (+8 more)

### Community 78 - "ch.js"
Cohesion: 0.06
Nodes (48): deviceKey(), deviceLabel(), LoginResult, storeLogin(), SUPABASE_KEY, SUPABASE_URL, clearIfGone(), rememberShop() (+40 more)

### Community 79 - "Digi Udyog"
Cohesion: 0.25
Nodes (7): Commands (run in `app/`), Digi Udyog, Not obvious from the code, Saving usage (owner's priority), Shipping, Standing reminder (owner), Working style

### Community 81 - "custText.ts"
Cohesion: 0.10
Nodes (22): Seen, CAT, CAT_GROUPS, CAT_ORDER, CATS, GOES, HOME, IF_OUT (+14 more)

### Community 82 - "store/Home.tsx"
Cohesion: 0.09
Nodes (32): Item, at(), clockIn(), dayName(), hourText(), stripName(), tileName(), usualWords() (+24 more)

### Community 93 - "Pic"
Cohesion: 0.10
Nodes (43): Tab, Cart, hit(), readSearches(), saveSearches(), units, catOf(), T (+35 more)

### Community 94 - "`/v2` rebuilt from zero (22 Dec 2026)"
Cohesion: 0.29
Nodes (7): Measured, Real feedback from the owner, same day, Round 1: three quiet sketches, Round 2 and 3: objections and fixes, Scores [guessing], Second round of real feedback from the owner (22 Dec 2026), `/v2` rebuilt from zero (22 Dec 2026)

### Community 95 - "screens/Orders.tsx"
Cohesion: 0.14
Nodes (23): backWord(), loadDelivery(), tell(), useDelivery(), load(), minsLeft(), whenBy(), Alt (+15 more)

### Community 96 - "Design rules: no screen may look made by AI"
Cohesion: 0.20
Nodes (10): Admin, `/v2/admin` (`app/src/screens/desk/desk.css`), Customer pages, `/s /o /b /k` (`app/src/ui2/customer.css`), Design rules: no screen may look made by AI, Do instead, First look, Measures every screen must pass, Never use, Shopkeeper app, `/` (`app/src/ui2/shop.css`) (+2 more)

### Community 97 - "push.ts"
Cohesion: 0.23
Nodes (15): countPhones(), noShows(), phone10(), able(), keyBytes(), onIphone(), pushOff(), pushOn() (+7 more)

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

### Community 102 - "Adverts.tsx"
Cohesion: 0.14
Nodes (18): ShopMark(), BAR, buzz(), CALL, notifyFx(), ring(), setSound(), soundEnabled() (+10 more)

### Community 103 - "Digi Udyog: the product in one file"
Cohesion: 0.25
Nodes (8): Digi Udyog: the product in one file, Later, Others in this field, Risks, The idea, The item list ("Universe"), The problem, Words

### Community 104 - "Adverts.tsx"
Cohesion: 0.15
Nodes (15): Brand, Campaign, Form(), save(), Item, Known, List, nameOf() (+7 more)

### Community 106 - "common.tsx"
Cohesion: 0.15
Nodes (7): public.briefing(), public.order_action(), public.request_bags(), public.set_stock(), public.set_store_slug(), public.stock_check(), public.want_feature()

### Community 107 - "Next steps (25 Dec 2026)"
Cohesion: 0.29
Nodes (7): In work: start here in a new chat, Later, if shops ask, Next steps (25 Dec 2026), Now, Only the owner can do, To do later: home delivery with staff accounts (all of it hidden until finished, owner 25 Dec), Waiting for the owner

### Community 109 - "HomeActs.tsx"
Cohesion: 0.21
Nodes (12): visibleInterval(), start(), stop(), vis(), PushState, AcceptSheet(), COLS, lname() (+4 more)

### Community 110 - "Rider.tsx"
Cohesion: 0.10
Nodes (30): askPick(), pushAsk(), UpiQr(), UpiSheet(), BACK, mapUrl(), fetchedAt, k() (+22 more)

### Community 111 - "docs/revenue.md — how Digi Udyog earns"
Cohesion: 0.50
Nodes (4): 1. Current / planned (Phase 1), 2. Future, 3. Recommended order (proposal, 23 Dec 2026; waiting for the owner), docs/revenue.md — how Digi Udyog earns

### Community 114 - "OrderDetail"
Cohesion: 0.22
Nodes (14): Admin, App(), BalancePage, BillPage, Desk, FindShop, OrderPage, OwnerApp (+6 more)

### Community 115 - "OrderDetail"
Cohesion: 0.21
Nodes (13): packedOf(), savePacked(), ticks(), LineSheet(), save(), set(), OrderDetail(), bill() (+5 more)

### Community 116 - "Ctx"
Cohesion: 0.31
Nodes (7): Bar, dayPhase(), DayPt, istDay(), Phase, vsYesterday(), weekBars()

### Community 119 - "Orders"
Cohesion: 0.29
Nodes (11): orderCode(), stageOf(), initials(), money(), Orders(), list(), load(), reqStatus() (+3 more)

### Community 120 - "prefs.ts"
Cohesion: 0.32
Nodes (6): applyTheme(), get(), setTheme(), Theme, theme(), UNDO_MS

### Community 121 - "matchName"
Cohesion: 0.20
Nodes (9): Kind, KINDS, M, MIN_BILLS, USUAL, MatchIndex, matchName(), top() (+1 more)

### Community 122 - "useOrderMoves"
Cohesion: 0.46
Nodes (8): refreshOrders(), useOrderMoves(), accept(), later(), move(), own(), run(), send()

### Community 124 - "Grab"
Cohesion: 1.00
Nodes (3): Grab(), end(), put()

### Community 145 - "Poochho.tsx"
Cohesion: 0.15
Nodes (19): say(), historyFrom(), listen(), speechSupported(), mic(), Answer, format(), when() (+11 more)

### Community 146 - "public.login_fails"
Cohesion: 0.08
Nodes (29): public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.login_attempts, login_alerts_store_idx, login_fails_code_at_idx, login_fails_dev_idx (+21 more)

### Community 159 - "savedLang"
Cohesion: 0.07
Nodes (48): NeedsNet(), NetNote(), AskHost(), ToastHost(), I18nProvider(), useOnline(), useQueued(), AllReceipts (+40 more)

## Knowledge Gaps
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `loadShop()` connect `shop.ts` to `vitest`, `kinds.ts`, `universe.ts`, `Voice.tsx`, `useT`, `rupees`, `Tap`, `supabase.ts`, `navigate`, `Offline plan (built 21 Dec 2026)`, `ItemArt.tsx`, `navigate`, `Adverts.tsx`, `Poochho.tsx`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Should `public.items` be split into smaller, more focused modules?**
  _Cohesion score 0.045244344456942885 - nodes in this community are weakly interconnected._
- **Why does `The gaps` connect `Offline plan (built 21 Dec 2026)` to `shop.ts`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **Should `rupees` be split into smaller, more focused modules?**
  _Cohesion score 0.0693815987933635 - nodes in this community are weakly interconnected._
- **Should `vitest` be split into smaller, more focused modules?**
  _Cohesion score 0.12258064516129032 - nodes in this community are weakly interconnected._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.06903622693096377 - nodes in this community are weakly interconnected._
- **Should `kinds.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06912442396313365 - nodes in this community are weakly interconnected._