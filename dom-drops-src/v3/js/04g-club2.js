/* ==========================================================================
   §75 · 2-€-CLUB · Kundenansicht
   „Bei uns gibt’s immer 2 €.“ – 2-€-Münze mit Stempelplätzen, Willkommens-Tickets,
   Gutschein-Tasche mit Ablauf-Ring. Nur Anzeige: Stempel und Gutscheine entstehen
   ausschließlich in complete()/issueVoucher() (01-core.js).
   ========================================================================== */
const ZC_KIND = { card: 'Gratis-Snack · volle Karte', welc: 'Willkommen', cb: 'Comeback', bday: 'Geburtstag', ref: 'Empfehlung', pts: 'Punkte-Rabatt' };
const ZC_ICO = { card: '★', welc: '🎟', cb: '👋', bday: '🎂', ref: '🤝', pts: '◆' };
/* Willkommens-Phase des eigenen Kontos: Besuche bisher < welc */
function zcWelcome(cid = S.me) {
  const st = S.settings; if (!st.welc) return null;
  const n = visitsBefore(cid); return n < st.welc ? { n, of: st.welc } : null;
}
const zcStar = (ro) => Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? ro * .45 : ro, a = -Math.PI / 2 + k * Math.PI / 5; return (r * Math.cos(a)).toFixed(2) + ',' + (r * Math.sin(a)).toFixed(2); }).join(' ');
/* Münze: Scheibe mit Rand, Wert in der Mitte, Stempelplätze im Kreis. shown = sichtbar gefüllte Plätze */
function zcCoin(shown, req, big) {
  const R = 35, sr = Math.min(8.6, R * Math.sin(Math.PI / req) * .78), val = 'SNACK';
  const slots = Array.from({ length: req }, (_, i) => {
    const a = -Math.PI / 2 + i * 2 * Math.PI / req, x = (50 + R * Math.cos(a)).toFixed(2), y = (50 + R * Math.sin(a)).toFixed(2);
    return `<g class="zc-s${i < shown ? ' on' : ''}" data-i="${i}" transform="translate(${x} ${y})"><circle r="${sr.toFixed(2)}"/><polygon class="zc-st" points="${zcStar(sr * .62)}"/></g>`;
  }).join('');
  return `<span class="zc-flip"><span class="zc-face zc-fr"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="zc-rim" cx="50" cy="50" r="48"/><circle class="zc-disc" cx="50" cy="50" r="44"/><circle class="zc-in" cx="50" cy="50" r="24"/><text class="zc-v" x="50" y="${big ? 58.5 : 58}" text-anchor="middle">${esc(val)}</text>${slots}</svg></span>
    <span class="zc-face zc-bk" aria-hidden="true"><svg viewBox="0 0 100 100"><circle class="zc-rim" cx="50" cy="50" r="48"/><circle class="zc-disc" cx="50" cy="50" r="44"/><text class="zc-v zc-v2" x="50" y="52" text-anchor="middle">${esc(val)}</text><text class="zc-bt" x="50" y="68" text-anchor="middle">GRATIS</text></svg></span></span>`;
}
/* Ablauf-Ring: Anteil der Restlaufzeit */
function zcRing(v) {
  const d = vDaysLeft(v); if (d == null) return `<span class="zc-ring inf" role="img" aria-label="ohne Ablaufdatum"><b>∞</b><small>gültig</small></span>`;
  const tot = Math.max(1, Math.round((v.exp - v.at) / DAY)), f = clamp(d / tot, 0, 1), C = 2 * Math.PI * 17;
  return `<span class="zc-ring${d <= 3 ? ' soon' : ''}" role="img" aria-label="noch ${d} ${d === 1 ? 'Tag' : 'Tage'} gültig"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17"/><circle class="on" cx="20" cy="20" r="17" stroke-dasharray="${(C * f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 20 20)"/></svg><b>${d}</b><small>${d === 1 ? 'Tag' : 'Tage'}</small></span>`;
}
function zcTicket(v, k = 0, tgt = false) {
  const lab = v.kind === 'welc' && v.step ? 'Willkommen ' + v.step + '/' + S.settings.welc : ZC_KIND[v.kind] || 'Gutschein';
  return `<button type="button" class="zc-t k-${esc(v.kind || 'card')}"${tgt ? ' id="rwWait"' : ''} data-zc-code="${esc(v.id)}" style="--k:${k}"><span class="zc-tv">${v.kind === 'card' || v.gift ? `<b>GRATIS</b><small>${esc(v.gift ? vName(v).replace('Gratis-', '') : 'Snack')} bis ${eTag(vVal(v))}</small>` : `<b>${eTag(vVal(v))}</b><small>${vMinOf(v) ? 'ab ' + eTag(vMinOf(v)) : 'ohne Minimum'}</small>`}</span><span class="zc-ti"><b><i aria-hidden="true">${ZC_ICO[v.kind] || '★'}</i>${esc(lab)}</b><small>Code ${esc(v.id)} · an der Theke zeigen</small></span>${zcRing(v)}</button>`;
}
/* Gutschein-Tasche: alle gültigen Gutscheine, der bald ablaufende zuerst */
function zcPocket(noCard) {
  const L = validVs(S.me).filter((v) => !noCard || v.kind !== 'card'); if (!L.length) return '';
  /* Ziel der „Später“-Flugbahn aus der Feier (04b): der neueste Karten-Gutschein */
  const nw = L.filter((v) => v.kind === 'card').sort((a, b) => b.at - a.at)[0];
  return `<div class="zc-pk"><p class="zc-pkh"><b>${L.length === 1 ? 'Dein Gutschein' : 'Deine ' + L.length + ' Gutscheine'}</b><small>1 pro Einkauf · Code an der Theke zeigen · nicht für Vapes, Alkohol, Energy-Drinks</small></p><div class="zc-pkl">${L.map((v, k) => zcTicket(v, k, nw === v)).join('')}</div></div>`;
}
function zcWelcHTML(w) {
  const st = S.settings, hi = st.welcHi > 0;
  return `<ol class="zc-wl" aria-label="Willkommen: deine ersten ${w.of} Besuche">${Array.from({ length: w.of }, (_, i) => { const done = i < w.n, now = i === w.n; return `<li class="${done ? 'done' : now ? 'now' : ''}"><span class="zc-wn">${i + 1}/${w.of}</span><b>${done ? '✓ geschafft' : eTag(PROMO_VAL)}</b><small>${done ? 'Gutschein bekommen' : now ? 'beim nächsten Einkauf' : 'fürs Mal danach'}</small></li>`; }).join('')}</ol>
    <p class="zc-wh">${hi ? `Kaufst du für ${eur(st.welcHi)} oder mehr, gibt’s <b>${eTag(PROMO_VAL * 2)}</b> statt ${eTag(PROMO_VAL)}.` : ''} Jeder Gutschein gilt ${st.vDays} Tage.</p>`;
}
/* Haupt-Baustein: Münze + Text (+ Willkommen). o.home = kompakt für die Startseite */
function zcHTML(o = {}) {
  const st = S.settings, m = me(), req = st.stampsReq, n = clamp(m ? m.stamps : 0, 0, req - 1), w = zcWelcome();
  const seen = zcSeen(), anim = !RM() && (seen.s !== n || seen.c !== zcCards());
  const shown = anim ? (zcCards() > seen.c ? Math.min(seen.s, req) : Math.min(seen.s, n)) : n, left = req - n;
  const head = w ? `Willkommen! ${w.n ? 'Besuch ' + (w.n + 1) + ' von ' + w.of : 'Dein Start im Club'}` : left === 1 ? 'Nur noch 1 Stempel bis zum Gratis-Snack' : 'Noch ' + left + ' Stempel bis zum Gratis-Snack';
  const sub = w ? `Jeder Einkauf bringt ${eTag(PROMO_VAL)} fürs nächste Mal – dazu sammelst du Stempel und Punkte.` : `1 Stempel pro Tag ab ${eTag(st.stampMin)} Einkauf · ${req} Stempel = Snack bis ${eTag(st.rewardMax)} gratis`;
  const coin = `<span class="zc-coin${o.home ? '' : ' big'}" data-zc-coin data-n="${n}" data-shown="${shown}" role="img" aria-label="${n} von ${req} Stempeln auf deiner Stempelkarte">${zcCoin(shown, req, !o.home)}</span>`;
  return `<div class="zc${o.home ? ' zc-home' : ''}"><div class="zc-hd">${coin}<div class="zc-tx"><span class="zc-eb">${o.home ? 'Stempelkarte' : 'Stempelkarte · 6 Stempel = Gratis-Snack'.replace('6', req)}</span><b>${esc(head)}</b><small>${sub}</small></div></div>${w && !o.home ? zcWelcHTML(w) : ''}</div>`;
}
/* Startseite: Münze + bester Gutschein */
function zcHomeHTML() {
  const v = openVoucher(), L = validVs(S.me).length, w = zcWelcome();
  return `<section class="hm-card zc-hc${v ? ' has' : ''}" aria-label="Deine Stempelkarte">${zcHTML({ home: true })}
    ${v ? `<div class="zc-hv">${zcTicket(v)}${L > 1 ? `<button type="button" class="link zc-more" data-go="ich">+${L - 1} weitere</button>` : ''}</div>` : w ? `<p class="zc-hw">🎟 <b>Willkommen ${w.n + 1}/${w.of}:</b> Einkaufen, Karte zeigen – ${eTag(PROMO_VAL)} fürs nächste Mal.</p>` : ''}
    ${zcWhy(v)}<button type="button" class="btn btn-sm btn-k zc-go" data-go="ich">Zur Karte ${ICON.arrow}</button></section>`;
}
/* §94 Phase 3 · Gründe für den nächsten Besuch – nur echte Werte, ruhig: kein Countdown, keine Alarmfarbe, kein „nur heute“.
   Höchstens drei Zeilen: heute gestempelt, Comeback-Gutschein (falls er nicht schon oben als Ticket steht), Freitagstermin, Öffnungszeit. */
function zcWhy(shown) {
  const m = me(); if (!m) return '';
  const st = S.settings, req = st.stampsReq, left = Math.max(0, req - m.stamps), L = [];
  const dd = (t) => new Date(t).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'numeric' });
  /* Stand der Karte steht schon in der Überschrift – hier nur, was neu ist: heute schon gestempelt */
  if (left > 0 && stampedToday(m.id)) L.push(['check', 'Heutiger Stempel ist drin', 'Der nächste geht ab deinem nächsten Einkaufstag']);
  const cb = validVs(m.id).find((x) => x.kind === 'cb');
  if (cb && cb !== shown) L.push(['gift', 'Comeback-Gutschein liegt bereit', eTag(vVal(cb)) + ' ab ' + eur(vMinOf(cb)) + (cb.exp ? ' · gültig bis ' + dd(cb.exp) : '')]);
  const dn = MKT() && typeof dtNext === 'function' ? dtNext() : null;
  if (dn) L.push(['cal', 'Fr ' + dtDay(dn.b.d) + ': dein Termin', dn.b.st === 'zugesagt' ? 'zugesagt – wir freuen uns' : dn.b.st === 'neu_waehlen' ? 'bitte neu wählen, wenn es dir passt' : 'angefragt – du bekommst Bescheid']);
  if (L.length < 3) { const s = shopStatus(); L.push(['clock', s.st === 'closed' ? s.txt : 'Heute geöffnet bis ' + hm(st.close), st.address]); }
  return `<div class="zc-why" role="group" aria-labelledby="zcWhyH"><small class="eb" id="zcWhyH">Beim nächsten Besuch</small><ul>${L.slice(0, 3).map(([ic, t, s]) => `<li><i aria-hidden="true">${ICON[ic]}</i><span><b>${esc(t)}</b><small>${esc(s)}</small></span></li>`).join('')}</ul></div>`;
}
/* „Schon gesehen“-Stand für die Stempel-Animation (pro Gerät) */
const zcCards = () => S.vouchers.filter((v) => v.cust === S.me && v.kind === 'card').length;
function zcSeen() { const z = S.ui.zc; return z && Number.isFinite(z.s) && Number.isFinite(z.c) ? z : (S.ui.zc = { s: clamp(me() ? me().stamps : 0, 0, S.settings.stampsReq - 1), c: zcCards() }); }
/* Stempel fliegen ein; volle Karte: Münze dreht sich und zeigt den Gutschein, dann startet die neue Karte */
let zcIO = null, zcBusy = 0;
function zcArm(root) {
  const el = root && root.querySelector('[data-zc-coin]'); if (!el) return;
  const s = zcSeen(), n = int(el.dataset.n), c = zcCards();
  if (s.s === n && s.c === c) return;
  if (RM() || !('IntersectionObserver' in window)) { S.ui.zc = { s: n, c }; save(); return; }
  if (!zcIO) zcIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && e.intersectionRatio > .6) { zcIO.unobserve(e.target); zcPlay(e.target); } }), { threshold: [.6] });
  zcIO.observe(el);
}
function zcPlay(el) {
  if (!el.isConnected) return;
  if (anyOpen() || Date.now() < zcBusy) { setTimeout(() => zcPlay(el), 900); return; }
  const req = S.settings.stampsReq, s = zcSeen(), n = int(el.dataset.n), c = zcCards(), flip = c > s.c, slots = $$('.zc-s', el);
  const step = 300, at = (ms, fn) => setTimeout(fn, ms); let t = 240;
  const fill = (from, to) => { for (let i = from; i < to; i++) { const g = slots[i]; if (!g) continue; at(t, () => { g.classList.add('on', 'fly'); buzz(6); }); t += step; } };
  S.ui.zc = { s: n, c }; save();
  if (flip) {
    fill(Math.min(s.s, req), req);
    at(t + 80, () => { el.classList.add('flip'); buzz([12, 40, 18]); announce('Karte voll! Dein ' + rwG() + ' liegt in deiner Gutschein-Tasche.'); });
    t += 1700;
    at(t, () => { el.classList.remove('flip'); slots.forEach((g) => g.classList.remove('on', 'fly')); });
    t += 420; fill(0, n);
  } else { fill(Math.min(s.s, n), n); if (n > s.s) at(t, () => announce('Neuer Stempel! ' + n + ' von ' + req + '.')); }
  zcBusy = Date.now() + t + 200;
}
/* Code-Ansicht eines Gutscheins (QR + Klartext) */
async function zcCode(id) {
  const v = S.vouchers.find((x) => x.id === id && x.cust === S.me); if (!vOk(v)) { toast('Dieser Gutschein ist nicht mehr gültig.', 'info'); return; }
  const d = vDaysLeft(v);
  await confirmDlg({ title: vName(v), html: `<div class="rw-code rw-code-big">${QR.svg('SD RW ' + v.id, 'Gutschein-Code ' + v.id)}<span><small>An der Theke zeigen</small><b>${esc(v.id)}</b><em>${esc(v.gift ? 'Vorteil · bis ' + eur(vVal(v)) : ZC_KIND[v.kind] || 'Gutschein')} · ${vMinOf(v) ? 'ab ' + eur(vMinOf(v)) + ' Einkauf' : 'kein Mindesteinkauf'}${d != null ? ' · noch ' + d + (d === 1 ? ' Tag' : ' Tage') : ''}</em></span></div><p class="kk-note">1 Gutschein pro Einkauf. Mindesteinkauf ohne Vapes, Alkohol, Energy-Drinks und Pfand. Demo · auf diesem Gerät.</p>`, actions: [{ k: 'n', label: 'Fertig', cls: 'btn-k' }] });
}
/* Einkaufs-Hinweis (Mix Studio, Vorschau): „Noch 3,20 € bis zum 2. Stempel“ */
function zcNextHint(cents) {
  const st = S.settings; if (cents >= st.stampMin) return '1 Stempel drin';
  return 'Noch ' + eur(st.stampMin - Math.max(0, cents)) + ' bis zum Stempel';
}
