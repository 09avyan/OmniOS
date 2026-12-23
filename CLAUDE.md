# Digi Udyog

Voice-first PWA for kirana shops in Indore; owners are 40–65 on old, slow phones. The person you report to owns the product and does not read code: say in plain words what changed, what you checked and what you did not.

## Commands (run in `app/`)
- Everything that must pass before a push: `npm run check` (build with types, lint, all tests; about 2 minutes; run nothing heavy beside it, the voice tests time out)
- One test file: `npx vitest run src/lib/__tests__/universe.test.ts`
- Code map, from the repo root: `graphify query "<question>"`, `graphify def NAME`, `graphify callers NAME`. After a code change run `graphify update .` and commit `graphify-out/` with it. No graphify git hook (owner's decision).

## Shipping
- Commit and push straight to `main`: it updates both live sites (Vercel projects `omnidukaan` and `omnios-dukaan`). No preview branches or pull requests, and neither project may be deleted.
- Ask before anything that costs money. Sarvam speech is approved within its ₹100 credit.
- Secrets live only in Supabase secrets. Keep model names and the owner's email out of commits and files.

## Not obvious from the code
- `/` is the new look (`src/ui2/`), `/v2` is the first look, still live: do not copy its patterns. `/v2/admin` is the new admin, waiting for approval; `/admin` stays until then. Both looks share one database.
- Money is integer paise. Days are Asia/Kolkata days.
- Migrations only add, can be run twice, and are listed in `supabase/migrations/_apply_order.txt`. Every table has row-level security.
- Shop screens go through i18n in Hindi, Hinglish and English; admin is English only.
- `TEST` and `FREE` are the owner's test shops. No other shop ever gets made-up data.
- Items and photos: follow the `item-catalogue` skill. Item names only, never prices.

## Working style
- `ponytail` skill at level full, always: the smallest complete change; end with what was skipped and any risk.
- Owner decisions are in `DECISIONS.md`; add new ones there. What comes next is in `docs/next-steps.md`.
