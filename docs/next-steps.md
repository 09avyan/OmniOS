# Next steps (25 Dec 2026)

## To do later: home delivery with staff accounts (all of it hidden until finished, owner 25 Dec)
**Built and tested, but hidden:** customer writes an address, shop accepts, packs, sends, makes the bill; areas and smallest order; Admin's switch per shop; a delivery-only staff phone (own PIN, own deliveries, cash count).
**To do, in this order:**
1. Plan staff accounts and their settings with the owner: what staff may do (deliver only, or also bill at the counter); what they never see (sales, udhaar, rates); who may give a discount or undo a bill; one phone each or shared; how their cash is counted; what the owner sees about each person.
2. Build those settings. Then a full trip on real phones: shop, staff and customer.
3. Still missing: an alert on a closed staff phone; cash still with staff on the day-close page; decide on a delivery charge and time slots.
4. Open it: `DELIVERY = true` in `app/src/lib/delivery.ts`, plan feature `delivery`, `limits.staff` = 3, and the plan page. Then one shop for a week.

## In work: start here in a new chat
The drawn designs were removed on 26 Dec 2026 (owner): only what is live stays. They are still in the git history, in commit f06fe94, folder `docs/design-source/`.
1. **New admin: built** and live at `/v2/admin` (pages in `app/src/screens/desk/`). Left: the Messages pages (item 3), and the owner's yes to replace `/admin`.
2. **Speed is live** (`0056_speed.sql`; Home on a slow phone 47 s to about 1 s of work, measured by simulation). Left: test on a real old phone; names such as "nisha" or "lokesh" may be heard as items; an item outside the common list can be missed in the first 9 seconds after opening; a smaller login logo.
3. **Inbox both ways**: tables and functions are live (`0055_inbox.sql`). Left: actions `inbox`, `thread`, `message` in `supabase/functions/admin/index.ts` and deploy; a Messages page in `app/src/screens/desk/`; the shop's icon with number in `app/src/ui2/Home.tsx` (`shop_pulse` already returns `inbox`, share it in `lib/orders.ts`), an `/inbox` screen in three languages, `inbox` in the read list of `lib/supabase.ts`; tests, and the attack check. Phone notifications for messages are left out for now. **Shop side done 25 Dec**: the bell opens `/khabar` with our messages. No box to write back until the admin Messages page exists, or shops would write to nobody. A message does not wake a closed phone yet; an order does.
4. **Shopkeeper app: improved navy look** (owner, 25 Dec: "build improved navy"). Live on both sites since 25 Dec. Left as they were on purpose: the page after a bill that has a name (it sends the bill on WhatsApp), the search box on Udhaar, the Maal and Orders pages. Still to do: one real shopkeeper makes a bill; look at it on an old phone in sunlight. On a small phone a long spoken list pushes the microphone picture below the button. Do not bring back the 25 Dec polish; the owner turned it down.
5. **Photos**: 3,693 files, for 37,616 items (25 Dec). Targets of 50,000 items and 15,000 photos are not reached: the dated sources gave out at 37,291, and studio pictures from brand sites and open databases are mostly used up (of 6,877 matches in the open food database most were shopper photos). More needs either shop-listing pictures (owner said no on 25 Dec) or photographing packs in a shop. A few old pictures may still have white parts cut out. 497 new names repeat a word.
6. **Research document**: chapters 1 to 5 are written; "The short version" and "Sources and trust" are empty.
7. **Pilot Plus** is ₹99 since 25 Dec (owner). Not yet proven: ask 3 shops if they would pay it.
7a. **Online orders**: built on 25 Dec, see [online-store.md](online-store.md). Try it with one shop and 10 real customers before adding more.
7b. When `/admin` goes: delete `app/src/screens/admin/`, `app/src/ui1/` and `app/src/styles/` with it.
7c. **Speed: done 26 Dec.** The shop's app is its own file (`src/OwnerApp.tsx`); customer pages no longer load it.
8. **Coding language** (owner must say yes to any change). Advice: keep the present web app; the 39-second wait is a design fault, not a language fault. Second choice: the same app inside a thin Android shell (Play Store, better microphone). Third: a full Android rewrite in Kotlin, months of work, only if real shops hit limits of the browser.
9. Later, at about 50 shops: row rules that use the index (`_visible_stores()`).

## Now
1. **3 to 5 real shops, one week.** All three sides have been redesigned several times without one real user; another round will not teach more. Watch: can they save a spoken udhaar bill unaided, do they come back on day 3, can their customers send an order unaided, which items are searched and not found.
2. Fix the top problems those shops hit, before new features. Read "heard vs saved" in Admin, Reports.
3. Core features, order proposed to the owner (24 Dec): voice bill in a noisy shop, then repeat bills and udhaar, then stock. Waiting for the answer.
4. Revenue: being planned with the owner ([revenue.md](revenue.md)).
5. Distributor side: planned, built at about 30 active shops in one area ([distributor.md](distributor.md)). Until then, ask 3 merchants for an introduction to their wholesaler.

6. Screens for the tools whose database side is ready (helpers, profit, expiry, GST bill, khata by photo, first day, printing), after the pictures are approved.

## Waiting for the owner
- Turn on Google billing before the first real shop? The free speech service may keep and review recordings.
- May the new admin replace `/admin`?
- Barcodes: 12,337 codes are connected to the scanner (26 Dec). Not tried with a real pack. 1,310 rows had a printed price from brand sites (compare-at), used only when the shop has no price.
- New bill page with barcode scan (hidden; `/bolo?manual=1&naya=1` turns it on for one phone): the owner tries it, 20 packs on 3 old phones, then a yes to show it to every shop ([barcode-plan.md](barcode-plan.md)). The page that opens from the big mic, and stock-in, still have the old look.
- Barcode scan is live on the bill page: the owner tries 20 packs on 3 old phones; fewer than 16 read within 2 seconds means take the button away ([barcode-plan.md](barcode-plan.md)).
- One shared admin account, or one for each teammate? Shared means nobody can see who did what, and the password must change whenever someone leaves.

## Only the owner can do
Find the pilot shops · in Supabase, Authentication: turn off new sign-ups and turn on leaked-password protection · photograph about 100 common packs in one shop (their brands' sites refuse us) · change the admin password before the first real shop · have the Terms read by a lawyer.

## Later, if shops ask
Returns shown on the customer's bill · customers asking for an item the shop does not list.
- Roz ki bandhi (daily milk and bread) and the other ideas of proposal 6 in [pricing.md](pricing.md).
