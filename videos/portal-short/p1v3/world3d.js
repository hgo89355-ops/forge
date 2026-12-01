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
