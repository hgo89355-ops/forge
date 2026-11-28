// node tools/sheet.cjs out.png scene:t scene:t ...  → grid of frames (each 960×540) in one PNG; single arg → full 1920×1080
const H2 = require('../../../../lib/components/history2d.js'); const fs = require('fs'); const { chromium } = require('playwright');
global.LL_LINES = null; const T = JSON.parse(fs.readFileSync(__dirname + '/../audio/lines_timing.json'));
const SC = (n, t) => (global.EXTRA_SCENES && global.EXTRA_SCENES[n]) ? global.EXTRA_SCENES[n](t, T) : H2.scene(n, t, T);
(async () => {
  const [out, ...items] = process.argv.slice(2);
  const one = items.length === 1, cols = one ? 1 : 2, rows = Math.ceil(items.length / cols), cw = one ? 1920 : 960, ch = one ? 1080 : 540;
  let body = '';
  items.forEach((it, i) => { const [n, t] = it.split(':'); body += `<svg x="${(i % cols) * cw}" y="${Math.floor(i / cols) * ch}" width="${cw}" height="${ch}" viewBox="0 0 1920 1080">${SC(n, +t)}</svg>` + (one ? '' : `<text x="${(i % cols) * cw + 12}" y="${Math.floor(i / cols) * ch + 30}" fill="#0f0" font-size="24" font-family="monospace">${it}</text>`); });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: cols * cw, height: rows * ch } });
  await p.setContent(`<html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${cols * cw}" height="${rows * ch}">${body}</svg></body></html>`);
  await p.screenshot({ path: out }); await b.close();
})();
