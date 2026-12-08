// node tools/thumb.cjs — CTR thumbnails (1280×720) from the film's own frames (no captions) + big text. Output: thumbs/*.jpg
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const V = {
  A_theyfell: { t: 3, crop: [660, 400, 960, 540], size: 160, text: [['THEY ALL', '#FFFFFF', 1250, 250, 'end'], ['FELL.', '#FFD21F', 1250, 440, 'end']] },
  B_1000years: { t: 12, crop: [380, 160, 1300, 731], size: 150, text: [['1,000 YEARS', '#FFFFFF', 40, 560], ['OF THIS', '#FFD21F', 40, 700]] },
};
const OLD = {
  A_upside: { t: 2.0, crop: [600, 0, 1150, 647], text: [['UPSIDE', '#FFFFFF', 1250, 200, 'end'], ['DOWN?!', '#FFD21F', 1250, 380, 'end']] },
  B_hidden: { t: 23.7, crop: [200, 120, 1500, 844], text: [['THE HIDDEN', '#FFFFFF', 50, 160], ['HALF', '#FFD21F', 50, 330]] },
  C_brandy: { t: 118.6, crop: [517, 140, 700, 394], size: 130, text: [['FREE', '#FFFFFF', 40, 230], ['BRANDY?!', '#FFD21F', 40, 380]] },
};
(async () => {
  fs.mkdirSync(path.resolve(__dirname, '../thumbs'), { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + path.resolve(__dirname, '../film.html')); await p.evaluate(() => document.fonts.ready);
  const q = await b.newPage({ viewport: { width: 1280, height: 720 } });
  for (const [n, v] of Object.entries(V)) {
    await p.evaluate((t) => { window.NOCAP = 1; window.CLEAN = 1; window.renderAt(t); }, v.t);
    const png = (await p.screenshot({ type: 'png', clip: { x: v.crop[0], y: v.crop[1], width: v.crop[2], height: v.crop[3] } })).toString('base64');
    const txt = v.text.map(([s, c, x, y, an]) => `<text x="${x}" y="${y}" text-anchor="${an || 'start'}" font-family="Inter" font-weight="900" font-size="${v.size || 170}" fill="${c}" stroke="#121317" stroke-width="22" paint-order="stroke" transform="rotate(-3 ${x} ${y})">${s}</text>`).join('');
    await q.setContent(`<body style="margin:0;background:#000"><img src="data:image/png;base64,${png}" style="position:absolute;left:0;top:0;width:1280px;height:720px;object-fit:cover"><svg style="position:absolute;left:0;top:0" width="1280" height="720" viewBox="0 0 1280 720">${txt}</svg></body>`);
    await q.evaluate(() => document.fonts.ready);
    await q.screenshot({ path: path.resolve(__dirname, `../thumbs/thumbnail_${n}.jpg`), type: 'jpeg', quality: 88 });
  }
  await b.close();
})();
