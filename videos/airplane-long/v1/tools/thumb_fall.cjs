// node tools/thumb_fall.cjs — airplane long thumbnail v2 (owner 2026-12-08 "thumbnails are awful"): our guy FALLING off the
// tower in home-made wings, panic face big, one wing snapping, feathers flying + "THEY ALL FELL." (research rules: big
// emotional face, visible stakes, ≤3 words). Output thumbs/thumbnail_C_falling.jpg (1280x720).
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.setContent(`<html><body style="margin:0"><svg id="s" width="1280" height="720" viewBox="0 0 1280 720"></svg></body></html>`);
  await p.addScriptTag({ path: path.resolve(__dirname, '../../../../lib/components/guide2d.js') });
  await p.evaluate(() => {
    const G = window.Guide2D, INK = '#121317';
    const pose = { x: 400, y: 800, s: 1.25, dir: 1, face: 0, expr: 'bugeyed', lean: -0.42, headTilt: 0.18,
      armL: { x: -170, y: -150, bend: 0.5 }, armR: { x: 250, y: -150, bend: -0.5 }, handL: 'open', handR: 'open',
      legL: { x: -70, y: 120, bend: 0.4 }, legR: { x: 90, y: 70, bend: -0.5 } };
    const hl = G.handPos(pose, 'L'), hr = G.handPos(pose, 'R');
    const wing = (sx, sy, hx, hy, side, broken) => {   // paper/feather wing from shoulder past the hand
      const dx = hx - sx, dy = hy - sy, tx = hx + dx * 0.55, ty = hy + dy * 0.55, nx = -dy * 0.32 * side, ny = dx * 0.32 * side;
      let o = `<path d="M${sx},${sy} L${tx},${ty} L${tx + nx},${ty + ny} L${sx + nx * 0.4},${sy + ny * 0.4 + 40}Z" fill="#F4EEDF" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
      for (let i = 1; i < 5; i++) { const u = i / 5; o += `<line x1="${sx + dx * u * 1.2}" y1="${sy + dy * u * 1.2}" x2="${sx + dx * u * 1.2 + nx * 0.9}" y2="${sy + dy * u * 1.2 + ny * 0.9}" stroke="#C9BFA6" stroke-width="5"/>`; }
      if (broken) o += `<path d="M${tx + 40},${ty - 90} l90,-30 l20,70 l-80,25Z" fill="#F4EEDF" stroke="${INK}" stroke-width="7" stroke-linejoin="round" transform="rotate(25 ${tx} ${ty})"/>`;
      return o;
    };
    let w = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4F86DB"/><stop offset="1" stop-color="#F7C79A"/></linearGradient></defs><rect width="1280" height="720" fill="url(#sky)"/>`;
    w += `<circle cx="1180" cy="90" r="70" fill="#FFE6A8" opacity="0.85"/>`;
    // the tower he just jumped off (left edge), battlements near the top
    w += `<rect x="-20" y="150" width="210" height="600" fill="#A39A8E" stroke="${INK}" stroke-width="8"/>`;
    for (let y = 190; y < 720; y += 48) { w += `<line x1="-20" y1="${y}" x2="190" y2="${y}" stroke="#7D756B" stroke-width="5"/>`; for (let x = (y / 48) % 2 ? 20 : 60; x < 190; x += 80) w += `<line x1="${x}" y1="${y - 48}" x2="${x}" y2="${y}" stroke="#7D756B" stroke-width="5"/>`; }
    for (let x = -20; x < 190; x += 70) w += `<rect x="${x}" y="105" width="44" height="50" fill="#A39A8E" stroke="${INK}" stroke-width="8"/>`;
    // clouds BELOW him = it's a long way down
    [[90, 690, 1.3], [430, 705, 1.0], [760, 700, 1.2]].forEach(([x, y, k]) => { w += `<g transform="translate(${x} ${y}) scale(${k})" fill="#FFFFFF" stroke="${INK}" stroke-width="6"><circle cx="0" cy="0" r="50"/><circle cx="60" cy="-25" r="60"/><circle cx="130" cy="0" r="48"/></g>`; });
    // speed lines ABOVE him (he is dropping)
    for (let i = 0; i < 7; i++) { const x = 300 + i * 70, y0 = 20 + (i % 3) * 30; w += `<line x1="${x}" y1="${y0}" x2="${x}" y2="${y0 + 120 + (i % 2) * 60}" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" opacity="0.75"/>`; }
    // feathers flying off
    [[250, 330, 20], [690, 120, -30], [760, 300, 40], [300, 560, -10], [640, 610, 60]].forEach(([x, y, r]) => { w += `<path d="M${x},${y} q30,-26 62,-8 q-30,22 -62,8Z" fill="#F4EEDF" stroke="${INK}" stroke-width="5" transform="rotate(${r} ${x} ${y})"/>`; });
    const shY = pose.y - 330 * pose.s;
    const body = wing(pose.x - 30, shY + 40, hl[0], hl[1], -1, false) + wing(pose.x + 30, shY + 40, hr[0], hr[1], 1, true) + G.draw(pose) + G.drawHands(pose);
    w += body;
    // two layers (outline first, clean fill on top) so the font's overlapping letter parts don't show as dark lines
    const T = (s, c, x, y, fs) => { const a = `x="${x}" y="${y}" text-anchor="end" font-family="Inter, Arial" font-weight="900" font-size="${fs}" transform="rotate(-3 ${x} ${y})"`;
      return `<text ${a} fill="${INK}" stroke="${INK}" stroke-width="22" stroke-linejoin="round">${s}</text><text ${a} fill="${c}">${s}</text>`; };
    w += T('THEY ALL', '#FFFFFF', 1255, 330, 128) + T('FELL.', '#FFD21F', 1255, 510, 185);
    document.getElementById('s').innerHTML = w;
  });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.resolve(__dirname, '../thumbs/thumbnail_C_falling.jpg'), type: 'jpeg', quality: 90 });
  await b.close();
})();
