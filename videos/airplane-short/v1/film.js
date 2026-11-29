/* Airplane Short v5 (1080×1920): "35,000 feet up, the plane suddenly drops" → smooth again → "how is it even staying up?"
 * → 3D wing slice with real airflow (downwash, lift, low/high pressure, turbulence) → Otto calm and smug… "Until," → loop.
 * window.renderAt(t). 2D cabin = Guide2D + History2D helpers; 3D = Three.js wing section (NACA 4412, 6° nose-up). */
(function () {
  const T = window.LL_LINES, WORDS = window.LL_WORDS, H = window.History2D, G = window.Guide2D;
  const { f, clamp01, win, lerp, io, sp, bump, noise, blinkAt } = H.util;
  const { R, Pth, Circ, Txt, view, lighting, label } = H;
  const INK = '#121317', W = 1080, HH = 1920;
  const S = (id, k = 0) => T[id][k];
  const wordT = (id, txt) => { const w = WORDS.find((q) => q.line === id && q.t.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(txt)); return w ? w.s : T[id][0]; };
  const END = S('a10b', 1) + 0.04;      // "Until," runs straight into "35,000 feet up…" (loop)
  const T3 = S('a4') - 0.06, T3E = S('a10') - 0.1;
  const SHOTS = [['cabin', 0, T3], ['wing', T3, T3E], ['ending', T3E, END]];
  const OTTO = { gear: true };
  const PAX = { tee: '#7A3A6A', teeD: '#5A2A4E', gear: false, phones: false, hair: 'long', hairCol: '#5A3E2B' };

  // ---------------- 2D cabin (floor y = 0; 1 m ≈ 250 units; Otto ≈ 430) ----------------
  const WX = 205, WY = -335;            // window centre (beside Otto's head)
  function windowView(t, amp) {         // outside: night sky, the wing with its blinking light, flexing in the bumps
    const flex = 26 * amp * Math.sin(t * 17) + 6 * Math.sin(t * 1.3);
    let o = `<defs><clipPath id="wclip"><rect x="${WX - 48}" y="${WY - 72}" width="96" height="144" rx="44"/></clipPath>`
      + `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1430"/><stop offset="1" stop-color="#2B4170"/></linearGradient></defs>`;
    o += `<g clip-path="url(#wclip)"><rect x="${WX - 60}" y="${WY - 90}" width="120" height="180" fill="url(#sky)"/>`;
    for (let i = 0; i < 7; i++) o += `<circle cx="${f(WX - 40 + ((i * 37) % 80))}" cy="${f(WY - 60 + ((i * 53) % 60))}" r="1.6" fill="#FFFFFF" opacity="0.8"/>`;
    o += `<path d="M${WX - 70},${WY + 52} L${WX + 70},${f(WY + 12 - flex)} L${WX + 70},${f(WY + 26 - flex)} L${WX - 70},${WY + 80}Z" fill="#9AA3B0" stroke="${INK}" stroke-width="3"/>`;
    const blink = (Math.floor(t * 1.2) % 2 === 0 && (t * 1.2) % 1 < 0.15) ? 1 : 0.25;
    o += `<circle cx="${WX + 40}" cy="${f(WY + 18 - flex * 0.8)}" r="4" fill="#FF4040" opacity="${blink}"/></g>`;
    o += `<rect x="${WX - 48}" y="${WY - 72}" width="96" height="144" rx="44" fill="none" stroke="#C9CDD3" stroke-width="12"/>`
      + `<rect x="${WX - 48}" y="${WY - 72}" width="96" height="144" rx="44" fill="none" stroke="${INK}" stroke-width="4"/>`
      + `<rect x="${WX - 62}" y="${WY - 88}" width="124" height="176" rx="56" fill="none" stroke="${INK}" stroke-width="4"/>`;
    return o;
  }
  function cup(x, y, s = 1) {
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">` + Pth('M-22,-30 L22,-30 L16,24 L-16,24Z', '#F4F1EA', 5) + R(-24, -36, 48, 10, '#5A3A22', 4, 3) + R(-20, -14, 40, 16, '#C86B2A', 0) + '</g>';
  }
  // coffee jumping out of the cup in the drop (rises, hangs, falls back in, a couple of drops land on the tray)
  function coffee(x, y, tr) {
    if (tr < 0.05 || tr > 1.9) return '';
    const u = tr - 0.05, h = u < 0.7 ? 150 * Math.sin((u / 0.7) * Math.PI / 2) : 150 * Math.max(0, 1 - Math.pow((u - 0.7) / 1.0, 2));
    if (h < 4) return '';
    const st = Math.min(1, h / 60);
    let o = Pth(`M${f(x - 14)},${f(y - h + 10)} C${f(x - 20)},${f(y - h - 20)} ${f(x + 20)},${f(y - h - 24)} ${f(x + 14)},${f(y - h + 8)} C${f(x + 8)},${f(y - h + 30 * st)} ${f(x - 8)},${f(y - h + 30 * st)} ${f(x - 14)},${f(y - h + 10)}Z`, '#6B3A1E', 4);
    o += Circ(x + 22, y - h * 0.8, 7, '#6B3A1E', 3) + Circ(x - 26, y - h * 0.6, 5, '#6B3A1E', 3);
    return o;
  }
  function cabinSet(t, amp) {
    let o = R(-1400, -1300, 2800, 1300, '#B9B2A6', 0);                                       // cabin wall
    o += R(-1400, -1300, 2800, 520, '#D9D4CB', 0) + Pth('M-1400,-780 L1400,-780 L1400,-610 L-1400,-560Z', '#E8E4DC', 6);   // overhead bins
    o += R(-1400, -560, 2800, 16, '#8F887C', 0);
    for (let x = -1300; x < 1400; x += 380) o += R(x, -730, 300, 6, '#BFB8AC', 0);         // bin lids
    // seat-belt sign on the panel under the bins
    const sb = t >= 0 ? win(t, 0.3, 0.35) : 0;
    o += R(40, -560, 160, 54, '#3A3A40', 4, 10) + Circ(85, -533, 14, sb > 0.5 ? '#FFE27A' : '#6A6A70', 3) + R(120, -545, 54, 22, sb > 0.5 ? '#FFE27A' : '#6A6A70', 3, 6);
    o += R(-1400, -30, 2800, 60, '#5A5560', 0) + R(-1400, 0, 2800, 400, '#3E3A46', 0);      // floor (carpet)
    o += windowView(t, amp);
    // the seat in front (we see its back + tray table)
    o += Pth('M372,-470 C410,-480 440,-455 440,-410 L440,-150 L372,-150Z', '#2B3F73', 6) + R(364, -330, 22, 110, '#C9CDD3', 5, 6);
    o += R(372, -150, 110, 30, '#22335E', 6, 6) + R(400, -120, 22, 120, '#555A66', 5, 0);
    return o;
  }
  function seatBack() { return Pth('M-150,-470 C-150,-505 -66,-505 -66,-470 L-46,-150 L-170,-150Z', '#2B3F73', 6) + R(-146, -478, 86, 62, '#EDEDED', 5, 18) + R(-180, -135, 270, 46, '#2B3F73', 6, 14) + R(-150, -89, 30, 89, '#555A66', 5, 0); }
  function armrest() { return R(-40, -222, 150, 24, '#22335E', 6, 12) + R(60, -222, 22, 70, '#22335E', 6, 6); }
  // the shake: strong for the drop, gone by "smooth again"
  const shakeAmp = (tr) => (tr < 0 ? 0.35 * win(tr, S('a10b') - END, -0.05) * (1 - win(tr, -0.05, 0)) : win(tr, 0, 0.08) * (1 - io(win(tr, 1.7, 2.6))));
  function cabin(tr, phase) {   // tr = time from the drop (≥ 0 at the start; < 0 in the ending → frame END = frame 0)
    const amp = shakeAmp(tr);
    let expr = 'smug', face = 0.45, look = [0.3, 0], headTilt = 0;
    if (tr >= 0) {
      if (tr < 2.6) { expr = 'shocked'; look = [0.1, -0.5]; }   // reviewers read 'panic' as a grin
      else if (tr < S('a3') - 0.1) { expr = 'shocked'; look = [0.6, 0]; }
      else { expr = 'suspicious'; face = 0.75; look = [0.9, -0.4]; headTilt = -0.06; }
    } else if (tr > S('a10b') - END) { expr = 'worried'; look = [0.2, -0.5]; face = 0.5; }
    const ox = 20 + 6 * amp * noise(tr * 9, 3), oy = -2 + 10 * amp * noise(tr * 11, 5);
    const p = { x: ox, y: oy, s: 1, dir: 1, face, expr, look, headTilt, blink: tr >= 0 && tr < 2.6 ? 0 : blinkAt(tr + 50, 2.7), outfit: OTTO,
      sit: 0.45, ...(window.LEGS || { legL: { x: 100, y: 150, bend: -0.35 }, legR: { x: 135, y: 150, bend: -0.35 } }), lean: -0.05 - 0.08 * amp, bob: 8 * amp * noise(tr * 13, 9) };
    // right hand: the coffee; sip in the ending
    const sip = phase === 'end' ? bump(tr, S('a10') - END + 0.5, S('a10') - END + 1.7) : 0;
    const cupAt = [ox + 128 - 40 * sip + 10 * amp * noise(tr * 15, 2), oy - 262 - 95 * sip];
    p.armR = G.reach(p, 'R', [cupAt[0] - 2, cupAt[1] - 4]); p.handR = 'grip';
    p.armL = G.reach(p, 'L', [ox + 70, -226]); p.handL = 'grip';                          // gripping the armrest
    let w = cabinSet(tr, amp) + seatBack();
    w += G.draw(p) + cup(cupAt[0], cupAt[1] + 28, 0.9) + coffee(cupAt[0], cupAt[1] - 8, tr >= 0 ? tr : -1) + armrest() + G.drawHands(p);
    const cam = { cx: 150 + 40 * amp * noise(tr * 23, 1), cy: -250 + 50 * amp * noise(tr * 19, 4), z: 1.85 };
    return { world: w, cam, amp };
  }
  function sceneOpen(t) {
    const C = cabin(t, 'open');
    // push into the window on "How is it even staying up?"
    const push = io(win(t, S('a3c') - 0.2, T3));
    C.cam = { cx: lerp(C.cam.cx, WX, push), cy: lerp(C.cam.cy, WY, push), z: C.cam.z * Math.pow(9, push * push) };
    return C;
  }
  function sceneEnd(t) { return cabin(t - END, 'end'); }
  function overlays2d(t, C, open) {
    let o = '';
    if (open) { const ot = win(t, 0.25, 0.45) * (1 - win(t, 2.3, 2.6)); if (ot > 0) o += label('OTTO', 230, 520, ot, { size: 48, color: '#1E5BFF', dot: [300, 700] }); }
    if (C.amp > 0.02) o += `<rect width="${W}" height="${HH}" fill="#000" opacity="${f(0.25 * C.amp * (noise(t * 30, 7) > 0.2 ? 1 : 0.2))}"/>`;   // lights flicker
    if (open) {
      const a = win(t, wordT('a3b', '400') - 0.1, wordT('a3b', '400') + 0.05) * (1 - win(t, S('a3c') + 0.2, S('a3c') + 0.4));
      if (a > 0) { const k = 0.7 + 0.3 * sp(win(t, wordT('a3b', '400') - 0.1, wordT('a3b', '400') + 0.4), 0.8);
        o += `<g transform="translate(540 560) scale(${f(k)}) rotate(-4)" opacity="${f(a)}"><text x="0" y="0" font-family="Inter" font-weight="900" font-size="190" text-anchor="middle" fill="#FFD21F" stroke="${INK}" stroke-width="22" paint-order="stroke">400 TONS</text></g>`; }
      const fl = win(t, T3 - 0.18, T3); if (fl > 0) o += `<rect width="${W}" height="${HH}" fill="#FFFFFF" opacity="${f(fl)}"/>`;
    } else {
      const fl = 1 - win(t, T3E, T3E + 0.18); if (fl > 0) o += `<rect width="${W}" height="${HH}" fill="#FFFFFF" opacity="${f(fl)}"/>`;
    }
    return o;
  }

  // ---------------- 3D: the wing slice + airflow ----------------
  const C = 420, AOA = 6 * Math.PI / 180, SPAN = 110;
  function naca(xn) {   // NACA 4412: camber yc, slope, half-thickness yt (chord = 1)
    const m = 0.04, p = 0.4, t = 0.12;
    const yt = 5 * t * (0.2969 * Math.sqrt(xn) - 0.126 * xn - 0.3516 * xn * xn + 0.2843 * xn ** 3 - 0.1036 * xn ** 4);
    const yc = xn < p ? m / (p * p) * (2 * p * xn - xn * xn) : m / ((1 - p) ** 2) * (1 - 2 * p + 2 * p * xn - xn * xn);
    return { yc, yt };
  }
  const rot = (x, y) => [x * Math.cos(AOA) + y * Math.sin(AOA), -x * Math.sin(AOA) + y * Math.cos(AOA)];   // nose up
  const N = 80, UP = [], LO = [], CAM = [];
  for (let i = 0; i <= N; i++) {
    const xn = 0.5 - 0.5 * Math.cos((i / N) * Math.PI), { yc, yt } = naca(xn), x = (xn - 0.5) * C;
    UP.push(rot(x, (yc + yt) * C)); LO.push(rot(x, (yc - yt) * C)); CAM.push([rot(x, yc * C), yt * C]);
  }
  const XLE = CAM[0][0][0], XTE = CAM[N][0][0], YLE = CAM[0][0][1], YTE = CAM[N][0][1];
  function camAt(x) {   // rotated camber height + half-thickness at x
    for (let i = 0; i < N; i++) { const a = CAM[i][0], b = CAM[i + 1][0]; if (x >= a[0] && x <= b[0]) { const u = (x - a[0]) / (b[0] - a[0] || 1); return [lerp(a[1], b[1], u), lerp(CAM[i][1], CAM[i + 1][1], u)]; } }
    return [x < XLE ? YLE : YTE, 0];
  }
  // a streamline (far-upstream height y0): upwash ahead of the wing, follows the curve over/under it, then DOWNWASH behind
  const Y0S = [560, 360, 220, 110, -110, -220, -360, -560], ZS = [SPAN + 30], X0 = -1000, X1 = 1250;
  function streamY(x, y0, turb, t) {
    const g = Math.exp(-Math.abs(y0) / 460), g2 = Math.min(1, Math.exp(-(Math.abs(y0) - 90) / 220));
    let c, h = 0;
    if (x < XLE) c = YLE * Math.exp((x - XLE) / 260);
    else if (x <= XTE) { const q = camAt(x); c = q[0]; h = q[1]; }
    else c = YTE - 470 * (1 - Math.exp(-(x - XTE) / 420));
    let y = y0 + g * c + Math.sign(y0) * g2 * h * 1.25;
    if (turb > 0) y += turb * 70 * Math.sin(0.006 * x - 5.5 * t + y0 * 0.013) * (0.6 + 0.4 * Math.sin(0.002 * x + t * 2.3));
    return y;
  }
  const speedK = (x, y0) => { const g = Math.exp(-Math.abs(y0) / 360), on = Math.exp(-Math.pow((x - (XLE + XTE) / 2) / 300, 2)); return y0 > 0 ? 1 + 0.6 * g * on : 1 - 0.25 * g * on; };
  // time along each stream (faster on top → particles visibly race over the wing)
  const TAU = {}; Y0S.forEach((y0) => { const a = [0]; for (let x = X0; x < X1; x += 10) a.push(a[a.length - 1] + 10 / speedK(x + 5, y0)); TAU[y0] = a; });
  function xAtTau(y0, tau) { const a = TAU[y0]; let lo = 0, hi = a.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m] < tau) lo = m; else hi = m; } return X0 + 10 * (lo + (tau - a[lo]) / ((a[hi] - a[lo]) || 1)); }

  let E = null; const NP = 12;
  function mount3d(canvas) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(W, HH, false);
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = THREE.SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    const s = new THREE.Scene(); s.background = new THREE.Color(0xdfe3e8);
    { const env = new THREE.Scene(); env.add(new THREE.Mesh(new THREE.BoxGeometry(100, 100, 100), new THREE.MeshBasicMaterial({ color: 0x9aa1aa, side: THREE.BackSide })));
      const lt = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })); lt.position.set(-30, 40, 20); lt.lookAt(0, 0, 0); env.add(lt);
      s.environment = new THREE.PMREMGenerator(r).fromScene(env, 0.02).texture; }
    s.add(new THREE.HemisphereLight(0xffffff, 0x8a9099, 0.7));
    const k = new THREE.DirectionalLight(0xffffff, 2.0); k.position.set(-300, 900, 700); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -900, right: 900, top: 900, bottom: -900, near: 10, far: 4000 }); s.add(k);
    { const fl = new THREE.DirectionalLight(0xffffff, 0.6); fl.position.set(600, 200, 500); s.add(fl); }
    // (no ground: the wing floats in the studio)
    // the wing section: airfoil extruded along the span; cut faces in channel blue, skin brushed aluminium
    const wing = new THREE.Group(); s.add(wing);
    const shp = new THREE.Shape(); UP.forEach((p, i) => (i ? shp.lineTo(p[0], p[1]) : shp.moveTo(p[0], p[1]))); for (let i = N; i >= 0; i--) shp.lineTo(LO[i][0], LO[i][1]);
    const geo = new THREE.ExtrudeGeometry(shp, { depth: 2 * SPAN, bevelEnabled: false, curveSegments: 1 }); geo.translate(0, 0, -SPAN);
    const skin = new THREE.MeshStandardMaterial({ color: 0xc8ced6, metalness: 0.75, roughness: 0.32 }), cut = new THREE.MeshStandardMaterial({ color: 0x1e5bff, metalness: 0.1, roughness: 0.5 });
    const wm = new THREE.Mesh(geo, [cut, skin]); wm.castShadow = true; wing.add(wm);
    // the cut face outline (reads like our thick-outline style)
    const ol = new THREE.Line(new THREE.BufferGeometry().setFromPoints([...UP, ...LO.slice().reverse()].map((p) => new THREE.Vector3(p[0], p[1], SPAN + 0.5))), new THREE.LineBasicMaterial({ color: 0x121317 })); wing.add(ol);
    // pressure glows (thin ribbons hugging the top / bottom skin)
    const ribbon = (pts, off, col) => { const pos = [], idx = []; pts.forEach((p, i) => { pos.push(p[0], p[1] + off, -SPAN, p[0], p[1] + off, SPAN); if (i) { const b = 2 * i; idx.push(b - 2, b - 1, b, b - 1, b + 1, b); } });
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setIndex(idx);
      const m = new THREE.Mesh(gg, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); wing.add(m); return m; };
    const glowTop = [8, 22, 40].map((o) => ribbon(UP, o, 0x2f8bff)), glowBot = [-8, -20].map((o) => ribbon(LO, o, 0xff8a2a));
    // lift arrow (yellow) from the wing's centre of lift (~quarter chord)
    const arrow = new THREE.Group(); const am = new THREE.MeshStandardMaterial({ color: 0xffd21f, emissive: 0xffb000, emissiveIntensity: 0.55, roughness: 0.4 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 1, 24), am); arrow.add(shaft);
    const head = new THREE.Mesh(new THREE.ConeGeometry(42, 90, 24), am); arrow.add(head); arrow.position.set(-60, 40, SPAN + 30); wing.add(arrow);
    // air: tubes (rebuilt per frame) + particles
    const tubeMat = new THREE.MeshStandardMaterial({ color: 0x2f7bff, transparent: true, opacity: 0.55, roughness: 0.6, emissive: 0x1e5bff, emissiveIntensity: 0.25 });
    const tubes = []; Y0S.forEach(() => ZS.forEach(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), tubeMat); s.add(m); tubes.push(m); }));
    const pm = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x9fd0ff, emissiveIntensity: 0.6, roughness: 0.3 });
    const parts = new THREE.InstancedMesh(new THREE.SphereGeometry(13, 14, 10), pm, Y0S.length * ZS.length * NP); s.add(parts);
    // downwash arrows (blue) behind the wing
    const dm = new THREE.MeshStandardMaterial({ color: 0x1e5bff, emissive: 0x1e5bff, emissiveIntensity: 0.4 });
    const down = [0, 1, 2].map((i) => { const a = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 130, 16), dm); sh.position.y = 65; a.add(sh); const hd = new THREE.Mesh(new THREE.ConeGeometry(28, 60, 16), dm); hd.rotation.z = Math.PI; a.add(hd); a.position.set(380 + 170 * i, -40 - 120 * i, SPAN + 30); a.rotation.z = 0.45; s.add(a); return a; });
    const cam = new THREE.PerspectiveCamera(30, W / HH, 1, 20000);
    return { r, s, wing, glowTop, glowBot, arrow, shaft, head, tubes, parts, down, cam, v: new THREE.Vector3(), mtx: new THREE.Matrix4() };
  }
  const show3 = (t, a, b, fi = 0.2) => win(t, a - fi, a) * (1 - win(t, b - fi, b));
  function render3d(t) {
    const { r, s, wing, glowTop, glowBot, arrow, shaft, head, tubes, parts, down, cam } = E;
    const tFlow = wordT('a5', 'racing'), tDown = wordT('a5b', 'downward'), tLift = S('a6'), tP = S('a7'), tTurb = S('a8'), tTE = S('a9');
    const flowA = win(t, tFlow - 0.2, tFlow + 0.4);
    const turb = win(t, tTurb, tTurb + 0.5) * (1 - win(t, tTE, tTE + 0.9));
    // wing bob in the rough air (the "drop you feel" dips it on "drop")
    const dip = bump(t, wordT('a8c', 'drop') - 0.15, wordT('a8c', 'drop') + 0.55);
    wing.position.y = turb * 22 * Math.sin(t * 6.2) - 130 * dip; wing.rotation.z = turb * 0.03 * Math.sin(t * 4.7 + 1);
    // airflow
    tubes.forEach((m, i) => {
      const y0 = Y0S[Math.floor(i / ZS.length)], z = ZS[i % ZS.length];
      m.visible = flowA > 0.01; if (!m.visible) return;
      const xEnd = lerp(X0 + 200, X1, io(flowA)), pts = [];
      for (let x = X0; x <= xEnd; x += 40) pts.push(new THREE.Vector3(x, streamY(x, y0, turb, t) + (wing.position.y * Math.exp(-Math.abs(y0) / 300)), z));
      if (pts.length < 2) { m.visible = false; return; }
      m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(8, pts.length * 2), 6, 8, false);
    });
    let k = 0;
    Y0S.forEach((y0) => ZS.forEach((z) => { const a = TAU[y0], tot = a[a.length - 1];
      for (let j = 0; j < NP; j++) {
        const tau = (((t - tFlow) * 900 + (j / NP) * tot + (y0 + 600) * 0.37) % tot + tot) % tot, x = xAtTau(y0, tau);
        const vis = flowA > 0.5 && x < lerp(X0 + 200, X1, io(flowA));
        E.mtx.makeTranslation(x, streamY(x, y0, turb, t) + wing.position.y * Math.exp(-Math.abs(y0) / 300), z);
        if (!vis) E.mtx.makeScale(0.0001, 0.0001, 0.0001);
        parts.setMatrixAt(k++, E.mtx);
      } }));
    parts.instanceMatrix.needsUpdate = true;
    // downwash arrows on "downward", lift arrow on "pushes the wing up" (it wobbles in turbulence, shrinks on the dip)
    const dA = sp(win(t, wordT('a5b', 'throws') - 0.1, wordT('a5b', 'throws') + 0.4), 0.8) * (1 - win(t, tP - 0.3, tP));
    down.forEach((a, i) => { a.visible = dA > 0.02; a.scale.setScalar(Math.max(0.01, dA * (1 - 0.15 * i))); });
    const lA = sp(win(t, wordT('a6', 'pushes') + 0.2, wordT('a6', 'up') + 0.3), 0.7);
    const jU = bump(t, wordT('a8b', 'up') - 0.1, wordT('a8b', 'up') + 0.35), jD = bump(t, wordT('a8b', 'down') - 0.1, wordT('a8b', 'down') + 0.4);
    const len = Math.max(1, (420 + 60 * win(t, tP, tP + 1.5)) * lA * (1 + turb * 0.3 * Math.sin(t * 9.5) - 0.7 * dip + 0.55 * jU - 0.65 * jD));
    arrow.visible = lA > 0.02; shaft.scale.y = len; shaft.position.y = len / 2; head.position.y = len + 40;
    // pressure: top glows blue, bottom warm
    const pA = win(t, wordT('a7', 'pressure') - 0.2, wordT('a7', 'pressure') + 0.4) * (1 - win(t, tTurb - 0.3, tTurb));
    glowTop.forEach((m, i) => { m.material.opacity = pA * (0.42 - 0.12 * i) * (0.85 + 0.15 * Math.sin(t * 6 + i)); });
    glowBot.forEach((m, i) => { m.material.opacity = pA * (0.32 - 0.1 * i); });
    // camera: [tx, ty, tz, dist, az°, el°]
    const lerpC = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
    const c0 = [-20, 20, 0, 1500, 30, 10], c1 = [0, 10, 0, 1800, 20, 6], c2 = [140, -80, 0, 2350, 12, 3], c3 = [90, 60, 0, 2450, 10, 3], c4 = [110, 0, 0, 2600, 14, 5];
    let c;
    if (t < tFlow) c = lerpC(c0, c1, io(win(t, T3, tFlow)));
    else if (t < tLift) c = lerpC(c1, c2, io(win(t, tFlow - 0.1, tLift)));
    else if (t < tTurb) c = lerpC(c2, c3, io(win(t, tLift, tTurb)));
    else c = lerpC(c3, c4, io(win(t, tTurb, T3E)));
    { const KW = [['a5', 'racing'], ['a5b', 'downward'], ['a6', 'pushes'], ['a7', 'top'], ['a7', 'pressure'], ['a8', 'rough'], ['a8b', 'jumps'], ['a9', 'never'], ['a9', 'built']];
      let kk = 0; KW.forEach(([l, w]) => { const tk = wordT(l, w); kk = Math.max(kk, win(t, tk - 0.05, tk + 0.12) * (1 - io(win(t, tk + 0.12, tk + 0.9)))); });
      c = c.slice(); c[3] *= 1 - 0.08 * kk;
      // hard camera cuts (wide ↔ close) on key words, so no framing is held > 3 s
      const CT = [['a4b', 'curved'], ['a5', 'racing'], ['a5b', 'throws'], ['a6', 'pushes'], ['a7', 'top'], ['a7', 'pressure'], ['a8', 'turbulence'], ['a8b', 'jumps'], ['a9', 'never'], ['a9', 'built']].map(([l, w]) => wordT(l, w) - 0.05);
      const n = CT.filter((x) => t >= x).length;
      if (n % 2 === 1) { c[3] *= 0.9; c[0] -= 50; c[1] += 40; c[4] += 8; } }
    const a = (c[4] * Math.PI) / 180, e = (c[5] * Math.PI) / 180;
    cam.position.set(c[0] + c[3] * Math.sin(a) * Math.cos(e), c[1] + c[3] * Math.sin(e), c[2] + c[3] * Math.cos(a) * Math.cos(e)); cam.lookAt(c[0], c[1], c[2]);
    r.render(s, cam);
    // ---- SVG labels at projected points
    const pr = (x, y, z) => { E.v.set(x, y, z).project(cam); return [(E.v.x * 0.5 + 0.5) * W, (-E.v.y * 0.5 + 0.5) * HH]; };
    const lab = (text, p3, bx, by, al, col, fs = 46) => { if (al <= 0.01) return ''; const p = pr(...p3), w = text.length * fs * 0.62 + 46, h = fs + 30, kk = 0.75 + 0.25 * sp(al, 0.8);
      return `<g opacity="${f(clamp01(al * 2))}"><path d="M${f(bx)},${f(by)} L${f(p[0])},${f(p[1])}" stroke="${INK}" stroke-width="4"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="10" fill="${col || INK}" stroke="${INK}" stroke-width="3"/><g transform="translate(${f(bx)} ${f(by)}) scale(${f(kk)})"><rect x="${f(-w / 2)}" y="${f(-h / 2)}" width="${f(w)}" height="${f(h)}" rx="14" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/><text x="0" y="${f(fs * 0.36)}" font-family="Inter" font-weight="900" font-size="${fs}" fill="${col || INK}" text-anchor="middle">${text}</text></g></g>`; };
    const big = (text, x, y, al, col, size = 120, rotd = 0) => al <= 0.01 ? '' : `<g transform="translate(${x} ${y}) scale(${f(0.7 + 0.3 * sp(al, 0.8))}) rotate(${rotd})" opacity="${f(clamp01(al * 2))}"><text x="0" y="0" font-family="Inter" font-weight="900" font-size="${size}" text-anchor="middle" fill="${col}" stroke="${INK}" stroke-width="18" paint-order="stroke">${text}</text></g>`;
    const wy = wing.position.y;
    let o = '';
    // "tilted up a little" → chord line vs the horizon + angle mark; "curved" → the top skin
    const tTilt = wordT('a4b', 'tilted'), tCurv = wordT('a4b', 'curved');
    const aT = win(t, tTilt - 0.15, tTilt + 0.2) * (1 - win(t, tFlow + 0.6, tFlow + 0.9));
    if (aT > 0) {
      const le = pr(XLE, YLE + wy, SPAN), te = pr(XTE, YTE + wy, SPAN), hz = pr(XLE - 40, YTE + wy, SPAN);
      o += `<g opacity="${f(aT)}"><path d="M${f(te[0])},${f(te[1])} L${f(hz[0])},${f(hz[1])}" stroke="${INK}" stroke-width="5" stroke-dasharray="18 12"/><path d="M${f(te[0] + (te[0] - le[0]) * 0.15)},${f(te[1] + (te[1] - le[1]) * 0.15)} L${f(le[0] - (te[0] - le[0]) * 0.12)},${f(le[1] - (te[1] - le[1]) * 0.12)}" stroke="#E0393E" stroke-width="7"/></g>`;
      o += lab('TILTED UP', [XLE, YLE + wy, SPAN], 330, 520, aT, '#E0393E');
    }
    const aC = win(t, tCurv - 0.15, tCurv + 0.2) * (1 - win(t, tFlow + 0.6, tFlow + 0.9));
    o += lab('THE WING, SLICED', [UP[50][0], UP[50][1] + wy, SPAN], 540, 380, show3(t, T3 + 0.1, tTilt - 0.1), '#1E5BFF');
    o += lab('CURVED', [UP[30][0], UP[30][1] + wy, SPAN], 760, 470, aC, '#1E5BFF');
    o += lab('AIR PUSHED DOWN', [700, streamY(700, 105, turb, t), SPAN], 640, 1460, dA, '#1E5BFF');
    if (lA > 0.02) { const base = pr(-60, 40 + wy, SPAN + 30); o += big('LIFT', Math.min(900, base[0] + 190), Math.max(260, base[1] - 260), win(t, wordT('a6b', 'lift') - 0.2, wordT('a6b', 'lift') + 0.2) + 0.6 * win(t, tP, tP + 0.3), '#FFD21F', 110); }
    o += lab('LOW PRESSURE', [UP[28][0], UP[28][1] + 30 + wy, SPAN], 780, 560, pA, '#1E6BFF', 42) + lab('HIGH PRESSURE', [LO[40][0], LO[40][1] - 20 + wy, SPAN], 740, 1450, pA * win(t, wordT('a7', 'pressure'), wordT('a7', 'pressure') + 0.3), '#E06A10', 42);
    // gusts you can SEE: white swooshes slam into the wing on "rough" and "jumps"
    [wordT('a8', 'rough') - 0.25, wordT('a8b', 'jumps') - 0.2].forEach((g0) => { const u = (t - g0) / 0.7; if (u > 0 && u < 1) for (let k = 0; k < 5; k++) {
      const x = -300 + 1500 * u - k * 60, y = 560 + k * 70 + 30 * Math.sin(k * 2.1); o += `<path d="M${f(x - 260)},${f(y)} q130,-50 260,0" stroke="#FFFFFF" stroke-width="${14 - k}" fill="none" stroke-linecap="round" opacity="${f(0.9 * (1 - u))}"/>`; } });
    // (no 'ROUGH AIR' headline: the caption already says it)
    const aB = win(t, wordT('a9', 'built') - 0.15, wordT('a9', 'built') + 0.25);
    o += big('WINGS HOLD 2.5×', 540, 1430, aB, '#FFFFFF', 86) + big("THE PLANE'S WEIGHT", 540, 1545, aB, '#FFD21F', 86);
    return o;
  }

  // ---------------- captions ----------------
  const chunks = []; { let cur = []; WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (/[.,?!:;]$/.test(w.t) || cur.length >= 3 || !n || n.line !== w.line || (n.s - w.e) > 0.35) { chunks.push(cur); cur = []; } }); }
  function captions(t) {
    const c = chunks.find((ch, i) => t >= ch[0].s - 0.05 && t < (chunks[i + 1] ? Math.min(chunks[i + 1][0].s - 0.05, ch[ch.length - 1].e + 0.6) : ch[ch.length - 1].e + 0.6));
    if (!c) return '';
    const chars = c.reduce((n, w) => n + w.t.length + 1, -1), fs = Math.min(88, Math.floor(980 / (0.6 * chars)));
    const Y = 1240, pop = 0.9 + 0.1 * sp(win(t, c[0].s - 0.05, c[0].s + 0.3), 0.9);
    let o = `<g transform="translate(540 ${Y - 30}) scale(${f(pop)}) translate(-540 ${-(Y - 30)})"><text x="540" y="${Y}" font-family="Inter" font-weight="900" font-size="${fs}" text-anchor="middle" stroke="#121317" stroke-width="18" stroke-linejoin="round" paint-order="stroke">`;
    c.forEach((w, i) => { const a = win(t, w.s - 0.06, w.s + 0.04); o += `<tspan fill="${w.y ? '#FFD21F' : '#FFFFFF'}" fill-opacity="${f(0.62 + 0.38 * a)}">${(i ? ' ' : '') + w.t.replace(/&/g, '&amp;')}</tspan>`; });
    return o + '</text></g>';
  }

  const svg = document.getElementById('s'), cv = document.getElementById('c');
  const cabinLights = [[300, -900, 1100, 0.75, '#FFE2A0'], [-500, -900, 1000, 0.6, '#FFE2A0'], [WX, WY, 260, 0.35, '#9FB8FF']];
  window.FILM = { END, T3, T3E };
  window.renderAt = function (t) {
    const sh = SHOTS.find((x) => t >= x[1] && t < x[2]) || SHOTS[SHOTS.length - 1];
    let o = '';
    const CUTS = [[S('a6b') - 0.1, S('a6b', 1) + 0.3, 'lift'], [S('a8c') - 0.12, S('a8c', 1) + 0.2, 'drop']];
    const cut = sh[0] === 'wing' ? CUTS.find((c) => t >= c[0] && t < c[1]) : null;
    if (cut) {
      cv.style.display = 'none';
      const Cx = cut[2] === 'drop' ? cabin(t - cut[0], 'open') : cabin(-6, 'end');
      Cx.cam = { cx: Cx.cam.cx - 30, cy: Cx.cam.cy - 40, z: cut[2] === 'drop' ? 2.25 : 2.1 };
      o += view(Cx.world, Cx.cam, W, HH, '#1A1822') + lighting(cabinLights, Cx.cam, W, HH, 0.35, '#140E08');
      const k = sp(win(t, cut[0], cut[0] + 0.25), 0.7);
      if (cut[2] === 'lift') o += `<g transform="translate(540 330) rotate(-6) scale(${f(0.7 + 0.3 * k)})" opacity="${f(clamp01(k * 2))}"><text x="0" y="0" font-family="Inter" font-weight="900" font-size="130" text-anchor="middle" fill="#FFD21F" stroke="#121317" stroke-width="16" paint-order="stroke">LIFT ✓</text></g>`;
      else o += `<g transform="translate(540 330) rotate(4) scale(${f(0.7 + 0.3 * k)})" opacity="${f(clamp01(k * 2))}"><text x="0" y="0" font-family="Inter" font-weight="900" font-size="120" text-anchor="middle" fill="#FFFFFF" stroke="#121317" stroke-width="16" paint-order="stroke">THE DROP ↓</text></g>`;
    } else if (sh[0] === 'wing') {
      if (!E) E = mount3d(cv);
      cv.style.display = 'block'; o += render3d(t);
      const fin = 1 - win(t, sh[1], sh[1] + 0.18); if (fin > 0) o += `<rect width="${W}" height="${HH}" fill="#FFFFFF" opacity="${f(fin)}"/>`;
      const fout = win(t, sh[2] - 0.18, sh[2]); if (fout > 0) o += `<rect width="${W}" height="${HH}" fill="#FFFFFF" opacity="${f(fout)}"/>`;
    } else {
      cv.style.display = 'none';
      const open = sh[0] === 'cabin', Cx = open ? sceneOpen(t) : sceneEnd(t);
      o += view(Cx.world, Cx.cam, W, HH, '#1A1822') + lighting(cabinLights, Cx.cam, W, HH, 0.35, '#140E08');
      o += overlays2d(t, Cx, open);
    }
    if (!window.NOCAP) o += captions(t);
    svg.innerHTML = o;
  };
})();
