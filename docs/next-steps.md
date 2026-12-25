# Next steps (25 Dec 2026)

## Part 2, not built: Roz ki bandhi (remind the owner every time)
Daily milk, bread and curd for fixed families ([pricing.md](pricing.md), proposal 6, number 2). The owner wants it planned together in detail first; no code before their yes. Open questions: who brings it (the delivery staff or the customer comes), one list for the morning or two, what happens on a day with no mark, rate changes in the middle of a month, when the money goes into the khata, may the customer say "aaj nahi" themselves.
Home delivery (part 1) is live: try it with one shop and one staff member for a week.

## In work (24 Dec, evening): start here in a new chat
Drawn screens are web pages in `docs/design-source/` (`m.html?s=1..6` shopkeeper, add `&w=320&h=640` for a small phone; `adm.html?s=1..14` admin; `ch.html`, `cu.html?s=1,2` customer). They need `packs/` = `app/public/packs` and the Figtree and Mukta fonts beside them. Delete the folder once everything is built.
1. **Build the new admin (approved 24 Dec)** at `/v2/admin`, in `app/src/screens/desk/`, from `adm.html?s=1..14`. Start with the Messages pages, because they need item 3. Black and white, colour only for state. Real data only: a figure we do not collect is left out, not made up.
2. **Speed is live** (`0056_speed.sql`; Home on a slow phone 47 s to about 1 s of work, measured by simulation). Left: test on a real old phone; names such as "nisha" or "lokesh" may be heard as items; an item outside the common list can be missed in the first 9 seconds after opening; long-term cache for photos in `app/vercel.json`; a smaller login logo.
3. **Inbox both ways**: tables and functions are live (`0055_inbox.sql`). Left: actions `inbox`, `thread`, `message` in `supabase/functions/admin/index.ts` and deploy; a Messages page in `app/src/screens/desk/`; the shop's icon with number in `app/src/ui2/Home.tsx` (`shop_pulse` already returns `inbox`, share it in `lib/orders.ts`), an `/inbox` screen in three languages, `inbox` in the read list of `lib/supabase.ts`; tests, and the attack check. Phone notifications for messages are left out for now. **Shop side done 25 Dec**: the bell opens `/khabar` with our messages. No box to write back until the admin Messages page exists, or shops would write to nobody. A message does not wake a closed phone yet; an order does.
4. **Shopkeeper app: improved navy look** (owner, 25 Dec: "build improved navy"). Live on both sites since 25 Dec. Left as they were on purpose: the page after a bill that has a name (it sends the bill on WhatsApp), the search box on Udhaar, the Maal and Orders pages. Still to do: one real shopkeeper makes a bill; look at it on an old phone in sunlight. On a small phone a long spoken list pushes the microphone picture below the button. Do not bring back the 25 Dec polish; the owner turned it down.
5. **Photos**: 2,998 files, about 3,140 of 27,500 items. The goal of 5,000 is not reachable from brand sites: Amul, Nestlé, Maggi, Haldiram's, ITC and Everest refuse automatic visits or cannot be reached; Dabur has only advertising banners; Patanjali loads its pictures by script. Best next step: photograph the 100 most sold packs in a shop.
6. **Research document**: chapters 1 to 5 are written; "The short version" and "Sources and trust" are empty.
7. **₹149 plan**: proposal of 25 Dec in [pricing.md](pricing.md) (udhaar vasooli and a Fayda page first). Needs the owner's yes and a one-week test by hand.
7a. **Online orders**: built on 25 Dec, see [online-store.md](online-store.md). Try it with one shop and 10 real customers before adding more.
7b. **`/v4`**: the owner compares it with the main link; then one of them goes.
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
- **Plan (25 Dec):** owner picks from proposal 6 in docs/pricing.md. Ours: home delivery first, after a 7-day test by hand in 3 shops.
