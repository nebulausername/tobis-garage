/* ============================================================
   SCANNER + STEMPEL-FEIER
   Kamera, Erkennung und Licht kommen aus dem gemeinsamen Scanner-Kern (v3/scan-core.js → /scan-core.js, lädt erst
   beim Öffnen über loadScanCore()). Hier liegt nur die Händler-Oberfläche: Club-Karte oder Gutschein erkennen, Demo-Scan, Stempel-Feier.
   Bilder bleiben im Speicher dieses Browsers – nichts wird hochgeladen oder gespeichert.
   Stempel-Feier: nach „Einkauf buchen“ an der Theke, wenn der Einkauf einen Stempel gibt.
   ============================================================ */
const Scan = (() => {
  let core = null, ret = null, demoT = 0, gotT = 0, hintT = 0;
  const el = () => $('#bzScan'), isOpen = () => { const e = el(); return !!e && !e.hidden; };
  const camOK = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && window.isSecureContext !== false;
  const CODE = /^SD (CLUB|RW|DEMO) |^SD-?\s?\d{3,5}|EK-?\s?\d{3,6}/i;
  const hap = buzz;
  const live = () => !!(core && core.live());
  /* Scanner-Kern laden (einmal je geöffnetem Scanner eine Instanz) */
  const getCore = () => (core ? Promise.resolve(core) : loadScanCore().then((K) => (core = core || K.create({ video: () => $('#bzScV'), onCodes: take, onError: fail, alive: isOpen }))));

  /* ---------- Oberfläche ---------- */
  function open() {
    const e = el(); if (!e || isOpen()) return; ret = document.activeElement; const has = camOK();
    e.innerHTML = `<div class="scan-b" role="dialog" aria-modal="true" aria-labelledby="bzScL">
      <div class="scan-h"><h3 id="bzScL">Club-Karte scannen</h3><button class="bz-ib" type="button" data-scan-x aria-label="Scanner schließen">${ICON.x}</button></div>
      <div class="scan-v" id="bzScVw">${has ? '<video id="bzScV" playsinline muted aria-label="Kamerabild"></video>' : ''}
        <div class="scan-f" aria-hidden="true"><i></i><i></i><i></i><i></i><b class="scan-l"></b></div>
        <div class="scan-st" id="bzScSt">${has ? `<button class="bbtn pri" type="button" data-scan-cam>${ICON.camera}Kamera starten</button>` : `<p class="scan-no" id="bzScNo">${ICON.info}<span>Hier ist keine Kamera verfügbar. Code unten eintippen – oder den Demo-Scan ausprobieren.</span></p>`}</div>
        <p class="scan-tip" id="bzScTip" aria-hidden="true"></p>
        <button class="scan-torch" type="button" data-scan-torch hidden aria-pressed="false" aria-label="Licht">${ICON.flash}</button>
      </div>
      <div class="scan-row"><button class="bbtn scan-demo" type="button" data-scan-demo>${ICON.sparkle}Demo-Scan</button><p class="fine">Das Kamerabild wird nur in diesem Browser ausgewertet. Nichts wird hochgeladen oder gespeichert.</p></div>
      <form id="bzScF" class="bz-bar"><label class="sr" for="bzScIn">Code</label><input class="b-inp" id="bzScIn" placeholder="z. B. SD CLUB 1042 oder EK-4831" autocomplete="off" autocapitalize="characters"><button class="bbtn pri" type="submit">${ICON.search}Prüfen</button></form>
      <div id="bzScR" aria-live="polite"></div></div>`;
    e.hidden = false; requestAnimationFrame(() => e.classList.add('on'));
    if (has) getCore().then((c) => { if (isOpen()) c.prewarm(); }, () => {});   // Kern + Worker laden, während man noch auf „Kamera starten“ zeigt
    (e.querySelector(has ? '[data-scan-cam]' : '#bzScIn') || e).focus({ preventScroll: true });
  }
  function close() {
    const e = el(); if (!isOpen()) return; A = null; camStop(); demoStop(); e.classList.remove('on', 'live', 'got', 'demo'); e.hidden = true; e.innerHTML = '';
    if (core) { core.dispose(); core = null; }
    const r = ret; ret = null; if (r && r.isConnected) r.focus({ preventScroll: true });
  }
  const tip = (t) => { const n = $('#bzScTip'); if (n) { n.textContent = t; n.classList.toggle('on', !!t); } };
  function camStop() {
    clearTimeout(gotT); if (core) core.stop();
    const e = el(); if (e) e.classList.remove('live');
    const tb = e && e.querySelector('[data-scan-torch]'); if (tb) tb.hidden = true;
  }
  function fail(e) {
    const r = $('#bzScR'); if (!r) return;
    r.innerHTML = `<p class="scan-m bad">${self.SDScan ? SDScan.errText(e) : 'Scanner konnte nicht geladen werden. Verbindung prüfen – oder den Code eintippen.'}</p>`;
    const i = $('#bzScIn'); if (i) i.focus({ preventScroll: true });
  }
  async function camStart() {
    const v = $('#bzScV'), st = $('#bzScSt'); if (!v || live()) return;
    demoStop(); $('#bzScR').innerHTML = ''; el().classList.remove('got');
    if (st) st.innerHTML = '<p class="scan-wait"><i></i>Kamera startet …</p>';
    try {
      const r = await (await getCore()).start(); if (!r) return;
      if (st) st.innerHTML = '';
      el().classList.add('live'); tip('QR-Code in den Rahmen halten');
      const tb = el().querySelector('[data-scan-torch]'); if (tb) tb.hidden = !r.torch;
    } catch (e) {
      camStop(); if (st) st.innerHTML = `<button class="bbtn pri" type="button" data-scan-cam>${ICON.camera}Nochmal versuchen</button>`; fail(e);
    }
  }
  function take(list) {
    if (!live() && !demoT) return;
    const hit = list.find((x) => CODE.test(String(x).trim()));
    if (hit) return got(hit);
    if (list.length && !hintT) { tip(/^SD HERE/.test(list[0]) ? 'Alter Theken-Code – bitte den Club-Pass vom Handy scannen' : 'Kein Code von Sömmerda Drinks'); hintT = setTimeout(() => { hintT = 0; if (live()) tip('QR-Code in den Rahmen halten'); }, 2200); }
  }
  /* Treffer: Rahmen rastet grün ein, kurz danach das Ergebnis */
  function got(raw) {
    const e0 = el(); if (!e0 || e0.classList.contains('got')) return;
    if (core) core.pause(); clearTimeout(demoT); demoT = 0; tip(''); const e = el(); e.classList.add('got'); hap(18);
    gotT = setTimeout(() => { camStop(); found(raw); }, RM() ? 0 : 380);
  }
  function found(raw) {
    const c = Biz.codeInfo(raw), r = $('#bzScR'); if (!r) return;
    if (c.ok && c.k === 'club') { r.innerHTML = ''; sheet(c.c.id); return; }
    if (!c.ok) hap([20, 60, 20]);
    const act = c.k === 'club' ? `<button type="button" class="bbtn pri" data-scan-buy="${esc(c.c.id)}">${ICON.receipt}Einkauf buchen</button>` : c.k === 'rw' ? `<button type="button" class="bbtn ok" data-scan-rw="${esc(c.v.id)}">${ICON.gift}Zum Einlösen</button>` : c.k === 'buy' ? `<button class="bbtn" type="button" data-scan-open="${esc(c.o.id)}">Einkauf öffnen</button>` : '';
    r.innerHTML = `<div class="scan-res ${c.ok ? 'ok' : c.warn ? 'warn' : 'bad'}"><p>${esc(c.msg)}</p>${act ? `<div class="oc-a">${act}</div>` : ''}${nextBtn()}</div>`;
    const b = r.querySelector('button'); if (b) b.focus({ preventScroll: true });
  }
  const nextBtn = () => `<button class="bbtn" type="button" data-scan-next>${ICON.refresh}Nächsten Code scannen</button>`;
  function next() {
    const e = el(); if (!e) return; saDrop(); e.classList.remove('got', 'demo'); $('#bzScR').innerHTML = ''; const dq = $('#bzScDq'); if (dq) dq.remove();
    if ($('#bzScV')) camStart(); else { const i = $('#bzScIn'); if (i) { i.value = ''; i.focus({ preventScroll: true }); } }
  }

  /* ---------- Betrag-Fenster: nach dem Scan direkt im Scanner, Zifferntasten wie an der Kasse ---------- */
  let A = null;
  const eurN = (c) => (c / 100).toFixed(2).replace('.', ',');
  const eurS = (c) => (c % 100 ? eurN(c) : String(c / 100)) + '\u00a0€';
  const BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 6H9l-6 6 6 6h12zM17 10l-4 4M13 10l4 4"/></svg>';
  /* Lage auf der Stufen-Leiste: Schwellen bei 25 %, 50 % und 85 % */
  function pos(c) { const [a, b, d] = S.settings.fxTiers, e = d * 1.5; return Math.min(1, c <= a ? c / a * .25 : c <= b ? .25 + (c - a) / (b - a) * .25 : c <= d ? .5 + (c - b) / (d - b) * .35 : .85 + Math.min(1, (c - d) / (e - d)) * .15); }
  const saOn = () => !!(A && $('#bzSa'));
  function sheet(cid) {
    const c = cust(cid), cr = custRef(cid), b = el() && el().querySelector('.scan-b'); if (!c || !b) return;
    saDrop(); camStop();
    A = { cid, amt: 0, ex: 0, f: 'amt', tier: 0, vid: null };
    const VS = validVs(cid);
    const q = S.settings.stampsReq, k = Math.min(q, cr ? cr.stamps : 0), T = S.settings.fxTiers;
    b.insertAdjacentHTML('beforeend', `<div class="sa" id="bzSa" role="group" aria-labelledby="bzSaN">
      <div class="sa-h"><span class="sa-av" aria-hidden="true">${esc((first(c.name) || '?')[0].toUpperCase())}</span><span class="sa-n"><b id="bzSaN">${esc(c.name)}</b><small>Nr. ${esc(c.no)}<span class="sa-st"> · ${k}/${q} Stempel</span>${cid === S.me ? (COINS() ? ' · ' + kkBal() + ' Coins' : '') + (S.wk ? ' · ' + num(ptsBal()) + ' Punkte' : '') : ''}</small></span><span class="sa-dots" aria-hidden="true">${Array.from({ length: q }, (_, i) => `<i${i < k ? ' class="on"' : ''}></i>`).join('')}</span><button class="bz-ib" type="button" data-sa-x aria-label="Zurück zum Scanner">${ICON.x}</button></div>
      <div class="sa-v"><button type="button" class="sa-f on" data-sa-f="amt" aria-pressed="true"><small>Betrag</small><b><span id="bzSaA">0,00</span>\u00a0€</b></button><button type="button" class="sa-f sa-fx" data-sa-f="ex" aria-pressed="false"><small>davon Vape/Pfand</small><b><span id="bzSaE">0,00</span>\u00a0€</b></button></div>
      <div class="sa-bar" aria-hidden="true"><span class="sa-trk"><i></i><b></b></span>${T.map((t, i) => `<em style="left:${(pos(t) * 100).toFixed(1)}%" data-m="${t}">${[ICON.star, IC_RUHM, ICON.crown][i]}${eurS(t)}</em>`).join('')}</div>
      <div class="sa-rw${COINS() ? '' : ' nc'}" aria-hidden="true"><span class="sa-t sa-tf"><i id="bzSaTi"></i><b id="bzSaTn">Basis</b><small>Feier</small></span><span class="sa-t sa-ts"><i>${ICON.star}</i><b id="bzSaS">–</b><small>Stempel</small></span>${COINS() ? `<span class="sa-t sa-tc"><i>${capSVG('')}</i><b id="bzSaC">0</b><small>Coins</small></span>` : ''}<span class="sa-t sa-tp"><i>${IC_RUHM}</i><b id="bzSaP">0</b><small>Punkte</small></span></div>
      ${VS.length ? `<div class="sa-vs" role="group" aria-label="Gutschein anrechnen">${VS.map((v) => `<button type="button" class="sa-vc k-${esc(v.kind)}" data-sa-v="${esc(v.id)}" aria-pressed="false"><b>${v.kind === 'card' ? 'Gratis-Snack' : '−' + eTag(vVal(v))}</b><small>${esc(VKIND[v.kind] || 'Gutschein')}${v.kind === 'card' ? ' · bis ' + eTag(vVal(v)) : vMinOf(v) ? ' · ab ' + eTag(vMinOf(v)) : ''}</small></button>`).join('')}</div>` : ''}
      <p class="sa-pv" id="bzSaPv" aria-live="polite"></p>
      <div class="sa-q">${[500].concat(T).map((x) => `<button type="button" data-sa-q="${x}" class="t${fxTier(x)}">${eurS(x)}</button>`).join('')}</div>
      <div class="sa-pad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', 'del'].map((x) => `<button type="button" data-sa-k="${x}"${x === 'del' ? ' aria-label="Ziffer löschen"' : ''}>${x === 'del' ? BACK : x}</button>`).join('')}</div>
      <button type="button" class="bbtn pri sa-go" data-sa-go disabled></button></div>`);
    b.classList.add('sa-on'); b.scrollTop = 0;
    const sa = $('#bzSa');
    sa.addEventListener('keydown', (e) => {
      if (/^[0-9]$/.test(e.key)) saKey(e.key); else if (e.key === 'Backspace') saKey('del'); else if (e.key === 'Enter' && !e.target.closest('[data-sa-go],[data-sa-x],[data-sa-f]')) saGo(); else if (e.key === ',' || e.key === '.') saKey('00'); else return;
      e.preventDefault(); e.stopPropagation();
    });
    saDraw(); hap(12);
    const k1 = sa.querySelector('[data-sa-k="1"]'); if (k1) k1.focus({ preventScroll: true });
  }
  function saDraw(pop) {
    const s = $('#bzSa'); if (!s || !A) return;
    const v = Math.max(0, A.amt - A.ex), t = fxTier(v), bad = A.ex > A.amt, min = S.settings.stampMin, cr = custRef(A.cid), q = S.settings.stampsReq, today = stampedToday(A.cid);
    const V = A.vid ? S.vouchers.find((x) => x.id === A.vid) : null, short = !!V && v < vMinOf(V), vou = V && !short ? Math.min(vVal(V), v) : 0, paid = v - vou;
    const stamp = paid >= min && !today, full = stamp && cr && cr.stamps + 1 >= q, coins = Math.floor(v * KK_PER_EURO / 100);
    s.querySelectorAll('[data-sa-v]').forEach((b) => { const on = b.dataset.saV === A.vid; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    roll($('#bzSaA'), eurN(A.amt)); $('#bzSaE').textContent = eurN(A.ex);
    const pts = buyPts(v), g = !A.amt || bad ? null : nextGoal(v, today), set = (id, x) => { const n = $(id); if (n && n.textContent !== String(x)) { n.textContent = x; if (pop && !RM()) { const t0 = n.closest('.sa-t'); t0.classList.remove('up'); void t0.offsetWidth; t0.classList.add('up'); } } };
    set('#bzSaTn', full ? 'Karte voll' : FX_TIER[t]); $('#bzSaTi').innerHTML = full ? ICON.gift : [ICON.check, ICON.star, ICON.flash, ICON.crown][t];
    set('#bzSaS', stamp ? '+1' : today ? '✓' : '–'); if (COINS()) set('#bzSaC', '+' + coins); set('#bzSaP', '+' + pts);
    s.querySelector('.sa-ts').classList.toggle('on', stamp); s.querySelector('.sa-tp').classList.toggle('on', pts > BUY_PTS[0]);
    s.style.setProperty('--p', pos(v).toFixed(3)); s.dataset.t = full ? 3 : t; s.classList.toggle('zero', !A.amt);
    s.querySelectorAll('.sa-bar em').forEach((m) => m.classList.toggle('on', v >= +m.dataset.m));
    /* Ziel-Hinweis: zum Weitersagen an der Theke („Noch 5,50 € bis 25 € – dann 200 statt 20 Punkte“) */
    const pv = $('#bzSaPv'), gf = g ? (() => { const lo = Math.max(...[0, min, ...S.settings.fxTiers].filter((m) => m <= v && m < g.at)); return clamp((v - lo) / Math.max(1, g.at - lo), 0, 1); })() : 1;
    pv.className = 'sa-pv' + (g ? ' sa-nx' : A.amt && !bad ? ' top' : '');
    pv.innerHTML = short ? `<span class="w">${esc(vName(V))} gilt erst ab ${eur(vMinOf(V))} – es fehlen ${eur(vMinOf(V) - v)}.</span>` : !A.amt ? 'Betrag tippen · Stempel ab ' + eurK(min) + ' · ' + BUY_PTS[2] + ' Punkte ab ' + eurK(S.settings.fxTiers[1]) : bad ? '<span class="w">Vape/Pfand ist größer als der Betrag.</span>'
      : g ? `${ICON.arrow}<span>${goalTxt(g)}</span><i class="sa-nxb" style="--f:${gf.toFixed(3)}" aria-hidden="true"></i>` : `${ICON.crown}<span>Höchste Stufe: <b>Gold-Krone + ${pts} Punkte</b>${stamp ? ' + Stempel' : ''}</span>`;
    s.setAttribute('aria-description', (full ? 'Karte voll' : FX_TIER[t]) + ', ' + (stamp ? '1 Stempel, ' : '') + (COINS() ? coins + ' Coins, ' : '') + pts + ' Punkte' + (vou ? ', Gutschein −' + eur(vou) : ''));
    if (pop && t > A.tier) hap(t === 3 ? [12, 30, 12] : 10);
    A.tier = t;
    const go = s.querySelector('[data-sa-go]'); go.disabled = !A.amt || bad || short; go.innerHTML = ICON.check + (vou ? 'Buchen · zahlt ' + eur(A.amt - vou) : 'Buchen · ' + eur(A.amt));
  }
  /* Betrag wie ein Zählwerk: nur die geänderten Ziffern rollen von unten ein (von rechts verglichen, weil Beträge links wachsen) */
  function roll(n, s) {
    if (!n) return; const old = n.dataset.v || ''; n.dataset.v = s;
    if (RM() || old === s) { if (n.textContent !== s) n.textContent = s; return; }
    const off = s.length - old.length; n.innerHTML = [...s].map((ch, i) => `<i${old[i - off] !== ch ? ' class="in"' : ''}>${ch}</i>`).join('');
  }
  function saBump() { if (A.f === 'amt') return; const n = $('#bzSaE'); if (!n || RM()) return; n.classList.remove('bump'); requestAnimationFrame(() => n.classList.add('bump')); }
  function saKey(k) {
    if (!A) return; let v = A[A.f];
    if (k === 'del') v = Math.floor(v / 10); else { const t = String(v || '') + k; if (t.replace(/^0+/, '').length > 5) return; v = parseInt(t, 10) || 0; }
    A[A.f] = Math.min(99999, v); saDraw(true); saBump(); hap([5]);   /* kurzer Tastenklick fürs Gefühl einer echten Kasse */
  }
  function saField(f) {
    if (!A) return; A.f = f;
    $$('#bzSa [data-sa-f]').forEach((b) => { const on = b.dataset.saF === f; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  }
  function saGo() {
    if (!A || !A.amt || A.ex > A.amt) return;
    const V = A.vid ? S.vouchers.find((y) => y.id === A.vid && vOk(y)) : null;
    const x = { cid: A.cid, amt: A.amt, ex: A.ex, inv: false, v: V || null }, r = Biz.buy(x);
    if (!r) { hap([20, 60, 20]); Biz.toast('Buchung nicht möglich.', 'alert'); return; }
    saDrop();
  }
  function saDrop() { A = null; const s = $('#bzSa'); if (s) s.remove(); const b = el() && el().querySelector('.scan-b'); if (b) b.classList.remove('sa-on'); }
  function saBack() { saDrop(); next(); }

  /* ---------- Demo-Scan: Club-Karte eines Beispielkunden wird in den Rahmen „gehalten“ ---------- */
  function demoStop() { clearTimeout(demoT); demoT = 0; const dq = $('#bzScDq'); if (dq) dq.remove(); const e = el(); if (e) e.classList.remove('demo'); }
  function demo() {
    const e = el(); if (!e) return; camStop(); demoStop(); clearTimeout(gotT); e.classList.remove('got'); $('#bzScR').innerHTML = '';
    const C = S.cust.filter((c) => c.id !== S.me && c.no), c = C.length ? C[Math.floor(Math.random() * C.length)] : me();
    const st = $('#bzScSt'); if (st) st.innerHTML = '';
    $('#bzScVw').insertAdjacentHTML('beforeend', `<div class="scan-dq" id="bzScDq" aria-hidden="true"><div class="scan-ph"><b>Club-Karte</b>${QR.svg('SD CLUB ' + c.no, 'Demo-QR Club ' + c.no)}<small>Nr. ${esc(c.no)} · ${esc(first(c.name))}</small></div></div>`);
    e.classList.add('demo', 'live'); tip('Demo · simulierter Scan, keine Kamera');
    demoT = setTimeout(() => take(['SD CLUB ' + c.no]), RM() ? 150 : 1700);
  }

  /* ---------- Licht (Taschenlampe), wo die Kamera es anbietet ---------- */
  async function torchToggle(b) {
    if (!(core && await core.torch())) { b.hidden = true; return; }
    const on = core.torchOn(); b.setAttribute('aria-pressed', on); b.classList.toggle('on', on);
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
    'Stark, {n}! Noch {r} und der Gutschein gehört dir.',
    'Stempel Nummer {k}, {n}! Bis zum nächsten Mal.',
    'Mega, {n}! Deine Karte füllt sich. Bis bald!',
    'Hat Spaß gemacht, {n}! Stempel ist drauf – komm bald wieder.'
  ];
  const FULL = [
    'Karte voll, {n}! Dein Gratis-Snack wartet auf dich.',
    'Alle {q} Stempel, {n}! Prämie freigeschaltet – stark gesammelt.',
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
  let fxT = 0, fxRet = null, fxUndo = null, fxUT = 0;
  const fxEl = () => $('#bzStamp'), fxOn = () => { const e = fxEl(); return !!e && !e.hidden; };
  /* Feier-Stufen: 0 Basis · 1 Kirsch-Kick (ab 10 €) · 2 Lila-Welle (ab 20 €) · 3 Gold-Krone (ab 40 €, volle Karte immer) */
  const TXT = [null, (n) => 'Zack, ' + n + '! Stempel drauf.', (n) => 'Starker Einkauf, ' + n + '!', (n) => 'Danke für deinen großen Einkauf, ' + n + '!'];
  const DUR = [6000, 7000, 8000, 9500], VIB = [[12], [10, 40, 26], [10, 40, 26, 60, 30], [14, 30, 14, 30, 60, 90, 120]];
  /* Ton (Einstellung, Standard aus): kurzer Klang je Stufe, ohne Audiodateien */
  let AC = null;
  const NOTES = [[[660, .1], [880, .14]], [[660, .09], [880, .09], [1320, .2]], [[523, .09], [659, .09], [784, .09], [1047, .26]], [[523, .08], [659, .08], [784, .08], [1047, .08], [1319, .08], [1568, .4]]];
  function tone(t) {
    if (!S.settings.fxSound) return;
    try { AC = AC || new (self.AudioContext || self.webkitAudioContext)(); } catch (e) { return; }
    let at = AC.currentTime + .01;
    for (const [f, d] of NOTES[t]) { const o = AC.createOscillator(), g = AC.createGain(); o.type = t === 3 ? 'triangle' : 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.16, at + .01); g.gain.exponentialRampToValueAtTime(.001, at + d + .12); o.connect(g).connect(AC.destination); o.start(at); o.stop(at + d + .15); at += d * .8; }
  }
  function countUp(n, to, ms) {
    if (!n) return; if (RM()) { n.textContent = to; return; }
    const t0 = performance.now();
    (function f(now) { const k = Math.min(1, (now - t0) / ms); n.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1 && n.isConnected) requestAnimationFrame(f); })(t0);
  }
  function fx(o, r = {}, undo) {
    const c = custRef(o.cust), host = fxEl(); if (!c || !host) return false;
    const q = S.settings.stampsReq, full = !!(r.card || o.card), k = full ? q : Math.min(q, c.stamps), st = full || (r.stamped === undefined ? !!o.stamp : !!r.stamped), n = first(o.name) || 'du';
    const v = o.totals.eligible, tier = full ? 3 : fxTier(v), coins = kkPts(o), min = S.settings.stampMin, dur = DUR[tier];
    const fill = (t) => t.replace(/\{n\}/g, n).replace(/\{k\}/g, k).replace(/\{q\}/g, q).replace(/\{r\}/g, q - k);
    const txt = full ? fill(pick(true)) : tier ? TXT[tier](n) : st ? fill(pick(false)) : 'Danke, ' + n + '!';   /* Coins stehen gleich darunter – nicht doppelt */
    const sub = full ? 'Gratis-Snack bis ' + eur(S.settings.rewardMax) + ' freigeschaltet – einlösbar beim nächsten Besuch, ohne Mindesteinkauf.' : st ? 'Noch ' + (q - k) + ' Stempel bis zum Gratis-Snack.' : v < min && !stampedToday(o.cust) ? 'Stempel gibt’s ab ' + eur(min) + ' – diesmal fehlten nur ' + eur(min - v) + '.' : 'Heute schon gestempelt – ' + (COINS() ? 'die Coins gibt’s' : 'die Punkte gibt’s') + ' trotzdem.';
    const kick = full ? ICON.gift + 'Karte voll' : tier ? (tier === 3 ? ICON.crown : tier === 2 ? ICON.flash : ICON.star) + FX_TIER[tier] : st ? ICON.star + 'Stempel ' + k + ' von ' + q : ICON.check + 'Gebucht';
    /* Punkte, die dieser Einkauf wirklich gebracht hat (Wand-Konto), und der Tipp fürs nächste Mal */
    const pts = S.wk && o.cust === S.me ? S.wk.led.filter((e) => e.k === 'buy' && e.ref === o.id).reduce((a, e) => a + e.p, 0) : 0;
    const g = !full && v >= min ? nextGoal(v, true) : null, tip = g && g.gap <= 1500 ? `<p class="stp-nx">${ICON.arrow}<span>Diesmal fehlten nur <b>${eur(g.gap)}</b> bis ${eurK(g.at)} – dann <b>${g.to} statt ${g.from} Punkte</b>.</span></p>` : '';
    const nw = st ? k - 1 : -1;
    const slots = Array.from({ length: q }, (_, i) => `<span class="stp-s${i < k && i !== nw ? ' on' : i === nw ? ' new' : ''}">${i < k ? MARK(((i * 37) % 21) - 10) : '<i>' + (i + 1) + '</i>'}${i === nw && !RM() ? TOOL + '<b class="stp-ink"></b>' : ''}</span>`).join('');
    fxRet = document.activeElement; fxUndo = typeof undo === 'function' ? undo : null;
    host.classList.remove('t0', 't1', 't2', 't3'); host.classList.add('t' + tier);
    host.innerHTML = `<i class="stp-rays" aria-hidden="true"></i><i class="stp-spot" aria-hidden="true"></i><canvas class="stp-fx" id="bzStFx" aria-hidden="true"></canvas><div class="stp-b${full ? ' full' : ''}" role="dialog" aria-modal="true" aria-labelledby="bzStH" aria-describedby="bzStP">
      <p class="stp-kick">${kick}</p>
      <div class="stp-card"><div class="stp-top"><b>Sömmerda Drinks · Club</b><span>${esc(o.name)}</span></div><div class="stp-g" style="--n:${q}">${slots}</div><i class="stp-shock" aria-hidden="true"></i>${tier === 3 ? `<i class="stp-crown" aria-hidden="true">${ICON.crown}</i><i class="stp-sheen" aria-hidden="true"></i>` : ''}</div>
      <h2 id="bzStH">${esc(txt)}</h2>
      <div class="stp-pills">${COINS() ? `<span class="stp-coins">${capSVG('stp-cap')}+<b>${RM() ? coins : 0}</b> Coins</span>` : ''}${pts ? `<span class="stp-coins stp-pts">${IC_RUHM}+<b data-to="${pts}">${RM() ? pts : 0}</b> Punkte</span>` : ''}</div>
      <p class="stp-p" id="bzStP">${sub}</p>${tip}
      <button class="bbtn pri stp-go" type="button" data-stp-x>${isOpen() ? 'Nächsten Code scannen' : 'Weiter'}</button>
      <small class="stp-f">${eur(o.totals.total)} · ${esc(o.code)}</small><i class="stp-bar" style="animation-duration:${dur}ms" aria-hidden="true"></i></div>
      ${fxUndo ? `<button class="stp-undo" type="button" data-stp-undo>${ICON.refresh}Rückgängig<small>nur Theke</small></button>` : ''}`;
    host.hidden = false; requestAnimationFrame(() => host.classList.add('on'));
    tone(0);
    const hit = RM() ? 0 : st ? 1020 : 640;
    setTimeout(() => {
      if (!fxOn()) return; hap(VIB[tier]); if (tier) tone(tier);
      const b = host.querySelector('.stp-card'); if (b) b.classList.add('thud'); if (tier >= 2 && !RM()) host.classList.add('shake');
      const cv = $('#bzStFx'), s0 = host.querySelector('.stp-s.new') || b;
      if (cv && s0) { const a = s0.getBoundingClientRect(), R = cv.getBoundingClientRect(); fxBurst(cv, tier, { x: (a.left + a.width / 2 - R.left) / R.width, y: (a.top + a.height / 2 - R.top) / R.height }); }
    }, hit);
    setTimeout(() => { if (fxOn()) countUp(host.querySelector('.stp-coins b'), coins, 900); }, hit + 500);
    setTimeout(() => { const n = host.querySelector('.stp-pts b'); if (fxOn() && n) countUp(n, pts, 900); }, hit + 750);
    if (fxUndo) { clearTimeout(fxUT); fxUT = setTimeout(() => { const u = host.querySelector('[data-stp-undo]'); if (u) u.classList.add('off'); }, 6000); }
    setTimeout(() => { const b = host.querySelector('[data-stp-x]'); if (b && fxOn()) b.focus({ preventScroll: true }); }, RM() ? 30 : hit + 300);
    clearTimeout(fxT); fxT = setTimeout(() => fxClose(true), dur);
    return true;
  }
  function fxClose(goNext) {
    const host = fxEl(); if (!fxOn()) return; clearTimeout(fxT); clearTimeout(fxUT); fxUndo = null; host.classList.remove('on', 'shake');
    setTimeout(() => { host.hidden = true; host.innerHTML = ''; }, RM() ? 0 : 220);
    if (goNext && isOpen()) next(); else { const r = fxRet; fxRet = null; if (r && r.isConnected) r.focus({ preventScroll: true }); }
  }
  /* Warum kein Stempel? Ehrlich und kurz */
  const noStamp = (o) => !custRef(o.cust) ? 'Kein Stempel: Einkauf ohne Club-Konto.' : 'Kein Stempel: 1 Stempel gibt es pro volle ' + eur(S.settings.stampMin) + ' Einkaufswert (ohne Pfand, Vapes, Alkohol, Energy).' + (o.welc ? ' Willkommens-Gutschein fürs nächste Mal ist trotzdem drin.' : '');
  /* Nach „Einkauf buchen“: Ergebnis im Scanner und Stempel-Feier fürs Tablet zur Kundschaft */
  function handed(o, r, undo) {
    if (isOpen()) { saDrop(); const res = $('#bzScR'); if (res) res.innerHTML = `<div class="scan-res ok"><p>✓ ${esc(o.code)} gebucht${r.stamped ? ' · Stempel vergeben' : ''}${r.card ? ' · Karte voll' : ''}.</p>${r.stamped ? '' : `<small class="scan-ns">${noStamp(o)}</small>`}${nextBtn()}</div>`; }
    return fx(o, r, undo);
  }

  /* ---------- Ereignisse ---------- */
  function click(c) {
    let b;
    if (c('[data-stp-undo]')) { const u = fxUndo; fxClose(true); if (u) u(); return true; }
    if (c('[data-stp-x]')) { fxClose(true); return true; }
    if ((b = c('[data-sa-k]'))) { saKey(b.dataset.saK); return true; }
    if ((b = c('[data-sa-v]'))) { if (A) { A.vid = A.vid === b.dataset.saV ? null : b.dataset.saV; saDraw(true); hap(8); } return true; }
    if ((b = c('[data-sa-q]'))) { if (A) { A.amt = +b.dataset.saQ; saField('amt'); saDraw(true); saBump(); } return true; }
    if ((b = c('[data-sa-f]'))) { saField(b.dataset.saF); return true; }
    if (c('[data-sa-go]')) { saGo(); return true; }
    if (c('[data-sa-x]')) { saBack(); return true; }
    if (c('#bzStamp')) { fxClose(); return true; }
    if (c('[data-scan-x]') || (c('#bzScan') && !c('.scan-b'))) { close(); return true; }
    if (c('[data-scan-cam]')) { camStart(); return true; }
    if (c('[data-scan-demo]')) { demo(); return true; }
    if (c('[data-scan-next]')) { next(); return true; }
    if ((b = c('[data-scan-torch]'))) { torchToggle(b); return true; }
    if ((b = c('[data-scan-open]'))) { const id = b.dataset.scanOpen; close(); BizX.thk(false); if (Biz.V.page !== 'orders') Biz.go('orders'); Biz.drawer('order', id); return true; }
    if ((b = c('[data-scan-buy]'))) { sheet(b.dataset.scanBuy); return true; }
    if ((b = c('[data-scan-rw]'))) { const id = b.dataset.scanRw; close(); BizX.thk(false); Biz.go('orders'); setTimeout(() => { const x = $('[data-rdv="' + id + '"]'); if (x) { x.scrollIntoView({ block: 'center' }); x.focus({ preventScroll: true }); } }, 60); return true; }
    if (c('[data-scan]')) { open(); return true; }
    return false;
  }
  function esc2() { if (fxOn()) { fxClose(); return true; } if (saOn()) { saBack(); return true; } if (isOpen()) { close(); return true; } return false; }
  return { open, close, isOpen, click, found, camStop, handed, fx, fxOn, esc: esc2, pick, MSG, FULL, sheet, saKey, saGo, saOn, A: () => A };
})();
