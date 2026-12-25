import { useEffect, useState } from 'react'

// Tiny history router. Each in-app push stores its depth, so "Peeche" never leaves the app.
const depth = () => (history.state as { d?: number } | null)?.d ?? 0

/** Which address prefix and which look a page load gets: everything has the new look, except the shop app under /v2
    (the first look, kept for those who want it) and admin. /v4 is the new look in other clothes (src/ui2/v4.css), for the owner to judge. */
export function lookOf(pathname: string): { base: string; ui2: boolean } {
  const base = /^\/v[24](?=\/|$)/.exec(pathname)?.[0] ?? ''
  const path = pathname.slice(base.length)
  return { base, ui2: /^\/[sobk]\//.test(path) || (base !== '/v2' && !/^\/admin/.test(path)) }
}
/** The shop name or code in a customer address (/s/ /o/ /b/ /k/): anything after it that people add or paste along
    ("/", "/v2", a full stop, a space) is ignored. */
export const linkId = (path: string) => /^\/[sobk]\/(?:%20)*([\w-]*)/.exec(path)?.[1] ?? ''
// /v3 was a third look for a day; links shared from it go to the same page here.
if (typeof location !== 'undefined' && /^\/v3(\/|$)/.test(location.pathname)) history.replaceState(history.state, '', (location.pathname.slice(3) || '/') + location.search)
const { base: BASE, ui2 } = lookOf(typeof location === 'undefined' ? '/' : location.pathname)
export const UI2 = ui2
export const V4 = BASE === '/v4'
/** The new admin. It brings its own styles, so neither look of the shop app is loaded for it. */
export const DESK = typeof location !== 'undefined' && /^\/v2\/admin/.test(location.pathname)
/** The real address of an in-app path (adds /v2 while that look is open). */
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
