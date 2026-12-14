/* ==========================================================================
   SÖMMERDA DRINKS · Teambereich (Simulation)
   Eigener Link. Vor dem Entsperren wird kein Datensatz gezeichnet.
   PIN nur als gesalzener SHA-256-Hash in der Konfiguration; Sitzung nur im
   Arbeitsspeicher (Neuladen = neue PIN). Gespeichert werden nur Fehlversuche.
   Das ist ausdrücklich KEIN Schutz für echte Daten.
   ========================================================================== */
const TM = SD_CONFIG.team, S = SD_CONFIG.store;
const GATE_KEY = 'sd.team.v1';
const gst = () => { try { const v = JSON.parse(LS.get(GATE_KEY) || 'null'); if (v && v.v === 1) return v; } catch (e) { /* defekt → neu */ } return { v: 1, fails: {}, lock: {} }; };
const gsave = (g) => LS.set(GATE_KEY, JSON.stringify(g));
let who = TM.staff[0].id, sess = null, tab = 'abholung', idleT = 0, lastAct = 0, gT = 0, checking = false;
const can = (r) => sess && (r === 'all' || sess.role === r);
const by = () => (sess ? sess.role : 'team');
const today = () => T.dayKey(C.now());
const aud = (db, action, note) => { db.audit.unshift({ ts: C.now(), role: by(), action, note: note || '' }); db.audit.length = Math.min(db.audit.length, 200); };
const cents = (v) => { const n = Number(String(v || '').replace(/\s|€/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return Number.isFinite(n) ? Math.round(n * 100) : NaN; };
const maskMail = (e) => { if (!e) return '–'; const [u, d] = String(e).split('@'); return (u[0] || '') + '•••@' + (d || ''); };
const maskPhone = (p) => { if (!p) return '–'; const tot = (p.match(/\d/g) || []).length; let n = 0; return p.replace(/\d/g, (c) => (++n <= 2 || n > tot - 3 ? c : '•')); };

/* ---------- Zugang ---------- */
async function sha256(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join(''); }
function gMsg(t) { $('#gMsg').textContent = t || ''; }
function gateUI(msg) {
  $('#gWho').innerHTML = TM.staff.map((s) => `<button type="button" data-who="${s.id}" aria-pressed="${s.id === who}">${esc(s.name)}</button>`).join('');
  gMsg(msg); gateTick();
}
function gateTick() {
  clearTimeout(gT);
  const g = gst(), until = g.lock[who] || 0, sec = Math.ceil((until - Date.now()) / 1000), pin = $('#gPin'), go = $('#gGo');
  if (sec > 0) { pin.disabled = true; go.disabled = true; gMsg('Zu viele Fehlversuche. Neuer Versuch in ' + sec + ' s.'); gT = setTimeout(gateTick, 1000); return; }
  if (until) { delete g.lock[who]; gsave(g); gMsg(''); }
  pin.disabled = false; go.disabled = false;
}
async function tryPin(e) {
  if (e) e.preventDefault();
  if (checking) return;
  const pin = $('#gPin'), v = pin.value.replace(/\D/g, ''), g = gst();
  if ((g.lock[who] || 0) > Date.now()) { gateTick(); return; }
  if (v.length !== 6) { pin.setAttribute('aria-invalid', 'true'); gMsg('Bitte genau 6 Ziffern eingeben.'); pin.focus(); return; }
  if (!(window.crypto && crypto.subtle)) { gMsg('Prüfung nur über HTTPS oder localhost möglich.'); return; }
  const s = TM.staff.find((x) => x.id === who); checking = true;
  let ok = false;
  try { ok = (await sha256(s.salt + v)) === s.hash; } finally { checking = false; }
  pin.value = '';
  const g2 = gst();
  if (ok) { g2.fails[who] = 0; delete g2.lock[who]; gsave(g2); pin.removeAttribute('aria-invalid'); unlock(s); return; }
  g2.fails[who] = (g2.fails[who] || 0) + 1;
  const rest = TM.maxTries - g2.fails[who];
  if (rest <= 0) { g2.fails[who] = 0; g2.lock[who] = Date.now() + TM.lockSec * 1000; }
  gsave(g2); pin.setAttribute('aria-invalid', 'true');
  if (!RM()) $('#gateForm').animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }], { duration: 300 });
  if (rest <= 0) gateTick(); else { gMsg('PIN nicht korrekt.' + (rest <= 2 ? ' Noch ' + plural(rest, 'Versuch', 'Versuche') + ' bis zur Sperre.' : '')); pin.focus(); }
}
function unlock(s) {
  sess = { id: s.id, role: s.role, name: s.name }; tab = 'abholung';
  $('#gate').hidden = true; const app = $('#app'); app.hidden = false;
  C.load(); C.tick(); seen = new Set(C.db.orders.map((o) => o.id));
  app.innerHTML = shell(); icons(app); render(); idle(); scrollTo(0, 0);
  const h = $('#tH'); if (h) h.focus({ preventScroll: true });
  live('Entsperrt als ' + s.name + '.');
}
function lock(msg, out) {
  if (!sess && $('#app').hidden) return;
  sess = null; clearTimeout(idleT); Dlg.reset(); cl.sel = null; fin = null;
  const app = $('#app'); app.innerHTML = ''; app.hidden = true; $('#gate').hidden = false;
  if (out) who = TM.staff[0].id;
  gateUI(msg || ''); $('#gPin').value = '';
}
function idle() { lastAct = Date.now(); clearTimeout(idleT); if (sess) idleT = setTimeout(() => lock('Automatisch gesperrt nach ' + TM.lockMin + ' Minuten ohne Eingabe.'), TM.lockMin * 6e4); }
['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((ev) => addEventListener(ev, () => { if (sess) idle(); }, { passive: true, capture: true }));
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && sess && Date.now() - lastAct > TM.lockMin * 6e4) lock('Automatisch gesperrt nach ' + TM.lockMin + ' Minuten ohne Eingabe.'); });
addEventListener('pagehide', () => lock(''));
addEventListener('pageshow', (e) => { if (e.persisted && !sess) lock(''); });

/* ---------- Rahmen ---------- */
const TABS = [
  { id: 'abholung', label: 'Abholungen', i: 'bag', r: 'all' },
  { id: 'bestand', label: 'Bestand', i: 'box', r: 'all' },
  { id: 'club', label: 'Kundenclub', i: 'users', r: 'inhaber' },
  { id: 'setup', label: 'Einstellungen', i: 'gear', r: 'inhaber' }
];
function shell() {
  return `<header class="t-top"><div class="t-top-in"><span class="g-logo" aria-label="${esc(S.name)} Team">${$('.g-logo').innerHTML}</span><span class="t-role">${esc(sess.name)}</span>
    <span class="t-clock" id="tClock" aria-live="off"></span>
    <button class="btn btn-s" type="button" data-act="lock">${ic('lock')}<span class="sr-m">Sperren</span></button>
    <button class="btn btn-s" type="button" data-act="logout">${ic('logout')}<span class="sr-m">Abmelden</span></button></div>
    <nav class="t-tabs" role="tablist" aria-label="Bereiche">${TABS.filter((t) => can(t.r)).map((t) => `<button class="t-tab" type="button" role="tab" id="tab-${t.id}" aria-controls="tMain" aria-selected="${t.id === tab}" tabindex="${t.id === tab ? 0 : -1}" data-tab="${t.id}">${ic(t.i)}${t.label}<span class="n" id="n-${t.id}" hidden></span></button>`).join('')}</nav></header>
    <main class="t-main" id="tMain" role="tabpanel" aria-labelledby="tab-${tab}" tabindex="-1"></main>`;
}
function clock() {
  const c = $('#tClock'); if (!c) return; const t = C.now(), off = C.db.clock || 0;
  c.innerHTML = T.dateL(t) + ' ' + T.hm(t) + (off ? '<br><b>Demo-Uhr ' + (off > 0 ? '+' : '−') + fmtOff(Math.abs(off)) + '</b>' : '');
}
const fmtOff = (ms) => { const d = Math.floor(ms / T.DAY), h = Math.round((ms % T.DAY) / 36e5); return (d ? d + ' T ' : '') + (h || !d ? h + ' Std' : ''); };
function badges() {
  const n = C.db.orders.filter((o) => o.state === 'requested').length, b = $('#n-abholung');
  if (b) { b.hidden = !n; b.textContent = n; b.setAttribute('aria-label', n + ' neue Anfragen'); }
}
function setTab(id, focus) {
  if (!TABS.some((t) => t.id === id && can(t.r))) id = 'abholung';
  tab = id; $$('.t-tab').forEach((b) => { const on = b.dataset.tab === id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
  $('#tMain').setAttribute('aria-labelledby', 'tab-' + id); render(); scrollTo(0, 0);
  if (focus) { const h = $('#tH'); if (h) h.focus({ preventScroll: true }); }
}
/* Eingaben und aufgeklappte Details beim Neuzeichnen behalten */
const openDetails = (root) => { const L = $$(root + ' details'); return { n: L.length, on: L.map((d, i) => (d.open ? i : -1)).filter((i) => i >= 0) }; };
const reopen = (root, st) => { const L = $$(root + ' details'); if (L.length === st.n) st.on.forEach((i) => (L[i].open = true)); };
function render() {
  if (!sess) return; const a = document.activeElement, id = a && a.id && $('#tMain').contains(a) ? a.id : '', ss = id && 'selectionStart' in a ? [a.selectionStart, a.selectionEnd] : null;
  const keep = {}; $$('#tMain input[id]:not([type=checkbox]),#tMain textarea[id],#tMain select[id]').forEach((x) => (keep[x.id] = x.value));
  const dOpen = openDetails('#tMain');
  ({ abholung: rPick, bestand: rStock, club: rClub, setup: rSetup })[tab]();
  Object.entries(keep).forEach(([k, v]) => { const x = document.getElementById(k); if (x) x.value = v; });
  reopen('#tMain', dOpen); if (tab === 'abholung') vkWho();
  if (id) { const x = document.getElementById(id); if (x) { x.focus({ preventScroll: true }); if (ss) try { x.setSelectionRange(ss[0], ss[1]); } catch (e) { /* */ } } }
  icons($('#tMain')); clock(); badges();
  if (fin && $('#dlgT').open && !fin.done) { /* Status kann sich im Hintergrund ändern */ const o = C.db.orders.find((x) => x.id === fin.id); if (!o || o.state !== 'ready') { fin.err = o ? 'Status geändert: ' + C.LABEL[o.state] + '.' : 'Vorgang nicht mehr vorhanden.'; rFin(); } }
}

/* ---------- Abholungen ---------- */
const ST_CLS = { requested: 'b-warn', preparing: 'b-vio', ready: 'b-ok', done: 'b-ok', rejected: 'b-err', cancelled: 'b-err', noshow: 'b-err' };
const lastEv = (o) => o.events[o.events.length - 1];
function packLines(o) {
  return `<ul class="pack">${o.lines.map((l) => { const b = l.k === 'b' && C.bundle(l.id); return `<li><b class="num">${l.qty}×</b><span>${esc(l.name)}${b ? `<br><small class="tiny">${b.items.map((id) => esc(C.item(id).name)).join(' · ')}</small>` : ''}</span></li>`; }).join('')}</ul>`;
}
function whoL(o) { const m = o.member && C.member(o.member); return m ? esc(m.name) + ' · ' + m.no : esc(o.contact.name || 'Gast') + ' · Gast'; }
function ocard(o) {
  const now = C.now(), dl = T.dayKey(o.slot.start) === today() ? 'Heute' : T.dateL(o.slot.start), qty = o.lines.reduce((a, l) => a + l.qty, 0);
  const rest = o.state === 'requested' && o.mode === 'reserve' ? Math.ceil((o.created + C.db.cfg.autoRejectMin * T.MIN - now) / T.MIN) : null;
  const early = now < o.slot.end, late = o.state === 'ready' && !early;
  const acts = {
    requested: `<button class="btn btn-p" type="button" data-act="acc" data-id="${o.id}">${ic('check')}Annehmen</button><button class="btn btn-g" type="button" data-act="rej" data-id="${o.id}">Ablehnen</button>`,
    preparing: `<button class="btn btn-p" type="button" data-act="rdy" data-id="${o.id}">${ic('box')}Abholbereit</button><button class="btn btn-g" type="button" data-act="rej" data-id="${o.id}">Ablehnen</button>`,
    ready: `<button class="btn btn-v" type="button" data-act="fin" data-id="${o.id}">${ic('receipt')}Abschließen</button><button class="btn btn-g" type="button" data-act="nos" data-id="${o.id}"${early ? ' disabled' : ''}>${early ? 'Nicht abgeholt ab ' + T.hm(o.slot.end) : 'Nicht abgeholt'}</button>`
  }[o.state] || '';
  return `<article class="ocard s-${o.state}" id="oc-${o.id}" aria-labelledby="on-${o.id}">
    <div class="oc-top"><div class="sp"><div class="oc-no" id="on-${o.id}">${o.no}</div><div class="oc-meta">${whoL(o)}</div></div>
      <div style="text-align:right"><div class="oc-time">${T.hm(o.slot.start)}–${T.hm(o.slot.end)}</div><div class="oc-meta">${dl}</div></div></div>
    <div class="row" style="flex-wrap:wrap;gap:6px"><span class="badge ${ST_CLS[o.state]}">${C.LABEL[o.state]}</span><span class="badge">${o.mode === 'order' ? 'Verbindlich (Sim.)' : 'Reservierung'}</span>${o.source ? `<span class="badge b-vio">Quelle ${esc(o.source)}</span>` : ''}${o.checkStock ? `<span class="badge b-warn">${ic('alert')}Bestand prüfen</span>` : ''}${rest != null ? `<span class="badge ${rest <= 5 ? 'b-err' : 'b-warn'}">${ic('clock')}Auto-Absage in ${Math.max(0, rest)} min</span>` : ''}${late ? '<span class="badge b-err">Zeitfenster vorbei</span>' : ''}${o.contact.info ? `<span class="badge">${ic('bell')}Abholinfo</span>` : ''}</div>
    ${packLines(o)}
    <div class="row small"><span class="sp muted">${plural(qty, 'Artikel', 'Artikel')}${o.dep ? ' · inkl. ' + eur(o.dep) + ' Pfand' : ''}${o.off ? ' · −' + C.ctL(o.off) + ' (' + o.pick + ' Punkte)' : ''}</span><b class="num" style="font-size:17px">${eur(o.total)}</b></div>
    <div class="oc-acts">${acts}</div>
  </article>`;
}
function rPick() {
  const db = C.db, t0 = today();
  const open = db.orders.filter(C.isOpen).sort((a, b) => a.slot.start - b.slot.start);
  const done = db.orders.filter((o) => o.state === 'done' && T.dayKey(o.paidAt) === t0).sort((a, b) => b.paidAt - a.paidAt);
  const other = db.orders.filter((o) => ['rejected', 'cancelled', 'noshow'].includes(o.state) && T.dayKey(lastEv(o).ts) === t0);
  const cnt = (s) => open.filter((o) => o.state === s).length;
  $('#tMain').innerHTML = `
  <div class="t-h"><h2 id="tH" tabindex="-1">Abholungen</h2><span class="badge b-warn">${cnt('requested')} angefragt</span><span class="badge b-vio">${cnt('preparing')} in Arbeit</span><span class="badge b-ok">${cnt('ready')} abholbereit</span></div>
  <label class="pausebar${db.cfg.paused ? ' on' : ''}"><span class="sp"><b>${db.cfg.paused ? 'Neue Abholungen pausiert' : 'Neue Abholungen werden angenommen'}</b><br><span class="tiny">${db.cfg.paused ? 'Kunden sehen „gerade pausiert“. Bestehende Abholungen bleiben.' : 'Bei Andrang oder Personalmangel hier pausieren.'}</span></span><input type="checkbox" class="switch" role="switch" data-chg="pause" ${db.cfg.paused ? 'checked' : ''} aria-label="Neue Abholungen pausieren"></label>
  <form class="codecheck" id="codeForm" novalidate><label class="sr" for="codeIn">Abholcode oder QR-Inhalt</label><input class="input" id="codeIn" maxlength="40" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Code" enterkeyhint="search"><button class="btn btn-v" type="submit">${ic('search')}Code prüfen</button></form>
  <div id="codeErr" aria-live="polite"></div>
  ${open.length ? `<div class="olist">${open.map(ocard).join('')}</div>` : `<div class="card"><p><b>Keine offenen Abholungen.</b></p><p class="small muted">Neue Anfragen erscheinen hier automatisch, auch aus einem anderen Tab.</p></div>`}
  <section class="stack" style="margin-top:20px" aria-labelledby="doneH"><h3 id="doneH">Heute abgeschlossen · ${done.length}</h3>
    ${done.length ? `<div class="dlist">${done.map((o) => `<div class="drow"><span class="ok-dot">${ic('check')}</span><span class="sp"><b>${o.no}</b> · ${whoL(o)}<br><span class="tiny">${T.hm(o.paidAt)} Uhr${o.bon ? ' · Bon ' + esc(o.bon) : ''}${o.survey ? ' · Umfrage beantwortet' : ''}</span></span>${o.earned ? '<span class="badge b-ok">+1 Punkt</span>' : ''}<b class="num">${eur(o.total)}</b></div>`).join('')}</div>` : '<p class="small muted">Noch nichts abgeschlossen.</p>'}
    ${other.length ? `<details class="pd-t"><summary>Abgelehnt, storniert, nicht abgeholt · ${other.length}</summary><div class="dlist">${other.map((o) => `<div class="drow"><span class="sp"><b>${o.no}</b> · ${whoL(o)}<br><span class="tiny">${C.LABEL[o.state]} ${T.hm(lastEv(o).ts)}${lastEv(o).note ? ' · ' + esc(lastEv(o).note) : ''}${lastEv(o).by === 'auto' ? ' · automatisch' : ''}</span></span><b class="num">${eur(o.total)}</b></div>`).join('')}</div></details>` : ''}
  </section>
  <section class="card stack" style="margin-top:20px" aria-labelledby="vkH"><h3 id="vkH">${ic('qr')} Kauf im Laden mit Mitgliedscode</h3>
    <p class="small muted">Ohne Onlineauftrag: genau ein Punkt je Bon, nur mit berechtigtem Warenwert (ohne Pfand, Vapes und Tabak). Der Code wechselt alle 5 Minuten.</p>
    <div class="vk-grid"><label class="field"><span>Mitgliedscode</span><input class="input mono" id="vkCode" maxlength="7" autocomplete="off" autocapitalize="characters" spellcheck="false" data-in="vk"></label>
    <label class="field"><span>Bon-Nummer</span><input class="input mono" id="vkBon" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="z. B. B-40231"></label>
    <label class="field"><span>Berechtigter Warenwert</span><input class="input" id="vkElig" inputmode="decimal" autocomplete="off" placeholder="z. B. 4,90 €"></label></div>
    <p class="small" id="vkWho" aria-live="polite"></p><div id="vkErr" aria-live="polite"></div>
    <button class="btn btn-v" type="button" data-act="vk">${ic('plus')}Punkt buchen</button></section>`;
}
function vkWho() {
  const x = $('#vkWho'), v = ($('#vkCode') || {}).value || ''; if (!x) return;
  const c = v.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (c.length < 6) { x.textContent = ''; return; }
  const m = C.byClubCode(c); x.innerHTML = m ? `${ic('check')} <b>${esc(m.name)}</b> · ${m.no} · ${plural(C.balance(m.id), 'Punkt', 'Punkte')}` : `${ic('alert')} Code unbekannt oder abgelaufen.`;
}
function errBox(sel, msg) { const e = $(sel); if (e) e.innerHTML = msg ? `<p class="err-t" role="alert">${ic('alert')}${esc(msg)}</p>` : ''; }
function codeCheck(e) {
  e.preventDefault();
  const raw = ($('#codeIn').value || '').toUpperCase().trim(), qr = raw.match(/SD-ABH:(SD-\d+):([A-Z0-9]{4})/), c = qr ? qr[2] : raw.replace(/[^A-Z0-9]/g, '');
  if (!c) { errBox('#codeErr', 'Bitte den Abholcode eingeben.'); $('#codeIn').focus(); return; }
  if (c.length === 6 && C.byClubCode(c)) { errBox('#codeErr', 'Das ist ein Mitgliedscode. Bitte unten bei „Kauf im Laden“ eintragen.'); $('#vkCode').value = c; vkWho(); return; }
  const o = C.db.orders.find((x) => C.isOpen(x) && x.code === c && (!qr || x.no === qr[1]));
  if (!o) { errBox('#codeErr', 'Kein offener Vorgang mit diesem Code.'); $('#codeIn').setAttribute('aria-invalid', 'true'); $('#codeIn').select(); return; }
  errBox('#codeErr', ''); $('#codeIn').value = ''; $('#codeIn').removeAttribute('aria-invalid');
  if (o.state === 'ready') { openFin(o.id, c); return; }
  const card = $('#oc-' + o.id); if (card) { card.scrollIntoView({ block: 'center', behavior: RM() ? 'auto' : 'smooth' }); card.classList.remove('hit'); void card.offsetWidth; card.classList.add('hit'); }
  toast(o.no + ' ist noch nicht abholbereit (' + C.LABEL[o.state] + ').', 'info');
}

/* Abschluss an der Kasse */
let fin = null;
function openFin(id, code) { fin = { id, code: code || '', paid: false, bon: '', first: '', walk: '', err: '', done: null }; rFin(); Dlg.open($('#dlgT')); }
function rFin() {
  const d = $('#dlgT'), o = C.db.orders.find((x) => x.id === fin.id); if (!o) { Dlg.close(d); return; }
  const m = o.member && C.member(o.member);
  if (fin.done) {
    const r = fin.done;
    d.innerHTML = `<div class="sh-head"><h2 id="tHd">Abgeschlossen</h2><button class="icon-btn dlg-x" type="button" data-close aria-label="Schließen">${ic('x')}</button></div>
    <div class="sh-body"><div class="fin-ok"><span class="fin-ck" aria-hidden="true">${ic('check')}</span><p class="oc-no">${o.no}</p><p><b>Bezahlt und abgeholt</b> · ${T.hm(o.paidAt)} Uhr · ${eur(o.total)}</p>
      ${m ? (o.earned ? `<p class="badge b-ok">+1 Punkt für ${esc(m.name)} · jetzt ${plural(C.balance(m.id), 'Punkt', 'Punkte')}</p>` : `<p class="badge">Kein Punkt (kein berechtigter Warenwert)</p>`) : `<p class="small muted">Gastbestellung · Punkte kann der Gast ${SD_CONFIG.pilot.guestClaimDays} Tage lang über den Beleg-Link nachtragen.</p>`}
      ${o.off ? `<p class="small">Rabatt ${C.ctL(o.off)} · ${o.pick} Punkte abgebucht</p>` : ''}
      ${o.bon ? `<p class="tiny">Bon ${esc(o.bon)}</p>` : ''}${r.survey ? '<p class="tiny">Umfrage gespeichert. Danke!</p>' : ''}</div></div>
    <div class="sh-foot"><button class="btn btn-v btn-l btn-b" type="button" data-close autofocus>Weiter</button></div>`;
    d.setAttribute('aria-labelledby', 'tHd'); icons(d); return;
  }
  const seg = (k, opts) => `<div class="seg" role="group" aria-label="${k === 'first' ? 'Erster Besuch' : 'Ohne Reservierung gekommen'}">${opts.map((v) => `<button type="button" data-sv="${k}" data-v="${v}" aria-pressed="${fin[k] === v}">${v[0].toUpperCase() + v.slice(1)}</button>`).join('')}</div>`;
  d.innerHTML = `<div class="sh-head"><h2 id="tHd">${o.no} abschließen</h2><button class="icon-btn dlg-x" type="button" data-close aria-label="Schließen">${ic('x')}</button></div>
  <div class="sh-body stack">
    <div class="fin-top"><span class="sp"><b>${whoL(o)}</b><br><span class="tiny">Zeitfenster ${T.hm(o.slot.start)}–${T.hm(o.slot.end)}${o.dep ? ' · inkl. ' + eur(o.dep) + ' Pfand' : ''}</span></span><span class="fin-sum"><span class="tiny">Zu kassieren</span><b class="num">${eur(o.total)}</b></span></div>
    ${packLines(o)}
    ${m ? `<p class="note vio">${ic('star')}<span>${o.off ? 'Rabatt ' + C.ctL(o.off) + ': ' + o.pick + ' Punkte werden abgebucht. ' : ''}${o.elig - o.off > 0 ? '+1 Punkt für ' + esc(m.name) + ' nach dem Abschluss.' : 'Kein neuer Punkt (kein berechtigter Warenwert).'}</span></p>` : ''}
    <label class="field"><span>Abholcode vom Kunden</span><input class="input fin-code" id="finCode" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(fin.code)}"${fin.err === 'code' ? ' aria-invalid="true"' : ''}></label>
    <label class="check"><input type="checkbox" id="finPaid"${fin.paid ? ' checked' : ''}><span><b>Zahlung an der Kasse erhalten</b><br><span class="tiny">Bezahlt wird nur im Laden, bar oder mit Karte. Keine Onlinezahlung.</span></span></label>
    <label class="field"><span>Bon-Nummer <span class="tiny">(optional)</span></span><input class="input mono" id="finBon" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="z. B. B-40231" value="${esc(fin.bon)}"></label>
    <fieldset class="survey"><legend><b>Kurz gefragt</b> <span class="tiny">(freiwillig, Pilotauswertung)</span></legend>
      <p class="small">War das dein erster Besuch hier?</p>${seg('first', ['ja', 'nein', 'keine Angabe'])}
      <p class="small">Wärst du heute auch ohne Reservierung gekommen?</p>${seg('walk', ['ja', 'nein', 'weiß nicht'])}</fieldset>
    <div id="finErr" aria-live="assertive">${fin.err && fin.err.length > 6 ? `<p class="err-t" role="alert">${ic('alert')}${esc(fin.err)}</p>` : ''}</div>
  </div>
  <div class="sh-foot"><button class="btn btn-p btn-l btn-b" type="button" data-act="finGo">${ic('check')}Bezahlt und abgeholt</button></div>`;
  d.setAttribute('aria-labelledby', 'tHd'); icons(d);
}
function finGo(btn) {
  fin.code = $('#finCode').value; fin.paid = $('#finPaid').checked; fin.bon = $('#finBon').value;
  const o = C.db.orders.find((x) => x.id === fin.id);
  return busy(btn, async () => {
    await wait(260);
    const survey = fin.first || fin.walk ? { first: fin.first, walk: fin.walk } : null;
    const r = C.move(fin.id, 'done', 'team', { code: fin.code, paid: fin.paid, bon: fin.bon, survey });
    if (!r.ok) {
      fin.err = r.msg; rFin();
      const f = r.err === 'code' ? '#finCode' : r.err === 'paid' ? '#finPaid' : r.err === 'bon' ? '#finBon' : null; if (f) { const x = $(f); x.setAttribute('aria-invalid', 'true'); x.focus(); }
      return false;
    }
    fin.done = { survey: !!survey }; fin.err = ''; seen.add(o.id); rFin(); render();
    live(o.no + ' abgeschlossen.'); return true;
  }, 'Wird gebucht …');
}

/* ---------- Bestand ---------- */
function rStock() {
  const db = C.db, st = C.stale(), now = C.now();
  const row = (key, p, name, sub) => {
    const h = C.held(key), n = C.left(key), rs = db.restock[key] && now - db.restock[key] < 48 * 36e5;
    return `<div class="srow"><span class="art" style="--pc:${p.c || '#F3E9DA'}">${artSvg(p)}</span><div class="sp"><b>${esc(name)}</b><br><small>${sub ? esc(sub) + ' · ' : ''}${h ? h + ' in offenen Abholungen' : 'nichts reserviert'}${rs ? ' · <span class="badge b-ok">wieder da ' + agoL(db.restock[key]) + '</span>' : ''}</small></div>
      <div class="tstep" role="group" aria-label="Online-Kontingent ${esc(name)}"><button type="button" data-act="q" data-k="${key}" data-d="-1" aria-label="${esc(name)}: eins weniger"${n <= 0 ? ' disabled' : ''}>${ic('minus')}</button><output class="num${n <= 0 ? ' zero' : ''}" aria-live="polite">${n}</output><button type="button" data-act="q" data-k="${key}" data-d="1" aria-label="${esc(name)}: eins mehr">${ic('plus')}</button></div></div>`;
  };
  const votes = Object.entries(db.votes).sort((a, b) => b[1] - a[1]), max = votes.length ? votes[0][1] : 1;
  $('#tMain').innerHTML = `
  <div class="t-h"><h2 id="tH" tabindex="-1">Bestand</h2><span class="badge">Online-Kontingent</span></div>
  ${st ? `<div class="note warn" style="margin-bottom:12px">${ic('alert')}<span class="sp"><b>Kontingent seit ${agoL(db.quotaAt) === 'heute' ? T.hm(db.quotaAt) + ' Uhr' : agoL(db.quotaAt)} nicht bestätigt.</b><br>Kunden sehen „Verfügbarkeit anfragen“, Anfragen werden mit „Bestand prüfen“ markiert.</span></div>` : `<div class="note ok" style="margin-bottom:12px">${ic('check')}<span>Kontingent bestätigt ${agoL(db.quotaAt)} ${T.hm(db.quotaAt)} Uhr. Online sichtbar ist nur, was hier freigegeben ist.</span></div>`}
  <button class="btn btn-v" type="button" data-act="confirmQ" style="margin-bottom:16px">${ic('check')}Kontingent für heute bestätigen</button>
  <div class="stk-grid"><section class="stack" aria-labelledby="sH1"><h3 id="sH1">Einzelartikel</h3><div class="stk">${C.ITEMS.map((p) => row(p.id, p, p.name, p.catLabel)).join('')}</div></section>
  <section class="stack" aria-labelledby="sH2"><h3 id="sH2">Feste Tüten</h3><div class="stk">${C.BUNDLES.map((b) => row('b:' + b.id, Object.assign({}, C.item(b.items[0]), { c: b.c }), b.name, b.sub)).join('')}</div>
  <section class="card stack" style="margin-top:16px" aria-labelledby="wH"><h3 id="wH">${ic('star')} Wunschprodukt der Woche</h3>
    <div class="votes">${votes.map(([id, n]) => { const p = C.item(id); return p ? `<div class="vrow"><span class="sp">${esc(p.name)}</span><span class="vbar"><i style="width:${Math.round((n / max) * 100)}%"></i></span><b class="num">${n}</b></div>` : ''; }).join('')}</div>
    <label class="row"><span class="sp"><b>Beim Lieferanten bestellt</b><br><span class="tiny">Kunden sehen das ehrlich im Club. Ohne Haken steht dort „Noch nicht bestellt“.</span></span><input type="checkbox" class="switch" role="switch" data-chg="voteOrd"${db.voteInfo.ordered ? ' checked' : ''} aria-label="Beim Lieferanten bestellt"></label>
    <label class="field"><span>Lieferung voraussichtlich <span class="tiny">(Freitext, optional)</span></span><input class="input" id="voteEta" maxlength="40" placeholder="z. B. ab Freitag" value="${esc(db.voteInfo.eta)}"${db.voteInfo.ordered ? '' : ' disabled'}></label>
    <button class="btn btn-g btn-s" type="button" data-act="voteEta"${db.voteInfo.ordered ? '' : ' disabled'}>Termin speichern</button></section></section></div>`;
}

/* ---------- Kundenclub (nur Inhaber) ---------- */
const cl = { q: '', f: 'all', sort: 'day', page: 0, sel: null };
const FILTERS = [['all', 'Alle'], ['never', 'Nie erfasst'], ['0-7', '0–7 Tage'], ['8-14', '8–14'], ['15-29', '15–29'], ['30-59', '30–59'], ['60+', '60+'], ['paused', 'Pausiert'], ['today', 'Heute geplant'], ['nocons', 'Keine Freigabe']];
function mstat(m) {
  const now = C.now(), t0 = today(), last = m.visits.length ? Math.max(...m.visits) : 0, day = last ? T.dayDiff(T.dayKey(last), t0) : null, p = C.plan(m);
  const planned = ['email', 'sms'].map((ch) => p[ch]).filter((x) => x && x.state === 'planned');
  return { m, last, day, p, planned, plannedToday: planned.some((x) => T.dayKey(x.at) === t0), paused: m.pauseUntil > now, noCons: m.consent.email !== 'on' && m.consent.sms !== 'on', isNew: now - m.joined <= 7 * T.DAY, away30: day != null ? day >= 30 : now - m.joined >= 30 * T.DAY, pts: C.availPts(m.id) };
}
const inF = (s, f) => ({ all: true, never: s.day == null, '0-7': s.day != null && s.day <= 7, '8-14': s.day >= 8 && s.day <= 14, '15-29': s.day >= 15 && s.day <= 29, '30-59': s.day >= 30 && s.day <= 59, '60+': s.day >= 60, paused: s.paused, today: s.plannedToday, nocons: s.noCons, neu: s.isNew, away: s.away30, planned: s.planned.length > 0 })[f];
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const ccell = (m) => `<span class="chs" aria-label="Freigaben: E-Mail ${m.consent.email === 'on' ? 'ja' : m.consent.email === 'pending' ? 'offen' : 'nein'}, SMS ${m.consent.sms === 'on' ? 'ja' : 'nein'}, Personalisierung ${m.consent.perso === 'on' ? 'ja' : 'nein'}"><i class="${m.consent.email === 'on' ? 'on' : m.consent.email === 'pending' ? 'pe' : ''}">E</i><i class="${m.consent.sms === 'on' && m.phoneOk ? 'on' : ''}">S</i><i class="${m.consent.perso === 'on' ? 'on' : ''}">P</i></span>`;
const nextL = (s) => { const x = s.planned.sort((a, b) => a.at - b.at)[0]; if (x) return x.label; if (s.paused) return 'Pausiert bis ' + T.dateL(s.m.pauseUntil); const e = s.p.email, m = s.p.sms; const pick = [e, m].find((y) => y && ['early', 'waiting'].includes(y.state)); return pick ? pick.label : (e && e.state !== 'none' ? e.label : 'Keine Planung'); };
function rClub() {
  const all = C.db.members.map(mstat), t0 = today();
  const kTod = C.db.orders.filter((o) => C.isOpen(o) && T.dayKey(o.slot.start) === t0).length;
  const kN = all.filter((s) => s.isNew).length, kA = all.filter((s) => s.away30).length, kP = all.reduce((a, s) => a + s.planned.length, 0);
  const q = norm(cl.q).trim();
  let list = all.filter((s) => inF(s, cl.f) && (!q || norm(s.m.name + ' ' + s.m.no + ' ' + s.m.email).includes(q)));
  const SORT = { day: (a, b) => (a.day ?? 1e9) - (b.day ?? 1e9), dayd: (a, b) => (b.day ?? 1e9) - (a.day ?? 1e9), pts: (a, b) => b.pts - a.pts, name: (a, b) => a.m.name.localeCompare(b.m.name, 'de') };
  list.sort(SORT[cl.sort]);
  const PER = 8, pages = Math.max(1, Math.ceil(list.length / PER)); cl.page = Math.min(cl.page, pages - 1);
  const view = list.slice(cl.page * PER, cl.page * PER + PER);
  const kpi = (f, n, l, s, act) => `<button class="kpi" type="button" ${act ? `data-act="${act}"` : `data-f="${f}" aria-pressed="${cl.f === f}"`}><b>${n}</b><span>${l}</span><small>${s}</small></button>`;
  const dayL = (s) => (s.day == null ? '<span class="muted">nie erfasst</span>' : `${T.dateL(s.last)}<small>Tag ${s.day}</small>`);
  const wide = matchMedia('(min-width:1100px)').matches, sel = cl.sel && C.member(cl.sel);
  $('#tMain').innerHTML = `
  <div class="t-h"><h2 id="tH" tabindex="-1">Kundenclub</h2><span class="badge b-demo">Testdaten</span></div>
  <div class="kpis">${kpi('', kTod, 'Heute abholen', 'offene Abholungen heute', 'goPick')}${kpi('neu', kN, 'Neu im Club', 'in den letzten 7 Tagen')}${kpi('away', kA, 'Seit 30 Tagen ohne bestätigten Besuch', 'Tag 30 oder mehr')}${kpi('planned', kP, 'Geplante Erinnerungen', 'E-Mail und SMS, simuliert')}</div>
  <div class="club"><section class="stack" aria-labelledby="lH"><h3 id="lH" class="sr">Mitgliederliste</h3>
    <div class="row" style="flex-wrap:wrap"><label class="search sp" style="min-width:200px"><span class="sr">Mitglied suchen</span>${ic('search')}<input class="input" id="clQ" type="search" data-in="clQ" placeholder="Name oder M-Nummer" value="${esc(cl.q)}" autocomplete="off"></label>
      <label class="row small"><span>Sortieren</span><select class="input" id="clSort" data-chg="clSort" style="width:auto;min-height:44px">${[['day', 'Zuletzt da'], ['dayd', 'Am längsten weg'], ['pts', 'Punkte'], ['name', 'Name']].map(([v, l]) => `<option value="${v}"${cl.sort === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div>
    <div class="chips" role="group" aria-label="Filter nach Tagen seit letztem Besuch">${FILTERS.map(([f, l]) => `<button class="chip" type="button" data-f="${f}" aria-pressed="${cl.f === f}">${l} <span class="tiny">${all.filter((s) => inF(s, f)).length}</span></button>`).join('')}</div>
    <p class="tiny" aria-live="polite">${plural(list.length, 'Mitglied', 'Mitglieder')}${['neu', 'away', 'planned'].includes(cl.f) ? ' · Filter aus Kennzahl' : ''}</p>
    ${list.length ? `<table class="tbl"><thead><tr><th scope="col">Mitglied</th><th scope="col">Letzter Besuch</th><th scope="col">Besuche</th><th scope="col">Punkte</th><th scope="col">Freigaben</th><th scope="col">Nächster Kontakt</th></tr></thead><tbody>
      ${view.map((s) => `<tr data-mid="${s.m.id}" aria-selected="${cl.sel === s.m.id}"><td><button class="rowbtn" type="button" data-act="mem" data-mid="${s.m.id}"><span class="nm">${esc(s.m.name)}</span></button><small>${s.m.no}${s.isNew ? ' · neu' : ''}</small></td><td>${dayL(s)}</td><td class="num">${C.visitKeys(s.m).length}</td><td class="num">${s.pts}</td><td>${ccell(s.m)}</td><td>${esc(nextL(s))}</td></tr>`).join('')}</tbody></table>
      <div class="mrows">${view.map((s) => `<button class="mrow" type="button" data-act="mem" data-mid="${s.m.id}"><span class="r1"><b>${esc(s.m.name)}</b>${ccell(s.m)}<span class="badge">${plural(s.pts, 'Punkt', 'Punkte')}</span></span><span class="r2">${s.m.no} · ${s.day == null ? 'nie erfasst' : 'Tag ' + s.day + ' · ' + T.dateL(s.last)}</span><span class="r2">${esc(nextL(s))}</span></button>`).join('')}</div>
      ${pages > 1 ? `<div class="pager"><button class="btn btn-g btn-s" type="button" data-act="pg" data-d="-1"${cl.page ? '' : ' disabled'} aria-label="Vorherige Seite">${ic('chevL')}</button><span>Seite ${cl.page + 1} von ${pages}</span><button class="btn btn-g btn-s" type="button" data-act="pg" data-d="1"${cl.page < pages - 1 ? '' : ' disabled'} aria-label="Nächste Seite">${ic('chevR')}</button></div>` : ''}`
      : `<div class="card"><p><b>Keine Mitglieder in dieser Auswahl.</b></p><button class="btn btn-g btn-s" type="button" data-f="all" style="margin-top:8px">Filter zurücksetzen</button></div>`}
  </section>
  ${wide ? `<aside class="det" id="det" aria-label="Mitgliedsdetails">${sel ? detHTML(sel) : '<p class="muted small">Mitglied auswählen, um Planung, Freigaben und Verlauf zu sehen.</p>'}</aside>` : ''}</div>`;
  if (!wide && sel && $('#dlgM').open && $('#dlgM').dataset.kind === 'mem') rDetDlg();
}
const STL = { planned: ['Geplant', 'b-ok'], early: ['Noch zu früh', 'b-warn'], waiting: ['Wartet auf Anlass', 'b-warn'], blocked: ['Ausgesetzt', 'b-err'], ended: ['Beendet', ''], sent: ['Verschickt (simuliert)', 'b-vio'], none: ['Keine Freigabe', ''] };
const CONS = { on: ['bestätigt', 'b-ok'], pending: ['Bestätigung offen', 'b-warn'], none: ['nein', ''] };
function plHTML(x, ch) {
  if (!x) return '';
  const [l, c] = STL[x.state] || [x.state, ''];
  return `<div class="pl st-${x.state}"><div class="pl-h">${ic(ch === 'email' ? 'mail' : 'phone')}<b>${ch === 'email' ? 'E-Mail' : 'SMS'}</b><span class="badge ${c}">${l}</span></div>
    <p class="small">${esc(x.label)}</p>
    <details><summary class="link small">Warum diese Nachricht?</summary><ul>${x.why.map((w) => `<li>${esc(w)}</li>`).join('')}</ul></details>
    ${x.text ? `<details><summary class="link small">Vorschau</summary><pre>${esc(x.text)}</pre><p class="tiny">Es wird nichts verschickt. Kein E-Mail- oder SMS-Anbieter angebunden.</p></details>` : ''}
    ${x.state === 'planned' ? `<button class="btn btn-g btn-s" type="button" data-act="sim" data-ch="${ch}">${ic('play')}Versand simulieren</button>` : ''}</div>`;
}
function detHTML(m) {
  const s = mstat(m), bal = C.balance(m.id), res = C.reservedPts(m.id), r = s.p.rhythm;
  const tl = m.timeline.slice().sort((a, b) => b.ts - a.ts);
  const showAll = cl.tlAll === m.id;
  const anyPlan = ['email', 'sms'].some((ch) => s.p[ch] && ['planned', 'early', 'waiting'].includes(s.p[ch].state));
  return `<div class="det-h"><div class="sp"><h2 id="mH">${esc(m.name)}</h2><p class="small muted">${m.no} · seit ${T.dateL(m.joined)}${r ? ' · gewohnter Abstand ' + r + ' Tage' : ''}</p></div>${s.paused ? '<span class="badge b-warn">Pausiert</span>' : ''}${s.isNew ? '<span class="badge b-vio">Neu</span>' : ''}</div>
  <div class="mini3"><div><b class="num">${s.day == null ? '–' : s.day}</b><span>Tage seit Besuch</span></div><div><b class="num">${bal - res}</b><span>Punkte verfügbar${res ? ' · ' + res + ' reserviert' : ''}</span></div><div><b class="num">${C.visitKeys(m).length}</b><span>Besuchstage</span></div></div>
  <section class="stack"><h3>Kontakt</h3><p class="small">${ic('mail')} ${esc(maskMail(m.email))}<br>${ic('phone')} ${esc(maskPhone(m.phone))}${m.phone ? (m.phoneOk ? ' <span class="badge b-ok">bestätigt</span>' : ' <span class="badge b-warn">nicht bestätigt</span>') : ''}</p><p class="tiny">Daten maskiert. Nur für Rückfragen zur Abholung.</p></section>
  <section class="stack"><h3>Freigaben <span class="tiny">(nur das Mitglied kann sie ändern)</span></h3><div class="cons-ro">${[['email', 'E-Mail-Werbung'], ['sms', 'SMS-Werbung'], ['perso', 'Personalisierung']].map(([k, l]) => { const [t, c] = CONS[m.consent[k]] || CONS.none; return `<span>${l}</span><span class="badge ${c}">${t}</span>`; }).join('')}<span>Abholinfo</span><span class="badge ${m.consent.info ? 'b-ok' : ''}">${m.consent.info ? 'an' : 'aus'}</span>${m.optout ? '<span>Alle Hinweise</span><span class="badge b-err">abbestellt</span>' : ''}</div>
    <button class="btn btn-g btn-s" type="button" data-act="card">${ic('eye')}Kundenkarte ansehen</button></section>
  <section class="stack"><h3>Rückkehrhinweise</h3><div class="plan">${plHTML(s.p.email, 'email')}${plHTML(s.p.sms, 'sms')}</div>
    <div class="row" style="flex-wrap:wrap">${s.paused ? `<button class="btn btn-g btn-s" type="button" data-act="unpause">Pause beenden</button>` : `<button class="btn btn-g btn-s" type="button" data-act="pause30">${ic('pause')}Pausieren (30 Tage)</button>`}${anyPlan ? `<button class="btn btn-g btn-s" type="button" data-act="planOff">${ic('x')}Aus Planung entfernen</button>` : ''}</div></section>
  <section class="stack"><h3>Punkte korrigieren</h3><div class="corr"><label class="field"><span>Änderung</span><select class="input" id="corrD">${[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map((v) => `<option value="${v}"${v === 1 ? ' selected' : ''}>${v > 0 ? '+' : '−'}${Math.abs(v)}</option>`).join('')}</select></label><label class="field sp"><span>Grund (Pflicht)</span><input class="input" id="corrW" maxlength="80" placeholder="z. B. Bon vergessen am 12.12." autocomplete="off"></label></div><div id="corrErr" aria-live="polite"></div><button class="btn btn-v btn-s" type="button" data-act="corr">Korrektur buchen</button><p class="tiny">Jede Korrektur steht mit Grund im Verlauf und im Protokoll.</p></section>
  <section class="stack"><h3>Verlauf</h3><ol class="tl">${(showAll ? tl : tl.slice(0, 8)).map((e) => `<li class="k-${e.k}">${esc(e.t)}<small>${T.dateL(e.ts)} ${T.hm(e.ts)}</small></li>`).join('')}</ol>${tl.length > 8 && !showAll ? `<button class="link small" type="button" data-act="tlAll">Alle ${tl.length} Einträge</button>` : ''}</section>`;
}
function openMem(mid) {
  cl.sel = mid; cl.tlAll = null;
  if (matchMedia('(min-width:1100px)').matches) { rClub(); const d = $('#det'); if (d) { d.scrollTop = 0; const h = $('#mH'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } } return; }
  const d = $('#dlgM'); d.dataset.kind = 'mem'; rDetDlg(); Dlg.open(d);
}
function rDetDlg() {
  const d = $('#dlgM'), m = C.member(cl.sel); if (!m) return;
  const keep = {}; $$('#dlgM input[id],#dlgM select[id]').forEach((x) => (keep[x.id] = x.value));
  const st = d.querySelector('.sh-body') ? d.querySelector('.sh-body').scrollTop : 0, dOpen = openDetails('#dlgM');
  d.innerHTML = `<div class="sh-head"><h2 id="mHd" class="sr">${esc(m.name)}</h2><span class="sp"></span><button class="icon-btn dlg-x" type="button" data-close aria-label="Schließen">${ic('x')}</button></div><div class="sh-body">${detHTML(m)}</div>`;
  d.setAttribute('aria-labelledby', 'mHd'); Object.entries(keep).forEach(([k, v]) => { const x = document.getElementById(k); if (x) x.value = v; });
  reopen('#dlgM', dOpen); d.querySelector('.sh-body').scrollTop = st; icons(d);
}
function afterMem() { if (tab === 'club') rClub(); if ($('#dlgM').open && $('#dlgM').dataset.kind === 'mem') rDetDlg(); icons(document); }
function showCard() {
  const m = C.member(cl.sel), ap = C.availPts(m.id), t = C.tierText(ap), d = $('#dlgCfm');
  d.innerHTML = `<div class="cfm-in"><h3 id="cfmH">So sieht ${esc(m.name)} die Punkte</h3><div class="prev-card"><span class="tiny" style="color:#E9DDFB">Mein Club</span><b>Hallo, ${esc(m.name)}</b><span>${plural(ap, 'Punkt', 'Punkte')} · ${t.cents ? C.ctL(t.cents) + ' verfügbar' : 'noch kein Rabatt'}</span><span class="small" style="color:var(--yel)">${esc(t.head)}</span></div><p class="tiny" style="margin-top:10px">Nur Ansicht. Der Mitgliedscode erscheint nur auf dem Gerät des Mitglieds.</p><div class="cfm-b"><button class="btn btn-v" type="button" data-close autofocus>Schließen</button></div></div>`;
  d.setAttribute('aria-labelledby', 'cfmH'); Dlg.open(d);
}

/* ---------- Einstellungen (nur Inhaber) ---------- */
const demo = { mid: 'm1002' };
function rSetup() {
  const db = C.db, m = C.member(demo.mid) || db.members[0], last = m.visits.length ? Math.max(...m.visits) : 0, s = mstat(m);
  const openO = db.orders.some((o) => o.member === m.id && C.isOpen(o));
  const sv = db.orders.filter((o) => o.survey), cnt = (k, v) => sv.filter((o) => o.survey[k] === v).length;
  const wish = (m.wish || [])[0] || 'korean-strawberry-soda', wp = C.item(wish);
  const seg = (k, opts, cur, fmt) => `<div class="seg" role="group">${opts.map((v) => `<button type="button" data-cfg="${k}" data-v="${v}" aria-pressed="${cur === v}">${fmt(v)}</button>`).join('')}</div>`;
  $('#tMain').innerHTML = `
  <div class="t-h"><h2 id="tH" tabindex="-1">Einstellungen</h2><span class="badge b-demo">Demo-Modus</span></div>
  <div class="set">
  <section class="card" aria-labelledby="s1"><h3 id="s1">Betriebsart</h3>
    <div class="seg" role="group" aria-label="Betriebsart">${[['reserve', 'Reservieren'], ['order', 'Bestellen (Sim.)']].map(([v, l]) => `<button type="button" data-cfg="mode" data-v="${v}" aria-pressed="${db.cfg.mode === v}">${l}</button>`).join('')}</div>
    <p class="small muted">${db.cfg.mode === 'reserve' ? 'Unverbindlich: Kunden reservieren, bezahlt wird im Laden. Ohne Teamreaktion folgt nach ' + db.cfg.autoRejectMin + ' Minuten eine klare Absage.' : 'Verbindlich: nur als Simulation. Vor echtem Einsatz rechtliche Prüfung (Vertragsschluss, Widerruf, Preisangaben).'}</p>
    <p class="small"><b>Automatische Absage nach</b></p>${seg('autoRejectMin', [10, 15, 20, 30], db.cfg.autoRejectMin, (v) => v + ' min')}
    <p class="small"><b>Tüten je 15-Minuten-Fenster</b></p>${seg('slotCap', [1, 2, 3, 4], db.cfg.slotCap, (v) => String(v))}</section>
  <section class="card" aria-labelledby="s2"><h3 id="s2">${ic('clock')} Demo-Uhr</h3>
    <p class="small">Jetzt: <b>${T.dateL(C.now())} ${T.hm(C.now())} Uhr</b>${db.clock ? ' · verschoben um ' + (db.clock > 0 ? '+' : '−') + fmtOff(Math.abs(db.clock)) : ' · Echtzeit'}</p>
    <div class="jumps"><button class="btn btn-g btn-s" type="button" data-act="clk" data-v="36e5">+1 Std</button><button class="btn btn-g btn-s" type="button" data-act="clk" data-v="864e5">+1 Tag</button><button class="btn btn-g btn-s" type="button" data-act="clk" data-v="0"${db.clock ? '' : ' disabled'}>Echtzeit</button></div>
    <label class="field"><span>Tag N relativ zum letzten Besuch von</span><select class="input" id="demoM" data-chg="demoM">${db.members.map((x) => `<option value="${x.id}"${x.id === m.id ? ' selected' : ''}>${esc(x.name)} (${x.no})</option>`).join('')}</select></label>
    ${last ? `<div class="jumps">${[6, 7, 12, 21, 29, 30, 32, 45, 46].map((n) => `<button class="btn btn-s ${s.day === n ? 'btn-v' : 'btn-g'}" type="button" data-act="jump" data-v="${n}">Tag ${n}</button>`).join('')}</div><p class="tiny">Springt auf 16:05 Uhr am Tag N nach dem letzten bestätigten Besuch (${T.dateL(last)}).</p>` : '<p class="small muted">Noch kein bestätigter Besuch · keine Planung.</p>'}
    ${openO ? `<p class="note warn">${ic('alert')}<span>${esc(m.name)} hat eine offene Abholung. Solange ist der Versand ausgesetzt. Erst abschließen oder als nicht abgeholt markieren.</span></p>` : ''}
    <div class="plan">${plHTML(s.p.email, 'email')}${plHTML(s.p.sms, 'sms')}</div>
    ${wp ? `<button class="btn btn-g btn-s" type="button" data-act="restock" data-id="${wish}">${ic('refresh')}${esc(wp.name)} wieder auf Lager</button><p class="tiny">Setzt das Online-Kontingent auf 4 und merkt den Zeitpunkt (Anlass für eine SMS, 48 Std. gültig).</p>` : ''}</section>
  <section class="card" aria-labelledby="s3"><h3 id="s3">Quellen &amp; Umfrage</h3>
    <table class="tbl mini"><thead><tr><th scope="col">Kürzel</th><th scope="col">Bezeichnung</th><th scope="col">Aufrufe</th><th scope="col">Anfragen</th></tr></thead><tbody>${Object.entries(db.sources).map(([k, v]) => `<tr><td class="mono">${esc(k)}</td><td>${esc(v.label)}</td><td class="num">${v.clicks}</td><td class="num">${v.orders}</td></tr>`).join('') || '<tr><td colspan="4">Noch keine Quelle.</td></tr>'}</tbody></table>
    <p class="tiny">Link-Anhang: <span class="mono">?quelle=kürzel</span>. Es wird nur der Aufruf gezählt, keine Person.</p>
    <div class="corr"><label class="field"><span>Kürzel</span><input class="input mono" id="srcK" maxlength="24" placeholder="ig02" autocomplete="off" autocapitalize="none"></label><label class="field sp"><span>Bezeichnung</span><input class="input" id="srcL" maxlength="40" placeholder="Story Scharf-Woche" autocomplete="off"></label></div>
    <div id="srcErr" aria-live="polite"></div><button class="btn btn-g btn-s" type="button" data-act="srcAdd">${ic('plus')}Quelle anlegen</button>
    <p class="small"><b>Umfrage an der Kasse</b> · ${plural(sv.length, 'Antwort', 'Antworten')}</p>
    <p class="small muted">Erster Besuch: ja ${cnt('first', 'ja')} · nein ${cnt('first', 'nein')}<br>Auch ohne Reservierung gekommen: ja ${cnt('walk', 'ja')} · nein ${cnt('walk', 'nein')} · weiß nicht ${cnt('walk', 'weiß nicht')}</p></section>
  <section class="card" aria-labelledby="s4"><h3 id="s4">Pilot-Rechner</h3><p class="small muted">Lohnt sich der Abholpilot? Formel, Schwelle, Gegenmaßnahmen und 14-Tage-Protokoll.</p><a class="btn btn-v" href="pilot">${ic('chart')}Rechner öffnen</a></section>
  <section class="card" aria-labelledby="s5"><h3 id="s5">Protokoll</h3><div class="audit">${db.audit.slice(0, 30).map((a) => `<div><span>${T.dateL(a.ts)} ${T.hm(a.ts)}</span><span><b>${esc(a.role)}</b> · ${esc(a.action)}${a.note ? ' · ' + esc(a.note) : ''}</span></div>`).join('') || '<p class="small muted">Noch keine Einträge.</p>'}</div></section>
  <section class="card" aria-labelledby="s6"><h3 id="s6">Demo zurücksetzen</h3><p class="small muted">Legt Bestand, Bestellungen, Testkonten und Demo-Uhr neu an. Fehlversuche am Teamzugang bleiben gespeichert.</p><button class="btn btn-r" type="button" data-act="reset">${ic('rotate')}Zurücksetzen</button></section>
  </div>`;
}

/* ---------- Aktionen ---------- */
let seen = new Set();
const ACT = {
  lock() { lock('Gesperrt. PIN eingeben, um weiterzuarbeiten.'); },
  logout() { lock('Abgemeldet.', true); },
  goPick() { setTab('abholung', true); },
  acc(b) { const r = C.move(b.dataset.id, 'preparing', 'team'); toast(r.ok ? r.order.no + ' angenommen. Kunde sieht „Wir packen“.' : r.msg, r.ok ? 'check' : 'alert'); render(); },
  rdy(b) { const r = C.move(b.dataset.id, 'ready', 'team'); toast(r.ok ? r.order.no + ' ist abholbereit.' : r.msg, r.ok ? 'box' : 'alert'); render(); },
  fin(b) { openFin(b.dataset.id); },
  finGo(b) { finGo(b); },
  async nos(b) { const o = C.db.orders.find((x) => x.id === b.dataset.id); if (!await confirmDlg(o.no + ' nicht abgeholt?', 'Die Reservierung wird beendet, das Kontingent wird wieder frei. Der Kunde sieht „Nicht abgeholt“.', 'Nicht abgeholt', 'Abbrechen', true)) return; const r = C.move(o.id, 'noshow', 'team'); toast(r.ok ? o.no + ': nicht abgeholt.' : r.msg, r.ok ? 'info' : 'alert'); render(); },
  rej(b) {
    const o = C.db.orders.find((x) => x.id === b.dataset.id), d = $('#dlgM'); d.dataset.kind = 'rej';
    const R = ['Artikel nicht vorrätig', 'Zeitfenster nicht machbar', 'Laden schließt früher', 'Sonstiges'];
    d.innerHTML = `<div class="sh-head"><h2 id="rjH">${o.no} ablehnen</h2><button class="icon-btn dlg-x" type="button" data-close aria-label="Schließen">${ic('x')}</button></div>
    <div class="sh-body stack"><p class="small muted">Der Kunde sieht den Grund. Bitte freundlich und konkret.</p><fieldset class="stack" style="border:0;padding:0;margin:0"><legend class="sr">Grund</legend>${R.map((x, i) => `<label class="check"><input type="radio" name="rjR" value="${x}"${i === 0 ? ' checked' : ''}><span>${x}</span></label>`).join('')}</fieldset>
    <label class="field"><span>Ergänzung <span class="tiny">(optional)</span></span><input class="input" id="rjT" maxlength="80" autocomplete="off" placeholder="z. B. Mango Splash kommt am Freitag"></label></div>
    <div class="sh-foot"><div class="row"><button class="btn btn-g" type="button" data-close>Abbrechen</button><button class="btn btn-r sp" type="button" data-act="rejGo" data-id="${o.id}">Ablehnen</button></div></div>`;
    d.setAttribute('aria-labelledby', 'rjH'); icons(d); Dlg.open(d);
  },
  rejGo(b) { const why = ($('[name=rjR]:checked') || {}).value || 'Sonstiges', t = $('#rjT').value.trim(); const r = C.move(b.dataset.id, 'rejected', 'team', { note: why + (t ? ': ' + t : '') }); Dlg.close($('#dlgM')); toast(r.ok ? r.order.no + ' abgelehnt.' : r.msg, r.ok ? 'info' : 'alert'); render(); },
  vk(b) {
    const code = $('#vkCode').value, bon = $('#vkBon').value, e = cents($('#vkElig').value);
    if (!Number.isFinite(e) || e < 0) { errBox('#vkErr', 'Bitte den berechtigten Warenwert in Euro eingeben, z. B. 4,90.'); $('#vkElig').setAttribute('aria-invalid', 'true'); $('#vkElig').focus(); return; }
    const r = C.inStore({ code, bon, elig: e, by: by() });
    if (!r.ok) { errBox('#vkErr', r.msg); const f = { code: '#vkCode', bon: '#vkBon', dup: '#vkBon', elig: '#vkElig' }[r.err]; if (f) { $(f).setAttribute('aria-invalid', 'true'); $(f).focus(); } return; }
    ['#vkCode', '#vkBon', '#vkElig'].forEach((s) => { $(s).value = ''; $(s).removeAttribute('aria-invalid'); }); errBox('#vkErr', '');
    toast('+1 Punkt für ' + r.member.name + ' · jetzt ' + plural(C.balance(r.member.id), 'Punkt', 'Punkte') + '.', 'star'); render();
  },
  q(b) { const k = b.dataset.k, n = C.left(k) + +b.dataset.d; C.setQuota(k, n, by()); C.update((db) => aud(db, 'Kontingent ' + k + ' → ' + Math.max(0, n))); render(); },
  confirmQ() { C.confirmQuota(); toast('Kontingent für heute bestätigt.', 'check'); render(); },
  voteEta() { const v = $('#voteEta').value.trim().slice(0, 40); C.update((db) => { db.voteInfo.eta = v; aud(db, 'Liefertermin Wunschprodukt', v); }); toast('Termin gespeichert. Kunden sehen ihn im Club.', 'check'); render(); },
  mem(b) { openMem(b.dataset.mid); },
  pg(b) { cl.page += +b.dataset.d; rClub(); icons($('#tMain')); },
  card() { showCard(); },
  sim(b) { const ch = b.dataset.ch, r = C.simulate(cl.sel, ch); toast(r.ok ? (ch === 'sms' ? 'SMS' : 'E-Mail') + ' als Versand simuliert. Nichts wurde verschickt.' : r.msg, r.ok ? 'check' : 'alert'); afterMem(); },
  pause30() { C.pause(cl.sel, 30, 'team'); toast('Für 30 Tage pausiert.', 'pause'); afterMem(); },
  unpause() { C.pause(cl.sel, 0, 'team'); toast('Pause beendet.', 'check'); afterMem(); },
  async planOff() { if (!await confirmDlg('Aus Planung entfernen?', 'Für diese Besuchspause wird nichts geplant. Ab dem nächsten bestätigten Besuch plant das System wieder normal.', 'Entfernen', 'Abbrechen', true)) return; C.planOff(cl.sel); toast('Aus der Planung entfernt.', 'check'); afterMem(); },
  corr() {
    const d = +$('#corrD').value, w = $('#corrW').value, r = C.correct(cl.sel, d, w, by());
    if (!r.ok) { errBox('#corrErr', r.msg); if (/Grund/.test(r.msg)) { $('#corrW').setAttribute('aria-invalid', 'true'); $('#corrW').focus(); } return; }
    $('#corrW').value = ''; toast('Korrektur gebucht: ' + (d > 0 ? '+' : '') + d + '.', 'check'); afterMem();
  },
  tlAll() { cl.tlAll = cl.sel; afterMem(); },
  clk(b) { const v = +b.dataset.v; C.update((db) => { db.clock = v ? (db.clock || 0) + v : 0; aud(db, v ? 'Demo-Uhr +' + fmtOff(v) : 'Demo-Uhr auf Echtzeit'); }); C.tick(); render(); },
  jump(b) {
    const m = C.member(demo.mid), last = Math.max(...m.visits), n = +b.dataset.v, target = T.keyTs(T.addDays(T.dayKey(last), n), 16, 5);
    C.update((db) => { db.clock = 0; db.clock = target - C.now(); aud(db, 'Demo-Uhr: Tag ' + n + ' für ' + m.no); }); C.tick(); render(); live('Demo-Uhr auf Tag ' + n + ' gesetzt.');
  },
  restock(b) { const id = b.dataset.id; C.setQuota(id, Math.max(4, C.left(id)), by()); C.update((db) => { db.restock[id] = C.now(); aud(db, 'Wieder auf Lager', C.item(id).name); }); toast(C.item(id).name + ' ist wieder auf Lager.', 'box'); render(); },
  srcAdd() {
    const k = $('#srcK').value.trim().toLowerCase(), l = $('#srcL').value.trim();
    if (!/^[a-z0-9-]{2,24}$/.test(k)) { errBox('#srcErr', 'Kürzel: 2–24 Zeichen, nur a–z, 0–9 und Bindestrich.'); $('#srcK').focus(); return; }
    if (C.db.sources[k]) { errBox('#srcErr', 'Dieses Kürzel gibt es schon.'); $('#srcK').focus(); return; }
    if (!l) { errBox('#srcErr', 'Bitte eine Bezeichnung angeben.'); $('#srcL').focus(); return; }
    C.update((db) => { db.sources[k] = { label: l.slice(0, 40), clicks: 0, orders: 0 }; aud(db, 'Quelle angelegt', k); }); $('#srcK').value = ''; $('#srcL').value = ''; toast('Quelle ' + k + ' angelegt.', 'check'); render();
  },
  async reset() { if (!await confirmDlg('Demo zurücksetzen?', 'Bestand, Bestellungen, Testkonten und Demo-Uhr werden neu angelegt.', 'Zurücksetzen', 'Abbrechen', true)) return; C.reset(); seen = new Set(C.db.orders.map((o) => o.id)); cl.sel = null; render(); toast('Demo zurückgesetzt.', 'rotate'); }
};
document.addEventListener('click', (e) => {
  if (!sess) return;
  const t = e.target.closest('[data-tab]'); if (t) { setTab(t.dataset.tab); return; }
  const f = e.target.closest('[data-f]'); if (f && $('#tMain').contains(f)) { cl.f = f.dataset.f === cl.f && f.classList.contains('kpi') ? 'all' : f.dataset.f; cl.page = 0; rClub(); icons($('#tMain')); return; }
  const sv = e.target.closest('[data-sv]'); if (sv && fin) { const k = sv.dataset.sv; fin[k] = fin[k] === sv.dataset.v ? '' : sv.dataset.v; fin.code = $('#finCode').value; fin.paid = $('#finPaid').checked; fin.bon = $('#finBon').value; $$('[data-sv=' + k + ']').forEach((x) => x.setAttribute('aria-pressed', x.dataset.v === fin[k])); return; }
  const cf = e.target.closest('[data-cfg]'); if (cf) { const k = cf.dataset.cfg, v = k === 'mode' ? cf.dataset.v : +cf.dataset.v; C.update((db) => { db.cfg[k] = v; aud(db, 'Einstellung ' + k + ' = ' + v); }); render(); toast('Gespeichert.', 'check'); return; }
  const a = e.target.closest('[data-act]'); if (!a || a.disabled) return; const fn = ACT[a.dataset.act]; if (fn) fn(a, e);
});
document.addEventListener('change', (e) => {
  if (!sess) return; const t = e.target, c = t.dataset.chg;
  if (c === 'pause') { const on = t.checked; C.update((db) => { db.cfg.paused = on; aud(db, on ? 'Neue Abholungen pausiert' : 'Neue Abholungen wieder an'); }); toast(on ? 'Neue Abholungen pausiert.' : 'Neue Abholungen wieder an.', on ? 'pause' : 'check'); render(); }
  if (c === 'voteOrd') { const on = t.checked; C.update((db) => { db.voteInfo.ordered = on; if (!on) db.voteInfo.eta = ''; aud(db, on ? 'Wunschprodukt bestellt' : 'Wunschprodukt nicht bestellt'); }); render(); }
  if (c === 'clSort') { cl.sort = t.value; cl.page = 0; rClub(); icons($('#tMain')); }
  if (c === 'demoM') { demo.mid = t.value; render(); }
});
document.addEventListener('input', (e) => {
  if (!sess) return; const t = e.target;
  if (t.dataset.in === 'clQ') { cl.q = t.value; cl.page = 0; render(); }
  if (t.dataset.in === 'vk') vkWho();
  if (t.getAttribute('aria-invalid') === 'true' && t.value) t.removeAttribute('aria-invalid');
});
document.addEventListener('submit', (e) => { if (e.target.id === 'codeForm' && sess) codeCheck(e); });
document.addEventListener('keydown', (e) => {
  if (!sess) return;
  const t = e.target.closest('.t-tab'); if (t && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) { e.preventDefault(); const L = $$('.t-tab'), i = L.indexOf(t), n = e.key === 'Home' ? 0 : e.key === 'End' ? L.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + L.length) % L.length; L[n].focus(); setTab(L[n].dataset.tab); L[n].focus(); }
  if (e.key === 'Enter' && e.target.id === 'finBon') { e.preventDefault(); ACT.finGo($('[data-act=finGo]')); }
});
$('#gateForm').addEventListener('submit', tryPin);
$('#gPin').addEventListener('input', (e) => { const v = e.target.value.replace(/\D/g, '').slice(0, 6); if (v !== e.target.value) e.target.value = v; e.target.removeAttribute('aria-invalid'); if (v.length === 6) tryPin(); });
$('#gWho').addEventListener('click', (e) => { const b = e.target.closest('[data-who]'); if (!b) return; who = b.dataset.who; $$('[data-who]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.who === who)); gMsg(''); gateTick(); $('#gPin').focus(); });

/* ---------- Abgleich mit Kundentabs ---------- */
function onData() {
  if (!sess) return;
  const fresh = C.db.orders.filter((o) => !seen.has(o.id)); fresh.forEach((o) => seen.add(o.id));
  if (fresh.length) { const o = fresh[fresh.length - 1]; toast('Neue Anfrage ' + o.no + ' · ' + T.hm(o.slot.start) + ' Uhr', 'bell', tab !== 'abholung' ? { label: 'Ansehen', fn: () => setTab('abholung') } : null); live('Neue Anfrage ' + o.no + '.'); }
  render();
  if (fin && $('#dlgT').open) rFin();
  if (cl.sel && $('#dlgM').open && $('#dlgM').dataset.kind === 'mem') rDetDlg();
}
addEventListener('storage', (e) => { if (e.key === STORE_KEY) { C.load(); onData(); } });
let lastSig = '';
setInterval(() => { if (!sess) return; C.load(); C.tick(); const sig = LS.get(STORE_KEY) || ''; if (sig !== lastSig || tab === 'abholung') onData(); else clock(); lastSig = sig; }, 15000);
addEventListener('resize', () => { if (sess && tab === 'club') { const w = matchMedia('(min-width:1100px)').matches; if (w !== !!$('#det')) { rClub(); icons($('#tMain')); } } });

/* ---------- Start: nur der Zugang ist sichtbar ---------- */
(function init() {
  icons(document);
  if (location.search || location.hash) history.replaceState(null, '', location.pathname);
  gateUI('');
  if (!(window.crypto && crypto.subtle)) gMsg('Prüfung nur über HTTPS oder localhost möglich.');
})();
