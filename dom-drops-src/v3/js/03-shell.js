/* ==========================================================================
   SHELL · Toast · Dialoge · Animation · Swipe-Engine · Router · Header · Suche
   ========================================================================== */
/* Einheitliches Toast-System · optionale Aktion (z. B. „Rückgängig“) */
let tT = 0, tAct = null;
/* Belohnungen, Punkte und Erfolge bekommen die auffällige Glow-Meldung – normale Hinweise bleiben schlicht */
const TOAST_HOT = new Set(['gift', 'trophy', 'flame', 'sparkle', 'star', 'crown', 'medal']);
/* o.big: große Marke statt Icon (z. B. „#1“), o.kick: kleine Überzeile (z. B. „Aufgestiegen“), o.gold: Gold-Variante */
function toast(msg, ic = 'check', action, o = {}) {
  const t = $('#toast'); if (!t) return;
  const hot = TOAST_HOT.has(ic) || !!o.big;
  const badge = o.big ? '<span class="t-ic t-big" aria-hidden="true"><b>' + esc(o.big) + '</b></span>' : '<span class="t-ic" aria-hidden="true">' + (ICON[ic] || '') + '</span>';
  t.innerHTML = (hot ? badge : (ICON[ic] || '')) + '<span class="t-tx">' + (o.kick ? '<small class="t-k">' + esc(o.kick) + '</small>' : '') + esc(msg) + '</span>' + (action ? '<button type="button" class="t-act">' + esc(action.label) + '</button>' : '');
  t.classList.toggle('gold', !!o.gold);
  tAct = action ? action.fn : null;
  t.classList.toggle('has-act', !!action);
  if (hot && !o.noInbox) inboxAdd(msg, ic, o);
  if (hot) { t.dataset.ic = ic; if (t.classList.contains('hot')) { t.classList.remove('hot'); void t.offsetWidth; } t.classList.add('hot'); buzz(10); if (!RM()) setTimeout(() => sparks(t, 8), 180); } else { t.classList.remove('hot'); delete t.dataset.ic; }
  if (t.classList.contains('on') && !RM()) t.animate([{ transform: 'translate(-50%,0) scale(.96)' }, { transform: 'translate(-50%,0) scale(1)' }], { duration: 180, easing: 'cubic-bezier(.22,1,.36,1)' });
  const ms = action ? 5600 : o.big ? 4600 : hot ? 3800 : 2600;
  /* Restzeit-Linie unten: zeigt, wie lange die Meldung noch steht */
  t.insertAdjacentHTML('beforeend', '<i class="rgx" aria-hidden="true"><i></i></i><i class="t-time" aria-hidden="true"></i>'); t.style.setProperty('--tt', ms + 'ms');
  topToast(t); t.classList.add('on'); clearTimeout(tT); tT = setTimeout(hideToast, ms);
}
/* Kunden-Postfach (Glocke oben): Willkommen + alle Glow-Meldungen zum Nachlesen. Demo · auf diesem Gerät */
function inboxAdd(txt, ic, o = {}) {
  if (!Array.isArray(S.inbox)) return false; const h = S.inbox[0];
  if (h && h.txt === txt && Date.now() - h.t < 60000) return false;
  if (o.key && S.inbox.some((x) => x.key === o.key)) return false;
  S.inbox.unshift({ id: 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t: Date.now(), ic, txt, big: o.big || '', kick: o.kick || '', key: o.key || '', go: o.go || '', read: false });
  if (S.inbox.length > 60) S.inbox.length = 60;
  save(); renderBell(true); return true;
}
/* §92 · Glocke 3.0: läutet bei neuer Nachricht und einmal je Sitzung beim Öffnen, wenn etwas ungelesen ist.
   Keine Dauer-Animation; Zähler ploppt federnd auf und schrumpft beim Lesen weg. */
let bellBoot = false, bellOutT = 0;
function bellPlay(b) { if (RM()) return; b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring'); clearTimeout(b._rt); b._rt = setTimeout(() => b.classList.remove('ring'), 1700); }
function renderBell(ring) {
  const b = $('#btnBell'), n = $('#bellN'); if (!b || !n) return;
  const un = (S.inbox || []).filter((x) => !x.read).length;
  clearTimeout(bellOutT);
  if (!un && !n.hidden && !RM()) { n.classList.add('out'); bellOutT = setTimeout(() => { n.hidden = true; n.classList.remove('out'); }, 220); }
  else { n.classList.remove('out'); n.hidden = !un; }
  if (un) n.textContent = un > 9 ? '9+' : String(un);
  if (!ring && un && !bellBoot && !document.documentElement.classList.contains('gated')) {
    bellBoot = true; let first = true; try { first = !sessionStorage.getItem('sd.bell'); sessionStorage.setItem('sd.bell', '1'); } catch (e) { /* privat */ }
    if (first) (window.__splAfter || ((f) => f()))(() => setTimeout(() => bellPlay(b), 1100));
  }
  b.setAttribute('aria-label', 'Benachrichtigungen' + (un ? ', ' + un + ' neu' : ''));
  b.classList.toggle('has', !!un);
  renderMeInbox();
  if (ring) bellPlay(b);
}
function inboxAgo(t) { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'gerade eben' : m < 60 ? 'vor ' + m + ' Min.' : m < 1440 ? 'vor ' + Math.round(m / 60) + ' Std.' : 'vor ' + Math.round(m / 1440) + (Math.round(m / 1440) === 1 ? ' Tag' : ' Tagen'); }
/* Glocke 2.0: Gruppen nach Tag, Filter, Tippen springt zum Ziel, einzeln löschen, Favoriten-Angebote */
const IB = { f: 'all' };
const IB_CAT = { gift: 'rw', star: 'rw', sparkle: 'rw', card: 'rw', receipt: 'rw', trophy: 'ch', flame: 'ch', crown: 'ch', medal: 'ch', heart: 'fav' };
const IB_GO = { rw: 'ich', ch: 'challenges', fav: 'fav' };
const ibCat = (x) => (x.k === 'welcome' ? 'club' : IB_CAT[x.ic] || 'club');
const ibGo = (x) => x.go || IB_GO[ibCat(x)] || '';
function ibDay(t) {
  const d0 = new Date(); d0.setHours(0, 0, 0, 0); const d = t >= d0.getTime() ? 0 : Math.ceil((d0.getTime() - t) / 864e5);
  return d === 0 ? 'Heute' : d === 1 ? 'Gestern' : d < 7 ? 'Diese Woche' : 'Früher';
}
/* Favorit im Angebot → einmal pro Aktion in die Glocke */
function inboxFavSales() {
  if (!Array.isArray(S.inbox) || !S.favs.length) return 0; let n = 0;
  favList().filter((p) => p.promo).forEach((p) => { if (inboxAdd(p.name + ' ist gerade −' + p.promo.pct + ' % günstiger: ' + eur(p.priceInCents) + ' statt ' + eur(p.list) + '.', 'heart', { kick: 'Dein Favorit im Angebot', key: 'sale-' + p.id + '-' + p.promo.from, go: 'fav' })) n++; });
  return n;
}
const ibItem = (x) => { const g = ibGo(x); return `<li class="ib-i${x.read ? '' : ' new'}${g ? ' go' : ''}" data-ic="${esc(x.ic || '')}" data-ibid="${esc(x.id)}"><button type="button" class="ib-hit" data-ibtap="${esc(x.id)}"${g ? '' : ' tabindex="-1"'}><span class="ib-ic" aria-hidden="true">${x.big ? '<b>' + esc(x.big) + '</b>' : ICON[x.ic] || ICON.bell}</span>
    <span class="ib-tx">${x.kick ? '<small class="ib-k">' + esc(x.kick) + '</small>' : ''}<span>${esc(x.txt)}</span><small class="ib-t">${x.read ? '' : '<em>Neu</em> · '}${inboxAgo(x.t)}${g ? ' · <u>' + ({ ich: 'Zu „Ich“', challenges: 'Zu den Challenges', fav: 'Zu deinen Favoriten', wand: 'Zur Wand' }[g] || 'Öffnen') + '</u>' : ''}</small></span></button><button type="button" class="ib-del" data-ibdel="${esc(x.id)}" aria-label="Meldung löschen">${ICON.x}</button></li>`; };
function renderInbox() {
  const box = $('#ibBody'); if (!box) return; const L = S.inbox || [];
  const welcome = (x) => x.read ? `<li class="ib-i ib-wc" data-ic="gift"><button type="button" class="ib-b" data-ib-how><span class="ib-ic" aria-hidden="true">${ICON.gift}</span><span class="ib-tx"><small class="ib-k">Willkommen</small><span>So funktioniert der 2‑€‑Club – Stempel, Gutscheine${MKT() ? ', Challenges' : ''}</span><small class="ib-t">${inboxAgo(x.t)}</small></span><span class="ib-go" aria-hidden="true">${ICON.chevR}</span></button></li>`
    : `<li class="ib-w new"><div class="ib-wg" aria-hidden="true"></div><span class="ib-wk">Neu · Willkommen</span>
    <h3>Willkommen bei DEIN CANDYSHOP${user() ? ', ' + esc(first(meName())) : ''}! 👋</h3>
    <p>Schön, dass du da bist. Hier landen ab jetzt deine Stempel, Prämien, Punkte, Aufstiege und Angebote für deine Favoriten – damit du nichts verpasst.</p>
    <ul class="ib-steps"><li><b>1</b>Einkaufen ab ${eur(S.settings.stampMin)} = 1 Stempel pro Tag · ${S.settings.stampsReq} Stempel = Gratis-Snack</li><li><b>2</b>Jeder Einkauf bringt Punkte: ${ptsRule()}</li><li><b>3</b>Punkte gegen Rabatt-Gutscheine tauschen${MKT() ? ', Challenges meistern' : ''}</li></ul>
    <div class="ib-wa"><button type="button" class="btn btn-y" data-ib-how>So funktioniert’s</button><button type="button" class="btn btn-k" data-ib-go="2">Zu den Vorteilen</button></div>
    <button type="button" class="ib-faq" data-faq="">${ICON.help}Fragen? Zur FAQ &amp; Support</button>
    <small class="ib-t">${inboxAgo(x.t)}</small></li>`;
  const un = L.filter((x) => !x.read).length, cnt = (k) => L.filter((x) => ibCat(x) === k).length;
  const F = [['all', 'Alle', L.length], ['new', 'Neu', un], ['rw', 'Belohnungen', cnt('rw')], ['ch', 'Challenges', cnt('ch')], ['fav', 'Favoriten', cnt('fav')]].filter(([k, , n]) => k === 'all' || n);
  if (!F.some(([k]) => k === IB.f)) IB.f = 'all';
  const V = L.filter((x) => IB.f === 'all' || (IB.f === 'new' ? !x.read : ibCat(x) === IB.f));
  let day = '', html = '';
  V.forEach((x) => { const d = ibDay(x.t); if (d !== day) { html += (day ? '</ul>' : '') + `<h3 class="ib-day">${d}</h3><ul class="ib-l">`; day = d; } html += x.k === 'welcome' ? welcome(x) : ibItem(x); });
  if (day) html += '</ul>';
  const has = L.some((x) => x.k !== 'welcome');
  box.innerHTML = (L.length > 2 ? `<div class="fv-cs ib-f" role="group" aria-label="Benachrichtigungen filtern">${F.map(([k, l, n]) => `<button class="fv-c" type="button" data-ibf="${k}" aria-pressed="${IB.f === k}">${l}<small>${n}</small></button>`).join('')}</div>` : '')
    + (V.length ? html : `<div class="ib-none"><span class="fv-big ib-bell" aria-hidden="true">${ICON.bell}</span><b>${IB.f === 'new' ? 'Alles gelesen' : 'Hier ist es noch ruhig'}</b><p class="muted">Stempel, Prämien, Challenge-Antworten und Angebote für deine Favoriten landen hier.</p></div>`)
    + `<div class="ib-foot">${has ? `<button type="button" class="link ib-clr" data-ibclear>${ICON.trash}Aufräumen</button>` : ''}<button type="button" class="ib-mute" role="switch" data-ibmute aria-checked="${!!S.ui.notify}">${ICON.bell}<span>Pop-up-Hinweise ${S.ui.notify ? 'an' : 'aus'}</span></button></div>`
    + '<p class="ib-demo">Demo · auf diesem Gerät gespeichert</p>';
  const h = $('#ibTitle'); if (h) h.innerHTML = 'Benachrichtigungen<small class="fl-sub">' + (un ? '<b class="ib-un">' + un + ' neu</b> Tipp drauf – du landest direkt dort' : 'Alles gelesen · Stempel, Prämien und Angebote landen hier') + '</small>';
}
function renderMeInbox() {
  const box = $('#meIb'); if (!box) return; const U = (S.inbox || []).filter((x) => !x.read), un = U.length, L = U.slice(0, 2), sec = $('#meIbS');
  if (sec) sec.hidden = !un; /* §102 nur wenn etwas neu ist – alles andere steht in der Glocke */
  const it = (x) => x.k === 'welcome' ? `<li class="ib-i${x.read ? '' : ' new'}" data-ic="gift"><span class="ib-ic" aria-hidden="true">${ICON.gift}</span><span class="ib-tx"><small class="ib-k">Willkommen</small><span>Willkommen bei DEIN CANDYSHOP! So funktioniert der Club.</span><small class="ib-t">${x.read ? '' : '<em>Neu</em> · '}${inboxAgo(x.t)}</small></span></li>`
    : `<li class="ib-i${x.read ? '' : ' new'}" data-ic="${esc(x.ic || '')}"><span class="ib-ic" aria-hidden="true">${x.big ? '<b>' + esc(x.big) + '</b>' : ICON[x.ic] || ICON.bell}</span><span class="ib-tx">${x.kick ? '<small class="ib-k">' + esc(x.kick) + '</small>' : ''}<span>${esc(x.txt)}</span><small class="ib-t">${x.read ? '' : '<em>Neu</em> · '}${inboxAgo(x.t)}</small></span></li>`;
  box.innerHTML = (L.length ? `<ul class="ib-l">${L.map(it).join('')}</ul>` : '<p class="ib-empty">Noch keine Benachrichtigungen.</p>');
}
/* „Uns kontaktieren“: E-Mail (mit Club-Nummer vorausgefüllt), Adresse kopieren, im Laden fragen, FAQ */
async function openContact() {
  const st = S.settings, u = user(), no = u ? me().no : '';
  const body = 'Hallo ' + st.name + '-Team,\n\n[Deine Frage]\n\n' + (no ? 'Meine Club-Nummer: ' + no + '\n' : '');
  const href = 'mailto:' + st.supportMail + '?subject=' + encodeURIComponent('Frage zu ' + st.name) + '&body=' + encodeURIComponent(body);
  const demo = /\.example$/.test(st.supportMail);
  const html = `<div class="ct"><div class="ct-hero"><span class="ct-ic" aria-hidden="true">${ICON.mail}</span><div><b>Wir sind für dich da</b><small>Schreib uns – je genauer, desto schneller können wir helfen.</small></div></div>
    <ul class="ct-l">
      <li><span class="ct-li" aria-hidden="true">${ICON.mail}</span><span><b>Per E-Mail</b><small class="ct-m">${esc(st.supportMail)}</small>${no ? `<small>Deine Club-Nummer ${esc(no)} steht schon in der Mail.</small>` : ''}</span></li>
      <li><span class="ct-li" aria-hidden="true">${ICON.store}</span><span><b>Direkt im Laden</b><small>An der Theke · ${esc(st.address)}</small><small>Zeiten vorläufig: ${esc(st.hours)}</small></span></li>
      <li><span class="ct-li" aria-hidden="true">${ICON.help}</span><span><b>Schnelle Antworten</b><small>Die häufigsten Fragen stehen in der FAQ.</small></span></li>
    </ul>${demo ? '<p class="ct-demo">Demo-Adresse · der Laden trägt die echte in den Einstellungen ein.</p>' : ''}</div>`;
  const k = await confirmDlg({ title: 'Uns kontaktieren', html, actions: [{ k: 'mail', label: 'E-Mail schreiben', cls: 'btn-y' }, { k: 'copy', label: 'E-Mail-Adresse kopieren', cls: 'btn-k' }, { k: 'faq', label: 'Zur FAQ', cls: 'btn-k' }, { k: 'x', label: 'Schließen', cls: 'btn-g' }] });
  if (k === 'mail') location.href = href;
  else if (k === 'copy') { try { await navigator.clipboard.writeText(st.supportMail); toast('E-Mail-Adresse kopiert', 'check'); } catch (e) { toast('Kopieren ging nicht – Adresse: ' + st.supportMail, 'info'); } }
  else if (k === 'faq') openFaq('');
}
/* Gelesen erst beim Schließen: so bleibt „Neu“ sichtbar, solange die Glocke offen ist */
function inboxReadAll() { let ch = false; (S.inbox || []).forEach((x) => { if (!x.read) { x.read = true; ch = true; } }); if (ch) { save(); renderBell(); } }
function openInbox() {
  inboxFavSales(); IB.f = (S.inbox || []).some((x) => !x.read) && (S.inbox || []).length > 6 ? 'new' : 'all'; renderInbox();
  const d = $('#dlgInbox'); openDlg(d); if (!d._rd) { d._rd = 1; d.addEventListener('close', inboxReadAll); }
}
function inboxClick(c) {
  let b;
  if ((b = c('[data-ibf]'))) { IB.f = b.dataset.ibf; renderInbox(); return true; }
  if ((b = c('[data-ibdel]'))) { const id = b.dataset.ibdel, i = S.inbox.findIndex((x) => x.id === id); if (i < 0) return true; const x = S.inbox[i], li = b.closest('li'), go = () => { const j = S.inbox.indexOf(x); if (j < 0) return; S.inbox.splice(j, 1); save(); renderInbox(); renderBell(); toast('Meldung gelöscht', 'trash', { label: 'Zurück', fn: () => { S.inbox.splice(Math.min(i, S.inbox.length), 0, x); save(); renderInbox(); renderBell(); } }); }; if (li && li.classList.contains('out')) return true; buzz(6); if (li && !RM()) { li.classList.add('out'); setTimeout(go, 200); } else go(); return true; }
  if (c('[data-ibclear]')) { const snap = S.inbox.slice(); S.inbox = S.inbox.filter((x) => x.k === 'welcome'); save(); renderInbox(); renderBell(); toast('Glocke aufgeräumt', 'trash', { label: 'Zurück', fn: () => { S.inbox = snap; save(); renderInbox(); renderBell(); } }); return true; }
  if ((b = c('[data-ibmute]'))) { S.ui.notify = !S.ui.notify; save(); renderInbox(); toast(S.ui.notify ? 'Pop-up-Hinweise an' : 'Pop-up-Hinweise aus – die Glocke sammelt trotzdem alles.', 'bell'); return true; }
  if ((b = c('[data-ibtap]'))) { const x = (S.inbox || []).find((y) => y.id === b.dataset.ibtap); const g = x && ibGo(x); if (!g) return true; x.read = true; save(); if (g === 'fav') openFav(); else goPage(g); return true; }
  return false;
}
/* Toast in der Top-Layer-Ebene halten – auch über offenen Sheets/Dialogen sichtbar und bedienbar */
function topToast(t) {
  const ds = [...document.querySelectorAll('dialog[open]')].filter((d) => d.matches(':modal')), host = ds.length ? ds[ds.length - 1] : document.body;
  if (t.parentNode !== host) host.appendChild(t);
}
function hideToast() { const t = $('#toast'); if (t) t.classList.remove('on'); tAct = null; }
function wireToast() { $('#toast').addEventListener('click', (e) => { if (e.target.closest('.t-act') && tAct) { const f = tAct; hideToast(); f(); } }); }
/* vertikaler Zahlenwechsel (Zähler, Mengen) */
function rollNum(el, val, dir = 1) {
  if (!el) return; const txt = String(val), cur = el.querySelector('.rn:not(.rn-old)');
  if (cur && cur.textContent === txt) return;
  if (!cur || RM()) { el.innerHTML = '<span class="rn">' + txt + '</span>'; return; }
  const nu = document.createElement('span'); nu.className = 'rn'; nu.textContent = txt; el.appendChild(nu);
  nu.animate([{ transform: 'translate3d(0,' + (dir * 90) + '%,0)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.22,1,.36,1)' });
  cur.classList.add('rn-old');
  cur.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate3d(0,' + (-dir * 90) + '%,0)', opacity: 0 }], { duration: 200, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }).onfinish = () => cur.remove();
}
function announce(msg) { const l = $('#live'); l.textContent = ''; setTimeout(() => (l.textContent = msg), 30); }

/* ---------- Dialoge (Fokus-Management übernimmt <dialog>) ---------- */
const anyOpen = () => $$('dialog').some((d) => d.open);
let lastFocus = null;
/* §95: kleine Ladeanzeige, wenn ein Dialog auf nachgeladene Stile wartet (langsames Netz) */
function ldPill(on) {
  let el = document.getElementById('ldPill');
  if (!on) { if (el) el.hidden = true; return; }
  if (!el) { el = document.createElement('div'); el.id = 'ldPill'; el.className = 'ldp'; el.setAttribute('role', 'status'); el.innerHTML = '<i aria-hidden="true"></i>Lädt …'; document.body.appendChild(el); }
  el.hidden = false;
}
function openDlg(d) {
  if (!d || d.open) return;
  /* PERF: Dialog-Stile liegen in den späten Styles – sind sie noch unterwegs (sehr früher erster Tipp), erst laden, dann öffnen: kein ungestyltes Aufblitzen */
  if (!lateReady()) { lateWait().then(() => openDlg(d)); return; }
  if (lateBad) lateCss();
  lateCss(); lastFocus = document.activeElement;
  d.classList.remove('closing'); d.showModal();
  if (!d.classList.contains('rwfx')) setTimeout(() => AnimGate.hold(anyOpen()), 260);
  const b = d.querySelector('.sh-body, .srch-body'); if (b) b.scrollTop = 0;
}
function closeDlg(d, cb) {
  if (!d || !d.open || d.classList.contains('closing')) return;
  const fin = () => { d.classList.remove('closing'); d.close(); if (cb) cb(); };
  if (RM()) { fin(); return; }
  d.classList.add('closing'); setTimeout(fin, d.classList.contains('srch') ? 270 : 230);
}
function wireDialogs() {
  $$('dialog').forEach((d) => {
    d.addEventListener('cancel', (e) => { e.preventDefault(); if (d.id === 'dlgBiz') { if (Biz.drawerOpen()) Biz.closeDrawer(); else Biz.close(); } else if (d.id === 'dlgReward') { if (Reward.running()) Reward.skip(); else Reward.close(); } else closeDlg(d); });
    d.addEventListener('close', () => { const sin = d.querySelector('.sheet-in'); if (sin) { sin.style.transform = ''; sin.style.transition = ''; } if (lastFocus && !anyOpen() && document.contains(lastFocus)) { try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* egal */ } } });
    d.addEventListener('click', (e) => { if (e.target === d && !d.classList.contains('biz') && !d.classList.contains('srch') && !d.classList.contains('rwfx')) closeDlg(d); if (e.target.closest('[data-close]') && e.target.closest('dialog') === d) closeDlg(d); });
    if (d.classList.contains('sheet')) sheetDrag(d);
    if (d.classList.contains('sheet')) edgeBack(d);
  });
}
/* Wischgeste zum Schließen über Griff und Kopfzeile */
function sheetDrag(d) {
  const sin = d.querySelector('.sheet-in'); let y0 = 0, dy = 0, t0 = 0, drag = false;
  d.addEventListener('pointerdown', (e) => {
    if (desk() || !e.target.closest('[data-grab]') || e.target.closest('button')) return;
    drag = true; y0 = e.clientY; dy = 0; t0 = performance.now(); sin.style.transition = 'none'; sin.setPointerCapture(e.pointerId);
  });
  d.addEventListener('pointermove', (e) => { if (!drag) return; dy = Math.max(0, e.clientY - y0); sin.style.transform = `translate3d(0,${dy}px,0)`; });
  const end = () => {
    if (!drag) return; drag = false; const v = dy / Math.max(1, performance.now() - t0);
    sin.style.transition = 'transform 300ms cubic-bezier(.22,1,.36,1)';
    if (dy > 120 || (v > .6 && dy > 30)) { sin.style.transform = 'translate3d(0,110%,0)'; setTimeout(() => { d.close(); }, 280); }
    else { sin.style.transform = ''; setTimeout(() => (sin.style.transition = ''), 320); }
  };
  d.addEventListener('pointerup', end); d.addEventListener('pointercancel', end);
}
/* Kanten-Wischen „Zurück“ (iOS-Gefühl): vom linken Rand nach rechts schließt das Sheet, die Seite darunter scheint durch */
function edgeBack(d) {
  /* Touch-Events statt Pointer: der Browser bricht die Pointer-Geste ab, sobald er selbst scrollen will */
  const sin = d.querySelector('.sheet-in'); let g = null;
  const pt = (e) => e.changedTouches[0];
  d.addEventListener('touchstart', (e) => { const t = e.touches[0]; if (e.touches.length !== 1 || t.clientX > 26 || d.classList.contains('closing')) { g = null; return; } g = { x0: t.clientX, y0: t.clientY, on: false, s: [[t.clientX, e.timeStamp]], dx: 0 }; }, { passive: true });
  d.addEventListener('touchmove', (e) => {
    if (!g) return; const t = pt(e);
    const dx = t.clientX - g.x0, dy = t.clientY - g.y0;
    if (!g.on) {
      if (dx >= 8 && dx > Math.abs(dy) * 1.732) { g.on = true; g.x0 = t.clientX; sin.style.transition = 'none'; }
      else if (Math.hypot(dx, dy) > 14) { g = null; }
      return;
    }
    g.dx = Math.max(0, t.clientX - g.x0); g.s.push([t.clientX, e.timeStamp]); while (g.s.length > 2 && e.timeStamp - g.s[0][1] > 80) g.s.shift();
    sin.style.transform = `translate3d(${g.dx.toFixed(1)}px,0,0)`; d.style.setProperty('--bd', (1 - Math.min(1, g.dx / innerWidth) * .9).toFixed(3));
  }, { passive: true });
  const end = (e) => {
    if (!g) return; const G = g; g = null; if (!G.on) return;
    const a = G.s[0], b = G.s[G.s.length - 1], v = b[1] > a[1] ? (b[0] - a[0]) / (b[1] - a[1]) : 0;
    sin.style.transition = 'transform 240ms cubic-bezier(.22,1,.36,1)';
    if (e.type !== 'touchcancel' && (G.dx > innerWidth * .33 || (v > .45 && G.dx > 30))) {
      sin.style.transform = 'translate3d(105%,0,0)'; d.style.setProperty('--bd', '0'); buzz(8);
      setTimeout(() => { d.style.removeProperty('--bd'); if (d.open) d.close(); }, 220);
    } else { sin.style.transform = ''; d.style.removeProperty('--bd'); setTimeout(() => (sin.style.transition = ''), 260); }
  };
  d.addEventListener('touchend', end); d.addEventListener('touchcancel', end);
}
function confirmDlg({ title, html, actions }) {
  return new Promise((res) => {
    const d = $('#dlgCfm'); $('#cfmTitle').textContent = title; $('#cfmBody').innerHTML = html;
    $('#cfmFoot').innerHTML = '<div style="display:grid;gap:8px">' + actions.map((a) => `<button class="btn ${a.cls || ''} btn-wide" type="button" data-cf="${a.k}">${esc(a.label)}</button>`).join('') + '</div>';
    /* Antwort erst nach dem Schließen liefern – sonst schließt die Ausblende-Animation einen direkt folgenden zweiten Dialog gleich wieder */
    let pick = null;
    $('#cfmFoot').onclick = (e) => { const b = e.target.closest('[data-cf]'); if (b) { pick = b.dataset.cf; closeDlg(d); } };
    d.addEventListener('close', () => res(pick), { once: true });
    openDlg(d);
  });
}

/* ==========================================================================
   ANIMATION CONTROLLER
   ========================================================================== */
let flying = 0;
function fly(src, p) {
  const host = src.closest && src.closest('.pc, .li, .mrow, .pd, .rel');
  const art = host ? host.querySelector(':is(.pc-art, .li-art, .ma, .pd-stage) > :is(svg, img), .rel > :is(svg, img)') : null;
  const tgt = $('#btnBag .bag-ic');
  if (RM() || !art || !tgt || flying > 5) { bump(); return; }
  const a = art.getBoundingClientRect(), b = tgt.getBoundingClientRect();
  if (!a.width || a.bottom < 0 || a.top > innerHeight) { bump(); return; }
  const w = Math.min(a.width, 96), h = w * 180 / 140;
  const el = document.createElement('div'); el.className = 'flyer'; el.style.width = w + 'px'; el.style.height = h + 'px';
  el.innerHTML = ART.product(p, { plain: true }); document.body.appendChild(el); flying++;
  const x0 = a.left + a.width / 2 - w / 2, y0 = a.top + a.height / 2 - h / 2, x1 = b.left + b.width / 2 - w / 2, y1 = b.top + b.height / 2 - h / 2;
  const cx = x0 + (x1 - x0) * .4, cy = Math.min(y0, y1) - Math.min(160, 60 + Math.abs(y1 - y0) * .2);
  const fr = []; const N = 16;
  for (let i = 0; i <= N; i++) { const t = i / N, u = 1 - t; const x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1; fr.push({ transform: `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(t * 24).toFixed(1)}deg) scale(${(1 - t * .78).toFixed(3)})`, opacity: t > .9 ? .3 : 1 }); }
  const an = el.animate(fr, { duration: 480, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'forwards' });
  const end = () => { el.remove(); flying = Math.max(0, flying - 1); bump(); };
  an.onfinish = end; an.oncancel = end;
}
/* Haptik: nur wenn in „Mein Bereich“ eingeschaltet und das Gerät es kann (Android) */
/* H6: Produktbild als reine Deko (z. B. in Knöpfen, deren Name schon im Text steht) – sonst liest der Screenreader den Namen doppelt */
const artDeco = (p, o) => ART.product(p, o).replace(/ role="img" aria-label="[^"]*"/, ' aria-hidden="true"').replace(/ alt="[^"]*"/, ' alt=""');
/* §105 Foto fehlt (offline, gelöscht) → gezeichnetes Bild an derselben Stelle */
document.addEventListener('error', (e) => { const i = e.target; if (!i || !i.dataset || !i.dataset.ph) return; const p = base(i.dataset.ph) || prod(i.dataset.ph); if (p) i.outerHTML = ART.product(p, { plain: true, draw: true }); }, true);
/* Produkte mit Bild (eigenes Foto des Ladens oder Beispielfoto), ohne 18+ */
const hasPh = (p) => !!(p.img || p.photo);
const phLive = () => promoLive().filter((p) => p.category !== 'vape' && hasPh(p));
function buzz(p) { if (!S.ui.haptic || RM() || !navigator.vibrate) return; try { navigator.vibrate(p); } catch (e) { /* nicht unterstützt */ } }
function bump() { buzz(12); const el = $('#btnBag'); if (!el || RM()) return; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
function sparks(host, n = 7) {
  if (RM() || !host) return;
  const r = host.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span'); s.className = 'spark'; s.innerHTML = ART.SP; host.appendChild(s);
    s.style.left = r.width * (.2 + Math.random() * .7) + 'px'; s.style.top = r.height * (.2 + Math.random() * .6) + 'px';
    s.animate([{ transform: 'scale(0) rotate(0)', opacity: 1 }, { transform: `translate(${(Math.random() - .5) * 60}px,${-20 - Math.random() * 40}px) scale(1) rotate(120deg)`, opacity: 1, offset: .6 }, { transform: `translate(${(Math.random() - .5) * 80}px,${-40 - Math.random() * 40}px) scale(.4) rotate(200deg)`, opacity: 0 }], { duration: 700 + Math.random() * 300, easing: 'cubic-bezier(.22,1,.36,1)', delay: i * 30 }).onfinish = () => s.remove();
  }
}
/* Zahlen weich animieren (unterbrechbar) */
function tween(el, to, fmt, ms = 420) {
  if (!el) return; const from = el._v ?? to; el._v = to; cancelAnimationFrame(el._raf);
  if (RM() || from === to) { el.textContent = fmt(to); return; }
  const t0 = performance.now(); const step = (now) => { const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(Math.round(from + (to - from) * e)); if (k < 1) el._raf = requestAnimationFrame(step); };
  el._raf = requestAnimationFrame(step);
}
/* Tüten-Visualisierung */
const SLOTS = { 1: [[0, -6, -4]], 2: [[-36, 0, -10], [36, 2, 9]], 3: [[-54, 6, -14], [0, -12, -2], [54, 6, 12]], 4: [[-60, 8, -15], [-20, -12, -5], [22, -10, 6], [60, 8, 14]], 5: [[-64, 10, -16], [-32, -8, -7], [0, -18, 0], [32, -8, 8], [64, 10, 15]] };
function units(lines, max = 5) { const u = []; lines.forEach((l) => { for (let k = 0; k < l.qty; k++) u.push(l.id + '#' + k); }); return { keys: u.slice(-max).reverse(), more: Math.max(0, u.length - max) }; }
function renderBag(el, lines, o = {}) {
  if (!el) return;
  if (!el._m) { el.innerHTML = ART.bagBack() + '<div class="bv-items"></div>' + ART.bagFront({ big: !!o.big }) + '<span class="bv-more" hidden></span>'; el._m = new Map(); }
  const box = el.querySelector('.bv-items'), more = el.querySelector('.bv-more');
  const { keys, more: m } = units(lines, o.max || 5), pos = SLOTS[keys.length] || [];
  const seen = new Set();
  keys.forEach((k, i) => {
    seen.add(k); let it = el._m.get(k);
    if (!it) { const p = prod(k.split('#')[0]) || base(k.split('#')[0]); if (!p) return; it = document.createElement('div'); it.className = 'bv-it' + (o.anim === false || RM() ? '' : ' enter'); it.innerHTML = ART.product(p, { plain: true, draw: !p.img }); box.appendChild(it); el._m.set(k, it); setTimeout(() => it.classList.remove('enter'), 600); }
    const [x, y, r] = pos[i]; it.style.setProperty('--x', x + '%'); it.style.setProperty('--y', y + '%'); it.style.setProperty('--r', r + 'deg'); it.style.zIndex = Math.abs(x) < 25 ? 1 : 2;
  });
  el._m.forEach((it, k) => { if (!seen.has(k)) { el._m.delete(k); it.classList.add('leave'); setTimeout(() => it.remove(), 360); } });
  more.hidden = !m; more.textContent = '+' + m;
  el.classList.toggle('bv-empty', !keys.length);
}

/* ==========================================================================
   SWIPE-ENGINE 2.0 · Gesten-Zustandsautomat
   IDLE → PENDING (Finger unten, Richtung offen) → DRAGGING (horizontal gelockt, Winkel ≤ 30°)
   → SETTLING (gedämpfte Feder, übernimmt Wurfgeschwindigkeit, Überschwingen ≤ 2 %)
   CANCELLED (pointercancel) → SETTLING zur nächstgelegenen Seite
   Leistung: während der Geste ändern sich nur transform/opacity (Seiten, Schatten, Indikator).
   Akzentfarbe und Hintergrund wechseln nur beim Überqueren der Seitenmitte. Nachbarseiten
   (aktuelle ± 1) bleiben fertig gerendert neben dem Bildschirm, alle anderen ruhen (content-visibility).
   Tiefe: die rechte Seite liegt oben und folgt dem Finger 1:1, die linke fährt mit 0,92 und wird abgedunkelt.
   ========================================================================== */
const Pager = (() => {
  const ST = { IDLE: 'IDLE', PENDING: 'PENDING', DRAGGING: 'DRAGGING', SETTLING: 'SETTLING', CANCELLED: 'CANCELLED' };
  const CFG = { activate: 8, lock: 1.732, dist: .27, vel: .38, skipVel: 2.1, minFlick: 20, edge: 16, vWin: 80, tau: .16, zeta: .8, omega: 26, par: .92, shade: .2, stretch: .5 };
  const EDGE_BG = ['#FFF8EC', '#FFF8EC', '#2C1180', '#1B0B33', '#F4FCF6'];
  /* §75 Marketing-Paket: ausgeblendete Seiten (Wand, Challenges) fallen aus dem Pager. Intern zählen nur sichtbare Seiten;
     nach außen (go, cur, page) bleiben die festen Seitennummern 0–4 (PAGES) gültig. */
  let all = [], vis = [0, 1, 2, 3, 4];
  const Lg = (i) => vis[i] ?? 0, In = (l) => vis.indexOf(l);
  let state = ST.IDLE, pages = [], vp, ind, hdr, nav, shade, W = 1, pos = 0, vel = 0, cur = 0, target = 0, raf = 0, fq = 0;
  let centers = [], indW = 0, g = null, suppressClick = false, px = [], pxOn = [], tf = [], zi = [], warm = new Set([0]), accI = -1, shO = '';
  const N = () => pages.length;
  /* Parallax-Choreografie: wenige, eigene Ebenen pro Seite (data-px) */
  const PX = {
    scene: (d, a) => `translate3d(${(d * -64).toFixed(1)}px,0,0) rotate(${(d * -3).toFixed(2)}deg)`,
    head: (d) => `translate3d(${(d * 34).toFixed(1)}px,0,0)`,
    stage: (d, a) => `translate3d(${(d * -48).toFixed(1)}px,0,0) scale(${(1 - .07 * a).toFixed(3)})`,
    card: (d) => `perspective(900px) translate3d(${(d * 26).toFixed(1)}px,0,0) rotateY(${(d * 26).toFixed(2)}deg) scale(${(1 - .12 * Math.max(0, -d)).toFixed(3)})`,
    lift: (d, a) => `translate3d(0,${(a * 26).toFixed(1)}px,0)`,
    /* Laden-Kulisse bleibt beim Wischen zurück: Tiefe zwischen Bühne und Inhalt */
    laden: (d) => `translate3d(${(d * -110).toFixed(1)}px,0,0)`
  };
  function measure() {
    /* Perf: hinter der Club-Tür ist die App unsichtbar (content-visibility) – Messen würde ihr Layout erzwingen; gateClose misst nach */
    if (document.documentElement.classList.contains('gated')) return;
    W = vp.clientWidth || innerWidth;
    const nr = nav.getBoundingClientRect(), its = $$('.nav-it', nav).filter((a) => !a.hidden);
    centers = its.map((el) => { const r = el.getBoundingClientRect(); return r.left - nr.left + r.width / 2; });
    indW = its.length ? its[0].getBoundingClientRect().width - 4 : 60; ind.style.width = indW + 'px';
    px = pages.map((p) => $$('[data-px]', p).filter((el) => PX[el.dataset.px]));
    tf = []; apply(true);
  }
  function indicatorX(c) {
    if (!centers.length) return 0;
    c = clamp(+c || 0, 0, centers.length - 1);   /* Feder-Überschwingen beim Sprung über mehrere Seiten: sonst centers[undefined] → NaN */
    const i0 = Math.floor(c), i1 = Math.min(N() - 1, i0 + 1), t = c - i0;
    return (centers[i0] + ((centers[i1] ?? centers[i0]) - centers[i0]) * t) - indW / 2;
  }
  const setT = (i, v) => { if (tf[i] !== v) { tf[i] = v; pages[i].style.transform = v; } };
  const setZ = (i, v) => { if (zi[i] !== v) { zi[i] = v; pages[i].style.zIndex = v; } };
  function apply(full) {
    const motion = !RM(), max = N() - 1, fl = Math.floor(pos);
    pages.forEach((p, i) => {
      const d = i - pos, a = Math.abs(d);
      if (a >= 1) {
        if (pxOn[i]) { px[i].forEach((el) => (el.style.transform = '')); pxOn[i] = false; }
        if (warm.has(i)) { if (p.classList.contains('off')) p.classList.remove('off'); setT(i, `translate3d(${d > 0 ? W + 2 : -W - 2}px,0,0)`); }
        else if (!p.classList.contains('off')) { p.classList.add('off'); setT(i, ''); }
        return;
      }
      if (p.classList.contains('off')) p.classList.remove('off');
      if (a < 1e-4) setT(i, '');
      /* keine Skalierung: jede Skalenänderung zwingt Chromium zum Neumalen der Seite (gemessen: Paint 7,8 → 3,5 ms/Frame) */
      else setT(i, `translate3d(${(d * W * (d > 0 || !motion ? 1 : CFG.par)).toFixed(1)}px,0,0)`);
      setZ(i, d > 1e-4 ? '3' : '1');
      if (px[i] && px[i].length) {
        if (a < 1e-4 || !motion) { if (pxOn[i]) { px[i].forEach((el) => (el.style.transform = '')); pxOn[i] = false; } }
        else { px[i].forEach((el) => (el.style.transform = PX[el.dataset.px](d, a))); pxOn[i] = true; }
      }
    });
    /* Schatten über der linken Seite (unter der rechten): nur opacity */
    const sh = motion && pos > 0 && pos < max ? ((pos - fl) * CFG.shade).toFixed(3) : '0';
    if (sh !== shO) { shO = sh; shade.style.opacity = sh; }
    const c = clamp(pos, 0, max), i0 = Math.floor(c), t = c - i0;
    /* Indikator: folgt stufenlos und dehnt sich wie Gummi zwischen zwei Tabs */
    const st = motion ? 1 + CFG.stretch * Math.sin(Math.PI * t) : 1;
    ind.style.transform = `translate3d(${indicatorX(c).toFixed(1)}px,0,0) scaleX(${st.toFixed(3)})`;
    const ri = Math.round(c);
    /* Akzent (Kopf/Navigation: ~525 Elemente Stil) nur beim Einrasten – mitten in der Geste kostete das einen langen Frame */
    if (full && ri !== accI) {
      accI = ri;
      hdr.style.setProperty('--acc', ACC[Lg(ri)]); nav.style.setProperty('--acc', ACC[Lg(ri)]);
      vp.style.backgroundColor = EDGE_BG[Lg(ri)];
    }
  }
  /* höchstens ein Update pro Frame */
  const schedule = () => { if (!fq) fq = requestAnimationFrame(() => { fq = 0; apply(); }); };
  /* Nacharbeit nach dem Einrasten: jede Teilaufgabe (inert, Akzent im Dokument, angehaltene Animationen,
     Nachbarn vorrendern) ist ein eigener kurzer Task – nie im Frame der Bewegung, pausiert während einer Geste.
     Grund (gemessen): jede dieser Änderungen berechnet den Stil einer ganzen Seite neu (1 400–2 400 Elemente). */
  let wq = 0, booted = false, jobs = [], kb = false;
  function kbOn(e) { if (e.key !== 'Tab' || kb) return; kb = true; removeEventListener('keydown', kbOn, true); pages.forEach((p, k) => { p.inert = k !== cur; }); }
  addEventListener('keydown', kbOn, true);
  function after(list, delay) {
    jobs = list; clearTimeout(wq);
    const next = () => {
      if (state !== ST.IDLE) { wq = setTimeout(next, 120); return; }
      const f = jobs.shift(); if (!f) return; f(); wq = setTimeout(next, 34);
    };
    wq = setTimeout(next, delay);
  }
  function settleJobs(i) {
    const want = new Set([i - 1, i, i + 1].filter((k) => k >= 0 && k < N()));
    /* H5: beim ersten Start gilt „warm“ erst, wenn der verzögerte Job läuft – sonst wärmt ein frühes measure()/apply()
       (fonts.ready, resize) die Nachbarseite schon nach ~150 ms an und kostet Layout + Paint im Start */
    const L = [];
    if (booted) warm = want; else { warm = new Set([i]); L.push(() => { if (cur === i) warm = want; }); }
    /* zuerst die Nachbarn: der nächste Wisch braucht sie fertig */
    pages.forEach((p, k) => {
      if (k === i || !want.has(k) === p.classList.contains('off')) return;
      L.push(() => { if (cur !== i || Math.abs(k - pos) < 1) return; if (warm.has(k)) { p.classList.remove('off'); setT(k, `translate3d(${k > pos ? W + 2 : -W - 2}px,0,0)`); } else { p.classList.add('off'); setT(k, ''); } });
    });
    /* PERF: inert berechnet den Stil der ganzen Seite neu (~2.000 Elemente). Es zählt nur für die Tab-Taste – Wischen und Tippen erreichen
       die Nachbarseiten nie, Screenreader hält aria-hidden fern. Also erst setzen, wenn jemand wirklich eine Tastatur benutzt (kbOn). */
    if (kb) pages.forEach((p, k) => { const on = k === i; if (p.inert === on) L.push(() => { if (cur === i) p.inert = !on; }); });
    /* PERF: --acc nicht mehr am Wurzelelement (vererbt sich → Stil-Neuberechnung aller ~7.700 Elemente bei jedem Seitenwechsel).
       Jede Seite trägt ihre Farbe fest (init), Kopf/Navigation setzt apply(); hier nur noch der Such-Dialog */
    L.push(() => { if (cur === i) { const sd = $('#dlgSearch'); if (sd) sd.style.setProperty('--acc', ACC[Lg(i)]); } });
    /* PERF: kein .idle mehr – ruhende Seiten liegen neben dem Bildschirm, ihre Abschnitte pausiert AnimGate (.aoff) einzeln. */
    /* erster Start: Nachbarn erst nach dem Laden vorbereiten (kein Extra-Task im Start, P5.1) */
    after(L, booted ? 40 : 1600); booted = true;
  }
  function settle(i, push, viaGesture) {
    const changed = i !== cur || !pages[i].hasAttribute('data-cur');
    state = ST.IDLE; raf = 0; cur = i; pos = i; vel = 0; target = i; apply(true);
    /* sofort nötig: die neue Seite ist bedienbar, Screenreader sehen nur sie */
    const P = pages[i]; if (P.inert) P.inert = false;
    pages.forEach((p, k) => { const on = k === i; p.toggleAttribute('data-cur', on); if (on) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true'); });
    const l = Lg(i);
    $$('.nav-it').forEach((a) => { if (+a.dataset.nav === l) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $('#pgPrev').disabled = i === 0; $('#pgNext').disabled = i === N() - 1;
    const h = '#' + PAGES[l];
    if (push && location.hash !== h) history.pushState({ p: l }, '', h);
    else if (!push && location.hash !== h && location.hash !== '#admin') history.replaceState({ p: l }, '', h);
    if (changed) { if (viaGesture) buzz(8); S.ui.page = l; save(); emit('page'); document.title = PAGE_L[l] + ' · DEIN CANDYSHOP'; }
    /* H6: lag der Fokus in der alten Seite (z. B. Kategorie per Enter), springt er auf die Überschrift der neuen –
       sonst landet er auf <body>, wenn die alte Seite gleich inert wird. Fokus in Kopf/Navigation bleibt, wo er ist. */
    if (changed) { const a = document.activeElement, old = a && a.closest && a.closest('.page'); if (old && old !== P) { const h = P.querySelector('.pg-h, h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } } }
    settleJobs(i);
  }
  /* Gedämpfte Feder (ζ = 0,8 → Überschwingen ≈ 1,5 %), Startgeschwindigkeit = Wurf in Seiten/s */
  /* ---------- Feder im Compositor ----------
     PERF: Die Feder wird vorab in 60-Hz-Schritten berechnet und als Web-Animation (transform/opacity) übergeben.
     Sie läuft dann im Compositor-Thread und ruckelt nicht mehr, wenn der Hauptthread beschäftigt ist
     (Navigations-Effekte, Rendern der neuen Seite, Animationen). Gemessen vorher: ~21 statt 54 Bilder in 0,9 s bei 4× CPU-Drosselung.
     Weite Sprünge (z. B. Wand → Entdecken) gleiten direkt wie zur Nachbarseite – Zwischenseiten werden weder aufgebaut noch gemalt. */
  const HAS_WA = typeof Element !== 'undefined' && 'animate' in Element.prototype;
  let wa = null;
  const FR = 1000 / 60;
  function springSamples(p0, to, v0) {
    const w = CFG.omega, z = CFG.zeta, out = [p0]; let p = p0, v = v0;
    for (let f = 0; f < 150; f++) {
      let dt = 1 / 60; while (dt > 0) { const h = Math.min(.004, dt); dt -= h; const acc = -w * w * (p - to) - 2 * z * w * v; v += acc * h; p += v * h; }
      if (Math.abs(p - to) < .0015 && Math.abs(v) < .05) break;
      out.push(p);
    }
    out.push(to); return out;
  }
  const pageTf = (d) => { const a = Math.abs(d); if (a < 1e-4) return 'none'; if (a >= 1) return `translate3d(${d > 0 ? W + 2 : -W - 2}px,0,0)`; return `translate3d(${(d * W * (d > 0 ? 1 : CFG.par)).toFixed(1)}px,0,0)`; };
  const waX = (A, now) => { const k = clamp((now - A.t0) / FR, 0, A.samp.length - 1), i = Math.floor(k), f = k - i; const a = A.samp[i], b = A.samp[Math.min(i + 1, A.samp.length - 1)]; return a + (b - a) * f; };
  const waPos = () => (wa.jump ? wa.from + (wa.to - wa.from) * waX(wa, performance.now()) : waX(wa, performance.now()));
  /* laufende Compositor-Feder anhalten: bei normaler Fahrt an der sichtbaren Stelle weitermachen, ein Sprung wird beendet */
  function waKill() {
    if (!wa) return;
    const A = wa; wa = null;
    if (A.jump) { settle(A.to, A.push, A.viaGesture); } else { pos = waX(A, performance.now()); apply(); }
    A.anims.forEach((a) => a.cancel());
  }
  function waStart(to, vPages, push, viaGesture) {
    const max = N() - 1, from = cur;
    const jump = Math.abs(to - pos) > 1.01 && Math.abs(pos - cur) < .01;
    const dir = Math.sign(to - from) || 1;
    const p0 = jump ? from : pos;
    const samp = jump ? springSamples(0, 1, (vPages || 0) / (to - from)) : springSamples(pos, to, vPages || 0);
    const view = (x) => {
      if (jump) return { ds: [[from, -dir * x], [to, dir * (1 - x)]], c: from + (to - from) * x, fr: clamp(dir > 0 ? x : 1 - x, 0, 1), st: Math.sin(Math.PI * clamp(x, 0, 1)) };
      const ds = []; for (let i = Math.max(0, Math.floor(x) - 1); i <= Math.min(max, Math.ceil(x) + 1); i++) ds.push([i, i - x]);
      const c = clamp(x, 0, max), fr = c - Math.floor(c); return { ds, c, fr, st: Math.sin(Math.PI * fr) };
    };
    const V = samp.map(view);
    /* beteiligte Seiten: alle, die irgendwann sichtbar sind (|d| < 1) */
    /* Überschwingen der Feder (≈ 1,5 %) zieht die übernächste Seite nicht mit herein – sie bliebe nur als Rand sichtbar, kostete aber Aufbau und Malen */
    const inv = new Set([to, from]); V.forEach((v) => v.ds.forEach(([i, d]) => { if (Math.abs(d) < .95) inv.add(i); }));
    const lo = Math.min(p0, to);
    inv.forEach((i) => {
      warm.add(i); const p = pages[i];
      if (p.classList.contains('off')) p.classList.remove('off');
      setZ(i, i > lo + 1e-4 ? '3' : '1');
    });
    const dOf = (v, i) => { const e = v.ds.find((x) => x[0] === i); return e ? e[1] : (i > v.c ? 2 : -2); };
    const opt = { duration: (samp.length - 1) * FR, easing: 'linear', fill: 'forwards' }, anims = [];
    inv.forEach((i) => {
      anims.push(pages[i].animate(V.map((v) => ({ transform: pageTf(dOf(v, i)) })), opt));
      (px[i] || []).forEach((el) => anims.push(el.animate(V.map((v) => { const d = dOf(v, i), a = Math.abs(d); return { transform: a < 1e-4 || a >= 1 ? 'none' : PX[el.dataset.px](d, a) }; }), opt)));
    });
    anims.push(ind.animate(V.map((v) => ({ transform: `translate3d(${indicatorX(v.c).toFixed(1)}px,0,0) scaleX(${(1 + CFG.stretch * v.st).toFixed(3)})` })), opt));
    anims.push(shade.animate(V.map((v) => ({ opacity: v.c > 0 && v.c < max ? (v.fr * CFG.shade).toFixed(3) : '0' })), opt));
    const A = wa = { anims, t0: performance.now(), samp, jump, from, to, push, viaGesture };
    anims[0].finished.then(() => {
      if (wa !== A) return;
      wa = null; settle(to, push, viaGesture);
      /* erst nach dem Schreiben des Endzustands lösen – sonst blitzt ein Frame mit dem Startzustand auf */
      anims.forEach((a) => a.cancel());
    }, () => {});
  }
  /* Seite schon beim Fingerdruck auf den Tab vorbereiten (Stil, Layout, Malen) – nicht erst nach dem Loslassen */
  function warmUp(k) {
    if (state !== ST.IDLE || k === cur || k < 0 || k >= N()) return;
    warm.add(k); const p = pages[k];
    if (p.classList.contains('off')) { p.classList.remove('off'); setT(k, `translate3d(${k > cur ? W + 2 : -W - 2}px,0,0)`); }
  }
  function animateTo(to, vPages, push, viaGesture) {
    cancelAnimationFrame(raf); raf = 0; waKill(); target = to;
    if (RM() || (Math.abs(to - pos) < .0005 && Math.abs(vPages || 0) < .02)) { settle(to, push, viaGesture); return; }
    state = ST.SETTLING; vel = vPages || 0;
    if (HAS_WA) { waStart(to, vPages, push, viaGesture); return; }
    /* Seiten auf dem Weg sofort vorbereiten (ein Frame vor der Bewegung statt mitten drin) */
    for (let k = Math.min(cur, to); k <= Math.max(cur, to); k++) warm.add(k);
    let last = performance.now();
    const w = CFG.omega, z = CFG.zeta;
    const step = (now) => {
      let dt = Math.min(.05, (now - last) / 1000); last = now;
      while (dt > 0) { const h = Math.min(.004, dt); dt -= h; const acc = -w * w * (pos - to) - 2 * z * w * vel; vel += acc * h; pos += vel * h; }
      if (Math.abs(pos - to) < .0015 && Math.abs(vel) < .05) { settle(to, push, viaGesture); return; }
      apply(); raf = requestAnimationFrame(step);
    };
    apply(); raf = requestAnimationFrame(step);
  }
  /* nach außen: feste Seitennummer; ausgeblendete Seite → Entdecken */
  function go(l, o = {}) { const k = In(int(l)); goI(k < 0 ? 0 : k, o); }
  function goI(i, o = {}) {
    i = clamp(int(i), 0, N() - 1);
    if (g) { g = null; state = ST.IDLE; }
    if (o.instant) { cancelAnimationFrame(raf); raf = 0; waKill(); settle(i, o.push !== false); return; }
    if (i === cur && state === ST.IDLE && Math.abs(pos - i) < .001) { settle(i, false); return; }
    if (wa && wa.to === i) return;
    animateTo(i, o.vel || 0, o.push !== false);
  }
  /* ---------- Gesten ---------- */
  function blocked(t) { return t.closest('[data-noswipe], input, select, textarea, [role=slider], .cats, .s-chips, .range, .frange, .pd-stage, .kanban, .tbl-wrap, .rw-opts'); }
  function down(e) {
    if (e.pointerType === 'mouse' || !e.isPrimary || anyOpen()) return;
    if (e.clientX < CFG.edge || e.clientX > innerWidth - CFG.edge || blocked(e.target)) return;
    /* Compositor-Feder übernehmen: normale Fahrt bleibt an der sichtbaren Stelle, ein Sprung wird abgeschlossen */
    if (wa) { const j = wa.jump; waKill(); if (j) state = ST.IDLE; }
    const wasSettling = state === ST.SETTLING;
    if (wasSettling) { cancelAnimationFrame(raf); raf = 0; }      // laufende Feder übernehmen: sichtbare Position bleibt
    g = { id: e.pointerId, x0: e.clientX, y0: e.clientY, p0: pos, base: wasSettling ? target : cur, interrupted: wasSettling, s: [[e.clientX, e.timeStamp]] };
    state = ST.PENDING;
    if (wasSettling) suppressClick = true;
  }
  function move(e) {
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x0, dy = e.clientY - g.y0;
    if (state === ST.PENDING) {
      /* Richtungs-Lock nach 8 px, horizontal nur bis 30° Abweichung */
      if (Math.abs(dx) >= CFG.activate && Math.abs(dx) > Math.abs(dy) * CFG.lock) {
        state = ST.DRAGGING; g.x0 = e.clientX; g.p0 = pos; g.s = [[e.clientX, e.timeStamp]];
        try { vp.setPointerCapture(e.pointerId); } catch (er) { /* Zeiger bereits weg */ }
        emit('drag');
      } else if (Math.hypot(dx, dy) >= CFG.activate * 1.5) { const G = g; g = null; state = ST.IDLE; if (G.interrupted) animateTo(G.base, 0, true); return; }
      else return;
    }
    let p = g.p0 - (e.clientX - g.x0) / W;
    const max = N() - 1;
    /* Gummiband: Widerstand wächst mit dem Weg, höchstens 28 % */
    if (p < 0) p = -(1 - 1 / (1 + -p * 1.6)) * .28; else if (p > max) p = max + (1 - 1 / (1 + (p - max) * 1.6)) * .28;
    pos = p;
    g.s.push([e.clientX, e.timeStamp]); while (g.s.length > 2 && e.timeStamp - g.s[0][1] > CFG.vWin) g.s.shift();
    schedule();
  }
  function up(e) {
    if (!g || e.pointerId !== g.id) return;
    const G = g; g = null;
    if (state !== ST.DRAGGING) { state = ST.IDLE; if (G.interrupted) animateTo(G.base, 0, true); setTimeout(() => (suppressClick = false), 0); return; }
    suppressClick = true; setTimeout(() => (suppressClick = false), 60);
    if (fq) { cancelAnimationFrame(fq); fq = 0; apply(); }
    const max = N() - 1;
    if (e.type === 'pointercancel') { state = ST.CANCELLED; animateTo(clamp(Math.round(pos), 0, max), 0, true, true); return; }
    /* Geschwindigkeit: Mittel über die letzten 80 ms (Steigung erster → letzter Punkt im Fenster) */
    const s = G.s, a = s[0], b = s[s.length - 1], dt = b[1] - a[1];
    const fresh = e.timeStamp - b[1] < CFG.vWin && dt > 0;
    const v = fresh ? (b[0] - a[0]) / dt : 0;                       // px/ms des Fingers
    const vPages = -v / W * 1000;                                    // Seiten/s
    const moved = Math.abs((pos - G.p0) * W), d = pos - G.base;
    let to = G.base;
    if (Math.abs(v) > CFG.vel && moved >= CFG.minFlick) {
      /* Wurfweite mit Reibung: Position + v·τ; sehr schneller Wurf darf eine Seite überspringen */
      const proj = Math.round(pos + vPages * CFG.tau), dir = v < 0 ? 1 : -1;
      to = G.base + dir * clamp(Math.abs(proj - G.base), 1, Math.abs(v) > CFG.skipVel ? 2 : 1);
    } else if (Math.abs(d) > CFG.dist) to = G.base + (d > 0 ? 1 : -1);
    to = clamp(to, 0, max);
    animateTo(to, clamp(vPages, -12, 12), true, true);
  }
  function init() {
    vp = $('#vp'); ind = $('#navInd'); hdr = $('.hdr'); nav = $('#nav'); all = $$('.page', vp); pages = all.slice(); pxOn = pages.map(() => false);
    all.forEach((p, l) => p.style.setProperty('--acc', ACC[l]));
    setVis(true);
    shade = document.createElement('i'); shade.className = 'vp-shade'; shade.setAttribute('aria-hidden', 'true'); vp.appendChild(shade);
    vp.addEventListener('pointerdown', down, { passive: true });
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    vp.addEventListener('click', (e) => { if (suppressClick) { e.stopPropagation(); e.preventDefault(); suppressClick = false; } }, true);
    let rq = 0; const onResize = () => { cancelAnimationFrame(rq); rq = requestAnimationFrame(measure); };
    addEventListener('resize', onResize, { passive: true }); addEventListener('orientationchange', onResize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(onResize);
    $('#pgPrev').addEventListener('click', () => goI(cur - 1));
    $('#pgNext').addEventListener('click', () => goI(cur + 1));
    addEventListener('keydown', (e) => {
      if (anyOpen() || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target; if (t.closest && t.closest('input, select, textarea, [role=slider], .cats, .bud-q, .mcard')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); goI(target + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goI(target - 1); }
    });
    /* Messen erst im ersten Frame: kein erzwungenes Layout im Start-Task (P5.1) */
    W = innerWidth; centers = []; px = pages.map(() => []);
    requestAnimationFrame(measure);
  }
  /* Peek: Startseite gleitet kurz nach links und gibt den Shop frei – zeigt, dass man wischen kann.
     Unterbrechbar: ein Fingerdruck übernimmt sofort (Zustand SETTLING, Ziel = aktuelle Seite). */
  function peek(amt = .16) {
    if (state !== ST.IDLE || cur !== 0 || RM() || anyOpen() || document.visibilityState !== 'visible') return false;
    state = ST.SETTLING; target = 0; const t0 = performance.now(), T = 1150;
    const step = (now) => {
      if (state !== ST.SETTLING || target !== 0) return;
      const s = Math.min(1, (now - t0) / T);
      /* raus: easeOutCubic bis 38 %, zurück: gedämpfte Feder */
      const k = s < .38 ? 1 - Math.pow(1 - s / .38, 3) : Math.exp(-6 * (s - .38) / .62) * Math.cos((s - .38) / .62 * Math.PI * 1.5);
      pos = amt * k;
      if (s >= 1) { settle(0, false); return; }
      apply(); raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step); return true;
  }
  /* Sichtbare Seiten neu bestimmen (Marketing-Paket an/aus); bleibt auf der aktuellen Seite, sonst Entdecken */
  function setVis(boot) {
    const want = MKT() ? [0, 1, 2, 3, 4] : [0, 1, 2, 4]; if (!boot && want.join() === vis.join()) return;
    const keep = boot ? 0 : Lg(cur); vis = want;
    all.forEach((p, l) => { const on = vis.includes(l); p.hidden = !on; if (!on) { p.inert = true; p.classList.add('off'); p.style.transform = ''; p.removeAttribute('data-cur'); } });
    $$('.nav-it').forEach((a) => { a.hidden = !vis.includes(+a.dataset.nav); });
    document.documentElement.classList.toggle('nomkt', vis.length < 5);
    pages = vis.map((l) => all[l]); pxOn = pages.map(() => false); px = pages.map(() => []); tf = []; zi = []; warm = new Set([0]); accI = -1;
    if (boot) return;
    const k = Math.max(0, In(keep)); cur = pos = target = k; measure(); settle(k, false);
  }
  return { init, go, peek, measure, setVis, warmUp: (l) => warmUp(In(l)), cur: () => Lg(cur), pos: () => (wa ? waPos() : pos), target: () => Lg(target), page: (i) => all[i], shown: (l) => vis.includes(l), busy: () => state !== ST.IDLE, state: () => state, dragging: () => state === ST.DRAGGING, moving: () => state !== ST.IDLE && state !== ST.PENDING };
})();

/* §75: Marketing-Paket an/aus (Händler-Einstellungen) – Seiten und Navigation sofort anpassen */
function applyMkt() { Pager.setVis(); emit('club'); }

/* ---------- Ziehen zum Aktualisieren · Entdecken und Mein Bereich ----------
   Baut die Ansicht aus den Daten auf diesem Gerät neu auf (Countdowns, Bestellstatus aus dem Händler-Tab).
   Ehrlich beschriftet: „Aktualisiert“ – es wird nichts von einem Server geladen. Touch-Events, weil der
   Browser bei touch-action: pan-y die Pointer-Geste übernimmt. */
const PTR = (() => {
  const TH = 64, MAX = 96; let el = null, fns = {}, t = null, busy = false, fq = 0;
  const SNOW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2M4 10.5l1-3.5-3.5-1M20 13.5l-1 3.5 3.5 1M4 13.5l1 3.5-3.5 1M20 10.5l-1-3.5 3.5-1"/></svg>';
  const ARR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>';
  function show(y, spin) { el.style.opacity = Math.min(1, y / TH).toFixed(2); el.style.transform = `translate3d(0,${(y - 56).toFixed(1)}px,0) rotate(${(spin || 0).toFixed(0)}deg)`; }
  function hide() { el.classList.add('back'); el.classList.remove('go'); el.style.opacity = '0'; el.style.transform = 'translate3d(0,-56px,0)'; setTimeout(() => el.classList.remove('back'), 340); }
  function init(map) {
    fns = map; const vp = $('#vp'); el = document.createElement('div'); el.className = 'ptr'; el.setAttribute('aria-hidden', 'true'); vp.appendChild(el);
    vp.addEventListener('touchstart', (e) => {
      const i = Pager.cur(), pg = Pager.page(i);
      if (busy || !fns[i] || e.touches.length !== 1 || anyOpen() || Pager.moving() || pg.scrollTop > 0) { t = null; return; }
      t = { x: e.touches[0].clientX, y: e.touches[0].clientY, i, pull: 0, on: false };
    }, { passive: true });
    vp.addEventListener('touchmove', (e) => {
      if (!t) return;
      const dx = e.touches[0].clientX - t.x, dy = e.touches[0].clientY - t.y;
      if (!t.on) { if (dy > 10 && dy > Math.abs(dx) * 1.732 && Pager.page(t.i).scrollTop <= 0) { t.on = true; el.innerHTML = document.documentElement.classList.contains('xm') ? SNOW : ARR; } else if (Math.abs(dx) > 10 || dy < -6) { t = null; } return; }
      if (Pager.moving()) { t = null; hide(); return; }
      t.pull = Math.max(0, Math.min(MAX, dy * .5));
      if (!fq) fq = requestAnimationFrame(() => { fq = 0; if (t) show(t.pull, t.pull * 4); });
    }, { passive: true });
    const end = () => {
      if (!t) return; const T = t; t = null; if (!T.on) return;
      if (T.pull < TH) { hide(); return; }
      busy = true; buzz(10); el.classList.add('go'); show(TH, 0);
      /* Neuaufbau im nächsten Task: die Drehung startet zuerst sichtbar */
      setTimeout(() => { try { fns[T.i](); } catch (er) { /* Ansicht bleibt wie sie war */ } announce('Aktualisiert'); setTimeout(() => { hide(); busy = false; toast('Aktualisiert', 'check'); }, 380); }, 60);
    };
    vp.addEventListener('touchend', end); vp.addEventListener('touchcancel', () => { if (t && t.on) hide(); t = null; });
  }
  return { init, busy: () => busy };
})();

/* ---------- Router · Hash-Routen mit sauberer History ---------- */
function parseHash() { const h = location.hash.replace('#', ''); if (h === 'admin') return 'admin'; const i = pageIdx(h); return i; }
function initRouter() {
  const h = parseHash();
  /* §47: #so-gehts merken, bevor der Pager die Adresse auf die Seite umschreibt (vorher öffnete der Direktlink nichts) */
  const wantHow = location.hash === '#so-gehts';
  const start = typeof h === 'number' && h > -1 ? h : (h === 'admin' || wantHow ? clamp(int(S.ui.page), 0, 4) : 0);
  Pager.go(start, { instant: true, push: false });
  if (h === 'admin') openBiz(true);
  if (wantHow) setTimeout(openHow, 0);
  /* §47: „So funktioniert's“ hat einen eigenen Verlaufseintrag – Zurück schließt nur die Erklärseite und bleibt auf der Seite darunter */
  /* §48: die FAQ nutzt denselben Verlaufseintrag – beim Schließen wieder zurück, sonst blieb #so-gehts in der Adresse stehen */
  ['#dlgHow', '#dlgFaq'].forEach((id) => { const d = $(id); if (d) d.addEventListener('close', () => { if (history.state && history.state.how) history.back(); }); });
  addEventListener('popstate', () => {
    if (location.hash === '#so-gehts') { if (!$('#dlgHow').open) openHow(); return; }
    const r = parseHash();
    if (r === 'admin') { if (!$('#dlgBiz').open) openBiz(true); return; }
    if ($('#dlgBiz').open) Biz.close(true);
    $$('dialog[open]').forEach((d) => { if (d.id !== 'dlgBiz') closeDlg(d); });
    Pager.go(r > -1 ? r : 0, { push: false });
  });
  $('#nav').addEventListener('click', (e) => { const a = e.target.closest('[data-nav]'); if (!a) return; e.preventDefault(); const i = +a.dataset.nav; if (i === Pager.cur()) { const pg = Pager.page(i); pg.scrollTo({ top: 0, behavior: RM() ? 'auto' : 'smooth' }); } else Pager.go(i); });
}

/* ---------- Header · Favoriten mit Live-Zähler (WK1: ersetzt die Einkaufstüte) ---------- */
let prevCount = -1;
function renderHeader() {
  const n = S.favs.filter((id) => prod(id)).length, b = $('#btnBag'), bn = $('#bagN');
  if (!n) bn.hidden = true; else { const wasHidden = bn.hidden; bn.hidden = false; if (wasHidden) bn.innerHTML = '<span class="rn">' + n + '</span>'; else rollNum(bn, n, prevCount > -1 && n < prevCount ? -1 : 1); }
  $('#bagT').textContent = n ? 'Favoriten' : '';
  b.classList.toggle('has', n > 0);
  $('#bagS').textContent = n ? ', ' + n + ' Favoriten, öffnen' : 'Favoriten öffnen';
  if (prevCount > -1 && n > prevCount && !flying) bump();
  prevCount = n;
}

/* ==========================================================================
   SUCHE · Masken-Animation aus dem Suchsymbol
   ========================================================================== */
const POPULAR = ['Drinks aus Japan', 'Drinks unter 3 €', 'Scharf', 'Melone', 'Korea', 'Neu', 'Pfirsich', 'Chips'];
const HINTS = ['Wonach ist dir?', 'z. B. „Drinks aus Japan“', 'z. B. „Drinks unter 3 €“', 'z. B. „scharfe Chips“', 'z. B. „Pfirsich“'];
const SR = { cat: 'all', act: -1, ph: 0, phT: 0, rec: null, raf: 0 };
function openSearch(from) {
  const d = $('#dlgSearch'), r = (from || $('#btnSearch')).getBoundingClientRect();
  d.style.setProperty('--ox', (r.left + r.width / 2) + 'px'); d.style.setProperty('--oy', (r.top + r.height / 2) + 'px');
  if (window.SpeechRecognition || window.webkitSpeechRecognition) $('#sqMic').hidden = false;
  $('#sq').value = F.q || ''; SR.cat = 'all'; SR.act = -1; renderSearch(); openDlg(d);
  setTimeout(() => $('#sq').focus({ preventScroll: true }), RM() ? 0 : 120);
  clearInterval(SR.phT);
  SR.phT = setInterval(() => {
    if (!d.open) { clearInterval(SR.phT); return; }
    const i = $('#sq'); if (i.value) return;
    SR.ph = (SR.ph + 1) % HINTS.length; i.classList.add('ph-sw');
    setTimeout(() => { i.placeholder = HINTS[SR.ph]; i.classList.remove('ph-sw'); }, 180);
  }, 2600);
}
function remember(q) { q = q.trim(); if (q.length < 2) return; S.searchHist = [q].concat(S.searchHist.filter((x) => x.toLowerCase() !== q.toLowerCase())).slice(0, 8); save(); }
/* Treffer im Namen markieren (Zeichen für Zeichen normalisiert, damit Umlaute und ß richtig zugeordnet werden) */
function hiName(name, toks) {
  if (!toks.length) return esc(name);
  let n = ''; const map = [];
  for (let i = 0; i < name.length; i++) { const c = norm(name[i]); for (let k = 0; k < c.length; k++) { n += c[k]; map.push(i); } }
  const on = new Array(name.length).fill(false);
  toks.concat(toks.flatMap((t) => (S_SYN[t] ? S_SYN[t].split(' ') : []))).forEach((t) => {
    if (t.length < 2) return; let j = n.indexOf(t);
    while (j > -1) { for (let k = j; k < j + t.length; k++) on[map[k]] = true; j = n.indexOf(t, j + t.length); }
  });
  let out = '', open = false;
  for (let i = 0; i < name.length; i++) { if (on[i] && !open) { out += '<mark>'; open = true; } if (!on[i] && open) { out += '</mark>'; open = false; } out += esc(name[i]); }
  return out + (open ? '</mark>' : '');
}
const sChip = (x, ic) => `<button class="s-chip" type="button" data-sq="${esc(x)}">${ic}${esc(x)}</button>`;
function renderSearch() {
  const inp = $('#sq'), q = inp.value.trim(), box = $('#sres'); SR.act = -1; inp.removeAttribute('aria-activedescendant');
  const clr = $('#sqClr'); if (clr) clr.hidden = !q;
  if (!q) {
    const rec = S.searchHist, top = promoLive().filter((p) => p.isFeatured || p.isNew).slice(0, 8), cats = CATS3.filter((c) => !c.adult && c.id !== 'all' && c.id !== 'new');
    box.innerHTML = (rec.length ? `<div class="s-sec"><h3>Zuletzt gesucht <button type="button" data-sclear>Verlauf löschen</button></h3><div class="s-chips">${rec.map((x) => `<span class="s-chip s-rec"><button type="button" data-sq="${esc(x)}">${ICON.clock}${esc(x)}</button><button type="button" class="s-del" data-sdel="${esc(x)}" aria-label="„${esc(x)}“ aus dem Verlauf entfernen">${ICON.x}</button></span>`).join('')}</div></div>` : '') +
      `<div class="s-sec"><h3>Stöbern</h3><div class="s-cats">${cats.map((c, i) => `<button type="button" class="s-cat" data-scat="${c.id}" style="--c:${c.bg};--i:${i}"><i>${c.svg}</i><b>${esc(c.label)}</b><small>${promoLive().filter((p) => c.test(p)).length}</small></button>`).join('')}</div></div>
       <div class="s-sec"><h3>Probier mal</h3><div class="s-chips">${POPULAR.map((x) => sChip(x, ICON.sparkle)).join('')}</div></div>
       <div class="s-sec"><h3>Gerade beliebt</h3><div class="s-rail" data-noswipe>${top.map((p) => `<button type="button" class="s-tile" data-sopen="${p.id}"><span style="background:${p.color}">${ART.product(p, { plain: true })}</span><b>${esc(p.name)}</b><small>${eur(p.priceInCents)}</small></button>`).join('')}</div></div>`;
    $('#sqLive').textContent = '';
    return;
  }
  const { o, res } = findProds(q), facets = ['candy', 'drinks', 'snacks'].map((k) => [k, res.filter((x) => x.p.category === k).length]).filter((f) => f[1]);
  if (SR.cat !== 'all' && !facets.some((f) => f[0] === SR.cat)) SR.cat = 'all';
  const shown = SR.cat === 'all' ? res : res.filter((x) => x.p.category === SR.cat);
  const chips = o.chips.length ? `<div class="s-parsed" aria-label="Erkannte Filter"><small>Erkannt</small>${o.chips.map((c) => `<span class="s-pc">${esc(c.l)}</span>`).join('')}</div>` : '';
  const fac = res.length && facets.length > 1 ? `<div class="s-fac" role="tablist" aria-label="Nach Kategorie filtern"><button type="button" role="tab" data-sfc="all" aria-selected="${SR.cat === 'all'}">Alle <em>${res.length}</em></button>${facets.map(([k, n]) => `<button type="button" role="tab" data-sfc="${k}" aria-selected="${SR.cat === k}">${CATL[k]} <em>${n}</em></button>`).join('')}</div>` : '';
  let body;
  if (!res.length && o.chips.length > 1) {
    /* Lockern: einen Filter weglassen und zeigen, was dann passt */
    for (const c of o.chips) {
      const r2 = findProds(q, null, c.k).res;
      if (r2.length) {
        box.innerHTML = chips + `<div class="s-sec"><h3>Nichts mit allem · ohne „${esc(c.l)}“: ${r2.length}</h3><div class="s-res" role="listbox" id="sList" aria-label="Ähnliche Ergebnisse">${r2.slice(0, 14).map((x, i) => resRow(x.p, o.toks, i)).join('')}</div></div>`;
        $('#sqLive').textContent = 'Keine genauen Treffer, ' + r2.length + ' ähnliche';
        return;
      }
    }
  }
  if (!res.length && /\b(vape|vapes|e-?zig|liquid|pod|pods|nikotin|dampf|tabak|18\+?)/.test(norm(q))) {
    box.innerHTML = `<div class="s-none">${ICON.search}<b>Keine Treffer</b><p>Artikel ab 18 erscheinen nicht in der Suche.</p></div>`;
    $('#sqLive').textContent = 'Keine Treffer';
    return;
  }
  if (!res.length) {
    const dym = didYouMean(q);
    body = `<div class="s-none">${ICON.search}<b>Nichts gefunden für „${esc(q)}“</b>${dym ? `<p>Meintest du <button type="button" class="link" data-sq="${esc(dym)}">„${esc(dym)}“</button>?</p>` : '<p>Probier ein anderes Wort oder einen der Vorschläge.</p>'}<div class="s-chips">${POPULAR.slice(0, 5).map((x) => sChip(x, ICON.sparkle)).join('')}</div></div>`;
  } else {
    const t = shown[0], tp = t.p;
    body = `<div class="s-sec"><h3>${res.length} Treffer <button type="button" data-sall="${esc(q)}">Alle im Sortiment zeigen</button></h3>
      <div class="s-res" role="listbox" id="sList" aria-label="Suchergebnisse">
        <div class="s-top" role="option" id="sr0" data-sopen="${tp.id}" aria-selected="false"><span class="s-top-art" style="background:${tp.color}">${ART.product(tp, { plain: true })}</span>
          <span class="s-top-t"><small>Bester Treffer · ${esc(tp.country)}</small><b>${hiName(tp.name, o.toks)}</b><span>${esc(tp.flavor || '')}</span><em>${eur(tp.priceInCents)}${COINS() ? ` · +${Math.floor(tp.priceInCents * KK_PER_EURO / 100)} Coins beim Kauf im Laden` : ' · Stempel beim Kauf im Laden'}</em></span>
          <button class="mini-b s-add s-like" type="button" data-add="${tp.id}" aria-label="${esc(tp.name)} liken" aria-pressed="${S.favs.includes(tp.id)}">${ICON.heart}</button></div>
        ${shown.slice(1, 15).map((x, i) => resRow(x.p, o.toks, i + 1)).join('')}</div></div>`;
  }
  box.innerHTML = chips + fac + body;
  $('#sqLive').textContent = res.length ? res.length + ' Treffer' : 'Keine Treffer';
}
function resRow(p, toks = [], i = 0) {
  return `<div class="li s-row" role="option" id="sr${i}" data-sopen="${p.id}" aria-selected="false" style="--i:${i}"><span class="li-art" style="background:${p.color}">${ART.product(p, { plain: true })}</span><span class="li-t"><b>${hiName(p.name, toks)}</b><small>${esc(p.country)} · ${eur(p.priceInCents)}</small></span><span class="li-act"><button class="mini-b s-like" type="button" data-add="${p.id}" aria-label="${esc(p.name)} liken" aria-pressed="${S.favs.includes(p.id)}">${ICON.heart}</button></span></div>`;
}
/* Tastatur: Pfeile wählen einen Treffer, Enter öffnet ihn, sonst Shop mit der Suche */
function searchKey(e) {
  const opts = $$('#sList [role="option"]'), inp = $('#sq');
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    if (!opts.length) return; e.preventDefault();
    const n = opts.length; SR.act = e.key === 'ArrowDown' ? (SR.act + 1 >= n ? -1 : SR.act + 1) : (SR.act - 1 < -1 ? n - 1 : SR.act - 1);
    opts.forEach((o, i) => o.setAttribute('aria-selected', String(i === SR.act)));
    if (SR.act > -1) { inp.setAttribute('aria-activedescendant', opts[SR.act].id); opts[SR.act].scrollIntoView({ block: 'nearest' }); } else inp.removeAttribute('aria-activedescendant');
    return;
  }
  if (e.key === 'Enter') {
    e.preventDefault(); const a = SR.act > -1 && opts[SR.act];
    if (a) { remember(inp.value); closeDlg($('#dlgSearch'), () => openProduct(a.dataset.sopen)); } else applySearch(inp.value);
  }
}
/* Spracheingabe: nur wo der Browser sie anbietet (die Erkennung übernimmt der Sprachdienst des Browsers) */
function voiceSearch() {
  const Rc = window.SpeechRecognition || window.webkitSpeechRecognition, b = $('#sqMic'); if (!Rc) return;
  if (SR.rec) { SR.rec.stop(); return; }
  const r = new Rc(); r.lang = 'de-DE'; r.interimResults = true; r.maxAlternatives = 1; SR.rec = r; b.classList.add('on'); b.setAttribute('aria-pressed', 'true');
  r.onresult = (e) => { $('#sq').value = [...e.results].map((x) => x[0].transcript).join(' '); renderSearch(); };
  r.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') toast('Das Mikrofon ist gesperrt. Erlaube es in den Browser-Einstellungen oder tipp deine Suche ein.', 'info'); else if (e.error !== 'aborted' && e.error !== 'no-speech') toast('Spracheingabe klappt gerade nicht. Tipp deine Suche einfach ein.', 'info'); };
  r.onend = () => { SR.rec = null; b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); };
  try { r.start(); } catch (x) { r.onend(); }
}
function scheduleSearch() { cancelAnimationFrame(SR.raf); SR.raf = requestAnimationFrame(renderSearch); }

/* §47 Liquid-Tropfen: Antippen eines Buttons lässt einen weichen, organischen Tropfen vom Finger aus auslaufen.
   Nur transform/opacity, eigener Clip-Rahmen (Glow-Effekte außerhalb bleiben unberührt), aus bei „Weniger Bewegung“. */
function liquidPress() {
  document.addEventListener('pointerdown', (e) => {
    if (RM() || e.button > 0) return;
    const b = e.target.closest && e.target.closest('.btn, .bbtn, .mrow2, .gt-go, .gt-a');
    if (!b || b.disabled) return;
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
    let w = b.querySelector(':scope > .liq-w');
    if (!w) { w = document.createElement('span'); w.className = 'liq-w'; w.setAttribute('aria-hidden', 'true'); b.appendChild(w); }
    const s = document.createElement('i');
    s.style.cssText = `width:${d}px;height:${d}px;left:${(e.clientX - r.left - d / 2).toFixed(0)}px;top:${(e.clientY - r.top - d / 2).toFixed(0)}px`;
    w.appendChild(s); setTimeout(() => s.remove(), 720);
  }, { passive: true, capture: true });
}
