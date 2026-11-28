// node tools/svgshot.cjs in.svgbody out.png [W H] — render an SVG body string (file) to PNG with Chromium
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [inp, out, W = 1920, H = 1080] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +W, height: +H } });
  await p.setContent(`<html><body style="margin:0;background:#000"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${fs.readFileSync(inp, 'utf8')}</svg></body></html>`);
  await p.screenshot({ path: out }); await b.close();
})();
