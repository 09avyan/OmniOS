# Offline plan (built 21 Dec 2026)

Owner's answers: bills + udhaar work offline, everything else asks for internet; up to 1 day offline;
two phones may both work offline: keep everything and show a "Check these" list; no net = tap items, not voice.

## What already works (checked in code)
- Login survives no internet (`supabase.ts` keeps the session when the refresh fails for network reasons).
- App shell opens offline (`sw.js`: hashed files cache-first, pages fall back to `/index.html`).
- Home and Udhaar list show their last copy (`swr.ts`, kept on the phone).
- Bills made offline wait in a queue with a `client_key`; the server never saves one twice (`offlineQueue.ts`, migration 0015).

## The gaps
1. **Billing can't start after a restart with no net**: `loadShop()` needs `shop_bootstrap` from the server.
2. **Udhaar payments aren't queued**: `log_payment` fails offline and the payment is lost unless re-entered.
3. **Offline bills get the sync time, not the sale time**: a bill made at 9 pm and synced next morning lands in the wrong day.
4. **Numbers on screen don't move offline**: stock and udhaar balances stay as they were until sync.
5. **No clash checks** when two phones were offline together.
6. **No clear offline state**: other screens just fail with a load error.

## Build (5 steps)
1. **Keep the shop on the phone.** Save the `shop_bootstrap` result (items, prices, customers, balances) per shop with its time.
   If the server can't be reached, bill from that copy. Up to 24 h old: normal. Older: still bills, but the banner says prices may be old.
2. **One queue for bills + payments**, in the order they were made (an udhaar bill, then a payment against it, must sync in that order).
   - Migration 0039 (additive): `udhaar_entries.client_key` (unique per shop), `log_payment` gets a `client_key` and a "made at" time;
     `save_bill` takes "made at" too (accepted only within the last 48 h, else server time).
   - A new customer added offline gets a temporary id; a payment for them waits until their bill has synced and returned the real id.
3. **Screens update at once offline.** After an offline bill/payment, the phone's copy of stock and balances changes right away;
   waiting rows show a small "sync baaki" (pending) mark. A sync replaces the phone's copy with the server's.
4. **Clash list ("Check these" on Home).** The server records a flag (new table `sync_flags`, RLS on) when a synced item causes:
   - stock below zero on an item whose stock is tracked → one tap: "set the real count";
   - the same customer paid the same amount from two phones within 15 min → one tap: "remove one" / "both are right";
   - the same customer name added on two phones → one tap: "same person — join" / "different people".
   Nothing is ever dropped automatically.
5. **Offline look and limits.**
   - Thin banner: "Internet nahi — bill aur udhaar chalu · 3 sync baaki" (pending).
   - Stock-in, returns, galla, receipt photo, online orders, settings, plans: a sheet saying "Iske liye internet chahiye" (needs internet).
   - Mic with no net: "Internet nahi — item chunein" opens the tap list (search, recent items, big buttons).
   - Bill share/WhatsApp link: shown once the bill has synced ("link internet aane par").
   - Logging out with bills still waiting: blocked, with "pehle sync hone dein" (let them sync first).

## Checks (done = all pass)
- Playwright, airplane mode: cold start → PIN screen skipped (session kept) → make a cash bill, an udhaar bill for a new customer,
  and a payment → restart the page offline → all 3 are still there → net back → all 3 on the server, once each, with the original times.
- Two-phone test: both offline, both sell the last packet and both log the same payment → sync → 2 flags on Home, each fixed with one tap.
- SQL checks in `supabase/checks/plan-checks.sql` style for 0039 (dedupe, made-at clamp, flag creation), fully rolled back.
- Unit tests: queue order, temp-id handoff, local balance math. Build, tests and eslint as usual.

## Result (21 Dec, all checks pass)
- Browser, airplane mode on the TEST shop: cold start opened Home from the phone's copy; mic sent to tap-items; a cash bill,
  a payment from a khata, and an udhaar bill + payment for a person added offline all waited; page restarted offline, all 4 still
  waiting and balances already moved on screen; net back: all 4 saved once each, with the sale times (the 1-hour-old bill kept its time).
- Two-phone: same ₹20 payment logged from two "phones" → one card on Home → "Ek hatayein" undid one, balance correct.
- SQL: `supabase/checks/offline-checks.sql`, 14/14 pass, rolled back. Unit tests: `offlineQueue.test.ts`, 5 pass.
- Shop copy size: TEST (156 items) is 49 KB; the copy may grow to 1.5 MB (about 4,500 items).
- Same name added offline on two phones: the bill goes to the existing person and Home asks "same person?" (names are unique per shop).
- All test rows were removed afterwards.
- 24 Dec (0053): a bill made offline that another phone also made goes on the same list ("billed twice": remove one / both are right).

## Not in this plan
Offline stock-in/returns/galla, offline voice, more than 1 day, offline login on a new phone, a native app.

## Risks
- Phone storage: the shop copy goes in localStorage (≈5 MB per site). Measured: about 300 bytes per item; up to ~4,500 items fit. Bigger shops would need IndexedDB. [likely fine]
- A phone that stays offline more than 1 day and whose prices changed meanwhile bills at the old price; the banner warns, nothing blocks.
- Old phones can clear site data when storage is low; waiting bills on that phone would be lost. Can't fully prevent; sync runs whenever the net appears.
