/* Lock3DMaster — the same 3D pin-tumbler cutaway (Lock3DLong geometry), with MASTER WAFERS: in chambers 2 and 4 the key
 * pin is split by a thin wafer, so each of those stacks has TWO places that can sit on the shear line → Otto's key
 * (change key) and the master key both turn the plug. Physics: a stack only moves as far as the key lifts it.
 * Same geometry (window.LOCK_GEO, CSG-cut housing + plug), same physics (LockCutaway.stacks: a pin stack moves only as far
 * as the key pushes it; the plug turns only when every gap sits on the shear line). Light-grey studio look (channel v4).
 *   const L = Lock3DLong.mount(canvas, {w, h});  L.renderAt(t, T, t0, t1) → overlay SVG string (labels), draws WebGL.
 */
const Lock3DMaster = (function () {
  const INK = '#15171C', BLUE = '#1F4FE0', RED = '#E0393E', GREEN = '#1E9E57';
  const RIGHT = [4, 6, 2, 7, 3], MASTER = [4, 3, 2, 4, 3], WAFER = [false, true, false, true, false];   // master cut 3 steps (1.14 mm) shallower at the wafer pins   // wrong key: pin 3 cut two steps (0.76 mm) too deep
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const win = (t, a, b) => clamp01((t - a) / (b - a));
  const lerp = (a, b, u) => a + (b - a) * u;
  const io = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const o3 = (u) => 1 - Math.pow(1 - u, 3);
  const sp = (u, k = 1) => (u <= 0 ? 0 : 1 - Math.exp(-6 * u) * Math.cos(11 * k * u));
  const f1 = (n) => n.toFixed(1);
  const mix = (u) => 0.65 * u + 0.35 * io(clamp01(u));   // camera never fully stops
  function mount(canvas, opts) {
    const W = opts.w, H = opts.h, G = LockCutaway.geometry;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1); renderer.setSize(W, H, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0xdfe3e8);
    { const env = new THREE.Scene(); env.add(new THREE.Mesh(new THREE.BoxGeometry(100, 100, 100), new THREE.MeshBasicMaterial({ color: 0x9aa1aa, side: THREE.BackSide })));
      const soft = (w, h, x, y, z, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
      soft(60, 30, -30, 40, 20, 0xffffff); soft(40, 40, 45, 10, 30, 0xe9eef5); soft(80, 10, 0, -45, 0, 0x5a6068); soft(30, 60, 0, 10, -48, 0xd0d6de);
      scene.environment = new THREE.PMREMGenerator(renderer).fromScene(env, 0.02).texture; }
    const camera = new THREE.PerspectiveCamera(30, W / H, 1, 4000);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a9099, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-60, 120, 120); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 10, far: 400 }); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.05; key.shadow.radius = 4; scene.add(key);
    const rim = new THREE.DirectionalLight(0xdfe8ff, 0.9); rim.position.set(80, 60, -90); scene.add(rim);
    const fill = new THREE.DirectionalLight(0xffffff, 0.6); fill.position.set(90, 20, 80); scene.add(fill);
    const std = (c, m, r, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, metalness: m, roughness: r }, extra));
    const M = { steel: std(0xa9b1bb, 0.85, 0.32), steelBore: std(0x7c848e, 0.8, 0.5), steelCut: std(0xc4cad2, 0.15, 0.62), brass: std(0xd8ad4f, 0.9, 0.3), brassBore: std(0xc69a45, 0.85, 0.45), brassCut: std(0xead08c, 0.35, 0.5),
      keyPin: std(0x1f4fe0, 0.35, 0.3), driver: std(0xd7262b, 0.35, 0.32), spring: std(0xb4bac2, 1.0, 0.22), key: std(0xd3d9e0, 0.95, 0.26), tag: std(0xe0393e, 0.1, 0.5),
      yellow: std(0xf2c230, 0.1, 0.4, { emissive: 0xf2c230, emissiveIntensity: 0.35 }), ok: std(0x1e9e57, 0.1, 0.4, { emissive: 0x1e9e57, emissiveIntensity: 0.35 }), bad: std(0xe0393e, 0.1, 0.4, { emissive: 0xe0393e, emissiveIntensity: 0.35 }) };
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.ShadowMaterial({ opacity: 0.16 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -11.6; ground.receiveShadow = true; scene.add(ground);
    const loader = new THREE.BufferGeometryLoader();
    const fromGeo = (name, mm) => { const g = loader.parse(window.LOCK_GEO[name].json); const m = new THREE.Mesh(g, window.LOCK_GEO[name].mats.map((n) => mm[n])); m.castShadow = m.receiveShadow = true; return m; };
    const lockRoot = new THREE.Group(); scene.add(lockRoot);
    lockRoot.add(fromGeo('housing', { body: M.steel, bore: M.steelBore, cut: M.steelCut }));
    const plugG = new THREE.Group(); lockRoot.add(plugG); plugG.add(fromGeo('plug', { body: M.brass, bore: M.brassBore, cut: M.brassCut }));
    { const cam = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 2, 32), M.brass); cam.rotation.z = Math.PI / 2; cam.position.set(29.5, 0, 0); plugG.add(cam);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(1.6, 8, 1.2), M.brass); tail.position.set(30.3, -3, 0); plugG.add(tail); }
    const keyPins = [], drivers = [], springs = [];
    LockCutaway.KEYPIN_LEN.forEach((L) => {
      const prof = [new THREE.Vector2(0, 0), new THREE.Vector2(0.35, 0), new THREE.Vector2(1.45, 0.9), new THREE.Vector2(1.45, L - 0.15), new THREE.Vector2(1.3, L), new THREE.Vector2(0, L)];
      const kp = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), M.keyPin); kp.castShadow = true; plugG.add(kp); keyPins.push(kp);
      const dp = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, G.driverLen, 32), M.driver); dp.castShadow = true; lockRoot.add(dp); drivers.push(dp);
      const pts = []; for (let j = 0; j <= 240; j++) { const a = (j / 240) * Math.PI * 2 * 8; pts.push(new THREE.Vector3(Math.cos(a) * 1.2, j / 240, Math.sin(a) * 1.2)); }
      const s = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 480, 0.16, 6), M.spring); lockRoot.add(s); springs.push(s);
    });
    const shear = new THREE.Mesh(new THREE.BoxGeometry(1, 0.32, 0.2), M.yellow); shear.position.set(0, G.shear, 0.12); lockRoot.add(shear);
    const rings = G.pinX.map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.18, 10, 40), M.ok); r.rotation.x = Math.PI / 2; lockRoot.add(r); return r; });
    const cache = {};
    function keyGeometry(bit) {
      const id = bit.join(''); if (cache[id]) return cache[id];
      const s = new THREE.Shape();
      s.moveTo(-11.5, -8.6); s.lineTo(-2.6, -8.6); s.quadraticCurveTo(-2.4, -8.6, -2.4, -7.6); s.lineTo(-2.4, -6.6); s.lineTo(0, -6.6); s.lineTo(0, G.bladeBot);
      s.lineTo(G.tipLen - 1.2, G.bladeBot); s.lineTo(G.tipLen, G.bladeBot + 1.2);
      for (let u = G.tipLen; u >= 0; u -= 0.1) s.lineTo(u, G.bladeBot + LockCutaway.keyHeight(Math.max(0, u), bit));
      s.lineTo(0, 3.9); s.lineTo(-2.4, 3.9); s.lineTo(-2.4, 6.6); s.quadraticCurveTo(-2.4, 7.6, -3.4, 7.6); s.lineTo(-11.5, 7.6);
      s.quadraticCurveTo(-15.5, 7.6, -15.5, 3.6); s.lineTo(-15.5, -4.6); s.quadraticCurveTo(-15.5, -8.6, -11.5, -8.6);
      const hole = new THREE.Path(); hole.absarc(-12.2, 3.6, 1.7, 0, Math.PI * 2, true); s.holes.push(hole);
      const g = new THREE.ExtrudeGeometry(s, { depth: 1.7, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.2, bevelSegments: 2, curveSegments: 24 }); g.translate(0, 0, -0.85);
      return (cache[id] = g);
    }
    const keyMesh = new THREE.Mesh(keyGeometry(RIGHT), M.key); keyMesh.castShadow = true; plugG.add(keyMesh);
    const tag = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.4, 2.4), M.tag); tag.position.set(-11.6, -5.2, 0); keyMesh.add(tag);
    const setCam = (tx, ty, tz, d, az, el) => { const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180; camera.position.set(tx + d * Math.sin(a) * Math.cos(e), ty + d * Math.sin(e), tz + d * Math.cos(a) * Math.cos(e)); camera.lookAt(tx, ty, tz); camera.updateMatrixWorld(); };
    const camLerp = (u, a, b) => setCam(...a.map((v, i) => lerp(v, b[i], mix(u))));
    const v = new THREE.Vector3();
    const project = (x, y, z) => { v.set(x, y, z).project(camera); return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H]; };
    function label(text, anchor, bx, by, a, opt = {}) {
      if (a <= 0.01) return '';
      const p = project(...anchor), fs = opt.size || 44, w = text.length * fs * 0.62 + 46, h = fs + 30, k = 0.75 + 0.25 * sp(a, 0.8);
      return `<g opacity="${f1(clamp01(a * 2))}"><path d="M${f1(bx)},${f1(by)} L${f1(p[0])},${f1(p[1])}" stroke="${INK}" stroke-width="4"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="9" fill="${opt.color || INK}" stroke="${INK}" stroke-width="3"/>` +
        `<g transform="translate(${f1(bx)} ${f1(by)}) scale(${f1(k)})"><rect x="${f1(-w / 2)}" y="${f1(-h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="14" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/><text x="0" y="${f1(fs * 0.36)}" font-family="Inter" font-weight="900" font-size="${fs}" fill="${opt.color || INK}" text-anchor="middle">${text}</text></g></g>`;
    }
    const titleTag = (text, a) => a <= 0.01 ? '' : `<g transform="translate(56 52)" opacity="${f1(clamp01(a * 2))}"><rect x="0" y="0" width="${40 + text.length * 30}" height="84" rx="16" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/><rect x="0" y="0" width="20" height="84" rx="9" fill="#1E5BFF"/><text x="${f1(30 + text.length * 15)}" y="58" font-family="Inter" font-weight="900" font-size="46" fill="${INK}" text-anchor="middle">${text}</text></g>`;
    const wordT = (id, txt, T) => { const ws = (window.LL_WORDS || []).filter((w) => w.line === id); const w = ws.find((q) => q.t.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(txt)); return w ? w.s : T[id][0]; };

    const G2 = LockCutaway.geometry, WT = 3 * G2.step;   // wafer thickness = 1.14 mm
    const wafers = WAFER.map((on) => { if (!on) return null; const m = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, WT, 32), M.yellow); m.castShadow = true; return m; });
    const waferRing = G.pinX.map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.18, 10, 40), M.ok); r.rotation.x = Math.PI / 2; lockRoot.add(r); return r; });
    const keyBlue = M.keyPin, waferQuiet = std(0x1f4fe0, 0.35, 0.3);
    // shots by narration line; returns SVG labels; draws WebGL
    function renderAt(t, T, t0, t1) {
      const A = (id, w) => wordT(id, w, T);
      let o = '', keySt = null, turnReq = 0, showShear = 0, shearState = 'neutral', gap = [0, 0, 0, 0, 0], gap2 = [0, 0, 0, 0, 0], master = false, waferGlow = 0;
      if (t < T.k5[0]) {                 // k4: pins sit in pairs (wafers look like part of the blue key pins for now)
        camLerp(win(t, t0, T.k5[0]), [14, 6.5, 0, 96, 30, 12], [14, 6.8, 0, 76, 18, 9]);
        o += label('KEY PINS', [5.84, 1.5, 1.45], 270, 1300, win(t, A('k4', 'pins') - 0.05, A('k4', 'pins') + 0.2), { color: BLUE });
        o += label('DRIVER PINS', [9.8, 9.2, 1.45], 300, 520, win(t, A('k4', 'pairs') - 0.05, A('k4', 'pairs') + 0.2), { color: '#C21F25' });
      } else if (t < T.k6[0]) {          // k5: Otto's key lifts every gap to the line → it turns
        const s = lerp(26, 0, o3(win(t, T.k5[0], A('k5', 'gap') + 0.2)));
        keySt = { s, bitting: RIGHT };
        camLerp(win(t, T.k5[0], T.k6[0]), [12, 4, 0, 86, 24, 8], [13.76, 5.8, 0, 62, 14, 6]);
        const tg = A('k5', 'line'); showShear = win(t, tg - 0.3, tg); shearState = t > tg ? 'ok' : 'neutral';
        gap = [0, 1, 2, 3, 4].map((i) => win(t, tg + i * 0.06, tg + 0.12 + i * 0.06));
        turnReq = 60 * Math.min(1, sp(win(t, A('k5', 'turns') - 0.05, A('k5', 'turns') + 0.4), 0.8)) * (1 - win(t, T.k6[0] - 0.4, T.k6[0] - 0.1));
        o += label('ONE LINE', [27, G.shear, 0.2], 820, 700, win(t, tg - 0.05, tg + 0.2) * (1 - win(t, T.k6[0] - 0.3, T.k6[0])), { color: GREEN });
      } else if (t < T.k8[0]) {          // k6 + k7: the wafers light up gold; two gaps in those stacks
        keySt = { s: 0, bitting: RIGHT };
        waferGlow = win(t, A('k6', 'tiny') - 0.2, A('k6', 'tiny') + 0.1);
        camLerp(win(t, T.k6[0], T.k8[0]), [10.5, 6.3, 0, 50, 18, 6], [12, 6.3, 0, 44, 10, 4]);
        o += label('MASTER WAFER', [G.pinX[1] + 1.5, 6.35 - WT / 2, 1.2], 300, 520, win(t, A('k6', 'extra') - 0.05, A('k6', 'piece') + 0.1), { color: '#B8860B', size: 50 });
        const tg = A('k7', 'two');
        gap2 = [0, 1, 0, 1, 0].map((on, i) => on * win(t, tg + (i > 2 ? 0.1 : 0), tg + 0.2 + (i > 2 ? 0.1 : 0)));
        gap = [0, 1, 0, 1, 0].map((on, i) => on * win(t, tg + (i > 2 ? 0.1 : 0), tg + 0.2 + (i > 2 ? 0.1 : 0)));
        o += label('2 GAPS', [G.pinX[3] + 2, 6.35, 1.2], 790, 1340, win(t, A('k7', 'gaps') - 0.1, A('k7', 'gaps') + 0.15), { color: GREEN, size: 52 });
        o += label('2 KEYS WORK', [G.pinX[3] + 2, 6.35, 1.2], 790, 1500, win(t, A('k7', 'keys') - 0.1, A('k7', 'keys') + 0.15), { color: GREEN, size: 52 });
        waferGlow = Math.max(waferGlow, 1);
      } else if (t < T.k8b[0]) {         // k8: his key uses one gap (wafer rides in the plug)
        keySt = { s: 0, bitting: RIGHT }; waferGlow = 1; showShear = 1; shearState = 'ok'; gap = [1, 1, 1, 1, 1];
        camLerp(win(t, T.k8[0], T.k8b[0]), [13.76, 5.8, 0, 60, 16, 6], [13.76, 5.8, 0, 56, 12, 5]);
        turnReq = 16 * sp(win(t, T.k8[0] + 0.2, T.k8[0] + 0.6), 0.8);   // deep review: a 40° turn read as pins falling over
        o += label("OTTO'S KEY", [-8, -5, 0], 270, 1300, win(t, T.k8[0], T.k8[0] + 0.2), { color: INK });
      } else {                           // k8b: the master key (gold) uses the other gap → turns too; then every door
        const swap = win(t, T.k8b[0] - 0.05, T.k8b[0] + 0.35);
        keySt = { s: swap < 1 ? lerp(0, 26, 1 - Math.abs(2 * swap - 1)) : 0, bitting: swap < 0.5 ? RIGHT : MASTER }; master = swap >= 0.5; waferGlow = 1;
        showShear = 1; shearState = 'ok'; gap = [1, 1, 1, 1, 1];
        camLerp(win(t, T.k8b[0], t1), [13.76, 5.8, 0, 56, 12, 5], [13.76, 6.2, 0, 64, 20, 7]);
        turnReq = 18 * sp(win(t, A('k8b', 'other') - 0.1, A('k8b', 'other') + 0.4), 0.8);
        o += label('MASTER KEY', [-8, -5, 0], 270, 1300, win(t, T.k8b[0] + 0.3, T.k8b[0] + 0.5), { color: '#B8860B' });
        // "every door in the building shares it": a wall of doors lights up
        const td = A('k8b', 'every'), dim = win(t, td - 0.2, td + 0.1);
        if (dim > 0) { o += `<rect width="${W}" height="${H}" fill="#0D1018" opacity="${f1(0.6 * dim)}"/>`;
          // deep review 2026-11-29: 20 tiny icons were clutter → six big named doors, each pops a green tick
          const NAMES = ['4A', '4B', '4C', '5A', '5B', 'JANITOR'];
          for (let i = 0; i < 6; i++) { const cx = 230 + (i % 3) * 310, cy = 470 + Math.floor(i / 3) * 430, a = sp(win(t, td + i * 0.09, td + i * 0.09 + 0.25), 0.8); if (a <= 0) continue;
            o += `<g transform="translate(${cx} ${cy}) scale(${f1(a)})"><rect x="-100" y="-150" width="200" height="300" rx="10" fill="#6B4423" stroke="${INK}" stroke-width="7"/><rect x="-70" y="-120" width="140" height="110" rx="6" fill="none" stroke="#5A3A1E" stroke-width="5"/><circle cx="62" cy="10" r="13" fill="#D8AD4F" stroke="${INK}" stroke-width="4"/><text x="0" y="${NAMES[i].length > 2 ? 85 : 95}" font-family="Inter" font-weight="900" font-size="${NAMES[i].length > 2 ? 40 : 64}" text-anchor="middle" fill="#F4F1EA" stroke="${INK}" stroke-width="6" paint-order="stroke">${NAMES[i]}</text><circle cx="0" cy="-185" r="34" fill="${GREEN}" stroke="${INK}" stroke-width="6"/><path d="M-15,-185 L-4,-172 L17,-198" stroke="#FFFFFF" stroke-width="9" fill="none" stroke-linecap="round"/></g>`; }
        }
      }
      // ---- physics: stacks from the key; wafer pins split the key pin (keypin = L − WT, wafer on top)
      const ks = keySt || { s: 60, bitting: RIGHT };
      const stacks = LockCutaway.stacks(keySt);
      const okPin = (p, i) => Math.abs(p.gap) < G.TOL || (WAFER[i] && Math.abs(p.gap - WT) < G.TOL);
      const aligned = !!keySt && Math.abs(ks.s) < 0.02 && stacks.every(okPin);
      const turn = aligned ? turnReq : Math.max(-2.2, Math.min(2.2, turnReq));
      plugG.rotation.x = (-turn * Math.PI) / 180;
      keyMesh.visible = !!keySt; keyMesh.geometry = keyGeometry(ks.bitting); keyMesh.position.x = -ks.s; tag.visible = true; tag.material = master ? M.yellow : M.tag;
      keyMesh.material = master ? M.brass : M.key;
      const cosT = Math.cos((turn * Math.PI) / 180);
      stacks.forEach((p, i) => {
        const L = LockCutaway.KEYPIN_LEN[i], w = WAFER[i] ? WT : 0;
        keyPins[i].scale.y = (L - w) / L; keyPins[i].position.set(p.x, p.kb, 0);
        if (wafers[i]) {   // wafer sits on the key pin; it lives in the plug if it ends below the shear line, else in the housing
          const inPlug = p.kt <= G.shear + G.TOL; const host = inPlug ? plugG : lockRoot; if (wafers[i].parent !== host) host.add(wafers[i]);
          wafers[i].position.set(p.x, p.kt - w / 2, 0); wafers[i].material = waferGlow > 0.5 ? M.yellow : waferQuiet;
        }
        let db = p.db; if (Math.abs(turn) > 2.3) db = Math.max(db, G.shear);
        drivers[i].position.set(p.x, db + G.driverLen / 2, 0);
        const dt = db + G.driverLen;
        springs[i].position.set(p.x, dt, 0); springs[i].scale.set(1, Math.max(0.3, G.chamberTop - dt), 1);
        const ga = gap[i] || 0; rings[i].visible = ga > 0.01; rings[i].position.set(p.x, (WAFER[i] && master ? p.kt - w : p.kt) * cosT, 0); rings[i].scale.setScalar(0.6 + 0.4 * ga); rings[i].material = okPin(p, i) ? M.ok : M.bad;
        const g2 = gap2[i] || 0; waferRing[i].visible = g2 > 0.01; waferRing[i].position.set(p.x, p.kt - w, 0); waferRing[i].scale.setScalar(0.6 + 0.4 * g2); waferRing[i].material = M.ok;
      });
      shear.visible = showShear > 0.01; const sl = 32 * Math.min(1, showShear); shear.scale.x = Math.max(0.01, sl); shear.position.x = -1.2 + sl / 2;
      shear.material = shearState === 'ok' ? M.ok : shearState === 'bad' ? M.bad : M.yellow;
      renderer.render(scene, camera);
      const fin = 1 - win(t, t0, t0 + 0.25);
      if (fin > 0) o = `<rect width="${W}" height="${H}" fill="#0B0906" opacity="${f1(fin)}"/>` + o;
      return o;
    }
    return { renderAt };
  }
  return { mount };
})();
if (typeof window !== 'undefined') window.Lock3DMaster = Lock3DMaster;
