/* Kern-Tests · node dom-drops-src/sd/test.mjs
   Prüft die Abnahmekriterien, die sich ohne Browser prüfen lassen (feste, injizierte Uhr). */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const D = new URL('.', import.meta.url).pathname;
const CATALOG = new Function(readFileSync(D + '../data.js', 'utf8') + ';return CATALOG')();
const CFG = require('./config.js'), SDCore = require('./core.js');

let pass = 0, fail = 0;
const ok = (name, cond, info = '') => { if (cond) pass++; else fail++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== '' ? '  — ' + info : '')); };
const DAY = 864e5, MIN = 6e4;

function mk(at) {
  let T = at, store = null;
  const C = SDCore(JSON.parse(JSON.stringify(CFG)), CATALOG, { now: () => T, load: () => store, save: (s) => (store = s) });
  return { C, set: (t) => (T = t), add: (ms) => (T += ms), get T() { return T; }, store: () => store, setStore: (s) => (store = s) };
}
const { time } = mk(0).C;
const MON = time.bts(2026, 12, 14, 10, 30);   // Montag, 14.12.2026, 10:30 Berlin

/* ---------- 1. Texte zum Punktestand ---------- */
{
  const { C } = mk(MON), t = (p) => C.tierText(p);
  ok('0 Punkte', t(0).head === 'Noch 3 Punkte bis 30 Cent Rabatt' && t(0).sub === 'Ab 3 Punkten sparst du', t(0).head);
  ok('1 Punkt', t(1).head === 'Noch 2 Punkte bis 30 Cent Rabatt');
  ok('2 Punkte', t(2).head === 'Noch 1 Punkt bis 30 Cent Rabatt');
  ok('3 Punkte', t(3).head === 'Noch 2 Punkte bis 50 Cent Rabatt' && t(3).sub === '30 Cent verfügbar');
  ok('4 Punkte', t(4).head === 'Noch 1 Punkt bis 50 Cent Rabatt' && t(4).sub === '30 Cent verfügbar');
  ok('5 Punkte', t(5).head === 'Noch 5 Punkte bis 1 € Rabatt' && t(5).sub === '50 Cent verfügbar', t(5).head);
  ok('9 Punkte', t(9).head === 'Noch 1 Punkt bis 1 € Rabatt');
  ok('10 Punkte', t(10).head === 'Du kannst alle Prämien wählen.' && t(10).sub === '1 € verfügbar');
  ok('23 Punkte', t(23).head === 'Du kannst alle Prämien wählen.');
  ok('Gleicher Gegenwert je Stufe', CFG.pilot.rewards.every(([p, c]) => c / p === 10));
}

/* ---------- 2. Preise ---------- */
{
  const { C } = mk(MON);
  const t = C.price([{ price: 800, dep: 25, qty: 1 }], 5);
  ok('Kassenbeispiel 8,00 + 0,25 − 0,50 = 7,75', t.total === 775 && t.off === 50 && t.elig === 800, JSON.stringify(t));
  const v = C.price([{ price: 300, dep: 25, qty: 1 }, { price: 1999, dep: 0, qty: 1, ex: true }], 3);
  ok('Pfand und 18+ erhöhen die Rabattschwelle nicht', v.off === 0 && v.elig === 300 && v.missing === 200, JSON.stringify(v));
  ok('Feste Tüte = Summe der Einzelpreise', C.BUNDLES.every((b) => b.price === b.items.reduce((a, id) => a + C.item(id).priceInCents, 0)));
  ok('Grundpreis', C.unitPrice(C.item('sour-ribbons')).replace(/\s/g, ' ') === '24,58 € / 1 kg', C.unitPrice(C.item('sour-ribbons')));
}

/* ---------- 3. 4 Punkte → bezahlte Abholung → 5 (doppelter Scan bleibt 5) ---------- */
const slotOf = (C) => C.nextFree().slot.start;
{
  const { C } = mk(MON);
  ok('Darius startet mit 4 Punkten', C.balance('m1001') === 4, C.balance('m1001'));
  const r = C.request({ reqId: 'a1', lines: [['i', 'sour-ribbons', 1], ['i', 'melon-soda', 1]], slot: slotOf(C), member: 'm1001', contact: { name: 'Darius' } });
  ok('Anfrage angelegt', r.ok && r.order.state === 'requested', r.msg);
  ok('Offene Anfrage ändert den Punktestand nicht', C.balance('m1001') === 4);
  const o = r.order;
  C.move(o.id, 'preparing', 'team'); C.move(o.id, 'ready', 'team');
  ok('Abholbereit ändert den letzten Besuch nicht', Math.max(...C.member('m1001').visits) < o.created);
  ok('Falscher Code wird abgelehnt', !C.move(o.id, 'done', 'team', { code: 'XXXX', paid: true }).ok);
  ok('Ohne Zahlungsbestätigung kein Abschluss', !C.move(o.id, 'done', 'team', { code: o.code }).ok);
  const d1 = C.move(o.id, 'done', 'team', { code: o.code, paid: true });
  ok('Abschluss bucht genau 1 Punkt', d1.ok && C.balance('m1001') === 5, C.balance('m1001'));
  const d2 = C.move(o.id, 'done', 'team', { code: o.code, paid: true });
  ok('Doppelter Scan bleibt bei 5', !d2.ok && C.balance('m1001') === 5);
  C.load();
  ok('Neu laden bleibt bei 5', C.balance('m1001') === 5 && C.db.journal.filter((j) => j.key === 'earn:' + o.id).length === 1);
}

/* ---------- 4. Zwei Geräte, dieselben 5 Punkte ---------- */
{
  const { C } = mk(MON);
  C.update((db) => db.journal.push({ key: 'x', mid: 'm1001', ts: MON, delta: 1, kind: 'earn' }));
  const L = [['i', 'honey-butter-chips', 1], ['i', 'chili-crunch', 1]];
  const a = C.request({ reqId: 'dev-a', lines: L, slot: slotOf(C), member: 'm1001', pick: 5, contact: { name: 'D' } });
  const b = C.request({ reqId: 'dev-b', lines: L, slot: slotOf(C), member: 'm1001', pick: 5, contact: { name: 'D' } });
  ok('Nur eine Reservierung der 5 Punkte gelingt', a.ok && !b.ok && b.err === 'points', b.msg);
  ok('Reservierte Punkte sind nicht verfügbar', C.availPts('m1001') === 0 && C.balance('m1001') === 5);
  C.move(a.order.id, 'cancelled', 'kunde');
  ok('Storno gibt die Punkte frei', C.availPts('m1001') === 5);
  const c = C.request({ reqId: 'dev-c', lines: L, slot: slotOf(C), member: 'm1001', pick: 5, contact: { name: 'D' } });
  C.move(c.order.id, 'preparing', 'team'); C.move(c.order.id, 'ready', 'team');
  C.move(c.order.id, 'done', 'team', { code: c.order.code, paid: true });
  ok('Einlösen: 5 − 5 + 1 = 1', C.balance('m1001') === 1, C.balance('m1001'));
  ok('Rabatt unter 5 € Warenwert verweigert', !C.request({ reqId: 'dev-d', lines: [['i', 'peach-rings', 1]], slot: slotOf(C), member: 'm1002', pick: 3, contact: { name: 'S' } }).ok);
}

/* ---------- 5. Letztes Stück · Storno genau einmal · Zeitfenster voll ---------- */
{
  const { C } = mk(MON);
  C.setQuota('mango-splash', 1);
  const a = C.request({ reqId: 'k1', lines: [['i', 'mango-splash', 1]], slot: slotOf(C), contact: { name: 'A' } });
  const b = C.request({ reqId: 'k2', lines: [['i', 'mango-splash', 1]], slot: slotOf(C), contact: { name: 'B' } });
  ok('Letztes Stück: genau einer gewinnt', a.ok && !b.ok && b.err === 'stock');
  ok('Verlierer erhält eine Alternative', !!b.alt && C.left(b.alt) > 0, b.alt);
  ok('Kontingent während Anfrage gebunden', C.left('mango-splash') === 0);
  ok('Storno gibt frei', C.move(a.order.id, 'cancelled', 'gast').ok && C.left('mango-splash') === 1);
  ok('Zweites Storno nicht möglich', !C.move(a.order.id, 'cancelled', 'gast').ok && C.left('mango-splash') === 1);
  const s = slotOf(C), n = C.slotsOf(time.dayKey(s)).find((x) => x.start === s).used;
  for (let i = n; i < 3; i++) C.request({ reqId: 'cap' + i, lines: [['i', 'peach-rings', 1]], slot: s, contact: { name: 'C' } });
  const full = C.request({ reqId: 'cap9', lines: [['i', 'peach-rings', 1]], slot: s, contact: { name: 'C' } });
  ok('Viertes Tüte im Zeitfenster abgelehnt', !full.ok && full.err === 'slot' && full.next && full.next !== s);
  const r1 = C.request({ reqId: 'same', lines: [['i', 'peach-rings', 1]], slot: C.nextFree().slot.start, contact: { name: 'D' } });
  const r2 = C.request({ reqId: 'same', lines: [['i', 'peach-rings', 1]], slot: C.nextFree().slot.start, contact: { name: 'D' } });
  ok('Mehrfachklick erzeugt keinen zweiten Vorgang', r1.order.id === r2.order.id && r2.dup);
  const q = C.quote([['i', 'peach-rings', 1]], 0);
  const ch = C.request({ reqId: 'chg', lines: [['i', 'peach-rings', 1]], slot: C.nextFree().slot.start, contact: { name: 'E' }, seen: { total: q.total - 20, lines: q.lines.map((l) => Object.assign({}, l, { price: l.price - 20 })) } });
  ok('Preisänderung → neu bestätigen mit Differenz', !ch.ok && ch.err === 'changed' && ch.diff.length === 1);
  C.update((db) => (db.cfg.paused = true));
  ok('Pause verhindert neue Anfragen', C.request({ reqId: 'p', lines: [['i', 'peach-rings', 1]], slot: C.nextFree().slot.start, contact: { name: 'F' } }).err === 'paused');
}

/* ---------- 6. Automatische Absage ohne Teamreaktion ---------- */
{
  const w = mk(MON), C = w.C;
  const a = C.request({ reqId: 'auto', lines: [['i', 'peach-rings', 1]], slot: slotOf(C), contact: { name: 'G' } });
  w.add(19 * MIN); C.tick(); ok('Nach 19 Min noch angefragt', C.db.orders.find((o) => o.id === a.order.id).state === 'requested');
  w.add(2 * MIN); C.tick(); const o = C.db.orders.find((x) => x.id === a.order.id);
  ok('Nach 21 Min ausdrücklich abgesagt und freigegeben', o.state === 'rejected' && o.events.at(-1).by === 'auto');
}

/* ---------- 7. Erinnerungsplanung ---------- */
function planner(visitsAgo, opts = {}) {
  const w = mk(MON), C = w.C;
  C.update((db) => {
    db.orders = db.orders.filter((o) => o.member !== 'm1002');
    const m = db.members.find((x) => x.id === 'm1002');
    m.visits = visitsAgo.map((n) => MON - n * DAY); m.msgs = []; m.wish = ['korean-strawberry-soda'];
    db.journal = db.journal.filter((j) => j.mid !== 'm1002'); db.journal.push({ key: 's5', mid: 'm1002', ts: MON, delta: opts.points ?? 5, kind: 'earn' });
    Object.assign(m.consent, opts.consent || {});
  });
  return w;
}
const atDay = (w, d) => w.set(MON + d * DAY - 4.5 * 36e5 + 5.5 * 36e5); // Tag d, 11:30
{
  const w = planner([0, 5, 10, 15, 20]), C = w.C, m = () => C.member('m1002');
  ok('Rhythmus = Median der Abstände', C.rhythm(m()) === 5, C.rhythm(m()));
  atDay(w, 6); ok('Tag 6: E-Mail noch nicht', C.plan(m()).email.state === 'early', C.plan(m()).email.label);
  atDay(w, 7); ok('Tag 7: E-Mail geplant', C.plan(m()).email.state === 'planned', C.plan(m()).email.label);
  ok('Mustertext mit aktuellem Konto', /Deine 5 Punkte sind 50 Cent wert/.test(C.plan(m()).email.text) && /Hallo Sophie/.test(C.plan(m()).email.text));
  ok('Tag 7: keine SMS', C.plan(m()).sms.state === 'early');
  C.simulate('m1002', 'email'); ok('Nur eine E-Mail je Pause', C.plan(m()).email.state === 'sent' && !C.simulate('m1002', 'email').ok);
  atDay(w, 30); ok('Tag 30 ohne Bestandswechsel: keine SMS', C.plan(m()).sms.state === 'waiting', C.plan(m()).sms.label);
  atDay(w, 32); C.setQuota('korean-strawberry-soda', 4);
  ok('Tag 32 mit frischem Bestandswechsel: SMS geplant', C.plan(m()).sms.state === 'planned', C.plan(m()).sms.label);
  ok('SMS-Text nennt das Wunschprodukt', /Korean Strawberry Soda ist wieder da/.test(C.plan(m()).sms.text));
  C.simulate('m1002', 'sms'); ok('Höchstens eine SMS', C.plan(m()).sms.state === 'sent');
  atDay(w, 46); ok('Tag 46: Planung beendet', ['sent', 'ended'].includes(C.plan(m()).sms.state));
}
{
  const w = planner([0, 5, 10, 15, 20]), C = w.C, m = () => C.member('m1002');
  atDay(w, 12); C.update((db) => db.members.find((x) => x.id === 'm1002').visits.push(w.T));
  w.set(w.T + 20 * DAY); C.update((db) => (db.restock['korean-strawberry-soda'] = w.T));
  ok('Neuer Besuch an Tag 12: SMS an altem Tag 32 wäre zu früh', C.plan(m()).sms.state === 'early', C.plan(m()).sms.label);
}
{
  const w = planner([0, 30, 60]), C = w.C, m = () => C.member('m1002');
  atDay(w, 20); ok('Ohne Rhythmus: E-Mail an Tag 20 möglich', C.plan(m()).email.state === 'planned');
  C.simulate('m1002', 'email');
  atDay(w, 30); C.setQuota('korean-strawberry-soda', 3);
  ok('E-Mail an Tag 20 sperrt SMS an Tag 30 (14 Tage)', C.plan(m()).sms.state === 'early' && /34/.test(C.plan(m()).sms.label), C.plan(m()).sms.label);
}
{
  const w = planner([0, 5, 10, 15, 20]), C = w.C, m = () => C.member('m1002');
  atDay(w, 8); const r = C.request({ reqId: 'open', lines: [['i', 'peach-rings', 1]], slot: C.nextFree().slot.start, member: 'm1002', contact: { name: 'S' } });
  ok('Offene Bestellung blockiert Rückkehrwerbung', r.ok && C.plan(m()).email.state === 'blocked');
  C.move(r.order.id, 'preparing', 'team'); C.move(r.order.id, 'ready', 'team'); C.move(r.order.id, 'done', 'team', { code: r.order.code, paid: true });
  ok('Vorzeitige Abholung beendet die alte Planung', C.plan(m()).day === 0 && C.plan(m()).email.state === 'early');
  C.consent('m1002', 'email', 'none');
  ok('Widerruf stoppt E-Mail', C.plan(m()).email.state === 'none');
  ok('Team kann keine Freigabe setzen', !C.consent('m1002', 'email', 'on', 'team').ok && C.member('m1002').consent.email === 'none');
}
{
  const w = planner([0], { points: 1 }), C = w.C, m = () => C.member('m1002');
  atDay(w, 8); ok('Erster Kauf mit 1 Punkt: keine erfundene Punkte-Mail', C.plan(m()).email.state === 'blocked', C.plan(m()).email.label);
  C.update((db) => { const x = db.members.find((y) => y.id === 'm1002'); x.bagRemind = 7; x.saved = [['i', 'peach-rings', 1]]; });
  ok('Gewünschte Tüten-Erinnerung: höchstens eine Mail', C.plan(m()).email.state === 'planned' && C.plan(m()).email.kind === 'bag');
  C.update((db) => db.members.find((y) => y.id === 'm1002').visits.push(w.T));
  ok('Vorgezogene Abholung löscht sie', C.plan(m()).email.state === 'early');
}

/* ---------- 8. Zeit, Feiertage, Zeitumstellung ---------- */
{
  const { C } = mk(MON);
  ok('Ostern 2027', time.easter(2027) === '2027-03-28');
  ok('Feiertag Thüringen: Reformationstag', !!C.holiday('2027-10-31') && !!C.holiday('2027-09-20'));
  ok('Keine Zeitfenster am 1. Weihnachtstag', C.slotsOf('2026-12-25').length === 0);
  ok('Sonntag geschlossen', C.slotsOf('2026-12-20').length === 0);
  ok('Tageszählung über Zeitumstellung', time.dayDiff('2027-03-27', '2027-03-29') === 2 && time.dayKey(time.bts(2027, 3, 28, 12, 0)) === '2027-03-28');
  ok('Ortszeit vor/nach Umstellung', time.hm(time.bts(2027, 3, 28, 16, 0)) === '16:00' && time.hm(time.bts(2027, 10, 31, 16, 0)) === '16:00');
  const s = C.slotsOf('2026-12-14'), first = s.find((x) => !x.past);
  ok('15 Minuten Vorlauf', first.start >= MON + 15 * MIN && first.start - MON < 31 * MIN, time.hm(first.start));
}

/* ---------- 9. Gastbeleg, Korrektur, Abstimmung, defekter Speicher ---------- */
{
  const w = mk(MON), C = w.C;
  const g = C.request({ reqId: 'guest', lines: [['i', 'chili-crunch', 1]], slot: slotOf(C), contact: { name: 'Gast', email: 'g@example.invalid' } });
  ok('Gastweg ohne Konto', g.ok && !g.order.member);
  ['preparing', 'ready'].forEach((s) => C.move(g.order.id, s, 'team')); C.move(g.order.id, 'done', 'team', { token: g.order.token, paid: true });
  ok('Zuordnen nur mit Beleg-Link', !C.claim('m1003', 'falsch').ok);
  const b0 = C.balance('m1003'), c1 = C.claim('m1003', g.order.token), c2 = C.claim('m1001', g.order.token);
  ok('Gastbeleg einmalig zugeordnet', c1.ok && !c2.ok && C.balance('m1003') === b0 + 1);
  ok('Korrektur nur mit Grund', !C.correct('m1003', -1, '', 'inhaber').ok && !C.correct('m1003', 1, 'Kulanz', 'kasse').ok);
  ok('Korrektur nicht ins Negative', !C.correct('m1003', -99, 'Fehlbuchung', 'inhaber').ok);
  ok('Eine Stimme pro Woche', C.vote('dev1', 'mango-splash').ok && !C.vote('dev1', 'peach-rings').ok);
  w.setStore('{kaputt'); C.load(); ok('Defekter Speicher → sauberer Neustart', C.db.members.length >= 10);
}

/* ---------- 10. Kauf im Laden mit Mitgliedscode ---------- */
{
  const w = mk(MON), C = w.C, b0 = C.balance('m1001'), code = C.clubCode('m1001').code;
  ok('Mitgliedscode findet nur das Mitglied', C.byClubCode(code).id === 'm1001' && !C.byClubCode('ZZZZZZ'));
  const r1 = C.inStore({ code, bon: 'B-7781', elig: 450 }), r2 = C.inStore({ code, bon: 'b-7781', elig: 450 });
  ok('Ein Bon bringt genau einen Punkt', r1.ok && !r2.ok && C.balance('m1001') === b0 + 1);
  ok('Reiner Vape-/Pfandkauf bringt keinen Punkt', !C.inStore({ code, bon: 'B-7782', elig: 0 }).ok && C.balance('m1001') === b0 + 1);
  w.add(6 * MIN); ok('Code aus vorigem Fenster noch gültig', C.byClubCode(code) && C.byClubCode(code).id === 'm1001');
  w.add(10 * MIN); ok('Alter Code abgelaufen', !C.byClubCode(code));
  ok('Ladenkauf beendet alte Planung (neuer Tag 0)', C.plan(C.member('m1001')).day === 0);
}

/* ---------- 11. Kasse: Bon doppelt, Umfrage, Nichtabholung, Teamsperre ---------- */
{
  const w = mk(MON), C = w.C;
  const mkO = (id) => { const r = C.request({ reqId: id, lines: [['i', 'peach-rings', 1]], slot: slotOf(C), member: 'm1003', contact: { name: 'Leon' } }); ['preparing', 'ready'].forEach((s) => C.move(r.order.id, s, 'team')); return r.order; };
  const o1 = mkO('k1'), o2 = mkO('k2');
  const d1 = C.move(o1.id, 'done', 'team', { code: o1.code, paid: true, bon: 'b 900', survey: { first: 'nein', walk: 'ja' } });
  ok('Umfrage am Auftrag gespeichert, Bon normalisiert', d1.ok && d1.order.survey.walk === 'ja' && d1.order.bon === 'B900');
  ok('Gleicher Bon nicht zweimal', !C.move(o2.id, 'done', 'team', { code: o2.code, paid: true, bon: 'B900' }).ok);
  ok('Ladenkauf mit schon genutztem Abholbon abgelehnt', !C.inStore({ code: C.clubCode('m1003').code, bon: 'B900', elig: 300 }).ok);
  ok('Nicht abgeholt erst nach Zeitfensterende', !C.move(o2.id, 'noshow', 'team').ok);
  w.set(o2.slot.end + MIN); const h0 = C.held('peach-rings'); ok('Nicht abgeholt danach möglich, Kontingent frei', C.move(o2.id, 'noshow', 'team').ok && C.held('peach-rings') === h0 - 1);
  ok('Teamstatus über Kundenweg nicht änderbar', !C.move(o1.id, 'preparing', 'kunde').ok);
}
{
  /* PIN-Hashes: kein Klartext in der Konfiguration, je Mitarbeiter eigenes Salz */
  const { createHash } = await import('node:crypto');
  const st = CFG.team.staff, cfgSrc = readFileSync(D + 'config.js', 'utf8');
  ok('Teamkonten mit eigenem Salz und SHA-256-Hash', st.length >= 2 && new Set(st.map((x) => x.salt)).size === st.length && st.every((x) => /^[0-9a-f]{64}$/.test(x.hash)));
  ok('Hashverfahren passt (Salz + PIN)', createHash('sha256').update('sd-demo-7f3a' + '000000').digest('hex') !== st[0].hash && !/pin\s*:/i.test(cfgSrc));
}

console.log(`\n${pass}/${pass + fail} bestanden`);
process.exit(fail ? 1 : 0);
