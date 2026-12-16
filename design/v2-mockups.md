# v2 Home: two mockups (16 Dec 2026)

Where: `/v2` (preview link from the PR). Static, sample numbers, buttons do nothing. Switch A/B and the language at the top.
Picture: `design/v2-mockups-home.png`. Code: `app/src/screens/v2/` (own lazy chunk; the live app at `/` does not load it).

## A: "Purana, behtar" (today's look, cleaner)
- Same colours and type as live: warm grey ground, black actions, teal = voice only, amber-brown = udhaar. Hanken Grotesk + Mukta.
- Today card gets a Cash / UPI / Udhaar bar, so the split reads at a glance.
- The udhaar card names the top 2 people to collect from (with days due), not only the total.
- Same Bolo bar above the 4 tabs, same three buttons (Bill, Maal aaya, Poochho).

## B: "Naya look" (khata pen blue)
- Idea: owners write the khata in blue ballpoint. Pen blue is the one action colour; the day's sales are written big in it, like a khata line.
- Type: Anek (Ek Type, an Indian foundry; Hindi and English in one family). Narrow, bold numbers fit big amounts on small phones.
- Home is a to-do list, not a stats page: "Abhi ke kaam" (new orders, who to remind about udhaar, the 3-item count). Each row has its own button.
- The mic is a big round button in the middle of the tab bar (Ghar, Bill, Bolo, Maal, Udhaar). Poochho folds into the mic.
- Adds "Kal se ₹520 zyada" (compared with yesterday).

## Both use only data the app already has
Today's sales split, yesterday's sales, udhaar balances with days due, new online orders, the daily 3-item count. No new backend needed for either.

## Known gaps (both)
- Tab labels and the QR/Setting labels are 15–16px (the 18px rule is for body text; same as the live app today).
- Dark mode not drawn yet. B's font is loaded from Google Fonts for the mockup only; it would be self-hosted if chosen.
- Not yet tested by the owner panel (DECISIONS: every persona ≥ 9/10 before shipping).
