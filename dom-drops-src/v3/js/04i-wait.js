/* §77b/§78 Challenges-Warteliste: Solange der Laden die Challenges nicht gestartet hat (settings.chWait),
   sieht man alles, kann sich aber nur auf die Warteliste setzen. Keine Personenzahl in der App.
   Echt (angemeldet, ohne ?demo): Supabase-Tabelle sd_wait über geprüfte Funktionen sd_wait_put/leave/mine (nur eigener
   Eintrag), die Theke liest sd_wait_admin (nur Inhaber-Konto). Fehlt die Server-Funktion (noch nicht eingerichtet)
   oder ist niemand angemeldet, bleibt der Eintrag auf diesem Gerät – das steht dann ehrlich im Fenster.
   Vorführmodus (?demo): alles auf diesem Gerät, die Theke zeigt Beispieldaten. */
const WL_ROCKET = `<svg class="wl-rk" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
  <g class="wl-fl"><path class="wl-f1" d="M26 47c0 7 6 13 6 13s6-6 6-13z"/><path class="wl-f2" d="M29 47c0 4 3 8 3 8s3-4 3-8z"/></g>
  <path class="wl-fin" d="M23 34l-8 9 1 6 9-6zM41 34l8 9-1 6-9-6z"/>
  <path class="wl-body" d="M32 4c9 7 13 18 13 30 0 5-1 9-3 13H22c-2-4-3-8-3-13 0-12 4-23 13-30z"/>
  <path class="wl-tip" d="M32 4c4 3 7 7 9 12H23c2-5 5-9 9-12z"/>
  <circle class="wl-win" cx="32" cy="27" r="6"/><circle class="wl-glint" cx="30" cy="25" r="1.8"/>
  <path class="wl-band" d="M21 40h22"/></svg>`;
const chWait = () => S.settings.chWait !== false;
const wlMe = () => (S.wk && S.wk.wl && typeof S.wk.wl === 'object' ? S.wk.wl : null);
function wlFavs() { const m = wlMe(); return m && Array.isArray(m.fav) ? m.fav.filter(dtF) : []; }
/* §102 Ansage (stärkster Satz) und Grund – beides freiwillig, nur für den Laden */
const WL_SAY = 80, WL_WHY = 140;
const WL_SAYS = ['Ich habe nur vor Gott Angst.', 'Aufgeben kenne ich nicht.', 'Sauer? Ich lache dabei.', 'Nicht reden. Machen.'];
const WL_WHYS = ['Ich will gewinnen', 'Einfach für den Spaß', 'Ich will mich beweisen', 'Mit meinen Freunden'];
const wlMsg = () => { const m = wlMe(); return { why: wlTxt(m && m.why, WL_WHY), say: wlTxt(m && m.say, WL_SAY) }; };
/* Kontaktdaten und Links bleiben draußen (Schutz, viele sind jung) – der Server prüft dasselbe noch einmal */
const wlBad = (t) => (/(https?:|www\.|[a-z0-9-]\.(de|com|net|org|io|me|gg|app)(?![a-zäöüß0-9_])|\S@\S)/i.test(t) || /(\d[\s./()+-]*){7,}/.test(t) ? 'Bitte keine Telefonnummern, E-Mail-Adressen oder Links.' : '');
const wlNick = () => (S.kk && S.kk.nick) || (meName && meName()) || 'Du';
/* Ansage-Karte: großer Spruch, darunter Bild und Name */
const wlSayCard = (say, cls = '') => `<figure class="wk-an ${cls}"><blockquote><span class="wk-an-t${say ? '' : ' ph'}">${esc(say || 'Dein Spruch steht hier.')}</span></blockquote><figcaption>${avHTML('wk-an-av')}<span><b>${esc(wlNick())}</b><small>Challenges · Warteliste</small></span></figcaption></figure>`;
/* Server-Zustand: srv = null (unbekannt) | 'ok' | 'missing' (Funktion noch nicht eingerichtet) */
const WL = { srv: null, at: 0, busy: null, dr: null, adm: null, admAt: 0, admBusy: null };
const wlLive = () => dtLive() && WL.srv !== 'missing';
const wlMissing = (e) => e && (e.status === 404 || /could not find the function|PGRST202|schema cache/i.test(e.message || ''));
/* eigenen Eintrag vom Server holen (höchstens alle 60 s) */
function wlSync(force) {
  if (!wlLive()) return Promise.resolve(false);
  if (WL.busy) return WL.busy;
  if (!force && Date.now() - WL.at < 60000) return Promise.resolve(false);
  WL.busy = SB.rpc('sd_wait_mine').then((r) => {
    WL.srv = 'ok'; const was = JSON.stringify(wlMe());
    S.wk.wl = r && r.in ? { t: Date.parse(r.at) || Date.now(), fav: (r.fav || []).filter(dtF), why: wlTxt(r.why, WL_WHY), say: wlTxt(r.say, WL_SAY), srv: 1 } : null;
    if (JSON.stringify(wlMe()) !== was) { save(); if ($('#chBody .chx-wl')) renderChallenges(); }
    return true;
  }, (e) => { if (wlMissing(e)) WL.srv = 'missing'; return false; })
    .then((x) => { WL.at = Date.now(); WL.busy = null; return x; });
  return WL.busy;
}
/* Eintragen/Ändern: echt über sd_wait_put, sonst auf dem Gerät. Gibt Fehlertext oder '' zurück. */
async function wlPut(fav, msg = wlMsg()) {
  const why = wlTxt(msg.why, WL_WHY), say = wlTxt(msg.say, WL_SAY), bad = wlBad(why) || wlBad(say); if (bad) return bad;
  if (wlLive()) {
    try { const r = await SB.rpc('sd_wait_put', { p_fav: fav, p_why: why, p_say: say }); if (!r || !r.ok) return (r && r.reason) || 'Das hat nicht geklappt.'; WL.srv = 'ok'; S.wk.wl = { t: Date.parse(r.at) || Date.now(), fav: (r.fav || []).filter(dtF), why: wlTxt(r.why, WL_WHY), say: wlTxt(r.say, WL_SAY), srv: 1 }; save(); return ''; }
    catch (e) { if (!wlMissing(e)) return e.message; WL.srv = 'missing'; }
  }
  const m = wlMe(); S.wk.wl = { t: m ? m.t : Date.now(), fav, why, say }; save(); return '';
}
async function wlDel() {
  if (wlLive() && wlMe() && wlMe().srv) {
    try { const r = await SB.rpc('sd_wait_leave'); if (!r || !r.ok) return (r && r.reason) || 'Das hat nicht geklappt.'; }
    catch (e) { if (!wlMissing(e)) return e.message; WL.srv = 'missing'; }
  }
  S.wk.wl = null; save(); return '';
}
/* Wo liegt der Eintrag? – ehrlich anzeigen */
function wlWhere() {
  if (DEMO_MODE) return 'Demo: Gespeichert auf diesem Gerät. Nichts wird an den Laden geschickt.';
  if (wlLive()) return 'Der Laden sieht deinen Club-Namen, deine Kartennummer, deine Favoriten und deine Nachricht. Andere Kund:innen sehen sie nicht. Austragen geht jederzeit.';
  if (REAL && !SB.on) return 'Gespeichert auf diesem Gerät. Melde dich im Club an, damit der Laden dich auf der Liste sieht.';
  return 'Gespeichert auf diesem Gerät – die Server-Warteliste ist noch nicht eingerichtet.';
}
function wlHeroHTML(maxW) {
  setTimeout(() => wlSync(false), 0);
  const m = wlMe(), fav = wlFavs(), say = wlMsg().say;
  const facts = `<ul class="chx-facts"><li><span aria-hidden="true">${VI('cal')}</span><b>Freitag</b><small>17–19 Uhr</small></li><li><span aria-hidden="true">${VI('rab')}</span><b>Gratis</b><small>im Probemonat</small></li><li><span aria-hidden="true">${VI('cup')}</span><b>bis ${dtE(maxW)}</b><small>Gutschein</small></li></ul>`;
  const act = m
    ? `${say ? wlSayCard(say, 'hero') : `<button type="button" class="wk-an-add" data-wl-edit="say"><i aria-hidden="true">${ICON.edit || ICON.sparkle}</i><span><b>Mach deine Ansage</b><small>Dein stärkster Satz – warum du es schaffst</small></span>${ICON.chevR}</button>`}<div class="chx-in"><span class="chx-ok" aria-hidden="true">${ICON.check}</span><span><b>Du bist auf der Warteliste</b><small>${fav.length ? 'Favoriten: ' + fav.map((id) => dtF(id).e).join(' ') + ' · ' : ''}Wir sagen dir Bescheid, sobald es losgeht.</small></span></div>
      <div class="chx-wla">${S.settings.ref ? `<button type="button" class="btn btn-y" data-rf-share>${ICON.users}Freunde holen = schneller Start</button>` : ''}<button type="button" class="btn btn-g" data-wl-edit>${ICON.edit || ICON.sparkle}Ansage &amp; Favoriten ändern</button></div>`
    : `<button type="button" class="btn chx-join" data-wl-join><span class="chx-jr">${WL_ROCKET}</span><b>Auf die Warteliste</b><svg class="chx-ja" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h13M13 6l6 6-6 6"/></svg></button>`;
  return `<section class="wk-dt chx-hero chx-wl${m ? ' in' : ''}" aria-labelledby="wkDtH">
    <div class="chx-wlh"><span class="chx-pill"><i aria-hidden="true"></i>Startet bald</span><h3 id="wkDtH">${m ? 'Du bist dabei!' : 'Sei beim Start dabei'}</h3><p>Sobald genug dabei sind, geht’s los.</p></div>
    ${act}${facts}</section>`;
}
function wlPickHTML(sel, msg = { why: '', say: '' }) {
  const chips = (k, L) => `<div class="wk-an-c" role="group" aria-label="Vorschläge">${L.map((t) => `<button type="button" data-wls="${k}">${esc(t)}</button>`).join('')}</div>`;
  const cnt = (k, v, n) => `<span class="wk-an-n" id="wlN-${k}" aria-hidden="true">${Array.from(v).length}/${n}</span>`;
  return `<div class="wk-sheet chx-wlpick" data-sel="${sel.join(',')}">
    ${wlSayCard(msg.say, 'pv')}
    <div class="wk-an-f"><label for="wlSay">Deine Ansage: Warum schaffst du das?</label>${cnt('say', msg.say, WL_SAY)}
      <input class="inp" id="wlSay" maxlength="${WL_SAY}" value="${esc(msg.say)}" placeholder="Dein stärkster Satz" autocomplete="off" enterkeyhint="done" aria-describedby="wlE-say wlNote"><p class="wk-an-e" id="wlE-say" role="alert"></p>${chips('say', WL_SAYS)}</div>
    <div class="wk-an-f"><label for="wlWhy">Warum willst du dabei sein?</label>${cnt('why', msg.why, WL_WHY)}
      <textarea class="inp" id="wlWhy" rows="2" maxlength="${WL_WHY}" placeholder="Schreib es in deinen Worten" aria-describedby="wlE-why wlNote">${esc(msg.why)}</textarea><p class="wk-an-e" id="wlE-why" role="alert"></p>${chips('why', WL_WHYS)}</div>
    <h3 class="wk-an-h">Worauf hast du am meisten Bock?</h3>
    <ul class="chx-wlg">${WK_DT.map((F) => { const on = sel.includes(F.id); return `<li><button type="button" data-wlp="${F.id}" aria-pressed="${on}" class="${on ? 'on' : ''}" style="--c:${F.c}"><span aria-hidden="true">${VI(F.id)}</span><b>${esc(F.n)}</b><i aria-hidden="true">${ICON.check}</i></button></li>`; }).join('')}</ul>
    <p class="kk-note" id="wlNote">Alles freiwillig. ${wlWhere()}</p></div>`;
}
/* Tippen: Karte, Zähler und Prüfung laufen mit; bei Kontaktdaten bleibt „Speichern“ gesperrt und sagt warum */
function wlTyped() {
  const a = $('#wlSay'), b = $('#wlWhy'); if (!a || !b) return;
  const say = wlTxt(a.value, WL_SAY), t = $('#cfmBody .wk-an-t'), er = { say: wlBad(say), why: wlBad(wlTxt(b.value, WL_WHY)) }, y = $('#cfmFoot [data-cf="y"]');
  if (t) { t.textContent = say || 'Dein Spruch steht hier.'; t.classList.toggle('ph', !say); }
  $('#wlN-say').textContent = Array.from(a.value).length + '/' + WL_SAY; $('#wlN-why').textContent = Array.from(b.value).length + '/' + WL_WHY;
  for (const k in er) { const E = $('#wlE-' + k), f = k === 'say' ? a : b; if (E.textContent !== er[k]) E.textContent = er[k]; if (er[k]) f.setAttribute('aria-invalid', 'true'); else f.removeAttribute('aria-invalid'); }
  if (y) y.disabled = !!(er.say || er.why);
}
document.addEventListener('input', (e) => { if (e.target.id === 'wlSay' || e.target.id === 'wlWhy') wlTyped(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'wlSay') { e.preventDefault(); e.target.blur(); } });
function wlPickClick(e) {
  const q = e.target.closest('[data-wls]');
  if (q) { const f = q.dataset.wls === 'say' ? $('#wlSay') : $('#wlWhy'); if (f) { f.value = q.textContent; wlTyped(); const p = $('#cfmBody .wk-an'); if (p && q.dataset.wls === 'say' && !RM()) { p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop'); } buzz(10); } return true; }
  const b = e.target.closest('[data-wlp]'), w = b && b.closest('.chx-wlpick'); if (!w) return false;
  const sel = w.dataset.sel ? w.dataset.sel.split(',') : [], id = b.dataset.wlp, k = sel.indexOf(id);
  if (k > -1) sel.splice(k, 1); else sel.push(id);
  w.dataset.sel = sel.join(','); b.classList.toggle('on', k < 0); b.setAttribute('aria-pressed', String(k < 0));
  if (k < 0 && !RM()) { b.classList.remove('juice'); void b.offsetWidth; b.classList.add('juice'); } buzz(10);
  return true;
}
async function wlJoin(pre, foc) {
  await wlSync(false);
  const m = wlMe(), D = WL.dr, init = D ? D.fav.slice() : m ? wlFavs() : [], msg0 = D ? D.msg : wlMsg();
  if (pre && !init.includes(pre)) init.push(pre);
  const acts = [{ k: 'y', label: m ? 'Speichern' : 'Auf die Warteliste', cls: 'btn-p' }];
  if (m) acts.push({ k: 'x', label: 'Von der Liste runter', cls: 'btn-g' });
  acts.push({ k: 'n', label: 'Abbrechen', cls: 'btn-g' });
  const P = confirmDlg({ title: m ? 'Deine Ansage' : 'Auf die Warteliste', html: wlPickHTML(init, msg0), actions: acts });
  if (foc === 'say') { const f = $('#wlSay'); if (f) f.focus(); }
  const k = await P;
  if (k === 'x') { WL.dr = null; const er = await wlDel(); if (er) { toast(er, 'info'); return; } renderChallenges(); toast('Du bist nicht mehr auf der Warteliste.', 'info'); return; }
  const w = $('#cfmBody .chx-wlpick'), fav = (w && w.dataset.sel ? w.dataset.sel.split(',') : w ? [] : init).filter(dtF);
  const msg = w && $('#wlSay') ? { say: wlTxt($('#wlSay').value, WL_SAY), why: wlTxt($('#wlWhy').value, WL_WHY) } : msg0;
  if (k !== 'y') { WL.dr = null; return; }
  WL.dr = { fav, msg }; /* bei einem Fehler ist beim nächsten Öffnen noch alles da */
  const er = await wlPut(fav, msg); if (er) { toast(er, 'info'); return; }
  WL.dr = null;
  wlDone(!m);
  if (m) toast('Gespeichert.', 'check'); else wlCelebrate();
}
/* nach dem Speichern: alles, was den Eintrag zeigt, zieht mit („Ich“, Challenges, Onboarding) */
function wlDone(neu) {
  if (neu) inboxAdd('Du bist auf der Challenges-Warteliste. Wir sagen dir Bescheid, sobald es losgeht.', 'flame', { kick: 'Warteliste' });
  if (S.ui.page === 4) renderMe();
  renderChallenges(); const t = $('#dlgTour .tv-wl'); if (t) t.outerHTML = tvWlHTML();
}
/* §102 Onboarding-Schritt „Freitags“: Karte antippen blättert durch die Ansagen, ein Knopf setzt damit auf die Warteliste */
let tvWlI = 0;
function tvWlHTML() {
  const m = wlMe(), say = m ? wlMsg().say : WL_SAYS[tvWlI % WL_SAYS.length];
  return `<div class="tv-wl">${m ? (say ? wlSayCard(say, 'tv') : '') : `<button type="button" class="tv-say" data-tv-say aria-label="Ansage: ${esc(say)} Antippen für den nächsten Spruch">${wlSayCard(say, 'tv')}<em aria-hidden="true">Tippen: nächster Spruch</em></button>`}
    ${m ? `<p class="tv-wlok"><i aria-hidden="true">${ICON.check}</i><span><b>Du stehst auf der Warteliste</b><small>Ändern geht jederzeit unter „Challenges“.</small></span></p>`
    : `<button type="button" class="btn btn-y tv-wlb" data-tv-wl>Damit auf die Warteliste</button><button type="button" class="tv-wlo" data-tv-own>Eigenen Spruch schreiben</button><small class="tv-wln">${wlLive() ? 'Nur der Laden sieht deinen Namen, deine Kartennummer und den Spruch.' : 'Demo: bleibt auf diesem Gerät.'}</small>`}</div>`;
}
function tvWlSay() {
  tvWlI++; const t = $('#dlgTour .tv-wl'); if (!t) return; t.outerHTML = tvWlHTML(); const b = $('#dlgTour [data-tv-say]'); if (!b) return;
  if (!RM()) $('.wk-an', b).classList.add('pop'); buzz(8); b.focus({ preventScroll: true }); announce(WL_SAYS[tvWlI % WL_SAYS.length]);
}
async function tvWlGo(btn) {
  if (btn.disabled) return; btn.disabled = true; await wlSync(false);
  if (wlMe()) { wlDone(false); return; } /* stand schon auf der Liste (anderes Gerät) – nichts überschreiben */
  const er = await wlPut([], { why: '', say: WL_SAYS[tvWlI % WL_SAYS.length] }); btn.disabled = false; if (er) { toast(er, 'info'); return; }
  wlDone(true); const o = $('#dlgTour .tv-wl'); buzz([10, 40, 20]); if (o && !RM()) sparks(o, 14); announce('Du stehst auf der Warteliste.');
}
async function wlCelebrate() {
  const m = wlMe(); if (!m) return;
  const hero = $('#chBody .chx-join, #chBody .chx-in');
  if (hero && !RM()) sparks(hero, 14); buzz([10, 40, 20]);
  if (!RM()) setTimeout(() => { const l = $('#cfmBody .chx-launch'); if (l) sparks(l, 16); }, 900);
  const acts = S.settings.ref ? [{ k: 'f', label: 'Freunde holen', cls: 'btn-p' }, { k: 'n', label: 'Super!', cls: 'btn-g' }] : [{ k: 'n', label: 'Super!', cls: 'btn-p' }];
  const k = await confirmDlg({ title: 'Du bist dabei!', html: `<div class="wk-sheet chx-cel"><div class="chx-launch" aria-hidden="true">${'<i></i>'.repeat(8)}<em></em><em></em><b></b><b></b><b></b><span class="chx-rk">${WL_ROCKET}</span></div>
    <p class="chx-cl">Wir sagen dir Bescheid, sobald es losgeht.</p>${m.say ? wlSayCard(m.say, 'cel') : ''}
    ${S.settings.ref ? `<p class="chx-tip">${ICON.users}<span><b>Schneller starten?</b> Hol Freunde dazu – mit deinem Code bekommt ihr beide ${eTag(PROMO_VAL)}.</span></p>` : ''}</div>`, actions: acts });
  if (k === 'f') refShare();
}
function wlClick(e) {
  if (wlPickClick(e)) return true;
  const c = (s) => e.target.closest(s); let b;
  if ((b = c('[data-wl-join]'))) { if (RM() || b.classList.contains('go')) { wlJoin(); return true; } b.classList.add('go'); buzz(12); setTimeout(() => { b.classList.remove('go'); wlJoin(); }, 420); return true; }
  if ((b = c('[data-wl-edit]'))) { wlJoin('', b.dataset.wlEdit); return true; }
  if (!chWait()) return false;
  if ((b = c('#chBody [data-dtb], #chBody [data-chopen]'))) { wlJoin(b.dataset.dtb || ''); return true; }
  if ((b = c('[data-dti]'))) {
    const F = dtF(b.dataset.dti); if (!F) return true; const m = wlMe(), isFav = m && wlFavs().includes(F.id);
    confirmDlg({ title: F.e + ' ' + F.n, html: `<p class="chx-soon">${WL_ROCKET}<span><b>Startet bald</b> · trag dich auf die Warteliste ein</span></p>` + dtSheet(F), actions: [{ k: 'y', label: m ? (isFav ? 'Ist schon Favorit ✓' : 'Als Favorit merken') : 'Auf die Warteliste', cls: 'btn-p' }, { k: 'n', label: 'Schließen', cls: 'btn-g' }] })
      .then(async (k) => { if (k !== 'y') return; if (!m) { wlJoin(F.id); return; } if (isFav) return; const er = await wlPut(wlFavs().concat(F.id)); if (er) { toast(er, 'info'); return; } renderChallenges(); toast(F.e + ' als Favorit gemerkt.', 'check'); });
    return true;
  }
  return false;
}
/* --- Händlerbereich: Seite „Warteliste“ (§80) --- echt: sd_wait_admin (nur Inhaber-Konto) · Vorführung: Beispieldaten + eigener Eintrag */
function wlAdmLoad(force) {
  if (!dtLive()) return Promise.resolve(false);
  if (WL.admBusy) return WL.admBusy;
  if (!force && Date.now() - WL.admAt < 15000) return Promise.resolve(false);
  WL.admBusy = SB.rpc('sd_wait_admin').then((r) => { WL.adm = r || { total: 0, rows: [], favs: {} }; },
    (e) => { WL.adm = { err: /forbidden/i.test(e.message) || e.status === 400 ? 'forbidden' : wlMissing(e) ? 'missing' : e.message }; })
    .then(() => { WL.admAt = Date.now(); WL.admBusy = null; if (typeof Biz !== 'undefined' && Biz.isOpen() && (Biz.V.page === 'wait' || $('#tkWl'))) Biz.render(); return true; });
  return WL.admBusy;
}
const WLD_SAY = ['Ich habe nur vor Gott Angst.', 'Mein zweiter Name ist Sauer.', 'Aufgeben kenne ich nicht.', 'Letzter Platz? Nie gehört.', 'Ich übe seit der Grundschule.', 'Nicht reden. Machen.', 'Ich gewinne auch mit verbundenen Augen.'];
const WLD_WHY = ['Ich will es meinem Bruder zeigen.', 'Einfach für den Spaß mit meinen Freunden.', 'Ich will den Gutschein gewinnen.', 'Ich will mich beweisen.', 'Weil ich saure Sachen liebe.'];
function wlDemoData() {
  const rows = Array.from({ length: 15 }, (_, k) => { const h = kkH('wl:' + k) >>> 0; return { name: WK_WARRIORS[h % WK_WARRIORS.length], card: String(1000 + (h % 9000)), fav: WK_DT.filter((F, i) => (h >>> (i + 3)) & 1).map((F) => F.id), say: k % 3 === 2 ? '' : WLD_SAY[k % WLD_SAY.length], why: k % 4 === 3 ? '' : WLD_WHY[k % WLD_WHY.length], at: Date.now() - (k * 29 + (h % 9) + 2) * 36e5, ex: true }; });
  const m = wlMe(); if (m) rows.unshift({ name: (S.kk && S.kk.nick) || 'Du (dieses Gerät)', card: '—', fav: wlFavs(), say: wlMsg().say, why: wlMsg().why, at: m.t, me: true });
  const favs = {}; rows.forEach((r) => r.fav.forEach((f) => { favs[f] = (favs[f] || 0) + 1; }));
  return { total: rows.length, week: rows.filter((r) => Date.now() - r.at < 7 * 864e5).length, favs, rows };
}
/* Daten für Seite, Theke und Zähler: null = lädt, { err } = Fehler */
function wlAdmData() { if (!dtLive()) return wlDemoData(); if (!WL.adm) { wlAdmLoad(false); return null; } return WL.adm; }
const wlTs = (t) => (typeof t === 'number' ? t : Date.parse(t) || 0);
/* neue Einträge seit dem letzten Blick auf die Seite (für Menü-Zahl und „Jetzt erledigen“) */
function wlNewN() { if (!S.wk) return 0; const d = wlAdmData(); if (!d || d.err) return 0; const seen = S.ui.wlSeen || Date.now() - 2 * 864e5; return (d.rows || []).filter((r) => !r.me && wlTs(r.at) > seen).length; }
function wlRel(t) {
  const m = Math.max(0, Math.round((Date.now() - wlTs(t)) / 6e4));
  if (m < 60) return m < 2 ? 'gerade eben' : 'vor ' + m + ' Min.';
  if (m < 1440) return 'vor ' + Math.round(m / 60) + ' Std.';
  const d = Math.round(m / 1440); return d === 1 ? 'gestern' : 'vor ' + d + ' Tagen';
}
const WL_AVC = ['var(--cherry)', 'var(--ink-2)', 'var(--cherry-d)', '#15935A', '#8A5A00'];
function wlErrHTML(err) {
  if (err === 'forbidden') return `<p class="tk-note">${ICON.lock}Wer auf der Liste steht, sieht nur das Inhaber-Konto (Freischaltung wie bei den Drehtagen).</p>`;
  if (err === 'missing') return `<p class="tk-note">${ICON.alert}Die Server-Warteliste ist noch nicht eingerichtet. Bis dahin speichern Kund:innen ihren Eintrag nur auf dem eigenen Handy, und hier erscheint niemand.</p>`;
  return `<p class="tk-note">${ICON.alert}${esc(err)}</p><button class="bbtn" type="button" data-wlkre>${ICON.refresh}Nochmal laden</button>`;
}
function wlFilter(d, V) { const q = norm(V.wq || ''), f = V.wf || ''; return (d.rows || []).filter((r) => (!f || (r.fav || []).includes(f)) && (!V.wm || r.say || r.why) && (!q || norm((r.name || '') + ' ' + (r.card || '') + ' ' + (r.say || '') + ' ' + (r.why || '')).includes(q))); }
function wlPageHTML(V) {
  const live = dtLive(), d = wlAdmData();
  const head = `<div class="bz-h"><div><h2>Warteliste</h2><p>Alle, die bei den Freitags-Challenges dabei sein wollen – mit Ansage und Grund. Neue zuerst.</p></div>${live ? `<button class="bbtn" type="button" data-wlkre>${ICON.refresh}Aktualisieren</button>` : ''}</div>`;
  if (!d) return head + '<div class="bcard wlp-load" aria-busy="true"><span></span><span></span><span></span><p class="sr">Lädt …</p></div>';
  if (d.err) return head + `<section class="bcard tk-wlp">${wlErrHTML(d.err)}</section>`;
  if (!F_WL(V.wf)) V.wf = '';
  const rows = (d.rows || []).slice().sort((a, b) => wlTs(b.at) - wlTs(a.at)), tot = d.total | 0, favs = d.favs || {};
  const top = WK_DT.slice().sort((a, b) => (favs[b.id] | 0) - (favs[a.id] | 0))[0], topN = top ? favs[top.id] | 0 : 0;
  /* 14 Tage Anmeldungen */
  const DF = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }), key = (t) => DF.format(new Date(t)), days = Array.from({ length: 14 }, (_, i) => key(Date.now() - (13 - i) * 864e5));
  const cnt = {}; rows.forEach((r) => { const k = key(wlTs(r.at)); cnt[k] = (cnt[k] || 0) + 1; }); const per = days.map((k) => cnt[k] || 0), pmx = Math.max(1, ...per), n14 = per.reduce((a, v) => a + v, 0);
  const wd = (k) => new Date(k + 'T12:00:00Z').toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', timeZone: 'UTC' });
  const chart = `<div class="wlp-ch" role="img" aria-label="Anmeldungen der letzten 14 Tage: ${n14}, am meisten an einem Tag: ${pmx}">${per.map((v, i) => `<i class="${v ? '' : 'z'}${i === 13 ? ' t' : ''}" style="--h:${Math.round(v / pmx * 100)}%;--i:${i}" title="${wd(days[i])}: ${v}"><b>${v || ''}</b></i>`).join('')}</div><div class="wlp-ax"><span>${wd(days[0])}</span><span>heute</span></div>`;
  const mx = Math.max(1, ...WK_DT.map((F) => favs[F.id] | 0));
  const fbtn = WK_DT.map((F) => { const n = favs[F.id] | 0; return `<button type="button" class="wlp-fb" data-wlf="${F.id}" aria-pressed="${V.wf === F.id}" style="--c:${F.c};--f:${(n / mx).toFixed(3)}"><span>${VI(F.id)} ${esc(F.n)}</span><b>${n}</b><i aria-hidden="true"></i></button>`; }).join('');
  const list = wlFilter({ rows }, V), shown = list.slice(0, V.wn || 40);
  const ini = (n) => esc((String(n || '').match(/\p{L}[\p{L}\d]*/gu) || ['?']).map((w) => w[0]).join('').slice(0, 2).toUpperCase());
  const li = (r, k) => { const isNew = Date.now() - wlTs(r.at) < 2 * 864e5, h = kkH('av:' + (r.name || '') + r.card) >>> 0;
    return `<li class="wlp-r${isNew ? ' new' : ''}" style="--i:${Math.min(k, 12)}"><span class="wlp-av" style="--c:${WL_AVC[h % WL_AVC.length]}" aria-hidden="true">${ini(r.name)}</span><span class="wlp-n"><b>${esc(r.name || 'Mitglied')}${r.me ? ' <em>Du</em>' : ''}${isNew ? ' <em class="nw">Neu</em>' : ''}</b><small>${r.card && r.card !== '—' ? 'Karte ' + esc(r.card) + ' · ' : ''}${wlRel(r.at)}</small></span><span class="wlp-fv">${(r.fav || []).filter(dtF).map((f) => `<i title="${esc(dtF(f).n)}"><span aria-hidden="true">${VI(f)}</span><span class="sr">${esc(dtF(f).n)}</span></i>`).join('') || '<small>keine Favoriten</small>'}</span>${r.say || r.why ? `<div class="wlp-m">${r.say ? `<b>„${esc(r.say)}“</b>` : ''}${r.why ? `<small><i>Warum:</i> ${esc(r.why)}</small>` : ''}</div>` : ''}</li>`; };
  const go = chWait()
    ? `<section class="bcard wlp-go"><span class="wlp-gi" aria-hidden="true">${ICON.flash}</span><div><b>Bereit für den Start?</b><small>Schaltest du frei, können sich alle für Freitage anmelden. Sag der Liste vorher Bescheid, z. B. im Laden oder per Aushang.${live ? ' Der Schalter gilt in dieser Version nur auf diesem Gerät.' : ''}</small></div><button class="bbtn pri" type="button" data-wl-launch>${ICON.flash}Challenges starten</button></section>`
    : `<section class="bcard wlp-go on"><span class="wlp-gi" aria-hidden="true">${ICON.check}</span><div><b>Challenges laufen</b><small>Die Warteliste ist zu, alle können sich für Freitage anmelden.</small></div><button class="bbtn" type="button" data-wl-pause>Zurück zur Warteliste</button></section>`;
  return `${head}
    ${live ? '' : `<p class="demo-tag wlp-demo">${ICON.info}Demo · Beispieldaten${wlMe() ? ', dein eigener Eintrag steht oben' : ''}</p>`}
    <div class="wlp-k">
      <div class="bkpi wlp-kh"><small>Auf der Liste</small><b>${tot}</b><span>${d.week | 0} neu in 7 Tagen</span></div>
      <div class="bkpi"><small>Beliebteste Challenge</small><b class="wlp-top">${top && topN ? VI(top.id) + ' ' + esc(top.n) : '–'}</b><span>${topN ? topN + '× als Favorit' : 'noch keine Favoriten'}</span></div>
    </div>
    <section class="bcard"><h3>Anmeldungen <small>letzte 14 Tage · ${n14}</small></h3>${chart}</section>
    <section class="bcard"><h3>Lieblings-Challenges <small>antippen zum Filtern</small></h3><div class="wlp-fs">${fbtn}</div></section>
    <section class="bcard wlp-ls" aria-labelledby="wlpL"><h3 id="wlpL">Alle Einträge <small>${list.length === rows.length ? tot : list.length + ' von ' + tot}</small></h3>
      <div class="wlp-tb"><label class="sr" for="bzWq">Warteliste durchsuchen</label><input class="b-inp" id="bzWq" type="search" placeholder="Name, Karte oder Text" value="${esc(V.wq || '')}" autocomplete="off">
        <button class="bbtn wlp-mf" type="button" data-wl-msg aria-pressed="${!!V.wm}">${ICON.chat || ICON.sparkle}Mit Nachricht <b>${rows.filter((r) => r.say || r.why).length}</b></button><button class="bbtn" type="button" data-wl-copy>${ICON.swap}Namen kopieren</button><button class="bbtn" type="button" data-wl-csv>${ICON.list}Als CSV</button></div>
      ${V.wf ? `<p class="wlp-fil">Filter: ${VI(V.wf)} ${esc(dtF(V.wf).n)} <button type="button" class="lnk" data-wlf="">Filter aufheben</button></p>` : ''}
      ${shown.length ? `<ol class="wlp-l">${shown.map(li).join('')}</ol>${list.length > shown.length ? `<button class="bbtn wlp-more" type="button" data-wl-more>Weitere ${Math.min(40, list.length - shown.length)} anzeigen</button>` : ''}` : `<p class="nx-empty">${rows.length ? 'Niemand passt zu Suche oder Filter.' : 'Noch niemand auf der Liste. Tipp: QR-Code an der Theke zeigen.'}</p>`}
    </section>
    ${go}`;
}
const F_WL = (id) => !id || !!dtF(id);
/* Klicks auf der Seite; true = erledigt */
async function wlAdmClick(e, V) {
  const c = (s) => e.target.closest && e.target.closest(s); let b;
  if ((b = c('[data-wlf]'))) { V.wf = V.wf === b.dataset.wlf ? '' : b.dataset.wlf; V.wn = 40; Biz.render(); return true; }
  if (c('[data-wl-msg]')) { V.wm = !V.wm; V.wn = 40; Biz.render(); return true; }
  if (c('[data-wl-more]')) { V.wn = (V.wn || 40) + 40; Biz.render(); return true; }
  if (c('[data-wlkre]')) { WL.adm = null; WL.admAt = 0; Biz.render(); return true; }
  const d = wlAdmData(); const rows = d && !d.err ? wlFilter(d, V) : [];
  if (c('[data-wl-copy]')) {
    const t = rows.map((r) => r.name || 'Mitglied').join(', '); if (!t) { Biz.toast('Keine Namen in dieser Ansicht.', 'info'); return true; }
    try { await navigator.clipboard.writeText(t); Biz.toast(rows.length + ' Namen kopiert', 'check'); } catch (x) { Biz.toast('Kopieren nicht möglich.', 'alert'); }
    return true;
  }
  if (c('[data-wl-csv]')) {
    /* Zellen, die mit = + - @ beginnen, bekommen ein ' davor – sonst liest Excel fremden Text als Formel */
    const q = (v) => '"' + String(v == null ? '' : v).replace(/^(?=[=+\-@\t\r])/, "'").replace(/"/g, '""') + '"';
    const lines = [['Name', 'Karte', 'Favoriten', 'Ansage', 'Warum', 'Eingetragen am'].map(q).join(';')].concat(rows.map((r) => [r.name, r.card, (r.fav || []).filter(dtF).map((f) => dtF(f).n).join(', '), r.say, r.why, new Date(wlTs(r.at)).toLocaleString('de-DE', { timeZone: 'Europe/Berlin' })].map(q).join(';')));
    if (!dtLive()) lines.unshift(q('Beispieldaten (Demo)'));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    a.download = 'warteliste' + (dtLive() ? '' : '-demo') + '-' + todayISO() + '.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    Biz.toast('CSV mit ' + rows.length + ' Einträgen erstellt', 'check'); return true;
  }
  if (c('[data-wl-launch]')) {
    const k = await confirmDlg({ title: 'Challenges starten?', html: `<p>Die Warteliste schließt, und alle können sich ab sofort für Freitage anmelden.</p><p>Tipp: Sag den ${d && !d.err ? (d.total | 0) + ' Leuten' : 'Leuten'} auf der Liste vorher Bescheid.</p>${dtLive() ? '<p><small>Gilt in dieser Version nur auf diesem Gerät.</small></p>' : ''}`, actions: [{ k: 'y', label: 'Jetzt starten', cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] });
    if (k !== 'y') return true;
    S.settings.chWait = false; addLog('Challenges gestartet (Warteliste geschlossen)'); commit('settings'); Biz.render(); Biz.toast('Challenges sind frei. Viel Erfolg am Freitag!', 'check'); return true;
  }
  if (c('[data-wl-pause]')) { S.settings.chWait = true; addLog('Challenges zurück auf Warteliste'); commit('settings'); Biz.render(); Biz.toast('Challenges zeigen wieder die Warteliste.', 'info'); return true; }
  return false;
}
/* Theke: kurze Karte, führt zur Seite */
function wlThekeHTML() {
  if (!S.wk) return ''; const d = wlAdmData(), nn = wlNewN();
  const sub = !d ? 'lädt …' : d.err ? (d.err === 'missing' ? 'Server-Warteliste noch nicht eingerichtet' : d.err === 'forbidden' ? 'nur für das Inhaber-Konto' : 'konnte nicht geladen werden') : (d.total | 0) + ' auf der Liste · ' + (d.week | 0) + ' neu in 7 Tagen';
  return `<button type="button" class="bcard tk-wlt" id="tkWl" data-bp="wait"><span class="wlp-gi" aria-hidden="true">${ICON.flash}</span><span><b>Challenges-Warteliste${nn ? ` <em>${nn} neu</em>` : ''}</b><small>${sub}${chWait() ? '' : ' · Challenges laufen schon'}</small></span>${ICON.arrow}</button>`;
}
