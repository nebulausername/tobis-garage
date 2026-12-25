/* ============================================================
   §94 Phase 3 · Händlerbereich „Neukunden-Weg“
   Echt: anonyme Tageszähler vom Server (sd_fn_admin, nur Inhaber-Konto) – keine Personen, keine IP, keine Kennung.
   Vorführung: nur die Aufrufe auf diesem Gerät (deutlich als Demo markiert), nichts erfunden.
   ============================================================ */
const BizFunnel = (() => {
  const STEPS = [
    ['gate_seen', 'Club-Tür gesehen', 'Start: jemand öffnet die App ohne Konto'],
    ['gate_cta', '„Mitglied werden“ getippt', ''],
    ['reg_open', 'Formular geöffnet', ''],
    ['reg_submit', 'Formular abgeschickt', ''],
    ['sms_ok', 'Code bestätigt', ''],
    ['reg_done', 'Konto fertig', 'neue Club-Karte'],
    ['first_stamp', 'Erster Stempel', 'an der Theke gebucht']
  ];
  const EXTRA = [['gate_login', 'Stattdessen „Ich bin schon Mitglied“ getippt'], ['cele_qr', 'Nach dem Anlegen direkt den QR-Code geöffnet'], ['guest_browse', 'Als Gast gestöbert (Test „Sortiment ohne Konto“)'], ['pwa_offer', 'App-Hinweis angezeigt (erst nach dem ersten Einkauf)'], ['pwa_tap', '„Installieren“ getippt'], ['pwa_ok', 'Als App installiert'], ['pwa_hide', 'App-Hinweis ausgeblendet']];
  /* §95 Phase 4 · „Was tun?“ – je Absprung-Stelle ein ruhiger Vorschlag, der auf vorhandene Schalter zeigt. Nichts wird automatisch geändert. */
  const TIPS = {
    gate_cta: ['Viele sehen die Tür, wenige tippen auf „Mitglied werden“.', 'Willkommens-Gutschein unter Einstellungen → Club prüfen, oder den Test „Sortiment ohne Konto“ (Einstellungen → Pakete) einschalten und eine Woche vergleichen.'],
    reg_open: ['Getippt, aber das Formular öffnet sich nicht.', 'Das deutet auf ein technisches Problem hin (z. B. sehr langsames Netz). Selbst auf einem Handy testen und uns Bescheid geben.'],
    reg_submit: ['Formular offen, aber nicht abgeschickt.', 'An der Theke nachfragen, was stört – oft ist es die E-Mail oder das Passwort. Die Felder sind schon vorausgefüllt, wo es geht.'],
    sms_ok: ['Abgeschickt, aber der Bestätigungsschritt wird nicht beendet.', 'Der Code-Schritt ist eine Vorschau mit automatisch ausgefülltem Code. Steigen hier viele aus, wirkt er als Hürde – dann melden.'],
    reg_done: ['Bestätigt, aber kein Konto entstanden.', 'Meist ein Serverfehler oder ein Konto mit derselben E-Mail. Im Mitglieder-Bereich nachsehen und uns Bescheid geben.'],
    first_stamp: ['Konto da, aber noch kein erster Stempel.', 'An der Theke nach der Club-Karte fragen und an den Willkommens-Gutschein erinnern – ohne Druck, ein Satz reicht.']
  };
  let D = null, at = 0, busy = null;
  const missing = (e) => e && (e.status === 404 || /could not find the function|PGRST202|schema cache/i.test(e.message || ''));
  function load(force) {
    if (!dtLive()) return Promise.resolve(false);
    if (busy) return busy;
    if (!force && D && Date.now() - at < 30000) return Promise.resolve(false);
    busy = SB.rpc('sd_fn_admin', { p_days: 30 }).then((r) => { D = { rows: (r && r.rows) || [] }; },
      (e) => { D = { err: /forbidden/i.test(e.message) || e.status === 400 ? 'forbidden' : missing(e) ? 'missing' : e.message }; })
      .then(() => { at = Date.now(); busy = null; if (Biz.isOpen() && Biz.V.page === 'funnel') Biz.render(); return true; });
    return busy;
  }
  const DF = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' });
  /* Summen je Ereignis im Zeitraum; Demo: Zähler dieses Geräts (ohne Zeitraum) */
  function sums(days) {
    if (!dtLive()) { const o = Funnel.all(), s = {}; Object.keys(o).forEach((k) => { s[k] = (o[k] && o[k].n) | 0; }); return { s, demo: true }; }
    if (!D) { load(false); return null; }
    if (D.err) return { err: D.err };
    const from = DF.format(new Date(Date.now() - (days - 1) * 864e5)), s = {};
    D.rows.forEach((r) => { if (String(r.d) >= from) s[r.e] = (s[r.e] | 0) + (r.n | 0); });
    return { s };
  }
  /* Summe je Ereignis über die Tage [from, to) rückwärts gezählt: 0 = heute */
  function win(e, a, b) { const lo = DF.format(new Date(Date.now() - (b - 1) * 864e5)), hi = DF.format(new Date(Date.now() - a * 864e5)); let n = 0; D.rows.forEach((r) => { const d = String(r.d); if (r.e === e && d >= lo && d <= hi) n += r.n | 0; }); return n; }
  function weekHTML() {
    if (!D || D.err) return '';
    const K = [['gate_seen', 'Club-Tür gesehen'], ['gate_cta', '„Mitglied werden“ getippt'], ['reg_done', 'Neue Konten'], ['first_stamp', 'Erste Stempel']];
    const R = K.map(([e, l]) => [l, win(e, 0, 7), win(e, 7, 14)]);
    if (!R.some((x) => x[1] || x[2])) return '';
    const t0 = R[0][1], t1 = R[0][2], r0 = t0 ? pct(R[2][1], t0) : null, r1 = t1 ? pct(R[2][2], t1) : null, few = t0 < 20 || t1 < 20;
    const dv = (a, b) => (a === b ? '<span class="fnw-d">gleich</span>' : `<span class="fnw-d">${a > b ? '▲' : '▼'} ${num(Math.abs(a - b))}</span>`);
    return `<section class="bcard"><h3>Diese Woche <small>letzte 7 Tage im Vergleich zu den 7 Tagen davor</small></h3>
      <table class="fnw"><thead><tr><th scope="col">Schritt</th><th scope="col">Diese Woche</th><th scope="col">Vorwoche</th><th scope="col">Änderung</th></tr></thead><tbody>
      ${R.map(([l, a, b]) => `<tr><th scope="row">${l}</th><td>${num(a)}</td><td>${num(b)}</td><td>${dv(a, b)}</td></tr>`).join('')}
      <tr class="fnw-r"><th scope="row">Tür → Konto</th><td>${r0 == null ? '–' : pf(r0)}</td><td>${r1 == null ? '–' : pf(r1)}</td><td>${r0 == null || r1 == null ? '–' : r0 === r1 ? '<span class="fnw-d">gleich</span>' : `<span class="fnw-d">${r0 > r1 ? '▲' : '▼'} ${String(Math.abs(Math.round((r0 - r1) * 10) / 10)).replace('.', ',')} <abbr title="Prozentpunkte">Pp.</abbr></span>`}</td></tr></tbody></table>
      ${few ? `<p class="tk-note">${ICON.info}Unter 20 Türaufrufen pro Woche sind Änderungen meist Zufall. Erst ab mehreren Wochen mit ähnlicher Richtung lohnt sich eine Entscheidung.</p>` : ''}</section>`;
  }
  /* 30-Tage-Verlauf der Türaufrufe (eine Reihe, ein Balken je Tag, Tabelle als Alternative) */
  function trendHTML() {
    if (!D || D.err) return '';
    const L = [];
    for (let k = 29; k >= 0; k--) { const d = DF.format(new Date(Date.now() - k * 864e5)); let g = 0, n = 0; D.rows.forEach((r) => { if (String(r.d) === d) { if (r.e === 'gate_seen') g += r.n | 0; if (r.e === 'reg_done') n += r.n | 0; } }); L.push([d, g, n]); }
    const mx = Math.max(1, ...L.map((x) => x[1])), tot = L.reduce((a, x) => a + x[1], 0);
    if (!tot) return '';
    const lab = (d) => +d.slice(8) + '.' + +d.slice(5, 7) + '.';
    return `<section class="bcard"><h3>Türaufrufe pro Tag <small>letzte 30 Tage · höchster Tag ${num(mx)}</small></h3>
      <div class="fnt" role="img" aria-label="Balkendiagramm: Türaufrufe pro Tag in den letzten 30 Tagen, zusammen ${num(tot)}, höchster Tag ${num(mx)}. Werte in der Tabelle darunter.">
        ${L.map(([d, g, n]) => `<span class="fnt-b${g ? '' : ' z'}" style="--h:${(g / mx).toFixed(3)}" data-tip="${lab(d)} · ${num(g)} Türaufrufe${n ? ' · ' + num(n) + ' neue Konten' : ''}"><i></i></span>`).join('')}
      </div><div class="fnt-ax" aria-hidden="true"><span>${lab(L[0][0])}</span><span>heute</span></div>
      <details class="fnt-tb"><summary>Als Tabelle zeigen</summary><table class="fnw"><thead><tr><th scope="col">Tag</th><th scope="col">Türaufrufe</th><th scope="col">Neue Konten</th></tr></thead><tbody>${L.slice().reverse().map(([d, g, n]) => `<tr><th scope="row">${lab(d)}</th><td>${num(g)}</td><td>${num(n)}</td></tr>`).join('')}</tbody></table></details></section>`;
  }
  const pct = (a, b) => (b ? Math.round(a / b * 1000) / 10 : 0);
  const pf = (x) => String(x).replace('.', ',') + ' %';
  function page(V) {
    const days = V.fnd === 7 ? 7 : 30, live = dtLive(), d = sums(days);
    const head = `<div class="bz-h"><div><h2>Neukunden-Weg</h2><p>Wie viele bis zur Club-Karte kommen – und an welcher Stelle sie aussteigen.</p></div>${live ? `<button class="bbtn" type="button" data-fnre>${ICON.refresh}Aktualisieren</button>` : ''}</div>
      ${live ? `<div class="periods" role="group" aria-label="Zeitraum">${[7, 30].map((n) => `<button type="button" data-fnd="${n}" aria-pressed="${days === n}">Letzte ${n} Tage</button>`).join('')}</div>` : ''}`;
    if (!d) return head + '<div class="bcard wlp-load" aria-busy="true"><span></span><span></span><span></span><p class="sr">Lädt …</p></div>';
    if (d.err) return head + `<section class="bcard">${d.err === 'forbidden' ? `<p class="tk-note">${ICON.lock}Die Zahlen sieht nur das Inhaber-Konto.</p>`
      : d.err === 'missing' ? `<p class="tk-note">${ICON.alert}Die Zählung ist auf dem Server noch nicht eingerichtet.</p>`
      : `<p class="tk-note">${ICON.alert}${esc(d.err)}</p><button class="bbtn" type="button" data-fnre>${ICON.refresh}Nochmal laden</button>`}</section>`;
    const s = d.s, n0 = s.gate_seen | 0;
    const vals = STEPS.map(([k]) => s[k] | 0), mx = Math.max(1, ...vals);
    /* größter Absprung zwischen zwei Schritten (nur sinnvoll, wenn es überhaupt Aufrufe gibt) */
    let worst = -1, wl = 0;
    for (let i = 1; i < vals.length; i++) { const lost = vals[i - 1] - vals[i]; if (vals[i - 1] >= 3 && lost > wl) { wl = lost; worst = i; } }
    const li = ([k, l, sub], i) => { const v = vals[i], prev = i ? vals[i - 1] : 0;
      return `<li class="fnl-r${i === worst ? ' drop' : ''}" style="--f:${(v / mx).toFixed(3)};--i:${i}"><span class="fnl-n" aria-hidden="true">${i + 1}</span>
        <span class="fnl-t"><b>${l}</b><small>${i === worst ? `Größter Absprung: ${num(wl)} weniger als im Schritt davor` : sub || (i && prev ? pf(pct(v, prev)) + ' vom Schritt davor' : '')}</small><i class="fnl-bar" aria-hidden="true"></i></span>
        <span class="fnl-v"><b>${num(v)}</b><small>${i && n0 ? pf(pct(v, n0)) : i ? '–' : 'Start'}</small></span></li>`; };
    const ex = EXTRA.filter(([k]) => (s[k] | 0) > 0 || !(k === 'guest_browse' || k.startsWith('pwa_')) || k === 'pwa_offer');
    const rate = n0 ? pf(pct(s.reg_done | 0, n0)) : '–';
    return `${head}
      ${live ? '' : `<p class="demo-tag wlp-demo">${ICON.info}Demo · nur die Aufrufe auf diesem Gerät, kein Server</p>`}
      <div class="wlp-k">
        <div class="bkpi wlp-kh"><small>Club-Tür gesehen</small><b>${num(n0)}</b><span>${live ? 'Aufrufe in ' + days + ' Tagen' : 'auf diesem Gerät'}</span></div>
        <div class="bkpi"><small>Neue Konten</small><b>${num(s.reg_done | 0)}</b><span>Abschlussrate ${rate}</span></div>
      </div>
      <section class="bcard"><h3>Schritt für Schritt <small>Anteil vom Start</small></h3><ol class="fnl">${STEPS.map(li).join('')}</ol>
        ${n0 && n0 < 20 ? `<p class="tk-note">${ICON.info}Noch wenige Aufrufe – die Prozente schwanken stark. Ab etwa 20 Türaufrufen werden sie aussagekräftig.</p>` : ''}
        ${!n0 ? `<p class="nx-empty">Noch keine Aufrufe${live ? ' in diesem Zeitraum' : ''}. Sobald jemand die App ohne Konto öffnet, erscheint hier der erste Schritt.</p>` : ''}</section>
      ${worst > 0 && TIPS[STEPS[worst][0]] ? `<section class="bcard fnl-tip"><h3>Was tun? <small>Vorschlag zum größten Absprung</small></h3><p><b>${TIPS[STEPS[worst][0]][0]}</b> ${TIPS[STEPS[worst][0]][1]}</p><p class="fine">Nur ein Vorschlag – die App ändert dafür nichts von selbst.</p></section>` : ''}
      ${live ? weekHTML() + trendHTML() : ''}
      <section class="bcard"><h3>Daneben</h3><ul class="fnl-x">${ex.map(([k, l]) => `<li><span>${l}</span><b>${num(s[k] | 0)}</b></li>`).join('')}</ul></section>
      <p class="fine">So wird gezählt: Jeder Schritt erhöht nur einen Tageszähler auf dem Server – ohne Namen, ohne Konto-Nummer, ohne IP-Adresse, ohne Geräte-Kennung. Gezählt werden Aufrufe, nicht Personen: Wer die Tür zweimal öffnet, zählt zweimal. Browser mit „Nicht verfolgen“ senden nichts. Der erste Stempel wird je Gerät nur einmal gezählt.</p>`;
  }
  function click(e, V) {
    const c = (q) => e.target.closest && e.target.closest(q); let b;
    if ((b = c('[data-fnd]'))) { V.fnd = +b.dataset.fnd; Biz.render(); return true; }
    if (c('[data-fnre]')) { load(true); D = D && !D.err ? D : null; Biz.render(); return true; }
    return false;
  }
  /* Prüfhilfe für Tests: HTML aus vorgegebenen Tageszeilen, ohne Server und ohne Anzeige in der App */
  function view(rows, V) { const keep = D; D = { rows: rows || [] }; try { return { week: weekHTML(), trend: trendHTML() }; } finally { D = keep; } }
  return { page, click, load, view };
})();
