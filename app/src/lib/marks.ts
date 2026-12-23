// Small ticks the owner makes from Home and the lists: "reminder sent" for a customer, "ordered" for an item.
// shortcut: kept on this phone only; move to the database when two phones of one shop need to see each other's ticks.
export type Mark = 'remind' | 'ordered'
const KEY = 'omni-marks', DAY = 864e5
const KEEP: Record<Mark, number> = { remind: 90 * DAY, ordered: 4 * DAY } // an order that has not come in 4 days is shown again
type All = Record<Mark, Record<string, number>>
const read = (): All => { try { return { remind: {}, ordered: {}, ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<All>) } } catch { return { remind: {}, ordered: {} } } }

/** When it was marked (ms), or 0. */
export const markedAt = (k: Mark, id: string, now = Date.now()) => { const at = read()[k][id] ?? 0; return now - at < KEEP[k] ? at : 0 }
export function setMark(k: Mark, id: string, on = true, now = Date.now()) {
  const all = read()
  if (on) all[k][id] = now; else delete all[k][id]
  for (const m of Object.keys(KEEP) as Mark[]) all[m] = Object.fromEntries(Object.entries(all[m]).filter(([, at]) => now - at < KEEP[m]))
  try { localStorage.setItem(KEY, JSON.stringify(all)) } catch { /* private mode */ }
}
