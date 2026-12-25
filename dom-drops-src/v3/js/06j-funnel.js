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
  const EXTRA = [['gate_login', 'Stattdessen „Ich bin schon Mitglied“ getippt'], ['cele_qr', 'Nach dem Anlegen direkt den QR-Code geöffnet'], ['guest_browse', 'Als Gast gestöbert (Test „Sortiment ohne Konto“)']];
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
    const ex = EXTRA.filter(([k]) => (s[k] | 0) > 0 || k !== 'guest_browse');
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
      <section class="bcard"><h3>Daneben</h3><ul class="fnl-x">${ex.map(([k, l]) => `<li><span>${l}</span><b>${num(s[k] | 0)}</b></li>`).join('')}</ul></section>
      <p class="fine">So wird gezählt: Jeder Schritt erhöht nur einen Tageszähler auf dem Server – ohne Namen, ohne Konto-Nummer, ohne IP-Adresse, ohne Geräte-Kennung. Gezählt werden Aufrufe, nicht Personen: Wer die Tür zweimal öffnet, zählt zweimal. Browser mit „Nicht verfolgen“ senden nichts. Der erste Stempel wird je Gerät nur einmal gezählt.</p>`;
  }
  function click(e, V) {
    const c = (q) => e.target.closest && e.target.closest(q); let b;
    if ((b = c('[data-fnd]'))) { V.fnd = +b.dataset.fnd; Biz.render(); return true; }
    if (c('[data-fnre]')) { load(true); D = D && !D.err ? D : null; Biz.render(); return true; }
    return false;
  }
  return { page, click, load };
})();
