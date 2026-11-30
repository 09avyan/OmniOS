# PLAN.md — OmniOS Dukaan: idea, phases and plan (updated 30 Nov 2026)

One file for the whole idea. Details live in: PROJECT.md (original brief), DECISIONS.md, ONLINE_STORE.md, REVENUE.md, DESIGN.md, docs/OmniOS-Dukaan-Overview.md, docs/backend.md, docs/assistant-plan.md, docs/HANDOFF.md (next steps), TASKS.md (live checklist).

## 1. The idea
**OmniOS Dukaan is a voice-first app that runs an Indian kirana (neighbourhood grocery) store.** The owner speaks an order the way they would to a customer — "Sharma ji, do kilo cheeni, ek Maggi, aadha kilo toor dal" — and the app makes the bill, drops stock, updates the customer's udhaar khata, takes payment (Cash / UPI / Udhaar) and sends an e-bill on WhatsApp. Photo of a supplier receipt adds stock. The owner can also ask questions by voice ("aaj kitni cheeni biki?").
- Built by Avyan, a student founder in Indore, for the Mesa Future Founders Challenge and real pilot shops.
- Installable web app (PWA) on cheap Android phones; no app store. Hindi, Hinglish, English.
- Rule: **nothing fake** — everything works for real or is an honest "Jaldi aa raha hai" (coming soon) screen. Mock data lives only in the TEST shop (code TEST, PIN 000000).

## 2. The problem
1. Kirana stores run on memory, notebook and calculator: totals, stock and credit are tracked by hand.
2. Typing does not fit the counter (one hand, a queue, noise); menus and "Maggi 70g" searching do not happen.
3. Udhaar (credit) is the biggest money risk; diaries forget, reminders are awkward.
4. Stock is a guess; supplier dues sit on paper slips.
5. Most business apps assume typing and English. Owners speak Hinglish/Hindi.

## 3. Users
| User | Needs | Where |
|---|---|---|
| Kirana owner (primary, 40–65, WhatsApp/UPI only) | Bill, udhaar, stock, daily hisaab by voice | Main app (shop code + 6-digit PIN) |
| Customer | E-bill, khata balance, order for pickup | Public links `/b/<token>`, `/k/<token>`, `/s/<slug>`, `/o/<token>` |
| Admin (founder) | Create/manage shops, see usage, bags, demand | `/admin` (email login, light/dark) |

## 4. Product principles (hard rules)
- Voice is the product: one mic on every screen; flow = dictate → review → ✓; nothing saves without the ✓. Fix by tap or by voice ("nahi, cheeni" replaces the rejected line).
- Text ≥ 18 px, buttons ≥ 56 px with icon + word, ≤ 2 taps from Home, a Ghar (Home) button at the end of every flow, light + dark mode, three languages (Cash/UPI/WhatsApp/Bill stay English).
- Money is the owner's tap: Cash / UPI / Udhaar side by side, **nothing pre-selected**. Udhaar is never red (amber-brown). Ink = actions, teal = voice only.
- Never block the bill: doubts are inline ("Yahi wali? Haan / Nahi"), flavours auto-pick with a quiet "badlo"; undo within 30 minutes instead of "are you sure?".
- ₹0 spend by default; Gemini only for receipt photos and when voice rules find nothing; the app works without it.
- Never delete shop data unless the owner asks. Each shop sees only its own data (Postgres row-level security).

## 5. Phases
### Phase 1 — Store app (LIVE, omnidukaan.vercel.app)
**Shop app:** voice billing (hi-IN/en-IN browser speech, n-best + best-guess picker, phonetic + fuzzy matching, number words, units, names), review card, pay (Cash/UPI QR with amount/Udhaar), WhatsApp e-bill, undo; offline bill queue with idempotent save; udhaar ledger + payments + reminders; stock in by voice or by receipt photo (Gemini) with supplier dues; all-receipts list; Hisaab (day/week/month, Cash/UPI/Udhaar split); galla (cash drawer) check; 3-item stock count and forecast; Bills tab, bill detail; online orders (accept → pack → ready → bill); **Poochho** (ask-anything, rules-based, no AI call: sales, top/slow items, low stock, stock of an item, **"aaj kitni cheeni biki"**, customer balance, top debtors, history, supplier dues, last price, galla, bill count, busiest hour, udhaar collected, bill search, online orders); settings (language, theme, UPI ID, sound, speak answers, phones logged in with log-out, bag shop, T&C, wrong-PIN alert).
**Customer side:** e-bill (letterhead, lines with flavour/size, status), khata page with UPI, per-shop online store (pickup only, requests "Mangwao"), order tracking.
**Admin:** overview, shops + detail, create/pause/delete/reset PIN, bag products (price/cost/margin), bag orders board, demand (requests, feature interest), usage, analytics (daily/weekly/monthly active, adoption funnel, pay mix, busiest hours, feature use, top items), CSV export.
**Own-brand carry bags:** compostable (pack of 100 ₹229), paper (pack of 50 ₹249), non-woven cloth (pack of 10 ₹149); priced just under market (paper ~₹5.7/bag, non-woven ~₹15/bag, compostable ₹1–7/bag); margins ~26% / 36% / 40% before delivery and GST (costs are estimates — verify with suppliers).
**Universe:** 5,750 built-in Indian kirana products (Hindi/Hinglish/English names, spoken aliases, pack sizes and flavours; names only — every shop keeps its own prices, learned after 3 bills at the same price).

### Phase 2 — Smart assistant (Coming soon screens + interest counters)
- AI agents: udhaar collection following the owner's rules, customer orders, promo suggestions; each task autopilot or approve-first.
- Returns by voice ("Sharma ji ne cheeni wapas ki") updating the original bill (decision 6; **next after submission**).
- Khata (paper ledger) photo import (OCR); fuller offline mode.
- Profit tracking (needs buying prices on items); mini-NBFC loans from the store ledger via licensed partners (referral commission).
- Premium insights: best sellers, dead stock, margin tips.

### Phase 3 — Network (Coming soon)
- Consumer quick-commerce app with delivery: nearest store with every item, or a split across 2 stores; delivery by store helper or partner.
- Customer credit from their own kirana (store bears risk); nearby-store trends, brand offers, data insights.

## 6. How it is built
| Layer | Choice |
|---|---|
| App | React 19 + TypeScript + Vite PWA in `app/`; lazy screens; Vercel (projects omnidukaan + omnios-dukaan, auto-deploy from `main`) |
| Database | Supabase Postgres + RLS; money logic in SECURITY DEFINER functions (`save_bill`, `undo_bill`, `save_receipt`, `place_bag_order`, 17+ read-only `ask_*` functions); migrations 0001–0020+ in `supabase/migrations/` |
| Server functions | `login` (6-digit PIN, per-device lockout, shop lock), `admin` (reports, bags, CSV, analytics), `understand` (Gemini fallback) |
| Voice | Browser Web Speech → rules parser (normalise, numbers, units, matcher over catalogue + Universe, flavour engine) → AI only if rules find nothing (2.5 s cap) |
| Quality | 340+ automated tests; backend smoke-tested against the live TEST shop; iOS 15 compatible build |
Repo: github.com/09avyan/OmniOS (`main` only). See docs/backend.md and docs/HANDOFF.md.

## 7. Design
- **Chosen design: "v2"** (logo A, the Voice "O"): light/dark tokens, hairline lists, one big number per screen, ink buttons, teal for voice only, amber-brown for udhaar. References: `design/v2/`, `design/app-v2/`, `design/logo/`. Implemented on merchant, customer and admin screens (admin has its own dark mode).
- History (kept in DECISIONS.md): DF7 → redo rounds → v2; earlier design folders were removed in the 27 Nov clean-up.

## 8. Business model (draft; pricing after pilots)
- Free core: voice billing, khata, stock. Paid later: advanced features.
- **Now / near:** own-brand carry bags (shops buy at a small margin; later ad-printed free bags paid by local brands), ads on WhatsApp bills, sponsored items in the online store (60% shared with shops — ask owner before building), kirana subscription (low).
- **Later:** aggregated anonymised data (T&C clause), brand promos, distributor ordering/commission (biggest long-term), group buying, NBFC/insurance/payment-partner referrals, POS edition for bigger stores, hardware resale, premium insights, Phase 3 quick-commerce commission. Details in REVENUE.md.

## 9. Competition
Khatabook/OkCredit (digital ledgers, no full-voice billing), Vyapar/myBillBook (GST invoicing, typing at a desk), payment-app merchant tools (collect UPI only), paper diary. OmniOS wins on: voice is the product; knows the shelf on day one (no catalogue setup); never interrupts the queue; one sentence updates bill + stock + khata; learns each shop's prices and flavours; calm design older owners can read.

## 10. Timeline
| When | What |
|---|---|
| 21 Nov | Fresh start, brief, foundation, login, admin |
| 22–26 Nov | Voice engine, stock/receipts, billing, udhaar, hisaab, online store, design rounds |
| 27 Nov | Backend 0014–0018 live; v2 UI everywhere; Poochho; bags; admin dark mode; Universe 5,500 |
| 28–30 Nov | iOS fix, device-per-phone, receipts, long T&C, analytics, voice fixes, Universe 5,750, demo data, item-sales questions |
| 30 Nov–3 Dec | Submission/competition: real-phone checks, polish (Phase 1 target: live by Thu 3 Dec 2026) |
| After | Returns by voice → move old styles to v2 → Phase 2 items in the order of pilot demand → pilots with 5–10 real shops → pricing |

## 11. Risks
- Browser voice: Chrome on Android is best; iPhone Safari is weak — pilots on Android + Chrome. Old phones (2 GB) must stay responsive: the matching index is built in slices.
- Recognition errors: the review card, locked fixes, spoken corrections and the logged "heard vs saved" data (`voice_save`) are the safety net; keep reading that data.
- Handwritten receipts: AI misreads some lines; the review card catches them.
- Free-tier limits (Gemini, Supabase) under demo load; bag costs are estimates; T&C need a lawyer's read; admin password must be changed before real pilots.

## 12. Open decisions / owner-only items
Returns by voice timing (after submission), real item photos plan, sponsored-items pricing, subscription price, public shop phone (kept private), admin password, deleting stale remote branches on GitHub.

## 13. How we work
Owner cannot read code: reports are plain words (BUILT / LIVE / SEEN WORKING / NOT TESTED / KNOWN ISSUES / NEXT). Push straight to `main`. Keep TASKS.md, `.context/` and docs/HANDOFF.md current after each chunk of work. Verify with `cd app && npx tsc -b && npx vitest run && npx vite build`.
