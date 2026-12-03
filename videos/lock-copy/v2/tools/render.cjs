// node tools/render.cjs OUTDIR START END [workers] — vertical 1080×1920 film frames (30 fps) as JPEGs
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => { const SRV = await require('./serve.cjs')();
  const [out, s0, s1, nw = 4] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const F0 = Math.round(+s0 * 30), F1 = Math.round(+s1 * 30), N = +nw;
  const t0 = Date.now(); let done = 0; const bs = [];
  await Promise.all(Array.from({ length: N }, async (_, w) => {
    const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); bs.push(b);
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on('pageerror', (e) => console.log('ERR', e.message));
    await p.goto(SRV.url); await p.waitForFunction(() => window.READY, null, { timeout: 60000 }); await p.evaluate(() => document.fonts.ready);
    for (let f = F0 + w; f < F1; f += N) {
      const fn = path.join(out, String(f).padStart(5, '0') + '.jpg');
      if (fs.existsSync(fn)) { done++; continue; }
      await p.evaluate((t) => window.renderAt(t), f / 30);
      await p.screenshot({ path: fn + '.tmp', type: 'jpeg', quality: 92 }); fs.renameSync(fn + '.tmp', fn);
      if (++done % 300 === 0) console.log(done, 'frames', ((Date.now() - t0) / done).toFixed(0), 'ms/frame');
    }
  }));
  console.log('done', F1 - F0, 'frames in', ((Date.now() - t0) / 1000).toFixed(0), 's'); await Promise.all(bs.map((b) => b.close())); SRV.close();
})();
