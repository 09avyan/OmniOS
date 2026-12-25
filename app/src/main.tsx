// Ask the browser not to clear saved sign-in (iPhone and iPad otherwise erase it after a week unused)
if (/^(\/v2)?\/admin/.test(location.pathname)) document.documentElement.setAttribute('data-admin', '')
try { void navigator.storage?.persist?.() } catch { /* ignore */ }
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './ui2'
import { applyTheme } from './lib/prefs'
import App from './App'
import { Safe } from './components/Safe'
import { DESK } from './lib/router'
import { askEarly } from './lib/early'
import { startQueueSync } from './lib/offlineQueue'
import { watchErrors } from './lib/crash'

const ADMIN = /^(\/v2)?\/admin/.test(location.pathname)
if (!ADMIN) document.documentElement.dataset.ui = '2'
// a customer who keeps the page on the phone gets their shop from that icon, not the shopkeeper's login
if (/^\/[sobk](\/|$)/.test(location.pathname)) document.querySelector('link[rel=manifest]')?.setAttribute('href', '/shop.webmanifest')
if (import.meta.env.PROD) watchErrors()
askEarly(location.pathname)
if (!ADMIN && !/^\/[sobk](\/|$)/.test(location.pathname)) void import('./OwnerApp') // a shop's phone: fetch the shop's app right away
applyTheme()
startQueueSync()
// A hairline under the sticky title/search shows only once the page has scrolled (CSS: html[data-scrolled]).
{
  let on = false
  const mark = () => { const s = window.scrollY > 4; if (s !== on) { on = s; document.documentElement.toggleAttribute('data-scrolled', s) } }
  window.addEventListener('scroll', mark, { passive: true })
  window.addEventListener('popstate', () => requestAnimationFrame(mark))
}
// Service worker only where it is safe: old iPhones (iOS < 16, e.g. the 6s) get none, and any worker they already have is removed.
const iosOld = (() => { const m = /iP(?:hone|od|ad).*? OS (\d+)_/.exec(navigator.userAgent); return !!m && +m[1] < 16 })()
if ('serviceWorker' in navigator) {
  if (iosOld) navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister())).catch(() => {})
  else if (import.meta.env.PROD) window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready).then((r) => setTimeout(() => r.active?.postMessage({ urls: performance.getEntriesByType('resource').map((x) => x.name) }), 1500)).catch(() => {}) })
}
const start = () => createRoot(document.getElementById('root')!).render(<StrictMode><Safe><App /></Safe></StrictMode>)
// Admin brings its own styles; the shop app's are switched off there.
const off = (l: CSSStyleSheet[]) => l.forEach((s) => { s.disabled = true })
if (!ADMIN) start()
else if (DESK) { off([...document.styleSheets]); start() }
else { const other = [...document.styleSheets]; import('./ui1').then(() => { off(other); start() }, start) }
