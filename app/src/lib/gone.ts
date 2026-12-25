import { pub } from './supabase'

// Admin deleted the shop: nothing of it may stay on any phone. The server refuses a deleted shop at once ("no_store");
// this clears the copy the phone keeps for speed and for working offline, waiting bills included.
const LAST = 'omni-last-shop'
/** What belongs to the phone or to its owner as a customer of other shops, not to the deleted shop. */
const KEEP = /^omni-(universe|dev$|lang$|sound$|theme$|admin|cust|my-orders|shops|cart-|bought-|last-order-|usual-|shop-copy|send-)/
export const rememberShop = (id: string) => { try { localStorage.setItem(LAST, id) } catch { /* private mode */ } }
export const shopKeys = (keys: string[]) => keys.filter((k) => k.startsWith('omni-') && !KEEP.test(k))

let asking = false
/** true when this phone's shop no longer exists: everything is cleared and the app starts again at the login page. */
export async function clearIfGone(): Promise<boolean> {
  let id: string | null = null
  try { id = localStorage.getItem(LAST) } catch { /* private mode */ }
  if (!id || asking) return false
  asking = true
  const { data, error } = await pub.rpc('shop_gone', { p_store: id })
  asking = false
  if (error || data !== true) return false // no internet or no clear answer: never delete on a guess
  try { for (const k of shopKeys(Object.keys(localStorage))) localStorage.removeItem(k); sessionStorage.clear(); sessionStorage.setItem('omni-removed', 'gone') } catch { /* ignore */ }
  location.replace('/') // a fresh start: what the screens hold in memory goes too
  return true
}
