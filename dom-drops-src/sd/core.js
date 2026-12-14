/* ==========================================================================
   SÖMMERDA DRINKS · Geschäftskern (ohne DOM, mit injizierbarer Uhr)
   Dieselbe Logik für Kundenansicht, Teamansicht, Vorschau und Tests.
   Geld in Cent · Zeitzone Europe/Berlin · Buchungen mit eindeutigen Schlüsseln
   ========================================================================== */
const SDCore = (CFG, CATALOG, io) => {
  'use strict';
  const DAY = 864e5, MIN = 6e4;
  const P = CFG.pilot, R = P.remind;
  const realNow = io.now || (() => Date.now());

  /* ---------- Sortiment ---------- */
  const CAT_L = { candy: 'Süßigkeiten', drinks: 'Getränke', snacks: 'Snacks' };
  const ITEMS = CFG.items.map((id) => CATALOG.find((p) => p.id === id)).filter(Boolean)
    .map((p) => Object.assign({}, p, { catLabel: CAT_L[p.category] || p.category }));
  const item = (id) => ITEMS.find((p) => p.id === id) || null;
  const BUNDLES = CFG.bundles.map((b) => {
    const ps = b.items.map(item).filter(Boolean);
    return Object.assign({}, b, { price: ps.reduce((a, p) => a + p.priceInCents, 0), dep: ps.reduce((a, p) => a + p.depositInCents, 0) });
  });
  const bundle = (id) => BUNDLES.find((b) => b.id === id) || null;
  /* Grundpreis (PAngV) aus Füllmenge */
  function unitPrice(p) {
    const m = /([\d.,]+)\s*(g|ml|kg|l)\b/i.exec(p.weight || ''); if (!m) return '';
    const q = parseFloat(m[1].replace(',', '.')), u = m[2].toLowerCase(), base = u === 'g' || u === 'kg' ? 'kg' : 'l';
    const per = (u === 'g' || u === 'ml') ? p.priceInCents * 1000 / q : p.priceInCents / q;
    return (per / 100).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' }) + ' / ' + (base === 'kg' ? '1 kg' : '1 l');
  }

  /* ---------- Zeit · Europe/Berlin ---------- */
  const FMT = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23' });
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function bp(ts) { const o = {}; FMT.formatToParts(new Date(ts)).forEach((x) => (o[x.type] = x.value)); return { y: +o.year, m: +o.month, d: +o.day, h: +o.hour % 24, mi: +o.minute, wd: WD.indexOf(o.weekday) }; }
  function bts(y, m, d, h = 0, mi = 0) {
    const want = Date.UTC(y, m - 1, d, h, mi); let g = want;
    for (let i = 0; i < 3; i++) { const p = bp(g); g += want - Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi); }
    return g;
  }
  const pad = (n) => String(n).padStart(2, '0');
  const dayKey = (ts) => { const p = bp(ts); return p.y + '-' + pad(p.m) + '-' + pad(p.d); };
  const keyParts = (k) => k.split('-').map(Number);
  const keyTs = (k, h = 0, mi = 0) => { const [y, m, d] = keyParts(k); return bts(y, m, d, h, mi); };
  const addDays = (k, n) => { const [y, m, d] = keyParts(k), t = new Date(Date.UTC(y, m - 1, d + n)); return t.getUTCFullYear() + '-' + pad(t.getUTCMonth() + 1) + '-' + pad(t.getUTCDate()); };
  const dayDiff = (a, b) => { const [y1, m1, d1] = keyParts(a), [y2, m2, d2] = keyParts(b); return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / DAY); };
  const hm = (ts) => { const p = bp(ts); return pad(p.h) + ':' + pad(p.mi); };
  const WDL = ['So.', 'Mo.', 'Di.', 'Mi.', 'Do.', 'Fr.', 'Sa.'];
  const dateL = (ts) => { const p = bp(ts); return WDL[p.wd] + ', ' + pad(p.d) + '.' + pad(p.m) + '.'; };
  function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return y + '-' + pad(mo) + '-' + pad(da); }
  /* gesetzliche Feiertage Thüringen */
  function holidays(y) {
    const e = easter(y), H = {};
    H[y + '-01-01'] = 'Neujahr'; H[addDays(e, -2)] = 'Karfreitag'; H[addDays(e, 1)] = 'Ostermontag'; H[y + '-05-01'] = 'Tag der Arbeit';
    H[addDays(e, 39)] = 'Christi Himmelfahrt'; H[addDays(e, 50)] = 'Pfingstmontag'; H[y + '-09-20'] = 'Weltkindertag'; H[y + '-10-03'] = 'Tag der Deutschen Einheit';
    H[y + '-10-31'] = 'Reformationstag'; H[y + '-12-25'] = '1. Weihnachtstag'; H[y + '-12-26'] = '2. Weihnachtstag';
    return H;
  }
  const holiday = (k) => holidays(keyParts(k)[0])[k] || '';
  function hoursOf(k) { if (holiday(k)) return null; const [y, m, d] = keyParts(k); return CFG.store.hours[new Date(Date.UTC(y, m - 1, d)).getUTCDay()] || null; }
  const mmL = (mins) => pad(Math.floor(mins / 60)) + ':' + pad(mins % 60);

  /* ---------- Speicher ---------- */
  let db = null;
  const now = () => realNow() + ((db && db.clock) || 0);
  function load() { try { const s = io.load && io.load(); const v = s ? JSON.parse(s) : null; if (v && v.v === 1 && Array.isArray(v.orders)) { db = v; return true; } } catch (e) { /* defekt → neu */ } db = seed(); persist(); return false; }
  function persist() { if (io.save) io.save(JSON.stringify(db)); }
  /* frisch lesen, prüfen, schreiben – schützt vor veralteten Ständen anderer Tabs */
  function tx(fn) { load(); const r = fn(); if (!r || r.ok !== false) persist(); return r; }

  /* ---------- Demodaten ---------- */
  function seed(at) {
    const t0 = at || realNow(), today = dayKey(t0);
    const agoTs = (n, h = 15, mi = 10) => keyTs(addDays(today, -n), h, mi);
    const quota = {}; ITEMS.forEach((p, i) => (quota[p.id] = [6, 5, 3, 4, 2, 5, 8, 6, 3, 5, 0, 4, 6, 2, 3, 4][i] ?? 3));
    BUNDLES.forEach((b, i) => (quota['b:' + b.id] = [4, 3, 2][i] ?? 2));
    const M = (no, name, o) => Object.assign({ id: 'm' + no, no: 'M-' + no, name, joined: agoTs(o.joined ?? 60), visits: (o.v || []).map((n) => agoTs(n)), orders: (o.v || []).length,
      email: o.email || name.toLowerCase().replace(/[^a-z]/g, '') + '@example.invalid', phone: o.phone || null, phoneOk: !!o.phoneOk,
      consent: Object.assign({ email: 'none', sms: 'none', perso: 'none', info: false }, o.c || {}), choice: o.choice || '',
      wish: o.wish || [], favs: o.favs || [], saved: o.saved || null, bagRemind: 0, pauseUntil: o.pause ? t0 + o.pause * DAY : 0, optout: false, planOff: {}, msgs: [], timeline: [] }, {});
    const members = [
      M(1001, 'Darius', { v: [12, 20, 29, 43], c: { email: 'on', perso: 'on' }, choice: 'email', favs: ['sour-ribbons'], saved: [['i', 'sour-ribbons', 1], ['i', 'chili-crunch', 1], ['i', 'melon-soda', 2]], joined: 50 }),
      M(1002, 'Sophie', { v: [0, 7, 14, 21, 28, 35, 42, 49], c: { email: 'on', sms: 'on', perso: 'on', info: true }, choice: 'both', phone: '+49 151 2345 0123', phoneOk: true, wish: ['korean-strawberry-soda'], joined: 70 }),
      M(1003, 'Leon', { v: [16, 40], c: { email: 'on', perso: 'on' }, choice: 'email', joined: 45 }),
      M(1004, 'Mia', { v: [33, 61, 75], choice: 'none', joined: 90 }),
      M(1005, 'Jonas', { v: [5], c: { email: 'on', perso: 'none' }, choice: 'email', joined: 9 }),
      M(1006, 'Lea', { v: [24, 52], c: { sms: 'on', perso: 'on' }, choice: 'sms', phone: '+49 160 9876 5544', phoneOk: true, wish: ['japanese-peach-soda'], joined: 60 }),
      M(1007, 'Finn', { v: [], choice: 'none', joined: 0 }),
      M(1008, 'Emma', { v: [9, 17], c: { email: 'on', perso: 'on' }, choice: 'email', pause: 25, joined: 30 }),
      M(1009, 'Ben', { v: [64, 90], c: { email: 'on', perso: 'on' }, choice: 'email', joined: 100 }),
      M(1010, 'Hanna', { v: [2, 11, 19], c: { email: 'pending', perso: 'on' }, choice: 'email', joined: 20 }),
      M(1011, 'Paul', { v: [31], c: { email: 'on', sms: 'on', perso: 'on' }, choice: 'both', phone: '+49 171 5550 1212', phoneOk: true, wish: ['blue-raspberry-gummies'], joined: 40 }),
      M(1012, 'Lina', { v: [7], choice: 'none', joined: 7 })
    ];
    const journal = [];
    members.forEach((m) => m.visits.forEach((ts, i) => journal.push({ key: 'seed:' + m.id + ':' + i, mid: m.id, ts, delta: 1, kind: 'earn', why: 'Abholung (Demo-Verlauf)', by: 'system' })));
    const red = (mid, pts, n) => { const m = members.find((x) => x.id === mid); journal.push({ key: 'seed:r:' + mid, mid, ts: m.visits[n], delta: -pts, kind: 'redeem', why: 'Rabatt eingelöst (Demo-Verlauf)', by: 'system' }); };
    red('m1002', 3, 4);
    /* Mia: 10 Punkte (alte Testgutschriften) */
    for (let i = 0; i < 7; i++) journal.push({ key: 'seed:mia:' + i, mid: 'm1004', ts: agoTs(80 + i), delta: 1, kind: 'earn', why: 'Abholung (Demo-Verlauf)', by: 'system' });
    members.forEach((m) => { m.timeline.push({ ts: m.joined, k: 'konto', t: 'Club beigetreten' }); if (m.consent.email === 'on') m.timeline.push({ ts: m.joined + 3 * MIN, k: 'freigabe', t: 'E-Mail-Werbung bestätigt (Bestätigungslink)' }); if (m.consent.sms === 'on') m.timeline.push({ ts: m.joined + 5 * MIN, k: 'freigabe', t: 'SMS-Werbung bestätigt (Code)' }); if (m.consent.perso === 'on') m.timeline.push({ ts: m.joined + 6 * MIN, k: 'freigabe', t: 'Personalisierung freigegeben' }); });
    const leon = members[2]; leon.msgs.push({ id: 'msg0', ch: 'email', kind: 'points', pause: dayKey(leon.visits[0]), ts: agoTs(4, 16, 0), text: 'Demo: frühere E-Mail', st: 'simuliert' });
    const db0 = { v: 1, clock: 0, seq: 2800, cfg: { mode: P.mode, paused: false, autoRejectMin: P.autoRejectMin, slotCap: P.slotCap }, quota, quotaAt: t0 - 2 * 36e5, restock: {}, orders: [], members, journal, votes: { 'korean-strawberry-soda': 9, 'japanese-peach-soda': 6, 'blue-raspberry-gummies': 4 }, voted: {}, voteInfo: { ordered: false, eta: '' }, sources: {}, audit: [], device: {} };
    /* Darius: abgeschlossene Bestellungen fürs Archiv */
    const dL = [[['i', 'sour-ribbons', 1], ['i', 'chili-crunch', 1], ['i', 'melon-soda', 2]], [['b', 'suess-sauer', 1]], [['i', 'peach-rings', 2], ['i', 'lemon-fizz', 1]], [['i', 'flaming-nachos', 1], ['i', 'melon-soda', 1]]];
    members[0].visits.forEach((ts, i) => { const L = priced(dL[i]); const t = price(L, 0); db0.orders.push(mkOrder(db0, { lines: L, t, slotStart: ts - 10 * MIN, member: 'm1001', contact: { name: 'Darius' }, created: ts - 3 * 36e5, state: 'done', doneAt: ts })); });
    /* Sophie: heute schon abgeholt (letzter Besuch) und zweite Tüte abholbereit am selben Tag */
    const sL = priced([['i', 'peach-rings', 1], ['i', 'berry-clouds', 1]]);
    const sStart = nextSlotFrom(db0, t0 + 75 * MIN);
    if (sStart) db0.orders.push(mkOrder(db0, { lines: sL, t: price(sL, 0), slotStart: sStart, member: 'm1002', contact: { name: 'Sophie', info: 'sms' }, created: t0 - 50 * MIN, state: 'ready' }));
    /* offene Anfragen für die Teamliste */
    const gL = priced([['b', 'scharf', 1], ['i', 'mango-splash', 1]]);
    const gStart = nextSlotFrom(db0, t0 + 40 * MIN);
    if (gStart) db0.orders.push(mkOrder(db0, { lines: gL, t: price(gL, 0), slotStart: gStart, member: null, contact: { name: 'Kim', email: 'kim@example.invalid' }, created: t0 - 4 * MIN, state: 'requested', source: 'ig01' }));
    const lL = priced([['i', 'wasabi-crunch', 2], ['i', 'lemon-fizz', 1]]);
    const lStart = nextSlotFrom(db0, t0 + 100 * MIN);
    if (lStart) db0.orders.push(mkOrder(db0, { lines: lL, t: price(lL, 0), slotStart: lStart, member: 'm1003', contact: { name: 'Leon' }, created: t0 - 25 * MIN, state: 'preparing' }));
    db0.sources = { ig01: { label: 'Reel Sauer-Woche', clicks: 14, orders: 1 } };
    return db0;
  }
  function nextSlotFrom(d, from) {
    const save = db; db = d; let r = null;
    for (let i = 0; i < 4 && !r; i++) { const k = addDays(dayKey(from), i); const s = slotsOf(k, from).find((x) => !x.full && !x.past); if (s) r = s.start; }
    db = save; return r;
  }
  function mkOrder(d, o) {
    d.seq += 1; const t = o.t, created = o.created || now();
    const ord = { id: 'o' + d.seq, no: 'SD-' + d.seq, reqId: o.reqId || 'seed-' + d.seq, created, slot: { start: o.slotStart, end: o.slotStart + P.slotMin * MIN }, lines: o.lines,
      sub: t.sub, dep: t.dep, elig: t.elig, off: t.off, pick: o.pick || 0, total: t.total, state: 'requested', events: [{ ts: created, to: 'requested', by: o.member ? 'kunde' : 'gast' }],
      member: o.member || null, contact: o.contact || {}, code: rcode(4), token: rtoken(), source: o.source || '', mode: (d.cfg && d.cfg.mode) || P.mode, checkStock: !!o.checkStock, bon: '' };
    const steps = { preparing: ['preparing'], ready: ['preparing', 'ready'], done: ['preparing', 'ready', 'done'] }[o.state] || [];
    steps.forEach((s, i) => ord.events.push({ ts: created + (i + 1) * 4 * MIN, to: s, by: 'team' }));
    ord.state = o.state || 'requested'; if (ord.state === 'done') { ord.paidAt = o.doneAt; ord.bon = 'B-' + (40000 + d.seq); }
    return ord;
  }

  /* ---------- Zufall ---------- */
  const rnd = (n) => { const a = new Uint32Array(n); (globalThis.crypto && crypto.getRandomValues) ? crypto.getRandomValues(a) : a.forEach((_, i) => (a[i] = Math.floor(Math.random() * 2 ** 32))); return a; };
  const ALPH = 'ACDEFHJKMNPRTUVWXY3479';
  const rcode = (n) => Array.from(rnd(n), (x) => ALPH[x % ALPH.length]).join('');
  const rtoken = () => Array.from(rnd(16), (x) => (x % 36).toString(36)).join('');
  const fnv = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

  /* ---------- Preise ---------- */
  /* Tütenzeilen: ['i', id, qty] Einzelartikel · ['b', id, qty] feste Tüte */
  function priced(lines) {
    return lines.map(([k, id, qty]) => {
      if (k === 'b') { const b = bundle(id); return b ? { k, id, qty, name: b.name, price: b.price, dep: b.dep, ex: false } : null; }
      const p = item(id); return p ? { k, id, qty, name: p.name, price: p.priceInCents, dep: p.depositInCents, ex: !!p.adult } : null;
    }).filter(Boolean);
  }
  const rewardVal = (pts) => { const r = P.rewards.find((x) => x[0] === pts); return r ? r[1] : 0; };
  function price(L, pick) {
    let sub = 0, dep = 0, elig = 0, qty = 0;
    L.forEach((l) => { sub += l.price * l.qty; dep += l.dep * l.qty; qty += l.qty; if (!l.ex) elig += l.price * l.qty; });
    const val = rewardVal(pick), ok = !!pick && elig >= P.rewardMin;
    const off = ok ? Math.min(val, elig) : 0;
    return { sub, dep, elig, qty, off, pick: ok ? pick : 0, missing: pick && !ok ? P.rewardMin - elig : 0, total: sub + dep - off };
  }

  /* ---------- Bestand (Online-Kontingent, getrennt vom Laufkundengeschäft) ---------- */
  const OPEN = ['requested', 'preparing', 'ready'];
  const isOpen = (o) => OPEN.includes(o.state);
  const stale = () => now() - db.quotaAt > P.staleHours * 36e5;
  function held(key, exceptId) { let n = 0; db.orders.forEach((o) => { if (!isOpen(o) || o.id === exceptId) return; o.lines.forEach((l) => { if ((l.k === 'b' ? 'b:' + l.id : l.id) === key) n += l.qty; }); }); return n; }
  const left = (key) => Math.max(0, (db.quota[key] || 0) - held(key));
  function avail(k, id) {
    const key = k === 'b' ? 'b:' + id : id, n = left(key);
    if (stale()) return { n, state: 'ask', label: 'Verfügbarkeit anfragen' };
    if (n <= 0) return { n: 0, state: 'out', label: 'Online vergriffen' };
    return { n, state: n <= 2 ? 'low' : 'ok', label: n <= 2 ? 'Nur noch ' + n + ' online' : n + ' online reservierbar' };
  }
  function setQuota(key, n, by = 'team') {
    return tx(() => {
      const before = left(key); n = Math.max(0, Math.min(99, Math.round(n)));
      db.quota[key] = n + held(key);
      if (before <= 0 && n > 0) db.restock[key] = now();
      return { ok: true };
    });
  }
  function confirmQuota() { return tx(() => { db.quotaAt = now(); audit('team', 'Kontingent für heute bestätigt'); return { ok: true }; }); }

  /* ---------- Zeitfenster ---------- */
  function slotsOf(k, ref) {
    const h = hoursOf(k); if (!h) return [];
    const out = [], t = ref || now(), cap = (db.cfg && db.cfg.slotCap) || P.slotCap;
    for (let m = h[0]; m + P.slotMin <= h[1]; m += P.slotMin) {
      const start = keyTs(k, Math.floor(m / 60), m % 60), used = db.orders.filter((o) => isOpen(o) && o.slot.start === start).length;
      out.push({ start, end: start + P.slotMin * MIN, label: mmL(m) + ' – ' + mmL(m + P.slotMin), past: start < t + P.leadMin * MIN, full: used >= cap, used, cap });
    }
    return out;
  }
  function pickupDays() {
    const out = []; let k = dayKey(now());
    for (let i = 0; i < 14 && out.length < P.slotDays; i++, k = addDays(k, 1)) {
      const s = slotsOf(k); if (!s.length) continue;
      if (!s.some((x) => !x.past)) continue;
      out.push({ key: k, label: i === 0 ? 'Heute' : i === 1 ? 'Morgen' : dateL(keyTs(k, 12)), date: dateL(keyTs(k, 12)), slots: s });
    }
    return out;
  }
  function slotOk(start) { const k = dayKey(start), s = slotsOf(k).find((x) => x.start === start); return !s ? 'gone' : s.past ? 'past' : s.full ? 'full' : ''; }
  function nextFree() { for (const d of pickupDays()) { const s = d.slots.find((x) => !x.past && !x.full); if (s) return { day: d, slot: s }; } return null; }
  function openState() {
    const t = now(), k = dayKey(t), p = bp(t), mins = p.h * 60 + p.mi, h = hoursOf(k), hol = holiday(k);
    if (h && mins >= h[0] && mins < h[1]) return { open: true, label: 'Geöffnet bis ' + mmL(h[1]) };
    for (let i = 0; i < 8; i++) { const kk = addDays(k, i), hh = hoursOf(kk); if (!hh) continue; if (i === 0 && mins >= hh[0]) continue; return { open: false, label: (hol && i === 0 ? hol + ' · ' : '') + 'Öffnet ' + (i === 0 ? 'heute' : i === 1 ? 'morgen' : dateL(keyTs(kk, 12))) + ' ' + mmL(hh[0]) }; }
    return { open: false, label: 'Geschlossen' };
  }
  function weekHours() { const L = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']; return [1, 2, 3, 4, 5, 6, 0].map((d) => [L[d], CFG.store.hours[d] ? mmL(CFG.store.hours[d][0]) + ' – ' + mmL(CFG.store.hours[d][1]) : 'geschlossen']); }

  /* ---------- Mitglieder & Punkte ---------- */
  const member = (id) => db.members.find((m) => m.id === id) || null;
  const balance = (mid) => db.journal.filter((j) => j.mid === mid).reduce((a, j) => a + j.delta, 0);
  const reservedPts = (mid, exceptId) => db.orders.filter((o) => o.member === mid && isOpen(o) && o.id !== exceptId).reduce((a, o) => a + (o.pick || 0), 0);
  const availPts = (mid) => balance(mid) - reservedPts(mid);
  function book(e) { if (db.journal.some((j) => j.key === e.key)) return false; db.journal.push(Object.assign({ ts: now(), by: 'kasse' }, e)); return true; }
  function tierText(p) {
    const T = P.rewards, nx = T.find((x) => x[0] > p), best = T.filter((x) => x[0] <= p).pop();
    const ct = (c) => (c >= 100 ? (c / 100).toLocaleString('de-DE') + ' €' : c + ' Cent');
    const pk = (n) => n + (n === 1 ? ' Punkt' : ' Punkte');
    if (!nx) return { head: 'Du kannst alle Prämien wählen.', sub: ct(best[1]) + ' verfügbar', best: best[0], cents: best[1], next: 0 };
    const need = nx[0] - p;
    return { head: 'Noch ' + pk(need) + ' bis ' + ct(nx[1]) + ' Rabatt', sub: best ? ct(best[1]) + ' verfügbar' : 'Ab ' + T[0][0] + ' Punkten sparst du', best: best ? best[0] : 0, cents: best ? best[1] : 0, next: nx[0], need };
  }
  const ctL = (c) => (c >= 100 ? (c / 100).toLocaleString('de-DE', { minimumFractionDigits: c % 100 ? 2 : 0 }) + ' €' : c + ' Cent');
  const codeFor = (mid, w) => (fnv(mid + ':' + w).toString(36).toUpperCase() + 'XXXXXX').slice(0, 6);
  function clubCode(mid) { const w = Math.floor(now() / (5 * MIN)); return { code: codeFor(mid, w), until: (w + 1) * 5 * MIN }; }
  /* Mitgliedscode gilt im aktuellen und im vorherigen 5-Minuten-Fenster */
  function byClubCode(code) { const c = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), w = Math.floor(now() / (5 * MIN)); return c.length === 6 ? db.members.find((m) => codeFor(m.id, w) === c || codeFor(m.id, w - 1) === c) || null : null; }
  /* Kauf im Laden ohne Onlineauftrag: genau ein Punkt je Bon, nur mit berechtigtem Warenwert */
  function inStore(o) {
    return tx(() => {
      const bon = String(o.bon || '').trim().toUpperCase().replace(/\s+/g, ''), elig = Math.round(Number(o.elig) || 0);
      if (!/^[A-Z0-9-]{3,24}$/.test(bon)) return { ok: false, err: 'bon', msg: 'Bitte die Bon-Nummer vom Kassenbeleg eingeben.' };
      if (db.journal.some((j) => j.key === 'bon:' + bon) || db.orders.some((x) => x.bon === bon)) return { ok: false, err: 'dup', msg: 'Dieser Bon ist schon verbucht. Kein zweiter Punkt.' };
      const m = byClubCode(o.code); if (!m) return { ok: false, err: 'code', msg: 'Mitgliedscode unbekannt oder abgelaufen. Bitte neu anzeigen lassen.' };
      if (elig <= 0) return { ok: false, err: 'elig', msg: 'Kein Punkt: kein berechtigter Warenwert (Pfand, Vapes und Tabak zählen nicht).' };
      book({ key: 'bon:' + bon, mid: m.id, delta: 1, kind: 'earn', why: 'Kauf im Laden · Bon ' + bon, by: o.by || 'kasse' });
      m.visits.push(now()); m.orders += 1; m.timeline.push({ ts: now(), k: 'kauf', t: 'Kauf im Laden zugeordnet · Bon ' + bon + ' · ' + eurL(elig) + ' berechtigt · +1 Punkt' });
      audit(o.by || 'kasse', 'Ladenkauf verbucht ' + m.no, 'Bon ' + bon); return { ok: true, member: m };
    });
  }

  /* ---------- Bestellung ---------- */
  function audit(role, action, note) { db.audit.unshift({ ts: now(), role, action, note: note || '' }); db.audit.length = Math.min(db.audit.length, 200); }
  function quote(lines, pick) { const L = priced(lines); return Object.assign(price(L, pick), { lines: L }); }
  /* atomare Anfrage: Preis, Bestand, Zeitfenster und Punkte werden frisch geprüft */
  function request(r) {
    load();
    const dup = db.orders.find((o) => o.reqId === r.reqId);
    if (dup) return { ok: true, order: dup, dup: true };
    if (db.cfg.paused) return { ok: false, err: 'paused', msg: 'Neue Abholungen sind gerade pausiert. Bitte versuch es später.' };
    const L = priced(r.lines || []);
    if (!L.length) return { ok: false, err: 'empty', msg: 'Deine Tüte ist leer.' };
    if (L.some((l) => l.qty < 1 || l.qty > P.maxQty || !Number.isInteger(l.qty))) return { ok: false, err: 'qty', msg: 'Bitte Mengen prüfen.' };
    if (L.some((l) => l.ex)) return { ok: false, err: 'adult', msg: '18+-Artikel sind online nicht bestellbar.' };
    const pick = r.member ? (r.pick || 0) : 0, t = price(L, pick);
    if (r.seen) {
      const diff = [];
      L.forEach((l) => { const s = (r.seen.lines || []).find((x) => x.k === l.k && x.id === l.id); if (s && s.price !== l.price) diff.push({ name: l.name, was: s.price, now: l.price }); });
      if (diff.length || r.seen.total !== t.total) return { ok: false, err: 'changed', msg: 'Der Preis hat sich geändert. Bitte neu bestätigen.', diff, quote: Object.assign({}, t, { lines: L }) };
    }
    const st = stale();
    if (!st) for (const l of L) { const key = l.k === 'b' ? 'b:' + l.id : l.id; const n = left(key); if (n < l.qty) return { ok: false, err: 'stock', msg: n ? 'Von „' + l.name + '“ sind online nur noch ' + n + ' reservierbar.' : '„' + l.name + '“ ist online gerade vergriffen.', line: l, n, alt: altFor(l) }; }
    const so = slotOk(r.slot);
    if (so) { const nf = nextFree(); return { ok: false, err: 'slot', msg: so === 'full' ? 'Dieses Zeitfenster ist gerade voll geworden.' : 'Dieses Zeitfenster ist nicht mehr verfügbar.', next: nf && nf.slot.start }; }
    if (pick) {
      const m = member(r.member);
      if (!m) return { ok: false, err: 'points', msg: 'Punkte sind nur mit Clubkonto einlösbar.' };
      if (availPts(m.id) < pick) return { ok: false, err: 'points', msg: 'Diese Punkte sind schon für eine andere Bestellung reserviert.' };
      if (t.pick !== pick) return { ok: false, err: 'points', msg: 'Rabatt erst ab ' + eurL(P.rewardMin) + ' Warenwert ohne Pfand.' };
    }
    if (!r.contact || !String(r.contact.name || '').trim()) return { ok: false, err: 'contact', msg: 'Bitte gib deinen Vornamen an.' };
    const o = mkOrder(db, { lines: L, t, slotStart: r.slot, member: r.member || null, contact: r.contact, pick, reqId: r.reqId, source: r.source, checkStock: st, created: now() });
    db.orders.push(o);
    if (r.source && db.sources[r.source]) db.sources[r.source].orders += 1;
    persist();
    return { ok: true, order: o };
  }
  const eurL = (c) => (c / 100).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' });
  /* genau eine verfügbare Alternative im ähnlichen Geschmack */
  function altFor(l, excl = []) {
    if (l.k !== 'i') return null; const p = item(l.id);
    const c = ITEMS.filter((x) => x.id !== p.id && !excl.includes(x.id) && x.category === p.category && left(x.id) > 0)
      .map((x) => ({ x, s: (x.tags || []).filter((t) => (p.tags || []).includes(t)).length * 2 - Math.abs(x.priceInCents - p.priceInCents) / 100 }))
      .sort((a, b) => b.s - a.s)[0];
    return c ? c.x.id : null;
  }
  const FLOW = {
    requested: { preparing: ['team'], rejected: ['team', 'auto'], cancelled: ['kunde', 'gast', 'team'] },
    preparing: { ready: ['team'], rejected: ['team'], cancelled: ['kunde', 'gast', 'team'] },
    ready: { done: ['team'], noshow: ['team'], cancelled: ['kunde', 'gast', 'team'] }
  };
  const LABEL = { requested: 'Angefragt', preparing: 'In Vorbereitung', ready: 'Abholbereit', done: 'Bezahlt und abgeholt', rejected: 'Abgelehnt', cancelled: 'Storniert', noshow: 'Nicht abgeholt' };
  function move(id, to, by, x = {}) {
    return tx(() => {
      const o = db.orders.find((q) => q.id === id); if (!o) return { ok: false, err: 'missing', msg: 'Vorgang nicht gefunden.' };
      const allowed = (FLOW[o.state] || {})[to];
      if (!allowed || !allowed.includes(by)) return { ok: false, err: 'state', msg: 'Dieser Schritt ist im Status „' + LABEL[o.state] + '“ nicht möglich.' };
      if (to === 'cancelled' && (by === 'kunde' || by === 'gast') && o.mode === 'order' && o.state !== 'requested') return { ok: false, err: 'state', msg: 'Die verbindliche Bestellung ist schon angenommen. Bitte wende dich an den Laden.' };
      if (to === 'noshow' && now() < o.slot.end) return { ok: false, err: 'early', msg: 'Erst nach Ende des Zeitfensters möglich.' };
      if (to === 'done') {
        const c = String(x.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (c !== o.code && x.token !== o.token) return { ok: false, err: 'code', msg: 'Der Abholcode passt nicht zu diesem Vorgang.' };
        if (!x.paid) return { ok: false, err: 'paid', msg: 'Bitte bestätige die Zahlung an der Kasse.' };
        const bn = String(x.bon || '').trim().toUpperCase().replace(/\s+/g, '');
        if (bn && (db.journal.some((j) => j.key === 'bon:' + bn) || db.orders.some((q) => q.bon === bn))) return { ok: false, err: 'bon', msg: 'Diese Bon-Nummer ist schon verbucht.' };
      }
      o.state = to; o.events.push({ ts: now(), to, by, note: x.note || '' });
      if (to === 'done') {
        o.paidAt = now(); o.bon = String(x.bon || '').trim().toUpperCase().replace(/\s+/g, '').slice(0, 24);
        if (x.survey && (x.survey.first || x.survey.walk)) o.survey = { first: x.survey.first || '', walk: x.survey.walk || '' }; o.lines.forEach((l) => { const key = l.k === 'b' ? 'b:' + l.id : l.id; db.quota[key] = Math.max(0, (db.quota[key] || 0) - l.qty); });
        const m = member(o.member);
        if (m) {
          if (o.pick && o.off) book({ key: 'redeem:' + o.id, mid: m.id, delta: -o.pick, kind: 'redeem', why: 'Rabatt ' + ctL(o.off) + ' · ' + o.no });
          const won = o.elig - o.off > 0 && book({ key: 'earn:' + o.id, mid: m.id, delta: 1, kind: 'earn', why: 'Abholung ' + o.no });
          m.visits.push(now()); m.orders += 1; m.timeline.push({ ts: now(), k: 'kauf', t: 'Abholung ' + o.no + ' bestätigt · ' + eurL(o.total) + (won ? ' · +1 Punkt' : '') });
          o.earned = !!won;
        }
      }
      if (['rejected', 'cancelled', 'noshow'].includes(to)) { const m = member(o.member); if (m) m.timeline.push({ ts: now(), k: 'kauf', t: o.no + ' · ' + LABEL[to] + (x.note ? ' (' + x.note + ')' : '') }); }
      audit(by, o.no + ' → ' + LABEL[to], x.note);
      return { ok: true, order: o };
    });
  }
  function tick() {
    let changed = false;
    if (!db) load();
    db.orders.forEach((o) => {
      if (o.state === 'requested' && o.mode === 'reserve' && now() - o.created > db.cfg.autoRejectMin * MIN) {
        o.state = 'rejected'; o.events.push({ ts: now(), to: 'rejected', by: 'auto', note: 'Keine Rückmeldung des Teams innerhalb von ' + db.cfg.autoRejectMin + ' Minuten' }); changed = true;
      }
    });
    if (changed) persist();
    return changed;
  }
  /* nachträgliche, einmalige Zuordnung einer Gastbestellung über den Beleg-Link */
  function claim(mid, token) {
    return tx(() => {
      const o = db.orders.find((q) => q.token === token), m = member(mid);
      if (!o || !m) return { ok: false, msg: 'Beleg nicht gefunden.' };
      if (o.member) return { ok: false, msg: 'Dieser Beleg ist schon zugeordnet.' };
      if (o.state !== 'done') return { ok: false, msg: 'Zuordnen geht erst nach der Abholung.' };
      if (now() - o.paidAt > P.guestClaimDays * DAY) return { ok: false, msg: 'Die Frist von ' + P.guestClaimDays + ' Tagen ist abgelaufen.' };
      o.member = m.id; const won = o.elig > 0 && book({ key: 'earn:' + o.id, mid: m.id, delta: 1, kind: 'earn', why: 'Gastbeleg ' + o.no + ' zugeordnet' });
      if (!m.visits.includes(o.paidAt)) m.visits.push(o.paidAt);
      m.timeline.push({ ts: now(), k: 'kauf', t: 'Gastbeleg ' + o.no + ' zugeordnet' }); return { ok: true, won };
    });
  }

  /* ---------- Rückkehrhinweise · Planung ---------- */
  function visitKeys(m) { return [...new Set(m.visits.map(dayKey))].sort(); }
  function rhythm(m) {
    const v = visitKeys(m); if (v.length < 4) return null;
    const g = []; for (let i = Math.max(1, v.length - 5); i < v.length; i++) g.push(dayDiff(v[i - 1], v[i]));
    g.sort((a, b) => a - b); const n = g.length; return n % 2 ? g[(n - 1) / 2] : (g[n / 2 - 1] + g[n / 2]) / 2;
  }
  /* Sendezeit: 16 Uhr bei Öffnung, sonst nächster möglicher Zeitpunkt 11–18 Uhr während der Öffnung */
  function sendAt(k) { const h = hoursOf(k); if (!h) return null; const want = R.hour * 60; let m = want; if (want < h[0] || want >= h[1]) m = Math.max(h[0], R.windowFrom * 60); if (m >= Math.min(h[1], R.windowTo * 60)) return null; return keyTs(k, Math.floor(m / 60), m % 60); }
  function plan(m, at) {
    const t = at || now(), today = dayKey(t), last = m.visits.length ? Math.max(...m.visits) : 0;
    const res = { day: null, pause: '', email: null, sms: null, rhythm: rhythm(m) };
    const blockAll = [];
    if (!last) blockAll.push('Noch kein bestätigter Besuch');
    if (m.optout) blockAll.push('Alle Hinweise abbestellt');
    if (m.pauseUntil > t) blockAll.push('Pausiert bis ' + dateL(m.pauseUntil));
    if (db.orders.some((o) => o.member === m.id && isOpen(o))) blockAll.push('Offene Abholung · Versand ausgesetzt');
    const lk = last ? dayKey(last) : ''; res.pause = lk; res.day = last ? dayDiff(lk, today) : null;
    if (lk && m.planOff[lk]) blockAll.push('Vom Team aus dieser Planung entfernt');
    const promos = m.msgs.filter((x) => x.st !== 'verworfen');
    const lastPromo = promos.length ? Math.max(...promos.map((x) => x.ts)) : 0;
    const lastSms = promos.filter((x) => x.ch === 'sms').map((x) => x.ts);
    const r = res.rhythm, d = res.day;
    const mk = (ch, s, label, why, ext) => Object.assign({ ch, state: s, label, why }, ext || {});
    /* E-Mail */
    (() => {
      const why = ['Tag 0 = letzte bestätigte Abholung' + (lk ? ' (' + dateL(last) + ')' : ''), r ? 'Gewohnter Abstand (Median) ' + r + ' Tage → frühestens Tag ' + Math.max(R.emailFirst, Math.ceil(R.emailFactor * r)) : 'Bis zu drei Besuchstage → frühestens Tag ' + R.emailFirst];
      if (m.consent.email !== 'on') { res.email = mk('email', 'none', m.consent.email === 'pending' ? 'Freigabe noch nicht bestätigt' : 'Keine E-Mail-Freigabe', why); return; }
      if (m.consent.perso !== 'on') { res.email = mk('email', 'none', 'Personalisierung nicht freigegeben', why); return; }
      if (blockAll.length) { res.email = mk('email', 'blocked', blockAll[0], why); return; }
      const sent = promos.find((x) => x.ch === 'email' && x.pause === lk);
      if (sent) { res.email = mk('email', 'sent', 'Versendet (simuliert) ' + dateL(sent.ts), why, { msg: sent }); return; }
      const bagWish = m.bagRemind && m.saved && m.saved.some(([k, id]) => (k === 'b' ? left('b:' + id) : left(id)) > 0);
      let first = r ? Math.max(R.emailFirst, Math.ceil(R.emailFactor * r)) : R.emailFirst;
      if (bagWish) { first = Math.max(first, m.bagRemind); why.push('Gewünschte Tüten-Erinnerung nach ' + m.bagRemind + ' Tagen ersetzt die Punkte-Mail'); }
      if (first > R.emailLast) { res.email = mk('email', 'ended', 'Gewohnter Abstand zu lang · keine E-Mail in dieser Pause', why); return; }
      if (lastPromo) { const gapDay = dayDiff(lk, dayKey(lastPromo)) + R.gapAll; if (gapDay > first) { first = gapDay; why.push('Mindestens ' + R.gapAll + ' Tage nach letzter Werbenachricht'); } }
      if (first > R.emailLast) { res.email = mk('email', 'blocked', 'Kontaktpause · ' + R.gapAll + ' Tage Abstand', why); return; }
      if (d > R.emailLast) { res.email = mk('email', 'ended', 'Zeitfenster bis Tag ' + R.emailLast + ' vorbei', why); return; }
      const ap = availPts(m.id), best = P.rewards.filter((x) => x[0] <= ap).pop();
      if (!bagWish && (!best || ap < R.minPoints)) { res.email = mk('email', 'blocked', 'Kein einlösbarer Vorteil (' + ap + (ap === 1 ? ' Punkt' : ' Punkte') + ')', why); return; }
      const kind = bagWish ? 'bag' : 'points';
      const text = kind === 'bag' ? 'Deine gespeicherte Tüte wartet. Schau nach, welche Sorten gerade da sind, und wähle deine Abholzeit.'
        : 'Betreff: Deine ' + best[0] + ' Punkte sind ' + ctL(best[1]) + ' wert\nHallo ' + m.name + ', für ' + best[0] + ' Punkte kannst du bei deiner nächsten Bestellung mit Snacks oder Getränken ab ' + eurL(P.rewardMin) + ' Warenwert ' + ctL(best[1]) + ' sparen. Du kannst auch weitersammeln.';
      if (d < first) { res.email = mk('email', 'early', 'Frühestens Tag ' + first + ' · ' + dateL(keyTs(addDays(lk, first), 12)), why, { kind, text, day: first }); return; }
      let at2 = null; for (let k = today, i = 0; i <= R.emailLast - d && !at2; i++, k = addDays(k, 1)) { const s = sendAt(k); if (s && s > t - (i === 0 ? 2 * 36e5 : 0)) at2 = s; }
      if (!at2) { res.email = mk('email', 'blocked', 'Keine Öffnungszeit im Zeitfenster', why); return; }
      res.email = mk('email', 'planned', 'E-Mail · ' + (at2 <= t ? 'fällig seit ' : '') + (dayKey(at2) === today ? 'heute' : dateL(at2)) + ' ' + hm(at2) + ' Uhr', why, { kind, text, at: at2 });
    })();
    /* SMS */
    (() => {
      const why = ['Frühestens Tag ' + R.smsFirst + (r ? ' bzw. 1,5 × gewohnter Abstand' : '') + ', spätestens Tag ' + R.smsLast, 'Nur mit eigenem Anlass: vorgemerktes Lebensmittel in den letzten ' + R.restockHours + ' Std. wieder da', 'Mindestens ' + R.gapSms + ' Tage zwischen Werbe-SMS'];
      if (m.consent.sms !== 'on' || !m.phoneOk) { res.sms = mk('sms', 'none', m.consent.sms === 'on' ? 'Nummer nicht bestätigt' : 'Keine SMS-Freigabe', why); return; }
      if (m.consent.perso !== 'on') { res.sms = mk('sms', 'none', 'Personalisierung nicht freigegeben', why); return; }
      if (blockAll.length) { res.sms = mk('sms', 'blocked', blockAll[0], why); return; }
      const sent = promos.find((x) => x.ch === 'sms' && x.pause === lk);
      if (sent) { res.sms = mk('sms', 'sent', 'Versendet (simuliert) ' + dateL(sent.ts), why, { msg: sent }); return; }
      let first = r ? Math.max(R.smsFirst, Math.ceil(R.smsFactor * r)) : R.smsFirst;
      if (lastPromo) first = Math.max(first, dayDiff(lk, dayKey(lastPromo)) + R.gapAll);
      if (lastSms.length) first = Math.max(first, dayDiff(lk, dayKey(Math.max(...lastSms))) + R.gapSms);
      if (first > R.smsLast) { res.sms = mk('sms', 'ended', 'Kein SMS-Termin bis Tag ' + R.smsLast + ' möglich', why); return; }
      if (d > R.smsLast) { res.sms = mk('sms', 'ended', 'Tag ' + R.smsLast + ' überschritten · Planung beendet', why); return; }
      if (d < first) { res.sms = mk('sms', 'early', 'Frühestens Tag ' + first + ' · nur bei Bestandswechsel', why, { day: first }); return; }
      const hit = (m.wish || []).find((id) => db.restock[id] && t - db.restock[id] <= R.restockHours * 36e5 && left(id) > 0);
      if (!hit) { res.sms = mk('sms', 'waiting', 'Tag ' + d + ' erreicht · kein Wunschprodukt wieder da', why); return; }
      let at2 = null; for (let k = today, i = 0; i <= R.smsLast - d && !at2; i++, k = addDays(k, 1)) { const s = sendAt(k); if (s && s > t - (i === 0 ? 2 * 36e5 : 0) && s - db.restock[hit] <= R.restockHours * 36e5) at2 = s; }
      if (!at2) { res.sms = mk('sms', 'blocked', 'Anlass verfällt vor nächster Sendezeit', why); return; }
      const p = item(hit);
      res.sms = mk('sms', 'planned', 'SMS · ' + (at2 <= t ? 'fällig seit ' : '') + (dayKey(at2) === today ? 'heute' : dateL(at2)) + ' ' + hm(at2) + ' Uhr', why, { kind: 'restock', at: at2, text: CFG.store.name + ': Deine vorgemerkte ' + p.name + ' ist wieder da. Bestand prüfen: [Link] · Abmelden: [Link]' });
    })();
    return res;
  }
  /* Testkontakt buchen – es wird nichts verschickt */
  function simulate(mid, ch) {
    return tx(() => {
      const m = member(mid); if (!m) return { ok: false };
      const p = plan(m)[ch]; if (!p || p.state !== 'planned') return { ok: false, msg: 'Kein geplanter Versand.' };
      m.msgs.push({ id: 'msg' + Date.now().toString(36), ch, kind: p.kind, pause: plan(m).pause, ts: now(), text: p.text, st: 'simuliert' });
      m.timeline.push({ ts: now(), k: 'versand', t: (ch === 'sms' ? 'SMS' : 'E-Mail') + ' simuliert · ' + (p.kind === 'restock' ? 'Wunschprodukt wieder da' : p.kind === 'bag' ? 'Gespeicherte Tüte' : 'Punkterabatt') });
      audit('inhaber', 'Versand simuliert (' + ch + ')', m.no); return { ok: true };
    });
  }
  function planOff(mid) { return tx(() => { const m = member(mid), p = plan(m); m.planOff[p.pause] = true; m.timeline.push({ ts: now(), k: 'versand', t: 'Vom Team aus der Planung entfernt' }); audit('inhaber', 'Aus Planung entfernt', m.no); return { ok: true }; }); }
  function pause(mid, days, by = 'kunde') { return tx(() => { const m = member(mid); m.pauseUntil = days ? now() + days * DAY : 0; m.timeline.push({ ts: now(), k: 'freigabe', t: days ? 'Hinweise ' + days + ' Tage pausiert (' + by + ')' : 'Pause beendet (' + by + ')' }); return { ok: true }; }); }
  function consent(mid, ch, state, by = 'kunde') {
    return tx(() => {
      if (by !== 'kunde') return { ok: false, msg: 'Freigaben kann nur das Mitglied selbst erteilen.' };
      const m = member(mid); m.consent[ch] = state;
      const L = { email: 'E-Mail-Werbung', sms: 'SMS-Werbung', perso: 'Personalisierung' }[ch] || ch;
      m.timeline.push({ ts: now(), k: 'freigabe', t: L + ' ' + ({ on: 'bestätigt', none: 'widerrufen', pending: 'angefragt' }[state]) });
      if (state === 'none' && ch !== 'perso') m.msgs.forEach((x) => { if (x.ch === ch && x.st === 'geplant') x.st = 'verworfen'; });
      return { ok: true };
    });
  }
  function correct(mid, delta, why, role) {
    return tx(() => {
      if (role !== 'inhaber') return { ok: false, msg: 'Nur der Inhaber darf korrigieren.' };
      if (!why || why.trim().length < 4) return { ok: false, msg: 'Bitte einen Grund angeben.' };
      if (balance(mid) - reservedPts(mid) + delta < 0) return { ok: false, msg: 'Der verfügbare Stand darf nicht negativ werden.' };
      book({ key: 'corr:' + mid + ':' + now(), mid, delta, kind: 'correction', why: 'Korrektur: ' + why.trim(), by: role });
      member(mid).timeline.push({ ts: now(), k: 'korrektur', t: (delta > 0 ? '+' : '') + delta + ' Punkte · ' + why.trim() + ' (Inhaber)' });
      audit(role, 'Punkte korrigiert ' + delta, why); return { ok: true };
    });
  }
  function vote(voter, id) { return tx(() => { const wk = weekKey(); if (db.voted[voter] === wk) return { ok: false, msg: 'Du hast diese Woche schon abgestimmt.' }; db.voted[voter] = wk; db.votes[id] = (db.votes[id] || 0) + 1; return { ok: true }; }); }
  const weekKey = () => { const k = dayKey(now()), [y, m, d] = keyParts(k), t = new Date(Date.UTC(y, m - 1, d)), wd = (t.getUTCDay() + 6) % 7; return addDays(k, -wd); };
  function signup(o) {
    return tx(() => {
      let m = db.members.find((x) => x.idp === o.idp && x.sub === o.sub);
      if (m) return { ok: true, member: m, existing: true };
      const no = 1000 + db.members.length + 1;
      m = { id: 'm' + no + rcode(2), no: 'M-' + no, name: o.name, idp: o.idp, sub: o.sub, joined: now(), visits: [], orders: 0, email: o.email || '', phone: null, phoneOk: false,
        consent: { email: 'none', sms: 'none', perso: 'none', info: false }, choice: '', wish: [], favs: [], saved: null, bagRemind: 0, pauseUntil: 0, optout: false, planOff: {}, msgs: [], timeline: [{ ts: now(), k: 'konto', t: 'Club beigetreten (' + o.idp + ', Demo)' }] };
      db.members.push(m); return { ok: true, member: m };
    });
  }
  function update(fn) { return tx(() => { fn(db); return { ok: true }; }); }

  load();
  return {
    get db() { return db; }, load, persist, tx, update, tick, now, seed, reset() { db = seed(); persist(); },
    ITEMS, BUNDLES, item, bundle, unitPrice, priced, price, quote, rewardVal, tierText, ctL, eurL,
    avail, left, stale, setQuota, confirmQuota, held,
    slotsOf, pickupDays, slotOk, nextFree, openState, weekHours, holiday, hoursOf,
    member, balance, reservedPts, availPts, clubCode, byClubCode, inStore, request, move, claim, altFor, LABEL, OPEN, isOpen,
    plan, rhythm, visitKeys, simulate, planOff, pause, consent, correct, vote, weekKey, signup,
    time: { bp, bts, dayKey, addDays, dayDiff, hm, dateL, keyTs, easter, holidays, DAY, MIN }
  };
};
if (typeof module !== 'undefined') module.exports = SDCore;
