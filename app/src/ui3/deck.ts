// The dashboard's own settings, kept on this phone: which four jobs sit under the thumb, and the day's sales target.
const get = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }
const set = (k: string, v: string | null) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v) } catch { /* private mode */ } }

export const DECK = ['/bolo?manual=1', '/udhaar?pay=1', '/udhaar', '/maal']
/** Four different jobs, always: anything broken or old in the saved list is replaced from the usual four. */
export function deckFrom(raw: string | null): string[] {
  let v: unknown = null
  try { v = JSON.parse(raw ?? 'null') } catch { /* damaged */ }
  const mine = Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.startsWith('/')) : []
  return [...new Set([...mine, ...DECK])].slice(0, 4)
}
export const readDeck = () => deckFrom(get('omni-deck'))
export const saveDeck = (d: string[]) => set('omni-deck', JSON.stringify(d))
/** Put a job on a button. If it already sits on another one, the two swap. */
export function place(deck: string[], slot: number, to: string): string[] {
  const from = deck.indexOf(to)
  return deck.map((x, i) => (i === slot ? to : i === from ? deck[slot] : x))
}

/** Daily sales target in rupees, per shop. */
export const readTarget = (store: string) => { const n = Number(get('omni-target:' + store)); return n > 0 ? n : null }
export const saveTarget = (store: string, n: number | null) => set('omni-target:' + store, n ? String(n) : null)

/** Today's sales against a mark. It is the owner's target or, before one is set, the best of the last days, and always sits at 80% so there is room to beat it. */
export function progress(sales: number, target: number | null, before: number[]): { fill: number; mark: number | null } {
  const best = Math.max(0, ...before), mark = target ?? (best > 0 ? best : null)
  return { fill: mark ? Math.min(1, Math.max(0, sales) / (mark / 0.8)) : 0, mark }
}
