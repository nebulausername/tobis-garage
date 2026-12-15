/* ==========================================================================
   INTELLIGENZ · lokal, deterministisch, erklärbar
   Kein externer Dienst, keine Daten verlassen das Gerät. Jede Zahl hat eine
   offene Formel und ein „Warum“; die Selbsttests prüfen sie per Backtest.
   ========================================================================== */
const AI = { alpha: .12, beta: .02, lead: 3, review: 7, z: 1.65, churnK: 1.8 };
const median = (a) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const WDL = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

/* ---------- Absatzprognose: Holt (Niveau + Trend) auf wochentagsbereinigten Tageswerten ---------- */
let _DM = null, _DMK = '';
/* Tagesabsatz je Produkt; Index 0 = ältester Tag, GEN.days − 1 = heute */
function demandMatrix() {
  const H = genHistory(); if (_DM && _DMK === _HK) return _DM;
  const m = {}; H.orders.forEach((o) => o.L.forEach(([id, q]) => { (m[id] = m[id] || new Array(GEN.days).fill(0))[GEN.days - 1 - o.ago] += q; }));
  _DMK = _HK; return (_DM = m);
}
const wdAgo = (ago) => new Date(dayStart(ago)).getUTCDay();
function holtFit(y, wd, a = AI.alpha, b = AI.beta) {
  const sum = Array(7).fill(0), cnt = Array(7).fill(0); y.forEach((v, i) => { sum[wd[i]] += v; cnt[wd[i]]++; });
  const dayMean = sum.map((s, d) => (cnt[d] ? s / cnt[d] : 0)), open = dayMean.filter((v) => v > 0), mean = open.length ? open.reduce((x, v) => x + v, 0) / open.length : 0;
  const sf = dayMean.map((v) => (mean ? v / mean : 0));
  let L = null, T = 0; const res = [];
  y.forEach((v, i) => {
    const s = sf[wd[i]]; if (!s) return; const x = v / s;
    if (L === null) { L = x; return; }
    res.push(v - (L + T) * s);
    const L0 = L; L = a * x + (1 - a) * (L + T); T = b * (L - L0) + (1 - b) * T;
  });
  return { L: L || 0, T, sf, sd: Math.sqrt(res.reduce((q, r) => q + r * r, 0) / Math.max(1, res.length)), mean };
}
const holtAhead = (m, wds) => wds.map((d, h) => Math.max(0, (m.L + (h + 1) * m.T) * m.sf[d]));
/* Prognose ab heute: reicht der verfügbare Bestand wie lange, wie viel nachbestellen? */
const FC_C = new Map();
function forecast(id, avl) {
  const av0 = avl == null ? avail(id) : avl, key = id + '|' + av0 + '|' + todayISO();
  const hit = FC_C.get(key); if (hit) return hit;
  if (FC_C.size > 600) FC_C.clear();
  const r = forecast0(id, av0); FC_C.set(key, r); return r;
}
function forecast0(id, avl) {
  const s = demandMatrix()[id] || new Array(GEN.days).fill(0), y = s.slice(-91, -1), wd = y.map((_, i) => wdAgo(90 - i));
  const m = holtFit(y, wd), next = holtAhead(m, Array.from({ length: 35 }, (_, h) => wdAgo(-h)));
  const av = avl == null ? avail(id) : avl;
  let left = av, days = null;
  for (let h = 0; h < next.length; h++) { if (next[h] >= left && next[h] > 0) { days = h + left / next[h]; break; } left -= next[h]; }
  const H = AI.lead + AI.review, need = next.slice(0, H).reduce((x, v) => x + v, 0), safety = AI.z * m.sd * Math.sqrt(H);
  const order = Math.max(0, Math.ceil(need + safety - av));
  const peak = m.sf.indexOf(Math.max(...m.sf));
  return { perDay: m.mean, days, order, safety: Math.ceil(safety), next: next.slice(0, 14), sf: m.sf, peak, av,
    why: 'Ø ' + m.mean.toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' pro Öffnungstag (90 Tage), ' + WDL[peak] + ' ×' + m.sf[peak].toLocaleString('de-DE', { maximumFractionDigits: 2 }) + '. Bestellmenge = Bedarf für ' + AI.lead + ' Tage Lieferzeit + ' + AI.review + ' Tage Reichweite + Sicherheitsbestand ' + Math.ceil(safety) + ' − verfügbar ' + av + '.' };
}
/* Backtest: 90 Tage lernen, die folgenden 28 Tage vorhersagen */
function backtest(id, H = 28) {
  const s = demandMatrix()[id]; if (!s) return null;
  const end = GEN.days - 1, tr = s.slice(end - H - 90, end - H), te = s.slice(end - H, end);
  const wdTr = tr.map((_, i) => wdAgo(H + 90 - i)), wdTe = te.map((_, i) => wdAgo(H - i));
  const f = holtAhead(holtFit(tr, wdTr), wdTe), flat = tr.slice(-28).reduce((x, v) => x + v, 0) / 28;
  const mae = (p) => te.reduce((x, v, i) => x + Math.abs(v - p[i]), 0) / te.length;
  const wk = (a) => [0, 1, 2, 3].map((w) => a.slice(w * 7, w * 7 + 7).reduce((x, v) => x + v, 0));
  const A = wk(te), F = wk(f), mape = A.reduce((x, v, i) => x + (v ? Math.abs(v - F[i]) / v : 0), 0) / A.filter((v) => v).length;
  return { mae: mae(f), maeFlat: mae(te.map(() => flat)), mape };
}

/* ---------- Abwanderungs-Risiko: Tage seit letztem Besuch ÷ persönlicher Median-Abstand ---------- */
function churnScore(ts, now = Date.now()) {
  const t = ts.slice().sort((a, b) => a - b); if (t.length < 3) return null;
  const gaps = []; for (let i = 1; i < t.length; i++) { const g = (t[i] - t[i - 1]) / DAY; if (g >= .5) gaps.push(g); }
  if (gaps.length < 2) return null;
  const med = median(gaps), since = (now - t[t.length - 1]) / DAY, r = since / Math.max(1, med);
  return { since: Math.floor(since), med: Math.max(1, Math.round(med)), r, risk: r >= AI.churnK && since >= 7, visits: t.length };
}
function churnOf(c) {
  const ts = (c.hist || []).map((o) => o.t).concat(S.orders.filter((o) => o.cust === c.id && o.status !== 'cancelled').map((o) => o.createdAt));
  return churnScore(ts);
}

/* ---------- Auffälligkeiten: Umsatz vs. Median ± 3 MAD (gleicher Wochentag) ---------- */
function anomaly(x, ref) {
  const md = median(ref), mad = median(ref.map((v) => Math.abs(v - md))) * 1.4826, z = mad ? (x - md) / mad : 0;
  return { x, md, mad, z, dev: md ? (x - md) / md : 0, flag: Math.abs(z) > 3, lo: Math.max(0, md - 3 * mad), hi: md + 3 * mad };
}
const minOfDay = (o) => (o.live ? berlin(new Date(o.t)).min : Math.round((o.t - dayStart(o.ago)) / 6e4) + 60);
function revenueCheck() {
  const nm = berlin().min, all = genHistory().orders.concat(liveRows()).filter((o) => !o.live || o.done);
  const day = (ago, cut) => all.reduce((x, o) => x + (o.ago === ago && minOfDay(o) <= cut ? o.total : 0), 0);
  let ago = 0, cut = nm, part = true;
  if (wdAgo(0) === 0 || nm < S.settings.open + 60) { ago = 1; while (wdAgo(ago) === 0 && ago < 7) ago++; cut = 1440; part = false; }
  const ref = [1, 2, 3, 4, 5, 6, 7, 8].map((w) => day(ago + 7 * w, cut));
  return Object.assign(anomaly(day(ago, cut), ref), { ago, part, cut, wd: wdAgo(ago) });
}

/* ---------- Befehlszeile (Händler): Regel-Parser, führt nichts selbst aus ---------- */
const CMD_GO = { 'übersicht': 'overview', start: 'overview', dashboard: 'overview', bestellungen: 'orders', 'aufträge': 'orders', produkte: 'products', lager: 'products', kunden: 'customers', kundenclub: 'customers', club: 'customers', einstellungen: 'settings' };
const CMD_ST = { annehmen: 'accepted', angenommen: 'accepted', akzeptieren: 'accepted', vorbereiten: 'preparing', vorbereitung: 'preparing', packen: 'preparing', bereit: 'ready', abholbereit: 'ready', fertig: 'ready', abgeholt: 'done', 'übergeben': 'done', erledigt: 'done', stornieren: 'cancelled', storno: 'cancelled' };
function lev(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; const d = Array.from({ length: b.length + 1 }, (_, j) => j); for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return d[b.length]; }
function matchProd(q, list) {
  const n = norm(q); if (!n) return [];
  const qt = n.split(' ').filter(Boolean);
  return list.map((p) => {
    const pn = norm(p.name), pt = pn.split(' '); let sc = 0;
    if (pn === n || norm(p.sku) === n) sc = 100;
    else if (pn.includes(n)) sc = 85 - (pn.length - n.length) * .3;
    else { const hit = qt.filter((t) => pt.some((w) => w.startsWith(t) || (t.length > 3 && lev(t, w) <= 1))).length; sc = hit === qt.length ? 70 - (pt.length - hit) * 3 : hit ? 30 * hit / qt.length : 0; }
    return { p, sc };
  }).filter((x) => x.sc >= 30).sort((a, b) => b.sc - a.sc);
}
/* Enddatum einer Aktion aus Worten: leer = 7 Tage, heute, morgen, Wochentag, „Wochenende“, TT.MM.(JJJJ) */
const WDN = ['sonntag', 'montag', 'dienstag', 'mittwoch', 'donnerstag', 'freitag', 'samstag'];
function untilISO(t) {
  const d0 = todayISO(), [y, mo, dd] = d0.split('-').map(Number), wd = new Date(Date.UTC(y, mo - 1, dd)).getUTCDay();
  const n = String(t || '').toLowerCase().trim().replace(/^(?:nächsten|kommenden|einschließlich) /, '').replace(/\.$/, ''); let m;
  if (!n) return addDays(d0, 6);
  if (n === 'heute') return d0;
  if (n === 'morgen') return addDays(d0, 1);
  if (n === 'übermorgen') return addDays(d0, 2);
  if (/^(?:ende der woche|wochenende)$/.test(n)) return addDays(d0, (7 - wd) % 7);
  const w = WDN.findIndex((x) => n === x || n === x.slice(0, 2)); if (w > -1) return addDays(d0, (w - wd + 7) % 7);
  if ((m = n.match(/^(\d{1,2})\.(\d{1,2})\.?(\d{4})?$/))) { const a = +m[1], b = +m[2]; let yy = m[3] ? +m[3] : y; const iso = (Y) => Y + '-' + String(b).padStart(2, '0') + '-' + String(a).padStart(2, '0'); if (!m[3] && iso(yy) < d0) yy++; const r = iso(yy), c = new Date(r + 'T00:00:00Z'); return !isNaN(c) && c.toISOString().slice(0, 10) === r && r >= d0 ? r : null; }
  return null;
}
const numIn = (s) => parseFloat(String(s).replace(',', '.'));
function parseCmd(raw, list) {
  const s = String(raw || '').trim().replace(/\s+/g, ' ').replace(/[−–]/g, '-'), n = s.toLowerCase();
  if (!s) return { k: 'none' };
  const P = list || products();
  const prodI = (k, q, extra) => { const c = matchProd(q, P); return c.length ? Object.assign({ k, p: c[0].p, alt: c.slice(1, 4).map((x) => x.p), q }, extra) : { k: 'err', msg: 'Kein Produkt „' + q + '“ gefunden.' }; };
  let m;
  if ((m = n.match(/^(?:gehe? zu |geh zu |öffne |zeige? |zu )?(übersicht|start|dashboard|bestellungen|aufträge|produkte|lager|kunden|kundenclub|club|einstellungen)$/))) return { k: 'go', page: CMD_GO[m[1]] };
  /* Bestellungen: „SD-4829 bereit“, „bereit 4829“, „erinnere SD-4829“, „SD-4829 +15“ */
  if ((m = n.match(/^(?:sd-? ?)?(\d{3,5}) (?:ist |auf |als )?([a-zäöü]+)$/)) && CMD_ST[m[2]]) return { k: 'status', code: 'SD-' + m[1], s: CMD_ST[m[2]] };
  if ((m = n.match(/^([a-zäöü]+) (?:sd-? ?)?(\d{3,5})$/)) && CMD_ST[m[1]]) return { k: 'status', code: 'SD-' + m[2], s: CMD_ST[m[1]] };
  if ((m = n.match(/^(?:erinnere|erinnerung|erinnern)(?: an)? (?:sd-? ?)?(\d{3,5})$/)) || (m = n.match(/^(?:sd-? ?)?(\d{3,5}) (?:erinnern|erinnerung)$/))) return { k: 'remind', code: 'SD-' + m[1] };
  if ((m = n.match(/^(?:verschiebe |verschieben )?(?:sd-? ?)?(\d{3,5}) (?:um )?\+ ?15(?: ?min(?:uten)?)?$/))) return { k: 'shift', code: 'SD-' + m[1] };
  /* P5.4: Tagesabschluss, Theke, Scanner, Aktionen („Aktion Melon Soda −10 % bis Sonntag“) */
  if (/^(?:tages|kassen)?abschluss$|^tagesbericht$/.test(n)) return { k: 'report' };
  if (/^theke(?:n?-?modus)?$|^live-?modus$/.test(n)) return { k: 'theke' };
  if (/^(?:scan|scanne|scannen|scanner|code scannen)$/.test(n)) return { k: 'scan' };
  if ((m = s.match(/^aktion (.+?) -? ?(\d{1,3}) ?%(?: bis(?: zum| am)? (.+))?$/i))) { const to = untilISO(m[3]); return to ? prodI('promo', m[1], { pct: parseInt(m[2], 10), to }) : { k: 'err', msg: '„' + m[3] + '“ verstehe ich nicht als Enddatum. Beispiele: bis Sonntag, bis morgen, bis 24.12.' }; }
  /* Preis: absolut oder in Prozent */
  if ((m = s.match(/^preis(?:e)? (.+?) (?:um )?([+-]\d+(?:[.,]\d+)?) ?%$/i))) return prodI('pricePct', m[1], { pct: numIn(m[2]) });
  if ((m = s.match(/^preis(?:e)? (.+?) (?:auf |zu |= ?)?(\d+(?:[.,]\d{1,2})?) ?(?:€|eur|euro)?$/i)) || (m = s.match(/^(.+?) (?:kostet|kosten|preis) (?:jetzt |ab jetzt )?(\d+(?:[.,]\d{1,2})?) ?(?:€|eur|euro)?$/i))) return prodI('price', m[1], { cents: Math.round(numIn(m[2]) * 100) });
  /* Bestand: relativ (+24/−3) oder absolut („auf 40“) */
  if ((m = s.match(/^(?:bestand|lager|stock|wareneingang) (.+?) (?:um )?([+-]\d{1,4})(?: ?(?:stück|stk|x))?$/i)) || (m = s.match(/^(.+?) ([+-]\d{1,4}) ?(?:stück|stk)$/i))) return prodI('stockRel', m[1], { d: parseInt(m[2], 10) });
  if ((m = s.match(/^(?:bestand|lager|stock) (.+?) (?:auf |= ?)?(\d{1,4})(?: ?(?:stück|stk))?$/i))) return prodI('stockAbs', m[1], { v: parseInt(m[2], 10) });
  /* Aktiv/inaktiv */
  if ((m = n.match(/^(deaktiviere|deaktivieren|ausblenden|verstecke|aktiviere|aktivieren|einblenden) (.+)$/))) return prodI('active', m[2], { on: /^(aktiv|einblend)/.test(m[1]) });
  if ((m = n.match(/^(.+) (deaktivieren|ausblenden|aus|aktivieren|einblenden|an)$/))) return prodI('active', m[1], { on: /^(aktiv|einblend|an$)/.test(m[2]) });
  if ((m = n.match(/^(?:suche|such|finde|find) (.+)$/))) return { k: 'search', q: m[1] };
  return { k: 'search', q: s };
}
