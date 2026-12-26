// Speed + offline shell. Hashed files (/assets, /universe/u.<hash>.json) never change, so they are cache-first.
// Pages and the tiny universe pointer are network-first (always fresh when online, last copy when offline).
// Supabase and other sites are never touched.
const V = 'omni-v2'
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.add('/index.html')).catch(() => {}).then(() => self.skipWaiting())))
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V && k !== 'omni-push').map((k) => caches.delete(k)))).then(() => self.clients.claim())))
const immutable = (p) => p.startsWith('/assets/') || /^\/universe\/[uc]\.[0-9a-f]+\.json$/.test(p)
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url)
  if (r.method !== 'GET' || u.origin !== location.origin) return
  if (immutable(u.pathname)) {
    e.respondWith(caches.open(V).then(async (c) => (await c.match(r, { ignoreVary: true })) || fetch(r).then((res) => { if (res.ok) c.put(r, res.clone()); return res })))
  } else if (r.mode === 'navigate' || u.pathname === '/universe/u.json' || u.pathname === '/manifest.webmanifest') {
    e.respondWith(fetch(r).then((res) => { if (res.ok) { const k = r.mode === 'navigate' ? '/index.html' : r; const cp = res.clone(); caches.open(V).then((c) => c.put(k, cp)) } return res })
      .catch(() => caches.open(V).then((c) => c.match(r.mode === "navigate" ? "/index.html" : r, { ignoreVary: true })).then((m) => m || Response.error())))
  }
})
// the page lists what it already loaded (first visit happens before this worker controls it): keep those hashed files for offline
self.addEventListener('message', (e) => { const us = (e.data && e.data.urls) || []; e.waitUntil(caches.open(V).then((c) => Promise.all(us.filter((x) => { try { const u = new URL(x); return u.origin === location.origin && immutable(u.pathname) } catch { return false } }).map((x) => c.match(x).then((h) => h || c.add(x)).catch(() => {})))).then(() => tidy(us)).catch(() => {})) })
// Old app versions' files pile up with every update; on a nearly full phone the browser may then wipe the whole site, logins included.
// Delete hashed files the current version no longer uses, but only when the open page is the current version (never pull files from under a running older page).
async function tidy(us) {
  const [list, ptr] = await Promise.all([fetch('/asset-list.json', { cache: 'no-store' }), fetch('/universe/u.json', { cache: 'no-store' })])
  if (!list.ok) return
  const keep = new Set((await list.json()).map((f) => '/' + f))
  const entry = us.map((x) => { try { return new URL(x).pathname } catch { return '' } }).find((p) => /^\/assets\/index-[^/]+\.js$/.test(p))
  if (!entry || !keep.has(entry)) return
  const now = ptr.ok ? await ptr.json() : null, uni = now && now.file
  const c = await caches.open(V)
  for (const r of await c.keys()) {
    const p = new URL(r.url).pathname
    if (p.startsWith('/assets/') ? !keep.has(p) : uni && /^\/universe\/[uc]\.[0-9a-f]+\.json$/.test(p) && p !== uni && p !== now.codes) await c.delete(r)
  }
}
// A new online order (lib/push.ts). The push itself is empty; the words are here, in the shop's language.
const ORDER = { hi: ['नया ऑनलाइन ऑर्डर', 'देखने के लिए दबाएँ'], hinglish: ['Naya online order', 'Dekhne ke liye dabayein'], en: ['New online order', 'Tap to see it'] }
self.addEventListener('push', (e) => e.waitUntil(caches.open('omni-push').then((c) => c.match('/push-lang')).then((r) => (r ? r.text() : 'hinglish')).catch(() => 'hinglish').then((l) => {
  const [title, body] = ORDER[l] || ORDER.hinglish
  // an open app looks at once and rings its own bell
  self.clients.matchAll({ type: 'window' }).then((ws) => ws.forEach((w) => w.postMessage({ push: 1 })))
  return self.registration.showNotification(title, { body, tag: 'order', renotify: true, icon: '/icon-192.png', vibrate: [300, 150, 300], data: '/orders' })
})))
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((ws) => {
    // only a window of the shop's app: customer pages (/s /o /b /k) and admin are left alone
    const w = ws.find((x) => !/^\/(s|o|b|k|admin)(\/|$)/.test(new URL(x.url).pathname))
    return w ? w.focus().then((x) => (x || w).navigate('/orders')).catch(() => self.clients.openWindow('/orders')) : self.clients.openWindow('/orders')
  }))
})
