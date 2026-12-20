// Sarvam speech-to-text for voice billing. The app records the owner while the phone's own recogniser shows live words;
// when the owner stops, the clip comes here and Sarvam's reading is tried first. No key, a limit hit or any error:
// the app quietly keeps the phone's own reading. The key lives only in Supabase secrets (SARVAM_API_KEY).
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const KEY = Deno.env.get("SARVAM_API_KEY") ?? "";
const PER_DAY = Number(Deno.env.get("SARVAM_PER_DAY") ?? "150"); // clips per shop per day
// The whole Sarvam credit, in minutes of audio, across all shops. ₹100 at ₹0.49/min is about 204 min; stop at 170 so the
// last few rupees stay for the text fallback and nothing ever fails mid-bill. Raise SARVAM_BUDGET_MIN after a top-up.
const BUDGET_MIN = Number(Deno.env.get("SARVAM_BUDGET_MIN") ?? "170");
const BUDGET_FROM = Deno.env.get("SARVAM_BUDGET_FROM") ?? "2026-12-19T00:00:00Z"; // count usage from this moment (reset after a top-up)
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (!KEY) return json({ off: true });
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: u } = await db.auth.getUser(token);
  if (!u.user) return json({ error: "login" }, 401);
  const { data: su } = await db.from("store_users").select("store_id, stores(status)").eq("user_id", u.user.id).maybeSingle();
  if (!su || (su as { stores?: { status?: string } }).stores?.status !== "active") return json({ error: "no_store" }, 403);

  // credit guard: Sarvam said "pay" in the last 12 hours, or the budget is used up -> off (the app keeps the phone's own hearing)
  const { data: paid } = await db.from("usage_events").select("id").eq("kind", "hear").eq("meta->>status", "402").gte("at", new Date(Date.now() - 12 * 3600_000).toISOString()).limit(1);
  if (paid?.length) return json({ off: true, why: "credits" });
  const { data: used } = await db.rpc("sarvam_seconds", { p_from: BUDGET_FROM });
  if (Number(used ?? 0) >= BUDGET_MIN * 60) return json({ off: true, why: "budget" });

  // plan: better hearing minutes per month (migration 0033). Off = the app keeps the phone's own hearing. Check errors let it through.
  try {
    const { data: pc, error: pe } = await db.rpc("plan_check", { p_store: su.store_id, p_what: "hear" });
    if (!pe && pc && pc.ok === false) return json({ off: true, why: "plan", limit: pc.limit, used: pc.used });
  } catch { /* fail open */ }

  const since = new Date(Date.now() - 24 * 3600_000).toISOString();
  const { count } = await db.from("usage_events").select("id", { count: "exact", head: true }).eq("store_id", su.store_id).eq("kind", "hear").gte("at", since);
  if ((count ?? 0) >= PER_DAY) return json({ error: "limit" }, 429);

  let form: FormData;
  try { form = await req.formData(); } catch { return json({ error: "bad_audio" }, 400); }
  const file = form.get("file");
  if (!(file instanceof File) || file.size < 800 || file.size > 2_000_000) return json({ error: "bad_audio" }, 400);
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
      await db.from("usage_events").insert({ store_id: su.store_id, kind: "hear", meta: { ok: false, status: String(r.status) } });
      return json({ error: r.status === 402 ? "credits" : "sarvam", status: r.status }, 502);
    }
    const text = String((j as { transcript?: string }).transcript ?? "").replace(/\s+/g, " ").trim();
    await db.from("usage_events").insert({ store_id: su.store_id, kind: "hear", meta: { ok: true, bytes: file.size, secs } });
    return json({ text });
  } catch {
    return json({ error: "timeout" }, 504);
  }
});
