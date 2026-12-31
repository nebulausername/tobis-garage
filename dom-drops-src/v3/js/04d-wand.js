/* ==========================================================================
   WAND DER CANDY-KRIEGER · Punkte, Ligen, Bestenliste, Challenges, Turnier
   Punkte = Rang (Saison 8 Wochen) · Coins = Guthaben. Vapes und Pfand zählen nie.
   Demo · auf diesem Gerät: Mitspielende sind Beispieldaten, nichts verlässt den Browser.
   ========================================================================== */
const WK_LIGEN = [['rookie', 'Starter', 0, '#9AA4B2'], ['kaempfer', 'Profi', 300, '#2E9E6A'], ['krieger', 'Champ', 800, '#2F7BE8'], ['held', 'Boss', 1500, '#6236E8'], ['legende', 'Legende', 3000, '#F2B500']];
const WK_STUFE = [null, ['Aufwärmen', 100], ['Mutig', 100], ['Hart', 200], ['Krass', 200], ['Extrem', 400], ['Königsklasse', 400]];
const WK_RUHM = { buy: 20, card: 50, try: 20, rec: 150, inv: 60, film: 25 };
const WK_SEASON0 = Date.UTC(2026, 10, 2); /* Montag, 2. November 2026 · Saisons à 8 Wochen */
const WK_WEEKS = 8;
/* Probemonat: die 4 Challenges (wie Drehtage) · Teilnahme gratis – Box und Bonbon sind (überwiegend) Zufall,
   Einsatz + Zufall + Gewinn wäre Glücksspiel (GlüStV). §107: jede Challenge hat eigene Hürden (S.settings.un), einer der Wege reicht.
   Der Weg über angemeldete Freunde kommt ohne Einkauf aus. */
const wkUnl = (id) => { const [s, i, r] = S.settings.un[id], f = S.settings.ref !== false; return s || (f && (i || r)) ? [s, f ? i : 0, f ? r : 0] : [1, 0, 0]; };
const wkUn = (ch) => { if (ch.un) return ch.un; const u = wkUnl(ch.id); return [['stamps', u[0]], ['inv', u[1]], ['reg', u[2]]].filter((x) => x[1] > 0).map((x) => [x]); };
const wkFrOn = () => WK_CH.some((c) => { const u = wkUnl(c.id); return u[1] || u[2]; });
const wkStT = (n) => n + (n === 1 ? ' Stempel' : ' Stempel'), wkAbSt = (n) => 'ab ' + n + (n === 1 ? ' Stempel' : ' Stempeln'), wkInT = (n) => n + (n === 1 ? ' Einladung' : ' Einladungen');
/* „ab 3 Stempeln oder 2 Einladungen“ */
const wkNeedTxt = (id) => { const u = wkUnl(id); return [u[0] ? wkAbSt(u[0]) : '', u[1] ? wkInT(u[1]) : u[0] ? '' : u[2] + ' angemeldete Freunde'].filter(Boolean).join(' oder '); };
/* „1 Stempel, 5 € Einkauf oder Freunde einladen (2 mit Stempel oder 5 angemeldet)“ */
const wkWegTxt = () => 'Stempel sammeln' + (wkFrOn() ? ' oder Freunde einladen' : '');
const WK_CH = [
  { id: 'duell', n: 'Sauer oder normal?', e: '🍬', c: '#FFF07A', st: 1, prize: '', x: '', ein: 0, dir: 0, ew: 'Bonbons', age: 0, food: 'Saure und normale Bonbons (Zucker, Zitronensäure, Farbstoffe)', rec: 'Treffer', k: 'Bluff-Duell · errate den Bonbon deines Gegners',
    d: 'Das Personal lost verdeckt aus: Dein Gegner bekommt einen sauren oder einen normalen Bonbon und macht Pokerface. Du tippst: sauer oder normal? Dann wird getauscht.', r: ['Beste aus 5 Runden, das Personal lost verdeckt aus', 'Wer öfter richtig tippt, gewinnt · Rekord: die meisten Treffer', 'Wasser steht bereit, Ausspucken erlaubt'] },
  { id: 'box', n: 'Die richtige Box', e: '📦', c: '#C9B8FF', st: 2, prize: '', x: '', ein: 0, dir: 0, ew: 'Boxen', age: 0, food: '', k: 'Glücksgriff · nur 1 von 5 Boxen hat den Gutschein',
    d: 'Fünf gleiche Boxen, nur in einer liegt der 6-€-Gutschein. Das Personal mischt verdeckt, du ziehst eine – Treffer?', r: ['5 Boxen, vom Personal verdeckt gemischt', 'Du wählst genau eine Box', 'Richtige Box = 6-€-Gutschein · sonst +20 Punkte fürs Antreten'] },
  { id: 'chip', n: 'Schärfster Chip', e: '🌶️', c: '#FF8A6B', st: 3, prize: '', x: 'Flammen-Rahmen', ein: 0, dir: 0, ew: 'Chip-Proben', age: 16, food: 'Scharfe Chips mit Chili (Capsaicin); kann Senf, Sellerie, Soja und Gluten enthalten', badge: 'flamme', rec: 'Stufe', k: 'Hot-Chip-Leiter · 3 Stufen ohne Trinken',
    d: 'Drei Chips, jeder schärfer als der davor. Jede Stufe 60 Sekunden ohne Trinken – wie weit kommst du?', r: ['Nur normale Chips aus dem Handel – kein Extrem-Chili, „One Chip“ ist bei uns verboten', 'Milch steht bereit, Abbruch jederzeit', 'Alle 3 Stufen = gewonnen · Rekord: höchste Stufe'] },
  { id: 'fisch', n: 'Stinkendster Fisch der Welt', e: '🐟', c: '#BDF5D0', st: 4, prize: '', x: 'Abzeichen „Eiserne Nase“', ein: 0, dir: 0, ew: 'Surströmming-Portion', age: 16, food: 'Surströmming: fermentierter Ostseehering (Fisch, Salz); auf Knäckebrot (Weizen, Roggen)', badge: 'helm', k: 'Surströmming · 1 Bissen, 60 Sekunden',
    d: 'Surströmming aus Schweden gilt als stinkendster Fisch der Welt. Ein Bissen auf Knäckebrot, 60 Sekunden drinbehalten – dann gehört der Helm dir.', r: ['Die Dose öffnet nur das Personal, draußen an der frischen Luft', '1 Bissen auf Knäckebrot, 60 Sekunden im Mund behalten und schlucken', 'Wasser und Eimer stehen bereit – Aufgeben ist keine Schande (+20 Punkte fürs Antreten)'] }
];
/* Teilnahme gratis? (Probemonat: alle Grundgebühren 0) */
const WK_FREE = WK_CH.every((c) => !c.ein && !c.dir);
const wkEurF = (c) => (c ? eur(c) : 'gratis');
/* §Gebühren: ein = Grundgebühr (Club-Preis, deckt das Material), dir = Direkt-Aufschlag ohne Freischaltung (0 = nur mit Freischaltung).
   Einmal zahlen, kein Nachzahlen. Mit Video (Personal filmt, Laden darf posten) gratis – 1× pro Woche. Demo-Werte, der Laden legt sie fest. */
/* §58 Jede Challenge hat ihren eigenen Gewinn – je höher die Stufe, desto mehr. [Wert in Cent, Text]. Nie Vapes/Nikotin, nie Alkohol oder Energy. */
const WK_PZ = { duell: [500, '5-€-Gutschein'], box: [600, '6-€-Gutschein'], chip: [800, '8-€-Gutschein'], fisch: [1000, '10-€-Gutschein'] };
const WK_STV = 50; // Kosten je Stempel-Alternative (Annahme: Stempel ≈ 1/6 Gutschein)
WK_CH.forEach((c) => { const p = WK_PZ[c.id] || [300, '3-€-Gutschein']; c.w = p[0]; c.wt = p[1]; c.prize = c.wt + ' oder 1 Stempel' + (c.x ? ' + ' + c.x : ''); });
const WK_WMIN = Math.min(...WK_CH.map((c) => c.w)), WK_WMAX = Math.max(...WK_CH.map((c) => c.w)), WK_WIN = 'den Gewinn der Challenge (' + wkEuS(WK_WMIN) + ' bis ' + wkEuS(WK_WMAX) + ') oder 1 Stempel';
function wkEuS(c) { return c % 100 ? eur(c) : c / 100 + '\u00a0€'; }
const wkBudget = () => S.settings.chBudget || 0;
function wkBud(mk = kkMonth()) {
  const L = S.wk.bud.filter((x) => kkMonth(x.t) === mk), cost = L.filter((x) => x.c > 0).reduce((a, x) => a + x.c, 0), inc = L.filter((x) => x.c < 0).reduce((a, x) => a - x.c, 0);
  /* Grundgebühren füllen den Topf wieder auf: übrig = Budget − Gewinne + Gebühren */
  return { cost, inc, left: Math.max(0, wkBudget() - cost + inc), wins: L.filter((x) => x.k === 'win').length, losses: L.filter((x) => x.k === 'lost').length, fees: L.filter((x) => x.k === 'fee').length, vids: L.filter((x) => x.k === 'vid').length, total: wkBudget() };
}
const WK_AVG = Math.round(WK_CH.reduce((a, c) => a + c.w, 0) / WK_CH.length);
const wkFree = () => Math.floor(wkBud().left / WK_AVG); // ≈ Gutschein-Gewinne, die der Topf noch trägt
const wkTopfOk = (c) => wkBud().left >= c.w; // reicht für den Gutschein-Gewinn (sonst wird der Sieg ein Stempel)
const WK_TRY_WEEK = 3; // Antreten-Punkte höchstens 3× pro Woche: Platz an der Wand ist nicht kaufbar
const WK_VID_ME = 1; // Gratis mit Video: 1× pro Person und Woche
const wkVidUsed = () => S.wk.bud.filter((x) => x.k === 'vid' && kkWeek(x.t) === kkWeek()).length + Object.values(S.wk.ch).filter((r) => r && r.st === 'req' && r.vid).length;
const wkVidLeft = () => Math.max(0, Math.min(WK_VID_ME, S.settings.vidWeek == null ? 10 : S.settings.vidWeek) - wkVidUsed());
/* Preis jetzt: Club-Preis mit Freischaltung, sonst Direkt-Preis (Club + Aufschlag). ok = darf antreten */
function wkPrice(ch, st = wkStats()) { const u = wkUnlock(ch, st).ok; return { club: ch.ein, now: u || !ch.dir ? ch.ein : ch.ein + ch.dir, kind: u ? 'club' : 'direkt', ok: u || ch.dir > 0 }; }
const WK_EMIN = Math.min(...WK_CH.map((c) => c.ein)), WK_EMAX = Math.max(...WK_CH.map((c) => c.ein));
const WK_DMIN = WK_CH.some((c) => c.dir) ? Math.min(...WK_CH.filter((c) => c.dir).map((c) => c.dir)) : 0, WK_DMAX = Math.max(...WK_CH.map((c) => c.dir));
/* 20 weitere – „Demnächst“: ab 1 Stempel mit Name und Motiv sichtbar, vorher nur „?“ (keine Namen im DOM) */
const WK_SOON = [['Salmiak-Pokerface', '🖤'], ['Stinkfrucht-Bonbon', '🍈'], ['Blind-Griff', '🫳'], ['Knister-Ohr', '👂'], ['Snack-Weltreise', '🌍'], ['Gurkenwasser-Shot', '🥒'], ['Bitter-Probe', '🍵'], ['Lebertran-Löffel', '🥄'], ['Wasabi-Erbsen-Countdown', '🟢'], ['Lakritz-Schnecke', '🌀'],
  ['Kronkorken-Turm', '🗼'], ['Dosen-Bowling', '🎳'], ['Gummibär-Detektiv', '🐻'], ['Zungenbrecher-Krieger', '👅'], ['Snack-ABC', '🔤'], ['Mix-Battle', '⚔️'], ['Kronkorken-Reflex', '⚡'], ['Brause-Zunge', '🫧'], ['Krieger-Duo', '🤝'], ['Die unbeschriftete Dose', '❔']];
const WK_BADGES = { first: ['🔰', 'Frischling'], card: ['🃏', 'Stempel-Meister'], helm: ['🐟', 'Eiserne Nase'], flamme: ['🔥', 'Feuerzunge'], gold: ['👑', 'Probemonat-Champion'], rec: ['📏', 'Rekordbrecher'], og: ['🏛️', 'Candy-OG'], r1: ['⚔️', 'Turnier-Aufsteiger'], r2: ['🛡️', 'Turnier-Veteran'], crew: ['🤝', 'Crew-Boss'], aka: ['🎓', 'Akademie-Absolvent'] };
/* So bekommst du jedes Abzeichen: Text, Fortschritt [hast, brauchst], Challenge zum Öffnen, Ziel in der Erklärseite */
const WK_BADGE_HOW = {
  first: [() => 'Sammle deinen ersten Stempel: ein Einkauf ab ' + eur(S.settings.stampMin) + ' an der Theke, Club-Karte zeigen.', (st) => [st.stamps, 1]],
  card: [() => 'Fülle eine ganze Stempelkarte – ' + S.settings.stampsReq + ' Stempel, 1 pro Tag ab ' + eur(S.settings.stampMin) + '.', (st) => [st.stamps, S.settings.stampsReq]],
  helm: [() => 'Besiege „Stinkendster Fisch der Welt“ (Stufe 4, ab 16). Dazu gibt’s den Fischkopf-Rahmen fürs Profilbild.', null, 'fisch'],
  flamme: [() => 'Besiege „Schärfster Chip“ – alle 3 Stufen (Stufe 3, ab 16). Dazu gibt’s den Flammen-Rahmen fürs Profilbild.', null, 'chip'],
  gold: [() => 'Besiege alle ' + WK_CH.length + ' Challenges des Probemonats.', () => [WK_CH.filter((c) => (S.wk.ch[c.id] || {}).st === 'won').length, WK_CH.length], 'fisch'],
  rec: [() => 'Stell einen neuen Rekord auf, zum Beispiel beim schärfsten Chip oder bei „Sauer oder normal?“.', null, 'chip'],
  og: [() => 'Kauf 10-mal im Laden ein und zeig dabei deine Club-Karte – dann gehörst du zum Stamm.', (st) => [st.buys, 10]],
  r1: [() => 'Gewinne 3 Challenges aus Stufe 1 bis 3 – das ist Turnier-Runde 1.', () => [wkWins(1, 3), 3]],
  r2: [() => 'Schaffe zuerst Runde 1, dann gewinne 2 Challenges aus Stufe 3 bis 5.', () => [wkWins(3, 5), 2]],
  crew: [() => 'Lade 3 Freunde ein, die zum ersten Mal ab ' + eur(S.settings.vMin) + ' einkaufen und an der Theke deinen Code nennen.', (st) => [st.inv, 3]],
  aka: [() => 'Beantworte im Quiz der Erklärseite alle 3 Fragen richtig.', null, null, 'quiz']
};
/* §63 · Medaillen: Sechseck in 4 Seltenheiten (Gewöhnlich · Selten · Episch · Legendär), Glyphe in der Mitte */
const WK_RAR = { first: 0, aka: 0, card: 1, crew: 1, r1: 1, og: 2, rec: 2, helm: 2, flamme: 2, r2: 2, gold: 3 };
const WK_RN = [['b', 'Gewöhnlich'], ['s', 'Selten'], ['e', 'Episch'], ['l', 'Legendär']];
function wkMedal(k, on, cls = '') {
  const r = WK_RAR[k] || 0, B = WK_BADGES[k] || ['?'];
  return `<span class="md md-${WK_RN[r][0]} ${on ? 'on' : 'off'} ${cls}" aria-hidden="true"><svg viewBox="0 0 64 64"><path class="md-f" d="M32 2.5l25.5 14.7v29.6L32 61.5 6.5 46.8V17.2z"/><path class="md-r" d="M32 8.5l20.3 11.7v23.6L32 55.5 11.7 43.8V20.2z"/><path class="md-h" d="M32 8.5l20.3 11.7v8L32 17 11.7 28.2v-8z"/></svg><span class="md-g">${B[0]}</span>${on ? '' : `<span class="vit-lock">${ICON.lock}</span>`}</span>`;
}
/* Kurz-Hinweis unter gesperrten Abzeichen (ausführlich im ?-Dialog) */
const WK_BADGE_TIP = { first: () => '1 Einkauf ab ' + eur(S.settings.stampMin), card: () => S.settings.stampsReq + ' Stempel sammeln', helm: () => 'Fisch-Challenge besiegen', flamme: () => 'Schärfsten Chip besiegen', gold: () => 'Alle ' + WK_CH.length + ' besiegen', rec: () => 'Einen Rekord brechen', og: () => '10-mal einkaufen', r1: () => '3 Siege · Stufe 1–3', r2: () => '2 Siege · Stufe 3–5', crew: () => '3 Freunde einladen', aka: () => 'Quiz: 3 von 3 richtig' };
const wkTip = (k) => (WK_BADGE_TIP[k] ? WK_BADGE_TIP[k]() : '');
const wkBadgePr = (k, bd = wkBadges(), st = wkStats()) => { if (bd.includes(k)) return 1; const H = WK_BADGE_HOW[k], p = H && H[1] ? H[1](st) : null; return p ? Math.min(.99, p[0] / p[1]) : 0; };
/* Erfolge auf der Wand: Kopf mit x/11 + Seltenheiten, „Als Nächstes“, Raster (erhalten zuerst, dann nach Fortschritt) */
/* Neues Abzeichen seit dem letzten Wand-Besuch → einmal feiern (nur wenn die Wand gerade sichtbar ist) */
function wkBadgeCheck() {
  if (!S.wk) return;
  const bdNow = wkBadges(); if (!Array.isArray(S.wk.bs)) { S.wk.bs = bdNow; save(); } else if (Pager.cur() === 2) { const nw = bdNow.filter((k) => !S.wk.bs.includes(k)); S.wk.bs = bdNow; save(); if (nw.length) setTimeout(() => { const k = nw[0], el = $(`.wk-am[data-vit="${k}"]`); if (el) el.classList.add('fresh'); toast('Abzeichen „' + WK_BADGES[k][1] + '“ freigeschaltet' + (nw.length > 1 ? ' (+' + (nw.length - 1) + ' weitere)' : ''), 'trophy', null, { big: WK_BADGES[k][0], kick: 'Neuer Erfolg · ' + WK_RN[WK_RAR[k] || 0][1], gold: (WK_RAR[k] || 0) >= 2 }); if (!RM() && el) sparks(el, 10); buzz([15, 50, 25]); }, 500); }
}
function wkAchHTML() {
  const bd = wkBadges(), st = wkStats(), ks = Object.keys(WK_BADGES), n = ks.length, P = {};
  ks.forEach((k) => { P[k] = wkBadgePr(k, bd, st); });
  const ord = ks.slice().sort((a, b) => (P[b] === 1) - (P[a] === 1) || (P[a] === 1 ? WK_RAR[b] - WK_RAR[a] : P[b] - P[a]) || WK_RAR[a] - WK_RAR[b]);
  const nx = ord.find((k) => P[k] < 1), cnt = [0, 1, 2, 3].map((r) => bd.filter((k) => (WK_RAR[k] || 0) === r).length);
  const H = nx && WK_BADGE_HOW[nx], pr = nx && H[1] ? H[1](st) : null;
  const next = nx ? `<button type="button" class="wk-anx" data-vit="${nx}">${wkMedal(nx, false, 'md-lg')}<span><small>Als Nächstes · ${WK_RN[WK_RAR[nx] || 0][1]}</small><b>${esc(WK_BADGES[nx][1])}</b><small class="wk-anh">${esc(H[0]())}</small>${pr ? `<span class="wk-anp"><span class="wk-anb"><i style="width:${Math.max(4, P[nx] * 100).toFixed(0)}%"></i></span><em>${Math.min(pr[0], pr[1])}/${pr[1]}</em></span>` : ''}</span>${ICON.chevR}</button>` : `<p class="wk-anx all">${ICON.crown}<b>Alle Abzeichen gesammelt – Legende!</b></p>`;
  return `<section class="wk-ach" aria-labelledby="wkAchH"><div class="wk-ach-h"><h3 id="wkAchH">${ICON.medal}Erfolge</h3><b class="wk-ach-n">${bd.length}<small>/${n}</small></b></div>
    <div class="wk-ach-bar" role="progressbar" aria-label="Abzeichen gesammelt" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${bd.length}"><i style="width:${Math.max(2, bd.length / n * 100).toFixed(0)}%"></i></div>
    <p class="wk-ach-r">${WK_RN.map((r, i) => `<span class="r-${r[0]}"><i aria-hidden="true"></i>${cnt[i]} ${r[1]}</span>`).join('')}</p>
    ${next}<div class="wk-ach-g">${ord.map((k, i) => { const on = P[k] === 1, r = WK_RAR[k] || 0; return `<button type="button" class="wk-am${on ? ' on' : ''}" style="--i:${Math.min(i, 10)}" data-vit="${k}" aria-label="${esc(WK_BADGES[k][1])}, ${WK_RN[r][1]} – ${on ? 'erhalten, so hast du es geschafft' : 'noch nicht erhalten: ' + esc(wkTip(k)) + ' – so schaltest du es frei'}"><span class="wk-q2" aria-hidden="true">?</span>${wkMedal(k, on)}<b>${esc(WK_BADGES[k][1])}</b><small class="r-${WK_RN[r][0]}">${WK_RN[r][1]}</small>${on ? '' : `<span class="wk-amt" aria-hidden="true">${esc(wkTip(k))}</span>`}${!on && P[k] > 0 ? `<span class="wk-amp" aria-hidden="true"><i style="width:${(P[k] * 100).toFixed(0)}%"></i></span>` : ''}</button>`; }).join('')}</div>
    <p class="kk-note wk-qn"><span class="wk-q2 st" aria-hidden="true">?</span>Tipp auf ein Abzeichen: so schaltest du es frei. Demo · auf diesem Gerät.</p></section>`;
}
async function wkBadgeInfo(k) {
  const B = WK_BADGES[k], H = WK_BADGE_HOW[k]; if (!B || !H) return;
  const on = wkBadges().includes(k), st = wkStats(), pr = !on && H[1] ? H[1](st) : null, ch = H[2] && WK_CH.find((c) => c.id === H[2]);
  const f = pr ? Math.min(1, pr[0] / pr[1]) : 0;
  const html = `<div class="vit-dlg ${on ? 'on' : 'off'}"><span class="vit-big md-w" aria-hidden="true">${wkMedal(k, on, 'md-xl')}</span><p class="md-rl r-${WK_RN[WK_RAR[k] || 0][0]}">${WK_RN[WK_RAR[k] || 0][1]}</p>
    <p class="vit-st">${on ? ICON.check + 'Erhalten – steht in deiner Vitrine' : ICON.lock + 'Noch nicht erhalten'}</p>
    <p class="vit-how"><b>${on ? 'So hast du es geschafft:' : 'So bekommst du es:'}</b> ${esc(H[0]())}</p>
    ${pr ? `<div class="vit-pr"><span><b>${Math.min(pr[0], pr[1])} von ${pr[1]}</b><small>${pr[1] - Math.min(pr[0], pr[1])} fehlen noch</small></span><i style="--f:${f.toFixed(3)}" aria-hidden="true"></i></div>` : ''}</div>`;
  const go2 = ['first', 'card', 'og'].includes(k) ? [{ k: 'card', label: 'Club-Karte zeigen', cls: 'btn-y' }] : k === 'crew' ? [{ k: 'crew', label: 'Zu meiner Crew', cls: 'btn-y' }] : [];
  const acts = on ? [{ k: 'n', label: 'Stark!', cls: 'btn-k' }] : [...(ch ? [{ k: 'ch', label: 'Zur Challenge: ' + ch.n, cls: 'btn-y' }] : H[3] ? [{ k: 'how', label: 'Zum Quiz', cls: 'btn-y' }] : go2), { k: 'n', label: 'Verstanden', cls: 'btn-k' }];
  const a = await confirmDlg({ title: B[1], html, actions: acts });
  if (a === 'ch') { if (Pager.cur() !== 3) Pager.go(3); setTimeout(() => wkOpen(ch.id), 380); }
  if (a === 'how') openHow(H[3]);
  if (a === 'card') { Pager.go(4); setTimeout(() => { const t = $('#hCard'); if (t) t.scrollIntoView({ block: 'start', behavior: RM() ? 'auto' : 'smooth' }); }, 420); }
  if (a === 'crew') { S.wk.tab = 'crew'; save(); if (Pager.cur() !== 2) Pager.go(2); renderWand(); setTimeout(() => { const t = $('.wk-seg'); if (t) t.scrollIntoView({ block: 'start', behavior: RM() ? 'auto' : 'smooth' }); }, 380); }
}
/* Liga-Pfad: jede Liga antippbar – ab wie vielen Punkten, wie weit du bist, wie du Punkte holst */
async function wkLigaInfo(i) {
  const l = WK_LIGEN[i]; if (!l) return; const L = wkLiga(), r = L.r, ok = r >= l[2], cur = L.i === i;
  const f = l[2] ? Math.min(1, r / l[2]) : 1;
  const html = `<div class="vit-dlg wk-lgd ${ok ? 'on' : 'off'}" style="--lc:${l[3]}"><span class="wk-lgb" aria-hidden="true">${wkEmblem(i)}</span>`
    + `<p class="vit-st">${cur ? ICON.check + 'Hier bist du gerade' : ok ? ICON.check + 'Schon erreicht' : ICON.lock + 'Noch nicht erreicht'}</p>`
    + `<p class="vit-how"><b>So schaltest du sie frei:</b> ${l[2] ? 'Sammle ' + num(l[2]) + ' Punkte in dieser Saison.' : 'Start-Liga – du bist automatisch dabei.'}</p>`
    + `${l[2] && !ok ? `<div class="vit-pr"><span><b>${num(r)} von ${num(l[2])}</b><small>noch ${num(l[2] - r)} Punkte</small></span><i style="--f:${f.toFixed(3)}" aria-hidden="true"></i></div>` : ''}`
    + `<ul class="wk-lgw"><li>${ICON.store}<span><b>Einkaufen</b> ${wkBuyTxt()}</span></li><li>${ICON.flame}<span><b>Challenges</b> Antreten +${WK_RUHM.try}, Sieg +100 bis +400</span></li><li>${ICON.users}<span><b>Crew</b> +${WK_RUHM.inv} je verifizierter Einladung</span></li></ul></div>`;
  const a = await confirmDlg({ title: 'Liga ' + l[1], html, actions: [...(ok ? [] : [{ k: 'ch', label: 'Punkte holen: Challenges', cls: 'btn-y' }]), { k: 'n', label: 'Verstanden', cls: 'btn-k' }] });
  if (a === 'ch') Pager.go(3);
}
const WK_WARRIORS = ['Sour Queen', 'Chip Chef', 'Mango Max', 'Fizz Fritzi', 'Gummi Gustav', 'Brause Bande', 'Ramune Rudi', 'Peach Paula', 'Cola Kalle', 'Wasabi Willi', 'Bubble Bea', 'Taki Tom', 'Lakritz Lena', 'Sniper Sam', 'Turm Tobi', 'Fisch Finn'];

/* --- Konto --- */
const wkAdd = (p, why, k, ref) => { if (ref && S.wk.led.some((e) => e.ref === ref && e.k === k)) return false; S.wk.led.push({ id: 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t: Date.now(), p, why, k, ref: ref || null }); return true; };
const wkSeason = (t = Date.now()) => Math.max(0, Math.floor((t - WK_SEASON0) / (WK_WEEKS * 7 * 864e5)));
const wkSeasonEnd = (n = wkSeason()) => WK_SEASON0 + (n + 1) * WK_WEEKS * 7 * 864e5;
const wkRuhm = () => S.wk.led.reduce((a, e) => a + e.p, 0);
const wkSeasonRuhm = (n = wkSeason()) => S.wk.led.filter((e) => wkSeason(e.t) === n).reduce((a, e) => a + e.p, 0);
const wkWeekRuhm = () => S.wk.led.filter((e) => kkWeek(e.t) === kkWeek()).reduce((a, e) => a + e.p, 0);
function wkLiga(r = wkRuhm()) { let i = 0; WK_LIGEN.forEach((l, k) => { if (r >= l[2]) i = k; }); const nx = WK_LIGEN[i + 1]; return { i, l: WK_LIGEN[i], nx, f: nx ? (r - WK_LIGEN[i][2]) / (nx[2] - WK_LIGEN[i][2]) : 1, r }; }
/* Fortschritt für Freischaltungen (alles aus echten Buchungen auf diesem Gerät) */
function wkStats() {
  const mine = S.orders.filter((o) => o.cust === S.me && o.status === 'done'), c = me(), req = S.settings.stampsReq;
  const cards = S.vouchers.filter((v) => v.cust === S.me).length;
  return { stamps: Math.max(mine.filter((o) => o.stamp).length, c.stamps + cards * req), cards, inv: S.wk.inv.filter((x) => x.ok).length, reg: refRegs(), spend: mine.reduce((a, o) => a + (o.totals.eligible || 0), 0), liga: wkLiga().i, buys: mine.length };
}
const WK_REQ = { stamps: (n) => [n + (n === 1 ? ' Stempel' : ' Stempel'), 'Stempel sammelst du beim Einkauf an der Theke: 1 pro Tag ab ' + eur(S.settings.stampMin) + '.'],
  cards: (n) => [n + (n === 1 ? ' volle Stempelkarte' : ' volle Stempelkarten'), 'Eine Karte ist voll bei ' + S.settings.stampsReq + ' Stempeln.'],
  inv: (n) => [n + (n === 1 ? ' gültige Einladung' : ' gültige Einladungen'), 'Eine Einladung zählt erst, wenn dein Freund zum ersten Mal ab ' + eur(S.settings.vMin) + ' eingekauft und mit deinem Code bezahlt hat.'],
  reg: (n) => [n + (n === 1 ? ' angemeldeter Freund' : ' angemeldete Freunde'), 'Zählt, sobald sich dein Freund über deinen Einladungs-Link eine Club-Karte holt.'],
  spend: (n) => [eur(n) + ' Einkaufswert', 'Summe deiner Einkäufe im Laden – ohne Pfand und ohne Vapes.'],
  liga: (n) => ['Liga ' + WK_LIGEN[n][1], 'Ligen steigen mit deinen Punkten: ' + WK_LIGEN.slice(1).map((l) => l[1] + ' ab ' + l[2]).join(', ') + '.'] };
const wkReqVal = (st, k) => st[k];
function wkPath(st, path) { return path.map(([k, n]) => ({ k, n, have: Math.min(wkReqVal(st, k), n), ok: wkReqVal(st, k) >= n, t: WK_REQ[k](n) })); }
function wkUnlock(ch, st = wkStats()) { const ps = wkUn(ch).map((p) => wkPath(st, p)); const i = ps.findIndex((p) => p.every((x) => x.ok)); return { ok: i > -1, ps, best: i > -1 ? i : ps.map((p) => p.reduce((a, x) => a + x.have / x.n, 0) / p.length).reduce((b, v, j, A) => (v > A[b] ? j : b), 0) }; }
function wkState(ch, st) { const r = S.wk.ch[ch.id]; if (r && (r.st === 'won' || r.st === 'lost' || r.st === 'req')) return r.st; return wkUnlock(ch, st).ok ? 'frei' : 'gesperrt'; }
const wkWins = (lo, hi) => WK_CH.filter((c) => c.st >= lo && c.st <= hi && (S.wk.ch[c.id] || {}).st === 'won').length;
function wkTurnier() { const r1 = wkWins(1, 3), r2 = wkWins(3, 5); return [{ n: 'Runde 1', s: '3 Siege aus Stufe 1–3', h: Math.min(3, r1), z: 3, ok: r1 >= 3 }, { n: 'Runde 2', s: '2 Siege aus Stufe 3–5', h: Math.min(2, r2), z: 2, ok: r1 >= 3 && r2 >= 2 }, { n: 'Finale', s: 'Die Krieger-Kiste · Inhalt geheim', h: 0, z: 1, ok: false, secret: true }]; }
function wkBadges() {
  const st = wkStats(), b = [];
  if (st.stamps >= 1) b.push('first'); if (st.cards >= 1) b.push('card'); if (st.inv >= 3) b.push('crew');
  WK_CH.forEach((c) => { if (c.badge && (S.wk.ch[c.id] || {}).st === 'won') b.push(c.badge); });
  if (WK_CH.every((c) => (S.wk.ch[c.id] || {}).st === 'won')) b.push('gold');
  if (Object.values(S.wk.rec).some((r) => r && r.me)) b.push('rec');
  const T = wkTurnier(); if (T[0].ok) b.push('r1'); if (T[1].ok) b.push('r2');
  if (st.buys >= 10) b.push('og');
  if (S.wk.aka) b.push('aka');
  return b;
}
/* Aus complete(): Punkte nach Warenwert (ohne Vape/Pfand) – der beste Einkauf des Tages zählt.
   Erst 12 € (+60), später am Tag 30 € → +240 Aufstockung, zusammen 300. Gibt die neu gebuchten Punkte zurück. */
function wkOnBuy(o) {
  if (!S.wk || o.cust !== S.me || !(o.totals && o.totals.eligible > 0)) return 0;
  const d = berlin(new Date(o.createdAt)).date, had = S.wk.led.filter((e) => e.k === 'buy' && berlin(new Date(e.t)).date === d).reduce((a, e) => a + e.p, 0), add = buyPts(o.totals.eligible) - had;
  return add > 0 && wkAdd(add, 'Einkauf ' + o.code + (had ? ' · aufgestockt' : ''), 'buy', o.id) ? add : 0;
}
const wkBuyTxt = () => ptsRule();
function wkOnCard(v) { if (S.wk && v && v.cust === S.me) wkAdd(WK_RUHM.card, 'Stempelkarte voll', 'card', v.id); }
/* Challenge anfragen (Kunde) und Ergebnis eintragen (Händler-Demo) */
function wkRequest(id, film) {
  const ch = WK_CH.find((c) => c.id === id); if (!ch) return false; const p = wkPrice(ch); if (!p.ok) return false;
  const r = S.wk.ch[id]; if (r && (r.st === 'req' || r.st === 'won')) return false;
  const vid = !!film && p.now > 0 && wkVidLeft() > 0; /* Gratis-Video nur, wenn es etwas kostet */
  S.wk.ch[id] = { st: 'req', t: Date.now(), n: ((r && r.n) || 0) + 1, film: !!film, vid, pay: p.now, kind: p.kind };
  notify('Challenge-Anfrage · ' + ch.n, meName() + ' will antreten · ' + (vid ? 'mit Video gratis' : p.now ? eur(p.now) + (p.kind === 'direkt' ? ' Direkt-Preis' : ' Club-Preis') : 'gratis' + (film ? ' · mit Video' : '')), 'trophy', 'ch', 'ch-' + id + '-' + Date.now().toString(36)); commit('club'); return true;
}
/* Was an der Theke zu kassieren ist: 0 €, wenn mit Gratis-Video angefragt und wirklich gefilmt */
const wkDue = (ch, r, filmed) => (r && r.vid && r.film && filmed ? 0 : r && r.pay != null ? r.pay : ch.ein);
function wkCancel(id) { const r = S.wk.ch[id]; if (!r || r.st !== 'req') return false; delete S.wk.ch[id]; commit('club'); return true; }
function wkResult(id, won, recVal, who, o = {}) {
  const ch = WK_CH.find((c) => c.id === id), r = S.wk.ch[id]; if (!ch || !r || r.st !== 'req') return { ok: false };
  r.st = won ? 'won' : 'lost'; r.t = Date.now();
  const ref = id + ':' + r.n, wk = kkWeek(), filmed = !!(o.film && r.film), paid = wkDue(ch, r, filmed);
  if (S.wk.led.filter((e) => e.k === 'try' && kkWeek(e.t) === wk).length < WK_TRY_WEEK) wkAdd(WK_RUHM.try, 'Angetreten · ' + ch.n, 'try', ref);
  S.wk.bud.push(paid ? { t: Date.now(), c: -paid, k: 'fee', ref } : { t: Date.now(), c: 0, k: r.vid ? 'vid' : 'free', ref }); /* free = Probemonat, ohne Gebühr */
  let pz = null;
  if (won) {
    wkAdd(WK_STUFE[ch.st][1], 'Gewonnen · ' + ch.n, 'win', ref);
    pz = o.pz === 'st' || wkBud().left < ch.w ? 'st' : 'gs';
    if (pz === 'gs') S.kk.rw.unshift({ id: kkCode(), r: 'ch3', t: Date.now(), st: 'open', title: ch.wt + ' · ' + ch.n, val: ch.w });
    else { const c = custRef(S.me); if (c) { addStamps(c, 1, 'ch-' + ref); S.pending = (S.pending || 0) + 1; } }
    S.wk.bud.push({ t: Date.now(), c: pz === 'gs' ? ch.w : WK_STV, k: 'win', pz, ref });
  } else S.wk.bud.push({ t: Date.now(), c: 0, k: 'lost', ref });
  if (filmed) wkAdd(WK_RUHM.film, 'Gefilmt · ' + ch.n, 'film', ref);
  let rec = false;
  if (ch.rec && Number.isFinite(recVal) && recVal > 0) { const cur = wkRecord(ch); const better = recVal > cur.v; if (better) { S.wk.rec[id] = { v: recVal, me: true, t: Date.now() }; wkAdd(WK_RUHM.rec, 'Neuer Rekord · ' + ch.n, 'rec', ref); rec = true; } }
  addLog('Challenge ' + ch.n + ': ' + (won ? 'gewonnen · ' + (pz === 'gs' ? ch.wt : '+1 Stempel') : 'nicht geschafft') + ' · ' + (paid ? eur(paid) + (r.kind === 'direkt' ? ' Direkt-Preis' : ' Grundgebühr') : r.vid ? 'gratis mit Video' : 'gratis') + (rec ? ' · neuer Rekord' : '') + (filmed ? ' · gefilmt' : ''), who);
  return { ok: true, rec, pz, paid };
}
/* Rekorde: Demo-Startwerte je Challenge, eigener Rekord überschreibt */
function wkRecord(ch) { const m = S.wk.rec[ch.id]; if (m) return { v: m.v, who: kkMeName(), me: true }; const h = kkH('rec' + ch.id); const base = { duell: 3 + h % 2, chip: 2 }[ch.id] || 1; return { v: base, who: WK_WARRIORS[h % WK_WARRIORS.length], me: false }; }
/* Verifizierte Einladung (Händler-Demo beim ersten Einkauf der eingeladenen Person) */
function wkInvite(name) { const n = String(name || '').trim().slice(0, 24); if (!n) return false; const mo = kkMonth(), cnt = S.wk.inv.filter((x) => x.ok && kkMonth(x.t) === mo).length; S.wk.inv.push({ n, t: Date.now(), ok: true }); if (cnt < 5) wkAdd(WK_RUHM.inv, 'Einladung verifiziert · ' + n, 'inv', 'inv-' + S.wk.inv.length + '-' + Date.now().toString(36)); return true; }
/* --- Bestenliste: Mitspielende deterministisch je Saison/Woche; du nur mit Spitznamen und Zustimmung (S.kk.opt) ---
   t = Stichtag (Standard jetzt): damit lässt sich der gestrige Stand für ▲▼ berechnen, ohne etwas zu erfinden */
function wkBoard(view = 'saison', t = Date.now()) {
  const sn = wkSeason(t), wk = kkWeek(t), endT = wkSeasonEnd(sn), f = clamp(1 - (endT - t) / (WK_WEEKS * 7 * 864e5), .1, 1);
  const rows = WK_WARRIORS.map((n, i) => { const h = kkH(n + ':' + sn), hw = kkH(n + ':' + wk); const tot = 120 + h % 2900, ruhm = view === 'woche' ? 10 + hw % 140 : Math.round((60 + h % 980) * f) + kkH(n + ':d' + kkDayN(t)) % 45; /* + Tagesform: Demodaten bewegen sich täglich */ return { n, id: n, av: i % AVP.length, p: ruhm, lg: wkLiga(tot).l, neu: h % 7 === 0, me: false }; });
  if (S.kk.opt) { const mine = S.wk.led.filter((e) => e.t <= t && (view === 'woche' ? kkWeek(e.t) === wk : wkSeason(e.t) === sn)).reduce((a, e) => a + e.p, 0); rows.push({ n: kkMeName(), id: 'du', av: -1, p: mine, lg: wkLiga().l, neu: wkStats().buys <= 3, me: true }); }
  const L = view === 'neu' ? rows.filter((r) => r.neu) : rows;
  L.sort((a, b) => b.p - a.p || a.n.localeCompare(b.n, 'de')); L.forEach((r, i) => (r.rank = i + 1));
  return L;
}
/* ▲▼ seit gestern (nur Saison-Ansicht): gleicher Rechenweg mit Stichtag vor 24 h */
function wkMoves(rows) { const y = new Map(wkBoard('saison', Date.now() - 864e5).map((r) => [r.id, r.rank])); rows.forEach((r) => { const k = y.get(r.id); r.mv = k ? k - r.rank : 0; }); return rows; }
/* --- Darstellung --- */
function wkAv(r, cls = 'av-sm') { if (r.me) return avHTML(cls); const a = AVP[r.av] || AVP[0]; return `<span class="av ${cls}" style="background:linear-gradient(135deg,${a[1]},${a[2]})"><span class="av-e">${a[0]}</span></span>`; }
/* AD8 · Liga-Wappen: jede Liga hat eine eigene Form und Marke (Punkt, Winkel, Schwerter, Stern, Krone mit Lorbeer) */
const WK_EMB = ['<circle cx="16" cy="15.5" r="3.6" fill="#fff"/>',
  '<path d="M10.5 12.5 16 16.5l5.5-4M10.5 17.5 16 21.5l5.5-4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  '<path d="M17.8 7.5 10.5 17.6h5l-1.6 7.4 7.6-10.4h-5z" fill="#fff" stroke="rgba(0,0,0,.2)" stroke-width=".8" stroke-linejoin="round"/>',
  '<path d="M16 8.5l2.2 4.7 5.1.6-3.8 3.5 1 5.1L16 19.9l-4.5 2.5 1-5.1-3.8-3.5 5.1-.6z" fill="#fff"/>',
  '<path d="M9.8 18.5 9 10.5l4 3 3-4.5 3 4.5 4-3-.8 8z" fill="#FFF3B0" stroke="#7A4C00" stroke-width="1" stroke-linejoin="round"/><circle cx="16" cy="22" r="1.7" fill="#fff"/>'];
function wkEmblem(i, cls = '') {
  const c = WK_LIGEN[i][3];
  return `<svg class="wk-emb ${cls}" viewBox="0 0 32 32" aria-hidden="true">${i === 4 ? '<path d="M5.5 15c.8 5.6 3.8 10 8.5 12.6M26.5 15c-.8 5.6-3.8 10-8.5 12.6" fill="none" stroke="#F2B500" stroke-width="2" stroke-linecap="round" stroke-dasharray="2.4 2"/>' : ''}<path d="M16 2.5 27 6.6v8.1c0 7-4.6 12.2-11 14.8C9.6 26.9 5 21.7 5 14.7V6.6z" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width="1.2" stroke-linejoin="round"/><path d="M16 4.6 25 8v6.7c0 2.1-.4 3.9-1.2 5.5z" fill="rgba(255,255,255,.22)"/>${WK_EMB[i]}</svg>`;
}
const wkLi = (l) => Math.max(0, WK_LIGEN.indexOf(l));
/* Ohne Ligen: kein Liga-Abzeichen mehr in der Kundenansicht */
const wkLgPill = () => '';
/* Währungs-Zeichen: Stempel = Stern im Kreis, Punkte = Flamme (Coins = capSVG) */
const IC_STAMP = '<svg class="ic-cur" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#6236E8"/><circle cx="12" cy="12" r="8" fill="none" stroke="#FFDC45" stroke-width="1" stroke-dasharray="1.6 1.8"/><path d="M12 6.2l1.8 3.7 4 .6-2.9 2.8.7 4L12 15.4l-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="#FFDC45"/></svg>';
const IC_RUHM = '<svg class="ic-cur" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.600 1.500c.6 3.500 6.900 6.500 6.900 13A7.500 7.500 0 0 1 12 22.400a7.500 7.500 0 0 1-7.500-7.900c0-3.500 2-5.500 3.400-7.700.5 1.900 1.200 2.900 2.300 3.500.1-3.300.7-6 2.400-8.800z" fill="url(#viR)" stroke="#220E18" stroke-width="1.500" stroke-linejoin="round"/><path d="M12 12.300c1.900 2.200 3.200 3.600 3.200 5.600a3.200 3.200 0 0 1-6.400 0c0-2 1.500-3.200 3.200-5.600z" fill="url(#viG)"/></svg>';
const wkDays = (t) => Math.max(0, Math.ceil((t - Date.now()) / 864e5));
const wkMv = (m) => (m ? `<span class="wk-mv ${m > 0 ? 'up' : 'dn'}" aria-label="${m > 0 ? 'seit gestern ' + m + ' Plätze hoch' : 'seit gestern ' + -m + ' Plätze runter'}"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="${m > 0 ? 'M5 2 9 8H1z' : 'M5 8 9 2H1z'}"/></svg>${Math.abs(m)}</span>` : '<span class="wk-mv"></span>');
/* Fragezeichen-Knopf → Lernseite, passendes Kapitel */
const wkQ = (ch, l) => `<button type="button" class="wk-q" data-howgo="${ch}" aria-label="${l}">?</button>`;
/* Krieger-Name: Vorschläge mit Stabreim zum Vornamen, sonst Snack + Tier */
const WK_PRE = ['Blitz', 'Brause', 'Chili', 'Donner', 'Eis', 'Feuer', 'Gurken', 'Hagel', 'Kaktus', 'Knister', 'Lakritz', 'Mango', 'Nacht', 'Pfeffer', 'Ramune', 'Salmiak', 'Turbo', 'Wasabi', 'Zitronen'];
const WK_TIER = ['Bär', 'Bulle', 'Drache', 'Falke', 'Hai', 'Kobra', 'Luchs', 'Ninja', 'Ritter', 'Tiger', 'Wolf'];
function wkNames(n = 3) {
  const f = (meName() || '').split(/\s+/)[0].replace(/[^\p{L}]/gu, '').slice(0, 9), pick = (A) => A[Math.floor(Math.random() * A.length)], out = new Set();
  for (let k = 0; out.size < n && k < 40; k++) {
    const al = f && WK_PRE.filter((p) => p[0] === f[0].toUpperCase()), t = k % 2 === 0 && f ? (al.length ? pick(al) : pick(WK_PRE)) + ' ' + f : (() => { const a = pick(WK_PRE), m = WK_TIER.filter((x) => x[0] === a[0]); return a + ' ' + (m.length ? pick(m) : pick(WK_TIER)); })();
    if (t.length <= 16 && !KK_NICKS.some((x) => x.toLowerCase() === t.toLowerCase()) && t !== S.kk.nick) out.add(t);
  }
  return [...out];
}
function wkJoinForm(edit, L) {
  const v = edit ? S.kk.nick || '' : S.kk.nick || '';
  return `<form class="kk-join wk-join${edit ? " wk-ren" : ""}" id="kkJoin"><b>${edit ? 'Krieger-Namen ändern' : 'Wähle deinen Krieger-Namen'}</b><small>So stehst du an der Wand. Dein echter Name wird nie gezeigt.${edit ? '' : ' Austreten jederzeit.'}</small>
    <div class="wk-jp" aria-hidden="true">${avHTML('av-sm')}<b id="wkJpN">${esc(v || 'Dein Krieger-Name')}</b>${wkEmblem(L.i)}</div>
    <div class="wk-ji"><label class="sr" for="kkNick">Krieger-Name</label><input class="inp" id="kkNick" maxlength="16" autocomplete="nickname" placeholder="z. B. Donner Darius" value="${esc(v)}"><button type="button" class="wk-dice" data-wkdice aria-label="Namen würfeln"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="8.2" cy="8.2" r="1.6" fill="currentColor"/><circle cx="15.8" cy="8.2" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="8.2" cy="15.8" r="1.6" fill="currentColor"/><circle cx="15.8" cy="15.8" r="1.6" fill="currentColor"/></svg></button></div>
    <div class="wk-sug" role="group" aria-label="Vorschläge">${wkNames().map((n) => `<button type="button" data-wknick="${esc(n)}">${esc(n)}</button>`).join('')}</div>
    <div class="wk-jb"><button class="btn btn-y btn-sm" type="submit">${ICON.sword}${edit ? 'Speichern' : 'Ab an die Wand'}</button>${edit ? '<button type="button" class="btn btn-g btn-sm" data-wkname="x">Abbrechen</button>' : ''}</div></form>`;
}
/* Erklärzeile je Tab */
function wkInfo(tab, sn, left) {
  const d = new Date(), wl = (8 - d.getDay()) % 7 || 7;
  const I = { saison: [ICON.flame, 'Saison ' + (sn + 1) + ' · ' + WK_WEEKS + ' Wochen', 'Zählt deine Punkte seit Saisonstart. Noch ' + left + (left === 1 ? ' Tag' : ' Tage') + ', dann startet die Tabelle neu – deine Liga bleibt.', 'saison'],
    woche: [ICON.cal, 'Diese Woche · Mo bis So', 'Nur Punkte seit Montag. Neustart in ' + wl + (wl === 1 ? ' Tag' : ' Tagen') + ' – hier haben auch Neue jede Woche eine Chance.', 'saison'],
    rekorde: [ICON.trophy, 'Rekorde', 'Bestwerte aus den Challenges. Rekord brechen = +' + WK_RUHM.rec + ' Punkte.', 'ch'],
    neu: [ICON.sparkle, 'Neu dabei', 'Krieger mit höchstens 3 Einkäufen – die Aufsteiger von morgen.', 'wand'],
    crew: [ICON.users, 'Deine Crew', 'Freunde einladen: +' + WK_RUHM.inv + ' Punkte je verifizierter Einladung.', 'ruhm'] }[tab];
  return `<div class="wk-ti"><i aria-hidden="true">${I[0]}</i><span><b>${I[1]}</b><small>${I[2]}</small></span>${wkQ(I[3], 'Was bedeutet ' + I[1].split(' · ')[0] + '?')}</div>`;
}
/* Saison-Ende: einmal je beendeter Saison (Szene mit Platz, Liga und Siegen) */
function wkSeasonScene(sn, demo) {
  const end = wkSeasonEnd(sn) - 1000, rows = wkBoard('saison', end), m = rows.find((r) => r.me), L = wkLiga(), C = 26;
  const conf = Array.from({ length: C }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 7) * 90}ms;--c:${['#FFDC45', '#D91E3A', '#6236E8', '#BDF5D0', '#FF8BB0'][i % 5]};--r:${(i * 53) % 360}deg"></i>`).join('');
  return confirmDlg({ title: 'Saison ' + (sn + 1) + ' ist vorbei', html: `<div class="wk-se"><div class="wk-se-cf" aria-hidden="true">${conf}</div>${wkEmblem(L.i, 'wk-se-emb')}
      <p class="wk-se-rk">${m ? 'Platz <b>' + m.rank + '</b> von ' + rows.length : 'Diesmal nicht an der Wand'}</p>
      <p class="wk-se-l">Liga <b>${esc(L.l[1])}</b> · ${num(m ? m.p : 0)} Punkte in der Saison · ${WK_CH.filter((c) => (S.wk.ch[c.id] || {}).st === 'won').length} Siege</p>
      <p class="kk-note">Die Saison-Tabelle startet neu, deine Liga bleibt. ${demo ? 'Demo-Vorschau · ' : ''}Demo · auf diesem Gerät.</p></div>`, actions: [{ k: 'y', label: 'Auf in Saison ' + (sn + 2), cls: 'btn-p' }] });
}
/* §71 Wand neu: zuerst „Spiel um bis zu 10 €“ (Freitags-Challenges), dann in 3 Schritten, was die Wand ist, dann Platz und Bestenliste */
const wkAbTile = (id) => { const u = wkUnl(id); return u[0] ? wkAbSt(u[0]) : 'ab ' + (u[1] ? wkInT(u[1]) : u[2] + ' Freunden'); };
function wkPlayHTML(home) {
  const mx = Math.max(...WK_DT.map((F) => F.wv[2])), lock = dtLocked(), blk = dtBlocked(), n = Math.min(dtStamps(), dtMinSt()), up = dtUp();
  const L = WK_DT.slice().sort((a, b) => b.wv[2] - a.wv[2]);
  const wt = home && chWait(), wm = wt && wlMe(); /* §106 Warteliste läuft: die Startseite sagt dasselbe wie die Challenges-Seite */
  const st = wt ? `${wm ? ICON.check : ICON.clock}<span><b>${wm ? 'Du stehst auf der Warteliste.' : 'Startet bald.'}</b> Los geht’s, sobald genug dabei sind.</span>`
    : blk ? `${ICON.lock}<span><b>Für Freitags-Challenges gesperrt.</b> Zu oft abgesagt oder nicht gekommen.</span>`
    : lock ? `${ICON.lock}<span><b>Noch ${dtMinSt() - n} Stempel bis zur ersten Challenge.</b> 1 Stempel pro Tag ab ${eur(S.settings.stampMin)} – Club-Karte zeigen.</span>`
    : up.length ? `${ICON.check}<span><b>Du bist angemeldet:</b> Fr ${dtDay(up[0].d)} · ${esc(DT_ST[up[0].st][0])}.</span>`
    : `${ICON.check}<span><b>Du bist dabei!</b> Wähl deine Challenges und einen Freitag – fertig.</span>`;
  const hid = home ? 'hmPlH' : 'wkPlH', H = home ? 'h2' : 'h3';
  return `<section class="wk-play${home ? ' hm-play' : ''}${!wt && (lock || blk) ? ' lock' : ''}" aria-labelledby="${hid}">
    <div class="wk-plh"><span><small>${ICON.cal}Jeden Freitag · 17–19 Uhr im Laden</small><${H} id="${hid}">${home ? 'Spiel um bis zu ' + mx / 100 + '\u00a0€' : '4 Challenges. Dein Gutschein.'}</${H}></span><span class="wk-plv" aria-hidden="true"><small>bis</small><b>${mx / 100}</b><i>€</i></span></div>
    <ul class="wk-plc" aria-label="Die 4 Challenges und ihr höchster Gewinn">${L.map((F, i) => `<li style="--c:${F.c};--i:${i}"><span class="wk-ple" aria-hidden="true">${VI(F.id)}</span><b>${esc(F.n)}</b><em>bis ${dtE(F.wv[2])}<small>${wkAbTile(F.id)}</small></em></li>`).join('')}</ul>
    <p class="wk-pls">${st}</p>
    <div class="wk-plb"><button type="button" class="btn btn-y wk-plgo" data-wkplay>${wt ? ICON.flame + (wm ? 'Mein Eintrag' : 'Auf die Warteliste') : lock || blk ? ICON.info + 'So kommst du rein' : ICON.flame + (up.length ? 'Meine Anmeldung' : 'Jetzt mitspielen')}</button><span>Mitmachen gratis · +${WK_RUHM.try} Punkte, egal wie’s ausgeht</span></div>
    ${home ? `<details class="wk-plfd"><summary>Bedingungen${ICON.chevD}</summary><p class="wk-plf">Gutschein bis ${dtE(mx)} mit Video, ohne Video bis ${dtE(DT_WO[2])}. Nicht für Vapes, Alkohol oder Energy-Drinks. Demo-Werte · der Laden legt sie fest.</p></details>` : `<p class="wk-plf">Gutschein bis ${dtE(mx)} mit Video, ohne Video bis ${dtE(DT_WO[2])}. Nicht für Vapes, Alkohol oder Energy-Drinks. Demo-Werte · der Laden legt sie fest.</p>`}</section>`;
}
function wkStepsHTML(open) {
  const S3 = [[IC_RUHM, 'Punkte holen', `Einkauf +${WK_RUHM.buy} pro Tag · Challenge +${WK_RUHM.try} bis +${WK_STUFE[6][1]} · Freund einladen +${WK_RUHM.inv}`],
    [ICON.shield, 'Liga aufsteigen', WK_LIGEN.map((l) => l[1]).join(' → ') + '. Deine Liga behältst du.'],
    [ICON.crown, 'Oben stehen', `Alle ${WK_WEEKS} Wochen eine neue Saison. Die Top 10 laufen im Laden auf dem Wand-Bildschirm.`]];
  return `<details class="wk-3s"${open ? ' open' : ''}><summary><span class="wk-3q" aria-hidden="true">?</span><span><b>Was ist die Wand?</b><small>Die Bestenliste deines Candyshops – in 3 Schritten erklärt</small></span>${ICON.chevD}</summary>
    <ol>${S3.map((x, i) => `<li style="--i:${i}"><span class="wk-3i" aria-hidden="true">${x[0]}<em>${i + 1}</em></span><span><b>${x[1]}</b><small>${x[2]}</small></span></li>`).join('')}</ol>
    <div class="wk-how-b"><button type="button" class="btn btn-sm btn-k" data-howgo="wand">${ICON.help}Alles erklärt</button><button type="button" class="btn btn-sm btn-g" data-wkscene>${ICON.play}Saisonende ansehen (Demo)</button></div>
    <p class="kk-note">Vapes und Pfand zählen nie. Niemand muss etwas essen – Antreten zählt schon. Nur Spitznamen, Austreten jederzeit.</p></details>`;
}
/* Alte Wand-Seite (nicht mehr aufgerufen – Seite 2 ist jetzt „Vorteile“, siehe 04j-shop.js) */
function wkRenderBoard() {
  const B = $('#wandBody'); if (!B || !S.wk) return;
  const tab = S.wk.tab || 'saison', L = wkLiga(), sn = wkSeason(), end = wkSeasonEnd(sn), st = wkStats(), C = 2 * Math.PI * 52;
  /* Saisonwechsel seit dem letzten Besuch → Szene einmal zeigen */
  if (S.wk.sn == null) { S.wk.sn = sn; save(); } else if (S.wk.sn < sn) { const old = S.wk.sn; S.wk.sn = sn; save(); setTimeout(() => { if (Pager.cur() === 2 && !anyOpen()) wkSeasonScene(old); }, 600); }
  const all = wkMoves(wkBoard('saison')), me0 = all.find((r) => r.me), ab = me0 && all[me0.rank - 2], left = wkDays(end);
  /* Aufstieg seit dem letzten Besuch: kurzer Jubel (nicht bei „Weniger Bewegung“: nur Ansage) */
  const up = me0 && S.wk.lr && S.wk.lr.sn === sn && me0.rank < S.wk.lr.r ? S.wk.lr.r - me0.rank : 0;
  if (me0 && (!S.wk.lr || S.wk.lr.sn !== sn || S.wk.lr.r !== me0.rank)) { S.wk.lr = { sn, r: me0.rank }; save(); }
  const gap = me0 ? (ab ? `<p class="wk-ar-gap">${wkAv(ab, 'av-xs')}<span>Noch <b>${ab.p - me0.p + 1} Punkte</b> bis <b>#${ab.rank} ${esc(ab.n)}</b>${(() => { const g = ab.p - me0.p + 1, w = Math.ceil(g / (WK_STUFE[1][1] + WK_RUHM.try)), d = Math.ceil(g / buyPts(S.settings.fxTiers[1])); return `<small class="wk-eta">≈ ${w} Challenge-${w === 1 ? 'Sieg' : 'Siege'} oder ${d} ${d === 1 ? 'Einkauf' : 'Einkäufe'} ab ${eurK(S.settings.fxTiers[1])}</small>`; })()}<span class="wk-duel" aria-hidden="true"><i style="width:${clamp(me0.p / Math.max(1, ab.p) * 100, 4, 100).toFixed(0)}%"></i></span></span></p>` : `<p class="wk-ar-gap lead">${ICON.crown}<span><b>Du führst die Wand an!</b> Halte Platz 1 bis zum Saisonende.</span></p>`)
    : wkJoinForm(false, L);
  const nm = me0 ? (S.wk.ren ? wkJoinForm(true, L) : `<button type="button" class="wk-nm" data-wkname><small>Dein Krieger-Name</small><b>${esc(kkMeName())}</b>${ICON.edit}<span class="sr">ändern</span></button>`) : '';
  const head = `<section class="wk-arena${up ? ' up' : ''}" style="--lc:${L.l[3]}" aria-label="Dein Platz an der Wand">
      <div class="wk-ar-me"><span class="wk-avr"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,248,236,.14)" stroke-width="7"/><circle class="wk-ring" cx="60" cy="60" r="52" fill="none" stroke="${L.l[3]}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(C * L.f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 60 60)"/></svg>${avHTML('av-lg')}${wkEmblem(L.i, 'wk-ar-emb')}</span>
        <span class="wk-ar-rk"><small>${me0 ? 'Dein Platz · Saison ' + (sn + 1) : 'Saison ' + (sn + 1)}</small><b class="d">#${me0 ? me0.rank : '?'}</b>${wkLgPill(L.l)}${me0 && me0.mv ? wkMv(me0.mv) : ''}</span></div>
      ${nm}${gap}${me0 && ab ? wkSimHTML() : ''}
      <div class="wk-stats"><div>${IC_RUHM}<b id="wkR" data-v="0">0</b><small>Punkte gesamt</small></div><div><b>${wkWeekRuhm()}</b><small>diese Woche</small></div><div><b>${WK_CH.filter((c) => (S.wk.ch[c.id] || {}).st === 'won').length}</b><small>Siege</small></div></div>
      <ol class="wk-lp" aria-label="Liga-Pfad">${WK_LIGEN.map((l, i) => `<li class="${i < L.i ? 'ok' : i === L.i ? 'cur' : ''}"${i === L.i ? ' aria-current="step"' : ''}><button type="button" data-wklg="${i}" aria-label="Liga ${l[1]}: ${l[2] ? 'ab ' + l[2] + ' Punkte' : 'Start'} – so schaltest du sie frei"><span class="wk-q2" aria-hidden="true">?</span>${wkEmblem(i)}<small>${l[1]}</small></button></li>`).join('')}</ol>
      <div class="wk-sn${left <= 2 ? ' hot' : ''}"><span>${left <= 2 ? 'Letzte Chance auf Aufstieg · ' : ''}Saison ${sn + 1} endet in ${left} ${left === 1 ? 'Tag' : 'Tagen'}</span><span class="wk-snb" aria-hidden="true"><i style="width:${(clamp(1 - (end - Date.now()) / (WK_WEEKS * 7 * 864e5), 0, 1) * 100).toFixed(0)}%"></i></span>
        <small>${L.nx ? `Liga ${esc(L.nx[1])} ab ${num(L.nx[2])} Punkte · noch ${L.nx[2] - L.r}` : 'Höchste Liga – Legende!'}</small></div>
    </section>`;
  const tabs = [['saison', 'Saison', ICON.flame], ['woche', 'Woche', ICON.cal], ['rekorde', 'Rekorde', ICON.trophy], ['neu', 'Neu', ICON.sparkle], ['crew', 'Crew', ICON.users]];
  const seg = `<div class="kk-seg wk-seg" role="tablist" aria-label="Bestenliste">${tabs.map(([k, l, ic]) => `<button type="button" role="tab" aria-selected="${tab === k}" data-wktab="${k}">${ic}<span>${l}</span></button>`).join('')}</div>`;
  let body = '';
  if (tab === 'rekorde') {
    body = `<div class="wk-tw">${WK_CH.filter((c) => c.rec).map((c, i) => { const r = wkRecord(c); return `<button type="button" class="wk-tr${r.me ? ' me' : ''}" data-chopen="${c.id}" style="--i:${i};--c:${c.c}"><span class="wk-tr-ic" aria-hidden="true">${ICON.trophy}<i>${VI(c.id)}</i></span><b class="d">${r.v}</b><small>${esc(c.rec)}</small><span class="wk-tr-n">${esc(c.n)}</span><span class="wk-tr-who">${r.me ? avHTML('av-xs') : wkAv({ av: WK_WARRIORS.indexOf(r.who) % AVP.length }, 'av-xs')}${esc(r.who)}${r.me ? ' (du)' : ''}</span></button>`; }).join('')}</div><p class="kk-note">Rekord gebrochen = +${WK_RUHM.rec} Punkte. Wer den Rekord zum Saisonende hält, bekommt das Rekordhalter-Abzeichen.</p>`;
  } else if (tab === 'crew') {
    const inv = S.wk.inv;
    body = `<section class="card wk-crew"><h2>Meine Crew <small>${st.inv} gültige Einladungen · ${st.reg} angemeldet</small></h2>${inv.length ? `<ul>${inv.map((x) => `<li>${ICON.check}<b>${esc(x.n)}</b><small>${new Date(x.t).toLocaleDateString('de-DE')} · +${WK_RUHM.inv} Punkte</small></li>`).join('')}</ul>` : '<p class="kk-note">Noch niemand. Eine Einladung zählt, sobald die Person zum ersten Mal ab ${eur(S.settings.vMin)} eingekauft und mit deinem Code bezahlt hat.</p>'}
      <button type="button" class="btn btn-sm btn-y" data-wkinvite>${ICON.share}Einladung teilen</button><p class="kk-note">Höchstens 5 Einladungen pro Monat bringen Punkte.${wkFrOn() ? ' Einladungen schalten Challenges frei.' : ''} Einkäufe bestätigt der Laden an der Theke.</p></section>`;
  } else {
    const rows = tab === 'saison' ? all : wkBoard(tab), top3 = rows.slice(0, 3);
    const pod = `<div class="kk-pod wk-pod">${[top3[1], top3[0], top3[2]].map((r, i) => r ? `<div class="kk-p p${[2, 1, 3][i]}${r.me ? ' me' : ''}">${[2, 1, 3][i] === 1 ? `<span class="kk-crown">${ICON.crown}</span>` : ''}${wkAv(r, 'av-md')}<b>${esc(r.n)}${r.me ? ' (du)' : ''}</b>${wkEmblem(wkLi(r.lg), 'wk-pe')}<span class="kk-step"><span>${[2, 1, 3][i]}</span><small>${num(r.p)}</small></span><button type="button" class="wk-rowb" data-wkp="${esc(r.id)}" data-wkv="${tab}"><span class="sr">Profil von ${esc(r.n)} öffnen, Platz ${[2, 1, 3][i]}</span></button></div>` : '').join('')}</div>`;
    const strip = tab === 'neu' && rows.length ? `<div class="wk-new" data-noswipe>${rows.map((r, i) => `<span class="wk-nw" style="--i:${Math.min(i, 9)}">${wkAv(r, 'av-md')}<b>${esc(r.n)}</b></span>`).join('')}</div>` : '';
    /* §52: Liga als lesbarer Text unter dem Namen (das Wappen allein las sich wie ein rotes X), Balken = Punkte im Verhältnis zu Platz 1 */
    const top = Math.max(1, rows.length ? rows[0].p : 1);
    const li = (r, i) => `<li class="${r.me ? 'me' : ''}" style="--i:${Math.min(i, 12)};--w:${clamp(r.p / top * 100, 3, 100).toFixed(0)}%"${r.me ? ' aria-current="true"' : ''}><span class="kk-rk">${r.rank}</span>${wkAv(r)}<span class="wk-who"><b>${esc(r.n)}${r.me ? ' <em>du</em>' : ''}</b><small class="wk-lgt" style="--lc:${r.lg[3]}">${wkEmblem(wkLi(r.lg))}${r.lg[1]}${r.me && ab && tab === 'saison' ? ` · <span class="wk-gp">+${ab.p - r.p + 1} bis #${ab.rank}</span>` : ''}</small></span>${tab === 'saison' ? wkMv(r.mv) : '<span class="wk-mv"></span>'}<span class="kk-lp">${num(r.p)}</span><button type="button" class="wk-rowb" data-wkp="${esc(r.id)}" data-wkv="${tab}"><span class="sr">Profil von ${esc(r.n)} öffnen</span></button></li>`;
    /* Noch nicht an der Wand: gestrichelte Zeile zeigt, wo man mit den eigenen Punkten stünde */
    const myP = wkRuhm(), gRank = rows.filter((r) => r.p > myP).length + 1;
    const ghost = !me0 && tab === 'saison' && gRank > 3 ? `<li class="wk-ghost" style="--i:0;--w:${clamp(myP / top * 100, 3, 100).toFixed(0)}%"><span class="kk-rk">${gRank}</span>${avHTML('av-sm')}<span class="wk-who"><b>Hier wärst du</b><small>Krieger-Namen wählen und einsteigen</small></span><button type="button" class="btn btn-sm btn-y" data-wkghost>Rein</button><span class="kk-lp">${num(myP)}</span></li>` : '';
    const rest = rows.slice(3), z1 = rest.filter((r) => r.rank <= 10), z2 = rest.filter((r) => r.rank > 10);
    const withG = (arr, off) => arr.map((r, i) => (ghost && r.rank === gRank ? ghost : '') + li(r, i + off)).join('');
    const tail = ghost && gRank > (rows.length ? rows[rows.length - 1].rank : 0) ? ghost : '';
    const list = `${z1.length ? `<p class="wk-zone">Top 10</p><ol class="kk-list wk-list" start="4">${withG(z1, 0)}${z2.length ? '' : tail}</ol>` : ''}${z2.length ? `<p class="wk-zone z2">Verfolger · ab Platz 11</p><ol class="kk-list wk-list" start="11">${withG(z2, z1.length)}${tail}</ol>` : ''}`;
    const out = me0 ? `<p class="kk-note wk-out">Du bist mit Spitznamen „${esc(kkMeName())}“ dabei. <button type="button" class="link" data-kkout>Austreten</button></p>` : '';
    body = `<div class="kk-top">${rows.length ? strip + pod + list : '<p class="kk-note">Noch niemand in dieser Ansicht.</p>'}<p class="kk-note wk-demo">Tipp auf einen Krieger für sein Profil · Demodaten · nur Spitznamen${tab === 'saison' ? ' · ▲▼ = Plätze seit gestern' : ''}</p>${out}</div>`;
  }
  const T = wkTurnier();
  const tc = T.findIndex((x) => !x.ok), cur = T[tc < 0 ? T.length - 1 : tc];
  const tour = `<button type="button" class="me-tour1 wk-tour1" data-go="challenges"><span class="me-td" aria-hidden="true">${T.map((x, i) => `<i class="${x.ok ? 'ok' : i === tc ? 'cur' : ''}"></i>`).join('')}</span><span><b>${ICON.sword}Turnierweg · ${esc(cur.n)}</b><small>${cur.secret ? 'Die Krieger-Kiste · Inhalt geheim' : cur.h + ' von ' + cur.z + ' · ' + esc(cur.s)}</small></span>${ICON.chevR}</button>`;
  B.innerHTML = wkPlayHTML() + wkStepsHTML(!me0) + head + seg + `<div class="kk-panel wk-panel" role="tabpanel" data-t="${tab}">${wkInfo(tab, sn, left)}${body}</div>` + tour + wkAchHTML();
  wkBadgeCheck();
  const ni = $('#kkNick', B); if (ni) ni.oninput = () => { const p = $('#wkJpN', B); if (p) p.textContent = ni.value.trim() || 'Dein Krieger-Name'; };
  countUp($('#wkR'), wkRuhm());
  wkSimP = 0;
  const rk = $('.wk-ar-rk b.d', B); if (me0 && rk && !wkRolled && !RM()) { wkRolled = true; wkRoll(rk, all.length, me0.rank); } else if (me0) wkRolled = true;
  if (up) { const h = $('.wk-arena', B); announce('Aufgestiegen auf Platz ' + me0.rank + '!'); if (!RM()) { sparks($('.wk-ar-rk', h), 10); buzz(20); } toast(me0.rank === 1 ? 'Platz 1 – du führst die Bestenliste an!' : 'Du bist jetzt auf Platz ' + me0.rank + ' · ' + up + (up === 1 ? ' Platz' : ' Plätze') + ' nach oben', 'trophy', null, { big: '#' + me0.rank, kick: me0.rank === 1 ? 'Neue Nummer 1' : 'Aufgestiegen', gold: me0.rank <= 3 }); }
}
/* Challenges-Seite */
const wkReqHTML = (u) => `<div class="wk-un">${u.ps.map((p, i) => `${i ? '<span class="wk-or">oder</span>' : ''}<div class="wk-path${p.every((x) => x.ok) ? ' ok' : ''}">${p.map((x) => `<span class="wk-req${x.ok ? ' ok' : ''}"><i>${x.ok ? ICON.check : ICON.lock}</i><span><b>${esc(x.t[0])}</b>${x.k === 'liga' ? '' : `<span class="kk-mb"><i style="width:${(x.have / x.n * 100).toFixed(0)}%"></i></span>`}</span><em>${x.k === 'spend' ? eur(x.have) : x.k === 'liga' ? WK_LIGEN[x.have][1] : x.have}/${x.k === 'spend' ? eur(x.n) : x.k === 'liga' ? WK_LIGEN[x.n][1] : x.n}</em></span>`).join('<span class="wk-and">und</span>')}</div>`).join('')}</div>`;
/* 2 Wege zum Antreten (einer reicht): Stempel · Freunde (gültige Einladungen ODER angemeldete, als ein Weg gezeigt) */
const wkPct = (u) => { const p = u.ps[u.best]; return Math.round(p.reduce((a, x) => a + x.have / x.n, 0) / p.length * 100); };
const WK_STMAX = Math.max(...WK_CH.map((c) => c.st));
const wkPips = (n) => `<span class="wk-pips" role="img" aria-label="Schwierigkeit ${n} von ${WK_STMAX}">${Array.from({ length: WK_STMAX }, (_, k) => k + 1).map((k) => `<i${k <= n ? ' class="on"' : ''}></i>`).join('')}</span>`;
const WK_CHF = [['alle', 'Alle'], ['frei', 'Bereit'], ['gesperrt', 'Gesperrt'], ['won', 'Besiegt']];
const wkGrp = (s) => (s === 'frei' || s === 'lost' || s === 'req' ? 'frei' : s);
const wkEu = (c) => (c % 100 ? eur(c) : c / 100 + '\u00a0€');
const WK_WAYS = { stamps: ['Stempel', () => IC_STAMP], spend: ['Einkauf', () => ICON.euro], fr: ['Freunde', () => ICON.users] };
const wkWay = (u) => u.ps.reduce((L, p) => { const x = p[0], k = x.k === 'inv' || x.k === 'reg' ? 'fr' : x.k, w = L.find((y) => y.k === k); if (w) w.xs.push(x); else L.push({ k, xs: [x] }); return L; }, []);
function wk3w(u) {
  const L = wkWay(u);
  return `<div class="wk-3w"><p class="wk-3h"><b>${L.length === 1 ? 'So schaltest du frei' : L.length + ' Wege zum Antreten'}</b>${L.length > 1 ? '<small>einer reicht</small>' : ''}</p><ol${L.length === 2 ? ' class="z"' : ''}>${L.map(({ k, xs }, i) => { const ok = xs.some((x) => x.ok), x = xs.reduce((a, b) => (b.have / b.n > a.have / a.n ? b : a)), w = WK_WAYS[k] || [x.t[0], () => ICON.lock], pc = Math.round(x.have / x.n * 100);
    const v = k === 'spend' ? (ok ? 'ab ' + wkEu(x.n) : wkEu(x.have) + ' von ' + wkEu(x.n)) : k === 'fr' ? xs.map((y) => y.have + '/' + y.n + (y.k === 'inv' ? ' gültig' : ' angemeldet')).join('<br>') : x.have + ' von ' + x.n;
    return `<li class="${ok ? 'ok' : ''}" style="--p:${Math.max(ok ? 100 : 3, pc)}%"><span class="wk-3n" aria-hidden="true">${i + 1}</span><i aria-hidden="true">${ok ? ICON.check : w[1]()}</i><b>${w[0]}</b><em>${v}</em><span class="sr">${ok ? ' – geschafft' : ''}</span></li>`; }).join('')}</ol></div>`;
}
const wkViaTxt = (u) => wkWay(u).filter((w) => w.xs.some((x) => x.ok)).map((w) => (WK_WAYS[w.k] || [w.xs[0].t[0]])[0]).join(' und ');
const wkFast = (u) => { const x = u.ps[u.best][0]; return x.ok ? '' : 'noch ' + WK_REQ[x.k](x.n - x.have)[0].replace(' Einkaufswert', ' Einkauf'); };
function wkCard(c, st, i) {
  const s = wkState(c, st), u = wkUnlock(c, st), S6 = WK_STUFE[c.st], rec = c.rec ? wkRecord(c) : null;
  const P = wkPrice(c, st), lab = { frei: 'Frei · antreten', gesperrt: c.dir ? 'Sofort antreten · ' + eur(P.now) : 'Details ansehen', req: 'Angefragt', won: 'Gewonnen', lost: 'Revanche anfragen' }[s];
  return `<article class="wk-ch s-${s}" style="--c:${c.c};--i:${Math.min(i, 9)}">
    <button type="button" class="wk-chq" data-chhelp="${c.id}" aria-label="Was muss ich tun? ${esc(c.n)} erklärt">?</button>${s === 'won' ? '<span class="wk-won" aria-hidden="true">Besiegt</span>' : ''}
    <div class="wk-cht"><span class="wk-e" aria-hidden="true">${VI(c.id)}</span><span><span class="wk-st">Stufe ${c.st} · ${S6[0]}${c.age ? ' · ab ' + c.age : ''}</span><h3>${esc(c.n)}</h3><span class="wk-k">${esc(c.k)}</span>${wkPips(c.st)}</span></div>
    <p class="wk-d">${esc(c.d)}</p>
    <div class="wk-prize t${Math.min(4, Math.ceil(c.w / 400))}">${ICON.gift}<span class="wk-pz"><small>Dein Gewinn</small><b>${esc(c.wt)}</b><small>oder 1 Stempel${c.x ? ' · + ' + esc(c.x) : ''} · +${S6[1]} Punkte</small></span><em class="wk-pv">${wkEuS(c.w)}</em></div>
    <div class="wk-facts">${wkFeeP(c, P)}${rec ? `<p class="wk-rc">${ICON.trophy}<span>Rekord <b>${rec.v} ${esc(c.rec)}</b><small>${esc(rec.who)}${rec.me ? ' (du)' : ''}</small></span></p>` : ''}</div>${s === 'gesperrt' ? wk3w(u) : ''}
    <button type="button" class="btn btn-sm ${s === 'frei' || s === 'lost' ? 'btn-y' : s === 'won' ? 'btn-k' : 'btn-g'}" data-chopen="${c.id}">${s === 'gesperrt' && !c.dir ? ICON.lock : s === 'won' ? ICON.trophy : ICON.flame}${lab}</button></article>`;
}
/* Preis-Zeile: Club-Preis grün, Direkt-Preis mit Spar-Hinweis; immer „mit Video gratis“ */
function wkFeeP(c, P) {
  if (!P.now && !c.dir) return `<p class="wk-ein club">${ICON.euro}<span>Teilnahme <b>gratis</b><small>Probemonat · ${P.kind === 'club' ? 'du bist freigeschaltet' : wkNeedTxt(c.id)}</small></span></p>`;
  const club = P.kind === 'club' || !c.dir;
  return `<p class="wk-ein${club ? ' club' : ''}">${ICON.euro}<span>${club ? 'Grundgebühr' : 'Direkt-Preis'} <b>${eur(P.now)}</b><small>${P.kind === 'club' ? 'Club-Preis' : c.dir ? 'freigeschaltet nur ' + eur(c.ein) : 'nur mit Freischaltung'} · mit Video gratis</small></span></p>`;
}
/* Spotlight: die beste nächste Mutprobe (frei → Revanche → angefragt → am weitesten freigeschaltet) */
function wkSpot(L) {
  const x = L.find((y) => y.s === 'frei') || L.find((y) => y.s === 'lost') || L.find((y) => y.s === 'req') || L.filter((y) => y.s === 'gesperrt').sort((a, b) => b.pc - a.pc || a.c.st - b.c.st)[0];
  if (!x) return `<section class="wk-spot all" aria-label="Deine nächste Mutprobe"><span class="wk-spr">${ICON.crown}</span><div><small>Alle ${WK_CH.length} besiegt</small><b class="d">Du bist eine Legende.</b><span>Die 20 geheimen Challenges kommen bald.</span></div></section>`;
  const { c, s, pc } = x, R = 2 * Math.PI * 30, v = s === 'gesperrt' ? pc : 100;
  const eb = { frei: 'Deine nächste Mutprobe · bereit', lost: 'Deine nächste Mutprobe · Revanche', req: 'Angefragt · der Laden meldet sich', gesperrt: 'Deine nächste Mutprobe · ' + pc + ' % freigeschaltet' }[s];
  return `<section class="wk-spot s-${s}" style="--c:${c.c}" aria-label="Deine nächste Mutprobe"><span class="wk-spr"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="30" fill="none" stroke="rgba(255,248,236,.16)" stroke-width="6"/><circle class="wk-ring" cx="36" cy="36" r="30" fill="none" stroke="${c.c}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(R * v / 100).toFixed(1)} ${R.toFixed(1)}" transform="rotate(-90 36 36)"/></svg><span class="wk-e" aria-hidden="true">${VI(c.id)}</span></span>
    <div><small>${eb.replace(' · ', ' <em class="wk-sb">') + (eb.includes(' · ') ? '</em>' : '')}</small><b class="d">${esc(c.n)}</b><span class="wk-k">${esc(c.k)}</span><span>${ICON.gift}Sieg: ${esc(c.prize)}</span><span class="wk-spein">${ICON.euro}${s === 'gesperrt' && c.dir ? 'Sofort für ' + eur(c.ein + c.dir) + ' · freigeschaltet nur ' + eur(c.ein) : 'Grundgebühr ' + eur(c.ein)} · mit Video gratis</span>${s === 'gesperrt' ? `<span class="wk-fast">${ICON.flash}Am schnellsten: ${esc(wkFast(x.u))}</span>` : ''}</div>
    <button type="button" class="btn btn-sm ${s === 'frei' || s === 'lost' ? 'btn-y' : 'btn-g'}" data-chopen="${c.id}">${s === 'gesperrt' ? ICON.lock + 'So schaltest du sie frei' : s === 'req' ? ICON.info + 'Details' : ICON.flame + 'Antreten'}</button></section>`;
}
function renderChallenges() {
  const B = $('#chBody'); if (!B || !S.wk) return;
  const st = wkStats(), seen = st.stamps >= 1, f = S.wk.chf || 'alle', sf = S.wk.chs || 0;
  const L = WK_CH.map((c, i) => { const s = wkState(c, st), u = wkUnlock(c, st); return { c, i, s, u, g: wkGrp(s), pc: s === 'gesperrt' ? wkPct(u) : 100 }; });
  const cnt = (k) => (k === 'alle' ? L : L.filter((x) => x.g === k)).filter((x) => !sf || x.c.st === sf).length, won = L.filter((x) => x.s === 'won').length;
  const lad = `<div class="wk-lad" role="group" aria-label="Nach Stufe filtern">${Array.from({ length: Math.max(...WK_CH.map((c) => c.st)) }, (_, k) => k + 1).map((n) => { const cs = L.filter((x) => x.c.st === n), w = cs.filter((x) => x.s === 'won').length, o = cs.filter((x) => x.g === 'frei').length; return `<button type="button" data-chst="${n}" aria-pressed="${sf === n}" class="${cs.length && w === cs.length ? 'done' : o ? 'open' : ''}" style="--n:${n}">${w === cs.length && cs.length ? `<span class="sr">Stufe ${n}</span><i aria-hidden="true">${ICON.check}</i>` : `<span class="sr">Stufe </span><i>${n}</i>`}<span class="sr"> ${WK_STUFE[n][0]}: </span><em>${w}/${cs.length}</em><span class="sr"> besiegt</span></button>`; }).join('')}</div>`;
  const fil = `<div class="wk-fil" role="group" aria-label="Challenges filtern">${WK_CHF.map(([k, l]) => `<button type="button" data-chf="${k}" aria-pressed="${f === k}">${l}<b>${cnt(k)}</b></button>`).join('')}</div>`;
  const vis = L.filter((x) => (f === 'alle' || x.g === f) && (!sf || x.c.st === sf));
  const live = vis.length ? vis.map((x, j) => wkCard(x.c, st, j)).join('') : `<p class="wk-empty">${ICON.search}<span>Keine Challenge in dieser Auswahl.</span><button type="button" class="btn btn-sm btn-y" data-chf="alle">Alle zeigen</button></p>`;
  const soon = seen
    ? WK_SOON.map(([n, e], i) => `<div class="wk-soon" style="--i:${i % 10}"><span class="wk-e" aria-hidden="true">${e}</span><b>${esc(n)}</b><span class="wk-dm">Demnächst</span><button type="button" class="wk-bell" data-chbell="${i}" aria-pressed="${!!S.wk.bell[i]}" aria-label="${esc(n)}: Benachrichtige mich">${ICON.bell}</button></div>`).join('')
    : Array.from({ length: WK_SOON.length }, (_, i) => `<div class="wk-soon q" style="--i:${i % 10}" aria-hidden="true"><span class="wk-e">?</span></div>`).join('');
  const P = dtHTML({ parts: true }), O = S.ui.chOpen || {}, op = (k) => (O[k] ? ' open' : '');
  const wt = chWait(), favs = wt ? wlFavs() : [];
  const chOf = (id) => L.find((y) => y.c.id === id), maxW = P ? P.maxV : Math.max(...WK_DT.map((F) => F.wv[2]));
  const nFree = WK_CH.filter((c) => wkUnlock(c, dtStats()).ok).length;
  const tiles = WK_DT.slice().sort((a, b) => chOf(a.id).c.st - chOf(b.id).c.st).map((F, i) => chCard(F, chOf(F.id), i, favs)).join('');
  const hero = wt ? wlHeroHTML(maxW) : `<section class="wk-dt chx-hero" aria-labelledby="wkDtH"><h3 id="wkDtH" class="sr">Mitmachen</h3>
      <ul class="chx-facts"><li><span aria-hidden="true">${VI('cal')}</span><b>Freitag</b><small>17–19 Uhr</small></li><li><span aria-hidden="true">${VI('rab')}</span><b>Gratis</b><small>Probemonat</small></li><li><span aria-hidden="true">${VI('cup')}</span><b>bis ${dtE(maxW)}</b><small>Gutschein</small></li></ul>
      ${P ? P.gate + P.strike + P.mine + P.go : ''}</section>`;
  const wayBox = chNextHTML();
  const steps = wt ? `<ol class="chx-steps" aria-label="So geht’s"><li><i>1</i><b>Eintragen</b><small>Warteliste</small></li><li><i>2</i><b>Start</b><small>wir melden uns</small></li><li><i>3</i><b>Gewinnen</b><small>Freitags im Laden</small></li></ol>`
    : `<ol class="chx-steps" aria-label="So geht’s"><li><i>1</i><b>Wählen</b><small>3 Favoriten</small></li><li><i>2</i><b>Kommen</b><small>Freitag im Laden</small></li><li><i>3</i><b>Gewinnen</b><small>Gutschein</small></li></ol>`;
  const more = (k, ic, t, sub, body) => `<details class="chx-more" data-chx="${k}"${op(k)}><summary><span class="chx-mi" aria-hidden="true">${ic}</span><span><b>${t}</b><small>${sub}</small></span>${ICON.chevD}</summary><div class="chx-mb">${body}</div></details>`;
  B.innerHTML = hero + `<section class="chx-sec" aria-labelledby="chxH"><div class="chx-h"><h3 id="chxH">Die ${WK_DT.length} Challenges</h3><small class="chx-n">${nFree} von ${WK_DT.length} frei</small></div><p class="chx-sub">Je härter, desto mehr gibt’s. Ein Weg reicht zum Freischalten.</p><ul class="chx-grid">${tiles}</ul></section>` + wayBox + steps
    + (wt ? '' : more('fri', VI('cal'), 'Freitage & Plätze', 'Wann ist was frei?', P ? P.treue + P.frs + `<ol class="wk-dtl">${P.list}</ol>` + P.err + P.note : '')
    + more('prog', '🏅', 'Dein Fortschritt', won + ' von ' + WK_CH.length + ' besiegt', wkSpot(L) + `<section class="wk-chnav" aria-labelledby="wkChH"><div class="wk-chh"><h3 id="wkChH">Alle Challenges nach Stufe</h3><small>${won} von ${WK_CH.length} besiegt</small>${wkQ('ch', 'Wie funktionieren Challenges?')}</div><div class="wk-chpb" role="progressbar" aria-label="Challenges besiegt" aria-valuemin="0" aria-valuemax="${WK_CH.length}" aria-valuenow="${won}"><i style="width:${Math.max(2, won / WK_CH.length * 100).toFixed(0)}%"></i></div>${lad}</section>`
      + `<div class="wk-fbar">${fil}${sf ? `<button type="button" class="wk-fx" data-chst="${sf}" aria-label="Stufenfilter ${sf} entfernen">Stufe ${sf} ${ICON.x}</button>` : ''}</div><div class="wk-chs" aria-live="polite">${live}</div>`))
    + more('fair', VI('fair'), 'Fair Play', 'Freiwillig · Abbruch jederzeit', wkDeal() + `<section class="wk-chhead"><p>${ICON.shield}<span>Kein Extrem-Chili, kein Wetttrinken, Allergie-Check vor jeder Ess-Challenge.</span></p><button type="button" class="btn btn-sm btn-k" data-howgo="fair">${ICON.help}Fair Play erklärt</button></section>`)
    + more('soon', VI('myst'), WK_SOON.length + ' geheime Challenges', seen ? 'Demnächst · Glocke antippen' : 'Ab 1 Stempel sichtbar', `<section class="wk-soonbox"><h3 class="sr">Geheime Challenges</h3>${seen ? '' : `<p class="kk-note">${ICON.lock} Erst ab 1 Stempel sichtbar.</p>`}<div class="wk-soons">${soon}</div></section>`)
    + `<p class="demo-tag">${ICON.info}${wt ? (DEMO_MODE ? 'Demo · Beispielzahl. ' : '') + 'Start, Termine und Preise legt der Laden fest.' : 'Demo · Termine und Preise legt der Laden fest.'}</p>`;
  chNewFree();
  if (!renderChallenges.w) { renderChallenges.w = 1; document.addEventListener('toggle', (e) => { const d = e.target; if (!d.matches || !d.matches('#chBody .chx-more')) return; S.ui.chOpen = Object.assign({}, S.ui.chOpen, { [d.dataset.chx]: d.open }); save(); }, true); }
}
/* §107 Challenge-Karte: Stufe, Gewinn und daneben, was sie kostet: Stempel ODER gültige Einladungen (mit „?“) */
function chCard(F, x, i, favs) {
  const c = x.c, st = dtStats(), u = wkUnlock(c, st), won = x.s === 'won', [s, v, r] = wkUnl(c.id), regOk = r > 0 && st.reg >= r && !(s && st.stamps >= s) && !(v && st.inv >= v);
  const way = (k, ic, need, have, t, q) => { const ok = have >= need; return `<div class="chx-w${ok ? ' ok' : ''}" style="--p:${Math.min(1, have / need).toFixed(3)}"><i aria-hidden="true">${ok ? ICON.check : ic}</i><span><b>${t}</b><small>${ok ? 'geschafft' : 'du hast ' + have}</small></span>${q || ''}</div>`; };
  const L = []; if (s) L.push(way('st', IC_STAMP, s, st.stamps, wkStT(s)));
  if (v) L.push(way('inv', ICON.users, v, st.inv, wkInT(v), `<button type="button" class="chx-q" data-invinfo="${c.id}" aria-label="Wann zählt eine Einladung?">?</button>`));
  else if (r) L.push(way('reg', ICON.users, r, st.reg, r + ' angemeldet', `<button type="button" class="chx-q" data-invinfo="${c.id}" aria-label="Wann zählt ein Freund?">?</button>`));
  return `<li class="chx-c${won ? ' won' : u.ok ? ' free' : ' lock'}" data-chc="${c.id}" style="--c:${F.c};--i:${i}">
    <button type="button" class="chx-t" data-dti="${F.id}"><span class="chx-e" aria-hidden="true">${VI(F.id)}</span><span class="chx-tx"><small>Stufe ${c.st} · ${WK_STUFE[c.st][0]}${F.age ? ' · ab ' + F.age + ' Jahren' : ''}</small><b>${esc(F.n)}</b><span class="chx-st">${won ? `<em class="won">${ICON.check}Besiegt</em>` : u.ok ? `<em class="ok">${ICON.unlock}Frei für dich</em>` : `<em>${ICON.lock}${wkFast(u)}</em>`}${favs.includes(F.id) ? '<em class="fav">♥ Favorit</em>' : ''}</span></span><strong><small>bis</small>${dtE(F.wv[2])}</strong><span class="sr">. Regeln ansehen</span></button>
    <div class="chx-ws">${L.join('<span class="chx-or">oder</span>')}</div>${regOk ? `<p class="chx-rg">${ICON.check}Frei über ${st.reg} angemeldete Freunde</p>` : ''}</li>`;
}
/* Unter den Karten: das nächste Ziel – oder „alle frei“ */
function chNextHTML() {
  const st = dtStats(), n = WK_CH.find((c) => !wkUnlock(c, st).ok), fr = wkFrOn();
  if (!n) return `<section class="chx-way ok" aria-label="Freischaltung"><p class="chx-wo"><i aria-hidden="true">${ICON.check}</i><span><b>Alle ${WK_CH.length} Challenges sind frei</b><small>Du darfst überall mitmachen.</small></span></p></section>`;
  const [s, v, r] = wkUnl(n.id), ds = s - st.stamps, dv = v - st.inv, dr = r - st.reg;
  const way = 'noch ' + [s ? wkStT(ds) : '', v ? wkInT(dv) : '', r && !v ? dr + ' angemeldete Freunde' : ''].filter(Boolean).join(' oder ');
  return `<section class="chx-way" aria-label="Dein nächstes Ziel"><p class="chx-wo nx"><i aria-hidden="true">${VI(n.id)}</i><span><small>Als Nächstes frei</small><b>${esc(n.n)}</b><small>${way}</small></span></p>${fr ? `<div class="chx-wb"><button type="button" class="btn btn-sm btn-k" data-rf-share>${ICON.users}Freund einladen</button><button type="button" class="btn btn-sm btn-g" data-invinfo="${n.id}">Wann zählt’s?</button></div>` : ''}</section>`;
}
/* „?“ an den Einladungen: wann eine Einladung zählt – und der Weg ohne Einkauf */
function invInfoHTML(id) {
  const st = dtStats(), c0 = WK_CH.find((c) => c.id === id), anyV = WK_CH.some((c) => wkUnl(c.id)[1]), anyR = WK_CH.some((c) => wkUnl(c.id)[2]);
  const step = (n, ic, t, d) => `<li style="--i:${n}"><i aria-hidden="true">${ic}</i><span><b>${t}</b><small>${d}</small></span></li>`;
  return `<div class="wk-sheet inv-s">${anyV ? `<p class="inv-l"><b>Erst wenn dein Freund mit deinem Code bezahlt hat.</b></p><ol class="inv-st">${step(1, ICON.share, 'Du lädst ein', 'Schick deinen Code oder zeig den QR-Code.')}${step(2, ICON.user, 'Dein Freund meldet sich an', 'Kostenlos, mit deinem Link.')}${step(3, ICON.bag, 'Dein Freund bezahlt mit deinem Code', 'Erster Einkauf ab ' + eur(S.settings.vMin) + ', Code an der Theke nennen.')}${step(4, ICON.check, 'Die Einladung zählt', 'Und ihr bekommt beide ' + eTag(PROMO_VAL) + '.')}</ol>` : ''}
    ${anyR ? `<p class="inv-r"><i aria-hidden="true">${ICON.users}</i><span><b>${anyV ? 'Oder ohne Einkauf:' : 'So zählt es:'}</b> Haben sich ${c0 && wkUnl(c0.id)[2] ? '<b>' + wkUnl(c0.id)[2] + ' Freunde</b>' : 'genug Freunde'} über deinen Link angemeldet, ist ${c0 ? '„' + esc(c0.n) + '“' : 'die Challenge'} auch frei.</span></p>` : ''}
    <table class="inv-t"><caption class="sr">Was du je Challenge brauchst</caption><thead><tr><th scope="col">Challenge</th><th scope="col">Stempel</th>${anyV ? '<th scope="col">Einladung</th>' : ''}${anyR ? '<th scope="col">angemeldet</th>' : ''}</tr></thead><tbody>${WK_CH.map((c) => { const q = wkUnl(c.id), cell = (n, h) => `<td${n && h >= n ? ' class="ok"' : ''}>${n || '–'}</td>`; return `<tr${c.id === id ? ' class="on"' : ''}><th scope="row"><i aria-hidden="true">${VI(c.id)}</i>${esc(c.n)}</th>${cell(q[0], st.stamps)}${anyV ? cell(q[1], st.inv) : ''}${anyR ? cell(q[2], st.reg) : ''}</tr>`; }).join('')}</tbody><tfoot><tr><th scope="row">Du hast</th><td>${st.stamps}</td>${anyV ? '<td>' + st.inv + '</td>' : ''}${anyR ? '<td>' + st.reg + '</td>' : ''}</tr></tfoot></table>
    <p class="kk-note">Ein Weg reicht. Es zählen nur neue Mitglieder, dein eigener Code zählt nicht.${REAL ? ' Anmeldungen zählt der Server, bezahlte Einladungen bestätigt die Theke.' : ' Demo: auf diesem Gerät.'}</p></div>`;
}
async function invInfo(id) {
  if (await confirmDlg({ title: 'Wann zählt eine Einladung?', html: invInfoHTML(id), actions: [{ k: 'y', label: 'Freund einladen', cls: 'btn-p' }, { k: 'n', label: 'Verstanden', cls: 'btn-g' }] }) === 'y') refShare();
}
/* Neu freigeschaltet? Einmal kurz feiern (S.wk.fr = schon bekannte freie Challenges) */
function chNewFree() {
  const st = wkStats(), now = WK_CH.filter((c) => wkUnlock(c, st).ok).map((c) => c.id), was = S.wk.fr;
  if (was && now.length === was.length && now.every((x) => was.includes(x))) return;
  if (was && Pager.cur() !== 3) return; /* die Feier wartet, bis die Seite offen ist */
  S.wk.fr = now; save(); const neu = was ? WK_CH.filter((c) => now.includes(c.id) && !was.includes(c.id)) : []; if (!neu.length) return;
  neu.forEach((c) => { const li = $('#chBody [data-chc="' + c.id + '"]'); if (li && !RM()) { li.classList.add('new'); setTimeout(() => sparks(li, 12), 260); } });
  buzz([10, 40, 20]); announce(neu.map((c) => c.n).join(' und ') + ' freigeschaltet.');
}
/* Fair-Deal-Banner: fester Preis, mit Video gratis · Gewinn-Topf des Monats */
function wkDeal() {
  const b = wkBud(), n = wkFree(), mon = KK_MON[+kkMonth().slice(5) - 1], f = b.total ? Math.min(1, b.left / b.total) : 0, v = wkVidLeft();
  const topf = `<div class="wk-topf${n ? '' : ' leer'}"><span><b>${n ? 'Noch ca. ' + n + ' Gutschein-Gewinne' : 'Gewinne gerade als Stempel'}</b><small>${n ? 'im Gewinn-Topf ' + mon + ' · danach gibt’s Stempel' : 'Ab dem 1. gibt’s wieder Gutscheine'}</small></span><i style="--f:${f.toFixed(3)}" aria-hidden="true"></i></div>`;
  if (WK_FREE) return `<section class="wk-deal" aria-labelledby="wkDlH"><div class="wk-dlh"><span class="wk-dli" aria-hidden="true">${ICON.shield}</span><span><small>Probemonat · Fair-Deal</small><h3 id="wkDlH">Mitmachen kostet nichts.</h3></span></div>
    <ul class="wk-dl"><li class="w">${ICON.euro}<span><b>Teilnahme gratis</b> – im Probemonat zahlst du für keine Challenge etwas.</span></li><li class="l">${ICON.unlock}<span><b>Freischalten:</b> ${wkWegTxt()}. Einer der Wege reicht.${wkFrOn() ? ' <button type="button" class="wk-inl" data-rf-share>Freunde einladen</button>' : ''}</span></li><li class="v">${ICON.camera}<span><b>Mit Video: +${WK_RUHM.film} Punkte.</b> Nur das Personal filmt, mit dem Laden-Handy – freiwillig.</span></li><li>${ICON.trophy}<span><b>Geschafft:</b> Gewinn bis ${wkEuS(WK_WMAX)} oder 1 Stempel. <b>Nicht geschafft:</b> +${WK_RUHM.try} Punkte.</span></li></ul>
    ${topf}</section>`;
  return `<section class="wk-deal" aria-labelledby="wkDlH"><div class="wk-dlh"><span class="wk-dli" aria-hidden="true">${ICON.shield}</span><span><small>Fair-Deal · fester Preis</small><h3 id="wkDlH">Einmal zahlen. Mit Video gratis.</h3></span></div>
    <ul class="wk-dl"><li class="w">${ICON.euro}<span><b>Grundgebühr ${wkEuS(WK_EMIN)}–${wkEuS(WK_EMAX)}</b> deckt das Material. Kein Nachzahlen – egal, wie’s ausgeht.</span></li><li class="v">${ICON.camera}<span><b>Mit Video: 0 €.</b> Das Personal filmt dich mit dem Laden-Handy, wir dürfen es posten. ${v ? '1× pro Woche – deins ist noch frei.' : 'Dein Gratis-Video diese Woche ist vergeben.'}</span></li><li class="l">${ICON.unlock}<span><b>Noch nicht freigeschaltet?</b> Du darfst trotzdem antreten: Direkt-Preis +${wkEuS(WK_DMIN).replace(' ', '\u00a0')} bis +${wkEuS(WK_DMAX).replace(' ', '\u00a0')}. Mit 1 Stempel wird’s günstiger.</span></li><li>${ICON.trophy}<span><b>Geschafft:</b> Gewinn bis ${wkEuS(WK_WMAX)} oder 1 Stempel. <b>Nicht geschafft:</b> +${WK_RUHM.try} Punkte.</span></li></ul>
    <div class="wk-topf${n ? '' : ' leer'}"><span><b>${n ? 'Noch ca. ' + n + ' Gutschein-Gewinne' : 'Gewinne gerade als Stempel'}</b><small>${n ? 'im Gewinn-Topf ' + mon + ' · danach gibt’s Stempel' : 'Ab dem 1. gibt’s wieder Gutscheine'}</small></span><i style="--f:${f.toFixed(3)}" aria-hidden="true"></i></div></section>`;
}
/* Challenge-Sheet (Details, „?“-Erklärung, Allergie-Check, Anfrage) – nutzt den Bestätigungsdialog */
async function wkOpen(id, help) {
  const c = WK_CH.find((x) => x.id === id); if (!c) return;
  const st = wkStats(), s = wkState(c, st), u = wkUnlock(c, st), rec = c.rec ? wkRecord(c) : null, P = wkPrice(c, st);
  const html = `<div class="wk-sheet" style="--c:${c.c}"><div class="wk-cht"><span class="wk-e" aria-hidden="true">${VI(c.id)}</span><span><span class="wk-st">Stufe ${c.st} · ${WK_STUFE[c.st][0]}${c.age ? ' · ab ' + c.age : ''}</span><b>${esc(c.prize)}</b></span></div>
    <p>${esc(c.d)}</p><h3 class="wk-h">Regeln</h3><ul>${c.r.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3 class="wk-h">So schaltest du sie frei${c.dir ? ' (und zahlst weniger)' : ''}</h3>${wkReqHTML(u)}<p class="kk-note">Ein Weg reicht („oder“). Innerhalb eines Weges brauchst du alles („und“).</p>
    ${Object.keys(WK_REQ).filter((k) => wkUn(c).some((p) => p.some((x) => x[0] === k))).map((k) => `<p class="wk-exp"><b>${esc(WK_REQ[k](1)[0].replace(/^[\d.,]+\s*(€\s*)?/, ''))}:</b> ${esc(WK_REQ[k](1)[1])}</p>`).join('')}
    ${c.food ? `<h3 class="wk-h">Allergie-Hinweis</h3><p class="wk-allerg">${ICON.alert}${esc(c.food)}</p>` : ''}
    ${rec ? `<p class="wk-exp"><b>Rekord:</b> ${rec.v} ${esc(c.rec)} · ${esc(rec.who)}</p>` : ''}
    <h3 class="wk-h">Was kostet das?</h3>${!c.ein && !c.dir ? `<ul class="wk-dl wk-pr"><li class="w">${ICON.euro}<span><b>Nichts – Teilnahme gratis</b> im Probemonat. Material (${esc(c.ew)}) stellt der Laden.</span></li><li class="v">${ICON.camera}<span><b>Mit Video +${WK_RUHM.film} Punkte</b> – das Personal filmt mit dem Laden-Handy, freiwillig.</span></li></ul>` : `<ul class="wk-dl wk-pr"><li class="w">${ICON.euro}<span><b>Club-Preis ${eur(c.ein)}</b> – wenn du sie freigeschaltet hast. Deckt das Material (${esc(c.ew)}).${P.kind === 'club' ? ' <em>Das zahlst du.</em>' : ''}</span></li>${c.dir ? `<li class="l">${ICON.unlock}<span><b>Direkt-Preis ${eur(c.ein + c.dir)}</b> – ohne Freischaltung, sofort antreten.${P.kind === 'direkt' ? ' <em>Das zahlst du gerade.</em>' : ''}</span></li>` : `<li class="l">${ICON.lock}<span><b>Nur mit Freischaltung</b> – die Königsklasse gibt es nicht direkt.</span></li>`}<li class="v">${ICON.camera}<span><b>Mit Video 0 €</b> – das Personal filmt dich mit dem Laden-Handy und wir dürfen es posten. 1× pro Woche.</span></li></ul>`}
    <h3 class="wk-h">Das bekommst du</h3><ul class="wk-dl"><li class="w">${ICON.trophy}<span><b>Geschafft:</b> <b>${esc(c.wt)}</b> oder <b>1 Stempel</b>${c.x ? ' – plus ' + esc(c.x) : ''}. +${WK_STUFE[c.st][1]} Punkte.</span></li><li>${ICON.heart}<span><b>Nicht geschafft:</b> Kein Nachzahlen. +${WK_RUHM.try} Punkte, Revanche ab morgen.</span></li></ul>
    ${wkTopfOk(c) ? '' : `<p class="wk-allerg">${ICON.info}Der Gewinn-Topf für ${KK_MON[+kkMonth().slice(5) - 1]} ist aufgebraucht: Ein Sieg bringt dir gerade 1 Stempel statt Gutschein.</p>`}
    <p class="kk-note">Preise und Gutscheine sind Demo-Werte – der Laden legt sie fest. Bezahlt wird an der Theke, nicht in der App. Demo · auf diesem Gerät.</p></div>`;
  const acts = help || s === 'won' || (s === 'gesperrt' && !P.ok) ? [{ k: 'n', label: 'Verstanden', cls: 'btn-k' }] : s === 'req' ? [{ k: 'x', label: 'Anfrage zurückziehen', cls: 'btn-g' }, { k: 'n', label: 'Schließen', cls: 'btn-k' }] : [{ k: 'y', label: (P.kind === 'direkt' ? 'Direkt antreten · ' : 'Antreten anfragen · ') + wkEurF(P.now), cls: 'btn-p' }, { k: 'n', label: 'Später', cls: 'btn-g' }];
  const k = await confirmDlg({ title: c.n, html, actions: acts });
  if (k === 'x') { wkCancel(id); toast('Anfrage zurückgezogen.', 'info'); return; }
  if (k !== 'y') return;
  if (!user()) { toast('Melde dich kurz an – die Anfrage hängt an deiner Club-Karte.', 'info'); openAuth('login', () => wkOpen(id)); return; }
  if (c.food || c.age) {
    const ok = await confirmDlg({ title: 'Kurzer Sicherheits-Check', html: `<div class="wk-sheet"><p>Bitte bestätige ehrlich:</p><ul>${c.age ? `<li>Ich bin mindestens <b>${c.age} Jahre</b> alt (Ausweis wird im Laden geprüft).</li>` : ''}${c.food ? `<li>Ich habe <b>keine Allergie oder Unverträglichkeit</b> gegen: ${esc(c.food)}.</li>` : ''}<li>Ich weiß: Ich darf jederzeit abbrechen. Antreten zählt trotzdem.</li></ul></div>`, actions: [{ k: 'y', label: 'Bestätigt – anfragen', cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] });
    if (ok !== 'y') return;
  }
  const vl = wkVidLeft() > 0 && P.now > 0;
  const fk = await confirmDlg({ title: vl ? 'Mit Video gratis antreten?' : 'Darf das Personal dich filmen?', html: `<div class="wk-sheet"><p>${!P.now ? `Mitmachen ist im Probemonat gratis. Lässt du dich vom Personal filmen und dürfen wir das Video auf Instagram und TikTok posten, bekommst du <b>+${WK_RUHM.film} Punkte</b>.` : vl ? `Lässt du dich vom Personal filmen und dürfen wir das Video auf Instagram und TikTok posten, kostet dich die Challenge <b>0 € statt ${eur(P.now)}</b>.` : `Dein Gratis-Video für diese Woche ist schon vergeben. Mit Video zahlst du diesmal ${eur(P.now)}, bekommst aber +${WK_RUHM.film} Punkte.`}</p><ul><li>Gefilmt wird <b>nur vom Personal mit dem Laden-Handy</b> – nie von anderen Gästen.</li>${P.now ? `<li>Freiwillig: Ohne Video zahlst du einfach den normalen Preis.</li><li>Gratis gilt, wenn wirklich gefilmt wird – 1× pro Woche. Dazu <b>+${WK_RUHM.film} Punkte</b>.</li>` : '<li>Freiwillig: Ohne Video machst du genauso mit.</li>'}<li>Unter 16 nur, wenn deine Eltern einverstanden sind.</li><li>Du kannst an der Theke jederzeit widerrufen, dann wird das Video gelöscht und nichts gepostet.</li></ul></div>`, actions: [{ k: 'y', label: vl ? 'Mit Video · 0 €' : 'Ja, filmen erlaubt', cls: 'btn-p' }, { k: 'n', label: 'Ohne Video · ' + wkEurF(P.now), cls: 'btn-g' }] });
  if (fk !== 'y' && fk !== 'n') return;
  if (wkRequest(id, fk === 'y')) { const r = S.wk.ch[id]; toast('Angefragt! Der Laden meldet sich mit einem Termin · ' + (r.vid ? 'mit Video gratis' : r.pay ? eur(r.pay) + ' an der Theke' : 'Teilnahme gratis') + '. Demo · auf diesem Gerät.', 'trophy'); }
}
/* Startseite: Karte „Wand der Krieger“ */
/* §54 · Startseite: „Mutprobe der Woche“ – jede Woche eine andere Challenge im Rampenlicht (Montag bis Sonntag) */
function wkWeekCh() {
  const d = new Date(), wk = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 + 3) / 7);
  const c = WK_CH[((wk % WK_CH.length) + WK_CH.length) % WK_CH.length], left = (7 - ((d.getDay() + 6) % 7)) || 7;
  return { c, left };
}
function wkWeekCard() {
  if (!S.wk) return '';
  const { c, left } = wkWeekCh(), s = wkState(c, wkStats()), S6 = WK_STUFE[c.st], rec = c.rec ? wkRecord(c) : null;
  const tag = { frei: ['Bereit', 'ok'], lost: ['Revanche', 'ok'], req: ['Angefragt', ''], won: ['Besiegt', 'won'], gesperrt: ['Noch gesperrt', 'lock'] }[s];
  return `<section class="hm-wk" style="--c:${c.c}" aria-labelledby="hmWkH"><span class="hm-wk-rays" aria-hidden="true"></span>
    <div class="hm-wk-top"><span class="eb">${ICON.flame}Mutprobe der Woche</span><span class="hm-wk-left">${left === 1 ? 'Letzter Tag' : 'Noch ' + left + ' Tage'}</span></div>
    <div class="hm-wk-main"><span class="hm-wk-e" aria-hidden="true">${VI(c.id)}</span><span><span class="hm-wk-st">Stufe ${c.st} · ${S6[0]}${c.age ? ' · ab ' + c.age : ''}</span><b class="d" id="hmWkH">${esc(c.n)}</b><small>${esc(c.k)}</small></span></div>
    <div class="hm-wk-facts"><span>${ICON.gift}<b>+${S6[1]}</b> Punkte bei Sieg</span>${rec ? `<span>${ICON.trophy}Rekord <b>${rec.v}</b> · ${esc(rec.who)}${rec.me ? ' (du)' : ''}</span>` : ''}<span class="hm-wk-tag ${tag[1]}">${tag[0]}</span></div>
    <div class="hm-wk-cta"><button type="button" class="btn btn-y" data-chgo="${c.id}">${s === 'gesperrt' ? ICON.lock + 'So schaltest du sie frei' : s === 'won' ? ICON.trophy + 'Rekord jagen' : ICON.flame + 'Antreten'}</button><button type="button" class="btn btn-k" data-go="challenges">Alle ${WK_CH.length}</button></div>
    <small class="hm-wk-fair">Fair-Play: niemand muss essen · ${c.ein ? 'Grundgebühr ' + eur(c.ein) + ', mit Video gratis' : 'gratis im Probemonat'}</small></section>`;
}
/* Interaktion */
function wkClick(e) {
  const c = (s) => e.target.closest(s); let b;
  if ((b = c('[data-avfr]'))) { const f = avFrames().find((x) => x.id === b.dataset.avfr); if (b.dataset.avfr && !(f && f.ok)) { toast('Noch gesperrt: ' + (f ? f.how : ''), 'lock'); return true; } S.ui.avfr = b.dataset.avfr; commit('user'); renderHdrAv(); renderAvSheet(); return true; }
  if (c('[data-wkscene]')) { wkSeasonScene(wkSeason(), true); return true; }
  if (c('[data-wkplay]')) { if (Pager.cur() !== 3) Pager.go(3); setTimeout(() => { const t = $('#chBody .wk-dt'); if (t) { t.scrollIntoView({ block: 'start', behavior: RM() ? 'auto' : 'smooth' }); const g = $('.wk-dtgo', t) || $('[data-dtb]', t); if (g) g.focus({ preventScroll: true }); } }, 420); return true; }
  if ((b = c('[data-howgo]'))) { openHow(b.dataset.howgo); return true; }
  if ((b = c('[data-howto]'))) { if (HowX) HowX.to(b.dataset.howto); return true; }
  if ((b = c('[data-quiz]'))) { if (HowX) HowX.quiz(b); return true; }
  if ((b = c('[data-wkghost]'))) { const dw = $('#dlgWkp'); if (dw && dw.open) closeDlg(dw); if (Pager.cur() !== 2) Pager.go(2); const pg = Pager.page(2); pg.scrollTo({ top: 0, behavior: RM() ? 'auto' : 'smooth' }); setTimeout(() => { const n = $('#kkNick'); if (n) n.focus({ preventScroll: true }); }, RM() ? 0 : 450); return true; }
  if ((b = c('[data-wkname]'))) { S.wk.ren = b.dataset.wkname !== 'x'; renderWand(); const t = S.wk.ren ? $('#kkNick') : $('[data-wkname]'); if (t) t.focus(); return true; }
  if ((b = c('[data-wknick]')) || (b = c('[data-wkdice]'))) {
    const i = $('#kkNick'), v = b.dataset.wknick || wkNames(1)[0]; if (!i || !v) return true;
    i.value = v; i.oninput && i.oninput(); const p = $('#wkJpN'); if (p && !RM()) { p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop'); }
    if (b.dataset.wkdice != null) { b.classList.remove('roll'); void b.offsetWidth; b.classList.add('roll'); buzz(8); }
    announce('Vorschlag: ' + v); return true;
  }
  if (c('[data-me-set]')) { const d = $('#meSet'); if (d) { d.open = true; d.scrollIntoView({ block: 'start', behavior: RM() ? 'auto' : 'smooth' }); $('summary', d).focus({ preventScroll: true }); } return true; }
  if ((b = c('[data-me-to]'))) { const t = $('#' + b.dataset.meTo); if (t) { t.scrollIntoView({ block: 'start', behavior: RM() ? 'auto' : 'smooth' }); t.classList.remove('me-hl'); void t.offsetWidth; t.classList.add('me-hl'); } return true; }
  if ((b = c('[data-wkp]'))) { wkProfile(b.dataset.wkp, b.dataset.wkv); return true; }
  if ((b = c('[data-wksim]'))) { wkSimRun(+b.dataset.wksim); if (+b.dataset.wksim && !RM()) { b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); } return true; }
  if ((b = c('[data-wklg]'))) { wkLigaInfo(+b.dataset.wklg); return true; }
  if ((b = c('[data-wktab]'))) { S.wk.tab = b.dataset.wktab; save(); renderWand(); return true; }
  if ((b = c('[data-chf]')) || (b = c('[data-chst]'))) {
    const k = b.dataset.chf, n = +b.dataset.chst || 0;
    if (k) { S.wk.chf = k; if (k === 'alle') S.wk.chs = 0; } else S.wk.chs = S.wk.chs === n ? 0 : n;
    S.ui.chOpen = Object.assign({}, S.ui.chOpen, { prog: true }); save(); renderChallenges(); const sel = k ? `[data-chf="${k}"]` : `[data-chst="${n}"]`, nb = $('#chBody .wk-fbar ' + sel) || $('#chBody .wk-chnav ' + sel); if (nb) nb.focus({ preventScroll: true });
    announce($$('#chBody .wk-ch').length + ' Challenges angezeigt'); return true;
  }
  if ((b = c('[data-chhelp]'))) { wkOpen(b.dataset.chhelp, true); return true; }
  if ((b = c('[data-chopen]'))) { wkOpen(b.dataset.chopen); return true; }
  if ((b = c('[data-chgo]'))) { const id = b.dataset.chgo, dw = $('#dlgWkp'); if (dw && dw.open) closeDlg(dw); Pager.go(3); setTimeout(() => wkOpen(id, wkState(WK_CH.find((x) => x.id === id), wkStats()) === 'gesperrt'), RM() ? 60 : 520); return true; }
  if ((b = c('[data-chbell]'))) { const i = b.dataset.chbell; S.wk.bell[i] = !S.wk.bell[i]; if (!S.wk.bell[i]) delete S.wk.bell[i]; save(); b.setAttribute('aria-pressed', String(!!S.wk.bell[i])); toast(S.wk.bell[i] ? 'Gemerkt – du siehst es hier zuerst, sobald sie startet.' : 'Glocke aus.', 'bell'); return true; }
  if (c('[data-wkinvite]')) { refShare(); return true; }
  if (c('[data-invinfo]')) { invInfo(c('[data-invinfo]').dataset.invinfo); return true; }
  return false;
}

/* ==========================================================================
   SO FUNKTIONIERT'S · eigene Seite (#so-gehts): Anmeldung, Stempel, Coins, Punkte, Ligen, Challenges, Fair Play
   Zahlen kommen aus den echten Einstellungen und Konstanten, nichts ist doppelt gepflegt.
   ========================================================================== */
/* Lernseite: Code liegt in /late.js (v3/how.js), lädt bei Bedarf */
let HowX = null;
function openFaq(q) { lateWait().then(() => { HowX = self.__SDH_X || null; if (HowX && HowX.faq) HowX.faq(q); else toast('Die FAQ konnte nicht geladen werden. Prüf die Verbindung.', 'alert'); }); }
function openHow(ch) { lateWait().then(() => { HowX = self.__SDH_X || null; if (HowX) HowX.open(ch); else toast('Die Erklärseite konnte nicht geladen werden. Prüf die Verbindung.', 'alert'); }); }

/* ==========================================================================
   §57 Wand 2.0: Krieger-Profil (antippen), Was-wäre-wenn, Platz-Rolle
   Alle Werte kommen aus wkBoard (gleiches Rechenmodell wie die Liste) – nichts extra erfunden.
   ========================================================================== */
let wkRolled = false, wkSimP = 0;
function wkRoll(el, from, to) {
  const t0 = performance.now(), D = 1100, f = Math.max(from, to + 1);
  const step = (t) => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3); el.textContent = '#' + Math.round(f - (f - to) * e); if (k < 1) requestAnimationFrame(step); else { el.classList.add('land'); } };
  requestAnimationFrame(step);
}
const WK_SIM = [[ptsFor(2500), 'Großeinkauf', ICON.store], [WK_STUFE[1][1] + WK_RUHM.try, 'Sieg', ICON.sword], [WK_RUHM.rec, 'Rekord', ICON.trophy], [WK_RUHM.inv, 'Einladung', ICON.users]];
function wkSimHTML() {
  return `<div class="wk-sim" data-noswipe><p class="wk-sim-h"><b>Was wäre wenn?</b><small>Tipp, was du vorhast – wir zeigen, wo du landest</small></p>
    <div class="wk-sim-b" role="group" aria-label="Punkte dazurechnen">${WK_SIM.map(([p, l, ic]) => `<button type="button" data-wksim="${p}">${ic}<span>${l}</span><b>+${p}</b></button>`).join('')}</div>
    <div class="wk-sim-r" id="wkSimR" aria-live="polite"><small>Noch nichts dazugerechnet.</small></div></div>`;
}
function wkSimRun(add) {
  const R = $('#wkSimR'); if (!R) return;
  wkSimP = add ? wkSimP + add : 0;
  const rows = wkBoard('saison'), me0 = rows.find((r) => r.me); if (!me0) return;
  if (!wkSimP) { R.innerHTML = '<small>Noch nichts dazugerechnet.</small>'; R.closest('.wk-sim').classList.remove('on'); return; }
  const np = me0.p + wkSimP, others = rows.filter((r) => !r.me), nr = others.filter((r) => r.p > np).length + 1, gain = me0.rank - nr;
  const pass = others.filter((r) => r.p >= me0.p && r.p <= np && r.rank < me0.rank).sort((a, b) => a.p - b.p);
  const next = others.filter((r) => r.p > np).sort((a, b) => a.p - b.p)[0];
  R.closest('.wk-sim').classList.add('on');
  R.innerHTML = `<div class="wk-sim-o"><span class="wk-sim-p">+${num(wkSimP)} Punkte</span><span class="wk-sim-arr" aria-hidden="true">→</span><b class="wk-sim-rk d${nr === 1 ? ' gold' : ''}">#${nr}</b>${gain > 0 ? `<span class="wk-mv up">▲${gain}</span>` : ''}<button type="button" class="wk-sim-x" data-wksim="0" aria-label="Vorschau zurücksetzen">${ICON.x}</button></div>
    ${pass.length ? `<p class="wk-sim-pass"><span class="wk-sim-avs" aria-hidden="true">${pass.slice(0, 5).map((r, i) => `<span style="--i:${i}">${wkAv(r, 'av-xs')}</span>`).join('')}</span><span>Du überholst ${pass.slice(0, 2).map((r) => '<b>' + esc(r.n) + '</b>').join(', ')}${pass.length > 2 ? ' und ' + (pass.length - 2) + ' weitere' : ''}</span></p>` : '<p class="wk-sim-pass"><span>Reicht noch nicht zum Überholen – leg noch was drauf.</span></p>'}
    <small>${nr === 1 ? 'Damit wärst du die Nummer 1!' : next ? 'Danach fehlen noch ' + (next.p - np + 1) + ' bis #' + next.rank + ' ' + esc(next.n) + '.' : ''} Nur Vorschau – zählt erst nach echtem Einkauf oder Challenge.</small>`;
  buzz(8); if (nr === 1 && !RM()) sparks($('.wk-sim-rk', R), 12);
}
function wkSpark(id, view) {
  const N = 7, pts = [];
  for (let k = N - 1; k >= 0; k--) { const rows = wkBoard(view === 'woche' ? 'woche' : 'saison', Date.now() - k * 864e5), r = rows.find((x) => x.id === id); pts.push(r ? r.rank : null); }
  const v = pts.filter((x) => x != null); if (v.length < 2) return '';
  let lo = Math.min(...v), hi = Math.max(...v); const W = 260, H = 64; if (hi - lo < 4) { const m = (hi + lo) / 2; lo = m - 2; hi = m + 2; } const sp = hi - lo;
  const xy = pts.map((r, i) => r == null ? null : [8 + i * (W - 16) / (N - 1), 10 + (r - lo) / sp * (H - 20)]).filter(Boolean);
  const d = xy.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' '), last = xy[xy.length - 1], first = v[0], now = v[v.length - 1];
  return `<div class="wkp-sp"><p><b>Platz-Verlauf</b><small>letzte 7 Tage · ${now < first ? '▲ ' + (first - now) + ' hoch' : now > first ? '▼ ' + (now - first) + ' runter' : 'gehalten'}</small></p>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Platz vor 7 Tagen ${first}, heute ${now}"><path class="wkp-ln" d="${d}" pathLength="1"/>${xy.map((p) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3"/>`).join('')}<circle class="wkp-now" cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="5.5"/></svg>
    <span class="wkp-ax" aria-hidden="true"><small>vor 7 Tagen · #${first}</small><small>heute · #${now}</small></span></div>`;
}
function wkProfile(id, view = 'saison') {
  const v = view === 'woche' || view === 'neu' ? view : 'saison', rows = v === 'saison' ? wkMoves(wkBoard('saison')) : wkBoard(v), r = rows.find((x) => x.id === id); if (!r) return;
  const all = v === 'neu' ? wkBoard('saison') : rows, me0 = all.find((x) => x.me), mine = me0 && all.find((x) => x.id === r.id);
  const L = wkLi(r.lg), lc = r.lg[3], fav = WK_CH[kkH(r.n + ':fav') % WK_CH.length], recs = r.me ? WK_CH.filter((c) => S.wk.rec[c.id]) : WK_CH.filter((c) => c.rec && wkRecord(c).who === r.n);
  let duel = '';
  if (r.me) duel = `<p class="wkp-me">${ICON.sword}<span><b>Das bist du.</b> Tipp unten auf „Was wäre wenn?“ in deiner Karte, um deinen nächsten Sprung zu planen.</span></p>`;
  else if (me0 && mine) {
    const g = mine.p - me0.p, mx = Math.max(1, me0.p, mine.p);
    duel = `<div class="wkp-duel"><p class="wkp-dh">Du gegen ${esc(r.n)}</p>
      <div class="wkp-bar me"><span>${avHTML('av-xs')}Du</span><i style="--w:${clamp(me0.p / mx * 100, 3, 100).toFixed(0)}%"></i><b>${num(me0.p)}</b></div>
      <div class="wkp-bar" style="--lc:${lc}"><span>${wkAv(r, 'av-xs')}${esc(r.n)}</span><i style="--w:${clamp(mine.p / mx * 100, 3, 100).toFixed(0)}%"></i><b>${num(mine.p)}</b></div>
      <p class="wkp-gap">${g >= 0 ? (() => { const n = g + 1, w = Math.ceil(n / (WK_STUFE[1][1] + WK_RUHM.try)), dd = Math.ceil(n / buyPts(S.settings.fxTiers[1])); return `Noch <b>${num(n)} Punkte</b>, dann ziehst du vorbei · ≈ ${w} Challenge-${w === 1 ? 'Sieg' : 'Siege'} oder ${dd} ${dd === 1 ? 'Einkauf' : 'Einkäufe'} ab ${eurK(S.settings.fxTiers[1])}`; })() : `Du liegst <b>${num(-g)} Punkte</b> vorn – halt ${esc(r.n)} hinter dir!`}</p></div>`;
  } else duel = `<div class="wkp-duel"><p class="wkp-dh">Miss dich mit ${esc(r.n)}</p><p class="kk-note">Wähl einen Krieger-Namen, dann siehst du hier, wie viele Punkte dir fehlen.</p><button type="button" class="btn btn-y btn-sm" data-wkghost data-close>${ICON.sword}An die Wand</button></div>`;
  const body = `<div class="wkp" style="--lc:${lc}">
    <div class="wkp-hd"><span class="wkp-av">${wkAv(r, 'av-lg')}${wkEmblem(L, 'wkp-emb')}</span>
      <span class="wkp-id"><small>${v === 'woche' ? 'Diese Woche' : v === 'neu' ? 'Neu dabei' : 'Saison ' + (wkSeason() + 1)}</small><b class="d">#${r.rank}</b>${wkLgPill(r.lg)}${r.mv ? wkMv(r.mv) : ''}</span></div>
    <div class="wkp-st"><div><b>${num(r.p)}</b><small>Punkte</small></div><div><b>${esc(r.lg[1])}</b><small>Liga</small></div><div><b>${recs.length}</b><small>${recs.length === 1 ? 'Rekord' : 'Rekorde'}</small></div></div>
    ${duel}${wkSpark(r.id, v)}
    ${r.me ? '' : `<button type="button" class="wkp-fav" data-chgo="${fav.id}" data-close style="--c:${fav.c}"><i aria-hidden="true">${fav.e}</i><span><small>Lieblings-Challenge</small><b>${esc(fav.n)}</b></span>${ICON.chevR}</button>`}
    ${recs.length ? `<p class="wkp-rec">${ICON.trophy}<span>Hält den Rekord bei ${recs.map((c) => '<b>' + esc(c.n) + '</b>').join(', ')}</span></p>` : ''}
    <p class="kk-note">${r.me ? 'Demo · auf diesem Gerät.' : 'Demodaten · nur Spitznamen, keine echten Personen.'}</p></div>`;
  const d = $('#dlgWkp'); if (!d) return;
  $('#wkpTitle').textContent = r.me ? r.n + ' (du)' : r.n; $('#wkpBody').innerHTML = body;
  openDlg(d); buzz(6);
}
