/* ==========================================================================
   PUNKTE-KONTO · Punkte sehen, Liga-Bonus nutzen, gegen Rabatt tauschen
   - Gesammelt wird wie bisher (Einkauf 20/200/400, Challenges, Crew, volle Karte).
   - Rang, Liga und Saison zählen ALLE gesammelten Punkte – Tauschen senkt sie nie.
   - Einlösbar ist, was noch nicht getauscht wurde. Getauscht wird gegen einen
     Rabatt-Code (Gutschein-Art „pts“), den die Theke wie jeden Gutschein anrechnet.
   - Liga-Bonus: höhere Liga = mehr Rabatt für dieselben Punkte.
   - Läuft ein Rabatt-Code ungenutzt ab, kommen die Punkte zurück.
   ========================================================================== */
const PTS_MIN = 500;   /* Rabatt-Code gilt ab 5 € Einkauf (ohne Vape/Pfand) */
const PTS_DAYS = 30;
/* Tausch zählt, solange der Code gültig oder eingelöst ist; abgelaufen und ungenutzt = Punkte zurück */
const ptsLive = (x) => { const v = S.vouchers.find((y) => y.id === x.vid); return !v || v.status === 'redeemed' || vOk(v); };
const ptsSpent = () => (S.wk && S.wk.red ? S.wk.red.filter(ptsLive).reduce((a, x) => a + x.p, 0) : 0);
const ptsBal = () => (S.wk ? Math.max(0, wkRuhm() - ptsSpent()) : 0);
const ptsBonus = (i = wkLiga().i) => PTS_BONUS[i] || 0;
/* Rabattwert mit Liga-Bonus, auf 10 Cent gerundet */
const ptsVal = (k, i) => Math.round(PTS_TAUSCH[k][1] * (100 + ptsBonus(i)) / 1000) * 10;
function ptsSwap(k) {
  const t = PTS_TAUSCH[k]; if (!t || !S.wk || !cust(S.me) || ptsBal() < t[0]) return null;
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
/* Liga-Vorteile: was jede Liga freischaltet (Rabatt-Bonus aus PTS_BONUS, Mystery-Tüte ab Boss) */
const LIGA_VT = ['Rabatte zum Basis-Kurs', 'Jeder Rabatt +10 % mehr wert', 'Jeder Rabatt +20 % mehr wert', 'Jeder Rabatt +30 % mehr wert · Mystery-Tüte frei', 'Jeder Rabatt +50 % mehr wert · Mystery-Tüte · goldenes Wappen'];
/* Alle Angebote (Rabatt-Stufen + Gratis-Sachen) für „Jetzt drin“ und das nächste Ziel */
function ptsOffers(L = wkLiga()) {
  const r = PTS_TAUSCH.map((t, k) => ({ p: t[0], n: eTag(ptsVal(k, L.i)) + ' Rabatt' }));
  const f = (typeof PTS_FREE !== 'undefined' ? PTS_FREE : []).filter((x) => !x.lg || L.i >= x.lg).map((x) => ({ p: x.p, n: x.n }));
  return r.concat(f).sort((a, b) => a.p - b.p);
}
/* Kopf: Stand, Liga, was gerade drin ist, nächstes Ziel */
function ptsBoxHTML(chips = '') {
  if (!S.wk || !cust(S.me)) return '';
  const bal = ptsBal(), L = wkLiga(), b = ptsBonus(L.i), col = L.l[3], of = ptsOffers(L), can = of.filter((o) => bal >= o.p), nx = of.find((o) => bal < o.p);
  return `<section class="pt-box" aria-labelledby="ptH" style="--lc:${col}">
    <div class="pt-hd"><span class="pt-ic" aria-hidden="true">${IC_RUHM}</span><div class="pt-bt"><small id="ptH">Deine Punkte</small><b class="pt-bal" data-to="${bal}">${num(bal)}</b><span>${can.length ? `<b class="pt-can">${can.length} Vorteile</b> jetzt drin` : 'Sammel weiter – bald ist was drin'}</span></div>
      <span class="pt-lg" style="--c:${col}">${wkEmblem(L.i, 'pt-lge')}<small>Liga</small><b>${esc(L.l[1])}</b><em>${b ? '+' + b + ' % Rabatt' : 'Basis-Kurs'}</em></span></div>
    <p class="pt-nx">${nx ? `Nächstes Ziel: <b>${esc(nx.n)}</b> · noch <b>${num(nx.p - bal)} Punkte</b>` : `<b>Alles drin!</b> Hol dir, was du magst.`}<i style="--f:${(nx ? clamp(bal / nx.p, 0, 1) : 1).toFixed(3)}" aria-hidden="true"></i></p>
    ${chips}
  </section>`;
}
/* Rabatt-Stufen (mit Liga-Bonus) */
function ptsRabattHTML() {
  const bal = ptsBal(), L = wkLiga(), b = ptsBonus(L.i);
  return PTS_TAUSCH.map((t, k) => {
    const ok = bal >= t[0], v = ptsVal(k, L.i);
    return `<button type="button" class="pt-t${ok ? ' ok' : ''}" data-pts-swap="${k}"${ok ? '' : ' aria-disabled="true"'} style="--k:${k}"><span class="pt-tp">${num(t[0])} P</span><b>−${eTag(v)}</b><small>${ok ? 'Jetzt tauschen' : 'noch ' + num(t[0] - bal)}</small>${b && v > t[1] ? `<i class="pt-tb">+${b} %</i>` : ''}</button>`;
  }).join('');
}
/* Liga-Leiter + was die aktuelle und die nächste Liga bringt */
function ptsLigaHTML() {
  const L = wkLiga();
  const perks = WK_LIGEN.map((l, i) => `<li class="${i === L.i ? 'on' : i < L.i ? 'done' : ''}" style="--c:${l[3]}"${i === L.i ? ' aria-current="step"' : ''}>${wkEmblem(i, 'pt-le')}<b>${esc(l[1])}</b><small>${i ? '+' + PTS_BONUS[i] + ' %' : 'Basis'}</small></li>`).join('');
  const lf = ((L.i + (L.nx ? L.f : 0)) / (WK_LIGEN.length - 1) * 100).toFixed(1);
  const card = (i, now) => `<div class="pt-lv${now ? ' now' : ''}" style="--c:${WK_LIGEN[i][3]}">${wkEmblem(i, 'pt-lve')}<span><small>${now ? 'Deine Liga' : 'Nächste Liga · ab ' + num(WK_LIGEN[i][2]) + ' Punkten'}</small><b>${esc(WK_LIGEN[i][1])}</b><em>${esc(LIGA_VT[i])}</em></span></div>`;
  return `<div class="pt-lad"><div class="pt-lad-r"><i class="pt-lad-t" style="--lf:${lf}%" aria-hidden="true"></i><ol class="pt-lgs" aria-label="Liga-Leiter, deine Liga: ${esc(L.l[1])}">${perks}</ol></div>
    <div class="pt-lvs">${card(L.i, true)}${L.nx ? card(L.i + 1, false) : ''}</div>
    <p class="pt-lad-nx">${L.nx ? `Noch <b>${num(L.nx[2] - L.r)} Punkte</b> bis <b>${esc(L.nx[1])}</b> – deine Liga sinkt nie, auch nicht beim Tauschen.` : `<b>Legende!</b> Höchste Liga, alle Vorteile frei.`}</p></div>`;
}
async function ptsAsk(k) {
  const t = PTS_TAUSCH[k]; if (!t) return;
  const bal = ptsBal();
  if (!cust(S.me)) { toast('Erst Club-Karte holen – dann sammelst du Punkte.', 'info'); return; }
  if (bal < t[0]) { toast('Dir fehlen noch ' + num(t[0] - bal) + ' Punkte für diese Stufe.', 'info'); return; }
  const v0 = ptsVal(k), b = ptsBonus();
  const a = await confirmDlg({ title: 'Punkte gegen Rabatt tauschen?', html: `<div class="pt-cf"><p class="pt-cfv"><span>${num(t[0])} Punkte</span>${ICON.arrow}<b>−${eTag(v0)}</b></p>
    <ul><li>Rabatt-Code für deinen nächsten Einkauf ab ${eur(PTS_MIN)} (ohne Vapes, Alkohol, Energy, Pfand)</li><li>${PTS_DAYS} Tage gültig · 1 Gutschein pro Einkauf</li>${b ? `<li>Liga-Bonus: <b>+${b} %</b> schon drin</li>` : ''}<li>Deine Liga und dein Platz an der Wand bleiben gleich</li></ul>
    <p class="pt-cfr">Danach noch <b>${num(bal - t[0])}</b> Punkte zum Tauschen.</p></div>`,
    actions: [{ k: 'y', label: 'Tauschen · −' + eTag(v0), cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] });
  if (a !== 'y') return;
  const v = ptsSwap(k); if (!v) { toast('Tauschen gerade nicht möglich.', 'alert'); return; }
  buzz([10, 30, 14]); announce(eur(v.val) + ' Rabatt-Code erstellt.');
  toast(eTag(v.val) + ' Rabatt liegt in deiner Gutschein-Tasche', 'gift');
  setTimeout(() => zcCode(v.id), 260);
}
document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-pts-swap]'); if (!b) return; e.preventDefault(); ptsAsk(int(b.dataset.ptsSwap, -1)); });
