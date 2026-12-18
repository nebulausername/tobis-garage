// Baut /pitch.html: Pitch-Seite für den Laden. Schriften (Anton, Bricolage) werden aus der gebauten index.html übernommen.
// Aufruf nach dem App-Build: node dom-drops-src/pitch/build-pitch.mjs
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..');
const idx = readFileSync(join(root, 'index.html'), 'utf8');
const fonts = (idx.match(/@font-face\{[^}]*\}/g) || []).filter((f) => /font-family:'(Anton|Bricolage)'/.test(f));
if (fonts.length < 2) throw new Error('Schriften nicht gefunden');
const html = readFileSync(join(here, 'pitch.src.html'), 'utf8').replace('/*FONTS*/', fonts.join('\n'));
writeFileSync(join(root, 'pitch.html'), html);
mkdirSync(join(root, 'pitch-img'), { recursive: true });
for (const f of readdirSync(join(here, 'img'))) copyFileSync(join(here, 'img', f), join(root, 'pitch-img', f));
console.log('pitch.html', (html.length / 1024).toFixed(1) + ' KB', fonts.length + ' Schriften');
