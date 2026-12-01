import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/hanken-grotesk/latin-500.css'
import '@fontsource/hanken-grotesk/latin-600.css'
import '@fontsource/hanken-grotesk/latin-700.css'
import '@fontsource/hanken-grotesk/latin-800.css'
import '@fontsource/mukta/devanagari-500.css'
import '@fontsource/mukta/devanagari-700.css'
import './styles/app.css'
import './styles/v2.css'
import './styles/df7-pages.css'
import { applyTheme } from './lib/prefs'
import App from './App'
import { startQueueSync } from './lib/offlineQueue'

applyTheme()
startQueueSync()
// Service worker only where it is safe: old iPhones (iOS < 16, e.g. the 6s) get none, and any worker they already have is removed.
const iosOld = (() => { const m = /iP(?:hone|od|ad).*? OS (\d+)_/.exec(navigator.userAgent); return !!m && +m[1] < 16 })()
if ('serviceWorker' in navigator) {
  if (iosOld) navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister())).catch(() => {})
  else if (import.meta.env.PROD) window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready).then((r) => setTimeout(() => r.active?.postMessage({ urls: performance.getEntriesByType('resource').map((x) => x.name) }), 1500)).catch(() => {}) })
}
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
