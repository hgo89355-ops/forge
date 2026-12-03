/* Lock3DLong — the Short's 3D pin-tumbler cutaway, re-staged for the 16:9 long video ("inside your lock").
 * Same geometry (window.LOCK_GEO, CSG-cut housing + plug), same physics (LockCutaway.stacks: a pin stack moves only as far
 * as the key pushes it; the plug turns only when every gap sits on the shear line). Light-grey studio look (channel v4).
 *   const L = Lock3DLong.mount(canvas, {w, h});  L.renderAt(t, T, t0, t1) → overlay SVG string (labels), draws WebGL.
 */
const Lock3DVert = (function () {
  const INK = '#15171C', BLUE = '#1F4FE0', RED = '#E0393E', GREEN = '#1E9E57';
  const RIGHT = [4, 6, 2, 7, 3], WRONG = [4, 6, 4, 7, 3];   // wrong key: pin 3 cut two steps (0.76 mm) too deep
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
    const DK = opts.dk || 1.9; const setCam = (tx, ty, tz, d, az, el) => { d *= DK; const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180; camera.position.set(tx + d * Math.sin(a) * Math.cos(e), ty + d * Math.sin(e), tz + d * Math.cos(a) * Math.cos(e)); camera.lookAt(tx, ty, tz); camera.updateMatrixWorld(); };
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

    function renderAt(t, T, t0, t1) {
      const A = (id, w) => wordT(id, w, T);
      let o = '', keySt = null, turnReq = 0, showShear = 0, shearState = 'neutral', gap = [0, 0, 0, 0, 0], springPush = 0, cross = 0;
      if (t < T.y5[0] - 0.12) {   // hook + 'shrank into a small metal cylinder': right key in, every gap on the line; it turns
        keySt = { s: lerp(14, 0, o3(win(t, t0, t0 + 0.5))), bitting: RIGHT }; showShear = 0; gap = [0, 0, 0, 0, 0];
        const cv = (window.PIN_HOOK_CAM || ((u) => [12, 4, 0, lerp(70, 54, u), lerp(-20, 20, u), lerp(16, 8, u)]))(win(t, t0, t1), t);
        setCam(...cv);
        if (window.PIN_TURN_AT != null) turnReq = 72 * Math.min(1, sp(win(t, window.PIN_TURN_AT, window.PIN_TURN_AT + 0.45), 0.8));
      } else
      // shot 1 (y5): pins, springs, the cylinder can't turn
      if (t < T.y6[0]) {
        const u = win(t, T.y5[0] - 0.12, T.y6[0]);
        camLerp(u, [14, 6.5, 0, 92, 34, 12], [14, 6.8, 0, 72, 18, 9]);
        o += label('KEY PINS', [5.84, 1.5, 1.45], 260, 1110, win(t, A('y5', 'pins') - 0.05, A('y5', 'pins') + 0.2), { color: BLUE });
        o += label('DRIVER PINS', [9.8, 9.2, 1.45], 300, 380, win(t, A('y5', 'pairs') - 0.05, A('y5', 'pairs') + 0.2), { color: '#C21F25' });
        o += label('SPRINGS', [17.72, 14.8, 1.2], 760, 330, win(t, A('y5b', 'springs') - 0.05, A('y5b', 'springs') + 0.2));
        springPush = win(t, A('y5b', 'springs'), A('y5b', 'springs') + 0.2) * (1 - win(t, A('y5', 'blocking'), A('y5', 'blocking') + 0.2));
        const tb = A('y5c', 'cant');
        showShear = win(t, tb - 0.1, tb + 0.2); shearState = t > tb ? 'bad' : 'neutral';
        turnReq = t > A('y5c', 'turn') - 0.2 ? 20 * Math.sin((t - A('y5c', 'turn') + 0.2) * 26) : 0;
        if (t > tb) o += label('BLOCKED', [13.76, G.shear, 1.5], 760, 1060, win(t, tb, tb + 0.2), { color: RED });
      } else if (t < T.y7[0]) {   // shot 2 (y6): the right key slides in, lifts every pin to the line
        const tk = A('y6', 'right'), s = lerp(26, 0, o3(win(t, tk - 0.1, A('y6', 'lifts') + 0.5)));
        keySt = { s, bitting: RIGHT };
        const tg = A('y6b', 'gaps'), tl = A('y6c', 'shear');
        if (t < tg) camLerp(win(t, T.y6[0], tg), [Math.min(G.tipLen - s, 14) - 2, 3, 0, 80, 26, 8], [13.76, 5.8, 0, 46, 16, 6]);
        else camLerp(win(t, tg, T.y6c[1]), [13.76, 6.2, 0, 50, 14, 6], [14, 6.35, 0, 64, 8, 5]);
        o += label('RIGHT HEIGHT', [13.76 + 1.6, G.shear, 1.2], 720, 420, win(t, A('y6', 'height') - 0.1, A('y6', 'height') + 0.15) * (1 - win(t, tg, tg + 0.2)), { color: GREEN });
        showShear = win(t, tg - 0.3, tg); shearState = t > tg ? 'ok' : 'neutral';
        gap = [0, 1, 2, 3, 4].map((i) => win(t, tg + i * 0.1, tg + 0.15 + i * 0.1));
        o += label('SHEAR LINE', [27, G.shear, 0.2], 740, 1120, win(t, tl - 0.05, tl + 0.2), { color: GREEN });
      } else if (t < (T.y8 ? T.y8[0] : 1e9)) {   // shot 3 (y7): click — it turns
        keySt = { s: 0, bitting: RIGHT }; showShear = 1; shearState = 'ok'; gap = [1, 1, 1, 1, 1];
        turnReq = 72 * Math.min(1, sp(win(t, T.y7[0] + 0.05, T.y7[0] + 0.5), 0.8));
        camLerp(win(t, T.y7[0], t1), [12, 2, 0, 86, 30, 14], [12, 2, 0, 98, 50, 20]);
        o += label('CLICK!', [29, 0, 0], 760, 420, win(t, T.y7[0], T.y7[0] + 0.15), { color: GREEN, size: 60 });
      } else if (t < (T.y9 ? T.y9[0] : 1e9)) {   // shot 4 (y8): wrong key — one pin a tiny bit off — stuck
        const s = lerp(20, 0, o3(win(t, T.y8[0], T.y8[0] + 0.55)));
        keySt = { s, bitting: WRONG, tag: true };
        const toff = A('y8b', 'high'), tst = A('y8c', 'stuck');
        camLerp(win(t, T.y8[0], T.y8c[1]), [10, 4.5, 0, 74, 26, 9], [13.76, 5.8, 0, 38, 10, 5]);
        showShear = 1; shearState = t > toff ? 'bad' : 'neutral';
        gap = [0, 0, win(t, toff - 0.2, toff), 0, 0];
        turnReq = t > tst - 0.1 ? 18 * Math.sin((t - tst + 0.1) * 26) : 0;
        o += label('1 PIN TOO HIGH', [13.76 - 1.6, G.shear - 0.4, 1.2], 330, 420, win(t, toff - 0.1, toff + 0.15), { color: RED, size: 50 });
        if (t > tst) o += label('STUCK', [24, G.shear, 0.5], 760, 1100, win(t, tst, tst + 0.2), { color: RED, size: 56 });
      } else {   // shot 5 (y9): 10 × 10 × 10 × 10 × 10 — tens of thousands of keys
        keySt = { s: 0, bitting: RIGHT }; showShear = 1; shearState = 'ok'; gap = [1, 1, 1, 1, 1];
        camLerp(win(t, T.y9[0], t1), [14, 6, 0, 78, 22, 10], [14, 5, 0, 110, 30, 14]);
        const dim = win(t, A('y9c', 'thats') - 0.3, A('y9c', 'thats'));
        o += `<rect width="${W}" height="${H}" fill="#0D1018" opacity="${f1(0.55 * dim)}"/>`;
        const tf = A('y9', 'five'), th = A('y9b', 'ten');
        let x = 960 - 2 * 170;
        for (let i = 0; i < 5; i++) {
          const a = sp(win(t, tf + i * 0.1, tf + i * 0.1 + 0.3), 0.8);
          if (a > 0) o += `<g transform="translate(${x + i * 170} 420) scale(${f1(a)})"><rect x="-62" y="-62" width="124" height="124" rx="20" fill="#FFFFFF" stroke="${INK}" stroke-width="6"/><text x="0" y="24" font-family="Inter" font-weight="900" font-size="66" text-anchor="middle" fill="${t > th ? BLUE : INK}">${t > th ? 10 : 'PIN'}</text></g>` + (i < 4 ? `<text x="${x + i * 170 + 85}" y="440" font-family="Inter" font-weight="900" font-size="54" text-anchor="middle" fill="#FFFFFF" stroke="${INK}" stroke-width="8" paint-order="stroke" opacity="${f1(win(t, th, th + 0.2))}">×</text>` : '');
        }
        const tt = A('y9c', 'tens'), ka = win(t, tt - 0.1, tt + 0.6);
        if (ka > 0) {
          for (let i = 0; i < 30; i++) { const a = clamp01(ka * 2 - (i % 10) * 0.06 - Math.floor(i / 10) * 0.1); if (a <= 0) continue;
            const kx = 240 + (i % 10) * 160, ky = 640 + Math.floor(i / 10) * 70, sc = 0.8 * sp(a, 0.8);
            o += `<g transform="translate(${kx} ${ky}) scale(${f1(sc)})"><circle cx="-30" cy="0" r="20" fill="${i % 4 ? '#D3D9E0' : '#D8AD4F'}" stroke="${INK}" stroke-width="5"/><path d="M-12,-7 L50,-7 L56,0 L50,6 L44,12 L38,6 L30,13 L22,6 L14,11 L-12,7Z" fill="${i % 4 ? '#D3D9E0' : '#D8AD4F'}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>`; }
          o += `<text x="960" y="300" font-family="Inter" font-weight="900" font-size="80" text-anchor="middle" fill="#FFD21F" stroke="${INK}" stroke-width="12" paint-order="stroke" opacity="${f1(win(t, tt, tt + 0.2))}">TENS OF THOUSANDS OF KEYS</text>`;
        }
      }
      // ---- apply lock state (physics)
      const ks = keySt || { s: 60, bitting: RIGHT };
      const stacks = LockCutaway.stacks(keySt);
      const aligned = !!keySt && Math.abs(ks.s) < 0.02 && stacks.every((p) => Math.abs(p.gap) < G.TOL);
      const turn = aligned ? turnReq : Math.max(-2.2, Math.min(2.2, turnReq));
      plugG.rotation.x = (-turn * Math.PI) / 180;
      keyMesh.visible = !!keySt; keyMesh.geometry = keyGeometry(ks.bitting); keyMesh.position.x = -ks.s; tag.visible = !!ks.tag;
      const cosT = Math.cos((turn * Math.PI) / 180);
      stacks.forEach((p, i) => {
        keyPins[i].position.set(p.x, p.kb, 0);
        let db = p.db; if (Math.abs(turn) > 2.3) db = Math.max(db, G.shear);
        drivers[i].position.set(p.x, db + G.driverLen / 2, 0);
        const dt = db + G.driverLen;
        springs[i].position.set(p.x, dt, 0); springs[i].scale.set(1, Math.max(0.3, (G.chamberTop - dt) * (1 - 0.12 * springPush * Math.sin(t * 30) ** 2)), 1);
        const ga = gap[i] || 0; rings[i].visible = ga > 0.01; rings[i].position.set(p.x, p.kt * cosT, 0); rings[i].scale.setScalar(0.6 + 0.4 * ga);
        rings[i].material = Math.abs(p.gap) < G.TOL ? M.ok : M.bad;
      });
      shear.visible = showShear > 0.01; const sl = 32 * Math.min(1, showShear); shear.scale.x = Math.max(0.01, sl); shear.position.x = -1.2 + sl / 2;
      shear.material = shearState === 'ok' ? M.ok : shearState === 'bad' ? M.bad : M.yellow;
      renderer.render(scene, camera);
      // flash in from the keyhole dive (first 0.25 s)
      const fin = 0;
      if (fin > 0) o = `<rect width="${W}" height="${H}" fill="#0B0906" opacity="${f1(fin)}"/>` + o;
      return o;
    }
    return { renderAt };
  }
  return { mount };
})();
if (typeof window !== 'undefined') window.Lock3DVert = Lock3DVert;
