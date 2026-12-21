/* §77b Challenges-Warteliste: Solange der Laden die Challenges nicht gestartet hat (settings.chWait),
   sieht man alles, kann sich aber nur auf die Warteliste setzen. Ab settings.chGoal Leuten wird gestartet.
   Ehrlich: Die Zahl ist im Vorführmodus eine Beispielzahl, sonst der Stand, den der Laden im Cockpit einträgt.
   Der eigene Eintrag liegt auf diesem Gerät (S.wk.wl) – es wird nichts an einen Server gesendet. */
const WL_DEMO = 18;
const WL_ROCKET = `<svg class="wl-rk" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
  <g class="wl-fl"><path class="wl-f1" d="M26 47c0 7 6 13 6 13s6-6 6-13z"/><path class="wl-f2" d="M29 47c0 4 3 8 3 8s3-4 3-8z"/></g>
  <path class="wl-fin" d="M23 34l-8 9 1 6 9-6zM41 34l8 9-1 6-9-6z"/>
  <path class="wl-body" d="M32 4c9 7 13 18 13 30 0 5-1 9-3 13H22c-2-4-3-8-3-13 0-12 4-23 13-30z"/>
  <path class="wl-tip" d="M32 4c4 3 7 7 9 12H23c2-5 5-9 9-12z"/>
  <circle class="wl-win" cx="32" cy="27" r="6"/><circle class="wl-glint" cx="30" cy="25" r="1.8"/>
  <path class="wl-band" d="M21 40h22"/></svg>`;
const chWait = () => S.settings.chWait !== false;
const wlMe = () => (S.wk && S.wk.wl && typeof S.wk.wl === 'object' ? S.wk.wl : null);
function wlN() { return (DEMO_MODE ? WL_DEMO : S.settings.chWaitN | 0) + (wlMe() ? 1 : 0); }
function wlFavs() { const m = wlMe(); return m && Array.isArray(m.fav) ? m.fav.filter(dtF) : []; }
function wlHeroHTML(maxW) {
  const g = S.settings.chGoal, n = wlN(), left = Math.max(0, g - n), f = Math.min(1, n / g), m = wlMe(), fav = wlFavs();
  const facts = `<ul class="chx-facts"><li><span aria-hidden="true">📅</span><b>Freitag</b><small>17–19 Uhr</small></li><li><span aria-hidden="true">🎟️</span><b>Gratis</b><small>im Probemonat</small></li><li><span aria-hidden="true">🏆</span><b>bis ${dtE(maxW)}</b><small>Gutschein</small></li></ul>`;
  const meter = `<div class="chx-meter" role="progressbar" aria-label="Warteliste bis zum Start" aria-valuemin="0" aria-valuemax="${g}" aria-valuenow="${Math.min(n, g)}" aria-valuetext="${n} von ${g} dabei"><i style="--f:${f.toFixed(3)}"></i><span class="chx-flag" aria-hidden="true">🏁</span></div>
    <p class="chx-cnt"><span><b>${n}</b> von ${g} dabei</span><span>${left ? `noch <b>${left}</b> bis zum Start` : '<b>Ziel erreicht!</b> Start wird geplant'}</span></p>`;
  const act = m
    ? `<div class="chx-in"><span class="chx-ok" aria-hidden="true">${ICON.check}</span><span><b>Du bist auf der Warteliste</b><small>${fav.length ? 'Favoriten: ' + fav.map((id) => dtF(id).e).join(' ') + ' · ' : ''}Wir sagen dir Bescheid, sobald es losgeht.</small></span></div>
      <div class="chx-wla">${S.settings.ref ? `<button type="button" class="btn btn-y" data-rf-share>${ICON.users}Freunde holen = schneller Start</button>` : ''}<button type="button" class="btn btn-g" data-wl-edit>${ICON.edit || ICON.sparkle}Favoriten ändern</button></div>`
    : `<button type="button" class="btn chx-join" data-wl-join><span class="chx-jr">${WL_ROCKET}</span><b>Auf die Warteliste</b><svg class="chx-ja" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h13M13 6l6 6-6 6"/></svg></button>`;
  return `<section class="wk-dt chx-hero chx-wl${m ? ' in' : ''}" aria-labelledby="wkDtH">
    <div class="chx-wlh"><span class="chx-pill"><i aria-hidden="true"></i>Startet bald</span><h3 id="wkDtH">${m ? 'Du bist dabei!' : 'Sei beim Start dabei'}</h3><p>Ab <b>${g} Leuten</b> geht’s los.</p></div>
    ${meter}${act}${facts}</section>`;
}
function wlPickHTML(sel) {
  return `<div class="wk-sheet chx-wlpick" data-sel="${sel.join(',')}"><p>Worauf hast du am meisten Bock? <small>(optional, mehrere gehen)</small></p>
    <ul class="chx-wlg">${WK_DT.map((F) => { const on = sel.includes(F.id); return `<li><button type="button" data-wlp="${F.id}" aria-pressed="${on}" class="${on ? 'on' : ''}" style="--c:${F.c}"><span aria-hidden="true">${F.e}</span><b>${esc(F.n)}</b><i aria-hidden="true">${ICON.check}</i></button></li>`; }).join('')}</ul>
    <p class="kk-note">${DEMO_MODE ? 'Demo: ' : ''}Gespeichert auf diesem Gerät – es wird nichts gesendet. Vor dem Start sagt dir der Laden Bescheid.</p></div>`;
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
  const m = wlMe(), init = m ? wlFavs() : [];
  if (pre && !init.includes(pre)) init.push(pre);
  const acts = [{ k: 'y', label: m ? 'Speichern' : 'Auf die Warteliste', cls: 'btn-p' }];
  if (m) acts.push({ k: 'x', label: 'Von der Liste runter', cls: 'btn-g' });
  acts.push({ k: 'n', label: 'Abbrechen', cls: 'btn-g' });
  const k = await confirmDlg({ title: m ? 'Deine Favoriten' : 'Auf die Warteliste', html: wlPickHTML(init), actions: acts });
  if (k === 'x') { S.wk.wl = null; save(); renderChallenges(); toast('Du bist nicht mehr auf der Warteliste.', 'info'); return; }
  if (k !== 'y') return;
  const w = $('#cfmBody .chx-wlpick'), fav = (w && w.dataset.sel ? w.dataset.sel.split(',') : init).filter(dtF);
  if (m) { m.fav = fav; save(); renderChallenges(); toast('Favoriten gespeichert.', 'check'); return; }
  S.wk.wl = { t: Date.now(), fav }; save();
  inboxAdd('Du bist auf der Challenges-Warteliste. Wir sagen dir Bescheid, sobald es losgeht.', 'flame', { kick: 'Warteliste' });
  renderChallenges(); wlCelebrate();
}
async function wlCelebrate() {
  const m = wlMe(); if (!m) return;
  const g = S.settings.chGoal, n = wlN(), left = Math.max(0, g - n), hero = $('#chBody .chx-meter');
  if (hero && !RM()) sparks(hero, 14); buzz([10, 40, 20]);
  const acts = S.settings.ref ? [{ k: 'f', label: 'Freunde holen', cls: 'btn-p' }, { k: 'n', label: 'Super!', cls: 'btn-g' }] : [{ k: 'n', label: 'Super!', cls: 'btn-p' }];
  const k = await confirmDlg({ title: 'Du bist dabei!', html: `<div class="wk-sheet chx-cel"><div class="chx-launch" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i>${WL_ROCKET}</div>
    <p class="chx-cl">${left ? `Noch <b>${left} Leute</b>, dann starten wir.` : '<b>Ziel erreicht!</b> Der Laden plant den Start.'}</p>
    ${S.settings.ref ? `<p class="chx-tip">${ICON.users}<span><b>Schneller starten?</b> Hol Freunde dazu – mit deinem Code bekommt ihr beide ${eur(S.settings.rewardMax)}.</span></p>` : ''}</div>`, actions: acts });
  if (k === 'f') refShare();
}
function wlClick(e) {
  if (wlPickClick(e)) return true;
  const c = (s) => e.target.closest(s); let b;
  if (c('[data-wl-join]') || c('[data-wl-edit]')) { wlJoin(); return true; }
  if (!chWait()) return false;
  if ((b = c('#chBody [data-dtb], #chBody [data-chopen]'))) { wlJoin(b.dataset.dtb || ''); return true; }
  if ((b = c('[data-dti]'))) {
    const F = dtF(b.dataset.dti); if (!F) return true; const m = wlMe(), isFav = m && wlFavs().includes(F.id);
    confirmDlg({ title: F.e + ' ' + F.n, html: `<p class="chx-soon">${WL_ROCKET}<span><b>Startet bald</b> · ab ${S.settings.chGoal} Leuten auf der Warteliste</span></p>` + dtSheet(F), actions: [{ k: 'y', label: m ? (isFav ? 'Ist schon Favorit ✓' : 'Als Favorit merken') : 'Auf die Warteliste', cls: 'btn-p' }, { k: 'n', label: 'Schließen', cls: 'btn-g' }] })
      .then((k) => { if (k !== 'y') return; if (!m) wlJoin(F.id); else if (!isFav) { m.fav = wlFavs().concat(F.id); save(); renderChallenges(); toast(F.e + ' als Favorit gemerkt.', 'check'); } });
    return true;
  }
  return false;
}
