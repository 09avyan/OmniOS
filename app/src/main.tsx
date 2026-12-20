// Ask the browser not to clear saved sign-in (iPhone and iPad otherwise erase it after a week unused)
if (location.pathname.startsWith('/admin')) document.documentElement.setAttribute('data-admin', '')
try { void navigator.storage?.persist?.() } catch { /* ignore */ }
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/hanken-grotesk/latin-500.css'
import '@fontsource/hanken-grotesk/latin-600.css'
import '@fontsource/hanken-grotesk/latin-700.css'
import '@fontsource/hanken-grotesk/latin-800.css'
import '@fontsource/mukta/devanagari-500.css'
import '@fontsource/mukta/devanagari-700.css'
import '@fontsource/martel-sans/latin-400.css'
import '@fontsource/martel-sans/devanagari-400.css'
import '@fontsource/martel-sans/latin-600.css'
import '@fontsource/martel-sans/devanagari-600.css'
import '@fontsource/martel-sans/latin-800.css'
import '@fontsource/martel-sans/devanagari-800.css'
import './styles/app.css'
import './styles/v2.css'
import './styles/df7-pages.css'
import { applyTheme } from './lib/prefs'
import App from './App'
import { startQueueSync } from './lib/offlineQueue'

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
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
