/* Lernseite „So funktioniert’s“ (#so-gehts) · liegt nicht im Startpaket, sondern in /late.js (lädt mit den späten Styles).
   build.mjs prüft die Schnittstelle: Kern-Namen kommen über self.__SDH(), zurück geht nur self.__SDH_X. */
/* Lernseite: Kapitel-Navigation, kurze Sätze, Beispiele, „Merke“-Boxen und ein Mini-Quiz */
const HOW_CH = [['start', 'Start', 'play'], ['wand', 'Die Wand', 'sword'], ['ruhm', 'Punkte & Ligen', 'flame'], ['saison', 'Saison & Woche', 'cal'], ['ch', 'Challenges', 'trophy'], ['karte', 'Karte & Stempel', 'card'], ['fair', 'Fair Play', 'shield'], ['quiz', 'Teste dich', 'help']];
const HOW_Q = [['Wie viele Wege gibt es, eine Challenge freizuschalten?', ['1', '3 – einer reicht', 'Alle 3 zusammen'], 1],
  ['Was passiert mit deinen Punkten, wenn die Saison endet?', ['Die Saison-Tabelle startet neu, die Liga bleibt', 'Alles ist weg', 'Sie werden zu Coins'], 0],
  ['Zählen Vapes für Stempel, Punkte oder Challenges?', ['Ja, doppelt', 'Nur für Stempel', 'Nein, nie'], 2]];
function renderHow() {
  const B = $('#howBody'); if (!B) return;
  const st = S.settings, u = user(), mine = wkStats();
  const chap = (id, n, ic, h, lead, body, tip) => `<section class="how-sec how-c" id="how-${id}" aria-labelledby="howH-${id}"><div class="how-ch"><span class="how-ci" aria-hidden="true">${ICON[ic] || ''}<em>${n}</em></span><span><small>Kapitel ${n}</small><h3 id="howH-${id}">${h}</h3></span></div>
      <p class="how-lead">${lead}</p>${body}${tip ? `<p class="how-tip">${ICON.flash}<span><b>Merke:</b> ${tip}</span></p>` : ''}</section>`;
  const step = (n, ic, h, p) => `<li class="how-s"><span class="how-n" aria-hidden="true">${n}</span><span class="how-ic" aria-hidden="true">${ICON[ic] || ''}</span><b>${h}</b><p>${p}</p></li>`;
  const row = (l, v) => `<tr><th scope="row">${l}</th><td>${v}</td></tr>`;
  const way = (n, ic, h, p, have) => `<li class="how-w"><span class="how-wn" aria-hidden="true">${n}</span><span class="how-wi" aria-hidden="true">${ic}</span><b>${h}</b><p>${p}</p>${have != null ? `<small>Du hast: ${have}</small>` : ''}</li>`;
  const facts = (A) => `<ul class="how-fx">${A.map(([ic, b, t]) => `<li><i aria-hidden="true">${ICON[ic] || ''}</i><b>${b}</b><small>${t}</small></li>`).join('')}</ul>`;
  B.innerHTML = `<nav class="how-nav" aria-label="Kapitel"><span class="how-pr" aria-hidden="true"><i id="howPr"></i></span>${HOW_CH.map(([id, l, ic], i) => `<button type="button" data-howto="${id}">${ICON[ic] || ''}<span>${i ? i + ' · ' : ''}${l}</span></button>`).join('')}</nav>
    <section class="how-hero" id="how-start"><span class="eb">Krieger-Akademie · in 2 Minuten</span><h3>In drei Schritten zum Krieger.</h3>
      <ol class="how-steps">
        ${step(1, 'user', 'Club-Karte holen', 'Kostenlos registrieren: Name, E-Mail, Passwort. ' + (REAL ? 'Dein Konto und deine Club-Nummer liegen auf dem Server, du kannst dich auf jedem Gerät anmelden.' : 'In dieser Demo bleibt alles nur in diesem Browser.'))}
        ${step(2, 'qr', 'Im Laden einkaufen', 'An der Theke unter „Ich“ den QR-Code scannen oder deine Club-Karte zeigen. Das Personal bucht deinen Einkauf.')}
        ${step(3, 'trophy', 'Sammeln und antreten', CLUB_GETS() + ' landen automatisch auf deiner Karte. Damit schaltest du Challenges frei und steigst an der Wand auf.')}
      </ol>
      <div class="how-cta">${u ? '<button class="btn btn-p" type="button" data-go="ich">Zu meiner Club-Karte</button>' : '<button class="btn btn-p" type="button" data-me-join>Club-Karte kostenlos holen</button>'}<button class="btn btn-g" type="button" data-howto="wand">Weiter lesen</button></div></section>
    ${chap('wand', 1, 'sword', 'Was ist die Wand?', 'Die Wand ist die Bestenliste der Sömmerdaer Krieger. Wer im Laden einkauft und Challenges wagt, sammelt <b>Punkte</b> – und steigt auf.',
      facts([['user', 'Nur mit Krieger-Name', 'Dein echter Name wird nie gezeigt. Den Namen wählst du selbst und kannst ihn jederzeit ändern.'], ['check', 'Freiwillig', 'Du stehst nur an der Wand, wenn du mitmachen willst. Austreten geht mit einem Tipp.'], ['users', 'Demo-Mitspieler', 'Die anderen Krieger sind in dieser Demo Beispieldaten.']]),
      'Platz zählt nach Punkten. Bei Gleichstand entscheidet das Alphabet.')}
    ${chap('ruhm', 2, 'flame', 'Punkte und Ligen', 'Punkte sind dein Rang. Sie werden nie ausgegeben – sie sammeln sich nur.',
      `<table class="how-t"><tbody>${row('Einkauf', '+' + WK_RUHM.buy + ' Punkte (1× pro Tag)')}${row('Volle Stempelkarte', '+' + WK_RUHM.card + ' Punkte')}${row('Challenge angetreten', '+' + WK_RUHM.try + ' Punkte – auch ohne Sieg')}${row('Challenge gewonnen', '+' + WK_STUFE[1][1] + ' bis +' + WK_STUFE[6][1] + ' Punkte je nach Stufe')}${row('Neuer Rekord', '+' + WK_RUHM.rec + ' Punkte')}${row('Verifizierte Einladung', '+' + WK_RUHM.inv + ' Punkte (höchstens 5 pro Monat)')}</tbody></table>
      <ol class="how-lp">${WK_LIGEN.map((l, i) => `<li style="--lc:${l[3]}">${wkEmblem(i)}<b>${l[1]}</b><small>ab ${num(l[2])}</small></li>`).join('')}</ol>`,
      'Mit genug Punkten steigst du in die nächste Liga auf. Deine Liga behältst du für immer.')}
    ${chap('saison', 3, 'cal', 'Saison, Woche und die Tabs', 'Die Wand hat fünf Ansichten. Oben wählst du, welche du sehen willst.',
      `<div class="how-2">
        <div class="how-box"><b>${ICON.flame}Saison</b><p>${WK_WEEKS} Wochen lang. Zählt alle Punkte seit Saisonstart. Danach startet die Saison-Tabelle neu – deine Liga bleibt.</p></div>
        <div class="how-box"><b>${ICON.cal}Woche</b><p>Montag bis Sonntag. Startet jeden Montag neu. Hier können auch Neue sofort vorne mitspielen.</p></div></div>
      <ul class="how-l"><li><b>Rekorde:</b> Bestwerte aus den Challenges, zum Beispiel die meisten Treffer.</li><li><b>Neu:</b> Krieger mit höchstens 3 Einkäufen.</li><li><b>Crew:</b> Deine verifizierten Einladungen.</li><li><b>▲▼:</b> wie viele Plätze du seit gestern gewonnen oder verloren hast.</li></ul>`,
      'Saison = der lange Kampf. Woche = die schnelle Chance.')}
    ${chap('ch', 4, 'trophy', 'Challenges: 3 Wege zum Antreten', 'Jede Challenge kannst du auf <b>drei Wegen</b> freischalten. <b>Einer reicht.</b>',
      `<ol class="how-ws">${way(1, IC_STAMP, 'Stempel', '1 Stempel pro ' + eur(st.stampMin) + ' Einkauf (höchstens ' + st.stampsReq + ' pro Einkauf).', mine.stamps)}${way(2, ICON.euro, 'Einkaufswert', 'Was du im Laden schon bezahlt hast – ohne Pfand und Vapes.', eur(mine.spend))}${way(3, ICON.users, '2 Einladungen', 'Zwei Freunde, die zum ersten Mal im Laden einkaufen und deinen Club-Code nennen.', mine.inv)}</ol>
      <div class="how-tw"><table class="how-t how-tt"><thead><tr><th scope="col">Challenge</th><th scope="col">Stempel</th><th scope="col">oder Einkauf</th><th scope="col">oder Einl.</th></tr></thead><tbody>${WK_CH.map((c) => `<tr><th scope="row">${c.e} ${esc(c.n)}<small>Stufe ${c.st} · ${WK_STUFE[c.st][0]}</small></th>${c.un.map((p) => `<td>${p[0][0] === 'spend' ? wkEu(p[0][1]) : p[0][1]}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <ol class="how-flow"><li><b>Anfragen</b><small>In der App „Antreten“ tippen</small></li><li><b>Antreten</b><small>Im Laden, mit Personal, nach den Regeln</small></li><li><b>Ergebnis</b><small>Das Personal trägt es ein – Punkte gibt’s schon fürs Antreten</small></li></ol>
      <div class="how-2"><div class="how-box"><b>${ICON.euro}${WK_FREE ? 'Gratis' : 'Fester Preis'}</b><p>${WK_FREE ? 'Im Probemonat ist die Teilnahme <b>gratis</b>. Frei ab 1 Stempel, 5 € Einkauf oder 2 Einladungen.' : `Grundgebühr ${eur(WK_EMIN)} bis ${eur(WK_EMAX)} (Club-Preis, deckt das Material). Einmal zahlen, kein Nachzahlen. Noch nicht freigeschaltet? Dann Direkt-Preis, +${eur(WK_DMIN)} bis +${eur(WK_DMAX)}.`}</p></div><div class="how-box"><b>${ICON.trophy}Geschafft</b><p>Du wählst ${esc(WK_WIN)} – je härter die Challenge, desto größer der Gewinn. Nicht geschafft: +${WK_RUHM.try} Punkte.</p></div></div>
      <p class="how-tip">${ICON.camera}<span>${WK_FREE ? `<b>Mit Video:</b> Lässt du dich vom Personal mit dem Laden-Handy filmen und dürfen wir posten, gibt’s +${WK_RUHM.film} Punkte. Freiwillig.` : `<b>Mit Video gratis:</b> Lässt du dich vom Personal mit dem Laden-Handy filmen und dürfen wir posten, zahlst du 0 € – 1× pro Woche. Dazu +${WK_RUHM.film} Punkte.`}</span></p>
      <p>Stufe 1 (Aufwärmen) bis 6 (Königsklasse) zeigen, wie schwer eine Challenge ist – und wie viele Punkte ein Sieg bringt.</p>`,
      'Tipp auf das „?“ an jeder Challenge – dort steht genau, was dir noch fehlt.')}
    <section class="how-sec how-c" id="how-geheim" aria-labelledby="howH-geheim"><h3 id="howH-geheim">${ICON.lock}Geheime Challenges</h3><p>20 weitere Challenges kommen bald. Ab deinem ersten Stempel siehst du Name und Motiv. Mit der Glocke merkst du dir eine – du siehst sie dann hier zuerst.</p></section>
    ${chap('karte', 5, 'card', COINS() ? 'Club-Karte, Stempel und Coins' : 'Club-Karte und Stempel', 'Deine Club-Karte liegt unter „Ich“. Damit sammelst du ' + (COINS() ? 'drei' : 'zwei') + ' Dinge.',
      `<table class="how-t"><tbody>${row('Willkommen', 'Deine ersten ' + st.welc + ' Einkäufe: je ' + rwG() + ' fürs nächste Mal (ab ' + eur(st.welcHi) + ' Einkauf: ' + eTag(st.rewardMax * 2) + ').')}${row('Stempel', '1 pro ' + eur(st.stampMin) + ' Einkauf (ohne Pfand, Vapes, Alkohol, Energy-Drinks), höchstens ' + st.stampsReq + ' pro Einkauf. ' + st.stampsReq + ' Stempel = ' + rwG() + ' ab ' + eur(st.vMin) + ', ' + st.vDays + ' Tage gültig.')}${row('Extra', 'Comeback-Gutschein nach ' + st.cbDays + ' Tagen ohne Besuch, ' + eTag(st.rewardMax) + ' zum Geburtstag.')}${st.ref ? row('Freunde werben', 'Freund kauft zum ersten Mal ab ' + eur(st.vMin) + ' und nennt deinen Code – ihr bekommt beide ' + eTag(st.rewardMax) + '.') : ''}${COINS() ? row('Coins', KK_PER_EURO + ' pro Euro Einkauf (ohne Pfand und Vapes). Einlösen unter „Ich“ → Wallet.') : ''}${row('Punkte', 'Dein Rang an der Wand – siehe Kapitel 2.')}</tbody></table>
      <ul class="how-l"><li><b>Was gespeichert wird:</b> ${REAL ? 'Name, E-Mail und Club-Nummer in deinem Konto auf dem Server (EU). ' + CLUB_GETS() + ' liegen in dieser Version noch auf deinem Gerät. Kein Newsletter.' : 'In dieser Demo nur lokal in deinem Browser. Kein Server, keine E-Mail, kein Newsletter.'}</li><li><b>Abmelden oder löschen:</b> Unter „Ich“ → Einstellungen. „Demo zurücksetzen“ entfernt alle Daten auf diesem Gerät.</li></ul>`, '')}
    <section class="how-sec how-c fair" id="how-fair" aria-labelledby="howH-fair"><div class="how-ch"><span class="how-ci" aria-hidden="true">${ICON.shield}<em>6</em></span><span><small>Kapitel 6</small><h3 id="howH-fair">Fair Play</h3></span></div>
      <ul class="how-l"><li>Niemand muss etwas essen oder trinken. Abbrechen ist jederzeit okay und kostet nichts.</li>
        <li>Allergene und Mindestalter stehen auf jeder Challenge. Das Personal prüft vor dem Start.</li>
        <li>Kein Extrem-Chili, kein Wetttrinken.</li>
        <li>Vapes zählen nie: keine Stempel, keine Punkte, keine Challenge, kein Preis.</li></ul></section>
    <section class="how-sec how-c how-quiz" id="how-quiz" aria-labelledby="howH-quiz"><div class="how-ch"><span class="how-ci" aria-hidden="true">${ICON.help}<em>7</em></span><span><small>Kapitel 7</small><h3 id="howH-quiz">Teste dich</h3></span></div>
      ${HOW_Q.map(([q, A], i) => `<fieldset class="how-q"><legend>${i + 1}. ${q}</legend><div>${A.map((a, j) => `<button type="button" data-quiz="${i}:${j}">${a}</button>`).join('')}</div><p class="how-qr" aria-live="polite"></p></fieldset>`).join('')}
      <p class="how-qs" id="howQs" aria-live="polite">${S.wk.aka ? '🎓 Abzeichen „' + WK_BADGES.aka[1] + '“ hast du schon.' : 'Alle 3 richtig = Abzeichen „' + WK_BADGES.aka[1] + '“ 🎓'}</p></section>
    <p class="how-f">Demo · auf diesem Gerät. Regeln und Preise sind ein Entwurf für den Laden.</p>`;
  let raf = 0; B.onscroll = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; howSpy(B); }); };
}
function howSpy(B) {
  const pr = $('#howPr'), m = B.scrollHeight - B.clientHeight; if (pr) pr.style.transform = 'scaleX(' + (m > 0 ? clamp(B.scrollTop / m, 0, 1) : 0).toFixed(3) + ')';
  const nav = $('.how-nav', B), y = B.scrollTop + (nav ? nav.offsetHeight : 0) + 24; let cur = 'start';
  HOW_CH.forEach(([id]) => { const t = $('#how-' + id); if (t && t.offsetTop - B.offsetTop <= y) cur = id; });
  $$('.how-nav button', B).forEach((b) => { const on = b.dataset.howto === cur; if ((b.getAttribute('aria-current') === 'true') !== on) { b.setAttribute('aria-current', String(on)); if (on && nav) nav.scrollTo({ left: b.offsetLeft - 20, behavior: RM() ? 'auto' : 'smooth' }); } });
}
function howTo(id) {
  const t = $('#how-' + id), B = $('#howBody'); if (!t || !B) return;
  const nav = $('.how-nav', B), y = t.offsetTop - (nav ? nav.offsetHeight + 8 : 0) - B.offsetTop;
  B.scrollTo({ top: Math.max(0, id === 'start' ? 0 : y), behavior: RM() ? 'auto' : 'smooth' });
  $$('.how-nav button', B).forEach((b) => b.setAttribute('aria-current', String(b.dataset.howto === id)));
  const h = $('h3', t); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
}
function howQuiz(b) {
  const [i, j] = b.dataset.quiz.split(':').map(Number), ok = HOW_Q[i][2] === j, f = b.closest('.how-q');
  $$('button', f).forEach((x) => { x.classList.remove('ok', 'no'); x.removeAttribute('aria-pressed'); });
  b.classList.add(ok ? 'ok' : 'no'); b.setAttribute('aria-pressed', 'true');
  $('.how-qr', f).textContent = ok ? 'Richtig!' : 'Nicht ganz – richtig ist: ' + HOW_Q[i][1][HOW_Q[i][2]];
  f.classList.toggle('done', ok); if (ok && !RM()) sparks(b, 6);
  const n = $$('#howBody .how-q.done').length, q = $('#howQs');
  if (n < HOW_Q.length) { q.textContent = n + ' von 3 richtig'; return; }
  q.textContent = 'Alle 3 richtig – du bist bereit für die Wand! 🎓';
  if (!S.wk.aka) { S.wk.aka = Date.now(); commit('club'); toast('Abzeichen freigeschaltet: ' + WK_BADGES.aka[1] + ' 🎓', 'trophy'); announce('Abzeichen ' + WK_BADGES.aka[1] + ' freigeschaltet'); if (!RM()) { sparks(q, 12); buzz(25); } }
}
function howOpen(ch) {
  renderHow();
  const d = $('#dlgHow'), others = $$('dialog[open]').filter((x) => x.id !== 'dlgBiz' && x !== d), go = () => { if (!(history.state && history.state.how)) history.pushState({ how: 1 }, '', '#so-gehts'); openDlg(d); if (typeof ch === 'string' && ch !== 'start') setTimeout(() => howTo(ch), RM() ? 0 : 320); };
  if (others.length) { others.forEach((x) => closeDlg(x)); setTimeout(go, RM() ? 0 : 240); } else go();
}
/* FAQ · Hilfe & Support: ausführliche Antworten, Suche, Kategorien, Sprung zu einer Frage, E-Mail an den Laden */
const FAQ_ALL = [['start', 'Start & Konto', 'user'], ['stempel', 'Stempel & Gutschein', 'card'], ['coins', 'Coins & Prämien', 'gift'], ['punkte', 'Punkte & Wand', 'flame'], ['ch', 'Challenges', 'trophy'], ['laden', 'Laden & Einkauf', 'store'], ['jugend', 'Jugendschutz', 'shield'], ['daten', 'Daten & Demo', 'lock']];
function faqData() {
  const st = S.settings, lo = WK_EMIN, hi = WK_EMAX;
  return [
    ['start', 'was', 'Was ist der Club?', COINS() ? `Deine digitale Stempelkarte – plus <b>Coins</b>, <b>Punkte</b> und <b>Challenges</b>. Einkaufen, Karte an der Theke zeigen, sammeln.` : `Der <b>2‑€‑Club</b>: Bei uns gibt’s immer 2 €. Erst ${S.settings.welc}× Willkommens-Gutschein, dann <b>${S.settings.stampsReq} Stempel = ${rwG()}</b>${MKT() ? ' – und <b>freitags spielen</b> (Gutscheine bis 25 €)' : ''}. Karte an der Theke zeigen – fertig.`],
    ['start', 'kosten', 'Kostet das was?', WK_FREE ? '<b>Nein.</b> Nur dein Einkauf kostet. Challenges sind im Probemonat gratis.' : '<b>Nein.</b> Nur dein Einkauf kostet – und bei Challenges eine kleine Grundgebühr. Mit Video sind sie gratis.'],
    ['start', 'anmelden', 'Wie melde ich mich an?', REAL ? '„Jetzt Mitglied werden“ tippen, Name, E-Mail und Passwort eingeben – fertig. Deine Karte liegt dann unter „Ich“.' : 'Oben rechts aufs Profil-Symbol tippen und Name + E-Mail eingeben. Deine Karte liegt dann unter „Ich“. Demo: alles bleibt auf deinem Gerät.'],
    ...(REAL ? [['start', 'passwort', 'Passwort vergessen?', 'Zurücksetzen per E-Mail gibt es noch nicht. Schreib uns über „Uns kontaktieren“ mit deiner Konto-E-Mail.']] : []),
    ['start', 'karte', 'Wo ist meine Club-Karte?', 'Unter <b>„Ich“</b> ganz oben, mit QR-Code. Die Theke scannt ihn – oder du scannst den Laden-Code.'],
    ['start', 'glocke', 'Was zeigt die Glocke?', 'Dein Postfach: neue Stempel, Prämien, Punkte, Aufstiege. Die Zahl = neue Meldungen.'],
    ['start', 'avatar', 'Avatar oder Namen ändern?', 'Avatar unter <b>„Ich“ → „Krieger-Avatar“</b>, Krieger-Namen auf der <b>Wand</b> (Stift-Symbol).'],
    ['stempel', 'stempel', 'Wie bekomme ich Stempel?', `<b>1 Stempel pro ${eur(st.stampMin)} Einkauf</b>, höchstens ${st.stampsReq} pro Einkauf – ${eur(st.stampMin * st.stampsReq)} füllen die Karte auf einmal. Vapes, Alkohol, Energy-Drinks und Pfand zählen nicht. Einfach beim Bezahlen die Karte zeigen.`],
    ['stempel', 'wieviele', 'Wie viele Stempel brauche ich?', `<b>${st.stampsReq} Stempel = 1 ${rwG()}</b> für deinen nächsten Einkauf ab ${eur(st.vMin)}, ${st.vDays} Tage gültig. Übrige Stempel wandern auf die neue Karte.`],
    ['stempel', 'willkommen', 'Was ist der Willkommens-Gutschein?', `Bei deinen <b>ersten ${st.welc} Einkäufen</b> bekommst du jedes Mal einen ${rwG()} fürs nächste Mal (Einkauf ab ${eur(st.welcHi)}: ${eTag(st.rewardMax * 2)}). Danach sammelst du Stempel.`],
    ['stempel', 'gutschein', 'Wo ist mein Gutschein?', 'Unter <b>„Ich“</b> in deiner Gutschein-Tasche, direkt unter der 2‑€‑Münze. Gutschein antippen, Code an der Theke zeigen.'],
    ['stempel', 'mindest', 'Ab wann kann ich einlösen?', `Ab <b>${eur(st.vMin)} Einkauf</b> – ohne Vapes, Alkohol, Energy-Drinks und Pfand. <b>1 Gutschein pro Einkauf.</b> Auf deinen Einkauf gibt’s trotzdem Stempel.`],
    ['stempel', 'ablauf', 'Wie lange gilt ein Gutschein?', `<b>${st.vDays} Tage</b> (Comeback-Gutschein 7 Tage). Der Ring am Gutschein zeigt die Resttage, 3 Tage vorher kommt eine Erinnerung ins Postfach.`],
    ['stempel', 'comeback', 'Comeback und Geburtstag?', `Warst du <b>${st.cbDays} Tage</b> nicht da, liegt beim nächsten Öffnen ein ${rwG()} bereit. Zum Geburtstag gibt’s auch einen – wenn du ihn unter „Ich“ einträgst.`],
    ['stempel', 'werben', 'Wie funktioniert „Freunde werben“?', `Unter <b>„Ich“ → „Freunde werben“</b> findest du deinen Code (z. B. SD-MIA827). Kauft jemand <b>zum ersten Mal ab ${eur(st.vMin)}</b> und nennt ihn an der Theke, bekommt ihr <b>beide ${rwG()}</b> – höchstens ${st.refMax} pro Monat. Eigener Code zählt nicht.`],
    ['stempel', 'sms', 'Bekomme ich eine SMS?', '<b>Nein.</b> Erinnerungen erscheinen nur hier in der App (Glocke). Demo: Daten bleiben auf diesem Gerät, es wird nichts verschickt.'],
    ['stempel', 'verfall', 'Verfallen Stempel?', 'Stempel nicht – nur Gutscheine haben ein Ablaufdatum. Im echten Laden legt der Laden die Regeln fest.'],
    ['stempel', 'vergessen', 'Karte vergessen?', 'Sprich das Personal an. Ob ein Stempel nachträglich geht, entscheidet der Laden.'],
    ['coins', 'coins', 'Was sind Coins?', `Dein Guthaben für Prämien: <b>${KK_PER_EURO} Coins pro Euro</b> Einkauf, plus Coins für Missionen.`],
    ['coins', 'praemien', 'Welche Prämien gibt es?', '<ul>' + KK_REW.map((r) => `<li><b>${esc(r.t)}</b> · ${r.p} Coins</li>`).join('') + '</ul>'],
    ['coins', 'tauschen', 'Wie tausche ich Coins ein?', '<b>„Ich“ → Wallet</b> → Prämie wählen → Code an der Theke zeigen. Nicht eingelöst? Zurückgeben, Coins kommen zurück.'],
    ['coins', 'los', 'Was ist die Monats-Ziehung?', `Wer im Monat einkauft, ist automatisch dabei (1 Los + 1 je 100 Coins, max. 5). Zu gewinnen: ${esc(KK_PRIZE)}.`],
    ['punkte', 'coinsvspunkte', 'Coins oder Punkte – was ist der Unterschied?', '<b>Coins</b> gibst du aus (Prämien). <b>Punkte</b> zeigen, wie stark du bist (Wand, Ligen).'],
    ['punkte', 'punkte', 'Wofür gibt es Punkte?', `<ul><li>Einkauf <b>+${WK_RUHM.buy}</b></li><li>Volle Karte <b>+${WK_RUHM.card}</b></li><li>Challenge antreten <b>+${WK_RUHM.try}</b>, Sieg <b>+${WK_STUFE[1][1]} bis +${WK_STUFE[6][1]}</b></li><li>Rekord <b>+${WK_RUHM.rec}</b> · Einladung <b>+${WK_RUHM.inv}</b> · gefilmt <b>+${WK_RUHM.film}</b></li></ul>`],
    ['punkte', 'wand', 'Was ist die Wand?', 'Die Bestenliste des Ladens – nach Saison und Woche. Mehr Punkte = höherer Platz. Tipp auf einen Krieger für sein Profil.'],
    ['punkte', 'saison', 'Was passiert am Saisonende?', 'Die Tabelle startet neu. <b>Liga und Abzeichen bleiben.</b>'],
    ['punkte', 'abzeichen', 'Wie bekomme ich Abzeichen?', '<b>Wand → Erfolge</b> oder <b>„Ich“ → Vitrine</b>: aufs <b>?</b> am Abzeichen tippen – dort steht, wie du es freischaltest und was noch fehlt.'],
    ['ch', 'challenge', 'Was sind Challenges?', 'Mutproben im Laden, Stufe 1 bis 6. Das Personal nimmt sie ab. Jede hat einen <b>eigenen Gewinn</b> und einen Rekord.'],
    ['ch', 'gewinn', 'Was kann ich gewinnen?', `Je härter, desto mehr – du wählst den Gewinn oder 1 Stempel:<ul>${WK_CH.map((c) => `<li>${c.e} ${esc(c.n)}: <b>${esc(c.wt)}</b></li>`).join('')}</ul>`],
    ['ch', 'fair', 'Was kostet eine Challenge?', WK_FREE ? '<b>Nichts.</b> Im Probemonat ist die Teilnahme an allen ' + WK_CH.length + ' Challenges gratis – das Material stellt der Laden.' : `<b>Eine feste Grundgebühr</b> von ${eur(lo)} bis ${eur(hi)}, je nach Challenge. Sie deckt das Material. Einmal zahlen an der Theke, kein Nachzahlen – auch wenn du es nicht schaffst.`],
    ...(WK_FREE ? [] : [['ch', 'direkt', 'Warum ist es ohne Freischaltung teurer?', `Freigeschaltet zahlst du den <b>Club-Preis</b>. Ohne Freischaltung darfst du trotzdem sofort antreten, zum <b>Direkt-Preis</b> (+${eur(WK_DMIN)} bis +${eur(WK_DMAX)}). Schon 1 Stempel macht die meisten günstiger. Nur der Fünfkampf geht ausschließlich mit Freischaltung.`]]),
    ...(WK_FREE ? [] : [['ch', 'video', 'Wie bekomme ich eine Challenge gratis?', `<b>Mit Video.</b> Das Personal filmt dich mit dem Laden-Handy und wir dürfen es auf Instagram und TikTok posten – dann zahlst du 0 €. Gilt 1× pro Woche und nur, wenn wirklich gefilmt wird. Widerruf jederzeit an der Theke, dann wird das Video gelöscht.`]]),
    ['ch', 'frei', 'Wie schalte ich eine frei?', '<b>Einer von 3 Wegen reicht:</b> genug Stempel, genug Einkauf oder 2 Einladungen. Die Karte zeigt, was fehlt.'],
    ['ch', 'film', 'Werde ich gefilmt?', `Nur mit deinem OK und nur vom Personal. Dafür gibt’s +${WK_RUHM.film} Punkte – und ${WK_FREE ? 'Teilnahme ist im Probemonat sowieso gratis.' : '1× pro Woche ist die Challenge dann gratis.'}`],
    ['ch', 'topf', 'Warum bekomme ich einen Stempel statt Gutschein?', 'Der monatliche Gewinn-Topf ist aufgebraucht. Antreten geht trotzdem, ein Sieg bringt dann 1 Stempel. Ab dem 1. gibt’s wieder Gutscheine.'],
    ['laden', 'kaufen', 'Kann ich online bestellen?', '<b>Nein</b> – gekauft wird im Laden. Die App zeigt Sortiment, Merkliste und Mixe.'],
    ['laden', 'zeiten', 'Wann ist offen?', `Vorläufig: ${esc(st.hours)}. Verbindlich ist der Aushang im Laden.`],
    ['laden', 'merkliste', 'Wofür ist die Merkliste?', 'Herz im Sortiment tippen – so findest du Produkte im Laden schnell wieder.'],
    ['laden', 'mix', 'Was ist das Mix Studio?', 'Drinks + Snacks zu deinem Mix kombinieren oder vorschlagen lassen. Gespeichert unter „Ich“.'],
    ['jugend', 'alter', 'Warum die Altersabfrage?', 'Manche Produkte gibt es nur ab 18. An der Theke wird der Ausweis geprüft.'],
    ['jugend', 'vapes', 'Gibt es für Vapes Stempel oder Punkte?', '<b>Nein, nie.</b> Keine Stempel oder Punkte – und kein Teil von Challenges oder Gutscheinen.'],
    ['daten', 'demo', 'Ist das eine echte App?', REAL ? 'Dein Konto ist echt (Server in der EU). ' + CLUB_GETS() + ' liegen in dieser Version noch auf deinem Gerät.' : '<b>Demo:</b> Alles bleibt auf diesem Gerät – kein Server, keine echte Anmeldung.'],
    ['daten', 'loeschen', 'Wie lösche ich meine Daten?', REAL ? '<b>„Ich“ → „Konto löschen“</b> – Konto und Gerätedaten sind dann weg.' : '<b>„Ich“ → „Einstellungen & Händler“ → „Demo zurücksetzen“.</b>'],
    ['daten', 'mail', 'Wie erreiche ich den Laden?', `Per E-Mail an <b>${esc(st.supportMail)}</b> („Uns kontaktieren“) oder direkt an der Theke.`]
  ];
}
const FAQ_TOP = ['stempel', 'gutschein', 'gewinn', 'fair'];
let faqCat = '';
function renderFaq(q) {
  const B = $('#faqBody'); if (!B) return; const D = faqData().filter((x) => COINS() || (x[0] !== 'coins' && x[1] !== 'coinsvspunkte')), FAQ_CAT = FAQ_ALL.filter(([k]) => COINS() || k !== 'coins'), st = S.settings, ic = Object.fromEntries(FAQ_CAT.map(([k, , i]) => [k, i]));
  faqCat = '';
  const cats = `<button type="button" class="faq-cat" data-faqcat="" aria-pressed="true">Alle</button>` + FAQ_CAT.map(([k, n, i]) => `<button type="button" class="faq-cat" data-faqcat="${k}" aria-pressed="false">${ICON[i] || ''}${n}</button>`).join('');
  const top = FAQ_TOP.map((id) => D.find((x) => x[1] === id)).filter(Boolean).map(([k, id, qq], i) => `<button type="button" class="faq-tp" data-faqgo="${id}" style="--i:${i}"><i aria-hidden="true">${ICON[ic[k]] || IC_STAMP}</i><span>${qq}</span></button>`).join('');
  const secs = FAQ_CAT.map(([k, n]) => { const L = D.filter((x) => x[0] === k); return `<section class="faq-sec" id="faq-${k}" data-fc="${k}" aria-labelledby="faqH-${k}"><h3 id="faqH-${k}"><i aria-hidden="true">${ICON[ic[k]] || IC_STAMP}</i>${n}<small>${L.length}</small></h3>${L.map(([, id, qq, a]) => `<details class="faq-q" name="faq" id="faqq-${id}"${id === q ? ' open' : ''}><summary><span>${qq}</span><em aria-hidden="true">${ICON.plus}</em></summary><div class="faq-a">${a}</div></details>`).join('')}</section>`; }).join('');
  B.innerHTML = `<div class="faq-top"><label class="faq-s">${ICON.search}<span class="sr">FAQ durchsuchen</span><input type="search" id="faqIn" placeholder="Suchen, z. B. Stempel, Gewinn …" autocomplete="off"><output id="faqCnt" aria-live="polite"></output></label><div class="faq-cats" role="group" aria-label="Thema wählen" data-noswipe>${cats}</div></div>
    <section class="faq-tops" id="faqTops" aria-labelledby="faqTopH"><h3 id="faqTopH">Am häufigsten gefragt</h3><div class="faq-tpg">${top}</div></section>
    <p class="faq-none" id="faqNone" hidden>Nichts gefunden. Schreib uns – wir helfen gern.</p>${secs}
    <section class="faq-sup" aria-labelledby="faqSupH"><span class="faq-supk">Support</span><h3 id="faqSupH">Nicht dabei?</h3><p>Schreib uns – deine Club-Nummer ist schon drin. Oder frag direkt an der Theke.</p>
      <button type="button" class="btn btn-y btn-wide" data-contact>${ICON.mail}Uns kontaktieren</button><small class="faq-supm">${esc(st.supportMail)}</small>
      ${/\.example$/.test(st.supportMail) ? '<small>Demo-Adresse · der Laden trägt die echte in den Einstellungen ein.</small>' : ''}</section>`;
  const inp = $('#faqIn', B), cnt = $('#faqCnt', B);
  const apply = () => { const t = inp.value.trim().toLowerCase(); let hit = 0;
    $$('.faq-q', B).forEach((d) => { const okC = !faqCat || d.closest(".faq-sec").dataset.fc === faqCat, ok = okC && (!t || d.textContent.toLowerCase().includes(t)); d.hidden = !ok; if (ok) hit++; });
    $$('.faq-sec', B).forEach((s) => { s.hidden = !$$('.faq-q', s).some((d) => !d.hidden); });
    $('#faqTops', B).hidden = !!(t || faqCat); $('#faqNone', B).hidden = !!hit;
    cnt.textContent = t ? hit + (hit === 1 ? ' Treffer' : ' Treffer') : '';
    if (t && hit && hit <= 3) { const f = $$('.faq-q', B).find((d) => !d.hidden); if (f) f.open = true; } };
  inp.oninput = apply;
  B.onclick = (e) => {
    const c = e.target.closest('[data-faqcat]');
    if (c) { faqCat = c.dataset.faqcat; $$('[data-faqcat]', B).forEach((x) => x.setAttribute('aria-pressed', String(x === c))); apply(); c.scrollIntoView({ inline: 'center', block: 'nearest', behavior: RM() ? 'auto' : 'smooth' }); const sh = B.closest('.sh-body') || B; sh.scrollTo({ top: 0, behavior: RM() ? 'auto' : 'smooth' }); return; }
    const g = e.target.closest('[data-faqgo]');
    if (g) { const x = $('#faqq-' + g.dataset.faqgo, B); if (x) { x.open = true; x.scrollIntoView({ block: 'center', behavior: RM() ? 'auto' : 'smooth' }); x.classList.remove('hl'); void x.offsetWidth; x.classList.add('hl'); $('summary', x).focus({ preventScroll: true }); } }
  };
}
function faqOpen(q) {
  renderFaq(q || '');
  const d = $('#dlgFaq'), others = $$('dialog[open]').filter((x) => x.id !== 'dlgBiz' && x !== d), go = () => { if (!(history.state && history.state.how)) history.pushState({ how: 1 }, '', '#so-gehts'); openDlg(d); if (q) setTimeout(() => { const x = $('#faqq-' + q); if (x) { x.scrollIntoView({ block: 'center' }); $('summary', x).focus({ preventScroll: true }); } }, RM() ? 0 : 320); };
  if (others.length) { others.forEach((x) => closeDlg(x)); setTimeout(go, RM() ? 0 : 240); } else go();
}
