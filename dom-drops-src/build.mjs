import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import * as acorn from 'acorn';
import * as eslintScope from 'eslint-scope';
const D = new URL('.', import.meta.url).pathname;
const r = (p) => readFileSync(D + p, 'utf8');
const b64 = (p) => readFileSync(p).toString('base64');
const anton = b64(D + 'fonts/anton-sub3.woff2');
const inter = b64(D + 'fonts/bricolage-sub2.woff2');
const lilita = b64(D + 'fonts/lilita-sub.woff2');
const fonts = `@font-face{font-family:'Anton';src:url(data:font/woff2;base64,${anton}) format('woff2');font-weight:400;font-style:normal;font-display:block}
@font-face{font-family:'Bricolage';src:url(data:font/woff2;base64,${inter}) format('woff2');font-weight:400 800;font-style:normal;font-display:block}
@font-face{font-family:'Lilita';src:url(data:font/woff2;base64,${lilita}) format('woff2');font-weight:400;font-style:normal;font-display:block}`;
/* W0 · Händlerbereich (nur für den Laden) als eigene Datei /biz.js, lädt erst bei Bedarf (v3/js/05c-bizload.js) */
const BIZ_FILES = ['06-biz.js', '06e-biztouch.js', '06f-bizx.js', '06g-scan.js', '06h-msg.js', '06i-today.js', '06j-funnel.js', '06k-gewinn.js'];
const v3files = readdirSync(D + 'v3/js').filter((f) => f.endsWith('.js')).sort();
const v3js = v3files.filter((f) => !BIZ_FILES.includes(f)).map((f) => r('v3/js/' + f)).join('\n');
const bizSrc0 = BIZ_FILES.map((f) => r('v3/js/' + f)).join('\n');
const snow = r('v3/snow-engine.js');
const pre = ['svg.js', 'data.js', 'qr.js'].map(r).join('\n;\n');
/* Schnittstelle Kern ↔ Händlerteil aus dem Quelltext bestimmen (keine Handliste): welche Kern-Namen liest der
   Händlerteil, welche weist der Kern neu zu (→ Getter), und der Händlerteil darf keine Kern-Namen schreiben */
const scope = (code) => { const ast = acorn.parse(code, { ecmaVersion: 'latest', ranges: true }); const g = eslintScope.analyze(ast, { ecmaVersion: 2022 }).globalScope;
  return { decl: new Set(g.variables.map((v) => v.name)), through: g.through, reassigned: new Set(g.variables.filter((v) => v.references.some((x) => x.isWrite() && !x.init)).map((v) => v.name)) }; };
const SC = scope(pre + '\n' + snow + '\n' + v3js), SB = scope(bizSrc0);
const bizNeed = [...new Set(SB.through.map((x) => x.identifier.name))].filter((n) => SC.decl.has(n)).sort();
const bizWrites = SB.through.filter((x) => x.isWrite() && SC.decl.has(x.identifier.name)).map((x) => x.identifier.name);
if (bizWrites.length) throw new Error('Händlerteil schreibt Kern-Variablen: ' + [...new Set(bizWrites)].join(', '));
const coreNeed = [...new Set(SC.through.map((x) => x.identifier.name))].filter((n) => SB.decl.has(n));
if (coreNeed.length) throw new Error('Kern greift direkt auf Händlerteil zu (über loadBiz()/Biz gehen): ' + coreNeed.join(', '));
for (const n of ['Biz', 'BizX', 'Scan']) if (!SB.decl.has(n)) throw new Error('Händlerteil exportiert ' + n + ' nicht');
const bizLive = bizNeed.filter((n) => SC.reassigned.has(n)), bizFix = bizNeed.filter((n) => !SC.reassigned.has(n));
/* lebende Bindungen (z. B. S) im Händlerteil über __K.<name> lesen */
let bizSrc = bizSrc0;
for (const x of SB.through.filter((x) => bizLive.includes(x.identifier.name)).sort((a, b) => b.identifier.range[0] - a.identifier.range[0])) bizSrc = bizSrc.slice(0, x.identifier.range[0]) + '__K.' + x.identifier.name + bizSrc.slice(x.identifier.range[1]);
const stripJs = (x) => x.replace(/^[ \t]*\/\*[\s\S]*?\*\/[ \t]*\n/gm, '').replace(/^[ \t]+/gm, '');
const terserOpt = { compress: { passes: 2 }, mangle: !process.env.NOMANGLE, format: { comments: false } };
const bizPlaceholderCss = '%%BIZCSS%%';
/* §104 Kennung des Builds: alte, noch offene Seite + neuer Händlerteil → die Seite lädt sich einmal neu, statt mit fehlenden Teilen zu laufen */
const BIZ_SIG = createHash('sha256').update(v3js + bizSrc0).digest('hex').slice(0, 12);
const bizGuard = `if (self.__SD.SIG !== '${BIZ_SIG}') { let g = '${BIZ_SIG}'; try { g = sessionStorage.getItem('sd.bizSig'); sessionStorage.setItem('sd.bizSig', '${BIZ_SIG}'); } catch (e) { /* privat: nicht neu laden */ } if (g !== '${BIZ_SIG}' && navigator.onLine) { const go = () => { location.hash = '#admin'; location.reload(); }; (self.caches ? caches.keys().then((K) => Promise.all(K.filter((k) => k.startsWith('sd-')).map((k) => caches.open(k).then((c) => c.delete('/'))))) : Promise.resolve()).then(go, go); return; } }`;
const bizBundle0 = `(() => {\n'use strict';\n${bizGuard}\nconst __K = self.__SD;\nconst { ${bizFix.join(', ')} } = __K;\n{ const st = document.createElement('style'); st.id = 'bizCss'; st.textContent = ${JSON.stringify(bizPlaceholderCss)}; document.body.append(st); }\n${stripJs(bizSrc)}\n__K.Biz = Biz; __K.BizX = BizX; __K.Scan = Scan; __K.BSIG = '${BIZ_SIG}';\n})();`;
new Function(bizBundle0);
/* Lernseite (v3/how.js) wandert in /late.js: gleiche Schnittstellen-Prüfung wie beim Händlerteil */
const howSrc0 = r('v3/how.js'), SH = scope(howSrc0);
const howNeed = [...new Set(SH.through.map((x) => x.identifier.name))].filter((n) => SC.decl.has(n)).sort();
const howWrites = SH.through.filter((x) => x.isWrite() && SC.decl.has(x.identifier.name)).map((x) => x.identifier.name);
if (howWrites.length) throw new Error('Lernseite schreibt Kern-Variablen: ' + [...new Set(howWrites)].join(', '));
const howCore = [...new Set(SC.through.map((x) => x.identifier.name))].filter((n) => SH.decl.has(n));
if (howCore.length) throw new Error('Kern greift direkt auf die Lernseite zu (über HowX gehen): ' + howCore.join(', '));
for (const n of ['howOpen', 'howTo', 'howQuiz']) if (!SH.decl.has(n)) throw new Error('Lernseite exportiert ' + n + ' nicht');
const howLive = howNeed.filter((n) => SC.reassigned.has(n)), howFix = howNeed.filter((n) => !SC.reassigned.has(n));
let howSrc = howSrc0;
for (const x of SH.through.filter((x) => howLive.includes(x.identifier.name)).sort((a, b) => b.identifier.range[0] - a.identifier.range[0])) howSrc = howSrc.slice(0, x.identifier.range[0]) + '__K.' + x.identifier.name + howSrc.slice(x.identifier.range[1]);
const howBundle0 = `(() => {\n'use strict';\nif (!self.__SDH) return;\nconst __K = self.__SDH();\nconst { ${howFix.join(', ')} } = __K;\n${stripJs(howSrc)}\nself.__SDH_X = { open: howOpen, to: howTo, quiz: howQuiz, faq: faqOpen };\n})();`;
new Function(howBundle0);
const howScopeSrc = `const howScope = () => ({ ${howLive.map((n) => `get ${n}() { return ${n}; }`).concat(howFix).join(', ')} });\n`;
const js0 = (bizSrcUrl) => pre + '\n;(() => {\n\'use strict\';\n' + `const BIZ_SRC = ${JSON.stringify(bizSrcUrl)};\nconst BIZ_SIG = '${BIZ_SIG}';\nconst SCAN_SRC = ${JSON.stringify(SCAN_URL)};\nconst bizScope = () => ({ ${bizLive.map((n) => `get ${n}() { return ${n}; }`).concat(bizFix).join(', ')} });\n` + howScopeSrc + snow + '\n' + v3js + '\nself.__SDH = howScope;\n})();';
/* Worker für den Winterzauber-Schnee (OffscreenCanvas) – gleiche Engine wie der Fallback in der App */
const worker = `/* DEIN CANDYSHOP · Schnee-Worker (generiert von dom-drops-src/build.mjs aus v3/snow-engine.js) */
'use strict';
${snow}
let E = null;
const raf = self.requestAnimationFrame ? (f) => self.requestAnimationFrame(f) : (f) => setTimeout(() => f(performance.now()), 16);
self.onmessage = (e) => {
  const m = e.data || {};
  if (m.t === 'init') { E = snowEngine(m.cv, (n) => new OffscreenCanvas(n, n), raf); E.size(...m.a); return; }
  if (E && typeof E[m.t] === 'function') E[m.t](...(m.a || []));
};
`;
/* Ladebildschirm: Schneekugel-Engine – im Worker (/spl.js) und als Fallback inline im Splash */
const splEng = r('v3/spl-engine.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s+/gm, '').replace(/\n+/g, '\n')
  /* Leerzeichen um Operatoren weg (die Engine enthält keine Regex-Literale und kein „a - -b“; siehe Prüfung) */
  .replace(/ *([=+\-*/<>(){}\[\],;:?&|!%]) */g, '$1');
if (/[-+][-+]/.test(splEng.replace(/\+\+|--/g, ''))) throw new Error('Splash-Engine: unsichere Operatorfolge nach Verkleinerung');
new Function(splEng);
const splWorker = `/* DEIN CANDYSHOP · Ladebildschirm-Worker (generiert von dom-drops-src/build.mjs aus v3/spl-engine.js) */
'use strict';
${splEng}
var E = null, raf = self.requestAnimationFrame ? function (f) { self.requestAnimationFrame(f); } : function (f) { setTimeout(f, 16); };
self.onmessage = function (e) {
  var m = e.data || {};
  if (m.t === 'init') {
    E = splEngine(m.bg, m.inn, function (n) { return new OffscreenCanvas(n, n); }, raf, m.o); E.size.apply(null, m.a); E.start();
    raf(function () { raf(function () { self.postMessage({ t: 'up' }); }); });
    if (m.st) setInterval(function () { self.postMessage({ t: 'st', a: E.stats() }); }, 500);
    return;
  }
  if (E && typeof E[m.t] === 'function') E[m.t].apply(null, m.a || []);
};
`;
const miniCss = (x) => x.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').replace(/\s*([{};])\s*/g, '$1').replace(/\n+/g, '');
const splash = r('v3/splash.html').replace(/<style>([\s\S]*?)<\/style>/, (m, c) => '<style>' + miniCss(c) + '</style>').replace(/<script>([\s\S]*?)<\/script>/, (m, c) => '<script>' + c.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s+/gm, '') + '</script>').replace(/^\s+/gm, '').replace('%%SPLENGINE%%', () => splEng);
if (/<\/script/i.test(splEng)) throw new Error('script close tag in splash engine');
/* Ladebildschirm ausgelagert: /spl-ui.js (Prüfsumme in der Adresse) schreibt Stil, Markup und Skript per document.write.
   index.html enthält nur einen Starter: Er lädt die Datei einmal je Sitzung – in der installierten App und auf der Website –
   oder mit ?splash. Nicht im Browser bei Händler-Links (#admin), Suchmaschinen und Datensparen. window.__splOn entscheidet auch für splash.html. */
const splUi = `/* DEIN CANDYSHOP · Ladebildschirm (generiert von dom-drops-src/build.mjs aus v3/splash.html; lädt nur beim App-Start) */\ndocument.write(${JSON.stringify(splash)});\n`;
new Function(splUi.replace('document.write', 'String'));
const SPLUI_URL = '/spl-ui.js?v=' + createHash('sha256').update(splUi).digest('hex').slice(0, 10);
/* §96: Ladebildschirm direkt im Dokument statt per eigener Anfrage – auf dem Handy-Netz erscheint er so eine Runde (≈ 0,3–0,5 s) früher.
   Der Text steht nur als String im Starter und wird nur bei window.__splOn geschrieben; spl-ui.js bleibt für ältere, zwischengespeicherte Seiten. */
const splInline = JSON.stringify(splash).replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
if (/<\/script/i.test(splInline)) throw new Error('Splash: schließendes script-Tag im Starter');
const splStub = `<script>window.__splUrl='';window.__sdReady=function(){};window.__splAfter=function(f){f()};(function(){var a=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true,s=false;try{s=sessionStorage.getItem('sd.spl')==='1'}catch(e){}var w=a||!(/^#\\/?admin/.test(location.hash)||/bot|crawl|spider|slurp|lighthouse/i.test(navigator.userAgent)||(navigator.connection&&navigator.connection.saveData));if(window.__splOn=/[?&]splash\\b/.test(location.search)||(w&&!s))document.write('<style id="splPre">body{background:#220E18!important}</style>'+${splInline})})()</script>`;
const cssMain = ['v3/base.css', 'v3/components.css', 'v3/app.css'].map(r).join('\n'), cssBiz = r('v3/biz.css');
const cssSrc = cssMain + '\n' + cssBiz; /* Wächter prüft beide */
/* vorsichtige Verkleinerung: Kommentare und Leerraum um { } ; (Strings/URLs bleiben unberührt, siehe Prüfung) */
/* H1 · Design-System-Wächter: Markenfarben nur über Tokens, genau ein :root-Block mit Farben */
{
  const noCom = cssSrc.replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\([^)]*\)/g, '');
  const roots = noCom.match(/(^|\})\s*:root\s*\{[^}]*--cherry\s*:/g) || [];
  if (roots.length !== 1) throw new Error('Design-System: genau ein :root-Block mit den Farb-Tokens erwartet, gefunden ' + roots.length);
  const body = noCom.replace(/(^|\})\s*:root\s*\{[^}]*--cherry\s*:[^}]*\}/, '$1');
  const PAL = { '#D91E3A': '--cherry', '#A8122A': '--cherry-d', '#FFBDD5': '--pink', '#FFD9E6': '--pink-2', '#6236E8': '--purple', '#4520B8': '--purple-d', '#1B0B33': '--violet-x', '#FFDC45': '--yellow', '#BDF5D0': '--mint', '#1F8F55': '--mint-d', '#220E18': '--ink', '#3A1A2A': '--ink-2', '#FFF8EC': '--cream', '#FFEFD6': '--cream-2', '#2A0F1C': '--nav-bg' };
  const hits = [...body.matchAll(/#[0-9a-f]{6}\b/gi)].map((m) => m[0].toUpperCase()).filter((h) => PAL[h]);
  if (hits.length) throw new Error('Design-System: Markenfarbe direkt im CSS statt Token – ' + [...new Set(hits)].map((h) => h + ' → var(' + PAL[h] + ')').join(', '));
}
const minCss = (cssSrc) => { const css0 = cssSrc.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').replace(/\s*([{};])\s*/g, '$1').replace(/\n+/g, '').replace(/;}/g, '}');
/* H2 · außerhalb von Strings auch Leerraum nach „Eigenschaft:“, nach Kommas und vor !important weg (spart ≈ 0,55 KB gzip) */
const css = css0.split(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/).map((p, i) => (i % 2 ? p : p.replace(/([{;][a-z0-9-]+):\s+/g, '$1:').replace(/,\s+/g, ',').replace(/\s+!important/g, '!important'))).join('');
const urls = (x) => JSON.stringify(x.match(/url\("[^"]*"\)|url\([^"'][^)]*\)/g) || []);
if (urls(cssSrc) !== urls(css)) throw new Error('CSS-Verkleinerung hat eine URL verändert');
return css; };
const cssAll = minCss(cssMain), bizCss = minCss(cssBiz);
/* LCP/TBT · Späte Styles: Regeln, die nur Seiten/Dialoge außerhalb der Startseite treffen (Wand, Challenges, Ich,
   Kronkorken, „So funktioniert’s“, Avatar, Anmeldung, Produktdetail, Feier-Effekte), stehen in einem eigenen <style media="not all">.
   Der Browser parst sie, gleicht sie aber beim ersten Bild nicht ab. lateCss() in der App schaltet sie vor dem ersten Zeichnen
   einer dieser Seiten, beim ersten Antippen/Tastendruck oder im Leerlauf ein. Eine Regel wandert nur, wenn ALLE ihre Selektoren spät sind. */
/* §102 · dazu: Challenges-Bühne (chx), Spieler-Blatt (wkp), Serie (kks), Einlöse-Kacheln (rwt/rwc), Kontakt (ct), Mix Studio (mx), Freunde-Karte (rf, außer der Kachel auf der Startseite) */
const LATE = /^(?:\.(?:wk|wkp|chx|kks|rwt|rwc|ct|mx|rf|kk|me|how|avs|rwfx|auth|pd|vit|mw|ch|ib|faq|tour|tv|ex|pe|cp|crp|pm|fv|sms|pt|ps|fm)-|\.(?:p-kk|p-club|p-me|vit|how|wk-ch|tour|fm)(?![\w-])|#(?:dlgTour)(?![\w-])|#(?:dlgFaq|dlgInbox|dlgHow|dlgAv|dlgAuth|dlgPm|dlgScan|dlgFav|pg-punkte|pg-club|pg-profil|wandBody|kkBody|chBody|meBody)(?![\w-]))/;
const LATE_KEEP = /\.rf-hm(?![\w-])|\.rf-coins|\.wk-pl|\.kk-n(?![\w-])|\.kk-fly|\.nav-cap|\.me-av(?![\w-])/;
function splitLate(src) {
  const crit = [], late = []; let i = 0;
  const block = (from) => { let d = 0, q = ''; for (let k = from; k < src.length; k++) { const ch = src[k]; if (q) { if (ch === '\\') k++; else if (ch === q) q = ''; continue; } if (ch === '"' || ch === "'") q = ch; else if (ch === '{') d++; else if (ch === '}') { d--; if (!d) return k; } } throw new Error('CSS: Klammer fehlt'); };
  const isLate = (sel) => !LATE_KEEP.test(sel) && sel.split(',').every((x) => LATE.test(x.trim()));
  while (i < src.length) {
    const ob = src.indexOf('{', i); if (ob < 0) { crit.push(src.slice(i)); break; }
    const head = src.slice(i, ob), end = block(ob), body = src.slice(ob + 1, end), all = src.slice(i, end + 1);
    if (/^@(?:media|supports)/.test(head)) {
      const inner = splitLate(body);
      if (inner.crit) crit.push(head + '{' + inner.crit + '}'); if (inner.late) late.push(head + '{' + inner.late + '}');
    } else if (head[0] !== '@' && isLate(head)) late.push(all); else crit.push(all);
    i = end + 1;
  }
  return { crit: crit.join(''), late: late.join('') };
}
const { crit: css1, late: late1 } = splitLate(cssAll);
/* §100: @keyframes, die nur späte Regeln benutzen, wandern mit – der Name darf weder in den frühen Regeln noch in Skript/HTML vorkommen */
const kfMove = (() => {
  const L = [], re = /@keyframes ([\w-]+)\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, src = [...css1.matchAll(re)], rest = css1.replace(re, ''), other = ['js', '.'].flatMap((d) => readdirSync(new URL('v3/' + d, import.meta.url)).filter((f) => /\.(js|html)$/.test(f)).map((f) => r('v3/' + d + '/' + f))).join('\n');
  let crit = css1; const has = (t, n) => new RegExp('(?<![\\w-])' + n + '(?![\\w-])').test(t);
  for (const m of src) if (has(late1, m[1]) && !has(rest, m[1]) && !has(other, m[1])) { crit = crit.replace(m[0], ''); L.push(m[0]); }
  return { crit, late: late1 + L.join(''), n: L.length };
})();
const css = kfMove.crit, cssLate = kfMove.late; console.log('Keyframes in die späten Styles verschoben:', kfMove.n);
/* LCP: die späten Styles stehen nicht im Dokument (≈ 46 KB weniger HTML vor dem ersten Bild), sondern in /late.js?v=<Prüfsumme>.
   CSP erlaubt nur Inline-Stile, deshalb schreibt das Skript den Text in den leeren <style id="cssLate">. */
const howOut = (await (await import('terser')).minify(howBundle0, { compress: { passes: 2 }, mangle: !process.env.NOMANGLE, format: { comments: false } })).code;
new Function(howOut);
const lateFile = 'document.getElementById("cssLate").textContent=' + JSON.stringify(cssLate) + ';\n' + howOut + '\n';
const LATE_URL = '/late.js?v=' + createHash('sha256').update(lateFile).digest('hex').slice(0, 10);
console.log('CSS kritisch', (css.length / 1024).toFixed(1) + ' KB · spät', (cssLate.length / 1024).toFixed(1) + ' KB');
/* /biz.js: Händlerteil + biz.css, verkleinert; Name mit Inhalts-Prüfsumme, damit nie eine alte Fassung zur neuen Seite passt */
const { minify } = await import('terser');
const bizOut = (await minify(bizBundle0.replace(JSON.stringify(bizPlaceholderCss), () => JSON.stringify(bizCss)), terserOpt)).code;
new Function(bizOut);
const bizFile = `/* DEIN CANDYSHOP · Händlerbereich (generiert von dom-drops-src/build.mjs, lädt erst bei Bedarf) */\n${bizOut}\n`;
const BIZ_URL = '/biz.js?v=' + createHash('sha256').update(bizFile).digest('hex').slice(0, 10);
/* K0 · Scanner-Kern als eigene Datei: Händler- und Kunden-Scanner laden ihn erst beim Öffnen */
const scanSrc = r('v3/scan-core.js');
if (/\b(S|Biz|ICON|\$)\b\s*[.(]/.test(scanSrc.replace(/\/\*[\s\S]*?\*\//g, '').replace(/'[^']*'/g, ''))) throw new Error('Scanner-Kern darf keine App-Namen nutzen');
const scanFile = `/* DEIN CANDYSHOP · Scanner-Kern (generiert von dom-drops-src/build.mjs aus v3/scan-core.js, lädt erst beim Scannen) */\n${(await minify(scanSrc, terserOpt)).code}\n`;
new Function(scanFile);
const SCAN_URL = '/scan-core.js?v=' + createHash('sha256').update(scanFile).digest('hex').slice(0, 10);
const js = js0(BIZ_URL);
const body = r('v3/body.html').replace('%%DEFS%%', () => r('v3/defs.html')).replace('%%AUTH%%', () => r('v3/auth.html'));
/* Kommentarblöcke, die eine eigene Zeile beginnen, fliegen raus (Quelltext bleibt kommentiert); Syntax wird geprüft */
const jsMin = js.replace(/^[ \t]*\/\*[\s\S]*?\*\/[ \t]*\n/gm, '')
  /* Einrückung am Zeilenanfang weg (spart ≈ 14 KB; in HTML-Vorlagen bedeutungslos, kein pre/pre-wrap im Projekt) */
  .replace(/^[ \t]+/gm, '');
new Function(jsMin);
/* terser: Leerraum weg, lokale Namen kürzen, sichere Komprimierung (2 Durchgänge; W0). Globale Namen bleiben. NOMANGLE=1 → lesbare Namen fürs Profiling */
const jsOut = (await minify(jsMin, terserOpt)).code;
new Function(jsOut);
if (/<\/script/i.test(jsOut)) throw new Error('script close tag in JS');
let html = `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>DEIN CANDYSHOP · Candy, Drinks &amp; Club-Karte</title>
<meta name="description" content="DEIN CANDYSHOP – Candy, Drinks und Snacks aus aller Welt. Kostenlose Club-Karte: Stempel sammeln, Gratis-Snack holen. Demo-Prototyp.">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#FFF8EC">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="DEIN CANDYSHOP">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="application-name" content="DEIN CANDYSHOP">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/app-icons/apple-touch-icon.png?v=cs1">
<link rel="apple-touch-startup-image" media="(device-width:430px) and (device-height:932px) and (-webkit-device-pixel-ratio:3)" href="/app-icons/start/splash-1290x2796.png?v=r1">
<link rel="apple-touch-startup-image" media="(device-width:393px) and (device-height:852px) and (-webkit-device-pixel-ratio:3)" href="/app-icons/start/splash-1179x2556.png?v=r1">
<link rel="apple-touch-startup-image" media="(device-width:402px) and (device-height:874px) and (-webkit-device-pixel-ratio:3)" href="/app-icons/start/splash-1206x2622.png?v=r1">
<link rel="apple-touch-startup-image" media="(device-width:440px) and (device-height:956px) and (-webkit-device-pixel-ratio:3)" href="/app-icons/start/splash-1320x2868.png?v=r1">
<link rel="apple-touch-startup-image" media="(device-width:390px) and (device-height:844px) and (-webkit-device-pixel-ratio:3)" href="/app-icons/start/splash-1170x2532.png?v=r1">
<link rel="apple-touch-startup-image" media="(device-width:428px) and (device-height:926px) and (-webkit-device-pixel-ratio:3)" href="/app-icons/start/splash-1284x2778.png?v=r1">
<link rel="apple-touch-startup-image" media="(device-width:375px) and (device-height:812px) and (-webkit-device-pixel-ratio:3)" href="/app-icons/start/splash-1125x2436.png?v=r1">
<link rel="apple-touch-startup-image" media="(device-width:414px) and (device-height:896px) and (-webkit-device-pixel-ratio:2)" href="/app-icons/start/splash-828x1792.png?v=r1">
<link rel="apple-touch-startup-image" media="(device-width:414px) and (device-height:896px) and (-webkit-device-pixel-ratio:3)" href="/app-icons/start/splash-1242x2688.png?v=r1">
<link rel="apple-touch-startup-image" media="(device-width:375px) and (device-height:667px) and (-webkit-device-pixel-ratio:2)" href="/app-icons/start/splash-750x1334.png?v=r1">
<link rel="apple-touch-startup-image" media="(device-width:320px) and (device-height:568px) and (-webkit-device-pixel-ratio:2)" href="/app-icons/start/splash-640x1136.png?v=r1">
<link rel="icon" type="image/png" sizes="48x48" href="/app-icons/favicon-48.png?v=cs1">
<meta name="color-scheme" content="light">
<style>${fonts}
${css}</style>
<style id="cssLate" media="not all" data-src="${LATE_URL}"></style>
</head>
<body>
${splStub}
${body}
<script>
${jsOut}
</script>
</body>
</html>
`;
/* §82 Live-Update: Prüfsumme der Fassung in die App (APP_V) und in /version.json – die App vergleicht beides laufend */
if (html.split('%%APPV%%').length !== 2) throw new Error('APP_V-Platzhalter fehlt oder doppelt');
const APPV = createHash('sha256').update(html).digest('hex').slice(0, 12);
html = html.replace('%%APPV%%', APPV);
const outs = process.argv[2] ? [process.argv[2]] : ['../index.html'].map((f) => new URL(f, import.meta.url).pathname);
/* QR-Leser für Browser ohne BarcodeDetector: jsQR (Apache-2.0) im Worker, nur beim Scannen geladen */
const jsqr = readFileSync(D + 'node_modules/jsqr/dist/jsQR.js', 'utf8');
const qrMin = (await (await import('terser')).minify(jsqr, { compress: true, mangle: !process.env.NOMANGLE, format: { comments: false } })).code;
const qrWorker = `/* DEIN CANDYSHOP · QR-Worker (generiert von dom-drops-src/build.mjs)
   Enthält jsQR 1.4.0 · Copyright 2017 Cosmo Wolfe · Apache License 2.0 · https://github.com/cozmo/jsQR
   Liest ausschließlich Bildpunkte, die die Seite schickt; keine Netzwerkzugriffe. */
${qrMin}
self.onmessage=function(e){var m=e.data||{},r=null;try{r=jsQR(new Uint8ClampedArray(m.b),m.w,m.h,{inversionAttempts:m.inv?'attemptBoth':'dontInvert'})}catch(x){}self.postMessage({v:r?r.data:null})};
`;
if (!process.argv[2]) { writeFileSync(new URL('../late.js', import.meta.url).pathname, lateFile); console.log('late.js', (lateFile.length / 1024).toFixed(1) + ' KB · gzip ' + (gzipSync(lateFile).length / 1024).toFixed(1) + ' KB'); writeFileSync(new URL('../spl-ui.js', import.meta.url).pathname, splUi); console.log('spl-ui.js', (splUi.length / 1024).toFixed(1) + ' KB · gzip ' + (gzipSync(splUi).length / 1024).toFixed(1) + ' KB'); writeFileSync(new URL('../biz.js', import.meta.url).pathname, bizFile); writeFileSync(new URL('../scan-core.js', import.meta.url).pathname, scanFile); console.log('scan-core.js', (scanFile.length / 1024).toFixed(1) + ' KB · gzip ' + (gzipSync(scanFile).length / 1024).toFixed(1) + ' KB'); console.log('biz.js', (bizFile.length / 1024).toFixed(1) + ' KB · gzip ' + (gzipSync(bizFile).length / 1024).toFixed(1) + ' KB · ' + bizNeed.length + ' Kern-Namen, live: ' + bizLive.join(', ')); const wf = new URL('../xm-snow.js', import.meta.url).pathname; writeFileSync(wf, worker); console.log(wf, (worker.length / 1024).toFixed(1) + ' KB'); const sf = new URL('../spl.js', import.meta.url).pathname; writeFileSync(sf, splWorker); console.log(sf, (splWorker.length / 1024).toFixed(1) + ' KB'); const qf = new URL('../qr-scan.js', import.meta.url).pathname; writeFileSync(qf, qrWorker); console.log(qf, (qrWorker.length / 1024).toFixed(1) + ' KB · gzip ' + (gzipSync(qrWorker).length / 1024).toFixed(1) + ' KB'); }
if (!process.argv[2]) { writeFileSync(new URL('../version.json', import.meta.url).pathname, JSON.stringify({ v: APPV }) + '\n'); console.log('version.json', APPV); }
for (const out of outs) { writeFileSync(out, html); console.log(out, (html.length / 1024).toFixed(1) + ' KB', '· gzip ' + (gzipSync(html).length / 1024).toFixed(1) + ' KB'); }
