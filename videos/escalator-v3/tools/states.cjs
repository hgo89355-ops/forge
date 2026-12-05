// node tools/states.cjs OUT.jpg '<json array of states>' — renders raw states (no film) into a 4-col contact sheet
const { chromium } = require('playwright'); const path = require('path');
(async () => { const SRV = await require('./serve.cjs')();
  const [out, js] = process.argv.slice(2); const states = JSON.parse(js);
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(SRV.url); await p.waitForFunction(() => window.READY, null, { timeout: 60000 });
  const shots = []; const FULL = states.length === 1;
  for (const st of states) { await p.evaluate((st) => { document.getElementById('s').innerHTML = ''; window.ES.draw(st); }, st); shots.push((await p.screenshot({ type: 'jpeg', quality: process.env.FULL ? 90 : 80 })).toString('base64')); }
  if (process.env.FULL) { require('fs').writeFileSync(out, Buffer.from(shots[0], 'base64')); await b.close(); SRV.close(); return; }
  const cols = Math.min(4, shots.length), rows = Math.ceil(shots.length / cols);
  const q = await b.newPage({ viewport: { width: 270 * cols, height: 480 * rows } });
  await q.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},270px)">${shots.map((s) => `<img src="data:image/jpeg;base64,${s}" width=270 height=480>`).join('')}</body>`);
  await q.screenshot({ path: out, type: 'jpeg', quality: 85 }); await b.close(); SRV.close();
})();
