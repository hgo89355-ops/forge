/* PORTAL — Part 1 "Don't Touch It". 1080×1920, window.renderAt(t). Built by build_film.sh from scenes.js + the shared room. */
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
  // ================= PORTAL — Part 1 "Don't Touch It" (≤ 50 s, no narrator; dialogue as subtitles) =================
  // Story: videos/portal-short/IDEA.md (v3/v4). All times in seconds; sfx.py uses the same numbers (window.P1).
  const P1 = {
    walkEnd: 6.0, windIn: 3.0, look: 4.3, door: 7.0, enter: 8.6, room: 9.6, reveal: 10.2,
    gus1: [12.8, 13.9], step: 14.2, gus2: [16.2, 17.7], otto1: [18.3, 20.4], reach: 20.8, touch: 22.2, yank: 23.4, gone: 24.1,
    space: 24.5, bonk1: 27.3, bonk2: 29.6, crash: 32.4, sit: 34.2, lookUp: 35.6, gusFace: 37.0, disc: 39.2,
    poke1: 40.6, eq: 41.0, stare: 42.6, poke2: 44.0, grin: 45.6, part2: 47.4, END: 49.6,
  };
  window.P1 = P1;
  const END = P1.END;
  window.FILM_PUNCH = P1.eq;   // the music's beat drop lands on the first equation
  const SHOTS = [['walk', 0, P1.walkEnd], ['house', P1.walkEnd, P1.room], ['room', P1.room, P1.space], ['space', P1.space, P1.disc], ['disc', P1.disc, END + 1]];
  window.FILM = { SHOTS, END };
  const SUBS = [['gus1', "Don't.", '#9BE3B5'], ['gus2', "Otto. Don't.", '#9BE3B5'], ['otto1', "I'm just trying it out.", '#FFFFFF']];
  const cs = (k) => `stroke="${INK}" stroke-width="${k}" paint-order="stroke" stroke-linejoin="round"`;
  const hash = H.util.hash;
  const talk = (t, id) => (t >= P1[id][0] && t <= P1[id][1] ? (Math.sin((t - P1[id][0]) * 23) > -0.1 ? 'o' : 'tight') : null);
  const GUS = H.OUT.buddy;

  // ---------- street at dusk (side view, they walk to the right) ----------
  function street(t, camx) {
    let o = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B3F7A"/><stop offset="0.6" stop-color="#E58C6A"/><stop offset="1" stop-color="#F6C48A"/></linearGradient></defs>`;
    o += R(camx - 3000, -2400, 6000, 2400, 'url(#sky)', 0);
    for (let i = -8; i < 30; i++) {   // far houses (parallax 0.5)
      const x = i * 420 + camx * 0.5, hgt = 520 + 140 * hash(i * 3.1);
      o += R(x, -hgt - 120, 360, hgt, '#5B5476', 0) + Pth(`M${x - 20},${-hgt - 120} L${x + 180},${-hgt - 300} L${x + 380},${-hgt - 120}Z`, '#4A4466', 0);
      for (let k = 0; k < 2; k++) o += R(x + 60 + k * 160, -hgt + 20, 70, 80, hash(i + k) > 0.5 ? '#F6D27A' : '#3E3A58', 0, 6);
    }
    o += R(camx - 3000, -120, 6000, 120, '#7C8A6A', 0);   // lawns
    for (let i = -10; i < 40; i++) { const x = i * 300; o += `<path d="M${x},-118 L${x},-40" stroke="#3E3A40" stroke-width="10"/>` + Circ(x, -150, 70, '#4F7A4E', 6); }   // fence posts + bushes
    o += R(camx - 3000, -40, 6000, 140, '#B9B2A6', 6) + R(camx - 3000, 100, 6000, 900, '#4A4A52', 0);   // sidewalk + road
    for (let i = -20; i < 60; i++) o += `<path d="M${i * 160},-40 L${i * 160 - 30},100" stroke="#9E978C" stroke-width="5"/>`;
    return o;
  }
  function leaves(t, a, cx, cy) {   // wind: leaves + streaks blowing left → right
    if (a <= 0.01) return '';
    let o = '';
    for (let i = 0; i < 18; i++) {
      const ph = ((t * (0.5 + hash(i) * 0.5) + hash(i * 7)) % 1), x = cx - 700 + ph * 1400, y = cy - 500 + hash(i * 3) * 900 + 60 * Math.sin(t * 6 + i);
      o += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(t * 400 * (hash(i) - 0.5))})" opacity="${f(a)}">` + Pth('M-14,0 Q0,-12 14,0 Q0,12 -14,0Z', i % 3 ? '#D9822B' : '#B8452F', 3) + '</g>';
      if (i % 2) o += `<path d="M${f(x - 160)},${f(y + 30)} l120,0" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="${f(0.45 * a)}"/>`;
    }
    return o;
  }
  function sceneWalk(t) {
    const d = 140 * t, ox = d, gx = d + 170;   // Otto left, Gus right (both face right)
    const wind = win(t, P1.windIn, P1.windIn + 1.2), slow = 1 - 0.5 * wind;
    const po = H.gait(d * slow, 'walk', t, { x: ox, y: 0, s: 1, dir: 1, face: 0.55, outfit: OTTO, expr: t > P1.look ? 'suspicious' : 'neutral', blink: blinkAt(t, 2.6), look: t > P1.look ? [-1, -0.2] : [1, 0] });
    const pg = H.gait(d * slow, 'walk', t + 0.3, { x: gx, y: 0, s: 1, dir: 1, face: 0.4, outfit: GUS, expr: t > P1.look + 0.4 ? 'worried' : 'neutral', blink: blinkAt(t, 3.1, 2), look: t > P1.look + 0.4 ? [-1, 0] : [0, 0] });
    if (t > P1.look) { po.face = -0.3; po.headTilt = -0.05; }
    let w = street(t, ox) + H.who('buddy', pg) + G.draw(po);
    // camera: close two-shot on their faces, tracking; at the "look" it pushes in on Otto
    const k = io(win(t, P1.look - 0.2, P1.look + 0.6));
    const cam = { cx: lerp(ox + 85, ox + 10, k), cy: lerp(-370, -360, k) + 4 * Math.sin(t * 5), z: lerp(2.6, 3.1, k) };
    w += leaves(t, wind, cam.cx, cam.cy);
    return { world: w, cam, bg: '#3B3F7A', lights: [[ox + 300, -600, 900, 0.9, '#FFD3A0']], dark: 0.12, over: '' };
  }
  // ---------- the house: front door bangs open in the wind ----------
  function sceneHouse(t) {
    const doorK = sp(win(t, P1.door, P1.door + 0.4), 0.5), HX = 400;
    let w = street(t, 200);
    w += R(HX - 520, -760, 1040, 720, '#C9B79A', 7) + Pth(`M${HX - 600},-760 L${HX},-1100 L${HX + 600},-760Z`, '#8A4E3A', 7);   // Otto's house
    w += R(HX - 420, -640, 200, 170, '#2A2A3A', 6, 6) + R(HX + 220, -640, 200, 170, '#2A2A3A', 6, 6);   // dark windows
    const glow = 0.5 + 0.5 * Math.sin(t * 9);
    w += R(HX - 90, -400, 180, 360, '#5A3FA8', 0) + `<rect x="${HX - 90}" y="-400" width="180" height="360" fill="#9F7BFF" opacity="${f(0.4 * doorK * glow)}"/>`;   // purple light inside
    w += `<g transform="translate(${HX - 90} -400) scale(${f(1 - 0.85 * doorK)} 1)">` + R(0, 0, 180, 360, '#6B3E2A', 7, 4) + Circ(150, 190, 10, '#F2C230', 4) + '</g>';
    // Otto + Gus on the path, looking at each other, then sneaking in
    const sneak = win(t, P1.enter, P1.room);
    const po = Object.assign(sneak > 0 ? H.gait(260 * sneak, 'sneak', t, { dir: 1 }) : H.standLegs(26), { x: HX - 420 + 300 * sneak, y: 0, s: 1, dir: 1, face: t > 7.9 && t < P1.enter ? 0.9 : 0.6, outfit: OTTO, expr: t > P1.door ? 'surprised' : 'suspicious', blink: blinkAt(t, 2.5), look: [1, 0] });
    const pg = Object.assign(H.standLegs(24), { x: HX - 560 + 200 * sneak, y: 0, s: 1, dir: 1, face: t > 7.9 && t < P1.enter ? 0.9 : 0.5, outfit: GUS, expr: t > P1.door ? 'worried' : 'suspicious', blink: blinkAt(t, 3, 1), look: [1, 0], crouch: 0.2 });
    if (t > 7.9 && t < P1.enter) { po.dir = -1; po.face = 0.8; po.look = [1, 0]; pg.look = [1, 0]; }   // they look at each other
    w += H.who('buddy', pg) + G.draw(po);
    const shake = t > P1.door && t < P1.door + 0.4 ? 10 * Math.sin(t * 90) : 0;
    const zin = io(win(t, 7.8, 8.4)) * (1 - io(win(t, P1.enter, P1.enter + 0.4)));
    const cam = { cx: lerp(HX - 230, HX - 470, zin) + shake, cy: lerp(-470, -360, zin), z: lerp(1.05, 2.2, zin) };
    w += leaves(t, 1, cam.cx, cam.cy);
    return { world: w, cam, bg: '#3B3F7A', lights: [[HX, -250, 520, 1.0, '#B99BFF'], [HX - 300, -900, 900, 0.6, '#FFD3A0']], dark: 0.22, over: '' };
  }
  // ---------- the portal ----------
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
  const PX = -560, PY = -500, PR = 400;   // portal by the bed
  function sceneRoom(t) {
    let w = room(t, 1) + R(880, -820, 240, 820, '#2A1C14', 0) + R(1080, -820, 60, 820, '#6B3E2A', 7, 4);   // bedroom door (open)
    const pa = sp(win(t, P1.room, P1.room + 0.5), 0.6);
    w += portal(PX, PY, PR * (0.96 + 0.04 * Math.sin(t * 7)), t, pa);
    // stuff being pulled into the portal (paper, a sock)
    for (let i = 0; i < 3; i++) { const ph = ((t - P1.room) * 0.35 + i * 0.33) % 1, x = lerp(300 + i * 140, PX, io(ph)), y = lerp(-300 - i * 80, PY, io(ph));
      w += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ph * 720)}) scale(${f(1 - ph)})">` + (i === 1 ? Pth('M-20,-30 L10,-30 L10,10 L30,20 L20,34 L-20,20Z', '#F4F1EA', 4) : R(-30, -40, 60, 80, '#FFFFFF', 4, 4)) + '</g>'; }
    // positions: Otto creeps from the door toward the portal, Gus stays near the door
    const stepK = io(win(t, P1.step, P1.step + 1.4)) * 0.5 + io(win(t, P1.otto1[1], P1.reach + 0.6)) * 0.5;
    const ox = lerp(600, -60, stepK), gx = 760;
    const po = Object.assign(stepK > 0 && stepK < 1 ? H.gait(660 * stepK, 'sneak', t, { dir: -1 }) : H.standLegs(26), { x: ox, y: 0, s: 1, dir: -1, face: 0.6, outfit: OTTO, blink: blinkAt(t, 2.7), look: [1, 0], expr: t < P1.reveal + 0.6 ? 'bugeyed' : 'curious' });
    const pg = Object.assign(H.standLegs(24), { x: gx, y: 0, s: 1, dir: -1, face: 0.6, outfit: GUS, blink: blinkAt(t, 3.2, 3), look: [1, 0], expr: t < P1.reveal + 0.6 ? 'bugeyed' : 'worried', crouch: 0.15, lean: 0.1 });
    const gm = talk(t, 'gus1') || talk(t, 'gus2'); if (gm) { pg.mouth = gm; pg.expr = 'worried'; pg.armR = { x: -70, y: 30, bend: -0.2 }; pg.handR = 'open'; }
    if (t >= P1.otto1[0] - 0.2 && t < P1.reach) { po.face = -0.5; po.look = [-1, 0]; po.expr = 'smug'; po.mouth = talk(t, 'otto1') || undefined; }
    // reach → touch → the finger (arm) stretches → YANK
    let fling = 0;
    if (t >= P1.reach) {
      po.expr = t < P1.touch ? 'curious' : 'bugeyed'; po.face = 0.7; po.look = [1, 0]; po.lean = 0.25;
      const reachK = io(win(t, P1.reach, P1.touch)), stretch = io(win(t, P1.touch, P1.yank));
      po.armR = { x: -lerp(60, 200, reachK) - stretch * 260, y: -lerp(60, 140, reachK) - stretch * 40, bend: 0 }; po.handR = 'point';
      if (t > P1.touch) po.lean = 0.25 + 0.25 * stretch;
      fling = io(win(t, P1.yank, P1.gone));
    }
    if (fling > 0) {   // shoot into the portal, spinning and shrinking
      const fx = lerp(ox, PX, fling), fy = lerp(0, PY + 200, fling);
      w += `<g transform="translate(${f(fx)} ${f(fy)}) rotate(${f(-fling * 540)}) scale(${f(1 - 0.92 * fling)}) translate(${f(-ox)} 0)">` + G.draw(Object.assign(po, { expr: 'panic' })) + '</g>';
    } else w += G.draw(po);
    if (t > P1.yank) { pg.expr = 'bugeyed'; pg.armR = { x: -110, y: -60, bend: 0 }; pg.handR = 'open'; pg.lean = 0.3; }
    w += H.who('buddy', pg);
    // camera: reveal wide → Gus close ("Don't.") → Otto creeping → Gus close again → Otto close (smug) → the reach (wide) → yank
    let cam;
    const C = (cx, cy, z) => ({ cx, cy, z });
    if (t < P1.gus1[0] - 0.3) cam = C(lerp(680, -110, io(win(t, P1.room, P1.reveal + 1))), lerp(-420, -560, io(win(t, P1.room, P1.reveal + 1))), lerp(1.4, 0.58, io(win(t, P1.room, P1.reveal + 1))));
    else if (t < P1.step) cam = C(gx - 20, -340, 2.6);
    else if (t < P1.gus2[0] - 0.2) cam = C(lerp(ox, PX, 0.35), -460, 1.0);
    else if (t < P1.otto1[0] - 0.2) cam = C(gx - 20, -340, 2.8);
    else if (t < P1.reach) cam = C(ox - 10, -350, 2.6);
    else cam = C(lerp(ox - 200, (ox + PX) / 2, io(win(t, P1.reach, P1.touch))), -430, lerp(1.6, 1.0, io(win(t, P1.reach, P1.touch))));
    if (t > P1.yank && t < P1.yank + 0.5) { cam.cx += 18 * Math.sin(t * 80); cam.cy += 12 * Math.cos(t * 70); }
    return { world: w, cam, bg: '#1C2448', lights: [[PX, PY, 900, 1.0, '#A98BFF'], [900, -500, 600, 0.4]], dark: 0.5, over: '' };
  }
  // ---------- space: the tiny grey planet ----------
  const PLC = { x: 0, y: 1700, r: 1500 };   // planet centre below the frame
  function starfield() { let o = ''; for (let i = 0; i < 140; i++) o += Circ(-1800 + hash(i) * 3600, -2600 + hash(i * 3.3) * 3600, 2 + 4 * hash(i * 9), '#FFFFFF', 0, `opacity="${f(0.4 + 0.6 * hash(i * 5))}"`); return o; }
  function planet() {
    let o = Circ(PLC.x, PLC.y, PLC.r + 30, '#D9D6CF', 0, 'opacity="0.25"') + Circ(PLC.x, PLC.y, PLC.r, '#B7B3AA', 8);
    [[-500, -1390, 90], [300, -1460, 60], [-150, -1440, 40], [650, -1300, 110], [-900, -1180, 70]].forEach(([x, y, r]) => { o += `<ellipse cx="${PLC.x + x}" cy="${PLC.y + y}" rx="${r}" ry="${r * 0.4}" fill="#9C988F" stroke="${INK}" stroke-width="5"/>`; });
    return o;
  }
  const DEB = [[-260, -1350, 70, 0.4], [160, -900, 90, -0.3], [-420, -500, 55, 0.6], [380, -1700, 60, 0.2], [-600, -1900, 80, -0.5], [520, -350, 45, 0.3], [-80, -2100, 50, 0.7]];
  function debris(t, i, x, y, s, spin) { const a = (t * 40 * spin + i * 50) % 360; return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})">` + Pth(`M${-s},${-s * 0.3} L${-s * 0.4},${-s * 0.8} L${s * 0.6},${-s * 0.6} L${s},${s * 0.2} L${s * 0.2},${s * 0.7} L${-s * 0.7},${s * 0.5}Z`, '#F4F2EE', 6) + '</g>'; }
  const GROUND = PLC.y - PLC.r;   // top of the planet (y = 200)
  function ottoFall(t) {   // falls slowly from the top, bonks two debris, lands
    const k = [[P1.space, 0, -2300], [P1.bonk1, -80, -1380], [P1.bonk2, 120, -960], [P1.crash, 40, GROUND - 40]];
    let x = 0, y = 0, rot = 0;
    for (let i = 0; i < 3; i++) { const [t0, x0, y0] = k[i], [t1, x1, y1] = k[i + 1]; if (t <= t1 || i === 2) { const u = clamp01((t - t0) / (t1 - t0)); x = lerp(x0, x1, u) + (i > 0 ? 40 * Math.sin(u * 3) * (1 - u) : 0); y = lerp(y0, y1, u * u * 0.3 + u * 0.7); rot = (t - P1.space) * 60 * (i === 1 ? -1 : 1); break; } }
    return { x, y, rot };
  }
  function sceneSpace(t) {
    let w = R(-4000, -4000, 8000, 8000, '#0A0B1E', 0) + starfield() + planet(), bonkDeb = '';
    DEB.forEach(([x, y, s, spin], i) => {
      if (i < 2) {   // the two pieces that bonk him: fly in, hit his head on the beat, bounce away
        const tb = i === 0 ? P1.bonk1 : P1.bonk2, fl = ottoFall(Math.min(t, P1.crash - 0.01)), a = fl.rot * Math.PI / 180, hx = fl.x + 330 * Math.sin(a), hy = fl.y - 330 * Math.cos(a);
        const dir = i === 0 ? -1 : 1, u = (t - tb);
        const dx = u < 0 ? dir * 700 * Math.min(1.2, -u) : dir * -500 * u, dy = u < 0 ? -120 * Math.min(1.2, -u) : -380 * u;
        if (u > -1.4 && u < 1.6) bonkDeb += debris(t, i, hx + dx + dir * 110, hy + dy, s, spin);
        return;
      }
      w += debris(t, i, x, y + 20 * Math.sin(t + i), s, spin); });
    const landed = t >= P1.crash;
    let po;
    if (!landed) {
      const fl = ottoFall(t);
      po = Object.assign(H.standLegs(40), { x: 0, y: 0, s: 1, dir: 1, face: 0.2, outfit: OTTO, expr: 'panic', blink: 0, armR: { x: 90, y: -120, bend: 0.2 }, armL: { x: -90, y: -120, bend: -0.2 }, handR: 'open', handL: 'open' });
      const hit = (t > P1.bonk1 && t < P1.bonk1 + 0.4) || (t > P1.bonk2 && t < P1.bonk2 + 0.4);
      if (hit) po.expr = 'strain';
      w += `<g transform="translate(${f(fl.x)} ${f(fl.y)}) rotate(${f(fl.rot)})">` + G.draw(po) + '</g>' + bonkDeb;
      if (hit) w += Txt(fl.x + 160, fl.y - 300, 'BONK', 90, '#FFD21F', cs(12));
    } else {
      // smashed into the ground: face-down in a small crater → sits up (dazed) → looks up
      const up = io(win(t, P1.sit, P1.sit + 0.6));
      w += `<ellipse cx="40" cy="${GROUND + 10}" rx="${f(260)}" ry="50" fill="#8F8B82" stroke="${INK}" stroke-width="6"/>`;
      po = Object.assign(H.standLegs(30), { x: 40, y: GROUND + 20, s: 1, dir: 1, face: 0, outfit: OTTO, sit: up, crouch: 0.4 * up, expr: t < P1.lookUp ? 'unimpressed' : 'surprised', blink: blinkAt(t, 2.4), look: t > P1.lookUp ? [0, -1] : [0, 0.3],
        legL: { x: -70, y: 150 - 40 * up, bend: 0.3 }, legR: { x: 90, y: 150 - 40 * up, bend: -0.3 } });
      if (up < 0.05) w += `<g transform="translate(40 ${GROUND}) rotate(90) translate(-40 ${-GROUND - 20})">` + G.draw(Object.assign(po, { expr: 'strain' })) + '</g>';
      else w += G.draw(po);
      if (t > P1.sit && t < P1.lookUp) for (let i = 0; i < 3; i++) { const ang = (t - P1.sit) * 5 + i * 2.1; w += Txt(40 + 110 * Math.cos(ang), GROUND - 300 + 25 * Math.sin(ang), '★', 50, '#FFD21F', cs(6)); }   // dazed stars
      if (t < P1.crash + 1.2) { const dk = win(t, P1.crash, P1.crash + 1.2); for (let i = 0; i < 10; i++) w += Circ(40 + (i - 5) * 70 * (0.5 + dk), GROUND - 60 * dk * (1 + hash(i)), 50 * (1 - dk) + 10, '#D9D6CF', 0, `opacity="${f(0.8 * (1 - dk))}"`); }
      if (t < P1.crash + 0.6) w += Txt(40, GROUND - 520, 'CRASH', 130, '#FF6B3D', cs(14));
    }
    // camera: follows the fall; after landing → close on Otto → tilt up to the far portal with Gus's face
    let cam;
    if (!landed) { const fl = ottoFall(t); cam = { cx: fl.x * 0.6, cy: fl.y - 120, z: 1.0 }; }
    else if (t < P1.lookUp + 0.3) cam = { cx: 40, cy: GROUND - 250, z: lerp(1.3, 2.2, io(win(t, P1.crash, P1.sit))) };
    else { const k = io(win(t, P1.lookUp + 0.3, P1.gusFace)); cam = { cx: 40, cy: lerp(GROUND - 250, -2500, k), z: lerp(2.2, 1.6, k) }; }
    if (t > P1.crash && t < P1.crash + 0.5) { cam.cx += 26 * Math.sin(t * 90); cam.cy += 18 * Math.cos(t * 80); }
    // the portal far above, Gus's worried face peering through
    const PPX = 40, PPY = -2600;
    w += portal(PPX, PPY, 150, t);
    const gp = Object.assign(H.standLegs(20), { x: PPX, y: PPY + 330, s: 0.75, dir: 1, face: 0, outfit: GUS, expr: 'worried', look: [0, 1], blink: blinkAt(t, 3.3, 5), armR: { x: 40, y: -60 }, armL: { x: -40, y: -60 } });
    w += `<defs><clipPath id="pc"><circle cx="${PPX}" cy="${PPY}" r="140"/></clipPath></defs><g clip-path="url(#pc)" opacity="${f(win(t, P1.lookUp, P1.lookUp + 0.6))}">` + H.who('buddy', gp) + '</g>';
    return { world: w, cam, bg: '#0A0B1E', lights: [[PPX, PPY, 600, 0.9, '#A98BFF'], [0, GROUND - 400, 1600, 0.8, '#E8E6FF']], dark: 0.12, over: '' };
  }
  // ---------- the discovery: poke a pebble → F = m·a appears ----------
  function eqText(x, y, s, a, txt, glow = '#7FE7FF') {
    if (a <= 0.01) return '';
    return `<g opacity="${f(a)}"><text x="${f(x)}" y="${f(y)}" font-family="Inter" font-weight="900" font-size="${s}" text-anchor="middle" fill="none" stroke="${glow}" stroke-width="${f(s * 0.22)}" opacity="0.35">${txt}</text>`
      + `<text x="${f(x)}" y="${f(y)}" font-family="Inter" font-weight="900" font-size="${s}" text-anchor="middle" fill="#FFFFFF" stroke="${glow}" stroke-width="${f(s * 0.05)}">${txt}</text></g>`;
  }
  function sceneDisc(t) {
    let w = R(-4000, -4000, 8000, 8000, '#0A0B1E', 0) + starfield() + planet();
    DEB.forEach(([x, y, s, spin], i) => { w += debris(t, i, x, y + 20 * Math.sin(t + i), s, spin); });
    const p = Object.assign(H.standLegs(30), { x: 40, y: GROUND + 20, s: 1, dir: 1, face: 0.6, outfit: OTTO, crouch: 0.35, expr: 'curious', blink: blinkAt(t, 2.6), look: [1, 0.3] });
    // pebble floating at his hand height
    const d1 = t > P1.poke1 ? 60 * (t - P1.poke1) : 0, d2 = t > P1.poke2 ? 260 * (t - P1.poke2) : 0;
    const pbx = 260 + d1 + d2, pby = GROUND - 250 - 0.3 * (d1 + d2);
    if (t > P1.poke1 - 0.5 && t < P1.poke1 + 0.3) { p.armR = G.reach(p, 'R', [lerp(150, 235, io(win(t, P1.poke1 - 0.5, P1.poke1))), GROUND - 250]); p.handR = 'point'; }
    if (t > P1.poke2 - 0.5 && t < P1.poke2 + 0.3) { p.armR = G.reach(p, 'R', [lerp(150, pbx - 30 - (t > P1.poke2 ? d2 : 0), io(win(t, P1.poke2 - 0.5, P1.poke2))), GROUND - 250]); p.handR = 'fist'; p.expr = 'determined'; }
    if (t > P1.eq && t < P1.stare) p.expr = 'surprised';
    if (t >= P1.stare && t < P1.poke2 - 0.6) { p.face = 0; p.look = [0, 0]; p.expr = 'deadpan'; }
    if (t > P1.poke2 + 0.3) { p.expr = 'bugeyed'; p.look = [1, -0.2]; }
    if (t > P1.grin) { p.face = 0.1; p.look = [0, 0]; p.expr = 'smug'; }
    w += G.draw(p) + Pth(`M${f(pbx - 34)},${f(pby)} L${f(pbx - 10)},${f(pby - 28)} L${f(pbx + 30)},${f(pby - 18)} L${f(pbx + 36)},${f(pby + 16)} L${f(pbx)},${f(pby + 30)}Z`, '#C8C4BB', 6);
    // the equation pops in next to the pebble and follows it; the second (harder) poke makes "a" jump
    const ea = sp(win(t, P1.eq, P1.eq + 0.4), 0.6), big = t > P1.poke2;
    const eqx = Math.min(pbx + 40, 300), eqy = Math.max(pby - 160, GROUND - 700);
    w += `<g transform="translate(${f(eqx)} ${f(eqy)}) scale(${f(0.6 + 0.4 * ea)})">` + eqText(0, 0, 110, clamp01(ea * 2), 'F = m · a') + '</g>';
    if (t > P1.eq + 0.6) w += eqText(eqx, eqy + 90, 46, win(t, P1.eq + 0.6, P1.eq + 1.0), big ? 'harder push → bigger a' : 'push → it moves', big ? '#FFD21F' : '#7FE7FF');
    const zin = io(win(t, P1.disc, P1.disc + 1.2));
    const cam = { cx: lerp(40, 240, zin), cy: lerp(GROUND - 250, GROUND - 300, zin), z: lerp(2.2, 1.55, zin) };
    if (t >= P1.stare && t < P1.poke2 - 0.6) { cam.cx = 40; cam.cy = GROUND - 330; cam.z = 3.0; }   // deadpan stare at camera
    let over = '';
    if (t > P1.part2) over += `<g opacity="${f(win(t, P1.part2, P1.part2 + 0.3))}" transform="translate(540 1420)">` + R(-230, -70, 460, 120, '#FFFFFF', 7, 22) + R(-230, -70, 22, 120, '#7A4CFF', 0, 10) + Txt(10, 15, 'PART 2 ↓', 76, INK) + '</g>';
    return { world: w, cam, bg: '#0A0B1E', lights: [[eqx, eqy, 500, 0.8, '#7FE7FF'], [0, GROUND - 400, 1600, 0.8, '#E8E6FF']], dark: 0.12, over };
  }
  // dialogue subtitles (no narrator): lower third, speaker-coloured
  function subtitles(t) {
    const s = SUBS.find(([id]) => t >= P1[id][0] - 0.05 && t <= P1[id][1] + 0.35);
    if (!s) return '';
    const [id, txt, col] = s, pop = 0.88 + 0.12 * sp(win(t, P1[id][0] - 0.05, P1[id][0] + 0.25), 0.9), fs = txt.length > 14 ? 84 : 110;
    return `<g transform="translate(540 1600) scale(${f(pop)})"><text x="0" y="0" font-family="Inter" font-weight="900" font-size="${fs}" text-anchor="middle" fill="${col}" ${cs(20)}>${txt}</text></g>`;
  }
  const scene = (sh, t) => sh === 'walk' ? sceneWalk(t) : sh === 'house' ? sceneHouse(t) : sh === 'room' ? sceneRoom(t) : sh === 'space' ? sceneSpace(t) : sceneDisc(t);
  const svg = document.getElementById('s');
  window.renderAt = function (t) {
    const sh = SHOTS.find((x) => t >= x[1] && t < x[2]) || SHOTS[SHOTS.length - 1];
    const Sx = scene(sh[0], t);
    svg.innerHTML = view(Sx.world, Sx.cam, W, HH, Sx.bg) + lighting(Sx.lights, Sx.cam, W, HH, Sx.dark, '#03050D') + (Sx.over || '') + subtitles(t);
  };
})();
