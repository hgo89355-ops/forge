/* Escalator LONG video v1 (1920×1080, 2026-11-29). window.renderAt(t). Chapters (SCRIPT.md):
 * 1 hook (mall ride, x-ray) · 2 the machine (3D) · 3 the two hidden tracks (3D) · 4 why it doesn't eat your shoes (3D)
 * 5 stand or walk? (2D, Holborn 2015) · 6 the giants (2D, Moscow + Hong Kong) · 7 the first escalators (2D history) · 8 payoff → loop.
 * The last frame = the first frame (the ride scene at the same moment), and the last sentence runs into the first. */
(function () {
  const T = window.LL_LINES, WORDS = window.LL_WORDS, H = window.History2D, G = window.Guide2D;
  const { f, clamp01, win, lerp, io, o3, sp, bump, noise, blinkAt } = H.util;
  const { R, Pth, Circ, Txt, gait, standLegs, label, view, lighting } = H;
  const INK = '#121317', W = 1920, HH = 1080;
  const S = (id, k = 0) => T[id][k];
  const wordT = (id, txt) => { const w = WORDS.find((q) => q.line === id && q.t.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(txt)); return w ? w.s : T[id][0]; };
  const ELOOP = S('p1', 1) + 0.06, END = ELOOP + 0.35;   // owner/audit: a long video doesn't loop: hold 1 s on Otto's deadpan stare
  const SHOTS = [
    ['hook', 0, S('m1') - 0.3, ''],
    ['machine', S('m1') - 0.3, S('t0') - 0.25, 'THE MACHINE UNDER THE FLOOR'],
    ['tracks', S('t0') - 0.25, S('g1') - 0.25, 'THE TWO HIDDEN TRACKS'],
    ['safety', S('g1') - 0.25, S('s1') - 0.25, "WHY IT DOESN'T EAT YOUR SHOES"],
    ['stand', S('s1') - 0.25, S('r1') - 0.25, 'STAND OR WALK?'],
    ['giants', S('r1') - 0.25, S('x1') - 0.25, 'THE GIANTS'],
    ['history', S('x1') - 0.25, S('p1') - 0.3, 'THE FIRST ESCALATORS'],
    ['payoff', S('p1') - 0.3, END, ''],
  ];
  window.FILM = { SHOTS, END, T };
  const CHAPTERS = SHOTS.filter((s) => s[3]).map((s) => [s[1], s[3]]);

  // ---------------- 2D: the mall escalator (side view; same set as the Short) ----------------
  const TAN = Math.tan(Math.PI / 6), RISE = 2000, RUN = RISE / TAN, SD = 100, SPEED = 125 * Math.cos(Math.PI / 6);
  const lineY = (x) => (x <= 0 ? 0 : x >= RUN ? -RISE : -x * TAN);
  const OTTO = { gear: true };
  const SHOP1 = { tee: '#B0262B', teeD: '#8A1E22', gear: false, phones: false, hair: 'long', hairCol: '#5A3E2B' };
  const SHOP2 = { tee: '#2E8B57', teeD: '#226B43', gear: false, phones: false, hair: 'short', hairCol: '#2B2E36' };
  const SHOP3 = { tee: '#7A3A6A', teeD: '#5A2A4E', gear: false, phones: false, hair: 'short', hairCol: '#8A5A30', hat: 'beanie', hatCol: '#E0A030' };
  function mallBack() {
    let o = R(-3000, -3400, 9000, 3400, '#3A3346', 0);
    for (let i = -4; i < 14; i++) { const x = i * 520; o += R(x - 90, -2880, 180, 26, '#FFE9B0', 0) + `<ellipse cx="${x}" cy="-2840" rx="200" ry="60" fill="#FFE9B0" opacity="0.12"/>`; }
    const shops = [['COFFEE', '#C86B2A'], ['SHOES', '#1E5BFF'], ['BOOKS', '#1E9E57'], ['TOYS', '#B0262B'], ['PHONES', '#7A3A6A'], ['BAKERY', '#E0A030']];
    for (let i = -2; i < 9; i++) for (const [fy, h] of [[0, 900], [-1000, 900], [-2000, 900]]) {
      const x = i * 620 - 200, [n, c] = shops[((i + 9) * (fy ? 2 : 1)) % shops.length];
      o += R(x, fy - h, 560, h, '#4A4258', 6) + R(x + 40, fy - h + 220, 480, h - 260, '#F6D9A0', 6) + R(x + 30, fy - h + 80, 500, 110, c, 6, 10) + Txt(x + 280, fy - h + 158, n, 62, '#FFFFFF');
      o += `<path d="M${x + 280},${fy - h + 220} L${x + 280},${fy - 40}" stroke="#4A4258" stroke-width="10"/>`;
    }
    for (const fy of [-1000, -2000]) { o += R(-3000, fy, 9000, 70, '#5A5068', 0) + R(-3000, fy - 260, 9000, 260, '#DFF0FF', 0, 0, 'opacity="0.18"') + `<path d="M-3000,${fy - 260} L6000,${fy - 260}" stroke="#C7CDD4" stroke-width="14"/>`;
      for (let x = -3000; x < 6000; x += 300) o += `<path d="M${x},${fy - 260} L${x},${fy}" stroke="#9AA3AD" stroke-width="6"/>`; }
    o += R(-3000, 0, 9000, 1200, '#8C7E70', 0) + `<path d="M-3000,2 L6000,2" stroke="${INK}" stroke-width="8"/>`;
    for (let x = -3000; x < 6000; x += 240) o += `<path d="M${x},2 L${x - 160},1200" stroke="#7C6E60" stroke-width="5"/>`;
    return o;
  }
  function escalator2d(tt, xr) {
    const ph = ((tt * SPEED) % SD + SD) % SD;
    let o = '';
    const panel = `M-260,70 L-60,70 L${f(RUN)},${f(-RISE + 70 - 60 * TAN)} L${f(RUN + 330)},${-RISE + 70} L${f(RUN + 330)},${-RISE + 420} L${f(RUN + 80)},${-RISE + 420} L260,420 L-260,420Z`;
    if (xr > 0.01) {
      o += `<g opacity="${f(xr)}"><path d="${panel}" fill="#1A2030"/>`;
      const off = 190;
      for (let k = -6; k < 42; k++) {
        const x = k * SD - ph, y = lineY(x) + off; if (x < -150 || x > RUN + 160) continue;
        o += `<g transform="translate(${f(x)} ${f(y)})"><path d="M0,0 L${SD - 6},0 L${SD - 6},-26 L0,-26Z" fill="#C9CED4" stroke="${INK}" stroke-width="5"/>`;
        for (let c = 8; c < SD - 10; c += 12) o += `<path d="M${c},0 L${c},10" stroke="#9AA1AA" stroke-width="5"/>`;
        o += `<path d="M${SD - 6},-26 L${SD - 6},10" stroke="#F2C230" stroke-width="7"/>` + Circ(14, -40, 15, '#1F4FE0', 5) + Circ(SD - 30, -34, 13, '#4FA3E8', 5) + '</g>';
      }
      o += `<path d="M-60,${off - 60} L${f(RUN)},${f(-RISE + off - 60)}" stroke="#5D636C" stroke-width="10" stroke-dasharray="20 10"/>`;
      o += `<path d="M-60,70 L${f(RUN)},${f(-RISE + 70)}" stroke="#1F4FE0" stroke-width="10"/><path d="M-60,96 L${f(RUN)},${f(-RISE + 96)}" stroke="#4FA3E8" stroke-width="10"/></g>`;
    }
    o += `<path d="${panel}" fill="#B9C0C8" stroke="${INK}" stroke-width="7" opacity="${f(1 - 0.85 * xr)}"/>`;
    if (xr < 0.99) for (let x = 0; x < RUN; x += 260) o += `<path d="M${x},${f(lineY(x) + 150)} L${x + 160},${f(lineY(x + 160) + 150)}" stroke="#D5DBE1" stroke-width="10" opacity="${f(1 - xr)}"/>`;
    for (let k = -6; k < 42; k++) {
      const x = k * SD + ph, y = lineY(x); if (x < -250 || x > RUN + 250) continue;
      const y2 = lineY(x + SD);
      o += Pth(`M${f(x)},${f(y)} L${f(x + SD)},${f(y)} L${f(x + SD)},${f(y2)} L${f(x + SD)},${f(y2 + 40)} L${f(x)},${f(y + 40)}Z`, '#C9CED4', 5);
      o += `<path d="M${f(x + 2)},${f(y)} L${f(x + 14)},${f(y)}" stroke="#F2C230" stroke-width="8"/>`;
    }
    o += R(-700, -4, 470, 16, '#9AA3AD', 5) + R(RUN + 230, -RISE - 4, 600, 16, '#9AA3AD', 5) + R(-250, -8, 40, 16, '#F2C230', 4) + R(RUN + 200, -RISE - 8, 40, 16, '#F2C230', 4);
    o += Pth(`M-200,-30 L0,-30 L${f(RUN)},${f(-RISE - 30)} L${f(RUN + 230)},${-RISE - 30} L${f(RUN + 230)},${-RISE - 260} L${f(RUN)},${f(-RISE - 260)} L0,-260 L-200,-260Z`, '#DFF0FF', 4, 'fill-opacity="0.16"');
    o += `<path d="M-230,-245 L0,-245 L${f(RUN)},${f(-RISE - 245)} L${f(RUN + 260)},${-RISE - 245}" stroke="${INK}" stroke-width="30" fill="none" stroke-linejoin="round"/><path d="M-230,-245 L0,-245 L${f(RUN)},${f(-RISE - 245)} L${f(RUN + 260)},${-RISE - 245}" stroke="#2A2C31" stroke-width="18" fill="none" stroke-linejoin="round"/>`;
    return o;
  }
  function cup(x, y, s = 1) {
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">` + Pth('M-26,-70 L26,-70 L20,10 L-20,10Z', '#F4F1EA', 5) + R(-30, -84, 60, 16, '#5A3A22', 4, 4) + R(-22, -40, 44, 26, '#C86B2A', 0) + '</g>';
  }
  const OTTO_X0 = 360;
  function ottoOnStep(tt) { const x = OTTO_X0 + tt * SPEED; return { x: x + SD / 2, y: lineY(x) }; }
  function drawOttoRide(tt, expr, extra = {}) {
    const q = ottoOnStep(tt);
    const p = Object.assign({ x: q.x, y: q.y, s: 1, dir: 1, face: 0.55, expr, blink: blinkAt(tt, 2.6), outfit: OTTO, ...standLegs(24) }, extra);
    p.armL = G.reach(p, 'L', [q.x + 40, lineY(q.x + 40) - 236]); p.handL = 'grip';
    p.armR = { x: 30, y: 118, bend: -0.2 }; p.handR = 'open';
    return G.draw(p) + G.drawHands(p);
  }
  function riders(tt) {
    let o = '';
    [[OTTO_X0 - 400, SHOP1, 'curious'], [OTTO_X0 + 500, SHOP2, 'neutral'], [OTTO_X0 - 900, SHOP3, 'deadpan']].forEach(([x0, out, ex], i) => {
      const x = x0 + tt * SPEED, y = lineY(x); if (x > RUN + 100 || x < -400) return;
      const p = { x: x + SD / 2, y, s: 1, dir: 1, face: 0.5, expr: ex, outfit: out, ...standLegs(24), blink: blinkAt(tt, 2.2 + i, i) };
      p.armL = G.reach(p, 'L', [x + 120, lineY(x + 120) - 250]); p.handL = 'grip';
      o += G.draw(p);
    });
    return o;
  }
  const mallLights = [[200, -2600, 1400, 0.7, '#FFE2A0'], [1400, -2600, 1400, 0.7, '#FFE2A0'], [2600, -2600, 1400, 0.7, '#FFE2A0'], [-800, -2600, 1200, 0.6, '#FFE2A0']];
  // the ride, ONE function for the hook (tr = t) and the payoff (tr = t − END < 0): at tr → 0 both give the same frame
  function ride(tr, xr, extraW = '') {
    const tt = tr + 6, q = ottoOnStep(tt);
    let w = mallBack() + escalator2d(tt, xr) + riders(tt);
    w += drawOttoRide(tt, 'unimpressed', { look: [0.6, -0.05] });
    if (xr > 0.3) w += label('UPSIDE DOWN', q.x + 420, q.y + 120, xr, { size: 64, color: '#E0393E', dot: [q.x + 140, q.y + 175] });
    w += extraW;
    return { world: w, cam: { cx: q.x + 120, cy: q.y - 250 + 150 * xr, z: lerp(1.05, 0.85, xr) }, lights: mallLights, bg: '#3A3346', dark: 0.28, tint: '#140E08', q };
  }
  // hook questions (open loops): three cards stack on the right
  function questions(t) {
    const QX = 1540; const qs = [['WHERE DO THE STEPS GO?', wordT('h2', 'where')], ["WHY DOESN'T IT EAT SHOES?", wordT('h2', 'why')]];
    let o = '';
    qs.forEach(([txt, t0], i) => {
      const a = win(t, t0 - 0.1, t0 + 0.15) * (1 - win(t, S('h3') - 0.2, S('h3'))); if (a <= 0) return;
      const k = 0.7 + 0.3 * sp(win(t, t0 - 0.1, t0 + 0.5), 0.8), y = 250 + i * 120, w = txt.length * 30 + 70;
      o += `<g transform="translate(${QX} ${y}) scale(${f(k)})" opacity="${f(a)}"><rect x="${-w / 2}" y="-44" width="${w}" height="88" rx="44" fill="#FFFFFF" stroke="${INK}" stroke-width="6"/><text x="0" y="16" font-family="Inter" font-weight="900" font-size="46" text-anchor="middle" fill="${INK}">${txt}</text></g>`;
    });
    return o;
  }

  // ---------------- 3D ----------------
  let E = null;
  function mount3d(canvas) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(W, HH, false);
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = THREE.SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    const s = new THREE.Scene(); s.background = new THREE.Color(0xdfe3e8);
    { const env = new THREE.Scene(); env.add(new THREE.Mesh(new THREE.BoxGeometry(100, 100, 100), new THREE.MeshBasicMaterial({ color: 0x9aa1aa, side: THREE.BackSide })));
      const lt = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })); lt.position.set(-30, 40, 20); lt.lookAt(0, 0, 0); env.add(lt);
      s.environment = new THREE.PMREMGenerator(r).fromScene(env, 0.02).texture; }
    s.add(new THREE.HemisphereLight(0xffffff, 0x8a9099, 0.6));
    const k = new THREE.DirectionalLight(0xffffff, 2.2); k.position.set(-300, 700, 600); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -700, right: 700, top: 700, bottom: -700, near: 10, far: 3000 }); s.add(k);
    const fl = new THREE.DirectionalLight(0xffffff, 0.7); fl.position.set(500, 200, 400); s.add(fl);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000), new THREE.ShadowMaterial({ opacity: 0.15 })); g.rotation.x = -Math.PI / 2; g.position.y = -140; g.receiveShadow = true; s.add(g);
    const esc = Escalator3D.build(THREE, s, { rise: 300, angle: 30 });
    const cam = new THREE.PerspectiveCamera(32, W / HH, 1, 10000);
    const mats = {}; esc.root.traverse((o) => { if (o.isMesh && o.material && o.material.color) { const h = o.material.color.getHex(); if (h === 0x1f4fe0) mats.blue = o.material; if (h === 0x4fa3e8) mats.light = o.material; if (h === 0xf2c230 && !mats.yellow) mats.yellow = o.material; } });
    const hl = new THREE.MeshStandardMaterial({ color: 0xffd21f, metalness: 0.2, roughness: 0.4, emissive: 0xffb000, emissiveIntensity: 0.6 });
    const hid = new THREE.MeshStandardMaterial({ color: 0x6fa8ff, metalness: 0.2, roughness: 0.4, emissive: 0x1e5bff, emissiveIntensity: 0.55 });
    const orig = esc.steps.map((st) => st.children.map((c) => c.material));
    const cupG = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(5, 4, 12, 24), new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.5 })); c.position.y = 6; cupG.add(c);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 5.4, 1.6, 24), new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.6 })); lid.position.y = 12.6; cupG.add(lid);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.6, 4, 24), new THREE.MeshStandardMaterial({ color: 0xc86b2a, roughness: 0.6 })); band.position.y = 6; cupG.add(band); cupG.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
    s.add(cupG);
    // skirt brushes (black bristle strips just above the steps, both sides)
    const brushM = new THREE.MeshStandardMaterial({ color: 0x1a1b1f, roughness: 0.9 });
    const brushes = new THREE.Group(); s.add(brushes);
    const seg = (x1, y1, x2, y2, z) => { const L = Math.hypot(x2 - x1, y2 - y1), m = new THREE.Mesh(new THREE.BoxGeometry(L, 6, 5), brushM); m.position.set((x1 + x2) / 2, (y1 + y2) / 2, z); m.rotation.z = Math.atan2(y2 - y1, x2 - x1); brushes.add(m); };
    for (const z of [-52, 52]) { seg(-60, 30, 20, 30, z); seg(20, 30, esc.run - 20, esc.rise + 30 - 40 * Math.tan(Math.PI / 6), z); seg(esc.run - 20, esc.rise + 30 - 40 * Math.tan(Math.PI / 6) + 20, esc.XT - 20, esc.rise + 30, z); }
    // a little toy car that rides up and jams at the comb (chapter 4)
    const toy = new THREE.Group(); {   // Otto's white sneaker (the thing that gets caught at the comb)
      const sole = new THREE.Mesh(new THREE.BoxGeometry(26, 3, 10), new THREE.MeshStandardMaterial({ color: 0xe8e8e8, roughness: 0.6 })); sole.position.y = 1.5; toy.add(sole);
      const up = new THREE.Mesh(new THREE.BoxGeometry(18, 8, 9), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })); up.position.set(-3, 7, 0); toy.add(up);
      const toe = new THREE.Mesh(new THREE.SphereGeometry(5.5, 16, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })); toe.scale.set(1.2, 0.8, 0.9); toe.position.set(8, 4, 0); toy.add(toe);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(12, 1.6, 9.4), new THREE.MeshStandardMaterial({ color: 0x1e5bff, roughness: 0.5 })); stripe.position.set(-2, 6, 0); toy.add(stripe);
      toy.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
    s.add(toy);
    const L = esc.LOOP, P = esc.PITCH;
    const findS = (pred) => { for (let q = 0; q < L; q += 0.5) if (pred(esc.at(q))) return q; return 0; };
    const sTopFlat = findS((p) => p.x > esc.XT - 70 && p.flip === 0);
    const sBottomStart = findS((p) => p.x > -60 && p.flip === 0);
    const sBottomRet = findS((p) => p.flip > 3 && p.x < esc.XB + 90);
    return { r, s, esc, cam, mats, hl, hid, orig, cupG, brushes, toy, L, P, sTopFlat, sBottomStart, sBottomRet, v: new THREE.Vector3() };
  }
  const lerpC = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  let KICKS = null;
  function kick(t) {
    if (!KICKS) KICKS = [['m1', 'truss'], ['m2', 'motor'], ['m3', 'gear'], ['m3', 'chain'], ['m5', 'upside'], ['m6', 'gear'], ['m7', 'half'], ['t1', 'why'], ['t2', 'wheels'], ['t3', 'track'], ['t4', 'flat'], ['t6', 'together'], ['t6', 'comb'], ['g2', 'grooves'], ['g3', 'comb'], ['g4', 'stops'], ['g5', 'brushes'], ['g6', 'yellow'], ['g7', 'handrail'], ['g8', 'stops']].map(([l, w]) => wordT(l, w));
    let k = 0; KICKS.forEach((k0) => { if (t > k0 - 0.05 && t < k0 + 0.7) k += Math.sin(Math.PI * clamp01((t - k0 + 0.05) / 0.75)) * Math.exp(-(t - k0) * 2); });
    return Math.min(1, k);
  }
  function camSet(c) { c = c.slice(); c[3] *= 1 - 0.09 * kick(CUR_T); camSet0(c); }
  let CUR_T = 0;
  function camSet0(c) { const a = (c[4] * Math.PI) / 180, e = (c[5] * Math.PI) / 180; E.cam.position.set(c[0] + c[3] * Math.sin(a) * Math.cos(e), c[1] + c[3] * Math.sin(e), c[2] + c[3] * Math.cos(a) * Math.cos(e)); E.cam.lookAt(c[0], c[1], c[2]); }
  const pr = (x, y, z) => { E.v.set(x, y, z).project(E.cam); return [(E.v.x * 0.5 + 0.5) * W, (-E.v.y * 0.5 + 0.5) * HH]; };
  const lab = (text, p3, bx, by, a, col) => { if (a <= 0.01) return ''; const p = pr(...p3), fs = 58, w = text.length * fs * 0.62 + 46, h = fs + 30, k = 0.75 + 0.25 * sp(a, 0.8);
    return `<g opacity="${f(clamp01(a * 2))}"><path d="M${f(bx)},${f(by)} L${f(p[0])},${f(p[1])}" stroke="${INK}" stroke-width="4"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="10" fill="${col || INK}" stroke="${INK}" stroke-width="3"/><g transform="translate(${f(bx)} ${f(by)}) scale(${f(k)})"><rect x="${f(-w / 2)}" y="${f(-h / 2)}" width="${f(w)}" height="${f(h)}" rx="14" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/><text x="0" y="${f(fs * 0.36)}" font-family="Inter" font-weight="900" font-size="${fs}" fill="${col || INK}" text-anchor="middle">${text}</text></g></g>`; };
  const big = (text, x, y, a, col, size = 110) => a <= 0.01 ? '' : `<g transform="translate(${x} ${y}) scale(${f(0.7 + 0.3 * sp(a, 0.8))})" opacity="${f(clamp01(a * 2))}"><text x="0" y="0" font-family="Inter" font-weight="900" font-size="${size}" text-anchor="middle" fill="${col}" stroke="${INK}" stroke-width="18" paint-order="stroke">${text}</text></g>`;
  const show = (t, a, b, fi = 0.25) => win(t, a - fi, a) * (1 - win(t, b - fi, b));
  function setStepMats(fn) { E.esc.steps.forEach((st, i) => { const m = fn(i, st); st.children.forEach((c, k) => { c.material = m && k <= 18 ? m : E.orig[i][k]; }); }); }
  function posD(sPos) { return sPos; }
  // ---- chapter 2: the whole machine
  function render3dMachine(t) {
    const { esc } = E;
    const tStep = S('m4'), tLoop = S('m5'), tLoopE = S('m6', 1), tHalf = S('m7');
    // followed step (index 0): waits at the bottom, then one fast lap (up, across, back underneath, round the bottom gear)
    let sPos;
    if (t < tLoop) sPos = E.sBottomStart - 50 * (tLoop - t);
    else if (t < tLoopE) {   // the lap is keyed to the words: up the front → across the top → underneath → round the bottom gear
      const K = [[tLoop, 0], [wordT('m5', 'flat'), 0.4], [wordT('m5', 'underneath'), 0.53], [S('m6'), 0.88], [wordT('m6', 'gear') + 0.3, 0.97], [tLoopE, 1]];
      let fr = 1; for (let k = 0; k < K.length - 1; k++) if (t < K[k + 1][0]) { fr = lerp(K[k][1], K[k + 1][1], (t - K[k][0]) / Math.max(0.01, K[k + 1][0] - K[k][0])); break; }
      sPos = E.sBottomStart + E.L * fr; }
    else sPos = E.sBottomStart + E.L + 50 * (t - tLoopE);
    esc.update(sPos / 50, { speed: 50 });
    E.cupG.visible = false; E.toy.visible = false; E.brushes.visible = true;
    const hidA = win(t, tHalf, tHalf + 0.3);
    // hero lap (audit): during the lap every other step turns to glass, so ONE bright step is followed all the way round
    if (!E.ghost) E.ghost = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, transparent: true, opacity: 0.16, depthWrite: false, roughness: 0.6 });
    const lap = win(t, tLoop - 0.3, tLoop) * (1 - win(t, tLoopE, tLoopE + 0.3));
    setStepMats((i, st) => (i === 0 && t > tStep - 0.1 && t < tHalf ? E.hl : (hidA > 0.5 && Math.cos(st.rotation.z) < 0.2 ? E.hid : null)));
    esc.steps.forEach((st, i) => { st.visible = lap < 0.5 || i === 0; });   // only the hero step rides the chain during the lap
    E.mats.blue.emissiveIntensity = 0; E.mats.light.emissiveIntensity = 0;
    const cWide = [esc.run / 2, esc.rise / 2 - 30, 0, 980, 8, 10], cTop = [esc.XT - 20, esc.rise - 40, -30, 620, 16, 8], cBot = [esc.XB + 40, -10, -30, 560, 10, 6];
    let c;
    if (t < S('m2')) c = lerpC([esc.run / 2, esc.rise / 2, 0, 1500, 20, 18], cWide, io(win(t, S('m1') - 0.3, S('m1') + 1.5)));
    else if (t < S('m4')) c = lerpC(cWide, cTop, io(win(t, S('m2') - 0.2, S('m2') + 0.8)));
    else if (t < S('m6')) c = lerpC(cTop, cWide, io(win(t, S('m4'), S('m4') + 1.0)));
    else if (t < S('m7')) c = lerpC(cWide, cBot, io(win(t, S('m6'), S('m6') + 0.9)));
    else c = lerpC(cBot, [esc.run / 2, esc.rise / 2 - 60, 0, 1300, 6, 2], io(win(t, S('m7') - 0.1, S('m7') + 1.0)));
    { const pz = esc.at(((sPos % E.L) + E.L) % E.L), fw = io(lap);   // the camera leans toward the hero step as it travels
      c = c.slice(); c[0] = lerp(c[0], pz.x, 0.8 * fw); c[1] = lerp(c[1], pz.y, 0.8 * fw); c[3] = lerp(c[3], 460, 0.85 * fw); }
    camSet(c); E.r.render(E.s, E.cam);
    let o = '';
    o += lab('TRUSS', [esc.run * 0.35, esc.rise * 0.35 - 60, -80], 520, 820, show(t, wordT('m1', 'truss'), S('m2')), INK);
    o += lab('MOTOR', esc.points.motor.toArray(), 1500, 260, show(t, wordT('m2', 'motor'), S('m4')), '#F08A24');
    o += lab('DRIVE GEAR', esc.points.driveGear.toArray(), 640, 220, show(t, wordT('m3', 'gear'), S('m4')), '#D7262B');
    o += lab('STEP CHAIN', [esc.run * 0.7, esc.rise * 0.7 - 20, -50], 900, 860, show(t, wordT('m3', 'chain'), S('m5')), '#1F4FE0');
    const pose = esc.at(((sPos % E.L) + E.L) % E.L);
    o += lab('THIS STEP', [pose.x - 20, pose.y + 12, 0], 960, 300, show(t, S('m4') + 0.2, wordT('m5', 'upside') - 0.1), '#C9A21A');
    o += lab('UPSIDE DOWN', [pose.x, pose.y, 0], 960, 300, show(t, wordT('m5', 'upside'), S('m6')), '#E0393E');
    o += lab('BOTTOM GEAR', esc.points.bottomGear.toArray(), 760, 260, show(t, wordT('m6', 'gear'), S('m7')), '#1F4FE0');
    o += big('HALF THE STEPS: HIDDEN', 960, 300, show(t, wordT('m7', 'half'), S('t0') + 0.5), '#FFFFFF', 84);
    return o;
  }
  // ---- chapter 3: the two tracks (follow one step up the slope, cup on it, then the top landing)
  function render3dTracks(t) {
    const { esc } = E;
    const t6 = S('t6'), tEnd = S('g1') - 0.25;
    let sPos;
    if (t < t6) sPos = E.sTopFlat - 50 * (t6 - t);
    else sPos = E.sTopFlat + 50 * (t - t6);
    esc.update(sPos / 50, { speed: 50 });
    E.toy.visible = false;
    setStepMats((i) => (i === 0 ? E.hl : null));
    const solo = t > S('t2') - 0.2 && t < S('t6') - 0.1;   // hide every other step so the one step + its two tracks read clearly
    esc.steps.forEach((st, i) => { st.visible = !solo || i === 0; });
    const pose = esc.at(((sPos % E.L) + E.L) % E.L);
    E.cupG.visible = false;
    const gb = 0.6 * bump(t, S('t2'), S('t3') + 0.6), gl = 0.6 * bump(t, S('t3') - 0.1, S('t4') + 1.5);
    E.mats.blue.emissive = new THREE.Color(0x1f4fe0); E.mats.blue.emissiveIntensity = gb + 0.4 * (t > S('t4') && t < S('t6') ? 1 : 0);
    E.mats.light.color.set(0xf08a24); E.mats.light.emissive = new THREE.Color(0xf08a24); E.mats.light.emissiveIntensity = gl;
    const fol = (dx, dy, dz, d, az, el) => [pose.x + dx, pose.y + dy, dz, d, az, el];
    let c;
    if (t < S('t2')) c = lerpC(fol(-30, 10, 0, 700, 10, 10), fol(-20, 5, -10, 420, 32, 14), io(win(t, S('t0') - 0.25, S('t2'))));
    else if (t < t6 - 0.2) c = lerpC(fol(-20, 5, -10, 420, 32, 14), fol(-30, -10, -60, 300, 2, 2), io(win(t, S('t2'), S('t2') + 1.0)));   // side-on
    else c = lerpC([esc.XT - 120, esc.rise - 20, 0, 560, 14, 12], [esc.XT - 50, esc.rise - 10, 0, 420, 24, 18], io(win(t, t6 - 0.2, t6 + 3)));
    camSet(c); E.r.render(E.s, E.cam);
    const rot = (v, ang) => [v[0] * Math.cos(ang) - v[1] * Math.sin(ang), v[0] * Math.sin(ang) + v[1] * Math.cos(ang)];
    const tw = rot([-30, -9], -pose.flip);
    let o = '';
    o += big('WHY NO TIPPING?', 960, 300, show(t, S('t1'), S('t2')), '#FFFFFF', 90);
    const lw = show(t, wordT('t2', 'wheels') - 0.1, wordT('t3', 'track') - 0.1);
    o += lab('FRONT WHEELS', [pose.x, pose.y, -52], 520, 230, lw, '#1F4FE0') + lab('BACK WHEELS', [pose.x + tw[0], pose.y + tw[1], -44], 1400, 860, lw, '#E07A10');
    const lt = show(t, wordT('t3', 'track') - 0.1, S('t4') + 0.6);
    o += lab('FRONT TRACK', [pose.x - 60, pose.y - 60 * 0.577 - 6.5, -52], 420, 820, lt, '#1F4FE0') + lab('BACK TRACK', [pose.x - 90, pose.y - 90 * 0.577 - 15.5, -44], 1480, 300, lt, '#E07A10');
    const lv = show(t, wordT('t4', 'flat') - 0.3, S('t6'));
    if (lv > 0) { const a = pr(pose.x - 90, pose.y + 12, 0), b = pr(pose.x + 50, pose.y + 12, 0); o += `<g opacity="${f(lv)}"><path d="M${f(a[0] - 120)},${f(a[1])} L${f(b[0] + 120)},${f(a[1])}" stroke="#1E9E57" stroke-width="10" stroke-dasharray="30 16"/></g>`; }
    o += lab('STAYS LEVEL', [pose.x - 22, pose.y + 26, 10], 560, 260, show(t, wordT('t4', 'flat') - 0.1, S('t6')), '#1E9E57');
    o += lab('TRACKS MEET', [esc.XT - 70, esc.rise - 14, -48], 560, 220, show(t, wordT('t6', 'together') - 0.1, tEnd), '#1F4FE0');
    o += lab('FLAT FLOOR', [esc.XT - 90, esc.rise + 14, 0], 1380, 860, show(t, wordT('t6', 'floor') - 0.1, tEnd), INK);
    o += lab('COMB', esc.points.comb.toArray(), 1460, 260, show(t, wordT('t6', 'comb') - 0.1, tEnd), '#C9A21A');
    return o;
  }
  // ---- chapter 4: grooves, comb, jam switch, brushes, yellow edges, handrail
  function render3dSafety(t) {
    const { esc } = E;
    esc.steps.forEach((st) => { st.visible = true; });
    const tJam = wordT('g4', 'jam'), tStop = wordT('g4', 'stops'), tGo = S('g5') + 0.3;
    // steps move except for the stop (comb switch trips)
    const v = 50, base = E.sTopFlat - 50 * 4;
    let tt = t; if (t > tStop) tt = tStop + Math.max(0, t - tGo);   // frozen between "stops" and "brushes"
    const sPos = base + v * (tt - S('g1'));
    esc.update(sPos / 50, { speed: 50 });
    E.cupG.visible = false;
    const yel = show(t, wordT('g6', 'yellow') - 0.1, S('g7'));
    E.mats.yellow.emissive = new THREE.Color(0xffb000); E.mats.yellow.emissiveIntensity = 0.8 * yel;
    E.mats.blue.emissiveIntensity = 0; E.mats.light.emissiveIntensity = 0;
    setStepMats(() => null);
    // the toy rides on a step toward the comb and jams there
    const toyOn = t > S('g4') - 0.4 && t < tGo + 0.3;
    E.toy.visible = toyOn;
    if (toyOn) { const pose = esc.at((((sPos + 0 * E.P) % E.L) + E.L) % E.L); const tx = Math.min(pose.x - 20, esc.XT - 34); E.toy.position.set(tx, Math.max(pose.y, esc.rise) + 11, 0); }
    const tread = esc.at(((E.sTopFlat % E.L) + E.L) % E.L);
    let c;
    const cTread = [esc.XT - 110, esc.rise - 10, 0, 230, 20, 38], cComb = [esc.XT - 25, esc.rise + 8, 0, 200, 35, 22], cSide = [esc.run * 0.75, esc.rise * 0.75, 20, 360, 30, 20], cRail = [esc.run * 0.5, esc.rise * 0.5 + 60, -40, 760, 15, 12];
    if (t < S('g3')) c = lerpC([esc.XT - 120, esc.rise, 0, 520, 15, 25], cTread, io(win(t, S('g1') - 0.25, S('g2'))));
    else if (t < S('g5')) c = lerpC(cTread, cComb, io(win(t, S('g3') - 0.1, S('g3') + 1.0)));
    else if (t < S('g6')) c = lerpC(cComb, cSide, io(win(t, S('g5') - 0.1, S('g5') + 0.9)));
    else if (t < S('g7')) c = cSide;
    else c = lerpC(cSide, cRail, io(win(t, S('g7') - 0.1, S('g7') + 1.0)));
    camSet(c); E.r.render(E.s, E.cam);
    let o = '';
    o += lab('GROOVES', [tread.x - 20, tread.y + 11, 20], 700, 220, show(t, wordT('g2', 'grooves') - 0.1, S('g4')), '#1F4FE0');
    o += lab('COMB TEETH', esc.points.comb.toArray(), 1300, 230, show(t, wordT('g3', 'comb') - 0.1, S('g4')), '#C9A21A');
    const st = show(t, tStop - 0.05, tGo);
    o += lab('SAFETY SWITCH', [esc.XT - 20, esc.rise + 10, -48], 560, 240, show(t, tJam, S('g5') - 0.1), '#D7262B');
    if (E.toy.visible) o += lab("OTTO'S SHOE", E.toy.position.toArray(), 1400, 300, show(t, S('g4') - 0.2, S('g5') - 0.1), '#D7262B');
    if (st > 0) o += `<rect x="20" y="20" width="${W - 40}" height="${HH - 40}" fill="none" stroke="#E0393E" stroke-width="18" opacity="${f(st * (0.6 + 0.4 * Math.sin(t * 14)))}"/>` + big('STOP', 960, 520, st, '#E0393E', 170);
    o += lab('SKIRT BRUSHES', [esc.run * 0.75, esc.rise * 0.75 + 32, 52], 640, 220, show(t, wordT('g5', 'brushes') - 0.1, S('g6')), INK);
    o += lab('YELLOW EDGES', [esc.run * 0.7, esc.rise * 0.7 + 12, 0], 1320, 240, yel, '#C9A21A');
    o += lab('HANDRAIL', esc.points.handrail.toArray(), 600, 220, show(t, wordT('g7', 'handrail') - 0.1, S('s1') - 0.25), INK);
    o += lab('SPEED SENSOR', esc.points.driveGear.toArray(), 1400, 260, show(t, wordT('g8', 'slips') - 0.1, S('s1') - 0.25), '#D7262B');
    const hs = show(t, wordT('g8', 'stops') - 0.05, S('s1') - 0.25);
    if (hs > 0) o += `<rect x="20" y="20" width="${W - 40}" height="${HH - 40}" fill="none" stroke="#E0393E" stroke-width="18" opacity="${f(hs * (0.6 + 0.4 * Math.sin(t * 14)))}"/>` + big('HANDRAIL TOO SLOW → STOP', 960, 840, hs, '#E0393E', 80);
    return o;
  }

  // ---------------- 2D: stand or walk (Holborn 2015) ----------------
  const PAX = [
    { tee: '#B0262B', teeD: '#8A1E22', gear: false, phones: false, hair: 'long', hairCol: '#5A3E2B' },
    { tee: '#2E8B57', teeD: '#226B43', gear: false, phones: false, hair: 'short', hairCol: '#2B2E36' },
    { tee: '#7A3A6A', teeD: '#5A2A4E', gear: false, phones: false, hair: 'short', hairCol: '#8A5A30', hat: 'beanie', hatCol: '#E0A030' },
    { tee: '#E0A030', teeD: '#B8821C', gear: false, phones: false, hair: 'long', hairCol: '#2B2E36' },
    { tee: '#3A6EA5', teeD: '#2C5580', gear: false, phones: false, hair: 'bald', hairCol: '#6A6E76' },
    { tee: '#6B6F78', teeD: '#50545C', gear: false, phones: false, hair: 'short', hairCol: '#4A3426', mustache: true },
  ];
  // one side-view tube escalator lane: steps move up (pitch 100 units ≈ 40 cm), riders either stand (one per 2 steps) or walk
  // one side-view tube escalator lane (centred at ox): steps move up; riders either stand (every other step) or walk with gaps
  function lane(t, ox, mode, label0, gaps, col) {
    const SDL = 100, sp_ = 80, ph = (t * sp_) % SDL, x0 = ox - 1150, x1 = ox + 1150, oy = 900, SL = 0.52, ly = (x) => oy - (x - x0) * SL;
    let o = Pth(`M${x0 - 250},${oy + 40} L${x1 + 250},${f(ly(x1) + 40)} L${x1 + 250},${f(ly(x1) + 300)} L${x0 - 250},${oy + 300}Z`, '#8A8F98', 6);
    for (let k = -2; k < 26; k++) { const x = x0 + k * SDL + ph; if (x > x1) continue; const y = ly(x); o += Pth(`M${f(x)},${f(y)} L${f(x + SDL)},${f(y)} L${f(x + SDL)},${f(ly(x + SDL))} L${f(x + SDL)},${f(ly(x + SDL) + 30)} L${f(x)},${f(y + 30)}Z`, '#B4BAC2', 4); }
    const ppl = [];
    if (mode === 'walk') for (let i = 0; i < 5; i++) { const x = ((t * (sp_ + 110) + i * 500) % 2500) - 1250 + ox; ppl.push({ x, walk: true, i }); }
    else for (let i = 0; i < 12; i++) { const x = ((t * sp_ + i * 208) % 2500) - 1250 + ox; ppl.push({ x, walk: false, i: i + (ox > 0 ? 3 : 0) }); }
    ppl.sort((p1, p2) => p1.x - p2.x).forEach((q) => {
      if (q.x < x0 + 30 || q.x > x1 - 80) return;
      const y = ly(q.x + 50), p = { x: q.x + 50, y, s: 0.9, dir: 1, face: 0.5, outfit: PAX[q.i % PAX.length], expr: q.walk ? 'determined' : ['neutral', 'deadpan', 'curious', 'unimpressed'][q.i % 4], blink: blinkAt(t + q.i, 2.4, q.i) };
      if (q.walk) Object.assign(p, gait(t * 190 + q.i * 50, 'walk', t, { dir: 1 })); else Object.assign(p, standLegs(22));
      o += G.draw(p);
    });
    o += `<path d="M${x0 - 250},${oy - 230} L${x1 + 250},${f(ly(x1 + 250) - 230)}" stroke="${INK}" stroke-width="26"/><path d="M${x0 - 250},${oy - 230} L${x1 + 250},${f(ly(x1 + 250) - 230)}" stroke="#2A2C31" stroke-width="14"/>`;
    if (gaps) { const ws = ppl.filter((q) => q.x > x0 + 30 && q.x < x1 - 80).sort((p1, p2) => p1.x - p2.x);
      for (let i = 0; i + 1 < ws.length; i++) { const a = ws[i].x + 150, b = ws[i + 1].x - 30; if (b - a < 150) continue; const ya = ly(a) - 470, yb = ly(b) - 470;
        o += `<g opacity="${f(gaps)}"><path d="M${f(a)},${f(ya + 40)} L${f(a)},${f(ya)} L${f(b)},${f(yb)} L${f(b)},${f(yb + 40)}" fill="none" stroke="#E0393E" stroke-width="12"/>` + Txt((a + b) / 2, (ya + yb) / 2 - 40, 'GAP', 80, '#E0393E', `text-anchor="middle" stroke="${INK}" stroke-width="6" paint-order="stroke"`) + '</g>'; } }
    o += R(ox - label0.length * 62 - 60, -1000, label0.length * 124 + 120, 260, col, 10, 36) + Txt(ox, -820, label0, 190, '#FFFFFF', 'text-anchor="middle"');
    return o;
  }
  function sceneStand(t) {
    const tH = S('s3'), tAll = S('s4'), tRes = S('s6'), tGap = S('s7'), tFill = S('s8');
    const leftStand = (t > tAll - 0.2 && t < tGap - 0.1) || t > tFill - 0.1;
    let w = R(-4000, -2600, 8000, 4600, '#E9E2CF', 0);
    for (let x = -4000; x < 4000; x += 70) w += `<path d="M${x},-2600 L${x},2000" stroke="#D6CDB4" stroke-width="4"/>`;
    for (let y = -2600; y < 2000; y += 70) w += `<path d="M-4000,${y} L4000,${y}" stroke="#D6CDB4" stroke-width="4"/>`;
    w += R(-4000, 1250, 8000, 800, '#3E3A46', 0);
    w += lane(t, -1350, leftStand ? 'stand' : 'walk', leftStand ? 'LEFT SIDE: STAND' : 'LEFT SIDE: WALK', show(t, wordT('s7', 'gaps') - 0.1, tFill), leftStand ? '#1E9E57' : '#E0A030');
    w += lane(t + 3.3, 1350, 'stand', 'RIGHT SIDE: STAND', 0, '#1E9E57');
    const cam = { cx: 0, cy: lerp(-150, -200, win(t, S('s1'), S('r1'))), z: lerp(0.36, 0.38, win(t, S('s1'), S('r1'))) };
    let ov = '';
    ov += big('LEFT SIDE vs RIGHT SIDE', 960, 520, show(t, S('s2') - 0.1, S('s3') - 0.1), '#FFFFFF', 70);
    ov += big('HOLBORN STATION, LONDON · 2015', 960, 850, show(t, tH, tRes), '#FFFFFF', 70);
    ov += big('+30% MORE PEOPLE', 960, 560, show(t, wordT('s6', '30') - 0.1, tGap), '#FFD21F', 120);
    ov += big('EVERY STEP', 960, 560, show(t, wordT('s8', 'every') - 0.05, S('r1') - 0.25), '#1E9E57', 110);
    return { world: w, cam, lights: [[0, -1800, 4200, 0.85, '#FFF2D0']], bg: '#2A2A30', dark: 0.14, tint: '#140E08', ov };
  }

  // ---------------- 2D: the giants ----------------
  const M2U = 250;   // 1 m = 250 units
  function sceneGiants(t) {
    const tHK = S('r4');
    if (t < tHK - 0.2) {
      // Moscow, Park Pobedy: 126 m at 30° (≈ 63 m deep). Ride down with Otto, then pull out to see the whole thing.
      const Lm = 126 * M2U, ang = Math.PI / 6, dx = Lm * Math.cos(ang), dy = Lm * Math.sin(ang);
      const u = clamp01((t - S('r1') + 0.25) / 18), ox = 6000 + u * dx * 0.2, oyy = (ox - 0) * Math.tan(ang) - 55;
      let w = R(-6000, -9000, 44000, 9000, '#9CC3E8', 0) + R(-6000, 0, 44000, dy + 3000, '#6B5A48', 0) + R(-6000, 0, 44000, 260, '#4C7A3A', 0);
      for (let i = 0; i < 12; i++) w += R(-5000 + i * 2400, -2200 - (i % 3) * 600, 1600, 2200 + (i % 3) * 600, ['#C9C0AA', '#B9B19E', '#D9D2C0'][i % 3], 10);
      // the tunnel + escalator
      w += Pth(`M-200,-200 L${f(dx + 200)},${f(dy - 200)} L${f(dx + 200)},${f(dy + 500)} L-200,500Z`, '#2E2A30', 10);
      w += `<path d="M0,0 L${f(dx)},${f(dy)}" stroke="#8A8F98" stroke-width="120"/>`;
      const tan = Math.tan(ang); for (let k = 0; k < 330; k++) { const x = (k / 330) * dx + ((t * 60) % (dx / 330)); const y = x * tan; w += `<path d="M${f(x)},${f(y - 2)} L${f(x + dx / 330)},${f(y - 2)} L${f(x + dx / 330)},${f(y + 36)}" stroke="#5A5F68" stroke-width="5" fill="none"/>`; }
      w += `<path d="M-200,-240 L${f(dx + 200)},${f(dy - 240)}" stroke="${INK}" stroke-width="26"/><path d="M-200,-240 L${f(dx + 200)},${f(dy - 240)}" stroke="#2A2C31" stroke-width="14"/>`;
      for (let k = 0; k < 120; k++) { const x = (k / 120) * dx, y = x * Math.tan(ang); w += `<circle cx="${f(x + 40)}" cy="${f(y - 330)}" r="22" fill="#FFE9B0" opacity="0.8"/>`; }
      w += R(dx - 400, dy, 4000, 600, '#5A5560', 10) + Txt(dx + 600, dy + 380, 'PLATFORM', 260, '#FFFFFF');
      const p = { x: ox, y: oyy, s: 1, dir: 1, face: 0.6, expr: t > wordT('r2', '740') ? 'shocked' : 'unimpressed', outfit: OTTO, ...standLegs(22), blink: blinkAt(t, 2.6) };
      p.armL = G.reach(p, 'L', [ox + 60, oyy - 230]); p.handL = 'grip';
      w += G.draw(p);
      const out = io(win(t, S('r2') - 0.2, S('r2') + 2.2));
      const z = lerp(1.0, 1920 / (dx + 9000), out);
      const cam = { cx: lerp(ox + 60, dx / 2 - 2500, out), cy: lerp(oyy - 200, dy / 2 - 3200, out), z };
      let ov = big('MOSCOW · PARK POBEDY', 960, 250, show(t, wordT('r2', 'moscow') - 0.1, tHK - 0.2), '#FFFFFF', 80);
      ov += big('126 m', 1250, 470, show(t, wordT('r2', '126') - 0.1, tHK - 0.2), '#FFD21F', 120) + big('740 STEPS', 1300, 620, show(t, wordT('r2', '740') - 0.1, tHK - 0.2), '#FFD21F', 110);
      ov += big('≈ 3 MINUTES', 1300, 770, show(t, wordT('r3', 'three') - 0.1, tHK - 0.2), '#FFFFFF', 100);
      const ca = show(t, wordT('r3', 'three') - 0.1, tHK - 0.2); if (ca > 0) { const hand = (t - wordT('r3', 'three')) * 4; ov += `<g transform="translate(1680 520) scale(${f(0.7 + 0.3 * sp(ca, 0.8))})" opacity="${f(ca)}"><circle r="90" fill="#FFFFFF" stroke="${INK}" stroke-width="10"/><path d="M0,0 L${f(70 * Math.sin(hand))},${f(-70 * Math.cos(hand))}" stroke="#E0393E" stroke-width="10" stroke-linecap="round"/><circle r="10" fill="${INK}"/></g>`; }
      if (out > 0.6) { const sx = (ox - cam.cx) * z + W / 2, sy = (oyy - 150 - cam.cy) * z + HH / 2; ov += label('OTTO', sx, sy - 70, win(out, 0.6, 0.9), { size: 36, dot: [sx, sy], color: '#1E5BFF' }); }
      return { world: w, cam, lights: [[dx / 2, -6000, 30000, 0.9, '#FFF2D0']], bg: '#9CC3E8', dark: 0.08, tint: '#140E08', ov };
    }
    // Hong Kong Central–Mid-Levels: a chain of covered escalators climbing the hill, downhill mornings, uphill later
    const tUp = wordT('r5', 'uphill');
    let w = R(-3000, -3000, 9000, 4000, '#BFD9F0', 0);
    w += Pth('M-3000,900 C-1500,700 -200,-200 800,-600 C1800,-1000 2600,-1500 4000,-1700 L6000,-1700 L6000,1200 L-3000,1200Z', '#5F8A4E', 10);
    for (let i = 0; i < 16; i++) { const x = -2600 + i * 420, y = -600 - i * 70 + (i % 2) * 60; w += R(x, y - 1300 - (i % 4) * 300, 300, 1400 + (i % 4) * 300, ['#E6E0D2', '#CFC8BA', '#D9D2C0', '#BDB6A8'][i % 4], 7); for (let k = 0; k < 6; k++) w += R(x + 40, y - 1220 - (i % 4) * 300 + k * 180, 220, 70, '#9FC3E6', 3); }
    const pts = [[-2400, 700], [-1500, 420], [-700, 60], [100, -330], [900, -640], [1700, -960], [2500, -1290], [3300, -1560]];
    for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]]; w += `<path d="M${a[0]},${a[1]} L${b[0] - 120},${b[1] + 40}" stroke="${INK}" stroke-width="150" stroke-linecap="round"/><path d="M${a[0]},${a[1]} L${b[0] - 120},${b[1] + 40}" stroke="#C9CED4" stroke-width="126" stroke-linecap="round"/>` + Pth(`M${a[0] - 20},${a[1] - 120} L${b[0] - 100},${b[1] - 80} L${b[0] - 100},${b[1] - 40} L${a[0] - 20},${a[1] - 80}Z`, '#2E8B57', 5); }
    const dirUp = t > tUp - 0.15, a = win(t, tHK, tHK + 0.4);
    for (let i = 0; i < 12; i++) { const u = ((t * 0.25 + i / 12) % 1), uu = dirUp ? u : 1 - u, k = Math.min(pts.length - 2, Math.floor(uu * (pts.length - 1))), fr = uu * (pts.length - 1) - k, x = lerp(pts[k][0], pts[k + 1][0], fr), y = lerp(pts[k][1], pts[k + 1][1], fr) - 120;
      w += `<g transform="translate(${f(x)} ${f(y)}) rotate(${dirUp ? -20 : 160}) scale(2.2)" opacity="${f(a)}">` + Pth('M-50,-22 L20,-22 L20,-50 L70,0 L20,50 L20,22 L-50,22Z', dirUp ? '#1E9E57' : '#E0A030', 6) + '</g>'; }
    // the sun moves: morning (low, left) → day (high)
    const sunU = win(t, tUp - 0.4, tUp + 0.6);
    w += Circ(lerp(-2600, 600, sunU), lerp(-900, -2600, sunU), 180, '#FFD21F', 8);
    const cam = { cx: 400, cy: -500, z: lerp(0.26, 0.29, win(t, tHK, S('x1'))) };
    let ov = big('HONG KONG', 960, 250, show(t, wordT('r4', 'hong') - 0.1, S('x1') - 0.25), '#FFFFFF', 90) + big('800+ m', 1500, 420, show(t, wordT('r4', '800') - 0.1, S('x1') - 0.25), '#FFD21F', 110);
    ov += big('MORNING: DOWN', 960, 820, show(t, wordT('r5', 'downhill') - 0.1, tUp - 0.15), '#E0A030', 90) + big('REST OF THE DAY: UP', 960, 820, show(t, tUp - 0.1, S('x1') - 0.25), '#1E9E57', 90);
    return { world: w, cam, lights: [[400, -2600, 5000, 0.9, '#FFF2D0']], bg: '#BFD9F0', dark: 0.06, tint: '#140E08', ov };
  }

  // ---------------- 2D: the first escalators (history) ----------------
  const VIC = { tee: '#E9E2D0', teeD: '#C9C0AA', gear: false, phones: false, hair: 'short', hairCol: '#5A3E2B', coat: '#2C3445', hat: 'tophat', cravat: true };
  const LADY = { tee: '#7A3A6A', teeD: '#5A2A4E', gear: false, phones: false, hair: 'long', hairCol: '#4A3426', gown: '#7A3A6A' };
  const STAFF = { tee: '#E9E2D0', teeD: '#C9C0AA', gear: false, phones: false, hair: 'short', hairCol: '#2B2E36', coat: '#1D2A44', cravat: true, mustache: true };
  const OTTO_VIC = { gear: false, phones: true, coat: '#4A3B2C', hat: 'tophat', cravat: true };
  function sceneHistory(t) {
    const tH = S('x7'), tS = S('x7');
    if (t < tH - 0.2) {
      // Coney Island 1896: Reno's inclined elevator, a moving ramp of slats (no steps), riders leaning in
      const ang = 25 * Math.PI / 180, Lr = 2600, dx = Lr * Math.cos(ang), dy = Lr * Math.sin(ang), ly = (x) => -x * Math.tan(ang);
      let w = R(-3000, -4000, 9000, 4000, '#F2C9A0', 0) + R(-3000, 0, 9000, 1500, '#E2C78E', 0);
      w += Circ(3600, -2300, 1400, 'none', 26) ; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6 + t * 0.15; w += `<path d="M3600,-2300 L${f(3600 + 1400 * Math.cos(a))},${f(-2300 + 1400 * Math.sin(a))}" stroke="${INK}" stroke-width="10"/>` + R(3600 + 1400 * Math.cos(a) - 70, -2300 + 1400 * Math.sin(a) - 60, 140, 120, ['#B0262B', '#1E5BFF', '#E0A030'][k % 3], 6, 10); }
      w += R(-3000, -380, 9000, 380, '#5DA9D6', 0, 0, 'opacity="0.0"');
      w += Pth(`M-100,40 L${f(dx)},${f(-dy + 40)} L${f(dx)},${f(-dy + 260)} L-100,260Z`, '#8C6A44', 8);
      const ph = (t * 90) % 60;
      for (let k = -2; k < Lr / 60 + 2; k++) { const s_ = k * 60 + ph; if (s_ < 0 || s_ > Lr) continue; const x = s_ * Math.cos(ang), y = ly(x); w += `<path d="M${f(x)},${f(y)} L${f(x + 46 * Math.cos(ang))},${f(y - 46 * Math.sin(ang))}" stroke="#5A3E22" stroke-width="16" stroke-linecap="round"/>`; }
      w += R(dx - 40, -dy - 20, 900, 60, '#8C6A44', 8) + R(-900, -20, 820, 60, '#8C6A44', 8);
      w += `<path d="M-100,-230 L${f(dx)},${f(-dy - 230)}" stroke="${INK}" stroke-width="18"/>`;
      [[300, VIC, 'worried'], [900, LADY, 'shocked'], [1500, VIC, 'curious']].forEach(([s0, out, ex], i) => { const s_ = (s0 + t * 90) % Lr, x = s_ * Math.cos(ang), y = ly(x);
        const p = { x: x + 40, y, s: 1, dir: 1, face: 0.5, expr: ex, outfit: out, lean: 0.18, legL: { x: -30, y: 150, bend: 0.2 }, legR: { x: 40, y: 140, bend: -0.2 }, blink: blinkAt(t + i, 2.3, i) };
        p.armL = G.reach(p, 'L', [x + 80, ly(x + 80) - 215]); p.handL = 'grip'; w += G.draw(p); });
      // the crowd waiting at the bottom
      for (let i = 0; i < 6; i++) { const p = { x: -1500 + i * 160, y: 0, s: 1, dir: 1, face: 0.45, expr: ['curious', 'neutral', 'surprised'][i % 3], outfit: [VIC, LADY][i % 2], ...standLegs(24), blink: blinkAt(t, 2 + i * 0.3, i) }; w += G.draw(p); }
      const cam = { cx: lerp(600, 800, win(t, S('x1'), tH)), cy: -900, z: lerp(0.5, 0.44, win(t, S('x2'), tH)) };
      let ov = big('CONEY ISLAND · 1896', 960, 250, show(t, wordT('x2', '1896') - 0.1, tH - 0.2), '#FFFFFF', 80) + big("JESSE RENO'S MOVING RAMP", 960, 370, show(t, wordT('x2', 'jesse') - 0.1, S('x4')), '#FFD21F', 64);
      ov += label('SLATS, NOT STEPS', 1500, 520, show(t, S('x3') - 0.1, S('x4')), { size: 44 });
      return { world: w, cam, lights: [[800, -2400, 4000, 0.9, '#FFE2B0']], bg: '#F2C9A0', dark: 0.06, tint: '#140E08', ov };
    }
    // Charles Seeberger: flat steps + a name (scala + elevator) → first prize, Paris 1900
    let w = R(-2000, -2600, 6000, 3400, '#2E3A5C', 0);
    const tName = wordT('x7', 'name'), tParis = S('x9');
    // a little stepped escalator model on a plinth + Seeberger beside it
    w += R(-200, -60, 1300, 60, '#8A6A4A', 6) + R(-200, 0, 1300, 700, '#6A4E36', 6);
    w += Pth('M-120,-60 L900,-650 L1000,-650 L1000,-560 L-20,-60Z', '#8A8F98', 6);
    for (let k = 0; k < 6; k++) w += Pth(`M${-80 + k * 160},${-60 - k * 92} l160,0 l0,-92 l-160,0Z`, k % 2 ? '#C9CED4' : '#B4BAC2', 5);
    w += `<path d="M-140,-260 L960,-880" stroke="${INK}" stroke-width="22"/><path d="M-140,-260 L960,-880" stroke="#2A2C31" stroke-width="12"/>`;
    const pz = { x: -560, y: 0, s: 1, dir: 1, face: 0.5, expr: t > tParis ? 'proud' : 'confident', outfit: { tee: '#E9E2D0', teeD: '#C9C0AA', gear: false, phones: false, hair: 'short', hairCol: '#6A6E76', mustache: true, coat: '#3B3026', cravat: true }, ...standLegs(24), blink: blinkAt(t, 2.6, 2) };
    pz.armR = G.reach(pz, 'R', [-330, -260]); pz.handR = 'point';
    w += G.draw(pz);
    if (t > tParis - 0.1) { const a = sp(win(t, tParis, tParis + 0.6), 0.8); w += `<g transform="translate(${-560 + 30} -240) scale(${f(a)})">` + Pth('M-30,0 L-50,90 L-20,70 L0,100 L10,0Z', '#1E5BFF', 4) + Pth('M30,0 L50,90 L20,70 L0,100 L-10,0Z', '#B0262B', 4) + Circ(0, 0, 50, '#FFD21F', 6) + Txt(0, 16, '1st', 40, INK, 'text-anchor="middle"') + '</g>'; }
    const cam = { cx: 300, cy: -420, z: 0.95 };
    const a1 = win(t, wordT('x8', 'scala') - 0.1, wordT('x8', 'scala') + 0.2), a2 = win(t, wordT('x8', 'elevator') - 0.1, wordT('x8', 'elevator') + 0.2), merge = io(win(t, S('x9') + 0.5, S('x9') + 1.1 + 0.1));
    let ov = label('CHARLES SEEBERGER', 520, 240, show(t, wordT('x7', 'charles') - 0.1, S('p1') - 0.3), { size: 44 });
    ov += big('FLAT STEPS', 1300, 300, show(t, wordT('x7', 'flat') - 0.1, tName + 0.3), '#FFFFFF', 90);
    if (merge < 0.5) ov += `<g opacity="${f(1 - 2 * merge)}">` + big('SCALA', 680, 600, a1, '#FFD21F', 120) + big('+', 960, 600, a1 * a2, '#FFFFFF', 120) + big('ELEVATOR', 1350, 600, a2, '#FFFFFF', 120) + '</g>';
    ov += big('ESCALATOR', 1300, 600, win(merge, 0.5, 1), '#FFD21F', 150) + big('1st PRIZE · PARIS 1900', 1300, 860, show(t, wordT('x9', 'first') - 0.1, S('p1') - 0.3), '#FFFFFF', 76);
    return { world: w, cam, lights: [[300, -1500, 2200, 0.85, '#FFE2B0']], bg: '#2E3A5C', dark: 0.22, tint: '#140E08', ov };
  }

  // ---------------- Otto's reaction bubble (owner: more personality/engagement; Otto reacts to the big facts) ----------------
  let REACT = null;
  function reaction(t) {
    if (!REACT) REACT = [['m5', 'upside', 'shocked'], ['m7', 'half', 'suspicious'], ['t1', 'why', 'curious'], ['g4', 'stops', 'surprised'], ['s1', 'wrong', 'suspicious'], ['s6', '30', 'shocked'], ['r4', 'hong', 'curious'], ['x1', 'scarier', 'worried'], ['x4', '75', 'surprised']].map(([l, w, e]) => [wordT(l, w), e]);
    const r = REACT.find(([t0]) => t > t0 - 0.1 && t < t0 + 1.8); if (!r) return '';
    const [t0, expr] = r, k = sp(win(t, t0 - 0.1, t0 + 0.3), 0.7) * (1 - io(win(t, t0 + 1.45, t0 + 1.8))); if (k <= 0.01) return '';
    const p = { x: 0, y: 0, s: 1, dir: 1, face: 0.35, expr, blink: 0, look: [0.4, -0.1], outfit: OTTO, ...standLegs(24), headTilt: 0.05 * Math.sin(t * 9) };
    return `<g transform="translate(190 770) scale(${f(k)})"><clipPath id="rcClip"><circle r="130"/></clipPath><circle r="130" fill="#FFD21F"/>`
      + `<g clip-path="url(#rcClip)"><g transform="scale(1.7) translate(0 345)">${G.draw(p)}</g></g><circle r="130" fill="none" stroke="${INK}" stroke-width="9"/></g>`;
  }

  // ---------------- captions (16:9, ≤ 3 words) + chapter tag ----------------
  const chunks = []; { let cur = []; WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (/[.,?!:;]$/.test(w.t) || cur.length >= 3 || !n || n.line !== w.line || (n.s - w.e) > 0.35) { chunks.push(cur); cur = []; } }); }
  function captions(t) {
    const c = chunks.find((ch, i) => t >= ch[0].s - 0.05 && t < (chunks[i + 1] ? Math.min(chunks[i + 1][0].s - 0.05, ch[ch.length - 1].e + 0.6) : ch[ch.length - 1].e + 0.6));
    if (!c) return '';
    const Y = 1000, pop = 0.9 + 0.1 * sp(win(t, c[0].s - 0.05, c[0].s + 0.3), 0.9);
    let o = `<g transform="translate(960 ${Y - 25}) scale(${f(pop)}) translate(-960 ${-(Y - 25)})"><text x="960" y="${Y}" font-family="Inter" font-weight="900" font-size="74" text-anchor="middle" stroke="#121317" stroke-width="16" stroke-linejoin="round" paint-order="stroke">`;
    c.forEach((w, i) => { const a = win(t, w.s - 0.06, w.s + 0.04); o += `<tspan fill="${w.y ? '#FFD21F' : '#FFFFFF'}" fill-opacity="${f(0.62 + 0.38 * a)}">${(i ? ' ' : '') + w.t.replace(/&/g, '&amp;')}</tspan>`; });
    return o + '</text></g>';
  }

  const svg = document.getElementById('s'), cv = document.getElementById('c');
  window.renderAt = function (t) {
    const sh = SHOTS.find((x) => t >= x[1] && t < x[2]) || SHOTS[SHOTS.length - 1];
    let o = '';
    CUR_T = t;
    if (sh[0] === 'machine' || sh[0] === 'tracks' || sh[0] === 'safety') {
      if (!E) E = mount3d(cv);
      cv.style.display = 'block';
      o += sh[0] === 'machine' ? render3dMachine(t) : sh[0] === 'tracks' ? render3dTracks(t) : render3dSafety(t);
      if (window.CLEAN) o = '';
    } else {
      cv.style.display = 'none';
      let Sx;
      if (sh[0] === 'hook') {
        const dive = win(t, S('h3'), S('m1') - 0.3);
        const xr = Math.max(io(win(t, 0.2, 0.6)) * (1 - io(win(t, S('h2') + 0.6, S('h2') + 1.2))), io(dive * 2));
        Sx = ride(t, xr);
        const ot = win(t, wordT('h2', 'otto') - 0.1, wordT('h2', 'otto') + 0.15) * (1 - win(t, S('h3') - 0.3, S('h3')));
        if (ot > 0) Sx.world += label('OTTO', Sx.q.x - 230, Sx.q.y - 470, ot, { size: 48, color: '#1E5BFF', dot: [Sx.q.x - 40, Sx.q.y - 400] });
        if (dive > 0) Sx.cam = { cx: lerp(Sx.cam.cx, Sx.q.x - 40, io(dive)), cy: lerp(Sx.cam.cy, Sx.q.y + 170, io(dive)), z: Sx.cam.z * Math.pow(6, dive * dive) };
      } else if (sh[0] === 'payoff') {
        const xr = win(t, S('p1') - 0.3, S('p1') + 0.4) * (1 - io(win(t, ELOOP - 1.6, ELOOP - 0.4)));
        Sx = ride(Math.min(0, t - ELOOP), xr);
        const st = sp(win(t, ELOOP - 0.15, ELOOP + 0.25), 0.7);
        if (st > 0.01) { const p = { x: 0, y: 0, s: 1, dir: 1, face: 0.02, expr: 'unimpressed', blink: 0, look: [0, 0], outfit: OTTO, ...standLegs(24) };
          Sx.ov = (Sx.ov || '') + `<rect width="${W}" height="${HH}" fill="#000" opacity="${f(0.35 * st)}"/><g transform="translate(960 540) scale(${f(2.2 * st)})"><clipPath id="stClip"><circle r="130"/></clipPath><circle r="130" fill="#FFD21F"/><g clip-path="url(#stClip)"><g transform="scale(1.7) translate(0 345)">${G.draw(p)}</g></g><circle r="130" fill="none" stroke="${INK}" stroke-width="9"/></g>`; }
      } else if (sh[0] === 'stand') Sx = sceneStand(t);
      else if (sh[0] === 'giants') Sx = sceneGiants(t);
      else Sx = sceneHistory(t);
      o += view(Sx.world, Sx.cam, W, HH, Sx.bg) + lighting(Sx.lights, Sx.cam, W, HH, Sx.dark, Sx.tint);
      if (Sx.ov && !window.CLEAN) o += Sx.ov;
      if (sh[0] === 'hook' && !window.CLEAN) { o += questions(t); const fl = win(t, S('m1') - 0.5, S('m1') - 0.3); if (fl > 0) o += `<rect width="${W}" height="${HH}" fill="#FFFFFF" opacity="${f(fl)}"/>`; }
    }
    // white flash on every cut into/out of a chapter
    const k = SHOTS.indexOf(sh), fin = k > 0 ? 1 - win(t, sh[1], sh[1] + 0.18) : 0; if (fin > 0) o += `<rect width="${W}" height="${HH}" fill="#FFFFFF" opacity="${f(0.55 * fin)}"/>`;
    if (sh[3] && !window.CLEAN) { const first = SHOTS.find((s) => s[3] === sh[3]); o += H.tag(sh[3], win(t, first[1] + 0.15, first[1] + 0.5), W); }
    if (!window.CLEAN && ['machine', 'tracks', 'safety', 'stand', 'history'].includes(sh[0]) || (sh[0] === 'giants' && t > S('r4') - 0.3)) o += reaction(t);
    if (!window.NOCAP) o += captions(t);
    svg.innerHTML = o;
  };
})();
