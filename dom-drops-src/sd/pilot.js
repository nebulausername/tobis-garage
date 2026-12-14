/* ==========================================================================
   SÖMMERDA DRINKS · Pilot-Rechner (intern, Beispielwerte)
   Ergebnis = A × D − N × Z × L / 60 − F
   Schwelle = aufrunden((N × Z × L / 60 + F) / D), nur bei D > 0
   ========================================================================== */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const eur = (n) => (Object.is(Math.round(n * 100), -0) ? 0 : n).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' });
const num = (n, d = 2) => n.toLocaleString('de-DE', { maximumFractionDigits: d });
const ic = (n) => ICON[n] || '';
const icons = (root = document) => $$('[data-i]', root).forEach((el) => { if (el.dataset.iDone) return; el.dataset.iDone = 1; el.insertAdjacentHTML('afterbegin', ICON[el.dataset.i] || ''); });
const parse = (s) => { s = String(s).trim().replace(/\s|€/g, ''); if (!s) return NaN; if (/,/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); return /^-?\d*\.?\d+$/.test(s) ? Number(s) : NaN; };
let tT = 0;
function toast(m) { const t = $('#toast'); t.innerHTML = ic('check') + '<span>' + esc(m) + '</span>'; t.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('on'), 2600); }

const KEY = 'sd.pilot.v1', OPEN_DAYS = 26;
const F = [
  { k: 'N', l: 'Abholungen pro Monat', s: 'N', d: 60, int: true, h: 'abgeholte Onlinevorgänge' },
  { k: 'A', l: 'davon wirklich zusätzlich', s: 'A', d: 15, int: true, h: 'Käufe, die es ohne Abholung nicht gegeben hätte' },
  { k: 'D', l: 'Beitrag je Zusatzkauf (€)', s: 'D', d: 4, neg: true, h: 'nach Wareneinsatz und variablen Kosten' },
  { k: 'Z', l: 'Zusatzminuten je Tüte', s: 'Z', d: 2, h: 'gegenüber dem bisherigen Ablauf' },
  { k: 'L', l: 'Personalkosten (€ / Std.)', s: 'L', d: 18, h: 'inklusive Nebenkosten' },
  { k: 'B', l: 'Betreuung (€ / Monat)', s: 'F', d: 30, h: 'Pflege, Anbieter, Wartung' },
  { k: 'E', l: 'Einrichtung einmalig (€)', s: 'F', d: 450, h: 'fällt am Anfang an' },
  { k: 'M', l: 'Einrichtung verteilt auf Monate', s: '', d: 12, int: true, min: 1, h: 'nur für den Vergleich' },
  { k: 'O', l: 'Sonstiges (€ / Monat)', s: 'F', d: 10, h: 'Nachrichten, Rabatte, Nichtabholungen · nichts doppelt' }
];
const COLS = ['Tag', 'Anfragen', 'Abgeholt', 'Neu davon', 'Nicht abgeholt', 'Abholumsatz (€)', 'Packzeit (Min.)', 'Laden vorher (€)', 'Laden Test (€)'];
const st = load();
function load() {
  try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && v.v === 1 && Array.isArray(v.rows) && v.rows.length === 14) return v; } catch (e) { /* defekt → Beispiel */ }
  return { v: 1, f: Object.fromEntries(F.map((x) => [x.k, String(x.d).replace('.', ',')])), rows: Array.from({ length: 14 }, () => Array(8).fill('')), ex: true };
}
let saved = true;
function save() { st.ex = false; try { localStorage.setItem(KEY, JSON.stringify(st)); saved = true; } catch (e) { saved = false; } }

function vals() {
  const v = {}, bad = [];
  F.forEach((x) => { const n = parse(st.f[x.k]); v[x.k] = n; if (!Number.isFinite(n) || (!x.neg && n < 0) || (x.int && !Number.isInteger(n)) || (x.min && n < x.min)) bad.push(x.k); });
  if (!bad.includes('A') && !bad.includes('N') && v.A > v.N) bad.push('A');
  return { v, bad };
}
function calc(v) {
  const r2 = (n) => Math.round(n * 100) / 100;
  const labor = r2(v.N * v.Z * v.L / 60), fix = r2(v.B + v.E / v.M + v.O), cost = r2(labor + fix), gain = r2(v.A * v.D), res = r2(gain - cost);
  const thr = v.D > 0 ? Math.ceil(cost / v.D - 1e-9) : Infinity;
  return { labor, fix, cost, gain, res, thr, perMin: r2(v.N * v.L / 60) };
}

function fields() {
  $('#fields').innerHTML = F.map((x) => `<label class="field"><span>${esc(x.l)}${x.s ? `<i>${x.s}</i>` : ''}</span><input class="input" id="f-${x.k}" data-f="${x.k}" inputmode="decimal" autocomplete="off" value="${esc(st.f[x.k])}" aria-describedby="fh-${x.k}"><small id="fh-${x.k}">${esc(x.h)}</small></label>`).join('');
}
function draw() {
  const { v, bad } = vals();
  F.forEach((x) => { const i = $('#f-' + x.k); if (bad.includes(x.k)) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); });
  $('#state').textContent = !saved ? 'Speichern im Browser blockiert · CSV sichern.' : st.ex ? 'Beispielwerte · durch Ladenwerte ersetzen.' : 'Lokal in diesem Browser gespeichert.';
  const R = $('#res');
  if (bad.length) {
    R.innerHTML = `<h2 id="h2">Ergebnis</h2><p class="note err">${ic('alert')}<span>Bitte prüfen: ${bad.map((k) => esc(F.find((x) => x.k === k).l)).join(', ')}. ${bad.includes('A') && v.A > v.N ? 'Zusätzliche Käufe können nicht mehr sein als Abholungen. ' : ''}Ganze Zahlen bei Abholungen und Monaten, keine negativen Kosten.</span></p>`;
    $('#scen').innerHTML = ''; $('#sens').innerHTML = ''; return;
  }
  const c = calc(v), neg = c.res < 0;
  const thrL = v.D <= 0 ? 'Mit D ≤ 0 gibt es in diesem Modell keine erreichbare Schwelle.' : c.thr > v.N ? `Nötig wären ${c.thr} zusätzliche Käufe, aber es gibt nur ${v.N} Abholungen: im Modell nicht erreichbar.` : `Mindestens <b>${c.thr} von ${v.N}</b> Abholungen müssen zusätzliche Käufe sein (${num(100 * c.thr / v.N, 0)} %).`;
  R.innerHTML = `<h2 id="h2" class="sr">Ergebnis</h2><span class="tiny" style="color:#D9CCF0">Ergebnis pro Monat · Beispielrechnung</span>
    <div class="big${neg ? ' neg' : ''}">${c.res > 0 ? '+' : ''}${eur(c.res)}</div>
    <div class="kv"><div><span>Zusätzlicher Beitrag A × D</span><b>${eur(c.gain)}</b></div><div><span>Packzeit N × Z × L / 60</span><b>${eur(c.labor)}</b></div><div><span>Fixkosten F = ${eur(v.B)} + ${eur(v.E)} / ${v.M} + ${eur(v.O)}</span><b>${eur(c.fix)}</b></div><div><span>Schwelle</span><b>${Number.isFinite(c.thr) ? c.thr + ' Zusatzkäufe' : '–'}</b></div></div>
    <div class="formula" tabindex="0" aria-label="Rechenweg">Ergebnis = A × D − N × Z × L / 60 − F<br>= ${v.A} × ${eur(v.D)} − ${v.N} × ${num(v.Z)} × ${eur(v.L)} / 60 − ${eur(c.fix)}<br>= ${eur(c.gain)} − ${eur(c.labor)} − ${eur(c.fix)} = <b>${eur(c.res)}</b>${v.D > 0 ? `<br>Schwelle = aufrunden((${eur(c.labor)} + ${eur(c.fix)}) / ${eur(v.D)}) = aufrunden(${num(c.cost / v.D, 3)}) = <b>${c.thr}</b>` : ''}</div>
    <p class="small" style="margin-top:10px">${thrL}</p>
    <p class="note">${ic('info')}<span>Die Einrichtung kostet einmalig ${eur(v.E)} und fällt am Anfang an. Die Verteilung auf ${v.M} Monate dient nur dem Vergleich.</span></p>
    ${neg ? fixes(v, c) : ''}`;
  icons(R); scen(v, c);
}
function fixes(v, c) {
  const L = [];
  if (v.Z > 0) { const z2 = Math.max(0, Math.round((v.Z - 1) * 10) / 10), save = Math.round(v.N * (v.Z - z2) * v.L / 60 * 100) / 100; L.push(`<b>Packzeit senken:</b> feste Tüten vorpacken, Bestand einmal morgens bestätigen. ${num(v.Z)} → ${num(z2)} Minuten spart ${eur(save)} im Monat.`); }
  if (v.D > 0) { const t2 = Math.ceil((c.cost) / (v.D + 1) - 1e-9); L.push(`<b>Beitrag je Kauf erhöhen:</b> Tüten mit Getränk statt Einzelartikel. Mit ${eur(v.D + 1)} je Zusatzkauf sinkt die Schwelle auf ${t2}.`); }
  if (v.B + v.O > 0) L.push(`<b>Laufende Kosten prüfen:</b> Betreuung und Sonstiges (${eur(v.B + v.O)} im Monat) nur, wenn sie wirklich anfallen. Nichts doppelt erfassen.`);
  if (Number.isFinite(c.thr) && c.thr <= v.N) L.push(`<b>Nachfrage messen statt schätzen:</b> Es fehlen ${c.thr - v.A} zusätzliche Käufe. Umfrage an der Kasse und Quellen-Links zeigen, ob Kunden wirklich neu kommen.`);
  L.push('<b>Weniger pflegen:</b> nur drei feste Tüten und eine Bestandsampel pro Tüte testen.');
  L.push('<b>Rabatt nicht erhöhen:</b> Ein winziger Punkterabatt allein rechtfertigt keine zweite Anfahrt.');
  L.push('<b>Stoppregel:</b> Bleibt das Ergebnis nach der Anpassung negativ oder fehlt die Nachfrage, den Ausbau stoppen.');
  return `<div class="fix"><h3>Was hilft, wenn es nicht reicht</h3><ul>${L.map((x) => `<li>${x}</li>`).join('')}</ul></div>`;
}
function scen(v, c) {
  const Ds = v.D > 0 ? [...new Set([v.D - 1, v.D, v.D + 1].filter((d) => d > 0).map((d) => Math.round(d * 100) / 100))] : [v.D];
  const As = [...new Set([0, Math.round(v.N * 0.1), Math.round(v.N * 0.25), v.A, Number.isFinite(c.thr) && c.thr <= v.N ? c.thr : null, Math.round(v.N * 0.5), v.N].filter((a) => a != null && a >= 0 && a <= v.N))].sort((a, b) => a - b);
  const cell = (a, d) => { const r = Math.round((a * d - c.cost) * 100) / 100; return `<td class="${r < 0 ? 'neg' : 'pos'}${a === v.A && d === v.D ? ' cur' : ''}">${r > 0 ? '+' : ''}${eur(r)}</td>`; };
  $('#scen').innerHTML = `<table class="scen"><caption class="sr">Ergebnis pro Monat nach zusätzlichen Käufen und Beitrag je Kauf</caption><thead><tr><th scope="col">Zusätzliche Käufe</th>${Ds.map((d) => `<th scope="col">D = ${eur(d)}</th>`).join('')}</tr></thead><tbody>${As.map((a) => `<tr${a === v.A ? ' class="cur"' : ''}><th scope="row">${a} von ${v.N}${a === c.thr ? ' · Schwelle' : ''}${a === v.A ? ' · aktuell' : ''}</th>${Ds.map((d) => cell(a, d)).join('')}</tr>`).join('')}</tbody></table>`;
  $('#sens').innerHTML = `<p class="note">${ic('clock')}<span>Eine zusätzliche Packminute bei gleicher Menge kostet <b>${eur(c.perMin)}</b> im Monat. Zehn Abholungen mehr ohne zusätzliche Käufe kosten ${eur(Math.round(10 * v.Z * v.L / 60 * 100) / 100)}.</span></p>`;
  icons($('#sens'));
}

/* ---------- Tagesliste ---------- */
function rows() {
  $('#head').innerHTML = COLS.map((c) => `<th scope="col">${c}</th>`).join('');
  $('#rows').innerHTML = st.rows.map((r, j) => `<tr id="r${j}"><td>${j + 1}</td>${r.map((x, i) => `<td><input data-r="${j}" data-c="${i}" inputmode="decimal" autocomplete="off" aria-label="Tag ${j + 1} ${COLS[i + 1]}" value="${esc(x)}"></td>`).join('')}</tr>`).join('');
}
function summary() {
  const { v, bad } = vals(); let agg = Array(8).fill(0), count = 0, pairs = 0; const badR = [];
  st.rows.forEach((t, j) => {
    const tr = $('#r' + j); tr.classList.remove('bad');
    if (t.every((x) => String(x).trim() === '')) return;
    const r = t.map(parse);
    if (t.slice(0, 6).some((x) => String(x).trim() === '') || r.slice(0, 6).some((x) => !Number.isFinite(x) || x < 0) || !r.slice(0, 4).every(Number.isInteger) || r[1] + r[3] > r[0] || r[2] > r[1] || (String(t[6]).trim() === '') !== (String(t[7]).trim() === '') || (String(t[6]).trim() !== '' && (!Number.isFinite(r[6]) || !Number.isFinite(r[7])))) { badR.push(j + 1); tr.classList.add('bad'); return; }
    r.forEach((x, i) => { if (Number.isFinite(x)) agg[i] += x; }); count++; if (String(t[6]).trim() !== '') pairs++;
  });
  const [req, paid, fresh, miss, rev, min, before, after] = agg, L = bad.length ? NaN : v.L, fixDays = bad.length ? NaN : calc(v).fix * count / OPEN_DAYS;
  const S = $('#summary');
  if (badR.length) { S.innerHTML = `<b>Bitte prüfen: Tag ${badR.join(', ')}.</b> Die ersten sechs Zahlen ausfüllen, auch bei null. Abgeholt + nicht abgeholt ≤ Anfragen, Neu ≤ Abgeholt. „Laden vorher“ und „Laden Test“ immer zusammen.`; return; }
  if (!count) { S.textContent = 'Noch keine Messdaten. Täglich nach Ladenschluss eine Zeile ausfüllen.'; return; }
  const work = Number.isFinite(L) ? min * L / 60 : NaN;
  S.innerHTML = `${count} ${count === 1 ? "Öffnungstag" : "Öffnungstage"} · ${req} Anfragen · ${paid} abgeholt · ${fresh} bestätigte Erstbesuche · ${miss} nicht abgeholt
    <b class="big2">${eur(rev)}</b>Abholumsatz ohne Pfand · abgeholt ${req ? num(100 * paid / req, 1) + ' %' : '–'} · Packzeit ${num(min, 0)} Min.${Number.isFinite(work) ? ' = ' + eur(work) : ''}
    ${pairs === count && Number.isFinite(work) ? `<b class="big2">${eur(after - before - work - fixDays)}</b>Veränderung des Ladenbeitrags nach Packzeit und anteiligen Fixkosten (${eur(fixDays)} bei ${OPEN_DAYS} Öffnungstagen im Monat). Kein kausaler Nachweis.` : '<br>Für den Ladenvergleich beide Beitragsspalten an jedem Tag ausfüllen.'}`;
}
/* CSV: Semikolon, Dezimalkomma, Schutz gegen Formeln in Tabellenprogrammen */
const cell = (x) => { let s = String(x == null ? '' : x).trim(); if (/^-?\d+([.,]\d+)?$/.test(s)) return s.replace('.', ','); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[;"\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
function csv() {
  const { v, bad } = vals(), c = bad.length ? null : calc(v), L = [];
  L.push(['Sömmerda Drinks · Abholpilot', 'Beispielwerte, kein Geschäftsversprechen'].map(cell).join(';'));
  F.forEach((x) => L.push([x.l, st.f[x.k]].map(cell).join(';')));
  if (c) { L.push(['Ergebnis pro Monat (€)', c.res].map(cell).join(';')); L.push(['Schwelle zusätzliche Käufe', Number.isFinite(c.thr) ? c.thr : 'nicht erreichbar'].map(cell).join(';')); }
  L.push(''); L.push(COLS.map(cell).join(';'));
  st.rows.forEach((r, j) => L.push([j + 1, ...r].map(cell).join(';')));
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + L.join('\r\n')], { type: 'text/csv;charset=utf-8' })); a.download = 'Abholpilot-Soemmerda.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  toast('CSV erstellt.');
}
/* Heutige Kennzahlen aus der Demo dieses Browsers (nur Summen, keine Personen) */
function demo() {
  let C; try { C = SDCore(SD_CONFIG, CATALOG, { load: () => localStorage.getItem('sd.db.v1'), save: () => {} }); } catch (e) { toast('Keine Demo-Daten gefunden.'); return; }
  const T = C.time, k = T.dayKey(C.now()), D = C.db.orders, on = (ts) => ts && T.dayKey(ts) === k;
  const done = D.filter((o) => o.state === 'done' && on(o.paidAt)), { v } = vals();
  const z = Number.isFinite(v.Z) ? v.Z : 2;
  const row = [D.filter((o) => on(o.created)).length, done.length, done.filter((o) => o.survey && o.survey.first === 'ja').length, D.filter((o) => o.state === 'noshow' && on(o.events[o.events.length - 1].ts)).length, done.reduce((a, o) => a + o.sub - o.off, 0) / 100, done.length * z, '', ''];
  let j = st.rows.findIndex((r) => r.every((x) => String(x).trim() === '')); if (j < 0) j = 13;
  st.rows[j] = row.map((x) => (x === '' ? '' : String(Math.round(x * 100) / 100).replace('.', ','))); save(); rows(); summary(); draw();
  toast('Demo-Werte in Tag ' + (j + 1) + ' eingetragen. Ladenbeitrag bitte selbst ergänzen.');
}
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.dataset.f) { st.f[t.dataset.f] = t.value; save(); draw(); summary(); }
  if (t.dataset.r) { st.rows[+t.dataset.r][+t.dataset.c] = t.value; save(); summary(); }
});
document.addEventListener('click', async (e) => {
  const a = e.target.closest('[data-act]'); if (!a) return;
  const x = a.dataset.act;
  if (x === 'example') { F.forEach((f) => (st.f[f.k] = String(f.d).replace('.', ','))); save(); fields(); draw(); summary(); toast('Beispielwerte geladen.'); }
  if (x === 'csv') csv();
  if (x === 'print') print();
  if (x === 'demo') demo();
  if (x === 'clear') { if (!confirm('Alle 14 Tageszeilen leeren?')) return; st.rows = Array.from({ length: 14 }, () => Array(8).fill('')); save(); rows(); summary(); toast('Tagesliste geleert.'); }
});
(function init() { icons(document); fields(); rows(); draw(); summary(); })();
