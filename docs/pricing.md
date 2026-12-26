# Pricing plan

## Plans (as of 25 Dec 2026)
| Plan | Shown to shops | Price | Phones | History | Offline | Better voice / month | Receipt photos / month | Poochho / day |
|---|---|---|---|---|---|---|---|---|
| Pilot | pilot shops (admin marks them) | ₹0 | 1 | 21 days | no | none (phone's own voice) | 40 | 5 |
| **Pilot Plus** | yes | **₹99 / month**, monthly only | 2 | all | up to 1 day | 90 min | 60 | no limit |
| Free | launch; also any shop not on a pilot or paid plan | ₹0 | 1 | 14 days | no | none | 15 | 5 |
| Plus | launch, switched off | ₹249 / month, ₹649 / quarter | 2 | all | yes | 60 min | 60 | no limit |
| Pro | launch, switched off | ₹399 / month, ₹999 / quarter | 2 | all | yes | 90 min | 100 | no limit |

- **Always free:** bills, udhaar, stock, online shop and QR, supplier book, the counter reminder for people with no number. Unpaid udhaar stays visible even past the history limit.
- **Pilot Plus tools:** 1-tap day close, order list by voice, month khata, expiry and damage claims, dead stock, bachat gullak, rate alert, "mangi par nahi thi" list, full history, offline.
- **Free week (pilot only):** after 14 active days (5 or more bills that day; the number 5 is an assumption) Pilot Plus opens by itself for 7 days, once.
- **No half-price offer.** The PILOT50 code is off. A pilot shop keeps its pilot price for 12 months after launch (assumption, not confirmed).
- After paid-till: 7 grace days, then the extras are hidden, never deleted.
- **Cost of one Pilot Plus shop's 90 minutes:** ₹0 on Google's free speech service, about ₹25 a month on Google paid (₹0.28 a minute), about ₹44 on Sarvam (₹0.49 a minute). After 90 minutes the phone's own voice takes over. The free service is for testing: Google may use the recordings and people may review them, and 300 clips a day are shared by all shops. Turn on Google billing before the first real shop (owner to decide; it costs money).
- Don't sell Pro until at least one of its "coming soon" agents works.

Source of truth is the `plans` table (migrations 0040, 0060 to 0063). Checks: `supabase/checks/plan-checks.sql` (29) and `supabase/checks/tools-checks.sql` (24); both undo themselves.

## Changed on 25 Dec 2026 (owner)
Pilot Plus: ₹99 a month (was ₹149), 2 phones (was 5). Home delivery and 3 staff accounts join it when they are finished; until then no plan names them. The texts below with ₹149 are older proposals, kept as history.

## Launch paid plans: what they cost to run (26 Dec 2026, researched; nothing decided)
Prices without GST from vendor pages or third parties on 26 Dec; check again before launch.
- WhatsApp (Meta, India): utility about ₹0.115 a message, marketing ₹0.86, replies to a customer who wrote first free (third-party rate figures; Meta's page confirms free service replies).
- Sarvam voice agent ₹3.50 a minute plus phone line ₹0.40 a call (Sarvam's page). Automated calls must also be declared under TRAI rules.
- **Plus ₹249** (about ₹105 a month to run): udhaar reminders (100: ₹14), udhaar bills sent by themselves (300: ₹41), owner's closing report (30: ₹4), 90 minutes of better voice (₹44), helper controls (₹0).
- **Pro ₹399** (about ₹125 to ₹135): Plus, and WhatsApp order taker (owner approves), reorder forecast with the order sent to the supplier, supplier-bill check, UPI payments matched.
- **Extra, paid per use:** offers to customers (about ₹1 a message with GST). AI phone calls: not at launch.
- **Open:** each shop's own WhatsApp number (verification for every shop) or one Digi Udyog number (customers do not know it).

## Proposal 7 (25 Dec 2026, from web research; nothing decided, nothing built)
No proof found that any kirana pays an app monthly for more sales. Shops do pay for a soundbox (about ₹25 to ₹150) and billing apps are listed at ₹49 to ₹349. Sources are mostly search summaries; no Indore shop was asked.

**Pilot PRO ₹199, free to run:** 1) regular grahak: who stopped coming, whose monthly ration is due; 2) distributor dues book with "claim before the window closes"; 3) UPI proof file and day-close match; 4) monthly "what PRO earned you" line.
**Later, needs something first:** helper report (staff accounts), bulk buyers (they want credit), festival and function orders (seasonal).
**Launch, paid:** automatic WhatsApp reminders (expected at ₹199, not a selling point alone); Hindi voice-note offers. AI phone calls do not fit ₹50 a shop.

**Test first:** 5 shops, 7 days, on paper, then ask for ₹199 in cash.

## Proposal 6 (25 Dec 2026; owner took 1; partly built, hidden for now)
Proposal 5 (udhaar vasooli, helpers, supplier rates, WhatsApp order to bill, profit) was refused: "none of them are good".
Every idea below keeps to the pilot's limits: ₹0 to run, no automatic WhatsApp (the owner presses send), works in the browser of an old phone, no licence or partner needed.

**What changed in the thinking:** the refused ideas tidy up money the shop already has. These bring new sales or cheaper stock.

| | What the shop gets | Works with | Weak point |
|---|---|---|---|
| **1. Ghar delivery** | The online shop takes home delivery: the shop sets lanes, smallest order and times. A page for the delivery boy (link, no login): address, call, cash or UPI taken. In the evening his cash is matched | 1 shop | Needs someone to deliver |
| **2. Roz ki bandhi** | Milk, bread, curd for fixed families. The app counts every day by itself; the shop marks only "aaj nahi" or "ek extra". On the 1st the bill goes into the khata with the message ready | 1 shop | Only for shops that sell milk or bread daily |
| **3. Aaj ka offer** | Picks slow or soon-expiring stock, makes a picture with the price and the order link for WhatsApp Status, and counts what it sold | 1 shop | Useless if few customers have the shop's number saved |
| **4. Parchi ki jaanch** | Photo of the supplier's bill: rate higher than last time, total wrong, ordered but not sent, promised free pieces missing. Writes the claim message with the rupees | 1 shop | Owner must photograph every bill |
| **5. Aas-paas ka rate** | "You buy Fortune oil at ₹142, shops nearby at ₹136". No names shown | 3 or more shops buying the same item | Nothing to show until then; shops must agree |
| **6. Milkar khareed** | One order for many shops at a bulk rate | About 8 to 10 shops | The founder does the bargaining by hand |
| **7. Bank aur CA file** | One press: monthly sales and purchases as a file for a loan or the CA | 1 shop with 3 or more months of data | Used rarely; never promise a loan |

**Recommendation:** ₹149 = 1 + 2 + 3 ("more orders"), then 4. Pick-up orders stay free; delivery is what is paid for.
Sum for one shop [guessing]: 15 extra orders a month of ₹250 at 10% margin = ₹375. Press reports put a retailer's margin at 8 to 12%.

**Test before building (this is the sixth version):** 3 shops, 7 days. Put the link on their WhatsApp Status daily, take delivery orders by phone, write them on paper. Fewer than 10 delivery orders in all: idea 1 is wrong. Then ask for ₹149 for the next month, in cash.

## Proposal of 25 Dec 2026 (refused by the owner the same day)
**Why it does not feel worth even ₹99:** most of the eight paid tools show a list, and the shopkeeper still does the work. Nothing in the app ever says "this brought you ₹800". More tools will not change that.

**The idea in one sentence: the plan brings back udhaar, and shows the rupees.** A small shop is owed far more than ₹149; one old khata paid back covers the plan.

| New in ₹149 | What the app does | What the shopkeeper does | Work to build |
|---|---|---|---|
| **1. Udhaar vasooli** | Every morning picks 5 people to ask, by amount, age and how they paid before, and writes the message. Notes "I will pay on the 5th" and asks again on the 5th | Presses WhatsApp 5 times | Medium. Khata, phones and reminders exist |
| **2. Fayda page** | Counts only money paid within 7 days of a reminder, plus old stock sold and supplier claims received | Reads one number beside "plan: ₹149" | Small |
| **3. WhatsApp order to bill** | Turns a pasted or shared customer message into a bill or packing list | Checks it, presses save | Medium. The list reader exists on the customer page |
| **4. Mahine ka ration** | Keeps each family's monthly list, says when it is due, fills the bill and the message | One press for each family | Medium |
| **5. Lost customers** | Finds regulars who stopped for 3 weeks and writes the message | Presses WhatsApp | Small |

Stays in the plan: the eight tools, 5 phones, all history, 90 minutes of better hearing. Stays free: bills, udhaar, stock, online orders.

**Promise to sell it:** "If the Fayda page shows less than ₹149 this month, the next month is free." It costs us little, and it removes the one real objection.

**Weakest point [likely]:** we count a payment as ours when it may have come anyway. The rule must be strict (within 7 days, only the amount paid) and written on the page, or one wrong number ends the trust.

**Recommendation:** build 1 and 2 only, then ask for money. 3 next, because it saves work every day. 4 and 5 only if shops ask.

**This is the fourth version of this plan in four days, with no shop asked.** Test it by hand first: with 3 shops, pick 5 old khatas each on Monday, send the messages with the owner standing there, and on Sunday count what came back. If it is under ₹500 a shop, this idea is wrong, and we have built nothing.

## Proposal: make ₹149 worth it (24 Dec 2026, rejected by the owner the same day)
Weakest point first: a longer feature list will not sell ₹149. A shopkeeper pays when the app shows rupees that came back. So the plan is built around udhaar, helpers and profit, and it shows its own result every month.

| | Pilot, ₹0 | Pilot Plus, ₹149 |
|---|---|---|
| Gets a shop going | first-day price list, printing, bill and day summary on WhatsApp, 1 khata page by photo | the same, khata pages by photo without limit |
| Udhaar | reminders one by one | **Monday list:** who to ask today, message ready, and how much came back |
| Helpers | none | 3 helpers, own PIN, own limits, name on every bill |
| Money | today's sales | **profit** by item, items sold at a loss, GST bills |
| Stock | low stock | expiry reminders, order list, dead stock, damage claims |
| Hearing | the phone's own | 90 minutes of better hearing |
| Proof | none | a monthly page: udhaar back, stock saved from expiry, profit found |

Three ways to sell it:
- **A. Everything above in one ₹149 plan (recommended).** One price to explain.
- **B. Udhaar only, ₹99.** Easier yes, but too little income to visit a shop for.
- **C. Everything free until 10 shops use it daily.** Learns most, earns nothing.

Test before building more: offer A to 5 shops after their free week. If fewer than 2 pay, the problem is the value, not the price.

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
- Verdict: a different product (POS edition). Today's app does not fit him yet; do not price for him until GST + barcode are built. Revisit at "POS for bigger stores" in docs/revenue.md.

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
- 100 shops: 60 Free, 35 Dukaan, 5 Plus → ≈ ₹6,965 + ₹2,495 = **₹9,460/month** (~₹1.1 lakh/year) before costs; cost ≈ ₹4,000–6,000/month. Bags add margin. This is small until shop count grows; the real scale lever is distributor/brand income (docs/revenue.md).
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
