/* ==========================================================================
   HÄNDLER-DASHBOARD · Erweiterungen (P5.4)
   Wand-Bildschirm, Scanner, Tagesabschluss (Drucken + CSV), Tagesziele, Aktionen.
   Alles läuft lokal auf diesem Gerät: kein Server, kein Upload.
   ========================================================================== */
const BizX = (() => {
  const V = () => Biz.V, U = () => Biz.U, toast = (...a) => Biz.toast(...a);
  const pc = (x) => Math.round(x * 100) + ' %';
  const fmtD = (iso, o = { weekday: 'short', day: '2-digit', month: '2-digit' }) => { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('de-DE', Object.assign({ timeZone: 'UTC' }, o)); };

  /* ---------- Tagesziele + Serie + Vorwoche ---------- */
  function dayTotals() {
    const m = {}; allRows().forEach((o) => { if (o.live && !o.done) return; const e = m[o.ago] = m[o.ago] || { rev: 0, n: 0 }; e.rev += o.total; e.n++; }); return m;
  }
  /* Kopfkarte der Übersicht: heutiger Umsatz gegen das Ziel, Verlauf je Stunde, vier Tageswerte */
  function hero() {
    const st = S.settings, r = dayReport(0), now = berlin().min, T = dayTotals(), t = kpis(range('today'));
    /* Vorwoche: gleicher Wochentag, nur bis zur jetzigen Uhrzeit */
    const lwd = rows({ a: 7, b: 7 }).filter((o) => !o.live || o.done), sum = (L) => L.reduce((a, o) => a + o.total, 0), lwAll = sum(lwd), lwRev = sum(lwd.filter((o) => o.m <= now)), wd = WDL[wdAgo(0)];
    let streak = r.rev >= st.goalRev ? 1 : 0; for (let a = 1; a < GEN.days; a++) { const d = T[a]; if (!d || wdAgo(a) === 0) continue; if (d.rev >= st.goalRev) streak++; else break; }
    const h = Math.floor(now / 60), f = st.goalRev ? r.rev / st.goalRev : 0, done = f >= 1, C = 2 * Math.PI * 42;
    const dl = lwRev ? Math.round((r.rev - lwRev) / lwRev * 100) : null;
    const sh = shopStatus(), fc = dayForecast(r.rev), over = now >= st.close, few = r.rev === 0 || lwRev === 0;
    const cmp = wdAgo(0) === 0 && !lwAll ? 'Sonntag ist Ruhetag' : few || dl == null ? (lwAll ? `Letzten ${wd}: <b>${eur(lwAll)}</b> am ganzen Tag` : 'Noch keine Vergleichswerte') : `<span class="hq-dl ${dl >= 0 ? 'up' : 'dn'}">${dl >= 0 ? '▲' : '▼'} ${Math.abs(dl)} %</span> zum letzten ${wd}${over ? '' : ' bis ' + hm(now) + ' Uhr'}`;
    const H = series(range('today')), mx = Math.max(1, ...H.map((x) => x.v));
    const k = (ic, l, v, sub, to) => `<li><button type="button" data-bp="${to}"><small>${ICON[ic]}${l}</small><b>${v}</b>${sub ? `<em>${sub}</em>` : ''}</button></li>`;
    const q = (at, ic, l) => `<button type="button" ${at}><i>${ICON[ic]}</i><span>${l}</span></button>`;
    return `<section class="hq" aria-labelledby="hqH">
      <div class="hq-t"><div><p class="hq-d">${new Date().toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin', weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h2 id="hqH">${h < 11 ? 'Guten Morgen' : h < 18 ? 'Guten Tag' : 'Guten Abend'}, Team.</h2></div><div class="hq-b"><span class="hq-st ${sh.st}"><i></i>${esc(sh.txt)}</span><span class="hq-demo" title="Beispieldaten plus Buchungen auf diesem Gerät"><i aria-hidden="true"></i>Live ${hm(now)} · Demo</span></div></div>
      <div class="hq-m"><div class="hq-r"><small>Umsatz heute</small><b class="hq-v">${eur(r.rev)}</b>
          <p>${cmp}</p></div>
        <button type="button" class="hq-g${done ? ' ok' : ''}" data-bp="settings" aria-label="${Math.round(f * 100)} % von ${eur(st.goalRev).replace(',00', '')} Tagesziel erreicht. Ziele ändern">
          <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42"/><circle class="p" cx="50" cy="50" r="42" style="--c:${C.toFixed(1)}" stroke-dasharray="${(C * clamp(f, 0, 1)).toFixed(1)} ${C.toFixed(1)}"/></svg>
          <span><b>${Math.round(f * 100)} %</b><small>von ${eur(st.goalRev).replace(',00', '')}</small></span></button></div>
      <div class="hq-h${H.length > 11 ? ' many' : ''}" style="--n:${H.length}" role="group" aria-label="Umsatz je Stunde heute: ${H.map((x) => x.l + ' ' + eur(x.v)).join(', ')}">${H.map((x, i) => `<div class="${x.k === h ? 'now' : x.fut ? 'soon' : ''}" data-v="${esc(x.l + ' · ' + eur(x.v))}" tabindex="0" role="img" aria-label="${esc(x.l + ': ' + eur(x.v))}"><span><i style="height:${(x.v / mx * 100).toFixed(1)}%"></i></span><small>${x.k}</small></div>`).join('')}</div>
      <ul class="hq-k">${k('receipt', 'Einkäufe', r.done, 'von ' + st.goalPick, 'orders')}${k('bag', 'Ø Bon', t.orders ? eur(t.avg) : '–', '', 'report')}${k('star', 'Stempel', t.stamps, '', 'customers')}${k('users', 'Neu im Club', t.fresh, '', 'customers')}</ul>
      ${fc ? `<p class="hq-f${fc >= st.goalRev ? ' ok' : ''}">${ICON.chart}<span>Prognose bis ${hm(st.close)} Uhr: <b>ca. ${Math.round(fc / 1000) * 10}\u00a0€</b>${done ? '' : fc >= st.goalRev ? ' · Tagesziel in Reichweite' : ` · noch ${eur(st.goalRev - r.rev)} bis zum Ziel`}</span></p>` : ''}
      ${done || streak ? `<p class="hq-s">${ICON.trophy}<span>${done ? '<b>Tagesziel geschafft.</b> ' : ''}${streak > 1 || !done ? `<b>${streak} Öffnungstag${streak > 1 ? 'e' : ''} in Folge</b> Umsatzziel erreicht` : ''}</span></p>` : ''}
    </section>
    <div class="hq-qa" role="group" aria-label="Schnellzugriff">${q('data-bp="orders"', 'receipt', 'Einkauf buchen')}${q('data-scan', 'qr', 'Karte scannen')}${q('data-bp="products"', 'box', 'Sortiment')}${q('data-report', 'list', 'Abschluss')}</div>`;
  }

  /* ---------- Tagesabschluss ---------- */
  function report() {
    const v = V(), r = dayReport(v.rd || 0), nm = (id) => (prod(id) || base(id) || { name: id }).name;
    const card = (ic, l, val, sub) => `<div class="bkpi"><small>${ICON[ic]}${l}</small><b>${val}</b>${sub ? `<span class="delta eq">${sub}</span>` : ''}</div>`;
    const own = S.orders.filter((o) => agoOf(o.createdAt) === r.ago).sort((a, b) => a.createdAt - b.createdAt);
    const ruhm = ((S.wk && S.wk.led) || []).filter((e) => agoOf(e.t) === r.ago).reduce((a, e) => a + Math.max(0, e.p), 0);
    return `<div class="bz-h"><div><h2>Tagesabschluss</h2><p>${fmtD(r.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · Beispieldaten plus Einkäufe dieser Demo.</p></div><div class="bz-hb rep-act"><button class="bbtn" type="button" data-rep-print>${ICON.receipt}Drucken</button><button class="bbtn pri" type="button" data-rep-csv>${ICON.save}CSV exportieren</button></div></div>
      <div class="periods rep-days" role="group" aria-label="Tag">${[0, 1, 2, 3, 4, 5, 6].map((a) => `<button type="button" data-rd="${a}" aria-pressed="${r.ago === a}">${a === 0 ? 'Heute' : a === 1 ? 'Gestern' : fmtD(new Date(dayStart(a)).toISOString().slice(0, 10))}</button>`).join('')}</div>
      <div class="bk">${card('euro', 'Umsatz', eur(r.rev), 'Pfand ' + eur(r.dep))}${card('bag', 'Einkäufe', r.done, '')}${card('trophy', 'Punkte vergeben', '+' + num(ruhm), 'Demo-Profil')}${COINS() ? card('star', 'Coins', '+' + num(r.kkOut), r.kkIn ? num(r.kkIn) + ' eingelöst' : 'Demo-Konto') : ''}</div>
      <div class="bgrid two">
        <section class="bcard"><h3>Top-Produkte <small>Umsatz</small></h3>${r.top.map((t) => `<div class="toprow"><span class="art">${ART.product(prod(t.id) || base(t.id), { plain: true })}</span><span><b>${esc(nm(t.id))}</b><small>${t.q}× verkauft</small></span><em>${eur(t.rev)}</em></div>`).join('') || '<p class="nx-empty">Keine Verkäufe.</p>'}</section>
      </div>
      <section class="bcard"><h3>Einkäufe dieser Demo <small>${own.length} · dazu ${r.rows.filter((o) => !o.live).length} Beispiel-Einkäufe</small></h3>${own.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Zeit</th><th>Code</th><th>Kunde</th><th>Stempel</th><th class="num">Summe</th></tr></thead><tbody>${own.map((o) => `<tr><td>${hm(berlin(new Date(o.createdAt)).min)}</td><td><b>${esc(o.code)}</b></td><td>${esc(o.name)}</td><td>${o.stamp ? '✓' : '—'}</td><td class="num">${eur(o.totals.total)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="nx-empty">An diesem Tag keine Einkäufe in dieser Demo.</p>'}</section>
      <p class="fine">Drucken nutzt den Druckdialog des Browsers. Die CSV-Datei wird auf diesem Gerät erzeugt, nichts wird hochgeladen. ${COINS() ? 'Coins: nur das Demo-Konto auf diesem Gerät.' : ''}</p>`;
  }
  function csv() {
    const r = dayReport(V().rd || 0), a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([reportCSV(r)], { type: 'text/csv;charset=utf-8' })); a.download = 'tagesabschluss-' + r.date + '.csv';
    $('#dlgBiz').appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    toast('CSV erstellt: ' + a.download, 'save');
  }

  /* ---------- Aktionen ---------- */
  const pState = (x, d = todayISO()) => (x.to < d ? 'vorbei' : x.from > d ? 'geplant' : 'läuft');
  function promoErr(x, p) {
    if (!p) return 'Produkt nicht gefunden.';
    if (p.adult || p.category === 'vape') return 'Für Vape-Produkte (18+) gibt es keine Aktionen.';
    if (!(Number.isInteger(x.pct) && x.pct >= 1 && x.pct <= 50)) return 'Rabatt: 1–50 %.';
    if (!ISO.test(x.from) || !ISO.test(x.to) || x.from > x.to) return 'Zeitraum prüfen: „bis“ darf nicht vor „von“ liegen.';
    if (x.to < todayISO()) return 'Der Zeitraum liegt schon in der Vergangenheit.';
    const o = S.promos.find((q) => q.pid === p.id && q.id !== x.id && q.from <= x.to && x.from <= q.to);
    return o ? 'Für ' + p.name + ' gibt es schon eine Aktion vom ' + fmtD(o.from) + ' bis ' + fmtD(o.to) + '.' : '';
  }
  function addPromo(x) {
    const p = prod(x.pid), e = promoErr(x, p); if (e) return toast(e, 'info');
    const snap = JSON.stringify(S), n = { id: 'pr' + Date.now().toString(36), pid: p.id, pct: x.pct, from: x.from, to: x.to, t: Date.now() };
    if (!promoOk(n, p)) return toast('Aktion nicht möglich.', 'info');
    S.promos.push(n); const txt = 'Aktion −' + n.pct + ' % ' + fmtD(n.from) + '–' + fmtD(n.to); plog(p.id, txt); addLog(p.name + ': ' + txt);
    dirty(); commit('products', 'stock'); Biz.closeDrawer(); toast(p.name + ' · ' + txt, 'tag', U().undoAct(snap, 'Aktion'));
  }
  function delPromo(id) {
    const x = S.promos.find((q) => q.id === id); if (!x) return; const snap = JSON.stringify(S), p = prod(x.pid);
    S.promos = S.promos.filter((q) => q !== x); addLog((p ? p.name : x.pid) + ': Aktion entfernt'); dirty(); commit('products', 'stock'); toast('Aktion entfernt.', 'check', U().undoAct(snap, 'Entfernen'));
  }
  function promoCard() {
    const d = todayISO(), L = S.promos.slice().sort((a, b) => (pState(a, d) === 'vorbei') - (pState(b, d) === 'vorbei') || a.from.localeCompare(b.from));
    return `<section class="bcard promos"><h3>Aktionen <small>Rabatt auf einzelne Produkte · erscheint als Banner im Shop · nie für Vapes</small></h3>
      ${L.length ? `<ul class="pr-list">${L.map((x) => { const p = prod(x.pid); if (!p) return ''; const st = pState(x, d), sp = salePrice(p.list, x.pct); return `<li class="pr-${st === 'läuft' ? 'on' : st === 'geplant' ? 'plan' : 'old'}"><span><b>${esc(p.name)} <i class="pr-tag">−${x.pct} %</i></b><small>${eur(p.list)} → ${eur(sp)} · Marge ${pc(U().marg(sp, p.cost))} · ${fmtD(x.from)} bis ${fmtD(x.to)} · ${st}</small></span><button class="bbtn" type="button" data-prdel="${x.id}" aria-label="Aktion für ${esc(p.name)} entfernen">${ICON.trash}</button></li>`; }).join('')}</ul>` : '<p class="nx-empty">Noch keine Aktion geplant.</p>'}
      <button class="bbtn pri" type="button" data-prnew>${ICON.tag}Aktion planen</button></section>`;
  }
  function promoForm(pid) {
    const d = todayISO(), P = products().filter((p) => p.active && !p.adult);
    return `<form id="bzPromo" class="bform" novalidate>
      <label class="full">Produkt<select class="b-inp" name="pid">${P.map((p) => `<option value="${p.id}"${p.id === pid ? ' selected' : ''}>${esc(p.name)} · ${eur(p.list)}</option>`).join('')}</select></label>
      <label>Rabatt (%)<input class="b-inp" name="pct" value="10" inputmode="numeric" maxlength="2"></label><span></span>
      <label>Von<input class="b-inp" type="date" name="from" value="${d}" min="${d}"></label><label>Bis<input class="b-inp" type="date" name="to" value="${addDays(d, 6)}" min="${d}"></label>
      <div class="full pr-pv" id="bzPrPv" aria-live="polite"></div>
      <p class="full fine">Vape-Produkte (18+) sind ausgeschlossen. Der Aktionspreis gilt ab sofort im Sortiment der App und an der Theke.</p>
      <div class="full oc-a"><button class="bbtn pri" type="submit">${ICON.tag}Aktion speichern</button></div></form>`;
  }
  const pRead = (f) => { const fd = new FormData(f); return { pid: String(fd.get('pid')), pct: int(fd.get('pct'), 0), from: String(fd.get('from')), to: String(fd.get('to')) }; };
  function promoPv(f) {
    const x = pRead(f), p = prod(x.pid), el = $('#bzPrPv'); if (!el) return;
    const e = promoErr(x, p); if (e) { el.className = 'full pr-pv bad'; el.textContent = e; return; }
    const sp = salePrice(p.list, x.pct), m0 = U().marg(p.list, p.cost), m1 = U().marg(sp, p.cost);
    el.className = 'full pr-pv' + (m1 < .15 ? ' bad' : ''); el.innerHTML = `<b>${eur(p.list)} → ${eur(sp)}</b> · Marge ${pc(m0)} → <b>${pc(m1)}</b>${m1 < .15 ? ' · unter 15 %' : ''}<br><small>Einkauf (Bsp.) ${eur(p.cost)} · ${fmtD(x.from)} bis ${fmtD(x.to)} · Banner: „${esc(p.name)} −${x.pct} %“</small>`;
  }

  /* ---------- Wand-Bildschirm: Vollbild für das Tablet oder den Fernseher an der Theke ---------- */
  let thkI = 0, wl = null;
  const thkEl = () => $('#bzThk'), thkOn = () => !!thkEl() && !thkEl().hidden;
  async function wake(on) {
    try { if (on && !wl && navigator.wakeLock) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; if (thkOn()) thkDraw(); }); } else if (!on && wl) { const w = wl; wl = null; await w.release(); } } catch (e) { wl = null; }
    if (thkOn()) thkDraw();
  }
  function thk(on) {
    const el = thkEl(); if (on === thkOn()) return;
    if (on) {
      Biz.closeDrawer(); el.hidden = false; thkDraw(); requestAnimationFrame(() => el.classList.add('on')); thkI = setInterval(thkDraw, 15000); wake(true);
      /* Vollbild auf den ganzen Händlerbereich: Scanner, Toasts und Rückfragen bleiben sichtbar */
      if (document.fullscreenEnabled && !document.fullscreenElement) $('#dlgBiz').requestFullscreen().catch(() => {});
      const b = el.querySelector('[data-thk-x]'); if (b) b.focus({ preventScroll: true });
    } else {
      clearInterval(thkI); el.classList.remove('on'); el.hidden = true; wake(false);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    }
  }
  function thkDraw() {
    const el = thkEl(); if (!el || el.hidden) return;
    const tab = el.dataset.v || 'woche', L = wkBoard(tab).slice(0, 10), sn = wkSeason(), days = wkDays(wkSeasonEnd(sn));
    const R = Object.entries(S.wk.ch).filter(([, r]) => r && r.st === 'req').map(([id]) => WK_CH.find((c) => c.id === id)).filter(Boolean);
    const recs = WK_CH.filter((c) => c.rec).map((c) => ({ c, r: wkRecord(c) }));
    const foc = document.activeElement && el.contains(document.activeElement) ? document.activeElement.dataset.thkV || '' : '';
    el.innerHTML = `<div class="thk-h"><b>Wand der Krieger</b><span class="thk-clock">${hm(berlin().min)}</span><span class="thk-wl${wl ? ' on' : ''}">${wl ? 'Bildschirm bleibt an' : navigator.wakeLock ? 'Bildschirm kann ausgehen' : 'Bildschirm-Sperre: vom Browser nicht steuerbar'}</span><span class="thk-sp"></span>
      <span class="thk-tabs" role="group" aria-label="Bestenliste">${[['woche', 'Diese Woche'], ['saison', 'Saison']].map(([k, l]) => `<button type="button" class="bbtn${k === tab ? ' pri' : ''}" data-thk-v="${k}" aria-pressed="${k === tab}">${l}</button>`).join('')}</span>
      <button class="bbtn" type="button" data-scan aria-label="Club-Karte scannen">${ICON.camera}<span>Scannen</span></button><button class="bbtn" type="button" data-thk-x aria-label="Wand-Bildschirm beenden">${ICON.x}<span>Beenden</span></button></div>
      <div class="wl-g">
        <ol class="wl-board" aria-label="Bestenliste ${tab === 'woche' ? 'diese Woche' : 'Saison ' + (sn + 1)}">${L.map((r) => `<li class="wl-r${r.me ? ' me' : ''}${r.rank <= 3 ? ' t' + r.rank : ''}"><span class="wl-rk">${r.rank}</span>${wkAv(r)}<b class="wl-n">${esc(r.n)}</b>${wkLgPill(r.lg)}<em>${num(r.p)} Punkte</em></li>`).join('')}</ol>
        <aside class="wl-side">
          <div class="wl-card"><small>Saison ${sn + 1}</small><b>noch ${days} Tag${days === 1 ? '' : 'e'}</b><span>Punkte gibt es für Einkäufe, volle Stempelkarten, Challenges und Rekorde.</span></div>
          <div class="wl-card"><small>Rekorde</small>${recs.map(({ c, r }) => `<p><span>${VI(c.id)} ${esc(c.n)}</span><b>${esc(String(r.v))}</b><em>${esc(r.who)}</em></p>`).join('')}</div>
          ${R.length ? `<div class="wl-card hot"><small>Tritt gerade an</small>${R.map((c) => `<p><span>${VI(c.id)} ${esc(c.n)}</span><em>${esc(kkMeName())}</em></p>`).join('')}</div>` : ''}
          <div class="thk-how"><small>So kommst du an die Wand</small><ol><li><i>1</i><span>App öffnen → <b>„Ich“</b></span></li><li><i>2</i><span><b>„Jetzt deinen QR-Code zeigen“</b> antippen</span></li><li><i>3</i><span>Beim Bezahlen scannen wir – Punkte, Stempel &amp; Coins</span></li></ol><p>Auf der Wand erscheinst du nur mit Spitznamen und Zustimmung.</p></div>
        </aside></div>
      <p class="thk-f">Demo · auf diesem Gerät · Mitspielende außer dir sind Beispiel-Krieger · Esc beendet</p>`;
    if (foc) { const b = el.querySelector('[data-thk-v="' + foc + '"]'); if (b) b.focus({ preventScroll: true }); }
    else if (document.activeElement === document.body) { const b = el.querySelector('[data-thk-x]'); if (b) b.focus({ preventScroll: true }); }
  }

  /* ---------- Ereignisse (aus Biz.wire delegiert) ---------- */
  function click(c) {
    let b;
    if (Scan.click(c)) return true;
    if (c('[data-thk]')) { thk(true); return true; }
    if (c('[data-thk-x]')) { thk(false); return true; }
    if ((b = c('[data-thk-v]'))) { thkEl().dataset.v = b.dataset.thkV; thkDraw(); return true; }
    if (c('[data-report]')) { V().rd = 0; Biz.go('report'); return true; }
    if ((b = c('[data-rd]'))) { V().rd = int(b.dataset.rd); Biz.render(); return true; }
    if (c('[data-rep-print]')) { window.print(); return true; }
    if (c('[data-rep-csv]')) { csv(); return true; }
    if (c('[data-prnew]')) { Biz.drawer('promo', ''); setTimeout(() => { const f = $('#bzPromo'); if (f) promoPv(f); }, 0); return true; }
    if ((b = c('[data-prdel]'))) { delPromo(b.dataset.prdel); return true; }
    return false;
  }
  function submit(f) {
    if (f.id === 'bzPromo') { const x = pRead(f), p = prod(x.pid), e = promoErr(x, p); if (e) return promoPv(f); const mk = JSON.stringify(x); if (U().marg(salePrice(p.list, x.pct), p.cost) < .15 && f.dataset.mok !== mk) { f.dataset.mok = mk; return toast('Marge unter 15 %. Zum Bestätigen nochmal speichern.', 'alert'); } addPromo(x); }
    if (f.id === 'bzScF') Scan.found($('#bzScIn').value);
  }
  function init(D) {
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !Biz.isOpen()) return;
      if (Scan.esc()) { e.preventDefault(); e.stopImmediatePropagation(); } else if (thkOn()) { e.preventDefault(); e.stopImmediatePropagation(); thk(false); }
    }, true);
    D.addEventListener('close', () => { Scan.close(); thk(false); });
    document.addEventListener('visibilitychange', () => { if (thkOn() && document.visibilityState === 'visible') wake(true); if (document.hidden) Scan.camStop(); });
  }
  /* Nach jedem Neuaufbau des Dashboards: Wand mitziehen */
  const sync = () => { if (thkOn()) thkDraw(); };
  return { hero, report, promoCard, promoForm, promoPv, promoErr, addPromo, fmtD, thk, scan: () => Scan.open(), click, submit, init, sync, thkOn };
})();
