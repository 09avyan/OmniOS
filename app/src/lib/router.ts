import { useEffect, useState } from 'react'

// Tiny history router. Each in-app push stores its depth, so "Peeche" never leaves the app.
const depth = () => (history.state as { d?: number } | null)?.d ?? 0

/** Which address prefix and which look a page load gets: customer pages have one look (the new one) at every address,
    the shop app has it only under /v2 and /v3 (on trial; '/' keeps the first look), admin never.
    /v3 adds the dashboard on top: own first screen, own bottom controls, own colours. Same screens and data everywhere. */
export function lookOf(pathname: string): { base: string; ui2: boolean; ui3: boolean } {
  const base = /^\/v[23](?=\/|$)/.exec(pathname)?.[0] ?? ''
  const path = pathname.slice(base.length)
  const customer = /^\/[sobk]\//.test(path), shop = !!base && !customer && !/^\/admin/.test(path)
  return { base, ui2: customer || shop, ui3: shop && base === '/v3' }
}
/** The shop name or code in a customer address (/s/ /o/ /b/ /k/): anything after it that people add or paste along
    ("/", "/v2", a full stop, a space) is ignored. */
export const linkId = (path: string) => /^\/[sobk]\/(?:%20)*([\w-]*)/.exec(path)?.[1] ?? ''
const { base: BASE, ui2, ui3 } = lookOf(typeof location === 'undefined' ? '/' : location.pathname)
export const UI2 = ui2
/** The dashboard look (/v3). UI2 is true there as well: the same screens underneath. */
export const UI3 = ui3
/** The real address of an in-app path (adds /v2 or /v3 while that look is open). */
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
