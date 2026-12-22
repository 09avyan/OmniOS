# Version 3, the business dashboard (/v3)

For the merchant app only, for testing beside `/v2`. Same screens, same data, same database. Customer pages and admin do not change.

**Idea.** The owner runs the shop from one screen: sees the numbers, sees what needs attention, acts. It must look like serious business software, never like a game: no speedometer, no glowing lamps, no raised keys, no display font (all tried on 22 Dec 2026 and removed on the owner's word).

## First screen, top to bottom
1. **Today:** sales, number of bills, a thin bar against the owner's own daily target (black mark at 80% of the bar, so there is room to pass it). Before a target is set the mark is the best of the last six days. Below: cash, UPI, udhaar; Lena hai, Dena hai.
2. **Six checks, always in the same place:** new order, low stock, oldest udhaar (7 days or more), rate changed, damaged stock, day not closed. Quiet ones show a grey dash. One that needs the owner turns dark with a small amber dot.
3. **The plan line,** as in `/v2`.
4. **Four buttons the owner chooses,** by the thumb. "Neeche ke button badlein" opens Sab kaam, where any job can be put on any button.
5. **Three controls that never move:** Dashboard, Bolo, Sab kaam. There are no other tabs.

On a screen under 700 px high the cash / UPI / udhaar row is left out so that the plan line and the buttons still fit.

## Look
- White panels, hairline borders, no shadows, on `#EEF1F2`. Radii 4 / 6 / 8. Dark theme `#0E1315` / `#161D20`.
- One accent, deep green `#0E6B50` (dark `#6CCBA9`): main action, icons, progress. Amber `#A45C00` only as a dot, a badge or the pale plan line.
- One typeface, Hind (OFL). Figures in equal widths. No text under 16 px, no button under 44 px.
- Heads are white, part of the page.

## Where it lives
`app/src/ui3/`: `Dashboard.tsx`, `deck.ts` (target, buttons, progress; tested), `dashboard.css` (changes on top of `ui2/shop.css`). Target and buttons are kept on the phone, not in the database: a second phone has its own.
