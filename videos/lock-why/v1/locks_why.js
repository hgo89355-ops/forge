/* LocksWhy — realistic 3D lock models for the vertical "why locks got beaten" Short (Three.js r158, light studio look).
 * Stations (one visible at a time): wood (Assyrian/Egyptian pin lock), ward (iron warded lock + keys), bramah (1784 slider lock),
 * toilet (Bramah's 1778 flush toilet gag), street (6 warded locks opening). Physics shown is the real mechanism:
 *  - wood: pins drop into holes in the bolt → bolt can't slide; the key's pegs lift every pin exactly to the bolt's top → it slides.
 *  - ward: fixed curved walls (wards); the key bit has slots where the walls are; a skeleton key is filed down to a thin bar + tip.
 *  - bramah: sliders each have a notch; the key pushes each one to the depth that puts its notch on the gate plate → core turns.
 *   const W = LocksWhy.mount(canvas, {w, h});  W.draw(state) renders; W.project(x,y,z) → screen px.
 */
const LocksWhy = (function () {
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const lerp = (a, b, u) => a + (b - a) * u;
  function woodTexture(base, dark, seed) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    let r = seed || 7; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 90; i++) {
      const y = rnd() * 512, a = 0.05 + rnd() * 0.12, w = 1 + rnd() * 3;
      g.strokeStyle = dark; g.globalAlpha = a; g.lineWidth = w; g.beginPath();
      for (let x = 0; x <= 512; x += 16) g.lineTo(x, y + Math.sin(x / 60 + i) * 6 + Math.sin(x / 17 + i * 3) * 1.5);
      g.stroke();
    }
    g.globalAlpha = 1;
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function signTexture() {
    const c = document.createElement('canvas'); c.width = 800; c.height = 560; const g = c.getContext('2d');
    g.fillStyle = '#F3E9D2'; g.fillRect(0, 0, 800, 560); g.strokeStyle = '#3A2A18'; g.lineWidth = 14; g.strokeRect(18, 18, 764, 524);
    g.fillStyle = '#B3261E'; g.textAlign = 'center'; g.font = '900 150px Georgia, serif'; g.fillText('200', 400, 200);
    g.fillStyle = '#2A1E12'; g.font = '900 86px Georgia, serif'; g.fillText('GUINEAS', 400, 300);
    g.font = 'italic 700 52px Georgia, serif'; g.fillText('to whoever can', 400, 390); g.font = '900 64px Georgia, serif'; g.fillText('PICK THIS LOCK', 400, 470);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  // annulus sector in the XY plane, extruded along +z (depth)
  function sector(r0, r1, a0, a1, depth, seg = 64) {
    const s = new THREE.Shape();
    s.absarc(0, 0, r1, a0, a1, false); s.lineTo(r0 * Math.cos(a1), r0 * Math.sin(a1)); s.absarc(0, 0, r0, a1, a0, true); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: seg });
  }
  function mount(canvas, opts) {
    const W = opts.w, H = opts.h;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1); renderer.setSize(W, H, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0xdfe3e8);
    { const env = new THREE.Scene(); env.add(new THREE.Mesh(new THREE.BoxGeometry(100, 100, 100), new THREE.MeshBasicMaterial({ color: 0x9aa1aa, side: THREE.BackSide })));
      const soft = (w, h, x, y, z, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
      soft(60, 30, -30, 40, 20, 0xffffff); soft(40, 40, 45, 10, 30, 0xe9eef5); soft(80, 10, 0, -45, 0, 0x5a6068); soft(30, 60, 0, 10, -48, 0xd0d6de);
      scene.environment = new THREE.PMREMGenerator(renderer).fromScene(env, 0.02).texture; }
    const camera = new THREE.PerspectiveCamera(32, W / H, 0.5, 4000);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a9099, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 2.3); key.position.set(-50, 90, 110); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 10, far: 400 }); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.04; key.shadow.radius = 4; scene.add(key);
    const rim = new THREE.DirectionalLight(0xdfe8ff, 0.9); rim.position.set(80, 60, -90); scene.add(rim);
    const fill = new THREE.DirectionalLight(0xffffff, 0.55); fill.position.set(90, 20, 80); scene.add(fill);
    const std = (c, m, r, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, metalness: m, roughness: r }, extra));
    const T1 = woodTexture('#B07A45', '#5A3418', 3), T2 = woodTexture('#7A4F2B', '#3A2010', 11), T3 = woodTexture('#C9955C', '#6B4222', 5);
    const M = {
      wood: std(0xffffff, 0, 0.72, { map: T1 }), woodDark: std(0xffffff, 0, 0.8, { map: T2 }), woodLight: std(0xffffff, 0, 0.7, { map: T3 }),
      woodGhost: std(0xc89a62, 0, 0.7, { transparent: true, opacity: 0.16, depthWrite: false }), cutDark: std(0x2a1a0e, 0, 0.9),
      iron: std(0x5b6068, 0.75, 0.5), ironDark: std(0x3a3e45, 0.7, 0.55), ironCut: std(0x8d939b, 0.4, 0.6), rust: std(0x6e4a32, 0.5, 0.7),
      brass: std(0xd8ad4f, 0.9, 0.3), brassDark: std(0xb48a38, 0.85, 0.4), brassCut: std(0xead08c, 0.35, 0.5), steel: std(0xc9d0d8, 0.95, 0.25),
      blue: std(0x1f4fe0, 0.35, 0.3), red: std(0xd7262b, 0.35, 0.32), ceramic: std(0xf6f6f3, 0.05, 0.12), chrome: std(0xe8edf2, 1.0, 0.12),
      yellow: std(0xf2c230, 0.1, 0.4, { emissive: 0xf2c230, emissiveIntensity: 0.4 }), ok: std(0x1e9e57, 0.1, 0.4, { emissive: 0x1e9e57, emissiveIntensity: 0.4 }),
      bad: std(0xe0393e, 0.1, 0.4, { emissive: 0xe0393e, emissiveIntensity: 0.4 }), glass: std(0xdfeaf2, 0.1, 0.05, { transparent: true, opacity: 0.12, depthWrite: false }),
      paper: std(0xffffff, 0, 0.8, { map: signTexture() }), shelf: std(0xffffff, 0, 0.75, { map: T2 }) };
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.ShadowMaterial({ opacity: 0.16 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    const mesh = (g, m, parent, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (parent) parent.add(o); return o; };
    const box = (w, h, d, m, p, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, p, x, y, z);
    const cyl = (r, h, m, p, x, y, z, seg = 32) => mesh(new THREE.CylinderGeometry(r, r, h, seg), m, p, x, y, z);
    const S = {};

    // =============== WOOD: Assyrian/Egyptian pin lock (bolt along x; pins drop from the housing into bolt holes)
    {
      const g = S.wood = new THREE.Group(); scene.add(g);
      box(44, 36, 1.6, M.woodDark, g, 2, 4, -3.2);                       // the door
      for (let i = -3; i <= 4; i++) box(0.12, 36, 0.05, M.cutDark, g, i * 5.6, 4, -2.38);   // plank seams
      // housing (cut in half: solid back, ghost front) — x -3.6..3.6, y -2.6..7.4, z -1.8..1.8
      box(7.2, 10, 1.8, M.wood, g, 0, 2.4, -0.9);
      box(7.2, 10, 1.8, M.woodGhost, g, 0, 2.4, 0.9).castShadow = false;
      g.userData.pinX = [-2.2, 0, 2.2];
      g.userData.pinX.forEach((x) => box(1.0, 6.2, 0.04, M.cutDark, g, x, 4.3, 0.02));   // pin shafts on the cut face
      box(7.2, 2.6, 0.04, M.cutDark, g, 0, 0, 0.02);                      // bolt tunnel
      box(2.4, 4.6, 3.2, M.wood, g, -11, 0, -1.2);                        // receiver on the door frame
      // bolt (moves in x): y -1.2..1.2, z -1.2..1.2; holes at pinX (relative), key channel along the bottom
      const bolt = new THREE.Group(); g.add(bolt); g.userData.bolt = bolt;
      box(24, 2.4, 1.2, M.woodLight, bolt, 1, 0, -0.6);
      box(24, 2.4, 1.2, M.woodGhost, bolt, 1, 0, 0.6).castShadow = false;
      g.userData.pinX.forEach((x) => box(1.0, 1.35, 0.04, M.cutDark, bolt, x, 0.55, 0.02));
      box(16, 0.95, 0.04, M.cutDark, bolt, 5, -0.62, 0.02);
      // pins (full cylinders; back half hides in the solid half)
      g.userData.pins = g.userData.pinX.map((x) => { const p = cyl(0.46, 3.0, M.wood, g, x, 1.5, 0); return p; });
      // key: a long stick with three pegs; slides in along the channel from the right, lifts, then pulls the bolt
      const k = new THREE.Group(); g.add(k); g.userData.key = k;
      box(17, 0.8, 0.9, M.woodLight, k, 8.5, 0, 0);                       // stick (x 0..17), y center 0 → top at 0.4
      box(2.6, 2.6, 1.2, M.woodLight, k, 18.2, 0.4, 0);                   // handle
      g.userData.pinX.forEach((x, i) => cyl(0.34, 0.5, M.wood, k, x + 2.2, 0.6, 0, 24));   // pegs: top 0.85 above the key centre
    }
    // =============== WARD: iron warded lock (lock axis along z, the key turns about z)
    function makeWard() {
      const g = new THREE.Group(); scene.add(g);
      box(13, 13, 0.7, M.iron, g, 0, 0, -0.35);                           // back plate
      [[0, 6.3, 13, 0.4], [0, -6.3, 13, 0.4], [6.3, 0, 0.4, 13], [-6.3, 0, 0.4, 13]].forEach(([x, y, w, h]) => box(w, h, 3.2, M.ironDark, g, x, y, 1.6));
      [[-5.6, 5.6], [5.6, 5.6], [-5.6, -5.6], [5.6, -5.6]].forEach(([x, y]) => mesh(new THREE.SphereGeometry(0.32, 16, 12), M.steel, g, x, y, 3.25));
      const gap = 0.36;   // keyhole gap at the top (+y)
      g.userData.wards = [[1.9, 2.25], [3.15, 3.5]].map(([r0, r1]) => mesh(sector(r0, r1, Math.PI / 2 + gap, Math.PI / 2 - gap + Math.PI * 2, 1.6), M.ironCut, g, 0, 0, 0));
      cyl(0.42, 3.4, M.steel, g, 0, 0, 1.7).rotation.x = Math.PI / 2;     // drill pin (the key's hollow shaft slides over it)
      const bolt = new THREE.Group(); g.add(bolt); g.userData.bolt = bolt;
      box(9, 1.3, 1.2, M.steel, bolt, 2.5, -4.75, 0.9); box(1.0, 1.0, 1.2, M.steel, bolt, -0.6, -3.7, 0.9);   // bolt + talon
      // key: shaft along +z (toward camera) with a bow; bit pieces built in the key's local frame (bit points +y)
      const k = new THREE.Group(); g.add(k); g.userData.key = k;
      const sh = cyl(0.62, 11, M.iron, k, 0, 0, 7.4); sh.rotation.x = Math.PI / 2;
      const bow = mesh(new THREE.TorusGeometry(1.9, 0.42, 16, 40), M.iron, k, 0, 0, 13.8);
      const bit = (r0, r1, z0, z1) => box(0.5, r1 - r0, z1 - z0, M.iron, k, 0, (r0 + r1) / 2, (z0 + z1) / 2);
      // full key: slots at the ward radii (z 0..1.65), bridges in front (z 1.65..2.0)
      g.userData.bitFixed = [bit(0.6, 4.05, 1.65, 2.0), bit(3.55, 4.05, 0.05, 1.65)];                 // stays on the skeleton key
      g.userData.bitFile = [bit(0.6, 1.85, 0.05, 1.65), bit(2.3, 3.1, 0.05, 1.65)];                  // filed away
      return g;
    }
    S.ward = makeWard();
    // =============== BRAMAH: 1784 slider lock (axis along z, keyhole face at z = 0)
    {
      const g = S.bramah = new THREE.Group(); scene.add(g);
      const cut0 = -0.15 * Math.PI, cut1 = 0.55 * Math.PI;   // the removed wedge faces the camera (front-right-top)
      mesh(sector(2.95, 3.3, cut1, cut0 + 2 * Math.PI, 7.6), M.brass, g, 0, 0, -7.6);
      mesh(sector(1.2, 3.3, cut1, cut0 + 2 * Math.PI, 0.35), M.brassDark, g, 0, 0, 0);       // face plate
      mesh(sector(2.0, 2.95, cut1, cut0 + 2 * Math.PI, 0.35), M.brassCut, g, 0, 0, -3.45);    // gate plate (fixed)
      g.userData.gate = mesh(sector(2.0, 2.95, cut0, cut1, 0.35), M.yellow, g, 0, 0, -3.45); g.userData.gate.visible = false;
      const core = new THREE.Group(); g.add(core); g.userData.core = core;
      { const c = cyl(0.9, 7.4, M.brassDark, core, 0, 0, -3.7, 48); c.rotation.x = Math.PI / 2; }
      // sliders: radial plates r 1.2..2.75; notch (gap in the outer part r 2.0..2.75) n units behind the front end
      const N = 7, NOTCH = [1.1, 2.0, 0.7, 1.6, 0.9, 1.9, 1.3];
      g.userData.sliders = NOTCH.map((n, i) => {
        const a = (i / N) * Math.PI * 2 + 0.2, s = new THREE.Group(); core.add(s); s.rotation.z = a - Math.PI / 2;   // local +y = radial
        box(0.2, 0.8, 4.2, M.steel, s, 0, 1.6, -2.1);                                 // inner strip (z 0 .. -4.2 from its front)
        box(0.2, 0.75, n, M.steel, s, 0, 2.375, -n / 2);                               // outer part before the notch
        box(0.2, 0.75, 4.2 - n - 0.5, M.steel, s, 0, 2.375, -n - 0.5 - (4.2 - n - 0.5) / 2);
        const mark = box(0.24, 0.75, 0.5, M.bad, s, 0, 2.375, -n - 0.25); mark.material = M.bad; mark.castShadow = false; mark.visible = false;
        const zRest = -0.45;  s.position.z = zRest;   // front end sits just behind the face plate
        return { g: s, n, a, mark, need: (zRest - n - 0.25) - (-3.45 + 0.175) };   // push depth that puts the notch centre on the gate
      });
      // springs in front of each slider are omitted; a tubular steel key (slots of different depths) pushes them
      const k = new THREE.Group(); g.add(k); g.userData.key = k;
      { const t = mesh(new THREE.CylinderGeometry(1.55, 1.55, 9, 48, 1, true), M.steel, k, 0, 0, 4.5); t.rotation.x = Math.PI / 2; t.material = new THREE.MeshStandardMaterial({ color: 0xc9d0d8, metalness: 0.95, roughness: 0.25, side: THREE.DoubleSide });
        box(5.4, 1.6, 1.6, M.steel, k, 0, 0, 9.6);
        g.userData.sliders.forEach((sl) => { const d = 2.2 - sl.need + 0.2, q = new THREE.Group(); k.add(q); q.rotation.z = sl.a - Math.PI / 2; box(0.34, 0.34, d, M.ironDark, q, 0, 1.55, d / 2); }); }
      const pick = cyl(0.09, 9, M.steel, g, 0, 0, 0, 12); pick.rotation.x = Math.PI / 2; g.userData.pick = pick; pick.visible = false;
    }
    // =============== TOILET (Bramah's 1778 valve closet — simple ceramic model)
    {
      const g = S.toilet = new THREE.Group(); scene.add(g);
      const prof = [[0, 0], [2.0, 0], [2.2, 0.4], [2.0, 2.4], [2.9, 4.4], [3.3, 5.4], [3.2, 5.7], [0, 5.7]].map(([x, y]) => new THREE.Vector2(x, y));
      mesh(new THREE.LatheGeometry(prof, 48), M.ceramic, g, 0, 0, 0).scale.set(1, 1, 1.25);
      const seat = mesh(new THREE.TorusGeometry(2.6, 0.38, 16, 48), M.wood, g, 0, 5.85, 0); seat.rotation.x = Math.PI / 2; seat.scale.set(1, 1.25, 1);
      box(6.2, 5.6, 2.2, M.ceramic, g, 0, 8.6, -4.2); box(6.6, 0.5, 2.6, M.ceramic, g, 0, 11.5, -4.2);
      box(0.9, 0.3, 0.3, M.chrome, g, -2.2, 10.6, -3.0);
    }
    // =============== SHOP WINDOW + SIGN (around the Bramah lock)
    {
      const g = S.shop = new THREE.Group(); scene.add(g);
      box(20, 1.0, 9, M.shelf, g, 0, -4.0, -3);                              // shelf
      const sign = mesh(new THREE.PlaneGeometry(8, 5.6), M.paper, g, -5.2, 2.0, -5.5); sign.rotation.y = 0.18;
      box(26, 0.6, 0.6, M.woodDark, g, 0, 10, 4); box(26, 0.6, 0.6, M.woodDark, g, 0, -4.8, 4); box(0.6, 15, 0.6, M.woodDark, g, -12.7, 2.6, 4); box(0.6, 15, 0.6, M.woodDark, g, 12.7, 2.6, 4);
      const gl = mesh(new THREE.PlaneGeometry(25, 14.4), M.glass, g, 0, 2.6, 4); gl.castShadow = false;
    }
    // =============== STREET: six warded locks on six doors, all opened by one skeleton key each
    {
      const g = S.street = new THREE.Group(); scene.add(g); g.userData.locks = [];
      for (let i = 0; i < 6; i++) {
        const c = makeWard(); g.add(c); const x = (i % 3 - 1) * 17, y = (i < 3 ? 9 : -9);
        c.position.set(x, y, 0); c.scale.setScalar(0.62);
        box(15.5, 16, 1.0, i % 2 ? M.woodDark : M.wood, g, x, y, -1.2);
        c.userData.bitFile.forEach((b) => (b.visible = false));
        g.userData.locks.push(c);
      }
    }
    const setCam = (tx, ty, tz, d, az, el) => { const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180; camera.position.set(tx + d * Math.sin(a) * Math.cos(e), ty + d * Math.sin(e), tz + d * Math.cos(a) * Math.cos(e)); camera.lookAt(tx, ty, tz); camera.updateMatrixWorld(); };
    const v = new THREE.Vector3();
    const project = (x, y, z, obj) => { v.set(x, y, z); if (obj) obj.localToWorld(v); v.project(camera); return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H]; };

    // ---------- state → scene
    function draw(st) {
      Object.keys(S).forEach((k) => { S[k].visible = !!(st.show || []).includes(k); });
      ground.position.y = st.groundY != null ? st.groundY : -8;
      if (st.wood) {   // {pinsDrop 0..1 (1 = resting), keyIn 0..1, lift 0..1, slide 0..1, wiggle}
        const g = S.wood, u = g.userData, w = st.wood;
        const kx = lerp(26, 0, w.keyIn || 0), lift = 1.05 * (w.lift || 0), slide = 5.2 * (w.slide || 0) + (w.wiggle || 0);
        u.bolt.position.x = slide;
        u.key.position.set(kx + slide - 2.2, -0.7 + lift, 0);   // pegs sit under the pins when kx = 0
        u.key.visible = (w.keyIn || 0) > 0.001;
        u.pins.forEach((p, i) => {
          const pegTop = u.key.visible && kx < 0.3 && slide < 0.05 ? -0.7 + 0.85 + lift : -9;
          let bottom = Math.max(0.3, pegTop);                            // locked: pin bottom 0.9 deep inside the bolt hole (top 1.2)
          if (Math.abs(slide) > 0.05) bottom = Math.max(bottom, 1.2);    // holes moved away: pins ride on the bolt's top
          const drop = 1 - (w.pinsDrop == null ? 1 : w.pinsDrop);
          bottom += drop * 4.0;
          p.position.y = bottom + 1.5; p.material = (w.pinMat && w.pinMat[i]) ? M[w.pinMat[i]] : M.wood;
        });
      }
      if (st.ward) {   // {keyIn 0..1, turn (deg), file 0..1 (skeleton), boltOut 0..1}
        const g = S.ward, u = g.userData, w = st.ward;
        u.key.visible = (w.keyIn || 0) > 0.001; u.key.position.z = lerp(14, 0, w.keyIn || 0); u.key.rotation.z = -(w.turn || 0) * Math.PI / 180;
        u.bitFile.forEach((b) => { b.scale.z = Math.max(0.001, 1 - (w.file || 0)); b.visible = (w.file || 0) < 0.995; });
        u.bolt.position.x = 3.2 * (w.boltOut || 0);
        u.wards.forEach((m) => { m.material = w.wardMat ? M[w.wardMat] : M.ironCut; });
      }
      if (st.street) {
        S.street.userData.locks.forEach((L, i) => { const o = st.street[i] || 0, u = L.userData; u.bolt.position.x = 3.2 * clamp01((o - 0.35) / 0.4); u.key.visible = true; u.key.position.z = 0; u.key.rotation.z = -o * 360 * Math.PI / 180; });
      }
      if (st.bramah) {   // {keyIn 0..1 (key depth), picks: [0..1 per slider] (alternative to key), turn deg, gate 0..1, marks}
        const g = S.bramah, u = g.userData, b = st.bramah;
        const ki = b.keyIn || 0, K = 2.2 * clamp01((ki - 0.5) / 0.5);
        u.key.visible = ki > 0.001 && !b.picks; u.key.position.z = ki < 0.5 ? lerp(13, -0.45, ki / 0.5) : -0.45 - K;
        u.pick.visible = !!b.picks && b.pickIdx != null;
        if (u.pick.visible) { const sl = u.sliders[b.pickIdx], a = sl.a, pz = -0.45 - (b.picks[b.pickIdx] || 0) * sl.need; u.pick.position.set(1.6 * Math.cos(a), 1.6 * Math.sin(a), pz + 4.5); }
        let aligned = true;
        u.sliders.forEach((s, i) => {
          let push = b.picks ? (b.picks[i] || 0) * s.need : Math.min(s.need, Math.max(0, K - (2.2 - s.need)));
          if (b.over && b.over[i]) push += b.over[i];
          s.g.position.z = -0.45 - push;
          const ok = Math.abs(push - s.need) < 0.06; if (!ok) aligned = false;
          s.mark.visible = !!b.marks; s.mark.material = ok ? M.ok : M.bad;
        });
        const turn = aligned ? (b.turn || 0) : Math.max(-2, Math.min(2, b.turn || 0));
        u.core.rotation.z = -turn * Math.PI / 180; u.key.rotation.z = u.core.rotation.z;
        u.gate.visible = (b.gate || 0) > 0.01;
        S.bramah.userData.aligned = aligned;
      }
      Object.values(S).forEach((o) => { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); });
      if (st.place) Object.entries(st.place).forEach(([k, p]) => { S[k].position.set(p[0] || 0, p[1] || 0, p[2] || 0); S[k].rotation.set(p[4] || 0, p[3] || 0, 0); S[k].scale.setScalar(p[5] == null ? 1 : p[5]); });
      setCam(...st.cam);
      renderer.render(scene, camera);
    }
    return { draw, project, S, camera };
  }
  return { mount };
})();
if (typeof window !== 'undefined') window.LocksWhy = LocksWhy;
