/* ==========================================================================
   BENACHRICHTIGUNGEN · lokaler Zeitplan pro Bestellung
   Ehrlich: Es wird nichts verschickt. Hinweise erscheinen nur in der App auf
   diesem Gerät (Demo). Echter Versand bräuchte einen SMS-, Push- oder Mail-Dienst.
   ========================================================================== */
const MSG = {
  accepted: { l: 'Bestellung angenommen', ic: 'check', txt: (o) => 'Wir haben ' + o.code + ' angenommen und packen gleich.' },
  ready: { l: 'Abholbereit', ic: 'bag', txt: (o) => 'Deine Tüte ' + o.code + ' ist abholbereit.' },
  remind: { l: 'Erinnerung', ic: 'clock', txt: (o) => 'Gleich ist es so weit: Abholung ' + o.code + ' um ' + o.pickup.time + ' Uhr.' },
  wait: { l: '„Wir warten noch“', ic: 'bell', txt: (o) => o.code + ' liegt noch für dich bereit.' },
  moved: { l: 'Abholzeit verschoben', ic: 'clock', txt: (o) => 'Neue Abholzeit für ' + o.code + ': ' + o.pickup.time + ' Uhr.' },
  noshow: { l: 'Nicht abgeholt', ic: 'info', txt: (o) => o.code + ' wurde nicht abgeholt und wieder freigegeben.' }
};
const MSG_ST = { sent: 'angezeigt', plan: 'geplant', skip: 'entfallen', off: 'Hinweise aus' };
/* Abholzeit (Berliner Ortszeit) als Zeitstempel */
function pickupAt(o) {
  const p = o && o.pickup; if (!p || !p.date) return 0;
  const [h, mi] = String(p.time || '').split(':').map(Number); if (!Number.isFinite(h)) return 0;
  const b = berlin(), [y, m, d] = p.date.split('-').map(Number), [y0, m0, d0] = b.date.split('-').map(Number);
  const days = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y0, m0 - 1, d0)) / 86400000);
  return nowMin() + (days * 1440 + h * 60 + (mi || 0) - b.min) * MIN;
}
const hhmm = (t) => hm(berlin(new Date(t)).min);
function inMin(t) {
  const d = Math.round((t - Date.now()) / MIN), a = Math.abs(d);
  const s = a >= 60 ? Math.floor(a / 60) + ' Std' + (a % 60 ? ' ' + (a % 60) + ' Min' : '') : a + ' Min';
  return d === 0 ? 'jetzt' : d > 0 ? 'in ' + s : 'vor ' + s;
}
/* Kanal: das Demo-Profil folgt der eigenen Einstellung, alle anderen dem Händler-Schalter */
function chanOn(cid, s = S) { return cid === s.me ? !!s.ui.notify : !(s.mute && s.mute[cid]); }
function msgAdd(o, k, due, s = S) {
  const now = Date.now(), m = { k, due, st: 'plan', at: 0 };
  if (due <= now) { m.st = chanOn(o.cust, s) ? 'sent' : 'off'; m.at = now; }
  o.msgs.push(m); return m;
}
/* Erinnerung (−15 Min) und „Wir warten noch“ (+20 Min) neu planen */
function msgPlan(o, s = S) {
  o.msgs = o.msgs.filter((m) => m.st !== 'plan');
  const t = pickupAt(o), now = Date.now(); if (!t) return;
  if (t - 15 * MIN > now) msgAdd(o, 'remind', t - 15 * MIN, s);
  if (t + 20 * MIN > now) msgAdd(o, 'wait', t + 20 * MIN, s);
}
/* ältere Bestellungen (ohne Zeitplan) aus dem Verlauf nachtragen */
function msgInit(o, s = S) {
  if (Array.isArray(o.msgs)) return o.msgs;
  o.msgs = [];
  (o.history || []).forEach((h) => { if (h.s === 'accepted' || h.s === 'ready') o.msgs.push({ k: h.s, due: h.t, st: chanOn(o.cust, s) ? 'sent' : 'off', at: h.t }); });
  if (o.status === 'ready') msgPlan(o, s);
  return o.msgs;
}
function msgOn(o, st) {
  if (!Array.isArray(o.msgs)) { msgInit(o); return; }   // Altbestand: Verlauf enthält den neuen Status schon
  if (st === 'accepted' || st === 'ready') { msgAdd(o, st, Date.now()); if (st === 'ready') msgPlan(o); }
  else if (st === 'done' || st === 'cancelled') o.msgs.forEach((m) => { if (m.st === 'plan') m.st = 'skip'; });
}
/* Fällige Hinweise auslösen. Gibt die neu angezeigten zurück. */
function msgTick(s = S) {
  const out = [], now = Date.now();
  s.orders.forEach((o) => {
    if (!Array.isArray(o.msgs)) { if (!OPEN.includes(o.status)) return; msgInit(o, s); }
    o.msgs.forEach((m) => {
      if (m.st !== 'plan' || m.due > now) return;
      if (!OPEN.includes(o.status)) { m.st = 'skip'; return; }
      m.st = chanOn(o.cust, s) ? 'sent' : 'off'; m.at = now; out.push({ o, m });
    });
  });
  return out;
}
const msgPlanned = (o) => (o.msgs || []).filter((m) => m.st === 'plan').sort((a, b) => a.due - b.due);
function msgNext(cid) {
  let best = null;
  S.orders.forEach((o) => { if (o.cust !== cid || !OPEN.includes(o.status)) return; msgInit(o); const m = msgPlanned(o)[0]; if (m && (!best || m.due < best.m.due)) best = { o, m }; });
  return best;
}
function msgHist(cid, n = 8) {
  const L = []; S.orders.forEach((o) => { if (o.cust === cid && Array.isArray(o.msgs)) o.msgs.forEach((m) => { if (m.st === 'sent' || m.st === 'off') L.push({ o, m }); }); });
  return L.sort((a, b) => b.m.at - a.m.at).slice(0, n);
}
/* Erinnerung sofort zeigen; die geplante Erinnerung entfällt dann */
function msgNow(o) {
  msgInit(o); o.msgs = o.msgs.filter((m) => !(m.st === 'plan' && m.k === 'remind'));
  return msgAdd(o, 'remind', Date.now());
}
/* Abholzeit verschieben (gleicher Tag, bis Ladenschluss) */
function movePickup(o, d) {
  const t = pickupAt(o); if (!t) return false;
  const [h, mi] = o.pickup.time.split(':').map(Number), m = Math.min(S.settings.close, h * 60 + mi + d);
  if (m <= h * 60 + mi) return false;
  const old = o.pickup.time, nt = hm(m);
  o.pickup = Object.assign({}, o.pickup, { time: nt, label: String(o.pickup.label || '').replace(old, nt) || nt });
  msgInit(o); msgAdd(o, 'moved', Date.now()); if (o.status === 'ready') msgPlan(o);
  return true;
}
/* Vorschlag „Nicht abgeholt“: erst 30 Min nach der Abholzeit */
const noShowDue = (o) => o.status === 'ready' && pickupAt(o) > 0 && Date.now() > pickupAt(o) + 30 * MIN;
/* Hinweis in der Kunden-App zeigen (nur für das Demo-Profil auf diesem Gerät) */
function msgShow(o, m) { if (o && m && o.cust === S.me && m.st === 'sent') toast(MSG[m.k].txt(o), MSG[m.k].ic); }
function dayWord(t) { const a = berlin(new Date(t)).date, b = berlin(); if (a === b.date) return 'heute'; const [y, m, d] = b.date.split('-').map(Number); return a === new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10) ? 'morgen' : new Date(t).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }); }
/* Produkt-Änderungsprotokoll */
function plog(id, txt, who) { const L = (S.plog[id] = S.plog[id] || []); L.unshift({ t: Date.now(), txt, who: who || 'Händler-Demo' }); S.plog[id] = L.slice(0, 25); }
