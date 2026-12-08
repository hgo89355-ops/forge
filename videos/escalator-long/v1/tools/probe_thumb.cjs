// node tools/probe_thumb.cjs t1 t2 ... -> thumbs/probe_<t>.jpg (clean frames, no captions) to choose a thumbnail frame
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + path.resolve(__dirname, '../film.html')); await p.evaluate(() => document.fonts.ready);
  for (const t of process.argv.slice(2).map(Number)) {
    await p.evaluate((t) => { window.NOCAP = 1; window.CLEAN = 1; window.renderAt(t); }, t);
    await p.screenshot({ path: path.resolve(__dirname, `../thumbs/probe_${t}.jpg`), type: 'jpeg', quality: 70 });
  }
  await b.close();
})();
