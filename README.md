# OmniOS Dukaan

A voice-first app that runs a kirana (neighbourhood grocery) store. The owner speaks or taps; OmniOS makes the bill, updates stock and keeps the udhaar khata.

- **Live:** omnidukaan.vercel.app · admin at `/admin` · customer bills at `/b/<code>`
- **Try it:** shop code `TEST`, PIN `000000` (Chrome on Android for voice)
- **Docs:** brief [PROJECT.md](PROJECT.md) · plan [PLAN.md](PLAN.md) · decisions [DECISIONS.md](DECISIONS.md) · pricing [docs/pricing.md](docs/pricing.md) · backend [docs/backend.md](docs/backend.md)

## What works today
- Language choice (Hindi / Hinglish / English), shop code + 6-digit PIN login (5 wrong tries → that phone locked 10 minutes), list of logged-in phones with log-out.
- One mic on every screen: "Sharma ji, 2 kilo cheeni, 1 Maggi" → review card → ✓ → bill saved, stock drops, WhatsApp link.
- "Maal aaya, 10 Aashirvaad atta" adds stock · "Gupta ji ne 500 diye" records udhaar payment · "Cheeni kitni bachi?" answers aloud · "Galla mein 4,200 hai" checks the cash drawer.
- Supplier bill photo → stock added + supplier dues (works by hand if the AI is busy).
- Home: today's sales, who owes you, latest bills. Poochho: ask anything by voice (rules-based, no AI call) — "aaj kitna bika?". Maal: stock, forecast, daily 3-item count.
- Hisaab (sales by day/week/month), Galla check, own-brand carry bags shop (compostable / paper / cloth), all supplier receipts, T&C (14 sections), "coming soon" interest buttons.
- Bill tab: today's bills, bill detail, Undo, bill by choosing items; branded receipt, order-status and udhaar pages for customers.
- Admin (light/dark): overview, shops + detail, bag products/orders/margins, demand, usage, analytics, CSV export, create/pause/delete shops, reset PIN.
- TEST shop has the top 150 kirana items (brands, loose, flavours) and mock data — real shops never get mock data.

## Design status
- v2 look + logo A (Voice "O") live on every screen (merchant, customer, admin). Logo files: `design/logo/`. from the live site.

## How it is built
| Part | Where |
|---|---|
| App (React + Vite, deployed on Vercel) | `app/` |
| Voice understanding (rules first; Gemini only if rules find nothing) | `app/src/voice/` |
| Screens | `app/src/screens/` |
| Database tables + money functions (Supabase) | `supabase/migrations/` |
| Server functions (admin, Gemini helper) | `supabase/functions/` |
| Item catalogue (232 items) + Universe (7,871 items) | `supabase/seed/` |

## For developers
```bash
cd app && npm ci && npm run dev    # local app
npm test                           # voice tests
```

## Run with Docker
```bash
docker compose up --build   # then open http://localhost:3000
```
No keys needed. Demo shop: code `TEST`, PIN `000000`. Optional settings: copy `.env.example` to `.env`.
