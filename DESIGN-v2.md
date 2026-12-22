# DESIGN-v2.md: the second look at `/v2`

Same data, same logic, same words as the current look; only the design differs. Code: `app/src/ui2/` (shop, customer, admin). The current look is in [DESIGN.md](DESIGN.md). How it was chosen: [docs/merchant-walkthrough.md](docs/merchant-walkthrough.md).

## The idea
**The masala dabba.** Home is the round spice tin every kitchen has: six bowls, each one a place in the shop, and the mic in the middle where the spoon goes. Each place owns one pigment, and that pigment colours the top of every screen inside it, so an owner who cannot read the title still knows where they are.

| Place | Colour | Dark theme note |
|---|---|---|
| Home | `#10362F` | |
| Bill, money received | `#17613F` | green always means money in |
| Udhaar | `#5B2C70` | purple always means on account, never red |
| Maal (stock) | `#1D4683` | |
| Supplier | `#6F4A29` | |
| Online orders | `#A8410F` | `#AF4611` for contrast |
| Hisaab | `#2B2E35` | |
| Speaking | `#F7B90F` on ink `#17201C` | yellow is only ever the mic |

Neutrals: ground `#ECEFEF`, surface white, line `#DFE4E4`, ink `#161B1B` / `#465050` / `#5A6565`.

## Rules
1. **Round means a place or the mic.** Nothing else is round. Buttons 12px corners, sheets 20px on top, no pills.
2. **Flat bands, one raised object a screen** (the tin, or the white strip across the lid).
3. **One keyline:** 16px left and right on every page. If something passes it, it is a bug.
4. **One main button a screen,** at the bottom, in the colour of what it does: green takes cash, purple writes udhaar, WhatsApp is always green.
5. **The button says what will happen** ("Udhaar likhein", "Cash mila, save"). A locked button says what is missing, and a tap goes there.
6. **Never two taps where the voice already answered.** Say "udhaar" and one tap saves it.
7. **Type:** headings IBM Plex Sans Devanagari 700, text Mukta 500/600/700. Section headings 22/28 with 24px above and 10px below. ₹ is set at 80% of its number. Nothing smaller than 17px in the shop app.
8. **Every tap target is 44px or more;** main buttons 56px or more.
9. **A saved bill is a paper slip** printing out of a slot, with the new balance on it. It is the one moment of motion, and it is still when the phone asks for less motion.
10. **Admin is a desk tool:** dense rows, one ruled strip of numbers, no shadows.

**Not used, on purpose:** labels above headings, gradients on text, coloured side borders, tinted icon tiles, initials in circles, middle dots, long dashes in the interface, sparkles.

## Before changing it
Measure at 360 and 320px, Hindi and Hinglish, light and dark. The bar is: no text under 17px, no target under 44px, contrast 4.5 or more, nothing past the edge at 320px, layout jump on Home under 0.01.
