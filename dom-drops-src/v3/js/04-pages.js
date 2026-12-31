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
    el.innerHTML = '<div>' + ART.product(p, { plain: true, draw: !p.img }) + '</div>'; /* §106 aus der Tüte ragen gezeichnete Packungen, keine rechteckigen Fotos */
    (i < 3 ? $('#sceneFront') : $('#sceneBack')).appendChild(el);
  });
  $$('[data-sp]').forEach((s) => (s.innerHTML = ART.SP));
  renderSticker(); renderHeroLive(); renderTick();
  $('#swipeHint').classList.toggle('compact', !!S.ui.hintSeen);
}
/* Süßigkeiten-Laufband unter dem Hero: Neues und Beliebtes zieht vorbei (2× für die Endlos-Schleife), Tippen öffnet das Produkt */
const TICK_FLAG = { Japan: '🇯🇵', USA: '🇺🇸', Korea: '🇰🇷', 'Südkorea': '🇰🇷', China: '🇨🇳', Taiwan: '🇹🇼', Thailand: '🇹🇭', Mexiko: '🇲🇽', UK: '🇬🇧', Deutschland: '🇩🇪', Italien: '🇮🇹', Kanada: '🇨🇦' };
const TICK_CAT = { drinks: '🥤', candy: '🍬', snacks: '🍿' };
function renderTick() {
  const el = $('#homeTick'); if (!el) return;
  const live = promoLive().filter((p) => !p.adult && p.category !== 'vape');
  const L = live.filter((p) => p.isNew).concat(live.filter((p) => !p.isNew && p.isFeatured), live.filter((p) => !p.isNew && !p.isFeatured)).slice(0, 10);
  if (L.length < 3) { el.hidden = true; el.innerHTML = ''; return; }
  const item = (p, dup) => `<button type="button" class="ht-i" data-open="${p.id}"${dup ? ' tabindex="-1" aria-hidden="true"' : ''}><span class="ht-e" aria-hidden="true">${TICK_FLAG[p.country] || TICK_CAT[p.category] || '✨'}</span>${p.isNew ? '<em>Neu</em>' : ''}${esc(p.name)}</button><i class="ht-s" aria-hidden="true">✦</i>`;
  const row = (dup) => `<div class="ht-g"${dup ? ' aria-hidden="true"' : ''}>${L.map((p) => item(p, dup)).join('')}</div>`;
  el.hidden = false;
  el.style.setProperty('--n', L.length);
  el.innerHTML = `<div class="ht-in" role="group" aria-label="Neu und beliebt im Laden">${row(false)}${row(true)}</div>`;
}
/* H2 · Statuszeile und Begrüßung: nur echte Werte (Einstellungen, Uhr, Stempel) – jede Minute und bei Änderungen neu */
let heroSig = '';
function renderHeroLive() {
  const el = $('#homeStat'); if (!el) return;
  const s = shopStatus(), u = user(), m = me(), req = S.settings.stampsReq, left = Math.max(0, req - m.stamps);
  const ov = openVoucher(), sub = u ? 'Hey ' + first(u.name) + ' – ' + (ov ? 'dein ' + vName(ov) + ' wartet auf dich.' : `noch ${left} bis zum ${rwG()}.`) : MKT() ? 'Drinks & Snacks aus aller Welt – bei uns gibt’s immer 2 €. Und freitags Challenges um bis zu 25 €.' : 'Drinks & Snacks aus aller Welt – bei uns gibt’s immer 2 €.';
  const tod = heroTod(), stp = stampPill();
  const sig = [s.st, s.txt, sub, tod, stp].join('|'); if (sig === heroSig) return; heroSig = sig;
  $('#scene').dataset.tod = tod; const sb = $('#homeStp'); sb.innerHTML = stp; sb.hidden = !stp; mainLight();
  el.dataset.st = s.st; $('#homeStatT').textContent = s.txt; $('#homeStatP').textContent = COINS() ? 'Stempel & Coins an der Theke' : 'Stempel an der Theke';
  const p = $('#homeSub'); p.textContent = sub; p.classList.toggle('hi', !!u);
}
/* W2 · Tageszeit-Stimmung aus der echten Ladenuhr (Berlin) und den Öffnungszeiten: tags hell, ab 17 Uhr warm, nach Ladenschluss und am Ruhetag kühl */
function heroTod(d = new Date(), set = S.settings) {
  const b = berlin(d), [y, mo, da] = b.date.split('-').map(Number), sun = new Date(Date.UTC(y, mo - 1, da, 12)).getUTCDay() === 0;
  return sun || b.min >= set.close || b.min < 360 ? 'night' : b.min >= 1020 ? 'eve' : 'day';
}
/* W2 · Stempel für alle sichtbar (H7: Gäste mussten 926–1141 px scrollen): Mini-Ring „4/6“, Tipp öffnet den Club.
   0 Stempel → Hinweis aus den Einstellungen; Prämie offen → „Gutschein bereit“. */
function stampPill() {
  const m = me(), req = S.settings.stampsReq, n = Math.min(m.stamps, req), C2 = 2 * Math.PI * 11;
  const ov = openVoucher(); if (ov) return `${ICON.gift}<span>${vName(ov)} bereit</span>`;
  if (!n) return `<i class="hs-ring" aria-hidden="true"><svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="11"/></svg></i><span>1 Stempel pro Tag ab ${eur(S.settings.stampMin)}</span>`;
  return `<i class="hs-ring" aria-hidden="true"><svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="11"/><circle class="on" cx="14" cy="14" r="11" stroke-dasharray="${(C2 * n / req).toFixed(1)} ${C2.toFixed(1)}"/></svg></i><span><b>${n}/${req}</b> Stempel</span>`;
}
function renderSticker() { $('#sceneSticker').innerHTML = stickerSVG(); }
/* Parallax: Finger/Maus (und Neigung, wo erlaubt) bewegt die Ebenen unterschiedlich stark → Tiefe.
   Aus bei „Weniger Bewegung“ und auf schwachen Geräten (FX-Stufe ≠ high); Szene pausiert außerhalb des Sichtbereichs. */
function sceneParallax() {
  const sc = $('#scene'), pg = $('#pg-entdecken'), home = $('.home', pg); let tx = 0, ty = 0, cx = 0, cy = 0, run = false, vis = true, ease = .08;
  const live = () => vis && !RM() && FX.tier() === 'high';
  const loop = () => { cx += (tx - cx) * ease; cy += (ty - cy) * ease; sc.style.setProperty('--px', cx.toFixed(3)); sc.style.setProperty('--py', cy.toFixed(3)); if (Math.abs(tx - cx) + Math.abs(ty - cy) > .002) requestAnimationFrame(loop); else run = false; };
  const set = (x, y) => { if (!live()) { x = 0; y = 0; if (!cx && !cy) return; } tx = x; ty = y; if (!run) { run = true; requestAnimationFrame(loop); } };
  pg.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return; const r = sc.getBoundingClientRect(); set(clamp((e.clientX - r.left - r.width / 2) / r.width, -.8, .8), clamp((e.clientY - r.top - r.height / 2) / r.height, -.8, .8)); }, { passive: true });
  pg.addEventListener('pointerleave', () => set(0, 0));
  /* Finger: Ebenen folgen beim Berühren der Szene, federn beim Loslassen zurück */
  sc.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') return; const r = sc.getBoundingClientRect(); set(clamp((e.clientX - r.left - r.width / 2) / r.width, -.8, .8), clamp((e.clientY - r.top - r.height / 2) / r.height, -.8, .8)); }, { passive: true });
  /* PERF: pointercancel = der Browser scrollt jetzt. Die Ebenen federn dann in ~10 statt ~90 Bildern zurück –
     sonst rechnet der Hauptthread während des ganzen Scrollens Stile und Ebenen der Szene neu */
  sc.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') ease = .08; }, { passive: true });
  ['pointerup', 'pointercancel'].forEach((t) => sc.addEventListener(t, (e) => { if (e.pointerType !== 'mouse') { ease = t === 'pointercancel' ? .4 : .08; set(0, 0); } }, { passive: true }));
  /* Neigung: Android liefert sie ohne Rückfrage; iOS fragt einmal, wenn man die Szene antippt */
  let tilt = false;
  /* PERF: Sensorrauschen (< 1°) ignorieren, sonst läuft die Schleife auf Android ohne Pause */
  const onTilt = (e) => { if (e.gamma == null || Pager.cur() !== 0 || !vis) return; const x = clamp(e.gamma / 30, -.8, .8), y = clamp((e.beta - 40) / 30, -.8, .8); if (Math.abs(x - tx) < .03 && Math.abs(y - ty) < .03) return; ease = .08; set(x, y); };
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
  const sm = q.match(/\b(auf lager|verfugbar|lieferbar|vorratig)\b/); if (sm) q = q.replace(sm[0], ' '); /* ML2: kein Bestand mehr in der Kunden-App */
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
    if (o.tags.length && !o.tags.every((t) => (p.tags || []).includes(t))) continue; if (o.neu && !p.isNew) continue;
    const x = sIdx(p); let sc = 0, ok = true;
    for (const t of o.toks) { const v = tokScore(t, x); if (!v) { ok = false; break; } sc += v; }
    if (!ok) continue;
    const ph = o.toks.join(' '); if (ph && x.nm.startsWith(ph)) sc += 25;
    sc += (p.isFeatured ? 2 : 0) + (p.isNew ? 1 : 0);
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
/* Kategorie-Sticker (32 × 32): Tinte-Kontur, Glanzlicht, Bodenschatten – ohne Verläufe und ohne IDs, damit sie beliebig oft auf einer Seite stehen dürfen */
const CA_SH = (rx = 8.5) => `<ellipse cx="16" cy="29" rx="${rx}" ry="1.5" fill="#220E18" opacity=".16"/>`;
const CATART = {
  all: `${CA_SH()}<g stroke="#220E18" stroke-width="1.5" stroke-linejoin="round"><rect x="5" y="5" width="10" height="10" rx="3" fill="#FF8FA8"/><rect x="17" y="5" width="10" height="10" rx="3" fill="#7ED98F"/><rect x="5" y="17" width="10" height="10" rx="3" fill="#8FB0FF"/><rect x="17" y="17" width="10" height="10" rx="3" fill="#FFDC45"/></g><path d="M22 18.6l1.2 2.5 2.7.3-2 1.9.6 2.7-2.5-1.4-2.4 1.4.6-2.7-2-1.9 2.7-.3z" fill="#fff" stroke="#220E18" stroke-width="1" stroke-linejoin="round"/><path d="M7 7.6a2 2 0 0 1 1.8-1M19 7.6a2 2 0 0 1 1.8-1M7 19.6a2 2 0 0 1 1.8-1" stroke="#fff" stroke-width="1.3" stroke-linecap="round" fill="none" opacity=".85"/>`,
  candy: `${CA_SH(9)}<g stroke="#220E18" stroke-width="1.5" stroke-linejoin="round"><path d="M9.4 16 3.2 11.6l.6 4.4-.6 4.4z" fill="#FFB3C6"/><path d="M22.6 16l6.2-4.4-.6 4.4.6 4.4z" fill="#FFB3C6"/><circle cx="16" cy="16" r="7.4" fill="#FF3F6C"/></g><path d="M11.4 11.2c2.4 1.6 3.3 4.6 2.2 9.6M16.4 8.7c2.3 2.1 3 5.6 1.4 14.4M20.6 10.6c1.4 2 1.6 5 .4 9.2" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"/><circle cx="16" cy="16" r="7.4" fill="none" stroke="#220E18" stroke-width="1.5"/><path d="M11.3 12.4a5.6 5.6 0 0 1 3-2.8" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none"/>`,
  drinks: `${CA_SH(7)}<g transform="rotate(-8 16 16)"><g stroke="#220E18" stroke-width="1.5" stroke-linejoin="round"><path d="M10 7.2c0-1.2 1-2 2-2h8c1 0 2 .8 2 2v18.4c0 1.2-1 2-2 2h-8c-1 0-2-.8-2-2z" fill="#3FBF5A"/><rect x="10" y="12" width="12" height="7.6" fill="#FFF8EC"/><path d="M11.4 5.2c.6-1.4 1.6-2 2.6-2h4c1 0 2 .6 2.6 2z" fill="#C9C4CF"/></g><circle cx="16" cy="16.2" r="2.3" fill="#D91E3A"/><path d="M16 13.9c.4-1 1.2-1.5 2.2-1.4-.3.9-1.1 1.4-2.2 1.4z" fill="#3E9E3A"/><circle cx="15.2" cy="15.4" r=".6" fill="#fff" opacity=".8"/><path d="M12.4 7.6v3M12.4 21.6v3" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".75"/><circle cx="19.6" cy="9.4" r=".9" fill="#fff" opacity=".85"/><circle cx="20" cy="23.4" r=".7" fill="#fff" opacity=".85"/></g>`,
  snacks: `${CA_SH(9)}<g stroke="#220E18" stroke-width="1.5" stroke-linejoin="round"><path d="M7.4 8.4h17.2l-1.2 19.2H8.6z" fill="#FFB020"/><path d="M7.4 8.4l1.4-2.6 1.4 2.6 1.4-2.6 1.4 2.6 1.4-2.6 1.4 2.6 1.4-2.6 1.4 2.6 1.4-2.6 1.4 2.6 1.4-2.6 1.4 2.6" fill="#FFD96A"/><circle cx="16" cy="18.4" r="4.6" fill="#FFF8EC"/><path d="M20.6 3.8c2.8.4 4.6 2.4 4.6 5-2.6.6-5.4-1-6.2-3.6z" fill="#FFE07A"/></g><path d="M12.8 18.8c.6-1.8 2-2.6 3.4-2.2 1.2-.8 2.8-.2 3 1.4.4 1.6-.8 2.8-2.4 2.6-1.2.8-2.8.6-3.4-.4-.6 0-.8-.6-.6-1.4z" fill="#F2A93B" stroke="#220E18" stroke-width="1" stroke-linejoin="round"/><circle cx="15.4" cy="18.4" r=".5" fill="#C9761A"/><circle cx="17.4" cy="19" r=".5" fill="#C9761A"/><path d="M9.6 11.6l-.6 11.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".6"/><circle cx="21.6" cy="6" r=".6" fill="#F2A93B"/><circle cx="23" cy="7.6" r=".6" fill="#F2A93B"/>`,
  japan: `${CA_SH(7)}<path d="M6.2 4.6v23.6" stroke="#220E18" stroke-width="1.8" stroke-linecap="round"/><circle cx="6.2" cy="4.2" r="1.6" fill="#FFDC45" stroke="#220E18" stroke-width="1.2"/><path d="M6.8 6.4c4-1.8 7.6 1.4 11.4 0s5.6-1.6 8.4-.4v13c-2.8-1.2-4.6-1-8.4.4s-7.4-1.8-11.4 0z" fill="#fff" stroke="#220E18" stroke-width="1.5" stroke-linejoin="round"/><circle cx="16.6" cy="12.6" r="3.6" fill="#D91E3A"/><path d="M8.8 8.6c2.2-.6 4 .4 5.4.4" stroke="#E9E2EA" stroke-width="1.4" stroke-linecap="round" fill="none"/>`,
  sour: `${CA_SH(9)}<circle cx="16" cy="17" r="10.6" fill="#FFE14D" stroke="#220E18" stroke-width="1.5"/><circle cx="16" cy="17" r="8.4" fill="#FFF7C2"/><g fill="#FFD21F"><path d="M16 17 L23.18 17.58 A7.2 7.2 0 0 1 21.51 21.64Z"/><path d="M16 17 L20.67 22.48 A7.2 7.2 0 0 1 16.61 24.17Z"/><path d="M16 17 L15.42 24.18 A7.2 7.2 0 0 1 11.36 22.51Z"/><path d="M16 17 L10.52 21.67 A7.2 7.2 0 0 1 8.83 17.61Z"/><path d="M16 17 L8.82 16.42 A7.2 7.2 0 0 1 10.49 12.36Z"/><path d="M16 17 L11.33 11.52 A7.2 7.2 0 0 1 15.39 9.83Z"/><path d="M16 17 L16.58 9.82 A7.2 7.2 0 0 1 20.64 11.49Z"/><path d="M16 17 L21.48 12.33 A7.2 7.2 0 0 1 23.17 16.39Z"/></g><circle cx="16" cy="17" r="1.1" fill="#FFF7C2"/><path d="M8.6 12.4a9 9 0 0 1 4.4-3.8" stroke="#fff" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".9"/><path d="M25.4 1.8c1.4 2.1 2.2 3.5 2.2 4.7a2.2 2.2 0 0 1-4.4 0c0-1.2.8-2.6 2.2-4.7z" fill="#8FE36B" stroke="#220E18" stroke-width="1.2" stroke-linejoin="round"/>`,
  spicy: `${CA_SH(8)}<path d="M23.6 4.4c1.8 2 1.8 4.2.6 5.6 1.6-.2 2.4-1.2 2.6-2.4 1 1.8.6 4.4-1.6 5.6-2.4 1.2-5 0-5.4-2.4-.4-2.2 2-3 3.8-6.4z" fill="#FFB020" stroke="#220E18" stroke-width="1.2" stroke-linejoin="round"/><path d="M23.4 9.4c-.8.8-.8 2 0 2.6" stroke="#FFE07A" stroke-width="1.2" stroke-linecap="round" fill="none"/><path d="M8.2 11.4c3 .4 4.6 4 7.6 8.2 2.6 3.6 6 5.6 9.4 5.2-2.2 3-7.4 3.4-11.8.2C9 21.8 5.6 17 6 13.8c.2-1.6 1-2.4 2.2-2.4z" fill="#E8261C" stroke="#220E18" stroke-width="1.5" stroke-linejoin="round"/><path d="M8.2 11.4c-.4-2 .4-4 2.6-5 .6.8.6 1.6.2 2.2 1.4.2 2.2 1 2.4 2.2-1.8-.4-3.6-.2-5.2.6z" fill="#3E9E3A" stroke="#220E18" stroke-width="1.3" stroke-linejoin="round"/><path d="M8.6 14.4c1.2 2.4 2.8 5 5.2 7.2" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".7"/>`,
  usa: `${CA_SH(7)}<path d="M6.2 4.6v23.6" stroke="#220E18" stroke-width="1.8" stroke-linecap="round"/><circle cx="6.2" cy="4.2" r="1.6" fill="#FFDC45" stroke="#220E18" stroke-width="1.2"/><path d="M6.8 6.4c4-1.8 7.6 1.4 11.4 0s5.6-1.6 8.4-.4v13c-2.8-1.2-4.6-1-8.4.4s-7.4-1.8-11.4 0z" fill="#fff"/><path d="M6.8 9.1c4-1.8 7.6 1.4 11.4 0s5.6-1.6 8.4-.4M6.8 12.5c4-1.8 7.6 1.4 11.4 0s5.6-1.6 8.4-.4M6.8 15.9c4-1.8 7.6 1.4 11.4 0s5.6-1.6 8.4-.4" stroke="#D91E3A" stroke-width="1.7" fill="none"/><path d="M6.8 6.4c2.6-1.2 5.2-.6 8.6.5v6.5c-3.4-1-6-1.6-8.6-.4z" fill="#2F5BFF"/><g fill="#fff"><circle cx="9" cy="7.9" r=".7"/><circle cx="12.6" cy="8.2" r=".7"/><circle cx="10.8" cy="10.2" r=".7"/><circle cx="8.6" cy="11.6" r=".6"/><circle cx="13.4" cy="11.3" r=".6"/></g><path d="M6.8 6.4c4-1.8 7.6 1.4 11.4 0s5.6-1.6 8.4-.4v13c-2.8-1.2-4.6-1-8.4.4s-7.4-1.8-11.4 0z" fill="none" stroke="#220E18" stroke-width="1.5" stroke-linejoin="round"/>`,
  new: `${CA_SH(8)}<path d="M16.0 2.4L18.6 5.5L22.5 4.1L23.2 8.2L27.3 8.9L25.9 12.8L29.0 15.4L25.9 18.0L27.3 21.9L23.2 22.6L22.5 26.7L18.6 25.3L16.0 28.4L13.4 25.3L9.5 26.7L8.8 22.6L4.7 21.9L6.1 18.0L3.0 15.4L6.1 12.8L4.7 8.9L8.8 8.2L9.5 4.1L13.4 5.5Z" fill="#FFDC45" stroke="#220E18" stroke-width="1.4" stroke-linejoin="round"/><circle cx="16" cy="15.4" r="8" fill="#D91E3A"/><text x="16" y="18.2" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="8" fill="#fff" letter-spacing=".2">NEU</text><path d="M10.6 11.4a6.4 6.4 0 0 1 3.2-2.6" stroke="#fff" stroke-width="1.3" stroke-linecap="round" fill="none" opacity=".7"/>`
};
const CI = (inner, bg) => ({ svg: `<svg viewBox="0 0 32 32" aria-hidden="true">${inner}</svg>`, bg });
const CATS3 = [
  { id: 'all', label: 'Alle', test: () => true, ...CI(CATART.all, '#FFE9A8') },
  { id: 'candy', label: 'Candy', test: (p) => p.category === 'candy', ...CI(CATART.candy, '#FFD3DD') },
  { id: 'drinks', label: 'Drinks', test: (p) => p.category === 'drinks', ...CI(CATART.drinks, '#D6F5DD') },
  { id: 'snacks', label: 'Snacks', test: (p) => p.category === 'snacks', ...CI(CATART.snacks, '#FFEFC2') },
  { id: 'japan', label: 'Japan', test: (p) => p.country === 'Japan', ...CI(CATART.japan, '#FFE4E8') },
  { id: 'usa', label: 'USA', test: (p) => p.country === 'USA', ...CI(CATART.usa, '#E2E9FF') },
  { id: 'sour', label: 'Sauer', test: (p) => (p.tags || []).includes('sour'), ...CI(CATART.sour, '#FFF5B8') },
  { id: 'spicy', label: 'Scharf', test: (p) => (p.tags || []).includes('spicy'), ...CI(CATART.spicy, '#FFDCCF') },
  { id: 'vape', label: 'Vape 18+', adult: true, test: (p) => p.adult, ...CI('<rect x="11" y="4" width="10" height="24" rx="3" fill="#3F3833" stroke="#220E18" stroke-width="1.4"/><rect x="13" y="7" width="6" height="5" rx="1" fill="#D9CEC3"/><text x="16" y="24" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="5.6" fill="#fff">18+</text>', '#E7E2DD') },
  { id: 'new', label: 'Neu', test: (p) => p.isNew, ...CI(CATART.new, '#EADFFF') }
];
function filtered() {
  const c = CATS3.find((x) => x.id === F.cat) || CATS3[0];
  const ad = !!c.adult;
  let L = (F.q ? searchList(F.q, ad) : ad ? adultLive() : shopLive()).filter((p) => c.test(p) && (!F.max || p.priceInCents <= F.max) && (!F.country || p.country === F.country));
  const s = { feat: (a, b) => (hasPh(b) - hasPh(a)) || (b.isFeatured - a.isFeatured) || (b.isNew - a.isNew), new: (a, b) => (b.isNew - a.isNew), asc: (a, b) => a.priceInCents - b.priceInCents, desc: (a, b) => b.priceInCents - a.priceInCents }[F.sort];
  return F.q && F.sort === 'feat' ? L : L.slice().sort(s);
}
function renderCats() {
  const el = $('#cats'), all = shopLive(), ad = adultLive();
  el.innerHTML = CATS3.map((c) => `<button class="cat" type="button" data-cat="${c.id}" aria-pressed="${F.cat === c.id}" style="--c:${c.bg}"><i>${c.svg}</i>${c.label}<small class="cat-n" aria-label="${(c.adult ? ad : all).filter(c.test).length} Produkte">${(c.adult ? ad : all).filter(c.test).length}</small></button>`).join('');
  /* Chips scrollen seitlich: Verlauf links/rechts zeigt, dass es weitergeht; aktiver Chip rückt in die Mitte */
  if (!el.dataset.sc) { el.dataset.sc = 1; el.addEventListener('scroll', () => catsEdge(el), { passive: true }); addEventListener('resize', () => catsEdge(el), { passive: true }); }
  const on = $('[aria-pressed="true"]', el);
  /* §85 · Messen erst im nächsten Bild: vorher erzwang offsetLeft/scrollWidth ein Layout der halb gebauten Seite (≈ 110 ms bei 4× CPU) */
  requestAnimationFrame(() => { if (on && on.dataset.cat !== 'all' && el.clientWidth) el.scrollLeft = Math.max(0, on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2); catsEdge(el); });
}
function catsEdge(el) {
  const m = el.scrollWidth - el.clientWidth;
  el.classList.toggle('more-l', el.scrollLeft > 4); el.classList.toggle('more-r', m > 4 && el.scrollLeft < m - 4);
}
/* §85 · Produktbilder (je ≈ 64 SVG-Elemente, zusammen ≈ 1.650 von 2.200 Elementen im Sortiment) erst nahe am Bild bauen.
   Die Bildfläche hat eine feste Größe (aspect-ratio), es springt also nichts; die ersten Karten kommen sofort mit. */
const ART_EAGER = () => (innerWidth >= 900 ? 15 : 8);
let artIO = null;
function pcArtFill(b) { const id = b.dataset.art; if (!id) return; delete b.dataset.art; const p = prod(id); if (p) b.insertAdjacentHTML('beforeend', artDeco(p)); }
function pcArtObserve(g) {
  const L = g.querySelectorAll('[data-art]'); if (!L.length) return;
  if (!('IntersectionObserver' in window)) { L.forEach(pcArtFill); return; }
  artIO = artIO || new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { artIO.unobserve(x.target); pcArtFill(x.target); } }), { rootMargin: '500px 0px' });
  L.forEach((b) => artIO.observe(b));
}
function card(p, i, eager) {
  const fav = S.favs.includes(p.id), nm = esc(p.name), lz = !eager && i >= ART_EAGER();
  return `<article class="pc${fav ? ' inbag' : ''}${hasPh(p) ? ' ph' : ''}" data-id="${p.id}" style="--bg:${p.color};--i:${Math.min(i, 14)}">
    <div class="pc-tags">${p.adult ? '<span class="tag tag-18">18+</span>' : ''}${p.promo ? `<span class="tag tag-sale">−${p.promo.pct} %</span>` : ''}${p.isNew ? '<span class="tag tag-new">Neu</span>' : ''}</div>
    <button class="pc-fav" type="button" data-fav="${p.id}" aria-pressed="${fav}" aria-label="${nm} liken">${ICON.heart}</button>
    <button class="pc-art" type="button" data-open="${p.id}"${lz ? ` data-art="${p.id}"` : ''}><span class="sr">Details zu ${nm}</span>${lz ? '' : artDeco(p)}</button>
    <div class="pc-body">
      <span class="pc-meta">${esc(p.country)} · ${esc(p.weight)}</span>
      <h3 class="pc-name"><button type="button" data-open="${p.id}">${nm}</button></h3>
      <div class="pc-buy">
        <span class="pc-price"><b>${eur(p.priceInCents)}${p.promo ? `<s>${eur(p.list)}</s>` : ''}</b><small>${p.depositInCents ? '+ ' + eur(p.depositInCents) + ' Pfand' : p.adult ? esc(p.nic || 'Zubehör') : esc(CATL[p.category] || '')}</small></span>
        ${p.adult ? '<span class="pc-kk pc-kk0">im Laden · 18+</span>' : COINS() ? `<span class="pc-kk" title="Coins beim Kauf im Laden">${capSVG()}+${Math.floor(p.priceInCents * KK_PER_EURO / 100)}</span>` : ''}
      </div>
    </div></article>`;
}
let gridSig = '', gridRest = null;
/* §102 · Beim Vorzeichnen im Hintergrund kommen erst die sichtbaren Karten, der Rest in kleinen Portionen im Leerlauf (vorher ein Block von ≈ 250 ms bei 4× CPU) */
function gridMore(all) {
  if (!gridRest) return; const g = $('#grid'), n = all ? gridRest.length : 6;
  g.insertAdjacentHTML('beforeend', gridRest.slice(0, n).map((x) => card(x.p, x.i)).join('')); gridRest = gridRest.length > n ? gridRest.slice(n) : null; pcArtObserve(g);
  if (gridRest) ric(() => gridMore());
}
function renderGrid(anim, soft) {
  const L = filtered(), g = $('#grid');
  $('#count').textContent = L.length + (L.length === 1 ? ' Produkt' : ' Produkte') + (F.q ? ' für „' + F.q + '“' : '');
  $('#shopQ').textContent = F.q || 'Suche: Melone, sauer, Japan …';
  $('#fDot').hidden = !(F.max || F.country);
  $('#favDot').hidden = !S.favs.length;
  const sig = L.map((p) => p.id + p.priceInCents + p.name + p.isNew + (p.promo ? p.promo.pct : '')).join();
  if (sig === gridSig && !anim) { syncCards(); return; }
  gridSig = sig; gridRest = null; const n0 = soft ? ART_EAGER() : L.length;
  g.classList.remove('anim');
  g.innerHTML = L.length ? L.slice(0, n0).map((p, i) => card(p, i)).join('') : `<div class="empty">${ART.bagFront({})}<h3>Nichts gefunden</h3><p class="muted">Andere Kategorie oder weniger Filter probieren.</p><button class="btn btn-k btn-sm" type="button" data-freset>Filter zurücksetzen</button></div>`;
  pcArtObserve(g);
  if (L.length > n0) { gridRest = L.slice(n0).map((p, k) => ({ p, i: n0 + k })); ric(() => gridMore()); }
  if (anim && !RM()) { void g.offsetWidth; g.classList.add('anim'); setTimeout(() => g.classList.remove('anim'), 1100); }
}
/* Favoriten-Status ohne Neuaufbau (behält Fokus und Scrollposition) */
function syncCards() {
  $$('#grid .pc').forEach((c) => {
    const id = c.dataset.id, p = prod(id); if (!p) return;
    const fav = S.favs.includes(id); c.classList.toggle('inbag', fav);
    const f = c.querySelector('.pc-fav'); if (f) f.setAttribute('aria-pressed', String(fav));
  });
}
function resetFilters() { Object.assign(F, { cat: 'all', q: '', max: 0, country: '', inStock: false, sort: 'feat' }); $('#fSort').value = 'feat'; renderCats(); renderGrid(true); }
function renderFilter() {
  const countries = Array.from(new Set(shopLive().map((p) => p.country))).sort((a, b) => a.localeCompare(b, 'de'));
  const mx = Math.ceil(Math.max(...shopLive().map((p) => p.priceInCents)) / 10) * 10, cur = F.max || mx;
  $('#filtBody').innerHTML = `<div class="fgrid">
    <div class="co-sec" style="margin:0"><h3>Herkunft</h3><div class="seg" data-noswipe><button type="button" data-fc="" aria-pressed="${!F.country}">Alle Länder</button>${countries.map((c) => `<button type="button" data-fc="${esc(c)}" aria-pressed="${F.country === c}">${esc(c)}</button>`).join('')}</div></div>
    <div class="co-sec" style="margin:0"><h3>Preis bis <output id="fMaxV">${eur(cur)}</output></h3><input class="frange" id="fMax" type="range" min="200" max="${mx}" step="10" value="${cur}" style="--v:${((cur - 200) / (mx - 200) * 100).toFixed(1)}%" aria-label="Höchstpreis"></div>
    <div class="co-sec" style="margin:0"><h3>Sortierung</h3><div class="seg">${[['feat', 'Empfohlen'], ['new', 'Neu zuerst'], ['asc', 'Preis ↑'], ['desc', 'Preis ↓']].map(([k, l]) => `<button type="button" data-fs="${k}" aria-pressed="${F.sort === k}">${l}</button>`).join('')}</div></div>
  </div>`;
  $('#fApply').textContent = filtered().length + ' Ergebnisse zeigen';
}

/* ---------- Produktdetail mit Shared-Element-Übergang ---------- */
/* Favorit = Like. Kein Mengenwähler, nichts wird bestellt – gekauft wird im Laden. */
function pdBuyHTML(p) {
  const on = S.favs.includes(p.id), n = S.favs.length;
  return `<button class="btn btn-p pd-merk${on ? ' on' : ''}" type="button" data-fav="${p.id}" aria-pressed="${on}">${ICON.heart}<span>${on ? 'In deinen Favoriten' : 'Zu Favoriten'}</span></button>
    <small class="pd-lk">${on ? (n > 1 ? 'Du hast ' + n + ' Favoriten' : 'Dein erster Favorit') + ' · <button type="button" class="link" data-favopen>ansehen</button>' : 'Tipp: Doppeltipp aufs Bild = Like'}</small>`;
}
function pdBuySync() { const d = $('#dlgProd'), box = $('#pdQty'); if (!d || !d.open || !box || !PD.id) return; const p = prod(PD.id); if (p) box.innerHTML = pdBuyHTML(p); }
let PD = { id: null };
function related(p) { return (p.adult ? adultLive() : shopLive()).filter((x) => x.id !== p.id).map((x) => [x, (x.category === p.category ? 2 : 0) + (x.tags || []).filter((t) => (p.tags || []).includes(t)).length + (x.country === p.country ? 1 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]); }
/* H6: Favorit sitzt neben (nicht in) der drehbaren Dose (role=slider) – keine verschachtelten Bedienelemente */
function pdHTML(p) {
  const isCan = p.illustration.type === 'can' && !hasPh(p); /* §105 Fotos drehen sich nicht */
  return `<div class="pd">
    <div class="pd-sw"><div class="pd-stage${isCan ? ' spin' : ''}${hasPh(p) ? ' ph' : ''}" style="--bg:${p.color}" ${isCan ? 'tabindex="0" role="slider" aria-label="Dose drehen" aria-valuemin="0" aria-valuemax="360" aria-valuenow="0"' : ''}>${ART.product(p, { sz: '(min-width: 760px) 480px, 100vw', load: 'eager' })}${p.photo && !p.img ? '<span class="pd-ex">Beispielbild</span>' : ''}${isCan ? '<span class="pd-hint">' + ICON.rotate + 'Zum Drehen wischen</span>' : ''}</div><button class="pd-fav" type="button" data-fav="${p.id}" aria-pressed="${S.favs.includes(p.id)}" aria-label="${esc(p.name)} liken">${ICON.heart}</button></div>
    <div class="pd-info">
      <h2 id="pdTitle">${esc(p.name)}</h2>
      <div class="pd-meta"><span>Herkunft: ${esc(p.country)}</span><span>${esc(p.flavor || '')}</span><span>Inhalt: ${esc(p.weight)}</span>${p.isNew ? '<span>Neu</span>' : ''}${p.adult || !COINS() ? '' : `<span class="pd-kk" title="${KK_PER_EURO} Coins pro Euro Warenwert beim Kauf im Laden, ohne Pfand">${capSVG()}≈ +${Math.floor(p.priceInCents * KK_PER_EURO / 100)} Coins</span>`}</div>
      <p class="pd-desc">${esc(p.description || '')}</p>
      ${p.adult ? `<div class="pd-adult">${hasNic(p) ? `<p class="nic-warn">${esc(NIC_WARN)}</p>` : ''}<p><b>Nur ab 18.</b> Verkauf nur im Laden nach Ausweiskontrolle. Keine Stempel${COINS() ? ', keine Coins' : ''}, keine Punkte.${p.nic ? ' Nikotingehalt: ' + esc(p.nic) + '.' : ''}</p></div>` : ''}
      <div class="pd-price"><b>${eur(p.priceInCents)}</b>${p.promo ? `<s>${eur(p.list)}</s><small class="pd-sale">Aktion −${p.promo.pct} % bis ${new Date(p.promo.to + 'T12:00:00Z').toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', timeZone: 'UTC' })}</small>` : ''}${p.depositInCents ? '<small>zzgl. ' + eur(p.depositInCents) + ' Pfand</small>' : ''}</div>
      <div class="pd-buy">
        <div class="pd-qty" id="pdQty">${pdBuyHTML(p)}</div>
        <p class="pd-howbuy">${ICON.store}<span>Gekauft wird im Laden. Zeig an der Theke deine Club-Karte – dann gibt’s ${p.adult ? 'den Kauf nach Ausweiskontrolle (ohne Punkte)' : CLUB_GETS()}.</span></p>
      </div>
      <span class="demo-tag">${ICON.info}Beispieldaten · Preis ist ein Demo-Wert</span>
      <div class="pd-rel"><h3>Passt dazu</h3><div class="pd-rel-row">${related(p).map((r) => `<button class="rel" type="button" data-rel="${r.id}" style="--bg:${r.color}">${ART.product(r, { plain: true })}${esc(r.name)}<small>${eur(r.priceInCents)}</small></button>`).join('')}</div></div>
    </div></div>`;
}
function openProduct(id, srcEl) {
  const p = prod(id); if (!p) return;
  PD = { id };
  const d = $('#dlgProd'), fill = () => { $('#pdKick').textContent = (CATL[p.category] || '') + ' · ' + p.country; $('#pdBody').innerHTML = pdHTML(p); };
  const tile = srcEl && srcEl.closest('.pc, .hm-p'), art = tile ? tile.querySelector(':is(.pc-art, .hm-art) > :is(svg, img)') : null; /* H4: auch Rail-Kacheln der Startseite */
  const canVT = document.startViewTransition && !RM() && art && !d.open;
  if (canVT) {
    art.style.viewTransitionName = 'dd-art';
    try {
      const vt = document.startViewTransition(() => { art.style.viewTransitionName = ''; fill(); const s = $('#pdBody .pd-stage > :is(svg, img)'); if (s) s.style.viewTransitionName = 'dd-art'; openDlg(d); });
      vt.finished.finally(() => { const s = $('#pdBody .pd-stage > :is(svg, img)'); if (s) s.style.viewTransitionName = ''; art.style.viewTransitionName = ''; if (p.illustration.type === 'can' && !hasPh(p)) canSpin($('#pdBody .pd-stage')); pdDblLike($('#pdBody .pd-stage'), id); });
      return;
    } catch (e) { art.style.viewTransitionName = ''; }
  }
  fill(); if (d.open) $('#pdBody').scrollTop = 0; else openDlg(d);
  if (p.illustration.type === 'can' && !hasPh(p)) canSpin($('#pdBody .pd-stage'));
  pdDblLike($('#pdBody .pd-stage'), id);
}
/* Doppeltipp aufs Bild = Like (nur an, nie aus) – Drehen per Wischen bleibt unberührt */
function pdDblLike(stage, id) {
  if (!stage || stage._dbl) return; stage._dbl = 1; let last = 0, sx = 0, sy = 0;
  stage.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; }, { passive: true });
  stage.addEventListener('pointerup', (e) => {
    if (e.target.closest('button') || Math.hypot(e.clientX - sx, e.clientY - sy) > 12) { last = 0; return; }
    const now = performance.now(); if (now - last > 320) { last = now; return; } last = 0;
    const p = prod(id); if (!p) return; likeBurst(stage);
    if (addFav(id)) { $$(`[data-fav="${id}"]`).forEach((x) => x.setAttribute('aria-pressed', 'true')); likeFx($('#pdBody .pd-fav'), true); toast(p.name + ' ist jetzt Favorit', 'heart', { label: 'Ansehen', fn: openFav }); } else buzz(6);
  }, { passive: true });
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
  return promoLive().filter((p) => !exclude.has(p.id) && (any || fl.some((f) => (p.tags || []).includes(f))));
}
function fits(lines) { return price(lines).total <= MX.budget; }
/* Schätzung „≈ X Teile“ aus dem Durchschnittspreis des passenden Sortiments */
function mixEstimate() {
  const pool = mixPool(new Set()); if (!pool.length) return 0;
  const avg = pool.reduce((a, p) => a + p.priceInCents + p.depositInCents, 0) / pool.length;
  return Math.max(0, Math.floor(MX.budget / avg));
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
  return ['Candyshop Special', 'Einmal quer durchs ganze Regal'];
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
  for (let pass = 0; pass < maxQ - 1; pass++) L.forEach((l, i) => { const test = toLines(); test[i] = Object.assign({}, test[i], { qty: l.qty + 1 }); if (!l.lock && l.qty < maxQ && price(test).total <= MX.budget - 150) l.qty++; });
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
  else if (kind === 'inc') { const t = MX.lines.slice(); t[i] = Object.assign({}, l, { qty: l.qty + 1 }); if (!fits(asLines(t))) return toast('Das sprengt dein Budget von ' + eur(MX.budget) + '.', 'info'); l.qty++; }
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
  $('#budQ').innerHTML = [1000, 1500, 2000, 2500, 3000].map((v) => `<button type="button" data-bq="${v}" aria-pressed="${MX.budget === v}">${v / 100} €</button>`).join('');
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
    <div class="mx-calc"><div><small>Warenwert</small><b>${eur(t.sub)}</b></div>${COINS() ? `<div><small>Coins</small><b>+${Math.floor(t.eligible * KK_PER_EURO / 100)}</b></div>` : `<div><small>Stempel</small><b>${t.eligible >= S.settings.stampMin ? '+' + stampN() : '–'}</b></div>`}<div><small>Punkte</small><b>+${buyPts(t.eligible)}</b></div><div><small>Pfand</small><b>${eur(t.dep)}</b></div></div>
    ${(() => { const g = nextGoal(t.eligible); return t.eligible > 0 ? `<p class="mx-nx${g ? '' : ' top'}">${g ? ICON.arrow : ICON.crown}<span>${g ? goalTxt(g) : 'Top: <b>Gold-Krone + ' + buyPts(t.eligible) + ' Punkte</b> drin'}</span>${g ? `<i style="--f:${clamp(1 - g.gap / g.at, 0, 1).toFixed(3)}" aria-hidden="true"></i>` : ''}</p>` : ''; })()}
    <ul class="mx-list${anim ? ' build' : ''}">${L.map((l, i) => { const p = prod(l.id); return `<li class="mrow${l.lock ? ' lock' : ''}" style="--i:${i}"><span class="ma" style="--bg:${p.color}">${ART.product(p, { plain: true })}</span><span class="mt"><b>${esc(p.name)}</b><small>${eur(p.priceInCents)}${p.depositInCents ? ' + Pfand' : ''} · ${esc(p.country)}${l.lock ? ' · fixiert' : ''}</small></span>
      <span class="mact"><span class="qty" role="group" aria-label="Menge ${esc(p.name)}"><button type="button" data-mx="dec|${i}" aria-label="Weniger ${esc(p.name)}">${ICON.minus}</button><output>${l.qty}</output><button type="button" data-mx="inc|${i}" aria-label="Mehr ${esc(p.name)}">${ICON.plus}</button></span>
      <button class="mini-b" type="button" data-mx="lock|${i}" aria-pressed="${!!l.lock}" aria-label="${esc(p.name)} ${l.lock ? 'lösen' : 'fixieren'}">${l.lock ? ICON.lock : ICON.unlock}</button><button class="mini-b" type="button" data-mx="swap|${i}" aria-label="${esc(p.name)} tauschen">${ICON.swap}</button><button class="mini-b" type="button" data-mx="rm|${i}" aria-label="${esc(p.name)} entfernen">${ICON.trash}</button></span></li>`; }).join('')}</ul>
    <p class="mx-tip">${ICON.lock}<span>Fixier deine Favoriten – „Neu mischen“ tauscht nur den Rest.</span></p>
    <div class="mx-actions"><button class="btn btn-y" type="button" id="mxTake">${ICON.heart}Alle als Favoriten</button><button class="btn btn-g" type="button" id="mxAgain" aria-label="Neu mischen (fixierte bleiben)">${ICON.refresh}</button><button class="btn btn-g" type="button" id="mxSave" aria-label="Mix speichern">${ICON.save}</button><button class="btn btn-g" type="button" id="mxShare" aria-label="Mix teilen">${ICON.share}</button></div>`;
  renderBag($('#mxBag'), L, { max: 5 });
  if (anim) { const el = $('#mxTotal'); el._v = 0; tween(el, t.total, eur, 700); }
  renderSaved();
}
async function shareMix() {
  const L = mixLines(); if (!L.length) return;
  const text = `Mein DEIN CANDYSHOP Mix „${MX.name}“: ${L.map((l) => l.qty + '× ' + l.name).join(', ')} – ${eur(mixTot().total)} inkl. Pfand.`;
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
/* §48: o = Vorschau ohne Konto (Club-Tür, Registrierung): { name, av, sub } */
function cardFront(m, o = {}) {
  const req = S.settings.stampsReq;
  return `<div class="f-top">${wordmark({ fg: '#FFF8EC', acc: '#FFDC45', label: 'DEIN CANDYSHOP Club' })}<span class="f-tag">CLUB MEMBER<br>CANDYSHOP</span></div>
    <div class="stamps" style="grid-template-columns:repeat(${Math.min(req, 6)},1fr)">${Array.from({ length: req }, (_, i) => { const on = i < m.stamps, last = i === req - 1; return `<span class="st${on ? ' on' : ''}${last && !on ? ' gift' : ''}" style="--rot:${ROTS[i]}deg">${ART.stampMark('#FFDC45')}${last && !on ? ICON.gift.replace('<svg', '<svg class="g"') : '<span>' + (i + 1) + '</span>'}</span>`; }).join('')}</div>
    <div class="f-bot"><div class="f-who">${o.av != null ? o.av : avHTML('av-sm')}<span><small>${o.sub != null ? o.sub : 'Mitglied'}</small><b><span class="f-nm">${esc(o.name != null ? o.name : meName())}</span> · <span class="f-no">${esc(m.no)}</span></b></span></div><span class="f-prog">${m.stamps}/${req}</span></div>`;
}
function cardBack(m) {
  const set = S.settings;
  return `<div style="display:grid;gap:8px;align-content:start;position:relative;z-index:1"><span class="f-k">So funktioniert’s</span>
    <ul><li><b>Zeig diesen Code</b> an der Theke beim Bezahlen</li><li><b>1 Stempel</b> pro ${eur(set.stampMin)} Einkauf</li><li><b>${set.stampsReq} Stempel</b> = ${rwG()} ab ${eur(set.vMin)}</li><li>Status: <b>${'Aktiv · ' + m.stamps + '/' + set.stampsReq}${validVs().length ? ' · ' + validVs().length + ' Gutschein' + (validVs().length === 1 ? '' : 'e') : ''}</b></li></ul></div>
    <div class="qrbox">${QR.svg('SD CLUB ' + m.no, 'Kundencode ' + m.no)}</div>
    <div style="grid-column:1/-1;display:flex;justify-content:space-between;align-items:end;position:relative;z-index:1"><span class="f-k" style="color:var(--ink)">Kundencode<br><b style="font-size:.9rem;letter-spacing:.12em">${esc(m.no)}</b></span><span style="font-size:.6rem;font-weight:700;opacity:.6">${REAL ? 'Club-Karte · DEIN CANDYSHOP' : 'Demo-Karte · nur lokal'}</span></div>`;
}
let shownStamps = null;
function renderClub() {
  const m = me(), req = S.settings.stampsReq, left = Math.max(0, req - m.stamps);
  const pend = S.pending && Pager.cur() !== 4 ? Math.min(S.pending, m.stamps) : 0;
  let shown = m.stamps - pend; if (celebrationDue() && !Reward.isOpen()) shown = Math.min(shown, req - 1);
  $('#mcFront').innerHTML = cardFront(shown !== m.stamps ? Object.assign({}, m, { stamps: shown }) : m); $('#mcBack').innerHTML = cardBack(m);
  /* §102 Ein Satz, ein Balken: volle Felder = Stempel, das letzte Feld ist der Gratis-Snack */
  $('#cprog').innerHTML = `<p class="ms-l">${left ? `<b>Noch ${left} Stempel</b> bis zum Gratis-Snack` : '<b>Geschafft!</b> Dein Gratis-Snack ist bereit'}</p><div class="ms-b" role="img" aria-label="${Math.min(req, m.stamps)} von ${req} Stempeln">${Array.from({ length: req }, (_, i) => `<i class="${i < shown ? 'on' : ''}${i === req - 1 ? ' g' : ''}">${i === req - 1 ? ICON.gift : ''}</i>`).join('')}</div>`;
  const rs = rewardState(), rw = $('#reward');
  rw.hidden = !rs.full;
  if (rs.full) rw.innerHTML = `<div class="rwt"><span class="rwt-eb">${SPARK4}Wartet auf dich</span><div class="rwt-v" id="rwWait"><span class="rwt-g" aria-hidden="true"></span><div class="voucher vc-club"><div class="vc-l"><span class="vc-k">Code ${esc(rs.voucher.id)}</span><b>Gratis-Snack bereit</b><small>bis ${eur(S.settings.rewardMax)} · im Laden einlösen</small></div><div class="vc-r" aria-hidden="true">${SPARK4}<span>${req}/${req}</span></div></div></div>
    ${rs.voucher.wish && prod(rs.voucher.wish) ? `<div class="rw-chosen"><span class="rw-chosen-art">${ART.product(prod(rs.voucher.wish), { plain: true })}</span><span><b>${esc(prod(rs.voucher.wish).name)}</b><small>dein Wunsch · Code an der Theke zeigen</small></span></div>` : ''}
    <div class="rwt-a"><button class="btn btn-y" type="button" data-rw-code>${ICON.qr}Code zeigen</button><button class="btn btn-k" type="button" data-rw-open>${ICON.gift}Snack wählen</button></div></div>`;
  else rw.innerHTML = '';
  renderVote();
}
/* Stempel-Animation, sobald der Club sichtbar ist. Der Stempel, der die Karte füllt,
   erscheint ausschließlich in der Golden-Stamp-Celebration. */
let swLock = 0;
function stampWhenVisible() {
  if (Pager.cur() !== 4 || Pager.busy() || anyOpen() || document.visibilityState !== 'visible') return;
  if (Date.now() < swLock || Reward.running() || Reward.isOpen()) return;
  const due = celebrationDue(); if (!S.pending && !due) return;
  const m = me(), req = S.settings.stampsReq, n = Math.min(S.pending || 0, m.stamps); S.pending = 0; save();
  const top = due ? Math.min(m.stamps, req - 1) : m.stamps, from = Math.max(0, top - Math.max(0, n - (due ? 1 : 0)));
  $('#mcFront').innerHTML = cardFront(Object.assign({}, m, { stamps: top }));
  const slots = $$('#mcFront .st'); let k = 0;
  for (let i = from; i < top; i++, k++) { const s = slots[i]; if (!s) continue; s.classList.remove('on'); setTimeout(() => { s.classList.add('on', 'press'); sparks(s, 6); }, 260 + k * 380); }
  const tEnd = 300 + k * 380; swLock = Date.now() + tEnd + 400;
  if (due) { setTimeout(() => { if (Pager.cur() === 4 && !anyOpen()) Reward.play(); }, tEnd + 140); return; }
  if (k) Funnel.once('first_stamp', m.stamps);
  if (k) setTimeout(() => { if ($('.arr')) return; announce('Neuer Stempel! ' + m.stamps + ' von ' + req + '.'); toast('Stempel erhalten · ' + m.stamps + ' von ' + req, 'star'); }, tEnd);
}
/* Ankunft eines Theken-Einkaufs auf dem Handy (S.ui.arr aus complete()): Kapsel oben, Konfetti der Stufe,
   Coins fliegen in den Kronkorken-Knopf. Läuft auf jeder Seite, sobald kein Dialog offen ist. Tippen öffnet den Club. */
let arrBusy = false;
function arrivalCheck() {
  const a = S.ui && S.ui.arr; if (!a || arrBusy) return;
  if (!(Date.now() - a.t < 864e5)) { S.ui.arr = null; save(); return; }
  if (anyOpen() || Pager.busy() || document.visibilityState !== 'visible' || Reward.running() || Reward.isOpen()) return;
  arrBusy = true; S.ui.arr = null; if (S.kk) S.kk.pop = 0; save();
  const t = clamp(int(a.tier, 0), 0, 3), ic = a.full ? ICON.gift : t === 3 ? ICON.crown : a.stamp ? ICON.star : ICON.check;
  const head = a.full ? 'Karte voll! Gratis-Snack' : (a.stamp ? '+1 Stempel · ' + Math.min(S.settings.stampsReq, int(me().stamps, 0)) + '/' + S.settings.stampsReq : 'Einkauf gebucht · ' + eur(a.cents)), sub = [COINS() ? '+' + a.coins + ' Coins' : '', a.pts ? '+' + a.pts + ' Punkte' : '', S.wk ? num(ptsBal()) + ' zum Tauschen' : '', t && !a.pts ? FX_TIER[t] : ''].filter(Boolean).join(' · ') || 'Danke für deinen Einkauf';
  const q = S.settings.stampsReq, k = Math.min(q, int(me().stamps, 0)), dots = a.stamp || a.full ? `<span class="arr-dots" aria-hidden="true">${Array.from({ length: q }, (_, i) => `<i class="${i < k - 1 ? 'on' : i === k - 1 ? 'on new' : ''}"></i>`).join('')}</span>` : '';
  const el = document.createElement('button'); el.type = 'button'; el.className = 'arr t' + t;
  el.innerHTML = `<span class="arr-ic" aria-hidden="true">${ic}</span><span class="arr-tx"><b>${esc(head)}</b><small>${esc(sub)}</small>${dots}</span>${ICON.chevR}`;
  el.setAttribute('aria-label', head + ', ' + sub + '. Club öffnen');
  const cv = document.createElement('canvas'); cv.className = 'arr-fx'; cv.setAttribute('aria-hidden', 'true');
  document.body.append(cv, el); announce(head + '. ' + sub + '.');
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
  let gone = false;
  const done = () => { if (gone) return; gone = true; el.classList.remove('on'); setTimeout(() => { el.remove(); cv.remove(); arrBusy = false; }, RM() ? 0 : 450); };
  el.addEventListener('click', () => { done(); if (Pager.cur() !== 4) Pager.go(4); });
  setTimeout(() => {
    if (gone) return; buzz([[12], [10, 40, 26], [10, 40, 26, 60, 30], [14, 30, 14, 30, 60, 90, 120]][t]);
    const r = el.getBoundingClientRect(); fxBurst(cv, t, { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height) / innerHeight }, .6, { rain: true });
    arrCoins(r, t, a.coins);
  }, RM() ? 0 : 650);
  setTimeout(done, RM() ? 4000 : 4800 + t * 600);
}
function arrCoins(from, t, coins) {
  const b = $('#kkBtn'), bump = () => { if (!b || RM()) return; b.classList.remove('kk-pop'); void b.offsetWidth; b.classList.add('kk-pop'); };
  const to = b && b.getClientRects().length ? b.getBoundingClientRect() : null;
  const fin = () => { bump(); if (b && coins > 0 && !RM()) { const f = document.createElement('span'); f.className = 'kk-fly'; f.innerHTML = capSVG('mini-cap') + '+' + coins; b.appendChild(f); setTimeout(() => f.remove(), 1300); } };
  if (RM() || !to || !coins) { fin(); return; }
  const n = [5, 7, 9, 12][t], x0 = from.left + from.width / 2, y0 = from.top + from.height / 2, dx = to.left + to.width / 2 - x0, dy = to.top + to.height / 2 - y0; let left = n;
  for (let i = 0; i < n; i++) {
    const f = document.createElement('span'); f.className = 'arr-coin'; f.innerHTML = capSVG(''); f.style.left = x0 + 'px'; f.style.top = y0 + 'px'; document.body.appendChild(f);
    const sx = (Math.random() - .5) * 160, sy = 30 + Math.random() * 90;
    f.animate([{ transform: 'translate(0,0) scale(.3)', opacity: 0 }, { transform: `translate(${sx}px,${sy}px) scale(1.15) rotate(${(Math.random() - .5) * 180}deg)`, opacity: 1, offset: .35 }, { transform: `translate(${dx}px,${dy}px) scale(.55) rotate(360deg)`, opacity: 1 }],
      { duration: 900 + Math.random() * 220, delay: i * 55, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'both' }).onfinish = () => { f.remove(); bump(); if (!--left) fin(); };
  }
}
function tiltCard() {
  const c = $('#mcard');
  /* PERF: Maße nur zu Beginn der Bewegung lesen (getBoundingClientRect in jedem pointermove erzwang Layout),
     Stil höchstens einmal pro Bild schreiben */
  let rc = null, q = 0, pend = null;
  const flush = () => { q = 0; if (!pend) return; c.classList.add('tilting'); for (const k in pend) c.style.setProperty(k, pend[k]); pend = null; };
  const put = (o) => { pend = o; if (!q) q = requestAnimationFrame(flush); };
  const move = (e) => { if (RM() || e.pointerType !== 'mouse') return; const r = rc || (rc = c.getBoundingClientRect()), x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)); put({ '--ry': ((x - .5) * 16).toFixed(2) + 'deg', '--rx': ((.5 - y) * 12).toFixed(2) + 'deg', '--gx': (x * 100).toFixed(1) + '%', '--gy': (y * 100).toFixed(1) + '%' }); };
  const reset = () => { rc = null; pend = null; if (!c.classList.contains('tilting') && !c.style.getPropertyValue('--rx')) return; c.classList.remove('tilting'); c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); };
  c.addEventListener('pointermove', move); c.addEventListener('pointerleave', reset); addEventListener('scroll', () => { rc = null; }, { capture: true, passive: true });
  /* Touch: sanftes Kippen beim Halten, Tippen dreht die Karte */
  let t0 = null;
  c.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') return; t0 = { x: e.clientX, y: e.clientY }; rc = c.getBoundingClientRect(); });
  c.addEventListener('pointermove', (e) => { if (!t0 || e.pointerType === 'mouse' || RM()) return; const r = rc || (rc = c.getBoundingClientRect()); put({ '--ry': clamp((e.clientX - t0.x) / r.width * 30, -14, 14).toFixed(2) + 'deg', '--rx': clamp((t0.y - e.clientY) / r.height * 24, -10, 10).toFixed(2) + 'deg', '--gx': ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%' }); });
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

/* ---------- 05 · ICH ---------- */
function myOrders() { return S.orders.filter((o) => o.cust === S.me); }
/* ---------- Profilbild · Foto (lokal verkleinert) oder Sticker ---------- */
const AVP = [['😎', '#FF5C7A', '#D91E3A'], ['🍬', '#FFE27A', '#F2A93B'], ['🥤', '#9BE88A', '#1FB264'], ['🍉', '#FF8BB0', '#6236E8'], ['🔥', '#FFB067', '#D91E3A'], ['👾', '#A78BFA', '#3B1D8F'], ['🌈', '#7DD3FC', '#6236E8'], ['⭐', '#FFE27A', '#6236E8'],
  /* WK7 · Krieger-Motive */
  ['⚔️', '#FFB59E', '#B3122D'], ['🛡️', '#9AD8FF', '#1F4FB2'], ['🐟', '#BDF5D0', '#1F8F5B'], ['🌶️', '#FFC36B', '#C8261B'], ['👑', '#FFF07A', '#C98A00'], ['🦁', '#FFD9A0', '#B86A00'], ['🐉', '#B8F5A0', '#2E7D32'], ['🥷', '#C9B8FF', '#1C1622']];
/* ST · Sticker-Studio: Motive nach Kategorien, Hintergründe, Muster, Liga-Exklusive */
const AVS_CAT = [
  ['top', 'Beliebt', ['😎', '🍉', '🔥', '🧋', '🍭', '🦁', '🐉', '👾', '🌶️', '🍿', '⚔️', '🥷']],
  ['suess', 'Süß', ['🍬', '🍭', '🍫', '🍩', '🧁', '🍪', '🍦', '🍡', '🍓', '🍒', '🍑', '🍋']],
  ['drinks', 'Drinks', ['🥤', '🧃', '🧋', '🍹', '🥛', '🧊', '🥥', '🍍', '🫐', '🍏', '🍊', '🍇']],
  ['snacks', 'Snacks', ['🥨', '🌮', '🍕', '🍟', '🧀', '🥜', '🍔', '🌭', '🍜', '🥐', '🍙', '🥓']],
  ['tiere', 'Tiere', ['🦊', '🐼', '🐸', '🦄', '🐙', '🦈', '🐯', '🐺', '🦖', '🐝', '🐧', '🐟']],
  ['krieger', 'Krieger', ['🛡️', '👑', '⚡', '💎', '🏆', '🎯', '🚀', '💥', '🗡️', '🏹', '🧨', '⭐']],
  ['gesichter', 'Gesichter', ['🤩', '😈', '🤠', '🥳', '😜', '🤪', '🫡', '🤖', '👽', '💀', '🥶', '🤑']],
  ['liga', 'Extra', ['🥊', '🦅', '🐲', '🌪️', '🦸', '☄️', '💫', '🏰']]
];
/* Liga-Exklusive: Mindest-Liga (Index in WK_LIGEN) */
const AVS_LOCK = {};   /* ohne Ligen: alle Sticker frei */
const AVS_ALL = new Set(AVS_CAT.flatMap((c) => c[2]).concat(['🌈', '⚔️', '🐉', '🌶️', '🥷']));
const AVS_BG = [['#FF5C7A', '#D91E3A'], ['#FFE27A', '#F2A93B'], ['#9BE88A', '#1FB264'], ['#FF8BB0', '#6236E8'], ['#7DD3FC', '#6236E8'], ['#FFB067', '#D91E3A'], ['#A78BFA', '#3B1D8F'], ['#BDF5D0', '#1F8F5B'], ['#FFF07A', '#C98A00'], ['#5EEAD4', '#0E7490'], ['#F9A8D4', '#BE185D'], ['#4A3550', '#120A12']];
const AVS_PT = [['', 'Ohne'], ['dots', 'Punkte'], ['stripes', 'Streifen'], ['rays', 'Strahlen'], ['shine', 'Glanz']];
const avsLiga = () => (S.wk ? wkLiga().i : 0);
const avsLocked = (e) => (AVS_LOCK[e] || 0) > avsLiga();
/* Krieger-Rahmen: Liga-Ring immer, die anderen nach Abzeichen (aus echten Buchungen auf diesem Gerät) */
const AV_FR = [['liga', 'Gold-Ring', null, ''], ['flamme', 'Flammen-Rahmen', '#FF5A1F', 'Schärfsten Chip besiegen'], ['helm', 'Fischkopf', '#2BB673', 'Den stinkendsten Fisch der Welt besiegen'], ['rec', 'Rekord-Rahmen', '#6236E8', 'Einen Rekord aufstellen'], ['gold', 'Gold', '#F2B500', 'Candy-Fünfkampf gewinnen']];
function avFrames() { const has = S.wk ? new Set(wkBadges()) : new Set(); return AV_FR.map(([id, n, c, how]) => ({ id, n, c: id === 'liga' ? '#F2B500' : c, how, ok: id === 'liga' || has.has(id) })); }
function avFrame() { const id = typeof S.ui.avfr === 'string' ? S.ui.avfr : ''; if (!id) return null; const f = avFrames().find((x) => x.id === id); return f && f.ok ? f : null; }
const AV_OK = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
function avData() { const u = user(); return (u ? u.avatar : S.ui.avatar) || null; }
function avHTML(cls = '') {
  const a = avData(), n = esc((meName()[0] || 'D').toUpperCase()), fr = avFrame(), fc = fr ? ' av-fr' : '', fs = fr ? '--fr:' + fr.c + ';' : '';
  if (a && a.t === 'img' && AV_OK.test(a.src || '')) return `<span class="av ${cls}${fc}"${fs ? ` style="${fs}"` : ''}><img src="${a.src}" alt=""></span>`;
  if (a && a.t === 's' && AVS_ALL.has(a.e)) { const g = AVS_BG[a.g] || AVS_BG[0], pt = a.pt && AVS_PT.some((x) => x[0] === a.pt) ? ' av-pt av-pt-' + a.pt : ''; return `<span class="av ${cls}${fc}${pt}" style="${fs}background:linear-gradient(135deg,${g[0]},${g[1]})"><span class="av-e">${a.e}</span></span>`; }
  if (a && a.t === 'p') { const p = AVP[a.i] || AVP[0]; return `<span class="av ${cls}${fc}" style="${fs}background:linear-gradient(135deg,${p[1]},${p[2]})"><span class="av-e">${p[0]}</span></span>`; }
  return `<span class="av av-n ${cls}${fc}"${fs ? ` style="${fs}"` : ''}>${n}</span>`;
}
function setAv(a) {
  const u = user(); if (u) u.avatar = a; else S.ui.avatar = a; PE.pop = true; commit('user'); renderHdrAv(); renderAvSheet(); PE.pop = false;
  const h = $('#hdrAv'); if (h && !RM()) { h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop'); }
  const p = $('#avBody .pe-av'); if (p && !RM()) sparks(p, 10); buzz([12, 30, 12]);
}
function renderHdrAv() {
  const b = $('#hdrAv'); if (!b) return; const u = user();
  b.innerHTML = u ? avHTML('av-sm') : ICON.user; b.classList.toggle('in', !!u);
  if (u) { try { b.style.setProperty('--lc', '#F2B500'); } catch (e) { /* Liga noch nicht geladen */ } }
  b.setAttribute('aria-label', u ? 'Profil-Menü – ' + meName() : 'Anmelden oder Konto erstellen');
  if ($('#dlgPm') && $('#dlgPm').open) renderPm();
}
/* PM · Profil-Menü (Avatar oben rechts): Karte, Stände, Schnellzugriffe – Gäste sehen Vorteile + Anmeldung */
function renderPm() {
  const box = $('#pmBody'); if (!box) return; const u = user(), un = (S.inbox || []).filter((x) => !x.read).length, nf = favList().length;
  const row = (k, ic, t, s, n) => `<li><button type="button" class="pm-r" data-pm="${k}"><i>${ICON[ic]}</i><span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span>${n ? `<em>${n}</em>` : ''}${ICON.chevR}</button></li>`;
  const rows = row('fav', 'heart', 'Favoriten', nf ? nf + (nf === 1 ? ' Like' : ' Likes') : 'Noch nichts geliked', '')
    + row('bell', 'bell', 'Mitteilungen', un ? 'Ungelesenes wartet in der Glocke' : 'Alles gelesen', un ? un + ' neu' : '');
  const x = '<button class="x pm-x" type="button" data-close aria-label="Schließen" data-i="x"></button>';
  if (!u) {
    box.innerHTML = `<div class="pm-top">${x}<span class="pm-av pm-guest" aria-hidden="true">${ICON.user}</span><div class="pm-id"><small>Noch nicht dabei</small><h2 id="pmTitle">Werde Teil vom Club</h2></div></div>
      <ul class="pm-ben"><li><b>+50</b><span>Willkommens-Coins direkt aufs Konto</span></li><li><b>${IC_STAMP}</b><span>Stempel ab ${eur(S.settings.stampMin)} Einkauf · ${S.settings.stampsReq} = Gratis-Snack</span></li><li><b>${ICON.trophy}</b><span>Challenges meistern und auf die Wand kommen</span></li></ul>
      <div class="pm-auth"><button type="button" class="btn btn-p" data-pm="reg">Kostenlos Konto erstellen</button><button type="button" class="btn btn-k" data-pm="login">Ich habe schon ein Konto</button></div>
      <ul class="pm-l">${rows}${row('faq', 'help', 'Hilfe & FAQ', 'So funktioniert der Club', '')}</ul>`;
    icons(box); return;
  }
  const m = me(), L = wkLiga(), bal = kkBal(), req = S.settings.stampsReq, f = Math.min(1, m.stamps / req), h = new Date().getHours();
  box.innerHTML = `<div class="pm-top">${x}<button type="button" class="pm-av" data-av-edit aria-label="Profilbild ändern" style="--lc:${L.l[3]}">${avHTML('av-xl')}<i aria-hidden="true">${ICON.camera}</i></button>
      <div class="pm-id"><small>${h < 11 ? 'Guten Morgen' : h < 18 ? 'Hallo' : 'Guten Abend'}</small><h2 id="pmTitle">${esc(meName())}</h2>${wkLgPill(L.l)}</div></div>
    <button type="button" class="pm-card" data-pm="card"><span class="pm-cg" aria-hidden="true"></span><span class="pm-ck">Club-Karte</span><b>${esc(m.no || '')}</b><small>An der Theke zeigen – Stempel &amp; Coins</small><i aria-hidden="true">${ICON.qr}</i></button>
    <div class="pm-st">
      <button type="button" data-pm="stamps"><span class="pm-ring" style="--f:${f}"><b>${m.stamps}<small>/${req}</small></b></span><span>Stempel</span></button>
      <button type="button" data-pm="coins">${capSVG('ic-cur')}<b>${num(bal)}</b><span>Coins</span></button>
      <button type="button" data-pm="wand">${IC_RUHM}<b>${num(L.r)}</b><span>Punkte</span></button>
    </div>
    <ul class="pm-l"><li><button type="button" class="pm-r pm-edit" data-av-edit><i>${ICON.edit}</i><span><b>Profil bearbeiten</b><small>Bild, Rahmen, Spitzname</small></span>${ICON.chevR}</button></li>${rows}${row('ich', 'user', 'Mein Bereich', 'Wallet, Einkäufe, Abzeichen', '')}${row('faq', 'help', 'Hilfe & FAQ', '', '')}</ul>
    <button type="button" class="pm-out" data-pm="out">${ICON.logout}Abmelden${u.email ? ` <small>${esc(u.email)}</small>` : ''}</button>`;
  icons(box);
}
function openPm() { if (!user()) { gateOpen(); return; } renderPm(); const d = $('#dlgPm'); if (d.open) return; const o = $$('dialog[open]').find((x) => x.id !== 'dlgBiz'); if (o) closeDlg(o, () => openDlg(d)); else openDlg(d); }
function pmClick(c) {
  const b = c('[data-pm]'); if (!b) return false; const k = b.dataset.pm, d = $('#dlgPm');
  const meTo = (id) => { goPage('ich'); setTimeout(() => { const t = $('#' + id); if (t) { t.scrollIntoView({ block: 'start', behavior: RM() ? 'auto' : 'smooth' }); t.classList.remove('me-hl'); void t.offsetWidth; t.classList.add('me-hl'); } }, RM() ? 60 : 520); };
  const then = (fn) => closeDlg(d, fn);
  if (k === 'fav') then(openFav); else if (k === 'bell') then(openInbox); else if (k === 'faq') then(() => openFaq(''));
  else if (k === 'card') then(() => CScan.show()); else if (k === 'stamps') meTo('hCard'); else if (k === 'coins') meTo('meWallet');
  else if (k === 'wand') goPage('wand'); else if (k === 'ich') goPage('ich');
  else if (k === 'reg' || k === 'login') then(() => openAuth(k, () => Pager.go(4)));
  else if (k === 'out') then(() => { if (REAL) clubLogout(); else { S.session = null; commit('user'); renderHdrAv(); gateOpen(); toast('Abgemeldet. Bis bald im Club!', 'logout'); } });
  return true;
}
/* PE · Profil bearbeiten: Live-Vorschau oben, Reiter Bild · Rahmen · Name */
const PE = { tab: 'bild', pop: false, crop: null, cat: 'top' };
function renderAvSheet() {
  const box = $('#avBody'); if (!box) return; const a = avData(), u = user(), m = me(), L = S.wk ? wkLiga() : null, nick = (S.kk && S.kk.nick) || '';
  const fr = avFrame(), tab = (k, ic, t) => `<button type="button" role="tab" class="pe-tab" data-petab="${k}" aria-selected="${PE.tab === k}">${ICON[ic]}<span>${t}</span></button>`;
  const hero = `<div class="pe-hero"${L ? ` style="--lc:${L.l[3]}"` : ''}><span class="pe-glow" aria-hidden="true"></span>
      <div class="pe-av${PE.pop ? ' pop' : ''}">${avHTML('av-xl')}<label class="pe-cam" aria-label="Foto aufnehmen oder wählen">${ICON.camera}<input type="file" id="avFile" accept="image/*" hidden></label></div>
      <div class="pe-who"><small>${nick && S.kk.opt ? 'An der Wand als' : 'Dein Profil'}</small><b>${esc(nick && S.kk.opt ? nick : meName())}</b>${L ? wkLgPill(L.l) : ''}<span class="pe-no">${ICON.card}Club ${esc(m.no || '')}${fr ? ' · ' + esc(fr.n) : ''}</span></div></div>`;
  if (PE.crop) { box.innerHTML = pcHTML(); pcWire(); [box, box.closest('.sheet-in'), box.closest('dialog')].forEach((n) => { if (n) n.scrollTop = 0; }); return; }
  let body = '';
  if (PE.tab === 'bild') body = `<div class="pe-acts"><label class="pe-act pe-photo">${ICON.camera}<span><b>Foto</b><small>Kamera oder Galerie</small></span><input type="file" id="avFile2" accept="image/*" hidden></label>
      <button type="button" class="pe-act" data-avp="-1" aria-pressed="${!a}"><span class="pe-ini">${esc((meName()[0] || 'D').toUpperCase())}</span><span><b>Initiale</b><small>schlicht &amp; klar</small></span></button></div>
    ${avsHTML(a)}`;
  else if (PE.tab === 'rahmen') body = `<p class="pe-hint">${ICON.shield}<span>Rahmen schaltest du mit Challenges und Abzeichen frei.</span></p>
    <div class="avs-fr" role="radiogroup" aria-label="Rahmen"><button type="button" class="avs-f" role="radio" data-avfr="" aria-checked="${!fr}"><i style="--fr:transparent"></i><span>Ohne</span></button>${avFrames().map((f) => `<button type="button" class="avs-f${f.ok ? '' : ' lock'}" role="radio" data-avfr="${f.id}" aria-checked="${!!(fr && fr.id === f.id)}"${f.ok ? '' : ' aria-disabled="true"'}><i style="--fr:${f.c}">${f.ok ? '' : ICON.lock}</i><span>${esc(f.n)}</span>${f.ok ? '' : `<small>${esc(f.how)}</small>`}</button>`).join('')}</div>`;
  else body = `<form class="pe-nick" id="peNick"><label for="peNickIn"><b>Spitzname</b><small>So heißt du bei den Challenges. Andere sehen nur diesen Namen.</small></label>
      <div class="pe-nrow"><input id="peNickIn" maxlength="16" autocomplete="nickname" placeholder="z. B. Sour Hunter" value="${esc(nick)}"><button class="btn btn-p" type="submit">${ICON.check}<span>Speichern</span></button></div></form>
    <h3 class="avs-h">${ICON.lock}Konto</h3>
    <dl class="pe-acc"><div><dt>Name</dt><dd>${esc(u ? u.name : meName())}</dd></div>${u && u.email ? `<div><dt>E-Mail</dt><dd>${esc(u.email)}</dd></div>` : ''}<div><dt>Club-Nummer</dt><dd>${esc(m.no || '')}</dd></div></dl>
    <p class="pe-hint">${ICON.info}<span>Name oder E-Mail ändern? Sag uns im Laden Bescheid oder schreib uns über <button type="button" class="link" data-contact>Kontakt</button>.</span></p>`;
  box.innerHTML = hero + `<div class="pe-tabs" role="tablist" aria-label="Profil bearbeiten">${tab('bild', 'camera', 'Bild')}${tab('rahmen', 'shield', 'Rahmen')}${tab('name', 'edit', 'Name')}</div><div class="pe-body" role="tabpanel">${body}</div>`
    + `<p class="avs-note">${ICON.lock}Dein Bild bleibt nur auf diesem Gerät. Es wird nirgends hochgeladen.</p>`;
}
function peClick(c) {
  let b;
  if ((b = c('[data-petab]'))) { PE.tab = b.dataset.petab; renderAvSheet(); buzz(6); return true; }
  if (avsClick(c)) return true;
  if ((b = c('[data-pcf]'))) { PE.crop.f = b.dataset.pcf; $$('[data-pcf]').forEach((x) => x.setAttribute('aria-checked', String(x === b))); pcApply(); buzz(6); return true; }
  if (c('[data-pcrot]')) { PE.crop.r = (PE.crop.r + 90) % 360; PE.crop.x = PE.crop.y = 0; pcApply(); buzz(6); return true; }
  if (c('[data-pcreset]')) { Object.assign(PE.crop, { z: 1, x: 0, y: 0 }); pcApply(); return true; }
  if (c('[data-pccancel]')) { PE.crop = null; renderAvSheet(); return true; }
  if (c('[data-pcok]')) { pcSave(); return true; }
  if (c('[data-pewand]')) { if (!S.kk.nick) { PE.tab = 'name'; renderAvSheet(); toast('Wähl zuerst einen Spitznamen.', 'info'); const i = $('#peNickIn'); if (i) i.focus(); return true; } S.kk.opt = !S.kk.opt; commit('club'); renderAvSheet(); toast(S.kk.opt ? 'Du stehst wieder an der Wand.' : 'Du bist an der Wand ausgeblendet.', S.kk.opt ? 'trophy' : 'check'); return true; }
  return false;
}
function peSubmit(e) {
  if (e.target.id !== 'peNick') return false; e.preventDefault();
  const v = String($('#peNickIn').value || '').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);
  if (v.length < 2) { toast('Mindestens 2 Zeichen für den Spitznamen.', 'info'); return true; }
  if (v.toLowerCase() !== String(S.kk.nick || '').toLowerCase() && KK_NICKS.some((n) => n.toLowerCase() === v.toLowerCase())) { toast('Der Name ist schon vergeben. Probier einen anderen.', 'info'); return true; }
  const was = S.kk.opt; S.kk.nick = v; S.kk.opt = true; if (S.wk) S.wk.ren = false; commit('club'); renderAvSheet(); renderHdrAv();
  toast('Dein Spitzname: ' + v, 'check'); return true;
}
function avFromFile(f) {
  if (!f || !/^image\//.test(f.type)) { toast('Wähl ein Foto (JPG, PNG oder WebP).', 'info'); return; }
  if (f.size > 15e6) { toast('Das Foto ist zu groß. Wähl eins unter 15 MB.', 'info'); return; }
  const r = new FileReader();
  r.onload = () => { const img = new Image(); img.onload = () => {
    /* Große Fotos vorab verkleinern (Speicher, flüssiges Ziehen), dann Zuschneiden öffnen */
    const k = Math.min(1, 1600 / Math.max(img.width, img.height)), w = Math.round(img.width * k), h = Math.round(img.height * k);
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h);
    PE.crop = { src: c.toDataURL('image/jpeg', .9), w, h, z: 1, x: 0, y: 0, r: 0, f: 'n' }; PE.tab = 'bild';
    const d = $('#dlgAv'); if (d && !d.open) openDlg(d); renderAvSheet();
  }; img.onerror = () => toast('Dieses Bild lässt sich nicht öffnen. Nimm ein JPG-, PNG- oder WebP-Foto.', 'info'); img.src = r.result; };
  r.readAsDataURL(f);
}
/* WK6/AD3 · „Jetzt-Karte“: genau EINE nächste sinnvolle Aktion (Regel, im Selbsttest geprüft).
   Gast mit Demo-Profil: ehrlich als Demo benennen (kein „Hol dir deine Club-Karte“ unter einer Karte mit Namen). */
function meNow() {
  const st = wkStats(), v = validVs().find((x) => x.kind !== 'card') /* der Gratis-Snack steht schon groß darüber */, req = WK_CH.find((c) => (S.wk.ch[c.id] || {}).st === 'req'), bal = kkBal(), rw = KK_REW.filter((r) => bal >= r.p).pop(), left = Math.max(0, S.settings.stampsReq - me().stamps);
  if (!user()) return { k: 'join', ic: 'user', t: 'Das ist ein Demo-Profil', s: 'Leg ein eigenes Konto an, damit ' + CLUB_GETS() + ' dir gehören. Demo · auf diesem Gerät.', b: 'Konto anlegen', a: 'data-me-join' };
  if (v) { const d = vDaysLeft(v); return { k: 'rw', ic: 'gift', t: 'Dein ' + vName(v) + ' wartet', s: 'Ab ' + eur(vMinOf(v)) + ' Einkauf' + (d != null ? ' · noch ' + d + (d === 1 ? ' Tag' : ' Tage') : '') + ' · Code an der Theke zeigen.', b: 'Code zeigen', a: `data-zc-code="${esc(v.id)}"` }; }
  const sm = S.settings.stampMin;
  if (dblOn() && !stampedToday(S.me)) return { k: 'stamp', ic: 'star', t: 'Heute gibt es 2 Stempel', s: 'Für deinen Einkauf ab ' + eur(sm) + '. Zeig deine Karte an der Theke.', b: 'QR-Code zeigen', a: 'data-cscan' };
  if (!MKT()) return !st.stamps ? { k: 'stamp', ic: 'store', t: 'Hol dir deinen ersten Stempel', s: '1 Stempel pro Tag ab ' + eur(sm) + ' – Karte an der Theke zeigen.', b: 'So geht’s', a: 'data-go="so-gehts"' }
    : { k: 'stamp', ic: 'star', t: 'Noch ' + left + ' Stempel bis zum ' + rwG(), s: left === 1 ? 'Ein Einkauf ab ' + eur(sm) + ' reicht.' : 'Noch ' + left + ' Einkaufstage ab ' + eur(sm) + ' – 1 Stempel pro Tag.', b: 'Karte zeigen', a: 'data-me-to="hCard"' };
  if (rw && COINS()) return { k: 'kk', ic: 'gift', t: 'Einlösbar: ' + rw.t, s: 'Für ' + rw.p + ' Coins · du hast ' + bal + '.', b: 'Zu den Coins', a: 'data-me-to="meWallet"' };
  if (req) return { k: 'req', ic: 'clock', t: 'Angefragt: ' + req.n, s: 'Der Laden meldet sich mit einem Termin. Bis dahin: üben!', b: 'Details', a: `data-chopen="${req.id}"` };
  if (!st.stamps) return { k: 'stamp', ic: 'store', t: 'Hol dir deinen ersten Stempel', s: '1 Stempel pro Tag ab ' + eur(sm) + ' Einkauf.' + (chWait() ? '' : ' Damit geht die erste Challenge auf.'), b: 'So geht’s', a: 'data-go="so-gehts"' };
  /* §102 Solange die Warteliste läuft, kann niemand antreten – also Warteliste, Ansage oder Freunde statt „Antreten“ */
  if (chWait()) {
    if (!wlMe()) return { k: 'ch', ic: 'flame', t: 'Challenges starten bald', s: 'Freitags im Laden. Trag dich ein und sag, warum du es schaffst.', b: 'Auf die Warteliste', a: 'data-wl-join' };
    if (!wlMsg().say) return { k: 'ch', ic: 'flame', t: 'Mach deine Ansage', s: 'Du stehst auf der Warteliste. Was ist dein stärkster Satz?', b: 'Ansage machen', a: 'data-wl-edit="say"' };
    if (left > 2 && S.settings.ref !== false) return { k: 'fr', ic: 'users', t: 'Hol einen Freund dazu', s: 'Ihr bekommt beide ' + eTag(PROMO_VAL) + ' nach dem ersten Einkauf.', b: 'Freund einladen', a: 'data-rf-share' };
    return { k: 'stamp', ic: 'star', t: left === 1 ? 'Nur noch 1 Stempel' : 'Noch ' + left + ' Stempel', s: left === 1 ? 'Ein Einkauf ab ' + eur(sm) + ' reicht für deinen Gratis-Snack.' : 'Komm an ' + left + ' Tagen vorbei: 1 Stempel pro Tag ab ' + eur(sm) + '.', b: 'QR-Code zeigen', a: 'data-cscan' };
  }
  const free = WK_CH.find((c) => wkState(c, st) === 'frei' || wkState(c, st) === 'lost');
  if (free) return { k: 'ch', ic: 'flame', t: 'Bereit für: ' + free.n, s: free.prize + ' · +' + WK_STUFE[free.st][1] + ' Punkte bei Sieg · Antreten zählt schon', b: 'Antreten', a: `data-chopen="${free.id}"` };
  if (left && left <= 2) return { k: 'stamp', ic: 'star', t: 'Noch ' + left + ' Stempel bis zum ' + rwG(), s: left === 1 ? 'Ein Einkauf ab ' + eur(sm) + ' reicht.' : 'Noch ' + left + ' Einkaufstage ab ' + eur(sm) + ' – 1 Stempel pro Tag.', b: 'Karte zeigen', a: 'data-me-to="hCard"' };
  const lk = WK_CH.find((c) => wkState(c, st) === 'gesperrt');
  if (lk) { const u = wkUnlock(lk, st), p = u.ps[u.best].find((x) => !x.ok); return { k: 'lock', ic: 'lock', t: 'Als Nächstes: ' + lk.n, s: p ? 'Dir fehlt noch: ' + p.t[0] + ' (' + (p.k === 'spend' ? eur(p.have) : p.have) + ' von ' + (p.k === 'spend' ? eur(p.n) : p.k === 'liga' ? WK_LIGEN[p.n][1] : p.n) + ')' : '', b: 'Was fehlt?', a: `data-chhelp="${lk.id}"` }; }
  return { k: 'done', ic: 'trophy', t: 'Alle Challenges gemeistert', s: 'Halte deine Rekorde – die Saison läuft noch.', b: 'Zu den Vorteilen', a: 'data-go="vorteile"' };
}
/* AD2 · Ausweis-Kopf: Begrüßung + Liga über der Karte, drei Währungs-Chips darunter (je ein Zeichen, je ein Sprungziel) */
/* D4 · Heute auf einen Blick: Serie · Ziel · bereite Mutproben (je ein Sprungziel, ruhig gehalten) */
/* §83: Kacheln unter „Jetzt dran“ entfallen (Stempel, Gutscheine und Freitag stehen schon auf Karte, Chips und Wallet).
   Bleibt nur ein angefragter oder zugesagter Freitagstermin – der steht sonst nirgends so direkt. */
function meToday() {
  const dn = dtNext(); if (!dn) return '';
  setTimeout(dtRemind, 0);
  return `<div class="me-today one" role="group" aria-label="Dein Termin"><button type="button" class="mt-t on" data-go="challenges"><i aria-hidden="true">${ICON.cal}</i><b>Fr ${dtDay(dn.b.d)}</b><small>${dn.b.fa ? dn.F.e + ' ' + esc(dn.F.n) : dn.b.p.map((f) => dtF(f).e).join('')} · ${dn.b.st === 'zugesagt' ? 'zugesagt' : dn.b.st === 'neu_waehlen' ? 'neu wählen' : 'angefragt'}</small></button></div>`;
}
function renderMeTop() {
  const L = wkLiga(), h = new Date().getHours(), hi = h < 11 ? 'Guten Morgen' : h < 18 ? 'Hallo' : 'Guten Abend', bal = kkBal(), hiEl = $('#meHi'), ch = $('#meChips');
  if (hiEl) hiEl.innerHTML = `<span>${hi},</span><b>${esc(meName())}</b>${wkLgPill(L.l)}`;
  /* §102 Zwei Kacheln mit Klartext: Zahl, Name, was als Nächstes kommt */
  const vn = validVs().length, of = S.wk ? ptsOffers() : [], pb = S.wk ? ptsBal() : 0, nx = of.find((o) => pb < o.p), can = of.filter((o) => pb >= o.p).length;
  if (ch) ch.innerHTML = (MKT() && S.wk ? `<button type="button" class="me-chip c-ru" data-go="vorteile" style="--i:0"><b>${num(pb)}</b><i aria-hidden="true">${IC_RUHM}</i><span>Punkte</span><small>${can ? can + (can === 1 ? ' Vorteil' : ' Vorteile') + ' jetzt holen' : nx ? 'noch ' + num(nx.p - pb) + ' bis ' + esc(nx.n) : 'Alles drin'}</small></button>` : '')
    + (COINS() ? `<button type="button" class="me-chip c-kk" data-me-to="meWallet" style="--i:1"><b id="meKk" data-v="0">0</b><i aria-hidden="true">${capSVG('ic-cur')}</i><span>Coins</span><small>Prämien ansehen</small></button>` : '')
    + `<button type="button" class="me-chip c-vo${vn ? ' on' : ''}" data-me-to="meWallet" style="--i:2"><b>${vn}</b><i aria-hidden="true">${ICON.gift}</i><span>${vn === 1 ? 'Gutschein' : 'Gutscheine'}</span><small>${vn ? 'bereit – Code zeigen' : 'noch keiner offen'}</small></button>`;
  const how = $('#meHow'), hh = clubHowHTML(); if (how && renderMeTop.h !== hh) { renderMeTop.h = hh; how.innerHTML = hh; } /* nur bei Änderung neu, sonst klappt es beim Lesen zu */
  const wt = $('#meJump [data-me-to="meWallet"] span'); if (wt) wt.textContent = COINS() ? 'Wallet' : 'Gutscheine';
  if (COINS()) countUp($('#meKk'), bal);
}
function renderMe() {
  const u = user(), mine = myOrders(), set = S.settings, now = meNow(), vch = validVs(S.me), sk = kkStreak();
  const MON = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
  const ord = (o, i) => { const d = new Date(o.createdAt), th = o.lines.slice(0, 4).map((l) => { const p = prod(l.id) || base(l.id); return p ? `<span>${ART.product(p, { plain: true })}</span>` : ''; }).join(''), more = o.lines.length - 4;
    return `<li class="me-tl-i" style="--i:${i}"><span class="me-tl-d"><b>${d.getDate()}</b><small>${MON[d.getMonth()]}</small></span><span class="me-tl-m"><span class="me-tl-h"><b>${esc(o.code)}</b><b class="me-tl-s">${eur(o.totals.total)}</b></span>${o.lines.length ? `<span class="ord-th">${th}${more > 0 ? `<em>+${more}</em>` : ''}</span>` : '<span class="ord-amt">Betrag an der Theke</span>'}<span class="me-tl-r">${o.stamp ? `<span>${IC_STAMP}+${o.stamps || 1} Stempel</span>` : ''}${o.vou ? `<span>${ICON.gift}−${eur(o.totals.vou || 0)}</span>` : ''}${COINS() ? `<span>${capSVG('ic-cur')}+${kkPts(o)}</span>` : ''}</span></span></li>`; };
  meJumpInit(); setTimeout(() => refCelebrate(), 700);
  $('#meBody').innerHTML = exPreviewHTML() + `
    <section class="me-now k-${now.k}" aria-labelledby="hNow"><i>${ICON[now.ic]}</i><span><small class="eb">Jetzt dran</small><b id="hNow">${esc(now.t)}</b><small>${esc(now.s)}</small></span><button type="button" class="btn btn-sm btn-y" ${now.a}>${esc(now.b)}${ICON.arrow}</button>${meToday()}</section>
    <div class="me-grid">
      <div style="display:grid;gap:14px;align-content:start">
        <section class="card me-wallet" id="meWallet" aria-labelledby="hWal" tabindex="-1"><h2 id="hWal">${ICON.gift}${COINS() ? 'Wallet' : 'Deine Gutscheine'}${vch.length ? `<span>${vch.length}</span>` : ''}</h2>
          ${vch.length ? `<div class="zc-pkl">${vch.map((v, k) => zcTicket(v, k)).join('')}</div><p class="me-vn">Antippen, Code an der Theke zeigen. 1 pro Einkauf, nicht für Vapes, Alkohol und Energy-Drinks.</p>` : ''}
          <div id="kkBody"></div></section>
        ${refHTML()}
      </div>
      <div style="display:grid;gap:14px;align-content:start">
        <section class="card me-ord" id="meOrd" aria-labelledby="hOrd"><h2 id="hOrd">${ICON.receipt}Deine Einkäufe${mine.length ? `<span>${mine.length}</span>` : ''}</h2>${sk > 1 ? `<p class="me-sk">${ICON.flame}<b>${sk} Wochen</b> in Folge dabei</p>` : ''}${mine.length ? `<ol class="me-tl">${mine.slice(0, 3).map(ord).join('')}</ol>${mine.length > 3 ? `<details class="me-more"><summary>Ältere Einkäufe (${Math.min(mine.length, 12) - 3})${ICON.chevD}</summary><ol class="me-tl">${mine.slice(3, 12).map(ord).join('')}</ol></details>` : ''}` : '<div class="emp">Noch keine Einkäufe. Zeig deine Club-Karte beim nächsten Einkauf an der Theke.</div>'}</section>
        <section class="card me-ib" id="meIbS" aria-labelledby="hIb" hidden><div class="me-ibh"><h2 id="hIb">${ICON.bell}Neu für dich</h2><button type="button" class="me-iball" data-ib-open aria-label="Alle Benachrichtigungen ansehen">Alle<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div><div id="meIb"></div></section>
        <section class="card me-sup" id="meSup" aria-labelledby="hSup"><div class="me-supg" aria-hidden="true"></div>
          <h2 id="hSup">${ICON.help}Hilfe</h2>
          <div class="me-supq">${[['stempel', 'Wie bekomme ich Stempel?'], ['gutschein', 'Wo ist mein Gutschein?'], ['fair', 'Was kostet eine Challenge?']].map(([k, t]) => `<button type="button" class="me-supc" data-faq="${k}"><span>${t}</span>${ICON.chevR}</button>`).join('')}</div>
          <div class="me-supa"><button type="button" class="btn btn-y" data-faq="">Alle Fragen</button><button type="button" class="btn btn-k" data-contact>${ICON.mail}Schreib uns</button></div>
          <small class="me-supm">${esc(set.supportMail)}${/\.example$/.test(set.supportMail) ? ' · Demo-Adresse' : ''}</small></section>
        <section class="card me-more2" aria-labelledby="hBen"><h2 id="hBen">Mehr</h2>
          <div class="me-tiles">${[
            ['data-av-edit', 'camera', 'Avatar', 'Avatar: Motiv, Rahmen oder Foto'],
            ['id="meFavs"', 'heart', 'Favoriten', 'Favoriten' + (S.favs.length ? ', ' + S.favs.length + ' Likes' : ''), S.favs.length],
            ['data-go="so-gehts"', 'help', 'So geht’s', 'So funktioniert’s: Anmelden, Stempel, Punkte, Challenges'],
            ['data-tour', 'flash', 'Tour 30 s', 'Kurze Tour, 30 Sekunden'],
            ['data-open-loc', 'pin', 'Standort', 'Standort und Infos: ' + set.address]
          ].map(([a, ic, t, lb, n], i) => `<button type="button" class="me-tile" ${a} style="--i:${i}" aria-label="${esc(lb)}"><i aria-hidden="true">${ICON[ic]}${n ? `<em>${n > 9 ? '9+' : n}</em>` : ''}</i><span aria-hidden="true">${t}</span></button>`).join('')}</div></section>
        <details class="card me-set" id="meSet"><summary><i>${ICON.gear}</i><span><b>${REAL ? 'Einstellungen &amp; Konto' : 'Einstellungen &amp; Händler'}</b><small>${REAL ? 'App, Winterzauber, Konto' : 'App, Winterzauber, Konto, Demo'}</small></span>${ICON.chevD}</summary>
          <h2 class="sr" id="hSet">Einstellungen</h2><div class="mlist">
          ${PWA.row()}
          ${XMAS.row()}
          <div class="mrow2"><i>${ICON.sparkle}</i><span><b>Weniger Bewegung</b><small>Animationen reduzieren</small></span><button class="tgl" type="button" role="switch" data-uset="rm" aria-checked="${!!S.ui.rm}" aria-label="Weniger Bewegung"></button></div>
          <div class="mrow2"><i>${ICON.star}</i><span><b>Haptisches Feedback</b><small>Kurzes Vibrieren bei Stempel, Sieg und Seitenwechsel – nur wenn dein Gerät es kann</small></span><button class="tgl" type="button" role="switch" data-uset="haptic" aria-checked="${!!S.ui.haptic}" aria-label="Haptisches Feedback"></button></div>
          <div class="mrow2"><i>${ICON.bell}</i><span><b>Hinweise</b><small>Toast bei Stempel, Prämie und Challenge-Antwort</small></span><button class="tgl" type="button" role="switch" data-uset="notify" aria-checked="${!!S.ui.notify}" aria-label="Hinweise"></button></div>
          ${me() ? `<label class="mrow2 me-bd"><i aria-hidden="true">🎂</i><span><b>Geburtstag</b><small>Optional · ${eTag(PROMO_VAL)} zum Geburtstag</small></span><input class="b-inp" id="meBday" inputmode="numeric" autocomplete="bday" placeholder="TT.MM." maxlength="6" value="${me().bday ? me().bday.slice(3) + '.' + me().bday.slice(0, 2) + '.' : ''}"></label>` : ''}
          ${u ? `<button class="mrow2" type="button" id="meLogout"><i>${ICON.logout}</i><span><b>Abmelden</b><small>${esc(u.email)}</small></span>${ICON.chevR}</button>` : `<button class="mrow2" type="button" id="meLogin"><i>${ICON.user}</i><span><b>Mit Konto anmelden</b><small>Demo-Kunde, Demo-Admin oder eigenes Konto</small></span>${ICON.chevR}</button>`}
          </div>
          ${u && REAL ? `<button class="mrow2" type="button" id="meDel"><i>${ICON.trash || ICON.x}</i><span><b>Konto löschen</b><small>Club-Konto auf dem Server endgültig löschen</small></span>${ICON.chevR}</button>` : ''}
          ${REAL ? '' : `<h2 class="me-h3" id="hAdm">Für Händler</h2><div class="mlist">
          <button class="mrow2" type="button" data-biz-open><i>${ICON.store}</i><span><b>Händlerbereich öffnen</b><small>Theke, Sortiment, Kundenclub · auch über /#admin</small></span>${ICON.chevR}</button>
          <button class="mrow2" type="button" data-pres><i>${ICON.play}</i><span><b>Live-Demo starten</b><small>Szenarien automatisch vorgeführt</small></span>${ICON.chevR}</button>
          <button class="mrow2" type="button" data-reset><i>${ICON.refresh}</i><span><b>Demo zurücksetzen</b><small>Alle Beispieldaten neu anlegen</small></span>${ICON.chevR}</button></div>`}</details>
      </div>
    </div>
    <p class="demo-tag me-foot">${ICON.info}${REAL ? 'Konto und Club-Nummer: echt, auf dem Server (EU) · ' + CLUB_GETS() + ': in dieser Version auf diesem Gerät' : 'Demo · auf diesem Gerät · keine echte Anmeldung, kein Server'}</p>`;
  renderMeTop(); renderKK(); renderMeInbox(); meJumpBadges();
}
/* §79: Tab-Leiste zeigt, wo etwas wartet – Wallet: offene Gutscheine (leuchtende Zahl am Symbol) */
function meJumpBadges() {
  const nav = $('#meJump'); if (!nav) return;
  const n = { meWallet: validVs().length };
  $$('[data-me-to]', nav).forEach((b) => { const k = n[b.dataset.meTo] || 0; let d = $('.mj-dot', b);
    if (!k) { if (d) d.remove(); b.removeAttribute('aria-description'); return; }
    if (!d) { d = document.createElement('em'); d.className = 'mj-dot'; d.setAttribute('aria-hidden', 'true'); b.append(d); }
    d.textContent = k > 9 ? '9+' : k; b.setAttribute('aria-description', k + (b.dataset.meTo === 'meWallet' ? (k === 1 ? ' Gutschein' : ' Gutscheine') : ' bereit')); });
}


/* §52/§78: Tab-Leiste im Kunden-Dashboard – markiert beim Scrollen den Bereich, in dem man gerade ist; --i schiebt den Leucht-Indikator */
function meJumpInit() {
  const pg = $('#pg-profil'), nav = $('#meJump'); if (!pg || !nav || nav.dataset.on) return; nav.dataset.on = '1';
  const bs = $$('[data-me-to]', nav); let rq = 0, curK = '', lockK = '', lockT = 0;
  const spy = () => { rq = 0; const lim = nav.getBoundingClientRect().bottom + 24; let k = bs[0].dataset.meTo;
    /* der Bereich, dessen Oberkante am nächsten unter der Leiste liegt – stimmt auch im zweispaltigen Desktop-Layout */
    let best = -1e9; bs.forEach((b) => { const t = $('#' + b.dataset.meTo); const y = t ? t.getBoundingClientRect().top : 1e9; if (y <= lim && y > best) { best = y; k = b.dataset.meTo; } });
    if (pg.scrollTop + pg.clientHeight >= pg.scrollHeight - 4) k = bs[bs.length - 1].dataset.meTo;
    if (performance.now() < lockT) k = lockK;
    if (k === curK) return; curK = k;
    bs.forEach((b, i) => { const on = b.dataset.meTo === k; b.toggleAttribute('aria-current', on); if (on) nav.style.setProperty('--i', i); });
    /* §78: Leucht-Indikator federt hin und streckt sich dabei kurz (Animation neu starten) */
    if (!RM()) { nav.classList.remove('mj-go'); void nav.offsetWidth; nav.classList.add('mj-go'); } };
  /* nach einem Tipp bleibt der gewählte Bereich markiert, bis das sanfte Scrollen fertig ist */
  nav.addEventListener('click', (e) => { const b = e.target.closest('[data-me-to]'); if (b) { lockK = b.dataset.meTo; lockT = performance.now() + 1200; if (b.dataset.meTo !== curK) buzz(8); spy(); } });
  /* §79: beim Runterscrollen wird die Leiste schlank (nur Symbole), oben wieder groß */
  const mini = () => nav.classList.toggle('mj-mini', pg.scrollTop > 140);
  pg.addEventListener('scroll', () => { if (!rq) rq = requestAnimationFrame(() => { mini(); spy(); }); }, { passive: true });
}

/* ==========================================================================
   PC · Foto zuschneiden: Kreis-Maske, Ziehen, Zoomen (Regler, Pinch, Mausrad),
   Drehen, Filter. Ergebnis 384×384 JPEG – bleibt nur auf diesem Gerät.
   ========================================================================== */
const PC_F = [['n', 'Original', 'none'], ['l', 'Leuchtend', 'saturate(1.45) contrast(1.08)'], ['c', 'Candy', 'saturate(1.6) hue-rotate(-14deg) brightness(1.05)'], ['w', 'Warm', 'sepia(.28) saturate(1.3) hue-rotate(-8deg)'], ['s', 'S/W', 'grayscale(1) contrast(1.15)']];
const pcFilter = (k) => (PC_F.find((f) => f[0] === k) || PC_F[0])[2];
function pcHTML() {
  const P = PE.crop;
  return `<div class="crp"><div class="crp-head"><b>Zuschneiden</b><small>Ziehen zum Verschieben · zwei Finger oder Regler zum Zoomen</small></div>
    <div class="crp-stage" id="pcStage" aria-label="Bildausschnitt – ziehen zum Verschieben"><img id="pcImg" src="${P.src}" alt="" draggable="false"><span class="crp-mask" aria-hidden="true"></span><span class="crp-grid" aria-hidden="true"></span></div>
    <div class="crp-tools"><button type="button" class="crp-ib" data-pcrot aria-label="Um 90 Grad drehen">${ICON.repeat}</button>
      <label class="crp-zoom"><span aria-hidden="true">−</span><input type="range" id="pcZ" min="1" max="4" step="0.01" value="${P.z}" aria-label="Zoom"><span aria-hidden="true">+</span></label>
      <button type="button" class="crp-ib" data-pcreset aria-label="Ausschnitt zurücksetzen">${ICON.x}</button></div>
    <div class="crp-flt" role="radiogroup" aria-label="Filter">${PC_F.map(([k, n, f]) => `<button type="button" role="radio" data-pcf="${k}" aria-checked="${P.f === k}"><span style="background-image:url(${P.src});filter:${f}"></span><small>${n}</small></button>`).join('')}</div>
    <div class="crp-act"><button type="button" class="btn btn-g" data-pccancel>Abbrechen</button><button type="button" class="btn btn-p" data-pcok>${ICON.check}Übernehmen</button></div></div>`;
}
/* Geometrie: Bild deckt die quadratische Bühne (cover), z = Zusatz-Zoom, x/y = Versatz in Bühnen-Anteilen */
function pcGeo() {
  const P = PE.crop, st = $('#pcStage'), Sz = (st && st.clientWidth) || 300, rot = P.r % 180 !== 0;
  const w = rot ? P.h : P.w, h = rot ? P.w : P.h, s = (Sz / Math.min(w, h)) * P.z;
  const mx = Math.max(0, (w * s - Sz) / 2) / Sz, my = Math.max(0, (h * s - Sz) / 2) / Sz;
  P.x = Math.max(-mx, Math.min(mx, P.x)); P.y = Math.max(-my, Math.min(my, P.y));
  return { Sz, s, w, h };
}
function pcApply() {
  const P = PE.crop, im = $('#pcImg'); if (!P || !im) return; const g = pcGeo();
  im.style.width = P.w * g.s + 'px'; im.style.height = P.h * g.s + 'px';
  im.style.transform = `translate(-50%, -50%) translate(${P.x * g.Sz}px, ${P.y * g.Sz}px) rotate(${P.r}deg)`;
  im.style.filter = pcFilter(P.f); const z = $('#pcZ'); if (z && +z.value !== P.z) z.value = P.z;
}
function pcWire() {
  const st = $('#pcStage'), P = PE.crop; if (!st) return; const im = $('#pcImg');
  if (im.complete) pcApply(); else im.onload = pcApply;
  const pts = new Map(); let base = null;
  const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  st.addEventListener('pointerdown', (e) => { st.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); st.classList.add('drag'); base = pts.size === 2 ? { d: dist(), z: P.z } : null; });
  st.addEventListener('pointermove', (e) => {
    const o = pts.get(e.pointerId); if (!o) return; const Sz = st.clientWidth;
    if (pts.size === 1) { P.x += (e.clientX - o.x) / Sz; P.y += (e.clientY - o.y) / Sz; }
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2 && base) P.z = Math.max(1, Math.min(4, base.z * dist() / base.d));
    pcApply();
  });
  const up = (e) => { pts.delete(e.pointerId); base = null; if (!pts.size) st.classList.remove('drag'); };
  st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  st.addEventListener('wheel', (e) => { e.preventDefault(); P.z = Math.max(1, Math.min(4, P.z * (e.deltaY < 0 ? 1.08 : 1 / 1.08))); pcApply(); }, { passive: false });
  st.addEventListener('dblclick', () => { Object.assign(P, { z: P.z > 1.4 ? 1 : 2, x: 0, y: 0 }); pcApply(); });
  const z = $('#pcZ'); if (z) z.addEventListener('input', () => { P.z = +z.value; pcApply(); });
}
function pcSave() {
  const P = PE.crop, g = pcGeo(), O = 384, img = $('#pcImg'); if (!img) return;
  const c = document.createElement('canvas'); c.width = c.height = O; const x = c.getContext('2d'), k = O / g.Sz;
  x.fillStyle = '#fff'; x.fillRect(0, 0, O, O);
  try { x.filter = pcFilter(P.f); } catch (e) { /* ältere Browser: ohne Filter */ }
  x.translate(O / 2 + P.x * O, O / 2 + P.y * O); x.rotate(P.r * Math.PI / 180); x.scale(g.s * k, g.s * k);
  x.drawImage(img, -P.w / 2, -P.h / 2, P.w, P.h);
  PE.crop = null; setAv({ t: 'img', src: c.toDataURL('image/jpeg', .86) }); toast('Profilbild gespeichert', 'check');
}

/* ==========================================================================
   ST · Sticker-Studio im Profil-Editor
   ========================================================================== */
function avsCur(a) {
  if (a && a.t === 's') return { e: a.e, g: AVS_BG[a.g] ? a.g : 0, pt: a.pt || '', on: true };
  if (a && a.t === 'p') { const p = AVP[a.i] || AVP[0]; return { e: p[0], g: -1, pt: '', on: true, old: p }; }
  return { e: '', g: -1, pt: '', on: false };
}
function avsHTML(a) {
  const C = avsCur(a), cat = AVS_CAT.find((c) => c[0] === PE.cat) || AVS_CAT[0], lg = avsLiga();
  const bgOf = (i) => (C.on ? (C.g >= 0 ? AVS_BG[C.g] : [C.old[1], C.old[2]]) : AVS_BG[i % AVS_BG.length]);
  const ptc = C.on && C.pt ? ' av-pt av-pt-' + C.pt : '';
  const tiles = cat[2].map((e, i) => {
    const g = bgOf(i), lock = AVS_LOCK[e] || 0, lk = lock > lg, sel = C.on && C.e === e;
    return `<button type="button" class="avs-p${lk ? ' lock' : ''}${ptc}" role="radio" aria-checked="${sel}" data-avs="${e}"${lk ? ` aria-disabled="true" aria-label="Sticker ${e} – ab Liga ${WK_LIGEN[lock][1]}"` : ` aria-label="Sticker ${e}"`} style="background:linear-gradient(135deg,${g[0]},${g[1]});--i:${i}"><span>${e}</span>${lk ? `<em>${ICON.lock}${esc(WK_LIGEN[lock][1])}</em>` : ''}<i aria-hidden="true">${ICON.check}</i></button>`;
  }).join('');
  const chips = AVS_CAT.map(([k, n]) => `<button type="button" class="fv-c avs-cat${k === 'liga' ? ' avs-lg' : ''}" data-avcat="${k}" aria-pressed="${k === cat[0]}">${k === 'liga' ? ICON.trophy : ''}${n}</button>`).join('');
  const bgs = C.on ? `<h3 class="avs-h">${ICON.sparkle}Hintergrund</h3><div class="avs-bg" role="radiogroup" aria-label="Hintergrund">${AVS_BG.map((g, i) => `<button type="button" role="radio" data-avbg="${i}" aria-checked="${C.g === i}" aria-label="Hintergrund ${i + 1}" style="background:linear-gradient(135deg,${g[0]},${g[1]})"></button>`).join('')}</div>
    <h3 class="avs-h">${ICON.grid}Muster</h3><div class="avs-pt" role="radiogroup" aria-label="Muster">${AVS_PT.map(([k, n]) => { const g = C.g >= 0 ? AVS_BG[C.g] : [C.old[1], C.old[2]]; return `<button type="button" role="radio" data-avpt="${k}" aria-checked="${C.pt === k}"><span class="av${k ? ' av-pt av-pt-' + k : ''}" style="background:linear-gradient(135deg,${g[0]},${g[1]})"></span><small>${n}</small></button>`; }).join('')}</div>` : '';
  return `<div class="avs-head"><h3 class="avs-h">${ICON.sparkle}Sticker-Studio</h3><button type="button" class="avs-dice" data-avrand aria-label="Zufälliger Sticker">🎲<span>Würfeln</span></button></div>
    <div class="avs-cats" role="group" aria-label="Kategorie">${chips}</div>
    
    <div class="avs-grid pe-st" role="radiogroup" aria-label="Sticker: ${esc(cat[1])}">${tiles}</div>${bgs}`;
}
function avsSet(o) {
  const C = avsCur(avData());
  const n = { t: 's', e: o.e || C.e || '😎', g: o.g != null ? o.g : C.g >= 0 ? C.g : (o.gi != null ? o.gi % AVS_BG.length : 0), pt: o.pt != null ? o.pt : C.pt };
  setAv(n);
}
function avsClick(c) {
  let b;
  if ((b = c('[data-avcat]'))) { PE.cat = b.dataset.avcat; renderAvSheet(); buzz(6); const n = $(`[data-avcat="${PE.cat}"]`); if (n) { n.focus({ preventScroll: true }); n.scrollIntoView({ inline: 'center', block: 'nearest', behavior: RM() ? 'auto' : 'smooth' }); } return true; }
  if ((b = c('[data-avs]'))) {
    const e = b.dataset.avs;
    if (avsLocked(e)) { const L = WK_LIGEN[AVS_LOCK[e]], r = S.wk ? wkLiga().r : 0; b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); buzz([10, 40, 10]); toast(`Ab Liga ${L[1]} – noch ${num(Math.max(0, L[2] - r))} Punkte. Punkte gibt’s für Einkäufe & Challenges.`, 'trophy'); return true; }
    const i = [...b.parentElement.children].indexOf(b); avsSet({ e, gi: i }); return true;
  }
  if ((b = c('[data-avbg]'))) { avsSet({ g: +b.dataset.avbg }); return true; }
  if ((b = c('[data-avpt]'))) { avsSet({ pt: b.dataset.avpt }); return true; }
  if (c('[data-avrand]')) {
    const free = [...AVS_ALL].filter((e) => !avsLocked(e)), pick = (A) => A[Math.floor(Math.random() * A.length)];
    setAv({ t: 's', e: pick(free), g: Math.floor(Math.random() * AVS_BG.length), pt: pick(AVS_PT)[0] });
    const d = $('[data-avrand]'); if (d && !RM()) { d.classList.remove('roll'); void d.offsetWidth; d.classList.add('roll'); } return true;
  }
  return false;
}
