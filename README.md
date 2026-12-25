# Digi Udyog

A voice-first app that runs a kirana (neighbourhood grocery) shop, built for owners aged 40–65 on old, slow phones. The owner speaks or taps; the app makes the bill, updates stock and keeps the udhaar khata. (Formerly "OmniOS Dukaan"; the repo keeps the old name.)

- **Live:** omnidukaan.vercel.app and omnios-dukaan.vercel.app (both built from `main`) · admin at `/admin`
- **Customer links:** bill `/b/<code>` · udhaar khata `/k/<token>` · online shop `/s/<shop-slug>`
- **Try it:** Shop ID `TEST`, PIN `000000` (Chrome on Android for voice)
- **Docs:** see "Where things are" below

## What works today
- Hindi / Hinglish / English. Login with Shop ID + 6-digit PIN; wrong-PIN lockout; list of logged-in phones.
- One mic on every screen: "Sharma ji, 2 kilo cheeni, 1 Maggi" → check card → bill saved, stock drops, WhatsApp link. Speech: the phone's own recogniser first, Sarvam when needed (₹100 credit, budget-capped), Gemini to understand hard sentences.
- Stock in by voice or supplier-bill photo, udhaar payments, returns ("wapas"), galla (cash drawer) check, Poochho (ask anything about sales or stock), Hisaab by day/week/month.
- Online shop for customers (pickup only), laid out like a quick-commerce app on phone and laptop, with orders the owner accepts and packs; customer bill and khata pages.
- Plans: **Pilot** (free, 1 phone, 21 days of history) and **Pilot Plus** (₹99/month, 2 phones, offline, full history, 90 min of better voice, 10 shop tools). Launch plans (Free, Plus ₹249, Pro ₹399) are stored but switched off. Payments are manual (UPI or cash, recorded by the admin). Limits: [docs/pricing.md](docs/pricing.md).
- **Two looks, one app and one database:** `/` is the new look (since 22 Dec 2026), for shops and customers. `/v2` is the first look of the shop app, kept so shops can go back. The new admin waits for approval at `/v2/admin`; `/admin` is the first one. `/v4` is a further look to compare: the same screens in red and glass, one file, `app/src/ui2/v4.css`. Old `/v3` links open the same page at `/`.
- Admin (English): shops, plans and payments, revenue, pilots, sponsored items, usage, logs, bags, CSV export. Adding a shop needs only its name: Shop ID and PIN are filled in and go to the owner on WhatsApp. Deleting a shop clears its phones too.
- **Built but hidden:** home delivery and staff accounts, until all of it is finished ([docs/next-steps.md](docs/next-steps.md)).
- Works on slow networks: small Preact build, cached data, service worker; bills made offline are queued and sent later.

## How it is built
| Part | Where |
|---|---|
| App (Preact via React-compatible code, Vite, deployed on Vercel) | `app/` |
| Voice understanding (rules first, AI only when needed) | `app/src/voice/` |
| Screens | `app/src/screens/` (new look: `app/src/ui2/`, first look: `app/src/ui1/` + `app/src/styles/`) |
| Database tables and functions (Supabase, RLS on every table) | `supabase/migrations/` (order in `_apply_order.txt`) |
| Server functions: login, hear (speech), understand (AI), admin, order-push (new-order notifications; call once with `{"init":true}` to make its key) | `supabase/functions/` |
| Item catalogue + Universe (37,616 items) | `supabase/seed/`, built into `app/public/universe/` |
| Pack photos | `app/public/packs/`, mapped in `app/src/ui2/packs.ts` |
| Database checks (undo themselves) | `supabase/checks/` |

## Where things are
| Topic | File |
|---|---|
| Rules for every session | [CLAUDE.md](CLAUDE.md) |
| What the owner decided | [DECISIONS.md](DECISIONS.md) |
| The product: brief, short profile, overview | [PROJECT.md](PROJECT.md), [PRODUCT.md](PRODUCT.md), [docs/product-overview.md](docs/product-overview.md) |
| Next steps | [docs/next-steps.md](docs/next-steps.md) |
| Design: rules and all three sides, nothing may look AI-made | [docs/design-rules.md](docs/design-rules.md) |
| Design: the first look (`/v2`) | [DESIGN.md](DESIGN.md) |
| Made-up test users and what they said (history) | [docs/merchant-walkthrough.md](docs/merchant-walkthrough.md) |
| Online shop | [docs/online-store.md](docs/online-store.md) |
| Money: prices, revenue, plan history | [docs/pricing.md](docs/pricing.md), [docs/revenue.md](docs/revenue.md), [docs/monetisation-plan.md](docs/monetisation-plan.md) |
| Backend, offline, voice assistant | [docs/backend.md](docs/backend.md), [docs/offline-plan.md](docs/offline-plan.md), [docs/assistant-plan.md](docs/assistant-plan.md) |
| Distributor app (planned) | [docs/distributor.md](docs/distributor.md) |

## For developers
```bash
cd app && npm ci && npm run dev    # local app
npm run check                      # all checks: types, build, lint, tests
```
Tooling (21 Dec 2026): Vite 8, Vitest 5, TypeScript 6, ESLint 10. TypeScript 7 is not used yet: the lint tool does not support it.

## Run with Docker
```bash
docker compose up --build   # then open http://localhost:3000
```
Demo shop: Shop ID `TEST`, PIN `000000`.
