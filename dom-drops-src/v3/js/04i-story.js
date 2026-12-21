/* ==========================================================================
   Startseite · „So läuft’s“ als Story im Look des App-Trailers
   Kapitel mit großer Nummer, je eigene Farbfläche, Fortschritts-Balken oben.
   Wischen (Scroll-Snap) oder links/rechts tippen; läuft von selbst weiter, solange sichtbar.
   Stoppt bei Berührung, Fokus, verstecktem Tab und „Weniger Bewegung“.
   Inhalte kommen aus den Club-Einstellungen; Vorteile immer, ohne Marketing-Paket keine Challenges.
   ========================================================================== */
const STORY_MS = 5200;
function storyChapters() {
  const st = S.settings, mk = MKT();
  const L = [
    { k: 'join', c: 'red', n: 'Anmelden', h: 'Rein in<br>den <em>Club.</em>', p: 'Kostenlos, mit Google oder Handynummer. Deine Karte liegt dann unter „Ich“.', b: 'Karte holen', go: 'ich', fx: '<span class="st-chip">' + ICON.check + 'Kein Passwort</span><span class="st-chip">' + ICON.check + 'Kein Formular</span>' },
    { k: 'shop', c: 'yellow', n: 'Sortiment', h: 'Japan.<br>Korea. <em>USA.</em>', p: 'Drinks und Snacks, die es sonst nirgends in Sömmerda gibt. Neues siehst du zuerst in der App.', b: 'Sortiment ansehen', go: 'sortiment', fx: '<span class="st-chip">🇯🇵 Japan</span><span class="st-chip">🇰🇷 Korea</span><span class="st-chip">🇺🇸 USA</span>' },
    { k: 'card', c: 'purple', n: 'Club-Karte', h: 'Ab ' + eNum(st.stampMin) + ' € =<br><em>1 Stempel</em>', p: '1 Stempel pro Tag ab ' + eur(st.stampMin) + '. ' + st.stampsReq + ' Stempel = Gratis-Snack bis ' + eTag(st.rewardMax) + ', ohne Mindesteinkauf. Einfach Karte an der Theke zeigen.', b: 'Meine Karte', go: 'ich', fx: '<span class="st-stamps" aria-hidden="true">' + Array.from({ length: st.stampsReq }, (_, i) => `<i style="--i:${i}">${i === st.stampsReq - 1 ? ICON.gift : '★'}</i>`).join('') + '</span>' },
  ];
  const rf = st.ref !== false;
  if (rf) L.push({ k: 'ref', c: 'green', n: 'Freunde werben', h: '2 € für dich.<br><em>2 € für ihn.</em>', p: 'Teil deinen Code. Kauft dein Freund zum ersten Mal ab ' + eur(st.vMin) + ', bekommt ihr beide ' + eTag(PROMO_VAL) + '.', b: 'Code teilen', attr: 'data-rf-share', fx: '<span class="st-chip">💬 WhatsApp</span><span class="st-chip">✉️ SMS</span><span class="st-chip">🔗 Link</span>' });
  L.push({ k: 'vt', c: 'wine', n: 'Vorteile', h: 'Punkte rein.<br><em>Gratis raus.</em>', p: 'Jeder Einkauf bringt Punkte. Hol dir dafür Gratis-Snacks, Drinks und Rabatte – gleicher Kurs für alle.', b: 'Zu den Vorteilen', go: 'vorteile', fx: '<span class="st-chip">' + VI('snack') + 'Gratis-Snack</span><span class="st-chip">' + VI('drink') + 'Gratis-Drink</span><span class="st-chip">' + VI('rab') + 'Rabatt</span>' });
  if (!mk) L.push({ k: 'extra', c: 'green', n: 'Extra-2-€', h: 'Noch mehr<br><em>2 €.</em>', p: 'Zur Begrüßung, zum Geburtstag und wenn du länger nicht da warst. Automatisch auf deiner Karte.', b: 'So geht’s', go: 'so-gehts', fx: '' });
  return L;
}
function storyHTML() {
  const L = storyChapters();
  return `<section class="hm-sec hm-story" data-noswipe aria-roledescription="Story" aria-label="So läuft’s bei Sömmerda Drinks">
    <div class="st-top"><h2 class="eb">So läuft’s</h2><span class="st-bars" aria-hidden="true">${L.map((_, i) => `<i data-stb="${i}"><b></b></i>`).join('')}</span><button type="button" class="st-pp" data-stpp aria-label="Story anhalten"><svg class="st-i-pa" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg><svg class="st-i-pl" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.8l-10-6.5A1 1 0 0 0 8 5.5z"/></svg></button></div>
    <div class="st-track" tabindex="0" aria-live="off">${L.map((x, i) => `<article class="st-c st-${x.c}" data-stc="${i}" aria-roledescription="Kapitel" aria-label="Kapitel ${i + 1} von ${L.length}: ${esc(x.n)}">
      <span class="st-kap" aria-hidden="true"><small>Kapitel</small><b>${String(i + 1).padStart(2, '0')}</b></span>
      <span class="st-n">${String(i + 1).padStart(2, '0')} · ${esc(x.n)}</span>
      <h3 class="st-h">${x.h}</h3>${x.fx ? `<div class="st-fx">${x.fx}</div>` : ''}
      <p>${esc(x.p)}</p>
      <button type="button" class="btn btn-sm st-go" ${x.attr || `data-go="${x.go}"`}>${esc(x.b)} ${ICON.arrow}</button></article>`).join('')}</div>
    <button type="button" class="st-film" data-film><span class="st-fi" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.8l-10-6.5A1 1 0 0 0 8 5.5z"/></svg></span><span><b>Film ab</b><small>Die App in 40 Sekunden</small></span></button>
    <div class="st-nav"><button type="button" class="st-ar" data-stgo="-1" aria-label="Voriges Kapitel">${ICON.arrowL}</button><span class="st-cnt" aria-live="polite">1 / ${L.length}</span><button type="button" class="st-ar r" data-stgo="1" aria-label="Nächstes Kapitel">${ICON.arrow}</button></div></section>`;
}
/* Ablauf: aktives Kapitel aus der Scroll-Position, Balken füllen per CSS-Variable, Autoplay nur sichtbar */
let storyIO = null;
function storyWire(root) {
  const el = root.querySelector('.hm-story'); if (!el || el.dataset.w) return; el.dataset.w = '1';
  const tr = el.querySelector('.st-track'), C = [...el.querySelectorAll('.st-c')], B = [...el.querySelectorAll('[data-stb]')], cnt = el.querySelector('.st-cnt'), pp = el.querySelector('[data-stpp]');
  const n = C.length, still = () => RM() || document.documentElement.classList.contains('q-rm');
  let cur = 0, t0 = 0, raf = 0, vis = false, user = false, hold = false;
  const paint = (f) => B.forEach((b, i) => b.style.setProperty('--f', i < cur ? 1 : i > cur ? 0 : f.toFixed(3)));
  const setCur = (i) => { if (i === cur) return; cur = i; t0 = performance.now(); C.forEach((c, k) => c.classList.toggle('on', k === i)); cnt.textContent = (i + 1) + ' / ' + n; paint(0); };
  const goTo = (i, smooth = true) => { i = (i + n) % n; tr.scrollTo({ left: C[i].offsetLeft - tr.offsetLeft, behavior: smooth && !still() ? 'smooth' : 'auto' }); setCur(i); };
  const running = () => vis && !user && !hold && !document.hidden && !still();
  const tick = (now) => { raf = 0; if (!running()) { paint(still() || user ? 1 : (now - t0) / STORY_MS); return; } const f = (now - t0) / STORY_MS; if (f >= 1) { goTo(cur + 1); } else paint(f); raf = requestAnimationFrame(tick); };
  const kick = () => { if (!raf && running()) { t0 = performance.now() - (parseFloat(B[cur].style.getPropertyValue('--f')) || 0) * STORY_MS; raf = requestAnimationFrame(tick); } };
  const stop = () => { user = true; pp.setAttribute('aria-label', 'Story abspielen'); pp.classList.add('off'); paint(1); };
  C[0].classList.add('on'); paint(still() ? 1 : 0);
  let st = 0; tr.addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(() => { const x = tr.scrollLeft, w = C[0].offsetWidth || 1; setCur(Math.max(0, Math.min(n - 1, Math.round(x / (w + 10))))); }, 90); }, { passive: true });
  tr.addEventListener('pointerdown', () => { hold = true; }, { passive: true });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((e) => tr.addEventListener(e, () => { if (hold) { hold = false; t0 = performance.now(); kick(); } }, { passive: true }));
  tr.addEventListener('touchmove', stop, { passive: true, once: true });
  el.addEventListener('focusin', () => { hold = true; }); el.addEventListener('focusout', () => { hold = false; kick(); });
  tr.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); stop(); goTo(cur + (e.key === 'ArrowRight' ? 1 : -1)); } });
  /* Tippen auf die linke/rechte Kartenhälfte blättert (wie bei Stories), Knöpfe bleiben Knöpfe */
  tr.addEventListener('click', (e) => { if (e.target.closest('button, a')) return; const r = tr.getBoundingClientRect(); stop(); goTo(cur + (e.clientX - r.left < r.width * .35 ? -1 : 1)); });
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-stgo]'); if (b) { stop(); goTo(cur + int(b.dataset.stgo, 1)); return; } if (e.target.closest('[data-stpp]')) { if (user) { user = false; pp.classList.remove('off'); pp.setAttribute('aria-label', 'Story anhalten'); t0 = performance.now(); paint(0); kick(); } else stop(); } });
  document.addEventListener('visibilitychange', kick);
  if (!('IntersectionObserver' in window)) { vis = true; kick(); return; }
  if (!storyIO) storyIO = new IntersectionObserver((es) => es.forEach((e) => { const s = e.target; if (s.__sv) s.__sv(e.isIntersecting && e.intersectionRatio > .45); }), { threshold: [0, .45, .8] });
  el.__sv = (v) => { vis = v; if (v) kick(); };
  storyIO.observe(el);
}
