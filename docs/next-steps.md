# Next steps (written 1 Dec 2026)

## During the submission review (to 2 Dec): freeze
Only invisible optimisations: speed, caching, bundle size, bug fixes that do not change what a user sees. No new screens, no copy changes, no logo change. Re-run `cd app && npx tsc -b && npx vitest run && npx vite build` before every push.

## Done 1 Dec
- Admin **Logs** tab: live activity feed of every logged event (voice bills heard vs saved, bills, returns, galla, stock, receipts, orders, AI calls, app opens) with filters, search, CSV, and a "voice accuracy" card (share of lines right first time).

## After 2 Dec, in this order
1. **Real-shop pilots (owner does the finding and onboarding, not coding).** 3-5 shops on Android + Chrome for a week. Read the logged "heard vs saved" data (`voice_save` events) and fix the top recognition errors first.
2. **Offline fallback, part 2.** The app shell already opens offline (service worker). Still to build: queue returns, udhaar payments and stock-in while offline with idempotent keys, a "will sync" banner, tests.
3. **Fix what pilots show.** Real phones (including an iPhone 6s), real prices, real udhaar flows. No new features until the top 10 problems are closed.
4. **Before any real shop** (owner decided to keep the admin password as is for now and handle these later after pilots): change the admin password; have the Terms and Conditions read by a lawyer; decide how a shop is onboarded (who gives the code and PIN).
5. **Logo**: pick one direction (still open); then update favicon and app icons.
6. **Later, only if pilots ask for it:** better speech recognition (Sarvam; owner not trying it now), daily WhatsApp summary, real payments for Plans (they are "coming soon" today), GST invoices, staff logins.

## Owner-only items
Find pilot shops; admin password; lawyer review; logo choice; decide if/when to turn on paid plans (prices on the Plans page: Dukaan 99 a month, Plus 249 a month, yearly 25% off).

## Open question for the owner
After the review, is the goal a competition result, real pilots, or both? Both is possible but pilots come first if the app is to survive real use.
