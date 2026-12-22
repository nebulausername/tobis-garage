/* ===== §48 · Einstieg ohne Tippen: vorausgefüllte Anmeldung, SMS-Schritt, Erfolgsmoment, Onboarding, Vorschau-Beispiele =====
   Ehrlich gekennzeichnet:
   – Vorausgefüllte Felder sind Beispieldaten (änderbar, „Felder leeren“).
   – Der SMS-Schritt ist eine Vorschau: Der SMS-Versand (Supabase → Twilio) ist noch nicht eingerichtet, es geht keine SMS raus.
     Das Eingabefeld nutzt autocomplete="one-time-code", damit ein echter Code später automatisch eingesetzt wird.
   – Das Probe-Mitglied ist ein öffentliches Test-Konto für Vorführungen (kein Geheimnis, keine echten Daten). */
const PROBE = { mail: 'probe@soemmerda-drinks.example', pw: 'Probe-Club-2026!', name: 'Probe Mitglied', tel: '+49 151 0000 0420' };
const DEMO_U = { mail: 'demo@soemmerda-drinks.example', pw: 'domdrops-demo', name: 'Darius' };
const EX_FIRST = ['Mia', 'Leon', 'Emma', 'Noah', 'Lina', 'Paul', 'Mila', 'Ben', 'Lea', 'Finn', 'Ida', 'Elias'];
const EX_LAST = ['Schulz', 'Wagner', 'Krüger', 'Becker', 'Hoffmann', 'Richter', 'Lehmann', 'Wolf', 'Neumann', 'Braun'];
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const ascii = (s) => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z]/g, '');
function exampleProfile() {
  const f = rnd(EX_FIRST), l = rnd(EX_LAST), id = Math.random().toString(36).slice(2, 6);
  const pw = 'Club-' + Math.random().toString(36).slice(2, 7) + '-' + Math.floor(100 + Math.random() * 900) + '!';
  return { name: f + ' ' + l, mail: `${ascii(f)}.${ascii(l)}.${id}@example.com`, tel: '+49 151 0000 ' + String(Math.floor(1000 + Math.random() * 8999)), pw };
}
/* Gerätekonto: nur ein selbst erzeugtes Beispiel-Passwort wird hier gemerkt – ein eigenes Passwort nie */
const devAcct = () => { const d = Store.get('sd.dev'); return d && typeof d.mail === 'string' ? d : null; };
function devRemember(mail, name, pw, tel) { Store.set('sd.dev', { mail, name: name || '', pw: pw || '', tel: tel || '' }); }
let exReg = null;
function setVal(id, v) { const el = $('#' + id); if (el && !el.value) { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); } }
/* §87: Echte Kundschaft bekommt leere Felder (nur das eigene Konto dieses Geräts wird eingetragen).
   Beispieldaten gibt es dort nur noch auf Wunsch über „Nur ausprobieren?“; im Vorführmodus wie bisher sofort. */
function authPrefill(ex) {
  const d = $('#dlgAuth'); if (!d) return;
  const k = known(), dv = devAcct(), auto = !REAL || ex === 'formReg';
  const note = (fid, t) => {
    const f = $('#' + fid); if (!f) return;
    let n = $('.pf-note', f); if (!n) { f.insertAdjacentHTML('afterbegin', `<p class="pf-note"><i aria-hidden="true">${ICON.flash || ''}</i><span></span><button type="button" data-pf-clear="${fid}">Felder leeren</button></p>`); n = $('.pf-note', f); }
    $('span', n).textContent = t; n.hidden = !t;
  };
  if (auto) {
    if (!exReg || !$('#rgMail').value) exReg = exampleProfile();
    setVal('rgName', exReg.name); setVal('rgMail', exReg.mail); setVal('rgTel', exReg.tel); setVal('rgPw', exReg.pw);
    if (!REAL) { const c = $('#rgPriv'); if (c) c.checked = true; }
    note('formReg', REAL ? 'Beispieldaten eingetragen – du kannst alles ändern. Nur noch Alter & Speicherung bestätigen.' : 'Beispieldaten eingetragen – du kannst alles ändern.');
  }
  const own = k && k.mail !== DEMO_U.mail && k.mail !== PROBE.mail ? k.mail : '';
  let L = null, t = '';
  if (REAL) {
    if (ex === 'formLogin') { L = PROBE; t = 'Probe-Mitglied eingetragen: ein öffentliches Test-Konto zum Ausprobieren.'; }
    else if (dv || own) { L = { mail: own || dv.mail, pw: dv && (!own || dv.mail === own) ? dv.pw : '' }; t = L.pw ? 'Dein Konto auf diesem Gerät ist eingetragen.' : 'Deine E-Mail ist eingetragen – nur noch dein Passwort.'; }
  } else if (own) { L = { mail: own }; t = 'Deine E-Mail ist eingetragen – nur noch dein Passwort.'; } else { L = DEMO_U; t = 'Demo-Konto eingetragen.'; }
  if (L) { setVal('liMail', L.mail); if (L.pw && $('#liMail').value === L.mail) setVal('liPw', L.pw); note('formLogin', t); }
  if (REAL) ['formReg', 'formLogin'].forEach((fid) => { const f = $('#' + fid); if (f && !$('.pf-try', f)) f.insertAdjacentHTML('beforeend', `<p class="pf-try">Nur ausprobieren? <button type="button" data-pf-fill="${fid}">${fid === 'formReg' ? 'Beispieldaten einsetzen' : 'Test-Konto einsetzen'}</button></p>`); });
}
function pfFill(fid) { const f = $('#' + fid); if (!f) return; $$('input:not([type=checkbox])', f).forEach((i) => { i.value = ''; }); authPrefill(fid); if (fid === 'formReg') rgCard(); const n = $('.pf-note', f); if (n) n.scrollIntoView({ block: 'nearest', behavior: RM() ? 'auto' : 'smooth' }); }
function pfClear(fid) {
  const f = $('#' + fid); if (!f) return;
  $$('input:not([type=checkbox])', f).forEach((i) => { i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); });
  const n = $('.pf-note', f); if (n) n.hidden = true;
  const i = $('input', f); if (i) i.focus();
  if (fid === 'formReg') exReg = null;
}

/* ---------- SMS-Schritt (Vorschau) ---------- */
const maskTel = (t) => { const d = String(t || '').replace(/\D/g, ''); return d.length < 6 ? '+49 ••• •••• ••' : '+' + d.slice(0, 2) + ' ••• •••• ' + d.slice(-2); };
/* §50: bestätigte Nummer 10 min merken – nach einem Netzfehler muss niemand den Code nochmal abwarten */
let smsOk = null;
function smsStep(tel) {
  if (!tel) return Promise.resolve(true); /* §87: ohne Handynummer gibt es nichts zu bestätigen */
  if (smsOk && smsOk.tel === String(tel || '') && Date.now() - smsOk.t < 600000) return Promise.resolve(true);
  return new Promise((res0) => {
    const res = (v) => { if (v) smsOk = { tel: String(tel || ''), t: Date.now() }; res0(v); };
    const shell = $('#authShell'); let el = $('#smsStep');
    if (!el) {
      shell.insertAdjacentHTML('beforeend', `<section class="sms" id="smsStep" role="dialog" aria-modal="false" aria-labelledby="smsH" hidden>
        <div class="sms-in">
          <div class="sms-ph" aria-hidden="true"><div class="sms-scr"><div class="sms-bub" id="smsBub"><b>Sömmerda Drinks</b><span id="smsBubT"></span></div></div></div>
          <span class="sms-k">Schritt 2 von 2 · Bestätigen</span>
          <h2 class="sms-h" id="smsH">Code per SMS</h2>
          <p class="sms-p" id="smsP"></p>
          <label class="sr" for="smsCode">6-stelliger Code</label>
          <div class="sms-code"><input id="smsCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" aria-describedby="smsSt"><div class="sms-boxes" aria-hidden="true">${'<i></i>'.repeat(6)}</div></div>
          <p class="sms-st" id="smsSt" aria-live="polite"></p>
          <p class="sms-pv"><b>Vorschau</b> Der SMS-Versand ist noch nicht eingerichtet – es wurde keine SMS verschickt. Der Code wird hier automatisch eingetragen.</p>
          <button type="button" class="sms-x" id="smsCancel">Zurück</button>
        </div></section>`);
      el = $('#smsStep');
    }
    const inp = $('#smsCode'), boxes = $$('.sms-boxes i', el), st = $('#smsSt'), code = String(Math.floor(100000 + Math.random() * 900000));
    const paint = () => { const v = inp.value; boxes.forEach((b, i) => { b.textContent = v[i] || ''; b.classList.toggle('on', i < v.length); b.classList.toggle('cur', i === v.length); }); };
    inp.value = ''; paint(); el.classList.remove('ok'); st.textContent = '';
    $('#smsP').textContent = `Wir schicken einen Code an ${maskTel(tel)}.`;
    $('#smsBubT').textContent = `${code.slice(0, 3)} ${code.slice(3)} ist dein Code (Vorschau)`;
    el.hidden = false; void el.offsetWidth; el.classList.add('in');
    let done = false, T = [];
    const end = (ok) => { if (done) return; done = true; T.forEach(clearTimeout); el.classList.remove('in'); setTimeout(() => { el.hidden = true; }, RM() ? 0 : 320); res(ok); };
    $('#smsCancel').onclick = () => end(false);
    inp.oninput = () => { inp.value = inp.value.replace(/\D/g, '').slice(0, 6); paint(); if (inp.value === code) verify(); };
    const verify = () => { el.classList.add('ok'); st.textContent = 'Code erkannt – bestätigt'; buzz(12); T.push(setTimeout(() => end(true), RM() ? 200 : 650)); };
    const R = RM();
    T.push(setTimeout(() => { el.classList.add('bub'); st.textContent = 'SMS ist da – Code wird eingesetzt …'; }, R ? 0 : 700));
    code.split('').forEach((ch, i) => T.push(setTimeout(() => { if (done) return; inp.value += ch; paint(); if (inp.value.length === 6) verify(); }, R ? 10 : 1250 + i * 110)));
  });
}

/* ---------- Club-Karte im Dashboard-Look (dieselbe Karte wie unter „Ich“) ---------- */
const avInit = (n) => `<span class="av av-n av-sm">${esc((String(n || '').trim()[0] || 'D').toUpperCase())}</span>`;
function cardPreview(name, no, stamps, sub, cls = '') {
  return `<div class="mcard mc-pv ${cls}" aria-hidden="true"><div class="face front">${cardFront({ stamps, no }, { name, av: avInit(name), sub })}</div></div>`;
}

/* ---------- Erfolgsmoment: Karte, Nummer, Chips ---------- */
function celeExtras(kind) {
  const c = $('#cele'); if (!c) return;
  const m = me(), card = $('#celeCard', c), chips = $('#celeChips', c);
  if (card) {
    card.innerHTML = m ? `<div class="mcard mc-pv" aria-hidden="true"><div class="face front">${cardFront(m)}</div></div><i class="cc-sh" aria-hidden="true"></i>` : '';
    const no = String((m && m.no) || '').replace(/\D/g, '') || '00000000', out = $('.f-no', card);
    if (!out) return;
    if (RM()) out.textContent = no.slice(0, 4) + ' ' + no.slice(4);
    else { let k = 0; const t0 = performance.now(); const f = (now) => { k = Math.min(1, (now - t0 - 900) / 900); const s = no.split('').map((d, i) => (k >= (i + 1) / no.length ? d : String(Math.floor(Math.random() * 10)))).join(''); out.textContent = s.slice(0, 4) + ' ' + s.slice(4); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
  }
  if (chips) chips.innerHTML = (!COINS() ? (kind === 'reg' ? `<span class="cc-chip y">🎟 ${S.settings.welc}× ${eTag(PROMO_VAL)} Willkommen</span>` : MKT() ? `<span class="cc-chip y">🎯 Freitags bis 25 €</span>` : '') : kind === 'reg' ? `<span class="cc-chip y" id="ccCoins"><i class="cc-coin" aria-hidden="true"></i><span>+<b data-v="0">${RM() ? 50 : 0}</b></span>Willkommens-Coins</span>` : `<span class="cc-chip"><i class="cc-coin" aria-hidden="true"></i>${kkBal()} Coins</span>`) + `<span class="cc-chip">${m ? m.stamps : 0}/${S.settings.stampsReq} Stempel</span>`;
  celeTilt(c);
  if (kind === 'reg' && !RM() && COINS()) setTimeout(() => coinBurst(c), 2350);
}
/* §50: 12 Coins fliegen von der Karte in den Chip, dann zählt er auf +50 */
function coinBurst(c) {
  if (c.hidden) return;
  const card = $('#celeCard', c), chip = $('#ccCoins', c); if (!card || !chip) return;
  const a = card.getBoundingClientRect(), b = chip.getBoundingClientRect(), x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, dx = b.left + 22 - x0, dy = b.top + b.height / 2 - y0;
  const box = document.createElement('div'); box.className = 'cc-burst'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = Array.from({ length: 12 }, (_, i) => { const ang = (i / 12) * Math.PI * 2, r = 70 + (i % 3) * 26; return `<i style="left:${x0}px;top:${y0}px;--sx:${Math.round(Math.cos(ang) * r)}px;--sy:${Math.round(Math.sin(ang) * r * .7)}px;--dx:${Math.round(dx)}px;--dy:${Math.round(dy)}px;--d:${i * 45}ms"></i>`; }).join('');
  c.appendChild(box); buzz([10, 40, 10, 40, 16]);
  setTimeout(() => { chip.classList.add('hit'); countUp($('b', chip), 50); }, 900);
  setTimeout(() => box.remove(), 2200);
}
/* Karte kippt mit Finger/Maus – wie die Karte unter „Ich“ */
function celeTilt(c) {
  if (c.dataset.tilt || RM()) return; c.dataset.tilt = '1';
  c.addEventListener('pointermove', (e) => { const mc = $('#celeCard .mcard', c); if (!mc) return; const r = mc.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    mc.style.setProperty('--ry', (Math.max(-.6, Math.min(.6, x)) * 22).toFixed(1) + 'deg'); mc.style.setProperty('--rx', (Math.max(-.6, Math.min(.6, -y)) * 18).toFixed(1) + 'deg'); mc.style.setProperty('--gx', ((x + .5) * 100).toFixed(0) + '%'); mc.style.setProperty('--gy', ((y + .5) * 100).toFixed(0) + '%'); }, { passive: true });
  c.addEventListener('pointerleave', () => { const mc = $('#celeCard .mcard', c); if (mc) { mc.style.setProperty('--rx', '0deg'); mc.style.setProperty('--ry', '0deg'); } });
}

/* ---------- Onboarding: 5 Schritte, jederzeit überspringbar ---------- */
const TOUR0 = [
  ['card', 'Deine Club-Karte', 'Zeig sie an der Theke – dann gibt’s Stempel und Punkte. Hinten ist dein Club-Code.', 'Tipp auf die Karte'],
  ['stamp', 'Stempel & Punkte', '1 Stempel pro Tag ab 10 € – 6 Stempel = Gratis-Snack. Jeder Einkauf bringt Punkte, die du gegen Rabatt tauschst.', 'Füll die Karte voll'],
  ['coin', 'Coins & Prämien', 'Jeder Einkauf bringt Coins. Tausch sie unter „Ich“ gegen Prämien.', 'Tipp auf die Dose'],
  ['wall', 'Deine Vorteile', 'Jeder Einkauf bringt Punkte. Hol dir dafür Gratis-Snacks, Drinks und Rabatte – gleicher Kurs für alle.', 'Punkte rein, Gratis raus'],
  ['done', 'Du bist startklar!', 'Fragen oder ein Anliegen? Alles findest du jederzeit unter „Ich“ → Hilfe & Support.', '']
];
/* §73 ohne Coins: Schritt 3 erklärt die Freitags-Challenges statt der Coin-Dose */
const TOUR_FRI = ['fri', 'Freitags um bis zu 25 €', 'Jeden Freitag 17–19 Uhr: Challenge im Laden, Gutschein gewinnen. Mitmachen gratis, ab 1 Stempel.', 'Ab 1 Stempel dabei'];
const TOUR = new Proxy(TOUR0, { get: (t, k) => { const v = t[k]; if (Array.isArray(v) && v[0] === 'coin' && !COINS()) return TOUR_FRI; if (Array.isArray(v) && v[0] === 'card' && !COINS()) return [v[0], v[1], v[2].replace('Stempel und Coins', 'Stempel und Gutscheine'), v[3]]; if (Array.isArray(v) && v[0] === 'wall' && !MKT()) return ['wall', 'Comeback & Geburtstag', 'Warst du ' + S.settings.cbDays + ' Tage nicht da, wartet ein 2-€-Comeback-Gutschein. Zum Geburtstag gibt’s auch 2 €.', 'Extra-2-€']; return v; } });
const TOUR_C = ['var(--pink)', 'var(--yellow)', 'var(--yellow)', 'var(--cherry)', 'var(--mint)'];
let tourI = 0;
function tourArt(k) {
  const m = me(), no = (m && m.no) || '0000 0000';
  if (k === 'card') return m ? `<button type="button" class="tv-card" data-tv-flip aria-label="Karte umdrehen – hinten ist dein Club-Code"><span class="mcard mc-pv"><span class="face front">${cardFront(m)}</span><span class="face back">${cardBack(m)}</span></span></button>` : '';
  if (k === 'stamp') return `<div class="tv-st" role="group" aria-label="Stempelkarte zum Ausprobieren">${Array.from({ length: S.settings.stampsReq }, (_, i) => `<button type="button" data-tv-st="${i}" aria-label="Stempel ${i + 1}" aria-pressed="false"><span>${IC_STAMP}</span></button>`).join('')}<div class="tv-snack" aria-hidden="true">🍿</div></div>`;
  if (k === 'fri') return `<ul class="tv-fri" aria-label="Die 4 Freitags-Challenges">${WK_DT.slice().sort((a, b) => b.wv[2] - a.wv[2]).map((F, i) => `<li style="--c:${F.c};--i:${i}"><span aria-hidden="true">${VI(F.id)}</span><b>bis ${dtE(F.wv[2])}</b><small>${esc(F.n)}</small></li>`).join('')}</ul>`;
  if (k === 'coin') return `<div class="tv-coin">${Array.from({ length: 7 }, (_, i) => `<i aria-hidden="true" style="--i:${i};--x:${(i * 37) % 100 - 50}px"></i>`).join('')}<button type="button" class="tv-can" data-tv-can aria-label="Coin-Dose schütteln"><b id="tvCnt">0</b><small>Coins</small></button></div>`;
  if (k === 'wall') { const w = typeof wkWeekCh === 'function' ? wkWeekCh().c : null;
    return `<div class="tv-wall2" aria-hidden="true"><div class="tv-wall">${PTS_FREE.map((f, i) => `<span style="--i:${i};--lc:#FFDC45"><i aria-hidden="true">${VI(f.id)}</i>${esc(f.n)}<em>${num(f.p)} P</em></span>`).join('')}<i class="tv-me">${esc((meName() || 'D')[0].toUpperCase())}</i></div>${w ? `<span class="tv-wk"><i>${VI(w.id)}</i><span><small>Mutprobe der Woche</small><b>${esc(w.n)}</b></span></span>` : ''}</div>`; }
  const bal = kkBal();
  return `<div class="tv-loot" role="list" aria-label="Dein Startpaket">${COINS() ? `<span role="listitem" style="--i:0"><i class="cc-coin" aria-hidden="true"></i><b>${bal || 50}</b><small>Coins</small></span>` : `<span role="listitem" style="--i:0"><i aria-hidden="true">${IC_STAMP}</i><b>${me() ? me().stamps : 0}/${S.settings.stampsReq}</b><small>Stempel</small></span>`}<span role="listitem" style="--i:1"><i aria-hidden="true">${ICON.check}</i><b>Aktiv</b><small>Club-Karte</small></span><span role="listitem" style="--i:2"><i aria-hidden="true">${ICON.shield}</i><b>Starter</b><small>Deine Liga</small></span></div><p class="tv-path" aria-hidden="true"><span>${ICON.user}Ich</span><em>${ICON.chevR}</em><span class="on">${ICON.help}Hilfe &amp; Support</span></p><div class="tv-end"><button type="button" class="tv-t" data-tv-go="faq"><i>${ICON.help || ''}</i><b>FAQ lesen</b><small>Alle Antworten</small></button><button type="button" class="tv-t" data-tv-go="mail"><i>${ICON.mail || ''}</i><b>Support</b><small>Per E-Mail</small></button><button type="button" class="tv-t" data-tv-go="loc"><i>${ICON.store || ''}</i><b>Im Laden</b><small>Frag uns direkt</small></button></div>`;
}
function tourRender(dir) {
  const d = $('#dlgTour'), s = TOUR[tourI], last = tourI === TOUR.length - 1, nm = esc(meName() || '');
  $$('.tour-bar i', d).forEach((x, i) => { x.classList.toggle('on', i < tourI); x.classList.toggle('cur', i === tourI); });
  $('.tour-n', d).textContent = `Schritt ${tourI + 1} von ${TOUR.length}`;
  d.style.setProperty('--ta', TOUR_C[tourI]); d.dataset.step = s[0];
  const big = $('.tour-big', d); if (big) { big.textContent = '0' + (tourI + 1); big.classList.remove('in'); void big.offsetWidth; big.classList.add('in'); }
  const h = tourI === 0 && nm ? `Hey ${nm}! <span>Deine Club-Karte</span>` : last && nm ? `${nm}, du bist <span>startklar!</span>` : s[1];
  const b = $('.tour-body', d);
  b.innerHTML = `<div class="tour-st ${dir > 0 ? 'fw' : dir < 0 ? 'bw' : ''}"><div class="tour-art t-${s[0]}">${tourArt(s[0])}</div>${s[3] ? `<span class="tour-hint">${s[3]}</span>` : ''}<h2 class="tour-h" id="tourH">${h}</h2><p class="tour-p">${s[2]}</p></div>`;
  if (dir) buzz(6);
  $('[data-tour-prev]', d).hidden = tourI === 0;
  $('[data-tour-next] span', d).textContent = last ? 'Zeig mir wo' : 'Weiter';
  $('[data-tour-skip]', d).hidden = last;
  if (s[0] === 'coin') { const c = $('#tvCnt'); if (c) countUp(c, kkBal() || 50); }
  if (s[0] === 'stamp' && !RM()) $$('[data-tv-st]', d).forEach((x, i) => { if (i < 2) setTimeout(() => tvStamp(x, true), 500 + i * 260); });
  if (last && !RM()) { const cv = $('#tourFx'); if (cv) setTimeout(() => confetti(cv), 250); }
}
function tvStamp(btn, on) { btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); const all = $$('[data-tv-st]'); if (all.every((x) => x.classList.contains('on'))) { btn.closest('.tv-st').classList.add('full'); buzz(14); } }
function tvBurst(cn) {
  const a = cn.getBoundingClientRect(), x0 = a.left + a.width / 2, y0 = a.top + 10, box = document.createElement('div'); box.className = 'cc-burst'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = Array.from({ length: 10 }, (_, i) => { const ang = Math.PI + (i / 9) * Math.PI, r = 60 + (i % 3) * 30; return `<i style="left:${x0}px;top:${y0}px;--sx:${Math.round(Math.cos(ang) * r)}px;--sy:${Math.round(Math.sin(ang) * r * 1.3)}px;--dx:0px;--dy:0px;--d:${i * 35}ms"></i>`; }).join('');
  (cn.closest('dialog') || document.body).appendChild(box); setTimeout(() => box.remove(), 1800);
}
function tourOpen() { lateCss(); lateLoad().then(tourOpen0); }
function tourOpen0() {
  let d = $('#dlgTour');
  if (!d) {
    document.body.insertAdjacentHTML('beforeend', `<dialog class="tour" id="dlgTour" aria-labelledby="tourH"><canvas id="tourFx" aria-hidden="true"></canvas>
      <span class="tour-big" aria-hidden="true"></span><div class="tour-glow" aria-hidden="true"></div>
      <div class="tour-top"><div class="tour-bar" aria-hidden="true">${TOUR.map(() => '<i></i>').join('')}</div><span class="tour-n" aria-live="polite"></span><button type="button" class="tour-skip" data-tour-skip>Überspringen</button></div>
      <div class="tour-body"></div>
      <div class="tour-nav"><button type="button" class="btn btn-g" data-tour-prev>Zurück</button><button type="button" class="btn btn-p" data-tour-next><span>Weiter</span>${ICON.arrow}</button></div></dialog>`);
    d = $('#dlgTour');
    d.addEventListener('close', () => { S.tour = 1; save(); });
    d.addEventListener('click', (e) => {
      const t = e.target;
      if (t.closest('[data-tour-skip]')) { closeDlg(d); setTimeout(() => toast('FAQ & Support findest du jederzeit unter „Ich“.', 'help', { label: 'Zeigen', fn: helpSpot }), RM() ? 0 : 320); return; }
      if (t.closest('[data-tour-next]')) { if (tourI >= TOUR.length - 1) { closeDlg(d); setTimeout(helpSpot, RM() ? 0 : 280); } else { tourI++; tourRender(1); } return; }
      if (t.closest('[data-tour-prev]')) { if (tourI > 0) { tourI--; tourRender(-1); } return; }
      const f = t.closest('[data-tv-flip]'); if (f) { f.classList.toggle('flip'); return; }
      const st = t.closest('[data-tv-st]'); if (st) { tvStamp(st, !st.classList.contains('on')); return; }
      const cn = t.closest('[data-tv-can]'); if (cn) { cn.classList.remove('shk'); void cn.offsetWidth; cn.classList.add('shk'); buzz([6, 40, 6]); if (!RM()) tvBurst(cn); return; }
      const g = t.closest('[data-tv-go]'); if (g) { const k = g.dataset.tvGo; closeDlg(d); setTimeout(() => { if (k === 'faq') openFaq(''); else if (k === 'mail') openContact(); else { renderLoc(); openDlg($('#dlgLoc')); } }, RM() ? 0 : 260); }
    });
    d.addEventListener('keydown', (e) => { if (e.target.closest('input')) return; if (e.key === 'ArrowRight') { e.preventDefault(); $('[data-tour-next]', d).click(); } else if (e.key === 'ArrowLeft' && tourI > 0) { e.preventDefault(); tourI--; tourRender(-1); } });
    let sx = null; d.addEventListener('pointerdown', (e) => { sx = e.pointerType === 'mouse' ? null : [e.clientX, e.clientY]; }, { passive: true });
    d.addEventListener('pointerup', (e) => { if (!sx) return; const dx = e.clientX - sx[0], dy = e.clientY - sx[1]; sx = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (dx < 0 && tourI < TOUR.length - 1) { tourI++; tourRender(1); } else if (dx > 0 && tourI > 0) { tourI--; tourRender(-1); } } }, { passive: true });
  }
  tourI = 0; tourRender(0); openDlg(d);
  setTimeout(() => { const n = $('[data-tour-next]', d); if (n) n.focus({ preventScroll: true }); }, 60);
}
/* §51: Ende des Onboardings – zeigt, WO FAQ & Support in der App sitzen: Seite „Ich“, Hilfe-Karte leuchtet, Sprechblase erklärt */
let spotT = 0;
function helpSpotOff() {
  clearTimeout(spotT); $$('.spot-tip').forEach((x) => x.remove()); $$('.spot').forEach((x) => x.classList.remove('spot')); $$('.spot-nav').forEach((x) => x.classList.remove('spot-nav'));
}
function helpSpot() {
  helpSpotOff();
  const show = () => {
    const pg = Pager.page(4), c = pg && $('.me-sup', pg); if (!c) return;
    const top = c.getBoundingClientRect().top - pg.getBoundingClientRect().top + pg.scrollTop - 150;
    pg.scrollTo({ top: Math.max(0, top), behavior: RM() ? 'auto' : 'smooth' });
    const tip = document.createElement('div'); tip.className = 'spot-tip'; tip.setAttribute('role', 'status');
    tip.innerHTML = `<span class="spot-k">${ICON.help}Hier ist deine Hilfe</span><b>Fragen? Anliegen?</b><span>FAQ, Support per E-Mail und Laden-Infos – immer hier unter „Ich“.</span><button type="button" class="btn btn-sm" data-spot-ok>Alles klar</button>`;
    c.before(tip); c.classList.add('spot'); const n = $('.nav-it[data-nav="4"]'); if (n) n.classList.add('spot-nav');
    $('[data-spot-ok]', tip).addEventListener('click', helpSpotOff);
    buzz([8, 30, 8]); spotT = setTimeout(helpSpotOff, 12000);
  };
  if (Pager.cur() !== 4) { Pager.go(4); setTimeout(show, RM() ? 60 : 720); } else show();
}
/* nach der ersten Registrierung automatisch, sonst über „Kurze Tour“ */
function tourAuto() { if (!S.tour) setTimeout(tourOpen, RM() ? 0 : 420); }

/* ---------- Vorschau-Beispiele: solange noch nichts gesammelt wurde ---------- */
function exPreviewHTML() {
  const m = me(); if (!m || m.stamps > 0 || myOrders().length || S.ui.exOff) return '';
  return `<section class="ex-pv" aria-labelledby="hEx"><div class="ex-h"><span class="ex-tag">Beispiel</span><b id="hEx">So sieht dein Club nach ein paar Einkäufen aus</b></div>
    <div class="ex-row"><span><b>4<small>/6</small></b><small>Stempel</small></span>${COINS() ? '<span><b>180</b><small>Coins</small></span>' : '<span><b>25 €</b><small>Freitag</small></span>'}<span><b>#12</b><small>Wand</small></span><span><b>3</b><small>Abzeichen</small></span></div>
    <p class="ex-f">Deine echten Werte stehen darunter. Das Beispiel verschwindet nach deinem ersten Stempel. <button type="button" data-ex-off>Ausblenden</button></p></section>`;
}

/* ---------- Registrierung: Live-Vorschau der eigenen Club-Karte ---------- */
function rgCard() {
  const box = $('#rgCard'); if (!box) return;
  const nm = ($('#rgName') && $('#rgName').value.trim()) || 'Dein Name';
  const f = $('.f-nm', box), a = $('.f-who .av', box);
  if (f && a) { f.textContent = nm; a.textContent = (nm[0] || 'D').toUpperCase(); return; }
  box.innerHTML = cardPreview(nm, '•••• ••••', 0, 'Vorschau');
}
