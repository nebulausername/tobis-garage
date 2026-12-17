/* ==========================================================================
   WAND DER SÖMMERDAER KRIEGER · Ruhm, Ligen, Bestenliste, Challenges, Turnier
   Ruhm = Rang (Saison 8 Wochen) · Kronkorken = Guthaben. Vapes und Pfand zählen nie.
   Demo · auf diesem Gerät: Mitspielende sind Beispieldaten, nichts verlässt den Browser.
   ========================================================================== */
const WK_LIGEN = [['rookie', 'Rookie', 0, '#9AA4B2'], ['kaempfer', 'Kämpfer', 300, '#2E9E6A'], ['krieger', 'Krieger', 800, '#D91E3A'], ['held', 'Held', 1500, '#6236E8'], ['legende', 'Legende', 3000, '#F2B500']];
const WK_STUFE = [null, ['Kleinigkeit', 100], ['Tüte', 100], ['Zehner', 200], ['Zwanziger', 200], ['Fuffi', 400], ['Jackpot', 400]];
const WK_RUHM = { buy: 10, card: 50, try: 20, rec: 150, inv: 60 };
const WK_SEASON0 = Date.UTC(2026, 10, 2); /* Montag, 2. November 2026 · Saisons à 8 Wochen */
const WK_WEEKS = 8;
/* 10 Live-Challenges · ODER zwischen den Wegen, UND innerhalb eines Weges */
const WK_CH = [
  { id: 'sniper', n: 'Kronkorken-Sniper', e: '🎯', c: '#FFDC45', st: 1, prize: '30 Kronkorken', kk: 30, age: 0, food: '', rec: 'Treffer', un: [[['stamps', 1]]],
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
  return `<svg class="wk-emb ${cls}" viewBox="0 0 32 32" aria-hidden="true">${i === 4 ? '<path d="M5.5 15c.8 5.6 3.8 10 8.5 12.6M26.5 15c-.8 5.6-3.8 10-8.5 12.6" fill="none" stroke="#F2B500" stroke-width="2" stroke-linecap="round" stroke-dasharray="2.4 2"/>' : ''}<path d="M16 2.5 27 6.6v8.1c0 7-4.6 12.2-11 14.8C9.6 26.9 5 21.7 5 14.7V6.6z" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width="1.2" stroke-linejoin="round"/><path d="M16 4.6 25 8v6.7c0 2.1-.4 3.9-1.2 5.5z" fill="rgba(255,255,255,.22)"/>${WK_EMB[i]}</svg>`;
}
const wkLi = (l) => Math.max(0, WK_LIGEN.indexOf(l));
const wkLgPill = (l) => `<span class="wk-lg" style="--lc:${l[3]}">${wkEmblem(wkLi(l))}${l[1]}</span>`;
/* Währungs-Zeichen: Stempel = Stern im Kreis, Ruhm = Flamme (Kronkorken = capSVG) */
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
  const gap = me0 ? (ab ? `<p class="wk-ar-gap">${wkAv(ab, 'av-xs')}<span>Noch <b>${ab.p - me0.p + 1} Ruhm</b> bis <b>#${ab.rank} ${esc(ab.n)}</b><span class="wk-duel" aria-hidden="true"><i style="width:${clamp(me0.p / Math.max(1, ab.p) * 100, 4, 100).toFixed(0)}%"></i></span></span></p>` : `<p class="wk-ar-gap lead">${ICON.crown}<span><b>Du führst die Wand an!</b> Halte Platz 1 bis zum Saisonende.</span></p>`)
    : `<form class="kk-join wk-join" id="kkJoin"><b>Noch nicht an der Wand</b><small>Nur mit Spitznamen – dein echter Name wird nie gezeigt. Austreten jederzeit.</small><div><label class="sr" for="kkNick">Spitzname</label><input class="inp" id="kkNick" maxlength="16" autocomplete="nickname" placeholder="Dein Krieger-Name" value="${esc(S.kk.nick || '')}"><button class="btn btn-y btn-sm" type="submit">Mitmachen</button></div></form>`;
  const head = `<section class="wk-arena${up ? ' up' : ''}" style="--lc:${L.l[3]}" aria-label="Dein Platz an der Wand">
      <div class="wk-ar-me"><span class="wk-avr"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,248,236,.14)" stroke-width="7"/><circle class="wk-ring" cx="60" cy="60" r="52" fill="none" stroke="${L.l[3]}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(C * L.f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 60 60)"/></svg>${avHTML('av-lg')}${wkEmblem(L.i, 'wk-ar-emb')}</span>
        <span class="wk-ar-rk"><small>${me0 ? 'Dein Platz · Saison ' + (sn + 1) : 'Saison ' + (sn + 1)}</small><b class="d">#${me0 ? me0.rank : '?'}</b>${wkLgPill(L.l)}${me0 && me0.mv ? wkMv(me0.mv) : ''}</span></div>
      ${gap}
      <div class="wk-stats"><div>${IC_RUHM}<b id="wkR" data-v="0">0</b><small>Ruhm gesamt</small></div><div><b>${wkWeekRuhm()}</b><small>diese Woche</small></div><div><b>${WK_CH.filter((c) => (S.wk.ch[c.id] || {}).st === 'won').length}</b><small>Siege</small></div></div>
      <ol class="wk-lp" aria-label="Liga-Pfad">${WK_LIGEN.map((l, i) => `<li class="${i < L.i ? 'ok' : i === L.i ? 'cur' : ''}"${i === L.i ? ' aria-current="step"' : ''}>${wkEmblem(i)}<small>${l[1]}</small></li>`).join('')}</ol>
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
    const rows = tab === 'saison' ? all : wkBoard(tab), top3 = rows.slice(0, 3);
    const pod = `<div class="kk-pod wk-pod">${[top3[1], top3[0], top3[2]].map((r, i) => r ? `<div class="kk-p p${[2, 1, 3][i]}${r.me ? ' me' : ''}">${[2, 1, 3][i] === 1 ? `<span class="kk-crown">${ICON.crown}</span>` : ''}${wkAv(r, 'av-md')}<b>${esc(r.n)}${r.me ? ' (du)' : ''}</b>${wkEmblem(wkLi(r.lg), 'wk-pe')}<span class="kk-step"><span>${[2, 1, 3][i]}</span><small>${num(r.p)}</small></span></div>` : '').join('')}</div>`;
    const strip = tab === 'neu' && rows.length ? `<div class="wk-new" data-noswipe>${rows.map((r, i) => `<span class="wk-nw" style="--i:${Math.min(i, 9)}">${wkAv(r, 'av-md')}<b>${esc(r.n)}</b></span>`).join('')}</div>` : '';
    const li = (r, i) => `<li class="${r.me ? 'me' : ''}" style="--i:${Math.min(i, 12)}"${r.me ? ' aria-current="true"' : ''}><span class="kk-rk">${r.rank}</span>${wkAv(r)}<b>${esc(r.n)}${r.me ? ' <em>du</em>' : ''}${r.me && ab && tab === 'saison' ? `<small>+${ab.p - r.p + 1} bis #${ab.rank}</small>` : ''}</b>${wkLgPill(r.lg)}${tab === 'saison' ? wkMv(r.mv) : '<span class="wk-mv"></span>'}<span class="kk-lp">${num(r.p)}</span></li>`;
    const rest = rows.slice(3), z1 = rest.filter((r) => r.rank <= 10), z2 = rest.filter((r) => r.rank > 10);
    const list = `${z1.length ? `<p class="wk-zone">Top 10</p><ol class="kk-list wk-list" start="4">${z1.map(li).join('')}</ol>` : ''}${z2.length ? `<p class="wk-zone z2">Verfolger · ab Platz 11</p><ol class="kk-list wk-list" start="11">${z2.map((r, i) => li(r, i + z1.length)).join('')}</ol>` : ''}`;
    const out = me0 ? `<p class="kk-note wk-out">Du bist mit Spitznamen „${esc(kkMeName())}“ dabei. <button type="button" class="link" data-kkout>Austreten</button></p>` : '';
    body = `<div class="kk-top"><div class="kk-th"><b>${tab === 'woche' ? 'Diese Woche' : tab === 'neu' ? 'Neu dabei · bis 3 Einkäufe' : 'Saison ' + (sn + 1)}</b><small>Demodaten · nur Spitznamen${tab === 'saison' ? ' · ▲▼ seit gestern' : ''}</small></div>${rows.length ? strip + pod + list + out : '<p class="kk-note">Noch niemand in dieser Ansicht.</p>'}</div>`;
  }
  const how = `<details class="wk-more"><summary>${ICON.help}<span>So kommst du an die Wand</span>${ICON.chevD}</summary><div class="kk-how wk-how"><div><span>${ICON.store}<b>Einkaufen</b><small>+${WK_RUHM.buy} Ruhm pro Tag mit Einkauf · volle Karte +${WK_RUHM.card}</small></span><span>${ICON.flame}<b>Challenges</b><small>Antreten +${WK_RUHM.try} · Sieg +100 bis +400 · Rekord +${WK_RUHM.rec}</small></span><span>${ICON.users}<b>Crew</b><small>Verifizierte Einladung +${WK_RUHM.inv}</small></span></div>
      <div class="wk-how-b"><button type="button" class="btn btn-sm btn-k" data-go="so-gehts">${ICON.help}Alles erklärt</button><button type="button" class="btn btn-sm btn-g" data-wkscene>${ICON.play}Saisonende ansehen (Demo)</button></div><p class="kk-note">Vapes und Pfand zählen nie. Fair-Play: Niemand muss etwas essen – Antreten zählt schon.</p></div></details>`;
  const T = wkTurnier();
  const tc = T.findIndex((x) => !x.ok), cur = T[tc < 0 ? T.length - 1 : tc];
  const tour = `<button type="button" class="me-tour1 wk-tour1" data-go="challenges"><span class="me-td" aria-hidden="true">${T.map((x, i) => `<i class="${x.ok ? 'ok' : i === tc ? 'cur' : ''}"></i>`).join('')}</span><span><b>${ICON.sword}Turnierweg · ${esc(cur.n)}</b><small>${cur.secret ? 'Die Krieger-Kiste · Inhalt geheim' : cur.h + ' von ' + cur.z + ' · ' + esc(cur.s)}</small></span>${ICON.chevR}</button>`;
  B.innerHTML = head + seg + `<div class="kk-panel wk-panel" role="tabpanel">${body}</div>` + tour + how;
  countUp($('#wkR'), wkRuhm());
  if (up) { const h = $('.wk-arena', B); announce('Aufgestiegen auf Platz ' + me0.rank + '!'); if (!RM()) { sparks($('.wk-ar-rk', h), 10); buzz(20); } toast('Aufgestiegen: Platz ' + me0.rank + ' (+' + up + ')', 'trophy'); }
}
/* Challenges-Seite */
const wkReqHTML = (u) => `<div class="wk-un">${u.ps.map((p, i) => `${i ? '<span class="wk-or">oder</span>' : ''}<div class="wk-path${p.every((x) => x.ok) ? ' ok' : ''}">${p.map((x) => `<span class="wk-req${x.ok ? ' ok' : ''}"><i>${x.ok ? ICON.check : ICON.lock}</i><span><b>${esc(x.t[0])}</b>${x.k === 'liga' ? '' : `<span class="kk-mb"><i style="width:${(x.have / x.n * 100).toFixed(0)}%"></i></span>`}</span><em>${x.k === 'spend' ? eur(x.have) : x.k === 'liga' ? WK_LIGEN[x.have][1] : x.have}/${x.k === 'spend' ? eur(x.n) : x.k === 'liga' ? WK_LIGEN[x.n][1] : x.n}</em></span>`).join('<span class="wk-and">und</span>')}</div>`).join('')}</div>`;
/* CH · kompakte Freischalt-Zeile: Fortschritt des besten Weges + was fehlt; alle Wege einklappbar */
const wkPct = (u) => { const p = u.ps[u.best]; return Math.round(p.reduce((a, x) => a + x.have / x.n, 0) / p.length * 100); };
const wkMiss = (x) => x.k === 'liga' ? WK_REQ.liga(x.n)[0] : WK_REQ[x.k](x.n - x.have)[0];
const wkPips = (n) => `<span class="wk-pips" role="img" aria-label="Mut-Stufe ${n} von 6">${[1, 2, 3, 4, 5, 6].map((k) => `<i${k <= n ? ' class="on"' : ''}></i>`).join('')}</span>`;
const WK_CHF = [['alle', 'Alle'], ['frei', 'Bereit'], ['gesperrt', 'Gesperrt'], ['won', 'Besiegt']];
const wkGrp = (s) => (s === 'frei' || s === 'lost' || s === 'req' ? 'frei' : s);
function wkCard(c, st, i) {
  const s = wkState(c, st), u = wkUnlock(c, st), S6 = WK_STUFE[c.st], rec = c.rec ? wkRecord(c) : null;
  const lab = { frei: 'Frei · antreten', gesperrt: 'Was fehlt?', req: 'Angefragt', won: 'Gewonnen', lost: 'Revanche anfragen' }[s];
  let lock = '';
  if (s === 'gesperrt') {
    const p = u.ps[u.best], pc = wkPct(u);
    lock = `<div class="wk-lk"><span class="wk-lkb" aria-hidden="true"><i style="width:${Math.max(4, pc)}%"></i></span><p>${ICON.lock}<span><b>${pc} % freigeschaltet</b> · noch ${p.filter((x) => !x.ok).map((x) => esc(wkMiss(x))).join(' + ')}${u.ps.length > 1 ? ` <em>· oder ${u.ps.length - 1} ${u.ps.length > 2 ? 'andere Wege' : 'anderer Weg'}</em>` : ''}</span></p></div>`;
  }
  return `<article class="wk-ch s-${s}" style="--c:${c.c};--i:${Math.min(i, 9)}">
    <button type="button" class="wk-chq" data-chhelp="${c.id}" aria-label="Was muss ich tun? ${esc(c.n)} erklärt">?</button>${s === 'won' ? '<span class="wk-won" aria-hidden="true">Besiegt</span>' : ''}
    <div class="wk-cht"><span class="wk-e" aria-hidden="true">${c.e}</span><span><span class="wk-st">Stufe ${c.st} · ${S6[0]}${c.age ? ' · ' + c.age + '+' : ''}</span><h3>${esc(c.n)}</h3>${wkPips(c.st)}</span></div>
    <p>${esc(c.d)}</p>
    <div class="wk-prize">${ICON.gift}<b>${esc(c.prize)}</b><small>+${S6[1]} Ruhm bei Sieg</small></div>
    ${rec ? `<p class="wk-rc">${ICON.trophy}<span>Rekord <b>${rec.v} ${esc(c.rec)}</b> · ${esc(rec.who)}${rec.me ? ' (du)' : ''}</span></p>` : ''}${lock}
    <button type="button" class="btn btn-sm ${s === 'frei' || s === 'lost' ? 'btn-y' : s === 'won' ? 'btn-k' : 'btn-g'}" data-chopen="${c.id}">${s === 'gesperrt' ? ICON.lock : s === 'won' ? ICON.trophy : ICON.flame}${lab}</button></article>`;
}
/* Spotlight: die beste nächste Mutprobe (frei → Revanche → angefragt → am weitesten freigeschaltet) */
function wkSpot(L) {
  const x = L.find((y) => y.s === 'frei') || L.find((y) => y.s === 'lost') || L.find((y) => y.s === 'req') || L.filter((y) => y.s === 'gesperrt').sort((a, b) => b.pc - a.pc || a.c.st - b.c.st)[0];
  if (!x) return `<section class="wk-spot all" aria-label="Deine nächste Mutprobe"><span class="wk-spr">${ICON.crown}</span><div><small>Alle ${WK_CH.length} besiegt</small><b class="d">Du bist eine Legende.</b><span>Die 20 geheimen Challenges kommen bald.</span></div></section>`;
  const { c, s, pc } = x, R = 2 * Math.PI * 30, v = s === 'gesperrt' ? pc : 100;
  const eb = { frei: 'Bereit für dich', lost: 'Revanche wartet', req: 'Angefragt · der Laden meldet sich', gesperrt: 'Fast geschafft · ' + pc + ' % freigeschaltet' }[s];
  return `<section class="wk-spot s-${s}" style="--c:${c.c}" aria-label="Deine nächste Mutprobe"><span class="wk-spr"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="30" fill="none" stroke="rgba(255,248,236,.16)" stroke-width="6"/><circle class="wk-ring" cx="36" cy="36" r="30" fill="none" stroke="${c.c}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(R * v / 100).toFixed(1)} ${R.toFixed(1)}" transform="rotate(-90 36 36)"/></svg><span class="wk-e" aria-hidden="true">${c.e}</span></span>
    <div><small>${eb}</small><b class="d">${esc(c.n)}</b><span>${ICON.gift}${esc(c.prize)} · Stufe ${c.st}</span></div>
    <button type="button" class="btn btn-sm ${s === 'frei' || s === 'lost' ? 'btn-y' : 'btn-g'}" data-chopen="${c.id}">${s === 'gesperrt' ? ICON.lock + 'Was fehlt?' : s === 'req' ? ICON.info + 'Details' : ICON.flame + 'Antreten'}</button></section>`;
}
function renderChallenges() {
  const B = $('#chBody'); if (!B || !S.wk) return;
  const st = wkStats(), seen = st.stamps >= 1, f = S.wk.chf || 'alle', sf = S.wk.chs || 0;
  const L = WK_CH.map((c, i) => { const s = wkState(c, st), u = wkUnlock(c, st); return { c, i, s, u, g: wkGrp(s), pc: s === 'gesperrt' ? wkPct(u) : 100 }; });
  const cnt = (k) => (k === 'alle' ? L : L.filter((x) => x.g === k)).filter((x) => !sf || x.c.st === sf).length, won = L.filter((x) => x.s === 'won').length;
  const lad = `<div class="wk-lad" role="group" aria-label="Nach Stufe filtern">${[1, 2, 3, 4, 5, 6].map((n) => { const cs = L.filter((x) => x.c.st === n), w = cs.filter((x) => x.s === 'won').length, o = cs.filter((x) => x.g === 'frei').length; return `<button type="button" data-chst="${n}" aria-pressed="${sf === n}" class="${cs.length && w === cs.length ? 'done' : o ? 'open' : ''}" style="--n:${n}">${w === cs.length && cs.length ? `<span class="sr">Stufe ${n}</span><i aria-hidden="true">${ICON.check}</i>` : `<span class="sr">Stufe </span><i>${n}</i>`}<span class="sr"> ${WK_STUFE[n][0]}: </span><em>${w}/${cs.length}</em><span class="sr"> besiegt</span></button>`; }).join('')}</div>`;
  const fil = `<div class="wk-fil" role="group" aria-label="Challenges filtern">${WK_CHF.map(([k, l]) => `<button type="button" data-chf="${k}" aria-pressed="${f === k}">${l}<b>${cnt(k)}</b></button>`).join('')}</div>`;
  const vis = L.filter((x) => (f === 'alle' || x.g === f) && (!sf || x.c.st === sf));
  const live = vis.length ? vis.map((x, j) => wkCard(x.c, st, j)).join('') : `<p class="wk-empty">${ICON.search}<span>Keine Challenge in dieser Auswahl.</span><button type="button" class="btn btn-sm btn-y" data-chf="alle">Alle zeigen</button></p>`;
  const soon = seen
    ? WK_SOON.map(([n, e], i) => `<div class="wk-soon" style="--i:${i % 10}"><span class="wk-e" aria-hidden="true">${e}</span><b>${esc(n)}</b><span class="wk-dm">Demnächst</span><button type="button" class="wk-bell" data-chbell="${i}" aria-pressed="${!!S.wk.bell[i]}" aria-label="${esc(n)}: Benachrichtige mich">${ICON.bell}</button></div>`).join('')
    : Array.from({ length: WK_SOON.length }, (_, i) => `<div class="wk-soon q" style="--i:${i % 10}" aria-hidden="true"><span class="wk-e">?</span></div>`).join('');
  B.innerHTML = wkSpot(L) + `<section class="wk-chnav" aria-label="Übersicht"><div class="wk-chh"><b>Mut-Leiter</b><small>${won} von ${WK_CH.length} besiegt</small></div>${lad}${fil}</section>`
    + `<div class="wk-chs" aria-live="polite">${live}</div>
    <section class="wk-soonbox"><h3>20 geheime Challenges <small>${seen ? 'Demnächst · tipp die Glocke, wenn du dabei sein willst' : 'Sammle deinen ersten Stempel, um sie zu sehen'}</small></h3>${seen ? '' : `<p class="kk-note">${ICON.lock} Erst ab 1 Stempel sichtbar. Stempel gibt’s beim Einkauf im Laden – zeig dazu deine Club-Karte unter „Ich“.</p>`}<div class="wk-soons">${soon}</div></section>
    <section class="wk-chhead"><p>${ICON.shield}<span><b>Fair-Play-Versprechen:</b> Alles freiwillig, Abbruch jederzeit, kein Extrem-Chili, kein Wetttrinken. Vor jeder Ess-Challenge gibt’s einen Allergie-Check.</span></p><button type="button" class="btn btn-sm btn-k" data-go="so-gehts">${ICON.help}So funktioniert’s</button></section>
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
  if ((b = c('[data-wktab]'))) { S.wk.tab = b.dataset.wktab; save(); renderWand(); return true; }
  if ((b = c('[data-chf]')) || (b = c('[data-chst]'))) {
    const k = b.dataset.chf, n = +b.dataset.chst || 0;
    if (k) { S.wk.chf = k; if (k === 'alle') S.wk.chs = 0; } else S.wk.chs = S.wk.chs === n ? 0 : n;
    save(); renderChallenges(); const sel = k ? `[data-chf="${k}"]` : `[data-chst="${n}"]`, nb = $('#chBody .wk-chnav ' + sel); if (nb) nb.focus({ preventScroll: true });
    announce($$('#chBody .wk-ch').length + ' Challenges angezeigt'); return true;
  }
  if ((b = c('[data-chhelp]'))) { wkOpen(b.dataset.chhelp, true); return true; }
  if ((b = c('[data-chopen]'))) { wkOpen(b.dataset.chopen); return true; }
  if ((b = c('[data-chbell]'))) { const i = b.dataset.chbell; S.wk.bell[i] = !S.wk.bell[i]; if (!S.wk.bell[i]) delete S.wk.bell[i]; save(); b.setAttribute('aria-pressed', String(!!S.wk.bell[i])); toast(S.wk.bell[i] ? 'Gemerkt – du siehst es hier zuerst, sobald sie startet.' : 'Glocke aus.', 'bell'); return true; }
  if (c('[data-wkinvite]')) { const t = 'Komm an die Wand der Sömmerdaer Krieger! Club-Karte holen, im Laden einkaufen und meinen Club-Code ' + me().no + ' nennen.'; (navigator.share ? navigator.share({ title: 'Sömmerda Drinks', text: t }) : navigator.clipboard.writeText(t).then(() => toast('Einladung kopiert.', 'save'))).catch(() => {}); return true; }
  return false;
}

/* ==========================================================================
   SO FUNKTIONIERT'S · eigene Seite (#so-gehts): Anmeldung, Stempel, Kronkorken, Ruhm, Ligen, Challenges, Fair Play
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
        ${step(3, 'trophy', 'Sammeln und antreten', 'Stempel, Kronkorken und Ruhm landen automatisch auf deiner Karte. Damit schaltest du Challenges frei und steigst auf der Wand.')}
      </ol>
      <div class="how-cta">${u ? '<button class="btn btn-p" type="button" data-go="ich">Zu meiner Club-Karte</button>' : '<button class="btn btn-p" type="button" data-me-join>Club-Karte kostenlos holen</button>'}<button class="btn btn-g" type="button" data-go="wand">Zur Wand</button></div></section>
    <section class="how-sec" id="how-konto"><h3>${ICON.user}Anmeldung, einfach erklärt</h3>
      <ul class="how-l"><li><b>Was du brauchst:</b> Vor- und Nachname, E-Mail-Adresse und ein Passwort mit mindestens 8 Zeichen. Die Handynummer ist freiwillig.</li>
        <li><b>Was gespeichert wird:</b> In dieser Demo nur lokal in deinem Browser. Es gibt keinen Server, keine E-Mail und keinen Newsletter.</li>
        <li><b>Auf der Wand:</b> Du erscheinst nur, wenn du zustimmst, und nur mit einem Spitznamen, den du selbst wählst.</li>
        <li><b>Abmelden oder löschen:</b> Unter „Ich“ → Einstellungen. „Demo zurücksetzen“ entfernt alle Daten auf diesem Gerät.</li></ul></section>
    <section class="how-sec" id="how-stempel"><h3>${ICON.star}Stempel und Gratis-Snack</h3>
      <table class="how-t"><tbody>${row('1 Stempel', 'pro Einkauf ab ' + eur(st.stampMin) + ' (ohne Pfand und 18+-Artikel), höchstens 1 pro Tag')}${row(st.stampsReq + ' Stempel', 'volle Karte = Gratis-Snack bis ' + eur(st.rewardMax) + ', einlösen an der Theke')}${row('Wunsch-Snack', 'kannst du vorher in der App am Gutschein merken')}</tbody></table></section>
    <section class="how-sec" id="how-kk"><h3>${ICON.coin || ICON.star}Kronkorken</h3>
      <p>Kronkorken sind dein Guthaben im Club: 10 Kronkorken pro Euro Einkauf (ohne Pfand und Vapes), dazu Bonus-Missionen. Einlösen kannst du sie unter „Ich“ → Wallet.</p></section>
    <section class="how-sec" id="how-ruhm"><h3>${ICON.flame}Ruhm und Ligen</h3>
      <p>Ruhm ist dein Rang auf der Wand. Er wird nicht ausgegeben und startet jede Saison (${WK_WEEKS} Wochen) für die Saison-Tabelle neu. Deine Liga behältst du.</p>
      <table class="how-t"><tbody>${row('Einkauf', '+' + WK_RUHM.buy + ' Ruhm (1× pro Tag)')}${row('Volle Stempelkarte', '+' + WK_RUHM.card + ' Ruhm')}${row('Challenge angetreten', '+' + WK_RUHM.try + ' Ruhm')}${row('Challenge gewonnen', '+' + WK_STUFE[1][1] + ' bis +' + WK_STUFE[6][1] + ' Ruhm je nach Stufe')}${row('Neuer Rekord', '+' + WK_RUHM.rec + ' Ruhm')}${row('Verifizierte Einladung', '+' + WK_RUHM.inv + ' Ruhm (höchstens 5 pro Monat)')}</tbody></table>
      <div class="how-lg">${WK_LIGEN.map((l) => `<span class="wk-lg" style="--lc:${l[3]}">${ICON.shield}${l[1]}<small>ab ${num(l[2])}</small></span>`).join('')}</div></section>
    <section class="how-sec" id="how-ch"><h3>${ICON.sword}Challenges</h3>
      <ol class="how-l"><li><b>Freischalten:</b> Jede Challenge zeigt, was du brauchst: Stempel, volle Karten, verifizierte Einladungen, Einkaufswert oder eine Liga. Ein Weg reicht.</li>
        <li><b>Anfragen:</b> In der App „Antreten“ tippen. Das Personal sieht deine Anfrage an der Theke.</li>
        <li><b>Antreten:</b> Im Laden, mit Personal, nach den Regeln auf der Karte. Gewonnen oder nicht – das Ergebnis trägt das Personal ein.</li>
        <li><b>Preise:</b> von Kronkorken bis 100-€-Gutschein. ${ch1} Challenges sind schon ab dem ersten Stempel offen, 20 weitere kommen bald.</li></ol></section>
    <section class="how-sec fair" id="how-fair"><h3>${ICON.shield}Fair Play</h3>
      <ul class="how-l"><li>Niemand muss etwas essen oder trinken. Abbrechen ist jederzeit okay und kostet nichts.</li>
        <li>Allergene und Mindestalter stehen auf jeder Challenge. Das Personal prüft vor dem Start.</li>
        <li>Vapes zählen nie: keine Stempel, keine Kronkorken, kein Ruhm, keine Challenge, kein Preis.</li>
        <li>Mitspielende auf der Wand sind in dieser Demo Beispiel-Krieger. Echte Ergebnisse gibt es erst im echten Betrieb.</li></ul></section>
    <p class="how-f">Demo · auf diesem Gerät. Regeln und Preise sind ein Entwurf für den Laden.</p>`;
}
function openHow() {
  renderHow();
  const d = $('#dlgHow'), others = $$('dialog[open]').filter((x) => x.id !== 'dlgBiz' && x !== d), go = () => openDlg(d);
  if (others.length) { others.forEach((x) => closeDlg(x)); setTimeout(go, RM() ? 0 : 240); } else go();
}
