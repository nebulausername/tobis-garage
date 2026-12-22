/* ==========================================================================
   LADEN-KULISSE · Entdecken (3D-Tiefe beim Scrollen)
   Hinter der Seite steht der Laden als Bühne aus Ebenen, die unterschiedlich schnell laufen:
     Rückwand (fast fest) → Regale voller Ware (0,3×, Kamera fährt leicht hinein)
     → Schleier für Lesbarkeit → Hängelampen (0,75×) → Theke (fährt am Seitenende hoch).
   Die Zeigerposition kippt die Ebenen zusätzlich gegeneinander (nur Maus und Stift).
   Nur transform und opacity, eine rAF-Schleife und nur solange Entdecken aktiv ist.
   Bei „Weniger Bewegung“ und .q-rm steht die Kulisse still. Aufbau erst nach dem ersten Bild (LCP bleibt gleich).
   ========================================================================== */
const Laden = (() => {
  const INK = '#220E18';
  /* deterministischer Zufall, damit das Regal bei jedem Besuch gleich aussieht */
  const rnd = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const COL = ['#FF8FA8', '#7ED98F', '#FFDC45', '#8FB0FF', '#FFB020', '#C9A8FF', '#FF6B5A', '#5FD4C8', '#FFD3DD'];
  function item(r, x, base) {
    const c = COL[Math.floor(r() * COL.length)], c2 = COL[Math.floor(r() * COL.length)], k = r();
    const st = `stroke="${INK}" stroke-opacity=".55" stroke-width="1.4" stroke-linejoin="round"`;
    if (k < .34) { const h = 40 + r() * 10; return [`<g><rect x="${x}" y="${base - h}" width="24" height="${h}" rx="5" fill="${c}" ${st}/><rect x="${x}" y="${base - h * .62}" width="24" height="${h * .3}" fill="#FFF8EC" opacity=".9"/><circle cx="${x + 12}" cy="${base - h * .47}" r="4" fill="${c2}"/><rect x="${x + 3}" y="${base - h - 3}" width="18" height="4" rx="1.5" fill="#D8D2DC" ${st}/><path d="M${x + 5} ${base - h + 6}v${h - 12}" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".55"/></g>`, 30]; }
    if (k < .6) { const h = 48 + r() * 12, w = 34; let z = ''; for (let i = 0; i <= 6; i++) z += `${i ? 'L' : 'M'}${x + i * w / 6} ${base - h + (i % 2 ? -4 : 0)}`; return [`<g><path d="M${x} ${base - h}L${x + w} ${base - h}L${x + w - 3} ${base}L${x + 3} ${base}Z" fill="${c}" ${st}/><path d="${z}" fill="none" ${st}/><circle cx="${x + w / 2}" cy="${base - h * .45}" r="8" fill="#FFF8EC" opacity=".92"/><circle cx="${x + w / 2}" cy="${base - h * .45}" r="4.2" fill="${c2}"/><path d="M${x + 6} ${base - h + 8}l-1.4 ${h - 16}" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".5"/></g>`, 40]; }
    if (k < .82) { const h = 34 + r() * 6; return [`<g><rect x="${x}" y="${base - h}" width="32" height="${h}" rx="9" fill="#FFFFFF" fill-opacity=".55" ${st}/><g fill="${c}"><circle cx="${x + 9}" cy="${base - 9}" r="5"/><circle cx="${x + 21}" cy="${base - 8}" r="5"/><circle cx="${x + 15}" cy="${base - 17}" r="5" fill="${c2}"/><circle cx="${x + 23}" cy="${base - 21}" r="4.4"/><circle cx="${x + 9}" cy="${base - 22}" r="4.4" fill="${c2}"/></g><rect x="${x + 4}" y="${base - h - 6}" width="24" height="8" rx="2.5" fill="${c2}" ${st}/><path d="M${x + 5} ${base - h + 7}v${h - 14}" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/></g>`, 38]; }
    const h = 58 + r() * 10; return [`<g><path d="M${x + 4} ${base}h12a2 2 0 0 0 2-2v-${h - 24}c0-6-5-8-5-14v-6h-6v6c0 6-5 8-5 14v${h - 24}a2 2 0 0 0 2 2z" fill="${c}" ${st}/><rect x="${x + 6.5}" y="${base - h + 2}" width="7" height="5" rx="1" fill="${c2}" ${st}/><rect x="${x + 2}" y="${base - h * .46}" width="16" height="${h * .22}" fill="#FFF8EC" opacity=".9"/><path d="M${x + 5} ${base - h * .62}v${h * .5}" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55"/></g>`, 24];
  }
  /* Kachel 390 × 420: zwei Regalböden, Pfosten links und rechts – wiederholt sich nach unten und zur Seite.
     far: hintere Regalreihe mit eingebackener Unschärfe und Dunst (wird einmal gerastert, kostet beim Scrollen nichts) */
  function shelfTile(seed, far) {
    const r = rnd(seed); let g = '';
    [190, 400].forEach((base) => {
      let x = 20; while (x < 356) { const [s, w] = item(r, x, base); g += s; x += w + 6 + Math.floor(r() * 8); }
      g += `<rect x="0" y="${base}" width="390" height="13" fill="#E3A574"/><rect x="0" y="${base + 13}" width="390" height="5" fill="#B87445"/><rect x="0" y="${base + 18}" width="390" height="14" fill="${INK}" opacity=".07"/><path d="M0 ${base + 3}h390" stroke="#FFE0C2" stroke-width="2"/>`;
    });
    g += `<rect x="0" y="0" width="9" height="420" fill="#D3925F"/><rect x="381" y="0" width="9" height="420" fill="#D3925F"/>`;
    if (far) g = `<defs><filter id="b" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="2.2"/></filter></defs><g filter="url(#b)">${g}</g><rect width="390" height="420" fill="#FBE3E4" opacity=".42"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 420" width="390" height="420">${g}</svg>`;
  }
  const svgUrl = (x) => 'url("data:image/svg+xml,' + encodeURIComponent(x) + '")';
  /* Staub im Lichtkegel: wenige Teilchen, nur transform/opacity */
  const motes = () => [0, 1, 2, 3].map((k) => `<b style="--mx:${(k * 23 + 7) % 60 - 30}px;--md:${-(k * 1.7).toFixed(1)}s;--ms:${(5 + k * 1.3).toFixed(1)}s"></b>`).join('');
  const lamp = (x, len, d) => `<div class="ld-lamp" style="left:${x}%;--len:${len}px;--d:${d}s"><svg viewBox="0 0 60 50" aria-hidden="true"><path d="M30 0v8" stroke="${INK}" stroke-width="2"/><path d="M8 34c0-14 10-24 22-24s22 10 22 24z" fill="#D91E3A" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M14 28c1-7 6-12 12-13" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".6"/><ellipse cx="30" cy="35" rx="11" ry="5" fill="#FFF3B0"/></svg><i></i><span class="ld-mote">${motes()}</span></div>`;
  const counter = () => `<svg viewBox="0 0 390 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <g stroke="${INK}" stroke-width="2.2" stroke-linejoin="round">
      <rect x="40" y="38" width="44" height="44" rx="12" fill="#fff" fill-opacity=".6"/><rect x="46" y="30" width="32" height="10" rx="3" fill="#FF8FA8"/>
      <rect x="292" y="24" width="56" height="58" rx="8" fill="#5A4A55"/><rect x="300" y="32" width="40" height="18" rx="3" fill="#9FF0C0"/><rect x="286" y="80" width="68" height="6" rx="2" fill="#3F3238"/>
      <rect x="0" y="84" width="390" height="18" rx="4" fill="#F2B37E"/><rect x="10" y="102" width="370" height="70" fill="#D91E3A"/>
    </g>
    <g fill="#FFDC45" stroke="${INK}" stroke-width="1.4"><circle cx="52" cy="70" r="6"/><circle cx="66" cy="64" r="6" fill="#7ED98F"/><circle cx="70" cy="74" r="5" fill="#8FB0FF"/><circle cx="56" cy="58" r="5" fill="#FF6B5A"/></g>
    <path d="M0 88h390" stroke="#FFE0C2" stroke-width="3"/>
    <text x="195" y="128" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="20" letter-spacing="2" fill="#FFF8EC">THEKE · HIER GIBT’S STEMPEL</text>
    <path d="M10 118h370" stroke="#fff" stroke-opacity=".25" stroke-width="2"/></svg>`;
  let el = null, pg = null, sh = null, fa = null, w1 = null, w2 = null, lp = null, bk = null, fr = null, ph = 0, max = 1, raf = 0;
  let tx = 0, ty = 0, gx = 0, gy = 0, cy = 0, intro = 1, t0 = 0, b0 = null;
  /* PERF: wie die Hero-Szene läuft die Kamerafahrt nur auf starken Geräten (FX-Stufe „high“). Auf schwachen (q-std) steht die Kulisse –
     dort kostete das Mitführen der 7 Ebenen beim Scrollen jedes Bild Stil + Ebenenaufbau im Hauptthread */
  const still = () => { const c = document.documentElement.classList; return RM() || c.contains('q-rm') || c.contains('q-std'); };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  function build() {
    if (el || !(pg = $('#pg-entdecken'))) return;
    el = document.createElement('div'); el.className = 'ld'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<div class="ld-in" data-px="laden"><div class="ld-l ld-back"><span class="ld-glow"></span></div><div class="ld-tl"><div class="ld-l ld-far"></div></div><div class="ld-tl"><div class="ld-l ld-shelf"></div></div>
      <div class="ld-veil"></div><div class="ld-l ld-lamps">${lamp(14, 40, 0)}${lamp(50, 18, -1.3)}${lamp(84, 52, -2.1)}</div>
      <div class="ld-l ld-front">${counter()}</div></div>`;
    pg.prepend(el);
    bk = $('.ld-back', el); fa = $('.ld-far', el); sh = $('.ld-shelf', el); lp = $('.ld-lamps', el); fr = $('.ld-front', el); [w1, w2] = $$('.ld-tl', el);
    sh.style.backgroundImage = svgUrl(shelfTile(7331)); fa.style.backgroundImage = svgUrl(shelfTile(4242, true));
    const gated0 = document.documentElement.classList.contains('gated');
    cy = gated0 ? 0 : pg.scrollTop; measure(); Pager.measure();
    pg.addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', () => { measure(); kick(); }, { passive: true });
    const here = () => Pager.cur() === 0 && !document.hidden;
    if (matchMedia('(pointer: fine)').matches) addEventListener('pointermove', (e) => { if (!here()) return; gx = e.clientX / innerWidth - .5; gy = e.clientY / innerHeight - .5; kick(); }, { passive: true });
    /* Handy-Neigung (Android ohne Rückfrage; iOS braucht eine Erlaubnis und bleibt deshalb ohne) – Ausgangslage = erste Messung */
    else if ('DeviceOrientationEvent' in window && typeof DeviceOrientationEvent.requestPermission !== 'function') addEventListener('deviceorientation', (e) => {
      if (!here() || e.gamma == null) return; if (b0 == null) b0 = e.beta;
      /* PERF: Sensorrauschen (< 1°) ignorieren – sonst rechnet der Hauptthread auf Android dauerhaft 60 Bilder/s, auch wenn das Handy ruhig liegt */
      const nx = clamp(e.gamma / 50, -.5, .5), ny = clamp((e.beta - b0) / 50, -.5, .5);
      if (Math.abs(nx - gx) < .02 && Math.abs(ny - gy) < .02) return;
      gx = nx; gy = ny; kick();
    }, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(() => { measure(); kick(); }).observe($('.pg', pg));
    /* Auftritt: die Kamera fährt einmal in den Laden hinein */
    intro = still() ? 0 : 1; t0 = performance.now();
    requestAnimationFrame(() => { el.classList.add('in'); frame(); });
    /* §85 · Lampen/Funken erst nach dem Einblenden starten (siehe .ld:not(.live) in app.css) – sonst laufen sie im Hauptthread */
    setTimeout(() => { el.classList.add('live'); AnimGate.settle(120); }, still() ? 0 : 950);
  }
  function measure() {
    if (!el || document.documentElement.classList.contains('gated')) return;
    ph = pg.clientHeight || innerHeight; max = Math.max(1, pg.scrollHeight - ph);
    el.style.setProperty('--ldh', ph + 'px');
    sh.style.height = Math.ceil(ph * 1.2 + max * .3 + 120) + 'px';
    fa.style.height = Math.ceil(ph * 1.5 + max * .14 + 160) + 'px';
  }
  function kick() { if (!raf && el) raf = requestAnimationFrame(frame); }
  function frame(now) {
    raf = 0; if (!el) return;
    /* PERF: hinter der Club-Tür ist die App per content-visibility ausgeblendet – scrollTop würde in jedem Bild ihr Layout erzwingen.
       Die Kamerafahrt startet erst, wenn die Tür aufgeht (gateClose → Laden.measure) */
    if (document.documentElement.classList.contains('gated')) { t0 = performance.now(); return; }
    const y = pg.scrollTop;
    if (still()) { [bk, fa, sh, lp, w1, w2].forEach((x) => (x.style.transform = '')); fr.style.transform = 'translate3d(0,0,0)'; cy = y; return; }
    /* Kamera mit Trägheit: folgt dem Scrollen weich (kritisch gedämpft), große Sprünge werden begrenzt */
    cy += clamp((y - cy) * .2, -60, 60); if (Math.abs(y - cy) < .3) cy = y;
    tx += (gx - tx) * .1; ty += (gy - ty) * .1;
    const v = y - cy, p = clamp(cy / max, 0, 1);
    if (intro > 0) { const k = clamp(((now || performance.now()) - t0) / 1400, 0, 1); intro = 1 - (1 - Math.pow(1 - k, 4)); }
    const iz = intro * .14, iy = intro * 46;
    /* Kippen in die Tiefe je nach Scrolltempo (bis ±7°), Drehpunkt Bildmitte */
    const tilt = clamp(v * -.05, -7, 7);
    bk.style.transform = `translate3d(${(tx * -6).toFixed(2)}px,${(-cy * .04 + ty * -4).toFixed(1)}px,0) scale(${(1 + iz * .5).toFixed(4)})`;
    /* Hülle (Bildschirmgröße): Kippen und Zoom um die Bildmitte – Ebene darin: nur Verschieben */
    w1.style.transform = `rotateX(${(tilt * .5).toFixed(2)}deg) scale(${(.74 + p * .04 + iz * .6).toFixed(4)})`;
    fa.style.transform = `translate3d(${(tx * -10).toFixed(2)}px,${(-cy * .14 + ty * -6 + iy * .5).toFixed(1)}px,0)`;
    w2.style.transform = `rotateX(${tilt.toFixed(2)}deg) scale(${(1 + p * .1 + iz).toFixed(4)})`;
    sh.style.transform = `translate3d(${(tx * -16).toFixed(2)}px,${(-cy * .3 + ty * -9 + iy).toFixed(1)}px,0)`;
    lp.style.transform = `translate3d(${(tx * -24).toFixed(2)}px,${(-cy * .75 - iy * .6).toFixed(1)}px,0)`;
    /* Theke: in den letzten 30 % der Seite von unten herein (eingefedert) */
    const t = clamp((p - .7) / .3, 0, 1), e = 1 - Math.pow(1 - t, 3);
    fr.style.transform = `translate3d(${(tx * -34).toFixed(2)}px,${((1 - e) * 105).toFixed(2)}%,0)`;
    if (intro > 0 || cy !== y || Math.abs(gx - tx) > .002 || Math.abs(gy - ty) > .002) kick();
  }
  /* erst nach dem ersten Bild und nur, wenn Entdecken existiert; Leerlauf bevorzugt */
  function boot() { const go = () => build(); if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 1500 }); else setTimeout(go, 600); }
  return { boot, measure: () => { measure(); kick(); } };
})();
