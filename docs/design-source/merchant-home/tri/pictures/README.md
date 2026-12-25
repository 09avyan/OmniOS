# Shopkeeper app: pressable designs (25 Dec 2026)
Samples only, made-up shop and numbers. Nothing here is in the app.

- `navy.html` **The live navy look, improved: what the owner asked for last.** Same colours, font (Mukta), icons (`ic-live.js`), tabs and amber Bolo. `pictures/abhi-aur-naya.jpg` shows today's app above the new one.
- `note.html` Note: the second choice. Each job is a coloured note with fine engraved lines, as on money. A bill is two presses: the mic, then Cash, UPI or Udhaar (UPI shows the QR first). On the bill page the three ways of paying stand apart, never on top of each other. The flat version was rejected: keep the engraved lines and the stack on Home.
- `d.html` Baat: Home is four plain sentences, every white word can be pressed.
- `e.html` Khidki: Home is live windows, each finishes its job in place.
- `f.html` Ek kaam: one job at a time, yes or later.
- `a.html` Anaaj, `b.html` the first Note, `c.html` Counter: the round before.

`node tri.mjs <outdir> note` draws and measures a design at 390 and 320 wide. `node pack.mjs <outdir>` then writes `pictures/` (self-contained pages, `index.html` with tabs, picture boards) and presses through cash, UPI, udhaar and undo in each one.

Photos (Unsplash licence, free to use): hands with dal, Monika Borys; sacks, Aysha Manal Arafath; dal, Chandan Chaurasia; man writing, Punit Chawla.
