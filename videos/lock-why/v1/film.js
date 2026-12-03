/* Lock "why" Short — 1080×1920. window.renderAt(t). 3D lock models (LocksWhy + Lock3DVert) + 2D payoff (History2DB). */
(function () {
  const T = Object.assign({}, window.LW_LINES), WORDS = window.LW_WORDS, H = window.History2D;
  window.LL_WORDS = WORDS;   // Lock3DVert's word lookup
  T.y6b = [T.y6c[0] - 0.02, T.y6c[0] - 0.01];
  const { f, clamp01, win, lerp, io, o3, sp, bump } = H.util;
  const INK = '#15171C', BLUE = '#1E5BFF', GREEN = '#1E9E57', RED = '#E0393E', YEL = '#FFD21F';
  const A = (id, w) => { const ws = WORDS.filter((x) => x.line === id); const q = ws.find((x) => x.t.toLowerCase().replace(/[^a-z0-9,]/g, '').startsWith(w)); return q ? q.s : T[id][0]; };
  const END = T.p5[1] + 0.3;
  const tHook2 = A('N1', '2,700') - 0.08;
  const tWard = A('N2', 'something') - 0.1;
  const SHOTS = [
    ['hookPin', 0, tHook2], ['wood', tHook2, tWard], ['ward', tWard, T.n5b[0]], ['street', T.n5b[0], T.b1[0] - 0.05],
    ['bramah', T.b1[0] - 0.05, T.s1[0]], ['shop', T.s1[0], T.w2[0]], ['hobbs', T.w2[0], T.y3[0]],
    ['yale', T.y3[0], T.y3b[0] + 0.9], ['pin', T.y3b[0] + 0.9, T.N4[0] - 0.05], ['payoff', T.N4[0] - 0.05, END]];
  window.FILM = { SHOTS, END, T };
  const W = 1080, HH = 1920;
  // ---------- overlay helpers
  function label(text, p, bx, by, a, color = INK, size = 46) {
    if (a <= 0.01) return '';
    const w = text.length * size * 0.62 + 48, h = size + 30, k = 0.75 + 0.25 * sp(a, 0.8);
    return `<g opacity="${f(clamp01(a * 2))}"><path d="M${f(bx)},${f(by)} L${f(p[0])},${f(p[1])}" stroke="${INK}" stroke-width="4"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="10" fill="${color}" stroke="${INK}" stroke-width="3"/>` +
      `<g transform="translate(${f(bx)} ${f(by)}) scale(${f(k)})"><rect x="${f(-w / 2)}" y="${f(-h / 2)}" width="${f(w)}" height="${f(h)}" rx="16" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/><text x="0" y="${f(size * 0.36)}" font-family="Inter" font-weight="900" font-size="${size}" fill="${color}" text-anchor="middle">${text}</text></g></g>`;
  }
  const tagBox = (text, a) => a <= 0.01 ? '' : `<g transform="translate(${f(50 - 40 * (1 - o3(a)))} 150)" opacity="${f(clamp01(a * 2))}"><rect x="0" y="0" width="${f(44 + text.length * 29)}" height="86" rx="16" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/><rect x="0" y="0" width="20" height="86" rx="9" fill="${BLUE}"/><text x="${f(32 + text.length * 14.5)}" y="59" font-family="Inter" font-weight="900" font-size="44" fill="${INK}" text-anchor="middle">${text}</text></g>`;
  const big = (text, y, a, color = YEL, size = 120) => a <= 0.01 ? '' : `<g transform="translate(540 ${y}) scale(${f(0.6 + 0.4 * sp(a, 0.7))})" opacity="${f(clamp01(a * 2))}"><text x="0" y="0" font-family="Inter" font-weight="900" font-size="${size}" fill="${color}" text-anchor="middle" stroke="${INK}" stroke-width="${size / 7}" stroke-linejoin="round" paint-order="stroke">${text}</text></g>`;
  // ---------- captions: chunks of ≤ 3 words, centre-low
  const chunks = []; { let cur = [];
    WORDS.forEach((w, i) => { cur.push(w); const nx = WORDS[i + 1], brk = /[.,?!:;]$/.test(w.t) || cur.length >= 3 || !nx || nx.line !== w.line || (nx.s - w.e) > 0.35; if (brk) { chunks.push(cur); cur = []; } }); }
  function captions(t) {
    const c = chunks.find((ch, i) => t >= ch[0].s - 0.05 && t < (chunks[i + 1] ? Math.min(chunks[i + 1][0].s - 0.05, ch[ch.length - 1].e + 0.6) : ch[ch.length - 1].e + 0.6));
    if (!c) return '';
    const pop = 0.88 + 0.12 * sp(win(t, c[0].s - 0.05, c[0].s + 0.3), 0.9), Y = 1430;
    let o = `<g transform="translate(540 ${Y}) scale(${f(pop)}) translate(-540 -${Y})"><text x="540" y="${Y + 30}" font-family="Inter" font-weight="900" font-size="88" text-anchor="middle" stroke="#121317" stroke-width="18" stroke-linejoin="round" paint-order="stroke">`;
    c.forEach((w, i) => { const a = win(t, w.s - 0.06, w.s + 0.04); o += `<tspan fill="${w.y ? YEL : '#FFFFFF'}" fill-opacity="${f(0.6 + 0.4 * a)}">${(i ? ' ' : '') + w.t.replace(/&/g, '&amp;')}</tspan>`; });
    return o + '</text></g>';
  }
  const svg = document.getElementById('s'), cv = document.getElementById('c'), cp = document.getElementById('p');
  let L = null, P = null;
  const P3 = (x, y, z, obj) => L.project(x, y, z, obj);

  // ================= shots
  const SC = {};
  SC.hookPin = (t, s0, s1) => {   // your front door's lock: key in, it turns
    window.PIN_TURN_AT = 0.75; window.PIN_HOOK_CAM = (u) => [12, 3, 0, lerp(50, 40, io(u)), lerp(-35, 15, u), lerp(16, 9, u)];
    return { pin: true, o: label('YOUR FRONT DOOR', [540, 700], 540, 380, win(t, 0.1, 0.35), INK, 50) };
  };
  SC.wood = (t, s0, s1) => {
    const u = L.S.wood.userData;
    const tPins = A('y2', 'wooden'), tDrop = A('y2', 'dropped'), tBolt = A('y2', 'sliding'), tKey = T.N2[0] - 0.05;
    let st = { pinsDrop: 1 }, o = '';
    // pins: hang high at the very start (they fall into place on "trick"), hop again on "dropped"
    st.pinsDrop = Math.min(1, sp(win(t, A('N1', 'trick') - 0.3, A('N1', 'trick') + 0.25), 0.9)) * (1 - 0.6 * bump(t, tDrop - 0.35, tDrop + 0.15));
    if (t > tBolt + 0.2 && t < tKey) st.wiggle = 0.35 * Math.sin((t - tBolt - 0.2) * 30) * bump(t, tBolt + 0.2, tBolt + 0.9);
    if (t > tKey) { st.keyIn = o3(win(t, tKey, tKey + 0.55)); st.lift = io(win(t, tKey + 0.6, tKey + 0.9)); st.slide = io(win(t, tKey + 1.05, tKey + 1.5));
      if (st.lift > 0.98) st.pinMat = ['ok', 'ok', 'ok']; }
    const cam = t < T.y2[0]
      ? [1, 2.5, 0, lerp(120, 66, o3(win(t, s0, s0 + 0.9))), lerp(-35, -18, win(t, s0, T.y2[0])), lerp(30, 14, o3(win(t, s0, s0 + 0.9)))]
      : t < tKey ? [lerp(1, 0, win(t, T.y2[0], tKey)), 2.5, 0, lerp(64, 52, io(win(t, T.y2[0], tKey))), lerp(-18, 16, win(t, T.y2[0], tKey)), lerp(14, 10, win(t, T.y2[0], tKey))]
      : [lerp(0, 5, win(t, tKey, s1)), 1.5, 0, lerp(54, 62, win(t, tKey, s1)), lerp(16, 28, win(t, tKey, s1)), 10];
    L.draw({ show: ['wood'], wood: st, cam, groundY: -14 });
    o += big('2,700 YEARS OLD', 380, win(t, tHook2 + 0.05, tHook2 + 0.3) * (1 - win(t, T.y2[0] + 0.3, T.y2[0] + 0.6)), YEL, 104);
    o += tagBox('700 BC · ASSYRIA', win(t, T.y2[0] + 0.6, T.y2[0] + 0.9) * (1 - win(t, tKey + 1.4, tKey + 1.7)));
    o += label('WOODEN PINS', P3(0, 3.6, 0.5, L.S.wood), 300, 420, win(t, tPins - 0.05, tPins + 0.2) * (1 - win(t, tKey + 0.6, tKey + 0.8)), '#7A4A1E');
    o += label('SLIDING BOLT', P3(8, 0, 1.2, L.S.wood.userData.bolt), 700, 1150, win(t, tBolt - 0.05, tBolt + 0.2) * (1 - win(t, tKey, tKey + 0.2)), '#7A4A1E');
    if (t > tBolt + 0.2 && t < tKey) o += big('✕', 980, bump(t, tBolt + 0.3, tBolt + 1.1), RED, 160);
    o += label('KEY LIFTS THE PINS', P3(2, 1.4, 0.6, L.S.wood), 540, 400, win(t, tKey + 0.6, tKey + 0.8), GREEN, 44);
    if (t > tKey + 1.05) o += big('OPEN', 1050, win(t, tKey + 1.2, tKey + 1.4), '#FFFFFF', 110);
    return { o };
  };
  SC.ward = (t, s0, s1) => {
    const tW = A('n3', 'wards'), tR = T.n3b[0], tF = T.n4b[0], tSk = A('n4c', 'skeleton'), tGo = T.n5[0];
    let st = { keyIn: 0, turn: 0, file: 0, boltOut: 0 }, o = '', cam;
    if (t < tR) { cam = [0, 0, 0, lerp(70, 44, io(win(t, s0, tW))), lerp(30, 22, win(t, s0, tR)), lerp(26, 18, win(t, s0, tR))];
      if (t > tW - 0.1) st.wardMat = bump(t, tW - 0.1, tW + 1.2) > 0.05 && Math.floor((t - tW) * 6) % 2 === 0 ? 'yellow' : 'ironCut';
    } else if (t < tF) {   // the right key: slots where the walls are → it turns all the way round, bolt out
      st.keyIn = o3(win(t, tR, tR + 0.6)); st.turn = 360 * io(win(t, tR + 0.8, T.n3b[1] - 0.1)); st.boltOut = io(win(st.turn, 150, 230));
      cam = [0, 0, 1, 40, lerp(36, 24, win(t, tR, tF)), 22];
    } else if (t < tGo) {  // file it down to a skeleton
      st.keyIn = 0.62; st.file = io(win(t, tF + 0.35, T.n4b[1] + 0.1)); st.boltOut = 0;
      cam = [0, 1.5, 5, 30, lerp(50, 62, win(t, tF, tGo)), 16];
    } else {               // the skeleton key: past every wall
      st.file = 1; st.keyIn = o3(win(t, tGo - 0.1, tGo + 0.35)); st.turn = 360 * io(win(t, tGo + 0.4, T.n5[1] + 0.25)); st.boltOut = io(win(st.turn, 150, 230));
      cam = [0, 0, 1, 38, lerp(40, 28, win(t, tGo, s1)), 22];
    }
    L.draw({ show: ['ward'], ward: st, cam, groundY: -7 });
    const g = L.S.ward;
    o += tagBox('1700s · EUROPE', win(t, s0 + 0.2, s0 + 0.5) * (1 - win(t, tR, tR + 0.3)));
    o += label('WARDS', P3(-2.4, 2.4, 1.6, g), 280, 470, win(t, tW - 0.05, tW + 0.2) * (1 - win(t, tR + 0.6, tR + 0.8)), INK, 52);
    o += label('THE RIGHT KEY', P3(0, 0, 9, g.userData.key), 540, 420, win(t, tR + 0.3, tR + 0.5) * (1 - win(t, tF, tF + 0.2)), GREEN);
    if (t > tF && t < tGo) o += label('FILED DOWN', P3(0, 1.2, 1.0, g.userData.key), 300, 450, win(t, tF + 0.3, tF + 0.5), INK) +
      label('SKELETON KEY', P3(0, 3.8, 1.8, g.userData.key), 700, 1150, win(t, tSk - 0.05, tSk + 0.2), '#B07A10', 52);
    if (t > tGo) o += label('MISSES EVERY WALL', P3(0, 2.6, 1.8, g.userData.key), 540, 420, win(t, tGo + 0.5, tGo + 0.7), RED, 44);
    if (st.boltOut > 0.5) o += big('OPEN', 1060, win(st.boltOut, 0.5, 0.8), '#FFFFFF', 100);
    return { o };
  };
  SC.street = (t, s0, s1) => {
    const opens = [0, 1, 2, 3, 4, 5].map((i) => io(win(t, s0 + 0.15 + i * 0.22, s0 + 0.95 + i * 0.22)));
    L.draw({ show: ['street'], street: opens, cam: [0, 0, 0, lerp(110, 150, io(win(t, s0, s1))), lerp(12, -6, win(t, s0, s1)), 8], groundY: -30 });
    let o = '';
    opens.forEach((u, i) => { if (u > 0.45) { const p = P3((i % 3 - 1) * 17, (i < 3 ? 9 : -9) - 9, 2); o += `<text x="${f(p[0])}" y="${f(p[1])}" font-family="Inter" font-weight="900" font-size="44" fill="${GREEN}" text-anchor="middle" stroke="#fff" stroke-width="10" paint-order="stroke" opacity="${f(win(u, 0.45, 0.7))}">OPEN</text>`; } });
    return { o };
  };
  SC.bramah = (t, s0, s1) => {
    const tT = T.b2b[0], tK = T.b5[0], tSl = A('b5', 'sliders'), tD = A('b5b', 'right'), tEnd = T.s1[0];
    let st = { keyIn: 0, turn: 0, marks: false }, o = '', show = ['bramah'], place = { bramah: [0, 0, 0, 0, 0, 1], toilet: [11, -6, -2, -0.5, 0, 0.9] }, cam;
    if (t < tK) {
      const pop = sp(win(t, tT + 0.05, tT + 0.45), 0.7);
      if (t > tT) { show.push('toilet'); place.toilet[5] = 0.9 * Math.max(0.01, pop); }
      cam = t < tT ? [0, 0, -3, lerp(52, 34, io(win(t, s0, tT))), lerp(55, 40, win(t, s0, tT)), lerp(30, 22, win(t, s0, tT))]
        : [lerp(2, 6, io(win(t, tT, tT + 0.6))), 0, -3, lerp(34, 50, io(win(t, tT, tT + 0.6))), 40, 20];
    } else {
      st.keyIn = io(win(t, tK + 0.1, tD + 0.2)); st.marks = t > tD - 0.4; st.gate = win(t, tD - 0.3, tD);
      st.turn = 90 * Math.min(1, sp(win(t, T.b5b[1] + 0.05, T.b5b[1] + 0.45), 0.8));
      cam = [0, 0, -3, lerp(36, 27, io(win(t, tK, tD))), lerp(48, 36, win(t, tK, tEnd)), lerp(24, 28, win(t, tK, tEnd))];
    }
    L.draw({ show, place, bramah: st, cam, groundY: -6 });
    const g = L.S.bramah;
    o += tagBox('1784 · LONDON', win(t, s0 + 0.2, s0 + 0.5) * (1 - win(t, tT, tT + 0.3)));
    o += label("BRAMAH'S LOCK", P3(0, 3.3, -3, g), 540, 420, win(t, s0 + 0.3, s0 + 0.6) * (1 - win(t, tT - 0.1, tT + 0.1)), INK, 50);
    if (t > tT && t < tK) o += label('HIS TOILET · 1778', P3(0, 12, -4.2, L.S.toilet), 640, 420, win(t, tT + 0.3, tT + 0.5), BLUE, 46);
    o += label('SLIDERS', P3(0, 2.3, -1, g.userData.sliders[1].g), 300, 430, win(t, tSl - 0.05, tSl + 0.2) * (1 - win(t, tD - 0.3, tD)), INK, 50);
    o += label('EACH NOTCH ON THE LINE', P3(2.4, 0.6, -3.3, g), 540, 1150, win(t, tD - 0.05, tD + 0.2), GREEN, 40);
    if (t > T.b5b[1] + 0.1) o += big('CLICK', 400, win(t, T.b5b[1] + 0.1, T.b5b[1] + 0.3), '#FFFFFF', 100);
    return { o };
  };
  SC.shop = (t, s0, s1) => {
    const tG = A('s2', '200'), tN = T.s4b[0];
    let o = '', cam;
    if (t < tG) cam = [0, 2, 0, lerp(78, 58, io(win(t, s0, tG))), lerp(-10, -4, win(t, s0, tG)), 8];
    else if (t < tN) cam = [-5, 2, -5, lerp(34, 28, win(t, tG, tN)), 6, 4];
    else cam = [0, 1, 0, lerp(58, 50, win(t, tN, s1)), lerp(18, 26, win(t, tN, s1)), 10];
    L.draw({ show: ['bramah', 'shop'], place: { bramah: [3.2, -0.6, -2, -0.7, 0, 0.8] }, bramah: { keyIn: 0 }, cam, groundY: -4.5 });
    o += tagBox('1790 · SHOP WINDOW', win(t, s0 + 0.2, s0 + 0.5) * (1 - win(t, tN, tN + 0.3)));
    if (t > tN) { const yrs = Math.round(lerp(1790, 1850, io(win(t, tN, s1 - 0.1))));
      o += big(String(yrs), 520, win(t, tN, tN + 0.2), '#FFFFFF', 170) + big('NOBODY OPENED IT', 680, win(t, tN + 0.2, tN + 0.4), YEL, 66); }
    return { o };
  };
  SC.hobbs = (t, s0, s1) => {
    const tH = A('N3', 'alfred'), tD = T.w3d[0], tO = T.w3e[0];
    const order = [2, 5, 0, 3, 6, 1, 4], pd = Math.max(0.01, (tO - (tH + 0.4)) / 7);
    const picks = [0, 0, 0, 0, 0, 0, 0]; let idx = null;
    order.forEach((s, j) => { const a = tH + 0.4 + j * pd, u = io(win(t, a, a + pd * 0.9)); picks[s] = u; if (t >= a && t < a + pd) idx = s; });
    const turn = 90 * Math.min(1, sp(win(t, tO + 0.05, tO + 0.4), 0.8));
    L.draw({ show: ['bramah'], bramah: { picks, pickIdx: t < tO ? idx : null, marks: t > tH, turn, gate: t > tH ? 1 : 0 }, cam: [0, 0, -3, lerp(36, 27, io(win(t, s0, tO))), lerp(30, 44, win(t, s0, s1)), lerp(16, 26, win(t, s0, s1))], groundY: -6 });
    let o = tagBox('1851 · GREAT EXHIBITION', win(t, s0 + 0.2, s0 + 0.5) * (1 - win(t, tO, tO + 0.3)));
    o += label('ALFRED HOBBS', [540, 760], 540, 420, win(t, tH - 0.05, tH + 0.2) * (1 - win(t, tD, tD + 0.2)), INK, 50);
    if (t > tD - 0.1 && t < tO + 0.2) { const day = Math.max(1, Math.round(16 * io(win(t, tD - 0.1, tD + 0.75)))); o += big('DAY ' + day, 470, win(t, tD - 0.1, tD + 0.05), '#FFFFFF', 140); }
    if (t > tO) o += big('IT OPENED', 470, win(t, tO + 0.05, tO + 0.25), YEL, 120);
    return { o };
  };
  SC.yale = (t, s0, s1) => {   // back to the ancient wooden pin idea → shrunk into a small metal cylinder
    const tS = A('y3b', 'shrank'), sc = lerp(1, 0.08, io(win(t, tS, tS + 0.7)));
    L.draw({ show: ['wood'], wood: { pinsDrop: 1 }, place: { wood: [0, 0, 0, 0, 0, sc] }, cam: [0, 2 * sc, 0, lerp(62, 56, win(t, s0, s1)), lerp(-20, 10, win(t, s0, s1)), 12], groundY: -14 * sc });
    let o = tagBox('1860s · AMERICA', win(t, s0 + 0.2, s0 + 0.5));
    o += label('THE SAME OLD IDEA', P3(0, 4, 0.5, L.S.wood), 540, 430, win(t, A('y3', 'ancient') - 0.1, A('y3', 'ancient') + 0.15) * (1 - win(t, tS, tS + 0.2)), '#7A4A1E');
    o += label('LINUS YALE & SON', [540, 1000], 540, 1120, win(t, A('y3', 'linus') - 0.05, A('y3', 'linus') + 0.2) * (1 - win(t, A('y3', 'ancient') - 0.2, A('y3', 'ancient'))), INK, 48);
    return { o, flash: win(t, tS + 0.55, tS + 0.8) };
  };
  SC.pin = (t, s0, s1) => {
    window.PIN_TURN_AT = A('y4', 'door') ; window.PIN_HOOK_CAM = (u) => [12, 4, 0, lerp(56, 46, io(u)), lerp(-30, 20, u), lerp(18, 10, u)];
    let o = '';
    if (t < T.y5[0] - 0.12) o += label('SMALL, CHEAP, METAL', [540, 700], 540, 400, win(t, s0, s0 + 0.25) * (1 - win(t, T.y4[0], T.y4[0] + 0.2)), INK, 46) + label('YOUR FRONT DOOR', [540, 700], 540, 400, win(t, T.y4[0], T.y4[0] + 0.2), BLUE, 50);
    return { pin: true, o };
  };
  SC.payoff = (t, s0, s1) => {   // 2D: two burglars at your door (History2DB payoff, mapped onto this Short's lines)
    const LT = window.LONG_T;
    // piecewise-linear map short time → long time (the long's 'pull the door' beat is skipped with a cut)
    const K = [[s0, LT.p1[0] + 0.2], [T.N4[1], LT.p1b[1]], [T.p2[0], LT.p2[0]], [T.p2b[1], LT.p2b[1]], [T.p2b[1] + 0.001, LT.p3[0] - 0.3],
      [T.p3[0], LT.p3[0]], [T.p4[0], LT.p4[0]], [T.p5[0], LT.p5[0]], [END + 1, LT.p5[0] + (END + 1 - T.p5[0])]];
    let tl = K[0][1];
    for (let i = 0; i < K.length - 1; i++) if (t >= K[i][0] && t < K[i + 1][0]) { tl = lerp(K[i][1], K[i + 1][1], (t - K[i][0]) / (K[i + 1][0] - K[i][0])); break; }
    window.History2DB.porchSize(1080, 1920);
    return { two: window.History2DB.scene('payoff', tl, Object.assign({}, LT), 1080, 1920) + tagBox('TONIGHT', win(t, s0 + 0.2, s0 + 0.5)) };
  };

  window.renderAt = function (t) {
    const sh = SHOTS.find((s) => t >= s[1] && t < s[2]) || SHOTS[SHOTS.length - 1];
    if (!L) L = window.LocksWhy.mount(cv, { w: W, h: HH });
    const r = SC[sh[0]](t, sh[1], sh[2]);
    let o = '';
    if (r.pin) {
      if (!P) P = window.Lock3DVert.mount(cp, { w: W, h: HH, dk: 1.75 });
      cp.style.display = 'block'; cv.style.display = 'none';
      o += P.renderAt(t, T, sh[1], sh[2]);
    } else if (r.two) { cp.style.display = 'none'; cv.style.display = 'none'; o += r.two; }
    else { cp.style.display = 'none'; cv.style.display = 'block'; }
    o += r.o || '';
    // cut punch: 4-frame white flash + tiny zoom at each new shot
    const cut = 1 - win(t, sh[1], sh[1] + 0.13);
    if (sh[1] > 0 && cut > 0) o += `<rect width="${W}" height="${HH}" fill="#FFFFFF" opacity="${f(0.55 * cut)}"/>`;
    if (r.flash) o += `<rect width="${W}" height="${HH}" fill="#FFFFFF" opacity="${f(r.flash)}"/>`;
    o += captions(t);
    svg.innerHTML = o;
  };
})();
