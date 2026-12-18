/* ==========================================================================
   EINFÜHRUNG · Story-Onboarding nach der ersten Anmeldung (4 Kapitel, wie Stories:
   Fortschrittsbalken oben, tippen rechts/links, wischen, Pfeiltasten). Einmalig (S.ui.onb),
   jederzeit wieder über „Einführung ansehen“. Alle Zahlen kommen aus dem echten Stand.
   ========================================================================== */
const Onb = (() => {
  const AUTO = 6500; /* Kapitel 1 und 2 laufen von selbst weiter, 3 und 4 warten auf dich */
  let i = 0, t = null, t0 = 0, left = AUTO, paused = false, sx = null;
  const d = () => $('#dlgOnb');
  const nextRew = (b) => KK_REW.find((r) => r.p > b) || KK_REW[KK_REW.length - 1];
  function slides() {
    const bal = kkBal(), rw = nextRew(bal), f = clamp(bal / rw.p, 0, 1), C = 2 * Math.PI * 46, m = me(), sig = wkMySig(), opt = !!S.kk.opt;
    const fair = WK_CH.slice(0, 3);
    return [
      { k: 'card', h: 'Deine Club-Karte ist bereit', p: 'Zeig sie an der Theke: Stempel und Coins landen automatisch drauf. Vapes und Pfand zählen nie.',
        v: `<div class="onb-card"><span class="onb-card-sh" aria-hidden="true"></span><small>Sömmerda Drinks · Club</small><b class="d">${esc(meName() || 'Krieger')}</b><span class="onb-card-no">Nr. ${esc(String(m.no || ''))}</span><span class="onb-card-kk">${capSVG('onb-cap')}<b data-onb-count="${bal}">0</b><small>Coins</small></span></div>` },
      { k: 'coins', h: bal >= rw.p ? rw.t + ' ist drin!' : 'Noch ' + (rw.p - bal) + ' Coins bis ' + rw.t, p: '10 Coins pro Euro Einkauf, dazu Boni. Einlösen unter „Ich“ → Wallet.',
        v: `<div class="onb-ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,248,236,.14)" stroke-width="7"/><circle class="onb-ring-p" cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(C * f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)"/></svg><span><b class="d">${bal}</b><small>von ${rw.p}</small></span></div>
          <ul class="onb-rew">${KK_REW.slice(0, 3).map((r) => `<li class="${bal >= r.p ? 'ok' : ''}">${ICON[r.ic] || ''}<b>${esc(r.t)}</b><small>${r.p}</small></li>`).join('')}</ul>` },
      { k: 'sig', h: 'Wähl dein Kampfzeichen', p: 'Es steht neben dir an der Wand. Drei sind frei, drei schaltest du frei.', wait: true,
        v: `<div class="onb-sig" role="radiogroup" aria-label="Kampfzeichen">${WK_SIG.map((g) => { const ok = wkSigOk(g); return `<button type="button" role="radio" class="onb-sg${ok ? '' : ' lock'}" data-onb-sig="${g.id}" aria-checked="${!!(sig && sig.id === g.id)}"${ok ? '' : ' aria-disabled="true"'} style="--c:${g.c}" aria-label="${esc(g.n)}${ok ? '' : ' (gesperrt)'}">${wkSig(g, 'live')}<small>${esc(g.n)}</small>${ok ? '' : `<i>${ICON.lock}</i>`}</button>`; }).join('')}</div>
          ${opt ? `<p class="onb-ok">${ICON.check}Du stehst als „${esc(kkMeName())}“ an der Wand.</p>` : `<form class="onb-nick" id="onbNick"><label class="sr" for="onbNickIn">Spitzname für die Wand</label><input class="inp" id="onbNickIn" maxlength="16" autocomplete="nickname" placeholder="Spitzname für die Wand" value="${esc(S.kk.nick || '')}"><button class="btn btn-y btn-sm" type="submit">An die Wand</button></form><p class="onb-fine">Nur mit Spitznamen, dein echter Name wird nie gezeigt. Optional.</p>`}` },
      { k: 'ch', h: '10 Challenges warten', p: 'Ab dem ersten Stempel gehen sie auf. Alles freiwillig, Abbruch jederzeit – Antreten zählt schon.', wait: true,
        v: `<div class="onb-ch">${fair.map((c, j) => `<span style="--c:${c.c};--j:${j}"><i>${c.e}</i><b>${esc(c.n)}</b><small>${esc(c.prize)}</small></span>`).join('')}</div>` }
    ];
  }
  function paint(dir) {
    const S4 = slides(), s = S4[i], D = d();
    D.dataset.k = s.k;
    $('#onbBars').innerHTML = S4.map((_, j) => `<i class="${j < i ? 'done' : j === i ? 'cur' + (s.wait ? ' wait' : '') : ''}"><b></b></i>`).join('');
    const st = $('#onbStage'), el = document.createElement('section');
    el.className = 'onb-s ' + (dir < 0 ? 'from-l' : dir > 0 ? 'from-r' : '');
    el.setAttribute('aria-roledescription', 'Kapitel'); el.setAttribute('aria-label', (i + 1) + ' von ' + S4.length);
    el.innerHTML = `<div class="onb-v">${s.v}</div><h2 class="onb-h" id="onbTitle">${esc(s.h)}</h2><p class="onb-p">${esc(s.p)}</p>`;
    const old = $$('.onb-s', st); old.forEach((o) => { o.classList.add(dir < 0 ? 'to-r' : 'to-l'); setTimeout(() => o.remove(), RM() ? 0 : 420); });
    st.appendChild(el);
    $('#onbBack').disabled = i === 0;
    $('#onbNext span').textContent = i === S4.length - 1 ? 'Los geht’s' : 'Weiter';
    const n = $('[data-onb-count]', el); if (n) countUp(n, +n.dataset.onbCount);
    announce((i + 1) + ' von ' + S4.length + ': ' + s.h);
    clearTimeout(t); left = AUTO; paused = false; if (!s.wait && !RM()) run();
    const ae = document.activeElement; if (!D.contains(ae) || old.some((o) => o.contains(ae))) $('#onbNext').focus({ preventScroll: true });
  }
  function run() { clearTimeout(t); t0 = performance.now(); t = setTimeout(() => go(1), left); const b = $('#onbBars .cur b'); if (b) { b.style.animationDuration = AUTO + 'ms'; b.style.animationPlayState = 'running'; } }
  function pause(on) {
    const S4 = slides(); if (S4[i].wait || RM()) return; const b = $('#onbBars .cur b');
    if (on && !paused) { paused = true; clearTimeout(t); left = Math.max(400, left - (performance.now() - t0)); if (b) b.style.animationPlayState = 'paused'; }
    else if (!on && paused) { paused = false; run(); }
  }
  function go(dir) {
    const n = slides().length, j = i + dir;
    if (j < 0) return; if (j >= n) { finish(); return; }
    i = j; paint(dir); buzz(6);
  }
  function finish(skip) {
    clearTimeout(t); closeDlg(d());
    if (!skip) setTimeout(() => { Pager.go(2); }, RM() ? 0 : 260);
  }
  function open() {
    const D = d(); if (!D || D.open) return;
    S.ui.onb = true; save(); i = 0; openDlg(D); paint(0);
    setTimeout(() => $('#onbNext').focus({ preventScroll: true }), 60);
  }
  function wire() {
    const D = d(); if (!D || D.dataset.w) return; D.dataset.w = 1;
    D.addEventListener('click', (e) => {
      const c = (s) => e.target.closest(s); let b;
      if (c('#onbSkip')) { finish(true); return; }
      if (c('#onbNext')) { go(1); return; }
      if (c('#onbBack')) { go(-1); return; }
      if ((b = c('[data-onb-sig]'))) {
        const g = wkSigOf(b.dataset.onbSig); if (!g) return;
        if (!wkSigOk(g)) { toast('Noch gesperrt: ' + wkSigHow(g), 'lock'); if (!RM()) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); } return; }
        S.wk.sig = g.id; save(); $$('[data-onb-sig]', D).forEach((x) => x.setAttribute('aria-checked', String(x === b))); if (!RM()) sparks(b, 10); buzz(12); announce('Kampfzeichen: ' + g.n); renderWand(); return;
      }
      /* Tippen auf die Bühne: rechts weiter, links zurück (wie Stories) */
      if (c('.onb-v') && !c('button, input, a, form')) { const r = D.getBoundingClientRect(); go(e.clientX > r.left + r.width * .35 ? 1 : -1); }
    });
    D.addEventListener('submit', (e) => {
      if (e.target.id !== 'onbNick') return; e.preventDefault();
      const r = kkSetNick($('#onbNickIn').value); if (r.err) { toast(r.err, 'info'); $('#onbNickIn').focus(); return; }
      announce('Du stehst an der Wand, ' + r.v); buzz(12); paint(0);
    });
    D.addEventListener('keydown', (e) => { if (e.target.closest('input')) return; if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
    D.addEventListener('pointerdown', (e) => { if (!e.target.closest('button, input')) { sx = e.clientX; pause(true); } });
    const up = (e) => { if (sx == null) return; const dx = e.clientX - sx; sx = null; pause(false); if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); };
    D.addEventListener('pointerup', up); D.addEventListener('pointercancel', () => { sx = null; pause(false); });
    D.addEventListener('close', () => { clearTimeout(t); });
  }
  return { open: () => { wire(); open(); }, should: () => !S.ui.onb && !!S.wk };
})();

/* ERSTE SCHRITTE · Checkliste auf der Wand, bis alles erledigt ist (oder ausgeblendet) */
function onbSteps() {
  const st = wkStats();
  return [
    { k: 'sig', t: 'Kampfzeichen wählen', ok: !!wkMySig(), a: 'data-wksig-open' },
    { k: 'nick', t: 'Mit Spitznamen an die Wand', ok: !!S.kk.opt, a: 'data-onb-join' },
    { k: 'stamp', t: 'Ersten Stempel holen', ok: st.stamps >= 1, a: 'data-go="ich"' },
    { k: 'ch', t: 'Erste Challenge anfragen', ok: Object.keys(S.wk.ch).length > 0, a: 'data-go="challenges"' }
  ];
}
function onbCard() {
  if (S.ui.onbX) return '';
  const L = onbSteps(), n = L.filter((x) => x.ok).length; if (n === L.length) return '';
  const C = 2 * Math.PI * 20;
  return `<section class="onb-list" aria-label="Erste Schritte"><div class="onb-lh"><span class="onb-lr"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="none" stroke="rgba(255,248,236,.15)" stroke-width="5"/><circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(C * n / L.length).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 24 24)"/></svg><b>${n}/${L.length}</b></span><span><b>Erste Schritte</b><small>Noch ${L.length - n} bis du voll dabei bist</small></span><button type="button" class="onb-lx" data-onb-x aria-label="Erste Schritte ausblenden">${ICON.x || '×'}</button></div>
    <ol>${L.map((x, j) => `<li class="${x.ok ? 'ok' : ''}" style="--j:${j}"><button type="button" ${x.ok ? 'disabled' : x.a}><i>${x.ok ? ICON.check : j + 1}</i><span>${esc(x.t)}</span>${x.ok ? '' : ICON.arrow}</button></li>`).join('')}</ol>
    <button type="button" class="link onb-again" data-onb-open>${ICON.play}Einführung nochmal ansehen</button></section>`;
}
