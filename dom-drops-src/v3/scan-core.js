/* ============================================================
   SCANNER-KERN (K0) · gemeinsam für Händler- und Kunden-Scanner
   Wird von build.mjs als eigene Datei /scan-core.js?v=<hash> gebaut und erst beim Öffnen eines Scanners
   geladen (loadScanCore() im Kern). Enthält nur Kamera, Erkennung und Licht – keine Oberfläche, keine
   App-Daten. Erkennung: BarcodeDetector, wo der Browser QR kann; sonst jsQR im Worker (/qr-scan.js).
   Das Kamerabild bleibt in diesem Browser: nichts wird hochgeladen oder gespeichert.
   ============================================================ */
self.SDScan = (() => {
  'use strict';
  const camOK = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && window.isSecureContext !== false;
  const ERR = {
    NotAllowedError: 'Kamera-Zugriff wurde nicht erlaubt. In den Browser-Einstellungen für diese Seite erlauben – oder den Code eintippen.',
    NoQR: 'Dieser Browser kann hier keine QR-Codes lesen. Bitte den Code eintippen.',
    NotFoundError: 'Keine Kamera gefunden. Bitte den Code eintippen.',
    _: 'Kamera nicht verfügbar (vielleicht von einer anderen App belegt). Bitte den Code eintippen.'
  };
  const errText = (e) => ERR[e && e.name] || ERR._;

  /* o.video(): aktuelles <video>; o.onCodes(liste): erkannte Inhalte; o.onError(e): Engine fällt aus; o.alive(): Scanner noch offen? */
  function create(o) {
    let cam = null, eng = null, wk = null, wkErr = false, busy = 0, rid = 0, lastT = 0, nF = 0, torchOn = false;
    function wkInit() {
      if (wk || wkErr) return;
      try {
        wk = new Worker('/qr-scan.js');
        wk.onmessage = (e) => { busy = 0; const m = e.data || {}; if (m.v && cam) o.onCodes([m.v]); };
        wk.onerror = () => { wkErr = true; wk = null; busy = 0; if (cam && (!eng || eng.k === 'worker')) { stop(); o.onError({ name: 'NoQR' }); } };
      } catch (e) { wkErr = true; wk = null; }
    }
    async function engine() {
      if ('BarcodeDetector' in window) {
        try { const f = BarcodeDetector.getSupportedFormats ? await BarcodeDetector.getSupportedFormats() : ['qr_code']; if (f.includes('qr_code')) return { k: 'nativ', d: new BarcodeDetector({ formats: ['qr_code'] }) }; } catch (e) { /* weiter mit Worker */ }
      }
      wkInit(); if (!wk) throw Object.assign(new Error('qr'), { name: 'NoQR' });
      return { k: 'worker' };
    }
    /* Quadratischer Ausschnitt aus der Bildmitte, auf höchstens 480 px verkleinert → jsQR braucht so 10–40 ms */
    const cv = document.createElement('canvas'); let cx = null;
    function grab(v) {
      const vw = v.videoWidth, vh = v.videoHeight; if (!vw || !vh) return null;
      const s = Math.round(Math.min(vw, vh) * .86), n = Math.min(480, s);
      if (cv.width !== n) { cv.width = cv.height = n; cx = null; }
      cx = cx || cv.getContext('2d', { willReadFrequently: true });
      cx.drawImage(v, (vw - s) / 2, (vh - s) / 2, s, s, 0, 0, n, n);
      return cx.getImageData(0, 0, n, n);
    }
    function loop(now) {
      const v = o.video(); if (!cam || !v) return;
      if (busy && now - busy > 1500) busy = 0;   // Worker hängt? Nächstes Bild nehmen
      if (!busy && now - lastT > 110 && v.readyState >= 2) {
        lastT = now; nF++; busy = now;
        if (eng.k === 'nativ') eng.d.detect(v).then((r) => { busy = 0; if (cam) o.onCodes(r.map((x) => x.rawValue)); }, () => { busy = 0; });
        else { const im = grab(v); if (im && wk) wk.postMessage({ b: im.data.buffer, w: im.width, h: im.height, inv: nF % 4 === 0 }, [im.data.buffer]); else busy = 0; }
      }
      if (cam) rid = requestAnimationFrame(loop);
    }
    /* Startet Kamera + Erkennung. Ergebnis: { torch: Licht verfügbar, engine } oder null (Scanner inzwischen zu). Wirft bei Kamera-Fehlern. */
    async function start() {
      const v = o.video(); if (!v || cam) return null;
      try {
        eng = await engine();
        cam = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
        if (o.alive && !o.alive()) { stop(); return null; }
        v.srcObject = cam; await v.play();
      } catch (e) { stop(); throw e; }
      const tr = cam.getVideoTracks()[0], cap = tr && tr.getCapabilities ? tr.getCapabilities() : {};
      lastT = 0; nF = 0; rid = requestAnimationFrame(loop);
      return { torch: !!cap.torch, engine: eng.k };
    }
    /* Treffer: Erkennung anhalten, Bild bleibt stehen, bis stop() */
    const pause = () => { cancelAnimationFrame(rid); };
    function stop() {
      cancelAnimationFrame(rid); busy = 0; torchOn = false;
      if (cam) cam.getTracks().forEach((t) => t.stop()); cam = null;
      const v = o.video(); if (v) v.srcObject = null;
    }
    function dispose() { stop(); if (wk) { wk.terminate(); wk = null; } eng = null; }
    /* Licht umschalten; false = geht nicht (Knopf ausblenden) */
    async function torch() {
      const tr = cam && cam.getVideoTracks()[0]; if (!tr) return false;
      try { await tr.applyConstraints({ advanced: [{ torch: !torchOn }] }); torchOn = !torchOn; return true; } catch (e) { return false; }
    }
    return { start, stop, pause, dispose, torch, torchOn: () => torchOn, live: () => !!cam,
      /* Worker vorladen, während man noch auf „Kamera starten“ zeigt */
      prewarm: () => { if (!('BarcodeDetector' in window)) wkInit(); } };
  }
  return { create, camOK, errText };
})();
