import { PostgrestClient } from '@supabase/postgrest-js'
import { SUPABASE_KEY, SUPABASE_URL } from './config'
import { markDirty } from './swr'

// A small Supabase client: only what the owner app uses (database queries, server functions, the login session, logo upload).
// The full supabase-js was ~60 kB gzipped of start-up code on every phone; this is the database query part plus a few fetches.
// The saved login keeps supabase-js's format and key ('omni-session'), so phones stay logged in across the switch.

export type User = { id: string; aud?: string; role?: string; email?: string; phone?: string; app_metadata?: Record<string, unknown>; user_metadata?: Record<string, unknown> }
export type Session = { access_token: string; refresh_token: string; token_type: string; expires_in: number; expires_at: number; user: User }
type AuthEvent = 'SIGNED_IN' | 'SIGNED_OUT' | 'TOKEN_REFRESHED'
type Listener = (event: AuthEvent, session: Session | null) => void

// Read-only server functions. Any other write (save bill, payment, stock, insert/update/delete) marks screen
// caches stale so the next open fetches fresh numbers; reads never do, so screens can skip repeat fetches.
const READS = /\/rpc\/(codes_all|code_guess|home_data|rider_home|delivery_state|staff_list|shop_bootstrap|shop_pulse|today_summary|day_summary|briefing|day_series|ask_low_stock|device_ping|shop_gone|push_[a-z]+|recent_login_alerts|order_status|store_public|public_bill|customer_khata|ask_[a-z_]+|page_error)(\?|$)/
const urlOf = (input: RequestInfo | URL) => (typeof input === 'string' ? input : input instanceof URL ? input.href : input.url)

const KEY = 'omni-session'
let session: Session | null = (() => { try { const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Session | null; return s?.access_token && s.refresh_token ? s : null } catch { return null } })()
const listeners = new Set<Listener>()
let timer: ReturnType<typeof setTimeout> | undefined
let refreshing: Promise<Session | null> | null = null

function save(s: Session | null, event: AuthEvent) {
  session = s
  try { if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY) } catch { /* storage blocked */ }
  schedule()
  listeners.forEach((f) => { try { f(event, s) } catch { /* a listener's bug must not stop the others */ } })
}
/** The user from the token itself: no extra round trip to the auth server after login (supabase-js asked /auth/v1/user). */
function userOf(token: string): User | null {
  try {
    const c = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))) as Record<string, unknown>
    return typeof c.sub === 'string' ? { id: c.sub, aud: c.aud as string, role: c.role as string, email: c.email as string, phone: c.phone as string, app_metadata: c.app_metadata as Record<string, unknown>, user_metadata: c.user_metadata as Record<string, unknown> } : null
  } catch { return null }
}
const expOf = (token: string) => { try { return Number(JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).exp) || 0 } catch { return 0 } }

/** New tokens from the refresh token. A server "no" logs out; no internet keeps the session (offline work goes on). */
function refresh(): Promise<Session | null> {
  const s = session
  if (!s) return Promise.resolve(null)
  return (refreshing ??= fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
    method: 'POST', headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json', 'X-Supabase-Api-Version': '2024-01-01' }, body: JSON.stringify({ refresh_token: s.refresh_token }),
  }).then(async (r) => {
    if (session?.refresh_token !== s.refresh_token) return session // another tab already refreshed
    if (r.ok) {
      const n = (await r.json()) as Session
      if (!n.expires_at) n.expires_at = Math.round(Date.now() / 1000) + (n.expires_in || 3600)
      save(n, 'TOKEN_REFRESHED'); return n
    }
    if (r.status >= 400 && r.status < 500) { save(null, 'SIGNED_OUT'); return null } // refresh token gone (logged out elsewhere, PIN reset)
    schedule(30_000); return s // server trouble: keep going, try again soon
  }, () => { schedule(30_000); return s }).finally(() => { refreshing = null }))
}
function schedule(ms?: number) {
  clearTimeout(timer)
  if (!session) return
  timer = setTimeout(() => { void refresh() }, ms ?? Math.max(5_000, session.expires_at * 1000 - Date.now() - 120_000))
}
const nearExpiry = (s: Session) => s.expires_at * 1000 - Date.now() < 60_000
async function current(): Promise<Session | null> {
  if (session && nearExpiry(session)) return refresh()
  return session
}
if (typeof window !== 'undefined') {
  schedule()
  // a phone asleep misses timers: check on wake
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && session && nearExpiry(session)) void refresh() })
  // another tab logged in, refreshed or logged out
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return
    let s: Session | null = null
    try { s = JSON.parse(e.newValue ?? 'null') } catch { /* ignore */ }
    session = s; schedule(); listeners.forEach((f) => f(s ? 'TOKEN_REFRESHED' : 'SIGNED_OUT', s))
  })
}

/** Every database and function call: the owner's token (fresh) and the project key; writes mark screen caches stale. */
const authed: typeof fetch = async (input, init) => {
  const h = new Headers(init?.headers)
  const s = await current()
  h.set('apikey', SUPABASE_KEY)
  if (!h.has('Authorization')) h.set('Authorization', `Bearer ${s?.access_token ?? SUPABASE_KEY}`)
  const m = (init?.method ?? 'GET').toUpperCase(), url = urlOf(input)
  if (m !== 'GET' && m !== 'HEAD' && url.includes('/rest/v1/') && !READS.test(url) && !url.includes('/usage_events')) markDirty()
  const r = await fetch(input, { ...init, headers: h })
  // the server no longer knows this login's shop (deleted, paused, or this phone was removed): lib/store finds out which
  if (r.status === 403 && s && (await r.clone().text()).includes('no_store')) window.dispatchEvent(new Event('omni-no-store'))
  return r
}

const db = new PostgrestClient(`${SUPABASE_URL}/rest/v1`, { fetch: authed })

type FnResult<T> = { data: T | null; error: null | (Error & { context?: Response }) }
async function invoke<T = any>(name: string, opts: { body?: unknown } = {}): Promise<FnResult<T>> { // eslint-disable-line @typescript-eslint/no-explicit-any
  try {
    const b = opts.body, headers: Record<string, string> = {}
    let body: BodyInit | undefined
    if (b instanceof FormData || b instanceof Blob) body = b
    else if (typeof b === 'string') { headers['Content-Type'] = 'text/plain'; body = b }
    else if (b !== undefined) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(b) }
    const r = await authed(`${SUPABASE_URL}/functions/v1/${name}`, { method: 'POST', headers, body })
    if (!r.ok || r.headers.get('x-relay-error') === 'true') return { data: null, error: Object.assign(new Error(`Edge Function returned a non-2xx status code`), { name: 'FunctionsHttpError', context: r }) }
    const type = (r.headers.get('Content-Type') ?? 'text/plain').split(';')[0].trim().toLowerCase()
    return { data: (type === 'application/json' ? await r.json() : await r.text()) as T, error: null }
  } catch (e) {
    return { data: null, error: Object.assign(e instanceof Error ? e : new Error(String(e)), { name: 'FunctionsFetchError' }) }
  }
}

type StorageResult = { data: { path: string } | null; error: Error | null }
const bucket = (name: string) => ({
  async upload(path: string, file: Blob, o: { upsert?: boolean; contentType?: string; cacheControl?: string } = {}): Promise<StorageResult> {
    try {
      const r = await authed(`${SUPABASE_URL}/storage/v1/object/${name}/${path}`, { method: 'POST', body: file, headers: { 'Content-Type': o.contentType ?? file.type, 'cache-control': `max-age=${o.cacheControl ?? '3600'}`, 'x-upsert': String(!!o.upsert) } })
      return r.ok ? { data: { path }, error: null } : { data: null, error: new Error(`upload ${r.status}`) }
    } catch (e) { return { data: null, error: e as Error } }
  },
  async remove(paths: string[]): Promise<{ error: Error | null }> {
    try {
      const r = await authed(`${SUPABASE_URL}/storage/v1/object/${name}`, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prefixes: paths }) })
      return { error: r.ok ? null : new Error(`remove ${r.status}`) }
    } catch (e) { return { error: e as Error } }
  },
})

export const supabase = {
  from: (table: string) => db.from(table),
  rpc: (fn: string, args?: Record<string, unknown>) => db.rpc(fn, args),
  functions: { invoke },
  storage: { from: bucket },
  auth: {
    async getSession() { return { data: { session: await current() }, error: null } },
    async setSession(t: { access_token: string; refresh_token: string }) {
      const user = userOf(t.access_token), exp = expOf(t.access_token)
      if (!user || !exp) return { data: { session: null }, error: new Error('bad token') }
      const s: Session = { access_token: t.access_token, refresh_token: t.refresh_token, token_type: 'bearer', expires_at: exp, expires_in: exp - Math.round(Date.now() / 1000), user }
      save(s, 'SIGNED_IN')
      return { data: { session: s }, error: null }
    },
    /** Ends this phone's session on the server too. 'local' (default) keeps the shop's other phone signed in
     *  (all phones of a shop share one login); 'global' signs out every phone. */
    async signOut(o: { scope?: 'global' | 'local' } = {}) {
      const s = session
      save(null, 'SIGNED_OUT')
      if (s) fetch(`${SUPABASE_URL}/auth/v1/logout?scope=${o.scope ?? 'local'}`, { method: 'POST', headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${s.access_token}` } }).catch(() => {})
      return { error: null }
    },
    onAuthStateChange(f: Listener) {
      listeners.add(f)
      return { data: { subscription: { unsubscribe: () => { listeners.delete(f) } } } }
    },
  },
}

/** For the public customer pages (bill, khata, shop page): the project key only, never the owner's login. */
export const pub = new PostgrestClient(`${SUPABASE_URL}/rest/v1`, { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` } })
