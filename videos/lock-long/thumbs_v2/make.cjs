const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('file://' + path.resolve(__dirname, process.env.PAGE || 'thumbs.html')); await p.evaluate(() => document.fonts.ready);
  for (const k of (process.env.KEYS || 'A,B,C').split(',')) { await p.evaluate((k) => window.draw(k), k); await p.waitForTimeout(200); await p.screenshot({ path: path.resolve(__dirname, (process.env.PFX || 'thumb_') + k + '.png') }); }
  await b.close(); })();
