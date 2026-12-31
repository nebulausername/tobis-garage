/* ============ §76 Freunde werben: persönlicher Empfehlungscode, beide bekommen 2 € ============
   Regel: Eine neue Person nennt bei ihrem ERSTEN Einkauf (ab vMin, ohne Vapes/Alkohol/Energy/Pfand) den Code.
   Dann bekommen beide einen Gutschein über PROMO_VAL (ab vMin, vDays gültig). Höchstens refMax pro Monat
   je Werber:in, kein eigener Code, zählt zum Monatsdeckel. Demo: Prüfung an der Theke auf diesem Gerät. */
const REF_UML = { 'Ä': 'AE', 'Ö': 'OE', 'Ü': 'UE', 'ß': 'SS' };
const refNorm = (s) => String(s || '').toUpperCase().replace(/[ÄÖÜß]/g, (x) => REF_UML[x]).replace(/[^A-Z0-9]/g, '');
function refCode(c) {
  if (!c) return '';
  const nm = refNorm(first(c.name || '')).replace(/[0-9]/g, '').slice(0, 5) || 'CLUB', dg = String(c.no || '').replace(/\D/g, '').slice(-3).padStart(3, '0');
  return 'SD-' + nm + dg;
}
const refFind = (code) => { const k = refNorm(code); return k.length >= 5 ? S.cust.find((c) => refNorm(refCode(c)) === k) || null : null; };
/* Gültige Form eines Codes – im echten Betrieb kennt dieses Gerät die Werber:in nicht, der Server prüft */
const refOk = (code) => /^SD[A-Z]{1,5}\d{3}$/.test(refNorm(code));
const refFmt = (code) => 'SD-' + refNorm(code).slice(2);
/* §100 angemeldete Freunde: Server-Zahl (sd_ref_mine) oder – in der Vorführung – Konten auf diesem Gerät, die meinen Code tragen */
function refRegs(rid = S.me) {
  const r = custRef(rid); if (!r) return 0; const k = refNorm(refCode(r));
  const loc = S.cust.filter((c) => c.id !== rid && (c.refBy === rid || (c.refIn && refNorm(c.refIn) === k))).length;
  return rid === S.me ? Math.max(loc, S.wk.reg ? S.wk.reg.n : 0, S.wk.inv.filter((x) => x.ok).length) : loc;
}
/* Server: Code zum neuen Konto eintragen, danach die eigene Zahl holen (höchstens alle 60 s) */
const RF = { at: 0, uid: '', busy: null, off: false };
async function refJoin(code) {
  const r = await SB.rpc('sd_ref_join', { p_code: code });
  return r && r.ok ? '' : (r && r.reason) || 'unknown';
}
function refSync(force) {
  if (!REAL || !SB.on || RF.off || S.settings.ref === false) return Promise.resolve(false);
  if (RF.busy) return RF.busy;
  const uid = SB.user.id; if (RF.uid !== uid) { RF.uid = uid; RF.at = 0; }
  if (!force && Date.now() - RF.at < 60000) return Promise.resolve(false);
  const mine = () => isSbSession() && SB.user.id === uid, code = S.ui.refIn;
  RF.busy = (code ? refJoin(code).then((why) => { if (!mine() || why === 'auth') return; S.ui.refIn = ''; if (why === 'old' || why === 'self') custRef(S.me).refIn = ''; save(); }) : Promise.resolve()).then(() => SB.rpc('sd_ref_mine')).then((r) => {
    if (!r || !mine()) return false; const n = Math.max(0, int(r.n, 0)), was = S.wk.reg ? S.wk.reg.n : -1, zu = MKT() ? WK_CH.filter((c) => !wkUnlock(c).ok) : [];
    if (n === was) return false; S.wk.reg = { n }; const neu = zu.find((c) => wkUnlock(c).ok), nx = zu.find((c) => !wkUnlock(c).ok && wkUnl(c.id)[2]);
    if (was >= 0 && n > was) inboxAdd((n - was === 1 ? 'Ein Freund hat' : (n - was) + ' Freunde haben') + ' sich über deinen Code angemeldet.' + (neu ? ' „' + neu.n + '“ ist jetzt frei!' : nx ? ' ' + n + ' von ' + wkUnl(nx.id)[2] + ' für „' + nx.n + '“.' : ''), 'users', { kick: 'Freunde werben' });
    commit('club'); return true;
  }).catch((e) => { if (wlMissing(e)) RF.off = true; return false; }).then((x) => { RF.at = Date.now(); RF.busy = null; return x; });
  return RF.busy;
}
/* Nach Registrierung/Anmeldung: gemerkten Einladungs-Code an die neue Karte hängen */
function refAttach() {
  const m = custRef(S.me), code = S.ui.refIn; if (!m || !code) return false;
  if (S.settings.ref === false || refNorm(refCode(m)) === refNorm(code) || m.refBy || visitsBefore(m.id) > 0) { S.ui.refIn = ''; save(); return false; }
  m.refIn = refFmt(code); if (!REAL) S.ui.refIn = ''; save(); return true;
}
const refMonthOf = (rid, t = Date.now(), skip) => S.orders.filter((o) => o !== skip && o.ref === rid && monthOf(o.createdAt) === monthOf(t)).length;
const refList = (rid = S.me) => S.orders.filter((o) => o.ref === rid).sort((a, b) => b.createdAt - a.createdAt);
/* Prüft einen Code für den (ersten) Einkauf von cid. why: none | off | unknown | self | old | min | max */
function refCheck(code, cid, eligible, o) {
  const st = S.settings; if (!String(code || '').trim()) return { ok: false, why: 'none' };
  if (st.ref === false) return { ok: false, why: 'off' };
  const r = refFind(code); if (!r) return { ok: false, why: 'unknown' };
  if (r.id === cid) return { ok: false, why: 'self', r };
  const c = custRef(cid); if (c && (c.refBy || visitsBefore(cid, o) > 0)) return { ok: false, why: 'old', r };
  if (Number.isFinite(eligible) && eligible < st.vMin) return { ok: false, why: 'min', r };
  if (refMonthOf(r.id, Date.now(), o) >= st.refMax) return { ok: false, why: 'max', r };
  return { ok: true, why: '', r };
}
const REF_WHY = { off: 'Freunde werben ist ausgeschaltet.', unknown: 'Diesen Code gibt es nicht.', self: 'Eigener Code geht nicht.', old: 'Gilt nur beim ersten Einkauf.', min: () => 'Erst ab ' + eur(S.settings.vMin) + ' Einkauf (ohne Vapes, Alkohol, Energy, Pfand).', max: () => 'Werber:in hat diesen Monat schon ' + S.settings.refMax + ' Empfehlungen.' };
const refWhy = (w) => { const x = REF_WHY[w]; return typeof x === 'function' ? x() : x || ''; };
/* Nach dem Buchen (aus bookBuy): beide Gutscheine ausgeben */
function refApply(o, code) {
  const ck = refCheck(code, o.cust, o.totals.eligible, o); if (!ck.ok) return { ok: false, why: ck.why };
  const c = custRef(o.cust), r = ck.r; o.ref = r.id; if (c) { c.refBy = r.id; delete c.refIn; }
  const vNew = issueVoucher(o.cust, 'ref-new-' + o.cust, { kind: 'ref' }), vOld = issueVoucher(r.id, 'ref-' + o.cust, { kind: 'ref' });
  const kick = 'ab ' + eur(S.settings.vMin) + ' · ' + S.settings.vDays + ' Tage gültig';
  if (r.id === S.me && vOld) { inboxAdd('🤝 ' + first(o.name) + ' hat deinen Code genutzt – 2 € für dich!', 'users', { big: eTag(vVal(vOld)), kick }); if (typeof wkInvite === 'function' && MKT()) wkInvite(o.name); setTimeout(() => refCelebrate(), 900); }
  if (o.cust === S.me && vNew) inboxAdd('🤝 Empfohlen von ' + first(r.name) + ': 2 € für dich fürs nächste Mal', 'users', { big: eTag(vVal(vNew)), kick });
  addLog('Empfehlung: ' + o.name + ' geworben von ' + r.name + (vNew && vOld ? ' · beide ' + eur(PROMO_VAL) : ' · Monatsdeckel erreicht'), 'Theke');
  return { ok: true, by: r, vNew, vOld };
}

/* ---------- Kunden-Dashboard ---------- */
const refUrl = (code) => location.origin + location.pathname + '?ref=' + encodeURIComponent(code);
const refText = (code) => 'Hol dir 2 € bei ' + S.settings.name + '! Nenn bei deinem ersten Einkauf (ab ' + eur(S.settings.vMin) + ') an der Theke meinen Code ' + code + ' – dann bekommen wir beide 2 €. ' + S.settings.address;
function refHTML() {
  const st = S.settings, m = me(); if (!m || st.ref === false) return '';
  const code = refCode(m), L = refList(m.id), mon = refMonthOf(m.id), earned = S.vouchers.filter((v) => v.cust === m.id && v.kind === 'ref').reduce((a, v) => a + vVal(v), 0);
  const isNew = !m.refBy && !visited(m.id), pend = m.refIn || S.ui.refIn || '';
  return `<section class="card rf" id="meRef" aria-labelledby="hRef" tabindex="-1">
    <div class="rf-hd"><span><h2 id="hRef">${ICON.users}Freunde einladen</h2>
      <p>Kauft dein Freund zum ersten Mal ein, bekommt ihr <b>beide ${eTag(PROMO_VAL)}</b>.</p></span><span class="rf-coins" aria-hidden="true"><i>${eTag(PROMO_VAL)}</i><i>${eTag(PROMO_VAL)}</i></span></div>
    <button type="button" class="btn btn-y btn-wide" data-rf-share>${ICON.share}Freund einladen</button>
    <div class="rf-code"><span><small>Dein Code</small><b id="rfCode">${esc(code)}</b></span><button type="button" class="rf-qb" data-rf-qr aria-label="QR-Code zum Einladen zeigen">${ICON.qr}</button><button type="button" class="rf-cp" data-rf-copy aria-label="Code ${esc(code)} kopieren">${ICON.check}<span>Kopieren</span></button></div>
    ${L.length ? `<ul class="rf-l">${L.slice(0, 3).map((o) => `<li>${ICON.users}<span><b>${esc(first(o.name))}</b><small>${new Date(o.createdAt).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' })} · erster Einkauf</small></span><em>+${eTag(PROMO_VAL)}</em></li>`).join('')}</ul>` : ''}
    ${isNew ? `<form class="rf-in" data-rf-in novalidate><label for="rfIn">Hast du einen Code von Freunden?</label><span><input class="b-inp" id="rfIn" name="code" autocapitalize="characters" autocomplete="off" placeholder="z. B. SD-MIA123" value="${esc(pend)}"><button type="submit" class="btn btn-sm btn-k">Merken</button></span><small id="rfInMsg" aria-live="polite">${pend && (refFind(pend) || (REAL && refOk(pend))) ? 'Gemerkt – an der Theke wird er bei deinem ersten Einkauf angerechnet.' : 'Gilt bei deinem ersten Einkauf ab ' + eur(st.vMin) + '.'}</small></form>` : ''}
    <details class="rf-fine"><summary>${L.length ? `${L.length} geworben · ${eTag(earned)} verdient` : 'So geht’s und Bedingungen'}${ICON.chevD}</summary><div class="rf-mb">
      <ol class="rf-flow" aria-label="So geht’s">${[[ICON.share, 'Code teilen'], [ICON.bag, 'Freund kauft ab ' + eTag(st.vMin)], [ICON.gift, 'Beide +' + eTag(PROMO_VAL)]].map(([ic, t], i) => `<li style="--i:${i}"><i aria-hidden="true">${ic}</i><span>${t}</span></li>`).join('')}</ol>
      <div class="rf-st"><span class="rf-dots" role="img" aria-label="${mon} von ${st.refMax} Empfehlungen diesen Monat">${Array.from({ length: st.refMax }, (_, i) => `<i class="${i < mon ? 'on' : ''}"></i>`).join('')}</span><span><b>${mon} von ${st.refMax}</b> diesen Monat</span></div>
      ${refUnHTML()}
      ${refGoalHTML(L.length)}
      <p class="kk-note">Nur für Neukund:innen · höchstens ${st.refMax} pro Monat · Gutschein ab ${eur(st.vMin)}, ${st.vDays} Tage gültig · nicht für Vapes, Alkohol oder Energy-Drinks. Den ersten Einkauf bestätigt die Theke. ${REAL ? 'Anmeldungen über deinen Link zählt der Server.' : 'Demo: auf diesem Gerät.'}</p></div></details>
  </section>`;
}
/* §107 Fortschritt zur nächsten Challenge: gültige Einladungen oder angemeldete Freunde, einer der Balken reicht */
function refUnHTML() {
  if (!MKT() || !wkFrOn()) return '';
  const st = wkStats(), c = WK_CH.find((x) => !wkUnlock(x, st).ok), q = `<button type="button" class="wk-q" data-invinfo="${c ? c.id : ''}" aria-label="Wann zählt eine Einladung?">?</button>`;
  if (!c) return `<div class="rf-un ok"><p><i aria-hidden="true">${ICON.unlock}</i><b>Alle Challenges sind frei</b>${q}</p></div>`;
  const u = wkUnl(c.id), X = [['gültig', u[1], st.inv], ['angemeldet', u[2], st.reg]].filter((x) => x[1] > 0);
  return X.length ? `<div class="rf-un"><p><i aria-hidden="true">${ICON.lock}</i><b>Schaltet „${esc(c.n)}“ frei</b>${q}</p><div class="rf-ur">${X.map(([t, n, h], i) => `${i ? '<em>oder</em>' : ''}<span class="${h >= n ? 'ok' : ''}" style="--p:${Math.min(1, h / n).toFixed(3)}"><b>${Math.min(h, n)}<small>/${n}</small></b><small>${t}</small><i aria-hidden="true"></i></span>`).join('')}</div></div>` : '';
}
async function refCopy(btn) {
  const code = refCode(me());
  try { await navigator.clipboard.writeText(code); toast('Code ' + code + ' kopiert', 'check'); } catch (e) { toast('Dein Code: ' + code, 'info'); }
  if (btn) { btn.classList.add('ok'); buzz(8); setTimeout(() => btn.classList.remove('ok'), 1400); }
}
function refQr() {
  const code = refCode(me());
  confirmDlg({ title: 'Freunde werben', html: `<div class="rw-code rw-code-big">${QR.svg(refUrl(code), 'Empfehlungs-Link mit Code ' + code)}<span><small>Freund scannt oder nennt an der Theke</small><b>${esc(code)}</b><em>Beide bekommen ${eTag(PROMO_VAL)} · erster Einkauf ab ${eur(S.settings.vMin)}</em></span></div><p class="kk-note">Demo · auf diesem Gerät.</p>`, actions: [{ k: 'n', label: 'Fertig', cls: 'btn-k' }] });
}
async function refSaveIn(f) {
  const v = String(f.elements.code.value || '').trim(), msg = $('#rfInMsg'), m = custRef(S.me); if (!m) return;
  if (!v) { delete m.refIn; S.ui.refIn = ''; save(); if (msg) msg.textContent = 'Kein Code gemerkt.'; return; }
  /* echter Betrieb: Der Code gehört meist zu einem anderen Handy – der Server prüft und zählt ihn */
  if (REAL && SB.on && !refFind(v)) {
    const no = (t) => { if (msg) { msg.textContent = t; msg.classList.add('w'); } buzz([8, 30, 8]); };
    if (!refOk(v)) return no(refWhy('unknown'));
    let why; try { why = await refJoin(v); } catch (e) { return no(e.message); }
    if (why && why !== 'done') return no(why === 'self' ? refWhy('self') : why === 'old' ? 'Codes gelten nur in den ersten 14 Tagen nach der Anmeldung.' : refWhy('unknown'));
    m.refIn = refFmt(v); S.ui.refIn = ''; f.elements.code.value = m.refIn; save(); if (msg) { msg.classList.remove('w'); msg.textContent = 'Gemerkt – nenn den Code bei deinem ersten Einkauf an der Theke.'; }
    toast('Code gemerkt – beim ersten Einkauf ab ' + eur(S.settings.vMin) + ' gibt’s 2 € für euch beide.', 'gift'); return;
  }
  const ck = refCheck(v, m.id, NaN);
  if (!ck.ok) { if (msg) { msg.textContent = refWhy(ck.why); msg.classList.add('w'); } buzz([8, 30, 8]); return; }
  m.refIn = refCode(ck.r); f.elements.code.value = m.refIn; save(); if (msg) { msg.classList.remove('w'); msg.textContent = 'Gemerkt – empfohlen von ' + first(ck.r.name) + '. An der Theke wird er bei deinem ersten Einkauf angerechnet.'; }
  toast('Code gemerkt – beim ersten Einkauf ab ' + eur(S.settings.vMin) + ' gibt’s 2 € für euch beide.', 'gift');
}
/* Link ?ref=CODE: Code für den ersten Einkauf vormerken */
function refFromUrl() {
  let q = ''; try { q = new URLSearchParams(location.search).get('ref') || ''; } catch (e) { return; }
  if (!q || S.settings.ref === false) return;
  const r = refFind(q); if (!r && !(REAL && refOk(q))) return;
  const m = custRef(S.me), code = refFmt(q), on = REAL ? isSbSession() : !!user();
  if (on && m && (refNorm(refCode(m)) === refNorm(q) || m.refBy || visitsBefore(m.id) > 0)) { S.ui.refIn = ''; save(); if (r && r.id === m.id) return; }
  else { S.ui.refIn = code; if (on && m) m.refIn = code; save(); }
  /* ohne Konto übernimmt die Einladung auf der Club-Tür (gateHTML), sonst der Willkommens-Dialog */
  if (on) setTimeout(() => refWelcome(r, code), 1800);
}
/* Einladung für Besucher ohne Konto: Karte oben auf der Club-Tür */
function refInvHTML() {
  const code = S.ui.refIn; if (!code || S.settings.ref === false) return '';
  const r = refFind(code), nm = r ? esc(first(r.name)) : '';
  return `<div class="gt-inv"><span class="gt-ic" aria-hidden="true"><i>${eTag(PROMO_VAL)}</i><i>${eTag(PROMO_VAL)}</i></span><span><b>${nm ? nm + ' lädt dich ein' : 'Du bist eingeladen'}</b><small>${eTag(PROMO_VAL)} für dich, ${eTag(PROMO_VAL)} für ${nm || 'deinen Freund'} – beim ersten Einkauf ab ${eTag(S.settings.vMin)}.</small></span></div>`;
}

/* ---------- §76b Ausbau: Teilen-Menü, Ziele, Feier-Moment, Willkommen für Freunde, Startseiten-Karte ---------- */
/* Ziele ohne Geld – nur Titel (kostet den Laden nichts) */
const REF_GOALS = [[1, 'Erster Freund', '🤝'], [3, 'Crew', '🛡️'], [5, 'Club-Botschafter:in', '📣'], [10, 'Legende', '👑']];
function refGoal(n) {
  const done = REF_GOALS.filter((g) => n >= g[0]), next = REF_GOALS.find((g) => n < g[0]) || null, prev = done.length ? done[done.length - 1][0] : 0;
  return { title: done.length ? done[done.length - 1] : null, next, pct: next ? Math.round((n - prev) / (next[0] - prev) * 100) : 100 };
}
function refGoalHTML(n) {
  const g = refGoal(n);
  return `<div class="rf-goal"><span class="rf-gi" aria-hidden="true">${g.title ? g.title[2] : '🎯'}</span><span class="rf-gt"><b>${g.title ? esc(g.title[1]) : 'Dein erstes Ziel'}</b><small>${g.next ? 'Noch ' + (g.next[0] - n) + (g.next[0] - n === 1 ? ' Freund' : ' Freunde') + ' bis „' + esc(g.next[1]) + '“' : 'Höchste Stufe erreicht – danke!'}</small><span class="rf-gb" style="--p:${g.pct}%" aria-hidden="true"><i></i></span></span></div>`;
}
/* Teilen-Menü: WhatsApp, SMS, Kopieren, Systemmenü */
function refShare() {
  const code = refCode(me()), url = refUrl(code), txt = refText(code), full = txt + ' ' + url;
  confirmDlg({ title: 'Code teilen', html: `<div class="rf-sh">
      <div class="rf-msg" aria-label="Nachricht"><small>Deine Nachricht</small><p>${esc(txt)} <u>${esc(url)}</u></p></div>
      <div class="rf-ch">
        <a class="rf-c wa" href="https://wa.me/?text=${encodeURIComponent(full)}" target="_blank" rel="noopener"><i aria-hidden="true">💬</i><b>WhatsApp</b></a>
        <a class="rf-c sm" href="sms:?&amp;body=${encodeURIComponent(full)}"><i aria-hidden="true">✉️</i><b>SMS</b></a>
        <button type="button" class="rf-c cp" data-rf-copytxt><i aria-hidden="true">📋</i><b>Kopieren</b></button>
        ${navigator.share ? `<button type="button" class="rf-c mo" data-rf-native><i aria-hidden="true">${ICON.share}</i><b>Mehr …</b></button>` : `<button type="button" class="rf-c mo" data-rf-qr><i aria-hidden="true">${ICON.qr}</i><b>QR-Code</b></button>`}
      </div>
      <p class="kk-note">Du verschickst die Nachricht selbst aus deiner App – wir senden nichts. Gilt nur für Neukund:innen.</p></div>`, actions: [{ k: 'n', label: 'Fertig', cls: 'btn-k' }] });
}
async function refShareNative() {
  const code = refCode(me());
  try { await navigator.share({ title: '2 € für dich', text: refText(code), url: refUrl(code) }); } catch (e) { /* abgebrochen */ }
}
async function refCopyText(btn) {
  const code = refCode(me());
  try { await navigator.clipboard.writeText(refText(code) + ' ' + refUrl(code)); toast('Nachricht kopiert – jetzt einfügen und schicken.', 'check'); if (btn) { btn.classList.add('ok'); setTimeout(() => btn.classList.remove('ok'), 1400); } } catch (e) { toast('Dein Code: ' + code, 'info'); }
}
/* Feier-Moment beim Werber: neue Empfehlung seit dem letzten Öffnen */
function refCelebrate(tries = 0) {
  if (!S.settings.ref || !S.ui) return;
  const L = refList(S.me); if (!Array.isArray(S.ui.rfSeen)) { S.ui.rfSeen = L.map((o) => o.id); save(); return; }
  const nw = L.filter((o) => !S.ui.rfSeen.includes(o.id)); if (!nw.length) return;
  if (anyOpen() || document.hidden) { if (tries < 40) setTimeout(() => refCelebrate(tries + 1), 1500); return; }
  S.ui.rfSeen = L.map((o) => o.id); save();
  const n = L.length, names = nw.map((o) => esc(first(o.name))), g = refGoal(n), lvl = REF_GOALS.find((x) => x[0] === n);
  confirmDlg({ title: nw.length === 1 ? names[0] + ' ist dabei!' : nw.length + ' Freunde sind dabei!', html: `<div class="rf-cel"><div class="rf-burst" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}<span class="rf-big">+${eTag(PROMO_VAL * nw.length)}</span></div>
      <p><b>${names.join(', ')}</b> ${nw.length === 1 ? 'hat' : 'haben'} mit deinem Code zum ersten Mal eingekauft. Dein Gutschein liegt in deiner Gutschein-Tasche unter „Ich“.</p>
      ${lvl ? `<p class="rf-lvl">${lvl[2]} Neuer Titel: <b>${esc(lvl[1])}</b></p>` : g.next ? `<p class="rf-lvl">Noch ${g.next[0] - n} bis „${esc(g.next[1])}“</p>` : ''}</div>`,
    actions: [{ k: 'y', label: 'Noch jemanden einladen', cls: 'btn-y' }, { k: 'n', label: 'Super!', cls: 'btn-k' }] }).then((k) => { if (k === 'y') setTimeout(refShare, 350); });
  buzz([14, 40, 20]); announce((nw.length === 1 ? names[0] : nw.length + ' Freunde') + ' hat mit deinem Code eingekauft. ' + eTag(PROMO_VAL) + ' für dich.');
}
/* Willkommen für Freunde, die über einen Link kommen */
function refWelcome(r, code, tries = 0) {
  if (anyOpen()) { if (tries < 20) setTimeout(() => refWelcome(r, code, tries + 1), 1500); return; }
  const st = S.settings, nm = r ? first(r.name) : '';
  confirmDlg({ title: (nm || 'Dein Freund') + ' schenkt dir ' + eTag(PROMO_VAL), html: `<div class="rf-wel"><span class="rf-coins" aria-hidden="true"><i>2 €</i><b>+</b><i>2 €</i></span>
      <p>Nenn beim <b>ersten Einkauf ab ${eur(st.vMin)}</b> an der Theke den Code – dann bekommt ihr <b>beide einen ${rwG()}</b> fürs nächste Mal.</p>
      <div class="rf-code"><span><small>${nm ? 'Code von ' + esc(nm) : 'Dein Einladungs-Code'}</small><b>${esc(code)}</b></span></div>
      <ol class="rf-steps"><li><b>1</b><span>Club-Karte holen (kostenlos)</span></li><li><b>2</b><span>Im Laden ab ${eur(st.vMin)} einkaufen</span></li><li><b>3</b><span>Code nennen – 2 € für euch beide</span></li></ol>
      <p class="kk-note">Der Code ist schon gemerkt. Nicht für Vapes, Alkohol oder Energy-Drinks.${REAL ? '' : ' Demo · auf diesem Gerät.'}</p></div>`,
    actions: [{ k: 'y', label: 'Zu meiner Club-Karte', cls: 'btn-y' }, { k: 'n', label: 'Später', cls: 'btn-k' }] }).then((k) => { if (k === 'y') Pager.go(4); });
}
/* Startseite: kompakte Karte, ein Tipp öffnet das Teilen-Menü */
function refHomeHTML() {
  const m = me(); if (!m || !S.settings.ref) return '';
  const n = refList(m.id).length, code = refCode(m);
  return `<button type="button" class="hm-card rf-hm" data-rf-share><span class="rf-coins" aria-hidden="true"><i>2 €</i><b>+</b><i>2 €</i></span><span class="eb">${ICON.users}Freunde werben</span><b>2 € für dich, 2 € für deinen Freund</b><small>Dein Code <strong>${esc(code)}</strong>${n ? ' · ' + n + ' geworben' : ''}</small><span class="hm-go">Code teilen ${ICON.arrow}</span></button>`;
}
