/* ==========================================================================
   CLUB-KONTO · echte Konten über Supabase (EU/Frankfurt) + Club-Tür
   - Ohne Konto: Club-Tür (Registrieren/Anmelden), nur Standort, FAQ und Kontakt erreichbar.
   - Konto, Name und Club-Nummer liegen auf dem Server (Tabelle sd_members, Zeilenrechte: nur eigene Daten).
   - Stempel, Coins und Punkte laufen in dieser Version weiter auf diesem Gerät (je Konto getrennt gespeichert).
   - Vorführmodus nur über /?demo (zurück mit /?demo=0): alter Ablauf ohne Server.
   ========================================================================== */
const DEMO_MODE = (() => { try { const q = new URLSearchParams(location.search); if (q.has('demo')) localStorage.setItem('sd.demo', q.get('demo') === '0' ? '0' : '1'); return localStorage.getItem('sd.demo') === '1'; } catch (e) { return false; } })();
const REAL = !DEMO_MODE;
const SB_URL = 'https://ausqirgaghwsnupfoeuv.supabase.co';
/* öffentlicher Anon-Schlüssel – darf im Frontend stehen, Rechte regelt die Datenbank */
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF1c3FpcmdhZ2h3c251cGZvZXV2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcxNTU5OTQsImV4cCI6MjExMjczMTk5NH0.jZYdZWiQqlUX9PZUEKopVz-nfYQJIhYAg3gVYpCmOaM';
const SB = (() => {
  const SK = 'sd.auth'; let sess = Store.get(SK);
  const DE = [[/invalid login credentials/i, 'E-Mail oder Passwort stimmt nicht.'], [/already registered|already been registered|already exists/i, 'Für diese E-Mail gibt es schon ein Konto. Melde dich einfach an.'],
    [/password should be at least|weak password|password.*characters/i, 'Das Passwort ist zu schwach – mindestens 8 Zeichen.'], [/unable to validate email|invalid.*email|email.*invalid/i, 'Bitte eine gültige E-Mail-Adresse eingeben.'],
    [/rate limit|too many/i, 'Zu viele Versuche. Bitte kurz warten.'], [/signups not allowed|signup.*disabled/i, 'Registrierung ist gerade geschlossen. Frag an der Theke nach.'],
    [/Failed to fetch|NetworkError|Load failed|network/i, 'Keine Verbindung. Prüf dein Internet und versuch es nochmal.']];
  const nice = (m) => { for (const [re, t] of DE) if (re.test(m)) return t; return 'Das hat nicht geklappt. Bitte versuch es nochmal.'; };
  const save = (s) => { sess = s; if (s) Store.set(SK, s); else Store.del(SK); };
  async function raw(path, opt = {}) {
    const h = { apikey: SB_KEY, 'Content-Type': 'application/json' };
    h.Authorization = 'Bearer ' + (opt.anon ? SB_KEY : (await token()) || SB_KEY);
    /* §50: mobiles Netz wackelt – Zeitlimit 15 s und bis zu 2 Wiederholungen bei Netzfehlern, danach klare Diagnose */
    let res, tries = 0;
    for (;;) {
      const ac = typeof AbortController === 'function' ? new AbortController() : null, to = ac ? setTimeout(() => ac.abort(), 15000) : 0;
      try { res = await fetch(SB_URL + path, { method: opt.method || 'GET', headers: h, body: opt.body === undefined ? undefined : JSON.stringify(opt.body), signal: ac ? ac.signal : undefined }); clearTimeout(to); break; }
      catch (e) {
        clearTimeout(to);
        if (tries < 2 && navigator.onLine !== false) { tries++; await new Promise((r) => setTimeout(r, tries === 1 ? 700 : 1800)); continue; }
        const er = new Error(navigator.onLine === false ? 'Du bist offline. Verbinde dich mit WLAN oder mobilen Daten und tipp nochmal.' : 'Der Club-Server ist gerade nicht erreichbar. Tipp nochmal – hilft das nicht: mobile Daten statt WLAN probieren oder Werbeblocker / „Privates DNS“ kurz ausschalten.');
        er.net = true; throw er;
      }
    }
    const txt = await res.text(); let data = null; try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
    if (!res.ok) { const er = new Error(nice(String((data && (data.msg || data.message || data.error_description || data.error_code || data.error)) || res.statusText))); er.status = res.status; er.retried = tries > 0; throw er; }
    return data;
  }
  const keep = (d) => { if (d && d.access_token) save({ access_token: d.access_token, refresh_token: d.refresh_token, expires_at: d.expires_at || Math.floor(Date.now() / 1000) + (d.expires_in || 3600), user: { id: d.user.id, email: d.user.email, name: (d.user.user_metadata || {}).full_name || '' } }); return d; };
  /* Erneuern: bei Netzfehler Sitzung behalten (offline nutzbar), bei abgelehntem Token abmelden */
  async function refresh() {
    if (!sess || !sess.refresh_token) return false;
    try { keep(await raw('/auth/v1/token?grant_type=refresh_token', { method: 'POST', anon: true, body: { refresh_token: sess.refresh_token } })); return true; }
    catch (e) { if (!e.net) save(null); return !!e.net; }
  }
  async function token() { if (!sess) return null; if (sess.expires_at * 1000 - Date.now() < 60000) await refresh(); return sess ? sess.access_token : null; }
  return {
    get on() { return !!(sess && sess.access_token && sess.user); },
    get user() { return sess ? sess.user : null; },
    async signUp(email, password, data) { const d = await raw('/auth/v1/signup', { method: 'POST', anon: true, body: { email, password, data } }); if (!d || !d.access_token) throw new Error('Fast geschafft – bitte bestätige deine E-Mail und melde dich dann an.'); return keep(d); },
    async signIn(email, password) { return keep(await raw('/auth/v1/token?grant_type=password', { method: 'POST', anon: true, body: { email, password } })); },
    async signOut(local) { if (!local) { try { await raw('/auth/v1/logout', { method: 'POST' }); } catch (e) { /* lokal trotzdem abmelden */ } } save(null); },
    rpc: (fn, body = {}) => raw('/rest/v1/rpc/' + fn, { method: 'POST', body }),
    refresh
  };
})();
const sbSid = (uid) => 'sb-' + uid;
const fmtCard = (c) => { const d = String(c || '').replace(/\D/g, ''); return d.length === 8 ? d.slice(0, 4) + ' ' + d.slice(4) : d; };
const isSbSession = () => !!(SB.on && S.session === sbSid(SB.user.id));

/* Konto auf diesem Gerät einrichten: eigener Club-Stand je Konto (Wechsel speichert den alten Stand) */
function clubAdopt(uid, name, email, card) {
  const sid = sbSid(uid), nm = String(name || 'Krieger').slice(0, 60);
  if (S.session !== sid) {
    const prev = typeof S.session === 'string' && S.session.startsWith('sb-') ? S.session.slice(3) : '';
    if (prev) Store.set('sd.u.' + prev, S);
    const snap = Store.get('sd.u.' + uid);
    const ui = Object.assign({}, S.ui, { page: 0 });
    let s = snap ? validate(snap) : null;
    if (!s || !s.cust.some((c) => c.id === s.me)) {
      s = defaults(); const cid = 'c-' + uid.replace(/-/g, '').slice(0, 10);
      s.cust.push({ id: cid, name: first(nm), no: fmtCard(card) || '—', stamps: 0, joined: 0, favs: [], rewards: 0, log: [] });
      s.me = cid; s.kk = null; s.wk = null; kkInit(s); wkInit(s);
    }
    const oldU = (s.users || []).find((u) => u.id === sid); s.users = [{ id: sid, name: nm, email, sb: true, avatar: oldU && oldU.avatar }]; s.session = sid; s.ui = snap ? Object.assign({}, ui, s.ui, { page: 0 }) : ui;
    S = s; dirty(); invalidateCust(); gridSig = '';
  } else {
    const u = user(); if (u) { u.name = nm; u.email = email; }
  }
  const m = me(); if (card && m) m.no = fmtCard(card);
  save();
}
async function clubSync() {
  if (!SB.on) return null;
  const m = await SB.rpc('sd_me');
  if (m && m.member) clubAdopt(SB.user.id, m.name || SB.user.name, m.email || SB.user.email, m.card);
  return m;
}
function clubAfterLogin() { renderAll(); renderHdrAv(); renderBell(); gateClose(); }
async function clubLogout() {
  if (!S.session) return;
  seenSave();
  const uid = SB.on ? SB.user.id : '';
  if (uid) Store.set('sd.u.' + uid, S);
  Promise.resolve().then(() => SB.signOut()).catch(() => {});
  S.session = null; save(); renderHdrAv(); renderMe();
  $$('dialog[open]').forEach((d) => d.id !== 'dlgBiz' && closeDlg(d));
  gateOpen(); toast('Abgemeldet. Bis bald im Club!', 'logout');
}
async function clubDelete() {
  if (SB.user && SB.user.email === PROBE.mail) { toast('Das Probe-Mitglied ist ein gemeinsames Test-Konto und kann nicht gelöscht werden. Melde dich einfach ab.', 'info'); return; }
  const k = await confirmDlg({ title: 'Konto wirklich löschen?', html: '<p>Dein Club-Konto mit Name, E-Mail und Club-Nummer wird auf dem Server gelöscht. ' + CLUB_GETS() + ' auf diesem Gerät verschwinden ebenfalls. Das kann man nicht rückgängig machen.</p>', actions: [{ k: 'y', label: 'Konto endgültig löschen', cls: 'btn-p' }, { k: 'n', label: 'Abbrechen', cls: 'btn-k' }] });
  if (k !== 'y') return;
  try {
    const r = await SB.rpc('sd_delete_account');
    if (!r || !r.deleted) { toast('Löschen ging nicht – bitte kontaktiere uns.', 'alert'); return; }
    const uid = SB.user.id, dm = SB.user.email; await SB.signOut(true); Store.del('sd.u.' + uid); const dv = Store.get('sd.dev'); if (dv && dv.mail === dm) Store.del('sd.dev'); Store.del('sd.last');
    S = Object.assign(defaults(), { ui: Object.assign({}, S.ui, { page: 0 }) }); kkInit(S); wkInit(S); dirty(); invalidateCust(); save();
    renderAll(); gateOpen(); toast('Dein Konto wurde gelöscht.', 'check');
  } catch (e) { toast(e.message, 'alert'); }
}

/* ---------- Club-Tür ---------- */
let gateOn = false;
/* §87 · Wer war zuletzt hier? Nur Vorname, Kartenstand und E-Mail auf diesem Gerät – für „Willkommen zurück“ an der Tür und nach einer Pause */
function seenSave() {
  const u = user(), m = me(); if (!u || !m) return;
  Store.set('sd.last', { r: REAL, mail: u.email || '', n: first(u.name), st: int(m.stamps, 0), no: String(m.no || ''), v: openVoucher() ? vName(openVoucher()) : '', t: Date.now() });
}
function known() { const k = Store.get('sd.last'); return k && k.r === REAL && typeof k.n === 'string' && k.n && typeof k.mail === 'string' ? k : null; }
/* echte Produkte aus dem Sortiment rund um die Karte (nie 18+) */
const GT_ART = ['korean-strawberry-soda', 'honey-butter-chips', 'peach-rings', 'melon-soda', 'berry-clouds', 'sour-ribbons'];
function gateHTML(k = known()) {
  const st = S.settings, req = st.stampsReq, sh = shopStatus();
  const perk = (ic, t, s) => `<li class="gt-c"><span class="gt-ci" aria-hidden="true">${ICON[ic] || ''}</span><b>${t}</b><small>${s}</small></li>`;
  const art = GT_ART.map(prod).filter((p) => p && !p.adult).map((p, i) => `<span class="gt-pr gt-p${i + 1}"><i>${artDeco(p)}</i></span>`).join('');
  const nm = k ? esc(k.n) : '', left = k ? Math.max(0, req - int(k.st, 0)) : 0;
  const card = `<div class="gt-stage${k ? ' gt-kn' : ''}"><div class="gt-arts" aria-hidden="true">${art}</div><button type="button" class="gt-card" data-gate-card aria-label="${k ? 'Deine Club-Karte' : `Vorschau: ${req} Stempel ergeben einen ${rwG()}. Tippen zum Wiederholen`}">${cardPreview(k ? k.n : 'Dein Name', k && k.no ? k.no : '•••• ••••', 0, k ? 'Mitglied' : 'Club-Karte · gratis')}<span class="gt-win" aria-hidden="true">${ICON.gift}<b>${rwG()}!</b></span></button></div>`;
  return `<div class="gt-bg" aria-hidden="true"><i class="gt-o1"></i><i class="gt-o2"></i><i class="gt-o3"></i><span class="gt-door gt-dl"></span><span class="gt-door gt-dr"></span><span class="gt-beam"></span></div>
    <div class="gt-in${k ? ' gt-back' : ''}">
      <div class="gt-logo" aria-hidden="true">${wordmark({ fg: '#FFF8EC', acc: '#FFDC45' })}</div>
      <button type="button" class="gt-kick" data-open-loc data-st="${sh.st}"><i aria-hidden="true"></i>${esc(sh.txt)}</button>
      <h1 class="gt-h" id="gateH">${k ? `Willkommen zurück, <em>${nm}!</em>` : `${req} Stempel. <em>1 Snack gratis.</em>`}</h1>
      ${card}
      <p class="gt-p">${k ? (k.v ? `Dein <b>${esc(k.v)}</b> wartet auf dich.` : `Noch <b>${left} Stempel</b> bis zum ${rwG()}.`) : `Ab ${eTag(st.stampMin)} Einkauf gibt’s 1 Stempel am Tag. Karte an der Theke zeigen, fertig.`}</p>
      <div class="gt-a">
        ${k ? `<button type="button" class="btn btn-y gt-go" data-gate="login" data-gate-known><span>Weiter als ${nm}</span>${ICON.arrow || ''}</button>
        <button type="button" class="btn gt-in2" data-gate-other>Nicht ${nm}? Anderes Konto</button>`
    : `<button type="button" class="btn btn-y gt-go" data-gate="reg"><span>Kostenlos Mitglied werden</span>${ICON.arrow || ''}</button>
        <button type="button" class="btn gt-in2" data-gate="login">Ich bin schon Mitglied · Anmelden</button>`}
      </div>
      ${k ? '' : `<p class="gt-trust"><span>${ICON.check}kostenlos</span><span>${ICON.check}in 30 Sekunden</span><span>${ICON.check}ohne Download</span></p>
      <ul class="gt-cards" aria-label="Das wartet im Club">${perk('gift', st.welc + '× ' + eTag(PROMO_VAL), 'zum Start')}${perk('star', 'Punkte', 'für Rabatte')}${MKT() ? perk('flame', 'Freitags', 'bis 25 € gewinnen') : perk('card', 'Comeback', '+ Geburtstag')}</ul>`}
      <nav class="gt-f" aria-label="Infos ohne Konto"><button type="button" data-open-loc>Standort &amp; Zeiten</button><button type="button" data-faq="">FAQ</button><button type="button" data-contact>Kontakt</button></nav>
    </div>`;
}
/* Karte erklärt sich selbst: Stempel klopfen nacheinander auf die Karte, bei voller Karte springt der Gratis-Snack heraus.
   Bekannte Mitglieder sehen ihren eigenen Stand. Tippen spielt es noch einmal. */
let gtT = [];
function gateStamps(g) {
  gtT.forEach(clearTimeout); gtT = [];
  const k = known(), req = S.settings.stampsReq, all = $$('.gt-card .st', g), n = Math.min(all.length, k ? int(k.st, 0) : req), stage = $('.gt-stage', g), pr = $('.gt-card .f-prog', g);
  if (!all.length || !stage) return;
  stage.classList.remove('won'); all.forEach((x) => x.classList.remove('on', 'press'));
  const at = (i) => { all[i].classList.add('on'); if (pr) pr.textContent = (i + 1) + '/' + req; };
  if (pr) pr.textContent = '0/' + req;
  const win = () => { if (!k) stage.classList.add('won'); };
  if (RM()) { for (let i = 0; i < n; i++) at(i); win(); return; }
  for (let i = 0; i < n; i++) gtT.push(setTimeout(() => { if (g.hidden) return; at(i); all[i].classList.add('press'); }, 650 + i * 300));
  gtT.push(setTimeout(win, 650 + n * 300 + 120));
}
/* Klicks an der Tür, die nicht direkt den Anmelde-Dialog öffnen */
function gateClick(t) {
  if (t.closest('[data-gate-card]')) { buzz(8); gateStamps($('#gate')); return true; }
  if (t.closest('[data-gate-other]')) { Store.del('sd.last'); ['liMail', 'liPw'].forEach((id) => { const i = $('#' + id); if (i) i.value = ''; }); gateOpen(); return true; }
  if (t.closest('[data-gate-known]')) {
    const k = known(); if (!k) return false;
    ['liMail', 'liPw'].forEach((id) => { const i = $('#' + id); if (i) i.value = ''; });
    openAuth('login', () => Pager.go(0));
    /* Passwort auf diesem Gerät hinterlegt (nur selbst erzeugte Beispiel-Konten): ein Tipp genügt */
    setTimeout(() => { const m = $('#liMail'), pw = $('#liPw'); if (m.value !== k.mail) return; if (pw.value) $('#formLogin').requestSubmit(); else pw.focus({ preventScroll: true }); }, RM() ? 60 : 650);
    return true;
  }
  return false;
}

/* ---------- Angemeldet und nach einer Pause wieder da: kurzer Gruß über der Leiste ---------- */
const WB_PAUSE = 30 * 60000;
let wbT = 0;
function wbText(d = new Date()) {
  const ov = openVoucher(), m = me(), req = S.settings.stampsReq, left = Math.max(0, req - int(m.stamps, 0)), bal = ptsBal();
  const fr = PTS_FREE.filter((f) => f.p <= bal).sort((a, b) => b.p - a.p)[0], h = Math.floor(berlin(d).min / 60);
  const hi = h < 5 ? 'Noch wach' : h < 11 ? 'Guten Morgen' : h < 17 ? 'Hallo' : 'Guten Abend';
  if (ov) { const dl = vDaysLeft(ov); return { hi, t: `Dein ${vName(ov)} wartet auf dich${dl !== null && dl <= 7 ? (dl <= 1 ? ' – nur noch heute' : ` – noch ${dl} Tage`) : ''}.`, b: 'Gutschein zeigen', go: 4 }; }
  if (fr) return { hi, t: `${num(bal)} Punkte: genug für „${fr.n}“.`, b: 'Punkte einlösen', go: 2 };
  return { hi, t: left === 1 ? `Nur noch 1 Stempel bis zum ${rwG()}!` : `Noch ${left} Stempel bis zum ${rwG()}.`, b: 'Karte zeigen', go: 4 };
}
function wbClose() { clearTimeout(wbT); const w = $('#wb'); if (!w) return; w.classList.remove('on'); setTimeout(() => w.remove(), RM() ? 0 : 420); }
function welcomeBack(force) {
  const k = known(), u = user(); if (!u || gateOn || $('#wb')) return false;
  let seen = false; try { seen = sessionStorage.getItem('sd.wb') === '1'; sessionStorage.setItem('sd.wb', '1'); } catch (e) { /* privat */ }
  if (!force && (seen || !k || k.mail !== u.email || Date.now() - k.t < WB_PAUSE || !S.tour || anyOpen() || Pager.cur() !== 0 || $('#spl'))) return false;
  const x = wbText(), m = me(), req = S.settings.stampsReq, days = k ? Math.floor((Date.now() - k.t) / DAY) : 0;
  const w = document.createElement('aside'); w.id = 'wb'; w.className = 'wb'; w.setAttribute('aria-label', 'Willkommen zurück');
  w.innerHTML = `<button type="button" class="wb-x" aria-label="Schließen">${ICON.x}</button><span class="wb-k">${days > 1 ? `Nach ${days} Tagen wieder da` : 'Schön, dass du wieder da bist'}</span><b class="wb-h">${x.hi}, ${esc(first(u.name))}!</b>
    <span class="wb-st" role="img" aria-label="${m.stamps} von ${req} Stempeln">${Array.from({ length: req }, (_, i) => `<i class="${i < m.stamps ? 'on' : ''}" style="--i:${i}">${i < m.stamps ? IC_STAMP : i === req - 1 ? ICON.gift : i + 1}</i>`).join('')}</span>
    <p class="wb-t">${esc(x.t)}</p><button type="button" class="btn btn-y wb-go"><span>${x.b}</span>${ICON.arrow || ''}</button><i class="wb-bar" aria-hidden="true"></i>`;
  document.body.appendChild(w); void w.offsetWidth; w.classList.add('on');
  $('.wb-x', w).onclick = wbClose; $('.wb-go', w).onclick = () => { wbClose(); Pager.go(x.go); };
  wbT = setTimeout(wbClose, 9000);
  /* Berühren hält an, nach unten wischen schließt */
  let y0 = null; w.addEventListener('pointerdown', (e) => { y0 = e.clientY; clearTimeout(wbT); w.classList.add('hold'); }, { passive: true });
  w.addEventListener('focusin', () => { clearTimeout(wbT); w.classList.add('hold'); });
  w.addEventListener('touchend', (e) => { if (y0 !== null && e.changedTouches[0].clientY - y0 > 40) wbClose(); y0 = null; }, { passive: true });
  on('page', wbClose);
  return true;
}
function gateOpen() {
  let g = $('#gate');
  if (!g) { g = document.createElement('section'); g.id = 'gate'; g.className = 'gate'; g.setAttribute('aria-labelledby', 'gateH'); document.body.appendChild(g); }
  g.innerHTML = gateHTML(); g.classList.remove('open', 'gone'); g.hidden = false; gateOn = true;
  document.documentElement.classList.add('gated');
  ['#app', '#nav', '#hdr', '#vp'].forEach((s) => { const el = $(s); if (el) el.inert = true; });
  const show = () => { g.classList.remove('gt-wait'); gateStamps(g); const b = $('.gt-go', g); if (b && !g.hidden && !matchMedia('(pointer: coarse)').matches) b.focus({ preventScroll: true }); };
  // Inhalt erst zeigen, wenn Anton und Bricolage dekodiert sind: sonst bricht die Überschrift mit der Ersatzschrift anders um und springt (CLS)
  const F = document.fonts;
  if (F && F.status !== 'loaded' && F.load) {
    g.classList.add('gt-wait');
    Promise.race([Promise.all([F.load('1em Anton'), F.load('1em Bricolage'), F.load('800 1em Bricolage')]), new Promise((r) => setTimeout(r, 1200))]).then(show, show);
  } else show();
}
function gateClose() {
  gtT.forEach(clearTimeout); gtT = [];
  const g = $('#gate'); document.documentElement.classList.remove('gated');
  Pager.measure(); Laden.measure(); AnimGate.scan();
  ['#app', '#nav', '#hdr', '#vp'].forEach((s) => { const el = $(s); if (el) el.inert = false; });
  gateOn = false; if (!g) return;
  if (RM()) { g.hidden = true; return; }
  g.classList.add('open'); setTimeout(() => { g.classList.add('gone'); g.hidden = true; }, 1100);
}
/* Start: Tür zeigen, wenn kein echtes Konto angemeldet ist; Sitzung im Hintergrund prüfen */
/* Nur registrierte Kund:innen: ohne Konto bleibt die Club-Tür zu – echt (Server) wie im Vorführmodus (Gerätekonto) */
function gateBoot() {
  if (!REAL) { if (!user()) gateOpen(); return; }
  document.documentElement.classList.add('real');
  if (!isSbSession()) {
    if (S.session) { S.session = null; save(); }
    if (SB.on) { clubSync().then(() => { if (isSbSession()) clubAfterLogin(); }).catch(() => {}); }
    gateOpen(); return;
  }
  SB.refresh().then((ok) => { if (!ok && !SB.on) { S.session = null; save(); gateOpen(); } else clubSync().then(() => { renderHdrAv(); if (Pager.cur() === 4) renderMe(); }).catch(() => {}); });
}
