/* ==========================================================================
   PROMOCODES · Händlerbereich
   Anlegen, bearbeiten, pausieren, hervorheben (Banner in Anmeldung und Kundenkonto) und auswerten.
   Live: angemeldet als Admin (public.admins) → Supabase sd_promo_admin / sd_promo_save / sd_promo_delete.
   Sonst: Demo auf diesem Gerät (S.promo), klar beschriftet.
   ========================================================================== */
const Codes = (() => {
  const st = { mode: null, why: '', data: null, loading: false, edit: null, at: 0, busy: false, intro: null, iEdit: false };
  const isPage = () => Biz.isOpen() && Biz.V.page === 'codes';
  const STATE = { ok: ['Aktiv', 'on'], inactive: ['Pausiert', 'off'], not_started: ['Geplant', 'plan'], expired: ['Abgelaufen', 'end'], used_up: ['Vergriffen', 'end'] };
  const CH = { all: 'Überall', new: 'Nur bei Anmeldung', app: 'Nur im Kundenkonto' };
  const DAY = 86400000;
  const num = (n) => Number(n || 0).toLocaleString('de-DE');
  const dLabel = (t) => t ? new Date(t).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }) : '';
  const ago = (t) => { if (!t) return 'noch nie'; const m = Math.round((Date.now() - new Date(t).getTime()) / 60000); return m < 2 ? 'gerade eben' : m < 60 ? 'vor ' + m + ' Min.' : m < 1440 ? 'vor ' + Math.round(m / 60) + ' Std.' : 'vor ' + Math.round(m / 1440) + ' T.'; };
  const toLocal = (t) => { if (!t) return ''; const d = new Date(t); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };

  /* ---------- Daten: live oder Demo, gleiche Form ---------- */
  function demoData() {
    const P = Promo.demo(), d0 = new Date(); d0.setHours(0, 0, 0, 0);
    const days = (list) => Array.from({ length: 14 }, (_, i) => { const a = d0.getTime() - (13 - i) * DAY; return list.filter((r) => r.t >= a && r.t < a + DAY).length; });
    const codes = P.codes.map((c) => {
      const r = P.red.filter((x) => x.code === c.code);
      return { code: c.code, coins: c.coins, label: c.label, channel: c.channel, max_uses: c.max, starts_at: c.from, ends_at: c.to, active: c.active, featured: c.featured, created_at: c.at,
        state: Promo.dState(c, P.red), uses: r.length, uses_auth: r.filter((x) => x.src === 'auth').length, uses_7d: r.filter((x) => x.t > Date.now() - 7 * DAY).length,
        coins_out: r.reduce((a, x) => a + x.coins, 0), last_at: r.length ? Math.max(...r.map((x) => x.t)) : null, days: days(r) };
    }).sort((a, b) => (b.featured - a.featured) || (b.created_at - a.created_at));
    const who = new Set(P.red.map((x) => x.who)), auth30 = new Set(P.red.filter((x) => x.src === 'auth' && x.t > Date.now() - 30 * DAY).map((x) => x.who));
    return { codes, totals: { uses: P.red.length, coins: P.red.reduce((a, x) => a + x.coins, 0), members: who.size, new_30d: Math.max(auth30.size, Math.round(auth30.size / .58)), new_30d_code: auth30.size, days: days(P.red) } };
  }
  /* Einführungsbonus im Demo: erfundene Plätze, nur hier, klar als Demo beschriftet */
  function demoIntro() {
    const P = Promo.demo();
    if (!P.intro) { const N = ['Lena', 'Murat', 'Jonas', 'Sophie']; P.intro = { active: true, slots: 10, coins: 50, list: N.map((n, i) => ({ slot: i + 1, name: n, card: '2209' + (5600 + i * 37), coins: 50, at: Date.now() - (4 - i) * 26 * 3600e3 })) }; save(); }
    const I = P.intro; return { active: I.active, slots: I.slots, coins: I.coins, taken: I.list.length, list: I.list };
  }
  async function load(force) {
    if (st.loading || (!force && st.data && Date.now() - st.at < 30000)) return;
    st.loading = true; st.why = '';
    if (SBC.session) {
      try { [st.data, st.intro] = await Promise.all([SBC.rpc('sd_promo_admin'), SBC.rpc('sd_intro_admin')]); st.mode = 'live'; }
      catch (e) { st.mode = 'demo'; st.why = /forbidden|permission/i.test(e.message) ? 'not_admin' : 'offline'; st.data = demoData(); st.intro = demoIntro(); }
    } else { st.mode = 'demo'; st.why = 'no_session'; st.data = demoData(); st.intro = demoIntro(); }
    st.loading = false; st.at = Date.now();
    if (isPage()) Biz.render();
  }
  const refresh = () => { if (st.mode === 'demo') { st.data = demoData(); st.intro = demoIntro(); st.at = Date.now(); if (isPage()) Biz.render(); } else { st.at = 0; load(true); } Promo.featured(true).then(() => { Promo.paintCard(); Promo.paintGate(); }); };

  /* ---------- Grafik ---------- */
  function bars(a, cls) {
    const mx = Math.max(1, ...a), w = 100 / a.length;
    return `<svg class="pc-bars ${cls || ''}" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">${a.map((v, i) => { const h = Math.max(v ? 3 : 1.2, v / mx * 38); return `<rect x="${(i * w + w * .14).toFixed(2)}" y="${(40 - h).toFixed(2)}" width="${(w * .72).toFixed(2)}" height="${h.toFixed(2)}" rx="1.2" class="${i === a.length - 1 ? 'now' : v ? '' : 'z'}"/>`; }).join('')}</svg>`;
  }
  function ring(p, label) {
    const C = 2 * Math.PI * 42, v = Math.max(0, Math.min(1, p));
    return `<span class="pc-ring" style="--p:${v.toFixed(3)}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" class="bg"/><circle cx="50" cy="50" r="42" class="fg" stroke-dasharray="${(C * v).toFixed(1)} ${C.toFixed(1)}"/></svg><b>${label}</b></span>`;
  }
  const kpi = (ic, l, v, sub, cls) => `<div class="bkpi pc-kpi ${cls || ''}"><small>${ICON[ic] || ''}${l}</small><b>${v}</b>${sub ? `<span class="delta eq">${sub}</span>` : ''}</div>`;
  /* So sieht der Kunde den hervorgehobenen Code */
  const preview = (c) => `<span class="pc-pv" aria-hidden="true"><span class="pr-feat"><span class="pr-feat-ic">${capSVG('pr-coin')}</span><span><small>${esc(c.label || 'Aktueller Code')}</small><b>${esc(c.code || 'CODE')} · +${c.coins || 0} Coins</b></span><em>Übernehmen</em></span></span>`;

  /* ---------- Seite ---------- */
  function page() {
    if (!st.data) { setTimeout(() => load(), 0); return `<div class="bz-h"><div><h2>Promocodes</h2><p>Lade Codes und Auswertung …</p></div></div><div class="pc-skel"><i></i><i></i><i></i></div>`; }
    if (Date.now() - st.at > 30000) setTimeout(() => load(), 0);
    const D = st.data, T = D.totals, codes = D.codes || [], feat = codes.find((c) => c.featured), live = st.mode === 'live';
    const act = codes.filter((c) => c.state === 'ok').length, w7 = (T.days || []).slice(-7).reduce((a, b) => a + b, 0);
    const conv = T.new_30d ? Math.round(T.new_30d_code / T.new_30d * 100) : 0;
    const why = { not_admin: 'Dein Konto ist kein Admin – Änderungen hier bleiben eine Demo auf diesem Gerät.', no_session: 'Demo auf diesem Gerät. Für echte Codes als Admin mit Google anmelden.', offline: 'Keine Verbindung zum Club-Server – Demo-Ansicht.' }[st.why] || '';
    return `<div class="bz-h"><div><h2>Promocodes</h2><p>${live ? '<span class="pc-live"><i></i>Live · Club-Server</span>' : '<span class="pc-demo">Demo-Daten</span>'} ${act} aktiv · ${codes.length} gesamt</p></div>
        <div class="bz-hb"><button class="bbtn" type="button" data-pc-reload aria-label="Neu laden">${ICON.refresh}</button><button class="bbtn pri" type="button" data-pc-new>${ICON.plus}Neuer Code</button></div></div>
      ${why ? `<p class="pc-note">${ICON.info}<span>${why}</span></p>` : ''}
      ${st.edit !== null ? form(codes.find((c) => c.code === st.edit) || null) : ''}
      ${feat ? hero(feat) : `<button type="button" class="pc-hero pc-hero-empty" data-pc-new>${ICON.star}<span><b>Noch kein Code hervorgehoben</b><small>Ein hervorgehobener Code erscheint als Banner in der Anmeldung und im Kundenkonto – perfekt fürs Instagram-Video.</small></span></button>`}
      ${introHTML()}
      <div class="bk pc-kpis">
        ${kpi('tag', 'Einlösungen', num(T.uses), '+' + num(w7) + ' in 7 Tagen')}
        ${kpi('star', 'Coins ausgegeben', num(T.coins), T.uses ? 'Ø ' + Math.round(T.coins / T.uses) + ' pro Einlösung' : '')}
        ${kpi('users', 'Mitglieder mit Code', num(T.members), '')}
        ${kpi('chart', 'Neue mit Code', conv + ' %', num(T.new_30d_code) + ' von ' + num(T.new_30d) + ' · 30 Tage', 'hl')}
      </div>
      <section class="bcard pc-trend"><h3>Einlösungen · 14 Tage <small>alle Codes</small></h3>${bars(T.days || [], 'big')}<div class="pc-axis"><span>${dLabel(Date.now() - 13 * DAY)}</span><span>heute</span></div></section>
      <h3 class="bz-sec">Alle Codes</h3>
      <div class="pc-grid">${codes.map(cardHTML).join('') || '<p class="fine">Noch keine Codes. Leg oben den ersten an.</p>'}</div>
      <p class="fine">Regeln: je Code einmal pro Handynummer (bleibt auch nach Kontolöschung gesperrt), nur mit bestätigter Nummer, höchstens 10 Fehlversuche pro Stunde. Codes mit Einlösungen lassen sich nicht löschen, nur pausieren – so bleibt die Auswertung vollständig.</p>`;
  }
  function introHTML() {
    const I = st.intro; if (!I) return '';
    const left = Math.max(0, I.slots - I.taken), list = I.list || [], by = {}; list.forEach((x) => { by[x.slot] = x; });
    const ini = (n) => esc(String(n || '?').trim().slice(0, 1).toUpperCase());
    return `<section class="bcard pc-intro${I.active ? '' : ' off'}${left ? '' : ' full'}" aria-labelledby="hIntro">
      <header><span class="pc-intro-ic">${ICON.crown}</span><span><h3 id="hIntro">Einführungsbonus</h3><small>Die ersten ${I.slots} mit bestätigter Nummer bekommen automatisch <b>+${I.coins} Coins</b> extra – zusätzlich zu den 100 Start-Coins.</small></span>
        <span class="pc-intro-n"><b>${I.taken}</b>/${I.slots}<small>${!I.active ? 'pausiert' : left ? 'noch ' + left + ' frei' : 'alle vergeben'}</small></span></header>
      <ol class="pc-slots">${Array.from({ length: Math.min(I.slots, 50) }, (_, i) => { const x = by[i + 1]; return x ? `<li class="x" style="--i:${i}" title="Platz ${i + 1}: ${esc(x.name)} · ${new Date(x.at).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}"><b>${ini(x.name)}</b><span>#${i + 1}</span></li>` : `<li style="--i:${i}"><b>${i + 1}</b><span>frei</span></li>`; }).join('')}</ol>
      ${list.length ? `<ul class="pc-intro-l">${list.slice().reverse().slice(0, 5).map((x) => `<li><b>#${x.slot}</b><span>${esc(x.name)}${x.card ? ' · Karte ' + esc(String(x.card).slice(-4)) : ''}</span><small>${ago(x.at)}</small></li>`).join('')}</ul>` : '<p class="fine">Noch niemand – der Zähler in der Anmeldung zeigt die freien Plätze live.</p>'}
      ${st.iEdit ? `<form id="pcIntro" class="pc-intro-f" novalidate><label><span>Plätze</span><input name="slots" type="number" min="${I.taken}" max="1000" value="${I.slots}"></label><label><span>Coins</span><input name="coins" type="number" min="1" max="1000" value="${I.coins}"></label><label class="pc-tg"><input type="checkbox" name="active"${I.active ? ' checked' : ''}><i></i>Aktiv</label><span class="pc-fa"><button class="bbtn" type="button" data-pi-cancel>Abbrechen</button><button class="bbtn pri" type="submit">${ICON.check}Speichern</button></span></form>`
        : `<div class="pc-intro-a"><button class="bbtn" type="button" data-pi-edit>${ICON.edit}Anpassen</button><button class="bbtn" type="button" data-pi-act>${I.active ? ICON.lock + 'Pausieren' : ICON.unlock + 'Aktivieren'}</button></div>`}
    </section>`;
  }
  async function introPut(slots, coins, active) {
    if (st.mode === 'live') { const r = await SBC.rpc('sd_intro_save', { p_slots: slots, p_coins: coins, p_active: active }); if (!r || !r.ok) throw new Error('Ungültige Angaben.'); }
    else { const I = Promo.demo().intro; I.slots = Math.max(slots, I.list.length); I.coins = coins; I.active = active; save(); }
  }
  async function introSubmit(f) {
    const slots = int(f.slots.value, 0), coins = int(f.coins.value, 0), I = st.intro;
    if (!(slots >= I.taken && slots <= 1000) || !(coins >= 1 && coins <= 1000)) { Biz.toast('Plätze ab ' + I.taken + ', Coins 1–1000.', 'alert'); return; }
    try { await introPut(slots, coins, f.active.checked); st.iEdit = false; Biz.toast('Einführungsbonus: ' + slots + ' Plätze · +' + coins + ' Coins', 'check'); refresh(); Intro.refresh(); }
    catch (e) { Biz.toast(e.message || 'Das hat nicht geklappt.', 'alert'); }
  }
  function hero(c) {
    const s = STATE[c.state] || STATE.ok, cap = c.max_uses ? c.uses / c.max_uses : Math.min(1, c.uses_7d / Math.max(1, ...c.days, 1) / 7);
    return `<section class="pc-hero ${s[1]}" aria-label="Hervorgehobener Code">
      <div class="pc-hero-l"><span class="pc-hero-k">${ICON.star}Hervorgehoben · Anmeldung & Kundenkonto</span>
        <button type="button" class="pc-hero-code" data-pc-copy="${esc(c.code)}" title="Kopieren">${esc(c.code)}<i>${ICON.copy}</i></button>
        <p>${esc(c.label || 'Ohne Bezeichnung')} · <b>+${c.coins} Coins</b> · ${CH[c.channel]}</p>
        <div class="pc-hero-b"><span class="pc-badge ${s[1]}">${s[0]}</span><span>${num(c.uses)} eingelöst</span><span>${num(c.uses_7d)} diese Woche</span><span>zuletzt ${ago(c.last_at)}</span></div>
        <div class="pc-hero-a"><button class="bbtn" type="button" data-pc-edit="${esc(c.code)}">${ICON.edit}Bearbeiten</button><button class="bbtn" type="button" data-pc-feat="${esc(c.code)}">${ICON.star}Nicht mehr hervorheben</button></div>
      </div>
      <div class="pc-hero-r">${ring(cap, c.max_uses ? num(c.uses) + '<small>von ' + num(c.max_uses) + '</small>' : num(c.uses_7d) + '<small>7 Tage</small>')}${bars(c.days, 'hero')}${preview(c)}</div>
    </section>`;
  }
  function cardHTML(c) {
    const s = STATE[c.state] || STATE.ok, sh = c.uses ? Math.round(c.uses_auth / c.uses * 100) : 0;
    const when = [c.starts_at ? 'ab ' + dLabel(c.starts_at) : '', c.ends_at ? 'bis ' + dLabel(c.ends_at) : ''].filter(Boolean).join(' ') || 'unbefristet';
    return `<article class="pc-card ${s[1]}${c.featured ? ' feat' : ''}">
      <header><button type="button" class="pc-code" data-pc-copy="${esc(c.code)}" title="Code kopieren">${esc(c.code)}</button><span class="pc-badge ${s[1]}">${s[0]}</span>${c.featured ? `<span class="pc-star" title="Hervorgehoben">${ICON.star}</span>` : ''}</header>
      <p class="pc-lab">${esc(c.label || '–')}</p>
      <div class="pc-coins">${capSVG('pr-coin')}<b>+${c.coins}</b><small>Coins</small><span>${CH[c.channel]} · ${when}</span></div>
      <div class="pc-use"><span><b>${num(c.uses)}</b>${c.max_uses ? ' / ' + num(c.max_uses) : ''} eingelöst</span><span>${num(c.coins_out)} Coins</span></div>
      <i class="pc-bar"><i style="width:${c.max_uses ? Math.min(100, c.uses / c.max_uses * 100).toFixed(1) : Math.min(100, c.uses_7d * 8)}%"></i></i>
      ${bars(c.days)}
      <div class="pc-split" title="Quelle der Einlösungen"><i style="width:${sh}%"></i><span>${sh} % Anmeldung · ${100 - sh} % Konto</span></div>
      <footer><small>zuletzt ${ago(c.last_at)}</small>
        <span><button class="bz-ib" type="button" data-pc-feat="${esc(c.code)}" aria-pressed="${c.featured}" aria-label="${c.featured ? 'Nicht mehr hervorheben' : 'Hervorheben'}" title="Hervorheben">${ICON.star}</button>
        <button class="bz-ib" type="button" data-pc-act="${esc(c.code)}" aria-label="${c.active ? 'Pausieren' : 'Aktivieren'}" title="${c.active ? 'Pausieren' : 'Aktivieren'}">${c.active ? ICON.lock : ICON.unlock}</button>
        <button class="bz-ib" type="button" data-pc-edit="${esc(c.code)}" aria-label="Bearbeiten" title="Bearbeiten">${ICON.edit}</button>
        ${c.uses ? '' : `<button class="bz-ib" type="button" data-pc-del="${esc(c.code)}" aria-label="Löschen" title="Löschen">${ICON.trash}</button>`}</span></footer>
    </article>`;
  }
  function form(c) {
    const n = !c, v = c || { code: '', coins: 50, label: '', channel: 'all', max_uses: null, starts_at: null, ends_at: null, active: true, featured: false };
    return `<section class="bcard pc-form-c"><h3>${n ? 'Neuer Promocode' : 'Code bearbeiten'} <small>${n ? 'gilt sofort nach dem Speichern' : esc(v.code)}</small></h3>
      <form id="pcForm" class="pc-form" data-old="${n ? '' : esc(v.code)}" novalidate>
        <div class="pc-fl">
          <label class="pc-f pc-f-code"><span>Code</span><span class="pc-in-row"><input name="code" value="${esc(v.code)}" maxlength="24" required autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="INSTA50"><button class="bz-ib" type="button" data-pc-rand title="Zufälligen Code erzeugen" aria-label="Zufälligen Code erzeugen">${ICON.repeat}</button></span></label>
          <div class="pc-f"><span>Coins</span><div class="pc-chips" role="group" aria-label="Coins">${[10, 25, 50, 100].map((k) => `<button type="button" data-pc-coins="${k}" aria-pressed="${+v.coins === k}">+${k}</button>`).join('')}<input name="coins" type="number" min="1" max="1000" value="${+v.coins || 50}" aria-label="Coins frei"></div></div>
          <label class="pc-f"><span>Bezeichnung <small>sieht der Kunde</small></span><input name="label" value="${esc(v.label || '')}" maxlength="60" placeholder="Aus unserem neuesten Insta-Video"></label>
          <div class="pc-f"><span>Gilt für</span><div class="pc-seg" role="radiogroup">${Object.entries(CH).map(([k, l]) => `<label><input type="radio" name="channel" value="${k}"${v.channel === k ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div></div>
          <label class="pc-f"><span>Höchstens <small>leer = unbegrenzt</small></span><input name="max_uses" type="number" min="1" value="${v.max_uses || ''}" placeholder="unbegrenzt"></label>
          <div class="pc-f pc-two"><label><span>Start</span><input name="starts_at" type="datetime-local" value="${toLocal(v.starts_at)}"></label><label><span>Ende</span><input name="ends_at" type="datetime-local" value="${toLocal(v.ends_at)}"></label></div>
          <div class="pc-f pc-sw"><label class="pc-tg"><input type="checkbox" name="active"${v.active ? ' checked' : ''}><i></i>Aktiv</label><label class="pc-tg"><input type="checkbox" name="featured"${v.featured ? ' checked' : ''}><i></i>Hervorheben (Banner)</label></div>
        </div>
        <div class="pc-pvbox"><small>So sieht’s der Kunde</small><div id="pcPv">${preview(v)}</div><p class="pc-err" id="pcErr" role="alert"></p>
          <div class="pc-fa"><button class="bbtn" type="button" data-pc-cancel>Abbrechen</button><button class="bbtn pri" type="submit">${ICON.check}${n ? 'Code anlegen' : 'Speichern'}</button></div></div>
      </form></section>`;
  }
  function read(f) {
    const fd = new FormData(f), t = (k) => { const v = String(fd.get(k) || ''); return v ? new Date(v).toISOString() : ''; };
    return { code: Promo.norm(fd.get('code')), coins: int(fd.get('coins'), 0), label: String(fd.get('label') || '').trim().slice(0, 60), channel: String(fd.get('channel') || 'all'),
      max_uses: fd.get('max_uses') ? int(fd.get('max_uses'), 0) : '', starts_at: t('starts_at'), ends_at: t('ends_at'), active: !!fd.get('active'), featured: !!fd.get('featured') };
  }
  function err(p) {
    if (!/^[A-Z0-9][A-Z0-9-]{2,23}$/.test(p.code)) return 'Code: 3–24 Zeichen, Buchstaben, Zahlen und Bindestrich.';
    if (!(p.coins >= 1 && p.coins <= 1000)) return 'Coins: zwischen 1 und 1000.';
    if (p.max_uses !== '' && !(p.max_uses >= 1)) return 'Höchstens: mindestens 1 oder leer lassen.';
    if (p.starts_at && p.ends_at && p.ends_at <= p.starts_at) return 'Das Ende muss nach dem Start liegen.';
    return '';
  }
  /* ---------- Schreiben ---------- */
  async function put(p, old) {
    if (st.mode === 'live') {
      const r = await SBC.rpc('sd_promo_save', { p, p_old: old || null });
      if (!r || !r.ok) throw new Error(r && r.reason === 'exists' ? 'Diesen Code gibt es schon.' : 'Ungültige Angaben.');
      return;
    }
    const P = Promo.demo();
    if ((!old || old !== p.code) && P.codes.some((c) => c.code === p.code)) throw new Error('Diesen Code gibt es schon.');
    if (p.featured) P.codes.forEach((c) => { c.featured = false; });
    const row = { code: p.code, coins: p.coins, label: p.label, channel: p.channel, max: p.max_uses || null, from: p.starts_at ? Date.parse(p.starts_at) : null, to: p.ends_at ? Date.parse(p.ends_at) : null, active: p.active, featured: p.featured };
    const i = old ? P.codes.findIndex((c) => c.code === old) : -1;
    if (i >= 0) { P.red.forEach((r) => { if (r.code === old) r.code = p.code; }); P.codes[i] = Object.assign(P.codes[i], row); } else P.codes.unshift(Object.assign(row, { at: Date.now() }));
    save();
  }
  const asP = (c, o) => Object.assign({ code: c.code, coins: c.coins, label: c.label || '', channel: c.channel, max_uses: c.max_uses || '', starts_at: c.starts_at ? new Date(c.starts_at).toISOString() : '', ends_at: c.ends_at ? new Date(c.ends_at).toISOString() : '', active: c.active, featured: c.featured }, o);
  async function quick(code, o, msg) {
    const c = (st.data.codes || []).find((x) => x.code === code); if (!c || st.busy) return;
    st.busy = true;
    try { await put(asP(c, o), code); Biz.toast(msg(c), 'check'); refresh(); }
    catch (e) { Biz.toast(e.message || 'Das hat nicht geklappt.', 'alert'); }
    st.busy = false;
  }
  async function del(code) {
    const k = await confirmDlg({ title: 'Code ' + code + ' löschen?', html: '<p>Der Code verschwindet sofort. Er wurde noch nie eingelöst, die Auswertung bleibt also vollständig.</p>', actions: [{ k: 'y', label: 'Löschen', cls: 'btn-k' }, { k: 'n', label: 'Abbrechen', cls: 'btn-g' }] });
    if (k !== 'y') return;
    try {
      if (st.mode === 'live') { const r = await SBC.rpc('sd_promo_delete', { p_code: code }); if (!r || !r.ok) throw new Error('Code mit Einlösungen nur pausieren.'); }
      else { const P = Promo.demo(); if (P.red.some((r) => r.code === code)) throw new Error('Code mit Einlösungen nur pausieren.'); P.codes.splice(P.codes.findIndex((c) => c.code === code), 1); save(); }
      Biz.toast('Code ' + code + ' gelöscht.', 'trash'); refresh();
    } catch (e) { Biz.toast(e.message, 'alert'); }
  }
  function rand() { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 6; i++) s += A[Math.floor(Math.random() * A.length)]; return 'SD-' + s; }
  function pv(f) { const p = read(f), el = $('#pcPv'); if (el) el.innerHTML = preview(p); $$('[data-pc-coins]', f).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.pcCoins === p.coins))); const e = $('#pcErr'); if (e) e.textContent = ''; }

  function click(c) {
    let b;
    if (c('[data-pc-new]')) { st.edit = ''; Biz.render(); setTimeout(() => { const i = $('#pcForm [name=code]'); if (i) i.focus(); }, 30); return true; }
    if (c('[data-pi-edit]')) { st.iEdit = true; Biz.render(); return true; }
    if (c('[data-pi-cancel]')) { st.iEdit = false; Biz.render(); return true; }
    if (c('[data-pi-act]')) { const I = st.intro; introPut(I.slots, I.coins, !I.active).then(() => { Biz.toast('Einführungsbonus ' + (I.active ? 'pausiert.' : 'aktiv.'), 'check'); refresh(); Intro.refresh(); }, (e) => Biz.toast(e.message, 'alert')); return true; }
    if (c('[data-pc-cancel]')) { st.edit = null; Biz.render(); return true; }
    if (c('[data-pc-reload]')) { st.at = 0; st.data = null; Biz.render(); return true; }
    if ((b = c('[data-pc-edit]'))) { st.edit = b.dataset.pcEdit; Biz.render(); $('#bizBody').scrollTop = 0; return true; }
    if ((b = c('[data-pc-copy]'))) { const t = b.dataset.pcCopy; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => Biz.toast(t + ' kopiert.', 'check'), () => Biz.toast(t, 'tag')); return true; }
    if ((b = c('[data-pc-feat]'))) { const k = b.dataset.pcFeat, on = !(st.data.codes.find((x) => x.code === k) || {}).featured; quick(k, { featured: on }, (x) => on ? x.code + ' ist jetzt hervorgehoben.' : x.code + ' nicht mehr hervorgehoben.'); return true; }
    if ((b = c('[data-pc-act]'))) { const k = b.dataset.pcAct, on = !(st.data.codes.find((x) => x.code === k) || {}).active; quick(k, { active: on }, (x) => x.code + (on ? ' ist aktiv.' : ' ist pausiert.')); return true; }
    if ((b = c('[data-pc-del]'))) { del(b.dataset.pcDel); return true; }
    if (c('[data-pc-rand]')) { const i = $('#pcForm [name=code]'); i.value = rand(); pv($('#pcForm')); return true; }
    if ((b = c('[data-pc-coins]'))) { const f = $('#pcForm'); f.coins.value = b.dataset.pcCoins; pv(f); return true; }
    return false;
  }
  async function submit(f) {
    if (f.id === 'pcIntro') return introSubmit(f);
    if (f.id !== 'pcForm' || st.busy) return;
    const p = read(f), e = err(p), box = $('#pcErr');
    if (e) { box.textContent = e; return; }
    st.busy = true; const btn = $('button[type=submit]', f); btn.disabled = true;
    try { await put(p, f.dataset.old || null); st.edit = null; Biz.toast((f.dataset.old ? 'Gespeichert: ' : 'Angelegt: ') + p.code + (p.featured ? ' · hervorgehoben' : ''), 'check'); refresh(); }
    catch (x) { box.textContent = x.message || 'Das hat nicht geklappt.'; btn.disabled = false; }
    st.busy = false;
  }
  function init(D) {
    D.addEventListener('input', (e) => { const f = e.target.form; if (f && f.id === 'pcForm') { if (e.target.name === 'code') { const v = Promo.norm(e.target.value); if (v !== e.target.value) e.target.value = v; } pv(f); } });
  }
  return { page, click, submit, init, load };
})();
