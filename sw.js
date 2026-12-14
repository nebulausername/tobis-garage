/* Sömmerda Drinks · Service Worker
   Startseite: erst Netz (immer aktuell), offline aus dem Zwischenspeicher.
   Icons und Logo: aus dem Zwischenspeicher. Andere Seiten und fremde Adressen (z. B. Supabase) bleiben unberührt. */
const V = 'sd-v1';
const SHELL = ['/', '/manifest.webmanifest', '/app-icons/logo-disc.webp', '/app-icons/icon-192.png', '/app-icons/apple-touch-icon.png', '/app-icons/favicon-48.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== V).map((n) => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    if (u.pathname !== '/' && u.pathname !== '/index.html') return;
    e.respondWith(fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put('/', cp)); } return res; }).catch(() => caches.match('/')));
    return;
  }
  if (u.pathname.startsWith('/app-icons/') || u.pathname === '/manifest.webmanifest') {
    e.respondWith(caches.match(r, { ignoreSearch: true }).then((m) => m || fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); } return res; })));
  }
});
