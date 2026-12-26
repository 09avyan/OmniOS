---
name: item-catalogue
description: Add or fix items, sizes, Hindi names or photos in the built-in item list (the "Universe"). Use when asked for more products, a wrong size or name, or item pictures.
---

# Item catalogue

Source: `supabase/seed/universe.json` (one line, one object per item). The app downloads a small copy built from it into `app/public/universe/` by `npm run build`. Never edit the built files.

## Items

Fields: `id hinglish hi en category unit loose brand aliases variants`. Sizes and flavours are `variants`; exactly one has `default: true`. Food and drink items must have at least one.

- No price in the item list itself. Printed MRPs and barcodes are kept apart, each with its source and date (owner, 26 Dec 2026). Prefer the weight as the size: price-tag sizes (`Rs 10`) go out of date when a brand changes its pack. Use one only if a source from the last few weeks shows it; if nothing does, write `Single pack` or `Pack of 4`. Sizes come from a dated source, never from memory; citymall.live worked on 24 Dec 2026, BigBasket and QuickPantry refuse automatic visits.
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
- Approved source: the brand's own website (owner, 23 Dec 2026). A site that refuses automatic visits is left alone, not worked around. No shop or marketplace pictures.
- An item whose name has no brand ("Mayonnaise") gets no photo.
- A photo covers every size of its item; mark sizes with another flavour with `!size` in `packs.ts`.
- WebP, about 8 KB or less each.

## Finish

After adding many items, run `node scripts/build-aisles.mjs` in `app/`: it relearns which aisle of the customer shop each name belongs to. Then `npm run check` in `app/`, then `graphify update .` from the root.
