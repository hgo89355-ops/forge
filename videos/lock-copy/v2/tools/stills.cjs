// node tools/stills.cjs OUT.jpg t1 t2 ... — film frames at times, 4-col contact sheet (270×480 each)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const SRV = await require('./serve.cjs')();
  const [out, ...ts] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(SRV.url); await p.waitForFunction(() => window.READY, null, { timeout: 60000 });
  const shots = []; for (const t of ts) { await p.evaluate((t) => window.renderAt(t), +t); shots.push((await p.screenshot({ type: 'jpeg', quality: 80 })).toString('base64')); }
  const cols = Math.min(4, shots.length), rows = Math.ceil(shots.length / cols);
  const q = await b.newPage({ viewport: { width: 270 * cols, height: 480 * rows } });
  await q.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},270px);font:14px sans-serif">${shots.map((s, i) => `<div style="position:relative"><img src="data:image/jpeg;base64,${s}" width=270 height=480><span style="position:absolute;left:4px;top:4px;background:#ff0;padding:1px 4px">${ts[i]}</span></div>`).join('')}</body>`);
  await q.screenshot({ path: out, type: 'jpeg', quality: 85 }); await b.close(); SRV.close();
})();
