# Spec: v2 Home (`/v2`)

## Objective
A new Home for the shop owner, built from scratch after 4 rejected looks. Owner's brief: "extremely thorough and detailed, really good and very easy to use". Every part of the shop on one screen, real data only. Live `/` stays unchanged until the owner approves.

## What is on it (top to bottom)
1. Green header: date, QR, Settings, shop name, today's sales vs yesterday, Cash / UPI / Udhaar given, last 7 days chart (one line when the week is empty).
2. Offline / waiting-to-sync note; new online orders banner.
3. "Kya karna hai?": Bill banao, Maal aaya, Parchi ki photo, Saaman wapas, Galla gino, Kuch poochho.
4. Udhaar: total, people owing, today given/received, top 3 to collect from with WhatsApp reminder.
5. Maal: out/low items (top 3), today's 3-item count, supplier dues.
6. Aaj ke bill: latest 5 with time, items, amount, how paid.
7. Aur sab: Hisaab, Online orders, Online dukaan, Supplier, Parchiyaan, Thaile, Plan, Settings, Terms.
8. Dock: Home, Bills, Bolo (mic), Udhaar, Maal.

## Rules
Text >= 18px (secondary >= 17px), buttons >= 56px with icon + word, Hindi/Hinglish/English, udhaar amber-brown never red, nothing fake: each part shows real data, an honest empty line, or "did not load". A failed refresh keeps the copy already on screen; day-scoped data is cached per IST day.

## Look
Palette dealt from the taste library ("Bone, green, chocolate"): bone #E5E1D8, chocolate ink #2A1D17, green #3F6A35. Maal blue #2D5B78, udhaar #8A4B12. Martel Sans (correct Devanagari shaping, lining figures). Each card's title strip is tinted in its part's colour.

## Commands
`cd app && npx tsc -b && npx vitest run && npx vite build`

## Boundaries
Always: keep `/` unchanged, run the commands above. Ask first: DB changes, anything that costs money, merging to main. Never: sample data in the app, red for udhaar, icon-only buttons.

## Verified
367/367 tests (12 for homeLogic), build green, TEST shop data at 390px in 3 languages, break-ui worst case at 320/390 and 1.3x zoom (no overflow, every button >= 56px), one/empty/error/offline states, impeccable detector clean for this screen.
