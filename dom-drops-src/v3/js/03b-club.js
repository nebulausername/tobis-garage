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
    if (opt.prefer) h.Prefer = opt.prefer;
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
    rest: (path, opt) => raw('/rest/v1/' + path, opt || {}),
    refresh
  };
})();
const sbSid = (uid) => 'sb-' + uid;
const fmtCard = (c) => { const d = String(c || '').replace(/\D/g, ''); return d.length === 8 ? d.slice(0, 4) + ' ' + d.slice(4) : d; };
const isSbSession = () => !!(SB.on && S.session === sbSid(SB.user.id));

/* Konto auf diesem Gerät einrichten: eigener Club-Stand je Konto (Wechsel speichert den alten Stand) */
function clubAdopt(uid, name, email, card) {
  const sid = sbSid(uid), nm = String(name || 'Mitglied').slice(0, 60);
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
  if (m && m.member) { clubAdopt(SB.user.id, m.name || SB.user.name, m.email || SB.user.email, m.card); refAttach(); setTimeout(() => refSync(false), 0); }
  return m;
}
function clubAfterLogin() { gatePickApply(); renderAll(); renderHdrAv(); renderBell(); gateClose(); }
async function clubLogout() {
  if (!S.session) return;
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
    const uid = SB.user.id, dm = SB.user.email; await SB.signOut(true); Store.del('sd.u.' + uid); const dv = Store.get('sd.dev'); if (dv && dv.mail === dm) Store.del('sd.dev');
    S = Object.assign(defaults(), { ui: Object.assign({}, S.ui, { page: 0 }) }); kkInit(S); wkInit(S); dirty(); invalidateCust(); save();
    renderAll(); gateOpen(); toast('Dein Konto wurde gelöscht.', 'check');
  } catch (e) { toast(e.message, 'alert'); }
}

/* ---------- Club-Tür ---------- */
let gateOn = false;
/* §105 Schon vor der Tür Lieblinge antippen: wird gemerkt und nach dem Anmelden zu den Favoriten gelegt */
const gatePick = new Set();
function gatePickApply() { if (!gatePick.size) return; let n = 0; gatePick.forEach((id) => { if (prod(id) && !S.favs.includes(id)) { S.favs.unshift(id); n++; } }); gatePick.clear(); if (n) commit('favs'); }
function gatePickTap(b) {
  const id = b.dataset.gtPick, on = !gatePick.has(id); if (on) gatePick.add(id); else gatePick.delete(id);
  b.setAttribute('aria-pressed', String(on)); buzz(on ? 10 : 4);
  const t = $('#gtPickN'), n = gatePick.size; if (t) t.textContent = n ? (n === 1 ? '1 gemerkt' : n + ' gemerkt') + ' – liegt nach dem Anmelden bei deinen Favoriten.' : 'Tipp an, was du magst.';
}
function gateHTML() {
  const st = S.settings, L = phLive().slice(0, 7), fan = L.length >= 3 ? L.slice(0, 5) : [];
  const step = (ic, t, s) => `<li class="gt-c"><span class="gt-ci" aria-hidden="true">${ic}</span><b>${t}</b><small>${s}</small></li>`;
  return `<div class="gt-bg" aria-hidden="true"><img class="gt-shop" src="/app-icons/p/shop.webp" alt="" decoding="async"><i class="gt-o1"></i><i class="gt-o2"></i><span class="gt-door gt-dl"></span><span class="gt-door gt-dr"></span><span class="gt-beam"></span><span class="gt-flash"></span><span class="gt-burst"></span><span class="gt-seal"><span class="gt-sl">${ICON.lock}</span><span class="gt-su">${ICON.unlock}</span></span><b class="gt-wel">Willkommen im Club</b></div>
    <div class="gt-in">
      <div class="gt-logo" aria-hidden="true">${wordmark({ fg: '#FFF8EC', acc: '#FFDC45' })}</div>
      <div class="gt-tx">${refInvHTML()}
        <h1 class="gt-h" id="gateH">Naschen, stempeln, <em>gratis snacken.</em></h1>
        <p class="gt-p">Deine Club-Karte fürs Handy: ${st.stampsReq} Stempel = 1 ${rwG()}. Zum Start gibt’s ${st.welc}× ${eTag(PROMO_VAL)} dazu.</p>
      </div>
      <div class="gt-stage${fan.length ? '' : ' nofan'}" aria-hidden="true" data-gate="reg">
        ${fan.length ? `<div class="gt-fan">${fan.map((p, i) => `<span style="--i:${i};--bg:${p.color}">${ART.product(p, { plain: true, sz: '(min-width: 900px) 190px, 128px', load: i < 3 ? 'eager' : 'lazy' })}</span>`).join('')}</div>` : ''}
        <div class="gt-card">${cardPreview('Dein Name', '•••• ••••', 0, 'Deine Club-Karte · gratis').replace(/<\/div><\/div>$/, '<i class="gt-glare"></i></div></div>')}<span class="gt-lock">${ICON.lock}<span>Mit Konto freischalten</span></span></div>
      </div>
      <div class="gt-a">
        <button type="button" class="btn btn-y gt-go" data-gate="reg"><span>Club-Karte holen – gratis</span>${ICON.arrow || ''}</button>
        <button type="button" class="btn gt-in2" data-gate="login">Ich bin schon Mitglied · Anmelden</button>
        <p class="gt-trust"><span>${ICON.check}in 30 Sekunden</span><span>${ICON.check}ohne App-Store</span><span>${ICON.check}jederzeit löschbar</span></p>
      </div>
      ${L.length >= 3 ? `<section class="gt-shelf" aria-labelledby="gtShH"><div class="gt-sh"><h2 id="gtShH">Das liegt im Regal</h2><small>Beispielbilder</small></div>
        <div class="gt-rail" tabindex="0" role="group" aria-label="Produkte – wischen zum Blättern">${L.map((p) => `<button type="button" class="gt-ph" data-gt-pick="${p.id}" aria-pressed="${gatePick.has(p.id)}" aria-label="${esc(p.name)} merken" style="--bg:${p.color}">${ART.product(p, { plain: true, sz: '150px' })}<i aria-hidden="true">${ICON.heart}</i><b>${esc(p.name)}</b></button>`).join('')}</div>
        <p class="gt-pn" id="gtPickN" role="status">${gatePick.size ? gatePick.size + ' gemerkt' : 'Tipp an, was du magst.'}</p></section>` : ''}
      <section class="gt-how" aria-labelledby="gtHowH"><h2 id="gtHowH">So geht’s</h2>
        <ol class="gt-cards">${step(ICON.qr, 'Karte zeigen', 'beim Bezahlen')}${step(IC_STAMP, '1 Stempel', 'pro Tag ab ' + eTag(st.stampMin))}${step(ICON.gift, rwG(), 'bei ' + st.stampsReq + ' Stempeln')}</ol>
        <ul class="gt-perk" aria-label="Außerdem im Club"><li>${st.welc}× ${eTag(PROMO_VAL)} Startbonus</li>${MKT() ? '<li>Freitags-Challenges bis ${dtTop()}</li>' : ''}<li>${eTag(PROMO_VAL)} zum Geburtstag</li></ul></section>
      <nav class="gt-f" aria-label="Infos ohne Konto">${guestOn() ? '<button type="button" data-guest>Sortiment ansehen</button>' : ''}<button type="button" data-open-loc>Standort &amp; Zeiten</button><button type="button" data-faq="">FAQ</button><button type="button" data-contact>Kontakt</button></nav>
    </div>`;
}
/* Vorschau-Karte: drei Stempel klopfen nacheinander auf die Karte */
function gateStamps(g) {
  const st = $$('.gt-card .st', g).slice(0, 3); if (!st.length) return;
  if (RM()) { st.forEach((x) => x.classList.add('on')); const pr = $('.gt-card .f-prog', g); if (pr) pr.textContent = st.length + '/' + S.settings.stampsReq; return; }
  const pr = $('.gt-card .f-prog', g), req = S.settings.stampsReq;
  st.forEach((x, i) => setTimeout(() => { if (g.hidden) return; x.classList.add('on', 'press'); if (pr) pr.textContent = (i + 1) + '/' + req; }, 700 + i * 420));
  /* §99: danach stupst das Schloss einmal an – „hier freischalten“ (kein Dauerblinken) */
  setTimeout(() => { const l = $('.gt-lock', g); if (l && !g.hidden) l.classList.add('nudge'); }, 700 + st.length * 420 + 350);
}
/* §99 Maus/Trackpad: Karte neigt sich zum Zeiger, ein Lichtfleck wandert mit (Touch: Seite scrollt normal weiter) */
function gateTilt(g) {
  if (RM() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const c = $('.gt-card', g), m = c && $('.mcard', c), gl = c && $('.gt-glare', c); if (!m) return;
  let raf = 0, ev = null;
  const run = () => { raf = 0; const r = c.getBoundingClientRect(), x = Math.max(-1, Math.min(1, (ev.clientX - r.left - r.width / 2) / (innerWidth / 2))), y = Math.max(-1, Math.min(1, (ev.clientY - r.top - r.height / 2) / (innerHeight / 2)));
    const ax = -y, ay = x, an = Math.hypot(x, y) * 12; m.style.rotate = an > .3 ? ax.toFixed(3) + ' ' + ay.toFixed(3) + ' 0 ' + an.toFixed(1) + 'deg' : '';
    if (gl) { gl.style.setProperty('--gx', (50 + x * 45).toFixed(0) + '%'); gl.style.setProperty('--gy', (40 + y * 45).toFixed(0) + '%'); gl.style.opacity = '1'; } };
  g.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; ev = e; if (!raf) raf = requestAnimationFrame(run); }, { passive: true });
  g.addEventListener('pointerleave', () => { m.style.rotate = ''; if (gl) gl.style.opacity = ''; });
}
/* ---------- §94 Phase 3 · Test „Sortiment ohne Konto“ (Inhaber entscheidet, Standard aus) ----------
   Echt: Schalter liegt auf dem Server (Tabelle settings, Schlüssel guest_browse – lesen alle, ändern nur Inhaber-Konto).
   Vorführung: Schalter in den Einstellungen dieses Geräts. Gäste sehen nur das Sortiment (ohne Vapes), Stempel nur mit Konto. */
let guestSrv = null;
const guestOn = () => (REAL ? guestSrv === true : S.settings.guest === true);
function guestLoad() {
  if (!REAL || !SB_URL) return Promise.resolve(false);
  return SB.rest('settings?key=eq.guest_browse&select=value', { anon: true }).then((r) => {
    const on = !!(r && r[0] && r[0].value === true), ch = on !== guestSrv; guestSrv = on; S.settings.guest = on;
    if (ch) { const g = $('#gate'); if (g && !g.hidden) { const nav = $('.gt-f', g), b = $('[data-guest]', g); if (on && nav && !b) nav.insertAdjacentHTML('afterbegin', '<button type="button" data-guest>Sortiment ansehen</button>'); if (!on && b) b.remove(); } }
    return true;
  }, () => false);
}
/* Inhaber schaltet den Test um (echt: Server, nur Inhaber-Konto) */
function guestSave(on) {
  if (!REAL) return Promise.resolve(true);
  return SB.rest('settings?on_conflict=key', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal', body: [{ key: 'guest_browse', value: !!on }] }).then(() => { guestSrv = !!on; return true; });
}
function guestOpen() {
  Funnel.ev('guest_browse'); lateCss();
  let d = $('#dlgGuest');
  if (!d) {
    document.body.insertAdjacentHTML('beforeend', `<dialog class="gst" id="dlgGuest" aria-labelledby="gstH"><div class="gst-top"><div><small>Ohne Konto · nur ansehen</small><h2 id="gstH">Unser Sortiment</h2></div><button type="button" class="hb gst-x" data-gst-x aria-label="Schließen"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="gst-body" tabindex="0" role="region" aria-label="Produkte nach Kategorie"></div>
      <div class="gst-foot"><p>Gekauft wird im Laden. Mit Club-Karte gibt’s Stempel und ${eTag(PROMO_VAL)} Willkommens-Gutschein.</p><button type="button" class="btn btn-y btn-wide" data-gst-reg><span>Club-Karte holen – kostenlos</span>${ICON.arrow || ''}</button></div></dialog>`);
    d = $('#dlgGuest');
    d.addEventListener('click', (e) => {
      if (e.target.closest('[data-gst-x]')) { closeDlg(d); return; }
      if (e.target.closest('[data-gst-reg]')) { closeDlg(d); setTimeout(() => { const b = $('#gate .gt-go'); if (b) b.click(); }, RM() ? 0 : 200); }
    });
  }
  const L = products().filter((p) => p.category !== 'vape' && !p.adult && p.active !== false);
  const cats = [...new Set(L.map((p) => p.category))];
  $('.gst-body', d).innerHTML = !L.length ? `<p class="gst-none"><b>Das Sortiment wird gerade gepflegt.</b> Schau im Laden vorbei – oder hol dir schon die Club-Karte.</p>` : cats.map((c) => `<section class="gst-sec"><h3>${esc(CATL[c] || c)}</h3><ul class="gst-g">${L.filter((p) => p.category === c).map((p) => `<li class="gst-c" style="--bg:${p.color}"><span class="gst-art" aria-hidden="true">${ART.product(p, { plain: true })}</span><b>${esc(p.name)}</b><small>${esc(p.country || '')}</small><em>${eur(p.priceInCents)}${p.depositInCents ? ' <small>+ Pfand</small>' : ''}</em></li>`).join('')}</ul></section>`).join('');
  openDlg(d);
}
function gateOpen() {
  Funnel.ev('gate_seen'); guestLoad();
  let g = $('#gate');
  if (!g) { g = document.createElement('section'); g.id = 'gate'; g.className = 'gate'; g.setAttribute('aria-labelledby', 'gateH'); document.body.appendChild(g); }
  g.innerHTML = gateHTML(); g.classList.remove('open', 'gone', 'shut'); g.hidden = false; gateOn = true;
  document.documentElement.classList.add('gated');
  ['#app', '#nav', '#hdr', '#vp'].forEach((s) => { const el = $(s); if (el) el.inert = true; });
  const show = () => { g.classList.remove('gt-wait'); gateTilt(g); (window.__splAfter || ((f) => f()))(() => { /* erst wenn der Ladescreen weg ist */ gateStamps(g); const b = $('.gt-go', g); if (b && !g.hidden && !matchMedia('(pointer: coarse)').matches) b.focus({ preventScroll: true }); }); };
  // Inhalt erst zeigen, wenn Anton und Bricolage dekodiert sind: sonst bricht die Überschrift mit der Ersatzschrift anders um und springt (CLS)
  const F = document.fonts;
  if (F && F.status !== 'loaded' && F.load) {
    g.classList.add('gt-wait');
    Promise.race([Promise.all([F.load('1em Anton'), F.load('1em Bricolage'), F.load('800 1em Bricolage')]), new Promise((r) => setTimeout(r, 1200))]).then(show, show);
  } else show();
}
function gateClose() {
  const g = $('#gate'); document.documentElement.classList.remove('gated');
  gatePickApply();
  Pager.measure(); Laden.measure(); AnimGate.scan(); AnimGate.settle(1400);
  ['#app', '#nav', '#hdr', '#vp'].forEach((s) => { const el = $(s); if (el) el.inert = false; });
  gateOn = false; if (!g || g.hidden) return;
  if (RM()) { g.hidden = true; return; }
  /* §98: Nach Registrierung/Anmeldung liegt das Erfolgsfenster darüber – bisher ging die Tür ungesehen dahinter auf.
     Jetzt: Tür schließt sich (Flügel, Siegel) hinter dem Fenster und öffnet sich sichtbar, sobald es zugeht. */
  const w = $('.gt-wel', g), nm = user() && first(user().name); if (w && nm) w.textContent = 'Willkommen, ' + nm + '!';
  g.classList.add('shut'); gateBusy = true;
  const d = $('#dlgAuth');
  if (d && d.open) { d.addEventListener('close', () => setTimeout(() => gateReveal(g), 60), { once: true }); return; }
  setTimeout(() => gateReveal(g), 280);
}
/* §98 Tür auf: Siegel entriegelt → Lichtspalt blitzt → Flügel schwingen nach hinten auf, Licht und Zuckerstreusel fallen durch */
let gateBusy = false, gateQ = [];
const afterGate = (f) => (gateBusy ? gateQ.push(f) : f());
function gateFree() { gateBusy = false; const q = gateQ; gateQ = []; q.forEach((f) => f()); }
function gateReveal(g) {
  if (g.hidden || g.classList.contains('open')) { gateFree(); return; }
  const bu = $('.gt-burst', g), C = ['yellow', 'pink', 'cherry', 'mint', 'cream', 'gold'];
  if (bu) { let h = ''; for (let k = 0; k < 30; k++) h += '<i class="b' + (k % 3) + '" style="--a:' + (k * 12 + (k * 37 % 9) - 4) + 'deg;--d:' + (22 + (k * 53 % 26)) + 'vmax;--r:' + ((k % 2 ? 1 : -1) * (120 + k * 41 % 200)) + 'deg;--w:' + (7 + (k * 7 % 6)) + 'px;--c:var(--' + C[k % 6] + ');--dl:' + (k % 5 * 18) + 'ms"></i>'; bu.innerHTML = h; }
  void g.offsetWidth; g.classList.add('open'); buzz([10, 40, 22]);
  setTimeout(gateFree, 1250);
  setTimeout(() => { g.classList.add('gone'); g.hidden = true; g.classList.remove('shut', 'open'); if (bu) bu.textContent = ''; }, 1750);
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
