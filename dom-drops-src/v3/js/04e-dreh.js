/* ==========================================================================
   §66/§67 DREHTAGE · jede Woche 4 Formate (Mo–Do), Plätze nach Treue
   Kunde fragt an → Laden sagt zu (nach Treue: Stempel, volle Karten, Monate im Club, Erscheinen) → Zusage/Warteliste.
   Echt (ohne ?demo): Supabase-Tabelle sd_dreh über geprüfte Funktionen (sd_dreh_*), Zeilenrechte: nur eigene Daten,
   Belegung nur als Zahl, Zusagen nur mit Inhaber-Konto (is_admin). Stempel liegen in dieser Version auf dem Gerät
   und gehen „laut App“ in die Treue ein – an der Theke prüfbar.
   Vorführmodus (?demo): alles auf diesem Gerät, Anfragen anderer sind Beispieldaten.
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
const DT_MAX = 2, DT_WIN = 100, DT_DUR = 30, DT_VID = 20; /* DT_VID: Vorrang mit Video bei der Platzvergabe (gleich wie sd_dreh_auto) */
const DT_WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], DT_WDL = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
/* Feste Feier- und Sondertage ohne Dreh (gleiche Liste prüft der Server in sd_dreh_off) */
const DT_OFF = { '01-01': 'Neujahr', '05-01': 'Tag der Arbeit', '10-03': 'Tag der Deutschen Einheit', '12-24': 'Heiligabend', '12-25': '1. Weihnachtstag', '12-26': '2. Weihnachtstag', '12-31': 'Silvester' };
/* Status wie auf dem Server: [Kurzname, Erklärung für Kund:innen] */
const DT_ST = {
  angefragt: ['Angefragt', 'Wir vergeben die Plätze nach Treue und sagen dir spätestens am Vortag Bescheid.'],
  zugesagt: ['Zugesagt', 'Du bist dabei! Komm 5 Minuten früher an die Theke und zeig deine Club-Karte.'],
  warteliste: ['Warteliste', 'Diesmal waren andere schon dran. Sagt jemand ab, rückst du nach – du bekommst eine Nachricht.'],
  abgelehnt: ['Diesmal nicht', 'Alle Plätze sind vergeben. Sammel weiter Stempel – nächste Woche klappt’s bestimmt!'],
  abgesagt: ['Abgesagt', 'Du hast abgesagt.'], da: ['Mitgemacht', 'Danke fürs Mitmachen!'], gewonnen: ['Gewonnen', 'Stark – du hast gewonnen!'], nicht_da: ['Nicht gekommen', 'Du warst nicht da. Bitte sag nächstes Mal vorher ab.']
};
const DT_OPEN = ['angefragt', 'zugesagt', 'warteliste'];
const DT = { cnt: {}, treue: null, at: 0, busy: null, err: '', adm: null, admAt: 0, admBusy: null };
const dtLive = () => typeof REAL !== 'undefined' && REAL && SB.on;
const dtAdd = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const dtMon = (iso) => dtAdd(iso, -((new Date(iso + 'T12:00:00Z').getUTCDay() + 6) % 7));
const dtDay = (iso) => +iso.slice(8) + '.' + +iso.slice(5, 7) + '.';
const dtHm = (m) => String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const dtF = (id) => WK_DT.find((F) => F.id === id);
const dtWhen = (F, iso, long) => (long ? DT_WDL : DT_WD)[F.wd] + ' ' + dtDay(iso) + ', ' + dtHm(F.h) + ' Uhr';
const dtList = () => (S.wk && Array.isArray(S.wk.tm) ? S.wk.tm : []);
const dtMine = (f, iso) => dtList().find((x) => x.f === f && x.d === iso && x.st !== 'abgesagt');
const dtWdOk = (F, iso) => new Date(iso + 'T12:00:00Z').getUTCDay() === (F.wd + 1) % 7;
function dtPast(F, iso, end) { const b = berlin(); return iso < b.date || (iso === b.date && b.min >= F.h + (end ? DT_DUR : 0)); }
/* Treue – gleiche Formel wie sd_dreh_treue auf dem Server */
function dtTreueLocal() {
  const st = wkStats(), L = dtList(), da = L.filter((x) => x.st === 'da' || x.st === 'gewonnen').length, nd = L.filter((x) => x.st === 'nicht_da').length;
  const s = Math.min(12, st.stamps || 0), c = Math.min(200, st.cards || 0);
  return { score: Math.max(0, s * 10 + c * 60 + da * 15 - nd * 30), stamps: s, cards: c, months: 0, da, nicht_da: nd };
}
const dtTreue = () => (dtLive() && DT.treue ? Object.assign({}, DT.treue, { stamps: Math.min(12, wkStats().stamps || 0), cards: Math.min(200, wkStats().cards || 0), score: DT.treue.score - DT.treue.stamps * 10 - DT.treue.cards * 60 + Math.min(12, wkStats().stamps || 0) * 10 + Math.min(200, wkStats().cards || 0) * 60 }) : dtTreueLocal());
/* Belegung: echt vom Server (null = lädt), Vorführung aus Beispieldaten + eigener Anfrage */
function dtCount(F, iso) {
  const m = dtMine(F.id, iso);
  if (dtLive()) return DT.cnt[F.id + '|' + iso] || null;
  const h = kkH('dt:' + F.id + ':' + iso) >>> 0, ok = Math.min(F.cap - 1, h % F.cap), req = (h >>> 3) % (F.cap + 3);
  return { cap: F.cap, ok: ok + (m && ['zugesagt', 'da', 'gewonnen'].includes(m.st) ? 1 : 0), req: req + (m && (m.st === 'angefragt' || m.st === 'warteliste') ? 1 : 0) };
}
function dtSlot(F, iso) {
  const hol = DT_OFF[iso.slice(5)] || '', m = dtMine(F.id, iso), past = dtPast(F, iso), c = dtCount(F, iso);
  const st = hol ? 'off' : m && !past ? 'mine' : past ? 'past' : 'open';
  return { F, iso, c, st, hol, m };
}
/* Woche 0 = diese Woche, solange noch ein Dreh offen ist, sonst die nächste */
function dtWeek(off = 0) {
  let w = dtMon(berlin().date);
  if (!WK_DT.some((F) => { const d = dtAdd(w, F.wd); return !DT_OFF[d.slice(5)] && !dtPast(F, d); })) w = dtAdd(w, 7);
  return dtAdd(w, 7 * off);
}
const dtUp = () => dtList().filter((x) => { const F = dtF(x.f); return F && DT_OPEN.includes(x.st) && !dtPast(F, x.d, true); }).sort((a, b) => (a.d + dtF(a.f).h).localeCompare(b.d + dtF(b.f).h));
/* Punkte aus Ergebnissen (einmalig je Termin über ref) */
function dtApply(b) {
  const F = dtF(b.f), ref = 'dt:' + b.id; if (!F) return 0; let p = 0;
  if (b.st === 'da' || b.st === 'gewonnen') p += wkAdd(WK_RUHM.try, 'Drehtag mitgemacht · ' + F.n, 'try', ref) ? WK_RUHM.try : 0;
  if (b.st === 'gewonnen') p += wkAdd(DT_WIN, 'Drehtag gewonnen · ' + F.n, 'win', ref) ? DT_WIN : 0;
  if (b.filmed) p += wkAdd(WK_RUHM.film, 'Gefilmt · Drehtag ' + F.n, 'film', ref) ? WK_RUHM.film : 0;
  return p;
}
/* Nachricht bei Statuswechsel (Glocke) */
function dtTell(b, prev) {
  const F = dtF(b.f); if (!F || b.st === prev) return;
  const W = dtWhen(F, b.d);
  if (b.st === 'zugesagt') inboxAdd('Du bist dabei: ' + F.n + ' · ' + W + '. Komm 5 Minuten früher an die Theke.', 'cal', { big: F.e, kick: 'Zusage!' });
  else if (b.st === 'warteliste') inboxAdd(F.n + ' · ' + W + ': Diesmal waren andere schon dran. Sagt jemand ab, rückst du nach.', 'cal', { big: F.e, kick: 'Warteliste' });
  else if (b.st === 'abgelehnt') inboxAdd(F.n + ' · ' + W + ': Leider sind alle Plätze vergeben. Sammel weiter Stempel – nächste Woche klappt’s bestimmt!', 'cal', { big: F.e, kick: 'Diesmal nicht' });
  else if (b.st === 'gewonnen') inboxAdd('Gewonnen beim ' + F.n + '! +' + (WK_RUHM.try + DT_WIN) + ' Punkte – deinen Preis bekommst du an der Theke.', 'trophy', { big: F.e, kick: 'Sieg!' });
  else if (b.st === 'da') inboxAdd('Danke fürs Mitmachen beim ' + F.n + '! +' + WK_RUHM.try + ' Punkte.', 'trophy', { big: F.e, kick: 'Mitgemacht' });
}
/* --- Server (nur echt) --- */
const dtRange = () => [dtWeek(0), dtAdd(dtWeek(1), 6)];
function dtSync(force) {
  if (!dtLive() || !S.wk) return Promise.resolve(false);
  if (DT.busy) return DT.busy;
  if (!force && Date.now() - DT.at < 20000) return Promise.resolve(false);
  const [a, z] = dtRange();
  DT.busy = Promise.all([SB.rpc('sd_dreh_mine'), SB.rpc('sd_dreh_slots', { p_from: a, p_to: z })]).then(([mine, slots]) => {
    const old = new Map(dtList().map((x) => [x.id, x]));
    S.wk.tm = (mine && mine.rows || []).filter((r) => dtF(r.fmt)).map((r) => { const o = old.get(r.id) || {}; return { id: r.id, f: r.fmt, d: r.day, st: r.status, film: !!r.film, filmed: !!r.filmed, mit: r.mit || '', t: Date.parse(r.at) || Date.now(), rem: o.rem || 0 }; });
    DT.treue = mine && mine.treue || null; DT.cnt = {};
    (slots || []).forEach((x) => { DT.cnt[x.fmt + '|' + x.day] = { cap: x.cap, ok: x.ok, req: x.req }; });
    S.wk.tm.forEach((b) => { const o = old.get(b.id); if (o && o.st !== b.st) dtTell(b, o.st); dtApply(b); });
    DT.at = Date.now(); DT.err = ''; DT.busy = null; commit('club'); return true;
  }, (e) => { DT.busy = null; DT.at = Date.now(); DT.err = (e && e.message) || 'Keine Verbindung.'; if (Pager.cur() === 3) renderChallenges(); return false; });
  return DT.busy;
}
/* Anfrage stellen: echt über sd_dreh_request, Vorführung lokal (gleiche Regeln) */
function dtCheck(F, iso) {
  if (!F || !/^\d{4}-\d\d-\d\d$/.test(iso)) return 'Dieses Format gibt es gerade nicht.';
  if (!dtWdOk(F, iso)) return 'An diesem Tag gibt es dieses Format nicht.';
  if (DT_OFF[iso.slice(5)]) return 'Kein Dreh: ' + DT_OFF[iso.slice(5)];
  if (dtPast(F, iso)) return 'Der Termin ist schon vorbei.';
  if (iso > dtAdd(berlin().date, 21)) return 'Anfragen gehen höchstens 3 Wochen im Voraus.';
  if (dtMine(F.id, iso)) return 'Du hast für diesen Termin schon angefragt.';
  if (dtUp().length >= DT_MAX) return 'Du hast schon ' + DT_MAX + ' offene Termine. Sag einen ab, damit alle drankommen.';
  return '';
}
function dtReserve(f, iso, o = {}) {
  const F = dtF(f), why = dtCheck(F, iso); if (why) return { ok: false, why };
  const c = dtCount(F, iso), st = c && c.ok >= F.cap ? 'warteliste' : 'angefragt';
  const b = { id: 'dt' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), f, d: iso, t: Date.now(), film: !!o.film, mit: String(o.mit || '').trim().slice(0, 24), st, filmed: false };
  S.wk.tm.push(b); S.wk.tm = S.wk.tm.slice(-60);
  notify('Drehtag-Anfrage · ' + F.n, meName() + ' · ' + dtWhen(F, iso) + ' · ' + (b.film ? 'mit Video' : 'ohne Video') + ' · Treue ' + dtTreue().score, 'cal', 'ch', 'n-' + b.id);
  return { ok: true, b, st };
}
async function dtRequest(f, iso, o) {
  if (!dtLive()) return dtReserve(f, iso, o);
  const F = dtF(f), why = dtCheck(F, iso); if (why) return { ok: false, why };
  const t = dtTreueLocal();
  try {
    const r = await SB.rpc('sd_dreh_request', { p_fmt: f, p_day: iso, p_film: !!o.film, p_mit: String(o.mit || '').trim().slice(0, 24) || null, p_stamps: t.stamps, p_cards: t.cards });
    if (!r || !r.ok) return { ok: false, why: (r && r.reason) || 'Das hat nicht geklappt. Bitte versuch es nochmal.' };
    const b = { id: r.id, f, d: iso, st: r.status, film: !!o.film, filmed: false, mit: String(o.mit || '').trim().slice(0, 24), t: Date.now() };
    S.wk.tm = dtList().filter((x) => !(x.f === f && x.d === iso)).concat(b); DT.treue = r.treue || DT.treue;
    dtSync(true); return { ok: true, b, st: r.status };
  } catch (e) { return { ok: false, why: e.message }; }
}
async function dtWithdraw(b) {
  if (dtLive()) {
    try { const r = await SB.rpc('sd_dreh_cancel', { p_id: b.id }); if (!r || !r.ok) return 'Absagen ging nicht – der Termin ist vielleicht schon vorbei.'; }
    catch (e) { return e.message; }
    b.st = 'abgesagt'; dtSync(true); return '';
  }
  const i = dtList().findIndex((x) => x.id === b.id); if (i > -1) S.wk.tm.splice(i, 1); return '';
}
const dtCancel = (id) => { const i = dtList().findIndex((x) => x.id === id); if (i < 0) return false; S.wk.tm.splice(i, 1); return true; };
/* Vorführung: Theke entscheidet lokal (gleiche Status wie der Server). Gibt Meldung oder null zurück */
function dtLocalSet(id, a) {
  const b = dtList().find((x) => x.id === id), F = b && dtF(b.f); if (!F) return null;
  const who = kkMeName(), prev = b.st;
  if (a === 'film') { if (!b.film || b.filmed) return null; b.filmed = true; dtApply(b); return 'Gefilmt · +' + WK_RUHM.film + ' Punkte für ' + who; }
  if (!DT_ST[a] || a === 'abgesagt' || a === prev) return null;
  if (prev === 'gewonnen') return null;
  if (a === 'zugesagt') { const c = dtCount(F, b.d); if (c && c.ok >= F.cap) return 'Alle Plätze sind schon vergeben.'; }
  b.st = a; dtTell(b, prev); const p = dtApply(b);
  if (a === 'gewonnen') {
    const pz = F.pz[b.filmed ? 1 : 0], ok = wkBud().left >= pz[0];
    if (ok) { S.kk.rw.unshift({ id: kkCode(), r: 'ch3', t: Date.now(), st: 'open', title: pz[1] + ' · ' + F.n, val: pz[0] }); S.wk.bud.push({ t: Date.now(), c: pz[0], k: 'win', pz: 'dt', ref: 'dt:' + b.id }); }
    addLog('Drehtag ' + F.n + ': ' + who + ' gewinnt' + (ok ? ' · ' + pz[1] : ' · Topf leer, nur Punkte'), 'Theke');
    return who + ' gewinnt · +' + p + ' Punkte' + (ok ? ' · ' + pz[1] : ' · Topf leer, kein Preis');
  }
  addLog('Drehtag ' + F.n + ': ' + who + ' → ' + DT_ST[a][0], 'Theke');
  return who + ' → ' + DT_ST[a][0] + (p ? ' · +' + p + ' Punkte' : '');
}
const dtTheke = dtLocalSet;
/* Erinnerung in der Glocke für zugesagte Termine: am Vortag und am Tag selbst (einmal je Termin) */
function dtRemind() {
  if (!S.wk || !Array.isArray(S.wk.tm)) return;
  const t = berlin().date, tm = dtAdd(t, 1); let ch = false;
  dtUp().forEach((b) => { const F = dtF(b.f); if (b.st !== 'zugesagt' || (b.d !== t && b.d !== tm)) return; const k = b.d === t ? 2 : 1; if ((b.rem || 0) >= k) return; b.rem = k; ch = true; inboxAdd((k === 2 ? 'Heute ' : 'Morgen ') + dtHm(F.h) + ' Uhr: ' + F.n + '. Komm 5 Minuten früher – absagen geht in der App.', 'cal', { big: F.e, kick: 'Erinnerung' }); });
  if (ch) save();
}
/* Kalender-Datei (.ics) – nur für zugesagte Termine */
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
const dtPill = (st) => `<span class="wk-dtpill s-${st}">${DT_ST[st] ? DT_ST[st][0] : ''}</span>`;
function dtHTML() {
  if (!S.wk || !Array.isArray(S.wk.tm)) return '';
  setTimeout(dtRemind, 0); if (dtLive()) setTimeout(() => dtSync(false), 0);
  const live = dtLive(), off = S.wk.dtw ? 1 : 0, w = dtWeek(off), L = WK_DT.map((F) => dtSlot(F, dtAdd(w, F.wd))), up = dtUp(), cur = dtMon(berlin().date), tr = dtTreue();
  const wl = (o) => { const a = dtWeek(o); return [a === cur ? 'Diese Woche' : a === dtAdd(cur, 7) ? 'Nächste Woche' : 'Woche danach', dtDay(a) + '–' + dtDay(dtAdd(a, 3))]; };
  const dem = (s) => { const c = s.c; if (s.st === 'off') return `<em>${esc(s.hol)} · kein Dreh</em>`; if (s.st === 'past') return '<em>Vorbei</em>';
    if (!c) return `<em class="ld">${live && DT.err ? 'Gerade keine Verbindung' : 'Lädt …'}</em>`;
    const free = Math.max(0, c.cap - c.ok), hot = c.req + c.ok > c.cap;
    return `<em>${free ? c.ok + ' von ' + c.cap + ' Plätzen vergeben' : 'Alle ' + c.cap + ' Plätze vergeben'}${c.req ? ' · ' + c.req + (c.req === 1 ? ' Anfrage' : ' Anfragen') : ''}</em>${hot ? '<b class="wk-dthot">Sehr gefragt</b>' : ''}`; };
  const row = (s, i) => { const { F, iso, st, m } = s, dis = st === 'past' || st === 'off';
    const lab = st === 'mine' ? DT_ST[m.st][0] : dis ? (st === 'off' ? 'Kein Dreh' : 'Vorbei') : 'Anfragen';
    return `<li class="wk-dts s-${st}${m ? ' m-' + m.st : ''}" style="--c:${F.c};--i:${i}"><span class="wk-dtd"><b>${DT_WD[F.wd]}</b><small>${dtDay(iso)}</small></span><span class="wk-dte" aria-hidden="true">${F.e}</span>
      <span class="wk-dti"><b>${esc(F.n)}</b><small>${dtHm(F.h)} Uhr · ${esc(F.k)}${F.age ? ' · ab ' + F.age : ''}</small><span class="wk-dtp">${dem(s)}</span></span>
      <button type="button" class="btn btn-sm ${st === 'open' ? 'btn-y' : st === 'mine' ? 'btn-k' : 'btn-g'}" data-dtb="${F.id}|${iso}"${dis ? ' disabled' : ''} aria-label="${esc(F.n)}, ${dtWhen(F, iso, true)}: ${lab}">${st === 'mine' ? (m.st === 'zugesagt' ? ICON.check : ICON.clock) : st === 'open' ? ICON.flame : ''}${lab}</button></li>`; };
  const mine = up.length ? `<div class="wk-dtm"><b>Deine Anfragen</b><ul>${up.map((b) => { const F = dtF(b.f); return `<li><button type="button" data-dtb="${F.id}|${b.d}" style="--c:${F.c}"><span aria-hidden="true">${F.e}</span><span><b>${esc(F.n)} ${dtPill(b.st)}</b><small>${dtWhen(F, b.d)} · ${b.film ? 'mit Video' : 'ohne Video'}</small></span>${ICON.chevR}</button></li>`; }).join('')}</ul></div>`
    : `<p class="wk-dtm0">${ICON.info}<span>Noch keine Anfrage. Mitmachen bringt <b>+${WK_RUHM.try} Punkte</b> – auch wenn du verlierst.</span></p>`;
  return `<section class="wk-dt" aria-labelledby="wkDtH"><div class="wk-dth"><span class="wk-dtic" aria-hidden="true">${ICON.camera}</span><span><small>Drehtage · jede Woche neu</small><h3 id="wkDtH">Mach mit bei unseren Drehs</h3></span><button type="button" class="wk-q" data-dthelp aria-label="Wie funktionieren Drehtage?">?</button></div>
    <div class="wk-dtt"><p><span aria-hidden="true">🙌</span><span><b>Gerade wollen sehr viele mitmachen!</b> Darum vergeben wir die Plätze nach Treue: Wer öfter bei uns einkauft und Stempel sammelt, kommt zuerst dran. Du bekommst spätestens am Vortag Bescheid.</span></p>
      <button type="button" class="wk-dtts" data-dttreue aria-label="Deine Treue: ${tr.score} Punkte. So wird sie berechnet"><small>Deine Treue</small><b>${tr.score}</b><i aria-hidden="true">?</i></button></div>
    <div class="wk-dtw" role="group" aria-label="Woche wählen">${[0, 1].map((o) => { const x = wl(o); return `<button type="button" data-dtw="${o}" aria-pressed="${off === o}"><b>${x[0]}</b><small>${x[1]}</small></button>`; }).join('')}</div>
    <ol class="wk-dtl">${L.map(row).join('')}</ol>${mine}
    ${live && DT.err ? `<p class="wk-dterr">${ICON.alert}<span>${esc(DT.err)}</span><button type="button" class="btn btn-sm btn-g" data-dtre>Nochmal laden</button></p>` : ''}
    <p class="kk-note">${live ? 'Live: Anfragen gehen direkt an den Laden. Stempel zählen so, wie sie in deiner App stehen – an der Theke wird das geprüft.' : 'Demo · auf diesem Gerät: Anfragen anderer sind Beispieldaten.'} Zeiten und Preise legt der Laden fest.</p></section>`;
}
function dtSheet(F, iso) {
  return `<div class="wk-sheet" style="--c:${F.c}"><p class="wk-dtwhen">${ICON.cal}<span><b>${dtWhen(F, iso, true)}</b><small>ca. ${DT_DUR} Min. · ${esc(S.settings.name)} · kostenlos</small></span></p>
    <p>${esc(F.k)}.</p><h3 class="wk-h">Ablauf</h3><ul>${F.r.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3 class="wk-h">Das bekommst du</h3><ul class="wk-dl"><li class="w">${ICON.trophy}<span><b>Mitmachen:</b> +${WK_RUHM.try} Punkte – auch wenn du verlierst.</span></li></ul><div class="wk-dtpz"><div class="big"><span class="wk-dtpzk">🎥 Mit Video · großer Preis</span><b>${esc(F.pz[1][1])}</b><small>+${DT_WIN + WK_RUHM.film} Punkte · Vorrang bei der Platzvergabe</small></div><div><span class="wk-dtpzk">Ohne Video</span><b>${esc(F.pz[0][1])}</b><small>+${DT_WIN} Punkte</small></div></div>
    ${F.food ? `<h3 class="wk-h">Allergie-Hinweis</h3><p class="wk-allerg">${ICON.alert}${esc(F.food)}</p>` : ''}
    <p class="wk-dtfair">🙌 <span><b>So vergeben wir die Plätze:</b> nach Treue – Stempel, volle Karten und wie oft du schon dabei warst. <b>Mit Video gibt’s +${DT_VID} Vorrang.</b> Deine Treue gerade: <b>${dtTreue().score}</b>.</span></p></div>`;
}
function dtForm(F, again) {
  return `<div class="wk-sheet wk-dtfw" style="--c:${F.c}">${again ? `<p class="wk-dtagain" role="alert">${ICON.info}Wähl kurz aus: mit oder ohne Video?</p>` : ''}<fieldset class="wk-dtf"><legend>Wie willst du antreten?</legend>
    <label class="wk-dtv"><input type="radio" name="dtfilm" value="1"><span class="wk-dtvb">🏆 Großer Preis + Vorrang</span><span class="wk-dtfi" aria-hidden="true">🎥</span><b>Mit Video</b>
      <span class="wk-dtvp"><s>${esc(F.pz[0][1])}</s><strong>${esc(F.pz[1][1])}</strong></span>
      <span class="wk-dtvl"><span>⚡ <b>+${DT_VID} Vorrang</b> bei der Platzvergabe – du kommst eher dran</span><span>⭐ <b>+${WK_RUHM.film} Punkte</b> extra, auch wenn du verlierst</span><span>📲 Dein Auftritt auf unserem Kanal</span></span></label>
    <label class="wk-dtn"><input type="radio" name="dtfilm" value="0"><span class="wk-dtfi" aria-hidden="true">🙈</span><span class="wk-dtnt"><b>Ohne Video</b><small>Du spielst trotzdem mit · Preis: ${esc(F.pz[0][1])}</small></span>
      <span class="wk-dtloss" aria-live="polite">Du verpasst: <b>${esc(F.pz[1][1])}</b>, ${WK_RUHM.film} Punkte und ${DT_VID} Vorrang – wer mit Video anfragt, zieht bei der Platzvergabe an dir vorbei.</span></label></fieldset>
    <p class="kk-note">Gefilmt wird nur vom Personal mit dem Laden-Handy. Unter 16 sind nur deine Hände im Bild – und nur mit Okay deiner Eltern. Du kannst jederzeit an der Theke widerrufen, dann wird nichts gepostet.</p>
    ${F.duo ? `<label class="wk-dtmit"><span>Gegner mitbringen? (optional)</span><input class="inp" id="dtMit" maxlength="24" autocomplete="off" placeholder="Spitzname, z. B. Sour Queen"><small>Allein? Kein Problem – wir losen dir jemanden zu.</small></label>` : ''}
    <p><b>Mit „Anfrage senden“ bestätigst du:</b></p><ul>${F.age ? `<li>Ich bin mindestens <b>${F.age} Jahre</b> alt (Ausweis wird im Laden geprüft).</li>` : ''}${F.food ? `<li>Ich habe <b>keine Allergie oder Unverträglichkeit</b> gegen: ${esc(F.food)}.</li>` : ''}<li>Ich darf jederzeit abbrechen – Mitmachen zählt trotzdem.</li><li>Kann ich nicht, sage ich in der App ab, damit jemand nachrücken kann.</li></ul></div>`;
}
/* Juice bei der Video-Wahl: Mit Video = Preis-Sprung + Funken, Ohne = großer Preis zerbröselt */
document.addEventListener('change', (e) => {
  const i = e.target; if (!i || i.name !== 'dtfilm') return;
  const w = i.closest('.wk-dtfw'); if (!w) return; const v = i.value === '1';
  w.classList.toggle('pick-v', v); w.classList.toggle('pick-n', !v);
  const card = i.closest('label'); if (RM()) return;
  card.classList.remove('juice'); void card.offsetWidth; card.classList.add('juice');
  if (v) { sparks(card, 18); buzz([10, 30, 22]); } else buzz(30);
});
async function dtBook(f, iso) {
  const F = dtF(f); if (!F) return;
  const s = dtSlot(F, iso);
  if (s.m) return dtOpenMine(s.m);
  if (s.st !== 'open') return;
  if (!user()) { toast('Melde dich kurz an – deine Anfrage hängt an deiner Club-Karte.', 'info'); openAuth('login', () => dtBook(f, iso)); return; }
  const why = dtCheck(F, iso); if (why) { toast(why, 'info'); return; }
  if (await confirmDlg({ title: F.e + ' ' + F.n, html: dtSheet(F, iso), actions: [{ k: 'y', label: 'Weiter', cls: 'btn-p' }, { k: 'n', label: 'Später', cls: 'btn-g' }] }) !== 'y') return;
  let ch = null, mv = '';
  for (let k = 0; k < 3 && !ch; k++) {
    if (await confirmDlg({ title: 'Fast geschafft', html: dtForm(F, k > 0), actions: [{ k: 'y', label: 'Anfrage senden', cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] }) !== 'y') return;
    ch = $('#cfmBody input[name=dtfilm]:checked'); mv = ($('#dtMit') || {}).value;
  }
  if (!ch) return;
  const fv = ch.value === '1';
  const r = await dtRequest(f, iso, { film: fv, mit: mv });
  if (!r.ok) { toast(r.why, 'info'); renderChallenges(); return; }
  commit('club');
  toast(F.n + ' · ' + dtWhen(F, iso) + (fv ? ' · mit Video: großer Preis + Vorrang' : '') + (r.st === 'warteliste' ? '. Alle Plätze sind schon vergeben – du stehst auf der Warteliste.' : '. Wir sagen dir spätestens am Vortag Bescheid.'), 'trophy', null, { big: F.e, kick: r.st === 'warteliste' ? 'Auf der Warteliste' : 'Anfrage gesendet' });
  buzz([12, 40, 18]);
  setTimeout(() => { const b = $(`#chBody [data-dtb="${f}|${iso}"]`), li = b && b.closest('.wk-dts'); if (li) { if (!RM()) { li.classList.remove('pop'); void li.offsetWidth; li.classList.add('pop'); sparks(li, 12); } b.focus({ preventScroll: true }); } }, 80);
}
async function dtOpenMine(b) {
  const F = dtF(b.f); if (!F) return;
  const open = DT_OPEN.includes(b.st) && !dtPast(F, b.d, true);
  const html = `<div class="wk-sheet" style="--c:${F.c}"><p class="wk-dtwhen">${ICON.cal}<span><b>${dtWhen(F, b.d, true)}</b><small>${dtPill(b.st)}</small></span></p>
    <p class="wk-dtstx">${esc(DT_ST[b.st][1])}</p>
    <ul class="wk-dl"><li>${ICON.camera}<span><b>Video:</b> ${b.film ? 'Mit Video' : 'Ohne Video'}</span></li>${b.mit ? `<li>${ICON.users}<span><b>Gegner:</b> ${esc(b.mit)}</span></li>` : ''}<li>${ICON.heart}<span><b>Deine Treue:</b> ${dtTreue().score} – Stempel und volle Karten bringen dich nach vorn.</span></li></ul></div>`;
  const acts = [];
  if (b.st === 'zugesagt' && open) acts.push({ k: 'c', label: 'In den Kalender', cls: 'btn-p' });
  if (open) acts.push({ k: 'x', label: b.st === 'zugesagt' ? 'Absagen' : 'Anfrage zurückziehen', cls: 'btn-g' });
  acts.push({ k: 'n', label: 'Schließen', cls: 'btn-k' });
  const k = await confirmDlg({ title: F.e + ' ' + F.n, html, actions: acts });
  if (k === 'c') return dtIcs(b.id);
  if (k !== 'x') return;
  const err = await dtWithdraw(b); if (err) { toast(err, 'info'); return; }
  commit('club'); toast(b.st === 'zugesagt' ? 'Abgesagt – danke! So kann jemand von der Warteliste nachrücken.' : 'Anfrage zurückgezogen.', 'info');
}
function dtHelp() {
  confirmDlg({ title: 'So funktionieren Drehtage', html: `<div class="wk-sheet"><ol class="wk-dthow"><li><b>Anfragen.</b> Jede Woche gibt es 4 Formate von Montag bis Donnerstag. Tipp auf „Anfragen“ – höchstens ${DT_MAX} offene Anfragen gleichzeitig.</li><li><b>Zusage nach Treue.</b> Weil gerade sehr viele mitmachen wollen, bekommen die treuesten Club-Mitglieder die Plätze zuerst. Du erfährst es spätestens am Vortag in der Glocke.</li><li><b>Kommen.</b> 5 Minuten vorher an der Theke, Club-Karte zeigen. Das Personal erklärt die Regeln.</li><li><b>Mit Video = Vorrang.</b> Wer mit Video anfragt, bekommt +${DT_VID} bei der Platzvergabe und spielt um den großen Preis.</li><li><b>Mitmachen.</b> +${WK_RUHM.try} Punkte, egal wie es ausgeht. Sieg: Preis + ${DT_WIN} Punkte.</li><li><b>Mit oder ohne Video?</b> Du entscheidest. Mit Video gibt es +${WK_RUHM.film} Punkte und den größeren Preis.</li><li><b>Kannst du nicht?</b> Sag in der App ab – dann rückt jemand nach.</li></ol><p class="kk-note">${ICON.shield} Fair Play: freiwillig, Abbruch jederzeit, kein Extrem-Chili, Allergie-Check vorher. Gefilmt wird nur vom Personal.</p></div>`, actions: [{ k: 'n', label: 'Verstanden', cls: 'btn-k' }] });
}
function dtTreueInfo() {
  const t = dtTreue(), r = (l, v, p) => `<tr><th scope="row">${l}</th><td>${v}</td><td>${p >= 0 ? '+' : '−'}${Math.abs(p)}</td></tr>`;
  confirmDlg({ title: 'Deine Treue: ' + t.score, html: `<div class="wk-sheet"><p>Je höher deine Treue, desto eher bekommst du einen Platz. So setzt sie sich zusammen:</p>
    <table class="wk-dttb"><tbody>${r('Stempel auf der Karte', t.stamps + ' × 10', t.stamps * 10)}${r('Volle Stempelkarten', t.cards + ' × 60', t.cards * 60)}${r('Monate im Club', (t.months || 0) + ' × 5', (t.months || 0) * 5)}${r('Bei Drehtagen dabei', t.da + ' × 15', t.da * 15)}${t.nicht_da ? r('Nicht gekommen', t.nicht_da + ' × 30', -t.nicht_da * 30) : ''}</tbody><tfoot><tr><th scope="row">Treue</th><td></td><td>${t.score}</td></tr></tfoot></table>
    <p class="wk-dtfair">🎥 <span><b>Mit Video anfragen = +${DT_VID} Vorrang</b> bei der Platzvergabe, dazu der große Preis.</span></p><p class="kk-note">Tipp: Bei jedem Einkauf ab ${eur(S.settings.stampMin)} gibt’s einen Stempel – zeig dazu deine Club-Karte. Kannst du nicht, sag rechtzeitig ab: Nicht-Erscheinen kostet Treue.</p></div>`, actions: [{ k: 'n', label: 'Verstanden', cls: 'btn-k' }] });
}
function dtClick(e) {
  const c = (s) => e.target.closest(s); let b;
  if ((b = c('[data-dtb]'))) { const [f, iso] = b.dataset.dtb.split('|'); dtBook(f, iso); return true; }
  if ((b = c('[data-dtw]'))) { S.wk.dtw = +b.dataset.dtw; renderChallenges(); const n = $(`#chBody [data-dtw="${b.dataset.dtw}"]`); if (n) n.focus({ preventScroll: true }); announce('Woche gewechselt'); return true; }
  if (c('[data-dthelp]')) { dtHelp(); return true; }
  if (c('[data-dttreue]')) { dtTreueInfo(); return true; }
  if (c('[data-dtre]')) { DT.err = ''; renderChallenges(); dtSync(true); return true; }
  return false;
}
/* Ich-Seite: nächster eigener Termin (zugesagt vor angefragt) */
function dtNext() { const L = dtUp(), b = L.find((x) => x.st === 'zugesagt') || L.find((x) => x.st === 'angefragt'); return b ? { b, F: dtF(b.f) } : null; }
/* --- Theke (Händlerbereich) --- echt: sd_dreh_admin (nur Inhaber-Konto) · Vorführung: eigene Anfrage + Beispieldaten */
function dtAdmLoad(force) {
  if (!dtLive()) return Promise.resolve(false);
  if (DT.admBusy) return DT.admBusy;
  if (!force && Date.now() - DT.admAt < 15000) return Promise.resolve(false);
  const t = berlin().date;
  DT.admBusy = SB.rpc('sd_dreh_admin', { p_from: dtAdd(t, -14), p_to: dtAdd(t, 14) }).then((rows) => { DT.adm = { rows: rows || [] }; }, (e) => { DT.adm = { rows: [], err: /forbidden/i.test(e.message) || e.status === 400 ? 'forbidden' : e.message }; })
    .then(() => { DT.admAt = Date.now(); DT.admBusy = null; const el = $('#tkDt'); if (el) el.innerHTML = dtThekeInner(); return true; });
  return DT.admBusy;
}
function dtDemoRows() {
  const t = berlin().date, rows = [];
  for (let i = 0; i < 7; i++) {
    const iso = dtAdd(t, i); WK_DT.forEach((F) => {
      if (!dtWdOk(F, iso) || DT_OFF[iso.slice(5)]) return;
      const c = dtCount(F, iso), m = dtMine(F.id, iso), n = Math.max(0, c.ok + c.req - (m ? 1 : 0));
      for (let k = 0; k < n; k++) { const h = kkH('dto:' + F.id + iso + k) >>> 0, nm = WK_WARRIORS[h % WK_WARRIORS.length], st = h % 7, ca = h % 3;
        rows.push({ id: 'ex' + k + F.id + iso, fmt: F.id, day: iso, status: k < c.ok - (m && ['zugesagt', 'da', 'gewonnen'].includes(m.st) ? 1 : 0) ? 'zugesagt' : 'angefragt', film: !!(h & 1), filmed: false, name: nm, card: '—', treue: { score: st * 10 + ca * 60 + (h % 4) * 5, stamps: st, cards: ca, months: h % 4, da: 0, nicht_da: 0 }, ex: true }); }
    });
  }
  dtList().filter((b) => b.st !== 'abgesagt' && b.d >= dtAdd(t, -14) && b.d <= dtAdd(t, 14)).forEach((b) => rows.push({ id: b.id, fmt: b.f, day: b.d, status: b.st, film: b.film, filmed: b.filmed, mit: b.mit, name: kkMeName() + ' (Demo-Profil)', card: me().no, treue: dtTreueLocal() }));
  return rows;
}
const DT_ACT = { angefragt: [['zugesagt', 'Zusagen', 'ok'], ['warteliste', 'Warteliste', ''], ['abgelehnt', 'Absagen', '']], warteliste: [['zugesagt', 'Zusagen', 'ok'], ['abgelehnt', 'Absagen', '']], abgelehnt: [['zugesagt', 'Doch zusagen', '']],
  zugesagt: [['gewonnen', 'Gewonnen', 'ok'], ['da', 'Mitgemacht', 'ok'], ['nicht_da', 'Nicht gekommen', ''], ['warteliste', 'Zurück auf Warteliste', '']], da: [['gewonnen', 'Doch gewonnen', 'ok']], nicht_da: [['da', 'War doch da', '']] };
function dtThekeInner() {
  const live = dtLive();
  if (live && !DT.adm) { dtAdmLoad(false); return '<h3>Drehtage <small>lädt …</small></h3><p class="nx-empty">Anfragen werden geladen …</p>'; }
  if (live && DT.adm.err === 'forbidden') return `<h3>Drehtage <small>Live-Anfragen</small></h3><p class="tk-note">${ICON.lock}Die echten Anfragen sieht nur das Inhaber-Konto. Melde dich in der App mit dem Inhaber-Konto an und schalte es einmalig mit dem Einrichtungs-Code frei.</p>
    <form class="tk-dtclaim" data-dtclaimf autocomplete="off"><label>Einrichtungs-Code<input class="b-inp" name="code" autocomplete="one-time-code" maxlength="64"></label><button class="bbtn pri" type="submit">${ICON.unlock}Inhaber-Konto freischalten</button></form>`;
  if (live && DT.adm.err) return `<h3>Drehtage</h3><p class="tk-note">${ICON.alert}${esc(DT.adm.err)}</p><button class="bbtn" type="button" data-dtkre>${ICON.refresh}Nochmal laden</button>`;
  const t = berlin().date, rows = live ? DT.adm.rows : dtDemoRows(), G = new Map();
  rows.forEach((r) => { const k = r.day + '|' + r.fmt; if (!G.has(k)) G.set(k, []); G.get(k).push(r); });
  for (let i = 0; i < 7; i++) { const iso = dtAdd(t, i); WK_DT.forEach((F) => { if (dtWdOk(F, iso) && !DT_OFF[iso.slice(5)] && !G.has(iso + '|' + F.id)) G.set(iso + '|' + F.id, []); }); }
  const keys = [...G.keys()].filter((k) => { const [d] = k.split('|'); return d >= t || G.get(k).some((r) => r.status === 'zugesagt' || r.status === 'angefragt'); }).sort();
  const nOpen = rows.filter((r) => r.status === 'angefragt').length;
  const card = (k) => { const [d, f] = k.split('|'), F = dtF(f); if (!F) return ''; const rk = (r) => (r.rank != null ? r.rank : r.treue.score + (r.film ? DT_VID : 0)), R = G.get(k).slice().sort((a, b) => rk(b) - rk(a)), ok = R.filter((r) => ['zugesagt', 'da', 'gewonnen'].includes(r.status)).length, wait = R.filter((r) => r.status === 'angefragt' || r.status === 'warteliste').length;
    return `<article class="tk-dt" style="--c:${F.c}"><div class="tk-rh"><span class="tk-e" aria-hidden="true">${F.e}</span><span class="tk-rt"><b>${esc(F.n)} · ${dtWhen(F, d)}</b><small>Zugesagt ${ok} von ${F.cap}${wait ? ' · ' + wait + ' warten' : ''}${d < t ? ' · vorbei, noch eintragen' : ''}</small></span>${wait && ok < F.cap && (live || R.some((r) => !r.ex && (r.status === 'angefragt' || r.status === 'warteliste'))) ? `<button class="bbtn pri" type="button" data-dtauto="${f}|${d}">${ICON.sparkle}Nach Treue vergeben</button>` : ''}</div>
      ${R.length ? `<ol class="tk-dtl">${R.map((r) => `<li class="tk-dtr s-${r.status}"><span class="tk-dtn"><b>${esc(r.name || 'Mitglied')}</b><small>Karte ${esc(r.card || '—')} · ${r.film ? 'mit Video' + (r.filmed ? ' (gefilmt)' : '') : 'ohne Video'}${r.mit ? ' · Gegner: ' + esc(r.mit) : ''}${r.ex ? ' · Beispieldaten' : ''}</small></span>
        <span class="tk-dttr${r.film ? ' v' : ''}" title="Rang ${rk(r)}${r.film ? ' (inkl. +' + DT_VID + ' Video)' : ''} · Stempel ${r.treue.stamps} (laut App) · ${r.treue.cards} volle Karten · ${r.treue.months} Monate · ${r.treue.da}× dabei${r.treue.nicht_da ? ' · ' + r.treue.nicht_da + '× nicht gekommen' : ''}"><b>${rk(r)}</b><small>${r.film ? '🎥 Rang' : 'Rang'}</small></span><span class="tk-dtst">${DT_ST[r.status] ? DT_ST[r.status][0] : esc(r.status)}</span>
        ${r.ex ? '' : `<div class="oc-a tk-res">${r.status === 'zugesagt' && r.film && !r.filmed ? `<button class="bbtn" type="button" data-dtk="${r.id}|film">${ICON.camera}Gefilmt (+${WK_RUHM.film})</button>` : ''}${(DT_ACT[r.status] || []).map(([a, l, cl]) => `<button class="bbtn ${cl}" type="button" data-dtk="${r.id}|${a}">${l}</button>`).join('')}</div>`}</li>`).join('')}</ol>` : '<p class="nx-empty">Noch keine Anfragen.</p>'}</article>`; };
  return `<h3>Drehtage <small>${live ? 'Live' : 'Demo'} · ${nOpen} offene Anfrage${nOpen === 1 ? '' : 'n'}</small></h3>
    <p class="tk-note">${ICON.heart}Rang = Treue + Video-Vorrang. Treue: Stempel (laut App – an der Theke kurz prüfen) ×10 · volle Karten ×60 · Monate im Club ×5 · dabei gewesen ×15 · nicht gekommen −30. Mit Video +${DT_VID}.</p>
    ${keys.map(card).join('') || '<p class="nx-empty">Keine Drehtage in den nächsten 7 Tagen.</p>'}
    <p class="tk-note">${ICON.shield}Vor dem Dreh: Alter und Allergien prüfen, Einwilligung zum Filmen kurz bestätigen lassen. Gefilmt wird nur mit dem Laden-Handy.${live ? '' : ' Demo · andere Anfragen sind Beispieldaten.'}</p>`;
}
function dtThekeHTML() { if (!S.wk || !Array.isArray(S.wk.tm)) return ''; if (dtLive()) setTimeout(() => dtAdmLoad(false), 0); return `<section class="bcard tk-dtp" id="tkDt" aria-live="polite">${dtThekeInner()}</section>`; }
/* Theke-Aktion: gibt Meldung (oder null) zurück */
async function dtThekeAct(id, a) {
  if (!dtLive()) return dtLocalSet(id, a);
  try {
    const r = a === 'film' ? await SB.rpc('sd_dreh_set', { p_id: id, p_status: null, p_filmed: true }) : await SB.rpc('sd_dreh_set', { p_id: id, p_status: a, p_filmed: null });
    await dtAdmLoad(true); return r && r.ok ? (a === 'film' ? 'Gefilmt eingetragen' : 'Status: ' + DT_ST[a][0]) : (r && r.reason) || 'Das hat nicht geklappt.';
  } catch (e) { return e.message; }
}
async function dtThekeAuto(f, d) {
  if (!dtLive()) { const R = dtList().filter((b) => b.f === f && b.d === d && (b.st === 'angefragt' || b.st === 'warteliste')).sort((a, b) => (b.film ? 1 : 0) - (a.film ? 1 : 0)); let n = 0; R.forEach((b) => { if (dtLocalSet(b.id, 'zugesagt') && b.st === 'zugesagt') n++; else dtLocalSet(b.id, 'warteliste'); }); return n ? 'Nach Treue vergeben · ' + n + ' Zusage' + (n > 1 ? 'n' : '') : 'Keine freien Plätze – Rest steht auf der Warteliste.'; }
  try { const r = await SB.rpc('sd_dreh_auto', { p_fmt: f, p_day: d }); await dtAdmLoad(true); return r && r.ok ? 'Nach Treue vergeben · ' + r.zugesagt + ' zugesagt, ' + r.warteliste + ' auf der Warteliste' : 'Das hat nicht geklappt.'; } catch (e) { return e.message; }
}
async function dtClaim(code) {
  if (!dtLive()) return 'Nur mit echtem Konto möglich.';
  try { await SB.rpc('claim_admin', { p_code: String(code || '').trim() }); await dtAdmLoad(true); return 'Inhaber-Konto freigeschaltet.'; } catch (e) { return e.message; }
}
/* Inhaber-Konto an der Theke freischalten (einmalig, Code aus der Einrichtung) */
document.addEventListener('submit', (e) => {
  const f = e.target.closest && e.target.closest('[data-dtclaimf]'); if (!f) return;
  e.preventDefault(); const btn = f.querySelector('button'), inp = f.querySelector('input'); if (btn) btn.disabled = true;
  dtClaim(inp.value).then((m) => { if (inp) inp.value = ''; if (btn) btn.disabled = false; const el = $('#tkDt'); if (el && !/freigeschaltet/.test(m)) { let p = el.querySelector('.tk-dterr'); if (!p) { p = document.createElement('p'); p.className = 'tk-note tk-dterr'; p.setAttribute('role', 'alert'); f.after(p); } p.textContent = m; } });
});
