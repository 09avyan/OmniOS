// Ask the browser not to clear saved sign-in (iPhone and iPad otherwise erase it after a week unused)
if (/^(\/v2)?\/admin/.test(location.pathname)) document.documentElement.setAttribute('data-admin', '')
try { void navigator.storage?.persist?.() } catch { /* ignore */ }
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/hanken-grotesk/latin-500.css'
import '@fontsource/hanken-grotesk/latin-600.css'
import '@fontsource/hanken-grotesk/latin-700.css'
import '@fontsource/hanken-grotesk/latin-800.css'
// the plain weight files carry per-script character ranges, so a phone downloads only the scripts on screen
import '@fontsource/mukta/500.css'
import '@fontsource/mukta/700.css'
import '@fontsource/martel-sans/400.css'
import '@fontsource/martel-sans/600.css'
import '@fontsource/martel-sans/800.css'
import './styles/rupee.css'
import './styles/app.css'
import './styles/v2.css'
import './styles/df7-pages.css'
import { applyTheme } from './lib/prefs'
import App from './App'
import { UI2 } from './lib/router'
import { startQueueSync } from './lib/offlineQueue'

if (UI2) document.documentElement.dataset.ui = '2'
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
const start = () => createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
// version 2 (/v2): its own look, downloaded only there and in place before the first screen is drawn.
// The shop's first-look styles are then switched off; admin keeps its layout and only changes its skin.
if (!UI2) start()
else if (document.documentElement.hasAttribute('data-admin')) import('./ui2/admin').then(start, start)
else { const old = [...document.styleSheets]; import('./ui2').then(() => { old.forEach((s) => { s.disabled = true }); start() }, start) }
