/* ============ §76 Freunde werben: persönlicher Empfehlungscode, beide bekommen 2 € ============
   Regel: Eine neue Person nennt bei ihrem ERSTEN Einkauf (ab vMin, ohne Vapes/Alkohol/Energy/Pfand) den Code.
   Dann bekommen beide einen Gutschein über rewardMax (ab vMin, vDays gültig). Höchstens refMax pro Monat
   je Werber:in, kein eigener Code, zählt zum Monatsdeckel. Demo: Prüfung an der Theke auf diesem Gerät. */
const REF_UML = { 'Ä': 'AE', 'Ö': 'OE', 'Ü': 'UE', 'ß': 'SS' };
const refNorm = (s) => String(s || '').toUpperCase().replace(/[ÄÖÜß]/g, (x) => REF_UML[x]).replace(/[^A-Z0-9]/g, '');
function refCode(c) {
  if (!c) return '';
  const nm = refNorm(first(c.name || '')).replace(/[0-9]/g, '').slice(0, 5) || 'CLUB', dg = String(c.no || '').replace(/\D/g, '').slice(-3).padStart(3, '0');
  return 'SD-' + nm + dg;
}
const refFind = (code) => { const k = refNorm(code); return k.length >= 5 ? S.cust.find((c) => refNorm(refCode(c)) === k) || null : null; };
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
  if (r.id === S.me && vOld) { inboxAdd('🤝 ' + first(o.name) + ' hat deinen Code genutzt – 2 € für dich!', 'users', { big: eTag(vVal(vOld)), kick }); if (typeof wkInvite === 'function' && MKT()) wkInvite(o.name); }
  if (o.cust === S.me && vNew) inboxAdd('🤝 Empfohlen von ' + first(r.name) + ': 2 € für dich fürs nächste Mal', 'users', { big: eTag(vVal(vNew)), kick });
  addLog('Empfehlung: ' + o.name + ' geworben von ' + r.name + (vNew && vOld ? ' · beide ' + eur(S.settings.rewardMax) : ' · Monatsdeckel erreicht'), 'Theke');
  return { ok: true, by: r, vNew, vOld };
}

/* ---------- Kunden-Dashboard ---------- */
const refUrl = (code) => location.origin + location.pathname + '?ref=' + encodeURIComponent(code);
const refText = (code) => 'Hol dir 2 € bei ' + S.settings.name + '! Nenn bei deinem ersten Einkauf (ab ' + eur(S.settings.vMin) + ') an der Theke meinen Code ' + code + ' – dann bekommen wir beide 2 €. ' + S.settings.address;
function refHTML() {
  const st = S.settings, m = me(); if (!m || st.ref === false) return '';
  const code = refCode(m), L = refList(m.id), mon = refMonthOf(m.id), earned = S.vouchers.filter((v) => v.cust === m.id && v.kind === 'ref').reduce((a, v) => a + vVal(v), 0);
  const isNew = !m.refBy && visitsBefore(m.id) === 0, pend = m.refIn || S.ui.refIn || '';
  return `<section class="card rf" id="meRef" aria-labelledby="hRef" tabindex="-1">
    <div class="rf-hd"><span class="rf-coins" aria-hidden="true"><i>2 €</i><b>+</b><i>2 €</i></span>
      <h2 id="hRef">Freunde werben</h2>
      <p>Dein Freund kauft <b>zum ersten Mal ab ${eur(st.vMin)}</b> und nennt deinen Code – ihr bekommt <b>beide ${eTag(st.rewardMax)}</b>.</p></div>
    <div class="rf-code"><span><small>Dein Code</small><b id="rfCode">${esc(code)}</b></span><button type="button" class="rf-cp" data-rf-copy aria-label="Code ${esc(code)} kopieren">${ICON.check}<span>Kopieren</span></button></div>
    <div class="rf-act"><button type="button" class="btn btn-y" data-rf-share>${ICON.share}Code teilen</button><button type="button" class="btn btn-k" data-rf-qr>${ICON.qr}QR zeigen</button></div>
    <ol class="rf-steps"><li><b>1</b><span>Code teilen</span></li><li><b>2</b><span>Freund kauft ab ${eur(st.vMin)} und nennt ihn an der Theke</span></li><li><b>3</b><span>Ihr bekommt beide ${eTag(st.rewardMax)}</span></li></ol>
    <div class="rf-st"><span class="rf-dots" role="img" aria-label="${mon} von ${st.refMax} Empfehlungen diesen Monat">${Array.from({ length: st.refMax }, (_, i) => `<i class="${i < mon ? 'on' : ''}"></i>`).join('')}</span><span><b>${mon}/${st.refMax}</b> diesen Monat · <b>${L.length}</b> geworben · <b>${eur(earned)}</b> verdient</span></div>
    ${L.length ? `<ul class="rf-l">${L.slice(0, 5).map((o) => `<li>${ICON.users}<span><b>${esc(first(o.name))}</b><small>${new Date(o.createdAt).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' })} · erster Einkauf</small></span><em>+${eTag(st.rewardMax)}</em></li>`).join('')}</ul>` : `<p class="rf-empty">Noch niemand geworben – schick deinen Code an Freunde, Familie oder in die Klassen-Gruppe.</p>`}
    ${isNew ? `<form class="rf-in" data-rf-in novalidate><label for="rfIn">Hast du einen Code von Freunden?</label><span><input class="b-inp" id="rfIn" name="code" autocapitalize="characters" autocomplete="off" placeholder="z. B. SD-MIA123" value="${esc(pend)}"><button type="submit" class="btn btn-sm btn-k">Merken</button></span><small id="rfInMsg" aria-live="polite">${pend && refFind(pend) ? 'Gemerkt – an der Theke wird er bei deinem ersten Einkauf angerechnet.' : 'Gilt bei deinem ersten Einkauf ab ' + eur(st.vMin) + '.'}</small></form>` : ''}
    <p class="kk-note">Nur für Neukund:innen · höchstens ${st.refMax} pro Monat · Gutschein ab ${eur(st.vMin)}, ${st.vDays} Tage gültig · nicht für Vapes, Alkohol oder Energy-Drinks. Demo: auf diesem Gerät, die Theke bestätigt den ersten Einkauf.</p>
  </section>`;
}
async function refShare() {
  const code = refCode(me()), txt = refText(code), url = refUrl(code);
  if (navigator.share) { try { await navigator.share({ title: '2 € für dich', text: txt, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(txt + ' ' + url); toast('Einladung kopiert – jetzt einfügen und schicken.', 'share'); } catch (e) { toast('Dein Code: ' + code, 'info'); }
}
async function refCopy(btn) {
  const code = refCode(me());
  try { await navigator.clipboard.writeText(code); toast('Code ' + code + ' kopiert', 'check'); } catch (e) { toast('Dein Code: ' + code, 'info'); }
  if (btn) { btn.classList.add('ok'); buzz(8); setTimeout(() => btn.classList.remove('ok'), 1400); }
}
function refQr() {
  const code = refCode(me());
  confirmDlg({ title: 'Freunde werben', html: `<div class="rw-code rw-code-big">${QR.svg(refUrl(code), 'Empfehlungs-Link mit Code ' + code)}<span><small>Freund scannt oder nennt an der Theke</small><b>${esc(code)}</b><em>Beide bekommen ${eTag(S.settings.rewardMax)} · erster Einkauf ab ${eur(S.settings.vMin)}</em></span></div><p class="kk-note">Demo · auf diesem Gerät.</p>`, actions: [{ k: 'n', label: 'Fertig', cls: 'btn-k' }] });
}
function refSaveIn(f) {
  const v = String(f.elements.code.value || '').trim(), msg = $('#rfInMsg'), m = custRef(S.me); if (!m) return;
  if (!v) { delete m.refIn; S.ui.refIn = ''; save(); if (msg) msg.textContent = 'Kein Code gemerkt.'; return; }
  const ck = refCheck(v, m.id, NaN);
  if (!ck.ok) { if (msg) { msg.textContent = refWhy(ck.why); msg.classList.add('w'); } buzz([8, 30, 8]); return; }
  m.refIn = refCode(ck.r); f.elements.code.value = m.refIn; save(); if (msg) { msg.classList.remove('w'); msg.textContent = 'Gemerkt – empfohlen von ' + first(ck.r.name) + '. An der Theke wird er bei deinem ersten Einkauf angerechnet.'; }
  toast('Code gemerkt – beim ersten Einkauf ab ' + eur(S.settings.vMin) + ' gibt’s 2 € für euch beide.', 'gift');
}
/* Link ?ref=CODE: Code für den ersten Einkauf vormerken */
function refFromUrl() {
  let q = ''; try { q = new URLSearchParams(location.search).get('ref') || ''; } catch (e) { return; }
  const r = q && refFind(q); if (!r) return;
  const m = custRef(S.me); S.ui.refIn = refCode(r);
  if (m && m.id !== r.id && !m.refBy && visitsBefore(m.id) === 0) m.refIn = refCode(r);
  save(); setTimeout(() => toast('Empfehlung von ' + first(r.name) + ' gemerkt: beim ersten Einkauf ab ' + eur(S.settings.vMin) + ' bekommt ihr beide 2 €.', 'gift'), 1600);
}
