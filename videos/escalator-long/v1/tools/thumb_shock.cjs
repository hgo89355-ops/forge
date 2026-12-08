// node tools/thumb_shock.cjs — escalator long thumbnail v2 (owner 2026-12-08 "thumbnails are awful"): the 3D cutaway's
// hidden half (steps riding back UPSIDE DOWN under the floor) + our guy big, bug-eyed, pointing at it + "HIDDEN HALF".
// Rules from docs/THUMBNAIL_RESEARCH.md: subject readable in 0.5 s, big emotional face, ≤3 words. Out: thumbs/thumbnail_D_shock.jpg
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + path.resolve(__dirname, '../film.html')); await p.evaluate(() => document.fonts.ready);
  for (let i = 0; i < 2; i++) await p.evaluate((t) => { window.NOCAP = 1; window.CLEAN = 1; window.renderAt(t); }, +(process.env.T||10));
  const png = (await p.screenshot({ type: 'png', clip: { x: +(process.env.CX||0), y: +(process.env.CY||0), width: +(process.env.CW||1920), height: +(process.env.CW||1920)*9/16 } })).toString('base64');
  const q = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await q.setContent(`<body style="margin:0;background:#000"><img src="data:image/png;base64,${png}" style="position:absolute;left:0;top:0;width:1280px;height:720px;object-fit:cover;filter:saturate(1.25) contrast(1.08)"><svg id="s" style="position:absolute;left:0;top:0" width="1280" height="720" viewBox="0 0 1280 720"></svg></body>`);
  await q.addScriptTag({ path: path.resolve(__dirname, '../../../../lib/components/guide2d.js') });
  await q.evaluate(([RX, RY]) => {
    const G = window.Guide2D, INK = '#121317';
    // red ring + arrow on the upside-down return steps
    let w = `<ellipse cx="${RX}" cy="${RY}" rx="300" ry="95" fill="none" stroke="#E5262B" stroke-width="14" transform="rotate(-21 ${RX} ${RY})"/>`;
    const pose = { x: 1050, y: 1010, s: 1.45, dir: -1, face: -0.35, expr: 'bugeyed', lean: 0.12, headTilt: 0.1,
      armR: { x: -210, y: -40, bend: 0.1 }, handR: 'point', armL: { x: 60, y: 120, bend: 0.3 }, handL: 'open' };
    w += G.draw(pose) + G.drawHands(pose);
    const T = (s, c, x, y, fs) => `<text x="${x}" y="${y}" font-family="Inter, Arial" font-weight="900" font-size="${fs}" fill="${c}" stroke="${INK}" stroke-width="22" paint-order="stroke" transform="rotate(-3 ${x} ${y})">${s}</text>`;
    w += T('HIDDEN', '#FFFFFF', 40, 150, 150) + T('HALF?!', '#FFD21F', 40, 300, 150);
    document.getElementById('s').innerHTML = w;
  }, [+(process.env.RX||660), +(process.env.RY||385)]);
  await q.evaluate(() => document.fonts.ready);
  await q.screenshot({ path: path.resolve(__dirname, '../thumbs/thumbnail_D_shock.jpg'), type: 'jpeg', quality: 90 });
  await b.close();
})();
