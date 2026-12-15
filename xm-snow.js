/* Sömmerda Drinks · Schnee-Worker (generiert von dom-drops-src/build.mjs aus v3/snow-engine.js) */
'use strict';
/* ==========================================================================
   Winterzauber · Schnee-Engine
   Läuft bevorzugt in einem Worker auf einem OffscreenCanvas (/xm-snow.js),
   damit der Main-Thread keine Frames für den Schnee rechnen muss.
   Fallback: dieselbe Engine im Main-Thread. build.mjs bettet diese Datei in
   die App ein UND schreibt sie als /xm-snow.js (mit Worker-Anbindung).
   ========================================================================== */
function snowEngine(cv, mkCanvas, raf) {
  const cx = cv.getContext('2d');
  let W = 0, H = 0, DPR = 1, F = [], B = [], wind = 0, run = false, last = 0, slow = 0, lim = 0;
  /* Vorgerenderte Sprites: drawImage statt Pfade pro Flocke und Frame */
  const SD = mkCanvas(32), SC = mkCanvas(64);
  let g = SD.getContext('2d'); g.scale(4, 4); g.beginPath(); g.arc(4, 4, 3.2, 0, 6.283); g.fillStyle = '#FFFFFF'; g.fill(); g.strokeStyle = 'rgba(110,145,200,.55)'; g.lineWidth = .8; g.stroke();
  g = SC.getContext('2d'); g.translate(32, 32); g.strokeStyle = 'rgba(120,160,215,.85)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath();
  for (let i = 0; i < 6; i++) { const a = i * 1.0472, c = Math.cos(a), s = Math.sin(a), r = 28; g.moveTo(0, 0); g.lineTo(c * r, s * r); g.moveTo(c * r * .55 - s * r * .22, s * r * .55 + c * r * .22); g.lineTo(c * r * .55, s * r * .55); g.lineTo(c * r * .55 + s * r * .22, s * r * .55 - c * r * .22); }
  g.stroke();
  function mk() {
    const z = Math.random(), cr = Math.random() < .18;
    return { x: Math.random() * W, y: Math.random() * H - H, z, r: cr ? 3 + z * 3.5 : .9 + z * 2.2, v: 14 + z * 46, p: Math.random() * 6.28, cr, rot: Math.random() * 6.28, rs: (Math.random() - .5) * 1.2 };
  }
  function dot(x, y, r, a) { cx.globalAlpha = a; const d = r * 2.5; cx.drawImage(SD, x - d / 2, y - d / 2, d, d); }
  function crystal(f) { const c = Math.cos(f.rot) * f.r / 28, s = Math.sin(f.rot) * f.r / 28; cx.setTransform(c * DPR, s * DPR, -s * DPR, c * DPR, f.x * DPR, f.y * DPR); cx.drawImage(SC, -32, -32); cx.setTransform(DPR, 0, 0, DPR, 0, 0); }
  function frame(now) {
    if (!run) return;
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    /* adaptiv: dauerhaft langsame Frames → weniger Flocken */
    if (dt > .034) { if (++slow > 40 && lim > 24) { lim = Math.round(lim * .6); F.length = Math.min(F.length, lim); slow = 0; } } else slow = Math.max(0, slow - 1);
    wind *= Math.exp(-dt * 1.6);
    const breeze = Math.sin(now / 3000) * 10 + wind;
    cx.clearRect(0, 0, W, H);
    for (const f of F) {
      f.y += f.v * dt; f.p += dt * (.7 + f.z); f.x += (breeze * (.35 + f.z) + Math.sin(f.p) * 12 * f.z) * dt; f.rot += f.rs * dt;
      if (f.y > H + 8) Object.assign(f, mk(), { y: -8 }); if (f.x > W + 8) f.x = -8; if (f.x < -8) f.x = W + 8;
      if (f.cr) { cx.globalAlpha = .5 + f.z * .45; crystal(f); dot(f.x, f.y, 1.1, .9); } else dot(f.x, f.y, f.r, .55 + f.z * .4);
    }
    for (let i = B.length - 1; i >= 0; i--) {
      const b = B[i]; b.t += dt; b.vx *= Math.exp(-dt * 2.4); b.vy = b.vy * Math.exp(-dt * 2.4) + 60 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      const a = 1 - b.t / b.l; if (a <= 0) { B.splice(i, 1); continue; }
      if (b.g) { cx.globalAlpha = a; cx.fillStyle = '#F2C25A'; cx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2); } else dot(b.x, b.y, b.r, a);
    }
    cx.globalAlpha = 1;
    raf(frame);
  }
  return {
    size(w, h, d) { W = w; H = h; DPR = d; cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0); lim = Math.round(Math.min(70, W * H / 9000)); while (F.length < lim) { const f = mk(); f.y = Math.random() * H; F.push(f); } F.length = Math.min(F.length, lim); },
    run(on) { if (on && !run) { run = true; last = performance.now(); raf(frame); } else if (!on && run) { run = false; B.length = 0; cx.clearRect(0, 0, W, H); } },
    wind(dx) { wind = Math.max(-160, Math.min(160, wind + dx)); },
    burst(x, y, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = 80 + Math.random() * 220; B.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 90, r: 1.2 + Math.random() * 2.4, t: 0, l: .9 + Math.random() * .7, g: Math.random() < .3 }); } }
  };
}

let E = null;
const raf = self.requestAnimationFrame ? (f) => self.requestAnimationFrame(f) : (f) => setTimeout(() => f(performance.now()), 16);
self.onmessage = (e) => {
  const m = e.data || {};
  if (m.t === 'init') { E = snowEngine(m.cv, (n) => new OffscreenCanvas(n, n), raf); E.size(...m.a); return; }
  if (E && typeof E[m.t] === 'function') E[m.t](...(m.a || []));
};
