/* Sömmerda Drinks · Service Worker (v3)
   Startseite: stale-while-revalidate – sofort aus dem Zwischenspeicher, im Hintergrund vom Netz
   aktualisiert. Hat sich die Seite geändert (ETag/Last-Modified), bekommt das offene Fenster die
   Nachricht „sd-update“ und zeigt „Neue Version · Neu laden“. Erster Besuch: direkt aus dem Netz.
   Icons, Logo, Manifest, Schnee-, Ladebildschirm- und QR-Worker (dieser erst nach dem ersten Scannen) und der
   Händlerbereich /biz.js (erst nach dem ersten Öffnen) und Ladebildschirm /spl-ui.js (nur als App) und Scanner-Kern /scan-core.js (erst beim ersten Scannen) und späte Styles /late.js (nach dem Laden; alle vier Adressen tragen eine Prüfsumme ?v=…, also nie alt zu neu): aus dem Zwischenspeicher, im Hintergrund aktualisiert.
   Andere Seiten und fremde Adressen (z. B. Supabase) bleiben unberührt. */
const V = 'sd-v3';
const SHELL = ['/', '/manifest.webmanifest', '/xm-snow.js', '/spl.js', '/app-icons/logo-disc.webp', '/app-icons/icon-192.png', '/app-icons/apple-touch-icon.png', '/app-icons/favicon-48.png'];
const ASSET = (p) => p.startsWith('/app-icons/') || p === '/manifest.webmanifest' || p === '/xm-snow.js' || p === '/spl.js' || p === '/qr-scan.js';
const tag = (res) => res && (res.headers.get('etag') || res.headers.get('last-modified'));

self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== V).map((n) => caches.delete(n)))).then(() => self.clients.claim())); });

/* Fenster kann beim Eintreffen der Antwort noch nicht existieren → kurz nachfragen */
async function tell(id) {
  for (let i = 0; i < 20 && id; i++) {
    const cl = await self.clients.get(id);
    if (cl) { cl.postMessage({ t: 'sd-update' }); return; }
    await new Promise((r) => setTimeout(r, 500));
  }
}

self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    if (u.pathname !== '/' && u.pathname !== '/index.html') return;
    const id = e.resultingClientId || e.clientId;
    e.respondWith((async () => {
      const c = await caches.open(V), hit = await c.match('/');
      const net = fetch(r).then(async (res) => {
        if (res.ok && res.type === 'basic') {
          const changed = hit && tag(res) && tag(hit) && tag(res) !== tag(hit);
          await c.put('/', res.clone());
          if (changed) await tell(id);
        }
        return res;
      });
      if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
      return net.catch(() => caches.match('/'));
    })());
    return;
  }
  /* Händlerbereich: Adresse mit Prüfsumme ist unveränderlich → genau diese Fassung aus dem Zwischenspeicher, sonst Netz;
     ältere Fassungen werden beim Speichern entfernt (nie eine alte biz.js zu einer neuen Seite) */
  if (u.pathname === '/f-head.woff2' || u.pathname === '/biz.js' || u.pathname === '/spl-ui.js' || u.pathname === '/scan-core.js' || u.pathname === '/late.js') {
    e.respondWith(caches.open(V).then(async (c) => {
      const hit = await c.match(r); if (hit) return hit;
      const res = await fetch(r);
      if (res.ok && u.search) { for (const k of await c.keys()) if (new URL(k.url).pathname === u.pathname) await c.delete(k); await c.put(r, res.clone()); }
      return res;
    }));
    return;
  }
  if (ASSET(u.pathname)) {
    e.respondWith(caches.open(V).then(async (c) => {
      const hit = await c.match(r, { ignoreSearch: true });
      const net = fetch(r).then((res) => { if (res.ok) c.put(r, res.clone()); return res; });
      if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
      return net;
    }));
  }
});
