/* ===== §48 · Einstieg ohne Tippen: vorausgefüllte Anmeldung, SMS-Schritt, Erfolgsmoment, Onboarding, Vorschau-Beispiele =====
   Ehrlich gekennzeichnet:
   – Vorausgefüllte Felder sind Beispieldaten (änderbar, „Felder leeren“).
   – Der SMS-Schritt ist eine Vorschau: Der SMS-Versand (Supabase → Twilio) ist noch nicht eingerichtet, es geht keine SMS raus.
     Das Eingabefeld nutzt autocomplete="one-time-code", damit ein echter Code später automatisch eingesetzt wird.
   – Das Probe-Mitglied ist ein öffentliches Test-Konto für Vorführungen (kein Geheimnis, keine echten Daten). */
const PROBE = { mail: 'probe@soemmerda-drinks.example', pw: 'Probe-Club-2026!', name: 'Probe Mitglied', tel: '+49 151 0000 0420' };
const DEMO_U = { mail: 'demo@dein-candyshop.example', pw: 'domdrops-demo', name: 'Darius' };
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
/* §50: bestätigte Nummer 10 min merken – nach einem Netzfehler muss niemand den Code nochmal abwarten */
let smsOk = null;
function smsStep(tel) {
  if (smsOk && smsOk.tel === String(tel || '') && Date.now() - smsOk.t < 600000) return Promise.resolve(true);
  return new Promise((res0) => {
    const res = (v) => { if (v) smsOk = { tel: String(tel || ''), t: Date.now() }; res0(v); };
    const shell = $('#authShell'); let el = $('#smsStep');
    if (!el) {
      shell.insertAdjacentHTML('beforeend', `<section class="sms" id="smsStep" role="dialog" aria-modal="false" aria-labelledby="smsH" hidden>
        <div class="sms-in">
          <div class="sms-note" id="smsBub" aria-hidden="true"><i class="sms-app"><img src="/app-icons/icon-192.png?v=cs1" alt="" width="40" height="40" decoding="async"></i><div class="sms-nt"><b>Nachrichten</b><small>jetzt</small><span id="smsBubT"></span></div></div>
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
    $('#smsBubT').innerHTML = `DEIN CANDYSHOP: <b>${code.slice(0, 3)} ${code.slice(3)}</b> ist dein Code (Vorschau)`;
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

/* ---------- Onboarding (§93: 3 Schritte · §100: zum Anfassen) ----------
   Alle Schritte liegen nebeneinander in einer Leiste mit nativem Einrasten (scroll-snap): Wischen folgt dem Finger, lässt sich
   jederzeit umkehren und läuft auf der Grafikkarte. Jeder Schritt hat EINE Sache zum Ausprobieren; überspringen geht immer. */
function tourSteps() {
  const st = S.settings, mx = Math.max(...WK_DT.map((F) => F.wv[2])), nm = esc(first(meName() || '')), fr = st.ref !== false;
  return [
    ['stamp', (nm ? `Hey ${nm}! ` : '') + '<span>So sammelst du</span>', `1 Stempel pro Tag ab ${eTag(st.stampMin)} Einkauf. ${st.stampsReq} Stempel = ${rwG()}. Punkte gibt’s bei jedem Einkauf dazu.`, 'Probier’s aus: Tipp die Kreise voll', 'var(--yellow)'],
    ...(phLive().length >= 3 ? [['fav', 'Was <span>magst du?</span>', 'Wir merken’s dir: Deine Lieblinge liegen oben beim Herz – praktisch für den nächsten Einkauf.', 'Tipp an, was dir schmeckt', 'var(--pink)']] : []),
    COINS() ? ['coin', 'Coins <span>& Prämien</span>', 'Jeder Einkauf bringt Coins. Tausch sie unter „Ich“ gegen Prämien.', 'Tipp auf die Dose', 'var(--cherry)']
      : MKT() ? ['fri', `Freitags um <span>bis zu ${dtE(mx)}</span>`, chWait() ? 'Vier Challenges im Laden, 17–19 Uhr. Schaffst du eine, gewinnst du einen Gutschein.' : 'Jeden Freitag 17–19 Uhr im Laden: Challenge schaffen, Gutschein gewinnen. Mitmachen ist im Probemonat gratis.', chWait() ? 'Startet, sobald genug dabei sind' : 'Frei ab ' + (wkFr().length ? '1 Stempel oder über Freunde' : '1 Stempel'), 'var(--cherry)']
        : ['cb', 'Extra-2-€ <span>obendrauf</span>', `Warst du ${st.cbDays} Tage nicht da, wartet ein Comeback-Gutschein. Zum Geburtstag gibt’s auch ${eTag(PROMO_VAL)}.`, '', 'var(--cherry)'],
    ['done', (nm ? nm + ', du' : 'Du') + ' bist <span>startklar!</span>', 'Mehr musst du nicht wissen. Der Rest steht jederzeit unter „Ich“.', '', 'var(--mint)']
  ];
}
let tourI = 0, tourTgt = null;
function tourArt(k) {
  const q = S.settings.stampsReq;
  if (k === 'stamp') return `<div class="tv-c3"><div class="tv-ci"><div class="tv-cf"><p><b>DEIN <span>CANDYSHOP</span></b><small>Zum Ausprobieren</small></p><div class="tv-st" role="group" aria-label="Stempelkarte zum Ausprobieren" style="--c:${q % 4 ? 3 : 4}">${Array.from({ length: q }, (_, i) => `<button type="button" data-tv-st="${i}" aria-label="Stempel ${i + 1}" aria-pressed="false"><em>${i + 1}</em><span>${IC_STAMP}</span></button>`).join('')}</div></div>
      <div class="tv-cb" inert><i aria-hidden="true">${ICON.gift}</i><small>Karte voll</small><b>${rwG()}</b><span>So sieht’s aus, wenn du ${q} Stempel hast.</span><button type="button" data-tv-re>Nochmal</button></div></div><span class="sr" aria-live="polite" id="tvLive"></span></div>`;
  if (k === 'fav') return `<div class="tv-fav" role="group" aria-label="Lieblinge auswählen">${phLive().slice(0, 6).map((p, i) => `<button type="button" data-tv-fav="${p.id}" aria-pressed="${S.favs.includes(p.id)}" aria-label="${esc(p.name)}" style="--i:${i};--bg:${p.color}">${ART.product(p, { plain: true, sz: '130px', load: 'eager' })}<i aria-hidden="true">${ICON.heart}</i><b aria-hidden="true">${esc(p.name)}</b></button>`).join('')}</div><small class="tv-ex">Beispielbilder</small>`;
  if (k === 'fri') return `<ul class="tv-fri${chWait() ? ' mini' : ''}" aria-label="Die 4 Freitags-Challenges">${WK_DT.slice().sort((a, b) => b.wv[2] - a.wv[2]).map((F, i) => `<li style="--c:${F.c};--i:${i}"><span aria-hidden="true">${VI(F.id)}</span><b>bis ${dtE(F.wv[2])}</b><small>${esc(F.n)}</small></li>`).join('')}</ul>${chWait() ? tvWlHTML() : ''}`;
  if (k === 'coin') return `<div class="tv-coin">${Array.from({ length: 7 }, (_, i) => `<i aria-hidden="true" style="--i:${i};--x:${(i * 37) % 100 - 50}px"></i>`).join('')}<button type="button" class="tv-can" data-tv-can aria-label="Coin-Dose schütteln"><b id="tvCnt">0</b><small>Coins</small></button></div>`;
  const duo = (a, b) => `<div class="tv-duo" aria-hidden="true"><i>${eTag(PROMO_VAL)}<small>${a}</small></i><i>${eTag(PROMO_VAL)}<small>${b}</small></i>${'<s></s>'.repeat(8)}</div>`;
  if (k === 'cb') return duo('Comeback', 'Geburtstag');
  const help = `<div class="tv-end"><button type="button" data-tv-go="faq">${ICON.help}FAQ</button><button type="button" data-tv-go="mail">${ICON.mail}Support</button><button type="button" data-tv-go="spot">${ICON.user}Zeig mir, wo</button></div>`;
  /* §102 Zum Schluss nur, was als Nächstes zu tun ist */
  const left = Math.max(0, q - (me() ? me().stamps : 0)), rows = [[ICON.qr, 'QR-Code zeigen', 'an der Theke, bei jedem Einkauf'], [IC_STAMP, `Noch ${left} Stempel`, 'dann gibt’s den ' + rwG()]];
  const lv = phLive().filter((p) => S.favs.includes(p.id)); /* §105 persönlich: der eigene Liebling statt einer allgemeinen Zeile (Einladen steht als Knopf darunter) */
  if (lv.length) rows.push([ICON.heart, esc(lv[0].name), lv.length > 1 ? '+ ' + (lv.length - 1) + ' weitere gemerkt' : 'gemerkt für deinen Einkauf']);
  else if (S.settings.ref !== false) rows.push([ICON.users, `Freund mitbringen: beide ${eTag(PROMO_VAL)}`, 'nach dem ersten Einkauf ab ' + eTag(S.settings.vMin)]);
  return `<ol class="tv-next">${rows.map(([ic, t, d], i) => `<li style="--i:${i}"><i aria-hidden="true">${ic}</i><span><b>${t}</b><small>${d}</small></span></li>`).join('')}</ol>${S.settings.ref === false ? '' : `<button type="button" class="btn btn-y tv-inv" data-rf-share>${ICON.users}Freund einladen</button>`}${help}`;
}
/* Stand der Leiste → Balken, Beschriftung, Knöpfe; nur der sichtbare Schritt ist bedienbar */
function tourSync(first) {
  const d = $('#dlgTour'), P = $$('.tour-st', d), last = tourI === P.length - 1;
  P.forEach((x, i) => { x.inert = i !== tourI; });
  $$('.tour-bar i', d).forEach((x, i) => { x.classList.toggle('on', i < tourI); x.classList.toggle('cur', i === tourI); });
  $('.tour-n', d).textContent = `Schritt ${tourI + 1} von ${P.length}`;
  d.style.setProperty('--ta', P[tourI].dataset.c); d.dataset.step = P[tourI].dataset.k; d.setAttribute('aria-labelledby', 'tourH' + tourI);
  $('[data-tour-prev]', d).hidden = tourI === 0; $('[data-tour-skip]', d).hidden = last;
  $('[data-tour-next] span', d).textContent = last ? 'Los geht’s' : 'Weiter';
  if (!first) buzz(6);
  if (last) { const sg = S.favs.join(), a = $('.tour-art', P[tourI]); if (a && a.dataset.sg !== sg) { a.dataset.sg = sg; a.innerHTML = tourArt('done'); } }
  if (P[tourI].classList.contains('on')) return;
  P[tourI].classList.add('on'); const k = P[tourI].dataset.k;
  if (k === 'coin') { const c = $('#tvCnt'); if (c) countUp(c, kkBal() || 50); }
  if (k === 'stamp' && !RM()) [0, 1].forEach((i) => setTimeout(() => { const x = $(`[data-tv-st="${i}"]`, d); if (x && !x.classList.contains('on')) tvStamp(x, true, true); }, 700 + i * 320));
  if (last && !RM()) { const cv = $('#tourFx'); if (cv) setTimeout(() => { if (d.open) confetti(cv); }, 420); }
}
function tourGo(i) {
  const d = $('#dlgTour'), b = $('.tour-body', d), n = $$('.tour-st', d).length; if (i < 0 || i >= n || i === tourI) return;
  tourI = tourTgt = i; tourSync(); b.scrollTo({ left: i * b.clientWidth, behavior: RM() ? 'auto' : 'smooth' });
}
/* Stempel setzen: Aufdruck + kleiner Ruck der Karte; volle Karte dreht sich zum Gutschein */
function tvStamp(btn, on, auto) {
  btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); const c = btn.closest('.tv-c3'), all = $$('[data-tv-st]', c), n = all.filter((x) => x.classList.contains('on')).length;
  if (on && !RM() && c.animate) c.animate([{ transform: 'none' }, { transform: 'translateY(5px) scale(.985) rotate(.6deg)', offset: .3 }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.23, 1, .32, 1)' });
  if (!auto) buzz(on ? 12 : 4);
  if (n < all.length) return;
  setTimeout(() => { if ($$('.on', c).length < all.length) return; tvFlip(c, true); buzz([14, 40, 20]); if (!RM()) tvBurst(c, 60); }, RM() ? 0 : 380);
}
function tvFlip(c, full) {
  c.classList.toggle('full', full); $('.tv-cf', c).inert = full; $('.tv-cb', c).inert = !full; const l = $('#tvLive'); if (l) l.textContent = full ? `Karte voll: ${rwG()}.` : '';
  if (!full) $$('[data-tv-st]', c).forEach((x) => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
}
function tvBurst(cn, dy = 10) {
  const a = cn.getBoundingClientRect(), x0 = a.left + a.width / 2, y0 = a.top + dy, box = document.createElement('div'); box.className = 'cc-burst fall'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = Array.from({ length: 10 }, (_, i) => { const ang = Math.PI + (i / 9) * Math.PI, r = 60 + (i % 3) * 30; return `<i style="left:${x0}px;top:${y0}px;--sx:${Math.round(Math.cos(ang) * r)}px;--sy:${Math.round(Math.sin(ang) * r * 1.3)}px;--dx:0px;--dy:0px;--d:${i * 35}ms"></i>`; }).join('');
  (cn.closest('dialog') || document.body).appendChild(box); setTimeout(() => box.remove(), 1800);
}
function tourOpen() { lateWait().then(tourOpen0); }
function tourOpen0() {
  let d = $('#dlgTour'); const T = tourSteps();
  if (!d) {
    document.body.insertAdjacentHTML('beforeend', `<dialog class="tour" id="dlgTour" aria-labelledby="tourH0"><canvas id="tourFx" aria-hidden="true"></canvas><div class="tour-glow" aria-hidden="true"></div>
      <div class="tour-top"><div class="tour-bar" aria-hidden="true">${T.map(() => '<i></i>').join('')}</div><span class="tour-n" aria-live="polite"></span><button type="button" class="tour-skip" data-tour-skip>Überspringen</button></div>
      <div class="tour-body" tabindex="0" role="group" aria-label="Schritte – wischen oder Pfeiltasten"></div>
      <div class="tour-nav"><button type="button" class="btn btn-g" data-tour-prev>Zurück</button><button type="button" class="btn btn-p" data-tour-next><span>Weiter</span>${ICON.arrow}</button></div></dialog>`);
    d = $('#dlgTour'); const b = $('.tour-body', d);
    const hint = () => setTimeout(() => toast('FAQ & Support findest du jederzeit unter „Ich“.', 'help', { label: 'Zeigen', fn: helpSpot }), RM() ? 0 : 320);
    d.addEventListener('close', () => { S.tour = 1; save(); });
    d.addEventListener('click', (e) => {
      const c = (q) => e.target.closest(q);
      if (c('[data-tour-skip]')) { closeDlg(d); hint(); return; }
      if (c('[data-tour-next]')) { if (tourI >= $$('.tour-st', d).length - 1) { closeDlg(d); hint(); } else tourGo(tourI + 1); return; }
      if (c('[data-tour-prev]')) { tourGo(tourI - 1); return; }
      const st = c('[data-tv-st]'); if (st) { tvStamp(st, !st.classList.contains('on')); return; }
      const fv = c('[data-tv-fav]'); if (fv) { const on = toggleFav(fv.dataset.tvFav); fv.setAttribute('aria-pressed', String(on)); buzz(on ? 12 : 4); if (on && !RM()) tvBurst(fv); return; }
      if (c('[data-tv-say]')) { tvWlSay(); return; }
      const wj = c('[data-tv-wl]'); if (wj) { tvWlGo(wj); return; }
      if (c('[data-tv-own]')) { wlJoin('', 'say'); return; }
      if (c('[data-tv-re]')) { tvFlip(c('.tv-c3'), false); return; }
      const cn = c('[data-tv-can]'); if (cn) { cn.classList.remove('shk'); void cn.offsetWidth; cn.classList.add('shk'); buzz([6, 40, 6]); if (!RM()) tvBurst(cn); return; }
      const g = c('[data-tv-go]'); if (g) { const k = g.dataset.tvGo; closeDlg(d); setTimeout(() => { if (k === 'faq') openFaq(''); else if (k === 'mail') openContact(); else helpSpot(); }, RM() ? 0 : 260); }
    });
    d.addEventListener('keydown', (e) => { if (e.target.closest('input')) return; const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); tourGo(tourI + k); } });
    b.addEventListener('pointerdown', () => { tourTgt = null; }, { passive: true });
    b.addEventListener('scroll', () => { const x = b.scrollLeft / (b.clientWidth || 1), i = Math.round(x); if (tourTgt != null) { if (Math.abs(x - tourTgt) < .02) tourTgt = null; return; } if (i !== tourI) { tourI = i; tourSync(); } }, { passive: true });
  }
  $('.tour-body', d).innerHTML = T.map(([k, h, p, hi, c], i) => `<section class="tour-st" data-k="${k}" data-c="${c}"><div class="tour-art t-${k}">${tourArt(k)}</div><div class="tour-tx">${hi ? `<span class="tour-hint">${hi}</span>` : ''}<h2 class="tour-h" id="tourH${i}">${h}</h2><p class="tour-p">${p}</p></div></section>`).join('');
  tourI = 0; tourTgt = null; openDlg(d); $('.tour-body', d).scrollLeft = 0; tourSync(true);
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
function tourAuto() { if (!S.tour) setTimeout(() => afterGate(tourOpen), RM() ? 0 : 420); } /* §98: erst wenn die Tür offen ist */

/* ---------- Vorschau-Beispiele: solange noch nichts gesammelt wurde ---------- */
function exPreviewHTML() {
  const m = me(); if (!m || m.stamps > 0 || myOrders().length || S.ui.exOff) return '';
  return `<section class="ex-pv" aria-labelledby="hEx"><div class="ex-h"><span class="ex-tag">Beispiel</span><b id="hEx">So sieht dein Club nach ein paar Einkäufen aus</b></div>
    <div class="ex-row"><span><b>4<small>/6</small></b><small>Stempel</small></span>${COINS() ? '<span><b>180</b><small>Coins</small></span>' : '<span><b>140</b><small>Punkte</small></span>'}<span><b>1</b><small>Gutschein</small></span></div>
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
