import { readFileSync, writeFileSync } from 'node:fs';
const D = new URL('.', import.meta.url).pathname;
const r = (p) => readFileSync(D + p, 'utf8');
const b64 = (p) => readFileSync(p).toString('base64');
const anton = b64(D + 'fonts/anton-sub.woff2');
const inter = b64(D + 'fonts/inter-sub2.woff2');
const fonts = `@font-face{font-family:'Anton';src:url(data:font/woff2;base64,${anton}) format('woff2');font-weight:400;font-style:normal;font-display:swap}
@font-face{font-family:'Inter';src:url(data:font/woff2;base64,${inter}) format('woff2');font-weight:400 800;font-style:normal;font-display:swap}`;
const js = ['svg.js', 'data.js', 'qr.js', 'app.js'].map(r).join('\n;\n');
if (/<\/script/i.test(js)) throw new Error('script close tag in JS');
const html = `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>DOM DROPS · Dein Mix. Dein Dom. · Erfurt</title>
<meta name="description" content="DOM DROPS – Candy, Drinks und Snacks aus aller Welt. Click &amp; Collect am Dom in Erfurt, Marktstraße 5. Demo-Prototyp.">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#FFF8EC">
<meta name="color-scheme" content="light">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#D91E3A"/><path d="M32 10l5.5 13.5L52 25l-11 9.5 3.4 14.5L32 41.5 19.6 49 23 34.5 12 25l14.5-1.5z" fill="#FFDC45" stroke="#220E18" stroke-width="3" stroke-linejoin="round"/></svg>')}">
<style>${fonts}
${r('style.css')}</style>
</head>
<body>
${r('body.html')}
<script>
${js}
</script>
</body>
</html>
`;
const out = process.argv[2] || new URL('../DOM-DROPS-2.html', import.meta.url).pathname;
writeFileSync(out, html);
console.log(out, (html.length / 1024).toFixed(1) + ' KB');
