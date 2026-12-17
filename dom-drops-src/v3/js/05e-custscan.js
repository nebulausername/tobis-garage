/* ============================================================
   SELBST-SCAN AN DER THEKE (Kunde)
   Die Theke (Händlerbereich, Theke-Modus) zeigt den QR „SD HERE“. Die Kundin tippt in „Mein Bereich“
   oder im Abholticket auf „Scannen“ und hält das Handy darauf: Ihre offene Abholung wird als „Ist da“
   markiert, danach steht ihr Abholcode groß zum Vorzeigen da.
   Kamera und Erkennung: gemeinsamer Scanner-Kern (loadScanCore → /scan-core.js, lädt erst hier).
   Demo: „Ist da“ sieht nur der Händlerbereich auf diesem Gerät – echter Versand braucht einen Server.
   Kein Stempel per Scan: ein fester Theke-Code ließe sich abfotografieren (Stempel nur bei Übergabe).
   ============================================================ */
const HERE_QR = 'SD HERE';
/* „Ich bin da“ für eine eigene offene Abholung (gleich für Knopf und Scan) */
function checkIn(o) {
  if (!o || o.cust !== S.me || !OPEN.includes(o.status)) return false;
  if (!o.here) { o.here = Date.now(); addLog(o.code + ' · Kunde ist da'); notify('Kunde ist da · ' + o.code, o.name + ' wartet im Laden. Demo: nur auf diesem Gerät.', 'pin'); commit('orders'); }
  return true;
}
const CScan = (() => {
  let core = null, demoT = 0, hit = false, hintT = 0, wired = false;
  const dlg = () => $('#dlgScan'), isOpen = () => !!dlg() && dlg().open;
  const camOK = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && window.isSecureContext !== false;
  const live = () => !!(core && core.live());
  const getCore = () => (core ? Promise.resolve(core) : loadScanCore().then((K) => (core = core || K.create({ video: () => $('#scV'), onCodes: take, onError: fail, alive: isOpen }))));
  const tip = (t) => { const n = $('#scTip'); if (n) { n.textContent = t; n.classList.toggle('on', !!t); } };

  function view() {
    const o = activeTicket(), has = camOK();
    $('#scBody').innerHTML = `<p class="sc-lead">${o ? `Halte dein Handy auf den QR-Code an der Theke. Dann weiß der Laden, dass du für <b>${esc(o.code)}</b> da bist.` : 'Halte dein Handy auf den QR-Code an der Theke, wenn du zum Abholen da bist.'}</p>
      <div class="sc-v" id="scVw">${has ? '<video id="scV" playsinline muted aria-label="Kamerabild"></video>' : ''}
        <div class="sc-f" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
        <div class="sc-st" id="scSt">${has ? `<button class="btn btn-p" type="button" data-sc-cam>${ICON.camera}Kamera starten</button>` : `<p class="sc-no">${ICON.info}<span>Hier ist keine Kamera verfügbar. Probier den Demo-Scan.</span></p>`}</div>
        <p class="sc-tip" id="scTip" aria-hidden="true"></p>
        <button class="sc-torch" type="button" data-sc-torch hidden aria-pressed="false" aria-label="Licht">${ICON.flash}</button>
      </div>
      <div id="scR" aria-live="polite"></div>
      <div class="sc-alt">${o && !o.here ? `<button class="btn btn-sm btn-g" type="button" data-sc-here>${ICON.pin}Ohne Scan: Ich bin da</button>` : ''}<button class="btn btn-sm btn-g" type="button" data-sc-demo>${ICON.sparkle}Demo-Scan</button></div>
      <p class="sc-fine">Das Kamerabild wird nur auf diesem Gerät ausgewertet. Nichts wird hochgeladen oder gespeichert. Demo · auf diesem Gerät.</p>`;
  }
  function open() {
    if (!wired) wire();
    hit = false; view(); openDlg(dlg());
    if (camOK()) getCore().then((c) => { if (isOpen()) c.prewarm(); }, () => {});   // Kern + Worker laden, während man noch liest
    const b = dlg().querySelector('[data-sc-cam], [data-sc-demo]'); if (b) b.focus({ preventScroll: true });
  }
  function stop() { clearTimeout(demoT); demoT = 0; clearTimeout(hintT); hintT = 0; if (core) core.stop(); const v = $('#scVw'); if (v) v.classList.remove('live'); const tb = $('[data-sc-torch]'); if (tb) tb.hidden = true; }
  function fail(e) {
    stop(); const r = $('#scR'); if (!r) return;
    r.innerHTML = `<p class="sc-m bad">${self.SDScan ? SDScan.errText(e).replace('Bitte den Code eintippen.', 'Tipp unten auf „Ohne Scan: Ich bin da“.').replace('oder den Code eintippen.', 'oder unten „Ohne Scan: Ich bin da“ tippen.') : 'Scanner konnte nicht geladen werden. Verbindung prüfen – oder unten „Ohne Scan: Ich bin da“ tippen.'}</p>`;
    const st = $('#scSt'); if (st && $('#scV')) st.innerHTML = `<button class="btn btn-p" type="button" data-sc-cam>${ICON.camera}Nochmal versuchen</button>`;
  }
  async function camStart() {
    const st = $('#scSt'); if (!$('#scV') || live()) return;
    $('#scR').innerHTML = ''; if (st) st.innerHTML = '<p class="sc-wait"><i></i>Kamera startet …</p>';
    try {
      const r = await (await getCore()).start(); if (!r) return;
      if (st) st.innerHTML = ''; $('#scVw').classList.add('live'); tip('QR-Code an der Theke in den Rahmen halten');
      const tb = $('[data-sc-torch]'); if (tb) tb.hidden = !r.torch;
    } catch (e) { fail(e); }
  }
  function take(list) {
    if (hit || (!live() && !demoT)) return;
    if (list.some((x) => /^SD HERE\b/.test(x))) return got();
    if (list.length && !hintT) {
      const x = list[0];
      tip(/^SD CLUB/.test(x) ? 'Das ist eine Club-Karte – scanne den Code an der Theke' : /^SD DEMO/.test(x) ? 'Das ist ein Abholcode – den zeigst du an der Theke vor' : 'Kein Code von Sömmerda Drinks');
      hintT = setTimeout(() => { hintT = 0; if (live()) tip('QR-Code an der Theke in den Rahmen halten'); }, 2200);
    }
  }
  /* Treffer: Rahmen rastet grün ein, kurz danach das Ergebnis */
  function got() {
    hit = true; if (core) core.pause(); clearTimeout(demoT); demoT = 0; tip(''); $('#scVw').classList.add('got'); buzz(18);
    setTimeout(() => { stop(); result(); }, RM() ? 0 : 380);
  }
  function result() {
    const o = activeTicket(), r = $('#scR'); if (!r || !isOpen()) return;
    const vw = $('#scVw'); if (vw) vw.hidden = true; const alt = dlg().querySelector('.sc-alt'); if (alt) alt.hidden = true; const ld = dlg().querySelector('.sc-lead'); if (ld) ld.hidden = true;
    if (!o) {
      r.innerHTML = `<div class="sc-res"><p><b>Willkommen!</b> Du hast gerade keine offene Abholung. Bestell vorher in der App – dann reicht beim nächsten Mal ein Scan.</p><button class="btn btn-p" type="button" data-sc-shop>${ICON.bag}Tüte packen</button></div>`;
      return;
    }
    checkIn(o);
    const rd = o.status === 'ready';
    r.innerHTML = `<div class="sc-res ok${rd ? ' rd' : ''}"><p class="sc-ok">${ICON.check}<b>${rd ? 'Deine Tüte ist bereit!' : 'Der Laden weiß, dass du da bist.'}</b></p>
      <p>${rd ? 'Zeig diesen Code an der Theke:' : 'Wir packen noch (' + esc(STATUS[o.status]) + '). Halte den Code bereit:'}</p>
      <div class="sc-qr">${QR.svg('SD DEMO ' + o.code, 'QR-Code mit Abholcode ' + o.code)}</div>
      <p class="sc-code" aria-label="Abholcode ${esc(o.code.split('').join(' '))}">${esc(o.code)}</p>
      <button class="btn btn-y" type="button" data-close>Fertig</button></div>`;
    const b = r.querySelector('button'); if (b) b.focus({ preventScroll: true });
  }
  /* Demo ohne Kamera: der Theke-Code wird in den Rahmen „gehalten“ */
  function demo() {
    stop(); hit = false; $('#scR').innerHTML = ''; const st = $('#scSt'); if (st) st.innerHTML = '';
    const vw = $('#scVw'); vw.insertAdjacentHTML('beforeend', `<div class="sc-dq" aria-hidden="true">${QR.svg(HERE_QR, 'Theke-Code')}<small>Theke · Schon da?</small></div>`);
    vw.classList.add('live', 'demo'); tip('Demo · simulierter Scan, keine Kamera');
    demoT = setTimeout(() => take([HERE_QR]), RM() ? 150 : 1500);
  }
  async function torch(b) {
    if (!(core && await core.torch())) { b.hidden = true; return; }
    const on = core.torchOn(); b.setAttribute('aria-pressed', on); b.classList.toggle('on', on);
  }
  function wire() {
    wired = true; const d = dlg();
    d.addEventListener('close', () => { stop(); if (core) { core.dispose(); core = null; } });
    d.addEventListener('click', (e) => {
      const c = (s) => e.target.closest(s);
      if (c('[data-sc-cam]')) camStart();
      else if (c('[data-sc-demo]')) demo();
      else if (c('[data-sc-torch]')) torch(c('[data-sc-torch]'));
      else if (c('[data-sc-here]')) { if (checkIn(activeTicket())) { hit = true; stop(); result(); } }
      else if (c('[data-sc-shop]')) closeDlg(d, () => Pager.go(1));
    });
    /* App im Hintergrund: Kamera aus, beim Zurückkommen neu startbar */
    document.addEventListener('visibilitychange', () => { if (document.hidden && isOpen() && live()) { stop(); const st = $('#scSt'); if (st) st.innerHTML = `<button class="btn btn-p" type="button" data-sc-cam>${ICON.camera}Kamera starten</button>`; } });
  }
  return { open, isOpen };
})();
