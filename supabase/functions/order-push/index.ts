// Wakes the shop's phones when an online order comes in. Called by the database (trigger order_push, migration 0043) with {order: id}.
// No login needed: an order can be claimed only once, only while it is new, and the caller gets nothing back.
// The push has no content (nothing about the order or customer leaves the server); the phone's service worker writes the words.
// {init: true} makes the signing key pair on first use. The private half stays in push_keys, readable only by the server.
const SB = Deno.env.get("SUPABASE_URL")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SVC = { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json" };
const EC = { name: "ECDSA", namedCurve: "P-256" };

async function rest(path: string, init: RequestInit = {}) {
  const r = await fetch(`${SB}/rest/v1/${path}`, { ...init, headers: { ...SVC, ...(init.headers ?? {}) }, signal: AbortSignal.timeout(5_000) });
  if (!r.ok) throw new Error(`db ${r.status}`);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}
const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const text = (o: unknown) => b64(new TextEncoder().encode(JSON.stringify(o)));

type Keys = { public_key: string; private_jwk: JsonWebKey };
async function keys(): Promise<Keys> {
  const read = async () => (await rest("push_keys?select=public_key,private_jwk"))[0] as Keys | undefined;
  const have = await read();
  if (have) return have;
  const pair = await crypto.subtle.generateKey(EC, true, ["sign", "verify"]) as CryptoKeyPair;
  await rest("push_keys", {
    method: "POST", headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
    body: JSON.stringify({ id: 1, public_key: b64(await crypto.subtle.exportKey("raw", pair.publicKey)), private_jwk: await crypto.subtle.exportKey("jwk", pair.privateKey) }),
  });
  return (await read())!; // two first calls at once: both use the row that won
}

async function send(endpoint: string, k: Keys, key: CryptoKey) {
  const head = `${text({ typ: "JWT", alg: "ES256" })}.${text({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 3600, sub: "https://omnidukaan.vercel.app" })}`;
  const sig = b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(head)));
  const r = await fetch(endpoint, { method: "POST", headers: { Authorization: `vapid t=${head}.${sig}, k=${k.public_key}`, TTL: "1800", Urgency: "high" }, signal: AbortSignal.timeout(8_000) });
  await r.body?.cancel();
  if (r.status === 404 || r.status === 410) await rest(`push_subs?endpoint=eq.${encodeURIComponent(endpoint)}`, { method: "DELETE" }); // app removed or notifications turned off
  else if (!r.ok) console.error("push", new URL(endpoint).host, r.status);
}

Deno.serve(async (req) => {
  try {
    const { order, init } = await req.json().catch(() => ({})) as { order?: string; init?: boolean };
    if (init === true) await keys();
    if (typeof order === "string" && /^[0-9a-f-]{36}$/.test(order)) {
      const to = await rest("rpc/push_claim", { method: "POST", body: JSON.stringify({ p_order: order }) }) as string[];
      if (to.length) {
        const k = await keys(), key = await crypto.subtle.importKey("jwk", k.private_jwk, EC, false, ["sign"]);
        await Promise.allSettled(to.map((e) => send(e, k, key)));
      }
    }
  } catch (e) { console.error("order-push", (e as Error).message); }
  return new Response("ok");
});
