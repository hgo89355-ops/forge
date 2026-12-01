/* PORTAL Part 1 — v2 (owner 2026-12-01): 3D world, intimate close cameras, a DANGEROUS hook, no music, white universe.
 * Three.js r158 + Hero3D ('rick' build = Otto, beanie build = Gus). Units: cm. window.renderAt(t). SVG overlay (#s) for
 * subtitles, wind streaks and the light-blue equations. Story/beats: ../IDEA.md (v3–v5).                              */
(function () {
  const T3 = THREE, W = 1080, HH = 1920, INK = 0x14151a;
  const clamp01 = (x) => Math.max(0, Math.min(1, x)), lerp = (a, b, u) => a + (b - a) * u, win = (t, a, b) => clamp01((t - a) / (b - a));
  const io = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2), sp = (u, k = 1) => (u <= 0 ? 0 : 1 - Math.exp(-6 * u) * Math.cos(11 * k * u));
  const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  const f = (n) => (Math.round(n * 10) / 10).toString();
  const canvas = document.getElementById('c'), svg = document.getElementById('s');
  const R = new T3.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, HH, false);
  R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.outputColorSpace = T3.SRGBColorSpace;
  // ---------- toon materials + ink outlines (same look as Hero3D) ----------
  const ramp = new T3.DataTexture(new Uint8Array([150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]), 3, 1, T3.RGBAFormat);
  ramp.minFilter = ramp.magFilter = T3.NearestFilter; ramp.needsUpdate = true;
  const TM = {}; const tm = (c) => TM[c] || (TM[c] = new T3.MeshToonMaterial({ color: c, gradientMap: ramp }));
  const OLM = {}; const olm = (w) => OLM[w] || (OLM[w] = (() => { const m = new T3.MeshBasicMaterial({ color: INK, side: T3.BackSide }); m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normal * ${w.toFixed(2)};`); }; return m; })());
  function M(geo, color, parent, pos, rot, ol = 1.2, shadow = true) {
    const m = new T3.Mesh(geo, typeof color === 'string' ? tm(color) : color); m.castShadow = shadow; m.receiveShadow = true;
    if (pos) m.position.set(pos[0], pos[1], pos[2]); if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    if (ol) { const o = new T3.Mesh(geo, olm(ol)); m.add(o); }
    parent.add(m); return m;
  }
  const box = (w, h, d) => new T3.BoxGeometry(w, h, d);
  // ---------- characters ----------
  const otto = Hero3D.create(T3, { build: 'rick' });
  const gus = Hero3D.create(T3, { build: 'rick', tee: '#3F7A5A', teeDark: '#2F6146', beanie: '#8E3A31' });
  const A = Hero3D.ANIM, mix = Hero3D.mix, human = Hero3D.human;
  // pose() also sets the root position/rotation from the state → keep the placement made by place()
  [otto, gus].forEach((h) => { const p0 = h.pose; h.pose = (st) => p0(Object.assign({}, st, { x: h.root.userData.x || 0, z: h.root.userData.z || 0, face: h.root.userData.face || 0 })); });

  // ================= SET 1: the street (evening) + Otto's house =================
  const street = new T3.Group();
  M(new T3.PlaneGeometry(20000, 20000), '#6E7C5E', street, [0, -0.5, 0], [-Math.PI / 2, 0, 0], 0);          // lawns
  M(box(20000, 4, 260), '#BDB6AA', street, [0, 1, 0], null, 0);                                              // sidewalk
  M(box(20000, 2, 900), '#4A4A52', street, [0, 0, 600], null, 0);                                            // road
  for (let i = -40; i < 40; i++) M(box(6, 4.4, 262), '#9E978C', street, [i * 180, 1.2, 0], null, 0);       // sidewalk joints
  const HOUSES = [];
  for (let i = -6; i < 10; i++) {   // houses along the street (behind the sidewalk, −z)
    const x = i * 1500, own = i === 2, g = new T3.Group(); g.position.set(x, 0, -900); street.add(g);
    const col = own ? '#D8C7A6' : ['#B9A7C9', '#A9C2C9', '#C9B49A', '#B7C9A7'][(i + 8) % 4];
    M(box(1000, 620, 800), col, g, [0, 310, 0], null, 2.4);
    const roof = new T3.CylinderGeometry(0.01, 640, 360, 4, 1); roof.rotateY(Math.PI / 4); roof.scale(1.15, 1, 0.92);
    M(roof, own ? '#8A4E3A' : '#5E5A6E', g, [0, 800, 0], null, 2.4);
    for (const wx of [-300, 300]) M(box(200, 170, 6), own ? '#2B1A5A' : (hash(i + wx) > 0.5 ? '#F6D27A' : '#3A3A55'), g, [wx, 380, 402], null, 1.6);
    M(box(180, 330, 6), '#6B3E2A', g, [0, 165, 402], null, 1.6);   // door
    if (own) HOUSES.own = g;
    for (const tx of [-600, 600]) { M(new T3.CylinderGeometry(14, 18, 240, 10), '#5A4636', g, [tx, 120, 300], null, 1.2); M(new T3.IcosahedronGeometry(150, 1), '#4F7A4E', g, [tx, 300, 300], null, 2.0); }
  }
  // Otto's house extras: purple glow behind the door + windows, and the door that bangs open
  const own = HOUSES.own;
  const glowMat = new T3.MeshBasicMaterial({ color: '#8E63FF', transparent: true, opacity: 0 });
  const doorGlow = new T3.Mesh(box(180, 330, 4), glowMat); doorGlow.position.set(0, 165, 399); own.add(doorGlow);
  const doorPivot = new T3.Group(); doorPivot.position.set(-90, 0, 405); own.add(doorPivot);
  const door = M(box(180, 330, 10), '#6B3E2A', doorPivot, [90, 165, 0], null, 1.6);
  const purpleLight = new T3.PointLight('#9D72FF', 0, 2600, 1.6); purpleLight.position.set(0, 200, 600); own.add(purpleLight);
  const streetLights = [new T3.HemisphereLight('#FFE3C2', '#4A4466', 1.25), new T3.DirectionalLight('#FFD3A0', 1.4)];
  streetLights[1].position.set(-1500, 2000, 1800); streetLights[1].castShadow = true; streetLights[1].shadow.mapSize.set(2048, 2048);
  Object.assign(streetLights[1].shadow.camera, { left: -1500, right: 1500, top: 1500, bottom: -1500, near: 10, far: 8000 });
  const sceneStreet = new T3.Scene(); sceneStreet.background = new T3.Color('#E9A37E'); sceneStreet.fog = new T3.Fog('#E9A37E', 2500, 9000);
  sceneStreet.add(street, ...streetLights, streetLights[1].target);

  // ================= SET 2: Otto's room + the portal =================
  const room = new T3.Group();
  M(box(1400, 10, 1200), '#9C7A55', room, [0, -5, 0], null, 0);                       // floor
  M(box(1400, 700, 10), '#B9C7D8', room, [0, 350, -600], null, 0);                     // back wall
  M(box(10, 700, 1200), '#AEBCCE', room, [-700, 350, 0], null, 0);                     // left wall
  M(box(420, 60, 220), '#6B4423', room, [-420, 30, -470], null, 1.6); M(box(420, 30, 210), '#3B7BF6', room, [-420, 75, -470], null, 1.6); M(box(120, 30, 90), '#F4F1EA', room, [-560, 100, -480], null, 1.2);   // bed
  M(box(300, 10, 120), '#8C6A45', room, [380, 150, -520], null, 1.4); M(box(10, 150, 110), '#6B4423', room, [240, 75, -520], null, 1.2); M(box(10, 150, 110), '#6B4423', room, [520, 75, -520], null, 1.2);   // desk
  M(box(160, 100, 8), '#2A2C31', room, [380, 230, -560], null, 1.4);                    // monitor
  M(box(220, 260, 4), '#F4F1EA', room, [100, 420, -594], null, 1.2);                    // poster
  const portal = new T3.Group(); portal.position.set(-150, 190, -300); room.add(portal);
  const rings = [];
  for (let i = 0; i < 9; i++) {
    const r = 40 + i * 18, mat = new T3.MeshBasicMaterial({ color: ['#C9B6FF', '#7FE7FF', '#9F7BFF'][i % 3], transparent: true, opacity: 0.9 - i * 0.07, blending: T3.AdditiveBlending, depthWrite: false });
    const g = new T3.TorusGeometry(r, 2.2 + i * 0.4, 8, 96, Math.PI * (1.2 + 0.5 * hash(i)));
    const m = new T3.Mesh(g, mat); portal.add(m); rings.push(m);
  }
  const core = new T3.Mesh(new T3.CircleGeometry(60, 64), new T3.MeshBasicMaterial({ color: '#07031A' })); portal.add(core);
  const halo = new T3.Mesh(new T3.CircleGeometry(230, 64), new T3.MeshBasicMaterial({ color: '#6A3CFF', transparent: true, opacity: 0.22, blending: T3.AdditiveBlending, depthWrite: false })); halo.position.z = -2; portal.add(halo);
  const roomPL = new T3.PointLight('#9D72FF', 3.2, 1600, 1.4); roomPL.position.set(-150, 190, -200); room.add(roomPL);
  const roomL = [new T3.HemisphereLight('#C9D2FF', '#3A2E40', 0.7), new T3.DirectionalLight('#FFFFFF', 0.5)]; roomL[1].position.set(500, 900, 800); roomL[1].castShadow = true;
  const sceneRoom = new T3.Scene(); sceneRoom.background = new T3.Color('#1C2040'); sceneRoom.add(room, ...roomL);

  // ================= SET 3: the white universe + the small moon-like world =================
  const uni = new T3.Group();
  const MOON_R = 2600;
  const moonGeo = new T3.SphereGeometry(MOON_R, 96, 64);
  M(moonGeo, '#C9C6BF', uni, [0, -MOON_R, 0], null, 4);
  for (let i = 0; i < 26; i++) {   // craters
    const th = hash(i) * 0.5, ph = hash(i * 3) * Math.PI * 2, r = 60 + 160 * hash(i * 7);
    const n = new T3.Vector3(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph));
    const c = M(new T3.CircleGeometry(r, 40), '#AEAAA2', uni, null, null, 0, false);
    c.position.copy(n.clone().multiplyScalar(MOON_R + 1.5)).add(new T3.Vector3(0, -MOON_R, 0)); c.lookAt(n.clone().multiplyScalar(MOON_R * 2).add(new T3.Vector3(0, -MOON_R, 0)));
  }
  const DEB = [];
  for (let i = 0; i < 46; i++) {   // white debris everywhere (owner: white background, white debris)
    const s = 14 + 70 * hash(i * 5), g = hash(i) > 0.5 ? new T3.IcosahedronGeometry(s, 0) : new T3.DodecahedronGeometry(s, 0);
    const d = M(g, '#FFFFFF', uni, [-2400 + 4800 * hash(i * 2), 80 + 2400 * hash(i * 3), -2600 + 3600 * hash(i * 9)], [hash(i), hash(i + 1), hash(i + 2)], 1.6);
    DEB.push(d);
  }
  const cube = M(box(40, 40, 40), '#FFFFFF', uni, [120, 120, 60], null, 1.4);   // the cube Otto presses
  const uniL = [new T3.HemisphereLight('#FFFFFF', '#BDB9B0', 1.5), new T3.DirectionalLight('#FFFFFF', 1.4)]; uniL[1].position.set(-800, 1500, 900); uniL[1].castShadow = true;
  uniL[1].shadow.mapSize.set(2048, 2048); Object.assign(uniL[1].shadow.camera, { left: -800, right: 800, top: 800, bottom: -800, near: 10, far: 6000 });
  const sceneUni = new T3.Scene(); sceneUni.background = new T3.Color('#F7F7F4'); sceneUni.add(uni, ...uniL);

  const cam = new T3.PerspectiveCamera(34, W / HH, 5, 30000);
  function look(px, py, pz, tx, ty, tz) { cam.position.set(px, py, pz); cam.lookAt(tx, ty, tz); cam.updateMatrixWorld(); }
  function toScreen(v) { const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * HH]; }
  function place(h, sc, x, z, ry) { sc.add(h.root); Object.assign(h.root.userData, { x, z, face: ry }); h.root.position.set(x, 0, z); h.root.rotation.y = ry; }

  // ---------- SVG overlay helpers ----------
  const sub = (txt, col = '#FFFFFF') => `<text x="540" y="1640" font-family="Inter, Arial" font-weight="900" font-size="${txt.length > 22 ? 60 : txt.length > 14 ? 76 : 100}" text-anchor="middle" fill="${col}" stroke="#121317" stroke-width="18" paint-order="stroke" stroke-linejoin="round">${txt}</text>`;
  function windLines(t, a) { let o = ''; for (let i = 0; i < 22; i++) { const ph = (t * (1.4 + hash(i)) + hash(i * 3)) % 1, y = 200 + hash(i * 7) * 1500, x = -300 + ph * 1700; o += `<path d="M${f(x)},${f(y)} l${f(220 + 160 * hash(i))},${f(-10 + 20 * hash(i * 2))}" stroke="#FFFFFF" stroke-width="${f(3 + 5 * hash(i))}" stroke-linecap="round" opacity="${f(a * 0.6)}"/>`; } return o; }
  // the equations (owner: Alan-Becker-like, light blue): clean italic maths, written on, a thin leader line to the object
  function equation(x, y, ax, ay, k, lines) {
    if (k <= 0.01) return '';
    let o = `<g opacity="${f(clamp01(k * 1.5))}" font-family="'Times New Roman', 'DejaVu Serif', serif" font-style="italic" fill="#8FD8FF">`;
    o += `<path d="M${f(ax)},${f(ay)} L${f(x - 20)},${f(y - 20)}" stroke="#8FD8FF" stroke-width="3" stroke-dasharray="${f(400 * k)} 400"/>` + `<circle cx="${f(ax)}" cy="${f(ay)}" r="7" fill="#8FD8FF"/>`;
    lines.forEach(([txt, size], i) => { const n = Math.floor(txt.length * clamp01(k * 1.4 - i * 0.25)); o += `<text x="${f(x)}" y="${f(y + i * size * 1.15)}" font-size="${size}" stroke="#2A6F9A" stroke-width="1.5">${txt.slice(0, n)}</text>`; });
    return o + '</g>';
  }

  // ================= LOOK TEST frames (owner ✓ before the full rebuild) =================
  window.renderAt = function (t) {
    let scene, over = ''; cam.fov = 34; cam.updateProjectionMatrix();
    [otto, gus].forEach((h) => h.root.parent && h.root.parent.remove(h.root));
    if (t < 4) {   // HOOK: jogging close two-shot, mid-chat → the ground SHAKES, a blast of wind throws them back
      scene = sceneStreet; const x = 2200 + 260 * t;
      const hit = win(t, 1.6, 2.0);
      place(otto, scene, x, 60, Math.PI / 2 - 0.35 * hit); place(gus, scene, x - 90, -70, Math.PI / 2 - 0.25 * hit);
      const jog = (h, tt) => h.pose(human(tt, mix(Object.assign(A.walk(tt, 2.4), { lean: 0.16 }), { lean: -0.32, crouch: 0.25, armL: { fwd: 0.6, out: 0.9, bend: 0.6 }, armR: { fwd: 0.6, out: 0.9, bend: 0.6 }, expr: 'shocked', head: [-0.1, -0.4, 0] }, hit), 0.6));
      jog(otto, t); jog(gus, t + 0.2);
      if (hit < 0.5) { otto.pose(Object.assign(human(t, Object.assign(A.walk(t, 2.4), { lean: 0.16, expr: 'confident', head: [0, -0.5, 0] })))); gus.pose(Object.assign(A.walk(t + 0.2, 2.4), { lean: 0.14, expr: 'deadpan', head: [0, 0.3, 0] })); }
      const sh = t > 1.6 ? 9 * Math.sin(t * 70) * Math.exp(-(t - 1.6) * 1.5) : 0;
      look(x + 360 + sh, 150 + sh, 260, x - 20, 140, -10);
      if (t < 1.6) over += sub("…and THAT's why I never lose.", '#FFFFFF'); else over += windLines(t, hit);
    } else if (t < 8) {   // the house: door banging open, purple light, they lean into the wind
      scene = sceneStreet; const hx = 2 * 1500;
      const dk = sp(win(t, 4.4, 4.9), 0.5); doorPivot.rotation.y = -1.9 * dk; glowMat.opacity = 0.9 * dk; purpleLight.intensity = 6 * dk;
      place(otto, scene, hx - 120, -260, Math.PI); place(gus, scene, hx + 120, -230, Math.PI);
      otto.pose(Object.assign(A.walk(0.2), { lean: 0.25, armL: { fwd: 1.2, out: 0.5, bend: 0.6 }, expr: 'shocked' }));
      gus.pose(Object.assign(A.walk(0.5), { lean: 0.22, armR: { fwd: 1.4, out: 0.6, bend: 1.2 }, expr: 'worried' }));
      cam.fov = 50; cam.updateProjectionMatrix(); look(hx + 80, 210, 900, hx, 300, -700);
      over += windLines(t, 1);
    } else if (t < 12) {   // the room: the portal, Otto reaching
      scene = sceneRoom; rings.forEach((r, i) => { r.rotation.z = t * (0.8 + i * 0.35) * (i % 2 ? -1 : 1); });
      place(otto, scene, 60, -120, -Math.PI / 2 - 0.4); place(gus, scene, 300, 60, -Math.PI / 2 - 0.3);
      otto.pose(Object.assign({}, A.sneak(t), { expr: 'curious', armR: { fwd: 1.4, out: 0.3, bend: 0.1 }, handR: 'point', lean: 0.3 }));
      gus.pose(Object.assign({ expr: 'worried', armR: { fwd: 1.2, out: 0.3, bend: 0.3 }, handR: 'open', lean: -0.05 }));
      cam.fov = 50; cam.updateProjectionMatrix(); look(560, 220, 640, -20, 160, -260);
      over += sub("Otto. Don't.", '#9BE3B5');
    } else {   // the white universe: Otto on the small grey world presses a cube → light-blue F = m·a
      scene = sceneUni; DEB.forEach((d, i) => { d.rotation.x = t * 0.2 * (hash(i) - 0.5); d.rotation.y = t * 0.3 * (hash(i * 2) - 0.5); });
      place(otto, scene, 0, 0, 0.5); otto.pose(Object.assign({ expr: 'amazed', armR: { fwd: 1.2, out: 0.5, bend: 0.2 }, handR: 'point', lean: 0.1 }));
      cube.position.set(120 + 40 * (t - 12), 120, 60);
      look(-260, 210, 520, 40, 120, 0);
      const [cx, cy] = toScreen(cube.position);
      over += equation(cx + 60, cy - 280, cx, cy - 30, win(t, 12.2, 13.2), [['F = m · a', 92], ['a = F / m  →  1.2 m/s²', 44]]);
    }
    R.render(scene, cam);
    svg.innerHTML = over;
  };
  window.FILM = { END: 14 };
})();
