/* ==========================================================================
   SÖMMERDA DRINKS · gemeinsame UI-Bausteine (Kunde & Team)
   ========================================================================== */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const eur = (c) => (c / 100).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' });
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const int = (v, d = 0) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? n : d; };
const plural = (n, a, b) => n + ' ' + (n === 1 ? a : b);
const ic = (n) => ICON[n] || '';
function icons(root = document) { $$('[data-i]', root).forEach((el) => { if (el.dataset.iDone) return; const x = ICON[el.dataset.i]; if (!x) return; el.dataset.iDone = 1; el.insertAdjacentHTML('afterbegin', x); }); }
Object.assign(ICON, {
  mail: I('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6l8.5 7 8.5-7"/>'),
  phone: I('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),
  shield: I('<path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>'),
  download: I('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
  pause: I('<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>'),
  vote: I('<path d="M4 13l4 4 12-12"/><path d="M4 20h16"/>'),
  door: I('<path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M4 21h16"/><circle cx="14.5" cy="12" r=".8"/>'),
  q: I('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17v.3"/>'),
  sad: I('<circle cx="12" cy="12" r="9"/><path d="M8.5 16c1.8-1.6 5.2-1.6 7 0M9 10h.01M15 10h.01"/>')
});

/* Münze mit dem Stern aus dem Logo · dunkler Rand, schmale helle Kante, Prägung */
const COIN = (cls = '') => `<svg class="coin ${cls}" viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="cg" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFF3A8"/><stop offset=".55" stop-color="#FFD43B"/><stop offset="1" stop-color="#E9A70F"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="#3A1406"/><circle cx="32" cy="32" r="27.5" fill="url(#cg)"/><circle cx="32" cy="32" r="27.5" fill="none" stroke="#FFF8D6" stroke-width="1.2" opacity=".9"/><circle cx="32" cy="32" r="21" fill="none" stroke="#C47E08" stroke-width="1.4" stroke-dasharray="2 2.6" opacity=".8"/><path d="M32 15.5l4.6 9.8 10.6 1.2-7.9 7.2 2.2 10.5L32 38.8l-9.5 5.4 2.2-10.5-7.9-7.2 10.6-1.2z" fill="#FFE877" stroke="#8A4A05" stroke-width="2" stroke-linejoin="round"/><path d="M32 18.5l3.5 7.6" stroke="#FFFBE0" stroke-width="1.4" stroke-linecap="round" opacity=".8"/></svg>`;
const LOGO = `<span class="lg-w">SÖMMERDA</span><svg class="lg-s" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.7 6.2 20l1.4-6.4L2.7 9.2l6.5-.7z" fill="#FFDA52" stroke="#241435" stroke-width="1.6" stroke-linejoin="round"/></svg><span class="lg-d">DRINKS</span>`;

/* Toast · eine ruhige Statusmeldung, optional mit Aktion.
   Als Popover in der obersten Ebene: liegt über offenen Dialogen und wird von deren Neuzeichnen nicht gelöscht. */
let tT = 0, tH = 0, tFn = null;
const POP = typeof HTMLElement !== 'undefined' && Object.prototype.hasOwnProperty.call(HTMLElement.prototype, 'popover');
function toastEl() {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
  if (POP && !t.hasAttribute('popover')) t.setAttribute('popover', 'manual');
  return t;
}
function toast(msg, ic = 'check', act) {
  const t = toastEl(); clearTimeout(tT); clearTimeout(tH);
  if (POP) { if (t.parentNode !== document.body) document.body.appendChild(t); try { if (t.matches(':popover-open')) t.hidePopover(); t.showPopover(); } catch (e) { /* */ } }
  else { const top = [...document.querySelectorAll('dialog[open]')].filter((d) => d.matches(':modal')).pop(); if (t.parentNode !== (top || document.body)) (top || document.body).appendChild(t); }
  t.innerHTML = (ICON[ic] || '') + '<span>' + esc(msg) + '</span>' + (act ? '<button type="button" class="t-act">' + esc(act.label) + '</button>' : '');
  tFn = act ? act.fn : null;
  t.classList.remove('on'); void t.offsetWidth; t.classList.add('on');
  tT = setTimeout(() => { t.classList.remove('on'); if (POP) tH = setTimeout(() => { try { t.hidePopover(); } catch (e) { /* */ } }, 300); }, act ? 5000 : 2600);
}
document.addEventListener('click', (e) => { if (e.target.closest('#toast .t-act') && tFn) { const f = tFn; tFn = null; $('#toast').classList.remove('on'); f(); } });
const live = (m) => { const l = $('#live'); if (!l) return; l.textContent = ''; setTimeout(() => (l.textContent = m), 40); };

/* Dialoge · Browser-Zurück schließt zuerst das oberste Fenster */
const Dlg = (() => {
  const stack = [];
  function open(d, opts = {}) {
    if (typeof d === 'string') d = $(d);
    if (!d || d.open) return d;
    if (opts.replace && stack.length) {
      const top = stack.pop(); d._ret = top._ret; d._nohist = top._nohist; top._ret = null; top.close();
      d.showModal(); stack.push(d);
    } else {
      d.showModal(); stack.push(d); d._ret = opts.ret || document.activeElement;
      if (opts.hist !== false) history.pushState({ dlg: stack.length }, '');
      else d._nohist = true;
    }
    if (!RM()) d.animate(d.classList.contains('sheet') ? [{ transform: 'translateY(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }] : [{ transform: 'scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.22,1,.36,1)' });
    const f = d.querySelector('[autofocus]') || d.querySelector('.dlg-x'); if (f) f.focus({ preventScroll: true });
    return d;
  }
  function shut(d) {
    const i = stack.indexOf(d); if (i < 0) return; stack.splice(i, 1);
    const fin = () => { d.close(); if (d._ret && d._ret.isConnected) d._ret.focus({ preventScroll: true }); if (d._onclose) d._onclose(); };
    if (RM()) fin(); else d.animate([{ opacity: 1 }, { opacity: 0, transform: d.classList.contains('sheet') ? 'translateY(18px)' : 'scale(.97)' }], { duration: 160, easing: 'ease-in' }).onfinish = fin;
  }
  function close(d) { d = d || stack[stack.length - 1]; if (!d) return; if (d._nohist) { d._nohist = false; shut(d); return; } if (stack[stack.length - 1] === d && history.state && history.state.dlg) history.back(); else shut(d); }
  window.addEventListener('popstate', (e) => { if (stack.length && !(e.state && e.state.dlg >= stack.length)) { shut(stack[stack.length - 1]); e.stopImmediatePropagation(); } }, true);
  document.addEventListener('cancel', (e) => { if (e.target.tagName === 'DIALOG') { e.preventDefault(); close(e.target); } }, true);
  document.addEventListener('click', (e) => { const x = e.target.closest('[data-close]'); if (x) { close(x.closest('dialog')); return; } if (e.target.tagName === 'DIALOG' && e.target.open && e.target.classList.contains('sheet')) { const r = e.target.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) close(e.target); } });
  /* Sperren: alle Fenster sofort schließen, ohne Rückkehr-Fokus */
  function reset() { while (stack.length) { const d = stack.pop(); d._onclose = null; d._ret = null; d.close(); } }
  return { open, close, reset, get top() { return stack[stack.length - 1]; }, get any() { return stack.length > 0; } };
})();
/* Rückfrage · gibt Promise<Wert|null> · Schließen = null */
function askDlg(title, text, opts) {
  const d = $('#dlgCfm');
  d.innerHTML = `<div class="cfm-in"><h3 id="cfmH">${esc(title)}</h3><p>${text}</p><div class="cfm-b">${opts.slice().reverse().map((o, i) => `<button class="btn ${o.cls || 'btn-g'}" type="button" data-v="${i}"${o === (opts[0].cls === 'btn-r' ? opts[opts.length - 1] : opts[0]) ? ' autofocus' : ''}>${esc(o.label)}</button>`).join('')}</div></div>`;
  d.setAttribute('aria-labelledby', 'cfmH');
  const rev = opts.slice().reverse();
  return new Promise((res) => {
    let v = null; d._onclose = () => { d._onclose = null; res(v); };
    d.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => { const o = rev[+b.dataset.v]; v = o.v || null; Dlg.close(d); }));
    Dlg.open(d);
  });
}
const confirmDlg = (title, text, yes = 'Ja', no = 'Abbrechen', danger = false) => askDlg(title, text, [{ v: 1, label: yes, cls: danger ? 'btn-r' : 'btn-p' }, { v: 0, label: no }]).then((v) => !!v);
/* Doppeltippen sofort verhindern, Zustände „wird geprüft / erfolgreich / Fehler“ */
async function busy(btn, fn, txt = 'Wird geprüft …') {
  if (!btn || btn.dataset.busy) return; btn.dataset.busy = '1'; const html = btn.innerHTML, w = btn.offsetWidth;
  btn.style.minWidth = w + 'px'; btn.setAttribute('aria-busy', 'true'); btn.classList.add('is-busy'); btn.innerHTML = '<span class="spin" aria-hidden="true"></span>' + esc(txt);
  try { const r = await fn(); btn.classList.remove('is-busy'); if (r !== false) { btn.classList.add('is-ok'); } return r; }
  finally { setTimeout(() => { if (!btn.isConnected) return; btn.innerHTML = html; btn.classList.remove('is-busy', 'is-ok'); btn.removeAttribute('aria-busy'); btn.style.minWidth = ''; delete btn.dataset.busy; }, 420); }
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/* goldene Partikel · höchstens acht, 550 ms */
function sparkle(el, n = 8) {
  if (RM() || !el) return; const r = el.getBoundingClientRect(), host = document.body;
  for (let i = 0; i < Math.min(8, n); i++) {
    const s = document.createElement('i'); s.className = 'spark'; s.style.left = r.left + r.width / 2 + 'px'; s.style.top = r.top + r.height / 2 + 'px'; host.appendChild(s);
    const a = (i / n) * Math.PI * 2 + Math.random() * .5, dist = 34 + Math.random() * 26;
    s.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: `translate(${Math.cos(a) * dist - 5}px,${Math.sin(a) * dist - 5}px) scale(1) rotate(${a}rad)`, opacity: 0 }], { duration: 550, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => s.remove();
  }
}
/* Zahl ohne Breitenwechsel aktualisieren */
function tween(el, to, fmt, ms = 380) {
  if (!el) return; const from = el._v ?? to; el._v = to; cancelAnimationFrame(el._raf);
  if (RM() || from === to) { el.textContent = fmt(to); return; }
  const t0 = performance.now(); const st = (t) => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(Math.round(from + (to - from) * e)); if (k < 1) el._raf = requestAnimationFrame(st); }; el._raf = requestAnimationFrame(st);
}
/* Speicher: gemeinsamer Datenbestand (Kunde ↔ Team) */
const STORE_KEY = 'sd.db.v1';
const LS = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }, del: (k) => { try { localStorage.removeItem(k); } catch (e) { /* */ } } };
const C = SDCore(SD_CONFIG, CATALOG, { load: () => LS.get(STORE_KEY), save: (s) => { if (!LS.set(STORE_KEY, s)) toast('Speichern im Browser blockiert – Daten gehen beim Schließen verloren.', 'alert'); } });
const T = C.time;
const ARTC = {};
const artSvg = (p) => ARTC[p.id] || (ARTC[p.id] = ART.product(p, { plain: true }));
const bundleArt = (b) => `<span class="b-art">${b.items.slice(0, 3).map((id, i) => `<span class="b-i b-i${i}">${artSvg(C.item(id))}</span>`).join('')}</span>`;
const dateTime = (ts) => T.dateL(ts) + ' ' + T.hm(ts);
const agoL = (ts) => { const d = T.dayDiff(T.dayKey(ts), T.dayKey(C.now())); return d === 0 ? 'heute' : d === 1 ? 'gestern' : 'vor ' + d + ' Tagen'; };
