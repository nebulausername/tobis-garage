/* ==========================================================================
   SEITEN · Entdecken · Shop · Produktdetail · Mix Studio · Club · Mein Bereich
   ========================================================================== */

/* ---------- 01 · ENTDECKEN ---------- */
const HSLOT = [[50, 10, -6, 1.18, 4, 'melon-soda'], [6, 44, -14, .96, 3, 'peach-rings'], [80, 42, 12, .98, 3, 'bbq-monster-chips'], [18, 2, 8, .8, 1, 'blue-raspberry-gummies'], [74, 0, -9, .82, 1, 'japanese-peach-soda']];
function renderHome() {
  $('#sceneBack').innerHTML = ''; $('#sceneFront').innerHTML = '';
  $('#sceneBag').innerHTML = ART.bagBack({ cls: 'bb' }) + ART.bagFront({ big: true, cls: 'bf' });
  HSLOT.forEach(([x, y, r, s, dp, id], i) => {
    const p = prod(id) || base(id); if (!p) return;
    const el = document.createElement('div'); el.className = 'sp'; el.style.cssText = `left:${x}%;top:${y}%;width:${(19 * s).toFixed(1)}%;--r:${r}deg;--dp:${dp * 6};--i:${i};--fd:${(i * .7).toFixed(1)}s`;
    el.innerHTML = '<div>' + ART.product(p, { plain: true }) + '</div>';
    (i < 3 ? $('#sceneFront') : $('#sceneBack')).appendChild(el);
  });
  $$('[data-sp]').forEach((s) => (s.innerHTML = ART.SP));
  renderSticker(); renderHeroLive();
  $('#swipeHint').classList.toggle('compact', !!S.ui.hintSeen);
}
/* H2 · Statuszeile und Begrüßung: nur echte Werte (Einstellungen, Uhr, Stempel) – jede Minute und bei Änderungen neu */
let heroSig = '';
function renderHeroLive() {
  const el = $('#homeStat'); if (!el) return;
  const s = shopStatus(), u = user(), m = me(), req = S.settings.stampsReq, left = Math.max(0, req - m.stamps);
  const sub = u ? 'Hey ' + first(u.name) + ' – ' + (openVoucher() || !left ? 'dein Gratis-Snack wartet auf dich.' : `noch ${left} Stempel bis zum Gratis-Snack.`) : 'Drinks & Snacks aus aller Welt. Abholen in Sömmerda.';
  const tod = heroTod(), stp = stampPill();
  const act = activeTicket();
  const sig = [s.st, s.txt, s.pk && s.pk.txt, sub, tod, stp, act ? act.id + act.status + act.pickup.label : ''].join('|'); if (sig === heroSig) return; heroSig = sig;
  $('#scene').dataset.tod = tod; const sb = $('#homeStp'); sb.innerHTML = stp; sb.hidden = !stp; mainLight();
  el.dataset.st = s.st; $('#homeStatT').textContent = s.txt; $('#homeStatP').textContent = s.pk ? s.pk.txt : '';
  const p = $('#homeSub'); p.textContent = sub; p.classList.toggle('hi', !!u);
}
/* W2 · Tageszeit-Stimmung aus der echten Ladenuhr (Berlin) und den Öffnungszeiten: tags hell, ab 17 Uhr warm, nach Ladenschluss und am Ruhetag kühl */
function heroTod(d = new Date(), set = S.settings) {
  const b = berlin(d), [y, mo, da] = b.date.split('-').map(Number), sun = new Date(Date.UTC(y, mo - 1, da, 12)).getUTCDay() === 0;
  return sun || b.min >= set.close || b.min < 360 ? 'night' : b.min >= 1020 ? 'eve' : 'day';
}
/* W2 · Stempel für alle sichtbar (H7: Gäste mussten 926–1141 px scrollen): Mini-Ring „4/6“, Tipp öffnet den Club.
   0 Stempel → Hinweis aus den Einstellungen; Prämie offen → „Gratis-Snack bereit“. */
function stampPill() {
  const m = me(), req = S.settings.stampsReq, n = Math.min(m.stamps, req), C2 = 2 * Math.PI * 11;
  if (openVoucher() || n >= req) return `${ICON.gift}<span>Gratis-Snack bereit</span>`;
  if (!n) return `<i class="hs-ring" aria-hidden="true"><svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="11"/></svg></i><span>1 Stempel ab ${eur(S.settings.stampMin)} Abholung</span>`;
  return `<i class="hs-ring" aria-hidden="true"><svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="11"/><circle class="on" cx="14" cy="14" r="11" stroke-dasharray="${(C2 * n / req).toFixed(1)} ${C2.toFixed(1)}"/></svg></i><span><b>${n}/${req}</b> Stempel</span>`;
}
function renderSticker() { $('#sceneSticker').innerHTML = stickerSVG(S.settings.pct, S.settings.threshold); }
/* Parallax: Finger/Maus (und Neigung, wo erlaubt) bewegt die Ebenen unterschiedlich stark → Tiefe.
   Aus bei „Weniger Bewegung“ und auf schwachen Geräten (FX-Stufe ≠ high); Szene pausiert außerhalb des Sichtbereichs. */
function sceneParallax() {
  const sc = $('#scene'), pg = $('#pg-entdecken'), home = $('.home', pg); let tx = 0, ty = 0, cx = 0, cy = 0, run = false, vis = true;
  const live = () => vis && !RM() && FX.tier() === 'high';
  const loop = () => { cx += (tx - cx) * .08; cy += (ty - cy) * .08; sc.style.setProperty('--px', cx.toFixed(3)); sc.style.setProperty('--py', cy.toFixed(3)); if (Math.abs(tx - cx) + Math.abs(ty - cy) > .002) requestAnimationFrame(loop); else run = false; };
  const set = (x, y) => { if (!live()) { x = 0; y = 0; if (!cx && !cy) return; } tx = x; ty = y; if (!run) { run = true; requestAnimationFrame(loop); } };
  pg.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return; const r = sc.getBoundingClientRect(); set(clamp((e.clientX - r.left - r.width / 2) / r.width, -.8, .8), clamp((e.clientY - r.top - r.height / 2) / r.height, -.8, .8)); }, { passive: true });
  pg.addEventListener('pointerleave', () => set(0, 0));
  /* Finger: Ebenen folgen beim Berühren der Szene, federn beim Loslassen zurück */
  sc.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') return; const r = sc.getBoundingClientRect(); set(clamp((e.clientX - r.left - r.width / 2) / r.width, -.8, .8), clamp((e.clientY - r.top - r.height / 2) / r.height, -.8, .8)); }, { passive: true });
  ['pointerup', 'pointercancel'].forEach((t) => sc.addEventListener(t, (e) => { if (e.pointerType !== 'mouse') set(0, 0); }, { passive: true }));
  /* Neigung: Android liefert sie ohne Rückfrage; iOS fragt einmal, wenn man die Szene antippt */
  let tilt = false;
  const onTilt = (e) => { if (e.gamma == null || Pager.cur() !== 0) return; set(clamp(e.gamma / 30, -.8, .8), clamp((e.beta - 40) / 30, -.8, .8)); };
  const tiltOn = () => { if (tilt) return; tilt = true; addEventListener('deviceorientation', onTilt, { passive: true }); };
  if (window.DeviceOrientationEvent && mq('(pointer: coarse)')) {
    if (typeof DeviceOrientationEvent.requestPermission === 'function') sc.addEventListener('click', () => { if (!tilt && live()) DeviceOrientationEvent.requestPermission().then((r) => { if (r === 'granted') tiltOn(); }).catch(() => {}); });
    else tiltOn();
  }
  /* Pause: Schweben, Ring und Status-Punkt laufen nur, solange der Hero zu sehen ist */
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => es.forEach((x) => { vis = x.isIntersecting; home.classList.toggle('zz', !vis); if (!vis) set(0, 0); }), { threshold: 0 }).observe(home);
}

/* ---------- 02 · SHOP ---------- */
const F = { cat: 'all', q: '', max: 0, country: '', sort: 'feat', inStock: false };
const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss');
const WORDS = { vape: 'vape e-zigarette liquid pod nikotin dampfen', sour: 'sauer sour', spicy: 'scharf spicy hot', sweet: 'suss suess sweet', fruity: 'fruchtig fruit frucht', salty: 'salzig salty', candy: 'sussigkeiten candy gummi fruchtgummi', drinks: 'getranke drink drinks soda limo dose limonade', snacks: 'chips snack snacks knabber' };
const hay = (p) => norm([p.name, p.country, p.flavor, p.description, p.weight, WORDS[p.category], (p.tags || []).map((t) => WORDS[t] || t).join(' '), p.country === 'Südkorea' ? 'korea' : '', p.isNew ? 'neu neuheit' : ''].join(' '));
/* ---------- Suche: Rangfolge, Tippfehler, Synonyme, natürliche Filter ---------- */
const S_SYN = { sour: 'sauer', sauer: 'sour', spicy: 'scharf', hot: 'scharf', scharf: 'spicy', sweet: 'suss', suss: 'sweet', salty: 'salzig', salzig: 'salty', fruity: 'fruchtig', fruchtig: 'fruity',
  getrank: 'drinks', getranke: 'drinks', drink: 'drinks', trinken: 'drinks', limo: 'limonade', soda: 'limonade', brause: 'fizz', snack: 'snacks', knabber: 'chips', sussigkeiten: 'candy', sussigkeit: 'candy', gummibarchen: 'gummi', fruchtgummi: 'gummi',
  pfirsich: 'peach', peach: 'pfirsich', melone: 'melon', melon: 'melone', wassermelone: 'watermelon', zitrone: 'lemon', lemon: 'zitrone', kirsche: 'cherry', cherry: 'kirsche', traube: 'grape', grape: 'traube', erdbeere: 'strawberry', erdbeer: 'strawberry', strawberry: 'erdbeere',
  himbeere: 'raspberry', blaubeere: 'blueberry', heidelbeere: 'blueberry', apfel: 'apple', apple: 'apfel', mais: 'corn', honig: 'honey', kartoffel: 'potato', susskartoffel: 'potato', vanille: 'vanilla' };
const S_CTRY = { japan: 'Japan', japanisch: 'Japan', usa: 'USA', us: 'USA', amerika: 'USA', amerikanisch: 'USA', korea: 'Südkorea', sudkorea: 'Südkorea', koreanisch: 'Südkorea', italien: 'Italien', italienisch: 'Italien', thailand: 'Thailand', thai: 'Thailand', kanada: 'Kanada', mexiko: 'Mexiko', mexikanisch: 'Mexiko' };
const S_CAT = { candy: 'candy', sussigkeiten: 'candy', sussigkeit: 'candy', drinks: 'drinks', getranke: 'drinks', getrank: 'drinks', snacks: 'snacks', snack: 'snacks' };
const S_TAG = { sauer: 'sour', sour: 'sour', scharf: 'spicy', spicy: 'spicy', suss: 'sweet', sweet: 'sweet', fruchtig: 'fruity', fruity: 'fruity', salzig: 'salty', salty: 'salty' };
const S_TAGL = { sour: 'Sauer', spicy: 'Scharf', sweet: 'Süß', fruity: 'Fruchtig', salty: 'Salzig' };
const S_STOP = new Set(['aus', 'von', 'mit', 'und', 'fur', 'die', 'der', 'das', 'den', 'ein', 'eine', 'einen', 'etwas', 'was', 'ich', 'will', 'mochte', 'suche', 'such', 'hatte', 'gern', 'gerne', 'bitte', 'irgendwas', 'so', 'mal', 'in', 'im', 'zum', 'zu', 'fuer']);
/* Anfrage zerlegen: Preisgrenze, Land, Kategorie, Geschmack, Neu, Lager; der Rest ist Text */
function parseQ(raw) {
  let q = norm(raw).replace(/[,;!?]/g, ' ').replace(/\s+/g, ' ').trim(); const o = { toks: [], chips: [], max: 0, country: '', cat: '', tags: [], neu: false, stock: false };
  const pm = q.match(/(?:unter|bis|max(?:imal)?|hochstens|<|≤)\s*(\d+(?:[.,]\d{1,2})?)\s*(?:€|eur|euro)?/);
  if (pm) { o.max = Math.round(parseFloat(pm[1].replace(',', '.')) * 100); o.chips.push({ k: 'max', l: 'bis ' + eur(o.max) }); q = q.replace(pm[0], ' '); }
  const sm = q.match(/\b(auf lager|verfugbar|lieferbar|vorratig)\b/); if (sm) { o.stock = true; o.chips.push({ k: 'stock', l: 'Auf Lager' }); q = q.replace(sm[0], ' '); }
  q.split(' ').filter(Boolean).forEach((w) => {
    if (S_STOP.has(w)) return;
    if (S_CTRY[w] && !o.country) { o.country = S_CTRY[w]; o.chips.push({ k: 'country', l: S_CTRY[w] }); return; }
    if (S_CAT[w] && !o.cat) { o.cat = S_CAT[w]; o.chips.push({ k: 'cat', l: CATL[S_CAT[w]] }); return; }
    if (S_TAG[w]) { if (!o.tags.includes(S_TAG[w])) { o.tags.push(S_TAG[w]); o.chips.push({ k: 'tag', l: S_TAGL[S_TAG[w]] }); } return; }
    if (w === 'neu' || w === 'neuheit' || w === 'neuheiten') { o.neu = true; o.chips.push({ k: 'neu', l: 'Neu' }); return; }
    o.toks.push(w);
  });
  return o;
}
const S_IDX = new WeakMap();
function sIdx(p) {
  let x = S_IDX.get(p); if (x) return x;
  const nm = norm(p.name), h = hay(p); x = { nm, nw: nm.split(/[^a-z0-9]+/).filter(Boolean), hw: [...new Set(h.split(/[^a-z0-9]+/).filter(Boolean))] }; S_IDX.set(p, x); return x;
}
function tokScore(t, x) {
  const alts = [t].concat(S_SYN[t] ? S_SYN[t].split(' ') : []); let best = 0;
  for (const a of alts) {
    for (const w of x.nw) { if (w === a) best = Math.max(best, 40); else if (w.startsWith(a)) best = Math.max(best, 30); else if (a.length > 2 && w.includes(a)) best = Math.max(best, 20); }
    if (best >= 30) continue;
    for (const w of x.hw) { if (w === a) best = Math.max(best, 18); else if (a.length > 1 && w.startsWith(a)) best = Math.max(best, 12); else if (a.length > 3 && w.includes(a)) best = Math.max(best, 8); }
  }
  if (!best && t.length > 3) { const lim = t.length > 6 ? 2 : 1; if (x.nw.some((w) => lev(t, w) <= lim || (w.length > t.length && lev(t, w.slice(0, t.length)) <= 1))) best = 16; else if (x.hw.some((w) => w.length > 3 && lev(t, w) <= lim)) best = 9; }
  return best;
}
/* Rangliste: alle Wörter müssen passen (exakt, Anfang, Synonym oder 1–2 Tippfehler) */
function findProds(raw, base, skip) {
  const o = parseQ(raw), L = base || shopLive().filter((p) => !p.adult), out = [];
  if (skip) { if (skip === 'tag') o.tags = []; if (skip === 'country') o.country = ''; if (skip === 'cat') o.cat = ''; if (skip === 'max') o.max = 0; if (skip === 'neu') o.neu = false; if (skip === 'stock') o.stock = false; }
  for (const p of L) {
    if (o.max && p.priceInCents > o.max) continue; if (o.country && p.country !== o.country) continue; if (o.cat && p.category !== o.cat) continue;
    if (o.tags.length && !o.tags.every((t) => (p.tags || []).includes(t))) continue; if (o.neu && !p.isNew) continue; if (o.stock && avail(p.id) <= 0) continue;
    const x = sIdx(p); let sc = 0, ok = true;
    for (const t of o.toks) { const v = tokScore(t, x); if (!v) { ok = false; break; } sc += v; }
    if (!ok) continue;
    const ph = o.toks.join(' '); if (ph && x.nm.startsWith(ph)) sc += 25;
    sc += (p.isFeatured ? 2 : 0) + (p.isNew ? 1 : 0) + (avail(p.id) > 0 ? 3 : -6);
    out.push({ p, sc });
  }
  out.sort((a, b) => b.sc - a.sc || a.p.name.localeCompare(b.p.name));
  return { o, res: out };
}
/* „Meintest du …?“ – nächstliegendes Wort aus Namen, Geschmack und Ländern */
function didYouMean(raw) {
  const o = parseQ(raw); if (!o.toks.length) return '';
  const voc = new Set(); shopLive().filter((p) => !p.adult).forEach((p) => sIdx(p).hw.forEach((w) => w.length > 2 && !/\d/.test(w) && voc.add(w))); Object.keys(S_SYN).concat(Object.keys(S_CTRY)).forEach((w) => voc.add(w));
  let changed = false; const fix = o.toks.map((t) => { if (voc.has(t)) return t; let b = '', bd = 3; voc.forEach((w) => { const d = lev(t, w); if (d < bd || (d === bd && w.length < b.length)) { bd = d; b = w; } }); if (b && bd <= 2) { changed = true; return b; } return t; });
  return changed ? fix.join(' ') : '';
}
function searchList(q, adult) { return findProds(q, adult ? adultLive() : shopLive()).res.map((x) => x.p); }
const CI = (inner, bg) => ({ svg: `<svg viewBox="0 0 32 32" aria-hidden="true">${inner}</svg>`, bg });
const CATS3 = [
  { id: 'all', label: 'Alle', test: () => true, ...CI(ART.motif('star', 16, 16, .95), '#FFE9A8') },
  { id: 'candy', label: 'Candy', test: (p) => p.category === 'candy', ...CI(ART.motif('strawberry', 16, 16, .9), '#FFD3DD') },
  { id: 'drinks', label: 'Drinks', test: (p) => p.category === 'drinks', ...CI('<rect x="10" y="5" width="12" height="22" rx="3" fill="#3FBF5A" stroke="#220E18" stroke-width="1.6"/><rect x="10" y="12" width="12" height="7" fill="#FFF8EC"/><rect x="12" y="3.5" width="8" height="2.5" rx="1" fill="#B9B4BE" stroke="#220E18" stroke-width="1.2"/>', '#D6F5DD') },
  { id: 'snacks', label: 'Snacks', test: (p) => p.category === 'snacks', ...CI(ART.motif('corn', 16, 16, .9), '#FFEFC2') },
  { id: 'japan', label: 'Japan', test: (p) => p.country === 'Japan', ...CI('<rect x="4" y="8" width="24" height="16" rx="3" fill="#fff" stroke="#220E18" stroke-width="1.6"/><circle cx="16" cy="16" r="4.6" fill="#D91E3A"/>', '#FFE4E8') },
  { id: 'usa', label: 'USA', test: (p) => p.country === 'USA', ...CI('<rect x="4" y="8" width="24" height="16" rx="3" fill="#fff" stroke="#220E18" stroke-width="1.6"/><path d="M4.8 12h22.4M4.8 16h22.4M4.8 20h22.4" stroke="#D91E3A" stroke-width="1.8"/><rect x="4.8" y="8.8" width="10" height="7.2" fill="#2F5BFF"/>', '#E2E9FF') },
  { id: 'sour', label: 'Sauer', test: (p) => (p.tags || []).includes('sour'), ...CI(ART.motif('lemon', 16, 16, .82), '#FFF5B8') },
  { id: 'spicy', label: 'Scharf', test: (p) => (p.tags || []).includes('spicy'), ...CI(ART.motif('chili', 16, 16, .9), '#FFDCCF') },
  { id: 'vape', label: 'Vape 18+', adult: true, test: (p) => p.adult, ...CI('<rect x="11" y="4" width="10" height="24" rx="3" fill="#3F3833" stroke="#220E18" stroke-width="1.4"/><rect x="13" y="7" width="6" height="5" rx="1" fill="#D9CEC3"/><text x="16" y="24" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="5.6" fill="#fff">18+</text>', '#E7E2DD') },
  { id: 'new', label: 'Neu', test: (p) => p.isNew, ...CI(ART.motif('star', 16, 16, .7) + '<path d="M26 4l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z" fill="#D91E3A"/>', '#EADFFF') }
];
function filtered() {
  const c = CATS3.find((x) => x.id === F.cat) || CATS3[0];
  const ad = !!c.adult;
  let L = (F.q ? searchList(F.q, ad) : ad ? adultLive() : shopLive()).filter((p) => c.test(p) && (!F.max || p.priceInCents <= F.max) && (!F.country || p.country === F.country) && (!F.inStock || avail(p.id) > 0));
  const s = { feat: (a, b) => (b.isFeatured - a.isFeatured) || (b.isNew - a.isNew), new: (a, b) => (b.isNew - a.isNew), asc: (a, b) => a.priceInCents - b.priceInCents, desc: (a, b) => b.priceInCents - a.priceInCents }[F.sort];
  return F.q && F.sort === 'feat' ? L : L.slice().sort(s);
}
function renderCats() {
  $('#cats').innerHTML = CATS3.map((c) => `<button class="cat" type="button" data-cat="${c.id}" aria-pressed="${F.cat === c.id}" style="--c:${c.bg}"><i>${c.svg}</i>${c.label}</button>`).join('');
}
function card(p, i) {
  const q = qtyOf(p.id), fav = S.favs.includes(p.id), av = avail(p.id), out = av <= 0, nm = esc(p.name);
  return `<article class="pc${q ? ' inbag' : ''}${out ? ' out' : ''}" data-id="${p.id}" style="--bg:${p.color};--i:${Math.min(i, 14)}">
    <div class="pc-tags">${p.adult ? '<span class="tag tag-18">18+</span>' : ''}${p.promo ? `<span class="tag tag-sale">−${p.promo.pct} %</span>` : ''}${p.isNew ? '<span class="tag tag-new">Neu</span>' : ''}${out ? '<span class="tag tag-out">Ausverkauft</span>' : av < 5 ? '<span class="tag tag-low">Nur noch ' + av + '</span>' : ''}</div>
    <button class="pc-fav" type="button" data-fav="${p.id}" aria-pressed="${fav}" aria-label="${nm} als Favorit merken">${ICON.heart}</button>
    <button class="pc-art" type="button" data-open="${p.id}"><span class="sr">Details zu ${nm}</span>${artDeco(p)}</button>
    <div class="pc-body">
      <span class="pc-meta">${esc(p.country)} · ${esc(p.weight)}</span>
      <h3 class="pc-name"><button type="button" data-open="${p.id}">${nm}</button></h3>
      <div class="pc-buy">
        <span class="pc-price"><b>${eur(p.priceInCents)}${p.promo ? `<s>${eur(p.list)}</s>` : ''}</b><small>${p.depositInCents ? '+ ' + eur(p.depositInCents) + ' Pfand' : p.adult ? esc(p.nic || 'Zubehör') : esc(CATL[p.category] || '')}</small></span>
        <div class="pm" role="group" aria-label="Menge ${nm}"><button class="m" type="button" data-dec="${p.id}" aria-label="Eins weniger ${nm}"${q ? '' : ' tabindex="-1" aria-hidden="true"'}>${ICON.minus}</button><output aria-live="off"${q ? '' : ' aria-hidden="true"'}>${q}</output><button type="button" data-inc="${p.id}" aria-label="${q ? 'Eins mehr ' + nm : nm + ' in die Tüte'}"${out || q >= av ? ' disabled' : ''}>${ICON.plus}</button></div>
      </div>
    </div></article>`;
}
let gridSig = '';
function renderGrid(anim) {
  const L = filtered(), g = $('#grid');
  $('#count').textContent = L.length + (L.length === 1 ? ' Produkt' : ' Produkte') + (F.q ? ' für „' + F.q + '“' : '');
  $('#shopQ').textContent = F.q || 'Suche: Melone, sauer, Japan …';
  $('#fDot').hidden = !(F.max || F.country || F.inStock);
  $('#favDot').hidden = !S.favs.length;
  const sig = L.map((p) => p.id + p.priceInCents + p.name + p.isNew + (p.promo ? p.promo.pct : '')).join();
  if (sig === gridSig && !anim) { syncCards(); return; }
  gridSig = sig;
  g.classList.remove('anim');
  g.innerHTML = L.length ? L.map(card).join('') : `<div class="empty">${ART.bagFront({})}<h3>Nichts gefunden</h3><p class="muted">Andere Kategorie oder weniger Filter probieren.</p><button class="btn btn-k btn-sm" type="button" data-freset>Filter zurücksetzen</button></div>`;
  if (anim && !RM()) { void g.offsetWidth; g.classList.add('anim'); setTimeout(() => g.classList.remove('anim'), 1100); }
}
/* Mengen-Morph ohne Neuaufbau (behält Fokus und Scrollposition) */
function syncCards() {
  $$('#grid .pc').forEach((c) => {
    const id = c.dataset.id, p = prod(id); if (!p) return;
    const q = qtyOf(id), av = avail(id), nm = p.name, pm = c.querySelector('.pm'); if (!pm) return;
    c.classList.toggle('inbag', q > 0); c.classList.toggle('out', av <= 0);
    const [m, , pl] = pm.children, o = pm.querySelector('output');
    o.textContent = q; if (q) { m.removeAttribute('tabindex'); m.removeAttribute('aria-hidden'); o.removeAttribute('aria-hidden'); } else { m.setAttribute('tabindex', '-1'); m.setAttribute('aria-hidden', 'true'); o.setAttribute('aria-hidden', 'true'); if (document.activeElement === m) pl.focus({ preventScroll: true }); }
    pl.disabled = av <= 0 || q >= av; pl.setAttribute('aria-label', q ? 'Eins mehr ' + nm : nm + ' in die Tüte');
    const f = c.querySelector('.pc-fav'); f.setAttribute('aria-pressed', String(S.favs.includes(id)));
  });
}
function resetFilters() { Object.assign(F, { cat: 'all', q: '', max: 0, country: '', inStock: false, sort: 'feat' }); $('#fSort').value = 'feat'; renderCats(); renderGrid(true); }
function renderFilter() {
  const countries = Array.from(new Set(shopLive().map((p) => p.country))).sort((a, b) => a.localeCompare(b, 'de'));
  const mx = Math.max(...shopLive().map((p) => p.priceInCents)), cur = F.max || mx;
  $('#filtBody').innerHTML = `<div class="fgrid">
    <div class="co-sec" style="margin:0"><h3>Herkunft</h3><div class="seg" data-noswipe><button type="button" data-fc="" aria-pressed="${!F.country}">Alle Länder</button>${countries.map((c) => `<button type="button" data-fc="${esc(c)}" aria-pressed="${F.country === c}">${esc(c)}</button>`).join('')}</div></div>
    <div class="co-sec" style="margin:0"><h3>Preis bis <output id="fMaxV">${eur(cur)}</output></h3><input class="frange" id="fMax" type="range" min="200" max="${mx}" step="10" value="${cur}" style="--v:${((cur - 200) / (mx - 200) * 100).toFixed(1)}%" aria-label="Höchstpreis"></div>
    <div class="co-sec" style="margin:0"><h3>Sortierung</h3><div class="seg">${[['feat', 'Empfohlen'], ['new', 'Neu zuerst'], ['asc', 'Preis ↑'], ['desc', 'Preis ↓']].map(([k, l]) => `<button type="button" data-fs="${k}" aria-pressed="${F.sort === k}">${l}</button>`).join('')}</div></div>
    <label class="store-card" style="justify-content:space-between;cursor:pointer"><span><b>Nur verfügbare Produkte</b><small>Ausverkauftes ausblenden</small></span><button class="tgl" type="button" role="switch" id="fStock" aria-checked="${F.inStock}" aria-label="Nur verfügbare Produkte"></button></label>
  </div>`;
  $('#fApply').textContent = filtered().length + ' Ergebnisse zeigen';
}

/* ---------- Produktdetail mit Shared-Element-Übergang ---------- */
let PD = { id: null, qty: 1 };
function related(p) { return (p.adult ? adultLive() : shopLive()).filter((x) => x.id !== p.id && avail(x.id) > 0).map((x) => [x, (x.category === p.category ? 2 : 0) + (x.tags || []).filter((t) => (p.tags || []).includes(t)).length + (x.country === p.country ? 1 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]); }
/* H6: Favorit sitzt neben (nicht in) der drehbaren Dose (role=slider) – keine verschachtelten Bedienelemente */
function pdHTML(p) {
  const isCan = p.illustration.type === 'can', av = avail(p.id);
  return `<div class="pd">
    <div class="pd-sw"><div class="pd-stage${isCan ? ' spin' : ''}" style="--bg:${p.color}" ${isCan ? 'tabindex="0" role="slider" aria-label="Dose drehen" aria-valuemin="0" aria-valuemax="360" aria-valuenow="0"' : ''}>${ART.product(p)}${isCan ? '<span class="pd-hint">' + ICON.rotate + 'Zum Drehen wischen</span>' : ''}</div><button class="pd-fav" type="button" data-fav="${p.id}" aria-pressed="${S.favs.includes(p.id)}" aria-label="${esc(p.name)} als Favorit merken">${ICON.heart}</button></div>
    <div class="pd-info">
      <h2 id="pdTitle">${esc(p.name)}</h2>
      <div class="pd-meta"><span>Herkunft: ${esc(p.country)}</span><span>${esc(p.flavor || '')}</span><span>Inhalt: ${esc(p.weight)}</span>${p.isNew ? '<span>Neu</span>' : ''}${p.adult ? '' : `<span class="pd-kk" title="10 Kronkorken pro Euro auf den rabattierten Warenwert, ohne Pfand">${capSVG()}≈ +${Math.floor(p.priceInCents * KK_PER_EURO / 100)} Kronkorken</span>`}</div>
      <p class="pd-desc">${esc(p.description || '')}</p>
      ${p.adult ? `<div class="pd-adult">${hasNic(p) ? `<p class="nic-warn">${esc(NIC_WARN)}</p>` : ''}<p><b>Nur ab 18.</b> Abgabe ausschließlich bei Abholung nach Ausweiskontrolle. Kein Abholrabatt, keine Club-Stempel.${p.nic ? ' Nikotingehalt: ' + esc(p.nic) + '.' : ''}</p></div>` : ''}
      <div class="pd-price"><b>${eur(p.priceInCents)}</b>${p.promo ? `<s>${eur(p.list)}</s><small class="pd-sale">Aktion −${p.promo.pct} % bis ${new Date(p.promo.to + 'T12:00:00Z').toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', timeZone: 'UTC' })}</small>` : ''}${p.depositInCents ? '<small>zzgl. ' + eur(p.depositInCents) + ' Pfand</small>' : ''}<small>${av <= 0 ? 'Ausverkauft' : av < 5 ? 'Nur noch ' + av + ' verfügbar' : 'Verfügbar zur Abholung'}</small></div>
      <div class="pd-buy">
        <span class="qty" role="group" aria-label="Menge"><button type="button" data-pdq="-1" aria-label="Weniger">${ICON.minus}</button><output id="pdQ">1</output><button type="button" data-pdq="1" aria-label="Mehr">${ICON.plus}</button></span>
        <button class="btn btn-p" type="button" id="pdAdd"${av - qtyOf(p.id) <= 0 ? ' disabled' : ''}>${ICON.bag}<span id="pdAddT">In die Tüte · ${eur(p.priceInCents)}</span></button>
      </div>
      <span class="demo-tag">${ICON.info}Beispieldaten · Preis und Bestand sind Demo-Werte</span>
      <div class="pd-rel"><h3>Passt dazu</h3><div class="pd-rel-row">${related(p).map((r) => `<button class="rel" type="button" data-rel="${r.id}" style="--bg:${r.color}">${ART.product(r, { plain: true })}${esc(r.name)}<small>${eur(r.priceInCents)}</small></button>`).join('')}</div></div>
    </div></div>`;
}
function openProduct(id, srcEl) {
  const p = prod(id); if (!p) return;
  PD = { id, qty: 1 };
  const d = $('#dlgProd'), fill = () => { $('#pdKick').textContent = (CATL[p.category] || '') + ' · ' + p.country; $('#pdBody').innerHTML = pdHTML(p); };
  const tile = srcEl && srcEl.closest('.pc, .hm-p'), art = tile ? tile.querySelector('.pc-art svg, .hm-art svg') : null; /* H4: auch Rail-Kacheln der Startseite */
  const canVT = document.startViewTransition && !RM() && art && !d.open;
  if (canVT) {
    art.style.viewTransitionName = 'dd-art';
    try {
      const vt = document.startViewTransition(() => { art.style.viewTransitionName = ''; fill(); const s = $('#pdBody .pd-stage > svg'); if (s) s.style.viewTransitionName = 'dd-art'; openDlg(d); });
      vt.finished.finally(() => { const s = $('#pdBody .pd-stage > svg'); if (s) s.style.viewTransitionName = ''; art.style.viewTransitionName = ''; if (p.illustration.type === 'can') canSpin($('#pdBody .pd-stage')); });
      return;
    } catch (e) { art.style.viewTransitionName = ''; }
  }
  fill(); if (d.open) $('#pdBody').scrollTop = 0; else openDlg(d);
  if (p.illustration.type === 'can') canSpin($('#pdBody .pd-stage'));
}
function pdQty(dl) {
  const p = prod(PD.id); if (!p) return;
  PD.qty = clamp(PD.qty + dl, 1, Math.max(1, Math.min(avail(p.id) - qtyOf(p.id), 20)));
  $('#pdQ').textContent = PD.qty; $('#pdAddT').textContent = 'In die Tüte · ' + eur(p.priceInCents * PD.qty);
}
function canSpin(stage) {
  if (!stage || stage._spin) return; const mv = stage.querySelector('.lbl-mv'); if (!mv) return; stage._spin = 1;
  let off = 0, v = 0, drag = false, lx = 0, lt = 0, raf = 0;
  const W = 60, sc = () => (stage.querySelector('svg').getBoundingClientRect().width || 200) / 140;
  const draw = () => { const t = ((off % W) + W) % W; mv.setAttribute('transform', `translate(${t.toFixed(2)} 0)`); stage.setAttribute('aria-valuenow', String(Math.round(t / W * 360))); };
  const coast = () => { v *= .94; off += v; draw(); if (Math.abs(v) > .05 && !drag) raf = requestAnimationFrame(coast); };
  stage.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; drag = true; lx = e.clientX; lt = performance.now(); v = 0; cancelAnimationFrame(raf); stage.classList.add('grabbing'); stage.setPointerCapture(e.pointerId); const h = stage.querySelector('.pd-hint'); if (h) h.style.opacity = 0; });
  stage.addEventListener('pointermove', (e) => { if (!drag) return; const dx = (e.clientX - lx) / sc() * .8; off += dx; const now = performance.now(); v = dx / Math.max(1, now - lt) * 16; lx = e.clientX; lt = now; draw(); });
  const up = () => { if (!drag) return; drag = false; stage.classList.remove('grabbing'); if (!RM()) raf = requestAnimationFrame(coast); };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  stage.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); off += e.key === 'ArrowRight' ? 6 : -6; draw(); } });
  if (!RM()) { const t0 = performance.now() + 380; const intro = (now) => { const k = clamp((now - t0) / 1300, 0, 1); off = (1 - Math.pow(1 - k, 3)) * 60; draw(); if (k < 1 && !drag) requestAnimationFrame(intro); }; requestAnimationFrame(intro); }
}

/* ---------- 03 · MIX STUDIO ---------- */
const FLV = [
  { id: 'sweet', label: 'Süß', c: '#FFBDD5', m: 'peach' }, { id: 'sour', label: 'Sauer', c: '#FFF07A', m: 'lemon' }, { id: 'fruity', label: 'Fruchtig', c: '#BDF5D0', m: 'strawberry' },
  { id: 'spicy', label: 'Scharf', c: '#FFB59E', m: 'chili' }, { id: 'salty', label: 'Salzig', c: '#D6E4FF', m: 'potato' }, { id: 'surprise', label: 'Zufall', c: '#D9CCFF', m: 'star' }
];
/* Stimmungen: ein Tipp = fertiger Mix. Jede Stimmung steuert Geschmack, Budget und Gewichtung. */
const MOODS = [
  { id: 'kino', label: 'Kinoabend', sub: 'Salzig & süß fürs Sofa', fl: ['salty', 'sweet'], budget: 1500, m: 'corn', c: '#FFE08A', w: { cat: { snacks: 2.2, drinks: 1.2 } } },
  { id: 'sauer', label: 'Sauer-Attacke', sub: 'Sauer bis zum letzten Biss', fl: ['sour'], budget: 1000, m: 'lemon', c: '#FFF07A', w: {} },
  { id: 'feuer', label: 'Feuerprobe', sub: 'Nur für Hartgesottene', fl: ['spicy'], budget: 1500, m: 'flame', c: '#FFB59E', w: { drinks: 1 } },
  { id: 'welt', label: 'Weltreise', sub: 'Einmal um den Globus', fl: ['surprise'], budget: 2500, m: 'rainbow', c: '#BDF5D0', w: { country: 3 } },
  { id: 'party', label: 'Party-Box', sub: 'Genug für die ganze Crew', fl: ['surprise'], budget: 3000, m: 'watermelon', c: '#FFBDD5', w: { max: 12, qty: 4 } }
];
const MX = { fl: ['sweet'], budget: 1500, lines: [], made: false, name: '', sub: '', mood: '', seq: 0 };
const mood = () => MOODS.find((m) => m.id === MX.mood) || null;
const mixLines = () => MX.lines.map((l) => { const p = prod(l.id); return p ? { id: p.id, name: p.name, qty: l.qty, price: p.priceInCents, dep: p.depositInCents, lock: l.lock } : null; }).filter(Boolean);
const mixTot = () => price(mixLines());
function mixPool(exclude) {
  const fl = MX.fl, any = !fl.length || fl.includes('surprise');
  return promoLive().filter((p) => !exclude.has(p.id) && avail(p.id) - qtyOf(p.id) > 0 && (any || fl.some((f) => (p.tags || []).includes(f))));
}
function fits(lines) { return price(lines).total <= MX.budget; }
/* Schätzung „≈ X Teile“ aus dem Durchschnittspreis des passenden Sortiments */
function mixEstimate() {
  const pool = mixPool(new Set()); if (!pool.length) return 0;
  const avg = pool.reduce((a, p) => a + p.priceInCents + p.depositInCents, 0) / pool.length;
  return Math.max(0, Math.floor(MX.budget / (avg * (1 - (S.settings.pct || 0) / 200))));
}
function nameMix(L) {
  const md = mood(); if (md) return [md.label, md.sub];
  const ps = L.map((l) => prod(l.id)).filter(Boolean), n = ps.length || 1;
  const c = (f) => ps.filter(f).length / n;
  if (MX.fl.includes('sour') && c((p) => (p.tags || []).includes('sour')) >= .5) return ['Sour Attack', 'Sauer bis zum letzten Biss'];
  if (MX.fl.includes('spicy') && c((p) => (p.tags || []).includes('spicy')) >= .5) return ['Hot Stuff', 'Scharf, schärfer, am schärfsten'];
  if (c((p) => p.country === 'Japan') >= .4) return ['Tokyo Nights', 'Neon-Snacks aus Japan'];
  if (c((p) => p.country === 'Südkorea') >= .4) return ['Seoul Food', 'K-Snacks mit Wumms'];
  if (c((p) => p.country === 'USA') >= .55) return ['American Dream', 'Der Klassiker-Mix aus den USA'];
  if (new Set(ps.map((p) => p.country)).size >= 4) return ['Globetrotter', ps.length + ' Snacks, ' + new Set(ps.map((p) => p.country)).size + ' Länder'];
  if (c((p) => p.category === 'snacks') >= .5) return ['Crunch Club', 'Knusprig, würzig, laut'];
  if (MX.fl.length === 1 && MX.fl[0] === 'sweet') return ['Sweet Escape', 'Zuckerwatte-Laune'];
  return ['Sömmerda Special', 'Einmal quer durchs ganze Regal'];
}
/* Greedy mit Bewertung: Geschmackstreffer, Abwechslung bei Kategorie & Herkunft, etwas Zufall. */
function buildMix() {
  const md = mood(), w = (md && md.w) || {}, maxN = w.max || 9, maxQ = w.qty || 3;
  const locked = MX.lines.filter((l) => l.lock && prod(l.id));
  const L = locked.map((l) => ({ id: l.id, qty: l.qty, lock: true }));
  const toLines = () => L.map((l) => { const p = prod(l.id); return { qty: l.qty, price: p.priceInCents, dep: p.depositInCents }; });
  const pool = mixPool(new Set(L.map((l) => l.id))), rnd = new Map(pool.map((p) => [p.id, Math.random()]));
  const want = MX.fl.filter((f) => f !== 'surprise');
  const score = (p) => {
    const ps = L.map((l) => prod(l.id)), cats = ps.filter((x) => x.category === p.category).length, ctr = ps.filter((x) => x.country === p.country).length;
    const hit = want.filter((f) => (p.tags || []).includes(f)).length;
    const origin = ctr ? -ctr * (w.country ? .9 : .15) : (w.country || .5);
    return rnd.get(p.id) * 1.6 + hit * .8 - cats * .55 + origin + ((w.cat && w.cat[p.category]) || 0) * .6 + (w.drinks && p.category === 'drinks' && !cats ? w.drinks : 0);
  };
  const left = pool.slice();
  while (left.length && L.length < maxN) {
    left.sort((a, b) => score(b) - score(a));
    const i = left.findIndex((p) => price(toLines().concat([{ qty: 1, price: p.priceInCents, dep: p.depositInCents }])).total <= MX.budget);
    if (i < 0) break;
    const p = left.splice(i, 1)[0]; L.push({ id: p.id, qty: 1, lock: false });
  }
  /* Restbudget: Lieblingsstücke verdoppeln, ohne die Grenze zu reißen */
  for (let pass = 0; pass < maxQ - 1; pass++) L.forEach((l, i) => { const test = toLines(); test[i] = Object.assign({}, test[i], { qty: l.qty + 1 }); if (!l.lock && l.qty < maxQ && avail(l.id) - qtyOf(l.id) > l.qty && price(test).total <= MX.budget - 150) l.qty++; });
  MX.lines = L; MX.made = true; MX.seq++; [MX.name, MX.sub] = nameMix(L);
}
/* Geschmacksprofil & Herkunft des aktuellen Mixes (stückgewichtet) */
function mixProfile(L) {
  const units = L.reduce((a, l) => a + l.qty, 0) || 1, fl = {}, ctr = {};
  L.forEach((l) => { const p = prod(l.id); if (!p) return; (p.tags || []).forEach((t) => (fl[t] = (fl[t] || 0) + l.qty)); ctr[p.country] = (ctr[p.country] || 0) + l.qty; });
  return { units, fl: FLV.filter((f) => f.id !== 'surprise').map((f) => ({ f, v: (fl[f.id] || 0) / units })), ctr: Object.entries(ctr).sort((a, b) => b[1] - a[1]) };
}
function mixEdit(kind, i) {
  const l = MX.lines[i]; if (!l) return;
  const asLines = (arr) => arr.map((x) => { const p = prod(x.id); return { qty: x.qty, price: p.priceInCents, dep: p.depositInCents }; });
  if (kind === 'rm') MX.lines.splice(i, 1);
  else if (kind === 'lock') l.lock = !l.lock;
  else if (kind === 'inc') { const t = MX.lines.slice(); t[i] = Object.assign({}, l, { qty: l.qty + 1 }); if (!fits(asLines(t))) return toast('Das sprengt dein Budget von ' + eur(MX.budget) + '.', 'info'); if (avail(l.id) - qtyOf(l.id) <= l.qty) return toast('Davon ist gerade nichts mehr da. Tausch das Teil gegen ein anderes.', 'info'); l.qty++; }
  else if (kind === 'dec') { if (l.qty > 1) l.qty--; else MX.lines.splice(i, 1); }
  else if (kind === 'swap') {
    const cur = prod(l.id), used = new Set(MX.lines.map((x) => x.id));
    const cands = mixPool(used).filter((p) => { const t = MX.lines.slice(); t[i] = { id: p.id, qty: 1 }; return fits(asLines(t)); }).sort((a, b) => Math.abs(a.priceInCents - cur.priceInCents) - Math.abs(b.priceInCents - cur.priceInCents));
    if (!cands.length) return toast('Kein Tausch passt ins Budget. Erhöhe das Budget oder fixiere weniger Teile.', 'info');
    const pick = cands[Math.floor(Math.random() * Math.min(3, cands.length))];
    MX.lines[i] = { id: pick.id, qty: 1, lock: false };
  }
  [MX.name, MX.sub] = nameMix(MX.lines); renderMix(true);
}
function renderMixCtl() {
  $('#mxMood').innerHTML = MOODS.map((m) => `<button class="mood" type="button" data-mood="${m.id}" aria-pressed="${MX.mood === m.id}" style="--fc:${m.c}"><i><svg viewBox="-16 -16 32 32" aria-hidden="true">${ART.motif(m.m, 0, 0, 1)}</svg></i><span><b>${m.label}</b><small>${eur(m.budget).replace(',00', '')}</small></span></button>`).join('');
  $('#mxFlavor').innerHTML = FLV.map((f) => `<button class="fl" type="button" data-fl="${f.id}" aria-pressed="${MX.fl.includes(f.id)}" style="--fc:${f.c}"><i><svg viewBox="-16 -16 32 32" aria-hidden="true">${ART.motif(f.m, 0, 0, 1)}</svg></i><span>${f.label}</span></button>`).join('');
  $('#mxFlN').textContent = MX.fl.includes('surprise') ? 'Alles erlaubt' : MX.fl.length ? MX.fl.length + ' gewählt' : 'Mehrfachauswahl';
  $('#budQ').innerHTML = [1000, 1500, 2000, 2500, 3000].map((v) => `<button type="button" data-bq="${v}" aria-pressed="${MX.budget === v}">${v / 100} €</button>`).join('');
  const r = $('#budRange'); r.value = MX.budget; r.style.setProperty('--v', ((MX.budget - 500) / 2500 * 100).toFixed(1) + '%');
  tween($('#budVal'), MX.budget, eur);
  const n = mixEstimate(); $('#budEst').innerHTML = n ? `≈ <b>${n}</b> Teile drin` : 'Wähl einen Geschmack';
}
function renderMix(quiet) {
  const res = $('#mxRes'), L = mixLines();
  $('#mxCount').textContent = MX.made && L.length ? L.reduce((a, l) => a + l.qty, 0) + ' Teile' : '';
  if (!MX.made || !L.length) {
    res.innerHTML = `<div class="mx-empty"><div class="mx-empty-art" aria-hidden="true">${['peach', 'lemon', 'chili', 'potato'].map((m, i) => `<svg viewBox="-16 -16 32 32" style="--i:${i}">${ART.motif(m, 0, 0, 1)}</svg>`).join('')}</div><b>${MX.made ? 'Dein Mix ist leer.' : 'Deine Tüte wartet.'}</b><span>Tipp oben eine Stimmung an – oder wähl Geschmack und Budget selbst und tippe „Mix erstellen“.</span></div>`;
    renderSaved(); return;
  }
  const t = mixTot(), left = MX.budget - t.total, pr = mixProfile(L), anim = !quiet && !RM();
  res.innerHTML = `<div class="mx-stage"><div class="bv" id="mxBag"></div><div class="mx-title"><small>${esc(MX.sub)}</small><b>${esc(MX.name)}</b><span class="mx-total" id="mxTotal">${eur(t.total)}</span><div class="bbar" aria-hidden="true"><i style="width:${Math.min(100, t.total / MX.budget * 100).toFixed(1)}%"></i></div><small style="letter-spacing:0;text-transform:none;font-size:.78rem">Endbetrag inkl. Pfand · Rest ${eur(left)} von ${eur(MX.budget)}</small></div></div>
    <div class="mx-prof" aria-label="Geschmacksprofil">${pr.fl.map(({ f, v }) => `<div class="mp"><span>${f.label}</span><span class="mp-bar"><i style="--w:${(v * 100).toFixed(0)}%;--fc:${f.c}"></i></span><b>${Math.round(v * 100)}%</b></div>`).join('')}</div>
    <div class="mx-ctr"><small>Herkunft</small>${pr.ctr.map(([c, q]) => `<span>${esc(c)} <b>${q}</b></span>`).join('')}</div>
    <div class="mx-calc"><div><small>Warenwert</small><b>${eur(t.sub)}</b></div><div><small>Ersparnis</small><b>${t.discount ? '− ' + eur(t.discount) : '—'}</b></div><div><small>Pfand</small><b>${eur(t.dep)}</b></div></div>
    <ul class="mx-list${anim ? ' build' : ''}">${L.map((l, i) => { const p = prod(l.id); return `<li class="mrow${l.lock ? ' lock' : ''}" style="--i:${i}"><span class="ma" style="--bg:${p.color}">${ART.product(p, { plain: true })}</span><span class="mt"><b>${esc(p.name)}</b><small>${eur(p.priceInCents)}${p.depositInCents ? ' + Pfand' : ''} · ${esc(p.country)}${l.lock ? ' · fixiert' : ''}</small></span>
      <span class="mact"><span class="qty" role="group" aria-label="Menge ${esc(p.name)}"><button type="button" data-mx="dec|${i}" aria-label="Weniger ${esc(p.name)}">${ICON.minus}</button><output>${l.qty}</output><button type="button" data-mx="inc|${i}" aria-label="Mehr ${esc(p.name)}">${ICON.plus}</button></span>
      <button class="mini-b" type="button" data-mx="lock|${i}" aria-pressed="${!!l.lock}" aria-label="${esc(p.name)} ${l.lock ? 'lösen' : 'fixieren'}">${l.lock ? ICON.lock : ICON.unlock}</button><button class="mini-b" type="button" data-mx="swap|${i}" aria-label="${esc(p.name)} tauschen">${ICON.swap}</button><button class="mini-b" type="button" data-mx="rm|${i}" aria-label="${esc(p.name)} entfernen">${ICON.trash}</button></span></li>`; }).join('')}</ul>
    <p class="mx-tip">${ICON.lock}<span>Fixier deine Favoriten – „Neu mischen“ tauscht nur den Rest.</span></p>
    <div class="mx-actions"><button class="btn btn-y" type="button" id="mxTake">${ICON.bag}In die Tüte · ${eur(t.total)}</button><button class="btn btn-g" type="button" id="mxAgain" aria-label="Neu mischen (fixierte bleiben)">${ICON.refresh}</button><button class="btn btn-g" type="button" id="mxSave" aria-label="Mix speichern">${ICON.save}</button><button class="btn btn-g" type="button" id="mxShare" aria-label="Mix teilen">${ICON.share}</button></div>`;
  renderBag($('#mxBag'), L, { max: 5 });
  if (anim) { const el = $('#mxTotal'); el._v = 0; tween(el, t.total, eur, 700); }
  renderSaved();
}
async function shareMix() {
  const L = mixLines(); if (!L.length) return;
  const text = `Mein Sömmerda Drinks Mix „${MX.name}“: ${L.map((l) => l.qty + '× ' + l.name).join(', ')} – ${eur(mixTot().total)} inkl. Pfand.`;
  try {
    if (navigator.share) { await navigator.share({ title: MX.name, text }); return; }
    await navigator.clipboard.writeText(text); toast('Mix kopiert – jetzt einfügen und teilen.', 'save');
  } catch (e) { if (e && e.name === 'AbortError') return; toast('Teilen klappt hier nicht. Mach einen Screenshot von deinem Mix und schick ihn so.', 'info'); }
}
function renderSaved() {
  const card = $('#mxSavedCard'); card.hidden = !S.mixes.length;
  $('#mxSaved').innerHTML = S.mixes.map((m, i) => `<li><span>${esc(m.name)} · ${m.lines.reduce((a, l) => a + l.qty, 0)} Teile</span><button class="btn btn-sm btn-y" type="button" data-mload="${i}">Laden</button><button class="mini-b" type="button" data-mdel="${i}" aria-label="${esc(m.name)} löschen" style="background:rgba(255,248,236,.12);color:var(--cream)">${ICON.trash}</button></li>`).join('');
}

/* ---------- 04 · CLUB ---------- */
const ROTS = [-12, 8, -5, 14, -9, 6, -3, 11, -7, 4, -10, 9];
function cardFront(m) {
  const req = S.settings.stampsReq;
  return `<div class="f-top">${wordmark({ fg: '#FFF8EC', acc: '#FFDC45', label: 'Sömmerda Drinks Club' })}<span class="f-tag">CLUB MEMBER<br>SÖMMERDA</span></div>
    <div class="stamps" style="grid-template-columns:repeat(${Math.min(req, 6)},1fr)">${Array.from({ length: req }, (_, i) => { const on = i < m.stamps, last = i === req - 1; return `<span class="st${on ? ' on' : ''}${last && !on ? ' gift' : ''}" style="--rot:${ROTS[i]}deg">${ART.stampMark('#FFDC45')}${last && !on ? ICON.gift.replace('<svg', '<svg class="g"') : '<span>' + (i + 1) + '</span>'}</span>`; }).join('')}</div>
    <div class="f-bot"><div><small>Mitglied</small><b>${esc(meName())} · ${esc(m.no)}</b></div><span class="f-prog">${m.stamps}/${req}</span></div>`;
}
function cardBack(m) {
  const set = S.settings;
  return `<div style="display:grid;gap:8px;align-content:start;position:relative;z-index:1"><span class="f-k">So funktioniert’s</span>
    <ul><li><b>1 Stempel</b> pro abgeholter Bestellung ab ${eur(set.stampMin)} Warenwert</li><li><b>${set.stampsReq} Stempel</b> = Gratis-Snack bis ${eur(set.rewardMax)}</li><li><b>${set.pct} %</b> bei Abholung ab ${eur(set.threshold)}</li><li>Status: <b>${m.stamps >= set.stampsReq ? 'Prämie bereit' : 'Aktiv · ' + m.stamps + '/' + set.stampsReq}</b></li></ul></div>
    <div class="qrbox">${QR.svg('SD CLUB ' + m.no, 'Kundencode ' + m.no)}</div>
    <div style="grid-column:1/-1;display:flex;justify-content:space-between;align-items:end;position:relative;z-index:1"><span class="f-k" style="color:var(--ink)">Kundencode<br><b style="font-size:.9rem;letter-spacing:.12em">${esc(m.no)}</b></span><span style="font-size:.6rem;font-weight:700;opacity:.6">Demo-Karte · nur lokal</span></div>`;
}
let shownStamps = null;
function renderClub() {
  const m = me(), req = S.settings.stampsReq, left = Math.max(0, req - m.stamps);
  const pend = S.pending && Pager.cur() !== 3 ? Math.min(S.pending, m.stamps) : 0;
  let shown = m.stamps - pend; if (celebrationDue() && !Reward.isOpen()) shown = Math.min(shown, req - 1);
  $('#mcFront').innerHTML = cardFront(shown !== m.stamps ? Object.assign({}, m, { stamps: shown }) : m); $('#mcBack').innerHTML = cardBack(m);
  $('#cprog').innerHTML = `<b>${left ? 'Noch ' + left + ' Stempel bis zu deinem Gratis-Snack.' : 'Dein Gratis-Snack ist bereit!'}</b><div class="dots" aria-hidden="true">${Array.from({ length: req }, (_, i) => `<i class="${i < m.stamps ? 'on' : ''}"></i>`).join('')}</div><span style="font-size:.78rem;opacity:.7">Stempel gibt’s erst nach bestätigter Abholung – einer pro Bestellung.</span>`;
  const rs = rewardState(), rw = $('#reward');
  rw.hidden = !rs.full;
  if (rs.full) rw.innerHTML = `<div class="voucher vc-club"><div class="vc-l"><span class="vc-k">Sömmerda Drinks Reward · ${esc(rs.voucher.id)}</span><b>Gratis-Snack bereit</b><small>bis ${eur(S.settings.rewardMax)} · wird erst bei bestätigter Abholung verbraucht</small></div><div class="vc-r" aria-hidden="true">${SPARK4}<span>${req}/${req}</span></div></div>
    ${rs.chosen ? `<div class="rw-chosen"><span class="rw-chosen-art">${ART.product(rs.chosen, { plain: true })}</span><span><b>${esc(rs.chosen.name)}</b><small>gratis in deiner Tüte · regulär ${eur(rs.chosen.priceInCents)}</small></span><button class="btn btn-sm btn-g-l" type="button" data-rw-open>Ändern</button></div><button class="btn btn-k btn-sm" type="button" data-bag style="justify-self:start">${ICON.bag}Zur Tüte</button>` : `<button class="btn btn-y" type="button" data-rw-open>${ICON.gift}Gratis-Snack auswählen</button>`}`;
  const set = S.settings;
  $('#benefits').innerHTML = [['tag', set.pct + ' % bei Abholung', 'ab ' + eur(set.threshold) + ' Warenwert · Pfand ausgenommen'], ['star', 'Stempel sammeln', '1 pro Abholung ab ' + eur(set.stampMin)], ['gift', 'Gratis-Snack', 'nach ' + set.stampsReq + ' Stempeln · bis ' + eur(set.rewardMax)], ['sparkle', 'Neuheiten zuerst', 'Wunschprodukt der Woche mitbestimmen']].map(([i, b, s]) => `<div class="ben"><i>${ICON[i]}</i><span><b>${b}</b><small>${s}</small></span></div>`).join('');
  const past = S.orders.filter((o) => o.cust === S.me && o.status === 'done').slice(0, 3);
  $('#again').hidden = !past.length;
  $('#againList').innerHTML = past.map((o) => `<div class="again-it"><span class="th">${o.lines.slice(0, 4).map((l) => { const p = prod(l.id) || base(l.id); return p ? '<span>' + ART.product(p, { plain: true }) + '</span>' : ''; }).join('')}</span><span class="tx"><b>${esc(o.code)} · ${eur(o.totals.total)}</b><small>${o.lines.map((l) => l.qty + '× ' + l.name).join(', ')}</small></span><button class="btn btn-sm btn-y" type="button" data-reorder="${o.id}">Nochmal</button></div>`).join('');
  renderVote();
}
/* Stempel-Animation, sobald der Club sichtbar ist. Der Stempel, der die Karte füllt,
   erscheint ausschließlich in der Golden-Stamp-Celebration. */
let swLock = 0;
function stampWhenVisible() {
  if (Pager.cur() !== 3 || Pager.busy() || anyOpen() || document.visibilityState !== 'visible') return;
  if (Date.now() < swLock || Reward.running() || Reward.isOpen()) return;
  const due = celebrationDue(); if (!S.pending && !due) return;
  const m = me(), req = S.settings.stampsReq, n = Math.min(S.pending || 0, m.stamps); S.pending = 0; save();
  const top = due ? Math.min(m.stamps, req - 1) : m.stamps, from = Math.max(0, top - Math.max(0, n - (due ? 1 : 0)));
  $('#mcFront').innerHTML = cardFront(Object.assign({}, m, { stamps: top }));
  const slots = $$('#mcFront .st'); let k = 0;
  for (let i = from; i < top; i++, k++) { const s = slots[i]; if (!s) continue; s.classList.remove('on'); setTimeout(() => { s.classList.add('on', 'press'); sparks(s, 6); }, 260 + k * 380); }
  const tEnd = 300 + k * 380; swLock = Date.now() + tEnd + 400;
  if (due) { setTimeout(() => { if (Pager.cur() === 3 && !anyOpen()) Reward.play(); }, tEnd + 140); return; }
  if (k) setTimeout(() => { announce('Neuer Stempel! ' + m.stamps + ' von ' + req + '.'); toast('Stempel erhalten · ' + m.stamps + ' von ' + req, 'star'); }, tEnd);
}
function tiltCard() {
  const c = $('#mcard');
  const move = (e) => { if (RM() || e.pointerType !== 'mouse') return; const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; c.classList.add('tilting'); c.style.setProperty('--ry', ((x - .5) * 16).toFixed(2) + 'deg'); c.style.setProperty('--rx', ((.5 - y) * 12).toFixed(2) + 'deg'); c.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--gy', (y * 100).toFixed(1) + '%'); };
  const reset = () => { c.classList.remove('tilting'); c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); };
  c.addEventListener('pointermove', move); c.addEventListener('pointerleave', reset);
  /* Touch: sanftes Kippen beim Halten, Tippen dreht die Karte */
  let t0 = null;
  c.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') return; t0 = { x: e.clientX, y: e.clientY }; });
  c.addEventListener('pointermove', (e) => { if (!t0 || e.pointerType === 'mouse' || RM()) return; const r = c.getBoundingClientRect(); c.classList.add('tilting'); c.style.setProperty('--ry', clamp((e.clientX - t0.x) / r.width * 30, -14, 14).toFixed(2) + 'deg'); c.style.setProperty('--rx', clamp((t0.y - e.clientY) / r.height * 24, -10, 10).toFixed(2) + 'deg'); c.style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); });
  const end = () => { t0 = null; reset(); };
  c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
  /* Wischt der Finger zur Nachbarseite, gibt die Karte die Geste ab */
  on('drag', end);
  /* H6: Name = sichtbarer Text der gezeigten Seite (Label in Name, WCAG 2.5.3); die verdeckte Seite ist aria-hidden */
  const flip = () => { const b = c.classList.toggle('flip'); $('#mcFront').toggleAttribute('aria-hidden', b); $('#mcBack').toggleAttribute('aria-hidden', !b); };
  c.addEventListener('click', flip);
  c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
}
function renderVote() {
  const v = S.votes[POLL.id], tot = POLL.options.reduce((a, o) => a + o.base + (v === o.id ? 1 : 0), 0);
  $('#vote').innerHTML = `<p style="font-weight:700;margin-bottom:8px">${esc(POLL.q)}</p><div style="display:grid;gap:6px">${POLL.options.map((o) => { const n = o.base + (v === o.id ? 1 : 0), pc = n / tot * 100; return `<button type="button" data-vote="${o.id}" aria-pressed="${v === o.id}" style="display:grid;grid-template-columns:34px 1fr auto;gap:10px;align-items:center;padding:8px 10px;border-radius:14px;background:rgba(255,248,236,${v === o.id ? '.2' : '.07'});text-align:left;position:relative;overflow:hidden;min-height:52px"><span style="width:30px;height:40px">${ART.product(o.art, { plain: true })}</span><span style="min-width:0"><b style="display:block;font-size:.88rem">${esc(o.name)}</b><small style="opacity:.7;font-size:.74rem">${esc(o.sub)}</small></span><b style="font-variant-numeric:tabular-nums">${v ? Math.round(pc) + ' %' : ''}</b>${v ? `<i style="position:absolute;left:0;bottom:0;height:3px;width:${pc.toFixed(1)}%;background:var(--yellow)"></i>` : ''}</button>`; }).join('')}</div>`;
  $('#voteTotal').textContent = v ? tot + ' Stimmen · Demo-Startwerte' : 'Tippe auf deinen Favoriten · Demo-Abstimmung';
}

/* ---------- 05 · MEIN BEREICH ---------- */
function myOrders() { return S.orders.filter((o) => o.cust === S.me); }
function activeTicket() { return myOrders().find((o) => OPEN.includes(o.status)) || null; }
/* „Ich bin da“: nur eigene offene Bestellungen, ab 2 Std. vor der Abholzeit. Demo: Hinweis erscheint nur im Händlerbereich dieses Geräts. */
function hereBtn(o) {
  if (!o || o.cust !== S.me || !OPEN.includes(o.status)) return '';
  if (o.here) return `<span class="tk-here">${ICON.check}Laden weiß Bescheid</span>`;
  return pickupAt(o) - Date.now() <= 120 * MIN ? `<button class="btn btn-sm btn-y" type="button" data-here="${o.id}">${ICON.pin}Ich bin da</button>` : '';
}
function tkHTML(o, mini) {
  const ti = trackIdx(o.status);
  return `<div class="tk"><div class="tk-top"><small>Abholcode${o.status === 'cancelled' ? ' · storniert' : ''}</small><span class="tk-code">${esc(o.code)}</span><span class="tk-st status-pill s-${o.status}">${STATUS[o.status]}</span></div>
    <div class="tk-mid"><div><small>Abholung</small><b>${esc(o.pickup.label)}</b>${OPEN.includes(o.status) && pickupAt(o) ? `<em class="tk-cd"><time data-cd="${pickupAt(o)}">${inMin(pickupAt(o))}</time></em>` : ''}</div><div><small>Produkte</small><b>${o.totals.items + (o.reward ? 1 : 0)}</b></div><div><small>Betrag</small><b>${eur(o.totals.total)}</b></div></div>
    ${(() => { if (!OPEN.includes(o.status)) return ''; msgInit(o); const m = msgPlanned(o)[0]; return m && S.ui.notify ? `<p class="tk-ntf">${ICON.bell}<span>${MSG[m.k].l} ${dayWord(m.due)} um ${hhmm(m.due)} · <time data-cd="${m.due}">${inMin(m.due)}</time></span></p>` : o.status !== 'ready' && S.ui.notify ? `<p class="tk-ntf">${ICON.bell}<span>Wir sagen Bescheid, sobald deine Tüte bereit ist.</span></p>` : ''; })()}
    ${o.status === 'cancelled' ? '' : `<ol class="tk-track" aria-label="Status">${TRACK.map((l, i) => `<li class="${i < ti || o.status === 'done' ? 'done' : i === ti ? 'cur' : ''}"${i === ti ? ' aria-current="step"' : ''}>${l}</li>`).join('')}</ol>`}
    ${mini ? '' : `<div class="tk-act"><button class="btn btn-sm btn-y" type="button" data-ticket="${o.id}">${ICON.qr}Code zeigen</button>${hereBtn(o)}${OPEN.includes(o.status) && o.cust === S.me && !o.here ? `<button class="btn btn-sm btn-g" type="button" data-cscan>${ICON.camera}An der Theke scannen</button>` : ''}<button class="btn btn-sm btn-g" type="button" data-open-loc>${ICON.pin || ICON.route}Standort</button>${['new', 'accepted', 'preparing'].includes(o.status) ? `<button class="btn btn-sm btn-g" type="button" data-ocancel="${o.id}">Stornieren</button>` : ''}</div>`}</div>`;
}
/* ---------- Profilbild · Foto (lokal verkleinert) oder Sticker ---------- */
const AVP = [['😎', '#FF5C7A', '#D91E3A'], ['🍬', '#FFE27A', '#F2A93B'], ['🥤', '#9BE88A', '#1FB264'], ['🍉', '#FF8BB0', '#6236E8'], ['🔥', '#FFB067', '#D91E3A'], ['👾', '#A78BFA', '#3B1D8F'], ['🌈', '#7DD3FC', '#6236E8'], ['⭐', '#FFE27A', '#6236E8']];
const AV_OK = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
function avData() { const u = user(); return (u ? u.avatar : S.ui.avatar) || null; }
function avHTML(cls = '') {
  const a = avData(), n = esc((meName()[0] || 'D').toUpperCase());
  if (a && a.t === 'img' && AV_OK.test(a.src || '')) return `<span class="av ${cls}"><img src="${a.src}" alt=""></span>`;
  if (a && a.t === 'p') { const p = AVP[a.i] || AVP[0]; return `<span class="av ${cls}" style="background:linear-gradient(135deg,${p[1]},${p[2]})"><span class="av-e">${p[0]}</span></span>`; }
  return `<span class="av av-n ${cls}">${n}</span>`;
}
function setAv(a) { const u = user(); if (u) u.avatar = a; else S.ui.avatar = a; commit('user'); renderHdrAv(); renderAvSheet(); }
function renderHdrAv() {
  const b = $('#hdrAv'); if (!b) return; const u = user();
  b.innerHTML = u ? avHTML('av-sm') : ICON.user; b.classList.toggle('in', !!u);
  b.setAttribute('aria-label', u ? 'Mein Bereich – ' + meName() : 'Anmelden');
}
function renderAvSheet() {
  const box = $('#avBody'); if (!box) return; const a = avData();
  box.innerHTML = `<div class="avs-top">${avHTML('av-xl')}<div><b>${esc(meName())}</b><small>Tippe auf ein Motiv oder lade ein Foto hoch.</small></div></div>
    <label class="btn btn-p btn-wide avs-up">${ICON.camera}Foto aufnehmen oder wählen<input type="file" id="avFile" accept="image/*" hidden></label>
    <div class="avs-grid" role="radiogroup" aria-label="Sticker">${AVP.map((p, i) => `<button type="button" class="avs-p" role="radio" aria-checked="${!!(a && a.t === 'p' && a.i === i)}" data-avp="${i}" style="background:linear-gradient(135deg,${p[1]},${p[2]})" aria-label="Sticker ${i + 1}"><span>${p[0]}</span></button>`).join('')}</div>
    <button class="btn btn-wide" type="button" data-avp="-1" aria-pressed="${!a}">Initiale „${esc((meName()[0] || 'D').toUpperCase())}“ verwenden</button>
    <p class="avs-note">${ICON.lock}Dein Bild bleibt nur in diesem Browser. Es wird nirgends hochgeladen.</p>`;
}
function avFromFile(f) {
  if (!f || !/^image\//.test(f.type)) { toast('Wähl ein Foto (JPG, PNG oder WebP).', 'info'); return; }
  if (f.size > 15e6) { toast('Das Foto ist zu groß. Wähl eins unter 15 MB.', 'info'); return; }
  const r = new FileReader();
  r.onload = () => { const img = new Image(); img.onload = () => {
    const S2 = 320, c = document.createElement('canvas'); c.width = c.height = S2; const x = c.getContext('2d'), m = Math.min(img.width, img.height);
    x.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, S2, S2);
    setAv({ t: 'img', src: c.toDataURL('image/jpeg', .84) }); toast('Profilbild gespeichert', 'check');
  }; img.onerror = () => toast('Dieses Bild lässt sich nicht öffnen. Nimm ein JPG-, PNG- oder WebP-Foto.', 'info'); img.src = r.result; };
  r.readAsDataURL(f);
}
/* Smart-Picks · persönliche Empfehlungen, lokal aus Favoriten und Bestellungen berechnet */
function smartPicks(n = 3) {
  const mine = myOrders(), bought = new Map(); mine.forEach((o) => o.lines.forEach((l) => bought.set(l.id, (bought.get(l.id) || 0) + l.qty)));
  const liked = new Set([...S.favs, ...bought.keys()]), tags = {}, cats = {};
  liked.forEach((id) => { const p = prod(id) || base(id); if (!p) return; (p.tags || []).forEach((t) => (tags[t] = (tags[t] || 0) + 1)); cats[p.category] = (cats[p.category] || 0) + 1; });
  const TL = { sour: 'sauer', spicy: 'scharf', sweet: 'süß', fruity: 'fruchtig', salty: 'salzig', crunchy: 'knusprig' };
  return promoLive().filter((p) => !liked.has(p.id) && avail(p.id) > 0).map((p) => {
    const hit = (p.tags || []).filter((t) => tags[t]), sc = hit.reduce((a, t) => a + tags[t], 0) * 2 + (cats[p.category] || 0) + (p.isNew ? 1.5 : 0) + (p.isFeatured ? 1 : 0);
    const why = hit.length ? 'Weil du ' + (TL[hit[0]] || hit[0]) + ' magst' : cats[p.category] ? 'Passt zu deinen ' + CATL[p.category] : p.isNew ? 'Neu im Regal' : 'Beliebt im Laden';
    return { p, sc, why };
  }).sort((a, b) => b.sc - a.sc).slice(0, n);
}
const TIERS = [[0, 'Starter', '#F2A93B'], [3, 'Stammgast', '#6236E8'], [8, 'Legende', '#D91E3A']];
function renderMe() {
  const m = me(), u = user(), mine = myOrders(), act = activeTicket(), done = mine.filter((o) => o.status === 'done');
  const saved = done.reduce((a, o) => a + o.totals.discount, 0), favs = S.favs.map(prod).filter(Boolean), set = S.settings;
  const ti = TIERS.reduce((a, t, i) => (done.length >= t[0] ? i : a), 0), tier = TIERS[ti], nxt = TIERS[ti + 1];
  const tp = nxt ? (done.length - tier[0]) / (nxt[0] - tier[0]) : 1, C = 2 * Math.PI * 46, sp = Math.min(1, m.stamps / set.stampsReq);
  const last = done[0] || mine.find((o) => o.status === 'cancelled'), picks = smartPicks(3);
  const h = new Date().getHours(), hi = h < 11 ? 'Guten Morgen' : h < 18 ? 'Hallo' : 'Guten Abend';
  $('#meBody').innerHTML = `
    <div class="pg-head me-head"><span class="eb pg-k">Mein Bereich · Profil</span></div>
    <section class="me-hero" aria-label="Profil">
      <button class="me-avb" type="button" data-av-edit aria-label="Profilbild ändern">
        <svg class="me-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="5"/><circle cx="50" cy="50" r="46" fill="none" stroke="#FFDC45" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(C * sp).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)"/></svg>
        ${avHTML('av-lg')}<span class="me-cam">${ICON.camera}</span></button>
      <div class="me-hi"><small>${hi},</small><h1>${esc(meName())}!</h1>
        <p><span class="tier" style="--tc:${tier[2]}">${ICON.star}${tier[1]}</span><span class="me-no">Nr. ${esc(m.no)}</span>${u ? '' : '<span class="me-no">· Demo-Profil</span>'}</p>
        <div class="me-lvl"><i style="width:${(tp * 100).toFixed(0)}%"></i></div><small class="me-lvt">${nxt ? `Noch ${nxt[0] - done.length} Abholung${nxt[0] - done.length > 1 ? 'en' : ''} bis „${nxt[1]}“` : 'Höchste Stufe erreicht'}</small></div>
      <div class="me-stats"><div><b>${m.stamps}<em>/${set.stampsReq}</em></b><small>Stempel</small></div><div><b>${done.length}</b><small>Abholungen</small></div><div><b>${eur(saved)}</b><small>gespart</small></div></div>
    </section>
    <div class="me-qa" role="group" aria-label="Schnellaktionen">
      ${act ? `<button type="button" class="qa" data-ticket="${act.id}"><i>${ICON.qr}</i>Code zeigen</button>` : `<button type="button" class="qa" data-go="shop"><i>${ICON.bag}</i>Tüte packen</button>`}
      ${act ? `<button type="button" class="qa" data-cscan><i>${ICON.camera}</i>Scannen</button>` : last ? `<button type="button" class="qa" data-reorder="${last.id}"><i>${ICON.refresh}</i>Nochmal</button>` : `<button type="button" class="qa" data-go="mix"><i>${ICON.sparkle}</i>Mix Studio</button>`}
      <button type="button" class="qa" id="meFavs"><i>${ICON.heart}</i>Favoriten${favs.length ? `<em>${favs.length}</em>` : ''}</button>
      <button type="button" class="qa" data-go="punkte"><i>${ICON.star}</i>Kronkorken</button>
    </div>
    <div class="me-grid">
      <div style="display:grid;gap:14px;align-content:start">
        <section class="card" aria-labelledby="hTk"><h2 id="hTk">Aktive Abholung ${act ? '<span class="status-pill s-' + act.status + '">' + STATUS[act.status] + '</span>' : ''}</h2>${act ? tkHTML(act) : `<div class="emp">Gerade keine offene Abholung.<button class="btn btn-sm btn-p" type="button" data-go="shop">Tüte packen</button></div>`}</section>
        <section class="card spk" aria-labelledby="hSp"><h2 id="hSp"><span class="sp-k">${ICON.sparkle}Smart-Picks für dich</span><small>lokal berechnet</small></h2>
          ${picks.length ? `<div class="sp-list">${picks.map(({ p, why }) => `<div class="sp-i"><button type="button" class="sp-art" data-open="${p.id}" style="background:${p.color}"><span class="sr">${esc(p.name)} ansehen</span>${artDeco(p, { plain: true })}</button><span><small>${esc(why)}</small><b>${esc(p.name)}</b><em>${eur(p.priceInCents)}</em></span><button class="sp-add" type="button" data-add="${p.id}" aria-label="${esc(p.name)} in die Tüte">${ICON.plus}</button></div>`).join('')}</div>` : '<div class="emp">Markiere Favoriten im Shop, dann lernen die Smart-Picks deinen Geschmack.</div>'}
          <p class="sp-note">Aus deinen Favoriten und Bestellungen in diesem Browser berechnet. Keine Daten verlassen dein Gerät.</p></section>
        <section class="card" aria-labelledby="hOrd"><h2 id="hOrd">Bestellungen <span>${mine.length}</span></h2>${mine.length ? mine.slice(0, 6).map((o) => `<div class="ord"><div class="ord-h"><b>${esc(o.code)}</b><span class="status-pill s-${o.status}">${STATUS[o.status]}</span></div><div class="ord-h"><span class="ord-th">${o.lines.slice(0, 5).map((l) => { const p = prod(l.id) || base(l.id); return p ? `<span>${ART.product(p, { plain: true })}</span>` : ''; }).join('')}</span><b>${eur(o.totals.total)}</b></div><small>${esc(o.pickup.label)} · ${o.totals.items} Artikel${o.stamp ? ' · Stempel erhalten' : ''}</small><div class="ord-act"><button class="btn btn-sm" type="button" data-ticket="${o.id}">${ICON.eye}Ansehen</button>${o.status === 'done' || o.status === 'cancelled' ? `<button class="btn btn-sm" type="button" data-reorder="${o.id}">${ICON.refresh}Erneut bestellen</button>` : ''}</div></div>`).join('') : '<div class="emp">Noch keine Bestellungen.</div>'}</section>
      </div>
      <div style="display:grid;gap:14px;align-content:start">
        <section class="card" aria-labelledby="hBen"><h2 id="hBen">Deine Vorteile</h2>
          <div class="mlist"><button class="mrow2" type="button" data-go="club"><i>${ICON.card}</i><span><b>Stempelkarte</b><small>${m.stamps >= set.stampsReq ? 'Prämie bereit – jetzt auswählen' : 'Noch ' + (set.stampsReq - m.stamps) + ' bis zum Gratis-Snack'}</small></span>${ICON.chevR}</button>
          <button class="mrow2" type="button" data-av-edit><i>${ICON.camera}</i><span><b>Profilbild</b><small>Foto oder Sticker wählen</small></span>${ICON.chevR}</button>
          <button class="mrow2" type="button" data-go="mix"><i>${ICON.save}</i><span><b>Gespeicherte Mixe</b><small>${S.mixes.length ? S.mixes.map((x) => esc(x.name)).slice(0, 2).join(', ') : 'Im Mix Studio speichern'}</small></span>${ICON.chevR}</button>
          <button class="mrow2" type="button" data-open-loc><i>${ICON.pin}</i><span><b>Standort &amp; Infos</b><small>${esc(set.address)}</small></span>${ICON.chevR}</button></div></section>
        <section class="card" aria-labelledby="hSet"><h2 id="hSet">Einstellungen</h2><div class="mlist">
          ${PWA.row()}
          ${XMAS.row()}
          <div class="mrow2"><i>${ICON.sparkle}</i><span><b>Weniger Bewegung</b><small>Animationen reduzieren</small></span><button class="tgl" type="button" role="switch" data-uset="rm" aria-checked="${!!S.ui.rm}" aria-label="Weniger Bewegung"></button></div>
          <div class="mrow2"><i>${ICON.star}</i><span><b>Haptisches Feedback</b><small>Kurzes Vibrieren bei Stempel, Seitenwechsel und „In die Tüte“ – nur wenn dein Gerät es kann</small></span><button class="tgl" type="button" role="switch" data-uset="haptic" aria-checked="${!!S.ui.haptic}" aria-label="Haptisches Feedback"></button></div>
          <div class="mrow2"><i>${ICON.bell}</i><span><b>Abhol-Hinweise</b><small>Toast, wenn deine Tüte bereit ist</small></span><button class="tgl" type="button" role="switch" data-uset="notify" aria-checked="${!!S.ui.notify}" aria-label="Abhol-Hinweise"></button></div>
          ${u ? `<button class="mrow2" type="button" id="meLogout"><i>${ICON.logout}</i><span><b>Abmelden</b><small>${esc(u.email)}</small></span>${ICON.chevR}</button>` : `<button class="mrow2" type="button" id="meLogin"><i>${ICON.user}</i><span><b>Mit Konto anmelden</b><small>Demo-Kunde, Demo-Admin oder eigenes Konto</small></span>${ICON.chevR}</button>`}
        </div></section>
        <section class="card me-adm" aria-labelledby="hAdm"><h2 id="hAdm">Für Händler</h2><div class="mlist">
          <button class="mrow2" type="button" data-biz-open><i>${ICON.store}</i><span><b>Händlerbereich öffnen</b><small>Bestellungen, Lager, Kundenclub · auch über /#admin</small></span>${ICON.chevR}</button>
          <button class="mrow2" type="button" data-pres><i>${ICON.play}</i><span><b>Live-Demo starten</b><small>6 Szenarien automatisch vorgeführt</small></span>${ICON.chevR}</button>
          <button class="mrow2" type="button" data-reset><i>${ICON.refresh}</i><span><b>Demo zurücksetzen</b><small>Alle Beispieldaten neu anlegen</small></span>${ICON.chevR}</button></div></section>
      </div>
    </div>
    <p class="demo-tag me-foot">${ICON.info}Demo-Prototyp · keine echte Anmeldung, kein Server · Daten nur in diesem Browser</p>`;
}
