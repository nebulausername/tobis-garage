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
/* --- Bestenliste: Mitspielende deterministisch je Saison/Woche; du nur mit Spitznamen und Zustimmung (S.kk.opt) --- */
function wkBoard(view = 'saison') {
  const sn = wkSeason(), wk = kkWeek(), endT = wkSeasonEnd(sn), f = clamp(1 - (endT - Date.now()) / (WK_WEEKS * 7 * 864e5), .1, 1);
  const rows = WK_WARRIORS.map((n, i) => { const h = kkH(n + ':' + sn), hw = kkH(n + ':' + wk); const tot = 120 + h % 2900, ruhm = view === 'woche' ? 10 + hw % 140 : Math.round((60 + h % 980) * f); return { n, id: n, av: i % AVP.length, p: ruhm, lg: wkLiga(tot).l, neu: h % 7 === 0, me: false }; });
  if (S.kk.opt) rows.push({ n: kkMeName(), id: 'du', av: -1, p: view === 'woche' ? wkWeekRuhm() : wkSeasonRuhm(sn), lg: wkLiga().l, neu: wkStats().buys <= 3, me: true });
  const L = view === 'neu' ? rows.filter((r) => r.neu) : rows;
  L.sort((a, b) => b.p - a.p || a.n.localeCompare(b.n, 'de')); L.forEach((r, i) => (r.rank = i + 1));
  return L;
}
/* --- Darstellung --- */
function wkAv(r, cls = 'av-sm') { if (r.me) return avHTML(cls); const a = AVP[r.av] || AVP[0]; return `<span class="av ${cls}" style="background:linear-gradient(135deg,${a[1]},${a[2]})"><span class="av-e">${a[0]}</span></span>`; }
const wkLgPill = (l) => `<span class="wk-lg" style="--lc:${l[3]}">${ICON.shield}${l[1]}</span>`;
const wkDays = (t) => Math.max(0, Math.ceil((t - Date.now()) / 864e5));
function renderWand() {
  const B = $('#wandBody'); if (!B || !S.wk) return;
  const tab = S.wk.tab || 'saison', L = wkLiga(), sn = wkSeason(), end = wkSeasonEnd(sn), st = wkStats(), C = 2 * Math.PI * 52;
  const head = `<section class="wk-hero">
      <div class="wk-me"><span class="wk-avr" style="--lc:${L.l[3]}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,248,236,.14)" stroke-width="7"/><circle cx="60" cy="60" r="52" fill="none" stroke="${L.l[3]}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(C * L.f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 60 60)"/></svg>${avHTML('av-lg')}</span>
        <span><small>Dein Ruhm</small><b class="d" id="wkR" data-v="0">0</b>${wkLgPill(L.l)}<em>${L.nx ? `Noch <b>${L.nx[2] - L.r}</b> bis ${L.nx[1]}` : 'Höchste Liga – Legende!'}</em></span></div>
      <div class="wk-season"><span class="eb">Saison ${sn + 1} · endet in ${wkDays(end)} Tagen</span><div class="wk-stats"><div><b>${wkSeasonRuhm(sn)}</b><small>Ruhm diese Saison</small></div><div><b>${wkWeekRuhm()}</b><small>diese Woche</small></div><div><b>${WK_CH.filter((c) => (S.wk.ch[c.id] || {}).st === 'won').length}</b><small>Siege</small></div></div></div>
    </section>`;
  const tabs = [['saison', 'Saison'], ['woche', 'Woche'], ['rekorde', 'Rekorde'], ['neu', 'Neu dabei'], ['crew', 'Meine Crew']];
  const seg = `<div class="kk-seg wk-seg" role="tablist" aria-label="Bestenliste">${tabs.map(([k, l]) => `<button type="button" role="tab" aria-selected="${tab === k}" data-wktab="${k}"><span>${l}</span></button>`).join('')}</div>`;
  let body = '';
  if (tab === 'rekorde') {
    body = `<div class="wk-recs">${WK_CH.filter((c) => c.rec).map((c, i) => { const r = wkRecord(c); return `<button type="button" class="wk-rec${r.me ? ' me' : ''}" data-chopen="${c.id}" style="--i:${i};--c:${c.c}"><span class="wk-e" aria-hidden="true">${c.e}</span><span><b>${esc(c.n)}</b><small>${esc(r.who)}${r.me ? ' (du)' : ''}</small></span><em>${r.v}<small>${esc(c.rec)}</small></em></button>`; }).join('')}</div><p class="kk-note">Rekord gebrochen = +${WK_RUHM.rec} Ruhm. Wer den Rekord zum Saisonende hält, bekommt das Rekordhalter-Abzeichen.</p>`;
  } else if (tab === 'crew') {
    const inv = S.wk.inv;
    body = `<section class="card wk-crew"><h2>Meine Crew <small>${st.inv} verifiziert</small></h2>${inv.length ? `<ul>${inv.map((x) => `<li>${ICON.check}<b>${esc(x.n)}</b><small>${new Date(x.t).toLocaleDateString('de-DE')} · +${WK_RUHM.inv} Ruhm</small></li>`).join('')}</ul>` : '<p class="kk-note">Noch niemand. Lade Freundinnen und Freunde ein – verifiziert ist eine Einladung, sobald die Person zum ersten Mal im Laden einkauft und an der Theke deinen Club-Code nennt.</p>'}
      <button type="button" class="btn btn-sm btn-y" data-wkinvite>${ICON.share}Einladung teilen</button><p class="kk-note">Höchstens 5 Einladungen pro Monat bringen Ruhm. Demo · auf diesem Gerät: der Laden bestätigt Einladungen im Händlerbereich.</p></section>`;
  } else {
    const rows = wkBoard(tab), me0 = rows.find((r) => r.me), top3 = rows.slice(0, 3);
    const pod = `<div class="kk-pod wk-pod">${[top3[1], top3[0], top3[2]].map((r, i) => r ? `<div class="kk-p p${[2, 1, 3][i]}${r.me ? ' me' : ''}">${[2, 1, 3][i] === 1 ? `<span class="kk-crown">${ICON.crown}</span>` : ''}${wkAv(r)}<b>${esc(r.n)}</b><small>${r.p} Ruhm</small><span class="kk-step">${[2, 1, 3][i]}</span></div>` : '').join('')}</div>`;
    const list = `<ol class="kk-list wk-list" start="4">${rows.slice(3, 20).map((r) => `<li class="${r.me ? 'me' : ''}"><span class="kk-rk">${r.rank}</span>${wkAv(r)}<b>${esc(r.n)}${r.me ? ' <em>du</em>' : ''}</b>${wkLgPill(r.lg)}<span class="kk-lp">${r.p}</span></li>`).join('')}</ol>`;
    const mine = me0 ? (() => { const ab = rows[me0.rank - 2]; return `<div class="kk-mine">${avHTML('av-sm')}<span><b>Du: Platz ${me0.rank}</b><small>${ab ? (ab.p - me0.p + 1) + ' Ruhm bis Platz ' + ab.rank : 'Du führst die Wand an!'}</small></span><button type="button" class="btn btn-sm btn-g" data-kkout>Austreten</button></div>`; })()
      : `<form class="kk-join" id="kkJoin"><b>An die Wand kommen</b><small>Nur mit Spitznamen – dein echter Name wird nie gezeigt. Austreten jederzeit.</small><div><label class="sr" for="kkNick">Spitzname</label><input class="inp" id="kkNick" maxlength="16" autocomplete="nickname" placeholder="Dein Krieger-Name" value="${esc(S.kk.nick || '')}"><button class="btn btn-p btn-sm" type="submit">Mitmachen</button></div></form>`;
    body = `<div class="kk-top"><div class="kk-th"><b>${tab === 'woche' ? 'Diese Woche' : tab === 'neu' ? 'Neu dabei · bis 3 Einkäufe' : 'Saison ' + (sn + 1)}</b><small>Demodaten · nur Spitznamen</small></div>${rows.length ? pod + mine + list : '<p class="kk-note">Noch niemand in dieser Ansicht.</p>'}</div>`;
  }
  const T = wkTurnier();
  const tour = `<section class="wk-tour"><h3>${ICON.sword}Turnierweg</h3><ol>${T.map((x, i) => `<li class="${x.ok ? 'ok' : i && !T[i - 1].ok ? 'lock' : 'cur'}"><span class="wk-tn">${x.ok ? ICON.check : i + 1}</span><span><b>${x.n}</b><small>${esc(x.s)}</small>${x.secret ? '' : `<span class="kk-mb"><i style="width:${(x.h / x.z * 100).toFixed(0)}%"></i></span>`}</span><em>${x.secret ? '?' : x.h + '/' + x.z}</em></li>`).join('')}</ol></section>`;
  const how = `<section class="kk-how wk-how"><h3>Wie komme ich an die Wand?</h3><div><span>${ICON.store}<b>Einkaufen</b><small>+${WK_RUHM.buy} Ruhm pro Tag mit Einkauf · volle Karte +${WK_RUHM.card}</small></span><span>${ICON.flame}<b>Challenges</b><small>Antreten +${WK_RUHM.try} · Sieg +100 bis +400 · Rekord +${WK_RUHM.rec}</small></span><span>${ICON.users}<b>Crew</b><small>Verifizierte Einladung +${WK_RUHM.inv}</small></span></div><button type="button" class="btn btn-sm btn-k" data-go="so-gehts">${ICON.help}So funktioniert’s – alles erklärt</button><p class="kk-note">Vapes und Pfand zählen nie. Fair-Play: Niemand muss etwas essen – Antreten zählt schon.</p></section>`;
  B.innerHTML = head + seg + `<div class="kk-panel wk-panel" role="tabpanel">${body}</div>` + tour + how;
  countUp($('#wkR'), wkRuhm());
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
  B.innerHTML = `<section class="wk-chhead"><p>${ICON.shield}<span><b>Fair-Play-Versprechen:</b> Alles freiwillig, Abbruch jederzeit, kein Extrem-Chili, kein Wetttrinken. Vor jeder Ess-Challenge gibt’s einen Allergie-Check.</span></p><button type="button" class="btn btn-sm btn-k" data-go="so-gehts">${ICON.help}So funktioniert’s</button></section>
    <div class="wk-chs">${live}</div>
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
  if ((b = c('[data-wktab]'))) { S.wk.tab = b.dataset.wktab; save(); renderWand(); return true; }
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
      <p>Kronkorken sind dein Guthaben im Club: 10 Kronkorken pro Euro Einkauf (ohne Pfand und Vapes), dazu Bonus-Missionen. Einlösen kannst du sie unter „Wand“ → Kronkorken.</p></section>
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
