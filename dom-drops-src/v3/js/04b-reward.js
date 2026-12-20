/* ==========================================================================
   REWARD · Qualitätsstufe · Konfetti (Canvas 2D) · Golden-Stamp-Celebration
   Die Animation erzeugt niemals selbst eine Belohnung: Gutscheine entstehen
   ausschließlich in complete()/issueVoucher(). Hier wird nur angezeigt.
   ========================================================================== */

/* ---------- Adaptive Qualität: Nutzereinstellung, Gerät, gemessene Frames ---------- */
const FX = (() => {
  let tier = 'high', measured = null;
  function decide() {
    if (RM()) tier = 'reduced';
    else {
      const slowHW = (navigator.hardwareConcurrency || 8) <= 4 && (navigator.deviceMemory || 8) <= 4;
      const saveData = navigator.connection && navigator.connection.saveData;
      tier = slowHW || saveData || (measured && (measured.p50 > 20 || measured.p90 > 34)) ? 'standard' : 'high';
    }
    const h = document.documentElement; h.classList.toggle('q-std', tier === 'standard'); h.classList.toggle('q-rm', tier === 'reduced');
    return tier;
  }
  /* misst ~40 Frames im Leerlauf nach dem Start */
  function probe() {
    if (RM()) { decide(); return; }
    const f = []; let last = 0, n = 0;
    const step = (t) => { if (last) f.push(t - last); last = t; if (++n < 42 && document.visibilityState === 'visible') requestAnimationFrame(step); else { if (f.length > 10) { f.sort((a, b) => a - b); measured = { p50: f[f.length >> 1], p90: f[Math.floor(f.length * .9)] }; } decide(); } };
    requestAnimationFrame(step);
  }
  return { probe, decide, tier: () => (RM() ? 'reduced' : tier), measured: () => measured };
})();

/* ---------- Konfetti: ein Canvas, rAF + Delta-Time, stoppt vollständig ---------- */
const Confetti = (() => {
  const COLORS = ['#F6C445', '#FFDC45', '#E8B12C', '#D91E3A', '#FF7AA8', '#FFF8EC', '#8A4DFF'];
  const TYPES = ['strip', 'strip', 'strip', 'star', 'dot', 'gold', 'gold', 'candy'];
  let cv = null, ctx = null, parts = [], raf = 0, last = 0, t0 = 0, W = 0, H = 0, queue = [], onDone = null, slowCheck = 0;
  function size() { const dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function emit(x, y, ang, spread, sp, n) {
    for (let i = 0; i < n; i++) {
      const a = (ang + (Math.random() - .5) * spread) * Math.PI / 180, v = sp * (.55 + Math.random() * .7), z = .62 + Math.random() * .7;
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: Math.random() * 6.28, vr: (Math.random() - .5) * 14, z, type: TYPES[(Math.random() * TYPES.length) | 0], c: COLORS[(Math.random() * COLORS.length) | 0], age: 0, life: 1.25 + Math.random() * .7, fl: Math.random() * 6.28, fv: 6 + Math.random() * 8, wob: Math.random() * 6.28 });
    }
  }
  function star(r) { ctx.beginPath(); for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * .36 : r, a = k * Math.PI / 4 - Math.PI / 2; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
  function candy(s) { ctx.beginPath(); ctx.ellipse(0, 0, s * .62, s * .42, 0, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.moveTo(-s * .55, 0); ctx.lineTo(-s * 1.05, -s * .38); ctx.lineTo(-s * 1.05, s * .38); ctx.closePath(); ctx.moveTo(s * .55, 0); ctx.lineTo(s * 1.05, -s * .38); ctx.lineTo(s * 1.05, s * .38); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(-s * .18, -s * .42, s * .14, s * .84); }
  function frame(now) {
    const dt = Math.min(.034, (now - last) / 1000 || .016); last = now;
    const el = now - t0;
    while (queue.length && queue[0].at <= el) { const q = queue.shift(); emit(q.x, q.y, q.ang, q.spread, q.sp, q.n); }
    /* Live-Drosselung: wenn die ersten Frames zu langsam sind, Partikel halbieren */
    if (slowCheck < 12 && parts.length) { slowCheck++; if (dt > .03 && slowCheck > 4) { parts = parts.filter((_, i) => i % 2); queue.forEach((q) => (q.n = Math.ceil(q.n / 2))); slowCheck = 99; } }
    ctx.clearRect(0, 0, W, H);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.age += dt;
      if (p.age > p.life || p.y > H + 40) { parts.splice(i, 1); continue; }
      const drag = p.type === 'strip' ? 2.6 : 1.7;
      p.vx -= p.vx * drag * dt; p.vy += 1250 * dt; p.vy -= p.vy * drag * dt * .9;
      p.x += (p.vx + (p.type === 'strip' ? Math.sin(p.age * 5 + p.wob) * 38 : 0)) * dt; p.y += p.vy * dt;
      p.rot += p.vr * dt; p.fl += p.fv * dt;
      const fade = p.age > p.life * .72 ? 1 - (p.age - p.life * .72) / (p.life * .28) : 1;
      ctx.save(); ctx.globalAlpha = Math.max(0, fade); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      const s = 7 * p.z;
      if (p.type === 'strip') { ctx.scale(1, Math.cos(p.fl)); ctx.fillStyle = p.c; ctx.fillRect(-s * .9, -s * .32, s * 1.8, s * .64); }
      else if (p.type === 'gold') { const c = Math.cos(p.fl); ctx.scale(Math.abs(c) * .8 + .2, 1); ctx.fillStyle = c > 0 ? '#F6C445' : '#FFF1A8'; ctx.fillRect(-s * .55, -s * .55, s * 1.1, s * 1.1); }
      else if (p.type === 'star') { ctx.fillStyle = p.c === '#FFF8EC' ? '#FFDC45' : p.c; star(s * .95); }
      else if (p.type === 'dot') { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(0, 0, s * .38, 0, 6.283); ctx.fill(); }
      else { ctx.fillStyle = p.c === '#FFF8EC' ? '#FF7AA8' : p.c; candy(s * .8); }
      ctx.restore();
    }
    if ((parts.length || queue.length) && el < 3200 && document.visibilityState === 'visible') raf = requestAnimationFrame(frame);
    else stop();
  }
  function start(canvas, { card, count }) {
    stop(); cv = canvas; ctx = cv.getContext('2d'); if (!ctx || !count) return; size();
    parts = []; queue = []; slowCheck = 0;
    const cx = card ? card.left + card.width / 2 : W / 2, cy = card ? card.top + card.height * .35 : H * .4;
    const side = Math.round(count * .36), mid = count - side * 2, sp = Math.min(1150, 600 + H * .55);
    queue.push({ at: 0, x: -12, y: H * .72, ang: -58, spread: 26, sp, n: Math.ceil(side * .7) }, { at: 0, x: W + 12, y: H * .72, ang: -122, spread: 26, sp, n: Math.ceil(side * .7) });
    queue.push({ at: 110, x: cx, y: cy, ang: -90, spread: 150, sp: sp * .62, n: mid });
    queue.push({ at: 330, x: -12, y: H * .6, ang: -50, spread: 22, sp: sp * .85, n: Math.floor(side * .3) }, { at: 330, x: W + 12, y: H * .6, ang: -130, spread: 22, sp: sp * .85, n: Math.floor(side * .3) });
    t0 = last = performance.now(); raf = requestAnimationFrame(frame);
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; parts = []; queue = []; if (ctx) ctx.clearRect(0, 0, W, H); if (onDone) { const f = onDone; onDone = null; f(); } }
  return { start, stop, running: () => !!raf, count: () => parts.length };
})();

/* ---------- Goldener Sömmerda-Drinks-Stempel (SVG, eindeutige IDs) ---------- */
function goldStamp(uid) {
  const teeth = 28; let d = '';
  for (let i = 0; i <= teeth * 2; i++) { const r = i % 2 ? 49 : 54, a = i / (teeth * 2) * Math.PI * 2; d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(2) + ' ' + (Math.sin(a) * r).toFixed(2); }
  return `<svg viewBox="-60 -60 120 120" aria-hidden="true"><defs><radialGradient id="gs${uid}" cx="34%" cy="28%" r="80%"><stop offset="0" stop-color="#FFF6C4"/><stop offset=".42" stop-color="#F6C445"/><stop offset=".8" stop-color="#D49A1A"/><stop offset="1" stop-color="#9C6A08"/></radialGradient><path id="ga${uid}" d="M-37 0a37 37 0 1 1 74 0a37 37 0 1 1-74 0"/></defs>
    <path d="${d}Z" fill="url(#gs${uid})" stroke="#8A5E06" stroke-width="2" stroke-linejoin="round"/>
    <circle r="44.5" fill="none" stroke="#FFF2B8" stroke-width="1.6" stroke-dasharray="1.6 3.6" opacity=".9"/>
    <circle r="29" fill="none" stroke="#8A5E06" stroke-width="2"/>
    <text font-family="Anton, Impact, sans-serif" font-size="12.5" letter-spacing="2.2" fill="#6E4703"><textPath href="#ga${uid}">SÖMMERDA · REWARD · 6/6 · </textPath></text>
    <path d="M0-19l5 11.6 12.6 1.2-9.5 8.3 2.8 12.4L0 7.2-10.9 13.5l2.8-12.4-9.5-8.3L-5-8.4z" fill="#FFF8DA" stroke="#8A5E06" stroke-width="2" stroke-linejoin="round"/></svg>`;
}
const SPARK4 = '<svg viewBox="-10 -10 20 20" aria-hidden="true"><path d="M0-10C1 -3 3-1 10 0 3 1 1 3 0 10-1 3-3 1-10 0-3-1-1-3 0-10z" fill="currentColor"/></svg>';

/* ---------- Celebration ---------- */
const Reward = (() => {
  let running = false, anims = [], timers = [], replay = false, toasted = new Set();
  const d = () => $('#dlgReward');
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const A = (el, kf, o) => { if (!el) return null; const a = el.animate(kf, Object.assign({ fill: 'both', easing: 'cubic-bezier(.22,1,.36,1)' }, o)); anims.push(a); return a; };
  function voucherHTML() {
    const set = S.settings;
    return `<div class="voucher" id="rwVoucher"><div class="vc-l"><span class="vc-k">Sömmerda Drinks Reward</span><b>${rwG()}</b><small>ab ${eur(set.vMin)} Einkauf · ${set.vDays} Tage gültig</small></div><div class="vc-r" aria-hidden="true">${SPARK4}<span>${set.stampsReq}/${set.stampsReq}</span></div></div>`;
  }
  function build() {
    const m = me(), req = S.settings.stampsReq;
    const card = cardFront(Object.assign({}, m, { stamps: req - 1 }));
    $('#rwIn').innerHTML = `<div class="rwfx-dim" aria-hidden="true"></div>
      <button class="rwfx-skip" type="button" id="rwSkip">Überspringen</button>
      <div class="rwfx-stage">
        <div class="rwfx-card" id="rwCard"><div class="mcard rw-mc"><div class="face front">${card}</div></div>
          <div class="rwfx-gold" aria-hidden="true"></div><div class="rwfx-wave" aria-hidden="true"></div>
          <svg class="rwfx-lines" viewBox="0 0 100 63" preserveAspectRatio="none" aria-hidden="true"><rect x="2.2" y="2.2" width="95.6" height="58.6" rx="6" pathLength="100"/></svg>
          <span class="rwfx-ring" aria-hidden="true"></span><span class="rwfx-stamp" id="rwStamp" aria-hidden="true">${goldStamp('r' + Date.now().toString(36))}</span>
          ${[0, 1, 2, 3].map((i) => `<span class="rwfx-spk s${i}" aria-hidden="true">${SPARK4}</span>`).join('')}
        </div>
        <h2 class="rwfx-h" id="rwH">${req} von ${req}!</h2>
        <p class="rwfx-p">Dein ${rwG()} ist bereit.<small>Voll gestempelt. Gilt beim nächsten Einkauf ab ${eur(S.settings.vMin)}.</small></p>
        ${voucherHTML()}
        <div class="rwfx-act"><button class="btn btn-y btn-wide" type="button" data-rw-pick>${ICON.gift}Jetzt einlösen</button><button class="btn btn-g-l btn-wide" type="button" data-rw-later>Code später eingeben</button></div>
      </div>`;
  }
  /* Position des letzten Stempelfelds relativ zur Karte */
  function placeStamp() {
    const card = $('#rwCard'), slots = $$('#rwCard .st'), last = slots[slots.length - 1], st = $('#rwStamp'), ring = $('#rwIn .rwfx-ring');
    if (!card || !last) return null;
    const cr = card.getBoundingClientRect(), r = last.getBoundingClientRect(), sz = r.width * 1.32;
    [st, ring].forEach((el) => { el.style.width = el.style.height = sz + 'px'; el.style.left = (r.left - cr.left + r.width / 2 - sz / 2) + 'px'; el.style.top = (r.top - cr.top + r.height / 2 - sz / 2) + 'px'; });
    return last;
  }
  function finalState() {
    const req = S.settings.stampsReq, slots = $$('#rwCard .st'), last = slots[slots.length - 1];
    if (last) { last.classList.add('on', 'gold'); last.classList.remove('gift'); const f = $('#rwCard .f-prog'); if (f) f.textContent = req + '/' + req; }
    $('#rwIn').classList.add('done');
  }
  function skip() {
    if (!running) return;
    timers.forEach(clearTimeout); timers = [];
    anims.forEach((a) => { try { a.finish(); } catch (e) { /* bereits beendet */ } });
    Confetti.stop(); finalState(); running = false;
    const b = $('#rwIn [data-rw-pick]'); if (b) b.focus({ preventScroll: true });
  }
  function close() { skip(); closeDlg(d(), () => { anims.forEach((a) => a.cancel()); anims = []; renderClub(); }); }
  function play(o = {}) {
    const dlg = d(); if (!dlg || dlg.open) return;
    replay = !!o.replay;
    if (!replay) { const v = celebrationDue(); if (!v) return; v.celebrated = true; v.shownAt = Date.now(); save(); }   // Status zuerst sichern
    $$('dialog[open]').forEach((x) => { if (x !== dlg && x.id !== 'dlgBiz') x.close(); });
    build(); anims = []; timers = []; running = true;
    $('#rwIn').classList.remove('done'); $('#rwIn').classList.toggle('replay', replay);
    dlg.classList.remove('closing'); dlg.showModal();
    const tier = FX.tier(), card = $('#rwCard'), last = placeStamp();
    announce((S.settings.stampsReq) + ' von ' + S.settings.stampsReq + ' Stempeln. Dein ' + rwG() + ' ist bereit.');
    $('#rwSkip').focus({ preventScroll: true });
    const ids = ['.rwfx-h', '.rwfx-p', '#rwVoucher', '.rwfx-act'];
    if (tier === 'reduced') {
      /* Reduced Motion: kurze, klare Statusübergänge – kein Flug, keine Rotation, kein Konfetti */
      A($('#rwIn .rwfx-dim'), [{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
      A(card, [{ opacity: 0 }, { opacity: 1 }], { duration: 180 });
      at(180, () => { if (last) { last.classList.add('on', 'gold'); last.classList.remove('gift'); } A($('#rwStamp'), [{ opacity: 0 }, { opacity: 1 }], { duration: 160 }); A($('#rwIn .rwfx-gold'), [{ opacity: 0 }, { opacity: 1 }], { duration: 200 }); });
      ids.forEach((s, i) => A($(s, $('#rwIn')), [{ opacity: 0 }, { opacity: 1 }], { duration: 180, delay: 260 + i * 60 }));
      at(560, () => { finalState(); running = false; });
      return;
    }
    /* PHASE 1 · Anticipation 0–250 ms */
    const src = !replay && Pager.cur() === 4 ? $('#mcard').getBoundingClientRect() : null, cr = card.getBoundingClientRect();
    const from = src && src.width ? `translate3d(${(src.left + src.width / 2) - (cr.left + cr.width / 2)}px,${(src.top + src.height / 2) - (cr.top + cr.height / 2)}px,0) scale(${(src.width / cr.width).toFixed(3)})` : 'translate3d(0,40px,0) scale(.92)';
    A($('#rwIn .rwfx-dim'), [{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
    A(card, [{ transform: from, opacity: src ? 1 : 0 }, { transform: 'none', opacity: 1 }], { duration: 300 });
    A($('#rwIn .rwfx-ring'), [{ transform: 'scale(.55)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 200, delay: 110 });
    ids.forEach((s) => { const el = $(s, $('#rwIn')); if (el) el.style.opacity = '0'; });
    /* PHASE 2 · Golden Stamp 250–550 ms: Fall, Aufprall, Kompression */
    A($('#rwStamp'), [
      { transform: 'translate3d(0,-74px,0) perspective(400px) rotateX(38deg) rotate(-16deg) scale(1.5)', opacity: 0, offset: 0 },
      { opacity: 1, offset: .25 },
      { transform: 'translate3d(0,0,0) perspective(400px) rotateX(0) rotate(-6deg) scale(1)', opacity: 1, offset: .72, easing: 'cubic-bezier(.5,0,.75,0)' },
      { transform: 'translate3d(0,0,0) rotate(-6deg) scale(1.12,.86)', offset: .84 },
      { transform: 'translate3d(0,0,0) rotate(-6deg) scale(.97,1.04)', offset: .93 },
      { transform: 'translate3d(0,0,0) rotate(-6deg) scale(1)', opacity: 1, offset: 1 }
    ], { duration: 300, delay: 250, easing: 'cubic-bezier(.33,0,.67,1)' });
    at(466, () => {
      if (last) { last.classList.add('on', 'gold'); last.classList.remove('gift'); }
      const f = $('#rwCard .f-prog'); if (f) f.textContent = S.settings.stampsReq + '/' + S.settings.stampsReq;
      A(card, [{ transform: 'none' }, { transform: 'translate3d(0,4px,0) scale(.985)', offset: .35 }, { transform: 'none' }], { duration: 220, easing: 'ease-out', fill: 'none' });
      A($('#rwIn .rwfx-ring'), [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.7)', opacity: 0 }], { duration: 420 });
      buzz(14);
    });
    A($('#rwIn .rwfx-wave'), [{ transform: 'translate3d(-130%,0,0) skewX(-18deg)', opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .8 }, { transform: 'translate3d(130%,0,0) skewX(-18deg)', opacity: 0 }], { duration: 520, delay: 480, easing: 'cubic-bezier(.45,0,.25,1)' });
    /* PHASE 3 · Kartenverwandlung 550–950 ms */
    A($('#rwIn .rwfx-gold'), [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 550, easing: 'ease-out' });
    A($('#rwIn .rwfx-lines rect'), [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: 420, delay: 560, easing: 'cubic-bezier(.65,0,.35,1)' });
    $$('#rwIn .rwfx-spk').forEach((s, i) => A(s, [{ transform: 'scale(0) rotate(0)', opacity: 0 }, { transform: 'scale(1.15) rotate(40deg)', opacity: 1, offset: .55 }, { transform: 'scale(.9) rotate(70deg)', opacity: .95 }], { duration: 420, delay: 640 + i * 70 }));
    /* PHASE 4 · Konfetti 650–2300 ms */
    const mob = innerWidth < 700, count = tier === 'high' ? (mob ? 56 : 96) : (mob ? 30 : 52);
    at(650, () => Confetti.start($('#rwCanvas'), { card: card.getBoundingClientRect(), count }));
    /* PHASE 5 · Reveal 950–1600 ms */
    A($('.rwfx-h', $('#rwIn')), [{ transform: 'translate3d(0,10px,0) scale(.6)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], { duration: 380, delay: 950 });
    A($('.rwfx-p', $('#rwIn')), [{ transform: 'translate3d(0,8px,0)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: 1060 });
    A($('#rwVoucher'), [{ transform: 'perspective(700px) rotateX(-88deg)', opacity: 0 }, { transform: 'perspective(700px) rotateX(10deg)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 460, delay: 1150, easing: 'cubic-bezier(.2,.9,.3,1.1)' });
    A($('.rwfx-act', $('#rwIn')), [{ transform: 'translate3d(0,10px,0)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 280, delay: 1380 });
    at(1660, () => { ids.forEach((s) => { const el = $(s, $('#rwIn')); if (el) el.style.opacity = ''; }); running = false; finalState(); });
  }
  /* Auslösen: nur wenn ein nicht gezeigter Gutschein existiert */
  function checkDue() {
    const v = celebrationDue(); if (!v) return;
    if (Pager.cur() === 4) { if (!anyOpen() && document.visibilityState === 'visible') stampWhenVisible(); return; }
    if (!toasted.has(v.id)) { toasted.add(v.id); toast('Deine Belohnung ist bereit!', 'gift', { label: 'Ansehen', fn: () => { $$('dialog[open]').forEach((x) => x.id !== 'dlgBiz' && closeDlg(x)); if ($('#dlgBiz').open) Biz.close(); setTimeout(() => Pager.go(4), 260); } }); }
  }
  /* ---------- Prämienauswahl ---------- */
  let pick = null;
  function openPicker() {
    if (!openVoucher()) { toast('Noch keine Prämie freigeschaltet.', 'info'); return; }
    const v = openVoucher(); pick = (v && v.wish) || null; renderPicker(); openDlg($('#dlgRw'));
  }
  function renderPicker() {
    const opts = rewardOptions(), v = openVoucher();
    $('#rwPickBody').innerHTML = `<p class="rw-lead">Deine volle Karte ist ein <b>${rwG()}</b> für deinen nächsten Einkauf (nicht für Vapes, Alkohol oder Energy-Drinks). Wenn du magst, merk dir hier schon einen Wunsch – an der Theke zeigst du den Gutschein-Code.</p>
      ${v ? `<div class="rw-code">${QR.svg('SD RW ' + v.id, 'Gutschein-Code ' + v.id)}<span><small>Gutschein an der Theke zeigen</small><b>${esc(v.id)}</b><em>${pick ? 'Wunsch: ' + esc((prod(pick) || {}).name || '') : 'Noch kein Wunsch gewählt'}</em></span></div>` : ''}
      <div class="rw-grid" role="radiogroup" aria-label="Wunsch für deinen Gutschein wählen">${opts.map((p) => { const left = avail(p.id), out = left <= 0 || !p.active; return `<button class="rwc${pick === p.id ? ' sel' : ''}" type="button" role="radio" aria-checked="${pick === p.id}" data-rwp="${p.id}"${out ? ' disabled' : ''} style="--c:${p.color}"><span class="rwc-art">${ART.product(p, { plain: true })}</span><span class="rwc-badge">−${eur(S.settings.rewardMax)}</span><b>${esc(p.name)}</b><span class="rwc-pr"><s>${eur(p.priceInCents)}</s> <em>${eur(Math.max(0, p.priceInCents - S.settings.rewardMax))}</em></span><small>${out ? 'Gerade vergriffen' : 'Noch ' + left + ' verfügbar'}</small><span class="rwc-chk" aria-hidden="true">${ICON.check}</span></button>`; }).join('')}</div>`;
    $('#rwPickFoot').innerHTML = `<button class="btn btn-p btn-wide" type="button" data-rwp-ok${pick ? '' : ' disabled'}>${ICON.gift}Als Wunsch merken</button><p class="rw-foot-n">${ICON.store}Eingelöst wird nur im Laden – der Snack muss da sein. Demo · auf diesem Gerät.</p>`;
  }
  function selectPick(id, el) {
    pick = id; $$('#rwPickBody .rwc').forEach((b) => { const on = b.dataset.rwp === id; b.classList.toggle('sel', on); b.setAttribute('aria-checked', String(on)); });
    const ok = $('[data-rwp-ok]'); if (ok) ok.disabled = false;
    if (el && !RM()) { const c = el.querySelector('.rwc-chk'); if (c) c.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.25)', offset: .6 }, { transform: 'scale(1)' }], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' }); sparks(el, 5); }
  }
  function confirmPick() {
    if (!pick) return; const p = prod(pick);
    if (!wishReward(pick)) { toast('Diese Prämie ist gerade vergriffen. Wähl eine andere.', 'info'); renderPicker(); return; }
    renderPicker(); toast(p.name + ' ist dein Wunsch · zeig den Code an der Theke.', 'gift');
  }
  /* „Code später eingeben“: der Gutschein fliegt mit Leuchtspur in seinen Wartebereich im Wallet */
  function later() {
    const src = $('#rwVoucher'), r = src && src.getBoundingClientRect();
    skip();
    const fx = r && r.width && !RM() && FX.tier() !== 'reduced' && Pager.cur() === 4;
    let fly = null, dots = [];
    if (fx) {
      fly = document.createElement('div'); fly.className = 'rw-fly'; fly.setAttribute('aria-hidden', 'true'); fly.innerHTML = src.outerHTML.replace(' id="rwVoucher"', '');
      Object.assign(fly.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); document.body.appendChild(fly);
      dots = [0, 1, 2, 3, 4].map((i) => { const o = document.createElement('i'); o.className = 'rw-dot'; o.style.left = (r.left + r.width / 2 - 6) + 'px'; o.style.top = (r.top + r.height / 2 - 6) + 'px'; o.style.opacity = '0'; document.body.appendChild(o); return o; });
    }
    closeDlg(d(), () => {
      anims.forEach((a) => a.cancel()); anims = []; renderClub();
      const t = $('#rwWait');
      if (!fx || !t) { if (fly) fly.remove(); dots.forEach((o) => o.remove()); land(t); return; }
      const P = $('#pg-profil'); if (P) { const pr = P.getBoundingClientRect(), tr0 = t.getBoundingClientRect(); P.scrollTop += tr0.top - (pr.top + pr.height * .42 - tr0.height / 2); }
      requestAnimationFrame(() => {
        const tr = t.getBoundingClientRect(), dx = tr.left + tr.width / 2 - (r.left + r.width / 2), dy = tr.top + tr.height / 2 - (r.top + r.height / 2), sc = Math.min(1.1, tr.width / r.width);
        const path = (k) => [
          { transform: 'none', opacity: k ? 0 : 1, offset: 0 },
          { transform: 'translate3d(0,-16px,0) scale(1.05) rotate(-3deg)', opacity: 1, offset: .16 },
          { transform: `translate3d(${(dx * .5).toFixed(1)}px,${(dy * .5 - 110).toFixed(1)}px,0) scale(${((1 + sc) / 2).toFixed(3)}) rotate(5deg)`, opacity: 1, offset: .55 },
          { transform: `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) scale(${sc.toFixed(3)})`, opacity: k ? 0 : 1, offset: .92 },
          { transform: `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) scale(${sc.toFixed(3)})`, opacity: 0, offset: 1 }];
        t.classList.add('incoming');
        dots.forEach((o, i) => o.animate(path(1), { duration: 980, delay: 50 + i * 45, easing: 'cubic-bezier(.55,0,.25,1)', fill: 'forwards' }).onfinish = () => o.remove());
        fly.animate(path(0), { duration: 980, easing: 'cubic-bezier(.55,0,.25,1)', fill: 'forwards' }).onfinish = () => { fly.remove(); land(t); };
      });
    });
  }
  function land(t) {
    if (!t) { toast('Dein ' + rwG() + ' wartet unter „Ich“ auf dich.', 'gift'); return; }
    t.classList.remove('incoming'); t.classList.add('land'); if (!RM()) sparks(t, 10); buzz(12);
    announce('Dein ' + rwG() + ' wartet unter deiner Stempelkarte. Jetzt einlösen oder Code zeigen.');
    setTimeout(() => t.classList.remove('land'), 1400);
    const b = $('#reward [data-zc-code]'); if (b) b.focus({ preventScroll: true });
  }
  /* Nur den Code zeigen (für die Theke) */
  async function showCode() {
    const v = openVoucher(); if (!v) { toast('Noch keine Prämie freigeschaltet.', 'info'); return; }
    const k = await confirmDlg({ title: 'Dein Gutschein-Code', html: `<div class="rw-code rw-code-big">${QR.svg('SD RW ' + v.id, 'Gutschein-Code ' + v.id)}<span><small>An der Theke zeigen</small><b>${esc(v.id)}</b><em>${vName(v)} · ab ${eur(vMinOf(v))}${v.wish && prod(v.wish) ? ' · Wunsch: ' + esc(prod(v.wish).name) : ''}</em></span></div><p class="kk-note">Das Personal scannt den Code oder tippt ihn ein. Demo · auf diesem Gerät.</p>`, actions: [{ k: 'y', label: 'Snack aussuchen', cls: 'btn-y' }, { k: 'n', label: 'Fertig', cls: 'btn-k' }] });
    if (k === 'y') openPicker();
  }
  function wire() {
    const dlg = d();
    dlg.addEventListener('click', (e) => {
      if (e.target.closest('#rwSkip')) { if (running) skip(); else close(); return; }
      if (e.target.closest('[data-rw-later]')) { later(); return; }
      if (e.target.closest('[data-rw-pick]')) { skip(); closeDlg(dlg, () => { anims.forEach((a) => a.cancel()); anims = []; renderClub(); openPicker(); }); return; }
      if (running && !e.target.closest('button')) skip();
    });
    $('#dlgRw').addEventListener('click', (e) => {
      const b = e.target.closest('[data-rwp]'); if (b && !b.disabled) { selectPick(b.dataset.rwp, b); return; }
      if (e.target.closest('[data-rwp-ok]')) { confirmPick(); return; }
    });
    $('#dlgRw').addEventListener('keydown', (e) => {
      if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) return;
      const bs = $$('#rwPickBody .rwc:not([disabled])'); if (!bs.length) return; e.preventDefault();
      let i = bs.findIndex((b) => b.dataset.rwp === pick); i = (i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length;
      selectPick(bs[i].dataset.rwp, bs[i]); bs[i].focus();
    });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') { Confetti.stop(); if (running) skip(); } });
  }
  return { play, skip, close, checkDue, openPicker, showCode, wire, running: () => running, isOpen: () => d().open };
})();
