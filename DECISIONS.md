# Decisions (fresh start, 21 Nov 2026). Old build's decisions were dropped; each is re-asked.

| # | Decision | Answer |
|---|---|---|
| 1 | Build order | One work section at a time; each live, tested, reported before the next |
| 2 | Skills | (16 Dec 2026, owner) All 22 skills imported from the `09avyan/Skills` repo (commit f000c20) into `.claude/skills`, replacing the earlier set. Refresh: delete `.claude/skills` and re-run that repo's `import.sh`. |
| 3 | App name | Digi Udyog (16 Dec 2026, owner; was OmniOS Dukaan). Changed only where people see it: screens, titles, installed-app name, bills, terms. Repo, domains and code names stay. |
| 4 | Tabs | Ghar · Bill · Maal · Udhaar (Home, Bill, Stock, Udhaar). Labels follow chosen language. Mic above tabs on every screen |
| 4b | Languages | Hindi (Devanagari), Hinglish (Roman), English. Picked at first launch, changeable in Settings |
| 4c | Settings | Gear + word on Home top bar |
| 4d | Look | Warm market + premium (exact values in DESIGN.md) |
| — | Database | Wipe old Supabase tables, rebuild clean in same project |
| — | Vercel | Live project is `omnidukaan` |
| — | Git | Push straight to `main` (owner override of the session's branch rule, 21 Nov) |
| 8 | Mic speaks answers aloud | Yes for answers to questions ("Cheeni kitni bachi?"); bills/stock show the review card silently. Settings: speak answers on/off + speed (slow/normal) |
| — | Vercel | Owner (21 Nov, later): `omnios-dukaan` must NOT be deleted; it is the publish target. Both `omnios-dukaan` and `omnidukaan` build from `main` (root `app`). |
| — | Workflow | (16 Dec 2026, owner) Push straight to `main`; that updates the existing links (omnidukaan.vercel.app, omnios-dukaan.vercel.app). No preview branches, pull requests or new links. |
| — | Admin login | admin@omni.in (created 21 Nov). Password set by owner; change it before real pilots. |
| 5 | Selling price | Owner's manual price, else learned: a price becomes the item's price after it is billed 3 times at that price. Until then the bill line asks for the price (prefilled with the last one, highlighted). One discount field per bill. |
| 6 | Bill edits / returns | By voice: owner says "wapas" + item names (+ customer). OmniOS finds that customer's latest bill with those items and updates it (stock back, total and udhaar adjusted) after the review ✓. Plus Undo right after saving. |
| 7 | Expiry dates | Not in Phase 1. |
| — | Gemini key | Ask again in the next iteration (before receipts, S3). |
| — | Online store (23 Nov) | See docs/online-store.md. Pickup only; public name link separate from login code; QR in app; link on bills; name+phone; Accept→Pack→Ready→Bill; requests ("Mangwao") list + WhatsApp "aa gaya" (Phase 2 AI agent later, with approval); shop price; discount at billing; customer can edit/cancel open orders; max 3 open per phone; phones visible to shop only. |
| — | Same-name customers | Tag ("Pehchaan") asked when a 2nd same name is created; "Yeh nahi, naya …" on review; phone match auto-selects. |
| — | After save | Only "Ghar" button. |
| — | Maal quantity | Set exact count ("Abhi kitna hai?"). |
| — | Add person (Udhaar) | Name + phone + old udhaar (optional). Khata photo OCR requested now (brief had it in Phase 2) — after receipts. |
| — | Security | PIN lockout 5 tries/10 min; logged-in phones visible to owner and admin with log-out. |
| — | Phone at billing | Optional keypad after payment; WhatsApp to that number; editable from Bill detail. |

## Login security (23 Nov 2026)
- Login goes through the `login` edge function. The real password is HMAC(service key, CODE:PIN), so PINs can't be guessed against Supabase directly. Old-style passwords move over on first login.
- 5 wrong PINs lock that shop code for 10 minutes. Trade-off: someone could lock a shop out on purpose; admin "Reset PIN" clears it.
- Removing a phone blocks its data access at once (database check on its session); the phone is sent to the login screen next time it opens. Reset PIN removes all phones.
- If the Supabase service key is ever rotated, every shop needs a PIN reset from /admin.

## UI redo process (23 Nov 2026, owner)
- Look chosen by test: 3 internal versions → simulated owner panel → "Standard clean" (white + green) won round 1 (7.6 vs 6.6 signboard, 5.3 khata).
- From now on: ONE design per round, tested by the people who use it (merchants for merchant screens, customers for customer pages, the admin persona for /admin). Pass = every persona ≥ 9/10 on ease, calm, trust → ship. Fail → back to the drawing board (new design, not a patch).
- Text minimum stays 18px (brief) even if a panel suggests smaller.

## UI redo #3 (23 Nov 2026, owner)
- Current UI rejected as "hollow": too empty/plain, no personality, lifeless.
- Redo look AND flows from scratch (within the brief: 4 tabs + one mic, dictate → review → ✓).
- Test: 3 totally different simulated merchants must all review the look and feel positively (plus designer "not AI" check).
- Owner approves a live prototype (Home + bill flow) on his phone BEFORE any full rebuild.

## UI redo #5 (24 Nov 2026, owner)
- v10 "MRP box" passed the panel but owner asked for a full redo from absolute scratch, forgetting all earlier UI/UX.
- Loop: each design gets the panel, then at most ONE improvement round; still failing → new design from scratch.
- (later, 24 Nov) Panel adds an AI-detector (score ≥8/10 = looks human-made). If only the AI score fails → up to 3 improvement rounds. Skills: ui-ux-pro-max + impeccable together.

## Universe pricing (24 Nov 2026, owner)
- The Universe has names only, never prices. Each shop has its own price per item: from stock entry (receipt rate) if entered, or typed by the owner; otherwise learned after 3 bills at the same price and set as default. The owner can always change it.
- First sale/stock-in of a Universe item creates the shop's own item row (catalog_id = Universe id), so the existing per-shop price rules apply.

## Money (20–21 Dec 2026, owner)
- Payments are manual: the shop pays the owner by UPI or cash; the owner records it in Admin → Money and the plan starts at once. Discounts at the owner's discretion (codes or a lower amount; the note keeps list price and discount).
- (Replaced on 22 Dec, see below) Shops saw Pilot and Pilot Pro ₹99/month.
- Forecast stays on the paid plans; for now it shows a "coming soon" nudge (the more accurately the shop records, the better the forecast).
- 7 grace days after paid-till; then the shop drops to Pilot (pilot shops) or Free, computed on read (no scheduled job). Paying early extends from the paid-till date.
- Money is integer paise; dates are India time. Receipts are numbered per financial year (DU/2026-27/0001).
- Sponsored items: only items the shop stocks, at the shop's price, max 2 per page, shop can opt out. Revenue share to shops is not built yet.
- Rules are checked by supabase/checks/plan-checks.sql (run it in the Supabase SQL editor; it changes nothing).

## Offline (21 Dec 2026, owner)
- Bills and udhaar work offline; every other screen says it needs internet. Up to 1 day offline. No voice offline: tap items.
- Two phones offline together: keep everything, then show a "Yeh dekh lein" check list on Home (stock below zero, same payment twice, same new name).
- Same new name on two phones: the bill joins the existing person and is flagged (names stay unique per shop).
- Offline sale times from the phone are trusted only within the last 48 hours (else the server time is used).

## Pilot plans and tools (22 Dec 2026, owner)
- Two plans in the pilot: Pilot (₹0) and Pilot Plus (₹149/month, monthly only, no half price). At launch: Free, Plus ₹249/₹649, Pro ₹399/₹999 (month/quarter). The owner decides when the pilot ends.
- Offline and the better voice are paid only. Known risk: a free shop cannot save a bill while the net is down.
- The core stays free: bills, udhaar, stock, online shop, supplier book, counter reminder.
- Udhaar is never closed by itself after a UPI payment; the merchant does it.
- The pilot must cost nothing to run beyond the voice credit (up to ₹500, more if it goes well). Anything with a real running cost (WhatsApp agents, automatic sends) waits for launch.
- Launch agents ask the owner first; each can be set to auto, ask or never.
- Spoken prices, removing an item by voice, and wholesale words (darjan, bori, katta, peti, carton) work in a bill and in stock-in. What one bori holds is asked once per item and kept on that phone.

## Second look at /v2 (22 Dec 2026, owner)
- A full second design lives at `/v2` for the shop, the customer pages and the admin. `/` keeps the current look; neither is final until real shops have tried both.
- The first `/v2` (masala dabba) was rejected by the owner as too loud. Rebuilt from zero the same day: white, teal, pale teal and a little amber in golden-ratio shares, 3 tabs, the bill on one screen. (Look replaced on 24 Dec.)
- The owner then found the rebuild too plain and its layout wrong, and left the reference app to us. Chosen: a PhonePe-style layout (labelled shortcuts on Home and Aur, Bolo in the middle of 4 tabs, white panels on a pale ground) in the same three colours. Applied to shop, customer pages and admin.
- Next, same day: icons, colours and type still wrong, admin looked like the first version, the customer page too bland, merchant screens without depth. Then: "make it look professional", the UPI-app direction is fine but must suit merchants and the whole app. Done: navy, blue and amber instead of teal; "to collect / to pay" on Home; quick-commerce customer shop with drawn pictures; own menu and first page for admin.
- Then, after questions (22 Dec 2026), the owner fixed the split. **Customer pages** (`/s /o /b /k`) use the new look at every address, laid out like Blinkit, drawings kept, pick up only. This replaces the earlier rule that shared links keep their old look; the links themselves still work, with and without `/v2`. **Merchant app:** `/` is version 1, what shops see; `/v2` is what the owner tests. Same app, same database, not a separate product: when approved it becomes the default. **Admin** is version 1 everywhere, its second look is deleted.
- Merchant `/v2` was to be refined, not overhauled: a mix of PhonePe Business and Khatabook. Home has four shortcuts instead of eight, "Paisa mila" is new, and today's bills can be filtered by payment.
- Sixth round (22 Dec 2026, owner): `/v2` refined on spacing, lines and icons; the plan line moved from the bottom of Home to the first screen, because at the bottom many would miss it.
- `/v3`, a dashboard version of the shop app, was tried the same day and removed by the owner.
- **Seventh round (22 Dec 2026, owner): the looks swapped.** `/` is the new look, `/v2` the first one; `/v3` links open `/`. Home shows more of the shop's own numbers (orders by stage, the week, who owes, what is low, best sellers); an empty block is left out. The plan page is one offer, one button and one table.
- **Plans, gently (22 Dec 2026, owner):** every tool shows on the free plan without a lock. Opening a paid one says what it does, which plan has it, the price, and that the rest stays free, with "Not now". The plan page compares Free and the paid plan side by side. Home says each thing once.
- **Online order flow (22 Dec 2026):** new, packing, ready, bill. An order can be closed with a reason at any step before the bill, so one nobody collects does not stay open; a ready order can go back to packing; it cannot be marked ready with nothing available. The customer sees an order number to say at the counter, the total, and the reason in their own language. The app rings while it is open; closed phones get a notification (next entry).
- **Online orders, pay at pickup only (23 Dec 2026, owner):** no advance payment, so no refunds; free for every shop. New-order notifications are the phone's own free ones, never WhatsApp; each phone turns them on in the online shop page. When accepting, the shop picks when it will be ready (15, 30 or 60 minutes) and the customer sees that time. No answer in 30 minutes closes the order and tells the customer; an order placed while the shop is shut counts from opening (hours set by the shop, 8 am to 9 pm until changed). The shop sees when a number has left orders uncollected before; nobody is blocked for it.
- **One upgrade message (23 Dec 2026):** every limit says what the free plan includes, then the plan and price, then that the rest stays free (`components/PlusNote.tsx`). A paid shop at its own limit is not told to buy its own plan.

## 23 Dec 2026: shop app round
- **Light is the default** in the shop and the admin, even on a phone set to dark (the owner first asked for dark, then changed it the same day). Dark and "same as phone" are in Settings, top; the admin has its own switch. Customer pages are always light.
- On a laptop the shop app shows at phone width.
- A bill or stock list in progress is kept on that phone for 12 hours and opens again; an online order's bill is not kept (it reopens from the order).
- "Yahi wali?" never offers two sizes, flavours or spellings of the same thing. An item no list has can be typed in; the list is checked first.
- The owner's TEST shop is always Pro, price 0, not income.
- Customer shop is built like a quick-commerce app: shop name first, aisles, search, filters and sorting, works at any width, small "Powered by Digi Udyog" at the bottom.
- **Customer pages, 23 Dec 2026** (look replaced on 24 Dec; basket, half-kilo steps and aisles still hold). Goods stand on a drawn shelf with a yellow price label; the shop's name board is navy with an amber edge on every customer page; the first screen shows 7 aisles and "See all". The basket stays on the phone for 3 days. Loose goods sold by kg or litre go up by half. An item's aisle is learned from the item list (`app/scripts/build-aisles.mjs`).
- **Pack photos** (`app/public/packs`, about 7 KB each, mapped in `app/src/ui2/packs.ts`): only when brand, flavour and pack type match the item, checked by eye. Everything else keeps its drawing. The owner rejected the first set (shopper photos) and chose the brands' own website pictures, knowing that these belong to the brands and nobody has given permission: if a brand objects, delete its files and lines. A few clean ones from Open Food Facts (files ending `-off`, CC BY-SA) stay for brands whose sites refuse automatic visits. They are app files, so they use no database space.
- **3,029 items have a photo (24 Dec 2026, owner asked for 3,000;** it was 1,310). Every picture was looked at beside its name; group shots, packs with a price or "free" offer printed on them, and turned packs were left out or removed. Brands whose sites refuse automatic visits (Aashirvaad, Amul, Surf and others) keep their drawings, so only 67 of the 326 most common items have a photo.
- A merchant can undo a bill, udhaar entry, stock change or return for 24 hours (Aur > Undo).
- The new admin is at `/v2/admin` until the owner approves it; then it replaces `/admin`.

## 24 Dec 2026: all three sides redesigned again (owner)
- The owner called the admin, the shop screens and the customer pages badly made and AI-looking, and asked for each from scratch. Nothing may look AI-made; the rules are in `docs/design-rules.md`.
- **Admin:** five places (Today, Shops, Money, Orders, Reports), no cards. Today is the dashboard: five numbers, one chart, who needs a call, and a register of shops by days; one choice of measure and day drives all of it. It refreshes by itself every 2 minutes.
- **The team shares one admin account** (owner). So signing out signs out only that device, and a guide for teammates is inside the admin (`#/help`); the search box finds its tasks. The app cannot tell which teammate did what.
- **Shop app:** the eye that hid the amounts is gone (owner). New layout, colours and contrast.
- **Customer pages:** almost the same layout as quick-commerce apps, on phone and laptop (owner). Only the layout: no other brand's name, logo or colours, no made-up times, discounts or ratings.
- **Every screen is checked by a second reader** against published UX research; the findings used are listed in `docs/design-rules.md`.
- **Prices come from a dated source, never from memory** (owner). First use, 24 Dec: 47 of 88 prices in the test shops TEST and FREE were set from citymall.live (that day) and news of the Amul and Surf Excel price changes; the rest had no source and were left. Old price-tag sizes were corrected in 60 items of the list. Real shops' prices were not touched. The list itself still has no prices (24 Nov rule); whether to change that is open.

## 24 Dec 2026, later the same day (owner)
- **No screen is built or goes live before the owner has approved its picture.**
- **Customer pages:** the new quick-commerce look is approved and live on the main link.
- **The main link keeps its present direction** and gets refinements only. The new shopkeeper look is separate, at `/v3`; its direction is approved, the pictures were refined once more. The admin gets a new design too.
- **Better hearing is 90 minutes a month**, free service first. Only Gemini 4 models, besides the speech model. Exception, not asked for but needed: spoken text is understood by Sarvam's text model first, because the free Gemini 4 model was too slow or busy in every test.
- **Listening stops by itself** after 10 to 15 seconds of nothing useful, and only the useful part of the sound is sent.
- **A shop sees from Admin only what it needs:** paid or not, until when, its receipts, what is due next. Never notes, references or names of the team.
- **Pilot:** nothing that costs money without asking first. New tools stay open to every plan until the ₹149 plan is settled (our assumption; [pricing](docs/pricing.md)).
- Helpers get their own PIN and limits.
- **Up to 5 phones for one shop, without double bills** (owner). The app asks "is this the same bill?" instead of saving it twice, and every phone's screens follow the others by themselves. Known risk: two shops could share one ₹149 account.
- **The ₹149 plan must do work for the merchant, not show reports** they can work out themselves (owner). The proposal of the same morning is rejected; a new one is being written.
- **Admin: mostly white and black, other colours only where needed, and far more features** (owner). Pictures first.
- **`/v3`: the direction is good, layout and looks need one more round** (owner).
- **Another coding language is allowed if it is better** (owner), but only after a yes to the options.

## 24 Dec 2026, evening (owner)
- **Customer side approved**: search, checkout and order pages as drawn; Home with the slim "usual" box. Tapping only, no voice there. Same look and layout as quick-commerce apps.
- **Shopkeeper app: the earlier modern direction** (green signboard, photo tiles, amber speak bar, 4 tabs). The two paper-like remakes (A and B) are dropped.
- **Admin must do more**, still black and white.
- **Messages between admin and shops go both ways**: in the app, or by a WhatsApp link with the words ready; the shop has an inbox icon with a number and can write back.
- Review scores below 9 are not good enough.
- **Usage limit comes first**: see "Saving usage" in CLAUDE.md.
- The shop's phone number shows on its online shop, with a switch for each shop (our reading of the approved pictures; say so if wrong).
- **New admin approved** from the pictures of 24 Dec (black and white, 12 laptop pages, 6 phone screens). Build it at `/v2/admin`.
- **Shopkeeper app: drawn again from zero** (owner; the green signboard direction is dropped too). It must be modern, very easy, and feel like an app they already use every day. Drawn as a chat list like WhatsApp; waiting for the owner's yes.
- **WhatsApp-style shopkeeper app rejected** (owner, 24 Dec). Wanted: a professional daily app of the PhonePe kind, but not a copy: own elements, premium and modern colours and layout.
- **Parchi drawing rejected** (owner, 24 Dec): "childish and really AI made". Drawn again from zero as a shop register, `docs/design-source/register/`: maroon of a khata book's cloth cover for the page head and the speaking key, black for money keys, everything else ink on white with thin lines; IBM Plex Sans; no cards, circles, avatars or drawn pictures. Waiting for the owner.

- **Barcode scanner: not to be made** (owner, 25 Dec).
- **Register drawing, and the dark-teal one with a bill sheet over Home, rejected** (owner, 25 Dec): wrong philosophy. Draw from absolute scratch with the PhonePe Business app as inspiration.
- **Customer Home**: rows of categories always fill the width, and things with a real photo come first, as in the approved picture (25 Dec).
- **Customer Home polish approved from pictures** (owner, 25 Dec): amber only on "Add all", each part of the shop has its own quiet tile colour, "All" is a white tab joined to the page, names take two lines at most.
- **Shopkeeper app goes back to the look before 24 Dec, without the polish tried on 25 Dec** (owner chose it from pictures, 25 Dec; the polish is commit a089795): navy and blue, Bolo in the middle, Home with the week, who owes and best sellers. Kept from the later version: every fix, and no eye button. The drawings made since are dropped; the PhonePe Business style redraw is on hold.
- **Shopkeeper app: like the live navy look, but improved** (owner, 25 Dec). Same colours, font, icons, five tabs and amber Bolo in the middle. Drawn as a pressable sample, `docs/design-source/merchant-home/tri/navy.html`, built and live the same day (next entry). The "Note" look (coloured notes with engraved lines) stays saved beside it as a second choice; its flat version was rejected. On the bill page Cash, UPI and Udhaar always stand well apart.

- **25 Dec: "Build improved navy".** The sample `docs/design-source/merchant-home/tri/navy.html` is built into the shop app: bill rows with photo and stepper, three equal ways to pay, "Abhi karna hai" on Home, four shortcuts with the shop's payment QR, "Yaad" on every udhaar row, two columns in Aur. A paid bill without a name goes straight Home, where it can be taken back for one minute. Kept against the sample: the plan line (shops that pay do not see it) and the two notices, rate changed and asked for, as rows in "Abhi karna hai". Best sellers left Home.

- **25 Dec, after the navy look went live** (owner): Orders takes the place of "Mera QR" on Home (the QR is in Aur); the plan is a box with what it gives and its price; every tile in Aur says what is going on there; no lone tick or number on an empty page after saving (`Done.tsx`); typing on the bill page, the list changes with every letter; a loud bell for orders and a lower one for messages; an amber banner for 5 seconds on arrival and when the app opens; new dark colours.

## 25 Dec 2026, evening (owner)
- **Paid tools carry a crown** everywhere they are named. The Plans page must never be empty: Pilot Plus is offered to every shop while it is the only plan on sale.
- **Item list 27,500**, photos goal 5,000. Not reached: see next-steps. Damaged photos are repaired or removed, never left in.
- **`/v4`**: a further look, asked for by name, with the Apple and frontend design skills. Same screens and data in other clothes (one file, `app/src/ui2/v4.css`): red of the bahi khata, floating glass bar. The main link stays navy until the owner chooses.
- **Online order flow and the ₹149 plan**: planned first (online-store.md, pricing.md), built after a yes.
- **Stores were asked (25 Dec): the present plan is not worth ₹149 a month to them** (owner). New features may be built for it.
- **`/v4`: the bar sits on the bottom edge**, not floating (owner).
- **Online orders and the shop are connected more closely** (owner's go): see online-store.md, "Built on 25 Dec".
- **25 Dec, mic and bill are one page:** search box on top, then the mic box, then the items (owner). Pressing Bolo opens it with the mic already on; pressing an item while speaking does not stop the mic.
- **25 Dec, customers without the QR** find their shop at `/s` by name or phone. No browsing of shops, so no shop sees its customers led to a rival (our assumption, the owner can change it).
- **25 Dec, plan:** udhaar vasooli, helpers, supplier rates, WhatsApp order to bill and profit were refused as reasons to pay ₹149. New list in docs/pricing.md, proposal 6.
- **25 Dec, home delivery:** the shop delivers its own online orders. Only Admin turns it on, for shops that are running, on the plan and take online orders. Pilot Plus: 2 phones instead of 5 (owner).
- **25 Dec, staff accounts and their settings are part 2:** shown as "coming soon", planned with the owner in detail first, built after that. Remind the owner at the end of every reply until it is built (owner).
- **25 Dec, Pilot Plus costs ₹99 a month** instead of ₹149 (owner).
- **25 Dec, a deleted shop is gone everywhere** (owner): the server refuses it at once, open phones clear all its data, waiting bills too. Payments recorded in Admin stay in the income (ours).
- **25 Dec, one word for each thing** (owner: the shop terms were too alike): "Shop ID" / "Dukaan ID" (was code), "PIN" only for the login secret, "Postal code" (was PIN code), "Link for customers" (was online shop address). Admin fills in the Shop ID and PIN by itself; the owner gets them on WhatsApp.

## 25 Dec 2026, night (owner)
- **Item list as large as real sources allow** (target 50,000): 37,291 after the first pass. Names only from dated sources; none invented. Photos: studio pictures only, target 15,000; keep them full and uncut.
- **A general word is never guessed** ("chips", "sabun"): 1) the shop's own item of that name, 2) its clear usual (70% of at least 5 bills), 3) else ask "Kaunsa?", best sellers, then stocked, then common brands (`app/src/voice/kinds.ts`).
- **25 Dec, home delivery is hidden completely** (shop, customer, plan page, Admin) until everything about it is built, staff accounts included; done later (owner). This replaces "coming soon" and "Admin turns it on". To-do list: docs/next-steps.md.
- **26 Dec, one look only** (owner): `/v2`, `/v3` and `/v4` are removed for shops and customers; their links open the same page in the main look. The new admin keeps its address `/v2/admin`.
- **26 Dec, shop details** (owner): Settings has one page for name, mobile number (shown or hidden), address, opening hours, weekly day off, "closed today", a notice for customers, UPI ID and logo. Customers see them on the shop, order, bill and khata pages. While closed, orders still come in; the 30 minutes to answer start at opening (ours).
- **26 Dec, usual items** (owner): worked out from the last 10 orders the shop said yes to, sent from this phone. Things bought in at least half of them are ticked; the customer can change ticks and amounts, sold-out things can be asked for (ours).
- **26 Dec, limits against attacks** (ours): from one internet connection at most 10 orders and 20 item requests an hour for one shop, and 15 wrong PINs in 10 minutes over all shops. Easy PINs (123456, 111111) are refused in the new admin.
- **26 Dec, the More page** was hard to scan (owner): picture buttons, three to a row, six groups of 3 or 6. Filled amber there means only "something waits"; the paid crown is quiet (ours).
- **26 Dec, shop's app split from the customer pages:** a customer's first visit is about 0.27 s faster; a shop's very first opening is about 0.15 s slower, daily opening the same. The More page and Settings also open without internet (ours).
- **26 Dec, only what is live stays** (owner): the drawn designs in `docs/design-source/` are deleted (last in commit f06fe94). Older entries that name that folder are history.
- **26 Dec, barcode billing is wanted** (owner). Replaces "not to be made" of 25 Dec. Plan first: `docs/barcode-plan.md`.
- **26 Dec, MRP may be stored** for things normally sold at MRP (small packs, matches, cold drinks), and barcodes for all items (owner). Replaces "names only, never prices" of 24 Nov for these. The shop's own price still wins; every MRP carries its source and date (ours). Targets: 50,000 items, 5,000 photos.
- **26 Dec, barcode scan on the bill page** (owner): the bill page keeps its look; only a Scan button beside the search box is added, for every shop, free, by phone camera. A new shelf-style bill page was built and turned down the same day (last in commit 5669def). Phones that cannot read barcodes do not see the button (ours).
- **26 Dec, mic on the bill page** (owner): the mic inside a bill only makes the bill; payments, stock, questions and the rest need Bolo, also while a bill is unfinished (it stays kept). The bill page and its animations stay as they were; the camera shows one red line, no drawn frame.
- **26 Dec, prices with barcodes** (owner): a price from the barcode list is kept only where it is obviously the MRP or selling price, such as low-priced and low-margin items. Built as: up to ₹100 (ours).
- **26 Dec, visit log in the new admin** (owner asked): what merchants say, in their own words, with what was promised. "What to improve" is ranked by the number of different shops, not by how often one shop says it. Notes stay when a shop is removed, without the link to it (ours). The old `/admin` only links there.
