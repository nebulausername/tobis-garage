// Baut die Vorschau „Scannen · Betrag · Feier“: Schriften aus index.html einsetzen (CSP erlaubt nur data:-Schriften)
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('..', import.meta.url).pathname;
const idx = readFileSync(root + 'index.html', 'utf8');
const ff = (idx.match(/@font-face\{[^}]*\}/g) || []).filter((r) => /Anton|Bricolage/.test(r));
if (!ff.length) throw new Error('Schriften nicht gefunden');
const src = readFileSync(new URL('vorschau-stempel.src.html', import.meta.url), 'utf8');
writeFileSync(root + 'vorschau-stempel.html', src.replace('/*FONTS*/', ff.join('\n')));
console.log('vorschau-stempel.html', ff.length, 'Schriften');
