/* ==========================================================================
   §66/§67 DREHTAGE · jede Woche 4 Challenges (Mo–Do) · Gutschein je nach Gewinnstufe
   Ablauf: ab 2 vollen Stempelkarten → Challenge wählen → 3 Wunschtermine nach Priorität (①②③) →
   mit/ohne Video + Gewinnstufe (Leicht/Mittel/Profi = Gutschein-Wert) → Anfrage → Laden sagt einen Wunschtermin zu
   (nach Treue, mit Video +20 Vorrang). Sind alle 3 Wunschtermine voll: „Neu wählen“.
   Echt (ohne ?demo): Supabase-Tabelle sd_dreh über geprüfte Funktionen (sd_dreh_*), nur eigene Daten, Belegung nur als
   Zahl, Zusagen nur mit Inhaber-Konto (is_admin). Stempel liegen in dieser Version auf dem Gerät und gehen „laut App“ ein.
   Vorführmodus (?demo): alles auf diesem Gerät, Anfragen anderer sind Beispieldaten.
   Regeln: freiwillig, Abbruch jederzeit, kein Extrem-Chili, nur das Personal filmt; Gutscheine nie für Vapes, Alkohol, Energy.
   ========================================================================== */
const DT_WO = [200, 300, 500]; /* ohne Video: 2 / 3 / 5 € (Schnitt 3 €) */
const WK_DT = [
  { id: 'box', wd: 0, n: 'Mystery-Box', e: '📦', c: '#C9B8FF', h: 960, cap: 3, age: 0, k: 'Blind greifen, Snack erraten',
    food: 'Snacks aus dem Sortiment – je nach Inhalt Gluten, Milch, Nüsse oder Soja möglich',
    r: ['Augen zu, Hand in die Box, 20 Sekunden tasten', 'Snack erraten – wie viele du schaffen musst, hängt von deiner Gewinnstufe ab'],
    lv: [['Leicht', '2 von 3 Snacks erraten'], ['Mittel', '3 von 3 Snacks erraten'], ['Profi', '5 Snacks, alle richtig']], wv: [500, 1000, 1500] },
  { id: 'chip', wd: 1, n: 'Schärfster Chip', e: '🌶️', c: '#FF8A6B', h: 960, cap: 3, age: 16, k: 'Scharfe Chips ohne Trinken',
    food: 'Scharfe Chips mit Chili (Capsaicin); kann Senf, Sellerie, Soja und Gluten enthalten',
    r: ['Nur normale Chips aus dem Handel – kein Extrem-Chili', 'Milch steht bereit, Abbruch jederzeit okay'],
    lv: [['Leicht', 'Stufe 1 + 2, je 60 Sekunden ohne Trinken'], ['Mittel', 'Alle 3 Stufen, je 60 Sekunden'], ['Profi', 'Alle 3 Stufen, je 90 Sekunden']], wv: [500, 1000, 2000] },
  { id: 'duell', wd: 2, n: 'Lügen-Duell', e: '🍬', c: '#FFF07A', h: 960, cap: 4, duo: true, age: 0, k: 'Wer hat das saure Bonbon?',
    food: 'Saure und normale Bonbons (Zucker, Zitronensäure, Farbstoffe)',
    r: ['Das Personal lost aus, wer das saure Bonbon bekommt', 'Pokerface! Dein Gegner tippt: sauer oder nicht?'],
    lv: [['Leicht', 'Beste aus 3 Runden'], ['Mittel', 'Beste aus 5 Runden'], ['Profi', 'Beste aus 7 Runden']], wv: [500, 1000, 1500] },
  { id: 'fisch', wd: 3, n: 'Stinkendster Fisch', e: '🐟', c: '#BDF5D0', h: 960, cap: 2, age: 16, k: 'Surströmming durchhalten',
    food: 'Surströmming: fermentierter Hering (Fisch, Salz) auf Knäckebrot (Weizen, Roggen)',
    r: ['Die Dose öffnet nur das Personal – draußen an der frischen Luft', 'Eimer und Wasser stehen bereit – Aufgeben ist keine Schande'],
    lv: [['Leicht', '30 Sekunden durchhalten'], ['Mittel', '60 Sekunden durchhalten'], ['Profi', '90 Sekunden durchhalten']], wv: [1000, 1500, 2500] }
];
const DT_MAX = 2, DT_WIN = 100, DT_DUR = 30, DT_VID = 20, DT_CARDS = 2, DT_AHEAD = 35; /* DT_VID: Vorrang mit Video (wie sd_dreh_auto) */
const DT_WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], DT_WDL = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
/* Feste Feier- und Sondertage ohne Dreh (gleiche Liste prüft der Server in sd_dreh_off) */
const DT_OFF = { '01-01': 'Neujahr', '05-01': 'Tag der Arbeit', '10-03': 'Tag der Deutschen Einheit', '12-24': 'Heiligabend', '12-25': '1. Weihnachtstag', '12-26': '2. Weihnachtstag', '12-31': 'Silvester' };
const DT_ST = {
  angefragt: ['Angefragt', 'Wir vergeben die Plätze nach Treue und sagen dir einen deiner 3 Wunschtermine zu – spätestens am Vortag.'],
  zugesagt: ['Zugesagt', 'Du bist dabei! Komm 5 Minuten früher an die Theke und zeig deine Club-Karte.'],
  warteliste: ['Warteliste', 'Gerade ist alles voll. Sagt jemand ab, rückst du nach – du bekommst eine Nachricht.'],
  neu_waehlen: ['Neu wählen', 'Deine 3 Wunschtermine sind leider schon voll. Wähl bitte 3 neue – deine Gewinnstufe bleibt.'],
  abgelehnt: ['Diesmal nicht', 'Diesmal hat es nicht geklappt. Sammel weiter Stempel – deine Treue zählt beim nächsten Mal.'],
  abgesagt: ['Abgesagt', 'Du hast abgesagt.'], da: ['Mitgemacht', 'Danke fürs Mitmachen!'], gewonnen: ['Gewonnen', 'Stark – du hast gewonnen!'], nicht_da: ['Nicht gekommen', 'Du warst nicht da. Bitte sag nächstes Mal vorher ab.']
};
const DT_OPEN = ['angefragt', 'zugesagt', 'warteliste', 'neu_waehlen'];
const DT = { cnt: {}, treue: null, at: 0, busy: null, err: '', adm: null, admAt: 0, admBusy: null };
const dtLive = () => typeof REAL !== 'undefined' && REAL && SB.on;
const dtAdd = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const dtMon = (iso) => dtAdd(iso, -((new Date(iso + 'T12:00:00Z').getUTCDay() + 6) % 7));
const dtDay = (iso) => +iso.slice(8) + '.' + +iso.slice(5, 7) + '.';
const dtHm = (m) => String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const dtF = (id) => WK_DT.find((F) => F.id === id);
const dtWhen = (F, iso, long) => (long ? DT_WDL : DT_WD)[F.wd] + ' ' + dtDay(iso) + ', ' + dtHm(F.h) + ' Uhr';
const dtList = () => (S.wk && Array.isArray(S.wk.tm) ? S.wk.tm : []);
const dtWdOk = (F, iso) => new Date(iso + 'T12:00:00Z').getUTCDay() === (F.wd + 1) % 7;
const dtE = (c) => (c % 100 ? (c / 100).toFixed(2).replace('.', ',') : String(c / 100)) + ' €';
const dtWert = (F, film, s) => (film ? F.wv : DT_WO)[s];
function dtPast(F, iso, end) { const b = berlin(); return iso < b.date || (iso === b.date && b.min >= F.h + (end ? DT_DUR : 0)); }
/* Die nächsten Termine eines Formats (bis 5 Wochen voraus), Feiertage markiert */
function dtDates(F) { const out = []; let d = dtAdd(dtMon(berlin().date), F.wd); const lim = dtAdd(berlin().date, DT_AHEAD); for (; d <= lim; d = dtAdd(d, 7)) if (!dtPast(F, d)) out.push(d); return out; }
const dtMineF = (f) => dtList().find((x) => x.f === f && DT_OPEN.includes(x.st) && !dtDone(x));
function dtDone(b) { const F = dtF(b.f); if (!F) return true; if (b.day) return dtPast(F, b.day, true); return b.st !== 'neu_waehlen' && (b.p || [b.d]).every((d) => dtPast(F, d)); }
/* Volle Stempelkarten (Voraussetzung). Vorführung: Vorschau mit 2 Karten per Knopf (gekennzeichnet) */
const dtCards = () => { const c = wkStats().cards || 0; return !dtLive() && S.wk && S.wk.dt2 ? Math.max(c, DT_CARDS) : c; };
/* Treue – gleiche Formel wie sd_dreh_treue auf dem Server */
function dtTreueLocal() {
  const st = wkStats(), L = dtList(), da = L.filter((x) => x.st === 'da' || x.st === 'gewonnen').length, nd = L.filter((x) => x.st === 'nicht_da').length;
  const s = Math.min(12, st.stamps || 0), c = Math.min(200, dtCards());
  return { score: Math.max(0, s * 10 + c * 60 + da * 15 - nd * 30), stamps: s, cards: c, months: 0, da, nicht_da: nd };
}
function dtTreue() {
  const t = dtTreueLocal(); if (!(dtLive() && DT.treue)) return t;
  const m = DT.treue.months || 0; return Object.assign({}, t, { months: m, da: DT.treue.da || 0, nicht_da: DT.treue.nicht_da || 0, score: Math.max(0, t.stamps * 10 + t.cards * 60 + m * 5 + (DT.treue.da || 0) * 15 - (DT.treue.nicht_da || 0) * 30) });
}
/* Belegung je Tag: echt vom Server (null = lädt), Vorführung aus Beispieldaten + eigener Anfrage */
function dtCount(F, iso) {
  if (dtLive()) return DT.cnt[F.id + '|' + iso] || null;
  const h = kkH('dt:' + F.id + ':' + iso) >>> 0, ok = Math.min(F.cap - 1, h % F.cap), req = (h >>> 3) % (F.cap + 3);
  const mine = dtList().filter((b) => b.f === F.id && b.st !== 'abgesagt');
  return { cap: F.cap, ok: ok + mine.filter((b) => b.day === iso && ['zugesagt', 'da', 'gewonnen'].includes(b.st)).length, req: req + mine.filter((b) => (b.st === 'angefragt' || b.st === 'warteliste') && (b.p || []).includes(iso)).length };
}
const dtUp = () => dtList().filter((x) => DT_OPEN.includes(x.st) && !dtDone(x)).sort((a, b) => (a.day || a.d).localeCompare(b.day || b.d));
/* Punkte aus Ergebnissen (einmalig je Termin über ref) */
function dtApply(b) {
  const F = dtF(b.f), ref = 'dt:' + b.id; if (!F) return 0; let p = 0;
  if (b.st === 'da' || b.st === 'gewonnen') p += wkAdd(WK_RUHM.try, 'Drehtag mitgemacht · ' + F.n, 'try', ref) ? WK_RUHM.try : 0;
  if (b.st === 'gewonnen') p += wkAdd(DT_WIN, 'Drehtag gewonnen · ' + F.n, 'win', ref) ? DT_WIN : 0;
  if (b.filmed) p += wkAdd(WK_RUHM.film, 'Gefilmt · Drehtag ' + F.n, 'film', ref) ? WK_RUHM.film : 0;
  return p;
}
/* Preis beim Sieg: gewählte Stufe; mit Video-Wahl, aber nicht gefilmt = Wert ohne Video */
const dtPrize = (b) => { const F = dtF(b.f); return F ? dtWert(F, b.film && b.filmed, b.stufe || 0) : 0; };
/* Nachricht bei Statuswechsel (Glocke) */
function dtTell(b, prev) {
  const F = dtF(b.f); if (!F || b.st === prev) return;
  if (b.st === 'zugesagt') inboxAdd('Du bist dabei: ' + F.n + ' · ' + dtWhen(F, b.day) + '. Es geht um ' + dtE(b.wert) + '. Komm 5 Minuten früher an die Theke.', 'cal', { big: F.e, kick: 'Zusage!' });
  else if (b.st === 'neu_waehlen') inboxAdd(F.n + ': Deine 3 Wunschtermine sind leider voll. Wähl jetzt 3 neue – deine Gewinnstufe bleibt.', 'cal', { big: F.e, kick: 'Neu wählen' });
  else if (b.st === 'warteliste') inboxAdd(F.n + ': Gerade ist alles voll – du stehst auf der Warteliste und rückst nach, wenn jemand absagt.', 'cal', { big: F.e, kick: 'Warteliste' });
  else if (b.st === 'abgelehnt') inboxAdd(F.n + ': Diesmal hat es nicht geklappt. Sammel weiter Stempel – nächstes Mal bist du weiter vorn!', 'cal', { big: F.e, kick: 'Diesmal nicht' });
  else if (b.st === 'gewonnen') inboxAdd('Gewonnen beim ' + F.n + '! +' + (WK_RUHM.try + DT_WIN) + ' Punkte und ' + dtE(dtPrize(b)) + '-Gutschein – an der Theke.', 'trophy', { big: F.e, kick: 'Sieg!' });
  else if (b.st === 'da') inboxAdd('Danke fürs Mitmachen beim ' + F.n + '! +' + WK_RUHM.try + ' Punkte.', 'trophy', { big: F.e, kick: 'Mitgemacht' });
}
/* --- Server (nur echt) --- */
function dtSync(force) {
  if (!dtLive() || !S.wk) return Promise.resolve(false);
  if (DT.busy) return DT.busy;
  if (!force && Date.now() - DT.at < 20000) return Promise.resolve(false);
  const t = berlin().date;
  DT.busy = Promise.all([SB.rpc('sd_dreh_mine'), SB.rpc('sd_dreh_slots', { p_from: t, p_to: dtAdd(t, DT_AHEAD) })]).then(([mine, slots]) => {
    const old = new Map(dtList().map((x) => [x.id, x]));
    S.wk.tm = (mine && mine.rows || []).filter((r) => dtF(r.fmt)).map((r) => { const o = old.get(r.id) || {}, p = (r.prios || []).slice(); return { id: r.id, f: r.fmt, p, day: r.day || null, d: r.day || p[0], st: r.status, film: !!r.film, stufe: r.stufe || 0, wert: r.wert || 0, filmed: !!r.filmed, mit: r.mit || '', t: Date.parse(r.at) || Date.now(), rem: o.rem || 0 }; });
    DT.treue = mine && mine.treue || null; DT.cnt = {};
    (slots || []).forEach((x) => { DT.cnt[x.fmt + '|' + x.day] = { cap: x.cap, ok: x.ok, req: x.req }; });
    S.wk.tm.forEach((b) => { const o = old.get(b.id); if (o && o.st !== b.st) dtTell(b, o.st); dtApply(b); });
    DT.at = Date.now(); DT.err = ''; DT.busy = null; commit('club'); return true;
  }, (e) => { DT.busy = null; DT.at = Date.now(); DT.err = (e && e.message) || 'Keine Verbindung.'; if (Pager.cur() === 3) renderChallenges(); return false; });
  return DT.busy;
}
/* Prüfungen (gleiche Regeln wie sd_dreh_request / sd_dreh_daycheck) */
function dtDayWhy(F, iso) {
  if (!F || !/^\d{4}-\d\d-\d\d$/.test(iso || '')) return 'Bitte 3 Wunschtermine wählen.';
  if (!dtWdOk(F, iso)) return 'An diesem Tag gibt es dieses Format nicht.';
  if (DT_OFF[iso.slice(5)]) return 'Kein Dreh: ' + DT_OFF[iso.slice(5)];
  if (dtPast(F, iso)) return 'Ein Wunschtermin ist schon vorbei.';
  if (iso > dtAdd(berlin().date, DT_AHEAD)) return 'Wunschtermine gehen höchstens 5 Wochen im Voraus.';
  return '';
}
function dtCheck(F, p, skipOpen) {
  if (!F) return 'Dieses Format gibt es gerade nicht.';
  if (dtCards() < DT_CARDS) return 'Drehtage gibt es ab ' + DT_CARDS + ' vollen Stempelkarten.';
  if (!Array.isArray(p) || p.length !== 3 || new Set(p).size !== 3) return 'Bitte 3 verschiedene Wunschtermine wählen.';
  for (const d of p) { const w = dtDayWhy(F, d); if (w) return w; }
  if (!skipOpen) { if (dtMineF(F.id)) return 'Für diese Challenge hast du schon eine offene Anfrage.'; if (dtUp().length >= DT_MAX) return 'Du hast schon ' + DT_MAX + ' offene Anfragen. Sag eine ab, damit alle drankommen.'; }
  return '';
}
/* Vorführung: Anfrage lokal anlegen */
function dtReserve(f, p, o = {}) {
  const F = dtF(f), why = dtCheck(F, p); if (why) return { ok: false, why };
  const s = Math.max(0, Math.min(2, o.stufe | 0)), b = { id: 'dt' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), f, p: p.slice(), day: null, d: p[0], t: Date.now(), film: !!o.film, stufe: s, wert: dtWert(F, !!o.film, s), mit: String(o.mit || '').trim().slice(0, 24), st: 'angefragt', filmed: false };
  S.wk.tm.push(b); S.wk.tm = S.wk.tm.slice(-60);
  notify('Drehtag-Anfrage · ' + F.n, meName() + ' · Wunsch ' + p.map(dtDay).join(' / ') + ' · ' + (b.film ? 'mit Video' : 'ohne Video') + ' · ' + dtE(b.wert) + ' · Treue ' + dtTreue().score, 'cal', 'ch', 'n-' + b.id);
  return { ok: true, b, st: b.st };
}
async function dtRequest(f, p, o) {
  if (!dtLive()) return dtReserve(f, p, o);
  const F = dtF(f), why = dtCheck(F, p); if (why) return { ok: false, why };
  const t = dtTreueLocal();
  try {
    const r = await SB.rpc('sd_dreh_request', { p_fmt: f, p_prios: p, p_film: !!o.film, p_stufe: o.stufe | 0, p_mit: String(o.mit || '').trim().slice(0, 24) || null, p_stamps: t.stamps, p_cards: t.cards });
    if (!r || !r.ok) return { ok: false, why: (r && r.reason) || 'Das hat nicht geklappt. Bitte versuch es nochmal.' };
    const b = { id: r.id, f, p: p.slice(), day: null, d: p[0], st: r.status, film: !!o.film, stufe: o.stufe | 0, wert: r.wert, filmed: false, mit: String(o.mit || '').trim().slice(0, 24), t: Date.now() };
    S.wk.tm = dtList().filter((x) => x.id !== b.id).concat(b); DT.treue = r.treue || DT.treue;
    dtSync(true); return { ok: true, b, st: r.status };
  } catch (e) { return { ok: false, why: e.message }; }
}
/* Neue Wunschtermine (bei „Neu wählen“ oder solange noch nicht zugesagt) */
async function dtRepick(b, p) {
  const F = dtF(b.f), why = dtCheck(F, p, true); if (why) return why;
  if (dtLive()) { try { const r = await SB.rpc('sd_dreh_repick', { p_id: b.id, p_prios: p }); if (!r || !r.ok) return (r && r.reason) || 'Das hat nicht geklappt.'; } catch (e) { return e.message; } }
  b.p = p.slice(); b.d = p[0]; b.day = null; b.st = 'angefragt'; if (dtLive()) dtSync(true); return '';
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
function dtLocalSet(id, a, day) {
  const b = dtList().find((x) => x.id === id), F = b && dtF(b.f); if (!F) return null;
  const who = kkMeName(), prev = b.st;
  if (a === 'film') { if (!b.film || b.filmed) return null; b.filmed = true; dtApply(b); return 'Gefilmt · +' + WK_RUHM.film + ' Punkte für ' + who; }
  if (!DT_ST[a] || a === 'abgesagt' || prev === 'gewonnen') return null;
  if (a === 'zugesagt') {
    if (!day || !(b.p || []).includes(day)) return 'Bitte einen der 3 Wunschtermine wählen.';
    const c = dtCount(F, day); if (c && c.ok >= F.cap && b.day !== day) return 'An diesem Tag sind alle Plätze vergeben.';
    if (prev === 'zugesagt' && b.day === day) return null; b.day = day; b.d = day;
  } else if (['da', 'gewonnen', 'nicht_da'].includes(a)) { if (!b.day) return 'Erst einen Termin zusagen.'; if (a === prev) return null; }
  else { if (a === prev) return null; b.day = null; b.d = (b.p || [b.d])[0]; }
  b.st = a; dtTell(b, prev); const p = dtApply(b);
  if (a === 'gewonnen') {
    const v = dtPrize(b), ok = wkBud().left >= v;
    if (ok) { S.kk.rw.unshift({ id: kkCode(), r: 'ch3', t: Date.now(), st: 'open', title: dtE(v) + '-Gutschein · ' + F.n, val: v }); S.wk.bud.push({ t: Date.now(), c: v, k: 'win', pz: 'dt', ref: 'dt:' + b.id }); }
    addLog('Drehtag ' + F.n + ': ' + who + ' gewinnt' + (ok ? ' · ' + dtE(v) + '-Gutschein' : ' · Topf leer, nur Punkte'), 'Theke');
    return who + ' gewinnt · +' + p + ' Punkte' + (ok ? ' · ' + dtE(v) + '-Gutschein' : ' · Topf leer, kein Gutschein');
  }
  addLog('Drehtag ' + F.n + ': ' + who + ' → ' + DT_ST[a][0] + (b.day ? ' (' + dtDay(b.day) + ')' : ''), 'Theke');
  return who + ' → ' + DT_ST[a][0] + (a === 'zugesagt' ? ' für ' + dtWhen(F, day) : '') + (p ? ' · +' + p + ' Punkte' : '');
}
const dtTheke = dtLocalSet;
/* Erinnerung in der Glocke für zugesagte Termine: am Vortag und am Tag selbst (einmal je Termin) */
function dtRemind() {
  if (!S.wk || !Array.isArray(S.wk.tm)) return;
  const t = berlin().date, tm = dtAdd(t, 1); let ch = false;
  dtUp().forEach((b) => { const F = dtF(b.f); if (b.st !== 'zugesagt' || !b.day || (b.day !== t && b.day !== tm)) return; const k = b.day === t ? 2 : 1; if ((b.rem || 0) >= k) return; b.rem = k; ch = true; inboxAdd((k === 2 ? 'Heute ' : 'Morgen ') + dtHm(F.h) + ' Uhr: ' + F.n + ' um ' + dtE(b.wert) + '. Komm 5 Minuten früher – absagen geht in der App.', 'cal', { big: F.e, kick: 'Erinnerung' }); });
  if (ch) save();
}
/* Kalender-Datei (.ics) – nur für zugesagte Termine */
function dtIcs(id) {
  const b = dtList().find((x) => x.id === id), F = b && dtF(b.f); if (!F || !b.day) return;
  const tx = (s) => String(s).replace(/[\\,;]/g, '\\$&'), d = b.day.replace(/-/g, ''), t0 = dtHm(F.h).replace(':', '') + '00', t1 = dtHm(F.h + DT_DUR).replace(':', '') + '00';
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Soemmerda Drinks//Drehtage//DE', 'BEGIN:VEVENT', 'UID:' + b.id + '@soemmerda-drinks', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
    'DTSTART;TZID=Europe/Berlin:' + d + 'T' + t0, 'DTEND;TZID=Europe/Berlin:' + d + 'T' + t1, 'SUMMARY:' + tx(F.e + ' ' + F.n + ' · Drehtag bei ' + S.settings.name), 'LOCATION:' + tx(S.settings.address),
    'DESCRIPTION:' + tx('Bitte 5 Minuten vorher da sein. Absagen geht in der App unter Challenges.'), 'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:' + tx('Gleich ist dein Drehtag'), 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'drehtag-' + F.id + '-' + b.day + '.ics'; document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast('Kalender-Datei gespeichert – öffnen, um den Termin einzutragen.', 'cal');
}
/* --- Kunde: Bereich auf der Challenges-Seite --- */
const dtPill = (st) => `<span class="wk-dtpill s-${st}">${DT_ST[st] ? DT_ST[st][0] : ''}</span>`;
const DT_NUM = ['①', '②', '③'];
function dtHTML() {
  if (!S.wk || !Array.isArray(S.wk.tm)) return '';
  setTimeout(dtRemind, 0); if (dtLive()) setTimeout(() => dtSync(false), 0);
  const live = dtLive(), up = dtUp(), tr = dtTreue(), cards = dtCards(), lock = cards < DT_CARDS, maxV = Math.max(...WK_DT.map((F) => F.wv[2]));
  const day = (F, iso) => { const c = dtCount(F, iso), hol = DT_OFF[iso.slice(5)];
    if (hol) return `<li class="off"><b>${dtDay(iso)}</b><small>${esc(hol)}</small></li>`;
    if (!c) return `<li><b>${dtDay(iso)}</b><small>${live && DT.err ? '–' : '…'}</small></li>`;
    const full = c.ok >= c.cap, hot = c.ok + c.req > c.cap;
    return `<li class="${full ? 'full' : hot ? 'hot' : ''}"><b>${dtDay(iso)}</b><small>${full ? 'voll' : c.ok + '/' + c.cap + ' vergeben'}</small>${c.req ? `<em>${c.req} ${c.req === 1 ? 'Wunsch' : 'Wünsche'}</em>` : ''}</li>`; };
  const card = (F, i) => { const m = dtMineF(F.id), ds = dtDates(F).slice(0, 4), hot = ds.some((d) => { const c = dtCount(F, d); return c && c.ok + c.req > c.cap; });
    const lab = m ? DT_ST[m.st][0] : lock ? 'Ab ' + DT_CARDS + ' Stempelkarten' : 'Anfragen';
    return `<li class="wk-dts${m ? ' s-mine m-' + m.st : ''}${lock && !m ? ' s-lock' : ''}" style="--c:${F.c};--i:${i}">
      <span class="wk-dte" aria-hidden="true">${F.e}</span><span class="wk-dti"><small>Jeden ${DT_WDL[F.wd]} · ${dtHm(F.h)} Uhr${F.age ? ' · ab ' + F.age : ''}</small><b>${esc(F.n)}${hot ? ' <i class="wk-dthot">Sehr gefragt</i>' : ''}</b>
      <span class="wk-dtv2"><strong>bis ${dtE(F.wv[2])}</strong> Gutschein mit Video <span>· ohne bis ${dtE(DT_WO[2])}</span></span></span>
      <ol class="wk-dtds" aria-label="Nächste Termine">${ds.map((d) => day(F, d)).join('')}</ol>
      <button type="button" class="btn btn-sm ${m ? (m.st === 'neu_waehlen' ? 'btn-y' : 'btn-k') : lock ? 'btn-g' : 'btn-y'}" data-dtb="${F.id}" aria-label="${esc(F.n)}: ${lab}">${m ? (m.st === 'zugesagt' ? ICON.check : m.st === 'neu_waehlen' ? ICON.refresh : ICON.clock) : lock ? ICON.lock : ICON.flame}${lab}</button></li>`; };
  const mine = up.length ? `<div class="wk-dtm"><b>Deine Anfragen</b><ul>${up.map((b) => { const F = dtF(b.f); return `<li><button type="button" data-dtb="${F.id}" style="--c:${F.c}"><span aria-hidden="true">${F.e}</span><span><b>${esc(F.n)} ${dtPill(b.st)}</b><small>${b.day ? dtWhen(F, b.day) : 'Wunsch ' + (b.p || []).map((d, k) => DT_NUM[k] + ' ' + dtDay(d)).join('  ')} · ${dtE(b.wert)} ${b.film ? 'mit Video' : 'ohne Video'}</small></span>${ICON.chevR}</button></li>`; }).join('')}</ul></div>` : '';
  const gate = lock ? `<div class="wk-dtgate"><p><b>${ICON.lock}Ab ${DT_CARDS} vollen Stempelkarten bist du dabei</b><span>Du hast ${cards} von ${DT_CARDS}. Jeder Einkauf ab ${eur(S.settings.stampMin)} bringt einen Stempel.</span></p><span class="wk-dtgb" style="--p:${Math.round(cards / DT_CARDS * 100)}%" aria-hidden="true"><i></i></span>${live ? '' : '<button type="button" class="btn btn-sm btn-y" data-dtdemo2>Demo: mit 2 Karten ansehen</button>'}</div>` : '';
  return `<section class="wk-dt" aria-labelledby="wkDtH"><div class="wk-dth"><span class="wk-dtic" aria-hidden="true">${ICON.camera}</span><span><small>Drehtage · jede Woche 4 Challenges</small><h3 id="wkDtH">Spiel um bis zu ${dtE(maxV)}</h3></span><button type="button" class="wk-q" data-dthelp aria-label="Wie funktionieren Drehtage?">?</button></div>
    <div class="wk-dtt"><p><span aria-hidden="true">🙌</span><span><b>Gerade wollen sehr viele mitmachen!</b> Darum vergeben wir die Plätze nach Treue: Wer öfter bei uns einkauft und Stempel sammelt, kommt zuerst dran. Du nennst 3 Wunschtermine – einen davon sagen wir dir zu.</span></p>
      <button type="button" class="wk-dtts" data-dttreue aria-label="Deine Treue: ${tr.score} Punkte. So wird sie berechnet"><small>Deine Treue</small><b>${tr.score}</b><i aria-hidden="true">?</i></button></div>
    ${gate}${mine}<ol class="wk-dtl">${WK_DT.map(card).join('')}</ol>
    ${live && DT.err ? `<p class="wk-dterr">${ICON.alert}<span>${esc(DT.err)}</span><button type="button" class="btn btn-sm btn-g" data-dtre>Nochmal laden</button></p>` : ''}
    <p class="kk-note">${live ? 'Live: Anfragen gehen direkt an den Laden. Stempel zählen so, wie sie in deiner App stehen – an der Theke wird das geprüft.' : 'Demo · auf diesem Gerät: Anfragen und Belegung anderer sind Beispieldaten.'} Gutscheine gelten fürs Sortiment, nicht für Vapes, Alkohol oder Energy-Drinks.</p></section>`;
}
const dtLvTable = (F) => `<table class="wk-dttb wk-dtlv"><thead><tr><th scope="col">Stufe</th><th scope="col">Ziel</th><th scope="col">🎥 Mit</th><th scope="col">Ohne</th></tr></thead><tbody>${F.lv.map((l, i) => `<tr><th scope="row">${l[0]}</th><td>${esc(l[1])}</td><td><b>${dtE(F.wv[i])}</b></td><td>${dtE(DT_WO[i])}</td></tr>`).join('')}</tbody></table>`;
function dtSheet(F) {
  return `<div class="wk-sheet" style="--c:${F.c}"><p class="wk-dtwhen">${ICON.cal}<span><b>Jeden ${DT_WDL[F.wd]}, ${dtHm(F.h)} Uhr</b><small>ca. ${DT_DUR} Min. · ${esc(S.settings.name)} · kostenlos${F.age ? ' · ab ' + F.age : ''}</small></span></p>
    <p>${esc(F.k)}.</p><h3 class="wk-h">Ablauf</h3><ul>${F.r.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3 class="wk-h">Du wählst deine Gewinnstufe</h3>${dtLvTable(F)}
    <p class="kk-note">Mitmachen bringt immer +${WK_RUHM.try} Punkte, ein Sieg +${DT_WIN}. Gutschein fürs Sortiment – nicht für Vapes, Alkohol oder Energy-Drinks.</p>
    ${F.food ? `<h3 class="wk-h">Allergie-Hinweis</h3><p class="wk-allerg">${ICON.alert}${esc(F.food)}</p>` : ''}
    <p class="wk-dtfair">🙌 <span><b>So vergeben wir die Plätze:</b> nach Treue – Stempel, volle Karten und wie oft du schon dabei warst. <b>Mit Video gibt’s +${DT_VID} Vorrang.</b> Deine Treue gerade: <b>${dtTreue().score}</b>.</span></p></div>`;
}
/* Schritt: 3 Wunschtermine in Reihenfolge antippen */
function dtPickHTML(F, sel, again) {
  const ds = dtDates(F);
  return `<div class="wk-sheet wk-dtpick" style="--c:${F.c}" data-dtsel="${sel.join(',')}">${again ? `<p class="wk-dtagain" role="alert">${ICON.info}${esc(again)}</p>` : ''}
    <p>Tipp deine Wunschtermine <b>in der Reihenfolge</b> an: ① ist dein Favorit. Wir sagen dir einen davon zu – je nach Treue und Andrang.</p>
    <ul class="wk-dtpl">${ds.map((d) => { const c = dtCount(F, d), hol = DT_OFF[d.slice(5)], full = c && c.ok >= c.cap, k = sel.indexOf(d);
      return `<li><button type="button" data-dtp="${d}" aria-pressed="${k > -1}"${hol ? ' disabled' : ''} class="${k > -1 ? 'on' : ''}${full ? ' full' : ''}"><span class="wk-dtpn" aria-hidden="true">${k > -1 ? DT_NUM[k] : ''}</span><b>${DT_WD[F.wd]} ${dtDay(d)}</b><small>${hol ? esc(hol) + ' · kein Dreh' : !c ? '…' : full ? 'Gerade voll – Nachrücken möglich' : c.ok + ' von ' + c.cap + ' vergeben' + (c.req ? ' · ' + c.req + (c.req === 1 ? ' Wunsch' : ' Wünsche') : '')}</small></button></li>`; }).join('')}</ul>
    <p class="wk-dtpc" aria-live="polite">${sel.length}/3 gewählt</p></div>`;
}
function dtPickClick(e) {
  const b = e.target.closest('[data-dtp]'), w = b && b.closest('.wk-dtpick'); if (!w) return false;
  let sel = w.dataset.dtsel ? w.dataset.dtsel.split(',') : []; const d = b.dataset.dtp, k = sel.indexOf(d);
  if (k > -1) sel.splice(k, 1); else if (sel.length < 3) sel.push(d); else { if (!RM()) { b.classList.remove('juice'); void b.offsetWidth; b.classList.add('juice'); } announce('Du hast schon 3 Wunschtermine. Tipp einen an, um ihn zu entfernen.'); return true; }
  w.dataset.dtsel = sel.join(',');
  $$('[data-dtp]', w).forEach((x) => { const j = sel.indexOf(x.dataset.dtp); x.classList.toggle('on', j > -1); x.setAttribute('aria-pressed', j > -1); x.querySelector('.wk-dtpn').textContent = j > -1 ? DT_NUM[j] : ''; });
  const pc = $('.wk-dtpc', w); pc.textContent = sel.length + '/3 gewählt' + (sel.length === 3 ? ' ✓' : ''); pc.classList.toggle('ok', sel.length === 3);
  if (k < 0 && !RM()) { b.classList.remove('juice'); void b.offsetWidth; b.classList.add('juice'); if (sel.length === 3) sparks(b, 10); } buzz(sel.length === 3 ? [10, 30, 20] : 10);
  return true;
}
async function dtPick(F, init, title) {
  let sel = (init || []).filter((d) => dtDates(F).includes(d) && !DT_OFF[d.slice(5)]), again = '';
  for (let k = 0; k < 4; k++) {
    if (await confirmDlg({ title, html: dtPickHTML(F, sel, again), actions: [{ k: 'y', label: 'Weiter', cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] }) !== 'y') return null;
    const w = $('#cfmBody .wk-dtpick'); sel = w && w.dataset.dtsel ? w.dataset.dtsel.split(',') : [];
    if (sel.length === 3) return sel;
    again = 'Wähl bitte genau 3 Wunschtermine (' + sel.length + ' von 3).';
  }
  return null;
}
function dtForm(F, again) {
  const tier = (i) => `<label class="wk-dtlvc"><input type="radio" name="dtstufe" value="${i}"${i === 1 ? ' checked' : ''}><b>${F.lv[i][0]}</b><span class="v">${dtE(F.wv[i])}</span><span class="o">${dtE(DT_WO[i])}</span><small>${esc(F.lv[i][1])}</small></label>`;
  return `<div class="wk-sheet wk-dtfw" style="--c:${F.c}">${again ? `<p class="wk-dtagain" role="alert">${ICON.info}Wähl kurz aus: mit oder ohne Video?</p>` : ''}<fieldset class="wk-dtf"><legend>Wie willst du antreten?</legend>
    <label class="wk-dtv"><input type="radio" name="dtfilm" value="1"><span class="wk-dtvb">🏆 Bis ${dtE(F.wv[2])} + Vorrang</span><span class="wk-dtfi" aria-hidden="true">🎥</span><b>Mit Video</b>
      <span class="wk-dtvp"><s>bis ${dtE(DT_WO[2])}</s><strong>Gutschein bis ${dtE(F.wv[2])}</strong></span>
      <span class="wk-dtvl"><span>⚡ <b>+${DT_VID} Vorrang</b> bei der Platzvergabe – du kommst eher dran</span><span>⭐ <b>+${WK_RUHM.film} Punkte</b> extra, auch wenn du verlierst</span><span>📲 Dein Auftritt auf unserem Kanal</span></span></label>
    <label class="wk-dtn"><input type="radio" name="dtfilm" value="0"><span class="wk-dtfi" aria-hidden="true">🙈</span><span class="wk-dtnt"><b>Ohne Video</b><small>Du spielst trotzdem mit · Gutschein bis ${dtE(DT_WO[2])}</small></span>
      <span class="wk-dtloss" aria-live="polite">Du verpasst bis zu <b>${dtE(F.wv[2] - DT_WO[2])}</b> mehr, ${WK_RUHM.film} Punkte und ${DT_VID} Vorrang – wer mit Video anfragt, zieht bei der Platzvergabe an dir vorbei.</span></label></fieldset>
    <fieldset class="wk-dtf wk-dtlvs"><legend>Deine Gewinnstufe – je schwerer, desto mehr</legend><div class="wk-dtlvg">${[0, 1, 2].map(tier).join('')}</div></fieldset>
    <p class="kk-note">Gefilmt wird nur vom Personal mit dem Laden-Handy. Unter 16 sind nur deine Hände im Bild – und nur mit Okay deiner Eltern. Du kannst jederzeit an der Theke widerrufen, dann wird nichts gepostet.</p>
    ${F.duo ? `<label class="wk-dtmit"><span>Gegner mitbringen? (optional)</span><input class="inp" id="dtMit" maxlength="24" autocomplete="off" placeholder="Spitzname, z. B. Sour Queen"><small>Allein? Kein Problem – wir losen dir jemanden zu.</small></label>` : ''}
    <p><b>Mit „Anfrage senden“ bestätigst du:</b></p><ul>${F.age ? `<li>Ich bin mindestens <b>${F.age} Jahre</b> alt (Ausweis wird im Laden geprüft).</li>` : ''}${F.food ? `<li>Ich habe <b>keine Allergie oder Unverträglichkeit</b> gegen: ${esc(F.food)}.</li>` : ''}<li>Ich darf jederzeit abbrechen – Mitmachen zählt trotzdem.</li><li>Kann ich nicht, sage ich in der App ab, damit jemand nachrücken kann.</li></ul></div>`;
}
/* Juice bei der Video-Wahl: Mit Video = Preis-Sprung + Funken, Ohne = großer Preis zerbröselt; Stufe = Wert hüpft */
document.addEventListener('change', (e) => {
  const i = e.target; if (!i || (i.name !== 'dtfilm' && i.name !== 'dtstufe')) return;
  const w = i.closest('.wk-dtfw'); if (!w) return;
  if (i.name === 'dtfilm') { const v = i.value === '1'; w.classList.toggle('pick-v', v); w.classList.toggle('pick-n', !v); }
  const card = i.closest('label'); if (RM()) return;
  card.classList.remove('juice'); void card.offsetWidth; card.classList.add('juice');
  if (i.name === 'dtstufe' || i.value === '1') { sparks(card, i.name === 'dtstufe' ? 6 + 4 * +i.value : 18); buzz([10, 30, 22]); } else buzz(30);
});
function dtLockInfo() {
  const c = dtCards();
  confirmDlg({ title: 'Ab ' + DT_CARDS + ' Stempelkarten', html: `<div class="wk-sheet"><p>Drehtage sind unser Dankeschön an Stammkunden: Mitmachen kannst du ab <b>${DT_CARDS} vollen Stempelkarten</b>. Du hast gerade <b>${c} von ${DT_CARDS}</b>.</p><p>Eine Karte ist voll bei ${S.settings.stampsReq} Stempeln – jeder Einkauf ab ${eur(S.settings.stampMin)} bringt einen Stempel. Zeig dazu an der Theke deine Club-Karte.</p></div>`, actions: [{ k: 'n', label: 'Verstanden', cls: 'btn-k' }] });
}
async function dtBook(f) {
  const F = dtF(f); if (!F) return;
  const m = dtMineF(f); if (m) return dtOpenMine(m);
  if (!user()) { toast('Melde dich kurz an – deine Anfrage hängt an deiner Club-Karte.', 'info'); openAuth('login', () => dtBook(f)); return; }
  if (dtCards() < DT_CARDS) return dtLockInfo();
  if (dtUp().length >= DT_MAX) { toast('Du hast schon ' + DT_MAX + ' offene Anfragen. Sag eine ab, damit alle drankommen.', 'info'); return; }
  if (await confirmDlg({ title: F.e + ' ' + F.n, html: dtSheet(F), actions: [{ k: 'y', label: 'Wunschtermine wählen', cls: 'btn-p' }, { k: 'n', label: 'Später', cls: 'btn-g' }] }) !== 'y') return;
  const p = await dtPick(F, [], 'Deine 3 Wunschtermine'); if (!p) return;
  let film = null, st = 1, mv = '';
  for (let k = 0; k < 3 && !film; k++) {
    if (await confirmDlg({ title: 'Fast geschafft', html: dtForm(F, k > 0), actions: [{ k: 'y', label: 'Anfrage senden', cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] }) !== 'y') return;
    film = $('#cfmBody input[name=dtfilm]:checked'); st = +(($('#cfmBody input[name=dtstufe]:checked') || {}).value || 1); mv = ($('#dtMit') || {}).value;
  }
  if (!film) return;
  const fv = film.value === '1', r = await dtRequest(f, p, { film: fv, stufe: st, mit: mv });
  if (!r.ok) { toast(r.why, 'info'); renderChallenges(); return; }
  commit('club');
  toast(F.n + ' · Wunsch ' + p.map((d, i) => DT_NUM[i] + ' ' + dtDay(d)).join(' ') + ' · ' + F.lv[st][0] + ' um ' + dtE(r.b.wert) + (fv ? ' mit Video + Vorrang' : '') + '. Wir sagen dir einen Termin zu.', 'trophy', null, { big: F.e, kick: 'Anfrage gesendet' });
  buzz([12, 40, 18]);
  setTimeout(() => { const b = $(`#chBody .wk-dtl [data-dtb="${f}"]`), li = b && b.closest('.wk-dts'); if (li) { if (!RM()) { li.classList.remove('pop'); void li.offsetWidth; li.classList.add('pop'); sparks(li, 12); } b.focus({ preventScroll: true }); } }, 80);
}
async function dtOpenMine(b) {
  const F = dtF(b.f); if (!F) return;
  const open = DT_OPEN.includes(b.st) && !dtDone(b), lv = F.lv[b.stufe || 0];
  const html = `<div class="wk-sheet" style="--c:${F.c}"><p class="wk-dtwhen">${ICON.cal}<span><b>${b.day ? dtWhen(F, b.day, true) : 'Jeden ' + DT_WDL[F.wd] + ', ' + dtHm(F.h) + ' Uhr'}</b><small>${dtPill(b.st)}</small></span></p>
    <p class="wk-dtstx">${esc(DT_ST[b.st][1])}</p>
    <ol class="wk-dtpr">${(b.p || []).map((d, i) => `<li class="${b.day === d ? 'on' : ''}"><span aria-hidden="true">${DT_NUM[i]}</span><b>${dtWhen(F, d)}</b>${b.day === d ? '<em>Zugesagt</em>' : ''}</li>`).join('')}</ol>
    <ul class="wk-dl"><li>${ICON.gift}<span><b>Gewinnstufe:</b> ${lv[0]} – ${esc(lv[1])} · ${dtE(b.wert)}-Gutschein</span></li><li>${ICON.camera}<span><b>Video:</b> ${b.film ? 'Mit Video (+' + DT_VID + ' Vorrang)' : 'Ohne Video'}</span></li>${b.mit ? `<li>${ICON.users}<span><b>Gegner:</b> ${esc(b.mit)}</span></li>` : ''}<li>${ICON.heart}<span><b>Deine Treue:</b> ${dtTreue().score}</span></li></ul></div>`;
  const acts = [];
  if (b.st === 'neu_waehlen' && open) acts.push({ k: 'r', label: '3 neue Wunschtermine', cls: 'btn-p' });
  if (b.st === 'zugesagt' && open) acts.push({ k: 'c', label: 'In den Kalender', cls: 'btn-p' });
  if ((b.st === 'angefragt' || b.st === 'warteliste') && open) acts.push({ k: 'r', label: 'Wunschtermine ändern', cls: 'btn-g' });
  if (open) acts.push({ k: 'x', label: b.st === 'zugesagt' ? 'Absagen' : 'Anfrage zurückziehen', cls: 'btn-g' });
  acts.push({ k: 'n', label: 'Schließen', cls: 'btn-k' });
  const k = await confirmDlg({ title: F.e + ' ' + F.n, html, actions: acts });
  if (k === 'c') return dtIcs(b.id);
  if (k === 'r') { const p = await dtPick(F, b.st === 'neu_waehlen' ? [] : b.p, 'Neue Wunschtermine'); if (!p) return; const err = await dtRepick(b, p); if (err) { toast(err, 'info'); return; } commit('club'); toast(F.n + ' · neue Wunschtermine ' + p.map((d, i) => DT_NUM[i] + ' ' + dtDay(d)).join(' ') + ' gesendet.', 'cal', null, { big: F.e, kick: 'Wunsch aktualisiert' }); return; }
  if (k !== 'x') return;
  const err = await dtWithdraw(b); if (err) { toast(err, 'info'); return; }
  commit('club'); toast(b.st === 'zugesagt' ? 'Abgesagt – danke! So kann jemand nachrücken.' : 'Anfrage zurückgezogen.', 'info');
}
function dtHelp() {
  confirmDlg({ title: 'So funktionieren Drehtage', html: `<div class="wk-sheet"><ol class="wk-dthow"><li><b>Ab ${DT_CARDS} vollen Stempelkarten</b> bist du dabei – unser Dankeschön an Stammkunden.</li><li><b>Challenge aussuchen.</b> Jede Woche 4 Stück, Montag bis Donnerstag um 16 Uhr. Höchstens ${DT_MAX} offene Anfragen gleichzeitig.</li><li><b>3 Wunschtermine nach Priorität.</b> ① ist dein Favorit. Wir sagen dir einen davon zu. Sind alle drei voll, wählst du neu.</li><li><b>Gewinnstufe wählen.</b> Leicht, Mittel oder Profi – je schwerer, desto mehr. Mit Video Gutschein bis 25 € (meist 10 €), ohne Video bis 5 € (meist 3 €).</li><li><b>Zusage nach Treue.</b> Weil gerade sehr viele mitmachen wollen, kommen die treuesten Club-Mitglieder zuerst dran. Mit Video gibt’s +${DT_VID} Vorrang.</li><li><b>Mitmachen.</b> +${WK_RUHM.try} Punkte, egal wie es ausgeht. Sieg: Gutschein + ${DT_WIN} Punkte.</li><li><b>Kannst du nicht?</b> Sag in der App ab – dann rückt jemand nach.</li></ol><p class="kk-note">${ICON.shield} Fair Play: freiwillig, Abbruch jederzeit, kein Extrem-Chili, Allergie-Check vorher. Gefilmt wird nur vom Personal. Gutscheine nicht für Vapes, Alkohol oder Energy-Drinks.</p></div>`, actions: [{ k: 'n', label: 'Verstanden', cls: 'btn-k' }] });
}
function dtTreueInfo() {
  const t = dtTreue(), r = (l, v, p) => `<tr><th scope="row">${l}</th><td>${v}</td><td>${p >= 0 ? '+' : '−'}${Math.abs(p)}</td></tr>`;
  confirmDlg({ title: 'Deine Treue: ' + t.score, html: `<div class="wk-sheet"><p>Je höher deine Treue, desto eher bekommst du einen deiner Wunschtermine. So setzt sie sich zusammen:</p>
    <table class="wk-dttb"><tbody>${r('Stempel auf der Karte', t.stamps + ' × 10', t.stamps * 10)}${r('Volle Stempelkarten', t.cards + ' × 60', t.cards * 60)}${r('Monate im Club', (t.months || 0) + ' × 5', (t.months || 0) * 5)}${r('Bei Drehtagen dabei', t.da + ' × 15', t.da * 15)}${t.nicht_da ? r('Nicht gekommen', t.nicht_da + ' × 30', -t.nicht_da * 30) : ''}</tbody><tfoot><tr><th scope="row">Treue</th><td></td><td>${t.score}</td></tr></tfoot></table>
    <p class="wk-dtfair">🎥 <span><b>Mit Video anfragen = +${DT_VID} Vorrang</b> bei der Platzvergabe, dazu Gutscheine bis 25 €.</span></p><p class="kk-note">Tipp: Bei jedem Einkauf ab ${eur(S.settings.stampMin)} gibt’s einen Stempel – zeig dazu deine Club-Karte. Kannst du nicht, sag rechtzeitig ab: Nicht-Erscheinen kostet Treue.</p></div>`, actions: [{ k: 'n', label: 'Verstanden', cls: 'btn-k' }] });
}
function dtClick(e) {
  const c = (s) => e.target.closest(s); let b;
  if (dtPickClick(e)) return true;
  if ((b = c('[data-dtb]'))) { dtBook(b.dataset.dtb); return true; }
  if (c('[data-dthelp]')) { dtHelp(); return true; }
  if (c('[data-dttreue]')) { dtTreueInfo(); return true; }
  if (c('[data-dtdemo2]')) { S.wk.dt2 = true; commit('club'); toast('Demo-Vorschau: so sieht es mit 2 vollen Stempelkarten aus.', 'info'); return true; }
  if (c('[data-dtre]')) { DT.err = ''; renderChallenges(); dtSync(true); return true; }
  return false;
}
/* Ich-Seite: nächster eigener Termin (zugesagt vor angefragt) */
function dtNext() { const L = dtUp(), b = L.find((x) => x.st === 'zugesagt') || L.find((x) => x.st !== 'zugesagt'); return b ? { b, F: dtF(b.f) } : null; }
/* --- Theke (Händlerbereich) --- echt: sd_dreh_admin (nur Inhaber-Konto) · Vorführung: eigene Anfrage + Beispieldaten */
function dtAdmLoad(force) {
  if (!dtLive()) return Promise.resolve(false);
  if (DT.admBusy) return DT.admBusy;
  if (!force && Date.now() - DT.admAt < 15000) return Promise.resolve(false);
  const t = berlin().date;
  DT.admBusy = Promise.all([SB.rpc('sd_dreh_admin', { p_from: dtAdd(t, -14), p_to: dtAdd(t, DT_AHEAD) }), SB.rpc('sd_dreh_slots', { p_from: t, p_to: dtAdd(t, DT_AHEAD) })])
    .then(([rows, slots]) => { DT.adm = { rows: rows || [] }; (slots || []).forEach((x) => { DT.cnt[x.fmt + '|' + x.day] = { cap: x.cap, ok: x.ok, req: x.req }; }); }, (e) => { DT.adm = { rows: [], err: /forbidden/i.test(e.message) || e.status === 400 ? 'forbidden' : e.message }; })
    .then(() => { DT.admAt = Date.now(); DT.admBusy = null; const el = $('#tkDt'); if (el) el.innerHTML = dtThekeInner(); return true; });
  return DT.admBusy;
}
function dtDemoRows() {
  const rows = [];
  WK_DT.forEach((F) => {
    const ds = dtDates(F).filter((d) => !DT_OFF[d.slice(5)]); if (ds.length < 3) return;
    for (let k = 0; k < 3; k++) { const h = kkH('dto:' + F.id + k) >>> 0, nm = WK_WARRIORS[h % WK_WARRIORS.length], st = h % 7, ca = 2 + h % 3, film = !!(h & 1), s = h % 3, o = h % ds.length;
      const p = [ds[o], ds[(o + 1) % ds.length], ds[(o + 2) % ds.length]];
      rows.push({ id: 'ex' + k + F.id, fmt: F.id, prios: p, day: k === 0 ? p[0] : null, status: k === 0 ? 'zugesagt' : 'angefragt', film, stufe: s, wert: dtWert(F, film, s), filmed: false, name: nm, card: '—', treue: { score: st * 10 + ca * 60 + (h % 4) * 5, stamps: st, cards: ca, months: h % 4, da: 0, nicht_da: 0 }, ex: true }); }
  });
  dtList().filter((b) => b.st !== 'abgesagt' && !dtDone(b)).forEach((b) => rows.push({ id: b.id, fmt: b.f, prios: b.p || [b.d], day: b.day, status: b.st, film: b.film, stufe: b.stufe || 0, wert: b.wert, filmed: b.filmed, mit: b.mit, name: kkMeName() + ' (Demo-Profil)', card: me().no, treue: dtTreueLocal() }));
  return rows;
}
const DT_ACT = { angefragt: [['neu_waehlen', 'Neu wählen lassen', ''], ['abgelehnt', 'Absagen', '']], warteliste: [['neu_waehlen', 'Neu wählen lassen', ''], ['abgelehnt', 'Absagen', '']], neu_waehlen: [['abgelehnt', 'Absagen', '']], abgelehnt: [],
  zugesagt: [['gewonnen', 'Gewonnen', 'ok'], ['da', 'Mitgemacht', 'ok'], ['nicht_da', 'Nicht gekommen', ''], ['angefragt', 'Zusage zurücknehmen', '']], da: [['gewonnen', 'Doch gewonnen', 'ok']], nicht_da: [['da', 'War doch da', '']] };
const dtRank = (r) => (r.rank != null ? r.rank : r.treue.score + (r.film ? DT_VID : 0));
function dtThekeInner() {
  const live = dtLive();
  if (live && !DT.adm) { dtAdmLoad(false); return '<h3>Drehtage <small>lädt …</small></h3><p class="nx-empty">Anfragen werden geladen …</p>'; }
  if (live && DT.adm.err === 'forbidden') return `<h3>Drehtage <small>Live-Anfragen</small></h3><p class="tk-note">${ICON.lock}Die echten Anfragen sieht nur das Inhaber-Konto. Melde dich in der App mit dem Inhaber-Konto an und schalte es einmalig mit dem Einrichtungs-Code frei.</p>
    <form class="tk-dtclaim" data-dtclaimf autocomplete="off"><label>Einrichtungs-Code<input class="b-inp" name="code" autocomplete="one-time-code" maxlength="64"></label><button class="bbtn pri" type="submit">${ICON.unlock}Inhaber-Konto freischalten</button></form>`;
  if (live && DT.adm.err) return `<h3>Drehtage</h3><p class="tk-note">${ICON.alert}${esc(DT.adm.err)}</p><button class="bbtn" type="button" data-dtkre>${ICON.refresh}Nochmal laden</button>`;
  const rows = live ? DT.adm.rows : dtDemoRows(), nOpen = rows.filter((r) => r.status === 'angefragt' || r.status === 'warteliste').length;
  const card = (F) => {
    const R = rows.filter((r) => r.fmt === F.id).sort((a, b) => dtRank(b) - dtRank(a)), ds = dtDates(F).filter((d) => !DT_OFF[d.slice(5)]).slice(0, 4);
    const cnt = (d) => dtCount(F, d) || { ok: 0, cap: F.cap, req: 0 };
    const head = ds.map((d) => { const c = cnt(d), waiting = R.some((r) => (r.status === 'angefragt' || r.status === 'warteliste') && (r.prios || []).includes(d));
      return `<span class="tk-dtday${c.ok >= c.cap ? ' full' : ''}"><b>${dtDay(d)}</b><small>${c.ok}/${c.cap}</small>${waiting && c.ok < c.cap && (live || R.some((r) => !r.ex && (r.prios || []).includes(d) && (r.status === 'angefragt' || r.status === 'warteliste'))) ? `<button class="bbtn pri" type="button" data-dtauto="${F.id}|${d}">${ICON.sparkle}Nach Treue vergeben</button>` : ''}</span>`; }).join('');
    const row = (r) => { const pz = (r.prios || []).map((d, i) => { const c = cnt(d), dis = c.ok >= c.cap && r.day !== d, past = dtPast(F, d);
        return r.ex || !['angefragt', 'warteliste', 'neu_waehlen'].includes(r.status) ? `<span class="tk-dtpz${r.day === d ? ' on' : ''}">${DT_NUM[i]} ${dtDay(d)}</span>` : `<button class="bbtn${i === 0 ? ' ok' : ''}" type="button" data-dtk="${r.id}|zugesagt|${d}"${dis || past ? ' disabled' : ''}>${DT_NUM[i]} ${dtDay(d)} zusagen</button>`; }).join('');
      const pv = dtWert(F, false, r.stufe || 0);
      return `<li class="tk-dtr s-${r.status}"><span class="tk-dtn"><b>${esc(r.name || 'Mitglied')}</b><small>Karte ${esc(r.card || '—')} · ${F.lv[r.stufe || 0][0]} (${esc(F.lv[r.stufe || 0][1])}) · ${r.film ? 'mit Video ' + dtE(r.wert) + ', ohne Film ' + dtE(pv) + (r.filmed ? ' · gefilmt' : '') : 'ohne Video ' + dtE(r.wert)}${r.mit ? ' · Gegner: ' + esc(r.mit) : ''}${r.ex ? ' · Beispieldaten' : ''}</small></span>
        <span class="tk-dttr${r.film ? ' v' : ''}" title="Rang ${dtRank(r)}${r.film ? ' (inkl. +' + DT_VID + ' Video)' : ''} · Stempel ${r.treue.stamps} (laut App) · ${r.treue.cards} volle Karten · ${r.treue.months} Monate · ${r.treue.da}× dabei${r.treue.nicht_da ? ' · ' + r.treue.nicht_da + '× nicht gekommen' : ''}"><b>${dtRank(r)}</b><small>${r.film ? '🎥 Rang' : 'Rang'}</small></span><span class="tk-dtst">${DT_ST[r.status] ? DT_ST[r.status][0] : esc(r.status)}${r.day ? ' · ' + dtDay(r.day) : ''}</span>
        <div class="tk-dtps">${pz}</div>
        ${r.ex ? '' : `<div class="oc-a tk-res">${r.status === 'zugesagt' && r.film && !r.filmed ? `<button class="bbtn" type="button" data-dtk="${r.id}|film">${ICON.camera}Gefilmt (+${WK_RUHM.film})</button>` : ''}${(DT_ACT[r.status] || []).map(([a, l, cl]) => `<button class="bbtn ${cl}" type="button" data-dtk="${r.id}|${a}">${l}</button>`).join('')}</div>`}</li>`; };
    return `<article class="tk-dt" style="--c:${F.c}"><div class="tk-rh"><span class="tk-e" aria-hidden="true">${F.e}</span><span class="tk-rt"><b>${esc(F.n)} · jeden ${DT_WDL[F.wd]}</b><small>Gutschein ${F.wv.map(dtE).join(' / ')} mit Video · ${DT_WO.map(dtE).join(' / ')} ohne</small></span></div>
      <div class="tk-dtdays">${head}</div>${R.length ? `<ol class="tk-dtl">${R.map(row).join('')}</ol>` : '<p class="nx-empty">Noch keine Anfragen.</p>'}</article>`; };
  return `<h3>Drehtage <small>${live ? 'Live' : 'Demo'} · ${nOpen} offene Anfrage${nOpen === 1 ? '' : 'n'}</small></h3>
    <p class="tk-note">${ICON.heart}Rang = Treue + Video-Vorrang (+${DT_VID}). Treue: Stempel (laut App – kurz prüfen) ×10 · volle Karten ×60 · Monate im Club ×5 · dabei gewesen ×15 · nicht gekommen −30. „Nach Treue vergeben“ füllt einen Tag; wer danach keinen freien Wunschtermin mehr hat, bekommt „Neu wählen“.</p>
    ${WK_DT.map(card).join('')}
    <p class="tk-note">${ICON.shield}Vor dem Dreh: Alter und Allergien prüfen, Einwilligung zum Filmen kurz bestätigen lassen. Gefilmt wird nur mit dem Laden-Handy. Gutschein-Wert: mit Video nur, wenn auch gefilmt wurde.${live ? '' : ' Demo · andere Anfragen sind Beispieldaten.'}</p>`;
}
function dtThekeHTML() { if (!S.wk || !Array.isArray(S.wk.tm)) return ''; if (dtLive()) setTimeout(() => dtAdmLoad(false), 0); return `<section class="bcard tk-dtp" id="tkDt" aria-live="polite">${dtThekeInner()}</section>`; }
/* Theke-Aktion: gibt Meldung (oder null) zurück */
async function dtThekeAct(id, a, d) {
  if (!dtLive()) return dtLocalSet(id, a, d);
  try {
    const r = a === 'film' ? await SB.rpc('sd_dreh_set', { p_id: id, p_status: null, p_day: null, p_filmed: true }) : await SB.rpc('sd_dreh_set', { p_id: id, p_status: a, p_day: d || null, p_filmed: null });
    await dtAdmLoad(true); return r && r.ok ? (a === 'film' ? 'Gefilmt eingetragen' : 'Status: ' + DT_ST[a][0] + (d ? ' · ' + dtDay(d) : '')) : (r && r.reason) || 'Das hat nicht geklappt.';
  } catch (e) { return e.message; }
}
/* Vorführung: gleiche Logik wie sd_dreh_auto (nur eigene Anfragen sind echt veränderbar) */
function dtLocalAuto(f, d) {
  const F = dtF(f); let n = 0, w = 0;
  dtList().filter((b) => b.f === f && (b.st === 'angefragt' || b.st === 'warteliste') && (b.p || []).includes(d)).sort((a, b) => (b.film ? 1 : 0) - (a.film ? 1 : 0) || a.p.indexOf(d) - b.p.indexOf(d)).forEach((b) => {
    const c = dtCount(F, d);
    if (c.ok < F.cap) { dtLocalSet(b.id, 'zugesagt', d); n++; }
    else if (!b.p.some((x) => x > d && !dtDayWhy(F, x) && dtCount(F, x).ok < F.cap)) { const prev = b.st; b.st = 'neu_waehlen'; dtTell(b, prev); w++; }
  });
  return n ? 'Nach Treue vergeben · ' + n + ' Zusage' + (n > 1 ? 'n' : '') : w ? 'Tag voll · ' + w + '× „Neu wählen“' : 'Nichts zu vergeben.';
}
async function dtThekeAuto(f, d) {
  if (!dtLive()) return dtLocalAuto(f, d);
  try { const r = await SB.rpc('sd_dreh_auto', { p_fmt: f, p_day: d }); await dtAdmLoad(true); return r && r.ok ? 'Nach Treue vergeben · ' + r.zugesagt + ' zugesagt' + (r.neu_waehlen ? ', ' + r.neu_waehlen + '× neu wählen' : '') : 'Das hat nicht geklappt.'; } catch (e) { return e.message; }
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
