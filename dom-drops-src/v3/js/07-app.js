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
  LZ.idle = ric((dl) => { LZ.idle = 0; const i = [...LZ.dirty][0]; LZ.dirty.delete(i); if (LZF[i]) LZF[i](true); idleLazy(); });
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
/* Solange der Händlerbereich offen ist, ist die Kunden-App unsichtbar: ihre Bausteine werden nur vorgemerkt und beim Schließen einmal gezeichnet */
const appLate = new Set();
const appR = (f) => () => { if (Biz.isOpen()) appLate.add(f); else f(); };
function appFlush() { if (!appLate.size || Biz.isOpen()) return; const L = [...appLate]; appLate.clear(); L.forEach((f) => { try { f(); } catch (e) { console.error(e); } }); }
function wireBus() {
  document.addEventListener('close', appFlush, true);
  const bizR = () => { if (Biz.isOpen()) Biz.sync(); };
  on('favs', () => { renderHeader(); syncCards(); pdBuySync(); inboxFavSales(); if ($('#dlgFav').open) renderFav(); if ($('#dlgSearch').open) renderSearch(); renderMeK(); });
  on('orders', appR(() => { renderGrid(); renderMeK(); renderChK(); }));
  on('orders', bizR);
  on('stock', dirty); on('stock', appR(() => { renderGrid(); if (MX.made) renderMix(); }));
  on('stock', bizR);
  on('products', dirty); on('products', appR(() => { gridSig = ''; renderCats(); renderGrid(); renderHome(); }));
  on('settings', () => { renderSticker(); renderMeK(); renderChK(); if (MX.made) renderMix(); });
  on('settings', bizR);
  on('club', () => { renderMeK(); renderChK(); setTimeout(() => Reward.checkDue(), 140); });
  on('club', bizR);
  on('user', () => { renderMeK(); renderChK(); renderHdrAv(); if (user() && gateOn) gateClose(); });
  const heroLate = appR(renderHeroLive), moreLate = appR(renderHomeMore);
  ['orders', 'club', 'user', 'favs'].forEach((ev) => on(ev, kkSync));
  ['settings', 'club', 'user', 'orders'].forEach((ev) => on(ev, heroLate));
  ['products', 'stock', 'settings'].forEach((ev) => on(ev, moreLate));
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
  on('page', () => { arrSoon(); flushSoon(); if (Pager.cur() === 3 && MKT() && S.me) setTimeout(chNewFree, 260); if (Pager.cur() > 0 && !S.ui.hintSeen) { S.ui.hintSeen = true; save(); Hint.compact(); } setTimeout(stampWhenVisible, 80); if (Pager.cur() === 2) setTimeout(wkBadgeCheck, 350); });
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
    if (wlClick(e)) return;
    if (dtClick(e)) return;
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
    if ((b = c('[data-zc-code]'))) { zcCode(b.dataset.zcCode); return; }
    if ((b = c('[data-rf-copy]'))) { refCopy(b); return; }
    if (c('[data-rf-share]')) { refShare(); return; }
    if (c('[data-rf-qr]')) { refQr(); return; }
    if ((b = c('[data-rf-copytxt]'))) { refCopyText(b); return; }
    if (c('[data-rf-native]')) { refShareNative(); return; }
    if ((b = c('[data-vit]'))) { wkBadgeInfo(b.dataset.vit); return; }
    if ((b = c('[data-vit-all]'))) { S.ui.vitAll = !S.ui.vitAll; const g = $('#vitG'); if (g) g.classList.toggle('all', S.ui.vitAll); b.setAttribute('aria-expanded', String(S.ui.vitAll)); $('span', b).textContent = S.ui.vitAll ? 'Weniger zeigen' : 'Alle ' + Object.keys(WK_BADGES).length + ' Abzeichen ansehen'; if (S.ui.vitAll) { const n = $('#vitG .vit-b:nth-child(7)'); if (n) n.focus({ preventScroll: true }); } return; }
    if ((b = c('[data-hcat]'))) { F.q = ''; F.cat = b.dataset.hcat; renderCats(); gridSig = ''; renderGrid(true); Pager.go(1); return; }
    if ((b = c('[data-vote]'))) { S.votes[POLL.id] = S.votes[POLL.id] === b.dataset.vote ? undefined : b.dataset.vote; commit('vote'); renderVote(); const n = $(`[data-vote="${b.dataset.vote}"]`); if (n) n.focus({ preventScroll: true }); return; }
    if ((b = c('[data-rail]'))) { const r = b.closest('.hm-sec').querySelector('.hm-rail'); if (r) r.scrollBy({ left: +b.dataset.rail * Math.max(160, r.clientWidth * .8), behavior: RM() ? 'auto' : 'smooth' }); return; }
    if (c('[data-pwa]')) { PWA.install(); return; }
    if (c('[data-pwa-hide]')) { Funnel.ev('pwa_hide'); S.ui.pwaHide = true; save(); renderHomeMore(); toast('Ausgeblendet. Installieren geht jederzeit im Profil.', 'info'); return; }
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
    if ((b = c('[data-gt-pick]'))) { gatePickTap(b); return; }
    if ((b = c('[data-gate]'))) { Funnel.ev(b.dataset.gate === 'reg' ? 'gate_cta' : 'gate_login'); openAuth(b.dataset.gate, () => Pager.go(4)); return; }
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
    if (c('[data-guest]')) { guestOpen(); return; }
    if (c('#celeQr')) { Funnel.ev('cele_qr'); if (celeDone) celeDone('qr'); return; }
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
    if (e.target.id === 'meBday') { const v = e.target.value.trim(), m = v.match(/^(\d{1,2})\.(\d{1,2})\.?$/), c = custRef(S.me);
      if (!c) return;
      if (!v) { delete c.bday; save(); toast('Geburtstag entfernt.', 'check'); return; }
      const d = m && +m[1], mo = m && +m[2];
      if (!m || mo < 1 || mo > 12 || d < 1 || d > new Date(2024, mo, 0).getDate()) { toast('Bitte als TT.MM. eingeben, z. B. 14.03.', 'info'); return; }
      c.bday = String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0'); e.target.value = String(d).padStart(2, '0') + '.' + String(mo).padStart(2, '0') + '.';
      save(); clubTick(); toast('Gespeichert – an deinem Geburtstag wartet ' + eTag(PROMO_VAL) + '.', 'gift'); }
    if (e.target.id === 'budRange' && MX.made) { buildMix(); renderMix(); }
  });
  document.addEventListener('keydown', (e) => { if (e.target.id === 'sq') searchKey(e); });
  document.addEventListener('submit', (e) => {
    const f = e.target; if (f.closest('#dlgBiz')) return;
    if (kkSubmit(e)) return;
    if (peSubmit(e)) return;
    e.preventDefault();
    if (f.matches('[data-rf-in]')) { refSaveIn(f); return; }
    if (f.id === 'formLogin') doLogin(e); else if (f.id === 'formReg') doReg(e);
  });
  $('#dlgAuth').addEventListener('close', () => Liq.stop());
  addEventListener('resize', () => { if ($('#dlgAuth').open) Liq.redraw(); }, { passive: true });
  /* Sticky-Toolbar im Shop */
  /* §87: „stuck“ genau dann, wenn die Leiste oben andockt (nicht ab fester Pixelzahl) – rAF-gebündelt */
  const sp = $('#pg-shop'), stT = $('#shopTop'); let stQ = 0;
  sp.addEventListener('scroll', () => { if (stQ) return; stQ = requestAnimationFrame(() => { stQ = 0; const on = sp.scrollTop > 40 && stT.getBoundingClientRect().top - sp.getBoundingClientRect().top <= parseFloat(getComputedStyle(stT).top) + 2; if (on !== stT.classList.contains('stuck')) { stT.classList.toggle('stuck', on); if (on) buzz(6); } }); }, { passive: true });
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
  ['3', 'Gutschein einlösen', 'Kunde zeigt den Gutschein-Code – der Laden löst an der Theke ein.'],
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
      const ch = WK_CH.find((c) => c.id === 'fisch'); delete S.wk.ch[ch.id];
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
      ok('Favoriten: kein Mengenwähler mehr', !('favQ' in S) && !/data-pdq|qstep/.test(pdBuyHTML(prod('melon-soda'))));
      { const ib0 = S.inbox.slice(), n0 = S.inbox.length;
        ok('Glocke: gleiche Meldung mit Schlüssel nur einmal', inboxAdd('Test A', 'heart', { key: 'tk1' }) === true && inboxAdd('Test B', 'heart', { key: 'tk1' }) === false && S.inbox.length === n0 + 1);
        ok('Glocke: Favoriten-Meldung springt zu den Favoriten', ibGo(S.inbox[0]) === 'fav' && ibCat({ ic: 'trophy' }) === 'ch' && ibGo({ ic: 'gift' }) === 'ich');
        ok('Glocke: Tages-Gruppen', ibDay(Date.now()) === 'Heute' && ibDay(Date.now() - 864e5 * 10) === 'Früher');
        S.inbox = ib0; }
      ok('Kunden-Karte zeigt keinen Bestand',!/Nur noch|Ausverkauft|verfügbar/.test(card(prod('melon-soda'), 0))); }
    ok('§79 Ohne Lager: aktives Produkt ist verfügbar, „Gerade weg“ nicht', (() => { const m0 = S.prod['melon-soda'] ? Object.assign({}, S.prod['melon-soda']) : null, a = avail('melon-soda') > 0; setProd('melon-soda', { out: true }); const b = avail('melon-soda') === 0 && !!prod('melon-soda').active; setProd('melon-soda', { out: false, active: false }); const c = avail('melon-soda') === 0; if (m0) S.prod['melon-soda'] = m0; else delete S.prod['melon-soda']; dirty(); return a && b && c; })());
    ok('Migration: alte offene Abholung fällt weg, reservierter Gutschein wird frei', (() => { const x = validate(Object.assign(defaults(), { cart: [{ id: 'melon-soda', qty: 2 }], reward: 'peach-rings', orders: [{ id: 'SD-1', code: 'SD-1', lines: [], status: 'ready', totals: {} }, order('EK-4830')], vouchers: [{ id: 'RW-1', cust: 'c-mia', status: 'reserved', order: 'SD-1' }] })); return x.orders.length === 1 && x.vouchers[0].status === 'available' && !('cart' in x) && !('reward' in x); })());
    const s0 = JSON.stringify(S.prod), st0 = S.cust.find((c) => c.id === 'c-max').stamps;
    S.orders.forEach((o) => { o.createdAt -= 2 * 864e5; });
    const b1 = bookBuy({ custId: 'c-max', lines: [{ id: 'peach-rings', qty: 2 }, { id: 'sour-ribbons', qty: 3 }] });
    ok('§79 Einkauf ändert das Sortiment nicht (kein Bestand)', JSON.stringify(S.prod) === s0);
    ok('Einkauf ≥ Mindestwert: genau 1 Stempel', b1.stamped && S.cust.find((c) => c.id === 'c-max').stamps === st0 + 1);
    const b2 = bookBuy({ custId: 'c-max', amount: 2500 });
    ok('1 Stempel pro Tag: zweiter Einkauf am selben Tag ohne Stempel', !b2.stamped && !b2.order.stamp, b2.stamped);
    ok('Erneutes Verbuchen ohne Wirkung', !complete(b1.order) && JSON.stringify(S.prod) === s0);
    const l0 = S.cust.find((c) => c.id === 'c-leon').stamps; const b3 = bookBuy({ custId: 'c-leon', amount: 999 });
    ok('Kein Stempel unter 10 € Warenwert', !b3.stamped && S.cust.find((c) => c.id === 'c-leon').stamps === l0);
    const b4 = bookBuy({ custId: 'c-leon', amount: 3000, ex: 2500 });
    ok('Vape-Anteil zählt nicht zum Stempel', !b4.stamped && b4.order.totals.eligible === 500);
    let thr = false; try { bookBuy({ custId: 'c-leon', amount: 0 }); } catch (e) { thr = true; } ok('Einkauf ohne Betrag verhindert', thr);
    let thr2 = false; try { bookBuy({ custId: 'niemand', amount: 1500 }); } catch (e) { thr2 = true; } ok('Einkauf ohne Club-Mitglied verhindert', thr2);
    const dz = custRef('c-darius'); dz.stamps = S.settings.stampsReq - 1; S.vouchers = S.vouchers.filter((v) => v.cust !== 'c-darius');
    ok('Ohne Gutschein kein Wunsch-Snack', !wishReward('peach-rings'));
    const r0 = wkRuhm(), b5 = bookBuy({ custId: 'c-darius', lines: [{ id: 'chili-crunch', qty: 2 }, { id: 'melon-soda', qty: 2 }] });
    const vs = () => S.vouchers.filter((v) => v.cust === 'c-darius');
    ok('5→6: genau ein Gratis-Snack (bis 3 €, ohne Mindesteinkauf), Karte startet neu', b5.stamped && vs().length === 1 && vs()[0].status === 'available' && vs()[0].kind === 'card' && vs()[0].val === S.settings.rewardMax && vs()[0].min === 0 && vName(vs()[0]) === 'Gratis-Snack' && dz.stamps === 0, vs().length + '/' + dz.stamps);
    { const d1 = wkRuhm() - r0, bp = S.wk.led.filter((e) => e.k === 'buy' && e.ref === b5.order.id).reduce((x, e) => x + e.p, 0);
      ok('Punkte: Einkauf nach Treppe, volle Karte +50 (einmalig)', bp > 0 && bp <= buyPts(b5.order.totals.eligible) && d1 === bp + 50 && (wkOnBuy(b5.order), wkOnCard(vs()[0]), wkRuhm() - r0 === d1), d1); }
    complete(b5.order); ok('Doppeltes Verbuchen: kein zweiter Gutschein', vs().length === 1);
    ok('Feier-Stufen nach Warenwert 10/25/40 €', fxTier(999) === 0 && fxTier(1000) === 1 && fxTier(2499) === 1 && fxTier(2500) === 2 && fxTier(4000) === 3 && FX_TIER[3] === 'Gold-Krone');
    ok('Punkte: 5 pro Euro, ab 25 € doppelt, nie weniger als früher (20/200/400)', buyPts(0) === 0 && buyPts(100) === 20 && buyPts(950) === 47 && buyPts(2490) === 124 && buyPts(2500) === 250 && buyPts(4000) === 400);
    { const g = nextGoal(1950), g0 = nextGoal(450), gs = nextGoal(450, true), gt = nextGoal(5000);
      ok('Nächstes Ziel: 19,50 € → noch 5,50 € bis 25 € für 250 statt 97 Punkte', g && g.k === 'pts' && g.gap === 550 && g.from === 97 && g.to === 250 && g0.k === 'stamp' && g0.gap === 550 && gs.k === 'pts' && gt === null); }
    { const sv = JSON.stringify(S.wk), d0 = Date.now(), mk = (c, id) => ({ id, code: id, cust: S.me, createdAt: d0, totals: { eligible: c } });
      S.wk.led = S.wk.led.filter((e) => !(e.k === 'buy' && berlin(new Date(e.t)).date === berlin(new Date(d0)).date));
      const a1 = wkOnBuy(mk(1200, 'st-a')), a2 = wkOnBuy(mk(3000, 'st-b')), a3 = wkOnBuy(mk(900, 'st-c'));
      S.wk = JSON.parse(sv);
      ok('Punkte: bester Einkauf des Tages zählt (60, dann +240 aufgestockt, dann 0)', a1 === 60 && a2 === 240 && a3 === 0); }
    ok('Feier fällig, bis gespeichert', celebrationDue() && (celebrationDue().celebrated = true, !celebrationDue()));
    ok('Wunsch-Snack am Gutschein (keine Reservierung)', wishReward('peach-rings') && vs()[0].wish === 'peach-rings' && avail('peach-rings') > 0);
    const pr0 = JSON.stringify(S.prod), rd = redeemVoucher(vs()[0].id, 'peach-rings');
    ok('Einlösen an der Theke: Stempel bleiben, Sortiment unverändert', rd.ok && JSON.stringify(S.prod) === pr0 && dz.stamps === b5.stamped - 1 && vs()[0].status === 'redeemed');
    ok('Eingelöster Gutschein nicht erneut einlösbar', !redeemVoucher(vs()[0].id, 'peach-rings').ok);
    /* §75 2-€-Club */
    { const st = S.settings, lz = custRef('c-leon'), o0 = new Set(S.orders); lz.stamps = 0;
      const a = bookBuy({ custId: 'c-leon', amount: 5000 }), lv = () => S.vouchers.filter((v) => v.cust === 'c-leon' && v.kind === 'card');
      ok('Stempel-Regel: 50 € = genau 1 Stempel, keine volle Karte auf einmal', a.stamped === 1 && lv().length === 0 && lz.stamps === 1, a.stamped + '/' + lz.stamps);
      const a2 = bookBuy({ custId: 'c-leon', amount: 9900 });
      ok('Stempel-Regel: höchstens 1 Stempel pro Tag (zweiter Einkauf 99 € → 0)', !a2.stamped && lz.stamps === 1, a2.stamped);
      ok('Vapes zählen nicht', bookBuy({ custId: 'c-leon', amount: 3000, ex: 2500 }).stamped === 0);
      { const d0 = st.dblDay, wd = new Date(berlin(new Date()).date + 'T12:00:00Z').getUTCDay(), l1 = lz.stamps, od = S.orders; S.orders = S.orders.filter((o) => o.cust !== 'c-leon'); lz.stamps = 0; st.dblDay = wd;
        const x1 = bookBuy({ custId: 'c-leon', amount: 5000 }), x2 = bookBuy({ custId: 'c-leon', amount: 5000 }); st.dblDay = (wd + 1) % 7; const off = stampN(); st.dblDay = d0;
        ok('Doppel-Tag: 2 Stempel, nur einmal am Tag, an anderen Tagen 1', x1.stamped === 2 && x2.stamped === 0 && off === 1, x1.stamped + '/' + x2.stamped + '/' + off); S.orders = od; lz.stamps = l1; }
      S.cust.push({ id: 'c-zz', name: 'Neu', no: '4711 9999', stamps: 0, rewards: 0, log: [], favs: [] }); invalidateCust();
      const zv = () => S.vouchers.filter((v) => v.cust === 'c-zz' && v.kind === 'welc');
      const w1 = bookBuy({ custId: 'c-zz', amount: 500 });
      ok('Willkommen 1/3: jeder Einkauf → 2 € ab 10 € fürs nächste Mal', w1.welc && zv().length === 1 && zv()[0].val === 200 && zv()[0].min === 1000 && zv()[0].step === 1 && w1.stamped === 0, JSON.stringify(zv()[0] || {}).slice(0, 90));
      let thM = ''; try { bookBuy({ custId: 'c-zz', amount: 900, vid: zv()[0].id }); } catch (e) { thM = e.message; }
      ok('Gutschein: unter Mindesteinkauf (9 € < 10 €) abgelehnt', thM === 'min' && vOk(zv()[0]), thM);
      const w2 = bookBuy({ custId: 'c-zz', amount: 2500, vid: zv()[0].id });
      ok('Gutschein eingelöst: Kunde zahlt 23 €, 1 Stempel', w2.pay === 2300 && zv()[0].status === 'redeemed' && zv()[0].order === w2.order.id && w2.stamped === 1, w2.pay + '/' + w2.stamped);
      ok('Willkommen 2/3 ab 20 €: 4 € ab 20 €', zv().length === 2 && zv()[1].val === 400 && zv()[1].min === 2000 && zv()[1].step === 2);
      let thE = ''; zv()[1].exp = Date.now() - 1000; try { bookBuy({ custId: 'c-zz', amount: 3000, vid: zv()[1].id }); } catch (e) { thE = e.message; }
      ok('Abgelaufener Gutschein nicht einlösbar', thE === 'voucher' && !openVoucher('c-zz'), thE);
      bookBuy({ custId: 'c-zz', amount: 1200 }); const w4 = bookBuy({ custId: 'c-zz', amount: 1200 });
      ok('Willkommen nur bei den ersten 3 Besuchen', zv().length === 3 && !w4.welc && zv()[2].step === 3, zv().length);
      const cap0 = st.cap; st.cap = promoSpent(); S.cust.push({ id: 'c-zy', name: 'Neu2', no: '4711 9998', stamps: 0, rewards: 0, log: [], favs: [] }); invalidateCust();
      const wc = bookBuy({ custId: 'c-zy', amount: 800 }); ok('Monatsdeckel: keine Aktions-Gutscheine mehr, wenn erreicht', !wc.welc && !S.vouchers.some((v) => v.cust === 'c-zy')); st.cap = cap0;
      const mo = S.orders.filter((o) => o.cust === S.me), mt = mo.map((o) => o.createdAt); mo.forEach((o) => { o.createdAt = Date.now() - 22 * DAY; });
      const cb1 = clubTick(), cb2 = clubTick(), cbv = cb1.find((v) => v.kind === 'cb');
      ok('Comeback nach 21 Tagen: 2 € für 7 Tage, nur einmal', cbv && cbv.val === 200 && vDaysLeft(cbv) === 7 && !cb2.some((v) => v.kind === 'cb'), cb1.map((v) => v.kind).join());
      mo.forEach((o, i) => { o.createdAt = mt[i]; });
      const bd0 = me().bday; me().bday = todayISO().slice(5); const bt = clubTick(), bt2 = clubTick();
      ok('Geburtstag: 2-€-Gutschein, einmal pro Jahr', bt.some((v) => v.kind === 'bday') && !bt2.some((v) => v.kind === 'bday')); me().bday = bd0;
      const wv = issueVoucher(S.me, 'test-warn', { kind: 'card', days: 2 }), wn = clubTick();
      ok('Erinnerung 3 Tage vor Ablauf (einmal)', wn.includes(wv) && wv.warned && !clubTick().includes(wv));
      const mg = validate(Object.assign(defaults(), { settings: { stampsReq: 6, coins: true, cv: 2, rw2: 1 }, cust: [{ id: 'c-darius', name: 'Darius', no: '1', stamps: 6, rewards: 0, log: [], favs: [] }], vouchers: [{ id: 'RW-OLD', cust: 'c-darius', status: 'available' }] }));
      ok('Migration Stempel-Regel: 6 Stempel = Gratis-Snack bis 3 €, Coins aus, Stempel ≤ 5, alter Gutschein gültig', mg.settings.stampsReq === 6 && mg.settings.rewardMax === 300 && mg.settings.stampMin === 1000 && !mg.settings.coins && mg.settings.mkt && mg.cust[0].stamps <= 5 && mg.vouchers.some((v) => v.id === 'RW-OLD' && v.kind === 'card' && v.exp === null && v.val === 300), [mg.settings.stampsReq, mg.settings.rewardMax, mg.cust[0].stamps, JSON.stringify(mg.vouchers)].join('/'));
      const mg2 = validate(Object.assign(defaults(), { settings: Object.assign({}, mg.settings, { coins: true, mkt: false }) }));
      ok('Migration nur einmal: Inhaber-Schalter bleiben', mg2.settings.coins === true && mg2.settings.mkt === false);
      ok('Gewinn je eingelöstem Aktions-Gutschein ≥ 1,50 € (10 € × 35 % − 2 €)', st.vMin * st.margin / 100 - PROMO_VAL >= 150);
      S.cust = S.cust.filter((c) => c.id !== 'c-zz' && c.id !== 'c-zy'); S.orders = S.orders.filter((o) => o0.has(o)); invalidateCust(); }
    /* §76 Freunde werben */
    { const st = S.settings, o0 = new Set(S.orders), v0 = new Set(S.vouchers), m0 = st.refMax, cap0 = st.cap; st.cap = 1e6;
      S.cust.push({ id: 'c-r1', name: 'Jörg Test', no: '4711 0123', stamps: 0, rewards: 0, log: [], favs: [] }, { id: 'c-r2', name: 'Neu1', no: '4711 0456', stamps: 0, rewards: 0, log: [], favs: [] }, { id: 'c-r3', name: 'Neu2', no: '4711 0457', stamps: 0, rewards: 0, log: [], favs: [] }); invalidateCust();
      const code = refCode(custRef('c-r1'));
      ok('Empfehlung: Code aus Name + Kartennummer, Umlaute ersetzt', code === 'SD-JOERG123' && refFind(' sd joerg 123 ') === custRef('c-r1'), code);
      ok('Empfehlung: eigener Code und unbekannter Code abgelehnt', refCheck(code, 'c-r1', 2000).why === 'self' && refCheck('SD-NIX999', 'c-r2', 2000).why === 'unknown');
      ok('Empfehlung: Bestandskunde abgelehnt (nur erster Einkauf)', refCheck(code, 'c-leon', 2000).why === 'old');
      const lo = bookBuy({ custId: 'c-r2', amount: 1500, ex: 700, ref: code });
      ok('Empfehlung: unter 10 € (ohne Vapes) kein Gutschein', lo.ref && lo.ref.why === 'min' && !S.vouchers.some((v) => v.kind === 'ref' && (v.cust === 'c-r2' || v.cust === 'c-r1')));
      const rr = bookBuy({ custId: 'c-r3', amount: 1200, ref: code }), vr = (cid) => S.vouchers.filter((v) => v.cust === cid && v.kind === 'ref');
      ok('Empfehlung: erster Einkauf ab 10 € → beide 2 € ab 10 €', rr.ref && rr.ref.ok && vr('c-r3').length === 1 && vr('c-r1').length === 1 && vVal(vr('c-r1')[0]) === PROMO_VAL && vMinOf(vr('c-r3')[0]) === st.vMin && custRef('c-r3').refBy === 'c-r1');
      ok('Empfehlung: zählt nur einmal pro Neukund:in', refCheck(code, 'c-r3', 2000).why === 'old');
      st.refMax = 1; ok('Empfehlung: höchstens refMax pro Monat', refCheck(code, 'c-x9', 2000).why === 'max'); st.refMax = m0;
      ok('Empfehlung: Ziele 1/3/5/10 ohne Geld', refGoal(0).next[0] === 1 && refGoal(2).title[1] === 'Erster Freund' && refGoal(2).next[0] === 3 && refGoal(10).next === null);
      ok('Empfehlung: Teilen-Text nennt Code, Mindesteinkauf und „beide 2 €“', (() => { const t = refText('SD-X123'); return t.includes('SD-X123') && t.includes(eur(st.vMin)) && /beide 2 €/.test(t); })());
      st.ref = false; ok('Empfehlung: abschaltbar', refCheck(code, 'c-x9', 2000).why === 'off'); st.ref = true;
      ok('Empfehlung: Gewinn je Gutschein ≥ 1,50 € (gilt ab ' + eur(st.vMin) + ')', vMinOf(vr('c-r1')[0]) * st.margin / 100 - vVal(vr('c-r1')[0]) >= 150);
      S.cust = S.cust.filter((c) => !/^c-r[123]$/.test(c.id)); S.orders = S.orders.filter((o) => o0.has(o)); S.vouchers = S.vouchers.filter((v) => v0.has(v)); st.cap = cap0; invalidateCust(); }
    /* Wand der Krieger */
    ok('Ligen: Grenzen 0/300/800/1500/3000', [0, 299, 300, 799, 800, 1500, 2999, 3000].map((r) => wkLiga(r).l[0]).join() === 'rookie,rookie,kaempfer,kaempfer,krieger,held,held,legende');
    const C0 = (id) => WK_CH.find((c) => c.id === id);
    ok('Probemonat: genau die 4 Challenges (Chip, Sauer oder normal, Fisch, Box), Stufen 1–4', WK_CH.length === 4 && WK_CH.map((c) => c.id).sort().join() === 'box,chip,duell,fisch' && WK_CH.map((c) => c.st).join() === '1,2,3,4' && WK_CH.every((c) => WK_DT.some((F) => F.id === c.id && F.e === c.e)));
    ok('20 Challenges „Demnächst“, alle verschieden', WK_SOON.length === 20 && new Set(WK_SOON.map((x) => x[0])).size === 20 && WK_SOON.every((x) => !WK_CH.some((c) => c.n === x[0])));
    ok('Fisch: ab 5 Stempeln, gratis, 10-€-Gutschein, 16+, Allergie-Hinweis', (() => { const c = WK_CH.find((x) => x.id === 'fisch'); return UNL.fisch[0] === 5 && /^10-€-Gutschein oder 1 Stempel/.test(c.prize) && c.w === 1000 && c.ein === 0 && c.age === 16 && !!c.food; })() && C0('box').w === 600 && C0('chip').w === 800 && C0('duell').w === 500);
    ok('Probemonat: Teilnahme gratis (Box/Bonbon wären mit Einsatz Glücksspiel), nur mit Freischaltung', WK_FREE && WK_CH.every((c) => c.ein === 0 && c.dir === 0));
    ok('Keine Vapes in Challenges oder Preisen', WK_CH.every((c) => !/vape|liquid|nikotin/i.test(c.n + c.d + c.prize + c.food)));
    ok('Kein Extrem-Chili, kein Wetttrinken', WK_CH.every((c) => !/one chip|wetttrinken|energy/i.test(c.d)) && /verboten/.test(WK_CH.find((c) => c.id === 'chip').r.join()));
    const ST = (o) => Object.assign({ stamps: 0, cards: 0, inv: 0, reg: 0, spend: 0, liga: 0, buys: 0 }, o), C = (id) => WK_CH.find((c) => c.id === id);
    const un0 = S.settings.un; S.settings.un = unlFix(null);
    ok('Freischaltung: je Challenge eigene Stempel-Hürde (1/2/3/5), einer weniger reicht nicht', WK_CH.every((c) => { const n = UNL[c.id][0]; return !wkUnlock(c, ST({ stamps: n - 1 })).ok && wkUnlock(c, ST({ stamps: n })).ok; }) && WK_CH.map((c) => UNL[c.id][0]).join() === '1,2,3,5');
    ok('Freischaltung ODER: gültige Einladungen statt Stempel (1/1/2/3), einer weniger reicht nicht', WK_CH.every((c) => { const n = UNL[c.id][1]; return wkUnlock(c, ST({ inv: n })).ok && !wkUnlock(c, ST({ inv: n - 1 })).ok; }) && WK_CH.map((c) => UNL[c.id][1]).join() === '1,1,2,3');
    ok('Abzeichen Akademie-Absolvent nur nach bestandenem Quiz', !!WK_BADGES.aka && (() => { const o = S.wk.aka; S.wk.aka = 0; const a1 = wkBadges().includes('aka'); S.wk.aka = 1; const a2 = wkBadges().includes('aka'); S.wk.aka = o; return !a1 && a2; })());
    ok('Schwerer heißt nie leichter frei: Hürden und Gewinne steigen mit der Stufe', WK_CH.every((c, i) => !i || (c.st > WK_CH[i - 1].st && UNL[c.id].every((n, k) => n >= UNL[WK_CH[i - 1].id][k]) && c.w > WK_CH[i - 1].w)) && WK_CH.every((c) => dtF(c.id).wv[2] === c.w));
    ok('Ohne Einkauf: 5 bzw. 10 angemeldete Freunde schalten frei, einer weniger nicht', WK_CH.map((c) => UNL[c.id][2]).join() === '5,5,10,10' && WK_CH.every((c) => { const n = UNL[c.id][2]; return wkUnlock(c, ST({ reg: n })).ok && !wkUnlock(c, ST({ reg: n - 1 })).ok; }));
    { const q = S.settings, rf = q.ref;
      q.un = unlFix({ box: [0, 4, 3], fisch: [99, -2, 'x'] }); ok('Freischaltung: Inhaber stellt je Challenge ein, 0 = Weg aus, unsinnige Werte werden begrenzt', !wkUnlock(C('box'), ST({ stamps: 9 })).ok && wkUnlock(C('box'), ST({ reg: 3 })).ok && !wkUnlock(C('box'), ST({ inv: 3 })).ok && q.un.fisch.join() === '12,0,10' && q.un.duell.join() === '1,1,5' && wkNeedTxt('box') === '4 Einladungen'); q.un = unlFix(null);
      q.ref = false; ok('Ohne Freunde-werben: nur noch Stempel, Texte ohne Einladungen', wkUn(C('box')).length === 1 && !/Einladung|Freund/.test(wkNeedTxt('box') + wkWegTxt() + chNextHTML())); q.ref = rf;
      const m0 = me(), k0 = S.cust.length, r0 = refRegs(); S.cust.push({ id: 'c-f1', name: 'Fr Eins', no: '4711 0901', stamps: 0, rewards: 0, log: [], favs: [], refIn: refCode(m0) }, { id: 'c-f2', name: 'Fr Zwei', no: '4711 0902', stamps: 0, rewards: 0, log: [], favs: [], refIn: 'SD-NIX000' }); invalidateCust();
      ok('Freunde-Regel: zählt nur Konten mit meinem Code', refRegs() === Math.max(r0, 1) && refRegs('c-f1') === 0); S.cust.length = k0; invalidateCust();
      ok('Einladungs-Code: gültige Form erkannt, Müll abgelehnt', refOk('sd-mia827') && refOk('SD JOERG123') && !refOk('SD-1') && !refOk('MIA827') && refFmt('sdmia827') === 'SD-MIA827'); }
    ok('Freischaltung: Einkaufswert allein schaltet nichts frei', WK_CH.every((c) => !wkUnlock(c, ST({ spend: 5000, buys: 9 })).ok));
    ok('Schaffbar: höchstens 8 Stempel, 5 € Einsatz', WK_CH.every((c) => UNL[c.id][0] <= 8 && c.ein <= 500));
    S.wk.ch = {}; S.wk.bud = []; S.wk.led = S.wk.led.filter((e) => e.k !== 'try'); S.cust.find((c) => c.id === 'c-darius').stamps = 2;
    ok('Preis: freigeschaltet → 0 €, gesperrt → nicht anfragbar', (() => { const a = wkPrice(C('duell'), ST({ stamps: 1 })), b = wkPrice(C('duell'), ST()); return a.now === 0 && a.kind === 'club' && a.ok && !b.ok; })());
    ok('Anfrage nur wenn frei, nicht doppelt', wkRequest('duell') && !wkRequest('duell') && (() => { const c = C('fisch'), u0 = c.un; c.un = [[['stamps', 99]], [['spend', 999999]], [['inv', 99]]]; const r = !wkRequest('fisch'); c.un = u0; return r; })());
    const r1 = wkRuhm(); wkResult('duell', true, 5);
    ok('Sieg: +20 Antreten, +100 Stufe 1, Rekord +150', wkRuhm() - r1 === 270 && S.wk.ch.duell.st === 'won' && wkRecord(C('duell')).me, wkRuhm() - r1);
    ok('Ergebnis nicht doppelt eintragbar', !wkResult('duell', true, 9).ok);
    wkRequest('box'); const r2 = wkRuhm(); wkResult('box', false);
    ok('Nicht geschafft: trotzdem +20 Punkte, erneut anfragbar', wkRuhm() - r2 === 20 && wkState(C('box'), wkStats()) === 'lost' && wkRequest('box'));
    ok('Sieg → eigener Gewinn, Topf trägt Gewinnwert, keine Gebühr kassiert', S.kk.rw.some((v) => v.r === 'ch3' && /^5-€-Gutschein.*Sauer oder normal/.test(v.title)) && wkBud().cost === C('duell').w && !S.wk.bud.some((x) => x.k === 'fee' && x.c));
    ok('Gewinne: jede Challenge eigener Gutschein, 5–20 €', new Set(WK_CH.map((c) => c.wt)).size === WK_CH.length && WK_CH.every((c) => c.w >= 500 && c.w <= 2000 && /Gutschein/.test(c.wt)));
    ok('Nicht geschafft: nichts zu zahlen', wkBud().inc === 0 && wkBud().losses === 1);
    { const me0 = S.cust.find((c) => c.id === S.me), s0 = me0.stamps; S.wk.ch.chip = { st: 'req', n: 1, t: 0, film: false }; wkResult('chip', true, NaN, 'Test', { pz: 'st', film: true });
      ok('Fair-Deal: Sieg mit Stempel, Filmen ohne Einwilligung bringt nichts', me0.stamps === Math.min(S.settings.stampsReq, s0 + 1) && !S.wk.led.some((e) => e.k === 'film')); }
    { S.wk.led = S.wk.led.filter((e) => e.k !== 'try'); S.wk.ch.fisch = { st: 'req', n: 1, t: 0, film: true, vid: true, pay: 250, kind: 'club' }; const f0 = wkRuhm(), i0 = wkBud().inc; const r = wkResult('fisch', false, NaN, 'Test', { film: true });
      ok('Gefilmt mit Einwilligung: +25 Punkte und gratis (alte Anfrage mit Gratis-Video)', wkRuhm() - f0 === WK_RUHM.try + WK_RUHM.film && r.paid === 0 && wkBud().inc === i0 && wkBud().vids === 1); }
    { S.wk.ch.fisch = { st: 'req', n: 2, t: 0, film: true, vid: true, pay: 250, kind: 'club' }; const r = wkResult('fisch', false, NaN, 'Test', { film: false });
      ok('Alte Anfrage: Video erlaubt, aber nicht gefilmt → gespeicherter Preis', r.paid === 250); }
    ok('Gratis-Teilnahme: Video bringt Punkte, verbraucht aber kein Gratis-Video', (() => { delete S.wk.ch.fisch; S.cust.find((c) => c.id === S.me).stamps = Math.max(5, S.cust.find((c) => c.id === S.me).stamps); const okR = wkRequest('fisch', true), r = S.wk.ch.fisch; delete S.wk.ch.fisch; return okR && r.vid === false && r.film === true && r.pay === 0; })());
    ok('Antreten-Punkte höchstens 3× pro Woche', (() => { S.wk.led = S.wk.led.filter((e) => e.k !== 'try'); ['a', 'b', 'c', 'd'].forEach((x) => wkAdd(WK_RUHM.try, 'T', 'try', 'cap' + x)); S.wk.ch.fisch = { st: 'req', n: 3, t: 0, pay: 0 }; const p0 = wkRuhm(); wkResult('fisch', false, NaN, 'Test'); return wkRuhm() === p0; })());
    { const b0 = S.settings.chBudget, bu = S.wk.bud; S.settings.chBudget = 0; S.wk.bud = []; delete S.wk.ch.box;
      ok('Topf leer: Antreten geht trotzdem', wkFree() === 0 && wkRequest('box')); delete S.wk.ch.box;
      ok('Topf zu knapp für Gutschein: Sieg wird Stempel', (() => { const ok1 = wkRequest('box'); const r = wkResult('box', true, NaN, 'Test', { pz: 'gs' }); return ok1 && r.pz === 'st' && r.paid === 0; })());
      S.settings.chBudget = b0; S.wk.bud = bu.concat(S.wk.bud); }
    S.wk.ch = { duell: S.wk.ch.duell, box: { st: 'lost', n: 1, t: 0 } };
    ok('Turnier: Runde 1 erst ab 3 Siegen aus Stufe 1–3', !wkTurnier()[0].ok && (['box', 'chip'].forEach((id) => { S.wk.ch[id] = { st: 'won', n: 1, t: 0 }; }), wkTurnier()[0].ok));
    ok('Abzeichen: Probemonat-Champion erst mit allen 4 Siegen', !wkBadges().includes('gold') && (S.wk.ch.fisch = { st: 'won', n: 1, t: 0 }, wkBadges().includes('gold') && wkBadges().includes('helm') && wkBadges().includes('flamme')));
    S.kk.opt = false; ok('Wand: ohne Zustimmung nicht in der Bestenliste', !wkBoard().some((r) => r.me));
    S.kk.opt = true; S.kk.nick = 'Test'; ok('Wand: mit Spitznamen sichtbar, sortiert', (() => { const b = wkBoard(); return b.some((r) => r.me && r.n === 'Test') && b.every((r, i) => !i || b[i - 1].p >= r.p); })());
    const iv = wkRuhm(); [1, 2, 3, 4, 5, 6].forEach((i) => wkInvite('Freund ' + i));
    ok('Einladungen: höchstens 5 pro Monat bringen Punkte', wkRuhm() - iv === 300 && wkStats().inv === 6);
    S.wk.ch = {}; S.cust.find((c) => c.id === 'c-darius').stamps = 0; S.orders = S.orders.filter((o) => o.cust !== 'c-darius'); S.vouchers = S.vouchers.filter((v) => v.cust !== 'c-darius'); S.wk.inv = [];
    const cw0 = S.settings.chWait; S.settings.chWait = false;
    renderChallenges(); const chb = $('#chBody').textContent;
    ok('Geheime Challenges: ohne Stempel keine Namen im DOM', WK_SOON.every((x) => !chb.includes(x[0])) && $$('#chBody .wk-soon.q').length === 20);
    custRef('c-darius').stamps = 1; renderChallenges();
    ok('Ab 1 Stempel: 20 Namen mit „Demnächst“', WK_SOON.every((x) => $('#chBody').textContent.includes(x[0])) && $$('#chBody .wk-dm').length === 20);
    ok('Jetzt-Karte: Gast → ehrlich „Demo-Profil“, Konto anlegen', (() => { const s0 = S.session; S.session = null; const a = meNow(); S.session = s0; return a.k === 'join' && /Demo-Profil/.test(a.t); })());
    ok('Wand: Gestern-Stand ergibt ▲▼ ohne Lücken', (() => { const r = wkMoves(wkBoard('saison')); return r.every((x) => Number.isInteger(x.mv)) && r.reduce((a, x) => a + x.mv, 0) === 0 || !!S.kk.opt; })());
    /* §66–§68 Drehtage (Freitag 17–19 Uhr, 3 Challenges nach Priorität, 3 Absagen = gesperrt) */
    ok('Drehtage: 4 Challenges, alle freitags 17 Uhr, ohne Vapes, Extrem-Chili, Alkohol oder Energy', WK_DT.length === 4 && WK_DT.every((F) => F.wd === 4 && F.h === 1020) && WK_DT.every((F) => !/vape|nikotin|liquid|one chip|alkohol|\bbier|energy/i.test(F.n + F.k + F.r.join() + F.lv.flat().join())) && /kein Extrem-Chili/.test(dtF('chip').r.join()));
    ok('Drehtage: Gutscheine mit Video 5/6/8/10 €, ohne Video bis 3 €, mit Video immer mehr, je Stufe steigend', WK_CH.map((c) => dtF(c.id).wv[2]).join() === '500,600,800,1000' && DT_WO.join() === '100,200,300' && WK_DT.every((F) => F.wv[0] < F.wv[1] && F.wv[1] < F.wv[2] && F.wv.every((v, k) => v > DT_WO[k])) && dtTop() === '10\u00a0€');
    { const fr = dtFridays(); ok('Drehtage: Vorschläge = diese, nächste, übernächste Woche Freitag; Feiertage gesperrt', fr.length === 3 && fr.every((d) => new Date(d + 'T12:00:00Z').getUTCDay() === 5) && dtAdd(fr[0], 7) === fr[1] && dtAdd(fr[1], 7) === fr[2] && fr[0] >= berlin().date && fr[0] <= dtAdd(berlin().date, 7) && /Weihnachtstag/.test(dtDayWhy('2026-12-25')) && !!dtDayWhy(dtAdd(fr[0], 1)), fr.join()); }
    { const tm0 = S.wk.tm.slice(), n0 = S.notifs.slice(), i0 = S.inbox.slice(), d20 = S.wk.dt2, b0 = S.wk.dtb, V = dtFridays().filter((d) => !DT_OFF[d.slice(5)]), V0 = V[0];
      S.wk.tm = []; S.wk.dt2 = false; S.wk.dtb = false;
      const st0 = wkStats();
      { const c0 = S.cust.find((c) => c.id === S.me), s1 = c0.stamps, r0 = c0.rewards, i1 = S.wk.inv, g0 = S.wk.reg, v1 = S.vouchers; c0.stamps = 0; c0.rewards = 0; S.wk.inv = []; S.wk.reg = { n: 0 }; S.vouchers = S.vouchers.filter((v) => v.cust !== c0.id); invalidateCust();
        const zu = dtReserve(['duell'], V0).why || ''; c0.stamps = 1; invalidateCust(); const st1 = wkStats(), box = dtReserve(['box'], V0).why || '';
        if (!st1.cards) ok('Drehtage: ohne Stempel gesperrt, mit 1 Stempel nur die leichteste frei', /ab 1 Stempel oder 1 Einladung/.test(zu) && dtOpen('duell') && !dtOpen('box') && !dtOpen('fisch') && /noch gesperrt: frei ab 2 Stempeln/.test(box), [zu, box].join('|'));
        renderChallenges(); ok('Challenge-Karten: Reihenfolge nach Stufe, Stempel ODER Einladungen mit eigenem „?“, kein Knopf im Knopf', $$('#chBody .chx-c').map((x) => x.dataset.chc).join() === 'duell,box,chip,fisch' && $$('#chBody .chx-q[data-invinfo]').length === 4 && !$('#chBody button button') && $$('#chBody .chx-c.free, #chBody .chx-c.won').length >= 1 && /1 Stempel[^]*oder[^]*1 Einladung/.test($('#chBody [data-chc="duell"] .chx-ws').textContent) && /5 Stempel[^]*oder[^]*3 Einladungen/.test($('#chBody [data-chc="fisch"] .chx-ws').textContent));
        const h = invInfoHTML('chip'); ok('„?“ erklärt: zählt erst, wenn der Freund mit dem Code bezahlt hat, oder 10 Angemeldete', /Erst wenn dein Freund mit deinem Code bezahlt hat/.test(h) && /<b>10 Freunde<\/b> über deinen Link angemeldet/.test(h) && (h.match(/<tr/g) || []).length === 6);
        c0.stamps = s1; c0.rewards = r0; S.wk.inv = i1; S.wk.reg = g0; S.vouchers = v1; invalidateCust(); }
      S.wk.dt2 = true;
      ok('Drehtage: 1 bis 3 verschiedene Challenges + gültiger Freitag nötig', !dtReserve([], V0).ok && !dtReserve(['box', 'chip', 'duell', 'fisch'], V0).ok && !dtPrioWhy(['box']) && !dtReserve(['box', 'box', 'chip'], V0).ok && !dtReserve(['box', 'chip', 'vape'], V0).ok && !dtReserve(['box', 'chip', 'fisch'], dtAdd(V0, 1)).ok && /Weihnachtstag/.test(dtReserve(['box', 'chip', 'fisch'], '2026-12-25').why || 'x Weihnachtstag'));
      ok('Drehtage: alte Einträge – offene Wunschtermine fallen weg, Ergebnisse bleiben', dtMig({ id: 'a', f: 'box', d: '2026-01-05', p: ['2026-01-05', '2026-01-12', '2026-01-19'], st: 'angefragt', film: true }) === null && dtMig({ id: 'a', f: 'box', d: '2026-01-05', st: 'da', film: 'ja' }).fa === 'box' && dtMig({ id: 'a', f: 'box', d: '2026-01-05', st: 'da', film: 'ja' }).p.length === 3 && dtMig({ id: 'b', f: 'fisch', d: V0, p: ['fisch', 'box', 'chip'], st: 'angefragt', film: true, stufe: 2 }).p.join() === 'fisch,box,chip');
      const r1 = V0 && dtReserve(['fisch', 'chip', 'box'], V0, { film: true, stufe: 2 });
      ok('Drehtage: Anfrage = 3 Prioritäten + Freitag + Stufe, Wert erst nach Zuteilung, eine je Freitag', !V0 || (r1.ok && r1.b.p.join() === 'fisch,chip,box' && r1.b.d === V0 && r1.b.fa === null && r1.b.wert === 0 && dtSpan(r1.b.p, true, 2) === '6–10\u00a0€' && /schon eine Anfrage/.test(dtReserve(['box', 'chip', 'duell'], V0).why || '')), r1 && r1.why);
      if (V.length >= 3) { const a2 = dtReserve(['box', 'chip', 'duell'], V[1]), a3 = dtReserve(['box', 'chip', 'duell'], V[2]); ok('Drehtage: höchstens 2 offene Anfragen', a2.ok && !a3.ok && /2 offene/.test(a3.why), a3.why); dtCancel(a2.b && a2.b.id); }
      const t0 = dtTreueLocal(); ok('Drehtage: Treue = Stempel×10 + Karten×60 (+15 je Teilnahme)', t0.score === t0.stamps * 10 + t0.cards * 60 + t0.da * 15 - t0.nicht_da * 30, JSON.stringify(t0));
      if (r1 && r1.ok) {
        const p0 = wkRuhm(), rw0 = S.kk.rw.length, bud0 = wkBud().cost, pk = wkBud().left >= 1000;
        const bad = dtLocalSet(r1.b.id, 'zugesagt', 'duell'); dtLocalSet(r1.b.id, 'zugesagt', 'fisch'); const zs = [r1.b.st, r1.b.fa, r1.b.wert].join('|');
        ok('Drehtage: Theke teilt nur eine der gewählten Challenges zu, Wert folgt der Zuteilung, Zusage in der Glocke', /Wunsch-Challenges/.test(bad) && zs === 'zugesagt|fisch|1000' && S.inbox.some((x) => x.kick === 'Zusage!'), [bad, zs].join());
        const cl = dtLocalSet(r1.b.id, 'call'); ok('Drehtage: „Jetzt rufen“ → Kunde bekommt „Du bist dran!“', /gerufen/.test(cl) && r1.b.called > 0 && S.inbox.some((x) => x.kick === 'Du bist dran!'), cl);
        dtLocalSet(r1.b.id, 'film'); const g1 = dtLocalSet(r1.b.id, 'gewonnen'), g2 = dtLocalSet(r1.b.id, 'gewonnen');
        ok('Drehtage: gefilmt + gewonnen = Punkte einmalig, Gutschein der zugeteilten Challenge aus dem Topf', !!g1 && g2 === null && wkRuhm() - p0 === WK_RUHM.film + WK_RUHM.try + DT_WIN && S.kk.rw.length - rw0 === (pk ? 1 : 0) && wkBud().cost - bud0 === (pk ? 1000 : 0), [wkRuhm() - p0, S.kk.rw.length - rw0, wkBud().cost - bud0, pk].join());
        const r2 = dtReserve(['box', 'duell', 'chip'], V0, { film: false, stufe: 1 });
        ok('Drehtage: ohne Video-Zustimmung kein „Gefilmt“', r2.ok && (dtLocalSet(r2.b.id, 'zugesagt', 'box'), dtLocalSet(r2.b.id, 'film') === null && !r2.b.filmed && r2.b.wert === 200), r2.why);
        if (r2.ok) {
          dtLocalSet(r2.b.id, 'angefragt'); dtLocalSet(r2.b.id, 'neu_waehlen'); const nw = r2.b.st + '|' + r2.b.fa;
          const e2 = dtRepick(r2.b, ['chip', 'duell', 'box'], V0);
          ok('Drehtage: „Neu wählen“ → neue Challenges, wieder angefragt', nw === 'neu_waehlen|null' && S.inbox.some((x) => x.kick === 'Neu wählen') && r2.b.st === 'angefragt' && r2.b.p.join() === 'chip,duell,box', nw);
          const s0 = dtStrikes(); dtWithdraw(r2.b);
          ok('Drehtage: Zurückziehen vor der Zusage zählt nicht als Absage', !dtList().includes(r2.b) && dtStrikes() === s0, String(dtStrikes()));
          const r3 = dtReserve(['duell', 'box', 'chip'], V0, { film: true, stufe: 0 }); dtLocalSet(r3.b.id, 'zugesagt', 'duell'); dtWithdraw(r3.b);
          ok('Drehtage: Absage nach Zusage = 1 von 3; zu spät (nach 16:30) geht nicht in der App', r3.b.st === 'abgesagt' && r3.b.strike && dtStrikes() === s0 + 1 && !dtBlocked() && !dtCanCancel({ st: 'zugesagt', d: dtAdd(berlin().date, -1) }) && dtCanCancel({ st: 'zugesagt', d: V0 }) && dtCanCancel({ st: 'angefragt', d: dtAdd(berlin().date, -1) }));
          renderChallenges(); ok('Drehtage: Warnung „1 von 3 Absagen“ sichtbar', /1 von 3 Absagen/.test(($('#chBody .wk-dtstrike') || {}).textContent || ''));
          S.wk.tm.push({ id: 'nd1', p: ['box', 'chip', 'duell'], fa: 'box', f: 'box', d: dtAdd(berlin().date, -7), st: 'nicht_da' }, { id: 'nd2', p: ['box', 'chip', 'duell'], fa: 'box', f: 'box', d: dtAdd(berlin().date, -14), st: 'nicht_da' });
          ok('Drehtage: 3 Absagen/Nicht-Erscheinen = gesperrt, keine neue Anfrage', dtBlocked() && /gesperrt/.test(dtReserve(['box', 'chip', 'fisch'], V0).why || ''));
          renderChallenges(); ok('Drehtage: Sperre wird angezeigt, kein „Jetzt mitmachen“', !!$('#chBody .wk-dtblk') && !$('#chBody .wk-dtgo'));
        }
        S.kk.rw = S.kk.rw.slice(S.kk.rw.length - rw0); S.wk.bud = S.wk.bud.filter((x) => !String(x.ref || '').startsWith('dt:')); S.wk.led = S.wk.led.filter((e) => !String(e.ref || '').startsWith('dt:'));
      }
      S.wk.tm = []; S.wk.dtb = false; renderChallenges(); ok('Drehtage: Seite zeigt Freitag 17–19 Uhr, 4 Kacheln, 3 Freitage, Treue und „Jetzt mitmachen“ (Details aufklappbar)', $$('#chBody .chx-t').length === 4 && $$('#chBody .wk-dts').length === 4 && $$('#chBody .wk-dtfr li').length === 3 && /17–19 Uhr/.test($('#chBody .chx-facts').textContent) && !!$('#chBody [data-dttreue]') && !!$('#chBody .wk-dtgo') && /kommt zuerst dran/.test($('#chBody .wk-dtt').textContent) && $$('#chBody details.chx-more').length === 4);
      renderWand(); { const W0 = $('#wandBody'); ok('Vorteile statt Wand: Kopf, 4 Gratis-Sachen, 3 Rabatte, ohne Liga, keine Bestenliste', !!W0 && !!$('.pt-box', W0) && $$('#vtGratis [data-ps-free]', W0).length === 4 && $$('#vtRabatt [data-pts-swap]', W0).length === 3 && !$('#vtLiga', W0) && !/Liga/.test(W0.textContent) && !$('.wk-arena', W0) && PAGES[2] === 'vorteile' && pageIdx('wand') === 2 && pageIdx('punkte') === 2); }
      S.wk.tm = tm0; S.notifs = n0; S.inbox = i0; S.wk.dt2 = d20; S.wk.dtb = b0; renderChallenges(); }
    { /* §77b Warteliste */ const wl0 = S.wk.wl, rf0 = S.settings.ref; S.settings.chWait = true; S.wk.wl = null; renderChallenges();
      ok('Warteliste: Button nur „Auf die Warteliste“ (ohne Kleingedrucktes), keine Personenzahl und alle 4 Challenges, keine Buchung', $('#chBody [data-wl-join]').textContent.trim() === 'Auf die Warteliste' && !$('#chBody .chx-meter') && !/Leute|von \d+ dabei/.test($('#chBody').textContent) && $$('#chBody .chx-t').length === WK_DT.length && !$('#chBody [data-dtb]') && !$('#chBody .wk-dts'));
      S.wk.wl = { t: Date.now(), fav: ['box', 'nope'] }; renderChallenges();
      ok('Warteliste: eingetragen, keine Platznummer, Favorit markiert, unbekannte Favoriten fallen weg', /Warteliste/.test($('#chBody .chx-in').textContent) && !/Platz/.test($('#chBody').textContent) && wlFavs().join() === 'box' && !!$('#chBody .chx-t[data-dti="box"] .fav'));
      ok('Warteliste: ohne Spruch lädt die Seite zur Ansage ein', !!$('#chBody [data-wl-edit="say"]') && !$('#chBody .wk-an'));
      S.wk.wl = { t: Date.now(), fav: ['box'], say: 'Vor <b>nichts</b> Angst', why: 'Spaß' }; renderChallenges();
      ok('Warteliste: Ansage steht auf der Karte und wird nie als HTML gelesen', $('#chBody .wk-an-t').textContent === 'Vor <b>nichts</b> Angst' && !$('#chBody .wk-an-t b') && !$('#chBody .wk-an-add'));
      ok('Warteliste: Text wird bereinigt und gekürzt', wlTxt('  a\n\tb\u200B  c ', 80) === 'a b c' && Array.from(wlTxt('😀'.repeat(200), 80)).length === 80 && wlTxt(null, 80) === '');
      ok('Warteliste: Telefonnummern, E-Mail und Links werden abgelehnt, normale Sätze nicht', ['Ruf 0151 234 5678', 'a@b.de', 'www.x.y', 'schau auf tiktok.com'].every(wlBad) && ['Ich bin nicht mutig. Ich hab nur Hunger.', 'Ich war 2024 schon 3. bei 25 €', 'Nicht reden.Machen'].every((t) => !wlBad(t)));
      { const k = wkInit; const t = { wk: { wl: { t: 5, fav: ['box'], say: 'S'.repeat(200), why: 7 }, init: true } }; k(t); ok('Warteliste: Ansage übersteht das Laden, falsche Typen fallen weg', t.wk.wl.say.length === 80 && t.wk.wl.why === ''); }
      { const th = document.createElement('div'); th.innerHTML = wlPageHTML({ wq: '', wf: '', wm: true }); ok('Warteliste-Seite: Filter „Mit Nachricht“ zeigt nur Einträge mit Text', th.querySelectorAll('.wlp-l li').length > 0 && Array.from(th.querySelectorAll('.wlp-l li')).every((l) => l.querySelector('.wlp-m')) && !th.querySelector('.wlp-m b b')); }
      S.settings.ref = false; renderChallenges(); ok('Warteliste: ohne Freunde-werben kein „Freunde holen“', !$('#chBody .chx-wla [data-rf-share]'));
      { const d = wlDemoData(), th = document.createElement('div'); th.innerHTML = wlPageHTML({ wq: '', wf: '' });
        ok('Warteliste-Seite (Demo): Beispieldaten markiert, eigener Eintrag dabei, Favoriten gezählt, 14-Tage-Kurve', /Beispieldaten/.test(th.textContent) && d.rows[0].fav.join() === 'box' && d.rows[0].me && d.total === d.rows.length && th.querySelectorAll('.wlp-fb').length === WK_DT.length && th.querySelectorAll('.wlp-ch i').length === 14 && th.querySelectorAll('.wlp-l li').length === Math.min(40, d.total) && (d.favs.box | 0) >= 1);
        const tf = document.createElement('div'); tf.innerHTML = wlPageHTML({ wq: '', wf: 'box' });
        ok('Warteliste-Seite: Filter nach Lieblings-Challenge zeigt nur passende Einträge', tf.querySelectorAll('.wlp-l li').length === d.rows.filter((r) => r.fav.includes('box')).length && /Filter aufheben/.test(tf.textContent));
        const tq = document.createElement('div'); tq.innerHTML = wlPageHTML({ wq: 'zzzqqq', wf: '' });
        ok('Warteliste-Seite: Suche ohne Treffer sagt es freundlich', !tq.querySelector('.wlp-l') && /Niemand passt/.test(tq.textContent));
        ok('Warteliste: Hinweis sagt ehrlich, wo der Eintrag liegt', /Demo: Gespeichert auf diesem Gerät/.test(wlWhere()) && !wlLive()); }
      S.wk.wl = wl0; S.settings.ref = rf0; }
    S.settings.chWait = cw0; S.settings.un = un0; renderChallenges();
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
    const BM = typeof Biz !== 'undefined' && Biz.msg;
    if (BM) {
      const sg = BM.smsSeg, bad = (k, t) => BM.lint(k, t, 'Betreff').some((x) => x[0] === 'bad');
      ok('SMS-Zähler: 160 GSM-Zeichen = 1 Teil, 161 = 2, € zählt doppelt', sg('a'.repeat(160)).parts === 1 && sg('a'.repeat(161)).parts === 2 && sg('€').n === 2);
      ok('SMS-Zähler: Emoji schaltet auf 70 Zeichen', sg('🎂' + 'a'.repeat(60)).uni && sg('🎂' + 'a'.repeat(69)).parts === 2);
      ok('Text-Check: Vapes und unbekannte Platzhalter sperren den Test', bad('winback', 'Neue Vapes da, {name}!') && bad('winback', 'Hi {kunde}') && !bad('winback', 'Hi {name}, DEIN CANDYSHOP'));
    }
    const BTd = typeof Biz !== 'undefined' && Biz.today;
    if (BTd && BM) { const BT = BTd;
      const keep = JSON.stringify({ t: S.settings.today || null, m: S.settings.msg || null });
      try {
        const L = BT.tasks();
        ok('Heute-Inbox: Aufgaben nach Dringlichkeit sortiert, jede mit genau einem Haupt-Knopf', L.every((x, i) => !i || L[i - 1].p <= x.p) && L.every((x) => x.b && x.a));
        const t = BT._st(); t.done = {}; t.snz = {}; const n0 = BT.count(); if (L[0]) t.done[L[0].id] = todayISO();
        ok('Heute-Inbox: „Erledigt“ blendet die Aufgabe für heute aus', !L[0] || BT.count() === n0 - 1);
        t.done = { alt: '2000-01-01' }; t.snz = { x: Date.now() - 1 }; BT._st();
        ok('Heute-Inbox: Erledigt von gestern und abgelaufenes „Später“ werden aufgeräumt', !t.done.alt && !('x' in t.snz));
        t.ol = [{ id: 'p1', n: 3 }]; ok('Bestell-Liste: Text für den Lieferanten mit Menge und Adresse', /3× /.test(BT.shareText()) && BT.shareText().includes(S.settings.address));
        const q0 = BM.queued(), n = BM.enqueue('vch_exp', { name: 'Testa', code: 'SD-TEST', datum: 'Mo 01.01.' }), last = S.settings.msg.log[0];
        ok('Gutschein-Erinnerung: echte Daten eingesetzt, nur Warteschlange', n === 0 ? BM.queued() === q0 : BM.queued() === q0 + n && /Testa/.test(last.t) && /SD-TEST/.test(last.t));
      } finally { const k = JSON.parse(keep); if (k.t) S.settings.today = k.t; else delete S.settings.today; if (k.m) S.settings.msg = k.m; else delete S.settings.msg; save(); }
    }
    ok('Ziehung deterministisch (gleicher Zufallswert → gleicher Gewinn)', kkPick('a1b2c3d4ff', ['A', 'B', 'C', 'D']) === kkPick('a1b2c3d4ff', ['A', 'B', 'C', 'D']));
    /* Phase 4: Prognose per Backtest, Abwanderung und Auffälligkeiten mit festen Beispielen, Befehlszeile mit Beispielsätzen */
    const BT = products().filter((p) => !p.adult).map((p) => backtest(p.id)).filter(Boolean), avg = (k) => BT.reduce((a, x) => a + x[k], 0) / BT.length;
    ok('Prognose: Backtest schlägt den 28-Tage-Schnitt (MAE ' + avg('mae').toFixed(2) + ' < ' + avg('maeFlat').toFixed(2) + ')', BT.length >= 20 && avg('mae') < avg('maeFlat'));
    ok('Prognose: Wochenabweichung im Mittel unter 35 % (' + Math.round(avg('mape') * 100) + ' %)', avg('mape') < .35);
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
      ['Melon Soda weg', (r) => r.k === 'out' && r.p.id === 'melon-soda' && r.on === true],
      ['corn bites ist ausverkauft', (r) => r.k === 'out' && r.p.id === 'corn-bites' && r.on === true],
      ['Grape Pop ist wieder da', (r) => r.k === 'out' && r.p.id === 'grape-pop' && r.on === false],
      ['mango splash wieder da', (r) => r.k === 'out' && r.p.id === 'mango-splash' && r.on === false],
      ['Sortiment', (r) => r.k === 'go' && r.page === 'products'],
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
    { const c0 = S.settings.coins; S.settings.coins = false;
      const b1 = kkBal(), o1 = bookBuy({ custId: S.me, lines: [{ id: 'melon-soda', qty: 2 }] }).order;
      ok('Einfach-Modus: Einkauf schreibt keine Coins gut', kkBal() === b1 && o1.stamp >= 0, kkBal() - b1);
      ok('Einfach-Modus: Club-Text ohne Coins', !/Coins/.test(CLUB_GETS()));
      { let h = ''; const w0 = S.settings.chWait; S.settings.chWait = false; try { h = kkSimpleHTML() + clubHowHTML(); } catch (e) { h = 'ERR ' + e.message; } ok('Einfach-Modus: „So sammelst du“ erklärt den Club, Freitags-Spiel nur ohne Warteliste (§102)', /kks-how/.test(h) && /data-wkplay/.test(h) && !/kks-ring/.test(h), h.slice(0, 60));
        S.settings.chWait = true; ok('Warteliste läuft: kein „Freitags spielen“ bei den Gutscheinen und kein „Antreten“ als nächster Schritt', !/data-wkplay/.test(kkSimpleHTML()) && !/data-chopen/.test(meNow().a), meNow().t); S.settings.chWait = w0; }
      S.settings.coins = true;
      const b0 = kkBal(), o = bookBuy({ custId: S.me, lines: [{ id: 'melon-soda', qty: 6 }] }).order;
      ok('Einkauf schreibt Coins gut (einmalig)', kkBal() - b0 === kkPts(o) && kkPts(o) > 0 && (kkOrder(o), kkBal() - b0 === kkPts(o)), kkBal() - b0);
      S.settings.coins = c0; }
    ok('§105 Fotos: 7 Beispielfotos, keine Vapes, eigenes Foto des Ladens gewinnt', CATALOG.filter((p) => p.photo).length === 7 && !VAPE.some((p) => p.photo) && ART.product(base('melon-soda')).includes('/app-icons/p/melon-soda-m.webp') && ART.product(Object.assign({}, base('melon-soda'), { img: 'data:image/png;base64,AAAA' })).includes('data:image/png'));
    ok('§105 Fotos: fällt eins aus, zeichnet die App das Produkt', ART.product(base('melon-soda'), { plain: true, draw: true }).startsWith('<svg'));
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
    /* Punkte-Konto: tauschen gegen Rabatt, Liga-Bonus, Rang bleibt */
    { const led0 = S.wk.led.slice(), ib0 = (S.inbox || []).slice(), nt0 = S.notifs.slice(), red0 = (S.wk.red || []).slice(), v0 = new Set(S.vouchers), o0 = new Set(S.orders), m = custRef(S.me), st0 = m.stamps, r0 = wkRuhm(), lg0 = wkLiga().i;
      S.wk.red = []; wkAdd(2000, 'Test', 'test', 'pt-test-' + Date.now()); const b0 = ptsBal(), v = ptsSwap(0);
      ok('Punkte-Tausch: 500 P → Rabatt-Code (ab 5 €, 30 Tage), Konto −500', !!v && v.kind === 'pts' && v.min === PTS_MIN && vDaysLeft(v) === PTS_DAYS && ptsBal() === b0 - 500 && v.val === ptsVal(0) && /Punkte-Rabatt/.test(vName(v)), v && v.val);
      ok('Punkte-Tausch senkt Rang und Liga nicht', wkRuhm() === r0 + 2000 && wkLiga().i >= lg0);
      ok('Gleicher Kurs für alle: 500 P = 1 €, 1.000 P = 2,50 €, 2.000 P = 6 €', ptsVal(0) === 100 && ptsVal(1) === 250 && ptsVal(2) === 600);
      S.wk.red.push({ id: 'x', t: Date.now(), p: 1e6, val: 0, vid: 'RW-NONE' }); ok('Zu wenig Punkte: kein Tausch', !ptsSwap(2) && ptsBal() === 0); S.wk.red.pop();
      ok('Punkte-Rabatt zählt nicht zum Monatsdeckel', !V_PROMO('pts') && V_PROMO('welc') && !V_PROMO('card'));
      const pay = bookBuy({ custId: S.me, amount: 1500, vid: v.id });
      ok('Theke rechnet Punkte-Rabatt an', pay.pay === 1500 - v.val && v.status === 'redeemed', pay.pay);
      const v2 = ptsSwap(0), b2 = ptsBal(); v2.exp = Date.now() - 1000;
      ok('Ungenutzt abgelaufen: Punkte kommen zurück', ptsBal() === b2 + 500, ptsBal() - b2);
      { const b3 = ptsBal(), f = ptsFreeSwap('drink'); ok('Gratis-Drink: 1.500 P → Code bis 4 €, ohne Mindesteinkauf, Name „Gratis-Drink“', !!f && f.kind === 'pts' && f.val === 400 && f.min === 0 && vName(f) === 'Gratis-Drink' && ptsBal() === b3 - 1500, f && vName(f));
        ok('Mystery-Tüte für alle (4.000 P, ohne Liga-Sperre)', !psFree('myst').lg && psFree('myst').p === 4000); }
      ok('Punkte-Kopf: Stand, Ring, nächstes Ziel, ohne Liga; 3 Rabatt-Stufen', (() => { const h = ptsBoxHTML(); return (ptsRabattHTML().match(/data-pts-swap=/g) || []).length === 3 && /Deine Punkte/.test(h) && /pt-ring/.test(h) && !/Liga/.test(h); })());
      S.wk.led = led0; S.wk.red = red0; S.inbox = ib0; S.notifs = nt0; S.ui.arr = null; S.vouchers = S.vouchers.filter((x) => v0.has(x)); S.orders = S.orders.filter((o) => o0.has(o)); m.stamps = st0; invalidateCust(); }
    /* Startseiten-Karten (H3): Reihenfolge nach Nutzen; keine Vapes in irgendeiner Karte */
    { const m0 = S.settings.mkt; S.settings.mkt = true; const a = storyChapters(); S.settings.mkt = false; const b = storyChapters(); S.settings.mkt = m0;
      ok('Story „So läuft’s“: Freunde werben statt Challenges, Vorteile statt Wand, nie Vapes', !a.concat(b).some((x) => x.k === 'ch' || x.k === 'wand') && a.some((x) => x.k === 'vt') && b.some((x) => x.k === 'vt') && !/Wand|Liga|Gutschein, einlösbar/.test(JSON.stringify(a.concat(b))) && (S.settings.ref === false || a.some((x) => x.k === 'ref')) && !/vape|e-zig/i.test(JSON.stringify(a.concat(b))));
      ok('Story: Club-Kapitel nennt die eingestellten Werte', new RegExp(S.settings.stampsReq + ' Stempel').test(a[2].p) && a[2].h.includes(eNum(S.settings.stampMin))); }
    { const R = (x) => homeOrder(x).join(' '), T = (chWait() ? '' : ' wk') + ' ref how';
      ok('§106 Startseite: Warteliste läuft → kein „Du bist dabei“ und kein „Jetzt mitspielen“', (() => { const w0 = S.settings.chWait; S.settings.chWait = true; const h = wkPlayHTML(true); S.settings.chWait = false; const o = homeOrder({ rw: 'prog' }); S.settings.chWait = w0; return !/Jetzt mitspielen|Du bist dabei/.test(h) && /Warteliste/.test(h) && o.includes('wk'); })());
      ok('§106 Startseite: Mitglieder sehen kein „Karte holen“, aber Film und Hilfe', !/Karte holen|Rein in/.test(hmShort()) && /data-film/.test(hmShort()) && /so-gehts/.test(hmShort()));
      ok('Karten: 2-€-Karte immer oben, dann Spiel um 25 €', R({ rw: 'prog' }) === 'rw vt play cats rail' + T + ' loc' && R({ rw: 'ready' }) === 'rw vt play cats rail' + T + ' loc');
      ok('Startseite: Vorteile-Karte mit 4 Gratis-Sachen, ohne Wand', (() => { const h = ptsHomeHTML(); if (!S.wk || !cust(S.me)) return h === ''; return /hm-vt/.test(h) && (h.match(/class="hv-t[ "]/g) || []).length === 4 && /data-go="vorteile"/.test(h) && !/Wand|Liga/.test(h); })());
      ok('Entdecken: Hero nach dem Login gefüllt (Tüte und Produkte)', (() => { $('#sceneBag').innerHTML = $('#sceneFront').innerHTML = ''; renderHomeMore(); return !!$('#sceneBag').firstElementChild && $('#sceneFront').children.length > 0; })());
      ok('Entdecken: Laufband mit Neuem, nie Vapes, Endlos-Kopie ohne Fokus', (() => { renderTick(); const t = $('#homeTick'); if (!t || t.hidden) return true; const g = $$('.ht-g', t), ids = $$('.ht-i', g[0]).map((x) => x.dataset.open); return g.length === 2 && ids.length >= 3 && ids.every((id) => { const p = prod(id); return p && !p.adult && p.category !== 'vape'; }) && $$('.ht-i', g[1]).every((x) => x.tabIndex === -1); })());
      ok('Karten: Aktionen und Saison vor Kategorien', R({ rw: 'prog', promo: true, xmas: true }) === 'rw vt play promo xmas cats rail' + T + ' loc');
      ok('Karten: alles aktiv → volle Reihenfolge', R({ rw: 'near', promo: true, xmas: true, pwa: true }) === 'rw vt play promo xmas cats rail' + T + ' pwa loc');
      ok('§95: App-Hinweis nach erstem Einkauf direkt unter der Stempelkarte', R({ rw: 'prog', promo: false, xmas: false, pwa: 'top' }).startsWith('rw pwa vt'));
      { const m0 = S.settings.mkt, c0 = S.settings.coins; S.settings.mkt = false; S.settings.coins = false;
        ok('Marketing-Paket aus: keine Challenge-Karten, Vorteile bleiben auf der Startseite', R({ rw: 'prog', promo: true }) === 'rw vt promo cats rail ref how loc');
        ok('Marketing-Paket aus: Jetzt-Karte ohne Challenges', !/Challenge|Wand/.test(JSON.stringify(meNow())), meNow().t);
        S.settings.mkt = m0; S.settings.coins = c0; }
      { const h = zcHTML(), hh = zcHomeHTML(); if ($('#homeMore') && !$('#homeMore [data-open]')) { try { dirty(); renderHomeMore(); } catch (e) { /* Startseite noch nicht bereit */ } }
        ok('Stempel-Münze: Plätze = Stempel pro Karte, Text „Gratis-Snack“', (h.match(/class="zc-s[ "]/g) || []).length === S.settings.stampsReq && /Gratis-Snack/.test(h) && /data-zc-coin/.test(hh), h.length); }
      ok('Startseite: „Spiel um bis zu 10 €“ ist die erste Karte, mit Knopf zu den Freitags-Challenges', (() => { const f = $('#homeMore > .hm-play'); return !!f && /Spiel um bis zu 10/.test(f.textContent) && !!$('[data-wkplay]', f); })());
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
  } catch (e) { ok('Ausnahme: ' + e.message, false, String(e.stack || '').split('\n').slice(1, 3).join(' | ')); }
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
  let io = null, mo = null, held = false, q = 0, wt = 0;
  /* Seite gleitet gerade: Umschalten kostet Stil-Neuberechnung mitten in der Bewegung – sammeln und danach in einem Rutsch */
  const wait = new Set();
  function flushWait() { wt = 0; if (Pager.moving()) { wt = setTimeout(flushWait, 90); return; } wait.forEach((e) => { if (e.isConnected) set(e, held || !vis.has(e)); }); wait.clear(); }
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
    io = new IntersectionObserver((es) => { for (const x of es) { const e = x.target; if (x.isIntersecting) vis.add(e); else vis.delete(e); if (Pager.moving()) { wait.add(e); if (!wt) wt = setTimeout(flushWait, 90); } else { wait.delete(e); set(e, held || !x.isIntersecting); } } }, { rootMargin: '80px 0px' });
    mo = new MutationObserver(later);
    $$(ROOTS).forEach((r) => mo.observe(r, { childList: true, subtree: true }));
    $$('.page > .pg').forEach((r) => mo.observe(r, { childList: true }));
    /* close steigt nicht auf – in der Capture-Phase erreicht es auch später erzeugte Dialoge (Tour) */
    document.addEventListener('close', () => { if (!anyOpen()) hold(false); }, true);
    scan();
  }
  /* Dialog offen: alles Sichtbare ruht (unter dem Weichzeichner des Hintergrunds kostet jede Bewegung doppelt) */
  function hold(on) { if (held === on) return; held = on; for (const e of vis) if (e.isConnected) set(e, on); }
  /* §85 · Animationen „setzen“: Was unter unsichtbaren Eltern (App noch verborgen, Kulisse beim Einblenden, Ladescreen) startet,
     bleibt in Chrome im Hauptthread hängen, bis die Animationszustände einmal abgefragt werden. Ein getAnimations() danach
     bringt sie auf die Grafikkarte – gemessen auf Entdecken 558 → 61 ms/s Leerlauf. Jeder Anlass hat seinen eigenen Zeitpunkt
     (nicht bündeln: ein früher Anlass darf einen späteren nicht ersetzen). */
  function settle(ms = 1200) { if (document.getAnimations) setTimeout(() => document.getAnimations(), ms); }
  return { init, scan: later, hold, settle };
})();

/* ==========================================================================
   START
   ========================================================================== */
/* §93 Phase 2 · Fehlerzustand „offline“: ruhiger Hinweis oben, verschwindet von selbst, sobald das Netz zurück ist.
   Ehrlich: Karte und QR-Code liegen auf dem Gerät; neue Stempel und Nachrichten kommen erst wieder mit Netz. */
function wireNet() {
  let box = null, t = 0;
  const show = (on) => {
    clearTimeout(t);
    if (!box) { box = document.createElement('div'); box.className = 'net'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    box.classList.toggle('ok', !on);
    box.innerHTML = on ? `<i aria-hidden="true"></i><span><b>Du bist offline</b><small>${user() ? 'Karte und QR-Code gehen trotzdem. Neue Stempel siehst du, sobald du wieder online bist.' : 'Anmelden geht erst wieder mit Netz.'}</small></span>`
      : `<i aria-hidden="true"></i><span><b>Wieder online</b></span>`;
    box.hidden = false; void box.offsetWidth; box.classList.add('on');
    if (!on) t = setTimeout(() => { box.classList.remove('on'); setTimeout(() => { if (!box.classList.contains('on')) box.hidden = true; }, 300); }, 2200);
  };
  addEventListener('offline', () => show(true));
  addEventListener('online', () => { if (box && !box.hidden) show(false); });
  if (navigator.onLine === false) show(true);
}
function init() {
  liquidPress();
  document.documentElement.classList.toggle('rm', !!S.ui.rm);
  icons();
  $('#logoMark').innerHTML = wordmark(); refFromUrl(); /* §100 vor der Tür: Einladung steht sofort drauf */ gateBoot(); renderHdrAv(); inboxFavSales(); renderBell(); kkCheck(true);
  /* Perf: hinter der geschlossenen Club-Tür sieht niemand die App – Startseite und Wand-Knopf zeichnet erst renderAll() beim Öffnen
     (alle Wege zu gateClose rufen vorher renderAll) */
  const gatedBoot = document.documentElement.classList.contains('gated');
  if (!gatedBoot) renderKKNav();
  /* Statuszeile (Öffnungszeit) regelmäßig nachführen */
  setInterval(renderHeroLive, 30000);
  /* §75 2-€-Club: Comeback, Geburtstag, Ablauf-Erinnerung – beim Start (nach dem ersten Bild) und stündlich, nur App-Postfach */
  const tick = () => { if (clubTick().length) emit('club'); refCelebrate(); };
  setTimeout(tick, 2500); setInterval(tick, 3600000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) renderHeroLive(); });
  wireDialogs(); wireToast(); Reward.wire(); wireBus(); wireClicks(); wireSync(); wireVis(); wireNet();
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
  LZF[1] = (soft) => { renderCats(); renderGrid(false, soft === true); renderMixCtl(); renderMix(); };
  /* TBT: Sortiment (≈ 2.400 Elemente) beim Start auf Entdecken erst beim Aufwärmen (erste Eingabe) oder beim Wechsel */
  if (c0 === 0) LZ.dirty.add(1); else LZF[1]();
  [[2, LZF[2]], [3, LZF[3]], [4, LZF[4]]].forEach(([i, fn]) => { if (near(i)) fn(); else LZ.dirty.add(i); });
  const goRaw = Pager.go; Pager.go = (i, o) => {
    /* späte Styles noch nicht da (sehr früher Wechsel): erst laden, dann wechseln – kein ungestyltes Aufblitzen */
    if (i >= 2 && !lateReady()) { lateWait().then(() => Pager.go(i, o)); return; }
    if (i >= 2 && lateBad) lateCss();
    /* nur Seiten zeichnen, die die Animation wirklich zeigt (Weg von cur bis Ziel) – Nachbarn folgen über 'page' */
    if (LZ.dirty.size && i !== Pager.cur() && LZ.dirty.delete(i) && LZF[i]) LZF[i](); else if (i === 1) gridMore(true);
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
  /* §96: Neue Gäste stehen an der Tür – die Seiten dahinter erst vorzeichnen, wenn sie angetippt wird (oder nach 4 s Ruhe), nicht während des Ladebildschirms */
  if (c0 !== 0 || (document.documentElement.classList.contains('spl-on') && !gateOn)) { LZ.warm = true; setTimeout(idleLazy, 0); }
  else { const ev = ['pointerdown', 'keydown', 'touchstart'], warm = () => { ev.forEach((t) => removeEventListener(t, warm, true)); LZ.warm = true; lateLoad(); idleLazy(); };
    ev.forEach((t) => addEventListener(t, warm, { capture: true, passive: true }));
    /* §85 · Erster Tipp auf „Sortiment“ kostete 430 ms (Raster mit ≈ 2.400 Elementen wurde erst beim Fingerdruck gebaut).
       Jetzt: nach 4 s Ruhe im Leerlauf vorzeichnen – nach LCP, je Seite ein Idle-Slot, pausiert beim Scrollen (ric). */
    setTimeout(() => { if (!LZ.warm) warm(); }, 4000); }
  /* H4 · CLS: #app ist bis „ready“ unsichtbar (app.css). Erst wenn die eingebetteten Schriften dekodiert sind (max. 400 ms)
     und die fertig gebaute Seite gelayoutet ist, wird sie gezeigt → kein Sprung von Logo, Icons, Headline und Szene im ersten Frame. */
  Promise.race([document.fonts ? document.fonts.ready : 0, new Promise((r) => setTimeout(r, 400))]).then(() => requestAnimationFrame(() => requestAnimationFrame(() => { $('#app').classList.add('ready'); AnimGate.settle(); (window.__splAfter || ((f) => f()))(() => { Hint.init(); heroSheen(); AnimGate.settle(1500); }); if (window.__sdReady) window.__sdReady(); })));
  if (document.readyState === 'complete') ric(PWA.reg); else addEventListener('load', () => ric(PWA.reg), { once: true });
  /* PERF: späte Styles + Lernseite im Leerlauf vorladen (2 s nach dem Start) – der erste Wechsel zu Wand/Challenges/Ich und der erste Dialog
     warten dann nicht mehr aufs Netz. Bei „Datensparen“ bleibt es beim Laden auf die erste Eingabe hin. */
  if (!(navigator.connection && navigator.connection.saveData)) setTimeout(() => ric(() => lateLoad()), 2000);
  XMAS.init();
  setTimeout(() => FX.probe(), 1400);
  setTimeout(() => Reward.checkDue(), 1800);
  if (!Store.ok()) setTimeout(() => toast('Speicher nicht verfügbar – die Demo läuft nur in diesem Tab.', 'info'), 900);
  save();
  window.DD = { ver: VER, fn: () => Funnel.all(), pts: { bal: ptsBal, swap: ptsSwap, val: ptsVal, add: (n) => { wkAdd(n, 'Demo', 'demo', 'demo-' + Date.now()); commit('club'); } }, ref: { code: refCode, check: refCheck, find: refFind }, zc: { commit: () => { invalidateCust(); commit('orders', 'club', 'user', 'stock'); }, tick: clubTick, mkt: (on) => { S.settings.mkt = !!on; save(); applyMkt(); } }, toast, dayReport, reportCSV, ai: { backtest, parseCmd, churnScore, churnOf, anomaly, revenueCheck, matchProd }, get S() { return S; }, price, products, prod, avail, bookBuy, redeemVoucher, wk: { ruhm: wkRuhm, liga: wkLiga, stats: wkStats, board: wkBoard, request: wkRequest, result: wkResult, CH: WK_CH, SOON: WK_SOON }, go: (i, o) => Pager.go(i, o), page: () => Pager.cur(), pos: () => Pager.pos(), busy: () => Pager.busy(), selfTest, kpis: (p, c) => kpis(range(p, c)), codeInfo: (c) => Biz.codeInfo(c), reset: resetDemo, scenario: runScenario, get biz() { if (!BizX) { loadBiz().catch(() => {}); return undefined; } return Biz; }, loadBiz: () => loadBiz().then(() => true), version: VERSION, storage: () => Store.ok(), reward: Reward, quality: () => FX.tier(), rewardState, vouchers: () => S.vouchers.slice(), endDemo, lazyDirty: () => [...LZ.dirty], xmas: XMAS, kkBal: () => kkBal(), hero: { status: (d, s) => shopStatus(d, s), render: () => renderHeroLive(), more: () => { dirty(); renderHomeMore(); } } };
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
