/* ==========================================================================
   SÖMMERDA DRINKS · Kundenansicht (Entdecken · Shop · Punkte · Mein Club · Profil)
   Daten: gemeinsamer Bestand (sd.db.v1) · Gerät: Tüte, Anmeldung (sd.dev.v1)
   ========================================================================== */
const P = SD_CONFIG.pilot, S = SD_CONFIG.store;
const DEV_KEY = 'sd.dev.v1';
const DEV0 = () => ({ v: 1, mid: null, bag: [], pick: 0, favs: [], mine: [], seen: {}, seenSt: {}, sugg: '', mixes: [], saved: null, vid: 'g' + Math.random().toString(36).slice(2, 10), src: '', trail: 0 });
let dev = loadDev();
function loadDev() { try { const v = JSON.parse(LS.get(DEV_KEY) || 'null'); if (v && v.v === 1) return Object.assign(DEV0(), v); } catch (e) { /* defekt → neu */ } return DEV0(); }
const saveDev = () => LS.set(DEV_KEY, JSON.stringify(dev));
const me = () => (dev.mid && C.member(dev.mid)) || null;
const mode = () => C.db.cfg.mode;
const MODE_T = { reserve: 'Kein Kauf im Internet. Du entscheidest und bezahlst bei Abholung.', order: 'Simulation: verbindliche Bestellung. Bezahlt wird bei Abholung im Laden.' };
const FINAL_L = { reserve: 'Unverbindlich reservieren', order: 'Zahlungspflichtig bestellen' };
const ST_I = { requested: 'clock', preparing: 'box', ready: 'check', done: 'receipt', rejected: 'x', cancelled: 'x', noshow: 'x' };
const nameOf = (k, id) => ((k === 'b' ? C.bundle(id) : C.item(id)) || {}).name || id;
const MUSTER = {
  email: 'Ich möchte von Sömmerda Drinks per E-Mail an verfügbare Punkterabatte für Snacks und Getränke erinnert werden. Frühestens 7 Tage nach meinem Einkauf, höchstens einmal in 14 Tagen.',
  sms: 'Ich möchte von Sömmerda Drinks per SMS erfahren, wenn ein von mir vorgemerktes Lebensmittel wieder da ist. Frühestens 30 Tage nach meinem Einkauf, höchstens einmal in 45 Tagen.',
  perso: 'Für diese Erinnerungen darf Sömmerda Drinks meine bestätigten Besuchstage, meinen Punktestand und meine vorgemerkten Lebensmittel berücksichtigen.'
};
const PLACE = () => S.address ? esc(S.name + ', ' + S.address) : esc(S.name) + ' · Adresse folgt nach Freigabe';
const head = (id, title, kicker) => `<div class="sh-head"><div style="flex:1;min-width:0">${kicker ? `<p class="kicker" style="padding-top:8px">${kicker}</p>` : ''}<h2 id="${id}">${esc(title)}</h2></div><button class="icon-btn dlg-x" type="button" data-close aria-label="Schließen">${ic('x')}</button></div>`;

/* ---------- Bestellungen dieses Geräts ---------- */
const mine = () => C.db.orders.filter((o) => (dev.mid && o.member === dev.mid) || dev.mine.includes(o.token)).sort((a, b) => b.created - a.created);
const openMine = () => mine().filter(C.isOpen).sort((a, b) => a.slot.start - b.slot.start);
const slotL = (o) => { const d = T.dayKey(o.slot.start), td = T.dayKey(C.now()); return (d === td ? 'Heute' : d === T.addDays(td, 1) ? 'Morgen' : T.dateL(o.slot.start)) + ' ' + T.hm(o.slot.start) + '–' + T.hm(o.slot.end); };
function lastBag() {
  const m = me(), saved = m ? m.saved : dev.saved, done = mine().filter((o) => o.state === 'done');
  if (saved && saved.length) return { lines: saved, from: 'saved', o: done[0] || null };
  if (done.length) return { lines: done[0].lines.map((l) => [l.k, l.id, l.qty]), from: 'order', o: done[0] };
  return null;
}

/* ---------- Tüte ---------- */
const bq = (k, id) => (dev.bag.find((l) => l[0] === k && l[1] === id) || [0, 0, 0])[2];
const bagN = () => dev.bag.reduce((a, l) => a + l[2], 0);
function maxFor(k, id) { const a = C.avail(k, id); return a.state === 'ask' ? P.maxQty : Math.min(P.maxQty, a.n); }
function pickNow() { const m = me(); return m && dev.pick && C.availPts(m.id) >= dev.pick ? dev.pick : 0; }
const quote = () => C.quote(dev.bag, pickNow());
function setQ(k, id, n, defer) {
  n = Math.max(0, Math.min(n, maxFor(k, id)));
  const i = dev.bag.findIndex((l) => l[0] === k && l[1] === id), was = bagN();
  if (!n) { if (i >= 0) dev.bag.splice(i, 1); } else if (i >= 0) dev.bag[i][2] = n; else dev.bag.push([k, id, n]);
  if (!dev.bag.length) { dev.sugg = ''; co.reqId = ''; }
  saveDev(); if (!defer) refreshQty(k, id); bagBar(true, !was);
  if ($('#dlgCo').open) keepFocus(renderCo);
  return n;
}
function qtyCtl(k, id) {
  const n = bq(k, id), a = C.avail(k, id), nm = esc(nameOf(k, id)), d = `data-k="${k}" data-id="${id}"`;
  if (!n) {
    if (a.state === 'out') return `<div class="qty" data-q="${k}:${id}"><button class="add" type="button" disabled aria-label="${nm}: online vergriffen">${ic('x')}</button></div>`;
    return `<div class="qty" data-q="${k}:${id}"><button class="add" type="button" data-act="add" ${d} aria-label="${nm} in die Tüte"><span class="pl">${ic('plus')}</span><span class="ck">${ic('check')}</span></button></div>`;
  }
  return `<div class="qty" data-q="${k}:${id}"><div class="step" role="group" aria-label="Menge ${nm}"><button type="button" data-act="dec" ${d} aria-label="${n === 1 ? 'Aus der Tüte nehmen' : 'Eins weniger'}">${ic(n === 1 ? 'trash' : 'minus')}</button><b class="num">${n}</b><button type="button" data-act="inc" ${d} ${n >= maxFor(k, id) ? 'disabled' : ''} aria-label="Eins mehr">${ic('plus')}</button></div></div>`;
}
function refreshQty(k, id) {
  $$(`[data-q="${k}:${id}"]`).forEach((el) => {
    const act = el.contains(document.activeElement) ? document.activeElement.dataset.act : '';
    el.outerHTML = qtyCtl(k, id);
  });
  $$(`[data-q="${k}:${id}"]`).forEach((el) => { const pc = el.closest('.pc'); if (pc) pc.classList.toggle('has-q', bq(k, id) > 0); });
  const f = document.activeElement; if (!f || f === document.body) { const n = bq(k, id), el = $(`[data-q="${k}:${id}"] ${n ? '[data-act=inc]:not(:disabled),[data-act=dec]' : '[data-act=add]'}`); if (el && lastQtyFocus) el.focus({ preventScroll: true }); }
  lastQtyFocus = false;
}
let lastQtyFocus = false;
function keepFocus(fn) {
  const a = document.activeElement, sel = a && a.dataset && a.dataset.act ? `[data-act="${a.dataset.act}"]${a.dataset.k ? `[data-k="${a.dataset.k}"]` : ''}${a.dataset.id ? `[data-id="${a.dataset.id}"]` : ''}${a.dataset.v ? `[data-v="${a.dataset.v}"]` : ''}` : (a && a.id ? '#' + a.id : '');
  const sc = $('#dlgCo .sh-body'), top = sc ? sc.scrollTop : 0; fn();
  const sc2 = $('#dlgCo .sh-body'); if (sc2) sc2.scrollTop = top;
  if (sel) { const n = $(sel); if (n && !n.disabled) n.focus({ preventScroll: true }); else if (a && a.dataset && (a.dataset.act === 'dec' || a.dataset.act === 'inc')) { const f = $('#dlgCo .sh-foot .btn'); if (f) f.focus({ preventScroll: true }); } }
}
function bagBar(pulse, first) {
  const n = bagN(), on = n > 0, bar = $('#bagbar'), btn = $('#bagBtn');
  document.body.classList.toggle('has-bag', on); bar.classList.toggle('on', on); bar.toggleAttribute('inert', !on);
  if (!on) return;
  const t = quote(); $('#bbN').textContent = n; tween($('#bbT'), t.total, eur);
  btn.setAttribute('aria-label', 'Tüte ansehen, ' + plural(n, 'Artikel', 'Artikel') + ', ' + eur(t.total));
  if (pulse) { const c = $('#bbN'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
  if (first) { btn.classList.remove('glow'); void btn.offsetWidth; btn.classList.add('glow'); if (!dev.trail) { const l = $('#bbL'); l.classList.add('trail'); setTimeout(() => l.classList.remove('trail'), 1000); dev.trail = 1; saveDev(); } }
}

/* ---------- Bausteine ---------- */
const AVB = { ok: 'b-ok', low: 'b-warn', out: 'b-err', ask: 'b-vio' };
function pcard(p) {
  const a = C.avail('i', p.id), n = bq('i', p.id);
  return `<article class="pc${n ? ' has-q' : ''}"><div class="art" style="--pc:${p.color}">${artSvg(p)}</div>
  <div class="badges">${p.isNew ? '<span class="badge b-vio">Neu</span>' : ''}</div>
  <button class="fav" type="button" data-act="fav" data-id="${p.id}" aria-pressed="${isFav(p.id)}" aria-label="${esc(p.name)} merken">${ic('heart')}</button>
  <div class="pc-in"><h3><button class="pc-hit" type="button" data-act="prod" data-id="${p.id}" aria-label="${esc(p.name)}, Details und Zutaten"></button>${esc(p.name)}</h3>
  <p class="pc-meta">${esc(p.country)} · ${esc(p.weight)}</p><p class="av ${a.state}">${a.label}</p>
  <div class="pc-foot"><span class="price num">${eur(p.priceInCents)}<small>${p.depositInCents ? '+ ' + eur(p.depositInCents) + ' Pfand' : 'ohne Pfand'}</small></span>${qtyCtl('i', p.id)}</div></div></article>`;
}
function bcard(b) {
  const a = C.avail('b', b.id);
  return `<article class="bundle" style="--bc:${b.c}"><div class="b-top">${bundleArt(b)}<span class="badge b-av ${AVB[a.state]}">${a.label}</span></div>
  <div class="b-in"><h3>${esc(b.name)}</h3><p class="b-items">${b.items.map((id) => esc(C.item(id).name)).join(' · ')}</p>
  <button class="link" type="button" data-act="bprod" data-id="${b.id}" style="min-height:40px;align-self:flex-start">Inhalt, Preise & Zutaten</button>
  <div class="b-foot"><span class="price num" style="flex:1">${eur(b.price)}<small>${b.dep ? '+ ' + eur(b.dep) + ' Pfand' : 'ohne Pfand'}</small></span>${qtyCtl('b', b.id)}</div></div></article>`;
}
const isFav = (id) => { const m = me(); return (m ? m.favs : dev.favs).includes(id); };
const STARS = '<svg class="stars" viewBox="0 0 64 64" aria-hidden="true"><path d="M44 4l3.4 8.6L56 16l-8.6 3.4L44 28l-3.4-8.6L32 16l8.6-3.4z" fill="currentColor"/><path d="M18 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="currentColor" opacity=".7"/><path d="M52 40l1.4 3.6L57 45l-3.6 1.4L52 50l-1.4-3.6L47 45l3.6-1.4z" fill="currentColor" opacity=".55"/></svg>';
const COIN_SM = () => COIN('coin-live');

/* ---------- Seiten & Navigation ---------- */
const PAGES = ['entdecken', 'shop', 'punkte', 'club', 'profil'];
const TITLES = { entdecken: 'Entdecken', shop: 'Shop', punkte: 'Punkte', club: 'Mein Club', profil: 'Profil' };
let cur = '';
const REND = { entdecken: rEnt, shop: rShop, punkte: rPts, club: rClub, profil: rProf };
function show(p) {
  const prev = cur; cur = p;
  PAGES.forEach((x) => { const s = $('#p-' + x); s.classList.toggle('on', x === p); s.classList.remove('in-r', 'in-l', 'in-f'); s.style.transform = ''; s.style.opacity = ''; });
  $$('[data-nav]').forEach((a) => (a.dataset.nav === p ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  REND[p]();
  if (prev && prev !== p) { if (!RM()) $('#p-' + p).classList.add(PAGES.indexOf(p) > PAGES.indexOf(prev) ? 'in-r' : 'in-l'); window.scrollTo(0, 0); }
  document.title = TITLES[p] + ' · Sömmerda Drinks · Demo';
}
const renderCur = () => { if (cur) REND[cur](); navCoin(); };
const go = (p) => { if (location.hash !== '#' + p) location.hash = p; else show(p); };
function route() {
  let h = decodeURIComponent(location.hash.slice(1));
  const rep = (x) => history.replaceState(history.state, '', location.pathname + '#' + x);
  if (/^admin/i.test(h) || /^(haendler|merchant|team)/i.test(h)) { rep('entdecken'); h = 'entdecken'; }
  if (h === 'mix' || h === 'shop/tuete') { rep('shop'); h = 'shop'; if (cur !== 'shop') show('shop'); openMix(); return; }
  if (h.startsWith('beleg/')) { const tok = h.slice(6).replace(/[^a-z0-9]/g, ''); rep('club'); h = 'club'; show('club'); openByToken(tok); return; }
  show(PAGES.includes(h) ? h : 'entdecken');
}
window.addEventListener('hashchange', route);
/* Wischen: genau eine Seite, nur bei klar horizontaler Absicht, nie in Dialogen, Feldern und Querlisten */
(() => {
  const main = $('#main'); let x0 = 0, y0 = 0, t0 = 0, lock = '', pg = null;
  main.addEventListener('touchstart', (e) => {
    lock = ''; if (Dlg.any || e.touches.length !== 1 || e.target.closest('input,textarea,select,label,[data-noswipe],.hs,.chips,.step,.slots')) { lock = 'n'; return; }
    const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; t0 = performance.now(); pg = $('#p-' + cur);
  }, { passive: true });
  main.addEventListener('touchmove', (e) => {
    if (lock === 'n' || lock === 'y' || !pg) return; const t = e.touches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    if (!lock) { if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.4) lock = 'x'; else if (Math.abs(dy) > 10) { lock = 'y'; return; } else return; }
    const i = PAGES.indexOf(cur), edge = (dx > 0 && i === 0) || (dx < 0 && i === PAGES.length - 1);
    if (!RM()) { pg.style.transition = 'none'; pg.style.transform = `translateX(${(dx * (edge ? 0.1 : 0.34)).toFixed(1)}px)`; pg.style.opacity = String(1 - Math.min(0.3, Math.abs(dx) / 1100)); }
  }, { passive: true });
  const end = (e) => {
    if (lock !== 'x' || !pg) { lock = ''; return; } lock = '';
    const t = e.changedTouches[0], dx = t.clientX - x0, v = Math.abs(dx) / Math.max(1, performance.now() - t0), i = PAGES.indexOf(cur);
    const to = (Math.abs(dx) > innerWidth * 0.27 || (Math.abs(dx) > 40 && v > 0.5)) ? (dx < 0 ? i + 1 : i - 1) : i;
    if (to !== i && to >= 0 && to < PAGES.length) { pg.style.transition = ''; go(PAGES[to]); return; }
    pg.style.transition = 'transform .2s var(--ease),opacity .2s'; pg.style.transform = ''; pg.style.opacity = ''; const p0 = pg; setTimeout(() => (p0.style.transition = ''), 240);
  };
  main.addEventListener('touchend', end, { passive: true }); main.addEventListener('touchcancel', end, { passive: true });
})();

/* ---------- Entdecken ---------- */
function rEnt() {
  const m = me(), open = openMine(), last = lastBag();
  let hero;
  if (open.length) hero = heroStatus(open[0]);
  else if (last) {
    const ps = last.lines.slice(0, 3), more = last.lines.length - 3;
    hero = `<div class="hero">${STARS}<p class="kicker">${m ? 'Hallo, ' + esc(m.name) : 'Auf diesem Gerät'}</p><h1>Deine letzte Tüte</h1>
    <div class="bag3">${ps.map(([k, id]) => k === 'b' ? `<span class="art" style="--pc:${C.bundle(id).c}">${artSvg(C.item(C.bundle(id).items[0]))}</span>` : `<span class="art" style="--pc:${C.item(id).color}">${artSvg(C.item(id))}</span>`).join('')}${more > 0 ? `<span class="more">+${more}</span>` : ''}</div>
    <p>${last.lines.map(([k, id, q]) => q + '× ' + esc(nameOf(k, id))).join(' · ')}</p>
    <div class="acts"><button class="btn btn-p btn-l" type="button" data-act="reorder">${ic('repeat')}Nochmal einpacken</button><button class="btn btn-g on-dark" type="button" data-act="tryNew">${ic('sparkle')}Eine neue Sorte probieren</button></div></div>`;
  } else {
    hero = `<div class="hero">${STARS}<p class="kicker">${esc(S.city)} · Abholen statt suchen</p><h1>Deine Tüte zum Abholen</h1>
    <p>Sieh vorher, was da ist. Tüte packen, Abholzeit wählen, im Laden entscheiden.</p>
    <div class="acts"><button class="btn btn-p btn-l" type="button" data-act="mix">${ic('sparkle')}Tüte zusammenstellen</button><a class="btn btn-g on-dark" href="#shop">${ic('grid')}Sortiment ansehen</a></div></div>`;
  }
  const news = C.ITEMS.filter((p) => p.isNew && C.avail('i', p.id).state !== 'out').slice(0, 4);
  $('#ent').innerHTML = `<div class="ent"><div>${hero}<div class="mode-pill">${ic('info')}<span>${MODE_T[mode()]}</span></div></div>
  <div><section class="sec" style="margin-top:22px" aria-labelledby="h-try"><div class="sec-h"><div style="flex:1"><p class="kicker">Diese Woche zum Probieren</p><h2 id="h-try">Fertige Tüten</h2></div><a class="link" href="#shop">Alles ansehen</a></div>
  <div class="hs" data-noswipe>${C.BUNDLES.map(bcard).join('')}</div><p class="tiny">Preis = Summe der Einzelpreise, keine Ersparnis versprochen. Jede Tüte hat ein kleines Online-Kontingent, getrennt vom Laufkundengeschäft.</p></section>
  <section class="sec" aria-label="So funktioniert's"><ol class="how"><li>Sorten aussuchen</li><li>Abholzeit wählen</li><li>Im Laden prüfen &amp; bezahlen</li></ol></section></div></div>
  ${news.length ? `<section class="sec" aria-labelledby="h-new"><div class="sec-h"><h2 id="h-new">Neu da</h2><a class="link" href="#shop" data-act="filNew">Alle neuen</a></div><div class="grid">${news.map(pcard).join('')}</div></section>` : ''}
  <section class="sec info2" aria-label="Weg und Öffnungszeiten">${wayCard()}${hoursCard()}</section>
  <footer class="foot"><p><b>${esc(S.name)}</b> · ${esc(S.handle)} · Demo-Variante auf Basis von DOM DROPS. Kein offizieller Auftritt.</p><p>Impressum und Datenschutzhinweise ergänzt der Betreiber vor einer Veröffentlichung. <button class="link" type="button" data-act="terms" style="min-height:32px">Teilnahmebedingungen Punkte</button></p></footer>`;
}
function heroStatus(o) {
  const i = ['requested', 'preparing', 'ready', 'done'].indexOf(o.state), ready = o.state === 'ready';
  return `<div class="hero hero-st">${STARS}<p class="kicker">Deine Abholung · ${o.no}</p><h1>${ready ? 'Deine Tüte ist bereit' : C.LABEL[o.state]}</h1>
  <div class="st-steps" aria-hidden="true">${[0, 1, 2, 3].map((x) => `<i class="${x <= i ? 'on' : ''}"></i>`).join('')}</div>
  <p>${slotL(o)} · ${PLACE()}</p>${ready ? `<p class="code" aria-label="Abholcode ${o.code.split('').join(' ')}">${o.code}</p>` : '<p>Wir prüfen deine Tüte. Warte bitte auf die Abholbestätigung.</p>'}
  <div class="acts"><button class="btn btn-p btn-l" type="button" data-act="rcpt" data-id="${o.id}">${ic(ready ? 'qr' : 'receipt')}${ready ? 'Abholcode zeigen' : 'Abholung verwalten'}</button></div></div>`;
}
function wayCard() {
  return `<div class="card"><div class="row" style="margin-bottom:6px">${ic('pin').replace('<svg', '<svg style="width:22px;height:22px;color:var(--red)"')}<h3>Weg zum Laden</h3></div>
  ${S.address ? `<p>${esc(S.address)}</p>` : `<p class="muted small">Adresse und Route zeigen wir erst, wenn der Inhaber sie bestätigt hat. Bis dahin steht hier bewusst keine ungeprüfte Angabe und kein erfundener Kartenlink.</p>`}
  ${S.questionChannel ? `<a class="link" href="${esc(S.questionChannel)}">Frage zu einer Sorte stellen</a>` : ''}</div>`;
}
function hoursCard() {
  const today = new Date(C.now()).toLocaleDateString('de-DE', { weekday: 'long', timeZone: 'Europe/Berlin' });
  const tk = T.dayKey(C.now()); let hol = ''; for (let i = 0; i < 14 && !hol; i++) { const k = T.addDays(tk, i), h = C.holiday(k); if (h) hol = h + ' (' + T.dateL(T.keyTs(k, 12)) + '): geschlossen'; }
  return `<div class="card"><div class="row" style="margin-bottom:6px">${ic('clock').replace('<svg', '<svg style="width:22px;height:22px;color:var(--red)"')}<h3 style="flex:1">Öffnungszeiten</h3>${S.hoursVerified ? '' : '<span class="badge b-warn">Beispiel</span>'}</div>
  <div class="hours">${C.weekHours().map(([d, h]) => `<div class="${d === today ? 'today' : ''}"><span>${d}</span><span>${h}</span></div>`).join('')}</div>
  <p class="tiny" style="margin-top:8px">${S.hoursVerified ? '' : 'Beispielzeiten, vor dem Start mit dem Inhaber abgleichen. '}Feiertage in Thüringen sind berücksichtigt.${hol ? ' ' + hol + '.' : ''}</p></div>`;
}

/* ---------- Shop ---------- */
const SH = { tab: 'candy', q: '', fil: new Set() };
const TABS = [['vape', 'Vapes'], ['candy', 'Süßigkeiten'], ['drinks', 'Getränke'], ['snacks', 'Snacks']];
const FILS = [
  ['japan', 'Japan', 'land', (p) => p.country === 'Japan'], ['usa', 'USA', 'land', (p) => p.country === 'USA'],
  ['sauer', 'sauer', 'gs', (p) => (p.tags || []).includes('sour')], ['scharf', 'scharf', 'gs', (p) => (p.tags || []).includes('spicy')],
  ['neu', 'neu', 'neu', (p) => p.isNew], ['vorraetig', 'vorrätig', 'vr', (p) => ['ok', 'low'].includes(C.avail('i', p.id).state)]
];
const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss');
const TAG_DE = { sour: 'sauer', sweet: 'suess suss', spicy: 'scharf', salty: 'salzig', fruity: 'fruchtig' };
const hay = (p) => p._h || (p._h = norm([p.name, p.country, p.flavor, p.catLabel, p.weight].concat((p.tags || []).map((t) => TAG_DE[t] || t)).join(' ')));
function lev(a, b) { const d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return d[b.length]; }
function match(p, q) { const h = hay(p), words = h.split(/[^a-z0-9]+/).filter(Boolean); return norm(q).split(/\s+/).filter(Boolean).every((t) => h.includes(t) || (t.length >= 4 && words.some((w) => lev(t, w.slice(0, t.length + 1)) <= (t.length >= 7 ? 2 : 1) || lev(t, w) <= (t.length >= 7 ? 2 : 1)))); }
const VAPE = `<div class="vape"><span class="v18" aria-hidden="true">18+</span><h2>Vapes nur im Laden</h2><p>Abgabe ausschließlich an Erwachsene nach Altersprüfung vor Ort. Online zeigen wir keinen Katalog, nehmen keine Bestellungen oder Reservierungen an und verbinden Vapes nicht mit Punkten, Rabatten, Tüten oder Nachrichten.</p><ul><li>Ein Klick auf „Ich bin 18“ oder eine Anmeldung ersetzt keine Altersprüfung.</li><li>Auch nikotinfreie Varianten werden hier nicht beworben.</li><li>Fragen dazu bitte direkt im Laden.</li></ul></div>`;
function initShop() {
  $('#tabs').innerHTML = TABS.map(([id, l]) => `<button class="tab" role="tab" type="button" id="tab-${id}" data-tab="${id}" aria-selected="false" aria-controls="shopBody">${l}${id === 'vape' ? '<span class="t18" aria-label="ab 18">18+</span>' : ''}</button>`).join('');
  $('#fil').innerHTML = FILS.map(([id, l]) => `<button class="chip" type="button" data-fil="${id}" aria-pressed="false">${l}</button>`).join('');
  $('#tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (!b) return; SH.tab = b.dataset.tab; rShop(); });
  $('#tabs').addEventListener('keydown', (e) => { if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return; const i = TABS.findIndex((t) => t[0] === SH.tab); const n = e.key === 'Home' ? 0 : e.key === 'End' ? TABS.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + TABS.length) % TABS.length; SH.tab = TABS[n][0]; rShop(); $('#tab-' + SH.tab).focus(); e.preventDefault(); });
  $('#fil').addEventListener('click', (e) => { const b = e.target.closest('[data-fil]'); if (!b) return; const f = b.dataset.fil; SH.fil.has(f) ? SH.fil.delete(f) : SH.fil.add(f); rShop(); });
  let qt = 0; $('#q').addEventListener('input', (e) => { clearTimeout(qt); qt = setTimeout(() => { SH.q = e.target.value.trim(); rShop(); }, 120); });
  $('#qx').addEventListener('click', () => { $('#q').value = ''; SH.q = ''; rShop(); $('#q').focus(); });
}
function rShop() {
  $$('#tabs .tab').forEach((t) => { const on = t.dataset.tab === SH.tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
  $$('#fil [data-fil]').forEach((b) => b.setAttribute('aria-pressed', String(SH.fil.has(b.dataset.fil))));
  $('#qx').hidden = !SH.q;
  const vape = SH.tab === 'vape' && !SH.q; $('#fil').hidden = vape;
  $('#shopBody').setAttribute('aria-labelledby', 'tab-' + SH.tab); $('#shopBody').setAttribute('role', 'tabpanel');
  if (vape) { $('#shopBody').innerHTML = VAPE; return; }
  const groups = {}; FILS.filter((f) => SH.fil.has(f[0])).forEach((f) => (groups[f[2]] = groups[f[2]] || []).push(f[3]));
  const list = C.ITEMS.filter((p) => (SH.q ? match(p, SH.q) : p.category === SH.tab)).filter((p) => Object.values(groups).every((fs) => fs.some((fn) => fn(p))));
  const plain = !SH.q && !SH.fil.size, act = FILS.filter((f) => SH.fil.has(f[0]));
  $('#shopBody').innerHTML = (plain ? `<button class="mixcard" type="button" data-act="mix"><span class="mx-i">${ic('sparkle')}</span><span><b>Tüte zusammenstellen</b><span>Geschmack und Budget wählen, wir schlagen eine Tüte vor. Alles änderbar.</span></span>${ic('chevR')}</button>
  <section class="sec" style="margin-top:18px" aria-labelledby="h-b2"><div class="sec-h"><h2 id="h-b2" style="font-size:22px">Fertige Tüten</h2></div><div class="hs" data-noswipe>${C.BUNDLES.map(bcard).join('')}</div></section>` : '')
  + `<p class="res-n" aria-live="polite">${list.length} ${list.length === 1 ? 'Artikel' : 'Artikel'}${SH.q ? ' für „' + esc(SH.q) + '“ in allen Kategorien' : ''}</p>`
  + (act.length ? `<div class="fil-on">${act.map(([id, l]) => `<button class="chip" type="button" data-act="unfil" data-id="${id}" aria-label="Filter ${l} entfernen">${l}${ic('x')}</button>`).join('')}<button class="link" type="button" data-act="resetFil">Alle entfernen</button></div>` : '')
  + (list.length ? `<div class="grid">${list.map(pcard).join('')}</div>` : `<div class="empty">${ic('search')}<b>Nichts gefunden</b><p>Mit diesen Filtern gibt es gerade keinen Treffer.</p><button class="btn btn-p" type="button" data-act="resetFil">${ic('refresh')}Filter zurücksetzen</button></div>`);
}
function openProd(id) {
  const p = C.item(id), a = C.avail('i', id), m = me(), up = C.unitPrice(p);
  const d = $('#dlgProd');
  d.innerHTML = head('prodH', p.name, esc(p.catLabel) + ' · ' + esc(p.country)) + `<div class="sh-body"><div class="art" style="--pc:${p.color};height:220px;border-radius:22px">${artSvg(p)}</div>
  <p style="margin-top:14px">${esc(p.description)}</p>
  <dl class="facts"><div><dt>Geschmack</dt><dd>${esc(p.flavor)}</dd></div><div><dt>Herkunft</dt><dd>${esc(p.country)}</dd></div><div><dt>Menge</dt><dd>${esc(p.weight)}</dd></div><div><dt>Grundpreis</dt><dd>${up || '–'}</dd></div><div><dt>Pfand</dt><dd>${p.depositInCents ? eur(p.depositInCents) + ' (separat)' : 'kein Pfand'}</dd></div><div><dt>Online</dt><dd class="av ${a.state}">${a.label}</dd></div></dl>
  <div class="note">${ic('info')}<span><b>Zutaten &amp; Allergene:</b> werden vor dem Start vom Etikett übernommen und geprüft. Bis dahin bitte im Laden aufs Etikett schauen. Produktbild: Illustration, kein Foto.</span></div>
  ${a.state === 'out' && m ? `<button class="btn btn-g btn-b" type="button" data-act="wish" data-id="${id}" style="margin-top:12px">${ic('bell')}${m.wish.includes(id) ? 'Vorgemerkt · entfernen' : 'Vormerken, wenn wieder da'}</button>` : ''}
  <div class="mode-pill">${ic('info')}<span>${MODE_T[mode()]}</span></div></div>
  <div class="sh-foot"><div class="row"><span class="price num" style="flex:1">${eur(p.priceInCents)}<small>${p.depositInCents ? '+ ' + eur(p.depositInCents) + ' Pfand' : 'ohne Pfand'}</small></span><button class="fav icon-btn" type="button" data-act="fav" data-id="${p.id}" aria-pressed="${isFav(p.id)}" aria-label="Merken">${ic('heart')}</button>${qtyCtl('i', id)}</div></div>`;
  Dlg.open(d);
}
function openBundle(id) {
  const b = C.bundle(id), a = C.avail('b', id), d = $('#dlgProd');
  d.innerHTML = head('prodH', b.name, esc(b.sub)) + `<div class="sh-body"><div class="art" style="--pc:${b.c};height:180px;border-radius:22px;align-items:end;padding-bottom:10px">${bundleArt(b)}</div>
  <h3 style="margin:14px 0 4px">Inhalt</h3><div>${b.items.map((x) => { const p = C.item(x); return `<div class="line" style="grid-template-columns:44px 1fr auto"><span class="art" style="--pc:${p.color};width:44px;height:44px;border-radius:12px">${artSvg(p)}</span><div><h3>${esc(p.name)}</h3><p class="lm">${esc(p.flavor)} · ${esc(p.weight)}</p></div><span class="num">${eur(p.priceInCents)}${p.depositInCents ? `<small class="tiny" style="display:block">+ ${eur(p.depositInCents)} Pfand</small>` : ''}</span></div>`; }).join('')}</div>
  <div class="sum num"><div class="tot"><span>Tütenpreis = Summe</span><span>${eur(b.price)}</span></div>${b.dep ? `<div><span>zzgl. Pfand</span><span>${eur(b.dep)}</span></div>` : ''}</div>
  <p class="av ${a.state}" style="margin-top:10px">${a.label}</p>
  <div class="note" style="margin-top:10px">${ic('info')}<span>Einzelne Sorten tauschen? Leg die Artikel einzeln in die Tüte. Zutaten &amp; Allergene werden vor dem Start vom Etikett übernommen.</span></div></div>
  <div class="sh-foot"><div class="row"><span class="price num" style="flex:1">${eur(b.price)}<small>${b.dep ? '+ ' + eur(b.dep) + ' Pfand' : ''}</small></span>${qtyCtl('b', id)}</div></div>`;
  Dlg.open(d);
}

/* ---------- Tüte zusammenstellen (früher Mix Studio) ---------- */
const MX = { taste: new Set(['sweet', 'sour']), budget: 1200, drink: true, res: null };
const TASTES = [['sweet', 'süß'], ['sour', 'sauer'], ['spicy', 'scharf'], ['salty', 'salzig'], ['fruity', 'fruchtig']];
const mxScore = (p) => (p.tags || []).filter((t) => MX.taste.has(t)).length * 10 - p.priceInCents / 100 + (p.isNew ? 0.5 : 0);
const mxPool = () => C.ITEMS.filter((p) => C.avail('i', p.id).state !== 'out').sort((a, b) => mxScore(b) - mxScore(a) || a.id.localeCompare(b.id));
function mxBuild() {
  const pool = mxPool(), out = []; let sum = 0;
  if (MX.drink) { const d = pool.find((p) => p.category === 'drinks'); if (d) { out.push(d.id); sum += d.priceInCents; } }
  for (const p of pool) { if (out.length >= 5) break; if (out.includes(p.id) || p.category === 'drinks') continue; if (sum + p.priceInCents > MX.budget) continue; if (mxScore(p) < 10 && out.length >= 3) continue; out.push(p.id); sum += p.priceInCents; }
  MX.res = out;
}
function openMix() { if (!MX.res) mxBuild(); rMix(); Dlg.open('#dlgMix'); }
function rMix() {
  const d = $('#dlgMix'), L = MX.res.map((id) => C.item(id)), sub = L.reduce((a, p) => a + p.priceInCents, 0), dep = L.reduce((a, p) => a + p.depositInCents, 0);
  d.innerHTML = head('mixH', 'Tüte zusammenstellen', 'Shop') + `<div class="sh-body">
  ${dev.mixes.length ? `<div class="mx-q"><b>Gespeicherte Tüten</b><div class="arch">${dev.mixes.map((x, i) => `<div class="row" style="background:#fff;border:1px solid var(--line);border-radius:14px;padding:6px 6px 6px 12px"><span class="sp small"><b>${esc(x.name)}</b><br><span class="tiny">${x.ids.map((id) => esc(C.item(id).name)).join(' · ')}</span></span><button class="btn btn-p btn-s" type="button" data-act="mixLoad" data-v="${i}">Einpacken</button><button class="icon-btn" type="button" data-act="mixDel" data-v="${i}" aria-label="${esc(x.name)} löschen">${ic('trash')}</button></div>`).join('')}</div></div>` : ''}
  <div class="mx-q"><b id="mxT">Worauf hast du Lust?</b><div class="chips" role="group" aria-labelledby="mxT">${TASTES.map(([id, l]) => `<button class="chip" type="button" data-act="mxTaste" data-v="${id}" aria-pressed="${MX.taste.has(id)}">${l}</button>`).join('')}</div></div>
  <div class="mx-q"><b id="mxB">Budget ohne Pfand</b><div class="chips" role="group" aria-labelledby="mxB">${[800, 1200, 1600].map((v) => `<button class="chip" type="button" data-act="mxBudget" data-v="${v}" aria-pressed="${MX.budget === v}">bis ${v / 100} €</button>`).join('')}</div></div>
  <div class="mx-q"><b id="mxD">Getränk dazu?</b><div class="chips" role="group" aria-labelledby="mxD"><button class="chip" type="button" data-act="mxDrink" data-v="1" aria-pressed="${MX.drink}">Ja, eins</button><button class="chip" type="button" data-act="mxDrink" data-v="0" aria-pressed="${!MX.drink}">Nein</button></div></div>
  <h3>Unser Vorschlag</h3><div class="mx-res" aria-live="polite">${L.length ? L.map((p, i) => `<div class="line"><span class="art" style="--pc:${p.color}">${artSvg(p)}</span><div><h3>${esc(p.name)}</h3><p class="lm">${esc(p.flavor)} · ${eur(p.priceInCents)}${p.depositInCents ? ' + Pfand' : ''}</p></div><div class="row" style="gap:2px"><button class="icon-btn" type="button" data-act="mxSwap" data-v="${i}" aria-label="${esc(p.name)} tauschen">${ic('swap')}</button><button class="icon-btn" type="button" data-act="mxRm" data-v="${i}" aria-label="${esc(p.name)} entfernen">${ic('x')}</button></div></div>`).join('') : '<p class="muted">Mit dieser Auswahl ist gerade nichts verfügbar. Ändere Geschmack oder Budget.</p>'}</div>
  <div class="sum num"><div><span>Warenwert</span><span>${eur(sub)}</span></div>${dep ? `<div><span>Pfand</span><span>${eur(dep)}</span></div>` : ''}<div class="tot"><span>Zusammen</span><span>${eur(sub + dep)}</span></div></div>
  ${sub > MX.budget ? `<p class="tiny" style="color:var(--warn)">Durch einen Tausch liegst du ${eur(sub - MX.budget)} über deinem Budget.</p>` : ''}</div>
  <div class="sh-foot"><div class="row"><button class="btn btn-g" type="button" data-act="mixSave" ${L.length ? '' : 'disabled'}>${ic('save')}Speichern</button><button class="btn btn-p sp" type="button" data-act="mixTake" ${L.length ? '' : 'disabled'}>${ic('bag')}In die Tüte</button></div></div>`;
}

/* ---------- Checkout: Tüte → Abholzeit & Kontakt → Prüfen → Beleg ---------- */
const co = { step: 'bag', day: '', slot: 0, name: '', email: '', info: false, reqId: '', seen: null, err: null, note: '', nameErr: '', slotErr: '' };
function openCheckout(step) {
  const m = me(); if (m && !co.name) { co.name = m.name; co.email = m.email || ''; }
  co.step = step || 'bag'; co.err = null; renderCo(); Dlg.open('#dlgCo');
}
function suggestion() {
  if (!dev.bag.length || dev.sugg === '-') return null;
  if (dev.sugg) { const p = C.item(dev.sugg); return p && !bq('i', p.id) && C.avail('i', p.id).state !== 'out' ? p : null; }
  const inBag = (cat) => dev.bag.some(([k, id]) => k === 'i' && C.item(id).category === cat) || dev.bag.some(([k]) => k === 'b');
  const want = !inBag('drinks') ? 'drinks' : !inBag('snacks') ? 'snacks' : 'candy';
  const p = C.ITEMS.filter((x) => x.category === want && !bq('i', x.id) && ['ok', 'low'].includes(C.avail('i', x.id).state)).sort((a, b) => a.priceInCents - b.priceInCents)[0];
  if (p) { dev.sugg = p.id; saveDev(); } return p || null;
}
function pickUI(t) {
  const m = me();
  if (!m) return `<div class="note vio" style="margin-top:12px">${ic('star')}<span>Mit Clubkonto gibt es für jede Abholung 1 Punkt. Gastbelege kannst du innerhalb von ${P.guestClaimDays} Tagen einmalig zuordnen.</span></div>`;
  const av = C.availPts(m.id), opts = P.rewards.filter(([p]) => p <= av);
  if (!opts.length) return `<p class="tiny" style="margin-top:12px">${esc(C.tierText(av).head)}. Bei Abholung bekommst du 1 Punkt.</p>`;
  return `<fieldset class="rewards" style="border:0;padding:0;margin:14px 0 0"><legend class="small" style="margin-bottom:8px"><b>Rabatt einlösen?</b> Einer pro Bestellung, ab ${eur(P.rewardMin)} Warenwert ohne Pfand. Abgebucht wird erst bei Abholung.</legend>
  ${[[0, 'Kein Rabatt, weitersammeln']].concat(opts.map(([p, c]) => [p, C.ctL(c) + ' Rabatt für ' + p + ' Punkte'])).map(([p, l]) => `<label class="radio"><input type="radio" name="pick" value="${p}" ${pickNow() === p ? 'checked' : ''} data-chg="pick"><span>${l}${p && t.elig < P.rewardMin ? `<small>Es fehlen noch ${eur(P.rewardMin - t.elig)} anrechenbarer Warenwert.</small>` : ''}</span></label>`).join('')}</fieldset>`;
}
const sumHTML = (t) => `<div class="sum num"><div><span>Warenwert</span><span>${eur(t.sub)}</span></div>${t.dep ? `<div><span>Pfand</span><span>${eur(t.dep)}</span></div>` : ''}${t.off ? `<div class="neg"><span>Rabatt (${t.pick} Punkte)</span><span>− ${eur(t.off)}</span></div>` : ''}${t.missing ? `<div class="tiny"><span>Gewählter Rabatt gilt ab ${eur(P.rewardMin)} anrechenbarem Warenwert · es fehlen ${eur(t.missing)}</span></div>` : ''}<div class="tot"><span>Summe bei Abholung</span><span>${eur(t.total)}</span></div></div>`;
function lineHTML(l, edit) {
  const p = l.k === 'b' ? C.item(C.bundle(l.id).items[0]) : C.item(l.id), a = C.avail(l.k, l.id), bad = a.state === 'out' || (a.state !== 'ask' && a.n < l.qty);
  return `<div class="line${bad ? ' gone' : ''}"><span class="art" style="--pc:${l.k === 'b' ? C.bundle(l.id).c : p.color}">${artSvg(p)}</span><div style="min-width:0"><h3>${esc(l.name)}</h3><p class="lm num">${eur(l.price)}${l.dep ? ' + ' + eur(l.dep) + ' Pfand' : ''}${edit ? '' : ' · ' + l.qty + '×'}</p>${bad ? `<p class="av out">${a.state === 'out' ? 'Online vergriffen' : 'Nur noch ' + a.n + ' reservierbar'}</p>` : ''}</div>${edit ? qtyCtl(l.k, l.id) : `<b class="num">${eur(l.price * l.qty)}</b>`}</div>`;
}
function renderCo() {
  const d = $('#dlgCo'), t = quote(), m = me(), S4 = ['bag', 'time', 'review'], si = S4.indexOf(co.step);
  const steps = `<div class="co-steps" aria-hidden="true">${S4.map((_, i) => `<i class="${i <= si ? 'on' : ''}"></i>`).join('')}</div>`;
  let body = '', foot = '';
  if (!dev.bag.length) {
    d.innerHTML = head('coH', 'Deine Tüte') + `<div class="sh-body"><div class="empty">${ic('bag')}<b>Deine Tüte ist leer</b><p>Leg etwas hinein, dann wählst du die Abholzeit.</p><button class="btn btn-p" type="button" data-act="toShop">${ic('grid')}Zur Auswahl</button></div></div>`; return;
  }
  if (co.step === 'bag') {
    const sg = suggestion();
    body = `${co.note ? `<div class="note warn" role="status">${ic('info')}<div>${co.note}</div></div>` : ''}<div>${t.lines.map((l) => lineHTML(l, true)).join('')}</div>
    ${sg ? `<div class="sugg"><span class="art" style="--pc:${sg.color}">${artSvg(sg)}</span><span class="sp"><b>Passt dazu?</b> ${esc(sg.name)} · ${eur(sg.priceInCents)}${sg.depositInCents ? ' + Pfand' : ''}<br><span class="tiny">Freiwilliger Vorschlag, nicht vorausgewählt.</span></span><div style="display:grid;gap:4px"><button class="btn btn-g btn-s" type="button" data-act="add" data-k="i" data-id="${sg.id}">${ic('plus')}Dazu</button><button class="link" type="button" data-act="noSugg" style="min-height:32px;font-size:13px">Nein, danke</button></div></div>` : ''}
    ${pickUI(t)}${sumHTML(t)}<div class="mode-pill">${ic('info')}<span>${MODE_T[mode()]}</span></div>`;
    foot = `<button class="btn btn-p btn-l btn-b" type="button" data-act="coTime">${ic('clock')}Abholzeit wählen</button>`;
  } else if (co.step === 'time') {
    const days = C.pickupDays();
    if (!days.length) body = `<div class="note err">${ic('alert')}<span>In den nächsten Tagen ist leider kein Zeitfenster frei.</span></div>`;
    else {
      if (!days.find((x) => x.key === co.day)) co.day = days[0].key;
      const dd = days.find((x) => x.key === co.day), vis = dd.slots.filter((s) => !s.past), free = vis.filter((s) => !s.full);
      if (co.slot && C.slotOk(co.slot)) co.slot = 0;
      const nf = !free.length && C.nextFree();
      body = `<fieldset style="border:0;padding:0;margin:0"><legend class="small" style="margin-bottom:8px"><b>Tag</b></legend><div class="days">${days.map((x) => `<button class="chip" type="button" data-act="coDay" data-v="${x.key}" aria-pressed="${x.key === co.day}">${x.label}<small>${x.date}</small></button>`).join('')}</div></fieldset>
      <p class="tiny" style="margin-bottom:8px">15-Minuten-Fenster · frühestens ${P.leadMin} Minuten ab jetzt · höchstens ${C.db.cfg.slotCap} Tüten je Fenster</p>
      ${nf ? `<div class="note warn">${ic('info')}<span>An diesem Tag ist alles ausgebucht. <button class="link" type="button" data-act="coSlot" data-v="${nf.slot.start}">Nächstes freies Fenster: ${nf.day.label} ${T.hm(nf.slot.start)}</button></span></div>` : ''}
      <div class="slots" role="radiogroup" aria-label="Abholzeit" id="coSlots">${vis.map((s) => `<button class="slot" type="button" role="radio" data-act="coSlot" data-v="${s.start}" aria-checked="${co.slot === s.start}" ${s.full ? 'disabled aria-disabled="true"' : ''}>${T.hm(s.start)}<small>${s.full ? 'voll' : 'bis ' + T.hm(s.end)}</small></button>`).join('')}</div>
      ${co.slotErr ? `<p class="err-t" id="slotErr">${ic('alert')}${esc(co.slotErr)}</p>` : ''}`;
    }
    body += `<h3 style="margin:20px 0 10px">Kontakt für den Status</h3>
    <label class="field"><span>Vorname</span><input class="input" id="coName" data-in="name" autocomplete="given-name" enterkeyhint="next" value="${esc(co.name)}" aria-invalid="${!!co.nameErr}" ${co.nameErr ? 'aria-describedby="nameErr"' : ''} required></label>${co.nameErr ? `<p class="err-t" id="nameErr">${ic('alert')}${esc(co.nameErr)}</p>` : ''}
    <label class="field" style="margin-top:12px"><span>E-Mail für Statusinfos <span class="tiny">(optional)</span></span><input class="input" id="coMail" data-in="email" type="email" inputmode="email" autocomplete="email" enterkeyhint="done" value="${esc(co.email)}"></label>
    <label class="check" style="margin-top:10px"><input type="checkbox" data-in="info" ${co.info ? 'checked' : ''} ${co.email ? '' : 'disabled'}><span class="small"><b>Abholinfo senden, wenn die Tüte bereit ist</b><br><span class="tiny">Einmal, sachlich, ohne Werbung. Im Demo wird nichts verschickt.</span></span></label>
    ${m ? '' : `<p class="tiny" style="margin-top:10px">Ohne Konto möglich. Keine Werbeabfrage im Checkout.</p>`}`;
    foot = `<div class="foot-sum"><span>${plural(t.qty, 'Artikel', 'Artikel')}</span><b>${eur(t.total)}</b></div><div class="row"><button class="btn btn-g" type="button" data-act="coBack" data-v="bag" aria-label="Zurück zur Tüte">${ic('chevL')}</button><button class="btn btn-p btn-l sp" type="button" data-act="coReview">${ic('eye')}Zur Prüfung</button></div>`;
  } else {
    const issues = [];
    t.lines.forEach((l) => { const a = C.avail(l.k, l.id); if (a.state === 'out') issues.push('„' + l.name + '“ ist online gerade vergriffen.'); else if (a.state !== 'ask' && a.n < l.qty) issues.push('Von „' + l.name + '“ sind nur noch ' + a.n + ' reservierbar.'); });
    const so = C.slotOk(co.slot); if (so) issues.push(so === 'full' ? 'Dein Zeitfenster ist inzwischen voll.' : 'Dein Zeitfenster ist nicht mehr verfügbar.');
    if (C.db.cfg.paused) issues.push('Neue Abholungen sind gerade pausiert.');
    if (!co.seen || co.seen.total !== t.total && !co.err) co.seen = { lines: t.lines.map((l) => ({ k: l.k, id: l.id, price: l.price })), total: t.total };
    if (!co.reqId) co.reqId = 'r-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
    const pk = t.pick ? `${C.ctL(t.off)} für ${t.pick} Punkte · wird bei Abholung abgebucht` : 'Kein Rabatt';
    const fin = mode();
    body = `${co.err ? errHTML(co.err) : ''}${issues.length && !co.err ? `<div class="note err" role="alert">${ic('alert')}<div>${issues.map(esc).join('<br>')}<br><button class="link" type="button" data-act="coBack" data-v="${so ? 'time' : 'bag'}">Jetzt korrigieren</button></div></div>` : ''}
    <div class="rv">
      <div class="rv-row">${ic('bag')}<div><b>${plural(t.qty, 'Artikel', 'Artikel')}</b><span class="small muted">${t.lines.map((l) => l.qty + '× ' + esc(l.name)).join(', ')}</span></div><button class="btn btn-q btn-s" type="button" data-act="coBack" data-v="bag">Ändern</button></div>
      <div class="rv-row">${ic('clock')}<div><b>${co.slot ? (T.dayKey(co.slot) === T.dayKey(C.now()) ? 'Heute' : T.dateL(co.slot)) + ', ' + T.hm(co.slot) + '–' + T.hm(co.slot + P.slotMin * 6e4) : '–'}</b><span class="small muted">Abholfenster</span></div><button class="btn btn-q btn-s" type="button" data-act="coBack" data-v="time">Ändern</button></div>
      <div class="rv-row">${ic('pin')}<div><b>Abholort</b><span class="small muted">${PLACE()}</span></div></div>
      <div class="rv-row">${ic('user')}<div><b>${esc(co.name)}</b><span class="small muted">${co.email ? esc(co.email) + (co.info ? ' · Abholinfo an' : '') : 'Status auf dem Beleg und in diesem Browser'}</span></div><button class="btn btn-q btn-s" type="button" data-act="coBack" data-v="time">Ändern</button></div>
      <div class="rv-row">${ic('euro')}<div><b>Zahlung im Laden bei Abholung</b><span class="small muted">Keine Onlinezahlung im Pilot · ${pk}</span></div>${me() ? `<button class="btn btn-q btn-s" type="button" data-act="coBack" data-v="bag">Ändern</button>` : ''}</div>
    </div>${sumHTML(t)}
    <div class="note ${fin === 'order' ? 'warn' : 'vio'}" style="margin-top:12px">${ic('info')}<span>${fin === 'order' ? '<b>Simulation einer verbindlichen Bestellung.</b> Vor einer echten Aktivierung prüft ein Rechtsbeistand Vertragsschluss, Pflichtinformationen und Verbraucherrechte.' : '<b>' + MODE_T.reserve + '</b> Eine Anfrage ist noch keine Zusage. Das Team bestätigt, wenn deine Tüte bereitsteht.'}</span></div>`;
    const blocked = issues.length && !co.err;
    foot = `<div class="foot-sum"><span>Summe bei Abholung</span><b>${eur(t.total)}</b></div><div class="row"><button class="btn btn-g" type="button" data-act="coBack" data-v="time" aria-label="Zurück zur Abholzeit">${ic('chevL')}</button><button class="btn ${fin === 'order' ? 'btn-r' : 'btn-p'} btn-l sp" type="button" data-act="coSubmit" ${blocked ? 'aria-disabled="true" aria-describedby="coBlk"' : ''}>${ic(fin === 'order' ? 'card' : 'check')}${FINAL_L[fin]}</button></div>${blocked ? '<p class="tiny" id="coBlk" style="margin-top:6px">Bitte zuerst die markierten Punkte korrigieren.</p>' : ''}`;
  }
  d.innerHTML = head('coH', co.step === 'bag' ? 'Deine Tüte' : co.step === 'time' ? 'Abholzeit wählen' : 'Prüfen und absenden') + `<div class="sh-body">${steps}${body}</div><div class="sh-foot">${foot}</div>`;
}
function errHTML(e) {
  let x = '';
  if (e.err === 'changed') x = `<ul style="margin:6px 0;padding-left:18px">${(e.diff || []).map((dd) => `<li>${esc(dd.name)}: jetzt ${eur(dd.now)} statt ${eur(dd.was)}</li>`).join('')}</ul><p>Neue Summe: <b>${eur(e.quote.total)}</b></p><button class="btn btn-p btn-s" type="button" data-act="coAccept">Neuen Betrag bestätigen</button>`;
  if (e.err === 'stock') x = `<div class="row" style="flex-wrap:wrap;margin-top:8px">${e.alt ? `<button class="btn btn-p btn-s" type="button" data-act="coAlt" data-v="${e.line.id}" data-id="${e.alt}">Stattdessen ${esc(C.item(e.alt).name)} · ${eur(C.item(e.alt).priceInCents)}</button>` : ''}${e.n ? `<button class="btn btn-g btn-s" type="button" data-act="coSetN" data-k="${e.line.k}" data-id="${e.line.id}" data-v="${e.n}">Auf ${e.n} reduzieren</button>` : `<button class="btn btn-g btn-s" type="button" data-act="coSetN" data-k="${e.line.k}" data-id="${e.line.id}" data-v="0">Entfernen</button>`}</div><p class="tiny">Kein automatischer Ersatz: Du entscheidest.</p>`;
  if (e.err === 'slot') x = e.next ? `<button class="btn btn-p btn-s" type="button" data-act="coSlot" data-v="${e.next}" style="margin-top:8px">Nächstes freies Fenster: ${T.dateL(e.next)} ${T.hm(e.next)}</button>` : '';
  if (e.err === 'points') x = `<button class="btn btn-g btn-s" type="button" data-act="coNoPick" style="margin-top:8px">Ohne Rabatt fortfahren</button>`;
  if (e.err === 'contact') x = `<button class="link" type="button" data-act="coBack" data-v="time">Kontakt ergänzen</button>`;
  return `<div class="note err" id="coErr" tabindex="-1" role="alert" style="margin-bottom:12px">${ic('alert')}<div><b>${esc(e.msg)}</b>${x}</div></div>`;
}
async function submit(btn) {
  if (btn.getAttribute('aria-disabled') === 'true') { const n = $('#dlgCo .note.err'); if (n) { n.setAttribute('tabindex', '-1'); n.focus(); } return; }
  await busy(btn, async () => {
    await wait(280);
    const m = me(), r = C.request({ reqId: co.reqId, lines: dev.bag, slot: co.slot, member: m ? m.id : null, pick: pickNow(), contact: { name: co.name.trim(), email: co.email.trim() || undefined, info: co.info && co.email ? 'email' : '' }, seen: co.seen, source: dev.src || '' });
    if (r.ok) { placed(r.order); return true; }
    co.err = r; keepFocus(renderCo); const n = $('#coErr'); if (n) n.focus(); live(r.msg); return false;
  }, 'Wird gesendet …');
}
function placed(o) {
  if (!me() && !dev.mine.includes(o.token)) dev.mine.push(o.token);
  dev.bag = []; dev.pick = 0; dev.sugg = ''; dev.src = ''; dev.seenSt[o.id] = o.state; saveDev();
  Object.assign(co, { step: 'bag', slot: 0, reqId: '', seen: null, err: null, note: '' });
  bagBar(); renderCur(); openReceipt(o.id, { fresh: true, replace: true });
  live('Anfrage ' + o.no + ' gesendet. Wir prüfen deine Tüte.');
}

/* ---------- Abholbeleg ---------- */
let rcptId = '';
const readyFlash = new Set();
function openReceipt(id, o = {}) { rcptId = id; rOrd(o.fresh); Dlg.open('#dlgOrd', { replace: !!o.replace }); }
function openByToken(tok) {
  const o = C.db.orders.find((x) => x.token === tok);
  if (!o) { toast('Dieser Beleg-Link ist ungültig.', 'alert'); return; }
  if (C.now() - o.created > 30 * T.DAY) { toast('Dieser Beleg-Link ist abgelaufen.', 'alert'); return; }
  if (!dev.mine.includes(tok)) { dev.mine.push(tok); saveDev(); }
  openReceipt(o.id);
}
function rOrd(fresh) {
  const o = C.db.orders.find((x) => x.id === rcptId), d = $('#dlgOrd'); if (!o) return;
  const st = o.state, i = ['requested', 'preparing', 'ready', 'done'].indexOf(st), flash = readyFlash.has(o.id) || (fresh && st === 'ready');
  readyFlash.delete(o.id); dev.seenSt[o.id] = st; saveDev();
  const last = o.events[o.events.length - 1] || {}, m = me();
  const MSG = {
    requested: '<p class="t-msg">Wir prüfen deine Tüte. Warte bitte auf die Abholbestätigung.</p><p class="tiny">Eine Anfrage ist noch keine Zusage.' + (o.mode === 'reserve' ? ' Ohne Rückmeldung innerhalb von ' + C.db.cfg.autoRejectMin + ' Minuten gilt sie als abgelehnt. Das siehst du dann hier.' : '') + '</p>',
    preparing: '<p class="t-msg">Wir packen deine Tüte. Warte bitte auf die Abholbestätigung.</p>',
    ready: `<div class="row t-msg">${flash && !RM() ? '<svg class="ckmark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : ic('check').replace('<svg', '<svg style="width:24px;height:24px;color:var(--ok)"')}<span>Deine Tüte ist bereit</span></div><div class="t-code"><div class="qr">${QR.svg('SD-ABH:' + o.no + ':' + o.code, 'QR-Code für Abholung ' + o.no)}</div><div><small>Abholcode</small><p class="code num" aria-label="${o.code.split('').join(' ')}">${o.code}</p><small>Zeig den Code an der Kasse. Er identifiziert nur diesen Vorgang, bezahlt wird im Laden.</small></div></div>`,
    done: `<p class="t-msg">Bezahlt und abgeholt. Danke!</p>${o.earned ? '<p class="small"><b>+1 Punkt</b> wurde deinem Clubkonto gutgeschrieben.</p>' : ''}`,
    rejected: `<p class="t-msg">Leider abgelehnt.</p><p class="small muted">${esc(last.note || 'Das Team konnte die Tüte nicht zusagen.')} Berechnet wurde nichts, reservierte Punkte sind wieder frei.</p>`,
    cancelled: '<p class="t-msg">Storniert.</p><p class="small muted">Artikel, Zeitfenster und reservierte Punkte sind wieder frei.</p>',
    noshow: '<p class="t-msg">Nicht abgeholt.</p><p class="small muted">Dafür gibt es keine Punkte. Berechnet wurde nichts.</p>'
  };
  const canCancel = C.isOpen(o) && !(o.mode === 'order' && st !== 'requested');
  const link = location.origin + location.pathname + '#beleg/' + o.token;
  const saved = m ? m.saved : dev.saved, isSaved = saved && JSON.stringify(saved) === JSON.stringify(o.lines.map((l) => [l.k, l.id, l.qty]));
  d.innerHTML = head('ordH', 'Abholbeleg', o.mode === 'order' ? 'Bestellung (Simulation)' : 'Reservierung') + `<div class="sh-body">
  <div class="ticket${fresh ? ' unfold' : ''}"><div class="t-head"><div style="flex:1"><p class="tiny">Abholung</p><p class="t-no">${o.no}</p></div><span class="t-st s-${st}">${ic(ST_I[st])}${C.LABEL[st]}</span></div>
  ${i >= 0 ? `<div class="st-steps" style="margin-top:12px" aria-hidden="true">${[0, 1, 2, 3].map((x) => `<i class="${x <= i ? 'on' : ''}" style="background:${x <= i ? 'var(--vio)' : 'var(--line)'}"></i>`).join('')}</div>` : ''}
  ${MSG[st]}
  <div class="t-meta" style="margin-top:12px"><div>${ic('clock')}<span><b>${slotL(o)}</b><br><span class="tiny">Abholfenster</span></span></div><div>${ic('pin')}<span>${PLACE()}</span></div><div>${ic('euro')}<span>Zahlung im Laden · <b class="num">${eur(o.total)}</b>${o.off ? ' inkl. ' + C.ctL(o.off) + ' Rabatt' : ''}</span></div></div>
  <div class="t-lines num">${o.lines.map((l) => `<div><span>${l.qty}× ${esc(l.name)}</span><span>${eur(l.price * l.qty)}</span></div>`).join('')}${o.dep ? `<div class="tiny"><span>Pfand</span><span>${eur(o.dep)}</span></div>` : ''}${o.off ? `<div class="tiny" style="color:var(--ok)"><span>Rabatt (${o.pick} Punkte)</span><span>− ${eur(o.off)}</span></div>` : ''}</div>
  <div class="t-acts">${canCancel ? `<button class="btn btn-g" type="button" data-act="cancel" data-id="${o.id}">${ic('x')}Stornieren</button>` : ''}${st === 'done' ? `<button class="btn btn-p" type="button" data-act="reorderO" data-id="${o.id}">${ic('repeat')}Nochmal einpacken</button>` : ''}</div>
  ${o.mode === 'order' && C.isOpen(o) && st !== 'requested' ? '<p class="tiny" style="margin-top:8px">Die verbindliche Bestellung ist angenommen. Für Änderungen bitte direkt an den Laden wenden.</p>' : ''}</div>
  ${st === 'done' ? `<div class="save-card">${ic('save').replace('<svg', '<svg style="width:22px;height:22px;flex:none"')}<span class="sp small"><b>Deine Tüte fürs nächste Mal merken</b><br><span class="tiny">Beim nächsten Öffnen führt „Nochmal einpacken“ direkt in die prüfbare Tüte.</span></span>${isSaved ? '<span class="badge b-ok">Gespeichert</span>' : `<button class="btn btn-p btn-s" type="button" data-act="saveBag" data-id="${o.id}">Merken</button>`}</div>` : ''}
  ${!o.member && st === 'done' ? `<div class="note vio" style="margin-top:12px">${ic('star')}<span>Mit Clubkonto kannst du diesen Beleg innerhalb von ${P.guestClaimDays} Tagen einmalig zuordnen und bekommst den Punkt. <button class="link" type="button" data-act="signup">Club beitreten</button></span></div>` : ''}
  <details class="pd" style="margin-top:12px"><summary>${ic('share')}<span>Beleg-Link<small>Nicht erratbar, 30 Tage gültig, ohne Kundendaten</small></span>${ic('chevD').replace('<svg', '<svg class="chev"')}</summary><div class="pd-in"><input class="input small" readonly value="${esc(link)}" aria-label="Beleg-Link" id="rcLink"><button class="btn btn-g btn-s" type="button" data-act="copyLink">${ic('share')}Link kopieren</button></div></details>
  <p class="tiny" style="margin-top:10px">Stand: ${dateTime(C.now())} · ${MODE_T[o.mode] || ''}</p></div>`;
  if (flash) live('Deine Tüte ' + o.no + ' ist abholbereit.');
}

/* ---------- Punkte ---------- */
const tierIdx = (n) => P.rewards.filter((x) => x[0] <= n).length;
function rPts() {
  const m = me(), el = $('#pts');
  const rule = 'Jede abgeholte Bestellung mit Snacks oder Getränken bringt dir 1 Punkt.';
  const rules = `<section class="sec" aria-labelledby="h-rules"><h2 id="h-rules" style="font-size:22px;margin-bottom:10px">So funktioniert's</h2><ul class="rules">${['1 Punkt je abgeschlossener, bezahlter Abholung mit Snacks oder Getränken. Kein Mindestumsatz.', 'Ab 3 Punkten sparst du. Alle Stufen haben denselben Gegenwert: 10 Cent je Punkt.', 'Ein Rabatt pro Bestellung, ab ' + eur(P.rewardMin) + ' Warenwert ohne Pfand. Keine Auszahlung.', 'Punkte bleiben stehen, kein Verfall im Pilot. Storno vor Abholung gibt reservierte Punkte zurück.', 'Bestellen, Vorbereiten, QR-Anzeige oder Login bringen keine Punkte. Vapes und Pfand zählen nicht.'].map((x) => `<li>${ic('check')}<span>${x}</span></li>`).join('')}</ul><button class="link" type="button" data-act="terms">Teilnahmebedingungen</button></section>`;
  if (!m) {
    el.innerHTML = `<div class="pts"><div class="pts-l"><div class="ptcard"><p class="kicker">Punkte-Shop</p><p class="rule" style="margin-top:6px">${rule}</p><div class="pt-big"><span class="cw" id="ptCoin">${COIN()}</span><div><b>0</b><span>Punkte</span></div></div><p class="pt-sub">Sammeln geht nur mit Clubkonto. Einkaufen kannst du auch ohne.</p><div class="acts" style="margin-top:14px"><button class="btn btn-p btn-b" type="button" data-act="signup">${ic('star')}Clubkonto anlegen</button></div></div></div>
    <div><h2 style="font-size:24px;margin:4px 0 12px">Prämien</h2><div class="coupons">${P.rewards.map(([p, c]) => coupon(p, c, 0, true)).join('')}</div>${rules}</div></div>`;
    return;
  }
  const bal = C.balance(m.id), av = C.availPts(m.id), res = C.reservedPts(m.id), tt = C.tierText(av);
  const resO = C.db.orders.filter((o) => o.member === m.id && C.isOpen(o) && o.pick);
  const jn = C.db.journal.filter((j) => j.mid === m.id).sort((a, b) => b.ts - a.ts).slice(0, 5);
  el.innerHTML = `<div class="pts"><div class="pts-l"><div class="ptcard"><p class="kicker">Punkte-Shop</p><p class="rule" style="margin-top:6px">${rule}</p>
  <div class="pt-big"><span class="cw" id="ptCoin">${COIN('coin-live')}</span><div><b id="ptN" class="num">${av}</b><span>${av === 1 ? 'Punkt' : 'Punkte'}</span></div></div>
  <p style="font-weight:750;margin-top:12px;position:relative">${esc(tt.head)}</p><p class="pt-sub">${esc(tt.sub)}${res ? ' · ' + res + ' reserviert für ' + resO.map((o) => o.no).join(', ') : ''}</p>
  <div class="track" aria-hidden="true"><span class="fill" style="width:${Math.min(100, av * 10)}%"></span>${P.rewards.map(([p, c]) => `<span class="mk ${av >= p ? 'on' : ''}" style="left:${p * 10}%"><small style="${p === 10 ? 'right:-4px' : 'left:50%;transform:translateX(-50%)'}">${C.ctL(c)}</small></span>`).join('')}</div>
  <p class="tiny" style="color:#E9DDFB;position:relative">Gesamtstand ${bal} · verfügbar ${av}</p></div></div>
  <div><h2 style="font-size:24px;margin:4px 0 12px">Prämien</h2>${av >= 10 ? '<p class="note ok" style="margin-bottom:10px">' + ic('star') + '<span>Du kannst alle Prämien wählen.</span></p>' : ''}<div class="coupons">${P.rewards.map(([p, c]) => coupon(p, c, av, false)).join('')}</div>
  <p class="tiny" style="margin-top:8px">Kein Zwang zum Sparen. Weitersammeln ist genauso gut: jeder Punkt ist gleich viel wert.</p>
  <section class="sec" aria-labelledby="h-jn"><h2 id="h-jn" style="font-size:22px;margin-bottom:6px">Letzte Buchungen</h2><div class="jn card" style="padding:4px 14px">${jn.length ? jn.map(jnRow).join('') : '<div class="muted">Noch keine Buchungen.</div>'}</div></section>${rules}</div></div>`;
}
const jnRow = (j) => `<div><span class="d ${j.delta > 0 ? 'p' : 'm'}">${j.delta > 0 ? '+' : '−'}${Math.abs(j.delta)}</span><span class="w">${esc(j.why)}<small>${T.dateL(j.ts)} ${T.hm(j.ts)}</small></span></div>`;
function coupon(p, c, av, guest) {
  const picked = !guest && dev.pick === p, ok = !guest && av >= p;
  return `<div class="coupon${ok ? '' : ' locked'}${picked ? ' picked' : ''}"><div class="cv"><b>${C.ctL(c).replace(' Cent', '')}</b><small>${c >= 100 ? 'Rabatt' : 'Cent Rabatt'}</small></div><div class="ci"><b>${p} Punkte</b>
  <span class="small ${ok ? '' : 'muted'}">${guest ? 'Mit Clubkonto' : picked ? 'Für deine nächste Bestellung gewählt' : ok ? 'Verfügbar' : 'Noch ' + plural(p - av, 'Punkt', 'Punkte')}</span>
  ${guest ? '' : picked ? `<button class="btn btn-g btn-s" type="button" data-act="pv" data-v="${p}">${ic('check')}Gewählt · ändern</button>` : ok ? `<button class="btn btn-p btn-s" type="button" data-act="pv" data-v="${p}">Für ${p} Punkte wählen</button>` : `<button class="btn btn-s" type="button" aria-disabled="true" disabled>${ic('lock')}Gesperrt</button>`}</div></div>`;
}
function openPreview(pts) {
  const m = me(); if (!m) return;
  const av = C.availPts(m.id), val = C.rewardVal(pts), t = C.quote(dev.bag, pts), empty = !dev.bag.length, earn = empty || t.elig - t.off > 0;
  const d = $('#dlgPv');
  d.innerHTML = head('pvH', C.ctL(val) + ' Rabatt', 'Vorschau · ' + pts + ' Punkte') + `<div class="sh-body stack">
  <div class="calc"><div><span>Verfügbar</span><span>${av} Punkte</span></div><div><span>Für diesen Rabatt</span><span>− ${pts}</span></div><div class="tot"><span>Restguthaben</span><span>${av - pts} ${av - pts === 1 ? 'Punkt' : 'Punkte'}</span></div></div>
  ${empty ? `<div class="note vio">${ic('info')}<span>Deine Tüte ist leer. Du wählst den Rabatt jetzt für deine nächste Bestellung vor. Abgebucht wird erst bei der Abholung, nichts davor.</span></div>`
    : `<div class="calc"><div><span>Anrechenbarer Warenwert</span><span>${eur(t.elig)}</span></div>${t.dep ? `<div><span>Pfand (zählt nicht)</span><span>+ ${eur(t.dep)}</span></div>` : ''}${t.sub - t.elig ? `<div><span>Nicht anrechenbar</span><span>${eur(t.sub - t.elig)}</span></div>` : ''}<div><span>Rabatt</span><span>${t.off ? '− ' + eur(t.off) : '–'}</span></div><div class="tot"><span>Neue Endsumme</span><span>${eur(t.total)}</span></div></div>
    ${t.missing ? `<div class="note err">${ic('alert')}<span>Es fehlen noch <b>${eur(t.missing)}</b> anrechenbarer Warenwert ohne Pfand. Der Rabatt gilt ab ${eur(P.rewardMin)}.</span></div>` : ''}`}
  <p class="small muted">Bei Abholung: ${pts} Punkte werden abgebucht${earn ? ' und 1 neuer gutgeschrieben, Endsaldo ' + (av - pts + 1) : ''}. Storno vor Abholung löst die Reservierung, dein Stand bleibt ${av}.</p></div>
  <div class="sh-foot"><div class="row">${dev.pick === pts ? `<button class="btn btn-g" type="button" data-act="pvOff">Rabatt entfernen</button>` : `<button class="btn btn-g" type="button" data-close>Abbrechen</button>`}<button class="btn btn-p sp" type="button" data-act="pvTake" data-v="${pts}">${ic('bag')}Zur Tüte hinzufügen</button></div></div>`;
  Dlg.open(d);
}
function navCoin() {
  const m = me(), n = m ? C.availPts(m.id) : null, a = $('#navCoin');
  $('#navPts').textContent = m ? String(n) : '';
  a.setAttribute('aria-label', m ? 'Punkte-Shop, ' + plural(n, 'Punkt', 'Punkte') : 'Punkte-Shop');
}
/* Münze dreht sich nur beim tatsächlich neu verbuchten Punkt, Sterne nur bei neuer Stufe – nie beim Neuladen */
function ptAnim() {
  const m = me(); if (!m) return;
  const b = C.balance(m.id), s = dev.seen[m.id];
  if (s == null || b <= s) { if (s !== b) { dev.seen[m.id] = b; saveDev(); } return; }
  dev.seen[m.id] = b; saveDev();
  $$('.coin-live,#navCoinI .coin').forEach((c) => { c.classList.remove('spin1'); void c.getBoundingClientRect(); c.classList.add('spin1'); });
  const n = $('#ptN'); if (n) { n._v = Math.max(0, C.availPts(m.id) - (b - s)); tween(n, C.availPts(m.id), String); }
  if (tierIdx(b) > tierIdx(s)) sparkle(cur === 'punkte' ? $('#ptCoin') : $('#navCoinI'));
  live('+' + (b - s) + ' Punkt' + (b - s === 1 ? '' : 'e') + '. Dein Stand: ' + C.availPts(m.id) + '.');
}

/* ---------- Mein Club ---------- */
function rClub() {
  const m = me(), el = $('#club');
  const votes = Object.entries(C.db.votes).sort((a, b) => b[1] - a[1]), maxV = Math.max(1, ...votes.map((v) => v[1]));
  const voter = m ? m.id : dev.vid, voted = C.db.voted[voter] === C.weekKey(), win = votes[0] && C.item(votes[0][0]);
  const bought = (id) => C.db.orders.filter((o) => o.state === 'done' && o.lines.some((l) => l.id === id)).length;
  const inShop = (id) => !C.stale() && C.left(id) > 0;
  const vote = `<section class="sec" aria-labelledby="h-vote"><div class="sec-h"><div style="flex:1"><p class="kicker">Wunschprodukt der Woche</p><h2 id="h-vote">Was sollen wir als Nächstes holen?</h2></div></div>
  <div class="vote">${votes.map(([id, n]) => { const p = C.item(id); if (!p) return ''; return `<div class="vote-row"><span class="art" style="--pc:${p.color}">${artSvg(p)}</span><div><b class="small">${esc(p.name)}</b> ${inShop(id) ? '<span class="badge b-ok">Jetzt im Laden</span>' : ''}<div class="bar"><i style="width:${(n / maxV) * 100}%"></i></div><small>${n} Stimmen · ${bought(id)} bestätigte Käufe</small></div><div class="row" style="gap:4px">${m ? `<button class="icon-btn" type="button" data-act="wish" data-id="${id}" aria-pressed="${m.wish.includes(id)}" aria-label="${esc(p.name)} vormerken">${ic('bell').replace('<svg', m.wish.includes(id) ? '<svg style="color:var(--red);fill:var(--red)"' : '<svg')}</button>` : ''}<button class="btn btn-g btn-s" type="button" data-act="vote" data-id="${id}" ${voted ? 'disabled' : ''}>${voted ? 'Danke' : 'Stimme'}</button></div></div>`; }).join('')}</div>
  <p class="small" style="margin-top:10px">${win ? `<b>Vorne: ${esc(win.name)}.</b> ` : ''}${C.db.voteInfo.ordered ? 'Der Laden hat es bestellt' + (C.db.voteInfo.eta ? ', Lieferung voraussichtlich ' + esc(C.db.voteInfo.eta) : '') + '.' : 'Noch nicht bestellt. Hier steht ehrlich, ob und wann es kommt.'}</p><p class="tiny">Stimmen sind Wünsche, keine Käufe. Eine Stimme pro Woche.${m ? ' Die Glocke merkt eine Sorte vor.' : ''}</p></section>`;
  if (!m) {
    el.innerHTML = `<div class="hero">${STARS}<p class="kicker">Mein Club</p><h1>Punkte sammeln, schneller wieder einpacken</h1><p>1 Punkt je Abholung · ab 3 Punkten sparen · Tüte merken · Wunschsorte vormerken.</p><div class="acts"><button class="btn btn-p btn-l" type="button" data-act="signup">${ic('star')}Clubkonto anlegen</button><button class="btn btn-g on-dark" type="button" data-act="signup" data-v="login">Anmelden</button></div></div>
    <div class="note" style="margin-top:12px">${ic('info')}<span>Reservieren geht auch ohne Konto. Gastbelege kannst du innerhalb von ${P.guestClaimDays} Tagen einmalig deinem Konto zuordnen.</span></div>${vote}`;
    return;
  }
  const open = openMine(), av = C.availPts(m.id), tt = C.tierText(av), jn = C.db.journal.filter((j) => j.mid === m.id).sort((a, b) => b.ts - a.ts).slice(0, 3);
  const favs = m.favs.map((id) => C.item(id)).filter(Boolean), last = lastBag();
  el.innerHTML = `<h2 class="hello">Hallo, ${esc(m.name)}</h2>
  <div style="margin-top:14px">${open.length ? heroStatus(open[0]) : `<div class="clubcard"><div class="cc-top"><span class="cc-coin">${COIN('coin-live')}</span><div><p class="cc-no">Mitglied ${esc(m.no)}</p><p class="cc-name">${esc(m.name)}</p></div></div><p class="small" style="color:#E9DDFB">Mitgliedscode für Punkte bei Käufen im Laden. Für Abholungen gibt es einen eigenen Abholcode auf dem Beleg.</p><button class="btn btn-p" type="button" data-act="mcode">${ic('qr')}An der Kasse zeigen</button></div>`}</div>
  <a class="ptline" href="#punkte" style="margin-top:12px"><span class="cw">${COIN()}</span><span>${plural(av, 'Punkt', 'Punkte')} · ${tt.cents ? C.ctL(tt.cents) + ' verfügbar' : esc(tt.head)}</span>${ic('chevR').replace('<svg', '<svg class="chev"')}</a>
  <section class="sec" aria-labelledby="h-bk"><h2 id="h-bk" style="font-size:22px;margin-bottom:6px">Letzte Buchungen</h2><div class="jn card" style="padding:4px 14px">${jn.length ? jn.map(jnRow).join('') : '<div class="muted">Noch keine Buchungen. Der erste Punkt kommt mit der ersten Abholung.</div>'}</div></section>
  ${last && !open.length ? `<section class="sec"><div class="row card" style="gap:12px"><span class="sp"><b>Deine letzte Tüte</b><br><span class="small muted">${last.lines.map(([k, id, q]) => q + '× ' + esc(nameOf(k, id))).join(' · ')}</span></span><button class="btn btn-p btn-s" type="button" data-act="reorder">${ic('repeat')}Einpacken</button></div></section>` : ''}
  <section class="sec" aria-labelledby="h-fav"><h2 id="h-fav" style="font-size:22px;margin-bottom:10px">Favoriten</h2>${favs.length ? `<div class="grid">${favs.map(pcard).join('')}</div>` : '<p class="muted small">Tipp im Shop auf das Herz, dann findest du deine Sorten hier wieder.</p>'}</section>${vote}`;
}
function openMemberCode() {
  const m = me(); if (!m) return; const cc = C.clubCode(m.id);
  const html = `<div class="codebox" id="mcBox"><p class="muted small">Für Punkte bei Käufen im Laden. Das ist <b>kein Abholcode</b>.</p><div class="qr">${QR.svg('SD-M:' + cc.code, 'QR-Code Mitgliedscode')}</div><p class="code num" aria-label="${cc.code.split('').join(' ')}">${cc.code}</p><p class="tiny">Gültig bis ${T.hm(cc.until)} Uhr · wechselt alle 5 Minuten · enthält keine Klardaten. Ein Scan identifiziert nur dich, die Kasse bestätigt den Kauf.</p></div>`;
  if ($('#dlgInfo').open && $('#mcBox')) { $('#mcBox').outerHTML = html; return; }
  info('Mitgliedscode', html);
}

/* ---------- Profil ---------- */
const maskPhone = (p) => p ? p.replace(/\s/g, '').replace(/^(\+\d{2})(\d{3})\d+(\d{2})$/, '$1 $2 ••• ••$3') : '';
const maskMail = (e) => e ? e.replace(/^(.)[^@]*(@.*)$/, '$1•••$2') : '';
function rProf() {
  const m = me(), el = $('#prof'), my = mine();
  const arch = (L) => L.length ? `<div class="arch">${L.map((o) => `<button type="button" data-act="rcpt" data-id="${o.id}">${ic(ST_I[o.state])}<span class="sp"><b>${o.no}</b> · ${C.LABEL[o.state]}<br>${T.dateL(o.slot.start)} ${T.hm(o.slot.start)} · ${eur(o.total)}</span>${ic('chevR')}</button>`).join('')}</div>` : '<p class="muted small">Noch keine Abholungen.</p>';
  const claim = `<label class="field"><span>Beleg-Link einfügen</span><input class="input" id="claimIn" placeholder="…#beleg/…" autocomplete="off"></label><button class="btn btn-g" type="button" data-act="claim">${ic('receipt')}Beleg zuordnen</button><p class="tiny">Einmalig, innerhalb von ${P.guestClaimDays} Tagen nach der Abholung. Der Beleg wird geprüft.</p>`;
  const demo = `<details class="pd"><summary>${ic('rotate')}<span>Demo<small>Beispieldaten zurücksetzen</small></span>${ic('chevD').replace('<svg', '<svg class="chev"')}</summary><div class="pd-in"><p class="small muted">Setzt Bestand, Bestellungen und Testkonten auf den Ausgangszustand. Betrifft nur diesen Browser.</p><button class="btn btn-g" type="button" data-act="reset">${ic('rotate')}Demo zurücksetzen</button></div></details>`;
  const sec = (ic1, t, sub, inner, open) => `<details class="pd"${open ? ' open' : ''}><summary>${ic(ic1)}<span>${t}<small>${sub}</small></span>${ic('chevD').replace('<svg', '<svg class="chev"')}</summary><div class="pd-in">${inner}</div></details>`;
  if (!m) {
    el.innerHTML = `<div class="card stack"><h2 style="font-size:26px">Profil</h2><p class="muted">Du bist nicht angemeldet. Der Shop ist frei zugänglich, Reservieren geht auch als Gast.</p><button class="btn btn-p btn-b" type="button" data-act="signup" data-v="login">${ic('user')}Anmelden oder Clubkonto anlegen</button></div>
    <div class="plist" style="margin-top:14px">${sec('receipt', 'Meine Gastabholungen', 'Auf diesem Gerät', arch(my), my.length > 0)}${demo}</div>`;
    return;
  }
  const c = m.consent, b = (s) => s === 'on' ? '<span class="badge b-ok">Aktiv</span>' : s === 'pending' ? '<span class="badge b-warn">Bestätigung offen</span>' : '<span class="badge">Aus</span>';
  const cEmail = `<div class="cons"><div class="cons-h">${ic('mail')}<b>E-Mail-Werbung</b>${b(c.email)}</div><p>${MUSTER.email}</p>
  ${c.email === 'on' ? `<button class="btn btn-g btn-s" type="button" data-act="cOff" data-v="email">Abbestellen</button>` : c.email === 'pending' ? `<p class="tiny">Bestätigungslink an ${esc(maskMail(m.email))} gesendet (Demo, kein echter Versand). Bis zur Bestätigung bleibt der Kanal aus.</p><div class="row"><button class="btn btn-p btn-s" type="button" data-act="cMailOk">Link öffnen (Demo)</button><button class="btn btn-q btn-s" type="button" data-act="cOff" data-v="email">Zurückziehen</button></div>` : `<button class="btn btn-g btn-s" type="button" data-act="cMail">Einwilligen und Link senden</button>`}</div>`;
  const cSms = `<div class="cons"><div class="cons-h">${ic('phone')}<b>SMS-Werbung</b>${b(m.phoneOk ? c.sms : 'none')}</div><p>${MUSTER.sms}</p>
  ${m.phoneOk ? `<p class="small">Nummer bestätigt: <b>${esc(maskPhone(m.phone))}</b></p><div class="row" style="flex-wrap:wrap">${c.sms === 'on' ? `<button class="btn btn-g btn-s" type="button" data-act="cOff" data-v="sms">Abbestellen</button>` : `<button class="btn btn-g btn-s" type="button" data-act="cSms">Einwilligen</button>`}<button class="btn btn-q btn-s" type="button" data-act="phoneChg">Nummer ändern</button></div>` : `<button class="btn btn-g btn-s" type="button" data-act="smsSetup">${ic('phone')}SMS einrichten</button>`}</div>`;
  const cPer = `<div class="cons"><div class="cons-h">${ic('sliders')}<b>Personalisierung</b>${b(c.perso)}</div><p>${MUSTER.perso} Ohne diese Freigabe bleiben persönliche Erinnerungen aus.</p><button class="btn btn-g btn-s" type="button" data-act="${c.perso === 'on' ? 'cOff' : 'cPer'}" data-v="perso">${c.perso === 'on' ? 'Widerrufen' : 'Freigeben'}</button></div>`;
  const cInfo = `<div class="cons"><div class="cons-h">${ic('bell')}<b>Abholinfo</b><input class="switch" type="checkbox" data-chg="info" ${c.info ? 'checked' : ''} aria-label="Abholinfo"></div><p>Eine sachliche Nachricht, wenn deine Tüte bereit ist. Keine Werbung, unabhängig von den Werbefreigaben.</p></div>`;
  const pausedTo = m.pauseUntil > C.now() ? m.pauseUntil : 0;
  const cPause = `<div class="cons"><div class="cons-h">${ic('pause')}<b>Erinnerungen pausieren</b>${pausedTo ? '<span class="badge b-warn">bis ' + T.dateL(pausedTo) + '</span>' : ''}</div>${pausedTo ? `<button class="btn btn-g btn-s" type="button" data-act="pause" data-v="0">Pause beenden</button>` : `<div class="row"><button class="btn btn-g btn-s" type="button" data-act="pause" data-v="30">30 Tage</button><button class="btn btn-g btn-s" type="button" data-act="pause" data-v="90">90 Tage</button></div>`}</div>`;
  const canBag = m.saved && c.email === 'on' && c.perso === 'on';
  const cBag = `<div class="cons"><div class="cons-h">${ic('save')}<b>Einmal an meine gespeicherte Tüte erinnern</b></div><p>Eine E-Mail mit dem Inhalt deiner gespeicherten Tüte, nach 7 oder 14 Tagen. Sie ersetzt die Punkte-Mail derselben Besuchspause und zählt zu allen Grenzen. Wenn nichts davon verfügbar ist, entfällt sie. Muster: „Deine Tüte ist gespeichert. Schau nach, welche Sorten gerade da sind, und wähle deine Abholzeit.“</p>
  ${canBag ? `<div class="seg" role="group" aria-label="Erinnerung">${[[0, 'Aus'], [7, '7 Tage'], [14, '14 Tage']].map(([v, l]) => `<button type="button" data-act="bagRem" data-v="${v}" aria-pressed="${m.bagRemind === v}">${l}</button>`).join('')}</div>${m.bagRemind && C.rhythm(m) && Math.ceil(1.25 * C.rhythm(m)) > m.bagRemind ? `<p class="tiny">Dein gewohnter Abstand ist länger: frühestens Tag ${Math.ceil(1.25 * C.rhythm(m))}.</p>` : ''}` : `<p class="tiny">Braucht eine gespeicherte Tüte, aktive E-Mail-Werbung und Personalisierung.</p>`}</div>`;
  el.innerHTML = `<div class="card"><div class="row"><span class="cw" style="width:44px;height:44px">${COIN()}</span><div class="sp"><h2 style="font-size:26px">${esc(m.name)}</h2><p class="small muted">${esc(m.no)} · ${esc(maskMail(m.email))}</p></div></div></div>
  <div class="plist" style="margin-top:14px">
  ${sec('shield', 'Konto & Sicherheit', 'Anmeldungen, Geräte', `<div class="note warn">${ic('info')}<span>Demo-Anmeldung ohne echten Anbieter (${esc(m.idp || 'Testkonto')}). In Produktion: Google, Apple oder E-Mail-Link mit serverseitig geprüfter Identität.</span></div><p class="small">Verknüpfte Anmeldung: <b>${esc(m.idp ? m.idp + ' (Test)' : 'Testkonto')}</b></p><p class="small muted">Weitere Anmeldungen werden nur nach erneuter bestätigter Anmeldung verbunden, nie automatisch über dieselbe E-Mail.</p><p class="small">Angemeldet auf: <b>diesem Browser</b></p>`)}
  ${sec('receipt', 'Bestellarchiv', plural(my.length, 'Vorgang', 'Vorgänge'), arch(my))}
  ${sec('bell', 'Benachrichtigungen', 'Jede Freigabe einzeln abstellbar', `${cEmail}${cSms}${cPer}${cInfo}${cPause}${cBag}<p class="small"><b>Jederzeit einzeln abstellbar. Deine Punkte bleiben erhalten.</b></p><button class="btn btn-g btn-s" type="button" data-act="optout">${ic('x')}Alle Werbung abbestellen</button>`)}
  ${sec('eye', 'Datenschutz & Auskunft', 'Daten herunterladen oder löschen', `<p class="small muted">Datenschutzhinweise sind keine Werbeeinwilligung. Die vollständigen Hinweise ergänzt der Betreiber vor dem Start.</p><button class="btn btn-g" type="button" data-act="export">${ic('download')}Meine Daten herunterladen</button><button class="btn btn-g" type="button" data-act="delete" style="--bc:var(--red2)">${ic('trash')}Konto löschen</button>`)}
  ${sec('receipt', 'Gastbeleg zuordnen', 'Einmalig, innerhalb von ' + P.guestClaimDays + ' Tagen', claim)}
  ${demo}
  <button class="btn btn-g btn-b" type="button" data-act="logout">${ic('logout')}Abmelden</button></div>`;
}

/* ---------- Anmeldung (3 Schritte) & SMS-Bestätigung ---------- */
const su = { step: 1, ctx: 'signup', idp: '', name: '', email: '', mailSent: false, choice: '', cEmail: false, cSms: false, cPer: false, mailOk: false, phone: '', code: '', sentAt: 0, tries: 0, smsOk: false, err: '', ret: '' };
function openSignup(ret, ctx) {
  Object.assign(su, { step: 1, ctx: ctx || 'signup', idp: '', name: '', email: '', mailSent: false, choice: '', cEmail: false, cSms: false, cPer: false, mailOk: false, phone: '', code: '', sentAt: 0, tries: 0, smsOk: false, err: '', ret: ret || '' });
  if (ctx === 'sms') { su.step = 3; su.choice = 'sms'; }
  rSu(); Dlg.open('#dlgSu');
}
function smsBlock() {
  const left = su.sentAt ? Math.max(0, 60 - Math.floor((C.now() - su.sentAt) / 1000)) : 0;
  if (su.smsOk) return `<div class="note ok">${ic('check')}<span>Nummer ${esc(maskPhone(su.phone))} bestätigt. Das bestätigt nur die Nummer, weder Alter noch Werbeerlaubnis.</span></div>`;
  return `<label class="field"><span>Handynummer mit Ländervorwahl</span><input class="input" id="suPhone" data-su="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+49 151 2345 6789" value="${esc(su.phone)}"></label>
  <div class="row"><button class="btn btn-g btn-s" type="button" data-act="smsSend" ${left ? 'disabled' : ''}>${su.sentAt ? (left ? 'Neuer Code in ' + left + ' s' : 'Neuen Code senden') : 'Code senden'}</button></div>
  ${su.sentAt ? `<div class="note warn">${ic('phone')}<span><b>Demo-SMS</b> (kein Anbieter angebunden, nur hier sichtbar): „Sömmerda Drinks: Dein Bestätigungscode ist ${su.code}. Er gilt 5 Minuten. Gib ihn nicht weiter.“</span></div>
  <label class="field"><span>6-stelliger Code</span><input class="input otp" id="suCode" data-su="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*"></label><button class="btn btn-p btn-s" type="button" data-act="smsCheck">Code prüfen</button>` : ''}
  ${su.err ? `<p class="err-t" role="alert">${ic('alert')}${esc(su.err)}</p>` : ''}`;
}
function rSu() {
  const d = $('#dlgSu'); let body = '', foot = '';
  const steps = su.ctx === 'signup' ? `<div class="su-steps" aria-hidden="true">${[1, 2, 3].map((i) => `<i class="${i <= su.step ? 'on' : ''}"></i>`).join('')}</div><p class="tiny" style="margin-bottom:8px">Schritt ${su.step} von 3</p>` : '';
  if (su.step === 1) {
    body = `<p class="muted" style="margin-bottom:14px">Einmal anmelden und deine Punkte auf jedem Gerät nutzen.</p>
    <div class="idp">${[['email', 'mail', 'Mit E-Mail-Link'], ['google', 'user', 'Mit Google fortfahren'], ['apple', 'user', 'Mit Apple fortfahren']].map(([id, i, l]) => `<button class="btn btn-g btn-l" type="button" data-act="idp" data-v="${id}" aria-pressed="${su.idp === id}">${ic(i)}${l}<small>Testablauf</small></button>`).join('')}</div>
    <p class="tiny" style="margin-top:8px">Im Demo ist kein Anmeldeanbieter angebunden. Es wird nichts geprüft und nichts gesendet.</p>
    ${su.idp ? `<div class="stack" style="margin-top:14px"><label class="field"><span>Vorname</span><input class="input" id="suName" data-su="name" autocomplete="given-name" value="${esc(su.name)}"></label>${su.idp === 'email' ? `<label class="field"><span>E-Mail</span><input class="input" id="suMail" data-su="email" type="email" inputmode="email" autocomplete="email" value="${esc(su.email)}"></label>${su.mailSent ? `<div class="note warn">${ic('mail')}<span>Demo: Anmeldelink an ${esc(maskMail(su.email))} „gesendet“.</span></div>` : ''}` : ''}${su.err ? `<p class="err-t" role="alert">${ic('alert')}${esc(su.err)}</p>` : ''}</div>` : ''}
    <details class="pd" style="margin-top:16px"><summary>${ic('users')}<span>Testkonten<small>Für die Vorführung</small></span>${ic('chevD').replace('<svg', '<svg class="chev"')}</summary><div class="pd-in">${[['m1001', 'Darius · 4 Punkte'], ['m1002', 'Sophie · 5 Punkte, Abholung bereit']].map(([id, l]) => C.member(id) ? `<button class="btn btn-g" type="button" data-act="asMember" data-v="${id}">${ic('user')}${l}</button>` : '').join('')}<p class="tiny">Bestehende Konten werden nicht erneut abgefragt.</p></div></details>`;
    foot = su.idp ? `<button class="btn btn-p btn-l btn-b" type="button" data-act="su1">${su.idp === 'email' && !su.mailSent ? 'Anmeldelink senden (Demo)' : su.idp === 'email' ? 'Link aus der E-Mail öffnen (Demo)' : 'Weiter'}</button>` : '';
  } else if (su.step === 2) {
    const O = [['email', 'Nur E-Mail', 'Punkterabatte · frühestens 7 Tage nach dem Einkauf, höchstens einmal in 14 Tagen'], ['sms', 'Nur SMS', 'Vorgemerkte Sorte wieder da · frühestens 30 Tage nach dem Einkauf, höchstens einmal in 45 Tagen'], ['both', 'E-Mail und SMS', 'Beide Zwecke getrennt, nie dieselbe Nachricht doppelt'], ['none', 'Keine Werbung', 'Voller Club mit Punkten und Prämien, ohne Erinnerungen']];
    body = `<fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:750;margin-bottom:10px">Wie möchtest du an deine Vorteile erinnert werden?</legend><div class="radios" role="radiogroup">${O.map(([v, l, s]) => `<label class="radio"><input type="radio" name="suChoice" value="${v}" data-chg="suChoice" ${su.choice === v ? 'checked' : ''}><span><b>${l}</b><small>${s}</small></span></label>`).join('')}</div></fieldset>
    <p class="tiny" style="margin-top:10px">Keine Vorauswahl. Ablehnen oder Widerruf kostet keine Rabatte. <button class="link" type="button" data-act="terms" style="min-height:30px">Teilnahmebedingungen</button> · Datenschutzhinweise sind keine Werbeeinwilligung.</p>`;
    foot = `<button class="btn btn-p btn-l btn-b" type="button" data-act="su2" ${su.choice ? '' : 'aria-disabled="true" aria-describedby="suNeed"'}>Auswahl speichern</button>${su.choice ? '' : '<p class="tiny" id="suNeed" style="margin-top:6px;text-align:center">Bitte wähle eine Option.</p>'}`;
  } else {
    const wantE = su.choice === 'email' || su.choice === 'both', wantS = su.choice === 'sms' || su.choice === 'both';
    body = `${wantE ? `<div class="cons"><label class="check" style="border:0;padding:0;background:none"><input type="checkbox" data-chg="suE" ${su.cEmail ? 'checked' : ''}><span class="small">${MUSTER.email}</span></label>${su.cEmail ? (su.mailOk ? `<div class="note ok">${ic('check')}<span>E-Mail bestätigt.</span></div>` : `<p class="tiny">Wir senden einen Bestätigungslink. Ohne Bestätigung bleibt nur dieser Kanal aus.</p><button class="btn btn-g btn-s" type="button" data-act="suMailOk">${ic('mail')}Bestätigungslink öffnen (Demo)</button>`) : ''}</div>` : ''}
    ${wantS ? `<div class="cons"><b>SMS einrichten</b>${smsBlock()}${su.smsOk ? `<label class="check" style="border:0;padding:0;background:none"><input type="checkbox" data-chg="suS" ${su.cSms ? 'checked' : ''}><span class="small">${MUSTER.sms}</span></label>` : ''}</div>` : ''}
    ${su.ctx === 'signup' || !me() || me().consent.perso !== 'on' ? `<div class="cons"><label class="check" style="border:0;padding:0;background:none"><input type="checkbox" data-chg="suP" ${su.cPer ? 'checked' : ''}><span class="small">${MUSTER.perso}</span></label><p class="tiny">Freiwillig und getrennt. Ohne diese Freigabe bleiben persönliche Erinnerungen aus.</p></div>` : ''}
    <p class="small" style="margin-top:10px"><b>Jederzeit einzeln abstellbar. Deine Punkte bleiben erhalten.</b></p>`;
    foot = `<div class="row" style="flex-wrap:wrap"><button class="btn btn-g" type="button" data-act="suFinish" data-v="0">Ohne Werbung weiter</button><button class="btn btn-p sp" type="button" data-act="suFinish" data-v="1">Bestätigen</button></div>`;
  }
  const title = su.ctx === 'sms' ? 'SMS einrichten' : ['Dein Zugang', 'Deine Wahl', 'Bestätigen'][su.step - 1];
  d.innerHTML = head('suH', title, su.ctx === 'signup' ? 'Clubkonto' : 'Profil') + `<div class="sh-body">${steps}${body}</div>${foot ? `<div class="sh-foot">${foot}</div>` : ''}`;
}
let smsTimer = 0;
function smsTick() { clearInterval(smsTimer); smsTimer = setInterval(() => { if (!$('#dlgSu').open) { clearInterval(smsTimer); return; } const b = $('[data-act=smsSend]'); if (!b) return; const left = Math.max(0, 60 - Math.floor((C.now() - su.sentAt) / 1000)); b.disabled = left > 0; b.textContent = left ? 'Neuer Code in ' + left + ' s' : 'Neuen Code senden'; if (!left) clearInterval(smsTimer); }, 1000); }
function finishSignup(withAds) {
  let m = me();
  if (su.ctx === 'signup') {
    const r = C.signup({ idp: su.idp, sub: su.idp + ':' + norm(su.email || su.name), name: su.name.trim(), email: su.email.trim() || norm(su.name).replace(/[^a-z]/g, '') + '@example.invalid' });
    m = r.member; dev.mid = m.id; dev.seen[m.id] = C.balance(m.id);
    C.update((db) => { const x = db.members.find((y) => y.id === m.id); x.choice = su.choice; });
  }
  const id = m.id, wantE = su.choice === 'email' || su.choice === 'both', wantS = su.choice === 'sms' || su.choice === 'both';
  if (su.smsOk) C.update((db) => { const x = db.members.find((y) => y.id === id); x.phone = su.phone; x.phoneOk = true; x.timeline.push({ ts: C.now(), k: 'freigabe', t: 'Handynummer per Code bestätigt' }); });
  if (withAds) {
    if (wantE && su.cEmail) C.consent(id, 'email', su.mailOk ? 'on' : 'pending', 'kunde');
    if (wantS && su.cSms && su.smsOk) C.consent(id, 'sms', 'on', 'kunde');
    if (su.cPer) C.consent(id, 'perso', 'on', 'kunde');
  }
  saveDev(); Dlg.close($('#dlgSu'));
  toast(su.ctx === 'signup' ? 'Willkommen im Club, ' + C.member(id).name + '!' : 'Gespeichert.', 'star');
  renderCur(); bagBar();
  if (su.ret === 'co' && dev.bag.length) setTimeout(() => openCheckout('bag'), 220);
  else if (su.ret && su.ret.startsWith('pv:')) setTimeout(() => { go('punkte'); }, 220);
}

/* ---------- Wiederbestellen & neue Sorte ---------- */
async function reorder(lines, oldLines) {
  const ok = [], notes = [];
  lines.forEach(([k, id, qty]) => {
    const a = C.avail(k, id), n = a.state === 'ask' ? qty : Math.min(qty, a.n, P.maxQty), nm = nameOf(k, id);
    if (n <= 0) { notes.push(esc(nm) + ': gerade nicht verfügbar'); return; }
    ok.push([k, id, n]); if (n < qty) notes.push(esc(nm) + ': nur ' + n + ' statt ' + qty);
    const old = (oldLines || []).find((l) => l.k === k && l.id === id), now = k === 'b' ? C.bundle(id).price : C.item(id).priceInCents;
    if (old && old.price !== now) notes.push(esc(nm) + ': jetzt ' + eur(now) + ' statt ' + eur(old.price));
  });
  if (!ok.length) { toast('Davon ist gerade nichts online reservierbar.', 'alert'); return; }
  let how = 'replace';
  if (dev.bag.length) { how = await askDlg('Deine Tüte ist nicht leer', 'Sollen die Artikel dazugelegt werden oder den Inhalt ersetzen?', [{ v: 'merge', label: 'Dazulegen', cls: 'btn-p' }, { v: 'replace', label: 'Ersetzen', cls: 'btn-g' }]); if (!how) return; }
  if (how === 'replace') dev.bag = [];
  ok.forEach(([k, id, n]) => { const i = dev.bag.findIndex((l) => l[0] === k && l[1] === id); if (i >= 0) dev.bag[i][2] = Math.min(maxFor(k, id), dev.bag[i][2] + n); else dev.bag.push([k, id, n]); });
  saveDev(); bagBar(true, true); renderCur();
  co.note = 'Aktuelle Preise und Bestände übernommen. Keine alten Rabatte, Termine oder Zahlungsdaten.' + (notes.length ? '<br>' + notes.join('<br>') : '');
  openCheckout('bag');
}
function tryNew() {
  const last = lastBag(); if (!last) return;
  const cand = last.lines.filter(([k]) => k === 'i').map(([k, id, q]) => ({ id, q, alt: C.altFor({ k, id }, last.lines.map((l) => l[1])) })).find((x) => x.alt);
  if (!cand) { toast('Gerade gibt es keine passende Alternative.', 'info'); return; }
  const a = C.item(cand.id), b = C.item(cand.alt), diff = b.priceInCents - a.priceInCents;
  info('Eine neue Sorte probieren', `<p class="muted">Statt <b>${esc(a.name)}</b> diesmal:</p><div class="line" style="grid-template-columns:72px 1fr"><span class="art" style="--pc:${b.color};width:72px;height:72px;border-radius:16px">${artSvg(b)}</span><div><h3>${esc(b.name)}</h3><p class="lm">${esc(b.flavor)} · ${esc(b.country)} · ${esc(b.weight)}</p><p class="small"><b>${eur(b.priceInCents)}</b> · ${diff === 0 ? 'gleicher Preis' : (diff > 0 ? '+' : '−') + eur(Math.abs(diff)) + ' gegenüber ' + esc(a.name)}</p></div></div>
  <div class="note" style="margin-top:12px">${ic('info')}<span><b>Zutaten &amp; Allergene:</b> werden vor dem Start vom Etikett übernommen. Getauscht wird nur nach deiner Bestätigung.</span></div>`,
  `<div class="row"><button class="btn btn-g" type="button" data-close>Abbrechen</button><button class="btn btn-p sp" type="button" data-act="tryOk" data-v="${cand.id}" data-id="${cand.alt}">${ic('swap')}Tauschen und einpacken</button></div>`);
}
function info(title, html, foot) {
  const d = $('#dlgInfo');
  d.innerHTML = head('infoH', title) + `<div class="sh-body">${html}</div>${foot ? `<div class="sh-foot">${foot}</div>` : ''}`;
  if (d.open) return d; return Dlg.open(d);
}
const TERMS = `<ul class="rules">${['Pilot von ' + S.name + ' mit Beispielwerten. Teilnahme freiwillig und kostenlos.', '1 Punkt je abgeschlossener, bezahlter und an der Kasse bestätigter Abholung mit Snacks, Süßigkeiten oder alkoholfreien Getränken. Kein Punkt allein für Vapes, Tabak oder Pfand.', 'Prämien: 3 Punkte = 0,30 €, 5 Punkte = 0,50 €, 10 Punkte = 1,00 € Rabatt. Eine Prämie je Bestellung ab ' + eur(P.rewardMin) + ' anrechenbarem Warenwert ohne Pfand. Keine Barauszahlung.', 'Punkte verfallen im Pilot nicht. Bei Storno vor Abholung wird die Reservierung gelöst. Korrekturen nur mit Grund und Protokoll.', 'Die frühere 10-%-Aktion gilt für neue Pilotkonten nicht. Bestehende Ansprüche werden separat respektiert.', 'Werbung nur mit getrennter, bestätigter Einwilligung je Kanal. Ablehnen kostet keine Vorteile.'].map((x) => `<li>${ic('check')}<span>${x}</span></li>`).join('')}</ul><p class="tiny" style="margin-top:12px">Entwurf. Vor dem Start mit Betreiberangaben und rechtlicher Prüfung ergänzen.</p>`;

/* ---------- Aktionen ---------- */
const ACT = {
  add(b) {
    const { k, id } = b.dataset; if (b.classList.contains('done')) return;
    lastQtyFocus = document.activeElement === b;
    const n = setQ(k, id, bq(k, id) + 1, b.classList.contains('add')); if (!n) { toast('Online gerade vergriffen.', 'alert'); return; }
    live(nameOf(k, id) + ' in der Tüte. ' + plural(bagN(), 'Artikel', 'Artikel') + '.');
    if (b.classList.contains('add') && !b.closest('.sugg')) { b.classList.add('done'); setTimeout(() => { lastQtyFocus = lastQtyFocus || document.activeElement === b; refreshQty(k, id); }, RM() ? 0 : 360); } else refreshQty(k, id);
  },
  inc(b) { const { k, id } = b.dataset, n = bq(k, id); lastQtyFocus = true; if (setQ(k, id, n + 1) === n) toast('Mehr ist online gerade nicht reservierbar.', 'info'); },
  dec(b) { const { k, id } = b.dataset; lastQtyFocus = true; const n = setQ(k, id, bq(k, id) - 1); if (!n) live(nameOf(k, id) + ' aus der Tüte genommen.'); },
  fav(b) {
    const id = b.dataset.id, m = me(); let on;
    if (m) C.update((db) => { const x = db.members.find((y) => y.id === m.id); const i = x.favs.indexOf(id); on = i < 0; if (on) x.favs.push(id); else x.favs.splice(i, 1); });
    else { const i = dev.favs.indexOf(id); on = i < 0; if (on) dev.favs.push(id); else dev.favs.splice(i, 1); saveDev(); }
    $$(`[data-act=fav][data-id="${id}"]`).forEach((x) => x.setAttribute('aria-pressed', String(on)));
    toast(on ? 'Gemerkt.' : 'Aus der Merkliste entfernt.', 'heart');
  },
  wish(b) { const m = me(); if (!m) return; const id = b.dataset.id; let on; C.update((db) => { const x = db.members.find((y) => y.id === m.id); const i = x.wish.indexOf(id); on = i < 0; if (on) x.wish.push(id); else x.wish.splice(i, 1); x.timeline.push({ ts: C.now(), k: 'konto', t: (on ? 'Vorgemerkt: ' : 'Vormerkung entfernt: ') + C.item(id).name }); }); toast(on ? 'Vorgemerkt. Mit SMS-Freigabe erfährst du, wenn sie wieder da ist.' : 'Vormerkung entfernt.', 'bell'); if ($('#dlgProd').open) openProd(id); renderCur(); },
  prod(b) { openProd(b.dataset.id); }, bprod(b) { openBundle(b.dataset.id); },
  mix() { openMix(); }, toShop() { Dlg.close(); go('shop'); },
  filNew() { SH.fil = new Set(['neu']); SH.q = ''; },
  unfil(b) { SH.fil.delete(b.dataset.id); rShop(); const n = $('.fil-on .chip') || $('#fil .chip'); if (n) n.focus(); },
  resetFil() { SH.fil.clear(); SH.q = ''; $('#q').value = ''; rShop(); },
  mxTaste(b) { const v = b.dataset.v; MX.taste.has(v) ? MX.taste.delete(v) : MX.taste.add(v); if (!MX.taste.size) MX.taste.add(v); mxBuild(); rMix(); $(`[data-act=mxTaste][data-v=${v}]`).focus(); },
  mxBudget(b) { MX.budget = +b.dataset.v; mxBuild(); rMix(); $(`[data-act=mxBudget][data-v="${b.dataset.v}"]`).focus(); },
  mxDrink(b) { MX.drink = b.dataset.v === '1'; mxBuild(); rMix(); $(`[data-act=mxDrink][data-v="${b.dataset.v}"]`).focus(); },
  mxSwap(b) { const i = +b.dataset.v, p = C.item(MX.res[i]), pool = mxPool().filter((x) => x.category === p.category && !MX.res.includes(x.id)); if (!pool.length) { toast('Keine weitere verfügbare Sorte in dieser Kategorie.', 'info'); return; } MX.res[i] = pool[0].id; rMix(); const n = $(`[data-act=mxSwap][data-v="${i}"]`); if (n) n.focus(); live('Getauscht gegen ' + pool[0].name); },
  mxRm(b) { MX.res.splice(+b.dataset.v, 1); rMix(); },
  mixTake() { let n = 0; MX.res.forEach((id) => { if (setQ('i', id, bq('i', id) + 1, true)) n++; }); MX.res.forEach((id) => refreshQty('i', id)); Dlg.close($('#dlgMix')); toast(plural(n, 'Sorte', 'Sorten') + ' in der Tüte.', 'bag'); renderCur(); },
  mixSave() { const nm = 'Tüte ' + [...MX.taste].map((t) => TASTES.find((x) => x[0] === t)[1]).join('-'); dev.mixes.unshift({ name: nm, ids: MX.res.slice(), ts: C.now() }); dev.mixes = dev.mixes.slice(0, 6); saveDev(); rMix(); toast('Gespeichert: ' + nm, 'save'); },
  mixLoad(b) { MX.res = dev.mixes[+b.dataset.v].ids.filter((id) => C.item(id)); rMix(); },
  mixDel(b) { dev.mixes.splice(+b.dataset.v, 1); saveDev(); rMix(); },
  bag() { openCheckout('bag'); },
  noSugg() { dev.sugg = '-'; saveDev(); keepFocus(renderCo); },
  coTime() { co.err = null; co.step = 'time'; renderCo(); $('#dlgCo .sh-body').scrollTop = 0; const f = $('#coSlots [aria-checked=true]') || $('#coSlots .slot:not(:disabled)'); if (f) f.focus({ preventScroll: true }); },
  coDay(b) { co.day = b.dataset.v; co.slot = 0; keepFocus(renderCo); },
  coSlot(b) { co.slot = +b.dataset.v; co.day = T.dayKey(co.slot); co.slotErr = ''; if (co.step === 'review') { co.err = null; keepFocus(renderCo); return; } keepFocus(renderCo); },
  coBack(b) { co.step = b.dataset.v; co.err = null; renderCo(); },
  coReview() {
    co.name = ($('#coName') || {}).value || co.name; co.nameErr = co.name.trim() ? '' : 'Bitte gib deinen Vornamen an.'; co.slotErr = co.slot ? '' : 'Bitte wähle ein Zeitfenster.';
    if (co.nameErr || co.slotErr) { renderCo(); const f = co.slotErr ? $('#coSlots .slot:not(:disabled)') : $('#coName'); if (f) f.focus(); live(co.slotErr || co.nameErr); return; }
    co.step = 'review'; co.seen = null; co.err = null; renderCo(); $('#dlgCo .sh-foot .btn-l').focus({ preventScroll: true });
  },
  coSubmit(b) { submit(b); },
  coAccept() { co.seen = { lines: co.err.quote.lines.map((l) => ({ k: l.k, id: l.id, price: l.price })), total: co.err.quote.total }; co.err = null; renderCo(); },
  coAlt(b) { const from = b.dataset.v, to = b.dataset.id, q0 = bq('i', from); dev.bag = dev.bag.filter((l) => !(l[0] === 'i' && l[1] === from)); dev.bag.push(['i', to, Math.min(q0, maxFor('i', to))]); saveDev(); co.err = null; co.seen = null; bagBar(); renderCo(); renderCur(); },
  coSetN(b) { setQ(b.dataset.k, b.dataset.id, +b.dataset.v); co.err = null; co.seen = null; renderCo(); },
  coNoPick() { dev.pick = 0; saveDev(); co.err = null; co.seen = null; renderCo(); },
  rcpt(b) { openReceipt(b.dataset.id); },
  async cancel(b) {
    const o = C.db.orders.find((x) => x.id === b.dataset.id);
    if (!await askDlg('Abholung stornieren?', 'Artikel, Zeitfenster und reservierte Punkte werden sofort wieder frei.', [{ v: 1, label: 'Stornieren', cls: 'btn-r' }, { v: 0, label: 'Behalten', cls: 'btn-g' }])) return;
    const r = C.move(o.id, 'cancelled', o.member ? 'kunde' : 'gast'); if (!r.ok) { toast(r.msg, 'alert'); return; }
    dev.seenSt[o.id] = 'cancelled'; saveDev(); rOrd(); renderCur(); toast(o.no + ' storniert.', 'check');
  },
  reorder() { const l = lastBag(); if (l) reorder(l.lines, l.o && l.from === 'order' ? l.o.lines : null); },
  reorderO(b) { const o = C.db.orders.find((x) => x.id === b.dataset.id); Dlg.close($('#dlgOrd')); setTimeout(() => reorder(o.lines.map((l) => [l.k, l.id, l.qty]), o.lines), 200); },
  tryNew() { tryNew(); },
  tryOk(b) { const l = lastBag(); const lines = l.lines.map(([k, id, q]) => (k === 'i' && id === b.dataset.v ? ['i', b.dataset.id, q] : [k, id, q])); Dlg.close($('#dlgInfo')); setTimeout(() => reorder(lines), 200); },
  saveBag(b) { const o = C.db.orders.find((x) => x.id === b.dataset.id), lines = o.lines.map((l) => [l.k, l.id, l.qty]), m = me(); if (m) C.update((db) => { db.members.find((y) => y.id === m.id).saved = lines; }); else { dev.saved = lines; saveDev(); } rOrd(); renderCur(); live('Gespeichert.'); },
  copyLink() { const i = $('#rcLink'); i.select(); (navigator.clipboard ? navigator.clipboard.writeText(i.value) : Promise.reject()).then(() => toast('Link kopiert.'), () => { try { document.execCommand('copy'); toast('Link kopiert.'); } catch (e) { toast('Bitte den markierten Link kopieren.', 'info'); } }); },
  pv(b) { openPreview(+b.dataset.v); },
  pvTake(b) { dev.pick = +b.dataset.v; saveDev(); Dlg.close($('#dlgPv')); renderCur(); bagBar(); toast(dev.bag.length ? 'Rabatt für deine Tüte gewählt. Abgebucht wird bei Abholung.' : 'Rabatt für die nächste Bestellung vorgemerkt.', 'star'); },
  pvOff() { dev.pick = 0; saveDev(); Dlg.close($('#dlgPv')); renderCur(); bagBar(); toast('Rabatt entfernt.'); },
  mcode() { openMemberCode(); },
  signup(b) { openSignup(b.dataset.ret || '', 'signup'); },
  idp(b) { su.idp = b.dataset.v; su.err = ''; su.mailSent = false; rSu(); const f = $('#suName'); if (f) f.focus(); },
  su1() {
    su.name = ($('#suName') || {}).value || ''; su.email = ($('#suMail') || {}).value || su.email;
    if (!su.name.trim()) { su.err = 'Bitte gib deinen Vornamen an.'; rSu(); $('#suName').focus(); return; }
    if (su.idp === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(su.email.trim())) { su.err = 'Bitte prüfe die E-Mail-Adresse.'; rSu(); $('#suMail').focus(); return; }
    su.err = '';
    if (su.idp === 'email' && !su.mailSent) { su.mailSent = true; rSu(); return; }
    const ex = C.db.members.find((x) => x.idp === su.idp && x.sub === su.idp + ':' + norm(su.email || su.name));
    if (ex) { dev.mid = ex.id; saveDev(); Dlg.close($('#dlgSu')); toast('Willkommen zurück, ' + ex.name + '.', 'star'); renderCur(); return; }
    su.step = 2; rSu(); const f = $('[name=suChoice]'); if (f) f.focus();
  },
  su2(b) { if (!su.choice) { const f = $('[name=suChoice]'); if (f) f.focus(); live('Bitte wähle eine Option.'); return; } if (su.choice === 'none') { finishSignup(false); return; } su.step = 3; rSu(); },
  suMailOk() { su.mailOk = true; rSu(); },
  smsSend() {
    su.phone = ($('#suPhone') || {}).value || su.phone; const p = su.phone.replace(/[\s/()-]/g, '');
    if (!/^\+[1-9]\d{7,14}$/.test(p)) { su.err = 'Bitte mit Ländervorwahl eingeben, z. B. +49 151 …'; rSu(); $('#suPhone').focus(); return; }
    su.phone = p; su.err = ''; su.code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000)); su.sentAt = C.now(); su.tries = 0; rSu(); smsTick(); const c = $('#suCode'); if (c) c.focus();
  },
  smsCheck() {
    const v = (($('#suCode') || {}).value || '').replace(/\D/g, '');
    if (C.now() - su.sentAt > 5 * 6e4) { su.err = 'Der Code ist abgelaufen. Fordere einen neuen an.'; }
    else if (su.tries >= 5) { su.err = 'Zu viele Versuche. Fordere einen neuen Code an.'; }
    else if (v !== su.code) { su.tries++; su.err = 'Der Code stimmt nicht. Noch ' + (5 - su.tries) + ' Versuche.'; }
    else { su.smsOk = true; su.err = ''; su.code = ''; }
    rSu(); const f = su.smsOk ? $('[data-chg=suS]') : $('#suCode'); if (f) f.focus();
  },
  suFinish(b) { finishSignup(b.dataset.v === '1'); },
  asMember(b) { dev.mid = b.dataset.v; if (dev.seen[dev.mid] == null) dev.seen[dev.mid] = C.balance(dev.mid); dev.pick = 0; saveDev(); Dlg.close($('#dlgSu')); toast('Angemeldet als ' + C.member(dev.mid).name + ' (Testkonto).', 'user'); renderCur(); bagBar(); },
  logout() { dev.mid = null; dev.pick = 0; saveDev(); renderCur(); bagBar(); toast('Abgemeldet. Deine Tüte bleibt auf diesem Gerät.', 'logout'); window.scrollTo(0, 0); },
  cMail() { C.consent(me().id, 'email', 'pending', 'kunde'); rProf(); toast('Bestätigungslink gesendet (Demo).', 'mail'); },
  cMailOk() { C.consent(me().id, 'email', 'on', 'kunde'); rProf(); toast('E-Mail-Werbung bestätigt.', 'check'); },
  cSms() { C.consent(me().id, 'sms', 'on', 'kunde'); rProf(); toast('SMS-Werbung bestätigt.', 'check'); },
  cPer() { C.consent(me().id, 'perso', 'on', 'kunde'); rProf(); toast('Personalisierung freigegeben.', 'check'); },
  cOff(b) { C.consent(me().id, b.dataset.v, 'none', 'kunde'); rProf(); toast('Abgestellt. Deine Punkte bleiben erhalten.', 'check'); },
  smsSetup() { openSignup('', 'sms'); },
  async phoneChg() { if (!await askDlg('Nummer ändern?', 'Die alte Bestätigung und eine SMS-Freigabe werden aufgehoben. Danach richtest du die neue Nummer per Code ein.', [{ v: 1, label: 'Ändern', cls: 'btn-p' }, { v: 0, label: 'Abbrechen', cls: 'btn-g' }])) return; const id = me().id; C.consent(id, 'sms', 'none', 'kunde'); C.update((db) => { const x = db.members.find((y) => y.id === id); x.phone = null; x.phoneOk = false; x.timeline.push({ ts: C.now(), k: 'freigabe', t: 'Handynummer entfernt, SMS-Freigabe aufgehoben' }); }); rProf(); openSignup('', 'sms'); },
  pause(b) { C.pause(me().id, +b.dataset.v, 'kunde'); rProf(); toast(+b.dataset.v ? 'Erinnerungen pausiert.' : 'Pause beendet.', 'pause'); },
  bagRem(b) { const id = me().id, v = +b.dataset.v; C.update((db) => { const x = db.members.find((y) => y.id === id); x.bagRemind = v; x.timeline.push({ ts: C.now(), k: 'freigabe', t: v ? 'Tüten-Erinnerung nach ' + v + ' Tagen gewünscht' : 'Tüten-Erinnerung aus' }); }); rProf(); },
  async optout() { if (!await askDlg('Alle Werbung abbestellen?', 'E-Mail, SMS und Personalisierung werden ausgeschaltet. Punkte und Prämien bleiben.', [{ v: 1, label: 'Abbestellen', cls: 'btn-r' }, { v: 0, label: 'Abbrechen', cls: 'btn-g' }])) return; const id = me().id; ['email', 'sms', 'perso'].forEach((ch) => C.consent(id, ch, 'none', 'kunde')); C.update((db) => { db.members.find((y) => y.id === id).optout = true; }); rProf(); toast('Alles abbestellt. Deine Punkte bleiben.', 'check'); },
  export() {
    const m = me(), data = { hinweis: 'Demo-Auskunft · erfundene Daten · ' + S.name, erstellt: new Date(C.now()).toISOString(), mitglied: m, punktejournal: C.db.journal.filter((j) => j.mid === m.id), abholungen: mine().map((o) => Object.assign({}, o, { token: '(nur auf dem Beleg)' })) };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })), a = document.createElement('a');
    a.href = url; a.download = 'soemmerda-meine-daten.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000); toast('Auskunft als Datei erstellt.', 'download');
  },
  async delete() {
    const m = me(); if (!await askDlg('Konto wirklich löschen?', 'Punkte, Freigaben und Verlauf werden gelöscht. Offene Abholungen werden storniert. Das lässt sich nicht rückgängig machen.', [{ v: 1, label: 'Endgültig löschen', cls: 'btn-r' }, { v: 0, label: 'Abbrechen', cls: 'btn-g' }])) return;
    C.update((db) => { db.members = db.members.filter((x) => x.id !== m.id); db.journal = db.journal.filter((j) => j.mid !== m.id); delete db.voted[m.id]; db.orders.forEach((o) => { if (o.member !== m.id) return; if (C.isOpen(o)) { o.state = 'cancelled'; o.events.push({ ts: C.now(), to: 'cancelled', by: 'kunde', note: 'Konto gelöscht' }); } o.member = null; o.contact = { name: 'gelöscht' }; }); db.audit.unshift({ ts: C.now(), role: 'kunde', action: 'Konto gelöscht', note: m.no }); });
    dev.mid = null; dev.pick = 0; saveDev(); renderCur(); toast('Konto gelöscht (Demo).', 'trash');
  },
  claim() { const m = me(); if (!m) { openSignup(); return; } const v = ($('#claimIn').value || '').trim(), tok = (v.split('#beleg/')[1] || v).replace(/[^a-z0-9]/g, ''); const r = C.claim(m.id, tok); toast(r.ok ? (r.won ? 'Beleg zugeordnet · +1 Punkt.' : 'Beleg zugeordnet.') : r.msg, r.ok ? 'check' : 'alert'); if (r.ok) { renderCur(); ptAnim(); } },
  async reset() { if (!await askDlg('Demo zurücksetzen?', 'Bestand, Bestellungen und Testkonten werden neu angelegt.', [{ v: 1, label: 'Zurücksetzen', cls: 'btn-r' }, { v: 0, label: 'Abbrechen', cls: 'btn-g' }])) return; C.reset(); const vid = dev.vid; dev = DEV0(); dev.vid = vid; saveDev(); bagBar(); go('entdecken'); renderCur(); toast('Demo zurückgesetzt.', 'rotate'); },
  terms() { info('Teilnahmebedingungen', TERMS); },
  hours() { info('Öffnungszeiten & Weg', hoursCard() + '<div style="height:12px"></div>' + wayCard()); },
  vote(b) { const m = me(), r = C.vote(m ? m.id : (dev.vid), b.dataset.id); toast(r.ok ? 'Danke für deine Stimme!' : r.msg, r.ok ? 'vote' : 'info'); rClub(); }
};
document.addEventListener('click', (e) => { const a = e.target.closest('[data-act]'); if (!a || a.disabled) return; const f = ACT[a.dataset.act]; if (f) { if (a.tagName === 'A' && a.dataset.act !== 'filNew') e.preventDefault(); f(a, e); } });
document.addEventListener('change', (e) => {
  const t = e.target, c = t.dataset.chg; if (!c) return;
  if (c === 'pick') { dev.pick = +t.value; saveDev(); co.seen = null; keepFocus(renderCo); bagBar(); }
  if (c === 'suChoice') { su.choice = t.value; rSu(); $(`[name=suChoice][value=${t.value}]`).focus(); }
  if (c === 'suE') { su.cEmail = t.checked; rSu(); $('[data-chg=suE]').focus(); }
  if (c === 'suS') { su.cSms = t.checked; }
  if (c === 'suP') { su.cPer = t.checked; }
  if (c === 'info') { const id = me().id, on = t.checked; C.update((db) => { db.members.find((y) => y.id === id).consent.info = on; }); toast(on ? 'Abholinfo an.' : 'Abholinfo aus.', 'bell'); }
});
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.dataset.in === 'name') { co.name = t.value; if (co.nameErr && t.value.trim()) { co.nameErr = ''; t.setAttribute('aria-invalid', 'false'); const er = $('#nameErr'); if (er) er.remove(); } }
  if (t.dataset.in === 'email') { co.email = t.value; const cb = $('[data-in=info]'); if (cb) cb.disabled = !t.value.trim(); }
  if (t.dataset.in === 'info') co.info = t.checked;
  if (t.dataset.su === 'name') su.name = t.value; if (t.dataset.su === 'email') su.email = t.value; if (t.dataset.su === 'phone') su.phone = t.value;
  if (t.dataset.su === 'otp' && t.value.replace(/\D/g, '').length === 6) ACT.smsCheck();
});
document.addEventListener('change', (e) => { if (e.target.dataset.in === 'info') co.info = e.target.checked; });
$('#openChip').addEventListener('click', () => ACT.hours());
$('#bagBtn').addEventListener('click', () => openCheckout('bag'));
$('#dlgCo').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('#coName,#coMail')) { e.preventDefault(); ACT.coReview(); } });

/* ---------- Synchronisation mit anderen Tabs (Teamansicht, zweites Gerät) ---------- */
function notifyOrders() {
  mine().forEach((o) => {
    const was = dev.seenSt[o.id];
    if (was && was !== o.state) {
      if (o.state === 'ready') { readyFlash.add(o.id); toast(o.no + ' ist abholbereit.', 'check', { label: 'Code zeigen', fn: () => openReceipt(o.id) }); }
      else if (o.state === 'preparing') toast(o.no + ': Wir packen deine Tüte.', 'box');
      else if (o.state === 'done') toast(o.no + ': Bezahlt und abgeholt.', 'receipt');
      else if (['rejected', 'noshow', 'cancelled'].includes(o.state)) toast(o.no + ': ' + C.LABEL[o.state] + '.', 'info');
      if (!$('#dlgOrd').open || rcptId !== o.id) { dev.seenSt[o.id] = o.state; saveDev(); }
    } else if (!was) { dev.seenSt[o.id] = o.state; saveDev(); }
  });
}
function onData() {
  notifyOrders(); renderCur(); bagBar(); ptAnim();
  if ($('#dlgOrd').open) rOrd();
  if ($('#dlgCo').open && co.step !== 'review') keepFocus(renderCo);
  $('#openL').textContent = C.openState().label; $('#openChip').classList.toggle('is-open', C.openState().open);
}
window.addEventListener('storage', (e) => {
  if (e.key === STORE_KEY) { C.load(); onData(); }
  else if (e.key === DEV_KEY) { dev = loadDev(); onData(); }
});
setInterval(() => { C.load(); if (C.tick()) onData(); else { $('#openL').textContent = C.openState().label; if ($('#dlgInfo').open && $('#mcBox')) openMemberCode(); } }, 20000);
window.addEventListener('scroll', () => $('#top').classList.toggle('scrolled', scrollY > 4), { passive: true });

/* ---------- Start ---------- */
(function init() {
  icons(document);
  $('#navCoinI').innerHTML = COIN();
  initShop();
  try {
    const sp = new URLSearchParams(location.search), src = (sp.get('quelle') || '').toLowerCase();
    if (src && /^[a-z0-9-]{1,24}$/.test(src) && C.db.sources[src]) {
      let seen = ''; try { seen = sessionStorage.getItem('sd.src.' + src) || ''; sessionStorage.setItem('sd.src.' + src, '1'); } catch (e) { /* */ }
      if (!seen) C.update((db) => { db.sources[src].clicks += 1; });
      dev.src = src; saveDev();
    }
    if (location.search) history.replaceState(history.state, '', location.pathname + location.hash);
  } catch (e) { /* */ }
  if (C.tick()) { /* abgelaufene Anfragen beendet */ }
  notifyOrders();
  const o = C.openState(); $('#openL').textContent = o.label; $('#openChip').classList.toggle('is-open', o.open);
  $('#openChip').setAttribute('aria-label', o.label + (S.hoursVerified ? '' : ', Beispielzeiten') + '. Öffnungszeiten anzeigen');
  route(); bagBar(); navCoin(); ptAnim();
})();
