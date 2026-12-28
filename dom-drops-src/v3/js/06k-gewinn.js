/* ============================================================
   §103 · Gewinn-Rechner im Händlerbereich
   Der Inhaber tippt seine eigenen Zahlen ein. Gerechnet wird ein Monat, vorsichtig:
   Budgets zählen voll als Kosten, alle Punkte gelten als eingelöst (zum besten Kurs).
   Schätzung, keine Zusage. Alles bleibt auf diesem Gerät.
   ============================================================ */
const BizGewinn = (() => {
  const DEF = { n: 100, v: 4, b: 800, m: 35, up: 15, add: 50, fee: 10000, day: -1 };
  const LIM = { n: [1, 20000], v: [0.5, 60], b: [50, 100000], m: [5, 80], up: [0, 200], add: [0, 10000], fee: [0, 100000], day: [-1, 6] };
  const MONEY = ['b', 'add', 'fee'];
  /* bester Tauschkurs in Cent pro Punkt (2.000 Punkte = 6 € → 0,3 Cent) */
  const PT_VAL = Math.max(...PTS_TAUSCH.map(([p, c]) => c / p));
  const get = () => { const g = S.ui.gw && typeof S.ui.gw === 'object' ? S.ui.gw : {}, o = Object.assign({}, DEF, { m: S.settings.margin, day: S.settings.dblDay }); Object.keys(DEF).forEach((k) => { if (Number.isFinite(g[k])) o[k] = clamp(g[k], ...LIM[k]); }); return o; };
  /* Anteil der Einkäufe, die die Stempel-Schwelle schaffen: Einkäufe streuen um den Durchschnitt (log-logistisch, Median ≈ Schnitt / 1,22) */
  const share = (min, avg) => 1 / (1 + Math.pow(min / (avg / 1.22), 2.7));
  /* Ein Monat mit Regeln s: Mehr-Rohertrag minus alle Belohnungen und App-Kosten (Cent) */
  function calc(i, s, up = i.up, add = i.add) {
    const m = i.m / 100, b0 = i.n * i.v, b1 = b0 * (1 + up / 100), avg = i.b + add;
    const rev1 = b1 * avg, rev = rev1 - b0 * i.b, gross = rev * m;
    const st = b1 * share(s.stampMin, avg) * (s.dblDay >= 0 ? 7 / 6 : 1) / s.stampsReq * s.rewardMax * (1 - m);
    /* große Einkäufe bringen doppelte Punkte: ihr Umsatzanteil (Streuung wie oben, nach Umsatz gewichtet) zählt extra */
    const pts = rev1 * PTS_EUR / 100 * (1 + share(S.settings.fxTiers[1] / 1.49, avg)) * PT_VAL, ch = MKT() ? s.chBudget : 0;
    return { rev, gross, st, pts, cap: s.cap, ch, fee: i.fee, net: gross - st - pts - s.cap - ch - i.fee };
  }
  const r5 = (c) => Math.round(c / 500) * 500;
  /* Faire Empfehlung: Schwelle rund 20 % über dem Durchschnitt, Snack höchstens 3,5 % der gestempelten Umsätze,
     Aktions-Gutschein lässt mindestens 1,50 € übrig, Budgets nur aus dem Überschuss (40 %) */
  function rec(i) {
    const m = i.m / 100, s = S.settings, stampMin = clamp(Math.round(i.b * 1.2 / 100) * 100, 300, 100000);
    const o = { stampMin, stampsReq: s.stampsReq, rewardMax: clamp(Math.floor(s.stampsReq * stampMin * 0.035 / (1 - m) / 50) * 50, 100, 300), vMin: clamp(Math.ceil((PROMO_VAL + 150) / m / 100) * 100, 500, 100000), dblDay: i.day, cap: 0, chBudget: 0 };
    const pot = Math.max(0, calc(i, o).net) * 0.4;
    o.cap = clamp(r5(pot * 0.6), 2000, 10000); o.chBudget = MKT() ? clamp(r5(pot * 0.4), 0, 10000) : s.chBudget; return o;
  }
  /* so viel Prozent mehr Besuche braucht es, damit nichts draufgezahlt wird (null = auch mit doppelt so vielen nicht) */
  function even(i, s) { if (calc(i, s, 100).net < 0) return null; if (calc(i, s, 0).net >= 0) return 0; let a = 0, b = 100; for (let k = 0; k < 24; k++) { const c = (a + b) / 2; if (calc(i, s, c).net < 0) a = c; else b = c; } return Math.ceil(b); }
  const e0 = (c) => { const x = Math.round(c / 100); return (x < 0 ? '−' : '') + Math.abs(x).toLocaleString('de-DE') + ' €'; };
  const sg = (c) => (Math.round(c / 100) > 0 ? '+' : '') + e0(c);
  const cls = (c) => (c > 500 ? 'up' : c < -500 ? 'dn' : 'eq');
  const RULES = [['stampMin', 'Stempel ab', eur], ['rewardMax', 'Gratis-Snack bis', eur], ['vMin', 'Gutscheine ab Einkauf', eur], ['cap', 'Gutscheine höchstens im Monat', eur], ['chBudget', 'Challenge-Preise höchstens im Monat', eur], ['dblDay', 'Tag mit 2 Stempeln', (k) => (k < 0 ? 'keiner' : WDL[k])]];
  const diff = (o) => RULES.filter(([k]) => o[k] !== S.settings[k] && (k !== 'chBudget' || MKT()));
  function out() {
    const i = get(), s = S.settings, r = rec(i), A = calc(i, s), B = calc(i, r), H = calc(i, r, i.up / 2, i.add / 2), d = diff(r), ev = even(i, r);
    const per = (calc(Object.assign({}, i, { n: 1000 }), r).net + r.cap + (MKT() ? r.chBudget : 0) + i.fee) / 1000, need = per > 0 ? Math.ceil((r.cap + (MKT() ? r.chBudget : 0) + i.fee) / per) : null;
    const row = (l, x, y, neg) => `<tr><th scope="row">${l}</th><td>${neg ? e0(-x) : sg(x)}</td><td>${neg ? e0(-y) : sg(y)}</td></tr>`;
    const say = B.net > 500 ? `Mit der Empfehlung bleiben dir geschätzt <b>${e0(B.net).replace(' ', '\u00a0')}</b> im Monat mehr.` : B.net < -500 ? `<b>So lohnt es sich noch nicht.</b> ${need ? 'Mit diesen Regeln brauchst du ungefähr <b>' + num(need) + ' Stammkunden</b>, oder ein kleineres Paket.' : 'Marge oder Mehrumsatz sind zu klein.'}` : 'Du kommst etwa auf null heraus.';
    return `<div class="gw-t"><div class="gw-k"><small>Deine Regeln jetzt</small><b class="${cls(A.net)}">${sg(A.net)}</b><span>im Monat</span></div><div class="gw-k on"><small>Faire Empfehlung</small><b class="${cls(B.net)}">${sg(B.net)}</b><span>im Monat</span></div></div>
      <p class="gw-say">${say}</p>
      <ul class="gw-l"><li>Kommt nur die Hälfte an Mehrumsatz: <b>${sg(H.net)}</b> im Monat</li><li>${ev == null ? 'Kein Gewinn, selbst mit doppelt so vielen Besuchen' : ev === 0 ? 'Rechnet sich schon ohne mehr Besuche' : 'Mit der Empfehlung bist du ab <b>' + ev + ' % mehr Besuchen</b> im Plus'}</li></ul>
      <div class="tbl-wrap"><table class="tbl gw-tb"><caption class="sr">Rechnung pro Monat</caption><thead><tr><th scope="col">Pro Monat</th><th scope="col">Jetzt</th><th scope="col">Empfehlung</th></tr></thead><tbody>${row('Mehr Umsatz', A.rev, B.rev)}${row('Davon Rohertrag', A.gross, B.gross)}${row('Gratis-Snacks (Einkaufspreis)', A.st, B.st, 1)}${row('Punkte-Rabatte', A.pts, B.pts, 1)}${row('Gutscheine, höchstens', A.cap, B.cap, 1)}${MKT() ? row('Challenge-Preise, höchstens', A.ch, B.ch, 1) : ''}${row('App', A.fee, B.fee, 1)}<tr class="gw-sum"><th scope="row">Bleibt übrig</th><td>${sg(A.net)}</td><td>${sg(B.net)}</td></tr></tbody></table></div>
      <h3>Diese Regeln passen zu deinen Zahlen</h3>
      ${d.length ? `<dl class="gw-r">${d.map(([k, l, f]) => `<div><dt>${l}</dt><dd><s>${f(s[k])}</s> ${ICON.arrow}<b>${f(r[k])}</b></dd></div>`).join('')}</dl><button type="button" class="bbtn pri" data-gw-apply>${ICON.check}Empfehlung übernehmen</button>` : '<p class="gw-say">Deine Regeln passen schon.</p>'}
      <p class="fine">Fair bleibt es so: Gesammelte Stempel, Punkte und offene Gutscheine behalten ihren Wert. Neue Regeln gelten nur für neue Einkäufe.</p>`;
  }
  const inV = (k, x) => (MONEY.includes(k) ? (x / 100).toFixed(2).replace('.', ',') : String(x).replace('.', ','));
  const DAYS = [[-1, 'keiner'], [1, 'Montag'], [2, 'Dienstag'], [3, 'Mittwoch'], [4, 'Donnerstag'], [5, 'Freitag'], [6, 'Samstag'], [0, 'Sonntag']];
  function page() {
    const i = get(), f = (k, l, h) => `<label>${l}<input class="b-inp" name="${k}" value="${inV(k, i[k])}" inputmode="decimal" autocomplete="off" maxlength="9">${h ? `<small>${h}</small>` : ''}</label>`;
    return `<div class="bz-h"><div><h2>Gewinn-Rechner</h2><p>Tipp deine Zahlen ein. Das Ergebnis ist eine Schätzung, keine Zusage.</p></div></div>
      <div class="gw"><form class="bcard" id="bzGw" novalidate><h3>Dein Laden <small>pro Monat</small></h3><div class="bform">${f('n', 'Stammkunden mit App')}${f('v', 'Besuche pro Kunde')}${f('b', 'Einkauf im Schnitt (€)')}${f('m', 'Marge (%)', 'Was vom Umsatz nach dem Wareneinkauf bleibt')}</div>
        <h3>Was die App bringen soll <small>deine Annahme</small></h3><div class="bform">${f('up', 'Mehr Besuche (%)')}${f('add', 'Mehr pro Einkauf (€)')}${f('fee', 'App-Kosten im Monat (€)')}<label>Schwacher Tag<select class="b-inp" name="day">${DAYS.map(([k, l]) => `<option value="${k}"${i.day === k ? ' selected' : ''}>${l}</option>`).join('')}</select><small>Dort gäbe es 2 Stempel</small></label></div><p id="bzGwE" role="alert"></p></form>
      <section class="bcard gw-o" id="bzGwO" aria-label="Ergebnis">${out()}</section></div>
      <details class="bcard gw-how"><summary>So wird gerechnet${ICON.chevD}</summary><ul><li>Budgets für Gutscheine und Challenges zählen voll als Kosten, auch wenn sie nicht aufgebraucht werden.</li><li>Alle Punkte gelten als eingelöst, zum besten Tauschkurs.</li><li>Wie viele Einkäufe die Stempel-Schwelle schaffen, ist aus dem Durchschnitt geschätzt.</li><li>Ob wirklich mehr Kunden kommen, zeigt erst der Betrieb. Trag nach vier Wochen deine echten Zahlen ein.</li><li>Ist das Monatsbudget aufgebraucht, gibt es bis zum nächsten Monat keine Aktions-Gutscheine mehr. Das steht auch in den Regeln für Kunden.</li></ul></details>`;
  }
  const NAME = { n: 'Stammkunden', v: 'Besuche', b: 'Einkauf im Schnitt', m: 'Marge', up: 'Mehr Besuche', add: 'Mehr pro Einkauf', fee: 'App-Kosten' };
  function input() {
    const f = document.getElementById('bzGw'); if (!f) return; const g = {}, bad = [];
    Object.keys(DEF).forEach((k) => {
      const t = String(f.elements[k].value).trim().replace(/\s|€|%/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'), x = /^-?\d+(\.\d+)?$/.test(t) ? +t * (MONEY.includes(k) ? 100 : 1) : NaN, y = MONEY.includes(k) || k === 'n' ? Math.round(x) : x, no = !(y >= LIM[k][0] && y <= LIM[k][1]);
      if (NAME[k]) f.elements[k].setAttribute('aria-invalid', String(no)); if (no) { if (NAME[k]) bad.push(NAME[k]); } else g[k] = y;
    });
    const err = document.getElementById('bzGwE'), msg = bad.length ? 'Bitte prüfen: ' + bad.join(', ') + '.' : ''; if (err.textContent !== msg) err.textContent = msg;
    const o = document.getElementById('bzGwO'); o.classList.toggle('off', bad.length > 0); if (bad.length) return;
    S.ui.gw = g; save(); o.innerHTML = out();
  }
  async function apply(V, undoAct) {
    const i = get(), r = rec(i), d = diff(r); if (!d.length) return;
    const less = r.stampMin > S.settings.stampMin || r.rewardMax < S.settings.rewardMax;
    const k = await confirmDlg({ title: 'Regeln übernehmen?', html: `<p>${d.map(([k2, l, f]) => l + ': <b>' + f(r[k2]) + '</b>').join('<br>')}</p>${less ? '<p>Eine Regel wird strenger. Sag es deinen Kunden vorher, zum Beispiel mit einem Aushang.</p>' : ''}`, actions: [{ k: 'y', label: 'Übernehmen', cls: 'btn-cta' }, { k: 'n', label: 'Abbrechen', cls: 'btn-ghost' }] });
    if (k !== 'y') return;
    const snap = JSON.stringify(S); d.forEach(([k2]) => { S.settings[k2] = r[k2]; }); S.settings.margin = clamp(Math.round(i.m), 5, 80); V.sdraft = null;
    addLog('Gewinn-Rechner: Regeln geändert (' + d.map((x) => x[0]).join(', ') + ')'); invalidateCust(); commit('settings', 'club'); Biz.render(); Biz.toast('Neue Regeln gelten ab jetzt.', 'check', undoAct(snap, 'Regeln'));
  }
  return { page, input, apply, calc, rec };
})();
