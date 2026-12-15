/* ==========================================================================
   HÄNDLER-DASHBOARD · Erweiterungen (P5.4)
   Theke-Modus, Scanner, Tagesabschluss (Drucken + CSV), Tagesziele, Aktionen.
   Alles läuft lokal auf diesem Gerät: kein Server, kein Upload.
   ========================================================================== */
const BizX = (() => {
  const V = () => Biz.V, U = () => Biz.U, toast = (...a) => Biz.toast(...a);
  const pc = (x) => Math.round(x * 100) + ' %';
  const fmtD = (iso, o = { weekday: 'short', day: '2-digit', month: '2-digit' }) => { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('de-DE', Object.assign({ timeZone: 'UTC' }, o)); };
  const ringX = (v, col, big, sub) => { const C = 2 * Math.PI * 34; return `<div class="ring gl"><svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="34" fill="none" stroke="#EEE9F2" stroke-width="10"/><circle cx="42" cy="42" r="34" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${(C * clamp(v, 0, 1)).toFixed(1)} ${C.toFixed(1)}"/></svg><div><b>${big}</b><p>${sub}</p></div></div>`; };

  /* ---------- Tagesziele + Serie + Vorwoche ---------- */
  function dayTotals() {
    const m = {}; genHistory().orders.concat(liveRows()).forEach((o) => { if (o.live && !o.done) return; const e = m[o.ago] = m[o.ago] || { rev: 0, n: 0 }; e.rev += o.total; e.n++; }); return m;
  }
  function goals() {
    const st = S.settings, r = dayReport(0), now = berlin().min, T = dayTotals();
    /* Vorwoche: gleicher Wochentag, nur bis zur jetzigen Uhrzeit */
    const lw = rows({ a: 7, b: 7 }).filter((o) => (!o.live || o.done) && berlin(new Date(o.t)).min <= now), lwRev = lw.reduce((a, o) => a + o.total, 0);
    let streak = 0; for (let a = 1; a < GEN.days; a++) { const d = T[a]; if (!d) continue; if (d.rev >= st.goalRev) streak++; else break; }
    const cmp = (x, y, f) => (y ? `<span class="delta ${x >= y ? 'up' : 'dn'}">${x >= y ? '▲' : '▼'} ${Math.abs(Math.round((x - y) / y * 100))} %</span> zur Vorwoche (${f(y)})` : 'Vorwoche: keine Daten');
    return `<section class="bcard goals"><h3>Tagesziele <small>bis ${hm(now)} Uhr · <button type="button" class="lnk" data-bp="settings">Ziele ändern</button></small></h3>
      <div class="gl-row">${ringX(r.rev / st.goalRev, '#15935A', eur(r.rev), 'von ' + eur(st.goalRev) + ' Umsatz · ' + cmp(r.rev, lwRev, eur))}${ringX(r.done / st.goalPick, '#6236E8', r.done + ' / ' + st.goalPick, 'Abholungen · ' + cmp(r.done, lw.length, String))}</div>
      <p class="gl-st">${ICON.trophy}<span>${streak ? `<b>${streak} Öffnungstag${streak > 1 ? 'e' : ''} in Folge</b> Umsatzziel erreicht` : 'Gestern wurde das Umsatzziel nicht erreicht – heute neu starten.'}${r.rev >= st.goalRev ? ' · <b>heute schon geschafft</b>' : ''}</span></p></section>`;
  }

  /* ---------- Tagesabschluss ---------- */
  function report() {
    const v = V(), r = dayReport(v.rd || 0), nm = (id) => (prod(id) || base(id) || { name: id }).name;
    const card = (ic, l, val, sub) => `<div class="bkpi"><small>${ICON[ic]}${l}</small><b>${val}</b>${sub ? `<span class="delta eq">${sub}</span>` : ''}</div>`;
    const own = S.orders.filter((o) => agoOf(o.createdAt) === r.ago).sort((a, b) => a.createdAt - b.createdAt);
    return `<div class="bz-h"><div><h2>Tagesabschluss</h2><p>${fmtD(r.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · Beispieldaten plus Bestellungen dieser Demo.</p></div><div class="bz-hb rep-act"><button class="bbtn" type="button" data-rep-print>${ICON.receipt}Drucken</button><button class="bbtn pri" type="button" data-rep-csv>${ICON.save}CSV exportieren</button></div></div>
      <div class="periods rep-days" role="group" aria-label="Tag">${[0, 1, 2, 3, 4, 5, 6].map((a) => `<button type="button" data-rd="${a}" aria-pressed="${r.ago === a}">${a === 0 ? 'Heute' : a === 1 ? 'Gestern' : fmtD(new Date(dayStart(a)).toISOString().slice(0, 10))}</button>`).join('')}</div>
      <div class="bk">${card('euro', 'Umsatz (abgeholt)', eur(r.rev), 'Rabatt ' + eur(r.disc) + ' · Pfand ' + eur(r.dep))}${card('bag', 'Abholungen', r.done, r.open ? r.open + ' noch offen' : '')}${card('x', 'Storno-Quote', pc(r.storno), r.canc.length + ' storniert')}${card('star', 'Kronkorken', '+' + num(r.kkOut), r.kkIn ? num(r.kkIn) + ' eingelöst' : 'Demo-Konto')}</div>
      <div class="bgrid two">
        <section class="bcard"><h3>Top-Produkte <small>Umsatz</small></h3>${r.top.map((t) => `<div class="toprow"><span class="art">${ART.product(prod(t.id) || base(t.id), { plain: true })}</span><span><b>${esc(nm(t.id))}</b><small>${t.q}× verkauft</small></span><em>${eur(t.rev)}</em></div>`).join('') || '<p class="nx-empty">Keine Verkäufe.</p>'}</section>
        <section class="bcard"><h3>Lagerwarnungen <small>${r.ago ? 'nur für heute' : r.low.length + ' Produkte'}</small></h3>${r.low.length ? `<ul class="rep-low">${r.low.map((p) => `<li><b>${esc(p.name)}</b><span>${avail(p.id)} verfügbar · Min. ${p.min}</span></li>`).join('')}</ul>` : '<p class="nx-empty">Keine Warnungen.</p>'}</section>
      </div>
      <section class="bcard"><h3>Bestellungen dieser Demo <small>${own.length} · dazu ${r.rows.filter((o) => !o.live).length} Beispiel-Bestellungen</small></h3>${own.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Zeit</th><th>Code</th><th>Kunde</th><th>Status</th><th class="num">Summe</th></tr></thead><tbody>${own.map((o) => `<tr><td>${hhmm(o.createdAt)}</td><td><b>${esc(o.code)}</b></td><td>${esc(o.name)}</td><td><span class="status-pill s-${o.status}">${STATUS[o.status]}</span></td><td class="num">${eur(o.totals.total)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="nx-empty">An diesem Tag keine Bestellungen in dieser Demo.</p>'}</section>
      <p class="fine">Drucken nutzt den Druckdialog des Browsers. Die CSV-Datei wird auf diesem Gerät erzeugt, nichts wird hochgeladen. Kronkorken: nur das Demo-Konto auf diesem Gerät.</p>`;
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
    dirty(); commit('products', 'stock', 'cart'); Biz.closeDrawer(); toast(p.name + ' · ' + txt, 'tag', U().undoAct(snap, 'Aktion'));
  }
  function delPromo(id) {
    const x = S.promos.find((q) => q.id === id); if (!x) return; const snap = JSON.stringify(S), p = prod(x.pid);
    S.promos = S.promos.filter((q) => q !== x); addLog((p ? p.name : x.pid) + ': Aktion entfernt'); dirty(); commit('products', 'stock', 'cart'); toast('Aktion entfernt.', 'check', U().undoAct(snap, 'Entfernen'));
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
      <p class="full fine">Vape-Produkte (18+) sind ausgeschlossen. Der Aktionspreis gilt für neue Warenkörbe; bestehende Reservierungen behalten ihre Preise. Abholrabatt kommt wie gewohnt dazu.</p>
      <div class="full oc-a"><button class="bbtn pri" type="submit">${ICON.tag}Aktion speichern</button></div></form>`;
  }
  const pRead = (f) => { const fd = new FormData(f); return { pid: String(fd.get('pid')), pct: int(fd.get('pct'), 0), from: String(fd.get('from')), to: String(fd.get('to')) }; };
  function promoPv(f) {
    const x = pRead(f), p = prod(x.pid), el = $('#bzPrPv'); if (!el) return;
    const e = promoErr(x, p); if (e) { el.className = 'full pr-pv bad'; el.textContent = e; return; }
    const sp = salePrice(p.list, x.pct), m0 = U().marg(p.list, p.cost), m1 = U().marg(sp, p.cost);
    el.className = 'full pr-pv' + (m1 < .15 ? ' bad' : ''); el.innerHTML = `<b>${eur(p.list)} → ${eur(sp)}</b> · Marge ${pc(m0)} → <b>${pc(m1)}</b>${m1 < .15 ? ' · unter 15 %' : ''}<br><small>Einkauf (Bsp.) ${eur(p.cost)} · ${fmtD(x.from)} bis ${fmtD(x.to)} · Banner: „${esc(p.name)} −${x.pct} %“</small>`;
  }

  /* ---------- Theke: Vollbild für das Tablet an der Kasse ---------- */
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
    const L = S.orders.filter((o) => OPEN.includes(o.status)).sort((a, b) => (!!(b.here && b.status === 'ready') - !!(a.here && a.status === 'ready')) || pickupAt(a) - pickupAt(b));
    const here = L.filter((o) => o.here), ready = L.filter((o) => o.status === 'ready').length;
    const nx = { new: ['accepted', 'Annehmen'], accepted: ['preparing', 'Vorbereiten'], preparing: ['ready', 'Abholbereit'] };
    const foc = document.activeElement && el.contains(document.activeElement) ? document.activeElement.dataset.os || document.activeElement.className : '';
    el.innerHTML = `<header class="thk-h"><b>Theke</b><span class="thk-clock">${hm(berlin().min)}</span><span class="thk-wl${wl ? ' on' : ''}">${wl ? 'Bildschirm bleibt an' : navigator.wakeLock ? 'Bildschirm kann ausgehen' : 'Bildschirm-Sperre: vom Browser nicht steuerbar'}</span><span class="thk-sp"></span><span class="thk-n">${ready} abholbereit · ${L.length} offen</span><button class="bbtn" type="button" data-scan aria-label="Abholcode scannen">${ICON.camera}<span>Scannen</span></button><button class="bbtn" type="button" data-thk-x aria-label="Theke beenden">${ICON.x}<span>Beenden</span></button></header>
      ${here.length ? `<div class="thk-here" role="status">${ICON.pin}<b>Ist da:</b> ${here.map((o) => esc(o.code) + ' · ' + esc(o.name)).join(' · ')}</div>` : ''}
      <div class="thk-g">${L.slice(0, 12).map((o) => { const t = pickupAt(o), late = t && t < Date.now() - 5 * MIN, n2 = nx[o.status]; return `<article class="thk-c st-${o.status}${o.here ? ' here' : ''}${late ? ' late' : ''}" data-thk-o="${o.id}">
        <div class="thk-ct"><code>${esc(o.code)}</code>${o.here ? `<span class="here">${ICON.pin}Ist da</span>` : ''}</div><b class="thk-nm">${esc(o.name)}</b>
        <span class="thk-t">${esc(o.pickup.time)} Uhr · <time>${t ? inMin(t) : ''}</time></span><span class="status-pill s-${o.status}">${STATUS[o.status]}</span>
        <small>${o.totals.items + (o.reward ? 1 : 0)} Produkte · ${eur(o.totals.total)}${o.adult ? ' · <b class="thk-18">18+ Ausweis</b>' : ''}</small>
        ${o.status === 'ready' ? `<button type="button" class="thk-go hold" data-os="${o.id}|done">${ICON.check}Halten zum Übergeben</button>` : n2 ? `<button type="button" class="bbtn" data-os="${o.id}|${n2[0]}">${n2[1]}</button>` : ''}</article>`; }).join('') || '<p class="thk-e">Keine offenen Abholungen.</p>'}</div>
      <p class="thk-f">Demo · auf diesem Gerät · Esc beendet</p>`;
    /* Fokus bleibt in der Theke, auch wenn die fokussierte Karte gerade übergeben wurde */
    if (foc || el.contains(document.activeElement) === false && document.activeElement === document.body) (el.querySelector(`[data-os="${foc}"]`) || el.querySelector('.thk-go, [data-thk-x]')).focus({ preventScroll: true });
  }

  /* ---------- Scanner: BarcodeDetector + Kamera, wo der Browser es kann; sonst Eingabe ---------- */
  let cam = null, camT = 0, scRet = null;
  const scEl = () => $('#bzScan'), canCam = () => 'BarcodeDetector' in window && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  function scan() {
    const el = scEl(); if (!el.hidden) return; scRet = document.activeElement; const has = canCam();
    el.innerHTML = `<div class="scan-b" role="dialog" aria-modal="true" aria-labelledby="bzScL"><div class="scan-h"><h3 id="bzScL">Abholcode scannen</h3><button class="bz-ib" type="button" data-scan-x aria-label="Scanner schließen">${ICON.x}</button></div>
      ${has ? `<div class="scan-v"><video id="bzScV" playsinline muted aria-label="Kamerabild"></video><i class="scan-f" aria-hidden="true"></i><button class="bbtn pri" type="button" data-scan-cam>${ICON.camera}Kamera starten</button></div><p class="fine">Das Kamerabild wird nur in diesem Browser ausgewertet. Nichts wird hochgeladen oder gespeichert.</p>`
        : `<p class="scan-no" id="bzScNo">${ICON.info}<span>Dieser Browser kann Codes nicht mit der Kamera lesen. Bitte den Abholcode eintippen – er steht unter dem QR-Code in der Kunden-App.</span></p>`}
      <form id="bzScF" class="bz-bar"><label class="sr" for="bzScIn">Abholcode</label><input class="b-inp" id="bzScIn" placeholder="z. B. SD-4828 oder 4828" autocomplete="off" autocapitalize="characters"><button class="bbtn pri" type="submit">${ICON.search}Prüfen</button></form>
      <div id="bzScR" aria-live="polite"></div></div>`;
    el.hidden = false; requestAnimationFrame(() => el.classList.add('on'));
    (el.querySelector(has ? '[data-scan-cam]' : '#bzScIn') || el).focus({ preventScroll: true });
  }
  function scanClose() { const el = scEl(); if (el.hidden) return; camStop(); el.classList.remove('on'); el.hidden = true; el.innerHTML = ''; const r = scRet; scRet = null; if (r && r.isConnected) r.focus({ preventScroll: true }); }
  function camStop() { clearTimeout(camT); if (cam) cam.getTracks().forEach((t) => t.stop()); cam = null; const v = $('#bzScV'); if (v) v.srcObject = null; const s = scEl(); if (s) s.classList.remove('live'); }
  async function camStart() {
    const v = $('#bzScV'), r = $('#bzScR'); if (!v || cam) return;
    try {
      const fm = BarcodeDetector.getSupportedFormats ? await BarcodeDetector.getSupportedFormats() : ['qr_code'];
      if (!fm.includes('qr_code')) throw Object.assign(new Error('qr'), { name: 'NoQR' });
      const det = new BarcodeDetector({ formats: ['qr_code'] });
      cam = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      v.srcObject = cam; await v.play(); scEl().classList.add('live'); r.innerHTML = '<p class="scan-m">QR-Code der Kundin oder des Kunden in den Rahmen halten …</p>';
      const tick = async () => {
        if (!cam) return;
        try { const hit = (await det.detect(v)).map((x) => x.rawValue).find((x) => /SD-?\s?\d{3,5}/i.test(x)); if (hit) return found(hit); } catch (e) { /* nächstes Bild */ }
        camT = setTimeout(tick, 180);
      };
      tick();
    } catch (e) {
      camStop(); r.innerHTML = `<p class="scan-m bad">${e.name === 'NotAllowedError' ? 'Kamera-Zugriff wurde nicht erlaubt.' : e.name === 'NoQR' ? 'Dieser Browser kann keine QR-Codes erkennen.' : 'Kamera nicht verfügbar.'} Bitte den Code eintippen.</p>`; $('#bzScIn').focus();
    }
  }
  function found(raw) {
    camStop(); const m = /SD-?\s?(\d{3,5})/i.exec(raw), c = Biz.checkCode(m ? m[1] : raw), r = $('#bzScR'); if (!r) return;
    if (navigator.vibrate && S.ui.haptic) try { navigator.vibrate(c.ok ? 20 : [20, 60, 20]); } catch (e) { /* egal */ }
    r.innerHTML = `<div class="scan-res ${c.ok ? 'ok' : c.o ? 'warn' : 'bad'}"><p>${esc(c.msg)}</p>${c.o ? `<div class="oc-a">${c.ok ? `<button type="button" class="thk-go hold" data-os="${c.o.id}|done">${ICON.check}Halten zum Übergeben</button>` : ''}<button class="bbtn" type="button" data-scan-open="${c.o.id}">Bestellung öffnen</button></div>` : ''}</div>`;
    const b = r.querySelector('button'); if (b) b.focus({ preventScroll: true });
  }

  /* ---------- Ereignisse (aus Biz.wire delegiert) ---------- */
  function click(c) {
    let b;
    if (c('[data-thk]')) { thk(true); return true; }
    if (c('[data-thk-x]')) { thk(false); return true; }
    if (c('[data-scan-x]') || (c('#bzScan') && !c('.scan-b'))) { scanClose(); return true; }
    if (c('[data-scan-cam]')) { camStart(); return true; }
    if ((b = c('[data-scan-open]'))) { const id = b.dataset.scanOpen; scanClose(); thk(false); if (V().page !== 'orders') Biz.go('orders'); Biz.drawer('order', id); return true; }
    if (c('[data-scan]')) { scan(); return true; }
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
    if (f.id === 'bzScF') found($('#bzScIn').value);
  }
  function init(D) {
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !Biz.isOpen()) return;
      if (!scEl().hidden) { e.preventDefault(); e.stopImmediatePropagation(); scanClose(); } else if (thkOn()) { e.preventDefault(); e.stopImmediatePropagation(); thk(false); }
    }, true);
    D.addEventListener('close', () => { scanClose(); thk(false); });
    document.addEventListener('visibilitychange', () => { if (thkOn() && document.visibilityState === 'visible') wake(true); if (document.hidden) camStop(); });
  }
  /* Nach jedem Neuaufbau des Dashboards: Theke mitziehen */
  const sync = () => { if (thkOn()) thkDraw(); };
  return { goals, report, promoCard, promoForm, promoPv, promoErr, addPromo, fmtD, thk, scan, click, submit, init, sync, thkOn };
})();
