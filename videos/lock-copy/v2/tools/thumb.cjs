// node tools/thumb.cjs OUT_PREFIX '<json array of {state, svg}>' — 1280x720 renders of raw LockCopy states + SVG overlay
const { chromium } = require('playwright');
(async () => { const SRV = await require('./serve.cjs')();
  const [out, js] = process.argv.slice(2); const items = JSON.parse(js);
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(SRV.url.replace('film.html', 'thumb.html')); await p.waitForFunction(() => window.READY, null, { timeout: 60000 });
  for (let i = 0; i < items.length; i++) { await p.evaluate((it) => { window.LC.draw(it.state); document.getElementById('s').innerHTML = it.svg || ''; }, items[i]);
    await p.screenshot({ path: `${out}_${i}.jpg`, type: 'jpeg', quality: 92 }); }
  await b.close(); SRV.close();
})();
