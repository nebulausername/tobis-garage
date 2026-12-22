/* ==========================================================================
   Ladebildschirm · Schneekugel-Engine
   Läuft bevorzugt im Worker (/spl.js, OffscreenCanvas): Hintergrund-Schnee,
   3D-Teilchen in der Kugel, Schneehaufen, Mini-Tannen mit Lichtern, Warp beim Abflug.
   Der Main-Thread darf währenddessen die App starten, ohne dass die Kugel ruckelt.
   Fallback: dieselbe Engine im Main-Thread (build.mjs bettet sie in splash.html ein).
   Zeitbasis: Epoch-ms (timeOrigin + now), damit Worker und CSS-Schweben im Takt sind.
   ========================================================================== */
function splEngine(bg, inn, mk, raf, o) {
  var R = Math.random, PI2 = 6.2832, cx = bg.getContext('2d'), ix = inn.getContext('2d');
  var W = 0, H = 0, IS = 0, DPR = 1, F = [], P = [], N = 0, E = 0, hp = 1, hpT = 1, warp = 0, wc = { x: 0, y: 0 };
  var mx = 0, my = 0, tmx = 0, tmy = 0, run = true, last = 0, slow = 0, st = [], weak = !!o.weak, rm = !!o.rm, T0 = o.t0;
  var now0 = function () { return (performance.timeOrigin || 0) + performance.now(); };
  /* Sprites einmal zeichnen */
  var SP = mk(32), g = SP.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
  var GL = mk(32); g = GL.getContext('2d'); gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  gr.addColorStop(0, 'rgba(255,246,214,1)'); gr.addColorStop(.25, 'rgba(255,214,120,.85)'); gr.addColorStop(1, 'rgba(255,180,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
  /* Jahreszeit: Candy = bunte Zuckerperlen und Lollis, Silvester = Feuerwerk hinter der Kugel */
  var sea = o.sea || 'winter', candy = sea === 'candy', PC = ['255,90,110', '255,214,90', '120,230,170', '130,210,255', '255,248,236'], CS = PC.map(function (c) {
    var m = mk(32), q = m.getContext('2d'), z = q.createRadialGradient(13, 12, 1, 16, 16, 15); z.addColorStop(0, 'rgba(255,255,255,1)'); z.addColorStop(.35, 'rgba(' + c + ',1)'); z.addColorStop(.8, 'rgba(' + c + ',.95)'); z.addColorStop(1, 'rgba(' + c + ',0)'); q.fillStyle = z; q.fillRect(0, 0, 32, 32); return m;
  });
  function pearl(i) { return candy ? CS[i % 5] : SP; }
  var B = [], nextB = 500, bt = 0;
  function fire(dt) {
    bt += dt * 1000;
    if (bt > nextB && B.length < (weak ? 3 : 5) && !warp) {
      nextB = bt + 380 + R() * 420; var q = { x: W * (.1 + R() * .8), y: H * (.07 + R() * .2), l: 0, c: PC[Math.floor(R() * 4)], p: [] }, n = weak ? 22 : 34, v0 = Math.min(W, 520) * (.24 + R() * .14);
      for (var i = 0; i < n; i++) { var a = i * PI2 / n, v = v0 * (i % 2 ? 1 : .62) * (.9 + R() * .2); q.p.push([Math.cos(a) * v, Math.sin(a) * v]); }
      B.push(q);
    }
    cx.lineCap = 'round';
    for (var b = B.length; b--;) {
      var u = B[b]; u.l += dt / 1.5; if (u.l >= 1) { B.splice(b, 1); continue; }
      var e1 = 1 - Math.pow(1 - u.l, 3), e0 = 1 - Math.pow(1 - Math.max(0, u.l - .09), 3), gy = H * .06 * u.l * u.l;
      cx.globalAlpha = Math.min(1, (1 - u.l) * 1.6); cx.strokeStyle = 'rgba(' + u.c + ',1)'; cx.lineWidth = 2.2 * (1 - u.l * .5); cx.beginPath();
      for (var k = 0; k < u.p.length; k++) { var w = u.p[k]; cx.moveTo(u.x + w[0] * e0, u.y + w[1] * e0 + gy); cx.lineTo(u.x + w[0] * e1, u.y + w[1] * e1 + gy); }
      cx.stroke();
      if (u.l < .2) { var fs = 90 * (1 - u.l * 5) + 10; cx.drawImage(GL, u.x - fs / 2, u.y - fs / 2, fs, fs); }
    }
    cx.globalAlpha = 1;
  }
  function lolly(c, x, base, h, r, f1, f2) {
    c.strokeStyle = '#FFF8EC'; c.lineWidth = Math.max(2, r * .2); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, base); c.lineTo(x, base - h); c.stroke();
    for (var k = 0; k < 8; k++) { c.fillStyle = k % 2 ? f1 : f2; c.beginPath(); c.moveTo(x, base - h); c.arc(x, base - h, r, k * PI2 / 8, (k + 1) * PI2 / 8); c.closePath(); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = r * .14; c.beginPath(); c.arc(x, base - h, r * .72, 3.4, 4.5); c.stroke();
  }
  var TREE = null, TL = [];
  function tree(c, x, base, h, w) {
    /* Tanne: drei Etagen, Schneekanten, kleiner Stern */
    var tiers = 3;
    for (var k = 0; k < tiers; k++) {
      var tt = base - h * (k * .28), tw = w * (1 - k * .22), th = h * .46;
      c.fillStyle = k % 2 ? '#1F6143' : '#174E36';
      c.beginPath(); c.moveTo(x, tt - th); c.lineTo(x + tw / 2, tt); c.quadraticCurveTo(x, tt + th * .14, x - tw / 2, tt); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = Math.max(1, w * .05); c.lineCap = 'round';
      c.beginPath(); c.moveTo(x - tw * .42, tt - th * .1); c.quadraticCurveTo(x, tt + th * .1, x + tw * .42, tt - th * .1); c.stroke();
      for (var j = 0; j < 4 - k; j++) TL.push({ x: x - tw * .36 + (tw * .72) * (j + .5) / (4 - k), y: tt - th * .16 + Math.sin(j * 1.7) * th * .05, c: ['#FF5A6E', '#FFD27A', '#7FD6FF', '#9CF2B0'][(j + k) % 4], ph: R() * PI2 });
    }
    c.fillStyle = '#5A3418'; c.fillRect(x - w * .06, base, w * .12, h * .12);
    c.fillStyle = '#FFE27A'; c.beginPath(); for (var s = 0; s < 10; s++) { var a = s * PI2 / 10 - 1.5708, r = s % 2 ? w * .05 : w * .12; c.lineTo(x + Math.cos(a) * r, base - h * .84 + Math.sin(a) * r); } c.fill();
  }
  function build() {
    TREE = mk(Math.max(2, Math.round(IS * DPR))); var c = TREE.getContext('2d'); c.scale(DPR, DPR); TL = [];
    if (candy) { lolly(c, IS * .17, IS * .9, IS * .28, IS * .075, '#E8324F', '#FFF8EC'); lolly(c, IS * .84, IS * .9, IS * .24, IS * .065, '#FFC400', '#FF8FA3'); return; }
    tree(c, IS * .2, IS * .86, IS * .26, IS * .2); tree(c, IS * .82, IS * .88, IS * .2, IS * .16);
  }
  function size(w, h, is, dpr) {
    W = w; H = h; IS = is; DPR = dpr;
    /* Hintergrund-Schnee: weiche Flocken brauchen keine Retina-Auflösung → 1× (spart ~75 % Füllrate) */
    var BD = Math.min(1, DPR); bg.width = Math.round(W * BD); bg.height = Math.round(H * BD); cx.setTransform(BD, 0, 0, BD, 0, 0);
    inn.width = Math.round(IS * DPR); inn.height = Math.round(IS * DPR); ix.setTransform(DPR, 0, 0, DPR, 0, 0);
    var nb = Math.round(Math.min(weak ? 90 : 150, W * H / 5200));
    while (F.length < nb) { var z = R(); F.push({ x: R() * W, y: R() * H, z: z, r: .5 + z * z * 2.8, v: 16 + z * 64, p: R() * PI2, a: .3 + z * .55 }); }
    F.length = nb; build();
  }
  N = rm ? 0 : weak ? 110 : 170;
  for (var m = 0; m < N; m++) P.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: .7 + R() * 1.6, g: R() < .14, ph: R() * PI2, rest: true });
  function shake(power) {
    if (rm) return;
    E = Math.min(1.4, E + power); hpT = .45;
    for (var i = 0; i < N; i++) {
      var p = P[i];
      if (p.rest) { var a = R() * PI2, rr = Math.sqrt(R()) * .7; p.x = Math.cos(a) * rr; p.z = Math.sin(a) * rr * .8; p.y = .5 + R() * .3; p.vx = p.vy = p.vz = 0; p.rest = false; }
      p.vx += (R() - .5) * 1.8 * power; p.vz += (R() - .5) * 1.8 * power; p.vy -= (1.2 + R() * 1.8) * power;
    }
  }
  function simIn(dt, t) {
    E *= Math.exp(-dt * .75);
    var resting = 0, floor = Math.min(.7, 1 - .55 * hp), drag = Math.exp(-dt * 1.5);
    for (var i = 0; i < N; i++) {
      var p = P[i]; if (p.rest) { resting++; continue; }
      p.vx += (-p.z * 2.2 * E + (R() - .5) * 3 * E) * dt; p.vz += (p.x * 2.2 * E + (R() - .5) * 3 * E) * dt; p.vy += (.9 - E * .6 * Math.sin(t / 300 + p.ph)) * dt;
      p.vx *= drag; p.vy *= drag; p.vz *= drag; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      var r = Math.sqrt(p.x * p.x + p.y * p.y + p.z * p.z);
      if (r > .9) { var k2 = .9 / r, nx = p.x / r, ny = p.y / r, nz = p.z / r, vn = p.vx * nx + p.vy * ny + p.vz * nz; p.x *= k2; p.y *= k2; p.z *= k2; if (vn > 0) { p.vx -= 1.4 * vn * nx; p.vy -= 1.4 * vn * ny; p.vz -= 1.4 * vn * nz; } }
      if (p.y > floor && E < .3 && p.vy > 0) { p.rest = true; resting++; }
    }
    if (N) hpT = Math.max(hpT, .45 + .55 * resting / N);
    hp += (hpT - hp) * Math.min(1, dt * 3);
  }
  function heap() {
    var h = IS * .4 * hp, top = IS * 1.02 - h, c = IS / 2;
    var gg = ix.createRadialGradient(c, top, 0, c, top, IS * .62);
    gg.addColorStop(0, '#FFFFFF'); gg.addColorStop(.38, candy ? '#FFE9E4' : '#EAF3FF'); gg.addColorStop(.78, candy ? '#FFB9C6' : '#BCD2EE'); gg.addColorStop(1, candy ? '#E88A9C' : '#8FAAD2');
    ix.fillStyle = gg; ix.beginPath(); ix.moveTo(IS * .04, IS * 1.02); ix.lineTo(IS * .04, top + h * .64); ix.ellipse(c, top + h * .64, IS * .46, h * .64, 0, Math.PI, PI2); ix.lineTo(IS * .96, IS * 1.02); ix.closePath(); ix.fill();
    var wg = ix.createRadialGradient(c, IS, 0, c, IS, IS * .4); wg.addColorStop(0, 'rgba(255,190,100,.42)'); wg.addColorStop(1, 'rgba(255,190,100,0)'); ix.fillStyle = wg; ix.fill();
    ix.strokeStyle = 'rgba(255,255,255,.85)'; ix.lineWidth = 1.2; ix.beginPath(); ix.ellipse(c, top + h * .64, IS * .46, h * .64, 0, Math.PI * 1.08, Math.PI * 1.92); ix.stroke();
  }
  function drawIn(t, tx, ty) {
    ix.clearRect(0, 0, IS, IS);
    if (TREE) {
      ix.drawImage(TREE, 0, 0, IS, IS);
      for (var l = 0; l < TL.length; l++) { var L = TL[l], tw = .5 + .5 * Math.sin(t / 260 + L.ph); ix.globalAlpha = .35 + .65 * tw; var d0 = IS * (.035 + .02 * tw); ix.drawImage(GL, L.x - d0 / 2, L.y - d0 / 2, d0, d0); ix.globalAlpha = 1; ix.fillStyle = L.c; ix.fillRect(L.x - .9, L.y - .9, 1.8, 1.8); }
    }
    heap();
    var ay = tx * .55, ax = ty * .35, ca = Math.cos(ay), sa = Math.sin(ay), cb = Math.cos(ax), sb = Math.sin(ax), c = IS / 2, Rp = IS * .49, f = 2.8;
    for (var i = 0; i < N; i++) {
      var p = P[i]; if (p.rest) continue;
      var x = p.x * ca - p.z * sa, z1 = p.x * sa + p.z * ca, y = p.y * cb - z1 * sb, zz = p.y * sb + z1 * cb, sc = f / (f + zz);
      var X = c + x * sc * Rp, Y = c + y * sc * Rp, rr = p.s * sc * (IS / 230);
      if (p.g) { var tw2 = .5 + .5 * Math.sin(t / 120 + p.ph); ix.globalAlpha = .4 + .6 * tw2; var dg = rr * (3 + 2 * tw2); ix.drawImage(GL, X - dg / 2, Y - dg / 2, dg, dg); }
      else { ix.globalAlpha = .55 + .4 * (1 - (zz + 1) / 2); var d2 = rr * 2.6; ix.drawImage(pearl(i), X - d2 / 2, Y - d2 / 2, d2, d2); }
    }
    ix.globalAlpha = 1;
  }
  function drawBg(dt, t) {
    var wind = Math.sin(t / 2400) * 14;
    cx.clearRect(0, 0, W, H);
    if (sea === 'silvester' && !rm) fire(dt);
    if (warp) { cx.strokeStyle = '#FFFFFF'; cx.lineCap = 'round'; }
    for (var j = 0; j < F.length; j++) {
      var q = F[j], px = q.x, py = q.y;
      if (warp) { var dx = q.x - wc.x, dy = q.y - wc.y, dl = Math.sqrt(dx * dx + dy * dy) || 1, sp = warp * (300 + q.z * 1400) * dt; q.x += dx / dl * sp; q.y += dy / dl * sp; }
      else if (!rm) { q.y += q.v * dt; q.p += dt * (.6 + q.z); q.x += (wind * (.3 + q.z) + Math.sin(q.p) * 10 * q.z) * dt; }
      if (warp) {
        /* Warp: wer den Rand verlässt, startet wieder nahe der Kugelmitte (kein Streifen quer übers Bild) */
        if (q.x < -6 || q.x > W + 6 || q.y < -6 || q.y > H + 6) { var an = R() * PI2, rd = 8 + R() * 40; q.x = wc.x + Math.cos(an) * rd; q.y = wc.y + Math.sin(an) * rd; continue; }
        cx.globalAlpha = q.a; cx.lineWidth = q.r; cx.beginPath(); cx.moveTo(px, py); cx.lineTo(q.x, q.y); cx.stroke(); continue;
      }
      if (q.y > H + 6) { q.y = -6; q.x = R() * W; } if (q.x > W + 6) q.x = -6; if (q.x < -6) q.x = W + 6;
      cx.globalAlpha = q.a;
      var dd = q.r * 2.6; cx.drawImage(pearl(j), q.x - dd / 2, q.y - dd / 2, dd, dd);
    }
    cx.globalAlpha = 1;
  }
  function frame() {
    if (!run) return;
    var t = now0(), dt = Math.min(.05, last ? (t - last) / 1000 : .016);
    if (last) { st.push(t - last); if (dt > .034) { if (++slow > 30 && F.length > 50) { F.length = Math.round(F.length * .7); slow = 0; } } else slow = Math.max(0, slow - 1); }
    last = t;
    /* Schweben im Takt der CSS-Animation (alternate, ease-in-out ≈ Kosinus) + Neigung vom Finger */
    var s = t - T0, tx = rm ? 0 : -.35 * Math.cos(Math.PI * s / 4710), ty = rm ? 0 : -.22 * Math.cos(Math.PI * s / 5970);
    mx += (tmx - mx) * Math.min(1, dt * 6); my += (tmy - my) * Math.min(1, dt * 6);
    if (!rm) { simIn(dt, t); drawIn(t, tx + mx * .8, ty + my * .8); }
    drawBg(dt, t);
    raf(frame);
  }
  return {
    size: size, shake: shake,
    start: function () { if (!rm) drawIn(now0(), 0, 0); raf(frame); },
    tilt: function (x, y) { tmx = x; tmy = y; },
    warp: function (x, y) { wc.x = x; wc.y = y; warp = 1; },
    stop: function () { run = false; },
    stats: function () { var a = st; st = []; return a; }
  };
}
