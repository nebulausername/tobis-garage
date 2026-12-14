/* SÖMMERDA DRINKS · Build: node dom-drops-src/sd/build.mjs
   erzeugt soemmerda.html (Kunde), soemmerda/team.html (Team), soemmerda/pilot.html (Rechner) */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const D = new URL('.', import.meta.url).pathname, ROOT = new URL('../../', import.meta.url).pathname;
const r = (p) => readFileSync(D + p, 'utf8');
const b64 = (p) => readFileSync(D + p).toString('base64');
const fonts = `@font-face{font-family:'Anton';src:url(data:font/woff2;base64,${b64('../fonts/anton-sub.woff2')}) format('woff2');font-weight:400;font-display:swap}
@font-face{font-family:'Inter';src:url(data:font/woff2;base64,${b64('../fonts/inter-sub2.woff2')}) format('woff2');font-weight:400 800;font-display:swap}`;
/* Icons aus DOM DROPS übernehmen, Original bleibt unverändert */
const core01 = r('../v3/js/01-core.js'), iconSrc = core01.slice(core01.indexOf('const I = '), core01.indexOf('const PIN'));
if (!iconSrc.includes('const ICON')) throw new Error('Icons nicht gefunden');
const libs = ['../svg.js', '../data.js', '../qr.js', 'config.js', 'core.js'].map(r).join('\n;\n');
const favicon = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#30145D"/><path d="M32 10l5.5 13.5L52 25l-11 9.5 3.4 14.5L32 41.5 19.6 49 23 34.5 12 25l14.5-1.5z" fill="#FFDA52" stroke="#241435" stroke-width="3" stroke-linejoin="round"/></svg>');
function page({ title, desc, css, body, js, theme = '#FFF8EE', fontsOn = true }) {
  const code = `${libs}\n;(() => {\n'use strict';\n${iconSrc}\n${js}\n})();`;
  if (/<\/script/i.test(code)) throw new Error('script close tag in JS');
  return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="${theme}">
<meta name="color-scheme" content="light">
<meta name="referrer" content="no-referrer">
<link rel="icon" href="${favicon}">
<style>${fontsOn ? fonts : ''}
${css}</style>
</head>
<body>
${body}
<script>
${code}
</script>
</body>
</html>
`;
}
const LOGO_JS = r('ui.js').match(/const LOGO = `([^`]*)`/)[1];
const out = (rel, html) => { const f = ROOT + rel; mkdirSync(f.replace(/\/[^/]+$/, ''), { recursive: true }); writeFileSync(f, html); console.log(rel, (html.length / 1024).toFixed(1) + ' KB'); };
out('soemmerda.html', page({
  title: 'Sömmerda Drinks · Abholen statt suchen · Demo',
  desc: 'Demo-Prototyp: Snacks und Drinks aus aller Welt in Sömmerda reservieren und im Laden abholen. Beispieldaten, kein offizieller Auftritt.',
  css: r('base.css') + '\n' + r('shop.css'),
  body: r('shop.html').replace('%%LOGO%%', LOGO_JS),
  js: r('ui.js') + '\n' + r('shop.js')
}));
try {
  out('soemmerda/team.html', page({
    title: 'Teamzugang · Sömmerda Drinks',
    desc: 'Teamzugang (Demo).',
    css: r('base.css') + '\n' + r('team.css'),
    body: r('team.html').replace('%%LOGO%%', LOGO_JS),
    js: r('ui.js') + '\n' + r('team.js'),
    theme: '#30145D'
  }));
  out('soemmerda/pilot.html', page({
    title: 'Pilot-Rechner · Sömmerda Drinks',
    desc: 'Wirtschaftlichkeit des Abholpilots (intern, Beispielwerte).',
    css: r('base.css') + '\n' + r('pilot.css'),
    body: r('pilot.html').replace('%%LOGO%%', LOGO_JS),
    js: r('pilot.js')
  }));
} catch (e) { if (e.code !== 'ENOENT') throw e; console.log('(Team/Pilot noch nicht vorhanden)'); }
