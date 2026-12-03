// node tools/still.cjs out.png t [t2 ...] — one PNG per time, or a 4-col contact sheet (270×480 each) for many
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [out, ...ts] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await p.goto('file://' + path.resolve(__dirname, '../film.html'));
  await p.evaluate(() => document.fonts.ready);
  const shots = [];
  for (const t of ts) { await p.evaluate((t) => window.renderAt(t), +t); shots.push(await p.screenshot({ type: 'jpeg', quality: 85 })); }
  if (shots.length === 1) require('fs').writeFileSync(out, shots[0]);
  else { const cols = 4, rows = Math.ceil(shots.length / cols); const q = await b.newPage({ viewport: { width: 1080, height: rows * 480 } });
    await q.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(4,270px)">${shots.map((s, i) => `<div style="position:relative"><img width=270 height=480 src="data:image/jpeg;base64,${s.toString('base64')}"><span style="position:absolute;left:6px;top:4px;color:#0f0;font:18px monospace;background:#000">${ts[i]}</span></div>`).join('')}</body>`);
    await q.screenshot({ path: out, type: 'jpeg', quality: 85 }); }
  await b.close();
})();
