/* ==========================================================================
   SÖMMERDA DRINKS · Kern
   Hilfsfunktionen · Icons · Persistenz · zentraler State · Preise · Bestand
   Bestellungen · Club · Event-Bus
   ========================================================================== */
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const mq = (q) => matchMedia(q).matches;
const RM = () => mq('(prefers-reduced-motion: reduce)') || document.documentElement.classList.contains('rm');
const desk = () => mq('(min-width: 860px)');
const wide = () => mq('(min-width: 1024px)');
const fine = () => mq('(hover: hover) and (pointer: fine)');
const EUR_F = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }), NUM_F = new Intl.NumberFormat('de-DE');
const eur = (c) => EUR_F.format(c / 100);
const num = (n) => NUM_F.format(Math.round(n));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const first = (n) => String(n || '').trim().split(/\s+/)[0] || '';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const int = (v, d = 0) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? n : d; };
const MAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const CATL = { candy: 'Candy', drinks: 'Drinks', snacks: 'Snacks', vape: 'Vape · 18+' };
const PAGES = ['entdecken', 'shop', 'punkte', 'club', 'profil'];
const PAGE_L = ['Entdecken', 'Shop', 'Mix Studio', 'Club', 'Mein Bereich'];
const ACC = ['#D91E3A', '#E07A00', '#E3A300', '#8A4DFF', '#1F8F55'];
const OPEN = ['new', 'accepted', 'preparing', 'ready'];
const STATUS = { new: 'Neu', accepted: 'Angenommen', preparing: 'In Vorbereitung', ready: 'Abholbereit', done: 'Abgeschlossen', cancelled: 'Storniert' };
const NEXT = { new: ['accepted', 'cancelled'], accepted: ['preparing', 'cancelled'], preparing: ['ready', 'cancelled'], ready: ['done', 'cancelled'] };
const TRACK = ['Bestellt', 'In Vorbereitung', 'Abholbereit', 'Abgeholt'];
const trackIdx = (s) => ({ new: 0, accepted: 0, preparing: 1, ready: 2, done: 3 }[s] ?? -1);
const DAY = 864e5;

/* ---------- Icons ---------- */
const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  search: I('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
  heart: I('<path d="M12 20s-7.5-4.6-9.2-9.3C1.6 7.2 3.9 4 7.3 4c2 0 3.6 1.1 4.7 2.7C13.1 5.1 14.7 4 16.7 4c3.4 0 5.7 3.2 4.5 6.7C19.5 15.4 12 20 12 20z"/>'),
  user: I('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.2-4 4.3-6 8-6s6.8 2 8 6"/>'),
  users: I('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.9-3.6 3.4-5.5 6.5-5.5s5.6 1.9 6.5 5.5"/><path d="M16 4.6a3.4 3.4 0 0 1 0 6.8M18 14.8c2 .8 3.2 2.6 3.6 5.2"/>'),
  bag: I('<path d="M5 8h14l-1 12.2a1 1 0 0 1-1 .8H7a1 1 0 0 1-1-.8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>'),
  pin: I('<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  arrow: I('<path d="M5 12h14M13 6l6 6-6 6"/>'), arrowL: I('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  star: I('<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1-4.5-4.2 6.1-.8z"/>'),
  chevL: I('<path d="M15 5l-7 7 7 7"/>'), chevR: I('<path d="M9 5l7 7-7 7"/>'), chevD: I('<path d="M5 9l7 7 7-7"/>'),
  info: I('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.5"/>'), x: I('<path d="M6 6l12 12M18 6L6 18"/>'),
  sliders: I('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
  sparkle: I('<path d="M12 3c.8 4.4 3.6 7.2 8 8-4.4.8-7.2 3.6-8 8-.8-4.4-3.6-7.2-8-8 4.4-.8 7.2-3.6 8-8z"/>'),
  check: I('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  gift: I('<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8c-1.5-3.5-6-4-6-1.5S9 8 12 8zm0 0c1.5-3.5 6-4 6-1.5S15 8 12 8z"/>'),
  route: I('<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H16a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h7.5"/>'),
  qr: I('<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/>'),
  clock: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  store: I('<path d="M4 10v10h16V10M3 10l2-6h14l2 6zM9 20v-6h6v6"/>'),
  compass: I('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'),
  grid: I('<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'),
  card: I('<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/>'),
  eye: I('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'),
  receipt: I('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>'),
  box: I('<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>'),
  chart: I('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  gear: I('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'), minus: I('<path d="M5 12h14"/>'),
  trash: I('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  swap: I('<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>'),
  share: I('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>'),
  save: I('<path d="M6 3h10l4 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M8 3v5h7M8 21v-7h8v7"/>'),
  refresh: I('<path d="M20 11a8 8 0 0 0-14.6-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.6 4.5L20 16M20 20v-4h-4"/>'),
  logout: I('<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l-4-4 4-4M6 12h10"/>'),
  rotate: I('<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5"/>'),
  lock: I('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  unlock: I('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>'),
  menu: I('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  bell: I('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>'),
  play: I('<path d="M7 5v14l12-7z"/>'),
  alert: I('<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4M12 17v.5"/>'),
  edit: I('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
  trophy: I('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"/>'),
  crown: I('<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z"/>'),
  flash: I('<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>'),
  camera: I('<path d="M4 8h3.2l1.8-2.6h6l1.8 2.6H20v11H4z"/><circle cx="12" cy="13.2" r="3.6"/>'),
  list: I('<path d="M9 6h11M9 12h11M9 18h11M4 6h.5M4 12h.5M4 18h.5"/>'),
  kanban: I('<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="10" rx="1.5"/><rect x="17" y="4" width="4" height="13" rx="1.5"/>'),
  table: I('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 10v10"/>'),
  euro: I('<path d="M17 6.5A7 7 0 0 0 6.5 12 7 7 0 0 0 17 17.5M4 10.5h9M4 13.5h9"/>'),
  repeat: I('<path d="M17 2l3 3-3 3M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3M20 13v2a4 4 0 0 1-4 4H4"/>'),
  tag: I('<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="8" cy="8" r="1.6"/>'),
  cal: I('<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>')
};
const PIN = '<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M24 54s20-17.6 20-32A20 20 0 0 0 4 22c0 14.4 20 32 20 32z" fill="#D91E3A" stroke="#220E18" stroke-width="2.6"/><circle cx="24" cy="22" r="9" fill="#FFF8EC" stroke="#220E18" stroke-width="2.2"/><path d="M24 15.5l1.9 4.2 4.6.5-3.4 3.1 1 4.5-4.1-2.4-4.1 2.4 1-4.5-3.4-3.1 4.6-.5z" fill="#D91E3A"/></svg>';
function icons(root = document) {
  $$('[data-i]', root).forEach((el) => {
    if (el.dataset.iDone) return; const ic = ICON[el.dataset.i]; if (!ic) return; el.dataset.iDone = 1;
    if (el.tagName === 'I') el.innerHTML = ic; else el.insertAdjacentHTML('afterbegin', ic);
  });
  $$('[data-i-after]', root).forEach((el) => { if (el.dataset.iDone) return; el.dataset.iDone = 1; el.insertAdjacentHTML('beforeend', ICON[el.dataset.iAfter] || ''); });
}

/* ---------- Wortmarke · SÖMMERDA DRINKS mit Candy-Ö und Stern ---------- */
function wordmark(o = {}) {
  const fg = o.fg || '#220E18', id = ART.uid('wm');
  return `<svg viewBox="0 0 246 46" role="img" aria-label="${o.label || 'Sömmerda Drinks'}"><defs><radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FF8BB0"/><stop offset=".45" stop-color="#FF3F6C"/><stop offset="1" stop-color="#C0122F"/></radialGradient></defs>
    <g font-family="Anton,Impact,sans-serif" font-size="34" fill="${fg}">
      <text x="1" y="41" textLength="17" lengthAdjust="spacingAndGlyphs">S</text>
      <circle cx="33" cy="28" r="12.5" fill="url(#${id})" stroke="${fg}" stroke-width="2.2"/>
      <circle cx="27.6" cy="7.6" r="2.7"/><circle cx="38.4" cy="7.6" r="2.7"/>
      <path d="M33 19.6l2.2 5 5.4.5-4.1 3.6 1.2 5.3-4.7-2.8-4.7 2.8 1.2-5.3-4.1-3.6 5.4-.5z" fill="#FFDC45" stroke="${fg}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M25.8 21.4a10.4 10.4 0 0 1 5-3.4" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none" opacity=".7"/>
      <text x="48" y="41" textLength="94" lengthAdjust="spacingAndGlyphs">MMERDA</text>
      <text x="150" y="41" textLength="80" lengthAdjust="spacingAndGlyphs" fill="${o.acc || '#D91E3A'}">DRINKS</text>
    </g>
    <path d="M237 3c.7 4.3 2.7 6.3 7 7-4.3.7-6.3 2.7-7 7-.7-4.3-2.7-6.3-7-7 4.3-.7 6.3-2.7 7-7z" fill="#FFDC45" stroke="${fg}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
}
/* Candy-Swirl für den Mix-Button */
const MIXSVG = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="#FFF8EC"/><path d="M20 20m-12 0a12 12 0 1 1 24 0 9 9 0 1 1-18 0 6 6 0 1 1 12 0 3 3 0 1 1-6 0" fill="none" stroke="#D91E3A" stroke-width="3.6" stroke-linecap="round"/><circle cx="20" cy="20" r="16" fill="none" stroke="#220E18" stroke-width="2.2"/><path d="M11 11.5a12 12 0 0 1 6-3.6" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>';

/* Rabatt-Sticker aus den aktuellen Einstellungen */
function stickerSVG(pct, thr) {
  let d = ''; const N = 14;
  for (let i = 0; i < N * 2; i++) { const a = Math.PI * i / N, r = i % 2 ? 46 : 50; d += (i ? 'L' : 'M') + (60 + Math.cos(a) * r).toFixed(1) + ' ' + (60 + Math.sin(a) * r).toFixed(1); }
  const t = (thr / 100).toLocaleString('de-DE', { maximumFractionDigits: 2 });
  return `<svg viewBox="0 0 120 120" role="img" aria-label="${pct} Prozent bei Abholung ab ${t} Euro"><path d="${d}Z" fill="#FFDC45" stroke="#220E18" stroke-width="2.4" stroke-linejoin="round"/>
    <text x="60" y="56" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="30" fill="#220E18">${pct} %</text>
    <text x="60" y="70" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="10" fill="#D91E3A" letter-spacing=".6">BEI ABHOLUNG</text>
    <text x="60" y="84" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="9.6" fill="#220E18">AB ${t} €</text></svg>`;
}

/* ==========================================================================
   PERSISTENZ · LocalStorage mit In-Memory-Fallback
   ========================================================================== */
const KEY = 'sdrinks.v3', VERSION = 3;
const Store = (() => {
  let ok = true; const mem = {};
  try { const k = '__dd_t'; localStorage.setItem(k, '1'); localStorage.removeItem(k); } catch (e) { ok = false; }
  return {
    ok: () => ok,
    raw(k) { if (ok) { try { return localStorage.getItem(k); } catch (e) { /* weiter */ } } return k in mem ? mem[k] : null; },
    get(k) { const v = this.raw(k); if (v == null) return null; try { return JSON.parse(v); } catch (e) { return null; } },
    set(k, v) { const s = JSON.stringify(v); mem[k] = s; if (ok) { try { localStorage.setItem(k, s); } catch (e) { ok = false; } } return s; },
    del(k) { delete mem[k]; if (ok) { try { localStorage.removeItem(k); } catch (e) { /* ignorieren */ } } }
  };
})();

/* ==========================================================================
   STATE · zentral, versioniert, validiert
   ========================================================================== */
const ALLP = CATALOG.concat(VAPE);
const base = (id) => ALLP.find((p) => p.id === id);
const SEED_STOCK = { 'melon-soda': 24, 'honey-butter-chips': 6, 'korean-strawberry-soda': 9, 'wasabi-crunch': 7, 'sour-apple-cubes': 8 };
const SKU_C = { candy: 'CA', drinks: 'DR', snacks: 'SN', vape: 'VP' };
function defaultSettings() {
  return { name: 'Sömmerda Drinks', address: 'Sömmerda · genaue Adresse folgt', hours: 'Mo–Sa 12–20 Uhr', open: 720, close: 1200, prep: 20, pct: 10, threshold: 1500, stampMin: 1000, stampsReq: 6, rewardMax: 300, goalRev: 50000, goalPick: 28 };
}
/* Uhrzeit "17:30" für heute in Europe/Berlin (Demo-Zeitstempel) */
let BERLIN_F = null;
/* Intl.formatToParts ist teuer (Händler-Übersicht ruft das hundertfach): Ergebnis pro Minute merken */
const BERLIN_C = new Map();
function berlin(d = new Date()) {
  const k = Math.floor(d.getTime() / 60000), c = BERLIN_C.get(k);
  if (c) return { date: c.date, min: c.min };
  const f = BERLIN_F || (BERLIN_F = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }));
  const o = {}; f.formatToParts(d).forEach((x) => (o[x.type] = x.value));
  const r = { date: `${o.year}-${o.month}-${o.day}`, min: (+o.hour % 24) * 60 + +o.minute };
  if (BERLIN_C.size > 4000) BERLIN_C.clear();
  BERLIN_C.set(k, r); return { date: r.date, min: r.min };
}
const todayISO = () => berlin().date;
/* Aktionen: Prozent-Rabatt auf ein Produkt für einen Zeitraum (Tage inklusive, Europe/Berlin).
   Regel: nie für Vape-Produkte (18+) – geprüft beim Anlegen, beim Laden und im Selbsttest. */
const ISO = /^\d{4}-\d\d-\d\d$/;
const promoOk = (x, p) => !!(x && p && !p.adult && p.category !== 'vape' && Number.isInteger(x.pct) && x.pct >= 1 && x.pct <= 50 && ISO.test(x.from) && ISO.test(x.to) && x.from <= x.to);
const promoOn = (x, d = todayISO()) => x.from <= d && d <= x.to;
const salePrice = (c, pct) => c - Math.floor((c * pct + 50) / 100);
const addDays = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
/* Minuten-Raster für Benachrichtigungen (vor dem Laden des Zustands definiert) */
const MIN = 60000;
const nowMin = () => Math.floor(Date.now() / MIN) * MIN;
const hm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
function mkLines(spec) { return spec.map(([id, qty]) => { const p = base(id); return { id, name: p.name, qty, price: p.priceInCents, dep: p.depositInCents }; }); }
function seedOrders(set) {
  const now = Date.now(), d = todayISO();
  const mk = (code, cust, name, spec, status, time, agoMin) => {
    const lines = mkLines(spec), totals = price(lines, set);
    const flow = ['new', 'accepted', 'preparing', 'ready', 'done'], k = flow.indexOf(status);
    const history = flow.slice(0, k + 1).map((s, i) => ({ s, t: now - (agoMin - i * 6) * 60000 }));
    return { id: code, code, cust, name, lines, reward: null, totals, snap: { pct: set.pct, threshold: set.threshold }, pickup: { date: d, time, label: 'Heute ' + time }, status, history, createdAt: now - agoMin * 60000, stamp: status === 'done', src: 'seed' };
  };
  return [
    mk('SD-4827', 'c-darius', 'Darius', [['melon-soda', 1], ['sour-ribbons', 1], ['peach-rings', 1], ['corn-bites', 1], ['chili-crunch', 1]], 'preparing', '17:30', 34),
    mk('SD-4828', 'c-sophie', 'Sophie', [['melon-soda', 1], ['berry-clouds', 1], ['strawberry-twists', 1], ['honey-butter-chips', 1]], 'ready', '16:45', 52),
    mk('SD-4829', 'c-leon', 'Leon', [['melon-soda', 1], ['flaming-nachos', 1], ['blue-raspberry-gummies', 1], ['grape-pop', 2], ['corn-bites', 1], ['rainbow-candy', 1]], 'new', '18:00', 6),
    mk('SD-4830', 'c-mia', 'Mia', [['japanese-peach-soda', 1], ['watermelon-bites', 1], ['sweet-potato-crisps', 1]], 'done', '15:30', 140),
    mk('SD-4831', 'c-max', 'Max', [['bbq-monster-chips', 1], ['lemon-fizz', 2], ['sour-ribbons', 1], ['peach-rings', 1], ['wasabi-crunch', 1]], 'preparing', '17:15', 21)
  ];
}
const NAMED = [
  { id: 'c-darius', name: 'Darius', no: '4711 0827', stamps: 4, joined: 410, favs: ['melon-soda', 'sour-ribbons', 'chili-crunch'] },
  { id: 'c-sophie', name: 'Sophie', no: '4711 0312', stamps: 5, joined: 380, favs: ['berry-clouds', 'strawberry-twists'] },
  { id: 'c-leon', name: 'Leon', no: '4711 1290', stamps: 2, joined: 120, favs: ['flaming-nachos', 'grape-pop'] },
  { id: 'c-mia', name: 'Mia', no: '4711 0098', stamps: 6, joined: 460, favs: ['japanese-peach-soda', 'watermelon-bites'] },
  { id: 'c-max', name: 'Max', no: '4711 2044', stamps: 3, joined: 75, favs: ['bbq-monster-chips', 'lemon-fizz'] }
];
function defaults() {
  const set = defaultSettings();
  return {
    v: VERSION, settings: set, prod: {}, custom: [], cart: [], reward: null, favs: ['melon-soda', 'peach-rings'],
    orders: seedOrders(set), cust: NAMED.map((c) => Object.assign({ rewards: 0, log: [] }, c, { favs: c.favs.slice() })), cadj: {},
    me: 'c-darius', mixes: [], searchHist: [], log: [], notifs: [{ id: 'n0', t: Date.now() - 6 * 60000, ic: 'receipt', txt: 'Neue Abholung · SD-4829', sub: 'Leon · 7 Produkte', read: false }],
    seq: 5841, users: [], session: null, promos: [], votes: {}, pending: 0, demo: null, plog: {}, mute: {}, wb: {},
    vouchers: [{ id: 'RW-SEED-MIA', cust: 'c-mia', src: 'seed', at: Date.now() - 86400000 * 3, status: 'available', item: null, order: null, celebrated: true }],
    ui: { hintSeen: false, page: 0, rm: false, notify: true, haptic: false, adult: false }
  };
}
function validate(s) {
  const d = defaults();
  if (!s || typeof s !== 'object' || s.v !== VERSION) { kkInit(d); d.orders.forEach((x) => msgInit(x, d)); return d; }
  const o = Object.assign({}, d, s);
  o.settings = Object.assign({}, d.settings, s.settings || {});
  const st = o.settings;
  st.pct = clamp(int(st.pct, 10), 0, 50); st.threshold = clamp(int(st.threshold, 1500), 0, 100000); st.stampMin = clamp(int(st.stampMin, 1000), 0, 100000);
  st.stampsReq = clamp(int(st.stampsReq, 6), 2, 12); st.rewardMax = clamp(int(st.rewardMax, 300), 0, 5000); st.prep = clamp(int(st.prep, 20), 0, 240);
  st.goalRev = clamp(int(st.goalRev, 50000), 1000, 1000000); st.goalPick = clamp(int(st.goalPick, 28), 1, 500);
  st.open = clamp(int(st.open, 720), 0, 1410); st.close = clamp(int(st.close, 1200), st.open + 30, 1439);
  ['prod', 'cadj', 'votes', 'ui', 'plog', 'mute', 'wb'].forEach((k) => { if (!o[k] || typeof o[k] !== 'object' || Array.isArray(o[k])) o[k] = d[k]; });
  o.ui = Object.assign({}, d.ui, o.ui);
  ['custom', 'cart', 'favs', 'orders', 'cust', 'mixes', 'searchHist', 'log', 'notifs', 'users', 'vouchers', 'promos'].forEach((k) => { if (!Array.isArray(o[k])) o[k] = d[k]; });
  o.orders = o.orders.filter((x) => x && x.id && Array.isArray(x.lines) && STATUS[x.status]);
  o.cart = o.cart.filter((l) => l && typeof l.id === 'string').map((l) => ({ id: l.id, qty: clamp(int(l.qty, 1), 1, 99) }));
  o.vouchers = o.vouchers.filter((v) => v && typeof v.id === 'string' && typeof v.cust === 'string' && ['available', 'reserved', 'redeemed'].includes(v.status));
  /* Migration: volle Karte ohne Gutschein (ältere Stände) → Gutschein nachtragen, ohne erneute Celebration */
  (o.cust || []).forEach((c) => { if (c && c.stamps >= st.stampsReq && !o.vouchers.some((v) => v.cust === c.id && v.status !== 'redeemed')) o.vouchers.push({ id: 'RW-MIG-' + c.id, cust: c.id, src: 'migration', at: Date.now(), status: 'available', item: null, order: null, celebrated: true }); });
  /* Reservierte Gutscheine ohne offene Bestellung wieder freigeben */
  o.vouchers.forEach((v) => { if (v.status === 'reserved') { const ord = o.orders.find((x) => x.id === v.order); if (!ord || ord.status === 'cancelled') { v.status = 'available'; v.order = null; } else if (ord.status === 'done') v.status = 'redeemed'; } });
  if (o.reward && !o.vouchers.some((v) => v.cust === o.me && v.status === 'available')) o.reward = null;
  /* Aktionen: nur gültige, nie für Vapes (18+) */
  o.promos = o.promos.filter((x) => promoOk(x, base(x && x.pid) || o.custom.find((c) => c && c.id === x.pid))).slice(0, 40);
  o.favs = o.favs.filter((x) => typeof x === 'string');
  if (!o.cust.some((c) => c.id === o.me)) o.me = 'c-darius';
  if (!o.cust.length) o.cust = d.cust;
  o.seq = Math.max(int(o.seq, 5841), 5841);
  /* Produktfotos nur als echte Bild-data-URL zulassen */
  Object.keys(o.prod).forEach((k) => { const x = o.prod[k]; if (x && x.img != null && !okImg(x.img)) delete x.img; });
  Object.keys(o.plog).forEach((k) => { if (!Array.isArray(o.plog[k])) delete o.plog[k]; });
  o.orders.forEach((x) => msgInit(x, o));
  kkInit(o);
  return o;
}
const okImg = (v) => typeof v === 'string' && v.length < 400000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
/* Kronkorken-Konto anlegen bzw. prüfen. Erstbefüllung: Willkommensbonus + Abholungen aus den (Demo-)Bestellungen */
function kkInit(s) {
  const k = s.kk && typeof s.kk === 'object' && !Array.isArray(s.kk) ? s.kk : {};
  s.kk = { led: Array.isArray(k.led) ? k.led.filter((e) => e && Number.isFinite(e.p) && Number.isFinite(e.t)) : [], opt: !!k.opt, nick: typeof k.nick === 'string' ? k.nick.slice(0, 16) : '',
    miss: k.miss && typeof k.miss === 'object' ? k.miss : {}, rw: Array.isArray(k.rw) ? k.rw.filter((v) => v && typeof v.id === 'string') : [], draws: k.draws && typeof k.draws === 'object' ? k.draws : {},
    free: k.free && typeof k.free === 'object' ? k.free : {}, pop: 0, init: !!k.init };
  if (!s.kk.init) {
    const mine = (s.orders || []).filter((o) => o.cust === s.me && o.status === 'done');
    const t0 = Math.min(Date.now() - 86400000 * 40, ...mine.map((o) => o.createdAt || Date.now()));
    s.kk.led.push({ id: 'k-welcome', t: t0, p: 50, why: 'Willkommensbonus', k: 'bonus', ref: null });
    mine.forEach((o) => { const p = Math.max(0, Math.floor((o.totals ? o.totals.eligible : 0) / 10)); if (p > 0) s.kk.led.push({ id: 'k-' + o.id, t: o.createdAt || Date.now(), p, why: 'Abholung ' + o.code, k: 'order', ref: o.id }); });
    s.kk.init = true;
  }
}
function migrate() {
  const old = Store.get('domdrops.v2'), s = defaults();
  if (old && typeof old === 'object') {
    if (Array.isArray(old.favs)) s.favs = old.favs.filter((id) => base(id));
    if (Array.isArray(old.cart)) s.cart = old.cart.filter((l) => l && base(l.id)).map((l) => ({ id: l.id, qty: clamp(int(l.qty, 1), 1, 20) }));
    if (Array.isArray(old.users)) s.users = old.users.filter((u) => u && u.email && u.hash);
  }
  kkInit(s);
  return s;
}
let sandbox = false;
let S = (() => { const raw = Store.get(KEY); return raw ? validate(raw) : migrate(); })();
const save = () => { if (!sandbox) Store.set(KEY, S); };
/* Rückgängig: kompletten Zustand aus Schnappschuss wiederherstellen (Objekt-Identität von S bleibt) */
function restoreState(json) { const o = JSON.parse(json); Object.keys(S).forEach((k) => delete S[k]); Object.assign(S, o); save(); }
const user = () => S.users.find((u) => u.id === S.session) || null;

/* ---------- Event-Bus (gebündelt pro Frame) ---------- */
const subs = {}; const pend = new Set(); let rafE = 0;
const on = (e, f) => (subs[e] = subs[e] || []).push(f);
function emit(...evs) { evs.forEach((e) => pend.add(e)); if (!rafE) rafE = requestAnimationFrame(flush); }
function flush() { rafE = 0; const done = new Set(), evs = Array.from(pend); pend.clear(); evs.forEach((e) => (subs[e] || []).forEach((f) => { if (!done.has(f)) { done.add(f); try { f(); } catch (err) { console.error(err); } } })); }
const commit = (...evs) => { save(); emit(...evs); };

/* ==========================================================================
   PRODUKTE · Basiskatalog + Händler-Overrides + eigene Produkte
   ========================================================================== */
let _P = null, _PD = '';
const dirty = () => { _P = null; };
function products() {
  const td = todayISO(); if (_P && _PD === td) return _P; _PD = td;
  const list = ALLP.map((p, i) => Object.assign({}, p, {
    sku: 'DD-' + SKU_C[p.category] + '-' + String(101 + i), stock: SEED_STOCK[p.id] ?? p.stock, min: p.category === 'drinks' ? 10 : p.category === 'vape' ? 4 : 8,
    cost: Math.round(p.priceInCents * .52), custom: false
  }, S.prod[p.id] || {}));
  S.custom.forEach((c) => list.push(Object.assign({}, c, S.prod[c.id] || {}, { custom: true })));
  list.forEach((p) => { p.list = p.priceInCents; const x = !p.adult && (S.promos || []).find((q) => q.pid === p.id && promoOn(q, td)); if (x) { p.promo = x; p.priceInCents = salePrice(p.list, x.pct); } });
  return (_P = list);
}
const prod = (id) => products().find((p) => p.id === id);
const live = () => products().filter((p) => p.active);
/* Kundensicht: Vape (18+) ist sichtbar; in die Tüte erst nach Selbstauskunft, Abgabe nur nach Ausweiskontrolle.
   Nicht beworben: keine Vapes auf Entdecken, in Vorschlägen, Smart-Picks oder im Mix Studio. */
const shopLive = () => live();
const adultLive = () => live().filter((p) => p.adult);
const promoLive = () => live().filter((p) => !p.adult);
function setProd(id, patch) { S.prod[id] = Object.assign({}, S.prod[id] || {}, patch); dirty(); }
/* Reservierung: abgeleitet aus offenen Bestellungen → konsistent per Konstruktion */
function reservedMap() {
  const m = {};
  S.orders.forEach((o) => { if (!OPEN.includes(o.status)) return; o.lines.forEach((l) => (m[l.id] = (m[l.id] || 0) + l.qty)); if (o.reward) m[o.reward.id] = (m[o.reward.id] || 0) + 1; });
  return m;
}
const reserved = (id) => reservedMap()[id] || 0;
const avail = (id) => { const p = prod(id); return p ? Math.max(0, p.stock - reserved(id)) : 0; };
const isLow = (p, r) => p.active && Math.max(0, p.stock - (r ? r[p.id] || 0 : reserved(p.id))) <= p.min;
function lowList() { const r = reservedMap(); return products().filter((p) => isLow(p, r)); }

/* ==========================================================================
   PREISE · ausschließlich Cent-Integer
   10 % ab Schwelle (Warenwert), Pfand nie rabattiert, kein Doppelrabatt
   ========================================================================== */
function price(lines, set = S.settings) {
  let sub = 0, dep = 0, items = 0;
  let ex = 0;   // ausgeschlossene Positionen (Vape 18+): zählen zum Preis, aber nicht zu Rabatt und Stempel
  lines.forEach((l) => { const q = Math.max(0, int(l.qty)); sub += int(l.price) * q; dep += int(l.dep) * q; items += q; if (l.ex) ex += int(l.price) * q; });
  const base = sub - ex;
  const discount = set.pct > 0 && base >= set.threshold && base > 0 ? Math.floor((base * set.pct + 50) / 100) : 0;
  return { sub, dep, discount, total: sub - discount + dep, eligible: base - discount, items, ex, pct: set.pct, threshold: set.threshold };
}
const cartLines = () => S.cart.map((l) => { const p = prod(l.id); return p && p.active ? { id: p.id, name: p.name, qty: l.qty, price: p.priceInCents, dep: p.depositInCents, ex: !!p.adult } : null; }).filter(Boolean);
const cartAdult = () => S.cart.some((l) => { const p = prod(l.id); return p && p.adult; });
const totals = () => price(cartLines());
const cartCount = () => S.cart.reduce((a, l) => a + l.qty, 0) + (S.reward ? 1 : 0);
function progMsg(t, set = S.settings) {
  if (!t.items) return ['Deine Tüte ist noch leer.', 'Ab ' + eur(set.threshold) + ' Warenwert gibt’s ' + set.pct + ' % bei Abholung.'];
  if (!set.pct) return ['Abholung im Laden – bezahlt wird vor Ort.', ''];
  if (t.discount) return ['Du sparst heute ' + eur(t.discount) + '.', set.pct + ' % Abholrabatt aktiv · Pfand wird nicht rabattiert.'];
  return ['Noch ' + eur(set.threshold - (t.sub - (t.ex || 0))) + ' bis zu ' + set.pct + ' % Rabatt.', 'Rabatt gilt auf den Warenwert, nicht aufs Pfand.'];
}

/* ---------- Warenkorb ---------- */
const qtyOf = (id) => { const l = S.cart.find((x) => x.id === id); return l ? l.qty : 0; };
function setQty(id, q) {
  const p = prod(id); if (!p) return false;
  q = clamp(int(q), 0, Math.max(0, Math.min(avail(id) - (S.reward === id ? 1 : 0), 99)));
  const i = S.cart.findIndex((l) => l.id === id);
  if (q <= 0) { if (i > -1) S.cart.splice(i, 1); } else if (i > -1) S.cart[i].qty = q; else S.cart.push({ id, qty: q });
  commit('cart'); return true;
}
function add(id, n = 1) {
  const p = prod(id); if (!p || !p.active) return 0;
  const before = qtyOf(id); setQty(id, before + n); const got = qtyOf(id) - before;
  if (got < n) toast(got ? 'Nur noch ' + avail(id) + ' verfügbar.' : p.name + ' ist gerade nicht mehr verfügbar.', 'info');
  return got;
}
function addMany(lines, replace) {
  if (replace) S.cart = [];
  let miss = 0;
  lines.forEach((l) => { const p = prod(l.id); if (!p || !p.active) { miss += l.qty; return; } const want = qtyOf(l.id) + l.qty; const can = Math.min(want, avail(l.id) - (S.reward === l.id ? 1 : 0)); const i = S.cart.findIndex((x) => x.id === l.id); if (can <= 0) { miss += l.qty; return; } miss += want - can; if (i > -1) S.cart[i].qty = can; else S.cart.push({ id: l.id, qty: can }); });
  commit('cart'); return miss;
}
function toggleFav(id) { const i = S.favs.indexOf(id); if (i > -1) S.favs.splice(i, 1); else S.favs.push(id); commit('favs'); return i < 0; }

/* ==========================================================================
   CLUB · Stempel nur nach bestätigter Abholung, je Bestellung höchstens einer
   ========================================================================== */
const cust = (id) => custs().find((c) => c.id === id) || null;
const me = () => S.cust.find((c) => c.id === S.me) || S.cust[0];
const meName = () => { const u = user(); return u ? first(u.name) : me().name; };
/* ---------- Gutscheine: Erzeugung, Stempelstand, Anzeige und Einlösung sind getrennt ---------- */
const vouchersOf = (cid) => S.vouchers.filter((v) => v.cust === cid);
const openVoucher = (cid = S.me) => S.vouchers.find((v) => v.cust === cid && v.status === 'available') || null;
/* Erzeugt höchstens einen Gutschein je Quelle (Bestell-ID) – idempotent */
function issueVoucher(cid, src) {
  if (S.vouchers.some((v) => v.src === src && v.cust === cid)) return null;
  if (S.vouchers.some((v) => v.cust === cid && v.status !== 'redeemed')) return null;
  const v = { id: 'RW-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase(), cust: cid, src, at: Date.now(), status: 'available', item: null, order: null, celebrated: cid !== S.me };
  S.vouchers.push(v); addLog('Gutschein ' + v.id + ' für ' + ((S.cust.find((c) => c.id === cid) || {}).name || cid) + ' erzeugt (Quelle ' + src + ')', 'System');
  return v;
}
const celebrationDue = () => S.vouchers.find((v) => v.cust === S.me && v.status === 'available' && !v.celebrated) || null;
function rewardState() {
  const m = me(), req = S.settings.stampsReq, v = openVoucher();
  return { full: !!v, voucher: v, stamps: m.stamps, req, chosen: S.reward ? prod(S.reward) : null, opts: REWARDS.map(prod).filter((p) => p && p.active && p.priceInCents <= S.settings.rewardMax && avail(p.id) > qtyOf(p.id)) };
}
function rewardOptions() { return REWARDS.map(prod).filter((p) => p && p.priceInCents <= S.settings.rewardMax); }
function chooseReward(id) {
  const rs = rewardState(); if (!rs.full) return false;
  if (S.reward === id) { S.reward = null; commit('cart', 'club'); return true; }
  if (!rs.opts.some((p) => p.id === id)) return false;
  S.reward = id; commit('cart', 'club'); return true;
}
function addLog(txt, who) { S.log.unshift({ t: Date.now(), txt, who: who || 'Händler-Demo' }); S.log = S.log.slice(0, 80); }
function notify(txt, sub, ic = 'receipt', k, id) { S.notifs.unshift({ id: id || 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t: Date.now(), txt, sub, ic, k, read: false }); S.notifs = S.notifs.slice(0, 30); }

/* ==========================================================================
   BESTELLUNGEN · Zustandsautomat, idempotent
   ========================================================================== */
const order = (id) => S.orders.find((o) => o.id === id || o.code === id);
function newCode() { let c; do { S.seq += 1; c = 'SD-' + S.seq; } while (S.orders.some((o) => o.code === c)); return c; }
/* Reserviert Bestand und legt eine Bestellung an. Wirft bei ungültigem Zustand. */
function placeOrder({ lines, reward, pickup, name, custId, src = 'shop', code }) {
  const clean = lines.map((l) => ({ id: l.id, qty: clamp(int(l.qty), 0, 99) })).filter((l) => l.qty > 0);
  if (!clean.length && !reward) throw new Error('empty');
  const need = {}; clean.forEach((l) => (need[l.id] = (need[l.id] || 0) + l.qty)); if (reward) need[reward] = (need[reward] || 0) + 1;
  for (const id in need) { const p = prod(id); if (!p || !p.active) throw new Error('inactive:' + id); if (avail(id) < need[id]) throw new Error('stock:' + id); }
  const L = clean.map((l) => { const p = prod(l.id); return { id: p.id, name: p.name, qty: l.qty, price: p.priceInCents, dep: p.depositInCents, ex: !!p.adult }; });
  const t = price(L), now = Date.now(), c = code && !S.orders.some((o) => o.code === code) ? code : newCode();
  const rp = reward ? prod(reward) : null;
  const vch = rp ? openVoucher(custId || S.me) : null;
  if (rp && !vch) throw new Error('voucher');
  if (rp && !rewardOptions().some((p) => p.id === rp.id)) throw new Error('voucher');
  const o = { msgs: [], id: c, code: c, cust: custId || S.me, name: name || meName(), lines: L, reward: rp ? { id: rp.id, name: rp.name } : null, totals: t, snap: { pct: S.settings.pct, threshold: S.settings.threshold }, pickup, status: 'new', history: [{ s: 'new', t: now }], createdAt: now, stamp: false, src, voucher: vch ? vch.id : null, adult: L.some((l) => l.ex) };
  if (vch) { vch.status = 'reserved'; vch.order = c; vch.item = rp.id; }
  S.orders.unshift(o);
  notify('Neue Abholung · ' + o.code, o.name + ' · ' + (t.items + (rp ? 1 : 0)) + ' Produkte · ' + eur(t.total));
  checkLow(Object.keys(need));
  return o;
}
function checkLow(ids) {
  const r = reservedMap();
  ids.forEach((id) => { const p = prod(id); if (p && isLow(p, r)) notify('Mindestbestand erreicht · ' + p.name, 'Verfügbar: ' + Math.max(0, p.stock - (r[id] || 0)) + ' · Mindestbestand ' + p.min, 'alert'); });
}
/* Statuswechsel nur entlang erlaubter Übergänge → Mehrfachklicks bleiben wirkungslos */
function setStatus(id, s, who) {
  const o = order(id); if (!o) return { ok: false, why: 'missing' };
  if (o.status === s) return { ok: false, why: 'same' };
  if (!(NEXT[o.status] || []).includes(s)) return { ok: false, why: 'invalid' };
  o.status = s; o.history.push({ s, t: Date.now() });
  msgOn(o, s);
  let stamped = false;
  if (s === 'done') stamped = complete(o);
  if (s === 'cancelled') { const v = o.voucher && S.vouchers.find((x) => x.id === o.voucher); if (v && v.status === 'reserved') { v.status = 'available'; v.order = null; } addLog('Bestellung ' + o.code + ' storniert · Reservierung freigegeben' + (v ? ' · Prämie bleibt erhalten' : ''), who); }
  else addLog(o.code + ' → ' + STATUS[s], who);
  return { ok: true, stamped, order: o };
}
/* Abholung bestätigt: Bestand abbuchen, Prämie einlösen, Stempel (max. 1, nur einmal) */
function complete(o) {
  if (o.completed) return false;
  o.completed = true;
  o.lines.forEach((l) => { const p = prod(l.id); if (p) setProd(l.id, { stock: Math.max(0, p.stock - l.qty) }); });
  if (o.reward) { const p = prod(o.reward.id); if (p) setProd(o.reward.id, { stock: Math.max(0, p.stock - 1) }); }
  const c = custRef(o.cust); let stamped = false;
  if (c) {
    if (o.reward) { c.stamps = 0; c.rewards = (c.rewards || 0) + 1; o.rewardUsed = true; const v = S.vouchers.find((x) => x.id === o.voucher); if (v) { v.status = 'redeemed'; v.redeemedAt = Date.now(); } }
    if (!o.stamp && o.totals.eligible >= S.settings.stampMin) {
      const before = c.stamps; c.stamps = Math.min(S.settings.stampsReq, c.stamps + 1); o.stamp = true; stamped = true;
      if (c.id === S.me) S.pending = (S.pending || 0) + 1;
      if (before < S.settings.stampsReq && c.stamps >= S.settings.stampsReq) issueVoucher(c.id, o.id);
    }
    c.last = Date.now();
  }
  if (o.cust === S.me) kkOrder(o);
  checkLow(o.lines.map((l) => l.id));
  return stamped;
}
/* Kundendatensatz zum Ändern (benannte Kunden direkt, generierte über Overrides) */
function custRef(id) {
  const n = S.cust.find((c) => c.id === id); if (n) return n;
  const g = custs().find((c) => c.id === id); if (!g) return null;
  const adj = S.cadj[id] = S.cadj[id] || {};
  return { get id() { return id; }, get stamps() { return adj.stamps ?? g.stamps; }, set stamps(v) { adj.stamps = v; }, get rewards() { return adj.rewards ?? g.rewards; }, set rewards(v) { adj.rewards = v; }, set last(v) { adj.last = v; } };
}
function reorder(id) {
  const o = order(id); if (!o) return 0;
  /* Wiederbestellen übernimmt die eigene Bestellung ganz – Vapes (18+) aber nur, wenn die Altersangabe auf diesem Gerät bestätigt ist
     (sonst „nicht übernommen“); Ausweis bei Abholung bleibt Pflicht */
  const skip = (l) => { const p = prod(l.id); return !!p && p.adult && !S.ui.adult; };
  return addMany(o.lines.filter((l) => !skip(l)).map((l) => ({ id: l.id, qty: l.qty }))) + o.lines.filter(skip).reduce((a, l) => a + l.qty, 0);
}

/* ---------- Abholfenster aus den Einstellungen ---------- */
function slotsFor(dayOffset, nowMin, set = S.settings) {
  const out = [];
  for (let m = Math.ceil(set.open / 30) * 30; m <= set.close; m += 30) if (dayOffset > 0 || m >= nowMin + set.prep) out.push(hm(m));
  return out;
}
/* H2 · Live-Status für den Hero, nur aus S.settings und der Uhr (Sonntag Ruhetag wie in dayInfo) */
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
function shopStatus(d = new Date(), set = S.settings) {
  const b = berlin(d), [y, mo, da] = b.date.split('-').map(Number), wd = (k) => new Date(Date.UTC(y, mo - 1, da + k, 12)).getUTCDay();
  const shut = (k) => wd(k) === 0, day = (k) => (k === 0 ? 'heute' : k === 1 ? 'morgen' : WD[wd(k)]);
  let st, txt;
  if (!shut(0) && b.min >= set.open && b.min < set.close) { const left = set.close - b.min; st = left <= 30 ? 'soon' : 'open'; txt = left <= 30 ? `Schließt in ${left} Min` : 'Geöffnet · bis ' + hm(set.close); }
  else { let k = !shut(0) && b.min < set.open ? 0 : 1; while (shut(k) && k < 7) k++; st = 'closed'; txt = (shut(0) ? 'Heute Ruhetag · öffnet ' : 'Öffnet ') + day(k) + ' ' + hm(set.open); }
  let pk = null;
  for (let k = 0; k < 7 && !pk; k++) { if (shut(k)) continue; const s = slotsFor(k, k ? 0 : b.min, set); if (s.length) pk = { k, time: s[0], txt: 'Abholung ' + (k ? day(k) + ' ' : '') + 'ab ' + s[0] }; }
  return { st, txt, pk };
}
function dayInfo(off) {
  const b = berlin(); const [y, mo, d] = b.date.split('-').map(Number);
  const dt = new Date(Date.UTC(y, mo - 1, d + off, 12));
  const label = dt.toLocaleDateString('de-DE', { timeZone: 'UTC', weekday: 'short', day: '2-digit', month: '2-digit' });
  const closed = dt.getUTCDay() === 0;
  return { date: dt.toISOString().slice(0, 10), label, name: off ? 'Morgen' : 'Heute', closed, slots: closed ? [] : slotsFor(off, b.min) };
}
