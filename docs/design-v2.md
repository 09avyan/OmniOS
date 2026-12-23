# docs/design-v2.md: the new look, at `/`

The default since 22 Dec 2026; the first look ([DESIGN.md](../DESIGN.md)) is at `/v2`, with the same data and logic. Rebuilt from zero on 22 Dec 2026 after the owner called the first `/v2` (the masala dabba) too loud, and given a new layout the same day after the owner called that rebuild too plain. Code: `app/src/ui2/`. How it was chosen: [docs/merchant-walkthrough.md](merchant-walkthrough.md).

## Direction
- **Product:** the shop's register, used 50 times a day with one hand.
- **Character:** calm and quick, laid out like the payment apps owners already use: labelled shortcuts first, Bolo in the middle of the bottom bar.
- **World:** the khata page inside white panels: a name on the left, an amount on the right, a line under it.
- **Moments:** say a bill, take the money, see who owes.
- **Signature:** the listening screen. It goes blank and the spoken words arrive large, with the bill building under them.

## Colour: blue and amber, two complementary colours
Changed on 22 Dec 2026 from teal, after the owner asked for a more professional theme. Navy and blue read as money and trust; amber sits opposite blue on the colour wheel, so one small touch of it is enough to be seen.

| Role | Light | Dark theme | Means |
|---|---|---|---|
| Navy | `#11254A` | `#172A4D` | the head above a money total |
| Blue | `#1F5FD0` | `#9DBCF0` | the one main button, what is chosen, links |
| Pale blue | `#E3ECFB` | `#1E2F50` | quick actions, shortcut icons |
| Amber | `#F5B02E` | same | Bolo, today's bar in a chart, what needs you now |
| Ink / second ink | `#101B2D` / `#525F78` | `#E9EEF7` / `#A6B3CA` | all text, udhaar too |
| Ground / panel / line | `#F3F5F9` / `#FFFFFF` / `#E1E6EF` | `#0B1220` / `#131D30` / `#283650` | |

If owners call Home dark, cut the navy head first. The app logo stays teal and amber.

## Rules
1. **One filled blue button a screen** (amber Bolo is apart). Everything else is an outline, a pale button or a row.
2. **White panels on the pale ground.** Rows inside a panel have a hairline between them. No panel inside a panel. One soft shadow under a panel, flat colour everywhere, no gradients or stripes.
   **Navy head** only where the screen's first line is a total (Home, Udhaar, a customer, a bill, supplier, Maal) and behind the shop's name on customer pages. Work screens (new bill, settings, day close) have none.
3. **Four tabs (Home, Udhaar, Maal, Aur) with Bolo in the middle.** Home, top to bottom: sales with cash / UPI / udhaar, "Lena hai / Dena hai" with how many people (a dash if it could not load, never a made-up zero), the plan line, eight shortcuts, then online orders by stage, what needs a hand, the week, who owes most, what is low, best sellers, today's bills with a payment filter. A block with nothing in it is left out. Every other job is a labelled icon under Aur. An icon never stands without its word.
4. **The whole bill is one screen:** items on top, total and Cash / UPI / Udhaar at the bottom. The payment button saves. What was said ("udhaar") is the filled one.
5. **Type:** Mukta 400, 500, 700. Big number 46/54, screen title 22/28, section title 20/28, text 18/26 with 17/23 under it. Tab labels and dates 16.
6. **Targets:** 44px or more, main buttons 56px or more. Corners 8, 12, 14; sheets 20 on top. Left and right edge 16px.
7. **Udhaar is never red,** and has no colour of its own.
8. **Motion** only answers a tap: 140ms press, 300ms sheet. Still when the phone asks for less motion.
9. **Admin** is not part of this look; it stays version 1 at every address.
10. **Icons:** one line family (`components/Icon.tsx`) everywhere. White on solid blue for the four Home shortcuts, plain blue on Aur.
11. **Spacing:** every gap and inside edge is 4, 8, 12, 16, 20 or 24 px. The first block starts 8 px under the title. Dividers start where the words start. Radii 8 / 12 / 16.
12. **The plan line** sits on the first screen of Home, right under the four shortcuts: one line, one tap to Plans, only when there is something to say (free week, days of grace, request sent, offer).
11. **Product pictures** (`ui2/ItemArt.tsx`) are drawings of the kind of thing (sack, bottle, packet), chosen from the item's name. They are never shown as a photo of the brand. **Customer shop:** Blinkit's layout: search that stays on top, picture categories, a sideways shelf per category (categories with one or two items share "More items"), a category page (`?c=`) with a picture rail on the left, Add on the card, the basket always in sight. No delivery times, discounts or ratings, because we have no such facts.

**Not used, on purpose:** floating mic, awning stripes, gradients, tinted cards, labels above headings, middle dots.

## How it loads
`lookOf()` in `lib/router.ts` decides the look from the address: this one everywhere, except the shop app under `/v2` and admin. This look's styles are in the page; the first look (`src/ui1`) is downloaded only where it is used and then replaces them (`main.tsx`). Icons: `src/ui2/icons.ts`, Phosphor 2.1 (MIT).

## Before changing it
Measure at 360 and 320px, three languages, light and dark: no target under 44px, no word or amount broken mid-word, contrast 4.5 or more, nothing past the edge, one filled button.
