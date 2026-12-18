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
        ${step(3, 'trophy', 'Sammeln und antreten', 'Stempel, Coins und Punkte landen automatisch auf deiner Karte. Damit schaltest du Challenges frei und steigst an der Wand auf.')}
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
      `<ol class="how-ws">${way(1, IC_STAMP, 'Stempel', 'Ein Stempel pro Einkauf ab ' + eur(st.stampMin) + ' (höchstens 1 pro Tag).', mine.stamps)}${way(2, ICON.euro, 'Einkaufswert', 'Was du im Laden schon bezahlt hast – ohne Pfand und Vapes.', eur(mine.spend))}${way(3, ICON.users, '2 Einladungen', 'Zwei Freunde, die zum ersten Mal im Laden einkaufen und deinen Club-Code nennen.', mine.inv)}</ol>
      <div class="how-tw"><table class="how-t how-tt"><thead><tr><th scope="col">Challenge</th><th scope="col">Stempel</th><th scope="col">oder Einkauf</th><th scope="col">oder Einl.</th></tr></thead><tbody>${WK_CH.map((c) => `<tr><th scope="row">${c.e} ${esc(c.n)}<small>Stufe ${c.st} · ${WK_STUFE[c.st][0]}</small></th>${c.un.map((p) => `<td>${p[0][0] === 'spend' ? wkEu(p[0][1]) : p[0][1]}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <ol class="how-flow"><li><b>Anfragen</b><small>In der App „Antreten“ tippen</small></li><li><b>Antreten</b><small>Im Laden, mit Personal, nach den Regeln</small></li><li><b>Ergebnis</b><small>Das Personal trägt es ein – Punkte gibt’s schon fürs Antreten</small></li></ol>
      <div class="how-2"><div class="how-box"><b>${ICON.trophy}Gewonnen</b><p>Kostet dich nichts. Dazu wählst du einen 3-€-Gutschein oder 1 Stempel.</p></div><div class="how-box"><b>${ICON.euro}Nicht geschafft</b><p>Du zahlst nur den Einsatz der Challenge (Demo: ${eur(Math.min(...WK_CH.map((c) => c.ein)))} bis ${eur(Math.max(...WK_CH.map((c) => c.ein)))}).</p></div></div>
      <p class="how-tip">${ICON.camera}<span><b>Video:</b> Gefilmt wird nur vom Personal mit dem Laden-Handy und nur mit deinem OK. Dafür gibt’s +${WK_RUHM.film} Punkte.</span></p>
      <p>Stufe 1 (Aufwärmen) bis 6 (Königsklasse) zeigen, wie schwer eine Challenge ist – und wie viele Punkte ein Sieg bringt.</p>`,
      'Tipp auf das „?“ an jeder Challenge – dort steht genau, was dir noch fehlt.')}
    <section class="how-sec how-c" id="how-geheim" aria-labelledby="howH-geheim"><h3 id="howH-geheim">${ICON.lock}Geheime Challenges</h3><p>20 weitere Challenges kommen bald. Ab deinem ersten Stempel siehst du Name und Motiv. Mit der Glocke merkst du dir eine – du siehst sie dann hier zuerst.</p></section>
    ${chap('karte', 5, 'card', 'Club-Karte, Stempel und Coins', 'Deine Club-Karte liegt unter „Ich“. Damit sammelst du drei Dinge.',
      `<table class="how-t"><tbody>${row('Stempel', '1 pro Einkauf ab ' + eur(st.stampMin) + ' (ohne Pfand und 18+-Artikel), höchstens 1 pro Tag. ' + st.stampsReq + ' Stempel = Gratis-Snack bis ' + eur(st.rewardMax) + '.')}${row('Coins', KK_PER_EURO + ' pro Euro Einkauf (ohne Pfand und Vapes). Einlösen unter „Ich“ → Wallet.')}${row('Punkte', 'Dein Rang an der Wand – siehe Kapitel 2.')}</tbody></table>
      <ul class="how-l"><li><b>Was gespeichert wird:</b> ${REAL ? 'Name, E-Mail und Club-Nummer in deinem Konto auf dem Server (EU). Stempel, Coins und Punkte liegen in dieser Version noch auf deinem Gerät. Kein Newsletter.' : 'In dieser Demo nur lokal in deinem Browser. Kein Server, keine E-Mail, kein Newsletter.'}</li><li><b>Abmelden oder löschen:</b> Unter „Ich“ → Einstellungen. „Demo zurücksetzen“ entfernt alle Daten auf diesem Gerät.</li></ul>`, '')}
    <section class="how-sec how-c fair" id="how-fair" aria-labelledby="howH-fair"><div class="how-ch"><span class="how-ci" aria-hidden="true">${ICON.shield}<em>6</em></span><span><small>Kapitel 6</small><h3 id="howH-fair">Fair Play</h3></span></div>
      <ul class="how-l"><li>Niemand muss etwas essen oder trinken. Abbrechen ist jederzeit okay und kostet nichts.</li>
        <li>Allergene und Mindestalter stehen auf jeder Challenge. Das Personal prüft vor dem Start.</li>
        <li>Kein Extrem-Chili, kein Wetttrinken.</li>
        <li>Vapes zählen nie: keine Stempel, keine Coins, keine Punkte, keine Challenge, kein Preis.</li></ul></section>
    <section class="how-sec how-c how-quiz" id="how-quiz" aria-labelledby="howH-quiz"><div class="how-ch"><span class="how-ci" aria-hidden="true">${ICON.help}<em>7</em></span><span><small>Kapitel 7</small><h3 id="howH-quiz">Teste dich</h3></span></div>
      ${HOW_Q.map(([q, A], i) => `<fieldset class="how-q"><legend>${i + 1}. ${q}</legend><div>${A.map((a, j) => `<button type="button" data-quiz="${i}:${j}">${a}</button>`).join('')}</div><p class="how-qr" aria-live="polite"></p></fieldset>`).join('')}
      <p class="how-qs" id="howQs" aria-live="polite">${S.wk.aka ? '🎓 Abzeichen „Krieger-Akademie“ hast du schon.' : 'Alle 3 richtig = Abzeichen „Krieger-Akademie“ 🎓'}</p></section>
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
  if (!S.wk.aka) { S.wk.aka = Date.now(); commit('club'); toast('Abzeichen freigeschaltet: Krieger-Akademie 🎓', 'trophy'); announce('Abzeichen Krieger-Akademie freigeschaltet'); if (!RM()) { sparks(q, 12); buzz(25); } }
}
function howOpen(ch) {
  renderHow();
  const d = $('#dlgHow'), others = $$('dialog[open]').filter((x) => x.id !== 'dlgBiz' && x !== d), go = () => { if (!(history.state && history.state.how)) history.pushState({ how: 1 }, '', '#so-gehts'); openDlg(d); if (typeof ch === 'string' && ch !== 'start') setTimeout(() => howTo(ch), RM() ? 0 : 320); };
  if (others.length) { others.forEach((x) => closeDlg(x)); setTimeout(go, RM() ? 0 : 240); } else go();
}
/* FAQ · Hilfe & Support: ausführliche Antworten, Suche, Kategorien, Sprung zu einer Frage, E-Mail an den Laden */
const FAQ_CAT = [['start', 'Start & Konto', 'user'], ['stempel', 'Stempel & Snack', 'card'], ['coins', 'Coins & Prämien', 'gift'], ['punkte', 'Punkte & Wand', 'flame'], ['ch', 'Challenges', 'trophy'], ['laden', 'Laden & Einkauf', 'store'], ['jugend', 'Jugendschutz', 'shield'], ['daten', 'Daten & Demo', 'lock']];
function faqData() {
  const st = S.settings, ein = WK_CH.map((c) => c.ein).filter((x) => x > 0), lo = Math.min(...ein), hi = Math.max(...ein);
  return [
    ['start', 'was', 'Was ist der Sömmerda-Drinks-Club?', `Der Club ist deine digitale Stempelkarte – plus Coins, Punkte und Challenges. Du kaufst im Laden ein, zeigst an der Theke deine Club-Karte und sammelst dabei Stempel und Coins. Mit Punkten kommst du auf die <b>Wand der Krieger</b>.`],
    ['start', 'kosten', 'Kostet der Club etwas?', 'Nein. Mitmachen, Stempel, Coins, Punkte und die Wand sind kostenlos. Geld kostet nur dein Einkauf – und bei Challenges der Einsatz, aber nur wenn du verlierst.'],
    ['start', 'anmelden', 'Wie melde ich mich an?', REAL ? 'Tippe auf „Jetzt Mitglied werden“ und leg dein Konto mit Name, E-Mail und Passwort an. Danach bekommst du deine Club-Nummer und deine Karte unter „Ich“. Anmelden kannst du dich auf jedem Gerät.' : 'Tippe oben rechts auf das Profil-Symbol und leg ein Konto mit Name und E-Mail an. Danach hast du deine Club-Karte unter „Ich“. In dieser Demo bleibt alles auf deinem Gerät.'],
    ...(REAL ? [['start', 'passwort', 'Ich habe mein Passwort vergessen. Was jetzt?', 'Ein Link zum Zurücksetzen per E-Mail ist in dieser Version noch nicht eingerichtet. Schreib uns über „Uns kontaktieren“ mit der E-Mail-Adresse deines Kontos – wir helfen dir weiter.']] : []),
    ['start', 'karte', 'Wo finde ich meine Club-Karte?', 'Unter „Ich“ ganz oben, mit deinem QR-Code. Die Theke scannt ihn – oder du scannst an der Theke selbst den Laden-Code.'],
    ['start', 'glocke', 'Was zeigt die Glocke oben?', 'Dein Postfach: Willkommen, neue Stempel, Prämien, Punkte und Aufstiege. Die Zahl zeigt, wie viele Meldungen neu sind. Die letzten Meldungen siehst du auch unter „Ich“.'],
    ['start', 'avatar', 'Kann ich Avatar und Krieger-Namen ändern?', 'Ja. Unter „Ich“ → „Krieger-Avatar“ wählst du Motiv, Rahmen oder ein Foto. Deinen Krieger-Namen legst du auf der Wand fest. Manche Rahmen schaltest du mit Abzeichen frei.'],
    ['stempel', 'stempel', 'Wie bekomme ich Stempel?', `Für jeden Einkauf an der Theke ab <b>${eur(st.stampMin)}</b> gibt es 1 Stempel – höchstens einen pro Tag. Zeig dazu beim Bezahlen deine Club-Karte. Online gibt es keine Stempel, gekauft wird im Laden.`],
    ['stempel', 'wieviele', 'Wie viele Stempel brauche ich?', `<b>${st.stampsReq} Stempel</b> = 1 Gratis-Snack im Wert bis ${eur(st.rewardMax)}. Danach beginnt deine Karte von vorn.`],
    ['stempel', 'gutschein', 'Wo ist mein Gratis-Snack?', 'Sobald deine Karte voll ist, siehst du eine Feier mit „Jetzt einlösen“ oder „Code später eingeben“. Hast du „später“ gewählt, wartet der Gutschein unter „Ich“ direkt unter deiner Stempelkarte. Dort tippst du „Jetzt einlösen“ (Snack aussuchen) oder „Code zeigen“ und zeigst den Code an der Theke.'],
    ['stempel', 'verfall', 'Verfallen Stempel oder Gutscheine?', 'In dieser Demo nicht. Wie lange Stempel und Gutscheine im echten Laden gelten, legt der Laden fest – frag im Zweifel an der Theke nach.'],
    ['stempel', 'vergessen', 'Ich habe meine Karte vergessen – bekomme ich den Stempel trotzdem?', 'Stempel gibt es nur, wenn der Einkauf an der Theke deiner Karte zugeordnet wird. Sprich das Personal direkt an – ob es nachträglich geht, entscheidet der Laden.'],
    ['coins', 'coins', 'Was sind Coins?', `Coins sammelst du bei jedem Einkauf: <b>${KK_PER_EURO} Coins pro Euro</b>. Dazu kommen Coins für Missionen. Coins tauschst du gegen Prämien.`],
    ['coins', 'praemien', 'Welche Prämien gibt es?', '<ul>' + KK_REW.map((r) => `<li><b>${esc(r.t)}</b> – ${r.p} Coins · ${esc(r.s)}</li>`).join('') + '</ul>'],
    ['coins', 'tauschen', 'Wie tausche ich Coins ein?', 'Unter „Ich“ im Wallet die Prämie wählen. Du bekommst einen Code, den du an der Theke zeigst. Solange er nicht eingelöst ist, kannst du ihn zurückgeben – die Coins kommen zurück.'],
    ['coins', 'los', 'Was ist die monatliche Ziehung?', `Wer im Monat eingekauft hat, ist automatisch mit Losen dabei: 1 Los + 1 je 100 Coins im Monat, höchstens 5. Zu gewinnen: ${esc(KK_PRIZE)}. Die Teilnahme kannst du abschalten.`],
    ['punkte', 'punkte', 'Wofür gibt es Punkte?', `Punkte zeigen, wie aktiv du bist: Einkauf +${WK_RUHM.buy}, volle Karte +${WK_RUHM.card}, Challenge antreten +${WK_RUHM.try}, Rekord +${WK_RUHM.rec}, verifizierte Einladung +${WK_RUHM.inv}, gefilmter Versuch +${WK_RUHM.film}. Challenge-Siege bringen je nach Stufe zusätzlich Punkte.`],
    ['punkte', 'wand', 'Was ist die Wand der Krieger?', 'Die Bestenliste des Ladens: Saison, Woche und Ligen. Je mehr Punkte, desto höher dein Platz. Steigst du auf, bekommst du eine Meldung mit deinem neuen Platz.'],
    ['punkte', 'saison', 'Was passiert am Saisonende?', 'Die Saison-Tabelle startet neu, deine Liga und deine Abzeichen bleiben. So hat jede Saison wieder jeder eine Chance.'],
    ['punkte', 'abzeichen', 'Wie bekomme ich Abzeichen?', 'Unter „Ich“ in der Vitrine. Tippe auf ein gesperrtes Abzeichen – dort steht genau, was du dafür tun musst, und wie weit du schon bist.'],
    ['punkte', 'coinsvspunkte', 'Was ist der Unterschied zwischen Coins und Punkten?', 'Coins sind zum Ausgeben (Prämien). Punkte sind zum Angeben (Wand, Ligen).'],
    ['ch', 'challenge', 'Was sind Challenges?', 'Mutproben im Laden – von „Aufwärmen“ bis „Königsklasse“. Das Personal nimmt den Versuch ab. Jede Challenge hat einen Rekord, den du brechen kannst.'],
    ['ch', 'frei', 'Wie schalte ich eine Challenge frei?', 'Es gibt 3 Wege – einer reicht: genug Stempel, genug Einkaufswert oder 2 verifizierte Einladungen. Auf jeder Challenge-Karte steht, was dir noch fehlt.'],
    ['ch', 'fair', 'Was kostet eine Challenge?', `Fair-Deal: Du zahlst den Einsatz (${eur(lo)}–${eur(hi)}, je nach Challenge) <b>nur, wenn du verlierst</b>. Gewinnst du, zahlst du nichts und bekommst ${esc(WK_WIN)} – plus Punkte.`],
    ['ch', 'film', 'Werde ich gefilmt?', 'Nur wenn du vorher zustimmst – und nur das Personal filmt. Ein gefilmter Versuch bringt extra Punkte. Ohne Zustimmung wird nicht gefilmt und es fehlt nur dieser Bonus.'],
    ['ch', 'topf', 'Warum kann ich gerade keine Challenge anfragen?', 'Der Laden hat pro Monat einen festen Challenge-Topf für Gewinne. Ist er leer, geht es im nächsten Monat weiter. So bleibt das Angebot fair für alle.'],
    ['laden', 'kaufen', 'Kann ich online bestellen?', 'Nein. Die App zeigt Sortiment, Merkliste und Mixe – gekauft wird im Laden an der Theke.'],
    ['laden', 'zeiten', 'Wann hat der Laden geöffnet?', `Die Zeiten unter „Standort & Infos“ (${esc(st.hours)}) sind vorläufig. Verbindlich ist der Aushang im Laden.`],
    ['laden', 'merkliste', 'Wofür ist die Merkliste?', 'Tipp im Sortiment aufs Herz, um Produkte zu merken. So findest du sie im Laden schnell wieder oder zeigst sie an der Theke.'],
    ['laden', 'mix', 'Was ist das Mix Studio?', 'Stell dir aus Drinks und Snacks einen eigenen Mix zusammen oder lass dir einen vorschlagen. Gespeicherte Mixe findest du unter „Ich“.'],
    ['jugend', 'alter', 'Warum werde ich nach meinem Alter gefragt?', 'Einige Produkte dürfen nur an Erwachsene verkauft werden. Sie sind hinter einer Altersabfrage versteckt, und an der Theke wird der Ausweis kontrolliert.'],
    ['jugend', 'vapes', 'Gibt es für Vapes Stempel, Coins oder Punkte?', 'Nein, nie. Nikotinprodukte bringen keine Stempel, Coins oder Punkte und kommen in keiner Challenge und keiner Prämie vor.'],
    ['daten', 'demo', 'Ist das eine echte App?', REAL ? 'Das Konto ist echt: Name, E-Mail und Club-Nummer liegen auf einem Server in der EU. Stempel, Coins, Punkte und Meldungen werden in dieser Version noch auf deinem Gerät gespeichert – pro Konto getrennt. Die Theke ist nur in der Demo-Version zu sehen.' : 'Das ist eine Demo. Konto, Stempel, Coins und Meldungen werden nur auf diesem Gerät gespeichert – es gibt keine echte Anmeldung und keinen Server.'],
    ['daten', 'loeschen', 'Wie lösche ich meine Daten?', REAL ? 'Unter „Ich“ → „Konto löschen“. Das löscht dein Konto und deine Club-Nummer auf dem Server und die Daten auf diesem Gerät.' : 'Unter „Ich“ → „Einstellungen & Händler“ → „Demo zurücksetzen“. Oder lösch die Website-Daten in deinem Browser.'],
    ['daten', 'mail', 'Wie erreiche ich den Laden?', `Unter „Ich“ → „Hilfe & Support“ → „Uns kontaktieren“: per E-Mail an <b>${esc(st.supportMail)}</b> oder direkt an der Theke.`]
  ];
}
function renderFaq(q) {
  const B = $('#faqBody'); if (!B) return; const D = faqData(), st = S.settings;
  const cats = FAQ_CAT.map(([k, n, ic]) => `<button type="button" class="faq-cat" data-faqcat="${k}">${ICON[ic] || ''}${n}</button>`).join('');
  const secs = FAQ_CAT.map(([k, n]) => { const L = D.filter((x) => x[0] === k); return `<section class="faq-sec" id="faq-${k}" aria-labelledby="faqH-${k}"><h3 id="faqH-${k}">${n}</h3>${L.map(([, id, qq, a]) => `<details class="faq-q" id="faqq-${id}"${id === q ? ' open' : ''}><summary><span>${qq}</span>${ICON.chevD}</summary><div class="faq-a">${a}</div></details>`).join('')}</section>`; }).join('');
  B.innerHTML = `<div class="faq-top"><label class="faq-s">${ICON.search}<span class="sr">FAQ durchsuchen</span><input type="search" id="faqIn" placeholder="Frage suchen, z. B. Stempel" autocomplete="off"></label><div class="faq-cats">${cats}</div></div>
    <p class="faq-none" id="faqNone" hidden>Nichts gefunden. Schreib uns – wir helfen gern.</p>${secs}
    <section class="faq-sup" aria-labelledby="faqSupH"><span class="faq-supk">Support</span><h3 id="faqSupH">Deine Frage war nicht dabei?</h3><p>Kontaktier uns – per E-Mail (deine Club-Nummer ist schon drin) oder direkt an der Theke.</p>
      <button type="button" class="btn btn-y btn-wide" data-contact>${ICON.mail}Uns kontaktieren</button><small class="faq-supm">${esc(st.supportMail)}</small>
      ${/\.example$/.test(st.supportMail) ? '<small>Demo-Adresse · der Laden trägt die echte in den Einstellungen ein.</small>' : ''}</section>`;
  const inp = $('#faqIn', B);
  inp.oninput = () => { const t = inp.value.trim().toLowerCase(); let hit = 0;
    $$('.faq-q', B).forEach((d) => { const ok = !t || d.textContent.toLowerCase().includes(t); d.hidden = !ok; if (ok) hit++; if (t && ok) d.open = true; });
    $$('.faq-sec', B).forEach((s) => { s.hidden = !$$('.faq-q', s).some((d) => !d.hidden); }); $('#faqNone', B).hidden = !!hit; };
  B.onclick = (e) => { const c = e.target.closest('[data-faqcat]'); if (c) { const s = $('#faq-' + c.dataset.faqcat, B); if (s) s.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' }); } };
}
function faqOpen(q) {
  renderFaq(q || '');
  const d = $('#dlgFaq'), others = $$('dialog[open]').filter((x) => x.id !== 'dlgBiz' && x !== d), go = () => { if (!(history.state && history.state.how)) history.pushState({ how: 1 }, '', '#so-gehts'); openDlg(d); if (q) setTimeout(() => { const x = $('#faqq-' + q); if (x) { x.scrollIntoView({ block: 'center' }); $('summary', x).focus({ preventScroll: true }); } }, RM() ? 0 : 320); };
  if (others.length) { others.forEach((x) => closeDlg(x)); setTimeout(go, RM() ? 0 : 240); } else go();
}
