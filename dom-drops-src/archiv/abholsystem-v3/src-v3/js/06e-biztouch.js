/* ==========================================================================
   Händler-Dashboard · Touch (P5.3)
   - Bestellkarten: nach rechts = nächster Status, nach links = Optionen
   - Board: lange drücken hebt die Karte an, Ziehen in die nächste Spalte
   - Bereiche: waagerecht wischen wechselt Übersicht ↔ Bestellungen ↔ Lager ↔ Kunden ↔ Mehr (nur schmal)
   Alles transform/opacity; Tastatur und Knöpfe in der Karte bleiben der gleichwertige Weg.
   ========================================================================== */
const BizTouch = (() => {
  const BP = ['overview', 'orders', 'products', 'customers', 'settings'];
  let D = null, bb = null, swallow = false;
  const vel = (s) => { const a = s[0], b = s[s.length - 1]; return b[1] > a[1] ? (b[0] - a[0]) / (b[1] - a[1]) : 0; };
  const pushS = (g, x, t) => { g.s.push([x, t]); while (g.s.length > 2 && t - g.s[0][1] > 80) g.s.shift(); };

  /* ---------- Bestellkarten ---------- */
  let cg = null, openW = null;
  function closeTray(w) { if (!w) return; w.classList.remove('open'); w.dataset.dir = ''; const c = w.querySelector('.oc'); c.style.transform = ''; w.querySelectorAll('.sw-r button').forEach((b) => b.setAttribute('tabindex', '-1')); if (openW === w) openW = null; }
  function cardDown(e) {
    if (e.pointerType === 'mouse' || !e.isPrimary) return false;
    const w = e.target.closest('.ocw'); if (openW && openW !== w) closeTray(openW);
    if (!w || e.target.closest('.oc-bg, input, select, textarea')) return false;
    cg = { w, card: w.querySelector('.oc'), id: e.pointerId, x0: e.clientX, y0: e.clientY, on: false, base: w.classList.contains('open') ? -w.querySelector('.sw-r').offsetWidth : 0, s: [[e.clientX, e.timeStamp]], x: 0, armed: false };
    return true;
  }
  function cardMove(e) {
    const g = cg; if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x0, dy = e.clientY - g.y0;
    if (!g.on) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.732) {
        g.on = true; g.x0 = e.clientX; g.w.classList.add('drag'); g.W = g.w.offsetWidth; const r = g.w.querySelector('.sw-r'); g.tw = r ? r.offsetWidth : 0; g.hasL = !!g.w.querySelector('.sw-l');
        try { g.card.setPointerCapture(e.pointerId); } catch (er) { /* weg */ }
      } else if (Math.hypot(dx, dy) > 12) { cg = null; }
      return;
    }
    let x = g.base + (e.clientX - g.x0);
    if (x > 0 && !g.hasL) x = x * .15; else if (x > g.W * .6) x = g.W * .6 + (x - g.W * .6) * .25;
    if (x < 0 && !g.tw) x = x * .15; else if (x < -g.tw) x = -g.tw + (x + g.tw) * .3;
    g.x = x; pushS(g, e.clientX, e.timeStamp);
    g.w.dataset.dir = x > 0 ? 'r' : x < 0 ? 'l' : '';
    const arm = g.hasL && x > g.W * .35; if (arm !== g.armed) { g.armed = arm; g.w.classList.toggle('arm', arm); if (arm) buzz(6); }
    g.card.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
  }
  function cardUp(e) {
    const g = cg; if (!g || e.pointerId !== g.id) return; cg = null; if (!g.on) return;
    swallow = true; setTimeout(() => (swallow = false), 80);
    g.w.classList.remove('drag', 'arm');
    const v = e.type === 'pointercancel' ? 0 : vel(g.s), x = g.x;
    if (e.type !== 'pointercancel' && g.hasL && (x > g.W * .35 || (v > .5 && x > 48))) {
      const id = g.w.dataset.oid, to = { new: 'accepted', accepted: 'preparing', preparing: 'ready', ready: 'done' }[g.w.dataset.st];
      g.card.style.transform = `translate3d(${g.W}px,0,0)`; g.w.classList.add('commit'); buzz(10);
      setTimeout(() => Biz.status(id, to), RM() ? 0 : 170);
      return;
    }
    if (g.tw && (x < -g.tw * .5 || (v < -.4 && x < -30))) { openW = g.w; g.w.classList.add('open'); g.w.dataset.dir = 'l'; g.card.style.transform = `translate3d(${-g.tw}px,0,0)`; g.w.querySelectorAll('.sw-r button').forEach((b) => b.removeAttribute('tabindex')); return; }
    closeTray(g.w);
  }

  /* ---------- Board: lange drücken, ziehen, ablegen ---------- */
  let kg = null;
  const STEP = { new: 'accepted', accepted: 'preparing', preparing: 'ready', ready: 'done' };
  /* Weg zur Zielspalte: der nächste Schritt; eine neue Bestellung darf direkt in „In Vorbereitung“ (über „Angenommen“) */
  const route = (st, to, own) => { if (own) return null; if (STEP[st] === to) return { to }; if (st === 'new' && to === 'preparing') return { to, via: 'accepted' }; return null; };
  function kDown(e) {
    const card = e.target.closest('.kanban .oc'); if (!card || e.button || e.target.closest('button, a, input')) return false;
    const id = card.id.slice(3), o = order(id); if (!o) return false;
    kg = { card, id, o, pid: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, on: false, over: null };
    kg.t = setTimeout(() => lift(), e.pointerType === 'mouse' ? 220 : 380);
    return true;
  }
  function lift() {
    const g = kg; if (!g) return; g.on = true;
    const r = g.card.getBoundingClientRect(); g.r = r;
    const f = g.card.cloneNode(true); f.removeAttribute('id'); f.classList.add('k-float'); f.setAttribute('aria-hidden', 'true');
    f.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px`; D.appendChild(f); g.f = f;
    g.card.classList.add('k-ghost'); D.classList.add('k-dragging');
    g.cols = [...D.querySelectorAll('.kcol')].map((c) => { const own = c.contains(g.card), rt = route(g.o.status, c.dataset.to, own); c.classList.add(rt ? 'k-ok' : own ? 'k-own' : 'k-no'); return { c, to: c.dataset.to, ok: !!rt, rt }; });
    buzz(14); $('#live').textContent = g.o.code + ' angehoben. In die nächste Spalte ziehen.';
    g.kan = $('#bzKan'); g.loop = requestAnimationFrame(kTick);
    kPos();
  }
  function kPos() { const g = kg; if (!g || !g.f) return; g.f.style.transform = `translate3d(${(g.x - g.x0).toFixed(1)}px,${(g.y - g.y0).toFixed(1)}px,0) rotate(1.5deg) scale(1.03)`; }
  function kTick() {
    const g = kg; if (!g || !g.on) return;
    /* Rand-Scrollen: Board waagerecht, Seite senkrecht */
    const kr = g.kan.getBoundingClientRect(), br = bb.getBoundingClientRect(), E = 48;
    const sx = g.x < kr.left + E ? -(kr.left + E - g.x) : g.x > kr.right - E ? g.x - (kr.right - E) : 0;
    const sy = g.y < br.top + E ? -(br.top + E - g.y) : g.y > br.bottom - E ? g.y - (br.bottom - E) : 0;
    if (sx) g.kan.scrollLeft += clamp(sx * .35, -18, 18);
    if (sy) bb.scrollTop += clamp(sy * .35, -18, 18);
    const el = document.elementFromPoint(g.x, g.y), c = el && el.closest('.kcol'), hit = g.cols.find((x) => x.c === c); if (hit && !hit.c.contains(g.card)) g.last = hit;
    const over = hit && hit.ok ? hit : null;
    if (over !== g.over) { if (g.over) g.over.c.classList.remove('k-over'); g.over = over; if (over) { over.c.classList.add('k-over'); buzz(5); } }
    g.loop = requestAnimationFrame(kTick);
  }
  function kMove(e) {
    const g = kg; if (!g || e.pointerId !== g.pid) return;
    g.x = e.clientX; g.y = e.clientY;
    if (!g.on) { if (Math.hypot(g.x - g.x0, g.y - g.y0) > 8) { clearTimeout(g.t); kg = null; } return; }
    kPos();
  }
  function kEnd(e) {
    const g = kg; if (!g || e.pointerId !== g.pid) return; clearTimeout(g.t); kg = null; if (!g.on) return;
    swallow = true; setTimeout(() => (swallow = false), 80);
    cancelAnimationFrame(g.loop); D.classList.remove('k-dragging');
    const clean = () => { g.cols.forEach((x) => x.c.classList.remove('k-ok', 'k-no', 'k-own', 'k-over')); g.card.classList.remove('k-ghost'); };
    if (e.type !== 'pointercancel' && g.over) { g.f.remove(); clean(); buzz(10); Biz.status(g.id, g.over.rt.to, { via: g.over.rt.via }); return; }
    if (e.type !== 'pointercancel' && g.last) { Biz.toast(STEP[g.o.status] ? 'Nur der nächste Schritt ist möglich: ' + STATUS[STEP[g.o.status]] + '.' : 'Diese Bestellung ist abgeschlossen.', 'info'); }
    g.f.style.transition = 'transform 220ms cubic-bezier(.22,1,.36,1)'; g.f.style.transform = 'none';
    setTimeout(() => { g.f.remove(); clean(); }, RM() ? 0 : 230);
  }

  /* ---------- Bereiche wischen (Touch-Events: der Bereich scrollt senkrecht selbst) ---------- */
  let sg = null;
  const SKIP = '.ocw, .kanban, .tbl-wrap, .chart, input, select, textarea, .periods, .ftabs, .segb, .custom-range, [data-noswipe], .hbars';
  function sStart(e) {
    sg = null;
    if (wide() || e.touches.length !== 1 || Biz.drawerOpen() || kg || cg || e.target.closest(SKIP)) return;
    const t = e.touches[0]; sg = { x0: t.clientX, y0: t.clientY, on: false, s: [[t.clientX, e.timeStamp]], i: BP.indexOf(Biz.V.page) };
  }
  function sMove(e) {
    const g = sg; if (!g) return; const t = e.touches[0], dx = t.clientX - g.x0, dy = t.clientY - g.y0;
    if (!g.on) {
      if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.732) { g.on = true; g.x0 = t.clientX; g.w = bb.firstElementChild; g.W = bb.clientWidth; if (!g.w) { sg = null; return; } g.w.style.transition = 'none'; g.w.style.willChange = 'transform'; }
      else if (Math.abs(dy) > 10) sg = null;
      return;
    }
    let x = t.clientX - g.x0; const edge = (x > 0 && g.i <= 0) || (x < 0 && g.i >= BP.length - 1);
    if (edge) x = x * .25;
    g.x = x; pushS(g, t.clientX, e.timeStamp);
    g.w.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; g.w.style.opacity = (1 - Math.min(.5, Math.abs(x) / g.W * .6)).toFixed(3);
  }
  function sEnd(e) {
    const g = sg; sg = null; if (!g || !g.on) return;
    const v = e.type === 'touchcancel' ? 0 : vel(g.s), x = g.x || 0, dir = x < 0 ? 1 : -1, ni = g.i + dir;
    const go = e.type !== 'touchcancel' && ni >= 0 && ni < BP.length && (Math.abs(x) > g.W * .28 || (Math.abs(v) > .45 && Math.abs(x) > 40));
    g.w.style.transition = 'transform 200ms cubic-bezier(.22,1,.36,1), opacity 200ms ease';
    if (!go) { g.w.style.transform = ''; g.w.style.opacity = ''; setTimeout(() => { if (g.w.isConnected) { g.w.style.transition = ''; g.w.style.willChange = ''; } }, 210); return; }
    g.w.style.transform = `translate3d(${-dir * g.W * .6}px,0,0)`; g.w.style.opacity = '0'; buzz(8);
    setTimeout(() => { Biz.go(BP[ni]); const n = bb.firstElementChild; if (n) n.classList.add(dir > 0 ? 'in-r' : 'in-l'); }, RM() ? 0 : 150);
  }

  function init() {
    D = $('#dlgBiz'); bb = $('#bizBody');
    D.addEventListener('pointerdown', (e) => { if (!kDown(e)) cardDown(e); }, { passive: true });
    D.addEventListener('pointermove', (e) => { kMove(e); cardMove(e); }, { passive: true });
    ['pointerup', 'pointercancel'].forEach((t) => D.addEventListener(t, (e) => { kEnd(e); cardUp(e); }));
    /* Beim Ziehen auf dem Board darf der Browser nicht scrollen */
    D.addEventListener('touchmove', (e) => { if (kg && (kg.on || kg.t)) { if (kg.on && e.cancelable) e.preventDefault(); } }, { passive: false });
    D.addEventListener('contextmenu', (e) => { if (kg) e.preventDefault(); });
    D.addEventListener('click', (e) => { if (swallow) { e.stopPropagation(); e.preventDefault(); swallow = false; } }, true);
    D.addEventListener('click', (e) => { const b = e.target.closest('.sw-r button'); if (b && openW && !b.classList.contains('hold')) setTimeout(() => openW && closeTray(openW), 0); });
    bb.addEventListener('touchstart', sStart, { passive: true });
    bb.addEventListener('touchmove', sMove, { passive: true });
    bb.addEventListener('touchend', sEnd); bb.addEventListener('touchcancel', sEnd);
  }
  return { init };
})();
