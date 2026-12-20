/* ==========================================================================
   HÄNDLER-DASHBOARD · Nachrichten-Zentrale (Masterplan Admin §M)
   Automationen für In-App, E-Mail und SMS: an Kundschaft und ans Team.
   Stufe 1: Einstellungen, Vorlagen, Live-Vorschau, SMS-Zähler, Warteschlange.
   Es wird NICHTS versendet – der Versand kommt in Stufe 2 (Supabase-Funktion + Anbieter).
   ========================================================================== */
const BizMsg = (() => {
  const V = () => Biz.V, toast = (...a) => Biz.toast(...a);
  const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'gerade eben' : m < 60 ? 'vor ' + m + ' Min.' : m < 1440 ? 'vor ' + Math.round(m / 60) + ' Std.' : 'vor ' + Math.round(m / 1440) + ' T.'; };
  const IC_SMS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.6"/><path d="M10.5 18.5h3"/><path d="M9 8h6M9 11.5h4"/></svg>';
  const CH = [['app', 'In-App', () => ICON.bell], ['mail', 'E-Mail', () => ICON.mail], ['sms', 'SMS', () => IC_SMS]];
  /* [Schlüssel, Empfänger, Art, Titel, Auslöser, Standard-Kanäle, Text, Betreff]
     Art: tx = Service-Nachricht (gehört zum Vorgang) · mk = Werbung (nur mit ausdrücklicher Einwilligung) */
  const AUTO = [
    ['ch_ok', 'kunde', 'tx', 'Challenge-Termin bestätigt', 'Sobald die Theke einen Termin zusagt.', { app: 1, mail: 1, sms: 0 }, 'Hey {name}, dein Termin für {challenge} steht: {datum}. Grundgebühr {preis}, mit Video gratis. Bis gleich! Sömmerda Drinks', 'Dein Challenge-Termin steht'],
    ['dreh_ok', 'kunde', 'tx', 'Drehtag zugesagt', 'Wenn ein Drehtag-Platz zugeteilt wird.', { app: 1, mail: 1, sms: 1 }, 'Hey {name}, du bist dabei: Drehtag {format} am {datum}. Komm 10 Minuten früher. Sömmerda Drinks', 'Du bist beim Drehtag dabei'],
    ['card_full', 'kunde', 'tx', 'Stempelkarte voll', 'Beim letzten Stempel der Karte.', { app: 1, mail: 1, sms: 0 }, 'Glückwunsch {name}! Deine Stempelkarte ist voll. Dein Gratis-Snack wartet an der Theke, Code {code}.', 'Dein Gratis-Snack wartet'],
    ['vch_exp', 'kunde', 'tx', 'Gutschein läuft bald ab', '7 Tage vor Ablauf, einmal.', { app: 1, mail: 1, sms: 0 }, '{name}, dein Gutschein {code} läuft am {datum} ab. Einfach an der Theke zeigen. Sömmerda Drinks', 'Dein Gutschein läuft bald ab'],
    ['fav_back', 'kunde', 'mk', 'Favorit wieder da', 'Wenn ein gemerktes Produkt wieder vorrätig ist.', { app: 1, mail: 0, sms: 0 }, 'Gute Nachricht, {name}: {produkt} ist wieder da! Sömmerda Drinks, Lange Str. 64', '{produkt} ist wieder da'],
    ['winback', 'kunde', 'mk', 'Wir vermissen dich', 'Nach 30 Tagen ohne Besuch, höchstens 1× im Quartal.', { app: 1, mail: 0, sms: 0 }, 'Lange nicht gesehen, {name}! Neue Challenges warten auf dich. Sömmerda Drinks, Lange Str. 64', 'Lange nicht gesehen'],
    ['req', 'team', 'tx', 'Neue Challenge-Anfrage', 'Sobald jemand antreten will.', { app: 1, mail: 0, sms: 1 }, 'Neue Anfrage: {name} will {challenge} ({preis}).', 'Neue Challenge-Anfrage'],
    ['low', 'team', 'tx', 'Lager wird knapp', 'Wenn ein Produkt unter den Mindestbestand fällt.', { app: 1, mail: 1, sms: 0 }, 'Lager: {produkt} nur noch {menge} Stück. Vorschlag: {vorschlag} nachbestellen.', 'Nachbestellen: {produkt}'],
    ['day', 'team', 'tx', 'Tagesabschluss', 'Täglich 15 Minuten nach Ladenschluss.', { app: 0, mail: 1, sms: 0 }, 'Tagesabschluss {datum}: {umsatz} Umsatz, {einkaeufe} Einkäufe.', 'Tagesabschluss {datum}'],
    ['anom', 'team', 'tx', 'Ungewöhnlicher Umsatz', 'Wenn der Umsatz stark vom Üblichen abweicht.', { app: 1, mail: 0, sms: 1 }, 'Achtung: Umsatz heute {umsatz}, ungewöhnlich {richtung}.', 'Umsatz-Hinweis'],
  ];
  const A = (k) => AUTO.find((a) => a[0] === k);
  const PH = { name: 'Darius', challenge: 'Schärfe-Leiter', preis: '3,50 €', datum: 'Sa 21.12., 15:00', format: 'Box-Öffnen', code: 'SD-4F2K', produkt: 'Melon Soda', menge: '3', vorschlag: '24', umsatz: '412,30 €', einkaeufe: '31', richtung: 'hoch' };
  const SMS_CT = 8; // Annahme: 8 Cent pro SMS-Teil (je nach Anbieter 6–9 Cent)
  /* Einstellungen normalisieren (liegen in S.settings.msg, bleiben beim Laden erhalten) */
  function cfg() {
    const st = S.settings, m = st.msg && typeof st.msg === 'object' ? st.msg : (st.msg = {});
    m.on = m.on && typeof m.on === 'object' ? m.on : {}; m.tpl = m.tpl && typeof m.tpl === 'object' ? m.tpl : {}; m.sub = m.sub && typeof m.sub === 'object' ? m.sub : {};
    AUTO.forEach(([k, , , , , d]) => { const o = m.on[k] = Object.assign({}, d, m.on[k] || {}); CH.forEach(([c]) => { o[c] = o[c] ? 1 : 0; }); });
    m.quiet = m.quiet !== false; m.cap = clamp(int(m.cap, 2), 1, 4);
    m.sender = /^[A-Za-z0-9]{3,11}$/.test(m.sender || '') ? m.sender : 'SDrinks';
    m.ownMail = typeof m.ownMail === 'string' ? m.ownMail.slice(0, 80) : ''; m.ownTel = typeof m.ownTel === 'string' ? m.ownTel.slice(0, 20) : '';
    if (!Array.isArray(m.log)) m.log = [];
    return m;
  }
  const tpl = (k) => { const m = cfg(); return typeof m.tpl[k] === 'string' ? m.tpl[k] : A(k)[6]; };
  const subj = (k) => { const m = cfg(); return typeof m.sub[k] === 'string' ? m.sub[k] : A(k)[7]; };
  const fill = (t) => String(t).replace(/\{(\w+)\}/g, (x, k) => (PH[k] != null ? PH[k] : x));
  /* SMS-Länge: GSM-7 (160 Zeichen, mehrteilig 153) oder Unicode (70, mehrteilig 67). € und [ ] { } ~ ^ | \ zählen doppelt. */
  const GSM = '@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà', GSX = '^{}\\[~]|€';
  function smsSeg(t) {
    const s = Array.from(String(t)); let n = 0, uni = false;
    for (const ch of s) { if (GSM.includes(ch)) n++; else if (GSX.includes(ch)) n += 2; else { uni = true; break; } }
    if (uni) n = s.reduce((a, ch) => a + (ch.codePointAt(0) > 0xFFFF ? 2 : 1), 0);
    const one = uni ? 70 : 160, multi = uni ? 67 : 153;
    return { n, uni, parts: n === 0 ? 0 : n <= one ? 1 : Math.ceil(n / multi), max: n <= one ? one : Math.ceil(n / multi) * multi };
  }
  /* Erreichbarkeit: Demo-Werte je Mitglied (fest aus der ID abgeleitet). Echte Einwilligungen holt Stufe 2 in der App ein. */
  const hh = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  function reach() {
    const L = custs(), r = { all: L.length, mail: 0, sms: 0, mk: 0 };
    L.forEach((c) => { const h = hh(c.id); if (h % 10 < 6) r.mail++; if (h % 10 < 3) r.sms++; if ((h >> 4) % 10 < 4) r.mk++; });
    return r;
  }
  /* Grobe SMS-Kosten im Monat: Service-SMS an Kundschaft nach Erfahrungswerten, Team-SMS nach Auslöser */
  const PER_MONTH = { ch_ok: 40, dreh_ok: 16, card_full: 25, vch_exp: 10, fav_back: 20, winback: 15, req: 40, low: 12, day: 30, anom: 2 };
  function smsCost() { const m = cfg(), R = reach(); return AUTO.reduce((a, [k, who, typ]) => { if (!m.on[k].sms) return a; const n = who === 'team' ? PER_MONTH[k] : Math.round(PER_MONTH[k] * (typ === 'mk' ? R.mk / Math.max(1, R.all) : R.sms / Math.max(1, R.all))); return a + n * smsSeg(fill(tpl(k))).parts * SMS_CT; }, 0); }

  function page() {
    const v = V(), m = cfg(), R = reach(), who = v.mw || 'kunde', sel = A(v.mk) ? v.mk : AUTO[0][0], q = m.log.length;
    const live = (c) => c === 'app';
    const chTile = ([c, l, ic]) => `<div class="mx-tile ${live(c) ? 'on' : 'off'}"><span class="mx-ti">${ic()}</span><span><b>${l}</b><small>${live(c) ? 'Aktiv · Mitteilungen in der App' : 'Noch nicht verbunden · Stufe 2'}</small></span><em>${live(c) ? 'Live' : 'Bald'}</em></div>`;
    const kpi = (ic, l, val, sub) => `<div class="bkpi"><small>${ic}${l}</small><b>${val}</b><span class="delta eq">${sub}</span></div>`;
    const rows = AUTO.filter((a) => a[1] === who).map(([k, , typ, t, d]) => `<article class="mx-row${sel === k ? ' sel' : ''}"><div class="mx-rt"><b>${esc(t)}</b><span class="mx-tag ${typ}">${typ === 'mk' ? 'Werbung · nur mit Einwilligung' : 'Service'}</span><small>${esc(d)}</small></div>
      <div class="mx-ch" role="group" aria-label="Kanäle für ${esc(t)}">${CH.map(([c, l, ic]) => `<button type="button" data-mxon="${k}|${c}" aria-pressed="${!!m.on[k][c]}">${ic()}<span>${l}</span></button>`).join('')}</div>
      <button type="button" class="bbtn" data-mxsel="${k}" aria-pressed="${sel === k}">${ICON.edit}Text</button></article>`).join('');
    const a = A(sel), txt = tpl(sel), sg = smsSeg(fill(txt));
    return `<div class="bz-h"><div><h2>Nachrichten</h2><p>Wer bekommt wann was – per App, E-Mail oder SMS. Einmal einstellen, läuft dann von selbst.</p></div></div>
    <section class="bcard mx-hero"><div class="mx-tiles">${CH.map(chTile).join('')}</div>
      <div class="mx-kpis">${kpi(ICON.mail, 'Per E-Mail erreichbar', R.mail + ' / ' + R.all, 'Demo-Wert')}${kpi(IC_SMS, 'Per SMS erreichbar', R.sms + ' / ' + R.all, 'Demo-Wert')}${kpi(ICON.heart, 'Werbung erlaubt', R.mk + ' / ' + R.all, 'nur mit Einwilligung')}${kpi(ICON.euro, 'SMS-Kosten / Monat', '≈ ' + eur(smsCost()), SMS_CT + ' ct je SMS-Teil (Annahme)')}</div></section>
    <div class="mx-grid">
      <section class="bcard mx-auto"><h3>Automationen <small>${AUTO.filter((x) => x[1] === who).length} Auslöser</small></h3>
        <div class="ftabs" role="group" aria-label="Empfänger"><button type="button" data-mxw="kunde" aria-pressed="${who === 'kunde'}">${ICON.users}An Kundschaft</button><button type="button" data-mxw="team" aria-pressed="${who === 'team'}">${ICON.store}An dich & Team</button></div>
        <div class="mx-rows">${rows}</div></section>
      <section class="bcard mx-ed" id="bzMsgEd" data-k="${sel}"><h3>Text bearbeiten <small>${esc(a[3])}</small></h3>
        <label class="mx-l">Betreff (E-Mail)<input class="b-inp" id="mxSub" maxlength="80" value="${esc(subj(sel))}"></label>
        <label class="mx-l">Nachricht<textarea class="b-inp mx-ta" id="mxTxt" maxlength="480" rows="4">${esc(txt)}</textarea></label>
        <div class="mx-ph" role="group" aria-label="Platzhalter einfügen">${Object.keys(PH).filter((p) => (a[6] + a[7]).includes('{' + p + '}') || p === 'name').map((p) => `<button type="button" data-mxph="${p}">{${p}}</button>`).join('')}</div>
        <p class="mx-cnt${sg.parts > 1 ? ' warn' : ''}" id="mxCnt" aria-live="polite">${cntTxt(sg)}</p>
        <div class="mx-pv" id="mxPv">${pv(sel, txt, subj(sel))}</div>
        <div class="oc-a"><button type="button" class="bbtn pri" data-mxtest="${sel}">${ICON.play}Test in Warteschlange</button><button type="button" class="bbtn" data-mxreset="${sel}">${ICON.refresh}Standardtext</button></div></section>
    </div>
    <div class="mx-grid">
      <section class="bcard"><h3>Regeln & Absender</h3><form id="bzMsgSet" class="mx-set">
        <label class="sw mx-sw"><span>SMS-Ruhezeit 21–9 Uhr<small>Service-SMS warten bis morgens, Team-Alarme nicht</small></span><button class="tgl" type="button" role="switch" data-mxquiet aria-checked="${m.quiet}" aria-label="SMS-Ruhezeit"></button></label>
        <label class="mx-l">Werbung höchstens pro Person und Monat<select class="b-inp" name="cap">${[1, 2, 3, 4].map((n) => `<option value="${n}"${m.cap === n ? ' selected' : ''}>${n}× im Monat</option>`).join('')}</select></label>
        <label class="mx-l">SMS-Absendername<input class="b-inp" name="sender" value="${esc(m.sender)}" maxlength="11" pattern="[A-Za-z0-9]{3,11}" autocomplete="off"><small>3–11 Buchstaben oder Ziffern, so steht es auf dem Handy.</small></label>
        <label class="mx-l">Deine E-Mail für Team-Nachrichten<input class="b-inp" name="ownMail" type="email" value="${esc(m.ownMail)}" placeholder="du@beispiel.de" autocomplete="email"></label>
        <label class="mx-l">Deine Handynummer für Team-SMS<input class="b-inp" name="ownTel" type="tel" value="${esc(m.ownTel)}" placeholder="+49 151 …" autocomplete="tel"></label>
        <button class="bbtn dark" type="submit">${ICON.save}Speichern</button></form></section>
      <section class="bcard mx-log"><h3>Warteschlange <small>${q ? q + ' Test' + (q > 1 ? 's' : '') : 'leer'}</small></h3>
        ${q ? `<ol>${m.log.map((x) => `<li><span class="mx-li">${(CH.find((c) => c[0] === x.c) || CH[0])[2]()}</span><span><b>${esc((A(x.k) || [, , , x.k])[3])}</b><small>${esc(x.t)}</small></span><em>${ago(x.at)} · nicht versendet</em></li>`).join('')}</ol><button type="button" class="bbtn" data-mxclear>${ICON.trash}Leeren</button>` : '<p class="nx-empty">Noch nichts drin. Mit „Test in Warteschlange“ siehst du, was rausgehen würde.</p>'}
        <p class="tk-note">${ICON.shield}Werbung nur mit ausdrücklicher Einwilligung (E-Mail mit Bestätigungs-Link), in jeder Werbe-Mail ein Abmelde-Link, bei SMS „STOP“. Service-Nachrichten gehören zum Vorgang.</p></section>
    </div>
    <p class="demo-tag">${ICON.info}Stufe 1: Einstellungen, Texte und Vorschau. Versendet wird noch nichts – E-Mail und SMS werden in Stufe 2 über den Server angebunden. Erreichbarkeit sind Demo-Werte.</p>`;
  }
  const cntTxt = (sg) => `${sg.n} / ${sg.max} Zeichen · <b>${sg.parts} SMS-Teil${sg.parts === 1 ? '' : 'e'}</b> · ≈ ${eur(sg.parts * SMS_CT)} pro Person${sg.uni ? ' · Emoji/Sonderzeichen: kürzere SMS' : ''}`;
  function pv(k, txt, sub) {
    const a = A(k), t = esc(fill(txt)), s = esc(fill(sub)), m = cfg();
    return `<div class="mx-pvs"><figure class="mx-phone" aria-label="SMS-Vorschau"><figcaption>${esc(m.sender)}</figcaption><p class="mx-bub">${t}${a[2] === 'mk' ? '<br><small>Abmelden: STOP an diese Nummer</small>' : ''}</p></figure>
      <figure class="mx-mail" aria-label="E-Mail-Vorschau"><figcaption><b>${s}</b><small>Sömmerda Drinks &lt;hallo@…&gt;</small></figcaption><div class="mx-mb"><span class="mx-mbr">SÖMMERDA DRINKS</span><p>${t}</p>${a[2] === 'mk' ? '<small>Du bekommst diese Mail, weil du Neuigkeiten abonniert hast. <u>Abmelden</u></small>' : '<small>Lange Straße 64 · 99610 Sömmerda</small>'}</div></figure>
      <figure class="mx-appn" aria-label="App-Vorschau"><span class="mx-ai">${ICON.bell}</span><span><b>${s}</b><small>${t}</small></span></figure></div>`;
  }
  function upd() {
    const ed = $('#bzMsgEd'); if (!ed) return; const k = ed.dataset.k, txt = $('#mxTxt').value, sub = $('#mxSub').value, sg = smsSeg(fill(txt));
    const m = cfg(); m.tpl[k] = txt; m.sub[k] = sub; save();
    const c = $('#mxCnt'); c.innerHTML = cntTxt(sg); c.classList.toggle('warn', sg.parts > 1);
    $('#mxPv').innerHTML = pv(k, txt, sub);
  }
  function click(c) {
    let b; const v = V(), m = cfg();
    if ((b = c('[data-mxw]'))) { v.mw = b.dataset.mxw; v.mk = AUTO.find((a) => a[1] === v.mw)[0]; Biz.render(); return true; }
    if ((b = c('[data-mxsel]'))) { v.mk = b.dataset.mxsel; Biz.render(); const t = $('#mxTxt'); if (t) { if (!matchMedia('(min-width: 960px)').matches) $('#bzMsgEd').scrollIntoView({ block: 'start', behavior: RM() ? 'auto' : 'smooth' }); t.focus({ preventScroll: true }); } return true; }
    if ((b = c('[data-mxon]'))) {
      const [k, ch] = b.dataset.mxon.split('|'), on = !m.on[k][ch]; m.on[k][ch] = on ? 1 : 0; save(); b.setAttribute('aria-pressed', String(on));
      const kp = $('.mx-kpis .bkpi:last-child b'); if (kp) kp.textContent = '≈ ' + eur(smsCost());
      toast(A(k)[3] + ' · ' + CH.find((x) => x[0] === ch)[1] + (on ? ' an' : ' aus') + (on && ch !== 'app' ? ' (Versand ab Stufe 2)' : ''), on ? 'check' : 'info'); return true;
    }
    if ((b = c('[data-mxph]'))) { const t = $('#mxTxt'); if (!t) return true; const ins = '{' + b.dataset.mxph + '}', p = t.selectionStart ?? t.value.length; t.value = t.value.slice(0, p) + ins + t.value.slice(t.selectionEnd ?? p); t.focus(); t.selectionStart = t.selectionEnd = p + ins.length; upd(); return true; }
    if ((b = c('[data-mxreset]'))) { delete m.tpl[b.dataset.mxreset]; delete m.sub[b.dataset.mxreset]; save(); Biz.render(); toast('Standardtext wiederhergestellt', 'refresh'); return true; }
    if ((b = c('[data-mxtest]'))) {
      const k = b.dataset.mxtest, on = CH.filter(([ch]) => m.on[k][ch]);
      if (!on.length) { toast('Für diese Nachricht ist kein Kanal an.', 'info'); return true; }
      on.forEach(([ch]) => m.log.unshift({ k, c: ch, t: (ch === 'mail' ? fill(subj(k)) + ' – ' : '') + fill(tpl(k)), at: Date.now() })); m.log = m.log.slice(0, 30); save(); Biz.render();
      toast(on.length + ' Test' + (on.length > 1 ? 's' : '') + ' in der Warteschlange · nicht versendet (Stufe 1)', 'check'); return true;
    }
    if (c('[data-mxclear]')) { m.log = []; save(); Biz.render(); return true; }
    if ((b = c('[data-mxquiet]'))) { m.quiet = !m.quiet; save(); b.setAttribute('aria-checked', String(m.quiet)); toast('SMS-Ruhezeit ' + (m.quiet ? 'an' : 'aus'), 'clock'); return true; }
    return false;
  }
  function submit(f) {
    if (f.id !== 'bzMsgSet') return false;
    const m = cfg(), fd = new FormData(f), snd = String(fd.get('sender') || '').trim(), ml = String(fd.get('ownMail') || '').trim(), tel = String(fd.get('ownTel') || '').replace(/[^\d+]/g, '');
    if (!/^[A-Za-z0-9]{3,11}$/.test(snd)) { toast('Absendername: 3–11 Buchstaben oder Ziffern, ohne Leerzeichen.', 'alert'); return true; }
    if (ml && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ml)) { toast('Bitte eine gültige E-Mail-Adresse eingeben.', 'alert'); return true; }
    if (tel && !/^\+?\d{8,15}$/.test(tel)) { toast('Bitte eine gültige Handynummer eingeben, z. B. +49 151 …', 'alert'); return true; }
    m.cap = clamp(int(fd.get('cap'), 2), 1, 4); m.sender = snd; m.ownMail = ml; m.ownTel = tel; save(); Biz.render(); toast('Nachrichten-Regeln gespeichert', 'check'); return true;
  }
  function input(t) { if (t.closest('#bzMsgEd') && (t.id === 'mxTxt' || t.id === 'mxSub')) { upd(); return true; } return false; }
  return { page, click, submit, input, smsSeg, AUTO };
})();
