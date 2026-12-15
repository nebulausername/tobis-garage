/* ============================================================
   SCANNER + STEMPEL-FEIER
   Kamera: BarcodeDetector, wo der Browser QR-Codes kann (Chrome Android, Safari ab 17 teils);
   sonst jsQR in einem Worker (/qr-scan.js, wird erst beim Öffnen des Scanners geladen).
   Bilder bleiben im Speicher dieses Browsers – nichts wird hochgeladen oder gespeichert.
   Stempel-Feier: nach „Übergeben“ aus Theke oder Scanner, wenn die Abholung einen Stempel gibt.
   ============================================================ */
const Scan = (() => {
  let cam = null, ret = null, eng = null, wk = null, wkErr = false, busy = 0, rid = 0, lastT = 0, nF = 0, torch = false, demoT = 0, gotT = 0, hintT = 0;
  const el = () => $('#bzScan'), isOpen = () => { const e = el(); return !!e && !e.hidden; };
  const camOK = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && window.isSecureContext !== false;
  const CODE = /SD-?\s?(\d{3,5})/i;
  const hap = (p) => { if (navigator.vibrate && S.ui.haptic) try { navigator.vibrate(p); } catch (e) { /* egal */ } };

  /* ---------- Worker (jsQR) – vorgeladen, sobald der Scanner aufgeht ---------- */
  function wkInit() {
    if (wk || wkErr || ('BarcodeDetector' in window && eng && eng.k === 'nativ')) return;
    try {
      wk = new Worker('/qr-scan.js');
      wk.onmessage = (e) => { busy = 0; const m = e.data || {}; if (m.v) take([m.v]); };
      wk.onerror = () => { wkErr = true; wk = null; busy = 0; if (cam && (!eng || eng.k === 'worker')) { camStop(); fail({ name: 'NoQR' }); } };
    } catch (e) { wkErr = true; wk = null; }
  }
  async function engine() {
    if ('BarcodeDetector' in window) {
      try { const f = BarcodeDetector.getSupportedFormats ? await BarcodeDetector.getSupportedFormats() : ['qr_code']; if (f.includes('qr_code')) return { k: 'nativ', d: new BarcodeDetector({ formats: ['qr_code'] }) }; } catch (e) { /* weiter mit Worker */ }
    }
    wkInit(); if (!wk) throw Object.assign(new Error('qr'), { name: 'NoQR' });
    return { k: 'worker' };
  }

  /* ---------- Oberfläche ---------- */
  function open() {
    const e = el(); if (!e || isOpen()) return; ret = document.activeElement; const has = camOK();
    e.innerHTML = `<div class="scan-b" role="dialog" aria-modal="true" aria-labelledby="bzScL">
      <div class="scan-h"><h3 id="bzScL">Abholcode scannen</h3><button class="bz-ib" type="button" data-scan-x aria-label="Scanner schließen">${ICON.x}</button></div>
      <div class="scan-v" id="bzScVw">${has ? '<video id="bzScV" playsinline muted aria-label="Kamerabild"></video>' : ''}
        <div class="scan-f" aria-hidden="true"><i></i><i></i><i></i><i></i><b class="scan-l"></b></div>
        <div class="scan-st" id="bzScSt">${has ? `<button class="bbtn pri" type="button" data-scan-cam>${ICON.camera}Kamera starten</button>` : `<p class="scan-no" id="bzScNo">${ICON.info}<span>Hier ist keine Kamera verfügbar. Code unten eintippen – oder den Demo-Scan ausprobieren.</span></p>`}</div>
        <p class="scan-tip" id="bzScTip" aria-hidden="true"></p>
        <button class="scan-torch" type="button" data-scan-torch hidden aria-pressed="false" aria-label="Licht">${ICON.flash}</button>
      </div>
      <div class="scan-row"><button class="bbtn scan-demo" type="button" data-scan-demo>${ICON.sparkle}Demo-Scan</button><p class="fine">Das Kamerabild wird nur in diesem Browser ausgewertet. Nichts wird hochgeladen oder gespeichert.</p></div>
      <form id="bzScF" class="bz-bar"><label class="sr" for="bzScIn">Abholcode</label><input class="b-inp" id="bzScIn" placeholder="z. B. SD-4828 oder 4828" autocomplete="off" autocapitalize="characters"><button class="bbtn pri" type="submit">${ICON.search}Prüfen</button></form>
      <div id="bzScR" aria-live="polite"></div></div>`;
    e.hidden = false; requestAnimationFrame(() => e.classList.add('on'));
    if (has && !('BarcodeDetector' in window)) wkInit();   // Worker lädt, während man noch auf „Kamera starten“ zeigt
    (e.querySelector(has ? '[data-scan-cam]' : '#bzScIn') || e).focus({ preventScroll: true });
  }
  function close() {
    const e = el(); if (!isOpen()) return; camStop(); demoStop(); e.classList.remove('on', 'live', 'got', 'demo'); e.hidden = true; e.innerHTML = '';
    if (wk) { wk.terminate(); wk = null; } eng = null;
    const r = ret; ret = null; if (r && r.isConnected) r.focus({ preventScroll: true });
  }
  const tip = (t) => { const n = $('#bzScTip'); if (n) { n.textContent = t; n.classList.toggle('on', !!t); } };
  function camStop() {
    cancelAnimationFrame(rid); clearTimeout(gotT); busy = 0; torch = false;
    if (cam) cam.getTracks().forEach((t) => t.stop()); cam = null;
    const v = $('#bzScV'); if (v) v.srcObject = null;
    const e = el(); if (e) e.classList.remove('live');
    const tb = e && e.querySelector('[data-scan-torch]'); if (tb) tb.hidden = true;
  }
  function fail(e) {
    const r = $('#bzScR'); if (!r) return;
    r.innerHTML = `<p class="scan-m bad">${e.name === 'NotAllowedError' ? 'Kamera-Zugriff wurde nicht erlaubt. In den Browser-Einstellungen für diese Seite erlauben – oder den Code eintippen.' : e.name === 'NoQR' ? 'Dieser Browser kann hier keine QR-Codes lesen. Bitte den Code eintippen.' : e.name === 'NotFoundError' ? 'Keine Kamera gefunden. Bitte den Code eintippen.' : 'Kamera nicht verfügbar (vielleicht von einer anderen App belegt). Bitte den Code eintippen.'}</p>`;
    const i = $('#bzScIn'); if (i) i.focus({ preventScroll: true });
  }
  async function camStart() {
    const v = $('#bzScV'), st = $('#bzScSt'); if (!v || cam) return;
    demoStop(); $('#bzScR').innerHTML = ''; el().classList.remove('got');
    if (st) st.innerHTML = '<p class="scan-wait"><i></i>Kamera startet …</p>';
    try {
      eng = await engine();
      cam = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      if (!isOpen()) { cam.getTracks().forEach((t) => t.stop()); cam = null; return; }
      v.srcObject = cam; await v.play();
      if (st) st.innerHTML = '';
      el().classList.add('live'); tip('QR-Code in den Rahmen halten');
      const tr = cam.getVideoTracks()[0], cap = tr && tr.getCapabilities ? tr.getCapabilities() : {};
      const tb = el().querySelector('[data-scan-torch]'); if (tb) tb.hidden = !cap.torch;
      lastT = 0; nF = 0; rid = requestAnimationFrame(loop);
    } catch (e) {
      camStop(); if (st) st.innerHTML = `<button class="bbtn pri" type="button" data-scan-cam>${ICON.camera}Nochmal versuchen</button>`; fail(e);
    }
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
    const v = $('#bzScV'); if (!cam || !v) return;
    if (busy && now - busy > 1500) busy = 0;   // Worker hängt? Nächstes Bild nehmen
    if (!busy && now - lastT > 110 && v.readyState >= 2) {
      lastT = now; nF++; busy = now;
      if (eng.k === 'nativ') eng.d.detect(v).then((r) => { busy = 0; take(r.map((x) => x.rawValue)); }, () => { busy = 0; });
      else { const im = grab(v); if (im && wk) wk.postMessage({ b: im.data.buffer, w: im.width, h: im.height, inv: nF % 4 === 0 }, [im.data.buffer]); else busy = 0; }
    }
    if (cam) rid = requestAnimationFrame(loop);
  }
  function take(list) {
    if (!cam && !demoT) return;
    const hit = list.find((x) => CODE.test(x));
    if (hit) return got(hit);
    if (list.length && !hintT) { tip(/^SD CLUB/.test(list[0]) ? 'Das ist die Club-Karte – bitte den Abholcode zeigen' : 'Kein Abholcode von Sömmerda Drinks'); hintT = setTimeout(() => { hintT = 0; if (cam) tip('QR-Code in den Rahmen halten'); }, 2200); }
  }
  /* Treffer: Rahmen rastet grün ein, kurz danach das Ergebnis */
  function got(raw) {
    const e0 = el(); if (!e0 || e0.classList.contains('got')) return;
    cancelAnimationFrame(rid); clearTimeout(demoT); demoT = 0; tip(''); const e = el(); e.classList.add('got'); hap(18);
    gotT = setTimeout(() => { camStop(); found(raw); }, RM() ? 0 : 380);
  }
  function found(raw) {
    const m = CODE.exec(raw), c = Biz.checkCode(m ? m[1] : raw), r = $('#bzScR'); if (!r) return;
    if (c.o && !c.ok) hap([20, 60, 20]);
    r.innerHTML = `<div class="scan-res ${c.ok ? 'ok' : c.o ? 'warn' : 'bad'}"><p>${esc(c.msg)}</p>${c.o ? `<div class="oc-a">${c.ok ? `<button type="button" class="thk-go hold" data-os="${c.o.id}|done">${ICON.check}Halten zum Übergeben</button>` : ''}<button class="bbtn" type="button" data-scan-open="${c.o.id}">Bestellung öffnen</button></div>` : ''}${!c.ok ? nextBtn() : ''}</div>`;
    const b = r.querySelector('button'); if (b) b.focus({ preventScroll: true });
  }
  const nextBtn = () => `<button class="bbtn" type="button" data-scan-next>${ICON.refresh}Nächsten Code scannen</button>`;
  function next() {
    const e = el(); if (!e) return; e.classList.remove('got', 'demo'); $('#bzScR').innerHTML = ''; const dq = $('#bzScDq'); if (dq) dq.remove();
    if ($('#bzScV')) camStart(); else { const i = $('#bzScIn'); if (i) { i.value = ''; i.focus({ preventScroll: true }); } }
  }

  /* ---------- Demo-Scan: abholbereite Demo-Bestellung, QR wird in den Rahmen „gehalten“ ---------- */
  function demoStop() { clearTimeout(demoT); demoT = 0; const dq = $('#bzScDq'); if (dq) dq.remove(); const e = el(); if (e) e.classList.remove('demo'); }
  function demoOrder() {
    const ok = (o) => o.status === 'ready' && !o.adult && !o.stamp && o.totals.eligible >= S.settings.stampMin && custRef(o.cust);
    const ex = S.orders.find((o) => ok(o) && o.src === 'scan-demo') || S.orders.find(ok); if (ex) return ex;
    const req = S.settings.stampsReq, C = S.cust.filter((c) => c.stamps < req - 1), c = C.length ? C[Math.floor(Math.random() * C.length)] : S.cust[0];
    const P = products().filter((p) => p.active && !p.adult && p.category !== 'vape' && avail(p.id) >= 3).sort(() => Math.random() - .5);
    const L = []; for (const p of P) { L.push({ id: p.id, qty: 1 + (L.length % 2) }); if (price(L.map((l) => ({ price: prod(l.id).priceInCents, qty: l.qty, dep: 0, ex: false }))).eligible >= S.settings.stampMin + 200 || L.length >= 5) break; }
    try {
      const o = placeOrder({ lines: L, pickup: nextSlot(), name: c.name, custId: c.id, src: 'scan-demo' });
      ['accepted', 'preparing', 'ready'].forEach((s) => setStatus(o.id, s, 'Demo-Scan'));
      if (!ok(o)) { setStatus(o.id, 'cancelled', 'Demo-Scan'); return null; }
      addLog('Demo-Scan: Bestellung ' + o.code + ' für ' + c.name + ' angelegt'); commit('orders', 'stock'); return o;
    } catch (e) { return null; }
  }
  function demo() {
    const e = el(); if (!e) return; camStop(); demoStop(); clearTimeout(gotT); e.classList.remove('got'); $('#bzScR').innerHTML = '';
    const o = demoOrder(); if (!o) { $('#bzScR').innerHTML = '<p class="scan-m bad">Demo-Scan gerade nicht möglich (zu wenig Bestand).</p>'; return; }
    const st = $('#bzScSt'); if (st) st.innerHTML = '';
    $('#bzScVw').insertAdjacentHTML('beforeend', `<div class="scan-dq" id="bzScDq" aria-hidden="true"><div class="scan-ph"><b>Abholkarte</b>${QR.svg('SD DEMO ' + o.code, 'Demo-QR ' + o.code)}<small>${esc(o.code)} · ${esc(first(o.name))}</small></div></div>`);
    e.classList.add('demo', 'live'); tip('Demo · simulierter Scan, keine Kamera');
    demoT = setTimeout(() => take(['SD DEMO ' + o.code]), RM() ? 150 : 1700);
  }

  /* ---------- Licht (Taschenlampe), wo die Kamera es anbietet ---------- */
  async function torchToggle(b) {
    const tr = cam && cam.getVideoTracks()[0]; if (!tr) return;
    try { await tr.applyConstraints({ advanced: [{ torch: !torch }] }); torch = !torch; b.setAttribute('aria-pressed', torch); b.classList.toggle('on', torch); } catch (e) { b.hidden = true; }
  }

  /* ---------- Stempel-Feier ---------- */
  const MSG = [
    'Glückwunsch, {n}! Du hast einen Stempel bekommen. Bis bald!',
    'Zack – Stempel drauf! Danke, {n}, bis zum nächsten Mal.',
    'Schön, dass du da warst, {n}! Dein Stempel ist sicher.',
    '{n}, du sammelst wie ein Profi. Bis bald!',
    'Ein Stempel mehr für dich, {n}! Lass es dir schmecken.',
    'Läuft bei dir, {n}! Frischer Stempel auf der Karte.',
    'Danke für deinen Besuch, {n}! Wir sehen uns.',
    'Frisch gestempelt, {n}! Genieß deine Snacks – bis bald.',
    'Stark, {n}! Noch {r} und der Gratis-Snack gehört dir.',
    'Stempel Nummer {k}, {n}! Bis zum nächsten Mal.',
    'Mega, {n}! Deine Karte füllt sich. Bis bald!',
    'Hat Spaß gemacht, {n}! Stempel ist drauf – komm bald wieder.'
  ];
  const FULL = [
    'Karte voll, {n}! Dein Gratis-Snack wartet auf dich.',
    'Jackpot, {n}! Alle {q} Stempel geschafft – Prämie freigeschaltet.',
    'Geschafft, {n}! Beim nächsten Mal gibt’s was gratis.',
    'Volle Karte, volle Freude, {n}! Bis ganz bald.'
  ];
  /* Nachrichten-Beutel: jede kommt einmal dran, bevor sich etwas wiederholt (auch über Neuladen hinweg) */
  const BAG = 'sd-stmsg';
  function pick(full) {
    const L = full ? FULL : MSG, key = full ? 'f' : 'm'; let b = {};
    try { b = JSON.parse(localStorage.getItem(BAG)) || {}; } catch (e) { b = {}; }
    let q = Array.isArray(b[key]) ? b[key].filter((i) => Number.isInteger(i) && i >= 0 && i < L.length) : [];
    if (!q.length) { q = L.map((_, i) => i).sort(() => Math.random() - .5); if (q.length > 1 && q[0] === b[key + 'l']) q.push(q.shift()); }
    const i = q.shift(); b[key] = q; b[key + 'l'] = i;
    try { localStorage.setItem(BAG, JSON.stringify(b)); } catch (e) { /* privat: dann eben zufällig */ }
    return L[i];
  }
  const MARK = (r) => `<svg class="stp-m" viewBox="0 0 64 64" style="--r:${r}deg" aria-hidden="true"><circle cx="32" cy="32" r="27" fill="none" stroke="currentColor" stroke-width="3.2" stroke-dasharray="58 3 34 2 70 4"/><circle cx="32" cy="32" r="21.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M32 13.5l2.2 4.6 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5-3.7-3.4 5-.6z" fill="currentColor"/><text x="32" y="45" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="15" fill="currentColor" letter-spacing=".5">SD</text></svg>`;
  const TOOL = '<svg class="stp-tool" viewBox="0 0 120 130" aria-hidden="true"><defs><linearGradient id="stpH" x1="0" x2="1"><stop offset="0" stop-color="#4b23c9"/><stop offset=".5" stop-color="#7a54ff"/><stop offset="1" stop-color="#3a1aa3"/></linearGradient><linearGradient id="stpB" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff4d6a"/><stop offset="1" stop-color="#b3122d"/></linearGradient></defs><ellipse cx="60" cy="22" rx="22" ry="18" fill="url(#stpH)"/><ellipse cx="54" cy="16" rx="7" ry="4" fill="#fff" opacity=".35"/><path d="M50 36h20l5 42H45z" fill="url(#stpH)"/><rect x="18" y="76" width="84" height="26" rx="8" fill="url(#stpB)"/><rect x="24" y="100" width="72" height="12" rx="3" fill="#2a0b14"/><rect x="26" y="80" width="40" height="5" rx="2.5" fill="#fff" opacity=".3"/></svg>';
  let fxT = 0, fxRet = null;
  const fxEl = () => $('#bzStamp'), fxOn = () => { const e = fxEl(); return !!e && !e.hidden; };
  function fx(o) {
    const c = custRef(o.cust), host = fxEl(); if (!c || !host) return false;
    const q = S.settings.stampsReq, k = Math.min(q, c.stamps), full = k >= q, n = first(o.name) || 'du';
    const txt = pick(full).replace(/\{n\}/g, n).replace(/\{k\}/g, k).replace(/\{q\}/g, q).replace(/\{r\}/g, q - k);
    const slots = Array.from({ length: q }, (_, i) => `<span class="stp-s${i < k - 1 ? ' on' : i === k - 1 ? ' new' : ''}">${i < k ? MARK(((i * 37) % 21) - 10) : '<i>' + (i + 1) + '</i>'}${i === k - 1 && !RM() ? TOOL + '<b class="stp-ink"></b>' : ''}</span>`).join('');
    fxRet = document.activeElement;
    host.innerHTML = `<canvas class="stp-fx" id="bzStFx" aria-hidden="true"></canvas><div class="stp-b${full ? ' full' : ''}" role="dialog" aria-modal="true" aria-labelledby="bzStH" aria-describedby="bzStP">
      <p class="stp-kick">${full ? ICON.gift + 'Karte voll' : ICON.star + 'Stempel ' + k + ' von ' + q}</p>
      <div class="stp-card"><div class="stp-top"><b>Sömmerda Drinks · Club</b><span>${esc(o.name)}</span></div><div class="stp-g" style="--n:${q}">${slots}</div></div>
      <h2 id="bzStH">${esc(txt)}</h2>
      <p class="stp-p" id="bzStP">${full ? 'Prämie freigeschaltet – einlösbar bei der nächsten Abholung.' : 'Noch ' + (q - k) + (q - k === 1 ? ' Stempel' : ' Stempel') + ' bis zum Gratis-Snack.'}</p>
      <button class="bbtn pri stp-go" type="button" data-stp-x>${isOpen() ? 'Nächsten Code scannen' : 'Weiter'}</button>
      <small class="stp-f">Demo · auf diesem Gerät</small><i class="stp-bar" aria-hidden="true"></i></div>`;
    host.hidden = false; void host.offsetWidth; host.classList.add('on');
    const cv2 = $('#bzStFx');
    if (!RM()) { setTimeout(() => { hap([10, 40, 26]); const b = host.querySelector('.stp-card'); if (b) b.classList.add('thud'); }, 1020); setTimeout(() => { if (fxOn()) confetti(cv2); }, 1060); }
    setTimeout(() => { const b = host.querySelector('[data-stp-x]'); if (b && fxOn()) b.focus({ preventScroll: true }); }, RM() ? 30 : 1300);
    clearTimeout(fxT); fxT = setTimeout(() => fxClose(), RM() ? 9000 : 10000);
    return true;
  }
  function fxClose(goNext) {
    const host = fxEl(); if (!fxOn()) return; clearTimeout(fxT); host.classList.remove('on');
    setTimeout(() => { host.hidden = true; host.innerHTML = ''; }, RM() ? 0 : 220);
    if (goNext && isOpen()) next(); else { const r = fxRet; fxRet = null; if (r && r.isConnected) r.focus({ preventScroll: true }); }
  }
  /* Warum kein Stempel? Ehrlich und kurz */
  const noStamp = (o) => !custRef(o.cust) ? 'Kein Stempel: Bestellung ohne Club-Konto.' : o.totals.eligible < S.settings.stampMin ? 'Kein Stempel: Stempel gibt es ab ' + eur(S.settings.stampMin) + ' Bestellwert (ohne Pfand und 18+-Artikel).' : 'Kein Stempel: für diese Bestellung schon vergeben.';
  /* Aus Biz.status nach „Übergeben“: Feier nur an der Theke oder im Scanner (dort steht das Tablet zur Kundschaft) */
  function handed(o, r) {
    if (!(isOpen() || BizX.thkOn())) return;
    if (isOpen()) { const res = $('#bzScR'); if (res) res.innerHTML = `<div class="scan-res ok"><p>✓ ${esc(o.code)} übergeben${r.stamped ? ' · Stempel vergeben' : ''}.</p>${r.stamped ? '' : `<small class="scan-ns">${noStamp(o)}</small>`}${nextBtn()}</div>`; }
    if (r.stamped) fx(o);
  }

  /* ---------- Ereignisse ---------- */
  function click(c) {
    let b;
    if (c('[data-stp-x]')) { fxClose(true); return true; }
    if (c('#bzStamp')) { fxClose(); return true; }
    if (c('[data-scan-x]') || (c('#bzScan') && !c('.scan-b'))) { close(); return true; }
    if (c('[data-scan-cam]')) { camStart(); return true; }
    if (c('[data-scan-demo]')) { demo(); return true; }
    if (c('[data-scan-next]')) { next(); return true; }
    if ((b = c('[data-scan-torch]'))) { torchToggle(b); return true; }
    if ((b = c('[data-scan-open]'))) { const id = b.dataset.scanOpen; close(); BizX.thk(false); if (Biz.V.page !== 'orders') Biz.go('orders'); Biz.drawer('order', id); return true; }
    if (c('[data-scan]')) { open(); return true; }
    return false;
  }
  function esc2() { if (fxOn()) { fxClose(); return true; } if (isOpen()) { close(); return true; } return false; }
  return { open, close, isOpen, click, found, camStop, handed, fx, fxOn, esc: esc2, pick, MSG, FULL };
})();
