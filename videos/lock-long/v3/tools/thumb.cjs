// node tools/thumb.cjs OUTDIR — CTR thumbnails (1280×720) made in code from the film's own scenes + big text.
// Each variant: a scene frame (no captions), cropped/zoomed with the SVG viewBox, plus an overlay layer.
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const VARIANTS = {
  // A: the heist — Otto, smug, holding the King's crown over the sleeping King
  A_heist: { scene: ['H', 'chamber'], t: (T) => T.h8[0] + 1.0, crop: [600, 360, 860, 484],
    overlay: `
      <defs><radialGradient id="gl"><stop offset="0" stop-color="#FFE48A" stop-opacity="0.95"/><stop offset="1" stop-color="#FFE48A" stop-opacity="0"/></radialGradient></defs>
      <circle cx="CX" cy="CY" r="330" fill="url(#gl)" style="mix-blend-mode:screen"/>
      SPARKS
      <text x="1880" y="250" text-anchor="end" font-family="Inter" font-weight="900" font-size="230" fill="#FFD21F" stroke="#121317" stroke-width="26" paint-order="stroke" transform="rotate(-4 1880 250)">HOW?!</text>` },
  // B: your front door — both thieves pulling with everything, an X-ray window shows the pins that beat them
  B_door: { scene: ['B', 'payoff'], t: (T) => T.p2c[0] + 0.75, crop: [140, 60, 1500, 844],
    overlay: 'XRAY' + `
      <text x="60" y="230" font-family="Inter" font-weight="900" font-size="200" fill="#FFFFFF" stroke="#121317" stroke-width="24" paint-order="stroke" transform="rotate(-3 60 230)">700 BC</text>` },
  // C: 1790 — the "unpickable" lock in the shop window with the 200-guinea prize, Otto straining at it
  C_challenge: { scene: ['B', 'shop'], t: (T) => T.s3c[0] + 0.35, crop: [700, 330, 860, 484],
    overlay: `
      <text x="40" y="215" font-family="Inter" font-weight="900" font-size="170" fill="#FFFFFF" stroke="#121317" stroke-width="22" paint-order="stroke" transform="rotate(-3 40 215)">UNPICKABLE</text>
      <text x="44" y="380" font-family="Inter" font-weight="900" font-size="150" fill="#FFD21F" stroke="#121317" stroke-width="22" paint-order="stroke" transform="rotate(-3 44 380)">FOR 60 YEARS</text>` },
};
(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('file://' + path.resolve(__dirname, '../film.html')); await p.evaluate(() => document.fonts.ready);
  for (const [name, v] of Object.entries(VARIANTS)) {
    await p.evaluate(({ v, tsrc }) => {
      const T = window.LL_LINES, t = eval(tsrc)(T);
      const lib = v.scene[0] === 'H' ? window.History2D : window.History2DB;
      const svg = document.getElementById('s'); document.getElementById('c').style.display = 'none';
      svg.innerHTML = lib.scene(v.scene[1], t, T, 1920, 1080);
      const [x, y, w, h] = v.crop; svg.setAttribute('viewBox', `${x} ${y} ${w} ${h}`);
      // overlay layer in full-frame coordinates
      let ov = document.getElementById('ov'); if (!ov) { ov = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); ov.id = 'ov'; ov.setAttribute('viewBox', '0 0 1920 1080'); ov.setAttribute('style', 'position:absolute;left:0;top:0;width:1920px;height:1080px'); document.body.appendChild(ov); }
      let o = v.overlay;
      const toScr = (X, Y) => [(X - x) * 1920 / w, (Y - y) * 1080 / h];
      if (o.includes('CX')) { const [cx, cy] = toScr(1066, 600); o = o.replace('CX', cx).replace('CY', cy);
        let sp = ''; for (let i = 0; i < 9; i++) { const a = -1.3 + i * 0.32, r = 230 + (i % 3) * 70, sx = cx + Math.cos(a) * r, sy = cy + Math.sin(a) * r * 0.8, s = 14 + (i % 3) * 8;
          sp += `<path d="M${sx},${sy - s * 2} L${sx + s * 0.5},${sy - s * 0.5} L${sx + s * 2},${sy} L${sx + s * 0.5},${sy + s * 0.5} L${sx},${sy + s * 2} L${sx - s * 0.5},${sy + s * 0.5} L${sx - s * 2},${sy} L${sx - s * 0.5},${sy - s * 0.5}Z" fill="#FFF6C8" stroke="#121317" stroke-width="4"/>`; }
        o = o.replace('SPARKS', sp); }
      if (o.includes('XRAY')) {   // a glowing see-through window on the door: 5 pin stacks, one gap off the line
        const X0 = 1560, Y0 = 560, R = 250; let g = `<defs><clipPath id="xc"><circle cx="${X0}" cy="${Y0}" r="${R}"/></clipPath><radialGradient id="xg"><stop offset="0.6" stop-color="#3FD2FF" stop-opacity="0.5"/><stop offset="1" stop-color="#3FD2FF" stop-opacity="0"/></radialGradient></defs>`;
        g += `<circle cx="${X0}" cy="${Y0}" r="${R + 60}" fill="url(#xg)"/><g clip-path="url(#xc)"><rect x="${X0 - R}" y="${Y0 - R}" width="${2 * R}" height="${2 * R}" fill="#0B1A2E"/>`;
        g += `<rect x="${X0 - 215}" y="${Y0 - 10}" width="430" height="190" rx="24" fill="#D8AD4F" stroke="#121317" stroke-width="10"/>`;
        const sh = Y0 + 10;
        [0, 0, -38, 0, 0].forEach((off, i) => { const px = X0 - 168 + i * 84; const kl = [120, 90, 140, 70, 110][i];
          g += `<rect x="${px - 28}" y="${sh - 190 + off}" width="56" height="${150}" rx="18" fill="#E5394B" stroke="#121317" stroke-width="8"/>`;
          g += `<rect x="${px - 28}" y="${sh + off}" width="56" height="${kl}" rx="18" fill="#2F6BFF" stroke="#121317" stroke-width="8"/>`;
          g += `<path d="M${px - 14},${sh - 300 + off} l28,0" stroke="#9AA3AD" stroke-width="40"/>`; });
        g += `<path d="M${X0 - R},${sh} L${X0 + R},${sh}" stroke="#FFD21F" stroke-width="10" stroke-dasharray="26 12"/></g>`;
        g += `<circle cx="${X0}" cy="${Y0}" r="${R}" fill="none" stroke="#121317" stroke-width="22"/><circle cx="${X0}" cy="${Y0}" r="${R}" fill="none" stroke="#3FD2FF" stroke-width="10"/>`;
        g += `<circle cx="${X0}" cy="${sh - 20}" r="70" fill="none" stroke="#FFD21F" stroke-width="12"/>`;
        o = o.replace('XRAY', g); }
      ov.innerHTML = o;
    }, { v: Object.assign({}, v, { t: null }), tsrc: v.t.toString() });
    await p.screenshot({ path: path.join(out, name + '_full.png') });
    console.log(name);
  }
  await b.close();
})();
