/* ==========================================================================
   §82 LIVE-UPDATE · Neue Version sofort erkennen und automatisch laden
   Der Build stempelt jede Fassung mit einer Prüfsumme (APP_V) und legt sie in /version.json ab.
   Die App fragt beim Start, jede Minute (nur sichtbar), beim Zurückkehren und wenn das Netz wiederkommt.
   Ist online eine andere Fassung: Startseite frisch holen und PRÜFEN, dass sie wirklich die neue Prüfsumme trägt
   (sonst liefert der Server noch die alte → später erneut). Erst dann Zwischenspeicher tauschen und neu laden:
   – im Hintergrund oder in den ersten Sekunden nach dem Start: sofort
   – sonst Banner mit 5-s-Countdown („Jetzt“ / „Später“)
   – während Dialog, Eingabe oder Händlerbereich: warten, bis frei. Nie mitten im Tippen.
   Schleifenschutz: je Fassung höchstens ein automatischer Neustart pro Sitzung.
   ========================================================================== */
const APP_V = '%%APPV%%';
const VER = (() => {
  const SW_CACHE = 'sd-v3', EVERY = 60e3, GAP = 12e3, BOOT = performance.now();
  let last = 0, busyT = 0, cdT = 0, snooze = 0, want = '', ready = false, touched = 0;
  const ss = { get: (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { /* privat */ } }, del: (k) => { try { sessionStorage.removeItem(k); } catch (e) { /* privat */ } } };
  const dev = () => APP_V.charAt(0) === '%';
  addEventListener('pointerdown', () => { touched = performance.now(); }, { passive: true, capture: true });
  addEventListener('keydown', () => { touched = performance.now(); }, { capture: true });
  /* „Beschäftigt“: offener Dialog, Fokus in einem Eingabefeld, Händlerbereich oder Tür mit Formular */
  const busy = () => !!(document.querySelector('dialog[open]') || (document.activeElement && document.activeElement.matches('input, textarea, select, [contenteditable]')) || (typeof Biz !== 'undefined' && Biz.isOpen && Biz.isOpen()));
  async function remote() {
    const r = await fetch('/version.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return null;
    const j = await r.json(); return j && typeof j.v === 'string' ? j.v : null;
  }
  /* Neue Startseite holen und gegenprüfen; erst wenn sie stimmt, in den Zwischenspeicher des Service Workers legen */
  async function fetchNew(v) {
    const r = await fetch('/', { cache: 'reload', credentials: 'same-origin' }); if (!r.ok) return false;
    const txt = await r.clone().text(); if (!txt.includes(v)) return false;
    if (window.caches) { try { const c = await caches.open(SW_CACHE); await c.put('/', r); } catch (e) { /* ohne Zwischenspeicher */ } }
    try { const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (reg) reg.update(); } catch (e) { /* egal */ }
    return true;
  }
  function go() {
    ss.set('sd.updTo', want); ss.set('sd.updFrom', APP_V);
    const b = $('#verBan'); if (b) b.classList.add('go');
    setTimeout(() => location.reload(), RM() ? 0 : 380);
  }
  function hide() { clearInterval(cdT); cdT = 0; const b = $('#verBan'); if (b) { b.classList.remove('on'); setTimeout(() => b.remove(), 400); } }
  function banner(auto) {
    let b = $('#verBan');
    if (!b) {
      b = document.createElement('div'); b.id = 'verBan'; b.className = 'ver-ban'; b.setAttribute('role', 'status'); b.setAttribute('aria-live', 'polite');
      b.innerHTML = `<span class="vb-ic" aria-hidden="true">${ICON.refresh}</span><span class="vb-tx"><b>Neue Version da</b><small id="vbSub"></small></span><button type="button" class="vb-go" data-vb-go>Jetzt</button><button type="button" class="vb-x" data-vb-later aria-label="Später">${ICON.x}</button><i class="vb-bar" aria-hidden="true"></i>`;
      b.addEventListener('click', (e) => { if (e.target.closest('[data-vb-go]')) go(); else if (e.target.closest('[data-vb-later]')) { snooze = Date.now() + 5 * 60e3; hide(); } });
      document.body.append(b); requestAnimationFrame(() => b.classList.add('on'));
    }
    const sub = $('#vbSub', b); clearInterval(cdT); cdT = 0; b.classList.toggle('cd', !!auto);
    if (!auto) { sub.textContent = 'Lädt, sobald du fertig bist'; return; }
    let n = 5; sub.textContent = 'Lädt in ' + n + ' s'; b.style.setProperty('--cd', '5s');
    cdT = setInterval(() => { if (busy()) { banner(false); wait(); return; } n--; if (n <= 0) { clearInterval(cdT); go(); } else sub.textContent = 'Lädt in ' + n + ' s'; }, 1000);
  }
  /* beschäftigt → alle 3 s nachsehen, dann Countdown */
  function wait() { clearInterval(busyT); busyT = setInterval(() => { if (!busy()) { clearInterval(busyT); busyT = 0; act(); } }, 3000); }
  function act() {
    if (!ready || Date.now() < snooze) return;
    if (ss.get('sd.updTo') === want) { banner(false); $('#vbSub').textContent = 'Tippe „Jetzt“ zum Aktualisieren'; return; } /* Schleifenschutz */
    const fresh = performance.now() - BOOT < 8000 && !touched;
    if (document.hidden || fresh) return go();
    if (busy()) { banner(false); wait(); return; }
    banner(true);
  }
  async function check(force) {
    if (dev() || !navigator.onLine) return;
    const now = Date.now(); if (!force && now - last < GAP) return; last = now;
    try {
      const v = await remote(); if (!v || v === APP_V) return;
      if (v !== want) { want = v; ready = await fetchNew(v); if (!ready) { want = ''; return; } }
      act();
    } catch (e) { /* offline oder Server kurz weg → nächste Runde */ }
  }
  function start() {
    /* nach einem Update: kurz feiern */
    const to = ss.get('sd.updTo'), from = ss.get('sd.updFrom');
    if (to && to === APP_V && from !== APP_V) { ss.del('sd.updTo'); ss.del('sd.updFrom'); setTimeout(() => toast('Aktualisiert – du hast die neueste Version ✨', 'sparkle'), 900); }
    setTimeout(() => check(true), 2500);
    setInterval(() => { if (document.visibilityState === 'visible') check(); }, EVERY);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); else if (ready && want && !busy()) go(); });
    addEventListener('focus', () => check());
    addEventListener('online', () => check(true));
  }
  return { start, check, v: APP_V };
})();
VER.start();
