const { chromium } = require('playwright');
(async () => {
  const [,, mode, fps = 30, dur = 39.5] = process.argv;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  await p.goto('file:///home/user/tobis-garage/promo/' + (process.env.F || 'trailer.html') + ''); await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => document.getAnimations().forEach((a) => a.pause()));
  const seek = (t) => p.evaluate((t) => document.getAnimations().forEach((a) => { a.currentTime = t; }), t);
  const times = mode === 'test' ? (process.env.T || '1.5').split(',').map(Number) : null;
  if (times) { for (const t of times) { await seek(t * 1000); await p.screenshot({ path: `t-${t}.png`, scale: 'css' }); } }
  else { const n = Math.round(dur * fps); for (let i = +process.env.W; i < n; i += 4) { await seek(i * 1000 / fps); await p.screenshot({ path: `f/${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 }); } }
  await b.close();
})();
