/* §77b/§78 Challenges-Warteliste: Solange der Laden die Challenges nicht gestartet hat (settings.chWait),
   sieht man alles, kann sich aber nur auf die Warteliste setzen. Keine Personenzahl in der App.
   Echt (angemeldet, ohne ?demo): Supabase-Tabelle sd_wait über geprüfte Funktionen sd_wait_join/leave/mine (nur eigener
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
/* Server-Zustand: srv = null (unbekannt) | 'ok' | 'missing' (Funktion noch nicht eingerichtet) */
const WL = { srv: null, at: 0, busy: null, adm: null, admAt: 0, admBusy: null };
const wlLive = () => dtLive() && WL.srv !== 'missing';
const wlMissing = (e) => e && (e.status === 404 || /could not find the function|PGRST202|schema cache/i.test(e.message || ''));
/* eigenen Eintrag vom Server holen (höchstens alle 60 s) */
function wlSync(force) {
  if (!wlLive()) return Promise.resolve(false);
  if (WL.busy) return WL.busy;
  if (!force && Date.now() - WL.at < 60000) return Promise.resolve(false);
  WL.busy = SB.rpc('sd_wait_mine').then((r) => {
    WL.srv = 'ok'; const was = JSON.stringify(wlMe());
    S.wk.wl = r && r.in ? { t: Date.parse(r.at) || Date.now(), fav: (r.fav || []).filter(dtF), srv: 1 } : null;
    if (JSON.stringify(wlMe()) !== was) { save(); if ($('#chBody .chx-wl')) renderChallenges(); }
    return true;
  }, (e) => { if (wlMissing(e)) WL.srv = 'missing'; return false; })
    .then((x) => { WL.at = Date.now(); WL.busy = null; return x; });
  return WL.busy;
}
/* Eintragen/Ändern: echt über sd_wait_join, sonst auf dem Gerät. Gibt Fehlertext oder '' zurück. */
async function wlPut(fav) {
  if (wlLive()) {
    try { const r = await SB.rpc('sd_wait_join', { p_fav: fav }); if (!r || !r.ok) return (r && r.reason) || 'Das hat nicht geklappt.'; WL.srv = 'ok'; S.wk.wl = { t: Date.parse(r.at) || Date.now(), fav: (r.fav || []).filter(dtF), srv: 1 }; save(); return ''; }
    catch (e) { if (!wlMissing(e)) return e.message; WL.srv = 'missing'; }
  }
  const m = wlMe(); S.wk.wl = { t: m ? m.t : Date.now(), fav }; save(); return '';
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
  if (DEMO_MODE) return 'Demo: Gespeichert auf diesem Gerät, der Laden sieht Beispieldaten.';
  if (wlLive()) return 'Der Laden sieht deinen Club-Namen, deine Kartennummer und deine Favoriten. Austragen geht jederzeit.';
  if (REAL && !SB.on) return 'Gespeichert auf diesem Gerät. Melde dich im Club an, damit der Laden dich auf der Liste sieht.';
  return 'Gespeichert auf diesem Gerät – die Server-Warteliste ist noch nicht eingerichtet.';
}
function wlHeroHTML(maxW) {
  setTimeout(() => wlSync(false), 0);
  const m = wlMe(), fav = wlFavs();
  const facts = `<ul class="chx-facts"><li><span aria-hidden="true">📅</span><b>Freitag</b><small>17–19 Uhr</small></li><li><span aria-hidden="true">🎟️</span><b>Gratis</b><small>im Probemonat</small></li><li><span aria-hidden="true">🏆</span><b>bis ${dtE(maxW)}</b><small>Gutschein</small></li></ul>`;
  const act = m
    ? `<div class="chx-in"><span class="chx-ok" aria-hidden="true">${ICON.check}</span><span><b>Du bist auf der Warteliste</b><small>${fav.length ? 'Favoriten: ' + fav.map((id) => dtF(id).e).join(' ') + ' · ' : ''}Wir sagen dir Bescheid, sobald es losgeht.</small></span></div>
      <div class="chx-wla">${S.settings.ref ? `<button type="button" class="btn btn-y" data-rf-share>${ICON.users}Freunde holen = schneller Start</button>` : ''}<button type="button" class="btn btn-g" data-wl-edit>${ICON.edit || ICON.sparkle}Favoriten ändern</button></div>`
    : `<button type="button" class="btn chx-join" data-wl-join><span class="chx-jr">${WL_ROCKET}</span><b>Auf die Warteliste</b><svg class="chx-ja" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h13M13 6l6 6-6 6"/></svg></button>`;
  return `<section class="wk-dt chx-hero chx-wl${m ? ' in' : ''}" aria-labelledby="wkDtH">
    <div class="chx-wlh"><span class="chx-pill"><i aria-hidden="true"></i>Startet bald</span><h3 id="wkDtH">${m ? 'Du bist dabei!' : 'Sei beim Start dabei'}</h3><p>Sobald genug dabei sind, geht’s los.</p></div>
    ${act}${facts}</section>`;
}
function wlPickHTML(sel) {
  return `<div class="wk-sheet chx-wlpick" data-sel="${sel.join(',')}"><p>Worauf hast du am meisten Bock? <small>(optional, mehrere gehen)</small></p>
    <ul class="chx-wlg">${WK_DT.map((F) => { const on = sel.includes(F.id); return `<li><button type="button" data-wlp="${F.id}" aria-pressed="${on}" class="${on ? 'on' : ''}" style="--c:${F.c}"><span aria-hidden="true">${F.e}</span><b>${esc(F.n)}</b><i aria-hidden="true">${ICON.check}</i></button></li>`; }).join('')}</ul>
    <p class="kk-note">${wlWhere()} Vor dem Start sagt dir der Laden Bescheid.</p></div>`;
}
function wlPickClick(e) {
  const b = e.target.closest('[data-wlp]'), w = b && b.closest('.chx-wlpick'); if (!w) return false;
  const sel = w.dataset.sel ? w.dataset.sel.split(',') : [], id = b.dataset.wlp, k = sel.indexOf(id);
  if (k > -1) sel.splice(k, 1); else sel.push(id);
  w.dataset.sel = sel.join(','); b.classList.toggle('on', k < 0); b.setAttribute('aria-pressed', String(k < 0));
  if (k < 0 && !RM()) { b.classList.remove('juice'); void b.offsetWidth; b.classList.add('juice'); } buzz(10);
  return true;
}
async function wlJoin(pre) {
  await wlSync(false);
  const m = wlMe(), init = m ? wlFavs() : [];
  if (pre && !init.includes(pre)) init.push(pre);
  const acts = [{ k: 'y', label: m ? 'Speichern' : 'Auf die Warteliste', cls: 'btn-p' }];
  if (m) acts.push({ k: 'x', label: 'Von der Liste runter', cls: 'btn-g' });
  acts.push({ k: 'n', label: 'Abbrechen', cls: 'btn-g' });
  const k = await confirmDlg({ title: m ? 'Deine Favoriten' : 'Auf die Warteliste', html: wlPickHTML(init), actions: acts });
  if (k === 'x') { const er = await wlDel(); if (er) { toast(er, 'info'); return; } renderChallenges(); toast('Du bist nicht mehr auf der Warteliste.', 'info'); return; }
  if (k !== 'y') return;
  const w = $('#cfmBody .chx-wlpick'), fav = (w && w.dataset.sel ? w.dataset.sel.split(',') : init).filter(dtF);
  const er = await wlPut(fav); if (er) { toast(er, 'info'); return; }
  if (m) { renderChallenges(); toast('Favoriten gespeichert.', 'check'); return; }
  inboxAdd('Du bist auf der Challenges-Warteliste. Wir sagen dir Bescheid, sobald es losgeht.', 'flame', { kick: 'Warteliste' });
  renderChallenges(); wlCelebrate();
}
async function wlCelebrate() {
  const m = wlMe(); if (!m) return;
  const hero = $('#chBody .chx-join, #chBody .chx-in');
  if (hero && !RM()) sparks(hero, 14); buzz([10, 40, 20]);
  if (!RM()) setTimeout(() => { const l = $('#cfmBody .chx-launch'); if (l) sparks(l, 16); }, 900);
  const acts = S.settings.ref ? [{ k: 'f', label: 'Freunde holen', cls: 'btn-p' }, { k: 'n', label: 'Super!', cls: 'btn-g' }] : [{ k: 'n', label: 'Super!', cls: 'btn-p' }];
  const k = await confirmDlg({ title: 'Du bist dabei!', html: `<div class="wk-sheet chx-cel"><div class="chx-launch" aria-hidden="true">${'<i></i>'.repeat(8)}<em></em><em></em><b></b><b></b><b></b><span class="chx-rk">${WL_ROCKET}</span></div>
    <p class="chx-cl">Wir sagen dir Bescheid, sobald es losgeht.</p>
    ${S.settings.ref ? `<p class="chx-tip">${ICON.users}<span><b>Schneller starten?</b> Hol Freunde dazu – mit deinem Code bekommt ihr beide ${eur(S.settings.rewardMax)}.</span></p>` : ''}</div>`, actions: acts });
  if (k === 'f') refShare();
}
function wlClick(e) {
  if (wlPickClick(e)) return true;
  const c = (s) => e.target.closest(s); let b;
  if ((b = c('[data-wl-join]'))) { if (RM() || b.classList.contains('go')) { wlJoin(); return true; } b.classList.add('go'); buzz(12); setTimeout(() => { b.classList.remove('go'); wlJoin(); }, 420); return true; }
  if (c('[data-wl-edit]')) { wlJoin(); return true; }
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
/* --- Theke: Warteliste für den Laden --- echt: sd_wait_admin (nur Inhaber-Konto) · Vorführung: Beispieldaten + eigener Eintrag */
function wlAdmLoad(force) {
  if (!dtLive()) return Promise.resolve(false);
  if (WL.admBusy) return WL.admBusy;
  if (!force && Date.now() - WL.admAt < 15000) return Promise.resolve(false);
  WL.admBusy = SB.rpc('sd_wait_admin').then((r) => { WL.adm = r || { total: 0, rows: [], favs: {} }; },
    (e) => { WL.adm = { err: /forbidden/i.test(e.message) || e.status === 400 ? 'forbidden' : wlMissing(e) ? 'missing' : e.message }; })
    .then(() => { WL.admAt = Date.now(); WL.admBusy = null; const el = $('#tkWl'); if (el) el.innerHTML = wlThekeInner(); return true; });
  return WL.admBusy;
}
function wlDemoData() {
  const rows = Array.from({ length: 7 }, (_, k) => { const h = kkH('wl:' + k) >>> 0; return { name: WK_WARRIORS[h % WK_WARRIORS.length], card: '—', fav: WK_DT.filter((F, i) => (h >>> i) & 1).map((F) => F.id), at: Date.now() - (k * 2 + 1) * 864e5 * 0.8, ex: true }; });
  const m = wlMe(); if (m) rows.unshift({ name: (S.kk && S.kk.nick) || 'Du (dieses Gerät)', card: '—', fav: wlFavs(), at: m.t });
  const favs = {}; rows.forEach((r) => r.fav.forEach((f) => { favs[f] = (favs[f] || 0) + 1; }));
  return { total: rows.length, week: rows.filter((r) => Date.now() - r.at < 7 * 864e5).length, favs, rows };
}
function wlThekeInner() {
  const live = dtLive();
  if (live && !WL.adm) { wlAdmLoad(false); return '<h3>Challenges-Warteliste <small>lädt …</small></h3>'; }
  if (live && WL.adm.err === 'forbidden') return `<h3>Challenges-Warteliste</h3><p class="tk-note">${ICON.lock}Wer auf der Liste steht, sieht nur das Inhaber-Konto (Freischaltung wie bei den Drehtagen).</p>`;
  if (live && WL.adm.err === 'missing') return `<h3>Challenges-Warteliste</h3><p class="tk-note">${ICON.alert}Die Server-Warteliste ist noch nicht eingerichtet. Bis dahin speichern Kund:innen ihren Eintrag nur auf dem eigenen Handy.</p>`;
  if (live && WL.adm.err) return `<h3>Challenges-Warteliste</h3><p class="tk-note">${ICON.alert}${esc(WL.adm.err)}</p><button class="bbtn" type="button" data-wlkre>${ICON.refresh}Nochmal laden</button>`;
  const d = live ? WL.adm : wlDemoData(), tot = d.total | 0, mx = Math.max(1, ...WK_DT.map((F) => (d.favs || {})[F.id] | 0));
  const when = (t) => new Date(typeof t === 'number' ? t : Date.parse(t)).toLocaleDateString('de-DE', { day: 'numeric', month: 'short', timeZone: 'Europe/Berlin' });
  const bars = WK_DT.map((F) => { const n = (d.favs || {})[F.id] | 0; return `<li style="--c:${F.c}"><span>${F.e} ${esc(F.n)}</span><i style="--f:${(n / mx).toFixed(3)}" aria-hidden="true"></i><b>${n}</b></li>`; }).join('');
  const rows = (d.rows || []).slice(0, 60).map((r) => `<li><span class="tk-wln"><b>${esc(r.name || 'Mitglied')}</b><small>Karte ${esc(r.card || '—')} · seit ${when(r.at)}</small></span><span class="tk-wlf" aria-label="Favoriten">${(r.fav || []).filter(dtF).map((f) => dtF(f).e).join(' ') || '–'}</span></li>`).join('');
  return `<h3>Challenges-Warteliste <small>${live ? 'Live' : 'Demo · Beispieldaten'}${chWait() ? '' : ' · Challenges laufen schon'}</small></h3>
    <div class="tk-wlk"><span><b>${tot}</b><small>auf der Liste</small></span><span><b>${d.week | 0}</b><small>neu in 7 Tagen</small></span></div>
    <h4 class="tk-wlh">Lieblings-Challenges</h4><ol class="tk-wlb">${bars}</ol>
    ${rows ? `<details class="tk-wld"><summary>Alle Einträge (${tot})</summary><ol class="tk-wll">${rows}</ol></details>` : '<p class="nx-empty">Noch niemand auf der Liste.</p>'}
    <p class="tk-note">${ICON.info}Genug Leute? Im Cockpit „Challenges: erst Warteliste“ ausschalten – dann können sich alle für Freitage anmelden. Sag der Liste vorher im Laden oder per Aushang Bescheid.</p>`;
}
function wlThekeHTML() { if (!S.wk) return ''; if (dtLive()) setTimeout(() => wlAdmLoad(false), 0); return `<section class="bcard tk-wlp" id="tkWl" aria-live="polite">${wlThekeInner()}</section>`; }
