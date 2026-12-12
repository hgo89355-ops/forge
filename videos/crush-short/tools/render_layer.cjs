// node tools/render_layer.cjs OUTDIR START END workers LAYER — LAYER '3d' = film without overlay (jpg), 'ov' = overlay only on transparent (png)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => { const SRV = await require('./serve.cjs')();
  const [out, s0, s1, nw = 4, layer = '3d'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const F0 = Math.round(+s0 * 30), F1 = Math.round(+s1 * 30), N = +nw, ov = layer === 'ov', ext = ov ? 'png' : 'jpg';
  const t0 = Date.now(); let done = 0; const bs = [];
  await Promise.all(Array.from({ length: N }, async (_, w) => {
    const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); bs.push(b);
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on('pageerror', (e) => console.log('ERR', e.message));
    await p.goto(SRV.url + '?layer=' + layer); await p.waitForFunction(() => window.READY, null, { timeout: 60000 }); await p.evaluate(() => document.fonts.ready);
    for (let f = F0 + w; f < F1; f += N) {
      const fn = path.join(out, String(f).padStart(5, '0') + '.' + ext);
      if (fs.existsSync(fn)) { done++; continue; }
      await p.evaluate((t) => window.renderAt(t), f / 30);
      await p.screenshot(ov ? { path: fn + '.tmp', type: 'png', omitBackground: true } : { path: fn + '.tmp', type: 'jpeg', quality: 92 }); fs.renameSync(fn + '.tmp', fn);
      if (++done % 100 === 0) console.log(done, 'frames', ((Date.now() - t0) / done).toFixed(0), 'ms/frame');
    }
  }));
  console.log('done', F1 - F0, 'frames in', ((Date.now() - t0) / 1000).toFixed(0), 's'); await Promise.all(bs.map((b) => b.close())); SRV.close();
})();
