// Thumbnail drafts for the long lock video (1280×720), made in code from our own scene + rig.
const { chromium } = require('playwright'); const fs = require('fs');
const G = require('/home/user/forge/lib/components/guide2d.js'); global.window = { Guide2D: G };
const D = require('/home/user/forge/lib/components/door2d.js');
const ev = JSON.parse(fs.readFileSync('/home/user/forge/videos/lock-short/assets/audio/v7_events_liam19.json'));
const A = {}; for (const [k, v] of Object.entries(ev.A)) A[k] = { start: v[0], end: v[1] };
const S = Object.assign({ hookIn: 0 }, ev.shots);
const INK = '#121317';
const font = `<link href="https://fonts.googleapis.com/css2?family=Inter:wght@800;900&display=swap" rel="stylesheet">`;
const txt = (x, y, size, fill, str, sw, anchor = 'start') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Inter" font-weight="900" font-size="${size}" fill="${fill}" stroke="#0B0C0F" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round" letter-spacing="-2">${str}</text>`;
// X-ray pin stacks (glowing): 5 stacks, one wrong (circled)
function xray(x, y, w, h) {
  let o = `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="#071A2E" opacity="0.92" stroke="#4FD1FF" stroke-width="6"/>`;
  o += `<rect x="${x + 40}" y="${y + h * 0.55}" width="${w - 80}" height="${h * 0.3}" rx="16" fill="#D8AD4F" stroke="${INK}" stroke-width="6"/>`;
  const sh = y + h * 0.55;
  [0, 1, 2, 3, 4].forEach((i) => {
    const cx = x + 80 + i * (w - 160) / 4, kp = [60, 40, 92, 52, 70][i], off = i === 2 ? 26 : 0;
    o += `<rect x="${cx - 18}" y="${y + 36}" width="12" height="${sh - y - 36 - 70 + off}" fill="#9AA3AD" opacity="0.7"/>`;
    o += `<rect x="${cx - 22}" y="${sh - 70 + off}" width="44" height="${70 - kp * 0.35}" rx="8" fill="#E0393E" stroke="${INK}" stroke-width="5"/>`;
    o += `<rect x="${cx - 22}" y="${sh - kp * 0.35 + off}" width="44" height="${kp * 0.35 + 40}" rx="8" fill="#1F4FE0" stroke="${INK}" stroke-width="5"/>`;
    if (i === 2) o += `<circle cx="${cx}" cy="${sh + off - 8}" r="62" fill="none" stroke="#FFD21F" stroke-width="10"/>`;
  });
  o += `<path d="M${x + 30},${sh} L${x + w - 30},${sh}" stroke="#2EE07A" stroke-width="6" stroke-dasharray="16 10"/>`;
  return o + `</g>`;
}
const scene = D.render('hookJam', 3.95, { S, A, DUR: ev.DUR, W: 1280, H: 720, cam: { cx: -40, cy: -300, z: 1.25 } });
const thumbA = `<svg width="1280" height="720" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">${scene}
<rect width="1280" height="720" fill="#05070F" opacity="0.15"/>${xray(735, 150, 500, 430)}
${txt(40, 140, 120, '#FFFFFF', '2,700', 16)}${txt(40, 250, 120, '#FFD21F', 'YEARS', 16)}</svg>`;
const thumbB = `<svg width="1280" height="720" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">${scene}
<rect width="1280" height="720" fill="#05070F" opacity="0.15"/>${xray(735, 150, 500, 430)}
${txt(40, 140, 112, '#FFFFFF', 'WRONG', 16)}${txt(40, 248, 112, '#FFD21F', 'KEY?', 16)}</svg>`;
(async () => {
  const b = await chromium.launch();
  for (const [name, svg] of [['thumb_A_2700_years', thumbA], ['thumb_B_wrong_key', thumbB]]) {
    const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
    await pg.setContent(`<html><head>${font}</head><body style="margin:0">${svg}</body></html>`); await pg.waitForTimeout(800);
    await pg.screenshot({ path: `${__dirname}/${name}.png` });
  }
  await b.close();
})();
