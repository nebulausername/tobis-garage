/* ==========================================================================
   WAND DER SÖMMERDAER KRIEGER · Ruhm, Ligen, Bestenliste, Challenges, Turnier
   Ruhm = Rang (Saison 8 Wochen) · Coins = Guthaben. Vapes und Pfand zählen nie.
   Demo · auf diesem Gerät: Mitspielende sind Beispieldaten, nichts verlässt den Browser.
   ========================================================================== */
const WK_LIGEN = [['rookie', 'Rookie', 0, '#9AA4B2'], ['kaempfer', 'Kämpfer', 300, '#2E9E6A'], ['krieger', 'Krieger', 800, '#D91E3A'], ['held', 'Held', 1500, '#6236E8'], ['legende', 'Legende', 3000, '#F2B500']];
const WK_STUFE = [null, ['Kleinigkeit', 100], ['Tüte', 100], ['Zehner', 200], ['Zwanziger', 200], ['Fuffi', 400], ['Jackpot', 400]];
const WK_RUHM = { buy: 10, card: 50, try: 20, rec: 150, inv: 60 };
const WK_SEASON0 = Date.UTC(2026, 10, 2); /* Montag, 2. November 2026 · Saisons à 8 Wochen */
const WK_WEEKS = 8;
/* 10 Live-Challenges · ODER zwischen den Wegen, UND innerhalb eines Weges */
const WK_CH = [
  { id: 'sniper', n: 'Kronkorken-Sniper', e: '🎯', c: '#FFDC45', st: 1, prize: '30 Coins', kk: 30, age: 0, food: '', rec: 'Treffer', un: [[['stamps', 1]]],
    d: 'Wirf 5 Kronkorken aus 2 Metern in einen Eimer. Ab 3 Treffern gewonnen.', r: ['5 Würfe, 2 Meter Abstand, Linie am Boden', 'Ab 3 Treffern gewonnen', 'Rekord: die meisten Treffer in Folge'] },
  { id: 'blind', n: 'Blind-Sommelier', e: '🥤', c: '#8FE3F2', st: 1, prize: 'Gratis-Drink nach Wahl', age: 0, food: 'Limonaden mit Zucker, Kohlensäure; kann Spuren von Soja enthalten', un: [[['stamps', 1]]],
    d: 'Augen zu, drei Becher, drei Limos aus drei Ländern. Errate mindestens zwei.', r: ['3 kleine Becher (je 50 ml)', 'Augenbinde, Becher werden gemischt', 'Mindestens 2 richtig = gewonnen'] },
  { id: 'sauer', n: 'Sauer-Hölle', e: '🍋', c: '#FFF07A', st: 2, prize: 'Sour-Box im Wert von 5 €', age: 12, food: 'Extrem saure Bonbons: Zitronensäure, Zucker, Farbstoffe', un: [[['stamps', 2]], [['inv', 1]]],
    d: 'Fünf saure Bonbons, Stufe für Stufe saurer. Keine Grimasse bis zum Ende der Stufe – oder du bist raus.', r: ['5 Stufen, je 30 Sekunden lutschen', 'Wasser steht bereit, Ausspucken erlaubt (dann ist die Runde vorbei)', 'Alle 5 Stufen = gewonnen'] },
  { id: 'bohnen', n: 'Ekel-Bohnen-Roulette', e: '🫘', c: '#FFBDD5', st: 2, prize: 'Mystery-Tüte im Wert von 7,50 €', age: 0, food: 'Gelee-Bohnen (Zucker, Gelatine, Aromen); einige Sorten schmecken absichtlich eklig', un: [[['stamps', 3]], [['inv', 1]]],
    d: 'Zehn gleich aussehende Bohnen – die Hälfte schmeckt nach Popel, Seife oder Stinkesocke. Fünf Runden, kein Zurück.', r: ['5 Bohnen ziehen, jede kauen', 'Ausspucken = Runde verloren', 'Mindestens 4 Runden durchhalten = gewonnen'] },
  { id: 'surstroemming', n: 'Der stinkendste Fisch der Welt', e: '🐟', c: '#BDF5D0', st: 3, prize: '10-€-Gutschein + Fischkopf-Helm-Abzeichen', age: 16, food: 'Surströmming: fermentierter Ostseehering (Fisch, Salz); auf Knäckebrot (Weizen, Roggen)', badge: 'helm', un: [[['stamps', 1]]],
    d: 'Surströmming aus Schweden gilt als stinkendstes Essen der Welt. Ein Bissen auf Knäckebrot, 60 Sekunden drinbehalten – dann gehört der Helm dir.', r: ['Die Dose öffnet nur das Personal, draußen an der frischen Luft', '1 Bissen auf Knäckebrot, 60 Sekunden im Mund behalten und schlucken', 'Wasser und Eimer stehen bereit – Aufgeben ist keine Schande (+20 Ruhm fürs Antreten)'] },
  { id: 'dosenturm', n: 'Dosen-Turm', e: '🥫', c: '#FFB59E', st: 3, prize: '15-€-Gutschein', age: 0, food: '', rec: 'Dosen', un: [[['cards', 1]]],
    d: 'Stapel in 60 Sekunden einen Turm aus leeren Dosen. Steht er 5 Sekunden mit mindestens 15 Dosen, hast du gewonnen.', r: ['60 Sekunden Zeit, nur leere Dosen', 'Der Turm muss 5 Sekunden stehen', 'Ab 15 Dosen gewonnen · Rekord: höchster Turm'] },
  { id: 'gedaechtnis', n: 'Regal-Gedächtnis', e: '🧠', c: '#C9B8FF', st: 4, prize: '20-€-Gutschein', age: 0, food: '', rec: 'Produkte', un: [[['cards', 2]], [['spend', 2500]]],
    d: '30 Sekunden aufs Regal schauen, umdrehen, aufzählen. Ab 12 richtigen Produkten gewinnst du.', r: ['30 Sekunden ansehen, dann Rücken zum Regal', '90 Sekunden aufzählen', 'Ab 12 richtig gewonnen · Rekord: die meisten'] },
  { id: 'schaerfe', n: 'Schärfe-Leiter', e: '🌶️', c: '#FF8A6B', st: 4, prize: '25-€-Gutschein + Flammen-Rahmen', age: 18, food: 'Scharfe Chips und Saucen mit Chili (Capsaicin); kann Senf, Sellerie und Soja enthalten', badge: 'flamme', rec: 'Stufe', un: [[['cards', 1], ['liga', 1]], [['inv', 2]]],
    d: 'Sechs Stufen Schärfe – von mild bis „Warum tu ich mir das an“. Jede Stufe 60 Sekunden ohne Trinken.', r: ['Bewusst ohne Extrem-Chili („One Chip“ ist bei uns verboten)', 'Milch steht bereit, Abbruch jederzeit', 'Stufe 5 erreicht = gewonnen · Rekord: höchste Stufe'] },
  { id: 'preis', n: 'Preis ist heiß', e: '🏷️', c: '#FFDC45', st: 5, prize: '50-€-Gutschein + Snack-Korb', age: 0, food: '', rec: 'Cent daneben', un: [[['spend', 5000]], [['inv', 3]]],
    d: 'Ein voller Korb aus dem Sortiment. Schätz den Preis – höchstens 50 Cent daneben, und der Gutschein gehört dir.', r: ['Ein Versuch, 30 Sekunden Bedenkzeit', 'Höchstens 50 Cent Abweichung = gewonnen', 'Rekord: am nächsten dran'] },
  { id: 'fuenfkampf', n: 'Sömmerdaer Fünfkampf', e: '🏆', c: '#F2B500', st: 6, prize: '100-€-Gutschein + Goldene Karte + eigener Mix im Regal', age: 16, food: 'Kombination aus Sauer-, Schärfe- und Ekel-Stufen (siehe dort)', badge: 'gold', un: [[['liga', 3]], [['inv', 5]], [['cards', 3]]],
    d: 'Die Königsdisziplin: fünf Stationen hintereinander – Sniper, Sauer, Gedächtnis, Turm und eine Überraschung. Nur für echte Krieger.', r: ['5 Stationen, 15 Minuten', 'Mindestens 4 Stationen geschafft = gewonnen', 'Termin nur nach Absprache mit dem Laden'] }
];
/* 20 weitere – „Demnächst“: ab 1 Stempel mit Name und Motiv sichtbar, vorher nur „?“ (keine Namen im DOM) */
const WK_SOON = [['Salmiak-Pokerface', '🖤'], ['Stinkfrucht-Bonbon', '🍈'], ['Blind-Griff', '🫳'], ['Knister-Ohr', '👂'], ['Snack-Weltreise', '🌍'], ['Gurkenwasser-Shot', '🥒'], ['Bitter-Probe', '🍵'], ['Lebertran-Löffel', '🥄'], ['Wasabi-Erbsen-Countdown', '🟢'], ['Lakritz-Schnecke', '🌀'],
  ['Kronkorken-Turm', '🗼'], ['Dosen-Bowling', '🎳'], ['Gummibär-Detektiv', '🐻'], ['Zungenbrecher-Krieger', '👅'], ['Snack-ABC', '🔤'], ['Mix-Battle', '⚔️'], ['Kronkorken-Reflex', '⚡'], ['Brause-Zunge', '🫧'], ['Krieger-Duo', '🤝'], ['Die unbeschriftete Dose', '❔']];
const WK_BADGES = { first: ['🔰', 'Erster Stempel'], card: ['🃏', 'Volle Karte'], helm: ['🐟', 'Fischkopf-Helm'], flamme: ['🔥', 'Flammen-Rahmen'], gold: ['👑', 'Goldene Karte'], rec: ['📏', 'Rekordhalter'], og: ['🏛️', 'Sömmerda-OG'], r1: ['⚔️', 'Turnier Runde 1'], r2: ['🛡️', 'Turnier Runde 2'], crew: ['🤝', 'Crew-Anführer'] };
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
  return { stamps: Math.max(mine.filter((o) => o.stamp).length, c.stamps + cards * req), cards, inv: S.wk.inv.filter((x) => x.ok).length, spend: mine.reduce((a, o) => a + (o.totals.eligible || 0), 0), liga: wkLiga().i, buys: mine.length };
}
const WK_REQ = { stamps: (n) => [n + (n === 1 ? ' Stempel' : ' Stempel'), 'Stempel sammelst du beim Einkauf an der Theke (ab ' + eur(S.settings.stampMin) + ', 1 pro Tag).'],
  cards: (n) => [n + (n === 1 ? ' volle Stempelkarte' : ' volle Stempelkarten'), 'Eine Karte ist voll bei ' + S.settings.stampsReq + ' Stempeln.'],
  inv: (n) => [n + (n === 1 ? ' verifizierte Einladung' : ' verifizierte Einladungen'), 'Verifiziert = deine eingeladene Person hat zum ersten Mal im Laden eingekauft.'],
  spend: (n) => [eur(n) + ' Einkaufswert', 'Summe deiner Einkäufe im Laden – ohne Pfand und ohne Vapes.'],
  liga: (n) => ['Liga ' + WK_LIGEN[n][1], 'Ligen steigen mit deinem Ruhm: ' + WK_LIGEN.slice(1).map((l) => l[1] + ' ab ' + l[2]).join(', ') + '.'] };
const wkReqVal = (st, k) => st[k];
function wkPath(st, path) { return path.map(([k, n]) => ({ k, n, have: Math.min(wkReqVal(st, k), n), ok: wkReqVal(st, k) >= n, t: WK_REQ[k](n) })); }
function wkUnlock(ch, st = wkStats()) { const ps = ch.un.map((p) => wkPath(st, p)); const i = ps.findIndex((p) => p.every((x) => x.ok)); return { ok: i > -1, ps, best: i > -1 ? i : ps.map((p) => p.reduce((a, x) => a + x.have / x.n, 0) / p.length).reduce((b, v, j, A) => (v > A[b] ? j : b), 0) }; }
function wkState(ch, st) { const r = S.wk.ch[ch.id]; if (r && (r.st === 'won' || r.st === 'lost' || r.st === 'req')) return r.st; return wkUnlock(ch, st).ok ? 'frei' : 'gesperrt'; }
const wkWins = (lo, hi) => WK_CH.filter((c) => c.st >= lo && c.st <= hi && (S.wk.ch[c.id] || {}).st === 'won').length;
function wkTurnier() { const r1 = wkWins(1, 3), r2 = wkWins(3, 5); return [{ n: 'Runde 1', s: '3 Siege aus Stufe 1–3', h: Math.min(3, r1), z: 3, ok: r1 >= 3 }, { n: 'Runde 2', s: '2 Siege aus Stufe 3–5', h: Math.min(2, r2), z: 2, ok: r1 >= 3 && r2 >= 2 }, { n: 'Finale', s: 'Die Krieger-Kiste · Inhalt geheim', h: 0, z: 1, ok: false, secret: true }]; }
function wkBadges() {
  const st = wkStats(), b = [];
  if (st.stamps >= 1) b.push('first'); if (st.cards >= 1) b.push('card'); if (st.inv >= 3) b.push('crew');
  WK_CH.forEach((c) => { if (c.badge && (S.wk.ch[c.id] || {}).st === 'won') b.push(c.badge); });
  if (Object.values(S.wk.rec).some((r) => r && r.me)) b.push('rec');
  const T = wkTurnier(); if (T[0].ok) b.push('r1'); if (T[1].ok) b.push('r2');
  if (st.buys >= 10) b.push('og');
  return b;
}
/* Aus complete(): Einkauf mit Warenwert (ohne Vape) → +10 Ruhm, höchstens einmal pro Tag; volle Karte → +50 */
function wkOnBuy(o) {
  if (!S.wk || o.cust !== S.me || !(o.totals && o.totals.eligible > 0)) return;
  const d = berlin(new Date(o.createdAt)).date;
  if (!S.wk.led.some((e) => e.k === 'buy' && berlin(new Date(e.t)).date === d)) wkAdd(WK_RUHM.buy, 'Einkauf ' + o.code, 'buy', o.id);
}
function wkOnCard(v) { if (S.wk && v && v.cust === S.me) wkAdd(WK_RUHM.card, 'Stempelkarte voll', 'card', v.id); }
/* Challenge anfragen (Kunde) und Ergebnis eintragen (Händler-Demo) */
function wkRequest(id) { const ch = WK_CH.find((c) => c.id === id); if (!ch || !wkUnlock(ch).ok) return false; const r = S.wk.ch[id]; if (r && (r.st === 'req' || r.st === 'won')) return false; S.wk.ch[id] = { st: 'req', t: Date.now(), n: ((r && r.n) || 0) + 1 }; notify('Challenge-Anfrage · ' + ch.n, meName() + ' will antreten', 'trophy', 'ch', 'ch-' + id + '-' + Date.now().toString(36)); commit('club'); return true; }
function wkCancel(id) { const r = S.wk.ch[id]; if (!r || r.st !== 'req') return false; delete S.wk.ch[id]; commit('club'); return true; }
function wkResult(id, won, recVal, who) {
  const ch = WK_CH.find((c) => c.id === id), r = S.wk.ch[id]; if (!ch || !r || r.st !== 'req') return { ok: false };
  r.st = won ? 'won' : 'lost'; r.t = Date.now();
  const ref = id + ':' + r.n; wkAdd(WK_RUHM.try, 'Angetreten · ' + ch.n, 'try', ref);
  if (won) { wkAdd(WK_STUFE[ch.st][1], 'Gewonnen · ' + ch.n, 'win', ref); if (ch.kk) kkAdd(ch.kk, 'Challenge · ' + ch.n, 'bonus', 'ch-' + ref); }
  let rec = false;
  if (ch.rec && Number.isFinite(recVal) && recVal > 0) { const cur = wkRecord(ch); const better = ch.id === 'preis' ? recVal < cur.v : recVal > cur.v; if (better) { S.wk.rec[id] = { v: recVal, me: true, t: Date.now() }; wkAdd(WK_RUHM.rec, 'Neuer Rekord · ' + ch.n, 'rec', ref); rec = true; } }
  addLog('Challenge ' + ch.n + ': ' + (won ? 'gewonnen' : 'nicht geschafft') + (rec ? ' · neuer Rekord' : ''), who);
  return { ok: true, rec };
}
/* Rekorde: Demo-Startwerte je Challenge, eigener Rekord überschreibt */
function wkRecord(ch) { const m = S.wk.rec[ch.id]; if (m) return { v: m.v, who: kkMeName(), me: true }; const h = kkH('rec' + ch.id); const base = { sniper: 4, dosenturm: 18 + h % 6, gedaechtnis: 13 + h % 5, schaerfe: 5, preis: 20 + h % 25 }[ch.id] || 1; return { v: base, who: WK_WARRIORS[h % WK_WARRIORS.length], me: false }; }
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
  '<path d="M10.5 21.5 21.5 9.5M21.5 21.5 10.5 9.5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M8.5 19.5l4 4M23.5 19.5l-4 4" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
  '<path d="M16 8.5l2.2 4.7 5.1.6-3.8 3.5 1 5.1L16 19.9l-4.5 2.5 1-5.1-3.8-3.5 5.1-.6z" fill="#fff"/>',
  '<path d="M9.8 18.5 9 10.5l4 3 3-4.5 3 4.5 4-3-.8 8z" fill="#FFF3B0" stroke="#7A4C00" stroke-width="1" stroke-linejoin="round"/><circle cx="16" cy="22" r="1.7" fill="#fff"/>'];
function wkEmblem(i, cls = '') {
  const c = WK_LIGEN[i][3];
  return `<svg class="wk-emb ${cls}" viewBox="0 0 32 32" aria-hidden="true">${i === 4 ? '<path d="M5.5 15c.8 5.6 3.8 10 8.5 12.6M26.5 15c-.8 5.6-3.8 10-8.5 12.6" fill="none" stroke="#F2B500" stroke-width="2" stroke-linecap="round" stroke-dasharray="2.4 2"/>' : ''}<path d="M16 2.5 27 6.6v8.1c0 7-4.6 12.2-11 14.8C9.6 26.9 5 21.7 5 14.7V6.6z" fill="${c}" stroke="rgba(0,0,0,.45)" stroke-width="1.3" stroke-linejoin="round"/><path d="M16 26.6c4.6-2.2 8-6.2 8.6-11.6H7.4c.6 5.4 4 9.4 8.6 11.6z" fill="rgba(0,0,0,.16)"/><path d="M16 4.6 25 8v6.7c0 2.1-.4 3.9-1.2 5.5z" fill="rgba(255,255,255,.26)"/><path d="M16 4.4 7 7.8v6.9c0 5.8 3.6 10.2 9 12.6" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="1" stroke-linecap="round"/>${WK_EMB[i]}</svg>`;
}
const wkLi = (l) => Math.max(0, WK_LIGEN.indexOf(l));
const wkLgPill = (l) => `<span class="wk-lg" style="--lc:${l[3]}">${wkEmblem(wkLi(l))}${l[1]}</span>`;
/* KAMPFZEICHEN · 6 eigene Krieger-Icons (reine SVG-Grafik, Teile animiert). Nur Optik: bringen keinen Ruhm und keine Coins.
   Drei sind sofort frei, drei werden über Liga oder Challenge-Sieg freigeschaltet (aus echten Buchungen auf diesem Gerät). */
const WK_SIG = [
  { id: 'blitz', n: 'Brause-Blitz', t: 'Schnell, laut, sprudelnd', tag: 'Tempo', c: '#FFE27A', c2: '#E0861B' },
  { id: 'schild', n: 'Kronkorken-Schild', t: 'Hält jeden Angriff aus', tag: 'Abwehr', c: '#B9F0FF', c2: '#1F4FB2' },
  { id: 'baer', n: 'Gummi-Berserker', t: 'Zäh wie Fruchtgummi', tag: 'Ausdauer', c: '#FFD1E3', c2: '#B3122D' },
  { id: 'schaedel', n: 'Sauer-Schädel', t: 'Kein Zucken. Niemals.', tag: 'Mut', c: '#FFF07A', c2: '#2E9E6A', un: { liga: 1, ch: 'sauer' } },
  { id: 'drache', n: 'Chili-Drache', t: 'Scharf bis zum letzten Bissen', tag: 'Feuer', c: '#FFC36B', c2: '#C8261B', un: { liga: 2, ch: 'schaerfe' } },
  { id: 'phoenix', n: 'Fizz-Phönix', t: 'Steigt aus jeder Niederlage', tag: 'Comeback', c: '#D9CCFF', c2: '#6236E8', un: { liga: 3, badge: 'r1' } }
];
const SG_K = '#220E18', SG_O = `stroke="${SG_K}" stroke-linejoin="round" stroke-linecap="round"`;
const sgBub = (a) => `<g class="sg-b">${a.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".9" ${SG_O} stroke-width="1.3"/>`).join('')}</g>`;
const sgCap = (() => { const P = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, r = i % 2 ? 18.2 : 21; P.push((32 + Math.cos(a) * r).toFixed(1) + ',' + (32 + Math.sin(a) * r).toFixed(1)); } return P.join(' '); })();
const WK_SIG_ART = {
  blitz: `${sgBub([[16.5, 24, 2.8], [46.5, 41, 3.4], [45, 17.5, 2], [19, 44, 1.8]])}<g class="sg-a"><path d="M37 10.5 19.5 35.5h10.8L26 53.5l18.8-26.2H34.2z" fill="#fff" ${SG_O} stroke-width="2.6"/><path d="M35 15.5 24.5 31" stroke="#FFE27A" stroke-width="2" stroke-linecap="round"/></g>`,
  schild: `<g class="sg-a"><polygon points="${sgCap}" fill="#EEF3F8" ${SG_O} stroke-width="2.2"/><circle cx="32" cy="32" r="14.6" fill="#C9D4E0" ${SG_O} stroke-width="1.6"/><path d="M32 21.5 41 25v6.4c0 5.6-3.7 9.8-9 12-5.3-2.2-9-6.4-9-12V25z" fill="#D91E3A" ${SG_O} stroke-width="2"/><path d="M32 22.5v20.4M23.6 30.5h16.8" stroke="#fff" stroke-opacity=".7" stroke-width="2"/></g><path class="sg-g" d="M47 12.5l1.3 3.4 3.4 1.3-3.4 1.3-1.3 3.4-1.3-3.4-3.4-1.3 3.4-1.3z" fill="#fff"/>`,
  baer: `<g class="sg-a"><circle cx="20.5" cy="38" r="3.8" fill="#FF4D6D" ${SG_O} stroke-width="2"/><circle cx="43.5" cy="38" r="3.8" fill="#FF4D6D" ${SG_O} stroke-width="2"/><path d="M32 31c-7.5 0-12 5.2-12 11.5 0 3.6 1.4 6.2 3 7.8-.4 2 1 3.7 3 3.7 1.5 0 2.6-.8 3.2-2h5.6c.6 1.2 1.7 2 3.2 2 2 0 3.4-1.7 3-3.7 1.6-1.6 3-4.2 3-7.8C44 36.2 39.5 31 32 31z" fill="#FF4D6D" ${SG_O} stroke-width="2"/><ellipse cx="32" cy="42" rx="5.5" ry="6" fill="#fff" fill-opacity=".35"/><circle cx="32" cy="24" r="9.6" fill="#FF4D6D" ${SG_O} stroke-width="2"/><path d="M22.8 15.8c-4.2-1-6.6-4.6-6.4-8.8 2.4 2.2 5 2.8 7.8 2.4zM41.2 15.8c4.2-1 6.6-4.6 6.4-8.8-2.4 2.2-5 2.8-7.8 2.4z" fill="#FFF6E0" ${SG_O} stroke-width="1.7"/><path d="M22.6 21a9.4 9.4 0 0 1 18.8 0z" fill="#C9D4E0" ${SG_O} stroke-width="1.8"/><path d="M32 11.6V21" stroke="${SG_K}" stroke-width="1.5"/><circle cx="28.8" cy="24.6" r="1.5" fill="${SG_K}"/><circle cx="35.2" cy="24.6" r="1.5" fill="${SG_K}"/><path d="M29.6 28.2c1.4 1.2 3.4 1.2 4.8 0" fill="none" stroke="${SG_K}" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="27" cy="20.6" rx="2.2" ry="1" fill="#fff" fill-opacity=".7" transform="rotate(-25 27 20.6)"/></g>`,
  schaedel: `<g class="sg-a"><path d="M32 13c-9.4 0-16 6.6-16 15 0 5 2.4 8.6 6 10.8V45c0 1.7 1.3 3 3 3h14c1.7 0 3-1.3 3-3v-6.2c3.6-2.2 6-5.8 6-10.8 0-8.4-6.6-15-16-15z" fill="#FFF6C2" ${SG_O} stroke-width="2.3"/><path class="sg-e" d="M22.5 29c1-2.8 5.6-3.4 7.6-.6-.6 3-6.8 3.6-7.6.6zM41.5 29c-1-2.8-5.6-3.4-7.6-.6.6 3 6.8 3.6 7.6.6z" fill="${SG_K}"/><path d="M32 33.2l-2.2 3.6h4.4z" fill="${SG_K}"/><path d="M24.5 41.5h15M27.2 41.5V47M32 41.5V47.5M36.8 41.5V47" fill="none" stroke="${SG_K}" stroke-width="1.8" stroke-linecap="round"/><path d="M19.8 23.5c1.5-4.5 5-7.5 9.5-8.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><g class="sg-l"><circle cx="45" cy="15.5" r="7.2" fill="#FFE600" ${SG_O} stroke-width="1.9"/><circle cx="45" cy="15.5" r="4.4" fill="#FFF8A8"/><path d="M45 11.1v8.8M40.6 15.5h8.8M41.9 12.4l6.2 6.2M48.1 12.4l-6.2 6.2" stroke="#FFE600" stroke-width="1.1"/><path d="M48.5 8.8c2.2-2.4 5-2.8 7-2-1 2.4-3.6 3.8-7 2z" fill="#1FB264" ${SG_O} stroke-width="1.4"/></g>`,
  drache: `<g class="sg-f"><path d="M19 29.5c-4.6 1-8 4.2-8.6 8.6 2.2-1.6 4.4-2 6.2-1.2-1.1 2.2-1.1 4.5 0 6.8 1.2-3.3 3.9-5.6 6.8-6.2-1.8-2.4-2.6-5.2-4.4-8z" fill="#FFDC45" ${SG_O} stroke-width="1.7"/><path d="M18.6 32.6c-2.4.8-4 2.6-4.6 4.8 1.6-.6 3-.4 4.2.4" fill="#FF8A3B"/></g><g class="sg-a"><path d="M20.5 24.5c4-5 12-6.2 18-3.2 8 4 11.2 12 10.2 20-.8 6-4 10-7 12 1-5 0-9-3-13-4-5-10-7-15-8-3-.5-5.2-3-3.2-7.8z" fill="#E8262F" ${SG_O} stroke-width="2.3"/><path d="M25.5 22.6c5-1.8 11-1 15 2" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.2" stroke-linecap="round"/><path d="M19.2 25.6c-3.2-3-3.6-8.2-.6-11.8l2.6 1.6c-1.6 2.6-1.2 6.2 1 8.2zM22.4 22c.6-4.6 4.2-7.8 8.8-7.8l.2 3.1c-3.3.2-5.6 2.5-6 5.6z" fill="#1FB264" ${SG_O} stroke-width="1.6"/><circle cx="31.5" cy="28" r="3.6" fill="#fff" ${SG_O} stroke-width="1.6"/><circle class="sg-e" cx="32.6" cy="28.6" r="1.7" fill="${SG_K}"/><path d="M27.4 23.4l8 2.6" stroke="${SG_K}" stroke-width="2.3" stroke-linecap="round"/></g>`,
  phoenix: `${sgBub([[14, 40, 2.2], [50, 44, 2.8], [47.5, 33, 1.6]])}<g class="sg-wl"><path d="M27.5 31c-6.4-1-12.6-6.4-14.6-13.6 3 1.6 5.2 1.6 7.4.8-1 2.6 0 4.8 1.6 6.2 0-2.1.8-3.8 2.4-4.8.2 3.8 1.8 7 3.2 11.4z" fill="#FFDC45" ${SG_O} stroke-width="1.9"/></g><g class="sg-wr"><path d="M36.5 31c6.4-1 12.6-6.4 14.6-13.6-3 1.6-5.2 1.6-7.4.8 1 2.6 0 4.8-1.6 6.2 0-2.1-.8-3.8-2.4-4.8-.2 3.8-1.8 7-3.2 11.4z" fill="#FFDC45" ${SG_O} stroke-width="1.9"/></g><g class="sg-a"><path d="M29 45c-2 4-1.5 8 1 11 .3-2.4 1.2-3.8 2-4.6.8.8 1.7 2.2 2 4.6 2.5-3 3-7 1-11z" fill="#FF4D3B" ${SG_O} stroke-width="1.8"/><path d="M32 19c4 4 6 9 6 14 0 6-2.6 11-6 15-3.4-4-6-9-6-15 0-5 2-10 6-14z" fill="#FF8A3B" ${SG_O} stroke-width="2"/><path d="M32 27c1.8 2.4 2.6 5 2.6 7.6 0 3-1 5.6-2.6 7.6-1.6-2-2.6-4.6-2.6-7.6 0-2.6.8-5.2 2.6-7.6z" fill="#FFDC45"/><path d="M30.2 13.2c-.6-3 .4-5.2 2.6-6.8 0 2.2 1 3.4 2.6 4.2-.6.6-1 1.4-1 2.4z" fill="#FF4D3B" ${SG_O} stroke-width="1.5"/><circle cx="32" cy="17.4" r="4.6" fill="#FFDC45" ${SG_O} stroke-width="1.8"/><path d="M36.2 17l3.8 1.4-3.6 1.4" fill="#F2A93B" ${SG_O} stroke-width="1.3"/><circle cx="33.4" cy="16.6" r="1.2" fill="${SG_K}"/></g>`
};
const wkSigOf = (id) => WK_SIG.find((x) => x.id === id) || null;
/* Freischaltung: Liga ODER Challenge-Sieg ODER Abzeichen */
function wkSigOk(g) { if (!g || !g.un) return !!g; const u = g.un; if (wkLiga().i >= u.liga) return true; if (u.ch && (S.wk.ch[u.ch] || {}).st === 'won') return true; return !!(u.badge && wkBadges().includes(u.badge)); }
function wkSigHow(g) { if (!g.un) return ''; const u = g.un, ch = u.ch && WK_CH.find((c) => c.id === u.ch); return 'Ab Liga ' + WK_LIGEN[u.liga][1] + (ch ? ' oder „' + ch.n + '“ gewinnen' : u.badge === 'r1' ? ' oder Turnier-Runde 1 schaffen' : ''); }
function wkMySig() { const g = wkSigOf(S.wk.sig); return g && wkSigOk(g) ? g : null; }
/* Beispiel-Krieger tragen ein festes Zeichen (aus dem Namen abgeleitet) */
const wkSigFor = (r) => (r.me ? wkMySig() : WK_SIG[kkH(r.n + ':sig') % WK_SIG.length]);
function wkSig(g, cls = '') { if (!g) return ''; return `<svg class="wk-sig sg-${g.id} ${cls}" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="34" r="29" fill="#000" fill-opacity=".28"/><circle cx="32" cy="32" r="29.5" fill="${g.c2}"/><circle cx="32" cy="31" r="26.5" fill="${g.c}"/><path d="M8.6 27a23.6 23.6 0 0 1 46.8 0C49.2 20 41.4 16.4 32 16.4S14.8 20 8.6 27z" fill="#fff" fill-opacity=".34"/><circle cx="32" cy="31" r="26.5" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.2"/>${WK_SIG_ART[g.id]}</svg>`; }
/* Avatar mit Kampfzeichen als Abzeichen unten rechts */
/* Bestenliste: das Kampfzeichen IST das Bild. Wer (noch) keins hat, zeigt seinen Avatar; die eigene Zeile trägt den Avatar als kleines Abzeichen. */
function wkIc(r, cls = '', live = false) {
  const g = wkSigFor(r);
  if (!g) return `<span class="wk-ic none ${cls}">${wkAv(r, 'av-sm')}</span>`;
  return `<span class="wk-ic ${cls}" style="--sc:${g.c2}" title="${esc(g.n)}">${wkSig(g, live ? 'live' : '')}${r.me ? `<span class="wk-ic-me">${avHTML('av-xs')}</span>` : ''}</span>`;
}
let wkSf = '', wkLast = [];
/* Rivalen-Duell: du gegen die Person direkt vor dir · ehrliche Schätzung aus den echten Ruhm-Regeln */
function wkDuel(m, ab) {
  const gap = ab.p - m.p + 1, days = Math.ceil(gap / WK_RUHM.buy), win1 = WK_STUFE[1][1] + WK_RUHM.try, w = Math.ceil(gap / win1);
  return `<div class="wk-duel"><span class="wk-du-s me">${wkIc(m, 'wk-ic-du', true)}<b>Du</b><small>${num(m.p)}</small></span>
    <span class="wk-du-vs"><b class="d" aria-hidden="true">VS</b><span class="wk-du-bar" aria-hidden="true"><i style="--w:${clamp(m.p / Math.max(1, ab.p), .04, 1).toFixed(3)}"></i></span><small>Noch <b>${gap} Ruhm</b> bis Platz ${ab.rank}</small></span>
    <button type="button" class="wk-du-s op" data-wkw="${esc(ab.id)}" aria-label="Profil: ${esc(ab.n)}, Platz ${ab.rank}">${wkIc(ab, 'wk-ic-du', true)}<b>${esc(ab.n)}</b><small>${num(ab.p)}</small></button>
    <p class="wk-du-how">${ICON.flame}<span>≈ ${days} ${days === 1 ? 'Einkaufstag' : 'Einkaufstage'} (+${WK_RUHM.buy} pro Tag) · oder ${w} ${w === 1 ? 'Sieg' : 'Siege'} in Stufe 1 (+${win1})</span></p></div>`;
}
/* Krieger-Profil beim Tippen auf eine Zeile */
async function wkWarrior(id) {
  const r = wkLast.find((x) => x.id === id); if (!r) return;
  const g = wkSigFor(r), m = wkLast.find((x) => x.me);
  const html = `<div class="wk-wp" style="--c:${g ? g.c : 'rgba(255,248,236,.3)'}">${wkIc(r, 'wk-ic-wp', true)}<span class="wk-wp-row">${wkLgPill(r.lg)}<span class="wk-wp-rk">Platz ${r.rank}</span>${r.mv ? wkMv(r.mv) : ''}</span>
    <div class="wk-wp-st"><div><b class="d">${num(r.p)}</b><small>Ruhm</small></div><div><b>${g ? esc(g.n) : '–'}</b><small>${g ? 'Kampfzeichen · ' + esc(g.tag) : 'noch kein Kampfzeichen'}</small></div></div>
    ${!r.me && m ? `<p class="wk-wp-gap">${r.p >= m.p ? `Dir fehlen <b>${r.p - m.p + 1} Ruhm</b>, um vorbeizuziehen.` : `Du liegst <b>${m.p - r.p} Ruhm</b> vorn.`}</p>` : ''}
    <p class="kk-note">${r.me ? 'Das bist du – so sehen dich die anderen.' : 'Beispiel-Krieger · Demodaten.'}</p></div>`;
  const k = await confirmDlg({ title: r.n + (r.me ? ' (du)' : ''), html, actions: r.me ? [{ k: 'sig', label: 'Kampfzeichen ändern', cls: 'btn-p' }, { k: 'n', label: 'Schließen', cls: 'btn-k' }] : [{ k: 'n', label: 'Schließen', cls: 'btn-k' }] });
  if (k === 'sig') setTimeout(() => { const b = $('[data-wksig-open]'); if (b) { b.scrollIntoView({ block: 'center', behavior: 'auto' }); wkPickOpen(b); } }, RM() ? 0 : 280);
}
const wkAvS = (r, cls) => { const g = wkSigFor(r); return `<span class="wk-avw">${wkAv(r, cls)}${g ? wkSig(g, 'wk-avb') : ''}</span>`; };

/* --- Auswahl im Stil eines Modell-Pickers: Zeile mit Icon, Name, Untertitel, Stil-Etikett und Haken;
       eine Markierung gleitet unter Zeiger/Tastatur mit. Desktop: Popover am Knopf · Handy: Sheet von unten. --- */
let wkPk = null;
function wkPickHTML() {
  const cur = wkMySig();
  return `<div class="wk-pk-grab" aria-hidden="true"></div><div class="wk-pk-h"><b>Kampfzeichen</b><small>Steht neben dir an der Wand und in der Bestenliste</small></div>
    <div class="wk-pk-l" role="listbox" aria-label="Kampfzeichen"><span class="wk-pk-hl" aria-hidden="true"></span>${WK_SIG.map((g, i) => { const ok = wkSigOk(g), on = cur && cur.id === g.id;
      return `<button type="button" class="wk-pk-i${ok ? '' : ' lock'}" role="option" id="wkpk-${g.id}" aria-selected="${!!on}"${ok ? '' : ' aria-disabled="true"'} data-wksig="${g.id}" style="--c:${g.c};--c2:${g.c2};--i:${i}" tabindex="-1">
        <span class="wk-pk-ic">${wkSig(g, 'live')}${ok ? '' : `<i>${ICON.lock}</i>`}</span>
        <span class="wk-pk-t"><b>${esc(g.n)}<em>${esc(g.tag)}</em></b><small>${esc(ok ? g.t : wkSigHow(g))}</small></span>
        <svg class="wk-pk-ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>`; }).join('')}</div>
    <p class="wk-pk-f">Nur Optik · bringt keinen Ruhm und keine Coins.</p>`;
}
function wkPkHl(it, now) {
  if (!wkPk || !it) return; const hl = $('.wk-pk-hl', wkPk.el);
  if (now) hl.style.transition = 'none';
  hl.style.transform = `translate3d(0,${it.offsetTop}px,0)`; hl.style.height = it.offsetHeight + 'px'; hl.style.setProperty('--c', it.style.getPropertyValue('--c')); hl.classList.add('on');
  if (now) { void hl.offsetWidth; hl.style.transition = ''; }
}
function wkPickPlace() {
  const el = wkPk.el, b = wkPk.btn, sheet = innerWidth < 600;
  el.classList.toggle('sheet', sheet);
  if (sheet) { el.style.left = el.style.top = el.style.width = ''; return; }
  const r = b.getBoundingClientRect(), W = Math.min(380, innerWidth - 24), H = el.offsetHeight, nav = $('#nav'), nb = nav && nav.offsetParent ? nav.getBoundingClientRect().top : innerHeight, spB = nb - r.bottom - 16, spT = r.top - 20, below = spB >= H || spB >= Math.min(320, spT);
  el.style.width = W + 'px'; el.style.left = clamp(r.left, 12, innerWidth - W - 12) + 'px'; el.style.maxHeight = Math.max(200, below ? spB : spT) + 'px';
  el.style.top = (below ? r.bottom + 8 : Math.max(12, r.top - 8 - Math.min(H, spT))) + 'px'; el.style.transformOrigin = (r.left + 30 - parseFloat(el.style.left)) + 'px ' + (below ? '0' : '100%');
}
function wkPickClose(ret = true) {
  if (!wkPk) return; const { el, scrim, btn, off } = wkPk; wkPk = null; off();
  const b = document.body.contains(btn) ? btn : $('[data-wksig-open]'); if (b) b.setAttribute('aria-expanded', 'false');
  el.classList.remove('on'); scrim.classList.remove('on'); el.classList.add('out');
  setTimeout(() => { el.remove(); scrim.remove(); }, RM() ? 0 : 240);
  if (ret && b) b.focus({ preventScroll: true });
}
function wkPickOpen(btn) {
  if (wkPk) { wkPickClose(); return; }
  const scrim = document.createElement('div'); scrim.className = 'wk-pk-scrim';
  const el = document.createElement('div'); el.className = 'wk-pick'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Kampfzeichen wählen'); el.innerHTML = wkPickHTML();
  document.body.append(scrim, el);
  const items = () => $$('.wk-pk-i', el);
  const key = (e) => {
    const L = items(), i = L.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = L[(i + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length]; n.focus(); }
    else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); L[e.key === 'Home' ? 0 : L.length - 1].focus(); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); wkPickClose(); }
    else if (e.key === 'Tab') { e.preventDefault(); wkPickClose(); }
  };
  const over = (e) => { const it = e.target.closest('.wk-pk-i'); if (it) wkPkHl(it); };
  const down = (e) => { if (!el.contains(e.target) && !e.target.closest('[data-wksig-open]')) wkPickClose(false); };
  /* Scrollen: Sheet bleibt offen; Popover folgt dem Knopf und schließt erst, wenn er spürbar wegrutscht */
  const y0 = btn.getBoundingClientRect().top;
  const scr = (e) => { if (!wkPk || el.contains(e.target) || el.classList.contains('sheet')) return; const b = document.body.contains(wkPk.btn) ? wkPk.btn : null; if (!b || Math.abs(b.getBoundingClientRect().top - y0) > 40) wkPickClose(false); };
  const rs = () => wkPickClose(false);
  el.addEventListener('keydown', key); el.addEventListener('pointerover', over); el.addEventListener('focusin', over);
  document.addEventListener('pointerdown', down, true); document.addEventListener('scroll', scr, true); addEventListener('resize', rs);
  const off = () => { document.removeEventListener('pointerdown', down, true); document.removeEventListener('scroll', scr, true); removeEventListener('resize', rs); };
  wkPk = { el, scrim, btn, off }; btn.setAttribute('aria-expanded', 'true');
  wkPickPlace();
  const cur = $('.wk-pk-i[aria-selected="true"]', el) || items()[0];
  wkPkHl(cur, true); cur.focus({ preventScroll: true });
  requestAnimationFrame(() => { el.classList.add('on'); scrim.classList.add('on'); });
}
function wkSigSet(id, it) {
  const g = wkSigOf(id); if (!g) return;
  if (!wkSigOk(g)) { toast('Noch gesperrt: ' + wkSigHow(g), 'lock'); if (it && !RM()) { it.classList.remove('shake'); void it.offsetWidth; it.classList.add('shake'); } buzz(8); return; }
  if (S.wk.sig === id) { wkPickClose(); return; }
  S.wk.sig = id; save();
  if (wkPk) { $$('.wk-pk-i', wkPk.el).forEach((x) => x.setAttribute('aria-selected', String(x === it))); }
  buzz(12); announce('Kampfzeichen: ' + g.n);
  setTimeout(() => { wkPickClose(false); renderWand(); const b = $('[data-wksig-open]'); if (!b) return; b.focus({ preventScroll: true });
    if (!RM()) { b.classList.add('got'); sparks($('.wk-sig', b), 12); setTimeout(() => b.classList.remove('got'), 1100); } }, RM() ? 0 : 320);
}
/* Währungs-Zeichen: Stempel = Stern im Kreis, Ruhm = Flamme (Coins = capSVG) */
const IC_STAMP = '<svg class="ic-cur" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#6236E8"/><circle cx="12" cy="12" r="8" fill="none" stroke="#FFDC45" stroke-width="1" stroke-dasharray="1.6 1.8"/><path d="M12 6.2l1.8 3.7 4 .6-2.9 2.8.7 4L12 15.4l-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="#FFDC45"/></svg>';
const IC_RUHM = '<svg class="ic-cur" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8c.6 3.4 4.8 5.6 5.8 9.6 1.2 4.8-2.3 9.6-5.8 9.6s-7-3.4-6-8.2c.5-2.4 2-3.8 2.8-5.4.4 1.8 1.2 2.6 2 3 .1-3.4.5-6.2 1.2-8.6z" fill="#FF6A2B"/><path d="M12 11c1.6 1.8 3 3.4 2.6 5.8-.3 1.8-1.4 2.8-2.6 2.8s-2.7-1-2.6-3c.1-1.6 1.4-2.6 2.6-5.6z" fill="#FFDC45"/></svg>';
const wkDays = (t) => Math.max(0, Math.ceil((t - Date.now()) / 864e5));
const wkMv = (m) => (m ? `<span class="wk-mv ${m > 0 ? 'up' : 'dn'}" aria-label="${m > 0 ? 'seit gestern ' + m + ' Plätze hoch' : 'seit gestern ' + -m + ' Plätze runter'}"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="${m > 0 ? 'M5 2 9 8H1z' : 'M5 8 9 2H1z'}"/></svg>${Math.abs(m)}</span>` : '<span class="wk-mv"></span>');
/* Saison-Ende: einmal je beendeter Saison (Szene mit Platz, Liga und Siegen) */
function wkSeasonScene(sn, demo) {
  const end = wkSeasonEnd(sn) - 1000, rows = wkBoard('saison', end), m = rows.find((r) => r.me), L = wkLiga(), C = 26;
  const conf = Array.from({ length: C }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 7) * 90}ms;--c:${['#FFDC45', '#D91E3A', '#6236E8', '#BDF5D0', '#FF8BB0'][i % 5]};--r:${(i * 53) % 360}deg"></i>`).join('');
  return confirmDlg({ title: 'Saison ' + (sn + 1) + ' ist vorbei', html: `<div class="wk-se"><div class="wk-se-cf" aria-hidden="true">${conf}</div>${wkEmblem(L.i, 'wk-se-emb')}
      <p class="wk-se-rk">${m ? 'Platz <b>' + m.rank + '</b> von ' + rows.length : 'Diesmal nicht an der Wand'}</p>
      <p class="wk-se-l">Liga <b>${esc(L.l[1])}</b> · ${num(m ? m.p : 0)} Ruhm in der Saison · ${WK_CH.filter((c) => (S.wk.ch[c.id] || {}).st === 'won').length} Siege</p>
      <p class="kk-note">Die Saison-Tabelle startet neu, deine Liga bleibt. ${demo ? 'Demo-Vorschau · ' : ''}Demo · auf diesem Gerät.</p></div>`, actions: [{ k: 'y', label: 'Auf in Saison ' + (sn + 2), cls: 'btn-p' }] });
}
function renderWand() {
  const B = $('#wandBody'); if (!B || !S.wk) return;
  const tab = S.wk.tab || 'saison', L = wkLiga(), sn = wkSeason(), end = wkSeasonEnd(sn), st = wkStats(), C = 2 * Math.PI * 52;
  /* Saisonwechsel seit dem letzten Besuch → Szene einmal zeigen */
  if (S.wk.sn == null) { S.wk.sn = sn; save(); } else if (S.wk.sn < sn) { const old = S.wk.sn; S.wk.sn = sn; save(); setTimeout(() => { if (Pager.cur() === 2 && !anyOpen()) wkSeasonScene(old); }, 600); }
  const all = wkMoves(wkBoard('saison')), me0 = all.find((r) => r.me), ab = me0 && all[me0.rank - 2], left = wkDays(end);
  /* Aufstieg seit dem letzten Besuch: kurzer Jubel (nicht bei „Weniger Bewegung“: nur Ansage) */
  const up = me0 && S.wk.lr && S.wk.lr.sn === sn && me0.rank < S.wk.lr.r ? S.wk.lr.r - me0.rank : 0;
  if (me0 && (!S.wk.lr || S.wk.lr.sn !== sn || S.wk.lr.r !== me0.rank)) { S.wk.lr = { sn, r: me0.rank }; save(); }
  const gap = me0 ? (ab ? wkDuel(me0, ab) : `<p class="wk-ar-gap lead">${ICON.crown}<span><b>Du führst die Wand an!</b> Halte Platz 1 bis zum Saisonende.</span></p>`)
    : `<form class="kk-join wk-join" id="kkJoin"><b>Noch nicht an der Wand</b><small>Nur mit Spitznamen – dein echter Name wird nie gezeigt. Austreten jederzeit.</small><div><label class="sr" for="kkNick">Spitzname</label><input class="inp" id="kkNick" maxlength="16" autocomplete="nickname" placeholder="Spitzname" value="${esc(S.kk.nick || '')}"><button class="btn btn-y btn-sm" type="submit">Mitmachen</button></div></form>`;
  const mySig = wkMySig();
  const sigBtn = `<button type="button" class="wk-sigbtn${mySig ? '' : ' none'}" data-wksig-open aria-haspopup="dialog" aria-expanded="false">${mySig ? wkSig(mySig, 'live') : `<span class="wk-sig0" aria-hidden="true">${ICON.plus || '+'}</span>`}<span class="wk-sb-t"><small>Kampfzeichen${mySig ? ' · ' + esc(mySig.tag) : ''}</small><b>${mySig ? esc(mySig.n) : 'Jetzt wählen'}</b></span><span class="wk-sb-ch">${mySig ? 'Ändern' : '6 zur Auswahl'}</span><svg class="wk-sb-cv" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg></button>`;
  const head = `<section class="wk-arena${up ? ' up' : ''}" style="--lc:${L.l[3]}" aria-label="Dein Platz an der Wand">
      <div class="wk-ar-me"><span class="wk-avr"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,248,236,.14)" stroke-width="7"/><circle class="wk-ring" cx="60" cy="60" r="52" fill="none" stroke="${L.l[3]}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(C * L.f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 60 60)"/></svg>${avHTML('av-lg')}${wkEmblem(L.i, 'wk-ar-emb')}</span>
        <span class="wk-ar-rk"><small>${me0 ? 'Dein Platz · Saison ' + (sn + 1) : 'Saison ' + (sn + 1)}</small><b class="d">#${me0 ? me0.rank : '?'}</b><span class="wk-ar-row">${wkLgPill(L.l)}${me0 && me0.mv ? wkMv(me0.mv) : ''}</span></span>${sigBtn}</div>
      ${gap}
      <div class="wk-stats"><div>${IC_RUHM}<b id="wkR" data-v="0">0</b><small>Ruhm gesamt</small></div><div><b>${wkWeekRuhm()}</b><small>diese Woche</small></div><div><b>${WK_CH.filter((c) => (S.wk.ch[c.id] || {}).st === 'won').length}</b><small>Siege</small></div></div>
      <div class="wk-sn${left <= 2 ? ' hot' : ''}"><span>${left <= 2 ? 'Letzte Chance auf Aufstieg · ' : ''}Saison ${sn + 1} endet in ${left} ${left === 1 ? 'Tag' : 'Tagen'}</span><span class="wk-snb" aria-hidden="true"><i style="width:${(clamp(1 - (end - Date.now()) / (WK_WEEKS * 7 * 864e5), 0, 1) * 100).toFixed(0)}%"></i></span>
        <small>${L.nx ? `Liga ${esc(L.nx[1])} ab ${num(L.nx[2])} Ruhm · noch ${L.nx[2] - L.r}` : 'Höchste Liga – Legende!'}</small></div>
    </section>`;
  const tabs = [['saison', 'Saison'], ['woche', 'Woche'], ['rekorde', 'Rekorde'], ['neu', 'Neu'], ['crew', 'Crew']];
  const seg = `<div class="kk-seg wk-seg" role="tablist" aria-label="Bestenliste">${tabs.map(([k, l]) => `<button type="button" role="tab" aria-selected="${tab === k}" data-wktab="${k}"><span>${l}</span></button>`).join('')}</div>`;
  let body = '';
  if (tab === 'rekorde') {
    body = `<div class="wk-tw">${WK_CH.filter((c) => c.rec).map((c, i) => { const r = wkRecord(c); return `<button type="button" class="wk-tr${r.me ? ' me' : ''}" data-chopen="${c.id}" style="--i:${i};--c:${c.c}"><span class="wk-tr-ic" aria-hidden="true">${ICON.trophy}<i>${c.e}</i></span><b class="d">${r.v}</b><small>${esc(c.rec)}</small><span class="wk-tr-n">${esc(c.n)}</span><span class="wk-tr-who">${r.me ? avHTML('av-xs') : wkAv({ av: WK_WARRIORS.indexOf(r.who) % AVP.length }, 'av-xs')}${esc(r.who)}${r.me ? ' (du)' : ''}</span></button>`; }).join('')}</div><p class="kk-note">Rekord gebrochen = +${WK_RUHM.rec} Ruhm. Wer den Rekord zum Saisonende hält, bekommt das Rekordhalter-Abzeichen.</p>`;
  } else if (tab === 'crew') {
    const inv = S.wk.inv;
    body = `<section class="card wk-crew"><h2>Meine Crew <small>${st.inv} verifiziert</small></h2>${inv.length ? `<ul>${inv.map((x) => `<li>${ICON.check}<b>${esc(x.n)}</b><small>${new Date(x.t).toLocaleDateString('de-DE')} · +${WK_RUHM.inv} Ruhm</small></li>`).join('')}</ul>` : '<p class="kk-note">Noch niemand. Lade Freundinnen und Freunde ein – verifiziert ist eine Einladung, sobald die Person zum ersten Mal im Laden einkauft und an der Theke deinen Club-Code nennt.</p>'}
      <button type="button" class="btn btn-sm btn-y" data-wkinvite>${ICON.share}Einladung teilen</button><p class="kk-note">Höchstens 5 Einladungen pro Monat bringen Ruhm. Demo · auf diesem Gerät: der Laden bestätigt Einladungen im Händlerbereich.</p></section>`;
  } else {
    const full = tab === 'saison' ? all : wkBoard(tab), cnt = {}; full.forEach((r) => { const g = wkSigFor(r); if (g) cnt[g.id] = (cnt[g.id] || 0) + 1; });
    if (wkSf && !cnt[wkSf]) wkSf = ''; wkLast = full;
    const rows = wkSf ? full.filter((r) => { const g = wkSigFor(r); return g && g.id === wkSf; }) : full, top3 = rows.slice(0, 3);
    const lead = WK_SIG.filter((g) => cnt[g.id]).sort((a, b) => cnt[b.id] - cnt[a.id])[0];
    const sf = `<div class="wk-sf" role="group" aria-label="Nach Kampfzeichen filtern" data-noswipe><button type="button" class="wk-sfc all" data-wksf="" aria-pressed="${!wkSf}"><b>Alle</b><small>${full.length}</small></button>${WK_SIG.filter((g) => cnt[g.id]).map((g, i) => `<button type="button" class="wk-sfc" data-wksf="${g.id}" aria-pressed="${wkSf === g.id}" style="--c:${g.c};--c2:${g.c2};--i:${i}" aria-label="${esc(g.n)}: ${cnt[g.id]} Krieger">${wkSig(g)}<small>${cnt[g.id]}</small></button>`).join('')}</div>
      ${lead && !wkSf ? `<p class="wk-sf-l">${wkSig(lead, 'live')}<span><b>${esc(lead.n)}</b> ist das häufigste Zeichen an der Wand · ${cnt[lead.id]} Krieger</span></p>` : ''}${wkSf ? `<p class="wk-sf-l on">${wkSig(wkSigOf(wkSf), 'live')}<span><b>${esc(wkSigOf(wkSf).n)}</b> · ${rows.length} Krieger · Plätze aus der Gesamtwertung</span></p>` : ''}`;
    const pod = `<div class="kk-pod wk-pod">${[top3[1], top3[0], top3[2]].map((r, i) => r ? `<div class="kk-p p${[2, 1, 3][i]}${r.me ? ' me' : ''}"><button type="button" class="wk-rowb" data-wkw="${esc(r.id)}" aria-label="Profil: ${esc(r.n)}, Platz ${r.rank}"></button>${[2, 1, 3][i] === 1 ? `<span class="kk-crown">${ICON.crown}</span>` : ''}${wkIc(r, 'wk-ic-pod', [2, 1, 3][i] === 1)}<b>${esc(r.n)}${r.me ? ' (du)' : ''}</b>${wkEmblem(wkLi(r.lg), 'wk-pe')}<span class="kk-step"><span>${[2, 1, 3][i]}</span><small>${num(r.p)}</small></span></div>` : '').join('')}</div>`;
    const strip = tab === 'neu' && rows.length ? `<div class="wk-new" data-noswipe>${rows.map((r, i) => `<span class="wk-nw" style="--i:${Math.min(i, 9)}">${wkIc(r, 'wk-ic-md')}<b>${esc(r.n)}</b></span>`).join('')}</div>` : '';
    const top = Math.max(1, full[0] ? full[0].p : 1);
    const li = (r, i) => `<li class="${r.me ? 'me' : ''}${r.rank <= 10 ? ' t10' : ''}" style="--i:${Math.min(i, 12)};--lc:${r.lg[3]}"${r.me ? ' aria-current="true"' : ''}><span class="kk-rk">${r.rank}</span>${wkIc(r)}<span class="wk-nm"><b>${esc(r.n)}${r.me ? ' <em>du</em>' : ''}${r.me && ab && tab === 'saison' ? `<small>+${ab.p - r.p + 1} bis #${ab.rank}</small>` : ''}</b><span class="wk-bar" aria-hidden="true"><i style="--w:${clamp(r.p / top, .04, 1).toFixed(3)}"></i></span></span>${wkLgPill(r.lg)}${tab === 'saison' ? wkMv(r.mv) : '<span class="wk-mv"></span>'}<span class="kk-lp">${num(r.p)}</span><button type="button" class="wk-rowb" data-wkw="${esc(r.id)}" aria-label="Profil: ${esc(r.n)}, Platz ${r.rank}"></button></li>`;
    const rest = wkSf ? rows : rows.slice(3), z1 = rest.filter((r) => r.rank <= 10), z2 = rest.filter((r) => r.rank > 10);
    const list = `${z1.length ? `<p class="wk-zone">${wkSf ? 'Unter den Top 10' : 'Top 10'}</p><ol class="kk-list wk-list" start="4">${z1.map(li).join('')}</ol>` : ''}${z2.length ? `<p class="wk-zone z2">${wkSf ? 'Ab Platz 11' : 'Verfolger · ab Platz 11'}</p><ol class="kk-list wk-list" start="11">${z2.map((r, i) => li(r, i + z1.length)).join('')}</ol>` : ''}`;
    const out = me0 ? `<p class="kk-note wk-out">Du bist mit Spitznamen „${esc(kkMeName())}“ dabei. <button type="button" class="link" data-kkout>Austreten</button></p>` : '';
    body = `<div class="kk-top"><div class="kk-th"><b>${tab === 'woche' ? 'Diese Woche' : tab === 'neu' ? 'Neu dabei · bis 3 Einkäufe' : 'Saison ' + (sn + 1)}</b><small>Demodaten · nur Spitznamen${tab === 'saison' ? ' · ▲▼ seit gestern' : ''}</small></div>${rows.length ? sf + strip + (wkSf ? '' : pod) + list + out : '<p class="kk-note">Noch niemand in dieser Ansicht.</p>'}</div>`;
  }
  const how = `<details class="wk-more"><summary>${ICON.help}<span>So kommst du an die Wand</span>${ICON.chevD}</summary><div class="kk-how wk-how"><div><span>${ICON.store}<b>Einkaufen</b><small>+${WK_RUHM.buy} Ruhm pro Tag mit Einkauf · volle Karte +${WK_RUHM.card}</small></span><span>${ICON.flame}<b>Challenges</b><small>Antreten +${WK_RUHM.try} · Sieg +100 bis +400 · Rekord +${WK_RUHM.rec}</small></span><span>${ICON.users}<b>Crew</b><small>Verifizierte Einladung +${WK_RUHM.inv}</small></span></div>
      <div class="wk-how-b"><button type="button" class="btn btn-sm btn-k" data-go="so-gehts">${ICON.help}Alles erklärt</button><button type="button" class="btn btn-sm btn-g" data-onb-open>${ICON.play}Einführung ansehen</button><button type="button" class="btn btn-sm btn-g" data-wkscene>${ICON.play}Saisonende ansehen (Demo)</button></div><p class="kk-note">Vapes und Pfand zählen nie. Fair-Play: Niemand muss etwas essen – Antreten zählt schon.</p></div></details>`;
  const T = wkTurnier();
  const tour = `<section class="wk-tour"><h3>${ICON.sword}Turnierweg</h3><ol>${T.map((x, i) => `<li class="${x.ok ? 'ok' : i && !T[i - 1].ok ? 'lock' : 'cur'}"><span class="wk-tn">${x.ok ? ICON.check : i + 1}</span><span><b>${x.n}</b><small>${esc(x.s)}</small>${x.secret ? '' : `<span class="kk-mb"><i style="width:${(x.h / x.z * 100).toFixed(0)}%"></i></span>`}</span><em>${x.secret ? '?' : x.h + '/' + x.z}</em></li>`).join('')}</ol><button type="button" class="btn btn-sm btn-g" data-go="challenges">${ICON.flame}Zu den Challenges</button></section>`;
  B.innerHTML = head + onbCard() + seg + `<div class="kk-panel wk-panel" role="tabpanel">${body}</div>` + tour + how;
  countUp($('#wkR'), wkRuhm());
  if (up) { const h = $('.wk-arena', B); announce('Aufgestiegen auf Platz ' + me0.rank + '!'); if (!RM()) { sparks($('.wk-ar-rk', h), 10); buzz(20); } toast('Aufgestiegen: Platz ' + me0.rank + ' (+' + up + ')', 'trophy'); }
}
/* Challenges-Seite */
const wkReqHTML = (u) => `<div class="wk-un">${u.ps.map((p, i) => `${i ? '<span class="wk-or">oder</span>' : ''}<div class="wk-path${p.every((x) => x.ok) ? ' ok' : ''}">${p.map((x) => `<span class="wk-req${x.ok ? ' ok' : ''}"><i>${x.ok ? ICON.check : ICON.lock}</i><span><b>${esc(x.t[0])}</b>${x.k === 'liga' ? '' : `<span class="kk-mb"><i style="width:${(x.have / x.n * 100).toFixed(0)}%"></i></span>`}</span><em>${x.k === 'spend' ? eur(x.have) : x.k === 'liga' ? WK_LIGEN[x.have][1] : x.have}/${x.k === 'spend' ? eur(x.n) : x.k === 'liga' ? WK_LIGEN[x.n][1] : x.n}</em></span>`).join('<span class="wk-and">und</span>')}</div>`).join('')}</div>`;
function wkCard(c, st, i) {
  const s = wkState(c, st), u = wkUnlock(c, st), S6 = WK_STUFE[c.st];
  const lab = { frei: 'Frei · antreten', gesperrt: 'Gesperrt', req: 'Angefragt', won: 'Gewonnen', lost: 'Nochmal versuchen' }[s];
  return `<article class="wk-ch s-${s}" style="--c:${c.c};--i:${Math.min(i, 9)}">
    <button type="button" class="wk-chq" data-chhelp="${c.id}" aria-label="Was muss ich tun? ${esc(c.n)} erklärt">?</button>
    <div class="wk-cht"><span class="wk-e" aria-hidden="true">${c.e}</span><span><span class="wk-st">Stufe ${c.st} · ${S6[0]}${c.age ? ' · ' + c.age + '+' : ''}</span><h3>${esc(c.n)}</h3></span></div>
    <p>${esc(c.d)}</p>
    <div class="wk-prize">${ICON.gift}<b>${esc(c.prize)}</b><small>+${S6[1]} Ruhm bei Sieg</small></div>
    ${s === 'gesperrt' ? wkReqHTML(u) : ''}
    <button type="button" class="btn btn-sm ${s === 'frei' || s === 'lost' ? 'btn-y' : s === 'req' ? 'btn-g' : s === 'won' ? 'btn-k' : 'btn-g'}" data-chopen="${c.id}">${s === 'gesperrt' ? ICON.lock : s === 'won' ? ICON.trophy : ICON.flame}${lab}</button></article>`;
}
function renderChallenges() {
  const B = $('#chBody'); if (!B || !S.wk) return;
  const st = wkStats(), seen = st.stamps >= 1, live = WK_CH.map((c, i) => wkCard(c, st, i)).join('');
  const soon = seen
    ? WK_SOON.map(([n, e], i) => `<div class="wk-soon" style="--i:${i % 10}"><span class="wk-e" aria-hidden="true">${e}</span><b>${esc(n)}</b><span class="wk-dm">Demnächst</span><button type="button" class="wk-bell" data-chbell="${i}" aria-pressed="${!!S.wk.bell[i]}" aria-label="${esc(n)}: Benachrichtige mich">${ICON.bell}</button></div>`).join('')
    : Array.from({ length: WK_SOON.length }, (_, i) => `<div class="wk-soon q" style="--i:${i % 10}" aria-hidden="true"><span class="wk-e">?</span></div>`).join('');
  B.innerHTML = `<section class="wk-chhead"><p>${ICON.shield}<span><b>Fair-Play-Versprechen:</b> Alles freiwillig, Abbruch jederzeit, kein Extrem-Chili, kein Wetttrinken. Vor jeder Ess-Challenge gibt’s einen Allergie-Check.</span></p><button type="button" class="btn btn-sm btn-k" data-go="so-gehts">${ICON.help}So funktioniert’s</button></section>`
    + `<div class="wk-chs">${live}</div>
    <section class="wk-soonbox"><h3>20 geheime Challenges <small>${seen ? 'Demnächst · tipp die Glocke, wenn du dabei sein willst' : 'Sammle deinen ersten Stempel, um sie zu sehen'}</small></h3>${seen ? '' : `<p class="kk-note">${ICON.lock} Erst ab 1 Stempel sichtbar. Stempel gibt’s beim Einkauf im Laden – zeig dazu deine Club-Karte unter „Ich“.</p>`}<div class="wk-soons">${soon}</div></section>
    <p class="demo-tag">${ICON.info}Demo · auf diesem Gerät: Termine, Preise und Ablauf legt der Laden fest. Gutscheine sind Demo-Werte.</p>`;
}
/* Challenge-Sheet (Details, „?“-Erklärung, Allergie-Check, Anfrage) – nutzt den Bestätigungsdialog */
async function wkOpen(id, help) {
  const c = WK_CH.find((x) => x.id === id); if (!c) return;
  const st = wkStats(), s = wkState(c, st), u = wkUnlock(c, st), rec = c.rec ? wkRecord(c) : null;
  const html = `<div class="wk-sheet" style="--c:${c.c}"><div class="wk-cht"><span class="wk-e" aria-hidden="true">${c.e}</span><span><span class="wk-st">Stufe ${c.st} · ${WK_STUFE[c.st][0]}${c.age ? ' · ab ' + c.age : ''}</span><b>${esc(c.prize)}</b></span></div>
    <p>${esc(c.d)}</p><h3 class="wk-h">Regeln</h3><ul>${c.r.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3 class="wk-h">So schaltest du sie frei</h3>${wkReqHTML(u)}<p class="kk-note">Ein Weg reicht („oder“). Innerhalb eines Weges brauchst du alles („und“).</p>
    ${Object.keys(WK_REQ).filter((k) => c.un.some((p) => p.some((x) => x[0] === k))).map((k) => `<p class="wk-exp"><b>${esc(WK_REQ[k](1)[0].replace(/^\d+ /, ''))}:</b> ${esc(WK_REQ[k](1)[1])}</p>`).join('')}
    ${c.food ? `<h3 class="wk-h">Allergie-Hinweis</h3><p class="wk-allerg">${ICON.alert}${esc(c.food)}</p>` : ''}
    ${rec ? `<p class="wk-exp"><b>Rekord:</b> ${rec.v} ${esc(c.rec)} · ${esc(rec.who)}</p>` : ''}
    <p class="kk-note">Gewinn: ${esc(c.prize)} · +${WK_STUFE[c.st][1]} Ruhm · fürs Antreten +${WK_RUHM.try} Ruhm. Demo · auf diesem Gerät.</p></div>`;
  const acts = help || s === 'gesperrt' || s === 'won' ? [{ k: 'n', label: 'Verstanden', cls: 'btn-k' }] : s === 'req' ? [{ k: 'x', label: 'Anfrage zurückziehen', cls: 'btn-g' }, { k: 'n', label: 'Schließen', cls: 'btn-k' }] : [{ k: 'y', label: 'Antreten anfragen', cls: 'btn-p' }, { k: 'n', label: 'Später', cls: 'btn-g' }];
  const k = await confirmDlg({ title: c.n, html, actions: acts });
  if (k === 'x') { wkCancel(id); toast('Anfrage zurückgezogen.', 'info'); return; }
  if (k !== 'y') return;
  if (!user()) { toast('Melde dich kurz an – die Anfrage hängt an deiner Club-Karte.', 'info'); openAuth('login', () => wkOpen(id)); return; }
  if (c.food || c.age) {
    const ok = await confirmDlg({ title: 'Kurzer Sicherheits-Check', html: `<div class="wk-sheet"><p>Bitte bestätige ehrlich:</p><ul>${c.age ? `<li>Ich bin mindestens <b>${c.age} Jahre</b> alt (Ausweis wird im Laden geprüft).</li>` : ''}${c.food ? `<li>Ich habe <b>keine Allergie oder Unverträglichkeit</b> gegen: ${esc(c.food)}.</li>` : ''}<li>Ich weiß: Ich darf jederzeit abbrechen. Antreten zählt trotzdem.</li></ul></div>`, actions: [{ k: 'y', label: 'Bestätigt – anfragen', cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] });
    if (ok !== 'y') return;
  }
  if (wkRequest(id)) { toast('Angefragt! Der Laden meldet sich mit einem Termin. Demo · auf diesem Gerät.', 'trophy'); }
}
/* Startseite: Karte „Wand der Krieger“ */
function wandHomeCard() {
  const L = wkLiga(), st = wkStats(), next = WK_CH.find((c) => wkState(c, st) === 'frei') || WK_CH.find((c) => wkState(c, st) === 'gesperrt');
  return `<button type="button" class="hm-card hm-wand" data-go="wand"><span class="eb">${ICON.sword}Wand der Sömmerdaer Krieger</span><b>${wkLiga().r} Ruhm · ${L.l[1]}</b><small>${next ? (wkState(next, st) === 'frei' ? 'Bereit für: ' : 'Als Nächstes: ') + esc(next.n) + ' ' + next.e : 'Alle Challenges gemeistert!'}</small><span class="hm-go">Zur Wand ${ICON.arrow}</span></button>`;
}
/* Interaktion */
function wkClick(e) {
  const c = (s) => e.target.closest(s); let b;
  if ((b = c('[data-avfr]'))) { const f = avFrames().find((x) => x.id === b.dataset.avfr); if (b.dataset.avfr && !(f && f.ok)) { toast('Noch gesperrt: ' + (f ? f.how : ''), 'lock'); return true; } S.ui.avfr = b.dataset.avfr; commit('user'); renderHdrAv(); renderAvSheet(); return true; }
  if (c('[data-wkscene]')) { wkSeasonScene(wkSeason(), true); return true; }
  if (c('[data-me-set]')) { const d = $('#meSet'); if (d) { d.open = true; d.scrollIntoView({ block: 'start', behavior: RM() ? 'auto' : 'smooth' }); $('summary', d).focus({ preventScroll: true }); } return true; }
  if ((b = c('[data-me-to]'))) { const t = $('#' + b.dataset.meTo); if (t) { t.scrollIntoView({ block: 'start', behavior: RM() ? 'auto' : 'smooth' }); t.classList.remove('me-hl'); void t.offsetWidth; t.classList.add('me-hl'); } return true; }
  if ((b = c('[data-wksig-open]'))) { wkPickOpen(b); return true; }
  if ((b = c('[data-wkw]'))) { wkWarrior(b.dataset.wkw); return true; }
  if (c('[data-onb-open]')) { Onb.open(); return true; }
  if (c('[data-onb-x]')) { S.ui.onbX = true; save(); renderWand(); toast('Ausgeblendet. Die Einführung findest du unten unter „So kommst du an die Wand“.', 'info'); return true; }
  if (c('[data-onb-join]')) { const n = $('#kkNick'); if (n) { n.scrollIntoView({ block: 'center', behavior: RM() ? 'auto' : 'smooth' }); n.focus({ preventScroll: true }); } return true; }
  if ((b = c('[data-wksf]'))) { wkSf = b.dataset.wksf; renderWand(); const l = $('.wk-sf'); if (l) { const x = $(`[data-wksf="${wkSf}"]`, l); if (x) x.focus({ preventScroll: true }); } return true; }
  if ((b = c('[data-wksig]'))) { wkSigSet(b.dataset.wksig, b); return true; }
  if ((b = c('[data-wktab]'))) { S.wk.tab = b.dataset.wktab; save(); renderWand(); return true; }
  if ((b = c('[data-chhelp]'))) { wkOpen(b.dataset.chhelp, true); return true; }
  if ((b = c('[data-chopen]'))) { wkOpen(b.dataset.chopen); return true; }
  if ((b = c('[data-chbell]'))) { const i = b.dataset.chbell; S.wk.bell[i] = !S.wk.bell[i]; if (!S.wk.bell[i]) delete S.wk.bell[i]; save(); b.setAttribute('aria-pressed', String(!!S.wk.bell[i])); toast(S.wk.bell[i] ? 'Gemerkt – du siehst es hier zuerst, sobald sie startet.' : 'Glocke aus.', 'bell'); return true; }
  if (c('[data-wkinvite]')) { const t = 'Komm an die Wand der Sömmerdaer Krieger! Club-Karte holen, im Laden einkaufen und meinen Club-Code ' + me().no + ' nennen.'; (navigator.share ? navigator.share({ title: 'Sömmerda Drinks', text: t }) : navigator.clipboard.writeText(t).then(() => toast('Einladung kopiert.', 'save'))).catch(() => {}); return true; }
  return false;
}

/* ==========================================================================
   SO FUNKTIONIERT'S · eigene Seite (#so-gehts): Anmeldung, Stempel, Coins, Ruhm, Ligen, Challenges, Fair Play
   Zahlen kommen aus den echten Einstellungen und Konstanten, nichts ist doppelt gepflegt.
   ========================================================================== */
function renderHow() {
  const B = $('#howBody'); if (!B) return;
  const st = S.settings, u = user(), ch1 = WK_CH.filter((c) => c.st <= 2).length;
  const step = (n, ic, h, p) => `<li class="how-s"><span class="how-n" aria-hidden="true">${n}</span><span class="how-ic" aria-hidden="true">${ICON[ic] || ''}</span><b>${h}</b><p>${p}</p></li>`;
  const row = (l, v) => `<tr><th scope="row">${l}</th><td>${v}</td></tr>`;
  B.innerHTML = `<section class="how-hero"><span class="eb">Club · Wand · Challenges</span><h3>In drei Schritten zum Krieger.</h3>
      <ol class="how-steps">
        ${step(1, 'user', 'Club-Karte holen', 'Kostenlos registrieren: Name, E-Mail, Passwort. In dieser Demo bleibt alles nur in diesem Browser.')}
        ${step(2, 'qr', 'Im Laden einkaufen', 'An der Theke unter „Ich“ auf „QR-Code jetzt scannen“ tippen oder deine Club-Karte zeigen. Das Personal bucht deinen Einkauf.')}
        ${step(3, 'trophy', 'Sammeln und antreten', 'Stempel, Coins und Ruhm landen automatisch auf deiner Karte. Damit schaltest du Challenges frei und steigst auf der Wand.')}
      </ol>
      <div class="how-cta">${u ? '<button class="btn btn-p" type="button" data-go="ich">Zu meiner Club-Karte</button>' : '<button class="btn btn-p" type="button" data-me-join>Club-Karte kostenlos holen</button>'}<button class="btn btn-g" type="button" data-go="wand">Zur Wand</button></div></section>
    <section class="how-sec" id="how-konto"><h3>${ICON.user}Anmeldung, einfach erklärt</h3>
      <ul class="how-l"><li><b>Was du brauchst:</b> Vor- und Nachname, E-Mail-Adresse und ein Passwort mit mindestens 8 Zeichen. Die Handynummer ist freiwillig.</li>
        <li><b>Was gespeichert wird:</b> In dieser Demo nur lokal in deinem Browser. Es gibt keinen Server, keine E-Mail und keinen Newsletter.</li>
        <li><b>Auf der Wand:</b> Du erscheinst nur, wenn du zustimmst, und nur mit einem Spitznamen, den du selbst wählst.</li>
        <li><b>Abmelden oder löschen:</b> Unter „Ich“ → Einstellungen. „Demo zurücksetzen“ entfernt alle Daten auf diesem Gerät.</li></ul></section>
    <section class="how-sec" id="how-stempel"><h3>${ICON.star}Stempel und Gratis-Snack</h3>
      <table class="how-t"><tbody>${row('1 Stempel', 'pro Einkauf ab ' + eur(st.stampMin) + ' (ohne Pfand und 18+-Artikel), höchstens 1 pro Tag')}${row(st.stampsReq + ' Stempel', 'volle Karte = Gratis-Snack bis ' + eur(st.rewardMax) + ', einlösen an der Theke')}${row('Wunsch-Snack', 'kannst du vorher in der App am Gutschein merken')}</tbody></table></section>
    <section class="how-sec" id="how-kk"><h3>${ICON.coin || ICON.star}Coins</h3>
      <p>Coins sind dein Guthaben im Club: 10 Coins pro Euro Einkauf (ohne Pfand und Vapes), dazu Bonus-Missionen. Einlösen kannst du sie unter „Ich“ → Wallet.</p></section>
    <section class="how-sec" id="how-ruhm"><h3>${ICON.flame}Ruhm und Ligen</h3>
      <p>Ruhm ist dein Rang auf der Wand. Er wird nicht ausgegeben und startet jede Saison (${WK_WEEKS} Wochen) für die Saison-Tabelle neu. Deine Liga behältst du.</p>
      <table class="how-t"><tbody>${row('Einkauf', '+' + WK_RUHM.buy + ' Ruhm (1× pro Tag)')}${row('Volle Stempelkarte', '+' + WK_RUHM.card + ' Ruhm')}${row('Challenge angetreten', '+' + WK_RUHM.try + ' Ruhm')}${row('Challenge gewonnen', '+' + WK_STUFE[1][1] + ' bis +' + WK_STUFE[6][1] + ' Ruhm je nach Stufe')}${row('Neuer Rekord', '+' + WK_RUHM.rec + ' Ruhm')}${row('Verifizierte Einladung', '+' + WK_RUHM.inv + ' Ruhm (höchstens 5 pro Monat)')}</tbody></table>
      <div class="how-lg">${WK_LIGEN.map((l) => `<span class="wk-lg" style="--lc:${l[3]}">${ICON.shield}${l[1]}<small>ab ${num(l[2])}</small></span>`).join('')}</div></section>
    <section class="how-sec" id="how-ch"><h3>${ICON.sword}Challenges</h3>
      <ol class="how-l"><li><b>Freischalten:</b> Jede Challenge zeigt, was du brauchst: Stempel, volle Karten, verifizierte Einladungen, Einkaufswert oder eine Liga. Ein Weg reicht.</li>
        <li><b>Anfragen:</b> In der App „Antreten“ tippen. Das Personal sieht deine Anfrage an der Theke.</li>
        <li><b>Antreten:</b> Im Laden, mit Personal, nach den Regeln auf der Karte. Gewonnen oder nicht – das Ergebnis trägt das Personal ein.</li>
        <li><b>Preise:</b> von Coins bis 100-€-Gutschein. ${ch1} Challenges sind schon ab dem ersten Stempel offen, 20 weitere kommen bald.</li></ol></section>
    <section class="how-sec fair" id="how-fair"><h3>${ICON.shield}Fair Play</h3>
      <ul class="how-l"><li>Niemand muss etwas essen oder trinken. Abbrechen ist jederzeit okay und kostet nichts.</li>
        <li>Allergene und Mindestalter stehen auf jeder Challenge. Das Personal prüft vor dem Start.</li>
        <li>Vapes zählen nie: keine Stempel, keine Coins, kein Ruhm, keine Challenge, kein Preis.</li>
        <li>Mitspielende auf der Wand sind in dieser Demo Beispiel-Krieger. Echte Ergebnisse gibt es erst im echten Betrieb.</li></ul></section>
    <p class="how-f">Demo · auf diesem Gerät. Regeln und Preise sind ein Entwurf für den Laden.</p>`;
}
function openHow() {
  renderHow();
  const d = $('#dlgHow'), others = $$('dialog[open]').filter((x) => x.id !== 'dlgBiz' && x !== d), go = () => openDlg(d);
  if (others.length) { others.forEach((x) => closeDlg(x)); setTimeout(go, RM() ? 0 : 240); } else go();
}
