# Merchant walkthrough — simulated, not real feedback

**History, kept as a record.** The looks described here were replaced on 24 Dec 2026 ([design-rules.md](design-rules.md)); no more simulated rounds.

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

---

# Second look at `/v2`: three rounds (21–22 Dec 2026)

**Simulated again.** Five made-up owners plus two made-up designers, all played by the builder. The scores are the builder's own judgement [guessing]. The numbers under "Measured" are facts from a test browser.

**The designers:** Meera (12 years on money apps for first-time phone users), Arjun (brand and visual design).

## Round 1: three ideas, pick one
| | A "Counter" | B "Dabba" | C "Baat" |
|---|---|---|---|
| Idea | Tap pad of daily items first | A masala tin: six places round the mic | A chat-like feed, everything by voice |
| Picked by | Imran | Ramesh, Sunita, Gupta ji, Meera, Arjun | Kavita (B second) |

**Chosen: B, with the best of the others:** A's daily-items pad and C's feed ("Abhi abhi").

| Asked for | Done |
|---|---|
| Gupta ji: customers can see my sales number | An eye button hides it |
| Meera: a colour must mean the same thing everywhere | One colour per place; green is money in, purple is udhaar |
| Arjun: six colours will look like a toy | Neutral everywhere else; yellow only for the mic |

## Round 2: the finish
Four heading typefaces were compared on real screens; IBM Plex Sans Devanagari won because its Hindi and its numbers have the same weight. Curved headers, pills and floating cards were removed: everything sits on one 16px line.

## Round 3: every screen, real tasks
| Objection | Fix |
|---|---|
| Ramesh: "33 din se baaki" is shown twice, I read it twice | Shown once, next to "Jama karein" |
| Ramesh: an old bill says I can return items, then says I can't | Rewritten: the whole bill for 30 minutes, items after that |
| Sunita: I already said udhaar, why ask again | One tap saves it (was three) |
| Imran: Home jumps while it loads and I tap the wrong thing | Jump 0.115 → 0.001 |
| Gupta ji: "2 bori cheeni 2,100 rupaye bori" is not understood | Works. Asks once what a bori holds, then remembers. Darjan, katta, peti and carton too |
| Kavita: the balance after the bill is what I tell the customer | Printed on the slip |
| Meera: focus lands under the bottom bar; two dark-theme contrasts are low | Both fixed |
| Arjun: one button passes the edge line; a white hairline splits a header | Both fixed |

### Measured
| | Current look (19 Dec) | `/v2` |
|---|---|---|
| Walk-in cash bill, 1 item | 3 taps for 2 items | **2 taps** |
| Spoken udhaar bill | not measured | **2 taps** |
| Spoken payment | not measured | **2 taps** |
| Accept an online order | not measured | **2 taps** |
| Smallest text, shop screens | 17px | 17px |
| Tap targets under 44px, 30 screens | none | none |
| Contrast failures, light and dark | not measured | none |
| Past the edge at 320px, Hindi, dark, 21 screens | not measured | none |
| Home ready, slow phone and slow net (first / again) | 1.7 s / 0.5 s | 2.15 s / 0.9 s |

`/v2` Home is about half a second slower than the current one on a slow phone. That is its real cost.

### Scores [guessing]
| | Current look | `/v2` | What still holds it back |
|---|---|---|---|
| Ramesh (62) | 7 | 8 | Six places is a lot on day one |
| Sunita (48) | 8.5 | 9 | |
| Imran (busy) | 8 | 8.5 | Half a second slower to open |
| Gupta ji (58) | 7 | 8 | The size of a bori is kept on one phone only |
| Kavita (45) | 8 | 8.5 | |
| Meera (designer) | not asked | 8.5 | Never tried with a screen reader or a real old phone |
| Arjun (designer) | not asked | 8.5 | Admin is plainer than the shop side |

**These scores cannot go further.** The same person drew the design, played the owners and gave the marks. The next useful number is a real shop saving a real udhaar bill without help.

---

# `/v2` rebuilt from zero (22 Dec 2026)

**The one real opinion so far:** the owner said the masala-dabba version was "very bad, too loud" after it had scored 8 to 9 here. So the simulated scores above were wrong, and the ones below deserve the same doubt.

**Simulated again:** the same five made-up owners and two made-up designers, all played by the builder [guessing]. "Measured" is fact, from a test browser.

## Round 1: three quiet sketches
| | A "Khata page" | B "Two big buttons" | C "Only the mic" |
|---|---|---|---|
| Idea | Today's sale, two quick buttons, what needs you, today's bills | Bill and udhaar fill the screen | A blank page with a mic |
| Picked by | Ramesh, Sunita, Gupta ji, Meera, Arjun | Imran | Kavita |

**Chosen: A.** Also asked: 3 or 4 tabs → **3 and a list called Aur**; items and payment on two screens or one → **one**.

## Round 2 and 3: objections and fixes
| Objection | Fix |
|---|---|
| Ramesh: the small line under a name is hard to read | 16 → 17px |
| Ramesh: Aur is a wall of words | An icon on every row, arrows removed |
| Imran: why a second screen to say cash | Cash, UPI, Udhaar are on the bill and save it; "Bill wapas lein" undoes it |
| Sunita: "Cash" is in English on my Hindi Home | नकद |
| Gupta ji: "Aur" breaks onto two lines in the date row | Fixed |
| Meera: at 200% zoom two rows pass the edge; focus hides under the bottom bar | Both fixed |
| Arjun: a gap after ₹ before a 1 | Fixed |

### Measured
| | First `/v2` | Now |
|---|---|---|
| Strongly coloured part of Home | 15.8% | **4.0%** |
| Things to tap on Home's first screen | not measured | 14 |
| Pale teal : teal : amber on Home (target 62 : 24 : 14) | not used | **60 : 25 : 15** |
| Payment and save, once the items are on the bill | not measured | 1 tap (UPI 2) |
| Tap targets under 44px, contrast failures, past the edge at 320px (24 screens) | none | none |

### Scores [guessing]
| Ramesh | Sunita | Imran | Gupta ji | Kavita | Meera | Arjun |
|---|---|---|---|---|---|---|
| 8 | 8.5 | 8.5 | 8 | 8 | 8.5 | 8 |

**No more simulated rounds.** They passed a design the owner rejected. The next step is a real shop.

## Real feedback from the owner, same day
"Too plain", and the layout or steps feel wrong, on all screens. The simulated scores above missed this too.

| Change | Before | Now |
|---|---|---|
| Home | today's sale, 2 buttons, lists | today's sale on teal, 8 labelled shortcuts, lists |
| Aur | rows with an icon | labelled icons in groups |
| Bottom bar | 3 tabs, Bolo on the right | 4 tabs (Maal added), Bolo in the middle |
| Surfaces | white, plain rows | white panels on a pale ground |

Not scored. Only real owners can say if this is better.

## Second round of real feedback from the owner (22 Dec 2026)
"Colours, icons and text style"; "no change to admin"; "customer side is way too bland, make it similar to quick commerce"; merchant screens lack "depth, substance". Then: "make it look professional", keep the UPI-app direction but fit it to merchants and the whole app.

| Change | Before | Now |
|---|---|---|
| Theme | teal, pale teal, amber | navy, blue, amber; flat |
| Home | sale and shortcuts | also 7-day bars, cash / UPI / udhaar, to collect / to pay |
| Icons, type | thin lines, weight 500–600 | solid two-tone icons, bold titles |
| Customer shop | list of names | picture categories, product cards, basket bar |
| Admin | first look with new colours | navy menu, new first page |

Found on the way: item names and amounts were broken letter by letter in "Sabse zyada bika" on Hisaab. Fixed, and all main screens checked for it. Not scored. This is the fourth design round without a real shop.
