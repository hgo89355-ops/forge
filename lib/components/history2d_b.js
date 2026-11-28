/* History2D part B — the rest of the long lock video's 2D scenes (16:9): country montage, warded-lock explainer,
 * scared townsfolk, Bramah's workshop + toilet + lock model, the shop-window challenge, the dockyard + Chubb, the 1851
 * Great Exhibition, the ancient pin lock, the Yales, your front door (dive), the payoff and the epilogue.
 * Same look and helpers as History2D. Word anchors come from window.LL_WORDS (spoken-word timings).
 */
const History2DB = (function () {
  const H = window.History2D, G = window.Guide2D, D2 = window.Door2D, A2 = window.Ancient2D;
  const { f, clamp01, win, lerp, io, o3, sp, bump, hash, noise, blinkAt } = H.util;
  const { R, Pth, Circ, Txt, who, gait, standLegs, label, crown, coins, sack, stoneWall, arch, torch, zzz, dust, speedLines } = H;
  const INK = '#121317';
  // time of the n-th spoken word of a line (falls back to the line start)
  function wt(id, n, T) { const ws = (window.LL_WORDS || []).filter((w) => w.line === id); return ws.length ? ws[Math.min(n, ws.length - 1)].s : T[id][0]; }
  const wordIdx = (id, txt) => { const ws = (window.LL_WORDS || []).filter((w) => w.line === id); const i = ws.findIndex((w) => w.t.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(txt)); return Math.max(0, i); };
  const at = (id, txt, T) => wt(id, wordIdx(id, txt), T);
  const SC = {};

  // ---------- shared sets
  function timberStreet(t, x0, x1, lit) {   // a row of old timber-framed houses at night
    let o = '';
    for (let i = 0, x = x0; x < x1; i++, x += 620) {
      const h = 980 + (i % 3) * 90, wallC = ['#8C7A5E', '#7E6E54', '#958362'][i % 3];
      o += R(x, -h, 600, h, wallC, 7) + Pth(`M${x - 30},${-h} L${x + 300},${-h - 260} L${x + 630},${-h}Z`, '#4A3A34', 7);
      for (const [a, b] of [[x + 20, -h], [x + 580, -h]]) o += `<path d="M${a},${b} L${a},0" stroke="#3E2A1C" stroke-width="22"/>`;
      o += `<path d="M${x},${-h * 0.55} L${x + 600},${-h * 0.55}" stroke="#3E2A1C" stroke-width="22"/><path d="M${x + 20},${-h} L${x + 300},${-h * 0.55} L${x + 580},${-h}" stroke="#3E2A1C" stroke-width="16" fill="none"/>`;
      o += R(x + 200, -470, 200, 470, '#4E3424', 7, 6) + Circ(x + 370, -240, 10, '#C7A45A', 4);   // door
      const lw = lit ? lit(i) : (i % 2 ? '#F2C46A' : '#2A3050');
      o += R(x + 70, -h * 0.5 + 40, 110, 140, lw, 6) + R(x + 420, -h * 0.5 + 40, 110, 140, i % 3 ? '#2A3050' : '#F2C46A', 6);
      o += `<path d="M${x + 125},${-h * 0.5 + 40} L${x + 125},${-h * 0.5 + 180} M${x + 475},${-h * 0.5 + 40} L${x + 475},${-h * 0.5 + 180}" stroke="${INK}" stroke-width="6"/>`;
    }
    o += R(x0 - 200, 0, x1 - x0 + 400, 800, '#2B2A30', 0) + `<path d="M${x0 - 200},2 L${x1 + 200},2" stroke="${INK}" stroke-width="8"/>`;
    for (let i = 0; i < 40; i++) o += `<ellipse cx="${f(x0 + hash(i * 2) * (x1 - x0))}" cy="${f(40 + hash(i * 11) * 400)}" rx="${f(40 + hash(i) * 30)}" ry="12" fill="#35343C" stroke="#222127" stroke-width="4"/>`;
    return o;
  }
  function workshopSet(t, tint) {   // wooden workshop, bench, tool wall, window, lantern
    let o = R(-2400, -1500, 4800, 1500, tint || '#6A4E36', 0);
    for (let x = -2400; x < 2400; x += 120) o += `<path d="M${x},-1500 L${x},0" stroke="#523B28" stroke-width="5"/>`;
    o += R(-1500, -1150, 420, 360, '#1C2848', 8) + `<path d="M-1290,-1150 L-1290,-790 M-1500,-970 L-1080,-970" stroke="${INK}" stroke-width="12"/>` + Circ(-1180, -1060, 26, '#F3EED8', 4);
    // tool wall (saws, hammers, chisels)
    o += R(-700, -1250, 900, 460, '#8C6A45', 7, 6);
    for (let i = 0; i < 7; i++) { const x = -640 + i * 125; o += Circ(x, -1200, 7, INK, 0) + (i % 3 === 0 ? Pth(`M${x - 12},-1190 L${x + 12},-1190 L${x + 6},-930 L${x - 6},-930Z`, '#9AA3AD', 5) + R(x - 22, -1210, 44, 40, '#6B4423', 5, 6) : i % 3 === 1 ? R(x - 8, -1190, 16, 200, '#6B4423', 5) + R(x - 34, -1200, 68, 40, '#5A5F6B', 5, 4) : Pth(`M${x},-1190 L${x + 40},-1000 L${x - 40},-1000Z`, '#C7CDD4', 5)); }
    o += R(-2400, 0, 4800, 700, '#4A3424', 0) + `<path d="M-2400,2 L2400,2" stroke="${INK}" stroke-width="8"/>`;
    for (let x = -2400; x < 2400; x += 220) o += `<path d="M${x},2 L${x - 140},700" stroke="#3A2618" stroke-width="5"/>`;
    // bench
    o += R(-900, -400, 1300, 60, '#9C7448', 7, 6) + R(-860, -340, 50, 340, '#6E4A2A', 6) + R(310, -340, 50, 340, '#6E4A2A', 6);
    // hanging lantern
    o += `<path d="M300,-1500 L300,-1180" stroke="${INK}" stroke-width="6"/>` + Pth('M260,-1180 L340,-1180 L330,-1080 L270,-1080Z', '#FFD27A', 6) + Pth('M250,-1180 L350,-1180 L300,-1220Z', '#2A2C31', 5);
    return o;
  }
  // the toilet (1778): bowl + high cistern + pull chain; flush 0..1 shows the swirl
  function toilet(x, flush, pull) {
    let o = R(x - 90, -1060, 180, 120, '#6E4A2A', 7, 8) + `<path d="M${x + 60},-940 L${x + 60},${-590 + 40 * pull}" stroke="${INK}" stroke-width="5"/>` + Circ(x + 60, -580 + 40 * pull, 14, '#C7CDD4', 5);
    o += `<path d="M${x - 40},-940 L${x - 40},-380" stroke="${INK}" stroke-width="20"/><path d="M${x - 40},-940 L${x - 40},-380" stroke="#B9BFC7" stroke-width="10"/>`;
    o += Pth(`M${x - 130},-400 L${x + 130},-400 Q${x + 120},-230 ${x + 50},-200 L${x + 60},0 L${x - 60},0 L${x - 50},-200 Q${x - 120},-230 ${x - 130},-400Z`, '#F4F1EA', 7);
    o += R(x - 140, -420, 280, 30, '#8C6A45', 6, 12);
    if (flush > 0 && flush < 1) { const a = flush * 12; o += `<g opacity="${f(Math.sin(flush * Math.PI))}"><path d="M${x - 70},-395 Q${x},${-360 + 10 * Math.sin(a)} ${x + 70},-395" stroke="#4FA8E8" stroke-width="10" fill="none"/>` + Circ(x + 30 * Math.cos(a), -380, 8, '#8FD3FF', 3) + Circ(x - 30 * Math.cos(a), -380, 6, '#8FD3FF', 3) + '</g>'; }
    return o;
  }
  // big old iron lock (front) carried as a prop
  function oldLock(x, y, s = 1) { return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">` + R(-70, -60, 140, 120, '#4A4E58', 6, 14) + Pth('M-44,-60 Q-44,-130 0,-130 Q44,-130 44,-60', 'none', 14) + `<path d="M-44,-60 Q-44,-130 0,-130 Q44,-130 44,-60" stroke="#7C8290" stroke-width="8" fill="none"/>` + Pth('M-10,-12 A12,12 0 1 1 10,-12 L16,30 L-16,30Z', INK, 0) + '</g>'; }

  // ---- country montage: map with robberies popping, then the two strolling down a street with loot
  SC.country = (t, T) => {
    const t0 = T.n1[0], tStreet = at('n1', 'like', T) - 0.15;
    if (t < tStreet) {
      let w = R(-2000, -1200, 4000, 2400, '#1A2236', 0);
      for (let i = 0; i < 20; i++) w += `<path d="M${-2000 + i * 200},-1200 L${-2000 + i * 200},1200" stroke="#202A40" stroke-width="3"/>` + `<path d="M-2000,${-1200 + i * 120} L2000,${-1200 + i * 120}" stroke="#202A40" stroke-width="3"/>`;
      // a stylised island (Britain-ish blob, not a real map) on old parchment
      w += Pth('M-260,-860 Q-60,-940 40,-820 Q120,-700 60,-560 Q220,-470 260,-300 Q420,-160 380,40 Q520,160 460,320 Q300,420 80,380 Q-120,440 -300,380 Q-180,240 -260,120 Q-420,40 -340,-120 Q-240,-240 -330,-380 Q-420,-560 -300,-640 Q-380,-780 -260,-860Z', '#D9C7A0', 8);
      w += Txt(0, -20, 'ENGLAND', 54, '#8C6A45', 'opacity="0.6"');
      const pins = [['house', -180, -640, 'houses'], ['shop', 160, -360, 'shops'], ['ware', 260, 160, 'warehouses'], ['house', -150, 120, 'into'], ['shop', 0, 300, 'warehouses'], ['house', -260, -300, 'thieves'], ['ship', 470, -60, 'walking']];
      pins.forEach(([k, x, y, word], i) => {
        const a = sp(win(t, at('n1', word, T) + (i > 2 ? 0.25 : 0), at('n1', word, T) + 0.45 + (i > 2 ? 0.25 : 0)), 0.8);
        if (a <= 0) return;
        let ic = '';
        if (k === 'house') ic = R(-40, -50, 80, 60, '#C9B48A', 5) + Pth('M-50,-50 L0,-90 L50,-50Z', '#7A3A2A', 5);
        if (k === 'shop') ic = R(-50, -60, 100, 70, '#9C7448', 5) + R(-40, -40, 80, 30, '#F2C46A', 4) + R(-55, -72, 110, 16, '#B0262B', 4);
        if (k === 'ware') ic = R(-60, -70, 120, 80, '#6E6A60', 5) + R(-25, -40, 50, 50, '#3E2A1C', 4);
        if (k === 'ship') ic = Pth('M-60,-10 L60,-10 L40,14 L-40,14Z', '#6B4423', 5) + `<path d="M0,-10 L0,-90" stroke="${INK}" stroke-width="6"/>` + Pth('M4,-86 L50,-30 L4,-30Z', '#F4F1EA', 4);
        w += `<g transform="translate(${x} ${y}) scale(${f(a)})">${ic}<g transform="translate(36 -60) rotate(-14)">` + R(-58, -20, 116, 38, '#E0393E', 5, 8) + Txt(0, 10, 'ROBBED', 26, '#FFFFFF') + '</g></g>';
      });
      // the two thieves running across the map with growing sacks
      const u = win(t, t0, tStreet), px = lerp(-420, 420, u), py = lerp(-700, 300, u);
      w += who('guide', gait(u * 3000, 'run', t, { x: px, y: py, s: 0.42, dir: 1, face: 0.6, expr: 'confident', outfit: G.defaults && undefined }));
      w += who('buddy', gait(u * 3000 + 60, 'run', t, { x: px - 90, y: py - 20, s: 0.42, dir: 1, face: 0.6, expr: 'confident' }));
      const cam = { cx: lerp(-40, 60, u), cy: lerp(-300, -160, u), z: lerp(0.7, 0.8, io(u)) };
      return { world: w, cam, lights: [[px, py - 80, 700, 0.4]], bg: '#1A2236', dark: 0.3 };
    }
    // the street: they stroll out with loot like they own the place; a neighbour gapes from a window
    const u = t - tStreet;
    let w = timberStreet(t, -2000, 2200);
    const x = -500 + u * 230;
    const g = gait(u * 230, 'walk', t, { x, y: 60, s: 1, dir: 1, face: 0.5, expr: 'confident', blink: blinkAt(t, 2.2, 1), armR: { x: 40, y: 20, bend: -0.5 }, handR: 'fist' });
    const b = gait(u * 230 + 85, 'walk', t, { x: x - 230, y: 60, s: 1, dir: 1, face: 0.5, expr: 'confident', blink: blinkAt(t, 2.6, 2), armR: { x: 30, y: 30, bend: -0.5 }, handR: 'fist' });
    const hp = G.handPos(g, 'R'), hb = G.handPos(b, 'R');
    w += who('buddy', b) + sack(hb[0] + 10, hb[1] - 20, 1.1, '£') + who('guide', g);
    w += `<g transform="translate(${f(hp[0])} ${f(hp[1])})">` + Pth('M-6,0 L6,0 L10,-120 L-10,-120Z', '#F2C230', 5) + Circ(0, -128, 16, '#F2C230', 5) + Pth('M-30,10 L30,10 L20,0 L-20,0Z', '#F2C230', 5) + '</g>';   // a stolen candlestick
    // neighbour in the window (house 1, left window) watching, horrified
    w += `<g clip-path="url(#hb-win)"><defs><clipPath id="hb-win"><rect x="${-2000 + 620 + 70}" y="${-(980 + 90) * 0.5 + 40}" width="110" height="140"/></clipPath></defs>` + who('citizen', { x: -2000 + 620 + 125, y: -(1070) * 0.5 + 40 + 330, s: 0.7, dir: 1, face: 0.5, expr: 'worried', armR: { x: 30, y: 40, bend: -0.5 }, armL: { x: -20, y: 50 } }) + '</g>';
    const lights = [[-1300, -380, 520, 0.6], [-680, -490, 400, 0.5], [600, -500, 420, 0.5], [x - 100, -300, 520, 0.45, '#9DB4FF']];
    return { world: w, cam: { cx: x - 40, cy: -420, z: 1.12 }, lights, bg: '#141018', dark: 0.5 };
  };

  // ---- the warded lock explainer (end-on view: ward rings, a key bit sweeping round), skeleton key, any door
  function wardLock(cx, cy, ang, kind, hit) {   // kind: 'right' | 'skeleton' | 'wrong'
    let o = Circ(cx, cy, 330, '#3A3E48', 9) + Circ(cx, cy, 300, '#4A4E58', 0);
    for (let i = 0; i < 6; i++) o += Circ(cx + 300 * Math.cos(i * 1.047 + 0.5), cy + 300 * Math.sin(i * 1.047 + 0.5), 12, '#7C8290', 4);
    // wards: arcs at radii 120 and 200 (gap at the bottom so the key can enter)
    const arc = (r, col) => { const a0 = Math.PI / 2 + 0.35, a1 = Math.PI / 2 - 0.35 + Math.PI * 2; const p = (a) => `${f(cx + r * Math.cos(a))},${f(cy + r * Math.sin(a))}`; return `<path d="M${p(a0)} A${r},${r} 0 1 1 ${p(a1)}" stroke="${INK}" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M${p(a0)} A${r},${r} 0 1 1 ${p(a1)}" stroke="${col}" stroke-width="18" fill="none" stroke-linecap="round"/>`; };
    o += arc(120, hit ? '#E0393E' : '#C7CDD4') + arc(205, hit ? '#E0393E' : '#C7CDD4');
    // the bolt (slides right when the key comes round)
    // key: shaft end-on at the centre + a bit (radial bar) with notches where the wards are
    const c = Math.cos(ang), s = Math.sin(ang), Pt = (r, w) => [cx + c * r - s * w, cy + s * r + c * w];
    const seg = (r0, r1, col) => { const a = Pt(r0, -22), b = Pt(r1, -22), cc = Pt(r1, 22), d = Pt(r0, 22); return Pth(`M${f(a[0])},${f(a[1])} L${f(b[0])},${f(b[1])} L${f(cc[0])},${f(cc[1])} L${f(d[0])},${f(d[1])}Z`, col, 6); };
    const col = kind === 'skeleton' ? '#E8C35A' : kind === 'wrong' ? '#C9A26A' : '#D3D9E0';
    if (kind === 'skeleton') { o += seg(30, 290, 'none').replace('fill="none"', 'fill="none" stroke-dasharray="0"'); o += seg(255, 290, col); const a = Pt(30, 0), b = Pt(255, 0); o += `<path d="M${f(a[0])},${f(a[1])} L${f(b[0])},${f(b[1])}" stroke="${INK}" stroke-width="12"/><path d="M${f(a[0])},${f(a[1])} L${f(b[0])},${f(b[1])}" stroke="${col}" stroke-width="4"/>`; }
    else if (kind === 'wrong') o += seg(30, 290, col);
    else o += seg(30, 95, col) + seg(145, 180, col) + seg(230, 290, col);
    o += Circ(cx, cy, 44, col, 7) + Circ(cx, cy, 14, INK, 0);
    return o;
  }
  SC.warded = (t, T) => {
    const tLock = T.n3[0], tWards = at('n3', 'wards', T), tRight = at('n3', 'right', T), tFile = at('n4', 'file', T), tSkel = at('n4', 'skeleton', T),
      tSkips = T.n5[0], tAny = at('n5', 'one', T);
    // (a) n2: "locks back then were a joke" — our guy holds up a big old lock, deadpan to camera
    if (t < tLock) {
      let w = workshopSet(t, '#4E3A2A');
      const p = { x: 0, y: 60, s: 1.1, dir: 1, face: 0.1, expr: t > at('n2', 'joke', T) ? 'deadpan' : 'suspicious', ...standLegs(32), armR: { x: 60, y: -10, bend: -0.5 }, handR: 'grip', blink: blinkAt(t, 2.4) };
      const lift = sp(win(t, T.n2[0] - 0.1, T.n2[0] + 0.4), 0.8);
      p.armR.y = lerp(100, -10, lift);
      const hp = G.handPos(p, 'R');
      w += who('guide', p) + oldLock(hp[0] + 20, hp[1] + 50, 1.3);
      // "you'd never guess his day job": a mystery portrait pops up beside him
      if (T.n2b && t > T.n2b[0]) { const a = sp(win(t, T.n2b[0] + 0.1, T.n2b[0] + 0.45), 0.8); w += `<g transform="translate(480 -560) rotate(4) scale(${f(a)})">` + R(-170, -220, 340, 440, '#F1E6C8', 9, 10) + R(-140, -190, 280, 300, '#3A3240', 6) + Circ(0, -110, 70, '#1A161E', 0) + Pth('M-110,110 Q0,-40 110,110Z', '#1A161E', 0) + Txt(0, -60, '?', 150, '#FFD21F', `stroke="${INK}" stroke-width="8" paint-order="stroke"`) + Txt(0, 175, 'THE FIXER', 46, '#5E3C1E') + '</g>'; }
      // the shackle just falls off when he shakes it
      if (t > at('n2', 'joke', T)) w += Txt(hp[0] + 120, hp[1] - 120, '?', 0, 'none');
      return { world: w, cam: { cx: lerp(60, 220, io(win(t, T.n2b ? T.n2b[0] : tLock, (T.n2b ? T.n2b[0] : tLock) + 0.5))), cy: -380, z: lerp(1.25, 1.15, win(t, T.n2[0], tLock)) }, lights: [[300, -1100, 900, 0.8], [0, -400, 600, 0.5]], bg: '#1A1410', dark: 0.45 };
    }
    // (b) the lock, end-on: wards + the right key sweeps round; (c) the file; (d) skeleton sweeps through every wall
    if (t < tAny - 0.1) {
      let w = R(-2000, -1200, 4000, 2400, '#22252E', 0) + `<g opacity="0.35">${(() => { let g = ''; for (let i = 0; i < 30; i++) g += `<path d="M${-2000 + i * 140},-1200 L${-2000 + i * 140},1200" stroke="#2C3040" stroke-width="3"/>`; return g; })()}</g>`;
      const cx = -60, cy = -40;
      let kind = 'right', ang = Math.PI / 2, hit = false;
      if (t < tFile) { ang = Math.PI / 2 - Math.PI * 2 * io(win(t, tRight, tRight + 1.3)); }
      else if (t < tSkips) { kind = t < tSkel - 0.1 ? 'right' : 'skeleton'; ang = Math.PI / 2; }
      else { kind = 'skeleton'; ang = Math.PI / 2 - Math.PI * 2 * io(win(t, tSkips, tSkips + 1.0)); }
      if (t >= tFile && t < tSkips) {   // close-up of the key bit being filed down
        const u = win(t, tFile, tSkel - 0.1);
        const bx = 0, by = -60;
        w += R(bx - 700, by - 40, 560, 80, '#D3D9E0', 7, 14) + Circ(bx - 760, by, 90, '#D3D9E0', 8) + Circ(bx - 790, by, 30, '#22252E', 6);
        // the bit: full block → skeleton (middle cut away)
        const cut = clamp01(u * 1.1);
        w += R(bx - 160, by - 40, 300, 280, '#D3D9E0', 7, 6);
        if (cut > 0) w += R(bx - 130, by + 40, 230, lerp(0, 170, cut), '#22252E', 0) + R(bx - 160, by + 40, lerp(0, 30, cut), lerp(0, 170, cut), '#22252E', 0);
        const fx = bx - 40 + 120 * Math.sin(t * 22), fy = by + 60 + cut * 150;
        if (t < tSkel - 0.1) { w += `<g transform="translate(${f(fx)} ${f(fy)}) rotate(-8)">` + R(-260, -18, 360, 36, '#7C8290', 6, 6) + `<path d="M-250,-10 L90,-10 M-250,0 L90,0 M-250,10 L90,10" stroke="#5A5F6B" stroke-width="3"/>` + R(100, -24, 200, 48, '#6B4423', 6, 10) + '</g>';
          for (let i = 0; i < 6; i++) { const a = hash(Math.floor(t * 30) + i) * Math.PI - Math.PI; w += `<path d="M${f(fx - 100)},${f(fy)} l${f(Math.cos(a) * 70)},${f(Math.sin(a) * 70)}" stroke="#FFD27A" stroke-width="5" stroke-linecap="round"/>`; } }
        w += label('SKELETON KEY', bx + 380, by - 200, win(t, tSkel - 0.1, tSkel + 0.2), { size: 56, color: '#B8860B', dot: [bx + 120, by + 60] });
        return { world: w, cam: { cx: -220, cy: 20, z: lerp(1.05, 1.15, win(t, tFile, tSkips)) }, lights: [[-200, 0, 900, 0.7]], bg: '#22252E', dark: 0.25 };
      }
      w += wardLock(cx, cy, ang, kind, hit);
      w += label('WARDS', cx + 560, cy - 260, win(t, tWards - 0.1, tWards + 0.15), { size: 56, dot: [cx + 145, cy - 160] });
      w += label(kind === 'skeleton' ? 'SKELETON KEY' : 'THE RIGHT KEY', cx - 560, cy + 300, win(t, kind === 'skeleton' ? tSkips : tRight - 0.1, (kind === 'skeleton' ? tSkips : tRight) + 0.2), { size: 48, color: kind === 'skeleton' ? '#B8860B' : '#1E9E57' });
      // bolt slides out when the key has gone round
      const bolt = kind === 'skeleton' ? io(win(t, tSkips + 0.8, tSkips + 1.1)) : io(win(t, tRight + 1.1, tRight + 1.4));
      w += R(cx + 340 - 120 * (1 - bolt), cy + 120, 300, 70, '#9AA3AD', 7, 8);
      return { world: w, cam: { cx: cx + 60, cy: cy + 40, z: lerp(1.08, 1.16, win(t, tLock, tAny)) }, lights: [[cx, cy, 900, 0.7]], bg: '#22252E', dark: 0.25 };
    }
    // (e) one key, almost any door: he strolls down a street, each door pops open as he passes
    const u = t - (tAny - 0.1);
    let w = timberStreet(t, -800, 3000);
    const x = -300 + u * 520;
    const g = gait(u * 520, 'walk', t, { x, y: 60, s: 1, dir: 1, face: 0.5, expr: 'confident', armR: { x: 70, y: 40, bend: -0.5 }, handR: 'fist', blink: blinkAt(t, 2.0) });
    // doors (at x0 + 200 .. +400 of each house) swing open when he reaches them
    for (let i = 0; i < 6; i++) { const dx = -800 + i * 620 + 300; if (x > dx - 120) { const a = sp(win(t, (dx - 120 + 300) / 520 + tAny - 0.1, (dx - 120 + 300) / 520 + tAny + 0.25), 0.7); w += Pth(`M${dx - 100},-470 L${f(dx - 100 + 200 * (1 - 0.8 * a))},${f(-470 - 30 * a)} L${f(dx - 100 + 200 * (1 - 0.8 * a))},${f(30 * a)} L${dx - 100},0Z`, '#2A1C14', 0) + R(dx - 100, -470, 200, 470, '#F3D9A4', 0) + Pth(`M${dx - 100},-470 L${f(dx - 100 + 200 * (1 - 0.8 * a))},${f(-470 - 40 * a)} L${f(dx - 100 + 200 * (1 - 0.8 * a))},${f(40 * a)} L${dx - 100},0Z`, '#4E3424', 6); } }
    const hp = G.handPos(g, 'R');
    w += who('guide', g) + `<g transform="translate(${f(hp[0])} ${f(hp[1])}) rotate(-60)">` + Circ(0, 0, 18, '#E8C35A', 5) + R(14, -5, 70, 10, '#E8C35A', 4) + R(76, -5, 10, 22, '#E8C35A', 3) + '</g>';
    return { world: w, cam: { cx: x + 80, cy: -420, z: 1.0 }, lights: [[x + 100, -500, 700, 0.5, '#9DB4FF'], [x + 500, -300, 500, 0.6]], bg: '#141018', dark: 0.5 };
  };

  // ---- scared: a man in a nightcap barricades his door; years tick by; "so who finally fixed it?"
  SC.scared = (t, T) => {
    const tYears = at('n6', 'and', T), tWho = T.n7[0];
    let w = R(-2400, -1500, 4800, 1500, '#3E3440', 0) + stoneWall(-2400, 2400, -1500, 0, '#4A4050', '#3C3442', 160, 64);
    w += R(-2400, 0, 4800, 700, '#4A3424', 0) + `<path d="M-2400,2 L2400,2" stroke="${INK}" stroke-width="8"/>`;
    w += R(240, -760, 360, 760, '#5E3C1E', 7, 4) + Circ(540, -380, 12, '#C7A45A', 5);   // door
    // chair wedged under the handle
    const chair = io(win(t, T.n6[0] + 0.2, T.n6[0] + 0.7));
    w += `<g transform="translate(${f(lerp(-200, 420, chair))} 0) rotate(${f(lerp(0, 24, chair))} 0 0)">` + R(-60, -260, 20, 260, '#6E4A2A', 5) + R(40, -260, 20, 260, '#6E4A2A', 5) + R(-70, -280, 140, 26, '#8C6A45', 5) + R(-60, -520, 20, 260, '#6E4A2A', 5) + '</g>';
    // planks nailed across
    const pl = [0, 1, 2].map((i) => sp(win(t, tYears + 0.4 + i * 0.5, tYears + 0.6 + i * 0.5), 0.8));
    pl.forEach((a, i) => { if (a > 0) w += `<g transform="translate(420 ${-620 + i * 220}) rotate(${-14 + i * 12}) scale(${f(a)})">` + R(-260, -26, 520, 52, '#9C7448', 6, 4) + Circ(-220, 0, 6, INK, 0) + Circ(220, 0, 6, INK, 0) + '</g>'; });
    // calendar on the wall ticking from 1671 to 1784
    const yr = Math.round(lerp(1671, 1784, io(win(t, tYears + 0.2, tWho - 0.2))));
    w += R(-620, -880, 300, 260, '#F4F1EA', 7, 10) + R(-620, -880, 300, 60, '#B0262B', 7, 10) + Txt(-470, -680, yr, 92, INK);
    // the citizen: candle in hand, trembling; at the end turns to camera, shrugs
    const shrug = io(win(t, tWho, tWho + 0.3));
    const p = { x: -80, y: 60, s: 1.05, dir: 1, face: lerp(0.6, 0, shrug), expr: shrug > 0.5 ? 'worried' : 'worried', ...standLegs(28), bob: noise(t * 25, 3) * 3 * (1 - shrug),
      armR: { x: 30, y: 40, bend: -0.5 }, handR: 'grip', armL: { x: -40, y: 70 }, blink: blinkAt(t, 1.7) };
    if (shrug > 0) { p.armR = { x: lerp(30, 80, shrug), y: lerp(40, -20, shrug), bend: -0.6 }; p.armL = { x: lerp(-40, -80, shrug), y: lerp(70, -20, shrug), bend: 0.6 }; p.handR = p.handL = 'open'; }
    w += who('citizen', p);
    const hp = G.handPos(p, 'R');
    if (shrug < 0.5) w += R(hp[0] - 12, hp[1] - 70, 24, 70, '#EDE6D6', 4, 4) + Pth(`M${f(hp[0] - 9)},${f(hp[1] - 70)} Q${f(hp[0] - 12)},${f(hp[1] - 100)} ${f(hp[0])},${f(hp[1] - 120)} Q${f(hp[0] + 12)},${f(hp[1] - 100)} ${f(hp[0] + 9)},${f(hp[1] - 70)}Z`, '#FFB347', 4);
    if (shrug > 0) w += Txt(-80, -620, '?', 140, '#FFD21F', `stroke="${INK}" stroke-width="8" paint-order="stroke" opacity="${f(shrug)}"`);
    return { world: w, cam: { cx: lerp(0, -100, win(t, T.n6[0], tWho)), cy: -430, z: lerp(1.0, 1.15, io(win(t, T.n6[0], T.n7[1]))) }, lights: [[hp[0], hp[1] - 100, 600, shrug < 0.5 ? 0.9 : 0.4], [-470, -900, 400, 0.3]], bg: '#141018', dark: 0.62 };
  };

  // ---- Bramah's workshop: the toilet, the patent, then he turns to the lock
  SC.workshop = (t, T) => {
    const tToilet = at('b2', 'toilet', T), tPat = at('b3', 'patented', T), tLockT = T.b4[0];
    let w = workshopSet(t);
    const pull = bump(t, tToilet - 0.2, tToilet + 0.4), flush = win(t, tToilet, tToilet + 1.6);
    w += toilet(620, flush, pull);
    // a broken warded lock on the bench
    w += oldLock(-500, -460, 0.9);
    // Bramah
    let p = { x: 200, y: 60, s: 1.05, dir: -1, face: -0.2, expr: 'confident', ...standLegs(30), blink: blinkAt(t, 2.5), armR: { x: -30, y: 100 }, armL: { x: 30, y: 100 } };
    if (t < T.b2[0]) { const turn = io(win(t, T.b1[0], T.b1[0] + 0.4)); p.face = lerp(-0.6, 0.1, turn); }
    else if (t < tLockT) {   // proud of the toilet: hand on the chain
      p.dir = 1; p.face = 0.3; p.expr = 'proud';
      p.x = 470; p.armR = G.reach(Object.assign({}, p), 'R', [680, -580 + 40 * pull]); p.handR = 'grip';
    } else {   // turns to the lock: rolls up sleeves, determined, leans in
      const u = io(win(t, tLockT, tLockT + 0.5));
      p.dir = -1; p.face = -0.5; p.expr = 'determined'; p.x = lerp(200, -180, u); p.lean = 0.15 * u;
      p.armR = { x: -50, y: lerp(100, 40, u), bend: 0.4 }; p.armL = { x: -30, y: lerp(100, 50, u), bend: 0.4 }; p.handR = p.handL = 'fist';
      if (u > 0 && u < 1) Object.assign(p, gait((1 - u) * 380, 'walk', t, { x: p.x, dir: -1, face: -0.5, expr: 'determined' }));
    }
    w += who('bramah', p);
    w += label('JOSEPH BRAMAH', 200, -720, win(t, T.b1[0] + 0.3, T.b1[0] + 0.6) * (1 - win(t, T.b2[0] + 0.6, T.b2[0] + 0.9)), { size: 50 });
    w += label('cabinet-maker', 200, -630, win(t, at('b1', 'cabinet', T), at('b1', 'cabinet', T) + 0.3) * (1 - win(t, T.b2[0] + 0.6, T.b2[0] + 0.9)), { size: 34 });
    // our guy peeks in at the window: deadpan stare at camera on "toilet"
    const peek = io(win(t, tToilet + 0.1, tToilet + 0.4)) * (1 - io(win(t, tPat - 0.2, tPat)));
    if (peek > 0) w += who('guide', { x: lerp(1300, 980, peek), y: 60, s: 1.05, dir: -1, face: lerp(-0.6, 0, io(win(t, tToilet + 0.4, tToilet + 0.7))), expr: 'deadpan', ...standLegs(30), blink: 0 });
    // the patent scroll (1778)
    const pa = sp(win(t, tPat - 0.15, tPat + 0.35), 0.8) * (1 - win(t, tLockT - 0.2, tLockT));
    if (pa > 0) w += `<g transform="translate(-200 -760) scale(${f(pa)}) rotate(-4)">` + R(-300, -200, 600, 400, '#F1E6C8', 8, 10) + Txt(0, -110, 'PATENT', 70, '#5E3C1E') + Txt(0, -30, 'WATER CLOSET', 44, '#5E3C1E') + Txt(0, 60, '1778', 80, '#B0262B') +
      Circ(200, 130, 56, '#B0262B', 6) + Txt(200, 148, 'J.B.', 38, '#F1E6C8') + '</g>';
    let cam = { cx: lerp(150, 250, win(t, T.b1[0], T.b2[0])), cy: -480, z: 1.05 };
    if (t > T.b2[0]) cam = { cx: lerp(350, 450, win(t, T.b2[0], tPat)), cy: -500, z: lerp(0.95, 1.0, win(t, T.b2[0], tPat)) };
    if (t > tPat - 0.2) cam = { cx: lerp(0, -100, win(t, tPat, tLockT)), cy: -560, z: 0.9 };
    if (t > tLockT) cam = { cx: lerp(-100, -330, io(win(t, tLockT, T.b4[1]))), cy: -480, z: lerp(0.9, 1.2, io(win(t, tLockT, T.b4[1]))) };
    return { world: w, cam, lights: [[300, -1100, 1000, 0.85], [-300, -400, 700, 0.5], [-1290, -970, 400, 0.4, '#9DB4FF']], bg: '#1A1410', dark: 0.5 };
  };

  // ---- the Bramah lock idea, as a simple model: a key pushes sliders down; every notch must meet the gate line
  SC.bramahModel = (t, T) => {
    const tPush = at('b5', 'pushes', T), tExact = at('b5', 'exactly', T), tAll = at('b5', 'all', T), tWrong = T.b6[0], tNo = at('b6', 'nothing', T);
    let w = R(-2000, -1200, 4000, 2400, '#2A2E3A', 0);
    for (let i = 0; i < 30; i++) w += `<path d="M${-2000 + i * 140},-1200 L${-2000 + i * 140},1200" stroke="#323748" stroke-width="3"/>`;
    const N = 6, X0 = -500, DX = 200, GATE = 40;
    const need = [120, 60, 170, 90, 140, 40];                  // how far each slider must go down
    const wrong = t > tWrong - 0.1;
    const keyD = wrong ? [120, 60, 230, 90, 80, 40] : need;      // wrong key: one too far, one not far enough
    const k = wrong ? io(win(t, tWrong, tWrong + 0.6)) : io(win(t, tPush, tExact + 0.3));
    const tube = lerp(-980, -500, k);                              // bottom of the key tube; prong i is (140 + keyD[i]) long
    const downs = keyD.map((d) => Math.max(0, tube + 500 + d));
    const done = k > 0.98;
    const allOK = done && downs.every((d, i) => Math.abs(d - need[i]) < 4);
    const turnOK = allOK && t > tAll;
    const tr = turnOK ? io(win(t, tAll, tAll + 0.5)) : (wrong && t > tNo ? 0.05 * Math.sin((t - tNo) * 40) * Math.exp(-(t - tNo) * 2) : 0);
    w += `<g transform="rotate(${f(tr * 18)} 0 ${GATE})">`;
    w += R(-640, -460, 1280, 820, '#C49A5B', 9, 30);
    w += `<path d="M-640,${GATE} L640,${GATE}" stroke="#FFD21F" stroke-width="16" stroke-dasharray="40 18"/>`;
    for (let i = 0; i < N; i++) {
      const x = X0 + i * DX, down = downs[i], notchY = GATE - need[i] + down;   // each slider's notch sits need[i] above the line
      const ok = Math.abs(notchY - GATE) < 4;
      const col = done ? (ok ? '#1E9E57' : '#E0393E') : '#D3D9E0';
      let sp_ = `M${x},300`; for (let j = 0; j < 8; j++) sp_ += ` L${x + (j % 2 ? 30 : -30)},${f(lerp(300, 120 + down, (j + 1) / 8))}`;
      w += `<path d="${sp_}" stroke="${INK}" stroke-width="9" fill="none"/><path d="${sp_}" stroke="#9AA3AD" stroke-width="4" fill="none"/>`;
      w += R(x - 34, -360 + down, 68, 480, col, 7, 8);
      w += R(x - 40, notchY - 18, 80, 36, '#3A2A1A', 0);
      if (done && !ok) w += Txt(x + 70, notchY + 18, '✕', 56, '#E0393E', `stroke="${INK}" stroke-width="5" paint-order="stroke"`);
    }
    w += '</g>';
    w += R(-640, tube - 120, 1280, 120, '#D3D9E0', 8, 20);
    for (let i = 0; i < N; i++) w += R(X0 + i * DX - 22, tube, 44, 140 + keyD[i], '#D3D9E0', 6, 6);
    w += label('SLIDERS', 820, -300, win(t, at('b5', 'sliders', T) - 0.1, at('b5', 'sliders', T) + 0.2), { size: 48, dot: [X0 + 5 * DX + 34, -200] });
    w += label('THE LINE', 830, GATE, win(t, tExact - 0.1, tExact + 0.2), { size: 48, color: '#B8860B', dot: [640, GATE] });
    if (turnOK) w += label('TURNS!', 0, -720, win(t, tAll + 0.2, tAll + 0.4), { size: 64, color: '#1E9E57' });
    if (wrong && t > tNo) w += label('NOTHING TURNS', 0, -720, win(t, tNo, tNo + 0.2), { size: 60, color: '#E0393E' });
    return { world: w, cam: { cx: 80, cy: -160, z: lerp(0.78, 0.84, win(t, T.b5[0], T.b6[1])) }, lights: [[0, -200, 1300, 0.8]], bg: '#2A2E3A', dark: 0.2 };
  };

  // ---- the shop window challenge, then inside: our guy picks at it for years (seasons pass, beard grows)
  function shopFront(t, lockGlow) {
    let o = R(-1400, -1500, 2800, 1500, '#2E3A52', 0) + stoneWall(-2400, -1000, -1500, 0, '#3A3E4E', '#2B2E3B') + stoneWall(1000, 2400, -1500, 0, '#3A3E4E', '#2B2E3B');
    o += R(-1000, -1250, 2000, 1250, '#2F4A3E', 8) + R(-940, -1220, 1880, 150, '#1E3A30', 6) + Txt(0, -1120, 'J. BRAMAH · LOCKS', 84, '#E8C35A');
    o += R(-900, -1000, 1100, 700, '#F2C46A', 8) + `<path d="M-350,-1000 L-350,-300 M-900,-650 L200,-650" stroke="${INK}" stroke-width="14"/>`;
    o += R(300, -980, 480, 980, '#5E3C1E', 8, 6) + Circ(700, -480, 14, '#C7A45A', 5);
    o += R(-920, -320, 1140, 60, '#5E3C1E', 7);
    o += R(-2400, 0, 4800, 800, '#2B2A30', 0) + `<path d="M-2400,2 L2400,2" stroke="${INK}" stroke-width="8"/>`;
    // the lock on a cushion in the window + the placard
    o += Pth('M-760,-330 Q-640,-400 -520,-330Z', '#7C2CB5', 6) + challengeLock(-640, -400, 0.9, lockGlow);
    o += `<g transform="translate(-80 -560) rotate(3)">` + R(-200, -150, 400, 300, '#F4F1EA', 7, 6) + Txt(0, -70, '200', 92, '#B0262B') + Txt(0, 0, 'GUINEAS', 52, INK) + Txt(0, 60, 'to whoever can', 30, INK) + Txt(0, 100, 'PICK THIS LOCK', 36, INK) + '</g>';
    return o;
  }
  function challengeLock(x, y, s, glow) {   // Bramah's padlock: round body, tube keyhole
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">` + (glow ? Circ(0, 0, 150, '#FFE28A', 0, `opacity="${f(0.35 * glow)}"`) : '') + `<path d="M-60,-40 Q-60,-150 0,-150 Q60,-150 60,-40" stroke="${INK}" stroke-width="30" fill="none"/><path d="M-60,-40 Q-60,-150 0,-150 Q60,-150 60,-40" stroke="#C7CDD4" stroke-width="16" fill="none"/>` +
      Circ(0, 20, 95, '#D8AD4F', 8) + Circ(0, 20, 30, '#8C6A3A', 6) + Circ(0, 20, 12, INK, 0) + '</g>';
  }
  SC.shop = (t, T) => {
    const tIn = T.s3[0], tThief = T.s3[0], tSmith = at('s3', 'locksmiths', T), tOur = at('s3', 'our', T), tWho = T.s5[0];
    if (t < tIn) {
      let w = shopFront(t, bump(t, T.s1[0] + 0.3, T.s1[0] + 1.3));
      // Bramah puts it in the window (s1), then camera pushes to the placard (s2)
      const p = { x: 520, y: 60, s: 1.0, dir: -1, face: -0.3, expr: 'confident', ...standLegs(28), armR: { x: -50, y: 0, bend: 0.4 }, handR: 'point', blink: blinkAt(t, 2.3) };
      w += who('bramah', p);
      let cam = { cx: lerp(-100, -200, win(t, T.s1[0], T.s2[0])), cy: -560, z: 0.82 };
      if (t > T.s2[0] - 0.2) cam = { cx: lerp(-200, -80, io(win(t, T.s2[0] - 0.2, T.s2[0] + 0.5))), cy: lerp(-560, -560, 1), z: lerp(0.82, 1.6, io(win(t, T.s2[0] - 0.2, T.s2[0] + 0.5))) };
      return { world: w, cam, lights: [[-350, -650, 900, 0.9], [700, -1200, 500, 0.3, '#9DB4FF']], bg: '#141018', dark: 0.55 };
    }
    // inside: counter + the lock in a vice + window behind with seasons outside
    const years = win(t, tOur, T.s4[1]);
    const season = Math.floor(years * 12) % 4;   // 0 summer, 1 autumn, 2 winter, 3 spring
    let w = workshopSet(t, '#5E4632');
    // window: seasons
    const sky = ['#6FA8DC', '#D08C4A', '#C9D3E0', '#9CCB7A'][season];
    w += R(-1500, -1150, 420, 360, sky, 8);
    if (season === 2) for (let i = 0; i < 14; i++) w += Circ(-1500 + hash(i + Math.floor(t * 6)) * 420, -1150 + ((hash(i * 3) * 360 + t * 160) % 360), 7, '#FFFFFF', 0);
    if (season === 1) for (let i = 0; i < 6; i++) w += Circ(-1500 + hash(i * 5) * 420, -1150 + ((hash(i * 7) * 360 + t * 120) % 360), 10, '#B0472A', 3);
    w += `<path d="M-1290,-1150 L-1290,-790 M-1500,-970 L-1080,-970" stroke="${INK}" stroke-width="12"/>`;
    // a window of our own, closer to him, showing the seasons outside
    w += R(-1080, -900, 360, 300, sky, 8);
    if (season === 2) for (let i = 0; i < 12; i++) w += Circ(-1080 + hash(i + Math.floor(t * 6)) * 360, -900 + ((hash(i * 3) * 300 + t * 160) % 300), 7, '#FFFFFF', 0);
    if (season === 1) for (let i = 0; i < 6; i++) w += Circ(-1080 + hash(i * 5) * 360, -900 + ((hash(i * 7) * 300 + t * 120) % 300), 10, '#B0472A', 3);
    w += `<path d="M-900,-900 L-900,-600 M-1080,-750 L-720,-750" stroke="${INK}" stroke-width="12"/>`;
    const yr = Math.round(lerp(1790, 1850, io(years)));
    w += R(-560, -930, 240, 210, '#F4F1EA', 7, 10) + R(-560, -930, 240, 52, '#B0262B', 7, 10) + Txt(-440, -760, yr, 74, INK);
    // low table + the lock in a vice + the sign
    w += R(-460, -250, 360, 36, '#9C7448', 6, 6) + R(-440, -214, 26, 214, '#6E4A2A', 5) + R(-146, -214, 26, 214, '#6E4A2A', 5);
    w += R(-330, -330, 90, 80, '#5A5F6B', 6) + challengeLock(-285, -380, 0.6, 0);
    w += `<g transform="translate(-60 -560) rotate(-3)">` + R(-130, -80, 260, 150, '#F4F1EA', 6, 6) + Txt(0, -20, '200', 56, '#B0262B') + Txt(0, 36, 'GUINEAS', 34, INK) + '</g>';
    const web = win(t, tOur + 0.6, T.s4[1]);
    if (web > 0) w += `<g opacity="${f(web)}" stroke="#C9CED6" stroke-width="3" fill="none"><path d="M-460,-250 l90,0 M-460,-250 l0,90 M-460,-250 l75,75 M-430,-250 q15,25 0,32 M-400,-250 q30,40 0,64"/></g>`;
    let chal;
    if (t < tSmith) chal = ['crook', { expr: t > tSmith - 0.4 ? 'annoyed' : 'determined' }];
    else if (t < tOur) chal = ['locksmith', { expr: t > tOur - 0.35 ? 'worried' : 'effort' }];
    else chal = ['guide', { expr: t > tWho ? 'deadpan' : 'effort' }];
    const p = { x: -640, y: 60, s: 1.0, dir: 1, face: 0.6, ...standLegs(30), sit: 0.55, crouch: 0, lean: 0.18, expr: chal[1].expr, bob: noise(t * 10, 4) * 2, blink: blinkAt(t, 2.4) };
    p.armR = G.reach(p, 'R', [-280 + 8 * Math.sin(t * 9), -385 + 6 * Math.cos(t * 11)]); p.handR = 'grip';
    p.armL = G.reach(p, 'L', [-320, -350]); p.handL = 'grip';
    if (chal[0] === 'guide') { p.outfit = Object.assign({}, H.OUT.guide, { beard: 0.05 + 0.95 * years, beardCol: '#5A5E66' }); if (t > tWho) { const k = io(win(t, tWho, tWho + 0.3)); p.face = lerp(0.6, 0, k); p.look = [0, 0]; p.lean = lerp(0.18, 0, k); p.armR = { x: 30, y: 100 }; p.armL = { x: -30, y: 100 }; p.handR = p.handL = 'open'; } }
    w += R(-730, -170, 180, 30, '#8C6A45', 6) + R(-710, -140, 20, 140, '#6E4A2A', 5) + R(-590, -140, 20, 140, '#6E4A2A', 5);
    w += chal[0] === 'guide' ? G.draw(p) : who(chal[0], p);
    if (t > T.s4[0]) w += who('buddy', { x: 60, y: 80, s: 0.95, dir: -1, face: -0.2, expr: 'deadpan', blink: 1, sit: 1, ...standLegs(40), legL: { x: -90, y: 140, rot: -0.5 }, legR: { x: -50, y: 140, rot: -0.5 }, lean: -0.2 }) + zzz(90, -380, t);
    const cam = t < tOur ? { cx: -460, cy: -380, z: 1.3 } : { cx: lerp(-480, -560, win(t, tOur, T.s5[1])), cy: lerp(-400, -330, win(t, tOur, T.s5[1])), z: lerp(1.3, 1.05, io(win(t, tOur, T.s4[0]))) + (t > tWho ? 0.35 * io(win(t, tWho, tWho + 0.6)) : 0) };
    return { world: w, cam, lights: [[300, -1100, 900, 0.8], [-285, -380, 500, 0.6], [-900, -750, 420, 0.6, season === 0 ? '#FFE2A0' : '#9DB4FF']], bg: '#1A1410', dark: 0.45 };
  };

  // ---- the dockyard raid (1817) → Chubb's detector lock jams and tells on you (1818)
  SC.dockyard = (t, T) => {
    const tRaid = at('w1', 'after', T), tChubb = at('w1', 'jeremiah', T), tJam = at('w1', 'jams', T), tShows = at('w1', 'shows', T);
    if (t < tRaid) {   // "other inventors joined the lock war": three locks slam in like fighters
      let w = R(-2000, -1200, 4000, 2400, '#1C2030', 0);
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + t * 0.2; w += `<path d="M0,-200 L${f(Math.cos(a) * 3000)},${f(-200 + Math.sin(a) * 3000)}" stroke="#242A3E" stroke-width="80"/>`; }
      const items = [[-600, 'lever'], [0, 'bramah'], [600, 'chubb']];
      items.forEach(([x, k], i) => { const a = sp(win(t, T.w1[0] + i * 0.35, T.w1[0] + i * 0.35 + 0.4), 0.7); if (a <= 0) return;
        w += `<g transform="translate(${x} -200) scale(${f(a)})">` + (k === 'bramah' ? challengeLock(0, 0, 1.2, 0) : oldLock(0, 60, 1.6)) + '</g>'; });
      w += Txt(0, -620, 'THE LOCK WAR', 120, '#FFD21F', `stroke="${INK}" stroke-width="12" paint-order="stroke" opacity="${f(win(t, T.w1[0] + 1.0, T.w1[0] + 1.2))}"`);
      return { world: w, cam: { cx: 0, cy: -100, z: lerp(0.95, 1.05, win(t, T.w1[0], tRaid)) }, lights: [[0, -200, 1200, 0.7]], bg: '#1C2030', dark: 0.3 };
    }
    if (t < tChubb - 0.1) {   // night dockyard: thieves with fake keys walk out of the stores with loot
      let w = R(-3000, -2000, 6000, 2000, '#0E1428', 0);
      for (let i = 0; i < 4; i++) { const x = -1800 + i * 500; w += `<path d="M${x},-200 L${x},-1500 M${x - 160},-1200 L${x + 160},-1200 M${x - 120},-900 L${x + 120},-900" stroke="${INK}" stroke-width="14"/><path d="M${x},-200 L${x},-1500" stroke="#4A3A2A" stroke-width="7"/>` + Pth(`M${x - 300},-200 L${x + 300},-200 L${x + 220},-40 L${x - 220},-40Z`, '#3A2A1E', 7); }
      w += R(-2600, -40, 2000, 900, '#16233A', 0);
      w += R(-500, -1000, 2200, 1000, '#5A5048', 8) + Pth('M-560,-1000 L600,-1300 L1760,-1000Z', '#3E3430', 8) + R(-200, -980, 1000, 120, '#2A2A30', 6) + Txt(300, -895, 'NAVY DOCKYARD STORES', 60, '#E8C35A');
      const open = io(win(t, tRaid + 0.2, tRaid + 0.6));
      w += R(400, -640, 360, 640, '#1A140E', 7) + Pth(`M400,-640 L${f(400 + 360 * (1 - 0.85 * open))},${f(-640 - 40 * open)} L${f(400 + 360 * (1 - 0.85 * open))},${f(40 * open)} L400,0Z`, '#5E3C1E', 7);
      w += R(-1000, 0, 4000, 800, '#2B2A30', 0) + `<path d="M-1000,2 L3000,2" stroke="${INK}" stroke-width="8"/>`;
      const u = t - tRaid;
      const p1 = gait(u * 260, 'sneak', t, { x: 560 - u * 260 + 60, y: 60, s: 1, dir: -1, face: -0.7, look: [-1, 0] });
      const p2 = gait(u * 260 + 60, 'sneak', t, { x: 800 - u * 260 + 60, y: 70, s: 1, dir: -1, face: -0.7, look: [-1, 0] });
      const h1 = G.handPos(p1, 'R');
      w += who('crook', p2) + barrelSmall(G.handPos(p2, 'R')) + who('crook', p1) + `<g transform="translate(${f(h1[0])} ${f(h1[1])}) rotate(-40)">` + Circ(0, 0, 16, '#9AA3AD', 5) + R(12, -5, 60, 10, '#9AA3AD', 4) + '</g>';
      w += label('FAKE KEYS', h1[0] - 40, h1[1] - 260, win(t, at('w1', 'fake', T) - 0.1, at('w1', 'fake', T) + 0.2), { size: 44, color: '#E0393E', dot: [h1[0], h1[1]] });
      return { world: w, cam: { cx: 420 - u * 120, cy: -500, z: 0.95 }, lights: [[580, -320, 600, 0.8], [-1200, -1400, 800, 0.2, '#9DB4FF']], bg: '#0E1428', dark: 0.55 };
    }
    // Chubb + his detector lock: the crook picks → it jams, a red flag pops up — caught
    let w = workshopSet(t, '#4E4A52');
    const jam = t > tJam, flag = sp(win(t, tShows - 0.1, tShows + 0.3), 0.8);
    w += R(-180, -620, 260, 220, '#C7A45A', 8, 16) + Circ(-50, -520, 30, INK, 0) + Pth('M-62,-520 L-38,-520 L-30,-470 L-70,-470Z', INK, 0);
    if (flag > 0) w += `<g transform="translate(110 -560) scale(${f(flag)})"><path d="M0,0 L0,-200" stroke="${INK}" stroke-width="10"/>` + Pth('M0,-200 L180,-170 L0,-130Z', '#E0393E', 6) + Txt(80, -240, 'TAMPERED', 44, '#E0393E', `stroke="${INK}" stroke-width="6" paint-order="stroke"`) + '</g>';
    const cp = { x: -500, y: 60, s: 1, dir: 1, face: 0.6, ...standLegs(30), crouch: 0.2, lean: 0.25, expr: jam ? (flag > 0.5 ? 'surprised' : 'effort') : 'determined', bob: jam && flag < 0.5 ? noise(t * 30, 2) * 3 : 0 };
    cp.armR = G.reach(cp, 'R', [-70 + (jam ? 0 : 6 * Math.sin(t * 12)), -500]); cp.handR = 'grip';
    if (flag > 0.5) { cp.lean = -0.1; cp.face = 0; cp.armR = { x: 30, y: -60 }; cp.armL = { x: -30, y: -60 }; cp.handR = cp.handL = 'open'; }
    w += who('crook', cp);
    const ch = { x: 520, y: 60, s: 1.02, dir: -1, face: -0.4, expr: flag > 0.5 ? 'confident' : 'neutral', ...standLegs(30), armR: { x: -40, y: 100 }, blink: blinkAt(t, 2.2) };
    if (flag > 0.5) { ch.armR = { x: -110, y: -10, bend: 0.2 }; ch.handR = 'point'; }
    w += who('chubb', ch);
    w += label('JEREMIAH CHUBB', 520, -640, win(t, tChubb, tChubb + 0.3), { size: 46 });
    w += label('DETECTOR LOCK', -420, -860, win(t, at('w1', 'lock', T) - 0.1, at('w1', 'lock', T) + 0.2), { size: 44, color: '#1E5BFF' });
    return { world: w, cam: { cx: lerp(0, -60, win(t, tChubb, T.w1[1])), cy: -480, z: lerp(0.95, 1.05, win(t, tChubb, T.w1[1])) }, lights: [[300, -1100, 900, 0.8], [-50, -520, 500, 0.6]], bg: '#1A1410', dark: 0.45 };
  };
  function barrelSmall(hp) { return `<g transform="translate(${f(hp[0])} ${f(hp[1] + 20)}) scale(0.5)">` + Pth('M-70,0 Q-86,-90 -70,-180 L70,-180 Q86,-90 70,0Z', '#7A4F2A', 8) + `<path d="M-80,-40 Q0,-30 80,-40 M-80,-140 Q0,-150 80,-140" stroke="#3A3E47" stroke-width="12" fill="none"/></g>`; }

  // ---- 1851: the Great Exhibition (glass hall). Hobbs opens both locks; a clock and a calendar fly by
  SC.hall1851 = (t, T) => {
    const tHobbs = at('w2', 'an', T), tChubbL = T.w3[0], tBramahL = at('w3', 'bramahs', T), tOpen = at('w3', 'but', T), tLesson = T.w4[0];
    let w = R(-3000, -2400, 6000, 2400, '#B9C9D9', 0);
    // glass vault: iron arches + panes
    for (let i = -6; i <= 6; i++) w += `<path d="M${i * 420},0 L${i * 420},-1200 Q${i * 420},-2000 ${i * 420 + 210},-2100" stroke="#5A6A7E" stroke-width="14" fill="none"/>`;
    w += `<path d="M-3000,-1200 Q0,-2600 3000,-1200" stroke="#5A6A7E" stroke-width="22" fill="none"/>`;
    for (let y = -2300; y < -100; y += 160) w += `<path d="M-3000,${y} L3000,${y}" stroke="#9FB2C6" stroke-width="5"/>`;
    // flags + banner
    for (let i = 0; i < 8; i++) { const x = -1700 + i * 480; w += `<path d="M${x},-1600 L${x},-1300" stroke="${INK}" stroke-width="6"/>` + Pth(`M${x},-1600 L${x + 120},-1560 L${x},-1520Z`, ['#B0262B', '#1E5BFF', '#F2C230', '#1E9E57'][i % 4], 5); }
    w += R(-900, -1450, 1800, 170, '#B0262B', 8, 10) + Txt(0, -1340, 'GREAT EXHIBITION · 1851', 84, '#F4F1EA');
    w += R(-3000, 0, 6000, 900, '#8C7A64', 0) + `<path d="M-3000,2 L3000,2" stroke="${INK}" stroke-width="8"/>`;
    // crowd silhouettes behind a rope
    for (let i = 0; i < 26; i++) { const x = -2600 + i * 210 + (i % 2) * 60, h = 330 + hash(i) * 80; w += `<g opacity="0.85">` + Circ(x, -h, 50, '#6A6E7E', 5) + Pth(`M${x - 60},${-h + 50} Q${x},${-h + 30} ${x + 60},${-h + 50} L${x + 70},0 L${x - 70},0Z`, '#5A5E6E', 5) + (i % 3 === 0 ? R(x - 45, -h - 110, 90, 70, '#3A3A40', 5) : '') + '</g>'; }
    w += `<path d="M-2600,-260 Q-1300,-200 0,-260 Q1300,-200 2600,-260" stroke="#B0262B" stroke-width="12" fill="none"/>`;
    // the table + the two locks
    w += R(-560, -340, 1120, 50, '#6B4423', 7, 6) + R(-520, -290, 40, 290, '#5E3C1E', 6) + R(480, -290, 40, 290, '#5E3C1E', 6);
    const chubbOpen = sp(win(t, at('w3', 'minutes', T), at('w3', 'minutes', T) + 0.3), 0.7), bramahOpen = sp(win(t, tOpen + 0.15, tOpen + 0.45), 0.7);
    w += `<g transform="translate(-250 -420)">` + `<path d="M-60,-40 L-60,${f(-140 - 50 * chubbOpen)} Q0,${f(-200 - 50 * chubbOpen)} 60,${f(-140 - 50 * chubbOpen)} L60,-40" stroke="${INK}" stroke-width="28" fill="none"/><path d="M-60,-40 L-60,${f(-140 - 50 * chubbOpen)} Q0,${f(-200 - 50 * chubbOpen)} 60,${f(-140 - 50 * chubbOpen)} L60,-40" stroke="#C7CDD4" stroke-width="14" fill="none"/>` + R(-110, -60, 220, 160, '#C7A45A', 8, 16) + '</g>';
    w += `<g transform="translate(250 -360) translate(0 ${f(-60 * bramahOpen)})">` + challengeLock(0, -60, 1.0, 0) + '</g>';
    w += label('CHUBB', -250, -720, win(t, tHobbs, tHobbs + 0.3) * (1 - win(t, tChubbL - 0.1, tChubbL)), { size: 40 }) + label('BRAMAH', 250, -720, win(t, tHobbs + 0.2, tHobbs + 0.5) * (1 - win(t, tChubbL - 0.1, tChubbL)), { size: 40 });
    // Hobbs
    const hp = { x: lerp(-1600, -20, io(win(t, tHobbs - 0.6, tHobbs + 0.8))), y: 70, s: 1.08, dir: 1, face: 0.5, expr: 'confident', ...standLegs(30), blink: blinkAt(t, 2.1) };
    if (t < tHobbs + 0.8) Object.assign(hp, gait((hp.x + 1600), 'walk', t, { x: hp.x, dir: 1, face: 0.5, expr: 'confident' }));
    if (t > tChubbL - 0.2 && t < tOpen + 0.2) {   // picking
      const target = t < tBramahL ? [-250, -420] : [250, -420];
      hp.x = t < tBramahL ? -460 : 40; hp.crouch = 0.15; hp.lean = 0.2; hp.expr = t < tBramahL ? 'determined' : (t < tOpen - 0.3 ? 'effort' : 'maxEffort');
      hp.armR = G.reach(hp, 'R', [target[0] + 6 * Math.sin(t * 14), target[1]]); hp.handR = 'grip'; hp.armL = G.reach(hp, 'L', [target[0] - 50, target[1] + 30]); hp.handL = 'grip';
      if (t > tBramahL) hp.bob = noise(t * 20, 3) * 2;
    } else if (t >= tOpen + 0.2) { hp.x = 40; hp.expr = 'confident'; hp.armR = { x: 40, y: -110, bend: -0.6 }; hp.handR = 'fist'; }
    w += who('hobbs', hp);
    w += label('ALFRED HOBBS', hp.x, -880, win(t, at('w2', 'alfred', T), at('w2', 'alfred', T) + 0.3) * (1 - win(t, tChubbL, tChubbL + 0.2)), { size: 44 });
    // the clock (25 min) and the calendar (16 days)
    if (t > tChubbL && t < tBramahL) { const u = win(t, tChubbL, at('w3', 'minutes', T)); w += Circ(-640, -760, 120, '#F4F1EA', 8) + `<path d="M-640,-760 L${f(-640 + 95 * Math.sin(u * Math.PI * 2 * 5))},${f(-760 - 95 * Math.cos(u * Math.PI * 2 * 5))}" stroke="${INK}" stroke-width="8"/><path d="M-640,-760 L${f(-640 + 60 * Math.sin(u * Math.PI * 0.83))},${f(-760 - 60 * Math.cos(u * Math.PI * 0.83))}" stroke="${INK}" stroke-width="12"/>` + Txt(-640, -580, Math.round(25 * u) + ' MIN', 60, INK, `stroke="#fff" stroke-width="8" paint-order="stroke"`); }
    if (t > tBramahL && t < tOpen + 0.4) { const d = Math.min(16, 1 + Math.floor(16 * win(t, tBramahL, tOpen - 0.2))); w += R(500, -960, 280, 240, '#F4F1EA', 8, 10) + R(500, -960, 280, 60, '#B0262B', 8, 10) + Txt(640, -780, 'DAY ' + d, 64, INK); }
    if (bramahOpen > 0.3) w += Txt(250, -700, 'OPEN!', 90, '#1E9E57', `stroke="${INK}" stroke-width="10" paint-order="stroke" opacity="${f(bramahOpen * (1 - win(t, tLesson, tLesson + 0.3)))}"`);
    // the lesson: our guy in the crowd, deadpan stare
    if (t > tLesson) { const u = io(win(t, tLesson, tLesson + 0.3)); w += who('guide', { x: 900, y: 90, s: 1.1, dir: -1, face: lerp(-0.6, 0, u), expr: 'deadpan', ...standLegs(30), armR: { x: -20, y: 106 }, blink: blinkAt(t, 3.0) }); }
    let cam = { cx: 0, cy: lerp(-1100, -600, io(win(t, T.w2[0], tHobbs))), z: lerp(0.55, 0.9, io(win(t, T.w2[0], tHobbs))) };
    if (t > tChubbL - 0.2) cam = { cx: t < tBramahL ? -200 : 200, cy: -520, z: 1.05 };
    if (t > tOpen) cam = { cx: lerp(200, 400, io(win(t, tOpen, tLesson))), cy: -560, z: lerp(1.05, 0.95, io(win(t, tOpen, tLesson))) };
    if (t > tLesson) cam = { cx: lerp(400, 820, io(win(t, tLesson, tLesson + 0.5))), cy: -500, z: lerp(0.95, 1.4, io(win(t, tLesson, tLesson + 0.5))) };
    return { world: w, cam, lights: [[0, -1400, 2400, 0.6, '#FFF1C2']], bg: '#B9C9D9', dark: 0.12, tint: '#1A2030' };
  };

  // ---- rewind to the ancient palace (Assyria): the wooden pin lock opens with its wooden key
  SC.ancient = (t, T) => {
    const tOld = T.y2[0], tPins = at('y2', 'wooden', T), tBolt = at('y2', 'sliding', T);
    if (t < tOld) {   // rewind: years spin backwards
      const u = win(t, T.y1[0], tOld), yr = Math.round(lerp(1851, -700, Math.pow(u, 1.6)));
      let w = R(-2000, -1200, 4000, 2400, '#141822', 0);
      for (let i = 0; i < 12; i++) { const y = ((i * 200 + t * 2400) % 2400) - 1200; w += `<path d="M-2000,${f(y)} L2000,${f(y)}" stroke="#2A3040" stroke-width="${6 + (i % 3) * 6}"/>`; }
      w += Txt(0, 0, yr < 0 ? `${-yr} BC` : `${yr}`, 260, '#FFD21F', `stroke="${INK}" stroke-width="16" paint-order="stroke"`) + Txt(0, 200, '◀◀', 140, '#FFFFFF', `opacity="${f(0.5 + 0.5 * Math.sin(t * 12))}"`);
      return { world: w, cam: { cx: 0, cy: -60, z: 1.0 + 0.04 * Math.sin(t * 20) }, lights: [], bg: '#141822', dark: 0 };
    }
    const keyIn = io(win(t, tOld + 0.3, tPins)), lift = io(win(t, tPins + 0.3, tPins + 0.9)), bolt = io(win(t, tBolt, tBolt + 0.6));
    let w = A2.palace({ t, keyIn, keyLift: lift, pinsUp: [lift, lift, lift, lift], boltX: bolt });
    // our guy (wearing the crown? no: just him) watching, then he works the key
    const p = { x: 760, y: 0, s: 1.05, dir: -1, face: -0.5, expr: bolt > 0.5 ? 'confident' : 'curious', ...standLegs(30), blink: blinkAt(t, 2.3) };
    w += who('guide', p);
    w += label('ABOUT 2,700 YEARS AGO', 0, -1380, win(t, tOld, tOld + 0.3), { size: 50 });
    w += label('WOODEN PINS', 420, -820, win(t, tPins, tPins + 0.3), { size: 44, color: '#8A5A30', dot: [-90, -640] });
    w += label('BOLT', -620, -380, win(t, tBolt - 0.1, tBolt + 0.2), { size: 44, color: '#8A5A30', dot: [-380, -510] });
    return { world: w, cam: { cx: lerp(0, -60, win(t, tOld, T.y2[1])), cy: lerp(-700, -640, win(t, tOld, T.y2[1])), z: lerp(0.82, 1.0, io(win(t, tOld, tPins + 0.5))) }, lights: [[-760, -860, 600, 0.9], [760, -860, 600, 0.9], [-60, -560, 600, 0.5]], bg: '#141018', dark: 0.5 };
  };

  // ---- the Yales: the big wooden lock shrinks into a small metal cylinder
  SC.yale = (t, T) => {
    const tShrink = at('y3', 'shrank', T), tCyl = at('y3', 'cylinder', T);
    let w = workshopSet(t, '#5A4A3A');
    const sh = io(win(t, tShrink - 0.1, tCyl + 0.2));
    // the wooden lock on the bench shrinking into a brass cylinder face
    const s = lerp(0.55, 0.0, sh);
    if (s > 0.02) w += `<g transform="translate(-200 -420) scale(${f(s)}) translate(260 560)">` + A2.lock({ boltX: 0, pinsUp: [0, 0, 0, 0] }) + '</g>';
    const cyl = sp(win(t, tCyl - 0.2, tCyl + 0.3), 0.8);
    if (cyl > 0) { const cx = -60, cy = -520; w += `<g transform="translate(${cx} ${cy}) scale(${f(cyl)})">` + Circ(0, 0, 90, '#B8902F', 8) + Circ(0, 0, 70, '#D8AD4F', 6) + Circ(0, 0, 50, '#E9C979', 0) + `<path d="M0,-40 L0,30" stroke="#1A1209" stroke-width="12" stroke-linecap="round"/>` + '</g>'; }
    // Yale (father) and son at the bench
    const fa = { x: -620, y: 60, s: 1.05, dir: 1, face: 0.5, expr: sh > 0.5 ? 'confident' : 'curious', ...standLegs(30), blink: blinkAt(t, 2.6), armR: G.reach({ x: -620, y: 60, s: 1.05, dir: 1 }, 'R', [-280, -440]), handR: 'grip' };
    const so = { x: 420, y: 60, s: 1.0, dir: -1, face: -0.5, expr: cyl > 0.5 ? 'proud' : 'neutral', ...standLegs(28), blink: blinkAt(t, 2.1, 2) };
    if (cyl > 0.3) { so.armR = G.reach(so, 'R', [-20, -520]); so.handR = 'grip'; }
    w += who('yale', fa) + who('yaleSon', so);
    w += label('LINUS YALE', -620, -700, win(t, at('y3', 'linus', T), at('y3', 'linus', T) + 0.3) * (1 - win(t, tShrink, tShrink + 0.3)), { size: 44 });
    w += label('& SON', 420, -700, win(t, at('y3', 'son', T), at('y3', 'son', T) + 0.3) * (1 - win(t, tShrink, tShrink + 0.3)), { size: 44 });
    const cam = { cx: lerp(-100, -60, win(t, T.y3[0], T.y3[1])), cy: lerp(-500, -520, win(t, tShrink, tCyl)), z: lerp(0.95, 1.25, io(win(t, tShrink, tCyl + 0.4))) };
    return { world: w, cam, lights: [[300, -1100, 900, 0.8], [-60, -520, 500, 0.6]], bg: '#1A1410', dark: 0.45 };
  };

  // ---- your front door tonight (Door2D night porch, 16:9) → dive into the keyhole
  function porch(t, T, custom) { return D2.render('none', t, { W: 1920, H: 1080, custom }); }
  SC.porchDive = (t, T) => {
    const t0 = T.y4[0], tIn = at('y4', 'heres', T), T1 = T.y5[0] - 0.1;
    return porch(t, T, (tt, A) => {
      const zu = win(tt, tIn + 0.2, T1), ze = zu * zu * (1.2 - 0.2 * zu);
      const c0 = { cx: lerp(-160, -60, io(win(tt, t0, tIn))), cy: -320, z: lerp(1.05, 1.6, io(win(tt, t0, tIn + 0.3))) };
      const cam = { cx: lerp(c0.cx, A.LK0[0], o3(Math.min(1, zu * 1.6))), cy: lerp(c0.cy, A.LK0[1] + 6, o3(Math.min(1, zu * 1.6))), z: c0.z * Math.pow(95 / c0.z, ze) };
      return { cam, dark: win(tt, T1 - 0.18, T1 - 0.02) };
    });
  };

  // ---- payoff: the two thieves at your door; skeleton key useless, they PULL (it's a push door), slump… it opens
  SC.payoff = (t, T) => {
    const t0 = T.p1[0], tSk = T.p2[0], tMus = at('p2', 'pure', T), tSlump = T.p3[0], tOpen = T.p4[0], tYou = T.p5[0];
    return porch(t, T, (tt, A) => {
      const poses = [];
      let open = 0, fx = '';
      const doorX = A.STAND[0], gy = A.STAND[1];
      const OUTG = H.OUT.guide, OUTB = H.OUT.buddy;
      if (tt < tSk) {   // sneak in from the left, stop at the door
        const u = io(win(tt, t0, t0 + 2.2)), dist = u * 900;
        poses.push(Object.assign(gait(dist, 'sneak', tt, { x: doorX - 900 + dist - 150, y: gy + 10, s: 1.15, dir: 1, face: 0.85, look: [1, 0.1] }), { outfit: OUTB }));
        poses.push(Object.assign(gait(dist + 50, 'sneak', tt, { x: doorX - 900 + dist, y: gy, s: 1.15, dir: 1, face: 0.85, look: [1, 0.1] }), { outfit: OUTG }));
        if (u >= 1) { poses[0].crouch = poses[1].crouch = 0.3; poses[1].expr = 'confident'; }
        return { poses, cam: { cx: lerp(-500, -120, u), cy: -300, z: 1.75 } };
      }
      if (tt < tMus) {   // skeleton key: far too big for the keyhole, bonks off
        const g = A.standPose({ s: 1.15, expr: tt > tSk + 0.5 ? 'annoyed' : 'confident', outfit: OUTG });
        const bonk = sp(win(tt, tSk + 0.35, tSk + 0.6), 0.6);
        const kp = [A.LK0[0] - 20 - 40 * bonk, A.LK0[1] - 6];
        A.withGrip(g, 'R', kp, 1);
        fx += `<g transform="translate(${f(kp[0])} ${f(kp[1])}) rotate(${f(-10 - 30 * bonk)})">` + Circ(-34, 0, 26, '#E8C35A', 6) + R(-12, -9, 70, 18, '#E8C35A', 5) + R(50, -9, 16, 40, '#E8C35A', 4) + '</g>';
        if (bonk > 0.2) fx += Txt(A.LK0[0] + 40, A.LK0[1] - 70, 'CLANK', 40, '#FFFFFF', `stroke="${INK}" stroke-width="6" paint-order="stroke" opacity="${f(bump(tt, tSk + 0.35, tSk + 0.9))}"`);
        poses.push(Object.assign(A.standPose({ x: doorX - 150, y: gy + 10, s: 1.15, expr: 'suspicious', outfit: OUTB })));
        poses.push(g);
        return { poses, fx, cam: { cx: -80, cy: -330, z: 1.85 } };
      }
      if (tt < tSlump) {   // pure muscle: both PULL the handle (it's a push door), full effort
        const ramp = o3(win(tt, tMus, tMus + 0.25)), k = (Math.sin(tt * 26) * 0.5 + 0.5);
        const hdl = A.P3(A.LKW[0] + 50, A.LKW[1] + 58, 16);
        const g = A.standPose({ s: 1.15, x: A.STAND[0] - 14 * ramp - 10 * k, lean: -0.24 * ramp - 0.1 * k, crouch: 0.2 * ramp, expr: 'maxEffort', bob: noise(tt * 45, 4) * 3, outfit: OUTG,
          legL: { x: -80 * ramp - 30, y: 150, bend: 0.06 }, legR: { x: 46, y: 150, bend: -0.45 } });
        A.withGrip(g, 'R', hdl, 1); A.withGrip(g, 'L', [hdl[0] - 10, hdl[1] + 18], ramp);
        const b = A.standPose({ s: 1.15, x: g.x - 120, y: gy + 6, lean: -0.3 * ramp, crouch: 0.2 * ramp, expr: 'maxEffort', bob: noise(tt * 45, 7) * 3, outfit: OUTB, legL: { x: -70, y: 150 }, legR: { x: 40, y: 150, bend: -0.4 } });
        const gh = G.handPos(g, 'L'); A.withGrip(b, 'R', [gh[0] - 60, gh[1] + 30], ramp); A.withGrip(b, 'L', [gh[0] - 70, gh[1] + 46], ramp);
        poses.push(b, g);
        fx += Txt(A.LK0[0] + 150, A.LK0[1] - 160, 'PUSH', 46, '#FFFFFF', `stroke="${INK}" stroke-width="7" paint-order="stroke" opacity="${f(win(tt, tMus + 0.6, tMus + 0.8))}" transform="rotate(-8 ${f(A.LK0[0] + 150)} ${f(A.LK0[1] - 160)})"`);
        return { poses, fx, cam: { cx: -140 + noise(tt * 30, 7) * 4, cy: -290 + noise(tt * 30, 8) * 4, z: 1.75 } };
      }
      // slump back against the door → it swings open → they fall in → deadpan stare
      open = Math.min(1, sp(win(tt, tOpen + 0.05, tOpen + 0.6), 0.55));
      const sl = io(win(tt, tSlump, tSlump + 0.9)), fall = io(win(tt, tOpen + 0.1, tOpen + 0.45)), stare = io(win(tt, tYou - 0.2, tYou + 0.1));
      const base = (x, out, i) => {
        const p = { x, y: gy + i * 8, s: 1.15, dir: -1, face: lerp(-0.4, 0, stare), expr: fall > 0.5 ? (stare > 0.5 ? 'deadpan' : 'surprised') : 'annoyed', blink: stare > 0.5 ? blinkAt(tt, 2.4, i) : 0,
          sit: 0.9 * sl, lean: lerp(0, -0.25, sl) - 1.2 * fall, crouch: 0, outfit: out,
          legL: { x: lerp(-20, -110, sl), y: lerp(150, 140, sl), bend: 0.3, rot: -0.5 * sl - 0.6 * fall }, legR: { x: lerp(30, -70, sl), y: lerp(150, 130, sl), bend: 0.2, rot: -0.5 * sl - 0.6 * fall },
          armL: { x: 40, y: 80 }, armR: { x: -40, y: 80 } };
        p.x += 60 * fall; p.y -= 30 * fall;
        return p;
      };
      poses.push(base(A.STAND[0] - 110, OUTB, 1), base(A.STAND[0] + 30, OUTG, 0));
      return { poses, open, cam: { cx: lerp(-100, -60, sl), cy: -280, z: lerp(1.75, 1.6, sl) } };
    });
  };

  // ---- epilogue: the real Colonel Blood, caught at the gate, pardoned, given land. The King shrugs.
  SC.epilogue = (t, T) => {
    const tCaught = at('p6', 'caught', T) - 0.25, tPardon = at('p6', 'king', T) - 0.35, tLand = at('p6', 'even', T), tWhy = at('p6', 'nobody', T), END = window.FILM ? window.FILM.END : T.p6[1] + 2.6;
    let w = stoneWall(-3000, 3000, -820, 0, '#4A4E5E', '#363A48', 170, 72) + R(-3000, -2400, 6000, 1580, '#2E3E66', 0);
    for (let x = -3000; x < 3000; x += 180) w += R(x, -900, 100, 82, '#4A4E5E', 6);
    w += arch(420, 0, 420, 620, '#14161E');
    w += R(-3000, 0, 6000, 900, '#2B2E38', 0) + `<path d="M-3000,2 L3000,2" stroke="${INK}" stroke-width="8"/>`;
    const BLOOD = { tee: '#2A2A30', teeD: '#1E1E22', gear: false, phones: false, hair: 'long', hairCol: '#5A3E2B', coat: '#1E1E22', hat: 'tricorn', mustache: true, cravat: true };
    let cam;
    if (t < tPardon) {   // Blood runs for the gate with the crown under his coat; guards grab him
      const u = win(t, T.p6[0], tCaught);
      const bx = lerp(-900, 250, io(u));
      const bp = gait(u * 1100, 'run', t, { x: bx, y: 60, s: 1.05, dir: 1, face: 0.6, outfit: BLOOD });
      if (t > tCaught) { Object.assign(bp, { x: 250, crouch: 0.1, lean: -0.1, expr: 'surprised', face: 0.2, ...standLegs(30), armR: { x: 70, y: -20 }, armL: { x: -70, y: -20 }, handR: 'open', handL: 'open' }); }
      w += G.draw(bp) + crown(bp.x + 20, -230, 0.45);
      if (t > tCaught - 0.3) { const g = io(win(t, tCaught - 0.3, tCaught + 0.1)); w += who('guard', { x: lerp(900, 470, g), y: 60, s: 1.05, dir: -1, face: -0.5, expr: 'annoyed', ...standLegs(30), armR: { x: -90, y: 0 }, handR: 'grip' }) + who('guard', { x: lerp(-600, 40, g), y: 70, s: 1.05, dir: 1, face: 0.5, expr: 'annoyed', ...standLegs(30), armR: { x: 90, y: 0 }, handR: 'grip' }); }
      w += label('COLONEL BLOOD', bp.x, -660, win(t, at('p6', 'colonel', T), at('p6', 'colonel', T) + 0.3), { size: 46 });
      w += label('CAUGHT', 260, -820, win(t, tCaught + 0.3, tCaught + 0.5), { size: 60, color: '#E0393E' });
      cam = { cx: lerp(-400, 260, io(u)), cy: -420, z: 1.0 };
      return { world: w, cam, lights: [[300, -500, 900, 0.6, '#FFE2A0']], bg: '#2E3E66', dark: 0.25 };
    }
    // the King hands him a pardon and a deed to land; shrugs at the camera. Our two peek from behind barrels.
    const kp = { x: 420, y: 60, s: 1.12, dir: -1, face: -0.3, expr: t > tWhy ? 'deadpan' : 'confident', ...standLegs(36), outfit: H.OUT.king, blink: blinkAt(t, 2.5) };
    const give = io(win(t, tPardon + 0.3, tPardon + 0.7)), shrug = io(win(t, tWhy, tWhy + 0.35));
    kp.armR = { x: lerp(-30, -120, give), y: lerp(100, 10, give), bend: 0.3 }; kp.handR = 'grip';
    if (shrug > 0) { kp.face = lerp(-0.3, 0, shrug); kp.armR = { x: 90, y: -30 * shrug + 10 }; kp.armL = { x: -90, y: -30 * shrug + 10 }; kp.handR = kp.handL = 'open'; }
    const bp = { x: -120, y: 60, s: 1.05, dir: 1, face: 0.5, expr: give > 0.5 ? 'confident' : 'worried', ...standLegs(30), outfit: BLOOD, blink: blinkAt(t, 2.0, 2) };
    w += G.draw(bp) + who('king', kp);
    const hp = G.handPos(kp, 'R');
    if (shrug < 0.3) {
      const doc = t < tLand ? ['PARDON', '#F1E6C8'] : ['LAND', '#DCEBC8'];
      w += `<g transform="translate(${f(hp[0] - 70)} ${f(hp[1] - 60)}) rotate(-6) scale(${f(sp(win(t, tPardon + 0.3, tPardon + 0.6), 0.8))})">` + R(-90, -60, 180, 120, doc[1], 6, 8) + Txt(0, 14, doc[0], 36, '#5E3C1E') + Circ(60, 40, 22, '#B0262B', 4) + '</g>';
    }
    if (shrug > 0) w += Txt(420, -700, '?', 130, '#FFD21F', `stroke="${INK}" stroke-width="8" paint-order="stroke" opacity="${f(shrug)}"`);
    // our two peek out from behind barrels, deadpan
    const pk = io(win(t, tWhy + 0.3, tWhy + 0.7));
    w += who('buddy', { x: -820, y: lerp(260, 60, pk), s: 1, dir: 1, face: 0, expr: 'deadpan', crouch: 1 }) + who('guide', { x: -660, y: lerp(260, 60, pk), s: 1, dir: 1, face: 0, expr: 'deadpan', crouch: 1, blink: blinkAt(t, 3.1) });
    w += H.barrel(-640, 40, 1.05) + H.barrel(-830, 50, 0.95);
    cam = { cx: lerp(100, -100, io(win(t, tWhy, tWhy + 0.8))), cy: -420, z: lerp(1.0, 0.95, win(t, tPardon, END)) };
    const fade = win(t, END - 0.9, END - 0.1);
    return { world: w, cam, lights: [[300, -500, 1000, 0.6, '#FFE2A0']], bg: '#2E3E66', dark: 0.25, overlay: fade > 0 ? `<rect width="1920" height="1080" fill="#000" opacity="${f(fade)}"/>` : '' };
  };

  SC.rewind = SC.ancient;
  function scene(name, t, T, W = 1920, H_ = 1080) {
    const S = SC[name](t, T);
    if (typeof S === 'string') return S;
    let o = H.view(S.world, S.cam, W, H_, S.bg || '#000');
    if (S.lights && S.lights.length) o += H.lighting(S.lights, S.cam, W, H_, S.dark == null ? 0.6 : S.dark, S.tint);
    if (S.overlay) o += S.overlay;
    return o;
  }
  return { scene, SC, wt, at };
})();
if (typeof window !== 'undefined') window.History2DB = History2DB;
