import { supabase } from './supabase'
import { CATALOG } from '../voice/catalog'
import { buildIndex, dice, extendIndex, type Matchable, type MatchIndex } from '../voice/match'
import { fold } from '../voice/normalize'
import { lazyUniverse, loadUniverse, universeFinder } from './universe'
import { packOf } from '../ui2/packs'
import { loadHistory, mergeHistory, seedFromCounts, type FlavourHistory } from '../voice/flavour'
import { readCache, writeCache } from './swr'
import { isOffline, pendingEffects } from './offlineQueue'

export type ShopItem = { id: string; catalog_id: string | null; name: string; name_hi: string | null; unit: string; loose: boolean; price: number | null; learned_price: number | null; stock: number; stock_known: boolean; hidden_online: boolean }
/** Running low or out: the one rule for the Maal screen, its filter and every count of it. */
export const isLow = (i: Pick<ShopItem, 'stock_known' | 'stock' | 'loose'>) => i.stock_known && i.stock <= (i.loose ? 1 : 3)
export type Customer = { id: string; name: string; tag: string | null; phone: string | null; balance: number; /** owes since (first udhaar after the khata was last clear) */ since?: string | null }
/** 'Sharma ji · gali 4' — tag tells same-name customers apart */
export const custLabel = (c: { name: string; tag?: string | null }) => c.tag ? `${c.name}, ${c.tag}` : c.name

// One matchable per thing the shop can sell: catalogue items merged with the shop's own items + learned names.
export type ShopMatchable = Matchable & { shop?: ShopItem; lastPrice?: number }
export type Shop = { items: ShopItem[]; customers: Customer[]; index: MatchIndex; byMatchId: Map<string, ShopMatchable>
  /** what this shop sold per product family (flavour engine); `shopKey` names it on this phone */ flavour: FlavourHistory; shopKey: string; /** matchable id -> bills it was on in the last 90 days (top 40) */ top: Map<string, number>; /** Reading it brings in the big item list (screens that match names do; others never pay for it). Resolves when any of its items can be found. */ readonly uniReady: Promise<void> }

let cache: Shop | null = null
let loading: Promise<Shop> | null = null

let stale = false
/** the shop's own rows and last prices, for big-list items that join the index later */
let own: { byCatalog: Map<string, ShopItem>; last: Map<string, number> } = { byCatalog: new Map(), last: new Map() }
let wantOwn: (() => void) | undefined
let refreshing: Promise<void> | null = null
/** Something changed (a bill, stock, a price): the next loadShop() refreshes the shop's own data. The Universe index is NOT rebuilt. */
export function invalidateShop() { stale = true }

type Boot = { items: ShopItem[]; aliases: Map<string, string[]>; last: Map<string, number>; customers: Customer[]; flavourRows: { family: string; match_id: string; n: number }[]; shopKey: string; top: Map<string, number> }
type BootRaw = { items: ShopItem[]; aliases: { alias: string; item_id: string }[]; customers: Customer[]; last_prices: { item_id: string; price: number }[]; flavour: { family: string; match_id: string; n: number }[]; top?: { item_id: string; n: number }[] }
/** When the shop copy on this phone was fetched (ms), or null. Billing offline runs on that copy. */
export const bootAt = () => readCache<{ at: number }>('shop:boot')?.at ?? null
/** One request for all of the shop's own data (database function shop_bootstrap, migration 0023). No internet: the last copy
 *  kept on this phone, so billing works after a restart offline. Waiting offline bills/payments are applied on top. */
async function fetchBoot(): Promise<Boot> {
  const [r, ses] = await Promise.all([supabase.rpc('shop_bootstrap'), supabase.auth.getSession()])
  let d = r.data as BootRaw | null
  if (r.error || !d) {
    const kept = readCache<{ at: number; d: BootRaw }>('shop:boot')
    if (!kept || !isOffline(r.error)) throw r.error ?? new Error('shop_bootstrap')
    d = kept.d
  } else writeCache('shop:boot', { at: Date.now(), d }, 1_500_000) // ~300 B an item: room for ~4,500 items offline
  const fx = pendingEffects()
  const items = (d.items ?? []).map((x) => ({ ...x, price: num(x.price), learned_price: num(x.learned_price), stock: Number(x.stock) + (fx.stock.get(x.id) ?? 0) })) as ShopItem[]
  const aliases = new Map<string, string[]>()
  for (const a of d.aliases ?? []) aliases.set(a.item_id, [...(aliases.get(a.item_id) ?? []), a.alias])
  const last = new Map<string, number>()
  for (const x of d.last_prices ?? []) last.set(x.item_id, Number(x.price))
  // shop item -> the id it is matched by (its catalogue id, else its own 'shop:' id)
  const mid = new Map(items.map((i) => [i.id, i.catalog_id ?? 'shop:' + i.id]))
  const top = new Map<string, number>()
  for (const x of d.top ?? []) { const m = mid.get(x.item_id); if (m) top.set(m, Number(x.n)) }
  return { top, items, aliases, last, customers: [...fx.added, ...(d.customers ?? []).map((c) => ({ ...c, balance: Number(c.balance) + (fx.balance.get(c.id) ?? 0) }))], flavourRows: d.flavour ?? [], shopKey: ses.data.session?.user.id ?? 'local' }
}

/** Re-point every matchable at the freshest shop row / last price. Cheap: no re-indexing. */
function attach(m: ShopMatchable, byCatalog: Map<string, ShopItem>, last: Map<string, number>) {
  const shop = byCatalog.get(m.id) ?? m.aka?.map((a) => byCatalog.get(a)).find(Boolean)
  m.shop = shop; m.lastPrice = shop ? last.get(shop.id) : undefined
}

async function refresh() {
  const c = cache!
  const b = await fetchBoot()
  const byCatalog = new Map(b.items.filter((i) => i.catalog_id).map((i) => [i.catalog_id!, i]))
  const byShopId = new Map(b.items.map((i) => [i.id, i]))
  const fresh: ShopMatchable[] = []
  own = { byCatalog, last: b.last }
  for (const m of c.byMatchId.values()) {
    if (m.id.startsWith('shop:')) { const row = byShopId.get(m.id.slice(5)); if (row) { m.shop = row; m.lastPrice = b.last.get(row.id) } } else attach(m, byCatalog, b.last)
  }
  for (const s of b.items.filter((i) => !i.catalog_id)) {
    if (c.byMatchId.has('shop:' + s.id)) continue
    fresh.push({ id: 'shop:' + s.id, hinglish: s.name, hi: s.name_hi ?? s.name, en: s.name, brand: null, unit: s.unit, loose: s.loose, aliases: b.aliases.get(s.id) ?? [s.name.toLowerCase()], shop: s, lastPrice: b.last.get(s.id) })
  }
  if (fresh.length) { extendIndex(c.index, fresh); for (const m of fresh) c.byMatchId.set(m.id, m) }
  c.items = b.items; c.customers = b.customers; c.top = b.top
  wantOwn?.()
  c.flavour = mergeHistory(loadHistory(b.shopKey), seedFromCounts(b.flavourRows))
  stale = false
}

/** The last list, at once and without the internet; null before the first load. */
export const shopNow = () => cache
export async function loadShop(): Promise<Shop> {
  if (cache && !stale) return cache
  if (cache) { refreshing ??= refresh().catch(() => { /* keep the last good copy; try again next time */ }).finally(() => { refreshing = null }); await refreshing; return cache }
  loading ??= (async () => {
    const { items, aliases, last, customers, flavourRows, shopKey, top } = await fetchBoot()
    const byCatalog = new Map(items.filter((i) => i.catalog_id).map((i) => [i.catalog_id!, i]))
    const list: ShopMatchable[] = CATALOG.map((c) => {
      const shop = byCatalog.get(c.id)
      return { ...c, aliases: [...c.aliases, ...(shop ? aliases.get(shop.id) ?? [] : [])], shop, lastPrice: shop ? last.get(shop.id) : undefined }
    })
    for (const s of items.filter((i) => !i.catalog_id)) {
      list.push({ id: 'shop:' + s.id, hinglish: s.name, hi: s.name_hi ?? s.name, en: s.name, brand: null, unit: s.unit, loose: s.loose, aliases: aliases.get(s.id) ?? [s.name.toLowerCase()], shop: s, lastPrice: last.get(s.id) })
    }
    const flavour = mergeHistory(loadHistory(shopKey), seedFromCounts(flavourRows))
    const index = buildIndex(list), byMatchId = new ShopMap(list.map((m) => [m.id, m]))
    own = { byCatalog, last }
    // The shop opens on the catalogue + own items. The big list (25,000 items) is only brought in when a screen reads `uniReady`,
    // and even then only the common items (those with a pack photo) are indexed; the rest join when a name asks for them.
    const known = new Set(list.flatMap((m) => [m.hinglish, m.en, m.hi, ...m.aliases].map((a) => fold(a.toLowerCase().trim()))))
    const bringIn = async () => {
      const d = await loadUniverse()
      const uni = lazyUniverse(d, await universeFinder(d), index, byMatchId,
        (u) => ![u.hinglish, u.en, u.hi].some((a) => known.has(fold(a.toLowerCase().trim()))),
        // a variant that replaced an old stand-alone item (Maggi 280g, Tata Salt 500g) keeps that item's stock row and price
        (u) => { const m: ShopMatchable = { ...u }; attach(m, own.byCatalog, own.last); return m })
      byMatchId.miss = (id) => { uni.addRows(uni.rowsOf([id])) }
      wantOwn = () => { uni.addRows(uni.rowsOf([...own.byCatalog.keys(), ...cache!.top.keys(), ...Object.values(cache!.flavour).flat()])) }
      wantOwn()
      void uni.fill(d.i.flatMap((r, n) => (packOf('u:' + r[0]) ? [n] : []))) // in the background; a name is found before this ends
    }
    let ready: Promise<void> | null = null
    cache = { items, customers, index, byMatchId, flavour, shopKey, top, get uniReady() { return (ready ??= bringIn().catch(() => { ready = null })) } }
    stale = false
    loading = null
    return cache
  })().catch((e) => { loading = null; throw e })
  return loading
}
/** An id the index does not have yet (a kept bill, a picked item) is brought in from the big list when asked for. */
class ShopMap extends Map<string, ShopMatchable> {
  miss?: (id: string) => void
  get(id: string) { if (!super.has(id)) this.miss?.(id); return super.get(id) }
}
const num = (v: unknown) => (v === null || v === undefined ? null : Number(v))

/** Shop's selling price for an item: own price > learned (3 bills) > last used (needs a check). */
export function priceOf(m: ShopMatchable): { price: number | null; sure: boolean } {
  if (m.shop?.price != null) return { price: m.shop.price, sure: true }
  if (m.shop?.learned_price != null) return { price: m.shop.learned_price, sure: true }
  if (m.lastPrice != null) return { price: m.lastPrice, sure: false }
  return { price: null, sure: false }
}

/** Best existing customer for a spoken name ("sharma ji" ~ "Sharma Ji"); null if it looks new. */
export function findCustomer(name: string, customers: Customer[]): { match: Customer | null; others: Customer[] } {
  const key = fold(name.replace(/\b(ji|jee|bhai|bhaiya|didi|sahab|जी|भाई)\b/gi, ''))
  const scored = customers.map((c) => ({ c, s: dice(key, fold(c.name.replace(/\b(ji|jee|bhai|bhaiya|didi|sahab|जी|भाई)\b/gi, ''))) }))
    .filter((x) => x.s >= 0.6).sort((a, b) => b.s - a.s)
  // a tag said aloud picks the exact person ("sharma ji gali 4")
  const byTag = customers.filter((c) => c.tag && fold(name).includes(fold(c.tag)))
  if (byTag.length === 1) return { match: byTag[0], others: [] }
  const strong = scored.filter((x) => x.s >= 0.8)
  // two people with the same name: don't guess, ask
  if (strong.length > 1 && strong[1].s >= strong[0].s - 0.05) return { match: null, others: strong.slice(0, 5).map((x) => x.c) }
  return { match: strong[0]?.c ?? null, others: scored.slice(0, 4).map((x) => x.c) }
}
