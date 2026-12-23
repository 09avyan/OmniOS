---
name: item-catalogue
description: Add or fix items, sizes, Hindi names or photos in the built-in item list (the "Universe"). Use when asked for more products, a wrong size or name, or item pictures.
---

# Item catalogue

Source: `supabase/seed/universe.json` (one line, one object per item). The app downloads a small copy built from it into `app/public/universe/` by `npm run build`. Never edit the built files.

## Items

Fields: `id hinglish hi en category unit loose brand aliases variants`. Sizes and flavours are `variants`; exactly one has `default: true`. Food and drink items must have at least one.

- Names only, never a price. A pack sold by its price tag is the size `Rs 10`.
- The size must suit the thing: ml for liquids, g for powders and solids, `pcs` for pads, blades and tablets of soap. Single goods (toothbrush, razor, cooker) have no `variants`. Read the list by size group before saving; toothbrushes in grams have shipped once.
- A new name must not repeat or sound like an old one. Compare names, aliases and `phonKey` from `app/src/voice/normalize.ts`; the voice bill picks the wrong item otherwise.
- `hi` is Devanagari only, spelled the way it is said.
- No tobacco, alcohol or medicine that needs a prescription.
- Say in `about` where the batch came from and whether anyone checked it. Raise `version` by one.

Then change the item count and size budget in `app/src/lib/__tests__/universe.test.ts` and the count in `README.md`.

## Photos

A photo is a file in `app/public/packs/` plus a line in `app/src/ui2/packs.ts` that lists the exact items it shows.

- Studio pictures only: front of the pack, clean edge, no background, no hand, shelf or shadow. The owner rejected shopper photos.
- Same brand, same flavour, same kind of pack. Look at every picture beside its item name before adding it. No match means no photo, never a near one.
- Use a source the owner has approved, and record it.
- WebP, about 8 KB or less each.

## Finish

`npm run check` in `app/`, then `graphify update .` from the root.
