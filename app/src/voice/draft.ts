import type { Parsed, ParsedItem, Rate } from './parse'
import { isCase, phonKey, type CaseWord } from './normalize'
import { dice, matchName, type Candidate } from './match'
import { nameHit } from '../lib/find'
import { kindChoices, kindOf, ownByName } from './kinds'
import { chooseFlavour, type FlavourChoice } from './flavour'
import { priceOf, findCustomer, type Shop, type ShopMatchable, type Customer } from '../lib/shop'

// What the Review card shows and edits. Built from what was heard; nothing is saved until ✓.
export type Line = {
  key: string
  said: string
  match: ShopMatchable | null
  candidates: ShopMatchable[]
  sure: boolean          // false -> yellow "Yahi wali?" until Haan/Doosri
  /** a general word ("chips"): the owner picks which one */ kind?: boolean
  qty: number | null
  price: number | null   // per unit
  priceSure: boolean     // false -> price box highlighted ("Daam sahi?")
  /** said as money ("50 rupaye ka dhaniya") and the shop has no price yet: the line is that amount (qty 1 x price) */ rupees?: number
  /** flavour engine: the variants of this product + the "Kaunsa?" one-tap choices (only if this shop sells a mix). Never blocks. */
  flavour?: FlavourChoice<ShopMatchable> | null
  /** said in sacks/cartons ("2 bori"): n of them; the quantity stays empty until we know what one holds */ cases?: { n: number; word: CaseWord; rate: Rate | null }
  /** the owner said this price: choosing another item or flavour for the line keeps it */ priceSaid?: boolean
  /** the owner chose / confirmed / edited this line: later speech never swaps its item */ locked?: boolean
}
export type Draft = {
  intent: Parsed['intent']
  heard: string
  customerName: string | null
  customer: Customer | null       // existing customer if we recognised the name
  customerSure: boolean           // false -> yellow "Yahi naam?"
  customerOthers: Customer[]
  newCustomer?: boolean            // owner said "Yeh nahi, naya …"
  tag?: string                     // pehchaan for a new same-name customer
  phone?: string                   // typed after payment; WhatsApp goes here
  disc?: number                    // discount in rupees
  orderId?: string                 // bill made from an online order
  lines: Line[]
  amount: number | null
  pay: 'cash' | 'upi' | 'udhaar' | null   // nothing pre-selected: owner must choose
}

let n = 0
const toMatchables = (c: Candidate[], shop: Shop) => c.map((x) => shop.byMatchId.get(x.id)).filter(Boolean) as ShopMatchable[]

/** Spoken unit vs the item's selling unit: "500 gram" of a kg item = 0.5. "₹50 ka dhaniya" = 50 / price. */
export function qtyFor(p: ParsedItem, m: ShopMatchable | null, price: number | null): number | null {
  if (p.rupees != null) return price ? Math.round((p.rupees / price) * 1000) / 1000 : null
  if (p.qty == null) return m ? 1 : null
  if (isCase(p.unit)) return null // sacks: see openCases
  const unit = m?.unit
  if (p.unit === 'g' && unit === 'kg') return p.qty / 1000
  if (p.unit === 'ml' && unit === 'l') return p.qty / 1000
  if (p.unit === 'kg' && unit === 'g') return p.qty * 1000
  return p.qty
}

/** "maggi 13 rupaye": a packet cannot be cut, so an amount that is not a whole number of packets is the price of one. */
const packetRate = (p: ParsedItem, m: ShopMatchable | null, price: number | null): ParsedItem =>
  p.rupees != null && !p.rate && m && !m.loose && price && p.rupees % price !== 0 ? { ...p, rupees: null, rate: { value: p.rupees, each: true } } : p

/** Tie-break by this shop's own history: the top guess is something the shop has sold before and the runner-up is not -> no question. */
/** The shop's own sales settle it: the guess is something it sells, and nothing else in the top 3 sells a third as often. */
export function soldBefore(match: ShopMatchable | null, cands: ShopMatchable[], shop: Pick<Shop, 'flavour' | 'top'>): boolean {
  if (!match) return false
  const fl = new Set(Object.values(shop.flavour).flat())
  const n = (m: ShopMatchable) => shop.top?.get(m.id) ?? (fl.has(m.id) ? 1 : 0)
  const fam = (m: ShopMatchable) => m.family ?? m.id
  const mine = n(match)
  return mine > 0 && cands.filter((c) => c.id !== match.id).slice(0, 2).every((c) => fam(c) === fam(match) || n(c) * 3 <= mine)
}

/**
 * The price per unit the owner said. "2 kilo cheeni 90 rupaye" can mean 90 a kilo or 90 for both: the shop's own price decides
 * (whichever is closer); with no price yet, less than one unit ("aadha kilo paneer 160 rupaye") is the line total, else the rate.
 */
export function saidPrice(rate: ParsedItem['rate'], qty: number | null, known: number | null): number | null {
  if (!rate) return null
  const q = qty ?? 1, total = rate.value / q
  if (rate.each || !(q > 0) || q === 1) return rate.value
  const off = (p: number) => Math.abs(Math.log(p / known!))
  return (known ? off(total) < off(rate.value) : q < 1) ? Math.round(total * 100) / 100 : rate.value
}

// What one sack/carton of an item holds, as this shop told us once.
// shortcut: kept on this phone only, move to the items table when shops use a second phone for stock
const CASES = 'omni-cases'
const readCases = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(CASES) ?? '{}') as Record<string, number> } catch { return {} } }
export const caseSize = (m: ShopMatchable | null, word: CaseWord): number | null => (m ? readCases()[`${m.id}:${word}`] ?? null : null)
export function rememberCase(m: ShopMatchable, word: CaseWord, size: number) { try { localStorage.setItem(CASES, JSON.stringify({ ...readCases(), [`${m.id}:${word}`]: size })) } catch { /* full: asked again next time */ } }

/** "2 bori", now that one bori is known to hold `size`: the real quantity, and the price of one kilo/piece from what was said for a bori or for all of it. */
export function openCases(l: Pick<Line, 'cases' | 'price' | 'priceSure'>, size: number): Partial<Line> {
  const { n: count, rate } = l.cases!, qty = Math.round(count * size * 1000) / 1000
  if (!rate) return { qty }
  const known = l.price, all = rate.value / qty, one = rate.value / size
  const off = (p: number) => Math.abs(Math.log(p / known!))
  const price = rate.each ? (rate.per ? one : rate.value) : known ? [all, one, rate.value].reduce((a, b) => (off(b) < off(a) ? b : a)) : all
  return { qty, price: +price.toFixed(6), priceSure: true, priceSaid: true } // not cut to paise: 10 bori at 1000 must come to 10000, not 9999
}

export function lineFrom(said0: ParsedItem, shop: Shop): Line {
  // "chips", "sabun": a kind of thing, not a product. See kinds.ts for the order of choices.
  const kind = kindOf(said0.said), own = kind ? ownByName(said0.said, shop) : null
  const ask = kind && !own ? kindChoices(kind, shop) : null
  if (ask && !ask.usual && ask.list.length > 1) return { key: 'l' + ++n, said: said0.said, match: null, candidates: ask.list, sure: false, kind: true, qty: said0.qty ?? 1, price: null, priceSure: false, flavour: null }
  const candidates = own ? [own] : ask?.usual ? [ask.usual, ...ask.list.filter((m) => m.id !== ask.usual!.id)] : ask?.list.length ? ask.list : toMatchables(said0.candidates, shop)
  // several flavours/sizes of one product: pick this shop's favourite (else the Universe default) without asking; "badlo" stays one tap away
  const flavour = candidates[0] ? chooseFlavour(candidates[0], said0.said, shop, shop.flavour) : null
  const match = flavour?.match ?? candidates[0] ?? null
  const { price, sure: priceSure } = match ? priceOf(match) : { price: null, sure: false }
  if (isCase(said0.unit)) {
    const u = match?.unit, h = said0.holds
    const size = h ? ((h.unit === 'g' && u === 'kg') || (h.unit === 'ml' && u === 'l') ? h.value / 1000 : h.value) : caseSize(match, said0.unit)
    const l: Line = { key: 'l' + ++n, said: said0.said, match, candidates, sure: (said0.sure || ((said0.candidates[0]?.score ?? 0) >= 0.8 && soldBefore(match, candidates, shop))) && !!match, qty: null, price, priceSure, flavour, cases: { n: said0.qty ?? 1, word: said0.unit, rate: said0.rate ?? null } }
    if (match && size && h) rememberCase(match, said0.unit, size)
    return size ? { ...l, ...openCases(l, size) } : l
  }
  const p = packetRate(said0, match, price)
  // "50 rupaye ka dhaniya": with a shop price the qty follows from it; without one the line IS the amount (1 x Rs 50)
  const amountLine = p.rupees != null && price == null
  const qty = amountLine ? 1 : qtyFor(p, match, price), said = saidPrice(p.rate, qty, price)
  return {
    key: 'l' + ++n, said: p.said, match, candidates, sure: (p.sure || !!own || !!ask?.usual || ((p.candidates[0]?.score ?? 0) >= 0.8 && soldBefore(match, candidates, shop))) && !!match,
    qty, price: said ?? (amountLine ? p.rupees : price), priceSure: said != null || amountLine ? true : priceSure, flavour,
    ...(amountLine ? { rupees: p.rupees! } : {}), ...(said != null ? { priceSaid: true } : {}),
  }
}

/** The owner picked another flavour/size for a line ("badlo" / "Kaunsa?"): new item, its own price, and no more questions. */
export function withVariant(l: Line, m: ShopMatchable): Partial<Line> {
  const { price, sure } = priceOf(m)
  const f = l.flavour
  return { match: m, sure: true, ...(l.priceSaid ? {} : { price, priceSure: sure }), flavour: f ? { ...f, match: m, ask: null, explicit: true, options: [m, ...f.options.filter((x) => x.id !== m.id)] } : f }
}

export function buildDraft(parsed: Parsed, shop: Shop): Draft {
  const found = parsed.customer ? findCustomer(parsed.customer, shop.customers) : { match: null, others: [] }
  return {
    intent: parsed.intent,
    heard: parsed.text,
    customerName: found.match?.name ?? parsed.customer,
    customer: found.match,
    customerSure: parsed.customerSure && !(parsed.customer && !found.match && found.others.length > 1),
    customerOthers: found.others,
    lines: parsed.items.map((p) => lineFrom(p, shop)),
    amount: parsed.amount,
    pay: parsed.pay ?? null,
  }
}

/** More words while reviewing a bill: the same item again changes its quantity and/or price ("cheeni ka rate 48"); a new item is added. */
export function mergeSaid(cur: Line[], items: ParsedItem[], shop: Shop): Line[] {
  const lines = [...cur]
  for (const p0 of items) {
    const nl = lineFrom(p0, shop)
    const i = lines.findIndex((l) => l.match && nl.match && (l.match.id === nl.match.id || ((p0.rate || nl.priceSaid) && l.match.family && l.match.family === nl.match.family)))
    if (i < 0) { if (nl.match || nl.qty != null) lines.push(nl); continue }
    if (nl.cases) { lines[i] = { ...lines[i], ...nl, key: lines[i].key, match: lines[i].match, sure: lines[i].sure }; continue }
    const p = packetRate(p0, lines[i].match, lines[i].price)
    const l = lines[i], qty = p.rupees != null ? qtyFor(p, l.match, l.price) ?? l.qty : p.qty == null ? l.qty : nl.qty ?? l.qty, price = saidPrice(p.rate, qty, l.price)
    lines[i] = { ...l, qty, ...(price != null ? { price, priceSure: true, priceSaid: true } : {}) }
  }
  return lines
}

/** Take the items just named off the bill ("parle g hatao"); the same lines back = nothing by that name on it. */
export function dropSaid(cur: Line[], items: ParsedItem[], shop: Shop): Line[] {
  let lines = cur
  for (const p of items) {
    const ids = new Set(toMatchables(p.candidates, shop).flatMap((m) => [m.id, m.family ?? m.id]))
    const hit = lines.findIndex((l) => l.match && (ids.has(l.match.id) || (!!l.match.family && ids.has(l.match.family))))
    if (hit >= 0) lines = lines.filter((_, i) => i !== hit)
  }
  return lines
}

/** Search for the "Doosri / kuch aur" picker: any catalogue or shop item by name. */
export function searchItems(q: string, shop: Shop, limit = 6): ShopMatchable[] {
  const kind = kindOf(q)
  if (kind) { const c = kindChoices(kind, shop).list; if (c.length) return c.slice(0, Math.max(limit, 8)) }
  const own = q.trim() ? shop.items.map((i) => shop.byMatchId.get(i.catalog_id ?? 'shop:' + i.id)).filter((m) => m && (nameHit(m.hinglish, q) || nameHit(m.hi, q))) as ShopMatchable[] : []
  // what the shop sells most comes first, so a letter or two is enough
  own.sort((a, b) => (shop.top?.get(b.id) ?? 0) - (shop.top?.get(a.id) ?? 0))
  return distinctItems([...own, ...toMatchables(matchName(q, shop.index, limit + 6), shop)]).slice(0, limit)
}

/** A bill line is a whole rupee (rounded half up; the database rounds the same way), so a bill always adds up exactly. */
export const lineTotal = (l: Line) => (l.qty != null && l.price != null ? Math.round(+(l.qty * l.price).toFixed(6)) : 0)
export const draftTotal = (d: Draft) => d.lines.reduce((s, l) => s + lineTotal(l), 0)
/** Amount to pay after a discount (whole rupees), never below zero. */
export const netOf = (total: number, discount: number) => Math.max(0, Math.round(total) - Math.round(discount))
/** Everything answered? (items first, money second — DESIGN.md rule 16) */
export const linesReady = (d: Draft) => d.lines.length > 0 && d.lines.every((l) => l.sure && l.match && l.qty != null && l.qty > 0 && l.price != null)

/** One bill/stock line as save_bill / add_stock want it. Carries the flavour/size (variant, variant_hi) and the product family it belongs to. */
export function billLinePayload(l: Line) {
  const m = l.match!
  return {
    item_id: m.shop?.id ?? null, catalog_id: /^(shop|new):/.test(m.id) ? null : m.id,
    name: m.shop?.name ?? m.hinglish, name_hi: m.shop?.name_hi ?? m.hi,
    unit: m.shop?.unit ?? m.unit, loose: m.loose, said: l.said, qty: l.qty, price: l.price,
    variant: m.variant ?? null, variant_hi: m.variantHi ?? null, family: m.family ?? null,
  }
}

const SIZE = /\b\d+([.,]\d+)?\s*(kg|g|gm|gram|l|ltr|litre|liter|ml|pc|pcs|rs|rupaye)\b|₹\s*\d+/gi
/** The words that name a product, however they are spelled; the size is kept apart. */
const nameKey = (m: ShopMatchable) => m.hinglish.toLowerCase().replace(SIZE, ' ').split(/[^\p{L}\p{M}]+/u).filter(Boolean).map(phonKey).sort().join(' ')
const sizeKey = (m: ShopMatchable) => (m.hinglish.toLowerCase().match(SIZE) ?? []).join(' ').replace(/\s+/g, '')
/** Choices that really differ. The same thing listed twice (the shop's own row and the big list's) becomes one, the shop's.
 *  `strict` is for the one-tap question "Yahi wali?": two sizes or flavours of one product, or two near-equal names, are one choice too. */
export function distinctItems(list: ShopMatchable[], strict = false): ShopMatchable[] {
  const out: ShopMatchable[] = []
  for (const m of list) {
    const k = nameKey(m), at = out.findIndex((o) => {
      const ok = nameKey(o)
      if (o.id === m.id || (ok === k && sizeKey(o) === sizeKey(m))) return true
      return strict && ((!!m.family && o.family === m.family) || ok === k || dice(ok, k) >= 0.85)
    })
    if (at < 0) out.push(m)
    else if (m.shop && !out[at].shop && !strict) out[at] = m
  }
  return out
}

/** An item the owner typed that no list has. The server adds it to the shop with the bill (matched by name, so never twice). */
export function customItem(name: string, unit: string, shop: Shop): ShopMatchable {
  const nm = name.trim().replace(/\s+/g, ' ').slice(0, 60), same = shop.items.find((i) => i.name.toLowerCase() === nm.toLowerCase())
  const known = same && shop.byMatchId.get(same.catalog_id ?? 'shop:' + same.id)
  if (known) return known
  const m: ShopMatchable = { id: 'new:' + nm.toLowerCase(), hinglish: nm, hi: nm, en: nm, brand: null, unit, loose: unit !== 'pc', aliases: [nm.toLowerCase()] }
  shop.byMatchId.set(m.id, m)
  return m
}

// ---------- the bill in progress, kept on this phone ----------
type KeptLine = Omit<Line, 'match' | 'candidates' | 'flavour'> & { id: string | null; more: string[]; own?: { name: string; unit: string } }
export type Kept = { at: number; key: string; draft: Omit<Draft, 'lines' | 'customer' | 'customerOthers'> & { cust: string | null }; lines: KeptLine[]; total: number }
export type Slot = 'bill' | 'stock'
const KEEP_MS = 12 * 3600e3, slotKey = (s: Slot) => 'omni-draft-' + s
/** Leaving the bill for another screen, or a phone that closes the app, must not lose what was said. An online order's bill opens from the order again. */
export function keepDraft(slot: Slot, d: Draft | null, key: string, now = Date.now()) {
  try {
    if (!d || !d.lines.length || d.orderId) { localStorage.removeItem(slotKey(slot)); return }
    const { lines, customer, customerOthers: _others, ...rest } = d
    void _others
    const kept: Kept = { at: now, key, total: draftTotal(d), draft: { ...rest, cust: customer?.id ?? null }, lines: lines.map(({ match, candidates, ...full }) => ({ ...full, flavour: undefined, id: match?.id ?? null, more: candidates.map((c) => c.id), ...(match?.id.startsWith('new:') ? { own: { name: match.hinglish, unit: match.unit } } : {}) })) }
    localStorage.setItem(slotKey(slot), JSON.stringify(kept))
  } catch { /* private mode or full */ }
}
export function keptDraft(slot: Slot, now = Date.now()): Kept | null {
  try { const k = JSON.parse(localStorage.getItem(slotKey(slot)) ?? 'null') as Kept | null; return k?.lines?.length && now - k.at < KEEP_MS ? k : null } catch { return null }
}
export function openKept(k: Kept, shop: Shop): Draft {
  const { cust, ...d } = k.draft, customer = shop.customers.find((c) => c.id === cust) ?? null
  const lines = k.lines.map(({ id, more, own, ...l }): Line => {
    const match = own ? customItem(own.name, own.unit, shop) : id ? shop.byMatchId.get(id) ?? null : null
    const candidates = more.map((x) => shop.byMatchId.get(x)).filter(Boolean) as ShopMatchable[]
    return { ...l, match, candidates, sure: l.sure && !!match, flavour: match ? chooseFlavour(match, l.said, shop, shop.flavour) : null }
  })
  return { ...d, lines, customer, customerSure: d.customerSure && (!cust || !!customer), customerOthers: [] }
}
