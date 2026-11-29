// node tools/still.cjs out.png t [t2 ...] — real film frames (film.html) — one PNG per time, or a 2-col sheet with many
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [out, ...ts] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await p.goto('file://' + path.resolve(__dirname, '../clip.html') + '?clip=' + (process.env.CLIP || 'heist'));
  await p.evaluate(() => document.fonts.ready);
  const shots = [];
  for (const t of ts) { await p.evaluate((t) => window.renderAt(t), +t); shots.push(await p.screenshot({ type: 'png' })); }
  if (shots.length === 1) require('fs').writeFileSync(out, shots[0]);
  else { const cols = 4, rows = Math.ceil(shots.length / 4); const q = await b.newPage({ viewport: { width: 1440, height: rows * 640 } });
    await q.setContent(`<body style="margin:0;display:grid;grid-template-columns:360px 360px 360px 360px">${shots.map((s, i) => `<div style="position:relative"><img width=360 height=640 src="data:image/png;base64,${s.toString('base64')}"><span style="position:absolute;left:8px;top:4px;color:#0f0;font:24px monospace">${ts[i]}</span></div>`).join('')}</body>`);
    await q.screenshot({ path: out }); }
  await b.close();
})();
