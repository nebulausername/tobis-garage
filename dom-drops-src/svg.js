/* ==========================================================================
   3b · SVG-KOMPONENTEN · Dosen, Chipstüten, Süßigkeiten-Beutel, Tüte
   Alle IDs pro Instanz eindeutig (uid), gemeinsame Licht-Verläufe in #ddDefs.
   ========================================================================== */
const ART = (() => {
  let n = 0;
  const uid = (p) => 'dd' + p + (++n).toString(36);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Motive (Koordinaten um 0/0, ca. ±14) ---------- */
  const M = {
    melon: '<circle r="12.5" fill="#B9E36F"/><path d="M-11-4C-4-1 4-1 11-4M-12 3C-4 6 4 6 12 3M-6-11C-3-3-3 4-6 11M6-11C3-3 3 4 6 11" stroke="#6FA83A" stroke-width="1.4" fill="none"/><path d="M0-12.5c1-3 4-4 6-3" stroke="#4E7A2A" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="-4.5" cy="-5" rx="3" ry="2" fill="#fff" opacity=".45"/>',
    grape: '<g fill="#7A3FD0"><circle cx="-6" cy="-4" r="5"/><circle cx="4" cy="-4" r="5"/><circle cx="-1" cy="4" r="5"/><circle cx="9" cy="4" r="4.5"/><circle cx="-9" cy="5" r="4.2"/><circle cx="3" cy="12" r="4.5"/></g><g fill="#fff" opacity=".4"><circle cx="-7.5" cy="-6" r="1.5"/><circle cx="2.5" cy="-6" r="1.5"/><circle cx="-2.5" cy="2" r="1.5"/></g><path d="M-1-9c-2-4-6-5-9-4 2 3 5 5 9 4zM0-9V-14" fill="#5DBB46" stroke="#3E8A2E" stroke-width="1.2"/>',
    lemon: '<path d="M-14 0c0-7 6-11 14-11s14 4 14 11-6 11-14 11-14-4-14-11z" fill="#FFE14D" stroke="#E0B400" stroke-width="1.3"/><path d="M-14 0h-3M14 0h3" stroke="#E0B400" stroke-width="3" stroke-linecap="round"/><ellipse cx="-4" cy="-5" rx="5" ry="2.2" fill="#fff" opacity=".6"/><path d="M2-11c3-4 8-4 10-2-3 2-6 3-10 2z" fill="#5DBB46"/>',
    cherry: '<path d="M-5 2C-3-8 1-12 6-14M6 2C6-6 6-10 6-14" stroke="#3E8A2E" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M6-14c4-1 8 1 9 4-4 1-7 0-9-4z" fill="#5DBB46"/><circle cx="-6" cy="6" r="7" fill="#C8102E"/><circle cx="7" cy="7" r="7" fill="#E0213F"/><circle cx="-8.5" cy="3.5" r="2" fill="#fff" opacity=".55"/><circle cx="4.5" cy="4.5" r="2" fill="#fff" opacity=".55"/>',
    peach: '<circle r="12.5" fill="#FFAA7A"/><path d="M0-12c-5 5-5 18 0 25" stroke="#F07B4E" stroke-width="1.6" fill="none"/><circle cx="6" cy="2" r="7" fill="#FF7E6B" opacity=".55"/><path d="M0-12c3-5 9-6 12-4-3 3-7 5-12 4z" fill="#5DBB46"/><ellipse cx="-5" cy="-5" rx="3" ry="2" fill="#fff" opacity=".5"/>',
    mango: '<path d="M-12 2c-1-9 7-15 15-13s11 10 8 17-14 9-19 5c-2-2-4-5-4-9z" fill="#FFB627"/><path d="M2 8c5 0 8-4 9-8 1 6-3 12-9 12z" fill="#FF6B3D" opacity=".75"/><path d="M3-11c2-4 6-5 9-4-2 3-5 5-9 4z" fill="#5DBB46"/><ellipse cx="-5" cy="-3" rx="3" ry="2" fill="#fff" opacity=".5"/>',
    blueberry: '<g fill="#3B4FD8"><circle cx="-6" cy="3" r="7"/><circle cx="6" cy="5" r="6.5"/><circle cx="0" cy="-6" r="6.5"/></g><g fill="#1F2A8A"><path d="M-6 0l1.5 2 2-.5-1 2 1.5 1.5h-2l-1 2-1-2h-2l1.5-1.5-1-2z" transform="translate(0 1)"/><path d="M0-9l1.2 1.6 1.8-.4-.8 1.6 1.2 1.2h-1.6l-.8 1.6-.8-1.6h-1.6l1.2-1.2-.8-1.6z"/></g><circle cx="-2" cy="-8" r="1.6" fill="#fff" opacity=".5"/><circle cx="-8" cy="1" r="1.6" fill="#fff" opacity=".5"/>',
    strawberry: '<path d="M0 13C-9 8-13 1-12-5c1-4 6-6 12-5 6-1 11 1 12 5 1 6-3 13-12 18z" fill="#E8344E"/><g fill="#FFE07A"><circle cx="-6" cy="-2" r="1"/><circle cx="0" cy="-3" r="1"/><circle cx="6" cy="-2" r="1"/><circle cx="-3" cy="3" r="1"/><circle cx="3" cy="3" r="1"/><circle cx="0" cy="8" r="1"/><circle cx="-7" cy="4" r="1"/><circle cx="7" cy="4" r="1"/></g><path d="M-9-8l4 1 1-4 3 3 3-3 1 4 4-1-3 4h-10z" fill="#3E9E3A"/>',
    chili: '<path d="M-12-6c4 2 6 10 14 14 5 2 10 1 12-2-6 0-10-4-13-10-2-4-3-6-6-7-3-1-6 1-7 5z" fill="#E8261C"/><path d="M-12-6c-2-3-1-6 2-8l2 2c-2 1-2 3-1 5" fill="#3E9E3A"/><path d="M-6-6c3 1 5 6 9 9" stroke="#fff" stroke-width="1.6" opacity=".55" fill="none" stroke-linecap="round"/>',
    corn: '<path d="M-6 12c-4-6-4-20 6-26 10 6 10 20 6 26z" fill="#FFD23F"/><g fill="#F2B705"><circle cx="-3" cy="-6" r="1.6"/><circle cx="3" cy="-6" r="1.6"/><circle cx="0" cy="-10" r="1.5"/><circle cx="-3.5" cy="-1" r="1.7"/><circle cx="3.5" cy="-1" r="1.7"/><circle cx="0" cy="-3.5" r="1.6"/><circle cx="0" cy="2" r="1.7"/><circle cx="-3.5" cy="5" r="1.6"/><circle cx="3.5" cy="5" r="1.6"/></g><path d="M-6 12c-6-2-9-8-9-14 4 3 7 6 9 14zM6 12c6-2 9-8 9-14-4 3-7 6-9 14z" fill="#5DBB46"/>',
    honey: '<path d="M0-14C5-6 11 0 11 6A11 11 0 0 1-11 6c0-6 6-12 11-20z" fill="#F5A623"/><path d="M-5 4c0-4 2-7 4-9" stroke="#fff" stroke-width="2.2" opacity=".6" fill="none" stroke-linecap="round"/><path d="M-13 13l3-5 6 0 3 5-3 5-6 0z" fill="#FFD166" stroke="#C47F00" stroke-width="1"/>',
    flame: '<path d="M0 14c-8 0-12-6-11-12 1-5 5-7 6-12 3 3 3 6 2 8 2-1 4-4 4-8 6 4 10 11 9 16-1 5-4 8-10 8z" fill="#FF5A1F"/><path d="M0 14c-4 0-6-3-5-6 1-3 3-4 4-7 2 2 2 4 1 6 2 0 3-2 3-4 3 3 4 6 3 8-1 2-3 3-6 3z" fill="#FFD23F"/>',
    wasabi: '<path d="M-2 13c-7-3-9-13-3-20 3-3 8-4 11-1 4 4 4 11 0 16-2 3-5 5-8 5z" fill="#8BC34A"/><path d="M-1 12c1-6 2-12 6-17" stroke="#4E7A2A" stroke-width="1.4" fill="none"/><ellipse cx="-11" cy="6" rx="5" ry="4" fill="#B7E07A"/><circle cx="-12" cy="5" r="1.4" fill="#fff" opacity=".6"/>',
    monster: '<path d="M-13 10c-1-10 2-20 13-20s14 10 13 20c-3-2-5-2-7 0-2-2-4-2-6 0-2-2-4-2-6 0-2-2-5-2-7 0z" fill="#FFDC45" stroke="#220E18" stroke-width="1.6"/><circle cx="-5" cy="-3" r="4" fill="#fff" stroke="#220E18" stroke-width="1.4"/><circle cx="5" cy="-3" r="4" fill="#fff" stroke="#220E18" stroke-width="1.4"/><circle cx="-4" cy="-2.5" r="1.8" fill="#220E18"/><circle cx="6" cy="-2.5" r="1.8" fill="#220E18"/><path d="M-6 4h12l-2 3-2-2-2 2-2-2-2 2z" fill="#fff" stroke="#220E18" stroke-width="1.2" stroke-linejoin="round"/>',
    potato: '<path d="M-13 3c-2-8 6-14 14-13s13 6 11 12-8 9-15 8c-5 0-9-3-10-7z" fill="#B86B9E"/><g fill="#8E4A78"><circle cx="-5" cy="-3" r="1.4"/><circle cx="4" cy="2" r="1.3"/><circle cx="7" cy="-4" r="1.1"/></g><path d="M-6 9c4 2 9 2 13-1" stroke="#F6C08A" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
    apple: '<path d="M0-7c-6-4-13 0-13 7s5 14 9 14c2 0 3-1 4-1s2 1 4 1c4 0 9-7 9-14S6-11 0-7z" fill="#8FD14F"/><path d="M0-7c0-3 1-6 3-7" stroke="#5B3A1A" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M2-11c3-3 7-3 9-1-3 2-6 3-9 1z" fill="#3E9E3A"/><ellipse cx="-6" cy="-1" rx="2.4" ry="3.4" fill="#fff" opacity=".45"/>',
    watermelon: '<path d="M-14-4a14 14 0 0 0 28 0z" fill="#2FBF71"/><path d="M-12-4a12 12 0 0 0 24 0z" fill="#FFF0E0"/><path d="M-10.5-4a10.5 10.5 0 0 0 21 0z" fill="#FF4D6D"/><g fill="#220E18"><ellipse cx="-4" cy="0" rx="1" ry="1.6"/><ellipse cx="2" cy="2" rx="1" ry="1.6"/><ellipse cx="5" cy="-1.5" rx="1" ry="1.6"/><ellipse cx="-1" cy="4" rx="1" ry="1.6"/></g>',
    raspberry: '<g fill="#E0306E"><circle cx="-4" cy="-4" r="4"/><circle cx="4" cy="-4" r="4"/><circle cx="0" cy="-8" r="3.6"/><circle cx="-6" cy="3" r="4"/><circle cx="6" cy="3" r="4"/><circle cx="0" cy="1" r="4"/><circle cx="-2" cy="8" r="3.6"/><circle cx="3" cy="9" r="3.4"/></g><g fill="#fff" opacity=".45"><circle cx="-5" cy="-5.5" r="1.1"/><circle cx="3" cy="-5.5" r="1.1"/><circle cx="-7" cy="1.5" r="1.1"/></g>',
    rainbow: '<path d="M-14 8a14 14 0 0 1 28 0" stroke="#FF4D6D" stroke-width="3.6" fill="none"/><path d="M-10.4 8a10.4 10.4 0 0 1 20.8 0" stroke="#FFDC45" stroke-width="3.6" fill="none"/><path d="M-6.8 8a6.8 6.8 0 0 1 13.6 0" stroke="#3DDC97" stroke-width="3.6" fill="none"/><path d="M-3.2 8a3.2 3.2 0 0 1 6.4 0" stroke="#4D8BFF" stroke-width="3.2" fill="none"/>',
    star: '<path d="M0-13l3.6 8.2 8.9.9-6.7 6 1.9 8.8L0 6.3l-7.7 4.6 1.9-8.8-6.7-6 8.9-.9z" fill="#FFDC45" stroke="#220E18" stroke-width="1.2" stroke-linejoin="round"/>'
  };
  const motif = (k, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${M[k] || M.star}</g>`;

  /* Zuckerkristalle */
  function sugar(x, y, w, h, count, seed) {
    let s = seed || 7, out = '';
    const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < count; i++) out += `<rect x="${(x + r() * w).toFixed(1)}" y="${(y + r() * h).toFixed(1)}" width="1.4" height="1.4" fill="#fff" opacity="${(.55 + r() * .45).toFixed(2)}" transform="rotate(${(r() * 90).toFixed(0)} ${(x + w / 2).toFixed(0)} ${(y + h / 2).toFixed(0)})"/>`;
    return out;
  }

  /* Fruchtgummis im Sichtfenster (Fenster-Box: x 44..96, y 76..128) */
  function gummies(kind, g) {
    const c = (i) => g[i % g.length];
    switch (kind) {
      case 'rings': return [[58, 92], [80, 90], [68, 108], [86, 112], [52, 116]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="8.5" fill="none" stroke="${c(0)}" stroke-width="6"/><circle cx="${x}" cy="${y}" r="10.6" fill="none" stroke="${c(1)}" stroke-width="2" opacity=".9" transform="rotate(${i * 30} ${x} ${y})"/>`).join('');
      case 'bites': return [[54, 90, 0], [74, 86, 20], [88, 102, -15], [62, 108, 10], [80, 118, 30], [50, 120, -20]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})"><rect x="${x - 8}" y="${y - 6}" width="16" height="12" rx="5" fill="${c(0)}"/><rect x="${x - 8}" y="${y + 3}" width="16" height="3.5" rx="1.75" fill="${c(1)}"/></g>`).join('');
      case 'clouds': return [[58, 94, 0], [82, 98, 1], [66, 116, 2], [88, 120, 0]].map(([x, y, i]) => `<g fill="${c(i)}"><circle cx="${x - 6}" cy="${y + 2}" r="6"/><circle cx="${x}" cy="${y - 3}" r="7.5"/><circle cx="${x + 7}" cy="${y + 2}" r="6"/><rect x="${x - 10}" y="${y + 1}" width="20" height="7" rx="3.5"/></g>`).join('');
      case 'ribbons': return [0, 1, 2, 3].map((i) => `<path d="M40 ${86 + i * 12}c8-8 14 8 22 0s14 8 22 0 14 8 22 0" stroke="${c(i)}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M40 ${86 + i * 12}c8-8 14 8 22 0s14 8 22 0 14 8 22 0" stroke="${c(i + 1)}" stroke-width="2" fill="none" stroke-linecap="round" stroke-dasharray="4 5" opacity=".9"/>`).join('');
      case 'twists': return [[52, -28], [66, -18], [80, -28], [94, -18]].map(([x, r], i) => `<g transform="rotate(${r} ${x} 104)"><rect x="${x - 4}" y="82" width="8" height="44" rx="4" fill="${c(0)}"/><path d="M${x - 4} 88l8 5M${x - 4} 96l8 5M${x - 4} 104l8 5M${x - 4} 112l8 5M${x - 4} 120l8 5" stroke="${c(1)}" stroke-width="2.4"/></g>`).join('');
      case 'cubes': return [[56, 90, 12], [78, 88, -8], [90, 108, 20], [66, 110, -15], [52, 120, 5], [80, 122, 30]].map(([x, y, r], i) => `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" rx="3" fill="${c(i)}" transform="rotate(${r} ${x} ${y})"/>`).join('');
      case 'bears': return [[56, 94, -10], [78, 92, 12], [66, 114, 4], [88, 116, -14]].map(([x, y, r], i) => `<g fill="${c(i)}" transform="rotate(${r} ${x} ${y})"><circle cx="${x}" cy="${y - 6}" r="5.5"/><circle cx="${x - 4.5}" cy="${y - 10}" r="2.4"/><circle cx="${x + 4.5}" cy="${y - 10}" r="2.4"/><ellipse cx="${x}" cy="${y + 4}" rx="7" ry="8"/><circle cx="${x - 6}" cy="${y + 1}" r="2.6"/><circle cx="${x + 6}" cy="${y + 1}" r="2.6"/><circle cx="${x - 4}" cy="${y + 11}" r="2.8"/><circle cx="${x + 4}" cy="${y + 11}" r="2.8"/></g>`).join('');
      case 'rainbow': return [[52, 88], [64, 84], [78, 88], [90, 92], [56, 102], [70, 100], [84, 104], [50, 116], [62, 116], [76, 118], [90, 118], [68, 128]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5.6" fill="${c(i)}"/><ellipse cx="${x - 1.6}" cy="${y - 2}" rx="1.8" ry="1.2" fill="#fff" opacity=".55"/>`).join('');
      default: return '';
    }
  }

  /* Text sicher auf Breite einpassen (Anton ≈ 0,46 em pro Zeichen) */
  const fit = (t, w, max) => Math.min(max, w / (Math.max(3, t.length) * .47));

  /* ---------- Getränkedose ---------- */
  function can(p, o = {}) {
    const I = p.illustration, id = uid('c'), ink = I.ink || '#fff', [w1, w2] = I.label;
    const fs1 = fit(w1, 52, 17), fs2 = fit(w2, 44, 9.5);
    const strip = (dx) => `<g transform="translate(${dx} 0)">
      <path d="M0 52C14 46 40 60 60 50V100C40 108 18 94 0 102Z" fill="${I.c2}" opacity=".95"/>
      ${motif(I.motif, 30, 76, 1.05)}
      <text x="30" y="${121 + fs1 * .2}" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="${fs1.toFixed(1)}" fill="${ink}" letter-spacing=".3">${esc(w1)}</text>
      <text x="30" y="${133 + fs1 * .2}" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="${fs2.toFixed(1)}" fill="${ink}" letter-spacing="1.6" opacity=".9">${esc(w2)}</text>
      <text x="30" y="42" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="6.2" fill="${ink}" letter-spacing="1.2" opacity=".85">CANDYSHOP</text>
      <path d="M8 148h44" stroke="${ink}" stroke-width=".8" opacity=".35"/>
      <text x="30" y="156" text-anchor="middle" font-family="Inter,sans-serif" font-weight="700" font-size="4.4" fill="${ink}" opacity=".7">${esc(p.weight)}</text>
    </g>`;
    const drops = o.plain ? '' : '<g fill="#fff"><ellipse cx="52" cy="60" rx="1.6" ry="2.3" opacity=".75"/><ellipse cx="86" cy="94" rx="1.3" ry="1.9" opacity=".7"/><ellipse cx="62" cy="132" rx="1.8" ry="2.6" opacity=".7"/><ellipse cx="90" cy="140" rx="1.1" ry="1.6" opacity=".6"/><ellipse cx="47" cy="110" rx="1.2" ry="1.7" opacity=".6"/></g>';
    return `<svg class="art art-can" viewBox="0 0 140 180" role="img" aria-label="${esc(p.name)}"><defs><clipPath id="${id}"><path d="M40 34Q40 26 47 24H93Q100 26 100 34V158Q100 166 92 167H48Q40 166 40 158Z"/></clipPath></defs>
      <ellipse cx="70" cy="170" rx="36" ry="5" fill="url(#ddShadow)"/>
      <g clip-path="url(#${id})"><rect x="38" y="20" width="64" height="150" fill="${I.c1}"/>
        <g class="lbl" transform="translate(40 0)"><g class="lbl-mv">${strip(-60)}${strip(0)}${strip(60)}</g></g>
        ${drops}
        <rect x="38" y="20" width="64" height="150" fill="url(#ddCyl)"/>
        <rect x="52" y="24" width="5" height="142" fill="#fff" opacity=".22"/>
      </g>
      <path d="M43 25Q45 16 52 14.5H88Q95 16 97 25Z" fill="url(#ddLid)"/>
      <path d="M43 25Q70 29 97 25" stroke="#7f858c" stroke-width=".8" fill="none"/>
      <ellipse cx="70" cy="15" rx="18.5" ry="3.8" fill="#d6dbe0" stroke="#8a9097" stroke-width=".9"/>
      <ellipse cx="70" cy="15.4" rx="15" ry="2.6" fill="none" stroke="#a9afb6" stroke-width=".8"/>
      <path d="M63 13.2h11a2.6 2.6 0 0 1 0 5.2H63a2.6 2.6 0 0 1 0-5.2z" fill="#b8bec5" stroke="#8a9097" stroke-width=".6"/><ellipse cx="73" cy="15.8" rx="1.6" ry="1.1" fill="#6d737a"/>
      <path d="M41 159Q43 168 50 168.5H90Q97 168 99 159" fill="none" stroke="url(#ddLid)" stroke-width="3.2"/>
    </svg>`;
  }

  /* ---------- Chipstüte ---------- */
  function bag(p) {
    const I = p.illustration, id = uid('b'), ink = I.ink || '#fff', [w1, w2] = I.label;
    const fs1 = fit(w1, 70, 21), fs2 = fit(w2, 70, 15);
    const crimp = (y) => { let d = ''; for (let x = 30; x <= 110; x += 4) d += `M${x} ${y}v10`; return `<rect x="27" y="${y}" width="86" height="10" rx="2" fill="${I.c1}"/><rect x="27" y="${y}" width="86" height="10" rx="2" fill="#000" opacity=".14"/><path d="${d}" stroke="#000" stroke-opacity=".22" stroke-width="1"/>`; };
    return `<svg class="art art-bag" viewBox="0 0 140 180" role="img" aria-label="${esc(p.name)}"><defs><clipPath id="${id}"><path d="M29 24H111C123 58 125 122 111 156H29C15 122 17 58 29 24Z"/></clipPath></defs>
      <ellipse cx="70" cy="170" rx="44" ry="5.5" fill="url(#ddShadow)"/>
      <g clip-path="url(#${id})"><rect x="14" y="20" width="112" height="140" fill="${I.c1}"/>
        <path d="M14 108L126 62V96L14 142Z" fill="${I.c2}"/>
        <circle cx="70" cy="80" r="26" fill="#fff" opacity=".22"/>
        ${motif(I.motif, 70, 80, 1.55)}
        <rect x="46" y="34" width="48" height="13" rx="6.5" fill="${ink}" opacity=".95"/>
        <text x="70" y="43.6" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="8" fill="${I.c1}" letter-spacing="1">CANDYSHOP</text>
        <text x="70" y="${124 + fs1 * .2}" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="${fs1.toFixed(1)}" fill="${ink}" stroke="${I.stroke || 'none'}" stroke-width=".6">${esc(w1)}</text>
        <text x="70" y="${140 + fs2 * .2}" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="${fs2.toFixed(1)}" fill="${ink}" opacity=".92">${esc(w2)}</text>
        <rect x="14" y="20" width="112" height="140" fill="url(#ddPuff)"/>
        <path d="M34 40C30 70 30 110 36 146" stroke="#fff" stroke-width="5" opacity=".28" fill="none" stroke-linecap="round"/>
        <path d="M42 36C40 50 40 60 41 70" stroke="#fff" stroke-width="2" opacity=".35" fill="none" stroke-linecap="round"/>
        <path d="M24 34C50 40 90 32 118 36M22 148C50 142 92 150 118 146" stroke="#000" stroke-opacity=".18" stroke-width="1.2" fill="none"/>
        <path d="M60 30l6 10M84 28l-4 12M50 150l6-8M90 152l-5-9" stroke="#000" stroke-opacity=".14" stroke-width="1" fill="none"/>
      </g>
      ${crimp(16)}${crimp(154)}
    </svg>`;
  }

  /* ---------- Süßigkeiten-Beutel mit Sichtfenster ---------- */
  function pouch(p) {
    const I = p.illustration, id = uid('p'), wid = uid('w'), ink = I.ink || '#220E18', [w1, w2] = I.label;
    const fs1 = fit(w1, 72, 16), fs2 = fit(w2, 72, 11), y1 = 47.5 + fs1 * .86, y2 = Math.min(74, y1 + 1.8 + fs2 * .86);
    return `<svg class="art art-pouch" viewBox="0 0 140 180" role="img" aria-label="${esc(p.name)}"><defs>
        <clipPath id="${id}"><path d="M30 20H110V154Q110 166 98 166H42Q30 166 30 154Z"/></clipPath>
        <clipPath id="${wid}"><rect x="44" y="76" width="52" height="54" rx="20"/></clipPath></defs>
      <ellipse cx="70" cy="172" rx="42" ry="5" fill="url(#ddShadow)"/>
      <g clip-path="url(#${id})"><rect x="26" y="16" width="88" height="154" fill="${I.c1}"/>
        <circle cx="104" cy="40" r="34" fill="${I.c2}" opacity=".9"/>
        <path d="M26 140C50 132 86 150 114 138V170H26Z" fill="${I.c2}" opacity=".9"/>
        <rect x="26" y="16" width="88" height="15" fill="#000" opacity=".12"/>
        <path d="M30 31H110" stroke="#000" stroke-opacity=".25" stroke-width="1" stroke-dasharray="2 2"/>
        <text x="70" y="44" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="6.6" fill="${ink}" letter-spacing="1.4">CANDYSHOP</text>
        <text x="70" y="${y1.toFixed(1)}" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="${fs1.toFixed(1)}" fill="${ink}">${esc(w1)}</text>
        <text x="70" y="${y2.toFixed(1)}" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="${fs2.toFixed(1)}" fill="${ink}" opacity=".9">${esc(w2)}</text>
        <rect x="42" y="74" width="56" height="58" rx="22" fill="#fff"/>
        <g clip-path="url(#${wid})"><rect x="44" y="76" width="52" height="54" fill="${I.win || '#FFF6EE'}"/>${gummies(I.gum, I.g)}${sugar(44, 76, 52, 54, 26, I.g.length * 13)}<rect x="44" y="76" width="52" height="54" fill="url(#ddGlass)"/></g>
        ${motif(I.motif, 50, 148, .62)}
        <text x="96" y="151" text-anchor="end" font-family="Inter,sans-serif" font-weight="800" font-size="6" fill="${ink}" opacity=".8">${esc(p.weight)}</text>
        <rect x="26" y="16" width="88" height="154" fill="url(#ddPuff)" opacity=".7"/>
        <path d="M36 36V150" stroke="#fff" stroke-width="3" opacity=".22" stroke-linecap="round"/>
      </g>
      <path d="M30 20h6l-3 4zM110 20h-6l3 4z" fill="#000" opacity=".3"/>
      <path d="M33 160Q70 154 107 160" stroke="#000" stroke-opacity=".16" stroke-width="1.2" fill="none"/>
    </svg>`;
  }

  /* schlichte Faltschachtel (Vape, 18+): bewusst nüchtern, ohne Süßigkeiten-Motive */
  function box(p) {
    const I = p.illustration, id = uid('x'), [w1, w2] = I.label, fs1 = fit(w1, 56, 15), fs2 = fit(w2, 56, 12);
    return `<svg class="art art-box" viewBox="0 0 140 180" role="img" aria-label="${esc(p.name)}"><defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient></defs>
      <ellipse cx="70" cy="170" rx="40" ry="5" fill="url(#ddShadow)"/>
      <path d="M38 26l8-8h56l-8 8z" fill="${I.c2}" stroke="#000" stroke-opacity=".18"/>
      <path d="M102 18v136l-8 8V26z" fill="${I.c1}" opacity=".8"/>
      <rect x="38" y="26" width="56" height="136" rx="3" fill="${I.c2}"/>
      <rect x="38" y="26" width="56" height="78" rx="3" fill="${I.c1}"/>
      <text x="66" y="${58 + fs1 * .2}" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="${fs1.toFixed(1)}" fill="#fff" letter-spacing=".5">${esc(w1)}</text>
      <text x="66" y="${76 + fs2 * .2}" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="${fs2.toFixed(1)}" fill="#fff" opacity=".85">${esc(w2)}</text>
      <rect x="48" y="86" width="36" height="10" rx="2" fill="#fff" opacity=".16"/><text x="66" y="93.6" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="700" font-size="6" fill="#fff">${esc(I.nic || 'ZUBEHÖR')}</text>
      <rect x="42" y="112" width="48" height="24" rx="2" fill="#fff" stroke="#111" stroke-width="1.2"/><text x="66" y="122" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="800" font-size="5.2" fill="#111">${I.nic && !/^0/.test(I.nic) ? 'ENTHÄLT NIKOTIN' : 'NUR AB 18'}</text><text x="66" y="130.5" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="4.4" fill="#111">${I.nic && !/^0/.test(I.nic) ? 'macht stark abhängig' : 'Altersprüfung'}</text>
      <circle cx="82" cy="150" r="8" fill="#111"/><text x="82" y="152.6" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="800" font-size="7" fill="#fff">18+</text>
      <rect x="38" y="26" width="56" height="136" rx="3" fill="url(#${id})"/>
    </svg>`;
  }
  /* §105 Beispielfoto: Größe wählt der Browser (sz = Breite im Layout); fällt ein Foto aus, zeichnet 03-shell das SVG */
  function photo(p, o) {
    const u = '/app-icons/p/' + p.id, sz = (o && o.sz) || (o && o.plain ? '96px' : '(min-width: 900px) 230px, 46vw');
    return '<img class="p-photo p-ph" data-ph="' + p.id + '" src="' + u + '-m.webp" srcset="' + u + '-s.webp 256w, ' + u + '-m.webp 512w, ' + u + '-l.webp 860w" sizes="' + sz + '" width="512" height="512" alt="' + (o && o.plain ? '' : esc(p.name) + ', Beispielbild') + '" loading="' + ((o && o.load) || 'lazy') + '" decoding="async" draggable="false">';
  }
  function product(p, o) {
    if (p.img && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p.img)) return '<img class="p-photo" src="' + p.img + '" alt="" decoding="async" draggable="false">';
    if (p.photo && !(o && o.draw)) return photo(p, o);
    const t = p.illustration && p.illustration.type;
    return t === 'can' ? can(p, o) : t === 'bag' ? bag(p) : t === 'box' ? box(p) : pouch(p);
  }

  /* ---------- Dom-Silhouette (Domstufen, Kirchenschiff, drei Turmspitzen) ---------- */
  function dom(x, y, s, fill, win) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><g fill="${fill}">
      <path d="M-4 56H84L78 51H2Z"/><path d="M4 51H76L71 46H9Z"/><path d="M11 46H69L65 41H15Z"/>
      <rect x="16" y="22" width="48" height="19"/><path d="M16 22L40 13L64 22Z"/>
      <rect x="31" y="6" width="18" height="17"/><path d="M31 6L40-18L49 6Z"/>
      <rect x="21" y="12" width="9" height="12"/><path d="M21 12L25.5-3L30 12Z"/>
      <rect x="50" y="12" width="9" height="12"/><path d="M50 12L54.5-3L59 12Z"/>
      <path d="M64 41V26l10-6 6 6v15Z"/></g>
      <g fill="${win}"><path d="M22 40v-8a3 3 0 0 1 6 0v8z"/><path d="M33 40v-9a3.4 3.4 0 0 1 6.8 0v9z"/><path d="M45 40v-8a3 3 0 0 1 6 0v8z"/><path d="M55 40v-8a3 3 0 0 1 6 0v8z"/><circle cx="40" cy="13" r="3"/><path d="M38.4 21v-3.6a1.6 1.6 0 0 1 3.2 0V21z"/><path d="M68 40v-6a2 2 0 0 1 4 0v6z"/></g></g>`;
  }

  /* ---------- Papiertüte · Rückwand & Front (viewBox 0 0 200 200) ---------- */
  function zig(x1, x2, y, h, n) { let d = '', step = (x2 - x1) / n; for (let i = 0; i <= n; i++) d += `L${(x1 + i * step).toFixed(1)} ${i % 2 ? y + h : y}`; return d; }
  function bagBack(o = {}) {
    const g = uid('bk');
    return `<svg class="${o.cls || 'bv-back'}" viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A8774A"/><stop offset="1" stop-color="#7A5130"/></linearGradient></defs>
      <path d="M30 40${zig(30, 170, 36, 5, 14).replace(/^L/, 'L')}L176 78H24Z" fill="url(#${g})"/>
      <path d="M170 36L192 30L196 72L176 78Z" fill="#8C6038"/></svg>`;
  }
  function bagFront(o = {}) {
    const tex = uid('tx'), sh = uid('sh'), big = !!o.big;
    return `<svg class="${o.cls || 'bv-front'}" viewBox="0 0 200 200" aria-hidden="true"><defs>
        <filter id="${tex}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${big ? '.85' : '1.2'}" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" values="0 0 0 0 .35 0 0 0 0 .22 0 0 0 0 .1 0 0 0 .22 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
        <linearGradient id="${sh}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".12"/><stop offset=".25" stop-color="#fff" stop-opacity=".14"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient></defs>
      ${big ? '<ellipse cx="102" cy="196" rx="92" ry="8" fill="url(#ddShadow)"/>' : ''}
      <path d="M176 78L196 70L200 186L184 194Z" fill="#B98A5C"/>
      <path d="M176 78L196 70L198 128L184 132Z" fill="#000" opacity=".06"/>
      <path d="M24 78${zig(24, 176, 72, 7, 16)}L184 194H16Z" fill="#D9B48A"/>
      <path d="M24 78${zig(24, 176, 72, 7, 16)}L184 194H16Z" fill="url(#${sh})"/>
      ${big ? `<path d="M24 78${zig(24, 176, 72, 7, 16)}L184 194H16Z" filter="url(#${tex})" fill="#000"/>` : ''}
      <path d="M20 150L180 150" stroke="#000" stroke-opacity=".07" stroke-width="1.2"/>
      <path d="M100 84V194" stroke="#000" stroke-opacity=".05" stroke-width="1"/>
      <rect x="44" y="104" width="112" height="58" rx="10" fill="${o.panel || '#FFF8EC'}" opacity=".96" transform="rotate(-2 100 133)"/>
      <path d="M100 109l3.4 7.6 8.3.8-6.2 5.6 1.8 8.1-7.3-4.2-7.3 4.2 1.8-8.1-6.2-5.6 8.3-.8z" fill="#FFDC45" stroke="#220E18" stroke-width="1.8" stroke-linejoin="round" transform="rotate(-2 100 133)"/>
      <text x="100" y="${big ? 158 : 157}" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="20" fill="#D91E3A" transform="rotate(-2 100 150)" letter-spacing=".6" textLength="96" lengthAdjust="spacingAndGlyphs">CANDYSHOP</text>
      ${big ? '<text x="100" y="180" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="6.4" fill="#220E18" letter-spacing="2.4" opacity=".7">DEIN MIX · DEIN SNACK</text>' : ''}
      <path d="M34 186l4-6 4 6M150 186l4-6 4 6" stroke="#220E18" stroke-opacity=".2" fill="none"/>
    </svg>`;
  }

  /* ---------- Logo · Wortmarke ---------- */
  function logo(o = {}) {
    const f = o.fg || '#FFF8EC', b = o.bg || '#D91E3A';
    return `<svg viewBox="0 0 168 50" role="img" aria-label="DEIN CANDYSHOP"><g transform="rotate(-3 84 25)"><rect x="3" y="7" width="162" height="38" rx="11" fill="${o.shadow || '#220E18'}"/><rect x="1" y="3" width="162" height="38" rx="11" fill="${b}"/>
      <text x="82" y="34" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="27" fill="${f}" letter-spacing=".8" textLength="140" lengthAdjust="spacingAndGlyphs">CANDYSHOP</text>
      <path d="M152 -2l2.2 5 5.3.5-4 3.6 1.2 5.2-4.7-2.8-4.7 2.8 1.2-5.2-4-3.6 5.3-.5z" fill="#FFDC45" stroke="#220E18" stroke-width="1.4" stroke-linejoin="round"/></g></svg>`;
  }

  /* ---------- Stempelabdruck ---------- */
  function stampMark(col) {
    return `<svg viewBox="0 0 60 60" aria-hidden="true"><g fill="none" stroke="${col}" stroke-width="2.4"><circle cx="30" cy="30" r="25" stroke-dasharray="3 2.2"/><circle cx="30" cy="30" r="19"/></g><path d="M30 17l3.4 7.6 8.3.8-6.2 5.6 1.8 8.1L30 34.9l-7.3 4.2 1.8-8.1-6.2-5.6 8.3-.8z" fill="${col}"/><text x="30" y="51" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="6" fill="${col}" letter-spacing="1">CANDY</text></svg>`;
  }

  /* ---------- Rabatt-Sticker ---------- */
  function sticker() {
    let d = ''; const N = 14;
    for (let i = 0; i < N * 2; i++) { const a = Math.PI * i / N, r = i % 2 ? 46 : 50; d += (i ? 'L' : 'M') + (60 + Math.cos(a) * r).toFixed(1) + ' ' + (60 + Math.sin(a) * r).toFixed(1); }
    return `<svg viewBox="0 0 120 120" role="img" aria-label="10 Prozent Abholrabatt ab 15 Euro"><path d="${d}Z" fill="#FFDC45" stroke="#220E18" stroke-width="2.4" stroke-linejoin="round"/>
      <text x="60" y="56" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="30" fill="#220E18">10 %</text>
      <text x="60" y="70" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="10.5" fill="#D91E3A" letter-spacing=".6">ABHOLRABATT</text>
      <text x="60" y="84" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="9.6" fill="#220E18">AB 15 €</text>
      <path class="peel" d="M88 96c4-3 9-5 12-4-1 4-4 8-8 10z" fill="#FFF1A8" stroke="#220E18" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  }

  const SP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c1 6.5 5.5 11 12 12-6.5 1-11 5.5-12 12-1-6.5-5.5-11-12-12C6.5 11 11 6.5 12 0z" fill="currentColor"/></svg>';

  return { product, can, bag, pouch, motif, dom, bagBack, bagFront, logo, stampMark, sticker, SP, uid };
})();
