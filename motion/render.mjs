/* Rendert motion/wand.html Bild für Bild zu MP4 (H.264 + Ton).
   node motion/render.mjs                 → out/die-wand-ruft.mp4 (mit out/wand-audio.wav, falls vorhanden)
   node motion/render.mjs --frames 0,100  → einzelne PNGs in out/test/ (Kontrolle)
   node motion/render.mjs --datum "SA 9.1. · 14 UHR"  → Datum in der Endkarte */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const D = path.dirname(fileURLToPath(import.meta.url));
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const frames = arg('--frames'), datum = arg('--datum'), outName = arg('--out') || 'die-wand-ruft.mp4';
mkdirSync(path.join(D, 'out/test'), { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
const url = pathToFileURL(path.join(D, 'wand.html')).href + '?render=1' + (datum ? '&datum=' + encodeURIComponent(datum) : '');
page.on('pageerror', (e) => { console.error('Seitenfehler:', e.message); process.exitCode = 1; });
await page.goto(url);
await page.evaluate(() => window.ready);

const grab = async (f) => Buffer.from((await page.evaluate((n) => window.drawFrame(n), f)).split(',')[1], 'base64');

if (frames) {
  const list = frames.includes('-') && !frames.includes(',') ? (() => { const [a, b, s] = frames.split('-').map(Number); const r = []; for (let i = a; i <= b; i += s || 1) r.push(i); return r; })() : frames.split(',').map(Number);
  for (const f of list) writeFileSync(path.join(D, `out/test/f${String(f).padStart(4, '0')}.jpg`), await grab(f));
  console.log('Test-Bilder:', list.length);
} else {
  const N = await page.evaluate(() => window.TOTAL), wav = path.join(D, 'out/wand-audio.wav'), hasA = existsSync(wav);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-',
    ...(hasA ? ['-i', wav] : []), '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-maxrate', '14M', '-bufsize', '28M', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart',
    ...(hasA ? ['-c:a', 'aac', '-b:a', '320k', '-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-shortest'] : []), path.join(D, 'out', outName)], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = 0; f < N; f++) {
    const buf = await grab(f);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (f % 120 === 0) console.log(`Frame ${f}/${N} · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  console.log('Fertig:', path.join(D, 'out', outName), ((Date.now() - t0) / 1000).toFixed(0) + ' s');
}
await browser.close();
