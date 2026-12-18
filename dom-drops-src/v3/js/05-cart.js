/* ==========================================================================
   MERKLISTE · Standort · Anmeldung (Abholsystem entfernt, Archiv: dom-drops-src/archiv/abholsystem-v3)
   ========================================================================== */
/* ---------- Favoriten ---------- */
function renderFav() {
  const list = S.favs.map(prod).filter((p) => p && p.active);
  $('#favBody').innerHTML = list.length ? `<div class="lines">${list.map((p) => `<div class="li"><span class="li-art" style="background:${p.color}">${ART.product(p, { plain: true })}</span><button class="li-t" type="button" data-open="${p.id}" style="text-align:left"><b>${esc(p.name)}</b><small>${eur(p.priceInCents)} · ${avail(p.id) > 0 ? 'verfügbar' : 'ausverkauft'}</small></button><span class="li-act"><button class="mini-b" type="button" data-fav="${p.id}" aria-label="${esc(p.name)} von der Merkliste nehmen">${ICON.trash}</button></span></div>`).join('')}</div>` : '<div class="emp">Noch nichts gemerkt – tippe im Sortiment auf das Herz.<button class="btn btn-sm btn-p" type="button" data-go="sortiment">Zum Sortiment</button></div>';
  $('#favFoot').innerHTML = list.length ? `<p class="fav-n">${ICON.store}Zeig die Liste im Laden – oder hol dir die Sachen selbst aus dem Regal. Ungefähr ${eur(list.reduce((a, p) => a + p.priceInCents + p.depositInCents, 0))} inkl. Pfand.</p>` : '';
}

/* ---------- Standort ---------- */
function renderLoc() {
  const set = S.settings;
  $('#locBody').innerHTML = `<div class="map"><svg viewBox="0 0 480 400" role="img" aria-label="Illustration: Sömmerda Drinks, der Laden"><rect width="480" height="400" fill="#FFF8EC"/>
    <path d="M0 300C80 290 120 330 200 320S330 270 480 300V400H0Z" fill="#BDF5D0"/>
    <g stroke="#220E18" stroke-width="2.4"><rect x="120" y="140" width="240" height="170" rx="14" fill="#FFD9E6"/><path d="M104 152L240 84L376 152Z" fill="#D91E3A" stroke-linejoin="round"/>
    <rect x="150" y="238" width="64" height="72" rx="8" fill="#FFF8EC"/><rect x="246" y="240" width="88" height="50" rx="8" fill="#BFE3FF"/></g>
    <rect x="146" y="190" width="188" height="34" rx="9" fill="#220E18"/>
    <text x="240" y="215" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="20" fill="#FFF8EC" letter-spacing="1.4">SÖMMERDA DRINKS</text>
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
  const path = () => $('#liqPath'), gloss = () => $('#liqGloss'), back = () => $('#liqBack');
  function relax(i, l, r, forcing, dt) { const lap = l + r - 2 * X[i]; const force = forcing - 70 * X[i] + 210 * lap; V[i] += (force - 10.5 * V[i]) * dt; X[i] += V[i] * dt; }
  function step(t, dt) {
    const k = t - swT, push = k >= 0 && k < 900 ? -dir * 1500 * Math.pow(Math.sin(Math.PI * k / 900), 2) : 0;
    for (let i = 0; i < N; i++) { const y = i / (N - 1), prof = Math.sin(Math.PI * y); const breathe = 26 * Math.sin(t / 900 + y * 5.2) + 14 * Math.sin(t / 1400 - y * 8.3); relax(i, i ? X[i - 1] : 0, i < N - 1 ? X[i + 1] : 0, push * prof + breathe * prof, dt); }
    X[0] = X[N - 1] = 0;
  }
  function smooth(pts) { let d = ''; for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; d += 'Q' + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1) + ' ' + mx.toFixed(1) + ' ' + my.toFixed(1); } const e = pts[pts.length - 1]; return d + 'L' + e[0].toFixed(1) + ' ' + e[1].toFixed(1); }
  let glossSet = '', mobB = -1;
  function drawDesk() {
    let sum = 0; for (let i = 0; i < N; i++) sum += Math.abs(V[i]);
    const moving = Math.min(1, sum / 400); inner += (innerT - inner) * .08;
    const wL = Math.max(moving, inner > 0 ? inner : 0), wR = Math.max(moving, inner < 0 ? -inner : 0), R = [], L = [];
    for (let i = 0; i < N; i++) { const y = i / (N - 1) * 100, s = Math.sin(Math.PI * y / 100), Sv = Math.sin(y / 100 * Math.PI * 2) * 3.2 * s; R.push([120 + (X[i] / 4.5) * wR + Sv * Math.max(0, -inner), y]); L.push([20 + (X[i] / 4.5) * wL + Sv * Math.max(0, inner), y]); }
    let d = 'M' + R[0][0].toFixed(2) + ' 0' + smooth(R); const Lr = L.slice().reverse(); d += 'L' + Lr[0][0].toFixed(2) + ' 100' + smooth(Lr) + 'Z';
    path().setAttribute('d', d);
    /* hintere Welle: folgt der vorderen mit Verzögerung und eigener Atmung, ragt ein paar Einheiten hinaus */
    const t = performance.now(), B = [], C = [];
    for (let i = 0; i < N; i += 2) { const y = i / (N - 1) * 100, s = Math.sin(Math.PI * y / 100), w = 2.6 * s * Math.sin(t / 820 + y / 13); B.push([R[i][0] + (3.2 + w) * s * (innerT > 0 ? 0 : 1) + (X[i] / 9) * wR, y]); C.push([L[i][0] - (3.2 - w) * s * (innerT > 0 ? 1 : 0) + (X[i] / 9) * wL, y]); }
    B.push(R[N - 1]); C.push(L[N - 1]); const Cr = C.reverse();
    back().setAttribute('d', 'M' + B[0][0].toFixed(1) + ' 0' + smooth(B) + 'L' + Cr[0][0].toFixed(1) + ' 100' + smooth(Cr) + 'Z'); if (glossSet !== 'd') { glossSet = 'd'; gloss().setAttribute('d', 'M20 0H120V46C92 58 52 30 20 44Z'); }
  }
  function drawMob(b) {
    const pts = [], t = performance.now();
    for (let i = 0; i < N; i++) { const x = 140 - i / (N - 1) * 140; pts.push([x, b + X[i] / 6 + Math.sin(x / 140 * Math.PI * 2.2 + t / 1500) * 3.4]); }
    path().setAttribute('d', 'M0 0H140V' + pts[0][1].toFixed(2) + smooth(pts) + 'Z');
    const bk = []; for (let i = 0; i < N; i += 2) { const x = 140 - i / (N - 1) * 140; bk.push([x, b + 5 + X[i] / 9 + Math.sin(x / 140 * Math.PI * 3.1 - t / 1100) * 3]); } bk.push([0, bk[bk.length - 1][1]]);
    back().setAttribute('d', 'M0 0H140V' + bk[0][1].toFixed(1) + smooth(bk) + 'Z');
    if (glossSet !== 'm' || mobB !== b) { glossSet = 'm'; mobB = b; gloss().setAttribute('d', 'M0 0H140V' + (b * .5).toFixed(1) + 'C100 ' + (b * .72).toFixed(1) + ' 40 ' + (b * .32).toFixed(1) + ' 0 ' + (b * .56).toFixed(1) + 'Z'); }
  }
  function frame(t) {
    const svg = $('#liqSvg'); if (!svg) return;
    if (!last) last = t; acc += Math.min(64, t - last); last = t;
    while (acc >= 1000 / 120) { step(t - acc, 1 / 120); acc -= 1000 / 120; }
    if (desk()) drawDesk(); else { const H = svg.getBoundingClientRect().height || 1; drawMob(Math.max(50, (H - 18) / H * 100)); }
    if (running && !RM() && !document.hidden) raf = requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', () => { if (running && !document.hidden && !RM()) { last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); } });
  return {
    start() { innerT = inner = $('#authShell').dataset.mode === 'reg' ? -1 : 1; running = true; last = 0; cancelAnimationFrame(raf); if (RM()) { X.fill(0); frame(performance.now()); } else raf = requestAnimationFrame(frame); },
    stop() { running = false; cancelAnimationFrame(raf); },
    kick(d) { dir = d; swT = performance.now(); innerT = $('#authShell').dataset.mode === 'reg' ? -1 : 1; if (RM()) { inner = innerT; frame(performance.now()); } else if (desk()) setTimeout(() => drops($('#authShell'), innerT < 0 ? 'l' : 'r'), 260); },
    redraw() { frame(performance.now()); }
  };
})();
/* Spritzer wie beim echten Schwappen: kleine Tropfen fliegen von der Kante und fallen (WAAPI, nur transform/opacity) */
function drops(host, side, n) {
  if (!host || RM() || !host.animate) return;
  const r = host.getBoundingClientRect(), N = n || (FX.tier() === 'low' ? 6 : 14), frag = document.createDocumentFragment(), els = [];
  for (let i = 0; i < N; i++) {
    const e = document.createElement('i'), s = 6 + Math.random() * 14;
    e.className = 'liq-drop'; e.style.width = e.style.height = s.toFixed(0) + 'px';
    let x, y, vx, vy;
    if (side === 'u') { x = Math.random() * r.width; y = r.height * (.45 + Math.random() * .2); vx = (Math.random() - .5) * 160; vy = -(180 + Math.random() * 260); }
    else { const L = side === 'l'; x = r.width * (L ? .5 : .5) + (Math.random() - .5) * 30; y = r.height * (.15 + Math.random() * .7); vx = (L ? -1 : 1) * (90 + Math.random() * 220); vy = -(60 + Math.random() * 200); }
    e.style.left = x.toFixed(0) + 'px'; e.style.top = y.toFixed(0) + 'px'; frag.appendChild(e); els.push([e, vx, vy, s]);
  }
  host.appendChild(frag);
  els.forEach(([e, vx, vy], i) => {
    const T = .75 + Math.random() * .35, g = 900, kf = [];
    for (let k = 0; k <= 6; k++) { const t = T * k / 6; kf.push({ transform: `translate3d(${(vx * t).toFixed(1)}px,${(vy * t + g * t * t / 2).toFixed(1)}px,0) scale(${(1 - .7 * k / 6).toFixed(2)})`, opacity: k === 6 ? 0 : 1 }); }
    e.animate(kf, { duration: T * 1000, delay: i * 14, easing: 'linear', fill: 'both' }).onfinish = () => e.remove();
  });
}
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
    else if (k < D1 + D2) { if (!swapped) { swapped = true; mid(); drops($('#authShell'), 'u'); } p.setAttribute('d', 'M0 0L100 0' + wave(118 - ease((k - D1) / D2) * 136, -7, k, true) + 'Z'); }
    else { svg.classList.remove('on'); p.setAttribute('d', ''); return; }
    requestAnimationFrame(stp);
  })(t0);
}
const MHEAD = { login: ['Nur übers Insta-Video', '100 Coins warten.'], reg: ['Schritt 2 von 2', 'Fast drin.'] };
let afterAuth = null;
function applyMode(m) {
  const sh = $('#authShell'); sh.dataset.mode = m;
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
/* Anmeldung läuft über den Türsteher (05d-gate.js): ohne fertiges Konto kein Zutritt */
function openAuth(mode, then) { afterAuth = then || null; Gate.show('login'); }
async function hash(pw, salt) {
  try { if (crypto && crypto.subtle) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pw)); return 'sha256:' + Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join(''); } } catch (e) { /* Fallback */ }
  let h = 2166136261; const s = salt + ':' + pw; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return 'fnv:' + (h >>> 0).toString(16);
}
function fail(errEl, btn, msg, field) {
  errEl.textContent = msg; if (btn && !RM()) { btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake'); }
  $$('[aria-invalid]', errEl.closest('form')).forEach((x) => x.removeAttribute('aria-invalid'));
  if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
}
const busyBtn = (b, v) => { b.disabled = v; b.classList.toggle('busy', v); };
async function doLogin(e) {
  e.preventDefault(); const err = $('#liErr'), b = e.target.querySelector('[type=submit]'); err.textContent = '';
  const mail = $('#liMail').value.trim().toLowerCase(), pw = $('#liPw').value;
  if (!MAIL.test(mail)) return fail(err, b, 'Bitte deine E-Mail-Adresse eingeben.', $('#liMail'));
  if (!pw) return fail(err, b, 'Bitte dein Passwort eingeben.', $('#liPw'));
  busyBtn(b, true);
  const u = S.users.find((x) => x.email === mail), ok = u && (await hash(pw, u.salt)) === u.hash;
  await new Promise((r) => setTimeout(r, 350)); busyBtn(b, false);
  if (!ok) return fail(err, b, 'E-Mail oder Passwort stimmt nicht. Noch kein Konto? Registriere dich in 30 Sekunden.', $('#liPw'));
  S.session = u.id; $('#liPw').value = ''; commit('user'); celebrate('login', b, null, first(u.name));
}
async function doReg(e) {
  e.preventDefault(); const err = $('#rgErr'), b = e.target.querySelector('[type=submit]'); err.textContent = '';
  const name = $('#rgName').value.trim(), mail = $('#rgMail').value.trim().toLowerCase(), tel = $('#rgTel').value.trim(), pw = $('#rgPw').value;
  if (name.length < 2) return fail(err, b, 'Bitte deinen Namen eingeben.', $('#rgName'));
  if (!MAIL.test(mail)) return fail(err, b, 'Prüf deine E-Mail-Adresse (z. B. name@beispiel.de).', $('#rgMail'));
  if (tel && !/^\+?[0-9][0-9 ()/.-]{5,19}$/.test(tel)) return fail(err, b, 'Die Handynummer sieht nicht gültig aus (z. B. +49 151 2345678).', $('#rgTel'));
  if (pw.length < 8) return fail(err, b, 'Das Passwort braucht mindestens 8 Zeichen.', $('#rgPw'));
  if (!$('#rgPriv').checked) return fail(err, b, 'Bitte bestätige den Demo-Hinweis.', $('#rgPriv'));
  if (S.users.some((u) => u.email === mail)) return fail(err, b, 'Für diese E-Mail gibt es schon ein Konto. Melde dich einfach an.', $('#rgMail'));
  busyBtn(b, true);
  const salt = Math.random().toString(36).slice(2, 10), u = { id: 'u-' + Date.now().toString(36), name, email: mail, phone: tel, salt, hash: await hash(pw, salt), createdAt: Date.now() };
  await new Promise((r) => setTimeout(r, 400)); busyBtn(b, false);
  S.users.push(u); S.session = u.id; commit('user', 'club');
  $('#rgPw').value = ''; e.target.reset(); pwMeter();
  celebrate('reg', b, null, first(name));
}
async function demoLogin(btn) {
  delete $('#dlgAuth').dataset.lock; $('#app').inert = false; if (SBC.session) SBC.logout();
  /* App wieder beleben: solange die Tür zu war, ruhten alle Animationen dahinter (gate-on) */
  document.documentElement.classList.remove('gate-on'); if (XMAS.sync) XMAS.sync();
  /* Vorführmodus nach echtem Konto auf diesem Gerät: wieder Demo-Profil Darius mit Demo-Punkten */
  if (S.me !== 'c-darius') { S.me = 'c-darius'; S.kk = {}; kkInit(S); S.wk = {}; wkInit(S); invalidateCust(); }
  let u = S.users.find((x) => x.email === 'demo@soemmerda-drinks.example');
  if (!u) { const salt = 'demo'; u = { id: 'u-demo', name: 'Darius', email: 'demo@soemmerda-drinks.example', phone: '', salt, hash: await hash('domdrops-demo', salt), createdAt: Date.now() - 400 * DAY }; S.users.push(u); }
  S.session = u.id; commit('user', 'club'); celebrate('login', btn, null, 'Darius');
  /* vorgemerkter Promocode aus der Tür (Vorführmodus: nur auf diesem Gerät) */
  Promo.redeemPending().then((r) => { if (r && r.ok) { S.kk.pop = (S.kk.pop || 0) + r.coins; setTimeout(() => toast('+' + r.coins + ' Coins · Code ' + r.code, 'star'), 600); } else if (r && r.reason !== 'app_only') setTimeout(() => toast('Promocode: ' + Promo.why(r.reason), 'info'), 900); });
}
function pwMeter() {
  const v = $('#rgPw').value; let s = 0;
  if (v.length >= 8) s++; if (v.length >= 12) s++; if (/[a-z]/.test(v) && /[A-Z]/.test(v)) s++; if (/\d/.test(v)) s++; if (/[^A-Za-z0-9]/.test(v)) s++;
  const lv = v.length < 8 ? 0 : s <= 2 ? 1 : s === 3 ? 2 : s === 4 ? 3 : 4;
  const C = ['#D91E3A', '#D91E3A', '#F2A93B', '#7ED957', '#1FB264'], T = [v ? 'Noch zu kurz (mind. 8 Zeichen)' : '', 'Schwach', 'Okay', 'Gut', 'Stark'];
  const bar = $('#pwBar'); bar.style.width = (v ? Math.max(12, lv * 25) : 0) + '%'; bar.style.backgroundColor = C[lv]; $('#pwHint').textContent = T[lv];
}
/* Münze einmal auf eine kleine Leinwand malen und dann nur noch kopieren */
let coinCv = null;
function coinSprite() {
  if (coinCv) return coinCv;
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 64; x.translate(32, 32);
  const g = x.createRadialGradient(-10, -12, 2, 0, 0, 32); g.addColorStop(0, '#FFF6C8'); g.addColorStop(.4, '#FFD43B'); g.addColorStop(.8, '#E9A300'); g.addColorStop(1, '#A86A00');
  x.fillStyle = g; x.beginPath(); x.arc(0, 0, 30.5, 0, 7); x.fill(); x.lineWidth = 1.4; x.strokeStyle = '#8A5600'; x.stroke();
  x.fillStyle = '#FFC21A'; x.beginPath(); x.arc(0, 0, 22, 0, 7); x.fill(); x.strokeStyle = '#B47A00'; x.stroke();
  x.fillStyle = '#E09400'; x.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 6 : 13.5, a = -Math.PI / 2 + j * Math.PI / 5; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill();
  x.fillStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.ellipse(-9, -14, 9, 3.6, -.5, 0, 7); x.fill();
  return (coinCv = c);
}
function confetti(cv, caps) {
  if (RM() || !cv.getContext) return;
  const ctx = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
  cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
  const COL = ['#D91E3A', '#6236E8', '#FFFFFF', '#FFDC45', '#BDF5D0', '#FF5C7A'], P = [], n = Math.min(170, Math.round(W * H / 5200));
  const coin = caps ? coinSprite() : null;
  if (caps) for (let i = 0; i < 46; i++) P.push({ x: Math.random() * W, y: -30 - Math.random() * H * .7, vx: (Math.random() - .5) * 2, vy: 2 + Math.random() * 4, w: 15 + Math.random() * 11, h: 0, r: Math.random() * 6, vr: (Math.random() - .5) * .25, fl: Math.random() * 6, vf: .08 + Math.random() * .14, o: 1, cap: true });
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.2, v = 7 + Math.random() * 11; P.push({ x: W / 2 + (Math.random() - .5) * 40, y: H * .42, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 5 + Math.random() * 7, h: 8 + Math.random() * 10, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: COL[i % COL.length], o: 1, s: i % 4 === 0, st: i % 7 === 0 }); }
  const t0 = performance.now();
  (function f(now) {
    const k = now - t0; ctx.clearRect(0, 0, W, H);
    P.forEach((p) => {
      p.vy += .32; p.vx *= .985; p.vy *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr; if (k > 1800) p.o = Math.max(0, p.o - .025);
      ctx.save(); ctx.globalAlpha = p.o; ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
      if (p.cap) { p.fl += p.vf; ctx.rotate(-p.r * .8); const sx = Math.cos(p.fl); ctx.scale(Math.abs(sx) < .08 ? .08 : sx, 1); ctx.drawImage(coin, -p.w, -p.w, p.w * 2, p.w * 2); }
      else if (p.st) { ctx.beginPath(); for (let j = 0; j < 8; j++) { const rr = j % 2 ? p.w * .35 : p.w; ctx.lineTo(Math.cos(j * Math.PI / 4) * rr, Math.sin(j * Math.PI / 4) * rr); } ctx.closePath(); ctx.fill(); }
      else if (p.s) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, 7); ctx.fill(); } else ctx.fillRect(-p.w / 2, -p.h / 2 * Math.abs(Math.cos(p.r * 2)), p.w, p.h * Math.abs(Math.cos(p.r * 2)) + 1);
      ctx.restore();
    });
    if (k < 3400) requestAnimationFrame(f); else ctx.clearRect(0, 0, W, H);
  })(t0);
}
let celeT = 0, celeDone = null;
function celebrate(kind, fromEl, next, nm, x) {
  const c = $('#cele'), host = [$('#dlgAuth')].find((d) => d.open) || document.body;
  host.appendChild(c);
  const r = fromEl ? fromEl.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
  c.style.setProperty('--cx', ((r.left + r.width / 2) / innerWidth * 100).toFixed(1) + '%'); c.style.setProperty('--cy', ((r.top + r.height / 2) / innerHeight * 100).toFixed(1) + '%');
  const name = nm || meName(), m = me();
  const pc = x && x.promo && x.promo.coins ? x.promo : null, ib = x && x.intro && x.intro.coins ? x.intro : null, tot = 100 + (pc ? pc.coins : 0) + (ib ? ib.coins : 0);
  const kkTxt = (ib || pc ? ['100 Start-Coins aus dem Instagram-Video'].concat(ib ? ['+ ' + ib.coins + ' Einführungsbonus (Platz ' + ib.slot + ' von ' + ib.slots + ')'] : [], pc ? ['+ ' + pc.coins + ' vom Code ' + pc.code] : []).join(' ') : 'Deine Start-Coins aus dem Instagram-Video');
  const T = {
    login: ['Erfolgreich angemeldet', 'Willkommen zurück' + (name ? ', ' + name : '') + '!', 'Deine Stempelkarte steht bei ' + m.stamps + ' von ' + S.settings.stampsReq + '.', 'Zu meinem Bereich'],
    kk100: [(ib ? 'Gründer #' + ib.slot + ' · ' : '') + 'Willkommen im Club' + (name ? ', ' + name : ''), '+' + tot, kkTxt + ' liegen auf deiner Club-Karte' + (x && x.card ? ' Nr. ' + x.card : '') + '. ' + (tot < 300 ? 'Noch ' + (300 - tot) + ' bis zum Gratis-Drink – sammeln geht an der Theke.' : 'Reicht schon für den Gratis-Drink!'), 'Rein in den Club'],
    kkUsed: ['Nummer bestätigt', 'Drin' + (name ? ', ' + name : '') + '!', 'Für diese Nummer gab’s den Startbonus schon einmal. Coins sammelst du ab jetzt beim Einkauf im Laden.', 'Rein in den Club'],
    reg: ['Club-Karte erstellt', 'Willkommen, Krieger' + (name ? ' ' + name : '') + '!', 'Deine Karte liegt unter „Ich“. Zeig sie an der Theke – ab dem 1. Stempel gehen die Challenges auf.', 'Zu meiner Karte']
  }[kind];
  $('#celeKick').textContent = T[0]; $('#celeH').textContent = T[1]; $('#celeP').textContent = T[2]; $('#celeGo span').textContent = T[3];
  c.hidden = false; void c.offsetWidth; c.classList.add('on'); c.classList.toggle('kk', kind === 'kk100');
  if (kind === 'kk100' && !RM()) { const h = $('#celeH'), t0 = performance.now() + 950; h.textContent = '+0'; (function cnt(now) { const k = Math.min(1, Math.max(0, (now - t0) / 1300)); h.textContent = '+' + Math.round(tot * (1 - Math.pow(1 - k, 3))); if (k < 1 && !c.hidden) requestAnimationFrame(cnt); })(performance.now()); }
  buzz([18, 60, 28]); /* H4: respektiert den Haptik-Schalter */
  setTimeout(() => confetti($('#celeFx'), kind === 'kk100'), RM() ? 0 : 950);
  /* sobald die Feier den Bildschirm ganz bedeckt: Tür darunter ruht (Welle, Perlen, Münzen) – Desktop-Messung: 30 → 60 fps im Münzregen */
  const sh = $('#authShell'); if (host !== document.body && sh) setTimeout(() => { if (c.classList.contains('on')) { sh.style.visibility = 'hidden'; Liq.stop(); } }, RM() ? 0 : 960);
  setTimeout(() => { if (!c.hidden) $('#celeGo').focus({ preventScroll: true }); }, RM() ? 50 : 1500);
  celeDone = () => {
    clearTimeout(celeT); celeDone = null;
    if (sh) setTimeout(() => { sh.style.visibility = ''; }, 300);
    setTimeout(() => { c.classList.remove('on'); c.hidden = true; document.body.appendChild(c); }, 40);
    const cb = next || afterAuth || (() => Pager.go(4)); afterAuth = null;
    closeDlg($('#dlgAuth')); Liq.stop(); setTimeout(() => { cb(); if (Onb.should()) setTimeout(Onb.open, RM() ? 0 : 520); }, 260);
  };
  celeT = setTimeout(() => celeDone && celeDone(), kind === 'kk100' || kind === 'kkUsed' ? 9000 : RM() ? 2600 : 4100);
}
