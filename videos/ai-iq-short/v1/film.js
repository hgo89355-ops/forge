/* "What If the Best AIs in the World Took an IQ Test?" — Short, 1080×1920. window.renderAt(t).
 * Owner's plan (2026-11-30): first frame = Otto standing in his room with the four AI logos lined up under him; he sits at
 * his computer; each AI takes the test on its own, LOWEST score first: its logo pops up next to him and on the screen, a
 * cursor clicks through the puzzles, the grade lands big. Then Otto's theory (the test is online → they'd seen it) → brand-new
 * puzzles → every score drops ~15 → still above most people → Otto still on question one (loops to the first line).
 * Scale: 1 m ≈ 250 u (Otto ≈ 430 u). Scores are PROVISIONAL (see ../SCRIPT.md): fill in from TrackingAI on recording day. */
(function () {
  const T = window.LL_LINES, WORDS = window.LL_WORDS, H = window.History2D, G = window.Guide2D, LOGO = window.LOGOS;
  const { f, clamp01, win, lerp, io, sp, bump, noise, blinkAt } = H.util;
  const { R, Pth, Circ, Txt, view, lighting } = H;
  const INK = '#121317', W = 1080, HH = 1920;
  const S = (id, k = 0) => T[id][k];
  const wordT = (id, txt) => { const w = WORDS.find((q) => q.line === id && q.t.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(txt)); return w ? w.s : T[id][0]; };
  const T_TEST = S('q10', 1) + 0.02, T_12 = T_TEST + 0.9, T_PUNCH = T_12 + 0.6;
  const END = T_PUNCH + 1.0;   // owner 2026-11-30: 12 IQ on his screen → he SMASHES the desk on the music's beat drop → hold ~1 s → cut
  window.FILM_PUNCH = T_PUNCH;
  // the four AIs, LOWEST → HIGHEST (provisional scores, ../SCRIPT.md)
  const AIS = [
    { iq2: 125, t2: wordT('q8b', 'grok') - 0.1, tScore2: wordT('q8b', '125'), key: 'grok', name: 'GROK', iq: 142, col: '#121317', t0: wordT('q2', 'grok') - 0.15, tScore: wordT('q3', '142') },
    { iq2: 131, t2: wordT('q8b', 'chatgpt') - 0.1, tScore2: wordT('q8b', '131'), key: 'chatgpt', name: 'CHATGPT', iq: 144, col: '#10A37F', t0: wordT('q4', 'chatgpt') - 0.2, tScore: wordT('q4', '144') },
    { iq2: 130, t2: wordT('q8b', 'gemini') - 0.1, tScore2: wordT('q8b', '130'), key: 'gemini', name: 'GEMINI', iq: 145, col: '#3B7BF6', t0: wordT('q5', 'gemini') - 0.2, tScore: wordT('q5', '145') },
    { iq2: 128, t2: wordT('q8b', 'claude') - 0.1, tScore2: wordT('q8b', '128'), key: 'claude', name: 'CLAUDE', iq: 148, col: '#D97757', t0: wordT('q6', 'claude') - 0.2, tScore: wordT('q6', '148') },
  ];
  const tSit = S('q2'), tAvg = wordT('q3', 'average'), tTheory = S('q7'), tOnline = wordT('q7', 'online'), tNet = wordT('q7', 'and') - 0.05,
    tAnswers = wordT('q7', 'whole'), tNew = S('q8'), tDrop = wordT('q8', 'every'), tList = S('q8b'), tStill = S('q9'), tQ1 = S('q10');
  const SHOTS = [['room', 0, tSit], ['desk', tSit, tNet], ['net', tNet, tNew - 0.05], ['desk2', tNew - 0.05, tQ1 - 0.1], ['paper', tQ1 - 0.1, END]];
  window.FILM = { SHOTS, END, T };
  const OTTO = { gear: true };

  // ---------------- a logo badge (white rounded tile, real logo inside) ----------------
  function badge(key, x, y, size, a = 1, extra = '') {
    if (a <= 0.01) return '';
    const s = size, r = s * 0.22, pad = key === 'chatgpt' ? 0 : s * 0.14;
    return `<g opacity="${f(clamp01(a))}" ${extra}><rect x="${f(x - s / 2)}" y="${f(y - s / 2)}" width="${f(s)}" height="${f(s)}" rx="${f(r)}" fill="#FFFFFF" stroke="${INK}" stroke-width="${f(s * 0.045)}"/>`
      + `<image href="${LOGO[key]}" x="${f(x - s / 2 + pad)}" y="${f(y - s / 2 + pad)}" width="${f(s - 2 * pad)}" height="${f(s - 2 * pad)}" preserveAspectRatio="xMidYMid meet" clip-path="inset(0 round ${f(r)}px)"/></g>`;
  }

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
  const SHAPES = (k, x, y, s, c) => k === 0 ? Circ(x, y, s, c, 4) : k === 1 ? Pth(`M${f(x)},${f(y - s)} L${f(x + s)},${f(y + s)} L${f(x - s)},${f(y + s)}Z`, c, 4) : R(x - s, y - s, 2 * s, 2 * s, c, 4, 3);
  function puzzle(t, ai, u) {   // u = 0..1 progress through the test
    const { x, y, w, h } = SCR; let o = R(x, y, w, h, '#F7F8FA', 0);
    o += R(x, y, w, 34, ai.col, 0) + Txt(x + 14 + 70, y + 25, ai.name, 20, '#FFFFFF') + Txt(x + w - 70, y + 25, 'Q ' + Math.min(35, 1 + Math.floor(u * 35)) + ' / 35', 20, '#FFFFFF');
    const q = Math.floor(u * 35), cs = 46, gx = x + 30, gy = y + 54;
    for (let i = 0; i < 9; i++) { const cx = gx + (i % 3) * (cs + 8) + cs / 2, cy = gy + Math.floor(i / 3) * (cs + 8) + cs / 2;
      o += R(cx - cs / 2, cy - cs / 2, cs, cs, '#FFFFFF', 3, 4);
      o += i === 8 ? Txt(cx, cy + 12, '?', 34, '#E0393E') : SHAPES((i + q) % 3, cx, cy, 12 + ((i * 7 + q) % 3) * 3, ['#3B7BF6', '#F2C230', '#1E9E57'][(i + 2 * q) % 3]); }
    // answer options + the AI's cursor clicking one
    const ox = x + 230, oy = y + 66, pick = (q * 5) % 4, ph = (u * 35) % 1;
    for (let i = 0; i < 4; i++) { const by = oy + i * 50, hit = i === pick && ph > 0.55;
      o += R(ox, by, 140, 40, hit ? '#1E9E57' : '#FFFFFF', 3, 6) + SHAPES((q + i) % 3, ox + 30, by + 20, 11, hit ? '#FFFFFF' : '#7C8290') + Txt(ox + 90, by + 28, 'ABCD'[i], 20, hit ? '#FFFFFF' : INK); }
    const cx = lerp(ox - 60, ox + 70, io(Math.min(1, ph * 1.8))), cy = lerp(oy + 200, oy + pick * 50 + 20, io(Math.min(1, ph * 1.8)));
    o += Pth(`M${f(cx)},${f(cy)} l0,30 l8,-8 l10,18 l6,-3 l-10,-18 l12,0Z`, '#FFFFFF', 3);
    if (ph > 0.55 && ph < 0.8) o += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(10 + 40 * (ph - 0.55))}" fill="none" stroke="${ai.col}" stroke-width="4" opacity="${f(1 - (ph - 0.55) * 4)}"/>`;
    o += R(x + 20, y + h - 26, w - 40, 12, '#DDE1E7', 0, 6) + R(x + 20, y + h - 26, (w - 40) * u, 12, ai.col, 0, 6);
    return o + (ai.name === 'OTTO' ? '' : badge(ai.key, x + w - 46, y + h - 70, 56, 1));
  }
  function gradeCard(ai, k, x, y, s) {   // the grade that slams onto the screen (k = 0..1 spring)
    const sc = s * (1 + 0.5 * (1 - k)), a = clamp01(k * 3);
    return `<g opacity="${f(a)}" transform="translate(${f(x)} ${f(y)}) scale(${f(sc)}) rotate(${f(-4 * (1 - k))})">` + R(-170, -120, 340, 240, '#FFFFFF', 8, 18)
      + Txt(0, -62, 'IQ SCORE', 34, '#7C8290') + Txt(0, 70, String(ai.iq), 150, ai.col, `stroke="${INK}" stroke-width="5" paint-order="stroke"`) + '</g>';
  }

  // ---------------- the IQ ruler (screen overlay, right edge) ----------------
  const RY = (iq) => 1180 - (iq - 85) * 9;   // 85 → y 1180, 160 → y 505
  function ruler(t, a, drop) {
    if (a <= 0.01) return '';
    let o = `<g opacity="${f(a)}">` + R(742, RY(160) - 70, 318, RY(85) - RY(160) + 130, '#F7F8FA', 7, 24) + Txt(901, RY(160) - 26, 'IQ', 40, INK) + R(980, RY(160) - 20, 44, RY(85) - RY(160) + 40, '#FFFFFF', 6, 22);
    for (let iq = 90; iq <= 155; iq += 10) o += `<path d="M984,${RY(iq)} L1004,${RY(iq)}" stroke="${INK}" stroke-width="4"/>`;
    // the average person at 100
    o += `<path d="M760,${RY(100)} L1024,${RY(100)}" stroke="#7C8290" stroke-width="5" stroke-dasharray="12 8"/>` + Circ(800, RY(100) - 44, 16, '#C7CDD4', 4) + R(788, RY(100) - 28, 24, 28, '#C7CDD4', 4, 8) + Txt(880, RY(100) - 14, 'AVERAGE: 100', 24, '#5A606C');
    AIS.forEach((ai, i) => { const k = sp(win(t, ai.tScore, ai.tScore + 0.4), 0.7); if (k <= 0.01) return;
      const dk = drop ? io(win(t, ai.tScore2 - 0.1, ai.tScore2 + 0.4)) : 0, yy = RY(lerp(ai.iq, ai.iq2, dk)), xx = 790 + i * 56;
      o += `<path d="M${xx + 24},${f(yy)} L984,${f(yy)}" stroke="${ai.col}" stroke-width="3"/>` + badge(ai.key, xx, yy, 50 * k, 1); });
    return o + '</g>';
  }

  // ---------------- the "internet": endless shelves of glowing pages ----------------
  function internet(t) {
    const u = t - tNet;
    let w = R(-3000, -3000, 6000, 6000, '#0E1633', 0);
    for (let row = 0; row < 7; row++) for (let i = -12; i < 12; i++) {
      const x = i * 190 + ((u * 260 * (row % 2 ? 1 : -1)) % 190), y = -900 + row * 260;
      w += R(x, y, 150, 200, row % 3 ? '#2B3A6E' : '#34508F', 4, 8) + R(x + 20, y + 30, 110, 10, '#8FB2FF', 0, 4) + R(x + 20, y + 60, 80, 10, '#8FB2FF', 0, 4) + R(x + 20, y + 90, 100, 10, '#8FB2FF', 0, 4);
    }
    const pull = io(win(t, tAnswers - 0.9, tAnswers - 0.1)), stamp = sp(win(t, tAnswers, tAnswers + 0.3), 0.6);
    w += `<g transform="translate(0 ${f(lerp(-140, 40, pull))}) scale(${f(lerp(0.75, 1.5, pull))})">` + R(-170, -230, 340, 460, '#F7F8FA', 8, 12)
      + Txt(0, -160, 'IQ TEST', 54, INK) + Txt(0, -110, 'ANSWER KEY', 36, '#E0393E');
    ['1  C', '2  A', '3  D', '4  B', '5  A', '6  C'].forEach((s, i) => { w += Txt(0, -40 + i * 40, s, 32, '#3A3E48'); });
    if (stamp > 0.01) w += `<g transform="rotate(-14) scale(${f(1.6 - 0.6 * stamp)})" opacity="${f(clamp01(stamp * 2))}">` + R(-160, -50, 320, 100, 'none', 0, 12) + `<rect x="-160" y="-50" width="320" height="100" rx="12" fill="none" stroke="#E0393E" stroke-width="12"/>` + Txt(0, 24, 'SEEN IT', 70, '#E0393E') + '</g>';
    w += '</g>';
    return w;
  }

  // ---------------- Otto poses ----------------
  const SEATY = -70;   // hip = p.y − 42 → on the seat at −112
  const seat = (x, extra) => Object.assign({ x, y: SEATY, s: 1, dir: 1, face: 0.35, sit: 1, legL: { x: 95, y: 150 - SEATY, bend: 0.5 }, legR: { x: 125, y: 150 - SEATY, bend: 0.5 }, outfit: OTTO }, extra);

  function sceneRoom(t) {   // first frame: Otto standing in his room, the four logos under him
    let w = room(t);
    const p = { x: -260, y: 0, s: 1, dir: 1, face: 0, ...H.standLegs(28), outfit: OTTO, expr: t < 1.2 ? 'curious' : 'sneaky', look: [0, 0.6], blink: t < 0.6 ? 0 : blinkAt(t, 2.2) };   // eyes open on frame 1
    p.armR = { x: 40, y: 20, bend: -0.2 }; p.armL = { x: -30, y: 90 };
    w += chair(-10) + G.draw(p);
    const cam = { cx: -260, cy: lerp(-330, -370, io(win(t, 0, tSit))), z: lerp(1.7, 1.85, io(win(t, 0, tSit))) };
    let over = '';
    AIS.forEach((ai, i) => { const k = 1 + 0.12 * bump(t, 0.9 + i * 0.25, 1.3 + i * 0.25); over += badge(ai.key, 195 + i * 230, 1390 + 8 * Math.sin(t * 3 + i), 190 * k, 1); });   // there from frame 1, each one bounces in turn
    return { world: w, cam, bg: '#B9C7D8', lights: [[260, -700, 900, 0.85], [-510, -950, 500, 0.6, '#FFD27A']], dark: 0.18, over };
  }

  function sceneDesk(t, second) {   // Otto at the computer; the AIs take turns; or (second) the new puzzles + the drop
    let w = room(t);
    const sitK = second ? 1 : io(win(t, tSit, tSit + 0.5));
    const p = seat(lerp(-120, -10, sitK), { sit: sitK, y: SEATY * sitK, blink: blinkAt(t, 2.4), expr: 'smug', look: [1, -0.2] });
    if (sitK < 1) Object.assign(p, { legL: { x: lerp(-14, 95, sitK), y: 150 - SEATY * sitK, bend: 0.5 * sitK }, legR: { x: lerp(14, 125, sitK), y: 150 - SEATY * sitK, bend: 0.5 * sitK } });
    if (sitK > 0.85) { p.armR = G.reach(p, 'R', [220 + 14 * Math.sin(t * 20), DESK.top - 30]); p.armL = G.reach(p, 'L', [170, DESK.top - 26]); p.handR = p.handL = 'grip'; }
    let scr = R(SCR.x, SCR.y, SCR.w, SCR.h, '#1B2030', 0) + Txt(SCR.x + SCR.w / 2, SCR.y + SCR.h / 2 + 14, 'IQ TEST', 46, '#8FB2FF'), ENV = '';
    let cam = { cx: 160, cy: -380, z: 1.5 }, over = '', near = '';
    if (!second) {
      const cur = [...AIS].reverse().find((ai) => t >= ai.t0) || null;
      if (cur) {
        const i = AIS.indexOf(cur), next = AIS[i + 1], tEndAI = next ? next.t0 : tTheory, u = clamp01((t - cur.t0) / Math.max(0.4, cur.tScore - cur.t0));
        scr = puzzle(t, cur, u);
        const k = sp(win(t, cur.tScore - 0.05, cur.tScore + 0.35), 0.6);
        if (t > cur.tScore - 0.05) scr += `<g>${R(SCR.x, SCR.y, SCR.w, SCR.h, '#0E1633', 0, 0).replace('<rect', '<rect opacity="0.55"')}</g>`;
        near = badge(cur.key, -20, -700 + 10 * Math.sin(t * 4), 130 * sp(win(t, cur.t0, cur.t0 + 0.3), 0.7), 1);   // the AI's logo next to Otto
        // reactions: eyebrows up at the score; jaw drop at the last one
        if (t > cur.tScore) p.expr = i === 3 ? 'shocked' : i >= 1 ? 'surprised' : 'curious';
        if (i === 3 && t > cur.tScore + 0.5) p.expr = 'bugeyed';
        // camera: in on the screen while it clicks, back out when the grade lands
        const zin = io(win(t, cur.t0, cur.t0 + 0.4)) * (1 - io(win(t, cur.tScore + 0.2, cur.tScore + 0.6)));
        cam = { cx: lerp(160, SCR.x + SCR.w / 2, zin), cy: lerp(-380, SCR.y + SCR.h / 2, zin), z: lerp(1.5, 2.3, zin) + 0.05 * i };
        if (t > cur.tScore - 0.05) over += gradeCard(cur, k, 540, 760, 1.25) ;
        if (i === 3 && t > cur.tScore) over += Txt(540, 1010, 'ALMOST PERFECT', 72, '#F2C230', `stroke="${INK}" stroke-width="12" paint-order="stroke" opacity="${f(win(t, wordT('q6', 'almost') - 0.1, wordT('q6', 'almost') + 0.2))}"`);
        if (t > tEndAI - 0.15) over = '';
      } else { cam = { cx: lerp(-120, 160, io(win(t, tSit, tSit + 0.6))), cy: -380, z: lerp(1.85, 1.5, io(win(t, tSit, tSit + 0.6))) }; }
      // "But Otto had a theory": squint, close on his face
      if (t > tTheory - 0.1) { p.expr = 'suspicious'; p.face = 0.7; p.look = [1, 0]; const k = io(win(t, tTheory - 0.1, tTheory + 0.4)); cam = { cx: lerp(160, 0, k), cy: lerp(-380, -470, k), z: lerp(1.5, 2.6, k) }; near = ''; }
    } else {
      // brand-new puzzles: a sealed envelope on the desk, torn open; then the drop on the ruler, Otto points
      const tear = io(win(t, wordT('q8', 'brand') - 0.1, wordT('q8', 'brand') + 0.4));
      scr = R(SCR.x, SCR.y, SCR.w, SCR.h, '#F7F8FA', 0) + Txt(SCR.x + SCR.w / 2, SCR.y + 120, 'NEW PUZZLES', 44, INK) + Txt(SCR.x + SCR.w / 2, SCR.y + 170, 'never posted online', 28, '#5A606C') + Txt(SCR.x + SCR.w / 2, SCR.y + 230, 'OFFLINE TEST', 30, '#E0393E');
      ENV = `<g transform="translate(560 ${DESK.top - 46})">` + R(-110, -44, 220, 88, '#E9DDBE', 6, 6) + Pth(`M-110,-44 L0,${f(lerp(6, -96, tear))} L110,-44`, '#D8CBA6', 5) + Txt(0, 30, 'TOP SECRET', 24, '#B0262B') + '</g>';
      p.expr = t > tDrop + 0.6 ? 'smug' : 'determined';
      if (t > tDrop + 0.4 && t < tList) { p.armR = { x: 60, y: -110, bend: 0 }; p.handR = 'point'; }
      if (t > tList) { p.expr = 'surprised'; p.look = [1, -0.4]; }
      if (t > tStill) { p.expr = 'annoyed'; p.armR = G.reach(p, 'R', [220, DESK.top - 30]); p.handR = 'grip'; near = ''; }
      cam = { cx: lerp(520, 160, io(win(t, tNew, tNew + 1.2))), cy: lerp(-330, -380, io(win(t, tNew, tNew + 1.2))), z: lerp(2.2, 1.5, io(win(t, tNew, tNew + 1.2))) };
      { const cur2 = [...AIS].reverse().find((ai) => t >= ai.t2 && t < tStill);
        if (cur2) { const k2 = sp(win(t, cur2.tScore2 - 0.05, cur2.tScore2 + 0.3), 0.6);
          near = badge(cur2.key, -20, -700 + 10 * Math.sin(t * 4), 130 * sp(win(t, cur2.t2, cur2.t2 + 0.25), 0.7), 1);
          if (t > cur2.tScore2 - 0.05) over += gradeCard({ iq: cur2.iq2, col: '#E0393E' }, k2, 520, 760, 1.15).replace('IQ SCORE', cur2.name + ' ↓'); } }
      if (t > tDrop - 0.1 && t < tList + 0.2) over += Txt(560, lerp(380, 440, io(win(t, tDrop, tDrop + 0.8))), 'AROUND −15', 110, '#E0393E', `stroke="${INK}" stroke-width="14" paint-order="stroke" opacity="${f(win(t, tDrop, tDrop + 0.2) * (1 - win(t, tList, tList + 0.2)))}"`);
      if (t > tStill + 0.2 && t < tQ1) over += Txt(540, 420, 'STILL ABOVE MOST PEOPLE', 56, '#1E9E57', `stroke="${INK}" stroke-width="10" paint-order="stroke" opacity="${f(win(t, tStill + 0.2, tStill + 0.5))}"`);
    }
    w += chair(p.x - 20) + `<g>${scr.replace(/<g>/, '<g>')}</g>` + (second ? ENV : '') + G.draw(p) + near;
    if (G.drawHands) w += G.drawHands(p);
    const rulerA = second ? win(t, tDrop - 0.3, tDrop) : win(t, tAvg - 0.1, tAvg + 0.2) * (1 - win(t, tTheory - 0.1, tTheory + 0.2));
    over = ruler(t, rulerA, second ? 1 : 0) + over;
    return { world: w, cam, bg: '#B9C7D8', lights: [[160, -700, 900, 0.85], [SCR.x + SCR.w / 2, SCR.y + SCR.h / 2, 500, 0.5, '#9DB4FF'], [560, -480, 400, 0.6, '#FFD27A']], dark: 0.2, over };
  }

  function sceneNet(t) {
    const u = io(win(t, tNet, tNew)), cam = { cx: lerp(-200, 0, u), cy: lerp(-200, -100, u), z: lerp(1.0, 1.2, u) };
    let over = '';
    AIS.forEach((ai, i) => { over += badge(ai.key, 150 + i * 260, 1420 + 10 * Math.sin(t * 3 + i), 150, 1); });
    return { world: internet(t), cam, bg: '#0E1633', lights: [[0, -100, 1400, 0.8, '#8FB2FF']], dark: 0.15, over };
  }

  function scenePaper(t) {   // "And Otto?": he takes the test himself (frantic) → "12 IQ · DANGEROUSLY LOW" on HIS screen → raging → cut
    const brkK = (tt) => tt < T_PUNCH ? 0 : Math.min(1.08, sp(win(tt, T_PUNCH, T_PUNCH + 0.18), 0.55));
    let w = room(t);
    const tTest = T_TEST, tc = T_12, k = sp(win(t, tc, tc + 0.25), 0.6), rage = t > tc + 0.05;
    const otto = { name: 'OTTO', col: '#E0393E', iq: 12 };
    const p = seat(-10, { expr: t < tTest ? 'confident' : !rage ? 'maxEffort' : 'furious', blink: rage ? 0 : blinkAt(t, 2.6), look: rage ? [1, -0.3] : [1, -0.2], face: rage ? 0.25 : 0.4,
      bob: !rage && t > tTest ? noise(t * 30, 2) * 4 : rage ? noise(t * 45, 5) * 6 : 0 });
    if (!rage) { p.armR = G.reach(p, 'R', [220 + 22 * Math.sin(t * 38), DESK.top - 30]); p.armL = G.reach(p, 'L', [170 + 18 * Math.cos(t * 33), DESK.top - 26]); p.handR = p.handL = 'grip'; }
    else if (t < T_PUNCH - 0.12) { const up = io(win(t, tc, tc + 0.25)), sh = 10 * Math.sin(t * 40); p.armR = { x: 70 + sh, y: lerp(40, -170, up), bend: 0.2 }; p.armL = { x: -60 - sh, y: lerp(60, -170, up), bend: -0.2 }; p.handR = p.handL = 'fist'; }
    else { const dn = io(win(t, T_PUNCH - 0.12, T_PUNCH)); p.armR = G.reach(p, 'R', [lerp(150, 250, dn), lerp(-650, DESK.top - 6 + 60 * brkK(t), dn)]); p.armL = G.reach(p, 'L', [lerp(40, 180, dn), lerp(-650, DESK.top - 6 + 60 * brkK(t), dn)]); p.handR = p.handL = 'fist'; p.lean = 0.25 * dn; }
    let scr;
    if (t < tTest) scr = R(SCR.x, SCR.y, SCR.w, SCR.h, '#F7F8FA', 0) + R(SCR.x, SCR.y, SCR.w, 34, '#3B5BA8', 0) + Txt(SCR.x + 70, SCR.y + 25, 'OTTO', 20, '#FFFFFF') + Txt(SCR.x + SCR.w / 2, SCR.y + 170, 'START', 60, '#3B5BA8');
    else if (t < tc) scr = puzzle(t, otto, clamp01((t - tTest) / 0.9) * 0.06);
    else { const bl = Math.floor((t - tc) * 8) % 2;   // the result fills HIS screen
      scr = R(SCR.x, SCR.y, SCR.w, SCR.h, bl ? '#FFE3E3' : '#FFFFFF', 0) + `<g transform="translate(${SCR.x + SCR.w / 2} ${SCR.y + 150}) scale(${f(0.6 + 0.4 * k)})">`
        + Txt(-40, 50, '12', 190, '#E0393E', `stroke="${INK}" stroke-width="6" paint-order="stroke"`) + Txt(120, 40, 'IQ', 70, INK) + '</g>'
        + R(SCR.x + 30, SCR.y + SCR.h - 74, SCR.w - 60, 50, '#E0393E', 0, 8) + Txt(SCR.x + SCR.w / 2, SCR.y + SCR.h - 38, '⚠ DANGEROUSLY LOW', 30, '#FFFFFF'); }
    w = room(t, 0, brkK(t), scr) + chair(-30) + G.draw(p);   // the screen content rides inside the monitor (it tilts when the desk breaks)
    if (G.drawHands) w += G.drawHands(p);
    let fx = '';
    if (t > tTest && !rage) for (let i = 0; i < 3; i++) { const ph = ((t - tTest) * 2.6 + i / 3) % 1; fx += `<g opacity="${f(1 - ph)}">` + Pth(`M${f(60 + 34 * i)},${f(-520 + 120 * ph)} q14,24 0,34 q-14,-10 0,-34Z`, '#7EC8FF', 4) + '</g>'; }
    if (rage) for (let i = 0; i < 3; i++) { const ph = ((t - tc) * 2.4 + i / 3) % 1; fx += `<circle cx="${f(-40 + 50 * i)}" cy="${f(-600 - 120 * ph)}" r="${f(16 + 24 * ph)}" fill="#E4E7EC" stroke="${INK}" stroke-width="4" opacity="${f(0.9 * (1 - ph))}"/>`; }
    w += fx;
    // camera: Otto and his screen together, a quick push as the 12 lands
    const zk = io(win(t, tTest - 0.2, tc + 0.3));
    const cam = { cx: lerp(160, 290, zk), cy: lerp(-380, -430, zk), z: lerp(1.5, 1.6, zk) };
    if (rage) { const kk = t > T_PUNCH ? 34 * Math.exp(-(t - T_PUNCH) * 6) : 7; cam.cx += noise(t * 50, 3) * kk; cam.cy += noise(t * 50, 9) * kk; }
    return { world: w, cam, bg: '#B9C7D8', lights: [[160, -700, 900, 0.8], [SCR.x + SCR.w / 2, SCR.y + SCR.h / 2, 500, 0.6, rage ? '#FF8A8A' : '#9DB4FF']], dark: 0.22, over: '' };
  }

  // ---------------- captions: 1–2 words, lower third (measured leaders, docs/NICHE_PLAYBOOK.md) ----------------
  const chunks = []; { let cur = []; WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (/[.,?!:;]$/.test(w.t) || cur.length >= 2 || !n || n.line !== w.line || (n.s - w.e) > 0.3) { chunks.push(cur); cur = []; } }); }
  function captions(t) {
    const c = chunks.find((ch, i) => t >= ch[0].s - 0.05 && t < (chunks[i + 1] ? Math.min(chunks[i + 1][0].s - 0.05, ch[ch.length - 1].e + 0.5) : ch[ch.length - 1].e + 0.5));
    if (!c) return '';
    const chars = c.reduce((n, w) => n + w.t.length + 1, -1), fs = Math.min(118, Math.floor(980 / (0.6 * chars)));
    const Y = 1640, pop = 0.88 + 0.12 * sp(win(t, c[0].s - 0.05, c[0].s + 0.25), 0.9);
    let o = `<g transform="translate(540 ${Y - 40}) scale(${f(pop)}) translate(-540 ${-(Y - 40)})"><text x="540" y="${Y}" font-family="Inter" font-weight="900" font-size="${fs}" text-anchor="middle" stroke="${INK}" stroke-width="20" stroke-linejoin="round" paint-order="stroke">`;
    c.forEach((w, i) => { const a = win(t, w.s - 0.06, w.s + 0.04); o += `<tspan fill="${w.y ? '#FFD21F' : '#FFFFFF'}" fill-opacity="${f(0.62 + 0.38 * a)}" stroke-opacity="1">${(i ? ' ' : '') + w.t.replace(/&/g, '&amp;')}</tspan>`; });
    return o + '</text></g>';
  }
  const tag = () => `<g transform="translate(36 70)"><rect x="0" y="-38" width="430" height="56" rx="12" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/><rect x="0" y="-38" width="14" height="56" rx="6" fill="#3B7BF6"/><text x="30" y="2" font-family="Inter" font-weight="800" font-size="26" fill="${INK}">REAL SCORES · TrackingAI</text></g>`;

  const svg = document.getElementById('s');
  window.renderAt = function (t) {
    const sh = SHOTS.find((x) => t >= x[1] && t < x[2]) || SHOTS[SHOTS.length - 1];
    const Sx = sh[0] === 'room' ? sceneRoom(t) : sh[0] === 'desk' ? sceneDesk(t, false) : sh[0] === 'net' ? sceneNet(t) : sh[0] === 'desk2' ? sceneDesk(t, true) : scenePaper(t);
    let o = view(Sx.world, Sx.cam, W, HH, Sx.bg) + lighting(Sx.lights, Sx.cam, W, HH, Sx.dark, '#03050D') + (Sx.over || '');
    if (t > 0.4) o += tag();
    o += captions(t);
    svg.innerHTML = o;
  };
})();
