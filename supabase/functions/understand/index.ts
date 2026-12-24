// Gemini helper for voice + receipt photos: used ONLY when the on-phone rules are not sure (brief: "Gemini only when the rules
// aren't sure"). Returns structure; the app still matches items itself and the owner still reviews + taps ✓.
const SB = Deno.env.get("SUPABASE_URL")!, ANON = Deno.env.get("SUPABASE_ANON_KEY")!, SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const KEY = Deno.env.get("GEMINI_API_KEY") ?? "";
const SARVAM = Deno.env.get("SARVAM_API_KEY") ?? "";
// Models change often (old ones get retired), so ask Google which exist and prefer the newest Flash ones.
let FOUND: string[] | null = null, finding: Promise<string[]> | null = null;
function found(): Promise<string[]> {
  if (FOUND) return Promise.resolve(FOUND);
  return finding ??= (async () => {
    let f: string[] = [];
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=${KEY}`, { signal: AbortSignal.timeout(8_000) });
      const j = await r.json();
      f = (j.models ?? [])
        .filter((m: { name: string; supportedGenerationMethods?: string[] }) => m.supportedGenerationMethods?.includes("generateContent") && /flash/.test(m.name) && !/image|tts|audio|live|embed|thinking|exp|preview/.test(m.name))
        .map((m: { name: string }) => m.name.replace(/^models\//, ""))
        .sort((a: string, b: string) => (parseFloat(b.match(/(\d+(\.\d+)?)/)?.[1] ?? "0") - parseFloat(a.match(/(\d+(\.\d+)?)/)?.[1] ?? "0")) || a.length - b.length);
    } catch { /* fall back below */ }
    FOUND = f;
    finding = null;
    return f;
  })();
}
if (KEY) found(); // ask Google at start-up, so a spoken sentence never waits for the list (it used to eat the 3 s budget)
// Best value per job. Spoken text -> structure is easy: the newest Flash-Lite (fastest, most free calls per day), then Flash.
// A receipt photo needs eyes: the newest Flash first, then Flash-Lite. Pinned GEMINI_MODEL always goes first.
async function models(what: string): Promise<string[]> {
  // spoken text: use the list if it is ready, else the "-latest" names now (the list is fetched in the background)
  const f = what === "receipt" ? await found() : (FOUND ?? []), pinned = Deno.env.get("GEMINI_MODEL");
  const lite = f.filter((m) => /lite/.test(m)).slice(0, 2), full = f.filter((m) => !/lite/.test(m)).slice(0, 2);
  const order = what === "receipt" ? [...full, ...lite, "gemini-flash-latest", "gemini-flash-lite-latest"] : [...lite, ...full, "gemini-flash-lite-latest", "gemini-flash-latest"];
  return [...new Set([...(pinned ? [pinned] : []), ...order])];
}

// Max-Age: the phone asks "may I?" (preflight) once per 2 hours instead of before every call
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Max-Age": "7200" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
// Fair-use + plan limit in one database call (migration 0038), run as the shop itself: the database checks the token.
async function gate(token: string, what: string): Promise<Record<string, unknown> | null> {
  try {
    const r = await fetch(`${SB}/rest/v1/rpc/ai_gate`, { method: "POST", signal: AbortSignal.timeout(3_000),
      headers: { apikey: ANON, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_what: what, p_per_hour: 120 }) }); // 120 AI calls per shop per hour
    if (r.status === 401 || r.status === 403) return { error: "login" };
    return r.ok ? await r.json() : null;
  } catch { return null; }
}
// Usage rows are written after the answer has gone back to the phone.
const log = (row: Record<string, unknown>) => {
  const p = fetch(`${SB}/rest/v1/usage_events`, { method: "POST", headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) }).catch(() => {});
  (globalThis as { EdgeRuntime?: { waitUntil(p: Promise<unknown>): void } }).EdgeRuntime?.waitUntil(p);
};

const SCHEMA = {
  type: "OBJECT",
  properties: {
    intent: { type: "STRING", enum: ["bill", "stock_in", "payment", "query", "galla", "return", "unknown"] },
    customer: { type: "STRING", nullable: true },
    amount: { type: "NUMBER", nullable: true },
    items: { type: "ARRAY", items: { type: "OBJECT", properties: {
      name: { type: "STRING" }, qty: { type: "NUMBER", nullable: true },
      unit: { type: "STRING", enum: ["kg", "g", "l", "ml", "pc", "pack"], nullable: true }, rupees: { type: "NUMBER", nullable: true },
    }, required: ["name"] } },
  },
  required: ["intent", "items"],
};

function prompt(text: string, customers: string[]) {
  return `You help an Indian kirana (grocery) shop owner. They spoke one instruction in Hindi, Hinglish or English (speech-to-text, may have errors).
Instruction: """${text}"""
Known customers of this shop: ${customers.join(", ") || "(none yet)"}
Return JSON:
- intent: bill (selling to a customer), stock_in ("maal aaya", goods received from supplier), payment (a customer paid back udhaar, e.g. "X ne 500 diye"), query (asking how much stock is left), galla (cash in drawer amount), return ("wapas"), unknown.
- customer: the PERSON's name if one is said (match the known list spelling if it is one of them), else null. Never put an item or brand here.
- items: each grocery item with name as a shopkeeper says it in simple Hinglish (e.g. "cheeni", "Maggi", "Aashirvaad atta 5kg"), qty as a number (Hindi number words -> digits; aadha=0.5, dedh=1.5, dhai=2.5, pav=0.25), unit, or rupees when said as "50 rupaye ka dhaniya".
- amount: money amount for payment/galla.
Do not invent anything that was not said.`;
}

// Receipt photo (supplier parchi / bill, printed or handwritten) -> lines for review.
const RECEIPT_SCHEMA = {
  type: "OBJECT",
  properties: {
    supplier: { type: "STRING", nullable: true },
    date: { type: "STRING", nullable: true },
    total: { type: "NUMBER", nullable: true },
    lines: { type: "ARRAY", items: { type: "OBJECT", properties: {
      name: { type: "STRING" }, qty: { type: "NUMBER", nullable: true },
      unit: { type: "STRING", enum: ["kg", "g", "l", "ml", "pc", "pack"], nullable: true },
      rate: { type: "NUMBER", nullable: true }, amount: { type: "NUMBER", nullable: true },
      unclear: { type: "BOOLEAN" },
    }, required: ["name", "unclear"] } },
  },
  required: ["lines"],
};
const RECEIPT_PROMPT = `This is a photo of a supplier bill/receipt (parchi) given to an Indian kirana shop. It may be printed or handwritten, in Hindi, English or mixed.
Return JSON: supplier (shop/firm name or null), date (as written or null), total (bill total in rupees or null), lines: one per item row with
name (as written, transliterated to simple Hinglish/English if in Devanagari, keep brand and pack size e.g. "Aashirvaad atta 10kg"),
qty (number; bags/boxes/cartons -> count with unit pack), unit, rate (what the shop pays per unit, rupees; not the MRP), amount (row total, rupees),
unclear: true if you could not read the name or numbers with confidence, or if qty x rate is far from amount. Read each row left to right and do not mix rows.
Ditto marks (" or do.) repeat the word above. Skip header/footer rows, taxes and totals. Never invent rows.`;

// A page of the shop's paper khata -> who owes how much, for the owner to check one by one.
const KHATA_SCHEMA = {
  type: "OBJECT",
  properties: { people: { type: "ARRAY", items: { type: "OBJECT", properties: {
    name: { type: "STRING" }, phone: { type: "STRING", nullable: true }, amount: { type: "NUMBER", nullable: true }, unclear: { type: "BOOLEAN" },
  }, required: ["name", "unclear"] } } },
  required: ["people"],
};
const KHATA_PROMPT = `This is a photo of a page from an Indian kirana shop's handwritten credit book (udhaar khata), in Hindi, English or mixed. It lists customers who owe the shop money.
Return JSON: people: one entry per customer on the page with
name (the customer's name in simple English letters, keep words like ji, bhai, gali 4 that tell people apart), phone (10 digits if written, else null),
amount (what the customer still owes now, in rupees: the last balance or total. If there is only a list of purchases and payments, add the purchases and take away the payments),
unclear: true if the name or the amount is not clearly readable. Skip headings, dates and page numbers. Never invent a person or an amount.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (!KEY && !SARVAM) return json({ error: "not_configured" }, 503);
  const t0 = Date.now(); // the phone's 3.5 s wait started before this; count the checks too
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "login" }, 401);
  let body: { text?: string; customers?: string[]; image?: string; mime?: string; page?: string };
  try { body = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
  // plan limits (migration 0033): receipt photos per month, spoken-AI calls per day. Over the limit -> a plain code the app explains
  // (sent with 200 so the app can read it; spoken text then just uses the phone's own rules).
  const g = await gate(token, body.image ? "receipt" : "ai");
  if (!g) return json({ error: "busy" }, 503); // database unreachable: no sign-in check, so no AI (the app uses its own rules)
  if (g.error === "login") return json({ error: "login" }, 401);
  if (g.error === "no_store") return json({ error: "no_store" }, 403);
  if (g.error === "limit") return json({ error: "limit" }, 429);
  if (g.error) return json(g);
  const store = String(g.store);
  if (body.image) {
    if (body.image.length > 6_000_000) return json({ error: "too_big" }, 413);
    const mime = ["image/jpeg", "image/png", "image/webp"].includes(String(body.mime)) ? body.mime : "image/jpeg";
    // a khata page is counted and timed like a supplier bill photo
    if (body.page === "khata") return await ask(store, t0, "receipt", [{ inline_data: { mime_type: mime, data: body.image } }, { text: KHATA_PROMPT }], KHATA_SCHEMA);
    return await ask(store, t0, "receipt", [{ inline_data: { mime_type: mime, data: body.image } }, { text: RECEIPT_PROMPT }], RECEIPT_SCHEMA);
  }
  const text = String(body.text ?? "").replace(/\s+/g, " ").trim().slice(0, 300);
  if (!text) return json({ error: "empty" }, 400);
  // no real word in it (a number, "ok", a cough written as letters): nothing to understand, so no AI call
  if (!/[\p{L}\p{M}]{3}/u.test(text)) return json({ intent: "unknown", customer: null, amount: null, items: [] });

  return await ask(store, t0, "voice", [{ text: prompt(text, (Array.isArray(body.customers) ? body.customers : []).filter((c) => typeof c === "string").slice(0, 60)) }], SCHEMA);
});

// Try each model in turn; a busy/limited/missing/slow model falls through to the next.
async function ask(store: string, t0: number, what: string, parts: unknown[], schema: unknown) {
  const tried: string[] = [];
  // The phone stops waiting for spoken text after 3.5 s, so the voice path must finish inside that; never pay for an answer nobody reads.
  const start = t0, per = what === "receipt" ? 40_000 : 2_600, total = what === "receipt" ? 120_000 : 3_200, floor = what === "receipt" ? 5_000 : 700;
  for (const model of KEY ? await models(what) : []) {
    const left = total - (Date.now() - start);
    if (left < floor) { tried.push("out_of_time"); break; }
    let r: Response;
    try { r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${KEY}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(Math.min(per, left)),
      body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: "application/json", responseSchema: schema, temperature: 0 } }),
    }); } catch { tried.push(`${model}:timeout`); continue; }
    if (!r.ok) {
      let msg = ""; try { msg = (await r.json())?.error?.message ?? ""; } catch { /* ignore */ }
      tried.push(`${model}:${r.status}:${msg.slice(0, 80)}`);
      if ([404, 429, 500, 503].includes(r.status)) continue;
      if (what !== "voice") return json({ error: "ai_failed", status: r.status, tried }, 502);
      break; // a key/request problem: no point trying other Gemini models; spoken text still gets the Sarvam fallback
    }
    const out = await r.json();
    const raw = out?.candidates?.[0]?.content?.parts?.[0]?.text;
    try {
      const parsed = JSON.parse(raw);
      log({ store_id: store, kind: "ai", meta: { model, what, intent: parsed.intent ?? null } });
      return json(parsed);
    } catch { tried.push(`${model}:bad_output`); }
  }
  FOUND = null; // re-check the list next time
  // every Gemini model busy or out of free quota: spoken text goes to Sarvam's text model (paid, about 2 paise a call)
  const left = total - (Date.now() - start);
  if (what === "voice" && SARVAM && left >= 1_800) { // only when Gemini failed fast (quota/busy), so the answer still reaches the phone
    const out = await sarvamText(parts, schema, left - 100);
    if (out) { log({ store_id: store, kind: "ai", meta: { model: "sarvam-105b-conversations", provider: "sarvam", what, intent: out.intent ?? null } }); return json(out); }
    tried.push("sarvam-105b:failed");
  } else if (what === "voice" && SARVAM) {
    tried.push("sarvam-105b:no_time");
  }
  return json({ error: "ai_busy", tried }, 503);
}

// Last resort for spoken text only: Sarvam 105B Conversations (reasoning always off) (fast, cheap), JSON mode, answer checked before use.
async function sarvamText(parts: unknown[], schema: unknown, ms: number): Promise<Record<string, unknown> | null> {
  const text = (parts as { text?: string }[]).map((p) => p.text ?? "").join("\n");
  try {
    const r = await fetch("https://api.sarvam.ai/v1/chat/completions", {
      method: "POST", headers: { "api-subscription-key": SARVAM, "Content-Type": "application/json" }, signal: AbortSignal.timeout(ms),
      body: JSON.stringify({ model: "sarvam-105b-conversations", temperature: 0, max_tokens: 700, response_format: { type: "json_object" },
        messages: [{ role: "system", content: "Reply with one JSON object only, matching this schema: " + JSON.stringify(schema) }, { role: "user", content: text }] }),
    });
    if (!r.ok) return null;
    const j = await r.json();
    const raw = String(j?.choices?.[0]?.message?.content ?? "").replace(/^```(json)?|```$/g, "").trim();
    const o = JSON.parse(raw);
    return o && typeof o === "object" && Array.isArray(o.items) && typeof o.intent === "string" ? o : null;
  } catch { return null; }
}
