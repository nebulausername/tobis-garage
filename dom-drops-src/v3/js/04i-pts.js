/* ==========================================================================
   PUNKTE-KONTO · Punkte sehen und gegen Vorteile tauschen (ohne Ligen)
   - Gesammelt wird wie bisher (Einkauf nach ptsRule, Challenges, volle Karte).
   - Einlösbar ist, was noch nicht getauscht wurde. Getauscht wird gegen einen
     Code (Gutschein-Art „pts“), den die Theke wie jeden Gutschein anrechnet.
   - Gleicher Kurs für alle.
   - Läuft ein Code ungenutzt ab, kommen die Punkte zurück.
   ========================================================================== */
const PTS_MIN = 500;   /* Rabatt-Code gilt ab 5 € Einkauf (ohne Vape/Pfand) */
const PTS_DAYS = 30;
/* Tausch zählt, solange der Code gültig oder eingelöst ist; abgelaufen und ungenutzt = Punkte zurück */
const ptsLive = (x) => { const v = S.vouchers.find((y) => y.id === x.vid); return !v || v.status === 'redeemed' || vOk(v); };
const ptsSpent = () => (S.wk && S.wk.red ? S.wk.red.filter(ptsLive).reduce((a, x) => a + x.p, 0) : 0);
const ptsBal = () => (S.wk ? Math.max(0, wkRuhm() - ptsSpent()) : 0);
/* Gleicher Kurs für alle (keine Ligen mehr) */
const ptsBonus = () => 0;
const ptsVal = (k) => PTS_TAUSCH[k][1];
function ptsSwap(k) {
  const t = PTS_TAUSCH[k]; if (!t || !S.wk || !hasCust(S.me) || ptsBal() < t[0]) return null;
  const id = 'pt-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), val = ptsVal(k);
  const v = issueVoucher(S.me, id, { kind: 'pts', val, min: PTS_MIN, days: PTS_DAYS }); if (!v) return null;
  S.wk.red = S.wk.red || []; S.wk.red.push({ id, t: Date.now(), p: t[0], val, vid: v.id });
  inboxAdd(num(t[0]) + ' Punkte getauscht: ' + eur(val) + ' Rabatt', 'gift', { big: '−' + eTag(val), kick: 'Punkte-Rabatt · ab ' + eur(PTS_MIN) + ' · ' + PTS_DAYS + ' Tage gültig' });
  commit('club'); return v;
}
/* Nächstes Tausch-Ziel: welche Stufe, wie viele Punkte fehlen */
function ptsNext(bal = ptsBal()) {
  const k = PTS_TAUSCH.findIndex((t) => bal < t[0]);
  return k < 0 ? null : { k, need: PTS_TAUSCH[k][0] - bal, f: clamp(bal / PTS_TAUSCH[k][0], 0, 1) };
}
/* Alle Angebote (Gratis-Sachen + Rabatt-Stufen) für „Jetzt holen“ und das nächste Ziel */
/* Eigene Icons statt Emojis: Sprite in body.html (snack, drink, combo, myst, rab, all) */
const VI = (k) => `<svg class="vi vi-${k}" viewBox="0 0 64 64" aria-hidden="true"><use href="#vi-${k}"/></svg>`;
function ptsOffers() {
  const r = PTS_TAUSCH.map((t, k) => ({ p: t[0], n: eTag(ptsVal(k)) + ' Rabatt', e: VI('rab'), a: `data-pts-swap="${k}"` }));
  const f = (typeof PTS_FREE !== 'undefined' ? PTS_FREE : []).map((x) => ({ p: x.p, n: x.n, e: VI(x.id), a: `data-ps-free="${x.id}"` }));
  return f.concat(r).sort((a, b) => a.p - b.p);
}
/* Kopf: Stand, Ring zum nächsten Ziel, „Jetzt holen“-Leiste */
function ptsBoxHTML(chips = '') {
  if (!S.wk || !hasCust(S.me)) return '';
  const bal = ptsBal(), of = ptsOffers(), can = of.filter((o) => bal >= o.p).sort((a, b) => b.p - a.p), nx = of.find((o) => bal < o.p), f = nx ? clamp(bal / nx.p, 0, 1) : 1;
  return `<section class="pt-box pt-hero" aria-labelledby="ptH"><i class="rgx" aria-hidden="true"><i></i></i>
    <div class="pt-hd"><div class="pt-bt"><small id="ptH">${IC_RUHM}Deine Punkte</small><b class="pt-bal" data-to="${bal}">${num(bal)}</b><span>${can.length ? `<b class="pt-can">${can.length} ${can.length === 1 ? 'Vorteil' : 'Vorteile'}</b> jetzt drin` : 'Sammel weiter – bald ist was drin'}</span>${nx ? `<small class="pt-goal">Nächstes Ziel: <b>${nx.e} ${esc(nx.n)}</b></small>` : ''}</div>
      <span class="pt-ring" style="--f:${f.toFixed(3)}" role="img" aria-label="${nx ? 'Noch ' + num(nx.p - bal) + ' Punkte bis ' + esc(nx.n) : 'Alles drin'}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="pt-rb" cx="50" cy="50" r="44"/><circle class="pt-rf" cx="50" cy="50" r="44" pathLength="100" stroke-dasharray="${(f * 100).toFixed(1)} 100"/></svg><span><i>${nx ? nx.e : VI('all')}</i><small>${nx ? 'noch ' + num(nx.p - bal) : 'alles drin'}</small></span></span></div>
    ${can.length ? `<div class="pt-now"><small>Jetzt holen</small><div class="pt-nowr">${can.map((o) => `<button type="button" class="pt-nc" ${o.a}><span aria-hidden="true">${o.e}</span>${esc(o.n)}</button>`).join('')}</div></div>` : ''}
    ${chips}
  </section>`;
}
/* Rabatt-Stufen */
function ptsRabattHTML() {
  const bal = ptsBal();
  return PTS_TAUSCH.map((t, k) => {
    const ok = bal >= t[0], v = ptsVal(k);
    return `<button type="button" class="pt-t${ok ? ' ok' : ''}" data-pts-swap="${k}"${ok ? '' : ' aria-disabled="true"'} style="--k:${k}"><span class="pt-tp">${num(t[0])} P</span><b>−${eTag(v)}</b><small>${ok ? 'Jetzt tauschen' : 'noch ' + num(t[0] - bal)}</small></button>`;
  }).join('');
}
async function ptsAsk(k) {
  const t = PTS_TAUSCH[k]; if (!t) return;
  const bal = ptsBal();
  if (!hasCust(S.me)) { toast('Erst Club-Karte holen – dann sammelst du Punkte.', 'info'); return; }
  if (bal < t[0]) { toast('Dir fehlen noch ' + num(t[0] - bal) + ' Punkte für diese Stufe.', 'info'); return; }
  const v0 = ptsVal(k);
  const a = await confirmDlg({ title: 'Punkte gegen Rabatt tauschen?', html: `<div class="pt-cf"><p class="pt-cfv"><span>${num(t[0])} Punkte</span>${ICON.arrow}<b>−${eTag(v0)}</b></p>
    <ul><li>Rabatt-Code für deinen nächsten Einkauf ab ${eur(PTS_MIN)} (ohne Vapes, Alkohol, Energy, Pfand)</li><li>${PTS_DAYS} Tage gültig · 1 Gutschein pro Einkauf</li><li>Nicht genutzt? Dann bekommst du die Punkte zurück</li></ul>
    <p class="pt-cfr">Danach noch <b>${num(bal - t[0])}</b> Punkte zum Tauschen.</p></div>`,
    actions: [{ k: 'y', label: 'Tauschen · −' + eTag(v0), cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] });
  if (a !== 'y') return;
  const v = ptsSwap(k); if (!v) { toast('Tauschen gerade nicht möglich.', 'alert'); return; }
  buzz([10, 30, 14]); announce(eur(v.val) + ' Rabatt-Code erstellt.');
  toast(eTag(v.val) + ' Rabatt liegt in deiner Gutschein-Tasche', 'gift');
  setTimeout(() => zcCode(v.id), 260);
}
document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-pts-swap]'); if (!b) return; e.preventDefault(); ptsAsk(int(b.dataset.ptsSwap, -1)); });
