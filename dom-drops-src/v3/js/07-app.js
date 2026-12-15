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
const ric = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 900 }) : (f) => setTimeout(f, 300);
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
  if (LZsoon || !LZ.dirty.size) return;
  LZsoon = setTimeout(() => { LZsoon = 0; const c = Pager.cur(), i = [...LZ.dirty].find((k) => Math.abs(k - c) <= 1); if (i == null) return; LZ.dirty.delete(i); if (LZF[i]) LZF[i](); flushSoon(); }, 0);
}
/* Leerlauf: je Idle-Slot nur eine Seite nachzeichnen – keine langen Tasks */
function idleLazy() {
  if (LZ.idle || !LZ.dirty.size) return;
  LZ.idle = ric((dl) => { LZ.idle = 0; const i = [...LZ.dirty][0]; LZ.dirty.delete(i); if (LZF[i]) LZF[i](); idleLazy(); });
}
const renderMeK0 = () => keepFocus($('#pg-profil'), renderMe);
const renderClubK0 = () => keepFocus($('#pg-club'), renderClub);
LZF[4] = renderMeK0; LZF[3] = renderClubK0;
const renderMeK = lazy(4, renderMeK0);
const renderClubK = lazy(3, renderClubK0);
const renderKKK = lazy(2, () => keepFocus($('#pg-punkte'), renderKK));
/* Kronkorken: Missionen prüfen, Navigation, Seite und Startseiten-Kacheln aktualisieren */
/* W2 · Hauptlicht: Glanzstreifen läuft einmal ≈ 650 ms nach dem Einfallen der Überschrift (nicht bei „Weniger Bewegung“) */
function heroSheen() { setTimeout(() => { const g = $('#pg-entdecken .glow.l3'); if (!g || RM() || document.documentElement.classList.contains('q-rm')) return; if (!$(':scope > .gl-s', g)) g.insertAdjacentHTML('afterbegin', '<i class="gl-s" aria-hidden="true"></i>'); g.classList.add('sh'); setTimeout(() => g.classList.remove('sh'), 1000); }, 650); }
function kkSync() { kkCheck(); renderKKNav(); renderKKK(); renderHomeMore(); }

/* ---------- Abos auf den Event-Bus ---------- */
function wireBus() {
  const bizR = () => { if (Biz.isOpen()) Biz.render(); };
  on('cart', () => { renderHeader(); renderGrid(); if ($('#dlgCart').open) renderCart(); if ($('#dlgFav').open) renderFav(); if ($('#dlgSearch').open) renderSearch(); });
  on('cart', renderClubK);
  on('cart', mainLight);
  on('favs', () => { renderGrid(); if ($('#dlgFav').open) renderFav(); renderMeK(); });
  on('orders', () => { renderGrid(); renderMeK(); renderClubK(); if ($('#dlgCart').open && CO.step === 4) renderCart(); });
  on('orders', bizR);
  on('stock', () => { dirty(); renderGrid(); if (MX.made) renderMix(); });
  on('stock', bizR);
  on('products', () => { dirty(); gridSig = ''; renderGrid(); renderHome(); });
  on('settings', () => { renderSticker(); renderHeader(); if ($('#dlgCart').open) renderCart(); renderMeK(); renderClubK(); if (MX.made) renderMix(); });
  on('settings', bizR);
  on('club', () => { renderClubK(); renderMeK(); setTimeout(() => Reward.checkDue(), 140); });
  on('club', bizR);
  on('user', () => { renderMeK(); renderClubK(); renderHdrAv(); });
  ['orders', 'club', 'user', 'favs'].forEach((ev) => on(ev, kkSync));
  ['settings', 'club', 'user', 'orders'].forEach((ev) => on(ev, renderHeroLive));
  ['products', 'stock', 'settings'].forEach((ev) => on(ev, renderHomeMore));
  /* H4 · Haptik: kurzer Tick beim Antippen einer Karte (nur mit Haptik-Schalter und ohne „Weniger Bewegung“, siehe buzz) */
  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('button.hm-card, .hm-p, .s-cat, .promo-ban button, .pc [data-open]')) buzz(6); }, { passive: true });
  /* W3 · Holo-Glanz der Abholkarte folgt Zeiger/Finger (rAF, nur transform über --hx/--hy) */
  { let raf = 0, el = null, hx = 0, hy = 0;
    document.addEventListener('pointermove', (e) => { const t = e.target.closest && e.target.closest('.hm-tk'); if (!t || RM() || document.documentElement.classList.contains('q-rm')) return; const r = t.getBoundingClientRect();
      el = t; hx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); hy = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1);
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; el.style.setProperty('--hx', hx.toFixed(3)); el.style.setProperty('--hy', hy.toFixed(3)); }); }, { passive: true }); }
  /* Touch-Ripple: kurzer Lichtkreis an der Druckstelle */
  document.addEventListener('pointerdown', (e) => {
    if (RM() || e.button > 0) return;
    const h = e.target.closest('.btn, .bbtn:not(.hold), .ai-i button, .nt-i, .qa, .sp-add, .mrow2, .nx, .bz-nav button, .biz-bnav button, [data-per], .avs-p, .s-chip'); if (!h || h.disabled) return;
    const r = h.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, sp = document.createElement('span');
    sp.className = 'rpl'; sp.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    /* W1: Glow-Knöpfe nicht abschneiden (Halo liegt außen) – Welle läuft in der Glanz-Ebene */
    if (h.classList.contains('glow')) { let g = h.querySelector(':scope > .gl-s'); if (!g) { g = document.createElement('i'); g.className = 'gl-s'; g.setAttribute('aria-hidden', 'true'); h.prepend(g); } g.appendChild(sp); } else { h.classList.add('rpl-host'); h.appendChild(sp); } setTimeout(() => sp.remove(), 560);
  }, { passive: true });
  document.addEventListener('change', (e) => { if (e.target.id === 'avFile') { avFromFile(e.target.files[0]); e.target.value = ''; } });
  on('page', () => { flushSoon(); if (Pager.cur() > 0 && !S.ui.hintSeen) { S.ui.hintSeen = true; save(); Hint.compact(); } setTimeout(stampWhenVisible, 80); });
  on('orders', demoWatch);
}

/* ---------- Altersfreigabe (Selbstauskunft) – echte Prüfung erfolgt bei der Abholung ---------- */
async function ageGate(btn, then) {
  const k = await confirmDlg({ title: 'Nur ab 18 Jahren', html: `<p>Im Bereich <b>Vape</b> findest du nikotinhaltige Produkte und Zubehör. Bitte bestätige, dass du mindestens 18 Jahre alt bist.</p><p class="cfm-small">Die Abgabe erfolgt nur bei Abholung im Laden nach Ausweiskontrolle. Ohne gültigen Ausweis keine Herausgabe. Vape-Produkte sind vom Abholrabatt, den Club-Stempeln und dem Mix Studio ausgeschlossen.</p>`, actions: [{ k: 'y', label: 'Ich bin 18 oder älter', cls: 'btn-k' }, { k: 'n', label: 'Zurück', cls: 'btn-g' }] });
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
      if (Pager.cur() === 0 && !S.ui.hintSeen && (!hp || hp.scrollTop < 40) && Pager.peek()) { peeks++; const h = el(); if (h) { h.classList.remove('demo'); void h.offsetWidth; h.classList.add('demo'); } } idlePeek(7000); }, ms);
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
  if (name === 'mix') { const openM = $$('dialog[open]').filter((d) => d.id !== 'dlgBiz' && d.id !== 'dlgMix'), go = () => openDlg($('#dlgMix')); if (openM.length) { openM.forEach((d) => closeDlg(d)); setTimeout(go, RM() ? 0 : 240); } else go(); return; }
  const i = PAGES.indexOf(name); if (i < 0) return;
  if (name === 'punkte') renderKK();
  const openD = $$('dialog[open]').filter((d) => d.id !== 'dlgBiz');
  if (openD.length) { openD.forEach((d) => closeDlg(d)); setTimeout(() => Pager.go(i), RM() ? 0 : 240); } else Pager.go(i);
}
function wireClicks() {
  document.addEventListener('click', (e) => {
    const c = (s) => e.target.closest(s); let b;
    if (c('#dlgBiz') && !c('[data-pres]') && !c('[data-reset]')) return;   // eigener Handler
    if ((b = c('#logoTop'))) { e.preventDefault(); goPage('entdecken'); return; }
    if (kkClick(e)) return;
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
    { const ab = c('[data-add],[data-inc],#pdAdd'); if (ab) { const pid = ab.dataset.add || ab.dataset.inc || (ab.id === 'pdAdd' ? PD.id : ''), pp = pid && prod(pid); if (pp && pp.adult && !S.ui.adult) { ageGate(null, () => ab.click()); return; } } }
    if ((b = c('[data-add]'))) { const id = b.dataset.add, p = prod(id); if (add(id)) { fly(b, p); toast('Zur Tüte hinzugefügt · ' + p.name, 'bag', { label: 'Ansehen', fn: () => openCart(1) }); } return; }
    if ((b = c('[data-inc]'))) { const id = b.dataset.inc, p = prod(id), q = qtyOf(id); if (add(id)) { if (b.closest('.pc')) fly(b, p); if (q) announce(p.name + ': ' + (q + 1) + ' Stück'); else toast('Zur Tüte hinzugefügt · ' + p.name, 'bag', { label: 'Ansehen', fn: () => openCart(1) }); } return; }
    if ((b = c('[data-dec]'))) { const id = b.dataset.dec, p = prod(id), q = qtyOf(id); if (q > 0) { setQty(id, q - 1); if (q - 1) announce(p.name + ': ' + (q - 1) + ' Stück'); else toast('Artikel entfernt · ' + p.name, 'trash', { label: 'Rückgängig', fn: () => { if (!qtyOf(id)) { add(id, q); announce(p.name + ' wieder in der Tüte'); } } }); } return; }
    if ((b = c('[data-fav]'))) { const added = toggleFav(b.dataset.fav); const p = prod(b.dataset.fav); $$(`[data-fav="${b.dataset.fav}"]`).forEach((x) => x.setAttribute('aria-pressed', String(added))); if (added && !RM()) { b.classList.remove('fav-pop'); void b.offsetWidth; b.classList.add('fav-pop'); sparks(b, 3); } toast(added ? p.name + ' gemerkt' : p.name + ' aus Favoriten entfernt', 'heart'); return; }
    if ((b = c('[data-cat]'))) { if (F.cat === b.dataset.cat) return; F.cat = b.dataset.cat; $$('[data-cat]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); b.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: RM() ? 'auto' : 'smooth' }); renderGrid(true); return; }
    if ((b = c('#btnSearch, #shopSearch'))) { openSearch(b); return; }
    if (c('#btnBag') || c('[data-bag]')) { if ($('#dlgBiz').open) return; $$('dialog[open]').forEach((d) => d.id !== 'dlgCart' && closeDlg(d)); openCart(1); return; }
    if (c('#btnFilter')) { renderFilter(); openDlg($('#dlgFilter')); return; }
    if (c('#btnFavs') || c('#meFavs')) { renderFav(); openDlg($('#dlgFav')); return; }
    if (c('#favAll')) { const miss = addMany(S.favs.filter((id) => prod(id)).map((id) => ({ id, qty: 1 }))); toast(miss ? 'Favoriten in der Tüte – ' + miss + ' nicht verfügbar.' : 'Alle Favoriten in der Tüte.', 'bag'); closeDlg($('#dlgFav')); return; }
    if ((b = c('[data-fc]'))) { F.country = b.dataset.fc; renderFilter(); renderGrid(true); return; }
    if ((b = c('[data-fs]'))) { F.sort = b.dataset.fs; $('#fSort').value = F.sort; renderFilter(); renderGrid(true); return; }
    if (c('#fStock')) { F.inStock = !F.inStock; renderFilter(); renderGrid(true); return; }
    if (c('#fReset')) { Object.assign(F, { max: 0, country: '', inStock: false, sort: 'feat' }); $('#fSort').value = 'feat'; renderFilter(); renderGrid(true); return; }
    if (c('[data-freset]')) { resetFilters(); return; }
    if ((b = c('[data-pdq]'))) { pdQty(int(b.dataset.pdq)); return; }
    if ((b = c('#pdAdd'))) { const p = prod(PD.id), got = add(PD.id, PD.qty); if (got) { fly(b, p); toast(got + '× ' + p.name + ' in der Tüte', 'bag'); setTimeout(() => closeDlg($('#dlgProd')), RM() ? 0 : 380); } return; }
    /* Mix Studio */
    if ((b = c('[data-mood]'))) { const m = MOODS.find((x) => x.id === b.dataset.mood); if (!m) return; Object.assign(MX, { mood: m.id, fl: m.fl.slice(), budget: m.budget, lines: MX.lines.filter((l) => l.lock) }); renderMixCtl(); buildMix(); renderMix(); const n = $(`[data-mood="${m.id}"]`); if (n) n.focus({ preventScroll: true }); if (mixLines().length) { const r = $('#mxRes'); if (r && !desk()) r.scrollIntoView({ block: 'nearest', behavior: RM() ? 'auto' : 'smooth' }); announce('Mix erstellt: ' + MX.name + ', ' + eur(mixTot().total)); } return; }
    if ((b = c('[data-fl]'))) { MX.mood = ''; const f = b.dataset.fl; if (f === 'surprise') MX.fl = MX.fl.includes('surprise') ? [] : ['surprise']; else { MX.fl = MX.fl.filter((x) => x !== 'surprise'); MX.fl = MX.fl.includes(f) ? MX.fl.filter((x) => x !== f) : MX.fl.concat(f); } renderMixCtl(); keepFocus($('#mxFlavor'), () => {}); const n = $(`[data-fl="${f}"]`); if (n) n.focus({ preventScroll: true }); return; }
    if ((b = c('[data-bq]'))) { MX.budget = int(b.dataset.bq); renderMixCtl(); const n = $(`[data-bq="${MX.budget}"]`); if (n) n.focus({ preventScroll: true }); if (MX.made) { buildMix(); renderMix(); } return; }
    if (c('#mxGo')) { if (!MX.fl.length) { toast('Wähl mindestens einen Geschmack.', 'info'); return; } buildMix(); renderMix(); if (!mixLines().length) toast('Für dieses Budget passt gerade nichts – erhöhe es ein wenig.', 'info'); else { const r = $('#mxRes'); if (r && !desk()) r.scrollIntoView({ block: 'nearest', behavior: RM() ? 'auto' : 'smooth' }); announce('Mix erstellt: ' + MX.name + ', ' + eur(mixTot().total)); } return; }
    if ((b = c('[data-mx]'))) { const [k, i] = b.dataset.mx.split('|'); mixEdit(k, int(i)); const n = $(`[data-mx="${b.dataset.mx}"]`); if (n) n.focus({ preventScroll: true }); return; }
    if (c('#mxAgain')) { buildMix(); renderMix(); return; }
    if (c('#mxShare')) { shareMix(); return; }
    if (c('#mxSave')) { if (S.mixes.length >= 8) S.mixes.pop(); S.mixes.unshift({ name: MX.name, sub: MX.sub, budget: MX.budget, fl: MX.fl.slice(), mood: MX.mood, lines: MX.lines.map((l) => ({ id: l.id, qty: l.qty })), at: Date.now() }); commit('mixes'); renderSaved(); toast('Mix gespeichert · „' + MX.name + '“', 'save'); return; }
    if (c('#mxTake')) { const L = mixLines(); if (!L.length) return; const miss = addMany(L.map((l) => ({ id: l.id, qty: l.qty }))); toast(miss ? 'Mix übernommen – ' + miss + ' Teil(e) nicht verfügbar.' : MX.name + ' ist in deiner Tüte.', 'bag'); bump(); setTimeout(() => openCart(1), RM() ? 0 : 300); return; }
    if ((b = c('[data-mload]'))) { const m = S.mixes[int(b.dataset.mload)]; if (!m) return; Object.assign(MX, { budget: m.budget, fl: m.fl || MX.fl, mood: m.mood || '', lines: m.lines.filter((l) => prod(l.id)).map((l) => ({ id: l.id, qty: l.qty, lock: false })), made: true, name: m.name, sub: m.sub || '' }); renderMixCtl(); renderMix(); toast('„' + m.name + '“ geladen', 'save'); return; }
    if ((b = c('[data-mdel]'))) { S.mixes.splice(int(b.dataset.mdel), 1); commit('mixes'); renderSaved(); renderMeK(); return; }
    /* Club & Profil */
    if (c('[data-rw-open]')) { if (c('#dlgCart')) closeDlg($('#dlgCart'), () => Reward.openPicker()); else Reward.openPicker(); return; }
    if ((b = c('[data-rw]'))) { const ok = chooseReward(b.dataset.rw); if (ok) toast(S.reward ? prod(S.reward).name + ' kommt gratis in deine Tüte.' : 'Prämie entfernt.', 'gift'); return; }
    if ((b = c('[data-hcat]'))) { F.q = ''; F.cat = b.dataset.hcat; renderCats(); gridSig = ''; renderGrid(true); Pager.go(1); return; }
    if ((b = c('[data-again]'))) { const miss = reorder(b.dataset.again); toast(miss ? 'In der Tüte – ' + miss + ' Teil(e) nicht übernommen.' : 'Alles wieder in der Tüte.', 'bag'); if (!$('#dlgCart').open) openCart(1); else { CO.step = 1; renderCart(); } return; }
    if ((b = c('[data-reorder]'))) { const miss = reorder(b.dataset.reorder); toast(miss ? 'In der Tüte – ' + miss + ' Teil(e) nicht übernommen.' : 'Alles wieder in der Tüte.', 'bag'); if (!$('#dlgCart').open) openCart(1); else { CO.step = 1; renderCart(); } return; }
    if ((b = c('[data-vote]'))) { S.votes[POLL.id] = S.votes[POLL.id] === b.dataset.vote ? undefined : b.dataset.vote; commit('vote'); renderVote(); const n = $(`[data-vote="${b.dataset.vote}"]`); if (n) n.focus({ preventScroll: true }); return; }
    if (c('#miniBag')) { miniBagGo(); return; }
    if ((b = c('[data-rail]'))) { const r = b.closest('.hm-sec').querySelector('.hm-rail'); if (r) r.scrollBy({ left: +b.dataset.rail * Math.max(160, r.clientWidth * .8), behavior: RM() ? 'auto' : 'smooth' }); return; }
    if ((b = c('[data-ticket]'))) { $$('dialog[open]').forEach((d) => d.id !== 'dlgCart' && closeDlg(d)); openCart(4, b.dataset.ticket); return; }
    if ((b = c('[data-ocancel]'))) { customerCancel(b.dataset.ocancel); return; }
    if (c('[data-pwa]')) { PWA.install(); return; }
    if (c('[data-pwa-hide]')) { S.ui.pwaHide = true; save(); renderHomeMore(); toast('Ausgeblendet. Installieren geht jederzeit im Profil.', 'info'); return; }
    if ((b = c('[data-here]'))) { const o = order(b.dataset.here); if (o && o.cust === S.me && OPEN.includes(o.status) && !o.here) { o.here = Date.now(); addLog(o.code + ' · Kunde ist da'); notify('Kunde ist da · ' + o.code, o.name + ' wartet im Laden. Demo: nur auf diesem Gerät.', 'pin'); commit('orders'); toast('Der Laden sieht jetzt, dass du da bist. (Demo, auf diesem Gerät)', 'pin'); } return; }
    if (c('[data-open-loc]')) { renderLoc(); openDlg($('#dlgLoc')); return; }
    if ((b = c('[data-uset]'))) { const k = b.dataset.uset; S.ui[k] = !S.ui[k]; save(); b.setAttribute('aria-checked', String(S.ui[k])); if (k === 'rm') document.documentElement.classList.toggle('rm', S.ui.rm); if (k === 'haptic' && S.ui.haptic && navigator.vibrate) navigator.vibrate(12); return; }
    if (c('#hdrAv')) { if (user()) { $$('dialog[open]').forEach((d) => closeDlg(d)); Pager.go(4); } else openAuth('login', () => Pager.go(4)); return; }
    if (c('[data-av-edit]')) { renderAvSheet(); openDlg($('#dlgAv')); return; }
    if ((b = c('[data-avp]'))) { const i = +b.dataset.avp; setAv(i < 0 ? null : { t: 'p', i }); return; }
    if (c('#meLogin')) { openAuth('login', () => Pager.go(4)); return; }
    if (c('#meLogout')) { S.session = null; commit('user'); toast('Abgemeldet – das Demo-Profil bleibt erhalten.', 'logout'); return; }
    /* Checkout */
    if ((b = c('[data-step]'))) { const s = int(b.dataset.step); if (s === 3 && (!CO.time || !CO.name.trim())) return; CO.step = s; renderCart(); $('#cartBody').scrollTop = 0; return; }
    if ((b = c('[data-day]'))) { CO.day = int(b.dataset.day); CO.time = null; renderCart(); const n = $(`[data-day="${CO.day}"]`); if (n) n.focus({ preventScroll: true }); return; }
    if ((b = c('[data-slot]'))) { CO.time = b.dataset.slot; $$('[data-slot]').forEach((x) => x.setAttribute('aria-checked', String(x === b))); const t = $('#toSum'); if (t) t.disabled = !(CO.time && CO.name.trim()); return; }
    if ((b = c('#reserve'))) { doReserve(b); return; }
    if (c('[data-clear]')) { confirmDlg({ title: 'Tüte leeren?', html: '<p>Alle Produkte werden aus der Tüte entfernt.</p>', actions: [{ k: 'y', label: 'Leeren', cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] }).then((k) => { if (k === 'y') { const bk = S.cart.map((l) => ({ id: l.id, qty: l.qty })), rw = S.reward; S.cart = []; S.reward = null; commit('cart', 'club'); toast('Tüte geleert.', 'trash', { label: 'Rückgängig', fn: () => { if (S.cart.length) return; addMany(bk); if (rw && openVoucher()) chooseReward(rw); commit('cart', 'club'); } }); } }); return; }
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
    if (c('#celeGo')) { if (celeDone) celeDone(); if (CO.step === 4) { /* Abholkarte bleibt sichtbar */ } return; }
  });
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'sq') scheduleSearch();
    else if (t.id === 'budRange') { MX.budget = int(t.value); renderMixCtl(); }
    else if (t.id === 'fMax') { F.max = int(t.value); const mx = int(t.max); t.style.setProperty('--v', ((F.max - 200) / (mx - 200) * 100).toFixed(1) + '%'); $('#fMaxV').textContent = eur(F.max); if (F.max >= mx) F.max = 0; renderGrid(); $('#fApply').textContent = filtered().length + ' Ergebnisse zeigen'; }
    else if (t.id === 'coName') { CO.name = t.value; const b = $('#toSum'); if (b) b.disabled = !(CO.time && CO.name.trim()); }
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
  ['1', 'Neue Bestellung simulieren', 'Eine Abholung erscheint live im Dashboard – Zähler, Karte, Reservierung.'],
  ['2', 'Sechsten Stempel erleben', 'Darius steht auf 5/6. Du bestätigst die Abholung – dann startet die Feier.'],
  ['3', 'Gratis-Snack einlösen', 'Prämie wählen → als eigene Position in die Tüte → reservieren.'],
  ['4', 'Produktpreis live ändern', 'Neuer Preis ist sofort im Shop sichtbar.'],
  ['5', 'Lagerwarnung demonstrieren', 'Bestellung reserviert Bestand – Mindestbestand-Warnung erscheint.'],
  ['6', 'Rabattaktion erstellen', 'Neue Abholrabatt-Stufe wirkt direkt im Warenkorb.']
];
const SC_ALIAS = { A: '1', B: '2a', C: '5', D: '4', E: '6' };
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
    <p class="pres-note">Empfohlen: 1 → 2 → 3 → 4 → 5 → 6. Alles läuft lokal in diesem Browser – keine echten Bestellungen, keine Kundendaten.</p>`;
  openDlg($('#dlgPres'));
}
const DEMO = { await: null };
function demoWatch() {
  if (!DEMO.await) return; const o = order(DEMO.await); if (!o) { DEMO.await = null; return; }
  if (o.status === 'cancelled') { DEMO.await = null; return; }
  if (o.status !== 'done') return;
  DEMO.await = null;
  setTimeout(() => { if (Biz.isOpen()) Biz.close(); setTimeout(() => goPage('club'), RM() ? 0 : 420); }, RM() ? 0 : 900);
}
const wait = (ms) => new Promise((r) => setTimeout(r, RM() ? Math.min(ms, 60) : ms));
function nextSlot() { const d = dayInfo(0); return d.slots.length ? { date: d.date, time: d.slots[0], label: 'Heute ' + d.slots[0] } : (() => { const m = dayInfo(1); return { date: m.date, time: m.slots[0] || '12:00', label: 'Morgen ' + (m.slots[0] || '12:00') }; })(); }
let scBusy = false;
async function runScenario(k) {
  if (scBusy) return; scBusy = true;
  try {
    closeDlg($('#dlgPres')); await wait(260);
    k = SC_ALIAS[k] || k;
    if (['1', '2', '2a', '5'].includes(k)) await loadBiz();
    if (k === 'R') { if (restoreDemo(false)) toast('Demo-Daten zurückgesetzt.', 'refresh'); else { scBusy = false; askReset(); return; } }
    if (k === 'X') { if (Biz.isOpen()) { Biz.close(); await wait(400); } Reward.play({ replay: true }); }
    if (k === '1') {
      const o = placeOrder({ lines: [{ id: 'melon-soda', qty: 2 }, { id: 'sour-ribbons', qty: 1 }, { id: 'berry-clouds', qty: 1 }, { id: 'chili-crunch', qty: 1 }], pickup: nextSlot(), name: 'Jonas', custId: 'g-1004', src: 'pres', code: order('SD-5842') ? undefined : 'SD-5842' });
      commit('orders', 'stock'); Biz.open(); Biz.V.of = 'open'; Biz.V.ov = 'cards'; Biz.V.hit = o.id; Biz.go('orders'); Biz.V.hit = o.id; Biz.render();
      await wait(350); Biz.toast('Neue Abholung · ' + o.code, 'bell'); const el = $('#oc-' + o.id); if (el) { el.classList.add('flash'); el.scrollIntoView({ block: 'center', behavior: RM() ? 'auto' : 'smooth' }); }
    }
    if (k === '2' || k === '2a') {
      const d = custRef(S.me); d.stamps = 5; S.reward = null;
      S.vouchers.filter((v) => v.cust === S.me && v.status !== 'redeemed').forEach((v) => { v.status = 'redeemed'; v.src = v.src + '·demo'; });
      S.cart = S.cart.filter(() => true); addLog('Live-Demo: ' + d.name + ' auf 5/6 gesetzt'); invalidateCust();
      const o = placeOrder({ lines: [{ id: 'peach-rings', qty: 2 }, { id: 'melon-soda', qty: 1 }, { id: 'corn-bites', qty: 1 }, { id: 'sour-ribbons', qty: 1 }], pickup: nextSlot(), name: 'Darius', custId: 'c-darius', src: 'pres' });
      ['accepted', 'preparing', 'ready'].forEach((s) => setStatus(o.id, s, 'Präsentation'));
      commit('orders', 'club', 'stock'); Biz.open(); Biz.go('orders'); Biz.drawer('order', o.id);
      if (k === '2a') { Biz.toast(o.code + ' ist abholbereit · ' + o.name + ' 5/6', 'star'); await wait(1600); await Biz.status(o.id, 'done'); await wait(1300); Biz.close(); await wait(450); Pager.go(3); }
      else { DEMO.await = o.id; Biz.toast(o.code + ' ist abholbereit · ' + o.name + ' 5/6 – jetzt „Bezahlt & abgeholt“ tippen', 'star'); }
    }
    if (k === '3') {
      if (!openVoucher()) { const v = issueVoucher(S.me, 'demo-' + Date.now()); if (v) v.celebrated = true; custRef(S.me).stamps = S.settings.stampsReq; invalidateCust(); commit('club'); }
      if (Biz.isOpen()) { Biz.close(); await wait(400); }
      goPage('club'); await wait(560); Reward.openPicker();
    }
    if (k === '5') {
      const id = 'japanese-peach-soda', p = prod(id), r = reserved(id); setProd(id, { stock: r + p.min + 2 }); addLog('Präsentation: Bestand ' + p.name + ' → ' + (r + p.min + 2) + ' (Inventur)');
      commit('stock'); Biz.open(); Biz.V.pf = 'all'; Biz.V.pq = 'peach soda'; Biz.go('products'); Biz.toast(p.name + ': ' + (p.min + 2) + ' verfügbar · Mindestbestand ' + p.min, 'box'); await wait(1500);
      const o = placeOrder({ lines: [{ id, qty: 3 }, { id: 'honey-butter-chips', qty: 0 }], pickup: nextSlot(), name: 'Leon', custId: 'c-leon', src: 'pres' });
      commit('orders', 'stock'); Biz.V.pq = ''; Biz.V.pf = 'low'; Biz.render(); Biz.toast('Neue Abholung ' + o.code + ' · Mindestbestand erreicht: ' + p.name, 'alert');
    }
    if (k === '4') {
      const id = 'melon-soda', p = prod(id), base0 = CATALOG.find((x) => x.id === id).priceInCents, np = p.list === 279 ? base0 : 279; setProd(id, { priceInCents: np }); addLog('Präsentation: Preis ' + p.name + ' ' + eur(p.priceInCents) + ' → ' + eur(np));
      commit('products', 'stock', 'cart'); if (Biz.isOpen()) { Biz.close(); await wait(400); }
      F.cat = 'all'; F.q = ''; renderCats(); gridSig = ''; renderGrid(); Pager.go(1); await wait(600);
      const el = $(`#grid .pc[data-id="${id}"]`); if (el) { el.scrollIntoView({ block: 'center', behavior: RM() ? 'auto' : 'smooth' }); await wait(450); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); sparks(el, 9); }
      toast(p.name + ' jetzt ' + eur(np) + ' (vorher ' + eur(p.list) + ')', 'tag');
    }
    if (k === '6') {
      const old = S.settings.pct, n = old === 15 ? 10 : 15; S.settings.pct = n; addLog('Präsentation: Abholrabatt ' + old + ' % → ' + n + ' %');
      if (!S.cart.length) addMany(DOM_MIX.map((id) => ({ id, qty: 1 })));
      commit('settings', 'cart', 'products'); if (Biz.isOpen()) { Biz.close(); await wait(400); }
      openCart(1); toast('Abholrabatt jetzt ' + n + ' % ab ' + eur(S.settings.threshold), 'tag');
    }
    scDone.add(k);
  } catch (e) { toast('Szenario nicht möglich: ' + (String(e.message).startsWith('stock') ? 'Bestand reicht nicht – bitte Demo zurücksetzen.' : e.message), 'info'); }
  scBusy = false;
}
async function askReset() {
  const k = await confirmDlg({ title: 'Demo zurücksetzen?', html: '<p>Bestellungen, Bestand, Stempel, Preise, Einstellungen, Warenkorb und Mixe gehen auf den Ausgangszustand. Angelegte Demo-Konten bleiben erhalten.</p>', actions: [{ k: 'y', label: 'Zurücksetzen', cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] });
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
function renderAll() { renderHome(); renderHomeMore(); renderCats(); renderGrid(true); renderMixCtl(); renderMix(); renderKK(); renderKKNav(); renderClub(); renderMe(); renderHeader(); if (Biz.isOpen()) Biz.render(); }

/* ---------- Tab-Synchronisation ohne Schleifen ---------- */
function wireSync() {
  addEventListener('storage', (e) => {
    if (e.key !== KEY || !e.newValue) return;
    let n; try { n = JSON.parse(e.newValue); } catch (er) { return; }
    const page = S.ui.page; S = validate(n); S.ui.page = page; dirty(); invalidateCust(); gridSig = '';
    renderHeader(); renderGrid(); renderClub(); renderMe(); renderSticker(); if (MX.made) renderMix(); if (Biz.isOpen()) Biz.render(); if ($('#dlgCart').open) renderCart();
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
    const pk = { date: todayISO(), time: '18:00', label: 'Heute 18:00' };
    ok('14,99 € Warenwert: kein Rabatt', price([{ qty: 1, price: 1499, dep: 0 }]).discount === 0);
    ok('15,00 € Warenwert: 1,50 € Rabatt', price([{ qty: 1, price: 1500, dep: 0 }]).discount === 150);
    const t = price([{ qty: 5, price: 300, dep: 25 }]); ok('Pfand wird nicht rabattiert', t.discount === 150 && t.dep === 125 && t.total === 1475);
    ok('Rundung kaufmännisch in Cent', price([{ qty: 1, price: 1505, dep: 0 }]).discount === 151 && price([{ qty: 1, price: 1504, dep: 0 }]).discount === 150);
    ok('SD-4827 = 14,42 € · 5 Produkte', order('SD-4827').totals.total === 1442 && order('SD-4827').totals.items === 5);
    const ms = prod('melon-soda'); ok('Melon Soda: 24 / 3 reserviert / 21 verfügbar / Min 10', ms.stock === 24 && reserved('melon-soda') === 3 && avail('melon-soda') === 21 && ms.min === 10);
    ok('4 Produkte am Mindestbestand', lowList().length === 4, lowList().map((p) => p.id).join());
    const a0 = avail('peach-rings');
    const o = placeOrder({ lines: [{ id: 'peach-rings', qty: 2 }, { id: 'sour-ribbons', qty: 3 }], pickup: pk, name: 'Test', custId: 'c-max' });
    ok('Reservierung senkt Verfügbarkeit', avail('peach-rings') === a0 - 2);
    ok('Storno gibt Bestand frei', setStatus(o.id, 'cancelled').ok && avail('peach-rings') === a0);
    ok('Doppeltes Storno wirkungslos', !setStatus(o.id, 'cancelled').ok);
    const s0 = prod('peach-rings').stock, st0 = S.cust.find((c) => c.id === 'c-max').stamps;
    const o2 = placeOrder({ lines: [{ id: 'peach-rings', qty: 2 }, { id: 'sour-ribbons', qty: 3 }], pickup: pk, name: 'Test', custId: 'c-max' });
    ok('Ungültiger Statussprung abgelehnt', !setStatus(o2.id, 'done').ok);
    ['accepted', 'preparing', 'ready', 'done'].forEach((s) => setStatus(o2.id, s));
    ok('Abholung bucht Bestand ab', prod('peach-rings').stock === s0 - 2 && avail('peach-rings') === a0 - 2);
    ok('Genau ein Stempel pro Bestellung', S.cust.find((c) => c.id === 'c-max').stamps === st0 + 1);
    const again = setStatus(o2.id, 'done'), again2 = complete(o2);
    ok('Doppelte Abholbestätigung ohne Wirkung', !again.ok && !again2 && S.cust.find((c) => c.id === 'c-max').stamps === st0 + 1 && prod('peach-rings').stock === s0 - 2);
    const o3 = placeOrder({ lines: [{ id: 'corn-bites', qty: 1 }], pickup: pk, name: 'Klein', custId: 'c-leon' }); const l0 = S.cust.find((c) => c.id === 'c-leon').stamps;
    ['accepted', 'preparing', 'ready', 'done'].forEach((s) => setStatus(o3.id, s));
    ok('Kein Stempel unter 10 € Warenwert', S.cust.find((c) => c.id === 'c-leon').stamps === l0);
    let thr = false; try { placeOrder({ lines: [{ id: 'melon-soda', qty: 999 }], pickup: pk }); } catch (e) { thr = true; } ok('Überbuchung verhindert', thr);
    let thr2 = false; try { placeOrder({ lines: [], pickup: pk }); } catch (e) { thr2 = true; } ok('Leere Bestellung verhindert', thr2);
    setQty('melon-soda', -5); ok('Keine negativen Mengen', qtyOf('melon-soda') === 0);
    setQty('melon-soda', 999); ok('Menge ≤ verfügbarer Bestand', qtyOf('melon-soda') === avail('melon-soda'));
    S.cart = []; const dz = custRef('c-darius'); dz.stamps = 5; S.vouchers = S.vouchers.filter((v) => v.cust !== 'c-darius');
    ok('Ohne Gutschein keine Prämie', !chooseReward('peach-rings') && !S.reward);
    const o5 = placeOrder({ lines: [{ id: 'chili-crunch', qty: 2 }, { id: 'melon-soda', qty: 2 }], pickup: pk, name: 'Darius', custId: 'c-darius' });
    ['accepted', 'preparing', 'ready', 'done'].forEach((s) => setStatus(o5.id, s));
    const vs = () => S.vouchers.filter((v) => v.cust === 'c-darius');
    ok('5→6: genau ein Gutschein', vs().length === 1 && vs()[0].status === 'available' && dz.stamps === 6, vs().length);
    complete(o5); setStatus(o5.id, 'done'); ok('Doppelte Bestätigung: kein zweiter Gutschein', vs().length === 1);
    ok('Feier fällig, bis gespeichert', celebrationDue() && (celebrationDue().celebrated = true, !celebrationDue()));
    ok('Prämie wählbar bei Gutschein', chooseReward('peach-rings') && S.reward === 'peach-rings' && totals().total === 0);
    const tR = totals(); S.cart = [{ id: 'melon-soda', qty: 5 }]; const tR2 = totals(); ok('Prämie zählt nicht zur Rabattschwelle', tR.discount === 0 && tR2.discount === price(cartLines()).discount);
    S.cart = [];
    const o6 = placeOrder({ lines: [{ id: 'chili-crunch', qty: 3 }], reward: 'peach-rings', pickup: pk, name: 'Darius', custId: 'c-darius' });
    ok('Reservierte Prämie', vs()[0].status === 'reserved' && vs()[0].order === o6.id);
    setStatus(o6.id, 'cancelled'); ok('Storno: Prämie bleibt erhalten', vs()[0].status === 'available');
    chooseReward('peach-rings');
    const o4 = placeOrder({ lines: [{ id: 'chili-crunch', qty: 3 }], reward: 'peach-rings', pickup: pk, name: 'Darius', custId: 'c-darius' });
    ['accepted', 'preparing', 'ready', 'done'].forEach((s) => setStatus(o4.id, s));
    ok('Prämie eingelöst → Karte neu + Stempel', dz.stamps === 1 && o4.rewardUsed && vs()[0].status === 'redeemed');
    let thr3 = false; try { placeOrder({ lines: [{ id: 'chili-crunch', qty: 1 }], reward: 'peach-rings', pickup: pk, name: 'Darius', custId: 'c-darius' }); } catch (e) { thr3 = true; } ok('Eingelöster Gutschein nicht erneut nutzbar', thr3);
    S.settings.pct = 20; ok('Reservierungen behalten ihre Preise', order('SD-4827').totals.total === 1442);
    ok('Neue Rabattstufe wirkt auf neue Warenkörbe', price([{ qty: 1, price: 2000, dep: 0 }]).discount === 400);
    S.settings.pct = 10;
    MX.fl = ['sour']; MX.budget = 1000; MX.lines = []; buildMix(); ok('Mix bleibt im Budget (10 €)', mixLines().length > 0 && mixTot().total <= 1000, eur(mixTot().total));
    MX.fl = ['surprise']; MX.budget = 3000; MX.lines = []; buildMix(); ok('Mix bleibt im Budget (30 €)', mixTot().total <= 3000, eur(mixTot().total));
    MX.fl = ['salty']; MX.budget = 1500; MX.lines = []; buildMix(); ok('Mix „Salzig“ nur salzige Produkte', mixLines().length > 0 && mixLines().every((l) => prod(l.id).tags.includes('salty')));
    MOODS.forEach((m) => { Object.assign(MX, { mood: m.id, fl: m.fl.slice(), budget: m.budget, lines: [] }); buildMix(); ok('Stimmung ' + m.label + ' im Budget', mixLines().length > 0 && mixTot().total <= m.budget && MX.name === m.label, eur(mixTot().total)); });
    Object.assign(MX, { mood: 'welt', fl: ['surprise'], budget: 2500, lines: [] }); buildMix(); ok('Weltreise: ≥ 4 Länder', new Set(mixLines().map((l) => prod(l.id).country)).size >= 4);
    MX.mood = ''; ok('Kein Vape im Mix-Pool', mixPool(new Set()).every((p) => !p.adult) && promoLive().every((p) => !p.adult));
    ok('Vape ohne Rabatt', (() => { const v = prod('vape-liquid-tabak'), t = price([{ qty: 1, price: 1600, dep: 0 }, { qty: 1, price: v.priceInCents, dep: 0, ex: true }]); return t.discount === 160 && t.ex === v.priceInCents; })());
    /* Kronkorken */
    ok('Kronkorken: 10 pro € auf rabattierten Warenwert', kkPts({ totals: price([{ qty: 1, price: 2000, dep: 25 }]) }) === 180);
    ok('Kronkorken: Vape und Pfand bringen 0', kkPts({ totals: price([{ qty: 2, price: 1999, dep: 0, ex: true }, { qty: 1, price: 0, dep: 25 }]) }) === 0);
    ok('Kronkorken: Willkommensbonus genau einmal', S.kk.led.filter((e) => e.id === 'k-welcome').length === 1 && (kkInit(S), S.kk.led.filter((e) => e.id === 'k-welcome').length === 1));
    ok('Ziehung deterministisch (gleicher Zufallswert → gleicher Gewinn)', kkPick('a1b2c3d4ff', ['A', 'B', 'C', 'D']) === kkPick('a1b2c3d4ff', ['A', 'B', 'C', 'D']));
    /* Phase 4: Prognose per Backtest, Abwanderung und Auffälligkeiten mit festen Beispielen, Befehlszeile mit 31 Sätzen */
    const BT = products().filter((p) => !p.adult).map((p) => backtest(p.id)).filter(Boolean), avg = (k) => BT.reduce((a, x) => a + x[k], 0) / BT.length;
    ok('Prognose: Backtest schlägt den 28-Tage-Schnitt (MAE ' + avg('mae').toFixed(2) + ' < ' + avg('maeFlat').toFixed(2) + ')', BT.length >= 20 && avg('mae') < avg('maeFlat'));
    ok('Prognose: Wochenabweichung im Mittel unter 35 % (' + Math.round(avg('mape') * 100) + ' %)', avg('mape') < .35);
    const f0 = forecast('melon-soda', 0), f1 = forecast('melon-soda', 1e6);
    ok('Prognose: ohne Bestand reicht es keinen Tag, Bestellvorschlag > 0', f0.days !== null && f0.days < 1 && f0.order > 0);
    ok('Prognose: riesiger Bestand → keine Bestellung', f1.order === 0 && f1.days === null);
    ok('Prognose: Sonntag (geschlossen) zählt 0', f0.sf[0] === 0 && f0.next.every((v, i) => wdAgo(-i) !== 0 || v === 0));
    const D0 = Date.UTC(2026, 0, 31, 12), dd = (n) => D0 - n * DAY;
    const cA = churnScore([dd(40), dd(33), dd(26), dd(19)], D0), cB = churnScore([dd(21), dd(14), dd(7), dd(2)], D0), cC = churnScore([dd(10), dd(3)], D0), cD = churnScore([dd(9), dd(8), dd(7), dd(6)], D0);
    ok('Abwanderung: 19 Tage weg bei 7-Tage-Rhythmus → Risiko', cA && cA.risk && cA.med === 7 && cA.since === 19);
    ok('Abwanderung: regelmäßig da → kein Risiko', cB && !cB.risk);
    ok('Abwanderung: unter 3 Besuchen keine Aussage', cC === null);
    ok('Abwanderung: unter 7 Tagen nie Risiko', cD && !cD.risk);
    const AR = [1000, 1040, 980, 1010, 995, 1025, 970, 1005];
    ok('Auffälligkeit: 20,00 € statt ~10 € wird markiert', anomaly(2000, AR).flag && anomaly(2000, AR).z > 3);
    ok('Auffälligkeit: 10,20 € ist normal', !anomaly(1020, AR).flag);
    ok('Auffälligkeit: Einbruch auf 3,00 € wird markiert', anomaly(300, AR).flag && anomaly(300, AR).z < -3);
    const PU = pairUp([{ id: 'melon-soda', qty: 1 }]);
    ok('Passt dazu: ergänzt Getränk mit Snack/Süßem, nie Vape, nichts doppelt', PU.length === 2 && PU.every((x) => !x.p.adult && x.p.id !== 'melon-soda' && x.p.category !== 'drinks' && x.why));
    const PCL = products(), PT = [
      ['Preis Melon Soda 2,79', (r) => r.k === 'price' && r.p.id === 'melon-soda' && r.cents === 279],
      ['preis melon soda auf 3', (r) => r.k === 'price' && r.p.id === 'melon-soda' && r.cents === 300],
      ['Melon Soda kostet 2,49 €', (r) => r.k === 'price' && r.p.id === 'melon-soda' && r.cents === 249],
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
      ['SD-4829 annehmen', (r) => r.k === 'status' && r.code === 'SD-4829' && r.s === 'accepted'],
      ['4827 bereit', (r) => r.k === 'status' && r.code === 'SD-4827' && r.s === 'ready'],
      ['abgeholt SD-4828', (r) => r.k === 'status' && r.code === 'SD-4828' && r.s === 'done'],
      ['sd 4831 ist fertig', (r) => r.k === 'status' && r.code === 'SD-4831' && r.s === 'ready'],
      ['stornieren SD-4829', (r) => r.k === 'status' && r.code === 'SD-4829' && r.s === 'cancelled'],
      ['erinnere SD-4828', (r) => r.k === 'remind' && r.code === 'SD-4828'],
      ['SD-4828 erinnern', (r) => r.k === 'remind' && r.code === 'SD-4828'],
      ['SD-4827 +15', (r) => r.k === 'shift' && r.code === 'SD-4827'],
      ['verschiebe 4827 um +15 min', (r) => r.k === 'shift' && r.code === 'SD-4827'],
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
    { const o = placeOrder({ lines: [{ id: 'melon-soda', qty: 6 }], pickup: pk }); setStatus(o.id, 'accepted'); setStatus(o.id, 'preparing'); setStatus(o.id, 'ready'); const b0 = kkBal(); setStatus(o.id, 'done');
      ok('Abholung schreibt Kronkorken gut (einmalig)', kkBal() - b0 === kkPts(o) && kkPts(o) > 0 && (kkOrder(o), kkBal() - b0 === kkPts(o)), kkBal() - b0); }
    /* Benachrichtigungen */
    { const b = berlin(), mm = b.min + 60, pk = { date: mm >= 1440 ? dayInfo(1).date : b.date, time: hm(mm % 1440), label: 'Test ' + hm(mm % 1440) };
      const o = placeOrder({ lines: [{ id: 'melon-soda', qty: 1 }], pickup: pk, name: 'QA', custId: 'c-qa' });
      ok('Abholzeit (Berlin) wird in Zeitstempel umgerechnet', Math.abs(pickupAt(o) - (nowMin() + 60 * MIN)) < 2 * MIN);
      setStatus(o.id, 'accepted'); setStatus(o.id, 'preparing'); setStatus(o.id, 'ready');
      const pl = msgPlanned(o);
      ok('Abholbereit: Hinweis angezeigt, Erinnerung −15 Min und „Wir warten noch“ +20 Min geplant', o.msgs.some((m) => m.k === 'accepted' && m.st === 'sent') && o.msgs.some((m) => m.k === 'ready' && m.st === 'sent') && pl.length === 2 && pl[0].k === 'remind' && pl[0].due === pickupAt(o) - 15 * MIN && pl[1].k === 'wait' && pl[1].due === pickupAt(o) + 20 * MIN);
      ok('Nächste Benachrichtigung je Kunde', (msgNext('c-qa') || {}).m === pl[0]);
      pl[0].due = Date.now() - 1; const t = msgTick();
      ok('Fällige Erinnerung wird genau einmal ausgelöst', t.length === 1 && pl[0].st === 'sent' && msgTick().length === 0);
      const w = msgPlanned(o)[0].due, t0 = pickupAt(o), mv = movePickup(o, 15);
      ok('Abholzeit +15 Min plant neu (bis Ladenschluss)', mv ? pickupAt(o) - t0 === Math.min(15, S.settings.close - (berlin(new Date(t0)).min)) * MIN && msgPlanned(o).find((m) => m.k === 'wait').due === w + (pickupAt(o) - t0) && o.msgs.some((m) => m.k === 'moved') : o.pickup.time === pk.time);
      S.mute['c-qa'] = true; ok('Hinweise aus: nichts wird angezeigt', msgNow(o).st === 'off');
      setStatus(o.id, 'done'); ok('Nach der Abholung entfallen geplante Hinweise', !msgPlanned(o).length && msgTick().length === 0); }
    ok('Produktfoto: nur echte Bild-data-URLs', okImg('data:image/jpeg;base64,AAAA') && !okImg('javascript:alert(1)') && !okImg('data:image/svg+xml;base64,AAAA') && ART.product({ img: 'data:image/png;base64,AAAA' }).startsWith('<img') && validate(Object.assign(JSON.parse(JSON.stringify(S)), { prod: { x: { img: 'x" onerror="alert(1)' } } })).prod.x.img === undefined);
    ok('Vape zählt nicht zur Rabattschwelle', price([{ qty: 1, price: 1000, dep: 0 }, { qty: 1, price: 1999, dep: 0, ex: true }]).discount === 0);
    const k = kpis(range('30')), near = (v, g, tol) => Math.abs(v - g) / g <= tol;
    ok('KPI Umsatz ≈ 12.480 €', near(k.revenue, 1248000, .06), eur(k.revenue)); ok('KPI Bestellungen ≈ 684', near(k.orders, 684, .06), k.orders);
    ok('KPI Ø Warenkorb ≈ 18,25 €', near(k.avg, 1825, .05), eur(k.avg)); ok('KPI Wiederkehrende ≈ 38 %', near(k.returning, .38, .12), (k.returning * 100).toFixed(1));
    ok('KPI Club-Mitglieder = 327', k.members === 327, k.members); ok('KPI Stempel ≈ 512', near(k.stamps, 512, .08), k.stamps); ok('KPI Prämien ≈ 48', near(k.rewards, 48, .2), k.rewards);
    ok('Code-Prüfung', Biz.checkCode('4828').ok && !Biz.checkCode('SD-4829').ok && !Biz.checkCode('SD-0000').o);
    /* P5.4 · Aktionen: Vape-Sperre, Marge, Zeitraum */
    { const d = todayISO(), V1 = 'vape-liquid-tabak', mk = (pid, pct, from, to) => ({ id: 't' + pid + from, pid, pct, from, to });
      ok('Aktion: Regel sperrt Vapes (18+)', !promoOk(mk(V1, 10, d, d), prod(V1)) && promoOk(mk('melon-soda', 10, d, d), prod('melon-soda')) && /Vape/.test(BizX.promoErr(mk(V1, 10, d, d), prod(V1))));
      ok('Aktion: Vape-Aktion fliegt beim Laden raus', validate(Object.assign(defaults(), { promos: [mk(V1, 20, d, d), mk('melon-soda', 10, d, d)] })).promos.map((x) => x.pid).join() === 'melon-soda');
      S.promos = [mk(V1, 20, d, d)]; dirty(); ok('Aktion: auch manipuliert kein Vape-Aktionspreis', !prod(V1).promo && prod(V1).priceInCents === prod(V1).list);
      S.promos = [mk('melon-soda', 10, d, d)]; dirty(); const ms = prod('melon-soda'), sp = ms.list - Math.floor((ms.list * 10 + 50) / 100), U2 = Biz.U;
      ok('Aktion: Preis −10 % in Cent gerundet', ms.promo && ms.priceInCents === sp && salePrice(249, 10) === 224 && salePrice(1999, 15) === 1699, eur(ms.list) + ' → ' + eur(ms.priceInCents));
      ok('Aktion: Marge = (Aktionspreis − EK) / Aktionspreis', Math.abs(U2.marg(sp, ms.cost) - (sp - ms.cost) / sp) < 1e-9 && U2.marg(sp, ms.cost) < U2.marg(ms.list, ms.cost), Math.round(U2.marg(sp, ms.cost) * 100) + ' %');
      S.cart = [{ id: 'melon-soda', qty: 1 }]; ok('Aktion: neue Tüte mit Aktionspreis, Reservierungen unverändert', cartLines()[0].price === sp && order('SD-4827').totals.total === 1442); S.cart = [];
      ok('Aktion: Banner zeigt nur Nicht-Vapes', promoLive().filter((p) => p.promo).every((p) => !p.adult) && promoLive().some((p) => p.id === 'melon-soda' && p.promo));
      S.promos = [mk('melon-soda', 10, addDays(d, 1), addDays(d, 3)), mk('grape-pop', 10, addDays(d, -3), addDays(d, -1)), mk('corn-bites', 10, addDays(d, -2), d)]; dirty();
      ok('Aktion: Zeitraum inklusive, geplante und abgelaufene ohne Wirkung', !prod('melon-soda').promo && !prod('grape-pop').promo && !!prod('corn-bites').promo);
      ok('Aktion: ungültiger Zeitraum und Überschneidung abgelehnt', !!BizX.promoErr(mk('lemon-fizz', 10, d, addDays(d, -1)), prod('lemon-fizz')) && !!BizX.promoErr(mk('lemon-fizz', 60, d, d), prod('lemon-fizz')) && /schon eine Aktion/.test(BizX.promoErr(mk('melon-soda', 5, addDays(d, 2), addDays(d, 9)), prod('melon-soda'))) && !BizX.promoErr(mk('lemon-fizz', 10, d, addDays(d, 6)), prod('lemon-fizz')));
      S.promos = []; dirty();
      const [y, m0, dd] = d.split('-').map(Number), sun = addDays(d, (7 - new Date(Date.UTC(y, m0 - 1, dd)).getUTCDay()) % 7), r1 = parseCmd('Aktion Melon Soda −10 % bis Sonntag', PCL), r2 = parseCmd('aktion grape pop 15% bis 24.12.', PCL);
      ok('Befehl „Aktion Melon Soda −10 % bis Sonntag“', r1.k === 'promo' && r1.p.id === 'melon-soda' && r1.pct === 10 && r1.to === sun, r1.to);
      ok('Befehl „Aktion … bis 24.12.“ / Tagesabschluss / Theke / scanne', r2.k === 'promo' && /-12-24$/.test(r2.to) && r2.to >= d && parseCmd('Tagesabschluss').k === 'report' && parseCmd('Theke').k === 'theke' && parseCmd('scanne').k === 'scan' && parseCmd('Aktion Melon Soda −10 % bis Gestern', PCL).k === 'err'); }
    /* P5.4 · Tagesabschluss: Summen gegen Rohdaten, CSV gegen Bericht */
    { const r = dayReport(0), H = genHistory().orders.filter((o) => o.ago === 0), own = S.orders.filter((o) => o.src !== 'seed-hist' && agoOf(o.createdAt) === 0);
      const dn = own.filter((o) => o.status === 'done'), cn = own.filter((o) => o.status === 'cancelled'), sum = (L, f) => L.reduce((a, o) => a + f(o), 0);
      ok('Tagesabschluss: Umsatz und Abholungen = Rohdaten', r.rev === sum(H, (o) => o.total) + sum(dn, (o) => o.totals.total) && r.done === H.length + dn.length, eur(r.rev) + ' · ' + r.done);
      ok('Tagesabschluss: Storno-Quote = Stornos / alle Bestellungen', cn.length > 0 && Math.abs(r.storno - cn.length / (H.length + own.length)) < 1e-9, (r.storno * 100).toFixed(1) + ' %');
      const tp = {}; H.forEach((o) => o.L.forEach((l) => (tp[l[0]] = (tp[l[0]] || 0) + l[1] * l[2]))); own.filter((o) => o.status !== 'cancelled').forEach((o) => o.lines.forEach((l) => (tp[l.id] = (tp[l.id] || 0) + l.qty * l.price)));
      ok('Tagesabschluss: Top-Produkt = Rohdaten', r.top.length && r.top[0].rev === Math.max(...Object.values(tp)));
      const csv = reportCSV(r), L = csv.replace(/^﻿/, '').split('\r\n'), i = L.findIndex((x) => x.startsWith('Uhrzeit;')), R2 = L.slice(i + 1).filter(Boolean).map((x) => x.split(';'));
      const cents = (v) => Math.round(parseFloat(v.replace(',', '.')) * 100), ab = R2.filter((x) => x[2] === 'abgeholt');
      ok('Tagesabschluss: CSV-Zeilen ergeben dieselbe Summe', csv.charCodeAt(0) === 0xFEFF && i > 0 && sum(ab, (x) => cents(x[7])) === r.rev && ab.length === r.done && R2.filter((x) => x[2] === 'storniert').length === cn.length, ab.length + ' Zeilen'); }
    /* Startseiten-Karten (H3): Reihenfolge nach Nutzen in 5 Zuständen; keine Vapes in irgendeiner Karte */
    { const R = (x) => homeOrder(x).join(' '), T = ' mix kk how loc';
      ok('Karten: neu ohne alles → Stöbern vor Stempeln', R({ rw: 'prog' }) === 'cats rw rail' + T);
      ok('Karten: Abholung zuerst, bereite Prämie direkt danach', R({ tk: true, rw: 'ready' }) === 'tk rw cats rail' + T);
      ok('Karten: Aktionen und Saison vor Kategorien', R({ rw: 'prog', promo: true, xmas: true }) === 'promo xmas cats rw rail' + T);
      ok('Karten: 1 Stempel fehlt → Stempel nach oben, „Nochmal“ nach Kategorien', R({ rw: 'near', again: true }) === 'rw cats again rail' + T);
      ok('Karten: alles aktiv → volle Reihenfolge', R({ tk: true, rw: 'prog', promo: true, again: true, xmas: true, pwa: true }) === 'tk promo xmas cats again rw rail pwa' + T);
      const hm = $('#homeMore'), ids = hm ? [...hm.querySelectorAll('[data-open]')].map((b) => b.dataset.open) : [];
      ok('Karten: keine Vapes in Startseiten-Karten (' + ids.length + ' Produkte geprüft)', !!hm && ids.length > 0 && ids.every((id) => { const p = prod(id); return p && !p.adult && p.category !== 'vape'; }));
      const ag = againOf(); ok('Karten: „Nochmal“ nur aktive, verfügbare Produkte, 18+ nur nach Altersangabe', !ag || ag.L.every((x) => (!x.p.adult || S.ui.adult) && x.p.active && avail(x.id) >= x.qty)); }
    /* Hero-Status (H2): Statuszeile aus Öffnungszeiten, Vorbereitungszeit und Ruhetag (Di 15.12., So 20.12., Sa 19.12.2026) */
    { const set = { open: 720, close: 1200, prep: 20 }, at = (iso) => shopStatus(new Date(iso), set), T = (r) => r.txt + ' | ' + (r.pk ? r.pk.txt : '');
      ok('Hero-Status: vor Öffnung', T(at('2026-12-15T09:00:00Z')) === 'Öffnet heute 12:00 | Abholung ab 12:00');
      ok('Hero-Status: offen + nächste Abholung', T(at('2026-12-15T15:30:00Z')) === 'Geöffnet · bis 20:00 | Abholung ab 17:00');
      ok('Hero-Status: 10 Min vor Schluss', T(at('2026-12-15T18:50:00Z')) === 'Schließt in 10 Min | Abholung morgen ab 12:00' && at('2026-12-15T18:50:00Z').st === 'soon');
      ok('Hero-Status: Ruhetag', T(at('2026-12-20T13:00:00Z')) === 'Heute Ruhetag · öffnet morgen 12:00 | Abholung morgen ab 12:00');
      ok('Hero-Status: Samstagabend → Montag', T(at('2026-12-19T20:00:00Z')) === 'Öffnet Mo 12:00 | Abholung Mo ab 12:00'); }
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
   START
   ========================================================================== */
function init() {
  document.documentElement.classList.toggle('rm', !!S.ui.rm);
  icons();
  $('#logoMark').innerHTML = wordmark(); renderHdrAv(); kkCheck(true); renderKKNav();
  /* Benachrichtigungen: fällige Hinweise auslösen, Countdowns nachführen */
  const msgLoop = () => {
    const out = msgTick();
    if (out.length) { out.forEach(({ o, m }) => { msgShow(o, m); if (m.st === 'sent' && (m.k === 'remind' || m.k === 'wait')) notify(MSG[m.k].l + ' angezeigt · ' + o.code, o.name + ' · App-Hinweis (Demo)', 'bell'); }); commit('orders'); }
    $$('time[data-cd]').forEach((el) => { el.textContent = inMin(+el.dataset.cd); });
    $$('[data-prog]').forEach((el) => el.style.setProperty('--p', tkProg(order(el.dataset.prog)).toFixed(3)));
    renderHeroLive();
  };
  msgLoop(); setInterval(msgLoop, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) msgLoop(); });
  wireDialogs(); wireToast(); Reward.wire(); wireBus(); wireClicks(); wireSync(); wireVis();
  Pager.init();
  /* Start: nur sichtbare Seite ±1 sofort zeichnen, Rest im Leerlauf – kürzerer erster Long Task */
  const p0 = PAGES.indexOf((location.hash || '').slice(1)), c0 = p0 >= 0 ? p0 : 0, near = (i) => Math.abs(i - c0) <= 1;
  LZF[2] = () => keepFocus($('#pg-punkte'), renderKK);
  FX.decide(); /* Stufe aus Kernen/Speicher/Datensparen sofort – die Bildraten-Messung kann sie danach noch senken */
  renderHome(); renderHomeMore(); renderHeader(); tiltCard(); sceneParallax(); tileTilt();
  /* Shop-Raster + Mix: beim Start auf Entdecken erst nach dem ersten Frame (eigener Task) */
  LZF[1] = () => { renderCats(); renderGrid(); renderMixCtl(); renderMix(); };
  if (c0 === 0) { LZ.dirty.add(1); requestAnimationFrame(() => setTimeout(() => { if (LZ.dirty.delete(1)) LZF[1](); }, 0)); } else LZF[1]();
  [[2, LZF[2]], [3, renderClub], [4, renderMe]].forEach(([i, fn]) => { if (near(i)) fn(); else LZ.dirty.add(i); });
  const goRaw = Pager.go; Pager.go = (i, o) => {
    /* nur Seiten zeichnen, die die Animation wirklich zeigt (Weg von cur bis Ziel) – Nachbarn folgen über 'page' */
    if (LZ.dirty.size) { const c = Pager.cur(); for (let k = Math.min(c, i); k <= Math.max(c, i); k++) if (k !== c && LZ.dirty.delete(k) && LZF[k]) LZF[k](); }
    goRaw(i, o);
  };
  on('drag', () => { if (LZ.dirty.size) flushLazy(false); });
  PTR.init({ 0: () => { renderHome(); renderHomeMore(); }, 4: renderMeK0 });
  initRouter();
  /* Splash sichtbar (Animation läuft im Worker/Compositor): Seiten sofort im Hintergrund vorrendern, sonst nach 1,2 s */
  setTimeout(idleLazy, document.documentElement.classList.contains('spl-on') ? 0 : 1200);
  /* H4 · CLS: #app ist bis „ready“ unsichtbar (app.css). Erst wenn die eingebetteten Schriften dekodiert sind (max. 400 ms)
     und die fertig gebaute Seite gelayoutet ist, wird sie gezeigt → kein Sprung von Logo, Icons, Headline und Szene im ersten Frame. */
  Promise.race([document.fonts ? document.fonts.ready : 0, new Promise((r) => setTimeout(r, 400))]).then(() => requestAnimationFrame(() => requestAnimationFrame(() => { $('#app').classList.add('ready'); (window.__splAfter || ((f) => f()))(() => { Hint.init(); heroSheen(); }); if (window.__sdReady) window.__sdReady(); })));
  if (document.readyState === 'complete') ric(PWA.reg); else addEventListener('load', () => ric(PWA.reg), { once: true });
  XMAS.init();
  setTimeout(() => FX.probe(), 1400);
  setTimeout(() => Reward.checkDue(), 1800);
  if (!Store.ok()) setTimeout(() => toast('Speicher nicht verfügbar – die Demo läuft nur in diesem Tab.', 'info'), 900);
  save();
  window.DD = { dayReport, reportCSV, ai: { forecast, backtest, parseCmd, churnScore, churnOf, anomaly, revenueCheck, matchProd }, get S() { return S; }, price, totals, products, prod, avail, reserved, lowList, placeOrder, setStatus, go: (i, o) => Pager.go(i, o), page: () => Pager.cur(), pos: () => Pager.pos(), busy: () => Pager.busy(), selfTest, kpis: (p, c) => kpis(range(p, c)), checkCode: (c) => Biz.checkCode(c), reset: resetDemo, scenario: runScenario, get biz() { if (!BizX) { loadBiz().catch(() => {}); return undefined; } return Biz; }, loadBiz: () => loadBiz().then(() => true), version: VERSION, storage: () => Store.ok(), reward: Reward, quality: () => FX.tier(), rewardState, vouchers: () => S.vouchers.slice(), endDemo, lazyDirty: () => [...LZ.dirty], xmas: XMAS, kkBal: () => kkBal(), hero: { status: (d, s) => shopStatus(d, s), render: () => renderHeroLive(), more: () => { dirty(); renderHomeMore(); } } };
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
