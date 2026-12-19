/* ============================================================
   „JETZT DEINEN QR-CODE ZEIGEN“ (Kunde, unter „Ich“ direkt über der Club-Karte)
   Club-Pass: der eigene Club-Code groß zum Abscannen – die Theke scannt ihn beim Bezahlen
   (Händlerbereich → Scannen). Keine Kamera beim Kunden, kein Theken-QR mehr.
   Dazu Fortschritt (Stempel, Coins, Punkte), offener Gutschein und Hilfe ohne Scan.
   Kein Stempel per Code allein: Stempel gibt es nur beim gebuchten Einkauf.
   ============================================================ */
const CScan = (() => {
  let wired = false, wl = null;
  const dlg = () => $('#dlgScan'), isOpen = () => !!dlg() && dlg().open;

  /* Bildschirm bleibt an, solange der Pass offen ist (wo der Browser es erlaubt) */
  const wakeOn = () => { try { if (navigator.wakeLock && !wl) navigator.wakeLock.request('screen').then((l) => { wl = l; if (!isOpen()) wakeOff(); }, () => {}); } catch (e) { /* egal */ } };
  const wakeOff = () => { if (wl) { wl.release().catch(() => {}); wl = null; } };

  function html() {
    const m = me(), L = wkLiga(), req = S.settings.stampsReq, left = Math.max(0, req - m.stamps), v = openVoucher();
    const f = Math.min(1, m.stamps / req), nos = esc(m.no.split('').join(' '));
    return `<div class="cp" style="--lc:${L.l[3]}">
      <div class="cp-card">
        <span class="cp-glow" aria-hidden="true"></span>
        <div class="cp-who">${avHTML('av-md')}<span><b>${esc(meName())}</b>${wkLgPill(L.l)}</span><span class="cp-brand" aria-hidden="true">${ICON.qr}Club-Pass</span></div>
        <div class="cp-qr"><span class="cp-fr" aria-hidden="true"><i></i><i></i><i></i><i></i></span>${QR.svg('SD CLUB ' + m.no, 'Club-Code ' + m.no)}</div>
        <p class="cp-no"><small>Club-Nummer</small><b aria-label="Club-Nummer ${nos}">${esc(m.no)}</b></p>
      </div>
      <ol class="cp-how" aria-label="So geht’s">
        <li><i>1</i><span>Pass hinhalten</span></li>
        <li><i>2</i><span>Wir scannen</span></li>
        <li><i>3</i><span>Punkte &amp; Stempel kassieren</span></li>
      </ol>
      <div class="cp-st">
        <span><span class="pm-ring cp-ring" style="--f:${f}"><b>${m.stamps}<small>/${req}</small></b></span><small>${left ? `noch ${left} bis Gratis-Snack` : 'Karte voll!'}</small></span>
        <span>${capSVG('ic-cur')}<b>${num(kkBal())}</b><small>Coins</small></span>
        <span>${IC_RUHM}<b>${num(L.r)}</b><small>Punkte</small></span>
      </div>
      ${v ? `<p class="cp-rw">${ICON.gift}<span><b>Dein Gratis-Snack wartet.</b> Sag an der Theke Bescheid – wir buchen ihn mit diesem Pass.</span></p>` : ''}
      <p class="cp-hint">${ICON.info}<span>Klappt der Scan nicht? Nenn einfach deine Club-Nummer. Tipp: Bildschirm heller stellen.</span></p>
      <button class="btn btn-y cp-done" type="button" data-close>Fertig</button>
    </div>`;
  }
  function show() {
    if (!wired) { wired = true; dlg().addEventListener('close', wakeOff); document.addEventListener('visibilitychange', () => { if (!document.hidden && isOpen()) wakeOn(); }); }
    $('#scBody').innerHTML = html(); icons($('#scBody'));
    openDlg(dlg()); buzz(10); wakeOn();
    const b = dlg().querySelector('.cp-done'); if (b) b.focus({ preventScroll: true });
  }
  /* Live nachziehen, falls gerade gebucht wurde, während der Pass offen ist */
  on('club', () => { if (isOpen()) { $('#scBody').innerHTML = html(); icons($('#scBody')); } });
  return { show, open: show, isOpen };
})();
