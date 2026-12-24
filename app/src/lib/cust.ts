import { useEffect } from 'react'
import { CATALOG } from '../voice/catalog'
import { splitSize } from './aisle'
import type { L3 as Lang } from '../components/BillCard'

// What the customer pages share. No login: name, phone, basket and orders stay on the customer's own phone.
export const get = (k: string, d = '') => { try { return localStorage.getItem(k) ?? d } catch { return d } }
export const put = (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* private mode */ } }
export const getJson = <T,>(k: string, d: T): T => { try { return (JSON.parse(get(k) || 'null') as T) ?? d } catch { return d } }

export type Item = { id: string; name: string; name_hi: string | null; catalog_id: string | null; unit: string; price: number; in_stock: boolean }
export type Cart = Record<string, number>
const CAT = new Map(CATALOG.map((c) => [c.id, c]))
export const catalogOf = (i: { catalog_id: string | null }) => (i.catalog_id ? CAT.get(i.catalog_id) : undefined)
/** "100g" reads as "100 g", like the sizes beside it */
const airy = (n: string) => n.replace(/(\d)(kg|g|ml|l)\b/gi, '$1 $2')
/** translated names leave the pack size out: put back the one in the shop's own name */
const sized = (shown: string, own: string) => { const z = splitSize(own)[1]; return z && !splitSize(shown)[1] ? `${shown} ${z}` : shown }
export const nameOf = (i: { name: string; name_hi: string | null; catalog_id: string | null }, lang: Lang) => { const c = catalogOf(i); return airy(sized(lang === 'hi' ? c?.hi ?? i.name_hi ?? i.name : lang === 'en' ? c?.en ?? i.name : c?.hinglish ?? i.name, i.name)) }

export const units: Record<string, string> = { kg: 'kg', g: 'g', l: 'L', ml: 'ml', pc: '', pack: 'pkt' }
/** loose things are sold by half a kilo or half a litre too */
export const stepOf = (i: { unit: string }) => (i.unit === 'kg' || i.unit === 'l' ? 0.5 : 1)
export const qtyText = (n: number, unit: string) => (stepOf({ unit }) === 1 ? String(n) : `${n % 1 === 0.5 ? (Math.floor(n) || '') + '½' : +n.toFixed(3)} ${units[unit]}`)
export const price = (n: number) => '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })
export const itemsWord = (n: number, lang: Lang, many: string) => (lang === 'en' && n === 1 ? 'item' : many)

const cartKey = (slug: string) => 'omni-cart-' + slug
/** the basket is kept on this phone for 3 days */
export const readCart = (slug: string): Cart => { const v = getJson<{ at: number; c: Cart } | null>(cartKey(slug), null); return v && Date.now() - v.at < 3 * 864e5 ? v.c : {} }
export const saveCart = (slug: string, c: Cart) => put(cartKey(slug), JSON.stringify({ at: Date.now(), c }))

/** an order this phone sent: token, shop slug, shop name, when, amount, number of items */
export type Mine = { t: string; s: string; n: string; at: string; amt: number; c: number }
const MINE = 'omni-my-orders'
export const readMine = (): Mine[] => { const v = getJson<Mine[]>(MINE, []); return Array.isArray(v) ? v.filter((m) => m && typeof m.t === 'string') : [] }
export const addMine = (m: Mine) => put(MINE, JSON.stringify([m, ...readMine().filter((x) => x.t !== m.t)].slice(0, 20)))
export const wipeMe = () => { try { Object.keys(localStorage).filter((k) => /^omni-(cust-name|cust-phone|my-orders|cart-|last-order-|bought-)/.test(k)).forEach((k) => localStorage.removeItem(k)) } catch { /* private mode */ } }
/** states in which the shop still has to do something */
export const OPEN = new Set(['new', 'accepted', 'packing', 'ready', 'billing'])
export const nameOk = (n: string) => n.trim().length >= 2
export const phoneOk = (p: string) => p.replace(/\D/g, '').length >= 10

/** customer pages are always light, with the shop's name in the tab and the bar's colour in the phone's own top bar */
export function useCustPage(title?: string) {
  useEffect(() => {
    const h = document.documentElement, metas = [...document.querySelectorAll('meta[name="theme-color"]')], prev = metas.map((m) => m.getAttribute('content'))
    h.classList.add('c-doc'); metas.forEach((m) => m.setAttribute('content', '#D5F0E8'))
    return () => { h.classList.remove('c-doc'); metas.forEach((m, i) => m.setAttribute('content', prev[i] ?? '')) }
  }, [])
  useEffect(() => { if (title) document.title = title }, [title])
}
/** opens the customer's own UPI app with the amount filled in */
export const upiUrl = (upi: string, store: string, amount: number, who: string) => `upi://pay?pa=${encodeURIComponent(upi)}&pn=${encodeURIComponent(store)}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(('Udhaar ' + who).trim())}`
