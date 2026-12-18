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
function authPrefill() {
  const d = $('#dlgAuth'); if (!d) return;
  if (!exReg || !$('#rgMail').value) exReg = exampleProfile();
  setVal('rgName', exReg.name); setVal('rgMail', exReg.mail); setVal('rgTel', exReg.tel); setVal('rgPw', exReg.pw);
  if (!REAL) { const c = $('#rgPriv'); if (c) c.checked = true; }
  const dv = devAcct(), L = REAL ? (dv ? { mail: dv.mail, pw: dv.pw } : PROBE) : DEMO_U;
  setVal('liMail', L.mail); if (L.pw) setVal('liPw', L.pw);
  [['formReg', REAL ? 'Beispieldaten eingetragen – du kannst alles ändern. Nur noch Alter & Speicherung bestätigen.' : 'Beispieldaten eingetragen – du kannst alles ändern.'],
    ['formLogin', REAL ? (dv ? 'Dein Konto auf diesem Gerät ist eingetragen.' : 'Probe-Mitglied eingetragen: ein öffentliches Test-Konto zum Ausprobieren.') : 'Demo-Konto eingetragen.']].forEach(([fid, t]) => {
    const f = $('#' + fid); if (!f) return;
    let n = $('.pf-note', f); if (!n) { f.insertAdjacentHTML('afterbegin', `<p class="pf-note"><i aria-hidden="true">${ICON.flash || ''}</i><span></span><button type="button" data-pf-clear="${fid}">Felder leeren</button></p>`); n = $('.pf-note', f); }
    $('span', n).textContent = t; n.hidden = false;
  });
}
function pfClear(fid) {
  const f = $('#' + fid); if (!f) return;
  $$('input:not([type=checkbox])', f).forEach((i) => { i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); });
  const n = $('.pf-note', f); if (n) n.hidden = true;
  const i = $('input', f); if (i) i.focus();
  if (fid === 'formReg') exReg = null;
}

/* ---------- SMS-Schritt (Vorschau) ---------- */
const maskTel = (t) => { const d = String(t || '').replace(/\D/g, ''); return d.length < 6 ? '+49 ••• •••• ••' : '+' + d.slice(0, 2) + ' ••• •••• ' + d.slice(-2); };
function smsStep(tel) {
  return new Promise((res) => {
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
  if (chips) chips.innerHTML = (kind === 'reg' ? `<span class="cc-chip y">+50 Willkommens-Coins</span>` : `<span class="cc-chip">${kkBal()} Coins</span>`) + `<span class="cc-chip">${m ? m.stamps : 0}/${S.settings.stampsReq} Stempel</span>`;
}

/* ---------- Onboarding: 5 Schritte, jederzeit überspringbar ---------- */
const TOUR = [
  ['card', 'Deine Club-Karte', 'Das ist deine Karte. Zeig sie an der Theke – dann gibt’s Stempel und Coins.', 'Tipp auf die Karte'],
  ['stamp', '6 Stempel = Gratis-Snack', 'Ab Mindesteinkauf gibt’s 1 Stempel. Volle Karte? Snack aufs Haus.', 'Tipp die Felder'],
  ['coin', 'Coins & Prämien', 'Jeder Einkauf bringt Coins. Tausch sie unter „Ich“ gegen Prämien.', 'Schau zu'],
  ['wall', 'Wand & Challenges', 'Sammle Punkte, steig in den Ligen auf und hol dir deinen Platz an der Wand.', 'Schau zu'],
  ['done', 'Du bist startklar!', 'Bei weiteren Fragen: lies die FAQ, schreib unserem Support per E-Mail oder frag uns direkt im Laden.', '']
];
let tourI = 0;
function tourArt(k) {
  const m = me(), no = (m && m.no) || '0000 0000';
  if (k === 'card') return m ? `<button type="button" class="tv-card" data-tv-flip aria-label="Karte umdrehen – hinten ist dein Club-Code"><span class="mcard mc-pv"><span class="face front">${cardFront(m)}</span><span class="face back">${cardBack(m)}</span></span></button>` : '';
  if (k === 'stamp') return `<div class="tv-st" role="group" aria-label="Stempelkarte zum Ausprobieren">${Array.from({ length: 6 }, (_, i) => `<button type="button" data-tv-st="${i}" aria-label="Stempel ${i + 1}" aria-pressed="false"><span>${IC_STAMP}</span></button>`).join('')}<div class="tv-snack" aria-hidden="true">🍿</div></div>`;
  if (k === 'coin') return `<div class="tv-coin" aria-hidden="true">${Array.from({ length: 7 }, (_, i) => `<i style="--i:${i};--x:${(i * 37) % 100 - 50}px"></i>`).join('')}<div class="tv-can"><b id="tvCnt">0</b><small>Coins</small></div></div>`;
  if (k === 'wall') return `<div class="tv-wall" aria-hidden="true">${['Starter', 'Bronze', 'Silber', 'Gold', 'Legende'].map((l, i) => `<span style="--i:${i}">${l}</span>`).join('')}<i class="tv-me"></i></div>`;
  return `<div class="tv-end"><button type="button" class="tv-t" data-tv-go="faq"><i>${ICON.help || ''}</i><b>FAQ lesen</b><small>Alle Antworten</small></button><button type="button" class="tv-t" data-tv-go="mail"><i>${ICON.mail || ''}</i><b>Support</b><small>Per E-Mail</small></button><button type="button" class="tv-t" data-tv-go="loc"><i>${ICON.store || ''}</i><b>Im Laden</b><small>Frag uns direkt</small></button></div>`;
}
function tourRender(dir) {
  const d = $('#dlgTour'), s = TOUR[tourI], last = tourI === TOUR.length - 1;
  $('.tour-bar i', d).style.transform = `scaleX(${((tourI + 1) / TOUR.length).toFixed(3)})`;
  $('.tour-n', d).textContent = `Schritt ${tourI + 1} von ${TOUR.length}`;
  const b = $('.tour-body', d);
  b.innerHTML = `<div class="tour-st ${dir > 0 ? 'fw' : dir < 0 ? 'bw' : ''}"><div class="tour-art t-${s[0]}">${tourArt(s[0])}</div>${s[3] ? `<span class="tour-hint">${s[3]}</span>` : ''}<h2 class="tour-h" id="tourH">${s[1]}</h2><p class="tour-p">${s[2]}</p></div>`;
  $('[data-tour-prev]', d).hidden = tourI === 0;
  $('[data-tour-next] span', d).textContent = last ? 'Los geht’s' : 'Weiter';
  $('[data-tour-skip]', d).hidden = last;
  if (s[0] === 'coin') { const c = $('#tvCnt'); if (c) countUp(c, kkBal() || 50); }
  if (s[0] === 'stamp' && !RM()) $$('[data-tv-st]', d).forEach((x, i) => { if (i < 2) setTimeout(() => tvStamp(x, true), 500 + i * 260); });
  if (last && !RM()) { const cv = $('#tourFx'); if (cv) setTimeout(() => confetti(cv), 250); }
}
function tvStamp(btn, on) { btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); const all = $$('[data-tv-st]'); if (all.every((x) => x.classList.contains('on'))) { btn.closest('.tv-st').classList.add('full'); buzz(14); } }
function tourOpen() { lateCss(); lateLoad().then(tourOpen0); }
function tourOpen0() {
  let d = $('#dlgTour');
  if (!d) {
    document.body.insertAdjacentHTML('beforeend', `<dialog class="tour" id="dlgTour" aria-labelledby="tourH"><canvas id="tourFx" aria-hidden="true"></canvas>
      <div class="tour-top"><div class="tour-bar" aria-hidden="true"><i></i></div><span class="tour-n" aria-live="polite"></span><button type="button" class="tour-skip" data-tour-skip>Überspringen</button></div>
      <div class="tour-body"></div>
      <div class="tour-nav"><button type="button" class="btn btn-g" data-tour-prev>Zurück</button><button type="button" class="btn btn-p" data-tour-next><span>Weiter</span></button></div></dialog>`);
    d = $('#dlgTour');
    d.addEventListener('close', () => { S.tour = 1; save(); });
    d.addEventListener('click', (e) => {
      const t = e.target;
      if (t.closest('[data-tour-skip]')) { closeDlg(d); return; }
      if (t.closest('[data-tour-next]')) { if (tourI >= TOUR.length - 1) closeDlg(d); else { tourI++; tourRender(1); } return; }
      if (t.closest('[data-tour-prev]')) { if (tourI > 0) { tourI--; tourRender(-1); } return; }
      const f = t.closest('[data-tv-flip]'); if (f) { f.classList.toggle('flip'); return; }
      const st = t.closest('[data-tv-st]'); if (st) { tvStamp(st, !st.classList.contains('on')); return; }
      const g = t.closest('[data-tv-go]'); if (g) { const k = g.dataset.tvGo; closeDlg(d); setTimeout(() => { if (k === 'faq') openFaq(''); else if (k === 'mail') openContact(); else { renderLoc(); openDlg($('#dlgLoc')); } }, RM() ? 0 : 260); }
    });
    d.addEventListener('keydown', (e) => { if (e.target.closest('input')) return; if (e.key === 'ArrowRight') { e.preventDefault(); $('[data-tour-next]', d).click(); } else if (e.key === 'ArrowLeft' && tourI > 0) { e.preventDefault(); tourI--; tourRender(-1); } });
    let sx = null; d.addEventListener('pointerdown', (e) => { sx = e.pointerType === 'mouse' ? null : [e.clientX, e.clientY]; }, { passive: true });
    d.addEventListener('pointerup', (e) => { if (!sx) return; const dx = e.clientX - sx[0], dy = e.clientY - sx[1]; sx = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (dx < 0 && tourI < TOUR.length - 1) { tourI++; tourRender(1); } else if (dx > 0 && tourI > 0) { tourI--; tourRender(-1); } } }, { passive: true });
  }
  tourI = 0; tourRender(0); openDlg(d);
  setTimeout(() => { const n = $('[data-tour-next]', d); if (n) n.focus({ preventScroll: true }); }, 60);
}
/* nach der ersten Registrierung automatisch, sonst über „Kurze Tour“ */
function tourAuto() { if (!S.tour) setTimeout(tourOpen, RM() ? 0 : 420); }

/* ---------- Vorschau-Beispiele: solange noch nichts gesammelt wurde ---------- */
function exPreviewHTML() {
  const m = me(); if (!m || m.stamps > 0 || myOrders().length || S.ui.exOff) return '';
  return `<section class="ex-pv" aria-labelledby="hEx"><div class="ex-h"><span class="ex-tag">Beispiel</span><b id="hEx">So sieht dein Club nach ein paar Einkäufen aus</b></div>
    <div class="ex-row"><span><b>4<small>/6</small></b><small>Stempel</small></span><span><b>180</b><small>Coins</small></span><span><b>#12</b><small>Wand</small></span><span><b>3</b><small>Abzeichen</small></span></div>
    <p class="ex-f">Deine echten Werte stehen darunter. Das Beispiel verschwindet nach deinem ersten Stempel. <button type="button" data-ex-off>Ausblenden</button></p></section>`;
}

/* ---------- Registrierung: Live-Vorschau der eigenen Club-Karte ---------- */
function rgCard() {
  const box = $('#rgCard'); if (!box) return;
  const nm = ($('#rgName') && $('#rgName').value.trim()) || 'Dein Name';
  const f = $('.f-nm', box), a = $('.f-who .av', box);
  if (f && a) { f.textContent = nm; a.textContent = (nm[0] || 'D').toUpperCase(); return; }
  box.innerHTML = cardPreview(nm, '•••• ••••', 0, 'Deine Club-Karte · Vorschau');
}
