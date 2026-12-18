/* ==========================================================================
   PROMOCODES · Kundenseite
   - Tür (Anmeldung): Code prüfen und vormerken, eingelöst wird nach der bestätigten Nummer (Quelle „auth“)
   - Kundenkonto („Ich“): Code direkt einlösen (Quelle „app“), eingelöste Codes sehen
   - Echtes Konto → Supabase (sd_promo_check / sd_promo_redeem / sd_promo_featured)
   - Vorführmodus → nur auf diesem Gerät (S.promo), klar als Demo beschriftet
   ========================================================================== */
const PROMO_K = 'sd.promo.v1';
const Promo = (() => {
  const norm = (c) => String(c || '').toUpperCase().replace(/[\s_]+/g, '').replace(/[^A-Z0-9-]/g, '').slice(0, 24);
  const okFmt = (c) => /^[A-Z0-9][A-Z0-9-]{2,23}$/.test(c);
  const live = () => !!SBC.session;
  const WHY = {
    unknown: 'Diesen Code kennen wir nicht. Tippfehler?', inactive: 'Dieser Code ist gerade pausiert.', not_started: 'Dieser Code startet erst später.',
    expired: 'Dieser Code ist abgelaufen.', used_up: 'Schade – dieser Code ist schon vergriffen.', already: 'Den Code hast du schon eingelöst.',
    new_only: 'Dieser Code gilt nur bei der Anmeldung.', app_only: 'Diesen Code löst du nach der Anmeldung unter „Ich“ ein.', phone_unconfirmed: 'Bestätige zuerst deine Handynummer.',
    too_many: 'Zu viele Versuche. Probier es in einer Stunde nochmal.', no_member: 'Melde dich zuerst an.', format: 'Codes haben 3–24 Zeichen: Buchstaben, Zahlen, Bindestrich.',
    offline: 'Du bist offline. Zum Einlösen brauchst du kurz Netz.', network: 'Keine Verbindung zum Club-Server. Versuch es gleich nochmal.'
  };
  const why = (r) => WHY[r] || 'Das hat nicht geklappt.';
  const shake = (el) => { if (!el || RM()) return; el.classList.remove('pr-shake'); void el.offsetWidth; el.classList.add('pr-shake'); };

  /* ---------- Vorführmodus: Codes und Einlösungen nur auf diesem Gerät ---------- */
  const DAY = 86400000;
  function seed() {
    const now = Date.now(), d0 = new Date(); d0.setHours(0, 0, 0, 0);
    const codes = [
      { code: 'INSTA50', coins: 50, label: 'Aus unserem neuesten Insta-Video', channel: 'all', max: null, from: null, to: null, active: true, featured: true, at: now - 12 * DAY },
      { code: 'WELCOME20', coins: 20, label: 'Für alle Neuen', channel: 'new', max: null, from: null, to: null, active: true, featured: false, at: now - 30 * DAY },
      { code: 'STAMMTISCH', coins: 30, label: 'Flyer am Stammtisch', channel: 'all', max: 40, from: null, to: now + 9 * DAY, active: true, featured: false, at: now - 8 * DAY },
      { code: 'HERBST15', coins: 15, label: 'Herbstaktion', channel: 'app', max: null, from: null, to: now - 20 * DAY, active: true, featured: false, at: now - 70 * DAY }
    ];
    /* Demo-Einlösungen (erfunden, als Demo gekennzeichnet) für die Auswertung */
    let x = 7; const rnd = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
    const red = [], W = { INSTA50: [0, 1, 1, 2, 2, 3, 5, 9, 14, 11, 8, 7, 6, 5], WELCOME20: [1, 0, 2, 1, 1, 2, 1, 3, 2, 1, 2, 2, 3, 1], STAMMTISCH: [0, 0, 0, 0, 0, 0, 2, 3, 4, 2, 3, 5, 2, 2], HERBST15: [] };
    Object.entries(W).forEach(([c, a]) => a.forEach((n, i) => { for (let k = 0; k < n; k++) red.push({ code: c, who: 'demo-' + c + '-' + i + '-' + k, src: c === 'WELCOME20' || rnd() < .62 ? 'auth' : 'app', coins: codes.find((q) => q.code === c).coins, t: Math.min(now - 60e3 * (5 + k * 17), d0.getTime() - (13 - i) * DAY + Math.floor(rnd() * 20 * 3600e3) + 3 * 3600e3), demo: true }); }));
    red.push(...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((k) => ({ code: 'HERBST15', who: 'demo-h-' + k, src: 'app', coins: 15, t: now - (24 + k * 2) * DAY, demo: true })));
    return { codes, red, v: 1 };
  }
  function demo() {
    const p = S.promo;
    if (!p || typeof p !== 'object' || !Array.isArray(p.codes) || !Array.isArray(p.red)) { S.promo = seed(); save(); }
    return S.promo;
  }
  function dState(c, red) {
    const now = Date.now();
    if (!c.active) return 'inactive';
    if (c.from && now < c.from) return 'not_started';
    if (c.to && now >= c.to) return 'expired';
    if (c.max && (red || demo().red).filter((r) => r.code === c.code).length >= c.max) return 'used_up';
    return 'ok';
  }
  const meKey = () => S.me || 'me';
  function dCheck(code) {
    const c = demo().codes.find((q) => q.code === code);
    if (!c) return { ok: false, reason: 'unknown' };
    const st = dState(c); if (st !== 'ok') return { ok: false, reason: st };
    return { ok: true, code: c.code, coins: c.coins, label: c.label, channel: c.channel };
  }
  function dRedeem(code, src) {
    const r = dCheck(code); if (!r.ok) return r;
    if (r.channel === 'new' && src !== 'auth') return { ok: false, reason: 'new_only' };
    if (r.channel === 'app' && src === 'auth') return { ok: false, reason: 'app_only' };
    const P = demo(); if (P.red.some((x) => x.code === code && x.who === meKey())) return { ok: false, reason: 'already' };
    P.red.push({ code, who: meKey(), src, coins: r.coins, t: Date.now() });
    kkAdd(r.coins, 'Code ' + code, 'bonus', 'promo-' + code);
    return { ok: true, code, coins: r.coins, label: r.label, balance: kkBal() };
  }
  const dMine = () => demo().red.filter((x) => x.who === meKey()).map((x) => ({ code: x.code, coins: x.coins, at: x.t }));
  const dFeat = () => { const c = demo().codes.find((q) => q.featured && dState(q) === 'ok'); return c ? { code: c.code, coins: c.coins, label: c.label, channel: c.channel, ends_at: c.to } : null; };

  /* ---------- Server ---------- */
  const rpcErr = (e) => ({ ok: false, reason: e && (e.code === 'offline' || e.code === 'network') ? e.code : 'network' });
  async function check(raw) {
    const code = norm(raw); if (!okFmt(code)) return { ok: false, reason: 'format' };
    try { return await SBC.rpcAnon('sd_promo_check', { p_code: code }); } catch (e) { return rpcErr(e); }
  }
  async function redeem(raw, src) {
    const code = norm(raw); if (!okFmt(code)) return { ok: false, reason: 'format' };
    if (!live()) { const r = dRedeem(code, src); if (r.ok) commit('club'); return r; }
    let r; try { r = await SBC.rpc('sd_promo_redeem', { p_code: code, p_source: src }); } catch (e) { return rpcErr(e); }
    if (r && r.ok) mirror([{ code: r.code, coins: r.coins, at: new Date().toISOString() }], true);
    return r || { ok: false, reason: 'network' };
  }
  /* eingelöste Server-Codes ins lokale Coin-Konto spiegeln (wie der Startbonus) */
  function mirror(list, pop) {
    if (!S.kk || !Array.isArray(list)) return;
    let add = 0;
    list.forEach((p) => { const id = 'k-sb-p-' + p.code; if (S.kk.led.some((e) => e.id === id)) return; S.kk.led.push({ id, t: Date.parse(p.at) || Date.now(), p: p.coins, why: 'Code ' + p.code, k: 'bonus', ref: null }); add += p.coins; });
    if (add && pop) S.kk.pop = (S.kk.pop || 0) + add;
    if (add) commit('club');
  }
  let featC, featT = 0;
  async function featured(force) {
    if (!live() && !Gate.gating()) return dFeat();
    if (!force && featC !== undefined && Date.now() - featT < 5 * 60e3) return featC;
    try { const r = await SBC.rpcAnon('sd_promo_featured'); featC = r && typeof r.code === 'string' && r.coins > 0 ? r : null; featT = Date.now(); } catch (e) { featC = featC || null; }
    return featC;
  }
  const mine = () => { const u = user(); return u && u.sb ? (u.promos || []) : dMine(); };

  /* ---------- vorgemerkter Code aus der Tür ---------- */
  const pending = {
    get() { try { const v = JSON.parse(localStorage.getItem(PROMO_K) || 'null'); return v && okFmt(v.code) ? v : null; } catch (e) { return null; } },
    set(v) { try { if (v) localStorage.setItem(PROMO_K, JSON.stringify({ code: v.code, coins: v.coins, label: v.label || '', channel: v.channel || 'all' })); else localStorage.removeItem(PROMO_K); } catch (e) { /* ohne Speicher: kein Vormerken */ } }
  };

  /* ---------- Oberfläche ---------- */
  const coinI = () => capSVG('pr-coin');
  /* Kasten in der Tür (beide Schritte) */
  function gateBox(where) {
    const p = pending.get(), f = featC;
    if (p) return `<div class="pr-box ok" data-pr-where="${where}"><span class="pr-ok">${coinI()}<span><b>+${p.coins} Coins mit ${esc(p.code)}</b><small>${p.channel === 'app' ? 'Löst du nach der Anmeldung unter „Ich“ ein.' : 'Kommen nach Schritt 2 automatisch dazu.'}</small></span></span><button type="button" class="pr-x" data-pr-clear aria-label="Code ${esc(p.code)} entfernen">${ICON.x}</button></div>`;
    return `<div class="pr-box" data-pr-where="${where}">
      ${f ? `<button type="button" class="pr-feat" data-pr-feat="${esc(f.code)}"><span class="pr-feat-ic">${coinI()}</span><span><small>${esc(f.label || 'Aktueller Code')}</small><b>${esc(f.code)} · +${f.coins} Coins</b></span><em>Übernehmen</em></button>` : ''}
      <details class="pr-more"${f ? '' : ''}><summary>${ICON.tag}Promocode eingeben</summary>
        <form class="pr-form" data-pr-form="auth" novalidate><label class="sr" for="prIn${where}">Promocode</label><input id="prIn${where}" class="pr-in" name="code" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="z. B. INSTA50" enterkeyhint="done"><button class="btn btn-sm pr-go" type="submit"><span>Prüfen</span></button></form>
      </details>
      <p class="pr-msg" role="status"></p>
    </div>`;
  }
  function paintGate() { $$('#dlgAuth [data-pr-slot]').forEach((el) => { el.innerHTML = gateBox(el.dataset.prSlot); }); }
  /* Karte im Kundenkonto */
  function card() {
    const u = user(), my = mine(), f = featC === undefined ? (live() ? null : dFeat()) : (live() ? featC : dFeat()), got = f && my.some((x) => x.code === f.code);
    return `<section class="card me-promo" id="mePromo" aria-labelledby="hPromo"><h2 id="hPromo">${ICON.tag}Promocode</h2>
      ${f && !got ? `<button type="button" class="pr-feat pr-feat-xl" data-pr-feat="${esc(f.code)}" data-pr-src="app"><span class="pr-feat-ic">${coinI()}</span><span><small>${esc(f.label || 'Aktueller Code')}</small><b>${esc(f.code)}</b><i>+${f.coins} Coins</i></span><em>Einlösen</em></button>` : ''}
      <form class="pr-form" data-pr-form="app" novalidate><label class="sr" for="prInMe">Promocode</label><input id="prInMe" class="pr-in" name="code" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Code eingeben" enterkeyhint="go"><button class="btn btn-p btn-sm pr-go" type="submit"><span>Einlösen</span></button></form>
      <p class="pr-msg" role="status"></p>
      ${my.length ? `<ul class="pr-list">${my.slice().reverse().map((x) => `<li>${coinI()}<b>${esc(x.code)}</b><span>+${x.coins} Coins</span><small>${new Date(x.at).toLocaleDateString('de-DE')}</small></li>`).join('')}</ul>` : ''}
      ${u && u.sb ? '' : '<p class="pr-demo">Vorführmodus: Codes und Coins gelten nur auf diesem Gerät.</p>'}
    </section>`;
  }
  function paintCard() { const el = $('#mePromo'); if (el) el.outerHTML = card(); }
  function msg(box, t, ok) { const m = box && $('.pr-msg', box); if (m) { m.textContent = t; m.classList.toggle('ok', !!ok); } }
  function busy(b, on) { if (!b) return; b.disabled = on; b.setAttribute('aria-busy', String(on)); }
  /* kleiner Coin-Sprung vom Knopf zur Navigation */
  function fly(from) {
    const nav = $('#kkBtn'); if (!from || !nav || RM() || !document.body.animate) return;
    const a = from.getBoundingClientRect(), b = nav.getBoundingClientRect();
    for (let i = 0; i < 6; i++) {
      const e = document.createElement('span'); e.className = 'pr-fly'; e.innerHTML = capSVG(); document.body.appendChild(e);
      const x0 = a.left + a.width / 2 - 14, y0 = a.top + a.height / 2 - 14, dx = b.left + b.width / 2 - 14 - x0, dy = b.top + b.height / 2 - 14 - y0, s = (Math.random() - .5) * 140;
      e.animate([{ transform: `translate3d(${x0}px,${y0}px,0) scale(.4)`, opacity: 0 }, { transform: `translate3d(${x0 + dx * .3 + s}px,${y0 + dy * .1 - 90}px,0) scale(1.1) rotateY(180deg)`, opacity: 1, offset: .35 }, { transform: `translate3d(${x0 + dx}px,${y0 + dy}px,0) scale(.5) rotateY(540deg)`, opacity: .9 }],
        { duration: 820 + i * 60, delay: i * 55, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'both' }).onfinish = () => e.remove();
    }
  }
  async function submit(form, codeOverride) {
    const src = form ? form.dataset.prForm : 'app', box = form ? form.closest('.pr-box, .me-promo') : $('#mePromo'), inp = form && $('.pr-in', form), btn = form && $('.pr-go', form);
    const code = norm(codeOverride || (inp && inp.value));
    if (inp) inp.value = code;
    if (!okFmt(code)) { msg(box, why('format')); if (inp) { shake(inp); inp.focus(); } return; }
    busy(btn, true); msg(box, '');
    if (src === 'auth') {
      const r = await check(code); busy(btn, false);
      if (!r || !r.ok) { msg(box, why(r && r.reason)); if (inp) shake(inp); buzz([16, 40, 16]); return; }
      pending.set(r); buzz(12); paintGate();
      return;
    }
    const r = await redeem(code, 'app'); busy(btn, false);
    if (!r || !r.ok) { msg(box, why(r && r.reason)); if (inp) shake(inp); buzz([16, 40, 16]); return; }
    buzz([10, 30, 10]); fly(btn || box);
    if (live()) { const u = user(); if (u) { u.promos = (u.promos || []).concat([{ code: r.code, coins: r.coins, at: new Date().toISOString() }]); save(); } }
    else { S.kk.pop = (S.kk.pop || 0) + r.coins; commit('club'); }
    renderKKNav(); paintCard();
    const nb = $('#mePromo'); msg(nb, '✓ +' + r.coins + ' Coins mit ' + r.code + (r.label ? ' · ' + r.label : '') + '. Liegen auf deiner Karte.', true);
    toast('+' + r.coins + ' Coins · Code ' + r.code, 'star');
  }
  /* nach der bestätigten Nummer: vorgemerkten Code einlösen */
  async function redeemPending() {
    const p = pending.get(); if (!p) return null;
    if (p.channel === 'app') return null;          // bleibt vorgemerkt, Hinweis im Konto
    const r = await redeem(p.code, 'auth');
    if (r && (r.ok || ['unknown', 'expired', 'used_up', 'already', 'inactive', 'new_only'].includes(r.reason))) pending.set(null);
    return r;
  }
  function wire() {
    document.addEventListener('submit', (e) => { const f = e.target.closest && e.target.closest('form[data-pr-form]'); if (!f) return; e.preventDefault(); submit(f); });
    document.addEventListener('click', (e) => {
      const t = e.target.closest && e.target.closest('[data-pr-feat], [data-pr-clear]'); if (!t) return;
      if (t.hasAttribute('data-pr-clear')) { pending.set(null); paintGate(); const i = $('#dlgAuth .pr-more'); if (i) { i.open = true; const x = $('.pr-in', i); if (x) x.focus(); } return; }
      const src = t.dataset.prSrc || 'auth', form = src === 'app' ? $('#mePromo form[data-pr-form]') : t.closest('.pr-box') && $('form[data-pr-form]', t.closest('.pr-box'));
      if (form) { $('.pr-in', form).value = t.dataset.prFeat; submit(form, t.dataset.prFeat); }
    });
    document.addEventListener('input', (e) => { if (e.target.classList && e.target.classList.contains('pr-in')) { const v = norm(e.target.value); if (v !== e.target.value) e.target.value = v; const b = e.target.closest('.pr-box, .me-promo'); if (b) msg(b, ''); } });
    /* hervorgehobenen Code früh holen (Tür und Konto), danach Kästen auffrischen */
    ric(() => featured().then(() => { paintGate(); paintCard(); }));
  }
  return { norm, check, redeem, redeemPending, mirror, featured, pending, card, paintCard, paintGate, wire, why, demo, dState, seed, live };
})();
