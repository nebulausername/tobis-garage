/* ==========================================================================
   SHELL · Toast · Dialoge · Animation · Swipe-Engine · Router · Header · Suche
   ========================================================================== */
/* Einheitliches Toast-System · optionale Aktion (z. B. „Rückgängig“) */
let tT = 0, tAct = null;
function toast(msg, ic = 'check', action) {
  const t = $('#toast'); if (!t) return;
  t.innerHTML = (ICON[ic] || '') + '<span>' + esc(msg) + '</span>' + (action ? '<button type="button" class="t-act">' + esc(action.label) + '</button>' : '');
  tAct = action ? action.fn : null;
  t.classList.toggle('has-act', !!action);
  if (t.classList.contains('on') && !RM()) t.animate([{ transform: 'translate(-50%,0) scale(.96)' }, { transform: 'translate(-50%,0) scale(1)' }], { duration: 180, easing: 'cubic-bezier(.22,1,.36,1)' });
  topToast(t); t.classList.add('on'); clearTimeout(tT); tT = setTimeout(hideToast, action ? 5200 : 2600);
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
function openDlg(d) {
  if (!d || d.open) return; lastFocus = document.activeElement;
  d.classList.remove('closing'); d.showModal();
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
function confirmDlg({ title, html, actions }) {
  return new Promise((res) => {
    const d = $('#dlgCfm'); $('#cfmTitle').textContent = title; $('#cfmBody').innerHTML = html;
    $('#cfmFoot').innerHTML = '<div style="display:grid;gap:8px">' + actions.map((a) => `<button class="btn ${a.cls || ''} btn-wide" type="button" data-cf="${a.k}">${esc(a.label)}</button>`).join('') + '</div>';
    let done = false;
    const fin = (k) => { if (done) return; done = true; res(k); };
    $('#cfmFoot').onclick = (e) => { const b = e.target.closest('[data-cf]'); if (b) { fin(b.dataset.cf); closeDlg(d); } };
    d.addEventListener('close', () => fin(null), { once: true });
    openDlg(d);
  });
}

/* ==========================================================================
   ANIMATION CONTROLLER
   ========================================================================== */
let flying = 0;
function fly(src, p) {
  const host = src.closest && src.closest('.pc, .li, .mrow, .pd, .rel');
  const art = host ? host.querySelector('.pc-art svg, .li-art svg, .ma svg, .pd-stage svg, svg') : null;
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
function bump() { const el = $('#btnBag'); if (!el || RM()) return; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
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
    if (!it) { const p = prod(k.split('#')[0]) || base(k.split('#')[0]); if (!p) return; it = document.createElement('div'); it.className = 'bv-it' + (o.anim === false || RM() ? '' : ' enter'); it.innerHTML = ART.product(p, { plain: true }); box.appendChild(it); el._m.set(k, it); setTimeout(() => it.classList.remove('enter'), 600); }
    const [x, y, r] = pos[i]; it.style.setProperty('--x', x + '%'); it.style.setProperty('--y', y + '%'); it.style.setProperty('--r', r + 'deg'); it.style.zIndex = Math.abs(x) < 25 ? 1 : 2;
  });
  el._m.forEach((it, k) => { if (!seen.has(k)) { el._m.delete(k); it.classList.add('leave'); setTimeout(() => it.remove(), 360); } });
  more.hidden = !m; more.textContent = '+' + m;
  el.classList.toggle('bv-empty', !keys.length);
}

/* ==========================================================================
   SWIPE-ENGINE · Gesten-Zustandsautomat
   IDLE → PENDING (Finger unten, Richtung offen) → DRAGGING (horizontal gelockt)
   → SETTLING (zeitbasierte Hermite-Kurve, übernimmt Wurfgeschwindigkeit)
   CANCELLED (pointercancel) → SETTLING zur nächstgelegenen Seite
   Pro Frame höchstens ein visuelles Update, keine Layout-Messung während der Geste.
   ========================================================================== */
const Pager = (() => {
  const ST = { IDLE: 'IDLE', PENDING: 'PENDING', DRAGGING: 'DRAGGING', SETTLING: 'SETTLING', CANCELLED: 'CANCELLED' };
  const CFG = { activate: 8, lockRatio: 1.15, dist: .27, vel: .38, minFlick: 20, edge: 16, sMin: 220, sMax: 380, scale: .025, fade: .06 };
  const EDGE_BG = ['#FFF8EC', '#FFF8EC', '#2C1180', '#1B0B33', '#F4FCF6'];
  let state = ST.IDLE, pages = [], vp, ind, hdr, nav, W = 1, pos = 0, cur = 0, target = 0, raf = 0, fq = 0;
  let centers = [], indW = 0, g = null, suppressClick = false, px = [], pxOn = [];
  const N = () => pages.length;
  const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, k) => Math.round(v + (B[k] - v) * t).toString(16).padStart(2, '0')).join(''); };
  /* Parallax-Choreografie: wenige, eigene Ebenen pro Seite (data-px) */
  const PX = {
    scene: (d, a) => `translate3d(${(d * -64).toFixed(1)}px,0,0) rotate(${(d * -3).toFixed(2)}deg)`,
    head: (d) => `translate3d(${(d * 34).toFixed(1)}px,0,0)`,
    stage: (d, a) => `translate3d(${(d * -48).toFixed(1)}px,0,0) scale(${(1 - .07 * a).toFixed(3)})`,
    card: (d) => `perspective(900px) translate3d(${(d * 26).toFixed(1)}px,0,0) rotateY(${(d * 26).toFixed(2)}deg) scale(${(1 - .12 * Math.max(0, -d)).toFixed(3)})`,
    lift: (d, a) => `translate3d(0,${(a * 26).toFixed(1)}px,0)`
  };
  function measure() {
    W = vp.clientWidth || innerWidth;
    const nr = nav.getBoundingClientRect(), its = $$('.nav-it', nav);
    centers = its.map((el) => { const r = el.getBoundingClientRect(); return r.left - nr.left + r.width / 2; });
    indW = its.length ? its[0].getBoundingClientRect().width - 4 : 60; ind.style.width = indW + 'px';
    px = pages.map((p) => $$('[data-px]', p).filter((el) => PX[el.dataset.px]));
    apply(true);
  }
  function indicatorX(c) {
    if (!centers.length) return 0;
    const i0 = Math.floor(c), i1 = Math.min(N() - 1, i0 + 1), t = c - i0;
    return (centers[i0] + ((centers[i1] ?? centers[i0]) - centers[i0]) * t) - indW / 2;
  }
  function apply(full) {
    const motion = !RM();
    pages.forEach((p, i) => {
      const d = i - pos, a = Math.abs(d);
      if (a >= 1) {
        if (!p.classList.contains('off')) { p.classList.add('off'); p.style.transform = ''; p.style.opacity = ''; p.style.transformOrigin = ''; }
        if (pxOn[i]) { px[i].forEach((el) => (el.style.transform = '')); pxOn[i] = false; }
        return;
      }
      if (p.classList.contains('off')) p.classList.remove('off');
      if (a < 1e-4) { p.style.transform = ''; p.style.opacity = ''; p.style.transformOrigin = ''; }
      else {
        p.style.transformOrigin = d < 0 ? '100% 0' : '0 0';
        p.style.transform = `translate3d(${(d * W).toFixed(2)}px,0,0) scale(${(1 - CFG.scale * a).toFixed(4)})`;
        p.style.opacity = (1 - CFG.fade * a).toFixed(3);
      }
      if (px[i] && px[i].length) {
        if (a < 1e-4 || !motion) { if (pxOn[i]) { px[i].forEach((el) => (el.style.transform = '')); pxOn[i] = false; } }
        else { px[i].forEach((el) => (el.style.transform = PX[el.dataset.px](d, a))); pxOn[i] = true; }
      }
    });
    const c = clamp(pos, 0, N() - 1), i0 = Math.floor(c), t = c - i0, i1 = Math.min(N() - 1, i0 + 1);
    ind.style.transform = `translate3d(${indicatorX(c).toFixed(2)}px,0,0)`;
    const acc = t ? mix(ACC[i0], ACC[i1], t) : ACC[i0];
    hdr.style.setProperty('--acc', acc); nav.style.setProperty('--acc', acc);
    vp.style.backgroundColor = t ? mix(EDGE_BG[i0], EDGE_BG[i1], t) : EDGE_BG[i0];
    if (full) document.documentElement.style.setProperty('--acc', ACC[Math.round(c)]);
  }
  /* höchstens ein Update pro Frame */
  const schedule = () => { if (!fq) fq = requestAnimationFrame(() => { fq = 0; apply(); }); };
  function settle(i, push) {
    const changed = i !== cur || !pages[i].hasAttribute('data-cur');
    state = ST.IDLE; raf = 0; cur = i; pos = i; target = i; apply(true);
    pages.forEach((p, k) => { const on = k === i; if (p.inert === on) p.inert = !on; p.toggleAttribute('data-cur', on); if (on) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true'); if (p.classList.contains('idle') === on) p.classList.toggle('idle', !on); });
    $$('.nav-it').forEach((a, k) => { if (k === i) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $('#pgPrev').disabled = i === 0; $('#pgNext').disabled = i === N() - 1;
    const h = '#' + PAGES[i];
    if (push && location.hash !== h) history.pushState({ p: i }, '', h);
    else if (!push && location.hash !== h && location.hash !== '#admin') history.replaceState({ p: i }, '', h);
    if (changed) { S.ui.page = i; save(); emit('page'); document.title = PAGE_L[i] + ' · Sömmerda Drinks'; }
  }
  /* zeitbasierte Hermite-Kurve: Startsteigung = Wurfgeschwindigkeit, Ende exakt auf der Seite */
  function animateTo(to, vPages, push) {
    cancelAnimationFrame(raf); raf = 0; target = to;
    const from = pos, delta = to - from;
    if (RM() || Math.abs(delta) < .0005) { settle(to, push); return; }
    state = ST.SETTLING;
    const dist = Math.abs(delta);
    let T = CFG.sMin + (CFG.sMax - CFG.sMin) * Math.min(1, dist);
    const sp = Math.abs(vPages || 0);
    if (sp > 0 && Math.sign(vPages) === Math.sign(delta)) T = clamp(Math.min(T, (dist / sp) * 2.2), CFG.sMin, CFG.sMax);
    let m0 = vPages && Math.sign(vPages) === Math.sign(delta) ? (vPages * T) / delta : 1.7;
    m0 = clamp(m0, .9, 2.6);
    const t0 = performance.now();
    const step = (now) => {
      const s = Math.min(1, (now - t0) / T), h = (s * s * s - 2 * s * s + s) * m0 + (-2 * s * s * s + 3 * s * s);
      pos = from + delta * h;
      if (s >= 1) { settle(to, push); return; }
      apply(); raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function go(i, o = {}) {
    i = clamp(int(i), 0, N() - 1);
    if (g) { g = null; state = ST.IDLE; }
    if (o.instant) { cancelAnimationFrame(raf); raf = 0; settle(i, o.push !== false); return; }
    if (i === cur && state === ST.IDLE && Math.abs(pos - i) < .001) { settle(i, false); return; }
    animateTo(i, o.vel || 0, o.push !== false);
  }
  /* ---------- Gesten ---------- */
  function blocked(t) { return t.closest('[data-noswipe], input, select, textarea, [role=slider], .cats, .s-chips, .range, .frange, .pd-stage, .kanban, .tbl-wrap, .mcard, .rw-opts'); }
  function down(e) {
    if (e.pointerType === 'mouse' || !e.isPrimary || anyOpen()) return;
    if (e.clientX < CFG.edge || e.clientX > innerWidth - CFG.edge || blocked(e.target)) return;
    const wasSettling = state === ST.SETTLING;
    if (wasSettling) { cancelAnimationFrame(raf); raf = 0; }      // laufende Animation übernehmen: sichtbare Position bleibt
    g = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, p0: pos, base: wasSettling ? target : cur, interrupted: wasSettling, s: [[e.clientX, e.timeStamp]] };
    state = ST.PENDING;
    if (wasSettling) suppressClick = true;
  }
  function move(e) {
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x0, dy = e.clientY - g.y0;
    if (state === ST.PENDING) {
      if (Math.abs(dx) >= CFG.activate && Math.abs(dx) > Math.abs(dy) * CFG.lockRatio) {
        state = ST.DRAGGING; g.x0 = e.clientX; g.p0 = pos;
        try { vp.setPointerCapture(e.pointerId); } catch (er) { /* Zeiger bereits weg */ }
        emit('drag');
      } else if (Math.abs(dy) >= CFG.activate) { const G = g; g = null; state = ST.IDLE; if (G.interrupted) animateTo(G.base, 0, true); return; }
      else return;
    }
    let p = g.p0 - (e.clientX - g.x0) / W;
    const max = N() - 1;
    if (p < 0) p = -(1 - 1 / (1 + -p * 1.6)) * .28; else if (p > max) p = max + (1 - 1 / (1 + (p - max) * 1.6)) * .28;
    pos = p;
    g.s.push([e.clientX, e.timeStamp]); while (g.s.length > 2 && e.timeStamp - g.s[0][1] > 90) g.s.shift();
    schedule();
  }
  function up(e) {
    if (!g || e.pointerId !== g.id) return;
    const G = g; g = null;
    if (state !== ST.DRAGGING) { state = ST.IDLE; if (G.interrupted) animateTo(G.base, 0, true); setTimeout(() => (suppressClick = false), 0); return; }
    suppressClick = true; setTimeout(() => (suppressClick = false), 60);
    if (fq) { cancelAnimationFrame(fq); fq = 0; }
    let to;
    if (e.type === 'pointercancel') { state = ST.CANCELLED; to = clamp(Math.round(pos), 0, N() - 1); animateTo(to, 0, true); return; }
    const s = G.s, a = s[0], b = s[s.length - 1], dt = b[1] - a[1];
    const fresh = e.timeStamp - b[1] < 80 && dt > 0;
    const v = fresh ? (b[0] - a[0]) / dt : 0;                       // px/ms des Fingers
    const moved = Math.abs((pos - G.p0) * W), d = pos - G.base;
    to = G.base;
    if (Math.abs(v) > CFG.vel && moved >= CFG.minFlick) to = G.base + (v < 0 ? 1 : -1);
    else if (Math.abs(d) > CFG.dist) to = G.base + (d > 0 ? 1 : -1);
    to = clamp(to, 0, N() - 1);
    animateTo(to, -v / W, true);
  }
  function init() {
    vp = $('#vp'); ind = $('#navInd'); hdr = $('.hdr'); nav = $('#nav'); pages = $$('.page', vp); pxOn = pages.map(() => false);
    vp.addEventListener('pointerdown', down, { passive: true });
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    vp.addEventListener('click', (e) => { if (suppressClick) { e.stopPropagation(); e.preventDefault(); suppressClick = false; } }, true);
    let rq = 0; const onResize = () => { cancelAnimationFrame(rq); rq = requestAnimationFrame(measure); };
    addEventListener('resize', onResize, { passive: true }); addEventListener('orientationchange', onResize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(onResize);
    $('#pgPrev').addEventListener('click', () => go(cur - 1));
    $('#pgNext').addEventListener('click', () => go(cur + 1));
    addEventListener('keydown', (e) => {
      if (anyOpen() || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target; if (t.closest && t.closest('input, select, textarea, [role=slider], .cats, .bud-q, .mcard')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(target + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(target - 1); }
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
  return { init, go, peek, measure, cur: () => cur, pos: () => pos, target: () => target, page: (i) => pages[i], busy: () => state !== ST.IDLE, state: () => state };
})();

/* ---------- Router · Hash-Routen mit sauberer History ---------- */
function parseHash() { const h = location.hash.replace('#', ''); if (h === 'admin') return 'admin'; const i = PAGES.indexOf(h); return i; }
function initRouter() {
  const h = parseHash();
  const start = typeof h === 'number' && h > -1 ? h : (h === 'admin' ? clamp(int(S.ui.page), 0, 4) : 0);
  Pager.go(start, { instant: true, push: false });
  if (h === 'admin') Biz.open(true);
  addEventListener('popstate', () => {
    const r = parseHash();
    if (r === 'admin') { if (!$('#dlgBiz').open) Biz.open(true); return; }
    if ($('#dlgBiz').open) Biz.close(true);
    $$('dialog[open]').forEach((d) => { if (d.id !== 'dlgBiz') closeDlg(d); });
    Pager.go(r > -1 ? r : 0, { push: false });
  });
  $('#nav').addEventListener('click', (e) => { const a = e.target.closest('[data-nav]'); if (!a) return; e.preventDefault(); const i = +a.dataset.nav; if (i === Pager.cur()) { const pg = Pager.page(i); pg.scrollTo({ top: 0, behavior: RM() ? 'auto' : 'smooth' }); } else Pager.go(i); });
}

/* ---------- Header · Tüte mit Live-Zähler ---------- */
let prevCount = -1;
function renderHeader() {
  const n = cartCount(), t = totals(), b = $('#btnBag'), bn = $('#bagN');
  if (!n) bn.hidden = true; else { const wasHidden = bn.hidden; bn.hidden = false; if (wasHidden) bn.innerHTML = '<span class="rn">' + n + '</span>'; else rollNum(bn, n, prevCount > -1 && n < prevCount ? -1 : 1); }
  tween($('#bagT'), t.total, eur, 360);
  b.classList.toggle('has', n > 0);
  b.setAttribute('aria-label', 'Einkaufstüte öffnen, ' + n + ' Artikel' + (n ? ', ' + eur(t.total) : ''));
  if (prevCount > -1 && n > prevCount && !flying) bump();
  prevCount = n;
}

/* ==========================================================================
   SUCHE · Masken-Animation aus dem Suchsymbol
   ========================================================================== */
const POPULAR = ['Drinks aus Japan', 'Drinks unter 3 €', 'Scharf', 'Melone', 'Korea', 'Neu', 'Pfirsich', 'Chips'];
const HINTS = ['Wonach ist dir?', 'z. B. „Drinks aus Japan“', 'z. B. „Drinks unter 3 €“', 'z. B. „scharfe Chips“', 'z. B. „Pfirsich“'];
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
    const t = shown[0], tp = t.p, out = avail(tp.id) <= 0;
    body = `<div class="s-sec"><h3>${res.length} Treffer <button type="button" data-sall="${esc(q)}">Alle im Shop zeigen</button></h3>
      <div class="s-res" role="listbox" id="sList" aria-label="Suchergebnisse">
        <div class="s-top" role="option" id="sr0" data-sopen="${tp.id}" aria-selected="false"><span class="s-top-art" style="background:${tp.color}">${ART.product(tp, { plain: true })}</span>
          <span class="s-top-t"><small>Bester Treffer · ${esc(tp.country)}</small><b>${hiName(tp.name, o.toks)}</b><span>${esc(tp.flavor || '')}</span><em>${eur(tp.priceInCents)}${out ? ' · ausverkauft' : ` · +${Math.floor(tp.priceInCents * KK_PER_EURO / 100)} Kronkorken`}</em></span>
          <button class="mini-b s-add" type="button" data-add="${tp.id}" aria-label="${esc(tp.name)} in die Tüte"${out ? ' disabled' : ''}>${ICON.plus}</button></div>
        ${shown.slice(1, 15).map((x, i) => resRow(x.p, o.toks, i + 1)).join('')}</div></div>`;
  }
  box.innerHTML = chips + fac + body;
  $('#sqLive').textContent = res.length ? res.length + ' Treffer' : 'Keine Treffer';
}
function resRow(p, toks = [], i = 0) {
  const out = avail(p.id) <= 0, q = qtyOf(p.id), av = avail(p.id);
  return `<div class="li s-row" role="option" id="sr${i}" data-sopen="${p.id}" aria-selected="false" style="--i:${i}"><span class="li-art" style="background:${p.color}">${ART.product(p, { plain: true })}</span><span class="li-t"><b>${hiName(p.name, toks)}</b><small>${esc(p.country)} · ${eur(p.priceInCents)}${out ? ' · ausverkauft' : av <= 3 ? ' · nur noch ' + av : ''}</small></span><span class="li-act">${q ? `<span class="s-inbag">${q}×</span>` : ''}<button class="mini-b" type="button" data-add="${p.id}" aria-label="${esc(p.name)} in die Tüte" style="background:var(--ink);color:var(--cream)"${out ? ' disabled' : ''}>${ICON.plus}</button></span></div>`;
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
  r.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') toast('Mikrofon ist im Browser nicht freigegeben.', 'info'); else if (e.error !== 'aborted' && e.error !== 'no-speech') toast('Spracheingabe gerade nicht möglich.', 'info'); };
  r.onend = () => { SR.rec = null; b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); };
  try { r.start(); } catch (x) { r.onend(); }
}
function scheduleSearch() { cancelAnimationFrame(SR.raf); SR.raf = requestAnimationFrame(renderSearch); }
