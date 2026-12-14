import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
const D = new URL('.', import.meta.url).pathname;
const r = (p) => readFileSync(D + p, 'utf8');
const b64 = (p) => readFileSync(p).toString('base64');
const anton = b64(D + 'fonts/anton-sub.woff2');
const inter = b64(D + 'fonts/inter-sub2.woff2');
const fonts = `@font-face{font-family:'Anton';src:url(data:font/woff2;base64,${anton}) format('woff2');font-weight:400;font-style:normal;font-display:swap}
@font-face{font-family:'Inter';src:url(data:font/woff2;base64,${inter}) format('woff2');font-weight:400 800;font-style:normal;font-display:swap}`;
const v3js = readdirSync(D + 'v3/js').filter((f) => f.endsWith('.js')).sort().map((f) => r('v3/js/' + f)).join('\n');
const js = ['svg.js', 'data.js', 'qr.js'].map(r).join('\n;\n') + '\n;(() => {\n\'use strict\';\n' + v3js + '\n})();';
const cssSrc = ['v3/base.css', 'v3/components.css', 'v3/app.css', 'v3/biz.css'].map(r).join('\n');
/* vorsichtige Verkleinerung: Kommentare und Leerraum um { } ; (Strings/URLs bleiben unberührt, siehe Prüfung) */
const css = cssSrc.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').replace(/\s*([{};])\s*/g, '$1').replace(/\n+/g, '');
const urls = (x) => JSON.stringify(x.match(/url\("[^"]*"\)/g) || []);
if (urls(cssSrc) !== urls(css)) throw new Error('CSS-Verkleinerung hat eine URL verändert');
const body = r('v3/body.html').replace('%%DEFS%%', () => r('v3/defs.html')).replace('%%AUTH%%', () => r('v3/auth.html'));
if (/<\/script/i.test(js)) throw new Error('script close tag in JS');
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
<meta name="color-scheme" content="light">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#D91E3A"/><path d="M32 10l5.5 13.5L52 25l-11 9.5 3.4 14.5L32 41.5 19.6 49 23 34.5 12 25l14.5-1.5z" fill="#FFDC45" stroke="#220E18" stroke-width="3" stroke-linejoin="round"/></svg>')}">
<style>${fonts}
${css}</style>
</head>
<body>
${body}
<script>
${js}
</script>
</body>
</html>
`;
const outs = process.argv[2] ? [process.argv[2]] : ['../index.html'].map((f) => new URL(f, import.meta.url).pathname);
for (const out of outs) { writeFileSync(out, html); console.log(out, (html.length / 1024).toFixed(1) + ' KB', '· gzip ' + (gzipSync(html).length / 1024).toFixed(1) + ' KB'); }
