/* ==========================================================================
   Händler-Dashboard · Touch (P5.3)
   - Bereiche: waagerecht wischen wechselt Übersicht ↔ Theke ↔ Sortiment ↔ Kunden ↔ Mehr (nur schmal)
   Alles transform/opacity; die Navigation bleibt der gleichwertige Weg.
   ========================================================================== */
const BizTouch = (() => {
  const BP = ['overview', 'orders', 'products', 'customers', 'settings'];
  let bb = null;
  const vel = (s) => { const a = s[0], b = s[s.length - 1]; return b[1] > a[1] ? (b[0] - a[0]) / (b[1] - a[1]) : 0; };
  const pushS = (g, x, t) => { g.s.push([x, t]); while (g.s.length > 2 && t - g.s[0][1] > 80) g.s.shift(); };

  /* ---------- Bereiche wischen (Touch-Events: der Bereich scrollt senkrecht selbst) ---------- */
  let sg = null;
  const SKIP = '.tbl-wrap, .chart, input, select, textarea, .periods, .ftabs, .segb, .custom-range, [data-noswipe], .hbars';
  function sStart(e) {
    sg = null;
    if (wide() || e.touches.length !== 1 || Biz.drawerOpen() || e.target.closest(SKIP)) return;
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
    bb = $('#bizBody');
    bb.addEventListener('touchstart', sStart, { passive: true });
    bb.addEventListener('touchmove', sMove, { passive: true });
    bb.addEventListener('touchend', sEnd); bb.addEventListener('touchcancel', sEnd);
  }
  return { init };
})();
