# PhonePe Business: layout facts (gathered 25 Dec 2026)
[seen] = seen in screenshot. [read] = page/data opened. [snippet] = search excerpt. [inf] = my inference.
P = https://play.google.com/store/apps/details?id=com.phonepe.app.business
A = https://apps.apple.com/in/app/phonepe-business-merchant-app/id1463742453
Caveat: store pictures show dates from 2022-23. Listing updated 30 Nov 2026 (Android 26.11.18.0), but the live app may differ. [read] P

## 1. Home, top to bottom (only the LEFT half of one Home shot is visible)
- Dark-green status bar, green app bar: small "My Store" over bold shop name ("The Fruit Shop"). [seen] P
- Under it a promo banner card, pale blue, device picture left, text and small blue pill right (card machine ad). [seen] P
- Then one white card: small grey "Today's collection - N payments", big amount (Rs 2,211.19) below, left aligned. [seen] P
- Inside the same list: transaction rows: round purple payer icon, "09:15 AM, 23 Oct | name", thin dividers; 3 rows visible. [seen] P
- Bottom-anchored floating loan offer card, pale blue: headline, "KNOW MORE" text button, filled blue pill "GET L..."; it covers the list. [seen] P
- Header right side (bell/help on Home): cut off, NOT verified. Bell + Help pill are on History. [seen] A
- No quick-action grid appears in the visible part. Whether one exists (now or below) is NOT verified. [seen] P
- QR is its own bottom tab, not a home button in the visible part. [seen] P

## 2. Bottom navigation (exact labels)
- Home | QR | Account | History. Four tabs, icon in a filled circle above word; active blue, others grey. [seen] A
- White bar, no floating centre button. [seen] A

## 3. Pages
- History app bar: "History" left; bell and a "Help" pill right. Two sub-tabs: Transactions | Settlements, blue underline. [seen] A
- Transactions: chips "Date Range" and "Filter" > pale-green summary card, centred: "20th Oct, today's collection", very large green amount, "25 Transactions" pill. [seen] A
- Same card: "Settled from today's collection ... Rs 2,000" row, then clock note "auto-settled by 08:00AM tomorrow". [seen] A
- Then "Recent transactions": payer app icon, name (line 1), "time | UTR" grey (line 2), bold amount right, green "Settled" tag under it; "VIEW ALL TRANSACTIONS" link. [seen] A
- Older view groups rows under date headers ("04 Sept 2023, Yesterday") with a collapse arrow. [seen] P
- Settlements: blue info strip (auto-settle time) > "Settle Now" card with red "New" tag, expandable > month header with "GST Invoice" link > rows. [seen] A
- Settlement row: "31st Jan | 08:00 am", "UTR | Via AutoSettle", amount right, tag In Progress (amber) or Settled (green); in-progress row has a grey "credited within a few hours" box with HELP. [seen] A
- Other variant: "Today's Settlement Summary" card (total collection, already settled, to be settled later, deductions) then "Available for SettleNow Rs 5,000" + "Settle Now" pill. [seen] P
- Change Language page: back arrow, list of languages with native name over English name, tick on chosen, full-width blue "SAVE LANGUAGE" at bottom; "11 languages". [seen] A
- QR tab and Account/Profile tab: structure NOT verified (no picture or help text found).
- Web dashboard has Transactions and Settlements areas, with date/status filters and reports. [read] https://paymentsetu.com/blog/phonepe-business-web-login-pc/ (third party)

## 4. Visual system
- App bar solid green about #027B07; active tab blue about #337BB5 (underline); page grey #EFF1F0; summary tint #EEF9F0; info banner #E5F2F9; grounds white. Sampled from compressed pictures, approximate. [seen] A
- Purple appears only as PhonePe payer icons and printed QR/speaker hardware, not as app chrome. [seen] P, A
- Cards: white or pale tint, small radius (about 8dp), hairline or very soft shadow, about 8-12dp side margins. [seen, sizes estimated] A
- Buttons: filled blue pill in cards; full-width blue block button (small radius) with capitals on forms. [seen] A, P
- Type: Roboto-like; amounts bold; meta small grey (hard to read for older eyes [inf]). Tags are tiny pale-fill pills. [seen] A
- Icons: simple solid glyphs; nav icons sit in filled circles. [seen] A

## 5. Merchant reviews on layout/use
- Praise: "smooth, well-designed", "interface is clean"; asks for month filters and a widget of last 3-5 payments (iOS, 2025). [read] A
- Repeated forced logout/re-login (Android, 2026). [read] P
- Most low ratings are charges, speaker/card machine, support and loans, not layout. [read] P, A

## Paytm for Business (B = https://apps.apple.com/in/app/paytm-for-business/id1351301966)
- Settlement page: back + "daily once settlement in <bank a/c>" + download; segmented Payments | Bank Settlements; chips Date Range, Payment Source, Counter; "Today, 10 Oct"; Settlement Summary card with 3 columns Collection / Deduction / Net; settled row with UTR; "Available for Settlement" + "Settle Now" pill. [seen] B
- White ground, navy + cyan, rounded cards, cyan pill buttons. [seen] B
- Home and tabs: NOT visible in listing.

## Google Pay for Business (G = https://apps.apple.com/in/app/google-pay-for-business/id6475613159)
- Payments page: back + title + refresh/download/more; "Received since last settlement" big amount; deduction lines; "Settle now" filled + "Show details" outlined pills; tabs Transactions | Settlements; date headers with day total; rows: letter avatar, name, date-time, "+ amount". [seen] G
- QR page: white, centred: logo, "Scan & Pay", QR, shop name, phone, UPI ID, Share / Download / Order QR kit, BHIM UPI + app logos. [seen] G
- White ground, one blue accent, flat, lots of space. [seen] G
- Home and tabs: NOT visible in listing.

## Common to the apps [inf]
- One big money number on top of a plain list; detail under it (all three). [seen]
- Two sub-tabs money-in vs settlements (all three). [seen]
- Date/filter chips, date-grouped rows: name + time left, amount right, status small (PhonePe, GPay; Paytm has chips). [seen]
- "Settle now" pill next to the available amount (all three). [seen]
- QR with shop name is the hero of the collect side (PhonePe sticker, Paytm standee, GPay page). [seen]

## Pictures in /tmp/pro/ref/
pp_home_partial.png, pp_transactions.png, pp_settlements.png (crops); play_listing.png, appstore_listing.png, phonepe_strip.png, paytm_appstore.png, gpay_appstore.png
