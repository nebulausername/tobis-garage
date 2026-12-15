import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
const D = new URL('.', import.meta.url).pathname;
const r = (p) => readFileSync(D + p, 'utf8');
const b64 = (p) => readFileSync(p).toString('base64');
const anton = b64(D + 'fonts/anton-sub-nh.woff2');
const inter = b64(D + 'fonts/inter-sub2.woff2');
const fonts = `@font-face{font-family:'Anton';src:url(data:font/woff2;base64,${anton}) format('woff2');font-weight:400;font-style:normal;font-display:swap}
@font-face{font-family:'Inter';src:url(data:font/woff2;base64,${inter}) format('woff2');font-weight:400 800;font-style:normal;font-display:swap}`;
const v3js = readdirSync(D + 'v3/js').filter((f) => f.endsWith('.js')).sort().map((f) => r('v3/js/' + f)).join('\n');
const snow = r('v3/snow-engine.js');
const js = ['svg.js', 'data.js', 'qr.js'].map(r).join('\n;\n') + '\n;(() => {\n\'use strict\';\n' + snow + '\n' + v3js + '\n})();';
/* Worker für den Winterzauber-Schnee (OffscreenCanvas) – gleiche Engine wie der Fallback in der App */
const worker = `/* Sömmerda Drinks · Schnee-Worker (generiert von dom-drops-src/build.mjs aus v3/snow-engine.js) */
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
const splWorker = `/* Sömmerda Drinks · Ladebildschirm-Worker (generiert von dom-drops-src/build.mjs aus v3/spl-engine.js) */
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
const cssSrc = ['v3/base.css', 'v3/components.css', 'v3/app.css', 'v3/biz.css'].map(r).join('\n');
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
const css0 = cssSrc.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').replace(/\s*([{};])\s*/g, '$1').replace(/\n+/g, '').replace(/;}/g, '}');
/* H2 · außerhalb von Strings auch Leerraum nach „Eigenschaft:“, nach Kommas und vor !important weg (spart ≈ 0,55 KB gzip) */
const css = css0.split(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/).map((p, i) => (i % 2 ? p : p.replace(/([{;][a-z0-9-]+):\s+/g, '$1:').replace(/,\s+/g, ',').replace(/\s+!important/g, '!important'))).join('');
const urls = (x) => JSON.stringify(x.match(/url\("[^"]*"\)|url\([^"'][^)]*\)/g) || []);
if (urls(cssSrc) !== urls(css)) throw new Error('CSS-Verkleinerung hat eine URL verändert');
const body = r('v3/body.html').replace('%%DEFS%%', () => r('v3/defs.html')).replace('%%AUTH%%', () => r('v3/auth.html'));
/* Kommentarblöcke, die eine eigene Zeile beginnen, fliegen raus (Quelltext bleibt kommentiert); Syntax wird geprüft */
const jsMin = js.replace(/^[ \t]*\/\*[\s\S]*?\*\/[ \t]*\n/gm, '')
  /* Einrückung am Zeilenanfang weg (spart ≈ 14 KB; in HTML-Vorlagen bedeutungslos, kein pre/pre-wrap im Projekt) */
  .replace(/^[ \t]+/gm, '');
new Function(jsMin);
/* terser: Leerraum weg und lokale Namen kürzen (keine Umformung der Logik: compress aus). Globale Namen bleiben. NOMANGLE=1 → lesbare Namen fürs Profiling */
let jsOut = jsMin;
try {
  const { minify } = await import('terser');
  jsOut = (await minify(jsMin, { compress: false, mangle: !process.env.NOMANGLE, format: { comments: false } })).code;
} catch (e) { if (e.code === 'ERR_MODULE_NOT_FOUND') throw new Error('terser fehlt: in dom-drops-src „npm install“ ausführen'); throw e; }
new Function(jsOut);
if (/<\/script/i.test(jsOut)) throw new Error('script close tag in JS');
const html = `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Sömmerda Drinks · Dein Mix. Dein Drink. · Click &amp; Collect</title>
<meta name="description" content="Sömmerda Drinks – Drinks, Candy und Snacks aus aller Welt. Click &amp; Collect in Sömmerda. Demo-Prototyp.">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#FFF8EC">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Sömmerda Drinks">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="application-name" content="Sömmerda Drinks">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/app-icons/apple-touch-icon.png">
<link rel="apple-touch-startup-image" media="(device-width:430px) and (device-height:932px) and (-webkit-device-pixel-ratio:3)" href="/app-icons/start/splash-1290x2796.png">
<link rel="apple-touch-startup-image" media="(device-width:393px) and (device-height:852px) and (-webkit-device-pixel-ratio:3)" href="/app-icons/start/splash-1179x2556.png">
<link rel="apple-touch-startup-image" media="(device-width:402px) and (device-height:874px) and (-webkit-device-pixel-ratio:3)" href="/app-icons/start/splash-1206x2622.png">
<link rel="apple-touch-startup-image" media="(device-width:440px) and (device-height:956px) and (-webkit-device-pixel-ratio:3)" href="/app-icons/start/splash-1320x2868.png">
<link rel="apple-touch-startup-image" media="(device-width:390px) and (device-height:844px) and (-webkit-device-pixel-ratio:3)" href="/app-icons/start/splash-1170x2532.png">
<link rel="apple-touch-startup-image" media="(device-width:428px) and (device-height:926px) and (-webkit-device-pixel-ratio:3)" href="/app-icons/start/splash-1284x2778.png">
<link rel="apple-touch-startup-image" media="(device-width:375px) and (device-height:812px) and (-webkit-device-pixel-ratio:3)" href="/app-icons/start/splash-1125x2436.png">
<link rel="apple-touch-startup-image" media="(device-width:414px) and (device-height:896px) and (-webkit-device-pixel-ratio:2)" href="/app-icons/start/splash-828x1792.png">
<link rel="apple-touch-startup-image" media="(device-width:414px) and (device-height:896px) and (-webkit-device-pixel-ratio:3)" href="/app-icons/start/splash-1242x2688.png">
<link rel="apple-touch-startup-image" media="(device-width:375px) and (device-height:667px) and (-webkit-device-pixel-ratio:2)" href="/app-icons/start/splash-750x1334.png">
<link rel="apple-touch-startup-image" media="(device-width:320px) and (device-height:568px) and (-webkit-device-pixel-ratio:2)" href="/app-icons/start/splash-640x1136.png">
<link rel="icon" type="image/png" sizes="48x48" href="/app-icons/favicon-48.png">
<meta name="color-scheme" content="light">
<style>${fonts}
${css}</style>
</head>
<body>
${splash}
${body}
<script>
${jsOut}
</script>
</body>
</html>
`;
const outs = process.argv[2] ? [process.argv[2]] : ['../index.html'].map((f) => new URL(f, import.meta.url).pathname);
/* QR-Leser für Browser ohne BarcodeDetector: jsQR (Apache-2.0) im Worker, nur beim Scannen geladen */
const jsqr = readFileSync(D + 'node_modules/jsqr/dist/jsQR.js', 'utf8');
const qrMin = (await (await import('terser')).minify(jsqr, { compress: true, mangle: !process.env.NOMANGLE, format: { comments: false } })).code;
const qrWorker = `/* Sömmerda Drinks · QR-Worker (generiert von dom-drops-src/build.mjs)
   Enthält jsQR 1.4.0 · Copyright 2017 Cosmo Wolfe · Apache License 2.0 · https://github.com/cozmo/jsQR
   Liest ausschließlich Bildpunkte, die die Seite schickt; keine Netzwerkzugriffe. */
${qrMin}
self.onmessage=function(e){var m=e.data||{},r=null;try{r=jsQR(new Uint8ClampedArray(m.b),m.w,m.h,{inversionAttempts:m.inv?'attemptBoth':'dontInvert'})}catch(x){}self.postMessage({v:r?r.data:null})};
`;
if (!process.argv[2]) { const wf = new URL('../xm-snow.js', import.meta.url).pathname; writeFileSync(wf, worker); console.log(wf, (worker.length / 1024).toFixed(1) + ' KB'); const sf = new URL('../spl.js', import.meta.url).pathname; writeFileSync(sf, splWorker); console.log(sf, (splWorker.length / 1024).toFixed(1) + ' KB'); const qf = new URL('../qr-scan.js', import.meta.url).pathname; writeFileSync(qf, qrWorker); console.log(qf, (qrWorker.length / 1024).toFixed(1) + ' KB · gzip ' + (gzipSync(qrWorker).length / 1024).toFixed(1) + ' KB'); }
for (const out of outs) { writeFileSync(out, html); console.log(out, (html.length / 1024).toFixed(1) + ' KB', '· gzip ' + (gzipSync(html).length / 1024).toFixed(1) + ' KB'); }
