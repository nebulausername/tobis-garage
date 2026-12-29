/* W0 · Händlerbereich lädt erst bei Bedarf.
   06-biz, 06e-biztouch, 06f-bizx, 06g-scan und biz.css liegen in /biz.js (build.mjs baut die Datei und prüft die
   Schnittstelle). Kunden laden ihn nie; bis zum Laden antwortet ein Platzhalter („nichts offen“).
   Der Händlercode liest Kern-Werte über self.__SD (von build.mjs erzeugt, S live per Getter) und legt dort
   Biz, BizX und Scan ab. Laden beginnt schon beim Antippen von „Händlerbereich“ (Absicht erkannt). */
let Biz = { isOpen: () => false, drawerOpen: () => false, close() {}, render() {} }, BizX = null, Scan = null, bizP = null;
function loadBiz() {
  return bizP || (bizP = new Promise((ok, no) => {
    const fail = () => { bizP = null; no(new Error('Händlerbereich konnte nicht geladen werden – Verbindung prüfen.')); };
    /* §104: Seite und Händlerteil müssen aus demselben Build stammen (BIZ_SIG). Passt es nicht oder reißt die Verbindung ab: einmal am Zwischenspeicher vorbei neu holen */
    const get = (again) => {
      self.__SD = bizScope(); self.__SD.SIG = BIZ_SIG;
      const s = document.createElement('script'); s.src = BIZ_SRC + (again ? '&r=' + Date.now() : ''); s.async = true;
      s.onload = () => { const k = self.__SD; if (!k.Biz || k.BSIG !== BIZ_SIG) { s.remove(); if (!again) return get(true); if (!k.Biz) return fail(); } ({ Biz, BizX, Scan } = k); Biz.wire(); ok(Biz); };
      s.onerror = () => { s.remove(); if (again) fail(); else setTimeout(() => get(true), 600); };
      document.head.append(s);
    };
    get(false);
  }));
}
/* §95: dauert das Nachladen länger als 200 ms, zeigt das vorhandene Startbild „Dashboard wird geöffnet“ – sonst passiert sichtbar nichts */
const openBiz = (...a) => { const H = document.documentElement, slow = BizX ? 0 : setTimeout(() => H.classList.add('adm-boot'), 200);
  return (lateCss(), loadBiz()).then((B) => { clearTimeout(slow); B.open(...a); }, () => { clearTimeout(slow); H.classList.remove('adm-boot'); toast('Der Händlerbereich konnte nicht geladen werden. Prüf die Verbindung und versuch es noch einmal.', 'alert'); }); };
document.addEventListener('pointerdown', (e) => { if (!bizP && e.target.closest && e.target.closest('[data-biz-open], #demoAdmin')) loadBiz().catch(() => {}); }, { passive: true, capture: true });
/* K0 · Scanner-Kern (/scan-core.js, gebaut aus v3/scan-core.js) lädt erst, wenn ein Scanner aufgeht.
   Händler- und Kunden-Scanner nutzen denselben Kern (Kamera, Erkennung, Licht, Fehlertexte). */
let scanP = null;
function loadScanCore() {
  return scanP || (scanP = new Promise((ok, no) => {
    if (self.SDScan) return ok(self.SDScan);
    const fail = () => { scanP = null; no(Object.assign(new Error('Scanner konnte nicht geladen werden'), { name: 'Load' })); };
    const s = document.createElement('script'); s.src = SCAN_SRC; s.async = true;
    s.onload = () => (self.SDScan ? ok(self.SDScan) : (s.remove(), fail()));
    s.onerror = () => { s.remove(); fail(); };
    document.head.append(s);
  }));
}
