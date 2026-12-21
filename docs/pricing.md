# Pricing plan

## Live today (21 Dec 2026)
| Plan | Shown to shops | Price | Phones | Receipt photos / month | Sarvam min / month | AI text help / day |
|---|---|---|---|---|---|---|
| Free | default for any shop not on a pilot or paid plan | ₹0 | 2 | 15 | 0 | 20 |
| Pilot | pilot shops (admin marks them) | ₹0 | 2 | 40 | 30 | 100 |
| Pilot Pro | yes | ₹99 / month | 2 | 60 | 30 | 100 |
| Dukaan Plus | hidden, admin can switch on | ₹149 / month, ₹1,499 / year | 4 | 60 | 60 | 100 |
| Dukaan Pro | hidden, admin can switch on | ₹299 / month, ₹2,999 / year | 6 | 100 | 120 | 150 |

Source of truth is the `plans` table; this table was read from it on 21 Dec. Payments are manual (UPI, cash or bank, recorded in Admin → Money), 7 grace days after paid-till, then the shop falls back to Pilot or Free with no job needed. Checks: `docs/plan-checks.sql` (20 checks, all pass on 21 Dec; safe to run on live, it undoes itself).

## History: draft of 30 Nov 2026

Status then: a plan, not live (now replaced by the table above). The "feedback" below is a **simulation of 3 very different merchants** (our best guess of how they think), not real customers — treat it as a hypothesis to test in the first pilots.

## 1. What each shop costs us (so price never loses money)
| Cost | Rough amount | Note |
|---|---|---|
| Supabase + Vercel | ₹0 now (free tiers); a Pro DB ≈ ₹2,000/month later shared by all shops | per shop ≈ ₹20–40 at 50+ shops [guessing] |
| Gemini (receipt photos, rare text help) | ≈ ₹0 on free tier | may need paid key at scale |
| Sarvam speech (optional "better ear") | ₹0.45/min → 10 min/day ≈ ₹135/month | only if we enable it per shop |
| WhatsApp | ₹0 (shop sends links itself) | |
| Bags | sold at margin 26–40% | separate income, not part of the plan fee |
So a shop with the normal (browser) voice costs us about ₹30–50/month; a shop on Sarvam voice about ₹170–200/month.

## 2. Plans we tested
| Plan | Price | What is in it |
|---|---|---|
| **Free** | ₹0 | Voice billing, udhaar khata, stock, e-bill on WhatsApp, Poochho questions, 1 phone, last 30 days of history |
| **Dukaan** | ₹199/month (₹1,799/year) | Everything in Free + full history & any-period Hisaab, receipts photo → stock, online store + QR, returns, 3 phones, daily WhatsApp summary (when built) |
| **Dukaan Plus** | ₹499/month (₹4,499/year) | Everything in Dukaan + better voice (Sarvam), GST invoices, staff logins, distributor ordering, priority help |
Add-ons: own-brand bags (priced per pack), sponsored items (shops earn 60%).

## 3. Three very different merchants (simulated reactions)
**A. Sharma ji — corner kirana, 55, ~₹5,000/day, low-tech, udhaar-heavy.**
- Free: "Yeh to bahut accha, paisa nahi dena?" — values udhaar book + speaking the bill. Will not pay before he sees it save him time for a month.
- ₹199: "Mahine ke 199? Roz ka ₹6.5." — hesitates; would pay if a **daily WhatsApp summary / udhaar reminder** recovers even ₹1,000 of old udhaar. Prefers paying **yearly in cash to the person who installed it**, not an online mandate.
- ₹499: no.
- Verdict: stays Free; converts to ₹199 only after a visible win (udhaar recovered). Price sensitivity high, trust > features.

**B. Gupta — busy mini-mart, 38, ~₹25,000/day, 2 helpers, UPI + udhaar, uses a phone all day.**
- Free: loves it, but 1 phone and 30-day history will bite within a week (helpers need to bill; he wants last-quarter hisaab).
- ₹199: "Fine, that's one pack of biscuits a day" — accepts at once if 3 phones, full history, returns and online store are included.
- ₹499: asks "what do I get extra?" — only if **staff logins + udhaar reminders + stock re-order** are real. Might take it yearly with a discount.
- Verdict: the target customer for ₹199; upsell to ₹499 later.

**C. Jain — big store / mini-supermarket, 45, ~₹80,000/day, wants GST, cashier at counter.**
- Free/₹199: "I need GST invoice, barcode and printer first." Would not use voice-only billing at the counter without barcode.
- ₹499: would pay ₹499 happily, even ₹999+, **if GST invoices, barcode scanning, staff roles and distributor ordering exist**. Compares with Vyapar/myBillBook-style desktop billing.
- Verdict: a different product (POS edition). Today's app does not fit him yet; do not price for him until GST + barcode are built. Revisit at "POS for bigger stores" in REVENUE.md.

## 4. What the loop tells us
1. Free must be genuinely useful (voice billing + udhaar) — it is the growth engine; shops like Sharma ji are the base and the word-of-mouth.
2. The money is in the **middle shop (B)**: ₹199/month with 3 phones, full history, receipts, online store, returns.
3. ₹499 only makes sense once GST, staff logins and distributor ordering are built; until then do not sell it.
4. Sharma-type shops pay **yearly and offline** (cash/UPI to the installer) — so we need a "paid till <date>" switch in admin, not online subscriptions.
5. Win-first rule: nobody pays before a visible gain; start the 30-day paid trial **after** the first 100 bills or first udhaar recovered.

## 5. Recommended launch (for pilots)
- Everyone **Free** during pilots (limit: 1 phone, 30-day history shown; data kept).
- Introduce **Dukaan ₹199/month or ₹1,799/year** after 30 days of use for shops with ≥ 10 bills/day; first 3 months half price for pilot shops.
- Keep **Plus** hidden until GST + staff logins + distributor ordering exist.
- Bags: sold per pack as already priced; revenue is separate from plans.

## 6. Numbers to sanity-check (assumptions)
- 100 shops: 60 Free, 35 Dukaan, 5 Plus → ≈ ₹6,965 + ₹2,495 = **₹9,460/month** (~₹1.1 lakh/year) before costs; cost ≈ ₹4,000–6,000/month. Bags add margin. This is small until shop count grows; the real scale lever is distributor/brand income (REVENUE.md).
- Break-even per paid shop is immediate (cost ≈ ₹30–50 vs ₹199).

## 7. Questions for the owner (answer when we build the pricing page)
1. Are ₹199/month and ₹1,799/year right, or do you prefer a lower first price (₹99)?
2. Free limits: keep "1 phone + 30-day history", or make Free fully unlimited and charge only for extras?
3. Do you want to collect payment online (UPI AutoPay) or manually ("paid till" date in admin)?
4. Name for plans (Free / Dukaan / Dukaan Plus) OK?
5. Should pilot shops get a founder discount for life?

## 8. Owner decisions (30 Nov) and the plan for the Plans page — NOT BUILT YET (plan first)
- **Plans shown:** Free / Dukaan / Dukaan Plus, **all marked "Jaldi aa raha hai" (coming soon)** — no payment is taken yet. Prices shown as in section 2 (₹199/mo or ₹1,799/yr; ₹499/mo) pending final owner sign-off.
- **Pilot offer:** first 3 months free, then 50% off for a year (shown as "Pilot shops").
- **Where it lives:** a "Plan" item in the **lower navigation** (the dock). Once a shop has bought Premium the item is **hidden** (the shop sees "Paid till <date>" in Settings instead).
- **How shops pay (first version):** not decided beyond "show all plans as coming soon"; the plan is a manual "paid till" date set in Admin (no gateway) — to confirm before building.
- **Before building, confirm:** (1) exact copy for each plan card in 3 languages, (2) whether Free limits are enforced yet (1 phone / 30-day history) or only described, (3) the data model (`stores.plan`, `stores.paid_till`) and the Admin screen to set them, (4) what happens at expiry (read-only vs downgrade to Free), (5) the dock gets a 5th slot — v3 dock has 4 tabs + mic; "Plan" would need a place (suggestion: replace nothing, show as a small badge/entry in Settings and Home until bought, OR make the dock 4 tabs + mic and put Plan as a floating pill above Home hero). Owner asked for the lower nav bar: decide the exact spot.

## 9. Final owner answers (30 Nov) — BUILT as coming-soon Plans page
- Prices: **Dukaan ₹99/month, Dukaan Plus ₹249/month; yearly = 25% off when paid at once** (₹891 / ₹2,241).
- Pilot offer: first 3 months free, then 50% off for a year.
- Placement: a "Plan" row on Home (route `/plans`); hidden once Premium is bought (`isPremium()` in `Plans.tsx`, false until paid plans exist).
- All paid plans "coming soon"; "Mujhe chahiye" saves interest (`want_feature('plan_dukaan'|'plan_plus')`), counted in Admin Demand. No expiry/downgrade logic, no payments.

## 10. Subscription details: plan for when payments switch on (16 Dec 2026) — NOT BUILT
Owner (16 Dec): payments stay "coming soon"; no real shops use the app yet. So this section fixes the rules now, so turning payments on later is a small build, not a new debate.

### 10.1 What is real today (checked in the code)
| Plan | Promised on the Plans page | Exists today? |
|---|---|---|
| Free | Voice billing, udhaar, stock, e-bill, Poochho | Yes |
| Free | "1 phone, last 30 days" | **Not enforced** (any number of phones, full history) |
| Dukaan ₹99 | Full history, any-period hisaab, receipt photo, online store, returns, 3 phones | Yes, all of it (and free to everyone today) |
| Plus ₹249 | Better voice (Sarvam), GST invoice, staff logins, distributor ordering | **None of the four exist** |

### 10.2 The weakest points (advisor view)
1. **Prices come from 3 simulated merchants, not real shops** [certain]. Detail beyond this section has little value until about 5 shops have used the app for 2+ weeks.
2. **Free limits that aren't enforced become a "take-away" later** [likely]. If pilot shops get 3 phones and full history free, switching on "1 phone, 30 days" will feel like losing something, which is worse than never having it. Decide limits from pilot data **before** the free pilot period ends, and tell pilot shops in writing on day 1.
3. **Plus at ₹249 lists four features that don't exist** [certain]. "Coming soon" is honest, but a price next to unbuilt features invites interest taps that don't mean real demand.

### 10.3 Rules proposed (to confirm)
- **When payments switch on (gate):** at least 5 shops use the app on 20+ of 30 days, at a median of 10+ bills a day, and at least 3 have tapped "Mujhe chahiye". Until then, everything stays free.
- **Pilot offer clock:** "first 3 months free" starts at the shop's **first saved bill**, not the day the code was made.
- **When paid time ends:** 7-day grace with a banner, then back to Free limits. **Data is never locked or deleted**: udhaar records are the owner's money.
- **How it is stored (when built):** `stores.plan` (free/dukaan/plus), `stores.paid_till` (date), and a `plan_events` log (who changed it, when, how much was paid). Admin sets them by hand. The Home "Plan" row hides while `paid_till` is in the future (`isPremium()`).
- **How shops pay (first version):** cash or UPI to the person who set them up, then a "paid till" date in admin (section 4, point 4). No payment company until about 30 paying shops make AutoPay worth its ~2% fee and KYC.

### 10.4 Owner answers (16 Dec)
- Plus stays listed as is (₹249, "coming soon", all four features named).
- Free limits: not enforced during pilots; decided from pilot data. Pilot shops are told on day 1, in writing, that limits may come later.
- Payments: stay "coming soon". The 10.3 rules are proposals until a real shop has used the app.
