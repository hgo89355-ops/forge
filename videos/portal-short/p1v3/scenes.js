  // ===== PORTAL Part 1 v3 (owner 2026-12-01): 2D normal world (storm hook) → dive → 3D white universe =====
  const P = {
    bolt1: 0.55, wide: 2.1, bolt2: 3.4, porch: 4.6, look: 5.2, push: 6.2, slam: 6.9, room: 7.2, reveal: 7.9, step: 9.0,
    gus1: [10.4, 11.4], grab: 10.6, otto1: [12.0, 13.6], touch: 14.0, suck: 14.4, tug: 15.2, snap: 17.6, fallBack: 17.9, gusStare: 18.5,
    dive: 19.5, D3: 20.9, bonk1: 23.2, bonk2: 25.4, crash: 27.9, sit: 29.3, lookUp: 30.6, disc: 32.8, press1: 33.6, eq: 33.9,
    stare: 35.6, press2: 37.0, grin: 38.6, part2: 39.4, END: 41.4,
  };
  window.P1 = P;
  const END = P.END;
  window.FILM_PUNCH = P.crash;
  window.FILM = { END };
  const SUBS = [['run', [0.15, 1.3], 'RUN!!', '#FFFFFF'], ['gus1', P.gus1, "Otto, don't.", '#9BE3B5'], ['otto1', P.otto1, "I'm just trying it out.", '#FFFFFF'], ['whoa', [P.suck + 0.1, P.snap], 'WHOAAAA!', '#FFD21F']];
  const cs = (k) => `stroke="${INK}" stroke-width="${k}" paint-order="stroke" stroke-linejoin="round"`;
  const hash = H.util.hash, GUS = H.OUT.buddy;
  const talk = (t, a, b) => (t >= a && t <= b ? (Math.sin((t - a) * 23) > -0.1 ? 'o' : 'tight') : null);

  // ---------------- storm pieces ----------------
  function stormSky(cx, cy, t) {
    let o = R(cx - 3000, cy - 3000, 6000, 3000, '#262A44', 0);
    for (let i = 0; i < 14; i++) { const x = cx - 1600 + i * 260 + 40 * Math.sin(t * 0.5 + i), y = cy - 1500 + 120 * hash(i); o += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(260 + 80 * hash(i * 3))}" ry="${f(120 + 40 * hash(i))}" fill="${i % 2 ? '#353A5C' : '#2E3250'}"/>`; }
    return o;
  }
  function rain(t, a = 1) {   // screen-space diagonal rain
    let o = `<g opacity="${f(0.55 * a)}" stroke="#C9D6FF" stroke-width="3" stroke-linecap="round">`;
    for (let i = 0; i < 90; i++) { const ph = (t * (2.2 + hash(i)) + hash(i * 3)) % 1, x = -200 + hash(i * 7) * 1500 + ph * 260, y = -100 + ph * 2100; o += `<path d="M${f(x)},${f(y)} l-36,90"/>`; }
    return o + '</g>';
  }
  function bolt(x0, y0, x1, y1, seed, a) {   // jagged lightning bolt (world space)
    if (a <= 0.01) return '';
    let d = `M${x0},${y0}`, n = 9;
    for (let i = 1; i <= n; i++) { const u = i / n; d += ` L${f(lerp(x0, x1, u) + (i < n ? (hash(seed + i) - 0.5) * 160 : 0))},${f(lerp(y0, y1, u))}`; }
    return `<g opacity="${f(a)}"><path d="${d}" stroke="#B9C8FF" stroke-width="110" fill="none" opacity="0.3" stroke-linejoin="round"/><path d="${d}" stroke="#E6ECFF" stroke-width="48" fill="none" opacity="0.7" stroke-linejoin="round"/><path d="${d}" stroke="#FFFFFF" stroke-width="20" fill="none" stroke-linejoin="round"/><circle cx="${x1}" cy="${y1}" r="90" fill="#FFFFFF" opacity="0.9"/></g>`;
  }
  const flashA = (t) => Math.max(t < 0.25 ? 1 - t / 0.25 : 0, Math.exp(-Math.max(0, t - P.bolt1) * 7) * (t > P.bolt1 ? 1 : 0), Math.exp(-Math.max(0, t - P.bolt2) * 7) * (t > P.bolt2 ? 0.8 : 0));
  function street2d(t, camx) {
    let o = stormSky(camx, -300, t);
    for (let i = -8; i < 30; i++) {   // houses (dark, storm)
      const x = i * 420 + camx * 0.4, hgt = 520 + 140 * hash(i * 3.1);
      o += R(x, -hgt - 120, 360, hgt, '#3E3A55', 0) + Pth(`M${x - 20},${-hgt - 120} L${x + 180},${-hgt - 300} L${x + 380},${-hgt - 120}Z`, '#322E48', 0);
      for (let k = 0; k < 2; k++) o += R(x + 60 + k * 160, -hgt + 20, 70, 80, hash(i + k) > 0.6 ? '#E9C46A' : '#2A2740', 0, 6);
    }
    o += R(camx - 3000, -120, 6000, 120, '#3E5A3E', 0);
    o += R(camx - 3000, -40, 6000, 140, '#7E7A74', 6) + R(camx - 3000, 100, 6000, 900, '#2E2E36', 0);
    for (let i = -20; i < 60; i++) o += `<path d="M${i * 160},-40 L${i * 160 - 30},100" stroke="#6A665F" stroke-width="5"/>`;
    return o;
  }
  // ---------------- HOOK: sprinting through the storm, lightning splits a tree right behind them ----------------
  function sceneRun(t) {
    const d = 330 * t, ox = d, gx = d - 170;
    const po = H.gait(d, 'run', t, { x: ox, y: 0, s: 1, dir: 1, face: 0.5, outfit: OTTO, expr: 'panic', blink: 0, look: [1, 0] });
    const pg = H.gait(d + 60, 'run', t + 0.15, { x: gx, y: 0, s: 1, dir: 1, face: 0.45, outfit: GUS, expr: 'panic', blink: 0, look: [1, 0] });
    if (t > P.bolt1 && t < P.bolt1 + 0.8) { po.look = [-1, 0]; po.face = -0.2; po.expr = 'bugeyed'; }
    const TX = 260;   // the tree that gets struck (right behind them at the strike)
    let w = street2d(t, ox), split = t > P.bolt1 ? clamp01((t - P.bolt1) * 3) : 0;
    w += `<g transform="rotate(${f(-28 * split)} ${TX - 20} -100)">` + R(TX - 40, -520, 40, 420, '#4A3A2E', 6) + Circ(TX - 40, -600, 150, '#2F4A30', 6) + '</g>';
    w += `<g transform="rotate(${f(24 * split)} ${TX + 20} -100)">` + R(TX, -520, 40, 420, '#4A3A2E', 6) + Circ(TX + 60, -600, 140, '#2F4A30', 6) + '</g>';
    if (split > 0) for (let i = 0; i < 8; i++) { const k = (t - P.bolt1) * 2; w += Circ(TX + (i - 4) * 40 * (1 + k), -520 - 200 * k * hash(i) + 300 * k * k, 10, '#FFB347', 0, `opacity="${f(Math.max(0, 1 - k))}"`); }
    w += H.who('buddy', pg) + G.draw(po);
    w += bolt(TX, -2600, TX, -520, 11, t > P.bolt1 ? Math.exp(-(t - P.bolt1) * 5) : 0);
    const sh = t > P.bolt1 ? 26 * Math.sin(t * 85) * Math.exp(-(t - P.bolt1) * 4) : 0;
    const cam = { cx: lerp(ox + 40, ox - 60, win(t, 0, P.wide)) + sh, cy: -330 + sh * 0.6, z: lerp(2.5, 2.1, win(t, 0, P.wide)) };
    return { world: w, cam, bg: '#262A44', lights: [[ox, -500, 900, 0.6, '#C9D6FF']], dark: 0.28, over: rain(t) };
  }
  // ---------------- the house in the storm: purple pulsing windows, weird sounds, door rattles ----------------
  function sceneHouse(t) {
    const HX = 400, run = 1 - win(t, P.wide, P.porch), pulse = 0.5 + 0.5 * Math.sin(t * 11) * Math.sin(t * 3.3);
    let w = street2d(t, 200);
    w += R(HX - 520, -760, 1040, 720, '#A89A86', 7) + Pth(`M${HX - 600},-760 L${HX},-1100 L${HX + 600},-760Z`, '#6E3E30', 7);
    for (const wx of [HX - 420, HX + 220]) w += R(wx, -640, 200, 170, '#7A4CFF', 6, 6) + `<rect x="${wx}" y="-640" width="200" height="170" rx="6" fill="#E0D2FF" opacity="${f(0.6 * pulse)}"/>`;
    const rattle = t > P.porch ? 4 * Math.sin(t * 60) : 0, open = sp(win(t, P.push, P.push + 0.4), 0.6) * (1 - win(t, P.slam - 0.15, P.slam));
    w += R(HX - 90, -400, 180, 360, '#5A3FA8', 0) + `<rect x="${HX - 90}" y="-400" width="180" height="360" fill="#B79BFF" opacity="${f(0.5 * pulse)}"/>`;
    w += `<g transform="translate(${f(HX - 90 + rattle)} -400) scale(${f(1 - 0.85 * open)} 1)">` + R(0, 0, 180, 360, '#5A3424', 7, 4) + Circ(150, 190, 10, '#F2C230', 4) + '</g>';
    const inK = win(t, P.push + 0.2, P.slam - 0.1);
    const ox = lerp(HX - 1100, HX - 300, 1 - run) + 260 * inK, gx = ox - 200 + 120 * inK;
    const po = Object.assign(run > 0 ? H.gait(800 * (1 - run), 'run', t, { dir: 1 }) : H.standLegs(26), { x: ox, y: 0, s: 1, dir: 1, face: 0.6, outfit: OTTO, expr: 'surprised', blink: blinkAt(t, 2.5), look: [1, -0.2], alpha: 1 - inK });
    const pg = Object.assign(run > 0 ? H.gait(800 * (1 - run), 'run', t + 0.2, { dir: 1 }) : H.standLegs(24), { x: gx, y: 0, s: 1, dir: 1, face: 0.5, outfit: GUS, expr: 'worried', blink: blinkAt(t, 3, 1), look: [1, 0], crouch: 0.15, alpha: 1 - inK });
    if (t > P.look && t < P.push) { po.face = -0.6; po.look = [-1, 0]; pg.face = 0.8; pg.look = [1, 0]; po.expr = 'suspicious'; }
    if (inK < 0.98) w += H.who('buddy', pg) + G.draw(po);
    w += bolt(HX + 900, -2600, HX + 1000, -300, 23, t > P.bolt2 ? Math.exp(-(t - P.bolt2) * 5) : 0);
    const zin = io(win(t, P.look - 0.1, P.look + 0.3)) * (1 - io(win(t, P.push - 0.2, P.push + 0.2)));
    const cam = { cx: lerp(lerp(ox + 250, HX - 200, win(t, P.wide, P.porch)), ox - 100, zin) + rattle * 0.5, cy: lerp(-470, -360, zin), z: lerp(1.25, 2.4, zin) };
    return { world: w, cam, bg: '#262A44', lights: [[HX, -400, 700, 1.0, '#B99BFF'], [ox, -400, 700, 0.4]], dark: 0.34, over: rain(t, 0.8) };
  }
  // ---------------- the room: a SMALL portal by the bed ----------------
  const PX = -540, PY = -420, PR = 120;
  function sceneRoom(t) {
    const stormFlash = t > P.room && ((t * 0.7) % 1) < 0.04 ? 1 : 0;
    let w = room(t, 1) + R(880, -820, 240, 820, '#2A1C14', 0) + R(1080, -820, 60, 820, '#6B3E2A', 7, 4);
    const grow = sp(win(t, P.room, P.room + 0.5), 0.6) * (1 + 0.2 * win(t, P.suck, P.snap));
    w += portal(PX, PY, PR * grow * (0.95 + 0.05 * Math.sin(t * 9)), t, 1);
    const stepK = io(win(t, P.step, P.step + 1.2)) * 0.55 + io(win(t, P.otto1[1] - 0.3, P.touch)) * 0.45;
    let ox = lerp(520, -260, stepK), gx = lerp(700, ox + 170, io(win(t, P.gus1[0] - 0.5, P.grab)));
    // the tug of war: the portal drags them both toward it, Gus pulls back
    const tug = win(t, P.suck, P.snap), drag = 90 * Math.sin(Math.min(1, tug) * Math.PI * 3) * (1 - tug) + 60 * tug;
    if (t > P.suck) { ox -= drag; gx = ox + 190; }
    const po = Object.assign(stepK > 0 && stepK < 1 ? H.gait(780 * stepK, 'sneak', t, { dir: -1 }) : H.standLegs(28), { x: ox, y: 0, s: 1, dir: -1, face: 0.6, outfit: OTTO, blink: blinkAt(t, 2.7), look: [1, 0], expr: t < P.reveal + 0.7 ? 'bugeyed' : 'curious' });
    const pg = Object.assign(H.standLegs(24), { x: gx, y: 0, s: 1, dir: -1, face: 0.6, outfit: GUS, blink: blinkAt(t, 3.2, 3), look: [1, 0], expr: t < P.reveal + 0.7 ? 'bugeyed' : 'worried', crouch: 0.15 });
    const gm = talk(t, P.gus1[0], P.gus1[1]); if (gm) pg.mouth = gm;
    if (t >= P.grab && t < P.snap) {   // Gus grabs Otto's (left) hand and holds on
      const hl = G.handPos ? G.handPos(po, 'L') : [ox + 20, -200];
      pg.armR = G.reach(pg, 'R', hl); pg.handR = 'fist'; pg.lean = t > P.suck ? -0.35 : -0.1; pg.crouch = t > P.suck ? 0.45 : 0.2; pg.expr = t > P.suck ? 'maxEffort' : 'worried';
    }
    if (t >= P.otto1[0] - 0.2 && t < P.touch - 0.6) { po.face = -0.5; po.look = [-1, 0]; po.expr = 'smug'; po.mouth = talk(t, P.otto1[0], P.otto1[1]) || undefined; }
    if (t >= P.touch - 0.6) {   // reach in with the right hand → finger in → the HAND gets sucked, arm stretches like rubber
      po.face = 0.7; po.look = [1, 0];
      const reachK = io(win(t, P.touch - 0.6, P.touch)), suckK = io(win(t, P.suck, P.suck + 0.5));
      const tip = [lerp(ox - 120, PX + 40, reachK), lerp(-250, PY + 10, reachK)];
      const hand = suckK > 0 ? [lerp(tip[0], PX, suckK), lerp(tip[1], PY, suckK)] : tip;
      po.armR = { x: hand[0] - ox, y: hand[1] + 290, bend: 0 }; po.handR = suckK > 0.6 ? 'fist' : 'point';
      if (G.handPos) for (let it = 0; it < 3; it++) { const hp = G.handPos(po, 'R'); po.armR = { x: po.armR.x + (hand[0] - hp[0]), y: po.armR.y + (hand[1] - hp[1]), bend: 0 }; }   // land the hand exactly on target
      po.armR.stretch = 1 + 3 * suckK;   // the portal pulls his arm out like rubber (gag)
      if (G.handPos) for (let it = 0; it < 3; it++) { const hp = G.handPos(po, 'R'); po.armR = Object.assign({}, po.armR, { x: po.armR.x + (hand[0] - hp[0]), y: po.armR.y + (hand[1] - hp[1]) }); }
      po.expr = t < P.touch ? 'curious' : t < P.suck ? 'surprised' : 'bugeyed';
      if (t > P.suck) { po.lean = -0.35; po.crouch = 0.4; po.legL = { x: 60, y: 150, bend: 0.3 }; po.legR = { x: 130, y: 150, bend: 0.2 }; }
    }
    // SNAP: Otto zips into the portal; Gus falls on his backside
    const fling = io(win(t, P.snap, P.snap + 0.4));
    if (fling > 0) {
      if (fling < 1) w += `<g transform="translate(${f(lerp(ox, PX, fling))} ${f(lerp(0, PY + 150, fling))}) rotate(${f(-fling * 720)}) scale(${f(1 - 0.95 * fling)}) translate(${f(-ox)} 0)">` + G.draw(Object.assign(po, { expr: 'panic' })) + '</g>';
      Object.assign(pg, H.standLegs(24), { sit: io(win(t, P.fallBack, P.fallBack + 0.3)), lean: -0.2, armR: { x: -40, y: 60 }, expr: t > P.gusStare ? 'deadpan' : 'bugeyed', face: t > P.gusStare ? 0 : 0.6, look: [0, 0] });
    } else w += G.draw(po);
    if (t > P.suck && t < P.snap + 0.1) w += Circ(PX, PY, PR * 0.66 * grow, '#05030F', 0) + portal(PX, PY, PR * 0.75 * grow, t, 0.85);   // the portal's mouth swallows his hand
    w += H.who('buddy', pg);
    // camera
    let cam; const C = (cx, cy, z) => ({ cx, cy, z });
    if (t < P.reveal) cam = C(560, -360, 2.4);   // close on their faces, lit purple
    else if (t < P.reveal + 1.0) cam = C(PX + 40, PY, lerp(2.6, 2.2, win(t, P.reveal, P.reveal + 1)));   // the small portal
    else if (t < P.reveal + 0.9 + 0.2) cam = C(0, -460, 0.85);
    else if (t < P.gus1[0] - 0.3) cam = C((ox + PX) / 2, -420, 1.15);
    else if (t < P.otto1[0] - 0.2) cam = C(gx - 40, -360, 2.4);
    else if (t < P.touch - 0.6) cam = C(ox, -360, 2.5);
    else if (t < P.snap + 0.5) cam = C((ox + PX) / 2 + 60, -380, 1.2);
    else if (t < P.dive) cam = C(gx, -280, 2.2);
    else { const k = io(win(t, P.dive, P.D3)); cam = C(lerp(gx, PX, k), lerp(-280, PY, k), lerp(2.2, 22, k * k)); }   // dive into the portal
    if (t > P.suck && t < P.snap) { cam.cx += 6 * Math.sin(t * 60); cam.cy += 5 * Math.cos(t * 55); }
    let over = '';
    if (stormFlash) over += `<rect width="1080" height="1920" fill="#DDE6FF" opacity="0.25"/>`;
    if (t > P.D3 - 0.35) over += `<rect width="1080" height="1920" fill="#FFFFFF" opacity="${f(win(t, P.D3 - 0.35, P.D3))}"/>`;
    return { world: w, cam, bg: '#1C2448', lights: [[PX, PY, 520, 1.0, '#A98BFF'], [400, -500, 700, 0.45]], dark: 0.5, over };
  }
  // ---------------- dialogue subtitles ----------------
  function subtitles(t) {
    const s = SUBS.find(([, [a, b]]) => t >= a - 0.05 && t <= b + 0.3);
    if (!s) return '';
    const [, [a], txt, col] = s, pop = 0.88 + 0.12 * sp(win(t, a - 0.05, a + 0.25), 0.9), fs = txt.length > 14 ? 78 : 120;
    return `<g transform="translate(540 1600) scale(${f(pop)})"><text x="0" y="0" font-family="Inter" font-weight="900" font-size="${fs}" text-anchor="middle" fill="${col}" ${cs(20)}>${txt}</text></g>`;
  }
  window.render2D = function (t) {
    const Sx = t < P.wide ? sceneRun(t) : t < P.room ? sceneHouse(t) : sceneRoom(t);
    let o = view(Sx.world, Sx.cam, W, HH, Sx.bg) + lighting(Sx.lights, Sx.cam, W, HH, Sx.dark, '#03050D') + (Sx.over || '');
    const fa = flashA(t); if (fa > 0.01 && t < P.room) o += `<rect width="1080" height="1920" fill="#E6ECFF" opacity="${f(0.75 * fa)}"/>`;
    return o + subtitles(t);
  };
  window.subtitles = subtitles;
