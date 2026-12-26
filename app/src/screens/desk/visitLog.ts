// The visit log's words and sums (migration 0066). Screens: Visits.tsx.
export const HOW = { visit: 'Visit', call: 'Phone call', whatsapp: 'WhatsApp' } as const
export const MOOD = { happy: 'Happy', ok: 'So-so', unhappy: 'Unhappy' } as const
export const PAY = { yes: 'Would pay', maybe: 'Might pay', no: 'Would not pay' } as const
export const KIND = { problem: 'Problem', wish: 'Wish', confused: 'Did not understand', refused: 'Why they said no', like: 'Likes it' } as const
export const WEIGHT = { 3: 'Cannot work without it', 2: 'Bothers them', 1: 'Would be nice' } as const
export const PART: Record<string, string> = { bill: 'Making a bill', voice: 'Voice', scan: 'Scanning', items: 'Items and prices', udhaar: 'Udhaar', stock: 'Stock', orders: 'Online orders', customer: 'Customer pages', bags: 'Carry bags', reports: 'Sales and reports', login: 'Login and phones', price: 'Plan and price', speed: 'Speed', words: 'Language and words', other: 'Something else' }
export const STATUS = { open: 'Not decided', planned: 'Will build', done: 'Done', no: 'Will not build' } as const

export type Topic = { id: string; title: string; status: keyof typeof STATUS; note: string | null }
export type Saying = { id: string; pos: number; kind: keyof typeof KIND; part: string; said: string; weight: 1 | 2 | 3; topic_id: string | null }
export type Visit = { id: string; store_id: string | null; shop_name: string; person: string | null; phone: string | null; area: string | null; visited_on: string; how: keyof typeof HOW; mood: keyof typeof MOOD | null; pay: keyof typeof PAY | null; uses_now: string | null; note: string | null; next_step: string | null; next_on: string | null; next_done: boolean; created_at: string; merchant_sayings: Saying[] }
export type Said = Saying & { v: Visit }

/** Today in Indore, as 2026-12-26. */
export const today = (now = Date.now()) => new Date(now + 5.5 * 36e5).toISOString().slice(0, 10)
/** One shop, however often it was visited. A shop that is not with us is known by its phone, else its name. */
export const shopKey = (v: Visit) => v.store_id ?? v.phone ?? v.shop_name.trim().toLowerCase()
export const shopsIn = (l: Visit[]) => new Set(l.map(shopKey)).size
/** Still to do, the earliest day first; without a day at the end. */
export const followUps = (l: Visit[]) => l.filter((v) => v.next_step && !v.next_done).sort((a, b) => (a.next_on ?? '9').localeCompare(b.next_on ?? '9'))

/** What to improve, most wanted first: by how many different shops said it, then by how many of them cannot work without it. */
export function rank(topics: Topic[], visits: Visit[]) {
  const all: Said[] = visits.flatMap((v) => v.merchant_sayings.map((s) => ({ ...s, v })))
  return {
    list: topics.map((t) => { const said = all.filter((s) => s.topic_id === t.id); return { t, said, shops: shopsIn(said.map((s) => s.v)), stuck: shopsIn(said.filter((s) => s.weight === 3).map((s) => s.v)) } })
      .filter((x) => x.said.length).sort((a, b) => b.shops - a.shops || b.stuck - a.stuck || a.t.title.localeCompare(b.t.title)),
    loose: all.filter((s) => !s.topic_id && s.kind !== 'like'),
    likes: all.filter((s) => s.kind === 'like'),
  }
}
