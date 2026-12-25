# Design rules: no screen may look made by AI

The one home for how our screens are designed. It covers all three sides: the shopkeeper app, the customer pages and the admin. What each side looks like is at the end. Why it was decided: [DECISIONS.md](../DECISIONS.md), 24 Dec 2026.

**The test:** cover the logo. If the screen could belong to any other app, it is not finished.

## Never use

**Layout**
- A row of equal number tiles, or one giant number with small numbers under it in boxes.
- Three or four equal cards with an icon, a title and a line of text.
- Everything in a card. A card inside a card.
- The same rounding and the same soft shadow on everything.
- A coloured bar down the left side of a box.
- Numbered sections, small labels above headings, a greeting as the headline.

**Colour**
- Gradients of any hue, gradient text, glow, glass, blurred blobs.
- Pale blue-grey page with white rounded cards on it.
- Cream page with a serif heading and a clay accent. Near-black page with one acid colour.
- The stock indigo and slate of web kits.
- Colour as decoration. Each colour has one meaning, and the screen must still work in black and white.

**Icons and pictures**
- An icon inside a tinted square or circle. A circle with a person's initial.
- Sparkles, emoji as icons, mixed icon families, coloured dots that carry no meaning.
- Drawn or made-up product photos, invented people, ratings, reviews, discounts or delivery times.

**Words**
- ALL CAPS labels, words joined with middle dots, arrows on buttons, long dashes, exclamation marks.
- Praise and hype. One word of a headline in another colour or in italics.
- A message that says something the screen already shows.

**Motion**
- Things that fade or slide in while scrolling, things that lift or grow under the mouse, bouncing, pulsing.

## Do instead

1. **Start from the real thing.** The shop's own register, shelf, bill and rate list. Look at how an app the owner already uses solves the same job, take the idea, never the brand.
2. **Lists and tables before cards.** Names on the left, amounts on the right, a thin line between. A box only when something must be held apart.
3. **One bright thing a screen:** the action the person came for.
4. **Space does the grouping.** Twice as much above a heading as below it. Steps of 4 px.
5. **Few sizes, two weights.** Digits of equal width, one money format (`₹1,23,456`), amounts lined up on the right.
6. **Short words.** Buttons say what happens. Dates as people say them. Long names wrap, they are never cut.
7. **Every state is designed:** empty, loading, failed, offline, one item, very many items, very long names.
8. **Every press is seen,** at once, in under 0.15 s. Motion only answers a finger and stops when the phone asks for less motion.
9. **Readable by a 60-year-old in sunlight:** see the measures below.

## Measures every screen must pass

| What | Limit |
|---|---|
| Text on shop screens | 16 px or more, what must be read 18 px or more |
| Anything you press | 44 px or more, main buttons 56 px or more |
| Contrast of text | 4.5 to 1 or more |
| Widths checked | 320, 360 and 390 px; customer and admin also 768 to 1920 |
| Checked in | Hindi, Hinglish and English; light and dark where the side has both |
| Past the edge | nothing, also at 200% zoom |
| Udhaar | never red |

A design made by taste has been turned down several times. Before another full redesign, watch three real owners use the current one and write down where they stop.

## What research says, and what we do about it

Every new or changed screen is checked against this list by a second reader, who gets the screenshots and this file, not the reasons behind the design. A finding counts only if it names the screen, the thing on it and the line below that it breaks.

| # | Finding | Where from | So on our screens |
|---|---|---|---|
| 1 | 56 of 90 people with little schooling could not use nested menus; hiding the main menu cuts what people find by more than 20% | Medhi and others, ACM ToCHI 2011; Nielsen Norman Group | daily jobs one press from the first screen; the tabs never hide |
| 2 | 48 of the same 90 did not know a page goes on below the edge | Medhi | what matters is in the first view; a row is cut at the edge so it is plain there is more |
| 3 | Speaking was quicker and needed less help than typing; typing words stopped many, digits did not | Medhi | Bolo on every main screen; pick or say, type only as a second way |
| 4 | Half had trouble with a key whose meaning changes | Medhi | a button keeps its place and its word |
| 5 | People feared they would "break" the phone; over-65s blame themselves for 90% of problems (younger people 58%) and give up about twice as often | Medhi; Nielsen Norman Group 2013 | undo beside every saved thing; messages say what to do next and never blame |
| 6 | Older hands did best with targets above 14 mm for a tap; 10 mm is the least for anyone | Leitão and Silva 2012, quoted in da Silva 2017; Parhi and others, through Nielsen Norman Group | main buttons 56 px or more and wide, others 44 px or more |
| 7 | A button that does not look like one makes people 22% slower | Nielsen Norman Group, eye tracking | filled or outlined buttons; plain coloured words only for small extras |
| 8 | Icons alone are guessed wrong | Nielsen Norman Group | an icon always has its word; back, close, plus and minus are the only ones without |
| 9 | More choices, slower choice (Hick); far and small, slower to hit (Fitts) | Hick 1952; Fitts 1954 | one main action a screen, near the thumb |
| 10 | People expect an app to work like the ones they know | Jakob Nielsen's rule of thumb, not an experiment | tabs at the bottom, back at the top left, names left and amounts right |
| 11 | A task is remembered by its hardest moment and its end | Kahneman and others 1993 | "saved" says plainly what was saved, and what to do next |
| 12 | Never ask twice for what was already given; no memory test to get in; targets 24 px at the very least; the focused thing is never covered | WCAG 2.2 (3.3.7, 3.3.8, 2.5.8, 2.4.11) | details are remembered on the phone; the measures above are stricter |

For customers who order:

| # | Finding | Where from | So on our screens |
|---|---|---|---|
| 13 | Many shops give nothing for a misspelt word, and most "nothing found" pages do not help | Baymard | search forgives spelling, knows Hindi and Hinglish, and always offers a next step |
| 14 | People go back to the basket again and again to see what they added | Baymard, grocery tests | "Add" turns into minus, number, plus on the spot |
| 15 | Returning buyers look for past purchases on the first page; "Order again" and "Buy it again" were understood | Baymard, grocery tests | the last order and usual items come first for a returning customer |
| 16 | 40% left because of extra costs, 18% because they had to make an account | Baymard surveys | the full amount is shown all the time; no account, name and phone only |
| 17 | A good checkout needs 12 parts or fewer; the average has 23 | Baymard | order on one page |

Not proven, so not used as a reason: "people hold a phone like this", "this colour builds trust", and numbers without a study behind them. Tricks that push people (false hurry, false scarcity, hidden costs, a guilty "no") are never used.

## What each side looks like

Exact colours, sizes and spacing live in the first lines of each style file, not here, so they cannot disagree. Shared by all: one typeface (Anek Devanagari, so Hindi and English match) in two weights, teal means "press this", amber means "needs you now".

### Shopkeeper app, `/` (`app/src/ui2/shop.css`)
- White page, one solid teal bar on top like the shop's signboard, sums written as on paper: lines, a rule, the total. Keys like a calculator's. No cards, no shadows.
- Four tabs (Home, Udhaar, Maal, Aur) with amber Bolo in the middle, on every main screen.
- Home, in the order an owner needs it: search, today's sum, shortcuts, what to do today, who owes, what to pay, today's bills. A block with nothing in it is left out. The plan line stays near the top (owner). There is no button that hides the amounts (owner, 24 Dec 2026).
- A bill is one screen: items on top, total and Cash / UPI / Udhaar at the bottom; that button saves.
- Light by default, dark by choice. On a laptop it stays phone width.

### Customer pages, `/s /o /b /k` (`app/src/ui2/customer.css`)
- Laid out like the quick-commerce apps people already use (owner, 24 Dec 2026). **This side may use what the lists above forbid elsewhere:** tinted picture tiles and product cards. Everything else above still holds.
- **Phone:** teal head with the shop's name, white search with a mic, a strip of picture categories, last order again, usual items, tiles in four groups, shelves that slide. A category page has a picture rail on the left. "Add" on the picture turns into minus, number, plus. A "View basket" pill floats above three tabs.
- **Laptop, from 900 px:** wide search and basket in the head, two rows of categories, shelves with arrows, five products a row, the basket as a drawer on the right.
- Only the layout is borrowed. Never another app's name, logo or colours, and no delivery times, discounts or ratings: we have no such facts. Pick up only.
- Always light, because it opens on other people's phones. Drawings stand in for missing photos and are never shown as a brand's photo.

### Admin, `/v2/admin` (`app/src/screens/desk/desk.css`)
- Five places: Today, Shops, Money, Orders, Reports. Lists and tables on the page itself, no cards. English only.
- Today answers "how are we doing and who needs a call": five numbers, one chart, a list, and a register of shops by days.
- The guide for teammates is inside, under Help; the search box also finds its tasks.

### First look
Gone for shops and customers since 26 Dec 2026. Only the old `/admin` still uses it ([DESIGN.md](../DESIGN.md)). Do not copy from it.
