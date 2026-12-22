import { useEffect, useState } from 'react'

// Tiny history router. Each in-app push stores its depth, so "Peeche" never leaves the app.
const depth = () => (history.state as { d?: number } | null)?.d ?? 0

// UI version 2 lives under /v2 with the same screens and data; '/' keeps the first look. Fixed for one page load.
export const UI2 = typeof location !== 'undefined' && /^\/v2(\/|$)/.test(location.pathname)
const BASE = UI2 ? '/v2' : ''
/** The real address of an in-app path (adds /v2 while version 2 is open). */
export const href = (path: string) => (BASE && path === '/' ? BASE : BASE + path)
const here = () => location.pathname.slice(BASE.length) || '/'

export function navigate(to: string, replace = false) {
  const path = href(to)
  if (path === location.pathname + location.search) return
  if (replace) history.replaceState({ d: depth() }, '', path)
  else history.pushState({ d: depth() + 1 }, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
  window.scrollTo(0, 0)
}
export function goBack(fallback = '/') {
  if (depth() > 0) history.back()
  else navigate(fallback, true)
}
export function usePath() {
  const [path, setPath] = useState(here)
  const [, bump] = useState(0)
  useEffect(() => {
    const on = () => { setPath(here()); bump((n) => n + 1) }
    window.addEventListener('popstate', on)
    return () => window.removeEventListener('popstate', on)
  }, [])
  return path
}

// Every shop screen belongs to one of six places; version 2 gives each place its own colour.
export type Place = 'home' | 'bill' | 'udhaar' | 'maal' | 'supplier' | 'online' | 'hisaab'
const PLACES: [Place, RegExp][] = [
  ['supplier', /^\/(receipt|receipts|suppliers|mangwana|kharab|rate)$/], ['maal', /^\/(maal|check|ruka|mangi)$/], ['bill', /^\/(bill|bolo|wapas)(\/|$)/],
  ['udhaar', /^\/(udhaar|mahina)(\/|$)/], ['online', /^\/(orders|dukaan|bags)(\/|$)/], ['hisaab', /^\/(hisaab|galla|gullak|poochho)$/],
]
export const placeOf = (path: string, search = ''): Place => (path === '/bolo' && search.includes('stock') ? 'maal' : PLACES.find(([, re]) => re.test(path))?.[0] ?? 'home')
