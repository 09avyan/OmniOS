import { supabase } from './supabase'

// Phone notification for a new online order, also when the app is closed (migration 0043, function order-push, sw.js).
// 'no': this phone cannot do it; 'blocked': the owner said no in the browser; 'off' / 'on': as it says.
export type PushState = 'no' | 'blocked' | 'off' | 'on'
const able = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
export const onIphone = () => /iP(hone|ad|od)/.test(navigator.userAgent)
const LANG = '/push-lang' // the service worker cannot read localStorage: the language waits for it in its cache

export function keyBytes(k: string) {
  const s = atob(k.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(k.length / 4) * 4, '='))
  return Uint8Array.from(s, (c) => c.charCodeAt(0))
}
const worker = async () => (await navigator.serviceWorker.getRegistration()) ?? null

export async function pushState(): Promise<PushState> {
  if (!able()) return 'no'
  if (Notification.permission === 'denied') return 'blocked'
  const r = await worker()
  if (!r) return 'no'
  return Notification.permission === 'granted' && await r.pushManager.getSubscription() ? 'on' : 'off'
}
const saveLang = (lang: string) => caches.open('omni-push').then((c) => c.put(LANG, new Response(lang))).catch(() => {})

/** Must run from a tap: the phone asks the owner for permission. */
export async function pushOn(lang: string): Promise<PushState> {
  if (!able()) return 'no'
  const ok = await Notification.requestPermission()
  if (ok !== 'granted') return ok === 'denied' ? 'blocked' : 'off'
  const [r, { data }] = await Promise.all([worker(), supabase.rpc('push_key')])
  if (!r || !data) throw new Error('push not ready')
  const sub = await r.pushManager.getSubscription() ?? await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(data as string) })
  const { error } = await supabase.rpc('push_save', { p_endpoint: sub.endpoint })
  if (error) { await sub.unsubscribe().catch(() => {}); throw error }
  await saveLang(lang)
  return 'on'
}
/** Also on logout, before the login is gone: a phone that left the shop must stay quiet. */
export async function pushOff() {
  if (!able()) return
  const sub = await (await worker())?.pushManager.getSubscription()
  if (!sub) return
  await Promise.resolve(supabase.rpc('push_drop', { p_endpoint: sub.endpoint })).catch(() => {})
  await sub.unsubscribe().catch(() => {})
}
/** Once per app start: browsers change the address now and then, and a new login needs the phone linked again. */
export async function pushRefresh(lang: string) {
  if (await pushState() !== 'on') return
  const sub = await (await worker())!.pushManager.getSubscription()
  if (sub) await Promise.all([supabase.rpc('push_save', { p_endpoint: sub.endpoint }), saveLang(lang)])
}
