/* ==========================================================================
   APP · Events · Präsentationsmodus · Tab-Sync · Reset · Selbsttest · Start
   ========================================================================== */

/* Fokus nach Neuaufbau eines Bereichs wiederherstellen */
function keepFocus(root, fn) {
  const a = document.activeElement; let sel = null;
  if (a && root && root.contains(a)) { if (a.id) sel = '#' + a.id; else { const d = Array.from(a.attributes).find((x) => x.name.startsWith('data-')); if (d) sel = `[${d.name}="${CSS.escape(d.value)}"]`; } }
  fn();
  if (sel) { const n = root.querySelector(sel); if (n) n.focus({ preventScroll: true }); }
}
/* Lazy: Seiten außerhalb der Sichtweite (aktuelle ±1) werden erst im Leerlauf oder beim Hinwechseln neu gezeichnet.
   So kostet ein Plus-Klick im Shop keine Club-/Profil-Neuaufbauten. */
const LZ = { dirty: new Set(), idle: 0 };
/* §47: Hintergrundarbeit wartet, solange gescrollt wird (vorher 50–100-ms-Aufgaben mitten im Gleiten) */
let scrollT = 0; addEventListener('scroll', () => { scrollT = performance.now(); }, { capture: true, passive: true });
addEventListener('touchmove', () => { scrollT = performance.now(); }, { capture: true, passive: true });
const ric0 = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 900 }) : (f) => setTimeout(f, 300);
const ric = (f) => ric0(function run(dl) { if (performance.now() - scrollT < 220) { setTimeout(() => ric0(run), 240); return; } f(dl); });
function lazy(i, fn) {
  return () => {
    const c = Pager.cur(), t = Pager.target ? Pager.target() : c;
    if (Math.abs(i - c) <= 1 || Math.abs(i - t) <= 1) { LZ.dirty.delete(i); fn(); return; }
    LZ.dirty.add(i); idleLazy();
  };
}
const LZF = {};
function flushLazy(all, at) {
  const c = at == null ? Pager.cur() : at;
  [...LZ.dirty].forEach((i) => { if (all || Math.abs(i - c) <= 1) { LZ.dirty.delete(i); if (LZF[i]) LZF[i](); } });
}
/* Nachbarseiten nach einem Seitenwechsel: je eine pro Task (nicht im Frame der Animation) */
let LZsoon = 0;
function flushSoon() {
  if (LZsoon || !LZ.dirty.size || !LZ.warm) return; /* vor dem Aufwärmen keine Nachbarseiten (Start bleibt frei) */
  LZsoon = setTimeout(() => { LZsoon = 0; const c = Pager.cur(), i = [...LZ.dirty].find((k) => Math.abs(k - c) <= 1); if (i == null) return; LZ.dirty.delete(i); if (LZF[i]) LZF[i](); flushSoon(); }, 0);
}
/* Leerlauf: je Idle-Slot nur eine Seite nachzeichnen – keine langen Tasks */
function idleLazy() {
  if (LZ.idle || !LZ.dirty.size) return;
  LZ.idle = ric((dl) => { LZ.idle = 0; const i = [...LZ.dirty][0]; LZ.dirty.delete(i); if (LZF[i]) LZF[i](); idleLazy(); });
}
const renderMeK0 = () => lateCss() || keepFocus($('#pg-profil'), () => { renderClub(); renderMe(); });
const renderChK0 = () => lateCss() || keepFocus($('#pg-club'), () => { renderChallenges(); renderVote(); });
const renderWandK0 = () => lateCss() || keepFocus($('#pg-punkte'), () => { renderWand(); });
LZF[4] = renderMeK0; LZF[3] = renderChK0; LZF[2] = renderWandK0;
const renderMeK = lazy(4, renderMeK0);
const renderClubK = renderMeK;
const renderChK = lazy(3, renderChK0);
const renderWandK = lazy(2, renderWandK0);
/* Coins: Missionen prüfen, Navigation, Seite und Startseiten-Kacheln aktualisieren */
/* W2 · Hauptlicht: Glanzstreifen läuft einmal ≈ 650 ms nach dem Einfallen der Überschrift (nicht bei „Weniger Bewegung“) */
function heroSheen() { setTimeout(() => { const g = $('#pg-entdecken .glow.l3'); if (!g || RM() || document.documentElement.classList.contains('q-rm')) return; if (!$(':scope > .gl-s', g)) g.insertAdjacentHTML('afterbegin', '<i class="gl-s" aria-hidden="true"></i>'); g.classList.add('sh'); setTimeout(() => g.classList.remove('sh'), 1000); }, 650); }
function kkSync() { kkCheck(); renderKKNav(); renderMeK(); renderWandK(); renderHomeMore(); }

/* ---------- Abos auf den Event-Bus ---------- */
function wireBus() {
  const bizR = () => { if (Biz.isOpen()) Biz.render(); };
  on('favs', () => { renderHeader(); syncCards(); pdBuySync(); inboxFavSales(); if ($('#dlgFav').open) renderFav(); if ($('#dlgSearch').open) renderSearch(); renderMeK(); });
  on('orders', () => { renderGrid(); renderMeK(); renderChK(); });
  on('orders', bizR);
  on('stock', () => { dirty(); renderGrid(); if (MX.made) renderMix(); });
  on('stock', bizR);
  on('products', () => { dirty(); gridSig = ''; renderGrid(); renderHome(); });
  on('settings', () => { renderSticker(); renderMeK(); renderChK(); if (MX.made) renderMix(); });
  on('settings', bizR);
  on('club', () => { renderMeK(); renderChK(); setTimeout(() => Reward.checkDue(), 140); });
  on('club', bizR);
  on('user', () => { renderMeK(); renderChK(); renderHdrAv(); if (user() && gateOn) gateClose(); });
  ['orders', 'club', 'user', 'favs'].forEach((ev) => on(ev, kkSync));
  ['settings', 'club', 'user', 'orders'].forEach((ev) => on(ev, renderHeroLive));
  ['products', 'stock', 'settings'].forEach((ev) => on(ev, renderHomeMore));
  /* H4 · Haptik: kurzer Tick beim Antippen einer Karte (nur mit Haptik-Schalter und ohne „Weniger Bewegung“, siehe buzz) */
  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('button.hm-card, .hm-p, .s-cat, .promo-ban button, .pc [data-open]')) buzz(6); }, { passive: true });
  /* Touch-Ripple: kurzer Lichtkreis an der Druckstelle */
  document.addEventListener('pointerdown', (e) => {
    if (RM() || e.button > 0) return;
    const h = e.target.closest('.btn, .bbtn:not(.hold), .ai-i button, .nt-i, .qa, .sp-add, .mrow2, .nx, .bz-nav button, .biz-bnav button, [data-per], .avs-p, .s-chip'); if (!h || h.disabled) return;
    const r = h.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, sp = document.createElement('span');
    sp.className = 'rpl'; sp.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    /* W1: Glow-Knöpfe nicht abschneiden (Halo liegt außen) – Welle läuft in der Glanz-Ebene */
    if (h.classList.contains('glow')) { let g = h.querySelector(':scope > .gl-s'); if (!g) { g = document.createElement('i'); g.className = 'gl-s'; g.setAttribute('aria-hidden', 'true'); h.prepend(g); } g.appendChild(sp); } else { h.classList.add('rpl-host'); h.appendChild(sp); } setTimeout(() => sp.remove(), 560);
  }, { passive: true });
  document.addEventListener('change', (e) => { if (e.target.id === 'avFile' || e.target.id === 'avFile2') { avFromFile(e.target.files[0]); e.target.value = ''; } });
  /* Theken-Einkauf angekommen: Kapsel, sobald nichts mehr offen ist (Seitenwechsel, Dialog zu, App wieder sichtbar, Sync) */
  const arrSoon = () => setTimeout(arrivalCheck, 380);
  on('club', arrSoon); document.addEventListener('close', arrSoon, true); document.addEventListener('visibilitychange', arrSoon);
  on('page', () => { arrSoon(); flushSoon(); if (Pager.cur() > 0 && !S.ui.hintSeen) { S.ui.hintSeen = true; save(); Hint.compact(); } setTimeout(stampWhenVisible, 80); if (Pager.cur() === 2) setTimeout(wkBadgeCheck, 350); });
}

/* ---------- Altersfreigabe (Selbstauskunft) – echte Prüfung erfolgt an der Theke ---------- */
async function ageGate(btn, then) {
  const k = await confirmDlg({ title: 'Nur ab 18 Jahren', html: `<p>Im Bereich <b>Vape</b> findest du nikotinhaltige Produkte und Zubehör. Bitte bestätige, dass du mindestens 18 Jahre alt bist.</p><p class="cfm-small">Verkauf nur im Laden nach Ausweiskontrolle. Ohne gültigen Ausweis keine Herausgabe. Vape-Produkte sind von Club-Stempeln, Coins, Punkte, Challenges und dem Mix Studio ausgeschlossen.</p>`, actions: [{ k: 'y', label: 'Ich bin 18 oder älter', cls: 'btn-k' }, { k: 'n', label: 'Zurück', cls: 'btn-g' }] });
  if (k !== 'y') return;
  S.ui.adult = true; save();
  if (then) { then(); return; }
  F.cat = 'vape'; $$('[data-cat]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.cat === 'vape'))); renderGrid(true);
  if (btn) btn.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: RM() ? 'auto' : 'smooth' });
}

/* ---------- Swipe-Hinweis auf Entdecken ---------- */
const Hint = (() => {
  let t1 = 0, t2 = 0, peeks = 0;
  const el = () => $('#swipeHint');
  /* Wer noch nie gewischt hat: Peek nach dem Erscheinen, danach höchstens zweimal bei Untätigkeit */
  function idlePeek(ms) {
    clearTimeout(t2); if (S.ui.hintSeen || peeks >= 3) return;
    t2 = setTimeout(() => { const hp = $('.page.p-home'); /* H4: nur oben auf der Startseite – nicht mitten im Lesen/Scrollen (sonst Ruckler beim ersten Malen der Shop-Seite) */
      if (!document.documentElement.classList.contains('gated') && Pager.cur() === 0 && !S.ui.hintSeen && (!hp || hp.scrollTop < 40) && Pager.peek()) { peeks++; const h = el(); if (h) { h.classList.remove('demo'); void h.offsetWidth; h.classList.add('demo'); } } idlePeek(7000); }, ms);
  }
  function init() {
    const h = el(); if (!h) return;
    h.classList.toggle('compact', !!S.ui.hintSeen);
    clearTimeout(t1);
    t1 = setTimeout(() => { h.classList.add('in'); if (!S.ui.hintSeen && !RM()) h.classList.add('demo'); }, RM() ? 0 : 900);
    if (!S.ui.hintSeen && !RM()) { idlePeek(3600); ['pointerdown', 'keydown', 'wheel', 'scroll'].forEach((ev) => addEventListener(ev, () => { if (!S.ui.hintSeen) idlePeek(7000); }, { passive: true, capture: true })); }
  }
  function compact() { clearTimeout(t2); const h = el(); if (h) { h.classList.remove('demo'); h.classList.add('compact'); } }
  return { init, compact };
})();
/* Unsichtbarer Tab: Animationen & Canvas pausieren */
function wireVis() {
  document.addEventListener('visibilitychange', () => document.documentElement.classList.toggle('paused', document.visibilityState !== 'visible'));
}

/* ---------- Klicks (Event-Delegation) ---------- */
function goPage(name) {
  if (name === 'so-gehts') { openHow(); return; }
  if (name === 'mix') { if (LZ.dirty.delete(1)) LZF[1](); const openM = $$('dialog[open]').filter((d) => d.id !== 'dlgBiz' && d.id !== 'dlgMix'), go = () => openDlg($('#dlgMix')); if (openM.length) { openM.forEach((d) => closeDlg(d)); setTimeout(go, RM() ? 0 : 240); } else go(); return; }
  const i = pageIdx(name); if (i < 0) return;
  const openD = $$('dialog[open]').filter((d) => d.id !== 'dlgBiz');
  if (openD.length) { openD.forEach((d) => closeDlg(d)); setTimeout(() => Pager.go(i), RM() ? 0 : 240); } else Pager.go(i);
}
function wireClicks() {
  document.addEventListener('click', (e) => {
    /* IA · Tipp-Animation fürs Icon (neu starten bei jedem Tipp) */
    { const ib = e.target.closest && e.target.closest('.hb, .bagbtn, .pm-r, .pm-card, .pe-tab, .pe-act, .nav-it, .pm-out');
      if (ib) { ib.classList.remove('ic-pop'); requestAnimationFrame(() => ib.classList.add('ic-pop')); clearTimeout(ib._icT); ib._icT = setTimeout(() => ib.classList.remove('ic-pop'), 900); } }
    const c = (s) => e.target.closest(s); let b;
    if (c('#dlgBiz') && !c('[data-pres]') && !c('[data-reset]')) return;   // eigener Handler
    if ((b = c('#logoTop'))) { e.preventDefault(); goPage('entdecken'); return; }
    if (kkClick(e)) return;
    if (wkClick(e)) return;
    if (c('[data-me-join]')) { openAuth('reg', () => Pager.go(4)); return; }
    if ((b = c('[data-kktab-go]'))) S.ui.kkTab = b.dataset.kktabGo;
    if ((b = c('[data-go]'))) { goPage(b.dataset.go); return; }
    if ((b = c('[data-sdel]'))) { S.searchHist = S.searchHist.filter((x) => x !== b.dataset.sdel); save(); renderSearch(); return; }
    if ((b = c('[data-scat]'))) { const id = b.dataset.scat; closeDlg($('#dlgSearch')); F.q = ''; F.cat = id; setTimeout(() => { renderCats(); gridSig = ''; renderGrid(true); Pager.go(1); }, RM() ? 0 : 200); return; }
    if ((b = c('[data-sfc]'))) { SR.cat = b.dataset.sfc; renderSearch(); return; }
    if (c('#sqClr')) { $('#sq').value = ''; renderSearch(); $('#sq').focus({ preventScroll: true }); return; }
    if (c('#sqMic')) { voiceSearch(); return; }
    if ((b = c('[data-sopen]')) && !c('[data-add]')) { remember($('#sq').value); const id = b.dataset.sopen; closeDlg($('#dlgSearch'), () => openProduct(id)); return; }
    if ((b = c('[data-open]'))) { const id = b.dataset.open; if (c('#dlgFav')) { closeDlg($('#dlgFav'), () => openProduct(id)); return; } openProduct(id, b); return; }
    if ((b = c('[data-rel]'))) { openProduct(b.dataset.rel); return; }
    /* Herz in Suche/Vorschlägen = Like an/aus (nichts wird bestellt) */
    if ((b = c('[data-add]'))) { const id = b.dataset.add, p = prod(id); if (!p) return; const on = toggleFav(id); b.setAttribute('aria-pressed', String(on)); likeFx(b, on); toast(on ? p.name + ' ist jetzt Favorit' : p.name + ' aus Favoriten entfernt', 'heart', on ? { label: 'Ansehen', fn: openFav } : { label: 'Zurück', fn: () => addFav(id) }); return; }
    if ((b = c('[data-funlike]'))) { const id = b.dataset.funlike, p = prod(id); if (!p) return; const tile = b.closest('.fv-t'), go = () => { toggleFav(id); toast(p.name + ' aus Favoriten entfernt', 'heart', { label: 'Zurück', fn: () => addFav(id) }); }; buzz(8); if (tile && !RM()) { tile.classList.add('out'); setTimeout(go, 220); } else go(); return; }
    if ((b = c('[data-fvcat]'))) { FV.cat = b.dataset.fvcat; renderFav(); return; }
    if (c('[data-favopen]')) { closeDlg($('#dlgProd'), openFav); return; }
    if (c('[data-favshare]')) { shareFav(); return; }
    if ((b = c('[data-fav]'))) { const id = b.dataset.fav, added = toggleFav(id), p = prod(id); $$(`[data-fav="${id}"]`).forEach((x) => x.setAttribute('aria-pressed', String(added))); likeFx(b, added); toast(added ? p.name + ' ist jetzt Favorit' : p.name + ' aus Favoriten entfernt', 'heart', added ? { label: 'Ansehen', fn: openFav } : { label: 'Zurück', fn: () => addFav(id) }); return; }
    if ((b = c('[data-cat]'))) { if (F.cat === b.dataset.cat) return; F.cat = b.dataset.cat; $$('[data-cat]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); b.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: RM() ? 'auto' : 'smooth' }); renderGrid(true); return; }
    if ((b = c('#btnSearch, #shopSearch'))) { openSearch(b); return; }
    if (c('#btnFilter')) { renderFilter(); openDlg($('#dlgFilter')); return; }
    if (c('#btnFavs') || c('#meFavs') || c('#btnBag')) { if ($('#dlgBiz').open) return; openFav(); return; }
    if ((b = c('[data-fc]'))) { F.country = b.dataset.fc; renderFilter(); renderGrid(true); return; }
    if ((b = c('[data-fs]'))) { F.sort = b.dataset.fs; $('#fSort').value = F.sort; renderFilter(); renderGrid(true); return; }
    if (c('#fStock')) { F.inStock = !F.inStock; renderFilter(); renderGrid(true); return; }
    if (c('#fReset')) { Object.assign(F, { max: 0, country: '', inStock: false, sort: 'feat' }); $('#fSort').value = 'feat'; renderFilter(); renderGrid(true); return; }
    if (c('[data-freset]')) { resetFilters(); return; }
    /* Mix Studio */
    if ((b = c('[data-mood]'))) { const m = MOODS.find((x) => x.id === b.dataset.mood); if (!m) return; Object.assign(MX, { mood: m.id, fl: m.fl.slice(), budget: m.budget, lines: MX.lines.filter((l) => l.lock) }); renderMixCtl(); buildMix(); renderMix(); const n = $(`[data-mood="${m.id}"]`); if (n) n.focus({ preventScroll: true }); if (mixLines().length) { const r = $('#mxRes'); if (r && !desk()) r.scrollIntoView({ block: 'nearest', behavior: RM() ? 'auto' : 'smooth' }); announce('Mix erstellt: ' + MX.name + ', ' + eur(mixTot().total)); } return; }
    if ((b = c('[data-fl]'))) { MX.mood = ''; const f = b.dataset.fl; if (f === 'surprise') MX.fl = MX.fl.includes('surprise') ? [] : ['surprise']; else { MX.fl = MX.fl.filter((x) => x !== 'surprise'); MX.fl = MX.fl.includes(f) ? MX.fl.filter((x) => x !== f) : MX.fl.concat(f); } renderMixCtl(); keepFocus($('#mxFlavor'), () => {}); const n = $(`[data-fl="${f}"]`); if (n) n.focus({ preventScroll: true }); return; }
    if ((b = c('[data-bq]'))) { MX.budget = int(b.dataset.bq); renderMixCtl(); const n = $(`[data-bq="${MX.budget}"]`); if (n) n.focus({ preventScroll: true }); if (MX.made) { buildMix(); renderMix(); } return; }
    if (c('#mxGo')) { if (!MX.fl.length) { toast('Wähl mindestens einen Geschmack.', 'info'); return; } buildMix(); renderMix(); if (!mixLines().length) toast('Für dieses Budget passt gerade nichts – erhöhe es ein wenig.', 'info'); else { const r = $('#mxRes'); if (r && !desk()) r.scrollIntoView({ block: 'nearest', behavior: RM() ? 'auto' : 'smooth' }); announce('Mix erstellt: ' + MX.name + ', ' + eur(mixTot().total)); } return; }
    if ((b = c('[data-mx]'))) { const [k, i] = b.dataset.mx.split('|'); mixEdit(k, int(i)); const n = $(`[data-mx="${b.dataset.mx}"]`); if (n) n.focus({ preventScroll: true }); return; }
    if (c('#mxAgain')) { buildMix(); renderMix(); return; }
    if (c('#mxShare')) { shareMix(); return; }
    if (c('#mxSave')) { if (S.mixes.length >= 8) S.mixes.pop(); S.mixes.unshift({ name: MX.name, sub: MX.sub, budget: MX.budget, fl: MX.fl.slice(), mood: MX.mood, lines: MX.lines.map((l) => ({ id: l.id, qty: l.qty })), at: Date.now() }); commit('mixes'); renderSaved(); toast('Mix gespeichert · „' + MX.name + '“', 'save'); return; }
    if (c('#mxTake')) { const L = mixLines(); if (!L.length) return; L.forEach((l) => addFav(l.id)); toast(MX.name + ': alle Produkte sind jetzt Favoriten.', 'heart', { label: 'Ansehen', fn: openFav }); bump(); return; }
    if ((b = c('[data-mload]'))) { const m = S.mixes[int(b.dataset.mload)]; if (!m) return; Object.assign(MX, { budget: m.budget, fl: m.fl || MX.fl, mood: m.mood || '', lines: m.lines.filter((l) => prod(l.id)).map((l) => ({ id: l.id, qty: l.qty, lock: false })), made: true, name: m.name, sub: m.sub || '' }); renderMixCtl(); renderMix(); toast('„' + m.name + '“ geladen', 'save'); return; }
    if ((b = c('[data-mdel]'))) { S.mixes.splice(int(b.dataset.mdel), 1); commit('mixes'); renderSaved(); renderMeK(); return; }
    /* Club & Profil */
    if (c('[data-rw-open]')) { Reward.openPicker(); return; }
    if (c('[data-rw-code]')) { Reward.showCode(); return; }
    if ((b = c('[data-vit]'))) { wkBadgeInfo(b.dataset.vit); return; }
    if ((b = c('[data-vit-all]'))) { S.ui.vitAll = !S.ui.vitAll; const g = $('#vitG'); if (g) g.classList.toggle('all', S.ui.vitAll); b.setAttribute('aria-expanded', String(S.ui.vitAll)); $('span', b).textContent = S.ui.vitAll ? 'Weniger zeigen' : 'Alle ' + Object.keys(WK_BADGES).length + ' Abzeichen ansehen'; if (S.ui.vitAll) { const n = $('#vitG .vit-b:nth-child(7)'); if (n) n.focus({ preventScroll: true }); } return; }
    if ((b = c('[data-hcat]'))) { F.q = ''; F.cat = b.dataset.hcat; renderCats(); gridSig = ''; renderGrid(true); Pager.go(1); return; }
    if ((b = c('[data-vote]'))) { S.votes[POLL.id] = S.votes[POLL.id] === b.dataset.vote ? undefined : b.dataset.vote; commit('vote'); renderVote(); const n = $(`[data-vote="${b.dataset.vote}"]`); if (n) n.focus({ preventScroll: true }); return; }
    if ((b = c('[data-rail]'))) { const r = b.closest('.hm-sec').querySelector('.hm-rail'); if (r) r.scrollBy({ left: +b.dataset.rail * Math.max(160, r.clientWidth * .8), behavior: RM() ? 'auto' : 'smooth' }); return; }
    if (c('[data-pwa]')) { PWA.install(); return; }
    if (c('[data-pwa-hide]')) { S.ui.pwaHide = true; save(); renderHomeMore(); toast('Ausgeblendet. Installieren geht jederzeit im Profil.', 'info'); return; }
    if (c('[data-cscan]')) { if (!user()) { toast('Erst die Club-Karte holen – kostenlos anmelden.', 'info'); openAuth('login', () => CScan.show()); return; } CScan.show(); return; }
    if (c('[data-open-loc]')) { renderLoc(); openDlg($('#dlgLoc')); return; }
    if ((b = c('[data-uset]'))) { const k = b.dataset.uset; S.ui[k] = !S.ui[k]; save(); b.setAttribute('aria-checked', String(S.ui[k])); if (k === 'rm') document.documentElement.classList.toggle('rm', S.ui.rm); if (k === 'haptic' && S.ui.haptic && navigator.vibrate) navigator.vibrate(12); return; }
    if (c('[data-contact]')) { openContact(); return; }
    if ((b = c('[data-pf-clear]'))) { pfClear(b.dataset.pfClear); return; }
    if (c('[data-tour]')) { tourOpen(); return; }
    if (c('[data-ex-off]')) { S.ui.exOff = 1; save(); renderMe(); return; }
    if (c('#btnBell') || c('[data-ib-open]')) { openInbox(); return; }
    if (c('#dlgInbox') && inboxClick(c)) return;
    if ((b = c('[data-faq]'))) { if (b.closest('#dlgInbox')) closeDlg($('#dlgInbox')); openFaq(b.dataset.faq); return; }
    if (c('[data-ib-how]')) { closeDlg($('#dlgInbox')); openHow(); return; }
    if ((b = c('[data-ib-go]'))) { closeDlg($('#dlgInbox')); Pager.go(+b.dataset.ibGo); return; }
    if (c('#hdrAv')) { buzz(6); openPm(); return; }
    if (c('#dlgPm') && pmClick(c)) return;
    if (c('[data-av-edit]')) { PE.tab = 'bild'; PE.crop = null; renderAvSheet(); openDlg($('#dlgAv')); return; }
    if (c('#dlgAv') && peClick(c)) return;
    if ((b = c('[data-avp]'))) { const i = +b.dataset.avp; setAv(i < 0 ? null : { t: 'p', i }); return; }
    if (c('#meLogin')) { openAuth('login', () => Pager.go(4)); return; }
    if (c('#meLogout') && REAL) { clubLogout(); return; }
    if (c('#meDel')) { clubDelete(); return; }
    if ((b = c('[data-gate]'))) { openAuth(b.dataset.gate, () => Pager.go(4)); return; }
    if (c('#meLogout')) { S.session = null; commit('user'); renderHdrAv(); $$('dialog[open]').forEach((d) => d.id !== 'dlgBiz' && closeDlg(d)); gateOpen(); toast('Abgemeldet. Bis bald im Club!', 'logout'); return; }
    /* Suche */
    if ((b = c('[data-sq]'))) { $('#sq').value = b.dataset.sq; renderSearch(); $('#sq').focus({ preventScroll: true }); return; }
    if (c('[data-sclear]')) { S.searchHist = []; save(); renderSearch(); $('#sq').focus({ preventScroll: true }); return; }
    if ((b = c('[data-sall]'))) { applySearch(b.dataset.sall); return; }
    /* Händler & Präsentation */
    if (c('[data-biz-open]')) { openBiz(); return; }
    if (c('[data-pres]')) { openPres(); return; }
    if (c('[data-reset]')) { askReset(); return; }
    if ((b = c('[data-sc]'))) { runScenario(b.dataset.sc); return; }
    if (c('[data-demo-end]')) { endDemo(); return; }
    /* Anmeldung */
    if ((b = c('[data-switch]'))) { setMode(b.dataset.switch); return; }
    if ((b = c('[data-eye]'))) { const i = $('#' + b.dataset.eye), sh = i.type === 'password'; i.type = sh ? 'text' : 'password'; b.setAttribute('aria-pressed', String(sh)); b.setAttribute('aria-label', sh ? 'Passwort verbergen' : 'Passwort anzeigen'); return; }
    if ((b = c('#demoLogin'))) { demoLogin(b); return; }
    if ((b = c('#demoAdmin'))) { closeDlg($('#dlgAuth')); Liq.stop(); setTimeout(() => openBiz(), 260); return; }
    if (c('#celeGo')) { if (celeDone) celeDone(); return; }
  });
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'sq') scheduleSearch();
    else if (t.id === 'budRange') { MX.budget = int(t.value); renderMixCtl(); }
    else if (t.id === 'fMax') { F.max = int(t.value); const mx = int(t.max); t.style.setProperty('--v', ((F.max - 200) / (mx - 200) * 100).toFixed(1) + '%'); $('#fMaxV').textContent = eur(F.max); if (F.max >= mx) F.max = 0; renderGrid(); $('#fApply').textContent = filtered().length + ' Ergebnisse zeigen'; }
    else if (t.id === 'rgPw') pwMeter();
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'fSort') { F.sort = e.target.value; renderGrid(true); }
    if (e.target.id === 'budRange' && MX.made) { buildMix(); renderMix(); }
  });
  document.addEventListener('keydown', (e) => { if (e.target.id === 'sq') searchKey(e); });
  document.addEventListener('submit', (e) => {
    const f = e.target; if (f.closest('#dlgBiz')) return;
    if (kkSubmit(e)) return;
    if (peSubmit(e)) return;
    e.preventDefault();
    if (f.id === 'formLogin') doLogin(e); else if (f.id === 'formReg') doReg(e);
  });
  $('#dlgAuth').addEventListener('close', () => Liq.stop());
  addEventListener('resize', () => { if ($('#dlgAuth').open) Liq.redraw(); }, { passive: true });
  /* Sticky-Toolbar im Shop */
  const sp = $('#pg-shop'); sp.addEventListener('scroll', () => $('#shopTop').classList.toggle('stuck', sp.scrollTop > 90), { passive: true });
}
function applySearch(q) {
  q = String(q || '').trim(); remember(q); F.q = q;
  closeDlg($('#dlgSearch'));
  setTimeout(() => { Pager.go(1); renderGrid(true); const g = $('#pg-shop'); if (g.scrollTop > 200) g.scrollTo({ top: 0 }); }, RM() ? 0 : 200);
  if (q) toast(searchList(q).length + ' Treffer für „' + q + '“', 'search');
}

/* ==========================================================================
   PRÄSENTATIONSMODUS · reproduzierbare Szenarien
   ========================================================================== */
const SC = [
  ['1', 'Einkauf an der Theke buchen', 'Club-Karte scannen, Betrag eintippen – Stempel, Coins und Punkte landen sofort beim Kunden.'],
  ['2', 'Sechsten Stempel erleben', 'Darius steht auf 5/6. Ein Einkauf an der Theke – dann startet die Feier unter „Ich“.'],
  ['3', 'Gratis-Snack einlösen', 'Kunde wählt seinen Wunsch und zeigt den Code – der Laden löst an der Theke ein.'],
  ['4', 'Produktpreis live ändern', 'Neuer Preis ist sofort im Sortiment sichtbar.'],
  ['5', 'Challenge: Der stinkendste Fisch', 'Darius fragt Surströmming an, der Laden trägt den Sieg ein – Punkte, Abzeichen, Wand.'],
  ['6', 'Wand-Bildschirm', 'Die Bestenliste groß für den Fernseher im Laden – mit Theken-QR zum Scannen.']
];
const SC_ALIAS = { A: '1', B: '2', C: '5', D: '4', E: '6' };
const scDone = new Set();
const DEMO_KEY = KEY + '.demo';
/* Live-Demo: Ausgangslage sichern – alle Szenarien laufen auf einer Kopie, „Beenden“ stellt sie wieder her */
function startDemo() {
  if (S.demo) return;
  const snap = JSON.parse(JSON.stringify(S)); snap.demo = null;
  Store.set(DEMO_KEY, snap); S.demo = { at: Date.now() }; save();
}
function restoreDemo(end) {
  const snap = Store.get(DEMO_KEY); if (!snap) return false;
  const keepUi = Object.assign({}, S.ui);
  S = validate(snap); S.ui = Object.assign(S.ui, { page: keepUi.page, rm: keepUi.rm, haptic: keepUi.haptic, hintSeen: keepUi.hintSeen });
  if (!end) S.demo = { at: Date.now() }; else Store.del(DEMO_KEY);
  dirty(); invalidateCust(); gridSig = ''; scDone.clear(); DEMO.await = null;
  save(); if (Biz.isOpen()) Biz.close(); renderAll();
  return true;
}
function endDemo() {
  closeDlg($('#dlgPres'));
  if (restoreDemo(true)) toast('Live-Demo beendet · Ausgangsdaten wiederhergestellt.', 'refresh'); else { S.demo = null; save(); }
}
function openPres() {
  startDemo();
  $('#presTitle').textContent = 'Live-Demo';
  $('#presBody').innerHTML = `<p class="pres-live"><i></i>Live-Demo läuft · Änderungen betreffen nur die Demo-Kopie</p><div class="sc-list">${SC.map(([k, t, s]) => `<button class="sc${scDone.has(k) ? ' done' : ''}" type="button" data-sc="${k}"><i>${k}</i><span><b>${t}</b><small>${s}</small></span>${ICON.play}</button>`).join('')}
    <button class="sc sc-alt" type="button" data-sc="X"><i>${SPARK4}</i><span><b>Celebration erneut ansehen</b><small>Spielt nur die Animation – keine Stempel, keine Prämie.</small></span>${ICON.play}</button>
    <button class="sc sc-alt" type="button" data-sc="R"><i style="background:#FFB4C0">${ICON.refresh.replace('<svg', '<svg width="20" height="20"')}</i><span><b>Demo-Daten zurücksetzen</b><small>Stellt den Stand vom Demo-Start wieder her.</small></span>${ICON.chevR}</button></div>
    <div class="pres-foot"><button class="btn btn-g btn-wide" type="button" data-demo-end>Live-Demo beenden</button></div>
    <p class="pres-note">Empfohlen: 1 → 2 → 3 → 4 → 5 → 6. Demo · auf diesem Gerät – keine echten Einkäufe, keine Kundendaten.</p>`;
  openDlg($('#dlgPres'));
}
const DEMO = { await: null };
const wait = (ms) => new Promise((r) => setTimeout(r, RM() ? Math.min(ms, 60) : ms));
let scBusy = false;
async function runScenario(k) {
  if (scBusy) return; scBusy = true;
  try {
    closeDlg($('#dlgPres')); await wait(260);
    k = SC_ALIAS[k] || k;
    if (['1', '2', '5', '6'].includes(k)) await loadBiz();
    if (k === 'R') { if (restoreDemo(false)) toast('Demo-Daten zurückgesetzt.', 'refresh'); else { scBusy = false; askReset(); return; } }
    if (k === 'X') { if (Biz.isOpen()) { Biz.close(); await wait(400); } Reward.play({ replay: true }); }
    if (k === '1') {
      Biz.open(); Biz.go('theke'); await wait(500);
      const r = bookBuy({ custId: 'c-leon', amount: 1840, ex: 0, src: 'pres', who: 'Präsentation' });
      commit('orders', 'club', 'stock'); Biz.render(); Biz.toast('Einkauf ' + r.order.code + ' · Leon · ' + eur(1840) + (r.stamped ? ' · +1 Stempel' : ''), 'check');
    }
    if (k === '2') {
      const d = custRef(S.me); d.stamps = 5;
      S.vouchers.filter((v) => v.cust === S.me && v.status !== 'redeemed').forEach((v) => { v.status = 'redeemed'; v.src = v.src + '·demo'; });
      S.orders.forEach((o) => { if (o.cust === S.me && o.stamp && sameDay(o.createdAt, Date.now())) o.createdAt -= 864e5; });
      addLog('Live-Demo: ' + d.name + ' auf 5/6 gesetzt'); invalidateCust(); commit('club');
      Biz.open(); Biz.go('theke'); await wait(700); Biz.toast('Darius zeigt seine Club-Karte · 5/6', 'star'); await wait(1300);
      bookBuy({ custId: S.me, lines: [{ id: 'peach-rings', qty: 2 }, { id: 'melon-soda', qty: 1 }, { id: 'corn-bites', qty: 1 }, { id: 'sour-ribbons', qty: 1 }], src: 'pres', who: 'Präsentation' });
      commit('orders', 'club', 'stock'); Biz.render(); await wait(1100); Biz.close(); await wait(450); Pager.go(4);
    }
    if (k === '3') {
      if (!openVoucher()) { const v = issueVoucher(S.me, 'demo-' + Date.now()); if (v) v.celebrated = true; custRef(S.me).stamps = S.settings.stampsReq; invalidateCust(); commit('club'); }
      if (Biz.isOpen()) { Biz.close(); await wait(400); }
      goPage('ich'); await wait(560); Reward.openPicker();
    }
    if (k === '4') {
      const id = 'melon-soda', p = prod(id), base0 = CATALOG.find((x) => x.id === id).priceInCents, np = p.list === 279 ? base0 : 279; setProd(id, { priceInCents: np }); addLog('Präsentation: Preis ' + p.name + ' ' + eur(p.priceInCents) + ' → ' + eur(np));
      commit('products', 'stock', 'cart'); if (Biz.isOpen()) { Biz.close(); await wait(400); }
      F.cat = 'all'; F.q = ''; renderCats(); gridSig = ''; renderGrid(); Pager.go(1); await wait(600);
      const el = $(`#grid .pc[data-id="${id}"]`); if (el) { el.scrollIntoView({ block: 'center', behavior: RM() ? 'auto' : 'smooth' }); await wait(450); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); sparks(el, 9); }
      toast(p.name + ' jetzt ' + eur(np) + ' (vorher ' + eur(p.list) + ')', 'tag');
    }
    if (k === '5') {
      if (Biz.isOpen()) { Biz.close(); await wait(400); }
      const ch = WK_CH.find((c) => c.id === 'surstroemming'); delete S.wk.ch[ch.id];
      if (!wkUnlock(ch).ok) { custRef(S.me).stamps = Math.max(1, me().stamps); invalidateCust(); }
      goPage('challenges'); await wait(700); wkRequest(ch.id); await wait(900);
      Biz.open(); Biz.go('theke'); await wait(1200); wkResult(ch.id, true, 0, 'Präsentation'); commit('club'); Biz.render(); Biz.toast('Sieg eingetragen · Abzeichen „Eiserne Nase“ für Darius', 'trophy'); await wait(1400);
      Biz.close(); await wait(450); goPage('wand');
    }
    if (k === '6') { Biz.open(); Biz.wall(); }
    scDone.add(k);
  } catch (e) { toast('Szenario nicht möglich: ' + (String(e.message).startsWith('stock') ? 'Bestand reicht nicht – bitte Demo zurücksetzen.' : e.message), 'info'); }
  scBusy = false;
}
async function askReset() {
  const k = await confirmDlg({ title: 'Demo zurücksetzen?', html: '<p>Einkäufe, Bestand, Stempel, Punkte, Challenges, Preise, Einstellungen und Mixe gehen auf den Ausgangszustand. Angelegte Demo-Konten bleiben erhalten.</p>', actions: [{ k: 'y', label: 'Zurücksetzen', cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] });
  if (k === 'y') resetDemo();
}
function resetDemo() {
  const keep = { users: S.users, session: S.session, ui: Object.assign({}, S.ui, { page: 0 }) };
  S = Object.assign(defaults(), keep); Store.del(DEMO_KEY); dirty(); invalidateCust(); gridSig = ''; scDone.clear(); DEMO.await = null;
  Object.assign(MX, { fl: ['sweet'], budget: 1500, lines: [], made: false, name: '', sub: '', mood: '' });
  Object.assign(F, { cat: 'all', q: '', max: 0, country: '', sort: 'feat', inStock: false }); $('#fSort').value = 'feat';
  save();
  if (Biz.isOpen()) Biz.close();
  $$('dialog[open]').forEach((d) => d.id !== 'dlgBiz' && closeDlg(d));
  renderAll(); Pager.go(0);
  toast('Demo zurückgesetzt.', 'refresh');
}
function renderAll() { renderHome(); renderHomeMore(); renderCats(); renderGrid(true); renderMixCtl(); renderMix(); renderKKNav(); renderWand(); renderChallenges(); renderClub(); renderMe(); renderHeader(); if (Biz.isOpen()) Biz.render(); }

/* ---------- Tab-Synchronisation ohne Schleifen ---------- */
function wireSync() {
  addEventListener('storage', (e) => {
    if (e.key !== KEY || !e.newValue) return;
    let n; try { n = JSON.parse(e.newValue); } catch (er) { return; }
    const page = S.ui.page; S = validate(n); S.ui.page = page; dirty(); invalidateCust(); gridSig = '';
    syncIn = true;
    try { renderHeader(); renderGrid(); renderClub(); renderMe(); renderWand(); renderChallenges(); renderSticker(); if (MX.made) renderMix(); if (Biz.isOpen()) Biz.render(); CScan.sync(); renderHdrAv(); renderBell(); renderKKNav(); if (!user() && !gateOn) gateOpen(); else if (user() && gateOn) gateClose(); } finally { syncIn = false; }
  });
}

/* ==========================================================================
   SELBSTTEST · läuft in einer Sandbox-Kopie, verändert nichts
   ========================================================================== */
function selfTest() {
  const snap = JSON.stringify(S), mxSnap = JSON.stringify(MX), wasSb = sandbox; sandbox = true;
  const res = []; const ok = (n, c, info) => res.push({ n, ok: !!c, info });
  if (!BizX) { sandbox = wasSb; ok('Händlerbereich geladen (vorher DD.loadBiz())', false); return res; }
  try {
    S = validate(JSON.parse(JSON.stringify(defaults()))); dirty(); invalidateCust();
    const t = price([{ qty: 5, price: 300, dep: 25 }]); ok('Preis: Pfand addiert, kein Rabatt mehr', t.total === 1625 && t.dep === 125 && t.eligible === 1500 && !('discount' in t));
    ok('Preis: Vape zählt zum Preis, nie zu Stempel/Coins', (() => { const x = price([{ qty: 1, price: 1000, dep: 0 }, { qty: 1, price: 1999, dep: 0, ex: true }]); return x.total === 2999 && x.eligible === 1000; })());
    ok('Seed: EK-4831 = Einkauf von Max, abgeschlossen', order('EK-4831') && order('EK-4831').status === 'done' && order('EK-4831').cust === 'c-max');
    ok('Abholsystem entfernt: keine offenen Bestellungen, keine Tüte', S.orders.every((o) => o.status === 'done') && !('cart' in S) && !('reward' in S) && !$('#dlgCart'));
    /* Favoriten = Likes: kein Mengenwähler, keine Bestellung, kein Bestand */
    { S.favs = [];
      ok('Favoriten: Herz an', toggleFav('melon-soda') === true && S.favs.includes('melon-soda'));
      ok('Favoriten: Herz aus', toggleFav('melon-soda') === false && !S.favs.includes('melon-soda'));
      ok('Favoriten: doppeltes Liken bleibt ein Eintrag', addFav('melon-soda') && !addFav('melon-soda') && S.favs.filter((x) => x === 'melon-soda').length === 1);
      addFav('peach-rings'); ok('Favoriten: neueste zuerst', S.favs[0] === 'peach-rings' && favList().length === 2);
      const st0 = prod('melon-soda').stock; ok('Favoriten buchen keinen Bestand und reservieren nichts', prod('melon-soda').stock === st0 && !S.orders.some((o) => o.status !== 'done'));
      ok('Favoriten: kein Mengenwähler mehr', !('favQ' in S) && !/data-pdq|qstep/.test(pdBuyHTML(prod('melon-soda'))));
      { const ib0 = S.inbox.slice(), n0 = S.inbox.length;
        ok('Glocke: gleiche Meldung mit Schlüssel nur einmal', inboxAdd('Test A', 'heart', { key: 'tk1' }) === true && inboxAdd('Test B', 'heart', { key: 'tk1' }) === false && S.inbox.length === n0 + 1);
        ok('Glocke: Favoriten-Meldung springt zu den Favoriten', ibGo(S.inbox[0]) === 'fav' && ibCat({ ic: 'trophy' }) === 'ch' && ibGo({ ic: 'gift' }) === 'ich');
        ok('Glocke: Tages-Gruppen', ibDay(Date.now()) === 'Heute' && ibDay(Date.now() - 864e5 * 10) === 'Früher');
        S.inbox = ib0; }
      ok('Kunden-Karte zeigt keinen Bestand',!/Nur noch|Ausverkauft|verfügbar/.test(card(prod('melon-soda'), 0))); }
    ok('Verfügbar = Bestand (keine Reservierung)', avail('melon-soda') === prod('melon-soda').stock);
    ok('Migration: alte offene Abholung fällt weg, reservierter Gutschein wird frei', (() => { const x = validate(Object.assign(defaults(), { cart: [{ id: 'melon-soda', qty: 2 }], reward: 'peach-rings', orders: [{ id: 'SD-1', code: 'SD-1', lines: [], status: 'ready', totals: {} }, order('EK-4830')], vouchers: [{ id: 'RW-1', cust: 'c-mia', status: 'reserved', order: 'SD-1' }] })); return x.orders.length === 1 && x.vouchers[0].status === 'available' && !('cart' in x) && !('reward' in x); })());
    const s0 = prod('peach-rings').stock, st0 = S.cust.find((c) => c.id === 'c-max').stamps;
    S.orders.forEach((o) => { o.createdAt -= 2 * 864e5; });
    const b1 = bookBuy({ custId: 'c-max', lines: [{ id: 'peach-rings', qty: 2 }, { id: 'sour-ribbons', qty: 3 }] });
    ok('Einkauf mit Positionen bucht Bestand ab', prod('peach-rings').stock === s0 - 2);
    ok('Einkauf ≥ Mindestwert: genau 1 Stempel', b1.stamped && S.cust.find((c) => c.id === 'c-max').stamps === st0 + 1);
    const b2 = bookBuy({ custId: 'c-max', amount: 2500 });
    ok('Zweiter Einkauf am selben Tag: kein weiterer Stempel', !b2.stamped && S.cust.find((c) => c.id === 'c-max').stamps === st0 + 1);
    ok('Erneutes Verbuchen ohne Wirkung', !complete(b1.order) && prod('peach-rings').stock === s0 - 2);
    const l0 = S.cust.find((c) => c.id === 'c-leon').stamps; const b3 = bookBuy({ custId: 'c-leon', amount: 999 });
    ok('Kein Stempel unter 10 € Warenwert', !b3.stamped && S.cust.find((c) => c.id === 'c-leon').stamps === l0);
    const b4 = bookBuy({ custId: 'c-leon', amount: 3000, ex: 2500 });
    ok('Vape-Anteil zählt nicht zum Stempel', !b4.stamped && b4.order.totals.eligible === 500);
    let thr = false; try { bookBuy({ custId: 'c-leon', amount: 0 }); } catch (e) { thr = true; } ok('Einkauf ohne Betrag verhindert', thr);
    let thr2 = false; try { bookBuy({ custId: 'niemand', amount: 1500 }); } catch (e) { thr2 = true; } ok('Einkauf ohne Club-Mitglied verhindert', thr2);
    const dz = custRef('c-darius'); dz.stamps = 5; S.vouchers = S.vouchers.filter((v) => v.cust !== 'c-darius');
    ok('Ohne Gutschein kein Wunsch-Snack', !wishReward('peach-rings'));
    const r0 = wkRuhm(), b5 = bookBuy({ custId: 'c-darius', lines: [{ id: 'chili-crunch', qty: 2 }, { id: 'melon-soda', qty: 2 }] });
    const vs = () => S.vouchers.filter((v) => v.cust === 'c-darius');
    ok('5→6: genau ein Gutschein', b5.stamped && vs().length === 1 && vs()[0].status === 'available' && dz.stamps === 6, vs().length);
    { const d1 = wkRuhm() - r0, bp = S.wk.led.filter((e) => e.k === 'buy' && e.ref === b5.order.id).reduce((x, e) => x + e.p, 0);
      ok('Punkte: Einkauf nach Treppe, volle Karte +50 (einmalig)', bp > 0 && bp <= buyPts(b5.order.totals.eligible) && d1 === bp + 50 && (wkOnBuy(b5.order), wkOnCard(vs()[0]), wkRuhm() - r0 === d1), d1); }
    complete(b5.order); ok('Doppeltes Verbuchen: kein zweiter Gutschein', vs().length === 1);
    ok('Feier-Stufen nach Warenwert 10/25/40 €', fxTier(999) === 0 && fxTier(1000) === 1 && fxTier(2499) === 1 && fxTier(2500) === 2 && fxTier(4000) === 3 && FX_TIER[3] === 'Gold-Krone');
    ok('Punkte-Treppe: 20 · ab 25 € 200 · ab 40 € 400', buyPts(0) === 0 && buyPts(950) === 20 && buyPts(2490) === 20 && buyPts(2500) === 200 && buyPts(4000) === 400);
    { const g = nextGoal(1950), g0 = nextGoal(450), gs = nextGoal(450, true), gt = nextGoal(5000);
      ok('Nächstes Ziel: 19,50 € → noch 5,50 € bis 25 € für 200 statt 20 Punkte', g && g.k === 'pts' && g.gap === 550 && g.from === 20 && g.to === 200 && g0.k === 'stamp' && g0.gap === 550 && gs.k === 'pts' && gt === null); }
    { const sv = JSON.stringify(S.wk), d0 = Date.now(), mk = (c, id) => ({ id, code: id, cust: S.me, createdAt: d0, totals: { eligible: c } });
      S.wk.led = S.wk.led.filter((e) => !(e.k === 'buy' && berlin(new Date(e.t)).date === berlin(new Date(d0)).date));
      const a1 = wkOnBuy(mk(1200, 'st-a')), a2 = wkOnBuy(mk(3000, 'st-b')), a3 = wkOnBuy(mk(900, 'st-c'));
      S.wk = JSON.parse(sv);
      ok('Punkte: bester Einkauf des Tages zählt (20, dann +180 aufgestockt, dann 0)', a1 === 20 && a2 === 180 && a3 === 0); }
    ok('Feier fällig, bis gespeichert', celebrationDue() && (celebrationDue().celebrated = true, !celebrationDue()));
    ok('Wunsch-Snack am Gutschein (keine Reservierung)', wishReward('peach-rings') && vs()[0].wish === 'peach-rings' && avail('peach-rings') === prod('peach-rings').stock);
    const pr0 = prod('peach-rings').stock, rd = redeemVoucher(vs()[0].id, 'peach-rings');
    ok('Einlösen an der Theke: Bestand −1, Karte neu', rd.ok && prod('peach-rings').stock === pr0 - 1 && dz.stamps === 0 && vs()[0].status === 'redeemed');
    ok('Eingelöster Gutschein nicht erneut einlösbar', !redeemVoucher(vs()[0].id, 'peach-rings').ok);
    /* Wand der Krieger */
    ok('Ligen: Grenzen 0/300/800/1500/3000', [0, 299, 300, 799, 800, 1500, 2999, 3000].map((r) => wkLiga(r).l[0]).join() === 'rookie,rookie,kaempfer,kaempfer,krieger,held,held,legende');
    ok('10 Live-Challenges, alle verschieden, Stufen 1–6 aufsteigend', WK_CH.length === 10 && new Set(WK_CH.map((c) => c.n)).size === 10 && WK_CH.every((c, i) => !i || c.st >= WK_CH[i - 1].st) && WK_CH[0].st === 1 && WK_CH[9].st === 6);
    ok('20 Challenges „Demnächst“, alle verschieden', WK_SOON.length === 20 && new Set(WK_SOON.map((x) => x[0])).size === 20 && WK_SOON.every((x) => !WK_CH.some((c) => c.n === x[0])));
    ok('Surströmming: ab 1 Stempel, Fair-Deal-Preis, 16+', (() => { const c = WK_CH.find((x) => x.id === 'surstroemming'); return c.un.length === 3 && c.un[0][0].join() === 'stamps,1' && /^8-€-Gutschein oder 1 Stempel/.test(c.prize) && c.w === 800 && c.ein === 300 && c.age === 16 && !!c.food; })());
    ok('Keine Vapes in Challenges oder Preisen', WK_CH.every((c) => !/vape|liquid|nikotin/i.test(c.n + c.d + c.prize + c.food)));
    ok('Kein Extrem-Chili, kein Wetttrinken', WK_CH.every((c) => !/one chip|wetttrinken|energy/i.test(c.d)) && /verboten/.test(WK_CH.find((c) => c.id === 'schaerfe').r.join()));
    const ST = (o) => Object.assign({ stamps: 0, cards: 0, inv: 0, spend: 0, liga: 0, buys: 0 }, o), C = (id) => WK_CH.find((c) => c.id === id);
    ok('Freischaltung: 0 Stempel → Sniper gesperrt, 1 Stempel → frei', !wkUnlock(C('sniper'), ST()).ok && wkUnlock(C('sniper'), ST({ stamps: 1 })).ok);
    ok('Freischaltung ODER: Sauer-Hölle mit 2 Einladungen statt 2 Stempeln, 1 reicht nicht', wkUnlock(C('sauer'), ST({ inv: 2 })).ok && !wkUnlock(C('sauer'), ST({ inv: 1 })).ok && !wkUnlock(C('sauer'), ST({ stamps: 1 })).ok);
    ok('Abzeichen Akademie-Absolvent nur nach bestandenem Quiz', !!WK_BADGES.aka && (() => { const o = S.wk.aka; S.wk.aka = 0; const a1 = wkBadges().includes('aka'); S.wk.aka = 1; const a2 = wkBadges().includes('aka'); S.wk.aka = o; return !a1 && a2; })());
    ok('3 Wege je Challenge: Stempel, Einkaufswert, 2 Einladungen', WK_CH.every((c) => c.un.length === 3 && c.un.map((p) => p[0][0]).join() === 'stamps,spend,inv' && c.un[2][0][1] === 2 && c.k));
    ok('Freischaltung Betrag: Preis ist heiß ab 35 € Einkaufswert', !wkUnlock(C('preis'), ST({ spend: 3499 })).ok && wkUnlock(C('preis'), ST({ spend: 3500 })).ok);
    ok('Schaffbar: höchstens 8 Stempel, 50 € Einkauf, 5 € Einsatz', WK_CH.every((c) => c.un[0][0][1] <= 8 && c.un[1][0][1] <= 5000 && c.ein <= 500));
    S.wk.ch = {}; S.wk.bud = []; S.cust.find((c) => c.id === 'c-darius').stamps = 2;
    ok('Anfrage nur wenn frei, nicht doppelt', wkRequest('sniper') && !wkRequest('sniper') && (() => { const c = C('fuenfkampf'), u0 = c.un; c.un = [[['stamps', 99]], [['spend', 999999]], [['inv', 99]]]; const r = !wkRequest('fuenfkampf'); c.un = u0; return r; })());
    const r1 = wkRuhm(); wkResult('sniper', true, 5);
    ok('Sieg: +20 Antreten, +100 Stufe 1, Rekord +150', wkRuhm() - r1 === 270 && S.wk.ch.sniper.st === 'won' && wkRecord(C('sniper')).me, wkRuhm() - r1);
    ok('Ergebnis nicht doppelt eintragbar', !wkResult('sniper', true, 9).ok);
    wkRequest('blind'); const r2 = wkRuhm(); wkResult('blind', false);
    ok('Nicht geschafft: trotzdem +20 Punkte, erneut anfragbar', wkRuhm() - r2 === 20 && wkState(C('blind'), wkStats()) === 'lost' && wkRequest('blind'));
    ok('Fair-Deal: Sieg → eigener Gewinn, Topf trägt Einsatz + Gewinnwert', S.kk.rw.some((v) => v.r === 'ch3' && /^Snack nach Wahl.*Kronkorken-Sniper/.test(v.title)) && wkBud().cost === C('sniper').ein + C('sniper').w);
    ok('Gewinne: jede Challenge eigener Preis, steigt mit Stufe', new Set(WK_CH.map((c) => c.wt)).size === WK_CH.length && WK_CH.every((c) => WK_CH.every((d) => c.st >= d.st || c.w <= d.w)));
    ok('Fair-Deal: Niederlage → Einsatz als Einnahme', wkBud().inc === C('blind').ein && wkBud().losses === 1);
    { const me0 = S.cust.find((c) => c.id === S.me), s0 = me0.stamps; S.wk.ch.sauer = { st: 'req', n: 1, t: 0, film: false }; wkResult('sauer', true, NaN, 'Test', { pz: 'st', film: true });
      ok('Fair-Deal: Sieg mit Stempel, Filmen ohne Einwilligung bringt nichts', me0.stamps === Math.min(S.settings.stampsReq, s0 + 1) && !S.wk.led.some((e) => e.k === 'film')); }
    { S.wk.ch.bohnen = { st: 'req', n: 1, t: 0, film: true }; const f0 = wkRuhm(); wkResult('bohnen', false, NaN, 'Test', { film: true });
      ok('Gefilmt mit Einwilligung: +25 Punkte', wkRuhm() - f0 === WK_RUHM.try + WK_RUHM.film); }
    { const b0 = S.settings.chBudget; S.settings.chBudget = wkBud().cost; delete S.wk.ch.blind;
      ok('Topf leer: keine neue Anfrage', !wkRequest('blind') && wkFree() === 0); S.settings.chBudget = b0; }
    ok('Topf zu knapp für Gutschein: Sieg wird Stempel', (() => { const b0 = S.settings.chBudget; S.settings.chBudget = wkBud().cost + C('blind').ein + WK_STV; const ok1 = wkRequest('blind'); const r = wkResult('blind', true, NaN, 'Test', { pz: 'gs' }); S.settings.chBudget = b0; return ok1 && r.pz === 'st'; })());
    S.wk.ch = { sniper: S.wk.ch.sniper, blind: { st: 'lost', n: 1, t: 0 } };
    ok('Turnier: Runde 1 erst ab 3 Siegen aus Stufe 1–3', !wkTurnier()[0].ok && (['blind', 'sauer'].forEach((id) => { S.wk.ch[id] = { st: 'won', n: 1, t: 0 }; }), wkTurnier()[0].ok));
    S.kk.opt = false; ok('Wand: ohne Zustimmung nicht in der Bestenliste', !wkBoard().some((r) => r.me));
    S.kk.opt = true; S.kk.nick = 'Test'; ok('Wand: mit Spitznamen sichtbar, sortiert', (() => { const b = wkBoard(); return b.some((r) => r.me && r.n === 'Test') && b.every((r, i) => !i || b[i - 1].p >= r.p); })());
    const iv = wkRuhm(); [1, 2, 3, 4, 5, 6].forEach((i) => wkInvite('Freund ' + i));
    ok('Einladungen: höchstens 5 pro Monat bringen Punkte', wkRuhm() - iv === 300 && wkStats().inv === 6);
    S.wk.ch = {}; S.cust.find((c) => c.id === 'c-darius').stamps = 0; S.orders = S.orders.filter((o) => o.cust !== 'c-darius'); S.vouchers = S.vouchers.filter((v) => v.cust !== 'c-darius'); S.wk.inv = [];
    renderChallenges(); const chb = $('#chBody').textContent;
    ok('Geheime Challenges: ohne Stempel keine Namen im DOM', WK_SOON.every((x) => !chb.includes(x[0])) && $$('#chBody .wk-soon.q').length === 20);
    custRef('c-darius').stamps = 1; renderChallenges();
    ok('Ab 1 Stempel: 20 Namen mit „Demnächst“', WK_SOON.every((x) => $('#chBody').textContent.includes(x[0])) && $$('#chBody .wk-dm').length === 20);
    ok('Jetzt-Karte: Gast → ehrlich „Demo-Profil“, Konto anlegen', (() => { const s0 = S.session; S.session = null; const a = meNow(); S.session = s0; return a.k === 'join' && /Demo-Profil/.test(a.t); })());
    ok('Wand: Gestern-Stand ergibt ▲▼ ohne Lücken', (() => { const r = wkMoves(wkBoard('saison')); return r.every((x) => Number.isInteger(x.mv)) && r.reduce((a, x) => a + x.mv, 0) === 0 || !!S.kk.opt; })());
    ok('Liga-Wappen: 5 verschiedene Formen', new Set(WK_LIGEN.map((l, i) => wkEmblem(i))).size === 5);
    MX.fl = ['sour']; MX.budget = 1000; MX.lines = []; buildMix(); ok('Mix bleibt im Budget (10 €)', mixLines().length > 0 && mixTot().total <= 1000, eur(mixTot().total));
    MX.fl = ['surprise']; MX.budget = 3000; MX.lines = []; buildMix(); ok('Mix bleibt im Budget (30 €)', mixTot().total <= 3000, eur(mixTot().total));
    MX.fl = ['salty']; MX.budget = 1500; MX.lines = []; buildMix(); ok('Mix „Salzig“ nur salzige Produkte', mixLines().length > 0 && mixLines().every((l) => prod(l.id).tags.includes('salty')));
    MOODS.forEach((m) => { Object.assign(MX, { mood: m.id, fl: m.fl.slice(), budget: m.budget, lines: [] }); buildMix(); ok('Stimmung ' + m.label + ' im Budget', mixLines().length > 0 && mixTot().total <= m.budget); });
    Object.assign(MX, { mood: 'welt', fl: ['surprise'], budget: 2500, lines: [] }); buildMix(); ok('Weltreise: ≥ 4 Länder', new Set(mixLines().map((l) => prod(l.id).country)).size >= 4);
    MX.mood = ''; ok('Kein Vape im Mix-Pool', mixPool(new Set()).every((p) => !p.adult) && promoLive().every((p) => !p.adult));
    /* Coins */
    ok('Coins: 5 pro € Warenwert', kkPts({ totals: price([{ qty: 1, price: 2000, dep: 25 }]) }) === 100);
    ok('Coins: Vape und Pfand bringen 0', kkPts({ totals: price([{ qty: 2, price: 1999, dep: 0, ex: true }, { qty: 1, price: 0, dep: 25 }]) }) === 0);
    ok('Coins: Willkommensbonus genau einmal', S.kk.led.filter((e) => e.id === 'k-welcome').length === 1 && (kkInit(S), S.kk.led.filter((e) => e.id === 'k-welcome').length === 1));
    ok('Ziehung deterministisch (gleicher Zufallswert → gleicher Gewinn)', kkPick('a1b2c3d4ff', ['A', 'B', 'C', 'D']) === kkPick('a1b2c3d4ff', ['A', 'B', 'C', 'D']));
    /* Phase 4: Prognose per Backtest, Abwanderung und Auffälligkeiten mit festen Beispielen, Befehlszeile mit 31 Sätzen */
    const BT = products().filter((p) => !p.adult).map((p) => backtest(p.id)).filter(Boolean), avg = (k) => BT.reduce((a, x) => a + x[k], 0) / BT.length;
    ok('Prognose: Backtest schlägt den 28-Tage-Schnitt (MAE ' + avg('mae').toFixed(2) + ' < ' + avg('maeFlat').toFixed(2) + ')', BT.length >= 20 && avg('mae') < avg('maeFlat'));
    ok('Prognose: Wochenabweichung im Mittel unter 35 % (' + Math.round(avg('mape') * 100) + ' %)', avg('mape') < .35);
    const f0 = forecast('melon-soda', 0), f1 = forecast('melon-soda', 1e6);
    ok('Prognose: ohne Bestand reicht es höchstens bis zum nächsten Öffnungstag, Bestellvorschlag > 0', f0.days !== null && f0.days <= 1 && f0.order > 0);   /* Sonntag: heute 0 Nachfrage → leer ab Montag = 1 */
    ok('Prognose: riesiger Bestand → keine Bestellung', f1.order === 0 && f1.days === null);
    ok('Prognose: Sonntag (geschlossen) zählt 0', f0.sf[0] === 0 && f0.next.every((v, i) => wdAgo(-i) !== 0 || v === 0));
    const D0 = Date.UTC(2026, 0, 31, 12), dd = (n) => D0 - n * DAY;
    const cA = churnScore([dd(40), dd(33), dd(26), dd(19)], D0), cB = churnScore([dd(21), dd(14), dd(7), dd(2)], D0), cC = churnScore([dd(10), dd(3)], D0), cD = churnScore([dd(9), dd(8), dd(7), dd(6)], D0);
    ok('Abwanderung: 19 Tage weg bei 7-Tage-Rhythmus → Risiko', cA && cA.risk && cA.med === 7 && cA.since === 19);
    ok('Abwanderung: regelmäßig da → kein Risiko', cB && !cB.risk);
    ok('Abwanderung: unter 3 Besuchen keine Aussage', cC === null);
    ok('Abwanderung: unter 7 Tagen nie Risiko', cD && !cD.risk);
    const AR = [1000, 1040, 980, 1010, 995, 1025, 970, 1005];
    ok('Auffälligkeit: 20,00 € statt ~10 € wird markiert', anomaly(2000, AR).flag && anomaly(2000, AR).z > 3);
    ok('Auffälligkeit: 10,20 € ist normal', !anomaly(1020, AR).flag);
    ok('Auffälligkeit: Einbruch auf 3,00 € wird markiert', anomaly(300, AR).flag && anomaly(300, AR).z < -3);
    const PCL = products(), PT = [
      ['Preis Melon Soda 2,79', (r) => r.k === 'price' && r.p.id === 'melon-soda' && r.cents === 279],
      ['preis melon soda auf 3', (r) => r.k === 'price' && r.p.id === 'melon-soda' && r.cents === 300],
      ['Melon Soda kostet 2,49 €', (r) => r.k === 'price' && r.p.id === 'melon-soda' && r.cents === 249],
      ['Preis Peach Soda 3,99', (r) => r.k === 'price' && r.p.id === 'japanese-peach-soda' && r.cents === 399],
      ['Preis Chips −10 %', (r) => r.k === 'pricePct' && r.pct === -10 && r.p.category === 'snacks' && r.alt.length >= 1],
      ['preis grape pop +5%', (r) => r.k === 'pricePct' && r.p.id === 'grape-pop' && r.pct === 5],
      ['Preis Melon Sodaa 2,79', (r) => r.k === 'price' && r.p.id === 'melon-soda'],
      ['Bestand Sour Cubes +24', (r) => r.k === 'stockRel' && r.p.id === 'sour-apple-cubes' && r.d === 24],
      ['wareneingang lemon fizz +12 stück', (r) => r.k === 'stockRel' && r.p.id === 'lemon-fizz' && r.d === 12],
      ['Lager Corn Bites -3', (r) => r.k === 'stockRel' && r.p.id === 'corn-bites' && r.d === -3],
      ['Mango Splash +6 Stück', (r) => r.k === 'stockRel' && r.p.id === 'mango-splash' && r.d === 6],
      ['Bestand Grape Pop auf 40', (r) => r.k === 'stockAbs' && r.p.id === 'grape-pop' && r.v === 40],
      ['bestand wasabi crunch 15', (r) => r.k === 'stockAbs' && r.p.id === 'wasabi-crunch' && r.v === 15],
      ['Theke', (r) => r.k === 'go' && r.page === 'orders'],
      ['geh zu Einkäufe', (r) => r.k === 'go' && r.page === 'orders'],
      ['Kasse', (r) => r.k === 'go' && r.page === 'orders'],
      ['Wand', (r) => r.k === 'theke'],
      ['Wand-Bildschirm', (r) => r.k === 'theke'],
      ['Bestenliste', (r) => r.k === 'theke'],
      ['SD-4829 annehmen', (r) => r.k === 'search'],
      ['erinnere SD-4828', (r) => r.k === 'search'],
      ['SD-4827 +15', (r) => r.k !== 'shift' && r.k !== 'status'],
      ['Kunden', (r) => r.k === 'go' && r.page === 'customers'],
      ['geh zu Bestellungen', (r) => r.k === 'go' && r.page === 'orders'],
      ['öffne lager', (r) => r.k === 'go' && r.page === 'products'],
      ['Einstellungen', (r) => r.k === 'go' && r.page === 'settings'],
      ['deaktiviere Rainbow Candy', (r) => r.k === 'active' && r.p.id === 'rainbow-candy' && r.on === false],
      ['Rainbow Candy aktivieren', (r) => r.k === 'active' && r.p.id === 'rainbow-candy' && r.on === true],
      ['Preis Einhornmilch 2,00', (r) => r.k === 'err'],
      ['Darius', (r) => r.k === 'search' && r.q === 'Darius'],
      ['   ', (r) => r.k === 'none']
    ];
    PT.forEach(([q, f]) => { let r = null, g = false; try { r = parseCmd(q, PCL); g = !!f(r); } catch (e) { g = false; } ok('Befehl „' + q.trim() + '“ → ' + (r ? r.k + (r.p ? ' · ' + r.p.name : '') : '?'), g); });
    ok('Höchstens 5 Lose pro Person', kkLose({ me: false, p: 9999 }, kkMonth()) === 5 && kkLose({ me: false, p: 0 }, kkMonth()) === 1);
    ok('Ohne Einwilligung nicht in der Bestenliste', (S.kk.opt = false, !kkBoard().some((r) => r.me)));
    { const b0 = kkBal(), o = bookBuy({ custId: S.me, lines: [{ id: 'melon-soda', qty: 6 }] }).order;
      ok('Einkauf schreibt Coins gut (einmalig)', kkBal() - b0 === kkPts(o) && kkPts(o) > 0 && (kkOrder(o), kkBal() - b0 === kkPts(o)), kkBal() - b0); }
    ok('Produktfoto: nur echte Bild-data-URLs', okImg('data:image/jpeg;base64,AAAA') && !okImg('javascript:alert(1)') && !okImg('data:image/svg+xml;base64,AAAA') && ART.product({ img: 'data:image/png;base64,AAAA' }).startsWith('<img') && validate(Object.assign(JSON.parse(JSON.stringify(S)), { prod: { x: { img: 'x" onerror="alert(1)' } } })).prod.x.img === undefined);
    const k = kpis(range('30')), near = (v, g, tol) => Math.abs(v - g) / g <= tol;
    ok('KPI Umsatz ≈ 13.450 € (ohne Abholrabatt)', near(k.revenue, 1345000, .06), eur(k.revenue)); ok('KPI Einkäufe ≈ 684', near(k.orders, 684, .06), k.orders);
    ok('KPI Ø Einkauf ≈ 19,75 €', near(k.avg, 1975, .05), eur(k.avg)); ok('KPI Wiederkehrende ≈ 38 %', near(k.returning, .38, .12), (k.returning * 100).toFixed(1));
    ok('KPI Club-Mitglieder = 327', k.members === 327, k.members); ok('KPI Stempel ≈ 512', near(k.stamps, 512, .08), k.stamps); ok('KPI Prämien ≈ 48', near(k.rewards, 48, .2), k.rewards);
    ok('Code-Erkennung: Club-Karte, Einkauf, Gutschein-Fehler, alter Abholcode', Biz.codeInfo('SD CLUB ' + me().no).k === 'club' && Biz.codeInfo('EK-4831').k === 'buy' && !Biz.codeInfo('SD RW XYZ').ok && !Biz.codeInfo('SD-4829').ok && !!Biz.codeInfo('SD-4829').warn && !Biz.codeInfo('SD CLUB 000000').ok);
    ok('Theke: Buchung, Challenge-Anfragen, Gutscheine auf einer Seite', (() => { const p0 = Biz.V.page; Biz.go('theke'); const r = Biz.V.page === 'orders' && !!$('#bzBuy') && !!$('.tk-ch') && !!$('.tk-rw') && !!$('.tk-last'); Biz.go(p0); return r; })());
    /* P5.4 · Aktionen: Vape-Sperre, Marge, Zeitraum */
    { const d = todayISO(), V1 = 'vape-liquid-tabak', mk = (pid, pct, from, to) => ({ id: 't' + pid + from, pid, pct, from, to });
      ok('Aktion: Regel sperrt Vapes (18+)', !promoOk(mk(V1, 10, d, d), prod(V1)) && promoOk(mk('melon-soda', 10, d, d), prod('melon-soda')) && /Vape/.test(BizX.promoErr(mk(V1, 10, d, d), prod(V1))));
      ok('Aktion: Vape-Aktion fliegt beim Laden raus', validate(Object.assign(defaults(), { promos: [mk(V1, 20, d, d), mk('melon-soda', 10, d, d)] })).promos.map((x) => x.pid).join() === 'melon-soda');
      S.promos = [mk(V1, 20, d, d)]; dirty(); ok('Aktion: auch manipuliert kein Vape-Aktionspreis', !prod(V1).promo && prod(V1).priceInCents === prod(V1).list);
      S.promos = [mk('melon-soda', 10, d, d)]; dirty(); const ms = prod('melon-soda'), sp = ms.list - Math.floor((ms.list * 10 + 50) / 100), U2 = Biz.U;
      ok('Aktion: Preis −10 % in Cent gerundet', ms.promo && ms.priceInCents === sp && salePrice(249, 10) === 224 && salePrice(1999, 15) === 1699, eur(ms.list) + ' → ' + eur(ms.priceInCents));
      ok('Aktion: Marge = (Aktionspreis − EK) / Aktionspreis', Math.abs(U2.marg(sp, ms.cost) - (sp - ms.cost) / sp) < 1e-9 && U2.marg(sp, ms.cost) < U2.marg(ms.list, ms.cost), Math.round(U2.marg(sp, ms.cost) * 100) + ' %');
      ok('Aktion: Favoriten zeigen Aktionspreis', prod('melon-soda').priceInCents === sp);
      ok('Aktion: Banner zeigt nur Nicht-Vapes', promoLive().filter((p) => p.promo).every((p) => !p.adult) && promoLive().some((p) => p.id === 'melon-soda' && p.promo));
      S.promos = [mk('melon-soda', 10, addDays(d, 1), addDays(d, 3)), mk('grape-pop', 10, addDays(d, -3), addDays(d, -1)), mk('corn-bites', 10, addDays(d, -2), d)]; dirty();
      ok('Aktion: Zeitraum inklusive, geplante und abgelaufene ohne Wirkung', !prod('melon-soda').promo && !prod('grape-pop').promo && !!prod('corn-bites').promo);
      ok('Aktion: ungültiger Zeitraum und Überschneidung abgelehnt', !!BizX.promoErr(mk('lemon-fizz', 10, d, addDays(d, -1)), prod('lemon-fizz')) && !!BizX.promoErr(mk('lemon-fizz', 60, d, d), prod('lemon-fizz')) && /schon eine Aktion/.test(BizX.promoErr(mk('melon-soda', 5, addDays(d, 2), addDays(d, 9)), prod('melon-soda'))) && !BizX.promoErr(mk('lemon-fizz', 10, d, addDays(d, 6)), prod('lemon-fizz')));
      S.promos = []; dirty();
      const [y, m0, dd] = d.split('-').map(Number), sun = addDays(d, (7 - new Date(Date.UTC(y, m0 - 1, dd)).getUTCDay()) % 7), r1 = parseCmd('Aktion Melon Soda −10 % bis Sonntag', PCL), r2 = parseCmd('aktion grape pop 15% bis 24.12.', PCL);
      ok('Befehl „Aktion Melon Soda −10 % bis Sonntag“', r1.k === 'promo' && r1.p.id === 'melon-soda' && r1.pct === 10 && r1.to === sun, r1.to);
      ok('Befehl „Aktion … bis 24.12.“ / Tagesabschluss / Theke / Wand / scanne', r2.k === 'promo' && /-12-24$/.test(r2.to) && r2.to >= d && parseCmd('Tagesabschluss').k === 'report' && parseCmd('Theke').k === 'go' && parseCmd('Wand').k === 'theke' && parseCmd('scanne').k === 'scan' && parseCmd('Aktion Melon Soda −10 % bis Gestern', PCL).k === 'err'); }
    /* P5.4 · Tagesabschluss: Summen gegen Rohdaten, CSV gegen Bericht */
    { const r = dayReport(0), H = genHistory().orders.filter((o) => o.ago === 0), own = S.orders.filter((o) => o.src !== 'seed-hist' && agoOf(o.createdAt) === 0);
      const dn = own.filter((o) => o.status === 'done'), cn = own.filter((o) => o.status === 'cancelled'), sum = (L, f) => L.reduce((a, o) => a + f(o), 0);
      ok('Tagesabschluss: Umsatz und Einkäufe = Rohdaten', r.rev === sum(H, (o) => o.total) + sum(dn, (o) => o.totals.total) && r.done === H.length + dn.length, eur(r.rev) + ' · ' + r.done);
      ok('Tagesabschluss: keine Stornos mehr (Einkäufe sind sofort bezahlt)', cn.length === 0 && r.canc.length === 0);
      const tp = {}; H.forEach((o) => o.L.forEach((l) => (tp[l[0]] = (tp[l[0]] || 0) + l[1] * l[2]))); own.filter((o) => o.status !== 'cancelled').forEach((o) => o.lines.forEach((l) => (tp[l.id] = (tp[l.id] || 0) + l.qty * l.price)));
      ok('Tagesabschluss: Top-Produkt = Rohdaten', r.top.length && r.top[0].rev === Math.max(...Object.values(tp)));
      const csv = reportCSV(r), L = csv.replace(/^﻿/, '').split('\r\n'), i = L.findIndex((x) => x.startsWith('Uhrzeit;')), R2 = L.slice(i + 1).filter(Boolean).map((x) => x.split(';'));
      const cents = (v) => Math.round(parseFloat(v.replace(',', '.')) * 100), ab = R2;
      ok('Tagesabschluss: CSV-Zeilen ergeben dieselbe Summe', csv.charCodeAt(0) === 0xFEFF && i > 0 && sum(ab, (x) => cents(x[5])) === r.rev && ab.length === r.done, ab.length + ' Zeilen'); }
    /* Startseiten-Karten (H3): Reihenfolge nach Nutzen; keine Vapes in irgendeiner Karte */
    { const R = (x) => homeOrder(x).join(' '), T = ' mix kk how loc';
      ok('Karten: neu ohne alles → Mutprobe, Wand, Stöbern, Stempel', R({ rw: 'prog' }) === 'wk wand cats rw rail' + T);
      ok('Karten: Prämie bereit ganz oben', R({ rw: 'ready' }) === 'rw wk wand cats rail' + T);
      ok('Karten: Aktionen und Saison vor Kategorien', R({ rw: 'prog', promo: true, xmas: true }) === 'wk wand promo xmas cats rw rail' + T);
      ok('Karten: alles aktiv → volle Reihenfolge', R({ rw: 'near', promo: true, xmas: true, pwa: true }) === 'rw wk wand promo xmas cats rail pwa' + T);
      if ($('#homeMore') && !$('#homeMore [data-open]')) { try { dirty(); renderHomeMore(); } catch (e) { /* Startseite noch nicht bereit */ } }
      const hm = $('#homeMore'), ids = hm ? [...hm.querySelectorAll('[data-open]')].map((b) => b.dataset.open) : [];
      ok('Karten: keine Vapes in Startseiten-Karten (' + ids.length + ' Produkte geprüft)', !!hm && ids.length > 0 && ids.every((id) => { const p = prod(id); return p && !p.adult && p.category !== 'vape'; })); }
    /* Hero-Status (H2): Statuszeile aus Öffnungszeiten und Ruhetag (Di 15.12., So 20.12., Sa 19.12.2026) */
    { const set = { open: 720, close: 1200 }, at = (iso) => shopStatus(new Date(iso), set), T = (r) => r.txt;
      ok('Hero-Status: vor Öffnung', T(at('2026-12-15T09:00:00Z')) === 'Öffnet heute 12:00');
      ok('Hero-Status: offen', T(at('2026-12-15T15:30:00Z')) === 'Geöffnet · bis 20:00');
      ok('Hero-Status: 10 Min vor Schluss', T(at('2026-12-15T18:50:00Z')) === 'Schließt in 10 Min' && at('2026-12-15T18:50:00Z').st === 'soon');
      ok('Hero-Status: Ruhetag', T(at('2026-12-20T13:00:00Z')) === 'Heute Ruhetag · öffnet morgen 12:00');
      ok('Hero-Status: Samstagabend → Montag', T(at('2026-12-19T20:00:00Z')) === 'Öffnet Mo 12:00'); }
    /* Design-Tokens (H1): Kontrast jedes Text/Fläche-Paars, das die App nutzt (WCAG AA 4,5:1) */
    { const cs = getComputedStyle(document.documentElement), tv = (k) => cs.getPropertyValue(k).trim();
      const px = (v) => { const m = /^#([0-9a-f]{6})$/i.exec(v); if (m) return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)).concat(1); const r = /rgba?\(([^)]+)\)/.exec(v); return r ? r[1].split(',').map(Number).concat(1).slice(0, 4) : null; };
      const lu = (c) => { const f = (x) => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
      const on = (fg, bg) => fg[3] < 1 ? [0, 1, 2].map((i) => fg[i] * fg[3] + bg[i] * (1 - fg[3])) : fg;
      const ratio = (a, b) => { const A = px(tv(a)) || px(a), B = px(tv(b)) || px(b), x = lu(on(A, B)), y = lu(B); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
      const PAIRS = [['--ink', '--cream'], ['--ink', '--white'], ['--ink', '--cream-2'], ['--cream', '--ink'], ['--cream', '--nav-bg'], ['--cream', '--violet-x'], ['--white', '--cherry'], ['--white', '--cherry-d'], ['--white', '--purple'], ['--ink', '--yellow'], ['--ink', '--mint'], ['--ink', '--pink'], ['--cherry-d', '--cream'], ['--purple', '--cream'], ['--c-ok-t', '--cream'], ['--c-ok-t', '--white'], ['--c-ok-t', '--mint'], ['--muted', '--cream'], ['--muted', '--white']];
      const R = PAIRS.map(([a, b]) => [a + '/' + b, ratio(a, b)]), low = R.filter((x) => x[1] < 4.5);
      ok('Design-Tokens: ' + PAIRS.length + ' Text/Fläche-Paare ≥ 4,5:1 (WCAG AA)', !low.length, low.length ? low.map((x) => x[0] + ' ' + x[1].toFixed(2)).join(', ') : 'kleinstes ' + Math.min(...R.map((x) => x[1])).toFixed(2));
      ok('Design-Tokens: genau ein :root-Block mit Markenfarben', [...document.styleSheets].flatMap((s) => { try { return [...s.cssRules]; } catch (e) { return []; } }).filter((r) => r.selectorText === ':root' && r.style.getPropertyValue('--cherry')).length === 1); }
    { let keep = null; try { keep = localStorage.getItem('sd-stmsg'); localStorage.removeItem('sd-stmsg'); } catch (e) { /* privat */ }
      const A = Scan.MSG.map(() => Scan.pick(false)), B = Scan.FULL.map(() => Scan.pick(true)), nx = Scan.pick(false);
      ok('Stempel-Nachrichten: alle ' + A.length + ' einmal, bevor sich eine wiederholt', new Set(A).size === Scan.MSG.length && new Set(B).size === Scan.FULL.length);
      ok('Stempel-Nachrichten: neue Runde beginnt nicht mit der letzten', nx !== A[A.length - 1]);
      ok('Stempel-Nachrichten: Platzhalter vollständig', Scan.MSG.concat(Scan.FULL).every((m) => m.includes('{n}') && !/\{[^nkqr]\}/.test(m)));
      try { if (keep === null) localStorage.removeItem('sd-stmsg'); else localStorage.setItem('sd-stmsg', keep); } catch (e) { /* privat */ } }
  } catch (e) { ok('Ausnahme: ' + e.message, false); }
  finally { S = JSON.parse(snap); Object.assign(MX, JSON.parse(mxSnap)); sandbox = wasSb; dirty(); invalidateCust(); }
  return res;
}

/* ==========================================================================
   PERF · Animations-Sperre (AnimGate)
   Endlos-Animationen laufen nur, wo man sie sieht (ersetzt .page.idle). Jeder Abschnitt einer Seite (Kinder von .pg, #homeMore, #wandBody, #chBody,
   #meBody, #meCardZ; bei hohen Behältern deren Kinder) wird beobachtet. Außerhalb des Bildes bekommt er .aoff
   (animation-play-state: paused, auch ::before/::after). Liegt ein Dialog darüber, ruhen auch die sichtbaren Abschnitte
   und die Kopfzeile (hold). Neu gezeichnete Abschnitte meldet ein MutationObserver an.
   ========================================================================== */
const AnimGate = (() => {
  /* Behälter, deren Kinder einzeln beobachtet werden. Die Behälter selbst bekommen nie .aoff: ein Klassenwechsel dort
     hieße Stil-Neuberechnung für bis zu 2.500 Elemente – genau das, was die Sperre vermeiden soll */
  const ROOTS = '#homeMore, #wandBody, #chBody, #meBody, #meCardZ';
  const DEEPC = ':is(.wk-panel, .wk-chs, .me-grid, .wk-ach, .wk-soonbox)';
  const DEEP = ':scope > ' + DEEPC + ' > *';
  /* Blätter außerhalb dieser Behälter; das Produktraster (#grid, ≈ 2.300 Elemente, keine Endlos-Animationen) bleibt außen vor */
  const FIX = '#hdr, #gate, .page > :not(.pg), .page > .pg > :not(' + ROOTS + ', #grid), .home';
  const skip = (e) => e.matches(DEEPC);
  let io = null, mo = null, held = false, q = 0;
  const vis = new Set();
  const set = (el, off) => { if (el.classList.contains('aoff') !== off) el.classList.toggle('aoff', off); };
  function scan() {
    q = 0; if (!io) return;
    $$(FIX).forEach((e) => io.observe(e));
    $$(ROOTS).forEach((r) => { for (const e of r.children) if (!skip(e)) io.observe(e); r.querySelectorAll(DEEP).forEach((e) => io.observe(e)); });
    for (const e of [...vis]) if (!e.isConnected) vis.delete(e);
  }
  const later = () => { if (!q) q = setTimeout(scan, 120); };
  function init() {
    if (!('IntersectionObserver' in window) || io) return;
    io = new IntersectionObserver((es) => { for (const x of es) { const e = x.target; if (x.isIntersecting) vis.add(e); else vis.delete(e); set(e, held || !x.isIntersecting); } }, { rootMargin: '80px 0px' });
    mo = new MutationObserver(later);
    $$(ROOTS).forEach((r) => mo.observe(r, { childList: true, subtree: true }));
    $$('.page > .pg').forEach((r) => mo.observe(r, { childList: true }));
    /* close steigt nicht auf – in der Capture-Phase erreicht es auch später erzeugte Dialoge (Tour) */
    document.addEventListener('close', () => { if (!anyOpen()) hold(false); }, true);
    scan();
  }
  /* Dialog offen: alles Sichtbare ruht (unter dem Weichzeichner des Hintergrunds kostet jede Bewegung doppelt) */
  function hold(on) { if (held === on) return; held = on; for (const e of vis) if (e.isConnected) set(e, on); }
  return { init, scan: later, hold };
})();

/* ==========================================================================
   START
   ========================================================================== */
function init() {
  liquidPress();
  document.documentElement.classList.toggle('rm', !!S.ui.rm);
  icons();
  $('#logoMark').innerHTML = wordmark(); gateBoot(); renderHdrAv(); inboxFavSales(); renderBell(); kkCheck(true);
  /* Perf: hinter der geschlossenen Club-Tür sieht niemand die App – Startseite und Wand-Knopf zeichnet erst renderAll() beim Öffnen
     (alle Wege zu gateClose rufen vorher renderAll) */
  const gatedBoot = document.documentElement.classList.contains('gated');
  if (!gatedBoot) renderKKNav();
  /* Statuszeile (Öffnungszeit) regelmäßig nachführen */
  setInterval(renderHeroLive, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) renderHeroLive(); });
  wireDialogs(); wireToast(); Reward.wire(); wireBus(); wireClicks(); wireSync(); wireVis();
  Pager.init(); AnimGate.init();
  { const ds = $('#dlgSearch'); if (ds) ds.addEventListener('close', () => { if (SR.rec) SR.rec.abort(); }); }
  /* Start: nur sichtbare Seite ±1 sofort zeichnen, Rest im Leerlauf – kürzerer erster Long Task */
  const p0 = pageIdx((location.hash || '').slice(1)), c0 = p0 >= 0 ? p0 : 0, near = (i) => Math.abs(i - c0) <= 1;
  if (c0 !== 0) lateCss(); else ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((t) => addEventListener(t, lateCss, { once: true, capture: true, passive: true }));
  FX.decide(); /* Stufe aus Kernen/Speicher/Datensparen sofort – die Bildraten-Messung kann sie danach noch senken */
  /* §53 · TBT: der untere Teil der Startseite (Aktionen, Neu & beliebt, Wand-Karte …) liegt unter dem ersten Bildschirm –
     eigener Task direkt danach; #app ist bis „ready“ (Schriften + 2 Frames) ohnehin unsichtbar, also kein Nachrutschen */
  if (!gatedBoot) { renderHome(); setTimeout(() => { if (!$('#homeMore').firstElementChild) renderHomeMore(); }, 0); } renderHeader(); tiltCard(); sceneParallax(); tileTilt(); Laden.boot();
  /* Shop-Raster + Mix: beim Start auf Entdecken erst nach dem ersten Frame (eigener Task) */
  LZF[1] = () => { renderCats(); renderGrid(); renderMixCtl(); renderMix(); };
  /* TBT: Sortiment (≈ 2.400 Elemente) beim Start auf Entdecken erst beim Aufwärmen (erste Eingabe) oder beim Wechsel */
  if (c0 === 0) LZ.dirty.add(1); else LZF[1]();
  [[2, LZF[2]], [3, LZF[3]], [4, LZF[4]]].forEach(([i, fn]) => { if (near(i)) fn(); else LZ.dirty.add(i); });
  const goRaw = Pager.go; Pager.go = (i, o) => {
    /* späte Styles noch nicht da (sehr früher Wechsel): erst laden, dann wechseln – kein ungestyltes Aufblitzen */
    if (i >= 2 && !lateReady()) { lateCss(); lateLoad().then(() => Pager.go(i, o)); return; }
    if (i >= 2 && lateBad) lateCss();
    /* nur Seiten zeichnen, die die Animation wirklich zeigt (Weg von cur bis Ziel) – Nachbarn folgen über 'page' */
    if (LZ.dirty.size && i !== Pager.cur() && LZ.dirty.delete(i) && LZF[i]) LZF[i]();
    goRaw(i, o);
  };
  /* Fingerdruck auf einen Tab: Inhalt zeichnen, späte Styles holen und Seite vorwärmen, solange der Finger noch unten ist */
  $('#nav').addEventListener('pointerdown', (e) => { const a = e.target.closest('[data-nav]'); if (!a) return; const i = +a.dataset.nav; if (i === Pager.cur() || Pager.busy()) return; if (i >= 2) lateCss(); if (LZ.dirty.delete(i) && LZF[i]) LZF[i](); Pager.warmUp(i); }, { passive: true });
  on('drag', () => { if (LZ.dirty.size) flushLazy(false); });
  PTR.init({ 0: () => { renderHome(); renderHomeMore(); }, 4: renderMeK0 });
  initRouter();
  /* Splash sichtbar (Animation läuft im Worker/Compositor): Seiten sofort im Hintergrund vorrendern, sonst nach 1,2 s */
  /* LCP/TBT: ohne Splash erst bei der ersten Eingabe (Antippen, Taste, Wischen) vorzeichnen – Sortiment, Wand, Challenges und Ich
     sind groß und sollen nicht in den Start fallen. Seitenwechsel zeichnen die Zielseite ohnehin sofort (Pager.go oben). */
  if (c0 !== 0 || document.documentElement.classList.contains('spl-on')) { LZ.warm = true; setTimeout(idleLazy, 0); }
  else { const ev = ['pointerdown', 'keydown', 'touchstart'], warm = () => { ev.forEach((t) => removeEventListener(t, warm, true)); LZ.warm = true; lateLoad(); idleLazy(); };
    ev.forEach((t) => addEventListener(t, warm, { capture: true, passive: true })); }
  /* H4 · CLS: #app ist bis „ready“ unsichtbar (app.css). Erst wenn die eingebetteten Schriften dekodiert sind (max. 400 ms)
     und die fertig gebaute Seite gelayoutet ist, wird sie gezeigt → kein Sprung von Logo, Icons, Headline und Szene im ersten Frame. */
  Promise.race([document.fonts ? document.fonts.ready : 0, new Promise((r) => setTimeout(r, 400))]).then(() => requestAnimationFrame(() => requestAnimationFrame(() => { $('#app').classList.add('ready'); (window.__splAfter || ((f) => f()))(() => { Hint.init(); heroSheen(); }); if (window.__sdReady) window.__sdReady(); })));
  if (document.readyState === 'complete') ric(PWA.reg); else addEventListener('load', () => ric(PWA.reg), { once: true });
  /* PERF: späte Styles + Lernseite im Leerlauf vorladen (2 s nach dem Start) – der erste Wechsel zu Wand/Challenges/Ich und der erste Dialog
     warten dann nicht mehr aufs Netz. Bei „Datensparen“ bleibt es beim Laden auf die erste Eingabe hin. */
  if (!(navigator.connection && navigator.connection.saveData)) setTimeout(() => ric(() => lateLoad()), 2000);
  XMAS.init();
  setTimeout(() => FX.probe(), 1400);
  setTimeout(() => Reward.checkDue(), 1800);
  if (!Store.ok()) setTimeout(() => toast('Speicher nicht verfügbar – die Demo läuft nur in diesem Tab.', 'info'), 900);
  save();
  window.DD = { toast, dayReport, reportCSV, ai: { forecast, backtest, parseCmd, churnScore, churnOf, anomaly, revenueCheck, matchProd }, get S() { return S; }, price, products, prod, avail, lowList, bookBuy, redeemVoucher, wk: { ruhm: wkRuhm, liga: wkLiga, stats: wkStats, board: wkBoard, request: wkRequest, result: wkResult, CH: WK_CH, SOON: WK_SOON }, go: (i, o) => Pager.go(i, o), page: () => Pager.cur(), pos: () => Pager.pos(), busy: () => Pager.busy(), selfTest, kpis: (p, c) => kpis(range(p, c)), codeInfo: (c) => Biz.codeInfo(c), reset: resetDemo, scenario: runScenario, get biz() { if (!BizX) { loadBiz().catch(() => {}); return undefined; } return Biz; }, loadBiz: () => loadBiz().then(() => true), version: VERSION, storage: () => Store.ok(), reward: Reward, quality: () => FX.tier(), rewardState, vouchers: () => S.vouchers.slice(), endDemo, lazyDirty: () => [...LZ.dirty], xmas: XMAS, kkBal: () => kkBal(), hero: { status: (d, s) => shopStatus(d, s), render: () => renderHeroLive(), more: () => { dirty(); renderHomeMore(); } } };
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
