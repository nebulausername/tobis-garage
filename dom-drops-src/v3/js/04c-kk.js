/* ==========================================================================
   KRONKORKEN · Punkte, Missionen, Prämien, Bestenliste, Monats-Ziehung
   Alles lokal im Browser (Demo). Vapes und Pfand bringen 0 Kronkorken,
   Vapes sind nie Teil von Missionen, Prämien oder Gewinnspiel.
   ========================================================================== */
const KK_PER_EURO = 10;
const KK_TIERS = [['bronze', 'Bronze', 0, '#D08A4E'], ['silber', 'Silber', 500, '#B9C2CC'], ['gold', 'Gold', 1500, '#F2B500'], ['platin', 'Platin', 4000, '#8FE3F2']];
const KK_TIER_PERK = { bronze: 'Kronkorken auf jede Abholung', silber: '+10 % Missions-Bonus', gold: 'Abholung 10 Min früher reservierbar', platin: 'Monatlich 1 Extra-Los im Gewinnspiel' };
const KK_REW = [
  { id: 'snack', p: 150, t: 'Gratis-Snack', s: 'Ein Snack bis 3 € nach Wahl', ic: 'gift' },
  { id: 'drink', p: 300, t: 'Gratis-Drink', s: 'Ein Drink bis 4 € nach Wahl', ic: 'star' },
  { id: 'myst', p: 600, t: 'Mystery-Tüte', s: 'Überraschungs-Mix im Wert von 10 €', ic: 'bag' },
  { id: 'mix5', p: 1000, t: '5 € auf deinen Mix', s: 'Rabatt auf einen Mix ab 15 €', ic: 'sparkle' }
];
const KK_NICKS = ['Sour Queen', 'Chip Chef', 'Mango Max', 'Fizz Fritzi', 'Gummi Gustav', 'Brause Bande', 'Ramune Rudi', 'Peach Paula', 'Cola Kalle', 'Wasabi Willi', 'Bubble Bea', 'Taki Tom'];
const KK_PRIZE = 'Mystery-Tüte im Wert von 25 €';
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
function kkCode() { let c; do { c = 'KK-' + String(1000 + Math.floor(Math.random() * 9000)); } while (S.kk.rw.some((v) => v.id === c)); return c; }

/* Gutschrift bei bestätigter Abholung (aus complete() in 01-core) */
function kkOrder(o) {
  if (!S.kk || S.kk.led.some((e) => e.k === 'order' && e.ref === o.id)) return 0;
  const p = kkPts(o); if (p > 0) { kkAdd(p, 'Abholung ' + o.code, 'order', o.id); S.kk.pop = (S.kk.pop || 0) + p; }
  return p;
}

/* --- Missionen (feste Werte, kein Zufall) --- */
const KK_MIS = [
  { id: 'first', t: 'Erste Abholung', s: 'Hol deine erste Bestellung ab.', p: 50, per: 'once', ic: 'bag', g: (D) => [Math.min(1, D.filter((o) => kkPts(o) > 0).length), 1] },
  { id: 'avatar', t: 'Profilbild setzen', s: 'Foto oder Sticker im Profil wählen.', p: 20, per: 'once', ic: 'camera', g: () => [avData() ? 1 : 0, 1] },
  { id: 'favs', t: '3 Favoriten merken', s: 'Tipp aufs Herz bei Produkten, die du magst.', p: 15, per: 'once', ic: 'heart', g: () => [Math.min(3, S.favs.length), 3] },
  { id: 'new', t: 'Neue Sorte probieren', s: 'Diese Woche etwas abholen, das du noch nie hattest.', p: 30, per: 'week', ic: 'sparkle', g: (D) => {
    const wk = kkWeek(), seen = new Set(); let hit = 0;
    D.slice().sort((a, b) => kkDoneT(a) - kkDoneT(b)).forEach((o) => { const ids = o.lines.filter((l) => !l.ex).map((l) => l.id); if (kkWeek(kkDoneT(o)) === wk && ids.some((id) => !seen.has(id))) hit = 1; ids.forEach((id) => seen.add(id)); });
    return [hit, 1];
  } },
  { id: 'three', t: '3 Abholungen im Monat', s: 'Dreimal in diesem Monat abholen.', p: 50, per: 'month', ic: 'repeat', g: () => [Math.min(3, kkMonthDone()), 3] }
];
const kkMisKey = (m) => m.id + ':' + (m.per === 'once' ? 'x' : m.per === 'week' ? kkWeek() : kkMonth());
function kkMisBonus(p) { return kkTier().t[0] === 'bronze' ? p : Math.round(p * 1.1); }

/* Prüft Missionen und fällige Ziehungen; schreibt nur, wenn sich etwas ändert */
function kkCheck(quiet) {
  if (!S.kk) return false;
  const D = kkMine(), got = [];
  KK_MIS.forEach((m) => { const k = kkMisKey(m); if (S.kk.miss[k]) return; const [a, b] = m.g(D); if (a >= b) { const p = kkMisBonus(m.p); S.kk.miss[k] = Date.now(); kkAdd(p, 'Mission · ' + m.t, 'mission', k); got.push([m.t, p]); } });
  Object.keys(S.kk.draws).filter((k) => k < kkMonth() && !S.kk.draws[k].res).forEach((k) => kkReveal(k));
  if (!got.length) return false;
  const sum = got.reduce((a, g) => a + g[1], 0); S.kk.pop = (S.kk.pop || 0) + sum; save();
  if (!quiet) toast('+' + sum + ' Kronkorken · Mission ' + got.map((g) => '„' + g[0] + '“').join(', '), 'star');
  return true;
}

/* --- Prämien --- */
function kkRedeem(id) {
  const r = KK_REW.find((x) => x.id === id); if (!r) return;
  const b = kkBal(); if (b < r.p) { toast('Noch ' + (r.p - b) + ' Kronkorken bis „' + r.t + '“.', 'info'); return; }
  const code = kkCode(); S.kk.rw.unshift({ id: code, r: r.id, t: Date.now(), st: 'open', title: r.t });
  kkAdd(-r.p, 'Eingelöst · ' + r.t, 'redeem', code); commit('club');
  toast(r.t + ' eingelöst · Code ' + code, 'gift', { label: 'Rückgängig', fn: () => kkBack(code) });
}
function kkBack(code) {
  const v = S.kk.rw.find((x) => x.id === code && x.st === 'open'); if (!v) return;
  const e = S.kk.led.find((x) => x.ref === code && x.k === 'redeem'); v.st = 'back';
  if (e) kkAdd(-e.p, 'Zurückgegeben · ' + v.title, 'refund', code);
  commit('club'); toast(v.title + ' zurückgegeben · Kronkorken gutgeschrieben', 'refresh');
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

/* --- Grafik: Kronkorken mit 21 Zacken --- */
let kkSvgN = 0;
function capSVG(cls = '') {
  const id = 'kkg' + (++kkSvgN), P = [];
  for (let i = 0; i < 42; i++) { const a = i / 42 * Math.PI * 2, r = i % 2 ? 43 : 48.5; P.push((50 + r * Math.cos(a)).toFixed(1) + ',' + (50 + r * Math.sin(a)).toFixed(1)); }
  return `<svg class="cap ${cls}" viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="${id}" cx="34%" cy="28%" r="78%"><stop offset="0" stop-color="#FFF1B0"/><stop offset=".42" stop-color="#F5BE16"/><stop offset="1" stop-color="#A86A00"/></radialGradient></defs>`
    + `<polygon points="${P.join(' ')}" fill="url(#${id})" stroke="#7A4C00" stroke-width="1.4" stroke-linejoin="round"/><circle cx="50" cy="50" r="35" fill="#D91E3A" stroke="#FFF8EC" stroke-width="3.5"/>`
    + `<circle cx="50" cy="50" r="28.5" fill="none" stroke="rgba(255,248,236,.4)" stroke-width="1.4" stroke-dasharray="2.2 3"/><path d="M50 33l4.9 10 11 1.6-8 7.8 1.9 11L50 58.2 40.2 63.4l1.9-11-8-7.8 11-1.6z" fill="#FFDC45" stroke="#7A1020" stroke-width="1.2" stroke-linejoin="round"/>`
    + `<ellipse cx="38" cy="30" rx="12" ry="5" fill="rgba(255,255,255,.28)" transform="rotate(-28 38 30)"/></svg>`;
}

/* --- Darstellung: Navigation --- */
function renderKKNav() {
  const b = $('#kkBtn'); if (!b || !S.kk) return;
  if (!b.firstChild) b.innerHTML = capSVG('nav-cap') + '<b class="kk-n" id="kkN"></b>';
  $('#kkN').textContent = kkBal() > 9999 ? '9k+' : String(kkBal());
  const pop = S.kk.pop || 0;
  if (pop > 0) { S.kk.pop = 0; save(); if (!RM()) { b.classList.remove('kk-pop'); void b.offsetWidth; b.classList.add('kk-pop'); const f = document.createElement('span'); f.className = 'kk-fly'; f.textContent = '+' + pop; b.appendChild(f); setTimeout(() => f.remove(), 1300); } }
}

/* --- Darstellung: Kronkorken-Seite --- */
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
function renderKK() {
  const B = $('#kkBody'); if (!B || !S.kk) return;
  const bal = kkBal(), nx = kkNext(), T = kkTier(), mk = kkMonth(), me = kkMyRow(mk), tab = S.ui.kkTab || 'rew';
  const prevR = nx ? (KK_REW.filter((r) => r.p <= bal).slice(-1)[0] || { p: 0 }).p : 0, ringF = nx ? (bal - prevR) / (nx.p - prevR) : 1;
  const C = 2 * Math.PI * 54;
  const hero = `<section class="kk-hero">
    <div class="kk-coin"><svg class="kk-ring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,248,236,.14)" stroke-width="7"/><circle cx="60" cy="60" r="54" fill="none" stroke="#FFDC45" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(C * Math.max(0, Math.min(1, ringF))).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 60 60)"/></svg>${capSVG('hero-cap')}</div>
    <div class="kk-bal"><small>Dein Guthaben</small><b class="d" id="kkBal" data-v="0">0</b><span>Kronkorken</span>
      <p class="kk-next">${nx ? `Noch <b>${nx.p - bal}</b> bis „${esc(nx.t)}“` : 'Alle Prämien freigeschaltet. Stark!'}</p></div>
    <div class="kk-tier" style="--tc:${T.t[3]}"><span class="kk-tp">${ICON.crown}${T.t[1]}</span><div class="kk-tb"><i style="width:${(T.f * 100).toFixed(0)}%"></i></div><small>${T.nx ? `${T.nx[2] - T.y} bis ${T.nx[1]} · ${esc(KK_TIER_PERK[T.nx[0]])}` : 'Höchste Stufe · ' + esc(KK_TIER_PERK.platin)}</small></div>
    <div class="kk-stats"><div><b>${kkMonthPts(mk)}</b><small>diesen Monat</small></div><div><b>${me ? '#' + me.rank : '–'}</b><small>Bestenliste</small></div><div><b>${me ? kkLose(me, mk) : 0}</b><small>Lose ${KK_MON[+mk.slice(5) - 1]}</small></div></div>
  </section>`;
  const tabs = [['rew', 'Prämien', 'gift'], ['mis', 'Missionen', 'sparkle'], ['top', 'Bestenliste', 'trophy'], ['log', 'Verlauf', 'clock']];
  const seg = `<div class="kk-seg" role="tablist" aria-label="Kronkorken-Bereiche">${tabs.map(([k, l, ic]) => `<button type="button" role="tab" aria-selected="${tab === k}" data-kktab="${k}">${ICON[ic]}<span>${l}</span></button>`).join('')}</div>`;
  let body = '';
  if (tab === 'rew') {
    const open = S.kk.rw.filter((v) => v.st === 'open');
    body = `<div class="kk-rew">${KK_REW.map((r, i) => { const ok = bal >= r.p; return `<article class="kk-r${ok ? ' ok' : ''}" style="--i:${i}"><i>${ICON[r.ic]}</i><b>${esc(r.t)}</b><small>${esc(r.s)}</small><div class="kk-rb"><i style="width:${Math.min(100, bal / r.p * 100).toFixed(0)}%"></i></div><button type="button" class="btn btn-sm ${ok ? 'btn-y' : 'btn-g'}" data-kkr="${r.id}" ${ok ? '' : 'aria-disabled="true"'}>${capSVG('mini-cap')}${r.p}${ok ? ' · Einlösen' : ''}</button></article>`; }).join('')}</div>
      ${open.length ? `<section class="card kk-codes"><h2>Deine Codes <small>an der Kasse zeigen</small></h2>${open.map((v) => `<div class="kk-code"><code>${esc(v.id)}</code><span><b>${esc(v.title)}</b><small>${new Date(v.t).toLocaleDateString('de-DE')}${v.r === 'win' || v.r === 'top' ? ' · Gewinn' : ''}</small></span>${v.r === 'win' || v.r === 'top' ? '' : `<button type="button" class="btn btn-sm btn-g" data-kkback="${esc(v.id)}">Zurückgeben</button>`}</div>`).join('')}<p class="kk-note">Demo: Codes werden nur auf diesem Gerät gespeichert und noch nicht automatisch in der Bestellung verrechnet.</p></section>` : ''}`;
  } else if (tab === 'mis') {
    const D = kkMine();
    body = `<div class="kk-mis">${KK_MIS.map((m, i) => { const [a, b] = m.g(D), done = !!S.kk.miss[kkMisKey(m)]; return `<article class="kk-m${done ? ' done' : ''}" style="--i:${i}"><i>${done ? ICON.check : ICON[m.ic]}</i><span><b>${esc(m.t)}</b><small>${esc(m.s)}</small><span class="kk-mb"><i style="width:${(a / b * 100).toFixed(0)}%"></i></span></span><em>${done ? 'erledigt' : '+' + kkMisBonus(m.p)}<small>${m.per === 'week' ? 'pro Woche' : m.per === 'month' ? 'pro Monat' : 'einmalig'}</small></em></article>`; }).join('')}</div>
      <p class="kk-note">Missionen werden automatisch gutgeschrieben. Vape-Artikel zählen bei keiner Mission.</p>`;
  } else if (tab === 'top') {
    const rows = kkBoard(mk), top3 = rows.slice(0, 3), d = S.kk.draws[mk], res = d && d.res;
    const podium = `<div class="kk-pod">${[top3[1], top3[0], top3[2]].map((r, i) => r ? `<div class="kk-p p${[2, 1, 3][i]}${r.me ? ' me' : ''}">${[2, 1, 3][i] === 1 ? `<span class="kk-crown">${ICON.crown}</span>` : ''}${kkAvHTML(r)}<b>${esc(r.n)}</b><small>${r.p}</small><span class="kk-step">${[2, 1, 3][i]}</span></div>` : '').join('')}</div>`;
    const list = `<ol class="kk-list" start="4">${rows.slice(3, 15).map((r) => `<li class="${r.me ? 'me' : ''}"><span class="kk-rk">${r.rank}</span>${kkAvHTML(r)}<b>${esc(r.n)}${r.me ? ' <em>du</em>' : ''}</b><span class="kk-lp">${r.p}</span></li>`).join('')}</ol>`;
    const mine = me ? (() => { const ab = rows[me.rank - 2]; return `<div class="kk-mine">${avHTML('av-sm')}<span><b>Du: Platz ${me.rank}</b><small>${ab ? (ab.p - me.p + 1) + ' Kronkorken bis Platz ' + ab.rank : 'Du führst!'}</small></span><button type="button" class="btn btn-sm btn-g" data-kkout>Austreten</button></div>`; })()
      : `<form class="kk-join" id="kkJoin"><b>Mitmachen in der Bestenliste</b><small>Nur mit Spitznamen. Dein echter Name wird nie angezeigt. Austreten jederzeit.</small><div><label class="sr" for="kkNick">Spitzname</label><input class="inp" id="kkNick" maxlength="16" autocomplete="nickname" placeholder="Dein Spitzname" value="${esc(S.kk.nick || '')}"><button class="btn btn-p btn-sm" type="submit">Mitmachen</button></div></form>`;
    const draw = `<section class="kk-draw"><div class="kk-dh"><span class="eb">Monats-Ziehung · ${kkMonthName(mk)}</span><b class="d">${esc(KK_PRIZE)}</b><small>${res ? 'Gezogen' : 'Ziehung in ' + kkMonthLeft()}</small></div>
      <ul class="kk-rules"><li>Automatisch dabei: alle in der Bestenliste mit mindestens 1 Abholung im Monat.</li><li>1 Los + 1 je 100 Kronkorken im Monat, höchstens 5. Platz 1 gewinnt zusätzlich fest.</li><li>Ohne Kauf: 1 Gratis-Los pro Monat.</li></ul>
      <div class="kk-dact">${S.kk.opt ? (me && kkMonthDone(mk) ? `<span class="kk-in">${ICON.check}Du bist mit ${kkLose(me, mk)} Los${kkLose(me, mk) > 1 ? 'en' : ''} dabei</span>` : S.kk.free[mk] ? `<span class="kk-in">${ICON.check}Gratis-Los gesichert</span>` : '<button type="button" class="btn btn-sm btn-y" data-kkfree>Gratis-Los ohne Kauf sichern</button>') : '<span class="kk-in off">Erst in der Bestenliste mitmachen</span>'}<button type="button" class="link" data-kkterms>Teilnahmebedingungen</button></div>
      <div class="kk-fair"><b>${ICON.lock}Fair und nachprüfbar</b><small>Vorab veröffentlichter Fingerabdruck (SHA-256) des geheimen Zufallswerts:</small><code id="kkHash">${d ? esc(d.hash || 'nicht verfügbar') : '…'}</code>
        ${res ? `<div class="kk-res"><span>${ICON.trophy}<b>Gewinn: ${esc(kkWho(res.w))}</b></span><small>Platz 1: ${esc(kkWho(res.top))} · ${res.n} Lose${res.demo ? ' · Demo-Ziehung' : ''}</small><small>Offengelegter Zufallswert: <code>${esc(d.seed)}</code></small><button type="button" class="btn btn-sm btn-k" data-kkverify>Ziehung prüfen</button><span id="kkVer" class="kk-ver" aria-live="polite"></span></div>`
        : '<button type="button" class="btn btn-sm btn-g" data-kkdraw>Demo: Ziehung jetzt auslösen</button>'}</div>
      <p class="kk-note">Demo: Mitspielende sind Beispieldaten, es findet keine echte Verlosung statt. Im Echtbetrieb hält ein Server den Zufallswert bis zur Ziehung geheim.</p></section>`;
    body = `<div class="kk-top"><div class="kk-th"><b>Bestenliste ${kkMonthName(mk)}</b><small>Runde endet in ${kkMonthLeft()} · Demodaten</small></div>${podium}${mine}${list}</div>${draw}`;
    if (!d) kkDrawEnsure(mk).then(() => { if (S.ui.kkTab === 'top' && $('#kkHash')) $('#kkHash').textContent = S.kk.draws[mk].hash || 'nicht verfügbar'; });
  } else {
    const L = S.kk.led.slice().sort((a, b) => b.t - a.t).slice(0, 40);
    body = `<section class="card kk-log"><h2>Verlauf <small>${S.kk.led.length} Buchungen</small></h2>${L.length ? L.map((e) => `<div class="kk-le"><i class="${e.p < 0 ? 'neg' : ''}">${ICON[e.k === 'order' ? 'bag' : e.k === 'mission' ? 'sparkle' : e.k === 'redeem' ? 'gift' : e.k === 'refund' ? 'refresh' : 'star']}</i><span><b>${esc(e.why)}</b><small>${new Date(e.t).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</small></span><em class="${e.p < 0 ? 'neg' : ''}">${e.p > 0 ? '+' : ''}${e.p}</em></div>`).join('') : '<p class="kk-note">Noch keine Buchungen.</p>'}</section>`;
  }
  const how = `<section class="kk-how"><h3>So funktioniert’s</h3><div><span>${ICON.bag}<b>Abholen</b><small>1 € = ${KK_PER_EURO} Kronkorken, gutgeschrieben nach der Abholung</small></span><span>${ICON.sparkle}<b>Missionen</b><small>Extra-Kronkorken für kleine Aufgaben</small></span><span>${ICON.gift}<b>Einlösen</b><small>Code an der Kasse zeigen</small></span></div><p class="kk-note">Vape-Artikel und Pfand bringen keine Kronkorken. Demo: Punkte werden nur auf diesem Gerät gespeichert.</p></section>`;
  B.innerHTML = hero + seg + `<div class="kk-panel" role="tabpanel">${body}</div>` + how;
  countUp($('#kkBal'), bal);
}

/* --- Startseite: Kronkorken- und Bestenliste-Kacheln, Neuheiten, So geht’s --- */
/* H3 · Startseiten-Karten: Reihenfolge nach Nutzen, als reine Regel (im Selbsttest mit 5 Zuständen geprüft).
   x = { tk: aktive Abholung, rw: 'ready' | 'near' | 'prog', promo: laufende Aktionen, again: letzte Bestellung wieder verfügbar, xmas, pwa }
   1 Abholung · 2 Prämie bereit (oder nur noch 1 Stempel) · 3 Aktionen · Saison · 4 Kategorien · 5 Nochmal · Stempel-Fortschritt · 6 Neu & beliebt · App · 7 Mix, Kronkorken, So geht’s, Standort */
function homeOrder(x) {
  const hot = x.rw === 'ready' || x.rw === 'near';
  return [x.tk && 'tk', hot && 'rw', x.promo && 'promo', x.xmas && 'xmas', 'cats', x.again && 'again', !hot && 'rw', 'rail', x.pwa && 'pwa', 'mix', 'kk', 'how', 'loc'].filter(Boolean);
}
/* „Nochmal wie letztes Mal“: letzte abgeholte Bestellung, nur aktive, verfügbare Produkte. Vapes aus der eigenen Bestellung
   bleiben drin, wenn die Altersangabe bestätigt ist – ohne Produktbild, nur als „18+“-Hinweis (keine Werbung auf der Startseite) */
function againOf() {
  const o = myOrders().filter((x) => x.status === 'done').sort((a, b) => b.createdAt - a.createdAt)[0]; if (!o) return null;
  const L = o.lines.map((l) => ({ l, p: prod(l.id) })).filter(({ p }) => p && p.active && (!p.adult || S.ui.adult) && avail(p.id) > 0).map(({ l, p }) => ({ id: p.id, qty: Math.min(l.qty, avail(p.id)), p }));
  return L.length ? { o, L } : null;
}
const HM_CATS = ['drinks', 'candy', 'snacks', 'japan', 'usa', 'sour', 'spicy', 'new'];
function renderHomeMore() {
  const el = $('#homeMore'); if (!el || !S.kk) return;
  const bal = kkBal(), nx = kkNext(), mk = kkMonth(), rows = kkBoard(mk), me0 = rows.find((r) => r.me), act = activeTicket(), rs = reservedMap();
  const left = (p) => Math.max(0, p.stock - (rs[p.id] || 0)), ok = (p) => !p.adult && p.category !== 'vape';
  const news = promoLive().filter((p) => p.isNew && left(p) > 0);
  const pool = (news.length >= 3 ? news : news.concat(promoLive().filter((p) => !p.isNew && p.isFeatured && left(p) > 0))).filter(ok).slice(0, 8);
  const promos = promoLive().filter((p) => p.promo && ok(p)).slice(0, 3), ag = againOf(), m = me(), req = S.settings.stampsReq, v = openVoucher();
  const xm = XMAS.card(), pw = PWA.card(), stL = Math.max(0, req - m.stamps);
  const C = {
    tk: () => `<div class="hm-card hm-tk glow" data-gl="2"><span class="tk-holo" aria-hidden="true"></span><span class="tk-main"><h2 class="eb">Deine Abholung · ${STATUS[act.status]}</h2><b class="d hm-code">${esc(act.code)}</b><small>${esc(act.pickup.label)} Uhr${pickupAt(act) ? ` · <time data-cd="${pickupAt(act)}">${inMin(pickupAt(act))}</time>` : ''}</small></span><span class="hm-act"><button class="btn btn-sm btn-y" type="button" data-ticket="${act.id}">Code zeigen</button>${hereBtn(act)}</span><i class="tk-prog" data-prog="${act.id}" style="--p:${tkProg(act).toFixed(3)}" aria-hidden="true"></i></div>`,
    rw: () => { const C2 = 2 * Math.PI * 19, f = Math.min(1, m.stamps / req); return v || !stL
      ? `<button type="button" class="hm-card hm-rw ready glow l1 g-gold" data-gl="1" data-rw-open><span class="hm-ring" aria-hidden="true">${ICON.gift}</span><span><span class="eb">Club · Prämie</span><b>Dein Gratis-Snack ist bereit</b><small>Bis ${eur(S.settings.rewardMax)} · bei der nächsten Abholung</small></span><span class="hm-go">Aussuchen ${ICON.arrow}</span></button>`
      : `<button type="button" class="hm-card hm-rw" data-go="club"><span class="hm-ring" role="img" aria-label="${m.stamps} von ${req} Stempeln"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle class="on" cx="22" cy="22" r="19" stroke-dasharray="${(C2 * f).toFixed(1)} ${C2.toFixed(1)}"/></svg><b>${m.stamps}<small>/${req}</small></b></span><span><span class="eb">Club · Stempel</span><b>${m.stamps} von ${req} Stempeln</b><small>Noch ${stL} bis zum Gratis-Snack · 1 Stempel ab ${eur(S.settings.stampMin)} Abholung</small></span></button>`; },
    promo: () => `<section class="hm-sec"><div class="hm-h"><h2 class="eb">Aktionen</h2></div><div class="promo-ban" id="promoBan" data-noswipe>${promos.map((p, k) => `<button type="button" data-open="${p.id}">${k ? '' : '<span class="gl-s" aria-hidden="true"></span>'}<i>−${p.promo.pct} %</i><b>${esc(p.name)}</b><small>${eur(p.priceInCents)} statt ${eur(p.list)} · bis ${new Date(p.promo.to + 'T12:00:00Z').toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', timeZone: 'UTC' })}</small></button>`).join('')}</div></section>`,
    xmas: () => xm, pwa: () => pw,
    cats: () => `<section class="hm-sec"><div class="hm-h"><h2 class="eb">Stöbern</h2><button type="button" class="link" data-go="shop">Alle Produkte</button></div><div class="hm-cats">${HM_CATS.map((id) => CATS3.find((c) => c.id === id)).map((c) => [c, promoLive().filter((p) => c.test(p) && left(p) > 0).length]).filter(([, n]) => n).map(([c, n], k) => `<button type="button" class="s-cat" data-hcat="${c.id}" style="--c:${c.bg};--k:${Math.min(k, 7)}"><i>${c.svg}</i><b>${esc(c.label)}</b><small>${n} verfügbar</small></button>`).join('')}</div></section>`,
    again: () => { const n = ag.L.reduce((a, x) => a + x.qty, 0), sum = ag.L.reduce((a, x) => a + x.qty * x.p.priceInCents, 0); return `<div class="hm-card hm-again"><h2 class="eb">Nochmal wie letztes Mal</h2><span class="hm-arts" aria-hidden="true">${ag.L.filter((x) => !x.p.adult).slice(0, 4).map((x) => `<span style="background:${x.p.color}">${ART.product(x.p, { plain: true })}</span>`).join('')}</span><small>${n} ${n === 1 ? 'Produkt' : 'Produkte'} · ${eur(sum)}${ag.L.length < ag.o.lines.length ? ' · nur was gerade da ist' : ''}${(() => { const a = ag.L.filter((x) => x.p.adult).reduce((s, x) => s + x.qty, 0); return a ? ` · inkl. ${a}× 18+ (Ausweis bei Abholung)` : ''; })()}</small><button class="btn btn-sm btn-p" type="button" data-again="${ag.o.id}">${ICON.bag || ''}In die Tüte</button></div>`; },
    rail: () => `<section class="hm-sec"><div class="hm-h"><h2 class="eb">Neu &amp; beliebt</h2><span class="rail-n"><button type="button" class="rail-b glow l1" data-rail="-1" aria-label="Neu &amp; beliebt zurückblättern">${ICON.arrow}</button><button type="button" class="rail-b glow l1" data-rail="1" aria-label="Neu &amp; beliebt weiterblättern">${ICON.arrow}</button></span><button type="button" class="link" data-go="shop">Alle ansehen</button></div>
      <div class="hm-rail" data-noswipe>${pool.map((p) => { const n = left(p); return `<button type="button" class="hm-p" data-open="${p.id}"><span class="hm-art" style="background:${p.color}">${artDeco(p, { plain: true })}${n <= 5 ? `<em class="hm-low">noch ${n} da</em>` : ''}</span><b>${esc(p.name)}</b><small>${eur(p.priceInCents)} · +${Math.floor(p.priceInCents * KK_PER_EURO / 100)} ${capSVG('mini-cap')}</small></button>`; }).join('')}</div></section>`,
    mix: () => `<button type="button" class="hm-card hm-mix" data-go="mix"><span class="eb">Mix Studio</span><b>Lass dir eine Tüte packen</b><small>Geschmack und Budget wählen – wir schlagen den Mix vor.</small><span class="hm-go">Mix starten ${ICON.arrow}</span></button>`,
    kk: () => `<div class="hm-grid">
      <button type="button" class="hm-card hm-kk" data-go="punkte"><span class="hm-cap">${capSVG()}</span><span class="eb">Kronkorken</span><b class="d">${bal.toLocaleString('de-DE')}</b><small>${nx ? 'Noch ' + (nx.p - bal) + ' bis „' + esc(nx.t) + '“' : 'Alle Prämien frei'}</small><span class="hm-go">Prämien ansehen ${ICON.arrow}</span></button>
      <button type="button" class="hm-card hm-top" data-go="punkte" data-kktab-go="top"><span class="eb">${ICON.trophy}Bestenliste ${KK_MON[+mk.slice(5) - 1]}</span><ol>${rows.slice(0, 3).map((r) => `<li${r.me ? ' class="me"' : ''}><span>${r.rank}</span>${esc(r.n)}<em>${r.p}</em></li>`).join('')}</ol><small>${me0 ? 'Du: Platz ' + me0.rank : 'Mitmachen & gewinnen'} · Ziehung in ${kkMonthLeft()}</small><span class="hm-go">${esc(KK_PRIZE)} ${ICON.arrow}</span></button></div>`,
    how: () => `<section class="hm-sec hm-how"><h2 class="eb">So funktioniert Click &amp; Collect</h2><ol><li><b>1</b><span><strong>Auswählen</strong><small>Shop oder eigener Mix</small></span></li><li><b>2</b><span><strong>Abholzeit wählen</strong><small>Wir packen deine Tüte</small></span></li><li><b>3</b><span><strong>Code zeigen</strong><small>Bezahlen, mitnehmen, Kronkorken sammeln</small></span></li></ol></section>`,
    loc: () => `<button type="button" class="hm-card hm-loc" data-open-loc><span class="eb">${ICON.pin}Standort &amp; Infos</span><b>${esc(S.settings.name)}</b><small>${esc(S.settings.address)} · ${esc(S.settings.hours)} (vorläufig)</small><span class="hm-go">Details ${ICON.arrow}</span></button>`
  };
  const order = homeOrder({ tk: !!act, rw: v || !stL ? 'ready' : stL === 1 ? 'near' : 'prog', promo: promos.length > 0, again: !!ag, xmas: !!xm, pwa: !!pw });
  el.dataset.order = order.join(' ');
  el.innerHTML = order.map((k) => C[k]()).join('');
  hmReveal(el); mainLight(); hmOnce(el); railNav(el);
}
/* W4 · Einmal-Momente beim ersten Sichtbarwerden: Kategorie-Icons hüpfen gestaffelt; Aktionsbanner-Glanz nur 1× je Sitzung. Nie bei „Weniger Bewegung“. */
let hmOnceIO = null;
function hmOnce(el) {
  if (RM() || document.documentElement.classList.contains('q-rm') || !('IntersectionObserver' in window)) return;
  if (!hmOnceIO) hmOnceIO = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const t = e.target; hmOnceIO.unobserve(t);
    if (t.classList.contains('hm-cats')) { hmOnce.cats = 1; t.classList.add('pop'); setTimeout(() => t.classList.remove('pop'), 700); }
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

/* W5 · Mini-Tüte über der Navigation (nur Startseite): „2 Artikel · 5,98 € · Reservieren“.
   Ein Tipp öffnet direkt die Bestätigung, wenn Zeit (früheste freie) und Name vorausgefüllt werden können – sonst den Schritt Abholung.
   Ziel: Reservieren ab Produktdetail in 3 Tipps (H7: 5). */
function renderMiniBag() {
  const el = $('#miniBag'); if (!el) return; const n = cartCount();
  if (!n) { el.hidden = true; el.dataset.sig = ''; return; }
  const t = totals(), html = `<span class="mb-ic">${ICON.bag}<i>${n}</i></span><span class="mb-t"><b>${n} Artikel</b><small>${eur(t.total)}</small></span><span class="mb-go">Reservieren${ICON.arrow}</span>`;
  if (el.dataset.sig !== html) { el.innerHTML = html; el.dataset.sig = html; }
  el.hidden = false;
}
function miniBagGo() {
  const D = [dayInfo(0), dayInfo(1)]; if (!D[CO.day].slots.length && D[1].slots.length) CO.day = 1;
  if (CO.time && !D[CO.day].slots.includes(CO.time)) CO.time = null;
  if (!CO.time) CO.time = D[CO.day].slots[0] || null; if (!CO.name) CO.name = meName();
  openCart(CO.time && String(CO.name || '').trim() ? 3 : 2);
}
/* W1 · Hauptlicht (Wow-Karte): genau EIN Element der Startseite trägt Stufe 3 – der erste zutreffende Rang.
   1 Abholung bereit → Abholkarte (grün, einziger Dauerpuls) · 2 Abholung heute → „Code zeigen“ · 3 Tüte gefüllt → Mini-Tüte
   4 Prämie bereit → Club-Karte (gold) · 5 sonst → „Jetzt entdecken“. Alle anderen Kandidaten fallen auf ihre Grundstufe (data-gl). */
const pickToday = (o) => !!(o && o.pickup && o.pickup.date === berlin().date); /* Ladenzeit Berlin, nicht Gerätezeit */
/* W3 · Fortschritt bis zur Abholzeit (0–1, aus Bestellzeit und echter Abholzeit; bereit = 1) */
function tkProg(o) { if (!o) return 0; if (o.status === 'ready') return 1; const a = o.createdAt || (o.history && o.history[0] && o.history[0].t) || Date.now(), z = pickupAt(o); return z > a ? clamp((Date.now() - a) / (z - a), 0, .96) : 0; }
/* W3 · Ticket-Leiste im Hero: „Code zeigen“ ohne Scrollen (H7: 376/0/384 px) – ein Tipp öffnet den Code */
function heroTicket(act) {
  const el = $('#heroTk'), loc = $('.home-foot .home-loc'); if (!el) return '';
  const html = act ? `<span class="htk-l"><small>${act.status === 'ready' ? 'Abholbereit' : 'Deine Abholung · ' + STATUS[act.status]}</small><b class="d">${esc(act.code)}</b></span><span class="htk-r">${act.status === 'ready' ? 'Jetzt abholen' : esc(act.pickup.label) + ' Uhr'}<em>Code zeigen${ICON.arrow}</em></span>` : '';
  if (el.dataset.sig !== html) { el.innerHTML = html; el.dataset.sig = html; }
  el.hidden = !act; if (loc) loc.hidden = !!act; el.dataset.ticket = act ? act.id : ''; el.classList.toggle('ready', !!act && act.status === 'ready');
  return html;
}
let tkSeen = '';
function mainLight() {
  const pg = $('#pg-entdecken'); if (!pg) return null;
  const act = activeTicket(), tk = $('.hm-tk', pg), ready = !!(act && act.status === 'ready');
  heroTicket(act); renderMiniBag(); const htk = act ? $('#heroTk') : null;
  /* W3 · Statuswechsel auf „bereit“: genau 1 Ansage und 1 Vibration (nur wenn die Seite sichtbar ist) */
  const k = act ? act.id + ':' + act.status : '';
  if (ready && tkSeen && tkSeen.split(':')[0] === act.id && tkSeen !== k && !document.hidden) { buzz([40, 60, 40]); announce('Deine Abholung ' + act.code + ' ist abholbereit. Zeig den Code im Laden.'); }
  tkSeen = k;
  if (htk) { htk.classList.toggle('g-g', ready); htk.classList.toggle('g-y', !ready); htk.classList.toggle('pulse', ready); }
  const main = [ready && (htk || tk), pickToday(act) && (htk || $('.hm-tk [data-ticket]', pg)), cartCount() > 0 && $('#miniBag:not([hidden])'), $('.hm-rw.ready', pg), $('.home-cta .btn-p', pg)].find(Boolean) || null;
  $$('[data-gl]').forEach((e) => { const m = e === main; e.classList.toggle('l3', m); e.classList.toggle('l1', !m && e.dataset.gl === '1'); });
  if (tk) { tk.classList.toggle('g-g', ready); tk.classList.toggle('pulse', ready && !htk); }
  /* W6 · Ist das Hauptlicht ein anderes Element im ersten Bild (Ticket-Leiste, Mini-Tüte), tritt „Jetzt entdecken“ als Umriss zurück */
  const cta = $('.home-cta .btn-p', pg); if (cta) cta.classList.toggle('sec', !!main && main !== cta && (main === htk || main.id === 'miniBag'));
  glowWatch();
  return main;
}
/* Endlos-Animationen nur im Bild: außerhalb pausiert (.gl-off) */
let glIO = null;
function glowWatch() {
  if (!('IntersectionObserver' in window)) return;
  if (!glIO) glIO = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('gl-off', !e.isIntersecting)));
  glIO.disconnect(); $$('.glow.pulse, #swipeHint, #homeMore > *, #homeMore .hm-cap').forEach((e) => glIO.observe(e)); /* W4: auch Wisch-Hinweis und Karten (Winter, Kronkorken …) ruhen außerhalb des Bildes */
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
  if ((b = c('[data-kkback]'))) { kkBack(b.dataset.kkback); return true; }
  if (c('[data-kkout]')) { S.kk.opt = false; commit('club'); toast('Du bist aus der Bestenliste ausgetreten.', 'info'); return true; }
  if (c('[data-kkfree]')) { S.kk.free[kkMonth()] = true; commit('club'); toast('Gratis-Los für ' + KK_MON[+kkMonth().slice(5) - 1] + ' gesichert', 'check'); return true; }
  if (c('[data-kkdraw]')) { kkReveal(kkMonth(), true).then((r) => { toast(r && r.w && r.w.startsWith('du:') ? 'Glückwunsch! Du hast gewonnen.' : 'Ziehung erfolgt · Gewinn: ' + kkWho(r && r.w), r && r.w && r.w.startsWith('du:') ? 'gift' : 'star'); }); return true; }
  if (c('[data-kkverify]')) { kkVerify(kkMonth()).then((v) => { const o = $('#kkVer'); if (!o) return; o.className = 'kk-ver ' + (v && v.hash && v.pick ? 'ok' : 'bad'); o.textContent = !v ? 'Keine Ziehung.' : v.hash === null ? 'Prüfung in diesem Browser nicht verfügbar.' : v.hash && v.pick ? '✓ Fingerabdruck passt und Gewinn ergibt sich aus dem Zufallswert.' : '✗ Prüfung fehlgeschlagen.'; }); return true; }
  if (c('[data-kkterms]')) { confirmDlg({ title: 'Teilnahmebedingungen (Entwurf)', html: `<p><b>Veranstalter:</b> Sömmerda Drinks (Demo). <b>Zeitraum:</b> jeweils ein Kalendermonat. <b>Preis:</b> ${esc(KK_PRIZE)}, ohne Alkohol, Tabak oder Nikotin.</p><p><b>Teilnahme:</b> ab 16 Jahren, nur mit Einwilligung in die Bestenliste. Automatisch mit mindestens einer Abholung im Monat oder kostenlos über das Gratis-Los.</p><p><b>Ermittlung:</b> Losziehung mit vorab veröffentlichtem SHA-256-Fingerabdruck. Platz 1 der Bestenliste erhält zusätzlich einen festen Preis. Benachrichtigung in der App, Einlösung innerhalb von 30 Tagen.</p><p class="cfm-small">Demo-Entwurf, vor dem Echtbetrieb rechtlich prüfen lassen.</p>`, actions: [{ k: 'y', label: 'Verstanden', cls: 'btn-k' }] }); return true; }
  return false;
}
function kkSubmit(e) {
  if (e.target.id !== 'kkJoin') return false;
  e.preventDefault(); const v = String($('#kkNick').value || '').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);
  if (v.length < 2) { toast('Bitte einen Spitznamen mit mindestens 2 Zeichen wählen.', 'info'); return true; }
  if (KK_NICKS.some((n) => n.toLowerCase() === v.toLowerCase())) { toast('Dieser Spitzname ist schon vergeben. Probier einen anderen.', 'info'); return true; }
  S.kk.nick = v; S.kk.opt = true; commit('club'); toast('Willkommen in der Bestenliste, ' + v + '!', 'trophy'); return true;
}
