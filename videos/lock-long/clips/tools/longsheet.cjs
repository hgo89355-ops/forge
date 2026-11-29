// node tools/longsheet.cjs out.png t1 t2 ... — 9:16 stills of the LONG video at those long-video times (to choose shots)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [out, ...ts] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('file://' + path.resolve(__dirname, '../clip.html') + '?clip=_probe' + (process.env.ADJ ? '&' + process.env.ADJ.split(',').map((a) => 'adj=' + a).join('&') : '')); await p.evaluate(() => document.fonts.ready);
  const shots = [];
  for (const t of ts) { await p.evaluate((t) => window.renderLong(t), +t); shots.push(await p.screenshot({ type: 'jpeg', quality: 80 })); }
  const q = await b.newPage({ viewport: { width: 1440, height: Math.ceil(shots.length / 4) * 640 } });
  await q.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(4,360px)">${shots.map((s, i) => `<div style="position:relative"><img width=360 height=640 src="data:image/jpeg;base64,${s.toString('base64')}"><span style="position:absolute;left:8px;top:4px;color:#0f0;font:28px monospace;background:#000">${ts[i]}</span></div>`).join('')}</body>`);
  await q.screenshot({ path: out }); await b.close();
})();
