/* ==========================================================================
   ROUTE · „Dein Weg zum Laden“ (Entdecken, ganz unten)
   Eigene, schematische Karte im App-Stil statt eingebetteter Google-Karte:
   - kein fremder Inhalt beim Laden (CSP bleibt streng, keine Cookies, kein Einwilligungs-Banner nötig)
   - erst der Knopf „Route starten“ öffnet Google Maps mit Ziel und Verkehrsmittel
   Ablauf beim Sichtbarwerden: Route zeichnet sich (1,4 s) → Fahrzeug fährt sie ab (3 s) → Pin hüpft, Ring.
   „Weniger Bewegung“: Route steht fertig da, kein Fahrzeug.
   ========================================================================== */
const RT_PATH = 'M40 200H120V150H230Q262 150 276 122L297 82';
const RT_MODES = [
  ['walking', 'Zu Fuß', '<circle cx="1" cy="-6" r="2.2"/><path d="M0-3l-2 5 3 2 1 4M-2 2l-3-1M1-2l3 3 2-1"/>'],
  ['bicycling', 'Rad', '<circle cx="-4.5" cy="3" r="3.4"/><circle cx="4.5" cy="3" r="3.4"/><path d="M-4.5 3l3-6h4l2 6M-1.5-3l3 6M1-6h2.5"/>'],
  ['driving', 'Auto', '<path d="M-7 3v-3l2-4h10l2 4v3z"/><circle cx="-4" cy="4" r="1.8"/><circle cx="4" cy="4" r="1.8"/><path d="M-4-4l-1 4h10l-1-4"/>'],
  ['transit', 'Bus & Bahn', '<rect x="-6" y="-7" width="12" height="12" rx="3"/><path d="M-6-1h12M-3 8l1-3M3 8l-1-3"/><circle cx="-3" cy="2" r=".8"/><circle cx="3" cy="2" r=".8"/>']
];
let rtMode = 'walking', rtIO = null;
const rtDest = () => S.settings.address || 'Sömmerda';
const rtUrl = () => 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(rtDest()) + '&travelmode=' + rtMode;
function rtMap(id) {
  const ink = '#220E18', road = (d, w = 11) => `<path d="${d}" stroke="${ink}" stroke-opacity=".22" stroke-width="${w + 3}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#fff" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const blk = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${c}" stroke="${ink}" stroke-opacity=".14" stroke-width="1.2"/>`;
  const tree = (x, y, r = 6) => `<circle cx="${x}" cy="${y + 1.5}" r="${r}" fill="${ink}" opacity=".12"/><circle cx="${x}" cy="${y}" r="${r}" fill="#7ED98F" stroke="${ink}" stroke-opacity=".35" stroke-width="1.1"/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .3}" fill="#fff" opacity=".45"/>`;
  return `<svg class="rt-svg" viewBox="0 0 360 230" role="img" aria-label="Schematische Karte: Weg zur Lange Straße 64 in Sömmerda">
    <defs><mask id="${id}" maskUnits="userSpaceOnUse"><path class="rt-rev" d="${RT_PATH}" pathLength="1" stroke="#fff" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/></mask></defs>
    <rect width="360" height="230" fill="#F6EEDF"/>
    <path d="M14 70c-6-24 10-46 38-48 26-2 54 8 58 30 4 24-16 40-46 40-24 0-46-6-50-22z" fill="#CDEFC0" stroke="${ink}" stroke-opacity=".14" stroke-width="1.2"/>
    ${tree(36, 52)}${tree(58, 40, 7)}${tree(82, 58)}${tree(52, 70, 5)}${tree(92, 36, 5)}
    ${blk(134, 104, 84, 36, '#FFE3EC')}${blk(134, 162, 60, 56, '#FFF1C9')}${blk(206, 162, 64, 30, '#E5EAFF')}${blk(10, 160, 98, 30, '#E5EAFF')}${blk(300, 104, 50, 36, '#FFF1C9')}${blk(296, 160, 54, 58, '#FFE3EC')}${blk(134, 62, 50, 30, '#E6F4DE')}${blk(196, 62, 60, 30, '#FFF1C9')}
    <path d="M0 18C80 44 170 -2 250 22S330 46 360 34" stroke="#9FD3F5" stroke-width="14" fill="none"/><path d="M0 18C80 44 170 -2 250 22S330 46 360 34" stroke="#D7F0FF" stroke-width="3" stroke-dasharray="10 12" fill="none" class="rt-wave"/>
    <text x="150" y="13" font-family="Bricolage,sans-serif" font-style="italic" font-weight="700" font-size="9" fill="#3B86B8" opacity=".9">Unstrut</text>
    ${road('M0 150H360')}${road('M120 52V230')}${road('M0 200H120', 9)}${road('M120 96H360', 8)}${road('M230 150Q262 150 276 122L338 6')}
    <path d="M326 30l14 8" stroke="${ink}" stroke-opacity=".35" stroke-width="2"/><path d="M318 43l14 8" stroke="${ink}" stroke-opacity=".35" stroke-width="2"/>
    <g transform="translate(22 118)"><rect width="34" height="22" rx="4" fill="#fff" stroke="${ink}" stroke-opacity=".5" stroke-width="1.4"/><path d="M0 7h34" stroke="#2F5BFF" stroke-width="3"/><text x="17" y="19" text-anchor="middle" font-family="Bricolage,sans-serif" font-weight="800" font-size="8" fill="${ink}">Bf</text></g>
    <g mask="url(#${id})"><path d="${RT_PATH}" stroke="#D91E3A" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path class="rt-ants" d="${RT_PATH}" stroke="#fff" stroke-width="2.4" stroke-dasharray="5 7" fill="none" stroke-linecap="round"/></g>
    <g class="rt-me" transform="translate(40 200)"><circle r="16" fill="#6236E8" opacity=".18" class="rt-ping"/><circle r="10" fill="#6236E8" stroke="#fff" stroke-width="2.4"/><text y="3.2" text-anchor="middle" font-family="Bricolage,sans-serif" font-weight="800" font-size="8" fill="#fff">Du</text></g>
    <g transform="translate(300 76)"><ellipse rx="11" ry="3.6" fill="${ink}" opacity=".2" class="rt-shadow"/><circle r="10" fill="none" stroke="#D91E3A" stroke-width="2.4" class="rt-ring"/>
      <g class="rt-pin"><path d="M0 0s-12-10.6-12-19.2A12 12 0 0 1 12-19.2C12-10.6 0 0 0 0z" fill="#D91E3A" stroke="${ink}" stroke-width="1.8"/><circle cy="-19" r="5.4" fill="#FFF8EC" stroke="${ink}" stroke-width="1.4"/><path d="M0-22.8l1.1 2.5 2.7.3-2 1.8.6 2.7-2.4-1.4-2.4 1.4.6-2.7-2-1.8 2.7-.3z" fill="#D91E3A"/></g></g>
    <g transform="translate(336 120)" opacity=".7"><circle r="11" fill="#fff" stroke="${ink}" stroke-opacity=".4"/><path d="M0-8l3 8H-3z" fill="#D91E3A"/><path d="M0 8l3-8H-3z" fill="#B9B4BE"/><text y="-13" text-anchor="middle" font-family="Bricolage,sans-serif" font-weight="800" font-size="7" fill="${ink}">N</text></g>
    <g class="rt-lbl" transform="translate(178 34)"><path d="M100 22l8 6-1-9z" fill="#2A0F1C"/><rect width="104" height="34" rx="11" fill="#2A0F1C"/><text x="52" y="15" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="11" letter-spacing=".8" fill="#FFDC45">SÖMMERDA DRINKS</text><text x="52" y="27" text-anchor="middle" font-family="Bricolage,sans-serif" font-weight="800" font-size="8.4" fill="#FFF8EC">Lange Str. 64</text></g>
    <g class="rt-veh"><circle r="11" fill="#fff" stroke="${ink}" stroke-width="1.8"/><g class="rt-ic" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${RT_MODES[0][2]}</g>
      <animateMotion dur="3s" begin="indefinite" fill="freeze" calcMode="spline" keyTimes="0;1" keyPoints="0;1" keySplines=".45 0 .25 1" path="${RT_PATH}"/></g>
  </svg>`;
}
function routeCard() {
  const set = S.settings, s = shopStatus();
  return `<section class="hm-card rt" id="rtCard" aria-labelledby="rtH">
    <div class="rt-head"><span class="eb">${ICON.pin}Dein Weg zum Laden</span><span class="rt-st st-${s.st}"><i aria-hidden="true"></i>${esc(s.txt)}</span></div>
    <h2 class="rt-h" id="rtH">Komm vorbei.</h2>
    <div class="rt-map">${rtMap(ART.uid('rtm'))}<span class="rt-tag" aria-hidden="true">Schematisch</span></div>
    <div class="rt-adr"><b>${esc(set.address)}</b><small>${esc(set.hours)} · Abholung &amp; Stempel an der Theke</small></div>
    <div class="rt-modes" role="radiogroup" aria-label="Wie kommst du hin?">${RT_MODES.map(([m, l, ic]) => `<button type="button" role="radio" class="rt-m" data-rmode="${m}" aria-checked="${m === rtMode}"><svg viewBox="-10 -10 20 20" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ic}</g></svg>${l}</button>`).join('')}</div>
    <a class="btn btn-p btn-wide rt-go glow l1" id="rtGo" href="${esc(rtUrl())}" target="_blank" rel="noopener">${ICON.route}Route starten in Google Maps</a>
    <div class="rt-sub"><button type="button" class="link" data-rcopy>Adresse kopieren</button><button type="button" class="link" data-open-loc>Öffnungszeiten &amp; Infos</button></div>
    <p class="fine rt-fine">Google Maps öffnet sich erst beim Tippen. Vorher wird nichts an Google gesendet.</p>
  </section>`;
}
/* Ablauf starten: Route zeichnen, dann Fahrzeug losschicken; nach Ankunft hüpft der Pin */
function rtPlay(card, redraw) {
  if (!card) return;
  const still = RM() || document.documentElement.classList.contains('q-rm');
  card.classList.add('go'); if (still) { card.classList.add('arr'); return; }
  const a = $('animateMotion', card); if (!a || !a.beginElement) return;
  clearTimeout(card._rt); card.classList.remove('arr', 'drive');
  card._rt = setTimeout(() => { card.classList.add('drive'); try { a.beginElement(); } catch (e) { /* ohne SMIL */ } card._rt = setTimeout(() => card.classList.add('arr'), 3000); }, redraw ? 1450 : 200);
}
function routeWire(root) {
  const card = $('#rtCard', root); if (!card) return;
  if (!('IntersectionObserver' in window)) { rtPlay(card, true); return; }
  if (!rtIO) rtIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { rtIO.unobserve(e.target); rtPlay(e.target, true); } }), { threshold: .45 });
  rtIO.observe($('.rt-map', card).parentElement);
}
document.addEventListener('click', (e) => {
  const m = e.target.closest && e.target.closest('[data-rmode]');
  if (m) {
    const card = m.closest('.rt'); rtMode = m.dataset.rmode;
    $$('[data-rmode]', card).forEach((b) => b.setAttribute('aria-checked', String(b === m)));
    const ic = RT_MODES.find((x) => x[0] === rtMode); $('.rt-ic', card).innerHTML = ic[2];
    $('#rtGo', card).href = rtUrl();
    if (card.classList.contains('go')) rtPlay(card, false);
    return;
  }
  if (e.target.closest && e.target.closest('[data-rcopy]')) {
    const t = rtDest(), done = () => toast('Adresse kopiert: ' + t);
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, () => toast(t, 'pin'));
    else toast(t, 'pin');
  }
});
