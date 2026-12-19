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
  /* Kachel 390 × 420: zwei Regalböden, Pfosten links und rechts – wiederholt sich nach unten und zur Seite */
  function shelfTile() {
    const r = rnd(7331); let g = '';
    [190, 400].forEach((base) => {
      let x = 20; while (x < 356) { const [s, w] = item(r, x, base); g += s; x += w + 6 + Math.floor(r() * 8); }
      g += `<rect x="0" y="${base}" width="390" height="13" fill="#E3A574"/><rect x="0" y="${base + 13}" width="390" height="5" fill="#B87445"/><rect x="0" y="${base + 18}" width="390" height="14" fill="${INK}" opacity=".07"/><path d="M0 ${base + 3}h390" stroke="#FFE0C2" stroke-width="2"/>`;
    });
    g += `<rect x="0" y="0" width="9" height="420" fill="#D3925F"/><rect x="381" y="0" width="9" height="420" fill="#D3925F"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 420" width="390" height="420">${g}</svg>`;
  }
  const lamp = (x, len, d) => `<div class="ld-lamp" style="left:${x}%;--len:${len}px;--d:${d}s"><svg viewBox="0 0 60 50" aria-hidden="true"><path d="M30 0v8" stroke="${INK}" stroke-width="2"/><path d="M8 34c0-14 10-24 22-24s22 10 22 24z" fill="#D91E3A" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M14 28c1-7 6-12 12-13" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".6"/><ellipse cx="30" cy="35" rx="11" ry="5" fill="#FFF3B0"/></svg><i></i></div>`;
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
  let el = null, pg = null, sh = null, lp = null, bk = null, fr = null, ph = 0, max = 1, raf = 0, tx = 0, ty = 0, gx = 0, gy = 0, live = false;
  const still = () => RM() || document.documentElement.classList.contains('q-rm');
  function build() {
    if (el || !(pg = $('#pg-entdecken'))) return;
    el = document.createElement('div'); el.className = 'ld'; el.setAttribute('aria-hidden', 'true');
    const tile = 'url("data:image/svg+xml,' + encodeURIComponent(shelfTile()) + '")';
    el.innerHTML = `<div class="ld-in" data-px="laden"><div class="ld-l ld-back"><span class="ld-glow"></span></div><div class="ld-l ld-shelf"></div>
      <div class="ld-veil"></div><div class="ld-l ld-lamps">${lamp(14, 40, 0)}${lamp(50, 18, -1.3)}${lamp(84, 52, -2.1)}</div>
      <div class="ld-l ld-front">${counter()}</div></div>`;
    pg.prepend(el);
    bk = $('.ld-back', el); sh = $('.ld-shelf', el); lp = $('.ld-lamps', el); fr = $('.ld-front', el);
    sh.style.backgroundImage = tile;
    measure(); Pager.measure();
    pg.addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', () => { measure(); kick(); }, { passive: true });
    if (matchMedia('(pointer: fine)').matches) addEventListener('pointermove', (e) => { if (Pager.cur() !== 0) return; gx = e.clientX / innerWidth - .5; gy = e.clientY / innerHeight - .5; kick(); }, { passive: true });
    /* Inhalt der Seite wächst (Karten kommen nach) → Höhe nachmessen */
    if (window.ResizeObserver) new ResizeObserver(() => { measure(); kick(); }).observe($('.pg', pg));
    requestAnimationFrame(() => { el.classList.add('in'); frame(); });
  }
  function measure() {
    if (!el) return;
    ph = pg.clientHeight || innerHeight; max = Math.max(1, pg.scrollHeight - ph);
    el.style.setProperty('--ldh', ph + 'px'); el.style.setProperty('--ph', ph + 'px');
    sh.style.height = Math.ceil(ph * 1.15 + max * .3 + 80) + 'px';
  }
  function kick() { if (!raf && el) raf = requestAnimationFrame(frame); }
  function frame() {
    raf = 0; if (!el) return;
    const y = pg.scrollTop, p = Math.min(1, Math.max(0, y / max));
    if (still()) { [bk, sh, lp].forEach((x) => (x.style.transform = '')); fr.style.transform = 'translate3d(0,0,0)'; return; }
    /* Zeiger weich nachziehen (Feder ohne Überschwingen) */
    tx += (gx - tx) * .12; ty += (gy - ty) * .12;
    const moving = Math.abs(gx - tx) > .002 || Math.abs(gy - ty) > .002;
    bk.style.transform = `translate3d(${(tx * -6).toFixed(2)}px,${(-y * .04 + ty * -4).toFixed(1)}px,0)`;
    sh.style.transform = `translate3d(${(tx * -14).toFixed(2)}px,${(-y * .3 + ty * -8).toFixed(1)}px,0) scale(${(1 + p * .1).toFixed(4)})`;
    lp.style.transform = `translate3d(${(tx * -20).toFixed(2)}px,${(-y * .75).toFixed(1)}px,0)`;
    /* Theke: in den letzten 30 % der Seite von unten herein (eingefedert) */
    const t = Math.min(1, Math.max(0, (p - .7) / .3)), e = 1 - Math.pow(1 - t, 3);
    fr.style.transform = `translate3d(${(tx * -34).toFixed(2)}px,${((1 - e) * 105).toFixed(2)}%,0)`;
    if (moving) kick();
  }
  /* erst nach dem ersten Bild und nur, wenn Entdecken existiert; Leerlauf bevorzugt */
  function boot() { const go = () => build(); if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 1500 }); else setTimeout(go, 600); }
  return { boot, measure: () => { measure(); kick(); } };
})();
