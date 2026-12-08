// node tools/thumb.cjs FRAME.jpg OUT.jpg — 1080x1920 Short thumbnail: a film frame + big text (covers the caption line)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [src, out] = process.argv.slice(2);
  const img = fs.readFileSync(src).toString('base64');
  const T = (s, c, y, size) => `<text x="540" y="${y}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${size}" fill="${c}" stroke="#121317" stroke-width="26" paint-order="stroke" transform="rotate(-3 540 ${y})">${s}</text>`;
  const b = await chromium.launch(); const q = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await q.setContent(`<body style="margin:0;background:#000"><img src="data:image/jpeg;base64,${img}" style="position:absolute;left:0;top:0;width:1080px;height:1920px;object-fit:cover"><svg style="position:absolute;left:0;top:0" width="1080" height="1920">${T('PICK A LOCK', '#FFFFFF', 1500, 150)}${T('IN 30 SEC', '#FFD21F', 1700, 185)}</svg></body>`);
  await q.evaluate(() => document.fonts.ready);
  await q.screenshot({ path: out, type: 'jpeg', quality: 90 }); await b.close();
})();
