// App errors on a phone reach Admin (Voice and activity, "App error") through the database function page_error: at most 5 a visit from here, 60 a day a shop there.
import { supabase } from './supabase'

/** No signal, a closed page or a browser add-on is not a fault of the app. */
export const worth = (m: string) => !!m && !/failed to fetch|networkerror|load failed|script error|abort|resizeobserver|extension:|not allowed by the user/i.test(m)
/** The page without its private part: the token in /o/, /b/ and /k/ links opens somebody's order, bill or khata. */
export const safePath = (p: string) => p.replace(/^((?:\/v\d)?\/[obk]\/).+/, '$1…')

const sent = new Set<string>()
export function report(msg: string, at = '') {
  if (sent.size >= 5 || sent.has(msg) || !worth(msg)) return
  sent.add(msg)
  const p = location.pathname, ua = navigator.userAgent
  const build = (document.querySelector('script[type=module][src]') as HTMLScriptElement | null)?.src.split('/').pop()
  // shortcut: an error with no signal is lost, keep it on the phone if shops report faults that Admin never shows
  void supabase.rpc('page_error', { p: { msg: msg.slice(0, 300), at: at.slice(0, 600), path: safePath(p), build, slug: /^\/s\/([^/]+)/.exec(p)?.[1], phone: `${/\(([^)]+)\)/.exec(ua)?.[1] ?? ''} ${/(Chrome|Version|Firefox)\/\d+/.exec(ua)?.[0] ?? ''}` } }).then(() => {}, () => {})
}
export function watchErrors() {
  window.addEventListener('error', (e) => report(e.message, e.error?.stack ?? `${e.filename}:${e.lineno}`))
  window.addEventListener('unhandledrejection', (e) => { const r = e.reason as { message?: string; stack?: string } | undefined; report('promise: ' + (r?.message ?? String(r)), r?.stack) })
}
