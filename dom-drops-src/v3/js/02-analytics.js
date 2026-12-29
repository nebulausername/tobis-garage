/* ==========================================================================
   ANALYTICS · reproduzierbarer Demodatensatz (Beispielgeschäft)
   Seeded PRNG → 180 Tage Bestellhistorie mit echter Berechnung.
   Wird nicht gespeichert, sondern bei Bedarf deterministisch erzeugt.
   ========================================================================== */
const GEN = { seed: 20260611, days: 180, L: 25.6, pMem: .855, pRew: .085, pScan: .97, sigma: 1.3, members: 322, fresh: 27 };
function prng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const FN = ['Lena', 'Paul', 'Emma', 'Ben', 'Hannah', 'Jonas', 'Lea', 'Finn', 'Marie', 'Elias', 'Clara', 'Noah', 'Lina', 'Luis', 'Ella', 'Felix', 'Ida', 'Anton', 'Nele', 'Moritz', 'Greta', 'Theo', 'Mila', 'Jakob', 'Frieda', 'Oskar', 'Lotta', 'Karl', 'Romy', 'Emil', 'Jule', 'Henri', 'Pia', 'Ole', 'Amelie', 'Milan', 'Zoe', 'Matteo', 'Alina', 'David'];
const LN = 'ABCDEFGHKLMNPRSTWZ';
let _H = null, _HK = '';
function dayStart(ago) { const [y, m, d] = todayISO().split('-').map(Number); return Date.UTC(y, m - 1, d - ago); }
function genHistory() {
  const key = todayISO(), nowMin = berlin().min;
  /* §101: Der heutige Tag wächst mit der Uhr – Einkäufe kommen dazu, sobald ihre Uhrzeit erreicht ist (vorher blieb der Stand vom Laden der Seite stehen) */
  if (_H && _HK === key) { while (_H.next.length && _H.next[0].m <= nowMin) _H.orders.push(_H.next.shift()); return _H; }
  const r = prng(GEN.seed), set = defaultSettings();
  const gauss = () => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  /* Mitglieder: 5 benannte + generierte */
  const mem = NAMED.map((c, i) => ({ id: c.id, name: c.name, joined: c.joined, w: [2.2, 2, 1.4, 2.4, 1.2][i], named: true }));
  for (let i = 0; i < GEN.members; i++) {
    const joined = i < GEN.fresh ? Math.floor(r() * 30) : 30 + Math.floor(Math.pow(r(), .8) * 520);
    mem.push({ id: 'g-' + (1000 + i), name: FN[Math.floor(r() * FN.length)] + ' ' + LN[Math.floor(r() * LN.length)] + '.', joined, w: Math.exp(gauss() * GEN.sigma), named: false });
  }
  /* Produktbeliebtheit */
  const pw = CATALOG.map((p) => [p, (p.isFeatured ? 2.1 : 1) * (p.category === 'drinks' ? 1.25 : 1) * (.7 + r() * .7)]);
  const pwSum = pw.reduce((a, x) => a + x[1], 0);
  const pick = () => { let x = r() * pwSum; for (const [p, w] of pw) { x -= w; if (x <= 0) return p; } return pw[0][0]; };
  const HW = [.55, .7, .8, .95, 1.25, 1.45, 1.3, .95], hwSum = HW.reduce((a, b) => a + b, 0);
  const WF = [0, .82, .88, .94, 1.02, 1.24, 1.38];   // So geschlossen (Beispiel-Öffnungszeiten)
  const KD = [[2, .07], [3, .17], [4, .24], [5, .22], [6, .15], [7, .09], [8, .06]];
  const orders = [], next = [];
  for (let ago = GEN.days - 1; ago >= 0; ago--) {
    const ds = dayStart(ago), wd = new Date(ds).getUTCDay(), off = berlin(new Date(ds + 432e5)).min - 720; /* Sommer-/Winterzeit */ let n = Math.round(GEN.L * WF[wd] * (.86 + r() * .28));
    const pool = mem.filter((m) => m.joined >= ago), wsum = pool.reduce((a, m) => a + m.w, 0);
    for (let k = 0; k < n; k++) {
      let x = r() * hwSum, h = 0; for (; h < 7; h++) { x -= HW[h]; if (x <= 0) break; } h += 12;
      const minute = Math.floor(r() * 60);
      let c = null;
      if (r() < GEN.pMem && pool.length) { let y = r() * wsum; for (const m of pool) { y -= m.w; if (y <= 0) { c = m.id; break; } } if (!c) c = pool[pool.length - 1].id; }
      let y = r(), kk = 4; for (const [v, p] of KD) { y -= p; if (y <= 0) { kk = v; break; } }
      const L = {}; for (let j = 0; j < kk; j++) { const p = pick(); L[p.id] = (L[p.id] || 0) + (r() < .14 ? 2 : 1); }
      const lines = Object.keys(L).map((id) => { const p = base(id); return [id, L[id], p.priceInCents, p.depositInCents, p.category]; });
      const t = price(lines.map((l) => ({ qty: l[1], price: l[2], dep: l[3] })), set);
      const rw = c && r() < GEN.pRew ? REWARDS[Math.floor(r() * REWARDS.length)] : null;
      (ago === 0 && h * 60 + minute > nowMin ? next : orders).push({ ago, t: ds + h * 36e5 + (minute - off) * 6e4, h, m: h * 60 + minute, c, L: lines, sub: t.sub, disc: t.discount, dep: t.dep, total: t.total, stamp: !!c && t.eligible >= set.stampMin && r() < GEN.pScan, rw });
    }
  }
  next.sort((a, b) => a.m - b.m);
  _HK = key; return (_H = { orders, next, mem });
}
/* Kunden: benannte (gespeichert) + generierte Mitglieder (abgeleitet, mit Overrides) */
let _C = null, _CK = '';
function custs() {
  const H = genHistory(), key = _HK + H.orders.length + '|' + JSON.stringify(S.cadj) + '|' + S.cust.map((c) => c.id + c.stamps + c.name).join();
  if (_C && _CK === key) return _C;
  const byC = {}; H.orders.forEach((o) => { if (o.c) (byC[o.c] = byC[o.c] || []).push(o); });
  const list = S.cust.filter(Boolean).map((c) => Object.assign({}, c, { gen: false, hist: byC[c.id] || [] }));
  H.mem.forEach((m) => {
    if (m.named) return;
    const hs = byC[m.id] || []; let st = 0, rw = 0;
    /* §75: 1 Stempel pro volle 10 €, volle Karte → Gutschein, Rest läuft weiter */
    const rq = S.settings.stampsReq, sm = Math.max(100, S.settings.stampMin);
    hs.forEach((o) => { if (o.stamp) { st += Math.min(rq, Math.max(1, Math.floor((o.sub - (o.ex || 0)) / sm))); if (st >= rq) { st -= rq; rw++; } } });
    const adj = S.cadj[m.id] || {};
    list.push({ id: m.id, name: m.name, no: '4711 ' + String(3000 + Number(m.id.slice(2))).padStart(4, '0'), joined: m.joined, stamps: adj.stamps ?? st, rewards: adj.rewards ?? rw, gen: true, hist: hs, last: adj.last });
  });
  _CK = key; return (_C = list);
}
const invalidateCust = () => { _C = null; };

/* ---------- Zeiträume ---------- */
const PERIODS = [['today', 'Heute'], ['yesterday', 'Gestern'], ['7', '7 Tage'], ['30', '30 Tage'], ['90', '90 Tage'], ['custom', 'Eigener Zeitraum']];
const dayLbl = (ago, sh) => new Date(dayStart(ago)).toLocaleDateString('de-DE', Object.assign({ timeZone: 'UTC', day: '2-digit', month: '2-digit' }, sh ? {} : { weekday: 'short' }));
function range(p, custom) {
  if (p === 'today') return { a: 0, b: 0, hourly: true, label: 'Heute' };
  if (p === 'yesterday') return { a: 1, b: 1, hourly: true, label: 'Gestern' };
  if (p === 'custom' && custom) { const a = clamp(custom.a, 0, GEN.days - 1), b = clamp(custom.b, a, GEN.days - 1); return { a, b, hourly: a === b, label: a === b ? dayLbl(a) : dayLbl(b, 1) + ' – ' + dayLbl(a, 1) }; }
  const n = int(p, 30); return { a: 0, b: n - 1, hourly: false, label: n + ' Tage' };
}
/* Vergleich, der fair ist: ein einzelner Tag gegen denselben Wochentag der Vorwoche (nie gegen den Ruhetag davor); läuft der letzte Tag noch,
   zählt auch der Vergleichstag nur bis zur selben Uhrzeit (cut). none = so weit reichen die Daten nicht zurück. */
const prevRange = (R) => { const n = R.b - R.a + 1, k = n === 1 ? 7 : n, P = { a: R.a + k, b: R.b + k, hourly: R.hourly, none: R.b + k > GEN.days - 1 }; if (R.a === 0) P.cut = berlin().min; return P; };
const agoOf = (ts) => { if (!Number.isFinite(+new Date(ts))) return 99999; /* ohne Datum: zählt in keinem Zeitraum */ const d = berlin(new Date(ts)).date.split('-').map(Number); return Math.round((dayStart(0) - Date.UTC(d[0], d[1] - 1, d[2])) / DAY); };
/* Einkäufe dieser Demo werden mit dem Demodatensatz zusammengeführt */
function liveRows() {
  return S.orders.filter((o) => o && o.totals && Array.isArray(o.lines) && Number.isFinite(o.createdAt) && o.status !== 'cancelled' && o.src !== 'seed-hist').map((o) => ({ ago: agoOf(o.createdAt), t: o.createdAt, h: Math.floor(berlin(new Date(o.createdAt)).min / 60), m: berlin(new Date(o.createdAt)).min, c: o.cust, L: o.lines.map((l) => [l.id, l.qty, l.price, l.dep, (prod(l.id) || base(l.id) || {}).category]), sub: o.totals.sub, disc: o.totals.discount || 0, dep: o.totals.dep || 0, total: o.totals.total, stamp: o.status === 'done' && o.stamp, rw: o.reward && o.status === 'done' ? o.reward.id : null, done: o.status === 'done', live: true, code: o.code }));
}
/* Während eines Händler-Aufbaus (amRun) gilt jede Auswertung je Zeitraum nur einmal gerechnet; danach ist der Speicher leer, Buchungen sind also nie veraltet */
let _AM = null;
function amRun(f) { if (_AM) return f(); _AM = new Map(); try { return f(); } finally { _AM = null; } }
const amGet = (k, R, f) => { if (!_AM) return f(); const id = k + R.a + '-' + R.b + (R.hourly ? 'h' : '') + (R.cut == null ? '' : 'c' + R.cut); if (!_AM.has(id)) _AM.set(id, f()); return _AM.get(id); };
const allRows = () => amGet('all', { a: 0, b: 0 }, () => genHistory().orders.concat(liveRows()));
function rows(R) { return amGet('rows', R, () => allRows().filter((o) => o.ago >= R.a && o.ago <= R.b && (R.cut == null || o.ago > R.a || o.m <= R.cut))); }
function kpis(R) { return amGet('kpis', R, () => kpis0(R)); }
function kpis0(R) {
  const rs = rows(R), H = genHistory();
  const done = rs.filter((o) => !o.live || o.done);
  const revenue = done.reduce((a, o) => a + o.total, 0);
  const cnt = {}; let anon = 0;
  rs.forEach((o) => { if (o.c) cnt[o.c] = (cnt[o.c] || 0) + 1; else anon++; });
  const ids = Object.keys(cnt), ret = ids.filter((k) => cnt[k] >= 2).length;
    const uj = S.users.map((u) => agoOf(u.createdAt)), members = H.mem.filter((m) => m.joined >= R.a).length + uj.filter((j) => j >= R.a).length;
  const fresh = H.mem.filter((m) => m.joined >= R.a && m.joined <= R.b).length + uj.filter((j) => j >= R.a && j <= R.b).length;
  return {
    revenue, orders: rs.length, avg: done.length ? Math.round(revenue / done.length) : 0,
    returning: ids.length + anon ? ret / (ids.length + anon) : 0, uniq: ids.length + anon, memOrders: rs.filter((o) => o.c).length,
    members, fresh,
    stamps: rs.filter((o) => o.stamp).length, rewards: rs.filter((o) => o.rw).length,
    discN: rs.filter((o) => o.disc > 0).length, disc: rs.reduce((a, o) => a + o.disc, 0), dep: rs.reduce((a, o) => a + o.dep, 0),
    freq: ids.length ? rs.filter((o) => o.c).length / ids.length * (30 / (R.b - R.a + 1)) : 0
  };
}
/* Stundenachse = Öffnungszeiten aus den Einstellungen, erweitert um Einkäufe außerhalb (so stimmt die Summe der Balken immer mit dem Umsatz überein) */
function hourSpan(rs) { const s = S.settings; let a = Math.floor(s.open / 60), b = Math.max(a, Math.ceil(s.close / 60) - 1); rs.forEach((o) => { if (o.h < a) a = o.h; if (o.h > b) b = o.h; }); return [a, b]; }
function breakdown(R) { return amGet('breakdown', R, () => breakdown0(R)); }
function breakdown0(R) {
  const rs = rows(R), cat = { candy: 0, drinks: 0, snacks: 0 }, sp = hourSpan(rs), hours = Array(sp[1] - sp[0] + 1).fill(0), top = {};
  rs.forEach((o) => {
    hours[o.h - sp[0]]++;
    o.L.forEach(([id, q, p, , c]) => { if (c in cat) cat[c] += p * q; const e = top[id] = top[id] || { id, q: 0, rev: 0 }; e.q += q; e.rev += p * q; });
  });
  return { cat, hours, h0: sp[0], top: Object.values(top).sort((a, b) => b.rev - a.rev) };
}
function series(R) { return amGet('series', R, () => series0(R)); }
function series0(R) {
  const rs = rows(R).filter((o) => !o.live || o.done);
  if (R.hourly) { const [h0, h1] = hourSpan(rs), s = Array(h1 - h0 + 1).fill(0), nh = R.a === 0 ? Math.floor(berlin().min / 60) : 99; rs.forEach((o) => { s[o.h - h0] += o.total; }); return s.map((v, i) => ({ v, k: h0 + i, fut: h0 + i > nh, l: (h0 + i) + ' Uhr' })); }
  const n = R.b - R.a + 1, s = Array(n).fill(0); rs.forEach((o) => { s[R.b - o.ago] += o.total; });
  /* Ruhetag (Sonntag) ohne Umsatz ist kein Einbruch: gar nicht erst als 0 €-Punkt zeichnen */
  return s.map((v, i) => { const d = new Date(dayStart(R.b - i)); return { v, k: i, shut: !v && d.getUTCDay() === 0, l: d.toLocaleDateString('de-DE', { timeZone: 'UTC', weekday: 'short', day: '2-digit', month: '2-digit' }) }; }).filter((x) => !x.shut);
}
function prodStats(id, R = range('30')) {
  let q = 0, rev = 0; rows(R).forEach((o) => o.L.forEach((l) => { if (l[0] === id) { q += l[1]; rev += l[1] * l[2]; } }));
  return { q, rev };
}

/* Tagesprognose: heutiger Umsatz + mittlerer Rest-Umsatz ab dieser Uhrzeit an den letzten 6 gleichen Wochentagen. Nur während der Öffnung. */
function dayForecast(rev) {
  const now = berlin().min, st = S.settings; if (shopStatus().st === 'closed' || now - st.open < 60) return null;
  const L = [7, 14, 21, 28, 35, 42].map((a) => rows({ a, b: a }).filter((o) => (!o.live || o.done) && o.m > now).reduce((s, o) => s + o.total, 0)).sort((a, b) => a - b);
  return rev + Math.round((L[2] + L[3]) / 2);
}

/* ---------- Tagesabschluss (P5.4): dieselben Zeilen wie die Übersicht, Einkäufe dieser Demo ---------- */
function dayReport(ago = 0) {
  const R = { a: ago, b: ago, hourly: true }, rs = rows(R).slice().sort((x, y) => x.t - y.t), done = rs.filter((o) => !o.live || o.done);
  const canc = S.orders.filter((o) => o.status === 'cancelled' && agoOf(o.createdAt) === ago), kk = ((S.kk && S.kk.led) || []).filter((e) => agoOf(e.t) === ago);
  const sum = (k) => done.reduce((a, o) => a + o[k], 0), n = rs.length + canc.length;
  return { ago, date: new Date(dayStart(ago)).toISOString().slice(0, 10), rows: rs, canc, done: done.length, open: rs.length - done.length, rev: sum('total'), disc: sum('disc'), dep: sum('dep'),
    storno: n ? canc.length / n : 0, top: breakdown(R).top.slice(0, 5), kkOut: kk.reduce((a, e) => a + Math.max(0, e.p), 0), kkIn: kk.reduce((a, e) => a - Math.min(0, e.p), 0) };
}
/* CSV für Tabellenprogramme (Semikolon, Dezimalkomma, UTF-8 mit BOM) – entsteht nur auf diesem Gerät */
const csvC = (v) => { const s = String(v); return /[;"\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const csvE = (c) => (c / 100).toFixed(2).replace('.', ',');
function reportCSV(r) {
  const nm = (id) => (prod(id) || base(id) || { name: id }).name, items = (L) => L.reduce((a, l) => a + l[1], 0);
  const L = [['Tagesabschluss', r.date, 'Demo: Beispieldaten + Einkäufe dieser Demo'], [], ['Kennzahl', 'Wert'], ['Umsatz (EUR)', csvE(r.rev)], ['Einkäufe', r.done],
    ['Pfand (EUR)', csvE(r.dep)], ['Coins ausgegeben', r.kkOut], ['Coins eingelöst', r.kkIn], [],
    ['Top-Produkt', 'Menge', 'Umsatz (EUR)'], ...r.top.map((t) => [nm(t.id), t.q, csvE(t.rev)]), [],
    ['Uhrzeit', 'Beleg', 'Club', 'Artikel', 'Pfand (EUR)', 'Summe (EUR)'],
    ...r.rows.map((o) => [hm(berlin(new Date(o.t)).min), o.code || 'Beispiel', o.c ? 'ja' : 'nein', items(o.L), csvE(o.dep), csvE(o.total)])];
  return '\uFEFF' + L.map((x) => x.map(csvC).join(';')).join('\r\n') + '\r\n';
}
