/* ==========================================================================
   KRONKORKEN · Punkte, Missionen, Prämien, Bestenliste, Monats-Ziehung
   Alles lokal im Browser (Demo). Vapes und Pfand bringen 0 Coins,
   Vapes sind nie Teil von Missionen, Prämien oder Gewinnspiel.
   ========================================================================== */
/* 5 Coins pro Euro: zusammen mit der Stempelkarte gehen rund 10 % des Ladenpreises zurück (vorher gut 20 %) */
const KK_PER_EURO = 5;
const KK_TIERS = [['bronze', 'Bronze', 0, '#D08A4E'], ['silber', 'Silber', 500, '#B9C2CC'], ['gold', 'Gold', 1500, '#F2B500'], ['platin', 'Platin', 4000, '#8FE3F2']];
const KK_TIER_PERK = { bronze: 'Coins auf jeden Einkauf im Laden', silber: '+10 % Missions-Bonus', gold: 'Goldener Rahmen an der Wand', platin: 'Monatlich 1 Extra-Los im Gewinnspiel' };
const KK_REW = [
  { id: 'snack', p: 250, t: 'Gratis-Snack', s: 'Ein Snack bis 3 € nach Wahl', ic: 'gift' },
  { id: 'drink', p: 400, t: 'Gratis-Drink', s: 'Ein Drink bis 4 € nach Wahl', ic: 'star' },
  { id: 'myst', p: 1000, t: 'Mystery-Tüte', s: 'Überraschungs-Mix im Wert von 10 €', ic: 'bag' },
  { id: 'mix5', p: 1200, t: '5 € auf deinen Mix', s: 'Rabatt auf einen Mix ab 15 €', ic: 'sparkle' }
];
const KK_NICKS = ['Sour Queen', 'Chip Chef', 'Mango Max', 'Fizz Fritzi', 'Gummi Gustav', 'Brause Bande', 'Ramune Rudi', 'Peach Paula', 'Cola Kalle', 'Wasabi Willi', 'Bubble Bea', 'Taki Tom'];
const KK_PRIZE = 'Mystery-Tüte im Wert von 25 €';
const KK_MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

/* --- Zeit (Europe/Berlin) --- */
const kkMonth = (t = Date.now()) => berlin(new Date(t)).date.slice(0, 7);
const kkMonthName = (mk) => KK_MON[+mk.slice(5, 7) - 1] + ' ' + mk.slice(0, 4);
const kkDayN = (t = Date.now()) => { const [y, m, d] = berlin(new Date(t)).date.split('-').map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 864e5); };
const kkWeek = (t = Date.now()) => 'W' + Math.floor((kkDayN(t) + 3) / 7);
function kkMonthLeft() {
  const [y, m] = kkMonth().split('-').map(Number), end = Date.UTC(y, m, 1) - 3600000; // ~Mitternacht Berlin (Winterzeit)
  const ms = Math.max(0, end - Date.now()), d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5);
  return d > 0 ? d + ' T ' + h + ' Std' : h + ' Std';
}

/* --- Konto --- */
const kkPts = (o) => Math.max(0, Math.floor((o && o.totals ? o.totals.eligible : 0) * KK_PER_EURO / 100));
const kkDoneT = (o) => { const h = (o.history || []).find((x) => x.s === 'done'); return h ? h.t : (o.createdAt || 0); };
const kkMine = () => S.orders.filter((o) => o.cust === S.me && o.status === 'done');
function kkAdd(p, why, k, ref) { S.kk.led.push({ id: 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: Date.now(), p, why, k, ref: ref || null }); }
const kkBal = () => S.kk.led.reduce((a, e) => a + e.p, 0);
const KK_EARN = ['order', 'mission', 'bonus'];
const kkMonthPts = (mk = kkMonth()) => S.kk.led.filter((e) => KK_EARN.includes(e.k) && kkMonth(e.t) === mk).reduce((a, e) => a + e.p, 0);
const kkYearPts = () => { const y = kkMonth().slice(0, 4); return S.kk.led.filter((e) => KK_EARN.includes(e.k) && kkMonth(e.t).slice(0, 4) === y).reduce((a, e) => a + e.p, 0); };
const kkMonthDone = (mk = kkMonth()) => kkMine().filter((o) => kkMonth(kkDoneT(o)) === mk && kkPts(o) > 0).length;
function kkTier() {
  const y = kkYearPts(); let i = 0; KK_TIERS.forEach((t, k) => { if (y >= t[2]) i = k; });
  const nx = KK_TIERS[i + 1]; return { t: KK_TIERS[i], nx, y, f: nx ? (y - KK_TIERS[i][2]) / (nx[2] - KK_TIERS[i][2]) : 1 };
}
const kkNext = () => KK_REW.find((r) => r.p > kkBal()) || null;
const kkGoal = () => KK_REW.find((r) => r.id === S.ui.kkGoal) || null;
/* Serie: Wochen in Folge mit mindestens einem Einkauf (die laufende Woche darf noch offen sein) */
function kkStreak() { const ws = new Set(kkMine().map((o) => +kkWeek(kkDoneT(o)).slice(1))); let w = +kkWeek().slice(1), n = 0; if (!ws.has(w)) w--; while (ws.has(w)) { n++; w--; } return n; }
function kkCode() { let c; do { c = 'KK-' + String(1000 + Math.floor(Math.random() * 9000)); } while (S.kk.rw.some((v) => v.id === c)); return c; }

/* Gutschrift für einen an der Theke gebuchten Einkauf (aus complete() in 01-core) */
function kkOrder(o) {
  if (!S.kk || !COINS() || S.kk.led.some((e) => e.k === 'order' && e.ref === o.id)) return 0;
  const p = kkPts(o); if (p > 0) { kkAdd(p, 'Einkauf ' + o.code, 'order', o.id); S.kk.pop = (S.kk.pop || 0) + p; }
  return p;
}

/* --- Missionen (feste Werte, kein Zufall) --- */
const KK_MIS = [
  { id: 'first', t: 'Erster Einkauf', s: 'Zeig beim ersten Einkauf deine Club-Karte an der Theke.', p: 50, per: 'once', ic: 'bag', g: (D) => [Math.min(1, D.filter((o) => kkPts(o) > 0).length), 1] },
  { id: 'avatar', t: 'Profilbild setzen', s: 'Foto oder Sticker im Profil wählen.', p: 20, per: 'once', ic: 'camera', g: () => [avData() ? 1 : 0, 1] },
  { id: 'favs', t: '3 Favoriten merken', s: 'Tipp aufs Herz bei Produkten, die du magst.', p: 15, per: 'once', ic: 'heart', g: () => [Math.min(3, S.favs.length), 3] },
  { id: 'new', t: 'Neue Sorte probieren', s: 'Diese Woche im Laden etwas kaufen, das du noch nie hattest.', p: 30, per: 'week', ic: 'sparkle', g: (D) => {
    const wk = kkWeek(), seen = new Set(); let hit = 0;
    D.slice().sort((a, b) => kkDoneT(a) - kkDoneT(b)).forEach((o) => { const ids = o.lines.filter((l) => !l.ex).map((l) => l.id); if (kkWeek(kkDoneT(o)) === wk && ids.some((id) => !seen.has(id))) hit = 1; ids.forEach((id) => seen.add(id)); });
    return [hit, 1];
  } },
  { id: 'three', t: '3 Einkäufe im Monat', s: 'Dreimal in diesem Monat an der Theke einkaufen.', p: 50, per: 'month', ic: 'repeat', g: () => [Math.min(3, kkMonthDone()), 3] }
];
const kkMisKey = (m) => m.id + ':' + (m.per === 'once' ? 'x' : m.per === 'week' ? kkWeek() : kkMonth());
function kkMisBonus(p) { return kkTier().t[0] === 'bronze' ? p : Math.round(p * 1.1); }

/* Missionen 2.0: Kopf mit Ring + offene Coins + Reset, offene zuerst (nach Fortschritt), je Mission ein Direkt-Knopf */
const KK_MGO = { first: ['data-me-to="hCard"', 'Karte zeigen'], avatar: ['data-av-edit', 'Bild wählen'], favs: ['data-go="sortiment"', 'Zum Sortiment'], new: ['data-me-to="hCard"', 'Karte zeigen'], three: ['data-me-to="hCard"', 'Karte zeigen'] };
function kkMisHTML(D) {
  const MN = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  const L = KK_MIS.map((m, i) => { const [a, b] = m.g(D), done = !!S.kk.miss[kkMisKey(m)]; return { m, i, a: Math.min(a, b), b, done, pc: Math.min(1, a / b) }; })
    .sort((x, y) => x.done - y.done || y.pc - x.pc || x.i - y.i);
  const n = L.length, dn = L.filter((x) => x.done).length, open = L.filter((x) => !x.done).reduce((s, x) => s + kkMisBonus(x.m.p), 0);
  const R = 2 * Math.PI * 22, nm = MN[(+kkMonth().slice(5, 7)) % 12];
  const head = `<div class="kk-mh"><span class="kk-mring" role="img" aria-label="${dn} von ${n} Missionen geschafft"><svg viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="22" fill="none" stroke="currentColor" stroke-opacity=".14" stroke-width="6"/><circle cx="27" cy="27" r="22" fill="none" stroke="url(#kkMg)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(R * dn / n).toFixed(1)} ${R.toFixed(1)}" transform="rotate(-90 27 27)"/><defs><linearGradient id="kkMg" x1="0" x2="1"><stop offset="0" stop-color="#FFDC45"/><stop offset="1" stop-color="#EE2652"/></linearGradient></defs></svg><b aria-hidden="true">${dn}<small>/${n}</small></b></span>`
    + `<span class="kk-mht"><b>${dn === n ? 'Alles geschafft!' : dn + ' von ' + n + ' geschafft'}</b><small>${open ? `Noch <em>+${open} Coins</em> für dich drin` : 'Neue Missionen kommen mit der nächsten Woche'}</small><small class="kk-mrs">${ICON.clock}Wöchentliche neu ab Montag · monatliche ab 1. ${nm}</small></span></div>`;
  const per = (m) => (m.per === 'week' ? 'pro Woche' : m.per === 'month' ? 'pro Monat' : 'einmalig');
  const row = (x, k) => { const m = x.m, go = KK_MGO[m.id];
    return `<article class="kk-m${x.done ? ' done' : x.pc >= .5 ? ' near' : ''}" style="--i:${k}"><i aria-hidden="true">${x.done ? ICON.check : ICON[m.ic]}</i><span><b>${esc(m.t)}</b><small>${esc(m.s)}</small>${x.done ? '' : `<span class="kk-mp"><span class="kk-mb" role="progressbar" aria-label="Fortschritt ${esc(m.t)}" aria-valuemin="0" aria-valuemax="${x.b}" aria-valuenow="${x.a}"><i style="width:${Math.max(4, x.pc * 100).toFixed(0)}%"></i></span><small>${x.a}/${x.b}</small></span>`}</span>`
      + `<em>${x.done ? 'erledigt' : '+' + kkMisBonus(m.p)}<small>${per(m)}</small></em>${!x.done && go ? `<button type="button" class="btn btn-sm btn-g kk-mgo" ${go[0]}>${esc(go[1])}${ICON.chevR}</button>` : ''}</article>`; };
  return head + `<div class="kk-mis">${L.map(row).join('')}</div><p class="kk-note">Missionen werden automatisch gutgeschrieben. Vape-Artikel zählen bei keiner Mission.</p>`;
}
/* Prüft Missionen und fällige Ziehungen; schreibt nur, wenn sich etwas ändert */
function kkCheck(quiet) {
  if (!S.kk) return false;
  const D = kkMine(), got = [];
  KK_MIS.forEach((m) => { const k = kkMisKey(m); if (S.kk.miss[k]) return; const [a, b] = m.g(D); if (a >= b) { const p = kkMisBonus(m.p); S.kk.miss[k] = Date.now(); kkAdd(p, 'Mission · ' + m.t, 'mission', k); got.push([m.t, p]); } });
  Object.keys(S.kk.draws).filter((k) => k < kkMonth() && !S.kk.draws[k].res).forEach((k) => kkReveal(k));
  if (!got.length) return false;
  const sum = got.reduce((a, g) => a + g[1], 0); S.kk.pop = (S.kk.pop || 0) + sum; save();
  if (!quiet) { toast('+' + sum + ' Coins · Mission ' + got.map((g) => '„' + g[0] + '“').join(', '), 'star'); buzz([12, 40, 18]); setTimeout(() => { const r = $('.kk-mring') || $('#meKk'); if (r && r.getClientRects().length) sparks(r, 8); }, 120); }
  return true;
}

/* --- Prämien --- */
function kkRedeem(id) {
  const r = KK_REW.find((x) => x.id === id); if (!r) return;
  const b = kkBal(); if (b < r.p) { toast('Noch ' + (r.p - b) + ' Coins bis „' + r.t + '“.', 'info'); return; }
  const code = kkCode(); S.kk.rw.unshift({ id: code, r: r.id, t: Date.now(), st: 'open', title: r.t });
  kkAdd(-r.p, 'Eingelöst · ' + r.t, 'redeem', code); commit('club');
  toast(r.t + ' eingelöst · Code ' + code, 'gift', { label: 'Rückgängig', fn: () => kkBack(code) });
}
function kkBack(code) {
  const v = S.kk.rw.find((x) => x.id === code && x.st === 'open'); if (!v) return;
  const e = S.kk.led.find((x) => x.ref === code && x.k === 'redeem'); v.st = 'back';
  if (e) kkAdd(-e.p, 'Zurückgegeben · ' + v.title, 'refund', code);
  commit('club'); toast(v.title + ' zurückgegeben · Coins gutgeschrieben', 'refresh');
}

/* --- Bestenliste (Mitspielende sind Demodaten, deterministisch je Monat) --- */
function kkH(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const kkMeName = () => (S.kk.nick || meName() || 'Du');
function kkBoard(mk = kkMonth()) {
  const [y, m] = mk.split('-').map(Number), dim = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cur = mk === kkMonth(), day = cur ? +berlin().date.slice(8, 10) : dim, f = Math.max(.12, day / dim);
  const rows = KK_NICKS.map((n, i) => ({ n, id: n, av: i % AVP.length, p: Math.round((kkH(mk + n) % 520 + 60) * f), me: false }));
  if (S.kk.opt) rows.push({ n: kkMeName(), id: 'du:' + kkMeName(), av: -1, p: kkMonthPts(mk), me: true });
  rows.sort((a, b) => b.p - a.p || a.n.localeCompare(b.n, 'de')); rows.forEach((r, i) => (r.rank = i + 1));
  return rows;
}
const kkMyRow = (mk) => kkBoard(mk).find((r) => r.me) || null;
function kkLose(r, mk) { if (r.me && !kkMonthDone(mk)) return S.kk.free[mk] ? 1 : 0; return Math.min(5, 1 + Math.floor(r.p / 100)) + (r.me && kkTier().t[0] === 'platin' ? 1 : 0); }

/* --- Monats-Ziehung: Commit-Reveal mit SHA-256, nachprüfbar im Browser --- */
const kkHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
async function kkSha(s) { if (!(window.crypto && crypto.subtle)) return null; return kkHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))); }
const kkDrawing = {};
async function kkDrawEnsure(mk) {
  if (S.kk.draws[mk]) return S.kk.draws[mk];
  if (kkDrawing[mk]) return kkDrawing[mk];
  kkDrawing[mk] = (async () => { const b = new Uint8Array(16); crypto.getRandomValues(b); const seed = kkHex(b), hash = await kkSha(seed); S.kk.draws[mk] = { seed, hash }; save(); delete kkDrawing[mk]; return S.kk.draws[mk]; })();
  return kkDrawing[mk];
}
function kkTickets(mk) { const L = []; kkBoard(mk).forEach((r) => { if (r.me && !S.kk.opt) return; for (let i = 0, n = kkLose(r, mk); i < n; i++) L.push(r.id); }); return L.sort(); }
function kkRng(seed) { let a = parseInt(seed.slice(0, 8), 16) >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const kkPick = (seed, L) => (L.length ? L[Math.floor(kkRng(seed)() * L.length)] : null);
async function kkReveal(mk, demo) {
  const d = await kkDrawEnsure(mk); if (d.res) return d.res;
  const L = kkTickets(mk), w = kkPick(d.seed, L), top = kkBoard(mk)[0];
  d.res = { w, n: L.length, top: top ? top.id : null, at: Date.now(), demo: !!demo, list: L };
  if (w && w.startsWith('du:')) S.kk.rw.unshift({ id: kkCode(), r: 'win', t: Date.now(), st: 'open', title: KK_PRIZE });
  if (top && top.me) S.kk.rw.unshift({ id: kkCode(), r: 'top', t: Date.now(), st: 'open', title: 'Platz 1 · ' + KK_PRIZE });
  save(); commit('club'); return d.res;
}
async function kkVerify(mk) {
  const d = S.kk.draws[mk]; if (!d || !d.res) return null;
  const h = await kkSha(d.seed); return { hash: h === d.hash, pick: kkPick(d.seed, d.res.list) === d.res.w };
}
const kkWho = (id) => (id && id.startsWith('du:') ? id.slice(3) + ' (du)' : id || '–');

/* --- Grafik: Coin (Goldmünze mit geriffeltem Rand und Stern) --- */
let kkSvgN = 0;
function capSVG(cls = '') {
  const id = 'kkg' + (++kkSvgN);
  return `<svg class="cap ${cls}" viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="${id}" cx="34%" cy="28%" r="80%"><stop offset="0" stop-color="#FFF4B8"/><stop offset=".45" stop-color="#F7C21B"/><stop offset="1" stop-color="#B07000"/></radialGradient></defs>`
    + `<circle cx="50" cy="50" r="47" fill="url(#${id})" stroke="#7A4C00" stroke-width="2"/><circle cx="50" cy="50" r="43" fill="none" stroke="#8A5600" stroke-width="3" stroke-dasharray="1.6 2.6" opacity=".55"/>`
    + `<circle cx="50" cy="50" r="34" fill="#E9A800" stroke="#FFF1B0" stroke-width="2.5"/><path d="M50 30l5.6 11.4 12.6 1.8-9.1 8.9 2.1 12.5L50 58.7l-11.2 5.9 2.1-12.5-9.1-8.9 12.6-1.8z" fill="#FFE680" stroke="#8A5600" stroke-width="1.8" stroke-linejoin="round"/>`
    + `<ellipse cx="36" cy="28" rx="13" ry="5.5" fill="rgba(255,255,255,.4)" transform="rotate(-28 36 28)"/></svg>`;
}

/* Wappen der Wand (Nav-Mitte): goldenes Schild mit Stern, zeigt die Punkte */
function crestSVG(cls = '') {
  const id = 'crg' + (++kkSvgN);
  return `<svg class="cap crest ${cls}" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#FFF0A8"/><stop offset=".5" stop-color="#F5BE14"/><stop offset="1" stop-color="#A86A00"/></linearGradient></defs>`
    + `<circle cx="50" cy="50" r="47" fill="#2A0F1A" stroke="url(#${id})" stroke-width="4"/>`
    + `<path d="M50 17l27 9v21c0 18-11.5 30-27 36-15.5-6-27-18-27-36V26z" fill="url(#${id})" stroke="#7A4C00" stroke-width="2.2" stroke-linejoin="round"/>`
    + `<path d="M50 24l21 7v16c0 14-9 23.5-21 28.5" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="2.4" stroke-linecap="round"/>`
    + `<path d="M50 33l5 10.2 11.2 1.6-8.1 7.9 1.9 11.1L50 58.6l-10 5.2 1.9-11.1-8.1-7.9 11.2-1.6z" fill="#D81B3C" stroke="#6E0A1C" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
}

/* --- Darstellung: Navigation --- */
function renderKKNav() {
  const b = $('#kkBtn'); if (!b || !S.kk) return;
  if (!b.firstChild) b.innerHTML = crestSVG('nav-cap') + '<b class="kk-n" id="kkN"></b>';
  const pts = S.wk ? wkRuhm() : 0, was = b.dataset.pts === undefined ? pts : +b.dataset.pts; $('#kkN').textContent = pts > 9999 ? '9k+' : String(pts); b.dataset.pts = pts;
  const pop = S.kk.pop || 0;
  if (!pop && pts > was && !RM()) { b.classList.remove('kk-pop'); void b.offsetWidth; b.classList.add('kk-pop'); const f = document.createElement('span'); f.className = 'kk-fly kk-fly-p'; f.innerHTML = ICON.flame + '+' + (pts - was); b.appendChild(f); setTimeout(() => f.remove(), 1300); }
  if (pop > 0) { S.kk.pop = 0; save(); if (!RM()) { b.classList.remove('kk-pop'); void b.offsetWidth; b.classList.add('kk-pop'); const f = document.createElement('span'); f.className = 'kk-fly'; f.innerHTML = capSVG('mini-cap') + '+' + pop; b.appendChild(f); setTimeout(() => f.remove(), 1300); } }
}

/* --- Darstellung: Coin-Seite --- */
function countUp(el, to) {
  if (!el) return; const from = +el.dataset.v || 0; el.dataset.v = to;
  if (RM() || from === to) { el.textContent = to.toLocaleString('de-DE'); return; }
  const t0 = performance.now(), d = 650, step = (t) => { const k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(from + (to - from) * e).toLocaleString('de-DE'); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function kkAvHTML(r) {
  if (r.me) return avHTML('av-sm');
  const a = AVP[r.av] || AVP[0]; return `<span class="av av-sm" style="background:linear-gradient(135deg,${a[1]},${a[2]})"><span class="av-e">${a[0]}</span></span>`;
}
/* §75 Einfach-Modus (Coins aus): Wallet erklärt den 2-€-Club in 4 Schritten; Freitags-Spiel nur mit Marketing-Paket */
function kkSimpleHTML() {
  const st = S.settings, req = st.stampsReq;
  const steps = [['Karte zeigen', 'bei jedem Einkauf an der Theke'], ['1 Stempel pro ' + eur(st.stampMin), 'höchstens ' + req + ' pro Einkauf · ' + eur(st.stampMin * req) + ' = Karte voll'], [req + ' Stempel = ' + eTag(st.rewardMax), 'ab ' + eur(st.vMin) + ' einlösbar, ' + st.vDays + ' Tage gültig'], ['Extra-2-€', 'Willkommen, Comeback nach ' + st.cbDays + ' Tagen, Geburtstag' + (st.ref ? ', Freunde werben' : '')]];
  /* §83: kein zweiter Stempelring mehr (steht auf Karte und 2-€-Club-Karte) – ohne Gutschein nur ein kurzer Hinweis */
  return `<div class="kk-simple">${validVs().length ? '' : `<p class="kks-empty"><i aria-hidden="true">${ICON.gift}</i><span>Dein nächster ${rwG()} landet hier.</span></p>`}
      <details class="kks-how"><summary>So läuft der 2‑€‑Club${ICON.chevD}</summary><ol class="kks-steps">${steps.map(([a, b], i) => `<li><i>${i + 1}</i><span><b>${a}</b><small>${b}</small></span></li>`).join('')}</ol><p class="kks-no">„Bei uns gibt’s immer 2 €.“ Vapes, Alkohol, Energy-Drinks und Pfand zählen nicht.</p></details>
      ${MKT() ? `<button type="button" class="kks-fri" data-wkplay><span aria-hidden="true">🎯</span><span><b>Freitags: Spiel um bis zu ${Math.max(...WK_DT.map((F) => F.wv[2])) / 100}&nbsp;€</b><small>Challenge im Laden · Mitmachen gratis</small></span>${ICON.chevR}</button>` : ''}</div>`;
}
function renderKK() {
  const B = $('#kkBody'); if (!B || !S.kk) return;
  if (!COINS()) { B.innerHTML = kkSimpleHTML(); return; }
  const bal = kkBal(), nx = kkNext(), T = kkTier(), mk = kkMonth(), me = kkMyRow(mk), tab = ['rew', 'mis', 'log', 'top'].includes(S.ui.kkTab) ? S.ui.kkTab : 'rew';
  const gl = kkGoal(), tg = gl && gl.p > bal ? gl : nx;
  const prevR = nx ? (KK_REW.filter((r) => r.p <= bal).slice(-1)[0] || { p: 0 }).p : 0, ringF = nx ? (bal - prevR) / (nx.p - prevR) : 1;
  const C = 2 * Math.PI * 54;
  const C2 = 2 * Math.PI * 21;
  const hero = `<div class="kk-wh"><span class="kk-wring" style="--rf:${clamp(ringF, 0, 1).toFixed(2)}"><svg class="kk-rs" viewBox="0 0 50 50" aria-hidden="true"><defs><linearGradient id="kkRg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE680"/><stop offset=".55" stop-color="#F7C21B"/><stop offset="1" stop-color="#F08A00"/></linearGradient></defs><circle cx="25" cy="25" r="21" fill="none" stroke="currentColor" stroke-opacity=".12" stroke-width="4"/><circle class="kk-wr" cx="25" cy="25" r="21" fill="none" stroke="url(#kkRg)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(C2 * clamp(ringF, 0, 1)).toFixed(1)} ${C2.toFixed(1)}" transform="rotate(-90 25 25)"/></svg><span class="kk-coin" data-kkcoin aria-hidden="true">${capSVG()}</span></span>
    <span class="kk-wb"><b class="d" id="kkBal" data-v="0">0</b><small>Coins · ${tg ? `noch <b>${tg.p - bal}</b> bis ${tg === gl ? 'zu deinem Ziel ' : ''}„${esc(tg.t)}“` : 'alle Prämien frei'}</small></span>
    <span class="kk-tp" style="--tc:${T.t[3]}" title="${T.nx ? esc(T.nx[2] - T.y + ' bis ' + T.nx[1] + ' · ' + KK_TIER_PERK[T.nx[0]]) : ''}">${ICON.crown}${T.t[1]}</span></div>`;
  const tabs = [['rew', 'Prämien', 'gift'], ['mis', 'Missionen', 'sparkle'], ['log', 'Verlauf', 'clock'], ['top', 'Ziehung', 'trophy']];
  const seg = `<div class="kk-seg kk-wseg" role="tablist" aria-label="Wallet-Bereiche">${tabs.map(([k, l, ic]) => `<button type="button" role="tab" aria-selected="${tab === k}" data-kktab="${k}">${ICON[ic]}<span>${l}</span></button>`).join('')}</div>`;
  let body = '';
  if (tab === 'rew') {
    const open = S.kk.rw.filter((v) => v.st === 'open');
    body = `<div class="kk-rew">${KK_REW.slice().sort((a, b) => (b === gl) - (a === gl)).map((r, i) => { const ok = bal >= r.p, pin = r === gl; return `<article class="kk-r${ok ? ' ok' : ''}${pin ? ' is-goal' : ''}" style="--i:${i}"><button type="button" class="kk-pin" data-kkpin="${r.id}" aria-pressed="${pin}" aria-label="${esc(r.t)} ${pin ? 'nicht mehr als Ziel' : 'als Ziel anheften'}">${ICON.pin}</button>${pin ? '<span class="kk-gtag">Dein Ziel</span>' : ''}<i>${ICON[r.ic]}</i><b>${esc(r.t)}</b><small>${esc(r.s)}</small><div class="kk-rbw"><div class="kk-rb"><i style="width:${Math.min(100, bal / r.p * 100).toFixed(0)}%"></i></div><small>${ok ? 'bereit' : 'noch ' + (r.p - bal)}</small></div><button type="button" class="btn btn-sm ${ok ? 'btn-y' : 'btn-g'}" data-kkr="${r.id}" ${ok ? '' : 'aria-disabled="true"'}>${capSVG('mini-cap')}${r.p}${ok ? ' · Einlösen' : '<span class="sr"> Coins, noch ' + (r.p - bal) + ' fehlen</span>'}</button></article>`; }).join('')}</div>
      ${open.length ? `<section class="card kk-codes"><h2>Deine Codes <small>an der Kasse zeigen</small></h2>${open.map((v) => `<div class="kk-code"><code>${esc(v.id)}</code><span><b>${esc(v.title)}</b><small>${new Date(v.t).toLocaleDateString('de-DE')}${v.r === 'ch3' ? ' · Challenge-Sieg' : v.r === 'win' || v.r === 'top' ? ' · Gewinn' : ''}</small></span>${v.r === 'win' || v.r === 'top' || v.r === 'ch3' ? '' : `<button type="button" class="btn btn-sm btn-g" data-kkback="${esc(v.id)}">Zurückgeben</button>`}</div>`).join('')}<p class="kk-note">Demo · auf diesem Gerät: Codes werden nur hier gespeichert und an der Theke von Hand verrechnet.</p></section>` : ''}`;
  } else if (tab === 'mis') {
    const D = kkMine();
    body = kkMisHTML(D);
  } else if (tab === 'top') {
    const rows = kkBoard(mk), top3 = rows.slice(0, 3), d = S.kk.draws[mk], res = d && d.res;
    const podium = `<div class="kk-pod">${[top3[1], top3[0], top3[2]].map((r, i) => r ? `<div class="kk-p p${[2, 1, 3][i]}${r.me ? ' me' : ''}">${[2, 1, 3][i] === 1 ? `<span class="kk-crown">${ICON.crown}</span>` : ''}${kkAvHTML(r)}<b>${esc(r.n)}</b><small>${r.p}</small><span class="kk-step">${[2, 1, 3][i]}</span></div>` : '').join('')}</div>`;
    const list = `<ol class="kk-list" start="4">${rows.slice(3, 15).map((r) => `<li class="${r.me ? 'me' : ''}"><span class="kk-rk">${r.rank}</span>${kkAvHTML(r)}<b>${esc(r.n)}${r.me ? ' <em>du</em>' : ''}</b><span class="kk-lp">${r.p}</span></li>`).join('')}</ol>`;
    const mine = me ? (() => { const ab = rows[me.rank - 2]; return `<div class="kk-mine">${avHTML('av-sm')}<span><b>Du: Platz ${me.rank}</b><small>${ab ? (ab.p - me.p + 1) + ' Coins bis Platz ' + ab.rank : 'Du führst!'}</small></span><button type="button" class="btn btn-sm btn-g" data-kkout>Austreten</button></div>`; })()
      : `<form class="kk-join" id="kkJoin"><b>Mitmachen in der Bestenliste</b><small>Nur mit Spitznamen. Dein echter Name wird nie angezeigt. Austreten jederzeit.</small><div><label class="sr" for="kkNick">Spitzname</label><input class="inp" id="kkNick" maxlength="16" autocomplete="nickname" placeholder="Dein Spitzname" value="${esc(S.kk.nick || '')}"><button class="btn btn-p btn-sm" type="submit">Mitmachen</button></div></form>`;
    const draw = `<section class="kk-draw"><div class="kk-dh"><span class="eb">Monats-Ziehung · ${kkMonthName(mk)}</span><b class="d">${esc(KK_PRIZE)}</b><small>${res ? 'Gezogen' : 'Ziehung in ' + kkMonthLeft()}</small></div>
      <ul class="kk-rules"><li>Automatisch dabei: alle in der Bestenliste mit mindestens 1 Einkauf im Monat.</li><li>1 Los + 1 je 100 Coins im Monat, höchstens 5. Platz 1 gewinnt zusätzlich fest.</li><li>Ohne Kauf: 1 Gratis-Los pro Monat.</li></ul>
      <div class="kk-dact">${S.kk.opt ? (me && kkMonthDone(mk) ? `<span class="kk-in">${ICON.check}Du bist mit ${kkLose(me, mk)} Los${kkLose(me, mk) > 1 ? 'en' : ''} dabei</span>` : S.kk.free[mk] ? `<span class="kk-in">${ICON.check}Gratis-Los gesichert</span>` : '<button type="button" class="btn btn-sm btn-y" data-kkfree>Gratis-Los ohne Kauf sichern</button>') : '<span class="kk-in off">Erst in der Bestenliste mitmachen</span>'}<button type="button" class="link" data-kkterms>Teilnahmebedingungen</button></div>
      <div class="kk-fair"><b>${ICON.lock}Fair und nachprüfbar</b><small>Vorab veröffentlichter Fingerabdruck (SHA-256) des geheimen Zufallswerts:</small><code id="kkHash">${d ? esc(d.hash || 'nicht verfügbar') : '…'}</code>
        ${res ? `<div class="kk-res"><span>${ICON.trophy}<b>Gewinn: ${esc(kkWho(res.w))}</b></span><small>Platz 1: ${esc(kkWho(res.top))} · ${res.n} Lose${res.demo ? ' · Demo-Ziehung' : ''}</small><small>Offengelegter Zufallswert: <code>${esc(d.seed)}</code></small><button type="button" class="btn btn-sm btn-k" data-kkverify>Ziehung prüfen</button><span id="kkVer" class="kk-ver" aria-live="polite"></span></div>`
        : '<button type="button" class="btn btn-sm btn-g" data-kkdraw>Demo: Ziehung jetzt auslösen</button>'}</div>
      <p class="kk-note">Demo: Mitspielende sind Beispieldaten, es findet keine echte Verlosung statt. Im Echtbetrieb hält ein Server den Zufallswert bis zur Ziehung geheim.</p></section>`;
    body = `${me ? `<p class="kk-note kk-wme">Dein Monatsstand: <b>${kkMonthPts(mk)} Coins</b> · ${kkLose(me, mk)} Los${kkLose(me, mk) > 1 ? 'e' : ''}</p>` : `<p class="kk-note kk-wme">Mitmachen geht über die Wand: Spitznamen wählen, dann bist du automatisch dabei. <button type="button" class="link" data-go="wand">Zur Wand</button></p>`}${draw}`;
    void podium; void list; void mine;
    if (!d) kkDrawEnsure(mk).then(() => { if (S.ui.kkTab === 'top' && $('#kkHash')) $('#kkHash').textContent = S.kk.draws[mk].hash || 'nicht verfügbar'; });
  } else {
    const LF = [['all', 'Alle'], ['order', 'Einkauf'], ['mission', 'Mission'], ['redeem', 'Eingelöst']], lf = LF.some((x) => x[0] === S.ui.kkLf) ? S.ui.kkLf : 'all';
    const L = S.kk.led.filter((e) => lf === 'all' || e.k === lf || (lf === 'redeem' && e.k === 'refund')).sort((a, b) => b.t - a.t).slice(0, 40), G = [];
    L.forEach((e) => { const m = kkMonth(e.t); if (!G.length || G[G.length - 1].m !== m) G.push({ m, es: [] }); G[G.length - 1].es.push(e); });
    const sum = (es) => { const p = es.filter((e) => e.p > 0).reduce((a, e) => a + e.p, 0), n = es.filter((e) => e.p < 0).reduce((a, e) => a + e.p, 0); return (p ? '<em>+' + p + '</em>' : '') + (n ? '<em class="neg">' + n + '</em>' : ''); };
    const row = (e) => `<div class="kk-le"><i class="${e.p < 0 ? 'neg' : ''}">${ICON[e.k === 'order' ? 'bag' : e.k === 'mission' ? 'sparkle' : e.k === 'redeem' ? 'gift' : e.k === 'refund' ? 'refresh' : 'star']}</i><span><b>${esc(e.why)}</b><small>${new Date(e.t).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</small></span><em class="${e.p < 0 ? 'neg' : ''}">${e.p > 0 ? '+' : ''}${e.p}</em></div>`;
    body = `<section class="card kk-log"><h2>Verlauf <small>${S.kk.led.length} Buchungen</small></h2><div class="kk-lf" role="group" aria-label="Verlauf filtern">${LF.map(([k, l]) => `<button type="button" data-kklf="${k}" aria-pressed="${lf === k}">${l}</button>`).join('')}</div>${G.length ? G.map((g) => `<h3 class="kk-lm"><span>${kkMonthName(g.m)}</span><span class="kk-ls">${sum(g.es)}</span></h3>${g.es.map(row).join('')}`).join('') : '<p class="kk-note">Hier gibt es noch keine Buchungen.</p>'}</section>`;
  }
  const how = `<details class="kk-how kk-whow me-more"><summary>So funktioniert’s${ICON.chevD}</summary><div><span>${ICON.bag}<b>Im Laden kaufen</b><small>1 € = ${KK_PER_EURO} Coins, gebucht an der Theke</small></span><span>${ICON.sparkle}<b>Missionen</b><small>Extra-Coins für kleine Aufgaben</small></span><span>${ICON.gift}<b>Einlösen</b><small>Code an der Kasse zeigen</small></span></div><p class="kk-note">Vape-Artikel und Pfand bringen keine Coins. Demo: Coins werden nur auf diesem Gerät gespeichert.</p></details>`;
  B.innerHTML = hero + seg + `<div class="kk-panel" role="tabpanel">${body}</div>` + how;
  const mr = $('.kk-mring circle:nth-child(2)', B); if (mr && !RM()) { const to = mr.getAttribute('stroke-dasharray'); mr.setAttribute('stroke-dasharray', '0 ' + to.split(' ')[1]); requestAnimationFrame(() => requestAnimationFrame(() => mr.setAttribute('stroke-dasharray', to))); }
  void C;
  countUp($('#kkBal'), bal);
}

/* --- Startseite: Coin- und Bestenliste-Kacheln, Neuheiten, So geht’s --- */
/* H3 · Startseiten-Karten: Reihenfolge nach Nutzen, als reine Regel (im Selbsttest mit 5 Zuständen geprüft).
   x = { rw: 'ready' | 'near' | 'prog', promo: laufende Aktionen, xmas, pwa }
   1 Prämie bereit (oder nur noch 1 Stempel) · 2 Wand der Krieger · 3 Aktionen · Saison · 4 Kategorien · Stempel-Fortschritt · 5 Neu & beliebt · App · 6 Mix, Coins, So geht’s, Standort */
function homeOrder(x) {
  const hot = x.rw === 'ready' || x.rw === 'near';
  /* §75: die 2-€-Karte steht immer oben; Challenges/Wand nur mit Marketing-Paket */
  const mk = MKT();
  return ['rw', mk && 'play', x.promo && 'promo', x.xmas && 'xmas', 'cats', 'rail', mk && 'wk', x.pwa && 'pwa', 'mix', S.settings.ref && 'ref', (mk || COINS()) && 'kk', 'how', 'loc'].filter(Boolean);
}
/* §84 · Glow-Tab-Leiste auf Entdecken: erscheint erst unter dem Hero, springt zu den Blöcken, die Pille folgt beim Scrollen */
const HJ = [['play wk', 'flame', 'Spiel'], ['cats', 'grid', 'Stöbern'], ['rail', 'sparkle', 'Neu'], ['mix', 'flash', 'Mix'], ['loc', 'pin', 'Laden']];
function homeJump() {
  const pg = $('#pg-entdecken'), w = $('#hjW'), nav = $('#hmJump'), hm = $('#homeMore'); if (!pg || !nav || !hm) return;
  const tg = (k) => k.split(' ').map((x) => $(`[data-hk="${x}"]`, hm)).filter(Boolean); /* ein Tab kann mehrere Blöcke haben (Spiel = Freitag + Mutprobe) */
  const tabs = HJ.filter(([k]) => tg(k).length);
  const sig = tabs.map((t) => t[0]).join();
  if (nav.dataset.sig !== sig) {
    nav.dataset.sig = sig; nav.style.setProperty('--n', tabs.length);
    $$('button', nav).forEach((b) => b.remove());
    nav.insertAdjacentHTML('beforeend', tabs.map(([k, ic, t], i) => `<button type="button" data-hj="${k}"${i ? '' : ' aria-current="true"'}><i aria-hidden="true">${ICON[ic]}</i><span>${t}</span></button>`).join(''));
    nav.style.setProperty('--i', 0); nav.dataset.cur = tabs.length ? tabs[0][0] : '';
  }
  if (nav.dataset.on) return; nav.dataset.on = '1';
  let rq = 0, lockK = '', lockT = 0;
  const spy = () => {
    rq = 0; const hero = $('.home', pg), show = hero ? hero.getBoundingClientRect().bottom < 90 : pg.scrollTop > 400;
    if (w.classList.contains('on') !== show) { w.classList.toggle('on', show); w.inert = !show; }
    const bs = $$('[data-hj]', nav); if (!bs.length) return;
    const lim = nav.getBoundingClientRect().bottom + 40; let k = bs[0].dataset.hj, best = -1e9;
    bs.forEach((b) => tg(b.dataset.hj).forEach((t) => { const y = t.getBoundingClientRect().top; if (y <= lim && y > best) { best = y; k = b.dataset.hj; } }));
    if (pg.scrollTop + pg.clientHeight >= pg.scrollHeight - 4) k = bs[bs.length - 1].dataset.hj;
    if (performance.now() < lockT) k = lockK;
    if (k === nav.dataset.cur) return; nav.dataset.cur = k;
    bs.forEach((b, i) => { const on = b.dataset.hj === k; b.toggleAttribute('aria-current', on); if (on) nav.style.setProperty('--i', i); });
    if (!RM()) { nav.classList.remove('mj-go'); void nav.offsetWidth; nav.classList.add('mj-go'); }
  };
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('[data-hj]'); if (!b) return; const t = tg(b.dataset.hj)[0]; if (!t) return;
    lockK = b.dataset.hj; lockT = performance.now() + 1200; buzz(8);
    pg.scrollTo({ top: pg.scrollTop + t.getBoundingClientRect().top - pg.getBoundingClientRect().top - 84, behavior: RM() ? 'auto' : 'smooth' }); spy();
  });
  pg.addEventListener('scroll', () => { if (!rq) rq = requestAnimationFrame(spy); }, { passive: true });
}
const HM_CATS = ['drinks', 'candy', 'snacks', 'japan', 'usa', 'sour', 'spicy', 'new'];
function renderHomeMore() {
  const el = $('#homeMore'); if (!el || !S.kk) return;
  const bal = kkBal(), nx = kkNext(), wb = S.wk ? wkBoard() : [], wm = wb.find((r) => r.me);
  const left = (p) => avail(p.id), ok = (p) => !p.adult && p.category !== 'vape';
  const news = promoLive().filter((p) => p.isNew && left(p) > 0);
  const pool = (news.length >= 3 ? news : news.concat(promoLive().filter((p) => !p.isNew && p.isFeatured && left(p) > 0))).filter(ok).slice(0, 8);
  const promos = promoLive().filter((p) => p.promo && ok(p)).slice(0, 3), m = me(), req = S.settings.stampsReq, v = openVoucher();
  const xm = XMAS.card(), pw = PWA.card(), stL = Math.max(0, req - m.stamps);
  const C = {
    play: () => (S.wk ? wkPlayHTML(true) : ''),
    wk: () => (typeof wkWeekCard === 'function' ? wkWeekCard() : ''),
    rw: () => zcHomeHTML(),
    promo: () => `<section class="hm-sec"><div class="hm-h"><h2 class="eb">Aktionen</h2></div><div class="promo-ban" id="promoBan" data-noswipe>${promos.map((p, k) => `<button type="button" data-open="${p.id}">${k ? '' : '<span class="gl-s" aria-hidden="true"></span>'}<i>−${p.promo.pct} %</i><b>${esc(p.name)}</b><small>${eur(p.priceInCents)} statt ${eur(p.list)} · bis ${new Date(p.promo.to + 'T12:00:00Z').toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', timeZone: 'UTC' })}</small></button>`).join('')}</div></section>`,
    xmas: () => xm, pwa: () => pw,
    cats: () => `<section class="hm-sec"><div class="hm-h"><h2 class="eb">Stöbern</h2><button type="button" class="link" data-go="sortiment">Alle Produkte</button></div><div class="hm-cats">${HM_CATS.map((id) => CATS3.find((c) => c.id === id)).map((c) => [c, promoLive().filter((p) => c.test(p) && left(p) > 0).length]).filter(([, n]) => n).map(([c, n], k) => `<button type="button" class="s-cat" data-hcat="${c.id}" style="--c:${c.bg};--k:${Math.min(k, 7)}"><i>${c.svg}</i><b>${esc(c.label)}</b><small class="s-av"><i aria-hidden="true"></i><span class="sr">${n} </span>verfügbar</small><em class="s-n" aria-hidden="true">${n}</em></button>`).join('')}<button type="button" class="s-cat s-all" data-go="sortiment" style="--c:#FFF8EC"><i>${CATS3[0].svg}</i><b>Alle</b><small>ganzes Regal</small><span class="s-ar" aria-hidden="true">${ICON.arrow}</span></button></div></section>`,
    rail: () => `<section class="hm-sec"><div class="hm-h"><h2 class="eb">Neu &amp; beliebt</h2><span class="rail-n"><button type="button" class="rail-b glow l1" data-rail="-1" aria-label="Neu &amp; beliebt zurückblättern">${ICON.arrow}</button><button type="button" class="rail-b glow l1" data-rail="1" aria-label="Neu &amp; beliebt weiterblättern">${ICON.arrow}</button></span><button type="button" class="link" data-go="sortiment">Alle ansehen</button></div>
      <div class="hm-rail" data-noswipe>${pool.map((p) => { const n = left(p); return `<button type="button" class="hm-p" data-open="${p.id}"><span class="hm-art" style="background:${p.color}">${artDeco(p, { plain: true })}${n <= 5 ? `<em class="hm-low">noch ${n} da</em>` : ''}</span><b>${esc(p.name)}</b><small>${eur(p.priceInCents)} · +${Math.floor(p.priceInCents * KK_PER_EURO / 100)} ${capSVG('mini-cap')}</small></button>`; }).join('')}</div></section>`,
    mix: () => `<button type="button" class="hm-card hm-mix" data-go="mix"><span class="eb">Mix Studio</span><b>Lass dir einen Mix vorschlagen</b><span class="hm-go">Mix starten ${ICON.arrow}</span></button>`,
    kk: () => (!MKT() ? `<button type="button" class="hm-card hm-kk" data-go="ich" data-kktab-go="rew"><span class="hm-cap">${capSVG()}</span><span class="eb">Coins</span><b class="d">${bal.toLocaleString('de-DE')}</b><small>${nx ? 'Noch ' + (nx.p - bal) + ' bis „' + esc(nx.t) + '“' : 'Alle Prämien frei'}</small><span class="hm-go">Prämien ansehen ${ICON.arrow}</span></button>` : !COINS() ? `<button type="button" class="hm-card hm-top" data-go="wand"><span class="eb">${ICON.trophy}Wand · Saison ${wkSeason() + 1}</span><ol>${wb.slice(0, 3).map((r) => `<li${r.me ? ' class="me"' : ''}><span>${r.rank}</span>${esc(r.n)}<em>${r.p}</em></li>`).join('')}</ol><small>${wm ? 'Du: Platz ' + wm.rank : 'Mit Spitznamen mitmachen'} · Punkte</small><span class="hm-go">Zur Wand ${ICON.arrow}</span></button>` : `<div class="hm-grid">
      <button type="button" class="hm-card hm-kk" data-go="ich" data-kktab-go="rew"><span class="hm-cap">${capSVG()}</span><span class="eb">Coins</span><b class="d">${bal.toLocaleString('de-DE')}</b><small>${nx ? 'Noch ' + (nx.p - bal) + ' bis „' + esc(nx.t) + '“' : 'Alle Prämien frei'}</small><span class="hm-go">Prämien ansehen ${ICON.arrow}</span></button>
      <button type="button" class="hm-card hm-top" data-go="wand"><span class="eb">${ICON.trophy}Wand · Saison ${wkSeason() + 1}</span><ol>${wb.slice(0, 3).map((r) => `<li${r.me ? ' class="me"' : ''}><span>${r.rank}</span>${esc(r.n)}<em>${r.p}</em></li>`).join('')}</ol><small>${wm ? 'Du: Platz ' + wm.rank : 'Mit Spitznamen mitmachen'} · Punkte</small><span class="hm-go">Zur Wand ${ICON.arrow}</span></button></div>`),
    how: () => storyHTML(),
    loc: () => routeCard(),
    ref: () => refHomeHTML(),
  };
  const order = homeOrder({ rw: v || !stL ? 'ready' : stL === 1 ? 'near' : 'prog', promo: promos.length > 0, xmas: !!xm, pwa: !!pw });
  el.dataset.order = order.join(' ');
  /* §84: jeder Block bekommt data-hk (Sprungziel der Glow-Tab-Leiste) */
  el.innerHTML = order.map((k) => C[k]().replace(/^(\s*<[a-z]+)/, `$1 data-hk="${k}"`)).join('');
  homeJump(); hmReveal(el); mainLight(); hmOnce(el); railNav(el); routeWire(el); zcArm(el); storyWire(el);
}
/* W4 · Einmal-Momente beim ersten Sichtbarwerden: Kategorie-Icons hüpfen gestaffelt; Aktionsbanner-Glanz nur 1× je Sitzung. Nie bei „Weniger Bewegung“. */
let hmOnceIO = null;
function hmOnce(el) {
  if (RM() || document.documentElement.classList.contains('q-rm') || !('IntersectionObserver' in window)) return;
  if (!hmOnceIO) hmOnceIO = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const t = e.target; hmOnceIO.unobserve(t);
    if (t.classList.contains('hm-cats')) { hmOnce.cats = 1; t.classList.add('pop'); setTimeout(() => t.classList.remove('pop'), 1700); }
    else { const b = $('button', t); try { sessionStorage.setItem('sd-promo-sh', '1'); } catch (x) { /* privat */ } if (b) { b.classList.add('sh'); setTimeout(() => b.classList.remove('sh'), 1000); } } }), { threshold: .6 });
  hmOnceIO.disconnect(); /* nach jedem Neu-Rendern die aktuellen Elemente beobachten, bis der Moment einmal lief */
  const c = $('.hm-cats', el); if (c && !hmOnce.cats) hmOnceIO.observe(c);
  let seen = false; try { seen = !!sessionStorage.getItem('sd-promo-sh'); } catch (x) { seen = true; }
  const p = $('#promoBan', el); if (p && !seen) hmOnceIO.observe(p);
}
/* W4 · Rail-Pfeile (Maus/Desktop): Stufe-1-Licht nur in Richtungen, in denen noch Inhalt ist */
/* Rail-Pfeile gibt es nur am Desktop mit Maus (CSS). Gemessen wird nur dort und ohne erzwungenes Layout:
   ResizeObserver meldet sich nach dem ohnehin fälligen Layout, Scrollen über rAF (vorher: scrollWidth direkt nach jedem Neuzeichnen, ~70 ms beim Start) */
const railMQ = window.matchMedia ? matchMedia('(hover: hover) and (pointer: fine) and (min-width: 700px)') : null;
let railRO = null;
function railNav(el) {
  const r = $('.hm-rail', el); if (!r || !railMQ || !railMQ.matches) return;
  const nv = $('.rail-n', el), upd = () => { const max = r.scrollWidth - r.clientWidth - 2; if (nv) nv.hidden = max <= 0; $$('[data-rail]', el).forEach((b) => { const on = +b.dataset.rail > 0 ? r.scrollLeft < max : r.scrollLeft > 2; b.disabled = !on; }); };
  r.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true });
  if (railRO) railRO.disconnect();
  if (window.ResizeObserver) { railRO = new ResizeObserver(() => upd()); railRO.observe(r); } else requestAnimationFrame(upd);
}
/* W4 · Produktkacheln: Lichtkante folgt dem Zeiger, Neigung ±4° (Maus) bzw. beim Berühren; federt zurück. Nur transform/opacity. */
function tileTilt() {
  let raf = 0, cur = null, tx = 0, ty = 0;
  const off = () => RM() || document.documentElement.classList.contains('q-rm');
  const set = (t, x, y) => { cur = t; tx = x; ty = y; if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (!cur) return; cur.style.setProperty('--tx', tx.toFixed(3)); cur.style.setProperty('--ty', ty.toFixed(3)); cur.classList.add('tl'); }); };
  const rel = (t) => { if (!t) return; t.classList.remove('tl'); t.style.setProperty('--tx', 0); t.style.setProperty('--ty', 0); if (cur === t) cur = null; };
  const at = (e) => { const t = e.target.closest && e.target.closest('#homeMore .hm-p'); if (!t || off()) return null; const r = t.getBoundingClientRect(); return [t, clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1), clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1)]; };
  document.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return; const a = at(e); if (!a) { if (cur) rel(cur); return; } if (cur && cur !== a[0]) rel(cur); set(...a); }, { passive: true });
  document.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') return; const a = at(e); if (a) set(...a); }, { passive: true });
  ['pointerup', 'pointercancel'].forEach((ev) => document.addEventListener(ev, (e) => { if (e.pointerType === 'touch' && cur) rel(cur); }, { passive: true }));
  document.addEventListener('pointerout', (e) => { if (cur && e.target.closest && e.target.closest('.hm-p') === cur && !cur.contains(e.relatedTarget)) rel(cur); }, { passive: true });
}

/* W1 · Hauptlicht (Wow-Karte): genau EIN Element der Startseite trägt Stufe 3 – Prämie bereit (gold) oder sonst „Jetzt entdecken“. */
function mainLight() {
  const pg = $('#pg-entdecken'); if (!pg) return null;
  const main = [$('.hm-rw.ready', pg), $('.home-cta .btn-p', pg)].find(Boolean) || null;
  $$('[data-gl]').forEach((e) => { const m = e === main; e.classList.toggle('l3', m); e.classList.toggle('l1', !m && e.dataset.gl === '1'); });
  glowWatch();
  return main;
}
/* Endlos-Animationen nur im Bild: außerhalb pausiert (.gl-off) */
let glIO = null;
function glowWatch() {
  if (!('IntersectionObserver' in window)) return;
  if (!glIO) glIO = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('gl-off', !e.isIntersecting)));
  glIO.disconnect(); $$('.glow.pulse, #swipeHint, #homeMore > *, #homeMore .hm-cap').forEach((e) => glIO.observe(e)); /* W4: auch Wisch-Hinweis und Karten (Winter, Coins …) ruhen außerhalb des Bildes */
}

/* H4 · Scroll-Reveal-Fallback: nur ohne Scroll-Timeline (animation-timeline: view()) – einmalig per IntersectionObserver.
   Bei „Weniger Bewegung“ oder schwachem Gerät gar nicht. Nach einem Neu-Rendern bleiben schon sichtbare Karten sofort sichtbar (kein erneutes Einblenden). */
let hmIO = null;
function hmReveal(el) {
  const H = document.documentElement;
  if (RM() || H.classList.contains('q-rm') || !('IntersectionObserver' in window) || (window.CSS && CSS.supports('animation-timeline: view()'))) { el.classList.remove('io'); return; }
  const root = el.closest('.page'), seen = el.classList.contains('io'), vh = (root || H).getBoundingClientRect().bottom;
  el.classList.add('io');
  if (seen) { el.classList.add('hm-now'); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('hm-now'))); } /* schon Sichtbares ohne Überblendung */
  if (!hmIO) hmIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); hmIO.unobserve(e.target); } }), { root, rootMargin: '0px 0px -6% 0px' });
  [...el.children].forEach((c) => { if (seen && c.getBoundingClientRect().top < vh) c.classList.add('in'); else hmIO.observe(c); });
}

/* --- Interaktion --- */
function kkClick(e) {
  const c = (s) => e.target.closest(s); let b;
  if ((b = c('[data-kktab]'))) { S.ui.kkTab = b.dataset.kktab; save(); renderKK(); if (e.detail === 0) { const n = $(`[data-kktab="${S.ui.kkTab}"]`); if (n) n.focus({ preventScroll: true }); } return true; }
  if ((b = c('[data-kkr]'))) { kkRedeem(b.dataset.kkr); return true; }
  if ((b = c('[data-kkcoin]'))) { if (!RM()) { b.classList.remove('spin'); void b.offsetWidth; b.classList.add('spin'); sparks(b, 8); } buzz(8); return true; }
  if ((b = c('[data-kkpin]'))) { const id = b.dataset.kkpin, on = S.ui.kkGoal !== id; S.ui.kkGoal = on ? id : null; save(); if ($('#meBody')) renderMe(); else renderKK(); const n = $(`[data-kkpin="${id}"]`); if (n) n.focus({ preventScroll: true }); announce(on ? 'Als Ziel angeheftet' : 'Ziel gelöst'); if (on) buzz(10); return true; }
  if ((b = c('[data-kklf]'))) { S.ui.kkLf = b.dataset.kklf; save(); renderKK(); const n = $(`[data-kklf="${S.ui.kkLf}"]`); if (n) n.focus({ preventScroll: true }); return true; }
  if ((b = c('[data-kkback]'))) { kkBack(b.dataset.kkback); return true; }
  if (c('[data-kkout]')) { S.kk.opt = false; commit('club'); toast('Du bist aus der Bestenliste ausgetreten.', 'info'); return true; }
  if (c('[data-kkfree]')) { S.kk.free[kkMonth()] = true; commit('club'); toast('Gratis-Los für ' + KK_MON[+kkMonth().slice(5) - 1] + ' gesichert', 'check'); return true; }
  if (c('[data-kkdraw]')) { kkReveal(kkMonth(), true).then((r) => { toast(r && r.w && r.w.startsWith('du:') ? 'Glückwunsch! Du hast gewonnen.' : 'Ziehung erfolgt · Gewinn: ' + kkWho(r && r.w), r && r.w && r.w.startsWith('du:') ? 'gift' : 'star'); }); return true; }
  if (c('[data-kkverify]')) { kkVerify(kkMonth()).then((v) => { const o = $('#kkVer'); if (!o) return; o.className = 'kk-ver ' + (v && v.hash && v.pick ? 'ok' : 'bad'); o.textContent = !v ? 'Keine Ziehung.' : v.hash === null ? 'Prüfung in diesem Browser nicht verfügbar.' : v.hash && v.pick ? '✓ Fingerabdruck passt und Gewinn ergibt sich aus dem Zufallswert.' : '✗ Prüfung fehlgeschlagen.'; }); return true; }
  if (c('[data-kkterms]')) { confirmDlg({ title: 'Teilnahmebedingungen (Entwurf)', html: `<p><b>Veranstalter:</b> Sömmerda Drinks (Demo). <b>Zeitraum:</b> jeweils ein Kalendermonat. <b>Preis:</b> ${esc(KK_PRIZE)}, ohne Alkohol, Tabak oder Nikotin.</p><p><b>Teilnahme:</b> ab 16 Jahren, nur mit Einwilligung in die Bestenliste. Automatisch mit mindestens einem Einkauf im Monat oder kostenlos über das Gratis-Los.</p><p><b>Ermittlung:</b> Losziehung mit vorab veröffentlichtem SHA-256-Fingerabdruck. Platz 1 der Bestenliste erhält zusätzlich einen festen Preis. Benachrichtigung in der App, Einlösung innerhalb von 30 Tagen.</p><p class="cfm-small">Demo-Entwurf, vor dem Echtbetrieb rechtlich prüfen lassen.</p>`, actions: [{ k: 'y', label: 'Verstanden', cls: 'btn-k' }] }); return true; }
  return false;
}
function kkSubmit(e) {
  if (e.target.id !== 'kkJoin') return false;
  e.preventDefault(); const v = String($('#kkNick').value || '').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);
  if (v.length < 2) { toast('Bitte einen Spitznamen mit mindestens 2 Zeichen wählen.', 'info'); return true; }
  if (KK_NICKS.some((n) => n.toLowerCase() === v.toLowerCase())) { toast('Dieser Spitzname ist schon vergeben. Probier einen anderen.', 'info'); return true; }
  const was = S.kk.opt; S.kk.nick = v; S.kk.opt = true; if (S.wk) S.wk.ren = false; commit('club'); toast(was ? 'Neuer Krieger-Name: ' + v : 'Willkommen an der Wand, ' + v + '!', 'trophy'); return true;
}
