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
  const key = todayISO(); if (_H && _HK === key) return _H;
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
  const HW = [.55, .7, .8, .95, 1.25, 1.45, 1.3, .95, .6], hwSum = HW.reduce((a, b) => a + b, 0);
  const WF = [0, .82, .88, .94, 1.02, 1.24, 1.38];   // So geschlossen (Beispiel-Öffnungszeiten)
  const KD = [[2, .07], [3, .17], [4, .24], [5, .22], [6, .15], [7, .09], [8, .06]];
  const orders = [], nowMin = berlin().min;
  for (let ago = GEN.days - 1; ago >= 0; ago--) {
    const ds = dayStart(ago), wd = new Date(ds).getUTCDay(); let n = Math.round(GEN.L * WF[wd] * (.86 + r() * .28));
    const pool = mem.filter((m) => m.joined >= ago), wsum = pool.reduce((a, m) => a + m.w, 0);
    for (let k = 0; k < n; k++) {
      let x = r() * hwSum, h = 0; for (; h < 8; h++) { x -= HW[h]; if (x <= 0) break; } h += 12;
      const minute = Math.floor(r() * 60);
      if (ago === 0 && h * 60 + minute > nowMin) continue;
      let c = null;
      if (r() < GEN.pMem && pool.length) { let y = r() * wsum; for (const m of pool) { y -= m.w; if (y <= 0) { c = m.id; break; } } if (!c) c = pool[pool.length - 1].id; }
      let y = r(), kk = 4; for (const [v, p] of KD) { y -= p; if (y <= 0) { kk = v; break; } }
      const L = {}; for (let j = 0; j < kk; j++) { const p = pick(); L[p.id] = (L[p.id] || 0) + (r() < .14 ? 2 : 1); }
      const lines = Object.keys(L).map((id) => { const p = base(id); return [id, L[id], p.priceInCents, p.depositInCents, p.category]; });
      const t = price(lines.map((l) => ({ qty: l[1], price: l[2], dep: l[3] })), set);
      const rw = c && r() < GEN.pRew ? REWARDS[Math.floor(r() * REWARDS.length)] : null;
      orders.push({ ago, t: ds + (h - 1) * 36e5 + minute * 6e4, h, c, L: lines, sub: t.sub, disc: t.discount, dep: t.dep, total: t.total, stamp: !!c && t.eligible >= set.stampMin && r() < GEN.pScan, rw });
    }
  }
  _HK = key; return (_H = { orders, mem });
}
/* Kunden: benannte (gespeichert) + generierte Mitglieder (abgeleitet, mit Overrides) */
let _C = null, _CK = '';
function custs() {
  const H = genHistory(), key = _HK + '|' + JSON.stringify(S.cadj) + '|' + S.cust.map((c) => c.id + c.stamps + c.name).join();
  if (_C && _CK === key) return _C;
  const byC = {}; H.orders.forEach((o) => { if (o.c) (byC[o.c] = byC[o.c] || []).push(o); });
  const list = S.cust.map((c) => Object.assign({}, c, { gen: false, hist: byC[c.id] || [] }));
  H.mem.forEach((m) => {
    if (m.named) return;
    const hs = byC[m.id] || []; let st = 0, rw = 0;
    hs.forEach((o) => { if (o.rw) { st = 0; rw++; } if (o.stamp) st = Math.min(6, st + 1); });
    const adj = S.cadj[m.id] || {};
    list.push({ id: m.id, name: m.name, no: '4711 ' + String(3000 + Number(m.id.slice(2))).padStart(4, '0'), joined: m.joined, stamps: adj.stamps ?? st, rewards: adj.rewards ?? rw, gen: true, hist: hs, last: adj.last });
  });
  _CK = key; return (_C = list);
}
const invalidateCust = () => { _C = null; };

/* ---------- Zeiträume ---------- */
const PERIODS = [['today', 'Heute'], ['yesterday', 'Gestern'], ['7', '7 Tage'], ['30', '30 Tage'], ['90', '90 Tage'], ['custom', 'Eigener Zeitraum']];
function range(p, custom) {
  if (p === 'today') return { a: 0, b: 0, hourly: true, label: 'Heute' };
  if (p === 'yesterday') return { a: 1, b: 1, hourly: true, label: 'Gestern' };
  if (p === 'custom' && custom) { const a = clamp(custom.a, 0, GEN.days - 1), b = clamp(custom.b, a, GEN.days - 1); return { a, b, hourly: a === b, label: 'Eigener Zeitraum' }; }
  const n = int(p, 30); return { a: 0, b: n - 1, hourly: false, label: n + ' Tage' };
}
const prevRange = (R) => { const n = R.b - R.a + 1; return { a: R.b + 1, b: R.b + n, hourly: R.hourly }; };
const agoOf = (ts) => { const d = berlin(new Date(ts)).date.split('-').map(Number); return Math.round((dayStart(0) - Date.UTC(d[0], d[1] - 1, d[2])) / DAY); };
/* Live-Bestellungen werden mit dem Demodatensatz zusammengeführt */
function liveRows() {
  return S.orders.filter((o) => o.status !== 'cancelled' && o.src !== 'seed-hist').map((o) => ({ ago: agoOf(o.createdAt), t: o.createdAt, h: Math.floor(berlin(new Date(o.createdAt)).min / 60), c: o.cust, L: o.lines.map((l) => [l.id, l.qty, l.price, l.dep, (prod(l.id) || base(l.id) || {}).category]), sub: o.totals.sub, disc: o.totals.discount, dep: o.totals.dep, total: o.totals.total, stamp: o.status === 'done' && o.stamp, rw: o.reward && o.status === 'done' ? o.reward.id : null, done: o.status === 'done', live: true, code: o.code }));
}
function rows(R) { return genHistory().orders.concat(liveRows()).filter((o) => o.ago >= R.a && o.ago <= R.b); }
function kpis(R) {
  const rs = rows(R), H = genHistory();
  const done = rs.filter((o) => !o.live || o.done);
  const revenue = done.reduce((a, o) => a + o.total, 0);
  const cnt = {}; let anon = 0;
  rs.forEach((o) => { if (o.c) cnt[o.c] = (cnt[o.c] || 0) + 1; else anon++; });
  const ids = Object.keys(cnt), ret = ids.filter((k) => cnt[k] >= 2).length;
  const memAll = H.mem.length + S.users.length;
  const members = H.mem.filter((m) => m.joined >= R.a).length + S.users.length;
  const fresh = H.mem.filter((m) => m.joined >= R.a && m.joined <= R.b).length + S.users.filter((u) => agoOf(u.createdAt) <= R.b).length;
  return {
    revenue, orders: rs.length, avg: done.length ? Math.round(revenue / done.length) : 0,
    returning: ids.length + anon ? ret / (ids.length + anon) : 0, uniq: ids.length + anon, memOrders: rs.filter((o) => o.c).length,
    members: R.a === 0 ? memAll : members, fresh,
    stamps: rs.filter((o) => o.stamp).length, rewards: rs.filter((o) => o.rw).length,
    discN: rs.filter((o) => o.disc > 0).length, disc: rs.reduce((a, o) => a + o.disc, 0), dep: rs.reduce((a, o) => a + o.dep, 0),
    freq: ids.length ? rs.filter((o) => o.c).length / ids.length * (30 / (R.b - R.a + 1)) : 0
  };
}
function breakdown(R) {
  const rs = rows(R), cat = { candy: 0, drinks: 0, snacks: 0 }, hours = Array(9).fill(0), top = {};
  rs.forEach((o) => {
    if (o.h >= 12 && o.h <= 20) hours[o.h - 12]++;
    o.L.forEach(([id, q, p, , c]) => { if (c in cat) cat[c] += p * q; const e = top[id] = top[id] || { id, q: 0, rev: 0 }; e.q += q; e.rev += p * q; });
  });
  return { cat, hours, top: Object.values(top).sort((a, b) => b.rev - a.rev) };
}
function series(R) {
  const rs = rows(R).filter((o) => !o.live || o.done);
  if (R.hourly) { const s = Array(9).fill(0); rs.forEach((o) => { if (o.h >= 12 && o.h <= 20) s[o.h - 12] += o.total; }); return s.map((v, i) => ({ v, l: (12 + i) + ' Uhr' })); }
  const n = R.b - R.a + 1, s = Array(n).fill(0); rs.forEach((o) => { s[R.b - o.ago] += o.total; });
  return s.map((v, i) => { const d = new Date(dayStart(R.b - i)); return { v, l: d.toLocaleDateString('de-DE', { timeZone: 'UTC', weekday: 'short', day: '2-digit', month: '2-digit' }) }; });
}
function prodStats(id, R = range('30')) {
  let q = 0, rev = 0; rows(R).forEach((o) => o.L.forEach((l) => { if (l[0] === id) { q += l[1]; rev += l[1] * l[2]; } }));
  return { q, rev };
}

/* ---------- Tagesabschluss (P5.4): dieselben Zeilen wie die Übersicht, Storno aus den Bestellungen dieser Demo ---------- */
function dayReport(ago = 0) {
  const R = { a: ago, b: ago, hourly: true }, rs = rows(R).sort((x, y) => x.t - y.t), done = rs.filter((o) => !o.live || o.done);
  const canc = S.orders.filter((o) => o.status === 'cancelled' && agoOf(o.createdAt) === ago), kk = ((S.kk && S.kk.led) || []).filter((e) => agoOf(e.t) === ago);
  const sum = (k) => done.reduce((a, o) => a + o[k], 0), n = rs.length + canc.length;
  return { ago, date: new Date(dayStart(ago)).toISOString().slice(0, 10), rows: rs, canc, done: done.length, open: rs.length - done.length, rev: sum('total'), disc: sum('disc'), dep: sum('dep'),
    storno: n ? canc.length / n : 0, top: breakdown(R).top.slice(0, 5), low: ago ? [] : lowList(), kkOut: kk.reduce((a, e) => a + Math.max(0, e.p), 0), kkIn: kk.reduce((a, e) => a - Math.min(0, e.p), 0) };
}
/* CSV für Tabellenprogramme (Semikolon, Dezimalkomma, UTF-8 mit BOM) – entsteht nur auf diesem Gerät */
const csvC = (v) => { const s = String(v); return /[;"\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const csvE = (c) => (c / 100).toFixed(2).replace('.', ',');
function reportCSV(r) {
  const nm = (id) => (prod(id) || base(id) || { name: id }).name, items = (L) => L.reduce((a, l) => a + l[1], 0);
  const L = [['Tagesabschluss', r.date, 'Demo: Beispieldaten + Bestellungen dieser Demo'], [], ['Kennzahl', 'Wert'], ['Umsatz abgeholt (EUR)', csvE(r.rev)], ['Abholungen', r.done], ['Offen', r.open], ['Storniert', r.canc.length],
    ['Storno-Quote (%)', (r.storno * 100).toFixed(1).replace('.', ',')], ['Abholrabatt (EUR)', csvE(r.disc)], ['Pfand (EUR)', csvE(r.dep)], ['Kronkorken ausgegeben', r.kkOut], ['Kronkorken eingelöst', r.kkIn], [],
    ['Top-Produkt', 'Menge', 'Umsatz (EUR)'], ...r.top.map((t) => [nm(t.id), t.q, csvE(t.rev)]), [], ['Lagerwarnung', 'Verfügbar', 'Mindestbestand'], ...r.low.map((p) => [p.name, avail(p.id), p.min]), [],
    ['Uhrzeit', 'Code', 'Status', 'Club', 'Artikel', 'Rabatt (EUR)', 'Pfand (EUR)', 'Summe (EUR)'],
    ...r.rows.map((o) => [hm(berlin(new Date(o.t)).min), o.code || 'Beispiel', !o.live || o.done ? 'abgeholt' : 'offen', o.c ? 'ja' : 'nein', items(o.L), csvE(o.disc), csvE(o.dep), csvE(o.total)]),
    ...r.canc.map((o) => [hm(berlin(new Date(o.createdAt)).min), o.code, 'storniert', S.cust.some((c) => c.id === o.cust) ? 'ja' : 'nein', o.totals.items, csvE(o.totals.discount), csvE(o.totals.dep), csvE(o.totals.total)])];
  return '\uFEFF' + L.map((x) => x.map(csvC).join(';')).join('\r\n') + '\r\n';
}
