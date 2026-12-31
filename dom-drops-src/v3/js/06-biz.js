/* ==========================================================================
   DEIN CANDYSHOP BUSINESS · Händler-Dashboard (Demo, lokal, ohne Server)
   ========================================================================== */
const Biz = (() => {
  const V = { sel: new Set(), page: 'overview', period: '30', custom: null, cmp: true, ov: null, of: 'open', oq: '', pf: 'all', pq: '', cq: '', cf: 'all', cn: 40, drawer: null, hit: null, pushed: false, draft: null };
  const TITLES = { overview: 'Übersicht', orders: 'Theke', products: 'Sortiment', customers: 'Kundenclub', wait: 'Warteliste', funnel: 'Neukunden-Weg', settings: 'Einstellungen', report: 'Tagesabschluss', msgs: 'Nachrichten', gewinn: 'Gewinn-Rechner' };
  const body = () => $('#bizBody');
  const isOpen = () => $('#dlgBiz').open;
  let tT2 = 0;
  let bzAct = null;
  function bzToast(msg, ic = 'check', act) { const t = $('#bzToast'); bzAct = act ? act.fn : null; t.innerHTML = (ICON[ic] || '') + '<span>' + esc(msg) + '</span>' + (act ? '<button type="button" class="t-act" data-bz-undo>' + esc(act.label) + '</button><i class="t-bar"></i>' : ''); t.classList.toggle('has-act', !!act); t.classList.add('on'); clearTimeout(tT2); tT2 = setTimeout(() => { t.classList.remove('on'); bzAct = null; }, act ? 5200 : 2800); }
  const short = (c) => c >= 100000 ? (c / 100000).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' Tsd. €' : eur(c).replace(',00', '');
  const pct = (x) => (x * 100).toLocaleString('de-DE', { maximumFractionDigits: 0 }) + ' %';
  const delta = (a, b, none) => { if (none) return '<span class="delta eq">kein Vergleich</span>'; if (!b) return `<span class="delta eq">${a ? 'neu' : '• 0 %'}</span>`; const d = (a - b) / b; const cls = Math.abs(d) < .005 ? 'eq' : d > 0 ? 'up' : 'dn'; return `<span class="delta ${cls}">${d > 0 ? '▲' : d < 0 ? '▼' : '•'} ${Math.abs(d * 100).toLocaleString('de-DE', { maximumFractionDigits: 1 })} %</span>`; };
  /* Anteile (z. B. Wiederkehrende): Unterschied in Prozentpunkten, sonst wird aus 4 % → 17 % ein sinnloses „+317 %“ */
  const deltaPt = (a, b, none) => { if (none) return delta(0, 0, true); const d = Math.round((a - b) * 1000) / 10; return `<span class="delta ${!d ? 'eq' : d > 0 ? 'up' : 'dn'}">${d > 0 ? '▲' : d < 0 ? '▼' : '•'} ${Math.abs(d).toLocaleString('de-DE')} Punkte</span>`; };
  const fmtT = (t) => new Date(t).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const parseEur = (v) => { const s = String(v).trim().replace(/\s|€/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'); if (!/^\d+(\.\d{1,2})?$/.test(s)) return NaN; return Math.round(parseFloat(s) * 100); };
  const eurIn = (c) => (c / 100).toFixed(2).replace('.', ',');

  /* ---------- Öffnen/Schließen mit sauberer History ---------- */
  function open(fromRoute) {
    if (isOpen()) return;
    /* Direktaufruf (/admin, #admin): Die Dialog-Stile (/late.js) können noch unterwegs sein. Erst dann aufbauen –
       sonst startet das Füllen der Übersicht vor dem Öffnen, bricht ab und alle Karten bleiben leer */
    if (!lateReady()) { lateCss(); lateLoad().then(() => { if (!fromRoute || location.hash === '#admin') open(fromRoute); else document.documentElement.classList.remove('adm-boot'); }); return; }
    V.pushed = !fromRoute; if (!fromRoute) history.pushState({ admin: 1 }, '', '#admin');
    V.ov = V.ov || (wide() ? 'table' : 'cards');
    /* Kunden-App liegt komplett verdeckt darunter: vorher ausblenden, dann zählt sie bei Stil/Layout/Malen nicht mit */
    document.documentElement.classList.add('biz-on');
    /* Nach dem Neuladen (auch Live-Update) dort weitermachen, wo man war */
    if (fromRoute) { let p = null; try { p = sessionStorage.getItem('sd-bp'); } catch (e) { /* privat */ } if (p && Object.hasOwn(TITLES, p)) V.page = p; }
    V.stage = V.page === 'overview'; render(); openDlg($('#dlgBiz')); document.documentElement.classList.remove('adm-boot');
    /* Fokus erst nach dem ersten Bild: focus() erzwingt sonst Layout im Öffnen-Task */
    const bb = $('#bizBody'), ae = document.activeElement; bb.setAttribute('tabindex', '-1'); requestAnimationFrame(() => { if (isOpen() && document.activeElement === ae) bb.focus({ preventScroll: true }); });
  }
  function close(fromPop) {
    if (!isOpen()) return;
    closeDrawer(); side(false); $('#bzNotif').hidden = true; cmdClose(true);
    if (!fromPop && V.pushed && location.hash === '#admin') { V.pushed = false; history.back(); return; }
    try { sessionStorage.removeItem('sd-bp'); } catch (e) { /* privat */ }
    document.documentElement.classList.remove('biz-on'); closeDlg($('#dlgBiz'));
    if (location.hash === '#admin') history.replaceState({ p: Pager.cur() }, '', '#' + PAGES[Pager.cur()]);
    V.pushed = false;
  }
  function side(on) { $('#bizSide').classList.toggle('open', on); $('#bizScrim').classList.toggle('on', on); ['#bzMenu', '#bzMore'].forEach((k) => $(k).setAttribute('aria-expanded', String(on))); }
  function go(p) { if (p === 'theke') p = 'orders'; const leaveSet = V.page === 'settings' && p !== 'settings' && V.sdraft; V.enter = V.page !== p; V.page = p; V.drawer = null; closeDrawer(); side(false); render(); body().scrollTop = 0; if (leaveSet) bzToast('Einstellungen noch nicht gespeichert – gemerkt.', 'info', { label: 'Zurück', fn: () => go('settings') }); }

  /* ---------- Shell ---------- */
  function chrome() {
    /* §89 · Warteliste gehört zum Kundenclub: unten leuchtet „Kunden“ */
    $$('[data-bp]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.bp === V.page || (V.page === 'wait' && b.dataset.bp === 'customers' && !!b.closest('#bizBnav')) || (V.page === 'funnel' && b.dataset.bp === 'customers'))));
    $('#bzMore').setAttribute('aria-current', String(['report', 'msgs', 'gewinn', 'settings'].includes(V.page)));
    $('#bzTitle').innerHTML = `<span>${TITLES[V.page]}</span>`;
    const openN = reqs().length + openVs().length, lowN = products_().filter((p) => p.active && p.out).length, unread = S.notifs.filter((n) => !n.read).length;
    $('#bzOrdN').textContent = openN; $('#bzOrdN').hidden = !openN;
    $('#bzLowN').textContent = lowN; $('#bzLowN').hidden = !lowN;
    const wlN = wlNewN(), wb = $('#bzWlN'); if (wb) { wb.textContent = wlN; wb.hidden = !wlN; } $('#bzMoreN').hidden = !wlN; $('#bzMoreN').textContent = wlN; $('#bzOrdN2').hidden = !openN; $('#bzOrdN2').textContent = openN;
    $('#bzBellN').textContent = unread; $('#bzBellN').hidden = !unread;
    $('#bzBell').setAttribute('aria-label', 'Benachrichtigungen' + (unread ? ', ' + unread + ' neu' : ''));
  }
  let stg = 0;
  function render() {
    if (!$('#bzLogo').innerHTML) $('#bzLogo').innerHTML = wordmark({ fg: '#FFF8EC', acc: '#FFDC45', label: 'DEIN CANDYSHOP Business' }) + '<small>BUSINESS</small>';
    if (V.page === 'wait' && S.wk) { S.ui.wlSeen = Date.now(); save(); }
    try { sessionStorage.setItem('sd-bp', V.page); } catch (e) { /* privat */ }
    chrome(); stg++;
    /* Beim Öffnen: Übersicht in Etappen – erst das Gerüst (sofort bedienbar), dann je Abschnitt ein eigener Task */
    const staged = V.page === 'overview' && V.stage; V.stage = false;
    const R = { overview, orders, products, customers: () => ccTabs() + customers(), wait: () => ccTabs() + wlPageHTML(V), funnel: () => ccTabs() + BizFunnel.page(V), settings, report: BizX.report, msgs: BizMsg.page, gewinn: BizGewinn.page }[V.page];
    const keep = keepUI();
    amRun(() => { body().innerHTML = '<div class="bz-wrap' + (V.enter ? ' enter' : '') + '">' + (staged ? overview(true) : safe(R)) + '</div>'; }); V.enter = false; keep();
    if (V.page === 'overview') { if (staged) fillStaged(stg); else wireChart(); }
    if (V.page === 'settings') setApply();
    fillRest(stg);
    body().onscroll = null;
    if (V.drawer) drawer(V.drawer.type, V.drawer.id, true);
    BizX.sync();
  }
  /* Ein Fehler in einem Abschnitt darf nie die ganze Seite leer lassen: Hinweis statt weißer Karte, der Rest läuft weiter */
  function safe(f) {
    try { return f(); } catch (e0) {
      /* §104: erst den Speicherstand reparieren und noch einmal versuchen – meistens merkt niemand etwas */
      try { const n = healState(S); invalidateCust(); const h = f(); if (n) { addLog(n + ' unvollständige Einträge repariert', 'System'); save(); } return h; } catch (e) {
        console.error('Händlerbereich:', e);
        /* höchstens ein Hinweis je Aufbau, nie eine Wand aus Fehlerkarten; der Grund steht dabei, damit man ihn melden kann */
        if (Date.now() - errT < 3000) return ''; errT = Date.now();
        return `<section class="bcard bz-err" role="alert"><i>${ICON.alert || ICON.info}</i><div><b>Ein Teil fehlt gerade</b><small>Der Rest funktioniert, deine Daten sind sicher. Grund: ${esc(String(e && e.message || e).slice(0, 90))}</small></div><button type="button" class="bbtn" data-bz-retry>Neu laden</button></section>`;
      }
    }
  }
  let errT = 0;
  /* Neu zeichnen, ohne dass Leisten zurückspringen oder der Tastatur-Fokus verloren geht */
  function keepUI() {
    if (V.enter) return () => {};
    const X = '.periods, .ftabs, .set-nav', sl = $$(X, body()).map((n) => n.scrollLeft), ae = document.activeElement;
    let q = ''; if (ae && body().contains(ae) && ae.matches('button, input')) { if (ae.id) q = '#' + ae.id; else for (const k of ['per', 'pf', 'cfl', 'wlf']) if (k in ae.dataset) q = `[data-${k}="${ae.dataset[k]}"]`; }
    return () => { if (sl.some(Boolean)) $$(X, body()).forEach((n, i) => { if (sl[i]) n.scrollLeft = sl[i]; }); if (q) { const n = $(q, body()); if (n) n.focus({ preventScroll: true }); } };
  }
  /* Zeitraum/Vergleich: nur die Auswertung austauschen, Kopfkarte und Aufgaben bleiben stehen */
  function renderEval(still) {
    const h = $('.ov-h', body()); if (!h || $('[data-ovs]', body())) return render();
    if (V.enter) V.enter = false; const keep = keepUI(), w = h.parentElement, p0 = h.previousElementSibling; w.classList.remove('enter'); while (h.nextSibling) h.nextSibling.remove(); h.remove();
    amRun(() => w.insertAdjacentHTML('beforeend', ['kpi', 'charts', 'more', 'roi'].map((k) => safe(() => ovSec(k))).join('')));
    if (still) for (let n = p0.nextElementSibling; n; n = n.nextElementSibling) n.classList.add('still');
    keep(); wireChart();
  }
  /* §101 · LIVE: Die Übersicht hält sich selbst aktuell. Alle 10 s (nur sichtbar) und beim Zurückkehren wird verglichen und nur ersetzt, was sich
     wirklich geändert hat – ohne Einblend-Animation, Scroll und Fokus bleiben. Buchungen und andere Tabs melden sich zusätzlich sofort (commit, storage). */
  let lvT = 0, lvD = '', lvP = 0;
  const lvSig = () => { const R = range(V.period, V.custom), k = kpis(R), p = kpis(prevRange(R)); return [k.revenue, k.orders, k.stamps, k.fresh, p.revenue, p.orders].join('|'); };
  function live() {
    if (!isOpen() || document.hidden || V.page !== 'overview' || drawerOpen() || BizX.thkOn() || $('[data-ovs]', body())) return;
    if (lvD && lvD !== todayISO()) { invalidateCust(); return render(); }
    if (Date.now() - lvP < 2500) return; /* Finger ist gerade dran */
    const L = V.lv || {}, tmp = document.createElement('div');
    const swap = (sel, html) => {
      const o = $(sel, body()); tmp.innerHTML = html; const n = tmp.firstElementChild; if (!n) { if (o) o.remove(); return; } n.classList.add('still');
      if (!o) { body().firstElementChild.prepend(n); return; }
      const F = 'button, [tabindex]', i = $$(F, o).indexOf(document.activeElement), v0 = $('.hq-v', o), v1 = $('.hq-v', n); if (v0 && v1 && v0.textContent !== v1.textContent) v1.classList.add('upd');
      o.replaceWith(n); if (i >= 0) { const b = $$(F, n)[i]; if (b) b.focus({ preventScroll: true }); }
    };
    amRun(() => {
      const nx = nextStrip(), hq = BizX.hero(), td = BizToday.sig();
      if (nx !== L.nx) swap('.ov-next', nx);
      if (hq !== L.hq) swap('.hq', hq);
      if (td !== L.td) { swap('#bzToday', BizToday.panel()); chrome(); }
      V.lv = Object.assign(L, { nx, hq, td });
    });
    const ae = document.activeElement; if (ae && ae.matches('.custom-range input, #bzChart')) return;
    if (amRun(lvSig) !== L.ev) renderEval(true);
  }
  /* Suche: das Eingabefeld bleibt dasselbe Element (Tastatur, Diktat und Wortvorschläge laufen weiter), nur die Treffer wechseln */
  function renderFind(inp) {
    const R = { products, customers, wait: () => wlPageHTML(V) }[V.page], bar = inp.closest('.bz-bar, .wlp-tb'); if (!R || !bar) return render();
    stg++; const t = document.createElement('div'); amRun(() => { t.innerHTML = R(); }); const nb = $('#' + inp.id, t).closest('.bz-bar, .wlp-tb');
    while (bar.nextSibling) bar.nextSibling.remove(); while (nb.nextSibling) bar.parentElement.append(nb.nextSibling);
    body().firstElementChild.classList.add('still');
  }
  /* Lange Liste: beim Betreten erst die sichtbaren Zeilen, der Rest gleich nach dem ersten Bild */
  let rest = null;
  function fillRest(tok) {
    if (!rest) return; const f = rest; rest = null;
    requestAnimationFrame(() => setTimeout(() => { const b = tok === stg && isOpen() && $('#pRest'); if (b) b.insertAdjacentHTML('beforeend', f()); }, 0));
  }
  /* Nach einer Änderung, die schon direkt in der Zeile steht, nur Zähler auffrischen statt alles neu zu bauen */
  function sync() { const L = V.hold; V.hold = null; if (L && L.every(pPatch)) { chrome(); BizX.sync(); return; } render(); }
  function fillStaged(tok) {
    const ks = OVS.slice(); body().firstElementChild.setAttribute('aria-busy', 'true');
    const next = () => {
      if (tok !== stg || !isOpen()) return;
      const k = ks.shift(), ph = body().querySelector('[data-ovs="' + k + '"]');
      if (ph) { amRun(() => ph.insertAdjacentHTML('afterend', safe(() => ovSec(k)))); ph.remove(); }
      if (k === 'charts') wireChart();
      if (ks.length) setTimeout(next, 0); else body().firstElementChild.removeAttribute('aria-busy');
    };
    /* erst nach dem gemalten Gerüst-Bild weiter (rAF → Nachricht nach dem Frame → Task) */
    requestAnimationFrame(() => { const mc = new MessageChannel(); mc.port1.onmessage = () => setTimeout(next, 0); mc.port2.postMessage(0); });
  }

  /* ==========================================================================
     ÜBERSICHT
     ========================================================================== */
  const OVS = ['today', 'gw', 'todo', 'kpi', 'charts', 'more', 'roi'], OVH = { today: 520, gw: 84, todo: 560, kpi: 460, charts: 620, more: 720, roi: 80 };
  function overview(staged) {
    return OVS.map((k) => (staged ? `<div class="bz-ph" data-ovs="${k}" style="min-height:${OVH[k]}px" aria-hidden="true"><i></i><i></i><i></i></div>` : safe(() => ovSec(k)))).join('');
  }
  /* §88 · Handy: Die nächste offene Aufgabe steht ganz oben, mit ihrer Aktion – ohne erst an Kennzahlen vorbeizuscrollen */
  /* §89 · Kundenclub und Warteliste sind ein Ort: Reiter oben, die Zahl zeigt neue Anmeldungen */
  function ccTabs() {
    const n = S.wk ? wlNewN() : 0;
    return `<div class="ftabs cc-tabs" role="group" aria-label="Kundenclub"><button type="button" data-bp="customers" aria-pressed="${V.page === 'customers'}">${ICON.users || ''}Mitglieder</button>${S.wk ? `<button type="button" data-bp="wait" aria-pressed="${V.page === 'wait'}">${ICON.zap || ICON.star || ''}Warteliste${n ? ' <span>' + n + ' neu</span>' : ''}</button>` : ''}<button type="button" data-bp="funnel" aria-pressed="${V.page === 'funnel'}">${ICON.chart || ICON.list || ''}Neukunden-Weg</button></div>`;
  }
  function nextStrip() {
    const t = BizToday._st(), L = BizToday.tasks().filter((x) => !t.done[x.id] && !t.snz[x.id]); if (!L.length) return '';
    const x = L[0];
    return `<div class="ov-next" role="status"><span class="ov-nn" aria-hidden="true">${L.length}</span><span class="ov-nt"><small>Als Nächstes${L.length > 1 ? ' · ' + L.length + ' offen' : ''}</small><b>${esc(x.t)}</b></span><span class="ov-na"><button type="button" class="bbtn pri" data-tda="${esc(x.a)}" data-tdfor="${esc(x.id)}">${esc(x.b)}</button>${L.length > 1 ? '<button type="button" class="ov-all" data-ovjump>Alle ansehen</button>' : ''}</span></div>`;
  }
  function ovSec(key) {
    const R = range(V.period, V.custom), P = prevRange(R);
    const card = (ic, l, v, d) => `<div class="bkpi"><small>${ICON[ic]}${l}</small><b>${v}</b>${d}</div>`;
    const ring = (v, col, big, sub) => { const C = 2 * Math.PI * 34; return `<div class="ring"><svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="34" fill="none" stroke="#F3E8DC" stroke-width="10"/><circle cx="42" cy="42" r="34" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${(C * clamp(v, 0, 1)).toFixed(1)} ${C.toFixed(1)}"/></svg><div><b>${big}</b><p>${sub}</p></div></div>`; };
    if (key === 'today') { const nx = nextStrip(), hq = BizX.hero(); V.lv = { nx, hq }; lvD = todayISO(); return nx + hq; }
    if (key === 'gw') return `<button type="button" class="bcard mx-go" data-bp="gewinn"><span class="mx-ti">${ICON.euro}</span><span><b>Gewinn-Rechner</b><small>Zahlen eintippen und sehen, was der Club bringt</small></span>${ICON.arrow}</button>`;
    if (key === 'todo') { V.lv = Object.assign(V.lv || {}, { td: BizToday.sig() }); } if (key === 'todo') return '<div class="bgrid ov-2">' + BizToday.panel() + assistant() + '</div>';
    const k = kpis(R);
    if (key === 'roi') return roiPanel(R, k);
    if (key === 'kpi') {
      V.lv = Object.assign(V.lv || {}, { ev: lvSig() }); const p = kpis(P), no = P.none, one = R.a === R.b, iso = (ago) => new Date(dayStart(ago)).toISOString().slice(0, 10);
      return `<div class="ov-h"><div><h2>Auswertung</h2><p>${no ? 'Für einen Vergleich reichen die Daten nicht weit genug zurück' : one ? 'Verglichen mit ' + dayLbl(P.a) + (P.cut != null && P.cut < S.settings.close ? ' bis ' + hm(P.cut) + ' Uhr' : '') : 'Verglichen mit den ' + (R.b - R.a + 1) + ' Tagen davor' + (P.cut != null && P.cut < S.settings.close ? ', bis zur gleichen Uhrzeit' : '')}</p></div>
      <div class="periods" role="group" aria-label="Zeitraum">${PERIODS.map(([id, l]) => `<button type="button" data-per="${id}" aria-pressed="${V.period === id}">${l}</button>`).join('')}</div></div>
      ${V.period === 'custom' ? `<div class="custom-range"><label>Von <input class="b-inp" type="date" id="crA" min="${iso(GEN.days - 1)}" max="${iso(0)}" value="${iso(R.b)}"></label><label>Bis <input class="b-inp" type="date" id="crB" min="${iso(GEN.days - 1)}" max="${iso(0)}" value="${iso(R.a)}"></label><span style="color:var(--b-mut)">${one ? '1 Tag' : R.b - R.a + 1 + ' Tage'}</span></div>` : ''}
      <div class="bk">
        ${card('euro', 'Umsatz', Math.round(k.revenue / 100).toLocaleString('de-DE') + '\u00a0€', delta(k.revenue, p.revenue, no))}
        ${card('receipt', 'Einkäufe', num(k.orders), delta(k.orders, p.orders, no))}
        ${card('bag', 'Ø Warenkorb', eur(k.avg), delta(k.avg, p.avg, no))}
        ${card('repeat', 'Wiederkehrende', pct(k.returning), deltaPt(k.returning, p.returning, no))}
        ${card('users', 'Club-Mitglieder', num(k.members), `<span class="delta ${k.fresh ? 'up' : 'eq'}">${k.fresh ? '+' + k.fresh + ' neu' : 'keine neuen'}</span>`)}
        ${card('star', 'Vergebene Stempel', num(k.stamps), delta(k.stamps, p.stamps, no))}
        ${card('gift', 'Eingelöste Prämien', num(k.rewards), delta(k.rewards, p.rewards, no))}
      </div>`;
    }
    const b = breakdown(R);
    if (key === 'charts') {
      const catMax = Math.max(1, ...Object.values(b.cat)), catS = Object.values(b.cat).reduce((x, y) => x + y, 0), s = series(R), vs = V.cmp && !P.none;
      return `<div class="bgrid two">
        <section class="bcard"><h3>Umsatzverlauf <small>${R.label} · ${R.hourly ? 'pro Stunde' : 'pro Öffnungstag'}</small></h3>
          <div class="legend" style="margin:-4px 0 8px"><span><i></i>${R.label}</span>${vs ? `<span><i class="c"></i>${R.a === R.b ? dayLbl(P.a) : 'Vorperiode'}</span>` : ''}<label class="sw" style="margin-left:auto">Vergleich<button class="tgl" type="button" role="switch" id="bzCmp" aria-checked="${V.cmp}" aria-label="Mit Vorperiode vergleichen"></button></label></div>
          <div class="chart" id="bzChart" tabindex="0" role="img" aria-roledescription="Diagramm" aria-label="Umsatzverlauf ${esc(R.label)}, ${s.length} Datenpunkte, Summe ${eur(s.reduce((a, x) => a + x.v, 0))}. Pfeiltasten zeigen einzelne Werte, Plus und Minus zoomen."><canvas id="bzCv" aria-hidden="true"></canvas><div class="tip" id="bzTip" hidden></div><button type="button" class="cz-reset" id="bzZoomR" hidden>${ICON.refresh || ''}Ganzer Zeitraum</button></div>
          <p class="cz-hint">Finger auf die Kurve: Wert ablesen · zwei Finger: Zeitraum zoomen</p></section>
        <section class="bcard"><h3>Umsatz nach Kategorie <small>Warenwert ohne Pfand</small></h3><div class="hbars">${Object.entries(b.cat).map(([c, v]) => `<div><span>${CATL[c]}</span><i style="width:${(v / catMax * 100).toFixed(1)}%;background:${{ candy: '#D91E3A', drinks: '#15935A', snacks: '#E5A800' }[c]}"></i><b>${short(v)}<small>${catS ? pct(v / catS) : '–'}</small></b></div>`).join('')}</div>
          <div class="cat-r">${ring(k.orders ? k.stamps / k.orders : 0, '#15935A', pct(k.orders ? k.stamps / k.orders : 0), 'der Einkäufe mit Stempel · ' + num(k.stamps) + ' vergeben')}</div></section>
      </div>`;
    }
    const hMax = Math.max(1, ...b.hours), top = b.top.slice(0, 5);
    return `<div class="bgrid three">
        <section class="bcard"><h3>Einkäufe nach Uhrzeit <small>${num(k.orders)} gesamt</small></h3><div class="vbars${b.hours.length > 11 ? ' many' : ''}" style="--n:${b.hours.length}" role="img" aria-label="${k.orders ? 'Stärkste Stunde: ' + (b.h0 + b.hours.indexOf(hMax)) + ' Uhr mit ' + hMax + ' Einkäufen' : 'Noch keine Einkäufe'}">${b.hours.map((v, i) => `<div class="${v && v === hMax ? 'top' : ''}" title="${b.h0 + i} Uhr: ${v}"><em>${v || ''}</em><i style="height:${(v / hMax * 100).toFixed(1)}%"></i><small>${b.h0 + i}</small></div>`).join('')}</div></section>
        <section class="bcard"><h3>Top-Produkte <small>Umsatz</small></h3>${top.map((t) => { const p2 = prod(t.id) || base(t.id); return `<div class="toprow"><span class="art">${ART.product(p2, { plain: true })}</span><span><b>${esc(p2.name)}</b><small>${t.q}× verkauft</small></span><em>${short(t.rev)}</em></div>`; }).join('') || '<p class="nx-empty">In diesem Zeitraum noch keine Verkäufe.</p>'}</section>
        <section class="bcard"><h3>Kundschaft <small>${num(k.uniq)} Kund:innen</small></h3>${ring(k.returning, '#15935A', pct(k.returning), 'kommen im Zeitraum mehrfach')}<div style="height:12px"></div>${ring(k.memOrders / Math.max(1, k.orders), '#D91E3A', pct(k.memOrders / Math.max(1, k.orders)), 'der Einkäufe von Club-Mitgliedern · ' + num(k.rewards) + (k.rewards === 1 ? ' Prämie' : ' Prämien'))}</section>
      </div>
      <p style="font-size:.78rem;color:var(--b-mut)">Alle Kennzahlen werden live aus einem reproduzierbaren Beispieldatensatz (180 Tage) plus den Einkäufen dieser Demo berechnet. Keine echten Geschäftszahlen.</p>`;
  }
  /* §73 Rechnet sich der Club? Belohnungen zum Einkaufspreis gegen den Rohertrag der Club-Einkäufe (Schätzung, Marge aus den Einstellungen) */
  /* §75 „Rechnet sich der Club?“ – 2-€-Club: Gutscheine sind Rabatt (voller Wert), Coins-Prämien Ware (Einkaufspreis) */
  function roiPanel(R, k) {
    const s = S.settings, m = s.margin / 100, rs = rows(R).filter((o) => o.c && (!o.live || o.done)), days = R.b - R.a + 1;
    const rev = rs.reduce((a, o) => a + o.total, 0), gross = Math.round(rev * m);
    /* Zeitraum in Zeitstempeln (Tage zurück a..b, Europe/Berlin) für die Gutscheine dieses Geräts */
    const t0 = dayStart(R.b), t1 = dayStart(R.a) + DAY, inR = (t) => t >= t0 && t < t1;
    const iss = S.vouchers.filter((v) => inR(v.at || 0)), red = S.vouchers.filter((v) => v.status === 'redeemed' && inR(v.redeemedAt || 0));
    const nRed = k.rewards + red.length, vou = k.rewards * s.rewardMax + red.reduce((a, v) => a + vVal(v), 0);
    const ptsR = red.filter((v) => v.kind === 'pts'), ptsN = ptsR.length, ptsV = ptsR.reduce((a, v) => a + vVal(v), 0);
    const coin = COINS() ? Math.round(rev * .06 * (1 - m)) : 0, pot = MKT() ? Math.round(s.chBudget * days / 30) : 0;
    const cost = vou + pot + coin, q = gross ? cost / gross : 0, qv = rev ? vou / rev : 0;
    const v = q <= .15 ? ['up', 'Rechnet sich gut'] : q <= .25 ? ['eq', 'Okay – im Blick behalten'] : ['dn', 'Zu teuer – Belohnungen senken'];
    const amp = qv <= .03 ? ['up', 'grün'] : qv <= .05 ? ['eq', 'gelb'] : ['dn', 'rot'];
    const pc = (x) => (x * 100).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' %';
    const per = Math.round(s.vMin * m) - PROMO_VAL;
    /* Wiederkehr neuer Kund:innen: im Zeitraum beigetreten, mindestens 2 Besuche */
    const nw = custs().filter((c) => Number.isFinite(c.joined) && c.joined >= R.a && c.joined <= R.b), nwB = nw.filter((c) => (c.hist ? c.hist.length : 0) + S.orders.filter((o) => o.cust === c.id).length >= 2).length;
    const line = (l, c, sub2) => `<div class="roi-l"><span>${l}<small>${sub2}</small></span><b>${eur(c)}</b></div>`;
    return `<details class="bcard roi"${V.roi ? ' open' : ''} data-roi><summary><span><b>Rechnet sich der Club?</b><small>${esc(v[1])} · ${esc(R.label)}, Schätzung</small></span><span class="roi-a ${amp[0]}">Ampel ${amp[1]}</span>${ICON.chevD}</summary>
      <div class="roi-top"><div class="roi-q"><b>${pc(qv)}</b><small>vom Club-Umsatz gehen als Gutscheine zurück</small><span class="delta ${amp[0]}">Ampel ${amp[1]} · ${pc(q)} vom Rohertrag</span></div>
        <p class="roi-be">${ICON.info}<span>Jeder eingelöste Aktions-Gutschein bringt dir <b>mindestens ${eur(per)} Gewinn</b> (${eur(s.vMin)} Einkauf × ${s.margin} % Marge − ${eur(PROMO_VAL)}). Neue Kund:innen im Zeitraum: <b>${nw.length ? pc(nwB / nw.length) : '–'}</b> kamen wieder (${nwB} von ${nw.length}).</span></p></div>
      <div class="roi-k"><div><b>${num(k.rewards + iss.length)}</b><small>Gutscheine ausgegeben</small></div><div><b>${num(nRed)}</b><small>eingelöst</small></div><div><b>${eur(promoSpent())}</b><small>Aktionen diesen Monat · Deckel ${eur(s.cap)}</small></div></div>
      <div class="roi-g"><div class="roi-l h"><span>Club-Umsatz<small>Rohertrag bei ${s.margin} % Marge: ${eur(gross)}</small></span><b>${eur(rev)}</b></div>
        ${line('Gutscheine', vou - ptsV, (nRed - ptsN) + ' eingelöst · voller Wert')}${line('Punkte-Rabatte', ptsV, ptsN + ' eingelöst · zählen nicht zum Monatsdeckel')}${MKT() ? line('Challenge-Topf', pot, 'Marketing-Paket · höchstens ' + eur(s.chBudget) + ' pro Monat') : ''}${COINS() ? line('Coins-Prämien', coin, 'grob 6 % vom Club-Umsatz, zum Einkaufspreis') : ''}
        <div class="roi-l t"><span>Kosten gesamt</span><b>${eur(cost)}</b></div></div>
      <button type="button" class="bbtn gw-link" data-bp="gewinn">${ICON.euro}Gewinn-Rechner öffnen</button>
      <p class="fine">Ampel Gutscheine: bis 3 % vom Club-Umsatz grün, bis 5 % gelb. ${per < 150 ? '<b>Achtung:</b> Gewinn je Gutschein unter 1,50 € – Mindesteinkauf erhöhen oder Wert senken. ' : ''}Demodaten (Beispiel-Historie + Buchungen auf diesem Gerät) · Werte unter Einstellungen.</p></details>`;
  }
  /* Assistent · Hinweise, lokal aus Demodaten berechnet (Regeln + Statistik, kein externer Dienst) */
  function assistant() {
    const R7 = range('7'), b = breakdown(R7), k = kpis(R7), kp = kpis(prevRange(R7)), out = [];
    const peak = b.hours.indexOf(Math.max(...b.hours)), top = b.top[0] && (prod(b.top[0].id) || base(b.top[0].id));
    const rc = revenueCheck(), wn = WDL[rc.wd], when = rc.part ? 'heute bis ' + hm(rc.cut) + ' Uhr' : 'am letzten ' + wn;
    out.push(rc.flag ? ['alert', `Umsatz ${when} ist <b>ungewöhnlich ${rc.z > 0 ? 'hoch' : 'niedrig'}</b>: ${eur(Math.round(rc.x))}. Üblich an ${wn}en: ${eur(Math.round(rc.lo))}–${eur(Math.round(rc.hi))}.`, null, null]
      : ['chart', `Umsatz ${when} im üblichen Rahmen: <b>${eur(Math.round(rc.x))}</b> (${wn}e der letzten 8 Wochen: ${eur(Math.round(rc.lo))} bis ${eur(Math.round(rc.hi))}).`, null, null]);
    if (top) out.push(['star', `<b>${esc(top.name)}</b> ist dein Bestseller der Woche (${b.top[0].q}× verkauft).`, 'Produkt öffnen', 'pe:' + top.id]);
    if (k.orders) out.push(['clock', `Stoßzeit: <b>${b.h0 + peak}–${b.h0 + peak + 1} Uhr</b> (letzte 7 Tage). Plane dort eine zweite Person an der Theke ein.`, null, null]);
    const dr = kp.revenue ? (k.revenue - kp.revenue) / kp.revenue : 0;
    out.push([dr >= 0 ? 'chart' : 'repeat', dr >= 0 ? `Umsatz <b>+${Math.round(dr * 100)} %</b> zur Vorwoche. Weiter so!` : `Umsatz <b>−${Math.abs(Math.round(dr * 100))} %</b> zur Vorwoche. Eine Stempel-Aktion kann Stammkunden zurückholen.`, dr >= 0 ? null : 'Kundenclub', dr >= 0 ? null : 'cust']);
    return `<section class="bcard ai"><h3><span class="ai-k">${ICON.sparkle}Assistent</span><small>aus deinen Zahlen</small></h3><div class="ai-list">${out.slice(0, 6).map(([ic, t, l, k2], i) => `<div class="ai-i" style="--i:${i}"><i>${ICON[ic] || ICON.info}</i><p>${t}</p>${l ? `<button type="button" ${k2.startsWith('pe:') ? `data-pe="${esc(k2.slice(3))}"` : `${k2 === 'low' || k2 === 'theke' ? 'data-nx' : 'data-ai'}="${k2 === 'cust' ? 'customers' : k2 === 'set' ? 'settings' : k2}"`} aria-label="${l}"><span>${l}</span>${ICON.chevR}</button>` : ''}</div>`).join('')}</div></section>`;
  }
  /* Umsatzkurve auf Canvas: Finger-Scrubbing mit Fadenkreuz + Wert-Blase, Zwei-Finger-Zoom auf den Zeitraum,
     Tastatur (Pfeile, +/−, 0). Zeichnet nur bei Bedarf (rAF), keine DOM-Knoten pro Punkt. */
  let chKey = '', chZoom = null;
  function wireChart() {
    const box = $('#bzChart'); if (!box) return;
    const cv = $('#bzCv'), ctx = cv.getContext('2d'), tip = $('#bzTip'), zr = $('#bzZoomR');
    const R = range(V.period, V.custom), PR = prevRange(R), s = series(R), n = s.length;
    /* Vergleich Punkt für Punkt am selben Tag bzw. derselben Stunde ausrichten (nicht nach Reihenfolge – sonst verrutscht er an Ruhetagen); den ganzen Vergleichstag zeigen */
    const pm = V.cmp && !PR.none ? new Map(series({ a: PR.a, b: PR.b, hourly: PR.hourly }).map((x) => [x.k, x])) : null, c = pm ? s.map((x) => pm.get(x.k) || null) : null;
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
      max = 2000; for (let i = a; i <= b; i++) { max = Math.max(max, s[i].v, c && c[i] ? c[i].v : 0); }
      /* runde Achsenwerte (0 · 250 · 500 …) statt krummer Viertel */
      { const q = max * 1.04 / 4, e = Math.pow(10, Math.floor(Math.log10(q))); max = 4 * e * [1, 1.5, 2, 2.5, 3, 4, 5, 7.5, 10].find((k) => k * e >= q); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      ctx.font = '600 11px ' + (getComputedStyle(document.body).getPropertyValue('--f-t') || 'system-ui'); ctx.textBaseline = 'middle';
      ctx.strokeStyle = '#EFE4D8'; ctx.lineWidth = 1; ctx.fillStyle = MUT; ctx.textAlign = 'right';
      [0, .25, .5, .75, 1].forEach((f) => { const v = max * f, y = Math.round(Y(v)) + .5; ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(W - Rr, y); ctx.stroke(); ctx.fillText(short(Math.round(v / 100) * 100).replace('\u00a0€', ''), L - 8, y); });
      ctx.textBaseline = 'alphabetic';
      if (b > a) [a, Math.round((a + b) / 2), b].forEach((i, k) => { ctx.textAlign = k === 0 ? 'left' : k === 2 ? 'right' : 'center'; ctx.fillText(s[i].l, clamp(X(i), L, W - Rr), H - 6); });
      ctx.save(); ctx.beginPath(); ctx.rect(L, 0, (W - L - Rr) * anim + 1, H); ctx.clip();
      const path = (arr) => { ctx.beginPath(); let on = 0; for (let i = a; i <= Math.min(b, arr.length - 1); i++) { if (!arr[i] || arr[i].fut) continue; const x = X(i), y = Y(arr[i].v); on++ ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } };
      let z = b; while (z >= a && s[z].fut) z--; /* heute: die Linie endet jetzt, statt auf 0 € abzustürzen */
      if (c && b > a) { path(c); ctx.setLineDash([5, 5]); ctx.strokeStyle = '#B9A79C'; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]); }
      if (b > a && z >= a) {
        path(s); ctx.lineTo(X(z), H - B); ctx.lineTo(X(a), H - B); ctx.closePath();
        const g = ctx.createLinearGradient(0, T, 0, H - B); g.addColorStop(0, 'rgba(217,30,58,.22)'); g.addColorStop(1, 'rgba(217,30,58,0)'); ctx.fillStyle = g; ctx.fill();
        path(s); ctx.strokeStyle = ACC; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
        if (z < b) { ctx.beginPath(); ctx.arc(X(z), Y(s[z].v), 4.5, 0, 7); ctx.fillStyle = ACC; ctx.fill(); }
      } else if (b === a) { ctx.beginPath(); ctx.arc(X(a), Y(s[a].v), 5, 0, 7); ctx.fillStyle = ACC; ctx.fill(); }
      ctx.restore();
      if (cur >= a && cur <= b) {
        const fu = s[cur].fut, x = Math.round(X(cur)) + .5, y = Y(fu ? (c && c[cur] ? c[cur].v : 0) : s[cur].v);
        ctx.setLineDash([3, 3]); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, T); ctx.lineTo(x, H - B); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = ACC; ctx.lineWidth = 2.5; ctx.stroke();
        tip.hidden = false; tip.innerHTML = `${esc(s[cur].l)}<b>${fu ? 'kommt noch' : eur(s[cur].v)}</b>${c && c[cur] ? '<span style="opacity:.75">' + (R.hourly ? esc(dayLbl(PR.a)) : esc(c[cur].l)) + ': ' + eur(c[cur].v) + '</span>' : ''}`;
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
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); cur = clamp((cur < a ? (e.key === 'ArrowRight' ? a - 1 : b + 1) : cur) + (e.key === 'ArrowRight' ? 1 : -1), 0, n - 1); if (cur > Z.b) setZ(cur - w, cur); else if (cur < Z.a) setZ(cur, cur + w); else req(); $('#live').textContent = s[cur].l + ': ' + (s[cur].fut ? 'kommt noch' : eur(s[cur].v)); }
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
     THEKE · ersetzt das Abholsystem
     Einkauf buchen (1 Stempel pro Tag ab stampMin, Vape/Pfand zählen nie),
     Gutscheine einlösen, Challenge-Ergebnisse eintragen. Alles Demo auf diesem Gerät.
     ========================================================================== */
  const hhm = (t) => hm(berlin(new Date(t)).min);
  const undoAct = (snap, what) => ({ label: 'Rückgängig', fn: () => { restoreState(snap); dirty(); invalidateCust(); commit('orders', 'stock', 'club', 'user', 'products'); bzToast((what || 'Änderung') + ' rückgängig gemacht.', 'refresh'); } });
  const reqs = () => Object.entries(S.wk.ch).filter(([, r]) => r && r.st === 'req').map(([id, r]) => ({ ch: WK_CH.find((x) => x.id === id), r })).filter((x) => x.ch);
  const openVs = () => S.vouchers.filter((v) => vOk(v)).sort((a, b) => (a.exp || 9e15) - (b.exp || 9e15));
  /* §75: Gutschein-Kurztext für die Theke: „2 € ab 10 € · noch 5 Tage“ */
  const vShort = (v) => { const d = vDaysLeft(v); return eur(vVal(v)) + ' ab ' + eur(vMinOf(v)) + (d == null ? ' · ohne Ablauf' : d <= 1 ? ' · läuft heute/morgen ab' : ' · noch ' + d + ' Tage'); };
  const vOpts = (cid, sel) => { const L = validVs(cid); return `<option value="">${L.length ? 'Keinen anrechnen' : 'Kein offener Gutschein'}</option>` + L.map((v) => `<option value="${esc(v.id)}"${v.id === sel ? ' selected' : ''}>${esc(VKIND[v.kind] || 'Gutschein')} · ${eTag(vVal(v))} ab ${eTag(vMinOf(v))}${vDaysLeft(v) == null ? '' : ' · ' + vDaysLeft(v) + ' T.'}</option>`).join(''); };
  const hereNow = () => S.notifs.filter((n) => /^Kunde an der Theke/.test(n.txt) && Date.now() - n.t < 30 * MIN);
  const cName = (id) => (cust(id) || { name: '?' }).name;
  function custOpts(sel) {
    const L = S.cust.slice().sort((a, b) => (b.id === S.me) - (a.id === S.me) || a.name.localeCompare(b.name, 'de'));
    if (sel && !L.some((c) => c.id === sel)) { const g = cust(sel); if (g) L.unshift(g); }
    return L.map((c) => `<option value="${esc(c.id)}"${c.id === sel ? ' selected' : ''}>${esc(c.name)} · Nr. ${esc(c.no)}${c.id === S.me ? ' · Demo-Profil' : ''}</option>`).join('');
  }
  function orders() {
    const R = reqs(), Vs = openVs(), sel = V.tk && cust(V.tk) ? V.tk : S.me, min = S.settings.stampMin, H = hereNow();
    const L = S.orders.slice().sort((a, b) => b.createdAt - a.createdAt).slice(0, 10), RO = rewardOptions().filter((p) => p.active && avail(p.id) > 0);
    return `<div class="bz-h"><div><h2>Theke</h2><p>Einkauf buchen, Stempel vergeben, Gutscheine einlösen und Challenge-Ergebnisse eintragen.</p></div><span class="bz-flag">Demo · auf diesem Gerät</span></div>
      <div class="tk-top"><button class="bbtn pri" type="button" data-scan>${ICON.qr}Club-Karte scannen</button><button class="bbtn" type="button" data-thk>${ICON.trophy}Wand-Bildschirm</button><button class="bbtn" type="button" data-report>${ICON.list}Tagesabschluss</button></div>
      ${H.length ? `<div class="tk-here" role="status">${ICON.pin}<span><b>An der Theke eingecheckt:</b> ${H.map((n) => esc(n.txt.replace(/^Kunde an der Theke · /, ''))).join(' · ')}</span></div>` : ''}
      <div class="bgrid two tk-g">
        <section class="bcard tk-buy"><h3>Einkauf buchen <small>1 Stempel pro Tag ab ${eur(min)} · ${S.settings.stampsReq} = ${rwG()}</small></h3>
          <form id="bzBuy" class="tk-f" autocomplete="off" novalidate>
            <label>Club-Mitglied<select class="b-inp" name="cust">${custOpts(sel)}<option value="__new">＋ Neues Mitglied – erster Einkauf</option></select></label>
            <label class="tk-nn" hidden>Vorname neues Mitglied<input class="b-inp" name="nn" autocomplete="off" maxlength="24" placeholder="z. B. Lina"></label>
            <div class="tk-2"><label>Betrag gesamt<input class="b-inp" name="amt" inputmode="decimal" placeholder="12,50" aria-describedby="bzBuyPv"></label>
            <label>davon Vape/Pfand<input class="b-inp" name="ex" inputmode="decimal" placeholder="0,00"></label></div>
            <div class="tk-qk" role="group" aria-label="Betrag schnell wählen">${[5, 10, 15, 20, 30].map((n) => `<button type="button" data-tkamt="${n}">${n}\u00a0€</button>`).join('')}</div>
            <label>Gutschein anrechnen <small class="tk-vh">1 pro Einkauf</small><select class="b-inp" name="vou" data-vcid="${esc(sel)}">${vOpts(sel, V.tkv)}</select></label>
            ${S.settings.ref ? `<label class="tk-ref">Empfehlungscode <small class="tk-vh">nur beim 1. Einkauf · beide ${eTag(PROMO_VAL)}</small><input class="b-inp" name="ref" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="z. B. SD-MIA827" value="${esc((custRef(sel) || {}).refIn || '')}"></label>` : ''}
            <p class="tk-pv" id="bzBuyPv" aria-live="polite">Betrag eingeben, z. B. 12,50</p>
            <button class="bbtn pri tk-go off" type="submit">${ICON.check}<span>Einkauf buchen</span></button>
            <small class="tk-note">Vapes, Alkohol, Energy-Drinks und Pfand zählen nie für Stempel oder den Mindesteinkauf eines Gutscheins.</small>
          </form></section>
        <section class="bcard tk-ch"><h3>Challenge-Anfragen <small>${R.length} offen</small></h3>${topf()}
          ${R.length ? R.map(({ ch, r }) => { const gsOk = wkBud().left + wkDue(ch, r, false) >= ch.w, due = wkDue(ch, r, false); return `<article class="tk-req"><div class="tk-rh"><span class="tk-e" aria-hidden="true">${VI(ch.id)}</span><span class="tk-rt"><b>${esc(ch.n)}</b><small>${esc(kkMeName())} · Stufe ${ch.st} · ${ago(r.t)}</small></span></div>
            <p class="tk-deal"><span>${due ? `Kassieren: <b>${eur(due)}</b> ${r.kind === 'direkt' ? 'Direkt-Preis' : 'Club-Preis'} (${esc(ch.ew)})${r.vid ? ' · <b>0 €, wenn gefilmt</b> (Gratis-Video)' : ''} · vor dem Start, kein Nachzahlen` : `<b>Nichts kassieren</b> – Teilnahme gratis (Probemonat) · Material: ${esc(ch.ew)}`}</span><span class="tk-film${r.film ? ' ok' : ''}">${ICON.camera}${r.film ? 'Filmen erlaubt – nur Laden-Handy' : 'Nicht filmen'}</span></p>
            ${r.film ? `<label class="tk-fl"><input type="checkbox" data-wkfilm="${ch.id}"><span>Wurde vom Personal gefilmt (+${WK_RUHM.film} Punkte${r.vid ? ', dann 0 €' : ''})</span></label>` : ''}
            ${ch.rec ? `<label class="tk-rec"><span>Ergebnis für die Rekordliste (optional, Rekord: ${esc(String(wkRecord(ch).v))})</span><input class="b-inp" data-wkrec="${ch.id}" inputmode="decimal" placeholder="z. B. ${esc(String(wkRecord(ch).v))}"></label>` : ''}
            <div class="oc-a tk-res"><button class="bbtn ok" type="button" data-wkres="${ch.id}|1|gs"${gsOk ? '' : ' disabled title="Topf reicht nicht für einen Gutschein"'}>${ICON.trophy}Gewonnen · ${esc(ch.wt)}</button><button class="bbtn ok" type="button" data-wkres="${ch.id}|1|st">${ICON.trophy}Gewonnen · +1 Stempel</button><button class="bbtn" type="button" data-wkres="${ch.id}|0">Nicht geschafft</button></div></article>`; }).join('')
            : '<p class="nx-empty">Keine offenen Anfragen. Kundschaft fragt in der App unter „Challenges“ an.</p>'}
          ${hlp(ICON.shield, 'Fair Play', `Alter und Allergien vor dem Antreten prüfen. Niemand muss etwas essen oder trinken, Abbrechen ist jederzeit okay.`)}</section>
      </div>
      ${wlThekeHTML()}
      ${dtThekeHTML()}
      <div class="bgrid two">
        <section class="bcard tk-rw"><h3>Offene Gutscheine <small>${Vs.length} offen · beim Einkauf anrechnen</small></h3>
          ${Vs.length ? Vs.slice(0, 8).map((v) => { const d = vDaysLeft(v); return `<div class="tk-v tk-v2${d != null && d <= 3 ? ' soon' : ''}"><span class="tk-vv" aria-hidden="true">${eTag(vVal(v))}</span><span class="tk-vn"><b>${esc(cName(v.cust))}</b><small>${esc(VKIND[v.kind] || 'Gutschein')} · ${vShort(v)} · ${esc(v.id)}${v.wish && prod(v.wish) ? ' · Wunsch: ' + esc(prod(v.wish).name) : ''}</small></span><button class="bbtn ok" type="button" data-rdv="${esc(v.id)}">Anrechnen</button></div>`; }).join('') : '<p class="nx-empty">Keine offenen Gutscheine.</p>'}
          
          <small class="tk-note">Der Scanner erkennt auch den Gutschein-Code aus der App.</small></section>
        <section class="bcard tk-last"><h3>Letzte Einkäufe <small>dieser Demo</small></h3>
          ${L.length ? `<ul class="tk-l">${L.map((o) => `<li><button type="button" class="rowlink" data-od="${o.id}"><code>${esc(o.code)}</code><span>${esc(o.name)}</span><small>${hhm(o.createdAt)}</small>${o.stamp ? `<i class="tk-st" title="Stempel vergeben">${ICON.star}</i>` : '<i></i>'}<b>${eur(o.totals.total)}</b></button></li>`).join('')}</ul>` : '<p class="nx-empty">Noch keine Einkäufe.</p>'}</section>
      </div>`;
  }
  function buyCalc(f) {
    const fd = new FormData(f), amt = parseEur(fd.get('amt') || ''), ex0 = String(fd.get('ex') || '').trim(), ex = ex0 ? parseEur(ex0) : 0, cid = String(fd.get('cust') || '');
    const vid = String(fd.get('vou') || ''), v = vid ? S.vouchers.find((y) => y.id === vid && y.cust === cid && vOk(y)) : null;
    const isNew = cid === '__new', nn = String(fd.get('nn') || '').trim().slice(0, 24), ref = String(fd.get('ref') || '').trim();
    return { cid, amt, ex, v, isNew, nn, ref, ok: Number.isFinite(amt) && amt > 0 && Number.isFinite(ex) && ex >= 0 && ex <= amt && (isNew ? nn.length >= 2 : !!cust(cid)) };
  }
  function buyPv(f) {
    const vs = f.elements.vou; if (vs && vs.dataset.vcid !== (buyCalc(f).cid)) { const c0 = buyCalc(f).cid; vs.dataset.vcid = c0; vs.innerHTML = vOpts(c0, ''); }
    const x = buyCalc(f), out = $('#bzBuyPv'); if (!out) return;
    /* §88 · Der Buchen-Knopf sagt, was passiert: Betrag, den die Kundschaft zahlt – blass, solange etwas fehlt */
    const go = f.querySelector('.tk-go'), goTxt = (s, ok) => { if (go) { go.innerHTML = ICON.check + '<span>' + s + '</span>'; go.classList.toggle('off', !ok); } };
    if (f.dataset.cid !== x.cid) { f.dataset.cid = x.cid; const nn = f.querySelector('.tk-nn'); if (nn) nn.hidden = !x.isNew; const ri = f.elements.ref; if (ri) ri.value = (custRef(x.cid) || {}).refIn || ''; if (x.isNew && f.elements.nn) f.elements.nn.focus(); }
    if (!x.ok) { goTxt('Einkauf buchen', false); out.innerHTML = x.isNew && x.nn.length < 2 ? 'Vornamen des neuen Mitglieds eingeben.' : Number.isFinite(x.amt) && x.amt > 0 ? '<span class="w">Vape/Pfand muss zwischen 0 und dem Betrag liegen.</span>' : 'Betrag eingeben, z. B. 12,50' + (x.v ? ' · Gutschein ' + eur(vVal(x.v)) + ' gilt ab ' + eur(vMinOf(x.v)) : ''); return; }
    /* §75: Vorschau wie an der Kasse – Gutschein, Kundin zahlt, Stempel, Karte voll, Willkommen */
    const st = S.settings, el = x.amt - x.ex, c = custRef(x.cid), short = x.v && el < vMinOf(x.v);
    const vou = x.v && !short ? Math.min(vVal(x.v), el) : 0; goTxt('Buchen · ' + eur(x.amt - vou), true); const paid = el - vou, today = stampedToday(x.cid), n = paid >= st.stampMin && !today ? stampN() : 0, have = c ? c.stamps : 0, full = have + n >= st.stampsReq;
    const nPrev = visitsBefore(x.cid), welc = st.welc > 0 && nPrev < st.welc && el > 0, hi = welc && st.welcHi > 0 && el >= st.welcHi;
    const L = [];
    if (short) L.push(`<span class="w">Gutschein erst ab ${eur(vMinOf(x.v))} – es fehlen ${eur(vMinOf(x.v) - el)}.</span>`);
    L.push(`Zählt: <b>${eur(el)}</b>` + (vou ? ` · Gutschein <b>−${eur(vou)}</b>` : ''));
    L.push(`Kunde zahlt <b class="tk-pay">${eur(x.amt - vou)}</b>`);
    L.push(n ? `<b>+${n} Stempel</b>` + (full ? ` · <b>Karte voll → Gratis-Snack</b>` : ` · ${have + n}/${st.stampsReq}`) : today ? 'heute schon gestempelt' : `kein Stempel (erst ab ${eur(st.stampMin)} · es fehlen ${eur(st.stampMin - paid)})`);
    if (paid > 0) { const g = nextGoal(paid, true); L.push(`<b>+${buyPts(paid)} Punkte</b>` + (g ? ` · noch ${eur(g.gap)} bis ${g.to}` : '')); }
    if (x.ref) { const ck = refCheck(x.ref, x.cid, el); L.push(ck.ok ? `🤝 Empfohlen von <b>${esc(first(ck.r.name))}</b>: beide bekommen <b>${eTag(PROMO_VAL)}</b>` : `<span class="w">Empfehlungscode: ${esc(refWhy(ck.why))}</span>`); }
    else if (st.ref && nPrev === 0) L.push('Neukund:in? Nach einem Empfehlungscode fragen – dann gibt’s ' + eTag(PROMO_VAL) + ' für beide.');
    if (welc) L.push(`🎟 Willkommen ${nPrev + 1}/${st.welc}: <b>${hi ? eur(PROMO_VAL * 2) + ' ab ' + eur(st.welcHi) : eur(PROMO_VAL) + ' ab ' + eur(st.vMin)}</b> fürs nächste Mal`);
    out.innerHTML = L.join(' · ');
  }
  function buySubmit(f) {
    const x = buyCalc(f); if (!x.ok) { buyPv(f); const i = f.elements.amt; if (i) i.focus(); return null; }
    return buyDo(x, f);
  }
  /* Einkauf buchen – aus dem Formular und aus dem Betrag-Fenster im Scanner (x = { cid, amt, ex, inv }) */
  function buyDo(x, f) {
    if (!cust(x.cid) || !(x.amt > 0) || !(x.ex >= 0) || x.ex > x.amt) return null;
    const snap = JSON.stringify(S), c = cust(x.cid); let r;
    if (x.v && x.amt - x.ex < vMinOf(x.v)) { if (f) buyPv(f); bzToast('Gutschein gilt erst ab ' + eur(vMinOf(x.v)) + ' (ohne Vapes, Alkohol, Energy, Pfand).', 'info'); return null; }
    if (x.ref) { const ck = refCheck(x.ref, x.cid, x.amt - x.ex); if (!ck.ok) { if (f) buyPv(f); bzToast('Empfehlungscode: ' + refWhy(ck.why) + ' Feld leeren, um ohne Empfehlung zu buchen.', 'info'); const ri = f && f.elements.ref; if (ri) ri.focus(); return null; } }
    if (x.isNew) { let no; do { no = '4711 ' + String(1000 + Math.floor(Math.random() * 9000)); } while (S.cust.some((y) => y.no === no));
      const id = 'c-' + Date.now().toString(36); S.cust.push({ id, name: x.nn, no, stamps: 0, rewards: 0, log: [], favs: [] }); invalidateCust(); x.cid = id; addLog('Neues Mitglied an der Theke: ' + x.nn + ' · Nr. ' + no, 'Theke'); }
    try { r = bookBuy({ custId: x.cid, amount: x.amt, ex: x.ex, who: 'Theke', vid: x.v ? x.v.id : null, ref: x.ref || null }); } catch (e) { bzToast(e.message === 'voucher' ? 'Gutschein ist abgelaufen oder schon eingelöst.' : 'Buchung nicht möglich.', 'alert'); return null; }
    if (x.inv && x.cid !== S.me) wkInvite(c.name);
    V.tk = x.cid; V.tkv = null; invalidateCust(); commit('orders', 'stock', 'club', 'user'); if (V.page === 'orders') render();
    /* Die Feier hat ihren eigenen Rückgängig-Knopf (nur für die Theke); ohne Feier die Meldung unten */
    const u = undoAct(snap, 'Buchung');
    if (!Scan.handed(r.order, r, u.fn)) bzToast(r.order.code + ' · Kunde zahlt ' + eur(r.pay) + (r.stamped ? ' · Stempel vergeben' : '') + (r.card ? ' · Karte voll: Gratis-Snack' : '') + (r.welc ? ' · Willkommens-Gutschein' : '') + (r.ref && r.ref.ok ? ' · Empfehlung: beide ' + eTag(PROMO_VAL) : ''), 'check', u);
    return r;
  }
  function buyDrawer(o) {
    const t = o.totals;
    return `<div class="dl"><div><span>Beleg</span><b>${esc(o.code)}</b></div><div><span>Kunde</span><b>${esc(o.name)}</b></div><div><span>Zeit</span><b>${fmtT(o.createdAt)}</b></div><div><span>Stempel</span><b>${o.stamp ? 'ja' : 'nein'}</b></div></div>
      <div class="olines">${o.lines.map((l) => `<div><span>${l.qty}× ${esc(l.name)}</span><span>${eur(l.price * l.qty)}</span></div>`).join('')}
        <div class="m"><span>Zählt für Stempel (ohne Vape/Pfand)</span><span>${eur(t.eligible)}</span></div>${t.dep ? `<div class="m"><span>Pfand</span><span>${eur(t.dep)}</span></div>` : ''}<div class="t"><span>Summe</span><span>${eur(t.total)}</span></div></div>
      <p class="fine">${o.src === 'seed' ? 'Beispiel-Einkauf.' : 'An der Theke gebucht.'} Demo · auf diesem Gerät.</p>`;
  }
  /* §75: Gutschein wird beim Einkauf angerechnet – Formular vorbelegen, Mindesteinkauf prüft die Vorschau */
  function rdv(vid) {
    const v = S.vouchers.find((x) => x.id === vid); if (!vOk(v)) { bzToast('Gutschein ist abgelaufen oder schon eingelöst.', 'info'); return render(); }
    V.tk = v.cust; V.tkv = v.id; render();
    const f = $('#bzBuy'); if (!f) return; buyPv(f); f.scrollIntoView({ block: 'start', behavior: RM() ? 'auto' : 'smooth' }); const a = f.elements.amt; if (a) a.focus({ preventScroll: true });
    bzToast(cName(v.cust) + ': ' + vName(v) + ' ab ' + eur(vMinOf(v)) + ' – Betrag eingeben.', 'gift');
  }
  function wkRes(id, won, pz) {
    const x = reqs().find((q) => q.ch.id === id); if (!x) return;
    const inp = body().querySelector('[data-wkrec="' + id + '"]'), rv = inp && inp.value.trim() ? parseFloat(inp.value.replace(',', '.')) : NaN, fl = body().querySelector('[data-wkfilm="' + id + '"]');
    const snap = JSON.stringify(S), r = wkResult(id, won, rv, 'Theke', { pz, film: !!(fl && fl.checked) }); if (!r.ok) return render();
    invalidateCust(); commit('club', 'user'); render();
    bzToast(x.ch.n + ' · ' + (won ? 'gewonnen · ' + (r.pz === 'gs' ? x.ch.wt : '+1 Stempel') : 'nicht geschafft') + ' · ' + (r.paid ? eur(r.paid) + ' kassiert' : x.r && x.r.vid ? 'gratis mit Video' : 'gratis') + (r.rec ? ' · neuer Rekord' : ''), won ? 'trophy' : 'info', undoAct(snap, 'Ergebnis'));
  }
  /* Gewinn-Topf des Monats: Budget, Kosten der Gewinne, Einnahmen aus Grundgebühren */
  function topf() {
    const b = wkBud(), f = b.total ? Math.min(1, b.cost / b.total) : 1;
    return `<div class="tk-topf${b.left < 800 ? ' low' : ''}"><div><b>Challenge-Topf ${KK_MON[+kkMonth().slice(5) - 1]}</b><span>${eur(b.left)} von ${eur(b.total)} übrig</span></div><i style="--f:${f.toFixed(3)}" aria-hidden="true"></i>
      <small>${b.wins} Sieg${b.wins === 1 ? '' : 'e'} kosten ${eur(b.cost)} · ${b.fees} Grundgebühr${b.fees === 1 ? '' : 'en'}: ${eur(b.inc)} · ${b.vids} gratis mit Video · Bilanz ${b.inc - b.cost >= 0 ? '+' : '−'}${eur(Math.abs(b.inc - b.cost))}</small>
      ${hlp(ICON.info, 'So funktioniert der Topf', `Grundgebühren füllen den Topf wieder auf. Kosten je Sieg: Wert des Gewinns bzw. 0,50 € (Stempel, Annahme). Reicht der Topf nicht, wird der Sieg ein Stempel – antreten geht immer. Budget unter Einstellungen.`)}</div>`;
  }
  /* Gescannter Code (Kamera, Demo oder eingetippt) → was ist das? */
  function codeInfo(raw) {
    const s = String(raw || '').trim(), u = s.toUpperCase().replace(/\s+/g, ' '); let m;
    if ((m = u.match(/^SD CLUB ([A-Z0-9 ]+)$/))) { m[1] = m[1].replace(/ /g, ''); const c = custs().find((x) => String(x.no).toUpperCase().replace(/\s/g, '') === m[1]); return c ? { ok: true, k: 'club', c, msg: '✓ Club-Karte Nr. ' + c.no + ' · ' + c.name } : { ok: false, msg: 'Keine Club-Karte mit der Nummer ' + m[1] + '.' }; }
    if ((m = u.match(/^SD RW (\S+)$/)) || (m = u.match(/^(RW-[A-Z0-9]+)$/))) { const v = S.vouchers.find((x) => x.id.toUpperCase() === m[1]); return !v ? { ok: false, msg: 'Gutschein ' + m[1] + ' nicht gefunden.' } : v.status !== 'available' ? { ok: false, warn: true, msg: 'Gutschein ' + v.id + ' wurde bereits eingelöst.' } : { ok: true, k: 'rw', v, msg: '✓ Gutschein von ' + cName(v.cust) + ' ist gültig.' }; }
    if ((m = u.match(/EK-? ?(\d{3,6})/))) { const o = S.orders.find((x) => x.code === 'EK-' + m[1]); return o ? { ok: true, k: 'buy', o, msg: 'Einkauf ' + o.code + ' · ' + o.name + ' · ' + eur(o.totals.total) } : { ok: false, msg: 'Kein Einkauf EK-' + m[1] + '.' }; }
    if (/^SD HERE/.test(u)) return { ok: false, msg: 'Alter Theken-Code – bitte den Club-Pass vom Handy des Kunden scannen.' };
    if (/^SD DEMO|^SD-? ?\d/.test(u)) return { ok: false, warn: true, msg: 'Abholcodes gibt es nicht mehr. Bitte die Club-Karte aus der App zeigen lassen.' };
    return { ok: false, msg: s ? 'Kein Code von DEIN CANDYSHOP.' : 'Bitte einen Code eingeben.' };
  }

  /* ---------- Abwanderung (Formeln in 02b-ai.js) ---------- */
  let _CM = null, _CMK = '', _CMc = null;
  function churnMap() {
    const cs = custs(), key = cs.length + '|' + S.orders.length + '|' + new Date().toDateString(); if (_CM && _CMK === key && cs === _CMc) return _CM;
    const m = new Map(); cs.forEach((c) => { const r = churnOf(c); if (r && r.risk) m.set(c.id, r); });
    _CMc = cs; _CMK = key; return (_CM = m);
  }

  /* ==========================================================================
     SORTIMENT (§79: ohne Lagerbestand) · je Produkt ein Status: Da · Gerade weg · Ausgeblendet
     ========================================================================== */
  const pSt = (p) => (!p.active ? 'off' : p.out ? 'weg' : 'da');
  const ST_L = { da: 'Da', weg: 'Gerade weg', off: 'Ausgeblendet' };
  const ST_H = { da: 'Im Shop sichtbar als „Im Laden verfügbar“.', weg: 'Im Shop sichtbar mit „Gerade weg“. Nicht in Vorschlägen und nicht als Prämie wählbar.', off: 'Nicht im Shop sichtbar.' };
  const PF = [['all', 'Alle'], ['da', 'Da'], ['weg', 'Gerade weg'], ['off', 'Ausgeblendet'], ['new', 'Neu']];
  const pFilter = (p, f) => f === 'all' || (f === 'new' ? !!p.isNew : pSt(p) === f);
  /* Schalter „im Laden da“; ausgeblendete Produkte bekommen „Einblenden“ */
  const pSw = (p) => (p.active ? `<button class="sx-sw" type="button" role="switch" aria-checked="${!p.out}" data-pout="${p.id}" aria-label="${esc(p.name)} im Laden da"><i aria-hidden="true"></i></button>` : `<button class="bbtn sx-on" type="button" data-pst="${p.id}|da" aria-label="${esc(p.name)} einblenden">Einblenden</button>`);
  const pTag = (p) => `<small class="sx-t sx-${pSt(p)}">${ST_L[pSt(p)]}</small>`;
  /* Schalter: Zeile direkt umstellen, der Regler gleitet weich und die Liste bleibt ruhig stehen */
  function pPatch(id) {
    if (V.page !== 'products' || V.pf !== 'all' || V.drawer) return false;
    const sw = $(`[data-pout="${id}"]`, body()), row = sw && sw.closest('.pcard, tr'); if (!row) return false;
      const p = prod(id), all = products_(), n = all.filter((x) => pSt(x) === 'weg').length; if (!p || !p.active) return false;
      const t = document.createElement('div'); t.innerHTML = pSw(p) + pTag(p); [...t.firstElementChild.attributes].forEach((a) => sw.setAttribute(a.name, a.value)); $('.sx-t', row).replaceWith(t.lastElementChild);
      row.classList.toggle('weg', !!p.out); if (row.matches('.pcard')) { row.classList.toggle('sx-weg', !!p.out); row.classList.toggle('sx-da', !p.out); }
      $$('.ftabs [data-pf]', body()).forEach((b) => { $('span', b).textContent = all.filter((x) => pFilter(x, b.dataset.pf)).length; });
      const al = $('.sx-al', body()); if (n) { if (al) $('b', al).textContent = n + ' Produkt' + (n > 1 ? 'e' : '') + ' gerade weg.'; else $('.bz-bar', body()).insertAdjacentHTML('beforebegin', pAlert(n)); } else if (al) al.remove();
    return true;
  }
  const pAlert = (n) => `<button class="sx-al" type="button" data-pf="weg">${ICON.box}<span><b>${n} Produkt${n > 1 ? 'e' : ''} gerade weg.</b> Wieder da?</span><em>Zeigen</em></button>`;
  function pSet(id, st) {
    const p = prod(id); if (!p || pSt(p) === st) return; const snap = JSON.stringify(S), from = ST_L[pSt(p)];
    if (st !== 'off') (V.hold = V.hold || []).push(id);
    setProd(id, st === 'off' ? { active: false } : { active: true, out: st === 'weg' }); plog(id, from + ' → ' + ST_L[st]); addLog(p.name + ': ' + ST_L[st]);
    commit('stock', 'products'); bzToast(p.name + ' · ' + ST_L[st], st === 'da' ? 'check' : 'info', undoAct(snap, 'Status'));
  }
  function products() {
    if (!PF.some(([k]) => k === V.pf)) V.pf = 'all';
    const all = products_(), list = all.filter((p) => pFilter(p, V.pf) && (!V.pq || norm(p.name + ' ' + p.sku + ' ' + p.country).includes(norm(V.pq))));
    const sel = V.sel, allSel = list.length > 0 && list.every((p) => sel.has(p.id)), nWeg = all.filter((p) => pSt(p) === 'weg').length, wide = mq('(min-width: 900px)');
    const mgc = (p) => { const m = marg(p.list, p.cost); return `<span class="sx-mg${m < .15 ? ' bad' : ''}">${Math.round(m * 100)} %</span>`; };
    const row = (p) => `<tr class="rowlink${p.active ? '' : ' off'}${p.out ? ' weg' : ''}${sel.has(p.id) ? ' on' : ''}" data-pe="${p.id}" tabindex="0"><td class="sel"><input type="checkbox" data-psel="${p.id}" aria-label="${esc(p.name)} auswählen"${sel.has(p.id) ? ' checked' : ''}></td><td>${pimgQ(p)}</td><td><b>${esc(p.name)}</b>${p.isNew ? ' <span class="sx-new">Neu</span>' : ''}<small class="sx-sku">${esc(p.sku)}</small></td><td>${CATL[p.category]}</td><td>${esc(p.country)}</td><td class="num"><button class="qp" type="button" data-qp="${p.id}" aria-label="${eur(p.list)}, Preis von ${esc(p.name)} ändern">${eur(p.list)}</button>${p.promo ? `<i class="pr-tag">−${p.promo.pct} %</i>` : ''}</td><td class="num">${eur(p.cost)}</td><td class="num">${mgc(p)}</td><td><span class="sx-cell">${pSw(p)}${pTag(p)}</span></td></tr>`;
    const crd = (p, k) => `<div class="pcard pq sx-c sx-${pSt(p)}" style="--i:${Math.min(k, 12)}">${pimgQ(p)}<button class="pq-o" type="button" data-pe="${p.id}"><span style="min-width:0"><b>${esc(p.name)}</b><small><span class="sx-pr">${eur(p.list)}</span>${p.promo ? ` <i class="pr-tag">−${p.promo.pct} %</i>` : ''}${p.isNew ? ' <span class="sx-new">Neu</span>' : ''}</small>${pTag(p)}</span></button><span class="r">${pSw(p)}</span></div>`;
    const part = (f) => { if (!V.enter || list.length < 16) return list.map(f).join(''); rest = () => list.slice(10).map((p, i) => f(p, i + 10)).join(''); return list.slice(0, 10).map(f).join(''); };
    const tbl = () => `<div class="tbl-wrap"><table class="tbl ptbl sx-tbl"><thead><tr><th class="sel"><input type="checkbox" data-psel-all aria-label="Alle sichtbaren Produkte auswählen"${allSel ? ' checked' : ''}></th><th><span class="sr">Foto</span></th><th>Produkt</th><th>Kategorie</th><th>Herkunft</th><th class="num">Preis</th><th class="num">EK (Bsp.)</th><th class="num">Marge</th><th>Im Laden</th></tr></thead><tbody id="pRest">${part(row)}</tbody></table></div>`;
    const cards = () => `<div class="pcards sx-cards" id="pRest">${part(crd)}</div>`;
    const bulk = sel.size ? `<div class="bulk" role="region" aria-label="Mehrfachauswahl"><b>${sel.size} ausgewählt</b><form id="bzBulk" class="bulk-f"><label class="sr" for="bzBv">Preisänderung</label><input class="b-inp" id="bzBv" name="v" placeholder="z. B. −10" inputmode="decimal" autocomplete="off"><select class="b-inp" name="u" aria-label="Einheit"><option value="pct">%</option><option value="eur">€</option></select><button class="bbtn pri" type="submit">Preise ändern</button></form><button class="bbtn" type="button" data-bulk="da">Da</button><button class="bbtn" type="button" data-bulk="weg">Gerade weg</button><button class="bbtn" type="button" data-bulk="off">Ausblenden</button><button class="bbtn" type="button" data-bulk="new">Als „Neu“</button><button class="bbtn" type="button" data-bulk="clear">Auswahl aufheben</button></div>` : '';
    return `<div class="bz-h"><div><h2>Sortiment</h2><p>Schalter aus = im Shop „Gerade weg“. ${wide ? 'Preis antippen zum Ändern.' : 'Produkt antippen für Preis und Foto.'}</p></div><button class="bbtn pri" type="button" data-padd>${ICON.plus}Produkt hinzufügen</button></div>
      ${BizX.promoCard()}
      ${nWeg && V.pf !== 'weg' ? pAlert(nWeg) : ''}
      <div class="bz-bar"><label class="sr" for="bzPq">Produkte durchsuchen</label><input class="b-inp" id="bzPq" type="search" placeholder="Name, SKU oder Herkunft" value="${esc(V.pq)}"></div>
      <div class="ftabs" role="group" aria-label="Produkte filtern">${PF.map(([k, l]) => `<button type="button" data-pf="${k}" aria-pressed="${V.pf === k}">${l}<span>${all.filter((p) => pFilter(p, k)).length}</span></button>`).join('')}</div>
      ${wide ? bulk : ''}${list.length ? (wide ? tbl() : cards()) : `<div class="bcard sx-empty">${V.pf === 'weg' ? '<b>Alles da.</b> Kein Produkt ist als „Gerade weg“ markiert.' : 'Keine Produkte in diesem Filter.'}</div>`}`;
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
    const st = prodStats(p.id), m = p.list - p.cost, mg = marg(p.list, p.cost), L = S.plog[p.id] || [];
    return `<div class="pe-top"><label class="pv pv-drop" title="Foto ändern: antippen oder Bild hierher ziehen" data-pdrop="${p.id}"><span id="bzPv" aria-live="polite">${pvHTML(p)}</span><span class="pv-cam">${ICON.camera}${p.img ? 'Foto ändern' : 'Foto hinzufügen'}</span><input type="file" accept="image/jpeg,image/png,image/webp" data-pimg="${p.id}" class="sr" tabindex="-1" aria-hidden="true"></label><div class="pe-img"><b>${esc(p.name)}</b><small>${esc(p.sku)} · ${CATL[p.category]} · ${esc(p.country)}</small>${pTag(p)}
        <div class="pe-ib"><label class="bbtn">${ICON.camera}${p.img ? 'Foto ersetzen' : 'Foto hochladen'}<input type="file" accept="image/jpeg,image/png,image/webp" data-pimg="${p.id}" class="sr"></label>${p.img ? `<button class="bbtn warn" type="button" data-pimg-del="${p.id}">Foto entfernen</button>` : ''}</div>
        <small>Bild antippen, hierher ziehen oder den Knopf nutzen. Das Foto wird auf diesem Gerät auf 400 × 500 px verkleinert und lokal gespeichert.</small></div></div>
      <div class="sx-box"><b class="sx-bt">Im Shop</b><div class="sx-seg" role="group" aria-label="Status im Shop">${['da', 'weg', 'off'].map((k) => `<button type="button" aria-pressed="${pSt(p) === k}" data-pst="${p.id}|${k}" class="sx-${k}">${ST_L[k]}</button>`).join('')}</div><p class="sx-hint">${ST_H[pSt(p)]}</p></div>
      <div class="bcard" style="background:#F7F5F9;border:0"><h3 style="margin-bottom:8px">Letzte 30 Tage <small>Demodaten</small></h3><div class="dl" style="grid-template-columns:repeat(3,1fr)"><div style="background:#fff"><span>Verkauft</span><b>${st.q}×</b></div><div style="background:#fff"><span>Umsatz</span><b>${eur(st.rev)}</b></div><div style="background:#fff"><span>Marge (geschätzt)</span><b>${eur(m * st.q)}</b></div></div><p style="font-size:.76rem;color:var(--b-mut);margin-top:6px">Marge = (Preis − Beispiel-Einkaufspreis) × Menge · Schätzung, keine Buchhaltung.</p></div>
      <form class="bform" id="bzPForm" data-id="${p.id}" novalidate>
        <label class="full">Name<input class="b-inp" name="name" value="${esc(p.name)}" maxlength="40" required></label>
        <label>Preis (€)<input class="b-inp" name="price" value="${eurIn(p.list)}" inputmode="decimal" required></label>
        <label>EK Beispiel (€)<input class="b-inp" name="cost" value="${eurIn(p.cost)}" inputmode="decimal"></label>
        <p class="full mg ${mg < .15 ? 'bad' : 'ok'}" id="bzPMg">Marge ${Math.round(mg * 100)} %${mg < .15 ? ' · unter 15 %' : ''}</p>
        <label>Farbe<select class="b-inp" name="col"${p.img ? ' disabled' : ''}><option value="">Wie bisher</option>${Object.entries(PCOL).map(([k, [l]]) => `<option value="${k}">${l}</option>`).join('')}</select></label>
        <label>Motiv<select class="b-inp" name="mot"${p.img ? ' disabled' : ''}><option value="">Wie bisher</option>${MOT.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label>
        <label class="chk full"><input type="checkbox" name="isNew"${p.isNew ? ' checked' : ''}> Als „Neu“ markieren</label>
        <p class="full err" id="bzPErr" role="alert" style="color:var(--b-acc2);font-weight:700;font-size:.85rem"></p>
        <button class="bbtn pri full" type="submit">${ICON.save}Speichern</button>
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
  function bulkAct(k) {
    const ids = [...V.sel].filter((id) => prod(id)); if (k === 'clear' || !ids.length) { V.sel.clear(); return render(); }
    const snap = JSON.stringify(S), patch = { da: { active: true, out: false }, weg: { active: true, out: true }, off: { active: false }, new: { isNew: true } }[k], txt = { da: 'als „Da“ markiert', weg: 'als „Gerade weg“ markiert', off: 'ausgeblendet', new: 'als „Neu“ markiert' }[k];
    ids.forEach((id) => { setProd(id, patch); plog(id, txt + ' (Mehrfachauswahl)'); });
    addLog(ids.length + ' Produkte ' + txt); commit('stock', 'products'); bzToast(ids.length + ' Produkte ' + txt + '.', 'check', undoAct(snap));
  }
  function bulkPrice(f) {
    const fd = new FormData(f), raw = String(fd.get('v') || '').trim().replace(/[−–]/g, '-').replace(',', '.'), v = parseFloat(raw), u = fd.get('u');
    if (!/^[+-]?\d+(\.\d{1,2})?$/.test(raw) || !v) return bzToast('Änderung bitte als Zahl, z. B. −10 oder 5.', 'alert');
    if (u === 'pct' && (v <= -90 || v > 200)) return bzToast('Prozent bitte zwischen −90 und +200.', 'alert');
    const ids = [...V.sel].filter((id) => prod(id)), nw = ids.map((id) => { const p = prod(id); return [p, u === 'pct' ? Math.round(p.list * (1 + v / 100)) : p.list + Math.round(v * 100)]; });
    if (nw.some(([, x]) => !(x > 0 && x <= 99999))) return bzToast('Mindestens ein Preis würde unter 0,01 € fallen.', 'alert');
    const snap = JSON.stringify(S), low = nw.filter(([p, x]) => marg(x, p.cost) < .15).length;
    nw.forEach(([p, x]) => { setProd(p.id, { priceInCents: x }); plog(p.id, 'Preis ' + eur(p.list) + ' → ' + eur(x) + ' (Mehrfachauswahl ' + (v > 0 ? '+' : '') + String(v).replace('.', ',') + (u === 'pct' ? ' %' : '\u00a0€') + ')'); });
    addLog(ids.length + ' Preise geändert (' + (v > 0 ? '+' : '') + String(v).replace('.', ',') + (u === 'pct' ? ' %' : '\u00a0€') + ')'); commit('products', 'stock');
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
      <label>Kategorie<select class="b-inp" name="category"><option value="candy">Candy</option><option value="drinks">Drinks (0,25 € Pfand)</option><option value="snacks">Snacks</option></select></label>
      <label>Herkunft<input class="b-inp" name="country" required maxlength="24" placeholder="Japan"></label>
      <label>Preis (€)<input class="b-inp" name="price" required inputmode="decimal" placeholder="3,49"></label>
      <label>EK Beispiel (€)<input class="b-inp" name="cost" inputmode="decimal" placeholder="1,80"></label>
      <label>Farbe<select class="b-inp" name="color"><option value="#D91E3A">Cherry</option><option value="#6236E8">Purple</option><option value="#FFDC45">Yellow</option><option value="#3FBF5A">Grün</option><option value="#FF8A5B">Pfirsich</option></select></label>
      <label>Motiv<select class="b-inp" name="motif"><option value="star">Stern</option><option value="cherry">Kirsche</option><option value="lemon">Zitrone</option><option value="mango">Mango</option><option value="grape">Traube</option><option value="chili">Chili</option><option value="corn">Mais</option><option value="strawberry">Erdbeere</option></select></label>
      <label class="full">Foto (optional)<input class="b-inp b-file" type="file" name="photo" accept="image/jpeg,image/png,image/webp"></label>
      <label class="chk full"><input type="checkbox" name="isNew" checked> Als „Neu“ markieren</label>
      <p class="full" id="bzAErr" role="alert" style="color:var(--b-acc2);font-weight:700;font-size:.85rem"></p>
      <button class="bbtn pri full" type="submit">${ICON.plus}Produkt anlegen</button></form>`;
  }
  function saveProd(f) {
    const id = f.dataset.id, p = prod(id), fd = new FormData(f), err = $('#bzPErr');
    const name = String(fd.get('name')).trim(), pr = parseEur(fd.get('price')), cost = fd.get('cost') ? parseEur(fd.get('cost')) : p.cost;
    if (name.length < 2) return (err.textContent = 'Bitte einen Namen angeben.');
    if (!(pr > 0 && pr <= 99999)) return (err.textContent = 'Preis bitte als Betrag angeben, z. B. 3,49.');
    if (!(cost >= 0 && cost <= 99999)) return (err.textContent = 'Einkaufspreis ungültig.');
    const mg = marg(pr, cost), mk = pr + '|' + cost;
    if (mg < .15 && f.dataset.mok !== mk) { f.dataset.mok = mk; err.textContent = (pr <= cost ? 'Achtung: Der Preis liegt nicht über dem Einkauf. ' : 'Achtung: Marge nur ' + Math.round(mg * 100) + ' % (Ziel ab 15 %). ') + 'Zum Bestätigen nochmal „Speichern“ drücken.'; return; }
    const snap = JSON.stringify(S), dr = pDraft(p, fd), ch = [];
    if (dr.color !== p.color || dr.illustration.motif !== (p.illustration || {}).motif) ch.push('Aussehen geändert');
    if (cost !== p.cost) ch.push('EK ' + eur(p.cost) + ' → ' + eur(cost));
    if (pr !== p.list) ch.push('Preis ' + eur(p.list) + ' → ' + eur(pr));
    if (name !== p.name) ch.push('Name → ' + name);
    if (!!fd.get('isNew') !== !!p.isNew) ch.push(fd.get('isNew') ? 'als „Neu“ markiert' : '„Neu“ entfernt');
    setProd(id, Object.assign({ name, priceInCents: pr, cost, isNew: !!fd.get('isNew') }, dr.color !== p.color || dr.illustration.motif !== (p.illustration || {}).motif ? { color: dr.color, illustration: dr.illustration } : {}));
    if (ch.length) plog(id, ch.join(' · '));
    addLog(p.name + ': ' + (ch.join(' · ') || 'gespeichert'));
    bzToast(name + ' gespeichert.', 'check', undoAct(snap));
    commit('stock', 'products');
  }
  function addProd(f) {
    const fd = new FormData(f), err = $('#bzAErr');
    const name = String(fd.get('name')).trim(), country = String(fd.get('country')).trim(), cat = String(fd.get('category')), pr = parseEur(fd.get('price')), cost = fd.get('cost') ? parseEur(fd.get('cost')) : Math.round(pr * .52);
    if (name.length < 2) return (err.textContent = 'Bitte einen Namen angeben.');
    if (country.length < 2) return (err.textContent = 'Bitte die Herkunft angeben.');
    if (!(pr > 0 && pr <= 99999)) return (err.textContent = 'Preis bitte als Betrag angeben, z. B. 3,49.');
    if (products$().some((p) => norm(p.name) === norm(name))) return (err.textContent = 'Ein Produkt mit diesem Namen gibt es schon.');
    const color = String(fd.get('color')), motif = String(fd.get('motif')), words = name.toUpperCase().split(/\s+/), lab = [words[0].slice(0, 10), words.slice(1).join(' ').slice(0, 12)];
    const light = { '#D91E3A': '#FFD3DD', '#6236E8': '#E6DEFF', '#FFDC45': '#FFF3B8', '#3FBF5A': '#D6F5DD', '#FF8A5B': '#FFE0D2' }[color];
    const ill = cat === 'drinks' ? { type: 'can', c1: color, c2: '#FFFFFF', motif, label: lab } : cat === 'snacks' ? { type: 'bag', c1: color, c2: '#FFDC45', motif, label: lab } : { type: 'pouch', c1: color, c2: '#FFFFFF', gum: 'bears', g: [color, '#FFDC45', '#FFFFFF'], motif, label: lab };
    const id = 'x-' + Date.now().toString(36), n = S.custom.length;
    S.custom.push({ id, name, category: cat, country, description: 'Neu im Sortiment.', priceInCents: pr, depositInCents: cat === 'drinks' ? 25 : 0, weight: cat === 'drinks' ? '330 ml' : '100 g', flavor: 'Neu', color: light, illustration: ill, cost, isNew: !!fd.get('isNew'), isFeatured: false, tags: [], active: true, sku: 'DD-' + SKU_C[cat] + '-' + (201 + n) });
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
      <div class="bk k-strip">${card('users', 'Mitglieder', num(k.members))}${card('sparkle', 'Neu (30 T.)', '+' + k.fresh)}${card('repeat', 'Wiederkehrend', pct(k.returning))}${card('cal', 'Ø Besuche / Monat', k.freq.toLocaleString('de-DE', { maximumFractionDigits: 1 }))}${card('star', 'Stempel (30 T.)', num(k.stamps))}${card('card', 'Volle Karten', num(full))}${card('gift', 'Prämien (30 T.)', num(k.rewards))}</div>
      <div class="bz-bar"><label class="sr" for="bzCq">Mitglieder suchen</label><input class="b-inp" id="bzCq" type="search" placeholder="Name oder Kundennummer" value="${esc(V.cq)}"></div>
      <div class="ftabs" role="group" aria-label="Mitglieder filtern"><button type="button" data-cfl="all" aria-pressed="${V.cf !== 'risk'}">Alle<span>${cs.length}</span></button><button type="button" data-cfl="risk" aria-pressed="${V.cf === 'risk'}">Abwanderungs-Risiko<span>${risk.size}</span></button></div>
      ${V.cf === 'risk' ? `<p class="bz-note">${ICON.info}Regel: seit dem letzten Besuch mindestens ${String(AI.churnK).replace('.', ',')}× so lange wie der persönliche übliche Abstand und mindestens 7 Tage. Erst ab 3 Besuchen.</p>` : ''}
      <div class="pcards">${list.slice(0, V.cn).map((c) => `<button class="pcard" type="button" data-cu="${c.id}"><span class="art" style="display:grid;place-items:center;border-radius:12px;background:${c.gen ? '#F4EADF' : '#1C1622'};color:${c.gen ? '#1C1622' : '#FFDC45'};font-weight:800;font-size:1.2rem;height:44px">${esc(c.name[0])}</span><span style="min-width:0"><b>${esc(c.name)}${c.id === S.me ? ' · Demo-Profil' : ''}</b><small>Nr. ${esc(c.no)} · ${c.gen ? 'Beispielmitglied' : 'Präsentationskunde'}</small>${risk.has(c.id) ? `<small class="rk">${ICON.alert}Risiko · ${risk.get(c.id).since} T nicht da</small>` : ''}</span><span class="r"><b>${c.stamps}/${req}</b><span class="stk ${c.stamps >= req ? 'ok' : 'off'}">${c.stamps >= req ? 'Prämie bereit' : 'Stempel'}</span></span></button>`).join('')}</div>
      ${list.length ? '' : '<div class="bcard" style="text-align:center;color:var(--b-mut)">Niemand in diesem Filter.</div>'}${list.length > V.cn ? `<button class="bbtn" type="button" data-cmore>Weitere ${Math.min(40, list.length - V.cn)} von ${list.length - V.cn} anzeigen</button>` : ''}
      <section class="bcard"><h3>Änderungsprotokoll <small>lokal</small></h3><ul class="log">${S.log.slice(0, 8).map((l) => `<li><b>${fmtT(l.t)}</b> · ${esc(l.txt)}</li>`).join('') || '<li>Noch keine Einträge.</li>'}</ul></section>`;
  }
  function custDrawer(c) {
    const st = custStats(c), req = S.settings.stampsReq, ntc = '';
    const ch = churnOf(c), wb = S.wb[c.id], wbOn = wb && Date.now() - wb < 14 * DAY;
    const chc = ch ? `<div class="bcard churn${ch.risk ? ' on' : ''}"><h3>${ch.risk ? 'Abwanderungs-Risiko' : 'Besuchsrhythmus'} <small>Regel, lokal berechnet</small></h3>
      <p>${ch.risk ? `War <b>${ch.since} Tage</b> nicht da, kommt sonst etwa alle <b>${ch.med} Tage</b> (${ch.visits} Besuche).` : `Kommt etwa alle ${ch.med} Tage, zuletzt vor ${ch.since === 0 ? 'weniger als einem Tag' : ch.since + ' Tag' + (ch.since === 1 ? '' : 'en')} (${ch.visits} Besuche).`}</p>
      ${ch.risk ? (wbOn ? `<p class="wb-d">${ICON.check}Comeback-Gutschein am ${new Date(wb).toLocaleDateString('de-DE')} angeboten.</p>` : `<button class="bbtn ok" type="button" data-winback="${c.id}">${ICON.gift}Comeback-Gutschein (${eur(S.settings.rewardMax)}, 7 Tage)</button><small>${c.id === S.me ? 'Demo-Profil: landet im Postfach der App.' : 'Demo: wird nur angelegt und protokolliert, es wird nichts gesendet.'}</small>`) : ''}</div>` : '';
    return `${chc}${ntc}<div class="dl"><div><span>Kundennummer</span><b>${esc(c.no)}</b></div><div><span>Mitglied seit</span><b>${new Date(dayStart(c.joined || 0)).toLocaleDateString('de-DE', { timeZone: 'UTC', month: 'short', year: 'numeric' })}</b></div><div><span>Besuche</span><b>${st.visits}</b></div><div><span>Ø Warenkorb</span><b>${eur(st.avg)}</b></div><div><span>Letzter Besuch</span><b>${st.last ? new Date(st.last).toLocaleDateString('de-DE') : '—'}</b></div><div><span>Prämien eingelöst</span><b>${c.rewards || 0}</b></div></div>
      <div class="bcard" style="background:#F7F5F9;border:0"><h3>Stempelkarte <small>${c.stamps}/${req}</small></h3><div style="display:flex;gap:6px;margin-bottom:12px">${Array.from({ length: req }, (_, i) => `<i style="flex:1;height:10px;border-radius:5px;background:${i < c.stamps ? '#6236E8' : '#E2DCE8'}"></i>`).join('')}</div>
        <div class="oc-a"><button class="bbtn" type="button" data-cst="${c.id}|-1"${c.stamps <= 0 ? ' disabled' : ''}>${ICON.minus}Stempel</button><button class="bbtn" type="button" data-cst="${c.id}|1">${ICON.plus}Stempel</button><button class="bbtn ok" type="button" data-crd="${c.id}"${openVoucher(c.id) ? '' : ' disabled'}>${ICON.gift}Gutschein anrechnen</button><button class="bbtn pri" type="button" data-tk-for="${c.id}">${ICON.receipt}Einkauf buchen</button></div>
        <p style="font-size:.76rem;color:var(--b-mut);margin-top:8px">1 Stempel pro Tag ab ${eur(S.settings.stampMin)} · ${req} Stempel = ${rwG()} · Manuelle Änderungen werden bestätigt und protokolliert.</p>
        ${validVs(c.id).length ? `<ul class="cd-vs">${validVs(c.id).map((v) => `<li><b>${eTag(vVal(v))}</b><span>${esc(VKIND[v.kind] || 'Gutschein')} · ab ${eur(vMinOf(v))}${v.exp ? ' · bis ' + new Date(v.exp).toLocaleDateString('de-DE') : ''}</span><code>${esc(v.id)}</code></li>`).join('')}</ul>` : ''}</div>
      <div><b style="font-size:.84rem">Lieblingsprodukte</b><div style="display:flex;gap:8px;margin-top:6px;flex-wrap:wrap">${st.favs.map((id) => { const p = prod(id) || base(id); return p ? `<span class="stk off" style="background:#F4EADF;color:#1C1622">${esc(p.name)}</span>` : ''; }).join('') || '<span style="color:var(--b-mut);font-size:.84rem">Noch keine Daten.</span>'}</div></div>
      <div><b style="font-size:.84rem">Verlauf</b><ul class="log" style="margin-top:6px">${st.hs.slice(0, 8).map((o) => `<li><b>${new Date(o.t).toLocaleDateString('de-DE')}</b> · ${eur(o.total)}${o.live ? ' · ' + esc(o.code) : ''}</li>`).join('') || '<li>Keine Besuche.</li>'}</ul></div>
      ${(c.log || []).length ? `<div><b style="font-size:.84rem">Protokoll</b><ul class="log" style="margin-top:6px">${c.log.slice(0, 6).map((l) => `<li><b>${fmtT(l.t)}</b> · ${esc(l.txt)}</li>`).join('')}</ul></div>` : ''}`;
  }
  async function adjStamp(id, d) {
    const c = cust(id); if (!c) return; const req = S.settings.stampsReq, nv = clamp(c.stamps + d, 0, req);
    if (nv === c.stamps) return;
    const k = await confirmDlg({ title: 'Stempel anpassen?', html: `<p>${esc(c.name)}: ${c.stamps} → <b>${nv}</b> von ${req} Stempeln. Die Änderung wird protokolliert.</p>`, actions: [{ k: 'y', label: 'Bestätigen', cls: 'btn-k' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] });
    if (k !== 'y') return;
    const ref = custRef(id); logCust(id, 'Stempel manuell ' + (d > 0 ? '+1' : '−1') + ' → ' + nv + '/' + req);
    /* §75: volle Karte → 2-€-Gutschein, Karte startet neu */
    const v = nv >= req ? addStamps(ref, nv - ref.stamps, 'adj-' + Date.now().toString(36)) : ((ref.stamps = nv), null);
    invalidateCust(); commit('club'); bzToast(c.name + ': ' + (v ? 'Karte voll – ' + rwG() + ' erzeugt' : nv + '/' + req + ' Stempel'), v ? 'gift' : 'check');
  }
  /* §75: Gutscheine werden nur beim Einkauf angerechnet (Mindesteinkauf) – Theke mit Gutschein öffnen */
  function redeem(id) { const v = openVoucher(id); if (!v) return; closeDrawer(); go('orders'); setTimeout(() => rdv(v.id), 60); }
  function winback(id) {
    const c = cust(id); if (!c) return; const snap = JSON.stringify(S); S.wb[id] = Date.now();
    /* §75: Comeback = 2-€-Gutschein für 7 Tage (zählt zum Monatsdeckel). Nachricht nur im App-Postfach des Demo-Profils – keine SMS */
    const v = issueVoucher(id, 'wb-' + Date.now().toString(36), { kind: 'cb', days: 7 });
    if (v) { logCust(id, 'Comeback: ' + vName(v) + ' ab ' + eur(vMinOf(v)) + ' für 7 Tage'); if (id === S.me) inboxAdd('Wir vermissen dich! ' + vName(v) + ' für 7 Tage', 'gift', { big: eTag(vVal(v)), kick: 'Comeback · ab ' + eur(vMinOf(v)) }); }
    else logCust(id, 'Comeback nicht möglich: Monatsdeckel erreicht');
    commit('club', 'user');
    bzToast(!v ? 'Monatsdeckel erreicht – kein Gutschein.' : id === S.me ? 'Demo-Profil: ' + vName(v) + ' im Postfach.' : vName(v) + ' angelegt. In der Demo wird nichts gesendet.', v ? 'gift' : 'info', undoAct(snap, 'Comeback'));
  }
  function logCust(id, txt) { const n = S.cust.find((c) => c.id === id); if (n) { n.log = n.log || []; n.log.unshift({ t: Date.now(), txt }); } addLog((cust(id) || {}).name + ': ' + txt); }

  /* ==========================================================================
     EINSTELLUNGEN
     ========================================================================== */
  function settings() {
    const s = V.draft || S.settings, d = defaultSettings();
    const f = (n, l, v, a = '') => `<label>${l}<input class="b-inp" name="${n}" value="${esc(v)}" ${a}></label>`;
    return `<div class="bz-h"><div><h2>Einstellungen</h2><p>Änderungen gelten sofort für neue Einkäufe an der Theke.</p></div></div>
      <button type="button" class="bcard mx-go" data-bp="msgs"><span class="mx-ti">${ICON.mail}</span><span><b>Nachrichten-Zentrale</b><small>App, E-Mail und SMS an Kundschaft und Team einstellen</small></span>${ICON.arrow}</button>
      <button type="button" class="bcard mx-go" data-bp="gewinn"><span class="mx-ti">${ICON.euro}</span><span><b>Gewinn-Rechner</b><small>Lohnt sich der Club? Zahlen eintippen, faire Regeln übernehmen</small></span>${ICON.arrow}</button>
      <label class="set-q"><span class="sr">Einstellung suchen</span>${ICON.search}<input id="bzSq" class="b-inp" type="search" autocomplete="off" enterkeyhint="search" placeholder="Einstellung suchen, z. B. Stempel" value="${esc(V.sq || '')}" aria-describedby="bzSqN"></label><p class="set-qn" id="bzSqN" aria-live="polite"></p>
      <div class="set-nav ftabs" role="group" aria-label="Zu einem Bereich springen">${['Geschäft', 'Theke', 'Tagesziele', 'Club', 'Feier', 'Pakete'].map((l, i) => `<button type="button" data-setgo="${i}">${l}</button>`).join('')}</div>
      <form id="bzSet" novalidate style="display:grid;gap:14px">
        <section class="bcard"><h3>Geschäft</h3><div class="bform">${f('name', 'Name', s.name, 'maxlength="40" class="b-inp full"')}${f('address', 'Adresse', s.address, 'maxlength="80"')}<label class="full">Öffnungszeiten (Beispiel)<input class="b-inp" name="hours" value="${esc(s.hours)}" maxlength="60"></label><label class="full">Support-E-Mail (erscheint bei Kunden unter „Hilfe &amp; Support“)<input class="b-inp" type="email" name="supportMail" value="${esc(s.supportMail || '')}" maxlength="80" autocomplete="off"></label></div></section>
        <section class="bcard"><h3>Theke</h3><div class="bform"><label data-k="öffnungszeiten uhrzeit">Geöffnet ab (Beispiel)<input class="b-inp" type="time" name="open" value="${hm(s.open)}" step="1800"></label><label data-k="öffnungszeiten uhrzeit">Geöffnet bis (Beispiel)<input class="b-inp" type="time" name="close" value="${hm(s.close)}" step="1800"></label></div></section>
        <section class="bcard"><h3>Tagesziele</h3><div class="bform">${f('goalRev', 'Umsatzziel pro Tag (€)', eurIn(s.goalRev), 'inputmode="decimal"')}${f('goalPick', 'Einkäufe pro Tag', s.goalPick, 'inputmode="numeric"')}</div></section>
        <section class="bcard c2-set"><h3>Club <small>1 Stempel pro Tag · volle Karte = Gratis-Snack · Punkte gegen Rabatt</small></h3>
          <dl class="c2-sum" aria-label="So läuft der Club gerade">${[['Stempel', '1 pro Tag ab ' + eur(s.stampMin) + (dblTxt() ? '<br>' + dblTxt() : '')], ['Volle Karte', s.stampsReq + ' Stempel = Snack bis ' + eur(s.rewardMax)], ['Willkommen', s.welc ? s.welc + '× ' + eur(PROMO_VAL) : 'aus'], ['Comeback', s.cbDays ? 'nach ' + s.cbDays + ' Tagen' : 'aus'], ['Höchstens im Monat', eur(s.cap) + ' Gutscheine'], ['Punkte-Tausch', PTS_TAUSCH.map((t) => num(t[0]) + ' P = ' + eur(t[1])).join('<br>')]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
          <div class="bform">${f('stampMin', 'Stempel ab Warenwert (€)', eurIn(s.stampMin), 'inputmode="decimal"')}${f('stampsReq', 'Stempel bis Gratis-Snack', s.stampsReq, 'inputmode="numeric"')}${f('rewardMax', 'Gratis-Snack bis Warenwert (€)', eurIn(s.rewardMax), 'inputmode="decimal"')}${f('vMin', 'Aktions-Gutscheine ab Einkauf (€)', eurIn(s.vMin), 'inputmode="decimal"')}${f('welc', 'Willkommens-Besuche (0 = aus)', s.welc, 'inputmode="numeric"')}${f('welcHi', 'Doppelt (' + eur(PROMO_VAL * 2) + ') ab Einkauf (€)', eurIn(s.welcHi), 'inputmode="decimal"')}<label data-k="doppelt stempel schwacher tag">Tag mit 2 Stempeln<select class="b-inp" name="dblDay">${[[-1, 'aus'], [1, 'Montag'], [2, 'Dienstag'], [3, 'Mittwoch'], [4, 'Donnerstag'], [5, 'Freitag'], [6, 'Samstag'], [0, 'Sonntag']].map(([k, l]) => `<option value="${k}"${s.dblDay === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>${f('vDays', 'Gutschein gültig (Tage)', s.vDays, 'inputmode="numeric"')}${f('cbDays', 'Comeback nach … Tagen (0 = aus)', s.cbDays, 'inputmode="numeric"')}${f('cap', 'Monatsdeckel Aktions-Gutscheine (€)', eurIn(s.cap), 'inputmode="decimal"')}${f('margin', 'Rohmarge im Schnitt (%)', s.margin, 'inputmode="numeric"')}</div>
          <div class="bform"><label class="full bset-sw"><input type="checkbox" name="ref" ${s.ref !== false ? 'checked' : ''}><span><b>Freunde werben</b><small>Neukund:in nennt beim ersten Einkauf ab ${eur(s.vMin)} einen Empfehlungscode → beide bekommen ${eur(PROMO_VAL)}. Zählt zum Monatsdeckel.</small></span></label>${f('refMax', 'Empfehlungen pro Person und Monat', s.refMax, 'inputmode="numeric"')}</div>
          <fieldset class="bset-un"><legend>Challenges freischalten <small>einer der Wege reicht · 0 = Weg aus</small></legend><table><thead><tr><th scope="col">Challenge</th><th scope="col">Stempel</th><th scope="col">gültige Einladungen</th><th scope="col">angemeldete Freunde</th></tr></thead><tbody>${WK_CH.map((c) => `<tr><th scope="row">${c.e} ${esc(c.n)}<small>bis ${dtE(dtF(c.id).wv[2])}</small></th>${[0, 1, 2].map((i) => `<td><input class="b-inp" name="un_${c.id}_${i}" value="${s.un[c.id][i]}" inputmode="numeric" maxlength="2" aria-label="${esc(c.n)}: ${['Stempel', 'gültige Einladungen', 'angemeldete Freunde'][i]}"></td>`).join('')}</tr>`).join('')}</tbody></table></fieldset>
          <p class="c2-hint">„Gültig“ ist eine Einladung erst, wenn der Freund mit dem Code bezahlt hat – das bestätigt deine Theke. „Angemeldet“ zählt nur Registrierungen über den Link. Das lässt sich mit erfundenen E-Mail-Adressen leichter austricksen: bei Missbrauch höher setzen oder auf 0.</p>
          <div class="bform"><label class="full bset-sw"><input type="checkbox" name="chWait" ${s.chWait !== false ? 'checked' : ''}><span><b>Challenges: erst Warteliste</b><small>Kund:innen sehen alles, können sich aber nur vormerken. Haken weg = Challenges starten.</small></span></label></div>
          <p class="c2-hint">Vapes, Alkohol, Energy-Drinks und Pfand zählen nie für Stempel oder Mindesteinkauf. 1 Gutschein pro Einkauf. Der Deckel gilt für Willkommen, Comeback, Geburtstag und Empfehlungen – volle Karten und Punkte-Rabatte werden immer ausgegeben.</p></section>
        <section class="bcard"><h3>Feier & Punkte <small>Ab diesem Warenwert: größere Feier · ${PTS_EUR} Punkte pro Euro, ab der Lila-Welle doppelt</small></h3><div class="bform">${f('fx1', 'Kirsch-Kick ab (€)', eurIn(s.fxTiers[0]), 'inputmode="decimal"')}${f('fx2', 'Lila-Welle + doppelte Punkte ab (€)', eurIn(s.fxTiers[1]), 'inputmode="decimal"')}${f('fx3', 'Gold-Krone ab (€)', eurIn(s.fxTiers[2]), 'inputmode="decimal"')}<label class="full bchk"><input type="checkbox" name="fxSound"${s.fxSound ? ' checked' : ''}><span>Ton bei der Feier (kurzer Klang je Stufe)</span></label></div></section>
        <section class="bcard"><h3>Pakete</h3><div class="bform">
          <label class="full bset-sw"><input type="checkbox" name="mkt" ${s.mkt !== false ? 'checked' : ''}><span><b>Marketing-Paket</b><small>Challenges, Drehtage (Videos), Punkte und Vorteile. Aus = die App zeigt nur Entdecken · Sortiment · Ich, Stempel, Punkte und Gutscheine laufen weiter.</small></span></label>
          ${f('chBudget', 'Challenge-Topf pro Monat (€)', eurIn(s.chBudget), 'inputmode="decimal"')}
          <label class="full bset-sw"><input type="checkbox" name="guest" ${s.guest === true ? 'checked' : ''}><span><b>Test: Sortiment ohne Konto</b><small>Auf der Club-Tür erscheint „Sortiment ansehen“: Gäste stöbern ohne Konto (ohne Vapes), Stempel gibt es weiter nur mit Club-Karte. Wie oft das genutzt wird, steht unter Kundenclub → Neukunden-Weg. ${dtLive() ? 'Wird auf dem Server gespeichert – nur mit Inhaber-Konto.' : 'Demo: gilt nur auf diesem Gerät.'} Standard: aus.</small></span></label>
          <label class="full bset-sw"><input type="checkbox" name="coins" ${s.coins ? 'checked' : ''}><span><b>Coins-Programm (optional)</b><small>Zusätzlich ${KK_PER_EURO} Coins pro Euro, einlösbar gegen Prämien. Kostet grob 6 % vom Club-Umsatz. Standard: aus.</small></span></label></div></section>
        <p id="bzSErr" role="alert" style="color:var(--b-acc2);font-weight:700;font-size:.88rem"></p>
        <div class="set-save"><span class="set-n" aria-live="polite"></span><button class="bbtn" type="button" data-sdiscard>Verwerfen</button><button class="bbtn pri" type="submit">${ICON.save}Speichern</button></div>
        <button class="bbtn warn set-reset" type="button" data-reset>Demo zurücksetzen</button>
      </form>`;
  }
  /* §88 · Einstellungen: Jede Änderung wird gemerkt (auch beim Seitenwechsel), die Speichern-Leiste erscheint nur, wenn etwas geändert ist */
  const setFields = (f) => [...f.elements].filter((e) => e.name && e.type !== 'submit' && e.type !== 'button');
  function setDirty(f) {
    const ch = {}; setFields(f).forEach((e) => { if (e.type === 'checkbox' ? e.checked !== e.defaultChecked : e.tagName === 'SELECT' ? !e.selectedOptions[0].defaultSelected : e.value !== e.defaultValue) ch[e.name] = e.type === 'checkbox' ? e.checked : e.value; });
    const n = Object.keys(ch).length; V.sdraft = n ? ch : null; f.classList.toggle('dirty', !!n);
    const el = f.querySelector('.set-n'); if (el) el.textContent = n ? n + (n === 1 ? ' ungespeicherte Änderung' : ' ungespeicherte Änderungen') : '';
  }
  /* §89 · Suche in den Einstellungen: zeigt nur passende Felder; passt die Überschrift, bleibt der ganze Bereich sichtbar */
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss');
  function setFilter() {
    const f = $('#bzSet'); if (!f) return; const q = norm((V.sq || '').trim()), on = q.length > 0; let hits = 0;
    f.classList.toggle('q', on); const nav = $('.set-nav'); if (nav) nav.hidden = on;
    $$('#bzSet > .bcard').forEach((sec) => {
      const h = sec.querySelector('h3'), headHit = on && h && norm(h.textContent).includes(q), items = [...sec.querySelectorAll('.bform > label, .c2-sum, .c2-hint')];
      let n = 0; items.forEach((el) => { const show = !on || headHit || (el.tagName === 'LABEL' && norm(el.textContent + ' ' + (el.dataset.k || '')).includes(q)); el.hidden = !show; if (show && el.tagName === 'LABEL') n++; });
      sec.querySelectorAll('.bform').forEach((b) => { b.hidden = on && ![...b.children].some((x) => !x.hidden); });
      sec.hidden = on && !n; hits += on ? n : 0;
    });
    const out = $('#bzSqN'); if (out) out.textContent = on ? (hits ? hits + (hits === 1 ? ' Einstellung gefunden' : ' Einstellungen gefunden') : 'Nichts gefunden. Versuch z. B. „Stempel“, „Gutschein“ oder „Öffnung“.') : '';
  }
  function setApply() {
    const f = $('#bzSet'); if (!f) return; setFilter();
    if (V.sdraft) setFields(f).forEach((e) => { if (!Object.hasOwn(V.sdraft, e.name)) return; if (e.type === 'checkbox') e.checked = V.sdraft[e.name]; else e.value = V.sdraft[e.name]; });
    setDirty(f);
  }
  function saveSettings(f) {
    const fd = new FormData(f), err = $('#bzSErr'), t = (v) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(v)); return m ? +m[1] * 60 + +m[2] : NaN; };
    const n = { name: String(fd.get('name')).trim(), address: String(fd.get('address')).trim(), hours: String(fd.get('hours')).trim(), supportMail: String(fd.get('supportMail') || '').trim(), open: t(fd.get('open')), close: t(fd.get('close')), stampMin: parseEur(fd.get('stampMin')), stampsReq: int(fd.get('stampsReq'), -1), rewardMax: parseEur(fd.get('rewardMax')), dblDay: clamp(int(fd.get('dblDay'), -1), -1, 6), goalRev: parseEur(fd.get('goalRev')), goalPick: int(fd.get('goalPick'), -1), chBudget: parseEur(fd.get('chBudget')), margin: int(fd.get('margin'), -1), coins: fd.get('coins') === 'on', mkt: fd.get('mkt') === 'on', guest: fd.get('guest') === 'on',
      vMin: parseEur(fd.get('vMin')), welc: int(fd.get('welc'), -1), welcHi: parseEur(fd.get('welcHi')), vDays: int(fd.get('vDays'), -1), cbDays: int(fd.get('cbDays'), -1), cap: parseEur(fd.get('cap')), ref: fd.get('ref') === 'on', refMax: int(fd.get('refMax'), -1), un: Object.fromEntries(Object.keys(UNL).map((k) => [k, [0, 1, 2].map((i) => int(fd.get('un_' + k + '_' + i), -1))])), fxTiers: [parseEur(fd.get('fx1')), parseEur(fd.get('fx2')), parseEur(fd.get('fx3'))], fxSound: !!fd.get('fxSound'), chWait: fd.get('chWait') === 'on' };
    if (n.name.length < 2 || n.address.length < 5) return (err.textContent = 'Name und Adresse ausfüllen.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(n.supportMail)) return (err.textContent = 'Support-E-Mail prüfen (z. B. hallo@laden.de).');
    if (!(n.open >= 0) || !(n.close > n.open)) return (err.textContent = 'Öffnungszeit „bis“ muss nach „ab“ liegen.');
    if (!(n.stampMin >= 100)) return (err.textContent = 'Stempel pro Einkauf: mindestens 1 €.');
    if (n.stampsReq < 2 || n.stampsReq > 12) return (err.textContent = 'Stempel pro Karte: 2–12.');
    if (!(n.rewardMax >= 0 && n.rewardMax <= 5000)) return (err.textContent = 'Gutschein-Wert: 0–50 €.');
    if (!(n.vMin >= 0 && n.vMin <= 100000)) return (err.textContent = 'Mindesteinkauf als Betrag angeben.');
    if (n.welc < 0 || n.welc > 5) return (err.textContent = 'Willkommens-Besuche: 0–5.');
    if (!(n.welcHi >= 0)) return (err.textContent = 'Doppelt-ab-Betrag als Betrag angeben.');
    if (n.vDays < 3 || n.vDays > 90) return (err.textContent = 'Gültigkeit: 3–90 Tage.');
    if (n.refMax < 1 || n.refMax > 20) return (err.textContent = 'Empfehlungen pro Monat: 1–20.');
    if (!Object.values(n.un).every((u) => u.every((x, i) => x >= 0 && x <= UNL_MAX[i]) && u.some((x) => x > 0))) return (err.textContent = 'Challenges freischalten: 0–12 Stempel, 0–20 Einladungen, 0–50 angemeldet, mindestens ein Weg je Challenge.');
    if (n.cbDays < 0 || n.cbDays > 120) return (err.textContent = 'Comeback: 0–120 Tage.');
    if (!(n.cap >= 0 && n.cap <= 1000000)) return (err.textContent = 'Monatsdeckel: 0–10.000 €.');
    if (!(n.chBudget >= 0 && n.chBudget <= 500000)) return (err.textContent = 'Challenge-Topf: 0–5.000 €.');
    if (!n.fxTiers.every((x) => x >= 100 && x <= 100000) || !(n.fxTiers[0] < n.fxTiers[1] && n.fxTiers[1] < n.fxTiers[2])) return (err.textContent = 'Feier-Stufen: aufsteigend, je 1–1.000 €.');
    if (n.margin < 5 || n.margin > 80) return (err.textContent = 'Rohmarge: 5–80 %.');
    if (!(n.goalRev >= 1000 && n.goalRev <= 1000000) || n.goalPick < 1 || n.goalPick > 500) return (err.textContent = 'Tagesziele: Umsatz 10–10.000 €, Einkäufe 1–500.');
    const ch = Object.keys(n).filter((k) => JSON.stringify(n[k]) !== JSON.stringify(S.settings[k]));
    S.settings = Object.assign({}, S.settings, n); V.draft = null; V.sdraft = null;
    S.cust.forEach((c) => { c.stamps = Math.min(c.stamps, n.stampsReq - 1); });
    addLog('Einstellungen geändert: ' + (ch.join(', ') || 'keine Änderung'));
    invalidateCust(); commit('settings', 'club', 'products'); if (ch.includes('mkt')) applyMkt(); bzToast('Einstellungen gespeichert.');
    if (ch.includes('guest') && dtLive()) guestSave(n.guest).then(() => bzToast(n.guest ? 'Test „Sortiment ohne Konto“ ist an – für alle Kund:innen.' : 'Test „Sortiment ohne Konto“ ist aus.'),
      () => { S.settings.guest = !n.guest; save(); bzToast('Der Server hat den Schalter nicht übernommen – das geht nur mit dem Inhaber-Konto.'); render(); });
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
  const no = (t) => ({ ok: false, ic: 'info', t });
  function cmdPlan(r) {
    const N = (p) => '<b>' + esc(p.name) + '</b>';
    if (r.k === 'err') return no(esc(r.msg));
    if (r.k === 'go') return { ok: true, ic: 'chevR', t: 'Öffnen: <b>' + TITLES[r.page] + '</b>', run: () => go(r.page) };
    if (r.k === 'report') return { ok: true, ic: 'receipt', t: 'Öffnen: <b>Tagesabschluss</b> von heute', sub: 'Drucken und CSV-Export auf der Seite.', run: () => { V.rd = 0; go('report'); } };
    if (r.k === 'theke') return { ok: true, ic: 'store', t: '<b>Wand-Bildschirm</b> starten', sub: 'Vollbild mit der Bestenliste der Krieger · Esc beendet.', run: () => BizX.thk(true) };
    if (r.k === 'scan') return { ok: true, ic: 'camera', t: '<b>Scanner</b> öffnen', sub: 'Kamera, wo der Browser es kann · sonst Code eintippen.', run: () => BizX.scan() };
    if (r.k === 'promo') {
      const p = r.p, x = { pid: p.id, pct: r.pct, from: todayISO(), to: r.to }, e = BizX.promoErr(x, p); if (e) return no(e);
      const sp = salePrice(p.list, x.pct), m1 = marg(sp, p.cost);
      return { ok: true, ic: 'tag', t: 'Aktion ' + N(p) + ' <b>−' + x.pct + ' %</b>: ' + eur(p.list) + ' → <b>' + eur(sp) + '</b> · heute bis ' + BizX.fmtD(x.to), sub: 'Marge ' + pct(marg(p.list, p.cost)) + ' → ' + pct(m1) + ' · Banner in der Kunden-App', warn: m1 < .15 ? 'Marge in der Aktion unter 15 %. Zum Bestätigen nochmal Enter oder „Ausführen“.' : '', run: () => BizX.addPromo(x) };
    }
    if (r.k === 'price' || r.k === 'pricePct') {
      const p = r.p, nv = r.k === 'price' ? r.cents : Math.round(p.list * (1 + r.pct / 100));
      if (!(nv > 0 && nv <= 99999)) return no('Diesen Preis kann ich nicht setzen.');
      if (nv === p.list) return no(N(p) + ' kostet schon ' + eur(nv) + '.');
      const mg = marg(nv, p.cost);
      return { ok: true, ic: 'euro', t: 'Preis von ' + N(p) + ': ' + eur(p.list) + ' → <b>' + eur(nv) + '</b>', sub: 'Marge danach ' + Math.round(mg * 100) + ' %', warn: mg < .15 ? 'Marge unter 15 %. Zum Bestätigen nochmal Enter oder „Ausführen“.' : '', run: () => cmdSet(p.id, { priceInCents: nv }, 'Preis ' + eur(p.list) + ' → ' + eur(nv), 'Preis') };
    }
    if (r.k === 'out') {
      const p = r.p; if (!p.active) return no(N(p) + ' ist ausgeblendet. Erst einblenden.'); if (!!p.out === r.on) return no(N(p) + (r.on ? ' ist schon als „Gerade weg“ markiert.' : ' ist schon da.'));
      return { ok: true, ic: r.on ? 'box' : 'check', t: N(p) + (r.on ? ' als <b>„Gerade weg“</b> markieren' : ' ist <b>wieder da</b>'), sub: r.on ? 'Im Shop steht dann „Gerade weg“.' : '', run: () => cmdSet(p.id, { out: r.on }, r.on ? 'Gerade weg' : 'Wieder da', 'Status') };
    }
    if (r.k === 'active') {
      const p = r.p; if (p.active === r.on) return no(N(p) + ' ist schon ' + (r.on ? 'aktiv' : 'ausgeblendet') + '.');
      return { ok: true, ic: r.on ? 'check' : 'x', t: N(p) + ' im Shop <b>' + (r.on ? 'wieder aktivieren' : 'ausblenden') + '</b>', run: () => cmdSet(p.id, { active: r.on }, r.on ? 'Aktiviert' : 'Ausgeblendet', r.on ? 'Aktivierung' : 'Ausblenden') };
    }
    return null;
  }
  function cmdSet(id, patch, txt, what) {
    const p = prod(id); if (!p) return; const snap = JSON.stringify(S);
    setProd(id, patch); plog(id, txt + ' (Befehlszeile)'); addLog(p.name + ': ' + txt);
    commit('products', 'stock'); bzToast(p.name + ' · ' + txt, 'check', undoAct(snap, what));
  }
  function cmdEx() {
    const P = products_().filter((p) => p.active && !p.adult), pp = P.find((p) => !p.promo);
    return ['Theke', 'Wand', 'Tagesabschluss', pp && 'Aktion ' + pp.name + ' −10 % bis Sonntag', P[3] && P[3].name + ' weg', P[3] && P[3].name + ' wieder da', P[8] && 'Preis ' + P[8].name + ' ' + eurIn(P[8].list + 20), 'Preis Chips −10 %', 'Kunden'].filter(Boolean);
  }
  function cmdSearch(q) {
    const n = norm(q), ps = matchProd(q, products_()).slice(0, 4).map((x) => x.p);
    const os = n.length >= 2 ? S.orders.filter((o) => norm(o.code + ' ' + o.name).includes(n)).slice(0, 3) : [];
    const cs = n.length >= 2 ? custs().filter((c) => norm(c.name + ' ' + c.no).includes(n)).slice(0, 3) : [];
    const row = (k, id, ic, t, sm) => `<button type="button" class="cmd-r" data-cmdgo="${k}|${esc(id)}"><i>${ICON[ic]}</i><b>${t}</b><small>${sm}</small></button>`;
    const all = ps.map((p) => row('prod', p.id, 'box', esc(p.name), eur(p.priceInCents) + ' · ' + ST_L[pSt(p)]))
      .concat(os.map((o) => row('order', o.id, 'receipt', esc(o.code) + ' · ' + esc(o.name), eur(o.totals.total) + ' · Einkauf')), cs.map((c) => row('cust', c.id, 'users', esc(c.name), 'Nr. ' + esc(c.no))));
    return all.length ? `<p class="cmd-h">Suche nach „${esc(q)}“</p><div class="cmd-rs">${all.join('')}</div>` : `<div class="cmd-pv no"><i>${ICON.info}</i><div><p>Nichts zu „${esc(q)}“ gefunden.</p><small>Befehle beginnen z. B. mit Preis, Aktion, EK-Nummer oder einem Seitennamen.</small></div></div>`;
  }
  function cmdDraw() {
    const out = $('#bzCmdOut'), r = cmdR;
    if (r.k === 'none') { out.innerHTML = `<p class="cmd-h">Beispiele</p><div class="cmd-ex">${cmdEx().map((t) => `<button type="button" data-cmdex="${esc(t)}">${esc(t)}</button>`).join('')}</div><p class="cmd-h">Preis · … weg / … wieder da · aktivieren/ausblenden · Aktion … −10 % bis Sonntag · Tagesabschluss · Theke · Wand · scanne · Seitennamen · alles andere sucht. Vor jeder Änderung siehst du eine Vorschau, danach geht „Rückgängig“.</p>`; return; }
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
    if (type === 'order') { const o = order(id); if (!o) return closeDrawer(); ttl = 'Einkauf ' + o.code; html = buyDrawer(o); }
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
  const NK = [['all', 'Alle'], ['un', 'Ungelesen'], ['order', 'Theke'], ['here', 'An der Theke']];
  const nk = (x) => x.k || (/^Kunde (ist da|an der Theke)/.test(x.txt) ? 'here' : x.ic === 'alert' ? 'low' : /EK-\d|Challenge-Anfrage/.test(x.txt) ? 'order' : 'other');
  const nIn = (x, f) => f === 'all' || (f === 'un' ? !x.read : nk(x) === f);
  function renderNotifs() {
    const f = V.nf || 'all', L = S.notifs.filter((x) => nIn(x, f)), un = S.notifs.filter((x) => !x.read).length;
    $('#bzNotif').innerHTML = `<li class="nt-h"><h4>Mitteilungen</h4>${un ? `<em class="nt-n">${un} neu</em>` : ''}<span class="nt-sp"></span>${un ? `<button type="button" class="nt-all" data-nt-all aria-label="Alle als gelesen markieren">${ICON.check}<span>Alle gelesen</span></button>` : ''}<button class="nt-x" type="button" data-nt-close aria-label="Benachrichtigungen schließen">${ICON.x}</button></li><li class="nt-f" role="group" aria-label="Mitteilungen filtern">${NK.map(([k, l]) => { const c = S.notifs.filter((x) => nIn(x, k)).length; return `<button type="button" data-ntf="${k}" aria-pressed="${f === k}">${l}<span>${c}</span></button>`; }).join('')}</li>`
      + (L.length ? L.map((x) => `<li><button type="button" class="nt-i${x.read ? '' : ' un'}" data-nt="${esc(x.id)}"><i>${ICON[x.ic] || ICON.bell}</i><span><b>${esc(x.txt)}</b><small>${esc(x.sub || '')}${x.sub ? ' · ' : ''}${ago(x.t)}</small></span>${/EK-\d+|Challenge-Anfrage|^Kunde an der Theke/.test(x.txt) ? ICON.chevR : ''}</button></li>`).join('')
        : `<li class="nt-e">${ICON.check}<span><b>${f === 'all' ? 'Alles erledigt.' : 'Nichts in diesem Filter.'}</b><small>Neue Einkäufe und Challenge-Anfragen erscheinen hier sofort.</small></span></li>`);
  }
  function openNotif(id) {
    const x = S.notifs.find((n) => n.id === id); if (!x) return; x.read = true; save(); chrome();
    const m = /EK-\d+/.exec(x.txt), o = m && S.orders.find((q) => q.code === m[0]);
    notifs(false); if (o) { if (V.page !== 'orders') { V.page = 'orders'; render(); } drawer('order', o.id); } else if (/Challenge-Anfrage|^Kunde an der Theke/.test(x.txt)) go('orders');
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
      if (BizMsg.click(c)) return;
      if (c('[data-ovjump]')) { const td = $('#bzToday'); if (td) td.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' }); return; }
      if (BizToday.click(c)) return;
      if (BizX.click(c)) return;
      if (c('[data-nt-close]')) { notifs(false); $('#bzBell').focus(); return; }
      if ((b = c('[data-nt]'))) return openNotif(b.dataset.nt);
      if ((b = c('[data-ai]'))) { if (b.dataset.ai === 'churn') { V.cf = 'risk'; V.cn = 40; } return go(b.dataset.ai === 'churn' ? 'customers' : b.dataset.ai); }
      if ((b = c('[data-cfl]'))) { V.cf = b.dataset.cfl; V.cn = 40; return render(); }
      if ((b = c('[data-winback]'))) return winback(b.dataset.winback);
      if (c('#bzMore')) return side(true);
      if ((b = c('[data-setgo]'))) { const n = $$('#bzSet > .bcard')[+b.dataset.setgo]; if (n) n.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' }); return; }
      if (c('[data-roi] > summary')) { V.roi = !c('[data-roi]').open; return; }
      if ((b = c('[data-bp]'))) return go(b.dataset.bp);
      if (c('[data-biz-close]')) return close();
      if (c('#bzMenu')) return side(!$('#bizSide').classList.contains('open'));
      if (c('#bizScrim')) { if (drawerOpen()) closeDrawer(); side(false); return; }
      if (c('#bzDClose')) return closeDrawer();
      if (c('#bzBell')) return notifs();
      if ((b = c('[data-per]'))) { V.period = b.dataset.per; if (V.period === 'custom' && !V.custom) V.custom = { a: 0, b: 13 }; return renderEval(); }
      if (c('#bzCmp')) { V.cmp = !V.cmp; return renderEval(); }
      if ((b = c('[data-nx]'))) { const k = b.dataset.nx; if (k === 'low') { V.page = 'products'; V.pf = 'all'; closeDrawer(); render(); body().scrollTop = 0; return; } closeDrawer(); go('orders'); return; }
      if (c('[data-bz-retry]')) { location.reload(); return; }
      if (c('[data-bz-undo]')) { const f = bzAct; bzAct = null; $('#bzToast').classList.remove('on'); if (f) f(); return; }
      if ((b = c('[data-dtk]'))) { const [id, a, d] = b.dataset.dtk.split('|'), live = dtLive(), snap = live ? null : JSON.stringify(S); b.disabled = true; dtThekeAct(id, a, d).then((m) => { if (!m) return render(); invalidateCust(); commit('club', 'user'); render(); bzToast('Drehtag · ' + m, a === 'gewonnen' ? 'trophy' : 'check', live ? null : undoAct(snap, 'Eintrag')); }); return; }
      if ((b = c('[data-dtauto]'))) { const d = b.dataset.dtauto, live = dtLive(), snap = live ? null : JSON.stringify(S); b.disabled = true; dtThekeAuto(d).then((m) => { invalidateCust(); commit('club', 'user'); render(); bzToast('Drehtag · ' + m, 'check', live ? null : undoAct(snap, 'Vergabe')); }); return; }
      if (c('[data-dtkre]')) { DT.adm = null; render(); return; }
      if (c('[data-wlf],[data-wl-more],[data-wlkre],[data-wl-copy],[data-wl-csv],[data-wl-launch],[data-wl-pause]')) { wlAdmClick(e, V); return; }
      if (c('[data-gw-apply]')) { BizGewinn.apply(V, undoAct); return; }
      if (c('[data-fnd],[data-fnre]')) { BizFunnel.click(e, V); return; }
      if ((b = c('[data-wkres]'))) { const [id, w, pz] = b.dataset.wkres.split('|'); return wkRes(id, w === '1', pz); }
      if ((b = c('[data-rdv]'))) return rdv(b.dataset.rdv);
      if ((b = c('[data-tkamt]'))) { const f = $('#bzBuy'); f.elements.amt.value = b.dataset.tkamt + ',00'; f.elements.amt.dispatchEvent(new Event('input', { bubbles: true })); return; }
      if ((b = c('[data-tk-for]'))) { V.tk = b.dataset.tkFor; closeDrawer(); go('orders'); setTimeout(() => { const i = $('#bzBuy [name=amt]'); if (i) i.focus({ preventScroll: true }); }, 60); return; }
      if ((b = c('[data-od]'))) { if (c('button') && !c('[data-od]').matches('button')) return; return drawer('order', b.dataset.od); }
      if ((b = c('[data-pf]'))) { V.pf = b.dataset.pf; return render(); }
      if ((b = c('[data-psel-all]'))) { const r = {}, L = products_().filter((p) => pFilter(p, V.pf, r) && (!V.pq || norm(p.name + ' ' + p.sku + ' ' + p.country).includes(norm(V.pq)))); if (b.checked) L.forEach((p) => V.sel.add(p.id)); else L.forEach((p) => V.sel.delete(p.id)); return render(); }
      if ((b = c('[data-psel]'))) { V.sel[b.checked ? 'add' : 'delete'](b.dataset.psel); return render(); }
      if (c('td.sel')) return;
      if ((b = c('[data-bulk]'))) return bulkAct(b.dataset.bulk);
      if ((b = c('[data-qp]'))) return qPriceEdit(b);
      if (c('.qp-in')) return;
      if (c('.qs')) return;
      if ((b = c('[data-pimg-del]'))) { const p = prod(b.dataset.pimgDel), snap = JSON.stringify(S); setProd(p.id, { img: null }); plog(p.id, 'Foto entfernt'); addLog(p.name + ': Foto entfernt'); commit('products', 'stock'); return bzToast('Foto entfernt · Illustration aktiv.', 'check', undoAct(snap, 'Entfernen')); }
      if (c('.pimg-q') || c('.pv-drop')) return;
      if ((b = c('[data-pout]'))) { const p = prod(b.dataset.pout); return p && pSet(p.id, p.out ? 'da' : 'weg'); }
      if ((b = c('[data-pst]'))) { const [id, k] = b.dataset.pst.split('|'); return pSet(id, k); }
      if ((b = c('[data-pe]'))) return drawer('prod', b.dataset.pe);
      if (c('[data-padd]')) return drawer('add');
      if ((b = c('[data-ptoggle]'))) { const p = prod(b.dataset.ptoggle); setProd(p.id, { active: !p.active }); addLog(p.name + (p.active ? ' deaktiviert' : ' aktiviert')); commit('stock', 'products'); bzToast(p.name + (p.active ? ' deaktiviert.' : ' wieder aktiv.')); return; }
      if ((b = c('[data-cu]'))) return drawer('cust', b.dataset.cu);
      if (c('[data-cmore]')) { V.cn += 40; return render(); }
      if ((b = c('[data-cst]'))) { const [id, d] = b.dataset.cst.split('|'); return adjStamp(id, int(d)); }
      if ((b = c('[data-crd]'))) return redeem(b.dataset.crd);
      if (c('[data-sdiscard]')) { V.draft = null; V.sdraft = null; render(); bzToast('Änderungen verworfen.', 'info'); return; }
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
    ['dragenter', 'dragover'].forEach((ev) => D.addEventListener(ev, (e) => { const z = e.target.closest && e.target.closest('[data-pdrop], .pimg-q'); if (!z) return; e.preventDefault(); z.classList.add('drag'); }));
    ['dragleave', 'drop'].forEach((ev) => D.addEventListener(ev, (e) => { const z = e.target.closest && e.target.closest('[data-pdrop], .pimg-q'); if (!z) return; e.preventDefault(); z.classList.remove('drag'); if (ev === 'drop') { const f = e.dataTransfer && e.dataTransfer.files[0], i = z.querySelector('[data-pimg]'); if (f && i) pImg(i.dataset.pimg, f); } }));
    D.addEventListener('submit', (e) => {
      e.preventDefault(); const f = e.target;
      if (f.id === 'bzBulk') return bulkPrice(f);
      if (f.id === 'bzBuy') return buySubmit(f);
      if (f.id === 'bzPForm') return saveProd(f);
      if (f.id === 'bzAdd') return addProd(f);
      if (f.id === 'bzSet') return saveSettings(f);
      if (BizMsg.submit(f)) return;
      BizX.submit(f);
    });
    D.addEventListener('input', (e) => {
      const t = e.target;
      if (t.id === 'bzOq' || t.id === 'bzPq' || t.id === 'bzCq' || t.id === 'bzWq') { V[{ bzOq: 'oq', bzPq: 'pq', bzCq: 'cq', bzWq: 'wq' }[t.id]] = t.value; if (t.id === 'bzCq') V.cn = 40; renderFind(t); }
      if (t.closest('#bzPForm')) { const f = t.closest('form'), p = prod(f.dataset.id); if (p) { const fd = new FormData(f), q = pDraft(p, fd), cost = fd.get('cost') ? parseEur(fd.get('cost')) : p.cost, mg = marg(q.priceInCents, cost), el = $('#bzPMg'); $('#bzPv').innerHTML = pvHTML(q); if (el && cost >= 0) { el.className = 'full mg ' + (mg < .15 ? 'bad' : 'ok'); el.textContent = 'Marge ' + Math.round(mg * 100) + ' %' + (mg < .15 ? ' · unter 15 %' : ''); } delete f.dataset.mok; } }
      if (BizMsg.input(t)) return;
      if (t.closest('#bzGw')) return BizGewinn.input();
      if (t.closest('#bzPromo')) BizX.promoPv(t.closest('form'));
      if (t.closest('#bzBuy')) buyPv(t.closest('form'));
      if (t.closest('#bzSet')) setDirty(t.closest('form'));
      if (t.id === 'bzSq') { V.sq = t.value; setFilter(); }
    });
    D.addEventListener('change', (e) => {
      const t = e.target;
      if (t.closest('#bzSet')) setDirty(t.closest('form'));
      if (t.matches('[data-pimg]')) { pImg(t.dataset.pimg, t.files && t.files[0]); t.value = ''; return; }
      if (t.closest('#bzPForm') && t.matches('select')) { const f = t.closest('form'), p = prod(f.dataset.id); if (p) $('#bzPv').innerHTML = pvHTML(pDraft(p, new FormData(f))); }
      if (t.id === 'crA' || t.id === 'crB') { const toAgo = (v) => { const [y, m, d] = v.split('-').map(Number); return Math.round((dayStart(0) - Date.UTC(y, m - 1, d)) / DAY); }; let a = toAgo($('#crB').value || ''), b2 = toAgo($('#crA').value || ''); if (!Number.isFinite(a) || !Number.isFinite(b2)) return renderEval(); if (a > b2) { if (t.id === 'crA') a = b2; else b2 = a; } /* über Kreuz: das andere Datum rückt nach */ V.custom = { a: clamp(a, 0, GEN.days - 1), b: clamp(b2, 0, GEN.days - 1) }; renderEval(); }
    });
    BizTouch.init(); BizX.init(D);
    /* §101 · Live-Takt */
    D.addEventListener('pointerdown', () => { lvP = Date.now(); }, { passive: true, capture: true });
    lvT = lvT || setInterval(live, 10000); document.addEventListener('visibilitychange', live); addEventListener('focus', live); addEventListener('pageshow', live);
    /* Absicht erkannt (Finger/Maus auf „Händlerbereich“): Demodatensatz schon vorher im Leerlauf aufbauen */
    let warm = false; const prewarm = (e) => { if (warm || isOpen() || !(e.target.closest && e.target.closest('[data-biz-open], #demoAdmin'))) return; warm = true; ric(() => { genHistory(); demandMatrix(); }); };
    document.addEventListener('pointerdown', prewarm, { passive: true, capture: true }); document.addEventListener('focusin', prewarm);
    let wasWide = wide();
    addEventListener('resize', () => { if (!isOpen()) return; if (wide() !== wasWide) { wasWide = wide(); render(); } }, { passive: true });
  }
  /* Darf ein Update den Händlerbereich gerade neu laden? Nur wenn nichts Offenes verloren geht */
  const calm = () => !drawerOpen() && !BizX.thkOn() && !V.sdraft && !V.draft && cmdEl().hidden && $('#bzNotif').hidden && !($('#bzScan') && !$('#bzScan').hidden) && ($('#bzBuy') ? !$('#bzBuy').matches(':focus-within') : true);
  return { live, calm, fnView: (rows) => BizFunnel.view(rows), get msg() { return BizMsg; }, get today() { return BizToday; }, open, close, render, sync, wire, go, isOpen, drawer, closeDrawer, drawerOpen, toast: bzToast, codeInfo, book: buySubmit, buy: buyDo, wall: () => BizX.thk(true), V, U: { marg, eurIn, parseEur, undoAct, pct, reqs, openVs, hereNow, cName, churnN: () => churnMap().size } };
})();
const products$ = () => products();
