/* ==========================================================================
   FAVORITEN · Standort · Anmeldung (Abholsystem entfernt, Archiv: dom-drops-src/archiv/abholsystem-v3)
   ========================================================================== */
/* ---------- Favoriten (Likes) ----------
   Nur liken: kein Bestellen, keine Menge, kein Bestand. Gekauft wird an der Theke. */
const FV = { cat: 'all' };
function favPicks(n = 4) { return promoLive().filter((p) => !S.favs.includes(p.id)).sort((a, b) => (!!b.promo - !!a.promo) || (b.isFeatured - a.isFeatured) || (b.isNew - a.isNew)).slice(0, n); }
const favTile = (p, i) => `<article class="fv-t" style="--bg:${p.color};--i:${Math.min(i, 12)}">
    <button class="fv-art" type="button" data-open="${p.id}"><span class="sr">Details zu ${esc(p.name)}</span>${ART.product(p, { plain: true })}</button>
    ${p.promo ? `<span class="tag tag-sale fv-sale">−${p.promo.pct} %</span>` : p.isNew ? '<span class="tag tag-new fv-sale">Neu</span>' : ''}
    <button class="fv-h" type="button" data-funlike="${p.id}" aria-pressed="true" aria-label="${esc(p.name)} aus Favoriten entfernen">${ICON.heart}</button>
    <button class="fv-tx" type="button" data-open="${p.id}"><b>${esc(p.name)}</b><small>${eur(p.priceInCents)}${p.promo ? ` <s>${eur(p.list)}</s>` : ''}</small></button></article>`;
function renderFav() {
  const all = favList(), sale = all.filter((p) => p.promo).length;
  const cats = FAV_ORDER.map((k) => [k, all.filter((p) => p.category === k).length]).filter(([, n]) => n);
  if (FV.cat === 'sale' ? !sale : FV.cat !== 'all' && !cats.some(([k]) => k === FV.cat)) FV.cat = 'all';
  const L = FV.cat === 'all' ? all : FV.cat === 'sale' ? all.filter((p) => p.promo) : all.filter((p) => p.category === FV.cat);
  const sub = $('#favSub'); if (sub) sub.textContent = all.length ? all.length + (all.length === 1 ? ' Like' : ' Likes') + (sale ? ' · ' + sale + ' gerade im Angebot' : '') : 'Was du magst – gekauft wird im Laden';
  if (!all.length) {
    $('#favBody').innerHTML = `<div class="fv-empty"><span class="fv-big" aria-hidden="true">${ICON.heart}</span><h3>Noch keine Favoriten</h3><p class="muted">Tipp aufs Herz – oder doppelt aufs Produktbild. So findest du deine Lieblinge im Laden sofort wieder.</p>
      <div class="fv-g">${favPicks().map((p, i) => `<article class="fv-t" style="--bg:${p.color};--i:${i}"><button class="fv-art" type="button" data-open="${p.id}"><span class="sr">Details zu ${esc(p.name)}</span>${ART.product(p, { plain: true })}</button>${p.promo ? `<span class="tag tag-sale fv-sale">−${p.promo.pct} %</span>` : ''}<button class="fv-h" type="button" data-add="${p.id}" aria-pressed="false" aria-label="${esc(p.name)} liken">${ICON.heart}</button><button class="fv-tx" type="button" data-open="${p.id}"><b>${esc(p.name)}</b><small>${eur(p.priceInCents)}</small></button></article>`).join('')}</div></div>`;
    $('#favFoot').innerHTML = `<button class="btn btn-k btn-wide" type="button" data-go="sortiment">${ICON.store}<span>Sortiment entdecken</span></button>`; return;
  }
  const chip = (k, lbl, n) => `<button class="fv-c" type="button" data-fvcat="${k}" aria-pressed="${FV.cat === k}">${lbl}<small>${n}</small></button>`;
  $('#favBody').innerHTML = (all.length > 3 || cats.length > 1 || sale ? `<div class="fv-cs" role="group" aria-label="Favoriten filtern">${chip('all', 'Alle', all.length)}${sale ? chip('sale', '🔥 Angebot', sale) : ''}${cats.map(([k, n]) => chip(k, esc(CATL[k] || k), n)).join('')}</div>` : '')
    + `<div class="fv-g">${L.map(favTile).join('')}</div>`;
  $('#favFoot').innerHTML = `<div class="fv-act"><button class="btn btn-p" type="button" data-favshare>${ICON.share}<span>Favoriten teilen</span></button><button class="btn btn-k" type="button" data-go="sortiment" aria-label="Mehr entdecken">${ICON.store}<span>Mehr</span></button></div>
    <p class="fav-n">${ICON.info}Nur zum Liken – hier wird nichts bestellt oder reserviert. Gekauft wird im Laden.</p>`;
}
function openFav() { const go = () => { renderFav(); openDlg($('#dlgFav')); }; const d = $$('dialog[open]').find((x) => x.id !== 'dlgFav' && x.id !== 'dlgBiz'); if (d) closeDlg(d, go); else go(); }
/* Like-Animation: Herz ploppt, beim Liken kleine Funken */
function likeFx(b, on) { if (!b || RM()) return; b.classList.remove('fav-pop'); void b.offsetWidth; if (on) { b.classList.add('fav-pop'); sparks(b, 4); buzz(10); } }
/* Doppeltipp aufs Produktbild = Like (wie bei Insta), großes Herz in der Mitte */
function likeBurst(host) { if (!host || RM()) return; const h = document.createElement('span'); h.className = 'like-burst'; h.setAttribute('aria-hidden', 'true'); h.innerHTML = ICON.heart; host.appendChild(h); setTimeout(() => h.parentNode && h.parentNode.removeChild(h), 900); }
function favShareText() {
  return 'Meine Favoriten bei DEIN CANDYSHOP ❤️\n' + favList().map((p) => '• ' + p.name + ' (' + eur(p.priceInCents) + (p.promo ? ', Aktion −' + p.promo.pct + ' %' : '') + ')').join('\n') + '\nGibt’s bei uns im Laden.';
}
async function shareFav() {
  const text = favShareText();
  try { if (navigator.share) { await navigator.share({ title: 'Meine Favoriten', text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('Favoriten kopiert – einfach in den Chat einfügen.', 'check'); } catch (e) { toast('Teilen geht auf diesem Gerät gerade nicht.', 'info'); }
}

/* ---------- Standort ---------- */
function renderLoc() {
  const set = S.settings;
  $('#locBody').innerHTML = `<div class="map"><svg viewBox="0 0 480 400" role="img" aria-label="Illustration: DEIN CANDYSHOP, der Laden"><rect width="480" height="400" fill="#FFF8EC"/>
    <path d="M0 300C80 290 120 330 200 320S330 270 480 300V400H0Z" fill="#BDF5D0"/>
    <g stroke="#220E18" stroke-width="2.4"><rect x="120" y="140" width="240" height="170" rx="14" fill="#FFD9E6"/><path d="M104 152L240 84L376 152Z" fill="#D91E3A" stroke-linejoin="round"/>
    <rect x="150" y="238" width="64" height="72" rx="8" fill="#FFF8EC"/><rect x="246" y="240" width="88" height="50" rx="8" fill="#BFE3FF"/></g>
    <rect x="146" y="190" width="188" height="34" rx="9" fill="#220E18"/>
    <text x="240" y="215" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="20" fill="#FFF8EC" letter-spacing="1.4">DEIN CANDYSHOP</text>
    <circle cx="204" cy="276" r="4" fill="#220E18"/>
    <text x="240" y="352" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="15" fill="#220E18" opacity=".7" letter-spacing="1.4">ADRESSE FOLGT</text></svg><span class="pin">${PIN}</span></div>
    <div class="facts">
      <div class="store-card"><i>${ICON.pin}</i><div><b>${esc(set.name)}</b><small>${esc(set.address)}</small></div></div>
      <p class="adult">Adresse und Öffnungszeiten sind noch nicht bestätigt. Darum gibt es hier noch keinen Routen-Link.</p>
      <div class="store-card"><i>${ICON.clock}</i><div><b>${esc(set.hours)}</b><small>Beispiel-Öffnungszeiten · Theke ${hm(set.open)}–${hm(set.close)} Uhr</small></div></div>
      <p class="adult">Vape-Produkte (nur ab 18) gibt es ausschließlich im Laden nach Ausweiskontrolle.</p>
    </div>`;
}

/* ==========================================================================
   LIQUID-ANMELDUNG · aus v2 übernommen, lokal, ohne Server
   ========================================================================== */
const Liq = (() => {
  const N = 36, X = new Float32Array(N), V = new Float32Array(N);
  let raf = 0, swT = -1e9, dir = 1, running = false, last = 0, acc = 0, inner = 1, innerT = 1;
  const path = () => $('#liqPath'), gloss = () => $('#liqGloss');
  function relax(i, l, r, forcing, dt) { const lap = l + r - 2 * X[i]; const force = forcing - 70 * X[i] + 210 * lap; V[i] += (force - 10.5 * V[i]) * dt; X[i] += V[i] * dt; }
  function step(t, dt) {
    const k = t - swT, push = k >= 0 && k < 900 ? -dir * 1500 * Math.pow(Math.sin(Math.PI * k / 900), 2) : 0;
    for (let i = 0; i < N; i++) { const y = i / (N - 1), prof = Math.sin(Math.PI * y); const breathe = 26 * Math.sin(t / 900 + y * 5.2) + 14 * Math.sin(t / 1400 - y * 8.3); relax(i, i ? X[i - 1] : 0, i < N - 1 ? X[i + 1] : 0, push * prof + breathe * prof, dt); }
    X[0] = X[N - 1] = 0;
  }
  function smooth(pts) { let d = ''; for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; d += 'Q' + pts[i][0].toFixed(2) + ' ' + pts[i][1].toFixed(2) + ' ' + mx.toFixed(2) + ' ' + my.toFixed(2); } const e = pts[pts.length - 1]; return d + 'L' + e[0].toFixed(2) + ' ' + e[1].toFixed(2); }
  function drawDesk() {
    let sum = 0; for (let i = 0; i < N; i++) sum += Math.abs(V[i]);
    const moving = Math.min(1, sum / 400); inner += (innerT - inner) * .08;
    const wL = Math.max(moving, inner > 0 ? inner : 0), wR = Math.max(moving, inner < 0 ? -inner : 0), R = [], L = [];
    for (let i = 0; i < N; i++) { const y = i / (N - 1) * 100, s = Math.sin(Math.PI * y / 100), Sv = Math.sin(y / 100 * Math.PI * 2) * 3.2 * s; R.push([120 + (X[i] / 4.5) * wR + Sv * Math.max(0, -inner), y]); L.push([20 + (X[i] / 4.5) * wL + Sv * Math.max(0, inner), y]); }
    let d = 'M' + R[0][0].toFixed(2) + ' 0' + smooth(R); const Lr = L.slice().reverse(); d += 'L' + Lr[0][0].toFixed(2) + ' 100' + smooth(Lr) + 'Z';
    path().setAttribute('d', d); gloss().setAttribute('d', 'M20 0H120V46C92 58 52 30 20 44Z');
  }
  function drawMob(b) {
    const pts = [], t = performance.now();
    for (let i = 0; i < N; i++) { const x = 140 - i / (N - 1) * 140; pts.push([x, b + X[i] / 6 + Math.sin(x / 140 * Math.PI * 2.2 + t / 1500) * 3.4]); }
    path().setAttribute('d', 'M0 0H140V' + pts[0][1].toFixed(2) + smooth(pts) + 'Z');
    gloss().setAttribute('d', 'M0 0H140V' + (b * .5).toFixed(1) + 'C100 ' + (b * .72).toFixed(1) + ' 40 ' + (b * .32).toFixed(1) + ' 0 ' + (b * .56).toFixed(1) + 'Z');
  }
  function frame(t) {
    const svg = $('#liqSvg'); if (!svg) return;
    if (!last) last = t; acc += Math.min(64, t - last); last = t;
    while (acc >= 1000 / 120) { step(t - acc, 1 / 120); acc -= 1000 / 120; }
    if (desk()) drawDesk(); else { const H = svg.getBoundingClientRect().height || 1; drawMob(Math.max(50, (H - 18) / H * 100)); }
    if (running && !RM()) raf = requestAnimationFrame(frame);
  }
  return {
    start() { innerT = inner = $('#authShell').dataset.mode === 'reg' ? -1 : 1; running = true; last = 0; cancelAnimationFrame(raf); if (RM()) { X.fill(0); frame(performance.now()); } else raf = requestAnimationFrame(frame); },
    stop() { running = false; cancelAnimationFrame(raf); },
    kick(d) { dir = d; swT = performance.now(); innerT = $('#authShell').dataset.mode === 'reg' ? -1 : 1; if (RM()) { inner = innerT; frame(performance.now()); } },
    redraw() { frame(performance.now()); }
  };
})();
function flood(mid) {
  const svg = $('#flood'), p = $('#floodPath');
  if (RM() || !svg) { mid(); return; }
  svg.classList.add('on');
  const D1 = 520, D2 = 600, t0 = performance.now(), ease = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  let swapped = false;
  const wave = (y, a, t, rev) => { const pts = []; for (let i = 0; i <= 20; i++) { const x = i * 5; pts.push('L' + x + ' ' + (y + Math.sin(x / 100 * Math.PI * 2 + t / 120) * a + Math.sin(x / 100 * Math.PI) * a * .8).toFixed(2)); } return (rev ? pts.reverse() : pts).join(''); };
  (function stp(now) {
    const k = now - t0;
    if (k < D1) p.setAttribute('d', 'M0 100' + wave(112 - ease(k / D1) * 130, 7, k, false) + 'L100 100Z');
    else if (k < D1 + D2) { if (!swapped) { swapped = true; mid(); } p.setAttribute('d', 'M0 0L100 0' + wave(118 - ease((k - D1) / D2) * 136, -7, k, true) + 'Z'); }
    else { svg.classList.remove('on'); p.setAttribute('d', ''); return; }
    requestAnimationFrame(stp);
  })(t0);
}
const MHEAD = { login: ['Schon dabei?', 'Schön, dich zu sehen.'], reg: ['Neu hier?', 'Ab in den Club.'] };
let afterAuth = null;
function applyMode(m) {
  const sh = $('#authShell'); if (m === 'reg' && (sh.dataset.mode !== 'reg' || !$('#dlgAuth').open)) Funnel.ev('reg_open'); sh.dataset.mode = m;
  $$('.auth-pane', sh).forEach((p) => (p.inert = p.dataset.pane !== m));
  $$('.liq-copy', sh).forEach((c) => (c.inert = c.dataset.for !== m));
  $('#mKick').textContent = MHEAD[m][0]; $('#mHead').textContent = MHEAD[m][1];
  $('#liErr').textContent = ''; $('#rgErr').textContent = ''; const ps = $('.auth-panes', sh); if (ps) ps.scrollTop = 0;
}
function setMode(m) {
  const sh = $('#authShell'); if (sh.dataset.mode === m) return;
  const focusNext = () => { if (fine()) setTimeout(() => { const i = $(`.auth-pane[data-pane="${m}"] input`); if (i) i.focus({ preventScroll: true }); }, desk() ? 520 : 80); };
  if (desk()) { applyMode(m); Liq.kick(m === 'login' ? 1 : -1); focusNext(); } else flood(() => { applyMode(m); Liq.kick(1); focusNext(); });
}
function openAuth(mode, then) {
  authTexts(); authPrefill(); rgCard(); $('#rgName').oninput = rgCard;
  afterAuth = then || null; applyMode(mode || 'login'); openDlg($('#dlgAuth')); Liq.start();
  if (fine()) setTimeout(() => { const i = $(`.auth-pane[data-pane="${mode || 'login'}"] input`); if (i) i.focus({ preventScroll: true }); }, 60);
}
async function hash(pw, salt) {
  try { if (crypto && crypto.subtle) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pw)); return 'sha256:' + Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join(''); } } catch (e) { /* Fallback */ }
  let h = 2166136261; const s = salt + ':' + pw; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return 'fnv:' + (h >>> 0).toString(16);
}
function fail(errEl, btn, msg, field) {
  errEl.textContent = msg; if (btn && !RM()) { btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake'); }
  $$('[aria-invalid]', errEl.closest('form')).forEach((x) => x.removeAttribute('aria-invalid'));
  if (field) {
    field.setAttribute('aria-invalid', 'true');
    const box = field.closest('.fl, .check'); if (box && box.nextElementSibling !== errEl) box.after(errEl);
    if (errEl.id) field.setAttribute('aria-describedby', errEl.id);
    field.focus({ preventScroll: true }); field.scrollIntoView({ block: 'center', behavior: RM() ? 'auto' : 'smooth' });
  }
}
const busyBtn = (b, v) => { b.disabled = v; b.classList.toggle('busy', v); };
async function doLogin(e) {
  e.preventDefault(); const err = $('#liErr'), b = e.target.querySelector('[type=submit]'); err.textContent = '';
  const mail = $('#liMail').value.trim().toLowerCase(), pw = $('#liPw').value;
  if (!MAIL.test(mail)) return fail(err, b, 'Bitte deine E-Mail-Adresse eingeben.', $('#liMail'));
  if (!pw) return fail(err, b, 'Bitte dein Passwort eingeben.', $('#liPw'));
  /* §48: erst Passwort prüfen, dann SMS-Code (wie echte Zwei-Schritt-Anmeldung) */
  const smsTel = () => (mail === PROBE.mail ? PROBE.tel : (devAcct() && devAcct().mail === mail ? devAcct().tel : ''));
  if (REAL) {
    busyBtn(b, true);
    try {
      try { await SB.signIn(mail, pw); }
      catch (er) {
        /* Probe-Mitglied heilt sich selbst: fehlt das öffentliche Test-Konto (z. B. gelöscht), wird es neu angelegt */
        if (mail !== PROBE.mail || pw !== PROBE.pw) throw er;
        await SB.signUp(PROBE.mail, PROBE.pw, { full_name: PROBE.name, app: 'soemmerda', probe: true });
      }
    } catch (er) { busyBtn(b, false); return fail(err, b, er.message, $('#liPw')); }
    busyBtn(b, false);
    if (!(await smsStep(smsTel()))) { await SB.signOut(); return; }
    busyBtn(b, true);
    try { await clubSync(); } catch (er) { busyBtn(b, false); return fail(err, b, er.message, null); }
    if (mail !== PROBE.mail) { const dv = devAcct(); devRemember(mail, user() && user().name, dv && dv.mail === mail ? dv.pw : '', dv && dv.mail === mail ? dv.tel : ''); }
    busyBtn(b, false); $('#liPw').value = '';
    if (!isSbSession()) return fail(err, b, 'Dein Club-Profil konnte nicht geladen werden. Bitte versuch es nochmal.', null);
    renderAll(); renderHdrAv(); renderBell(); gateClose(); celebrate('login', b, null, first(user().name)); return;
  }
  busyBtn(b, true);
  let u = S.users.find((x) => x.email === mail);
  if (!u && mail === DEMO_U.mail && pw === DEMO_U.pw) { const salt = 'demo'; u = { id: 'u-demo', name: DEMO_U.name, email: DEMO_U.mail, phone: '', salt, hash: await hash(DEMO_U.pw, salt), createdAt: Date.now() - 400 * DAY }; S.users.push(u); }
  const ok = u && (await hash(pw, u.salt)) === u.hash;
  await new Promise((r) => setTimeout(r, 350)); busyBtn(b, false);
  if (!ok) return fail(err, b, 'E-Mail oder Passwort stimmt nicht. Noch kein Konto? Registriere dich in 30 Sekunden.', $('#liPw'));
  if (!(await smsStep(smsTel()))) return;
  S.session = u.id; $('#liPw').value = ''; commit('user'); celebrate('login', b, null, first(u.name));
}
async function doReg(e) {
  e.preventDefault(); const err = $('#rgErr'), b = e.target.querySelector('[type=submit]'); err.textContent = '';
  const name = $('#rgName').value.trim(), mail = $('#rgMail').value.trim().toLowerCase(), tel = $('#rgTel').value.trim(), pw = $('#rgPw').value;
  if (name.length < 2) return fail(err, b, 'Bitte deinen Namen eingeben.', $('#rgName'));
  if (!MAIL.test(mail)) return fail(err, b, 'Prüf deine E-Mail-Adresse (z. B. name@beispiel.de).', $('#rgMail'));
  if (tel && !/^\+?[0-9][0-9 ()/.-]{5,19}$/.test(tel)) return fail(err, b, 'Die Handynummer sieht nicht gültig aus (z. B. +49 151 2345678).', $('#rgTel'));
  if (pw.length < 8) return fail(err, b, 'Das Passwort braucht mindestens 8 Zeichen.', $('#rgPw'));
  if (!$('#rgPriv').checked) return fail(err, b, REAL ? 'Bitte bestätige Alter und Speicherung deines Kontos.' : 'Bitte bestätige den Demo-Hinweis.', $('#rgPriv'));
  Funnel.ev('reg_submit');
  if (!(await smsStep(tel))) return;
  Funnel.ev('sms_ok');
  if (REAL) {
    busyBtn(b, true);
    try {
      if (SB.on && SB.user.email === mail) { /* Konto steht schon (nur das Profil-Laden war gescheitert) */ }
      else try { await SB.signUp(mail, pw, { full_name: name, app: 'soemmerda', tel: tel || null, age16: true, consent_at: new Date().toISOString() }); }
      catch (er) {
        /* §50: kam die erste Anfrage doch an (Antwort ging im Netz verloren), meldet die Wiederholung „gibt es schon“ – dann einfach anmelden */
        if (!(er.retried && /schon ein Konto/.test(er.message))) throw er;
        await SB.signIn(mail, pw);
      }
      await clubSync();
    }
    catch (er) { busyBtn(b, false); return fail(err, b, er.message, er.net ? null : /E-Mail/.test(er.message) ? $('#rgMail') : /Passwort/.test(er.message) ? $('#rgPw') : null); }
    busyBtn(b, false); $('#rgPw').value = ''; e.target.reset(); pwMeter();
    if (!isSbSession()) return fail(err, b, 'Konto angelegt, aber das Profil lädt gerade nicht. Melde dich gleich an.', null);
    devRemember(mail, name, exReg && pw === exReg.pw ? pw : '', tel); exReg = null;
    inboxAdd('Deine Club-Nummer: ' + me().no + ' – zeig sie an der Theke.', 'card', { kick: 'Konto erstellt' });
    if (COINS()) inboxAdd('+50 Willkommens-Coins sind auf deinem Konto. Tausch sie unter „Ich“ gegen Prämien.', 'gift', { kick: 'Willkommensbonus' });
    else inboxAdd('Freitags 17–19 Uhr: Spiel im Laden um Gutscheine bis ' + dtTop() + '. Die erste Challenge ist frei ' + wkNeedTxt(WK_CH[0].id) + '.', 'trophy', { kick: 'Willkommen' });
    Funnel.ev('reg_done'); renderAll(); renderHdrAv(); renderBell(); gateClose(); celebrate('reg', b, null, first(name)); return;
  }
  if (S.users.some((u) => u.email === mail)) return fail(err, b, 'Für diese E-Mail gibt es schon ein Konto. Melde dich einfach an.', $('#rgMail'));
  busyBtn(b, true);
  const salt = Math.random().toString(36).slice(2, 10), u = { id: 'u-' + Date.now().toString(36), name, email: mail, phone: tel, salt, hash: await hash(pw, salt), createdAt: Date.now() };
  await new Promise((r) => setTimeout(r, 400)); busyBtn(b, false);
  S.users.push(u); S.session = u.id; refAttach(); commit('user', 'club');
  $('#rgPw').value = ''; e.target.reset(); pwMeter();
  Funnel.ev('reg_done'); celebrate('reg', b, null, first(name));
}
/* Texte im Anmelde-Dialog: echtes Konto oder Vorführmodus */
function authTexts() {
  const d = $('#dlgAuth'); if (!d || d.dataset.tx === (REAL ? 'r' : 'd')) return; d.dataset.tx = REAL ? 'r' : 'd';
  if (!REAL) return;
  const set = (sel, t) => { const el = $(sel, d); if (el) el.textContent = t; };
  set('[data-pane="login"] .auth-sub', 'Mit E-Mail und Passwort deines Club-Kontos.');
  set('[data-pane="reg"] .auth-sub', 'In 30 Sekunden im Club. Dein Konto liegt sicher auf unserem Server in der EU.');
  set('#rgPriv + span', 'Ich bin mindestens 16 Jahre alt und einverstanden, dass Name, E-Mail und Club-Nummer für mein Club-Konto gespeichert werden.');
  const dl = $('.demo-login', d); if (dl) { dl.previousElementSibling && dl.previousElementSibling.classList.contains('or') && (dl.previousElementSibling.hidden = true); dl.hidden = true; }
  const lf = $('#formLogin', d); if (lf && !$('.pw-lost', d)) lf.insertAdjacentHTML('beforeend', '<p class="pw-lost"><button type="button" data-contact>Passwort vergessen?</button></p>');
}
async function demoLogin(btn) {
  let u = S.users.find((x) => x.email === 'demo@dein-candyshop.example');
  if (!u) { const salt = 'demo'; u = { id: 'u-demo', name: 'Darius', email: 'demo@dein-candyshop.example', phone: '', salt, hash: await hash('domdrops-demo', salt), createdAt: Date.now() - 400 * DAY }; S.users.push(u); }
  S.session = u.id; commit('user', 'club'); celebrate('login', btn, null, 'Darius');
}
function pwMeter() {
  const v = $('#rgPw').value; let s = 0;
  if (v.length >= 8) s++; if (v.length >= 12) s++; if (/[a-z]/.test(v) && /[A-Z]/.test(v)) s++; if (/\d/.test(v)) s++; if (/[^A-Za-z0-9]/.test(v)) s++;
  const lv = v.length < 8 ? 0 : s <= 2 ? 1 : s === 3 ? 2 : s === 4 ? 3 : 4;
  const C = ['#D91E3A', '#D91E3A', '#F2A93B', '#7ED957', '#1FB264'], T = [v ? 'Noch zu kurz (mind. 8 Zeichen)' : '', 'Schwach', 'Okay', 'Gut', 'Stark'];
  const bar = $('#pwBar'); bar.style.width = (v ? Math.max(12, lv * 25) : 0) + '%'; bar.style.backgroundColor = C[lv]; $('#pwHint').textContent = T[lv];
}
function confetti(cv) {
  if (RM() || !cv.getContext) return;
  const ctx = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
  cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
  const COL = ['#D91E3A', '#6236E8', '#FFFFFF', '#FFDC45', '#BDF5D0', '#FF5C7A'], P = [], n = Math.min(170, Math.round(W * H / 5200));
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.2, v = 7 + Math.random() * 11; P.push({ x: W / 2 + (Math.random() - .5) * 40, y: H * .42, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 5 + Math.random() * 7, h: 8 + Math.random() * 10, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: COL[i % COL.length], o: 1, s: i % 4 === 0, st: i % 7 === 0 }); }
  const t0 = performance.now();
  (function f(now) {
    const k = now - t0; ctx.clearRect(0, 0, W, H);
    P.forEach((p) => {
      p.vy += .32; p.vx *= .985; p.vy *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr; if (k > 1800) p.o = Math.max(0, p.o - .025);
      ctx.save(); ctx.globalAlpha = p.o; ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
      if (p.st) { ctx.beginPath(); for (let j = 0; j < 8; j++) { const rr = j % 2 ? p.w * .35 : p.w; ctx.lineTo(Math.cos(j * Math.PI / 4) * rr, Math.sin(j * Math.PI / 4) * rr); } ctx.closePath(); ctx.fill(); }
      else if (p.s) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, 7); ctx.fill(); } else ctx.fillRect(-p.w / 2, -p.h / 2 * Math.abs(Math.cos(p.r * 2)), p.w, p.h * Math.abs(Math.cos(p.r * 2)) + 1);
      ctx.restore();
    });
    if (k < 3400) requestAnimationFrame(f); else ctx.clearRect(0, 0, W, H);
  })(t0);
}
/* Konfetti nach Feier-Stufe (0 Basis · 1 Kirsch-Kick · 2 Lila-Welle · 3 Gold-Krone) für Theke und Kunden-Handy.
   Ein Canvas, ein rAF, endet von selbst. at = Startpunkt als Anteil der Fläche, k = Teilchen-Faktor (Handy kleiner) */
const FX_PAL = [['#D91E3A', '#FFBDD5', '#FFF8EC', '#FF5C7A'], ['#D91E3A', '#FFBDD5', '#FFDC45', '#FFF8EC', '#6236E8', '#FF5C7A'], ['#6236E8', '#9C7BFF', '#FFDC45', '#FFF8EC', '#FFBDD5', '#BDF5D0'], ['#FFE58A', '#F5A623', '#FFF6C9', '#B97A12', '#FFFFFF', '#FFDC45']];
/* Rückseite des Papiers etwas dunkler: Konfetti wirkt beim Drehen wie echtes, zweiseitiges Papier */
const fxDark = (h) => { const n = parseInt(h.slice(1), 16); return `rgb(${(n >> 16) * .62 | 0},${(n >> 8 & 255) * .62 | 0},${(n & 255) * .62 | 0})`; };
function fxBurst(cv, tier, at, k = 1, opt = {}) {
  if (RM() || !cv || !cv.getContext) return;
  const ctx = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
  cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const low = (navigator.hardwareConcurrency || 8) <= 4 ? .5 : 1, N = Math.round([28, 90, 160, 260][tier] * k * low), col = FX_PAL[tier], dk = col.map(fxDark), P = [];
  const cx = (at ? at.x : .5) * W, cy = (at ? at.y : .42) * H, sp = Math.max(.6, Math.min(1.4, Math.max(W, H) / 700));
  /* z = Tiefe (Größe, Fallgeschwindigkeit, Pendeln) – vorne große, schnelle Schnipsel, hinten kleine, langsame */
  const mk = (x, y, ang, v, sh) => { const z = .55 + Math.random() * .75, ci = (Math.random() * col.length) | 0; P.push({ x, y, vx: Math.cos(ang) * v * sp, vy: Math.sin(ang) * v * sp, r: Math.random() * 6.28, vr: (Math.random() - .5) * .3, w: (5 + Math.random() * 7) * z, h: (3 + Math.random() * 5) * z, z, c: col[ci], d: dk[ci], s: sh[(Math.random() * sh.length) | 0], o: 1, t: Math.random() * 6.28, ph: Math.random() * 6.28, sw: .6 + Math.random() * .9 }); };
  const T = [], paper = { rect: 1, ribbon: 1, star: 1, spark: 1 };
  if (tier === 0) for (let i = 0; i < N; i++) mk(cx, cy, (i / N) * 6.28, 3 + Math.random() * 3.5, ['dot', 'star', 'spark']);
  if (tier >= 1) { const n = tier === 1 ? N : Math.round(N * .4); for (let i = 0; i < n; i++) mk(cx, cy, -Math.PI / 2 + (Math.random() - .5) * 2.3, 7 + Math.random() * 11, ['rect', 'rect', 'ribbon', 'dot']); }
  if (tier >= 2) T.push(setTimeout(() => { const n = Math.round(N * .35); for (let i = 0; i < n; i++) { const L = i % 2 === 0; mk(L ? 0 : W, H * .85, -Math.PI / 2 + (L ? .55 : -.55) + (Math.random() - .5) * .5, 12 + Math.random() * 9, ['rect', 'star', 'ribbon']); } }, 180));
  if (tier === 3) T.push(setTimeout(() => { const n = Math.round(N * .3); for (let i = 0; i < n; i++) mk(Math.random() * W, -20 - Math.random() * H * .4, Math.PI / 2, 1 + Math.random() * 2, ['spark', 'spark', 'star', 'ribbon']); }, 520));
  /* Kunden-Handy: sanfter Regen über die ganze Breite, je Stufe dichter – fühlt sich an wie „für mich“ */
  if (opt.rain && tier >= 1) T.push(setTimeout(() => { const n = Math.round([0, 26, 46, 70][tier] * low); for (let i = 0; i < n; i++) mk(Math.random() * W, -12 - Math.random() * H * .5, Math.PI / 2, .5 + Math.random() * 1.5, tier === 3 ? ['spark', 'star', 'rect', 'ribbon'] : ['rect', 'rect', 'ribbon', 'star']); }, 380));
  const t0 = performance.now(), fade = 1600 + tier * 300 + (opt.rain ? 1400 : 0);
  (function f(now) {
    if (!cv.isConnected) { T.forEach(clearTimeout); return; }
    const e = now - t0; ctx.clearRect(0, 0, W, H); let any = false;
    for (const p of P) {
      p.vy += .26 * sp; p.vx *= .985; p.vy *= .985; p.t += .12; p.r += p.vr;
      /* Papier: nach dem Scheitel Luftwiderstand (Endgeschwindigkeit je Tiefe) und seitliches Pendeln */
      if (paper[p.s] && p.vy > 0) { p.vy = Math.min(p.vy, (1.1 + p.z * 1.6) * sp); p.vx += Math.sin(p.t * .45 + p.ph) * .09 * p.sw; p.vr *= .99; }
      p.x += p.vx; p.y += p.vy;
      if (e > fade) p.o = Math.max(0, p.o - .02);
      if (p.o <= 0 || p.y > H + 40) continue; any = true;
      const fl = Math.cos(p.t);
      ctx.save(); ctx.globalAlpha = p.o; ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = fl < 0 ? p.d : p.c;
      if (p.s === 'rect') { ctx.scale(1, fl || .01); ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
      else if (p.s === 'dot') { ctx.beginPath(); ctx.arc(0, 0, p.h * .6, 0, 6.28); ctx.fill(); }
      else if (p.s === 'ribbon') { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 2.4 * p.z; ctx.lineCap = 'round'; ctx.beginPath(); for (let j = 0; j < 5; j++) ctx.lineTo((j * 4 - 8) * p.z, Math.sin(p.t + j) * 4 * p.z); ctx.stroke(); }
      else if (p.s === 'star') { ctx.scale(fl * .4 + .6, 1); ctx.beginPath(); for (let j = 0; j < 10; j++) { const rr = j % 2 ? p.w * .38 : p.w * .9, a = j * Math.PI / 5; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
      else { const q = p.w * .75 * (.7 + .3 * Math.sin(p.t * 2)); ctx.fillStyle = p.c; ctx.beginPath(); ctx.moveTo(0, -q); ctx.quadraticCurveTo(0, 0, q * .42, 0); ctx.quadraticCurveTo(0, 0, 0, q); ctx.quadraticCurveTo(0, 0, -q * .42, 0); ctx.quadraticCurveTo(0, 0, 0, -q); ctx.fill(); }   /* Funkeln (4-zackig) */
      ctx.restore();
    }
    if (any || e < 1200) requestAnimationFrame(f); else ctx.clearRect(0, 0, W, H);
  })(t0);
}
let celeT = 0, celeDone = null;
function celebrate(kind, fromEl, next, nm) {
  const c = $('#cele'), host = [$('#dlgAuth')].find((d) => d.open) || document.body;
  host.appendChild(c);
  const r = fromEl ? fromEl.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
  const pc = (v, m) => Math.max(0, Math.min(100, v / m * 100)).toFixed(1) + '%'; /* Knopf kann unter dem Bildrand liegen – der Kreis muss trotzdem alles aufdecken */
  c.style.setProperty('--cx', pc(r.left + r.width / 2, innerWidth)); c.style.setProperty('--cy', pc(r.top + r.height / 2, innerHeight));
  const name = nm || meName(), m = me();
  const T = {
    login: ['Erfolgreich angemeldet', 'Willkommen zurück' + (name ? ', ' + name : '') + '!', 'Deine Stempelkarte steht bei ' + m.stamps + ' von ' + S.settings.stampsReq + '.', 'Zu meinem Bereich'],
    reg: ['Club-Karte erstellt', 'Willkommen' + (name ? ', ' + name : '') + '!', 'Deine Karte liegt unter „Ich“. Zeig sie an der Theke – deine ersten ' + S.settings.welc + ' Einkäufe bringen je ' + eTag(PROMO_VAL) + ' fürs nächste Mal.', 'Zu meiner Karte']
  }[kind];
  $('#celeKick').textContent = T[0]; $('#celeH').textContent = T[1]; $('#celeP').textContent = T[2]; $('#celeGo span').textContent = T[3]; celeExtras(kind);
  c.hidden = false; void c.offsetWidth; c.classList.add('on');
  buzz([18, 60, 28]); /* H4: respektiert den Haptik-Schalter */
  setTimeout(() => confetti($('#celeFx')), RM() ? 0 : 950);
  setTimeout(() => { if (!c.hidden) $('#celeGo').focus({ preventScroll: true }); }, RM() ? 50 : 1500);
  celeDone = (mode) => {
    clearTimeout(celeT); celeDone = null; c.classList.remove('auto');
    setTimeout(() => { c.classList.remove('on'); c.hidden = true; document.body.appendChild(c); }, 40);
    const cb0 = next || afterAuth || (() => Pager.go(4)); afterAuth = null;
    /* §93: „QR-Code zeigen“ → Karte und Club-Pass sofort, ohne Tour (die gibt es jederzeit unter „Ich“ → Kurze Tour) */
    const cb = mode === 'qr' ? () => { afterAuth = null; Pager.go(4); setTimeout(() => afterGate(() => CScan.show()), RM() ? 0 : 360); } : kind === 'reg' || kind === 'login' ? () => { cb0(); tourAuto(); } : cb0; /* §48: Tour automatisch – einmal je Konto und Gerät, egal ob neu oder Mitglied */
    closeDlg($('#dlgAuth')); Liq.stop(); setTimeout(cb, 260);
  };
  /* §50: Auto-Weiter sichtbar als Balken im Button; neu im Club bekommt mehr Zeit zum Staunen, Berühren hält an */
  const auto = RM() ? 4000 : kind === 'reg' ? 9000 : 5200;
  c.style.setProperty('--auto', auto + 'ms'); c.classList.remove('auto'); void c.offsetWidth; c.classList.add('auto');
  c.onpointerdown = (e) => { if (e.target.closest('#celeGo, #celeQr')) return; clearTimeout(celeT); c.classList.remove('auto'); };
  celeT = setTimeout(() => celeDone && celeDone(), auto);
}
