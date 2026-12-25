import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase, type Session } from './supabase'
import { deviceKey, deviceLabel } from './auth'
import { clearCache, setCacheScope } from './swr'
import { clearIfGone, rememberShop } from './gone'

export type Store = { id: string; code: string; name: string; upi_id: string | null; logo_path?: string | null; owner_name: string | null; language: 'hi' | 'hinglish' | 'en'; status: string; /** set when this phone belongs to a delivery person: their name. They get their own small app (screens/Rider.tsx) */ rider?: string }
type State = { session: Session | null; store: Store | null; ready: boolean; storeMissing: boolean; reload: () => void }
const Ctx = createContext<State>({ session: null, store: null, ready: false, storeMissing: false, reload: () => {} })

export function StoreProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  // Last known shop: Home can paint at once while the fresh copy loads (a paused / removed shop is still caught right after).
  const cached = (() => { try { return JSON.parse(localStorage.getItem('omni-store') ?? 'null') as Store | null } catch { return null } })()
  if (cached) setCacheScope(cached.id)
  const [store, setStore] = useState<Store | null>(cached)
  const [ready, setReady] = useState(false)
  const [storeMissing, setMissing] = useState(false)
  const [tick, setTick] = useState(0)
  // a token refresh gives a new session object every hour: only a different user means reload the shop
  const userId = session?.user.id

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); if (!data.session) setReady(true) })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => { setSession(s); if (!s) { setStore(null); setReady(true); clearCache(); try { localStorage.removeItem('omni-store') } catch { /* ignore */ } } })
    return () => sub.subscription.unsubscribe()
  }, [])

  // deleted, paused or removed while the app is open: the next question to the server (every 30 seconds at most) says "no_store"
  useEffect(() => {
    let last = 0
    const f = () => { if (Date.now() - last < 5000) return; last = Date.now(); void clearIfGone().then((gone) => { if (!gone) setTick((n) => n + 1) }) }
    window.addEventListener('omni-no-store', f)
    return () => window.removeEventListener('omni-no-store', f)
  }, [])
  useEffect(() => { if (store) rememberShop(store.id) }, [store])
  useEffect(() => { if (ready && !session) void clearIfGone() }, [ready, session]) // the login ended while the phone was closed

  useEffect(() => {
    if (!session) return
    let live = true
    // Just logged in: the login server already sent this shop's row, so paint Home now and skip asking again.
    let fresh: Store | null = null
    try { if (Date.now() - Number(sessionStorage.getItem('omni-store-at') ?? 0) < 60_000) fresh = JSON.parse(localStorage.getItem('omni-store') ?? 'null') } catch { /* ignore */ }
    try { sessionStorage.removeItem('omni-store-at') } catch { /* ignore */ }
    if (fresh && tick === 0) {
      setCacheScope(fresh.id); setStore(fresh); setMissing(false); setReady(true); due('store', 0)
      setTimeout(() => { if (!fresh!.rider && due('open', 30 * 60_000)) logUsage(fresh!.id, 'open') }, 3000)
      return () => { live = false }
    }
    if (store) setReady(true); else setReady(false)
    // the shop row on this phone is recent: no need to ask again (a paused shop is still noticed within 10 minutes)
    // a delivery person's phone may not read the shop at all; their own page says when the account is closed
    if (!store?.rider && (!store || tick > 0 || due('store', 10 * 60_000))) supabase.from('stores').select('id,code,name,owner_name,language,status,upi_id,logo_path').maybeSingle().then(async ({ data, error }) => {
      if (!live || error) return // no internet: keep the shop already on this phone (offline billing), ask again next time
      if (!data) {
        const { data: s } = await supabase.from('store_staff').select('store_id,name,can,active').maybeSingle(), st = s as { store_id: string; name: string; can: string[]; active: boolean } | null
        if (!live) return
        if (st?.active && st.can.includes('deliver')) data = { id: st.store_id, code: '', name: '', owner_name: null, language: 'hinglish', status: 'active', upi_id: null, logo_path: null, rider: st.name } as NonNullable<typeof data>
      }
      setStore(data as Store | null); setMissing(!data); setReady(true)
      if (data) setCacheScope(data.id)
      try { if (data) localStorage.setItem('omni-store', JSON.stringify(data)); else localStorage.removeItem('omni-store') } catch { /* ignore */ }
      if (data && !(data as Store).rider) setTimeout(() => { if (due('open', 30 * 60_000)) logUsage(data.id, 'open') }, 3000)   // bookkeeping waits: Home's own data goes first
    })
    // removed from "Phones logged in" (or PIN reset) → log this phone out
    const ping = setTimeout(() => {
      supabase.rpc('device_ping', { p_label: deviceLabel(), p_key: deviceKey() }).then(({ data, error }) => {
        if (live && !error && data === false) { try { sessionStorage.setItem('omni-removed', '1') } catch { /* ignore */ } supabase.auth.signOut({ scope: 'local' }) }
      })
    }, 2000)
    return () => { live = false; clearTimeout(ping) }
  }, [userId, tick])

  return <Ctx.Provider value={{ session, store, ready, storeMissing, reload: () => setTick((n) => n + 1) }}>{children}</Ctx.Provider>
}
export const useStore = () => useContext(Ctx)

/** True at most once per `ms` per name on this phone (bookkeeping calls don't need to run on every open). */
function due(name: string, ms: number) {
  try { const k = 'omni-due:' + name, last = Number(localStorage.getItem(k) ?? 0); if (Date.now() - last < ms) return false; localStorage.setItem(k, String(Date.now())); return true } catch { return true }
}

// Count real usage for the admin dashboard; never blocks the owner.
export function logUsage(storeId: string, kind: string, meta?: object) {
  supabase.from('usage_events').insert({ store_id: storeId, kind, meta: meta ?? null }).then(() => {})
}
