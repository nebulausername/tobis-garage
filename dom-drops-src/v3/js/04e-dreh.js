/* ==========================================================================
   §66 DREHTAGE · jede Woche 4 Formate mit festen Plätzen (Mo–Do)
   Kunde: Platz sichern, Warteliste, absagen, Kalender, Erinnerung in der Glocke.
   Theke: Drehplan der nächsten Tage, „mitgemacht / gefilmt / gewonnen“ eintragen.
   Demo · auf diesem Gerät: belegte Plätze anderer sind Beispieldaten, Zeiten und Preise legt der Laden fest.
   Regeln: freiwillig, Abbruch jederzeit, kein Extrem-Chili, nur das Personal filmt, nie Vapes/Alkohol/Energy als Preis.
   ========================================================================== */
const WK_DT = [
  { id: 'box', wd: 0, n: 'Mystery-Box', e: '📦', c: '#C9B8FF', h: 960, cap: 3, age: 0, k: 'Blind greifen, Snack erraten',
    food: 'Snacks aus dem Sortiment – je nach Inhalt Gluten, Milch, Nüsse oder Soja möglich',
    r: ['Augen zu, Hand in die Box, 20 Sekunden tasten', '3 Runden, 3 Snacks erraten', 'Ab 2 richtigen gewonnen'], pz: [[300, 'Snack nach Wahl (bis 3 €)'], [500, 'Snack-Tüte (bis 5 €)']] },
  { id: 'chip', wd: 1, n: 'Schärfster Chip', e: '🌶️', c: '#FF8A6B', h: 960, cap: 3, age: 16, k: '3 Schärfe-Stufen ohne Trinken',
    food: 'Scharfe Chips mit Chili (Capsaicin); kann Senf, Sellerie, Soja und Gluten enthalten',
    r: ['Nur normale Chips aus dem Handel – kein Extrem-Chili', 'Je Stufe 60 Sekunden ohne Trinken, Milch steht bereit', 'Alle 3 Stufen geschafft = gewonnen, Abbruch jederzeit okay'], pz: [[400, 'Chips nach Wahl (bis 4 €)'], [700, 'Schärfe-Box (bis 7 €)']] },
  { id: 'duell', wd: 2, n: 'Lügen-Duell', e: '🍬', c: '#FFF07A', h: 960, cap: 4, duo: true, age: 0, k: 'Wer hat das saure Bonbon?',
    food: 'Saure und normale Bonbons (Zucker, Zitronensäure, Farbstoffe)',
    r: ['Das Personal lost aus, wer das saure Bonbon bekommt', 'Pokerface! Dein Gegner tippt: sauer oder nicht?', 'Beste aus 5 Runden gewinnt'], pz: [[300, '3 Limos nach Wahl (bis 3 €)'], [500, 'Sauer-Tüte XL (bis 5 €)']] },
  { id: 'fisch', wd: 3, n: 'Stinkendster Fisch', e: '🐟', c: '#BDF5D0', h: 960, cap: 2, age: 16, k: 'Surströmming: hältst du 60 Sekunden durch?',
    food: 'Surströmming: fermentierter Hering (Fisch, Salz) auf Knäckebrot (Weizen, Roggen)',
    r: ['Die Dose öffnet nur das Personal – draußen an der frischen Luft', 'Riechen, probieren, 60 Sekunden durchhalten', 'Eimer und Wasser stehen bereit – Aufgeben ist keine Schande'], pz: [[500, '5-€-Gutschein'], [800, '8-€-Gutschein']] }
];
const DT_MAX = 2, DT_WIN = 100, DT_DUR = 30;
const DT_WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], DT_WDL = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
/* Feste Feier- und Sondertage ohne Dreh (bewegliche Feiertage trägt der Laden später selbst ein, siehe PLAN §66) */
const DT_OFF = { '01-01': 'Neujahr', '05-01': 'Tag der Arbeit', '10-03': 'Tag der Deutschen Einheit', '12-24': 'Heiligabend', '12-25': '1. Weihnachtstag', '12-26': '2. Weihnachtstag', '12-31': 'Silvester' };
const DT_FILM = { ja: ['Ja, mit Gesicht', 'Mit Video'], haende: ['Nur Hände', 'Mit Video (nur Hände)'], nein: ['Ohne Video', 'Ohne Video'] };
const dtAdd = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const dtMon = (iso) => dtAdd(iso, -((new Date(iso + 'T12:00:00Z').getUTCDay() + 6) % 7));
const dtDay = (iso) => +iso.slice(8) + '.' + +iso.slice(5, 7) + '.';
const dtHm = (m) => String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const dtF = (id) => WK_DT.find((F) => F.id === id);
const dtWhen = (F, iso, long) => (long ? DT_WDL : DT_WD)[F.wd] + ' ' + dtDay(iso) + ', ' + dtHm(F.h) + ' Uhr';
const dtList = () => (S.wk && Array.isArray(S.wk.tm) ? S.wk.tm : []);
const dtMine = (f, iso) => dtList().find((x) => x.f === f && x.d === iso);
/* Termin vorbei? Ab Beginn kann man nicht mehr buchen; als „heute noch“ gilt er bis Ende des Drehs */
function dtPast(F, iso, end) { const b = berlin(); return iso < b.date || (iso === b.date && b.min >= F.h + (end ? DT_DUR : 0)); }
/* Ein Platz: Belegung (Beispieldaten anderer + du), Status */
function dtSlot(F, iso) {
  const hol = DT_OFF[iso.slice(5)] || '', m = dtMine(F.id, iso), past = dtPast(F, iso);
  let o = kkH('dt:' + F.id + ':' + iso) % (F.cap + 1);
  if (m && !m.w) o = Math.min(o, F.cap - 1);
  const taken = o + (m && !m.w ? 1 : 0), left = Math.max(0, F.cap - taken);
  const st = hol ? 'off' : past ? 'past' : m ? (m.w ? 'wait' : 'mine') : left ? 'frei' : 'voll';
  return { F, iso, o, taken, left, st, hol, m };
}
/* Woche 0 = diese Woche, solange noch ein Dreh offen ist, sonst die nächste */
function dtWeek(off = 0) {
  let w = dtMon(berlin().date);
  if (!WK_DT.some((F) => { const s = dtSlot(F, dtAdd(w, F.wd)); return s.st !== 'past' && s.st !== 'off'; })) w = dtAdd(w, 7);
  return dtAdd(w, 7 * off);
}
/* Kommende eigene Termine (inkl. Warteliste), sortiert */
const dtUp = () => dtList().filter((x) => { const F = dtF(x.f); return F && x.st === 'ok' && !dtPast(F, x.d, true); }).sort((a, b) => (a.d + dtF(a.f).h).localeCompare(b.d + dtF(b.f).h));
/* Buchen (reine Logik, auch für den Selbsttest): ok oder Grund */
function dtReserve(f, iso, o = {}) {
  const F = dtF(f); if (!F || !/^\d{4}-\d\d-\d\d$/.test(iso)) return { ok: false, why: 'unbekannt' };
  const s = dtSlot(F, iso);
  if (s.st === 'off') return { ok: false, why: 'Kein Dreh: ' + s.hol };
  if (s.st === 'past') return { ok: false, why: 'Der Termin ist schon vorbei.' };
  if (s.m) return { ok: false, why: 'Du bist schon eingetragen.' };
  if (new Date(iso + 'T12:00:00Z').getUTCDay() !== (F.wd + 1) % 7) return { ok: false, why: 'An diesem Tag gibt es dieses Format nicht.' };
  const w = s.st === 'voll';
  if (!w && dtUp().filter((x) => !x.w).length >= DT_MAX) return { ok: false, why: 'Du hast schon ' + DT_MAX + ' Termine. Sag einen ab, damit alle drankommen.' };
  const b = { id: 'dt' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), f, d: iso, t: Date.now(), film: DT_FILM[o.film] ? o.film : 'nein', mit: String(o.mit || '').trim().slice(0, 24), w, st: 'ok' };
  S.wk.tm.push(b); S.wk.tm = S.wk.tm.slice(-60);
  notify('Drehtermin · ' + F.n, meName() + ' · ' + dtWhen(F, iso) + (w ? ' · Warteliste' : '') + ' · ' + DT_FILM[b.film][1], 'cal', 'ch', 'n-' + b.id);
  return { ok: true, b, wait: w };
}
function dtCancel(id) { const i = dtList().findIndex((x) => x.id === id); if (i < 0) return false; S.wk.tm.splice(i, 1); return true; }
/* Theke trägt ein: da (mitgemacht) · film (gefilmt) · won (gewonnen) · no (nicht gekommen). Gibt Meldung oder null zurück */
function dtTheke(id, a) {
  const b = dtList().find((x) => x.id === id), F = b && dtF(b.f); if (!F) return null;
  const ref = 'dt:' + b.id, who = kkMeName();
  if (b.st === 'won' || (b.st !== 'ok' && a !== 'won')) return null; /* schon eingetragen: nichts doppelt */
  if (a === 'no') { b.st = 'no'; addLog('Drehtag ' + F.n + ': ' + who + ' nicht gekommen', 'Theke'); return who + ' als „nicht gekommen“ markiert.'; }
  if (b.w) { b.w = false; addLog('Drehtag ' + F.n + ': ' + who + ' von der Warteliste nachgerückt', 'Theke'); if (a === 'up') { inboxAdd('Platz frei! Du bist beim ' + F.n + ' dabei · ' + dtWhen(F, b.d), 'cal', { big: F.e, kick: 'Nachgerückt' }); return who + ' ist nachgerückt.'; } }
  if (a === 'up') return null;
  if (a === 'film') { if (b.film === 'nein') return null; b.filmed = true; wkAdd(WK_RUHM.film, 'Gefilmt · Drehtag ' + F.n, 'film', ref); return 'Gefilmt · +' + WK_RUHM.film + ' Punkte für ' + who; }
  wkAdd(WK_RUHM.try, 'Drehtag mitgemacht · ' + F.n, 'try', ref);
  if (a === 'da') { b.st = 'da'; addLog('Drehtag ' + F.n + ': ' + who + ' hat mitgemacht', 'Theke'); return who + ' hat mitgemacht · +' + WK_RUHM.try + ' Punkte'; }
  if (a !== 'won') return null;
  b.st = 'won'; wkAdd(DT_WIN, 'Drehtag gewonnen · ' + F.n, 'win', ref);
  const p = F.pz[b.filmed ? 1 : 0], ok = wkBud().left >= p[0];
  if (ok) { S.kk.rw.unshift({ id: kkCode(), r: 'ch3', t: Date.now(), st: 'open', title: p[1] + ' · ' + F.n, val: p[0] }); S.wk.bud.push({ t: Date.now(), c: p[0], k: 'win', pz: 'dt', ref }); }
  addLog('Drehtag ' + F.n + ': ' + who + ' gewinnt' + (ok ? ' · ' + p[1] : ' · Topf leer, nur Punkte'), 'Theke');
  return who + ' gewinnt · +' + (WK_RUHM.try + DT_WIN) + ' Punkte' + (ok ? ' · ' + p[1] : ' · Topf leer, kein Preis');
}
/* Erinnerung in der Glocke: am Tag davor und am Tag selbst (einmal je Termin) */
function dtRemind() {
  if (!S.wk || !Array.isArray(S.wk.tm)) return;
  const t = berlin().date, tm = dtAdd(t, 1); let ch = false;
  dtUp().forEach((b) => { const F = dtF(b.f); if (b.w || (b.d !== t && b.d !== tm)) return; const k = b.d === t ? 2 : 1; if ((b.rem || 0) >= k) return; b.rem = k; ch = true; inboxAdd((k === 2 ? 'Heute ' : 'Morgen ') + dtHm(F.h) + ' Uhr: ' + F.n + '. Komm 5 Minuten früher – absagen geht in der App.', 'cal', { big: F.e, kick: 'Erinnerung' }); });
  if (ch) save();
}
/* Kalender-Datei (.ics) – funktioniert ohne Server */
function dtIcs(id) {
  const b = dtList().find((x) => x.id === id), F = b && dtF(b.f); if (!F) return;
  const tx = (s) => String(s).replace(/[\\,;]/g, '\\$&'), d = b.d.replace(/-/g, ''), t0 = dtHm(F.h).replace(':', '') + '00', t1 = dtHm(F.h + DT_DUR).replace(':', '') + '00';
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Soemmerda Drinks//Drehtage//DE', 'BEGIN:VEVENT', 'UID:' + b.id + '@soemmerda-drinks', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
    'DTSTART;TZID=Europe/Berlin:' + d + 'T' + t0, 'DTEND;TZID=Europe/Berlin:' + d + 'T' + t1, 'SUMMARY:' + tx(F.e + ' ' + F.n + ' · Drehtag bei ' + S.settings.name), 'LOCATION:' + tx(S.settings.address),
    'DESCRIPTION:' + tx('Bitte 5 Minuten vorher da sein. Absagen geht in der App unter Challenges.'), 'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:' + tx('Gleich ist dein Drehtag'), 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'drehtag-' + F.id + '-' + b.d + '.ics'; document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast('Kalender-Datei gespeichert – öffnen, um den Termin einzutragen.', 'cal');
}
/* --- Kunde: Bereich auf der Challenges-Seite --- */
function dtHTML() {
  if (!S.wk || !Array.isArray(S.wk.tm)) return '';
  setTimeout(dtRemind, 0);
  const off = S.wk.dtw ? 1 : 0, w = dtWeek(off), L = WK_DT.map((F) => dtSlot(F, dtAdd(w, F.wd))), up = dtUp(), cur = dtMon(berlin().date);
  const wl = (o) => { const a = dtWeek(o); return [a === cur ? 'Diese Woche' : a === dtAdd(cur, 7) ? 'Nächste Woche' : 'Woche danach', dtDay(a) + '–' + dtDay(dtAdd(a, 3))]; };
  const free = L.reduce((a, s) => a + (s.st === 'frei' ? s.left : 0), 0);
  const lab = { frei: 'Platz sichern', mine: 'Dein Platz', wait: 'Warteliste', voll: 'Warteliste', past: 'Vorbei', off: 'Kein Dreh' };
  const msg = (s) => ({ frei: s.left === 1 ? 'Nur noch 1 Platz!' : s.left + ' von ' + s.F.cap + ' frei', mine: 'Du bist dabei', wait: 'Du stehst auf der Warteliste', voll: 'Ausgebucht', past: 'Vorbei', off: s.hol + ' · kein Dreh' })[s.st];
  const row = (s, i) => { const { F, iso, st } = s, dis = st === 'past' || st === 'off';
    const dots = Array.from({ length: F.cap }, (_, k) => `<i class="${k < s.o ? 'on' : k === s.o && st === 'mine' ? 'me' : ''}"></i>`).join('');
    return `<li class="wk-dts s-${st}${!dis && s.left === 1 && st === 'frei' ? ' hot' : ''}" style="--c:${F.c};--i:${i}"><span class="wk-dtd"><b>${DT_WD[F.wd]}</b><small>${dtDay(iso)}</small></span><span class="wk-dte" aria-hidden="true">${F.e}</span>
      <span class="wk-dti"><b>${esc(F.n)}</b><small>${dtHm(F.h)} Uhr · ${esc(F.k)}${F.age ? ' · ab ' + F.age : ''}</small><span class="wk-dtp"><span class="wk-dtdots" aria-hidden="true">${dots}</span><em>${esc(msg(s))}</em></span></span>
      <button type="button" class="btn btn-sm ${st === 'frei' ? 'btn-y' : st === 'mine' ? 'btn-k' : 'btn-g'}" data-dtb="${F.id}|${iso}"${dis ? ' disabled' : ''} aria-label="${esc(F.n)}, ${dtWhen(F, iso, true)}: ${esc(msg(s))}. ${lab[st]}">${st === 'mine' ? ICON.check : st === 'frei' ? ICON.flame : st === 'wait' || st === 'voll' ? ICON.clock : ''}${lab[st]}</button></li>`; };
  const mine = up.length ? `<div class="wk-dtm"><b>Deine Termine</b><ul>${up.map((b) => { const F = dtF(b.f); return `<li><button type="button" data-dtb="${F.id}|${b.d}" style="--c:${F.c}"><span aria-hidden="true">${F.e}</span><span><b>${esc(F.n)}</b><small>${dtWhen(F, b.d)}${b.w ? ' · Warteliste' : ''} · ${DT_FILM[b.film][1]}</small></span>${ICON.chevR}</button></li>`; }).join('')}</ul></div>`
    : `<p class="wk-dtm0">${ICON.info}<span>Noch kein Termin. Mitmachen bringt <b>+${WK_RUHM.try} Punkte</b> – auch wenn du verlierst.</span></p>`;
  return `<section class="wk-dt" aria-labelledby="wkDtH"><div class="wk-dth"><span class="wk-dtic" aria-hidden="true">${ICON.camera}</span><span><small>Drehtage · jede Woche neu</small><h3 id="wkDtH">Sichere dir deinen Platz</h3></span><button type="button" class="wk-q" data-dthelp aria-label="Wie funktionieren Drehtage?">?</button></div>
    <p class="wk-dtsub">4 Formate, Mo–Do je ${dtHm(WK_DT[0].h)} Uhr. ${free ? `<b>${free} ${free === 1 ? 'Platz' : 'Plätze'} frei</b> ${off ? 'in dieser Woche' : 'diese Runde'}.` : 'Alles voll – trag dich auf die Warteliste.'}</p>
    <div class="wk-dtw" role="group" aria-label="Woche wählen">${[0, 1].map((o) => { const x = wl(o); return `<button type="button" data-dtw="${o}" aria-pressed="${off === o}"><b>${x[0]}</b><small>${x[1]}</small></button>`; }).join('')}</div>
    <ol class="wk-dtl">${L.map(row).join('')}</ol>${mine}
    <p class="kk-note">Demo · auf diesem Gerät: belegte Plätze anderer sind Beispieldaten. Zeiten und Preise legt der Laden fest.</p></section>`;
}
function dtSheet(F, iso, wait) {
  return `<div class="wk-sheet" style="--c:${F.c}"><p class="wk-dtwhen">${ICON.cal}<span><b>${dtWhen(F, iso, true)}</b><small>ca. ${DT_DUR} Min. · ${esc(S.settings.name)}</small></span></p>
    <p>${esc(F.k)}.</p><h3 class="wk-h">Ablauf</h3><ul>${F.r.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3 class="wk-h">Das bekommst du</h3><ul class="wk-dl"><li class="w">${ICON.trophy}<span><b>Mitmachen:</b> +${WK_RUHM.try} Punkte – auch wenn du verlierst.</span></li><li class="w">${ICON.gift}<span><b>Sieg ohne Video:</b> ${esc(F.pz[0][1])} · +${DT_WIN} Punkte</span></li><li class="w">${ICON.camera}<span><b>Sieg mit Video:</b> ${esc(F.pz[1][1])} · +${DT_WIN + WK_RUHM.film} Punkte</span></li></ul>
    ${F.food ? `<h3 class="wk-h">Allergie-Hinweis</h3><p class="wk-allerg">${ICON.alert}${esc(F.food)}</p>` : ''}
    ${wait ? `<p class="wk-allerg">${ICON.clock}Ausgebucht. Auf der Warteliste rückst du nach, sobald ein Platz frei wird – der Laden trägt das ein, du bekommst eine Nachricht in der Glocke.</p>` : ''}
    <p class="kk-note">Kostenlos. Preise sind Demo-Werte – der Laden legt sie fest.</p></div>`;
}
function dtForm(F, wait) {
  return `<div class="wk-sheet"><fieldset class="wk-dtf"><legend>Darf das Personal dich filmen?</legend>
    <label><input type="radio" name="dtfilm" value="ja"><span><b>${DT_FILM.ja[0]}</b><small>+${WK_RUHM.film} Punkte · höherer Preis</small></span></label>
    <label><input type="radio" name="dtfilm" value="haende"><span><b>${DT_FILM.haende[0]}</b><small>+${WK_RUHM.film} Punkte · höherer Preis</small></span></label>
    <label><input type="radio" name="dtfilm" value="nein" checked><span><b>${DT_FILM.nein[0]}</b><small>Punkte und Preis wie normal</small></span></label></fieldset>
    <p class="kk-note">Gefilmt wird nur vom Personal mit dem Laden-Handy. Unter 16 nur Hände und nur mit Okay deiner Eltern. Widerruf jederzeit an der Theke – dann wird nichts gepostet.</p>
    ${F.duo ? `<label class="wk-dtmit"><span>Gegner mitbringen? (optional)</span><input class="inp" id="dtMit" maxlength="24" autocomplete="off" placeholder="Spitzname, z. B. Sour Queen"><small>Allein? Kein Problem – wir losen dir jemanden zu.</small></label>` : ''}
    <p><b>Mit „${wait ? 'Auf die Warteliste' : 'Platz sichern'}“ bestätigst du:</b></p><ul>${F.age ? `<li>Ich bin mindestens <b>${F.age} Jahre</b> alt (Ausweis wird im Laden geprüft).</li>` : ''}${F.food ? `<li>Ich habe <b>keine Allergie oder Unverträglichkeit</b> gegen: ${esc(F.food)}.</li>` : ''}<li>Ich darf jederzeit abbrechen – Mitmachen zählt trotzdem.</li><li>Kann ich nicht, sage ich in der App ab, damit jemand nachrücken kann.</li></ul></div>`;
}
async function dtBook(f, iso) {
  const F = dtF(f); if (!F) return;
  const s = dtSlot(F, iso);
  if (s.m && s.m.st === 'ok') return dtOpenMine(s.m);
  if (s.st === 'past' || s.st === 'off') return;
  if (!user()) { toast('Melde dich kurz an – dein Platz hängt an deiner Club-Karte.', 'info'); openAuth('login', () => dtBook(f, iso)); return; }
  const wait = s.st === 'voll';
  if (!wait && dtUp().filter((x) => !x.w).length >= DT_MAX) { toast('Du hast schon ' + DT_MAX + ' Termine. Sag einen ab, damit alle drankommen.', 'info'); return; }
  if (await confirmDlg({ title: F.e + ' ' + F.n, html: dtSheet(F, iso, wait), actions: [{ k: 'y', label: wait ? 'Weiter: Warteliste' : 'Weiter: Platz sichern', cls: 'btn-p' }, { k: 'n', label: 'Später', cls: 'btn-g' }] }) !== 'y') return;
  if (await confirmDlg({ title: 'Fast geschafft', html: dtForm(F, wait), actions: [{ k: 'y', label: wait ? 'Auf die Warteliste' : 'Platz sichern', cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] }) !== 'y') return;
  const fv = ($('#cfmBody input[name=dtfilm]:checked') || {}).value, mv = ($('#dtMit') || {}).value;
  const r = dtReserve(f, iso, { film: fv, mit: mv });
  if (!r.ok) { toast(r.why, 'info'); renderChallenges(); return; }
  commit('club');
  toast(F.n + ' · ' + dtWhen(F, iso) + (r.wait ? '. Wir melden uns, wenn ein Platz frei wird.' : '. Bis dann!'), 'trophy', { label: 'In Kalender', fn: () => dtIcs(r.b.id) }, { big: F.e, kick: r.wait ? 'Auf der Warteliste' : 'Platz gesichert' });
  buzz([12, 40, 18]);
  setTimeout(() => { const b = $(`#chBody [data-dtb="${f}|${iso}"]`), li = b && b.closest('.wk-dts'); if (li) { if (!RM()) { li.classList.remove('pop'); void li.offsetWidth; li.classList.add('pop'); sparks(li, 12); } b.focus({ preventScroll: true }); } }, 80);
}
async function dtOpenMine(b) {
  const F = dtF(b.f); if (!F) return;
  const html = `<div class="wk-sheet" style="--c:${F.c}"><p class="wk-dtwhen">${ICON.cal}<span><b>${dtWhen(F, b.d, true)}</b><small>${b.w ? 'Warteliste – du rückst nach, sobald ein Platz frei wird' : 'Dein Platz ist reserviert'}</small></span></p>
    <ul class="wk-dl"><li>${ICON.camera}<span><b>Video:</b> ${DT_FILM[b.film][0]}</span></li>${b.mit ? `<li>${ICON.users}<span><b>Gegner:</b> ${esc(b.mit)}</span></li>` : ''}<li>${ICON.info}<span>Bitte 5 Minuten vorher an der Theke sein und die Club-Karte zeigen.</span></li></ul>
    <p class="kk-note">Erinnerung kommt am Vortag in die Glocke, sobald du die App öffnest. Demo · auf diesem Gerät.</p></div>`;
  const k = await confirmDlg({ title: F.e + ' ' + F.n, html, actions: [{ k: 'c', label: 'In den Kalender', cls: 'btn-p' }, { k: 'x', label: b.w ? 'Von der Warteliste nehmen' : 'Absagen', cls: 'btn-g' }, { k: 'n', label: 'Schließen', cls: 'btn-k' }] });
  if (k === 'c') return dtIcs(b.id);
  if (k !== 'x') return;
  const snap = Object.assign({}, b); dtCancel(b.id); commit('club');
  toast(b.w ? 'Von der Warteliste genommen.' : 'Abgesagt – danke, so kann jemand nachrücken.', 'info', { label: 'Rückgängig', fn: () => { if (!dtMine(snap.f, snap.d)) { S.wk.tm.push(snap); commit('club'); } } });
}
function dtHelp() {
  confirmDlg({ title: 'So funktionieren Drehtage', html: `<div class="wk-sheet"><ol class="wk-dthow"><li><b>Platz sichern.</b> Jede Woche gibt es 4 Formate von Montag bis Donnerstag. Tipp auf „Platz sichern“ – höchstens ${DT_MAX} Termine gleichzeitig.</li><li><b>Kommen.</b> 5 Minuten vorher an der Theke, Club-Karte zeigen. Das Personal erklärt die Regeln.</li><li><b>Mitmachen.</b> +${WK_RUHM.try} Punkte, egal wie es ausgeht. Sieg: Preis + ${DT_WIN} Punkte.</li><li><b>Video?</b> Du entscheidest: mit Gesicht, nur Hände oder ohne. Mit Video gibt es +${WK_RUHM.film} Punkte und den höheren Preis.</li><li><b>Kannst du nicht?</b> Sag in der App ab – dann rückt jemand von der Warteliste nach.</li></ol><p class="kk-note">${ICON.shield} Fair Play: freiwillig, Abbruch jederzeit, kein Extrem-Chili, Allergie-Check vorher. Gefilmt wird nur vom Personal.</p></div>`, actions: [{ k: 'n', label: 'Verstanden', cls: 'btn-k' }] });
}
function dtClick(e) {
  const c = (s) => e.target.closest(s); let b;
  if ((b = c('[data-dtb]'))) { const [f, iso] = b.dataset.dtb.split('|'); dtBook(f, iso); return true; }
  if ((b = c('[data-dtw]'))) { S.wk.dtw = +b.dataset.dtw; renderChallenges(); const n = $(`#chBody [data-dtw="${b.dataset.dtw}"]`); if (n) n.focus({ preventScroll: true }); announce('Woche gewechselt'); return true; }
  if (c('[data-dthelp]')) { dtHelp(); return true; }
  return false;
}
/* Ich-Seite: nächster eigener Termin (oder null) */
function dtNext() { const b = dtUp().find((x) => !x.w); return b ? { b, F: dtF(b.f) } : null; }
/* --- Theke (Händlerbereich): Drehplan der nächsten 7 Tage + offene Einträge der letzten 14 Tage --- */
function dtThekeHTML() {
  if (!S.wk || !Array.isArray(S.wk.tm)) return '';
  const t = berlin().date, days = Array.from({ length: 7 }, (_, i) => dtAdd(t, i)), who = kkMeName();
  const open = dtList().filter((b) => b.st === 'ok' && b.d < t && b.d >= dtAdd(t, -14));
  const rows = [];
  days.forEach((iso) => WK_DT.forEach((F) => { if (dtAdd(dtMon(iso), F.wd) !== iso) return; rows.push(dtSlot(F, iso)); }));
  const others = (s) => Array.from({ length: s.o }, (_, k) => WK_WARRIORS[kkH('dto:' + s.F.id + s.iso + k) % WK_WARRIORS.length]);
  const act = (b) => { const done = b.st !== 'ok'; return done ? `<span class="tk-dtok">${ICON.check}${{ da: 'Mitgemacht', won: 'Gewonnen', no: 'Nicht gekommen' }[b.st] || ''}${b.filmed ? ' · gefilmt' : ''}</span>`
    : b.w ? `<div class="oc-a"><button class="bbtn" type="button" data-dtk="${b.id}|up">${ICON.check}Nachrücken lassen</button></div>`
    : `<div class="oc-a tk-res">${b.film !== 'nein' ? `<button class="bbtn" type="button" data-dtk="${b.id}|film"${b.filmed ? ' disabled' : ''}>${ICON.camera}${b.filmed ? 'Gefilmt' : 'Gefilmt (+' + WK_RUHM.film + ')'}</button>` : ''}<button class="bbtn ok" type="button" data-dtk="${b.id}|won">${ICON.trophy}Gewonnen</button><button class="bbtn ok" type="button" data-dtk="${b.id}|da">Mitgemacht</button><button class="bbtn" type="button" data-dtk="${b.id}|no">Nicht gekommen</button></div>`; };
  const mineRow = (b, F) => `<div class="tk-dtme"><span><b>${esc(who)}</b> <small>Demo-Profil · ${DT_FILM[b.film][0]}${b.mit ? ' · Gegner: ' + esc(b.mit) : ''}${b.w ? ' · Warteliste' : ''}</small></span>${act(b)}<small class="tk-note">Preis bei Sieg: ${esc(F.pz[b.filmed ? 1 : 0][1])}</small></div>`;
  const body = rows.map((s) => { const { F, iso } = s, m = s.m;
    return `<article class="tk-dt${s.st === 'off' ? ' off' : ''}" style="--c:${F.c}"><div class="tk-rh"><span class="tk-e" aria-hidden="true">${F.e}</span><span class="tk-rt"><b>${esc(F.n)} · ${dtWhen(F, iso)}</b><small>${s.st === 'off' ? esc(s.hol) + ' · kein Dreh' : s.taken + ' von ' + F.cap + ' Plätzen belegt' + (s.o ? ' · ' + esc(others(s).join(', ')) + ' (Beispieldaten)' : '')}</small></span></div>${m ? mineRow(m, F) : ''}</article>`; }).join('');
  const old = open.map((b) => { const F = dtF(b.f); return F ? `<article class="tk-dt" style="--c:${F.c}"><div class="tk-rh"><span class="tk-e" aria-hidden="true">${F.e}</span><span class="tk-rt"><b>${esc(F.n)} · ${dtWhen(F, b.d)}</b><small>Noch nicht eingetragen</small></span></div>${mineRow(b, F)}</article>` : ''; }).join('');
  return `<section class="bcard tk-dtp"><h3>Drehplan <small>nächste 7 Tage · ${dtList().filter((b) => b.st === 'ok' && b.d >= t).length} eigene Buchung(en)</small></h3>${old}${body || '<p class="nx-empty">Keine Drehtage in den nächsten 7 Tagen.</p>'}
    <p class="tk-note">${ICON.shield}Vor dem Dreh: Alter und Allergien prüfen, Einwilligung zum Filmen kurz bestätigen lassen. Gefilmt wird nur mit dem Laden-Handy.</p></section>`;
}
