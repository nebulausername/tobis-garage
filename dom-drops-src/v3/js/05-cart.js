/* ==========================================================================
   WARENKORB · Checkout in 3 Schritten · Abholkarte · Favoriten · Standort
   ========================================================================== */
const CO = { step: 1, day: 0, time: null, name: '', order: null, busy: false };
function openCart(step, orderId) {
  CO.step = step || 1; if (orderId) CO.order = orderId; CO.busy = false;
  renderCart(); openDlg($('#dlgCart'));
}
function lineHTML(l, o = {}) {
  const p = prod(l.id) || base(l.id); if (!p) return '';
  if (o.reward) return `<div class="li reward-li"><span class="li-art" style="background:${p.color}">${ART.product(p, { plain: true })}<i class="rw-tag" aria-hidden="true">${SPARK4}</i></span><span class="li-t"><b>${esc(p.name)}</b><span class="rw-rows"><span>Regulär <s>${eur(p.priceInCents)}</s></span><span class="rw-minus">Club-Prämie −${eur(p.priceInCents)}</span><span class="rw-end">Endpreis 0,00 €</span></span></span><span class="li-act"><button class="mini-b" type="button" data-rw-open aria-label="Prämie ändern">${ICON.edit || ICON.refresh}</button><button class="mini-b" type="button" data-rw="${p.id}" aria-label="Prämie aus der Tüte nehmen">${ICON.x}</button></span></div>`;
  const av = avail(p.id);
  return `<div class="li"><span class="li-art" style="background:${p.color}">${ART.product(p, { plain: true })}</span><span class="li-t"><b>${esc(p.name)}</b><small>${eur(p.priceInCents)}${p.depositInCents ? ' + ' + eur(p.depositInCents) + ' Pfand' : ''} · ${eur(p.priceInCents * l.qty)}</small></span>
    <span class="li-act"><span class="qty" role="group" aria-label="Menge ${esc(p.name)}"><button type="button" data-dec="${p.id}" aria-label="${l.qty > 1 ? 'Eins weniger' : 'Entfernen:'} ${esc(p.name)}">${l.qty > 1 ? ICON.minus : ICON.trash}</button><output aria-live="polite" data-qid="${p.id}"><span class="rn">${l.qty}</span></output><button type="button" data-inc="${p.id}" aria-label="Eins mehr ${esc(p.name)}"${l.qty >= av ? ' disabled' : ''}>${ICON.plus}</button></span></span></div>`;
}
function totHTML(t) {
  return `<div class="tot"><div><span>Warenwert</span><span>${eur(t.sub)}</span></div>
    <div class="${t.discount ? 'neg' : ''}"><span>Abholrabatt ${t.pct} %${t.discount ? '' : ' <small>(ab ' + eur(t.threshold) + ')</small>'}</span><span>${t.discount ? '− ' + eur(t.discount) : '—'}</span></div>
    <div><span>Pfand <small>(nicht rabattiert)</small></span><span>${eur(t.dep)}</span></div>
    ${t.ex ? `<div class="exline"><span>davon Vape 18+ <small>(ohne Rabatt &amp; Stempel)</small></span><span>${eur(t.ex)}</span></div>` : ''}
    ${t.rw ? `<div class="rwline"><span>Club-Prämie <small>(${esc(t.rw.name)}, zählt nicht zum Rabatt)</small></span><span>0,00 €</span></div>` : ''}
    <div class="grand"><span>Endbetrag <small>· vor Ort zahlen</small></span><span>${eur(t.total)}</span></div></div>`;
}
/* nach dem Rendern: Mengen rollen, Fortschritt weich, Rabatt-Freischaltung einmal feiern */
function cartMotion(t) {
  const q = {}; $$('#cartBody output[data-qid]').forEach((o) => { const id = o.dataset.qid, v = int(o.textContent); q[id] = v; const old = CO.lastQ && CO.lastQ[id]; if (old !== undefined && old !== v && !RM()) { const sp = o.querySelector('.rn'); if (sp) sp.animate([{ transform: 'translate3d(0,' + (v > old ? 80 : -80) + '%,0)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.22,1,.36,1)' }); } });
  CO.lastQ = q;
  const bar = $('#cartProg .prog-bar i'), pc = t.threshold ? Math.min(100, (t.sub - (t.ex || 0)) / t.threshold * 100) : 100;
  if (bar && CO.lastPc !== undefined && Math.abs(CO.lastPc - pc) > .5 && !RM()) bar.animate([{ width: CO.lastPc.toFixed(1) + '%' }, { width: pc.toFixed(1) + '%' }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
  CO.lastPc = pc;
  if (CO.lastDisc === 0 && t.discount > 0 && $('#cartProg')) { const pr = $('#cartProg'); pr.classList.add('unlock'); sparks(pr, 8); announce('Abholrabatt freigeschaltet: Du sparst ' + eur(t.discount) + '.'); }
  CO.lastDisc = t.discount;
}
function progHTML(t) {
  const [a, b] = progMsg(t), pc = t.threshold ? Math.min(100, (t.sub - (t.ex || 0)) / t.threshold * 100) : 100;
  return `<div class="prog${t.discount ? ' ok' : ''}" id="cartProg"><p>${esc(a)}${b ? '<small>' + esc(b) + '</small>' : ''}</p><div class="prog-bar" aria-hidden="true"><i style="width:${pc.toFixed(1)}%"></i></div></div>`;
}
/* „Passt dazu“: feste Regeln statt Black Box. Getränk ↔ Snack/Süßes ergänzen, sonst gleicher Geschmack.
   Nie Vape-Produkte (promoLive filtert sie), nur verfügbare, nichts aus der Tüte. */
const PAIR = { drinks: ['snacks', 'candy'], snacks: ['drinks'], candy: ['drinks'] };
function pairUp(L, n = 2) {
  const inCart = new Set(L.map((l) => l.id)), items = L.map((l) => prod(l.id)).filter((p) => p && !p.adult); if (!items.length) return [];
  const cats = new Set(items.map((p) => p.category)), tags = new Set(items.flatMap((p) => p.tags || []));
  const want = new Set([...cats].flatMap((k) => PAIR[k] || []).filter((k) => !cats.has(k)));
  const TL = { sour: 'Sauer', spicy: 'Scharf', sweet: 'Süß', fruity: 'Fruchtig', salty: 'Salzig', crunchy: 'Knusprig' };
  return promoLive().filter((p) => !inCart.has(p.id) && avail(p.id) > 0).map((p) => {
    const sh = (p.tags || []).filter((x) => tags.has(x)), comp = want.has(p.category);
    const sc = (comp ? 3 : 0) + sh.length + (p.isNew ? .5 : 0);
    const why = comp ? { drinks: 'Ein Drink zum Snack', snacks: 'Was Salziges zum Drink', candy: 'Was Süßes zum Drink' }[p.category] : sh.length ? (TL[sh[0]] || sh[0]) + ' wie in deiner Tüte' : '';
    return { p, sc, why };
  }).filter((x) => x.why && x.sc > 0).sort((a, b) => b.sc - a.sc || a.p.priceInCents - b.p.priceInCents).slice(0, n);
}
function pairHTML(L) {
  const P = pairUp(L); if (!P.length) return '';
  return `<section class="pair" aria-label="Passt dazu"><h3>Passt dazu</h3>${P.map(({ p, why }) => `<div class="pair-i"><button type="button" class="li-art" data-open="${p.id}" style="background:${p.color}"><span class="sr">${esc(p.name)} ansehen</span>${artDeco(p, { plain: true })}</button><span><b>${esc(p.name)}</b><small>${esc(why)} · ${eur(p.priceInCents)}</small></span><button class="btn btn-sm btn-y" type="button" data-add="${p.id}" aria-label="${esc(p.name)} in die Tüte">${ICON.plus}</button></div>`).join('')}</section>`;
}
function renderCart() {
  const dlg = $('#dlgCart'); if (!dlg) return;
  const st = $('#steps'); st.hidden = CO.step === 4;
  $$('#steps li').forEach((li, i) => { li.classList.toggle('on', i < CO.step); if (i === CO.step - 1) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
  const L = cartLines(), t = totals(), rw = S.reward ? prod(S.reward) : null, n = t.items + (rw ? 1 : 0);
  $('#cartTitle').innerHTML = ['Deine Tüte', 'Abholung', 'Bestätigung', 'Abholkarte'][CO.step - 1] + (CO.step < 4 ? `<span class="cart-cnt">${n} ${n === 1 ? 'Artikel' : 'Artikel'}</span>` : '');
  const body = $('#cartBody'), foot = $('#cartFoot');
  if (CO.step > 1 && CO.step < 4 && !L.length && !rw) CO.step = 1;
  if (CO.step === 1) {
    if (!L.length && !rw) {
      const last = myOrders().find((o) => o.status === 'done');
      body.innerHTML = `<div class="cart-empty"><div class="bv" id="emptyBag"></div><h3>Deine Tüte ist noch leer.</h3><p class="muted">Candy, Drinks und Snacks aus aller Welt – oder lass dir im Mix Studio eine Tüte packen.</p>${last ? `<button class="btn btn-sm" type="button" data-reorder="${last.id}">${ICON.refresh}${esc(last.code)} erneut bestellen</button>` : ''}</div>`;
      renderBag($('#emptyBag'), []);
      foot.innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><button class="btn btn-g" type="button" data-go="mix" style="border:2px solid var(--ink)">Mix erstellen</button><button class="btn btn-p" type="button" data-go="shop">Zum Shop</button></div>';
      return;
    }
    body.innerHTML = `<div class="cart-top"><div class="bv" id="cartBag"></div>${progHTML(t)}</div>
      <div class="lines">${L.map((l) => lineHTML(l)).join('')}${rw ? lineHTML({ id: rw.id, qty: 1 }, { reward: true }) : ''}</div>
      <div class="cart-tools"><span class="muted" style="font-size:.86rem">${n} Artikel</span><button class="link" type="button" data-clear>Tüte leeren</button></div>
      ${(() => { const k = kkPts({ totals: t }); return k > 0 ? `<p class="kk-pv">${capSVG()}<span>Für diese Tüte gibt’s <b>+${k} Kronkorken</b>, sobald du sie abholst.</span></p>` : ''; })()}
      ${pairHTML(L)}
      ${cartAdult() ? '<p class="adult adult-cart">' + ICON.info + '<span><b>Ausweis mitbringen.</b> Vape-Produkte gibt’s nur ab 18 nach Ausweiskontrolle bei Abholung. Kein Abholrabatt, keine Stempel darauf.</span></p>' : ''}
      ${rewardState().full && !rw ? `<div class="prog ok rw-hint" style="margin-top:10px"><p>Dein Gratis-Snack ist bereit!<small>Er kommt als eigene Position kostenlos in diese Bestellung.</small></p><button class="btn btn-sm btn-y" type="button" data-rw-open>${ICON.gift}Prämie wählen</button></div>` : ''}`;
    renderBag($('#cartBag'), L.concat(rw ? [{ id: rw.id, qty: 1 }] : []), { anim: false });
    foot.innerHTML = totHTML(Object.assign({}, t, { rw })) + `<button class="btn btn-p btn-wide" type="button" data-step="2" style="margin-top:10px">Weiter zur Abholung</button>`;
    cartMotion(t);
  } else if (CO.step === 2) {
    const D = [dayInfo(0), dayInfo(1)];
    if (!D[CO.day].slots.length && D[1].slots.length) CO.day = 1;
    if (CO.time && !D[CO.day].slots.includes(CO.time)) CO.time = null;
    /* H3: früheste freie Zeit vorausgewählt (änderbar) – Reservieren in 4 Tipps */
    if (!CO.time) CO.time = D[CO.day].slots[0] || null;
    if (!CO.name) CO.name = meName();
    const set = S.settings;
    body.innerHTML = `<div class="co-sec"><h3>Abholort</h3><div class="store-card"><i>${ICON.store}</i><div><b>${esc(set.name)}</b><small>${esc(set.address)}</small></div><button class="link" type="button" data-open-loc style="margin-left:auto">Details</button></div></div>
      <div class="co-sec"><h3>Tag</h3><div class="days" role="radiogroup" aria-label="Abholtag">${D.map((d, i) => `<button type="button" class="day" role="radio" data-day="${i}" aria-checked="${CO.day === i}"${d.slots.length ? '' : ' disabled'}>${d.name}<small>${esc(d.label)}${d.closed ? ' · geschlossen' : d.slots.length ? '' : ' · keine Zeiten mehr'}</small></button>`).join('')}</div></div>
      <div class="co-sec"><h3>Uhrzeit</h3>${D[CO.day].slots.length ? `<div class="slots" role="radiogroup" aria-label="Abholzeit">${D[CO.day].slots.map((s) => `<button type="button" class="slot" role="radio" data-slot="${s}" aria-checked="${CO.time === s}">${s}</button>`).join('')}</div>` : '<p class="no-slots">Keine Zeitfenster frei.</p>'}
        <small class="muted">Beispiel-Öffnungszeiten ${esc(set.hours)} · mind. ${set.prep} Min. Vorbereitung</small></div>
      <div class="co-sec"><h3>Name für die Abholung</h3><div class="field"><label class="sr" for="coName">Name</label><input class="inp" id="coName" autocomplete="name" maxlength="60" placeholder="Vorname reicht" value="${esc(CO.name)}"></div></div>`;
    foot.innerHTML = `<div class="tot"><div class="grand" style="border:0;padding:0;margin:0 0 10px"><span>Endbetrag</span><span>${eur(t.total)}</span></div></div><div style="display:grid;grid-template-columns:auto 1fr;gap:10px"><button class="btn btn-g" type="button" data-step="1" aria-label="Zurück zur Tüte">${ICON.arrowL}</button><button class="btn btn-p" type="button" data-step="3" id="toSum"${CO.time && CO.name.trim() ? '' : ' disabled'}>Weiter zur Bestätigung</button></div>`;
  } else if (CO.step === 3) {
    const D = dayInfo(CO.day);
    body.innerHTML = `<div class="co-sec"><h3>Deine Produkte</h3><div class="sum-items">${L.map((l) => `<div><span>${l.qty}× ${esc(l.name)}</span><span>${eur(l.price * l.qty)}</span></div>`).join('')}${rw ? `<div><span>1× ${esc(rw.name)} (Prämie)</span><span>0,00 €</span></div>` : ''}</div></div>
      <div class="co-sec"><h3>Abholung</h3>
        <div class="sum-row"><span>Zeit</span><b>${D.name}, ${esc(D.label)} · ${esc(CO.time)} Uhr</b></div>
        <div class="sum-row"><span>Ort</span><b>${esc(S.settings.name)} · ${esc(S.settings.address)}</b></div>
        <div class="sum-row"><span>Name</span><b>${esc(CO.name)}</b></div>
        ${cartAdult() ? '<div class="sum-row"><span>Ausweis</span><b>Für Vape-Produkte (18+) bei Abholung vorzeigen</b></div>' : ''}
        <div class="sum-row"><span>Bezahlung</span><b>Bei Abholung im Laden</b></div>
        <div class="sum-row"><span>Club</span><b>${t.eligible >= S.settings.stampMin ? '+1 Stempel nach Abholung' : 'Stempel ab ' + eur(S.settings.stampMin) + ' Warenwert'}</b></div></div>
      <p class="err" id="coErr" role="alert"></p>
      <span class="demo-tag">${ICON.info}Demo – es wird nichts gesendet oder bezahlt</span>`;
    foot.innerHTML = totHTML(t) + `<div style="display:grid;grid-template-columns:auto 1fr;gap:10px;margin-top:10px"><button class="btn btn-g" type="button" data-step="2" aria-label="Zurück zur Abholung">${ICON.arrowL}</button><button class="btn btn-p" type="button" id="reserve">Verbindlich reservieren · ${eur(t.total)}</button></div>`;
  } else {
    const o = order(CO.order);
    body.innerHTML = o ? ticketHTML(o) : '<p class="muted">Bestellung nicht gefunden.</p>';
    foot.innerHTML = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><button class="btn" type="button" data-close>Weiter einkaufen</button><button class="btn btn-k" type="button" data-go="profil">Mein Bereich</button></div>`;
  }
}
function ticketHTML(o) {
  const ti = trackIdx(o.status), canc = o.status === 'cancelled';
  const hist = (i) => { const map = [['new'], ['preparing'], ['ready'], ['done']][i]; const h = o.history.find((x) => map.includes(x.s)); return h ? new Date(h.t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) : ''; };
  return `<div class="ticket">
    <div class="ticket-top"><span class="stars">${ART.SP}</span><span class="k">Dein Abholcode</span><span class="ticket-code">${esc(o.code)}</span><span style="font-weight:700">${esc(o.name)} · <span class="status-pill s-${o.status}" style="vertical-align:1px">${STATUS[o.status]}</span></span></div>
    <div class="ticket-body"><div class="ticket-dl">
      <div><span>Abholung</span><b>${esc(o.pickup.label)} Uhr</b>${OPEN.includes(o.status) && pickupAt(o) ? `<small class="tk-cd"><time data-cd="${pickupAt(o)}">${inMin(pickupAt(o))}</time></small>` : ''}</div>
      <div><span>Betrag (vor Ort zahlen)</span><b>${eur(o.totals.total)}</b></div>
      <div><span>Abholort</span><b>${esc(S.settings.name)}<br>${esc(S.settings.address)}</b></div>
      <div><span>Produkte</span><b>${o.totals.items + (o.reward ? 1 : 0)}${o.reward ? ' · inkl. Prämie' : ''}</b></div></div>
      <div class="qr">${QR.svg('SD DEMO ' + o.code, 'QR-Code mit Abholcode ' + o.code)}<small>Demo-QR · ${esc(o.code)}</small></div></div>
    <div class="ticket-cut" aria-hidden="true"></div>
    <ol class="track${canc ? ' cancel' : ''}" style="margin-top:16px">${TRACK.map((s, i) => `<li class="${!canc && (i < ti || o.status === 'done') ? 'done' : ''}${!canc && i === ti && o.status !== 'done' ? ' cur' : ''}">${s}<small>${hist(i) ? hist(i) + ' Uhr' : ''}</small></li>`).join('')}${canc ? '<li class="cur">Storniert</li>' : ''}</ol>
    <div class="ticket-act">${hereBtn(o)}${['new', 'accepted', 'preparing'].includes(o.status) && o.cust === S.me ? `<button class="btn btn-sm btn-g" type="button" data-ocancel="${o.id}">Stornieren</button>` : ''}${o.status === 'done' || canc ? `<button class="btn btn-sm" type="button" data-reorder="${o.id}">${ICON.refresh}Erneut bestellen</button>` : ''}</div>
  </div>`;
}
function doReserve(btn) {
  if (CO.busy) return; CO.busy = true; btn.classList.add('busy'); btn.disabled = true;
  const D = dayInfo(CO.day);
  setTimeout(() => {
    try {
      if (!D.slots.includes(CO.time)) throw new Error('slot');
      const o = placeOrder({ lines: S.cart, reward: S.reward, pickup: { date: D.date, time: CO.time, label: D.name + ' ' + CO.time }, name: CO.name.trim() || meName() });
      S.cart = []; S.reward = null; CO.order = o.id; CO.step = 4; commit('cart', 'orders', 'club');
      renderCart(); celebrate('order', btn);
    } catch (e) {
      const m = String(e.message);
      const why = m === 'slot' ? 'Dieses Zeitfenster ist inzwischen vorbei. Bitte wähle ein neues.' : m.startsWith('stock') ? 'Ein Produkt ist nicht mehr in der gewünschten Menge verfügbar – die Tüte wurde angepasst.' : m === 'empty' ? 'Deine Tüte ist leer.' : m === 'voucher' ? 'Die gewählte Prämie ist gerade weg. Wähl eine andere oder reservier ohne.' : m.startsWith('inactive') ? 'Ein Produkt gibt es gerade nicht. Nimm es aus der Tüte und reservier erneut.' : 'Reservieren hat nicht geklappt. Prüf deine Tüte und versuch es noch einmal.';
      if (m.startsWith('stock')) { const id = m.split(':')[1]; setQty(id, avail(id)); }
      CO.busy = false; btn.classList.remove('busy'); btn.disabled = false;
      if (m === 'slot') { CO.step = 2; CO.time = null; renderCart(); }
      const err = $('#coErr'); if (err) err.textContent = why; toast(why, 'info');
    }
  }, RM() ? 0 : 450);
}
async function customerCancel(id) {
  const o = order(id); if (!o) return;
  const k = await confirmDlg({ title: 'Abholung stornieren?', html: `<p>${esc(o.code)} wird storniert, die reservierten Produkte gehen zurück ins Regal.</p>`, actions: [{ k: 'yes', label: 'Ja, stornieren', cls: 'btn-p' }, { k: 'no', label: 'Behalten', cls: 'btn-g' }] });
  if (k !== 'yes') return;
  const r = setStatus(id, 'cancelled', o.name + ' (Kunde)');
  if (r.ok) { commit('orders', 'cart'); toast('Abholung ' + o.code + ' storniert.', 'info'); } else toast('Diese Abholung ist schon abgeschlossen oder storniert – da ist nichts mehr zu tun.', 'info');
}

/* ---------- Favoriten ---------- */
function renderFav() {
  const list = S.favs.map(prod).filter((p) => p && p.active);
  $('#favBody').innerHTML = list.length ? `<div class="lines">${list.map((p) => `<div class="li"><span class="li-art" style="background:${p.color}">${ART.product(p, { plain: true })}</span><button class="li-t" type="button" data-open="${p.id}" style="text-align:left"><b>${esc(p.name)}</b><small>${eur(p.priceInCents)} · ${avail(p.id) > 0 ? 'verfügbar' : 'ausverkauft'}</small></button><span class="li-act"><button class="mini-b" type="button" data-fav="${p.id}" aria-label="${esc(p.name)} aus Favoriten entfernen">${ICON.trash}</button><button class="mini-b" type="button" data-add="${p.id}" aria-label="${esc(p.name)} in die Tüte" style="background:var(--ink);color:var(--cream)"${avail(p.id) > 0 ? '' : ' disabled'}>${ICON.plus}</button></span></div>`).join('')}</div>` : '<div class="emp">Noch keine Favoriten – tippe im Shop auf das Herz.<button class="btn btn-sm btn-p" type="button" data-go="shop">Zum Shop</button></div>';
  $('#favFoot').innerHTML = list.length ? '<button class="btn btn-p btn-wide" type="button" id="favAll">Alle in die Tüte</button>' : '';
}

/* ---------- Standort ---------- */
function renderLoc() {
  const set = S.settings;
  $('#locBody').innerHTML = `<div class="map"><svg viewBox="0 0 480 400" role="img" aria-label="Illustration: Sömmerda Drinks, Abholung im Laden"><rect width="480" height="400" fill="#FFF8EC"/>
    <path d="M0 300C80 290 120 330 200 320S330 270 480 300V400H0Z" fill="#BDF5D0"/>
    <g stroke="#220E18" stroke-width="2.4"><rect x="120" y="140" width="240" height="170" rx="14" fill="#FFD9E6"/><path d="M104 152L240 84L376 152Z" fill="#D91E3A" stroke-linejoin="round"/>
    <rect x="150" y="238" width="64" height="72" rx="8" fill="#FFF8EC"/><rect x="246" y="240" width="88" height="50" rx="8" fill="#BFE3FF"/></g>
    <rect x="146" y="190" width="188" height="34" rx="9" fill="#220E18"/>
    <text x="240" y="215" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="20" fill="#FFF8EC" letter-spacing="1.4">SÖMMERDA DRINKS</text>
    <circle cx="204" cy="276" r="4" fill="#220E18"/>
    <text x="240" y="352" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="15" fill="#220E18" opacity=".7" letter-spacing="1.4">ADRESSE FOLGT</text></svg><span class="pin">${PIN}</span></div>
    <div class="facts">
      <div class="store-card"><i>${ICON.pin}</i><div><b>${esc(set.name)}</b><small>${esc(set.address)}</small></div></div>
      <p class="adult">Adresse und Öffnungszeiten sind noch nicht bestätigt. Darum gibt es hier noch keinen Routen-Link.</p>
      <div class="store-card"><i>${ICON.clock}</i><div><b>${esc(set.hours)}</b><small>Beispiel-Öffnungszeiten · Abholung ${hm(set.open)}–${hm(set.close)} Uhr</small></div></div>
      <p class="adult">Vape-Produkte (nur ab 18) werden ausschließlich bei Abholung nach Ausweiskontrolle ausgegeben.</p>
    </div>`;
}

/* ==========================================================================
   LIQUID-ANMELDUNG · aus v2 übernommen, lokal, ohne Server
   ========================================================================== */
const Liq = (() => {
  const N = 36, X = new Float32Array(N), V = new Float32Array(N);
  let raf = 0, swT = -1e9, dir = 1, running = false, last = 0, acc = 0, inner = 1, innerT = 1;
  const path = () => $('#liqPath'), gloss = () => $('#liqGloss');
  function relax(i, l, r, forcing, dt) { const lap = l + r - 2 * X[i]; const force = forcing - 70 * X[i] + 210 * lap; V[i] += (force - 10.5 * V[i]) * dt; X[i] += V[i] * dt; }
  function step(t, dt) {
    const k = t - swT, push = k >= 0 && k < 900 ? -dir * 1500 * Math.pow(Math.sin(Math.PI * k / 900), 2) : 0;
    for (let i = 0; i < N; i++) { const y = i / (N - 1), prof = Math.sin(Math.PI * y); const breathe = 26 * Math.sin(t / 900 + y * 5.2) + 14 * Math.sin(t / 1400 - y * 8.3); relax(i, i ? X[i - 1] : 0, i < N - 1 ? X[i + 1] : 0, push * prof + breathe * prof, dt); }
    X[0] = X[N - 1] = 0;
  }
  function smooth(pts) { let d = ''; for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; d += 'Q' + pts[i][0].toFixed(2) + ' ' + pts[i][1].toFixed(2) + ' ' + mx.toFixed(2) + ' ' + my.toFixed(2); } const e = pts[pts.length - 1]; return d + 'L' + e[0].toFixed(2) + ' ' + e[1].toFixed(2); }
  function drawDesk() {
    let sum = 0; for (let i = 0; i < N; i++) sum += Math.abs(V[i]);
    const moving = Math.min(1, sum / 400); inner += (innerT - inner) * .08;
    const wL = Math.max(moving, inner > 0 ? inner : 0), wR = Math.max(moving, inner < 0 ? -inner : 0), R = [], L = [];
    for (let i = 0; i < N; i++) { const y = i / (N - 1) * 100, s = Math.sin(Math.PI * y / 100), Sv = Math.sin(y / 100 * Math.PI * 2) * 3.2 * s; R.push([120 + (X[i] / 4.5) * wR + Sv * Math.max(0, -inner), y]); L.push([20 + (X[i] / 4.5) * wL + Sv * Math.max(0, inner), y]); }
    let d = 'M' + R[0][0].toFixed(2) + ' 0' + smooth(R); const Lr = L.slice().reverse(); d += 'L' + Lr[0][0].toFixed(2) + ' 100' + smooth(Lr) + 'Z';
    path().setAttribute('d', d); gloss().setAttribute('d', 'M20 0H120V46C92 58 52 30 20 44Z');
  }
  function drawMob(b) {
    const pts = [], t = performance.now();
    for (let i = 0; i < N; i++) { const x = 140 - i / (N - 1) * 140; pts.push([x, b + X[i] / 6 + Math.sin(x / 140 * Math.PI * 2.2 + t / 1500) * 3.4]); }
    path().setAttribute('d', 'M0 0H140V' + pts[0][1].toFixed(2) + smooth(pts) + 'Z');
    gloss().setAttribute('d', 'M0 0H140V' + (b * .5).toFixed(1) + 'C100 ' + (b * .72).toFixed(1) + ' 40 ' + (b * .32).toFixed(1) + ' 0 ' + (b * .56).toFixed(1) + 'Z');
  }
  function frame(t) {
    const svg = $('#liqSvg'); if (!svg) return;
    if (!last) last = t; acc += Math.min(64, t - last); last = t;
    while (acc >= 1000 / 120) { step(t - acc, 1 / 120); acc -= 1000 / 120; }
    if (desk()) drawDesk(); else { const H = svg.getBoundingClientRect().height || 1; drawMob(Math.max(50, (H - 18) / H * 100)); }
    if (running && !RM()) raf = requestAnimationFrame(frame);
  }
  return {
    start() { innerT = inner = $('#authShell').dataset.mode === 'reg' ? -1 : 1; running = true; last = 0; cancelAnimationFrame(raf); if (RM()) { X.fill(0); frame(performance.now()); } else raf = requestAnimationFrame(frame); },
    stop() { running = false; cancelAnimationFrame(raf); },
    kick(d) { dir = d; swT = performance.now(); innerT = $('#authShell').dataset.mode === 'reg' ? -1 : 1; if (RM()) { inner = innerT; frame(performance.now()); } },
    redraw() { frame(performance.now()); }
  };
})();
function flood(mid) {
  const svg = $('#flood'), p = $('#floodPath');
  if (RM() || !svg) { mid(); return; }
  svg.classList.add('on');
  const D1 = 520, D2 = 600, t0 = performance.now(), ease = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  let swapped = false;
  const wave = (y, a, t, rev) => { const pts = []; for (let i = 0; i <= 20; i++) { const x = i * 5; pts.push('L' + x + ' ' + (y + Math.sin(x / 100 * Math.PI * 2 + t / 120) * a + Math.sin(x / 100 * Math.PI) * a * .8).toFixed(2)); } return (rev ? pts.reverse() : pts).join(''); };
  (function stp(now) {
    const k = now - t0;
    if (k < D1) p.setAttribute('d', 'M0 100' + wave(112 - ease(k / D1) * 130, 7, k, false) + 'L100 100Z');
    else if (k < D1 + D2) { if (!swapped) { swapped = true; mid(); } p.setAttribute('d', 'M0 0L100 0' + wave(118 - ease((k - D1) / D2) * 136, -7, k, true) + 'Z'); }
    else { svg.classList.remove('on'); p.setAttribute('d', ''); return; }
    requestAnimationFrame(stp);
  })(t0);
}
const MHEAD = { login: ['Schon dabei?', 'Schön, dich zu sehen.'], reg: ['Neu hier?', 'Ab in den Club.'] };
let afterAuth = null;
function applyMode(m) {
  const sh = $('#authShell'); sh.dataset.mode = m;
  $$('.auth-pane', sh).forEach((p) => (p.inert = p.dataset.pane !== m));
  $$('.liq-copy', sh).forEach((c) => (c.inert = c.dataset.for !== m));
  $('#mKick').textContent = MHEAD[m][0]; $('#mHead').textContent = MHEAD[m][1];
  $('#liErr').textContent = ''; $('#rgErr').textContent = ''; const ps = $('.auth-panes', sh); if (ps) ps.scrollTop = 0;
}
function setMode(m) {
  const sh = $('#authShell'); if (sh.dataset.mode === m) return;
  const focusNext = () => { if (fine()) setTimeout(() => { const i = $(`.auth-pane[data-pane="${m}"] input`); if (i) i.focus({ preventScroll: true }); }, desk() ? 520 : 80); };
  if (desk()) { applyMode(m); Liq.kick(m === 'login' ? 1 : -1); focusNext(); } else flood(() => { applyMode(m); Liq.kick(1); focusNext(); });
}
function openAuth(mode, then) {
  afterAuth = then || null; applyMode(mode || 'login'); openDlg($('#dlgAuth')); Liq.start();
  if (fine()) setTimeout(() => { const i = $(`.auth-pane[data-pane="${mode || 'login'}"] input`); if (i) i.focus({ preventScroll: true }); }, 60);
}
async function hash(pw, salt) {
  try { if (crypto && crypto.subtle) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pw)); return 'sha256:' + Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join(''); } } catch (e) { /* Fallback */ }
  let h = 2166136261; const s = salt + ':' + pw; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return 'fnv:' + (h >>> 0).toString(16);
}
function fail(errEl, btn, msg, field) {
  errEl.textContent = msg; if (btn && !RM()) { btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake'); }
  $$('[aria-invalid]', errEl.closest('form')).forEach((x) => x.removeAttribute('aria-invalid'));
  if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
}
const busyBtn = (b, v) => { b.disabled = v; b.classList.toggle('busy', v); };
async function doLogin(e) {
  e.preventDefault(); const err = $('#liErr'), b = e.target.querySelector('[type=submit]'); err.textContent = '';
  const mail = $('#liMail').value.trim().toLowerCase(), pw = $('#liPw').value;
  if (!MAIL.test(mail)) return fail(err, b, 'Bitte deine E-Mail-Adresse eingeben.', $('#liMail'));
  if (!pw) return fail(err, b, 'Bitte dein Passwort eingeben.', $('#liPw'));
  busyBtn(b, true);
  const u = S.users.find((x) => x.email === mail), ok = u && (await hash(pw, u.salt)) === u.hash;
  await new Promise((r) => setTimeout(r, 350)); busyBtn(b, false);
  if (!ok) return fail(err, b, 'E-Mail oder Passwort stimmt nicht. Noch kein Konto? Registriere dich in 30 Sekunden.', $('#liPw'));
  S.session = u.id; $('#liPw').value = ''; commit('user'); celebrate('login', b, null, first(u.name));
}
async function doReg(e) {
  e.preventDefault(); const err = $('#rgErr'), b = e.target.querySelector('[type=submit]'); err.textContent = '';
  const name = $('#rgName').value.trim(), mail = $('#rgMail').value.trim().toLowerCase(), tel = $('#rgTel').value.trim(), pw = $('#rgPw').value;
  if (name.length < 2) return fail(err, b, 'Bitte deinen Namen eingeben.', $('#rgName'));
  if (!MAIL.test(mail)) return fail(err, b, 'Prüf deine E-Mail-Adresse (z. B. name@beispiel.de).', $('#rgMail'));
  if (tel && !/^\+?[0-9][0-9 ()/.-]{5,19}$/.test(tel)) return fail(err, b, 'Die Handynummer sieht nicht gültig aus (z. B. +49 151 2345678).', $('#rgTel'));
  if (pw.length < 8) return fail(err, b, 'Das Passwort braucht mindestens 8 Zeichen.', $('#rgPw'));
  if (!$('#rgPriv').checked) return fail(err, b, 'Bitte bestätige den Demo-Hinweis.', $('#rgPriv'));
  if (S.users.some((u) => u.email === mail)) return fail(err, b, 'Für diese E-Mail gibt es schon ein Konto. Melde dich einfach an.', $('#rgMail'));
  busyBtn(b, true);
  const salt = Math.random().toString(36).slice(2, 10), u = { id: 'u-' + Date.now().toString(36), name, email: mail, phone: tel, salt, hash: await hash(pw, salt), createdAt: Date.now() };
  await new Promise((r) => setTimeout(r, 400)); busyBtn(b, false);
  S.users.push(u); S.session = u.id; commit('user', 'club');
  $('#rgPw').value = ''; e.target.reset(); pwMeter();
  celebrate('reg', b, null, first(name));
}
async function demoLogin(btn) {
  let u = S.users.find((x) => x.email === 'demo@soemmerda-drinks.example');
  if (!u) { const salt = 'demo'; u = { id: 'u-demo', name: 'Darius', email: 'demo@soemmerda-drinks.example', phone: '', salt, hash: await hash('domdrops-demo', salt), createdAt: Date.now() - 400 * DAY }; S.users.push(u); }
  S.session = u.id; commit('user', 'club'); celebrate('login', btn, null, 'Darius');
}
function pwMeter() {
  const v = $('#rgPw').value; let s = 0;
  if (v.length >= 8) s++; if (v.length >= 12) s++; if (/[a-z]/.test(v) && /[A-Z]/.test(v)) s++; if (/\d/.test(v)) s++; if (/[^A-Za-z0-9]/.test(v)) s++;
  const lv = v.length < 8 ? 0 : s <= 2 ? 1 : s === 3 ? 2 : s === 4 ? 3 : 4;
  const C = ['#D91E3A', '#D91E3A', '#F2A93B', '#7ED957', '#1FB264'], T = [v ? 'Noch zu kurz (mind. 8 Zeichen)' : '', 'Schwach', 'Okay', 'Gut', 'Stark'];
  const bar = $('#pwBar'); bar.style.width = (v ? Math.max(12, lv * 25) : 0) + '%'; bar.style.backgroundColor = C[lv]; $('#pwHint').textContent = T[lv];
}
function confetti(cv) {
  if (RM() || !cv.getContext) return;
  const ctx = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
  cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
  const COL = ['#D91E3A', '#6236E8', '#FFFFFF', '#FFDC45', '#BDF5D0', '#FF5C7A'], P = [], n = Math.min(170, Math.round(W * H / 5200));
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.2, v = 7 + Math.random() * 11; P.push({ x: W / 2 + (Math.random() - .5) * 40, y: H * .42, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 5 + Math.random() * 7, h: 8 + Math.random() * 10, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: COL[i % COL.length], o: 1, s: i % 4 === 0, st: i % 7 === 0 }); }
  const t0 = performance.now();
  (function f(now) {
    const k = now - t0; ctx.clearRect(0, 0, W, H);
    P.forEach((p) => {
      p.vy += .32; p.vx *= .985; p.vy *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr; if (k > 1800) p.o = Math.max(0, p.o - .025);
      ctx.save(); ctx.globalAlpha = p.o; ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
      if (p.st) { ctx.beginPath(); for (let j = 0; j < 8; j++) { const rr = j % 2 ? p.w * .35 : p.w; ctx.lineTo(Math.cos(j * Math.PI / 4) * rr, Math.sin(j * Math.PI / 4) * rr); } ctx.closePath(); ctx.fill(); }
      else if (p.s) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, 7); ctx.fill(); } else ctx.fillRect(-p.w / 2, -p.h / 2 * Math.abs(Math.cos(p.r * 2)), p.w, p.h * Math.abs(Math.cos(p.r * 2)) + 1);
      ctx.restore();
    });
    if (k < 3400) requestAnimationFrame(f); else ctx.clearRect(0, 0, W, H);
  })(t0);
}
let celeT = 0, celeDone = null;
function celebrate(kind, fromEl, next, nm) {
  const c = $('#cele'), host = [$('#dlgCart'), $('#dlgAuth')].find((d) => d.open) || document.body;
  host.appendChild(c);
  const r = fromEl ? fromEl.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
  c.style.setProperty('--cx', ((r.left + r.width / 2) / innerWidth * 100).toFixed(1) + '%'); c.style.setProperty('--cy', ((r.top + r.height / 2) / innerHeight * 100).toFixed(1) + '%');
  const name = nm || meName(), o = order(CO.order), m = me();
  const T = {
    login: ['Erfolgreich angemeldet', 'Willkommen zurück' + (name ? ', ' + name : '') + '!', 'Deine Stempelkarte steht bei ' + m.stamps + ' von ' + S.settings.stampsReq + '.', 'Zu meinem Bereich'],
    reg: ['Konto erstellt', 'Willkommen im Club' + (name ? ', ' + name : '') + '!', 'Ab jetzt sammelst du Stempel – nach ' + S.settings.stampsReq + ' Abholungen gibt’s einen Gratis-Snack.', 'Los geht’s'],
    order: ['Abholung reserviert', 'Deine Tüte wartet!', o ? 'Abholcode ' + o.code + ' · ' + o.pickup.label + ' Uhr. Bezahlt wird im Laden.' : 'Bezahlt wird im Laden.', 'Abholkarte ansehen']
  }[kind];
  $('#celeKick').textContent = T[0]; $('#celeH').textContent = T[1]; $('#celeP').textContent = T[2]; $('#celeGo span').textContent = T[3];
  c.hidden = false; void c.offsetWidth; c.classList.add('on');
  buzz([18, 60, 28]); /* H4: respektiert den Haptik-Schalter */
  if (kind !== 'order' || myOrders().length <= 1) setTimeout(() => confetti($('#celeFx')), RM() ? 0 : 950); /* W5: Konfetti nur bei der ersten Bestellung */
  setTimeout(() => { if (!c.hidden) $('#celeGo').focus({ preventScroll: true }); }, RM() ? 50 : 1500);
  celeDone = () => {
    clearTimeout(celeT); celeDone = null;
    setTimeout(() => { c.classList.remove('on'); c.hidden = true; document.body.appendChild(c); }, 40);
    if (kind === 'order') return;
    const cb = next || afterAuth || (() => Pager.go(4)); afterAuth = null;
    closeDlg($('#dlgAuth')); Liq.stop(); setTimeout(cb, 260);
  };
  celeT = setTimeout(() => celeDone && celeDone(), RM() ? 2600 : (kind === 'order' ? 3000 : 4100));
}
