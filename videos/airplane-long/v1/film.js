/* Airplane LONG video v1 (1920×1080, 2026-11-29) — SCRIPT: videos/airplane-short/SCRIPT_LONG.md v2 + lines.json (p1..j6).
 * Story: Otto wants the pyramids → feather wings → falls; 1,000 years of tower jumpers; the inventors' table; Lilienthal (also
 * Otto) + the stall that killed him; Langley's $50,000 machine into the river twice; the Wrights (control, wind tunnel,
 * 12 seconds); the 3D wing (lift, pressure, more tilt, STALL = Lilienthal); 400 tons today; the Moon; Otto on his flight.
 * Every scene is a function of time keyed to the narration (LL_LINES / LL_WORDS), so a re-voice re-times everything. */
(function () {
  const T = window.LL_LINES, WORDS = window.LL_WORDS || [], H = window.History2D, G = window.Guide2D;
  const { f, clamp01, win, lerp, io, o3, sp, bump, noise, blinkAt } = H.util;
  const { R, Pth, Circ, Txt, gait, standLegs, label, view, lighting, stoneWall, dust } = H;
  const INK = '#121317', W = 1920, HH = 1080;
  const S = (id, k = 0) => T[id][k];
  // word time: from the word list if present, else spread over the line by character position (scratch timings)
  const LINES = {}; (window.LL_LINE_TEXT || []).forEach(() => 0);
  function wordT(id, txt) {
    const w = WORDS.find((q) => q.line === id && q.t.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(txt));
    if (w) return w.s;
    const say = (window.LL_SAY || {})[id]; if (!say) return T[id][0];
    const i = say.toLowerCase().indexOf(txt); return i < 0 ? T[id][0] : lerp(T[id][0], T[id][1], i / say.length);
  }
  const END = S('j6', 1) + 0.3;   // owner 2026-11-30: no second left hanging at the end
  const SHOTS = [
    ['room', 0, wordT('p1', 'built') - 0.1, ''],
    ['tower', wordT('p1', 'built') - 0.1, S('p3') - 0.1, 'THEY FELL'],
    ['monk', S('p3') - 0.1, S('p7') - 0.2, 'THEY FELL'],
    ['ship', S('p7') - 0.2, S('t1') - 0.2, 'THEY FELL'],
    ['table', S('t1') - 0.2, S('g1') - 0.2, 'THE INVENTORS'],
    ['glider', S('g1') - 0.2, S('l1') - 0.2, 'THE GLIDER MAN'],
    ['langley', S('l1') - 0.2, S('w1') - 0.2, 'THE $50,000 MACHINE'],
    ['wright', S('w1') - 0.2, S('f1') - 0.2, 'THE BICYCLE MAKERS'],
    ['wing', S('f1') - 0.2, S('j1') - 0.2, 'HOW A WING REALLY WORKS'],
    ['jet', S('j1') - 0.2, S('j3') - 0.2, '400 TONS ON AIR'],
    ['moon', S('j3') - 0.2, S('j5') - 0.2, '400 TONS ON AIR'],
    ['cabin', S('j5') - 0.2, END, ''],
  ];
  window.FILM = { SHOTS, END, T };
  const OTTO = { gear: true };
  const show = (t, a, b, fi = 0.25) => win(t, a - fi, a) * (1 - win(t, b - fi, b));
  const big = (text, x, y, a, col, size = 110, rot = 0) => a <= 0.01 ? '' : `<g transform="translate(${x} ${y}) scale(${f(0.7 + 0.3 * sp(a, 0.8))}) rotate(${rot})" opacity="${f(clamp01(a * 2))}"><text x="0" y="0" font-family="Inter" font-weight="900" font-size="${size}" text-anchor="middle" fill="${col}" stroke="${INK}" stroke-width="18" paint-order="stroke">${text}</text></g>`;
  const scr = (cam, X, Y) => [(X - cam.cx) * cam.z + W / 2, (Y - cam.cy) * cam.z + HH / 2];
  const shake = (t, a, k = 30) => (a > 0 ? [k * a * noise(t * 23, 1), k * a * noise(t * 19, 2)] : [0, 0]);
  // ---------- props
  function postcard(x, y, s = 1, rot = 0) {   // pyramids postcard (sky, sand, three pyramids)
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${s})">` + R(-90, -60, 180, 120, '#FFFFFF', 6, 6) + R(-80, -50, 160, 100, '#F6C46A', 0)
      + R(-80, -50, 160, 45, '#8FC7EE', 0) + Pth('M-70,50 L-30,-12 L10,50Z', '#D89A3A', 4) + Pth('M-10,50 L30,-28 L70,50Z', '#E2A848', 4) + Pth('M40,50 L58,22 L76,50Z', '#C98A30', 3) + Circ(55, -32, 10, '#FFE27A', 3) + '</g>';
  }
  function featherWing(sx, sy, hx, hy, side, flap) {   // a feather wing from the shoulder past the hand
    const dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy * side, ny = ux * side;
    const tipX = hx + ux * 120, tipY = hy + uy * 120;
    let o = Pth(`M${f(sx)},${f(sy)} L${f(tipX)},${f(tipY)} L${f(tipX - ux * 40 + nx * 110)},${f(tipY - uy * 40 + ny * 110)} L${f(sx + nx * 150)},${f(sy + ny * 150)}Z`, '#F4EEDF', 6);
    for (let k = 1; k < 6; k++) { const u = k / 6, px = lerp(sx, tipX, u), py = lerp(sy, tipY, u); o += `<path d="M${f(px)},${f(py)} l${f(nx * (150 - 40 * u))},${f(ny * (150 - 40 * u))}" stroke="#CFC6B0" stroke-width="5"/>`; }
    return o;
  }
  function splash(x, y, a, s = 1) {
    if (a <= 0.01) return ''; let o = '';
    for (let i = 0; i < 9; i++) { const ang = -Math.PI / 2 + (i - 4) * 0.28, r = 120 * s * sp(a, 0.6) * (0.7 + 0.3 * (i % 2)); o += Circ(x + Math.cos(ang) * r * 1.4, y + Math.sin(ang) * r * (1 + a), 14 * s * (1 - a * 0.5), '#BFE4FF', 4); }
    return o + `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(160 * s * a)}" ry="${f(30 * s * a)}" fill="none" stroke="#FFFFFF" stroke-width="6" opacity="${f(1 - a)}"/>`;
  }
  // ===================================================================== scenes
  function sceneRoom(t) {   // night bedroom, low and close: Otto at his desk staring at the pyramids postcard
    let w = R(-1600, -1400, 3200, 1400, '#2C3550', 0) + R(-1600, 0, 3200, 600, '#3A2E2A', 0);
    w += R(-900, -1150, 420, 560, '#1A2244', 8, 10) + Circ(-640, -1000, 40, '#E8ECF5', 0); for (let i = 0; i < 9; i++) w += Circ(-860 + (i * 47) % 360, -1110 + (i * 71) % 480, 4, '#E8ECF5', 0);
    w += R(-900, -1150, 420, 560, 'none', 10, 10) + `<path d="M-690,-1150 L-690,-590 M-900,-870 L-480,-870" stroke="${INK}" stroke-width="10"/>`;
    w += R(-20, -180, 300, 24, '#7A5A3C', 6) + R(0, -156, 20, 156, '#5A4030', 5) + R(240, -156, 20, 156, '#5A4030', 5);   // desk: 1.2 m wide, 0.72 m high
    w += R(215, -196, 50, 16, '#8A6A4A', 4, 6) + R(230, -262, 20, 66, '#F4EEDF', 4, 4) + `<path d="M240,-262 Q228,-282 240,-306 Q252,-282 240,-262Z" fill="#FFC23A" stroke="${INK}" stroke-width="4"/><ellipse cx="240" cy="-250" rx="170" ry="110" fill="#FFE2A0" opacity="0.16"/>`;   // candle
    w += Pth('M20,-180 L80,-200 L130,-186 L130,-180Z', '#EDE6D6', 4) + Pth('M130,-180 L130,-186 L180,-200 L240,-180Z', '#E2D9C6', 4);   // open book
    const pc = 0.6 + 0.4 * sp(win(t, wordT('p1', 'pyramids') - 0.2, wordT('p1', 'pyramids') + 0.4), 0.8);
    w += `<g transform="translate(150 -520) scale(${f(pc * 1.1)})">` + postcard(0, 0, 1, -3) + '</g>' + Circ(150, -590, 7, '#B0262B', 3);
    const p = { x: -80, y: 0, s: 1, dir: 1, face: 0.55, expr: 'curious', look: [0.7, -0.6], outfit: OTTO, blink: blinkAt(t, 2.7), sit: 0.45, legL: { x: 100, y: 150, bend: -0.35 }, legR: { x: 135, y: 150, bend: -0.35 } };
    p.armL = G.reach(p, 'L', [30, -190]); p.armR = G.reach(p, 'R', [80, -192]); p.handL = 'open'; p.handR = 'open';
    w += R(-260, -130, 230, 40, '#4A3A30', 5, 8) + R(-250, -90, 20, 90, '#4A3A30', 4) + R(-60, -90, 20, 90, '#4A3A30', 4) + R(-280, -460, 40, 340, '#4A3A30', 5, 10);   // chair
    w += G.draw(p) + G.drawHands(p);
    const push = io(win(t, 0, wordT('p1', 'built')));
    const cam = { cx: lerp(20, 90, push), cy: lerp(-360, -420, push), z: lerp(1.3, 1.6, push) };
    return { world: w, cam, lights: [[240, -230, 700, 0.9, '#FFE2A0'], [-690, -870, 500, 0.5, '#9FB8FF']], bg: '#1A1E2E', dark: 0.55, tint: '#0A0C14' };
  }
  function sceneTower(t) {   // dawn, stone tower top: Otto in feather wings jumps, flaps, drops out of frame (THUD)
    if (t > S('p2b') - 0.12) {   // "And broke his leg.": the bottom of the tower, Otto in the grass, wings snapped, leg in a splint
      let w = R(-2000, -2000, 4000, 2000, '#F2C9A0', 0) + R(-2000, 0, 4000, 800, '#7A9A5A', 0) + stoneWall(-1300, -500, -2000, 0, '#9A9086', '#6E665E', 120, 56);
      for (let i = 0; i < 9; i++) w += Pth(`M${-260 + i * 60},${-14 - (i % 3) * 8} l46,-16 l-8,28Z`, '#F4EEDF', 3);
      const fall = ((t * 0.5) % 1); for (let i = 0; i < 3; i++) w += Pth(`M${-140 + i * 160},${-700 + fall * 680 + i * 50} l34,-12 l-5,22Z`, '#F4EEDF', 3);
      const bump = sp(win(t, S('p2b') - 0.12, S('p2b') + 0.25), 0.5);
      const p = { x: 0, y: 0, s: 1, dir: 1, face: 0.6, expr: t > S('p2b') + 0.6 ? 'annoyed' : 'shocked', outfit: OTTO, blink: blinkAt(t, 2.2), sit: 1, legL: { x: 150, y: 150, bend: 0.1 }, legR: { x: 200, y: 140, bend: -0.05 }, lean: -0.15, headTilt: 0.12 };
      w += G.draw(p) + R(105, -58, 120, 44, '#FFFFFF', 5, 10) + `<path d="M120,-58 L120,-14 M150,-58 L150,-14 M180,-58 L180,-14 M210,-58 L210,-14" stroke="#C9C0AA" stroke-width="4"/>`;   // splint on the leg
      const cam = { cx: 80, cy: -230 - 20 * bump, z: 1.35 + 0.08 * (1 - bump) };
      return { world: w, cam, lights: [[0, -1500, 2500, 0.9, '#FFE2B0']], bg: '#F2C9A0', dark: 0.08, tint: '#140E08', ov: big('BROKEN LEG', 1300, 300, show(t, wordT('p2b', 'leg') - 0.1, S('p3') - 0.1), '#E0393E', 100, -4) };
    }
    const tJ = S('p2'), u = Math.max(0, t - tJ - 0.15);
    let w = `<defs><linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6E8FCB"/><stop offset="1" stop-color="#F6C9A0"/></linearGradient></defs>` + R(-3000, -3000, 6000, 4000, 'url(#dawn)', 0);
    w += Circ(1500, -300, 160, '#FFE2A0', 0, 'opacity="0.8"');
    for (let i = 0; i < 6; i++) w += Pth(`M${-2600 + i * 900},800 L${-2200 + i * 900},${200 - (i % 3) * 120} L${-1800 + i * 900},800Z`, '#7A8FA0', 0, 'opacity="0.6"');
    w += stoneWall(-700, 100, 0, 1400, '#9A9086', '#6E665E', 120, 56) + R(-700, -6, 800, 30, '#8A8076', 6);   // tower top
    for (let k = 0; k < 4; k++) w += R(-700 + k * 220, -90, 120, 90, '#9A9086', 6);
    let x = -260, y = 0, expr = 'determined', flap = 0;
    if (t > tJ) { x = -260 + 520 * Math.min(u, 1.4); y = -140 * Math.sin(Math.min(u, 0.35) / 0.35 * Math.PI / 2) + (u > 0.35 ? 1500 * (u - 0.35) * (u - 0.35) : 0); expr = u > 0.45 ? 'panic' : 'proud'; flap = Math.sin(u * 30); }
    const p = { x, y, s: 1, dir: 1, face: 0.5, expr, outfit: OTTO, blink: 0, ...standLegs(26) };
    if (t > tJ) { p.legL = { x: -40, y: 120, bend: 0.3 }; p.legR = { x: 30, y: 110, bend: -0.3 }; }
    const armY = t > tJ ? 40 + 90 * flap : 60;
    p.armL = { x: -170, y: armY, bend: 0.1 }; p.armR = { x: 170, y: armY, bend: -0.1 }; p.handL = 'open'; p.handR = 'open';
    const hl = G.handPos(p, 'L'), hr = G.handPos(p, 'R'), shY = y - 330;
    w += featherWing(x - 20, shY, hl[0], hl[1], -1, flap) + featherWing(x + 20, shY, hr[0], hr[1], 1, flap);
    w += G.draw(p) + G.drawHands(p) + postcard(x + 40, y - 180, 0.35, 10);
    const cam = { cx: lerp(-200, 200, win(t, tJ, tJ + 0.6)), cy: lerp(-350, -250, win(t, tJ, tJ + 0.6)), z: 1.0 };
    return { world: w, cam, lights: [[1500, -300, 3000, 0.9, '#FFE2B0']], bg: '#6E8FCB', dark: 0.08, tint: '#140E08' };
  }
  function sceneMonk(t) {   // Otto in a heap (wings snapped) → 1010 AD: Eilmer of Malmesbury glides ~200 m off the abbey tower, breaks both legs
    const tM = S('p4');
    if (t < tM - 0.15) {   // "People have tried this for a thousand years.": three real tower jumpers, one after another
      const J = [['1507', 'STIRLING CASTLE'], ['1742', 'PARIS'], ['1811', 'ULM']], d = (tM - 0.15 - S('p3') + 0.1) / 3;
      const k = Math.min(2, Math.floor((t - S('p3') + 0.1) / d)), u = clamp01((t - S('p3') + 0.1 - k * d) / d);
      let w = R(-2000, -2000, 4000, 2600, ['#9DB4D8', '#C9B8D8', '#B8D0C0'][k], 0) + R(-2000, 0, 4000, 800, '#7A9A5A', 0) + stoneWall(-900, -400, -1500, 0, '#9A9086', '#6E665E', 120, 56);
      const out = [{ tee: '#B0262B', teeD: '#8A1C20', gear: false, phones: false, hair: 'long', hairCol: '#4A3426', coat: '#6B2A2A' }, { tee: '#E9E2D0', teeD: '#C9C0AA', gear: false, phones: false, hair: 'wig', coat: '#2E3A5C', cravat: true }, { tee: '#E9E2D0', teeD: '#C9C0AA', gear: false, phones: false, hair: 'short', hairCol: '#4A3426', coat: '#3B3026', hat: 'tophat' }][k];
      const x = lerp(-500, 300, u), y = lerp(-1500, 0, Math.pow(u, 1.8));
      const pj = { x, y, s: 1, dir: 1, face: 0.5, expr: u > 0.4 ? 'panic' : 'determined', outfit: out, blink: 0, ...standLegs(20) };
      pj.armL = { x: -170, y: 40, bend: 0.1 }; pj.armR = { x: 170, y: 40, bend: -0.1 };
      const hl = G.handPos(pj, 'L'), hr = G.handPos(pj, 'R');
      w += `<g transform="rotate(${f(40 * u)} ${f(x)} ${f(y - 200)})">` + featherWing(x - 20, y - 330, hl[0], hl[1], -1, 0) + featherWing(x + 20, y - 330, hr[0], hr[1], 1, 0) + G.draw(pj) + '</g>';
      if (u > 0.85) w += dust(300, 0, win(u, 0.85, 1), 2);
      const ov = big('TOWER JUMPERS · 1,000 YEARS', 960, 230, show(t, S('p3') - 0.1, tM - 0.15), '#FFFFFF', 80) + J.slice(0, k + 1).map((j, i) => big(j[0] + ' · ' + j[1], 960, 330 + i * 80, 1, i === k ? '#FFD21F' : '#FFFFFF', 60)).join('');
      return { world: w, cam: { cx: -100, cy: -700, z: 0.55 }, lights: [[0, -1500, 2500, 0.9, '#FFF2D0']], bg: '#9DB4D8', dark: 0.06, tint: '#140E08', ov };
    }
    // Malmesbury Abbey, ~1010 AD
    const tG = S('p5'), tB = S('p6'), M = 250, tJ = wordT('p4', 'jumped') - 0.1;
    let w = R(-3000, -4000, 60000, 4000, '#B9CCE6', 0) + R(-3000, 0, 60000, 1000, '#7A9A5A', 0);
    w += stoneWall(-1000, -200, -5200, 0, '#B7AD9E', '#8A8174', 140, 60); for (let k = 0; k < 4; k++) w += R(-1000 + k * 230, -5290, 120, 90, '#B7AD9E', 6);   // abbey tower ~21 m, flat top with battlements
    for (let i = 0; i < 14; i++) w += `<ellipse cx="${-600 + i * 1100}" cy="${-4300 + (i % 4) * 900}" rx="420" ry="90" fill="#FFFFFF" opacity="0.75"/>`;   // clouds show the glide
    const gl = clamp01((t - tJ) / (tB - tJ)), gx = lerp(-300, 200 * M * 0.25, gl), gy = lerp(-5200, 0, Math.pow(gl, 1.4));
    const landed = t > tB - 0.1;
    const monk = { tee: '#6B4A2E', teeD: '#553A24', gear: false, phones: false, hair: 'bald', hairCol: '#5A3E2B', gown: '#6B4A2E' };
    const pm = { x: landed ? 200 * M * 0.25 : gx, y: landed ? 0 : gy, s: 1, dir: 1, face: 0.5, expr: landed ? 'embarrassed' : (gl > 0.7 ? 'panic' : 'determined'), outfit: monk, blink: 0, ...standLegs(24) };
    if (!landed) { const flying = t > tJ, fl = Math.sin(t * 6) * 25; if (flying) { pm.armL = { x: -160, y: -50 + fl, bend: 0.1 }; pm.armR = { x: -150, y: 30 + fl, bend: -0.1 }; pm.legL = { x: -30, y: 150, bend: 0.1 }; pm.legR = { x: -60, y: 140, bend: 0.1 }; } else { const fp = Math.sin((t - tM) * 7); pm.armL = { x: -170, y: 40 - 110 * fp, bend: 0.1 }; pm.armR = { x: 170, y: 40 - 110 * fp, bend: -0.1 }; pm.expr = 'determined'; pm.lean = 0.05 * Math.sin((t - tM) * 3.5); } }
    else { pm.sit = 1; pm.legL = { x: 150, y: 150, bend: 0 }; pm.legR = { x: 190, y: 150, bend: 0 }; }
    let wingsE = ''; if (!landed) { const hl = G.handPos(pm, 'L'), hr = G.handPos(pm, 'R'); wingsE = featherWing(pm.x - 20, pm.y - 330, hl[0], hl[1], -1, 0) + featherWing(pm.x + 20, pm.y - 330, hr[0], hr[1], 1, 0); }
    if (!landed) { const ang = (t < tJ ? 0 : 84 * io(clamp01((t - tJ) / 0.4))) + 6 * Math.sin(t * 5) * (t < tJ ? 0 : 1); w += `<g transform="rotate(${f(ang)} ${f(pm.x)} ${f(pm.y - 200)})">` + wingsE + G.draw(pm) + '</g>'; } else w += G.draw(pm);
    if (landed) { const a = win(t, tB, tB + 0.3); w += `<g opacity="${f(a)}">` + R(pm.x + 60, -60, 140, 34, '#F4EEDF', 4, 8) + R(pm.x + 100, -40, 140, 34, '#F4EEDF', 4, 8) + '</g>'; }   // splints
    // the camera follows the monk: on the tower top, down the glide, then holds on the landing
    const cam = { cx: lerp(-500, pm.x + 120, win(t, tJ, tJ + 0.6)), cy: (landed ? -260 : pm.y - 260), z: lerp(0.6, 0.85, win(t, tB - 0.3, tB + 0.3)) };
    let ov = big('1010 AD · EILMER THE MONK', 960, 230, show(t, tM, tG + 0.3), '#FFFFFF', 76) + big('≈ 200 m', 960, 360, show(t, tG, tB), '#FFD21F', 110) + big('BOTH LEGS BROKEN', 960, 300, show(t, tB, S('p7') - 0.2), '#FFFFFF', 90);
    return { world: w, cam, lights: [[0, -6000, 30000, 0.9, '#FFF2D0']], bg: '#B9CCE6', dark: 0.05, tint: '#140E08', ov };
  }
  function sceneShip(t) {   // the world was huge: London → Egypt on a map, then weeks on a rolling ship, Otto seasick
    const tS = wordT('p7', 'without') - 0.1;   // map on "Otto still had to get to Egypt", ship on "Without wings…"
    if (t < tS - 0.1) {
      let w = R(-2000, -1200, 4000, 2400, '#5DA9D6', 0);
      w += Pth('M-900,-700 C-700,-800 -500,-650 -520,-450 C-560,-250 -700,-150 -760,-300 C-820,-450 -1000,-550 -900,-700Z', '#7FB069', 8);   // Britain-ish
      const LB = (x, y, s) => Txt(x, y, s, 56, '#5A4A2A', 'text-anchor="middle" font-weight="900" opacity="0.75" letter-spacing="8"');
      w += Pth('M-500,-250 C-100,-300 400,-260 600,-180 C700,-100 600,0 400,20 C100,40 -300,30 -480,-40 C-560,-120 -560,-200 -500,-250Z', '#C9B27A', 8) + LB(60, -110, 'EUROPE');   // Europe
      w += Pth('M-400,250 C0,200 500,220 800,260 C900,400 800,700 500,900 C200,1000 -200,800 -350,600 C-500,450 -500,300 -400,250Z', '#D9B866', 8) + LB(150, 420, 'AFRICA');   // Africa
      w += Circ(-640, -420, 18, '#B0262B', 5) + Txt(-640, -330, "OTTO'S HOME", 50, '#FFFFFF', `text-anchor="middle" stroke="${INK}" stroke-width="6" paint-order="stroke"`);
      w += Circ(640, 330, 18, '#B0262B', 5) + Txt(640, 400, 'EGYPT', 50, '#FFFFFF', `text-anchor="middle" stroke="${INK}" stroke-width="6" paint-order="stroke"`);
      const u = io(win(t, S('p7') + 0.2, tS)); const path = 'M-640,-420 C-900,0 -400,300 0,250 C300,220 500,400 640,330';
      w += `<path d="${path}" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-dasharray="30 20" pathLength="1000" stroke-dashoffset="0" opacity="${f(u)}"/>`;
      return { world: w, cam: { cx: 0, cy: 0, z: lerp(0.7, 0.85, win(t, S('p7'), tS)) }, lights: [[0, -800, 2000, 0.9, '#FFF2D0']], bg: '#5DA9D6', dark: 0.05, tint: '#140E08', ov: big('NO PLANES', 960, 240, show(t, S('p7') + 0.2, tS - 0.1), '#FFFFFF', 100) };
    }
    const roll = 0.08 * Math.sin(t * 2.2);
    let w = R(-3000, -2000, 6000, 2000, '#8FB8DE', 0);
    w += `<g transform="rotate(${f(roll * 57)} 0 -200)">` + Pth('M-1100,-200 L1100,-200 L900,200 L-900,200Z', '#3A2A20', 10) + R(-1100, -260, 2200, 60, '#C9C0AA', 8) + R(-300, -760, 160, 500, '#B0262B', 8) + R(-300, -780, 160, 40, INK, 0);
    const p = { x: 300, y: -260, s: 1, dir: 1, face: 0.5, expr: 'embarrassed', outfit: OTTO, blink: blinkAt(t, 1.6), ...standLegs(24), lean: 0.25 + 0.1 * Math.sin(t * 2.2) };
    p.x = 420; p.armL = G.reach(p, 'L', [560, -500]); p.armR = G.reach(p, 'R', [600, -505]); p.handL = 'grip'; p.handR = 'grip';
    let rail = R(-1100, -520, 2200, 18, '#C9C0AA', 5); for (let x = -1050; x <= 1050; x += 150) rail += R(x, -520, 14, 260, '#C9C0AA', 4);
    w += G.draw(p) + rail + G.drawHands(p) + '</g>';
    for (let i = 0; i < 8; i++) { const x = -3000 + i * 800 + ((t * 300) % 800); w += Pth(`M${x},${f(120 + 30 * Math.sin(t * 2 + i))} q200,-120 400,0 q200,120 400,0 L${x + 800},800 L${x},800Z`, '#3E7FB8', 8); }
    w += Txt(560, -720, '🤢', 0, 'none');
    const cam = { cx: 200, cy: -350, z: 0.85 };
    return { world: w, cam, lights: [[0, -1500, 2500, 0.9, '#FFF2D0']], bg: '#8FB8DE', dark: 0.05, tint: '#140E08', ov: big('WEEKS AT SEA', 960, 240, show(t, wordT('p7', 'weeks') - 0.1, S('t1') - 0.2), '#FFFFFF', 100) };
  }
  // the inventors' table: Otto + four inventors, every plan crashes
  const INV = [
    { tee: '#E9E2D0', teeD: '#C9C0AA', gear: false, phones: false, hair: 'short', hairCol: '#4A3426', coat: '#2C3445', hat: 'tophat', cravat: true, mustache: true },
    { tee: '#D9D2C0', teeD: '#B9B19E', gear: false, phones: false, hair: 'wig', hairCol: '#CFC9BD', coat: '#4B2E4F', cravat: true },
    { tee: '#C8C0AE', teeD: '#A79F8C', gear: false, phones: false, hair: 'bald', hairCol: '#6A6E76', apron: '#5E4A38', beard: 0.6, beardCol: '#6A6E76' },
    { tee: '#E9E2D0', teeD: '#C9C0AA', gear: false, phones: false, hair: 'long', hairCol: '#5A3E2B', coat: '#3B3026' },
  ];
  function sketch(kind, x, y, s, crashed) {
    let o = `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">` + R(-120, -90, 240, 180, '#F4EEDF', 6, 6);
    if (kind === 0) o += Pth('M-80,10 L0,-40 L80,10 M-80,10 L0,0 L80,10', 'none', 5) + Circ(0, 20, 14, '#8A6A4A', 4);   // flapping machine
    if (kind === 1) o += Circ(0, -20, 50, '#E0A030', 5) + R(-20, 40, 40, 30, '#8A6A4A', 4);   // balloon
    if (kind === 2) o += Pth('M-90,0 Q0,-80 90,0 Z', '#7A3A6A', 5) + `<path d="M0,0 L0,70" stroke="${INK}" stroke-width="5"/>`;   // umbrella wings
    if (crashed) o += `<path d="M-90,-70 L90,70 M90,-70 L-90,70" stroke="#E0393E" stroke-width="16"/>`;
    return o + '</g>';
  }
  // Otto's reaction bubble (bottom-left), popped on a key word: [[time, expression], ...]
  function ottoBubble(t, list, id, bx = 190) {
    const rx = list.find(([t0]) => t > t0 - 0.1 && t < t0 + 1.7); if (!rx) return '';
    const k = sp(win(t, rx[0] - 0.1, rx[0] + 0.3), 0.7) * (1 - io(win(t, rx[0] + 1.4, rx[0] + 1.7)));
    const pb = { x: 0, y: 0, s: 1, dir: 1, face: 0.35, expr: rx[1], blink: 0, look: [0.4, -0.1], outfit: OTTO, ...standLegs(24) };
    return `<g transform="translate(${bx} 770) scale(${f(k)})"><clipPath id="${id}"><circle r="130"/></clipPath><circle r="130" fill="#FFD21F"/><g clip-path="url(#${id})"><g transform="scale(1.7) translate(0 345)">${G.draw(pb)}</g></g><circle r="130" fill="none" stroke="${INK}" stroke-width="9"/></g>`;
  }
  function sceneTable(t) {
    const tL = S('t2'), tB = S('t2b'), tM = S('t3');
    const fail = (t0, t1, txt) => { const a = sp(win(t, wordT(t0[0], t0[1]) - 0.1, wordT(t0[0], t0[1]) + 0.3), 0.6) * (1 - win(t, t1 - 0.2, t1)); return a <= 0.01 ? '' : `<g transform="translate(1440 520) rotate(-8) scale(${f(a)})"><rect x="-300" y="-80" width="600" height="160" rx="16" fill="none" stroke="#E0393E" stroke-width="14"/><text x="0" y="34" font-family="Inter" font-weight="900" font-size="96" text-anchor="middle" fill="#E0393E">${txt}</text></g>`; };
    if (t < tL - 0.15) {   // "Otto wasn't the only one trying." Otto at a table of inventors, each with a plan
      let w = R(-2000, -1600, 4000, 1600, '#6E4A36', 0) + R(-2000, 0, 4000, 600, '#4A3428', 0);
      for (let x = -2000; x < 2000; x += 320) w += R(x, -1600, 14, 1600, '#5E3E2C', 0);
      const LEO = { tee: '#B0262B', teeD: '#8A1C20', gear: false, phones: false, hair: 'long', hairCol: '#8A7A6A', beard: 0.9, beardCol: '#8A7A6A' };
      const seats = [[-560, LEO, 'LEONARDO'], [-280, INV[1], 'MONTGOLFIER'], [280, LIL, 'LILIENTHAL'], [560, LANG, 'LANGLEY']];
      seats.forEach(([x, out], i) => { const p = { x, y: 0, s: 1, dir: x < 0 ? 1 : -1, face: x < 0 ? 0.4 : -0.4, expr: 'curious', outfit: out, blink: blinkAt(t, 2.3 + i * 0.3, i), ...standLegs(24) }; w += G.draw(p); });
      w += G.draw({ x: 0, y: 0, s: 1, dir: 1, face: 0.3, expr: 'determined', outfit: OTTO, blink: blinkAt(t, 2.6), ...standLegs(24) });
      w += R(-700, -180, 1400, 26, '#8A6A4A', 6) + R(-680, -154, 24, 154, '#5A4030', 5) + R(656, -154, 24, 154, '#5A4030', 5);   // table (0.72 m) IN FRONT of them
      seats.forEach(([x, , nm]) => { w += R(x - 120, -240, 240, 60, '#FFFFFF', 5, 8) + Txt(x, -198, nm, nm.length > 9 ? 30 : 36, INK, 'text-anchor="middle" font-weight="900"'); });   // name cards
      w += R(-90, -240, 180, 60, '#FFD21F', 5, 8) + Txt(0, -198, 'OTTO', 36, INK, 'text-anchor="middle" font-weight="900"');
      return { world: w, cam: { cx: 0, cy: -300, z: lerp(0.95, 1.05, win(t, S('t1'), tL)) }, lights: [[0, -1300, 1600, 0.9, '#FFE2A0']], bg: '#6E4A36', dark: 0.3, tint: '#140E08', ov: '' };
    }
    if (t < tB + 0.1) {   // plan 1: Leonardo da Vinci's flapping machine (drawn ~1490): a man flaps... and runs out of strength
      const u = t - tL; let w = R(-2000, -1600, 4000, 2400, '#E9D9B0', 0);
      for (let k = 0; k < 7; k++) w += `<path d="M-1600,${-1300 + k * 200} L1600,${-1300 + k * 200}" stroke="#D6C390" stroke-width="4"/>`;   // parchment
      const tired = clamp01((t - wordT('t2', 'human')) / 1.2), flap = Math.sin(u * (9 - 6 * tired)) * (1 - 0.8 * tired);
      const p = { x: -100, y: 0, s: 1, dir: 1, face: 0.5, expr: tired > 0.3 ? 'strain' : 'determined', outfit: { tee: '#B0262B', teeD: '#8A1C20', gear: false, phones: false, hair: 'long', hairCol: '#8A7A6A', beard: 0.9, beardCol: '#8A7A6A' }, blink: 0, ...standLegs(30), lean: 0.3 * tired, crouch: 0.4 * tired };
      p.armL = { x: -170, y: 40 - 120 * flap, bend: 0.1 }; p.armR = { x: 170, y: 40 - 120 * flap, bend: -0.1 };
      const hl = G.handPos(p, 'L'), hr = G.handPos(p, 'R');
      w += Pth(`M${f(hl[0])},${f(hl[1])} Q-100,-650 -100,-480 Q-100,-650 ${f(hr[0])},${f(hr[1])}`, 'none', 8) + featherWing(-120, -330 + 40 * tired, hl[0], hl[1], -1, 0) + featherWing(-80, -330 + 40 * tired, hr[0], hr[1], 1, 0) + G.draw(p);
      w += Txt(620, -260, 'Leonardo', 80, '#5A3E22', 'font-style="italic" opacity="0.8"');
      const ov = big('PLAN 1 · LEONARDO DA VINCI', 960, 230, show(t, tL, tB - 0.15), '#FFFFFF', 72) + fail(['t2', 'weak'], tB - 0.15, 'TOO WEAK');
      return { world: w, cam: { cx: 0, cy: -380, z: 0.95 }, lights: [[0, -1200, 2200, 0.9, '#FFF2D0']], bg: '#E9D9B0', dark: 0.05, tint: '#140E08', ov };
    }
    if (t < tM - 0.15) {   // plan 2: the Montgolfier balloon (1783) flies... and drifts wherever the wind blows
      const u = t - tB, up = clamp01(u / 1.6), drift = Math.max(0, u - 1.3) * 520;
      let w = R(-4000, -3000, 8000, 3600, '#9CC3E8', 0) + R(-4000, 0, 8000, 800, '#7A9A5A', 0);
      for (let i = 0; i < 6; i++) w += `<ellipse cx="${f(-2600 + i * 1100 + drift * 0.3)}" cy="${-1900 + (i % 3) * 250}" rx="380" ry="80" fill="#FFFFFF" opacity="0.8"/>`;
      const bx = -400 + drift, by = -200 - 1300 * io(up);
      w += `<g transform="translate(${f(bx)} ${f(by)}) rotate(${f(Math.min(14, drift * 0.02))})">` + Pth('M0,-560 C260,-560 300,-260 170,-90 L90,0 L-90,0 L-170,-90 C-300,-260 -260,-560 0,-560Z', '#1E5BFF', 8)
        + `<path d="M-200,-330 L200,-330 M-230,-200 L230,-200" stroke="#F2C230" stroke-width="16"/>` + R(-90, 40, 180, 70, '#8A6A4A', 6) + `<path d="M-80,0 L-80,40 M80,0 L80,40" stroke="${INK}" stroke-width="5"/></g>`;
      if (u > 1.3) for (let k = 0; k < 4; k++) w += `<path d="M${f(bx - 900 - k * 60)},${f(by - 300 + k * 90)} l260,0" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" opacity="0.8"/>`;
      const ov = big('PLAN 2 · THE MONTGOLFIER BROTHERS', 960, 230, show(t, tB, tM - 0.15), '#FFFFFF', 64) + fail(['t2b', 'wind'], tM - 0.15, "CAN'T STEER");
      return { world: w, cam: { cx: lerp(-300, bx, 0.6), cy: lerp(-500, by - 100, 0.8), z: 0.55 }, lights: [[0, -2000, 5000, 0.9, '#FFF2D0']], bg: '#9CC3E8', dark: 0.05, tint: '#140E08', ov };
    }
    // plan 3: Hiram Maxim's giant steam plane (1894) lifts off its test track... and smashes into its own guard rail
    const u = t - tM, hit = wordT('t3', 'smashed'), lift = io(clamp01((t - wordT('t3', 'lifted') + 0.2) / 0.8)), crash = win(t, hit - 0.1, hit + 0.25);
    let w = R(-4000, -3000, 8000, 3600, '#C9D9EA', 0) + R(-4000, 0, 8000, 800, '#8A8070', 0);
    w += `<path d="M-3000,-30 L3000,-30" stroke="#5A5560" stroke-width="16"/><path d="M-3000,-200 L3000,-200" stroke="#B0262B" stroke-width="18"/>`;   // track + guard rail above it
    for (let x = -3000; x < 3000; x += 300) w += R(x, -200, 16, 170, '#8A3030', 0);
    const mx = -900 + 500 * u, my = -60 - 170 * lift * (1 - crash) + 40 * crash;
    w += `<g transform="translate(${f(mx)} ${f(my)}) rotate(${f(-4 * lift + 18 * crash)})">` + R(-700, -360, 1400, 30, '#EDE2C6', 6) + R(-600, -260, 1200, 26, '#EDE2C6', 6) + R(-500, -160, 1000, 22, '#EDE2C6', 6) + R(-160, -150, 320, 150, '#5A5560', 6) + Circ(-120, -330, 70, 'none', 8) + Circ(120, -330, 70, 'none', 8) + '</g>';
    for (let k = 0; k < 5; k++) { const a = (u * 1.5 + k / 5) % 1; w += `<circle cx="${f(mx - 60 - a * 300)}" cy="${f(my - 200 - a * 400)}" r="${f(40 + 80 * a)}" fill="#FFFFFF" opacity="${f(0.6 * (1 - a))}"/>`; }   // steam
    if (crash > 0) w += dust(mx + 300, -200, crash, 3);
    const ov = big('PLAN 3 · HIRAM MAXIM, 1894', 960, 230, show(t, tM, S('g1') - 0.2), '#FFFFFF', 72) + fail(['t3', 'smashed'], S('g1') - 0.2, 'CRASHED') + ottoBubble(t, [[hit + 0.1, 'worried']], 'rbM', 1730);
    return { world: w, cam: { cx: mx + 200, cy: -500, z: 0.55 }, lights: [[0, -2000, 5000, 0.9, '#FFF2D0']], bg: '#C9D9EA', dark: 0.05, tint: '#140E08', ov: ov };
  }
  // Lilienthal's bat-wing glider (side view) at (x, y) pitched by ang
  function glider(x, y, ang, s = 1) {
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)}) scale(${s})">` + Pth('M-420,0 C-300,-90 -120,-120 0,-110 C120,-120 300,-90 420,0 C300,-40 120,-50 0,-40 C-120,-50 -300,-40 -420,0Z', '#EDE2C6', 7)
      + `<path d="M-380,-10 L0,-105 L380,-10 M-260,-40 L0,-108 M260,-40 L0,-108" stroke="#8A6A4A" stroke-width="5" fill="none"/>` + Pth('M300,-30 L470,-60 L480,10 L320,0Z', '#EDE2C6', 6) + '</g>';
  }
  const LIL = { tee: '#E9E2D0', teeD: '#C9C0AA', gear: false, phones: false, hair: 'short', hairCol: '#5A3E2B', mustache: true, beard: 0.4, beardCol: '#5A3E2B', coat: '#5A5560' };
  function sceneGlider(t) {
    const tO = S('g2'), tHill = S('g4'), tTip = wordT('g5', 'tipped'), tLet = S('g6'), tFell = S('g7'), tWhy = S('g8');
    let w = R(-6000, -4000, 12000, 4000, '#9CC3E8', 0) + Pth('M-4000,200 L-800,-900 C-600,-980 -400,-980 -200,-900 L3000,200 L3000,900 L-4000,900Z', '#6FA04A', 10) + R(-6000, 200, 12000, 800, '#5F8A40', 0);
    // flight: run off the hill, glide across; in 1896 the nose pitches up, the wing stalls, he drops
    let gx, gy, ang = 0, expr = 'determined', stalled = 0;
    if (t < tTip) { const u = ((t - S('g1')) % 2.5) / 2.5, gnd = (x) => Math.max(-955, -900 + 0.344 * (x + 200)); gx = -480 + u * 1850; gy = gnd(gx) - 430 - 150 * Math.pow(Math.sin(Math.PI * u), 0.7) + 80 * u * u; ang = -4 + 6 * u; expr = t > tO ? 'proud' : 'determined'; }
    else {   // the pitch-up builds gradually; when the air lets go, the glider noses over and tumbles down (no sudden flip)
      const u = t - tTip, pu = io(clamp01(u / Math.max(0.6, tLet - tTip))), fu = Math.max(0, t - tLet);
      gx = 600 + 200 * Math.min(u, 2) + 160 * fu; ang = -4 - 32 * pu + 120 * io(clamp01(fu / 1.0));
      stalled = win(t, tLet - 0.2, tLet + 0.3);
      gy = Math.min(200, -720 - 50 * pu + 1100 * fu * fu); expr = t > tLet ? 'panic' : 'worried'; }
    const p = { x: gx, y: gy + 330, s: 1, dir: 1, face: 0.5, expr, outfit: LIL, blink: 0, legL: { x: -20, y: 140, bend: 0.2 }, legR: { x: 30, y: 130, bend: -0.2 } };
    p.armL = { x: -60, y: -40, bend: 0.2 }; p.armR = { x: 60, y: -40, bend: -0.2 }; p.handL = 'grip'; p.handR = 'grip';
    const tImp = tLet + Math.sqrt(920 / 1100);
    if (t < tImp + 0.08) w += `<g transform="rotate(${f(ang)} ${f(gx)} ${f(gy)})">` + glider(gx, gy, 0, 1) + G.draw(p) + G.drawHands(p) + '</g>';   // pilot + glider move as one, all the way down
    else {   // the wreck: crumpled glider on its side, the pilot lying beside it
      w += `<g transform="translate(${f(gx)} 150) rotate(-18) scale(1 0.55)">` + glider(0, 0, 0, 1) + '</g>';
      const pd = { x: gx + 260, y: 200, s: 1, dir: 1, face: 0.6, expr: 'worried', outfit: LIL, blink: 0, ...standLegs(10) };
      w += `<g transform="rotate(84 ${f(gx + 260)} 200)">` + G.draw(pd) + '</g>'; }
    if (t > tFell) w += Txt(gx, -350, '1896', 140, '#FFFFFF', `text-anchor="middle" stroke="${INK}" stroke-width="10" paint-order="stroke" opacity="${f(win(t, tFell, tFell + 0.4))}"`);
    // air over the wing: smooth, then torn away (2D preview of the stall)
    if (t > tTip - 0.2 && t < tFell + 0.3) for (let k = 0; k < 4; k++) { const yy = gy - 160 - k * 50, tear = stalled * (30 + 20 * k) * Math.sin(t * 12 + k);
      w += `<path d="M${f(gx - 600)},${f(yy + 40)} C${f(gx - 200)},${f(yy - 40)} ${f(gx + 100)},${f(yy - 40 + tear)} ${f(gx + 600)},${f(yy + (1 - stalled) * 120 - stalled * 80 + tear)}" fill="none" stroke="${stalled > 0.5 ? '#E0393E' : '#FFFFFF'}" stroke-width="10" stroke-dasharray="40 20" opacity="0.8"/>`; }
    // our Otto at the bottom of the hill, pointing at himself ("also Otto")
    const oa = show(t, tO - 0.1, tHill + 0.5);
    let ov = '';
    const after = io(win(t, tFell + 0.3, tFell + 1.0));
    let cam = t < tTip ? { cx: 420, cy: -920, z: 0.55 } : { cx: lerp(gx, 700, after), cy: lerp(Math.min(gy, 100) - 150, -350, after), z: lerp(0.6, 0.5, after) };
    if (t >= tTip) { const hold = io(win(t, tLet - 0.35, tLet + 0.05)), gxL = 600 + 200 * Math.min(tLet - tTip, 2);
      cam = { cx: lerp(cam.cx, gxL + 250, hold), cy: lerp(cam.cy, -330, hold), z: lerp(cam.z, 0.5, hold) };
      const ma = win(t, tLet, tLet + 0.3) * (1 - win(t, tFell + 1.5, tFell + 2)); if (ma > 0) w += `<g opacity="${f(ma)}"><path d="M${f(gxL - 250)},-720 L${f(gxL - 250)},200" stroke="#FFFFFF" stroke-width="10" stroke-dasharray="40 24"/><path d="M${f(gxL - 290)},-720 L${f(gxL - 210)},-720 M${f(gxL - 290)},200 L${f(gxL - 210)},200" stroke="#FFFFFF" stroke-width="10"/></g>`; }
    if (gy >= 199 && t < tFell + 1.2) w += dust(gx, 200, win(t, tLet + Math.sqrt(920 / 1100) - 0.05, tLet + Math.sqrt(920 / 1100) + 0.6), 3);
    if (oa > 0) { const po = { x: -1150, y: -790, s: 1, dir: 1, face: 0.6, expr: 'smug', outfit: OTTO, blink: blinkAt(t, 2.5), ...standLegs(24) }; po.armR = G.reach(po, 'R', [po.x + 40, -260]); po.handR = 'point'; w += `<g opacity="${f(oa)}">` + G.draw(po) + G.drawHands(po) + '</g>'; }
    ov += big('OTTO LILIENTHAL', 720, 680, show(t, S('g3') - 0.1, tHill), '#FFFFFF', 90) + big('(ALSO OTTO)', 720, 780, show(t, S('g3'), tHill), '#FFD21F', 70);
    ov += big('2,000+ FLIGHTS', 720, 700, show(t, wordT('g4', 'two') - 0.1, S('g5')), '#FFD21F', 100);
    ov += big('TOO STEEP', 960, 260, show(t, wordT('g5', 'steep') - 0.2, tLet), '#E0393E', 100) + big('15 m FALL', 960, 260, show(t, tFell, tWhy), '#FFFFFF', 100);
    const qa = show(t, tWhy, S('l1') - 0.2); if (qa > 0) ov += `<g transform="translate(960 520) scale(${f(0.7 + 0.3 * sp(qa, 0.8))})" opacity="${f(qa)}">` + R(-300, -140, 600, 280, '#FFFFFF', 10, 30) + Txt(0, 60, 'WHY?', 180, '#E0393E', 'text-anchor="middle"') + '</g>';
    return { world: w, cam, lights: [[0, -3000, 8000, 0.9, '#FFF2D0']], bg: '#9CC3E8', dark: 0.05, tint: '#140E08', ov };
  }
  // Langley's Aerodrome on the Potomac houseboat: $50,000, catapult launch, nose-dive into the river (twice)
  const LANG = { tee: '#E9E2D0', teeD: '#C9C0AA', gear: false, phones: false, hair: 'short', hairCol: '#E0E0E0', beard: 0.7, beardCol: '#E0E0E0', coat: '#2C3445', hat: 'tophat', cravat: true };
  function aerodrome(x, y, ang) {
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})">` + R(-260, -20, 520, 40, '#8A6A4A', 6, 10)
      + Pth('M-240,-20 L-120,-20 L-150,-200 L-260,-200Z', '#EDE2C6', 5) + Pth('M120,-20 L240,-20 L210,-200 L100,-200Z', '#EDE2C6', 5)
      + Pth('M-240,20 L-120,20 L-150,200 L-260,200Z', '#E2D6B8', 5) + Pth('M120,20 L240,20 L210,200 L100,200Z', '#E2D6B8', 5) + Circ(0, 0, 26, '#B0262B', 5) + '</g>';
  }
  function sceneLangley(t) {
    const tL1 = S('l2'), tD1 = S('l3'), tN = S('l4'), tL2 = S('l5'), tD2 = S('l6');
    let w = R(-3000, -3000, 6000, 3000, '#B9CCE6', 0) + R(-3000, 0, 6000, 1500, '#4E7FA6', 0);
    for (let i = 0; i < 6; i++) w += `<path d="M${-3000 + i * 1100 + ((t * 120) % 400)},${60 + i * 50} q120,-30 240,0" stroke="#BFE4FF" stroke-width="8" fill="none"/>`;
    w += R(-900, -120, 900, 140, '#5A4030', 8) + R(-700, -420, 520, 300, '#7A5A3C', 8) + Pth('M-760,-420 L-450,-560 L-140,-420Z', '#4A3428', 8);   // houseboat
    w += `<path d="M-650,-560 L-200,-640" stroke="${INK}" stroke-width="18"/>`;   // catapult rail on the roof
    // each launch: off the roof rail, a short level run, then the nose drops and it plunges, hitting the water on the word "river"
    const tA1 = wordT('l2', 'launched') - 0.1, tI1 = wordT('l3', 'river'), tA2 = wordT('l5', 'again') - 0.2, tI2 = wordT('l6', 'river');
    const flight = (t0, t1) => { const u = clamp01((t - t0) / (t1 - t0)), d = clamp01((u - 0.3) / 0.7); return { x: lerp(-420, 600, u), y: -660 + 660 * Math.pow(d, 1.8), ang: -10 + 85 * io(d) }; };
    let ae = null;
    if (t < tA1) ae = { x: -420, y: -660, ang: -10 };
    else if (t < tI1) ae = flight(tA1, tI1);
    else if (t < tN) ae = null;
    else if (t < tA2) ae = { x: -420, y: -660, ang: -10 };
    else if (t < tI2) ae = flight(tA2, tI2);
    if (ae) w += aerodrome(ae.x, Math.min(ae.y, -40), ae.ang);
    const sp1 = win(t, tI1 - 0.05, tI1 + 0.8), sp2 = win(t, tI2 - 0.05, tI2 + 0.9);
    { const sa = t < tN ? sp1 : sp2; if (sa > 0 && sa < 1) { const H = 1100 * Math.sin(Math.PI * Math.min(1, sa * 1.3)), Wd = 260 + 260 * sa; w += Pth(`M${f(560 - Wd)},10 C${f(560 - Wd * 0.6)},${f(-H * 0.5)} ${f(560 - 140)},${f(-H)} 560,${f(-H * 0.9)} C${f(560 + 140)},${f(-H)} ${f(560 + Wd * 0.6)},${f(-H * 0.5)} ${f(560 + Wd)},10Z`, '#EAF6FF', 8) + Pth(`M${f(560 - Wd * 0.5)},10 C${f(560 - 80)},${f(-H * 0.6)} ${f(560 + 80)},${f(-H * 0.6)} ${f(560 + Wd * 0.5)},10Z`, '#BFE4FF', 0) + `<ellipse cx="560" cy="10" rx="${f(300 + 500 * sa)}" ry="${f(40 + 50 * sa)}" fill="none" stroke="#FFFFFF" stroke-width="10" opacity="${f(1 - sa)}"/>`; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k - 4.5) * 0.25, r = 700 * sa; w += `<circle cx="${f(560 + Math.cos(a) * r * 0.8)}" cy="${f(-Math.abs(Math.sin(a)) * r * (1.4 - sa))}" r="${f(34 * (1 - sa) + 8)}" fill="#FFFFFF" opacity="${f(0.9 * (1 - sa))}"/>`; } } }
    // Langley on deck (proud → mortified) + Otto on the bank, deadpan
    const pl = { x: -760, y: -120, s: 1, dir: 1, face: 0.5, expr: (t > tI1 && t < tN) || t > tI2 ? 'embarrassed' : 'proud', outfit: LANG, blink: blinkAt(t, 2.4), ...standLegs(22) };
    w += G.draw(pl);

    const fw = Math.max(win(t, tA1, tA1 + 0.6) * (1 - win(t, tN - 0.3, tN + 0.1)), win(t, tA2, tA2 + 0.6));   // camera follows the machine, smoothly
    const ft = ae ? ae : { x: 560, y: -40 };
    const cam = { cx: lerp(-300, ft.x + 100, 0.8 * fw), cy: lerp(-450, Math.min(-250, ft.y), 0.6 * fw), z: lerp(lerp(0.62, 0.8, win(t, S('l1'), tL1)), 0.88, fw) };
    let ov = '';
    const ma = show(t, wordT('l1', 'fifty') - 0.1, tL1); if (ma > 0) ov += `<g transform="translate(960 300) rotate(-8) scale(${f(0.6 + 0.4 * sp(ma, 0.8))})" opacity="${f(ma)}">` + R(-330, -90, 660, 180, 'none', 14, 20) + `<rect x="-330" y="-90" width="660" height="180" rx="20" fill="none" stroke="#1E9E57" stroke-width="16"/>` + Txt(0, 45, '$50,000', 140, '#1E9E57', 'text-anchor="middle"') + '</g>';
    ov += label('SAMUEL LANGLEY', 330, 760, show(t, wordT('l1', 'samuel') - 0.1, tL1), { size: 44 });
    const na = show(t, Math.max(tN - 0.05, tI1 + 0.75), tL2); if (na > 0) ov += `<g transform="translate(960 520) rotate(-3) scale(${f(0.6 + 0.4 * sp(na, 0.8))})" opacity="${f(na)}">` + R(-560, -300, 1120, 600, '#EDE6D6', 10, 4) + Txt(0, -190, 'THE NEW YORK TIMES · 1903', 46, INK, 'text-anchor="middle"') + `<path d="M-500,-150 L500,-150" stroke="${INK}" stroke-width="6"/>` + Txt(0, -50, 'FLYING MACHINES', 90, INK, 'text-anchor="middle"') + Txt(0, 50, 'WHICH DO NOT FLY', 90, INK, 'text-anchor="middle"') + Txt(0, 170, '"…one million to ten million years"', 50, '#B0262B', 'text-anchor="middle"') + '</g>';
    ov += big('TRY #2', 960, 230, show(t, tL2, tD2 + 0.6), '#FFFFFF', 90);
    ov += ottoBubble(t, [[tI1 + 0.2, 'shocked'], [tI2 + 0.2, 'unimpressed']], 'rbL');
    return { world: w, cam, lights: [[0, -2500, 5000, 0.9, '#FFF2D0']], bg: '#B9CCE6', dark: 0.05, tint: '#140E08', ov };
  }
  // the Wright brothers: 9 days later at Kitty Hawk; the bike shop; control (wing twist); wind tunnel; 12 s / 120 ft
  const WIL = { tee: '#E9E2D0', teeD: '#C9C0AA', gear: false, phones: false, hair: 'bald', hairCol: '#4A3426', coat: '#3B3026', cravat: true };
  const ORV = { tee: '#E9E2D0', teeD: '#C9C0AA', gear: false, phones: false, hair: 'short', hairCol: '#4A3426', mustache: true, coat: '#4A4A50', cravat: true };
  function flyer(x, y, ang = 0, s = 1, twist = 0, pilot = false) {   // the 1903 Flyer, seen slightly from above: two fabric wings, front elevator, twin rudder, two pusher props
    const DX = 90, DY = -70, CR = '#EDE2C6', WD = '#8A6A4A';
    const wing = (yy, c) => Pth(`M-520,${yy} L480,${yy} L${480 + DX},${yy + DY} L${-520 + DX},${yy + DY}Z`, c, 6);
    let o = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)}) scale(${-s} ${s})">`;
    o += wing(50, '#E2D6B8');   // lower wing
    for (const px of [-420, -220, 0, 220, 420]) o += `<path d="M${px},50 L${px + twist * (px / 420) * 30},-120 M${px + DX},${50 + DY} L${px + DX + twist * (px / 420) * 30},${-120 + DY}" stroke="${WD}" stroke-width="7"/>`;
    o += `<path d="M-500,20 L-760,-20 M-440,-60 L-700,-80" stroke="${WD}" stroke-width="6"/>` + Pth('M-820,-40 L-660,-40 L-600,-90 L-760,-90Z', CR, 5);   // front elevator on outriggers
    o += `<path d="M480,20 L680,-30 M480,-100 L680,-60" stroke="${WD}" stroke-width="6"/>` + R(660, -150, 26, 180, CR, 5) + R(700, -190, 26, 180, CR, 5);   // twin rudder
    for (const [px, py] of [[440, -40], [480 + DX * 0.6, -40 + DY * 0.6]]) o += `<ellipse cx="${px}" cy="${py}" rx="22" ry="95" fill="${WD}" fill-opacity="0.35" stroke="#121317" stroke-width="4"/>`;   // spinning props
    if (pilot) {   // Orville lying flat on his belly on the lower wing, head to the front, hands on the elevator lever (how the 1903 Flyer was flown)
      const pr = { x: 200, y: -10, s: 0.8, dir: 1, face: 0.65, expr: 'determined', outfit: ORV, blink: 0, ...standLegs(8) };
      pr.armR = { x: 60, y: -170, bend: 0.2 }; pr.armL = { x: 40, y: -160, bend: 0.2 };
      o += `<g transform="scale(-1 1) rotate(84 200 -10)">` + G.draw(pr) + '</g>';
    }
    o += wing(-120, CR) + '</g>';   // upper wing on top
    return o;
  }
  function sceneWright(t) {
    const tShop = S('w1'), tCtl = S('w4'), tTw = S('w5'), tBk = S('w6'), tTun = S('w7'), tFly = S('w8'), tJ = wordT('w8', 'hundred') - 0.1;
    let w = '', cam, ov = '', lights, bg;
    if (t > tFly - 0.1 && t < tJ - 0.1) {
      // Kitty Hawk dunes, cold wind: the Flyer lifts off; Orville lying on the wing, Wilbur running beside
      const u = t < tShop ? t - S('w1') : t - tFly; const lift = io(clamp01((u - 0.5) / 1.4)), fx = -600 + 220 * u, fy = -70 - 420 * lift + 14 * lift * Math.sin(u * 5);
      w = R(-4000, -3000, 9000, 3000, '#C9D9EA', 0) + Pth('M-4000,0 C-2000,-160 0,60 2000,-80 C3000,-140 4000,-40 5000,0 L5000,800 L-4000,800Z', '#E9D9AE', 10);
      w += `<path d="M-1200,-5 L2400,-5" stroke="#8A6A4A" stroke-width="10" stroke-dasharray="40 20"/>`;   // launch rail
      w += `<ellipse cx="${f(fx)}" cy="10" rx="${f(380 - 80 * lift)}" ry="22" fill="#000" opacity="${f(0.25 - 0.1 * lift)}"/>`;   // shadow on the sand
      w += flyer(fx, fy, -2 - 3 * lift, 0.7, 0, true);
      const tF = wordT('w8', 'flew'), cheer = t > tF;
      const pw = { x: fx + 420, y: 0, s: 1, dir: 1, face: cheer ? 0.3 : 0.5, expr: cheer ? 'joy' : 'surprised', outfit: WIL, blink: 0, ...gait(u * 300, 'run', t, { dir: 1 }) };
      if (cheer) { pw.armL = G.reach(pw, 'L', [pw.x - 120, -560]); pw.armR = G.reach(pw, 'R', [pw.x + 120, -560]); pw.handL = 'open'; pw.handR = 'open'; }
      w += G.draw(pw) + (cheer ? G.drawHands(pw) : '');
      cam = { cx: lerp(-200, fx + 100, 0.45), cy: -380 - 60 * io(win(t, wordT('w8', 'flew') - 0.3, wordT('w8', 'flew') + 0.6)), z: 0.72 + 0.12 * io(win(t, wordT('w8', 'flew') - 0.3, wordT('w8', 'flew') + 0.6)) };
      for (let k = 0; k < 8; k++) { const sx = fx - 300 - ((t * 500 + k * 90) % 700); w += `<ellipse cx="${f(sx)}" cy="${f(-20 - (k % 3) * 18)}" rx="40" ry="10" fill="#E9D9AE" opacity="${f(0.6 * lift)}"/>`; }   /* sand blowing back */
      lights = [[0, -2000, 5000, 0.9, '#FFF2D0']]; bg = '#C9D9EA';
      ov = big('9 DAYS AFTER LANGLEY', 960, 230, show(t, tFly, wordT('w8', 'december')), '#FFD21F', 100) + big('DEC 17, 1903 · KITTY HAWK', 960, 230, show(t, wordT('w8', 'december'), wordT('w8', 'twelve') - 0.3), '#FFFFFF', 80);
      { const fa = win(t, wordT('w8', 'flew') - 0.05, wordT('w8', 'flew') + 0.12) * (1 - win(t, wordT('w8', 'twelve') - 0.2, wordT('w8', 'twelve'))); if (fa > 0) ov += `<rect width="1920" height="1080" fill="#FFFFFF" opacity="${f(0.5 * (1 - win(t, wordT('w8', 'flew'), wordT('w8', 'flew') + 0.25)))}"/>` + big('IT FLEW.', 620, 640, fa, '#FFD21F', 150, -4); }
      ov += big('12 SECONDS', 960, 240, show(t, wordT('w8', 'twelve'), tJ), '#FFD21F', 110) + big('STEERED, NOT JUST LIFTED ✓', 960, 360, show(t, wordT('w8', 'twelve') + 0.3, tJ), '#1E9E57', 64);
      return { world: w, cam, lights, bg, dark: 0.05, tint: '#140E08', ov };
    }
    if (t > tJ - 0.1) {   // shorter than the wings of a jumbo jet: 120 ft flight vs 747 wingspan (≈ 211 ft)
      w = R(-4000, -3000, 9000, 4000, '#C9D9EA', 0) + R(-4000, 0, 9000, 800, '#6E7C5A', 0) + R(-4000, 220, 9000, 300, '#4A4D55', 0) + `<path d="M-4000,370 L5000,370" stroke="#FFFFFF" stroke-width="14" stroke-dasharray="120 90"/>`;
      const M = 7.6;   // 1 ft = 7.6 units
      w += Pth(`M-800,-60 L${-800 + 211 * M},-60 L${-800 + 211 * M - 120},-110 L-800,-110Z`, '#C9CED4', 8) + Txt(-800 + 105 * M, -150, 'JUMBO JET WINGSPAN TODAY: 211 ft', 70, INK, 'text-anchor="middle"');
      const a = win(t, tJ, tJ + 0.5); w += `<g opacity="${f(a)}"><path d="M-800,80 L${-800 + 120 * M},80" stroke="#E0393E" stroke-width="20"/>` + Txt(-800 + 60 * M, 190, 'FIRST FLIGHT: 120 ft', 70, '#E0393E', 'text-anchor="middle"') + '</g>';
      return { world: w, cam: { cx: 0, cy: -60, z: 0.9 }, lights: [[0, -2000, 5000, 0.9, '#FFF2D0']], bg: '#C9D9EA', dark: 0.05, tint: '#140E08', ov: '' };
    }
    // the bicycle shop (Dayton, Ohio): the brothers act every beat; Otto watches from the door
    w = R(-2000, -1600, 4000, 1600, '#7A5A3C', 0) + R(-2000, 0, 4000, 600, '#4A3428', 0);
    { const bike = (bx) => Circ(bx, -95, 88, 'none', 10) + Circ(bx + 210, -95, 88, 'none', 10) + `<path d="M${bx},-95 L${bx + 80},-230 L${bx + 180},-230 L${bx + 210},-95 M${bx + 80},-230 L${bx + 110},-95 L${bx},-95 M${bx + 180},-230 L${bx + 190},-290 M${bx + 160},-290 L${bx + 230},-290 M${bx + 80},-230 L${bx + 70},-270" stroke="#2A2C31" stroke-width="10" fill="none" stroke-linecap="round"/>` + R(bx + 45, -282, 60, 16, INK, 0, 6);
      w += bike(-1180) + bike(-900) + Txt(-1000, -700, 'WRIGHT CYCLE CO.', 54, '#F4EEDF', 'text-anchor="middle" font-weight="900" letter-spacing="4"'); }   // the bike shop
    w += R(-500, -200, 1000, 30, '#8A6A4A', 6) + R(-470, -170, 24, 170, '#5A4030', 5) + R(446, -170, 24, 170, '#5A4030', 5);   // workbench
    const reading = t < tCtl - 0.2, shocked = t > wordT('w1', 'watching') - 0.2 && t < tCtl;
    const pw = { x: -420, y: 0, s: 1, dir: 1, face: 0.45, expr: reading ? (shocked ? 'shocked' : 'curious') : t > tCtl ? 'determined' : 'curious', outfit: WIL, blink: blinkAt(t, 2.4), ...standLegs(24) };
    const po = { x: -170, y: 0, s: 1, dir: -1, face: -0.3, expr: shocked ? 'shocked' : t > tBk && t < tTun ? 'annoyed' : t > tTun ? 'proud' : 'curious', outfit: ORV, blink: blinkAt(t, 2.7, 2), ...standLegs(24), lean: reading ? -0.12 : 0 };
    if (reading) { pw.armR = G.reach(pw, 'R', [-600, -400]); pw.armL = G.reach(pw, 'L', [-780, -380]); pw.handR = 'grip'; pw.handL = 'grip'; }
    else if (t < tTw) { pw.armR = G.reach(pw, 'R', [-200, -560]); pw.handR = 'point'; }   // "control!"
    if (t > tBk - 0.1 && t < tTun) { po.armL = G.reach(po, 'L', [-60, -420]); po.handL = 'point'; }
    w += G.draw(pw) + G.draw(po);
    if (reading) w += `<g transform="translate(-700 -420) rotate(-5)">` + R(-120, -90, 240, 180, '#EDE6D6', 5, 3) + Txt(0, -40, 'LILIENTHAL', 32, INK, 'text-anchor="middle"') + Txt(0, 10, 'CRASH', 46, '#B0262B', 'text-anchor="middle"') + Txt(0, 60, '1896', 30, INK, 'text-anchor="middle"') + '</g>';
    w += G.drawHands(pw) + G.drawHands(po);
    cam = { cx: lerp(-420, -170, win(t, tShop, tTw)) + 40 * Math.sin(t * 0.7), cy: -420, z: lerp(1.15, 1.0, win(t, tShop, tTw)) };
    if (t > tTw - 0.1 && t < tBk) {   // the wing twist: a big wing warping, next to a bird's wingtip doing the same
      const tw = 2 * Math.sin((t - tTw) * 2.6), a = show(t, tTw, tBk);
      {   // the Flyer seen from the FRONT: the wingtips twist opposite ways and the whole plane ROLLS into a turn
        const roll = 11 * tw, CR = '#EDE2C6', WD = '#8A6A4A';
        const wingF = (y) => Pth(`M-640,${f(y - 14 - 34 * tw)} L-380,${y - 14} L380,${y - 14} L640,${f(y - 14 + 34 * tw)} L640,${f(y + 14 + 34 * tw)} L380,${y + 14} L-380,${y + 14} L-640,${f(y + 14 - 34 * tw)}Z`, CR, 8);
        let fl = wingF(-120) + wingF(80);
        for (const sx of [-560, -340, -120, 120, 340, 560]) fl += `<path d="M${sx},-106 L${sx},66" stroke="${WD}" stroke-width="8"/>`;
        fl += Circ(0, 40, 34, '#F4F4F2', 6) + R(-40, 70, 80, 40, '#4A4A50', 5, 10) + `<path d="M-200,94 L-220,200 M200,94 L220,200 M-260,200 L-160,200 M160,200 L260,200" stroke="${WD}" stroke-width="8"/>`;   // Orville's head + skids
        fl += Pth(`M-660,${f(-170 - 60 * tw)} l0,-50 l-36,26Z`, '#E0393E', 5) + Pth(`M660,${f(-170 + 60 * tw)} l0,50 l36,-26Z`, '#E0393E', 5);   // tip-twist arrows
        w += `<g opacity="${f(a)}" transform="translate(150 -900) rotate(${f(roll)})">` + fl + '</g>';
        w += `<g opacity="${f(a)}">` + Txt(150, -560, tw > 0.3 ? 'BANKS RIGHT →' : tw < -0.3 ? '← BANKS LEFT' : 'LEVEL', 64, '#FFFFFF', `text-anchor="middle" stroke="${INK}" stroke-width="8" paint-order="stroke"`) + '</g>';
      }
      // a gull in a sky circle: its wingtips twist the same way
      w += `<g opacity="${f(a)}" transform="translate(-850 -950)"><clipPath id="birdc"><circle r="300"/></clipPath><circle r="300" fill="#9CC3E8"/><g clip-path="url(#birdc)" transform="rotate(${f(-12 * tw)})">`
        + `<ellipse cx="0" cy="0" rx="120" ry="45" fill="#F4F4F2" stroke="${INK}" stroke-width="7"/>` + Circ(115, -25, 38, '#F4F4F2', 7) + Pth('M148,-28 l44,10 l-44,8Z', '#F2C230', 4) + Circ(124, -34, 6, INK, 0)
        + Pth('M-110,-10 l-60,-30 l10,40Z', '#F4F4F2', 6)
        + Pth(`M-20,-20 L-60,${f(-200 - 40 * tw)} L60,${f(-230 - 40 * tw)} L60,-20Z`, '#DADCE0', 7) + Pth(`M-60,${f(-200 - 40 * tw)} L60,${f(-230 - 40 * tw)} L${f(30 + 50 * tw)},${f(-280 - 40 * tw)}Z`, INK, 5)
        + '</g><circle r="300" fill="none" stroke="#121317" stroke-width="10"/></g>' + Txt(-850, -580, 'A BIRD DOES IT TOO', 90, '#FFFFFF', `text-anchor="middle" stroke="${INK}" stroke-width="8" paint-order="stroke" opacity="${f(a)}"`);
      ov += big('THE WINGS TWIST', 1150, 230, a, '#FFD21F', 86);
      cam = { cx: lerp(cam.cx, -100, io(a)), cy: lerp(-420, -720, io(a)), z: 0.62 };
    }
    if (t > tBk - 0.1 && t < tTun) {   // the book of numbers everyone used: wrong (red ✗ stamp)
      w += `<g transform="translate(150 -620)">` + Txt(0, -220, "LILIENTHAL'S TABLES", 54, '#FFFFFF', `text-anchor="middle" stroke="${INK}" stroke-width="8" paint-order="stroke"`) + R(-300, -190, 600, 380, '#EDE6D6', 8, 4) + `<path d="M0,-190 L0,190" stroke="${INK}" stroke-width="5"/>`;
      const nums = ['0.0054', '0.0049', '0.0051', '0.0055', '0.0050'];
      nums.forEach((n, k) => { w += Txt(-150, -110 + k * 62, n, 40, '#3A3D44', 'text-anchor="middle"') + Txt(150, -110 + k * 62, nums[(k + 2) % 5], 40, '#3A3D44', 'text-anchor="middle"'); });
      const xa = sp(win(t, wordT('w6', 'wrong') - 0.15, wordT('w6', 'wrong') + 0.25), 0.8);
      if (xa > 0) w += `<g transform="scale(${f(xa)})"><path d="M-240,-150 L240,150 M240,-150 L-240,150" stroke="#E0393E" stroke-width="22"/>` + Txt(0, 260, 'WRONG', 110, '#E0393E', `text-anchor="middle" stroke="${INK}" stroke-width="6" paint-order="stroke"`) + '</g>';
      w += '</g>'; cam = { cx: 120, cy: -560, z: 0.85 };
    }
    if (t > tTun - 0.1) {   // the wind tunnel: a wooden box, a fan, tiny wings swapped in and out, 200 tested
      w += `<g transform="translate(150 -60) scale(1.45) translate(0 120)">` + R(-420, -640, 840, 260, '#8A6A4A', 8) + R(-380, -600, 760, 180, '#2A2C31', 0) + Circ(-330, -510, 70, '#5A5560', 6);
      for (let k = 0; k < 4; k++) { const a = t * 20 + k * Math.PI / 2; w += `<path d="M-330,-510 L${f(-330 + 60 * Math.cos(a))},${f(-510 + 60 * Math.sin(a))}" stroke="#C9CED4" stroke-width="12"/>`; }
      for (let k = 0; k < 6; k++) w += `<path d="M${-240 + k * 40},${-560 + k * 5} L${f(-200 + k * 40 + ((t * 600 + k * 50) % 400))},${-560 + k * 5}" stroke="#BFE4FF" stroke-width="4" opacity="0.7"/>`;
      const wk = Math.floor((t - tTun) * 6) % 3; w += Pth(['M100,-500 C140,-540 220,-540 260,-500 C220,-515 140,-515 100,-500Z', 'M100,-500 C150,-560 220,-550 260,-500 C220,-520 140,-520 100,-500Z', 'M100,-505 C130,-530 230,-530 260,-505 C220,-512 140,-512 100,-505Z'][wk], '#C9CED4', 4) + '</g>';
      const n = Math.max(1, Math.min(200, Math.floor(200 * clamp01((t - tTun) / Math.max(0.5, wordT('w7', 'hundred') - tTun + 0.3)))));
      ov += big(`${n} WING${n === 1 ? '' : 'S'} TESTED`, 960, 240, show(t, tTun, tFly - 0.1), '#FFD21F', 90);
      cam = { cx: 150, cy: -560, z: lerp(1.0, 1.25, win(t, tTun, tFly)) };
    }
    ov += label('WILBUR', 520, 330, show(t, wordT('w3', 'wilbur') - 0.1, tCtl), { size: 44 }) + label('ORVILLE', 900, 330, show(t, wordT('w3', 'orville') - 0.1, tCtl), { size: 44 });
    ov += big('LIFT ✓', 760, 260, show(t, wordT('w4', 'lift') - 0.1, tTw), '#1E9E57', 100) + big('CONTROL ✗', 1200, 260, show(t, wordT('w4', 'control') - 0.1, tTw), '#E0393E', 100);
    ov += ottoBubble(t, [[wordT('w1', 'watching'), 'curious'], [wordT('w6', 'wrong'), 'shocked'], [wordT('w7', 'hundred'), 'starstruck']], 'rbW', 1730);
    return { world: w, cam, lights: [[0, -1300, 2600, 0.95, '#FFE8B0'], [-1200, -1200, 1400, 0.5, '#FFF2D0']], bg: '#8A6A4C', dark: 0.12, tint: '#140E08', ov };
  }
  // ---- the 3D wing (lib/components/wing3d.js)
  let E = null;
  function mount3d(canvas) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(W, HH, false);
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = THREE.SRGBColorSpace; r.shadowMap.enabled = true;
    const s = new THREE.Scene(); s.background = new THREE.Color(0xdfe3e8);
    { const env = new THREE.Scene(); env.add(new THREE.Mesh(new THREE.BoxGeometry(100, 100, 100), new THREE.MeshBasicMaterial({ color: 0x9aa1aa, side: THREE.BackSide })));
      const lt = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })); lt.position.set(-30, 40, 20); lt.lookAt(0, 0, 0); env.add(lt);
      s.environment = new THREE.PMREMGenerator(r).fromScene(env, 0.02).texture; }
    s.add(new THREE.HemisphereLight(0xffffff, 0x8a9099, 0.7));
    const k = new THREE.DirectionalLight(0xffffff, 2.0); k.position.set(-300, 900, 700); s.add(k);
    { const fl = new THREE.DirectionalLight(0xffffff, 0.6); fl.position.set(600, 200, 500); s.add(fl); }
    const wing = Wing3D.build(THREE, s, { span: 110 });
    const cam = new THREE.PerspectiveCamera(30, W / HH, 1, 20000);
    return { r, s, wing, cam, v: new THREE.Vector3() };
  }
  function render3d(t) {
    const { r, s, wing, cam } = E;
    const tCurv = wordT('f2', 'curved'), tAng = wordT('f2', 'angle'), tFlow = S('f3'), tDown = wordT('f3', 'downward'), tLift = S('f4'), tHand = S('f5'), tP = S('f6'), tMore = S('f7'), tFar = S('f8'), tPeel = S('f9'), tStall = S('f10');
    const aoa = t < tMore ? 6 : t < tFar ? lerp(6, 12, io(win(t, tMore, tMore + 1.2))) : lerp(12, 20, io(win(t, tFar, tFar + 1.4)));
    const stall = io(win(t, tFar + 0.8, wordT('f9', 'collapses') + 0.2));
    const flow = win(t, tFlow - 0.2, tFlow + 0.8);
    const lift = sp(win(t, wordT('f4', 'pushes') + 0.1, wordT('f4', 'up') + 0.3), 0.7);
    const liftScale = t < tMore ? 1 : lerp(1, 1.9, io(win(t, tMore, tMore + 1.2)));
    const tCol = wordT('f9', 'collapses'), col = io(win(t, tCol - 0.25, tCol + 0.35));   // lift arrow shrinks to nothing on "collapses", the wing sags
    wing.update(t, { aoa, stall, flow, lift: lift * (1 - col), dip: 0.6 * col, liftScale, pressure: show(t, wordT('f6', 'pressure') - 0.1, tMore + 0.4, 0.3), down: show(t, tDown - 0.1, tLift + 1.2, 0.3), t0: tFlow });
    const lerpC = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
    const c0 = [-20, 20, 0, 1100, 30, 10], c1 = [140, -40, 0, 1550, 12, 4], c2 = [160, 20, 0, 1650, 8, 3];
    const c = t < tFlow ? lerpC(c0, c1, io(win(t, S('f1') - 0.2, tFlow))) : lerpC(c1, c2, io(win(t, tFlow, tStall)));
    const a = (c[4] * Math.PI) / 180, e = (c[5] * Math.PI) / 180;
    cam.position.set(c[0] + c[3] * Math.sin(a) * Math.cos(e), c[1] + c[3] * Math.sin(e), c[2] + c[3] * Math.cos(a) * Math.cos(e)); cam.lookAt(c[0], c[1], c[2]);
    r.render(s, cam);
    const pr = (p) => { E.v.set(p[0], p[1], p[2]).project(cam); return [(E.v.x * 0.5 + 0.5) * W, (-E.v.y * 0.5 + 0.5) * HH]; };
    const lab = (text, p3, bx, by, al, col) => { if (al <= 0.01) return ''; const p = pr(p3); return label(text, bx, by, al, { size: 44, color: col, dot: p }); };
    let o = '';
    o += lab('THE WING, SLICED', wing.pt.top(50), 600, 200, show(t, S('f1') + 0.1, tAng - 0.1), '#1E5BFF');
    o += lab('TILTED UP', wing.pt.le, 520, 760, show(t, tAng - 0.1, tFlow + 0.5), '#E0393E') + lab('CURVED', wing.pt.top(30), 1300, 220, show(t, tCurv - 0.1, tFlow + 0.5), '#1E5BFF');
    o += lab('AIR PUSHED DOWN', [700, wing.streamY(700, 110), wing.Z], 1250, 860, show(t, tDown - 0.1, tLift + 1.2), '#1E5BFF');
    if (lift > 0.02 && stall < 0.6) { const b = pr([-60, 30, wing.Z]); o += big('LIFT', Math.min(1700, b[0] + 230), Math.max(300, b[1] - 300), win(t, wordT('f4', 'up') - 0.1, wordT('f4', 'up') + 0.2), '#FFD21F', 110); }
    const pa = show(t, wordT('f6', 'pressure') - 0.1, tMore + 0.4, 0.3);
    o += label('LOW PRESSURE', 1300, 200, pa, { size: 64, color: '#1E6BFF', dot: pr(wing.pt.top(28)) }) + label('HIGH PRESSURE', 1300, 860, pa, { size: 64, color: '#E06A10', dot: pr(wing.pt.bottom(40)) });
    o += big('MORE TILT = MORE LIFT', 960, 840, show(t, tMore + 0.3, tFar - 0.1), '#FFFFFF', 80);
    o += big('TOO FAR', 960, 840, show(t, tFar + 0.8, tPeel), '#E0393E', 110) + big('STALL', 700, 840, show(t, tStall - 0.1, S('j1') - 0.2), '#E0393E', 170);
    // car-window hand (2D inset): a tilted hand gets pushed up by the air
    const ha = show(t, tHand - 0.1, tP + 0.4);
    if (ha > 0) {   // Otto in a car, hand out of the window: tilt the hand and the air pushes it up
      const tilt = -14 - 8 * Math.sin((t - tHand) * 3), lift = 30 * (0.5 + 0.5 * Math.sin((t - tHand) * 3 - 1));
      const po = { x: -60, y: 260, s: 0.8, dir: 1, face: 0.55, expr: 'joy', outfit: OTTO, blink: blinkAt(t, 2.5), ...standLegs(20) };
      po.armR = G.reach(po, 'R', [150, -90 - lift]); po.handR = 'open'; po.handRotR = tilt * Math.PI / 180;
      o += `<g transform="translate(1500 600) scale(${f(0.75 + 0.25 * sp(ha, 0.8))})" opacity="${f(ha)}"><clipPath id="carc"><rect x="-330" y="-260" width="660" height="460" rx="40"/></clipPath><g clip-path="url(#carc)">`
        + R(-330, -260, 660, 460, '#9CC3E8', 0) + R(-330, 60, 660, 200, '#5A9A4A', 0) + G.draw(po) + R(-330, 40, 660, 200, '#B0262B', 8, 0) + R(-330, -260, 90, 330, '#B0262B', 0) + G.drawHands(po);
      for (let k = 0; k < 4; k++) o += `<path d="M${f(330 - ((t * 700 + k * 170) % 700))},${-160 + k * 45} l-90,0" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>`;
      o += `<path d="M150,${f(-130 - lift)} L150,${f(-230 - lift)}" stroke="#FFD21F" stroke-width="12"/>` + Pth(`M150,${f(-270 - lift)} l-24,44 l48,0Z`, '#FFD21F', 5) + `</g><rect x="-330" y="-260" width="660" height="460" rx="40" fill="none" stroke="${INK}" stroke-width="10"/></g>`;
    }
    // Otto reacts (bubble, bottom-left): smug at "more lift", shocked at the stall
    const rx = [[wordT('f7', 'more'), 'smug'], [wordT('f9', 'peels'), 'shocked']].find(([t0]) => t > t0 - 0.1 && t < t0 + 1.7);
    if (rx) { const k = sp(win(t, rx[0] - 0.1, rx[0] + 0.3), 0.7) * (1 - io(win(t, rx[0] + 1.4, rx[0] + 1.7)));
      const pb = { x: 0, y: 0, s: 1, dir: 1, face: 0.35, expr: rx[1], blink: 0, look: [0.4, -0.1], outfit: OTTO, ...standLegs(24) };
      o += `<g transform="translate(190 770) scale(${f(k)})"><clipPath id="rcA"><circle r="130"/></clipPath><circle r="130" fill="#FFD21F"/><g clip-path="url(#rcA)"><g transform="scale(1.7) translate(0 345)">${G.draw(pb)}</g></g><circle r="130" fill="none" stroke="${INK}" stroke-width="9"/></g>`; }
    // stall callback: Lilienthal's glider in a bubble
    const la = show(t, wordT('f10', 'lilienthal') - 0.3, S('j1') - 0.2);
    if (la > 0) o += `<g transform="translate(1560 620) scale(${f(0.6 + 0.4 * sp(la, 0.8))})" opacity="${f(la)}"><clipPath id="lc"><circle r="200"/></clipPath><circle r="200" fill="#9CC3E8"/><g clip-path="url(#lc)">` + glider(0, 40, -30, 0.4) + `</g><circle r="200" fill="none" stroke="${INK}" stroke-width="10"/></g>` + label('1896', 1560, 380, la, { size: 44, color: '#E0393E' });
    return o;
  }
  function sceneJet(t) {   // a jumbo jet at cruise; then the cockpit: STALL warning in training
    const tT = S('j2');
    if (t < tT - 0.1) {
      let w = `<defs><linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3E6FB8"/><stop offset="1" stop-color="#BFD9F0"/></linearGradient></defs>` + R(-6000, -4000, 12000, 8000, 'url(#sky2)', 0);
      for (let i = 0; i < 6; i++) { const x = ((i * 1700 - t * 900) % 9000 + 9000) % 9000 - 4500; w += `<ellipse cx="${x}" cy="${600 + (i % 3) * 300}" rx="700" ry="140" fill="#FFFFFF" opacity="0.8"/>`; }
      w += `<g transform="translate(0 ${f(20 * Math.sin(t))}) rotate(${f(1.5 * Math.sin(t * 0.8))})">` + Pth('M100,-60 L600,-60 L-250,-470 L-420,-470Z', '#AEB4BB', 10) + Pth('M-1800,0 C-1700,-110 -1400,-140 -1100,-140 L1400,-140 C1650,-140 1800,-60 1850,0 C1800,60 1650,90 1400,90 L-1100,90 C-1500,90 -1750,60 -1800,0Z', '#F4F6F8', 12)
        + Pth('M-150,40 L650,40 L-450,560 L-700,560Z', '#C9CED4', 10) + `<ellipse cx="120" cy="260" rx="170" ry="62" fill="#E3E6EA" stroke="#121317" stroke-width="9"/><ellipse cx="-250" cy="440" rx="140" ry="52" fill="#E3E6EA" stroke="#121317" stroke-width="9"/>` + Pth('M-1450,-140 L-1200,-140 L-1550,-560 L-1700,-560Z', '#1E5BFF', 10) + R(-1500, -70, 2700, 26, '#1E5BFF', 0);
      for (let k = 0; k < 18; k++) w += R(-1100 + k * 130, -90, 40, 50, '#2A3A5A', 4, 18);
      w += '</g>';
      return { world: w, cam: { cx: lerp(-300, 300, win(t, S('j1'), tT)), cy: 0, z: lerp(0.38, 0.46, win(t, S('j1'), tT)) }, lights: [[0, -3000, 8000, 0.9, '#FFF2D0']], bg: '#3E6FB8', dark: 0.04, tint: '#140E08', ov: big('≈ 400 TONS', 960, 250, show(t, wordT('j1', 'four') - 0.1, tT - 0.1), '#FFD21F', 130) };
    }
    let w = R(-2000, -1400, 4000, 2400, '#2A2C31', 0) + Pth('M-1500,-1250 L-120,-1250 L-200,-560 L-1300,-560Z', '#7FB3E8', 12) + Pth('M120,-1250 L1500,-1250 L1300,-560 L200,-560Z', '#7FB3E8', 12);
    for (let i = 0; i < 4; i++) w += `<ellipse cx="${f(-1200 + ((i * 900 - t * 600) % 2600 + 2600) % 2600)}" cy="${-900 + (i % 2) * 120}" rx="260" ry="60" fill="#FFFFFF" opacity="0.8"/>`;
    w += R(-1500, -560, 3000, 900, '#3A3D44', 10);
    for (let k = 0; k < 6; k++) w += Circ(-1000 + k * 400, -300, 110, '#1A1B1F', 8) + `<path d="M${-1000 + k * 400},-300 l${f(70 * Math.cos(t * (k + 1)))},${f(-70 * Math.abs(Math.sin(t * (k + 1))))}" stroke="#FFFFFF" stroke-width="8"/>`;
    const blink = Math.sin(t * 14) > 0 ? 1 : 0.3;
    w += `<g opacity="${f(win(t, wordT('j2', 'stall') - 0.4, wordT('j2', 'stall')) * blink + 0.15)}">` + R(-260, -420, 520, 130, '#E0393E', 8, 14) + Txt(0, -330, 'STALL', 90, '#FFFFFF', 'text-anchor="middle"') + '</g>';
    const pp = { x: 650, y: 1150, s: 4, sit: 0.45, legL: { x: -110, y: 150, bend: 0.35 }, legR: { x: -140, y: 150, bend: 0.35 }, dir: -1, face: -0.4, expr: t > wordT('j2', 'stall') - 0.3 ? 'determined' : 'neutral', outfit: { tee: '#FFFFFF', teeD: '#D9D2C0', gear: false, phones: false, hair: 'short', hairCol: '#4A3426', coat: '#1D2A44' }, blink: blinkAt(t, 2.5), ...standLegs(24) };
    pp.armR = G.reach(pp, 'R', [700, 120]); pp.handR = 'grip';
    pp.armR = G.reach(pp, 'R', [260, 560]); pp.armL = G.reach(pp, 'L', [140, 600]); pp.handL = 'grip'; w += R(80, 520, 340, 50, '#1A1B1F', 8, 20) + R(225, 560, 50, 700, '#1A1B1F', 6) + G.draw(pp) + G.drawHands(pp);
    return { world: w, cam: { cx: 0, cy: -300, z: 0.55 }, lights: [[0, -800, 2000, 0.8, '#FFE2B0']], bg: '#2A2C31', dark: 0.2, tint: '#140E08', ov: big('PILOTS TRAIN TO AVOID IT', 960, 230, show(t, wordT('j2', 'train') - 0.1, S('j3') - 0.2), '#FFFFFF', 76) };
  }
  function sceneMoon(t) {   // 12 seconds in 1903 → 66 years later, a boot print on the Moon
    const tM = S('j4');
    if (t < tM - 0.1) {
      const fx = -250 + 160 * (t - S('j3')), fy = -300 + 12 * Math.sin(t * 3);
      let w = R(-4000, -3000, 9000, 3000, '#C9D9EA', 0) + Pth('M-4000,0 C-2000,-160 0,60 2000,-80 L5000,0 L5000,800 L-4000,800Z', '#E9D9AE', 10) + `<ellipse cx="${f(fx)}" cy="10" rx="300" ry="20" fill="#000" opacity="0.15"/>` + flyer(fx, fy, -2, 0.7, 0, true);
      return { world: w, cam: { cx: fx, cy: -300, z: 0.6 }, lights: [[0, -2000, 5000, 0.9, '#FFF2D0']], bg: '#C9D9EA', dark: 0.05, tint: '#140E08', ov: big('12 SECONDS · 1903', 960, 250, show(t, S('j3'), tM - 0.1), '#FFFFFF', 100) };
    }
    let w = R(-4000, -3000, 9000, 4000, '#05070D', 0); for (let i = 0; i < 60; i++) w += Circ(-3000 + (i * 397) % 6000, -2600 + (i * 211) % 2300, 6, '#E8ECF5', 0);
    w += Circ(1100, -1150, 220, '#3E7FB8', 8) + Pth('M980,-1240 C1060,-1320 1140,-1190 1220,-1240 C1180,-1110 1060,-1070 980,-1240Z', '#6FA04A', 0);
    w += Pth('M-4000,0 C-2000,-120 0,40 2000,-60 L5000,0 L5000,1000 L-4000,1000Z', '#9A9AA0', 10);
    const a = win(t, tM + 0.3, tM + 0.8);
    w += `<g opacity="${f(a)}">` + `<path d="M-700,-60 L-700,-700" stroke="#C9CED4" stroke-width="14"/>` + R(-700, -700, 300, 180, '#FFFFFF', 6) + R(-700, -700, 120, 90, '#1E5BFF', 0) + [0, 1, 2, 3].map((k) => R(-580, -700 + k * 45, 180, 22, '#E0393E', 0)).join('') + '</g>';
    {   // astronaut: white suit, backpack, helmet with a gold visor
      const ax = -350, ay = -40, sw = '#F4F6F8';
      let as = R(ax - 150, ay - 420, 90, 200, '#C9CED4', 7, 16);   // backpack
      as += R(ax - 80, ay - 190, 60, 190, sw, 7, 22) + R(ax + 10, ay - 190, 60, 190, sw, 7, 22) + R(ax - 92, ay - 30, 84, 40, '#9A9AA0', 6, 12) + R(ax - 2, ay - 30, 84, 40, '#9A9AA0', 6, 12);   // legs + boots
      as += R(ax - 100, ay - 430, 200, 260, sw, 8, 50) + R(ax - 40, ay - 360, 80, 50, '#C9CED4', 5, 8) + Circ(ax - 22, ay - 335, 7, '#E0393E', 0) + Circ(ax + 2, ay - 335, 7, '#1E5BFF', 0);   // body + chest box
      as += R(ax - 150, ay - 410, 56, 170, sw, 7, 26) + R(ax + 94, ay - 440, 56, 150, sw, 7, 26);   // arms (right arm waving up)
      as += Circ(ax, ay - 520, 110, sw, 8) + `<ellipse cx="${ax + 20}" cy="${ay - 515}" rx="78" ry="62" fill="#E8B84A" stroke="${INK}" stroke-width="6"/><ellipse cx="${ax + 0}" cy="${ay - 540}" rx="30" ry="14" fill="#FFF2C0" opacity="0.8"/>`;   // helmet + gold visor
      w += `<g opacity="${f(a)}">` + as + '</g>'; }
    w += `<g opacity="${f(a)}" transform="translate(250 -120) scale(1.3)">` + `<ellipse cx="0" cy="0" rx="200" ry="70" fill="#7A7A82" stroke="${INK}" stroke-width="6"/>`; for (let k = 0; k < 8; k++) w += R(-170 + k * 44, -40, 26, 80, '#5A5A62', 0); w += '</g>';
    return { world: w, cam: { cx: 300, cy: -500, z: 0.62 }, lights: [[1400, -1600, 3000, 0.6, '#FFFFFF']], bg: '#05070D', dark: 0.1, tint: '#05070D', ov: big('1969', 960, 400, show(t, wordT('j4', 'moon') - 0.3, S('j5') - 0.2), '#FFFFFF', 130) + big('66 YEARS LATER', 960, 230, show(t, tM, S('j5') - 0.2), '#FFD21F', 80) };
  }
  function sceneCabin(t) {   // Otto on his flight to Egypt: pyramids below the wing; now he knows what a stall is
    const tK = S('j6');
    let w = R(-1400, -1300, 2800, 1300, '#B9B2A6', 0) + R(-1400, -1300, 2800, 520, '#D9D4CB', 0) + R(-1400, -30, 2800, 600, '#3E3A46', 0);
    const WX = 230, WY = -335;
    w += `<defs><clipPath id="wc"><rect x="${WX - 60}" y="${WY - 90}" width="120" height="180" rx="54"/></clipPath></defs><g clip-path="url(#wc)">` + R(WX - 80, WY - 110, 160, 220, '#9CC3E8', 0) + R(WX - 80, WY + 10, 160, 120, '#E9C98A', 0)
      + Pth(`M${WX - 40},${WY + 40} L${WX - 25},${WY + 18} L${WX - 10},${WY + 40}Z`, '#C98A30', 2) + Pth(`M${WX - 5},${WY + 44} L${WX + 15},${WY + 14} L${WX + 35},${WY + 44}Z`, '#D89A3A', 2) + Pth(`M${WX - 80},${WY - 5} L${WX + 80},${WY - 40} L${WX + 80},${WY - 25} L${WX - 80},${WY + 15}Z`, '#9AA3B0', 3) + '</g>'
      + `<rect x="${WX - 60}" y="${WY - 90}" width="120" height="180" rx="54" fill="none" stroke="#C9CDD3" stroke-width="14"/><rect x="${WX - 60}" y="${WY - 90}" width="120" height="180" rx="54" fill="none" stroke="${INK}" stroke-width="5"/>`;
    w += Pth('M-170,-470 C-170,-520 -60,-520 -60,-470 L-38,-120 L-196,-120Z', '#2B3F73', 7) + R(-162, -480, 96, 70, '#EDEDED', 5, 18) + R(-210, -128, 300, 52, '#2B3F73', 7, 16) + R(-150, -76, 34, 76, '#555A66', 5, 0) + R(40, -76, 34, 76, '#555A66', 5, 0);
    w += Pth('M560,-430 C560,-470 650,-470 650,-430 L670,-120 L540,-120Z', '#2B3F73', 7) + R(540, -128, 200, 52, '#2B3F73', 7, 16) + R(580, -76, 34, 76, '#555A66', 5, 0) + R(690, -76, 34, 76, '#555A66', 5, 0);   // the seat in front
    const nervous = t > tK + 0.4;
    const p = { x: -15, y: 0, s: 1, dir: 1, face: nervous ? 0.75 : 0.45, expr: nervous ? 'worried' : 'joy', look: nervous ? [0.9, -0.3] : [0.2, -0.1], outfit: OTTO, blink: blinkAt(t, 2.6), sit: 0.45, legL: { x: 100, y: 150, bend: -0.35 }, legR: { x: 135, y: 150, bend: -0.35 }, bob: nervous ? 3 * Math.sin(t * 30) : 0 };
    p.armL = G.reach(p, 'L', [110, -192]); p.handL = 'grip';
    if (t > S('j6', 1) - 0.35) { p.face = 0.05; p.look = [0, 0]; p.expr = 'unimpressed'; p.blink = 0; }   // deadpan stare at the camera to end
    if (!nervous) { p.armR = G.reach(p, 'R', [150, -320]); p.handR = 'grip'; }
    w += G.draw(p) + (nervous ? '' : postcard(160, -350, 0.5, -8)) + R(-40, -196, 180, 30, '#22335E', 7, 14) + R(108, -196, 24, 80, '#22335E', 6, 6) + G.drawHands(p);
    const cam = { cx: 200, cy: -300, z: lerp(1.25, 1.42, win(t, S('j5'), END)) };
    return { world: w, cam, lights: [[300, -900, 1100, 0.75, '#FFE2A0'], [WX, WY, 260, 0.4, '#FFF2D0']], bg: '#1A1822', dark: 0.25, tint: '#140E08', ov: big('5 HOURS TO EGYPT', 960, 230, show(t, wordT('j5', 'booked') - 0.1, tK), '#FFFFFF', 76) };
  }

  // ---------------- captions + tag ----------------
  const chunks = []; { let cur = []; WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (/[.,?!:;]$/.test(w.t) || cur.length >= 3 || !n || n.line !== w.line || (n.s - w.e) > 0.35) { chunks.push(cur); cur = []; } }); }
  function captions(t) {
    const c = chunks.find((ch, i) => t >= ch[0].s - 0.05 && t < (chunks[i + 1] ? Math.min(chunks[i + 1][0].s - 0.05, ch[ch.length - 1].e + 0.6) : ch[ch.length - 1].e + 0.6));
    if (!c) return '';
    const Y = 1000, pop = 0.9 + 0.1 * sp(win(t, c[0].s - 0.05, c[0].s + 0.3), 0.9);
    let o = `<g transform="translate(960 ${Y - 25}) scale(${f(pop)}) translate(-960 ${-(Y - 25)})"><text x="960" y="${Y}" font-family="Inter" font-weight="900" font-size="74" text-anchor="middle" stroke="#121317" stroke-width="16" stroke-linejoin="round" paint-order="stroke">`;
    c.forEach((w, i) => { const a = win(t, w.s - 0.06, w.s + 0.04); o += `<tspan fill="${w.y ? '#FFD21F' : '#FFFFFF'}" fill-opacity="${f(0.62 + 0.38 * a)}">${(i ? ' ' : '') + w.t.replace(/&/g, '&amp;')}</tspan>`; });
    return o + '</text></g>';
  }
  const SC = { room: sceneRoom, tower: sceneTower, monk: sceneMonk, ship: sceneShip, table: sceneTable, glider: sceneGlider, langley: sceneLangley, wright: sceneWright, jet: sceneJet, moon: sceneMoon, cabin: sceneCabin };
  const svg = document.getElementById('s'), cv = document.getElementById('c');
  window.renderAt = function (t) {
    const sh = SHOTS.find((x) => t >= x[1] && t < x[2]) || SHOTS[SHOTS.length - 1];
    let o = '';
    if (sh[0] === 'wing') { if (!E) E = mount3d(cv); cv.style.display = 'block'; const lab = render3d(t); if (!window.CLEAN) o += lab; }
    else {
      cv.style.display = 'none';
      const Sx = SC[sh[0]](t);
      o += view(Sx.world, Sx.cam, W, HH, Sx.bg) + lighting(Sx.lights, Sx.cam, W, HH, Sx.dark, Sx.tint);
      if (Sx.ov && !window.CLEAN) o += Sx.ov;
    }
    const k = SHOTS.indexOf(sh), fin = k > 0 && SHOTS[k - 1][0] !== sh[0] ? 1 - win(t, sh[1], sh[1] + 0.16) : 0; if (fin > 0) o += `<rect width="${W}" height="${HH}" fill="#FFFFFF" opacity="${f(0.5 * fin)}"/>`;
    if (sh[3] && !window.CLEAN) { const first = SHOTS.find((s) => s[3] === sh[3]); o += H.tag(sh[3], win(t, first[1] + 0.15, first[1] + 0.5), W); }
    if (!window.NOCAP) o += captions(t);
    svg.innerHTML = o;
  };
})();
