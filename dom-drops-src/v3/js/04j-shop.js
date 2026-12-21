/* ==========================================================================
   PUNKTE-SHOP · Seite 2 (ersetzt die Wand, Backup: dom-drops-src/backup/wand-2026-12-21)
   - Punkte sammeln wie bisher (Einkauf, Challenges, volle Stempelkarte, Freunde).
   - Tauschen gegen Rabatt-Codes (PTS_TAUSCH, mit Liga-Bonus) oder Gratis-Sachen.
   - Gratis-Sachen sind Gutscheine der Art „pts“ mit Wert = Höchstpreis und ohne
     Mindesteinkauf; die Theke rechnet sie wie jeden Gutschein an.
   - Ungenutzt abgelaufen → Punkte kommen zurück (ptsLive in 04i-pts.js).
   ========================================================================== */
const PTS_FREE = [
  { id: 'snack', p: 1200, v: 300, n: 'Gratis-Snack', s: 'Ein Snack deiner Wahl bis 3 €', e: '🍬' },
  { id: 'drink', p: 1500, v: 400, n: 'Gratis-Drink', s: 'Ein Drink deiner Wahl bis 4 €', e: '🥤' },
  { id: 'combo', p: 2500, v: 700, n: 'Snack + Drink', s: 'Combo deiner Wahl bis 7 €', e: '🎁' },
  { id: 'myst', p: 4000, v: 1000, n: 'Mystery-Tüte', s: 'Überraschungs-Mix im Wert von 10 €', e: '🎉', lg: 3 }
];
const psFree = (id) => PTS_FREE.find((f) => f.id === id) || null;
function ptsFreeSwap(id) {
  const f = psFree(id); if (!f || !S.wk || !cust(S.me) || ptsBal() < f.p || (f.lg && wkLiga().i < f.lg)) return null;
  const sid = 'pf-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const v = issueVoucher(S.me, sid, { kind: 'pts', val: f.v, min: 0, days: PTS_DAYS }); if (!v) return null;
  v.nm = f.n; v.gift = f.id;
  S.wk.red = S.wk.red || []; S.wk.red.push({ id: sid, t: Date.now(), p: f.p, val: f.v, vid: v.id, gift: f.id });
  inboxAdd(num(f.p) + ' Punkte getauscht: ' + f.n, 'gift', { big: f.e, kick: f.s + ' · ' + PTS_DAYS + ' Tage gültig' });
  commit('club'); return v;
}
async function ptsFreeAsk(id) {
  const f = psFree(id); if (!f) return;
  if (!cust(S.me)) { toast('Erst Club-Karte holen – dann sammelst du Punkte.', 'info'); return; }
  if (f.lg && wkLiga().i < f.lg) { toast(f.n + ' gibt’s ab Liga ' + WK_LIGEN[f.lg][1] + '.', 'lock'); return; }
  const bal = ptsBal(); if (bal < f.p) { toast('Dir fehlen noch ' + num(f.p - bal) + ' Punkte für: ' + f.n, 'info'); return; }
  const a = await confirmDlg({ title: f.n + ' holen?', html: `<div class="pt-cf"><p class="pt-cfv"><span>${num(f.p)} Punkte</span>${ICON.arrow}<b>${f.e} ${esc(f.n)}</b></p>
    <ul><li>${esc(f.s)} – Code an der Theke zeigen</li><li>Kein Mindesteinkauf · ${PTS_DAYS} Tage gültig</li><li>Ohne Vapes, Alkohol, Energy, Pfand</li><li>Deine Liga bleibt gleich</li></ul>
    <p class="pt-cfr">Danach noch <b>${num(bal - f.p)}</b> Punkte zum Tauschen.</p></div>`,
    actions: [{ k: 'y', label: 'Holen · ' + num(f.p) + ' P', cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] });
  if (a !== 'y') return;
  const v = ptsFreeSwap(id); if (!v) { toast('Tauschen gerade nicht möglich.', 'alert'); return; }
  buzz([10, 30, 14]); announce(f.n + ' geholt.');
  toast(f.n + ' liegt in deiner Gutschein-Tasche', 'gift', null, { big: f.e, kick: 'Punkte-Shop', noInbox: true });
  setTimeout(() => zcCode(v.id), 260);
}
/* Verlauf: gesammelte und getauschte Punkte, neueste zuerst */
function psLog(n = 8) {
  const add = (S.wk.led || []).filter((e) => e.p > 0).map((e) => ({ t: e.t, p: e.p, w: e.why }));
  const sub = (S.wk.red || []).map((x) => { const f = x.gift && psFree(x.gift), live = ptsLive(x); return { t: x.t, p: -x.p, w: (f ? f.n : eur(x.val) + ' Rabatt') + (live ? '' : ' · abgelaufen, Punkte zurück'), back: !live }; });
  return add.concat(sub).sort((a, b) => b.t - a.t).slice(0, n);
}
function renderWand() {
  const B = $('#wandBody'); if (!B) return;
  if (!S.wk || !cust(S.me)) {
    B.innerHTML = `<section class="ps-join"><span class="ps-join-ic" aria-hidden="true">${IC_RUHM}</span><b>Punkte sammeln, Gratis-Sachen holen</b><p>Mit der Club-Karte bringt jeder Einkauf Punkte. Die tauschst du hier gegen Rabatte, Snacks und Drinks.</p><button type="button" class="btn btn-y" data-go="ich">${ICON.gift}Club-Karte holen</button></section>`;
    return;
  }
  const bal = ptsBal(), L = wkLiga();
  const free = PTS_FREE.map((f, k) => {
    const lock = f.lg && L.i < f.lg, ok = !lock && bal >= f.p, fr = clamp(bal / f.p, 0, 1);
    return `<button type="button" class="ps-f${ok ? ' ok' : ''}${lock ? ' lock' : ''}" data-ps-free="${f.id}"${ok ? '' : ' aria-disabled="true"'} style="--k:${k};--f:${fr.toFixed(3)}">
      <span class="ps-fe" aria-hidden="true">${f.e}</span><span class="ps-ft"><b>${esc(f.n)}</b><small>${esc(f.s)}</small></span>
      <span class="ps-fp">${lock ? `${wkEmblem(f.lg, 'ps-lk')}<small>ab ${esc(WK_LIGEN[f.lg][1])}</small>` : `<b>${num(f.p)}</b><small>${ok ? 'Holen' : 'noch ' + num(f.p - bal)}</small>`}</span><i aria-hidden="true"></i></button>`;
  }).join('');
  const mine = validVs(S.me).filter((v) => v.kind === 'pts');
  const codes = mine.length ? `<section class="ps-sec"><div class="ps-h"><h3>${ICON.qr}Deine Codes</h3><small>Antippen und an der Theke zeigen</small></div><div class="ps-codes">${mine.map((v) => { const f = v.gift && psFree(v.gift), d = vDaysLeft(v); return `<button type="button" class="ps-c" data-zc-code="${esc(v.id)}"><span aria-hidden="true">${f ? f.e : '🏷️'}</span><span><b>${esc(vName(v))}</b><small>${v.min ? 'ab ' + eur(v.min) + ' · ' : ''}${d != null ? (d <= 1 ? 'läuft morgen ab' : 'noch ' + d + ' Tage') : ''}</small></span>${ICON.chevR}</button>`; }).join('')}</div></section>` : '';
  const ways = [[ICON.store, 'Einkaufen', wkBuyTxt()], [ICON.star, 'Stempelkarte voll', '+' + WK_RUHM.card + ' Punkte extra']];
  if (MKT()) ways.push([ICON.flame, 'Challenges', 'Antreten und gewinnen bringt Punkte']);
  const log = psLog();
  B.innerHTML = `<div class="ps">${ptsBoxHTML()}
    <section class="ps-sec"><div class="ps-h"><h3>${ICON.gift}Gratis-Sachen</h3><small>Kein Mindesteinkauf · ${PTS_DAYS} Tage gültig</small></div><div class="ps-free">${free}</div></section>
    ${codes}
    <section class="ps-sec"><div class="ps-h"><h3>${ICON.sparkle}So sammelst du Punkte</h3></div><ul class="ps-ways">${ways.map((w) => `<li>${w[0]}<span><b>${w[1]}</b><small>${w[2]}</small></span></li>`).join('')}</ul></section>
    ${log.length ? `<section class="ps-sec"><div class="ps-h"><h3>${ICON.clock}Verlauf</h3></div><ol class="ps-log">${log.map((x) => `<li class="${x.p > 0 ? 'in' : x.back ? 'back' : 'out'}"><span>${esc(x.w)}<small>${new Date(x.t).toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric' })}</small></span><b>${x.p > 0 ? '+' : '−'}${num(Math.abs(x.p))}</b></li>`).join('')}</ol></section>` : ''}
    <p class="kk-note">Vapes und Pfand bringen keine Punkte. Tauschen senkt nie deine Liga.</p></div>`;
  const bx = $('.pt-bal', B); if (bx && bx.dataset.to && typeof countUp === 'function') { bx.dataset.v = B._ptsLast != null ? B._ptsLast : bx.dataset.to; countUp(bx, +bx.dataset.to); B._ptsLast = +bx.dataset.to; }
}
/* Ich-Seite: kompakte Karte statt des ganzen Punkte-Kontos */
function ptsMiniHTML() {
  if (!S.wk || !cust(S.me)) return '';
  const b = ptsBal(), L = wkLiga(), nx = ptsNext(b);
  return `<button type="button" class="ps-mini" data-go="punkte" style="--c:${L.l[3]}">${wkEmblem(L.i, 'ps-me')}<span><small>Punkte-Shop · Liga ${esc(L.l[1])}</small><b>${num(b)} Punkte</b><em>${nx ? 'noch ' + num(nx.need) + ' bis ' + eTag(ptsVal(nx.k)) + ' Rabatt' : 'Jetzt Rabatt oder Gratis-Sachen holen'}</em></span>${ICON.chevR}</button>`;
}
document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-ps-free]'); if (!b) return; e.preventDefault(); ptsFreeAsk(b.dataset.psFree); });
