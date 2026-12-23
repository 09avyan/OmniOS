# Digi Udyog

A voice-first app that runs a kirana (neighbourhood grocery) shop, built for owners aged 40–65 on old, slow phones. The owner speaks or taps; the app makes the bill, updates stock and keeps the udhaar khata. (Formerly "OmniOS Dukaan"; the repo keeps the old name.)

- **Live:** omnidukaan.vercel.app and omnios-dukaan.vercel.app (both built from `main`) · admin at `/admin`
- **Customer links:** bill `/b/<code>` · udhaar khata `/k/<token>` · online shop `/s/<shop-slug>`
- **Try it:** shop code `TEST`, PIN `000000` (Chrome on Android for voice)
- **Docs:** plan [PLAN.md](PLAN.md) · decisions [DECISIONS.md](DECISIONS.md) · original brief [PROJECT.md](PROJECT.md) · design [DESIGN-v2.md](DESIGN-v2.md), first look [DESIGN.md](DESIGN.md) · next steps [docs/next-steps.md](docs/next-steps.md) · backend [docs/backend.md](docs/backend.md) · plans and money [docs/monetisation-plan.md](docs/monetisation-plan.md), [docs/pricing.md](docs/pricing.md) · distributor app, planned [docs/distributor.md](docs/distributor.md) · overview [docs/product-overview.md](docs/product-overview.md)

## What works today
- Hindi / Hinglish / English. Shop code + 6-digit PIN login; wrong-PIN lockout; list of logged-in phones.
- One mic on every screen: "Sharma ji, 2 kilo cheeni, 1 Maggi" → check card → bill saved, stock drops, WhatsApp link. Speech: the phone's own recogniser first, Sarvam when needed (₹100 credit, budget-capped), Gemini to understand hard sentences.
- Stock in by voice or supplier-bill photo, udhaar payments, returns ("wapas"), galla (cash drawer) check, Poochho (ask anything about sales or stock), Hisaab by day/week/month.
- Online shop for customers (pickup only) with orders the owner accepts and packs; customer bill and khata pages.
- Plans: **Pilot** (free, 1 phone, 21 days of history) and **Pilot Plus** (₹149/month, 2 phones, offline, full history, 45 min of better voice, 10 shop tools). Launch plans (Free, Plus ₹249, Pro ₹399) are stored but switched off. Payments are manual (UPI or cash, recorded by the admin). Limits: [docs/pricing.md](docs/pricing.md).
- **Two looks, one app and one database:** `/` is the new look (since 22 Dec 2026), for shops and customers. `/v2` is the first look of the shop app, kept so shops can go back. Admin uses the first look at every address. Old `/v3` links open the same page at `/`.
- Admin (English): shops, plans and payments, revenue, pilots, sponsored items, usage, logs, bags, CSV export.
- Works on slow networks: small Preact build, cached data, service worker; bills made offline are queued and sent later.

## How it is built
| Part | Where |
|---|---|
| App (Preact via React-compatible code, Vite, deployed on Vercel) | `app/` |
| Voice understanding (rules first, AI only when needed) | `app/src/voice/` |
| Screens | `app/src/screens/` (new look: `app/src/ui2/`, first look: `app/src/ui1/` + `app/src/styles/`) |
| Database tables and functions (Supabase, RLS on every table) | `supabase/migrations/` (order in `_apply_order.txt`) |
| Server functions: login, hear (speech), understand (AI), admin, order-push (new-order notifications; call once with `{"init":true}` to make its key) | `supabase/functions/` |
| Item catalogue + Universe (7,800+ items) | `supabase/seed/`, built into `app/public/universe/` |

## For developers
```bash
cd app && npm ci && npm run dev    # local app
npm test                           # unit tests
npm run build                      # type check + production build
```
Tooling (21 Dec 2026): Vite 8, Vitest 5, TypeScript 6, ESLint 10. TypeScript 7 is not used yet: the lint tool does not support it.

## Run with Docker
```bash
docker compose up --build   # then open http://localhost:3000
```
Demo shop: code `TEST`, PIN `000000`.
