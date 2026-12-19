# Merchant walkthrough — simulated, not real feedback

**Date:** 19 Dec 2026. **What this is:** I ran the real app (TEST shop, live database, phone-size screen) through everyday tasks. Then I judged each step through five made-up shop owners. **No real merchant was asked.** Treat every "persona" line as a guess. Only the measured numbers (taps, seconds, text size) are facts.

## The five made-up owners

| # | Owner | Age | Phone comfort | Language |
|---|---|---|---|---|
| P1 | Ramesh, kirana in Rajwada lane | 62 | WhatsApp only, big fonts on | Hindi |
| P2 | Sunita, general store, runs it with her son | 48 | Uses UPI, Meesho | Hinglish |
| P3 | Imran, busy corner shop, 150+ bills a day | 41 | Fast with phones | Hinglish |
| P4 | Gupta ji, wholesale-retail mix | 58 | Son set up the phone | Hindi |
| P5 | Kavita, small shop near a school | 45 | Uses YouTube, types slowly | English + Hindi |

## Measured (facts)

| Task | Before today | After today |
|---|---|---|
| Log in (language, code, PIN) | 9 taps, about 6 s | same |
| Voice bill: 9 items said in 3 sentences | **7 of 9 items asked "Yahi wali?"** | **3 of 9 asked** |
| Voice: time from words to the bill screen | 4.3–4.9 s | 3.8–4.3 s |
| Manual bill: 4 items + finish | search for each item | **4 taps** on "Roz ka maal" buttons |
| Manual bill to the Save button | — | 11 taps |
| Smallest text on Home / Pay | 18 px | 18 px |
| Smallest text on the bill check screen | 17 px | 18 px |
| Buttons smaller than 44 px | none found | none found |

The 3 voice items still asked are real doubts: loose doodh vs Sanchi packet, single egg vs tray of 30, Amul butter 100 g vs 500 g. The shop's sales don't settle them yet. As the shop sells more, these questions go away by themselves.

## What each owner would likely feel (judgement) [guessing]

- **P1 Ramesh (62):** text size and big buttons are fine. The PIN pad is easy. Risk: on Home he may not know that "Bolo" starts a bill. A first-day hint or a 20-second video from the person setting up would help. [likely]
- **P2 Sunita (48):** the voice bill with a customer name is the best part. Before today she would have tapped "Yahi wali?" on almost every item and stopped trusting it. Now it mostly asks only real doubts. [likely]
- **P3 Imran (busy):** 4–5 s from speaking to the bill screen is fine. But 11 taps to finish a manual bill is still slow at 150 bills a day. The next win is a "Cash, save" shortcut on the check screen for walk-in customers. [likely]
- **P4 Gupta ji:** loose items in kg work (5 kg atta, ₹38/kg). Wholesale quantities (bags, cartons) were not tested here. [guessing]
- **P5 Kavita:** the one-tap "Roz ka maal" buttons suit someone who types slowly. Searching still needs typing. [likely]

## Fixed today

1. **Fewer "Yahi wali?" questions.** The app now knows each shop's top 40 sellers from its own bills in the last 90 days. If you say "maggi" and the shop nearly always sells Maggi chhota, it is picked without asking. The name stays tappable, so a wrong pick takes one tap to change.
2. **"Roz ka maal" one-tap buttons** on every bill: the shop's 8 top sellers. One tap adds the item, the next tap adds one more.
3. **The "Add item" list stays open,** so you can add several items one after another, then tap "Ho gaya".
4. **Sarvam hearing is ready** (see below). It turns on as soon as the key is added.

## Not done / next (ranked)

1. **Real merchants.** Five shop visits with the kit (a 1-tap feedback button and a 5-question script) would replace the guesses above. [certain]
2. **Shortcut for walk-in cash bills** (P3): check screen → "Cash — save" in one tap.
3. **First-day hint** on Home for "Bolo" (P1).
4. **Test Sarvam on a real Android phone.** Some phones can't record and listen at the same time. The app notices this and switches Sarvam off on that phone, but this has not been seen on a real phone yet.

## Round 2 — after the second batch of changes (same day)

Still simulated: same five made-up owners, same TEST shop. No real merchant was asked.

### Measured (facts)

| Check | Round 1 | Round 2 |
|---|---|---|
| Walk-in cash bill, 2 items | 11 taps to Save | **3 taps** (2 "Roz ka maal" taps, then "Cash mila — save") |
| Smallest text: Home / Pay | 18 px | **17 px** (UI made smaller on request) |
| Smallest text: bill screen / Orders | 18 px | 18 px |
| Buttons under 44 px (Home, bill, Pay, Orders) | none | none |
| Sideways scrolling at 390 px | none | none |
| Voice: thinking pause closes the mic and loses words | yes, on the first try | fixed: words kept, mic waits longer |

The last "Cash mila — save" tap was not pressed in the test, so no fake bill went into the TEST shop.

### Ratings (judgement) [guessing]

| Owner | Before | Round 1 | Round 2 | Why it moved |
|---|---|---|---|---|
| Ramesh (62) | 5 | 6 | 7 | First-day hint for "Bolo"; text 1 px smaller cuts against him |
| Sunita (48) | 5 | 8 | 8.5 | Customer order page with her logo; English/Hindi switch for customers |
| Imran (busy) | 4 | 6 | 8 | Walk-in cash bill in 3 taps |
| Gupta ji (58) | 5 | 6 | 7 | Dictation no longer drops words; bags/cartons still untested |
| Kavita (45) | 5 | 8 | 8 | Already happy; nothing big changed for her |
| **Average** | **4.8** | **6.8** | **7.7** | |

### Still open

1. **Real merchants** — five shop visits would replace all of the guesses above. [certain]
2. **Real-phone mic test** for Sarvam on Android.
3. **Wholesale quantities** (bags, cartons) for Gupta ji.
