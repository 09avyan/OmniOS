# DESIGN-v2.md: the second look at `/v2`

Same data and logic as the current look ([DESIGN.md](DESIGN.md)). Rebuilt from zero on 22 Dec 2026 after the owner called the first `/v2` (the masala dabba) too loud. Code: `app/src/ui2/`. How it was chosen: [docs/merchant-walkthrough.md](docs/merchant-walkthrough.md).

## Direction
- **Product:** the shop's register, used 50 times a day with one hand.
- **Character:** calm, plain, quick. White paper, plain rows, one filled button.
- **World:** the khata page: a name on the left, an amount on the right, a line under it.
- **Moments:** say a bill, take the money, see who owes.
- **Signature:** the listening screen. It goes blank and the spoken words arrive large, with the bill building under them.

## Colour, by the golden ratio
The main colour is the logo's teal. The others are derived from it: accent = hue turned 137.5° (the golden angle) at 95% brightness; light = saturation × 0.382; dark = brightness × 0.382.

| Role | Light | Dark theme | Means |
|---|---|---|---|
| Teal | `#1E7574` | `#94CFCE` | the one main button, and what is chosen |
| Pale teal | `#D3ECEC` | `#1A3F3F` | quick actions |
| Amber | `#F2BC3F` | same | needs you now, or the mic is live |
| Ink / second ink | `#0C2D2C` / `#4F6968` | `#E8F3F2` / `#A3BDBC` | all text, udhaar too |
| Ground / wash / line | `#FFFFFF` / `#EEF8F8` / `#DDE4E4` | `#081A1A` / `#10292A` / `#1D3838` | |

**Share of the coloured area on Home:** target 62 : 24 : 14 (pale teal : teal : amber), measured 60 : 25 : 15. Colour covers about 9% of the screen; the rest is white. Other screens use fewer colours; never force all three in.

## Rules
1. **One filled button a screen.** Everything else is an outline, a pale button or a row.
2. **Rows, not cards.** A hairline between rows; a wash only for a note or a field.
3. **Three tabs (Home, Udhaar, Aur) and one Bolo button.** Every other job is one plain list under Aur, so nothing is over 2 taps from Home.
4. **The whole bill is one screen:** items on top, total and Cash / UPI / Udhaar at the bottom. The payment button saves. What was said ("udhaar") is the filled one.
5. **Type:** Mukta 400, 500, 600. Three jobs: big number 46/54, screen title 22/28, text 18/26 with 17/23 under it. Tab labels and dates 16.
6. **Targets:** 44px or more, main buttons 56px or more. Corners 8, 12, 14; sheets 20 on top. Left and right edge 20px.
7. **Udhaar is never red,** and has no colour of its own.
8. **Motion** only answers a tap: 140ms press, 300ms sheet. Still when the phone asks for less motion.
9. **Admin** uses the same palette on the first look's layout: `ui2/admin.css` is a skin, not a full stylesheet.

**Not used, on purpose:** coloured headers, floating mic, initials in circles, tinted cards, shadows, labels above headings, middle dots.

## How it loads
`main.tsx` switches the first look's stylesheets off for `/v2` shop and customer pages, so `shop.css` and `customer.css` must be complete. A class used in a screen and missing there is unstyled in `/v2`.

## Before changing it
Measure at 360 and 320px, three languages, light and dark: no target under 44px, contrast 4.5 or more, nothing past the edge, one filled button.
