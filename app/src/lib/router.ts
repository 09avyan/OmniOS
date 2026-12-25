import { useEffect, useState } from 'react'

// Tiny history router. Each in-app push stores its depth, so "Peeche" never leaves the app.
const depth = () => (history.state as { d?: number } | null)?.d ?? 0

/** Earlier looks lived under /v2, /v3 and /v4 (removed 25 Dec 2026): an old link opens the same page here. /v2/admin is the new admin, not a look. */
export const newAddress = (path: string) => (/^\/v[1-4](?=\/|$)(?!\/admin(\/|$))/.test(path) || /^\/v[134]\/admin/.test(path) ? path.slice(3) || '/' : null)
if (typeof location !== 'undefined') { const to = newAddress(location.pathname); if (to) location.replace(to + location.search + location.hash) }
/** The shop name or code in a customer address (/s/ /o/ /b/ /k/): anything after it that people add or paste along
    ("/", "/v2", a full stop, a space) is ignored. */
export const linkId = (path: string) => /^\/[sobk]\/(?:%20)*([\w-]*)/.exec(path)?.[1] ?? ''
/** The new admin. It brings its own styles. */
export const DESK = typeof location !== 'undefined' && /^\/v2\/admin/.test(location.pathname)
const here = () => (DESK ? location.pathname.slice(3) : location.pathname) || '/'

export function navigate(to: string, replace = false) {
  if (to === location.pathname + location.search) return
  if (replace) history.replaceState({ d: depth() }, '', to)
  else history.pushState({ d: depth() + 1 }, '', to)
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
