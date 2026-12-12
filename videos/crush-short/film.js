/* Crush Short (2026-12-12) — "The laugh test". Zack D Films-like realistic 3D classroom, all built in code (Three.js).
 * Owner's own observation (not science): "When a whole class laughs, the first person you look at is usually your crush."
 * Story: tested it → teacher trips → Jake looks at Mia, Mia at Jake → I look at Mia… who is still looking at Jake.
 * window.renderAt(t) draws frame t. */
(function () {
  const W = 1080, H = 1920, EX = window.EX, WORDS = window.LW_WORDS, T = window.LW_LINES;
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const clamp01 = (x) => Math.max(0, Math.min(1, x)), lerp = (a, b, u) => a + (b - a) * u;
  const sm = (u) => { u = clamp01(u); return u * u * (3 - 2 * u); };
  const io = (u) => { u = clamp01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const seg = (t, a, b) => clamp01((t - a) / (b - a));
  const back = (u) => { u = clamp01(u); const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
  const L0 = (id) => T[id][0], L1 = (id) => T[id][1];
  const A = (line, word) => { const f = WORDS.find((x) => x.line === line && x.t.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(word)); return f ? f.s : T[line][0]; };
  function rng(seed) { let r = seed || 7; return () => ((r = (r * 9301 + 49297) % 233280) / 233280); }
  function canvasTex(fn, w = 512, h = 512, rep = [1, 1]) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  const woodTex = (base, dark, seed, rep) => canvasTex((g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
    for (let i = 0; i < 110; i++) { const x = r() * w; g.strokeStyle = dark; g.globalAlpha = 0.05 + r() * 0.13; g.lineWidth = 1 + r() * 3; g.beginPath();
      for (let y = 0; y <= h; y += 16) g.lineTo(x + Math.sin(y / 70 + i) * 5 + Math.sin(y / 19 + i * 3) * 1.5, y); g.stroke(); }
    g.globalAlpha = 1; }, 512, 512, rep);
  const floorTex = canvasTex((g, w, h) => { const r = rng(3);
    for (let i = 0; i < 8; i++) { const k = 150 + r() * 40 | 0; g.fillStyle = `rgb(${k},${k * 0.72 | 0},${k * 0.48 | 0})`; g.fillRect(i * 64, 0, 64, h);
      g.fillStyle = 'rgba(40,20,5,0.35)'; g.fillRect(i * 64, 0, 2, h); for (let j = 0; j < 40; j++) { g.fillStyle = `rgba(60,30,10,${0.05 + r() * 0.08})`; g.fillRect(i * 64 + r() * 60, r() * h, 2, 20 + r() * 80); } } }, 512, 512, [6, 6]);

  // ---------- renderer ----------
  const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xcfc6b4);
  const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new EX.RoomEnvironment(renderer), 0.04).texture;
  scene.environmentIntensity = 0.55;
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.02, 100);
  scene.add(new THREE.HemisphereLight(0xfff4e2, 0x6b5440, 0.45));
  const sun = new THREE.DirectionalLight(0xffe2b8, 2.6); sun.position.set(7, 6, 2.5); sun.target.position.set(0, 0.6, -1); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 }); sun.shadow.bias = -0.0005; sun.shadow.radius = 6; sun.shadow.blurSamples = 12;
  scene.add(sun, sun.target);
  const key = new THREE.DirectionalLight(0xffffff, 0.9); key.position.set(-1.5, 2.5, 6); scene.add(key);   // soft front fill (faces)
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EX.EffectComposer(renderer, rt); composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new EX.RenderPass(scene, camera));
  const bokeh = new EX.BokehPass(scene, camera, { focus: 2, aperture: 0.004, maxblur: 0.01 }); composer.addPass(bokeh);
  composer.addPass(new EX.OutputPass());
  const grade = new EX.ShaderPass({ uniforms: { tDiffuse: { value: null }, seed: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float seed; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
      void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = vUv - 0.5; d.x *= 0.6; c.rgb *= 1.0 - 0.3 * smoothstep(0.2, 0.62, length(d));
        c.rgb = mix(c.rgb, c.rgb * vec3(1.04, 1.0, 0.94), 0.6); c.rgb += (h(vUv * 1000.0) - 0.5) * 0.03; gl_FragColor = c; }` });
  composer.addPass(grade);

  // ---------- materials ----------
  const phys = (o) => new THREE.MeshPhysicalMaterial(o);
  const skinM = (c) => phys({ color: c, roughness: 0.48, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xff9f8a), clearcoat: 0.08, clearcoatRoughness: 0.6 });
  const cloth = (c) => phys({ color: c, roughness: 0.85, sheen: 0.5, sheenRoughness: 0.8, sheenColor: new THREE.Color(0xffffff) });
  const hairM = (c) => phys({ color: c, roughness: 0.55, sheen: 0.8, sheenRoughness: 0.35, sheenColor: new THREE.Color(0x8a6a50) });
  const M = { white: phys({ color: 0xf4f1ec, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 }), pupil: phys({ color: 0x050505, roughness: 0.1, clearcoat: 1 }),
    mouth: phys({ color: 0x4a1418, roughness: 0.7 }), teeth: phys({ color: 0xf6f2ea, roughness: 0.3, clearcoat: 0.6 }), lip: phys({ color: 0xc4806f, roughness: 0.5, clearcoat: 0.2 }),
    desk: phys({ map: woodTex('#c79a63', '#6e4a28', 11, [1, 1]), roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.25 }),
    metal: phys({ color: 0x585e66, metalness: 0.9, roughness: 0.35 }), chair: phys({ color: 0x2f5d8a, roughness: 0.4, clearcoat: 0.6 }),
    wall: phys({ color: 0xe7dcc6, roughness: 0.95 }), wallLow: phys({ color: 0x8aa9a0, roughness: 0.8 }), floor: phys({ map: floorTex, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2 }),
    board: phys({ map: canvasTex((g, w, h) => { g.fillStyle = '#23372e'; g.fillRect(0, 0, w, h); g.globalAlpha = 0.08; const r = rng(4); for (let i = 0; i < 300; i++) { g.fillStyle = '#fff'; g.fillRect(r() * w, r() * h, 40 * r(), 2); }
      g.globalAlpha = 0.85; g.fillStyle = '#f4f1e6'; g.font = '700 70px "Comic Sans MS", Arial'; g.fillText('Newton\'s Laws', 40, 110); g.font = '500 46px Arial'; g.fillText('F = m × a', 60, 200); g.fillText('Quiz on Friday!', 60, 280); }, 1024, 512), roughness: 0.9 }),
    frame: phys({ color: 0xf2efe8, roughness: 0.5 }), glow: new THREE.MeshBasicMaterial({ color: 0xfff6e2 }), paper: phys({ color: 0xfbfaf5, roughness: 0.8, side: THREE.DoubleSide }),
    bin: phys({ color: 0x3d4a57, metalness: 0.6, roughness: 0.4 }), glass: phys({ color: 0x222222, metalness: 1, roughness: 0.2 }), shoe: phys({ color: 0x1d1d1f, roughness: 0.5, clearcoat: 0.5 }),
    trouser: cloth(0x3a3f4a), cardigan: cloth(0x7b5c3e) };
  const irisTex = (c1, c2) => canvasTex((g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, w * 0.1, w / 2, h / 2, w / 2); gr.addColorStop(0, c1); gr.addColorStop(0.75, c2); gr.addColorStop(1, '#151008');
    g.fillStyle = gr; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill(); const r = rng(2); g.globalAlpha = 0.35;
    for (let i = 0; i < 120; i++) { const a = r() * 7; g.strokeStyle = r() > 0.5 ? '#000' : c1; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * w * 0.12, h / 2 + Math.sin(a) * w * 0.12); g.lineTo(w / 2 + Math.cos(a) * w * 0.48, h / 2 + Math.sin(a) * w * 0.48); g.stroke(); } }, 128, 128);

  const mesh = (geo, mat, x = 0, y = 0, z = 0, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; if (parent) parent.add(m); return m; };
  const sph = (r, ws = 32, hs = 20) => new THREE.SphereGeometry(r, ws, hs);
  function limb(a, b, r, mat, parent) { const d = b.clone().sub(a), len = d.length(); const m = mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, len), 6, 14), mat, 0, 0, 0, parent);
    m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); return m; }

  // ---------- a person ----------
  function person(o) {
    const g = new THREE.Group(), skin = skinM(o.skin), shirt = cloth(o.shirt), hair = hairM(o.hairC);
    const torso = new THREE.Group(); g.add(torso);
    const body = mesh(new THREE.CapsuleGeometry(0.15, 0.2, 8, 20), shirt, 0, 0.27, 0, torso); body.scale.set(1.25, 1, 0.72);
    mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.1, 16), skin, 0, 0.5, 0, torso);
    const head = new THREE.Group(); head.position.set(0, 0.62, 0.005); torso.add(head);
    const skull = mesh(sph(0.1, 48, 32), skin, 0, 0, 0, head); skull.scale.set(0.9, 1.1, 0.98);
    const jaw = mesh(sph(0.07, 40, 24), skin, 0, -0.048, 0.018, head); jaw.scale.set(0.95, 0.8, 0.9);
    const nose = mesh(sph(0.017, 20, 14), skin, 0, -0.008, 0.096, head); nose.scale.set(0.8, 1.25, 1);
    [-1, 1].forEach((s) => { const e = mesh(sph(0.022, 16, 12), skin, s * 0.09, -0.004, -0.004, head); e.scale.set(0.42, 1, 0.75); });
    const eyes = [], lidsU = [], lidsL = [], brows = [];
    const iris = new THREE.MeshPhysicalMaterial({ map: irisTex(o.eye1 || '#7a5232', o.eye2 || '#3b2414'), roughness: 0.15, clearcoat: 1 });
    [-1, 1].forEach((s) => {
      const sock = new THREE.Group(); sock.position.set(s * 0.034, 0.014, 0.0815); head.add(sock);
      const eye = new THREE.Group(); sock.add(eye); mesh(sph(0.0125, 32, 20), M.white, 0, 0, 0, eye);
      const ir = mesh(new THREE.CircleGeometry(0.0062, 32), iris, 0, 0, 0.0121, eye); ir.castShadow = false;
      const pu = mesh(new THREE.CircleGeometry(0.0026, 24), M.pupil, 0, 0, 0.01225, eye); pu.castShadow = false;
      const lu = mesh(new THREE.SphereGeometry(0.0134, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), skin, 0, 0, 0, sock);
      const ll = mesh(new THREE.SphereGeometry(0.0132, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), skin, 0, 0, 0, sock);
      const br = mesh(new THREE.CapsuleGeometry(0.0042, 0.022, 4, 8), hair, s * 0.002, 0.03, 0.012, sock); br.rotation.z = Math.PI / 2;
      eyes.push(eye); lidsU.push(lu); lidsL.push(ll); brows.push([br, s]);
    });
    // mouth: lips line (smile arc) + open cavity with teeth
    const mouth = new THREE.Group(); mouth.position.set(0, -0.056, 0.0905); head.add(mouth);
    const lips = mesh(new THREE.TorusGeometry(0.02, 0.0019, 8, 24, Math.PI * 0.62), M.lip, 0, 0.012, 0, mouth); lips.rotation.z = Math.PI + Math.PI * 0.19;
    const cav = mesh(sph(0.02, 24, 16), M.mouth, 0, 0, -0.004, mouth); const teeth = mesh(new THREE.BoxGeometry(0.026, 0.006, 0.01), M.teeth, 0, 0.006, 0.006, mouth);
    // hair
    const cap = mesh(new THREE.SphereGeometry(0.106, 48, 24, 0, Math.PI * 2, 0, o.hair === 'long' ? 1.45 : 1.3), hair, 0, 0.012, -0.01, head); cap.scale.set(0.93, 1.1, 1.02); cap.rotation.x = -0.38;
    const r = rng(o.seed || 5);
    if (o.hair === 'curly') for (let i = 0; i < 70; i++) { const th = r() * 1.25, ph = r() * Math.PI * 2; if (Math.cos(ph) > 0.55 && th > 0.9) continue;
      mesh(sph(0.022 + r() * 0.012, 12, 10), hair, Math.sin(th) * Math.sin(ph) * 0.1, 0.02 + Math.cos(th) * 0.11, Math.sin(th) * Math.cos(ph) * 0.1 - 0.012, head); }
    if (o.hair === 'long') { const bk = mesh(new THREE.CapsuleGeometry(0.085, 0.16, 8, 20), hair, 0, -0.1, -0.045, head); bk.scale.set(1.15, 1, 0.6);
      [-1, 1].forEach((s) => { const st = mesh(new THREE.CapsuleGeometry(0.026, 0.13, 6, 12), hair, s * 0.086, -0.06, 0.012, head); st.rotation.z = s * 0.08; }); }
    if (o.glasses) [-1, 1].forEach((s) => { const rim = mesh(new THREE.TorusGeometry(0.019, 0.0024, 8, 28), M.glass, s * 0.034, 0.014, 0.093, head); });
    if (o.phones) { const hp = mesh(new THREE.TorusGeometry(0.075, 0.012, 10, 32, Math.PI), cloth(0x1f6fe0), 0, 0.46, 0.0, torso); hp.rotation.x = -1.35; }
    // arms
    const arms = new THREE.Group(); torso.add(arms);
    const armPose = o.stand ? [[0.21, 0.42, 0], [0.25, 0.18, 0.03], [0.24, -0.02, 0.06]] : [[0.21, 0.43, 0], [0.25, 0.2, 0.17], [0.13, 0.28, 0.38]];
    [-1, 1].forEach((s) => { const [a, b, c] = armPose.map(([x, y, z]) => V3(s * x, y, z)); limb(a, b, 0.042, shirt, arms); limb(b, c, 0.036, o.stand ? skin : shirt, arms); mesh(sph(0.04, 16, 12), skin, c.x, c.y - 0.01, c.z + 0.02, arms); });
    if (o.stand) { [-1, 1].forEach((s) => { limb(V3(s * 0.09, 0.05, 0), V3(s * 0.1, -0.78, 0), 0.06, M.trouser, g); const sh = mesh(new THREE.BoxGeometry(0.1, 0.07, 0.24), M.shoe, s * 0.1, -0.86, 0.05, g); sh.geometry.translate(0, 0, 0); }); }
    const st = { g, torso, head, eyes, lidsU, lidsL, brows, cav, teeth, lips, mouth, o };
    st.base = { x: 0, y: 0, z: 0 };
    return st;
  }
  // pose one person: look target (world), laugh 0..1, lid (0 open … 1 shut), brow (−1 angry … +1 raised), smile, headTurn share
  const tmpV = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), tmpM = new THREE.Matrix4();
  function pose(p, t, k) {
    const lg = k.laugh || 0, bob = Math.sin(t * 15 + (p.o.seed || 0)) * lg, bob2 = Math.abs(Math.sin(t * 15 + (p.o.seed || 0)));
    p.torso.position.y = 0.012 * bob; p.torso.rotation.x = -0.05 * lg + 0.03 * bob;
    // head: turn toward target (share), plus laugh tilt
    p.g.updateMatrixWorld(true);
    const hw = new THREE.Vector3(); p.head.parent.updateMatrixWorld(true); p.head.getWorldPosition(hw);
    const tgt = k.look || hw.clone().add(V3(0, 0, 1));
    const loc = p.torso.worldToLocal(tgt.clone()).sub(p.head.position);
    const yaw = Math.atan2(loc.x, loc.z), pitch = Math.atan2(loc.y, Math.hypot(loc.x, loc.z)), sh = k.share == null ? 0.55 : k.share;
    p.head.rotation.set(-pitch * sh * 0.8 - 0.22 * lg + 0.05 * bob, yaw * sh, (k.tilt || 0) + 0.06 * lg * Math.sin(t * 3));
    p.head.updateMatrixWorld(true);
    p.eyes.forEach((e) => { const wp = new THREE.Vector3(); e.getWorldPosition(wp); const d = tgt.clone().sub(wp).normalize();
      const pl = e.parent.getWorldQuaternion(new THREE.Quaternion()).invert(); d.applyQuaternion(pl);
      // keep the iris inside a realistic range
      const yw = Math.max(-0.55, Math.min(0.55, Math.atan2(d.x, d.z))), pt = Math.max(-0.45, Math.min(0.45, Math.asin(Math.max(-1, Math.min(1, d.y)))));
      e.rotation.set(-pt, yw, 0); });
    const lid = Math.max(k.lid || 0, 0.38 * lg);
    p.lidsU.forEach((l) => { l.rotation.x = lerp(-0.95, 0.15, lid); }); p.lidsL.forEach((l) => { l.rotation.x = lerp(0.95, 0.25, Math.min(1, lid * 0.6 + 0.3 * lg)); });
    const bw = k.brow || 0; p.brows.forEach(([b, s]) => { b.position.y = 0.03 + 0.006 * bw + 0.004 * lg; b.rotation.z = Math.PI / 2 + s * (bw < 0 ? 0.25 * bw : 0.08 * bw); });
    const open = lg * (0.55 + 0.45 * bob2) + (k.open || 0); p.cav.scale.set(1.25, Math.max(0.02, open * 0.9), 0.55); p.teeth.visible = open > 0.2; p.teeth.position.set(0, 0.0135 * Math.min(1, open), 0.0005); p.teeth.scale.set(0.85, 0.8, 1);
    const smile = k.smile == null ? 0.4 : k.smile; p.lips.scale.set(1 + 0.25 * lg, Math.max(0.15, smile + 0.6 * lg), 1); p.lips.position.y = 0.012 + 0.012 * open;
  }

  // ---------- room ----------
  const room = new THREE.Group(); scene.add(room);
  mesh(new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2), M.floor, 0, 0, -1, room);
  mesh(new THREE.PlaneGeometry(14, 4), M.wall, 0, 2, 3.0, room).rotation.y = Math.PI;      // front wall (board)
  mesh(new THREE.PlaneGeometry(14, 4), M.wall, 0, 2, -5.5, room);                          // back wall
  mesh(new THREE.PlaneGeometry(14, 1.0), M.wallLow, 0, 0.5, -5.49, room);
  const lw = mesh(new THREE.PlaneGeometry(10, 4), M.wall, -4.2, 2, -1, room); lw.rotation.y = Math.PI / 2;
  const lwl = mesh(new THREE.PlaneGeometry(10, 1), M.wallLow, -4.19, 0.5, -1, room); lwl.rotation.y = Math.PI / 2;
  mesh(new THREE.BoxGeometry(3.6, 1.3, 0.05), M.board, 0, 1.65, 2.96, room).rotation.y = Math.PI;
  mesh(new THREE.BoxGeometry(3.75, 0.08, 0.12), M.frame, 0, 0.98, 2.9, room);
  // right wall with bright windows
  const rw = new THREE.Group(); rw.position.set(4.2, 0, -1); room.add(rw);
  [-3, -0.6, 1.8].forEach((z) => { const gw = mesh(new THREE.PlaneGeometry(1.7, 1.7), M.glow, 0, 1.75, z, rw); gw.rotation.y = -Math.PI / 2; gw.castShadow = false;
    [[0, 0.88, 1.8, 0.07], [0, 2.62, 1.8, 0.07], [0, 1.75, 0.06, 1.8]].forEach(([dz, y, w, h]) => { const f = mesh(new THREE.BoxGeometry(0.08, h, w), M.frame, -0.02, y, z + dz, rw); }); });
  [[-1.2, 0.85, 1.2, 0.6], [2.2, 0.85, 1.2, 0.6]].forEach(([z, y, w]) => { const wl = mesh(new THREE.PlaneGeometry(4, 1.7), M.wall, 0, 0.85, 0, rw); wl.rotation.y = -Math.PI / 2; wl.position.set(0.01, 0.85, -0.6); });
  const rwBack = mesh(new THREE.PlaneGeometry(10, 4), M.wall, 4.22, 2, -1, room); rwBack.rotation.y = -Math.PI / 2; rwBack.material = M.wall; rwBack.visible = false;
  // desks + chairs
  function desk(x, z) { const d = new THREE.Group(); d.position.set(x, 0, z); room.add(d);
    mesh(new EX.RoundedBoxGeometry(0.72, 0.035, 0.5, 3, 0.012), M.desk, 0, 0.72, 0.32, d);
    [[-0.32, 0.12], [0.32, 0.12], [-0.32, 0.52], [0.32, 0.52]].forEach(([dx, dz]) => mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.7, 10), M.metal, dx, 0.35, dz, d));
    mesh(new EX.RoundedBoxGeometry(0.42, 0.03, 0.4, 3, 0.01), M.chair, 0, 0.44, -0.02, d);
    const bk = mesh(new EX.RoundedBoxGeometry(0.4, 0.26, 0.03, 3, 0.01), M.chair, 0, 0.74, -0.22, d); bk.rotation.x = -0.12;
    [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.15], [0.18, 0.15]].forEach(([dx, dz]) => mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.44, 8), M.metal, dx, 0.22, dz, d));
    const bookC = [0xd04a3a, 0x2f7fd8, 0xe8b23a][Math.abs(Math.round(x * 3 + z)) % 3]; const bk2 = mesh(new EX.RoundedBoxGeometry(0.2, 0.025, 0.27, 2, 0.006), phys({ color: bookC, roughness: 0.6 }), 0.17, 0.75, 0.4, d); bk2.rotation.y = 0.3;
    return d; }
  const SEATS = { a: [-1.25, 0], b: [0, 0], c: [1.25, 0], jake: [-1.25, -1.4], d: [0, -1.4], mia: [1.25, -1.4], e: [-1.25, -2.8], me: [0, -2.8], f: [1.25, -2.8] };
  const CAST = {
    a: { skin: 0xd9a27e, shirt: 0xd2493c, hairC: 0x2a1a10, hair: 'short', seed: 11 }, b: { skin: 0x8d5a3b, shirt: 0xe9e4d8, hairC: 0x120c08, hair: 'curly', seed: 22 },
    c: { skin: 0xf0c4a4, shirt: 0x5b8f4e, hairC: 0xb0782e, hair: 'long', seed: 33, eye1: '#5d8ab0', eye2: '#2a4766' },
    jake: { skin: 0xe8b592, shirt: 0xf2b134, hairC: 0x4a2c16, hair: 'short', seed: 44, eye1: '#5f8f5a', eye2: '#2b4a28' },
    d: { skin: 0xc58c64, shirt: 0x6b4fa0, hairC: 0x1a120c, hair: 'long', seed: 55 },
    mia: { skin: 0xf2c9ab, shirt: 0xf07fa2, hairC: 0x2b1810, hair: 'long', seed: 66, eye1: '#8a5a32', eye2: '#40220f' },
    e: { skin: 0xa86e48, shirt: 0x3c6e8f, hairC: 0x15100c, hair: 'short', seed: 77 }, f: { skin: 0xe2ac88, shirt: 0x9a9a9a, hairC: 0x6b4423, hair: 'curly', seed: 88 },
    me: { skin: 0xdba582, shirt: 0x1f6fe0, hairC: 0x0f0b08, hair: 'curly', seed: 99, phones: true } };
  const P = {};
  Object.entries(SEATS).forEach(([k, [x, z]]) => { desk(x, z); const p = person(CAST[k]); p.g.position.set(x, 0.45, z); scene.add(p.g); P[k] = p; });
  // teacher (standing) + bin + papers
  const teacher = person({ skin: 0xe3b08c, shirt: 0xf3efe6, hairC: 0x8e8e8e, hair: 'short', seed: 7, glasses: true, stand: true });
  const vest = mesh(new THREE.CapsuleGeometry(0.155, 0.2, 8, 20), M.cardigan, 0, 0.27, 0.0, teacher.torso); vest.scale.set(1.27, 0.95, 0.75);
  const tPivot = new THREE.Group(); scene.add(tPivot); tPivot.add(teacher.g); teacher.g.position.set(0, 0.92, 0);
  const bin = new THREE.Group(); scene.add(bin); mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.4, 24, 1, true), M.bin, 0, 0.2, 0, bin); bin.position.set(0.14, 0, 1.02);
  const papers = []; { const r = rng(12); for (let i = 0; i < 14; i++) { const pm = mesh(new THREE.PlaneGeometry(0.21, 0.29), M.paper, 0, -5, 0); scene.add(pm);
    papers.push({ m: pm, v: V3((r() - 0.3) * 1.6, 1.4 + r() * 1.6, (r() - 0.5) * 1.2), w: V3(r() * 8, r() * 8, r() * 8) }); } }
  const headPos = (k) => { const p = P[k] || teacher; p.g.updateMatrixWorld(true); const v = new THREE.Vector3(); p.head.getWorldPosition(v); return v.add(V3(0, 0.02, 0)); };
  const eyePos = (k) => { const p = P[k]; p.g.updateMatrixWorld(true); const v = new THREE.Vector3(); p.head.localToWorld(v.set(0, 0.014, 0.085)); return v; };
  const proj = (v) => { const q = v.clone().project(camera); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H, q.z]; };

  // ---------- timeline ----------
  const END = L1('l9') + 1.25;
  const S = [['eye', 0], ['me1', L1('l1') + 0.12], ['wide', L1('l2') + 0.12], ['me2', L1('l3') + 0.2], ['trip', L1('l4') + 0.15],
    ['jake', L1('l5') + 0.12], ['mia', L1('l6') + 0.12], ['me3', L1('l7') + 0.15], ['tri', L1('l8') + 0.3], ['me4', L1('l9') + 0.2]];
  const shotAt = (t) => { let k = 0; for (let i = 0; i < S.length; i++) if (t >= S[i][1]) k = i; return [S[k][0], S[k][1], k + 1 < S.length ? S[k + 1][1] : END]; };
  const camLook = (pos, tgt, fov, focus, ap) => { camera.position.copy(pos); camera.lookAt(tgt); camera.fov = fov; camera.updateProjectionMatrix();
    bokeh.uniforms.focus.value = focus != null ? focus : pos.distanceTo(tgt); bokeh.uniforms.aperture.value = ap != null ? ap : 0.004; };
  const LAUGH1 = [-1, L1('l3') + 0.4], LAUGH2 = [A('l5', 'everyone'), END];
  function laughAmt(t, k) { if (k === 'me') return 0; const off = ((CAST[k] || {}).seed || 0) % 7 * 0.05;
    const a = sm(seg(t, LAUGH1[0] + off, LAUGH1[0] + off + 0.3)) * (1 - sm(seg(t, LAUGH1[1], LAUGH1[1] + 0.6)));
    const b = sm(seg(t, LAUGH2[0] + off, LAUGH2[0] + off + 0.3)) * (1 - 0.7 * sm(seg(t, L1('l9') - 0.2, L1('l9') + 0.8)));
    return Math.max(a, b); }
  const tTrip = A('l5', 'tripped');
  function teacherPose(t) {
    const walk = seg(t, S[4][1] - 0.3, tTrip), x = lerp(-0.85, 0.0, walk); tPivot.position.set(x, 0, 1.05); tPivot.rotation.set(0, Math.PI / 2, 0);
    const fall = io(seg(t, tTrip, tTrip + 0.45)); tPivot.rotation.z = 0; tPivot.rotation.x = 0;
    teacher.g.rotation.x = 1.25 * fall; teacher.g.position.set(0, 0.92 - 0.35 * fall, 0.25 * fall);
    teacher.torso.rotation.x = 0; pose(teacher, t, { look: V3(x + 3, 1.6, 1.05), share: 0.3, open: 0.5 * fall, brow: 0.8 * fall, smile: 0.1 });
    const binTip = io(seg(t, tTrip, tTrip + 0.35)); bin.rotation.z = -1.4 * binTip; bin.position.x = 0.1 + 0.2 * binTip;
    papers.forEach((pp, i) => { const u = t - tTrip - 0.05; if (u < 0 || t > S[5][1] + 0.05) { pp.m.position.y = -5; return; }
      const g = -3.2; pp.m.position.set(x + 0.35 + pp.v.x * u * 0.6, 1.25 + pp.v.y * u * 0.55 + 0.5 * g * u * u * 0.55, 1.05 + pp.v.z * u * 0.6);
      if (pp.m.position.y < 0.01) pp.m.position.y = 0.01; pp.m.rotation.set(pp.w.x * u, pp.w.y * u, pp.w.z * u); });
  }
  // default gaze of everyone (towards the board / the teacher) + scripted looks
  function classPose(t, sh) {
    const board = V3(0, 1.5, 3), tPos = headPos('teacher'), inTrip = t >= S[4][1] - 0.3;
    Object.keys(P).forEach((k) => {
      let look = inTrip ? tPos : board, lg = laughAmt(t, k), extra = {};
      // l1/l3: people glance at someone when laughing (the observation)
      const G1 = { a: 'b', b: 'c', c: 'a', d: 'mia', e: 'jake', f: 'd', jake: 'mia', mia: 'jake' };
      if (t > LAUGH1[0] + 0.3 && t < LAUGH1[1] + 0.3 && G1[k]) look = headPos(G1[k]);
      if (k === 'mia' && t < S[1][1]) { look = V3(1.6, 1.2, 1.5).lerp(headPos('jake'), io(seg(t, 0.2, 0.75))); extra = { share: 0.45 }; }
      if (t >= A('l5', 'everyone') + 0.2) { if (k === 'jake' && t >= A('l6', 'looked') - 0.2) look = headPos('mia'); if (k === 'mia' && t >= A('l7', 'looked') - 0.2) look = headPos('jake'); }
      if (k === 'me') { lg = 0; extra = { lid: 0.42, brow: -0.25, smile: 0.12 };
        if (sh === 'me1' || sh === 'me2' || sh === 'me4') { look = camera.position.clone(); extra.share = 0.85; }
        if (sh === 'me2') extra.brow = -0.6;
        if (t >= A('l8', 'looked') - 0.15 && t < S[9][1]) { look = headPos('mia'); extra = { lid: 0.2, brow: 0.5, smile: 0.55, share: 0.6 }; }
        if (sh === 'me4') { extra.lid = 0.5; extra.brow = -0.15; extra.smile = 0.08; } }
      pose(P[k], t, Object.assign({ look, laugh: lg }, extra));
    });
  }
  function shot(t) {
    const [n, s0, s1] = shotAt(t), u = seg(t, s0, s1);
    const hm = headPos('mia'), hj = headPos('jake'), hme = headPos('me');
    switch (n) {
      case 'eye': { // frame 0: Mia's eyes, mid-laugh, sliding toward Jake; pull back to the laughing class
        const z = io(seg(t, 0.9, s1)); const f = V3(0, 0.0, 1).applyAxisAngle(V3(0, 1, 0), 0.25);
        const pos = hm.clone().add(V3(lerp(0.0, -0.35, z), lerp(-0.005, 0.4, z), lerp(0.5, 1.35, z))), tgt = hm.clone().add(V3(lerp(-0.005, -0.25, z), lerp(-0.005, -0.15, z), lerp(0.08, 0, z)));
        camLook(pos, tgt, lerp(26, 40, z), pos.distanceTo(hm), lerp(0.006, 0.003, z)); break; }
      case 'me1': case 'me2': case 'me4': { const push = n === 'me2' ? io(u) : n === 'me4' ? io(u) * 0.5 : u * 0.3;
        const pos = hme.clone().add(V3(-0.05, 0.02, lerp(1.0, 0.7, push))); camLook(pos, hme.clone().add(V3(0, -0.04, 0)), 30, pos.distanceTo(hme), 0.007); break; }
      case 'wide': { const pos = V3(lerp(-0.25, 0.25, u), 2.1, 2.7 - 0.2 * u); camLook(pos, V3(0, 0.8, -1.4), 52, pos.distanceTo(V3(0, 1, -1.4)), 0.0012); break; }
      case 'trip': { const pos = V3(0.45, 2.15, 2.9), tgt = V3(-0.15, 0.65, -0.5); camLook(pos.add(V3(0, -0.1 * u, 0)), tgt, 52, 2.4, 0.0014); break; }
      case 'jake': { const pos = hj.clone().add(V3(0.32, 0.02, 0.62)); camLook(pos, hj.clone().add(V3(0.05, -0.05, 0)), 32, pos.distanceTo(hj), 0.006); break; }
      case 'mia': { const pos = hm.clone().add(V3(-0.32, 0.02, 0.62)); camLook(pos, hm.clone().add(V3(-0.05, -0.05, 0)), 32, pos.distanceTo(hm), 0.006); break; }
      case 'me3': { const pos = hme.clone().add(V3(0.35, 0.03, 0.85)); camLook(pos, hme.clone().add(V3(0.1, -0.04, 0)), 30, pos.distanceTo(hme), 0.006); break; }
      case 'tri': { const pos = V3(0.0, 6.3, -0.2), tgt = V3(0, 0.6, -1.8); camLook(pos.add(V3(0, -0.3 * u, 0)), tgt, 56, 5.6, 0.0006); break; }
    }
    return n;
  }

  // ---------- overlay ----------
  function arrow(a, b, col, t0, t, dash = true, len) {
    const k = sm(seg(t, t0, t0 + 0.35)); if (k <= 0) return '';
    { const d = b.clone().sub(a).normalize(); a = a.clone().add(d.clone().multiplyScalar(len ? 0.1 : 0.11)); b = len ? a.clone().add(d.multiplyScalar(len)) : b.clone().sub(d.multiplyScalar(0.1)); }
    const [x0, y0] = proj(a), [x1f, y1f] = proj(b), x1 = lerp(x0, x1f, k), y1 = lerp(y0, y1f, k), ang = Math.atan2(y1 - y0, x1 - x0);
    const ah = `M${x1} ${y1} L${x1 - 38 * Math.cos(ang - 0.45)} ${y1 - 38 * Math.sin(ang - 0.45)} L${x1 - 38 * Math.cos(ang + 0.45)} ${y1 - 38 * Math.sin(ang + 0.45)} Z`;
    return `<g style="filter:drop-shadow(0 3px 4px rgba(0,0,0,.55))"><line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${col}" stroke-width="11" stroke-linecap="round" ${dash ? 'stroke-dasharray="4 22"' : ''}/><path d="${ah}" fill="${col}" stroke="#121317" stroke-width="4"/></g>`;
  }
  function tag(txt, v, t0, t, dy = -150, fixY) {
    const a = sm(seg(t, t0, t0 + 0.2)); if (a <= 0) return ''; const [x, y] = proj(v), bx = Math.min(900, Math.max(180, x)), by = fixY || Math.max(140, y + dy), w = txt.length * 36 + 70;
    return `<g opacity="${a}" font-family="Inter, Arial" transform="translate(${bx} ${by}) scale(${0.85 + 0.15 * back(seg(t, t0, t0 + 0.3))}) translate(${-bx} ${-by})">${fixY ? '' : `<line x1="${bx}" y1="${by + 40}" x2="${x}" y2="${y - 30}" stroke="#fff" stroke-width="5"/>`}
      <rect x="${bx - w / 2}" y="${by - 44}" width="${w}" height="88" rx="44" fill="#fff" stroke="#121317" stroke-width="6"/><text x="${bx}" y="${by + 16}" text-anchor="middle" font-weight="900" font-size="50" fill="#121317">${txt}</text></g>`;
  }
  function heart(v, t0, t) { const a = sm(seg(t, t0, t0 + 0.25)); if (a <= 0) return ''; const [x, y] = proj(v), s = (0.6 + 0.4 * back(seg(t, t0, t0 + 0.4))) * (1 + 0.06 * Math.sin(t * 10)), yy = y - 30 * seg(t, t0, t0 + 1.5);
    return `<g opacity="${a}" transform="translate(${x} ${yy}) scale(${s * 2.2})" style="filter:drop-shadow(0 3px 4px rgba(0,0,0,.5))"><path d="M0 12 C-22 -4 -14 -22 0 -11 C14 -22 22 -4 0 12Z" fill="#ff4d7a" stroke="#121317" stroke-width="2.2"/></g>`; }
  const YEL = ['laughs', 'looks', 'crush', 'tested', 'tripped', 'laughed', 'jake', 'mia', 'still', 'first'];
  const chunks = []; { let cur = []; WORDS.forEach((w, i) => { cur.push(w); const nx = WORDS[i + 1];
    if (cur.length >= 3 || !nx || nx.line !== w.line || /[.,?]$/.test(w.t) || (nx.s - w.e) > 0.25) { chunks.push(cur); cur = []; } }); }
  function captions(t) {
    const c = chunks.find((ch, i) => t >= ch[0].s - 0.05 && t < (chunks[i + 1] ? Math.min(chunks[i + 1][0].s - 0.05, ch[ch.length - 1].e + 0.5) : ch[ch.length - 1].e + 0.5));
    if (!c) return '';
    const txt = c.map((w) => { const k = w.t.toLowerCase().replace(/[^a-z]/g, ''), s = w.t.replace(/[.,]+$/, '').replace(/&/g, '&amp;'); return YEL.includes(k) ? `<tspan fill="#ffd43b">${s}</tspan>` : s; }).join(' ');
    const pop = 0.9 + 0.1 * back(seg(t, c[0].s - 0.05, c[0].s + 0.12));
    return `<g transform="translate(540 1440) scale(${pop})"><text x="0" y="0" text-anchor="middle" font-family="Montserrat, Inter, Arial, sans-serif" font-weight="800" font-size="82"
      fill="#fff" stroke="rgba(0,0,0,0.7)" stroke-width="9" paint-order="stroke" style="filter:drop-shadow(0 4px 6px rgba(0,0,0,0.45))">${txt}</text></g>`;
  }
  function hookText(t) { const a = 1 - sm(seg(t, S[1][1] - 0.2, S[1][1])); if (a <= 0) return ''; const sc = 1 + 0.03 * Math.sin(t * 7);
    const T1 = (s, c, y, fs) => `<text x="540" y="${y}" text-anchor="middle" font-family="Inter, Arial" font-weight="900" font-size="${fs}" fill="${c}" stroke="#121317" stroke-width="22" paint-order="stroke">${s}</text>`;
    return `<g opacity="${a}" transform="translate(540 300) scale(${sc}) rotate(-2) translate(-540 -300)">${T1('WATCH', '#FFFFFF', 260, 120)}${T1('THEIR EYES', '#FFD21F', 395, 130)}</g>`; }

  window.renderAt = (t) => {
    grade.uniforms.seed.value = (t * 30) % 97;
    teacherPose(t);
    const n0 = shotAt(t)[0]; shot(t); classPose(t, n0); shot(t);   // camera needs head positions; heads need the camera (for 'look at camera')
    const LAYER = new URLSearchParams(location.search).get('layer');
    if (LAYER !== 'ov') composer.render();
    let ov = hookText(t);
    const hm = headPos('mia'), hj = headPos('jake'), hme = headPos('me');
    if (n0 === 'wide') { const t0 = A('l3', 'first');
      [['d', 'mia'], ['e', 'jake'], ['jake', 'mia'], ['mia', 'jake']].forEach(([x, y], i) => { ov += arrow(eyePos(x), headPos(y), i >= 2 ? '#ff7aa2' : '#ffd43b', t0 + i * 0.15, t); });
      ov += heart(hm.clone().lerp(hj, 0.5).add(V3(0, 0.25, 0)), A('l3', 'crush'), t); }
    if (n0 === 'jake') { ov += tag('JAKE', hj, S[5][1] + 0.05, t, 0, 230); ov += arrow(eyePos('jake'), hm, '#ffd43b', A('l6', 'straight'), t, true, 0.3); }
    if (n0 === 'mia') { ov += tag('MIA', hm, S[6][1] + 0.05, t, 0, 230); ov += arrow(eyePos('mia'), hj, '#ff7aa2', A('l7', 'straight'), t, true, 0.3); ov += heart(hm.clone().add(V3(-0.25, 0.32, 0)), A('l7', 'jake'), t); }
    if (n0 === 'me3') ov += arrow(eyePos('me'), hm, '#4da3ff', A('l8', 'mia') - 0.1, t, true, 0.32);
    if (n0 === 'tri') { ov += arrow(eyePos('jake'), hm, '#ffd43b', S[8][1] - 0.4, t, false); ov += arrow(eyePos('mia'), hj, '#ff7aa2', S[8][1] - 0.4, t, false);
      ov += arrow(eyePos('me'), hm, '#4da3ff', S[8][1] - 0.4, t, false); ov += heart(hm.clone().lerp(hj, 0.5).add(V3(0, 0.3, 0)), S[8][1], t);
      ov += tag('JAKE', hj, S[8][1], t, -170); ov += tag('MIA', hm, S[8][1], t, -170); ov += tag('ME', hme, A('l9', 'still') - 0.1, t, -200); }
    ov += captions(t);
    const cut = S.findIndex((s) => s[1] > 0 && Math.abs(t - s[1]) < 0.06); if (cut > 0) ov += `<rect width="1080" height="1920" fill="#fff" opacity="${0.12 * (1 - Math.abs(t - S[cut][1]) / 0.06)}"/>`;
    document.getElementById('s').innerHTML = LAYER === '3d' ? '' : ov;
  };
  window.FILM_END = END; window.SHOTS = S;
})();
