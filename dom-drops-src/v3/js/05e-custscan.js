/* ============================================================
   „JETZT DEINEN QR-CODE ZEIGEN“ (Kunde, unter „Ich“ direkt über der Club-Karte)
   Club-Pass: der eigene Club-Code groß zum Abscannen – die Theke scannt ihn beim Bezahlen
   (Händlerbereich → Scannen). Keine Kamera beim Kunden, kein Theken-QR mehr.
   Dazu Fortschritt (Stempel, Coins, Punkte), offener Gutschein und Hilfe ohne Scan.
   Kein Stempel per Code allein: Stempel gibt es nur beim gebuchten Einkauf.
   ============================================================ */
const CScan = (() => {
  let wired = false, wl = null, last = null, big = false;
  const snap = () => ({ st: me().stamps, co: kkBal(), p: wkLiga().r });
  const dlg = () => $('#dlgScan'), isOpen = () => !!dlg() && dlg().open;

  /* Bildschirm bleibt an, solange der Pass offen ist (wo der Browser es erlaubt) */
  const wakeOn = () => { try { if (navigator.wakeLock && !wl) navigator.wakeLock.request('screen').then((l) => { wl = l; l.addEventListener('release', () => { if (wl === l) wl = null; }); if (!isOpen()) wakeOff(); }, () => {}); } catch (e) { /* egal */ } };
  const wakeOff = () => { if (wl) { wl.release().catch(() => {}); wl = null; } };

  function html() {
    const m = me(), L = wkLiga(), req = S.settings.stampsReq, left = Math.max(0, req - m.stamps), v = openVoucher();
    const f = Math.min(1, m.stamps / req), nos = esc(m.no.split('').join(' '));
    return `<div class="cp${big ? ' max' : ''}" style="--lc:${L.l[3]}">
      <div class="cp-card">
        <span class="cp-glow" aria-hidden="true"></span>
        <div class="cp-who">${avHTML('av-md')}<span><b>${esc(meName())}</b>${wkLgPill(L.l)}</span><span class="cp-brand" aria-hidden="true">${ICON.qr}Club-Pass</span></div>
        <button type="button" class="cp-qr" data-cp-zoom aria-pressed="${big}" aria-label="${big ? 'QR-Code wieder verkleinern' : 'QR-Code groß zeigen'}"><span class="cp-fr" aria-hidden="true"><i></i><i></i><i></i><i></i></span>${QR.svg('SD CLUB ' + m.no, 'Club-Code ' + m.no)}<span class="cp-zh" aria-hidden="true">${big ? 'Tippen zum Verkleinern' : 'Tippen für groß'}</span></button>
        <button type="button" class="cp-no" data-cp-copy aria-label="Club-Nummer ${nos} kopieren"><small>Club-Nummer · tippen zum Kopieren</small><b>${esc(m.no)}</b></button>
        <div class="cp-got" id="cpGot" aria-live="polite"></div>
      </div>
      <ol class="cp-how" aria-label="So geht’s">
        <li><i>1</i><span>Pass hinhalten</span></li>
        <li><i>2</i><span>Wir scannen</span></li>
        <li><i>3</i><span>Punkte &amp; Stempel kassieren</span></li>
      </ol>
      <div class="cp-st">
        <span><span class="pm-ring cp-ring" style="--f:${f}"><b>${m.stamps}<small>/${req}</small></b></span><small>${left ? `noch ${left} bis Gratis-Snack` : 'Karte voll!'}</small></span>
        ${COINS() ? `<span>${capSVG('ic-cur')}<b>${num(kkBal())}</b><small>Coins</small></span>` : ''}
        <span>${IC_RUHM}<b>${num(L.r)}</b><small>Punkte</small></span>
      </div>
      ${v ? `<p class="cp-rw">${ICON.gift}<span><b>Dein ${esc(vName(v))} wartet.</b> Sag an der Theke Bescheid – wir buchen ihn mit diesem Pass.</span></p>` : ''}
      <p class="cp-hint">${ICON.info}<span>Klappt der Scan nicht? Nenn einfach deine Club-Nummer. Tipp: Bildschirm heller stellen.</span></p>
      <button class="btn btn-y cp-done" type="button" data-close>Fertig</button>
    </div>`;
  }
  const draw = () => { $('#scBody').innerHTML = html(); icons($('#scBody')); };
  async function copyNo() {
    const no = me().no; try { await navigator.clipboard.writeText(no); toast('Club-Nummer ' + no + ' kopiert', 'check'); } catch (e) { toast('Deine Club-Nummer: ' + no, 'info'); }
  }
  function zoom() {
    big = !big; buzz(8); draw();
    const q = dlg().querySelector('[data-cp-zoom]'); if (q) q.focus({ preventScroll: true });
    if (big) [dlg(), ...dlg().querySelectorAll('.sheet-in, .sh-body')].forEach((n) => { n.scrollTop = 0; });
  }
  /* Gebucht, während der Pass offen ist → „+1 Stempel · +45 Coins“ mit Funken */
  function celebrate(a, b) {
    const ds = b.st - a.st, dc = b.co - a.co, dp = b.p - a.p, bits = [];
    if (ds > 0) bits.push('+' + ds + ' Stempel'); else if (ds < 0 && b.st === 0) bits.push('Karte voll – Gratis-Snack!');
    if (dc > 0) bits.push('+' + num(dc) + ' Coins'); if (dp > 0) bits.push('+' + num(dp) + ' Punkte');
    if (!bits.length) return;
    const g = $('#cpGot'); if (!g) return;
    g.innerHTML = `<p>${ICON.check}<b>Gebucht!</b><span>${bits.join(' · ')}</span></p>`; icons(g); g.classList.add('on');
    buzz([20, 40, 30]); if (!RM()) sparks(dlg().querySelector('.cp-card'), 12);
  }
  function show() {
    if (!wired) {
      wired = true; const d = dlg();
      d.addEventListener('close', () => { wakeOff(); big = false; });
      d.addEventListener('click', (e) => { const t = e.target.closest('[data-cp-zoom], [data-cp-copy]'); if (!t) return; if (t.dataset.cpCopy !== undefined) copyNo(); else zoom(); });
      document.addEventListener('visibilitychange', () => { if (!document.hidden && isOpen()) wakeOn(); });
    }
    big = false; last = snap(); draw();
    openDlg(dlg()); buzz(10); wakeOn();
    const b = dlg().querySelector('.cp-done'); if (b) b.focus({ preventScroll: true });
  }
  /* Live nachziehen, falls gerade gebucht wurde, während der Pass offen ist */
  const sync = () => { if (!isOpen()) return; const a = last; last = snap(); draw(); if (a) celebrate(a, last); };
  on('club', sync);
  return { show, open: show, isOpen, sync };
})();
