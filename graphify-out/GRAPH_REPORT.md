# Graph Report - OmniOS  (2026-12-25)

## Corpus Check
- 353 files · ~423,615 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 34 file(s) not represented in the graph (top: .woff2 25, (none) 5, .webmanifest 2)

## Summary
- 3471 nodes · 10750 edges · 162 communities (120 shown, 42 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 76 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `19dea21c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public.items
- rupees
- shop.ts
- public.stores
- useT
- universe.ts
- navigate
- k.js
- Store.tsx
- desk/Money.tsx
- Today.tsx
- public.messages
- parse.ts
- public.usage_events
- App.tsx
- HomeActs.tsx
- Voice.tsx
- main.tsx
- build-universe.mjs
- m.js
- errorFx
- useLoad
- call
- OrderStatus.tsx
- public.save_bill
- adm.js
- app.js
- build-aisles.mjs
- public.orders
- mh.js
- listen
- splitSize
- assistant.ts
- 0041_pilot_tools.sql
- compilerOptions
- core.tsx
- package.json
- Tap
- compilerOptions
- Voice.tsx
- Till
- Desk.tsx
- admin/index.ts
- Pricing plan
- devDependencies
- 0049_shop_tools.sql
- ReviewScreen
- screens/Orders.tsx
- login/index.ts
- supabase.ts
- Distributor side: agreed plan (nothing built yet)
- Online shop: how it works
- README.md
- understand/index.ts
- ui2/Home.tsx
- Ask-anything assistant ("Poochho") — plan
- Offline plan (built 21 Dec 2026)
- Digi Udyog
- 0036_sponsored.sql
- Monetisation plan: plans, payments, revenue, sponsored items
- ItemArt.tsx
- Backend notes (Supabase)
- Product
- adm3.js
- DESIGN.md — Digi Udyog v3 ("Clean counter")
- scripts
- core.tsx
- Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked.
- public.orders
- omnios
- a.js
- vite.config.ts
- ch.js
- Digi Udyog
- sw.js
- store/Home.tsx
- cust.ts
- tsconfig.json
- vercel.json
- V2-CLASSES.md
- Pic
- `/v2` rebuilt from zero (22 Dec 2026)
- orders.ts
- Design rules: no screen may look made by AI
- custText.ts
- Merchant walkthrough — simulated, not real feedback
- Second look at `/v2`: three rounds (21–22 Dec 2026)
- order-push/index.ts
- hear/index.ts
- Adverts.tsx
- Digi Udyog: the product in one file
- ui1/index.ts
- common.tsx
- Next steps (25 Dec 2026)
- cu.js
- push.ts
- store.tsx
- docs/revenue.md — how Digi Udyog earns
- Ctx
- useBrief
- OrderDetail
- PhonePe Business: layout facts (gathered 25 Dec 2026)
- adm2.js
- delivery.ts
- normalize.ts
- base.js
- pack.mjs
- _this
- record
- splitSize
- icons.js
- visibleInterval
- prefs.ts
- Demand
- authed
- public._flood_guard
- ic.js
- pictures/README.md
- tri/README.md
- i.js
- Shops.tsx
- Grab
- Tool
- ref_react
- screens/Orders.tsx
- public.login_fails
- OrderDetail
- delivery.ts
- commands.ts
- listen
- offlineQueue.test.ts
- Orders
- useOrderMoves
- ask
- KEY
- logo.ts
- visibleInterval
- savedLang
- Clip
- Rec

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 183 edges
2. `Tap()` - 136 edges
3. `navigate()` - 122 edges
4. `public.stores` - 118 edges
5. `useT()` - 110 edges
6. `rupees()` - 99 edges
7. `public.items` - 97 edges
8. `errorFx()` - 96 edges
9. `successFx()` - 95 edges
10. `call()` - 89 edges

## Surprising Connections (you probably didn't know these)
- `The gaps` --references--> `loadShop()`  [INFERRED]
  docs/offline-plan.md → app/src/lib/shop.ts
- `ask()` --indirect_call--> `KEY()`  [INFERRED]
  supabase/functions/understand/index.ts → app/src/voice/flavour.ts
- `useDelivery()` --indirect_call--> `staff()`  [INFERRED]
  app/src/lib/delivery.ts → supabase/functions/login/index.ts
- `undo()` --indirect_call--> `old()`  [INFERRED]
  docs/design-source/merchant-home/tri/k.js → app/src/screens/desk/parts.tsx
- `save()` --indirect_call--> `billLinePayload()`  [INFERRED]
  app/src/screens/Voice.tsx → app/src/voice/draft.ts

## Import Cycles
- None detected.

## Communities (162 total, 42 thin omitted)

### Community 0 - "public.items"
Cohesion: 0.05
Nodes (69): public.day_summary(), customers_name, public.add_stock(), public.bill_lines, public.bills, public._customer(), public.customer_balances, public.customers (+61 more)

### Community 1 - "rupees"
Cohesion: 0.07
Nodes (48): itemName(), back(), Period, PeriodBar(), PeriodKey, periodOf(), rangeInstants(), NotFound() (+40 more)

### Community 2 - "shop.ts"
Cohesion: 0.08
Nodes (49): attach(), Boot, bootAt(), BootRaw, fetchBoot(), findCustomer(), loadShop(), num() (+41 more)

### Community 3 - "public.stores"
Cohesion: 0.07
Nodes (56): public.stores, payments_campaign_idx, payments_paid_on_idx, payments_store_idx, public.app_settings, public.audit_log, public.discounts, public.next_receipt_no() (+48 more)

### Community 4 - "useT"
Cohesion: 0.06
Nodes (53): nameHit(), priceOf(), ShopMatchable, billText(), LivePreview(), opened(), addOne(), applyMatch() (+45 more)

### Community 5 - "universe.ts"
Cohesion: 0.04
Nodes (67): pub, SItem, src, add(), aliasesOf(), autoHi(), build(), buildRow() (+59 more)

### Community 6 - "navigate"
Cohesion: 0.09
Nodes (42): NetNote(), useOnline(), useQueued(), navigate(), PlanCard, Actions(), Bills(), Brief (+34 more)

### Community 7 - "k.js"
Cohesion: 0.08
Nodes (16): BILL, DUE, im(), kul(), L(), LOW, LOW9, NEW (+8 more)

### Community 8 - "Store.tsx"
Cohesion: 0.19
Nodes (11): catalogIndex(), Matchable, MatchIndex, Best, isOwn(), PickContext, recentOf(), recentSet (+3 more)

### Community 9 - "desk/Money.tsx"
Cohesion: 0.05
Nodes (73): Billing, CYCLE, Discounts(), Due, LIMITS, OPEN_LIMIT, PAID_PLANS, PaidRow (+65 more)

### Community 10 - "Today.tsx"
Cohesion: 0.10
Nodes (38): Chart(), active(), add(), before(), daily(), M, MEASURES, n() (+30 more)

### Community 11 - "public.messages"
Cohesion: 0.21
Nodes (13): public.shop_rev, public._touch(), messages_store_idx, messages_unread_idx, public.admin_inbox(), public.admin_message(), public.admin_thread(), public.inbox() (+5 more)

### Community 12 - "parse.ts"
Cohesion: 0.05
Nodes (69): matchName(), unitOf(), DEV_DIGITS, ENG_ONES, ENG_TENS, FRACTION, isNumberWord(), MULT (+61 more)

### Community 13 - "public.usage_events"
Cohesion: 0.06
Nodes (53): public.admin_analytics2(), public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.usage_events, public.device_ping(), public.device_revoke() (+45 more)

### Community 14 - "App.tsx"
Cohesion: 0.10
Nodes (39): AllReceipts, AskedList, Aur, Bags, BillDetail, Bills, Damage, DeadStock (+31 more)

### Community 15 - "HomeActs.tsx"
Cohesion: 0.14
Nodes (14): Shop, PACKS, L(), P(), fullShop(), TestShop, NOISE, lines() (+6 more)

### Community 16 - "Voice.tsx"
Cohesion: 0.06
Nodes (52): MicProps, hear(), hearOn(), markClash(), offUntil(), Customer, shopNow(), setJust() (+44 more)

### Community 17 - "main.tsx"
Cohesion: 0.12
Nodes (10): Safe, report(), safePath(), sent, watchErrors(), worth(), DESK, V4 (+2 more)

### Community 18 - "build-universe.mjs"
Cohesion: 0.08
Nodes (25): aliasEnc(), align(), body, CH(), dedupe(), dedupeV(), ens, hash (+17 more)

### Community 19 - "m.js"
Cohesion: 0.12
Nodes (23): AL, cats(), CK(), CT, EX, G, Ghi, head() (+15 more)

### Community 20 - "errorFx"
Cohesion: 0.07
Nodes (81): askPick(), askText(), pushAsk(), toast(), buzz(), errorFx(), successFx(), tapFx() (+73 more)

### Community 21 - "useLoad"
Cohesion: 0.05
Nodes (87): num(), Adverts(), Results(), At, NAV, DAY, Help(), WORDS (+79 more)

### Community 22 - "call"
Cohesion: 0.12
Nodes (25): csvCell(), fullTime(), saveFile(), Browse, Data(), csv(), label(), RowDrawer() (+17 more)

### Community 23 - "OrderStatus.tsx"
Cohesion: 0.11
Nodes (45): BILL_T, BillCard(), BillData, BillLine, billMessage(), CAT, L3, units (+37 more)

### Community 24 - "public.save_bill"
Cohesion: 0.08
Nodes (18): public.open_flags(), public.pay_udhaar(), public.resolve_flag(), public.save_bill(), public.sync_flags, sync_flags_open_idx, udhaar_store_client_key_uq, public._lines_key() (+10 more)

### Community 25 - "adm.js"
Cohesion: 0.10
Nodes (20): CO, D, feed, FN, HB, hl(), HR, k() (+12 more)

### Community 26 - "app.js"
Cohesion: 0.09
Nodes (34): B(), b1, b2, base(), chips, day(), day0(), dn (+26 more)

### Community 27 - "build-aisles.mjs"
Cohesion: 0.13
Nodes (18): AISLE, aisle(), all, by, FLAVOUR, guess(), has, { items } (+10 more)

### Community 28 - "public.orders"
Cohesion: 0.05
Nodes (50): public.bill_customer(), public.customer_edit_order(), public.order_line_available(), public.request_item(), public.stock_moves, bill_lines_bill_id_idx, bill_lines_item_id_idx, bills_customer_id_idx (+42 more)

### Community 29 - "mh.js"
Cohesion: 0.15
Nodes (16): cats(), CT, G, Ghi, HK, home(), L1, L2() (+8 more)

### Community 30 - "listen"
Cohesion: 0.16
Nodes (13): addSegment(), combineAlternatives(), key(), all(), ListenError, makeStabiliser(), lcp(), NOTHING_STOP (+5 more)

### Community 31 - "splitSize"
Cohesion: 0.22
Nodes (14): buildFind(), Doc, far(), find(), fit(), Found, keyOf(), sizeKey() (+6 more)

### Community 32 - "assistant.ts"
Cohesion: 0.14
Nodes (20): addDays(), entity(), EXAMPLES, HI, Intent, iso(), lastDays(), NUMW (+12 more)

### Community 33 - "0041_pilot_tools.sql"
Cohesion: 0.07
Nodes (42): public.pay_supplier(), supplier_entries_supplier_id_idx, public.ask_supplier_due(), asked_items_item_idx, asked_items_store_idx, damage_items_item_idx, damage_items_store_idx, damage_items_supplier_idx (+34 more)

### Community 34 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 35 - "core.tsx"
Cohesion: 0.05
Nodes (63): A2, An, Analytics(), Daily(), DAYS, Deep(), Heat(), hr() (+55 more)

### Community 36 - "package.json"
Cohesion: 0.14
Nodes (19): dependencies, @fontsource/anek-devanagari@^5.3.1, @fontsource/ibm-plex-sans-devanagari@^5.3.1, @fontsource-variable/figtree@^5.3.1, preact@^11.3.0, qrcode@^1.5.4, @supabase/postgrest-js@^2.119.2, @supabase/supabase-js@^2.119.2 (+11 more)

### Community 37 - "Tap"
Cohesion: 0.08
Nodes (45): NumberSheet(), speechSupported(), useStore(), Caught, caughtFrom(), daysSince(), ItemCatcher(), payloadOf() (+37 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 40 - "Voice.tsx"
Cohesion: 0.06
Nodes (73): Done(), Icon(), AskHost(), BottomBar(), tab(), EmptyText(), FlowBar(), HomeBtn() (+65 more)

### Community 42 - "Desk.tsx"
Cohesion: 0.12
Nodes (19): DELIVERY, Act, Find(), fromHash(), Shell(), go(), open(), Places() (+11 more)

### Community 43 - "admin/index.ts"
Cohesion: 0.15
Nodes (8): BAG_STATUS, BROWSE, cors, db, fail(), json(), rpc(), toCsv()

### Community 44 - "Pricing plan"
Cohesion: 0.10
Nodes (21): 10.1 What is real today (checked in the code), 10.2 The weakest points (advisor view), 10.3 Rules proposed (to confirm), 10.4 Owner answers (16 Dec), 10. Subscription details: plan for when payments switch on (16 Dec 2026) — NOT BUILT, 1. What each shop costs us (so price never loses money), 2. Plans we tested, 3. Three very different merchants (simulated reactions) (+13 more)

### Community 45 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint@^10.17.0, @types/qrcode@^1.5.5, @types/react@^19.1.2, @types/react-dom@^19.1.2, typescript@~6.0.0, vite@^8.4.5, vitest@^5.1.2 (+6 more)

### Community 47 - "0049_shop_tools.sql"
Cohesion: 0.07
Nodes (26): public.add_customer(), public.briefing(), public._customer(), public.order_action(), public.public_balance(), public.request_bags(), public.set_bill_lang(), public.set_stock() (+18 more)

### Community 48 - "ReviewScreen"
Cohesion: 0.35
Nodes (12): enqueue(), enqueueBill(), flushQueue(), mark(), QKind, queuedCount(), read(), retryStuck() (+4 more)

### Community 49 - "screens/Orders.tsx"
Cohesion: 0.10
Nodes (27): AdminLogin(), submit(), call(), CreateStore(), Export(), get(), Brand, Campaign (+19 more)

### Community 50 - "login/index.ts"
Cohesion: 0.31
Nodes (14): cors, deviceHash(), insert(), json(), legacyPassword(), login(), rest(), sessionIdOf() (+6 more)

### Community 51 - "supabase.ts"
Cohesion: 0.07
Nodes (37): Rider, AuthEvent, db, FnResult, Listener, listeners, StorageResult, supabase (+29 more)

### Community 52 - "Distributor side: agreed plan (nothing built yet)"
Cohesion: 0.22
Nodes (9): Data (new tables, all with row-level security), Decided by the owner, Distributor side: agreed plan (nothing built yet), Goal, Later, Risks, Start signal, Version 1, step by step (+1 more)

### Community 53 - "Online shop: how it works"
Cohesion: 0.18
Nodes (11): Built on 25 Dec 2026 (migration 0058), Home delivery: built in part, HIDDEN (25 Dec 2026, migrations 0060 to 0063), How customers find it, Online shop: how it works, Order of work, Plan: the full order, step by step (25 Dec 2026; mostly built, see above), Reaching the shop without the QR (25 Dec 2026, migration 0059), The flow we want (+3 more)

### Community 55 - "understand/index.ts"
Cohesion: 0.17
Nodes (10): ask(), cors, json(), KHATA_SCHEMA, log(), RECEIPT_SCHEMA, sarvamText(), SCHEMA (+2 more)

### Community 56 - "ui2/Home.tsx"
Cohesion: 0.07
Nodes (43): Owner(), Chips(), SortBy(), All, KEEP, Mark, markedAt(), read() (+35 more)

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
Cohesion: 0.22
Nodes (16): public.my_sponsored(), public.sponsor_brands, public.sponsor_campaign_items, public.sponsor_campaigns, public.sponsor_events, public.sponsor_store_optouts, public._sponsored(), public.store_public() (+8 more)

### Community 61 - "Monetisation plan: plans, payments, revenue, sponsored items"
Cohesion: 0.20
Nodes (9): 0. Owner answers (20 Dec) that change the brief, 1. Conflicts with the code (and what I'll do), 2. Data model (migrations 0032–0036, additive, safe to re-run, RLS on all), 3. Edge functions, 4. Screens, 5. Entitlement map (as built on 20 Dec; today's limits are in docs/pricing.md), 6. Build order (app keeps working after each step), 7. Risks [judgement] (+1 more)

### Community 62 - "ItemArt.tsx"
Cohesion: 0.13
Nodes (18): other(), AISLE, Art(), artOf(), BY_CAT, CAT, DRAW, GRAIN (+10 more)

### Community 63 - "Backend notes (Supabase)"
Cohesion: 0.14
Nodes (14): Added on 24 Dec 2026 (0048–0053), Added on 25 Dec 2026 (0060), Admin edge function (send `{action, ...}` with the admin's bearer token), Assumptions and risks, Backend notes (Supabase), Fast gates (0038, 21 Dec), How to apply (history: first rollout of 0014–0018), Login lockout (+6 more)

### Community 64 - "Product"
Cohesion: 0.22
Nodes (8): Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose, Users

### Community 65 - "adm3.js"
Cohesion: 0.13
Nodes (14): IN, kk(), MM, OR, phs, RD, S10, S11 (+6 more)

### Community 67 - "DESIGN.md — Digi Udyog v3 ("Clean counter")"
Cohesion: 0.29
Nodes (7): Colour, DESIGN.md — Digi Udyog v3 ("Clean counter"), Motion, Principles (what made it pass), Screens (built), Shape & touch, Type

### Community 69 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, preview, test, universe

### Community 70 - "core.tsx"
Cohesion: 0.08
Nodes (29): Admin(), adb, signOut(), useAdmin(), Dashboard(), act(), refresh(), fromHash() (+21 more)

### Community 71 - "Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked."
Cohesion: 0.12
Nodes (16): 23 Dec 2026: shop app round, 24 Dec 2026: all three sides redesigned again (owner), 24 Dec 2026, evening (owner), 24 Dec 2026, later the same day (owner), 25 Dec 2026, evening (owner), 25 Dec 2026, night (owner), Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked., Login security (23 Nov 2026) (+8 more)

### Community 73 - "public.orders"
Cohesion: 0.07
Nodes (41): public._may(), public._staff_guard(), public.staff_list(), public.staff_owner(), public.staff_set(), public.store_staff, staff_items, staff_stores (+33 more)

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
Cohesion: 0.25
Nodes (7): Commands (run in `app/`), Digi Udyog, Not obvious from the code, Saving usage (owner's priority), Shipping, Standing reminder (owner), Working style

### Community 81 - "store/Home.tsx"
Cohesion: 0.10
Nodes (39): Tab, Cart, Item, units, hourText(), T, logoUrl(), useWide() (+31 more)

### Community 82 - "cust.ts"
Cohesion: 0.09
Nodes (49): LANGS, addMine(), addShop(), cartKey(), CAT, get(), getJson(), itemsWord() (+41 more)

### Community 93 - "Pic"
Cohesion: 0.15
Nodes (25): hit(), price(), saveSearches(), catOf(), Basket(), mostOf(), Usual(), Again() (+17 more)

### Community 94 - "`/v2` rebuilt from zero (22 Dec 2026)"
Cohesion: 0.29
Nodes (7): Measured, Real feedback from the owner, same day, Round 1: three quiet sketches, Round 2 and 3: objections and fixes, Scores [guessing], Second round of real feedback from the owner (22 Dec 2026), `/v2` rebuilt from zero (22 Dec 2026)

### Community 95 - "orders.ts"
Cohesion: 0.13
Nodes (19): Alert, arrivals, check(), countPhones(), Counts, counts, L3, noShows() (+11 more)

### Community 96 - "Design rules: no screen may look made by AI"
Cohesion: 0.20
Nodes (10): Admin, `/v2/admin` (`app/src/screens/desk/desk.css`), Customer pages, `/s /o /b /k` (`app/src/ui2/customer.css`), Design rules: no screen may look made by AI, Do instead, First look, `/v2`, Measures every screen must pass, Never use, Shopkeeper app, `/` (`app/src/ui2/shop.css`) (+2 more)

### Community 97 - "custText.ts"
Cohesion: 0.08
Nodes (28): addSearch(), changedPrices(), Seen, at(), CAT, CAT_GROUPS, CAT_ORDER, CATS (+20 more)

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
Cohesion: 0.15
Nodes (15): Brand, Campaign, Form(), save(), Item, Known, List, nameOf() (+7 more)

### Community 103 - "Digi Udyog: the product in one file"
Cohesion: 0.25
Nodes (8): Digi Udyog: the product in one file, Later, Others in this field, Risks, The idea, The item list ("Universe"), The problem, Words

### Community 104 - "ui1/index.ts"
Cohesion: 0.17
Nodes (6): @fontsource/hanken-grotesk@^5.3.0, @fontsource/martel-sans@^5.3.1, @fontsource/mukta@^5.3.0, @fontsource/hanken-grotesk, @fontsource/martel-sans, @fontsource/mukta

### Community 106 - "common.tsx"
Cohesion: 0.10
Nodes (40): PlusNote(), rsPaise(), usePlusPrice(), Say, useL(), downs, offerFor(), PlanInfo (+32 more)

### Community 107 - "Next steps (25 Dec 2026)"
Cohesion: 0.29
Nodes (7): In work: start here in a new chat, Later, if shops ask, Next steps (25 Dec 2026), Now, Only the owner can do, To do later: home delivery with staff accounts (all of it hidden until finished, owner 25 Dec), Waiting for the owner

### Community 108 - "cu.js"
Cohesion: 0.25
Nodes (3): add(), cd(), S

### Community 109 - "push.ts"
Cohesion: 0.35
Nodes (10): able(), keyBytes(), onIphone(), pushOff(), pushOn(), pushRefresh(), PushState, pushState() (+2 more)

### Community 110 - "store.tsx"
Cohesion: 0.16
Nodes (16): deviceKey(), deviceLabel(), LoginResult, storeLogin(), clearIfGone(), rememberShop(), shopKeys(), Ctx (+8 more)

### Community 111 - "docs/revenue.md — how Digi Udyog earns"
Cohesion: 0.50
Nodes (4): 1. Current / planned (Phase 1), 2. Future, 3. Recommended order (proposal, 23 Dec 2026; waiting for the owner), docs/revenue.md — how Digi Udyog earns

### Community 114 - "OrderDetail"
Cohesion: 0.14
Nodes (13): Admin, App(), BalancePage, BillPage, Desk, FindShop, OrderPage, StorePage (+5 more)

### Community 115 - "PhonePe Business: layout facts (gathered 25 Dec 2026)"
Cohesion: 0.18
Nodes (10): 1. Home, top to bottom (only the LEFT half of one Home shot is visible), 2. Bottom navigation (exact labels), 3. Pages, 4. Visual system, 5. Merchant reviews on layout/use, Common to the apps [inf], Google Pay for Business (G = https://apps.apple.com/in/app/google-pay-for-business/id6475613159), Paytm for Business (B = https://apps.apple.com/in/app/paytm-for-business/id1351301966) (+2 more)

### Community 116 - "adm2.js"
Cohesion: 0.29
Nodes (5): DUE, MH, S5, S6, S8

### Community 117 - "delivery.ts"
Cohesion: 0.29
Nodes (7): rpc, agoWord(), Err, Kind, Twin, twinOf(), twinText()

### Community 119 - "normalize.ts"
Cohesion: 0.08
Nodes (27): add(), mic(), read(), itemsIn(), BRAND_RE, BRANDS, CASE_WORDS, CaseWord (+19 more)

### Community 121 - "pack.mjs"
Cohesion: 0.10
Nodes (13): t(), {chromium}, css(), here, out, S, shot(), T (+5 more)

### Community 126 - "record"
Cohesion: 0.36
Nodes (6): record(), gated(), go(), hold(), length(), release()

### Community 127 - "splitSize"
Cohesion: 0.17
Nodes (20): Stepper(), alike(), brandsIn(), byName(), I, packsOf(), perWhole(), sizeNum() (+12 more)

### Community 129 - "visibleInterval"
Cohesion: 0.18
Nodes (10): @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.8, globals@^17.15.0, typescript-eslint@^8.76.0, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh (+2 more)

### Community 130 - "prefs.ts"
Cohesion: 0.32
Nodes (6): applyTheme(), get(), setTheme(), Theme, theme(), UNDO_MS

### Community 131 - "Demand"
Cohesion: 0.80
Nodes (5): isSure(), extendsOnly(), line(), lineOf(), same()

### Community 132 - "authed"
Cohesion: 0.29
Nodes (6): authed(), bucket(), current(), invoke(), nearExpiry(), urlOf()

### Community 134 - "public._flood_guard"
Cohesion: 0.22
Nodes (7): public.request_status(), public.hear_gate(), public.sarvam_seconds(), flood_lines, flood_orders, flood_requests, public._flood_guard()

### Community 140 - "Shops.tsx"
Cohesion: 0.13
Nodes (17): Shop, Health, HEALTH, healthOf(), COLS, digits(), K, NewShop() (+9 more)

### Community 141 - "Grab"
Cohesion: 1.00
Nodes (3): Grab(), end(), put()

### Community 143 - "ref_react"
Cohesion: 0.06
Nodes (54): OrderBell(), Banner(), Logo(), P, ShopMark(), Ask, push(), TabId (+46 more)

### Community 145 - "screens/Orders.tsx"
Cohesion: 0.16
Nodes (19): backWord(), minsLeft(), whenBy(), Alt, atHome(), BAR, COLS, OLine (+11 more)

### Community 146 - "public.login_fails"
Cohesion: 0.48
Nodes (6): login_alerts_store_idx, login_fails_code_at_idx, login_fails_dev_idx, public.login_alerts, public.login_fails, public.recent_login_alerts()

### Community 147 - "OrderDetail"
Cohesion: 0.15
Nodes (20): packedOf(), savePacked(), ticks(), LineSheet(), save(), set(), lineTot(), lname() (+12 more)

### Community 148 - "delivery.ts"
Cohesion: 0.24
Nodes (10): BACK, DState, loadDelivery(), mapUrl(), setDelivery(), Staff, subs, tell() (+2 more)

### Community 149 - "commands.ts"
Cohesion: 0.29
Nodes (9): hi(), norm(), DROP, flat(), itemsSaid(), isDrop(), keepNum(), Rule (+1 more)

### Community 150 - "listen"
Cohesion: 0.39
Nodes (6): say(), listen(), commit(), finish(), startOne(), text()

### Community 152 - "offlineQueue.test.ts"
Cohesion: 0.29
Nodes (5): billTotal(), pendingEffects(), Queued, queued, rpc

### Community 153 - "Orders"
Cohesion: 0.39
Nodes (8): orderCode(), stageOf(), initials(), Orders(), list(), load(), reqStatus(), take()

### Community 154 - "useOrderMoves"
Cohesion: 0.46
Nodes (8): refreshOrders(), useOrderMoves(), accept(), later(), move(), own(), run(), send()

### Community 155 - "ask"
Cohesion: 0.29
Nodes (7): format(), when(), hour(), num(), ask(), mic(), qty()

### Community 156 - "KEY"
Cohesion: 0.33
Nodes (7): cached, refresh(), save(), schedule(), session, toggle(), KEY()

### Community 157 - "logo.ts"
Cohesion: 0.40
Nodes (3): SUPABASE_KEY, SUPABASE_URL, makeLogo()

### Community 158 - "visibleInterval"
Cohesion: 0.60
Nodes (4): visibleInterval(), start(), stop(), vis()

## Knowledge Gaps
- **42 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `loadShop()` connect `shop.ts` to `universe.ts`, `navigate`, `Voice.tsx`, `Tap`, `Voice.tsx`, `supabase.ts`, `ui2/Home.tsx`, `Offline plan (built 21 Dec 2026)`, `store/Home.tsx`, `common.tsx`, `normalize.ts`, `ref_react`, `ask`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Should `public.items` be split into smaller, more focused modules?**
  _Cohesion score 0.05326460481099656 - nodes in this community are weakly interconnected._
- **Why does `The gaps` connect `Offline plan (built 21 Dec 2026)` to `shop.ts`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Should `rupees` be split into smaller, more focused modules?**
  _Cohesion score 0.06704260651629072 - nodes in this community are weakly interconnected._
- **Should `shop.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07532467532467532 - nodes in this community are weakly interconnected._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.07017543859649122 - nodes in this community are weakly interconnected._
- **Should `useT` be split into smaller, more focused modules?**
  _Cohesion score 0.057511737089201875 - nodes in this community are weakly interconnected._