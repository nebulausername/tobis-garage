/* ==========================================================================
   DEIN CANDYSHOP · Kern
   Hilfsfunktionen · Icons · Persistenz · zentraler State · Preise · Sortiment
   Einkäufe an der Theke · Club · Event-Bus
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
/* Prämie der vollen Stempelkarte als Gutschein (Wert = S.settings.rewardMax, Standard 2 €) */
/* §75 2-€-Club: Coins (Punktesystem) sind standardmäßig aus und im Händlerbereich zuschaltbar (Einfach-Modus).
   Das Marketing-Paket (Challenges, Drehtage, Wand) ist standardmäßig an und ebenfalls abschaltbar. */
/* §107 Freischaltung je Challenge: [Stempel, gültige Einladungen, angemeldete Freunde] – einer der Wege reicht, 0 = Weg aus.
   Gleiche Startwerte stehen auf dem Server (sd_dreh_cfg); der Laden stellt sie unter „Einstellungen“ ein. */
const UNL = { duell: [1, 1, 5], box: [2, 1, 5], chip: [3, 2, 10], fisch: [5, 3, 10] }, UNL_MAX = [12, 20, 50];
const unlFix = (u) => Object.fromEntries(Object.entries(UNL).map(([k, d]) => [k, d.map((v, i) => { const x = u && Array.isArray(u[k]) ? u[k][i] : v; return Number.isInteger(x) ? Math.max(0, Math.min(UNL_MAX[i], x)) : v; })]));
const COINS = () => !!(S.settings && S.settings.coins);
const MKT = () => !(S.settings && S.settings.mkt === false);
const CLUB_GETS = () => (COINS() ? 'Stempel, Coins und Punkte' : 'Stempel und Punkte');
/* Euro-Betrag als kurzer Titel („2 €“, „1,50 €“) mit geschützten Bindestrichen für „2-€-Gutschein“ */
const eNum = (c) => (c % 100 ? (c / 100).toFixed(2).replace('.', ',') : String(c / 100));
const eTag = (c) => eNum(c) + '\u00a0€';
/* Aktions-Gutscheine (Willkommen, Comeback, Geburtstag, Empfehlung) bleiben 2 €; die volle Karte ist der Gratis-Snack (rewardMax) */
const PROMO_VAL = 200;
/* Punkte-Tausch: [Punkte, Rabatt in Cent] · Liga-Bonus in % je Liga (Starter … Legende) – siehe 04i-pts.js */
const PTS_TAUSCH = [[500, 100], [1000, 250], [2000, 600]];
const PTS_BONUS = [0, 10, 20, 30, 50];
/* §103 Regel siehe buyPts – steht hier oben, weil sie schon beim Laden des Startstands gebraucht wird */
const PTS_MINI = 20, PTS_EUR = 5;
const ptsFor = (cents, dbl = 2500) => cents > 0 ? Math.max(PTS_MINI, Math.floor(cents * PTS_EUR * (cents >= dbl ? 2 : 1) / 100)) : 0;
const VKIND = { card: 'Stempelkarte', welc: 'Willkommen', cb: 'Comeback', bday: 'Geburtstag', ref: 'Empfehlung', pts: 'Punkte-Rabatt' };
/* Aktions-Gutscheine zählen zum Monatsdeckel – volle Karte und Punkte-Rabatt (vom Kunden erspart) nie */
const V_PROMO = (k) => k !== 'card' && k !== 'pts';
const rwG = () => 'Gratis\u2011Snack'; /* volle Karte · geschützter Bindestrich */
const num = (n) => NUM_F.format(Math.round(n));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const first = (n) => String(n || '').trim().split(/\s+/)[0] || '';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const int = (v, d = 0) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? n : d; };
const MAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const CATL = { candy: 'Candy', drinks: 'Drinks', snacks: 'Snacks', vape: 'Vape · 18+' };
const PAGES = ['entdecken', 'sortiment', 'vorteile', 'challenges', 'ich'];
/* Alte Adressen bleiben gültig: #shop → Sortiment, #punkte → Wand, #club/#profil → Ich (dort liegt jetzt die Club-Karte) */
const PAGE_ALIAS = { shop: 'sortiment', wand: 'vorteile', punkte: 'vorteile', kronkorken: 'vorteile', shop2: 'vorteile', club: 'ich', profil: 'ich', karte: 'ich' };
/* Späte Styles (build.mjs: <style id="cssLate" media="not all">) einschalten – idempotent, vor dem ersten Zeichnen von Wand, Challenges, Ich und jedem Dialog */
let lateP = 0, lateBad = false;
function lateLoad() {
  const st = document.getElementById('cssLate'); if (lateP) return lateP;
  if (!st || !st.dataset.src || st.textContent) return (lateP = Promise.resolve());
  lateBad = false;
  /* Fehlschlag (offline, kaputte Antwort): nicht hängen bleiben, beim nächsten Aufruf neu versuchen */
  const fail = (sc) => { lateBad = true; lateP = 0; sc.remove(); };
  lateP = new Promise((res) => { const sc = document.createElement('script'); sc.src = st.dataset.src; sc.onload = () => { if (!st.textContent) fail(sc); res(); }; sc.onerror = () => { fail(sc); res(); }; document.head.appendChild(sc); });
  return lateP;
}
const lateReady = () => { const s = document.getElementById('cssLate'); return !s || !s.dataset.src || !!s.textContent || lateBad; };
/* §95: vom Menschen ausgelöstes Warten auf die späten Stile – ab 200 ms mit kleiner Ladeanzeige */
function lateWait() {
  lateCss(); if (lateReady()) return Promise.resolve();
  const t = setTimeout(() => ldPill(true), 200);
  return lateLoad().then(() => { clearTimeout(t); ldPill(false); });
}
function lateCss() { const s = document.getElementById('cssLate'); if (!s) return; if (s.media !== 'all') s.media = 'all'; lateLoad(); }
const pageIdx = (n) => PAGES.indexOf(PAGE_ALIAS[n] || n);
const PAGE_L = ['Entdecken', 'Shop', 'Mix Studio', 'Club', 'Mein Bereich'];
const ACC = ['#D91E3A', '#E07A00', '#E3A300', '#8A4DFF', '#1F8F55'];
const DAY = 864e5;

/* ---------- Icons ---------- */
/* IC2 · Duotone: D-Flächen in Strichfarbe mit 16 % Deckkraft – wirkt runder und hochwertiger */
const D = (d) => d.replace(/<(path|circle|rect)/g, '<$1 class="ic-d" fill="currentColor" fill-opacity=".16" stroke="none"');
/* IA · Konturen mit pathLength=1 → per CSS „zeichnen“ (stroke-dashoffset) */
const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d.replace(/<(path|circle|rect|line|polyline)(?![^>]*class="ic-d")/g, '<$1 pathLength="1"')}</svg>`;
const ICON = {
  search: I(D('<circle cx="10.5" cy="10.5" r="6.5"/>') + '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.4 15.4L20 20"/><path d="M7.8 8.6a3.2 3.2 0 0 1 2.6-1.4" stroke-width="1.6" opacity=".6"/>'),
  heart: I(D('<path d="M12 20.2c-.4 0-.8-.2-1.1-.4C7.5 17.2 3 13.5 3 9.1 3 6.3 5.1 4 7.9 4c1.7 0 3.1.9 4.1 2.2C13 4.9 14.4 4 16.1 4 18.9 4 21 6.3 21 9.1c0 4.4-4.5 8.1-7.9 10.7-.3.2-.7.4-1.1.4z"/>') + '<path d="M12 20.2c-.4 0-.8-.2-1.1-.4C7.5 17.2 3 13.5 3 9.1 3 6.3 5.1 4 7.9 4c1.7 0 3.1.9 4.1 2.2C13 4.9 14.4 4 16.1 4 18.9 4 21 6.3 21 9.1c0 4.4-4.5 8.1-7.9 10.7-.3.2-.7.4-1.1.4z"/>'),
  user: I(D('<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c.9-3.6 3.9-5.8 7.5-5.8s6.6 2.2 7.5 5.8z"/>') + '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c.9-3.6 3.9-5.8 7.5-5.8s6.6 2.2 7.5 5.8"/>'),
  users: I('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.9-3.6 3.4-5.5 6.5-5.5s5.6 1.9 6.5 5.5"/><path d="M16 4.6a3.4 3.4 0 0 1 0 6.8M18 14.8c2 .8 3.2 2.6 3.6 5.2"/>'),
  bag: I(D('<path d="M5 8h14l-1 12.2a1 1 0 0 1-1 .8H7a1 1 0 0 1-1-.8z"/>') + '<path d="M5 8h14l-1 12.2a1 1 0 0 1-1 .8H7a1 1 0 0 1-1-.8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>'),
  pin: I(D('<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/>') + '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  arrow: I('<path d="M5 12h14M13 6l6 6-6 6"/>'), arrowL: I('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  star: I(D('<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1-4.5-4.2 6.1-.8z"/>') + '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1-4.5-4.2 6.1-.8z"/>'),
  chevL: I('<path d="M15 5l-7 7 7 7"/>'), chevR: I('<path d="M9 5l7 7-7 7"/>'), chevD: I('<path d="M5 9l7 7 7-7"/>'),
  info: I('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.5"/>'), x: I('<path d="M6 6l12 12M18 6L6 18"/>'),
  sliders: I('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
  sparkle: I(D('<path d="M12 3c.8 4.4 3.6 7.2 8 8-4.4.8-7.2 3.6-8 8-.8-4.4-3.6-7.2-8-8 4.4-.8 7.2-3.6 8-8z"/>') + '<path d="M12 3c.8 4.4 3.6 7.2 8 8-4.4.8-7.2 3.6-8 8-.8-4.4-3.6-7.2-8-8 4.4-.8 7.2-3.6 8-8z"/>'),
  check: I('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  gift: I(D('<rect x="5" y="12" width="14" height="8.5" rx="1.5"/>') + '<rect x="3.5" y="8" width="17" height="4" rx="1.4"/><path d="M5 12v7a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-7M12 8v12.5M12 8c-1.5-3.5-6-4-6-1.5S9 8 12 8zm0 0c1.5-3.5 6-4 6-1.5S15 8 12 8z"/>'),
  route: I('<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H16a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h7.5"/>'),
  qr: I(D('<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/>') + '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><path d="M14 14h2.2v2.2M20 14v.1M14 20h.1M17.8 17.8H20V20h-2.2z"/>'),
  clock: I(D('<circle cx="12" cy="12" r="9"/>') + '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  store: I(D('<path d="M4.5 10.5V20h15v-9.5z"/>') + '<path d="M4.5 10.5V20h15v-9.5M3.5 7.2L5 4h14l1.5 3.2a2.6 2.6 0 0 1-4.3 2.4 2.6 2.6 0 0 1-4.2 0 2.6 2.6 0 0 1-4.2 0 2.6 2.6 0 0 1-4.3-2.4zM10 20v-5h4v5"/>'),
  compass: I(D('<circle cx="12" cy="12" r="9"/>') + '<circle cx="12" cy="12" r="9"/><path d="M15.6 8.4l-2.2 5-5 2.2 2.2-5z" fill="currentColor" fill-opacity=".9"/>'),
  grid: I(D('<rect x="4" y="4" width="7" height="7" rx="2.2"/><rect x="13" y="13" width="7" height="7" rx="2.2"/>') + '<rect x="4" y="4" width="7" height="7" rx="2.2"/><rect x="13" y="4" width="7" height="7" rx="2.2"/><rect x="4" y="13" width="7" height="7" rx="2.2"/><rect x="13" y="13" width="7" height="7" rx="2.2"/>'),
  card: I(D('<rect x="3" y="5.5" width="18" height="13" rx="3"/>') + '<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M3 10h18M7 14.5h4"/>'),
  eye: I('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'),
  receipt: I('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>'),
  box: I('<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>'),
  chart: I('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  gear: I(D('<circle cx="12" cy="12" r="7"/>') + '<path d="M12 2.8v2.4M12 18.8v2.4M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M2.8 12h2.4M18.8 12h2.4M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2.4"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'), minus: I('<path d="M5 12h14"/>'),
  trash: I('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  swap: I('<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>'),
  share: I('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>'),
  save: I('<path d="M6 3h10l4 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M8 3v5h7M8 21v-7h8v7"/>'),
  refresh: I('<path d="M20 11a8 8 0 0 0-14.6-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.6 4.5L20 16M20 20v-4h-4"/>'),
  logout: I('<path d="M14.5 4H18a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3.5M10 16l-4-4 4-4M6 12h10"/>'),
  rotate: I('<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5"/>'),
  lock: I(D('<rect x="5" y="11" width="14" height="10" rx="2.4"/>') + '<rect x="5" y="11" width="14" height="10" rx="2.4"/><path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v2"/>'),
  unlock: I('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>'),
  menu: I('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  bell: I(D('<path d="M18 15.6V11a6 6 0 0 0-12 0v4.6L4.6 18h14.8z"/>') + '<path d="M18 15.6V11a6 6 0 0 0-12 0v4.6L4.6 18h14.8z"/><path d="M10 20.4a2.2 2.2 0 0 0 4 0M12 3v2"/>'),
  play: I('<path d="M7 5v14l12-7z"/>'),
  alert: I('<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4M12 17v.5"/>'),
  edit: I(D('<path d="M4 20l1-4.2L15.6 5.2a2.1 2.1 0 0 1 3 3L8.2 18.8z"/>') + '<path d="M4 20l1-4.2L15.6 5.2a2.1 2.1 0 0 1 3 3L8.2 18.8zM13.8 7l3.2 3.2"/>'),
  trophy: I(D('<path d="M7 4h10v5a5 5 0 0 1-10 0z"/>') + '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"/>'),
  crown: I('<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z"/>'),
  flash: I(D('<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>') + '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>'),
  flame: I(D('<path d="M12 22c-4.4 0-7-2.9-7-6.6 0-3.5 2.3-5.6 3.6-8.1.4 1.6 1.2 2.7 2.4 3.4C11 7 12.6 4.3 15 2c.4 3.7 4 6.6 4 11.6C19 18.6 16.4 22 12 22z"/>') + '<path d="M12 22c-4.4 0-7-2.9-7-6.6 0-3.5 2.3-5.6 3.6-8.1.4 1.6 1.2 2.7 2.4 3.4C11 7 12.6 4.3 15 2c.4 3.7 4 6.6 4 11.6C19 18.6 16.4 22 12 22z"/><path d="M12 22c-1.7 0-3-1.2-3-3 0-1.9 1.6-2.8 2.4-4.4.9 1.2 3.6 2.2 3.6 4.4 0 1.8-1.3 3-3 3z"/>'),
  shield: I(D('<path d="M12 3l8 3v6c0 4.6-3.4 8.2-8 9-4.6-.8-8-4.4-8-9V6z"/>') + '<path d="M12 3l8 3v6c0 4.6-3.4 8.2-8 9-4.6-.8-8-4.4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
  sword: I('<path d="M14.5 3H21v6.5L10 20.5 3.5 14z"/><path d="M6 15.5l-3 3 2.5 2.5 3-3M13 8l3 3"/>'),
  help: I(D('<circle cx="12" cy="12" r="9"/>') + '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.8M12 17.2v.3"/>'),
  mail: I(D('<rect x="3" y="5" width="18" height="14" rx="2.8"/>') + '<rect x="3" y="5" width="18" height="14" rx="2.8"/><path d="M3.5 7.5l8.5 6 8.5-6"/>'),
  medal: I('<circle cx="12" cy="15" r="5"/><path d="M8.5 11.5L6 3h4l2 5 2-5h4l-2.5 8.5M12 13v4"/>'),
  camera: I(D('<path d="M4 8.6A1.6 1.6 0 0 1 5.6 7h2.1l1.6-2.1h5.4L16.3 7h2.1A1.6 1.6 0 0 1 20 8.6v9a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 17.6z"/>') + '<path d="M4 8.6A1.6 1.6 0 0 1 5.6 7h2.1l1.6-2.1h5.4L16.3 7h2.1A1.6 1.6 0 0 1 20 8.6v9a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 17.6z"/><circle cx="12" cy="13" r="3.4"/>'),
  list: I('<path d="M9 6h11M9 12h11M9 18h11M4 6h.5M4 12h.5M4 18h.5"/>'),
  kanban: I('<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="10" rx="1.5"/><rect x="17" y="4" width="4" height="13" rx="1.5"/>'),
  table: I('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 10v10"/>'),
  euro: I('<path d="M17 6.5A7 7 0 0 0 6.5 12 7 7 0 0 0 17 17.5M4 10.5h9M4 13.5h9"/>'),
  repeat: I('<path d="M17 2l3 3-3 3M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3M20 13v2a4 4 0 0 1-4 4H4"/>'),
  tag: I(D('<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/>') + '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="8" cy="8" r="1.6"/>'),
  /* Navigation · eigene Icon-Familie: Kontur + Füllflächen (.ic-f Akzent, .ic-f2 Gold), die nur im aktiven Reiter leuchten (app.css „Nav-Icons“) */
  navFind: I('<circle cx="11.4" cy="12.6" r="8.6"/><path d="M11.4 5.4v1.5M11.4 18.3v1.5M4.2 12.6h1.5M17.1 12.6h1.5" stroke-width="1.5"/><g class="ic-nd"><path class="ic-f" d="M15.3 8.7 12.75 13.95 10.05 11.25z" stroke-width="1.5"/><path d="M15.3 8.7 12.75 13.95 7.5 16.5 10.05 11.25z" stroke-width="1.6"/></g><circle cx="11.4" cy="12.6" r=".7" fill="currentColor" stroke="none"/><path class="ic-g" d="M20.6 1.4c.3 1.3.8 1.8 2.1 2.1-1.3.3-1.8.8-2.1 2.1-.3-1.3-.8-1.8-2.1-2.1 1.3-.3 1.8-.8 2.1-2.1z" stroke-width="1.1"/>'),
  navShelf: I('<path d="M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16"/><path d="M2.5 21h19M4 12h16"/><g class="ic-it" stroke-width="1.6"><rect class="ic-f" x="7" y="6" width="3.4" height="6" rx=".9"/><path class="ic-f2" d="M13.6 12V9.2l.9-1.3V5.8h1.6v2.1l.9 1.3V12z"/></g><g class="ic-it ic-it2" stroke-width="1.6"><path class="ic-f2" d="M7 21l.5-5.4h5l.5 5.4"/><path d="M7.5 15.6l.8-1 .8 1 .9-1 .8 1 .9-1 .8 1" stroke-width="1.1"/><circle class="ic-f" cx="16.4" cy="18.4" r="2.2"/></g>'),
  navFire: I('<path class="ic-f ic-fl" d="M12 22c-4.4 0-7-2.9-7-6.6 0-3.5 2.3-5.6 3.6-8.1.4 1.6 1.2 2.7 2.4 3.4C11 7 12.6 4.3 15 2c.4 3.7 4 6.6 4 11.6C19 18.6 16.4 22 12 22z"/><path class="ic-f2 ic-fl2" d="M12 22c-1.7 0-3-1.2-3-3 0-1.9 1.6-2.8 2.4-4.4.9 1.2 3.6 2.2 3.6 4.4 0 1.8-1.3 3-3 3z" stroke-width="1.6"/>'),
  navMe: I('<circle class="ic-f2" cx="12" cy="8" r="4"/><path class="ic-f" d="M4 21c1.2-4 4.3-6 8-6s6.8 2 8 6z"/><path class="ic-g ic-me" d="M19.2 2.2c.25 1 .65 1.4 1.65 1.65-1 .25-1.4.65-1.65 1.65-.25-1-.65-1.4-1.65-1.65 1-.25 1.4-.65 1.65-1.65z" stroke-width="1"/>'),
  cal: I(D('<rect x="3.5" y="5" width="17" height="15" rx="2"/>') + '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>')
};
const PIN = '<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M24 54s20-17.6 20-32A20 20 0 0 0 4 22c0 14.4 20 32 20 32z" fill="#D91E3A" stroke="#220E18" stroke-width="2.6"/><circle cx="24" cy="22" r="9" fill="#FFF8EC" stroke="#220E18" stroke-width="2.2"/><path d="M24 15.5l1.9 4.2 4.6.5-3.4 3.1 1 4.5-4.1-2.4-4.1 2.4 1-4.5-3.4-3.1 4.6-.5z" fill="#D91E3A"/></svg>';
/* IA · jedes SVG kennt seinen Namen → icon-eigene Animationen per svg[data-ic] */
for (const k in ICON) ICON[k] = ICON[k].replace('<svg ', `<svg data-ic="${k}" `);
function icons(root = document) {
  $$('[data-i]', root).forEach((el) => {
    if (el.dataset.iDone) return; const ic = ICON[el.dataset.i]; if (!ic) return; el.dataset.iDone = 1;
    if (el.tagName === 'I') el.innerHTML = ic; else el.insertAdjacentHTML('afterbegin', ic);
  });
  $$('[data-i-after]', root).forEach((el) => { if (el.dataset.iDone) return; el.dataset.iDone = 1; el.insertAdjacentHTML('beforeend', ICON[el.dataset.iAfter] || ''); });
}

/* ---------- Wortmarke · DEIN CANDYSHOP mit Bonbon-O und Stern ---------- */
function wordmark(o = {}) {
  const fg = o.fg || '#220E18', acc = o.acc || '#D91E3A', id = ART.uid('wm');
  return `<svg viewBox="0 0 246 46" role="img" aria-label="${o.label || 'DEIN CANDYSHOP'}"><defs><radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FF8BB0"/><stop offset=".45" stop-color="#FF3F6C"/><stop offset="1" stop-color="#C0122F"/></radialGradient></defs>
    <g font-family="Anton,Impact,sans-serif" fill="${fg}">
      <text x="1" y="41" font-size="34" textLength="52" lengthAdjust="spacingAndGlyphs" fill="${acc}">DEIN</text>
      <text x="60" y="41" font-size="34" textLength="121" lengthAdjust="spacingAndGlyphs">CANDYSH</text>
      <circle cx="196" cy="29.5" r="11.4" fill="url(#${id})" stroke="${fg}" stroke-width="2.2"/>
      <path d="M190 29.5a6 6 0 0 1 12 0a4.5 4.5 0 0 1-9 0a2 2 0 0 1 4 0" stroke="#FFF8EC" stroke-width="2" stroke-linecap="round" fill="none" opacity=".85"/>
      <text x="211" y="41" font-size="34" textLength="17" lengthAdjust="spacingAndGlyphs">P</text>
    </g>
    <path d="M235 2c.7 4.3 2.7 6.3 7 7-4.3.7-6.3 2.7-7 7-.7-4.3-2.7-6.3-7-7 4.3-.7 6.3-2.7 7-7z" fill="#FFDC45" stroke="${fg}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
}
/* Candy-Swirl für den Mix-Button */
const MIXSVG = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="#FFF8EC"/><path d="M20 20m-12 0a12 12 0 1 1 24 0 9 9 0 1 1-18 0 6 6 0 1 1 12 0 3 3 0 1 1-6 0" fill="none" stroke="#D91E3A" stroke-width="3.6" stroke-linecap="round"/><circle cx="20" cy="20" r="16" fill="none" stroke="#220E18" stroke-width="2.2"/><path d="M11 11.5a12 12 0 0 1 6-3.6" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>';

/* Hero-Sticker: Freitags-Challenge, ohne Marketing-Paket der Gratis-Snack (§106: vorher „Wand der Krieger“, die Seite gibt es für Kunden nicht mehr) */
function stickerSVG() {
  const [a1, b1, c1, z1] = MKT() ? ['FREITAGS', 'CHALLENGE', 'TRAUST DU DICH?', 17] : ['KARTE VOLL?', 'GRATIS', 'SNACK FÜR DICH', 23];
  let d = ''; const N = 14;
  for (let i = 0; i < N * 2; i++) { const a = Math.PI * i / N, r = i % 2 ? 46 : 50; d += (i ? 'L' : 'M') + (60 + Math.cos(a) * r).toFixed(1) + ' ' + (60 + Math.sin(a) * r).toFixed(1); }
  return `<svg viewBox="0 0 120 120" role="img" aria-label="${a1} ${b1} ${c1}"><path d="${d}Z" fill="#FFDC45" stroke="#220E18" stroke-width="2.4" stroke-linejoin="round"/>
    <text x="60" y="47" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="11" fill="#D91E3A" letter-spacing=".8">${a1}</text>
    <text x="60" y="68" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="${z1}" fill="#220E18">${b1}</text>
    <text x="60" y="84" text-anchor="middle" font-family="Bricolage,sans-serif" font-weight="800" font-size="9" fill="#220E18">${c1}</text></svg>`;
}

/* ==========================================================================
   PERSISTENZ · LocalStorage mit In-Memory-Fallback
   ========================================================================== */
const KEY = 'sdrinks.v3', VERSION = 3;
/* §91 · Trichter-Messpunkte: nur im Gerät (sd.fn), Zähler + erster Zeitpunkt + letzter Wert, keine personenbezogenen Daten.
   Gleiches Format wie im Ladebildschirm. Lesen: DD.fn() */
/* §94 Phase 3: zusätzlich ein anonymer Tageszähler auf dem Server – nur in der echten App auf der echten Adresse,
   ohne Kennung (kein Konto, keine Geräte-ID), einmal je Ereignis und Seitenaufruf, nie bei „Nicht verfolgen“ */
const FN_SRV = ['gate_seen', 'gate_cta', 'gate_login', 'reg_open', 'reg_submit', 'sms_ok', 'reg_done', 'cele_qr', 'first_stamp', 'guest_browse', 'pwa_offer', 'pwa_tap', 'pwa_ok', 'pwa_hide'];
const fnSent = new Set();
function fnSend(k) {
  try {
    if (!FN_SRV.includes(k) || fnSent.has(k) || !REAL) return;
    if (/^(localhost|127\.|\[::1\]|0\.0\.0\.0)/.test(location.hostname) && !self.__fnForce) return;
    if (navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
    fnSent.add(k);
    fetch(SB_URL + '/rest/v1/rpc/sd_fn_hit', { method: 'POST', keepalive: true, headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_ev: k }) }).catch(() => {});
  } catch (x) { /* Messung darf nie stören */ }
}
const Funnel = {
  ev(k, v) { fnSend(k); try { const o = JSON.parse(localStorage.getItem('sd.fn') || '{}'), e = o[k] || (o[k] = { n: 0, t: Date.now() }); e.n++; if (v != null) e.v = v; localStorage.setItem('sd.fn', JSON.stringify(o)); } catch (x) { /* privat/voll: ohne Messung weiter */ } },
  once(k, v) { try { if (!(JSON.parse(localStorage.getItem('sd.fn') || '{}')[k])) Funnel.ev(k, v); } catch (x) { /* egal */ } },
  all() { try { return JSON.parse(localStorage.getItem('sd.fn') || '{}'); } catch (x) { return {}; } }
};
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
  return { name: 'DEIN CANDYSHOP', address: 'Musterstraße 1, 12345 Musterstadt', hours: 'Mo–Sa 12–20 Uhr', open: 720, close: 1200, stampMin: 1000, stampsReq: 6, rewardMax: 300, coins: false, mkt: true, welc: 3, welcHi: 2000, ref: true, refMax: 5, un: unlFix(null), chWait: true, vMin: 1000, vDays: 14, cbDays: 21, cap: 10000, margin: 35, goalRev: 50000, goalPick: 28, chBudget: 6000, dblDay: -1, c4: 1, supportMail: 'hallo@dein-candyshop.example', fxTiers: [1000, 2500, 4000], fxSound: false };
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
/* Einkauf = sofort abgeschlossener Beleg an der Theke (das Abholsystem ist entfernt, Archiv: dom-drops-src/archiv/abholsystem-v3) */
function mkBuy({ code, cust, name, lines, amount, ex = 0, at, src = 'theke', stamp = false }) {
  const t = lines && lines.length ? price(lines) : { sub: amount, dep: 0, total: amount, eligible: Math.max(0, amount - ex), items: 0, ex };
  return { id: code, code, cust, name, lines: lines || [], totals: t, status: 'done', history: [{ s: 'done', t: at }], createdAt: at, stamp, src };
}
function seedBuys() {
  const now = Date.now(), mk = (code, cust, name, spec, agoMin) => mkBuy({ code, cust, name, lines: mkLines(spec), at: now - agoMin * 60000, src: 'seed', stamp: true });
  return [
    mk('EK-4831', 'c-max', 'Max', [['bbq-monster-chips', 1], ['lemon-fizz', 2], ['sour-ribbons', 1], ['peach-rings', 1], ['wasabi-crunch', 1]], 21),
    mk('EK-4830', 'c-mia', 'Mia', [['japanese-peach-soda', 1], ['watermelon-bites', 1], ['sweet-potato-crisps', 1]], 140),
    mk('EK-4829', 'c-sophie', 'Sophie', [['melon-soda', 1], ['berry-clouds', 1], ['strawberry-twists', 1], ['honey-butter-chips', 1]], 52 + 60 * 26),
    mk('EK-4828', 'c-darius', 'Darius', [['melon-soda', 1], ['sour-ribbons', 1], ['peach-rings', 1], ['corn-bites', 1], ['chili-crunch', 1]], 60 * 24 * 3 + 34)
  ];
}
const NAMED = [
  { id: 'c-darius', name: 'Darius', no: '4711 0827', stamps: 4, joined: 410, favs: ['melon-soda', 'sour-ribbons', 'chili-crunch'] },
  { id: 'c-sophie', name: 'Sophie', no: '4711 0312', stamps: 3, joined: 380, favs: ['berry-clouds', 'strawberry-twists'] },
  { id: 'c-leon', name: 'Leon', no: '4711 1290', stamps: 2, joined: 120, favs: ['flaming-nachos', 'grape-pop'] },
  { id: 'c-mia', name: 'Mia', no: '4711 0098', stamps: 1, joined: 460, favs: ['japanese-peach-soda', 'watermelon-bites'] },
  { id: 'c-max', name: 'Max', no: '4711 2044', stamps: 3, joined: 75, favs: ['bbq-monster-chips', 'lemon-fizz'] }
];
function defaults() {
  /* Migrations-Merker nur im frischen Zustand (nicht in defaultSettings: validate mischt die Standards ein) */
  const set = Object.assign(defaultSettings(), { rw2: 1, cv: 2, c2: 1, c3: 1 });
  return {
    v: VERSION, settings: set, prod: {}, custom: [], favs: ['melon-soda', 'peach-rings'],
    orders: seedBuys(), cust: NAMED.map((c) => Object.assign({ rewards: 0, log: [] }, c, { favs: c.favs.slice() })), cadj: {},
    me: 'c-darius', mixes: [], searchHist: [], log: [], notifs: [{ id: 'n0', t: Date.now() - 21 * 60000, ic: 'receipt', txt: 'Einkauf an der Theke · EK-4831', sub: 'Max · +1 Stempel', read: false }], inbox: [{ id: 'welcome', k: 'welcome', t: Date.now(), ic: 'gift', txt: 'Willkommen bei DEIN CANDYSHOP!', read: false }],
    seq: 5841, users: [], session: null, promos: [], votes: {}, pending: 0, demo: null, plog: {}, mute: {}, wb: {},
    vouchers: [{ id: 'RW-SEED-MIA', cust: 'c-mia', src: 'seed', kind: 'card', val: 200, min: 1000, at: Date.now() - 86400000 * 3, exp: Date.now() + 86400000 * 11, status: 'available', item: null, order: null, celebrated: true }],
    ui: { hintSeen: false, page: 0, rm: false, notify: true, haptic: false, adult: false }
  };
}
function validate(s) {
  const d = defaults();
  if (!s || typeof s !== 'object' || s.v !== VERSION) { kkInit(d); wkInit(d); return d; }
  const o = Object.assign({}, d, s);
  o.settings = Object.assign({}, d.settings, s.settings || {});
  /* Platzhalter aus älteren Ständen durch die echte Ladenadresse ersetzen */
  if (/adresse folgt/i.test(o.settings.address || '')) o.settings.address = d.settings.address;
  try { healState(o); } catch (e) { /* die Prüfungen unten greifen trotzdem */ }
  const st = o.settings, raw0 = s.settings || {};
  /* WK1: Abholrabatt, Schwelle und Vorbereitungszeit gibt es nicht mehr */
  ['pct', 'threshold', 'prep'].forEach((k) => delete st[k]); delete o.cart; delete o.reward;
  st.stampMin = clamp(int(st.stampMin, 1000), 100, 100000);
  st.stampsReq = clamp(int(st.stampsReq, 6), 2, 12); st.rewardMax = clamp(int(st.rewardMax, 300), 0, 5000); st.rw2 = 1; st.chBudget = clamp(int(st.chBudget, 6000), 0, 500000); if (typeof st.supportMail !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(st.supportMail)) st.supportMail = 'hallo@dein-candyshop.example'; /* Umbenennung: alte gespeicherte Ladendaten auf DEIN CANDYSHOP umstellen */ if (/^S(ö|oe)mmerda Drinks$/i.test(st.name || '')) st.name = 'DEIN CANDYSHOP'; if (/Lange Stra(ß|ss)e 64/i.test(st.address || '')) st.address = 'Musterstraße 1, 12345 Musterstadt'; if (/soemmerda-drinks/.test(st.supportMail)) st.supportMail = 'hallo@dein-candyshop.example';
  /* §75 2-€-Club (einmalig je Gerät): 1 Stempel pro 10 €, 5 Stempel = 2 €, Coins aus, Marketing-Paket an.
     Gesammelte Stempel bleiben (höchstens 4, damit niemand eine Karte geschenkt bekommt), offene Gutscheine bleiben gültig. */
  let c2cap = false;
  if (raw0.c2 !== 1) { st.stampMin = 1000; st.stampsReq = 5; st.rewardMax = 200; st.coins = false; st.mkt = true; st.c2 = 1; st.cv = 2; c2cap = true; }
  /* Stempel-Regel des Ladens (einmalig je Gerät, nach dem 2-€-Club): 1 Stempel pro Tag ab 10 €, 6 Stempel = Gratis-Snack (bis 3 €, ohne Mindesteinkauf) */
  if (raw0.c3 !== 1) { st.stampMin = 1000; st.stampsReq = 6; st.rewardMax = 300; st.c3 = 1; }
  /* §103 Sparsame Startwerte (einmalig, nur wenn die alten Vorgaben 300 € / 250 € nie geändert wurden) */
  if (raw0.c4 !== 1) { if (st.cap === 30000) st.cap = 10000; if (st.chBudget === 25000) st.chBudget = 6000; st.c4 = 1; }
  st.dblDay = clamp(int(st.dblDay, -1), -1, 6);
  st.coins = st.coins === true; st.mkt = st.mkt !== false;
  /* Feier-Stufen an der Theke (Cent, aufsteigend) und Ton */
  { const t = Array.isArray(st.fxTiers) ? st.fxTiers.map((x) => clamp(int(x, 0), 100, 100000)) : []; st.fxTiers = t.length === 3 && t[0] < t[1] && t[1] < t[2] && t.join() !== '1000,2000,4000' ? t : [1000, 2500, 4000]; st.fxSound = st.fxSound === true; }
  st.ref = st.ref !== false; st.refMax = clamp(int(st.refMax, 5), 1, 20);
  st.un = unlFix(st.un); delete st.invBuy; delete st.invReg; /* §107 je Challenge statt einer Regel für alle */
  st.chWait = st.chWait !== false; delete st.chGoal; delete st.chWaitN;
  st.welc = clamp(int(st.welc, 3), 0, 5); st.welcHi = clamp(int(st.welcHi, 2000), 0, 100000); st.vMin = clamp(int(st.vMin, 1000), 0, 100000);
  st.vDays = clamp(int(st.vDays, 14), 3, 90); st.cbDays = clamp(int(st.cbDays, 21), 0, 120); st.cap = clamp(int(st.cap, 10000), 0, 1000000); st.margin = clamp(int(st.margin, 35), 5, 80);
  st.goalRev = clamp(int(st.goalRev, 50000), 1000, 1000000); st.goalPick = clamp(int(st.goalPick, 28), 1, 500);
  st.open = clamp(int(st.open, 720), 0, 1410); st.close = clamp(int(st.close, 1200), st.open + 30, 1439);
  ['prod', 'cadj', 'votes', 'ui', 'plog', 'mute', 'wb'].forEach((k) => { if (!o[k] || typeof o[k] !== 'object' || Array.isArray(o[k])) o[k] = d[k]; });
  o.ui = Object.assign({}, d.ui, o.ui);
  ['custom', 'favs', 'orders', 'cust', 'mixes', 'searchHist', 'log', 'notifs', 'inbox', 'users', 'vouchers', 'promos'].forEach((k) => { if (!Array.isArray(o[k])) o[k] = d[k]; });
  /* WK1-Migration: nur abgeschlossene Einkäufe bleiben; offene Abholungen aus alten Ständen entfallen (nie bezahlt) */
  o.orders = o.orders.filter((x) => x && x.id && Array.isArray(x.lines) && x.status === 'done' && x.totals);
  o.orders.forEach((x) => { ['pickup', 'msgs', 'here', 'snap', 'reward', 'voucher', 'noshow'].forEach((k) => delete x[k]); });
  o.vouchers = o.vouchers.filter((v) => v && typeof v.id === 'string' && typeof v.cust === 'string' && ['available', 'reserved', 'redeemed'].includes(v.status));
  /* §75: Gutschein-Modell mit Art, Wert, Mindesteinkauf und Ablauf. Ältere Gutscheine: Stempelkarte, 2 €, ohne Ablauf */
  o.vouchers.forEach((v) => { if (!VKIND[v.kind]) v.kind = 'card'; v.val = clamp(int(v.val, st.rewardMax), 0, 5000); v.min = clamp(int(v.min, st.vMin), 0, 100000); v.exp = Number.isFinite(v.exp) ? v.exp : null; });
  if (c2cap) { o.cust.forEach((c) => { if (c && Number.isFinite(c.stamps)) c.stamps = clamp(c.stamps, 0, 4); }); Object.keys(o.cadj).forEach((k) => { const a = o.cadj[k]; if (a && Number.isFinite(a.stamps)) a.stamps = clamp(a.stamps, 0, 4); }); }
  /* Migration: volle Karte ohne Gutschein (ältere Stände) → Gutschein nachtragen, ohne erneute Celebration */
  (o.cust || []).forEach((c) => { if (c && c.stamps >= st.stampsReq && !o.vouchers.some((v) => v.cust === c.id && v.status !== 'redeemed')) o.vouchers.push({ id: 'RW-MIG-' + c.id, cust: c.id, src: 'migration', kind: 'card', val: st.rewardMax, min: st.vMin, exp: null, at: Date.now(), status: 'available', item: null, order: null, celebrated: true }); });
  /* Früher „reserviert“ (in einer Abholung) → wieder einlösbar an der Theke */
  o.vouchers.forEach((v) => { if (v.status === 'reserved') { v.status = 'available'; v.order = null; } });
  /* Aktionen: nur gültige, nie für Vapes (18+) */
  o.promos = o.promos.filter((x) => promoOk(x, base(x && x.pid) || o.custom.find((c) => c && c.id === x.pid))).slice(0, 40);
  o.favs = o.favs.filter((x, i, a) => typeof x === 'string' && a.indexOf(x) === i); delete o.favQ; delete o.favChk;
  if (!o.cust.some((c) => c.id === o.me)) o.me = 'c-darius';
  if (!o.cust.length) o.cust = d.cust;
  o.seq = Math.max(int(o.seq, 5841), 5841);
  /* Produktfotos nur als echte Bild-data-URL zulassen */
  Object.keys(o.prod).forEach((k) => { const x = o.prod[k]; if (x && x.img != null && !okImg(x.img)) delete x.img; });
  Object.keys(o.plog).forEach((k) => { if (!Array.isArray(o.plog[k])) delete o.plog[k]; });
  kkInit(o); wkInit(o);
  return o;
}
const okImg = (v) => typeof v === 'string' && v.length < 400000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
/* Coin-Konto anlegen bzw. prüfen. Erstbefüllung: Willkommensbonus + Einkäufe aus den (Demo-)Belegen */
function kkInit(s) {
  const k = s.kk && typeof s.kk === 'object' && !Array.isArray(s.kk) ? s.kk : {};
  s.kk = { led: Array.isArray(k.led) ? k.led.filter((e) => e && Number.isFinite(e.p) && Number.isFinite(e.t)) : [], opt: !!k.opt, nick: typeof k.nick === 'string' ? k.nick.slice(0, 16) : '',
    miss: k.miss && typeof k.miss === 'object' ? k.miss : {}, rw: Array.isArray(k.rw) ? k.rw.filter((v) => v && typeof v.id === 'string') : [], draws: k.draws && typeof k.draws === 'object' ? k.draws : {},
    free: k.free && typeof k.free === 'object' ? k.free : {}, pop: 0, init: !!k.init };
  if (!s.kk.init) {
    const mine = (s.orders || []).filter((o) => o.cust === s.me && o.status === 'done');
    const t0 = Math.min(Date.now() - 86400000 * 40, ...mine.map((o) => o.createdAt || Date.now()));
    s.kk.led.push({ id: 'k-welcome', t: t0, p: 50, why: 'Willkommensbonus', k: 'bonus', ref: null });
    mine.forEach((o) => { const p = Math.max(0, Math.floor((o.totals ? o.totals.eligible : 0) * 5 / 100)); /* = KK_PER_EURO; läuft vor 04c, daher als Zahl */ if (p > 0) s.kk.led.push({ id: 'k-' + o.id, t: o.createdAt || Date.now(), p, why: 'Einkauf ' + o.code, k: 'order', ref: o.id }); });
    s.kk.init = true;
  }
}
/* Drehtage v3: p = 1 bis 3 Challenges nach Priorität, d = Freitag, fa = zugeteilte Challenge. Ältere offene Einträge
   (Wunschtermine Mo–Do) passen nicht mehr und fallen weg; erledigte bleiben für Treue und Punkte erhalten. */
function dtMig(x) {
  const o = Object.assign({}, x), ids = ['box', 'chip', 'duell', 'fisch'], fin = ['da', 'gewonnen', 'nicht_da', 'abgelehnt', 'abgesagt'];
  if (typeof o.film !== 'boolean') o.film = o.film === 'ja' || o.film === 'haende';
  const m = { ok: o.w ? 'warteliste' : 'zugesagt', won: 'gewonnen', no: 'nicht_da' };
  if (m[o.st]) o.st = m[o.st]; if (!['angefragt', 'zugesagt', 'warteliste', 'neu_waehlen', 'abgelehnt', 'abgesagt', 'da', 'gewonnen', 'nicht_da'].includes(o.st)) o.st = 'angefragt';
  const v3 = Array.isArray(o.p) && o.p.length >= 1 && o.p.length <= 3 && o.p.every((f) => ids.includes(f));
  if (!v3) {
    if (!fin.includes(o.st) || !ids.includes(o.f)) return null;
    o.p = [o.f].concat(ids.filter((f) => f !== o.f).slice(0, 2)); o.d = o.day || o.d; o.fa = ['da', 'gewonnen', 'nicht_da'].includes(o.st) ? o.f : null;
  }
  if (!Number.isInteger(o.stufe)) o.stufe = 1; if (!Number.isFinite(o.wert)) o.wert = 0; if (o.fa === undefined) o.fa = null;
  o.day = o.d; o.f = o.fa || o.p[0]; o.strike = !!o.strike; o.called = Number.isFinite(o.called) ? o.called : 0;
  delete o.w; return o;
}
/* Wand der Krieger: Punkte-Konto anlegen bzw. prüfen (Logik in 04d-wand.js) */
/* §102 Text zur Warteliste: eine Zeile, ohne Steuer- und unsichtbare Zeichen, gekürzt (gleiche Regel wie sd_wait_txt auf dem Server) */
const wlTxt = (v, n) => Array.from(typeof v === 'string' ? v.replace(/[\u200B\u200E\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, '').replace(/[\u0000-\u001F\u007F-\u009F\s]+/g, ' ').trim() : '').slice(0, n).join('').trim();
function wkInit(s) {
  const k = s.wk && typeof s.wk === 'object' && !Array.isArray(s.wk) ? s.wk : {};
  s.wk = { led: Array.isArray(k.led) ? k.led.filter((e) => e && Number.isFinite(e.p) && Number.isFinite(e.t)) : [], ch: k.ch && typeof k.ch === 'object' ? k.ch : {}, bell: k.bell && typeof k.bell === 'object' ? k.bell : {},
    inv: Array.isArray(k.inv) ? k.inv.filter((x) => x && typeof x.n === 'string') : [], rec: k.rec && typeof k.rec === 'object' ? k.rec : {}, tab: typeof k.tab === 'string' ? k.tab : 'saison', init: !!k.init, seen: Number.isFinite(k.seen) ? k.seen : 0, aka: !!k.aka,
    red: Array.isArray(k.red) ? k.red.filter((x) => x && Number.isFinite(x.p) && Number.isFinite(x.t) && typeof x.vid === 'string').slice(-200) : [],
    bud: Array.isArray(k.bud) ? k.bud.filter((x) => x && Number.isFinite(x.c) && Number.isFinite(x.t)).slice(-400) : [],
    reg: k.reg && Number.isFinite(k.reg.n) ? { n: clamp(Math.floor(k.reg.n), 0, 99999) } : null,
    fr: Array.isArray(k.fr) ? k.fr.filter((x) => typeof x === 'string') : null, dt2: !!k.dt2, dtb: !!k.dtb, wl: k.wl && typeof k.wl === 'object' && Number.isFinite(k.wl.t) ? { t: k.wl.t, fav: Array.isArray(k.wl.fav) ? k.wl.fav.filter((x) => typeof x === 'string').slice(0, 8) : [], why: wlTxt(k.wl.why, 140), say: wlTxt(k.wl.say, 80) } : null, tm: Array.isArray(k.tm) ? k.tm.filter((x) => x && typeof x.id === 'string' && typeof x.f === 'string' && /^\d{4}-\d\d-\d\d$/.test(x.d)).slice(-60).map(dtMig).filter(Boolean) : [] };
  if (!s.wk.init) {
    /* Startstand aus den vorhandenen (Demo-)Einkäufen: je Einkaufstag Punkte nach Warenwert (ptsFor), volle Karten +50 */
    const mine = (s.orders || []).filter((o) => o.cust === s.me && o.status === 'done' && o.totals && o.totals.eligible > 0), days = new Set();
    mine.forEach((o) => { const d = berlin(new Date(o.createdAt)).date; if (days.has(d)) return; days.add(d); const e = o.totals.eligible; s.wk.led.push({ id: 'w-' + o.id, t: o.createdAt, p: ptsFor(e), why: 'Einkauf ' + o.code, k: 'buy', ref: o.id }); });
    s.wk.init = true;
  }
}
/* §104 Selbstheilung: Ein einziger unvollständiger Datensatz (alter Stand, abgebrochenes Speichern) durfte früher die ganze Händler-Übersicht lahmlegen.
   Repariert, was sich eindeutig herleiten lässt, und lässt nur weg, was nicht mehr lesbar ist. Liefert die Zahl der Eingriffe. */
function healState(o) {
  let n = 0; const obj = (x) => !!x && typeof x === 'object' && !Array.isArray(x), fin = Number.isFinite;
  const arr = (k, ok) => { const a = Array.isArray(o[k]) ? o[k] : null; if (!a) { o[k] = []; n++; return; } if (!a.every(ok)) { const b = a.filter(ok); n += a.length - b.length; o[k] = b; } };
  arr('orders', (x) => {
    if (!obj(x) || !x.id) return false;
    if (!fin(x.createdAt)) { const h = Array.isArray(x.history) && x.history.find((e) => e && fin(e.t)); if (!h) return false; x.createdAt = h.t; n++; }
    const L = Array.isArray(x.lines) ? x.lines.filter((l) => obj(l) && l.id) : []; if (!Array.isArray(x.lines) || L.length !== x.lines.length) { x.lines = L; n++; }
    const t = obj(x.totals) ? x.totals : null, sum = L.reduce((a, l) => a + int(l.price, 0) * int(l.qty, 1), 0), dep = L.reduce((a, l) => a + int(l.dep, 0) * int(l.qty, 1), 0);
    if (!t && !L.length) return false;
    const u = t || (x.totals = {}), set = (k, v) => { if (!fin(u[k])) { u[k] = v; n++; } };
    set('dep', dep); set('sub', fin(u.total) ? Math.max(0, u.total - u.dep) : sum); set('total', u.sub + u.dep); set('eligible', u.sub);
    if (typeof x.name !== 'string') { x.name = 'Gast'; n++; } if (typeof x.code !== 'string') { x.code = String(x.id); n++; }
    return true;
  });
  arr('cust', (c) => { if (!obj(c) || typeof c.id !== 'string') return false; if (typeof c.name !== 'string' || !c.name) { c.name = 'Mitglied'; n++; } if (!fin(c.stamps)) { c.stamps = 0; n++; } ['log', 'favs'].forEach((k) => { if (!Array.isArray(c[k])) { c[k] = []; n++; } }); return true; });
  arr('users', obj); arr('vouchers', (v) => obj(v) && typeof v.id === 'string' && typeof v.cust === 'string');
  ['custom', 'promos', 'inbox', 'notifs', 'log'].forEach((k) => arr(k, obj));
  const ds = defaultSettings(); if (!obj(o.settings)) { o.settings = {}; n++; } Object.keys(ds).forEach((k) => { if (o.settings[k] == null || (typeof ds[k] === 'number' && !fin(o.settings[k]))) { o.settings[k] = ds[k]; n++; } });
  if (!obj(o.ui)) { o.ui = {}; n++; }
  return n;
}
function migrate() {
  const old = Store.get('domdrops.v2'), s = defaults();
  if (old && typeof old === 'object') {
    if (Array.isArray(old.favs)) s.favs = old.favs.filter((id) => base(id));
    if (Array.isArray(old.users)) s.users = old.users.filter((u) => u && u.email && u.hash);
  }
  kkInit(s); wkInit(s);
  return s;
}
let sandbox = false;
let S = (() => { const raw = Store.get(KEY); return raw ? validate(raw) : migrate(); })();
/* syncIn: während Daten aus einem anderen Tab übernommen werden, nicht zurückschreiben (sonst Ping-Pong zwischen Tabs) */
let syncIn = false;
const save = () => { if (!sandbox && !syncIn) Store.set(KEY, S); };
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
/* §79: kein Lagerbestand mehr. Verfügbar = im Sortiment und nicht als „Gerade weg“ markiert (p.out). */
const avail = (id) => { const p = prod(id); return p && p.active && !p.out ? 99 : 0; };

/* ==========================================================================
   PREISE · ausschließlich Cent-Integer · kein Rabatt mehr (Abholrabatt entfernt)
   ex = ausgeschlossene Positionen (Vape 18+): zählen zum Preis, aber nie zu Stempel, Coins oder Punkte
   ========================================================================== */
function price(lines) {
  let sub = 0, dep = 0, items = 0, ex = 0;
  lines.forEach((l) => { const q = Math.max(0, int(l.qty)); sub += int(l.price) * q; dep += int(l.dep) * q; items += q; if (l.ex) ex += int(l.price) * q; });
  return { sub, dep, total: sub + dep, eligible: sub - ex, items, ex };
}

/* ---------- Favoriten (Herz / Like) ----------
   Nur liken, nichts bestellen, keine Menge, kein Bestand. Gekauft wird im Laden. */
function favDrop(id) { const i = S.favs.indexOf(id); if (i > -1) S.favs.splice(i, 1); }
function toggleFav(id) { const had = S.favs.includes(id); if (had) favDrop(id); else S.favs.unshift(id); commit('favs'); return !had; }
const addFav = (id) => { if (!S.favs.includes(id)) { S.favs.unshift(id); commit('favs'); return true; } return false; };
/* Aktive Favoriten, neueste zuerst; FAV_ORDER für die Kategorie-Filter */
const FAV_ORDER = ['drinks', 'candy', 'snacks', 'vape'];
const favList = () => S.favs.map(prod).filter((p) => p && p.active);

/* ==========================================================================
   CLUB · Stempel nur für einen an der Theke gebuchten Einkauf, höchstens einer pro Tag
   ========================================================================== */
const cust = (id) => custs().find((c) => c.id === id) || null;
/* Schneller Mitglieds-Check: gespeicherte Kund:innen zuerst – erzeugt die 180-Tage-Demo-Historie nur im Ausnahmefall */
const hasCust = (id) => !!id && (S.cust.some((c) => c.id === id) || !!cust(id));
const me = () => S.cust.find((c) => c.id === S.me) || S.cust[0];
const meName = () => { const u = user(); return u ? first(u.name) : me().name; };
/* ---------- Gutscheine (§75 2-€-Club): Erzeugung, Stempelstand, Anzeige und Einlösung sind getrennt ----------
   Arten: card = volle Stempelkarte, welc = Willkommen (erste Besuche), cb = Comeback, bday = Geburtstag.
   Jeder Gutschein hat Wert (val), Mindesteinkauf (min, ohne Vapes/Alkohol/Energy/Pfand) und Ablauf (exp). */
const vVal = (v) => (v && Number.isFinite(v.val) ? v.val : S.settings.rewardMax);
const vMinOf = (v) => (v && Number.isFinite(v.min) ? v.min : S.settings.vMin);
const vOk = (v, t = Date.now()) => !!v && v.status === 'available' && (!v.exp || v.exp > t);
const vName = (v) => v && typeof v.nm === 'string' && v.nm ? v.nm : v && v.kind === 'card' ? 'Gratis-Snack' : eNum(vVal(v)) + (v && v.kind === 'pts' ? '\u2011€\u2011Punkte-Rabatt' : '\u2011€\u2011Gutschein');
const vDaysLeft = (v, t = Date.now()) => (v && v.exp ? Math.max(0, Math.ceil((v.exp - t) / DAY)) : null);
const vouchersOf = (cid) => S.vouchers.filter((v) => v.cust === cid);
/* gültige Gutscheine, der bald ablaufende zuerst */
const validVs = (cid = S.me) => S.vouchers.filter((v) => v.cust === cid && vOk(v)).sort((a, b) => (a.exp || 9e15) - (b.exp || 9e15));
const openVoucher = (cid = S.me) => validVs(cid)[0] || null;
/* §102 „Gratis-Snack bereit“ gilt nur für die volle Karte – ein 2-€-Gutschein ist kein Snack */
const cardVoucher = (cid = S.me) => validVs(cid).find((v) => v.kind === 'card') || null;
const vId = () => 'RW-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
/* Monat (Europe/Berlin) eines Zeitstempels als „2026-12“ */
const monthOf = (t) => berlin(new Date(t)).date.slice(0, 7);
/* Deckel: Aktions-Gutscheine (Willkommen, Comeback, Geburtstag) im laufenden Monat – Wert in Cent */
const promoSpent = (t = Date.now()) => { const m = monthOf(t); return S.vouchers.filter((v) => V_PROMO(v.kind) && v.at && monthOf(v.at) === m).reduce((a, v) => a + vVal(v), 0); };
/* Erzeugt höchstens einen Gutschein je Quelle – idempotent. o: { kind, val, min, days, step } */
function issueVoucher(cid, src, o = {}) {
  if (S.vouchers.some((v) => v.src === src && v.cust === cid)) return null;
  const st = S.settings, kind = VKIND[o.kind] ? o.kind : 'card', val = int(o.val, kind === 'card' ? st.rewardMax : PROMO_VAL), now = Date.now();
  if (V_PROMO(kind) && promoSpent(now) + val > st.cap) { addLog('Aktions-Gutschein (' + VKIND[kind] + ') nicht ausgegeben: Monatsdeckel ' + eur(st.cap) + ' erreicht', 'System'); return null; }
  const v = { id: vId(), cust: cid, src, kind, val, min: int(o.min, kind === 'card' ? 0 : st.vMin), at: now, exp: now + int(o.days, st.vDays) * DAY, step: o.step || 0, status: 'available', item: null, order: null, celebrated: kind !== 'card' || cid !== S.me };
  S.vouchers.push(v); if (kind === 'card') wkOnCard(v);
  addLog(VKIND[kind] + '-Gutschein ' + v.id + ' (' + eur(val) + ' ab ' + eur(v.min) + ') für ' + ((S.cust.find((c) => c.id === cid) || {}).name || cid) + ' erzeugt', 'System');
  return v;
}
/* Stempel gutschreiben: volle Karte (req) → 2-€-Gutschein, Rest läuft auf der neuen Karte weiter */
function addStamps(c, n, src) {
  const req = S.settings.stampsReq; let s = clamp(int(c.stamps), 0, req - 1) + n, v = null;
  if (s >= req) { s -= req; v = issueVoucher(c.id, src, { kind: 'card' }); }
  c.stamps = clamp(s, 0, req - 1); return v;
}
/* Besuche vor diesem Einkauf (Demo-Historie + Einkäufe auf diesem Gerät) */
/* §102 · Der Verlauf aus den Beispieldaten existiert nur für die benannten Demo-Kunden. Für alle anderen zählen allein die gebuchten Einkäufe –
   sonst würde schon das erste Zeichnen von „Ich“ ein ganzes Beispieljahr berechnen (≈ 150 ms bei 4× CPU). */
const visitsBefore = (cid, o) => { const own = S.orders.filter((x) => x.cust === cid && x !== o).length; if (S.cust.some((x) => x.id === cid) && !NAMED.some((x) => x.id === cid)) return own; const c = cust(cid); return (c && c.hist ? c.hist.length : 0) + own; };
const visited = (cid) => S.orders.some((x) => x.cust === cid) || visitsBefore(cid) > 0;
const celebrationDue = () => S.vouchers.find((v) => v.cust === S.me && v.kind === 'card' && vOk(v) && !v.celebrated) || null;
function rewardState() {
  const m = me(), req = S.settings.stampsReq, v = cardVoucher();
  return { full: !!v, voucher: v, stamps: m.stamps, req, opts: rewardOptions().filter((p) => p.active) };
}
/* Wunsch-Snacks für den Gutschein: Wertgutschein (rewardMax) wird angerechnet, Rest zahlt der Kunde */
function rewardOptions() { return REWARDS.map(prod).filter(Boolean); }
/* Kunde merkt sich seinen Wunsch-Snack am Gutschein (nur Anzeige für die Theke, keine Reservierung) */
function wishReward(id) { const v = cardVoucher(); if (!v || !rewardOptions().some((p) => p.id === id && p.active && avail(id) > 0)) return false; v.wish = id; commit('club'); return true; }
/* Gutschein an der Theke einlösen (Händler-Demo): Prämie aus dem Regal, Stempelkarte startet neu */
function redeemVoucher(vid, itemId, who, amt, oid) {
  const v = S.vouchers.find((x) => x.id === vid); if (!v || v.status !== 'available') return { ok: false, why: 'voucher' };
  if (!vOk(v)) return { ok: false, why: 'exp' };
  if (amt != null && amt < vMinOf(v)) return { ok: false, why: 'min', need: vMinOf(v) - amt };
  const p = itemId ? prod(itemId) : null; if (itemId && (!p || !rewardOptions().some((r) => r.id === itemId) || avail(itemId) < 1)) return { ok: false, why: 'item' };
  v.status = 'redeemed'; v.redeemedAt = Date.now(); v.item = p ? p.id : null; if (oid) v.order = oid;
  /* §75: Stempel wurden schon beim Füllen der Karte verrechnet – Einlösen setzt sie nicht mehr zurück */
  const c = custRef(v.cust); if (c) c.rewards = (c.rewards || 0) + 1;
  addLog(vName(v) + ' ' + v.id + ' eingelöst' + (p ? ' · ' + p.name : ''), who);
  return { ok: true, voucher: v };
}
function plog(id, txt, who) { const L = (S.plog[id] = S.plog[id] || []); L.unshift({ t: Date.now(), txt, who: who || 'Händler-Demo' }); S.plog[id] = L.slice(0, 25); }
function addLog(txt, who) { S.log.unshift({ t: Date.now(), txt, who: who || 'Händler-Demo' }); S.log = S.log.slice(0, 80); }
function notify(txt, sub, ic = 'receipt', k, id) { S.notifs.unshift({ id: id || 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t: Date.now(), txt, sub, ic, k, read: false }); S.notifs = S.notifs.slice(0, 30); }

/* ==========================================================================
   EINKÄUFE AN DER THEKE · ersetzt das Abholsystem
   Der Händler bucht einen Einkauf (Betrag oder Positionen) für ein Club-Mitglied.
   Daraus folgen Stempel (1 pro stampMin, max. stampsReq pro Einkauf), Coins und später Punkte.
   Vape-/Pfand-Anteil (ex) zählt nie.
   ========================================================================== */
const order = (id) => S.orders.find((o) => o.id === id || o.code === id);
/* Feier-Stufe eines Einkaufs nach dem Warenwert, der zählt (ohne Vape/Pfand): 0 Basis · 1 Kirsch-Kick · 2 Lila-Welle · 3 Gold-Krone */
const FX_TIER = ['Basis', 'Kirsch-Kick', 'Lila-Welle', 'Gold-Krone'];
const fxTier = (cents) => { const t = S.settings.fxTiers || [1000, 2500, 4000]; return cents >= t[2] ? 3 : cents >= t[1] ? 2 : cents >= t[0] ? 1 : 0; };
/* §103 Punkte je Einkaufstag: 5 pro Euro, ab der Lila-Welle (25 €) doppelt, mindestens 20 – niemand bekommt weniger als vorher (20/200/400).
   Zählt der beste Einkauf des Tages (zweiter Einkauf stockt auf, nie doppelt). */
const buyPts = (cents) => ptsFor(cents, S.settings.fxTiers[1]);
const ptsRule = () => PTS_EUR + ' Punkte pro Euro, ab ' + eurK(S.settings.fxTiers[1]) + ' doppelt';
/* §103 Doppelte Stempel an einem festen, schwachen Wochentag (0 = Sonntag … 6 = Samstag, −1 = aus) */
const dblOn = (t = Date.now()) => { const k = S.settings.dblDay; return k >= 0 && new Date(berlin(new Date(t)).date + 'T12:00:00Z').getUTCDay() === k; };
const stampN = (t) => (dblOn(t) ? 2 : 1);
const dblTxt = () => (S.settings.dblDay >= 0 ? WDL[S.settings.dblDay] + 's gibt es 2 Stempel statt 1' : '');
const eurK = (c) => (c % 100 ? eur(c) : c / 100 + '\u00a0€');
/* Nächstes lohnendes Ziel für einen Warenwert: erst der Stempel, dann der Punkte-Sprung. null = ganz oben */
function nextGoal(cents, noStamp) {
  const t = S.settings.fxTiers, min = S.settings.stampMin;
  if (!noStamp && cents < min) return { k: 'stamp', gap: min - cents, at: min };
  for (const i of [1, 2]) if (cents < t[i]) return { k: 'pts', gap: t[i] - cents, at: t[i], from: buyPts(cents), to: buyPts(t[i]) };
  return null;
}
const goalTxt = (g) => !g ? '' : g.k === 'stamp' ? `Noch <b>${eur(g.gap)}</b> bis ${eurK(g.at)} – dann gibt’s <b>einen Stempel</b>` : `Noch <b>${eur(g.gap)}</b> bis ${eurK(g.at)} – dann <b>${g.to} statt ${g.from} Punkte</b>`;
const buys = () => S.orders;
function newCode() { let c; do { S.seq += 1; c = 'EK-' + S.seq; } while (S.orders.some((o) => o.code === c)); return c; }
const sameDay = (a, b) => berlin(new Date(a)).date === berlin(new Date(b)).date;
const stampedToday = (cid, t = Date.now()) => S.orders.some((o) => o.cust === cid && o.stamp && sameDay(o.createdAt, t));
function bookBuy({ custId, amount, ex = 0, lines, name, src = 'theke', who, vid, ref }) {
  const c0 = cust(custId); if (!c0) throw new Error('cust');
  const V = vid ? S.vouchers.find((v) => v.id === vid && v.cust === custId) : null; if (vid && !vOk(V)) throw new Error('voucher');
  let L = null;
  if (lines && lines.length) {
    L = lines.map((l) => { const p = prod(l.id); return p ? { id: p.id, name: p.name, qty: clamp(int(l.qty, 1), 1, 99), price: p.priceInCents, dep: p.depositInCents, ex: !!p.adult } : null; }).filter(Boolean);
    if (!L.length) throw new Error('empty');
  } else { amount = clamp(int(amount), 0, 100000); ex = clamp(int(ex), 0, amount); if (!amount) throw new Error('amount'); }
  const c = newCode(), now = Date.now();
  const o = mkBuy({ code: c, cust: custId, name: name || c0.name, lines: L, amount, ex, at: now, src });
  /* §75: 1 Gutschein pro Einkauf – Mindesteinkauf zählt ohne Vapes/Pfand (eligible) */
  if (V) { if (o.totals.eligible < vMinOf(V)) throw new Error('min'); o.totals.vou = Math.min(vVal(V), o.totals.eligible); o.vou = V.id; }
  S.orders.unshift(o); S.orders = S.orders.slice(0, 400);
  if (V) redeemVoucher(V.id, null, who || 'Theke', null, o.id);
  const stamped = complete(o), rf = ref ? refApply(o, ref) : null;
  addLog('Einkauf ' + c + ' · ' + o.name + ' · ' + eur(o.totals.total) + (o.vou ? ' · −' + eur(o.totals.vou) + ' Gutschein' : '') + (stamped ? ' · +' + stamped + ' Stempel' : ''), who);
  return { order: o, stamped, card: o.card || null, welc: o.welc || null, ref: rf, pay: o.totals.total - (o.totals.vou || 0) };
}
/* Einkauf verbuchen (§75 2-€-Club): 1 Stempel pro Tag ab stampMin;
   in den ersten Besuchen zusätzlich ein Willkommens-Gutschein. Liefert die Stempelzahl. */
function complete(o) {
  if (o.completed) return 0;
  o.completed = true;
  const c = custRef(o.cust), st = S.settings, paid = o.totals.eligible - (o.totals.vou || 0); let stamped = 0;
  if (c) {
    /* Stempel-Regel: 1 Stempel pro Tag ab Mindestwert (bezahlter Warenwert ohne Vape/Pfand) */
    const nPrev = visitsBefore(o.cust, o), n = !o.stamp && paid >= st.stampMin && !stampedToday(o.cust, o.createdAt) ? stampN(o.createdAt) : 0;
    if (n > 0) {
      const v = addStamps(c, n, o.id); o.stamp = true; o.stamps = n; stamped = n; if (v) o.card = v.id;
      if (c.id === S.me) S.pending = (S.pending || 0) + n;
    }
    /* Willkommen: jeder der ersten Besuche bringt 2 € fürs nächste Mal (ab 20 € Einkauf: 4 € ab 20 €) */
    if (st.welc > 0 && nPrev < st.welc && o.totals.eligible > 0) {
      const hi = st.welcHi > 0 && o.totals.eligible >= st.welcHi, w = issueVoucher(o.cust, 'welc-' + o.id, { kind: 'welc', val: hi ? PROMO_VAL * 2 : PROMO_VAL, min: hi ? st.welcHi : st.vMin, step: nPrev + 1 });
      if (w) { o.welc = w.id; if (o.cust === S.me) inboxAdd('🎟 Willkommen ' + w.step + '/' + st.welc + ': ' + vName(w) + ' fürs nächste Mal', 'gift', { big: eTag(vVal(w)), kick: 'ab ' + eur(vMinOf(w)) + ' · ' + st.vDays + ' Tage gültig' }); }
    }
    if (o.card && o.cust === S.me) inboxAdd('Karte voll! Dein Gratis-Snack liegt bereit', 'gift', { big: 'GRATIS', kick: 'Snack bis ' + eur(st.rewardMax) + ' · ohne Mindesteinkauf · ' + st.vDays + ' Tage gültig' });
    c.last = Date.now();
  }
  if (o.cust === S.me) {
    const coins = kkOrder(o), pts = wkOnBuy(o) || 0;
    /* Ankunft auf dem Kunden-Handy: Kapsel oben, Konfetti der Stufe, Coins fliegen in den Zähler */
    const full = !!o.card, tier = full ? 3 : fxTier(o.totals.eligible);
    S.ui.arr = { t: Date.now(), code: o.code, tier, full, stamp: stamped, coins, pts, cents: o.totals.total };
    notify((full ? 'Karte voll · Gratis-Snack bereit' : stamped ? '+' + stamped + ' Stempel' : 'Einkauf gebucht') + ' · ' + eur(o.totals.total), (tier ? FX_TIER[tier] + '-Einkauf · ' : '') + [COINS() ? '+' + coins + ' Coins' : '', pts ? '+' + pts + ' Punkte' : ''].filter(Boolean).join(' · '), full ? 'gift' : 'star', 'buy', 'buy-' + o.id);
  }
  return stamped;
}
/* Club-Takt beim Start und stündlich (nur für das eigene Konto, nur Postfach in der App – keine SMS):
   Comeback nach cbDays ohne Besuch, Geburtstag, Erinnerung 3 Tage vor Ablauf */
function clubTick(t = Date.now()) {
  const st = S.settings, m = me(); if (!m) return [];
  const out = [], mine = S.orders.filter((o) => o.cust === m.id), lastV = Math.max(0, ...mine.map((o) => o.createdAt || 0));
  if (st.cbDays > 0 && lastV && t - lastV >= st.cbDays * DAY && !S.vouchers.some((v) => v.cust === m.id && v.kind === 'cb' && v.at > lastV)) {
    const v = issueVoucher(m.id, 'cb-' + lastV, { kind: 'cb', days: 7 });
    if (v) { out.push(v); inboxAdd('Wir vermissen dich! ' + vName(v) + ' bis ' + new Date(v.exp).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'numeric' }), 'gift', { big: eTag(vVal(v)), kick: 'Comeback · ab ' + eur(vMinOf(v)) }); }
  }
  const bd = typeof m.bday === 'string' && /^\d\d-\d\d$/.test(m.bday) ? m.bday : '', today = berlin(new Date(t)).date;
  if (bd && today.slice(5) === bd && !S.vouchers.some((v) => v.cust === m.id && v.src === 'bday-' + today.slice(0, 4))) {
    const v = issueVoucher(m.id, 'bday-' + today.slice(0, 4), { kind: 'bday' });
    if (v) { out.push(v); inboxAdd('Alles Gute zum Geburtstag! ' + vName(v) + ' für dich', 'gift', { big: eTag(vVal(v)), kick: 'Geburtstag · ab ' + eur(vMinOf(v)) }); }
  }
  validVs(m.id).forEach((v) => { const d = vDaysLeft(v, t); if (d != null && d <= 3 && !v.warned) { v.warned = true; out.push(v); inboxAdd('Dein ' + vName(v) + ' läuft ' + (d <= 1 ? 'morgen' : 'in ' + d + ' Tagen') + ' ab', 'clock', { kick: 'Ab ' + eur(vMinOf(v)) + ' Einkauf · Code ' + v.id }); } });
  if (out.length) save();
  return out;
}
/* Kundendatensatz zum Ändern (benannte Kunden direkt, generierte über Overrides) */
function custRef(id) {
  const n = S.cust.find((c) => c.id === id); if (n) return n;
  const g = custs().find((c) => c.id === id); if (!g) return null;
  const adj = S.cadj[id] = S.cadj[id] || {};
  return { get id() { return id; }, get stamps() { return adj.stamps ?? g.stamps; }, set stamps(v) { adj.stamps = v; }, get rewards() { return adj.rewards ?? g.rewards; }, set rewards(v) { adj.rewards = v; }, set last(v) { adj.last = v; } };
}

/* H2 · Live-Status für den Hero, nur aus S.settings und der Uhr (Sonntag Ruhetag wie in dayInfo) */
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
function shopStatus(d = new Date(), set = S.settings) {
  const b = berlin(d), [y, mo, da] = b.date.split('-').map(Number), wd = (k) => new Date(Date.UTC(y, mo - 1, da + k, 12)).getUTCDay();
  const shut = (k) => wd(k) === 0, day = (k) => (k === 0 ? 'heute' : k === 1 ? 'morgen' : WD[wd(k)]);
  let st, txt;
  if (!shut(0) && b.min >= set.open && b.min < set.close) { const left = set.close - b.min; st = left <= 30 ? 'soon' : 'open'; txt = left <= 30 ? `Schließt in ${left} Min` : 'Geöffnet · bis ' + hm(set.close); }
  else { let k = !shut(0) && b.min < set.open ? 0 : 1; while (shut(k) && k < 7) k++; st = 'closed'; txt = (shut(0) ? 'Heute Ruhetag · öffnet ' : 'Öffnet ') + day(k) + ' ' + hm(set.open); }
  return { st, txt };
}
