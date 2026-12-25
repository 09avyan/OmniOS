import { useEffect, useRef } from 'react'

// Stale-while-revalidate for screen data: show the last copy at once (kept on this phone), fetch quietly, swap in the fresh one.
// Keyed per shop so another shop's numbers never show. A failed fetch keeps the old copy on screen.
let scope = 'x'
/** Which shop's data is on this phone right now (set by the store provider). */
export const setCacheScope = (id: string) => { scope = id }
const mem = new Map<string, unknown>()
const k = (key: string) => 'omni-c:' + scope + ':' + key
export function readCache<T>(key: string): T | undefined {
  const mk = scope + ':' + key
  if (mem.has(mk)) return mem.get(mk) as T
  try { const v = localStorage.getItem(k(key)); if (v) { const x = JSON.parse(v) as T | null; if (x !== null) { mem.set(mk, x); return x } } } catch { /* ignore */ }
  return undefined
}
export function writeCache(key: string, v: unknown, max = 400_000) {
  mem.set(scope + ':' + key, v)
  try { const s = JSON.stringify(v); if (s.length < max) localStorage.setItem(k(key), s) } catch { /* storage full or blocked */ }
}
export function clearCache() { mem.clear(); fetchedAt.clear(); try { for (const key of Object.keys(localStorage)) if (key.startsWith('omni-c:')) localStorage.removeItem(key) } catch { /* ignore */ } }
/** Paint the cached copy now (if any), then run `fetcher`; the result is cached and handed to `set`. Rejects only if the fetch fails. */
export async function swr<T>(key: string, fetcher: () => Promise<T>, set: (v: T) => void): Promise<void> {
  const old = readCache<T>(key)
  if (old !== undefined) set(old)
  // Fetched in this session less than MAX_AGE ago and nothing was saved since: the copy on screen is current, skip the server.
  const at = fetchedAt.get(scope + ':' + key)
  if (old !== undefined && at !== undefined && at > dirtyAt && Date.now() - at < MAX_AGE) return
  const fresh = await fetcher()
  fetchedAt.set(scope + ':' + key, Date.now())
  if (fresh == null) return // an empty answer is not data: keep what is on screen
  writeCache(key, fresh); set(fresh)
}

const MAX_AGE = 60_000
const fetchedAt = new Map<string, number>()
let dirtyAt = 0
/** Something was saved (bill, payment, stock…): the next screen open fetches fresh data. */
export function markDirty() { dirtyAt = Date.now() }
/** Runs `load` again when another phone of the shop changed something, or when this phone's waiting entries went through. */
export function useSynced(load: () => unknown) {
  const now = useRef(load)
  now.current = load
  useEffect(() => { const f = () => { now.current() }; window.addEventListener('omni-synced', f); return () => window.removeEventListener('omni-synced', f) }, [])
}
