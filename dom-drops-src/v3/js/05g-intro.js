/* ==========================================================================
   EINFÜHRUNGSBONUS · die ersten 10 mit bestätigter Nummer bekommen +50 Coins extra
   Vergabe nur auf dem Server (sd_claim_phone_bonus, atomar). Hier: Zähler in der Tür
   (sd_intro_left, öffentlich), Gründer-Abzeichen im Konto. Keine Zahl wird erfunden:
   ohne Serverantwort bleibt der Zähler unsichtbar.
   ========================================================================== */
const Intro = (() => {
  let st = null, at = 0, ld = null;
  async function load(force) {
    if (!force && st && Date.now() - at < 60e3) return st;
    if (ld) return ld;
    ld = SBC.rpcAnon('sd_intro_left').then((r) => { st = r && typeof r.slots === 'number' ? r : null; at = Date.now(); return st; }, () => st).finally(() => { ld = null; });
    return ld;
  }
  const dots = (n, t) => Array.from({ length: Math.min(n, 20) }, (_, i) => `<i class="${i < t ? 'x' : ''}" style="--i:${i}"></i>`).join('');
  function html() {
    if (!st || !st.active || !st.slots) return '';
    const left = Math.max(0, st.left | 0), taken = st.slots - left;
    if (!left) return `<div class="gt-intro gone" role="note"><span class="gt-intro-d" aria-hidden="true">${dots(st.slots, st.slots)}</span><span><b>Einführungsbonus vergeben</b><small>Alle ${st.slots} Plätze sind weg – die 100 Start-Coins gibt’s weiterhin.</small></span></div>`;
    return `<div class="gt-intro${left <= 3 ? ' hot' : ''}" role="note" aria-label="Einführungsbonus: plus ${st.coins} Coins für die ersten ${st.slots}, noch ${left} Plätze frei">
      <span class="gt-intro-k">Nur die ersten ${st.slots}</span>
      <span class="gt-intro-m"><b>+${st.coins} Coins extra</b><em>noch ${left} ${left === 1 ? 'Platz' : 'Plätze'}</em></span>
      <span class="gt-intro-d" aria-hidden="true">${dots(st.slots, taken)}</span></div>`;
  }
  function paint() { $$('#dlgAuth [data-intro]').forEach((el) => { const h = html(); if (el.innerHTML !== h) el.innerHTML = h; }); }
  const refresh = () => load(true).then(paint);
  /* lokaler Spiegel des Server-Bonus (wie Startbonus und Codes) */
  function mirror(m) {
    if (!m || !m.intro || !S.kk || S.kk.led.some((e) => e.id === 'k-sb-intro')) return;
    S.kk.led.push({ id: 'k-sb-intro', t: Date.parse(m.intro.at) || Date.now(), p: m.intro.coins, why: 'Einführungsbonus · Platz ' + m.intro.slot, k: 'bonus', ref: null });
  }
  const badge = () => { const u = user(); return u && u.sb && u.intro ? `<span class="me-founder" title="Einer der ersten ${esc(String(u.introSlots || 10))} im Club">${ICON.crown}Gründer #${u.intro.slot}</span>` : ''; };
  return { load, paint, refresh, mirror, badge, get state() { return st; } };
})();
