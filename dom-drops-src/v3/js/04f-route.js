/* ==========================================================================
   ROUTE · „Dein Weg zum Laden“ (Entdecken, ganz unten)
   Eigene, schematische Karte im App-Stil statt eingebetteter Google-Karte:
   - kein fremder Inhalt beim Laden (CSP bleibt streng, keine Cookies, kein Einwilligungs-Banner nötig)
   - erst der Knopf „Route starten“ öffnet Google Maps mit Ziel und Verkehrsmittel
   Ablauf beim Sichtbarwerden: Route zeichnet sich (1,4 s) → Fahrzeug fährt sie ab (3 s) → Pin hüpft, Ring.
   „Weniger Bewegung“: Route steht fertig da, kein Fahrzeug.
   ========================================================================== */
const RT_PATH = 'M165 306C177 246 176 214 170 192L149 160';
const RT_MODES = [
  ['walking', 'Zu Fuß', '<circle cx="1" cy="-6" r="2.2"/><path d="M0-3l-2 5 3 2 1 4M-2 2l-3-1M1-2l3 3 2-1"/>'],
  ['bicycling', 'Rad', '<circle cx="-4.5" cy="3" r="3.4"/><circle cx="4.5" cy="3" r="3.4"/><path d="M-4.5 3l3-6h4l2 6M-1.5-3l3 6M1-6h2.5"/>'],
  ['driving', 'Auto', '<path d="M-7 3v-3l2-4h10l2 4v3z"/><circle cx="-4" cy="4" r="1.8"/><circle cx="4" cy="4" r="1.8"/><path d="M-4-4l-1 4h10l-1-4"/>'],
  ['transit', 'Bus & Bahn', '<rect x="-6" y="-7" width="12" height="12" rx="3"/><path d="M-6-1h12M-3 8l1-3M3 8l-1-3"/><circle cx="-3" cy="2" r=".8"/><circle cx="3" cy="2" r=".8"/>']
];
let rtMode = 'walking', rtIO = null;
const rtDest = () => S.settings.address || 'Musterstadt';
const rtUrl = () => 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(rtDest()) + '&travelmode=' + rtMode;
function rtMap(id) {
  const ink = '#220E18', road = (d, w = 11) => `<path d="${d}" stroke="${ink}" stroke-opacity=".22" stroke-width="${w + 3}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#fff" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const poly = (pts, c) => `<polygon points="${pts}" fill="${c}" stroke="${ink}" stroke-opacity=".14" stroke-width="1.2" stroke-linejoin="round"/>`;
  const lbl = (t, tr, sz = 7.6) => `<text transform="${tr}" text-anchor="middle" font-family="Bricolage,sans-serif" font-weight="800" font-size="${sz}" letter-spacing=".6" fill="${ink}" fill-opacity=".5">${t}</text>`;
  return `<svg class="rt-svg" viewBox="0 0 360 300" role="img" aria-label="Schematische Karte: DEIN CANDYSHOP, Musterstraße 1, Ecke Bahnhofstraße">
    <defs><mask id="${id}" maskUnits="userSpaceOnUse"><path class="rt-rev" d="${RT_PATH}" pathLength="1" stroke="#fff" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/></mask></defs>
    <rect width="360" height="300" fill="#F6EEDF"/>
    ${poly('8,64 98,46 112,98 16,122', '#FFF1C9')}${poly('18,128 96,114 102,160 22,170', '#E5EAFF')}${poly('104,112 138,104 156,170 118,176', '#FFC2D3')}
    ${poly('10,200 70,198 72,240 12,242', '#E6F4DE')}${poly('82,198 150,196 152,262 86,262', '#FFF1C9')}${poly('14,252 74,250 76,296 16,296', '#FFE3EC')}
    ${poly('150,50 204,42 210,100 160,108', '#E6F4DE')}${poly('182,124 236,118 242,178 188,182', '#FFF1C9')}${poly('188,196 246,192 250,256 194,260', '#E5EAFF')}
    ${poly('214,46 300,34 308,104 222,112', '#FFE3EC')}${poly('256,126 312,120 316,176 262,180', '#E6F4DE')}${poly('262,190 316,186 318,244 266,246', '#FFF1C9')}
    ${road('M126 40C190 30 250 18 360 6', 9)}${road('M296 14C318 50 326 100 328 160L330 236C330 262 312 270 284 272L170 278', 9)}${road('M0 188L170 184')}${road('M116 -4C128 70 150 140 170 184C178 202 176 240 164 304', 14)}
    ${lbl('MUSTERSTR.', 'translate(147 78) rotate(66)', 8)}${lbl('BAHNHOFSTR.', 'translate(60 190.6)')}${lbl('KURZE G.', 'translate(244 25) rotate(-9)', 7)}${lbl('AM BÜRGERGARTEN', 'translate(332 150) rotate(88)', 7)}
    <g class="rt-trees"><circle cx="272" cy="140" r="7" fill="#9BD58A" stroke="${ink}" stroke-opacity=".18"/><circle cx="269.9" cy="137.9" r="2.4" fill="#fff" opacity=".35"/><circle cx="296" cy="150" r="6" fill="#9BD58A" stroke="${ink}" stroke-opacity=".18"/><circle cx="294.2" cy="148.2" r="2.1" fill="#fff" opacity=".35"/><circle cx="282" cy="166" r="5.5" fill="#9BD58A" stroke="${ink}" stroke-opacity=".18"/><circle cx="280.4" cy="164.3" r="1.9" fill="#fff" opacity=".35"/><circle cx="30" cy="214" r="5.5" fill="#9BD58A" stroke="${ink}" stroke-opacity=".18"/><circle cx="28.4" cy="212.3" r="1.9" fill="#fff" opacity=".35"/><circle cx="54" cy="228" r="6" fill="#9BD58A" stroke="${ink}" stroke-opacity=".18"/><circle cx="52.2" cy="226.2" r="2.1" fill="#fff" opacity=".35"/><circle cx="196" cy="72" r="5" fill="#9BD58A" stroke="${ink}" stroke-opacity=".18"/><circle cx="194.5" cy="70.5" r="1.8" fill="#fff" opacity=".35"/><circle cx="176" cy="86" r="6" fill="#9BD58A" stroke="${ink}" stroke-opacity=".18"/><circle cx="174.2" cy="84.2" r="2.1" fill="#fff" opacity=".35"/></g><g fill="#fff" stroke="${ink}" stroke-opacity=".12" stroke-width=".6"><rect x="150" y="179" width="3" height="11" rx="1"/><rect x="155" y="179" width="3" height="11" rx="1"/><rect x="160" y="179" width="3" height="11" rx="1"/></g><polygon class="rt-shop" points="104,112 138,104 156,170 118,176" fill="none" stroke="#D91E3A" stroke-width="2.4" stroke-linejoin="round"/>
    <g mask="url(#${id})"><path d="${RT_PATH}" stroke="#D91E3A" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path class="rt-ants" d="${RT_PATH}" stroke="#9E0F27" stroke-width="2.4" stroke-dasharray="5 7" fill="none" stroke-linecap="round"/></g>
    <g transform="translate(146 157)"><ellipse rx="11" ry="3.6" fill="${ink}" opacity=".2" class="rt-shadow"/><circle r="10" fill="none" stroke="#D91E3A" stroke-width="2.4" class="rt-ring"/>
      <g class="rt-pin"><path d="M0 0s-12-10.6-12-19.2A12 12 0 0 1 12-19.2C12-10.6 0 0 0 0z" fill="#D91E3A" stroke="${ink}" stroke-width="1.8"/><circle cy="-19" r="5.4" fill="#FFF8EC" stroke="${ink}" stroke-width="1.4"/><path d="M0-22.8l1.1 2.5 2.7.3-2 1.8.6 2.7-2.4-1.4-2.4 1.4.6-2.7-2-1.8 2.7-.3z" fill="#D91E3A"/></g></g>
    <g class="rt-lbl" transform="translate(20 120)"><path d="M104 14l10 2-9 7z" fill="#2A0F1C"/><rect width="106" height="36" rx="11" fill="#2A0F1C"/><text x="53" y="16" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="11" letter-spacing=".8" fill="#FFDC45">DEIN CANDYSHOP</text><text x="53" y="28.4" text-anchor="middle" font-family="Bricolage,sans-serif" font-weight="800" font-size="8.4" fill="#FFF8EC">Musterstr. 1</text></g>
    <g transform="translate(24 280)" opacity=".75"><circle r="11" fill="#fff" stroke="${ink}" stroke-opacity=".4"/><path d="M0-8l3 8H-3z" fill="#D91E3A"/><path d="M0 8l3-8H-3z" fill="#B9B4BE"/><text y="-13" text-anchor="middle" font-family="Bricolage,sans-serif" font-weight="800" font-size="7" fill="${ink}">N</text></g>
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
    <div class="rt-adr"><b>${esc(set.address)}</b><small>${esc(set.hours)} · Einkauf &amp; Stempel an der Theke</small><span class="rt-hint"><svg viewBox="-9 -22 18 24" aria-hidden="true"><path d="M0 0s-8-7-8-12.8A8 8 0 0 1 8-12.8C8-7 0 0 0 0z" fill="#D91E3A" stroke="#220E18" stroke-width="1.4"/><circle cy="-12.6" r="3" fill="#FFF8EC"/></svg><span>Ecke <b>Musterstraße</b> / <b>Bahnhofstraße</b></span></span></div>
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
