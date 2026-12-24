# Graph Report - OmniOS  (2026-12-24)

## Corpus Check
- 264 files · ~264,612 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: .woff2 8, (none) 5, .ico 1)

## Summary
- 2691 nodes · 8434 edges · 113 communities (90 shown, 23 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 47 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6ab6b65f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public.bills
- Icon
- shop.ts
- public.stores
- Udhaar.tsx
- universe.ts
- core.tsx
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
- Poochho.tsx
- build-universe.mjs
- HomeTools.tsx
- successFx
- useLoad
- Logs.tsx
- BillCard.tsx
- push.ts
- commands.ts
- 0036_sponsored.sql
- build-aisles.mjs
- public.orders
- understand
- speech.ts
- shopList.ts
- assistant.ts
- 0041_pilot_tools.sql
- compilerOptions
- call
- package.json
- listen
- compilerOptions
- offlineQueue.ts
- live-only-functions.sql
- main.tsx
- Receipt.tsx
- admin/index.ts
- Pricing plan (draft, 30 Nov 2026) — to be confirmed by the owner
- devDependencies
- vitest
- 0014_bag_shop.sql
- supabase.ts
- Adverts.tsx
- login/index.ts
- Picker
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
- StoreList.tsx
- public.pay_udhaar
- DESIGN.md — Digi Udyog v3 ("Clean counter")
- scripts
- StorePage
- Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked.
- 0016_login_lockout.sql
- omnios
- record
- vite.config.ts
- universe.test.ts
- Digi Udyog
- sw.js
- unpacker
- Store.tsx
- tsconfig.json
- vercel.json
- V2-CLASSES.md
- screens/Orders.tsx
- merchant-walkthrough.md
- public.briefing
- Design rules: no screen may look made by AI
- packs.test.ts
- Merchant walkthrough — simulated, not real feedback
- Shelf
- order-push/index.ts
- ItemCatcher
- Clip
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
- `askName()` --calls--> `askText()`  [EXTRACTED]
  app/src/screens/Voice.tsx → app/src/components/ui.tsx
- `save()` --indirect_call--> `billLinePayload()`  [INFERRED]
  app/src/screens/Voice.tsx → app/src/voice/draft.ts
- `arrow()` --calls--> `Icon()`  [EXTRACTED]
  app/src/screens/Store.tsx → app/src/components/Icon.tsx
- `mark()` --calls--> `Icon()`  [EXTRACTED]
  app/src/ui2/Plans.tsx → app/src/components/Icon.tsx

## Import Cycles
- None detected.

## Communities (113 total, 23 thin omitted)

### Community 0 - "public.bills"
Cohesion: 0.07
Nodes (63): public.add_customer(), public._customer(), public.day_summary(), public.public_balance(), customers_name, public.add_stock(), public.bill_lines, public.bills (+55 more)

### Community 1 - "Icon"
Cohesion: 0.08
Nodes (57): Icon(), NetNote(), BottomBar(), tab(), FlowBar(), HomeBtn(), Tap(), UpiSheet() (+49 more)

### Community 2 - "shop.ts"
Cohesion: 0.16
Nodes (18): firstLine(), billLinePayload(), chooseFlavour(), counts(), famCache, familyMembers(), FlavourChoice, FlavourHistory (+10 more)

### Community 3 - "public.stores"
Cohesion: 0.08
Nodes (53): public.stores, payments_campaign_idx, payments_paid_on_idx, payments_store_idx, public.app_settings, public.audit_log, public.discounts, public.next_receipt_no() (+45 more)

### Community 4 - "Udhaar.tsx"
Cohesion: 0.05
Nodes (73): Chips(), SortBy(), rangeInstants(), NotFound(), TopBar(), nameHit(), All, KEEP (+65 more)

### Community 5 - "universe.ts"
Cohesion: 0.11
Nodes (28): build(), fetchFile(), fetchPointer(), findInUniverse(), formsCache, formsOf(), mm, Packed (+20 more)

### Community 6 - "core.tsx"
Cohesion: 0.08
Nodes (34): Admin(), adb, ago(), signOut(), useAdmin(), Dashboard(), act(), refresh() (+26 more)

### Community 7 - "Voice.tsx"
Cohesion: 0.05
Nodes (77): MicProps, UpiQr(), newClientKey(), canUndo(), hear(), hearOn(), markClash(), offUntil() (+69 more)

### Community 8 - "Hisaab.tsx"
Cohesion: 0.07
Nodes (43): itemName(), say(), back(), Period, PeriodBar(), periodOf(), historyFrom(), ArtBills() (+35 more)

### Community 9 - "Money.tsx"
Cohesion: 0.05
Nodes (75): Billing, CYCLE, Discounts(), Due, LIMITS, OPEN_LIMIT, PAID_PLANS, PaidRow (+67 more)

### Community 10 - "Today.tsx"
Cohesion: 0.09
Nodes (41): waLink(), Chart(), active(), add(), before(), daily(), M, MEASURES (+33 more)

### Community 11 - "App"
Cohesion: 0.17
Nodes (11): Admin, App(), BalancePage, BillPage, Desk, OrderPage, StorePage, here() (+3 more)

### Community 12 - "parse.ts"
Cohesion: 0.05
Nodes (62): isCase(), unitOf(), DEV_DIGITS, devToAscii(), ENG_ONES, ENG_TENS, FRACTION, isNumberWord() (+54 more)

### Community 13 - "anon"
Cohesion: 0.07
Nodes (37): public.admin_analytics2(), public.admins, public.is_admin(), public.my_store_id(), public.store_users, public.usage_events, public.device_ping(), public.device_revoke() (+29 more)

### Community 14 - "App.tsx"
Cohesion: 0.10
Nodes (37): AllReceipts, AskedList, Aur, Bags, BillDetail, Bills, Damage, DeadStock (+29 more)

### Community 15 - "common.tsx"
Cohesion: 0.08
Nodes (39): custLabel(), Caught, daysSince(), Locked(), payloadOf(), pick(), run(), saidParam() (+31 more)

### Community 16 - "route.ts"
Cohesion: 0.16
Nodes (16): start(), live(), viaSarvam(), needsAi(), acceptSarvam(), bestReading(), names(), recent() (+8 more)

### Community 17 - "Poochho.tsx"
Cohesion: 0.23
Nodes (10): EXAMPLES, Parsed, Answer, format(), when(), hour(), J, num() (+2 more)

### Community 18 - "build-universe.mjs"
Cohesion: 0.08
Nodes (25): aliasEnc(), align(), body, CH(), dedupe(), dedupeV(), ens, hash (+17 more)

### Community 19 - "HomeTools.tsx"
Cohesion: 0.09
Nodes (37): PlusNote(), rsPaise(), usePlusPrice(), Say, offerFor(), PlanInfo, refreshPlan(), subs (+29 more)

### Community 20 - "successFx"
Cohesion: 0.08
Nodes (56): EmptyText(), LoadError(), toast(), errorFx(), successFx(), makeLogo(), invalidateShop(), markDirty() (+48 more)

### Community 21 - "useLoad"
Cohesion: 0.04
Nodes (100): Act, num(), Shop, Adverts(), At, Find(), fromHash(), NAV (+92 more)

### Community 22 - "Logs.tsx"
Cohesion: 0.11
Nodes (26): csvCell(), fullTime(), saveFile(), Browse, Cell(), Data(), csv(), label() (+18 more)

### Community 23 - "BillCard.tsx"
Cohesion: 0.13
Nodes (34): BILL_T, BillCard(), BillData, BillLine, billMessage(), CAT, L3, units (+26 more)

### Community 24 - "push.ts"
Cohesion: 0.40
Nodes (9): able(), keyBytes(), pushOff(), pushOn(), pushRefresh(), PushState, pushState(), saveLang() (+1 more)

### Community 25 - "commands.ts"
Cohesion: 0.29
Nodes (9): hi(), norm(), DROP, flat(), itemsSaid(), isDrop(), keepNum(), Rule (+1 more)

### Community 26 - "0036_sponsored.sql"
Cohesion: 0.15
Nodes (19): public.customer_edit_order(), public.request_item(), public.my_sponsored(), public.place_order(), public.sponsor_brands, public.sponsor_campaign_items, public.sponsor_campaigns, public.sponsor_event() (+11 more)

### Community 27 - "build-aisles.mjs"
Cohesion: 0.13
Nodes (18): AISLE, aisle(), all, by, FLAVOUR, guess(), has, { items } (+10 more)

### Community 28 - "public.orders"
Cohesion: 0.16
Nodes (17): public.ask_online_orders(), order_new, order_push, orders_reply_by, public._expire_orders(), public.order_accept(), public._order_new(), public._order_push() (+9 more)

### Community 29 - "understand"
Cohesion: 0.27
Nodes (10): understand(), command(), correctionRest(), isConfirm(), NEG, removeRest(), SKIP, words() (+2 more)

### Community 30 - "speech.ts"
Cohesion: 0.13
Nodes (13): addSegment(), key(), all(), ListenError, makeStabiliser(), lcp(), NOTHING_STOP, QUIET_STOP (+5 more)

### Community 31 - "shopList.ts"
Cohesion: 0.15
Nodes (23): alike(), byName(), I, packsOf(), sizeNum(), splitSize(), sized(), buildFind() (+15 more)

### Community 32 - "assistant.ts"
Cohesion: 0.13
Nodes (21): addDays(), entity(), HI, Intent, iso(), lastDays(), NUMW, pad() (+13 more)

### Community 33 - "0041_pilot_tools.sql"
Cohesion: 0.07
Nodes (41): public.pay_supplier(), supplier_entries_supplier_id_idx, public.ask_supplier_due(), asked_items_item_idx, asked_items_store_idx, damage_items_item_idx, damage_items_store_idx, damage_items_supplier_idx (+33 more)

### Community 34 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+12 more)

### Community 35 - "call"
Cohesion: 0.04
Nodes (86): A2, An, Analytics(), Daily(), DAYS, Deep(), Heat(), hr() (+78 more)

### Community 36 - "package.json"
Cohesion: 0.15
Nodes (16): dependencies, @fontsource/anek-devanagari@^5.3.1, @fontsource/ibm-plex-sans-devanagari@^5.3.1, preact@^11.3.0, qrcode@^1.5.4, @supabase/postgrest-js@^2.119.2, @supabase/supabase-js@^2.119.2, name (+8 more)

### Community 37 - "listen"
Cohesion: 0.36
Nodes (7): combineAlternatives(), listen(), commit(), finish(), startOne(), text(), start()

### Community 38 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+10 more)

### Community 39 - "offlineQueue.ts"
Cohesion: 0.19
Nodes (22): enqueue(), enqueueBill(), enqueuePay(), flushQueue(), isOffline(), isTmp(), mark(), QKind (+14 more)

### Community 40 - "live-only-functions.sql"
Cohesion: 0.08
Nodes (24): public.bill_customer(), public.order_action(), public.order_line_available(), public.request_status(), public.set_bill_lang(), public.set_stock(), public.set_store_slug(), public.stock_check() (+16 more)

### Community 41 - "main.tsx"
Cohesion: 0.13
Nodes (9): applyTheme(), get(), setTheme(), Theme, theme(), UNDO_MS, DESK, iosOld (+1 more)

### Community 42 - "Receipt.tsx"
Cohesion: 0.17
Nodes (15): askText(), pushAsk(), AiReceipt, amt(), ItemPicker(), Rcpt, Receipt(), addLine() (+7 more)

### Community 43 - "admin/index.ts"
Cohesion: 0.15
Nodes (8): BAG_STATUS, BROWSE, cors, db, fail(), json(), rpc(), toCsv()

### Community 44 - "Pricing plan (draft, 30 Nov 2026) — to be confirmed by the owner"
Cohesion: 0.12
Nodes (17): 10.1 What is real today (checked in the code), 10.2 The weakest points (advisor view), 10.3 Rules proposed (to confirm), 10.4 Owner answers (16 Dec), 10. Subscription details: plan for when payments switch on (16 Dec 2026) — NOT BUILT, 1. What each shop costs us (so price never loses money), 2. Plans we tested, 3. Three very different merchants (simulated reactions) (+9 more)

### Community 45 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint@^10.17.0, @types/qrcode@^1.5.5, @types/react@^19.1.2, @types/react-dom@^19.1.2, typescript@~6.0.0, vite@^8.4.5, vitest@^5.1.2 (+6 more)

### Community 46 - "vitest"
Cohesion: 0.10
Nodes (26): itemsIn(), correct(), tokenize(), has(), parse(), Parsed, Best, isOwn() (+18 more)

### Community 47 - "0014_bag_shop.sql"
Cohesion: 0.17
Nodes (12): bag_order_lines_order_idx, bag_order_lines_product_idx, bag_orders_status_idx, bag_orders_store_idx, public.bag_order_lines, public.bag_orders, public.bag_products, public.cancel_bag_order() (+4 more)

### Community 48 - "supabase.ts"
Cohesion: 0.05
Nodes (42): ShopMark(), deviceKey(), deviceLabel(), LoginResult, storeLogin(), SUPABASE_KEY, SUPABASE_URL, logoUrl() (+34 more)

### Community 49 - "Adverts.tsx"
Cohesion: 0.12
Nodes (18): Brand, Campaign, Form(), save(), Item, Known, List, nameOf() (+10 more)

### Community 50 - "login/index.ts"
Cohesion: 0.28
Nodes (12): cors, deviceHash(), insert(), json(), legacyPassword(), login(), rest(), sessionIdOf() (+4 more)

### Community 51 - "Picker"
Cohesion: 0.28
Nodes (7): withVariant(), norm(), money(), Picker(), Mine(), own(), Price()

### Community 52 - "Distributor side: agreed plan (nothing built yet)"
Cohesion: 0.22
Nodes (9): Data (new tables, all with row-level security), Decided by the owner, Distributor side: agreed plan (nothing built yet), Goal, Later, Risks, Start signal, Version 1, step by step (+1 more)

### Community 53 - "Online shop: how it works"
Cohesion: 0.50
Nodes (4): How customers find it, Online shop: how it works, What the customer does (no login), What the shop does

### Community 55 - "understand/index.ts"
Cohesion: 0.22
Nodes (10): ask(), cors, found(), json(), KHATA_SCHEMA, log(), models(), RECEIPT_SCHEMA (+2 more)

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
Nodes (54): Owner(), Logo(), P, NumberSheet(), PeriodKey, Ask, push(), TabId (+46 more)

### Community 61 - "Monetisation plan: plans, payments, revenue, sponsored items"
Cohesion: 0.20
Nodes (9): 0. Owner answers (20 Dec) that change the brief, 1. Conflicts with the code (and what I'll do), 2. Data model (migrations 0032–0036, additive, safe to re-run, RLS on all), 3. Edge functions, 4. Screens, 5. Entitlement map (as built on 20 Dec; today's limits are in docs/pricing.md), 6. Build order (app keeps working after each step), 7. Risks [judgement] (+1 more)

### Community 62 - "ItemArt.tsx"
Cohesion: 0.08
Nodes (28): CAT, CAT_GROUPS, CAT_ORDER, CATS, clockIn(), M, NEWER, OPENS (+20 more)

### Community 63 - "Backend notes (Supabase)"
Cohesion: 0.15
Nodes (12): Admin edge function (send `{action, ...}` with the admin's bearer token), Assumptions and risks, Backend notes (Supabase), Fast gates (0038, 21 Dec), How to apply (history: first rollout of 0014–0018), Login lockout, Money (0032–0037), New tables (all RLS on, no direct writes from the app) (+4 more)

### Community 64 - "Product"
Cohesion: 0.22
Nodes (8): Brand Commitments, Capabilities and Constraints, Operating Context, Platform, Positioning, Product, Product Purpose, Users

### Community 65 - "StoreList.tsx"
Cohesion: 0.20
Nodes (11): Stepper(), catalogOf(), nameOf(), stepOf(), Read, speechSupported(), Finder(), Said (+3 more)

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
Cohesion: 0.19
Nodes (29): price(), catOf(), Drawer(), StorePage(), add(), addMany(), back(), basket() (+21 more)

### Community 71 - "Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked."
Cohesion: 0.17
Nodes (12): 23 Dec 2026: shop app round, 24 Dec 2026: all three sides redesigned again (owner), Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked., Login security (23 Nov 2026), Money (20–21 Dec 2026, owner), Offline (21 Dec 2026, owner), Pilot plans and tools (22 Dec 2026, owner), Second look at /v2 (22 Dec 2026, owner) (+4 more)

### Community 73 - "0016_login_lockout.sql"
Cohesion: 0.48
Nodes (6): login_alerts_store_idx, login_fails_code_at_idx, login_fails_dev_idx, public.login_alerts, public.login_fails, public.recent_login_alerts()

### Community 74 - "omnios"
Cohesion: 0.33
Nodes (5): build, ports, restart, services, omnios

### Community 76 - "record"
Cohesion: 0.36
Nodes (6): record(), gated(), go(), hold(), length(), release()

### Community 78 - "universe.test.ts"
Cohesion: 0.25
Nodes (4): pub, SItem, src, PackedFile

### Community 79 - "Digi Udyog"
Cohesion: 0.33
Nodes (5): Commands (run in `app/`), Digi Udyog, Not obvious from the code, Shipping, Working style

### Community 81 - "unpacker"
Cohesion: 0.36
Nodes (8): aliasesOf(), autoHi(), unpacker(), nm(), vrow(), words(), unpackUniverse(), vhi()

### Community 82 - "Store.tsx"
Cohesion: 0.14
Nodes (27): addMine(), Cart, cartKey(), CAT, get(), getJson(), Item, itemsWord() (+19 more)

### Community 93 - "screens/Orders.tsx"
Cohesion: 0.06
Nodes (76): OrderBell(), AskHost(), Sheet(), Lang, useL(), arrivals, check(), countPhones() (+68 more)

### Community 94 - "merchant-walkthrough.md"
Cohesion: 0.14
Nodes (13): Measured, Measured, Real feedback from the owner, same day, Round 1: three ideas, pick one, Round 1: three quiet sketches, Round 2 and 3: objections and fixes, Round 2: the finish, Round 3: every screen, real tasks (+5 more)

### Community 95 - "public.briefing"
Cohesion: 0.27
Nodes (4): public.briefing(), public.request_bags(), public.briefing(), public.today_summary()

### Community 96 - "Design rules: no screen may look made by AI"
Cohesion: 0.20
Nodes (10): Admin, `/v2/admin` (`app/src/screens/desk/desk.css`), Customer pages, `/s /o /b /k` (`app/src/ui2/customer.css`), Design rules: no screen may look made by AI, Do instead, First look, `/v2`, Measures every screen must pass, Never use, Shopkeeper app, `/` (`app/src/ui2/shop.css`) (+2 more)

### Community 98 - "Merchant walkthrough — simulated, not real feedback"
Cohesion: 0.20
Nodes (10): Fixed today, Measured (facts), Measured (facts), Merchant walkthrough — simulated, not real feedback, Not done / next (ranked), Ratings (judgement) [guessing], Round 2 — after the second batch of changes (same day), Still open (+2 more)

### Community 100 - "order-push/index.ts"
Cohesion: 0.36
Nodes (9): b64(), EC, Keys, keys(), read(), rest(), send(), SVC (+1 more)

### Community 101 - "ItemCatcher"
Cohesion: 0.47
Nodes (5): caughtFrom(), ItemCatcher(), add(), mic(), read()

### Community 103 - "Digi Udyog: the product in one file"
Cohesion: 0.25
Nodes (8): Digi Udyog: the product in one file, Later, Others in this field, Risks, The idea, The item list ("Universe"), The problem, Words

### Community 104 - "ui1/index.ts"
Cohesion: 0.17
Nodes (6): @fontsource/hanken-grotesk@^5.3.0, @fontsource/martel-sans@^5.3.1, @fontsource/mukta@^5.3.0, @fontsource/hanken-grotesk, @fontsource/martel-sans, @fontsource/mukta

### Community 105 - "normalize.ts"
Cohesion: 0.07
Nodes (45): AiOut, askAi(), asked, likelyNames(), bigrams(), Candidate, counts, Entry (+37 more)

### Community 106 - "shop.ts"
Cohesion: 0.12
Nodes (30): attach(), Boot, bootAt(), BootRaw, fetchBoot(), findCustomer(), loadShop(), num() (+22 more)

### Community 107 - "Next steps (24 Dec 2026)"
Cohesion: 0.40
Nodes (5): Later, if shops ask, Next steps (24 Dec 2026), Now, Only the owner can do, Waiting for the owner

### Community 111 - "docs/revenue.md — how Digi Udyog earns"
Cohesion: 0.50
Nodes (4): 1. Current / planned (Phase 1), 2. Future, 3. Recommended order (proposal, 23 Dec 2026; waiting for the owner), docs/revenue.md — how Digi Udyog earns

## Knowledge Gaps
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `loadShop()` connect `shop.ts` to `Icon`, `Udhaar.tsx`, `Voice.tsx`, `Poochho.tsx`, `HomeTools.tsx`, `successFx`, `understand`, `assistant.ts`, `Receipt.tsx`, `Offline plan (built 21 Dec 2026)`, `useT`, `ItemCatcher`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Should `public.bills` be split into smaller, more focused modules?**
  _Cohesion score 0.06722689075630252 - nodes in this community are weakly interconnected._
- **Why does `The gaps` connect `Offline plan (built 21 Dec 2026)` to `shop.ts`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `Icon` be split into smaller, more focused modules?**
  _Cohesion score 0.08276797829036635 - nodes in this community are weakly interconnected._
- **Should `public.stores` be split into smaller, more focused modules?**
  _Cohesion score 0.07701863354037267 - nodes in this community are weakly interconnected._
- **Should `Udhaar.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05216197666437886 - nodes in this community are weakly interconnected._
- **Should `universe.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11083743842364532 - nodes in this community are weakly interconnected._