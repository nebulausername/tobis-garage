/* ==========================================================================
   TÜRSTEHER · echte Anmeldung über Supabase (Projekt vape-am-dom, Frankfurt)
   Google → Handynummer per SMS bestätigen → 100 Coins (serverseitig, 1× pro Nummer).
   Ohne fertiges Konto bleibt die App zu. Ausnahmen: Händlerbereich (#admin) und der
   klar markierte Vorführmodus (Demo-Kunde, nur lokal).
   Kein SDK: kleiner Client direkt gegen die Auth-REST-Schnittstelle (PKCE für Google).
   Datenbank: supabase/sd-club-auth.sql (sd_me, sd_claim_phone_bonus).
   ========================================================================== */
const SB_URL = 'https://ausqirgaghwsnupfoeuv.supabase.co', SB_KEY = 'sb_publishable_YWsOt1PKOrriS5KauIFljg_aAYDnynb';
const SBC = (() => {
  const SK = 'sd.auth.v1', VK = 'sd.pkce.v1';
  const rd = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  let ses = rd(SK), refreshing = null;
  const keep = (s) => { ses = s; try { if (s) localStorage.setItem(SK, JSON.stringify(s)); else localStorage.removeItem(SK); } catch (e) { /* privat */ } };
  addEventListener('storage', (e) => { if (e.key === SK) ses = rd(SK); });
  const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const fromTok = (j) => ({ at: j.access_token, rt: j.refresh_token, exp: j.expires_at ? j.expires_at * 1000 : Date.now() + (j.expires_in || 3600) * 1000, uid: j.user && j.user.id });
  async function req(path, o = {}) {
    const h = { apikey: SB_KEY, 'Content-Type': 'application/json' };
    if (o.auth) { const t = await token(); if (!t) throw Object.assign(new Error('Nicht angemeldet'), { code: 'no_session' }); h.Authorization = 'Bearer ' + t; }
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), o.timeout || 15000);
    let r;
    try { r = await fetch(SB_URL + path, { method: o.method || 'GET', headers: h, body: o.body ? JSON.stringify(o.body) : undefined, signal: ac.signal }); }
    catch (e) { throw Object.assign(new Error('Netzwerk'), { code: navigator.onLine === false ? 'offline' : 'network' }); }
    finally { clearTimeout(tm); }
    const txt = await r.text(); let j = null; try { j = txt ? JSON.parse(txt) : null; } catch (e) { /* kein JSON */ }
    if (!r.ok) throw Object.assign(new Error((j && (j.msg || j.message || j.error_description || j.error)) || 'HTTP ' + r.status), { status: r.status, code: (j && (j.error_code || j.code)) || '' });
    return j;
  }
  function token() {
    if (!ses) return Promise.resolve(null);
    if (ses.exp - Date.now() > 60000) return Promise.resolve(ses.at);
    if (!refreshing) refreshing = req('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: ses.rt } })
      .then((j) => { keep(fromTok(j)); return ses.at; }, (e) => { if (e.status === 400 || e.status === 401 || e.status === 403) keep(null); throw e; })
      .finally(() => { refreshing = null; });
    return refreshing;
  }
  async function google() {
    const v = b64u(crypto.getRandomValues(new Uint8Array(48))), ch = b64u(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)));
    try { localStorage.setItem(VK, v); } catch (e) { /* ohne Speicher klappt die Rückkehr nicht */ }
    const back = location.origin + location.pathname;
    location.assign(SB_URL + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(back) + '&code_challenge=' + ch + '&code_challenge_method=s256');
  }
  /* Rückkehr von Google: ?code=… (PKCE) oder ?error=… · räumt die Adresszeile auf */
  async function callback() {
    const q = new URLSearchParams(location.search), hq = new URLSearchParams(location.hash.slice(1));
    const code = q.get('code'), err = q.get('error_description') || q.get('error') || hq.get('error_description') || hq.get('error');
    if (!code && !err) return null;
    history.replaceState(history.state, '', location.pathname + (hq.get('error') ? '' : location.hash));
    if (err) return { error: err.replace(/\+/g, ' ') };
    let v = null; try { v = localStorage.getItem(VK); localStorage.removeItem(VK); } catch (e) { /* egal */ }
    if (!v) return { error: 'verifier' };
    keep(fromTok(await req('/auth/v1/token?grant_type=pkce', { method: 'POST', body: { auth_code: code, code_verifier: v } })));
    return { ok: true };
  }
  const sendSms = (phone) => req('/auth/v1/user', { method: 'PUT', auth: true, body: { phone } });
  async function verifySms(phone, code) { const j = await req('/auth/v1/verify', { method: 'POST', auth: true, body: { type: 'phone_change', phone, token: code } }); if (j && j.access_token) keep(fromTok(j)); return j; }
  const rpc = (fn, args) => req('/rest/v1/rpc/' + fn, { method: 'POST', auth: true, body: args || {} });
  const rpcAnon = (fn, args) => req('/rest/v1/rpc/' + fn, { method: 'POST', auth: !!ses, body: args || {}, timeout: 8000 });
  async function logout() { try { if (ses) await req('/auth/v1/logout', { method: 'POST', auth: true, timeout: 5000 }); } catch (e) { /* lokal trotzdem raus */ } keep(null); }
  const providers = () => req('/auth/v1/settings', { timeout: 6000 }).then((j) => (j && j.external) || {}, () => null);
  return { get session() { return ses; }, google, callback, sendSms, verifySms, rpc, rpcAnon, logout, providers };
})();

/* Telefonnummer: tolerante Eingabe → E.164 (+49…) und Anzeige in Gruppen */
function telE164(cc, raw) {
  let d = String(raw || '').replace(/[^\d+]/g, '');
  if (d.startsWith('+')) return /^\+[1-9]\d{7,14}$/.test(d) ? d : '';
  if (d.startsWith('00')) { d = '+' + d.slice(2); return /^\+[1-9]\d{7,14}$/.test(d) ? d : ''; }
  d = d.replace(/^0+/, '');
  if (cc === '49' && !/^1[5-7]\d{7,10}$/.test(d)) return '';
  return /^\d{6,13}$/.test(d) ? '+' + cc + d : '';
}
const telMask = (v) => { const d = String(v || '').replace(/\D/g, ''); return d.length > 6 ? '+' + d.slice(0, 2) + ' ' + d.slice(2, 5) + ' ••• ' + d.slice(-3) : '–'; };
const telFmt = (v) => String(v || '').replace(/^\+(\d{2})(\d{3})(\d{3,4})(\d+)$/, '+$1 $2 $3 $4');

/* Echtes Konto in den lokalen Club-Zustand übernehmen: eigene Karte, eigene (frische) Coins und Ruhm */
function sdAdopt(m, uid) {
  const id = 'sb-' + uid.slice(0, 12), cid = 'c-' + id, card = String(m.card || '').replace(/^(\d{4})(\d{4})$/, '$1 $2'), nm = String(m.name || 'Club-Mitglied').slice(0, 60);
  let u = S.users.find((x) => x.id === id);
  if (!u) { u = { id, sb: true, createdAt: Date.now() }; S.users.push(u); }
  Object.assign(u, { name: nm, email: m.email || '', phone: m.phone ? '+' + String(m.phone).replace(/^\+/, '') : '', card, promos: Array.isArray(m.promos) ? m.promos : (u.promos || []), admin: !!m.admin, intro: m.intro || null });
  const c = S.cust.find((x) => x.id === cid);
  if (c) Object.assign(c, { name: first(nm) || nm, no: card });
  else S.cust.push({ id: cid, name: first(nm) || nm, no: card, stamps: 0, joined: 0, favs: [], rewards: 0, log: [] });
  if (S.me !== cid) { S.me = cid; S.kk = { init: true }; kkInit(S); S.wk = { init: true }; wkInit(S); invalidateCust(); }
  if (m.bonus && !S.kk.led.some((e) => e.id === 'k-sb-welcome')) S.kk.led.push({ id: 'k-sb-welcome', t: Date.now(), p: 100, why: 'Startbonus Handynummer', k: 'bonus', ref: null });
  Intro.mirror(m);
  S.session = id; if (Array.isArray(m.promos)) Promo.mirror(m.promos, false); commit('user', 'club');
}

const Gate = (() => {
  const OKK = 'sd.gate.v1';
  let phone = '', resendAt = 0, tmr = 0, sending = false, verifying = false, gProv = null;
  const dlg = () => $('#dlgAuth'), errL = () => $('#liErr'), errR = () => $('#rgErr');
  const okFlag = (v) => { try { if (v) localStorage.setItem(OKK, v); else localStorage.removeItem(OKK); } catch (e) { /* egal */ } };
  const okGet = () => { try { return localStorage.getItem(OKK); } catch (e) { return null; } };
  const isDemo = () => S.session === 'u-demo';
  const bizOn = () => location.hash === '#admin' || ($('#dlgBiz') && $('#dlgBiz').open);
  const shake = (el) => { if (!el || RM()) return; el.classList.remove('gt-shake'); void el.offsetWidth; el.classList.add('gt-shake'); };
  const MSG = {
    offline: 'Du bist offline. Zum Anmelden brauchst du kurz Netz.',
    network: 'Keine Verbindung zum Club-Server. Versuch es gleich noch einmal.',
    verifier: 'Die Anmeldung wurde in einem anderen Fenster gestartet. Tippe bitte noch einmal auf „Mit Google fortfahren“.',
    google_off: 'Google-Anmeldung ist noch nicht freigeschaltet. Bis dahin geht nur der Vorführmodus (unten).'
  };
  const nice = (e) => MSG[e && e.code] || (e && e.message) || 'Das hat nicht geklappt.';

  const appLock = (on) => { const a = $('#app'); if (a) a.inert = !!on; };
  function lock(on) {
    const d = dlg(); if (on) d.dataset.lock = '1'; else delete d.dataset.lock;
    /* Performance: App dahinter ruht (CSS-Animationen, Schnee), solange die Tür zu ist */
    document.documentElement.classList.toggle('gate-on', !!on); if (XMAS.sync) XMAS.sync();
  }
  /* Gate zeigen: mode 'login' (Google) oder 'reg' (Nummer). Bei offenem Dialog läuft die Liquid-Welle rüber. */
  function show(mode, msg) {
    if (bizOn()) return;
    const d = dlg();
    const go = () => {
      lock(true);
      /* wie im Video: frisch von Google zurück → erst „verbunden“ zeigen, dann schwappt die Welle zur Nummer */
      if (!d.open && mode === 'reg' && !RM()) { googleOk(); applyMode('login'); openDlg(d); Liq.start(); setTimeout(() => { if ($('#authShell').dataset.mode === 'login' && d.dataset.lock) { setMode('reg'); prog('reg'); } }, 900); }
      else if (!d.open) { applyMode(mode); openDlg(d); Liq.start(); headFocus(mode); }
      else if ($('#authShell').dataset.mode !== mode) setMode(mode);
      if (mode === 'reg') phase(phone && resendAt ? 'code' : 'num');
      prog(mode);
      if (msg) setTimeout(() => { const el = mode === 'login' ? errL() : errR(); el.textContent = msg; el.classList.toggle('ok', msg[0] === '✓'); }, 60);
      if (mode === 'login') checkGoogle();
      Promo.paintGate(); Promo.featured().then(() => Promo.paintGate());
      Intro.paint(); Intro.load().then(Intro.paint);
    };
    const run = () => { if (lateReady()) go(); else { lateCss(); lateLoad().then(go, go); } };
    (window.__splAfter || ((f) => f()))(run);
  }
  function headFocus(mode) { const h = $(mode === 'reg' ? '#authTitleReg' : '#authTitle'); if (!h || (mode === 'reg' && fineTel())) return; h.tabIndex = -1; h.focus({ preventScroll: true }); }
  const fineTel = () => matchMedia('(pointer: fine)').matches;
  function googleOk() { const b = $('#gtGoogle'); b.classList.add('ok'); b.setAttribute('aria-disabled', 'true'); $('span', b).textContent = 'Google verbunden'; errL().textContent = ''; }
  function googleReset() { const b = $('#gtGoogle'); b.classList.remove('ok'); b.removeAttribute('aria-disabled'); b.removeAttribute('aria-busy'); $('span', b).textContent = 'Mit Google fortfahren'; }
  function prog(mode) { $$('#dlgAuth .gt-prog').forEach((ol) => { const L = ol.children; L[0].className = mode === 'reg' ? 'done' : 'on'; L[1].className = mode === 'reg' ? 'on' : ''; }); }
  async function checkGoogle() {
    if (gProv === null) gProv = await SBC.providers();
    if (gProv && gProv.google === false && !errL().textContent && !$('#gtGoogle').classList.contains('ok')) errL().textContent = MSG.google_off;
  }

  /* Was fehlt noch? Sitzung → Nummer → Bonus → App */
  async function check(boot) {
    if (bizOn()) return;
    if (!SBC.session && isDemo()) { okFlag(null); appLock(false); return; }
    if (!SBC.session) { if (user()) { S.session = null; commit('user'); } okFlag(null); show('login'); return; }
    const fast = boot && okGet() === SBC.session.uid && user() && user().sb;
    appLock(!fast);
    let m;
    try { m = await SBC.rpc('sd_me'); }
    catch (e) {
      if (fast && (e.code === 'offline' || e.code === 'network')) return;    /* Stammkunde offline: App bleibt offen */
      if (e.code === 'no_session' || e.status === 401 || e.status === 403) { await SBC.logout(); okFlag(null); show('login', 'Deine Sitzung ist abgelaufen. Melde dich bitte neu an.'); return; }
      show(dlg().open && $('#authShell').dataset.mode === 'reg' ? 'reg' : 'login', nice(e)); return;
    }
    route(m);
  }
  function route(m) {
    if (!m || !m.member) { show('login', 'Dein Club-Konto wird noch angelegt. Bitte gleich nochmal versuchen.'); return; }
    if (!m.phone_ok) { hello(m); show('reg'); return; }
    if (!m.bonus && !m.bonus_blocked) { claim(m); return; }
    settle(m, 0, m.bonus_blocked ? 'phone_used' : '');
  }
  function hello(m) { const n = first(m.name); $('#gtHi').textContent = (n && n !== 'Club-Mitglied' ? 'Hi ' + n + '! ' : '') + 'Wir schicken dir einen 6-stelligen Code per SMS.'; }
  async function claim() {
    let r, m;
    try { r = await SBC.rpc('sd_claim_phone_bonus'); m = await SBC.rpc('sd_me'); }
    catch (e) { show('reg', 'Dein Bonus konnte gerade nicht gebucht werden: ' + nice(e) + ' Lade die Seite neu – er geht nicht verloren.'); return; }
    intro = r && r.granted && r.intro ? { coins: r.intro, slot: r.intro_slot, slots: r.intro_slots } : null;
    settle(m, r && r.granted ? 100 : 0, r && r.reason);
  }
  let intro = null;
  /* Promocode aus der Tür (vorgemerkt) jetzt einlösen – Nummer ist bestätigt */
  async function settle(m, pts, why) {
    let pr = null;
    if (dlg().open && Promo.pending.get()) { pr = await Promo.redeemPending(); if (pr && pr.ok) { try { m = await SBC.rpc('sd_me'); } catch (e) { /* Spiegel folgt beim nächsten Start */ } } }
    finish(m, pts, why, pr);
  }
  function finish(m, pts, why, pr) {
    const uid = SBC.session.uid, fresh = dlg().open;
    sdAdopt(m, uid); okFlag(uid); lock(false); appLock(false);
    const pok = pr && pr.ok ? pr : null, ib = pts ? intro : null; intro = null;
    if (pts || pok) S.kk.pop = (S.kk.pop || 0) + pts + (ib ? ib.coins : 0) + (pok ? pok.coins : 0);
    if (!fresh) { renderKKNav(); if (back) toast('Willkommen zurück' + (first(m.name) && first(m.name) !== 'Club-Mitglied' ? ', ' + first(m.name) : '') + '!', 'star'); back = false; return; }
    const card = String(m.card || '').replace(/^(\d{4})(\d{4})$/, '$1 $2'), nm = first(m.name) === 'Club-Mitglied' ? '' : first(m.name);
    if (pts) celebrate('kk100', $('#gtOtp') || $('#gtGoogle'), dest(), nm, { card, bal: m.balance, promo: pok, intro: ib });
    else celebrate(why === 'phone_used' ? 'kkUsed' : 'login', $('#gtGoogle'), dest(), nm, { card, bal: m.balance });
    if (!pts && pok) setTimeout(() => toast('+' + pok.coins + ' Coins · Code ' + pok.code, 'star'), 600);
    if (pr && !pr.ok && pr.reason !== 'app_only') setTimeout(() => toast('Promocode: ' + Promo.why(pr.reason), 'info'), 900);
  }
  /* gemerkter Deep Link (z. B. #wand) nach dem Jackpot, sonst Ich */
  let want = null, back = false;
  const dest = () => () => { const i = want != null ? want : 4; want = null; Pager.go(i); renderKKNav(); };

  /* ---------- Nummer + Code ---------- */
  function phase(p) { const sec = $('#dlgAuth [data-pane="reg"]'); sec.dataset.ph = p; errR().textContent = ''; if (p === 'code') { paintOtp(); setTimeout(() => $('#gtOtp').focus({ preventScroll: true }), 80); } }
  function countdown() {
    clearInterval(tmr); const b = $('#gtResend');
    const f = () => { const s = Math.ceil((resendAt - Date.now()) / 1000); b.disabled = s > 0; b.textContent = s > 0 ? 'Neu senden in 0:' + String(s).padStart(2, '0') : 'Neu senden'; if (s <= 0) clearInterval(tmr); };
    f(); tmr = setInterval(f, 1000);
  }
  let sends = 0;
  async function send(e) {
    if (e) e.preventDefault(); if (sending) return;
    const raw = $('#gtTel').value, p = telE164($('#gtCc').value, raw), b = $('#gtSend');
    errR().textContent = '';
    if (!p) { errR().textContent = $('#gtCc').value === '49' && /^0?[2-9]/.test(raw.replace(/\D/g, '')) ? 'Das sieht nach Festnetz aus – die SMS kommt nur aufs Handy (015…, 016…, 017…).' : 'Die Nummer sieht nicht vollständig aus.'; $('#gtTel').setAttribute('aria-invalid', 'true'); shake($('#gtTel').closest('.gt-tel')); $('#gtTel').focus(); return; }
    $('#gtTel').removeAttribute('aria-invalid');
    sending = true; busyBtn(b, true);
    try { await SBC.sendSms(p); }
    catch (er) {
      sending = false; busyBtn(b, false);
      const m = String(er.message || ''), c = er.code || '';
      errR().textContent = /[äöüß]|Codes|Nummer|SMS gehen|Versand/.test(m) ? m
        : /already|exists|registered/i.test(m) || c === 'phone_exists' ? 'Diese Nummer gehört schon zu einem anderen Club-Konto. Melde dich mit dem Google-Konto an, mit dem du sie bestätigt hast – oder nimm eine andere Nummer.'
        : /rate|seconds|too many/i.test(m) || er.status === 429 ? 'Zu viele Versuche. Warte kurz und probier es dann nochmal.'
        : /provider|sms|twilio|phone.*(disabled|not enabled)/i.test(m) ? 'SMS-Versand ist noch nicht eingerichtet. Bitte später nochmal – oder Bescheid an der Theke geben.'
        : nice(er);
      shake(b); return;
    }
    sending = false; busyBtn(b, false); phone = p; sends++;
    resendAt = Date.now() + Math.min(120, 30 * sends) * 1000;
    $('#gtSent').innerHTML = 'Code ist unterwegs an <b>' + esc(telFmt(p)) + '</b>.';
    $('#gtOtp').value = ''; phase('code'); countdown(); buzz(12); webOtp();
  }
  function paintOtp(st) {
    const v = $('#gtOtp').value, box = $('#dlgAuth .gt-box');
    $$('i', box).forEach((i, k) => { const ch = v[k] || ''; if (i.textContent !== ch) { i.textContent = ch; i.classList.toggle('f', !!ch); } i.classList.toggle('cur', k === Math.min(v.length, 5) && !st); });
    box.classList.toggle('ok', st === 'ok'); box.classList.toggle('bad', st === 'bad');
  }
  async function verify() {
    const inp = $('#gtOtp'), v = inp.value;
    if (verifying || v.length !== 6) return;
    verifying = true; inp.readOnly = true;
    try { await SBC.verifySms(phone, v); }
    catch (er) {
      verifying = false; inp.readOnly = false; paintOtp('bad'); shake($('#dlgAuth .gt-box')); buzz([20, 40, 20]);
      errR().textContent = er.status === 429 ? 'Zu viele Versuche. Warte kurz.' : /expired|invalid|token/i.test(er.message) || er.status === 403 || er.status === 400 ? 'Passt nicht. Nochmal? Codes gelten 10 Minuten.' : nice(er);
      setTimeout(() => { inp.value = ''; paintOtp(); inp.focus({ preventScroll: true }); }, 520); return;
    }
    paintOtp('ok'); buzz([10, 30, 10]); errR().textContent = '';
    clearInterval(tmr); resendAt = 0; verifying = false; inp.readOnly = false;
    await new Promise((r) => setTimeout(r, RM() ? 0 : 420));
    check(false);
  }
  /* Android Chrome: Code aus der SMS automatisch übernehmen (SMS endet mit „@domain #123456“) */
  function webOtp() {
    if (!('OTPCredential' in window)) return;
    const ac = new AbortController(); setTimeout(() => ac.abort(), 120000);
    navigator.credentials.get({ otp: { transport: ['sms'] }, signal: ac.signal }).then((o) => { if (o && o.code && $('#dlgAuth [data-pane="reg"]').dataset.ph === 'code') { $('#gtOtp').value = o.code.slice(0, 6); paintOtp(); verify(); } }, () => {});
  }

  /* Konto löschen: Bestätigung → Server löscht auth.users (Kaskade) → lokal aufräumen → Tür */
  async function del() {
    const u = user(); if (!u || !u.sb) return;
    const k = await confirmDlg({ title: 'Konto wirklich löschen?', html: `<p>Dein Club-Konto, deine Club-Karte <b>Nr. ${esc(u.card || '')}</b>, die Verknüpfung mit Google, deine Handynummer und alle Coins werden <b>endgültig</b> gelöscht.</p><p>Den Startbonus gibt es für diese Nummer nicht noch einmal (gespeichert bleibt nur ein anonymer Prüfwert ohne Nummer).</p>`, actions: [{ k: 'y', label: 'Endgültig löschen', cls: 'btn-p' }, { k: 'n', label: 'Behalten', cls: 'btn-g' }] });
    if (k !== 'y') return;
    let r;
    try { r = await SBC.rpc('sd_delete_account'); }
    catch (e) { toast('Löschen hat nicht geklappt: ' + nice(e), 'alert'); return; }
    if (!r || !r.deleted) { toast(r && r.reason === 'has_orders' ? 'Zu diesem Konto gibt es noch Bestellungen. Bitte an der Theke löschen lassen.' : 'Löschen hat nicht geklappt.', 'alert'); return; }
    const cid = 'c-' + u.id;
    S.users = S.users.filter((x) => x.id !== u.id); S.cust = S.cust.filter((c) => c.id !== cid);
    S.me = 'c-darius'; S.kk = {}; kkInit(S); S.wk = {}; wkInit(S); invalidateCust();
    await SBC.logout(); okFlag(null); phone = ''; resendAt = 0; googleReset();
    S.session = null; commit('user', 'club');
    $$('dialog[open]').forEach((d) => { if (d.id !== 'dlgAuth' && d.id !== 'dlgBiz') closeDlg(d); });
    const go = () => show('login', '✓ Dein Konto ist gelöscht. Danke, dass du dabei warst.');
    if (desk()) go(); else flood(go);
  }
  async function logout(silent) {
    await SBC.logout(); okFlag(null); phone = ''; resendAt = 0; googleReset();
    S.session = null; commit('user');
    $$('dialog[open]').forEach((d) => { if (d.id !== 'dlgAuth' && d.id !== 'dlgBiz') closeDlg(d); });
    setTimeout(() => show('login', silent ? '' : '✓ Abgemeldet. Bis bald!'), 120);
  }

  function wire() {
    const d = dlg();
    $$('.liq-cap', d).forEach((c) => c.insertAdjacentHTML('afterbegin', capSVG()));
    $('.gt-perk-cap', d).innerHTML = capSVG();
    /* gesperrt: Esc und Klick daneben schließen nicht; falls der Browser trotzdem schließt → wieder öffnen */
    d.addEventListener('cancel', (e) => { if (d.dataset.lock) { e.preventDefault(); e.stopImmediatePropagation(); } });
    addEventListener('pageshow', (e) => { if (e.persisted && !$('#gtGoogle').classList.contains('ok')) googleReset(); });
    d.addEventListener('close', () => { if (d.dataset.lock && !bizOn()) setTimeout(() => { if (!d.open && d.dataset.lock) { openDlg(d); Liq.start(); } }, 0); });
    d.addEventListener('click', (e) => {
      if (e.target.closest('#gtGoogle')) {
        const b = $('#gtGoogle'); if (b.classList.contains('ok')) return; errL().textContent = ''; errL().classList.remove('ok');
        if (navigator.onLine === false) { errL().textContent = MSG.offline; shake(b); return; }
        if (gProv && gProv.google === false) { errL().textContent = MSG.google_off; shake(b); return; }
        b.setAttribute('aria-busy', 'true'); buzz(10);
        SBC.google().catch(() => { b.removeAttribute('aria-busy'); errL().textContent = 'Google konnte nicht geöffnet werden.'; });
        return;
      }
      if (e.target.closest('#gtResend')) { if (Date.now() >= resendAt) { $('#gtTel').value = telFmt(phone).replace(/^\+\d{2}\s?/, ''); send(); } return; }
      if (e.target.closest('#gtChange')) { phone = ''; resendAt = 0; clearInterval(tmr); phase('num'); setTimeout(() => $('#gtTel').focus(), 60); return; }
      if (e.target.closest('#gtOut')) { logout(true); return; }
    });
    d.addEventListener('submit', (e) => { if (e.target.id === 'formTel') send(e); else if (e.target.id === 'formCode') { e.preventDefault(); verify(); } });
    d.addEventListener('input', (e) => {
      const t = e.target;
      if (t.id === 'gtOtp') { const v = t.value.replace(/\D/g, '').slice(0, 6); if (v !== t.value) t.value = v; errR().textContent = ''; paintOtp(); if (v.length === 6) verify(); else buzz(6); }
      else if (t.id === 'gtTel') { t.removeAttribute('aria-invalid'); errR().textContent = '';
        const m = t.value.replace(/[^\d+]/g, '').replace(/^00/, '+').match(/^\+(49|43|41|48|90|31)(\d{4,})$/);
        if (m) { $('#gtCc').value = m[1]; t.value = (m[1] === '48' ? '' : '0') + m[2]; }
        if (!t.value.startsWith('+') && !t.value.startsWith('00')) { const pos = t.selectionStart === t.value.length; const dgt = t.value.replace(/\D/g, ''); const f = dgt.replace(/^(0?1\d{2})(\d{0,4})(\d*)$/, (a, x, y, z) => [x, y, z].filter(Boolean).join(' ')); if (pos && f !== t.value) t.value = f; } }
    });
    const telOk = () => { const w = $('#dlgAuth .gt-tel'); if (w) w.classList.toggle('ok', !!telE164($('#gtCc').value, $('#gtTel').value)); };
    d.addEventListener('input', (e) => { if (e.target.id === 'gtTel') telOk(); });
    d.addEventListener('change', (e) => { if (e.target.id === 'gtCc') { telOk(); $('#gtTel').focus(); } });
    d.addEventListener('focusin', (e) => { if (e.target.id === 'gtOtp') paintOtp(); });
    d.addEventListener('focusout', (e) => { if (e.target.id === 'gtOtp') setTimeout(paintOtp, 0); });
    const bz = $('#dlgBiz'); if (bz) bz.addEventListener('close', () => setTimeout(() => { if (location.hash !== '#admin' && !isDemo() && !(user() && user().sb && okGet())) check(false); }, 300));
    addEventListener('online', () => { if (d.open && d.dataset.lock) check(false); });
  }

  async function boot() {
    wire();
    const pi = pageIdx((location.hash || '').slice(1)); if (pi > 0) want = pi;
    let cb = null;
    try { cb = await SBC.callback(); } catch (e) { cb = { error: nice(e) }; }
    if (cb && cb.error) { show('login', cb.error === 'verifier' ? MSG.verifier : /cancel|denied|access_denied/i.test(cb.error) ? 'Kein Problem – tipp einfach nochmal, wenn du bereit bist.' : 'Google-Anmeldung hat nicht geklappt: ' + cb.error); return; }
    back = !!(cb && cb.ok); check(!cb);
  }
  return { boot, check, show, logout, del, get demo() { return isDemo(); }, gating: () => !!dlg().dataset.lock };
})();
