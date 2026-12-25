# Graph Report - OmniOS  (2026-12-25)

## Corpus Check
- 312 files · ~315,170 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 19 file(s) not represented in the graph (top: .woff2 11, (none) 5, .ico 1)

## Summary
- 3192 nodes · 9732 edges · 136 communities (105 shown, 31 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 68 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `af8c0142`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public.bills
- v2/Home.tsx
- shop.ts
- public.stores
- normalize.ts
- universe.ts
- Maal.tsx
- Voice.tsx
- Hisaab.tsx
- Money.tsx
- Today.tsx
- store/Home.tsx
- parse.ts
- anon
- App.tsx
- public.save_bill
- understand
- main.tsx
- build-universe.mjs
- m.js
- successFx
- useLoad
- Reports.tsx
- BillCard.tsx
- public.messages
- adm.js
- app.js
- build-aisles.mjs
- public.orders
- mh.js
- addSegment
- shopList.ts
- assistant.ts
- 0041_pilot_tools.sql
- compilerOptions
- call
- package.json
- ref_react
- compilerOptions
- offlineQueue.ts
- draft.ts
- Till
- Shell
- admin/index.ts
- Pricing plan (draft, 30 Nov 2026) — to be confirmed by the owner
- devDependencies
- 0049_shop_tools.sql
- supabase.ts
- Adverts.tsx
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
- adm3.js
- public.usage_events
- DESIGN.md — Digi Udyog v3 ("Clean counter")
- scripts
- StorePage
- Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked.
- match.ts
- omnios
- a.js
- vite.config.ts
- ch.js
- Digi Udyog
- sw.js
- Pic
- cust.ts
- tsconfig.json
- vercel.json
- V2-CLASSES.md
- twice.ts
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
- store.tsx
- 0013_fk_indexes.sql
- Next steps (24 Dec 2026)
- cu.js
- call
- push.ts
- docs/revenue.md — how Digi Udyog earns
- Ctx
- useBrief
- Tool
- PhonePe Business: layout facts (gathered 25 Dec 2026)
- adm2.js
- universeFinder
- vitest
- base.js
- flow.mjs
- _this
- unpacker
- linkId
- icons.js
- ref_react
- navigate
- lazyUniverse
- Sheet
- universe.test.ts
- Rec
- i.js

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 158 edges
2. `Tap()` - 118 edges
3. `navigate()` - 103 edges
4. `useT()` - 102 edges
5. `public.stores` - 99 edges
6. `rupees()` - 94 edges
7. `call()` - 89 edges
8. `public.items` - 87 edges
9. `successFx()` - 83 edges
10. `errorFx()` - 82 edges

## Surprising Connections (you probably didn't know these)
- `The gaps` --references--> `loadShop()`  [INFERRED]
  docs/offline-plan.md → app/src/lib/shop.ts
- `ask()` --indirect_call--> `KEY()`  [INFERRED]
  supabase/functions/understand/index.ts → app/src/voice/flavour.ts
- `pickLang()` --calls--> `saveLang()`  [EXTRACTED]
  app/src/screens/Store.tsx → app/src/components/Cx.tsx
- `oneItem()` --indirect_call--> `kindOf()`  [INFERRED]
  app/src/screens/Store.tsx → app/src/ui2/ItemArt.tsx
- `pics()` --calls--> `hasPhoto()`  [EXTRACTED]
  app/src/screens/store/Home.tsx → app/src/screens/store/parts.tsx

## Import Cycles
- None detected.

## Communities (136 total, 31 thin omitted)

### Community 0 - "public.bills"
Cohesion: 0.06
Nodes (74): public.add_customer(), public.bill_customer(), public._customer(), public.day_summary(), public.order_action(), public.public_balance(), public.set_bill_lang(), public.set_stock() (+66 more)

### Community 1 - "v2/Home.tsx"
Cohesion: 0.08
Nodes (47): Icon(), BottomBar(), tab(), FlowBar(), PlanCard, close(), read(), write() (+39 more)

### Community 2 - "shop.ts"
Cohesion: 0.08
Nodes (36): attach(), Boot, bootAt(), BootRaw, Customer, fetchBoot(), num(), own (+28 more)

### Community 3 - "public.stores"
Cohesion: 0.07
Nodes (55): public.stores, payments_campaign_idx, payments_paid_on_idx, payments_store_idx, public.app_settings, public.audit_log, public.discounts, public.next_receipt_no() (+47 more)

### Community 4 - "normalize.ts"
Cohesion: 0.09
Nodes (25): Segment, itemsIn(), BRAND_RE, BRANDS, CASE_WORDS, CaseWord, correct(), dec() (+17 more)

### Community 5 - "universe.ts"
Cohesion: 0.10
Nodes (31): add(), autoHi(), build(), buildRow(), fetchFile(), fetchPointer(), findInUniverse(), formsCache (+23 more)

### Community 6 - "Maal.tsx"
Cohesion: 0.08
Nodes (30): Chips(), SortBy(), NetNote(), useOnline(), useQueued(), isLow(), fetchedAt, k() (+22 more)

### Community 7 - "Voice.tsx"
Cohesion: 0.08
Nodes (39): billMessage(), MicProps, UpiQr(), enqueueBill(), newClientKey(), canUndo(), ListenError, billText() (+31 more)

### Community 8 - "Hisaab.tsx"
Cohesion: 0.06
Nodes (48): NumberSheet(), say(), back(), PeriodBar(), periodOf(), historyFrom(), loadShop(), listen() (+40 more)

### Community 9 - "Money.tsx"
Cohesion: 0.08
Nodes (48): Billing, CYCLE, Discounts(), Due, LIMITS, OPEN_LIMIT, PAID_PLANS, PaidRow (+40 more)

### Community 10 - "Today.tsx"
Cohesion: 0.13
Nodes (29): Chart(), active(), add(), before(), daily(), M, MEASURES, n() (+21 more)

### Community 11 - "store/Home.tsx"
Cohesion: 0.11
Nodes (29): at(), CAT_GROUPS, clockIn(), hourText(), STRIP, stripName(), tileName(), TIMES (+21 more)

### Community 12 - "parse.ts"
Cohesion: 0.06
Nodes (47): isSure(), extendsOnly(), line(), lineOf(), same(), unitOf(), isNumberWord(), ADDRESS (+39 more)

### Community 13 - "anon"
Cohesion: 0.10
Nodes (27): public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.device_ping(), public.device_revoke(), public.login_attempts, public.my_store_id() (+19 more)

### Community 14 - "App.tsx"
Cohesion: 0.07
Nodes (49): Admin, AllReceipts, App(), AskedList, Aur, Bags, BalancePage, BillDetail (+41 more)

### Community 15 - "public.save_bill"
Cohesion: 0.07
Nodes (22): public.open_flags(), public.pay_udhaar(), public.resolve_flag(), public.save_bill(), public.sync_flags, sync_flags_open_idx, udhaar_store_client_key_uq, public._lines_key() (+14 more)

### Community 16 - "understand"
Cohesion: 0.07
Nodes (33): Clip, hear(), hearOn(), markClash(), offUntil(), record(), gated(), go() (+25 more)

### Community 17 - "main.tsx"
Cohesion: 0.10
Nodes (14): report(), safePath(), sent, watchErrors(), worth(), applyTheme(), get(), setTheme() (+6 more)

### Community 18 - "build-universe.mjs"
Cohesion: 0.08
Nodes (25): aliasEnc(), align(), body, CH(), dedupe(), dedupeV(), ens, hash (+17 more)

### Community 19 - "m.js"
Cohesion: 0.12
Nodes (23): AL, cats(), CK(), CT, EX, G, Ghi, head() (+15 more)

### Community 20 - "successFx"
Cohesion: 0.07
Nodes (69): toast(), errorFx(), successFx(), makeLogo(), billTotal(), enqueuePay(), isOffline(), isTmp() (+61 more)

### Community 21 - "useLoad"
Cohesion: 0.06
Nodes (78): num(), useLoad(), PilotRow, Adverts(), Results(), ItemSetup(), Billing, Codes() (+70 more)

### Community 22 - "Reports.tsx"
Cohesion: 0.06
Nodes (47): csvCell(), fullTime(), saveFile(), Browse, Cell(), Data(), csv(), label() (+39 more)

### Community 23 - "BillCard.tsx"
Cohesion: 0.11
Nodes (41): BILL_T, BillCard(), BillData, BillLine, CAT, itemName(), L3, units (+33 more)

### Community 24 - "public.messages"
Cohesion: 0.11
Nodes (17): public.request_status(), public.hear_gate(), public.sarvam_seconds(), flood_lines, flood_orders, flood_requests, public._flood_guard(), messages_store_idx (+9 more)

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
Cohesion: 0.07
Nodes (44): public.customer_edit_order(), public.order_line_available(), public.request_item(), public.ask_online_orders(), public.order_status(), public.store_public(), public.my_sponsored(), public.place_order() (+36 more)

### Community 29 - "mh.js"
Cohesion: 0.15
Nodes (16): cats(), CT, G, Ghi, HK, home(), L1, L2() (+8 more)

### Community 30 - "addSegment"
Cohesion: 0.16
Nodes (11): addSegment(), combineAlternatives(), key(), all(), commit(), finish(), startOne(), text() (+3 more)

### Community 31 - "shopList.ts"
Cohesion: 0.14
Nodes (26): alike(), brandsIn(), byName(), I, packsOf(), perWhole(), sizeNum(), splitSize() (+18 more)

### Community 32 - "assistant.ts"
Cohesion: 0.09
Nodes (31): addDays(), entity(), EXAMPLES, HI, hi(), Intent, iso(), lastDays() (+23 more)

### Community 33 - "0041_pilot_tools.sql"
Cohesion: 0.07
Nodes (43): public.pay_supplier(), supplier_entries_supplier_id_idx, public.ask_supplier_due(), asked_items_item_idx, asked_items_store_idx, damage_items_item_idx, damage_items_store_idx, damage_items_supplier_idx (+35 more)

### Community 34 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 35 - "call"
Cohesion: 0.07
Nodes (46): A2, An, Analytics(), Daily(), DAYS, Deep(), Heat(), hr() (+38 more)

### Community 36 - "package.json"
Cohesion: 0.14
Nodes (19): dependencies, @fontsource/anek-devanagari@^5.3.1, @fontsource/ibm-plex-sans-devanagari@^5.3.1, @fontsource-variable/figtree@^5.3.1, preact@^11.3.0, qrcode@^1.5.4, @supabase/postgrest-js@^2.119.2, @supabase/supabase-js@^2.119.2 (+11 more)

### Community 37 - "ref_react"
Cohesion: 0.05
Nodes (73): PlusNote(), rsPaise(), usePlusPrice(), Entry, I18n, S, Say, useL() (+65 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 39 - "offlineQueue.ts"
Cohesion: 0.18
Nodes (18): enqueue(), flushQueue(), mark(), QKind, Queued, queued, queuedCount(), read() (+10 more)

### Community 40 - "draft.ts"
Cohesion: 0.07
Nodes (44): nameHit(), priceOf(), LivePreview(), Voice(), reopen(), understand(), correctionRest(), isConfirm() (+36 more)

### Community 42 - "Shell"
Cohesion: 0.06
Nodes (41): Act, adb, Shop, At, Find(), fromHash(), NAV, Shell() (+33 more)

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
Cohesion: 0.13
Nodes (18): item_codes_code, item_codes_item, line_cost, public.code_guess(), public.code_save(), public.codes_all(), public.expiries, public.expiry_add() (+10 more)

### Community 48 - "supabase.ts"
Cohesion: 0.12
Nodes (18): SUPABASE_KEY, SUPABASE_URL, authed(), AuthEvent, bucket(), current(), db, FnResult (+10 more)

### Community 49 - "Adverts.tsx"
Cohesion: 0.06
Nodes (42): loadUniverse(), universeMatchables(), Sponsored, Brand, Campaign, CampaignForm(), save(), Item (+34 more)

### Community 50 - "login/index.ts"
Cohesion: 0.31
Nodes (14): cors, deviceHash(), insert(), json(), legacyPassword(), login(), rest(), sessionIdOf() (+6 more)

### Community 51 - "public.gst_make"
Cohesion: 0.13
Nodes (5): public.briefing(), public.request_bags(), public.briefing(), public.today_summary(), public.day_close()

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
Cohesion: 0.06
Nodes (59): askText(), EmptyText(), HomeBtn(), LoadError(), TopBar(), Key, Lang, useT() (+51 more)

### Community 61 - "Monetisation plan: plans, payments, revenue, sponsored items"
Cohesion: 0.20
Nodes (9): 0. Owner answers (20 Dec) that change the brief, 1. Conflicts with the code (and what I'll do), 2. Data model (migrations 0032–0036, additive, safe to re-run, RLS on all), 3. Edge functions, 4. Screens, 5. Entitlement map (as built on 20 Dec; today's limits are in docs/pricing.md), 6. Build order (app keeps working after each step), 7. Risks [judgement] (+1 more)

### Community 62 - "ItemArt.tsx"
Cohesion: 0.13
Nodes (18): other(), AISLE, Art(), artOf(), BY_CAT, CAT, DRAW, GRAIN (+10 more)

### Community 63 - "Backend notes (Supabase)"
Cohesion: 0.14
Nodes (13): Added on 24 Dec 2026 (0048–0053), Admin edge function (send `{action, ...}` with the admin's bearer token), Assumptions and risks, Backend notes (Supabase), Fast gates (0038, 21 Dec), How to apply (history: first rollout of 0014–0018), Login lockout, Money (0032–0037) (+5 more)

### Community 64 - "Product"
Cohesion: 0.22
Nodes (8): Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose, Users

### Community 65 - "adm3.js"
Cohesion: 0.13
Nodes (14): IN, kk(), MM, OR, phs, RD, S10, S11 (+6 more)

### Community 66 - "public.usage_events"
Cohesion: 0.08
Nodes (35): public.admin_analytics2(), public.usage_events, bag_order_lines_order_idx, bag_order_lines_product_idx, bag_orders_status_idx, bag_orders_store_idx, public.bag_order_lines, public.bag_orders (+27 more)

### Community 67 - "DESIGN.md — Digi Udyog v3 ("Clean counter")"
Cohesion: 0.29
Nodes (7): Colour, DESIGN.md — Digi Udyog v3 ("Clean counter"), Motion, Principles (what made it pass), Screens (built), Shape & touch, Type

### Community 69 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, preview, test, universe

### Community 70 - "StorePage"
Cohesion: 0.16
Nodes (19): cartKey(), kept(), readCart(), readSeen(), saveCart(), again(), StorePage(), add() (+11 more)

### Community 71 - "Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked."
Cohesion: 0.14
Nodes (14): 23 Dec 2026: shop app round, 24 Dec 2026: all three sides redesigned again (owner), 24 Dec 2026, evening (owner), 24 Dec 2026, later the same day (owner), Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked., Login security (23 Nov 2026), Money (20–21 Dec 2026, owner), Offline (21 Dec 2026, owner) (+6 more)

### Community 73 - "match.ts"
Cohesion: 0.10
Nodes (38): findCustomer(), parentNames(), lineHit(), load(), pick(), rank(), catalogIndex(), bigrams() (+30 more)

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

### Community 81 - "Pic"
Cohesion: 0.17
Nodes (21): Stepper(), catalogOf(), price(), qtyText(), stepOf(), catOf(), Basket(), Buy() (+13 more)

### Community 82 - "cust.ts"
Cohesion: 0.09
Nodes (44): LANGS, addMine(), addSearch(), airy(), CAT, changedPrices(), get(), getJson() (+36 more)

### Community 93 - "twice.ts"
Cohesion: 0.29
Nodes (7): rpc, agoWord(), Err, Kind, Twin, twinOf(), twinText()

### Community 94 - "`/v2` rebuilt from zero (22 Dec 2026)"
Cohesion: 0.29
Nodes (7): Measured, Real feedback from the owner, same day, Round 1: three quiet sketches, Round 2 and 3: objections and fixes, Scores [guessing], Second round of real feedback from the owner (22 Dec 2026), `/v2` rebuilt from zero (22 Dec 2026)

### Community 95 - "screens/Orders.tsx"
Cohesion: 0.06
Nodes (75): OrderBell(), Owner(), AskHost(), NotFound(), Sheet(), Tap(), UpiSheet(), arrivals (+67 more)

### Community 96 - "Design rules: no screen may look made by AI"
Cohesion: 0.20
Nodes (10): Admin, `/v2/admin` (`app/src/screens/desk/desk.css`), Customer pages, `/s /o /b /k` (`app/src/ui2/customer.css`), Design rules: no screen may look made by AI, Do instead, First look, `/v2`, Measures every screen must pass, Never use, Shopkeeper app, `/` (`app/src/ui2/shop.css`) (+2 more)

### Community 97 - "Store.tsx"
Cohesion: 0.10
Nodes (32): Tab, Cart, Item, readSearches(), saveSearches(), units, CATS, GOES (+24 more)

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
Cohesion: 0.17
Nodes (6): @fontsource/hanken-grotesk@^5.3.0, @fontsource/martel-sans@^5.3.1, @fontsource/mukta@^5.3.0, @fontsource/hanken-grotesk, @fontsource/martel-sans, @fontsource/mukta

### Community 105 - "store.tsx"
Cohesion: 0.20
Nodes (13): deviceKey(), deviceLabel(), LoginResult, storeLogin(), Ctx, due(), logUsage(), State (+5 more)

### Community 106 - "0013_fk_indexes.sql"
Cohesion: 0.13
Nodes (14): bill_lines_bill_id_idx, bill_lines_item_id_idx, bills_customer_id_idx, bills_order_id_idx, item_aliases_item_id_idx, item_requests_item_id_idx, item_requests_store_id_idx, order_lines_item_id_idx (+6 more)

### Community 107 - "Next steps (24 Dec 2026)"
Cohesion: 0.33
Nodes (6): In work (24 Dec, evening): start here in a new chat, Later, if shops ask, Next steps (24 Dec 2026), Now, Only the owner can do, Waiting for the owner

### Community 108 - "cu.js"
Cohesion: 0.25
Nodes (3): add(), cd(), S

### Community 109 - "call"
Cohesion: 0.05
Nodes (55): Admin(), AdminLogin(), submit(), call(), signOut(), useAdmin(), Dashboard(), act() (+47 more)

### Community 110 - "push.ts"
Cohesion: 0.35
Nodes (10): minsLeft(), able(), keyBytes(), pushOff(), pushOn(), pushRefresh(), PushState, pushState() (+2 more)

### Community 111 - "docs/revenue.md — how Digi Udyog earns"
Cohesion: 0.50
Nodes (4): 1. Current / planned (Phase 1), 2. Future, 3. Recommended order (proposal, 23 Dec 2026; waiting for the owner), docs/revenue.md — how Digi Udyog earns

### Community 115 - "PhonePe Business: layout facts (gathered 25 Dec 2026)"
Cohesion: 0.18
Nodes (10): 1. Home, top to bottom (only the LEFT half of one Home shot is visible), 2. Bottom navigation (exact labels), 3. Pages, 4. Visual system, 5. Merchant reviews on layout/use, Common to the apps [inf], Google Pay for Business (G = https://apps.apple.com/in/app/google-pay-for-business/id6475613159), Paytm for Business (B = https://apps.apple.com/in/app/paytm-for-business/id1351301966) (+2 more)

### Community 116 - "adm2.js"
Cohesion: 0.29
Nodes (5): DUE, MH, S5, S6, S8

### Community 117 - "universeFinder"
Cohesion: 0.36
Nodes (5): namesOfRow(), pairs(), universeFinder(), alike(), wordsIn()

### Community 119 - "vitest"
Cohesion: 0.09
Nodes (38): Shop, Line, DEV_DIGITS, ENG_ONES, ENG_TENS, FRACTION, MULT, numKey() (+30 more)

### Community 121 - "flow.mjs"
Cohesion: 0.22
Nodes (5): t(), {chromium}, er, { chromium }, [url,out,w='390',h='844',s='2',sel]

### Community 126 - "unpacker"
Cohesion: 0.53
Nodes (6): aliasesOf(), unpacker(), nm(), vrow(), words(), unpackUniverse()

### Community 130 - "ref_react"
Cohesion: 0.07
Nodes (42): Logo(), P, Period, PeriodKey, rangeInstants(), ShopMark(), Ask, askPick() (+34 more)

### Community 131 - "navigate"
Cohesion: 0.14
Nodes (28): rupees(), All, KEEP, Mark, markedAt(), read(), setMark(), contacts() (+20 more)

### Community 132 - "lazyUniverse"
Cohesion: 0.31
Nodes (4): Finder, lazyUniverse(), addRows(), sliced()

### Community 134 - "Sheet"
Cohesion: 0.40
Nodes (5): draft(), Sheet(), dirty(), good(), save()

### Community 136 - "universe.test.ts"
Cohesion: 0.15
Nodes (5): pub, SItem, src, PackedFile, PACKS

## Knowledge Gaps
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `loadShop()` connect `Hisaab.tsx` to `v2/Home.tsx`, `shop.ts`, `Maal.tsx`, `Voice.tsx`, `successFx`, `ref_react`, `draft.ts`, `Adverts.tsx`, `Offline plan (built 21 Dec 2026)`, `useT`, `match.ts`, `Store.tsx`, `universeFinder`, `ref_react`, `navigate`, `lazyUniverse`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Should `public.bills` be split into smaller, more focused modules?**
  _Cohesion score 0.056806227645697455 - nodes in this community are weakly interconnected._
- **Why does `The gaps` connect `Offline plan (built 21 Dec 2026)` to `Hisaab.tsx`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Should `v2/Home.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._
- **Should `shop.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07822410147991543 - nodes in this community are weakly interconnected._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.07171171171171171 - nodes in this community are weakly interconnected._
- **Should `normalize.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0873015873015873 - nodes in this community are weakly interconnected._