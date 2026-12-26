import type { Shop } from '../admin/core'
import { day, many, when } from './parts'
import { healthOf } from './health'

/** One line of "To do": who, what is wrong, and the WhatsApp message to open with. `go` = where a tap leads. */
export type Job = { key: string; about: string; who: string; what: string; phone?: string | null; say?: string; go: string; w: number }
type Due = { store_id: string; name: string; phone: string | null; plan: string; ends_on: string; price: number; grace_until?: string }
export type Feed = {
  shops: Shop[]
  due: Due[]; grace: Due[]
  asked: { id: string; name: string; phone: string | null; plan: string; at: string }[]
  waiting: { sid: string; shop: string; at: string }[]
  bags: { code: string; name: string; phone: string | null; at: string }[]
  visits: { id: string; store_id: string | null; shop_name: string; phone: string | null; next_step: string | null; next_on: string | null }[]
  bagAsks: { id: string; store_id: string; qty: number; at: string }[]
}
const rs = (p: number) => '₹' + Math.round(p / 100).toLocaleString('en-IN')

/** Everything that needs the owner of the business today, most urgent first. A shop is chased once: for money before for not using the app. */
export function todo(f: Feed, now = Date.now()): Job[] {
  const out: Job[] = [], by = new Map(f.shops.map((s) => [s.id, s])), hi = (n: string) => `Namaste ${n} ji, Digi Udyog se.`
  const wait = new Map<string, { shop: string; n: number; at: string }>()
  for (const r of f.waiting) { const w = wait.get(r.sid); if (w) { w.n++; if (r.at < w.at) w.at = r.at } else wait.set(r.sid, { shop: r.shop, n: 1, at: r.at }) }
  for (const [id, w] of wait) out.push({ key: 'o' + id, about: 'Customer waiting', who: w.shop, what: `${many(w.n, 'online order')} not answered, the oldest from ${when(w.at, now)}`, phone: by.get(id)?.phone, say: `${hi(w.shop)} Aapke app par online order aaya hai, customer jawab ka intezaar kar raha hai.`, go: 'orders/customers', w: 0 })
  for (const s of f.shops) {
    const g = f.grace.find((d) => d.store_id === s.id), d = f.due.find((x) => x.store_id === s.id), a = f.asked.find((x) => x.id === s.id), h = healthOf(s, now)
    const add = (about: string, what: string, w: number, say: string, tab = '') => out.push({ key: 's' + s.id, about, who: s.name, what, phone: s.phone ?? g?.phone ?? d?.phone ?? a?.phone, say: `${hi(s.name)} ${say}`, go: `shop/${s.id}${tab}`, w })
    if (g) add('Payment late', `${rs(g.price)}, plan ended ${day(g.ends_on)}${g.grace_until ? `, stops ${day(g.grace_until)}` : ''}`, 1, 'Aapka plan khatam ho gaya hai. Aage chalu rakhne ke liye batayein.', '/plan')
    else if (a) add('Wants a plan', `Asked for ${a.plan} on ${day(a.at)}`, 2, 'Aapne plan maanga tha, usi ke baare mein baat karni thi.', '/plan')
    else if (d) add('Payment due', `${rs(d.price)}, plan ends ${day(d.ends_on)}`, 4, `Aapka plan ${day(d.ends_on)} ko khatam ho raha hai.`, '/plan')
    else if (h === 'quiet') add('Stopped using', `Last used ${when(s.last_active, now)}`, 5, 'Kuch din se app par bill nahi bana. Koi dikkat ho to batayein.')
    else if (h === 'never') add('Never started', `Added ${day(s.created_at)}`, 6, 'App shuru karne mein madad chahiye to batayein.')
    else if (h === 'slow') add('Slowing down', `Last used ${when(s.last_active, now)}`, 7, 'Sab theek chal raha hai? Koi madad chahiye to batayein.')
  }
  f.bags.forEach((b, i) => out.push({ key: 'b' + i, about: 'Bags to send', who: b.name, what: `Ordered ${when(b.at, now)}`, phone: b.phone, go: 'orders/bags', w: 3 }))
  for (const b of f.bagAsks) out.push({ key: 'r' + b.id, about: 'Asked for bags', who: by.get(b.store_id)?.name ?? 'A shop', what: `${b.qty} bags, asked ${when(b.at, now)}`, phone: by.get(b.store_id)?.phone, go: 'orders/requests', w: 3 })
  for (const v of f.visits) out.push({ key: 'v' + v.id, about: 'You promised', who: v.shop_name, what: `${v.next_step}, by ${day(v.next_on)}`, phone: by.get(v.store_id ?? '')?.phone ?? v.phone, say: hi(v.shop_name), go: 'visits', w: 3 })
  return out.sort((a, b) => a.w - b.w)
}
