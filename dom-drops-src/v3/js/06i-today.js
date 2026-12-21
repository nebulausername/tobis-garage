/* ==========================================================================
   HÄNDLER-DASHBOARD · „Jetzt erledigen“ (Masterplan Admin §3, Stufe 4)
   Inbox-Prinzip: eine Karte pro Aufgabe, nach Dringlichkeit sortiert, genau ein Haupt-Knopf.
   Wischen nach rechts = erledigt, nach links = später (2 Std.); dasselbe per Knopf (Tastatur/Maus).
   Erledigt gilt für heute, „später“ bis zur Uhrzeit. Dazu: Bestell-Liste für den Lieferanten.
   Alles aus den lokalen (Demo-)Daten berechnet; Nachrichten landen nur in der Warteschlange.
   ========================================================================== */
const BizToday = (() => {
  const SNZ = 2 * 3600e3, MAXV = 4, PR = ['Jetzt', 'Heute', 'Bald', 'Info'], PC = ['p0', 'p1', 'p2', 'p3'];
  const U = () => Biz.U, toast = (...a) => Biz.toast(...a);
  function st() {
    const s = S.settings, t = s.today && typeof s.today === 'object' ? s.today : (s.today = {}), d = todayISO();
    t.done = t.done && typeof t.done === 'object' ? t.done : {}; t.snz = t.snz && typeof t.snz === 'object' ? t.snz : {};
    t.ol = Array.isArray(t.ol) ? t.ol.filter((x) => x && typeof x.id === 'string' && Number.isFinite(x.n) && x.n > 0).slice(0, 40) : [];
    Object.keys(t.done).forEach((k) => { if (t.done[k] !== d) delete t.done[k]; });
    Object.keys(t.snz).forEach((k) => { if (!(t.snz[k] > Date.now())) delete t.snz[k]; });
    t.n = t.n && t.n.d === d ? t.n : { d, c: 0 };
    return t;
  }
  const pname = (id) => (products().find((p) => p.id === id) || { name: id }).name;
  const when = (d) => (d <= 0 ? 'heute' : d === 1 ? 'morgen' : 'in ' + d + ' Tagen');
  const dayDE = (t) => new Date(t).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' });

  /* Aufgaben: { id, p (0 = jetzt … 3 = Info), ic, t, sub, b (Knopf), a (Aktion) } */
  function tasks() {
    const u = U(), out = [], t = st();
    const here = u.hereNow(); if (here.length) out.push({ id: 'here', p: 0, ic: 'pin', t: here.length + ' Kund' + (here.length > 1 ? 'en' : 'e') + ' an der Theke eingecheckt', sub: 'seit ' + Math.max(1, Math.round((Date.now() - Math.min(...here.map((n) => n.t))) / 60000)) + ' Min. · Einkauf buchen', b: 'Zur Theke', a: 'go:orders' });
    const R = u.reqs(); if (R.length) out.push({ id: 'req', p: 1, ic: 'flame', t: R.length + ' Challenge-Anfrage' + (R.length > 1 ? 'n' : '') + ' offen', sub: R.slice(0, 2).map((x) => x.ch.n || x.ch.name || 'Challenge').join(' · ') + ' · Ziel: Antwort in < 2 Std.', b: 'Ergebnis eintragen', a: 'go:orders' });
    if (typeof dtFridays === 'function' && S.wk && Array.isArray(S.wk.tm)) {
      const f = dtFridays()[0], gap = Math.round((Date.parse(f) - Date.parse(todayISO())) / 864e5), open = dtList().filter((b) => b.d === f && (b.st === 'angefragt' || b.st === 'warteliste')).length, ok = dtList().filter((b) => b.d === f && b.st === 'zugesagt').length;
      if (gap <= 2 && (open || ok)) out.push({ id: 'dt-' + f, p: gap === 0 ? 0 : 1, ic: 'cal', t: 'Drehtag ' + when(gap) + ' · 17–19 Uhr', sub: (open ? open + ' Anfrage' + (open > 1 ? 'n' : '') + ' noch nicht vergeben' : '') + (open && ok ? ' · ' : '') + (ok ? ok + ' zugesagt' : ''), b: open ? 'Plätze vergeben' : 'Liste ansehen', a: 'go:orders' });
    }
    u.openVs().forEach((v) => { const d = vDaysLeft(v); if (d == null || d > 2) return; out.push({ id: 'vx-' + v.id, p: d <= 1 ? 1 : 2, ic: 'gift', t: 'Gutschein von ' + u.cName(v.cust) + ' läuft ' + when(d) + ' ab', sub: eur(vVal(v)) + ' ab ' + eur(vMinOf(v)) + ' Einkauf · ' + v.id, b: 'Erinnerung senden', a: 'vx:' + v.id }); });
    const inList = new Set(t.ol.map((x) => x.id));
    const fcs = u.reachList().filter((x) => x.f.days <= 3).slice(0, 4); fcs.forEach(({ p }) => inList.add(p.id));
    fcs.forEach(({ p, f }) => { if (t.ol.some((x) => x.id === p.id)) return; out.push({ id: 'fc-' + p.id, p: f.days < 1 ? 0 : 1, ic: 'alert', t: p.name + ' reicht noch ' + u.daysTxt(f.days), sub: f.av + ' verfügbar · Vorschlag: ' + f.order + ' nachbestellen', b: 'Auf Bestell-Liste', a: 'ol:' + p.id + ':' + f.order }); });
    const low = lowList().filter((p) => !inList.has(p.id)).length; if (low) out.push({ id: 'low', p: 2, ic: 'box', t: (fcs.length ? 'Dazu ' : '') + low + ' Produkt' + (low > 1 ? 'e' : '') + ' unter Mindestbestand', sub: 'Lager prüfen und nachbestellen', b: 'Ansehen', a: 'low' });
    try { const rc = revenueCheck(); if (rc.flag) out.push({ id: 'rev', p: 2, ic: 'chart', t: 'Umsatz ' + (rc.part ? 'heute' : 'am letzten Öffnungstag') + ' ungewöhnlich ' + (rc.z > 0 ? 'hoch' : 'niedrig'), sub: eur(Math.round(rc.x)) + ' · üblich ' + eur(Math.round(rc.lo)) + '–' + eur(Math.round(rc.hi)), b: 'Tagesabschluss', a: 'go:report' }); } catch (e) { /* Prognose ohne Daten */ }
    const M = Biz.msg; if (M && M.over()) out.push({ id: 'smsb', p: 2, ic: 'euro', t: 'SMS-Kosten über dem Budget', sub: 'Profil „Sparsam“ oder Kanäle anpassen', b: 'Nachrichten', a: 'go:msgs' });
    const ch = u.churnN(); if (ch) out.push({ id: 'churn', p: 3, ic: 'users', t: ch + ' Mitglied' + (ch > 1 ? 'er' : '') + ' länger nicht da als sonst', sub: 'Win-back: persönlich ansprechen', b: 'Ansehen', a: 'churn' });
    return out.sort((a, b) => a.p - b.p);
  }
  const visible = () => { const t = st(); return tasks().filter((x) => !t.done[x.id] && !t.snz[x.id]); };
  const count = () => visible().length;
  function badge(n) { try { if (navigator.setAppBadge) n ? navigator.setAppBadge(n) : navigator.clearAppBadge(); } catch (e) { /* nicht unterstützt */ } }

  function row(x, i) {
    return `<li class="td-it ${PC[x.p]}" data-tdid="${esc(x.id)}" data-noswipe style="--i:${i}">
      <span class="td-bg td-bgr" aria-hidden="true">${ICON.check}Erledigt</span><span class="td-bg td-bgl" aria-hidden="true">${ICON.clock}Später</span>
      <div class="td-card"><i class="td-ic">${ICON[x.ic] || ICON.info}</i><span class="td-tx"><b>${esc(x.t)}</b><small><em class="td-pr">${PR[x.p]}</em>${esc(x.sub)}</small></span>
        <span class="td-ac"><button type="button" class="bbtn${x.p < 1 ? ' pri' : x.p < 2 ? ' ok' : ''}" data-tda="${esc(x.a)}" data-tdfor="${esc(x.id)}">${esc(x.b)}</button>
        <button type="button" class="td-ib" data-tddone="${esc(x.id)}" aria-label="Erledigt: ${esc(x.t)}" title="Erledigt">${ICON.check}</button><button type="button" class="td-ib" data-tdsnz="${esc(x.id)}" aria-label="Später (2 Std.): ${esc(x.t)}" title="Später (2 Std.)">${ICON.clock}</button></span></div></li>`;
  }
  function olHTML(t) {
    if (!t.ol.length) return '';
    const n = t.ol.reduce((a, x) => a + x.n, 0);
    return `<div class="td-ol"><h4>${ICON.box}Bestell-Liste <small>${t.ol.length} Produkt${t.ol.length > 1 ? 'e' : ''} · ${n} Stück</small></h4>
      <ul>${t.ol.map((x) => `<li><span>${esc(pname(x.id))}</span><span class="td-st"><button type="button" class="td-ib" data-tdq="${esc(x.id)}|-1" aria-label="Weniger ${esc(pname(x.id))}">−</button><b>${x.n}</b><button type="button" class="td-ib" data-tdq="${esc(x.id)}|1" aria-label="Mehr ${esc(pname(x.id))}">+</button></span></li>`).join('')}</ul>
      <div class="td-olb"><button type="button" class="bbtn pri" data-tdshare>${ICON.share || ICON.receipt}Für Lieferanten teilen</button><button type="button" class="bbtn" data-tdolclr>${ICON.trash}Leeren</button></div></div>`;
  }
  function panel() {
    const t = st(), all = tasks(), L = all.filter((x) => !t.done[x.id] && !t.snz[x.id]), sn = all.filter((x) => t.snz[x.id]).length, dn = t.n.c;
    badge(L.length);
    const tot = L.length + dn, pc = tot ? Math.round(dn / tot * 100) : 100;
    return `<section class="bcard next td" id="bzToday"><h3>Jetzt erledigen <span class="td-n${L.length ? '' : ' z'}" aria-live="polite">${L.length ? L.length + ' offen' : 'alles erledigt'}</span>
        <small class="td-prog" title="Heute erledigt"><span class="td-ring" style="--p:${pc}" aria-hidden="true"></span>${dn} erledigt</small></h3>
      ${L.length ? `<p class="td-hint">Wischen: nach rechts erledigt, nach links später. Oder die Knöpfe rechts.</p><ol class="td-list">${(Biz.V.tdAll ? L : L.slice(0, MAXV)).map(row).join('')}</ol>${L.length > MAXV ? `<button type="button" class="lnk td-more" data-tdall aria-expanded="${!!Biz.V.tdAll}">${Biz.V.tdAll ? 'Weniger zeigen' : 'Alle ' + L.length + ' zeigen (' + (L.length - MAXV) + ' weitere)'}</button>` : ''}`
        : `<div class="td-empty"><span class="td-party" aria-hidden="true">🎉</span><b>Alles erledigt.</b><small>${dn ? dn + ' Aufgabe' + (dn > 1 ? 'n' : '') + ' heute geschafft.' : 'Gerade ist nichts offen.'} Neues taucht hier automatisch auf.</small></div>`}
      ${sn ? `<p class="td-sn">${ICON.clock}${sn} auf später gelegt <button type="button" class="lnk" data-tdunsnz>Zurückholen</button></p>` : ''}
      ${olHTML(t)}</section>`;
  }

  /* ---------- Aktionen ---------- */
  function fly(id, dir, after) {
    const el = document.querySelector(`.td-it[data-tdid="${CSS.escape(id)}"]`);
    if (!el || RM()) return after();
    el.style.transition = 'transform 220ms cubic-bezier(.22,1,.36,1), opacity 220ms ease'; el.style.transform = `translate3d(${dir * 110}%,0,0)`; el.style.opacity = '0';
    setTimeout(() => { el.style.height = el.offsetHeight + 'px'; el.offsetHeight; el.style.transition = 'height 180ms ease, margin 180ms ease'; el.style.height = '0'; el.style.marginTop = '-6px'; setTimeout(after, 170); }, 200);
  }
  function mark(id, how, silent) {
    const t = st(), snap = JSON.stringify({ done: t.done, snz: t.snz, n: t.n, ol: t.ol });
    if (how === 'done') { t.done[id] = todayISO(); t.n.c++; } else t.snz[id] = Date.now() + SNZ;
    save();
    const fin = () => { Biz.render(); if (!silent) toast(how === 'done' ? 'Erledigt' : 'Auf später gelegt (2 Std.)', how === 'done' ? 'check' : 'clock', { label: 'Rückgängig', fn: () => { Object.assign(st(), JSON.parse(snap)); save(); Biz.render(); toast('Rückgängig gemacht', 'refresh'); } }); };
    fly(id, how === 'done' ? 1 : -1, fin);
  }
  function addOl(pid, n) { const t = st(), x = t.ol.find((y) => y.id === pid); if (x) x.n += n; else t.ol.push({ id: pid, n }); }
  function shareText() {
    const t = st(), s = S.settings;
    return 'Bestellung ' + s.name + ' (' + dayDE(Date.now()) + ')\n' + t.ol.map((x) => '• ' + x.n + '× ' + pname(x.id)).join('\n') + '\n\nLieferung an: ' + s.address + '\nDanke!';
  }
  async function share() {
    const txt = shareText();
    try { if (navigator.share) { await navigator.share({ title: 'Bestellung ' + S.settings.name, text: txt }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(txt); toast('Bestell-Liste kopiert, z. B. in WhatsApp einfügen', 'check'); } catch (e) { toast('Kopieren nicht möglich. Bitte die Liste abschreiben.', 'alert'); }
  }
  function act(a, id) {
    const [k, x, y] = a.split(':'), u = U(), V = Biz.V;
    if (k === 'go') return Biz.go(x);
    if (k === 'low') { V.pf = 'low'; return Biz.go('products'); }
    if (k === 'churn') { V.cf = 'risk'; V.cn = 40; return Biz.go('customers'); }
    if (k === 'ol') { addOl(x, Math.max(1, int(y, 1))); mark(id, 'done', true); toast(pname(x) + ' auf die Bestell-Liste (' + Math.max(1, int(y, 1)) + ')', 'box'); return; }
    if (k === 'vx') {
      const v = S.vouchers.find((z) => z.id === x); if (!v) return;
      const c = (custs().find((z) => z.id === v.cust) || {}), nm = String(c.name || u.cName(v.cust) || '').split(' ')[0] || 'du';
      const n = Biz.msg ? Biz.msg.enqueue('vch_exp', { name: nm, code: v.id, datum: v.exp ? dayDE(v.exp) : '', wert: eur(vVal(v)) }) : 0;
      mark(id, 'done', true);
      toast(n ? 'Erinnerung an ' + nm + ' in der Warteschlange · nicht versendet (Stufe 1)' : 'Für „Gutschein läuft ab“ ist kein Kanal an (Nachrichten)', n ? 'mail' : 'info');
    }
  }
  function click(c) {
    let b;
    if ((b = c('[data-tda]'))) { act(b.dataset.tda, b.dataset.tdfor); return true; }
    if ((b = c('[data-tddone]'))) { mark(b.dataset.tddone, 'done'); return true; }
    if ((b = c('[data-tdsnz]'))) { mark(b.dataset.tdsnz, 'snz'); return true; }
    if (c('[data-tdall]')) { Biz.V.tdAll = !Biz.V.tdAll; Biz.render(); return true; }
    if (c('[data-tdunsnz]')) { st().snz = {}; save(); Biz.render(); toast('Wieder in der Liste', 'refresh'); return true; }
    if ((b = c('[data-tdq]'))) { const [id, d] = b.dataset.tdq.split('|'), t = st(), x = t.ol.find((y) => y.id === id); if (x) { x.n += int(d, 0); if (x.n <= 0) t.ol = t.ol.filter((y) => y !== x); save(); Biz.render(); } return true; }
    if (c('[data-tdshare]')) { share(); return true; }
    if (c('[data-tdolclr]')) { const t = st(), snap = t.ol.slice(); t.ol = []; save(); Biz.render(); toast('Bestell-Liste geleert', 'trash', { label: 'Rückgängig', fn: () => { st().ol = snap; save(); Biz.render(); } }); return true; }
    return false;
  }

  /* ---------- Wischen (Touch): rechts = erledigt, links = später ---------- */
  let g = null;
  function tStart(e) {
    g = null; const it = e.target.closest && e.target.closest('.td-it'); if (!it || e.touches.length !== 1 || e.target.closest('button')) return;
    const t = e.touches[0]; g = { it, cd: it.querySelector('.td-card'), x0: t.clientX, y0: t.clientY, on: false, x: 0 };
  }
  function tMove(e) {
    if (!g) return; const t = e.touches[0], dx = t.clientX - g.x0, dy = t.clientY - g.y0;
    if (!g.on) { if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.6) { g.on = true; g.x0 = t.clientX; g.cd.style.transition = 'none'; } else if (Math.abs(dy) > 10) g = null; return; }
    g.x = t.clientX - g.x0; const W = g.it.clientWidth, x = Math.abs(g.x) > W * .5 ? Math.sign(g.x) * (W * .5 + (Math.abs(g.x) - W * .5) * .3) : g.x;
    g.cd.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; g.it.classList.toggle('sw-r', g.x > 0); g.it.classList.toggle('sw-l', g.x < 0); g.it.classList.toggle('arm', Math.abs(g.x) > W * .3);
  }
  function tEnd() {
    const s = g; g = null; if (!s || !s.on) return;
    const W = s.it.clientWidth, ok = Math.abs(s.x) > W * .3;
    s.cd.style.transition = 'transform 200ms cubic-bezier(.22,1,.36,1)';
    if (!ok) { s.cd.style.transform = ''; s.it.classList.remove('sw-r', 'sw-l', 'arm'); return; }
    if (typeof buzz === 'function') buzz(10);
    s.cd.style.transform = ''; s.it.style.transform = `translate3d(${s.x}px,0,0)`;
    mark(s.it.dataset.tdid, s.x > 0 ? 'done' : 'snz');
  }
  document.addEventListener('touchstart', tStart, { passive: true });
  document.addEventListener('touchmove', tMove, { passive: true });
  document.addEventListener('touchend', tEnd); document.addEventListener('touchcancel', () => { if (g && g.on) { g.cd.style.transform = ''; g.it.classList.remove('sw-r', 'sw-l', 'arm'); } g = null; });

  return { panel, tasks, count, click, shareText, _st: st };
})();
