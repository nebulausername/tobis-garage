/* ==========================================================================
   SHELL · Toast · Dialoge · Animation · Swipe-Engine · Router · Header · Suche
   ========================================================================== */
let tT = 0;
function toast(msg, ic = 'check') { const t = $('#toast'); t.innerHTML = (ICON[ic] || '') + '<span>' + esc(msg) + '</span>'; t.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('on'), 2800); }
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
    d.addEventListener('cancel', (e) => { e.preventDefault(); if (d.id === 'dlgBiz') { if (Biz.drawerOpen()) Biz.closeDrawer(); else Biz.close(); } else closeDlg(d); });
    d.addEventListener('close', () => { const sin = d.querySelector('.sheet-in'); if (sin) { sin.style.transform = ''; sin.style.transition = ''; } if (lastFocus && !anyOpen() && document.contains(lastFocus)) { try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* egal */ } } });
    d.addEventListener('click', (e) => { if (e.target === d && !d.classList.contains('biz') && !d.classList.contains('srch')) closeDlg(d); if (e.target.closest('[data-close]') && e.target.closest('dialog') === d) closeDlg(d); });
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
   SWIPE-ENGINE · fingerfolgend, Richtungs-Lock, Velocity, Feder, unterbrechbar
   ========================================================================== */
const Pager = (() => {
  let pages = [], vp, ind, W = 1, pos = 0, cur = 0, raf = 0, vel = 0, target = 0, navW = 0;
  let g = null, suppressClick = false;
  const N = () => pages.length;
  const mix = (a, b, t) => { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const c = (s) => Math.round(((pa >> s) & 255) + (((pb >> s) & 255) - ((pa >> s) & 255)) * t); return '#' + ((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1); };
  function measure() { W = vp.clientWidth || innerWidth; const nav = $('#nav'); navW = nav.clientWidth; ind.style.width = ((navW - 12) / 5) + 'px'; apply(); }
  function apply() {
    const sc = .03;
    pages.forEach((p, i) => {
      const d = i - pos, a = Math.abs(d);
      if (a >= 1) { if (!p.classList.contains('off')) { p.classList.add('off'); p.style.transform = ''; p.style.opacity = ''; } return; }
      p.classList.remove('off');
      p.style.transform = `translate3d(${(d * W).toFixed(2)}px,0,0) scale(${(1 - sc * Math.min(1, a)).toFixed(4)})`;
      p.style.opacity = (1 - .18 * a).toFixed(3);
    });
    const c = clamp(pos, 0, N() - 1);
    ind.style.transform = `translate3d(${(6 + c * (navW - 12) / 5).toFixed(2)}px,0,0)`;
    const i0 = Math.floor(c), t = c - i0;
    document.documentElement.style.setProperty('--acc', t ? mix(ACC[i0], ACC[Math.min(N() - 1, i0 + 1)], t) : ACC[i0]);
  }
  function settle(i, push) {
    const changed = i !== cur || !pages[i].hasAttribute('data-cur');
    cur = i; pos = i; apply();
    pages.forEach((p, k) => { const on = k === i; p.inert = !on; p.toggleAttribute('data-cur', on); if (on) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true'); p.classList.toggle('idle', !on); });
    $$('.nav-it').forEach((a, k) => { if (k === i) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $('#pgPrev').disabled = i === 0; $('#pgNext').disabled = i === N() - 1;
    const h = '#' + PAGES[i];
    if (push && location.hash !== h) history.pushState({ p: i }, '', h);
    else if (!push && location.hash !== h && location.hash !== '#admin') history.replaceState({ p: i }, '', h);
    if (changed) { S.ui.page = i; save(); emit('page'); document.title = PAGE_L[i] + ' · DOM DROPS · Erfurt'; }
  }
  /* Feder: kritisch gedämpft, nimmt Wurfgeschwindigkeit mit, jederzeit unterbrechbar */
  function spring(to, push) {
    cancelAnimationFrame(raf); target = to;
    if (RM()) { raf = 0; settle(to, push); return; }
    pages.forEach((p, k) => { if (Math.abs(k - pos) < 1 || Math.abs(k - to) < 1) p.classList.remove('idle'); });
    const k = 230, c = 2 * Math.sqrt(k) * .96; let last = performance.now();
    const step = (now) => {
      let dt = Math.min(.032, (now - last) / 1000); last = now;
      while (dt > 0) { const h = Math.min(dt, 1 / 240); const a = -k * (pos - target) - c * vel; vel += a * h; pos += vel * h; dt -= h; }
      if (Math.abs(pos - target) < .0008 && Math.abs(vel) < .01) { vel = 0; raf = 0; settle(target, push); return; }
      apply(); raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function go(i, o = {}) {
    i = clamp(i, 0, N() - 1);
    if (o.instant) { cancelAnimationFrame(raf); raf = 0; vel = 0; settle(i, o.push !== false); return; }
    if (i === target && i === cur && Math.abs(pos - i) < .001) { settle(i, false); return; }
    vel = o.vel || 0; spring(i, o.push !== false);
  }
  /* ---------- Gesten ---------- */
  const EDGE = 18;
  function blocked(t) { return t.closest('[data-noswipe], input, select, textarea, .cats, .range, .frange, .pd-stage, .kanban, .tbl-wrap, .mcard'); }
  function down(e) {
    if (e.pointerType === 'mouse' || !e.isPrimary || anyOpen()) return;
    if (e.clientX < EDGE || e.clientX > innerWidth - EDGE || blocked(e.target)) return;
    g = { id: e.pointerId, x0: e.clientX, y0: e.clientY, p0: pos, base: raf ? target : Math.round(pos), lock: null, s: [[e.clientX, e.timeStamp]] };
    if (raf) { cancelAnimationFrame(raf); raf = 0; g.p0 = pos; }
  }
  function move(e) {
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x0, dy = e.clientY - g.y0;
    if (!g.lock) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) { g.lock = 'x'; g.x0 = e.clientX; try { vp.setPointerCapture(e.pointerId); } catch (er) { /* egal */ } pages.forEach((p) => p.classList.remove('idle')); }
      else if (Math.abs(dy) > 10) { const wasSpring = g.p0 !== Math.round(g.p0); g = null; if (wasSpring) go(Math.round(pos)); return; }
      else return;
    }
    const ddx = e.clientX - g.x0; let p = g.p0 - ddx / W;
    if (p < 0) p = -Math.pow(-p, .7) * .32; else if (p > N() - 1) p = N() - 1 + Math.pow(p - N() + 1, .7) * .32;
    pos = p; apply();
    g.s.push([e.clientX, e.timeStamp]); if (g.s.length > 6) g.s.shift();
  }
  function up(e) {
    if (!g || e.pointerId !== g.id) return;
    const G = g; g = null;
    if (G.lock !== 'x') { if (G.p0 !== Math.round(G.p0)) go(Math.round(pos)); return; }
    suppressClick = true; setTimeout(() => (suppressClick = false), 60);
    const s = G.s, a = s[0], b = s[s.length - 1], dt = Math.max(1, b[1] - a[1]), v = (b[0] - a[0]) / dt;   // px/ms
    const base = G.base, d = pos - base;
    let to = base;
    if (e.type === 'pointercancel') to = Math.round(pos);
    else if (Math.abs(v) > .45) to = base + (v < 0 ? 1 : -1);
    else if (Math.abs(d) > .24) to = base + (d > 0 ? 1 : -1);
    to = clamp(to, 0, N() - 1);
    vel = clamp(-v * 1000 / W, -6, 6);
    spring(to, true);
  }
  function init() {
    vp = $('#vp'); ind = $('#navInd'); pages = $$('.page', vp);
    vp.addEventListener('pointerdown', down, { passive: true });
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    vp.addEventListener('click', (e) => { if (suppressClick) { e.stopPropagation(); e.preventDefault(); } }, true);
    addEventListener('resize', measure, { passive: true });
    $('#pgPrev').addEventListener('click', () => go(cur - 1));
    $('#pgNext').addEventListener('click', () => go(cur + 1));
    addEventListener('keydown', (e) => {
      if (anyOpen() || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target; if (t.closest && t.closest('input, select, textarea, [role=slider], .cats, .bud-q, .mcard')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
    });
    measure();
  }
  return { init, go, measure, cur: () => cur, pos: () => pos, page: (i) => pages[i], busy: () => !!g || !!raf };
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
  const n = cartCount(), t = totals(), b = $('#btnBag');
  $('#bagN').textContent = n; $('#bagN').hidden = !n;
  $('#bagT').textContent = eur(t.total);
  b.classList.toggle('has', n > 0);
  b.setAttribute('aria-label', 'Einkaufstüte öffnen, ' + n + ' Artikel' + (n ? ', ' + eur(t.total) : ''));
  if (prevCount > -1 && n > prevCount && !flying) bump();
  prevCount = n;
}

/* ==========================================================================
   SUCHE · Masken-Animation aus dem Suchsymbol
   ========================================================================== */
const POPULAR = ['Sauer', 'Japan', 'Melone', 'Scharf', 'Drinks', 'Pfirsich', 'Korea', 'Neu'];
function openSearch(from) {
  const d = $('#dlgSearch'), r = (from || $('#btnSearch')).getBoundingClientRect();
  d.style.setProperty('--ox', (r.left + r.width / 2) + 'px'); d.style.setProperty('--oy', (r.top + r.height / 2) + 'px');
  $('#sq').value = F.q || ''; renderSearch(); openDlg(d);
  setTimeout(() => $('#sq').focus({ preventScroll: true }), RM() ? 0 : 120);
}
function remember(q) { q = q.trim(); if (q.length < 2) return; S.searchHist = [q].concat(S.searchHist.filter((x) => x.toLowerCase() !== q.toLowerCase())).slice(0, 8); save(); }
function renderSearch() {
  const q = $('#sq').value.trim(), box = $('#sres');
  if (!q) {
    const rec = S.searchHist, sug = live().filter((p) => p.isFeatured || p.isNew).slice(0, 5);
    box.innerHTML = (rec.length ? `<div class="s-sec"><h3>Zuletzt gesucht <button type="button" data-sclear>Verlauf löschen</button></h3><div class="s-chips">${rec.map((x) => `<button class="s-chip" type="button" data-sq="${esc(x)}">${ICON.clock}${esc(x)}</button>`).join('')}</div></div>` : '') +
      `<div class="s-sec"><h3>Beliebt in Erfurt</h3><div class="s-chips">${POPULAR.map((x) => `<button class="s-chip" type="button" data-sq="${esc(x)}">${ICON.search}${esc(x)}</button>`).join('')}</div></div>
       <div class="s-sec"><h3>Vorschläge</h3><div class="s-res">${sug.map(resRow).join('')}</div></div>`;
    return;
  }
  const res = searchList(q), terms = suggest(q);
  box.innerHTML = (terms.length ? `<div class="s-sec"><h3>Vorschläge</h3><div class="s-chips">${terms.map((x) => `<button class="s-chip" type="button" data-sq="${esc(x)}">${ICON.search}${esc(x)}</button>`).join('')}</div></div>` : '') +
    `<div class="s-sec"><h3>${res.length} ${res.length === 1 ? 'Treffer' : 'Treffer'} <button type="button" data-sall="${esc(q)}">Alle im Shop zeigen</button></h3>${res.length ? `<div class="s-res">${res.slice(0, 12).map(resRow).join('')}</div>` : `<div class="emp">Nichts gefunden für „${esc(q)}“. Probier „sauer“, „Japan“ oder „Chips“.</div>`}</div>`;
}
function resRow(p) {
  const out = avail(p.id) <= 0;
  return `<div class="li"><span class="li-art" style="background:${p.color}">${ART.product(p, { plain: true })}</span><button type="button" class="li-t" data-sopen="${p.id}" style="text-align:left"><b>${esc(p.name)}</b><small>${esc(p.country)} · ${eur(p.priceInCents)}${out ? ' · ausverkauft' : ''}</small></button><span class="li-act"><button class="mini-b" type="button" data-add="${p.id}" aria-label="${esc(p.name)} in die Tüte" style="background:var(--ink);color:var(--cream)"${out ? ' disabled' : ''}>${ICON.plus}</button></span></div>`;
}
function suggest(q) {
  const n = norm(q), pool = ['Sauer', 'Süß', 'Scharf', 'Fruchtig', 'Japan', 'USA', 'Südkorea', 'Mexiko', 'Thailand', 'Italien', 'Kanada', 'Drinks', 'Chips', 'Candy', 'Neu', 'Melone', 'Pfirsich', 'Erdbeere', 'Mango'];
  return pool.filter((x) => norm(x).startsWith(n) && norm(x) !== n).slice(0, 5);
}
