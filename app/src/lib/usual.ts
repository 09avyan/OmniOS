import { useEffect, useState } from 'react'
import { pub } from './supabase'
import { getJson, put, readMine, type Item } from './cust'

// What this customer usually buys at one shop. The server works it out from the orders whose links are on this phone (migration 0064):
// only orders the shop said yes to, only things really given. The last answer stays on the phone, so the page opens at once and works on a bad network.
export type UsualRow = { item_id: string; times: number; last_at: string; qty: number; paid: number; name: string; name_hi: string | null; catalog_id: string | null; unit: string }
export type Usual = { orders: number; last_at: string | null; items: UsualRow[] }
/** one line of the page. `item` is missing when the shop does not sell it here any more */
export type Row = UsualRow & { item?: Item; state: 'have' | 'out' | 'gone'; /** what it cost last time, only if that changed */ was?: number; /** ticked to begin with */ usual: boolean }

/** Ticked to begin with: what is there now and was in at least half of the orders. After one or two orders that is everything. */
export const usualRows = (u: Usual, byId: Map<string, Item>): Row[] => u.items.map((r): Row => {
  const item = byId.get(r.item_id), state = !item ? 'gone' : item.in_stock ? 'have' : 'out'
  return { ...r, qty: Number(r.qty), item, state, was: item && Number(item.price) !== Number(r.paid) ? Number(r.paid) : undefined, usual: state === 'have' && r.times * 2 >= u.orders }
}).sort((a, b) => +(b.state === 'have') - +(a.state === 'have'))
export const sumOf = (l: { qty: number; item?: Item }[]) => l.reduce((a, x) => a + x.qty * Number(x.item?.price ?? 0), 0)

const key = (slug: string) => 'omni-usual-' + slug
const asked = new Map<string, Promise<Usual | null>>()
/** undefined while the first answer is awaited */
export function useUsual(slug: string): Usual | undefined {
  const [u, setU] = useState<Usual | undefined>(() => getJson<Usual | null>(key(slug), null) ?? undefined)
  useEffect(() => {
    let live = true
    const tokens = readMine().filter((m) => m.s === slug).map((m) => m.t), k = slug + tokens.join()
    if (!tokens.length) { setU({ orders: 0, last_at: null, items: [] }); return }
    if (!asked.has(k)) { asked.set(k, Promise.resolve(pub.rpc('my_usual', { p_slug: slug, p_tokens: tokens })).then(({ data, error }) => (error ? null : (data as Usual | null)), () => null)); setTimeout(() => asked.delete(k), 60_000) }
    void asked.get(k)!.then((v) => { if (v) put(key(slug), JSON.stringify(v)); if (live) setU((old) => v ?? old ?? { orders: 0, last_at: null, items: [] }) })
    return () => { live = false }
  }, [slug])
  return u
}
