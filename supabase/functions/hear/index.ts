// Sarvam speech-to-text for voice billing. The app records the owner while the phone's own recogniser shows live words;
// when the owner stops, the clip comes here and Sarvam's reading is tried first. No key, a limit hit or any error:
// the app quietly keeps the phone's own reading. The key lives only in Supabase secrets (SARVAM_API_KEY).
const SB = Deno.env.get("SUPABASE_URL")!, ANON = Deno.env.get("SUPABASE_ANON_KEY")!, SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const KEY = Deno.env.get("SARVAM_API_KEY") ?? "";
const PER_DAY = Number(Deno.env.get("SARVAM_PER_DAY") ?? "150"); // clips per shop per day
// The whole Sarvam credit, in minutes of audio, across all shops. ₹100 at ₹0.49/min is about 204 min; stop at 170 so the
// last few rupees stay for the text fallback and nothing ever fails mid-bill. Raise SARVAM_BUDGET_MIN after a top-up.
const BUDGET_MIN = Number(Deno.env.get("SARVAM_BUDGET_MIN") ?? "170");
const BUDGET_FROM = Deno.env.get("SARVAM_BUDGET_FROM") ?? "2026-12-19T00:00:00Z"; // count usage from this moment (reset after a top-up)
// Max-Age: the phone asks "may I?" (preflight) once per 2 hours instead of before every clip
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Max-Age": "7200" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
// All the checks in one database call (migration 0038), run as the shop itself: the database checks the token.
async function gate(token: string): Promise<Record<string, unknown> | null> {
  try {
    const r = await fetch(`${SB}/rest/v1/rpc/hear_gate`, { method: "POST", signal: AbortSignal.timeout(4_000),
      headers: { apikey: ANON, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_budget_from: BUDGET_FROM, p_budget_sec: BUDGET_MIN * 60, p_per_day: PER_DAY }) });
    if (r.status === 401 || r.status === 403) return { error: "login" };
    return r.ok ? await r.json() : null;
  } catch { return null; }
}
// Usage rows are written after the answer has gone back to the phone.
const log = (row: Record<string, unknown>) => {
  const p = fetch(`${SB}/rest/v1/usage_events`, { method: "POST", headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) }).catch(() => {});
  (globalThis as { EdgeRuntime?: { waitUntil(p: Promise<unknown>): void } }).EdgeRuntime?.waitUntil(p);
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (!KEY) return json({ off: true });
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "login" }, 401);
  const formP = req.formData().catch(() => null); // read the clip while the checks run
  const g = await gate(token);
  if (!g) return json({ error: "busy" }, 503); // the app keeps the phone's own reading
  if (g.error === "login") return json({ error: "login" }, 401);
  if (g.error === "no_store") return json({ error: "no_store" }, 403);
  if (g.error === "limit") return json({ error: "limit" }, 429);
  if (g.off) return json(g); // {off, why: credits | budget | plan, limit?, used?}
  const store = String(g.store);

  const form = await formP;
  if (!form) return json({ error: "bad_audio" }, 400);
  const file = form.get("file");
  if (!(file instanceof File) || file.size < 800 || file.size > 2_000_000) return json({ error: "bad_audio" }, 400);
  // The phone measured how long somebody really spoke. Under half a second there are no words in it: answer "nothing" and pay nothing.
  const voiced = Number(form.get("voiced") ?? NaN);
  if (Number.isFinite(voiced) && voiced < 500) return json({ text: "" });
  const lang = form.get("lang") === "en-IN" ? "en-IN" : "hi-IN";
  // Sarvam bills per second of audio. Trust the phone's clip length, but never below what the file size allows at a high bitrate
  // (128 kbps); no length sent -> estimate at the app's 24 kbps. shortcut: a lying client can undercount ~5x; per-day cap bounds it.
  const said = Number(form.get("secs") ?? 0), floor = Math.ceil((file.size * 8) / 128_000);
  const secs = Math.min(30, Math.max(1, floor, Number.isFinite(said) && said > 0 ? Math.ceil(said) : Math.ceil((file.size * 8) / 24_000)));
  let terms: string[] = [];
  try { terms = (JSON.parse(String(form.get("keyterms") ?? "[]")) as unknown[]).filter((x): x is string => typeof x === "string" && x.length > 0 && x.length <= 64).slice(0, 50); } catch { /* none */ }

  const out = new FormData();
  out.append("file", file, file.name || "clip.webm");
  out.append("model", "saaras:v4");
  out.append("mode", "translit");          // Roman script, numbers as words: what the app's Hinglish rules read best
  out.append("language_code", lang);
  if (terms.length) out.append("keyterms", JSON.stringify(terms));
  try {
    const r = await fetch("https://api.sarvam.ai/speech-to-text", { method: "POST", headers: { "api-subscription-key": KEY }, body: out, signal: AbortSignal.timeout(5_500) }); // the phone waits 6 s
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      log({ store_id: store, kind: "hear", meta: { ok: false, status: String(r.status) } });
      return json({ error: r.status === 402 ? "credits" : "sarvam", status: r.status }, 502);
    }
    const text = String((j as { transcript?: string }).transcript ?? "").replace(/\s+/g, " ").trim();
    log({ store_id: store, kind: "hear", meta: { ok: true, bytes: file.size, secs, ...(Number.isFinite(voiced) ? { voiced: Math.round(voiced / 100) / 10 } : {}) } });
    return json({ text });
  } catch {
    return json({ error: "timeout" }, 504);
  }
});
