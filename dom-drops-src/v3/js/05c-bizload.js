/* W0 · Händlerbereich lädt erst bei Bedarf.
   06-biz, 06e-biztouch, 06f-bizx, 06g-scan und biz.css liegen in /biz.js (build.mjs baut die Datei und prüft die
   Schnittstelle). Kunden laden ihn nie; bis zum Laden antwortet ein Platzhalter („nichts offen“).
   Der Händlercode liest Kern-Werte über self.__SD (von build.mjs erzeugt, S live per Getter) und legt dort
   Biz, BizX und Scan ab. Laden beginnt schon beim Antippen von „Händlerbereich“ (Absicht erkannt). */
let Biz = { isOpen: () => false, drawerOpen: () => false, close() {}, render() {} }, BizX = null, Scan = null, bizP = null;
function loadBiz() {
  return bizP || (bizP = new Promise((ok, no) => {
    const fail = () => { bizP = null; no(new Error('Händlerbereich konnte nicht geladen werden – Verbindung prüfen.')); };
    self.__SD = bizScope();
    const s = document.createElement('script'); s.src = BIZ_SRC; s.async = true;
    s.onload = () => { const k = self.__SD; if (!k.Biz) { s.remove(); return fail(); } ({ Biz, BizX, Scan } = k); Biz.wire(); ok(Biz); };
    s.onerror = () => { s.remove(); fail(); };
    document.head.append(s);
  }));
}
const openBiz = (...a) => loadBiz().then((B) => B.open(...a), () => toast('Der Händlerbereich konnte nicht geladen werden. Prüf die Verbindung und versuch es noch einmal.', 'alert'));
document.addEventListener('pointerdown', (e) => { if (!bizP && e.target.closest && e.target.closest('[data-biz-open], #demoAdmin')) loadBiz().catch(() => {}); }, { passive: true, capture: true });
