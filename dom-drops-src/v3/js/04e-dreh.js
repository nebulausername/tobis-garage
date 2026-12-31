/* ==========================================================================
   §66–§68 DREHTAGE · jeden Freitag 17–19 Uhr · 4 Challenges · Gutschein je nach Gewinnstufe
   Ablauf: Freischaltung je Challenge (§107) → 1 bis 3 Challenges nach Priorität (①②③) → einen der nächsten 3 Freitage →
   mit/ohne Video + Gewinnstufe → Anfrage → Laden teilt eine der 3 Challenges zu (nach Treue, mit Video +20 Vorrang).
   Sind alle 3 voll: „Neu wählen“. Am Freitag ruft die Theke („Jetzt rufen“), Dreh ca. 10–25 Min.
   Absagen nach Zusage nur bis 16:30 Uhr; 3 Absagen nach Zusage oder Nicht-Erscheinen = dauerhaft gesperrt (Konto).
   Echt (ohne ?demo): Supabase-Tabelle sd_dreh über geprüfte Funktionen (sd_dreh_*), nur eigene Daten, Belegung nur als
   Zahl, Zuteilung nur mit Inhaber-Konto (is_admin). Stempel liegen in dieser Version auf dem Gerät und gehen „laut App“ ein.
   Vorführmodus (?demo): alles auf diesem Gerät, Anfragen anderer sind Beispieldaten.
   Regeln: freiwillig, Abbruch jederzeit, kein Extrem-Chili, nur das Personal filmt; Gutscheine nie für Vapes, Alkohol, Energy.
   ========================================================================== */
const DT_WO = [100, 200, 300]; /* ohne Video: 1 / 2 / 3 € · §107 Werte gesenkt (gleich wie sd_dreh_cfg) */
const WK_DT = [
  { id: 'chip', wd: 4, n: 'Schärfster Chip', e: '🌶️', c: '#FF8A6B', h: 1020, cap: 3, age: 16, k: 'Die Hot-Chip-Leiter – wie weit kommst du?',
    food: 'Scharfe Chips mit Chili (Capsaicin); kann Senf, Sellerie, Soja und Gluten enthalten',
    r: ['3 Stufen, jede schärfer – nur normale Chips aus dem Handel, kein Extrem-Chili', 'Zwischen den Stufen nichts trinken – Milch steht bereit, Abbruch jederzeit okay'],
    lv: [['Leicht', 'Stufe 1 + 2, je 60 Sekunden ohne Trinken'], ['Mittel', 'Alle 3 Stufen, je 60 Sekunden'], ['Profi', 'Alle 3 Stufen, je 90 Sekunden']], wv: [300, 500, 800] },
  { id: 'duell', wd: 4, n: 'Sauer oder normal?', e: '🍬', c: '#FFF07A', h: 1020, cap: 4, duo: true, age: 0, k: 'Errate, welchen Bonbon dein Gegner gegessen hat',
    food: 'Saure und normale Bonbons (Zucker, Zitronensäure, Farbstoffe)',
    r: ['Das Personal lost verdeckt aus: saurer oder normaler Bonbon', 'Pokerface! Du tippst: sauer oder normal? Dann wird getauscht'],
    lv: [['Leicht', 'Beste aus 3 Runden'], ['Mittel', 'Beste aus 5 Runden'], ['Profi', 'Beste aus 7 Runden']], wv: [200, 300, 500] },
  { id: 'fisch', wd: 4, n: 'Stinkendster Fisch der Welt', e: '🐟', c: '#BDF5D0', h: 1020, cap: 2, age: 16, k: 'Surströmming – gilt als stinkendster Fisch der Welt',
    food: 'Surströmming: fermentierter Hering (Fisch, Salz) auf Knäckebrot (Weizen, Roggen)',
    r: ['Die Dose öffnet nur das Personal – draußen an der frischen Luft', 'Eimer und Wasser stehen bereit – Aufgeben ist keine Schande'],
    lv: [['Leicht', '30 Sekunden durchhalten'], ['Mittel', '60 Sekunden durchhalten'], ['Profi', '90 Sekunden durchhalten']], wv: [400, 700, 1000] },
  { id: 'box', wd: 4, n: 'Die richtige Box', e: '📦', c: '#C9B8FF', h: 1020, cap: 3, age: 0, k: 'Nur eine Box hat den Gutschein – welche nimmst du?',
    food: '',
    r: ['Verschlossene Boxen – nur in einer liegt der Gutschein, das Personal mischt vor der Kamera', 'Du darfst die Boxen anheben und schütteln – dann entscheidest du dich'],
    lv: [['Leicht', '1 aus 3 Boxen'], ['Mittel', '1 aus 4 Boxen'], ['Profi', '1 aus 5 Boxen – um 6 €']], wv: [300, 400, 600] }
];
const DT_MAX = 2, DT_WIN = 100, DT_VID = 20, DT_STRIKES = 3; /* DT_VID: Vorrang mit Video (wie sd_dreh_auto) */
const DT_H = 1020, DT_END = 1140, DT_CXL = 990; /* Freitag 17:00–19:00, absagen bis 16:30 (wie sd_dreh_cancel) */
const DT_WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], DT_WDL = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
/* Feste Feier- und Sondertage ohne Dreh (gleiche Liste prüft der Server in sd_dreh_off) */
const DT_OFF = { '01-01': 'Neujahr', '05-01': 'Tag der Arbeit', '10-03': 'Tag der Deutschen Einheit', '12-24': 'Heiligabend', '12-25': '1. Weihnachtstag', '12-26': '2. Weihnachtstag', '12-31': 'Silvester' };
const DT_ST = {
  angefragt: ['Angefragt', 'Wir teilen dir eine deiner Challenges zu – nach Treue und Andrang. Du bekommst vor dem Freitag Bescheid.'],
  zugesagt: ['Zugesagt', 'Du bist dabei! Komm Freitag zwischen 17 und 19 Uhr vorbei – wir sagen dir Bescheid, wann du dran bist. Vor Ort erfährst du, wie lange es noch dauert.'],
  warteliste: ['Warteliste', 'Gerade ist alles voll. Sagt jemand ab, rückst du nach – du bekommst eine Nachricht.'],
  neu_waehlen: ['Neu wählen', 'Deine Challenges sind an diesem Freitag leider voll. Wähl bitte neu – andere Challenges oder einen anderen Freitag.'],
  abgelehnt: ['Diesmal nicht', 'Diesmal hat es nicht geklappt. Sammel weiter Stempel – deine Treue zählt beim nächsten Mal.'],
  abgesagt: ['Abgesagt', 'Du hast abgesagt.'], da: ['Mitgemacht', 'Danke fürs Mitmachen!'], gewonnen: ['Gewonnen', 'Stark – du hast gewonnen!'], nicht_da: ['Nicht gekommen', 'Du warst nicht da – das zählt als Absage.']
};
const DT_OPEN = ['angefragt', 'zugesagt', 'warteliste', 'neu_waehlen'];
const DT = { cnt: {}, treue: null, strikes: 0, blocked: false, at: 0, busy: null, err: '', adm: null, admAt: 0, admBusy: null, poll: null };
const dtLive = () => typeof REAL !== 'undefined' && REAL && SB.on;
const dtAdd = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const dtMon = (iso) => dtAdd(iso, -((new Date(iso + 'T12:00:00Z').getUTCDay() + 6) % 7));
const dtDay = (iso) => +iso.slice(8) + '.' + +iso.slice(5, 7) + '.';
const dtHm = (m) => String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const dtF = (id) => WK_DT.find((F) => F.id === id);
const dtWhen = (iso, long) => (long ? 'Freitag, ' : 'Fr ') + dtDay(iso) + ' · 17–19 Uhr';
const dtList = () => (S.wk && Array.isArray(S.wk.tm) ? S.wk.tm : []);
const dtE = (c) => (c % 100 ? (c / 100).toFixed(2).replace('.', ',') : String(c / 100)) + '\u00a0€';
const dtWert = (F, film, s) => (film ? F.wv : DT_WO)[s];
/* Spanne über die 3 Wunsch-Challenges (der genaue Wert hängt an der zugeteilten) */
function dtSpan(p, film, s) { const v = (p || []).map(dtF).filter(Boolean).map((F) => dtWert(F, film, s)); if (!v.length) return ''; const a = Math.min(...v), b = Math.max(...v); return a === b ? dtE(a) : dtE(a).replace('\u00a0€', '') + '–' + dtE(b); }
const dtMaxV = (p) => Math.max(...(p || []).map(dtF).filter(Boolean).map((F) => F.wv[2]));
function dtPast(iso, end) { const b = berlin(); return iso < b.date || (iso === b.date && b.min >= (end ? DT_END : DT_H)); }
/* Die nächsten 3 Freitage (diese, nächste, übernächste Woche) – wie sd_dreh_fridays */
function dtFridays() {
  const b = berlin(); let f = dtAdd(b.date, (5 - new Date(b.date + 'T12:00:00Z').getUTCDay() + 7) % 7);
  if (f === b.date && b.min >= DT_H) f = dtAdd(f, 7);
  return [f, dtAdd(f, 7), dtAdd(f, 14)];
}
const DT_WK = ['Diese Woche', 'Nächste Woche', 'Übernächste Woche', 'In 3 Wochen'];
const dtWk = (iso) => DT_WK[Math.min(3, Math.round((Date.parse(dtMon(iso)) - Date.parse(dtMon(berlin().date))) / 6048e5))] || '';
const dtFa = (b) => dtF(b.fa) || null;
const dtDone = (b) => dtPast(b.d, true);
/* Volle Stempelkarten (für Treue) + Stempel gesamt (für die Freischaltung).
   Vorführung: Vorschau mit allen Challenges per Knopf (gekennzeichnet) */
const dtCards = () => wkStats().cards || 0;
const dtMinSt = () => Math.min(...WK_CH.map((c) => wkUnl(c.id)[0] || 99)), dtMaxSt = () => Math.max(1, ...WK_CH.map((c) => wkUnl(c.id)[0]));
const dtStamps = () => { const n = wkStats().stamps || 0; return !dtLive() && S.wk && S.wk.dt2 ? Math.max(n, dtMaxSt()) : n; };
const dtStats = () => Object.assign(wkStats(), { stamps: dtStamps() });
/* §107 je Challenge: frei über Stempel, gültige Einladungen oder angemeldete Freunde */
const dtOpen = (id) => { const c = WK_CH.find((x) => x.id === id); return !!c && wkUnlock(c, dtStats()).ok; };
const dtLocked = () => !WK_DT.some((F) => dtOpen(F.id));
const dtTop = () => dtE(Math.max(...WK_DT.map((F) => F.wv[2])));
/* Absagen nach Zusage + Nicht-Erscheinen; ab 3 dauerhaft gesperrt (Server: sd_dreh_block) */
const dtStrikes = () => (dtLive() ? DT.strikes | 0 : dtList().filter((x) => x.strike || x.st === 'nicht_da').length);
const dtBlocked = () => (dtLive() ? !!DT.blocked : !!(S.wk && S.wk.dtb) || dtStrikes() >= DT_STRIKES);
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
/* Belegung je Freitag + Challenge: echt vom Server (null = lädt), Vorführung aus Beispieldaten + eigener Anfrage */
function dtCount(f, iso) {
  const F = dtF(f); if (!F) return null;
  if (dtLive()) return DT.cnt[f + '|' + iso] || null;
  const h = kkH('dt:' + f + ':' + iso) >>> 0, ok = Math.min(F.cap - 1, h % F.cap), req = (h >>> 3) % (F.cap + 3);
  const mine = dtList().filter((b) => b.d === iso && b.st !== 'abgesagt');
  return { cap: F.cap, ok: ok + mine.filter((b) => b.fa === f && ['zugesagt', 'da', 'gewonnen'].includes(b.st)).length, req: req + mine.filter((b) => (b.st === 'angefragt' || b.st === 'warteliste') && (b.p || []).includes(f)).length };
}
const dtUp = () => dtList().filter((x) => DT_OPEN.includes(x.st) && !dtDone(x)).sort((a, b) => a.d.localeCompare(b.d));
const dtOnDay = (iso, self) => dtUp().find((x) => x.d === iso && x.id !== self);
/* Punkte aus Ergebnissen (einmalig je Termin über ref) */
function dtApply(b) {
  const F = dtFa(b), ref = 'dt:' + b.id; if (!F) return 0; let p = 0;
  if (b.st === 'da' || b.st === 'gewonnen') p += wkAdd(WK_RUHM.try, 'Drehtag mitgemacht · ' + F.n, 'try', ref) ? WK_RUHM.try : 0;
  if (b.st === 'gewonnen') p += wkAdd(DT_WIN, 'Drehtag gewonnen · ' + F.n, 'win', ref) ? DT_WIN : 0;
  if (b.filmed) p += wkAdd(WK_RUHM.film, 'Gefilmt · Drehtag ' + F.n, 'film', ref) ? WK_RUHM.film : 0;
  return p;
}
/* Preis beim Sieg: gewählte Stufe der zugeteilten Challenge; mit Video-Wahl, aber nicht gefilmt = Wert ohne Video */
const dtPrize = (b) => { const F = dtFa(b); return F ? dtWert(F, b.film && b.filmed, b.stufe || 0) : 0; };
/* Nachricht bei Statuswechsel (Glocke) */
function dtTell(b, prev) {
  const F = dtFa(b) || dtF((b.p || [])[0]); if (!F || b.st === prev) return;
  if (b.st === 'zugesagt') inboxAdd('Du bist dabei: ' + F.n + ' · ' + dtWhen(b.d) + '. Es geht um ' + dtE(b.wert) + '. Wir sagen dir vor Ort Bescheid, wann du dran bist – der Dreh dauert ca. 10–25 Min.', 'cal', { big: F.e, kick: 'Zusage!' });
  else if (b.st === 'neu_waehlen') inboxAdd('Drehtag ' + dtWhen(b.d) + ': Deine Challenges sind leider voll. Wähl jetzt neu – andere Challenges oder ein anderer Freitag.', 'cal', { big: '🔁', kick: 'Neu wählen' });
  else if (b.st === 'warteliste') inboxAdd('Drehtag ' + dtWhen(b.d) + ': Gerade ist alles voll – du stehst auf der Warteliste und rückst nach, wenn jemand absagt.', 'cal', { big: '⏳', kick: 'Warteliste' });
  else if (b.st === 'abgelehnt') inboxAdd('Drehtag: Diesmal hat es nicht geklappt. Sammel weiter Stempel – nächstes Mal bist du weiter vorn!', 'cal', { big: F.e, kick: 'Diesmal nicht' });
  else if (b.st === 'gewonnen') inboxAdd('Gewonnen beim ' + F.n + '! +' + (WK_RUHM.try + DT_WIN) + ' Punkte und ' + dtE(dtPrize(b)) + '-Gutschein – an der Theke.', 'trophy', { big: F.e, kick: 'Sieg!' });
  else if (b.st === 'da') inboxAdd('Danke fürs Mitmachen beim ' + F.n + '! +' + WK_RUHM.try + ' Punkte.', 'trophy', { big: F.e, kick: 'Mitgemacht' });
}
/* „Du bist dran“ – kommt an, sobald die App offen ist (kein Push) */
function dtTellCall(b) { const F = dtFa(b); if (!F || b.cs) return; b.cs = 1; inboxAdd('Du bist gleich dran: ' + F.n + '! Komm bitte zur Theke.', 'bell', { big: '📣', kick: 'Du bist dran!' }); toast('Du bist gleich dran: ' + F.n + '! Komm bitte zur Theke.', 'bell', null, { big: '📣', kick: 'Du bist dran!' }); buzz([40, 60, 40, 60, 80]); }
/* --- Server (nur echt) --- */
function dtSync(force) {
  if (!dtLive() || !S.wk) return Promise.resolve(false);
  if (DT.busy) return DT.busy;
  if (!force && Date.now() - DT.at < 20000) return Promise.resolve(false);
  DT.busy = Promise.all([SB.rpc('sd_dreh_mine'), SB.rpc('sd_dreh_slots')]).then(([mine, slots]) => {
    const old = new Map(dtList().map((x) => [x.id, x]));
    S.wk.tm = (mine && mine.rows || []).map((r) => { const o = old.get(r.id) || {}, p = (r.prios || []).filter(dtF); if (!p.length) return null;
      return { id: r.id, p, fa: r.fmt || null, f: r.fmt || p[0], d: r.day, day: r.day, st: r.status, film: !!r.film, stufe: r.stufe | 0, wert: r.wert || 0, filmed: !!r.filmed, mit: r.mit || '', called: r.called ? Date.parse(r.called) || 1 : 0, cs: o.cs || 0, t: Date.parse(r.at) || Date.now(), rem: o.rem || 0 }; }).filter(Boolean);
    DT.treue = mine && mine.treue || null; DT.strikes = mine && mine.strikes | 0; DT.blocked = !!(mine && mine.blocked); DT.cnt = {};
    (slots || []).forEach((x) => { DT.cnt[x.fmt + '|' + x.day] = { cap: x.cap, ok: x.ok, req: x.req }; });
    S.wk.tm.forEach((b) => { const o = old.get(b.id); if (o && o.st !== b.st) dtTell(b, o.st); if (b.st === 'zugesagt' && b.called && b.d === berlin().date) dtTellCall(b); dtApply(b); });
    DT.at = Date.now(); DT.err = ''; DT.busy = null; commit('club'); dtPoll(); return true;
  }, (e) => { DT.busy = null; DT.at = Date.now(); DT.err = (e && e.message) || 'Keine Verbindung.'; if (Pager.cur() === 3) renderChallenges(); return false; });
  return DT.busy;
}
/* Am Drehtag (16:30–19:10) mit Zusage: alle 45 s nachsehen, ob wir dich rufen – nur solange die App offen ist */
function dtPoll() {
  if (!dtLive() || DT.poll) return; const b = berlin();
  if (b.min < DT_CXL || b.min > DT_END + 10 || !dtUp().some((x) => x.st === 'zugesagt' && x.d === b.date)) return;
  DT.poll = setInterval(() => { const n = berlin(); if (n.date !== b.date || n.min > DT_END + 10) { clearInterval(DT.poll); DT.poll = null; return; } if (!document.hidden) dtSync(true); }, 45000);
}
/* Prüfungen (gleiche Regeln wie sd_dreh_request / sd_dreh_daycheck / sd_dreh_prioscheck) */
function dtDayWhy(iso) {
  if (!/^\d{4}-\d\d-\d\d$/.test(iso || '')) return 'Bitte einen Freitag wählen.';
  if (DT_OFF[iso.slice(5)]) return 'Kein Dreh: ' + DT_OFF[iso.slice(5)];
  if (!dtFridays().includes(iso)) return 'Wähl einen der nächsten 3 Freitage.';
  return '';
}
function dtPrioWhy(p) { return Array.isArray(p) && p.length >= 1 && p.length <= 3 && new Set(p).size === p.length && p.every(dtF) ? '' : 'Bitte 1 bis 3 verschiedene Challenges wählen.'; }
function dtCheck(p, day, self) {
  if (dtBlocked()) return 'Du bist für Drehtage gesperrt (3× abgesagt oder nicht gekommen).';
  if (dtLocked()) return 'Noch ist keine Challenge frei: ' + WK_CH[0].n + ' gibt es ' + wkNeedTxt(WK_CH[0].id) + '.';
  const w = dtPrioWhy(p) || dtDayWhy(day); if (w) return w;
  const zu = p.find((f) => !dtOpen(f)); if (zu) return '„' + dtF(zu).n + '“ ist noch gesperrt: frei ' + wkNeedTxt(zu) + '.';
  if (dtOnDay(day, self)) return 'Für diesen Freitag hast du schon eine Anfrage.';
  if (!self && dtUp().length >= DT_MAX) return 'Du hast schon ' + DT_MAX + ' offene Anfragen. Sag eine ab, damit alle drankommen.';
  return '';
}
/* Vorführung: Anfrage lokal anlegen */
function dtReserve(p, day, o = {}) {
  const why = dtCheck(p, day); if (why) return { ok: false, why };
  const s = Math.max(0, Math.min(2, o.stufe | 0)), b = { id: 'dt' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), p: p.slice(), fa: null, f: p[0], d: day, day, t: Date.now(), film: !!o.film, stufe: s, wert: 0, mit: String(o.mit || '').trim().slice(0, 24), st: 'angefragt', filmed: false, called: 0, strike: false };
  S.wk.tm.push(b); S.wk.tm = S.wk.tm.slice(-60);
  notify('Drehtag-Anfrage · ' + dtWhen(day), meName() + ' · ' + p.map((f, i) => DT_NUM[i] + ' ' + dtF(f).n).join(' ') + ' · ' + (b.film ? 'mit Video' : 'ohne Video') + ' · Treue ' + dtTreue().score, 'cal', 'ch', 'n-' + b.id);
  return { ok: true, b, st: b.st };
}
async function dtRequest(p, day, o = {}) {
  if (!dtLive()) return dtReserve(p, day, o);
  const why = dtCheck(p, day); if (why) return { ok: false, why };
  const t = dtTreueLocal(), mit = String(o.mit || '').trim().slice(0, 24);
  try {
    const r = await SB.rpc('sd_dreh_request', { p_day: day, p_prios: p, p_film: !!o.film, p_stufe: o.stufe | 0, p_mit: mit || null, p_stamps: t.stamps, p_cards: t.cards, p_inv: Math.min(200, wkStats().inv) });
    if (!r || !r.ok) return { ok: false, why: (r && r.reason) || 'Das hat nicht geklappt. Bitte versuch es nochmal.' };
    const b = { id: r.id, p: p.slice(), fa: null, f: p[0], d: day, day, st: r.status, film: !!o.film, stufe: o.stufe | 0, wert: 0, filmed: false, mit, called: 0, t: Date.now() };
    S.wk.tm = dtList().filter((x) => x.id !== b.id).concat(b); DT.treue = r.treue || DT.treue;
    dtSync(true); return { ok: true, b, st: r.status };
  } catch (e) { return { ok: false, why: e.message }; }
}
/* Neu wählen (bei „Neu wählen“ oder solange noch nicht zugesagt): Challenges und/oder Freitag */
async function dtRepick(b, p, day) {
  const why = dtCheck(p, day, b.id); if (why) return why;
  if (dtLive()) { try { const r = await SB.rpc('sd_dreh_repick', { p_id: b.id, p_prios: p, p_day: day }); if (!r || !r.ok) return (r && r.reason) || 'Das hat nicht geklappt.'; } catch (e) { return e.message; } }
  Object.assign(b, { p: p.slice(), f: p[0], fa: null, d: day, day, wert: 0, st: 'angefragt' }); if (dtLive()) dtSync(true); return '';
}
/* Absagen nach Zusage nur bis 16:30 am Freitag */
const dtCanCancel = (b) => { if (b.st !== 'zugesagt') return true; const n = berlin(); return b.d > n.date || (b.d === n.date && n.min <= DT_CXL); };
const DT_LATE = 'Absagen geht nur bis 30 Minuten vorher (16:30 Uhr). Ruf bitte direkt im Laden an.';
/* Gibt { err } oder { strike, strikes, blocked } zurück */
async function dtWithdraw(b) {
  const z = b.st === 'zugesagt';
  if (!dtCanCancel(b)) return { err: DT_LATE };
  if (dtLive()) {
    try { const r = await SB.rpc('sd_dreh_cancel', { p_id: b.id }); if (!r || !r.ok) return { err: (r && r.reason) || 'Absagen ging nicht – der Termin ist vielleicht schon vorbei.' }; DT.strikes = r.strikes | 0; DT.blocked = !!r.blocked; }
    catch (e) { return { err: e.message }; }
    b.st = 'abgesagt'; dtSync(true); return { strike: z, strikes: DT.strikes, blocked: DT.blocked };
  }
  if (z) { b.st = 'abgesagt'; b.strike = true; if (dtStrikes() >= DT_STRIKES) S.wk.dtb = true; }
  else { const i = dtList().findIndex((x) => x.id === b.id); if (i > -1) S.wk.tm.splice(i, 1); }
  return { strike: z, strikes: dtStrikes(), blocked: dtBlocked() };
}
const dtCancel = (id) => { const i = dtList().findIndex((x) => x.id === id); if (i < 0) return false; S.wk.tm.splice(i, 1); return true; };
/* Vorführung: Theke entscheidet lokal (gleiche Regeln wie sd_dreh_set). Gibt Meldung oder null zurück */
function dtLocalSet(id, a, fmt) {
  const b = dtList().find((x) => x.id === id); if (!b) return null;
  const who = kkMeName(), prev = b.st;
  if (a === 'film') { if (!b.film || b.filmed || !b.fa) return null; b.filmed = true; dtApply(b); return 'Gefilmt · +' + WK_RUHM.film + ' Punkte für ' + who; }
  if (a === 'call') { if (b.st !== 'zugesagt') return 'Nur zugesagte Teilnehmer rufen.'; b.called = Date.now(); b.cs = 0; dtTellCall(b); return who + ' wird gerufen 📣'; }
  if (!DT_ST[a] || a === 'abgesagt' || prev === 'gewonnen') return null;
  if (a === 'zugesagt') {
    const F = dtF(fmt); if (!F || !(b.p || []).includes(fmt)) return 'Bitte eine der Wunsch-Challenges wählen.';
    if (prev === 'zugesagt' && b.fa === fmt) return null;
    const c = dtCount(fmt, b.d); if (c && c.ok >= F.cap) return 'Diese Challenge ist an dem Freitag voll.';
    b.fa = fmt; b.f = fmt; b.wert = dtWert(F, b.film, b.stufe || 0);
  } else if (['da', 'gewonnen', 'nicht_da'].includes(a)) { if (!b.fa) return 'Erst eine Challenge zuteilen.'; if (a === prev) return null; }
  else { if (a === prev) return null; b.fa = null; b.f = b.p[0]; b.wert = 0; b.called = 0; }
  b.st = a; dtTell(b, prev); const p = dtApply(b), F = dtFa(b) || dtF(b.p[0]);
  if (a === 'nicht_da' && dtStrikes() >= DT_STRIKES) S.wk.dtb = true;
  if (a === 'gewonnen') {
    const v = dtPrize(b), ok = wkBud().left >= v;
    if (ok) { S.kk.rw.unshift({ id: kkCode(), r: 'ch3', t: Date.now(), st: 'open', title: dtE(v) + '-Gutschein · ' + F.n, val: v }); S.wk.bud.push({ t: Date.now(), c: v, k: 'win', pz: 'dt', ref: 'dt:' + b.id }); }
    addLog('Drehtag ' + F.n + ': ' + who + ' gewinnt' + (ok ? ' · ' + dtE(v) + '-Gutschein' : ' · Topf leer, nur Punkte'), 'Theke');
    return who + ' gewinnt · +' + p + ' Punkte' + (ok ? ' · ' + dtE(v) + '-Gutschein' : ' · Topf leer, kein Gutschein');
  }
  addLog('Drehtag ' + dtDay(b.d) + ': ' + who + ' → ' + DT_ST[a][0] + (b.fa ? ' (' + F.n + ')' : ''), 'Theke');
  return who + ' → ' + DT_ST[a][0] + (a === 'zugesagt' ? ': ' + F.e + ' ' + F.n + ' am ' + dtWhen(b.d) : '') + (a === 'nicht_da' ? ' · zählt als Absage (' + dtStrikes() + '/' + DT_STRIKES + ')' : '') + (p ? ' · +' + p + ' Punkte' : '');
}
const dtTheke = dtLocalSet;
/* Erinnerung in der Glocke für zugesagte Termine: am Vortag und am Freitag selbst (einmal je Termin) */
function dtRemind() {
  if (!S.wk || !Array.isArray(S.wk.tm)) return;
  const t = berlin().date, tm = dtAdd(t, 1); let ch = false;
  dtUp().forEach((b) => { const F = dtFa(b); if (!F || b.st !== 'zugesagt' || (b.d !== t && b.d !== tm)) return; const k = b.d === t ? 2 : 1; if ((b.rem || 0) >= k) return; b.rem = k; ch = true;
    inboxAdd((k === 2 ? 'Heute' : 'Morgen') + ' 17–19 Uhr: ' + F.n + ' um ' + dtE(b.wert) + '. Wir sagen dir Bescheid, wann du dran bist. Kannst du nicht? Absagen bis 16:30 Uhr in der App.', 'cal', { big: F.e, kick: 'Erinnerung' }); });
  if (ch) save(); dtPoll();
}
/* Kalender-Datei (.ics) – nur für zugesagte Termine, Freitag 17–19 Uhr */
function dtIcs(id) {
  const b = dtList().find((x) => x.id === id), F = b && dtFa(b); if (!F) return;
  const tx = (s) => String(s).replace(/[\\,;]/g, '\\$&'), d = b.d.replace(/-/g, '');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dein Candyshop//Drehtage//DE', 'BEGIN:VEVENT', 'UID:' + b.id + '@dein-candyshop', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
    'DTSTART;TZID=Europe/Berlin:' + d + 'T170000', 'DTEND;TZID=Europe/Berlin:' + d + 'T190000', 'SUMMARY:' + tx(F.e + ' ' + F.n + ' · Drehtag bei ' + S.settings.name), 'LOCATION:' + tx(S.settings.address),
    'DESCRIPTION:' + tx('Zwischen 17 und 19 Uhr – wir sagen dir Bescheid, wann du dran bist. Dreh ca. 10–25 Min. Absagen bis 16:30 Uhr in der App.'), 'BEGIN:VALARM', 'TRIGGER:-PT1H', 'ACTION:DISPLAY', 'DESCRIPTION:' + tx('Gleich ist Drehtag'), 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'drehtag-' + b.d + '.ics'; document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast('Kalender-Datei gespeichert – öffnen, um den Termin einzutragen.', 'cal');
}
/* --- Kunde: Bereich auf der Challenges-Seite --- */
const dtPill = (st) => `<span class="wk-dtpill s-${st}">${DT_ST[st] ? DT_ST[st][0] : ''}</span>`;
const DT_NUM = ['①', '②', '③'];
const dtEm = (p, fa) => (p || []).map((f, i) => { const F = dtF(f); return F ? `<span class="${fa === f ? 'on' : fa ? 'off' : ''}" title="${DT_NUM[i]} ${esc(F.n)}">${F.e}</span>` : ''; }).join('');
function dtHTML(o = {}) {
  if (!S.wk || !Array.isArray(S.wk.tm)) return o.parts ? null : '';
  setTimeout(dtRemind, 0); if (dtLive()) setTimeout(() => dtSync(false), 0);
  const live = dtLive(), up = dtUp(), tr = dtTreue(), stn = dtStamps(), lock = dtLocked(), blk = dtBlocked(), sk = dtStrikes(), fr = dtFridays(), maxV = dtMaxV(WK_DT.map((F) => F.id));
  const info = `<ul class="wk-dtinfo"><li>${ICON.cal}<span><b>Jeden Freitag</b><small>17–19 Uhr</small></span></li><li>${ICON.clock}<span><b>ca. 10–25 Min.</b><small>meist nur Warten</small></span></li><li>${ICON.bell}<span><b>Wir rufen dich</b><small>wenn du dran bist</small></span></li></ul>`;
  const frs = `<ol class="wk-dtfr" aria-label="Die nächsten 3 Freitage">${fr.map((d) => { const hol = DT_OFF[d.slice(5)], m = dtOnDay(d), req = WK_DT.reduce((a, F) => { const c = dtCount(F.id, d); return a + (c ? c.req + c.ok : 0); }, 0), cap = WK_DT.reduce((a, F) => a + F.cap, 0);
    return `<li class="${hol ? 'off' : m ? 'mine' : req > cap ? 'hot' : ''}"><small>${dtWk(d)}</small><b>Fr ${dtDay(d)}</b><em>${hol ? esc(hol) + ' · kein Dreh' : m ? DT_ST[m.st][0] : req > cap ? 'Sehr gefragt' : live && !dtCount('box', d) ? '…' : 'Plätze frei'}</em></li>`; }).join('')}</ol>`;
  const card = (F, i) => { const zu = lock || blk || !dtOpen(F.id); return `<li class="wk-dts${zu ? ' s-lock' : ''}" style="--c:${F.c};--i:${i}">
      <span class="wk-dte" aria-hidden="true">${F.e}</span><span class="wk-dti"><small>${esc(F.k)}${F.age ? ' · ab ' + F.age : ''}</small><b>${esc(F.n)}</b>
      <span class="wk-dtv2"><strong>bis ${dtE(F.wv[2])}</strong> mit Video <span>· ohne bis ${dtE(DT_WO[2])}</span></span></span>
      <span class="wk-dtcap">${F.cap} Plätze je Freitag</span>
      <span class="wk-dtcb"><button type="button" class="btn btn-sm btn-g" data-dti="${F.id}" aria-label="${esc(F.n)}: Regeln und Gewinnstufen">${ICON.info}Regeln</button><button type="button" class="btn btn-sm ${zu ? 'btn-g' : 'btn-y'}" data-dtb="${F.id}" aria-label="${esc(F.n)}${zu ? ': noch gesperrt, so schaltest du sie frei' : ' als Favorit ① wählen'}">${zu ? ICON.lock + 'Freischalten' : ICON.flame + 'Als ① wählen'}</button></span></li>`; };
  const mine = up.length ? `<div class="wk-dtm"><b>Deine Anfragen</b><ul>${up.map((b) => { const F = dtFa(b);
    return `<li><button type="button" data-dtm="${b.id}" style="--c:${(F || dtF(b.p[0])).c}"><span class="wk-dtme" aria-hidden="true">${F ? F.e : dtEm(b.p)}</span><span><b>${dtWhen(b.d)} ${dtPill(b.st)}</b><small>${F ? esc(F.n) + ' · ' + dtE(b.wert) : b.p.map((f, k) => DT_NUM[k] + ' ' + esc(dtF(f).n)).join(' · ') + ' · bis ' + dtE(b.film ? dtMaxV(b.p) : DT_WO[2])}${b.st === 'zugesagt' && b.called && b.d === berlin().date ? ' · 📣 Du bist dran!' : ''}</small></span>${ICON.chevR}</button></li>`; }).join('')}</ul></div>` : '';
  const gate = blk ? `<div class="wk-dtgate wk-dtblk" role="status"><p><b>${ICON.lock}Du bist für Drehtage gesperrt</b><span>Du hast ${DT_STRIKES}× nach einer Zusage abgesagt oder bist nicht gekommen. Andere Challenges und deine Punkte bleiben dir natürlich.</span></p></div>`
    : lock ? `<div class="wk-dtgate"><p><b>${ICON.lock}Die erste Challenge ist frei ${wkNeedTxt(WK_CH[0].id)}</b><span>Du hast ${stn} von ${dtMinSt()} · 1 Stempel pro Tag ab ${eur(S.settings.stampMin)}.</span></p><span class="wk-dtgb" style="--p:${Math.min(100, Math.round(stn / dtMinSt() * 100))}%" aria-hidden="true"><i></i></span>${live ? '' : '<button type="button" class="btn btn-sm btn-y" data-dtdemo2>Demo: freigeschaltet ansehen</button>'}</div>` : '';
  const strike = sk && !blk ? `<p class="wk-dtstrike" role="status">${ICON.alert}<span><b>${sk} von ${DT_STRIKES} Absagen</b> – bei ${DT_STRIKES} bist du dauerhaft gesperrt. Kannst du nicht, sag bis 16:30 Uhr ab.</span></p>` : '';
  const go = !blk && up.length < DT_MAX ? `<button type="button" class="btn btn-y wk-dtgo" data-dtb="">${lock ? ICON.lock : ICON.sparkle}<span><b>${lock ? 'So kommst du rein' : 'Jetzt mitmachen'}</b><small>${lock ? 'Erste Challenge ' + wkNeedTxt(WK_CH[0].id) : 'Challenges wählen → Freitag wählen → fertig'}</small></span></button>` : '';
  if (o.parts) return { gate, strike, mine, go, frs, lock, blk, up, maxV,
    list: WK_DT.map(card).join(''),
    treue: `<div class="wk-dtt"><p><span aria-hidden="true">🙌</span><span><b>Viele wollen mitmachen.</b> Wer öfter einkauft, kommt zuerst dran.</span></p><button type="button" class="wk-dtts" data-dttreue aria-label="Deine Treue: ${tr.score} Punkte. So wird sie berechnet"><small>Deine Treue</small><b>${tr.score}</b><i aria-hidden="true">?</i></button></div>`,
    err: live && DT.err ? `<p class="wk-dterr">${ICON.alert}<span>${esc(DT.err)}</span><button type="button" class="btn btn-sm btn-g" data-dtre>Nochmal laden</button></p>` : '',
    note: `<p class="kk-note">${live ? 'Live: Anfragen gehen direkt an den Laden.' : 'Demo · Belegung anderer sind Beispieldaten.'} Absagen bis 16:30 Uhr · 3 Absagen = gesperrt. Gutscheine nicht für Vapes, Alkohol oder Energy-Drinks.</p>` };
  return `<section class="wk-dt" aria-labelledby="wkDtH"><div class="wk-dth"><span class="wk-dtic" aria-hidden="true">${ICON.camera}</span><span><small>Probemonat · jeden Freitag 17–19 Uhr</small><h3 id="wkDtH">Spiel um bis zu ${dtE(maxV)}</h3></span><button type="button" class="wk-q" data-dthelp aria-label="Wie funktionieren Drehtage?">?</button></div>
    ${info}
    <p class="wk-dtprobe"><span aria-hidden="true">🧪</span><span><b>Probemonat: diese 4 Challenges, Teilnahme gratis.</b> Danach kommen neue dazu – die beliebtesten bleiben. Was dir am meisten Spaß macht, bestimmst du mit.</span></p>
    <div class="wk-dtt"><p><span aria-hidden="true">🙌</span><span><b>Gerade wollen sehr viele mitmachen!</b> Darum vergeben wir die Plätze nach Treue: Wer öfter bei uns einkauft und Stempel sammelt, kommt zuerst dran. Du wählst bis zu 3 Challenges nach Priorität – eine davon teilen wir dir zu.</span></p>
      <button type="button" class="wk-dtts" data-dttreue aria-label="Deine Treue: ${tr.score} Punkte. So wird sie berechnet"><small>Deine Treue</small><b>${tr.score}</b><i aria-hidden="true">?</i></button></div>
    ${gate}${strike}${mine}${go}${frs}<ol class="wk-dtl">${WK_DT.map(card).join('')}</ol>
    ${live && DT.err ? `<p class="wk-dterr">${ICON.alert}<span>${esc(DT.err)}</span><button type="button" class="btn btn-sm btn-g" data-dtre>Nochmal laden</button></p>` : ''}
    <p class="kk-note">${live ? 'Live: Anfragen gehen direkt an den Laden. Stempel zählen so, wie sie in deiner App stehen – an der Theke wird das geprüft. „Du bist dran“ siehst du, solange die App offen ist.' : 'Demo · auf diesem Gerät: Anfragen und Belegung anderer sind Beispieldaten.'} Absagen bis 30 Min. vorher (16:30 Uhr) · 3 Absagen = dauerhaft gesperrt. Gutscheine gelten fürs Sortiment, nicht für Vapes, Alkohol oder Energy-Drinks.</p></section>`;
}
const dtLvTable = (F) => `<table class="wk-dttb wk-dtlv"><thead><tr><th scope="col">Stufe</th><th scope="col">Ziel</th><th scope="col">🎥 Mit</th><th scope="col">Ohne</th></tr></thead><tbody>${F.lv.map((l, i) => `<tr><th scope="row">${l[0]}</th><td>${esc(l[1])}</td><td><b>${dtE(F.wv[i])}</b></td><td>${dtE(DT_WO[i])}</td></tr>`).join('')}</tbody></table>`;
/* §107 im Regel-Fenster: was fehlt noch, mit allen drei Wegen */
function dtUnHTML(id) {
  const st = dtStats(), ok = dtOpen(id), [s, v, r] = wkUnl(id), row = (n, h, t) => (n ? `<li class="${h >= n ? 'ok' : ''}"><i aria-hidden="true">${h >= n ? ICON.check : ICON.lock}</i><span>${t}</span><em>${Math.min(h, n)} von ${n}</em></li>` : '');
  return `<div class="dt-un${ok ? ' ok' : ''}"><p><b>${ok ? 'Frei für dich' : 'So schaltest du sie frei'}</b><small>ein Weg reicht</small></p><ul>${row(s, st.stamps, 'Stempel')}${row(v, st.inv, 'Einladungen, die mit deinem Code bezahlt haben')}${row(r, st.reg, 'Freunde, die sich angemeldet haben')}</ul></div>`;
}
function dtSheet(F) {
  return `<div class="wk-sheet" style="--c:${F.c}"><p class="wk-dtwhen">${ICON.cal}<span><b>Jeden Freitag, 17–19 Uhr</b><small>Dreh ca. 10–25 Min., meist nur Warten · ${esc(S.settings.name)} · kostenlos${F.age ? ' · ab ' + F.age : ''} · ${F.cap} Plätze</small></span></p>
    <p>${esc(F.k)}.</p>${dtUnHTML(F.id)}<h3 class="wk-h">Ablauf</h3><ul>${F.r.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3 class="wk-h">Du wählst deine Gewinnstufe</h3>${dtLvTable(F)}
    <p class="kk-note">Mitmachen bringt immer +${WK_RUHM.try} Punkte, ein Sieg +${DT_WIN}. Gutschein fürs Sortiment – nicht für Vapes, Alkohol oder Energy-Drinks.</p>
    ${F.food ? `<h3 class="wk-h">Allergie-Hinweis</h3><p class="wk-allerg">${ICON.alert}${esc(F.food)}</p>` : ''}</div>`;
}
/* Schritt 1: 1 bis 3 freigeschaltete Challenges in Reihenfolge antippen */
function dtPickHTML(sel, again) {
  return `<div class="wk-sheet wk-dtpick" data-dtsel="${sel.join(',')}">${again ? `<p class="wk-dtagain" role="alert">${ICON.info}${esc(again)}</p>` : ''}
    <ol class="wk-dtstep" aria-label="Schritt 1 von 3"><li class="on">Challenges</li><li>Freitag</li><li>Video &amp; Stufe</li></ol>
    <p>Tipp bis zu 3 Challenges <b>in deiner Reihenfolge</b> an – ① ist dein Favorit. Wir teilen dir eine davon zu, je nach Treue und Andrang.</p>
    <ul class="wk-dtpl wk-dtpc4">${WK_DT.map((F) => { const k = sel.indexOf(F.id), zu = !dtOpen(F.id);
      return `<li><button type="button" data-dtp="${F.id}"${zu ? ' disabled' : ''} aria-pressed="${k > -1}" class="${k > -1 ? 'on' : zu ? 'zu' : ''}" style="--c:${F.c}"><span class="wk-dtpn" aria-hidden="true">${k > -1 ? DT_NUM[k] : ''}</span><span class="wk-dtpe" aria-hidden="true">${VI(F.id)}</span><b>${esc(F.n)}</b><small>${zu ? 'Noch gesperrt · frei ' + wkNeedTxt(F.id) : esc(F.k) + (F.age ? ' · ab ' + F.age : '')}</small><em>bis ${dtE(F.wv[2])}</em></button></li>`; }).join('')}</ul>
    <p class="wk-dtpc" aria-live="polite">${sel.length}/3 gewählt</p>
    <details class="wk-dtdet"><summary>Gewinnstufen &amp; Allergie-Hinweise</summary>${WK_DT.map((F) => `<h4>${VI(F.id)} ${esc(F.n)}</h4>${dtLvTable(F)}${F.food ? `<p class="wk-allerg">${ICON.alert}${esc(F.food)}</p>` : ''}`).join('')}</details></div>`;
}
function dtPickClick(e) {
  const b = e.target.closest('[data-dtp]'), w = b && b.closest('.wk-dtpick'); if (!w) return false;
  let sel = w.dataset.dtsel ? w.dataset.dtsel.split(',') : []; const d = b.dataset.dtp, k = sel.indexOf(d);
  if (k > -1) sel.splice(k, 1); else if (sel.length < 3) sel.push(d); else { if (!RM()) { b.classList.remove('juice'); void b.offsetWidth; b.classList.add('juice'); } announce('Du hast schon 3 Challenges. Tipp eine an, um sie zu entfernen.'); return true; }
  w.dataset.dtsel = sel.join(',');
  $$('[data-dtp]', w).forEach((x) => { const j = sel.indexOf(x.dataset.dtp); x.classList.toggle('on', j > -1); x.setAttribute('aria-pressed', j > -1); x.querySelector('.wk-dtpn').textContent = j > -1 ? DT_NUM[j] : ''; });
  const pc = $('.wk-dtpc', w); pc.textContent = sel.length + '/3 gewählt' + (sel.length ? ' ✓' : ''); pc.classList.toggle('ok', sel.length > 0);
  if (k < 0 && !RM()) { b.classList.remove('juice'); void b.offsetWidth; b.classList.add('juice'); if (sel.length === 3) sparks(b, 10); } buzz(sel.length === 3 ? [10, 30, 20] : 10);
  return true;
}
async function dtPick(init, title) {
  let sel = (init || []).filter((f) => dtF(f) && dtOpen(f)).slice(0, 3), again = '';
  for (let k = 0; k < 4; k++) {
    if (await confirmDlg({ title, html: dtPickHTML(sel, again), actions: [{ k: 'y', label: 'Weiter', cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] }) !== 'y') return null;
    const w = $('#cfmBody .wk-dtpick'); sel = w && w.dataset.dtsel ? w.dataset.dtsel.split(',') : [];
    if (sel.length) return sel;
    again = 'Wähl bitte mindestens 1 Challenge.';
  }
  return null;
}
/* Schritt 2: einen der nächsten 3 Freitage */
function dtDayHTML(p, cur, self, again) {
  const fr = dtFridays();
  return `<div class="wk-sheet wk-dtdays">${again ? `<p class="wk-dtagain" role="alert">${ICON.info}${esc(again)}</p>` : ''}
    <ol class="wk-dtstep" aria-label="Schritt 2 von 3"><li class="ok">Challenges</li><li class="on">Freitag</li><li>Video &amp; Stufe</li></ol>
    <p>Welcher Freitag passt dir? <b>17–19 Uhr</b> – wir sagen dir in der Zeit Bescheid, wann du dran bist. Der Dreh dauert ca. 10–25 Min., das meiste ist Warten.</p>
    <fieldset class="wk-dtf wk-dtfrs"><legend class="wk-dtvh">Freitag wählen</legend>${fr.map((d) => { const w = dtDayWhy(d) || (dtOnDay(d, self) ? 'Schon angefragt' : '');
      const dm = p.map((f, i) => { const F = dtF(f), c = dtCount(f, d); return `<span class="${c && c.ok >= c.cap ? 'full' : c && c.ok + c.req >= c.cap ? 'hot' : ''}">${DT_NUM[i]} ${VI(F.id)} ${!c ? '…' : c.ok >= c.cap ? 'voll' : c.ok + '/' + c.cap}</span>`; }).join('');
      return `<label class="wk-dtfrc${w ? ' off' : ''}"><input type="radio" name="dtday" value="${d}"${w ? ' disabled' : ''}${d === cur && !w ? ' checked' : ''}><span class="wk-dtfrt"><small>${dtWk(d)}</small><b>Fr ${dtDay(d)}</b></span><span class="wk-dtfrd">${w ? `<em>${esc(w.replace('Kein Dreh: ', ''))} · kein Termin</em>` : dm}</span></label>`; }).join('')}</fieldset>
    <p class="kk-note">Zahlen = schon vergebene Plätze je Challenge. Ist alles voll, rückst du nach oder wählst neu.</p></div>`;
}
async function dtDayPick(p, cur, self) {
  let again = '';
  if (!dtFridays().some((d) => !dtDayWhy(d) && !dtOnDay(d, self))) { await confirmDlg({ title: 'Gerade kein Freitag frei', html: `<div class="wk-sheet"><p>An den nächsten 3 Freitagen ist für dich nichts mehr frei (Feiertag oder schon angefragt). Schau nächste Woche wieder rein!</p></div>`, actions: [{ k: 'n', label: 'Okay', cls: 'btn-k' }] }); return null; }
  for (let k = 0; k < 4; k++) {
    if (await confirmDlg({ title: 'Dein Freitag', html: dtDayHTML(p, cur, self, again), actions: [{ k: 'y', label: 'Weiter', cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] }) !== 'y') return null;
    const i = $('#cfmBody input[name=dtday]:checked'); if (i) return i.value;
    again = 'Wähl bitte einen Freitag.';
  }
  return null;
}
/* Schritt 3: mit/ohne Video + Gewinnstufe */
function dtForm(p, again) {
  const Fs = p.map(dtF), age = Math.max(0, ...Fs.map((F) => F.age || 0)), hi = dtMaxV(p), duo = Fs.some((F) => F.duo);
  const tier = (i) => `<label class="wk-dtlvc"><input type="radio" name="dtstufe" value="${i}"${i === 1 ? ' checked' : ''}><b>${WK_DT[0].lv[i][0]}</b><span class="v">${dtSpan(p, true, i)}</span><span class="o">${dtSpan(p, false, i)}</span><small>${Fs.map((F) => F.e + ' ' + esc(F.lv[i][1])).join('<br>')}</small></label>`;
  return `<div class="wk-sheet wk-dtfw">${again ? `<p class="wk-dtagain" role="alert">${ICON.info}Wähl kurz aus: mit oder ohne Video?</p>` : ''}
    <ol class="wk-dtstep" aria-label="Schritt 3 von 3"><li class="ok">Challenges</li><li class="ok">Freitag</li><li class="on">Video &amp; Stufe</li></ol><fieldset class="wk-dtf"><legend>Wie willst du antreten?</legend>
    <label class="wk-dtv"><input type="radio" name="dtfilm" value="1"><span class="wk-dtvb">🏆 Bis ${dtE(hi)} + Vorrang</span><span class="wk-dtfi" aria-hidden="true">🎥</span><b>Mit Video</b>
      <span class="wk-dtvp"><s>bis ${dtE(DT_WO[2])}</s><strong>Gutschein bis ${dtE(hi)}</strong></span>
      <span class="wk-dtvl"><span>⚡ <b>+${DT_VID} Vorrang</b> bei der Platzvergabe – du kommst eher dran</span><span>⭐ <b>+${WK_RUHM.film} Punkte</b> extra, auch wenn du verlierst</span><span>📲 Dein Auftritt auf unserem Kanal</span></span></label>
    <label class="wk-dtn"><input type="radio" name="dtfilm" value="0"><span class="wk-dtfi" aria-hidden="true">🙈</span><span class="wk-dtnt"><b>Ohne Video</b><small>Du spielst trotzdem mit · Gutschein bis ${dtE(DT_WO[2])}</small></span>
      <span class="wk-dtloss" aria-live="polite">Du verpasst bis zu <b>${dtE(hi - DT_WO[2])}</b> mehr, ${WK_RUHM.film} Punkte und ${DT_VID} Vorrang – wer mit Video anfragt, zieht bei der Platzvergabe an dir vorbei.</span></label></fieldset>
    <fieldset class="wk-dtf wk-dtlvs"><legend>Deine Gewinnstufe – je schwerer, desto mehr</legend><div class="wk-dtlvg">${[0, 1, 2].map(tier).join('')}</div><p class="wk-dtlvn">Der genaue Wert hängt davon ab, welche deiner Challenges wir dir zuteilen.</p></fieldset>
    <p class="kk-note">Gefilmt wird nur vom Personal mit dem Laden-Handy. Unter 16 sind nur deine Hände im Bild – und nur mit Okay deiner Eltern. Du kannst jederzeit an der Theke widerrufen, dann wird nichts gepostet.</p>
    ${duo ? `<label class="wk-dtmit"><span>Gegner fürs Bonbon-Duell mitbringen? (optional)</span><input class="inp" id="dtMit" maxlength="24" autocomplete="off" placeholder="Spitzname, z. B. Sour Queen"><small>Allein? Kein Problem – wir losen dir jemanden zu.</small></label>` : ''}
    <p><b>Mit „Anfrage senden“ bestätigst du:</b></p><ul>${age ? `<li>Ich bin mindestens <b>${age} Jahre</b> alt (Ausweis wird im Laden geprüft).</li>` : ''}${Fs.some((F) => F.food) ? `<li>Ich habe <b>keine Allergie oder Unverträglichkeit</b> gegen: ${Fs.filter((F) => F.food).map((F) => esc(F.food)).join(' · ')}.</li>` : ''}<li>Ich darf jederzeit abbrechen – Mitmachen zählt trotzdem.</li><li>Kann ich nicht, sage ich <b>spätestens 30 Min. vorher (16:30 Uhr)</b> in der App ab. Nach <b>3 Absagen</b> (oder Nicht-Erscheinen) bin ich dauerhaft gesperrt.</li></ul></div>`;
}
/* Juice bei der Video-Wahl: Mit Video = Preis-Sprung + Funken, Ohne = großer Preis zerbröselt; Stufe = Wert hüpft */
document.addEventListener('change', (e) => {
  const i = e.target; if (!i || (i.name !== 'dtfilm' && i.name !== 'dtstufe' && i.name !== 'dtday')) return;
  const w = i.closest('.wk-dtfw, .wk-dtdays'); if (!w) return;
  if (i.name === 'dtfilm') { const v = i.value === '1'; w.classList.toggle('pick-v', v); w.classList.toggle('pick-n', !v); }
  const card = i.closest('label'); if (RM()) return;
  card.classList.remove('juice'); void card.offsetWidth; card.classList.add('juice');
  if (i.name === 'dtday') { buzz(10); return; }
  if (i.name === 'dtstufe' || i.value === '1') { sparks(card, i.name === 'dtstufe' ? 6 + 4 * +i.value : 18); buzz([10, 30, 22]); } else buzz(30);
});
function dtLockInfo(id) {
  const F = dtF(id) || dtF(WK_CH[0].id);
  confirmDlg({ title: F.e + ' Noch gesperrt', html: `<div class="wk-sheet"><p><b>${esc(F.n)}</b> ist frei ${wkNeedTxt(F.id)}.</p>${dtUnHTML(F.id)}<p>1 Stempel gibt’s pro Tag ab ${eur(S.settings.stampMin)} Einkauf. Zeig dazu an der Theke deine Club-Karte.</p></div>`, actions: [{ k: 'n', label: 'Verstanden', cls: 'btn-k' }] });
}
function dtBlockInfo() {
  confirmDlg({ title: 'Drehtage gesperrt', html: `<div class="wk-sheet"><p>Du hast ${DT_STRIKES}× nach einer Zusage abgesagt oder bist nicht gekommen. Damit alle eine faire Chance haben, ist die Teilnahme an Drehtagen für dein Konto dauerhaft gesperrt.</p><p>Alle anderen Challenges, deine Punkte und Prämien bleiben dir.</p></div>`, actions: [{ k: 'n', label: 'Verstanden', cls: 'btn-k' }] });
}
async function dtBook(pre) {
  if (!user()) { toast('Melde dich kurz an – deine Anfrage hängt an deiner Club-Karte.', 'info'); openAuth('login', () => dtBook(pre)); return; }
  if (dtBlocked()) return dtBlockInfo();
  if (dtLocked() || (dtF(pre) && !dtOpen(pre))) return dtLockInfo(pre);
  if (dtUp().length >= DT_MAX) { toast('Du hast schon ' + DT_MAX + ' offene Anfragen. Sag eine ab, damit alle drankommen.', 'info'); return; }
  const p = await dtPick(dtF(pre) ? [pre] : [], 'Deine Challenges'); if (!p) return;
  const day = await dtDayPick(p, null, null); if (!day) return;
  let film = null, st = 1, mv = '';
  for (let k = 0; k < 3 && !film; k++) {
    if (await confirmDlg({ title: 'Fast geschafft', html: dtForm(p, k > 0), actions: [{ k: 'y', label: 'Anfrage senden', cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] }) !== 'y') return;
    film = $('#cfmBody input[name=dtfilm]:checked'); st = +(($('#cfmBody input[name=dtstufe]:checked') || {}).value || 1); mv = ($('#dtMit') || {}).value;
  }
  if (!film) return;
  const fv = film.value === '1', r = await dtRequest(p, day, { film: fv, stufe: st, mit: mv });
  if (!r.ok) { toast(r.why, 'info'); renderChallenges(); return; }
  commit('club');
  toast(dtWhen(day) + ' · ' + p.map((f, i) => DT_NUM[i] + ' ' + dtF(f).e).join(' ') + ' · ' + WK_DT[0].lv[st][0] + ' um ' + dtSpan(p, fv, st) + (fv ? ' mit Video + Vorrang' : '') + '. Wir teilen dir eine Challenge zu.', 'trophy', null, { big: dtF(p[0]).e, kick: 'Anfrage gesendet' });
  buzz([12, 40, 18]);
  setTimeout(() => { const b = $(`#chBody [data-dtm="${r.b.id}"]`); if (b) { if (!RM()) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); sparks(b, 12); } b.focus({ preventScroll: true }); } }, 80);
}
async function dtOpenMine(b) {
  const F = dtFa(b), open = DT_OPEN.includes(b.st) && !dtDone(b), lv = WK_DT[0].lv[b.stufe || 0][0], now = berlin(), today = b.d === now.date;
  const late = b.st === 'zugesagt' && !dtCanCancel(b), sk = dtStrikes();
  const html = `<div class="wk-sheet" style="--c:${(F || dtF(b.p[0])).c}"><p class="wk-dtwhen">${ICON.cal}<span><b>${dtWhen(b.d, true)}</b><small>${dtPill(b.st)}</small></span></p>
    ${b.st === 'zugesagt' && b.called && today ? '<p class="wk-dtcall" role="alert">📣 <b>Du bist dran!</b> Komm bitte zur Theke.</p>' : ''}
    <p class="wk-dtstx">${esc(DT_ST[b.st][1])}</p>
    <ol class="wk-dtpr">${(b.p || []).map((f, i) => { const G = dtF(f); return `<li class="${b.fa === f ? 'on' : ''}"><span aria-hidden="true">${DT_NUM[i]}</span><b>${VI(G.id)} ${esc(G.n)}</b><small>${dtE(dtWert(G, b.film, b.stufe || 0))}</small>${b.fa === f ? '<em>Zugeteilt</em>' : ''}</li>`; }).join('')}</ol>
    <ul class="wk-dl"><li>${ICON.gift}<span><b>Gewinnstufe:</b> ${lv} · ${F ? dtE(b.wert) + '-Gutschein' : dtSpan(b.p, b.film, b.stufe || 0) + ' je nach Challenge'}</span></li><li>${ICON.camera}<span><b>Video:</b> ${b.film ? 'Mit Video (+' + DT_VID + ' Vorrang)' : 'Ohne Video'}</span></li>${b.mit ? `<li>${ICON.users}<span><b>Gegner:</b> ${esc(b.mit)}</span></li>` : ''}<li>${ICON.clock}<span><b>Ablauf:</b> 17–19 Uhr, Dreh ca. 10–25 Min. – das meiste ist Warten. Vor Ort sagen wir dir, wie lange es dauert.</span></li><li>${ICON.heart}<span><b>Deine Treue:</b> ${dtTreue().score}</span></li></ul>
    ${b.st === 'zugesagt' && open ? `<p class="wk-dtstrike">${ICON.alert}<span>${late ? DT_LATE : `<b>Absagen bis Freitag 16:30 Uhr.</b> Nach einer Zusage zählt das als Absage (bisher ${sk} von ${DT_STRIKES}) – bei ${DT_STRIKES} bist du dauerhaft gesperrt.`}</span></p>` : ''}</div>`;
  const acts = [];
  if (b.st === 'neu_waehlen' && open) acts.push({ k: 'r', label: 'Neu wählen', cls: 'btn-p' });
  if (b.st === 'zugesagt' && open) acts.push({ k: 'c', label: 'In den Kalender', cls: 'btn-p' });
  if ((b.st === 'angefragt' || b.st === 'warteliste') && open) acts.push({ k: 'r', label: 'Ändern', cls: 'btn-g' });
  if (open && !late) acts.push({ k: 'x', label: b.st === 'zugesagt' ? 'Absagen' : 'Anfrage zurückziehen', cls: 'btn-g' });
  acts.push({ k: 'n', label: 'Schließen', cls: 'btn-k' });
  const k = await confirmDlg({ title: F ? F.e + ' ' + F.n : 'Drehtag-Anfrage', html, actions: acts });
  if (k === 'c') return dtIcs(b.id);
  if (k === 'r') {
    const p = await dtPick(b.st === 'neu_waehlen' ? [] : b.p, 'Deine Challenges'); if (!p) return;
    const day = await dtDayPick(p, b.d, b.id); if (!day) return;
    const err = await dtRepick(b, p, day); if (err) { toast(err, 'info'); return; }
    commit('club'); toast(dtWhen(day) + ' · ' + p.map((f, i) => DT_NUM[i] + ' ' + dtF(f).e).join(' ') + ' gesendet.', 'cal', null, { big: dtF(p[0]).e, kick: 'Wunsch aktualisiert' }); return;
  }
  if (k !== 'x') return;
  if (b.st === 'zugesagt' && await confirmDlg({ title: 'Wirklich absagen?', html: `<div class="wk-sheet"><p>Das ist deine <b>${sk + 1}. von ${DT_STRIKES} Absagen</b>.${sk + 1 >= DT_STRIKES ? ' <b>Danach bist du für Drehtage dauerhaft gesperrt.</b>' : ` Bei ${DT_STRIKES} bist du dauerhaft gesperrt.`}</p><p>Danke, dass du Bescheid gibst – so kann jemand nachrücken.</p></div>`, actions: [{ k: 'y', label: 'Ja, absagen', cls: 'btn-p' }, { k: 'n', label: 'Doch nicht', cls: 'btn-g' }] }) !== 'y') return;
  const r = await dtWithdraw(b); if (r.err) { toast(r.err, 'info'); return; }
  commit('club'); toast(r.blocked ? 'Abgesagt. Das war die ' + DT_STRIKES + '. Absage – Drehtage sind für dein Konto jetzt gesperrt.' : r.strike ? 'Abgesagt – danke! Absagen: ' + r.strikes + ' von ' + DT_STRIKES + '.' : 'Anfrage zurückgezogen.', 'info');
}
function dtHelp() {
  confirmDlg({ title: 'So funktionieren Drehtage', html: `<div class="wk-sheet"><ol class="wk-dthow"><li><b>Freischalten.</b> Jede Challenge hat ihre eigene Hürde: ${wkWegTxt()}. Die leichteste ist frei ${wkNeedTxt(WK_CH[0].id)}.</li><li><b>Bis zu 3 Challenges nach Priorität.</b> ① ist dein Favorit. Wir teilen dir eine davon zu. Ist alles voll, wählst du neu.</li><li><b>Freitag wählen.</b> Diese, nächste oder übernächste Woche – immer <b>17–19 Uhr</b>. Höchstens ${DT_MAX} offene Anfragen.</li><li><b>Gewinnstufe wählen.</b> Leicht, Mittel oder Profi – je schwerer, desto mehr. Mit Video Gutschein bis ${dtTop()}, ohne Video bis ${dtE(DT_WO[2])}.</li><li><b>Zusage nach Treue.</b> Weil gerade sehr viele mitmachen wollen, kommen die treuesten Club-Mitglieder zuerst dran. Mit Video gibt’s +${DT_VID} Vorrang.</li><li><b>Am Freitag.</b> Komm zwischen 17 und 19 Uhr – wir sagen dir Bescheid, wann du dran bist. Der Dreh dauert ca. 10–25 Min., das meiste ist Warten. Vor Ort sagen wir dir, wie lange es dauert.</li><li><b>Mitmachen.</b> +${WK_RUHM.try} Punkte, egal wie es ausgeht. Sieg: Gutschein + ${DT_WIN} Punkte.</li><li><b>Kannst du nicht?</b> Sag spätestens 30 Min. vorher ab (16:30 Uhr). Wer nach Zusage ${DT_STRIKES}× absagt oder nicht kommt, ist dauerhaft gesperrt.</li></ol><p class="kk-note">${ICON.shield} Fair Play: freiwillig, Abbruch jederzeit, kein Extrem-Chili, Allergie-Check vorher. Gefilmt wird nur vom Personal. Gutscheine nicht für Vapes, Alkohol oder Energy-Drinks.</p></div>`, actions: [{ k: 'n', label: 'Verstanden', cls: 'btn-k' }] });
}
function dtTreueInfo() {
  const t = dtTreue(), r = (l, v, p) => `<tr><th scope="row">${l}</th><td>${v}</td><td>${p >= 0 ? '+' : '−'}${Math.abs(p)}</td></tr>`;
  confirmDlg({ title: 'Deine Treue: ' + t.score, html: `<div class="wk-sheet"><p>Je höher deine Treue, desto eher bekommst du eine deiner Wunsch-Challenges. So setzt sie sich zusammen:</p>
    <table class="wk-dttb"><tbody>${r('Stempel auf der Karte', t.stamps + ' × 10', t.stamps * 10)}${r('Volle Stempelkarten', t.cards + ' × 60', t.cards * 60)}${r('Monate im Club', (t.months || 0) + ' × 5', (t.months || 0) * 5)}${r('Bei Drehtagen dabei', t.da + ' × 15', t.da * 15)}${t.nicht_da ? r('Nicht gekommen', t.nicht_da + ' × 30', -t.nicht_da * 30) : ''}</tbody><tfoot><tr><th scope="row">Treue</th><td></td><td>${t.score}</td></tr></tfoot></table>
    <p class="wk-dtfair">🎥 <span><b>Mit Video anfragen = +${DT_VID} Vorrang</b> bei der Platzvergabe, dazu Gutscheine bis ${dtTop()}.</span></p><p class="kk-note">Tipp: Pro ${eur(S.settings.stampMin)} Einkauf gibt’s einen Stempel – zeig dazu deine Club-Karte. Kannst du nicht, sag bis 16:30 Uhr ab: Nicht-Erscheinen kostet Treue und zählt als Absage.</p></div>`, actions: [{ k: 'n', label: 'Verstanden', cls: 'btn-k' }] });
}
function dtClick(e) {
  const c = (s) => e.target.closest(s); let b;
  if (dtPickClick(e)) return true;
  if ((b = c('[data-dtm]'))) { const x = dtList().find((y) => y.id === b.dataset.dtm); if (x) dtOpenMine(x); return true; }
  if ((b = c('[data-dti]'))) { const F = dtF(b.dataset.dti); if (F) confirmDlg({ title: F.e + ' ' + F.n, html: dtSheet(F), actions: [{ k: 'y', label: 'Als ① wählen', cls: 'btn-p' }, { k: 'n', label: 'Schließen', cls: 'btn-g' }] }).then((k) => { if (k === 'y') dtBook(F.id); }); return true; }
  if ((b = c('[data-dtb]'))) { dtBook(b.dataset.dtb); return true; }
  if (c('[data-dthelp]')) { dtHelp(); return true; }
  if (c('[data-dttreue]')) { dtTreueInfo(); return true; }
  if (c('[data-dtdemo2]')) { S.wk.dt2 = true; commit('club'); toast('Demo-Vorschau: so sieht es aus, wenn alles frei ist.', 'info'); return true; }
  if (c('[data-dtre]')) { DT.err = ''; renderChallenges(); dtSync(true); return true; }
  return false;
}
/* Ich-Seite: nächster eigener Termin (zugesagt vor angefragt) */
function dtNext() { const L = dtUp(), b = L.find((x) => x.st === 'zugesagt') || L[0]; return b ? { b, F: dtFa(b) || dtF(b.p[0]) } : null; }
/* --- Theke (Händlerbereich) --- echt: sd_dreh_admin (nur Inhaber-Konto) · Vorführung: eigene Anfrage + Beispieldaten */
function dtAdmLoad(force) {
  if (!dtLive()) return Promise.resolve(false);
  if (DT.admBusy) return DT.admBusy;
  if (!force && Date.now() - DT.admAt < 15000) return Promise.resolve(false);
  const t = berlin().date;
  DT.admBusy = Promise.all([SB.rpc('sd_dreh_admin', { p_from: dtAdd(t, -14), p_to: dtAdd(t, 21) }), SB.rpc('sd_dreh_slots')])
    .then(([rows, slots]) => { DT.adm = { rows: rows || [] }; (slots || []).forEach((x) => { DT.cnt[x.fmt + '|' + x.day] = { cap: x.cap, ok: x.ok, req: x.req }; }); }, (e) => { DT.adm = { rows: [], err: /forbidden/i.test(e.message) || e.status === 400 ? 'forbidden' : e.message }; })
    .then(() => { DT.admAt = Date.now(); DT.admBusy = null; const el = $('#tkDt'); if (el) el.innerHTML = dtThekeInner(); return true; });
  return DT.admBusy;
}
function dtDemoRows() {
  const rows = [], ids = WK_DT.map((F) => F.id);
  dtFridays().filter((d) => !DT_OFF[d.slice(5)]).forEach((d) => {
    for (let k = 0; k < 4; k++) { const h = kkH('dto:' + d + k) >>> 0, nm = WK_WARRIORS[h % WK_WARRIORS.length], st = h % 7, ca = 2 + h % 3, film = !!(h & 1), s = h % 3, o = h % 4;
      const p = [ids[o], ids[(o + 1 + (h >>> 4) % 2) % 4], ids[(o + 3) % 4]], z = k === 0;
      rows.push({ id: 'ex' + k + d, day: d, prios: p, fmt: z ? p[0] : null, status: z ? 'zugesagt' : 'angefragt', film, stufe: s, wert: z ? dtWert(dtF(p[0]), film, s) : 0, filmed: false, name: nm, card: '—', strikes: k === 2 ? 1 : 0, treue: { score: st * 10 + ca * 60 + (h % 4) * 5, stamps: st, cards: ca, months: h % 4, da: 0, nicht_da: 0 }, ex: true }); }
  });
  dtList().filter((b) => b.st !== 'abgesagt' && b.d >= dtAdd(berlin().date, -14)).forEach((b) => rows.push({ id: b.id, day: b.d, prios: b.p, fmt: b.fa, status: b.st, film: b.film, stufe: b.stufe || 0, wert: b.wert, filmed: b.filmed, mit: b.mit, called: b.called, name: kkMeName() + ' (Demo-Profil)', card: me().no, strikes: dtStrikes(), treue: dtTreueLocal() }));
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
  const rows = (live ? DT.adm.rows : dtDemoRows()).filter((r) => Array.isArray(r.prios) && r.prios.every(dtF)), nOpen = rows.filter((r) => r.status === 'angefragt' || r.status === 'warteliste').length;
  const today = berlin().date, days = [...new Set(dtFridays().concat(rows.map((r) => r.day)))].sort((a, b) => (a < today) - (b < today) || (a < today ? b.localeCompare(a) : a.localeCompare(b)));
  const firstD = days.find((d) => !dtPast(d, true) && rows.some((r) => r.day === d)) || '';
  const fri = (d) => {
    const R = rows.filter((r) => r.day === d).sort((a, b) => dtRank(b) - dtRank(a)), hol = DT_OFF[d.slice(5)], past = dtPast(d, true);
    const cnt = (f) => dtCount(f, d) || { ok: 0, cap: dtF(f).cap, req: 0 };
    const waiting = R.some((r) => (r.status === 'angefragt' || r.status === 'warteliste') && (live || !r.ex));
    const caps = WK_DT.map((F) => { const c = cnt(F.id); return `<span class="tk-dtday${c.ok >= c.cap ? ' full' : ''}" title="${esc(F.n)}"><b>${VI(F.id)}</b><small>${c.ok}/${c.cap}</small></span>`; }).join('');
    const row = (r) => { const open = ['angefragt', 'warteliste', 'neu_waehlen'].includes(r.status) && !r.ex && !past;
      const pz = r.prios.map((f, i) => { const F = dtF(f), c = cnt(f), dis = c.ok >= c.cap;
        return open ? `<button class="bbtn${i === 0 ? ' ok' : ''}" type="button" data-dtk="${r.id}|zugesagt|${f}"${dis ? ' disabled' : ''}>${DT_NUM[i]} ${VI(F.id)} ${esc(F.n)}${dis ? ' · voll' : ''}</button>` : `<span class="tk-dtpz${r.fmt === f ? ' on' : ''}">${DT_NUM[i]} ${VI(F.id)} ${esc(F.n)}</span>`; }).join('');
      const F = dtF(r.fmt), lv = WK_DT[0].lv[r.stufe || 0][0], val = F ? (r.film ? 'mit Video ' + dtE(r.wert) + ', ohne Film ' + dtE(dtWert(F, false, r.stufe || 0)) : 'ohne Video ' + dtE(r.wert)) : (r.film ? 'mit Video ' : 'ohne Video ') + dtSpan(r.prios, r.film, r.stufe || 0);
      const called = r.called ? ' · gerufen ' + new Date(typeof r.called === 'number' ? r.called : Date.parse(r.called)).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' }) : '';
      const acts = r.ex ? '' : `<div class="oc-a tk-res">${r.status === 'zugesagt' && !past ? `<button class="bbtn pri" type="button" data-dtk="${r.id}|call">📣 ${r.called ? 'Nochmal rufen' : 'Jetzt rufen'}</button>` : ''}${r.status === 'zugesagt' && r.film && !r.filmed ? `<button class="bbtn" type="button" data-dtk="${r.id}|film">${ICON.camera}Gefilmt (+${WK_RUHM.film})</button>` : ''}${(DT_ACT[r.status] || []).map(([a, l, cl]) => `<button class="bbtn ${cl}" type="button" data-dtk="${r.id}|${a}">${l}${a === 'nicht_da' ? ' (zählt als Absage)' : ''}</button>`).join('')}</div>`;
      return `<li class="tk-dtr s-${r.status}"><span class="tk-dtn"><b>${esc(r.name || 'Mitglied')}${r.strikes ? ` <i class="tk-dtsk" title="Absagen nach Zusage / nicht gekommen">⚠ ${r.strikes}/${DT_STRIKES}</i>` : ''}</b><small>Karte ${esc(r.card || '—')} · ${lv} · ${val}${r.filmed ? ' · gefilmt' : ''}${r.mit ? ' · Gegner: ' + esc(r.mit) : ''}${r.ex ? ' · Beispieldaten' : ''}</small></span>
        <span class="tk-dttr${r.film ? ' v' : ''}" title="Rang ${dtRank(r)}${r.film ? ' (inkl. +' + DT_VID + ' Video)' : ''} · Stempel ${r.treue.stamps} (laut App) · ${r.treue.cards} volle Karten · ${r.treue.months} Monate · ${r.treue.da}× dabei${r.treue.nicht_da ? ' · ' + r.treue.nicht_da + '× nicht gekommen' : ''}"><b>${dtRank(r)}</b><small>${r.film ? ICON.camera + 'Rang' : 'Rang'}</small></span><span class="tk-dtst">${DT_ST[r.status] ? DT_ST[r.status][0] : esc(r.status)}${F ? ' · ' + VI(F.id) + ' ' + esc(F.n) : ''}${called}</span>
        <div class="tk-dtps">${pz}</div>${acts}</li>`; };
    const head = `<span class="tk-e" aria-hidden="true">${ICON.cal}</span><span class="tk-rt"><b>${dtWhen(d, true).replace(/ · 17–19 Uhr$/, '')}</b><small>${hol ? esc(hol) + ' · kein Dreh' : past ? 'vorbei' : dtWk(d) + ' · ' + R.length + ' Anfrage' + (R.length === 1 ? '' : 'n')}</small></span>`, wt = R.filter((r) => ['angefragt', 'warteliste'].includes(r.status)).length;
    if (hol && !R.length) return `<div class="tk-dt frei"><div class="tk-rh">${head}</div></div>`;
    return `<details class="tk-dt${past ? ' past' : ''}" data-dtd="${d}"${(DT_FOLD[d] != null ? DT_FOLD[d] : d === firstD) ? ' open' : ''}><summary class="tk-rh">${head}${wt && !past ? `<em class="tk-wt">${wt} offen</em>` : ''}<i class="tk-cv" aria-hidden="true"></i></summary>
      ${hol ? '' : `<div class="tk-dtdays">${caps}${waiting && !past ? `<button class="bbtn pri" type="button" data-dtauto="${d}">${ICON.sparkle}Nach Treue vergeben</button>` : ''}</div>`}${R.length ? `<ol class="tk-dtl">${R.map(row).join('')}</ol>` : hol ? '' : '<p class="nx-empty">Noch keine Anfragen.</p>'}</details>`; };
  return `<h3>Drehtage <small>${live ? 'Live' : 'Demo'} · jeden Freitag 17–19 Uhr · ${nOpen} offene Anfrage${nOpen === 1 ? '' : 'n'}</small></h3>
    ${days.map(fri).join('')}
    ${hlp(ICON.heart, 'So entsteht der Rang', `Rang = Treue + Video-Vorrang (+${DT_VID}). Treue: Stempel (laut App – kurz prüfen) ×10 · volle Karten ×60 · Monate im Club ×5 · dabei gewesen ×15 · nicht gekommen −30. „Nach Treue vergeben“ teilt jedem die erste seiner 3 Challenges mit freiem Platz zu; wer keine mehr bekommt, bekommt „Neu wählen“. ⚠ = Absagen nach Zusage oder nicht gekommen; bei ${DT_STRIKES} ist das Konto dauerhaft gesperrt.`)}
    ${hlp(ICON.shield, 'Checkliste für Freitag', `Alter und Allergien prüfen, Einwilligung zum Filmen kurz bestätigen lassen. „Jetzt rufen“ zeigt es dem Kunden in der App, sobald sie offen ist – sag es zusätzlich laut. Sag vor Ort, wie lange es ungefähr noch dauert. Gefilmt wird nur mit dem Laden-Handy. Gutschein-Wert mit Video nur, wenn auch gefilmt wurde.${live ? '' : ' Demo · andere Anfragen sind Beispieldaten.'}`)}`;
}
/* Auf- und zugeklappte Freitage bleiben so, auch wenn die Theke neu gezeichnet wird */
const DT_FOLD = {};
document.addEventListener('toggle', (e) => { const d = e.target.dataset && e.target.dataset.dtd; if (d) DT_FOLD[d] = e.target.open; }, true);
/* Lange Erklärungen: eine Zeile, Text auf Antippen */
function hlp(ic, t, x) { return `<details class="hlp"><summary>${ic}<span>${t}</span><i class="tk-cv" aria-hidden="true"></i></summary><p>${x}</p></details>`; }
function dtThekeHTML() { if (!S.wk || !Array.isArray(S.wk.tm)) return ''; if (dtLive()) setTimeout(() => dtAdmLoad(false), 0); return `<section class="bcard tk-dtp" id="tkDt" aria-live="polite">${dtThekeInner()}</section>`; }
/* Theke-Aktion: gibt Meldung (oder null) zurück */
async function dtThekeAct(id, a, f) {
  if (!dtLive()) return dtLocalSet(id, a, f);
  try {
    const q = { p_id: id, p_status: null, p_fmt: null, p_filmed: null, p_call: null };
    if (a === 'film') q.p_filmed = true; else if (a === 'call') q.p_call = true; else { q.p_status = a; q.p_fmt = f || null; }
    const r = await SB.rpc('sd_dreh_set', q);
    await dtAdmLoad(true); return r && r.ok ? (a === 'film' ? 'Gefilmt eingetragen' : a === 'call' ? 'Gerufen 📣 – erscheint beim Kunden, sobald die App offen ist' : 'Status: ' + DT_ST[a][0] + (f ? ' · ' + dtF(f).n : '')) : (r && r.reason) || 'Das hat nicht geklappt.';
  } catch (e) { return e.message; }
}
/* Vorführung: gleiche Logik wie sd_dreh_auto (nur eigene Anfragen sind echt veränderbar) */
function dtLocalAuto(d) {
  let n = 0, w = 0;
  dtList().filter((b) => b.d === d && (b.st === 'angefragt' || b.st === 'warteliste')).sort((a, b) => (b.film ? 1 : 0) - (a.film ? 1 : 0) || a.t - b.t).forEach((b) => {
    const f = b.p.find((x) => { const c = dtCount(x, d); return c && c.ok < c.cap; });
    if (f) { dtLocalSet(b.id, 'zugesagt', f); n++; } else { const prev = b.st; b.st = 'neu_waehlen'; dtTell(b, prev); w++; }
  });
  return n ? 'Nach Treue vergeben · ' + n + ' Zusage' + (n > 1 ? 'n' : '') + (w ? ', ' + w + '× neu wählen' : '') : w ? 'Alles voll · ' + w + '× „Neu wählen“' : 'Nichts zu vergeben.';
}
async function dtThekeAuto(d) {
  if (!dtLive()) return dtLocalAuto(d);
  try { const r = await SB.rpc('sd_dreh_auto', { p_day: d }); await dtAdmLoad(true); return r && r.ok ? 'Nach Treue vergeben · ' + r.zugesagt + ' zugesagt' + (r.neu_waehlen ? ', ' + r.neu_waehlen + '× neu wählen' : '') : 'Das hat nicht geklappt.'; } catch (e) { return e.message; }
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
