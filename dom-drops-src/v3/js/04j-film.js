/* ==========================================================================
   „Film ab“ · cinematische Fahrt durch die App (im Look des Trailers)
   Vollbild, Kapitel-Einblendung → echte App-Seite im 3D-Handy mit Kamerafahrt, Untertitel unten,
   Fortschritts-Balken oben. Die Seiten sind Kopien der echten, gerade gerenderten Seiten (kein Video,
   nichts nachgeladen). Tippen links/rechts blättert, Leertaste/Knopf pausiert, Esc schließt.
   Weniger Bewegung: keine Kamerafahrt, nur Überblendung.
   ========================================================================== */
const Film = (() => {
  let dlg = null, sc = [], cur = 0, t0 = 0, raf = 0, paused = false, el = {};
  const still = () => RM() || document.documentElement.classList.contains('q-rm');
  /* Szenen: k = Kapitel-Nummer (Einblendung), c = Farbe, pg = Seite fürs Handy, cap = Untertitel [weiß, gedimmt] */
  function scenes() {
    const st = S.settings, mk = MKT(), L = [];
    L.push({ c: 'ink', t: 'Die <em>App.</em>', pg: 'entdecken', cap: ['Sömmerda Drinks', ' – die App für deinen Laden.'], ms: 4200, cam: 'in' });
    L.push({ k: 1, c: 'red', n: 'Club-Karte holen', t: 'Rein in<br>den <em>Club.</em>', pg: 'ich', cap: ['Eins: ', 'Kostenlos anmelden, Karte liegt unter „Ich“.'], chips: ['Kein Passwort', 'Kein Formular'], cam: 'left' });
    L.push({ k: 2, c: 'yellow', n: 'Sortiment', t: 'Japan. Korea.<br><em>USA.</em>', pg: 'sortiment', cap: ['Zwei: ', 'Drinks und Snacks aus aller Welt.'], chips: ['🇯🇵 Japan', '🇰🇷 Korea', '🇺🇸 USA'], cam: 'pan' });
    L.push({ k: 3, c: 'purple', n: 'Stempel', t: 'Ab ' + eNum(st.stampMin) + ' € =<br><em>1 Stempel.</em>', stamps: st.stampsReq, cap: ['1 Stempel pro Tag', ' · ' + st.stampsReq + ' Stempel = Gratis-Snack bis ' + eTag(st.rewardMax) + '. Einfach Karte an der Theke zeigen.'], ms: 5600 });
    let k = 4;
    if (st.ref !== false) L.push({ k: k++, c: 'green', n: 'Freunde werben', t: '2 € für dich.<br><em>2 € für ihn.</em>', duo: true, cap: ['Freunde werben: ', 'Code teilen – kauft dein Freund zum ersten Mal ab ' + eur(st.vMin) + ', bekommt ihr beide ' + eTag(PROMO_VAL) + '.'], chips: ['💬 WhatsApp', '✉️ SMS', '🔗 Link'], ms: 5800 });
    L.push({ k: k++, c: 'wine', n: 'Vorteile', t: 'Punkte rein.<br><em>Gratis raus.</em>', pg: 'vorteile', cap: ['Jeder Einkauf', ' bringt Punkte – dafür gibt’s Gratis-Snacks, Drinks und Rabatte.'], cam: 'pan' });
    L.push({ c: 'red', end: true, t: 'Sömmerda<br><em>Drinks.</em>', cap: [st.address.split(',')[0], ' · ' + st.hours], ms: 99e9 });
    return L.map((s) => Object.assign({ ms: 5200 }, s));
  }
  /* Echte Seite kopieren: alles einmal rendern, Kopie stumm schalten (keine IDs doppelt, nicht fokussierbar) */
  const PG = { entdecken: 'pg-entdecken', sortiment: 'pg-shop', wand: 'pg-punkte', challenges: 'pg-club', ich: 'pg-profil' };
  function shot(name) {
    const src = document.getElementById(PG[name]); if (!src) return '';
    const c = src.cloneNode(true);
    /* IDs bleiben (Seiten-CSS hängt daran); die Kopie steht im Dokument hinter den echten Seiten, $('#…') findet weiter das Original */
    c.className = src.className.replace(/\b(off|idle)\b/g, '') + ' fm-pg'; c.removeAttribute('style'); c.setAttribute('aria-hidden', 'true'); c.inert = true;
    c.querySelectorAll('canvas, video, iframe, dialog').forEach((x) => x.remove());
    c.querySelectorAll('[style*="animation"]').forEach((x) => { x.style.animation = 'none'; });
    c.dataset.src = PG[name];
    return c;
  }
  /* Einblend-Effekte der Seiten warten aufs Scrollen – in der Kopie sofort sichtbar machen (nur obere ~120 Elemente-Ebenen zählen) */
  function reveal(c) {
    c.querySelectorAll('.io, .rv').forEach((x) => x.classList.add('in'));
    const L = c.querySelectorAll('*'); for (let i = 0; i < L.length && i < 2500; i++) { const x = L[i], cs = getComputedStyle(x); if (cs.opacity === '0' && !x.matches('[aria-hidden="true"], .sr')) { x.style.opacity = '1'; x.style.transform = 'none'; } if (cs.visibility === 'hidden') x.style.visibility = 'visible'; }
  }
  function build() {
    dlg = document.createElement('dialog'); dlg.className = 'fm'; dlg.id = 'dlgFilm'; dlg.setAttribute('aria-label', 'Film: So funktioniert die App');
    dlg.innerHTML = `<div class="fm-orbs" aria-hidden="true"><i></i><i></i><i></i></div><div class="fm-mq" aria-hidden="true"><span>${'Sömmerda Drinks · Dein Mix · Dein Drink · '.repeat(3)}</span><span>${'Sömmerda Drinks · Dein Mix · Dein Drink · '.repeat(3)}</span></div><div class="fm-flash" aria-hidden="true"></div>
      <div class="fm-bars" aria-hidden="true"></div>
      <div class="fm-top"><span class="fm-lab"></span><button type="button" class="fm-x" data-fmx aria-label="Film schließen">${ICON.x}</button></div>
      <div class="fm-stage" aria-live="polite"></div>
      <div class="fm-cap"><p></p></div>
      <div class="fm-ctl"><button type="button" class="fm-b" data-fmgo="-1" aria-label="Zurück">${ICON.arrowL}</button><button type="button" class="fm-b fm-pp" data-fmpp aria-label="Pause"><svg class="pa" viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg><svg class="pl" viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.8l-10-6.5A1 1 0 0 0 8 5.5z"/></svg></button><button type="button" class="fm-b" data-fmgo="1" aria-label="Weiter">${ICON.arrow}</button></div>
      <div class="fm-lb t" aria-hidden="true"></div><div class="fm-lb b" aria-hidden="true"></div>`;
    document.body.appendChild(dlg);
    el = { bars: dlg.querySelector('.fm-bars'), stage: dlg.querySelector('.fm-stage'), cap: dlg.querySelector('.fm-cap p'), lab: dlg.querySelector('.fm-lab'), pp: dlg.querySelector('[data-fmpp]') };
    dlg.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b && b.matches('[data-fmx]')) return close();
      if (b && b.matches('[data-fmpp]')) return pause(!paused);
      if (b && b.matches('[data-fmgo]')) return go(cur + int(b.dataset.fmgo, 1));
      if (b && b.matches('[data-fmagain]')) return go(0);
      if (b && b.matches('[data-fmend]')) { close(); if (b.dataset.fmend) setTimeout(() => goPage(b.dataset.fmend), 260); return; }
      if (b || e.target.closest('.fm-ctl')) return;
      go(cur + (e.clientX < innerWidth * .3 ? -1 : 1));
    });
    dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(cur + 1); else if (e.key === 'ArrowLeft') go(cur - 1); else if (e.key === ' ') { e.preventDefault(); pause(!paused); } });
    dlg.addEventListener('close', stop);
    document.addEventListener('visibilitychange', () => { if (dlg.open && document.hidden) pause(true); });
  }
  function sceneHTML(s, i) {
    const kap = s.k ? `<div class="fm-kap"><small>Kapitel</small><b data-n="${String(s.k).padStart(2, '0')}">${String(s.k).padStart(2, '0')}</b><span>${esc(s.n)}</span></div>` : '';
    const chips = s.chips ? `<div class="fm-chips">${s.chips.map((c, k) => `<span style="--i:${k}">${esc(c)}</span>`).join('')}</div>` : '';
    const stamps = s.stamps ? `<div class="fm-st">${Array.from({ length: s.stamps }, (_, k) => `<i style="--i:${k}">${k === s.stamps - 1 ? ICON.gift : '★'}</i>`).join('')}</div><div class="fm-coin"><b>${eTag(S.settings.rewardMax)}</b><small>Gutschein</small><span class="fm-burst" aria-hidden="true">${Array.from({ length: 14 }, (_, k) => `<i style="--a:${Math.round(k * 360 / 14 + (k % 3) * 9)}deg;--d:${110 + (k % 4) * 26}px;--z:${.6 + (k % 3) * .25}">★</i>`).join('')}</span></div>` : '';
    const ph = s.pg ? `<div class="fm-ph cam-${s.cam || 'in'}"><div class="fm-scr"><div class="fm-in"></div></div><i class="fm-isl"></i></div>` : '';
    const duo = s.duo ? `<div class="fm-duo"><span class="fm-c2 l"><b>${eTag(S.settings.rewardMax)}</b><small>für dich</small></span><span class="fm-plus">+</span><span class="fm-c2 r"><b>${eTag(S.settings.rewardMax)}</b><small>dein Freund</small></span><span class="fm-code">${typeof refCode === 'function' && me() ? esc(refCode(me())) : 'DEIN-CODE'}</span></div>` : '';
    const sh = s.shield ? `<div class="fm-shield">${ICON.shield}</div>` : '';
    const end = s.end ? `<div class="fm-endb"><button type="button" class="btn btn-y" data-fmend="sortiment">Jetzt entdecken ${ICON.arrow}</button><button type="button" class="btn btn-g" data-fmagain>${ICON.refresh || ''}Nochmal ansehen</button></div>` : '';
    return `<section class="fm-sc fm-${s.c}${s.pg ? ' has-ph' : ''}${s.k ? ' has-kap' : ''}${s.end ? ' is-end' : ''}" data-fi="${i}">${kap}<div class="fm-body"><h2 class="fm-t">${s.t}</h2>${chips}${stamps}${duo}${sh}${end}</div>${ph}</section>`;
  }
  function show(i) {
    const s = sc[i], old = el.stage.querySelector('.fm-sc.on');
    el.stage.insertAdjacentHTML('beforeend', sceneHTML(s, i));
    const n = el.stage.lastElementChild;
    if (s.pg) { const c = shot(s.pg), inn = n.querySelector('.fm-in'); if (c) { inn.appendChild(c); reveal(c); } const scr = n.querySelector('.fm-scr'); inn.style.setProperty('--s', ((scr.clientWidth || 260) / 390).toFixed(4)); inn.style.setProperty('--dur', s.ms + 'ms'); }
    n.style.setProperty('--dur', s.ms + 'ms');
    if (old) { old.classList.remove('on'); old.classList.add('out'); setTimeout(() => old.remove(), still() ? 0 : 700); }
    requestAnimationFrame(() => requestAnimationFrame(() => n.classList.add('on')));
    el.cap.innerHTML = `<b>${esc(s.cap[0])}</b>${esc(s.cap[1])}`; el.cap.parentElement.classList.remove('in'); void el.cap.offsetWidth; el.cap.parentElement.classList.add('in');
    el.lab.textContent = s.k ? String(s.k).padStart(2, '0') + ' · ' + s.n : s.end ? 'Ende' : 'Sömmerda Drinks';
    dlg.dataset.c = s.c;
    const fl = dlg.querySelector('.fm-flash'); fl.classList.remove('go'); if (s.k && !still()) { void fl.offsetWidth; fl.classList.add('go'); }
  }
  const paint = (f) => [...el.bars.children].forEach((b, k) => b.style.setProperty('--f', k < cur ? 1 : k > cur ? 0 : Math.min(1, f).toFixed(3)));
  function tick(now) {
    raf = 0; if (!dlg.open) return;
    const s = sc[cur], f = (now - t0) / s.ms;
    if (paused) { t0 = now - (parseFloat(el.bars.children[cur].style.getPropertyValue('--f')) || 0) * s.ms; }
    else if (f >= 1 && cur < sc.length - 1) { go(cur + 1); return; } else paint(s.end ? 1 : f);
    raf = requestAnimationFrame(tick);
  }
  function go(i) {
    i = clamp(i, 0, sc.length - 1); cur = i; t0 = performance.now(); show(i); paint(0);
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function pause(p) { paused = p; dlg.classList.toggle('paused', p); el.pp.setAttribute('aria-label', p ? 'Abspielen' : 'Pause'); }
  function stop() { cancelAnimationFrame(raf); raf = 0; if (el.stage) el.stage.innerHTML = ''; document.documentElement.classList.remove('fm-open'); }
  function open() {
    try { if (typeof flushLazy === 'function') flushLazy(true); } catch (e) { /* Seiten rendern später */ }
    if (!dlg) build();
    sc = scenes(); cur = 0; paused = false; dlg.classList.remove('paused');
    el.bars.innerHTML = sc.map(() => '<i><b></b></i>').join('');
    dlg.showModal(); document.documentElement.classList.add('fm-open');
    if (typeof buzz === 'function') buzz(8);
    go(0); dlg.querySelector('[data-fmpp]').focus({ preventScroll: true });
  }
  function close() { if (dlg && dlg.open) dlg.close(); }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-film]'); if (b) { e.preventDefault(); open(); } });
  return { open, close, scenes, get cur() { return cur; } };
})();
