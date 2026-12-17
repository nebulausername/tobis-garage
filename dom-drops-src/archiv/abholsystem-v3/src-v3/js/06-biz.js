/* ==========================================================================
   SÖMMERDA DRINKS BUSINESS · Händler-Dashboard (Demo, lokal, ohne Server)
   ========================================================================== */
const Biz = (() => {
  const V = { sel: new Set(), page: 'overview', period: '30', custom: null, cmp: true, ov: null, of: 'open', oq: '', pf: 'all', pq: '', cq: '', cf: 'all', cn: 40, drawer: null, hit: null, pushed: false, draft: null };
  const TITLES = { overview: 'Übersicht', orders: 'Bestellungen', products: 'Produkte & Lager', customers: 'Kundenclub', settings: 'Einstellungen', report: 'Tagesabschluss' };
  const body = () => $('#bizBody');
  const isOpen = () => $('#dlgBiz').open;
  let tT2 = 0;
  let bzAct = null;
  function bzToast(msg, ic = 'check', act) { const t = $('#bzToast'); bzAct = act ? act.fn : null; t.innerHTML = (ICON[ic] || '') + '<span>' + esc(msg) + '</span>' + (act ? '<button type="button" class="t-act" data-bz-undo>' + esc(act.label) + '</button><i class="t-bar"></i>' : ''); t.classList.toggle('has-act', !!act); t.classList.add('on'); clearTimeout(tT2); tT2 = setTimeout(() => { t.classList.remove('on'); bzAct = null; }, act ? 5200 : 2800); }
  const short = (c) => c >= 100000 ? (c / 100000).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' Tsd. €' : eur(c).replace(',00', '');
  const pct = (x) => (x * 100).toLocaleString('de-DE', { maximumFractionDigits: 0 }) + ' %';
  const delta = (a, b) => { if (!b) return '<span class="delta eq">neu</span>'; const d = (a - b) / b; const cls = Math.abs(d) < .005 ? 'eq' : d > 0 ? 'up' : 'dn'; return `<span class="delta ${cls}">${d > 0 ? '▲' : d < 0 ? '▼' : '•'} ${Math.abs(d * 100).toLocaleString('de-DE', { maximumFractionDigits: 1 })} %</span>`; };
  const fmtT = (t) => new Date(t).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const pill = (s) => `<span class="status-pill s-${s}">${STATUS[s]}</span>`;
  const parseEur = (v) => { const s = String(v).trim().replace(/\s|€/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'); if (!/^\d+(\.\d{1,2})?$/.test(s)) return NaN; return Math.round(parseFloat(s) * 100); };
  const eurIn = (c) => (c / 100).toFixed(2).replace('.', ',');

  /* ---------- Öffnen/Schließen mit sauberer History ---------- */
  function open(fromRoute) {
    if (isOpen()) return;
    V.pushed = !fromRoute; if (!fromRoute) history.pushState({ admin: 1 }, '', '#admin');
    V.ov = V.ov || (wide() ? 'table' : 'cards');
    /* Kunden-App liegt komplett verdeckt darunter: vorher ausblenden, dann zählt sie bei Stil/Layout/Malen nicht mit */
    document.documentElement.classList.add('biz-on');
    V.stage = V.page === 'overview'; render(); openDlg($('#dlgBiz')); ric(fcNotify);
    /* Fokus erst nach dem ersten Bild: focus() erzwingt sonst Layout im Öffnen-Task */
    const bb = $('#bizBody'), ae = document.activeElement; bb.setAttribute('tabindex', '-1'); requestAnimationFrame(() => { if (isOpen() && document.activeElement === ae) bb.focus({ preventScroll: true }); });
  }
  function close(fromPop) {
    if (!isOpen()) return;
    closeDrawer(); side(false); $('#bzNotif').hidden = true; cmdClose(true);
    if (!fromPop && V.pushed && location.hash === '#admin') { V.pushed = false; history.back(); return; }
    document.documentElement.classList.remove('biz-on'); closeDlg($('#dlgBiz'));
    if (location.hash === '#admin') history.replaceState({ p: Pager.cur() }, '', '#' + PAGES[Pager.cur()]);
    V.pushed = false;
  }
  function side(on) { $('#bizSide').classList.toggle('open', on); $('#bizScrim').classList.toggle('on', on); $('#bzMenu').setAttribute('aria-expanded', String(on)); }
  function go(p) { V.enter = V.page !== p; V.page = p; V.drawer = null; closeDrawer(); side(false); render(); body().scrollTop = 0; }

  /* ---------- Shell ---------- */
  function chrome() {
    $$('[data-bp]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.bp === V.page)));
    $('#bzTitle').innerHTML = `<span>${TITLES[V.page]}</span>`;
    const openN = S.orders.filter((o) => ['new', 'accepted', 'preparing', 'ready'].includes(o.status)).length, lowN = lowList().length, unread = S.notifs.filter((n) => !n.read).length;
    $('#bzOrdN').textContent = openN; $('#bzOrdN').hidden = !openN;
    $('#bzLowN').textContent = lowN; $('#bzLowN').hidden = !lowN;
    $('#bzBellN').textContent = unread; $('#bzBellN').hidden = !unread;
    $('#bzBell').setAttribute('aria-label', 'Benachrichtigungen' + (unread ? ', ' + unread + ' neu' : ''));
  }
  let stg = 0;
  function render() {
    if (!$('#bzLogo').innerHTML) $('#bzLogo').innerHTML = wordmark({ fg: '#FFF8EC', acc: '#FFDC45', label: 'Sömmerda Drinks Business' }) + '<small>BUSINESS</small>';
    chrome(); stg++;
    /* Beim Öffnen: Übersicht in Etappen – erst das Gerüst (sofort bedienbar), dann je Abschnitt ein eigener Task */
    const staged = V.page === 'overview' && V.stage; V.stage = false;
    const R = { overview, orders, products, customers, settings, report: BizX.report }[V.page];
    body().innerHTML = '<div class="bz-wrap' + (V.enter ? ' enter' : '') + '">' + (staged ? overview(true) : R()) + '</div>'; V.enter = false;
    if (V.page === 'overview') { if (staged) fillStaged(stg); else wireChart(); }
    body().onscroll = null; if (V.page === 'orders') wireOrders();
    if (V.drawer) drawer(V.drawer.type, V.drawer.id, true);
    BizX.sync();
  }
  function fillStaged(tok) {
    const ks = OVS.slice(); body().firstElementChild.setAttribute('aria-busy', 'true');
    const next = () => {
      if (tok !== stg || !isOpen()) return;
      const k = ks.shift(), ph = body().querySelector('[data-ovs="' + k + '"]');
      if (ph) { ph.insertAdjacentHTML('afterend', ovSec(k)); ph.remove(); }
      if (k === 'charts') wireChart();
      if (ks.length) setTimeout(next, 0); else body().firstElementChild.removeAttribute('aria-busy');
    };
    /* erst nach dem gemalten Gerüst-Bild weiter (rAF → Nachricht nach dem Frame → Task) */
    requestAnimationFrame(() => { const mc = new MessageChannel(); mc.port1.onmessage = () => setTimeout(next, 0); mc.port2.postMessage(0); });
  }

  /* ==========================================================================
     ÜBERSICHT
     ========================================================================== */
  const OVS = ['today', 'assist', 'kpi', 'charts', 'more'], OVH = { today: 640, assist: 330, kpi: 300, charts: 620, more: 720 };
  function overview(staged) {
    const R = range(V.period, V.custom), iso = (ago) => new Date(dayStart(ago)).toISOString().slice(0, 10);
    return `<div class="bz-h"><div><h2>Guten Tag, Sömmerda.</h2><p>Hier ist dein Geschäft im Überblick.</p></div><span class="bz-flag">${ICON.info.replace('<svg', '<svg width="14" height="14"')}Demodaten · Beispielgeschäft</span></div>
      <div class="periods" role="group" aria-label="Zeitraum">${PERIODS.map(([id, l]) => `<button type="button" data-per="${id}" aria-pressed="${V.period === id}">${l}</button>`).join('')}</div>
      ${V.period === 'custom' ? `<div class="custom-range"><label>Von <input class="b-inp" type="date" id="crA" min="${iso(GEN.days - 1)}" max="${iso(0)}" value="${iso(R.b)}"></label><label>Bis <input class="b-inp" type="date" id="crB" min="${iso(GEN.days - 1)}" max="${iso(0)}" value="${iso(R.a)}"></label><span style="color:var(--b-mut)">${R.b - R.a + 1} Tage · Vergleich mit den ${R.b - R.a + 1} Tagen davor</span></div>` : ''}
      ${OVS.map((k) => (staged ? `<div class="bz-ph" data-ovs="${k}" style="min-height:${OVH[k]}px" aria-hidden="true"></div>` : ovSec(k))).join('')}`;
  }
  function ovSec(key) {
    const R = range(V.period, V.custom), P = prevRange(R);
    const card = (ic, l, v, d) => `<div class="bkpi"><small>${ICON[ic]}${l}</small><b>${v}</b>${d}</div>`;
    const ring = (v, col, big, sub) => { const C = 2 * Math.PI * 34; return `<div class="ring"><svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="34" fill="none" stroke="#EEE9F2" stroke-width="10"/><circle cx="42" cy="42" r="34" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${(C * clamp(v, 0, 1)).toFixed(1)} ${C.toFixed(1)}"/></svg><div><b>${big}</b><p>${sub}</p></div></div>`; };
    if (key === 'today') return BizX.goals() + todayPanel(lowList());
    if (key === 'assist') return assistant();
    const k = kpis(R);
    if (key === 'kpi') {
      const p = kpis(P);
      return `<h3 class="bz-sec">Zeitraum: ${R.label}</h3>
      <div class="bk">
        ${card('euro', 'Umsatz', Math.round(k.revenue / 100).toLocaleString('de-DE') + ' €', delta(k.revenue, p.revenue))}
        ${card('receipt', 'Bestellungen', num(k.orders), delta(k.orders, p.orders))}
        ${card('bag', 'Ø Warenkorb', eur(k.avg), delta(k.avg, p.avg))}
        ${card('repeat', 'Wiederkehrende', pct(k.returning), delta(k.returning, p.returning))}
        ${card('users', 'Club-Mitglieder', num(k.members), `<span class="delta up">+${k.fresh} neu</span>`)}
        ${card('star', 'Vergebene Stempel', num(k.stamps), delta(k.stamps, p.stamps))}
        ${card('gift', 'Eingelöste Prämien', num(k.rewards), delta(k.rewards, p.rewards))}
      </div>`;
    }
    const b = breakdown(R);
    if (key === 'charts') {
      const catMax = Math.max(1, ...Object.values(b.cat)), s = series(R);
      return `<div class="bgrid two">
        <section class="bcard"><h3>Umsatzverlauf <small>${R.label} · ${R.hourly ? 'pro Stunde' : 'pro Tag'}</small></h3>
          <div class="legend" style="margin:-4px 0 8px"><span><i></i>${R.label}</span>${V.cmp ? '<span><i class="c"></i>Vorperiode</span>' : ''}<label class="sw" style="margin-left:auto">Vergleich<button class="tgl" type="button" role="switch" id="bzCmp" aria-checked="${V.cmp}" aria-label="Mit Vorperiode vergleichen"></button></label></div>
          <div class="chart" id="bzChart" tabindex="0" role="img" aria-roledescription="Diagramm" aria-label="Umsatzverlauf ${esc(R.label)}, ${s.length} Datenpunkte, Summe ${eur(s.reduce((a, x) => a + x.v, 0))}. Pfeiltasten zeigen einzelne Werte, Plus und Minus zoomen."><canvas id="bzCv" aria-hidden="true"></canvas><div class="tip" id="bzTip" hidden></div><button type="button" class="cz-reset" id="bzZoomR" hidden>${ICON.refresh || ''}Ganzer Zeitraum</button></div>
          <p class="cz-hint">Finger auf die Kurve: Wert ablesen · zwei Finger: Zeitraum zoomen</p></section>
        <section class="bcard"><h3>Umsatz nach Kategorie <small>Warenwert</small></h3><div class="hbars">${Object.entries(b.cat).map(([c, v]) => `<div><span>${CATL[c]}</span><i style="width:${(v / catMax * 100).toFixed(1)}%;background:${{ candy: '#D91E3A', drinks: '#6236E8', snacks: '#E5A800' }[c]}"></i><b>${short(v)}</b></div>`).join('')}</div>
          <div style="margin-top:18px">${ring(k.orders ? k.discN / k.orders : 0, '#15935A', pct(k.orders ? k.discN / k.orders : 0), 'der Bestellungen mit Abholrabatt · ' + short(k.disc) + ' gewährt')}</div></section>
      </div>`;
    }
    const hMax = Math.max(1, ...b.hours), top = b.top.slice(0, 5);
    return `<div class="bgrid three">
        <section class="bcard"><h3>Bestellungen nach Uhrzeit <small>${num(k.orders)} gesamt</small></h3><div class="vbars">${b.hours.map((v, i) => `<div title="${12 + i} Uhr: ${v}"><i style="height:${(v / hMax * 100).toFixed(1)}%"></i><small>${12 + i}</small></div>`).join('')}</div></section>
        <section class="bcard"><h3>Top-Produkte <small>Umsatz</small></h3>${top.map((t) => { const p2 = prod(t.id) || base(t.id); return `<div class="toprow"><span class="art">${ART.product(p2, { plain: true })}</span><span><b>${esc(p2.name)}</b><small>${t.q}× verkauft</small></span><em>${short(t.rev)}</em></div>`; }).join('')}</section>
        <section class="bcard"><h3>Kundschaft <small>${num(k.uniq)} Kund:innen</small></h3>${ring(k.returning, '#6236E8', pct(k.returning), 'kommen im Zeitraum mehrfach')}<div style="height:12px"></div>${ring(k.memOrders / Math.max(1, k.orders), '#D91E3A', pct(k.memOrders / Math.max(1, k.orders)), 'der Bestellungen von Club-Mitgliedern · ' + num(k.rewards) + ' Prämien')}</section>
      </div>
      <p style="font-size:.78rem;color:var(--b-mut)">Alle Kennzahlen werden live aus einem reproduzierbaren Beispieldatensatz (180 Tage) plus den Bestellungen dieser Demo berechnet. Keine echten Geschäftszahlen.</p>`;
  }
  /* Assistent · Hinweise, lokal aus Demodaten berechnet (Regeln + Statistik, kein externer Dienst) */
  function assistant() {
    const R7 = range('7'), b = breakdown(R7), k = kpis(R7), kp = kpis(prevRange(R7)), out = [];
    const peak = b.hours.indexOf(Math.max(...b.hours)), top = b.top[0] && (prod(b.top[0].id) || base(b.top[0].id));
    const nNew = S.orders.filter((o) => o.status === 'new').length; if (nNew) out.push(['bell', `<b>${nNew} neue Bestellung${nNew > 1 ? 'en' : ''}</b> warten auf Annahme.`, 'Jetzt annehmen', 'new']);
    reachList().slice(0, 2).forEach(({ p, f }) => out.push(['alert', `<b>${esc(p.name)}</b> reicht laut Prognose noch <b>${daysTxt(f.days)}</b> (${f.av} verfügbar). Vorschlag: <b>${f.order} nachbestellen</b>.`, 'Prognose', 'pe:' + p.id]));
    const rc = revenueCheck(), wn = WDL[rc.wd], when = rc.part ? 'heute bis ' + hm(rc.cut) + ' Uhr' : 'am letzten ' + wn;
    out.push(rc.flag ? ['alert', `Umsatz ${when} ist <b>ungewöhnlich ${rc.z > 0 ? 'hoch' : 'niedrig'}</b>: ${eur(Math.round(rc.x))}. Üblich an ${wn}en: ${eur(Math.round(rc.lo))}–${eur(Math.round(rc.hi))}.`, null, null]
      : ['chart', `Umsatz ${when} im üblichen Rahmen: <b>${eur(Math.round(rc.x))}</b> (${wn}e der letzten 8 Wochen: ${eur(Math.round(rc.lo))}–${eur(Math.round(rc.hi))}).`, null, null]);
    const nr = churnMap().size; if (nr) out.push(['users', `<b>${nr} Mitglied${nr > 1 ? 'er' : ''}</b> ${nr > 1 ? 'waren' : 'war'} deutlich länger nicht da als sonst.`, 'Ansehen', 'churn']);
    if (top) out.push(['star', `<b>${esc(top.name)}</b> ist dein Bestseller der Woche (${b.top[0].q}× verkauft).`, 'Produkt öffnen', 'pe:' + top.id]);
    out.push(['clock', `Stoßzeit: <b>${12 + peak}–${13 + peak} Uhr</b>. Plane dort eine zweite Person zum Packen ein.`, null, null]);
    const dr = kp.revenue ? (k.revenue - kp.revenue) / kp.revenue : 0;
    out.push([dr >= 0 ? 'chart' : 'repeat', dr >= 0 ? `Umsatz <b>+${Math.round(dr * 100)} %</b> zur Vorwoche. Weiter so!` : `Umsatz <b>${Math.round(dr * 100)} %</b> zur Vorwoche. Eine Stempel-Aktion kann Stammkunden zurückholen.`, dr >= 0 ? null : 'Kundenclub', dr >= 0 ? null : 'cust']);
    return `<section class="bcard ai"><h3><span class="ai-k">${ICON.sparkle}Assistent</span><small>lokal berechnet aus Demodaten</small></h3><div class="ai-list">${out.slice(0, 6).map(([ic, t, l, k2], i) => `<div class="ai-i" style="--i:${i}"><i>${ICON[ic] || ICON.info}</i><p>${t}</p>${l ? `<button type="button" ${k2.startsWith('pe:') ? `data-pe="${esc(k2.slice(3))}"` : `${k2 === 'low' || k2 === 'new' ? 'data-nx' : 'data-ai'}="${k2 === 'cust' ? 'customers' : k2 === 'set' ? 'settings' : k2}"`}>${l}${ICON.chevR}</button>` : ''}</div>`).join('')}</div></section>`;
  }
  /* Heute im Überblick + Als Nächstes zu erledigen – alles aus echten Demo-Zuständen berechnet */
  function todayPanel(low) {
    const t = kpis(range('today')), open = S.orders.filter((o) => OPEN.includes(o.status)), ready = open.filter((o) => o.status === 'ready').length;
    const nNew = S.orders.filter((o) => o.status === 'new').length, nSoon = S.orders.filter(dueSoon).length, nRw = S.vouchers.filter((v) => v.status === 'reserved').length + S.vouchers.filter((v) => v.status === 'available').length;
    const tile = (ic, l, v, sub) => `<div class="td-k"><small>${ICON[ic]}${l}</small><b>${v}</b>${sub ? `<em>${sub}</em>` : ''}</div>`;
    const todo = [
      nNew && [`${nNew} neue Bestellung${nNew > 1 ? 'en' : ''}`, 'annehmen', 'receipt', 'new'],
      nSoon && [`${nSoon} Abholung${nSoon > 1 ? 'en' : ''} in den nächsten 20 Min.`, 'vorbereiten', 'clock', 'soon'],
      low.length && [`${low.length} Produkt${low.length > 1 ? 'e' : ''} mit niedrigem Bestand`, 'nachbestellen', 'alert', 'low'],
      nRw && [`${nRw} wartende Prämie${nRw > 1 ? 'n' : ''}`, 'ansehen', 'gift', 'reward']
    ].filter(Boolean);
    return `<section class="bcard today"><h3>Heute im Überblick <small>${new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}</small></h3>
      <div class="td-grid">${tile('euro', 'Tagesumsatz', eur(t.revenue))}${tile('receipt', 'Aktive Bestellungen', open.length)}${tile('bag', 'Abholbereit', ready)}${tile('bag', 'Ø Warenkorb', t.orders ? eur(t.avg) : '—')}${tile('users', 'Neue Club-Mitglieder', t.fresh)}${tile('star', 'Stempel heute', t.stamps)}</div></section>
      <section class="bcard next"><h3>Als Nächstes zu erledigen</h3>${todo.length ? `<div class="nx-list">${todo.map(([txt, act, ic, k]) => `<button type="button" class="nx" data-nx="${k}"><i>${ICON[ic] || ICON.info}</i><span>${txt}</span><em>${act}${ICON.chevR}</em></button>`).join('')}</div>` : '<p class="nx-empty">Alles erledigt – nichts Dringendes offen.</p>'}</section>`;
  }
  /* Umsatzkurve auf Canvas: Finger-Scrubbing mit Fadenkreuz + Wert-Blase, Zwei-Finger-Zoom auf den Zeitraum,
     Tastatur (Pfeile, +/−, 0). Zeichnet nur bei Bedarf (rAF), keine DOM-Knoten pro Punkt. */
  let chKey = '', chZoom = null;
  function wireChart() {
    const box = $('#bzChart'); if (!box) return;
    const cv = $('#bzCv'), ctx = cv.getContext('2d'), tip = $('#bzTip'), zr = $('#bzZoomR');
    const R = range(V.period, V.custom), s = series(R), c = V.cmp ? series(prevRange(R)).slice(0, s.length) : null, n = s.length;
    const key = V.period + '|' + JSON.stringify(V.custom) + '|' + V.cmp; const fresh = key !== chKey; chKey = key;
    if (fresh || !chZoom || chZoom.n !== n) chZoom = { a: 0, b: n - 1, n };
    const Z = chZoom; let W = 0, H = 0, dpr = 1, cur = -1, anim = fresh && !RM() ? 0 : 1, raf = 0, t0 = 0;
    const L = 46, Rr = 8, T = 12, B = 24;
    const css = getComputedStyle(box), ACC = css.getPropertyValue('--b-acc').trim() || '#6236E8', INK = css.getPropertyValue('--b-ink').trim() || '#1C1622', MUT = css.getPropertyValue('--b-mut').trim() || '#6E6577';
    const size = () => { const r = box.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = Math.max(200, r.width); H = Math.round(clamp(W * .38, 180, 250)); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + 'px'; };
    const vis = () => { const a = Math.max(0, Math.floor(Z.a)), b = Math.min(n - 1, Math.ceil(Z.b)); return [a, b]; };
    const X = (i) => L + (Z.b > Z.a ? (i - Z.a) / (Z.b - Z.a) : .5) * (W - L - Rr);
    let max = 1;
    const Y = (v) => T + (1 - v / max) * (H - T - B);
    function draw() {
      raf = 0; const [a, b] = vis();
      max = 1; for (let i = a; i <= b; i++) { max = Math.max(max, s[i].v, c && c[i] ? c[i].v : 0); } max *= 1.1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      ctx.font = '600 11px ' + (getComputedStyle(document.body).getPropertyValue('--f-t') || 'system-ui'); ctx.textBaseline = 'middle';
      ctx.strokeStyle = '#EEE9F2'; ctx.lineWidth = 1; ctx.fillStyle = MUT; ctx.textAlign = 'right';
      [0, .25, .5, .75, 1].forEach((f) => { const v = max * f, y = Math.round(Y(v)) + .5; ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(W - Rr, y); ctx.stroke(); ctx.fillText(short(Math.round(v / 100) * 100).replace(' €', ''), L - 8, y); });
      ctx.textBaseline = 'alphabetic';
      if (b > a) [a, Math.round((a + b) / 2), b].forEach((i, k) => { ctx.textAlign = k === 0 ? 'left' : k === 2 ? 'right' : 'center'; ctx.fillText(s[i].l, clamp(X(i), L, W - Rr), H - 6); });
      ctx.save(); ctx.beginPath(); ctx.rect(L, 0, (W - L - Rr) * anim + 1, H); ctx.clip();
      const path = (arr) => { ctx.beginPath(); for (let i = a; i <= b; i++) { const x = X(i), y = Y(arr[i].v); i === a ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } };
      if (c && b > a) { path(c); ctx.setLineDash([5, 5]); ctx.strokeStyle = '#B8AEC4'; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]); }
      if (b > a) {
        path(s); ctx.lineTo(X(b), H - B); ctx.lineTo(X(a), H - B); ctx.closePath();
        const g = ctx.createLinearGradient(0, T, 0, H - B); g.addColorStop(0, 'rgba(98,54,232,.28)'); g.addColorStop(1, 'rgba(98,54,232,0)'); ctx.fillStyle = g; ctx.fill();
        path(s); ctx.strokeStyle = ACC; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
      } else { ctx.beginPath(); ctx.arc(X(a), Y(s[a].v), 5, 0, 7); ctx.fillStyle = ACC; ctx.fill(); }
      ctx.restore();
      if (cur >= a && cur <= b) {
        const x = Math.round(X(cur)) + .5, y = Y(s[cur].v);
        ctx.setLineDash([3, 3]); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, T); ctx.lineTo(x, H - B); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = ACC; ctx.lineWidth = 2.5; ctx.stroke();
        tip.hidden = false; tip.innerHTML = `${esc(s[cur].l)}<b>${eur(s[cur].v)}</b>${c && c[cur] ? '<span style="opacity:.7">Vorperiode ' + eur(c[cur].v) + '</span>' : ''}`;
        tip.style.left = clamp(x, 70, W - 70) + 'px'; tip.style.top = y + 'px';
      } else tip.hidden = true;
      zr.hidden = Z.a <= 0 && Z.b >= n - 1;
    }
    const req = () => { if (!raf) raf = requestAnimationFrame(draw); };
    size();
    if (anim < 1) { const step = (now) => { if (!box.isConnected) return; if (!t0) t0 = now; anim = Math.min(1, (now - t0) / 700); anim = 1 - Math.pow(1 - anim, 3); draw(); if (anim < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); } else draw();
    /* Gesten: 1 Finger = Scrubbing, 2 Finger = Zoom. touch-action: pan-y lässt senkrechtes Scrollen beim Browser. */
    const P = new Map(); let pz = null, rect = null, hideT = 0;
    const idx = (clientX) => { const x = clientX - rect.left; return clamp(Math.round(Z.a + (x - L) / (W - L - Rr) * (Z.b - Z.a)), Math.max(0, Math.ceil(Z.a)), Math.min(n - 1, Math.floor(Z.b))); };
    const setZ = (a, b) => { const minW = Math.min(n - 1, 6); let w = clamp(b - a, minW, n - 1); a = clamp(a, 0, n - 1 - w); Z.a = a; Z.b = a + w; req(); };
    box.addEventListener('pointerdown', (e) => {
      rect = cv.getBoundingClientRect(); P.set(e.pointerId, e.clientX); clearTimeout(hideT);
      if (P.size === 2) { const xs = [...P.values()]; pz = { d: Math.abs(xs[0] - xs[1]) || 1, a: Z.a, b: Z.b, mid: Z.a + ((xs[0] + xs[1]) / 2 - rect.left - L) / (W - L - Rr) * (Z.b - Z.a) }; cur = -1; req(); try { box.setPointerCapture(e.pointerId); } catch (er) { /* weg */ } return; }
      cur = idx(e.clientX); req();
    });
    box.addEventListener('pointermove', (e) => {
      if (!rect) rect = cv.getBoundingClientRect();
      if (P.has(e.pointerId)) P.set(e.pointerId, e.clientX);
      if (pz && P.size === 2) { const xs = [...P.values()], d = Math.abs(xs[0] - xs[1]) || 1, k = pz.d / d, w = (pz.b - pz.a) * k, f = (pz.mid - pz.a) / Math.max(1e-6, pz.b - pz.a); setZ(pz.mid - w * f, pz.mid - w * f + w); return; }
      if (e.pointerType === 'mouse' || P.has(e.pointerId)) { cur = idx(e.clientX); req(); }
    });
    const up = (e) => { P.delete(e.pointerId); if (P.size < 2) pz = null; if (e.pointerType !== 'mouse' && !P.size) { clearTimeout(hideT); hideT = setTimeout(() => { cur = -1; req(); }, 1600); } };
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', (e) => { up(e); cur = -1; req(); });
    box.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { cur = -1; req(); } });
    box.addEventListener('wheel', (e) => { if (!e.ctrlKey) return; e.preventDefault(); rect = cv.getBoundingClientRect(); const m = Z.a + (e.clientX - rect.left - L) / (W - L - Rr) * (Z.b - Z.a), k = Math.exp(e.deltaY * .01), w = (Z.b - Z.a) * k, f = (m - Z.a) / Math.max(1e-6, Z.b - Z.a); setZ(m - w * f, m - w * f + w); }, { passive: false });
    box.addEventListener('keydown', (e) => {
      const [a, b] = vis(), w = Z.b - Z.a;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); cur = clamp((cur < a ? (e.key === 'ArrowRight' ? a - 1 : b + 1) : cur) + (e.key === 'ArrowRight' ? 1 : -1), 0, n - 1); if (cur > Z.b) setZ(cur - w, cur); else if (cur < Z.a) setZ(cur, cur + w); else req(); $('#live').textContent = s[cur].l + ': ' + eur(s[cur].v); }
      else if (e.key === '+' || e.key === '=') { e.preventDefault(); const m = cur >= 0 ? cur : (Z.a + Z.b) / 2; setZ(m - w * .35, m + w * .35); }
      else if (e.key === '-') { e.preventDefault(); const m = (Z.a + Z.b) / 2; setZ(m - w * .7, m + w * .7); }
      else if (e.key === '0' || e.key === 'Escape') { if (Z.a > 0 || Z.b < n - 1) { e.preventDefault(); e.stopPropagation(); setZ(0, n - 1); } cur = -1; req(); }
    });
    box.addEventListener('blur', () => { cur = -1; req(); });
    zr.addEventListener('click', (e) => { e.stopPropagation(); setZ(0, n - 1); });
    const ro = new ResizeObserver(() => { if (!box.isConnected) { ro.disconnect(); return; } const w0 = W; const r = box.getBoundingClientRect(); if (Math.abs(r.width - w0) < 1) return; size(); draw(); });
    ro.observe(box);
  }

  /* ==========================================================================
     BESTELLUNGEN
     ========================================================================== */
  const OF = [['open', 'Offen', (o) => OPEN.includes(o.status)], ['new', 'Neu', (o) => o.status === 'new'], ['accepted', 'Angenommen', (o) => o.status === 'accepted'], ['preparing', 'In Vorbereitung', (o) => o.status === 'preparing'], ['ready', 'Abholbereit', (o) => o.status === 'ready'], ['done', 'Abgeschlossen', (o) => o.status === 'done'], ['cancelled', 'Storniert', (o) => o.status === 'cancelled'], ['all', 'Alle', () => true], ['soon', 'Bald fällig', (o) => dueSoon(o)], ['reward', 'Mit Prämie', (o) => !!o.reward && OPEN.includes(o.status)]];
  /* offene Abholung in den nächsten 20 Minuten (oder überfällig, heute) */
  function dueSoon(o) {
    if (!OPEN.includes(o.status) || !o.pickup || o.pickup.date !== todayISO()) return false;
    const [h, m] = String(o.pickup.time || '').split(':').map(Number); if (!Number.isFinite(h)) return false;
    const d = new Date(), now = d.getHours() * 60 + d.getMinutes(), t = h * 60 + (m || 0);
    return t - now <= 20;
  }
  const STEPS = [['new', 'Neu'], ['accepted', 'Angenommen'], ['preparing', 'Vorbereitung'], ['ready', 'Abholbereit'], ['done', 'Übergeben']];
  function stepper(o) {
    if (o.status === 'cancelled') return o.noshow ? '<p class="oc-hint warn">' + ICON.info + 'Nicht abgeholt · Bestand freigegeben</p>' : '';
    const i = STEPS.findIndex((x) => x[0] === o.status);
    return `<ol class="oc-st" aria-label="Fortschritt">${STEPS.map(([k, l], j) => `<li class="${j < i || o.status === 'done' ? 'is-d' : j === i ? 'is-c' : ''}"${j === i ? ' aria-current="step"' : ''}><i></i><span>${l}</span></li>`).join('')}</ol>`;
  }
  function msgBox(o) {
    msgInit(o);
    if (['new', 'accepted', 'preparing'].includes(o.status)) return `<p class="oc-hint">${ICON.bell}${chanOn(o.cust) ? 'Kunde wird bei „Abholbereit“ automatisch benachrichtigt.' : 'Abhol-Hinweise sind bei dieser Person aus.'}</p>`;
    if (o.status !== 'ready') return '';
    const sent = o.msgs.slice().reverse().find((m) => m.k === 'ready'), nx = msgPlanned(o)[0], pt = pickupAt(o);
    const a = sent && sent.st === 'sent' ? `<div class="ntf ok"><i>${ICON.check}</i><span><b>Kunde wurde benachrichtigt</b><small>App-Hinweis an ${esc(o.name)} · ${hhmm(sent.at)} · Demo auf diesem Gerät</small></span></div>`
      : `<div class="ntf off"><i>${ICON.bell}</i><span><b>Kein Hinweis gesendet</b><small>${esc(o.name)} hat Abhol-Hinweise ausgeschaltet</small></span></div>`;
    const b = nx ? `<div class="ntf plan"><i>${ICON.clock}</i><span><b>${nx.k === 'remind' ? 'Erinnerung geplant' : MSG[nx.k].l + ' geplant'}</b><small>${nx.k === 'remind' ? '15 Min vor Abholzeit' : '20 Min nach Abholzeit'} · ${hhmm(nx.due)} · <time data-cd="${nx.due}">${inMin(nx.due)}</time></small></span></div>` : '';
    const c = noShowDue(o) ? `<div class="ntf warn"><i>${ICON.alert}</i><span><b>Abholzeit ${hhmm(pt)} ist über 30 Min her</b><small>Vorschlag: als „Nicht abgeholt“ markieren. Der Bestand wird dann frei.</small></span></div>` : '';
    return `<div class="oc-n">${a}${b}${c}</div>`;
  }
  function extras(o) {
    if (o.status !== 'ready') return '';
    return `<div class="oc-x" role="group" aria-label="Weitere Aktionen zu ${esc(o.code)}"><button class="xbtn" type="button" data-mnow="${o.id}">${ICON.bell}Erinnerung jetzt</button><button class="xbtn" type="button" data-mshift="${o.id}">${ICON.clock}Abholzeit +15 Min</button>${noShowDue(o) ? `<button class="xbtn warn" type="button" data-noshow="${o.id}">${ICON.x}Nicht abgeholt</button>` : ''}</div>`;
  }
  function acts(o, compact) {
    const A = { new: [['accepted', 'Annehmen', 'pri']], accepted: [['preparing', 'Vorbereitung starten', 'pri']], preparing: [['ready', 'Abholbereit', 'ok']], ready: [['check', 'Code prüfen', 'dark'], ['done', 'Bezahlt & abgeholt', 'ok']] }[o.status] || [];
    const b = A.map(([s, l, c]) => s === 'check' ? `<button class="bbtn ${c}" type="button" data-ocheck="${o.id}">${ICON.qr}${l}</button>` : `<button class="bbtn ${c}${s === 'done' && !o.adult ? ' hold' : ''}" type="button" data-os="${o.id}|${s}"${s === 'done' && !o.adult ? ' title="Gedrückt halten zum Bestätigen"' : ''}>${s === 'done' ? ICON.check : ''}<span>${l}</span>${s === 'done' ? '<em class="amt">' + eur(o.totals.total) + '</em>' : ''}</button>`).join('');
    return b + (OPEN.includes(o.status) && !compact ? `<button class="bbtn warn" type="button" data-os="${o.id}|cancelled">Stornieren</button>` : '') + `<button class="bbtn" type="button" data-od="${o.id}">Details</button>`;
  }
  /* Nächster Schritt per Wisch nach rechts (Farbe + Symbol hinter der Karte) */
  const NXT = { new: ['accepted', 'Annehmen', 'check', '#6236E8'], accepted: ['preparing', 'Vorbereiten', 'box', '#C27C00'], preparing: ['ready', 'Abholbereit', 'bag', '#15935A'], ready: ['done', 'Bezahlt & abgeholt', 'check', '#1C1622'] };
  function ocBg(o) {
    const nx = NXT[o.status], open = OPEN.includes(o.status);
    const l = nx ? `<span class="sw-l" style="--c:${nx[3]}">${ICON[nx[2]] || ICON.check}<b>${nx[1]}${nx[0] === 'done' ? ' · ' + eur(o.totals.total) : ''}</b></span>` : '';
    const r = open ? `<span class="sw-r" role="group" aria-label="Optionen zu ${esc(o.code)}">${o.status === 'ready' ? `<button type="button" class="ob" data-mnow="${o.id}" tabindex="-1">${ICON.bell}Erinnern</button>` : ''}<button type="button" class="ob" data-mshift="${o.id}" tabindex="-1">${ICON.clock}+15 Min</button><button type="button" class="ob warn hold" data-os="${o.id}|cancelled" tabindex="-1" title="Gedrückt halten zum Stornieren">${ICON.x}<span>Stornieren</span><small>halten</small></button></span>` : '';
    return `<div class="oc-bg" aria-hidden="true">${l}${r}</div>`;
  }
  function oc(o, sw) {
    const n = o.totals.items + (o.reward ? 1 : 0);
    const art = `<article class="oc${V.hit === o.id ? ' hit' : ''}" id="oc-${o.id}"><div class="oc-h"><code>${esc(o.code)}</code>${pill(o.status)}${o.here && OPEN.includes(o.status) ? `<span class="here">${ICON.pin}Ist da</span>` : ''}<span class="sp"></span><b>${eur(o.totals.total)}</b></div>
      <div class="oc-m"><span>${esc(o.name)}</span><span>${ICON.clock.replace('<svg', '<svg width="13" height="13" style="display:inline;vertical-align:-2px"')} ${esc(o.pickup.label)}</span><span>${n} Produkte</span>${o.adult ? '<span class="b18">18+ · Ausweis prüfen</span>' : ''}${o.src === 'pres' ? '<span>Präsentation</span>' : ''}</div>
      ${stepper(o)}${msgBox(o)}<div class="oc-a">${acts(o)}</div>${extras(o)}</article>`;
    return sw ? `<div class="ocw" data-oid="${o.id}" data-st="${o.status}">${ocBg(o)}${art}</div>` : art;
  }
  /* Tabelle: virtuelle Liste (feste Zeilenhöhe, Puffer 6) · Karten: erst 24, dann in kleinen Etappen beim Scrollen */
  let oList = [], ocKey = '';
  const OC0 = 24, OCSTEP = 8, VBS = 12;
  const RH = 58, orow = (o, i) => `<div class="vrow rowlink${o.status === 'cancelled' ? ' off' : ''}" role="row" aria-rowindex="${i + 2}" tabindex="0" data-od="${o.id}"><span role="cell"><b>${esc(o.code)}</b></span><span role="cell">${esc(o.name)}</span><span role="cell">${esc(o.pickup.label)}</span><span role="cell" class="num">${o.totals.items + (o.reward ? 1 : 0)}</span><span role="cell" class="num">${eur(o.totals.total)}</span><span role="cell">${pill(o.status)}</span><span role="cell"><span class="oc-a">${acts(o, true).replace(/<button class="bbtn" type="button" data-od="[^"]+">Details<\/button>/, '')}</span></span></div>`;
  function orders() {
    const list = S.orders.filter((o) => (OF.find((f) => f[0] === V.of) || OF[0])[2](o) && (!V.oq || norm(o.code + ' ' + o.name).includes(norm(V.oq))));
    const view = V.ov, key = view + '|' + V.of + '|' + V.oq;
    if (key !== ocKey) { ocKey = key; V.ocN = OC0; }
    oList = list;
    let content;
    if (!list.length && view !== 'kanban') content = `<div class="bcard" style="text-align:center;color:var(--b-mut)">Keine Bestellungen in dieser Ansicht.</div>`;
    else if (view === 'table') content = `<div class="tbl-wrap"><div class="vtab" role="table" aria-label="Bestellungen" aria-rowcount="${list.length + 1}"><div class="vrow vhead" role="row">${['Code', 'Kunde', 'Abholung', 'Produkte', 'Betrag', 'Status', 'Nächster Schritt'].map((h, k) => `<span role="columnheader"${k === 3 || k === 4 ? ' class="num"' : ''}>${h}</span>`).join('')}</div><div class="vbody" id="bzOTB" role="rowgroup" style="height:${list.length * RH}px"></div></div></div>`;
    else if (view === 'kanban') {
      const cols = KCOLS.map(([l, ss, to]) => [l, ss, to]);
      content = `<p class="k-hint">${ICON.info}Karte lange drücken und in die nächste Spalte ziehen.</p><div class="kanban" id="bzKan">${cols.map(([l, ss, to], ci) => { const L2 = S.orders.filter((o) => ss.includes(o.status) && (!V.oq || norm(o.code + ' ' + o.name).includes(norm(V.oq)))).slice(0, 12); return `<section class="kcol" data-kc="${ci}" data-to="${to}" aria-label="${l}"><h4>${l}<span>${L2.length}</span></h4>${L2.map((o) => oc(o)).join('') || '<p style="font-size:.8rem;color:var(--b-mut);padding:6px">Leer</p>'}</section>`; }).join('')}</div>`;
    } else { const N = Math.min(list.length, V.ocN || OC0); content = `<div class="ocards${wide() ? ' grid2' : ''}" id="bzOcs">${list.slice(0, N).map((o) => oc(o, true)).join('')}</div>${N < list.length ? `<div class="oc-more" id="bzOcMore">${list.length - N} weitere werden beim Scrollen geladen</div>` : ''}`; }
    return `<div class="bz-h"><div><h2>Bestellungen</h2><p>Annehmen, vorbereiten, Code prüfen, übergeben – jeder Schritt genau einmal.</p></div><div class="bz-hb"><button class="bbtn" type="button" data-thk>${ICON.store}Theke</button><button class="bbtn" type="button" data-report>${ICON.receipt}Tagesabschluss</button></div></div>
      <form class="bcard" id="bzCode" style="display:grid;gap:8px"><h3 style="margin:0">Abholcode prüfen</h3><div class="bz-bar"><label class="sr" for="bzCodeIn">Abholcode</label><input class="b-inp" id="bzCodeIn" placeholder="z. B. SD-4828 oder 4828" autocomplete="off" autocapitalize="characters"><button class="bbtn pri" type="submit">${ICON.search}Prüfen</button><button class="bbtn" type="button" data-scan>${ICON.camera}Scannen</button></div><p id="bzCodeRes" aria-live="polite" style="font-weight:700;font-size:.9rem"></p></form>
      <div class="bz-bar"><label class="sr" for="bzOq">Bestellungen durchsuchen</label><input class="b-inp" id="bzOq" type="search" placeholder="Code oder Name suchen" value="${esc(V.oq)}"><div class="segb" role="group" aria-label="Ansicht">${[['cards', 'Karten', 'list'], ['table', 'Tabelle', 'table'], ['kanban', 'Board', 'kanban']].map(([k, l, i]) => `<button type="button" data-ov="${k}" aria-pressed="${view === k}">${ICON[i]}${l}</button>`).join('')}</div></div>
      ${view === 'kanban' ? '' : `<div class="ftabs" role="group" aria-label="Status filtern">${OF.map(([k, l, f]) => `<button type="button" data-of="${k}" aria-pressed="${V.of === k}">${l}<span>${S.orders.filter(f).length}</span></button>`).join('')}</div>`}
      ${view === 'cards' && list.some((o) => NXT[o.status]) ? `<p class="k-hint">${ICON.info}Karte nach rechts wischen: nächster Schritt · nach links: Optionen.</p>` : ''}
      ${content}`;
  }
  /* Board-Spalten: Ablegen setzt den Status der Spalte – nur der jeweils nächste Schritt ist erlaubt */
  const KCOLS = [['Neu', ['new', 'accepted'], 'accepted'], ['In Vorbereitung', ['preparing'], 'preparing'], ['Abholbereit', ['ready'], 'ready'], ['Abgeschlossen', ['done'], 'done']];
  let vtOff = 0;
  function wireOrders() {
    const bb = body();
    if (V.ov === 'table') {
      /* Virtuelle Liste: feste Zeilenhöhe, Blöcke à 12 Zeilen absolut positioniert – Einfügen/Entfernen verschiebt nichts anderes */
      const vb = $('#bzOTB'); if (!vb || !oList.length) return;
      const top0 = vb.getBoundingClientRect().top - bb.getBoundingClientRect().top + bb.scrollTop, N = oList.length, NB = Math.ceil(N / VBS), H = bb.clientHeight, have = new Map(); let r0 = -1, r1 = -1;
      const upd = () => {
        vtOff = 0; if (!vb.isConnected) return;
        const y = bb.scrollTop - top0, a = clamp(Math.floor(y / RH / VBS) - 1, 0, NB - 1), b2 = clamp(Math.floor((y + H) / RH / VBS) + 1, 0, NB - 1);
        if (a === r0 && b2 === r1) return; r0 = a; r1 = b2;
        have.forEach((el, k) => { if (k < a || k > b2) { el.remove(); have.delete(k); } });
        for (let k = a; k <= b2; k++) {
          if (have.has(k)) continue;
          const el = document.createElement('div'), L = oList.slice(k * VBS, (k + 1) * VBS); el.className = 'vblk'; el.setAttribute('role', 'presentation');
          el.style.cssText = `transform:translate3d(0,${k * VBS * RH}px,0);height:${L.length * RH}px`;
          el.innerHTML = L.map((o, m) => orow(o, k * VBS + m)).join(''); vb.appendChild(el); have.set(k, el);
        }
      };
      upd(); bb.onscroll = () => { if (!vtOff) vtOff = requestAnimationFrame(upd); };
      return;
    }
    bb.onscroll = null;
    if (V.ov === 'cards') {
      const more = $('#bzOcMore'); if (!more) return;
      const io = new IntersectionObserver((es) => {
        if (!es[0].isIntersecting) return;
        /* eine kleine Etappe pro Task, damit kein Frame lange blockiert */
        const add = () => {
          const box = $('#bzOcs'); if (!box || !more.isConnected) { io.disconnect(); return; }
          const a = box.children.length, b2 = Math.min(oList.length, a + OCSTEP);
          box.insertAdjacentHTML('beforeend', oList.slice(a, b2).map((o) => oc(o, true)).join('')); V.ocN = b2;
          if (b2 >= oList.length) { io.disconnect(); more.remove(); return; }
          more.textContent = (oList.length - b2) + ' weitere werden beim Scrollen geladen';
          const r = more.getBoundingClientRect(), rb = bb.getBoundingClientRect();
          if (r.top - rb.bottom < 1400) setTimeout(add, 0);
        };
        add();
      }, { root: bb, rootMargin: '0px 0px 1400px 0px' });
      io.observe(more);
    }
  }
  function orderDrawer(o) {
    const t = o.totals, snap = o.snap || { pct: t.pct };
    msgInit(o);
    const ML = o.msgs.slice().sort((a, b) => (a.at || a.due) - (b.at || b.due));
    return `${stepper(o)}${msgBox(o)}<div class="dl"><div><span>Abholcode</span><b>${esc(o.code)}</b></div><div><span>Status</span><b>${pill(o.status)}</b></div><div><span>Kunde</span><b>${esc(o.name)}</b></div><div><span>Abholung</span><b>${esc(o.pickup.label)} Uhr</b></div><div><span>Eingegangen</span><b>${fmtT(o.createdAt)}</b></div><div><span>Club-Stempel</span><b>${o.stamp ? 'vergeben' : o.status === 'done' ? 'nicht berechtigt' : t.eligible >= S.settings.stampMin ? 'nach Abholung' : 'unter ' + eur(S.settings.stampMin)}</b></div></div>
      <div class="olines">${o.lines.map((l) => `<div><span>${l.qty}× ${esc(l.name)}</span><span>${eur(l.price * l.qty)}</span></div>`).join('')}${o.reward ? `<div><span>1× ${esc(o.reward.name)} (Prämie)</span><span>0,00 €</span></div>` : ''}
        <div class="m"><span>Warenwert</span><span>${eur(t.sub)}</span></div><div class="m"><span>Abholrabatt ${snap.pct} %</span><span>${t.discount ? '− ' + eur(t.discount) : '—'}</span></div><div class="m"><span>Pfand</span><span>${eur(t.dep)}</span></div><div class="t"><span>Zu zahlen</span><span>${eur(t.total)}</span></div></div>
      ${o.status === 'ready' ? `<form class="bcard" id="bzVerify" style="display:grid;gap:8px;background:#F7F5F9"><b style="font-size:.9rem">Code der Kundschaft prüfen</b><div class="bz-bar"><label class="sr" for="bzVIn">Genannter Code</label><input class="b-inp" id="bzVIn" placeholder="${esc(o.code)}" autocomplete="off"><button class="bbtn dark" type="submit">Prüfen</button></div><p id="bzVRes" aria-live="polite" style="font-weight:700;font-size:.88rem"></p></form>` : ''}
      <div class="oc-a">${acts(o).replace(/<button class="bbtn" type="button" data-od="[^"]+">Details<\/button>/, '')}</div>${extras(o)}
      <div class="bcard msgs"><h3>Mitteilungen an ${esc(o.name)} <small>Demo · auf diesem Gerät</small></h3><ul class="mlog">${ML.map((m) => `<li class="st-${m.st}"><i></i><span><b>${MSG[m.k].l}</b><small>${m.st === 'plan' ? dayWord(m.due) + ' ' + hhmm(m.due) + ' · <time data-cd="' + m.due + '">' + inMin(m.due) + '</time>' : hhmm(m.at || m.due)}</small></span><em>${MSG_ST[m.st]}</em></li>`).join('') || '<li class="st-skip"><i></i><span><b>Noch keine Mitteilungen</b><small>Die erste kommt bei „Angenommen“.</small></span></li>'}</ul><p class="fine">Echter Versand per SMS, Push oder E-Mail braucht einen angebundenen Dienst. In dieser Demo erscheinen Hinweise nur in der App auf diesem Gerät.</p></div>
      <div><b style="font-size:.84rem">Verlauf</b><ul class="log" style="margin-top:6px">${o.history.slice().reverse().map((h) => `<li><b>${STATUS[h.s]}</b> · ${fmtT(h.t)}</li>`).join('')}</ul></div>`;
  }
  function checkCode(raw) {
    let c = String(raw || '').trim().toUpperCase().replace(/\s/g, ''); if (/^\d{3,5}$/.test(c)) c = 'SD-' + c; if (/^SD\d/.test(c)) c = c.replace('SD', 'SD-');
    const o = S.orders.find((x) => x.code === c);
    if (!o) return { ok: false, msg: c ? 'Kein Auftrag mit dem Code ' + c + '.' : 'Bitte einen Code eingeben.' };
    const msg = { ready: '✓ ' + o.code + ' ist abholbereit · ' + o.name + ' · ' + eur(o.totals.total) + ' kassieren.', done: o.code + ' wurde bereits abgeholt.', cancelled: o.code + ' ist storniert – nicht ausgeben.', new: o.code + ' ist noch nicht angenommen.', accepted: o.code + ' ist angenommen, aber noch nicht vorbereitet.', preparing: o.code + ' ist noch in Vorbereitung.' }[o.status];
    return { ok: o.status === 'ready', msg, o };
  }
  async function status(id, s, opt = {}) {
    const o = order(id); if (!o) return;
    if (s === 'done' && o.adult) { const k = await confirmDlg({ title: 'Ausweis geprüft?', html: `<p>${esc(o.code)} enthält Vape-Produkte (nur ab 18). Gib die Bestellung erst nach Ausweiskontrolle heraus.</p>`, actions: [{ k: 'y', label: 'Ausweis geprüft · 18+', cls: 'btn-k' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] }); if (k !== 'y') { render(); return; } }
    if (s === 'cancelled' && !opt.held) { const k = await confirmDlg({ title: o.code + ' stornieren?', html: `<p>Die Reservierung wird freigegeben, der Bestand steht sofort wieder zur Verfügung.</p>`, actions: [{ k: 'y', label: 'Stornieren', cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] }); if (k !== 'y') return; }
    const el0 = $('#oc-' + id), r0 = el0 && !RM() ? el0.getBoundingClientRect() : null;
    const snap = JSON.stringify(S), prev = o.status;
    /* Board: „Neu“ direkt nach „In Vorbereitung“ = Annehmen + Vorbereiten in einem Schritt (ein Rückgängig) */
    if (opt.via) { const r1 = setStatus(id, opt.via); if (!r1.ok) { bzToast('Dieser Schritt ist für ' + o.code + ' nicht mehr möglich.', 'info'); render(); return; } }
    const r = setStatus(id, s);
    if (!r.ok) { bzToast(r.why === 'same' ? 'Bereits erledigt.' : 'Dieser Schritt ist für ' + o.code + ' nicht mehr möglich.', 'info'); render(); return; }
    invalidateCust(); commit('orders', 'stock', 'club');
    if (r0) requestAnimationFrame(() => requestAnimationFrame(() => { const n = $('#oc-' + id); if (!n) return; const r1 = n.getBoundingClientRect(), dx = r0.left - r1.left, dy = r0.top - r1.top; n.classList.add('moved'); if (Math.abs(dx) + Math.abs(dy) > 2) n.animate([{ transform: `translate3d(${dx}px,${dy}px,0)` }, { transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.22,1,.36,1)' }); setTimeout(() => n.classList.remove('moved'), 1200); }));
    bzToast(o.code + ' · ' + STATUS[s] + (r.stamped ? ' · Stempel vergeben' : ''), s === 'cancelled' ? 'info' : 'check', { label: 'Rückgängig', fn: () => { restoreState(snap); invalidateCust(); commit('orders', 'stock', 'club', 'user'); bzToast(o.code + ' · zurück auf „' + STATUS[prev] + '“', 'refresh'); } });
    if (s === 'ready' && o.cust === S.me && S.ui.notify) toast('Deine Tüte ' + o.code + ' ist abholbereit!', 'bag');
    if (s === 'done') Scan.handed(o, r);
  }

  const undoAct = (snap, what) => ({ label: 'Rückgängig', fn: () => { restoreState(snap); dirty(); invalidateCust(); commit('orders', 'stock', 'club', 'user', 'products'); bzToast((what || 'Änderung') + ' rückgängig gemacht.', 'refresh'); } });
  function remindNow(id) {
    const o = order(id); if (!o || o.status !== 'ready') return; const snap = JSON.stringify(S);
    const m = msgNow(o); addLog(o.code + ' · Erinnerung manuell ausgelöst'); commit('orders'); msgShow(o, m);
    bzToast(m.st === 'sent' ? 'Erinnerung an ' + o.name + ' angezeigt (Demo).' : o.name + ' hat Hinweise aus. Nichts angezeigt.', 'bell', undoAct(snap, 'Erinnerung'));
  }
  function shiftPickup(id) {
    const o = order(id); if (!o) return; const snap = JSON.stringify(S), old = o.pickup.time;
    if (!movePickup(o, 15)) return bzToast('Später geht nicht: Ladenschluss.', 'info');
    addLog(o.code + ' · Abholzeit ' + old + ' → ' + o.pickup.time); commit('orders'); msgShow(o, o.msgs[o.msgs.length - 1]);
    bzToast(o.code + ' · neue Abholzeit ' + o.pickup.time + ' Uhr', 'clock', undoAct(snap, 'Verschiebung'));
  }
  async function noShow(id) {
    const o = order(id); if (!o || !noShowDue(o)) return;
    const k = await confirmDlg({ title: o.code + ' nicht abgeholt?', html: `<p>Abholzeit war ${hhmm(pickupAt(o))} Uhr (${inMin(pickupAt(o))}). Die Bestellung wird storniert und der reservierte Bestand ist sofort wieder frei. ${esc(o.name)} sieht einen Hinweis (Demo).</p>`, actions: [{ k: 'y', label: 'Als nicht abgeholt markieren', cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] });
    if (k !== 'y') return;
    const snap = JSON.stringify(S); o.noshow = true; const r = setStatus(id, 'cancelled'); if (!r.ok) return render();
    const m = msgAdd(o, 'noshow', Date.now()); addLog(o.code + ' · nicht abgeholt'); invalidateCust(); commit('orders', 'stock', 'club'); msgShow(o, m);
    bzToast(o.code + ' · nicht abgeholt, Bestand frei', 'info', undoAct(snap, 'Markierung'));
  }

  /* ---------- Prognose & Abwanderung (Formeln in 02b-ai.js) ---------- */
  const daysTxt = (d) => (d === null ? 'über 5 Wochen' : d < 1 ? 'keinen Tag mehr' : 'ca. ' + Math.floor(d) + ' Tag' + (d >= 2 ? 'e' : ''));
  /* Prognose-Hinweise für die Benachrichtigungs-Zentrale: höchstens einer pro Produkt und Tag */
  function fcNotify() { if (!isOpen()) return; let n = 0; reachList().filter((x) => x.f.days <= 3).forEach(({ p, f }) => { const id = 'fc-' + p.id + '-' + todayISO(); if (S.notifs.some((x) => x.id === id)) return; notify('Prognose · ' + p.name + ' reicht ' + daysTxt(f.days), 'Vorschlag: ' + f.order + ' nachbestellen · ' + f.av + ' verfügbar', 'chart', 'fc', id); n++; }); if (n) { save(); chrome(); } }
  function reachList() { const r = reservedMap(); return products_().filter((p) => p.active).map((p) => ({ p, f: forecast(p.id, Math.max(0, p.stock - (r[p.id] || 0))) })).filter((x) => x.f.perDay > 0 && x.f.days !== null && x.f.days <= 7).sort((a, b) => a.f.days - b.f.days); }
  function reach(p, r, short) {
    if (!p.active) return '<span class="rc">—</span>';
    const f = forecast(p.id, Math.max(0, p.stock - (r[p.id] || 0))); if (!(f.perDay > 0)) return '<span class="rc">—</span>';
    const d = f.days, cls = d === null ? '' : d <= 3 ? ' bad' : d <= 7 ? ' warn' : '';
    const t = d === null ? '> 5 Wo.' : d < 1 ? '< 1 Tag' : '~' + Math.floor(d) + (short ? ' T' : ' Tag' + (d >= 2 ? 'e' : ''));
    return `<span class="rc${cls}" title="Prognose: ${esc(f.why)}">${short ? 'reicht ' : ''}${t}</span>`;
  }
  function fcCard(p, av) {
    if (!p.active) return '';
    const f = forecast(p.id, av), bt = backtest(p.id); if (!(f.perDay > 0)) return '';
    const mx = Math.max(1, ...f.next), d = f.days, cls = d === null ? '' : d <= 3 ? ' bad' : d <= 7 ? ' warn' : '';
    const bars = f.next.map((v, i) => { const wd = wdAgo(-i); return `<i class="${wd === 0 ? 'cl' : ''}" style="--h:${Math.round(v / mx * 100)}%" title="${i ? WDL[wd] : 'Heute'}: ca. ${v.toLocaleString('de-DE', { maximumFractionDigits: 1 })}"></i>`; }).join('');
    return `<div class="bcard fc"><h3>Prognose <small>lokal berechnet · erklärbar</small></h3>
      <div class="dl" style="grid-template-columns:repeat(3,1fr)"><div><span>Reicht ca.</span><b class="rc${cls}">${d === null ? '> 5 Wochen' : d < 1 ? '< 1 Tag' : Math.floor(d) + ' Tag' + (d >= 2 ? 'e' : '')}</b></div><div><span>Ø pro Öffnungstag</span><b>${f.perDay.toLocaleString('de-DE', { maximumFractionDigits: 1 })}</b></div><div><span>Nachbestellen</span><b>${f.order}</b></div></div>
      <div class="fc-bars" role="img" aria-label="Erwarteter Absatz der nächsten 14 Tage, höchstens ${Math.round(mx)} am Tag">${bars}</div><div class="fc-ax"><span>heute</span><span>in 13 Tagen</span></div>
      <p class="fc-why">${esc(f.why)}${bt ? ` Rückblick-Test über 4 Wochen: im Schnitt ${Math.round(bt.mape * 100)} % Abweichung pro Woche.` : ''}</p>
      ${f.order ? `<button class="bbtn ok" type="button" data-fcin="${p.id}|${f.order}">${ICON.plus}Wareneingang +${f.order} buchen</button>` : '<p class="fc-why">Bestand reicht für Lieferzeit und Reichweite. Keine Bestellung nötig.</p>'}</div>`;
  }
  function fcIn(id, n) {
    const p = prod(id); if (!p || !(n > 0)) return; const snap = JSON.stringify(S), from = p.stock;
    setProd(id, { stock: from + n }); plog(id, 'Wareneingang +' + n + ' (Prognose-Vorschlag) · Bestand ' + from + ' → ' + (from + n)); addLog(p.name + ': Wareneingang +' + n);
    commit('stock', 'products'); bzToast(p.name + ' · Bestand ' + from + ' → ' + (from + n), 'check', undoAct(snap, 'Wareneingang'));
  }
  let _CM = null, _CMK = '', _CMc = null;
  function churnMap() {
    const cs = custs(), key = cs.length + '|' + S.orders.length + '|' + new Date().toDateString(); if (_CM && _CMK === key && cs === _CMc) return _CM;
    const m = new Map(); cs.forEach((c) => { const r = churnOf(c); if (r && r.risk) m.set(c.id, r); });
    _CMc = cs; _CMK = key; return (_CM = m);
  }

  /* ==========================================================================
     PRODUKTE & LAGER
     ========================================================================== */
  const PF = [['all', 'Alle'], ['low', 'Mindestbestand'], ['out', 'Ausverkauft'], ['off', 'Inaktiv'], ['new', 'Neu']];
  function pFilter(p, f, r) { const av = Math.max(0, p.stock - (r[p.id] || 0)); return f === 'all' || (f === 'low' && isLow(p, r)) || (f === 'out' && av <= 0 && p.active) || (f === 'off' && !p.active) || (f === 'new' && p.isNew); }
  function stk(p, r) { const av = Math.max(0, p.stock - (r[p.id] || 0)); if (!p.active) return '<span class="stk off">Inaktiv</span>'; if (av <= 0) return '<span class="stk out">Ausverkauft</span>'; if (av <= p.min) return '<span class="stk low">Niedrig</span>'; return '<span class="stk ok">OK</span>'; }
  function products() {
    const r = reservedMap(), low = lowList();
    const list = products_().filter((p) => pFilter(p, V.pf, r) && (!V.pq || norm(p.name + ' ' + p.sku + ' ' + p.country).includes(norm(V.pq))));
    const sel = V.sel, allSel = list.length > 0 && list.every((p) => sel.has(p.id));
    const qs = (p) => `<span class="qs"><button type="button" data-qs="${p.id}|-1" aria-label="${esc(p.name)}: Bestand minus 1, gedrückt halten minus 10">${ICON.minus}</button><b data-qsv="${p.id}">${p.stock}</b><button type="button" data-qs="${p.id}|1" aria-label="${esc(p.name)}: Bestand plus 1, gedrückt halten plus 10">${ICON.plus}</button></span>`;
    const tbl = `<div class="tbl-wrap"><table class="tbl ptbl"><thead><tr><th class="sel"><input type="checkbox" data-psel-all aria-label="Alle sichtbaren Produkte auswählen"${allSel ? ' checked' : ''}></th><th></th><th>Produkt</th><th>SKU</th><th>Kategorie</th><th>Herkunft</th><th class="num">Preis</th><th class="num">EK (Bsp.)</th><th class="num">Pfand</th><th class="num">Bestand</th><th class="num">Reserviert</th><th class="num">Verfügbar</th><th class="num">Min.</th><th class="num" title="Prognose: Tage bis der verfügbare Bestand aufgebraucht ist">Reicht ca.</th><th>Status</th></tr></thead><tbody>${list.map((p) => `<tr class="rowlink${p.active ? '' : ' off'}${sel.has(p.id) ? ' on' : ''}" data-pe="${p.id}" tabindex="0"><td class="sel"><input type="checkbox" data-psel="${p.id}" aria-label="${esc(p.name)} auswählen"${sel.has(p.id) ? ' checked' : ''}></td><td>${pimgQ(p)}</td><td><b>${esc(p.name)}</b>${p.isNew ? ' <span class="stk ok" style="background:#EADFFF;color:#5126D8">Neu</span>' : ''}</td><td>${esc(p.sku)}</td><td>${CATL[p.category]}</td><td>${esc(p.country)}</td><td class="num"><button class="qp" type="button" data-qp="${p.id}" aria-label="Preis von ${esc(p.name)} ändern">${eur(p.list)}</button>${p.promo ? `<i class="pr-tag">−${p.promo.pct} %</i>` : ''}</td><td class="num">${eur(p.cost)}</td><td class="num">${eur(p.depositInCents)}</td><td class="num">${qs(p)}</td><td class="num">${r[p.id] || 0}</td><td class="num"><b>${Math.max(0, p.stock - (r[p.id] || 0))}</b></td><td class="num">${p.min}</td><td class="num">${reach(p, r)}</td><td>${stk(p, r)}</td></tr>`).join('')}</tbody></table></div>`;
    const cards = `<div class="pcards">${list.map((p) => `<div class="pcard pq">${pimgQ(p)}<button class="pq-o" type="button" data-pe="${p.id}"><span style="min-width:0"><b>${esc(p.name)}</b><small>${esc(p.sku)} · ${eur(p.list)}${p.promo ? ` <i class="pr-tag">−${p.promo.pct} %</i>` : ''} · ${stk(p, r)}</small><small>reserviert ${r[p.id] || 0} · verfügbar ${Math.max(0, p.stock - (r[p.id] || 0))} · Min. ${p.min} · ${reach(p, r, true)}</small></span></button><span class="r">${qs(p)}<small>Bestand</small></span></div>`).join('')}</div>`;
    const bulk = sel.size ? `<div class="bulk" role="region" aria-label="Mehrfachauswahl"><b>${sel.size} ausgewählt</b><form id="bzBulk" class="bulk-f"><label class="sr" for="bzBv">Preisänderung</label><input class="b-inp" id="bzBv" name="v" placeholder="z. B. −10" inputmode="decimal" autocomplete="off"><select class="b-inp" name="u" aria-label="Einheit"><option value="pct">%</option><option value="eur">€</option></select><button class="bbtn pri" type="submit">Preise ändern</button></form><button class="bbtn" type="button" data-bulk="on">Aktivieren</button><button class="bbtn" type="button" data-bulk="off">Deaktivieren</button><button class="bbtn" type="button" data-bulk="new">Als „Neu“</button><button class="bbtn" type="button" data-bulk="clear">Auswahl aufheben</button></div>` : '';
    return `<div class="bz-h"><div><h2>Produkte &amp; Lager</h2><p>${mq('(min-width: 900px)') ? 'Preis antippen zum Ändern, Bestand mit − und + (gedrückt halten: Zehnerschritte), mehrere Produkte per Häkchen.' : 'Bestand mit − und + (gedrückt halten: Zehnerschritte). Für Preis, Foto und Details das Produkt antippen.'} Jede Änderung lässt sich rückgängig machen.</p></div><button class="bbtn pri" type="button" data-padd>${ICON.plus}Produkt hinzufügen</button></div>
      ${BizX.promoCard()}
      ${low.length && V.pf !== 'low' ? `<button class="alert" type="button" data-bz-low>${ICON.alert}<span>${low.length} Produkte erreichen ihren Mindestbestand.</span><em>Filtern</em></button>` : ''}
      <div class="bz-bar"><label class="sr" for="bzPq">Produkte durchsuchen</label><input class="b-inp" id="bzPq" type="search" placeholder="Name, SKU oder Herkunft" value="${esc(V.pq)}"></div>
      <div class="ftabs" role="group" aria-label="Produkte filtern">${PF.map(([k, l]) => `<button type="button" data-pf="${k}" aria-pressed="${V.pf === k}">${l}<span>${products_().filter((p) => pFilter(p, k, r)).length}</span></button>`).join('')}</div>
      ${mq('(min-width: 900px)') ? bulk : ''}${list.length ? (mq('(min-width: 900px)') ? tbl : cards) : '<div class="bcard" style="text-align:center;color:var(--b-mut)">Keine Produkte in diesem Filter.</div>'}`;
  }
  const products_ = () => products$();
  const pimgQ = (p, cls = '') => `<label class="pimg-q ${cls}" title="Foto ändern"><span class="art">${ART.product(p, { plain: true })}</span><i aria-hidden="true">${ICON.camera}</i><input type="file" accept="image/jpeg,image/png,image/webp" data-pimg="${p.id}" class="sr" aria-label="Foto für ${esc(p.name)} ${p.img ? 'ersetzen' : 'hochladen'}"></label>`;
  const PCOL = { '#D91E3A': ['Cherry', '#FFD3DD'], '#6236E8': ['Purple', '#E6DEFF'], '#FFDC45': ['Yellow', '#FFF3B8'], '#3FBF5A': ['Grün', '#D6F5DD'], '#FF8A5B': ['Pfirsich', '#FFE0D2'], '#1FA0E0': ['Blau', '#D4EEFB'] };
  const MOT = [['star', 'Stern'], ['cherry', 'Kirsche'], ['lemon', 'Zitrone'], ['mango', 'Mango'], ['grape', 'Traube'], ['chili', 'Chili'], ['corn', 'Mais'], ['strawberry', 'Erdbeere']];
  const marg = (pr, cost) => (pr > 0 ? (pr - cost) / pr : 0);
  function pvHTML(p) { return `<div class="pv-c"><span class="pv-art" style="background:${p.color}">${ART.product(p, { plain: true })}</span><b>${esc(p.name)}</b><small>${esc(p.country)}</small><span class="pv-p">${eur(p.priceInCents)}</span></div><small class="pv-l">Vorschau im Shop</small>`; }
  /* Formularwerte auf eine Produktkopie anwenden (Vorschau und Speichern) */
  function pDraft(p, fd) {
    const q = Object.assign({}, p, { illustration: Object.assign({}, p.illustration) }), col = String(fd.get('col') || ''), mot = String(fd.get('mot') || ''), pr = parseEur(fd.get('price'));
    q.name = String(fd.get('name') || '').trim() || p.name; if (pr > 0) q.priceInCents = pr;
    if (col && PCOL[col]) { q.color = PCOL[col][1]; q.illustration.c1 = col; }
    if (mot) q.illustration.motif = mot;
    return q;
  }
  function prodDrawer(p) {
    const r = reserved(p.id), av = Math.max(0, p.stock - r), st = prodStats(p.id), m = p.list - p.cost, mg = marg(p.list, p.cost), L = S.plog[p.id] || [];
    return `<div class="pe-top"><label class="pv pv-drop" title="Foto ändern: antippen oder Bild hierher ziehen" data-pdrop="${p.id}"><span id="bzPv" aria-live="polite">${pvHTML(p)}</span><span class="pv-cam">${ICON.camera}${p.img ? 'Foto ändern' : 'Foto hinzufügen'}</span><input type="file" accept="image/jpeg,image/png,image/webp" data-pimg="${p.id}" class="sr" tabindex="-1" aria-hidden="true"></label><div class="pe-img"><b>${esc(p.name)}</b><small>${esc(p.sku)} · ${CATL[p.category]} · ${esc(p.country)}</small>${stk(p, reservedMap())}
        <div class="pe-ib"><label class="bbtn">${ICON.camera}${p.img ? 'Foto ersetzen' : 'Foto hochladen'}<input type="file" accept="image/jpeg,image/png,image/webp" data-pimg="${p.id}" class="sr"></label>${p.img ? `<button class="bbtn warn" type="button" data-pimg-del="${p.id}">Foto entfernen</button>` : ''}</div>
        <small>Bild antippen, hierher ziehen oder den Knopf nutzen. Das Foto wird auf diesem Gerät auf 400 × 500 px verkleinert und lokal gespeichert.</small></div></div>
      <div class="dl"><div><span>Bestand</span><b>${p.stock}</b></div><div><span>Reserviert</span><b>${r}</b></div><div><span>Verfügbar</span><b>${av}</b></div><div><span>Mindestbestand</span><b>${p.min}</b></div></div>
      ${fcCard(p, av)}
      <div class="bcard" style="background:#F7F5F9;border:0"><h3 style="margin-bottom:8px">Letzte 30 Tage <small>Demodaten</small></h3><div class="dl" style="grid-template-columns:repeat(3,1fr)"><div style="background:#fff"><span>Verkauft</span><b>${st.q}×</b></div><div style="background:#fff"><span>Umsatz</span><b>${eur(st.rev)}</b></div><div style="background:#fff"><span>Marge (geschätzt)</span><b>${eur(m * st.q)}</b></div></div><p style="font-size:.76rem;color:var(--b-mut);margin-top:6px">Marge = (Preis − Beispiel-Einkaufspreis) × Menge · Schätzung, keine Buchhaltung.</p></div>
      <form class="bform" id="bzPForm" data-id="${p.id}" novalidate>
        <label class="full">Name<input class="b-inp" name="name" value="${esc(p.name)}" maxlength="40" required></label>
        <label>Preis (€)<input class="b-inp" name="price" value="${eurIn(p.list)}" inputmode="decimal" required></label>
        <label>EK Beispiel (€)<input class="b-inp" name="cost" value="${eurIn(p.cost)}" inputmode="decimal"></label>
        <p class="full mg ${mg < .15 ? 'bad' : 'ok'}" id="bzPMg">Marge ${Math.round(mg * 100)} %${mg < .15 ? ' · unter 15 %' : ''}</p>
        <label>Farbe<select class="b-inp" name="col"${p.img ? ' disabled' : ''}><option value="">Wie bisher</option>${Object.entries(PCOL).map(([k, [l]]) => `<option value="${k}">${l}</option>`).join('')}</select></label>
        <label>Motiv<select class="b-inp" name="mot"${p.img ? ' disabled' : ''}><option value="">Wie bisher</option>${MOT.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label>
        <label>Mindestbestand<input class="b-inp" name="min" value="${p.min}" inputmode="numeric"></label>
        <label>Bestand korrigieren<span style="display:flex;gap:6px"><button class="bbtn" type="button" data-sd="-1" aria-label="Bestand minus 1">${ICON.minus}</button><input class="b-inp" name="stock" value="${p.stock}" inputmode="numeric" style="text-align:center" aria-label="Bestand"><button class="bbtn" type="button" data-sd="1" aria-label="Bestand plus 1">${ICON.plus}</button></span></label>
        <label class="full">Grund der Korrektur<select class="b-inp" name="why"><option>Wareneingang</option><option>Inventur</option><option>Bruch / MHD</option><option>Sonstiges</option></select></label>
        <label class="chk full"><input type="checkbox" name="isNew"${p.isNew ? ' checked' : ''}> Als „Neu“ markieren</label>
        <label class="chk full"><input type="checkbox" name="active"${p.active ? ' checked' : ''}> Im Shop aktiv</label>
        <p class="full err" id="bzPErr" role="alert" style="color:var(--b-acc2);font-weight:700;font-size:.85rem"></p>
        <button class="bbtn pri full" type="submit">${ICON.save}Speichern</button>
        <button class="bbtn warn full" type="button" data-ptoggle="${p.id}">${p.active ? 'Deaktivieren' : 'Wieder aktivieren'}</button>
      </form>
      <div><b style="font-size:.84rem">Änderungsprotokoll</b><ul class="log" style="margin-top:6px">${L.slice(0, 10).map((l) => `<li><b>${fmtT(l.t)}</b> · ${esc(l.txt)} <span class="who">· ${esc(l.who)}</span></li>`).join('') || '<li>Noch keine Änderungen.</li>'}</ul></div>`;
  }
  function qPriceEdit(b) {
    const id = b.dataset.qp, p = prod(id); if (!p) return;
    const i = document.createElement('input'); i.className = 'b-inp qp-in'; i.value = eurIn(p.list); i.inputMode = 'decimal'; i.dataset.qpi = id; i.setAttribute('aria-label', 'Neuer Preis für ' + p.name + ', Enter speichert, Esc bricht ab');
    b.replaceWith(i); i.focus(); i.select();
  }
  function qPriceSave(i, cancel) {
    if (i.dataset.done) return; i.dataset.done = '1';
    const id = i.dataset.qpi, p = prod(id), pr = parseEur(i.value);
    if (cancel || !p || pr === p.list) return render();
    if (!(pr > 0 && pr <= 99999)) { bzToast('Preis bitte als Betrag, z. B. 3,49.', 'alert'); return render(); }
    const snap = JSON.stringify(S), txt = 'Preis ' + eur(p.list) + ' → ' + eur(pr), mg = marg(pr, p.cost);
    setProd(id, { priceInCents: pr }); plog(id, txt + ' (Schnellbearbeitung)'); addLog(p.name + ': ' + txt); commit('products', 'stock');
    bzToast(p.name + ' · ' + eur(pr) + (mg < .15 ? ' · Achtung: Marge nur ' + Math.round(mg * 100) + ' %' : ''), mg < .15 ? 'alert' : 'check', undoAct(snap, 'Preis'));
  }
  let qsT = 0, qsSnap = null, qsId = null, qsFrom = 0;
  function qStep(id, d) {
    const p = prod(id); if (!p) return; const nv = clamp(p.stock + d, 0, 9999); if (nv === p.stock) return;
    if (qsId !== id) { qFlush(); qsSnap = JSON.stringify(S); qsId = id; qsFrom = p.stock; }
    setProd(id, { stock: nv });
    $$(`[data-qsv="${id}"]`).forEach((el) => { el.textContent = nv; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); });
    clearTimeout(qsT); qsT = setTimeout(qFlush, 900);
  }
  function qFlush() {
    clearTimeout(qsT); if (!qsId) return; const id = qsId, p = prod(id), snap = qsSnap, from = qsFrom; qsId = null;
    if (!p || p.stock === from) return;
    const txt = 'Bestand ' + from + ' → ' + p.stock; plog(id, txt + ' (Schnellkorrektur)'); addLog(p.name + ': ' + txt); checkLow([id]); commit('stock');
    bzToast(p.name + ' · Bestand ' + p.stock, 'check', undoAct(snap, 'Bestand'));
  }
  function bulkAct(k) {
    const ids = [...V.sel].filter((id) => prod(id)); if (k === 'clear' || !ids.length) { V.sel.clear(); return render(); }
    const snap = JSON.stringify(S), patch = { on: { active: true }, off: { active: false }, new: { isNew: true } }[k], txt = { on: 'aktiviert', off: 'deaktiviert', new: 'als „Neu“ markiert' }[k];
    ids.forEach((id) => { setProd(id, patch); plog(id, txt + ' (Mehrfachauswahl)'); });
    addLog(ids.length + ' Produkte ' + txt); commit('stock', 'products'); bzToast(ids.length + ' Produkte ' + txt + '.', 'check', undoAct(snap));
  }
  function bulkPrice(f) {
    const fd = new FormData(f), raw = String(fd.get('v') || '').trim().replace(/[−–]/g, '-').replace(',', '.'), v = parseFloat(raw), u = fd.get('u');
    if (!/^[+-]?\d+(\.\d{1,2})?$/.test(raw) || !v) return bzToast('Änderung bitte als Zahl, z. B. −10 oder 5.', 'alert');
    if (u === 'pct' && (v <= -90 || v > 200)) return bzToast('Prozent bitte zwischen −90 und +200.', 'alert');
    const ids = [...V.sel].filter((id) => prod(id)), nw = ids.map((id) => { const p = prod(id); return [p, u === 'pct' ? Math.round(p.list * (1 + v / 100)) : p.list + Math.round(v * 100)]; });
    if (nw.some(([, x]) => !(x > 0 && x <= 99999))) return bzToast('Mindestens ein Preis würde unter 0,01 € fallen.', 'alert');
    const snap = JSON.stringify(S), low = nw.filter(([p, x]) => marg(x, p.cost) < .15).length;
    nw.forEach(([p, x]) => { setProd(p.id, { priceInCents: x }); plog(p.id, 'Preis ' + eur(p.list) + ' → ' + eur(x) + ' (Mehrfachauswahl ' + (v > 0 ? '+' : '') + String(v).replace('.', ',') + (u === 'pct' ? ' %' : ' €') + ')'); });
    addLog(ids.length + ' Preise geändert (' + (v > 0 ? '+' : '') + String(v).replace('.', ',') + (u === 'pct' ? ' %' : ' €') + ')'); commit('products', 'stock');
    bzToast(ids.length + ' Preise geändert' + (low ? ' · ' + low + '× Marge unter 15 %' : '') + '.', low ? 'alert' : 'check', undoAct(snap, 'Preisänderung'));
  }
  function shrink(file) {
    return new Promise((res, rej) => {
      const fr = new FileReader(); fr.onerror = rej;
      fr.onload = () => { const img = new Image(); img.onerror = rej; img.onload = () => { const W = 400, H = 500, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, W, H); const k = Math.max(W / img.width, H / img.height), w = img.width * k, h = img.height * k; x.drawImage(img, (W - w) / 2, (H - h) / 2, w, h); res(c.toDataURL('image/jpeg', .82)); }; img.src = fr.result; };
      fr.readAsDataURL(file);
    });
  }
  async function pImg(id, file) {
    const p = prod(id); if (!p || !file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return bzToast('Bitte ein JPG-, PNG- oder WebP-Bild wählen.', 'alert');
    if (file.size > 15e6) return bzToast('Das Bild ist zu groß (max. 15 MB).', 'alert');
    let url; try { url = await shrink(file); } catch (e) { return bzToast('Das Bild konnte nicht gelesen werden.', 'alert'); }
    if (!okImg(url)) return bzToast('Das Bild konnte nicht umgewandelt werden.', 'alert');
    if (JSON.stringify(S).length + url.length > 4.2e6) return bzToast('Der Speicher auf diesem Gerät ist voll. Entferne zuerst andere Fotos.', 'alert');
    const snap = JSON.stringify(S); setProd(id, { img: url }); plog(id, p.img ? 'Foto ersetzt' : 'Foto hochgeladen'); addLog(p.name + ': Foto ' + (p.img ? 'ersetzt' : 'hochgeladen')); commit('products', 'stock');
    bzToast('Foto für ' + p.name + ' gespeichert.', 'camera', undoAct(snap, 'Foto'));
  }
  function addDrawer() {
    return `<form class="bform" id="bzAdd" novalidate>
      <label class="full">Name<input class="b-inp" name="name" required maxlength="40" placeholder="z. B. Lychee Soda"></label>
      <label>Kategorie<select class="b-inp" name="category"><option value="candy">Candy</option><option value="drinks">Drinks (0,25 € Pfand)</option><option value="snacks">Snacks</option></select></label>
      <label>Herkunft<input class="b-inp" name="country" required maxlength="24" placeholder="Japan"></label>
      <label>Preis (€)<input class="b-inp" name="price" required inputmode="decimal" placeholder="3,49"></label>
      <label>EK Beispiel (€)<input class="b-inp" name="cost" inputmode="decimal" placeholder="1,80"></label>
      <label>Bestand<input class="b-inp" name="stock" inputmode="numeric" value="20"></label>
      <label>Mindestbestand<input class="b-inp" name="min" inputmode="numeric" value="8"></label>
      <label>Farbe<select class="b-inp" name="color"><option value="#D91E3A">Cherry</option><option value="#6236E8">Purple</option><option value="#FFDC45">Yellow</option><option value="#3FBF5A">Grün</option><option value="#FF8A5B">Pfirsich</option></select></label>
      <label>Motiv<select class="b-inp" name="motif"><option value="star">Stern</option><option value="cherry">Kirsche</option><option value="lemon">Zitrone</option><option value="mango">Mango</option><option value="grape">Traube</option><option value="chili">Chili</option><option value="corn">Mais</option><option value="strawberry">Erdbeere</option></select></label>
      <label class="full">Foto (optional)<input class="b-inp b-file" type="file" name="photo" accept="image/jpeg,image/png,image/webp"></label>
      <label class="chk full"><input type="checkbox" name="isNew" checked> Als „Neu“ markieren</label>
      <p class="full" id="bzAErr" role="alert" style="color:var(--b-acc2);font-weight:700;font-size:.85rem"></p>
      <button class="bbtn pri full" type="submit">${ICON.plus}Produkt anlegen</button></form>`;
  }
  function saveProd(f) {
    const id = f.dataset.id, p = prod(id), fd = new FormData(f), err = $('#bzPErr');
    const name = String(fd.get('name')).trim(), pr = parseEur(fd.get('price')), cost = fd.get('cost') ? parseEur(fd.get('cost')) : p.cost, min = int(fd.get('min'), -1), stock = int(fd.get('stock'), -1);
    if (name.length < 2) return (err.textContent = 'Bitte einen Namen angeben.');
    if (!(pr > 0 && pr <= 99999)) return (err.textContent = 'Preis bitte als Betrag angeben, z. B. 3,49.');
    if (!(cost >= 0 && cost <= 99999)) return (err.textContent = 'Einkaufspreis ungültig.');
    if (min < 0 || min > 999) return (err.textContent = 'Mindestbestand: ganze Zahl ab 0.');
    if (stock < 0 || stock > 9999) return (err.textContent = 'Bestand: ganze Zahl von 0 bis 9999.');
    const mg = marg(pr, cost), mk = pr + '|' + cost;
    if (mg < .15 && f.dataset.mok !== mk) { f.dataset.mok = mk; err.textContent = (pr <= cost ? 'Achtung: Der Preis liegt nicht über dem Einkauf. ' : 'Achtung: Marge nur ' + Math.round(mg * 100) + ' % (Ziel ab 15 %). ') + 'Zum Bestätigen nochmal „Speichern“ drücken.'; return; }
    const snap = JSON.stringify(S), dr = pDraft(p, fd), ch = [];
    if (dr.color !== p.color || dr.illustration.motif !== (p.illustration || {}).motif) ch.push('Aussehen geändert');
    if (cost !== p.cost) ch.push('EK ' + eur(p.cost) + ' → ' + eur(cost));
    if (pr !== p.list) ch.push('Preis ' + eur(p.list) + ' → ' + eur(pr));
    if (stock !== p.stock) ch.push('Bestand ' + p.stock + ' → ' + stock + ' (' + fd.get('why') + ')');
    if (name !== p.name) ch.push('Name → ' + name);
    if (min !== p.min) ch.push('Mindestbestand → ' + min);
    if (!!fd.get('isNew') !== !!p.isNew) ch.push(fd.get('isNew') ? 'als „Neu“ markiert' : '„Neu“ entfernt');
    if (!!fd.get('active') !== !!p.active) ch.push(fd.get('active') ? 'aktiviert' : 'deaktiviert');
    setProd(id, Object.assign({ name, priceInCents: pr, cost, min, stock, isNew: !!fd.get('isNew'), active: !!fd.get('active') }, dr.color !== p.color || dr.illustration.motif !== (p.illustration || {}).motif ? { color: dr.color, illustration: dr.illustration } : {}));
    if (ch.length) plog(id, ch.join(' · '));
    addLog(p.name + ': ' + (ch.join(' · ') || 'gespeichert'));
    if (stock < reserved(id)) bzToast('Achtung: Bestand liegt unter den Reservierungen.', 'alert', undoAct(snap)); else bzToast(name + ' gespeichert.', 'check', undoAct(snap));
    if (stock !== p.stock) checkLow([id]);
    commit('stock', 'products');
  }
  function addProd(f) {
    const fd = new FormData(f), err = $('#bzAErr');
    const name = String(fd.get('name')).trim(), country = String(fd.get('country')).trim(), cat = String(fd.get('category')), pr = parseEur(fd.get('price')), cost = fd.get('cost') ? parseEur(fd.get('cost')) : Math.round(pr * .52), stock = int(fd.get('stock'), -1), min = int(fd.get('min'), -1);
    if (name.length < 2) return (err.textContent = 'Bitte einen Namen angeben.');
    if (country.length < 2) return (err.textContent = 'Bitte die Herkunft angeben.');
    if (!(pr > 0 && pr <= 99999)) return (err.textContent = 'Preis bitte als Betrag angeben, z. B. 3,49.');
    if (stock < 0 || min < 0) return (err.textContent = 'Bestand und Mindestbestand: ganze Zahlen ab 0.');
    if (products$().some((p) => norm(p.name) === norm(name))) return (err.textContent = 'Ein Produkt mit diesem Namen gibt es schon.');
    const color = String(fd.get('color')), motif = String(fd.get('motif')), words = name.toUpperCase().split(/\s+/), lab = [words[0].slice(0, 10), words.slice(1).join(' ').slice(0, 12)];
    const light = { '#D91E3A': '#FFD3DD', '#6236E8': '#E6DEFF', '#FFDC45': '#FFF3B8', '#3FBF5A': '#D6F5DD', '#FF8A5B': '#FFE0D2' }[color];
    const ill = cat === 'drinks' ? { type: 'can', c1: color, c2: '#FFFFFF', motif, label: lab } : cat === 'snacks' ? { type: 'bag', c1: color, c2: '#FFDC45', motif, label: lab } : { type: 'pouch', c1: color, c2: '#FFFFFF', gum: 'bears', g: [color, '#FFDC45', '#FFFFFF'], motif, label: lab };
    const id = 'x-' + Date.now().toString(36), n = S.custom.length;
    S.custom.push({ id, name, category: cat, country, description: 'Neu im Sortiment.', priceInCents: pr, depositInCents: cat === 'drinks' ? 25 : 0, weight: cat === 'drinks' ? '330 ml' : '100 g', flavor: 'Neu', color: light, illustration: ill, stock, min, cost, isNew: !!fd.get('isNew'), isFeatured: false, tags: [], active: true, sku: 'DD-' + SKU_C[cat] + '-' + (201 + n) });
    dirty(); addLog('Produkt angelegt: ' + name + ' · ' + eur(pr)); commit('stock', 'products');
    bzToast(name + ' ist jetzt im Shop.'); V.drawer = { type: 'prod', id }; render();
    const ph = fd.get('photo'); if (ph && ph.size) pImg(id, ph);
  }

  /* ==========================================================================
     KUNDENCLUB
     ========================================================================== */
  function custStats(c) {
    const live = S.orders.filter((o) => o.cust === c.id && o.status !== 'cancelled');
    const hs = (c.hist || []).concat(live.map((o) => ({ t: o.createdAt, total: o.totals.total, L: o.lines.map((l) => [l.id, l.qty]), live: true, code: o.code, status: o.status })));
    const visits = hs.length, avg = visits ? Math.round(hs.reduce((a, o) => a + o.total, 0) / visits) : 0, last = hs.reduce((a, o) => Math.max(a, o.t), c.last || 0);
    const f = {}; hs.forEach((o) => o.L.forEach(([id, q]) => (f[id] = (f[id] || 0) + q)));
    const favs = Object.entries(f).sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]);
    return { hs: hs.sort((a, b) => b.t - a.t), visits, avg, last, favs };
  }
  function customers() {
    const R = range('30'), k = kpis(R), cs = custs(), req = S.settings.stampsReq;
    const full = cs.filter((c) => c.stamps >= req).length;
    const risk = churnMap(), list = cs.filter((c) => (V.cf !== 'risk' || risk.has(c.id)) && (!V.cq || norm(c.name + ' ' + c.no).includes(norm(V.cq))));
    const card = (ic, l, v, d = '') => `<div class="bkpi"><small>${ICON[ic]}${l}</small><b>${v}</b>${d}</div>`;
    return `<div class="bz-h"><div><h2>Kundenclub</h2><p>Stempel, Prämien und Besuche deiner Club-Mitglieder (letzte 30 Tage).</p></div><span class="bz-flag">Demodaten</span></div>
      <div class="bk">${card('users', 'Mitglieder', num(k.members))}${card('sparkle', 'Neu (30 T.)', '+' + k.fresh)}${card('repeat', 'Wiederkehrend', pct(k.returning))}${card('cal', 'Ø Besuche / Monat', k.freq.toLocaleString('de-DE', { maximumFractionDigits: 1 }))}${card('star', 'Stempel (30 T.)', num(k.stamps))}${card('card', 'Volle Karten', num(full))}${card('gift', 'Prämien (30 T.)', num(k.rewards))}</div>
      <div class="bz-bar"><label class="sr" for="bzCq">Mitglieder suchen</label><input class="b-inp" id="bzCq" type="search" placeholder="Name oder Kundennummer" value="${esc(V.cq)}"></div>
      <div class="ftabs" role="group" aria-label="Mitglieder filtern"><button type="button" data-cfl="all" aria-pressed="${V.cf !== 'risk'}">Alle<span>${cs.length}</span></button><button type="button" data-cfl="risk" aria-pressed="${V.cf === 'risk'}">Abwanderungs-Risiko<span>${risk.size}</span></button></div>
      ${V.cf === 'risk' ? `<p class="bz-note">${ICON.info}Regel: seit dem letzten Besuch mindestens ${String(AI.churnK).replace('.', ',')}× so lange wie der persönliche übliche Abstand und mindestens 7 Tage. Erst ab 3 Besuchen.</p>` : ''}
      <div class="pcards">${list.slice(0, V.cn).map((c) => `<button class="pcard" type="button" data-cu="${c.id}"><span class="art" style="display:grid;place-items:center;border-radius:12px;background:${c.gen ? '#F1EDF5' : '#1C1622'};color:${c.gen ? '#1C1622' : '#FFDC45'};font-weight:800;font-size:1.2rem;height:44px">${esc(c.name[0])}</span><span style="min-width:0"><b>${esc(c.name)}${c.id === S.me ? ' · Demo-Profil' : ''}</b><small>Nr. ${esc(c.no)} · ${c.gen ? 'Beispielmitglied' : 'Präsentationskunde'}</small>${(() => { const nx = msgNext(c.id); return nx ? `<small class="nx">${ICON.bell}${MSG[nx.m.k].l} · ${esc(nx.o.code)} · ${hhmm(nx.m.due)}</small>` : ''; })()}${risk.has(c.id) ? `<small class="rk">${ICON.alert}Risiko · ${risk.get(c.id).since} T nicht da</small>` : ''}</span><span class="r"><b>${c.stamps}/${req}</b><span class="stk ${c.stamps >= req ? 'ok' : 'off'}">${c.stamps >= req ? 'Prämie bereit' : 'Stempel'}</span></span></button>`).join('')}</div>
      ${list.length ? '' : '<div class="bcard" style="text-align:center;color:var(--b-mut)">Niemand in diesem Filter.</div>'}${list.length > V.cn ? `<button class="bbtn" type="button" data-cmore>Weitere ${Math.min(40, list.length - V.cn)} von ${list.length - V.cn} anzeigen</button>` : ''}
      <section class="bcard"><h3>Änderungsprotokoll <small>lokal</small></h3><ul class="log">${S.log.slice(0, 8).map((l) => `<li><b>${fmtT(l.t)}</b> · ${esc(l.txt)}</li>`).join('') || '<li>Noch keine Einträge.</li>'}</ul></section>`;
  }
  function custDrawer(c) {
    const st = custStats(c), req = S.settings.stampsReq, nx = msgNext(c.id), on = chanOn(c.id), H = msgHist(c.id, 6), op = S.orders.some((o) => o.cust === c.id && OPEN.includes(o.status));
    const ntc = `<div class="bcard ntc"><h3>Benachrichtigungen <small>Demo · auf diesem Gerät</small></h3>
      <div class="ntc-n${nx ? ' on' : ''}"><i>${nx ? ICON.clock : ICON.bell}</i><span><small>Nächste Benachrichtigung</small><b>${nx ? MSG[nx.m.k].l + ' zu ' + esc(nx.o.code) + ' · ' + dayWord(nx.m.due) + ' ' + hhmm(nx.m.due) : 'Keine geplant'}</b><small>${nx ? '<time data-cd="' + nx.m.due + '">' + inMin(nx.m.due) + '</time>' : op ? 'Wird bei „Abholbereit“ geplant' : 'Keine offene Abholung'}</small></span></div>
      <div class="ntc-t"><span><b>Abhol-Hinweise</b><small>${c.id === S.me ? 'Stellt die Person selbst im Profil ein' : on ? 'An: Hinweise erscheinen in der App' : 'Aus: es wird nichts angezeigt'}</small></span><button class="tgl" type="button" role="switch" data-cmute="${c.id}" aria-checked="${on}" aria-label="Abhol-Hinweise für ${esc(c.name)}"${c.id === S.me ? ' disabled' : ''}></button></div>
      <ul class="log">${H.map(({ o, m }) => `<li><b>${fmtT(m.at)}</b> · ${MSG[m.k].l} · ${esc(o.code)}${m.st === 'off' ? ' · nicht angezeigt (Hinweise aus)' : ''}</li>`).join('') || '<li>Noch keine Mitteilungen.</li>'}</ul></div>`;
    const ch = churnOf(c), wb = S.wb[c.id], wbOn = wb && Date.now() - wb < 14 * DAY;
    const chc = ch ? `<div class="bcard churn${ch.risk ? ' on' : ''}"><h3>${ch.risk ? 'Abwanderungs-Risiko' : 'Besuchsrhythmus'} <small>Regel, lokal berechnet</small></h3>
      <p>${ch.risk ? `War <b>${ch.since} Tage</b> nicht da, kommt sonst etwa alle <b>${ch.med} Tage</b> (${ch.visits} Besuche).` : `Kommt etwa alle ${ch.med} Tage, zuletzt vor ${ch.since === 0 ? 'weniger als einem Tag' : ch.since + ' Tag' + (ch.since === 1 ? '' : 'en')} (${ch.visits} Besuche).`}</p>
      ${ch.risk ? (wbOn ? `<p class="wb-d">${ICON.check}Rückhol-Bonus am ${new Date(wb).toLocaleDateString('de-DE')} angeboten.</p>` : `<button class="bbtn ok" type="button" data-winback="${c.id}">${ICON.gift}Rückhol-Bonus anbieten</button><small>${c.id === S.me ? 'Demo-Profil: +50 Kronkorken werden direkt gutgeschrieben.' : 'Demo: wird nur protokolliert, es wird nichts gesendet.'}</small>`) : ''}</div>` : '';
    return `${chc}${ntc}<div class="dl"><div><span>Kundennummer</span><b>${esc(c.no)}</b></div><div><span>Mitglied seit</span><b>${new Date(dayStart(c.joined || 0)).toLocaleDateString('de-DE', { timeZone: 'UTC', month: 'short', year: 'numeric' })}</b></div><div><span>Besuche</span><b>${st.visits}</b></div><div><span>Ø Warenkorb</span><b>${eur(st.avg)}</b></div><div><span>Letzter Besuch</span><b>${st.last ? new Date(st.last).toLocaleDateString('de-DE') : '—'}</b></div><div><span>Prämien eingelöst</span><b>${c.rewards || 0}</b></div></div>
      <div class="bcard" style="background:#F7F5F9;border:0"><h3>Stempelkarte <small>${c.stamps}/${req}</small></h3><div style="display:flex;gap:6px;margin-bottom:12px">${Array.from({ length: req }, (_, i) => `<i style="flex:1;height:10px;border-radius:5px;background:${i < c.stamps ? '#6236E8' : '#E2DCE8'}"></i>`).join('')}</div>
        <div class="oc-a"><button class="bbtn" type="button" data-cst="${c.id}|-1"${c.stamps <= 0 ? ' disabled' : ''}>${ICON.minus}Stempel</button><button class="bbtn" type="button" data-cst="${c.id}|1"${c.stamps >= req ? ' disabled' : ''}>${ICON.plus}Stempel</button><button class="bbtn ok" type="button" data-crd="${c.id}"${c.stamps >= req ? '' : ' disabled'}>${ICON.gift}Prämie einlösen</button></div>
        <p style="font-size:.76rem;color:var(--b-mut);margin-top:8px">Manuelle Änderungen werden bestätigt und im lokalen Protokoll vermerkt.</p></div>
      <div><b style="font-size:.84rem">Lieblingsprodukte</b><div style="display:flex;gap:8px;margin-top:6px;flex-wrap:wrap">${st.favs.map((id) => { const p = prod(id) || base(id); return p ? `<span class="stk off" style="background:#F1EDF5;color:#1C1622">${esc(p.name)}</span>` : ''; }).join('') || '<span style="color:var(--b-mut);font-size:.84rem">Noch keine Daten.</span>'}</div></div>
      <div><b style="font-size:.84rem">Verlauf</b><ul class="log" style="margin-top:6px">${st.hs.slice(0, 8).map((o) => `<li><b>${new Date(o.t).toLocaleDateString('de-DE')}</b> · ${eur(o.total)}${o.live ? ' · ' + esc(o.code) + ' (' + STATUS[o.status] + ')' : ''}</li>`).join('') || '<li>Keine Besuche.</li>'}</ul></div>
      ${(c.log || []).length ? `<div><b style="font-size:.84rem">Protokoll</b><ul class="log" style="margin-top:6px">${c.log.slice(0, 6).map((l) => `<li><b>${fmtT(l.t)}</b> · ${esc(l.txt)}</li>`).join('')}</ul></div>` : ''}`;
  }
  async function adjStamp(id, d) {
    const c = cust(id); if (!c) return; const req = S.settings.stampsReq, nv = clamp(c.stamps + d, 0, req);
    if (nv === c.stamps) return;
    const k = await confirmDlg({ title: 'Stempel anpassen?', html: `<p>${esc(c.name)}: ${c.stamps} → <b>${nv}</b> von ${req} Stempeln. Die Änderung wird protokolliert.</p>`, actions: [{ k: 'y', label: 'Bestätigen', cls: 'btn-k' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] });
    if (k !== 'y') return;
    const ref = custRef(id); const before = ref.stamps; ref.stamps = nv; logCust(id, 'Stempel manuell ' + (d > 0 ? '+1' : '−1') + ' → ' + nv + '/' + req);
    if (before < req && nv >= req) issueVoucher(id, 'adj-' + Date.now().toString(36));
    if (before >= req && nv < req) { const v = openVoucher(id); if (v) { S.vouchers = S.vouchers.filter((x) => x !== v); if (id === S.me) S.reward = null; logCust(id, 'Offener Gutschein ' + v.id + ' zurückgezogen'); } }
    invalidateCust(); commit('club'); bzToast(c.name + ': ' + nv + '/' + req + ' Stempel');
  }
  async function redeem(id) {
    const c = cust(id); if (!c || c.stamps < S.settings.stampsReq) return;
    const k = await confirmDlg({ title: 'Prämie einlösen?', html: `<p>${esc(c.name)} erhält einen Gratis-Snack bis ${eur(S.settings.rewardMax)}. Die Stempelkarte startet danach wieder bei 0.</p>`, actions: [{ k: 'y', label: 'Einlösen', cls: 'btn-k' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] });
    if (k !== 'y') return;
    const ref = custRef(id); if (ref.stamps < S.settings.stampsReq) return; ref.stamps = 0; ref.rewards = (ref.rewards || 0) + 1;
    const v = openVoucher(id); if (v) { v.status = 'redeemed'; v.redeemedAt = Date.now(); v.instore = true; }
    if (id === S.me && S.reward) S.reward = null;
    logCust(id, 'Prämie im Laden eingelöst'); invalidateCust(); commit('club', 'cart'); bzToast('Prämie für ' + c.name + ' eingelöst.', 'gift');
  }
  function winback(id) {
    const c = cust(id); if (!c) return; const snap = JSON.stringify(S); S.wb[id] = Date.now();
    if (id === S.me) { kkAdd(50, 'Rückhol-Bonus', 'bonus', 'wb-' + Date.now().toString(36)); logCust(id, 'Rückhol-Bonus: +50 Kronkorken gutgeschrieben'); commit('club', 'user'); }
    else { logCust(id, 'Rückhol-Bonus angeboten (Demo, nichts gesendet)'); commit('club'); }
    bzToast(id === S.me ? 'Demo-Profil: +50 Kronkorken gutgeschrieben.' : 'Vermerkt. In der Demo wird nichts gesendet.', 'gift', undoAct(snap, 'Rückhol-Bonus'));
  }
  function logCust(id, txt) { const n = S.cust.find((c) => c.id === id); if (n) { n.log = n.log || []; n.log.unshift({ t: Date.now(), txt }); } addLog((cust(id) || {}).name + ': ' + txt); }

  /* ==========================================================================
     EINSTELLUNGEN
     ========================================================================== */
  function settings() {
    const s = V.draft || S.settings, d = defaultSettings();
    const f = (n, l, v, a = '') => `<label>${l}<input class="b-inp" name="${n}" value="${esc(v)}" ${a}></label>`;
    return `<div class="bz-h"><div><h2>Einstellungen</h2><p>Neue Warenkörbe nutzen die neuen Werte sofort. Bestehende Reservierungen behalten ihre Preise.</p></div></div>
      <form id="bzSet" novalidate style="display:grid;gap:14px">
        <section class="bcard"><h3>Geschäft</h3><div class="bform">${f('name', 'Name', s.name, 'maxlength="40" class="b-inp full"')}${f('address', 'Adresse', s.address, 'maxlength="80"')}<label class="full">Öffnungszeiten (Beispiel)<input class="b-inp" name="hours" value="${esc(s.hours)}" maxlength="60"></label></div></section>
        <section class="bcard"><h3>Abholung</h3><div class="bform"><label>Abholung ab<input class="b-inp" type="time" name="open" value="${hm(s.open)}" step="1800"></label><label>Abholung bis<input class="b-inp" type="time" name="close" value="${hm(s.close)}" step="1800"></label>${f('prep', 'Vorbereitungszeit (Min.)', s.prep, 'inputmode="numeric"')}</div></section>
        <section class="bcard"><h3>Abholrabatt</h3><div class="bform">${f('pct', 'Rabatt (%)', s.pct, 'inputmode="numeric"')}${f('threshold', 'ab Warenwert (€)', eurIn(s.threshold), 'inputmode="decimal"')}</div><p style="font-size:.78rem;color:var(--b-mut);margin-top:8px">Pfand wird nie rabattiert. Kein Doppelrabatt. Standard: ${d.pct} % ab ${eur(d.threshold)}.</p></section>
        <section class="bcard"><h3>Tagesziele</h3><div class="bform">${f('goalRev', 'Umsatzziel pro Tag (€)', eurIn(s.goalRev), 'inputmode="decimal"')}${f('goalPick', 'Abholungen pro Tag', s.goalPick, 'inputmode="numeric"')}</div></section>
        <section class="bcard"><h3>Club</h3><div class="bform">${f('stampMin', 'Stempel ab Warenwert (€)', eurIn(s.stampMin), 'inputmode="decimal"')}${f('stampsReq', 'Stempel bis Prämie', s.stampsReq, 'inputmode="numeric"')}${f('rewardMax', 'Prämie bis Warenwert (€)', eurIn(s.rewardMax), 'inputmode="decimal"')}</div></section>
        <p id="bzSErr" role="alert" style="color:var(--b-acc2);font-weight:700;font-size:.88rem"></p>
        <div class="oc-a"><button class="bbtn pri" type="submit">${ICON.save}Speichern</button><button class="bbtn" type="button" data-sdiscard>Verwerfen</button><button class="bbtn warn" type="button" data-reset>Demo zurücksetzen</button></div>
      </form>`;
  }
  function saveSettings(f) {
    const fd = new FormData(f), err = $('#bzSErr'), t = (v) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(v)); return m ? +m[1] * 60 + +m[2] : NaN; };
    const n = { name: String(fd.get('name')).trim(), address: String(fd.get('address')).trim(), hours: String(fd.get('hours')).trim(), open: t(fd.get('open')), close: t(fd.get('close')), prep: int(fd.get('prep'), -1), pct: int(fd.get('pct'), -1), threshold: parseEur(fd.get('threshold')), stampMin: parseEur(fd.get('stampMin')), stampsReq: int(fd.get('stampsReq'), -1), rewardMax: parseEur(fd.get('rewardMax')), goalRev: parseEur(fd.get('goalRev')), goalPick: int(fd.get('goalPick'), -1) };
    if (n.name.length < 2 || n.address.length < 5) return (err.textContent = 'Name und Adresse ausfüllen.');
    if (!(n.open >= 0) || !(n.close > n.open)) return (err.textContent = 'Abholzeit „bis“ muss nach „ab“ liegen.');
    if (n.prep < 0 || n.prep > 240) return (err.textContent = 'Vorbereitungszeit: 0–240 Minuten.');
    if (n.pct < 0 || n.pct > 50) return (err.textContent = 'Rabatt: 0–50 %.');
    if (!(n.threshold >= 0)) return (err.textContent = 'Rabattschwelle als Betrag angeben, z. B. 15,00.');
    if (!(n.stampMin >= 0)) return (err.textContent = 'Stempelschwelle als Betrag angeben.');
    if (n.stampsReq < 2 || n.stampsReq > 12) return (err.textContent = 'Stempel bis Prämie: 2–12.');
    if (!(n.rewardMax >= 0)) return (err.textContent = 'Prämienwert als Betrag angeben.');
    if (!(n.goalRev >= 1000 && n.goalRev <= 1000000) || n.goalPick < 1 || n.goalPick > 500) return (err.textContent = 'Tagesziele: Umsatz 10–10.000 €, Abholungen 1–500.');
    const ch = Object.keys(n).filter((k) => n[k] !== S.settings[k]);
    S.settings = Object.assign({}, S.settings, n); V.draft = null;
    S.cust.forEach((c) => { c.stamps = Math.min(c.stamps, n.stampsReq); });
    if (S.reward && !rewardState().full) S.reward = null;
    addLog('Einstellungen geändert: ' + (ch.join(', ') || 'keine Änderung'));
    invalidateCust(); commit('settings', 'cart', 'club', 'products'); bzToast('Einstellungen gespeichert.');
  }

  /* ---------- Befehlszeile (Strg+K oder /): Regel-Parser aus 02b-ai.js, Vorschau vor jeder Änderung ---------- */
  let cmdR = { k: 'none' }, cmdArm = null, cmdRet = null;
  const cmdEl = () => $('#bzCmd'), cmdIn = () => $('#bzCmdIn');
  function cmdOpen(v) {
    if (!isOpen()) return; const el = cmdEl();
    if (!el.hidden) return cmdIn().focus();
    if (!$('#bzNotif').hidden) notifs(false);
    cmdRet = document.activeElement; el.hidden = false; $('#bzCmdB').setAttribute('aria-expanded', 'true');
    cmdIn().value = v || ''; cmdUpd(); cmdIn().focus();
    requestAnimationFrame(() => el.classList.add('on'));
  }
  function cmdClose(silent) {
    const el = cmdEl(); if (!el || el.hidden) return;
    el.classList.remove('on'); el.hidden = true; cmdArm = null; $('#bzCmdB').setAttribute('aria-expanded', 'false');
    if (silent) return; const r = cmdRet; cmdRet = null; (r && r.isConnected && r !== document.body ? r : $('#bzCmdB')).focus({ preventScroll: true });
  }
  function cmdUpd() { const v = cmdIn().value; cmdArm = null; cmdR = v.trim() ? parseCmd(v, products_()) : { k: 'none' }; cmdDraw(); }
  const cmdOrd = (code) => S.orders.find((o) => o.code === code);
  const no = (t) => ({ ok: false, ic: 'info', t });
  function cmdPlan(r) {
    const N = (p) => '<b>' + esc(p.name) + '</b>';
    if (r.k === 'err') return no(esc(r.msg));
    if (r.k === 'go') return { ok: true, ic: 'chevR', t: 'Öffnen: <b>' + TITLES[r.page] + '</b>', run: () => go(r.page) };
    if (r.k === 'report') return { ok: true, ic: 'receipt', t: 'Öffnen: <b>Tagesabschluss</b> von heute', sub: 'Drucken und CSV-Export auf der Seite.', run: () => { V.rd = 0; go('report'); } };
    if (r.k === 'theke') return { ok: true, ic: 'store', t: '<b>Theke-Modus</b> starten', sub: 'Vollbild mit den nächsten Abholungen · Esc beendet.', run: () => BizX.thk(true) };
    if (r.k === 'scan') return { ok: true, ic: 'camera', t: '<b>Scanner</b> öffnen', sub: 'Kamera, wo der Browser es kann · sonst Code eintippen.', run: () => BizX.scan() };
    if (r.k === 'promo') {
      const p = r.p, x = { pid: p.id, pct: r.pct, from: todayISO(), to: r.to }, e = BizX.promoErr(x, p); if (e) return no(e);
      const sp = salePrice(p.list, x.pct), m1 = marg(sp, p.cost);
      return { ok: true, ic: 'tag', t: 'Aktion ' + N(p) + ' <b>−' + x.pct + ' %</b>: ' + eur(p.list) + ' → <b>' + eur(sp) + '</b> · heute bis ' + BizX.fmtD(x.to), sub: 'Marge ' + pct(marg(p.list, p.cost)) + ' → ' + pct(m1) + ' · Banner in der Kunden-App', warn: m1 < .15 ? 'Marge in der Aktion unter 15 %. Zum Bestätigen nochmal Enter oder „Ausführen“.' : '', run: () => BizX.addPromo(x) };
    }
    if (r.k === 'status' || r.k === 'remind' || r.k === 'shift') {
      const o = cmdOrd(r.code); if (!o) return no('Keine Bestellung ' + esc(r.code) + ' gefunden.');
      const who = '<b>' + esc(o.code) + '</b> · ' + esc(o.name);
      if (r.k === 'status') {
        if (o.status === r.s) return no(who + ' ist schon „' + STATUS[r.s] + '“.');
        const nx = NEXT[o.status] || []; if (!nx.includes(r.s)) return no(nx.length ? who + ': von „' + STATUS[o.status] + '“ geht es nur zu ' + nx.map((x) => '„' + STATUS[x] + '“').join(' oder ') + '.' : who + ' ist schon „' + STATUS[o.status] + '“. Da lässt sich nichts mehr ändern.');
        return { ok: true, ic: 'check', t: who + ': „' + STATUS[o.status] + '“ → <b>„' + STATUS[r.s] + '“</b>', sub: r.s === 'cancelled' || (r.s === 'done' && o.adult) ? 'Danach folgt eine Rückfrage.' : '', run: () => status(o.id, r.s) };
      }
      if (r.k === 'remind') return o.status === 'ready' ? { ok: true, ic: 'bell', t: who + ': Erinnerung <b>jetzt</b> anzeigen', sub: 'Demo · es wird nichts gesendet.', run: () => remindNow(o.id) } : no(who + ' ist nicht abholbereit. Erinnern geht erst bei „Abholbereit“.');
      if (!OPEN.includes(o.status)) return no(who + ' ist bereits abgeschlossen.');
      const [h, m] = String(o.pickup.time).split(':').map(Number), nm = h * 60 + m + 15;
      if (!(nm <= S.settings.close)) return no(who + ': später als ' + o.pickup.time + ' Uhr geht nicht (Ladenschluss ' + hm(S.settings.close) + ').');
      return { ok: true, ic: 'clock', t: who + ': Abholzeit ' + esc(o.pickup.time) + ' → <b>' + hm(nm) + ' Uhr</b>', run: () => shiftPickup(o.id) };
    }
    if (r.k === 'price' || r.k === 'pricePct') {
      const p = r.p, nv = r.k === 'price' ? r.cents : Math.round(p.list * (1 + r.pct / 100));
      if (!(nv > 0 && nv <= 99999)) return no('Diesen Preis kann ich nicht setzen.');
      if (nv === p.list) return no(N(p) + ' kostet schon ' + eur(nv) + '.');
      const mg = marg(nv, p.cost);
      return { ok: true, ic: 'euro', t: 'Preis von ' + N(p) + ': ' + eur(p.list) + ' → <b>' + eur(nv) + '</b>', sub: 'Marge danach ' + Math.round(mg * 100) + ' %', warn: mg < .15 ? 'Marge unter 15 %. Zum Bestätigen nochmal Enter oder „Ausführen“.' : '', run: () => cmdSet(p.id, { priceInCents: nv }, 'Preis ' + eur(p.list) + ' → ' + eur(nv), 'Preis') };
    }
    if (r.k === 'stockRel' || r.k === 'stockAbs') {
      const p = r.p, nv = clamp(r.k === 'stockRel' ? p.stock + r.d : r.v, 0, 9999);
      if (nv === p.stock) return no(N(p) + ': Bestand ist schon ' + nv + '.');
      return { ok: true, ic: 'box', t: 'Bestand von ' + N(p) + ': ' + p.stock + ' → <b>' + nv + '</b>', sub: 'Verfügbar danach ' + Math.max(0, nv - reserved(p.id)) + ' (reserviert ' + reserved(p.id) + ')', run: () => cmdSet(p.id, { stock: nv }, 'Bestand ' + p.stock + ' → ' + nv, 'Bestand') };
    }
    if (r.k === 'active') {
      const p = r.p; if (p.active === r.on) return no(N(p) + ' ist schon ' + (r.on ? 'aktiv' : 'ausgeblendet') + '.');
      return { ok: true, ic: r.on ? 'check' : 'x', t: N(p) + ' im Shop <b>' + (r.on ? 'wieder aktivieren' : 'ausblenden') + '</b>', run: () => cmdSet(p.id, { active: r.on }, r.on ? 'Aktiviert' : 'Ausgeblendet', r.on ? 'Aktivierung' : 'Ausblenden') };
    }
    return null;
  }
  function cmdSet(id, patch, txt, what) {
    const p = prod(id); if (!p) return; const snap = JSON.stringify(S);
    setProd(id, patch); plog(id, txt + ' (Befehlszeile)'); addLog(p.name + ': ' + txt); if ('stock' in patch) checkLow([id]);
    commit('products', 'stock'); bzToast(p.name + ' · ' + txt, 'check', undoAct(snap, what));
  }
  function cmdEx() {
    const o = S.orders.find((x) => x.status === 'preparing') || S.orders.find((x) => x.status === 'new') || S.orders.find((x) => x.status === 'accepted');
    const rl = reachList()[0], P = products_().filter((p) => p.active && !p.adult);
    const verb = o && { preparing: 'bereit', new: 'annehmen', accepted: 'vorbereiten' }[o.status];
    const pp = P.find((p) => !p.promo);
    return ['Tagesabschluss', pp && 'Aktion ' + pp.name + ' −10 % bis Sonntag', 'Theke', rl ? 'Bestand ' + rl.p.name + ' +' + Math.max(6, rl.f.order) : P[0] && 'Bestand ' + P[0].name + ' +24', P[8] && 'Preis ' + P[8].name + ' ' + eurIn(P[8].list + 20), o && o.code + ' ' + verb, 'Preis Chips −10 %', 'Kunden'].filter(Boolean);
  }
  function cmdSearch(q) {
    const n = norm(q), ps = matchProd(q, products_()).slice(0, 4).map((x) => x.p);
    const os = n.length >= 2 ? S.orders.filter((o) => norm(o.code + ' ' + o.name).includes(n)).slice(0, 3) : [];
    const cs = n.length >= 2 ? custs().filter((c) => norm(c.name + ' ' + c.no).includes(n)).slice(0, 3) : [];
    const row = (k, id, ic, t, sm) => `<button type="button" class="cmd-r" data-cmdgo="${k}|${esc(id)}"><i>${ICON[ic]}</i><b>${t}</b><small>${sm}</small></button>`;
    const all = ps.map((p) => row('prod', p.id, 'box', esc(p.name), eur(p.priceInCents) + ' · ' + avail(p.id) + ' verfügbar'))
      .concat(os.map((o) => row('order', o.id, 'receipt', esc(o.code) + ' · ' + esc(o.name), STATUS[o.status])), cs.map((c) => row('cust', c.id, 'users', esc(c.name), 'Nr. ' + esc(c.no))));
    return all.length ? `<p class="cmd-h">Suche nach „${esc(q)}“</p><div class="cmd-rs">${all.join('')}</div>` : `<div class="cmd-pv no"><i>${ICON.info}</i><div><p>Nichts zu „${esc(q)}“ gefunden.</p><small>Befehle beginnen z. B. mit Preis, Bestand, SD-Nummer oder einem Seitennamen.</small></div></div>`;
  }
  function cmdDraw() {
    const out = $('#bzCmdOut'), r = cmdR;
    if (r.k === 'none') { out.innerHTML = `<p class="cmd-h">Beispiele</p><div class="cmd-ex">${cmdEx().map((t) => `<button type="button" data-cmdex="${esc(t)}">${esc(t)}</button>`).join('')}</div><p class="cmd-h">Preis · Bestand · SD-Nummer + annehmen, bereit, abgeholt, erinnern oder +15 · aktivieren/ausblenden · Aktion … −10 % bis Sonntag · Tagesabschluss · Theke · scanne · Seitennamen · alles andere sucht. Vor jeder Änderung siehst du eine Vorschau, danach geht „Rückgängig“.</p>`; return; }
    if (r.k === 'search') { out.innerHTML = cmdSearch(r.q); return; }
    const pl = cmdPlan(r); if (!pl) { out.innerHTML = ''; return; }
    out.innerHTML = `<div class="cmd-pv${pl.ok ? '' : ' no'}"><i>${ICON[pl.ic] || ICON.info}</i><div><p>${pl.t}</p>${pl.sub ? `<small>${pl.sub}</small>` : ''}${pl.warn ? `<small class="w">${pl.warn}</small>` : ''}</div>${pl.ok ? `<button class="bbtn pri" type="button" data-cmdrun>Ausführen<kbd>Enter</kbd></button>` : ''}</div>${r.alt && r.alt.length ? `<p class="cmd-alt">Anderes Produkt gemeint? ${r.alt.map((p, i) => `<button type="button" data-cmdalt="${i}">${esc(p.name)}</button>`).join('')}</p>` : ''}`;
  }
  function cmdRun() {
    if (cmdR.k === 'search') { const f = $('#bzCmdOut [data-cmdgo]'); if (f) f.click(); return; }
    const pl = cmdPlan(cmdR); if (!pl || !pl.ok) { const p = $('#bzCmdOut .cmd-pv'); if (p) { p.classList.remove('shake'); void p.offsetWidth; p.classList.add('shake'); } return; }
    const key = cmdIn().value + '|' + (cmdR.p ? cmdR.p.id : '');
    if (pl.warn && cmdArm !== key) { cmdArm = key; const w = $('#bzCmdOut .w'); if (w) { w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); } return; }
    cmdClose(); pl.run();
  }
  function cmdClick(e) {
    const c = (s) => e.target.closest(s); let b;
    if (c('#bzCmdB')) { cmdEl().hidden ? cmdOpen() : cmdClose(); return true; }
    if (cmdEl().hidden || !c('#bzCmd')) return false;
    if (!c('.cmdk-b')) { cmdClose(); return true; }
    if (c('[data-cmdrun]')) { cmdRun(); return true; }
    if ((b = c('[data-cmdex]'))) { cmdIn().value = b.dataset.cmdex; cmdUpd(); cmdIn().focus(); return true; }
    if ((b = c('[data-cmdalt]'))) { const i = int(b.dataset.cmdalt), a = cmdR.alt[i]; cmdR.alt[i] = cmdR.p; cmdR.p = a; cmdArm = null; cmdDraw(); cmdIn().focus(); return true; }
    if ((b = c('[data-cmdgo]'))) { const [k, id] = b.dataset.cmdgo.split('|'); cmdClose(true); if (k === 'prod' && V.page !== 'products') go('products'); if (k === 'cust' && V.page !== 'customers') go('customers'); if (k === 'order' && V.page !== 'orders') go('orders'); drawer(k, id); return true; }
    return true;
  }
  function cmdKeys(e) {
    if (cmdEl().hidden) return false;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cmdClose(); return true; }
    if (e.key === 'Enter' && e.target === cmdIn()) { e.preventDefault(); cmdRun(); return true; }
    if (e.key === 'ArrowDown' && e.target === cmdIn()) { const f = $('#bzCmdOut button'); if (f) { e.preventDefault(); f.focus(); } return true; }
    if (e.key === 'Tab') { const f = [...cmdEl().querySelectorAll('input, button')], i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } return true; }
    return false;
  }

  /* ---------- Drawer ---------- */
  function drawer(type, id, re) {
    const t = $('#bzDT'), b = $('#bzDB');
    let ttl = '', html = '';
    if (type === 'order') { const o = order(id); if (!o) return closeDrawer(); ttl = 'Bestellung ' + o.code; html = orderDrawer(o); }
    else if (type === 'prod') { const p = prod(id); if (!p) return closeDrawer(); ttl = p.name; html = prodDrawer(p); }
    else if (type === 'add') { ttl = 'Neues Produkt'; html = addDrawer(); }
    else if (type === 'promo') { ttl = 'Aktion planen'; html = BizX.promoForm(id); }
    else if (type === 'cust') { const c = cust(id); if (!c) return closeDrawer(); ttl = c.name; html = custDrawer(c); }
    V.drawer = { type, id };
    if (re && (type === 'add' || type === 'promo')) return;
    if (re && type === 'prod' && b.querySelector('#bzPForm') && b.contains(document.activeElement) && document.activeElement.matches('input:not([type=file]),select')) return;
    const st = b.scrollTop; t.textContent = ttl; b.innerHTML = html; if (re) b.scrollTop = st;
    const d = $('#bzDrawer'); if (!d.classList.contains('open')) { d.classList.add('open'); $('#bizScrim').classList.add('on'); setTimeout(() => $('#bzDClose').focus({ preventScroll: true }), 60); }
  }
  function closeDrawer() { const d = $('#bzDrawer'); if (!d.classList.contains('open')) { V.drawer = null; return; } d.classList.remove('open'); if (!$('#bizSide').classList.contains('open')) $('#bizScrim').classList.remove('on'); V.drawer = null; V.hit = null; }
  const drawerOpen = () => $('#bzDrawer').classList.contains('open');

  /* ---------- Benachrichtigungen ---------- */
  const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'gerade eben' : m < 60 ? 'vor ' + m + ' Min.' : m < 1440 ? 'vor ' + Math.round(m / 60) + ' Std.' : fmtT(t); };
  function notifs(force) {
    const n = $('#bzNotif'), on = force !== undefined ? force : n.hidden;
    if (!on) { n.classList.remove('in'); n.hidden = true; $('#bzBell').setAttribute('aria-expanded', 'false'); return; }
    renderNotifs(); n.hidden = false; requestAnimationFrame(() => n.classList.add('in')); $('#bzBell').setAttribute('aria-expanded', 'true');
    const f = n.querySelector('button'); if (f) f.focus({ preventScroll: true });
  }
  const NK = [['all', 'Alle'], ['un', 'Ungelesen'], ['order', 'Bestellungen'], ['here', 'Ist da'], ['low', 'Lager'], ['fc', 'Prognose']];
  const nk = (x) => x.k || (/^Kunde ist da/.test(x.txt) ? 'here' : x.ic === 'alert' ? 'low' : /SD-\d/.test(x.txt) ? 'order' : 'other');
  const nIn = (x, f) => f === 'all' || (f === 'un' ? !x.read : nk(x) === f);
  function renderNotifs() {
    const f = V.nf || 'all', L = S.notifs.filter((x) => nIn(x, f)), un = S.notifs.filter((x) => !x.read).length;
    $('#bzNotif').innerHTML = `<li class="nt-h"><h4>Mitteilungen</h4>${un ? `<em class="nt-n">${un} neu</em>` : ''}<span class="nt-sp"></span>${un ? `<button type="button" class="nt-all" data-nt-all aria-label="Alle als gelesen markieren">${ICON.check}<span>Alle gelesen</span></button>` : ''}<button class="nt-x" type="button" data-nt-close aria-label="Benachrichtigungen schließen">${ICON.x}</button></li><li class="nt-f" role="group" aria-label="Mitteilungen filtern">${NK.map(([k, l]) => { const c = S.notifs.filter((x) => nIn(x, k)).length; return `<button type="button" data-ntf="${k}" aria-pressed="${f === k}">${l}<span>${c}</span></button>`; }).join('')}</li>`
      + (L.length ? L.map((x) => `<li><button type="button" class="nt-i${x.read ? '' : ' un'}" data-nt="${esc(x.id)}"><i>${ICON[x.ic] || ICON.bell}</i><span><b>${esc(x.txt)}</b><small>${esc(x.sub || '')}${x.sub ? ' · ' : ''}${ago(x.t)}</small></span>${/SD-\d+/.test(x.txt) ? ICON.chevR : ''}</button></li>`).join('')
        : `<li class="nt-e">${ICON.check}<span><b>${f === 'all' ? 'Alles erledigt.' : 'Nichts in diesem Filter.'}</b><small>Neue Bestellungen erscheinen hier sofort.</small></span></li>`);
  }
  function openNotif(id) {
    const x = S.notifs.find((n) => n.id === id); if (!x) return; x.read = true; save(); chrome();
    const m = /SD-\d+/.exec(x.txt), o = m && S.orders.find((q) => q.code === m[0]);
    notifs(false); if (o) { if (V.page !== 'orders') { V.page = 'orders'; render(); } drawer('order', o.id); }
  }


  /* ---------- Events ---------- */
  function wire() {
    const D = $('#dlgBiz');
    D.addEventListener('close', () => document.documentElement.classList.remove('biz-on'));
    D.addEventListener('click', (e) => {
      if (cmdClick(e)) return;
      const c = (s) => e.target.closest(s); let b;
      if (!c('#bzNotif') && !c('#bzBell') && !$('#bzNotif').hidden) notifs(false);
      if (c('[data-nt-all]')) { S.notifs.forEach((x) => (x.read = true)); save(); chrome(); renderNotifs(); return; }
      if ((b = c('[data-ntf]'))) { V.nf = b.dataset.ntf; renderNotifs(); const n = $('#bzNotif [data-ntf="' + V.nf + '"]'); if (n) n.focus(); return; }
      if (BizX.click(c)) return;
      if (c('[data-nt-close]')) { notifs(false); $('#bzBell').focus(); return; }
      if ((b = c('[data-nt]'))) return openNotif(b.dataset.nt);
      if ((b = c('[data-ai]'))) { if (b.dataset.ai === 'churn') { V.cf = 'risk'; V.cn = 40; } return go(b.dataset.ai === 'churn' ? 'customers' : b.dataset.ai); }
      if ((b = c('[data-cfl]'))) { V.cf = b.dataset.cfl; V.cn = 40; return render(); }
      if ((b = c('[data-fcin]'))) { const [id, n] = b.dataset.fcin.split('|'); return fcIn(id, int(n)); }
      if ((b = c('[data-winback]'))) return winback(b.dataset.winback);
      if ((b = c('[data-bp]'))) return go(b.dataset.bp);
      if (c('[data-biz-close]')) return close();
      if (c('#bzMenu')) return side(!$('#bizSide').classList.contains('open'));
      if (c('#bizScrim')) { if (drawerOpen()) closeDrawer(); side(false); return; }
      if (c('#bzDClose')) return closeDrawer();
      if (c('#bzBell')) return notifs();
      if ((b = c('[data-per]'))) { V.period = b.dataset.per; if (V.period === 'custom' && !V.custom) V.custom = { a: 0, b: 13 }; return render(); }
      if (c('#bzCmp')) { V.cmp = !V.cmp; return render(); }
      if ((b = c('[data-nx]'))) { const k = b.dataset.nx; if (k === 'low') { V.page = 'products'; V.pf = 'low'; closeDrawer(); render(); body().scrollTop = 0; return; } V.page = 'orders'; V.of = k; if (V.ov === 'kanban') V.ov = 'cards'; closeDrawer(); render(); body().scrollTop = 0; return; }
      if (c('[data-bz-low]')) { V.page = 'products'; V.pf = 'low'; closeDrawer(); render(); body().scrollTop = 0; return; }
      if ((b = c('[data-ov]'))) { V.ov = b.dataset.ov; return render(); }
      if ((b = c('[data-of]'))) { V.of = b.dataset.of; return render(); }
      if (c('[data-bz-undo]')) { const f = bzAct; bzAct = null; $('#bzToast').classList.remove('on'); if (f) f(); return; }
      if ((b = c('[data-os]'))) { if (b.classList.contains('hold') && e.detail !== 0 && !b.dataset.held) return; const held = !!b.dataset.held; delete b.dataset.held; const [id, s] = b.dataset.os.split('|'); b.disabled = true; const card = b.closest('.ocw') || b.closest('.oc'); if (card) card.classList.add('acting');
        /* Sofort-Feedback: erst das gedrückte/gedimmte Bild malen, dann rechnen und neu aufbauen */
        requestAnimationFrame(() => setTimeout(() => status(id, s, { held }), 0)); return; }
      if ((b = c('[data-ocheck]'))) { V.hit = b.dataset.ocheck; drawer('order', b.dataset.ocheck); setTimeout(() => { const i = $('#bzVIn'); if (i) i.focus(); }, 380); return; }
      if ((b = c('[data-od]'))) { if (c('button') && !c('[data-od]').matches('button')) return; return drawer('order', b.dataset.od); }
      if ((b = c('[data-mnow]'))) return remindNow(b.dataset.mnow);
      if ((b = c('[data-mshift]'))) return shiftPickup(b.dataset.mshift);
      if ((b = c('[data-noshow]'))) return noShow(b.dataset.noshow);
      if ((b = c('[data-pf]'))) { V.pf = b.dataset.pf; return render(); }
      if ((b = c('[data-psel-all]'))) { const r = reservedMap(), L = products_().filter((p) => pFilter(p, V.pf, r) && (!V.pq || norm(p.name + ' ' + p.sku + ' ' + p.country).includes(norm(V.pq)))); if (b.checked) L.forEach((p) => V.sel.add(p.id)); else L.forEach((p) => V.sel.delete(p.id)); return render(); }
      if ((b = c('[data-psel]'))) { V.sel[b.checked ? 'add' : 'delete'](b.dataset.psel); return render(); }
      if (c('td.sel')) return;
      if ((b = c('[data-bulk]'))) return bulkAct(b.dataset.bulk);
      if ((b = c('[data-qp]'))) return qPriceEdit(b);
      if (c('.qp-in')) return;
      if ((b = c('[data-qs]'))) { if (b.dataset.lp) { delete b.dataset.lp; return; } const [id, d] = b.dataset.qs.split('|'); return qStep(id, int(d)); }
      if (c('.qs')) return;
      if ((b = c('[data-pimg-del]'))) { const p = prod(b.dataset.pimgDel), snap = JSON.stringify(S); setProd(p.id, { img: null }); plog(p.id, 'Foto entfernt'); addLog(p.name + ': Foto entfernt'); commit('products', 'stock'); return bzToast('Foto entfernt · Illustration aktiv.', 'check', undoAct(snap, 'Entfernen')); }
      if ((b = c('[data-cmute]'))) { if (b.disabled) return; const id = b.dataset.cmute; S.mute[id] = !S.mute[id]; if (!S.mute[id]) delete S.mute[id]; logCust(id, 'Abhol-Hinweise ' + (S.mute[id] ? 'aus' : 'an')); commit('club'); render(); return bzToast('Abhol-Hinweise ' + (S.mute[id] ? 'aus' : 'an') + '.', 'bell'); }
      if (c('.pimg-q') || c('.pv-drop')) return;
      if ((b = c('[data-pe]'))) return drawer('prod', b.dataset.pe);
      if (c('[data-padd]')) return drawer('add');
      if ((b = c('[data-sd]'))) { const i = b.closest('form').elements.stock; i.value = Math.max(0, int(i.value) + int(b.dataset.sd)); return; }
      if ((b = c('[data-ptoggle]'))) { const p = prod(b.dataset.ptoggle); setProd(p.id, { active: !p.active }); addLog(p.name + (p.active ? ' deaktiviert' : ' aktiviert')); commit('stock', 'products'); bzToast(p.name + (p.active ? ' deaktiviert.' : ' wieder aktiv.')); return; }
      if ((b = c('[data-cu]'))) return drawer('cust', b.dataset.cu);
      if (c('[data-cmore]')) { V.cn += 40; return render(); }
      if ((b = c('[data-cst]'))) { const [id, d] = b.dataset.cst.split('|'); return adjStamp(id, int(d)); }
      if ((b = c('[data-crd]'))) return redeem(b.dataset.crd);
      if (c('[data-sdiscard]')) { V.draft = null; render(); bzToast('Änderungen verworfen.', 'info'); return; }
    });
    /* Gedrückt halten zum Bestätigen (700 ms); Tastatur löst direkt aus */
    let hT = null, hB = null;
    const hEnd = (ok) => { clearTimeout(hT); if (hB) { hB.classList.remove('holding'); if (!ok && !hB.dataset.held) { hB.classList.add('nope'); setTimeout(() => hB && hB.classList.remove('nope'), 420); bzToast('Gedrückt halten zum Bestätigen', 'info'); } } hB = null; };
    D.addEventListener('pointerdown', (e) => { const b = e.target.closest && e.target.closest('button.hold'); if (!b || e.button) return; hB = b; b.classList.add('holding'); hT = setTimeout(() => { if (!hB) return; const t = hB; hB = null; t.classList.remove('holding'); t.dataset.held = '1'; if (navigator.vibrate && S.ui.haptic) try { navigator.vibrate(18); } catch (x) {} t.click(); }, 700); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => D.addEventListener(ev, (e) => { if (hB && (ev !== 'pointerleave' || e.target === hB)) hEnd(false); }, true));
    D.addEventListener('keydown', (e) => { if (cmdKeys(e)) e.stopImmediatePropagation(); }, true);
    D.addEventListener('input', (e) => { if (e.target.id === 'bzCmdIn') cmdUpd(); });
    document.addEventListener('keydown', (e) => {
      if (!isOpen() || e.altKey || e.isComposing) return;
      if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) { e.preventDefault(); cmdEl().hidden ? cmdOpen() : cmdClose(); return; }
      const t = e.target, typing = t && t.matches && t.matches('input, textarea, select, [contenteditable="true"]');
      if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && cmdEl().hidden && ![...document.querySelectorAll('dialog[open]')].some((d) => d.id !== 'dlgBiz')) { e.preventDefault(); cmdOpen(); }
    });
    D.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#bzNotif').hidden) { e.preventDefault(); e.stopPropagation(); notifs(false); $('#bzBell').focus(); return; } });
    D.addEventListener('keydown', (e) => { const r = e.target.closest && e.target.closest('tr[data-pe], .vrow[data-od]'); if (r && r === e.target && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); r.dataset.pe ? drawer('prod', r.dataset.pe) : drawer('order', r.dataset.od); } });
    D.addEventListener('keydown', (e) => { const i = e.target; if (!i.matches || !i.matches('.qp-in')) return; if (e.key === 'Enter') { e.preventDefault(); qPriceSave(i); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); qPriceSave(i, true); } }, true);
    D.addEventListener('focusout', (e) => { const i = e.target; if (i.matches && i.matches('.qp-in')) setTimeout(() => qPriceSave(i), 0); });
    /* Bestand: gedrückt halten = Zehnerschritte */
    let lpT = 0, lpI = 0;
    const lpEnd = () => { clearTimeout(lpT); clearInterval(lpI); lpT = lpI = 0; };
    D.addEventListener('pointerdown', (e) => { const b = e.target.closest && e.target.closest('[data-qs]'); if (!b || e.button) return; lpEnd(); const [id, d] = b.dataset.qs.split('|'); lpT = setTimeout(() => { b.dataset.lp = '1'; qStep(id, int(d) * 10); lpI = setInterval(() => qStep(id, int(d) * 10), 380); }, 450); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => D.addEventListener(ev, (e) => { if (lpT && (ev !== 'pointerleave' || (e.target.closest && e.target.closest('[data-qs]')))) lpEnd(); }, true));
    ['dragenter', 'dragover'].forEach((ev) => D.addEventListener(ev, (e) => { const z = e.target.closest && e.target.closest('[data-pdrop], .pimg-q'); if (!z) return; e.preventDefault(); z.classList.add('drag'); }));
    ['dragleave', 'drop'].forEach((ev) => D.addEventListener(ev, (e) => { const z = e.target.closest && e.target.closest('[data-pdrop], .pimg-q'); if (!z) return; e.preventDefault(); z.classList.remove('drag'); if (ev === 'drop') { const f = e.dataTransfer && e.dataTransfer.files[0], i = z.querySelector('[data-pimg]'); if (f && i) pImg(i.dataset.pimg, f); } }));
    D.addEventListener('submit', (e) => {
      e.preventDefault(); const f = e.target;
      if (f.id === 'bzBulk') return bulkPrice(f);
      if (f.id === 'bzCode') { const r = checkCode($('#bzCodeIn').value); $('#bzCodeRes').textContent = r.msg; $('#bzCodeRes').style.color = r.ok ? 'var(--b-ok)' : r.o ? 'var(--b-warn)' : 'var(--b-acc2)'; if (r.o) { V.hit = r.o.id; drawer('order', r.o.id); const el = $('#oc-' + r.o.id); if (el) { el.classList.add('hit'); el.scrollIntoView({ block: 'nearest' }); } } return; }
      if (f.id === 'bzVerify') { const o = order(V.drawer.id), v = checkCode($('#bzVIn').value), res = $('#bzVRes'); const ok = v.o && v.o.id === o.id && v.ok; res.textContent = ok ? '✓ Code stimmt. Jetzt kassieren und „Bezahlt & abgeholt“ tippen.' : v.o && v.o.id !== o.id ? '✗ Der Code gehört zu ' + v.o.code + ', nicht zu dieser Bestellung.' : '✗ ' + v.msg; res.style.color = ok ? 'var(--b-ok)' : 'var(--b-acc2)'; return; }
      if (f.id === 'bzPForm') return saveProd(f);
      if (f.id === 'bzAdd') return addProd(f);
      if (f.id === 'bzSet') return saveSettings(f);
      BizX.submit(f);
    });
    D.addEventListener('input', (e) => {
      const t = e.target;
      if (t.id === 'bzOq' || t.id === 'bzPq' || t.id === 'bzCq') { V[{ bzOq: 'oq', bzPq: 'pq', bzCq: 'cq' }[t.id]] = t.value; const pos = t.selectionStart; render(); const n = $('#' + t.id); n.focus(); try { n.setSelectionRange(pos, pos); } catch (er) { /* egal */ } }
      if (t.closest('#bzPForm')) { const f = t.closest('form'), p = prod(f.dataset.id); if (p) { const fd = new FormData(f), q = pDraft(p, fd), cost = fd.get('cost') ? parseEur(fd.get('cost')) : p.cost, mg = marg(q.priceInCents, cost), el = $('#bzPMg'); $('#bzPv').innerHTML = pvHTML(q); if (el && cost >= 0) { el.className = 'full mg ' + (mg < .15 ? 'bad' : 'ok'); el.textContent = 'Marge ' + Math.round(mg * 100) + ' %' + (mg < .15 ? ' · unter 15 %' : ''); } delete f.dataset.mok; } }
      if (t.closest('#bzPromo')) BizX.promoPv(t.closest('form'));
      if (t.closest('#bzSet')) { const fd = new FormData(t.closest('form')); V.draft = Object.assign({}, S.settings, { name: fd.get('name'), address: fd.get('address'), hours: fd.get('hours') }); }
    });
    D.addEventListener('change', (e) => {
      const t = e.target;
      if (t.matches('[data-pimg]')) { pImg(t.dataset.pimg, t.files && t.files[0]); t.value = ''; return; }
      if (t.closest('#bzPForm') && t.matches('select')) { const f = t.closest('form'), p = prod(f.dataset.id); if (p) $('#bzPv').innerHTML = pvHTML(pDraft(p, new FormData(f))); }
      if (t.id === 'crA' || t.id === 'crB') { const toAgo = (v) => { const [y, m, d] = v.split('-').map(Number); return Math.round((dayStart(0) - Date.UTC(y, m - 1, d)) / DAY); }; let a = toAgo($('#crB').value || ''), b2 = toAgo($('#crA').value || ''); if (!Number.isFinite(a) || !Number.isFinite(b2)) return; if (a > b2) [a, b2] = [b2, a]; V.custom = { a: clamp(a, 0, GEN.days - 1), b: clamp(b2, 0, GEN.days - 1) }; render(); }
    });
    BizTouch.init(); BizX.init(D);
    /* Absicht erkannt (Finger/Maus auf „Händlerbereich“): Demodatensatz schon vorher im Leerlauf aufbauen */
    let warm = false; const prewarm = (e) => { if (warm || isOpen() || !(e.target.closest && e.target.closest('[data-biz-open], #demoAdmin'))) return; warm = true; ric(() => { genHistory(); demandMatrix(); }); };
    document.addEventListener('pointerdown', prewarm, { passive: true, capture: true }); document.addEventListener('focusin', prewarm);
    let wasWide = wide();
    addEventListener('resize', () => { if (!isOpen()) return; if (wide() !== wasWide) { wasWide = wide(); render(); } }, { passive: true });
  }
  return { open, close, render, wire, go, isOpen, drawer, closeDrawer, drawerOpen, toast: bzToast, checkCode, V, status, U: { marg, eurIn, parseEur, undoAct, pct } };
})();
const products$ = () => products();
