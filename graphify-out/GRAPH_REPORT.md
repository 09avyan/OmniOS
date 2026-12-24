# Graph Report - OmniOS  (2026-12-24)

## Corpus Check
- 274 files · ~276,209 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: .woff2 8, (none) 5, .ico 1)

## Summary
- 2792 nodes · 8717 edges · 114 communities (93 shown, 21 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 45 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f86eb940`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public.bills
- v2/Home.tsx
- shop.ts
- public.stores
- vitest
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
- understand
- Voice.tsx
- build-universe.mjs
- Desk.tsx
- successFx
- useLoad
- Logs.tsx
- BillCard.tsx
- normalize.ts
- core.tsx
- 0036_sponsored.sql
- build-aisles.mjs
- public.orders
- record
- speech.ts
- shopList.ts
- assistant.ts
- 0041_pilot_tools.sql
- compilerOptions
- call
- package.json
- Stock.tsx
- compilerOptions
- offlineQueue.ts
- live-only-functions.sql
- main.tsx
- Settings.tsx
- admin/index.ts
- Pricing plan (draft, 30 Nov 2026) — to be confirmed by the owner
- devDependencies
- 0049_shop_tools.sql
- supabase.ts
- call
- login/index.ts
- public.usage_events
- Distributor side: agreed plan (nothing built yet)
- Online shop: how it works
- README.md
- understand/index.ts
- eslint.config.js
- Ask-anything assistant ("Poochho") — plan
- Offline plan (built 21 Dec 2026)
- Digi Udyog
- Icon
- Monetisation plan: plans, payments, revenue, sponsored items
- ItemArt.tsx
- Backend notes (Supabase)
- Product
- public.pay_udhaar
- public.bag_orders
- DESIGN.md — Digi Udyog v3 ("Clean counter")
- scripts
- StorePage
- Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked.
- correction.ts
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
- `/v2` rebuilt from zero (22 Dec 2026)
- orders.ts
- Design rules: no screen may look made by AI
- StoreList.tsx
- Merchant walkthrough — simulated, not real feedback
- Second look at `/v2`: three rounds (21–22 Dec 2026)
- order-push/index.ts
- hear/index.ts
- Digi Udyog: the product in one file
- ui1/index.ts
- match.ts
- ShopMark.tsx
- Next steps (24 Dec 2026)
- crash.ts
- Ctx
- docs/revenue.md — how Digi Udyog earns
- Ctx
- useBrief
- Tool
- format

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 145 edges
2. `Tap()` - 118 edges
3. `useT()` - 102 edges
4. `navigate()` - 98 edges
5. `public.stores` - 91 edges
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
- `read()` --indirect_call--> `KEY()`  [INFERRED]
  app/src/lib/marks.ts → app/src/voice/flavour.ts
- `setMark()` --indirect_call--> `KEY()`  [INFERRED]
  app/src/lib/marks.ts → app/src/voice/flavour.ts
- `nameKey()` --indirect_call--> `phonKey()`  [INFERRED]
  app/src/voice/draft.ts → app/src/voice/normalize.ts

## Import Cycles
- None detected.

## Communities (114 total, 21 thin omitted)

### Community 0 - "public.bills"
Cohesion: 0.07
Nodes (66): public.admin_analytics2(), public.day_summary(), public.public_balance(), public.set_bill_lang(), customers_name, public.add_stock(), public.bill_lines, public.bills (+58 more)

### Community 1 - "v2/Home.tsx"
Cohesion: 0.09
Nodes (37): useNewOrders(), Actions(), Bills(), Brief, CardHead(), dateLine(), dayMonth(), DAYS_HG (+29 more)

### Community 2 - "shop.ts"
Cohesion: 0.08
Nodes (48): attach(), Boot, bootAt(), BootRaw, fetchBoot(), findCustomer(), loadShop(), num() (+40 more)

### Community 3 - "public.stores"
Cohesion: 0.07
Nodes (56): public.stores, payments_campaign_idx, payments_paid_on_idx, payments_store_idx, public.app_settings, public.audit_log, public.discounts, public.next_receipt_no() (+48 more)

### Community 4 - "vitest"
Cohesion: 0.13
Nodes (12): L(), P(), TestShop, NOISE, lines(), read(), idx, known (+4 more)

### Community 5 - "universe.ts"
Cohesion: 0.08
Nodes (43): pub, SItem, src, aliasesOf(), autoHi(), build(), fetchFile(), fetchPointer() (+35 more)

### Community 6 - "navigate"
Cohesion: 0.05
Nodes (72): Chips(), SortBy(), rangeInstants(), nameHit(), All, KEEP, Mark, markedAt() (+64 more)

### Community 7 - "Voice.tsx"
Cohesion: 0.07
Nodes (40): Customer, priceOf(), opened(), addOne(), applyMatch(), billLinePayload(), caseSize(), customItem() (+32 more)

### Community 8 - "Hisaab.tsx"
Cohesion: 0.07
Nodes (44): itemName(), back(), Period, PeriodBar(), PeriodKey, periodOf(), historyFrom(), share() (+36 more)

### Community 9 - "Money.tsx"
Cohesion: 0.05
Nodes (77): Billing, CYCLE, Discounts(), Due, LIMITS, OPEN_LIMIT, PAID_PLANS, PaidRow (+69 more)

### Community 10 - "Today.tsx"
Cohesion: 0.11
Nodes (31): Chart(), active(), add(), before(), daily(), M, MEASURES, n() (+23 more)

### Community 11 - "App"
Cohesion: 0.12
Nodes (14): Admin, App(), BalancePage, BillPage, Desk, OrderPage, StorePage, ToastHost() (+6 more)

### Community 12 - "parse.ts"
Cohesion: 0.07
Nodes (52): unitOf(), isNumberWord(), readNumber(), small(), ADDRESS, baseAmt(), cleanName(), CUSTOMER_TAIL (+44 more)

### Community 13 - "anon"
Cohesion: 0.08
Nodes (34): public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.device_ping(), public.device_revoke(), public.login_attempts, public.my_store_id() (+26 more)

### Community 14 - "App.tsx"
Cohesion: 0.10
Nodes (37): AllReceipts, AskedList, Aur, Bags, BillDetail, Bills, Damage, DeadStock (+29 more)

### Community 15 - "common.tsx"
Cohesion: 0.09
Nodes (39): PlusNote(), rsPaise(), usePlusPrice(), useL(), offerFor(), PlanInfo, refreshPlan(), subs (+31 more)

### Community 16 - "understand"
Cohesion: 0.09
Nodes (26): Clip, hear(), hearOn(), markClash(), offUntil(), start(), live(), viaSarvam() (+18 more)

### Community 17 - "Voice.tsx"
Cohesion: 0.09
Nodes (48): billMessage(), MicProps, Sheet(), UpiQr(), UpiSheet(), rupees(), enqueuePay(), isOffline() (+40 more)

### Community 18 - "build-universe.mjs"
Cohesion: 0.08
Nodes (25): aliasEnc(), align(), body, CH(), dedupe(), dedupeV(), ens, hash (+17 more)

### Community 19 - "Desk.tsx"
Cohesion: 0.08
Nodes (33): Act, At, Desk(), Find(), fromHash(), NAV, Shell(), go() (+25 more)

### Community 20 - "successFx"
Cohesion: 0.08
Nodes (51): toast(), errorFx(), successFx(), makeLogo(), invalidateShop(), markDirty(), BillDetail(), load() (+43 more)

### Community 21 - "useLoad"
Cohesion: 0.05
Nodes (83): num(), Adverts(), Results(), ItemSetup(), Picker(), own(), Collect(), Income() (+75 more)

### Community 22 - "Logs.tsx"
Cohesion: 0.12
Nodes (24): csvCell(), fullTime(), saveFile(), Browse, csv(), label(), RowDrawer(), ShopRef (+16 more)

### Community 23 - "BillCard.tsx"
Cohesion: 0.12
Nodes (37): BILL_T, BillCard(), BillData, BillLine, CAT, L3, units, withVariant() (+29 more)

### Community 24 - "normalize.ts"
Cohesion: 0.06
Nodes (39): add(), mic(), read(), itemsIn(), BRAND_RE, BRANDS, CASE_WORDS, CaseWord (+31 more)

### Community 25 - "core.tsx"
Cohesion: 0.08
Nodes (32): Admin(), adb, Shop, signOut(), useAdmin(), Dashboard(), act(), refresh() (+24 more)

### Community 26 - "0036_sponsored.sql"
Cohesion: 0.14
Nodes (22): public.customer_edit_order(), public.request_item(), public.my_sponsored(), public.place_order(), public.sponsor_brands, public.sponsor_campaign_items, public.sponsor_campaigns, public.sponsor_event() (+14 more)

### Community 27 - "build-aisles.mjs"
Cohesion: 0.13
Nodes (18): AISLE, aisle(), all, by, FLAVOUR, guess(), has, { items } (+10 more)

### Community 28 - "public.orders"
Cohesion: 0.07
Nodes (36): public.order_line_available(), public.request_status(), bill_lines_bill_id_idx, bill_lines_item_id_idx, bills_customer_id_idx, bills_order_id_idx, item_aliases_item_id_idx, item_requests_item_id_idx (+28 more)

### Community 29 - "record"
Cohesion: 0.36
Nodes (6): record(), gated(), go(), hold(), length(), release()

### Community 30 - "speech.ts"
Cohesion: 0.10
Nodes (21): say(), addSegment(), combineAlternatives(), key(), listen(), all(), commit(), finish() (+13 more)

### Community 31 - "shopList.ts"
Cohesion: 0.14
Nodes (25): alike(), brandsIn(), byName(), I, packsOf(), perWhole(), sizeNum(), splitSize() (+17 more)

### Community 32 - "assistant.ts"
Cohesion: 0.09
Nodes (31): addDays(), entity(), EXAMPLES, HI, hi(), Intent, iso(), lastDays() (+23 more)

### Community 33 - "0041_pilot_tools.sql"
Cohesion: 0.07
Nodes (40): public.pay_supplier(), supplier_entries_supplier_id_idx, public.ask_supplier_due(), asked_items_item_idx, asked_items_store_idx, damage_items_item_idx, damage_items_store_idx, damage_items_supplier_idx (+32 more)

### Community 34 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 35 - "call"
Cohesion: 0.05
Nodes (66): A2, An, Analytics(), Daily(), DAYS, Deep(), Heat(), hr() (+58 more)

### Community 36 - "package.json"
Cohesion: 0.14
Nodes (19): dependencies, @fontsource/anek-devanagari@^5.3.1, @fontsource/ibm-plex-sans-devanagari@^5.3.1, @fontsource-variable/figtree@^5.3.1, preact@^11.3.0, qrcode@^1.5.4, @supabase/postgrest-js@^2.119.2, @supabase/supabase-js@^2.119.2 (+11 more)

### Community 37 - "Stock.tsx"
Cohesion: 0.08
Nodes (46): NumberSheet(), askText(), Say, speechSupported(), useStore(), Caught, caughtFrom(), daysSince() (+38 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 39 - "offlineQueue.ts"
Cohesion: 0.20
Nodes (17): billTotal(), enqueue(), enqueueBill(), flushQueue(), mark(), pendingEffects(), QKind, Queued (+9 more)

### Community 40 - "live-only-functions.sql"
Cohesion: 0.13
Nodes (12): public.add_customer(), public.bill_customer(), public._customer(), public.order_action(), public.set_stock(), public.set_store_slug(), public.stock_check(), public.want_feature() (+4 more)

### Community 41 - "main.tsx"
Cohesion: 0.13
Nodes (9): applyTheme(), get(), setTheme(), Theme, theme(), UNDO_MS, DESK, iosOld (+1 more)

### Community 42 - "Settings.tsx"
Cohesion: 0.19
Nodes (13): ShopMark(), buzz(), notifyFx(), setSound(), soundEnabled(), tapFx(), tone(), clearPlanCache() (+5 more)

### Community 43 - "admin/index.ts"
Cohesion: 0.15
Nodes (8): BAG_STATUS, BROWSE, cors, db, fail(), json(), rpc(), toCsv()

### Community 44 - "Pricing plan (draft, 30 Nov 2026) — to be confirmed by the owner"
Cohesion: 0.11
Nodes (18): 10.1 What is real today (checked in the code), 10.2 The weakest points (advisor view), 10.3 Rules proposed (to confirm), 10.4 Owner answers (16 Dec), 10. Subscription details: plan for when payments switch on (16 Dec 2026) — NOT BUILT, 1. What each shop costs us (so price never loses money), 2. Plans we tested, 3. Three very different merchants (simulated reactions) (+10 more)

### Community 45 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint@^10.17.0, @types/qrcode@^1.5.5, @types/react@^19.1.2, @types/react-dom@^19.1.2, typescript@~6.0.0, vite@^8.4.5, vitest@^5.1.2 (+6 more)

### Community 47 - "0049_shop_tools.sql"
Cohesion: 0.14
Nodes (16): item_codes_code, item_codes_item, line_cost, public.code_guess(), public.code_save(), public.codes_all(), public.expiries, public.expiry_done() (+8 more)

### Community 48 - "supabase.ts"
Cohesion: 0.13
Nodes (17): authed(), AuthEvent, bucket(), current(), db, FnResult, invoke(), Listener (+9 more)

### Community 49 - "call"
Cohesion: 0.10
Nodes (27): AdminLogin(), submit(), call(), CreateStore(), Export(), get(), Brand, Campaign (+19 more)

### Community 50 - "login/index.ts"
Cohesion: 0.31
Nodes (14): cors, deviceHash(), insert(), json(), legacyPassword(), login(), rest(), sessionIdOf() (+6 more)

### Community 51 - "public.usage_events"
Cohesion: 0.12
Nodes (15): public.briefing(), public.request_bags(), public.usage_events, bills_created_idx, public.admin_overview(), public.admin_shop_detail(), public.admin_shops_list(), public.admin_usage_summary() (+7 more)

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

### Community 60 - "Icon"
Cohesion: 0.06
Nodes (70): OrderBell(), Owner(), Icon(), Logo(), P, NetNote(), Ask, AskHost() (+62 more)

### Community 61 - "Monetisation plan: plans, payments, revenue, sponsored items"
Cohesion: 0.20
Nodes (9): 0. Owner answers (20 Dec) that change the brief, 1. Conflicts with the code (and what I'll do), 2. Data model (migrations 0032–0036, additive, safe to re-run, RLS on all), 3. Edge functions, 4. Screens, 5. Entitlement map (as built on 20 Dec; today's limits are in docs/pricing.md), 6. Build order (app keeps working after each step), 7. Risks [judgement] (+1 more)

### Community 62 - "ItemArt.tsx"
Cohesion: 0.11
Nodes (19): AISLE, AisleArt(), Art(), artOf(), BY_CAT, CAT, DRAW, GRAIN (+11 more)

### Community 63 - "Backend notes (Supabase)"
Cohesion: 0.14
Nodes (13): Added on 24 Dec 2026 (0048–0052), Admin edge function (send `{action, ...}` with the admin's bearer token), Assumptions and risks, Backend notes (Supabase), Fast gates (0038, 21 Dec), How to apply (history: first rollout of 0014–0018), Login lockout, Money (0032–0037) (+5 more)

### Community 64 - "Product"
Cohesion: 0.22
Nodes (8): Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose, Users

### Community 65 - "public.pay_udhaar"
Cohesion: 0.23
Nodes (6): public.open_flags(), public.pay_udhaar(), public.resolve_flag(), public.sync_flags, sync_flags_open_idx, udhaar_store_client_key_uq

### Community 66 - "public.bag_orders"
Cohesion: 0.21
Nodes (14): bag_order_lines_order_idx, bag_order_lines_product_idx, bag_orders_status_idx, bag_orders_store_idx, public.bag_order_lines, public.bag_orders, public.bag_products, public.cancel_bag_order() (+6 more)

### Community 67 - "DESIGN.md — Digi Udyog v3 ("Clean counter")"
Cohesion: 0.29
Nodes (7): Colour, DESIGN.md — Digi Udyog v3 ("Clean counter"), Motion, Principles (what made it pass), Screens (built), Shape & touch, Type

### Community 69 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, preview, test, universe

### Community 70 - "StorePage"
Cohesion: 0.16
Nodes (23): Shelf(), arrow(), StorePage(), addMany(), back(), catLabel(), catPic(), catPics() (+15 more)

### Community 71 - "Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked."
Cohesion: 0.15
Nodes (13): 23 Dec 2026: shop app round, 24 Dec 2026: all three sides redesigned again (owner), 24 Dec 2026, later the same day (owner), Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked., Login security (23 Nov 2026), Money (20–21 Dec 2026, owner), Offline (21 Dec 2026, owner), Pilot plans and tools (22 Dec 2026, owner) (+5 more)

### Community 73 - "correction.ts"
Cohesion: 0.39
Nodes (7): correctionRest(), isConfirm(), NEG, removeRest(), SKIP, words(), YES

### Community 74 - "omnios"
Cohesion: 0.33
Nodes (5): build, ports, restart, services, omnios

### Community 76 - "store.tsx"
Cohesion: 0.25
Nodes (11): deviceKey(), deviceLabel(), LoginResult, storeLogin(), Ctx, due(), logUsage(), State (+3 more)

### Community 78 - "Adverts.tsx"
Cohesion: 0.15
Nodes (15): Brand, Campaign, Form(), save(), Item, Known, List, nameOf() (+7 more)

### Community 79 - "Digi Udyog"
Cohesion: 0.33
Nodes (5): Commands (run in `app/`), Digi Udyog, Not obvious from the code, Shipping, Working style

### Community 81 - "public._flood_guard"
Cohesion: 0.20
Nodes (6): public.hear_gate(), public.sarvam_seconds(), flood_lines, flood_orders, flood_requests, public._flood_guard()

### Community 82 - "Store.tsx"
Cohesion: 0.08
Nodes (44): addMine(), airy(), Cart, cartKey(), CAT, catalogOf(), get(), getJson() (+36 more)

### Community 93 - "screens/Orders.tsx"
Cohesion: 0.11
Nodes (42): NotFound(), orderCode(), packedOf(), refreshOrders(), stageOf(), onIphone(), AcceptSheet(), BAR (+34 more)

### Community 94 - "`/v2` rebuilt from zero (22 Dec 2026)"
Cohesion: 0.29
Nodes (7): Measured, Real feedback from the owner, same day, Round 1: three quiet sketches, Round 2 and 3: objections and fixes, Scores [guessing], Second round of real feedback from the owner (22 Dec 2026), `/v2` rebuilt from zero (22 Dec 2026)

### Community 95 - "orders.ts"
Cohesion: 0.08
Nodes (36): arrivals, check(), countPhones(), Counts, counts, L3, minsLeft(), noShows() (+28 more)

### Community 96 - "Design rules: no screen may look made by AI"
Cohesion: 0.20
Nodes (10): Admin, `/v2/admin` (`app/src/screens/desk/desk.css`), Customer pages, `/s /o /b /k` (`app/src/ui2/customer.css`), Design rules: no screen may look made by AI, Do instead, First look, `/v2`, Measures every screen must pass, Never use, Shopkeeper app, `/` (`app/src/ui2/shop.css`) (+2 more)

### Community 97 - "StoreList.tsx"
Cohesion: 0.19
Nodes (18): Stepper(), price(), stepOf(), catOf(), Buy(), add(), basket(), cell() (+10 more)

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
Cohesion: 0.14
Nodes (10): cached, session, toggle(), KEY(), BUDGET_MIN, clean(), cors, free() (+2 more)

### Community 103 - "Digi Udyog: the product in one file"
Cohesion: 0.25
Nodes (8): Digi Udyog: the product in one file, Later, Others in this field, Risks, The idea, The item list ("Universe"), The problem, Words

### Community 104 - "ui1/index.ts"
Cohesion: 0.17
Nodes (6): @fontsource/hanken-grotesk@^5.3.0, @fontsource/martel-sans@^5.3.1, @fontsource/mukta@^5.3.0, @fontsource/hanken-grotesk, @fontsource/martel-sans, @fontsource/mukta

### Community 105 - "match.ts"
Cohesion: 0.09
Nodes (35): ask(), AiOut, askAi(), asked, likelyNames(), bigrams(), Candidate, counts (+27 more)

### Community 106 - "ShopMark.tsx"
Cohesion: 0.38
Nodes (4): SUPABASE_KEY, SUPABASE_URL, logoUrl(), Store

### Community 107 - "Next steps (24 Dec 2026)"
Cohesion: 0.40
Nodes (5): Later, if shops ask, Next steps (24 Dec 2026), Now, Only the owner can do, Waiting for the owner

### Community 108 - "crash.ts"
Cohesion: 0.43
Nodes (5): report(), safePath(), sent, watchErrors(), worth()

### Community 111 - "docs/revenue.md — how Digi Udyog earns"
Cohesion: 0.50
Nodes (4): 1. Current / planned (Phase 1), 2. Future, 3. Recommended order (proposal, 23 Dec 2026; waiting for the owner), docs/revenue.md — how Digi Udyog earns

### Community 115 - "format"
Cohesion: 0.40
Nodes (5): format(), when(), hour(), num(), qty()

## Knowledge Gaps
- **21 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `loadShop()` connect `shop.ts` to `v2/Home.tsx`, `navigate`, `understand`, `Voice.tsx`, `successFx`, `normalize.ts`, `Stock.tsx`, `Offline plan (built 21 Dec 2026)`, `Icon`, `match.ts`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Should `public.bills` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Why does `The gaps` connect `Offline plan (built 21 Dec 2026)` to `shop.ts`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Should `v2/Home.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09291521486643438 - nodes in this community are weakly interconnected._
- **Should `shop.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08311688311688312 - nodes in this community are weakly interconnected._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.06869446343130553 - nodes in this community are weakly interconnected._
- **Should `vitest` be split into smaller, more focused modules?**
  _Cohesion score 0.12631578947368421 - nodes in this community are weakly interconnected._