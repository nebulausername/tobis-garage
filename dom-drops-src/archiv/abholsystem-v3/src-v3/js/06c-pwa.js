/* ==========================================================================
   APP AUF DEN STARTBILDSCHIRM (PWA)
   Android/Chrome/Edge/Samsung: echter Installations-Dialog des Browsers.
   iPhone/iPad: Apple erlaubt keinen Knopf dafür, deshalb eine kurze Anleitung.
   ========================================================================== */
const PWA = (() => {
  let ev = null;
  const app = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const ios = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const state = () => (app() ? 'app' : ev ? 'prompt' : ios() ? 'ios' : 'manual');
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ev = e; refresh(); });
  addEventListener('appinstalled', () => { ev = null; S.ui.pwaHide = true; save(); refresh(); toast('Sömmerda Drinks ist jetzt auf deinem Startbildschirm.', 'check'); });
  function refresh() { if (typeof renderHomeMore === 'function') renderHomeMore(); const b = $('[data-pwa-row]'); if (b) b.outerHTML = row(); }
  function reg() {
    if (!('serviceWorker' in navigator) || !(location.protocol === 'https:' || location.hostname === 'localhost')) return;
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).then(() => {
      /* Als App: Ladebildschirm dieser Version vorhalten, damit er beim nächsten Start auch offline erscheint (nur App-Nutzer laden ihn) */
      if (app() && window.__splUrl) setTimeout(() => fetch(window.__splUrl).catch(() => {}), 4000);
    }).catch(() => {});
  }
  /* Service Worker liefert die Startseite aus dem Zwischenspeicher und prüft im Hintergrund:
     ist eine neuere Version online, meldet er „sd-update“ → Hinweis mit „Neu laden“.
     startMessages() früh, damit eine frühe Meldung nicht verloren geht. */
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', (e) => { if (e.data && e.data.t === 'sd-update') setTimeout(() => toast('Neue Version verfügbar', 'refresh', { label: 'Neu laden', fn: () => location.reload() }), 800); });
    try { navigator.serviceWorker.startMessages(); } catch (e) { /* ältere Browser */ }
  }
  const SHARE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
  async function install() {
    const s = state();
    if (s === 'app') return toast('Du nutzt Sömmerda Drinks schon als App.', 'check');
    if (s === 'prompt') { const e = ev; ev = null; e.prompt(); try { const r = await e.userChoice; if (r.outcome !== 'accepted') toast('Kein Problem. Du findest „Als App installieren“ jederzeit im Profil.', 'info'); } catch (x) {} refresh(); return; }
    const steps = s === 'ios'
      ? `<ol class="pwa-steps"><li><b>Tippe auf „Teilen“</b> ${SHARE} unten in Safari (auf dem iPad oben rechts).</li><li>Scrolle und wähle <b>„Zum Home-Bildschirm“</b>.</li><li>Tippe oben rechts auf <b>„Hinzufügen“</b>. Fertig.</li></ol><p class="pwa-note">Klappt in Safari. In anderen Browsern auf dem iPhone: Seite zuerst in Safari öffnen.</p>`
      : `<ol class="pwa-steps"><li>Öffne das <b>Browser-Menü</b> (⋮ oder ≡).</li><li>Wähle <b>„App installieren“</b> oder <b>„Zum Startbildschirm hinzufügen“</b>.</li><li>Bestätigen. Das Sömmerda-Drinks-Logo liegt dann bei deinen Apps.</li></ol><p class="pwa-note">Chrome, Edge und Samsung Internet zeigen meist direkt einen Installieren-Knopf.</p>`;
    confirmDlg({ title: 'Sömmerda Drinks als App', html: `<div class="pwa-head"><img src="/app-icons/icon-192.png" width="64" height="64" alt=""><p>Mit Logo auf deinem Startbildschirm, startet im Vollbild mit Winter-Ladebildschirm.</p></div>${steps}`, actions: [{ k: 'ok', label: 'Alles klar', cls: 'btn-p' }] });
  }
  /* Profil-Zeile */
  function row() {
    const s = state();
    return `<div class="mrow2" data-pwa-row><i>${ICON.bag}</i><span><b>${s === 'app' ? 'Läuft als App' : 'Als App installieren'}</b><small>${s === 'app' ? 'Sömmerda Drinks ist auf deinem Startbildschirm.' : 'Logo auf den Startbildschirm, ohne App Store'}</small></span>${s === 'app' ? `<span class="pwa-ok">${ICON.check}</span>` : '<button class="btn btn-sm btn-y" type="button" data-pwa>Installieren</button>'}</div>`;
  }
  /* Karte auf der Startseite (ausblendbar, nie in der installierten App) */
  function card() {
    if (app() || S.ui.pwaHide) return '';
    return `<div class="pwa-card"><button type="button" class="pwa-main" data-pwa><img src="/app-icons/icon-192.png" width="52" height="52" alt="" loading="lazy"><span><span class="eb">❄ Neu · Winter-Edition</span><b>Sömmerda Drinks als App</b><small>${state() === 'ios' ? 'Teilen → „Zum Home-Bildschirm“' : 'Aufs Handy holen, mit Logo bei deinen Apps'}</small></span><em>Installieren</em></button><button type="button" class="pwa-x" data-pwa-hide aria-label="Hinweis ausblenden">${ICON.x}</button></div>`;
  }
  return { state, install, reg, row, card, app };
})();
