/* ==========================================================================
   WINTERZAUBER · Advent, Schnee und Lichter (saisonal, nach Datum Europe/Berlin)
   - Schneefall über der Kunden-App (nicht im Händlerbereich), reagiert auf Wischen
   - Lichterkette am Header, Schneehaube auf der Navigation
   - Adventskranz-Karte auf „Entdecken“ (Kerzen nach Datum) + Adventskalender
   - Kalender-Kronkorken sind Demo und nur auf diesem Gerät gespeichert. Vapes nie.
   Abschaltbar im Profil („Winterzauber“) und aus bei „Weniger Bewegung“.
   ========================================================================== */
const XMAS = (() => {
  const DN = (y, m, d) => Date.UTC(y, m - 1, d) / 864e5;
  /* Advent: 4. Advent = letzter Sonntag vor dem 25.12. (fällt der 24. auf Sonntag, ist er selbst der 4. Advent) */
  function season(iso = todayISO()) {
    const [y, m, d] = iso.split('-').map(Number), t = DN(y, m, d), e24 = DN(y, 12, 24);
    const a4 = e24 - new Date(e24 * 864e5).getUTCDay(), a1 = a4 - 21;
    const adv = t >= a1 && t <= e24 ? Math.min(4, Math.floor((t - a1) / 7) + 1) : 0;
    const ph = t >= a1 && t < e24 ? 'advent' : t === e24 ? 'eve' : m === 12 && d <= 26 ? 'xmas' : null;
    const winter = m === 12 || m <= 2 || (m === 11 && t >= a1);
    return { y, m, d, adv, toEve: e24 - t, ph, winter, cal: m === 12 && d <= 24, advDate: (n) => new Date((a1 + (n - 1) * 7) * 864e5).getUTCDate() + '.' + (new Date((a1 + (n - 1) * 7) * 864e5).getUTCMonth() + 1) + '.' };
  }
  const on = () => season().winter && !S.ui.xmOff;

  /* ---------- Schnee über der App ---------- */
  let cv = null, cx = null, W = 0, H = 0, DPR = 1, F = [], B = [], wind = 0, run = false, last = 0, slow = 0, lim = 0;
  function mk() {
    const z = Math.random(), cr = Math.random() < .18;
    return { x: Math.random() * W, y: Math.random() * H - H, z, r: cr ? 3 + z * 3.5 : .9 + z * 2.2, v: 14 + z * 46, p: Math.random() * 6.28, cr, rot: Math.random() * 6.28, rs: (Math.random() - .5) * 1.2 };
  }
  function size() { if (!cv) return; DPR = Math.min(1.5, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0); lim = Math.round(Math.min(70, W * H / 9000)); while (F.length < lim) { const f = mk(); f.y = Math.random() * H; F.push(f); } F.length = Math.min(F.length, lim); }
  function crystal(f) {
    cx.save(); cx.translate(f.x, f.y); cx.rotate(f.rot); cx.strokeStyle = 'rgba(120,160,215,.85)'; cx.lineWidth = 1.1; cx.beginPath();
    for (let i = 0; i < 6; i++) { const a = i * 1.0472, c = Math.cos(a), s = Math.sin(a), r = f.r; cx.moveTo(0, 0); cx.lineTo(c * r, s * r); cx.moveTo(c * r * .55 - s * r * .22, s * r * .55 + c * r * .22); cx.lineTo(c * r * .55, s * r * .55); cx.lineTo(c * r * .55 + s * r * .22, s * r * .55 - c * r * .22); }
    cx.stroke(); cx.restore();
  }
  function dot(x, y, r, a) { cx.globalAlpha = a; cx.beginPath(); cx.arc(x, y, r, 0, 6.283); cx.fillStyle = '#FFFFFF'; cx.fill(); cx.strokeStyle = 'rgba(110,145,200,.55)'; cx.lineWidth = .8; cx.stroke(); }
  function frame(now) {
    if (!run) return;
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    if (dt > .034) { if (++slow > 40 && lim > 24) { lim = Math.round(lim * .6); F.length = Math.min(F.length, lim); slow = 0; } } else slow = Math.max(0, slow - 1);
    wind *= Math.exp(-dt * 1.6);
    const breeze = Math.sin(now / 3000) * 10 + wind;
    cx.clearRect(0, 0, W, H);
    for (const f of F) {
      f.y += f.v * dt; f.p += dt * (.7 + f.z); f.x += (breeze * (.35 + f.z) + Math.sin(f.p) * 12 * f.z) * dt; f.rot += f.rs * dt;
      if (f.y > H + 8) { Object.assign(f, mk(), { y: -8 }); } if (f.x > W + 8) f.x = -8; if (f.x < -8) f.x = W + 8;
      if (f.cr) { cx.globalAlpha = .5 + f.z * .45; crystal(f); dot(f.x, f.y, 1.1, .9); } else dot(f.x, f.y, f.r, .55 + f.z * .4);
    }
    for (let i = B.length - 1; i >= 0; i--) {
      const b = B[i]; b.t += dt; b.vx *= Math.exp(-dt * 2.4); b.vy = b.vy * Math.exp(-dt * 2.4) + 60 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      const a = 1 - b.t / b.l; if (a <= 0) { B.splice(i, 1); continue; }
      if (b.g) { cx.globalAlpha = a; cx.fillStyle = '#F2C25A'; cx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2); } else dot(b.x, b.y, b.r, a);
    }
    cx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  function start() { if (run || !cv) return; run = true; cv.hidden = false; last = performance.now(); requestAnimationFrame(frame); }
  function stop() { run = false; if (cv) { cv.hidden = true; cx.clearRect(0, 0, W, H); } }
  function bizOpen() { return !!document.querySelector('dialog.biz[open]'); }
  function sync() { if (on() && !RM() && !document.hidden && !bizOpen()) start(); else stop(); }
  function burst(x, y, n = 26) {
    if (RM() || !run) return;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = 80 + Math.random() * 220; B.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 90, r: 1.2 + Math.random() * 2.4, t: 0, l: .9 + Math.random() * .7, g: Math.random() < .3 }); }
  }

  /* ---------- Dekor: Lichterkette + Schneehaube ---------- */
  const BULB = ['#E8314A', '#F2C25A', '#2FA66A', '#4DA3FF', '#F27AB0'];
  function lights() {
    const hdr = $('#hdr'); if (!hdr || $('#xmLights')) return;
    const n = 15, w = 100 / n; let path = 'M0 2';
    for (let i = 0; i < n; i++) path += ` Q${((i + .5) * w).toFixed(2)} 9 ${((i + 1) * w).toFixed(2)} 2`;
    const el = document.createElement('div'); el.className = 'xm-lights'; el.id = 'xmLights'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<svg viewBox="0 0 100 10" preserveAspectRatio="none"><path d="${path}" fill="none" stroke="#2B3A2A" stroke-width=".5" vector-effect="non-scaling-stroke"/></svg>` +
      Array.from({ length: n }, (_, i) => `<i style="left:${((i + .5) * w).toFixed(2)}%;--b:${BULB[i % 5]};--dl:${(i * 0.37 % 2.2).toFixed(2)}s"></i>`).join('');
    hdr.appendChild(el);
  }

  /* ---------- Adventskranz-Karte ---------- */
  const CANDLES = [[-.72, .15], [.72, .15], [-.38, -.8], [.38, -.8]]; // Reihenfolge des Anzündens (cos, sin) auf der Kranz-Ellipse
  function wreath(lit, all) {
    const cx0 = 60, cy0 = 70, rx = 46, ry = 15, pts = CANDLES.map(([c, s], i) => ({ i, x: cx0 + c * rx, y: cy0 + s * ry * 1.6 })).sort((a, b) => a.y - b.y);
    const berries = Array.from({ length: 14 }, (_, k) => { const a = k / 14 * 6.283 + .2; return `<circle cx="${(cx0 + Math.cos(a) * rx * (k % 2 ? .92 : 1.06)).toFixed(1)}" cy="${(cy0 + Math.sin(a) * ry * (k % 2 ? .8 : 1.2)).toFixed(1)}" r="2.1" fill="#D3243A"/>`; }).join('');
    const candle = (p) => { const L = all || p.i < lit; return `<g class="xm-cd${L ? ' lit' : ''}" data-xm-c="${p.i + 1}" style="--fd:${(p.i * .23).toFixed(2)}s"><rect x="${p.x - 5}" y="${p.y - 30}" width="10" height="30" rx="2" fill="url(#xmCandle)"/><ellipse cx="${p.x}" cy="${p.y - 30}" rx="5" ry="1.6" fill="#F7B9B9"/><path d="M${p.x} ${p.y - 30}v-3" stroke="#2A1A10" stroke-width=".9"/>${L ? `<circle class="xm-glow" cx="${p.x}" cy="${p.y - 37}" r="11" fill="url(#xmGlow)"/><path class="xm-fl" d="M${p.x} ${p.y - 45} C${p.x + 4} ${p.y - 39} ${p.x + 3.4} ${p.y - 33} ${p.x} ${p.y - 33} C${p.x - 3.4} ${p.y - 33} ${p.x - 4} ${p.y - 39} ${p.x} ${p.y - 45}Z" fill="url(#xmFlame)" style="transform-origin:${p.x}px ${p.y - 33}px"/>` : ''}<rect x="${p.x - 9}" y="${p.y - 50}" width="18" height="52" fill="transparent"/></g>`; };
    const back = pts.filter((p) => p.y < cy0), front = pts.filter((p) => p.y >= cy0);
    return `<svg class="xm-wr" viewBox="0 0 120 96" aria-hidden="true"><defs>
      <linearGradient id="xmCandle" x1="0" x2="1"><stop offset="0" stop-color="#8E1426"/><stop offset=".45" stop-color="#E23B4E"/><stop offset="1" stop-color="#9A1729"/></linearGradient>
      <radialGradient id="xmGlow"><stop offset="0" stop-color="#FFE3A0" stop-opacity=".9"/><stop offset="1" stop-color="#FFB040" stop-opacity="0"/></radialGradient>
      <radialGradient id="xmFlame" cx=".5" cy=".75" r=".7"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".35" stop-color="#FFE27A"/><stop offset="1" stop-color="#FF8A1F"/></radialGradient></defs>
      ${back.map(candle).join('')}
      <ellipse cx="${cx0}" cy="${cy0}" rx="${rx}" ry="${ry}" fill="none" stroke="#173F2A" stroke-width="15"/>
      <ellipse cx="${cx0}" cy="${cy0}" rx="${rx}" ry="${ry}" fill="none" stroke="#2E7A4C" stroke-width="11" stroke-dasharray="2.2 1.6"/>
      <ellipse cx="${cx0}" cy="${cy0 - 2}" rx="${rx}" ry="${ry}" fill="none" stroke="#4FA46D" stroke-width="4" stroke-dasharray="1.2 3.4" opacity=".8"/>
      ${berries}<path d="M${cx0 - 8} ${cy0 + ry + 2} l8 -4 l8 4 l-3 7 l-5 -4 l-5 4z" fill="#F2C25A"/>
      ${front.map(candle).join('')}</svg>`;
  }
  function card() {
    const s = season(); if (S.ui.xmOff || !(s.ph)) return '';
    const open = s.cal && !opened(s.y, s.d), ttl = s.ph === 'advent' ? `${s.adv}. Advent` : s.ph === 'eve' ? 'Heiligabend' : 'Frohe Weihnachten';
    const h = s.ph === 'advent' ? `Noch ${s.toEve} ${s.toEve === 1 ? 'Tag' : 'Tage'} bis Heiligabend` : s.ph === 'eve' ? 'Frohe Weihnachten!' : 'Schöne Feiertage!';
    const sub = s.ph === 'advent' ? (s.adv < 4 ? `Die ${s.adv + 1}. Kerze brennt ab dem ${s.advDate(s.adv + 1)}` : 'Alle vier Kerzen brennen') : 'Alle vier Kerzen brennen';
    return `<section class="xm-card" aria-label="${esc(ttl)}"><span class="xm-stars" aria-hidden="true"></span>
      ${wreath(s.adv, s.ph !== 'advent')}
      <div class="xm-tx"><span class="eb">❄ ${esc(ttl)}</span><b>${esc(h)}</b><small>${esc(sub)}</small>
        ${s.cal ? `<button type="button" class="btn btn-sm xm-calb" data-xm-cal>${ICON.gift}Adventskalender${open ? `<em>Tür ${s.d} offen</em>` : ''}</button>` : ''}</div></section>`;
  }

  /* ---------- Adventskalender (24 Türchen) ---------- */
  const ORDER = [7, 15, 2, 21, 11, 18, 4, 23, 9, 13, 1, 20, 16, 6, 24, 10, 3, 19, 12, 22, 5, 14, 8, 17];
  const ref = (y, n) => 'adv' + y + '-' + n;
  const opened = (y, n) => S.kk.led.some((e) => e.ref === ref(y, n));
  const pts = (n) => (n === 24 ? 50 : n === 6 ? 30 : [10, 15, 20, 25][(n * 7) % 4]);
  const tip = (n) => { const L = promoLive(); return L.length ? L[(n * 13 + 5) % L.length] : null; };
  const DC = ['#B3132B', '#1F5A3A', '#0F2242', '#C68A1E'];
  function door(y, n, s) {
    const o = opened(y, n), fut = n > s.d, td = n === s.d;
    return `<button type="button" class="xm-door${o ? ' open' : ''}${fut ? ' lock' : ''}${td && !o ? ' today' : ''}" data-adv="${n}" style="--dc:${DC[n % 4]}" aria-label="Türchen ${n}${o ? ', geöffnet' : fut ? ', noch zu' : ', öffnen'}">
      <span class="xm-in" aria-hidden="true">${o ? `+${pts(n)}` : ''}</span><span class="xm-fr" aria-hidden="true"><b>${n}</b>${n === 24 ? '<i>★</i>' : n === 6 ? '<i>🎅</i>' : ''}</span></button>`;
  }
  function calHTML() {
    const s = season();
    return `<p class="xm-cal-note">Jeden Tag ein Türchen mit Kronkorken und einem Tipp aus dem Sortiment. Verpasste Türchen kannst du nachholen. <b>Demo · Kronkorken werden nur auf diesem Gerät gespeichert.</b></p>
      <div class="xm-grid" id="xmGrid">${ORDER.map((n) => door(s.y, n, s)).join('')}</div><div class="xm-rev" id="xmRev" aria-live="polite"></div>`;
  }
  function cal() {
    if (!season().cal) { toast('Der Adventskalender ist vom 1. bis 24. Dezember geöffnet.', 'info'); return; }
    confirmDlg({ title: 'Adventskalender', html: calHTML(), actions: [{ k: 'x', label: 'Schließen' }] }).then(() => renderHomeMore());
  }
  function openDoor(btn) {
    const s = season(), n = +btn.dataset.adv;
    if (n > s.d) { btn.classList.remove('nope'); void btn.offsetWidth; btn.classList.add('nope'); const k = n - s.d; toast(`Noch ${k} ${k === 1 ? 'Tag' : 'Tage'} · Türchen ${n} öffnet am ${n}. Dezember`, 'info'); return; }
    const p = tip(n), was = opened(s.y, n);
    if (!was) { kkAdd(pts(n), 'Adventskalender · Tür ' + n, 'bonus', ref(s.y, n)); commit('club'); renderKKNav(); if (typeof renderKK === 'function' && $('#pg-punkte .kk-panel')) renderKK(); }
    btn.classList.add('open'); btn.classList.remove('today'); btn.querySelector('.xm-in').textContent = '+' + pts(n);
    const r = btn.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, was ? 10 : 34);
    if (!was && S.ui.haptic && navigator.vibrate) navigator.vibrate([10, 40, 14]);
    $('#xmRev').innerHTML = `<div class="xm-rv"><span class="xm-rv-k">${capSVG()}<b>+${pts(n)}</b><small>Kronkorken${was ? ' · schon gutgeschrieben' : ''}</small></span>
      <span class="xm-rv-t"><small>Türchen ${n}${n === 24 ? ' · Frohe Weihnachten!' : n === 6 ? ' · Nikolaus' : ''}</small>${p ? `<b>Tipp: ${esc(p.name)}</b><button type="button" class="link" data-open="${p.id}">Ansehen</button>` : ''}</span></div>`;
  }
  function row() { return `<div class="mrow2"><i>${ICON.sparkle}</i><span><b>Winterzauber</b><small>Schneefall, Lichterkette, Adventskranz</small></span><button class="tgl" type="button" role="switch" data-xm-tg aria-checked="${!S.ui.xmOff}" aria-label="Winterzauber"></button></div>`; }
  function apply() { document.documentElement.classList.toggle('xm', on()); sync(); }

  function init() {
    cv = document.createElement('canvas'); cv.className = 'xm-snow'; cv.setAttribute('aria-hidden', 'true'); cv.hidden = true; document.body.appendChild(cv); cx = cv.getContext('2d');
    size(); addEventListener('resize', size); lights();
    document.addEventListener('visibilitychange', sync);
    /* Wind aus Wischgesten: horizontale Bewegung schiebt den Schnee */
    let lx = null;
    addEventListener('pointerdown', (e) => { lx = e.clientX; }, { passive: true });
    addEventListener('pointermove', (e) => { if (lx == null || !run) return; wind = Math.max(-160, Math.min(160, wind + (e.clientX - lx) * 1.4)); lx = e.clientX; }, { passive: true });
    addEventListener('pointerup', () => { lx = null; }, { passive: true });
    document.addEventListener('click', (e) => {
      const c = (q) => e.target.closest(q); let b;
      if (c('[data-xm-cal]')) { cal(); return; }
      if ((b = c('[data-adv]'))) { openDoor(b); return; }
      if ((b = c('[data-xm-c]'))) {
        const s = season(), n = +b.dataset.xmC, r = b.getBoundingClientRect();
        if (b.classList.contains('lit')) { b.classList.remove('puff'); void b.getBoundingClientRect(); b.classList.add('puff'); burst(r.left + r.width / 2, r.top + 6, 14); }
        else toast(s.ph === 'advent' ? `Kerze ${n} brennt ab dem ${n}. Advent (${s.advDate(n)})` : 'Bald wieder', 'info');
        return;
      }
      if ((b = c('[data-xm-tg]'))) { S.ui.xmOff = !S.ui.xmOff; save(); b.setAttribute('aria-checked', String(!S.ui.xmOff)); apply(); renderHomeMore(); return; }
    });
    /* Händlerbereich: Schnee aus, solange er offen ist */
    new MutationObserver(sync).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
    const mo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)'); if (mo && mo.addEventListener) mo.addEventListener('change', sync);
    new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    apply();
  }
  return { season, card, row, init, apply, burst, running: () => run, cal };
})();
