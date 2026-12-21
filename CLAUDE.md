# CLAUDE.md — standing rules for every session in this repo

## Always on
- **Ponytail** (`.claude/skills/ponytail`, level full): smallest complete change; end each reply with what was skipped or not checked and any risk. Stays on unless the owner says "stop ponytail" or "normal mode".
- **Graphify** (`.claude/skills/graphify`): the code map lives in `graphify-out/` (`graph.json`, `GRAPH_REPORT.md`, `manifest.json` are committed).
  - Before exploring the code, query it: `graphify query "<question>"`, `graphify def NAME`, `graphify callers NAME`, `graphify importers FILE`.
  - After any code change and before committing, run `graphify update .` from the repo root and commit the updated `graphify-out/` files with the change. Code-only rebuild: no AI calls, no cost.
  - Keep graphify current: `pip install -U "graphifyy[sql]"` at the start of a session if it is older than the latest.
  - What the map leaves out is in `.graphifyignore` (tooling, build output, item catalogue data).
  - The graphify **git hook is NOT approved** (owner decision). Update by hand as above.

## Owner rules (short form; details in DECISIONS.md)
- Push straight to `main`; no preview branches, PRs or new links. Keep both Vercel projects (`omnidukaan`, `omnios-dukaan`); never delete `omnios-dukaan`.
- ₹0 spend: ask before anything that costs money. Sarvam within the ₹100 credit is approved.
- Never commit secrets; the Sarvam key lives only in Supabase secrets. No model names in commits or PRs. The owner's email is private.
- Money in integer paise; dates in Asia/Kolkata. Migrations additive and re-runnable, each listed in `supabase/migrations/_apply_order.txt`; RLS on every table.
- Shop UI through i18n (Hindi / Hinglish / English); admin UI in English. No fake data in real shops.
- Report to the owner in plain words (they don't read code): what changed, what was and wasn't checked.
- Checks before every push: `cd app && npm run build && npm test`, and `npx eslint .` (0 errors).
