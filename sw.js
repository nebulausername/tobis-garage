/* DEIN CANDYSHOP · Service Worker (v3)
   Startseite (§101): immer zuerst das Netz – auch Wiederkehrer mit gespeicherter App bekommen sofort die neueste Fassung.
   Unverändert antwortet der Server mit 304, das kostet nur eine kurze Rückfrage. Antwortet er nicht innerhalb von 1,2 s (oder offline),
   kommt die gespeicherte Seite; das Netz läuft weiter und meldet dem offenen Fenster „sd-update“, wenn sich etwas geändert hat.
   Icons, Logo, Manifest, Schnee-, Ladebildschirm- und QR-Worker (dieser erst nach dem ersten Scannen) und der
   Händlerbereich /biz.js (erst nach dem ersten Öffnen) und Ladebildschirm /spl-ui.js (einmal je Sitzung) und Scanner-Kern /scan-core.js (erst beim ersten Scannen) und späte Styles /late.js (nach dem Laden; alle vier Adressen tragen eine Prüfsumme ?v=…, also nie alt zu neu): aus dem Zwischenspeicher, im Hintergrund aktualisiert.
   Andere Seiten und fremde Adressen (z. B. Supabase) bleiben unberührt. */
const V = 'sd-v6', WAIT = 1200;
const SHELL = ['/', '/manifest.webmanifest', '/xm-snow.js', '/app-icons/logo-disc.webp?v=cs1', '/app-icons/icon-192.png?v=cs1', '/app-icons/apple-touch-icon.png?v=cs1', '/app-icons/favicon-48.png?v=cs1'];
const ASSET = (p) => p.startsWith('/app-icons/') || p === '/manifest.webmanifest' || p === '/xm-snow.js' || p === '/spl.js' || p === '/qr-scan.js';
const tag = (res) => res && (res.headers.get('etag') || res.headers.get('last-modified'));

self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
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
      let late = false, stored = null;
      const net = fetch(r).then((res) => {
        if (res.ok && res.type === 'basic') {
          const changed = hit && tag(res) && tag(hit) && tag(res) !== tag(hit);
          stored = c.put('/', res.clone()).then(() => (changed && late ? tell(id) : 0)); /* nicht abwarten: die Seite darf schon laden */
        }
        return res;
      });
      e.waitUntil(net.then(() => stored).catch(() => {}));
      if (!hit) return net;
      const res = await Promise.race([net.catch(() => null), new Promise((ok) => setTimeout(ok, WAIT))]);
      if (res && res.ok) return res;
      late = true; return hit;
    })());
    return;
  }
  /* Händlerbereich: Adresse mit Prüfsumme ist unveränderlich → genau diese Fassung aus dem Zwischenspeicher, sonst Netz;
     ältere Fassungen werden beim Speichern entfernt (nie eine alte biz.js zu einer neuen Seite) */
  if (u.pathname === '/biz.js' || u.pathname === '/spl-ui.js' || u.pathname === '/scan-core.js' || u.pathname === '/late.js') {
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
