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
const renderMeK = () => keepFocus($('#pg-profil'), renderMe);
const renderClubK = () => keepFocus($('#pg-club'), renderClub);

/* ---------- Abos auf den Event-Bus ---------- */
function wireBus() {
  const bizR = () => { if (Biz.isOpen()) Biz.render(); };
  on('cart', () => { renderHeader(); renderGrid(); if ($('#dlgCart').open) renderCart(); if ($('#dlgFav').open) renderFav(); if ($('#dlgSearch').open) renderSearch(); });
  on('cart', renderClubK);
  on('favs', () => { renderGrid(); if ($('#dlgFav').open) renderFav(); renderMeK(); });
  on('orders', () => { renderGrid(); renderMeK(); renderClubK(); if ($('#dlgCart').open && CO.step === 4) renderCart(); });
  on('orders', bizR);
  on('stock', () => { dirty(); renderGrid(); if (MX.made) renderMix(); });
  on('stock', bizR);
  on('products', () => { dirty(); gridSig = ''; renderGrid(); renderHome(); });
  on('settings', () => { renderSticker(); renderHeader(); if ($('#dlgCart').open) renderCart(); renderMeK(); renderClubK(); if (MX.made) renderMix(); });
  on('settings', bizR);
  on('club', () => { renderClubK(); renderMeK(); setTimeout(stampWhenVisible, 120); });
  on('club', bizR);
  on('user', () => { renderMeK(); renderClubK(); });
  on('page', () => { if (Pager.cur() > 0 && !S.ui.hintSeen) { S.ui.hintSeen = true; save(); $('#swipeHint').hidden = true; } setTimeout(stampWhenVisible, 80); });
}

/* ---------- Klicks (Event-Delegation) ---------- */
function goPage(name) {
  const i = PAGES.indexOf(name); if (i < 0) return;
  const openD = $$('dialog[open]').filter((d) => d.id !== 'dlgBiz');
  if (openD.length) { openD.forEach((d) => closeDlg(d)); setTimeout(() => Pager.go(i), RM() ? 0 : 240); } else Pager.go(i);
}
function wireClicks() {
  document.addEventListener('click', (e) => {
    const c = (s) => e.target.closest(s); let b;
    if (c('#dlgBiz') && !c('[data-pres]') && !c('[data-reset]')) return;   // eigener Handler
    if ((b = c('#logoTop'))) { e.preventDefault(); goPage('entdecken'); return; }
    if ((b = c('[data-go]'))) { goPage(b.dataset.go); return; }
    if ((b = c('[data-sopen]'))) { remember($('#sq').value); const id = b.dataset.sopen; closeDlg($('#dlgSearch'), () => openProduct(id)); return; }
    if ((b = c('[data-open]'))) { const id = b.dataset.open; if (c('#dlgFav')) { closeDlg($('#dlgFav'), () => openProduct(id)); return; } openProduct(id, b); return; }
    if ((b = c('[data-rel]'))) { openProduct(b.dataset.rel); return; }
    if ((b = c('[data-add]'))) { const id = b.dataset.add, p = prod(id); if (add(id)) { fly(b, p); announce(p.name + ' in der Tüte'); } return; }
    if ((b = c('[data-inc]'))) { const id = b.dataset.inc, p = prod(id), q = qtyOf(id); if (add(id)) { if (b.closest('.pc')) fly(b, p); announce(q ? p.name + ': ' + (q + 1) + ' Stück' : p.name + ' in der Tüte'); } return; }
    if ((b = c('[data-dec]'))) { const id = b.dataset.dec, p = prod(id), q = qtyOf(id); if (q > 0) { setQty(id, q - 1); announce(q - 1 ? p.name + ': ' + (q - 1) + ' Stück' : p.name + ' entfernt'); } return; }
    if ((b = c('[data-fav]'))) { const added = toggleFav(b.dataset.fav); const p = prod(b.dataset.fav); $$(`[data-fav="${b.dataset.fav}"]`).forEach((x) => x.setAttribute('aria-pressed', String(added))); toast(added ? p.name + ' gemerkt' : p.name + ' aus Favoriten entfernt', 'heart'); return; }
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
    if ((b = c('[data-fl]'))) { const f = b.dataset.fl; if (f === 'surprise') MX.fl = MX.fl.includes('surprise') ? [] : ['surprise']; else { MX.fl = MX.fl.filter((x) => x !== 'surprise'); MX.fl = MX.fl.includes(f) ? MX.fl.filter((x) => x !== f) : MX.fl.concat(f); } renderMixCtl(); keepFocus($('#mxFlavor'), () => {}); const n = $(`[data-fl="${f}"]`); if (n) n.focus({ preventScroll: true }); return; }
    if ((b = c('[data-bq]'))) { MX.budget = int(b.dataset.bq); renderMixCtl(); const n = $(`[data-bq="${MX.budget}"]`); if (n) n.focus({ preventScroll: true }); if (MX.made) { buildMix(); renderMix(); } return; }
    if (c('#mxGo')) { if (!MX.fl.length) { toast('Wähl mindestens einen Geschmack.', 'info'); return; } buildMix(); renderMix(); if (!mixLines().length) toast('Für dieses Budget passt gerade nichts – erhöhe es ein wenig.', 'info'); else { const r = $('#mxRes'); if (r && !desk()) r.scrollIntoView({ block: 'nearest', behavior: RM() ? 'auto' : 'smooth' }); announce('Mix erstellt: ' + MX.name + ', ' + eur(mixTot().total)); } return; }
    if ((b = c('[data-mx]'))) { const [k, i] = b.dataset.mx.split('|'); mixEdit(k, int(i)); const n = $(`[data-mx="${b.dataset.mx}"]`); if (n) n.focus({ preventScroll: true }); return; }
    if (c('#mxAgain')) { buildMix(); renderMix(); return; }
    if (c('#mxSave')) { if (S.mixes.length >= 8) S.mixes.pop(); S.mixes.unshift({ name: MX.name, sub: MX.sub, budget: MX.budget, fl: MX.fl.slice(), lines: MX.lines.map((l) => ({ id: l.id, qty: l.qty })), at: Date.now() }); commit('mixes'); renderSaved(); toast('„' + MX.name + '“ gespeichert', 'save'); return; }
    if (c('#mxTake')) { const L = mixLines(); if (!L.length) return; const miss = addMany(L.map((l) => ({ id: l.id, qty: l.qty }))); toast(miss ? 'Mix übernommen – ' + miss + ' Teil(e) nicht verfügbar.' : MX.name + ' ist in deiner Tüte.', 'bag'); bump(); setTimeout(() => openCart(1), RM() ? 0 : 300); return; }
    if ((b = c('[data-mload]'))) { const m = S.mixes[int(b.dataset.mload)]; if (!m) return; Object.assign(MX, { budget: m.budget, fl: m.fl || MX.fl, lines: m.lines.filter((l) => prod(l.id)).map((l) => ({ id: l.id, qty: l.qty, lock: false })), made: true, name: m.name, sub: m.sub || '' }); renderMixCtl(); renderMix(); toast('„' + m.name + '“ geladen', 'save'); return; }
    if ((b = c('[data-mdel]'))) { S.mixes.splice(int(b.dataset.mdel), 1); commit('mixes'); renderSaved(); renderMeK(); return; }
    /* Club & Profil */
    if ((b = c('[data-rw]'))) { const ok = chooseReward(b.dataset.rw); if (ok) toast(S.reward ? prod(S.reward).name + ' kommt gratis in deine Tüte.' : 'Prämie entfernt.', 'gift'); return; }
    if ((b = c('[data-reorder]'))) { const miss = reorder(b.dataset.reorder); toast(miss ? 'In der Tüte – ' + miss + ' Teil(e) gerade nicht verfügbar.' : 'Alles wieder in der Tüte.', 'bag'); if (!$('#dlgCart').open) openCart(1); else { CO.step = 1; renderCart(); } return; }
    if ((b = c('[data-vote]'))) { S.votes[POLL.id] = S.votes[POLL.id] === b.dataset.vote ? undefined : b.dataset.vote; commit('vote'); renderVote(); const n = $(`[data-vote="${b.dataset.vote}"]`); if (n) n.focus({ preventScroll: true }); return; }
    if ((b = c('[data-ticket]'))) { $$('dialog[open]').forEach((d) => d.id !== 'dlgCart' && closeDlg(d)); openCart(4, b.dataset.ticket); return; }
    if ((b = c('[data-ocancel]'))) { customerCancel(b.dataset.ocancel); return; }
    if (c('[data-open-loc]')) { renderLoc(); openDlg($('#dlgLoc')); return; }
    if ((b = c('[data-uset]'))) { const k = b.dataset.uset; S.ui[k] = !S.ui[k]; save(); b.setAttribute('aria-checked', String(S.ui[k])); if (k === 'rm') document.documentElement.classList.toggle('rm', S.ui.rm); return; }
    if (c('#meLogin')) { openAuth('login', () => Pager.go(4)); return; }
    if (c('#meLogout')) { S.session = null; commit('user'); toast('Abgemeldet – das Demo-Profil bleibt erhalten.', 'logout'); return; }
    /* Checkout */
    if ((b = c('[data-step]'))) { const s = int(b.dataset.step); if (s === 3 && (!CO.time || !CO.name.trim())) return; CO.step = s; renderCart(); $('#cartBody').scrollTop = 0; return; }
    if ((b = c('[data-day]'))) { CO.day = int(b.dataset.day); CO.time = null; renderCart(); const n = $(`[data-day="${CO.day}"]`); if (n) n.focus({ preventScroll: true }); return; }
    if ((b = c('[data-slot]'))) { CO.time = b.dataset.slot; $$('[data-slot]').forEach((x) => x.setAttribute('aria-checked', String(x === b))); const t = $('#toSum'); if (t) t.disabled = !(CO.time && CO.name.trim()); return; }
    if ((b = c('#reserve'))) { doReserve(b); return; }
    if (c('[data-clear]')) { confirmDlg({ title: 'Tüte leeren?', html: '<p>Alle Produkte werden aus der Tüte entfernt.</p>', actions: [{ k: 'y', label: 'Leeren', cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] }).then((k) => { if (k === 'y') { S.cart = []; S.reward = null; commit('cart', 'club'); toast('Tüte geleert.', 'trash'); } }); return; }
    /* Suche */
    if ((b = c('[data-sq]'))) { $('#sq').value = b.dataset.sq; renderSearch(); $('#sq').focus({ preventScroll: true }); return; }
    if (c('[data-sclear]')) { S.searchHist = []; save(); renderSearch(); $('#sq').focus({ preventScroll: true }); return; }
    if ((b = c('[data-sall]'))) { applySearch(b.dataset.sall); return; }
    /* Händler & Präsentation */
    if (c('[data-biz-open]')) { Biz.open(); return; }
    if (c('[data-pres]')) { openPres(); return; }
    if (c('[data-reset]')) { askReset(); return; }
    if ((b = c('[data-sc]'))) { runScenario(b.dataset.sc); return; }
    /* Anmeldung */
    if ((b = c('[data-switch]'))) { setMode(b.dataset.switch); return; }
    if ((b = c('[data-eye]'))) { const i = $('#' + b.dataset.eye), sh = i.type === 'password'; i.type = sh ? 'text' : 'password'; b.setAttribute('aria-pressed', String(sh)); b.setAttribute('aria-label', sh ? 'Passwort verbergen' : 'Passwort anzeigen'); return; }
    if ((b = c('#demoLogin'))) { demoLogin(b); return; }
    if (c('#celeGo')) { if (celeDone) celeDone(); if (CO.step === 4) { /* Abholkarte bleibt sichtbar */ } return; }
  });
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'sq') renderSearch();
    else if (t.id === 'budRange') { MX.budget = int(t.value); renderMixCtl(); }
    else if (t.id === 'fMax') { F.max = int(t.value); const mx = int(t.max); t.style.setProperty('--v', ((F.max - 200) / (mx - 200) * 100).toFixed(1) + '%'); $('#fMaxV').textContent = eur(F.max); if (F.max >= mx) F.max = 0; renderGrid(); $('#fApply').textContent = filtered().length + ' Ergebnisse zeigen'; }
    else if (t.id === 'coName') { CO.name = t.value; const b = $('#toSum'); if (b) b.disabled = !(CO.time && CO.name.trim()); }
    else if (t.id === 'rgPw') pwMeter();
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'fSort') { F.sort = e.target.value; renderGrid(true); }
    if (e.target.id === 'budRange' && MX.made) { buildMix(); renderMix(); }
  });
  document.addEventListener('keydown', (e) => { if (e.target.id === 'sq' && e.key === 'Enter') { e.preventDefault(); applySearch(e.target.value); } });
  document.addEventListener('submit', (e) => {
    const f = e.target; if (f.closest('#dlgBiz')) return;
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
  ['A', 'Neue Bestellung', 'Eine neue Abholung erscheint live im Händler-Dashboard.'],
  ['B', 'Sechster Stempel', 'Kunde bei 5/6 holt ab → Stempel → Prämie freigeschaltet.'],
  ['C', 'Mindestbestand', 'Niedriger Bestand, eine Bestellung reserviert – Warnung erscheint.'],
  ['D', 'Preisänderung', 'Neuer Preis ist sofort im Shop sichtbar.'],
  ['E', 'Rabattänderung', 'Neue Rabattstufe wirkt direkt im Warenkorb.']
];
const scDone = new Set();
function openPres() {
  $('#presBody').innerHTML = `<div class="sc-list">${SC.map(([k, t, s]) => `<button class="sc${scDone.has(k) ? ' done' : ''}" type="button" data-sc="${k}"><i>${k}</i><span><b>${t}</b><small>${s}</small></span>${ICON.play}</button>`).join('')}
    <button class="sc" type="button" data-sc="R"><i style="background:#FFB4C0">${ICON.refresh.replace('<svg', '<svg width="20" height="20"')}</i><span><b>Demo in Ausgangszustand zurücksetzen</b><small>Bestellungen, Bestand, Stempel, Preise und Einstellungen auf Start.</small></span>${ICON.chevR}</button></div>
    <p class="pres-note">Empfohlene Reihenfolge: zurücksetzen → A → B → C → D → E. Jedes Szenario ist nach einem Reset reproduzierbar. Alles läuft lokal in diesem Browser.</p>`;
  openDlg($('#dlgPres'));
}
const wait = (ms) => new Promise((r) => setTimeout(r, RM() ? Math.min(ms, 60) : ms));
function nextSlot() { const d = dayInfo(0); return d.slots.length ? { date: d.date, time: d.slots[0], label: 'Heute ' + d.slots[0] } : (() => { const m = dayInfo(1); return { date: m.date, time: m.slots[0] || '12:00', label: 'Morgen ' + (m.slots[0] || '12:00') }; })(); }
let scBusy = false;
async function runScenario(k) {
  if (scBusy) return; scBusy = true;
  try {
    closeDlg($('#dlgPres')); await wait(260);
    if (k === 'R') { scBusy = false; askReset(); return; }
    if (k === 'A') {
      const o = placeOrder({ lines: [{ id: 'melon-soda', qty: 2 }, { id: 'sour-ribbons', qty: 1 }, { id: 'berry-clouds', qty: 1 }, { id: 'chili-crunch', qty: 1 }], pickup: nextSlot(), name: 'Jonas', custId: 'g-1004', src: 'pres', code: order('DOM-5842') ? undefined : 'DOM-5842' });
      commit('orders', 'stock'); Biz.open(); Biz.V.of = 'open'; Biz.V.ov = 'cards'; Biz.V.hit = o.id; Biz.go('orders'); Biz.V.hit = o.id; Biz.render();
      await wait(350); Biz.toast('Neue Abholung · ' + o.code, 'bell'); const el = $('#oc-' + o.id); if (el) { el.classList.add('flash'); el.scrollIntoView({ block: 'center', behavior: RM() ? 'auto' : 'smooth' }); }
    }
    if (k === 'B') {
      const d = custRef('c-darius'); d.stamps = 5; addLog('Präsentation: Darius auf 5/6 gesetzt'); S.reward = null; invalidateCust();
      const o = placeOrder({ lines: [{ id: 'peach-rings', qty: 2 }, { id: 'melon-soda', qty: 1 }, { id: 'corn-bites', qty: 1 }, { id: 'sour-ribbons', qty: 1 }], pickup: nextSlot(), name: 'Darius', custId: 'c-darius', src: 'pres' });
      ['accepted', 'preparing', 'ready'].forEach((s) => setStatus(o.id, s, 'Präsentation'));
      commit('orders', 'club', 'stock'); Biz.open(); Biz.go('orders'); Biz.drawer('order', o.id);
      Biz.toast(o.code + ' ist abholbereit · Darius 5/6', 'star'); await wait(1600);
      await Biz.status(o.id, 'done'); await wait(1300);
      Biz.close(); await wait(450); Pager.go(3);
    }
    if (k === 'C') {
      const id = 'japanese-peach-soda', p = prod(id), r = reserved(id); setProd(id, { stock: r + p.min + 2 }); addLog('Präsentation: Bestand ' + p.name + ' → ' + (r + p.min + 2) + ' (Inventur)');
      commit('stock'); Biz.open(); Biz.V.pf = 'all'; Biz.V.pq = 'peach soda'; Biz.go('products'); Biz.toast(p.name + ': ' + (p.min + 2) + ' verfügbar · Mindestbestand ' + p.min, 'box'); await wait(1500);
      const o = placeOrder({ lines: [{ id, qty: 3 }, { id: 'honey-butter-chips', qty: 0 }], pickup: nextSlot(), name: 'Leon', custId: 'c-leon', src: 'pres' });
      commit('orders', 'stock'); Biz.V.pq = ''; Biz.V.pf = 'low'; Biz.render(); Biz.toast('Neue Abholung ' + o.code + ' · Mindestbestand erreicht: ' + p.name, 'alert');
    }
    if (k === 'D') {
      const id = 'melon-soda', p = prod(id), base0 = CATALOG.find((x) => x.id === id).priceInCents, np = p.priceInCents === 279 ? base0 : 279; setProd(id, { priceInCents: np }); addLog('Präsentation: Preis ' + p.name + ' ' + eur(p.priceInCents) + ' → ' + eur(np));
      commit('products', 'stock', 'cart'); if (Biz.isOpen()) { Biz.close(); await wait(400); }
      F.cat = 'all'; F.q = ''; renderCats(); gridSig = ''; renderGrid(); Pager.go(1); await wait(600);
      const el = $(`#grid .pc[data-id="${id}"]`); if (el) { el.scrollIntoView({ block: 'center', behavior: RM() ? 'auto' : 'smooth' }); await wait(450); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); sparks(el, 9); }
      toast(p.name + ' jetzt ' + eur(np) + ' (vorher ' + eur(p.priceInCents) + ')', 'tag');
    }
    if (k === 'E') {
      const old = S.settings.pct, n = old === 15 ? 10 : 15; S.settings.pct = n; addLog('Präsentation: Abholrabatt ' + old + ' % → ' + n + ' %');
      if (!S.cart.length) addMany(DOM_MIX.map((id) => ({ id, qty: 1 })));
      commit('settings', 'cart', 'products'); if (Biz.isOpen()) { Biz.close(); await wait(400); }
      openCart(1); toast('Abholrabatt jetzt ' + n + ' % ab ' + eur(S.settings.threshold), 'tag');
    }
    scDone.add(k);
  } catch (e) { console.error(e); toast('Szenario nicht möglich: ' + (String(e.message).startsWith('stock') ? 'Bestand reicht nicht – bitte Demo zurücksetzen.' : e.message), 'info'); }
  scBusy = false;
}
async function askReset() {
  const k = await confirmDlg({ title: 'Demo zurücksetzen?', html: '<p>Bestellungen, Bestand, Stempel, Preise, Einstellungen, Warenkorb und Mixe gehen auf den Ausgangszustand. Angelegte Demo-Konten bleiben erhalten.</p>', actions: [{ k: 'y', label: 'Zurücksetzen', cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] });
  if (k === 'y') resetDemo();
}
function resetDemo() {
  const keep = { users: S.users, session: S.session, ui: Object.assign({}, S.ui, { page: 0 }) };
  S = Object.assign(defaults(), keep); dirty(); invalidateCust(); gridSig = ''; scDone.clear();
  Object.assign(MX, { fl: ['sweet'], budget: 1500, lines: [], made: false, name: '', sub: '' });
  Object.assign(F, { cat: 'all', q: '', max: 0, country: '', sort: 'feat', inStock: false }); $('#fSort').value = 'feat';
  save();
  if (Biz.isOpen()) Biz.close();
  $$('dialog[open]').forEach((d) => d.id !== 'dlgBiz' && closeDlg(d));
  renderAll(); Pager.go(0);
  toast('Demo zurückgesetzt.', 'refresh');
}
function renderAll() { renderHome(); renderCats(); renderGrid(true); renderMixCtl(); renderMix(); renderClub(); renderMe(); renderHeader(); if (Biz.isOpen()) Biz.render(); }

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
  try {
    S = validate(JSON.parse(JSON.stringify(defaults()))); dirty(); invalidateCust();
    const pk = { date: todayISO(), time: '18:00', label: 'Heute 18:00' };
    ok('14,99 € Warenwert: kein Rabatt', price([{ qty: 1, price: 1499, dep: 0 }]).discount === 0);
    ok('15,00 € Warenwert: 1,50 € Rabatt', price([{ qty: 1, price: 1500, dep: 0 }]).discount === 150);
    const t = price([{ qty: 5, price: 300, dep: 25 }]); ok('Pfand wird nicht rabattiert', t.discount === 150 && t.dep === 125 && t.total === 1475);
    ok('Rundung kaufmännisch in Cent', price([{ qty: 1, price: 1505, dep: 0 }]).discount === 151 && price([{ qty: 1, price: 1504, dep: 0 }]).discount === 150);
    ok('DOM-4827 = 14,42 € · 5 Produkte', order('DOM-4827').totals.total === 1442 && order('DOM-4827').totals.items === 5);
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
    S.cart = []; custRef('c-darius').stamps = 6; ok('Prämie wählbar bei voller Karte', chooseReward('peach-rings') && S.reward === 'peach-rings' && totals().total === 0);
    const o4 = placeOrder({ lines: [{ id: 'chili-crunch', qty: 3 }], reward: 'peach-rings', pickup: pk, name: 'Darius', custId: 'c-darius' });
    ['accepted', 'preparing', 'ready', 'done'].forEach((s) => setStatus(o4.id, s));
    ok('Prämie eingelöst → Karte neu + Stempel', S.cust.find((c) => c.id === 'c-darius').stamps === 1 && o4.rewardUsed);
    S.settings.pct = 20; ok('Reservierungen behalten ihre Preise', order('DOM-4827').totals.total === 1442);
    ok('Neue Rabattstufe wirkt auf neue Warenkörbe', price([{ qty: 1, price: 2000, dep: 0 }]).discount === 400);
    S.settings.pct = 10;
    MX.fl = ['sour']; MX.budget = 1000; MX.lines = []; buildMix(); ok('Mix bleibt im Budget (10 €)', mixLines().length > 0 && mixTot().total <= 1000, eur(mixTot().total));
    MX.fl = ['surprise']; MX.budget = 3000; MX.lines = []; buildMix(); ok('Mix bleibt im Budget (30 €)', mixTot().total <= 3000, eur(mixTot().total));
    const k = kpis(range('30')), near = (v, g, tol) => Math.abs(v - g) / g <= tol;
    ok('KPI Umsatz ≈ 12.480 €', near(k.revenue, 1248000, .06), eur(k.revenue)); ok('KPI Bestellungen ≈ 684', near(k.orders, 684, .06), k.orders);
    ok('KPI Ø Warenkorb ≈ 18,25 €', near(k.avg, 1825, .05), eur(k.avg)); ok('KPI Wiederkehrende ≈ 38 %', near(k.returning, .38, .12), (k.returning * 100).toFixed(1));
    ok('KPI Club-Mitglieder = 327', k.members === 327, k.members); ok('KPI Stempel ≈ 512', near(k.stamps, 512, .08), k.stamps); ok('KPI Prämien ≈ 48', near(k.rewards, 48, .2), k.rewards);
    ok('Code-Prüfung', Biz.checkCode('4828').ok && !Biz.checkCode('DOM-4829').ok && !Biz.checkCode('DOM-0000').o);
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
  $('#logoMark').innerHTML = wordmark(); $('#mixBtn').innerHTML = MIXSVG;
  wireDialogs(); Biz.wire(); wireBus(); wireClicks(); wireSync();
  Pager.init();
  renderHome(); renderCats(); renderGrid(); renderMixCtl(); renderMix(); renderClub(); tiltCard(); renderMe(); renderHeader(); sceneParallax();
  initRouter();
  requestAnimationFrame(() => requestAnimationFrame(() => $('#app').classList.add('ready')));
  if (!Store.ok()) setTimeout(() => toast('Speicher nicht verfügbar – die Demo läuft nur in diesem Tab.', 'info'), 900);
  save();
  window.DD = { get S() { return S; }, price, totals, products, prod, avail, reserved, lowList, placeOrder, setStatus, go: (i, o) => Pager.go(i, o), page: () => Pager.cur(), pos: () => Pager.pos(), busy: () => Pager.busy(), selfTest, kpis: (p, c) => kpis(range(p, c)), checkCode: (c) => Biz.checkCode(c), reset: resetDemo, scenario: runScenario, biz: Biz, version: VERSION, storage: () => Store.ok() };
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
