// node tools/frames.cjs OUTDIR t1 t2 … — full-size film frames as JPEGs (for previews)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [out, ...ts] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('file://' + path.resolve(__dirname, '../film.html'));
  for (const t of ts) { await p.evaluate((t) => window.renderAt(t), +t); await p.screenshot({ path: path.join(out, `frame_${t}s.jpg`), type: 'jpeg', quality: 88 }); }
  await b.close();
})();
