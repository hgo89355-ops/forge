/* PORTAL — Part 1 v3 (owner 2026-12-01): normal world 2D (storm hook), portal world 3D (white universe). window.renderAt(t). */
(function () {
  const H = window.History2D, G = window.Guide2D;
  const { f, clamp01, win, lerp, io, sp, bump, noise, blinkAt } = H.util;
  const { R, Pth, Circ, Txt, view, lighting } = H;
  const INK = '#121317', W = 1080, HH = 1920;
  const OTTO = { gear: true };

  // ---------------- Otto's room (side wall-on view) ----------------
  const DESK = { x0: 60, x1: 700, top: -190 }, SCR = { x: 210, y: -600, w: 400, h: 290 };   // monitor screen (world)
  function room(t, night = 0, brk = null, scrIn = '') {   // brk (0..1) + scrIn: the desk smash at the end (owner 2026-11-30)
    let o = R(-1600, -1700, 3600, 1700, '#B9C7D8', 0);                                       // wall
    for (let x = -1600; x < 2000; x += 160) o += `<path d="M${x},-1700 L${x},0" stroke="#AEBCCE" stroke-width="4"/>`;
    o += R(-1600, -90, 3600, 90, '#9AA8BA', 0) + `<path d="M-1600,-90 L2000,-90" stroke="#7E8BA0" stroke-width="6"/>`;   // skirting
    // window (evening sky) + curtains
    o += R(-720, -1180, 420, 460, night ? '#1C2448' : '#F2B880', 9) + `<path d="M-510,-1180 L-510,-720 M-720,-950 L-300,-950" stroke="${INK}" stroke-width="12"/>`;
    o += Circ(-380, -1090, 40, '#FFE9B0', 5);
    o += Pth('M-760,-1220 L-680,-1220 L-700,-700 L-790,-690Z', '#3B5BA8', 6) + Pth('M-340,-1220 L-260,-1220 L-230,-690 L-320,-700Z', '#3B5BA8', 6);
    // poster + shelf with books
    o += R(-180, -1240, 230, 300, '#F4F1EA', 7, 6) + Txt(-65, -1130, 'IQ', 90, '#E0393E') + Txt(-65, -1030, 'TEST', 44, INK) + Txt(-65, -980, 'CHAMP', 32, INK);
    o += R(800, -980, 420, 26, '#8C6A45', 6);
    ['#E0393E', '#3B7BF6', '#F2C230', '#1E9E57', '#7A3A6A', '#E07A1F'].forEach((c, i) => { o += R(820 + i * 58, -1150 + (i % 2) * 18, 46, 170 - (i % 2) * 18, c, 5, 3); });
    // floor
    o += R(-1600, 0, 3600, 900, '#9C7A55', 0) + `<path d="M-1600,2 L2000,2" stroke="${INK}" stroke-width="8"/>`;
    for (let x = -1600; x < 2000; x += 210) o += `<path d="M${x},2 L${x - 150},900" stroke="#87664A" stroke-width="5"/>`;
    // bed (left)
    o += R(-1500, -230, 760, 120, '#6B4423', 7, 8) + R(-1480, -310, 720, 90, '#3B7BF6', 7, 14) + R(-1470, -360, 220, 70, '#F4F1EA', 6, 20) + R(-1520, -520, 60, 520, '#6B4423', 7, 8);
    // desk + lamp + monitor + keyboard (when brk != null: the desk top splits where Otto's fists land and both halves cave in)
    const legs = R(DESK.x0 + 20, DESK.top + 40, 30, -DESK.top - 40, '#6B4423', 6) + R(DESK.x1 - 50, DESK.top + 40, 30, -DESK.top - 40, '#6B4423', 6);
    const XS = 290, b = brk || 0, a1 = 30 * b, a2 = -24 * b;
    const leftTop = R(DESK.x0, DESK.top, XS - DESK.x0, 40, '#8C6A45', 7, 6) + R(140, DESK.top - 22, 240, 22, '#E4E7EC', 6, 6);
    const rightTop = R(XS, DESK.top, DESK.x1 - XS, 40, '#8C6A45', 7, 6) + R(420, DESK.top - 16, 46, 16, '#E4E7EC', 5, 8)
      + R(SCR.x + SCR.w / 2 - 20, SCR.y + SCR.h, 40, DESK.top - SCR.y - SCR.h, '#3A3E48', 6) + R(SCR.x + SCR.w / 2 - 90, DESK.top - 18, 180, 18, '#3A3E48', 6, 6)
      + R(SCR.x - 18, SCR.y - 18, SCR.w + 36, SCR.h + 36, '#2A2C31', 8, 14) + scrIn
      + `<path d="M640,${DESK.top} L640,-420 L560,-470" stroke="${INK}" stroke-width="14" fill="none"/><path d="M640,${DESK.top} L640,-420 L560,-470" stroke="#F2C230" stroke-width="6" fill="none"/>` + Pth('M520,-500 L600,-500 L580,-450 L540,-450Z', '#F2C230', 6);
    if (brk == null) o += legs + leftTop + rightTop;
    else {
      o += legs + `<g transform="rotate(${f(a1)} ${DESK.x0 + 35} ${DESK.top + 40})">${leftTop}</g>` + `<g transform="rotate(${f(a2)} ${DESK.x1 - 35} ${DESK.top + 40})">${rightTop}</g>`;
      if (b > 0.02) for (let i = 0; i < 9; i++) {   // splinters + dust from the break
        const ang = -Math.PI * (0.15 + 0.7 * ((i * 37) % 9) / 9), d = 40 + 260 * Math.min(1, b * 1.3) * (0.5 + ((i * 53) % 7) / 10);
        const x = XS + Math.cos(ang) * d, y = DESK.top + 20 + Math.sin(ang) * d + 220 * b * b;
        o += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(i * 47 + b * 400)})" opacity="${f(1 - 0.6 * b)}">` + Pth('M-22,-5 L22,-8 L18,6 L-20,4Z', '#C8A472', 4) + '</g>';
        o += `<circle cx="${f(XS + (i - 4) * 40)}" cy="${f(DESK.top + 30 - 60 * b)}" r="${f(20 + 50 * b)}" fill="#D9D2C5" opacity="${f(0.5 * (1 - b))}"/>`;
      }
    }
    return o;
  }
  // chair (behind Otto)
  const chair = (x) => R(x - 110, -470, 36, 360, '#3A3E48', 7, 10) + R(x - 110, -132, 200, 34, '#4A4E58', 7, 10) + R(x - 22, -98, 22, 80, '#2A2C31', 5) + R(x - 100, -22, 180, 22, '#2A2C31', 5, 8);

  // ---------------- what's on the monitor ----------------
  function portal(cx, cy, r, t, a = 1) {
    if (a <= 0.01 || r < 2) return '';
    let o = `<defs><radialGradient id="pg"><stop offset="0" stop-color="#05030F"/><stop offset="0.55" stop-color="#2B1466"/><stop offset="0.8" stop-color="#7A4CFF"/><stop offset="1" stop-color="#7A4CFF" stop-opacity="0"/></radialGradient></defs>`;
    o += `<g opacity="${f(a)}"><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r * 1.25)}" ry="${f(r * 1.35)}" fill="url(#pg)"/>`;
    for (let i = 0; i < 7; i++) {
      const rr = r * (0.35 + i * 0.12), rot = (t * (60 + i * 25) * (i % 2 ? -1 : 1)) % 360;
      o += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rr)}" ry="${f(rr * 1.08)}" fill="none" stroke="${['#C9B6FF', '#7FE7FF', '#9F7BFF'][i % 3]}" stroke-width="${f(r * 0.03)}" stroke-dasharray="${f(rr * 1.4)} ${f(rr * 0.9)}" stroke-linecap="round" transform="rotate(${f(rot)} ${f(cx)} ${f(cy)})" opacity="${f(0.85 - i * 0.07)}"/>`;
    }
    for (let i = 0; i < 16; i++) {   // sparks spiralling in
      const ph = ((t * 0.6 + hash(i * 5)) % 1), ang = hash(i) * 6.28 + ph * 5, rr = r * 1.6 * (1 - ph);
      o += Circ(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr * 1.08, r * 0.025 * (1 - ph) + 2, '#E8E0FF', 0, `opacity="${f(1 - ph)}"`);
    }
    return o + '</g>';
  }
  // ---------- Otto's room (room() from the AI Shorts) + a door on the right ----------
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
  // ===== the 3D white universe (owner: white background, white debris, a moon-like world to land on) =====
  const T3 = THREE, INK3 = 0x14151a;
  const canvas = document.getElementById('c');
  const RR = new T3.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); RR.setPixelRatio(1); RR.setSize(W, HH, false);
  RR.shadowMap.enabled = true; RR.shadowMap.type = T3.PCFSoftShadowMap; RR.outputColorSpace = T3.SRGBColorSpace;
  const ramp = new T3.DataTexture(new Uint8Array([165, 165, 165, 255, 220, 220, 220, 255, 255, 255, 255, 255]), 3, 1, T3.RGBAFormat);
  ramp.minFilter = ramp.magFilter = T3.NearestFilter; ramp.needsUpdate = true;
  const TM = {}; const tm = (c) => TM[c] || (TM[c] = new T3.MeshToonMaterial({ color: c, gradientMap: ramp }));
  const OLM = {}; const olm = (w) => OLM[w] || (OLM[w] = (() => { const m = new T3.MeshBasicMaterial({ color: INK3, side: T3.BackSide }); m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normal * ${w.toFixed(2)};`); }; return m; })());
  function M3(geo, color, parent, pos, rot, ol = 1.4, shadow = true) {
    const m = new T3.Mesh(geo, typeof color === 'string' ? tm(color) : color); m.castShadow = shadow; m.receiveShadow = true;
    if (pos) m.position.set(pos[0], pos[1], pos[2]); if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    if (ol) m.add(new T3.Mesh(geo, olm(ol))); parent.add(m); return m;
  }
  const scene3 = new T3.Scene(); scene3.background = new T3.Color('#F7F7F4');
  const uni = new T3.Group(); scene3.add(uni);
  const MOON_R = 2600;
  M3(new T3.SphereGeometry(MOON_R, 120, 80), '#C9C6BF', uni, [0, -MOON_R, 0], null, 4);
  for (let i = 0; i < 30; i++) {   // craters
    const th = 0.03 + hash(i) * 0.45, ph = hash(i * 3) * Math.PI * 2, r = 50 + 150 * hash(i * 7);
    const n = new T3.Vector3(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph));
    const c = M3(new T3.CircleGeometry(r, 40), '#B2AEA6', uni, null, null, 0, false);
    c.position.copy(n.clone().multiplyScalar(MOON_R + 1.2)).add(new T3.Vector3(0, -MOON_R, 0)); c.lookAt(n.clone().multiplyScalar(MOON_R * 2).add(new T3.Vector3(0, -MOON_R, 0)));
  }
  const DEB = [];
  for (let i = 0; i < 60; i++) {
    const s = 10 + 60 * hash(i * 5), g = hash(i) > 0.5 ? new T3.IcosahedronGeometry(s, 0) : new T3.DodecahedronGeometry(s, 0);
    DEB.push(M3(g, '#FFFFFF', uni, [-2200 + 4400 * hash(i * 2), 60 + 2600 * hash(i * 3), -2400 + 3000 * hash(i * 9)], [hash(i), hash(i + 1), hash(i + 2)], 1.4));
  }
  const bonkRock = [M3(new T3.DodecahedronGeometry(34, 0), '#FFFFFF', uni, [0, 0, 0], null, 1.6), M3(new T3.IcosahedronGeometry(40, 0), '#FFFFFF', uni, [0, 0, 0], null, 1.6)];
  const cube = M3(new T3.BoxGeometry(38, 38, 38), '#FFFFFF', uni, [95, 112, 40], [0.2, 0.5, 0.1], 1.6);
  const portal3 = new T3.Group(); uni.add(portal3); portal3.position.set(-40, 1700, -150); portal3.rotation.x = Math.PI / 2;
  for (let i = 0; i < 6; i++) { const m = new T3.Mesh(new T3.TorusGeometry(70 + i * 12, 2.5, 8, 80, Math.PI * 1.4), new T3.MeshBasicMaterial({ color: ['#9F7BFF', '#7FE7FF', '#C9B6FF'][i % 3] })); portal3.add(m); }
  const L1 = new T3.HemisphereLight('#FFFFFF', '#C9C5BC', 1.55), L2 = new T3.DirectionalLight('#FFFFFF', 1.35);
  L2.position.set(-900, 1600, 1100); L2.castShadow = true; L2.shadow.mapSize.set(2048, 2048); Object.assign(L2.shadow.camera, { left: -700, right: 700, top: 700, bottom: -700, near: 10, far: 6000 });
  scene3.add(L1, L2, L2.target);
  const otto3 = Hero3D.create(T3, { build: 'rick' }), rig = new T3.Group(); rig.add(otto3.root); uni.add(rig);
  const AN = Hero3D.ANIM, mix3 = Hero3D.mix, human3 = Hero3D.human, PO = Hero3D.POSES;
  const cam3 = new T3.PerspectiveCamera(34, W / HH, 5, 30000);
  const look3 = (p, tg) => { cam3.position.set(p[0], p[1], p[2]); cam3.lookAt(tg[0], tg[1], tg[2]); cam3.updateMatrixWorld(); };
  const scr = (v) => { const p = v.clone().project(cam3); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * HH]; };
  // Otto's fall: slow tumble from above, bonks two rocks, crash
  const FALL = [[P.D3, -30, 1500, 0], [P.bonk1, -60, 1050, 1], [P.bonk2, 50, 620, 2], [P.crash, 0, 0, 3]];
  function fallAt(t) {
    for (let i = 0; i < 3; i++) { const [t0, x0, y0] = FALL[i], [t1, x1, y1] = FALL[i + 1]; if (t <= t1 || i === 2) { const u = clamp01((t - t0) / (t1 - t0)); return { x: lerp(x0, x1, u), y: lerp(y0, y1, u * (0.6 + 0.4 * u)), seg: i, u }; } }
  }
  // light-blue equations, Alan-Becker-like: clean italic maths that writes itself on, a thin leader line to the object
  function equation(x, y, ax, ay, k, lines) {
    if (k <= 0.01) return '';
    let o = `<g opacity="${f(clamp01(k * 1.6))}" font-family="'Times New Roman','DejaVu Serif',serif" font-style="italic" fill="#7CCBFF">`;
    o += `<path d="M${f(ax)},${f(ay)} L${f(x - 24)},${f(y + 14)}" stroke="#7CCBFF" stroke-width="3" stroke-dasharray="${f(500 * k)} 500"/><circle cx="${f(ax)}" cy="${f(ay)}" r="7" fill="#7CCBFF"/>`;
    lines.forEach(([txt, size], i) => { const n = Math.ceil(txt.length * clamp01(k * 1.5 - i * 0.3)); if (n > 0) o += `<text x="${f(x)}" y="${f(y + i * size * 1.2)}" font-size="${size}" stroke="#2C6E9E" stroke-width="1.6" paint-order="stroke">${txt.slice(0, n)}</text>`; });
    return o + '</g>';
  }
  window.render3D = function (t) {
    DEB.forEach((d, i) => { d.rotation.x = 0.3 * t * (hash(i) - 0.5); d.rotation.y = 0.4 * t * (hash(i * 2) - 0.5); });
    portal3.children.forEach((m, i) => { m.rotation.z = t * (0.7 + 0.3 * i) * (i % 2 ? -1 : 1); });
    let over = '', st, tg, cp;
    if (t < P.crash) {   // falling
      const fl = fallAt(t), tumble = (t - P.D3) * 1.1;
      rig.position.set(fl.x, fl.y, 0); rig.rotation.set(0.3 * Math.sin(tumble), 0.4 * Math.sin(tumble * 0.7), tumble * (fl.seg === 1 ? -1 : 1));
      const hit = [P.bonk1, P.bonk2].some((b) => t > b && t < b + 0.35);
      st = Object.assign({}, PO.panic, { expr: hit ? 'shocked' : 'panic' });
      [P.bonk1, P.bonk2].forEach((b, i) => {   // the rock flies in and hits his head on the beat, then bounces off
        const u = t - b, side = i ? 1 : -1;
        rig.updateMatrixWorld(true); const hd = new T3.Vector3(0, 165, 0).applyMatrix4(rig.matrixWorld);
        bonkRock[i].visible = u > -1.2 && u < 1.5;
        bonkRock[i].position.set(hd.x + side * (u < 0 ? 600 * -u : -300 * u) + side * 34, hd.y + (u < 0 ? 40 * -u : 250 * u), hd.z + (u < 0 ? 0 : 60 * u));
        bonkRock[i].rotation.set(t * 2, t * 3, 0);
        if (hit) { const [sx, sy] = scr(hd); over += `<text x="${f(sx + 140)}" y="${f(sy - 120)}" font-family="Inter" font-weight="900" font-size="96" fill="#FFD21F" ${cs(12)}>BONK</text>`; }
      });
      cp = [fl.x + 260, fl.y + 120, 620]; tg = [fl.x, fl.y + 60, 0];
    } else {
      bonkRock.forEach((b) => { b.visible = false; });
      rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0);
      const sitK = clamp01((t - P.crash) / 0.5);
      if (t < P.sit) { st = Object.assign(AN.sit(1), { expr: 'shocked', head: [0.3, 0, 0.2] }); rig.rotation.set(-1.2 * (1 - win(t, P.crash + 0.6, P.sit)), 0, 0); }
      else if (t < P.disc) st = Object.assign(AN.sit(1), { expr: t < P.lookUp ? 'confused' : 'amazed', head: t < P.lookUp ? [0.1, 0.2 * Math.sin(t * 3), 0.15] : [-0.65, 0, 0], gaze: t < P.lookUp ? [0, 0] : [0, 1] });
      else {   // discovery: stands, presses the floating cube → the equation writes itself
        st = human3(t, { expr: 'curious', lean: 0.12, armR: { fwd: 1.25, out: 0.35, bend: 0.25 }, handR: 'point', head: [0.1, 0.35, 0] }, 0.7);
        const press = (tp) => clamp01(1 - Math.abs(t - tp) / 0.25);
        st.armR.fwd += 0.25 * Math.max(press(P.press1), press(P.press2));
        if (t > P.eq && t < P.stare) st.expr = 'amazed';
        if (t >= P.stare && t < P.press2 - 0.5) { st.expr = 'deadpan'; st.head = [0, -0.25, 0]; }
        if (t > P.press2) st.expr = 'shocked';
        if (t > P.grin) { st.expr = 'confident'; st.head = [0, -0.3, 0]; }
      }
      // camera: crash wide → close on his face → up to the portal far above → discovery close
      if (t < P.sit) { cp = [300, 200, 700]; tg = [0, 40, 0]; }
      else if (t < P.lookUp + 0.4) { cp = [120, 130, 300]; tg = [0, 90, 0]; }
      else if (t < P.disc) { const k = io(win(t, P.lookUp + 0.4, P.lookUp + 1.6)); cp = [lerp(120, 60, k), lerp(130, 80, k), lerp(300, 420, k)]; tg = [lerp(0, -40, k), lerp(90, 1700, k), lerp(0, -150, k)]; }
      else if (t >= P.stare && t < P.press2 - 0.5) { cp = [60, 150, 260]; tg = [20, 140, 0]; }
      else { cp = [40, 170, 600]; tg = [55, 125, 20]; }
      if (t > P.crash && t < P.crash + 0.5) { cp[0] += 18 * Math.sin(t * 80); cp[1] += 12 * Math.cos(t * 70); }
    }
    // the cube: still until pressed; press 1 = gentle push (small a), press 2 = hard push (big a)
    const d1 = t > P.press1 ? 30 * (t - P.press1) : 0, d2 = t > P.press2 ? 220 * (t - P.press2) : 0;
    cube.visible = t > P.disc - 0.3; cube.position.set(95 + d1 + d2, 112 + 0.25 * (d1 + d2), 40 - 0.2 * (d1 + d2)); cube.rotation.set(0.2 + 0.4 * t, 0.5 + 0.3 * t, 0.1);
    otto3.pose(st);
    look3(cp, tg);
    RR.render(scene3, cam3);
    // overlays: the hole back home (2D room + Gus peering) when he looks up; the equation; PART 2
    if (t > P.lookUp + 0.4 && t < P.disc) {
      const [px, py] = scr(portal3.position), r = 130 * io(win(t, P.lookUp + 0.6, P.lookUp + 1.4));
      if (r > 2) { const gp = Object.assign(H.standLegs(20), { x: 0, y: 330, s: 1, dir: 1, face: 0, outfit: GUS, expr: 'worried', look: [0, 1], blink: blinkAt(t, 3.3, 5), armR: { x: 40, y: -60 }, armL: { x: -40, y: -60 } });
        over += `<defs><clipPath id="hole"><circle cx="${f(px)}" cy="${f(py)}" r="${f(r)}"/></clipPath></defs><g clip-path="url(#hole)"><rect x="${f(px - 200)}" y="${f(py - 200)}" width="400" height="400" fill="#B9C7D8"/><g transform="translate(${f(px)} ${f(py + r * 0.2)}) scale(${f(r / 260)})">` + H.who('buddy', gp) + '</g></g>'; }
    }
    if (t > P.eq) {
      const [cx, cy] = scr(cube.position), big = t > P.press2;
      over += equation(Math.min(cx + 70, 700), Math.max(cy - 300, 260), cx, cy - 20, win(t, P.eq, P.eq + 1.1), [['F = m · a', 120], [big ? 'a = 4.8 m/s²' : 'a = 1.2 m/s²', 62]]);
      if (big) over += `<g opacity="${f(win(t, P.press2, P.press2 + 0.3))}"><path d="M${f(cx - 80)},${f(cy + 70)} l150,-40" stroke="#7CCBFF" stroke-width="6" stroke-linecap="round"/><path d="M${f(cx + 70)},${f(cy + 30)} l-30,-6 l12,26z" fill="#7CCBFF"/></g>`;
    }
    if (t > P.part2) over += `<g opacity="${f(win(t, P.part2, P.part2 + 0.3))}" transform="translate(540 1420)">` + R(-230, -70, 460, 120, '#FFFFFF', 7, 22) + R(-230, -70, 22, 120, '#7A4CFF', 0, 10) + Txt(10, 15, 'PART 2 ↓', 76, INK) + '</g>';
    const wf = 1 - win(t, P.D3, P.D3 + 0.5); if (wf > 0) over += `<rect width="1080" height="1920" fill="#FFFFFF" opacity="${f(wf)}"/>`;
    return over;
  };
  const svg = document.getElementById('s');
  window.renderAt = function (t) {
    if (t < P.D3) { canvas.style.visibility = 'hidden'; svg.innerHTML = window.render2D(t); }
    else { canvas.style.visibility = 'visible'; svg.innerHTML = window.render3D(t); }
  };
})();
