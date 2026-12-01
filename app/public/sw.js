// Speed + offline shell. Hashed files (/assets, /universe/u.<hash>.json) never change, so they are cache-first.
// Pages and the tiny universe pointer are network-first (always fresh when online, last copy when offline).
// Supabase and other sites are never touched.
const V = 'omni-v1'
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.add('/index.html')).catch(() => {}).then(() => self.skipWaiting())))
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())))
const immutable = (p) => p.startsWith('/assets/') || /^\/universe\/u\.[0-9a-f]+\.json$/.test(p)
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
self.addEventListener('message', (e) => { const us = (e.data && e.data.urls) || []; e.waitUntil(caches.open(V).then((c) => Promise.all(us.filter((x) => { try { const u = new URL(x); return u.origin === location.origin && immutable(u.pathname) } catch { return false } }).map((x) => c.match(x).then((h) => h || c.add(x)).catch(() => {}))))) })
