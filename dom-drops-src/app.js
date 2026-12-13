/* ==========================================================================
   DOM DROPS · Anwendung
   5 State · 6 Cart · 7 Pricing · 8 Loyalty · 9 Orders · 10 Admin · 11 Animation
   12 Events · 13 Persistence · 14 QA
   ========================================================================== */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const mq = (q) => matchMedia(q).matches;
  const RM = () => mq('(prefers-reduced-motion: reduce)');
  const desk = () => mq('(min-width: 860px)');
  const wide = () => mq('(min-width: 1024px)');
  const fine = () => mq('(hover: hover) and (pointer: fine)');
  const eur = (c) => (c / 100).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' });
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const first = (n) => String(n || '').trim().split(/\s+/)[0] || '';
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const MAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  const ROUTE = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent('Vape am Dom, Marktstraße 5, 99084 Erfurt');
  const THRESH = 1500, PCT = 10, STAMP_MIN = 1000, STAMPS = 6, REWARD_MAX = 300;
  const STATUS = { received: 'Bestellung eingegangen', preparing: 'In Vorbereitung', ready: 'Abholbereit', done: 'Abgeholt', cancelled: 'Storniert' };
  const FLOW = ['received', 'preparing', 'ready', 'done'];
  const CATL = { candy: 'Süßigkeiten', drinks: 'Getränke', snacks: 'Snacks' };

  /* ---------- Icons ---------- */
  const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    search: I('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
    heart: I('<path d="M12 20s-7.5-4.6-9.2-9.3C1.6 7.2 3.9 4 7.3 4c2 0 3.6 1.1 4.7 2.7C13.1 5.1 14.7 4 16.7 4c3.4 0 5.7 3.2 4.5 6.7C19.5 15.4 12 20 12 20z"/>'),
    user: I('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.2-4 4.3-6 8-6s6.8 2 8 6"/>'),
    bag: I('<path d="M5 8h14l-1 12.2a1 1 0 0 1-1 .8H7a1 1 0 0 1-1-.8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>'),
    pin: I('<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
    arrow: I('<path d="M5 12h14M13 6l6 6-6 6"/>'), arrowL: I('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
    tag: I('<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="8" cy="8" r="1.6"/>'),
    star: I('<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1-4.5-4.2 6.1-.8z"/>'),
    chevL: I('<path d="M15 5l-7 7 7 7"/>'), chevR: I('<path d="M9 5l7 7-7 7"/>'),
    info: I('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.5"/>'), x: I('<path d="M6 6l12 12M18 6L6 18"/>'),
    sliders: I('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
    sparkle: I('<path d="M12 3c.8 4.4 3.6 7.2 8 8-4.4.8-7.2 3.6-8 8-.8-4.4-3.6-7.2-8-8 4.4-.8 7.2-3.6 8-8z"/>'),
    check: I('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    gift: I('<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8c-1.5-3.5-6-4-6-1.5S9 8 12 8zm0 0c1.5-3.5 6-4 6-1.5S15 8 12 8z"/>'),
    route: I('<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H16a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h7.5"/>'),
    wallet: I('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 14.5h2"/>'),
    qr: I('<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/>'),
    clock: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    store: I('<path d="M4 10v10h16V10M3 10l2-6h14l2 6zM9 20v-6h6v6"/>'),
    home: I('<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>'),
    grid: I('<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'),
    swipe: I('<path d="M4 12h12M8 8l-4 4 4 4M20 8v8"/>'),
    eye: I('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'),
    receipt: I('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>'),
    box: I('<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>'),
    chart: I('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    gear: I('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/>'),
    plus: I('<path d="M12 5v14M5 12h14"/>'), minus: I('<path d="M5 12h14"/>'),
    trash: I('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
    swap: I('<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>'),
    save: I('<path d="M6 3h10l4 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M8 3v5h7M8 21v-7h8v7"/>'),
    refresh: I('<path d="M20 11a8 8 0 0 0-14.6-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.6 4.5L20 16M20 20v-4h-4"/>'),
    logout: I('<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l-4-4 4-4M6 12h10"/>'),
    rotate: I('<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5"/>')
  };
  const PIN = '<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M24 54s20-17.6 20-32A20 20 0 0 0 4 22c0 14.4 20 32 20 32z" fill="#D91E3A" stroke="#220E18" stroke-width="2.6"/><circle cx="24" cy="22" r="9" fill="#FFF8EC" stroke="#220E18" stroke-width="2.2"/><path d="M24 15.5l1.9 4.2 4.6.5-3.4 3.1 1 4.5-4.1-2.4-4.1 2.4 1-4.5-3.4-3.1 4.6-.5z" fill="#D91E3A"/></svg>';
  function icons(root = document) {
    $$('[data-i]', root).forEach((el) => {
      if (el.dataset.iDone) return; const ic = ICON[el.dataset.i]; if (!ic) return; el.dataset.iDone = 1;
      if (el.tagName === 'I') el.innerHTML = ic; else el.insertAdjacentHTML('afterbegin', ic);
    });
    $$('[data-i-after]', root).forEach((el) => { if (el.dataset.iDone) return; el.dataset.iDone = 1; el.insertAdjacentHTML('beforeend', ICON[el.dataset.iAfter] || ''); });
  }

  /* ==========================================================================
     13 · PERSISTENCE · LocalStorage mit In-Memory-Fallback
     ========================================================================== */
  const KEY = 'domdrops.v2';
  const Store = (() => {
    let ok = true; const mem = {};
    try { const k = '__dd_t'; localStorage.setItem(k, '1'); localStorage.removeItem(k); } catch (e) { ok = false; }
    return {
      ok: () => ok,
      get(k) { if (ok) { try { const v = localStorage.getItem(k); return v == null ? null : JSON.parse(v); } catch (e) { /* weiter mit Speicher */ } } return k in mem ? JSON.parse(mem[k]) : null; },
      set(k, v) { const s = JSON.stringify(v); mem[k] = s; if (ok) { try { localStorage.setItem(k, s); } catch (e) { ok = false; } } },
      del(k) { delete mem[k]; if (ok) { try { localStorage.removeItem(k); } catch (e) { /* ignorieren */ } } }
    };
  })();

  /* ==========================================================================
     5 · APPLICATION STATE · zentral, serialisierbar
     ========================================================================== */
  const base = (id) => CATALOG.find((p) => p.id === id);
  const custNo = () => { const r = () => String(Math.floor(1000 + Math.random() * 9000)); return r() + ' ' + r(); };
  function seedOrders() {
    const day = 864e5, now = Date.now();
    const mk = (n, ago, items, time) => {
      const lines = items.map(([id, qty]) => { const p = base(id); return { id, name: p.name, qty, price: p.priceInCents, dep: p.depositInCents }; });
      const t = price(lines.map((l) => ({ p: { priceInCents: l.price, depositInCents: l.dep }, qty: l.qty })));
      const at = now - ago * day;
      return { id: 'DD-' + n, code: 'DOM-' + (2000 + n * 7 % 7000), createdAt: at, pickup: { date: '', time, label: new Date(at).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' }) + ', ' + time }, name: 'Demo-Kunde', lines, reward: null, totals: { sub: t.sub, dep: t.dep, discount: t.discount, total: t.total }, status: 'done', history: [{ s: 'received', t: at }, { s: 'done', t: at + 36e5 }], stamp: true, rewardUsed: false, demo: true };
    };
    return [
      mk(1003, 2, [['bbq-monster-chips', 1], ['japanese-peach-soda', 1], ['blue-raspberry-gummies', 1], ['corn-bites', 1], ['mango-splash', 1]], '17:30'),
      mk(1002, 6, [['sour-ribbons', 1], ['grape-pop', 2], ['honey-butter-chips', 1]], '15:00'),
      mk(1001, 12, [['peach-rings', 2], ['melon-soda', 1], ['chili-crunch', 1]], '13:30')
    ];
  }
  function defaults() {
    const orders = seedOrders();
    return {
      v: 2, cart: [], favs: [], reward: null,
      club: { stamps: 3, no: custNo(), issued: 3, redeemed: 0, pendingAnim: 0 },
      orders, prod: {}, custom: [], completed: orders.map((o) => o.id), stamped: orders.map((o) => o.id),
      mixes: [], votes: {}, users: [], session: null, seq: 1003, seen: false
    };
  }
  let S = (() => { const s = Store.get(KEY); return s && s.v === 2 ? Object.assign(defaults(), s) : defaults(); })();
  let sandbox = false;
  const save = () => { if (!sandbox) Store.set(KEY, S); };

  /* Produkte = Katalog + Händler-Änderungen + neue Produkte */
  let _P = null;
  function products() {
    if (!_P) _P = CATALOG.map((p) => Object.assign({}, p, S.prod[p.id] || {})).concat(S.custom.map((p) => Object.assign({}, p)));
    return _P;
  }
  const prod = (id) => products().find((p) => p.id === id);
  const live = () => products().filter((p) => p.active);
  const dirty = () => { _P = null; };
  const user = () => S.users.find((u) => u.id === S.session) || null;

  /* Pub/Sub · Rendering gebündelt pro Frame */
  const subs = {}; const pend = new Set(); let rafE = 0;
  const on = (e, f) => (subs[e] = subs[e] || []).push(f);
  function emit(...evs) { evs.forEach((e) => pend.add(e)); if (!rafE) rafE = requestAnimationFrame(flush); }
  function flush() { rafE = 0; const done = new Set(), evs = Array.from(pend); pend.clear(); evs.forEach((e) => (subs[e] || []).forEach((f) => { if (!done.has(f)) { done.add(f); try { f(); } catch (err) { console.error(err); } } })); }

  /* ==========================================================================
     7 · PRICING ENGINE · eine Funktion für alle Ansichten, nur Integer-Cent
     ========================================================================== */
  function price(lines) {
    let sub = 0, dep = 0, items = 0;
    for (const l of lines) {
      const p = l.p || prod(l.id); if (!p) continue;
      const q = Math.max(0, Math.floor(l.qty) || 0);
      sub += Math.max(0, p.priceInCents | 0) * q; dep += Math.max(0, p.depositInCents | 0) * q; items += q;
    }
    const eligible = sub >= THRESH;
    const discount = eligible ? Math.floor((sub * PCT + 50) / 100) : 0; // kaufmännisch gerundet, nur Warenwert
    return { sub, dep, discount, total: Math.max(0, sub - discount + dep), items, eligible, missing: Math.max(0, THRESH - sub), progress: Math.min(1, sub / THRESH), stamp: sub >= STAMP_MIN };
  }
  const cartLines = () => S.cart.filter((l) => prod(l.id));
  const totals = () => price(cartLines());
  function progMsg(t) {
    if (t.eligible) return ['Geschafft! Du sparst ' + eur(t.discount) + '.', '10 % Abholrabatt ist aktiv – Pfand wird nicht rabattiert.'];
    if (!t.items) return ['Ab 15 € gibt’s 10 % Abholrabatt.', 'Leg los – der Rabatt kommt automatisch.'];
    if (t.missing <= 300) return ['Fast geschafft! Noch ' + eur(t.missing) + '.', 'Dann sparst du 10 % auf den Warenwert.'];
    return ['Noch ' + eur(t.missing) + ' bis zu deinem Abholrabatt.', 'Ab 15 € Warenwert gibt’s automatisch 10 %.'];
  }

  /* ==========================================================================
     6 · SHOPPING CART LOGIC
     ========================================================================== */
  const qtyOf = (id) => { const l = S.cart.find((x) => x.id === id); return l ? l.qty : 0; };
  function setQty(id, q) {
    const p = prod(id); if (!p) return false;
    q = Math.max(0, Math.min(Math.floor(q) || 0, p.stock, 99));
    const i = S.cart.findIndex((l) => l.id === id);
    if (q === 0) { if (i >= 0) S.cart.splice(i, 1); } else if (i >= 0) S.cart[i].qty = q; else S.cart.push({ id, qty: q });
    save(); emit('cart'); return true;
  }
  let lastElig = null;
  function add(id, n = 1, src) {
    const p = prod(id);
    if (!p || !p.active) return false;
    const cur = qtyOf(id);
    if (cur + n > p.stock) { toast(p.stock <= 0 ? p.name + ' ist gerade ausverkauft.' : 'Mehr als ' + p.stock + '× ' + p.name + ' ist gerade nicht verfügbar.'); return false; }
    setQty(id, cur + n);
    const t = totals();
    announce(p.name + ' in der Tüte. ' + t.items + ' Artikel, ' + eur(t.total) + '.');
    if (src) { popCard(src); fly(src, p); } else bump();
    return true;
  }
  function dec(id) { const q = qtyOf(id); if (q > 0) { setQty(id, q - 1); const p = prod(id); announce((q - 1 ? 'Eins weniger: ' : 'Entfernt: ') + (p ? p.name : '')); } }
  function toggleFav(id) {
    const i = S.favs.indexOf(id); if (i >= 0) S.favs.splice(i, 1); else S.favs.push(id);
    save(); emit('favs'); const p = prod(id);
    announce(p ? p.name + (i >= 0 ? ' aus Favoriten entfernt.' : ' zu Favoriten hinzugefügt.') : '');
    if (F.cat === 'favs') emit('grid');
  }
  function addMany(lines, mode) {
    if (mode === 'replace') { S.cart = []; S.reward = S.reward; }
    let added = 0, skipped = 0;
    lines.forEach((l) => {
      const p = prod(l.id); if (!p || !p.active || p.stock <= 0) { skipped += l.qty; return; }
      const cur = qtyOf(l.id), q = Math.min(p.stock, cur + l.qty); added += q - cur; skipped += cur + l.qty - q;
      const i = S.cart.findIndex((x) => x.id === l.id); if (i >= 0) S.cart[i].qty = q; else if (q > 0) S.cart.push({ id: l.id, qty: q });
    });
    save(); emit('cart'); bump();
    return { added, skipped };
  }

  /* ==========================================================================
     8 · LOYALTY LOGIC · Stempelkarte
     ========================================================================== */
  function rewardState() {
    if (S.club.stamps < STAMPS) return { s: 'locked' };
    const res = S.orders.find((o) => o.reward && !o.rewardUsed && o.status !== 'cancelled');
    if (res) return { s: 'reserved', order: res };
    if (S.reward) return { s: 'incart', id: S.reward };
    return { s: 'ready' };
  }
  function chooseReward(id) {
    const p = prod(id); const st = rewardState();
    if (!p || !REWARDS.includes(id) || p.priceInCents > REWARD_MAX) return false;
    if (st.s !== 'ready' && st.s !== 'incart') return false;
    if (p.stock - qtyOf(id) < 1) { toast(p.name + ' ist gerade nicht verfügbar.'); return false; }
    S.reward = id; save(); emit('cart', 'club'); return true;
  }
  function completeOrder(o) {
    if (!o || o.status === 'cancelled') return { ok: false, msg: 'Stornierte Bestellungen können nicht abgeschlossen werden.' };
    if (o.status === 'done' || S.completed.includes(o.id)) return { ok: false, dup: true, msg: 'Bereits abgeschlossen – kein weiterer Stempel.' };
    o.status = 'done'; o.history.push({ s: 'done', t: Date.now() }); S.completed.push(o.id);
    let msg = o.id + ' abgeholt.';
    if (o.reward && !o.rewardUsed) { o.rewardUsed = true; S.club.stamps = 0; S.club.redeemed++; msg += ' Prämie eingelöst.'; }
    if (o.totals.sub >= STAMP_MIN && !S.stamped.includes(o.id)) {
      S.stamped.push(o.id);
      if (S.club.stamps < STAMPS) { S.club.stamps++; S.club.issued++; o.stamp = true; S.club.pendingAnim = 1; msg += ' Stempel vergeben (' + S.club.stamps + '/6).'; }
      else msg += ' Karte voll – zuerst Prämie einlösen.';
    }
    save(); emit('orders', 'club', 'products');
    return { ok: true, msg };
  }

  /* ==========================================================================
     9 · ORDER MANAGEMENT
     ========================================================================== */
  const order = (id) => S.orders.find((o) => o.id === id);
  function newCode() { let c; do { c = 'DOM-' + Math.floor(1000 + Math.random() * 9000); } while (S.orders.some((o) => o.code === c)); return c; }
  function placeOrder(pickup, name) {
    const lines = cartLines();
    if (!lines.length && !S.reward) return { ok: false, msg: 'Deine Tüte ist leer.' };
    for (const l of lines) { const p = prod(l.id); if (!p.active || p.stock < l.qty) return { ok: false, msg: p.name + ': nur noch ' + Math.max(0, p.stock) + ' verfügbar. Bitte Menge anpassen.' }; }
    const rw = S.reward && rewardState().s === 'incart' ? prod(S.reward) : null;
    if (rw && rw.stock - (qtyOf(rw.id)) < 1) return { ok: false, msg: 'Die gewählte Prämie ist gerade nicht verfügbar.' };
    const t = price(lines);
    const o = {
      id: 'DD-' + (++S.seq), code: newCode(), createdAt: Date.now(), pickup, name: name || 'Gast',
      lines: lines.map((l) => { const p = prod(l.id); return { id: p.id, name: p.name, qty: l.qty, price: p.priceInCents, dep: p.depositInCents }; }),
      reward: rw ? { id: rw.id, name: rw.name } : null,
      totals: { sub: t.sub, dep: t.dep, discount: t.discount, total: t.total },
      status: 'received', history: [{ s: 'received', t: Date.now() }], stamp: false, rewardUsed: false
    };
    lines.forEach((l) => stock(l.id, -l.qty)); if (rw) stock(rw.id, -1);
    S.orders.unshift(o); S.cart = []; S.reward = null;
    save(); emit('cart', 'orders', 'club', 'products', 'grid');
    return { ok: true, order: o };
  }
  function stock(id, delta) {
    const b = base(id);
    if (b) { const cur = (S.prod[id] && S.prod[id].stock != null) ? S.prod[id].stock : b.stock; S.prod[id] = Object.assign({}, S.prod[id], { stock: Math.max(0, cur + delta) }); }
    else { const c = S.custom.find((p) => p.id === id); if (c) c.stock = Math.max(0, c.stock + delta); }
    dirty();
  }
  function setStatus(id, s) {
    const o = order(id); if (!o) return { ok: false, msg: 'Bestellung nicht gefunden.' };
    const next = { received: ['preparing', 'cancelled'], preparing: ['ready', 'cancelled'], ready: ['done', 'cancelled'] };
    if (s === 'done') return completeOrder(o);
    if (!(next[o.status] || []).includes(s)) return { ok: false, msg: 'Statuswechsel nicht möglich.' };
    if (s === 'cancelled') { o.lines.forEach((l) => stock(l.id, l.qty)); if (o.reward && !o.rewardUsed) stock(o.reward.id, 1); }
    o.status = s; o.history.push({ s, t: Date.now() });
    save(); emit('orders', 'club', 'products', 'grid');
    return { ok: true, msg: o.id + ': ' + STATUS[s] + '.' };
  }
  function reorder(id) {
    const o = order(id); if (!o) return;
    const r = addMany(o.lines.map((l) => ({ id: l.id, qty: l.qty })));
    toast(r.added ? r.added + ' Artikel wieder in der Tüte' + (r.skipped ? ' · ' + r.skipped + ' gerade nicht verfügbar' : '') + '.' : 'Diese Artikel sind gerade nicht verfügbar.');
  }

  /* Abholzeiten · Europe/Berlin, 12–20 Uhr, 30-Minuten-Raster, mind. 20 Minuten Vorlauf */
  function berlin(d = new Date()) {
    const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    const o = {}; f.formatToParts(d).forEach((x) => (o[x.type] = x.value));
    return { date: `${o.year}-${o.month}-${o.day}`, min: (+o.hour % 24) * 60 + +o.minute };
  }
  function slotsFor(dayOffset, nowMin) {
    const out = [];
    for (let m = 12 * 60; m <= 20 * 60; m += 30) if (dayOffset > 0 || m >= nowMin + 20) out.push(String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'));
    return out;
  }
  function dayInfo(off) {
    const b = berlin(); const [y, mo, d] = b.date.split('-').map(Number);
    const dt = new Date(Date.UTC(y, mo - 1, d + off, 12));
    const label = dt.toLocaleDateString('de-DE', { timeZone: 'UTC', weekday: 'short', day: '2-digit', month: '2-digit' });
    return { date: dt.toISOString().slice(0, 10), label, name: off ? 'Morgen' : 'Heute', slots: slotsFor(off, b.min) };
  }

  /* ==========================================================================
     11 · ANIMATION CONTROLLER
     ========================================================================== */
  let flying = 0;
  function bagTarget() {
    if (wide()) { const d = $('#dock'); return d.classList.contains('on') ? $('#dockBag') : $('#btnBag'); }
    const m = $('#mbar'); return m.classList.contains('on') ? $('#mbarThumbs') : $('#bnBag');
  }
  function fly(src, p) {
    const art = src.closest('.pc') ? src.closest('.pc').querySelector('.pc-art svg') : src;
    const tgt = bagTarget();
    if (RM() || !art || !tgt || flying > 5) { bump(); return; }
    const a = art.getBoundingClientRect(), b = tgt.getBoundingClientRect();
    if (!a.width || a.bottom < 0 || a.top > innerHeight) { bump(); return; }
    const w = Math.min(a.width, 110), h = w * 180 / 140;
    const el = document.createElement('div'); el.className = 'flyer'; el.style.width = w + 'px'; el.style.height = h + 'px';
    el.innerHTML = ART.product(p, { plain: true }); document.body.appendChild(el); flying++;
    const x0 = a.left + a.width / 2 - w / 2, y0 = a.top + a.height / 2 - h / 2, x1 = b.left + b.width / 2 - w / 2, y1 = b.top + b.height / 2 - h / 2;
    const cx = x0 + (x1 - x0) * .35, cy = Math.min(y0, y1) - Math.min(220, 80 + Math.abs(x1 - x0) * .25);
    const fr = []; const N = 14;
    for (let i = 0; i <= N; i++) {
      const t = i / N, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1;
      fr.push({ transform: `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(t * 22).toFixed(1)}deg) scale(${(1 - t * .74).toFixed(3)})`, opacity: t > .92 ? .4 : 1 });
    }
    const an = el.animate(fr, { duration: 470, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'forwards' });
    const end = () => { el.remove(); flying = Math.max(0, flying - 1); bump(); };
    an.onfinish = end; an.oncancel = end;
  }
  function bump() {
    [$('#btnBag'), $('#bnBag'), $('#dock')].forEach((el) => { if (!el || RM()) return; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); });
  }
  function popCard(src) { const c = src.closest && src.closest('.pc'); if (!c || RM()) return; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
  function sparks(host, n = 7) {
    if (RM() || !host) return;
    const r = host.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span'); s.className = 'spark'; s.innerHTML = ART.SP; host.appendChild(s);
      const x = r.width * (.2 + Math.random() * .7), y = r.height * (.2 + Math.random() * .6);
      s.style.left = x + 'px'; s.style.top = y + 'px';
      s.animate([{ transform: 'scale(0) rotate(0)', opacity: 1 }, { transform: `translate(${(Math.random() - .5) * 60}px,${-20 - Math.random() * 40}px) scale(1) rotate(120deg)`, opacity: 1, offset: .6 }, { transform: `translate(${(Math.random() - .5) * 80}px,${-40 - Math.random() * 40}px) scale(.4) rotate(200deg)`, opacity: 0 }], { duration: 700 + Math.random() * 300, easing: 'cubic-bezier(.22,1,.36,1)', delay: i * 30 }).onfinish = () => s.remove();
    }
  }

  /* Tüten-Visualisierung (Dock, Mini-Tüte, Mix, Warenkorb) */
  const SLOTS = { 1: [[0, -6, -4]], 2: [[-36, 0, -10], [36, 2, 9]], 3: [[-54, 6, -14], [0, -12, -2], [54, 6, 12]], 4: [[-60, 8, -15], [-20, -12, -5], [22, -10, 6], [60, 8, 14]], 5: [[-64, 10, -16], [-32, -8, -7], [0, -18, 0], [32, -8, 8], [64, 10, 15]] };
  function units(lines, max = 5) { const u = []; lines.forEach((l) => { for (let k = 0; k < l.qty; k++) u.push(l.id + '#' + k); }); const all = u.length; return { keys: u.slice(-max).reverse(), more: Math.max(0, all - max) }; }
  function renderBag(el, lines, o = {}) {
    if (!el) return;
    if (!el._m) { el.innerHTML = ART.bagBack() + '<div class="bv-items"></div>' + ART.bagFront({ big: !!o.big }) + '<span class="bv-more" hidden></span>'; el._m = new Map(); }
    const box = el.querySelector('.bv-items'), more = el.querySelector('.bv-more');
    const { keys, more: m } = units(lines, o.max || 5), n = keys.length, pos = SLOTS[n] || [];
    const seen = new Set();
    keys.forEach((k, i) => {
      seen.add(k); let it = el._m.get(k);
      if (!it) { const p = prod(k.split('#')[0]); if (!p) return; it = document.createElement('div'); it.className = 'bv-it' + (o.anim === false || RM() ? '' : ' enter'); it.innerHTML = ART.product(p, { plain: true }); box.appendChild(it); el._m.set(k, it); setTimeout(() => it.classList.remove('enter'), 600); }
      const [x, y, r] = pos[i]; const center = Math.abs(x) < 25;
      it.style.setProperty('--x', x + '%'); it.style.setProperty('--y', y + '%'); it.style.setProperty('--r', r + 'deg'); it.style.zIndex = center ? 1 : 2;
    });
    el._m.forEach((it, k) => { if (!seen.has(k)) { el._m.delete(k); it.classList.add('leave'); setTimeout(() => it.remove(), 360); } });
    more.hidden = !m; more.textContent = '+' + m;
    el.classList.toggle('bv-empty', !n);
  }

  /* ---------- Toast & ARIA-Live ---------- */
  let tT = 0;
  function toast(msg, ic = 'check') { const t = $('#toast'); t.innerHTML = (ICON[ic] || '') + '<span>' + esc(msg) + '</span>'; t.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('on'), 2800); }
  function announce(msg) { const l = $('#live'); l.textContent = ''; setTimeout(() => (l.textContent = msg), 30); }

  /* ---------- Dialoge ---------- */
  const anyOpen = () => $$('dialog').some((d) => d.open);
  function openDlg(d) {
    if (!d || d.open) return; d.classList.remove('closing'); d.showModal(); document.documentElement.classList.add('lock');
    const b = d.querySelector('.sh-body, .ac-body, .adm-main'); if (b) b.scrollTop = 0;
  }
  function closeDlg(d) {
    if (!d || !d.open || d.classList.contains('closing')) return;
    if (RM()) { d.close(); return; }
    d.classList.add('closing'); setTimeout(() => { d.classList.remove('closing'); d.close(); }, 230);
  }
  function wireDialogs() {
    $$('dialog').forEach((d) => {
      d.addEventListener('cancel', (e) => { e.preventDefault(); closeDlg(d); });
      d.addEventListener('close', () => { if (!anyOpen()) document.documentElement.classList.remove('lock'); const sin = d.querySelector('.sheet-in'); if (sin) sin.style.transform = ''; });
      d.addEventListener('click', (e) => { if (e.target === d && !d.classList.contains('adm')) closeDlg(d); if (e.target.closest('[data-close]')) closeDlg(d); });
      if (d.classList.contains('sheet')) sheetDrag(d);
    });
  }
  /* Kontrollierte Wischgeste zum Schließen (mobil) */
  function sheetDrag(d) {
    const sin = d.querySelector('.sheet-in'); let y0 = 0, dy = 0, t0 = 0, drag = false;
    d.addEventListener('pointerdown', (e) => {
      if (desk() || !e.target.closest('[data-grab]') || e.target.closest('button')) return;
      drag = true; y0 = e.clientY; dy = 0; t0 = performance.now(); sin.style.transition = 'none'; sin.setPointerCapture(e.pointerId);
    });
    d.addEventListener('pointermove', (e) => { if (!drag) return; dy = Math.max(0, e.clientY - y0); sin.style.transform = `translate3d(0,${dy}px,0)`; });
    const end = () => {
      if (!drag) return; drag = false; const v = dy / Math.max(1, performance.now() - t0);
      sin.style.transition = 'transform 280ms cubic-bezier(.22,1,.36,1)';
      if (dy > 120 || v > .7) { sin.style.transform = 'translate3d(0,110%,0)'; setTimeout(() => { sin.style.transition = ''; d.close(); sin.style.transform = ''; }, 260); }
      else { sin.style.transform = ''; setTimeout(() => (sin.style.transition = ''), 300); }
    };
    d.addEventListener('pointerup', end); d.addEventListener('pointercancel', end);
  }
  function confirmDlg({ title, html, actions }) {
    return new Promise((res) => {
      const d = $('#dlgCfm'); $('#cfmTitle').textContent = title; $('#cfmBody').innerHTML = html;
      $('#cfmFoot').innerHTML = actions.map((a) => `<button class="btn ${a.cls || ''} btn-wide" type="button" data-cf="${a.k}">${esc(a.label)}</button>`).join('');
      let done = false;
      const fin = (k) => { if (done) return; done = true; res(k); };
      $('#cfmFoot').onclick = (e) => { const b = e.target.closest('[data-cf]'); if (b) { fin(b.dataset.cf); closeDlg(d); } };
      d.addEventListener('close', () => fin(null), { once: true });
      openDlg(d);
    });
  }

  /* ==========================================================================
     COMPONENTS · Produktkarten, Shop, Neuheiten
     ========================================================================== */
  const metaTxt = (p) => p.country + ' · ' + p.weight;
  function card(p, o = {}) {
    const q = qtyOf(p.id), fav = S.favs.includes(p.id), out = p.stock <= 0;
    return `<article class="pc${q ? ' inbag' : ''}${out ? ' out' : ''}" data-id="${p.id}" style="--bg:${p.color}">
      <div class="pc-tags">${p.isNew ? '<span class="tag tag-new">Neu</span>' : ''}${out ? '<span class="tag tag-out">Ausverkauft</span>' : p.stock < 5 ? '<span class="tag tag-low">Nur noch ' + p.stock + '</span>' : ''}</div>
      <button class="pc-fav" type="button" data-fav="${p.id}" aria-pressed="${fav}" aria-label="${esc(p.name)} als Favorit merken">${ICON.heart}</button>
      <button class="pc-art" type="button" data-open="${p.id}" aria-label="Details zu ${esc(p.name)}">${ART.product(p)}</button>
      <div class="pc-body">
        <span class="pc-meta">${esc(metaTxt(p))}</span>
        <h3 class="pc-name"><button type="button" data-open="${p.id}">${esc(p.name)}</button></h3>
        ${o.desc ? '<p class="pc-desc">' + esc(p.description) + '</p>' : ''}
        <div class="pc-buy">
          <span class="pc-price"><b>${eur(p.priceInCents)}</b><small>${p.depositInCents ? '+ ' + eur(p.depositInCents) + ' Pfand' : esc(CATL[p.category] || '')}</small></span>
          <button class="pc-add" type="button" data-add="${p.id}" aria-label="${esc(p.name)} in die Tüte"${out ? ' disabled' : ''}>${ICON.plus}</button>
          <span class="qty" role="group" aria-label="Menge ${esc(p.name)}"><button type="button" data-dec="${p.id}" aria-label="Eins weniger ${esc(p.name)}">${ICON.minus}</button><output aria-live="off">${q}</output><button type="button" data-inc="${p.id}" aria-label="Eins mehr ${esc(p.name)}"${q >= p.stock ? ' disabled' : ''}>${ICON.plus}</button></span>
        </div>
      </div></article>`;
  }
  function syncCards() {
    $$('.pc').forEach((c) => {
      const id = c.dataset.id, p = prod(id), q = qtyOf(id);
      c.classList.toggle('inbag', q > 0);
      const o = c.querySelector('.qty output'); if (o) o.textContent = q;
      const f = c.querySelector('.pc-fav'); if (f) f.setAttribute('aria-pressed', String(S.favs.includes(id)));
      const inc = c.querySelector('[data-inc]'); if (inc && p) inc.disabled = q >= p.stock;
    });
  }

  /* Shop · Filter */
  const F = { cat: 'all', q: '', max: 500, country: '', sort: 'feat' };
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss');
  const WORDS = { sour: 'sauer sour', spicy: 'scharf spicy hot', sweet: 'suss suess sweet', fruity: 'fruchtig fruit frucht', salty: 'salzig salty', candy: 'sussigkeiten candy gummi fruchtgummi', drinks: 'getranke drink soda limo dose limonade', snacks: 'chips snack knabber' };
  const hay = (p) => norm([p.name, p.country, p.flavor, p.description, p.weight, WORDS[p.category], p.tags.map((t) => WORDS[t] || t).join(' '), p.country === 'Südkorea' ? 'korea' : ''].join(' '));
  function filtered() {
    const terms = norm(F.q).split(/\s+/).filter(Boolean), cat = CATS.find((c) => c.id === F.cat) || CATS[0];
    const list = live().filter((p) => cat.test(p, S) && p.priceInCents <= F.max && (!F.country || p.country === F.country) && terms.every((t) => hay(p).includes(t)));
    const s = { feat: (a, b) => (b.isFeatured - a.isFeatured), new: (a, b) => (b.isNew - a.isNew), asc: (a, b) => a.priceInCents - b.priceInCents, desc: (a, b) => b.priceInCents - a.priceInCents }[F.sort];
    return list.map((p, i) => [p, i]).sort((a, b) => s(a[0], b[0]) || a[1] - b[1]).map((x) => x[0]);
  }
  function renderCats() {
    $('#cats').innerHTML = CATS.map((c) => { const n = live().filter((p) => c.test(p, S)).length; return `<button type="button" class="chip" data-cat="${c.id}" aria-pressed="${F.cat === c.id}">${esc(c.label)}<span class="n">${n}</span></button>`; }).join('');
  }
  function renderGrid() {
    const list = filtered(), g = $('#grid');
    const fActive = F.max < 500 || F.country || F.sort !== 'feat';
    $('#fDot').hidden = !fActive; $('#resetAll').hidden = !(fActive || F.q || F.cat !== 'all');
    $('#count').textContent = list.length === 1 ? '1 Produkt' : list.length + ' Produkte';
    if (!list.length) {
      g.innerHTML = `<div class="empty">${ART.product({ name: 'Leer', weight: '', illustration: { type: 'pouch', c1: '#FFBDD5', c2: '#FFFFFF', gum: 'clouds', g: ['#FFFFFF'], motif: 'star', label: ['NICHTS', 'GEFUNDEN'] } })}<h3>${F.cat === 'favs' && !S.favs.length ? 'Noch keine Favoriten' : 'Nichts gefunden'}</h3><p class="muted">${F.cat === 'favs' && !S.favs.length ? 'Tippe auf das Herz einer Produktkarte, um sie hier zu sammeln.' : 'Probier einen anderen Suchbegriff oder setz die Filter zurück.'}</p><button class="btn btn-sm" type="button" data-reset-all>Filter zurücksetzen</button></div>`;
      return;
    }
    g.innerHTML = list.map((p) => card(p)).join('');
  }
  function renderCountries() {
    const cs = Array.from(new Set(live().map((p) => p.country))).sort((a, b) => a.localeCompare(b, 'de'));
    $('#fCountry').innerHTML = '<option value="">Alle Länder</option>' + cs.map((c) => `<option${F.country === c ? ' selected' : ''}>${esc(c)}</option>`).join('');
  }
  function resetFilters(all) {
    F.max = 500; F.country = ''; F.sort = 'feat'; $('#fPrice').value = 500; $('#fPriceO').textContent = eur(500); $('#fSort').value = 'feat'; $('#fCountry').value = '';
    if (all) { F.q = ''; F.cat = 'all'; $('#q').value = ''; $('#qClr').hidden = true; renderCats(); }
    renderGrid();
  }

  /* Neuheiten-Karussell */
  function renderCar() {
    $('#car').innerHTML = live().filter((p) => p.isNew).map((p) => card(p, { desc: true })).join('') || '<p class="muted">Gerade keine Neuheiten.</p>';
    carProg();
  }
  function carProg() { const c = $('#car'), max = c.scrollWidth - c.clientWidth; const w = Math.max(.15, c.clientWidth / c.scrollWidth); const bar = $('#carProg'); bar.style.width = (w * 100) + '%'; bar.style.transform = `translateX(${max > 0 ? (c.scrollLeft / max) * ((1 - w) / w) * 100 : 0}%)`; }

  /* ==========================================================================
     HERO · Tüte, schwebende Produkte, Parallax, Wischen
     ========================================================================== */
  const HSLOT = [[0, -4, -3, 1.24, 5], [96, 8, 14, .92, 3], [50, -30, 9, .8, 1], [-48, -28, -8, .82, 1], [-96, 10, -15, .9, 3]];
  let hIdx = 0;
  function renderHero() {
    $('#stageBag').insertAdjacentHTML('afterbegin', ART.bagBack({ cls: 'sb-back' }));
    $('#stageBag').insertAdjacentHTML('beforeend', ART.bagFront({ cls: 'sb-front', big: true }));
    $('#hpLayer').innerHTML = HERO.map((id, i) => { const p = prod(id) || base(id); return `<div class="hp" data-hp="${i}" style="--dp:${[18, 10, 6, 6, 10][i]};--fd:${-i * 1.1}s"><div class="hp-par"><div class="hp-fl">${ART.product(p)}</div></div></div>`; }).join('');
    $('#stageSticker').innerHTML = ART.sticker();
    $$('[data-sp]').forEach((s) => (s.innerHTML = ART.SP));
    $('#stageDots').innerHTML = HERO.map(() => '<i></i>').join('');
    heroGo(0, true);
  }
  function heroGo(d, abs) {
    const n = HERO.length; hIdx = abs ? d : (hIdx + d + n) % n;
    $$('.hp').forEach((el, i) => {
      const s = HSLOT[(i - hIdx + n) % n];
      el.style.setProperty('--x', s[0] + '%'); el.style.setProperty('--y', s[1] + '%'); el.style.setProperty('--r', s[2] + 'deg'); el.style.setProperty('--s', s[3]); el.style.setProperty('--z', s[4]);
      el.classList.toggle('front', (i - hIdx + n) % n === 0);
    });
    $$('#stageDots i').forEach((x, i) => x.classList.toggle('on', i === hIdx));
    const p = prod(HERO[hIdx]) || base(HERO[hIdx]);
    $('#stageLabel b').textContent = p.name; $('#stageLabel small').textContent = p.country + ' · ' + eur(p.priceInCents);
    $('#stageLabel').setAttribute('aria-label', p.name + ', ' + eur(p.priceInCents) + ' – Details öffnen');
  }
  function heroInput() {
    const st = $('#stage'); let x0 = null, y0 = 0, moved = false;
    st.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; x0 = e.clientX; y0 = e.clientY; moved = false; });
    st.addEventListener('pointermove', (e) => { if (x0 == null) return; if (Math.abs(e.clientX - x0) > 8) moved = true; });
    st.addEventListener('pointerup', (e) => {
      if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) heroGo(dx < 0 ? 1 : -1);
      else if (!moved) { const hp = e.target.closest('.hp'); if (hp) { const i = +hp.dataset.hp; if (i === hIdx) openProduct(HERO[i]); else heroGo(i, true); } }
    });
    st.addEventListener('pointercancel', () => (x0 = null));
    st.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') heroGo(1); if (e.key === 'ArrowLeft') heroGo(-1); });
    $$('[data-hero]').forEach((b) => b.addEventListener('click', () => heroGo(+b.dataset.hero)));
    $('#stageLabel').addEventListener('click', () => openProduct(HERO[hIdx]));
    // Parallax (nur feiner Zeiger, ein rAF-Loop, stoppt im Ruhezustand)
    let tx = 0, ty = 0, cx = 0, cy = 0, run = false;
    const loop = () => { cx += (tx - cx) * .08; cy += (ty - cy) * .08; st.style.setProperty('--px', cx.toFixed(3)); st.style.setProperty('--py', cy.toFixed(3)); if (Math.abs(tx - cx) + Math.abs(ty - cy) > .002) requestAnimationFrame(loop); else run = false; };
    $('#top').addEventListener('pointermove', (e) => {
      if (!fine() || RM()) return; const r = st.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width / 1.4))); ty = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (r.height / 1.4)));
      if (!run) { run = true; requestAnimationFrame(loop); }
    }, { passive: true });
    $('#top').addEventListener('pointerleave', () => { tx = ty = 0; if (!run) { run = true; requestAnimationFrame(loop); } });
  }

  /* ---------- Intro (≤ 1,2 s, nicht blockierend) ---------- */
  function intro() {
    const el = $('#intro'), root = document.documentElement;
    if (RM()) { el.remove(); root.classList.add('ready'); return; }
    const quick = !!S.seen; S.seen = true; save();
    el.classList.toggle('quick', quick);
    let h = `<div class="intro-logo">${ART.logo()}</div>`;
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + .3, r = 130 + (i % 3) * 30; h += `<span class="intro-star" style="--tx:${(Math.cos(a) * r).toFixed(0)}px;--ty:${(Math.sin(a) * r).toFixed(0)}px">${ART.SP}</span>`; }
    [['peach-rings', -120, -40, -16], ['melon-soda', 0, -86, 0], ['bbq-monster-chips', 120, -40, 15]].forEach(([id, x, y, r], i) => { h += `<div class="intro-pack${i === 1 ? ' intro-can' : ''}" style="--tx:${x}%;--ty:${y}%;--r:${r}deg">${ART.product(base(id), { plain: true })}</div>`; });
    $('#introIn').innerHTML = h;
    const T = quick ? 380 : 820;
    setTimeout(() => { el.classList.add('out'); root.classList.add('ready'); }, T);
    setTimeout(() => el.remove(), T + 400);
  }

  /* ==========================================================================
     PRODUKTDETAIL · Modal / Bottom Sheet, drehbare Dose
     ========================================================================== */
  let PD = { id: null, qty: 1 };
  function related(p) {
    return live().filter((x) => x.id !== p.id && x.stock > 0).map((x) => [x, (x.category === p.category ? 2 : 0) + x.tags.filter((t) => p.tags.includes(t)).length + (x.country === p.country ? 1 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]);
  }
  function openProduct(id) {
    const p = prod(id); if (!p) return;
    PD = { id, qty: 1 };
    $('#pdKick').textContent = (CATL[p.category] || '') + ' · ' + p.country;
    const isCan = p.illustration.type === 'can';
    $('#pdBody').innerHTML = `<div class="pd">
      <div class="pd-stage${isCan ? ' spin' : ''}" style="--bg:${p.color}" ${isCan ? 'tabindex="0" role="slider" aria-label="Dose drehen" aria-valuemin="0" aria-valuemax="360" aria-valuenow="0"' : ''}>${ART.product(p)}${isCan ? '<span class="pd-hint">' + ICON.rotate + 'Zum Drehen wischen</span>' : ''}<button class="pd-fav" type="button" data-fav="${p.id}" aria-pressed="${S.favs.includes(p.id)}" aria-label="${esc(p.name)} als Favorit merken">${ICON.heart}</button></div>
      <div class="pd-info">
        <h2 id="pdTitle">${esc(p.name)}</h2>
        <div class="pd-meta"><span>Herkunft: ${esc(p.country)}</span><span>${esc(p.flavor)}</span><span>Inhalt: ${esc(p.weight)}</span>${p.isNew ? '<span>Neu</span>' : ''}</div>
        <p class="pd-desc">${esc(p.description)}</p>
        <div class="pd-price"><b>${eur(p.priceInCents)}</b>${p.depositInCents ? '<small>zzgl. ' + eur(p.depositInCents) + ' Pfand</small>' : ''}<small>${p.stock <= 0 ? 'Ausverkauft' : p.stock < 5 ? 'Nur noch ' + p.stock + ' verfügbar' : 'Verfügbar zur Abholung'}</small></div>
        <div class="pd-buy">
          <span class="qty" role="group" aria-label="Menge"><button type="button" data-pdq="-1" aria-label="Weniger">${ICON.minus}</button><output id="pdQ">1</output><button type="button" data-pdq="1" aria-label="Mehr">${ICON.plus}</button></span>
          <button class="btn btn-p" type="button" id="pdAdd"${p.stock <= 0 ? ' disabled' : ''}>${ICON.bag}<span id="pdAddT">In die Tüte · ${eur(p.priceInCents)}</span></button>
        </div>
        <span class="demo-tag">${ICON.info}Beispieldaten · Preis und Bestand sind Demo-Werte</span>
        <div class="pd-rel"><h3>Passt dazu</h3><div class="pd-rel-row">${related(p).map((r) => `<button class="rel" type="button" data-rel="${r.id}" style="--bg:${r.color}">${ART.product(r, { plain: true })}${esc(r.name)}<small>${eur(r.priceInCents)}</small></button>`).join('')}</div></div>
      </div></div>`;
    openDlg($('#dlgProd'));
    if (isCan) canSpin($('.pd-stage'));
  }
  function pdQty(d) {
    const p = prod(PD.id); if (!p) return;
    PD.qty = Math.max(1, Math.min(PD.qty + d, Math.max(1, p.stock - qtyOf(p.id)), 20));
    $('#pdQ').textContent = PD.qty; $('#pdAddT').textContent = 'In die Tüte · ' + eur(p.priceInCents * PD.qty);
  }
  function canSpin(stage) {
    const mv = stage.querySelector('.lbl-mv'); if (!mv) return;
    let off = 0, v = 0, drag = false, x0 = 0, lx = 0, lt = 0, raf = 0;
    const W = 60, sc = () => (stage.querySelector('svg').getBoundingClientRect().width || 200) / 140;
    const draw = () => { const t = ((off % W) + W) % W; mv.setAttribute('transform', `translate(${t.toFixed(2)} 0)`); stage.setAttribute('aria-valuenow', String(Math.round(t / W * 360))); };
    const coast = () => { v *= .94; off += v; draw(); if (Math.abs(v) > .05 && !drag) raf = requestAnimationFrame(coast); };
    stage.addEventListener('pointerdown', (e) => { drag = true; x0 = lx = e.clientX; lt = performance.now(); v = 0; cancelAnimationFrame(raf); stage.classList.add('grabbing'); stage.setPointerCapture(e.pointerId); const h = stage.querySelector('.pd-hint'); if (h) h.style.opacity = 0; });
    stage.addEventListener('pointermove', (e) => { if (!drag) return; const dx = (e.clientX - lx) / sc() * .8; off += dx; const now = performance.now(); v = dx / Math.max(1, now - lt) * 16; lx = e.clientX; lt = now; draw(); });
    const up = () => { if (!drag) return; drag = false; stage.classList.remove('grabbing'); if (!RM()) raf = requestAnimationFrame(coast); };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); off += e.key === 'ArrowRight' ? 6 : -6; draw(); } });
    // kurze Vorschau-Drehung als Hinweis
    if (!RM()) { const t0 = performance.now(); const intro = (now) => { const k = Math.min(1, (now - t0) / 1300); const e = 1 - Math.pow(1 - k, 3); off = e * 60; draw(); if (k < 1 && !drag) requestAnimationFrame(intro); }; setTimeout(() => requestAnimationFrame(intro), 380); }
  }

  /* ==========================================================================
     WARENKORB & CLICK & COLLECT
     ========================================================================== */
  const CO = { step: 1, day: 0, time: null, name: '', order: null, busy: false };
  function openCart(step, orderId) {
    CO.step = step || 1; if (orderId) CO.order = orderId;
    if (CO.step === 1) { CO.time = null; }
    renderCart(); openDlg($('#dlgCart'));
  }
  function lineHTML(l, o = {}) {
    const p = prod(l.id) || { name: l.name, illustration: { type: 'pouch', c1: '#ccc', c2: '#eee', gum: 'cubes', g: ['#ddd'], motif: 'star', label: ['', ''] }, color: '#eee', priceInCents: l.price || 0, depositInCents: l.dep || 0, weight: '' };
    return `<div class="li${o.reward ? ' reward-li' : ''}"><span class="li-art" style="background:${p.color}">${ART.product(p, { plain: true })}</span>
      <span class="li-t"><b>${esc(p.name)}</b><small>${o.reward ? 'Gratis-Prämie · 0,00 €' : eur(p.priceInCents) + (p.depositInCents ? ' + ' + eur(p.depositInCents) + ' Pfand' : '') + ' · ' + esc(p.weight)}</small></span>
      <span class="li-act">${o.reward ? `<button class="mini-b" type="button" data-rw-del aria-label="Prämie aus der Tüte nehmen">${ICON.trash}</button>` : `<span class="qty" role="group" aria-label="Menge ${esc(p.name)}"><button type="button" data-cdec="${l.id}" aria-label="Eins weniger ${esc(p.name)}">${l.qty > 1 ? ICON.minus : ICON.trash}</button><output>${l.qty}</output><button type="button" data-cinc="${l.id}" aria-label="Eins mehr ${esc(p.name)}"${l.qty >= p.stock ? ' disabled' : ''}>${ICON.plus}</button></span>`}</span></div>`;
  }
  function totHTML(t, rw) {
    return `<div class="tot"><div><span>Zwischensumme (Warenwert)</span><span>${eur(t.sub)}</span></div>
      <div class="${t.discount ? 'neg' : ''}"><span>Abholrabatt 10 %</span><span>${t.discount ? '− ' + eur(t.discount) : '–'}</span></div>
      <div><span>Pfand</span><span>${eur(t.dep)}</span></div>${rw ? '<div class="neg"><span>Gratis-Prämie</span><span>0,00 €</span></div>' : ''}
      <div class="grand"><span>Gesamt</span><span>${eur(t.total)}</span></div><small>Bezahlung bei Abholung im Laden. Pfand wird nicht rabattiert.</small></div>`;
  }
  function progHTML(t, id) {
    const [a, b] = progMsg(t);
    return `<div class="prog${t.eligible ? ' ok' : ''}" ${id ? 'id="' + id + '"' : ''}><p>${esc(a)}<small>${esc(b)}</small></p><div class="prog-bar" role="progressbar" aria-label="Fortschritt bis zum Abholrabatt" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(t.progress * 100)}"><i style="width:${(t.progress * 100).toFixed(1)}%"></i></div></div>`;
  }
  function renderCart() {
    if (!$('#dlgCart')) return;
    $$('#steps li').forEach((li, i) => { li.classList.toggle('on', i < CO.step); li.setAttribute('aria-current', i === CO.step - 1 ? 'step' : 'false'); });
    $('#cartTitle').textContent = ['Deine Tüte', 'Abholung wählen', 'Bestellübersicht', 'Abholkarte'][CO.step - 1];
    const body = $('#cartBody'), foot = $('#cartFoot'), L = cartLines(), t = totals(), rw = S.reward ? prod(S.reward) : null;
    if (CO.step === 1) {
      if (!L.length && !rw) {
        const last = S.orders.find((o) => o.status === 'done');
        body.innerHTML = `<div class="cart-empty"><div class="bv" id="emptyBag"></div><h3>Deine Tüte ist noch leer.</h3><p class="muted">Stöbere durch Candy, Drinks und Snacks aus aller Welt.</p>${last ? `<button class="btn btn-sm" type="button" data-reorder="${last.id}">${ICON.refresh}Letzte Bestellung (${esc(last.id)}) erneut</button>` : ''}</div>`;
        renderBag($('#emptyBag'), []);
        foot.innerHTML = '<button class="btn btn-p btn-wide" type="button" data-goshop>Zum Shop</button>';
        return;
      }
      body.innerHTML = `<div class="cart-top"><div class="bv" id="cartBag"></div>${progHTML(t, 'cartProg')}</div>
        <div class="lines">${L.map((l) => lineHTML(l)).join('')}${rw ? lineHTML({ id: rw.id, qty: 1 }, { reward: true }) : ''}</div>
        <div class="cart-tools"><span class="muted" style="font-size:.86rem">${t.items} Artikel</span><button class="link" type="button" data-clear>Tüte leeren</button></div>
        ${rewardHint()}${totHTML(t, rw)}`;
      renderBag($('#cartBag'), L, { anim: false });
      foot.innerHTML = `<button class="btn btn-p btn-wide" type="button" data-step="2">Weiter zur Abholung · ${eur(t.total)}</button>`;
    } else if (CO.step === 2) {
      const D = [dayInfo(0), dayInfo(1)];
      if (!D[CO.day].slots.length) CO.day = 1;
      if (CO.time && !D[CO.day].slots.includes(CO.time)) CO.time = null;
      const u = user(); if (!CO.name && u) CO.name = u.name;
      body.innerHTML = `<div class="co-sec"><h3>Abholort</h3><div class="store-card"><i>${ICON.store}</i><div><b>Vape am Dom</b><small>Marktstraße 5 · 99084 Erfurt</small></div></div></div>
        <div class="co-sec"><h3>Tag</h3><div class="days" role="radiogroup" aria-label="Abholtag">${D.map((d, i) => `<button type="button" class="day" role="radio" data-day="${i}" aria-checked="${CO.day === i}"${d.slots.length ? '' : ' disabled'}>${d.name}<small>${esc(d.label)}${d.slots.length ? '' : ' · ausgebucht'}</small></button>`).join('')}</div></div>
        <div class="co-sec"><h3>Uhrzeit <span style="text-transform:none;letter-spacing:0;font-weight:600">· Beispiel-Zeitfenster (Europe/Berlin)</span></h3>
          ${D[CO.day].slots.length ? `<div class="slots" role="radiogroup" aria-label="Abholzeit">${D[CO.day].slots.map((s) => `<button type="button" class="slot" role="radio" data-slot="${s}" aria-checked="${CO.time === s}">${s}</button>`).join('')}</div>` : '<p class="no-slots">Heute sind keine Zeitfenster mehr frei.</p>'}
          <small class="muted">Mindestens 20 Minuten Vorbereitungszeit · nur zukünftige Zeitfenster.</small></div>
        <div class="co-sec"><h3>Name für die Abholung</h3><div class="field"><label class="sr" for="coName">Name</label><input class="inp" id="coName" autocomplete="name" maxlength="60" placeholder="Vorname reicht" value="${esc(CO.name)}"></div>${u ? '' : `<small class="muted">Tipp: <button class="link" type="button" data-auth="login" style="min-height:0">Melde dich an</button>, damit die Bestellung in deinem Club-Konto erscheint.</small>`}</div>`;
      foot.innerHTML = `<div style="display:grid;grid-template-columns:auto 1fr;gap:10px"><button class="btn btn-g" type="button" data-step="1" aria-label="Zurück">${ICON.arrowL}</button><button class="btn btn-p" type="button" data-step="3" id="toSum"${CO.time && CO.name.trim() ? '' : ' disabled'}>Weiter zur Übersicht</button></div>`;
    } else if (CO.step === 3) {
      const D = dayInfo(CO.day);
      body.innerHTML = `<div class="co-sec"><h3>Deine Produkte</h3><div class="sum-items">${L.map((l) => { const p = prod(l.id); return `<div><span>${l.qty}× ${esc(p.name)}</span><span>${eur(p.priceInCents * l.qty)}</span></div>`; }).join('')}${rw ? `<div><span>1× ${esc(rw.name)} (Prämie)</span><span>0,00 €</span></div>` : ''}</div></div>
        ${totHTML(t, rw)}
        <div class="co-sec" style="margin-top:1.2rem"><h3>Abholung</h3>
          <div class="sum-row"><span>Zeit</span><b>${D.name}, ${esc(D.label)} · ${esc(CO.time)} Uhr</b></div>
          <div class="sum-row"><span>Ort</span><b>Vape am Dom, Marktstraße 5</b></div>
          <div class="sum-row"><span>Name</span><b>${esc(CO.name)}</b></div>
          <div class="sum-row"><span>Bezahlung</span><b>Bei Abholung im Laden</b></div></div>
        <p class="err" id="coErr" role="alert"></p>
        <span class="demo-tag">${ICON.info}Demo – es wird nichts gesendet oder bezahlt</span>`;
      foot.innerHTML = `<div style="display:grid;grid-template-columns:auto 1fr;gap:10px"><button class="btn btn-g" type="button" data-step="2" aria-label="Zurück">${ICON.arrowL}</button><button class="btn btn-p" type="button" id="reserve">Demo-Abholung reservieren</button></div>`;
    } else {
      const o = order(CO.order);
      body.innerHTML = o ? ticketHTML(o) : '<p class="muted">Bestellung nicht gefunden.</p>';
      foot.innerHTML = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><button class="btn" type="button" data-close>Weiter einkaufen</button><button class="btn btn-k" type="button" data-acct="orders">Im Konto</button></div>`;
    }
    icons(body);
  }
  function rewardHint() {
    const st = rewardState();
    if (st.s === 'ready') return `<div class="prog ok" style="margin-top:10px"><p>Dein Gratis-Snack ist bereit!<small>Wähle ihn in der Stempelkarte – er kommt kostenlos in diese Bestellung.</small></p><button class="btn btn-sm btn-y" type="button" data-goclub>Prämie wählen</button></div>`;
    return '';
  }
  function ticketHTML(o) {
    const idx = FLOW.indexOf(o.status), canc = o.status === 'cancelled';
    const hist = (s) => { const h = o.history.find((x) => x.s === s); return h ? new Date(h.t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) : ''; };
    return `<div class="ticket" data-ticket="${o.id}">
      <div class="ticket-top"><span class="stars">${ART.SP}</span><span class="k">Dein Abholcode</span><span class="ticket-code">${esc(o.code)}</span><span style="font-weight:700">Bestellung ${esc(o.id)} · <span class="status-pill s-${o.status}" style="vertical-align:1px">${STATUS[o.status]}</span></span></div>
      <div class="ticket-body"><div class="ticket-dl">
        <div><span>Abholung</span><b>${esc(o.pickup.label)} Uhr</b></div>
        <div><span>Betrag (vor Ort zahlen)</span><b>${eur(o.totals.total)}</b></div>
        <div><span>Abholort</span><b>Vape am Dom<br>Marktstraße 5, 99084 Erfurt</b></div>
        <div><span>Name</span><b>${esc(o.name)}</b></div></div>
        <div class="qr">${QR.svg('DOM DROPS DEMO ' + o.id + ' ' + o.code, 'QR-Code mit Demo-Bestell-ID ' + o.id)}<small>Demo-QR · ${esc(o.id)}</small></div></div>
      <div class="ticket-cut" aria-hidden="true"></div>
      <ol class="track${canc ? ' cancel' : ''}" style="margin-top:16px">${FLOW.map((s, i) => `<li class="${!canc && i < idx ? 'done' : ''}${!canc && i === idx ? ' cur' : ''}">${STATUS[s]}<small>${hist(s) ? hist(s) + ' Uhr' : ''}</small></li>`).join('')}${canc ? '<li class="cur">Storniert</li>' : ''}</ol>
      <div class="ticket-act"><a class="btn btn-sm" href="${ROUTE}" target="_blank" rel="noopener noreferrer">${ICON.route}Route öffnen</a>${o.status === 'received' ? `<button class="btn btn-sm btn-g" type="button" data-ocancel="${o.id}">Reservierung stornieren</button>` : ''}</div>
      ${o.reward ? `<p style="padding:0 18px 16px;font-size:.86rem" class="muted">Inklusive Gratis-Prämie: <b>${esc(o.reward.name)}</b>${o.rewardUsed ? ' · eingelöst' : ' · wird bei Abholung eingelöst'}</p>` : ''}
    </div>`;
  }
  function doReserve(btn) {
    if (CO.busy) return; CO.busy = true; btn.classList.add('busy'); btn.disabled = true;
    const D = dayInfo(CO.day);
    setTimeout(() => {
      const r = placeOrder({ date: D.date, time: CO.time, label: D.name + ', ' + D.label + ' · ' + CO.time }, CO.name.trim());
      CO.busy = false; btn.classList.remove('busy'); btn.disabled = false;
      if (!r.ok) { $('#coErr').textContent = r.msg; return; }
      CO.order = r.order.id; CO.step = 4; renderCart();
      celebrate('order', btn, null);
    }, 450);
  }

  /* Header, Dock, Mini-Tüte */
  function renderChrome() {
    const t = totals(), L = cartLines(), n = t.items + (S.reward ? 1 : 0), [msg] = progMsg(t);
    $('#bagN').textContent = n; $('#bagN').hidden = !n; $('#btnBag').setAttribute('aria-label', 'Einkaufstüte öffnen, ' + n + ' Artikel');
    $('#bnN').textContent = n; $('#bnN').hidden = !n;
    $('#favN').textContent = S.favs.length; $('#favN').hidden = !S.favs.length;
    const dock = $('#dock'), mbar = $('#mbar');
    dock.classList.toggle('on', n > 0); mbar.classList.toggle('on', n > 0); mbar.setAttribute('aria-hidden', String(!n)); $('#mbarGo').tabIndex = n ? 0 : -1; dock.tabIndex = n ? 0 : -1;
    $('#dockTot').textContent = n + (n === 1 ? ' Artikel · ' : ' Artikel · ') + eur(t.total); $('#dockMsg').textContent = msg;
    const bar = $('#dockBar'); bar.style.width = (t.progress * 100) + '%'; bar.classList.toggle('ok', t.eligible);
    renderBag($('#dockBag'), L);
    $('#mbarTot').textContent = n + ' Artikel · ' + eur(t.total); $('#mbarMsg').textContent = msg;
    const mp = $('#mbarProg'); mp.style.width = (t.progress * 100) + '%'; mp.classList.toggle('ok', t.eligible);
    const u = units(L, 5);
    const th = $('#mbarThumbs'); th.innerHTML = u.keys.slice(0, 4).map((k) => `<span class="mt">${ART.product(prod(k.split('#')[0]), { plain: true })}</span>`).join('') + (t.items > 4 ? `<span class="more">+${t.items - 4}</span>` : '');
    if (lastElig === false && t.eligible) { toast('Abholrabatt aktiv – du sparst ' + eur(t.discount) + '!', 'sparkle'); sparks(wide() ? dock : mbar, 8); }
    lastElig = t.eligible;
    if ($('#dlgCart').open && CO.step === 1) {
      const before = $('#cartProg'); renderCart(); const after = $('#cartProg');
      if (after && t.eligible && before && !before.classList.contains('ok')) sparks(after, 9);
    }
    $('#acctDot').hidden = !user();
    $('#btnAcct').setAttribute('aria-label', user() ? 'Kundenkonto von ' + user().name : 'Anmelden oder registrieren');
  }

  /* Favoriten */
  function renderFav() {
    const list = S.favs.map(prod).filter(Boolean);
    $('#favBody').innerHTML = list.length ? `<div class="lines">${list.map((p) => `<div class="li"><span class="li-art" style="background:${p.color}">${ART.product(p, { plain: true })}</span><span class="li-t"><b>${esc(p.name)}</b><small>${eur(p.priceInCents)} · ${esc(p.country)}</small></span><span class="li-act"><button class="mini-b" type="button" data-fav="${p.id}" aria-label="${esc(p.name)} aus Favoriten entfernen">${ICON.trash}</button><button class="mini-b" type="button" data-add="${p.id}" aria-label="${esc(p.name)} in die Tüte" style="background:var(--ink);color:var(--cream)"${p.stock > 0 && p.active ? '' : ' disabled'}>${ICON.plus}</button></span></div>`).join('')}</div>`
      : `<div class="cart-empty">${ICON.heart.replace('<svg', '<svg style="width:64px;height:64px;color:var(--cherry)"')}<h3>Noch keine Favoriten</h3><p class="muted">Tippe auf das Herz einer Produktkarte – hier sammeln sich deine Lieblinge.</p></div>`;
    $('#favFoot').innerHTML = list.length ? '<button class="btn btn-p btn-wide" type="button" id="favAll">Alle in die Tüte</button>' : '<button class="btn btn-wide" type="button" data-goshop>Zum Shop</button>';
  }

  /* Suche */
  function renderSearch() {
    const q = $('#sq').value, terms = norm(q).split(/\s+/).filter(Boolean), r = $('#sres');
    if (!terms.length) { r.innerHTML = `<p class="muted" style="font-weight:600">Beliebt:</p><div class="srch-pop">${['Melone', 'Sauer', 'Scharf', 'Japan', 'Korea', 'Chips', 'Soda', 'Pfirsich'].map((w) => `<button class="chip" type="button" data-sq="${w}">${w}</button>`).join('')}</div>`; return; }
    const res = live().filter((p) => terms.every((t) => hay(p).includes(t))).slice(0, 8);
    r.innerHTML = res.length ? res.map((p) => `<button class="li" type="button" data-sopen="${p.id}"><span class="li-art" style="background:${p.color}">${ART.product(p, { plain: true })}</span><span class="li-t"><b>${esc(p.name)}</b><small>${esc(p.country)} · ${esc(p.flavor)}</small></span><b class="price">${eur(p.priceInCents)}</b></button>`).join('') + `<button class="btn btn-sm btn-g" type="button" data-sall style="justify-self:start;margin-top:6px">Alle Treffer im Shop zeigen</button>`
      : `<div class="empty-s">Keine Treffer für „${esc(q)}“.<button class="btn btn-sm" type="button" data-sq="">Suche leeren</button></div>`;
  }

  /* ==========================================================================
     MIX-BUILDER
     ========================================================================== */
  const MX = { flavor: 'sweet', budget: 1500, lines: [], made: false, src: '' };
  function buildMix(flavor, budget) {
    const pool = live().filter((p) => p.stock > 0 && (flavor === 'surprise' || p.tags.includes(flavor)));
    const L = [], tot = () => price(L).total, items = () => L.reduce((a, l) => a + l.qty, 0);
    const tryAdd = (p) => {
      if (items() >= 10) return false;
      const ex = L.find((l) => l.id === p.id);
      if (ex) { if (ex.qty >= Math.min(2, p.stock)) return false; ex.qty++; if (tot() > budget) { ex.qty--; return false; } return true; }
      L.push({ id: p.id, qty: 1 }); if (tot() > budget) { L.pop(); return false; } return true;
    };
    shuffle(pool).forEach((p) => { if (L.length < 6) tryAdd(p); });
    if (flavor === 'spicy' && !L.some((l) => prod(l.id).category === 'drinks')) { const dr = shuffle(live().filter((p) => p.category === 'drinks' && p.stock > 0)); for (const d of dr) if (tryAdd(d)) break; }
    for (let g = 0; g < 12; g++) if (!shuffle(pool).some((p) => tryAdd(p))) break;
    return L;
  }
  const mixTotal = () => price(MX.lines);
  function renderMixCtl() {
    $('#mxFlavor').innerHTML = FLAVORS.map((f) => `<button type="button" class="opt" role="radio" data-fl="${f.id}" aria-checked="${MX.flavor === f.id}">${esc(f.label)}</button>`).join('');
    $$('#mxBudget [data-b]').forEach((b) => b.setAttribute('aria-checked', String(+b.dataset.b === MX.budget && !$('#mxCustom').value)));
  }
  function renderMix() {
    const r = $('#mxRes');
    if (!MX.made) { r.innerHTML = `<div class="mx-empty">${ICON.sparkle.replace('<svg', '<svg style="width:34px;height:34px;color:var(--purple)"')}<b>Bereit für deinen Mix?</b><span>Wähle Geschmack und Budget – dann auf „Mix erstellen“.</span></div>`; return; }
    const t = mixTotal(), fl = (FLAVORS.find((f) => f.id === MX.flavor) || {}).label || 'Mix';
    if (!MX.lines.length) { r.innerHTML = `<div class="mx-empty"><b>Kein Mix möglich</b><span>Für dieses Budget passt gerade nichts. Probier ein höheres Budget.</span></div>`; return; }
    if (!r.querySelector('#mxBag')) r.innerHTML = '<div class="mx-viz"><div class="bv" id="mxBag"></div><div class="mx-sum" id="mxSum"></div></div><div class="mx-list" id="mxList"></div><div class="mx-actions" id="mxAct"></div>';
    renderBag($('#mxBag'), MX.lines);
    $('#mxSum').innerHTML = `<span class="lbl-s">${esc(MX.src || fl)} · Budget ${eur(MX.budget)}</span><span class="big">${eur(t.total)}</span>
      <div class="budget-bar" role="progressbar" aria-label="Budget ausgeschöpft" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(t.total / MX.budget * 100)}"><i style="width:${Math.min(100, t.total / MX.budget * 100).toFixed(1)}%"></i></div>
      <div class="calc" style="font-size:.86rem"><div><span>Warenwert</span><span>${eur(t.sub)}</span></div><div class="${t.discount ? 'neg' : ''}"><span>Abholrabatt</span><span>${t.discount ? '− ' + eur(t.discount) : '–'}</span></div><div><span>Pfand</span><span>${eur(t.dep)}</span></div></div>`;
    $('#mxList').innerHTML = MX.lines.map((l, i) => { const p = prod(l.id); return `<div class="li"><span class="li-art" style="background:${p.color}">${ART.product(p, { plain: true })}</span><span class="li-t"><b>${esc(p.name)}</b><small>${l.qty}× ${eur(p.priceInCents)}${p.depositInCents ? ' + Pfand' : ''}</small></span><span class="li-act"><button class="mini-b" type="button" data-mxs="${i}" aria-label="${esc(p.name)} austauschen">${ICON.swap}</button><span class="qty" role="group" aria-label="Menge ${esc(p.name)}"><button type="button" data-mxd="${i}" aria-label="Eins weniger ${esc(p.name)}">${l.qty > 1 ? ICON.minus : ICON.trash}</button><output>${l.qty}</output><button type="button" data-mxi="${i}" aria-label="Eins mehr ${esc(p.name)}">${ICON.plus}</button></span></span></div>`; }).join('');
    $('#mxAct').innerHTML = `<button class="btn btn-p" type="button" id="mxTake">${ICON.bag}Mix in die Tüte</button><button class="btn btn-sm" type="button" id="mxAgain">${ICON.refresh}Neu mischen</button><button class="btn btn-sm btn-g" type="button" id="mxSave">${ICON.save}Speichern</button>`;
  }
  function mixEdit(kind, i) {
    const l = MX.lines[i]; if (!l) return; const p = prod(l.id);
    if (kind === 'd') { l.qty--; if (l.qty <= 0) MX.lines.splice(i, 1); }
    if (kind === 'i') { if (l.qty + 1 > p.stock) return toast('Nicht mehr auf Lager.'); l.qty++; if (mixTotal().total > MX.budget) { l.qty--; return toast('Das passt nicht mehr ins Budget von ' + eur(MX.budget) + '.', 'info'); } }
    if (kind === 's') {
      const pool = shuffle(live().filter((x) => x.stock > 0 && !MX.lines.some((m) => m.id === x.id) && (MX.flavor === 'surprise' || x.tags.includes(MX.flavor) || x.category === p.category)));
      const keep = l.id; let ok = false;
      for (const c of pool) { l.id = c.id; l.qty = 1; if (mixTotal().total <= MX.budget) { ok = true; break; } }
      if (!ok) { l.id = keep; return toast('Kein passender Tausch im Budget gefunden.', 'info'); }
      announce(p.name + ' getauscht gegen ' + prod(l.id).name + '.');
    }
    renderMix();
  }
  async function takeLines(lines, label) {
    const t = price(lines), n = t.items, cartN = totals().items;
    const html = `<p>${esc(label)}: <b>${n} Produkte</b> für <b>${eur(t.total)}</b> (inkl. Pfand${t.discount ? ', abzgl. Abholrabatt' : ''}).</p>${cartN ? `<p class="muted">In deiner Tüte liegen schon ${cartN} Artikel. Möchtest du den Mix ergänzen oder die Tüte ersetzen?</p>` : '<p class="muted">Deine Tüte wird erst nach deiner Bestätigung verändert.</p>'}`;
    const k = await confirmDlg({ title: 'Mix übernehmen?', html, actions: cartN ? [{ k: 'add', label: 'Zur Tüte hinzufügen', cls: 'btn-p' }, { k: 'replace', label: 'Tüte ersetzen' }, { k: 'no', label: 'Abbrechen', cls: 'btn-g' }] : [{ k: 'add', label: 'In die Tüte legen', cls: 'btn-p' }, { k: 'no', label: 'Abbrechen', cls: 'btn-g' }] });
    if (k !== 'add' && k !== 'replace') return;
    const r = addMany(lines, k);
    toast(r.added + ' Artikel in der Tüte' + (r.skipped ? ' · ' + r.skipped + ' nicht verfügbar' : '') + '.');
  }
  function renderSaved() {
    $('#mxSavedCard').hidden = !S.mixes.length;
    $('#mxSaved').innerHTML = S.mixes.map((m) => `<li><span>${esc(m.name)} · ${eur(price(m.lines).total)}</span><button class="btn btn-sm" type="button" data-mxload="${m.id}">Laden</button><button class="mini-b" type="button" data-mxdel="${m.id}" aria-label="Mix löschen">${ICON.trash}</button></li>`).join('');
  }
  function renderDomMix() {
    const L = DOM_MIX.map((id) => ({ id, qty: 1 })).filter((l) => prod(l.id)), t = price(L);
    $('#domRow').innerHTML = L.map((l) => `<span class="dm">${ART.product(prod(l.id), { plain: true })}</span>`).join('');
    $('#domCalc').innerHTML = `<div><span>${L.map((l) => prod(l.id).name).join(', ')}</span></div><div><span>Warenwert</span><span>${eur(t.sub)}</span></div><div class="neg"><span>Abholrabatt</span><span>${t.discount ? '− ' + eur(t.discount) : '–'}</span></div><div><span>Pfand</span><span>${eur(t.dep)}</span></div><div class="tot"><span>Gesamt</span><span>${eur(t.total)}</span></div>`;
    $('#domCalc div:first-child').style.cssText = 'font-size:.82rem;color:var(--muted)';
  }

  /* ==========================================================================
     CLUB · Stempelkarte, Prämie, Erneut bestellen
     ========================================================================== */
  const ROTS = [-12, 8, -5, 14, -9, 6];
  function cardHTML(mini) {
    const u = user(), st = S.club.stamps, pa = S.club.pendingAnim;
    const slots = Array.from({ length: STAMPS }, (_, i) => { const on = i < st && !(pa && i === st - 1); const gift = i === STAMPS - 1 && !on; return `<span class="st${on ? ' on' : ''}${gift ? ' gift' : ''}" style="--rot:${ROTS[i]}deg" data-st="${i}"><span>${gift ? ICON.gift : i + 1}</span>${ART.stampMark('#FFDC45')}</span>`; }).join('');
    if (mini) return `<div class="stamps" aria-label="${st} von 6 Stempeln">${slots}</div>`;
    return `<div class="c-top"><span class="c-logo">${ART.logo({ bg: '#FFDC45', fg: '#220E18' })}</span><span class="c-chip">DOM DROPS CLUB<br>Mitgliedskarte</span></div>
      <div class="stamps" role="img" aria-label="Stempelkarte: ${st} von 6 Stempeln">${slots}</div>
      <div class="c-bot"><div><span style="opacity:.75">${u ? esc(u.name) : 'Gastkarte · Demo'}</span><b>Nr. ${esc(S.club.no)}</b></div><span class="c-prog">${st}/6</span></div>`;
  }
  function renderClub() {
    $('#card3d').innerHTML = cardHTML();
    const st = rewardState(), rw = $('#reward');
    rw.hidden = st.s === 'locked';
    if (st.s === 'ready' || st.s === 'incart') {
      const sel = S.reward;
      rw.innerHTML = `<h3>Dein Gratis-Snack ist bereit!</h3><p>Wähle einen Snack bis 3 € – er kommt kostenlos in deine nächste Abholung und wird erst bei der Abholung eingelöst.</p>
        <div class="rw-opts" role="radiogroup" aria-label="Prämie wählen">${REWARDS.map((id) => { const p = prod(id); if (!p) return ''; return `<button type="button" class="rw" role="radio" data-rw="${id}" aria-checked="${sel === id}">${ART.product(p, { plain: true })}${esc(p.name)}</button>`; }).join('')}</div>
        ${sel ? `<p style="font-weight:700">${ICON.check.replace('<svg', '<svg style="width:18px;height:18px;display:inline;vertical-align:-3px"')} ${esc(prod(sel).name)} liegt gratis in deiner Tüte.</p><button class="btn btn-k" type="button" data-opencart>Zur Tüte</button>` : '<span class="muted" style="font-size:.86rem">Die Prämie zählt nicht zum Abholrabatt.</span>'}`;
    } else if (st.s === 'reserved') {
      rw.innerHTML = `<h3>Prämie reserviert</h3><p><b>${esc(st.order.reward.name)}</b> ist Teil von ${esc(st.order.id)} und wird bei der Abholung eingelöst. Danach startet deine Karte neu.</p>`;
    }
    $('#clubJoin').textContent = user() ? 'Mein Club-Konto' : 'Club-Konto anlegen';
    const done = S.orders.filter((o) => o.status === 'done').slice(0, 4);
    $('#again').hidden = !done.length;
    $('#againList').innerHTML = done.map((o) => `<div class="again-it"><span class="th">${o.lines.slice(0, 3).map((l) => { const p = prod(l.id) || base(l.id); return p ? `<span>${ART.product(p, { plain: true })}</span>` : ''; }).join('')}</span><span class="tx"><b>${esc(o.id)} · ${eur(o.totals.total)}</b><small>${o.lines.map((l) => l.qty + '× ' + l.name).join(', ')}</small></span><button class="btn btn-sm" type="button" data-reorder="${o.id}">Erneut bestellen</button></div>`).join('');
    if (S.club.pendingAnim) stampWhenVisible();
  }
  let stampIO = null;
  function stampWhenVisible() {
    if (stampIO) return;
    stampIO = new IntersectionObserver((en) => { if (en.some((e) => e.isIntersecting)) { stampIO.disconnect(); stampIO = null; setTimeout(stampAnim, 350); } }, { threshold: .6 });
    stampIO.observe($('#card3d'));
  }
  function stampAnim() {
    if (!S.club.pendingAnim) return;
    const i = S.club.stamps - 1, slot = $(`#card3d [data-st="${i}"]`);
    S.club.pendingAnim = 0; save();
    if (!slot) return;
    const done = () => { slot.classList.add('on', 'press'); slot.classList.remove('gift'); announce('Neuer Stempel! ' + S.club.stamps + ' von 6.'); if (S.club.stamps >= STAMPS) setTimeout(() => { emit('club'); toast('Dein Gratis-Snack ist bereit!', 'gift'); }, 700); };
    if (RM()) { done(); return; }
    const r = slot.getBoundingClientRect(), ru = document.createElement('div'); ru.className = 'rubber';
    ru.innerHTML = '<svg viewBox="0 0 92 110" aria-hidden="true"><rect x="34" y="0" width="24" height="44" rx="10" fill="#6236E8" stroke="#220E18" stroke-width="3"/><rect x="14" y="40" width="64" height="22" rx="8" fill="#FFDC45" stroke="#220E18" stroke-width="3"/><rect x="10" y="60" width="72" height="18" rx="5" fill="#220E18"/><path d="M14 78h64v10H14z" fill="#D91E3A"/></svg>';
    document.body.appendChild(ru);
    const x = r.left + r.width / 2 - 46, y = r.top + r.height / 2 - 96;
    ru.animate([{ transform: `translate(${x + 40}px,${y - 160}px) rotate(18deg)`, opacity: 0 }, { transform: `translate(${x}px,${y - 30}px) rotate(-6deg)`, opacity: 1, offset: .55 }, { transform: `translate(${x}px,${y}px) rotate(0) scale(1,.92)`, offset: .75 }, { transform: `translate(${x}px,${y - 50}px) rotate(-4deg)`, opacity: 1, offset: .88 }, { transform: `translate(${x + 30}px,${y - 140}px) rotate(12deg)`, opacity: 0 }], { duration: 1150, easing: 'cubic-bezier(.22,1,.36,1)' }).onfinish = () => ru.remove();
    setTimeout(() => { done(); $('#card3d').animate([{ transform: 'rotateX(0) translateY(0)' }, { transform: 'rotateX(6deg) translateY(4px)' }, { transform: 'rotateX(0) translateY(0)' }], { duration: 280, easing: 'cubic-bezier(.22,1,.36,1)' }); }, 860);
  }
  function tilt() {
    const c = $('#card3d'); if (!c) return;
    const move = (e) => { if (RM()) return; const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; c.classList.add('tilting'); c.style.setProperty('--ry', ((x - .5) * 14).toFixed(2) + 'deg'); c.style.setProperty('--rx', ((.5 - y) * 12).toFixed(2) + 'deg'); c.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--gy', (y * 100).toFixed(1) + '%'); };
    const reset = () => { c.classList.remove('tilting'); c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); };
    c.addEventListener('pointermove', move); c.addEventListener('pointerleave', reset); c.addEventListener('pointerup', reset); c.addEventListener('pointercancel', reset);
  }

  /* ---------- Abstimmung ---------- */
  function renderVote() {
    const my = S.votes[POLL.id], tot = POLL.options.reduce((a, o) => a + o.base + (my === o.id ? 1 : 0), 0);
    const g = $('#vote'); g.classList.toggle('voted', !!my);
    g.innerHTML = POLL.options.map((o) => { const v = o.base + (my === o.id ? 1 : 0), pct = Math.round(v / tot * 100); return `<button type="button" class="vo${my === o.id ? ' mine' : ''}" data-vote="${o.id}" ${my ? 'aria-disabled="true"' : ''} aria-label="${esc(o.name)}${my ? ': ' + pct + ' Prozent' : ' – abstimmen'}"><span class="art">${ART.product(o.art, { plain: true })}</span><span><b>${esc(o.name)}${my === o.id ? '<span class="you">Deine Stimme</span>' : ''}</b><small>${esc(o.sub)}</small></span><span class="pc-pct">${my ? pct + ' %' : ICON.arrow.replace('<svg', '<svg style="width:22px;height:22px"')}</span><span class="bar" style="transform:scaleX(${my ? (v / tot).toFixed(3) : 0})"></span></button>`; }).join('');
    $('#voteTotal').textContent = my ? tot.toLocaleString('de-DE') + ' Stimmen (Demo) · Danke fürs Abstimmen!' : 'Tippe auf deinen Favoriten.';
  }
  function vote(id) {
    if (S.votes[POLL.id]) return; S.votes[POLL.id] = id; save();
    const bars = () => { renderVote(); if (!RM()) $$('#vote .bar').forEach((b) => { const s = b.style.transform; b.style.transform = 'scaleX(0)'; requestAnimationFrame(() => requestAnimationFrame(() => (b.style.transform = s))); }); };
    bars(); announce('Danke! Deine Stimme wurde gezählt.');
  }

  /* ---------- Standort-Illustration ---------- */
  function renderMap() {
    $('#mapIll').innerHTML = `<rect width="480" height="400" fill="#FFF8EC"/>
      <path d="M0 300C80 290 120 330 200 320S330 270 480 300V400H0Z" fill="#BDF5D0"/>
      <path d="M-10 250C60 240 110 262 160 258" stroke="#BFE3FF" stroke-width="16" fill="none" stroke-linecap="round"/>
      <g fill="#FFD9E6" stroke="#220E18" stroke-width="2"><rect x="250" y="70" width="90" height="70" rx="10"/><rect x="360" y="70" width="100" height="70" rx="10"/><rect x="250" y="250" width="90" height="70" rx="10"/><rect x="360" y="250" width="100" height="70" rx="10"/><rect x="380" y="150" width="80" height="80" rx="10"/></g>
      <path d="M150 196H480" stroke="#fff" stroke-width="40"/><path d="M150 176H480M150 216H480" stroke="#220E18" stroke-width="2"/>
      <path d="M350 60V340" stroke="#fff" stroke-width="18"/><path d="M341 60V176M359 60V176M341 216V340M359 216V340" stroke="#220E18" stroke-width="2"/>
      <rect x="40" y="150" width="190" height="110" rx="18" fill="#FFF1C2" stroke="#220E18" stroke-width="2"/>
      <text x="135" y="245" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="16" fill="#220E18" letter-spacing="1.5">DOMPLATZ</text>
      <text x="300" y="200" font-family="Anton,Impact,sans-serif" font-size="13" fill="#220E18" opacity=".7" letter-spacing="1.4">MARKTSTRASSE</text>
      ${ART.dom(48, 70, 1.25, '#220E18', '#FFF8EC')}
      <g transform="translate(166 92) scale(.62)" fill="#6236E8"><rect x="0" y="22" width="44" height="26"/><path d="M0 22l6-24 6 24M16 22l6-30 6 30M32 22l6-24 6 24"/></g>
      <g fill="#FFDC45" stroke="#220E18" stroke-width="1.5"><circle cx="420" cy="40" r="14"/></g>
      ${[[60, 330], [120, 350], [200, 340], [430, 350]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#7ED957" stroke="#220E18" stroke-width="2"/>`).join('')}`;
    $('#pinBtn').innerHTML = PIN;
  }

  /* ==========================================================================
     LIQUID-ANMELDUNG · übernommen, auf DOM DROPS abgestimmt und lokal gemacht
     ========================================================================== */
  const Liq = (() => {
    const N = 36, X = new Float32Array(N), V = new Float32Array(N);
    let raf = 0, swT = -1e9, dir = 1, running = false, last = 0, acc = 0, inner = 1, innerT = 1;
    const path = () => $('#liqPath'), gloss = () => $('#liqGloss');
    function relax(i, l, r, forcing, dt) { const lap = l + r - 2 * X[i]; const force = forcing - 70 * X[i] + 210 * lap; V[i] += (force - 10.5 * V[i]) * dt; X[i] += V[i] * dt; }
    function step(t, dt) {
      const k = t - swT;
      const push = k >= 0 && k < 900 ? -dir * 1500 * Math.pow(Math.sin(Math.PI * k / 900), 2) : 0;
      for (let i = 0; i < N; i++) { const y = i / (N - 1), prof = Math.sin(Math.PI * y); const breathe = 26 * Math.sin(t / 900 + y * 5.2) + 14 * Math.sin(t / 1400 - y * 8.3); relax(i, i ? X[i - 1] : 0, i < N - 1 ? X[i + 1] : 0, push * prof + breathe * prof, dt); }
      X[0] = X[N - 1] = 0;
    }
    function smooth(pts) { let d = ''; for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; d += 'Q' + pts[i][0].toFixed(2) + ' ' + pts[i][1].toFixed(2) + ' ' + mx.toFixed(2) + ' ' + my.toFixed(2); } const e = pts[pts.length - 1]; return d + 'L' + e[0].toFixed(2) + ' ' + e[1].toFixed(2); }
    function drawDesk() {
      let sum = 0; for (let i = 0; i < N; i++) sum += Math.abs(V[i]);
      const moving = Math.min(1, sum / 400); inner += (innerT - inner) * .08;
      const wL = Math.max(moving, inner > 0 ? inner : 0), wR = Math.max(moving, inner < 0 ? -inner : 0), R = [], L = [];
      for (let i = 0; i < N; i++) { const y = i / (N - 1) * 100, s = Math.sin(Math.PI * y / 100), Sv = Math.sin(y / 100 * Math.PI * 2) * 3.2 * s; R.push([120 + (X[i] / 4.5) * wR + Sv * Math.max(0, -inner), y]); L.push([20 + (X[i] / 4.5) * wL + Sv * Math.max(0, inner), y]); }
      let d = 'M' + R[0][0].toFixed(2) + ' 0' + smooth(R); const Lr = L.slice().reverse(); d += 'L' + Lr[0][0].toFixed(2) + ' 100' + smooth(Lr) + 'Z';
      path().setAttribute('d', d); gloss().setAttribute('d', 'M20 0H120V46C92 58 52 30 20 44Z');
    }
    function drawMob(b) {
      const pts = [], t = performance.now();
      for (let i = 0; i < N; i++) { const x = 140 - i / (N - 1) * 140; pts.push([x, b + X[i] / 6 + Math.sin(x / 140 * Math.PI * 2.2 + t / 1500) * 3.4]); }
      path().setAttribute('d', 'M0 0H140V' + pts[0][1].toFixed(2) + smooth(pts) + 'Z');
      gloss().setAttribute('d', 'M0 0H140V' + (b * .5).toFixed(1) + 'C100 ' + (b * .72).toFixed(1) + ' 40 ' + (b * .32).toFixed(1) + ' 0 ' + (b * .56).toFixed(1) + 'Z');
    }
    function frame(t) {
      const svg = $('#liqSvg'); if (!svg) return;
      if (!last) last = t; acc += Math.min(64, t - last); last = t;
      while (acc >= 1000 / 120) { step(t - acc, 1 / 120); acc -= 1000 / 120; }
      if (desk()) drawDesk(); else { const H = svg.getBoundingClientRect().height || 1; drawMob(Math.max(50, (H - 18) / H * 100)); }
      if (running && !RM()) raf = requestAnimationFrame(frame);
    }
    return {
      start() { innerT = inner = $('#authShell').dataset.mode === 'reg' ? -1 : 1; running = true; last = 0; cancelAnimationFrame(raf); if (RM()) { X.fill(0); frame(performance.now()); } else raf = requestAnimationFrame(frame); },
      stop() { running = false; cancelAnimationFrame(raf); },
      kick(d) { dir = d; swT = performance.now(); innerT = $('#authShell').dataset.mode === 'reg' ? -1 : 1; if (RM()) { inner = innerT; frame(performance.now()); } },
      redraw() { frame(performance.now()); }
    };
  })();
  function flood(mid) {
    const svg = $('#flood'), p = $('#floodPath');
    if (RM() || !svg) { mid(); return; }
    svg.classList.add('on');
    const D1 = 520, D2 = 600, t0 = performance.now(), ease = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    let swapped = false;
    const wave = (y, a, t, rev) => { const pts = []; for (let i = 0; i <= 20; i++) { const x = i * 5; pts.push('L' + x + ' ' + (y + Math.sin(x / 100 * Math.PI * 2 + t / 120) * a + Math.sin(x / 100 * Math.PI) * a * .8).toFixed(2)); } return (rev ? pts.reverse() : pts).join(''); };
    (function stp(now) {
      const k = now - t0;
      if (k < D1) p.setAttribute('d', 'M0 100' + wave(112 - ease(k / D1) * 130, 7, k, false) + 'L100 100Z');
      else if (k < D1 + D2) { if (!swapped) { swapped = true; mid(); } p.setAttribute('d', 'M0 0L100 0' + wave(118 - ease((k - D1) / D2) * 136, -7, k, true) + 'Z'); }
      else { svg.classList.remove('on'); p.setAttribute('d', ''); return; }
      requestAnimationFrame(stp);
    })(t0);
  }
  const MHEAD = { login: ['Schon dabei?', 'Schön, dich zu sehen.'], reg: ['Neu hier?', 'Ab in den Club.'] };
  let afterAuth = null;
  function applyMode(m) {
    const sh = $('#authShell'); sh.dataset.mode = m;
    $$('.auth-pane', sh).forEach((p) => (p.inert = p.dataset.pane !== m));
    $$('.liq-copy', sh).forEach((c) => (c.inert = c.dataset.for !== m));
    $('#mKick').textContent = MHEAD[m][0]; $('#mHead').textContent = MHEAD[m][1];
    $('#liErr').textContent = ''; $('#rgErr').textContent = ''; $('.auth-panes', sh).scrollTop = 0;
  }
  function setMode(m) {
    const sh = $('#authShell'); if (sh.dataset.mode === m) return;
    const focusNext = () => { if (fine()) setTimeout(() => { const i = $(`.auth-pane[data-pane="${m}"] input`); if (i) i.focus({ preventScroll: true }); }, desk() ? 520 : 80); };
    if (desk()) { applyMode(m); Liq.kick(m === 'login' ? 1 : -1); focusNext(); } else flood(() => { applyMode(m); Liq.kick(1); focusNext(); });
  }
  function openAuth(mode, then) {
    afterAuth = then || null; applyMode(mode || 'login'); openDlg($('#dlgAuth')); Liq.start();
    if (fine()) setTimeout(() => { const i = $(`.auth-pane[data-pane="${mode || 'login'}"] input`); if (i) i.focus({ preventScroll: true }); }, 60);
  }
  async function hash(pw, salt) {
    try { if (crypto && crypto.subtle) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pw)); return 'sha256:' + Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join(''); } } catch (e) { /* Fallback */ }
    let h = 2166136261; const s = salt + ':' + pw; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return 'fnv:' + (h >>> 0).toString(16);
  }
  function fail(errEl, btn, msg, field) {
    errEl.textContent = msg; if (btn && !RM()) { btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake'); }
    $$('[aria-invalid]', errEl.closest('form')).forEach((x) => x.removeAttribute('aria-invalid'));
    if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
  }
  const busy = (b, v) => { b.disabled = v; b.classList.toggle('busy', v); };
  async function doLogin(e) {
    e.preventDefault(); const err = $('#liErr'), b = e.target.querySelector('[type=submit]'); err.textContent = '';
    const mail = $('#liMail').value.trim().toLowerCase(), pw = $('#liPw').value;
    if (!MAIL.test(mail)) return fail(err, b, 'Bitte deine E-Mail-Adresse eingeben.', $('#liMail'));
    if (!pw) return fail(err, b, 'Bitte dein Passwort eingeben.', $('#liPw'));
    busy(b, true);
    const u = S.users.find((x) => x.email === mail);
    const ok = u && (await hash(pw, u.salt)) === u.hash;
    await new Promise((r) => setTimeout(r, 350)); busy(b, false);
    if (!ok) return fail(err, b, 'E-Mail oder Passwort stimmt nicht. Noch kein Konto? Registriere dich in 30 Sekunden.', $('#liPw'));
    S.session = u.id; save(); $('#liPw').value = ''; emit('user');
    celebrate('login', b, null, first(u.name));
  }
  async function doReg(e) {
    e.preventDefault(); const err = $('#rgErr'), b = e.target.querySelector('[type=submit]'); err.textContent = '';
    const name = $('#rgName').value.trim(), mail = $('#rgMail').value.trim().toLowerCase(), tel = $('#rgTel').value.trim(), pw = $('#rgPw').value;
    if (name.length < 2) return fail(err, b, 'Bitte deinen Namen eingeben.', $('#rgName'));
    if (!MAIL.test(mail)) return fail(err, b, 'Bitte eine gültige E-Mail-Adresse eingeben.', $('#rgMail'));
    if (tel && !/^\+?[0-9][0-9 ()/.-]{5,19}$/.test(tel)) return fail(err, b, 'Die Handynummer sieht nicht gültig aus (z. B. +49 151 2345678).', $('#rgTel'));
    if (pw.length < 8) return fail(err, b, 'Das Passwort braucht mindestens 8 Zeichen.', $('#rgPw'));
    if (!$('#rgPriv').checked) return fail(err, b, 'Bitte bestätige den Demo-Hinweis.', $('#rgPriv'));
    if (S.users.some((u) => u.email === mail)) return fail(err, b, 'Für diese E-Mail gibt es schon ein Konto. Melde dich einfach an.', $('#rgMail'));
    busy(b, true);
    const salt = Math.random().toString(36).slice(2, 10), u = { id: 'u-' + Date.now().toString(36), name, email: mail, phone: tel, salt, hash: await hash(pw, salt), createdAt: Date.now() };
    await new Promise((r) => setTimeout(r, 400)); busy(b, false);
    S.users.push(u); S.session = u.id; save(); emit('user', 'club');
    $('#rgPw').value = ''; pwMeter(); e.target.reset();
    celebrate('reg', b, null, first(name));
  }
  async function demoLogin(btn) {
    let u = S.users.find((x) => x.email === 'demo@domdrops.example');
    if (!u) { const salt = 'demo'; u = { id: 'u-demo', name: 'Alex Beispiel', email: 'demo@domdrops.example', phone: '', salt, hash: await hash('domdrops-demo', salt), createdAt: Date.now() }; S.users.push(u); }
    S.session = u.id; save(); emit('user', 'club'); celebrate('login', btn, null, 'Alex');
  }
  function pwMeter() {
    const v = $('#rgPw').value; let s = 0;
    if (v.length >= 8) s++; if (v.length >= 12) s++; if (/[a-z]/.test(v) && /[A-Z]/.test(v)) s++; if (/\d/.test(v)) s++; if (/[^A-Za-z0-9]/.test(v)) s++;
    const lv = v.length < 8 ? 0 : s <= 2 ? 1 : s === 3 ? 2 : s === 4 ? 3 : 4;
    const C = ['#D91E3A', '#D91E3A', '#F2A93B', '#7ED957', '#1FB264'], T = [v ? 'Noch zu kurz (mind. 8 Zeichen)' : '', 'Schwach', 'Okay', 'Gut', 'Stark'];
    const bar = $('#pwBar'); bar.style.width = (v ? Math.max(12, lv * 25) : 0) + '%'; bar.style.backgroundColor = C[lv]; $('#pwHint').textContent = T[lv];
  }

  /* Erfolg · Candy-Welle, Häkchen, Konfetti */
  function confetti(cv) {
    if (RM() || !cv.getContext) return;
    const ctx = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
    const COL = ['#D91E3A', '#6236E8', '#FFFFFF', '#220E18', '#BDF5D0', '#FF5C7A'], P = [], n = Math.min(170, Math.round(W * H / 5200));
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.2, v = 7 + Math.random() * 11; P.push({ x: W / 2 + (Math.random() - .5) * 40, y: H * .42, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 5 + Math.random() * 7, h: 8 + Math.random() * 10, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: COL[i % COL.length], o: 1, s: i % 4 === 0, st: i % 7 === 0 }); }
    const t0 = performance.now();
    (function f(now) {
      const k = now - t0; ctx.clearRect(0, 0, W, H);
      P.forEach((p) => {
        p.vy += .32; p.vx *= .985; p.vy *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr; if (k > 1800) p.o = Math.max(0, p.o - .025);
        ctx.save(); ctx.globalAlpha = p.o; ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
        if (p.st) { ctx.beginPath(); for (let j = 0; j < 8; j++) { const rr = j % 2 ? p.w * .35 : p.w; ctx.lineTo(Math.cos(j * Math.PI / 4) * rr, Math.sin(j * Math.PI / 4) * rr); } ctx.closePath(); ctx.fill(); }
        else if (p.s) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, 7); ctx.fill(); } else ctx.fillRect(-p.w / 2, -p.h / 2 * Math.abs(Math.cos(p.r * 2)), p.w, p.h * Math.abs(Math.cos(p.r * 2)) + 1);
        ctx.restore();
      });
      if (k < 3400) requestAnimationFrame(f); else ctx.clearRect(0, 0, W, H);
    })(t0);
  }
  let celeT = 0, celeDone = null;
  function celebrate(kind, fromEl, next, nm) {
    const c = $('#cele'), host = [$('#dlgCart'), $('#dlgAuth'), $('#dlgAcct')].find((d) => d.open) || document.body;
    host.appendChild(c);
    const r = fromEl ? fromEl.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    c.style.setProperty('--cx', ((r.left + r.width / 2) / innerWidth * 100).toFixed(1) + '%'); c.style.setProperty('--cy', ((r.top + r.height / 2) / innerHeight * 100).toFixed(1) + '%');
    const u = user(), name = nm || first(u && u.name), o = order(CO.order);
    const T = {
      login: ['Erfolgreich angemeldet', 'Willkommen zurück' + (name ? ', ' + name : '') + '!', 'Deine Stempelkarte steht bei ' + S.club.stamps + ' von 6. Schön, dass du wieder da bist.', 'Zu meinem Bereich'],
      reg: ['Konto erstellt', 'Willkommen im Club' + (name ? ', ' + name : '') + '!', 'Ab jetzt sammelst du Stempel – nach sechs Abholungen gibt’s einen Gratis-Snack.', 'Los geht’s'],
      order: ['Abholung reserviert', 'Deine Tüte wartet!', o ? 'Abholcode ' + o.code + ' · ' + o.pickup.label + ' Uhr. Bezahlt wird im Laden.' : 'Bezahlt wird im Laden.', 'Abholkarte ansehen']
    }[kind];
    $('#celeKick').textContent = T[0]; $('#celeH').textContent = T[1]; $('#celeP').textContent = T[2]; $('#celeGo span').textContent = T[3];
    c.hidden = false; void c.offsetWidth; c.classList.add('on');
    if (navigator.vibrate && !RM()) { try { navigator.vibrate([18, 60, 28]); } catch (e) { /* egal */ } }
    setTimeout(() => confetti($('#celeFx')), RM() ? 0 : 950);
    setTimeout(() => { if (!c.hidden) $('#celeGo').focus({ preventScroll: true }); }, RM() ? 50 : 1500);
    celeDone = () => {
      clearTimeout(celeT); celeDone = null;
      setTimeout(() => { c.classList.remove('on'); c.hidden = true; document.body.appendChild(c); }, 40);
      if (kind === 'order') return;
      const cb = next || afterAuth || (() => openAccount('home')); afterAuth = null;
      closeDlg($('#dlgAuth')); Liq.stop(); setTimeout(cb, 260);
    };
    celeT = setTimeout(() => celeDone && celeDone(), RM() ? 2600 : (kind === 'order' ? 3200 : 4100));
  }

  /* ==========================================================================
     KUNDENBEREICH
     ========================================================================== */
  let AV = 'home';
  function openAccount(v) {
    if (!user()) { openAuth('login', () => openAccount(v)); return; }
    AV = v || 'home'; renderAccount(); openDlg($('#dlgAcct'));
  }
  function ordCard(o) {
    const act = ['received', 'preparing', 'ready'].includes(o.status);
    return `<div class="ord"><div class="ord-h"><b>${esc(o.id)}</b><span class="status-pill s-${o.status}">${STATUS[o.status]}</span></div>
      <div class="ord-h"><span class="ord-th">${o.lines.slice(0, 5).map((l) => { const p = prod(l.id) || base(l.id); return p ? `<span>${ART.product(p, { plain: true })}</span>` : ''; }).join('')}</span><b class="price">${eur(o.totals.total)}</b></div>
      <small>${esc(o.pickup.label)} Uhr · ${o.lines.reduce((a, l) => a + l.qty, 0)} Artikel${o.stamp ? ' · Stempel erhalten' : ''}${o.demo ? ' · Demo-Historie' : ''}</small>
      <div class="ord-act">${act ? `<button class="btn btn-sm btn-p" type="button" data-ticket-open="${o.id}">${ICON.qr}Abholkarte · ${esc(o.code)}</button>` : ''}${o.status === 'received' ? `<button class="btn btn-sm btn-g" type="button" data-ocancel="${o.id}">Stornieren</button>` : ''}${!act ? `<button class="btn btn-sm" type="button" data-reorder="${o.id}">${ICON.refresh}Erneut bestellen</button>` : ''}</div></div>`;
  }
  function renderAccount() {
    const u = user(); if (!u) return;
    $('#acAv').textContent = (u.name[0] || 'D').toUpperCase(); $('#acTitle').textContent = 'Hallo, ' + first(u.name) + '!'; $('#acKick').textContent = 'DOM DROPS CLUB · Nr. ' + S.club.no;
    $$('[data-av]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.av === AV)));
    const act = S.orders.filter((o) => ['received', 'preparing', 'ready'].includes(o.status));
    $('#acOrdN').textContent = act.length; $('#acOrdN').hidden = !act.length;
    const saved = S.orders.filter((o) => o.status === 'done').reduce((a, o) => a + o.totals.discount, 0);
    const b = $('#acBody');
    if (AV === 'home') {
      const last = S.orders.find((o) => o.status === 'done');
      b.innerHTML = `<div class="kpis"><div class="kpi"><b>${S.club.stamps}/6</b><small>Stempel</small></div><div class="kpi"><b>${S.orders.filter((o) => o.status === 'done').length}</b><small>Abholungen</small></div><div class="kpi"><b>${eur(saved).replace(/\s?€/, '')}<span style="font-size:.6em"> €</span></b><small>gespart</small></div></div>
        <div class="mini-card"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-family:var(--f-d);font-size:1.4rem;font-weight:400;text-transform:uppercase">Stempelkarte</b><span style="font-family:var(--f-d);font-size:1.4rem">${S.club.stamps}/6</span></div>${cardHTML(true)}<span style="font-size:.86rem;opacity:.85">${S.club.stamps >= 6 ? 'Dein Gratis-Snack ist bereit!' : 'Noch ' + (6 - S.club.stamps) + ' Stempel bis zum Gratis-Snack.'}</span><button class="btn btn-sm btn-y" type="button" data-goclub style="justify-self:start">${S.club.stamps >= 6 ? 'Prämie wählen' : 'Zur Stempelkarte'}</button></div>
        <div class="panel"><h3>Aktive Abholungen</h3>${act.length ? act.map(ordCard).join('') : '<div class="empty-s">Gerade keine offene Abholung.<button class="btn btn-sm btn-p" type="button" data-goshop>Tüte packen</button></div>'}</div>
        ${last ? `<div class="panel"><h3>Nochmal das Gleiche?</h3>${ordCard(last)}</div>` : ''}`;
    } else if (AV === 'orders') {
      b.innerHTML = `<div class="panel"><h3>Alle Bestellungen <span>${S.orders.length}</span></h3>${S.orders.length ? S.orders.map(ordCard).join('') : '<div class="empty-s">Noch keine Bestellungen.</div>'}</div>`;
    } else if (AV === 'favs') {
      const list = S.favs.map(prod).filter(Boolean);
      b.innerHTML = `<div class="panel"><h3>Favoriten <span>${list.length}</span></h3>${list.length ? `<div class="lines">${list.map((p) => `<div class="li"><span class="li-art" style="background:${p.color}">${ART.product(p, { plain: true })}</span><span class="li-t"><b>${esc(p.name)}</b><small>${eur(p.priceInCents)}</small></span><span class="li-act"><button class="mini-b" type="button" data-fav="${p.id}" aria-label="Entfernen">${ICON.trash}</button><button class="mini-b" type="button" data-add="${p.id}" aria-label="${esc(p.name)} in die Tüte" style="background:var(--ink);color:var(--cream)">${ICON.plus}</button></span></div>`).join('')}</div><button class="btn btn-p" type="button" id="favAll2">Alle in die Tüte</button>` : '<div class="empty-s">Noch keine Favoriten – tippe im Shop auf das Herz.</div>'}</div>`;
    } else {
      b.innerHTML = `<form class="panel" id="profForm" novalidate><h3>Profil</h3>
        <div class="field"><label for="pfName">Name</label><input class="inp" id="pfName" value="${esc(u.name)}" maxlength="60" autocomplete="name"></div>
        <div class="field"><label for="pfMail">E-Mail</label><input class="inp" id="pfMail" type="email" value="${esc(u.email)}" maxlength="120" autocomplete="email"></div>
        <div class="field"><label for="pfTel">Handynummer</label><input class="inp" id="pfTel" type="tel" value="${esc(u.phone || '')}" maxlength="24" autocomplete="tel"></div>
        <p class="err" id="pfErr" role="alert"></p><button class="btn btn-p" type="submit">Speichern</button></form>
        <div class="panel"><h3>Konto</h3><p class="muted" style="font-size:.9rem">Kundennummer ${esc(S.club.no)} · alle Daten liegen nur lokal in diesem Browser.</p><div class="ord-act"><button class="btn btn-sm" type="button" id="logout">${ICON.logout}Abmelden</button><button class="btn btn-sm btn-g" type="button" id="delAcct">Konto löschen</button></div></div>`;
    }
  }

  /* ==========================================================================
     10 · ADMIN SIMULATION · Händler-Dashboard
     ========================================================================== */
  let AP = 'overview', AF = 'active', hit = null, qaRes = null;
  function openAdmin() { AP = AP || 'overview'; renderAdmin(); openDlg($('#dlgAdm')); }
  function aKpis() {
    const valid = S.orders.filter((o) => o.status !== 'cancelled'), done = S.orders.filter((o) => o.status === 'done');
    const top = {}; valid.forEach((o) => o.lines.forEach((l) => (top[l.name] = (top[l.name] || 0) + l.qty)));
    return {
      revenue: done.reduce((a, o) => a + o.totals.total, 0), active: S.orders.filter((o) => o.status === 'received' || o.status === 'preparing').length,
      ready: S.orders.filter((o) => o.status === 'ready').length, avg: valid.length ? Math.round(valid.reduce((a, o) => a + o.totals.total, 0) / valid.length) : 0,
      top: Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 5), stamps: S.club.issued, discount: done.reduce((a, o) => a + o.totals.discount, 0), dep: done.reduce((a, o) => a + o.totals.dep, 0)
    };
  }
  const bars = (rows, fmt) => { const mx = Math.max(1, ...rows.map((r) => r[1])); return `<div class="bars">${rows.map(([k, v]) => `<div><span>${esc(k)}</span><i style="width:${(v / mx * 100).toFixed(1)}%"></i><b>${fmt ? fmt(v) : v}</b></div>`).join('')}</div>`; };
  function aOrd(o) {
    const acts = { received: [['preparing', 'In Vorbereitung', 'pri'], ['cancelled', 'Stornieren', 'warn']], preparing: [['ready', 'Abholbereit', 'v'], ['cancelled', 'Stornieren', 'warn']], ready: [['done', 'Bezahlt & abgeholt', 'ok'], ['cancelled', 'Stornieren', 'warn']] }[o.status] || [];
    return `<div class="a-ord${hit === o.id ? ' hit' : ''}" id="ao-${o.id}"><div class="a-ord-h"><b>${esc(o.id)}</b><code>${esc(o.code)}</code><span class="status-pill s-${o.status}">${STATUS[o.status]}</span><span class="sp"></span><b>${eur(o.totals.total)}</b></div>
      <small style="color:#6B6074">${esc(o.name)} · Abholung ${esc(o.pickup.label)} Uhr${o.demo ? ' · Demo-Historie' : ''}${o.stamp ? ' · Stempel vergeben' : ''}</small>
      <ul>${o.lines.map((l) => `<li><span>${l.qty}× ${esc(l.name)}</span><span>${eur(l.price * l.qty)}</span></li>`).join('')}${o.reward ? `<li><span>1× ${esc(o.reward.name)} (Prämie${o.rewardUsed ? ', eingelöst' : ''})</span><span>0,00 €</span></li>` : ''}<li style="color:#6B6074"><span>Rabatt / Pfand</span><span>− ${eur(o.totals.discount)} / ${eur(o.totals.dep)}</span></li></ul>
      ${acts.length ? `<div class="a-row">${acts.map(([s, l, c]) => `<button class="a-btn ${c}" type="button" data-as="${o.id}|${s}">${s === 'done' ? ICON.check : ''}${l}</button>`).join('')}</div>` : ''}</div>`;
  }
  function renderAdmin() {
    $$('[data-ap]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.ap === AP)));
    const act = S.orders.filter((o) => ['received', 'preparing', 'ready'].includes(o.status)).length;
    $('#admOrdN').textContent = act; $('#admOrdN').hidden = !act;
    const m = $('#admMain'), k = aKpis();
    const H = (t, s) => `<h2>${t}</h2><p class="adm-sub">${s}</p>`;
    if (AP === 'overview') {
      m.innerHTML = H('Übersicht', 'Werte live aus den lokalen Demo-Bestellungen berechnet.') +
        `<div class="a-kpis"><div class="a-kpi"><small>Demo-Umsatz</small><b>${eur(k.revenue)}</b><i>abgeschlossene Bestellungen</i></div><div class="a-kpi"><small>Aktive Bestellungen</small><b>${k.active}</b><i>eingegangen + in Vorbereitung</i></div><div class="a-kpi"><small>Abholbereit</small><b>${k.ready}</b><i>warten auf Abholung</i></div><div class="a-kpi"><small>Ø Warenkorb</small><b>${eur(k.avg)}</b><i>ohne Stornos</i></div><div class="a-kpi"><small>Vergebene Stempel</small><b>${k.stamps}</b><i>Club gesamt</i></div><div class="a-kpi"><small>Gewährter Rabatt</small><b>${eur(k.discount)}</b><i>Abholrabatt</i></div></div>
        <div class="a-cols"><div class="a-card"><h3>Offene Bestellungen</h3>${S.orders.filter((o) => ['received', 'preparing', 'ready'].includes(o.status)).map(aOrd).join('') || '<div class="adm-empty">Keine offenen Bestellungen. Leg im Shop eine Demo-Bestellung an.</div>'}</div>
        <div class="a-card"><h3>Beliebteste Produkte</h3>${k.top.length ? bars(k.top, (v) => v + '×') : '<div class="adm-empty">Noch keine Daten.</div>'}</div></div>`;
    } else if (AP === 'orders') {
      const tabs = [['active', 'Aktiv'], ['ready', 'Abholbereit'], ['done', 'Abgeschlossen'], ['cancelled', 'Storniert'], ['all', 'Alle']];
      const list = S.orders.filter((o) => AF === 'all' || (AF === 'active' ? ['received', 'preparing'].includes(o.status) : o.status === AF));
      m.innerHTML = H('Bestellungen', 'Code prüfen, Status setzen – die Kundenansicht aktualisiert sich sofort.') +
        `<form class="a-card" id="codeForm"><h3>Abholcode prüfen</h3><div class="a-row"><label class="sr" for="codeIn">Abholcode</label><input class="a-inp" id="codeIn" placeholder="z. B. DOM-4827" style="flex:1" autocomplete="off" inputmode="text"><button class="a-btn pri" type="submit">${ICON.search}Prüfen</button></div><p id="codeRes" style="margin-top:8px;font-weight:700;font-size:.9rem" aria-live="polite"></p></form>
        <div class="a-tabs">${tabs.map(([id, l]) => `<button type="button" data-af="${id}" aria-pressed="${AF === id}">${l}</button>`).join('')}</div>
        ${list.map(aOrd).join('') || '<div class="adm-empty">Keine Bestellungen in dieser Ansicht.</div>'}`;
    } else if (AP === 'products') {
      m.innerHTML = H('Produkte', 'Änderungen erscheinen sofort im Shop.') +
        `<div class="a-card a-scroll"><table class="a-table"><thead><tr><th class="th-art"></th><th>Name</th><th>Preis (€)</th><th>Neu</th><th>Aktiv</th></tr></thead><tbody>${products().map((p) => `<tr class="${p.active ? '' : 'off'}"><td class="th-art">${ART.product(p, { plain: true })}</td><td><input class="a-inp" style="width:100%;min-width:150px" value="${esc(p.name)}" data-pe="${p.id}|name" aria-label="Name"></td><td><input class="a-inp" inputmode="decimal" value="${(p.priceInCents / 100).toFixed(2).replace('.', ',')}" data-pe="${p.id}|price" aria-label="Preis ${esc(p.name)}"></td><td><button class="tgl" type="button" role="switch" aria-checked="${p.isNew}" data-pt="${p.id}|isNew" aria-label="Neuheit ${esc(p.name)}"></button></td><td><button class="tgl" type="button" role="switch" aria-checked="${p.active}" data-pt="${p.id}|active" aria-label="Aktiv ${esc(p.name)}"></button></td></tr>`).join('')}</tbody></table></div>
        <form class="a-card" id="addProd"><h3>Produkt hinzufügen</h3><div class="a-form">
          <label class="full">Name<input class="a-inp" name="name" required maxlength="40" placeholder="z. B. Lychee Soda"></label>
          <label>Kategorie<select class="a-inp" name="category"><option value="candy">Süßigkeiten</option><option value="drinks">Getränke (25 ct Pfand)</option><option value="snacks">Snacks</option></select></label>
          <label>Herkunft<input class="a-inp" name="country" required maxlength="24" placeholder="Japan"></label>
          <label>Preis (€)<input class="a-inp" name="price" required inputmode="decimal" placeholder="3,49"></label>
          <label>Bestand<input class="a-inp" name="stock" required inputmode="numeric" value="20"></label>
          <label>Farbe<select class="a-inp" name="color"><option value="#D91E3A">Cherry</option><option value="#6236E8">Purple</option><option value="#FFDC45">Yellow</option><option value="#3FBF5A">Grün</option><option value="#FF8A5B">Pfirsich</option></select></label>
          <label>Motiv<select class="a-inp" name="motif"><option value="star">Stern</option><option value="cherry">Kirsche</option><option value="lemon">Zitrone</option><option value="mango">Mango</option><option value="grape">Traube</option><option value="chili">Chili</option><option value="corn">Mais</option><option value="strawberry">Erdbeere</option></select></label>
          <p class="full" id="apErr" style="color:var(--cherry-d);font-weight:700;font-size:.88rem" role="alert"></p>
          <button class="a-btn pri full" type="submit" style="justify-content:center">${ICON.plus}Produkt anlegen</button></div></form>`;
    } else if (AP === 'stock') {
      m.innerHTML = H('Lagerbestand', 'Bestellungen reservieren Bestand, Stornos geben ihn zurück.') +
        `<div class="a-card">${products().map((p) => `<div class="stock-row"><span class="th-art">${ART.product(p, { plain: true })}</span><span class="nm"><b>${esc(p.name)}</b><small class="${p.stock < 5 ? 'low' : ''}">${p.stock <= 0 ? 'Ausverkauft' : p.stock < 5 ? 'Niedriger Bestand' : 'Auf Lager'}${p.active ? '' : ' · inaktiv'}</small></span><span class="stock-ctl"><button type="button" data-sk="${p.id}|-1" aria-label="Bestand ${esc(p.name)} verringern">−</button><output>${p.stock}</output><button type="button" data-sk="${p.id}|1" aria-label="Bestand ${esc(p.name)} erhöhen">+</button><button type="button" data-sk="${p.id}|10" aria-label="Bestand ${esc(p.name)} um 10 erhöhen" style="width:auto;padding:0 8px;font-size:.8rem">+10</button></span></div>`).join('')}</div>`;
    } else if (AP === 'club') {
      const rs = rewardState();
      m.innerHTML = H('Kundenclub', 'Digitale Stempelkarte · ab 10 € Warenwert ein Stempel, 6 Stempel = Gratis-Snack bis 3 €.') +
        `<div class="a-kpis"><div class="a-kpi"><small>Stempel aktuell</small><b>${S.club.stamps}/6</b><i>Demo-Kundenkarte</i></div><div class="a-kpi"><small>Vergeben gesamt</small><b>${S.club.issued}</b><i>seit Demo-Start</i></div><div class="a-kpi"><small>Prämien eingelöst</small><b>${S.club.redeemed}</b><i>Gratis-Snacks</i></div></div>
        <div class="a-card"><h3>Status Prämie</h3><p>${{ locked: 'Noch nicht freigeschaltet.', ready: 'Prämie bereit – Kunde kann wählen.', incart: 'Prämie liegt in der Tüte des Kunden.', reserved: 'Prämie reserviert in ' + (rs.order ? rs.order.id : '') + ' – wird bei Abholung eingelöst.' }[rs.s]}</p></div>
        <div class="a-card"><h3>Demo-Steuerung</h3><div class="a-row"><button class="a-btn v" type="button" data-demo="five">Fünf von sechs Stempeln laden</button><button class="a-btn" type="button" data-demo="start">Demo-Ausgangszustand laden</button></div></div>
        <div class="a-card"><h3>Regeln</h3><ul style="display:grid;gap:6px;font-size:.9rem;color:#3D3344"><li>• Stempel erst bei bestätigter Abholung – nicht bei Reservierung.</li><li>• Kein Stempel bei Stornierung, Seitenaktualisierung oder doppeltem Abschluss.</li><li>• Maximal ein Stempel pro Bestellung. Pfand und Prämie zählen nicht zum Warenwert.</li></ul></div>`;
    } else if (AP === 'stats') {
      const valid = S.orders.filter((o) => o.status !== 'cancelled'), cat = {}, st = {};
      valid.forEach((o) => o.lines.forEach((l) => { const p = prod(l.id) || base(l.id); const c = p ? CATL[p.category] : 'Sonstiges'; cat[c] = (cat[c] || 0) + l.price * l.qty; }));
      S.orders.forEach((o) => (st[STATUS[o.status]] = (st[STATUS[o.status]] || 0) + 1));
      m.innerHTML = H('Statistiken', 'Aus den lokalen Demo-Bestellungen.') +
        `<div class="a-cols"><div class="a-card"><h3>Warenwert nach Kategorie</h3>${Object.keys(cat).length ? bars(Object.entries(cat), eur) : '<div class="adm-empty">Keine Daten.</div>'}</div><div class="a-card"><h3>Bestellungen nach Status</h3>${bars(Object.entries(st))}</div></div>
        <div class="a-kpis"><div class="a-kpi"><small>Bestellungen gesamt</small><b>${S.orders.length}</b></div><div class="a-kpi"><small>Pfand (abgeholt)</small><b>${eur(k.dep)}</b></div><div class="a-kpi"><small>Abholrabatt (abgeholt)</small><b>${eur(k.discount)}</b></div></div>`;
    } else {
      m.innerHTML = H('Einstellungen', 'Demo-Steuerung und Qualitätssicherung.') +
        `<div class="a-card"><h3>Demo-Steuerung</h3><div class="a-row"><button class="a-btn" type="button" data-demo="start">Demo-Ausgangszustand laden</button><button class="a-btn v" type="button" data-demo="five">Fünf von sechs Stempeln laden</button><button class="a-btn warn" type="button" data-demo="reset">Demo zurücksetzen</button><button class="a-btn pri" type="button" data-demo="back">Zurück zum Shop</button></div></div>
        <div class="a-card"><h3>Regeln (fest)</h3><p style="font-size:.9rem;color:#3D3344">Abholrabatt 10 % ab 15,00 € Warenwert · Pfand 0,25 € pro Dose, nie rabattiert · Abholzeiten 12–20 Uhr (Beispiel), 30-Minuten-Raster, mind. 20 Min. Vorlauf, Zeitzone Europe/Berlin.</p></div>
        <div class="a-card"><h3>Speicherung</h3><p style="font-size:.9rem">${Store.ok() ? 'LocalStorage aktiv – Daten bleiben nach dem Neuladen erhalten.' : 'LocalStorage blockiert – sicherer In-Memory-Modus (Daten nur bis zum Neuladen).'}</p></div>
        <div class="a-card"><h3>Selbsttest <button class="a-btn pri" type="button" id="runQa">Selbsttest ausführen</button></h3>${qaRes ? `<ul class="qa-list">${qaRes.map((r) => `<li><span class="${r.ok ? 'p' : 'f'}">${r.ok ? '✓' : '✗'}</span><span>${esc(r.name)}</span></li>`).join('')}</ul><p style="margin-top:8px;font-weight:800">${qaRes.filter((r) => r.ok).length}/${qaRes.length} bestanden</p>` : '<p style="font-size:.9rem;color:#6B6074">Prüft Rabatt-, Pfand- und Stempelregeln mit den Vorgaben aus dem Konzept.</p>'}</div>`;
    }
  }
  function patchProd(id, patch) {
    if (base(id)) S.prod[id] = Object.assign({}, S.prod[id], patch); else { const c = S.custom.find((p) => p.id === id); if (c) Object.assign(c, patch); }
    dirty(); save(); emit('products', 'grid', 'cart');
  }
  function demo(kind) {
    if (kind === 'start') { const keep = { users: S.users, session: S.session, seen: true }; S = Object.assign(defaults(), keep); dirty(); save(); emit('all'); toast('Demo-Ausgangszustand geladen.'); renderAdmin(); }
    if (kind === 'five') { S.club.stamps = 5; S.reward = null; S.club.pendingAnim = 0; save(); emit('club', 'cart'); toast('Stempelkarte steht auf 5 von 6.'); renderAdmin(); }
    if (kind === 'reset') {
      confirmDlg({ title: 'Demo zurücksetzen?', html: '<p>Alle lokalen Daten – Tüte, Bestellungen, Stempel, Produktänderungen und Demo-Konten – werden gelöscht.</p>', actions: [{ k: 'y', label: 'Alles zurücksetzen', cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] })
        .then((k) => { if (k !== 'y') return; Store.del(KEY); S = defaults(); S.seen = true; dirty(); save(); emit('all'); toast('Demo zurückgesetzt.'); renderAdmin(); });
    }
    if (kind === 'back') closeDlg($('#dlgAdm'));
  }

  /* ==========================================================================
     14 · QUALITY ASSURANCE · Selbsttest gegen die Vorgaben
     ========================================================================== */
  function selfTest() {
    const R = [], T = (name, ok) => R.push({ name, ok: !!ok });
    const fake = (c, d = 0) => [{ p: { priceInCents: c, depositInCents: d }, qty: 1 }];
    let t = price(fake(1499)); T('14,99 € Warenwert → kein Rabatt', t.discount === 0 && t.total === 1499);
    t = price(fake(1500)); T('15,00 € Warenwert → 1,50 € Rabatt', t.discount === 150 && t.total === 1350);
    t = price([{ p: base('melon-soda'), qty: 5 }]); T('5× Melon Soda → 14,95 € + 1,25 € Pfand = 16,20 €, kein Rabatt', t.sub === 1495 && t.dep === 125 && t.discount === 0 && t.total === 1620);
    t = price(DOM_MIX.map((id) => ({ p: base(id), qty: 1 }))); T('DOM-MIX → 15,75 € − 1,58 € + 0,25 € = 14,42 €', t.sub === 1575 && t.discount === 158 && t.dep === 25 && t.total === 1442);
    t = price([{ p: { priceInCents: 1500, depositInCents: 0 }, qty: 1 }, { p: { priceInCents: 0, depositInCents: 25 }, qty: 4 }]); T('Pfand wird nie rabattiert und zählt nicht zur Grenze', t.discount === 150 && t.dep === 100 && t.total === 1450);
    t = price([{ p: { priceInCents: 1400, depositInCents: 0 }, qty: 1 }, { p: { priceInCents: 0, depositInCents: 25 }, qty: 8 }]); T('14,00 € + 2,00 € Pfand → kein Rabatt', t.discount === 0);
    T('Keine negativen Preise', price([{ p: { priceInCents: -500, depositInCents: -25 }, qty: 3 }]).total === 0);
    T('Abholzeiten: um 13:05 frühestens 13:30', slotsFor(0, 13 * 60 + 5)[0] === '13:30');
    T('Abholzeiten: um 19:45 heute keine mehr, morgen ab 12:00', slotsFor(0, 19 * 60 + 45).length === 0 && slotsFor(1, 19 * 60 + 45)[0] === '12:00');
    // Stempel-Logik in einer Sandbox (echter Zustand bleibt unberührt)
    const snap = JSON.stringify(S); sandbox = true;
    try {
      const fresh = () => { S = defaults(); S.club.stamps = 3; dirty(); };
      const mk = () => { S.cart = [{ id: 'bbq-monster-chips', qty: 2 }, { id: 'melon-soda', qty: 1 }]; return placeOrder({ date: '', time: '14:00', label: 'Test' }, 'QA').order; };
      fresh(); let o = mk(); T('Reservierung allein → kein Stempel', S.club.stamps === 3 && o.status === 'received');
      setStatus(o.id, 'cancelled'); T('Bestellung storniert → kein neuer Stempel', S.club.stamps === 3 && completeOrder(o).ok === false && S.club.stamps === 3);
      fresh(); o = mk(); setStatus(o.id, 'preparing'); setStatus(o.id, 'ready'); completeOrder(o); completeOrder(o); setStatus(o.id, 'done');
      T('Bestellung doppelt abgeschlossen → genau ein Stempel', S.club.stamps === 4);
      const reload = JSON.parse(JSON.stringify(S)); S = Object.assign(defaults(), reload); dirty(); completeOrder(order(o.id));
      T('Nach Seitenaktualisierung → kein zusätzlicher Stempel', S.club.stamps === 4);
      fresh(); S.cart = []; for (let i = 0; i < 10; i++) add('melon-soda', 1); T('Zehn schnelle Klicks → exakt zehn Produkte', qtyOf('melon-soda') === 10);
      fresh(); S.club.stamps = 6; chooseReward('peach-rings'); o = mk(); T('Prämie wird bei Reservierung nicht verbraucht', S.club.stamps === 6 && !o.rewardUsed);
      setStatus(o.id, 'preparing'); setStatus(o.id, 'ready'); completeOrder(o); T('Prämie bei Abholung eingelöst, Karte startet neu (+1 Stempel)', o.rewardUsed && S.club.stamps === 1);
      fresh(); S.cart = [{ id: 'corn-bites', qty: 3 }]; o = mk(); S.orders[0].totals.sub = 999; completeOrder(S.orders[0]); T('Unter 10 € Warenwert → kein Stempel', S.club.stamps === 3);
    } catch (e) { T('Sandbox-Fehler: ' + e.message, false); }
    S = JSON.parse(snap); S = Object.assign(defaults(), S); sandbox = false; dirty(); emit('all');
    console.table(R);
    return R;
  }

  /* ==========================================================================
     12 · EVENT HANDLING · delegiert, ohne doppelte Listener
     ========================================================================== */
  function events() {
    document.addEventListener('click', (e) => {
      const t = e.target, c = (s) => t.closest(s);
      let b;
      if ((b = c('[data-add]'))) { e.preventDefault(); add(b.dataset.add, 1, b); return; }
      if ((b = c('[data-inc]'))) { add(b.dataset.inc, 1, b); return; }
      if ((b = c('[data-dec]'))) { dec(b.dataset.dec); return; }
      if ((b = c('[data-fav]'))) { toggleFav(b.dataset.fav); if ($('#dlgFav').open) renderFav(); if ($('#dlgAcct').open) renderAccount(); return; }
      if ((b = c('[data-open]'))) { openProduct(b.dataset.open); return; }
      if ((b = c('[data-rel]'))) { openProduct(b.dataset.rel); return; }
      if ((b = c('[data-cat]'))) { F.cat = b.dataset.cat; renderCats(); renderGrid(); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: RM() ? 'auto' : 'smooth' }); return; }
      if (c('[data-reset-all]') || c('#resetAll')) { resetFilters(true); return; }
      if ((b = c('[data-cinc]'))) { add(b.dataset.cinc, 1); return; }
      if ((b = c('[data-cdec]'))) { dec(b.dataset.cdec); return; }
      if (c('[data-rw-del]')) { S.reward = null; save(); emit('cart', 'club'); return; }
      if (c('[data-clear]')) { confirmDlg({ title: 'Tüte leeren?', html: '<p>Alle Produkte werden aus deiner Tüte entfernt.</p>', actions: [{ k: 'y', label: 'Tüte leeren', cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] }).then((k) => { if (k === 'y') { S.cart = []; save(); emit('cart'); announce('Tüte geleert.'); } }); return; }
      if ((b = c('[data-step]'))) { const s = +b.dataset.step; if (s === 3) { CO.name = ($('#coName') || {}).value || CO.name; if (!CO.time || !CO.name.trim()) return; } CO.step = s; renderCart(); $('#cartBody').scrollTop = 0; return; }
      if ((b = c('[data-day]'))) { CO.day = +b.dataset.day; CO.time = null; CO.name = ($('#coName') || {}).value || CO.name; renderCart(); return; }
      if ((b = c('[data-slot]'))) { CO.time = b.dataset.slot; CO.name = ($('#coName') || {}).value || CO.name; $$('.slot').forEach((x) => x.setAttribute('aria-checked', String(x === b))); $('#toSum').disabled = !CO.name.trim(); return; }
      if ((b = c('#reserve'))) { doReserve(b); return; }
      if ((b = c('[data-ocancel]'))) { const id = b.dataset.ocancel; confirmDlg({ title: 'Reservierung stornieren?', html: '<p>Die Abholung wird storniert. Es gibt dafür keinen Stempel.</p>', actions: [{ k: 'y', label: 'Stornieren', cls: 'btn-p' }, { k: 'n', label: 'Behalten', cls: 'btn-g' }] }).then((k) => { if (k === 'y') { const r = setStatus(id, 'cancelled'); toast(r.msg); } }); return; }
      if ((b = c('[data-reorder]'))) { reorder(b.dataset.reorder); if ($('#dlgCart').open) renderCart(); return; }
      if ((b = c('[data-ticket-open]'))) { closeDlg($('#dlgAcct')); setTimeout(() => openCart(4, b.dataset.ticketOpen), 240); return; }
      if ((b = c('[data-acct]'))) { closeDlg($('#dlgCart')); setTimeout(() => openAccount(b.dataset.acct), 240); return; }
      if ((b = c('[data-auth]'))) { const m = b.dataset.auth; closeDlg($('#dlgCart')); setTimeout(() => openAuth(m, () => openCart(2)), 240); return; }
      if (c('[data-goshop]')) { $$('dialog[open]').forEach(closeDlg); setTimeout(() => go('shop'), 250); return; }
      if (c('[data-goclub]')) { $$('dialog[open]').forEach(closeDlg); setTimeout(() => go('club'), 250); return; }
      if (c('[data-opencart]')) { openCart(1); return; }
      if ((b = c('[data-rw]'))) { if (chooseReward(b.dataset.rw)) { toast(prod(b.dataset.rw).name + ' liegt gratis in deiner Tüte.', 'gift'); bump(); } return; }
      if ((b = c('[data-vote]'))) { vote(b.dataset.vote); return; }
      if ((b = c('[data-go]'))) { go(b.dataset.go); return; }
      if (c('#btnBag') || c('#bnBag') || c('#dock') || c('#mbarGo')) { openCart(1); return; }
      if (c('#btnSearch')) { openDlg($('#dlgSearch')); renderSearch(); setTimeout(() => $('#sq').focus(), 60); return; }
      if (c('#btnFav')) { renderFav(); openDlg($('#dlgFav')); return; }
      if (c('#btnAcct') || c('[data-open-acct]')) { openAccount('home'); return; }
      if (c('#favAll') || c('#favAll2')) { const r = addMany(S.favs.map((id) => ({ id, qty: 1 }))); toast(r.added + ' Favoriten in der Tüte' + (r.skipped ? ' · ' + r.skipped + ' nicht verfügbar' : '') + '.'); return; }
      if ((b = c('[data-sq]'))) { $('#sq').value = b.dataset.sq; renderSearch(); $('#sq').focus(); return; }
      if ((b = c('[data-sopen]'))) { const id = b.dataset.sopen; closeDlg($('#dlgSearch')); setTimeout(() => openProduct(id), 240); return; }
      if (c('[data-sall]')) { const q = $('#sq').value; closeDlg($('#dlgSearch')); F.q = q; $('#q').value = q; $('#qClr').hidden = !q; F.cat = 'all'; renderCats(); renderGrid(); setTimeout(() => go('shop'), 240); return; }
      if ((b = c('[data-switch]'))) { setMode(b.dataset.switch); return; }
      if ((b = c('[data-eye]'))) { const i = $('#' + b.dataset.eye), sh = i.type === 'password'; i.type = sh ? 'text' : 'password'; b.setAttribute('aria-pressed', String(sh)); b.setAttribute('aria-label', sh ? 'Passwort verbergen' : 'Passwort anzeigen'); return; }
      if ((b = c('#demoLogin'))) { demoLogin(b); return; }
      if (c('#celeGo')) { if (celeDone) celeDone(); return; }
      if ((b = c('[data-av]'))) { AV = b.dataset.av; renderAccount(); $('#acBody').scrollTop = 0; return; }
      if (c('#logout')) { S.session = null; save(); emit('user', 'club'); closeDlg($('#dlgAcct')); toast('Abgemeldet. Bis bald!'); return; }
      if (c('#delAcct')) { confirmDlg({ title: 'Konto löschen?', html: '<p>Dein lokales Demo-Konto wird entfernt. Bestellungen und Stempelkarte auf diesem Gerät bleiben erhalten.</p>', actions: [{ k: 'y', label: 'Konto löschen', cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] }).then((k) => { if (k !== 'y') return; S.users = S.users.filter((u) => u.id !== S.session); S.session = null; save(); emit('user', 'club'); closeDlg($('#dlgAcct')); toast('Konto gelöscht.'); }); return; }
      // Mix
      if ((b = c('[data-fl]'))) { MX.flavor = b.dataset.fl; renderMixCtl(); return; }
      if ((b = c('[data-b]'))) { MX.budget = +b.dataset.b; $('#mxCustom').value = ''; renderMixCtl(); return; }
      if (c('#mxGo') || c('#mxAgain')) { MX.lines = buildMix(MX.flavor, MX.budget); MX.made = true; MX.src = ''; renderMix(); if (c('#mxGo') && !desk()) $('#mxRes').scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' }); return; }
      if (c('#mxLoadDom')) { MX.lines = DOM_MIX.map((id) => ({ id, qty: 1 })).filter((l) => prod(l.id)); MX.budget = 1500; MX.flavor = 'surprise'; MX.made = true; MX.src = 'DOM-MIX'; $('#mxCustom').value = ''; renderMixCtl(); renderMix(); return; }
      if ((b = c('[data-mxi]'))) { mixEdit('i', +b.dataset.mxi); return; }
      if ((b = c('[data-mxd]'))) { mixEdit('d', +b.dataset.mxd); return; }
      if ((b = c('[data-mxs]'))) { mixEdit('s', +b.dataset.mxs); return; }
      if (c('#mxTake')) { takeLines(MX.lines.map((l) => ({ ...l })), MX.src || 'Dein Mix'); return; }
      if (c('#mxSave')) { const fl = (FLAVORS.find((f) => f.id === MX.flavor) || {}).label; S.mixes.unshift({ id: 'm' + Date.now().toString(36), name: (MX.src || fl) + ' · ' + eur(MX.budget), flavor: MX.flavor, budget: MX.budget, lines: MX.lines.map((l) => ({ ...l })), at: Date.now() }); S.mixes = S.mixes.slice(0, 6); save(); renderSaved(); toast('Mix gespeichert.', 'save'); return; }
      if ((b = c('[data-mxload]'))) { const m = S.mixes.find((x) => x.id === b.dataset.mxload); if (m) { MX.lines = m.lines.map((l) => ({ ...l })).filter((l) => prod(l.id)); MX.budget = m.budget; MX.flavor = m.flavor; MX.made = true; MX.src = m.name.split(' · ')[0]; renderMixCtl(); renderMix(); $('#mxRes').scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'center' }); } return; }
      if ((b = c('[data-mxdel]'))) { S.mixes = S.mixes.filter((x) => x.id !== b.dataset.mxdel); save(); renderSaved(); return; }
      if (c('#domTake')) { takeLines(DOM_MIX.map((id) => ({ id, qty: 1 })), 'DOM-MIX'); return; }
      if (c('#clubJoin')) { if (user()) openAccount('home'); else openAuth('reg'); return; }
      if (c('#clubShop')) { go('shop'); return; }
      if ((b = c('[data-car]'))) { const car = $('#car'), w = car.querySelector('.pc'); car.scrollBy({ left: (+b.dataset.car) * ((w ? w.offsetWidth : 280) + 16), behavior: RM() ? 'auto' : 'smooth' }); return; }
      if (c('#pinBtn')) { const p = $('#pin'), o = !p.classList.contains('open'); p.classList.toggle('open', o); $('#pinBtn').setAttribute('aria-expanded', String(o)); return; }
      if ((b = c('[data-pdq]'))) { pdQty(+b.dataset.pdq); return; }
      if ((b = c('#pdAdd'))) { const p = prod(PD.id); if (add(PD.id, PD.qty, $('.pd-stage svg'))) { toast(PD.qty + '× ' + p.name + ' in der Tüte.'); PD.qty = 1; pdQty(0); } return; }
      // Admin
      if (c('#openAdmin')) { openAdmin(); return; }
      if (c('#admBack')) { closeDlg($('#dlgAdm')); return; }
      if ((b = c('[data-ap]'))) { AP = b.dataset.ap; hit = null; renderAdmin(); $('#admMain').scrollTop = 0; return; }
      if ((b = c('[data-af]'))) { AF = b.dataset.af; renderAdmin(); return; }
      if ((b = c('[data-as]'))) { const [id, s] = b.dataset.as.split('|'); const r = setStatus(id, s); toast(r.msg, r.ok ? 'check' : 'info'); renderAdmin(); return; }
      if ((b = c('[data-pt]'))) { const [id, f] = b.dataset.pt.split('|'), p = prod(id); patchProd(id, { [f]: !p[f] }); renderAdmin(); return; }
      if ((b = c('[data-sk]'))) { const [id, d] = b.dataset.sk.split('|'); stock(id, +d); save(); emit('products', 'grid', 'cart'); renderAdmin(); return; }
      if ((b = c('[data-demo]'))) { demo(b.dataset.demo); return; }
      if (c('#runQa')) { qaRes = selfTest(); setTimeout(renderAdmin, 30); return; }
    });
    document.addEventListener('change', (e) => {
      const t = e.target;
      if (t.matches('[data-pe]')) {
        const [id, f] = t.dataset.pe.split('|');
        if (f === 'name') { const v = t.value.trim(); if (v.length >= 2) { patchProd(id, { name: v.slice(0, 40) }); toast('Name gespeichert.'); } else t.value = prod(id).name; }
        if (f === 'price') { const c = Math.round(parseFloat(t.value.replace(',', '.')) * 100); if (c > 0 && c < 100000) { patchProd(id, { priceInCents: c }); toast('Preis gespeichert: ' + eur(c)); } else toast('Ungültiger Preis.', 'info'); t.value = (prod(id).priceInCents / 100).toFixed(2).replace('.', ','); }
      }
      if (t.id === 'fCountry') { F.country = t.value; renderGrid(); }
      if (t.id === 'fSort') { F.sort = t.value; renderGrid(); }
    });
    document.addEventListener('input', (e) => {
      const t = e.target;
      if (t.id === 'q') { F.q = t.value; $('#qClr').hidden = !t.value; renderGrid(); }
      if (t.id === 'fPrice') { F.max = +t.value; $('#fPriceO').textContent = eur(F.max); renderGrid(); }
      if (t.id === 'sq') renderSearch();
      if (t.id === 'rgPw') pwMeter();
      if (t.id === 'coName') { CO.name = t.value; const b = $('#toSum'); if (b) b.disabled = !(CO.time && t.value.trim()); }
      if (t.id === 'mxCustom') { const v = Math.round(parseFloat(t.value.replace(',', '.')) * 100); if (v >= 500 && v <= 10000) { MX.budget = v; } $$('#mxBudget [data-b]').forEach((b) => b.setAttribute('aria-checked', String(!t.value && +b.dataset.b === MX.budget))); }
    });
    document.addEventListener('submit', (e) => {
      const f = e.target;
      if (f.id === 'formLogin') return doLogin(e);
      if (f.id === 'formReg') return doReg(e);
      e.preventDefault();
      if (f.id === 'codeForm') {
        const raw = $('#codeIn').value.trim().toUpperCase().replace(/\s+/g, ''), code = raw.startsWith('DOM-') ? raw : 'DOM-' + raw.replace(/^DOM/, '');
        const o = S.orders.find((x) => x.code === code), res = $('#codeRes');
        if (!raw) { res.textContent = 'Bitte einen Abholcode eingeben.'; return; }
        if (!o) { hit = null; res.style.color = 'var(--cherry-d)'; res.textContent = 'Kein Treffer für ' + code + '.'; return; }
        hit = o.id; AF = 'all'; renderAdmin();
        const r2 = $('#codeRes'); r2.style.color = '#138A4B'; r2.textContent = '✓ Gültig: ' + o.id + ' · ' + o.name + ' · ' + STATUS[o.status] + ' · ' + eur(o.totals.total);
        $('#codeIn').value = code; const el = $('#ao-' + o.id); if (el) el.scrollIntoView({ block: 'center', behavior: RM() ? 'auto' : 'smooth' });
      }
      if (f.id === 'addProd') {
        const d = Object.fromEntries(new FormData(f)), pc = Math.round(parseFloat(String(d.price).replace(',', '.')) * 100), st = parseInt(d.stock, 10), err = $('#apErr');
        if (String(d.name).trim().length < 2) { err.textContent = 'Bitte einen Namen eingeben.'; return; }
        if (!(pc > 0 && pc < 100000)) { err.textContent = 'Bitte einen gültigen Preis eingeben.'; return; }
        if (!(st >= 0 && st < 10000)) { err.textContent = 'Bitte einen gültigen Bestand eingeben.'; return; }
        const name = String(d.name).trim().slice(0, 40), words = name.toUpperCase().split(/\s+/);
        const typ = d.category === 'drinks' ? 'can' : d.category === 'snacks' ? 'bag' : 'pouch';
        const ill = { type: typ, c1: d.color, c2: '#FFFFFF', motif: d.motif, label: [words[0].slice(0, 12), words.slice(1).join(' ').slice(0, 14) || 'DROPS'], gum: 'bites', g: [d.color, '#FFDC45'], ink: d.color === '#FFDC45' ? '#220E18' : '#FFFFFF' };
        if (typ === 'pouch') ill.ink = '#220E18';
        S.custom.push({ id: 'c-' + Date.now().toString(36), name, category: d.category, country: String(d.country).trim().slice(0, 24) || 'International', description: 'Neu im Sortiment am Dom.', priceInCents: pc, depositInCents: d.category === 'drinks' ? 25 : 0, weight: d.category === 'drinks' ? '330 ml' : '100 g', flavor: 'Neu', color: '#FFF1C2', illustration: ill, stock: st, isNew: true, isFeatured: false, tags: [], active: true });
        dirty(); save(); emit('products', 'grid'); toast(name + ' angelegt – jetzt im Shop sichtbar.'); renderAdmin();
      }
      if (f.id === 'profForm') {
        const u = user(), n = $('#pfName').value.trim(), m = $('#pfMail').value.trim().toLowerCase(), tel = $('#pfTel').value.trim(), err = $('#pfErr');
        if (n.length < 2) { err.textContent = 'Bitte deinen Namen eingeben.'; return; }
        if (!MAIL.test(m)) { err.textContent = 'Bitte eine gültige E-Mail-Adresse eingeben.'; return; }
        if (S.users.some((x) => x.email === m && x.id !== u.id)) { err.textContent = 'Diese E-Mail wird schon verwendet.'; return; }
        Object.assign(u, { name: n, email: m, phone: tel }); save(); emit('user', 'club'); renderAccount(); toast('Profil gespeichert.');
      }
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'sq') { e.preventDefault(); const s = $('[data-sall]'); if (s) s.click(); } if (e.key === 'Enter' && e.target.id === 'q') e.target.blur(); });
    $('#btnFilter').addEventListener('click', () => { const f = $('#filters'), o = f.hidden; f.hidden = !o; $('#btnFilter').setAttribute('aria-expanded', String(o)); });
    $('#fReset').addEventListener('click', () => resetFilters(false));
    $('#qClr').addEventListener('click', () => { $('#q').value = ''; F.q = ''; $('#qClr').hidden = true; renderGrid(); $('#q').focus(); });
    $('#car').addEventListener('scroll', carProg, { passive: true });
    $('#dlgAdm').addEventListener('close', () => { if (S.club.pendingAnim) setTimeout(() => go('club'), 300); });
    $('#dlgAuth').addEventListener('close', () => { Liq.stop(); });
    addEventListener('resize', () => { if ($('#dlgAuth').open) Liq.redraw(); carProg(); }, { passive: true });
    $$('[data-route]').forEach((a) => (a.href = ROUTE));
  }
  function go(id) {
    const el = id === 'top' ? document.body : $('#' + id); if (!el) return;
    if (id === 'top') scrollTo({ top: 0, behavior: RM() ? 'auto' : 'smooth' }); else el.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' });
  }

  /* ---------- Scroll: Header, aktive Sektion, Reveals ---------- */
  function scrollUI() {
    const hdr = $('#hdr'), bar = $('#shopBar');
    let tick = false;
    const onS = () => { tick = false; const y = scrollY; hdr.classList.toggle('sc', y > 12); const r = bar.getBoundingClientRect(); bar.classList.toggle('stuck', r.top <= 80 && $('#shop').getBoundingClientRect().bottom > 200); };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onS); } }, { passive: true }); onS();
    const secs = ['top', 'shop', 'neu', 'mix', 'club', 'wunsch', 'standort'].map((id) => $('#' + id));
    const io = new IntersectionObserver((en) => {
      en.forEach((x) => { if (!x.isIntersecting) return; const id = x.target.id;
        $$('.hdr-nav a').forEach((a) => a.setAttribute('aria-current', String(a.dataset.nav === id)));
        const map = { top: 'top', shop: 'shop', neu: 'shop', mix: 'mix', club: 'club', wunsch: 'club', standort: 'club' };
        $$('.bn[data-go]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.go === map[id])));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach((s) => s && io.observe(s));
    const rv = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); rv.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    $$('[data-rv]').forEach((el) => rv.observe(el));
  }

  /* ---------- Rendering-Abonnements ---------- */
  on('cart', renderChrome); on('cart', syncCards); on('cart', renderClub);
  on('favs', renderChrome); on('favs', syncCards); on('favs', renderCats);
  on('grid', renderGrid); on('grid', renderCats);
  on('products', renderCar); on('products', renderDomMix); on('products', renderCountries);
  on('orders', renderClub); on('orders', () => { if ($('#dlgCart').open && CO.step === 4) renderCart(); if ($('#dlgAcct').open) renderAccount(); if ($('#dlgAdm').open) renderAdmin(); });
  on('club', renderClub); on('user', renderChrome); on('user', () => { if ($('#dlgAcct').open) renderAccount(); });
  on('all', () => { renderCats(); renderGrid(); renderCar(); renderDomMix(); renderCountries(); renderChrome(); renderClub(); renderVote(); renderSaved(); syncCards(); });

  /* ---------- Start ---------- */
  function init() {
    icons();
    $('#logoTop').innerHTML = ART.logo(); $('#admLogo').innerHTML = ART.logo(); $('#liqBrand').innerHTML = ART.logo({ bg: '#FFF8EC', fg: '#D91E3A' });
    $('#ticker').innerHTML = (() => { const w = ['American Candy', 'Japan & Korea', 'Exotic Drinks', 'Chips & Snacks', 'Sauer', 'Scharf', 'Click & Collect am Dom']; const s = w.map((x) => `<span>${esc(x)}${ART.SP}</span>`).join(''); return s + s; })();
    intro();
    renderHero(); heroInput();
    renderCats(); renderCountries(); renderGrid(); renderCar(); renderMixCtl(); renderMix(); renderDomMix(); renderSaved(); renderClub(); tilt(); renderVote(); renderMap();
    renderChrome(); lastElig = totals().eligible;
    wireDialogs(); events(); scrollUI();
    if (location.hash === '#laden') openAdmin();
  }
  window.DD = { price, selfTest, state: () => S, add, qtyOf, setStatus, completeOrder, slotsFor, products, placeOrder, buildMix };
  init();
})();
