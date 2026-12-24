# Graph Report - OmniOS  (2026-12-24)

## Corpus Check
- 306 files · ~304,053 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: .woff2 8, (none) 5, .ico 1)

## Summary
- 3124 nodes · 9622 edges · 139 communities (107 shown, 32 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 67 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a3ea4583`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public.bills
- v2/Home.tsx
- shop.ts
- public.stores
- normalize.ts
- universe.ts
- ui2/Home.tsx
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
- crash.ts
- build-universe.mjs
- m.js
- successFx
- useLoad
- Reports.tsx
- BillCard.tsx
- public._flood_guard
- adm.js
- 0036_sponsored.sql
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
- Sponsored.tsx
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
- Icon
- Monetisation plan: plans, payments, revenue, sponsored items
- ItemArt.tsx
- Backend notes (Supabase)
- Product
- adm3.js
- public.bag_orders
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
- public.messages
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
- Poochho.tsx
- record
- Next steps (24 Dec 2026)
- cu.js
- registry.tsx
- Ctx
- docs/revenue.md — how Digi Udyog earns
- Ctx
- useBrief
- Tool
- custText.ts
- adm2.js
- vitest
- vitest
- base.js
- snap.mjs
- Voice
- PaymentView
- Adverts.tsx
- ItemSetup.tsx
- i18n.tsx
- jobs.ts
- lazyUniverse
- aisleOf.ts
- Sheet
- isSure
- ref_node_fs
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
- `public.set_store_slug()` --writes_to--> `public.stores`  [EXTRACTED]
  supabase/live-only-functions.sql → supabase/migrations/0001_stores_auth.sql
- `public._good_days()` --reads_from--> `public.bills`  [EXTRACTED]
  supabase/migrations/0040_pilot_plans.sql → supabase/migrations/0002_items_bills_udhaar.sql
- `public.gst_setup()` --writes_to--> `public.stores`  [EXTRACTED]
  supabase/migrations/0049_shop_tools.sql → supabase/migrations/0001_stores_auth.sql

## Import Cycles
- None detected.

## Communities (139 total, 32 thin omitted)

### Community 0 - "public.bills"
Cohesion: 0.06
Nodes (73): public.add_customer(), public.bill_customer(), public.day_summary(), public.public_balance(), customers_name, public.add_stock(), public.bill_lines, public.bills (+65 more)

### Community 1 - "v2/Home.tsx"
Cohesion: 0.09
Nodes (46): Icon(), tab(), navigate(), HomeTools(), PlanCard, close(), read(), write() (+38 more)

### Community 2 - "shop.ts"
Cohesion: 0.09
Nodes (35): attach(), Boot, bootAt(), BootRaw, Customer, fetchBoot(), num(), own (+27 more)

### Community 3 - "public.stores"
Cohesion: 0.07
Nodes (55): public.stores, payments_campaign_idx, payments_paid_on_idx, payments_store_idx, public.app_settings, public.audit_log, public.discounts, public.next_receipt_no() (+47 more)

### Community 4 - "normalize.ts"
Cohesion: 0.06
Nodes (38): Segment, catalogIndex(), BRAND_RE, BRANDS, CASE_WORDS, CaseWord, correct(), dec() (+30 more)

### Community 5 - "universe.ts"
Cohesion: 0.08
Nodes (42): pub, SItem, src, add(), aliasesOf(), autoHi(), build(), buildRow() (+34 more)

### Community 6 - "ui2/Home.tsx"
Cohesion: 0.05
Nodes (74): itemName(), Chips(), SortBy(), NetNote(), ShopMark(), nameHit(), rupees(), All (+66 more)

### Community 7 - "Voice.tsx"
Cohesion: 0.08
Nodes (40): billMessage(), MicProps, UpiQr(), canUndo(), ListenError, share(), billText(), caseAsk() (+32 more)

### Community 8 - "Hisaab.tsx"
Cohesion: 0.07
Nodes (40): back(), Period, PeriodBar(), PeriodKey, periodOf(), rangeInstants(), UI2, ArtBills() (+32 more)

### Community 9 - "Money.tsx"
Cohesion: 0.08
Nodes (48): Billing, CYCLE, Discounts(), Due, LIMITS, OPEN_LIMIT, PAID_PLANS, PaidRow (+40 more)

### Community 10 - "Today.tsx"
Cohesion: 0.10
Nodes (34): Chart(), active(), add(), before(), daily(), M, MEASURES, n() (+26 more)

### Community 11 - "store/Home.tsx"
Cohesion: 0.12
Nodes (29): catalogOf(), at(), hourText(), stripName(), tileName(), usualWords(), logoUrl(), HomeBody() (+21 more)

### Community 12 - "parse.ts"
Cohesion: 0.07
Nodes (54): matchName(), unitOf(), isNumberWord(), readNumber(), small(), ADDRESS, baseAmt(), cleanName() (+46 more)

### Community 13 - "anon"
Cohesion: 0.06
Nodes (51): public.admin_analytics2(), public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.usage_events, public.device_ping(), public.device_revoke() (+43 more)

### Community 14 - "App.tsx"
Cohesion: 0.06
Nodes (60): Admin, AllReceipts, App(), AskedList, Aur, Bags, BalancePage, BillDetail (+52 more)

### Community 15 - "public.save_bill"
Cohesion: 0.08
Nodes (18): public.open_flags(), public.pay_udhaar(), public.resolve_flag(), public.save_bill(), public.sync_flags, sync_flags_open_idx, udhaar_store_client_key_uq, public._lines_key() (+10 more)

### Community 16 - "understand"
Cohesion: 0.09
Nodes (26): Clip, hear(), hearOn(), markClash(), offUntil(), Shop, start(), live() (+18 more)

### Community 17 - "crash.ts"
Cohesion: 0.43
Nodes (5): report(), safePath(), sent, watchErrors(), worth()

### Community 18 - "build-universe.mjs"
Cohesion: 0.08
Nodes (25): aliasEnc(), align(), body, CH(), dedupe(), dedupeV(), ens, hash (+17 more)

### Community 19 - "m.js"
Cohesion: 0.12
Nodes (23): AL, cats(), CK(), CT, EX, G, Ghi, head() (+15 more)

### Community 20 - "successFx"
Cohesion: 0.10
Nodes (44): push(), toast(), buzz(), errorFx(), successFx(), tapFx(), tone(), makeLogo() (+36 more)

### Community 21 - "useLoad"
Cohesion: 0.06
Nodes (78): num(), Adverts(), Results(), ItemSetup(), Billing, Codes(), Collect(), CYCLE (+70 more)

### Community 22 - "Reports.tsx"
Cohesion: 0.08
Nodes (41): csvCell(), fullTime(), saveFile(), csv(), ShopRef, Ev, KINDS, Logs() (+33 more)

### Community 23 - "BillCard.tsx"
Cohesion: 0.14
Nodes (34): BILL_T, BillCard(), BillData, BillLine, CAT, L3, units, BACK (+26 more)

### Community 24 - "public._flood_guard"
Cohesion: 0.20
Nodes (7): public.request_status(), public.hear_gate(), public.sarvam_seconds(), flood_lines, flood_orders, flood_requests, public._flood_guard()

### Community 25 - "adm.js"
Cohesion: 0.10
Nodes (20): CO, D, feed, FN, HB, hl(), HR, k() (+12 more)

### Community 26 - "0036_sponsored.sql"
Cohesion: 0.20
Nodes (17): public.my_sponsored(), public.sponsor_brands, public.sponsor_campaign_items, public.sponsor_campaigns, public.sponsor_event(), public.sponsor_events, public.sponsor_store_optouts, public._sponsored() (+9 more)

### Community 27 - "build-aisles.mjs"
Cohesion: 0.16
Nodes (14): AISLE, aisle(), all, by, FLAVOUR, guess(), has, { items } (+6 more)

### Community 28 - "public.orders"
Cohesion: 0.05
Nodes (47): public.customer_edit_order(), public.order_action(), public.order_line_available(), public.request_item(), public.set_bill_lang(), public.set_stock(), public.set_store_slug(), public.stock_check() (+39 more)

### Community 29 - "mh.js"
Cohesion: 0.15
Nodes (16): cats(), CT, G, Ghi, HK, home(), L1, L2() (+8 more)

### Community 30 - "addSegment"
Cohesion: 0.16
Nodes (11): addSegment(), combineAlternatives(), key(), all(), commit(), finish(), startOne(), text() (+3 more)

### Community 31 - "shopList.ts"
Cohesion: 0.14
Nodes (25): alike(), brandsIn(), byName(), I, packsOf(), perWhole(), sizeNum(), splitSize() (+17 more)

### Community 32 - "assistant.ts"
Cohesion: 0.09
Nodes (31): addDays(), entity(), EXAMPLES, HI, hi(), Intent, iso(), lastDays() (+23 more)

### Community 33 - "0041_pilot_tools.sql"
Cohesion: 0.07
Nodes (41): public.pay_supplier(), supplier_entries_supplier_id_idx, public.ask_supplier_due(), asked_items_item_idx, asked_items_store_idx, damage_items_item_idx, damage_items_store_idx, damage_items_supplier_idx (+33 more)

### Community 34 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 35 - "call"
Cohesion: 0.04
Nodes (82): SUPABASE_KEY, SUPABASE_URL, A2, An, Analytics(), Daily(), DAYS, Deep() (+74 more)

### Community 36 - "package.json"
Cohesion: 0.14
Nodes (19): dependencies, @fontsource/anek-devanagari@^5.3.1, @fontsource/ibm-plex-sans-devanagari@^5.3.1, @fontsource-variable/figtree@^5.3.1, preact@^11.3.0, qrcode@^1.5.4, @supabase/postgrest-js@^2.119.2, @supabase/supabase-js@^2.119.2 (+11 more)

### Community 37 - "ref_react"
Cohesion: 0.06
Nodes (69): PlusNote(), rsPaise(), usePlusPrice(), Say, useL(), offerFor(), PlanInfo, refreshPlan() (+61 more)

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 39 - "offlineQueue.ts"
Cohesion: 0.14
Nodes (23): billTotal(), enqueue(), enqueueBill(), flushQueue(), mark(), pendingEffects(), QKind, Queued (+15 more)

### Community 40 - "draft.ts"
Cohesion: 0.09
Nodes (26): priceOf(), ShopMatchable, reopen(), customItem(), distinctItems(), Kept, keptDraft(), KeptLine (+18 more)

### Community 42 - "Shell"
Cohesion: 0.07
Nodes (38): Act, Shop, signOut(), useAdmin(), At, Desk(), Find(), fromHash() (+30 more)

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
Cohesion: 0.15
Nodes (17): public._customer(), public._customer(), item_codes_code, item_codes_item, line_cost, public.code_guess(), public.code_save(), public.codes_all() (+9 more)

### Community 48 - "supabase.ts"
Cohesion: 0.12
Nodes (19): authed(), AuthEvent, bucket(), current(), db, FnResult, invoke(), Listener (+11 more)

### Community 49 - "Sponsored.tsx"
Cohesion: 0.12
Nodes (16): Sponsored, Brand, Campaign, CampaignForm(), save(), Item, List, nameOf() (+8 more)

### Community 50 - "login/index.ts"
Cohesion: 0.31
Nodes (14): cors, deviceHash(), insert(), json(), legacyPassword(), login(), rest(), sessionIdOf() (+6 more)

### Community 51 - "public.gst_make"
Cohesion: 0.15
Nodes (4): public.briefing(), public.request_bags(), public.day_close(), public.gst_make()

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
Cohesion: 0.07
Nodes (50): NumberSheet(), Ask, AskHost(), askPick(), askText(), BottomBar(), EmptyText(), FlowBar() (+42 more)

### Community 61 - "Monetisation plan: plans, payments, revenue, sponsored items"
Cohesion: 0.20
Nodes (9): 0. Owner answers (20 Dec) that change the brief, 1. Conflicts with the code (and what I'll do), 2. Data model (migrations 0032–0036, additive, safe to re-run, RLS on all), 3. Edge functions, 4. Screens, 5. Entitlement map (as built on 20 Dec; today's limits are in docs/pricing.md), 6. Build order (app keeps working after each step), 7. Risks [judgement] (+1 more)

### Community 62 - "ItemArt.tsx"
Cohesion: 0.13
Nodes (19): AISLE, AisleArt(), Art(), artOf(), BY_CAT, CAT, DRAW, GRAIN (+11 more)

### Community 63 - "Backend notes (Supabase)"
Cohesion: 0.14
Nodes (13): Added on 24 Dec 2026 (0048–0053), Admin edge function (send `{action, ...}` with the admin's bearer token), Assumptions and risks, Backend notes (Supabase), Fast gates (0038, 21 Dec), How to apply (history: first rollout of 0014–0018), Login lockout, Money (0032–0037) (+5 more)

### Community 64 - "Product"
Cohesion: 0.22
Nodes (8): Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose, Users

### Community 65 - "adm3.js"
Cohesion: 0.13
Nodes (14): IN, kk(), MM, OR, phs, RD, S10, S11 (+6 more)

### Community 66 - "public.bag_orders"
Cohesion: 0.29
Nodes (11): bag_order_lines_order_idx, bag_order_lines_product_idx, bag_orders_status_idx, bag_orders_store_idx, public.bag_order_lines, public.bag_orders, public.bag_products, public.cancel_bag_order() (+3 more)

### Community 67 - "DESIGN.md — Digi Udyog v3 ("Clean counter")"
Cohesion: 0.29
Nodes (7): Colour, DESIGN.md — Digi Udyog v3 ("Clean counter"), Motion, Principles (what made it pass), Screens (built), Shape & touch, Type

### Community 69 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, check, dev, lint, preview, test, universe

### Community 70 - "StorePage"
Cohesion: 0.14
Nodes (22): readCart(), saveCart(), itemsOf(), again(), FirstWords(), Finder(), StorePage(), add() (+14 more)

### Community 71 - "Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked."
Cohesion: 0.14
Nodes (14): 23 Dec 2026: shop app round, 24 Dec 2026: all three sides redesigned again (owner), 24 Dec 2026, evening (owner), 24 Dec 2026, later the same day (owner), Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked., Login security (23 Nov 2026), Money (20–21 Dec 2026, owner), Offline (21 Dec 2026, owner) (+6 more)

### Community 73 - "match.ts"
Cohesion: 0.12
Nodes (27): findCustomer(), namesOfRow(), pairs(), universeFinder(), alike(), wordsIn(), Wapas(), L() (+19 more)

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

### Community 81 - "public.messages"
Cohesion: 0.17
Nodes (13): public.shop_pulse(), public.shop_rev, public._touch(), messages_store_idx, messages_unread_idx, public.admin_inbox(), public.admin_message(), public.admin_thread() (+5 more)

### Community 82 - "cust.ts"
Cohesion: 0.13
Nodes (29): LANGS, addMine(), addSearch(), cartKey(), CAT, changedPrices(), get(), getJson() (+21 more)

### Community 93 - "twice.ts"
Cohesion: 0.29
Nodes (7): rpc, agoWord(), Err, Kind, Twin, twinOf(), twinText()

### Community 94 - "`/v2` rebuilt from zero (22 Dec 2026)"
Cohesion: 0.29
Nodes (7): Measured, Real feedback from the owner, same day, Round 1: three quiet sketches, Round 2 and 3: objections and fixes, Scores [guessing], Second round of real feedback from the owner (22 Dec 2026), `/v2` rebuilt from zero (22 Dec 2026)

### Community 95 - "screens/Orders.tsx"
Cohesion: 0.06
Nodes (79): notifyFx(), arrivals, check(), countPhones(), Counts, counts, L3, minsLeft() (+71 more)

### Community 96 - "Design rules: no screen may look made by AI"
Cohesion: 0.20
Nodes (10): Admin, `/v2/admin` (`app/src/screens/desk/desk.css`), Customer pages, `/s /o /b /k` (`app/src/ui2/customer.css`), Design rules: no screen may look made by AI, Do instead, First look, `/v2`, Measures every screen must pass, Never use, Shopkeeper app, `/` (`app/src/ui2/shop.css`) (+2 more)

### Community 97 - "Store.tsx"
Cohesion: 0.10
Nodes (42): Stepper(), Tab, airy(), Cart, Item, nameOf(), price(), readSearches() (+34 more)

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

### Community 105 - "Poochho.tsx"
Cohesion: 0.10
Nodes (29): say(), plan(), Lang, historyFrom(), loadShop(), listen(), NOTHING_STOP, QUIET_STOP (+21 more)

### Community 106 - "record"
Cohesion: 0.36
Nodes (6): record(), gated(), go(), hold(), length(), release()

### Community 107 - "Next steps (24 Dec 2026)"
Cohesion: 0.33
Nodes (6): In work (24 Dec, evening): start here in a new chat, Later, if shops ask, Next steps (24 Dec 2026), Now, Only the owner can do, Waiting for the owner

### Community 108 - "cu.js"
Cohesion: 0.25
Nodes (3): add(), cd(), S

### Community 109 - "registry.tsx"
Cohesion: 0.11
Nodes (21): Dashboard(), act(), refresh(), fromHash(), Mode, Planned(), Billing, byId() (+13 more)

### Community 111 - "docs/revenue.md — how Digi Udyog earns"
Cohesion: 0.50
Nodes (4): 1. Current / planned (Phase 1), 2. Future, 3. Recommended order (proposal, 23 Dec 2026; waiting for the owner), docs/revenue.md — how Digi Udyog earns

### Community 115 - "custText.ts"
Cohesion: 0.11
Nodes (19): Seen, CAT, CAT_GROUPS, CAT_ORDER, CATS, clockIn(), GOES, IF_OUT (+11 more)

### Community 116 - "adm2.js"
Cohesion: 0.29
Nodes (5): DUE, MH, S5, S6, S8

### Community 117 - "vitest"
Cohesion: 0.16
Nodes (15): Matchable, MatchIndex, nameScore(), Best, isOwn(), pickBest(), PickContext, recentOf() (+7 more)

### Community 119 - "vitest"
Cohesion: 0.14
Nodes (19): loadUniverse(), universeMatchables(), load(), load(), Line, buildIndex(), L(), P() (+11 more)

### Community 126 - "Voice"
Cohesion: 0.23
Nodes (14): Voice(), fetchShop(), understand(), askAi(), needsAi(), correctionRest(), isConfirm(), NEG (+6 more)

### Community 127 - "PaymentView"
Cohesion: 0.32
Nodes (15): enqueuePay(), isOffline(), isTmp(), newClientKey(), offlineOk(), custLabel(), askTwin(), collect() (+7 more)

### Community 128 - "Adverts.tsx"
Cohesion: 0.15
Nodes (15): Brand, Campaign, Form(), save(), Item, Known, List, nameOf() (+7 more)

### Community 129 - "ItemSetup.tsx"
Cohesion: 0.22
Nodes (10): withVariant(), norm(), AISLES, Have, money(), New, Picker(), Mine() (+2 more)

### Community 130 - "i18n.tsx"
Cohesion: 0.06
Nodes (46): Logo(), P, deviceKey(), deviceLabel(), LoginResult, storeLogin(), setSound(), soundEnabled() (+38 more)

### Community 131 - "jobs.ts"
Cohesion: 0.44
Nodes (6): useNewOrders(), useToolsToday(), Aur(), useJobs(), Tile, Tiles()

### Community 132 - "lazyUniverse"
Cohesion: 0.31
Nodes (4): Finder, lazyUniverse(), addRows(), sliced()

### Community 133 - "aisleOf.ts"
Cohesion: 0.48
Nodes (4): aisleOf(), read(), NAMES, WORDS

### Community 134 - "Sheet"
Cohesion: 0.40
Nodes (5): draft(), Sheet(), dirty(), good(), save()

### Community 135 - "isSure"
Cohesion: 0.60
Nodes (6): toLine(), isSure(), extendsOnly(), line(), lineOf(), same()

## Knowledge Gaps
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `loadShop()` connect `Poochho.tsx` to `v2/Home.tsx`, `shop.ts`, `ui2/Home.tsx`, `Voice.tsx`, `ref_react`, `Offline plan (built 21 Dec 2026)`, `Icon`, `match.ts`, `Store.tsx`, `vitest`, `Voice`, `i18n.tsx`, `lazyUniverse`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Should `public.bills` be split into smaller, more focused modules?**
  _Cohesion score 0.055445544554455446 - nodes in this community are weakly interconnected._
- **Why does `The gaps` connect `Offline plan (built 21 Dec 2026)` to `Poochho.tsx`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Should `v2/Home.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08672699849170437 - nodes in this community are weakly interconnected._
- **Should `shop.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08717948717948718 - nodes in this community are weakly interconnected._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.07256571640133284 - nodes in this community are weakly interconnected._
- **Should `normalize.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.058693244739756366 - nodes in this community are weakly interconnected._