// Shop login with PIN lockout. The real password is a server secret (HMAC of code+PIN),
// so nobody can guess PINs against Supabase directly; every try goes through here.
// PIN is 6 digits (owner, 25 Nov). 5 wrong PINs from one DEVICE (ip hash + label) → that device is locked for 10 minutes.
// The SHOP code is locked (10 min) only after 20 wrong PINs from all devices within 10 minutes. Each lock leaves a
// "someone tried your PIN" row in login_alerts (read by the shop with recent_login_alerts()). Needs migration 0016.
// Move from 4-digit PINs: a shop still on its old 4-digit PIN signs in once with "old PIN + 00" (TEST: 000000),
// which re-keys it to the 6-digit PIN. Only shops created before 25 Nov can be on a 4-digit PIN.
const SB = Deno.env.get("SUPABASE_URL")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const MAX_FAILS = 5, SHOP_MAX_FAILS = 20, LOCK_MIN = 10, NET_MAX_FAILS = 15;

// Max-Age: the phone asks "may I?" (preflight) once per 2 hours instead of before every login
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "7200",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

// Plain HTTP calls instead of the supabase-js library: a sleeping function wakes up faster and each call is one request.
const SVC = { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json" };
async function rest(path: string, init: RequestInit = {}) {
  const r = await fetch(`${SB}/rest/v1/${path}`, { ...init, headers: { ...SVC, ...(init.headers ?? {}) }, signal: AbortSignal.timeout(5_000) });
  if (!r.ok) throw new Error(`db ${r.status}`);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}
const insert = (table: string, row: unknown) => rest(table, { method: "POST", body: JSON.stringify(row), headers: { Prefer: "return=minimal" } });
// GoTrue password sign-in. ok: tokens; wrong: bad PIN; down: GoTrue busy/unreachable/rate-limited (never counted as a wrong PIN)
async function signIn(email: string, password: string): Promise<{ ok?: { access_token: string; refresh_token: string; user: { id: string } }; wrong?: true; down?: true }> {
  try {
    const r = await fetch(`${SB}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: ANON, "Content-Type": "application/json" }, body: JSON.stringify({ email, password }), signal: AbortSignal.timeout(8_000) });
    if (r.ok) return { ok: await r.json() };
    return r.status === 429 || r.status >= 500 ? { down: true } : { wrong: true };
  } catch { return { down: true }; }
}

// Must match supabase/functions/admin/index.ts
async function storePassword(code: string, pin: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(SERVICE), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${code.toUpperCase()}:${pin}`));
  return "v2-" + [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function deviceHash(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].slice(0, 8).map((b) => b.toString(16).padStart(2, "0")).join("");
}
const legacyPassword = (code: string, pin: string) => `omni-${code.toUpperCase()}-${pin}`;
const storeEmail = (code: string) => `${code.toLowerCase()}@store.omnidukaan.app`;
const sessionIdOf = (jwt: string) => {
  try { return JSON.parse(atob(jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).session_id as string; } catch { return null; }
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ result: "error" }, 405);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ result: "error" }, 400); }
  const code = String(body.code ?? "").trim().toUpperCase();
  const pin = String(body.pin ?? "");
  const label = String(body.label ?? "Phone").slice(0, 60);
  const key = typeof body.key === "string" && body.key.length <= 64 ? body.key : null; // stable per-browser id (lib/auth.ts deviceKey)
  if (body.staff === "add" || body.staff === "pin") { try { return await staff(req, body); } catch { return json({ result: "error" }, 500); } }
  if (!/^[A-Z0-9]{4,8}$/.test(code) || !/^\d{6}$/.test(pin)) return json({ result: "wrong" });

  try { return await login(req, code, pin, label, key, body.replace === true); } catch { return json({ result: "offline" }); }
});

async function login(req: Request, code: string, pin: string, label: string, key: string | null, replace: boolean) {
  const now = Date.now();
  const since = new Date(now - LOCK_MIN * 60_000).toISOString();
  const ip = (req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim(); // cf- first: a visitor can write the other one
  const device = await deviceHash(`${ip}|${label}`), net = ip ? await deviceHash(`net|${ip}`) : null;
  const c = encodeURIComponent(code);
  // both lock checks in one round trip
  const [att, devFails, netFails] = await Promise.all([
    rest(`login_attempts?select=locked_until&code=eq.${c}`).then((r) => (r as { locked_until: string | null }[])[0] ?? null),
    rest(`login_fails?select=at&code=eq.${c}&device=eq.${device}&at=gt.${encodeURIComponent(since)}&order=at.desc`) as Promise<{ at: string }[]>,
    net ? rest(`login_fails?select=at&net=eq.${net}&at=gt.${encodeURIComponent(since)}&order=at.desc&limit=${NET_MAX_FAILS}`) as Promise<{ at: string }[]> : [], // one connection trying many shop codes, or changing its phone name
  ]);
  if (att?.locked_until && new Date(att.locked_until).getTime() > now) {
    return json({ result: "locked", until: att.locked_until, scope: "shop" });
  }
  if (devFails.length >= MAX_FAILS || netFails.length >= NET_MAX_FAILS) {
    return json({ result: "locked", until: new Date(new Date((devFails.length >= MAX_FAILS ? devFails : netFails)[0].at).getTime() + LOCK_MIN * 60_000).toISOString(), scope: "device" });
  }

  const email = storeEmail(code);
  let res = await signIn(email, await storePassword(code, pin));
  if (res.wrong && pin.endsWith("00")) {
    // one-time move from a 4-digit PIN (secret or the older guessable password) to this 6-digit PIN
    const p4 = pin.slice(0, 4);
    let old = await signIn(email, await storePassword(code, p4));
    if (old.wrong) old = await signIn(email, legacyPassword(code, p4));
    if (old.ok) {
      await fetch(`${SB}/auth/v1/admin/users/${old.ok.user.id}`, { method: "PUT", headers: SVC, body: JSON.stringify({ password: await storePassword(code, pin) }) });
      res = await signIn(email, await storePassword(code, pin));
    }
  }
  if (res.wrong) {
    // not the owner's PIN: maybe a helper's (migration 0048)
    const [h] = await rest(`store_staff?select=email,stores!inner(code)&stores.code=eq.${c}&active=is.true&pin_tag=eq.${await staffTag(code, pin)}`) as { email: string }[];
    if (h) res = await signIn(h.email, await storePassword(code + "#", pin));
  }
  if (res.down) return json({ result: "offline" });

  if (!res.ok) {
    await insert("login_fails", { code, device, net });
    const n = devFails.length + 1;
    const [store, all] = await Promise.all([
      rest(`stores?select=id&code=eq.${c}`).then((r) => (r as { id: string }[])[0] ?? null),
      rest(`login_fails?select=id&code=eq.${c}&at=gt.${encodeURIComponent(since)}`) as Promise<unknown[]>, // shortcut: fetches ids to count; at most ~20 rows before the shop locks
    ]);
    const alert = async (kind: string, fails: number) => { if (store) await insert("login_alerts", { store_id: store.id, kind, device_label: label, fails }); };
    // shop-wide: too many fails across all devices
    if (all.length >= SHOP_MAX_FAILS) {
      const until = new Date(now + LOCK_MIN * 60_000).toISOString();
      await Promise.all([
        rest("login_attempts", { method: "POST", body: JSON.stringify({ code, fails: 0, locked_until: until, updated_at: new Date().toISOString() }), headers: { Prefer: "resolution=merge-duplicates,return=minimal" } }),
        alert("shop_locked", all.length),
      ]);
      return json({ result: "locked", until, scope: "shop" });
    }
    if (n >= MAX_FAILS) {
      await alert("device_locked", n);
      return json({ result: "locked", until: new Date(now + LOCK_MIN * 60_000).toISOString(), scope: "device" });
    }
    return json({ result: "wrong", left: MAX_FAILS - n });
  }

  // After a right PIN, one database call (migration 0038): clear fail rows, find the shop, plan phone limit (only a NEW
  // phone is checked; at the limit the app offers "log out my oldest phone and open here" = replace), register this phone.
  // If that call fails the login still goes through (never lock a shop out); the app then loads the shop itself.
  const s = res.ok;
  let fin: { result: string; store?: unknown; staff?: unknown; limit?: number; used?: number } = { result: "ok", store: null };
  try {
    fin = await rest("rpc/login_finish", { method: "POST", body: JSON.stringify({
      p_user: s.user.id, p_code: code, p_device: device, p_sid: sessionIdOf(s.access_token), p_label: label, p_key: key, p_replace: replace,
    }) }) as typeof fin;
  } catch { /* fail open */ }
  if (fin.result === "phones") return json({ result: "phones", limit: fin.limit, used: fin.used });
  return json({ result: "ok", access_token: s.access_token, refresh_token: s.refresh_token, store: fin.store ?? null, staff: fin.staff ?? null });
}

// A helper's PIN is found by this tag and signs in with a different secret, so the table never holds anything that opens the shop.
const staffTag = (code: string, pin: string) => storePassword(code + "#tag", pin);
// The owner adds a helper ({staff:"add", name, pin, can}) or gives one a new PIN ({staff:"pin", id, pin}). Names, ticks and removal: staff_set() in the database.
async function staff(req: Request, body: Record<string, unknown>) {
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, ""), pin = String(body.pin ?? "");
  if (!/^\d{6}$/.test(pin)) return json({ result: "bad_pin" });
  // the database says whose shop this is, and refuses a helper
  const o = await fetch(`${SB}/rest/v1/rpc/staff_owner`, { method: "POST", headers: { apikey: ANON, Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: "{}", signal: AbortSignal.timeout(5_000) });
  const me = o.ok ? await o.json() as { store: string; code: string; n: number; max: number } | null : null;
  if (!me?.store) return json({ result: "not_owner" }, 403);
  const own = await signIn(storeEmail(me.code), await storePassword(me.code, pin));
  if (own.down) return json({ result: "offline" });
  const tag = await staffTag(me.code, pin), same = await rest(`store_staff?select=user_id&store_id=eq.${me.store}&active=is.true&pin_tag=eq.${tag}`) as unknown[];
  if (own.ok || same.length) return json({ result: "same_pin" });
  const password = await storePassword(me.code + "#", pin);
  if (body.staff === "pin") {
    const id = String(body.id ?? "");
    if (!/^[0-9a-f-]{36}$/.test(id)) return json({ result: "error" }, 400);
    const row = await rest(`store_staff?user_id=eq.${id}&store_id=eq.${me.store}&active=is.true`, { method: "PATCH", body: JSON.stringify({ pin_tag: tag }), headers: { Prefer: "return=representation" } }) as unknown[];
    if (!row.length) return json({ result: "error" }, 404);
    const u = await fetch(`${SB}/auth/v1/admin/users/${id}`, { method: "PUT", headers: SVC, body: JSON.stringify({ password }) });
    if (!u.ok) return json({ result: "error" }, 502);
    await rest(`store_devices?user_id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ revoked: true }), headers: { Prefer: "return=minimal" } }); // old PIN's phones sign in again
    return json({ result: "ok" });
  }
  const name = String(body.name ?? "").trim().slice(0, 40), can = (Array.isArray(body.can) ? body.can : []).filter((x) => ["money", "rates", "udhaar", "undo", "deliver"].includes(String(x)));
  if (!name) return json({ result: "no_name" });
  if (me.n >= me.max) return json({ result: "full" });
  const email = `s${crypto.randomUUID()}@staff.omnidukaan.app`;
  const u = await fetch(`${SB}/auth/v1/admin/users`, { method: "POST", headers: SVC, body: JSON.stringify({ email, password, email_confirm: true }) });
  const id = u.ok ? (await u.json() as { id: string }).id : null;
  if (!id) return json({ result: "error" }, 502);
  try { await insert("store_staff", { user_id: id, store_id: me.store, name, can, email, pin_tag: tag }); }
  catch { await fetch(`${SB}/auth/v1/admin/users/${id}`, { method: "DELETE", headers: SVC }); return json({ result: "error" }, 502); }
  return json({ result: "ok", id });
}
