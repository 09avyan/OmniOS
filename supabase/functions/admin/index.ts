// Admin-only actions (service role). The caller must be signed in as an admin,
// except "bootstrap", which creates the first admin: only while no admin exists AND with the
// owner-chosen BOOTSTRAP_CODE secret (set in the Supabase dashboard, never in the repo).
import { createClient } from "npm:@supabase/supabase-js@2";

const URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const db = createClient(URL, SERVICE, { auth: { persistSession: false } });

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const fail = (msg: string, status = 400) => json({ error: msg }, status);

// Must match supabase/functions/login/index.ts
const storeEmail = (code: string) => `${code.toLowerCase()}@store.omnidukaan.app`;
async function storePassword(code: string, pin: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(SERVICE), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${code.toUpperCase()}:${pin}`));
  return "v2-" + [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const validCode = (c: unknown): c is string => typeof c === "string" && /^[A-Z0-9]{4,8}$/.test(c);
const validPin = (p: unknown): p is string => typeof p === "string" && /^\d{6}$/.test(p);

// Returns the admin's email (written to audit_log as "who"), or null when the caller is not an admin.
async function callerAdmin(req: Request): Promise<string | null> {
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { data } = await db.auth.getUser(token);
  if (!data.user) return null;
  const { data: row } = await db.from("admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
  return row ? (data.user.email ?? data.user.id) : null;
}

// Read-only data browser for the admin dashboard: table -> column to sort by.
const BROWSE: Record<string, string> = {
  stores: "created_at", bills: "created_at", bill_lines: "id", customers: "created_at", items: "name", udhaar_entries: "created_at", orders: "created_at",
  suppliers: "created_at", supplier_entries: "created_at", stock_moves: "created_at", usage_events: "at", bag_orders: "created_at", bag_requests: "created_at",
  item_requests: "created_at", feature_interest: "created_at", store_devices: "last_seen", login_alerts: "at",
};
const BAG_STATUS = ["new", "confirmed", "packed", "dispatched", "delivered", "cancelled"];
async function rpc(fn: string, args: Record<string, unknown> = {}) {
  const { data, error } = await db.rpc(fn, args);
  return error ? fail(error.message) : json(data);
}
// CSV with quotes escaped; cells starting with = + - @ are prefixed so spreadsheets do not run them as formulas.
function toCsv(rows: Record<string, unknown>[], cols: string[]) {
  const cell = (v: unknown) => { let s = v == null ? "" : String(v); if (/^[=+\-@]/.test(s) && isNaN(Number(s))) s = "'" + s; return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\n");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return fail("POST only", 405);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return fail("Bad JSON"); }
  const action = body.action;

  if (action === "bootstrap") {
    const { count } = await db.from("admins").select("user_id", { count: "exact", head: true });
    if ((count ?? 0) > 0) return fail("Admin already exists", 403);
    const code = Deno.env.get("BOOTSTRAP_CODE") ?? "";
    if (code.length < 6 || body.setup_code !== code) return fail("Wrong setup code", 403);
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || password.length < 10) return fail("Email and a 10+ character password needed");
    const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
    if (error || !data.user) return fail(error?.message ?? "Could not create admin");
    await db.from("admins").insert({ user_id: data.user.id });
    return json({ ok: true });
  }

  const who = await callerAdmin(req);
  if (!who) return fail("Admins only", 403);

  // Money: plans, payments, pilot. Every change is audited inside the SQL function.
  const p = (body.p && typeof body.p === "object") ? body.p : {};
  const MONEY: Record<string, () => Promise<Response>> = {
    billing: () => rpc("admin_billing"),
    store_billing: () => rpc("admin_store_billing", { p_store: body.store_id }),
    revenue: () => rpc("admin_revenue"),
    pilot: () => rpc("admin_pilot"),
    money_rows: () => rpc("admin_money_rows", { p_what: body.what }),
    record_payment: () => rpc("admin_record_payment", { p_who: who, p }),
    record_other_payment: () => rpc("admin_record_other_payment", { p_who: who, p }),
    void_payment: () => rpc("admin_void_payment", { p_who: who, p_id: body.id, p_reason: body.reason }),
    set_plan: () => rpc("admin_set_plan", { p_who: who, p }),
    extend: () => rpc("admin_extend", { p_who: who, p_store: body.store_id, p_days: body.days, p_note: body.note ?? null }),
    mark_pilot: () => rpc("admin_mark_pilot", { p_who: who, p }),
    store_place: () => rpc("admin_store_place", { p_who: who, p }),
    request_close: () => rpc("admin_request_close", { p_who: who, p_id: body.id, p_status: body.status, p_note: body.note ?? null }),
    plan_update: () => rpc("admin_plan_update", { p_who: who, p_id: body.id, p }),
    discount_upsert: () => rpc("admin_discount_upsert", { p_who: who, p }),
    settings_set: () => rpc("admin_settings_set", { p_who: who, p_key: body.key, p_value: body.value }),
    // shop control (migration 0045)
    store_edit: () => rpc("admin_store_edit", { p_who: who, p }),
    shop_items: () => rpc("admin_shop_items", { p_store: body.store_id }),
    shop_items_set: () => rpc("admin_shop_items_set", { p_who: who, p }),
    store_wipe: () => rpc("admin_store_wipe", { p_who: who, p_store: body.store_id, p_what: body.what, p_code: body.code }),
    // sponsored items (migration 0037)
    sponsor_list: () => rpc("admin_sponsor_list"),
    sponsor_brand: () => rpc("admin_sponsor_brand", { p_who: who, p }),
    sponsor_campaign: () => rpc("admin_sponsor_campaign", { p_who: who, p }),
    sponsor_status: () => rpc("admin_sponsor_status", { p_who: who, p_id: body.id, p_status: body.status }),
    sponsor_preview: () => rpc("admin_sponsor_preview", { p }),
    sponsor_report: () => rpc("admin_sponsor_report", { p_id: body.id }),
    sponsor_optout: () => rpc("admin_sponsor_optout", { p_who: who, p_store: body.store_id, p_on: body.on === true }),
  };
  if (typeof action === "string" && MONEY[action]) return MONEY[action]();

  switch (action) {
    case "list_stores": {
      const { data, error } = await db.from("stores").select("*").order("created_at", { ascending: false });
      return error ? fail(error.message) : json({ stores: data });
    }
    case "create_store": {
      const code = String(body.code ?? "").trim().toUpperCase();
      const { pin, name } = body;
      if (!validCode(code)) return fail("Store code: 4-8 letters/numbers");
      if (!validPin(pin)) return fail("PIN: exactly 6 digits");
      if (typeof name !== "string" || name.trim().length < 2) return fail("Store name needed");
      const { data: store, error } = await db.from("stores").insert({
        code, name: name.trim(),
        owner_name: body.owner_name ?? null, phone: body.phone ?? null, area: body.area ?? null,
        language: ["hi", "hinglish", "en"].includes(String(body.language)) ? body.language : "hinglish",
      }).select().single();
      if (error) return fail(error.code === "23505" ? "That store code is taken" : error.message);
      const { data: u, error: uerr } = await db.auth.admin.createUser({
        email: storeEmail(code), password: await storePassword(code, pin), email_confirm: true,
      });
      if (uerr || !u.user) { await db.from("stores").delete().eq("id", store.id); return fail(uerr?.message ?? "Could not create login"); }
      await db.from("store_users").insert({ user_id: u.user.id, store_id: store.id });
      return json({ store });
    }
    case "reset_pin": {
      const { store_id, pin } = body;
      if (!validPin(pin)) return fail("PIN: exactly 6 digits");
      const { data: s } = await db.from("stores").select("code").eq("id", store_id).single();
      const { data: su } = await db.from("store_users").select("user_id").eq("store_id", store_id).maybeSingle();
      if (!s || !su) return fail("Store not found", 404);
      const { error } = await db.auth.admin.updateUserById(su.user_id, { password: await storePassword(s.code, pin) });
      if (error) return fail(error.message);
      // new PIN: clear any lockout and log out every phone
      await db.from("login_attempts").delete().eq("code", s.code);
      await db.from("login_fails").delete().eq("code", s.code); // per-device lockout (migration 0016)
      await db.from("store_devices").update({ revoked: true }).eq("store_id", store_id);
      return json({ ok: true });
    }
    case "set_status": {
      const status = body.status === "paused" ? "paused" : "active";
      const { error } = await db.from("stores").update({ status }).eq("id", body.store_id);
      return error ? fail(error.message) : json({ ok: true });
    }
    case "delete_store": {
      const { error } = await db.rpc("admin_store_delete", { p_who: who, p_store: body.store_id }); // all or nothing (migration 0062)
      if (error) return fail(error.message);
      const logos = db.storage.from("logos"), { data: files } = await logos.list(String(body.store_id));
      if (files?.length) await logos.remove(files.map((f) => `${body.store_id}/${f.name}`));
      return json({ ok: true });
    }
    // ---------- reports (SQL functions from migration 0018, service role only) ----------
    case "overview": return rpc("admin_overview");
    case "shops_list": return rpc("admin_shops_list");
    case "shop_detail": return rpc("admin_shop_detail", { p_store: body.store_id });
    case "usage_events": return rpc("admin_usage_summary");
    case "analytics": return rpc("admin_analytics");
    case "analytics2": return rpc("admin_analytics2");
    case "table_counts": {
      const out: Record<string, number | null> = {};
      await Promise.all(Object.keys(BROWSE).map(async (t) => { const { count } = await db.from(t).select("*", { count: "exact", head: true }); out[t] = count ?? null; }));
      return json({ counts: out });
    }
    case "browse": {
      const t = String(body.table ?? "");
      if (!(t in BROWSE)) return fail("Unknown table");
      const page = Math.max(0, Number(body.page) || 0), size = Math.min(100, Math.max(1, Number(body.size) || 25));
      let q = db.from(t).select("*", { count: "exact" });
      if (typeof body.store_id === "string" && body.store_id) q = q.eq(t === "stores" ? "id" : "store_id", body.store_id);
      const f = (body.filters ?? {}) as Record<string, unknown>;
      for (const [k, v] of Object.entries(f)) if (/^[a-z_]{1,40}$/.test(k) && v !== "" && v != null) q = q.eq(k, v as string);
      let r = await q.order(BROWSE[t], { ascending: !!body.asc }).range(page * size, page * size + size - 1);
      if (r.error) r = await q.range(page * size, page * size + size - 1);
      return r.error ? fail(r.error.message) : json({ rows: r.data, count: r.count, page, size });
    }
    case "bag_margin_report": return rpc("admin_bag_margin");
    case "online": return rpc("admin_online"); // customer-side orders (migration 0031)

    // ---------- branded bags (migration 0014) ----------
    case "bag_products_list": {
      const { data, error } = await db.from("bag_products").select("*").order("sort");
      return error ? fail(error.message) : json({ products: data });
    }
    case "bag_products_update": {
      const patch: Record<string, unknown> = {};
      for (const k of ["price", "cost"]) if (body[k] !== undefined) { const n = Number(body[k]); if (!Number.isFinite(n) || n < 0) return fail(`Bad ${k}`); patch[k] = n; }
      if (body.active !== undefined) patch.active = !!body.active;
      if (!body.id || !Object.keys(patch).length) return fail("id and a change needed");
      const { error } = await db.from("bag_products").update(patch).eq("id", body.id);
      return error ? fail(error.message) : json({ ok: true });
    }
    case "bag_orders_list": {
      let q = db.from("bag_orders").select("*, stores(code,name,phone), bag_order_lines(*)").order("created_at", { ascending: false }).limit(200);
      if (typeof body.status === "string" && BAG_STATUS.includes(body.status)) q = q.eq("status", body.status);
      const { data, error } = await q;
      return error ? fail(error.message) : json({ orders: data });
    }
    case "bag_order_set_status": {
      if (typeof body.status !== "string" || !BAG_STATUS.includes(body.status)) return fail("Bad status");
      const { error } = await db.from("bag_orders").update({ status: body.status, updated_at: new Date().toISOString() }).eq("id", body.id);
      return error ? fail(error.message) : json({ ok: true });
    }

    // ---------- demand: bag requests + item requests + feature interest ----------
    case "requests": {
      const [bags, items, feats] = await Promise.all([
        db.from("bag_requests").select("*").order("created_at", { ascending: false }).limit(100),
        db.from("item_requests").select("*").order("created_at", { ascending: false }).limit(100),
        db.from("feature_interest").select("feature"),
      ]);
      const interest: Record<string, number> = {};
      for (const r of feats.data ?? []) interest[r.feature as string] = (interest[r.feature as string] ?? 0) + 1;
      return json({ bag_requests: bags.data ?? [], item_requests: items.data ?? [], feature_interest: interest });
    }

    case "export_csv": {
      const kind = String(body.kind);
      const from = typeof body.from === "string" ? body.from : "1970-01-01";
      const to = typeof body.to === "string" ? body.to : "2999-12-31";
      const lo = `${from}T00:00:00+05:30`, hi = `${to}T23:59:59.999+05:30`;
      if (kind === "shops") {
        const { data, error } = await db.rpc("admin_shops_list");
        return error ? fail(error.message) : json({ csv: toCsv(data ?? [], ["code", "name", "status", "area", "created_at", "last_active", "bills_30d", "sales_30d", "udhaar_outstanding", "phones"]) });
      }
      if (kind === "bills") {
        const { data, error } = await db.from("bills").select("created_at,total,pay,status,stores(code,name),customers(name)").gte("created_at", lo).lte("created_at", hi).order("created_at").limit(50000);
        if (error) return fail(error.message);
        const rows = (data ?? []).map((r: any) => ({ at: r.created_at, shop_code: r.stores?.code, shop: r.stores?.name, customer: r.customers?.name, pay: r.pay, total: r.total, status: r.status }));
        return json({ csv: toCsv(rows, ["at", "shop_code", "shop", "customer", "pay", "total", "status"]) });
      }
      if (kind === "bag_orders") {
        const { data, error } = await db.from("bag_orders").select("id,created_at,status,total,note,address,stores(code,name,phone),bag_order_lines(name,qty,price,cost)").gte("created_at", lo).lte("created_at", hi).order("created_at").limit(20000);
        if (error) return fail(error.message);
        const rows = (data ?? []).map((r: any) => ({ id: r.id, at: r.created_at, shop_code: r.stores?.code, shop: r.stores?.name, phone: r.stores?.phone, status: r.status, total: r.total,
          cost: (r.bag_order_lines ?? []).reduce((a: number, l: any) => a + l.qty * l.cost, 0), items: (r.bag_order_lines ?? []).map((l: any) => `${l.qty}x ${l.name}`).join("; "), address: r.address, note: r.note }));
        return json({ csv: toCsv(rows, ["id", "at", "shop_code", "shop", "phone", "status", "total", "cost", "items", "address", "note"]) });
      }
      return fail("kind must be shops, bills or bag_orders");
    }
    default:
      return fail("Unknown action");
  }
});
