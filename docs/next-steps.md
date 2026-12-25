# Next steps (24 Dec 2026)

## In work (24 Dec, evening): start here in a new chat
Drawn screens are web pages in `docs/design-source/` (`m.html?s=1..6` shopkeeper, add `&w=320&h=640` for a small phone; `adm.html?s=1..14` admin; `ch.html`, `cu.html?s=1,2` customer). They need `packs/` = `app/public/packs` and the Figtree and Mukta fonts beside them. Delete the folder once everything is built.
1. **Build the new admin (approved 24 Dec)** at `/v2/admin`, in `app/src/screens/desk/`, from `adm.html?s=1..14`. Start with the Messages pages, because they need item 3. Black and white, colour only for state. Real data only: a figure we do not collect is left out, not made up.
2. **Speed is live** (`0056_speed.sql`; Home on a slow phone 47 s to about 1 s of work, measured by simulation). Left: test on a real old phone; names such as "nisha" or "lokesh" may be heard as items; an item outside the common list can be missed in the first 9 seconds after opening; long-term cache for photos in `app/vercel.json`; a smaller login logo.
3. **Inbox both ways**: tables and functions are live (`0055_inbox.sql`). Left: actions `inbox`, `thread`, `message` in `supabase/functions/admin/index.ts` and deploy; a Messages page in `app/src/screens/desk/`; the shop's icon with number in `app/src/ui2/Home.tsx` (`shop_pulse` already returns `inbox`, share it in `lib/orders.ts`), an `/inbox` screen in three languages, `inbox` in the read list of `lib/supabase.ts`; tests, and the attack check. Phone notifications for messages are left out for now.
4. **Shopkeeper app: the live version at `/` is kept** (owner, 25 Dec, later the same day). The new drawing below is on hold: do not start it unless the owner asks. The brief, if they do: at `/v3`, draw it again from absolute scratch, inspired by the PhonePe Business app** (owner, 25 Dec). Start here in a new chat, no helpers.
   - What the owner wants: a merchant payment app's way of working, extremely professional, premium, modern, very easy, for daily use; own elements, not a copy. No WhatsApp look, no register or bill-sheet idea, **no barcode scanner**.
   - Checked facts about PhonePe Business: `docs/design-source/paybiz/phonepe-facts.md` (store name bar, "today's collection" amount with number of payments over a plain list, History with Transactions and Settlements, date and filter chips, tabs Home, QR, Account, History). Home's right half, QR and Account pages could not be seen: ask the owner for 3 or 4 screenshots of his own app first.
   - Reuse from `docs/design-source/paybiz/` only the materials: Google Sans, icons, pack and loose photos, QR maker, the press-through engine (`app.js` draws `?s=1..7` as sheets, else a working prototype; `flow.mjs` presses through it). Its layout is the rejected dark-teal and marigold one: do not keep it.
   - Then: pictures of Home first, the owner's yes on Home, only then the other screens; then build, billing and taking money first.
5. **Photos**: 2,708 photo files after removing 11 wrong ones and adding 6. Correct the counts in README. 14 photos have small holes from cutting (worst `oil-patanjali-soya`).
6. **Research document**: chapters 1 to 5 are written; "The short version" and "Sources and trust" are empty.
7. **New ₹149 proposal** for [pricing.md](pricing.md): WhatsApp order becomes a bill, monthly ration lists, udhaar promises followed up, calling back customers who stopped, 5 phones, 90 minutes of better hearing. Sending by itself needs the paid WhatsApp service, so every message is one press.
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
- **Pictures of 24 Dec, yes or no:** refinements of the present look, the plan and payment page. Nothing of these is built.
- What goes into the ₹149 plan ([pricing.md](pricing.md), proposal of 24 Dec)?
- Turn on Google billing before the first real shop? The free speech service may keep and review recordings.
- May the new admin replace `/admin`?
- Should the item list carry a printed price as a hint? Today it may not (DECISIONS, 24 Nov).
- One shared admin account, or one for each teammate? Shared means nobody can see who did what, and the password must change whenever someone leaves.

## Only the owner can do
Find the pilot shops · in Supabase, Authentication: turn off new sign-ups and turn on leaked-password protection · photograph about 100 common packs in one shop (their brands' sites refuse us) · change the admin password before the first real shop · have the Terms read by a lawyer.

## Later, if shops ask
Returns shown on the customer's bill · customers asking for an item the shop does not list.
