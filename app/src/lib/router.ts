import { useEffect, useState } from 'react'

// Tiny history router. Each in-app push stores its depth, so "Peeche" never leaves the app.
const depth = () => (history.state as { d?: number } | null)?.d ?? 0

/** Which address prefix and which look a page load gets: customer pages have one look (the new one) at every address,
    the shop app has it only under /v2 (on trial; '/' keeps the first look), admin never. Same screens and data everywhere. */
export function lookOf(pathname: string): { base: string; ui2: boolean } {
  const base = /^\/v2(\/|$)/.test(pathname) ? '/v2' : ''
  const path = pathname.slice(base.length)
  return { base, ui2: /^\/[sobk]\//.test(path) || (!!base && !/^\/admin/.test(path)) }
}
const { base: BASE, ui2 } = lookOf(typeof location === 'undefined' ? '/' : location.pathname)
export const UI2 = ui2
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
