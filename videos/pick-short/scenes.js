/* LockCopy — 3D lock models in REAL settings (doors in walls, a street, a display table, a modern front door) for the
 * shot-for-shot study of The Why Side's lock Short. Test only, never published. Three.js r158, daylight look.
 * Stations: anc (wooden pin lock on a plank door), rom (iron warded lock on a studded oak door), street (row of doors),
 *  lev (1778 lever lock + Chubb detector, lock part), levDoor (painted Georgian door behind it), table (1851 display table
 *  + pocket watch), pt (pin-tumbler cylinder cutaway in a door section), mod (modern front door with cylinder).
 * Physics shown is the real mechanism (see SCRIPT notes in film.js).  const L = LockCopy.mount(canvas,{w,h}); L.draw(state)
 */
const LockCopy = (function () {
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const lerp = (a, b, u) => a + (b - a) * u;
  function rng(seed) { let r = seed || 7; return () => ((r = (r * 9301 + 49297) % 233280) / 233280); }
  function canvasTex(fn, w = 512, h = 512, rep = [1, 1]) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const woodTex = (base, dark, seed, rep) => canvasTex((g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
    for (let i = 0; i < 110; i++) { const x = r() * w, a = 0.05 + r() * 0.13; g.strokeStyle = dark; g.globalAlpha = a; g.lineWidth = 1 + r() * 3; g.beginPath();
      for (let y = 0; y <= h; y += 16) g.lineTo(x + Math.sin(y / 70 + i) * 5 + Math.sin(y / 19 + i * 3) * 1.5, y); g.stroke(); }
    g.globalAlpha = 1;
  }, 512, 512, rep);
  const noiseTex = (base, spots, seed, rep, n = 2500, sz = 3) => canvasTex((g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
    for (let i = 0; i < n; i++) { g.fillStyle = spots[i % spots.length]; g.globalAlpha = 0.08 + r() * 0.12; const s = 1 + r() * sz; g.fillRect(r() * w, r() * h, s, s); }
    g.globalAlpha = 1;
  }, 512, 512, rep);
  const brickTex = (rep) => canvasTex((g, w, h) => {
    g.fillStyle = '#d8d2c8'; g.fillRect(0, 0, w, h); const r = rng(5), bh = 32, bw = 96;
    for (let row = 0; row < h / bh; row++) for (let col = -1; col < w / bw + 1; col++) {
      const x = col * bw + (row % 2) * bw / 2, y = row * bh, k = r();
      g.fillStyle = k < 0.33 ? '#9c4a35' : k < 0.66 ? '#a8563d' : '#8d4231'; g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
      g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(x + 3, y + bh - 9, bw - 6, 6);
    }
  }, 512, 512, rep);
  const stoneTex = (rep) => canvasTex((g, w, h) => {
    g.fillStyle = '#6f6a62'; g.fillRect(0, 0, w, h); const r = rng(9); let y = 0;
    while (y < h) { const bh = 50 + r() * 40; let x = -r() * 80;
      while (x < w) { const bw = 80 + r() * 90, c = 150 + r() * 40 | 0; g.fillStyle = `rgb(${c},${c - 6},${c - 16})`; g.fillRect(x + 4, y + 4, bw - 8, bh - 8);
        for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.06})`; g.fillRect(x + 4 + r() * (bw - 10), y + 4 + r() * (bh - 10), 3 + r() * 8, 2 + r() * 5); }
        x += bw; }
      y += bh; }
  }, 512, 512, rep);
  const faceTex = () => canvasTex((g, w, h) => {
    g.fillStyle = '#f7f3ea'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.fillStyle = '#1b1b1b'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 54px Georgia, serif'; const R = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    R.forEach((s, i) => { const a = i / 12 * Math.PI * 2; g.fillText(s, 256 + Math.sin(a) * 190, 256 - Math.cos(a) * 190); });
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r0 = i % 5 ? 232 : 222; g.lineWidth = i % 5 ? 2 : 5; g.strokeStyle = '#1b1b1b'; g.beginPath(); g.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0); g.lineTo(256 + Math.sin(a) * 244, 256 - Math.cos(a) * 244); g.stroke(); }
  });
  function sector(r0, r1, a0, a1, depth, seg = 64) {
    const s = new THREE.Shape(); s.absarc(0, 0, r1, a0, a1, false); s.lineTo(r0 * Math.cos(a1), r0 * Math.sin(a1)); s.absarc(0, 0, r0, a1, a0, true); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: seg });
  }
  const poly = (pts, holes, depth) => { const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    (holes || []).forEach((h) => s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))))); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }); };

  function mount(canvas, opts) {
    const W = opts.w, H = opts.h, EX = window.EX;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1); renderer.setSize(W, H, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0xb9cde3);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new EX.RoomEnvironment(renderer), 0.04).texture;
    const FOV = 22, DK = Math.tan(16 * Math.PI / 180) / Math.tan(FOV / 2 * Math.PI / 180);   // long lens; distances scaled to keep v1 framing
    const camera = new THREE.PerspectiveCamera(FOV, W / H, 0.5, 6000);
    const hemi = new THREE.HemisphereLight(0xd6e6ff, 0x7a5e44, 0.25); scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff0d8, 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 10, far: 400 }); sun.shadow.bias = -0.0004; sun.shadow.radius = 10; sun.shadow.blurSamples = 16; scene.add(sun); scene.add(sun.target);
    const fill = new THREE.DirectionalLight(0xdfe8ff, 0.35); fill.position.set(80, 20, 60); scene.add(fill);
    const winTex = canvasTex((g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.filter = 'blur(14px)'; [[60, 60], [262, 60], [60, 262], [262, 262]].forEach(([x, y]) => g.fillRect(x, y, 190, 190)); }, 512, 512);
    const win = new THREE.SpotLight(0xffe9c8, 0, 0, 0.35, 0.9, 0); win.map = winTex; win.castShadow = true; win.shadow.mapSize.set(1024, 1024); win.shadow.radius = 8; scene.add(win); scene.add(win.target);
    // post: multisampled HDR render → ambient occlusion → depth of field → tone map → vignette + grain
    const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
    const composer = new EX.EffectComposer(renderer, rt); composer.setPixelRatio(1); composer.setSize(W, H);
    composer.addPass(new EX.RenderPass(scene, camera));
    const sao = new EX.SAOPass(scene, camera); Object.assign(sao.params, { saoBias: 0.5, saoIntensity: 0.0, saoScale: 1, saoKernelRadius: 40, saoMinResolution: 0, saoBlur: true, saoBlurRadius: 6, saoBlurStdDev: 4, saoBlurDepthCutoff: 0.01 });
    composer.addPass(sao);
    const bokeh = new EX.BokehPass(scene, camera, { focus: 50, aperture: 0.00012, maxblur: 0.008 }); composer.addPass(bokeh);
    composer.addPass(new EX.OutputPass());
    const grade = new EX.ShaderPass({ uniforms: { tDiffuse: { value: null }, seed: { value: 0 }, vig: { value: 0.28 }, grain: { value: 0.035 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform sampler2D tDiffuse; uniform float seed, vig, grain; varying vec2 vUv;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
        void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = vUv - 0.5; d.x *= 0.62; float v = 1.0 - vig * smoothstep(0.18, 0.62, length(d));
          c.rgb *= v; c.rgb += (h(vUv * 1000.0) - 0.5) * grain; gl_FragColor = c; }` });
    composer.addPass(grade);
    const rough = canvasTex((g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); const r = rng(77); for (let i = 0; i < 9000; i++) { const k = 90 + r() * 90 | 0; g.fillStyle = `rgb(${k},${k},${k})`; g.globalAlpha = 0.25; g.fillRect(r() * w, r() * h, 1 + r() * 6, 1 + r() * 2); } }, 256, 256, [3, 3]);
    rough.colorSpace = THREE.NoColorSpace;
    const std = (c, m, r, extra = {}) => { const o = Object.assign({ color: c, metalness: m, roughness: r }, extra);
      if (o.map && o.bump !== false) { o.bumpMap = o.map; o.bumpScale = o.bumpScale || 0.035; } delete o.bump;
      if (m > 0.5 && !o.roughnessMap) o.roughnessMap = rough;
      return new THREE.MeshPhysicalMaterial(o); };
    const paint = (c) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.0, roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.3, envMapIntensity: 0.22, roughnessMap: rough });
    const M = {
      plank: std(0xffffff, 0, 0.8, { map: woodTex('#7b4a2e', '#3c2012', 21, [1, 3]) }),
      lockWood: std(0xffffff, 0, 0.62, { map: woodTex('#cdb07a', '#7d6239', 4) }),
      boltWood: std(0xffffff, 0, 0.6, { map: woodTex('#5e3a22', '#2c170b', 8) }),
      pinWood: std(0xffffff, 0, 0.55, { map: woodTex('#e6d3a6', '#a88d5c', 13) }),
      stickWood: std(0xffffff, 0, 0.9, { map: woodTex('#6d5a3d', '#3a2c18', 17) }),
      cavity: std(0x2a1b10, 0, 0.95), chan: std(0x4a2e1a, 0, 0.9), levSteel: std(0x9aa1a9, 0.9, 0.34, { envMapIntensity: 0.6 }), levSteel2: std(0x7f8790, 0.9, 0.36, { envMapIntensity: 0.6 }),
      plaster: std(0xffffff, 0, 0.95, { map: noiseTex('#e9e0cf', ['#b9ab90', '#fff8ea', '#cbbd9f'], 3, [2, 4]), bumpScale: 0.06 }),
      dirt: std(0xffffff, 0, 1, { map: noiseTex('#8a7356', ['#5b4a36', '#a89071', '#6e5b43'], 6, [6, 6], 4000, 4), bumpScale: 0.1 }),
      oak: std(0xffffff, 0, 0.75, { map: woodTex('#4a3423', '#20140b', 31, [1, 3]) }), stone: std(0xffffff, 0, 0.92, { map: stoneTex([2, 3]), bumpScale: 0.12 }),
      cobble: std(0xffffff, 0, 0.95, { map: stoneTex([8, 8]), bumpScale: 0.12 }),
      iron: std(0x4b4f55, 0.8, 0.5), keyIron: std(0x8c9299, 0.85, 0.38), ironDark: std(0x2f3237, 0.75, 0.55), ironCut: std(0x9aa0a8, 0.6, 0.45), stud: std(0x24262a, 0.85, 0.4),
      steel: std(0xc9d0d8, 1, 0.22), file: std(0x55595f, 0.9, 0.7),
      georgian: paint(0x2f5a46), frameWhite: std(0xcfc9bd, 0, 0.6), brick: std(0xffffff, 0, 0.9, { map: brickTex([3, 6]), bumpScale: 0.08 }),
      brass: std(0xd9b061, 1, 0.26), brassDark: std(0xb48a3c, 1, 0.34), brassCut: std(0xe9cf8a, 0.5, 0.4), lever: std(0xc9a24b, 0.9, 0.3),
      det: std(0xc4572e, 0.6, 0.45), blocked: std(0xd8322f, 0.3, 0.4, { emissive: 0xd8322f, emissiveIntensity: 0.35 }),
      okGlow: std(0x2fb85f, 0.3, 0.4, { emissive: 0x2fb85f, emissiveIntensity: 0.35 }),
      cloth: std(0xffffff, 0, 1, { map: noiseTex('#1f5a3a', ['#123b25', '#2c7049'], 12, [4, 4]), bumpScale: 0.05 }), tableWood: std(0xffffff, 0, 0.45, { map: woodTex('#5a2f1a', '#2a1309', 41, [2, 1]) }),
      gold: std(0xe2b65a, 1, 0.2), face: std(0xffffff, 0, 0.4, { map: faceTex(), bump: false }), hand: std(0x111111, 0.3, 0.5),
      navy: paint(0x16263f), navyCut: std(0x6d5a44, 0, 0.8), nickel: std(0xd9dde2, 1, 0.18), keyway: std(0x0d0d0d, 0, 0.9),
      shine: new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0, depthWrite: false }),
      lamp: std(0x2a2a2a, 0.7, 0.4), bulb: std(0xfff1c4, 0, 0.3, { emissive: 0xffd98a, emissiveIntensity: 1.2 }), step: std(0xb9b4aa, 0, 0.85),
      wallGrey: std(0xd9d6d0, 0, 0.9), brickWall: std(0xffffff, 0, 0.92, { map: brickTex([4.3, 2.75]), bumpScale: 0.12 }), pickRed: std(0x7a140c, 0, 0.42, { clearcoat: 0.5, envMapIntensity: 0.4 }),
    };
    const mesh = (g, m, parent, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (parent) parent.add(o); return o; };
    const box = (w, h, d, m, p, x, y, z) => { const r = Math.min(0.32, Math.min(w, h, d) * 0.24); return mesh(r > 0.015 ? new EX.RoundedBoxGeometry(w, h, d, 4, r) : new THREE.BoxGeometry(w, h, d), m, p, x, y, z); };
    const cyl = (r, h, m, p, x, y, z, seg = 40) => mesh(new THREE.CylinderGeometry(r, r, h, seg), m, p, x, y, z);
    const cylZ = (r, h, m, p, x, y, z, seg = 40) => { const c = cyl(r, h, m, p, x, y, z, seg); c.rotation.x = Math.PI / 2; return c; };
    const lathe = (prof, m, p, x, y, z, seg = 64) => { const o = mesh(new THREE.LatheGeometry(prof.map(([r, zz]) => new THREE.Vector2(r, zz)), seg), m, p, x, y, z); o.rotation.x = Math.PI / 2; return o; };   // profile (radius, depth toward +z)
    const nail = (p, x, y, z, r = 0.3) => { const n = mesh(new THREE.SphereGeometry(r, 18, 12), M.stud, p, x, y, z); n.scale.z = 0.5; return n; };
    const S = {};

    // =============== ANC: wooden pin lock on a plank door (bolt along x; pins drop into holes in the bolt's top)
    // bolt: y -2.4..1.6. Front of the bolt is a cutaway: a key channel (y -2.2..0.4) and the pin holes are open at the front.
    {
      const g = S.anc = new THREE.Group(); scene.add(g);
      for (let i = 0; i < 9; i++) { const x = 5.7 - (8 - i) * 5.6; box(5.5, 90, 1.6, M.plank, g, x, 0, -3.2); box(0.1, 90, 0.06, M.cavity, g, x + 2.8, 0, -2.38); }
      box(40, 90, 5, M.plaster, g, 28.5, 0, -2.0);                        // plaster wall on the right (door jamb)
      box(200, 2, 60, M.dirt, g, 0, -31, 0);                              // ground
      g.userData.pinX = [-2.2, 0, 2.2];
      // housing (above the bolt): back block + front frame with 3 slot windows showing the pins
      box(7.6, 8, 3.0, M.lockWood, g, 0, 5.6, -0.9);                      // back block z -2.4..0.6
      box(7.0, 7.2, 0.02, M.cavity, g, 0, 5.2, 0.61);                     // dark cavity behind the pins
      [[-3.35, 0.9], [3.35, 0.9]].forEach(([x, w]) => box(w, 8, 0.6, M.lockWood, g, x, 5.6, 0.9));
      [-1.1, 1.1].forEach((x) => box(0.7, 8, 0.6, M.lockWood, g, x, 5.6, 0.9));
      box(7.6, 0.8, 0.6, M.lockWood, g, 0, 9.2, 0.9);
      [[-3.0, 8.9], [3.0, 8.9]].forEach(([x, y]) => nail(g, x, y, 1.25));
      // lower bracket under the bolt
      box(7.6, 2.2, 3.6, M.lockWood, g, 0, -3.5, -0.6); [[-3.0, -3.5], [3.0, -3.5]].forEach(([x, y]) => nail(g, x, y, 1.25));
      // bolt (moves in x). Locked: right end deep in the wall. Holes at pinX.
      const bolt = new THREE.Group(); g.add(bolt); g.userData.bolt = bolt;
      box(28, 4.0, 2.8, M.boltWood, bolt, -1, -0.4, -0.8);                // back slab z -2.2..0.6
      box(28, 0.2, 0.6, M.boltWood, bolt, -1, -2.3, 0.9);                 // bottom lip of the channel
      box(28, 2.6, 0.02, M.chan, bolt, -1, -0.9, 0.61);                   // channel back wall
      const segs = [[-15, -2.75], [-1.65, -0.55], [0.55, 1.65], [2.75, 13]];   // solid top parts between the holes
      segs.forEach(([a, b]) => box(b - a, 1.2, 0.6, M.boltWood, bolt, (a + b) / 2, 1.0, 0.9));
      g.userData.pinX.forEach((x) => box(1.1, 1.2, 0.02, M.chan, bolt, x, 1.0, 0.61));
      // pins: head (in the housing slot) + shank (drops into the bolt hole). Rest: shank bottom at y 0.4.
      g.userData.pins = g.userData.pinX.map((x) => { const p = new THREE.Group(); g.add(p); p.position.set(x, 0, 0.9);
        const lo = new THREE.Group(), hi = new THREE.Group(); p.add(lo); p.add(hi);
        box(1.0, 1.2, 0.55, M.pinWood, lo, 0, 0.6, 0); box(1.3, 2.4, 0.55, M.pinWood, hi, 0, 2.4, 0);   // shank 0..1.2, head 1.2..3.6
        p.userData = { lo, hi, loMesh: lo.children[0], hiMesh: hi.children[0] }; return p; });
      // key: flat stick + 3 pegs (top 0.35 when lowered); enters from the LEFT end of the bolt
      const k = new THREE.Group(); g.add(k); g.userData.key = k;
      box(17, 0.36, 0.5, M.lockWood, k, -6.5, -2.0, 0.9);                 // stick x -15..2, y -2.18..-1.82
      box(3.2, 2.2, 0.8, M.lockWood, k, -16.6, -1.6, 0.9);                // handle (outside the bolt end)
      g.userData.pinX.forEach((x) => box(0.8, 2.2, 0.5, M.lockWood, k, x, -0.72, 0.9));   // pegs y -1.82..0.38
      // thief's stick: crude, long uneven prongs
      const s = new THREE.Group(); g.add(s); g.userData.stick = s;
      const sb = box(17, 0.36, 0.5, M.stickWood, s, -6.5, -2.0, 0.9);
      [[-2.2, 2.1], [0, 2.2], [2.2, 2.0]].forEach(([x, h]) => { const pr = box(0.75, h, 0.45, M.stickWood, s, x, -1.82 + h / 2, 0.9); pr.rotation.z = (x * 7 % 3 - 1) * 0.04; });
      const knot = cyl(0.7, 4.5, M.stickWood, s, -15.5, -1.9, 0.9, 10); knot.rotation.z = Math.PI / 2 + 0.25;
    }
    // =============== ROM: iron warded lock (axis along z) on a studded oak door, stone wall
    function makeWard(parent, withDoor) {
      const g = new THREE.Group(); parent.add(g);
      box(13, 13, 0.7, M.iron, g, 0, 0, -0.35);
      [[0, 6.3, 13, 0.4], [0, -6.3, 13, 0.4], [6.3, 0, 0.4, 13], [-6.3, 0, 0.4, 13]].forEach(([x, y, w, h]) => box(w, h, 3.2, M.ironDark, g, x, y, 1.6));
      [[-5.6, 5.6], [5.6, 5.6], [-5.6, -5.6], [5.6, -5.6]].forEach(([x, y]) => nail(g, x, y, 3.25, 0.4));
      const gap = 0.36;
      g.userData.wards = [[1.9, 2.25], [3.15, 3.5]].map(([r0, r1]) => mesh(sector(r0, r1, Math.PI / 2 + gap, Math.PI / 2 - gap + Math.PI * 2, 1.6), M.ironCut, g, 0, 0, 0));
      cylZ(0.42, 3.4, M.steel, g, 0, 0, 1.7);
      const bolt = new THREE.Group(); g.add(bolt); g.userData.bolt = bolt;
      box(9, 1.3, 1.2, M.steel, bolt, 2.5, -4.75, 0.9); box(1.0, 1.0, 1.2, M.steel, bolt, -0.6, -3.7, 0.9);
      const k = new THREE.Group(); g.add(k); g.userData.key = k;
      cylZ(0.62, 11, M.keyIron, k, 0, 0, 7.4); mesh(new THREE.TorusGeometry(1.9, 0.42, 16, 40), M.keyIron, k, 0, 0, 13.8);
      const bit = (r0, r1, z0, z1) => box(0.5, r1 - r0, z1 - z0, M.keyIron, k, 0, (r0 + r1) / 2, (z0 + z1) / 2);
      g.userData.bitFixed = [bit(0.6, 4.05, 1.65, 2.0), bit(3.55, 4.05, 0.05, 1.65)];
      g.userData.bitFile = [bit(0.6, 1.85, 0.05, 1.65), bit(2.3, 3.1, 0.05, 1.65)];
      return g;
    }
    function oakDoor(p, w, h, x, y, z) {
      const n = Math.round(w / 5.4);
      for (let i = 0; i < n; i++) box(w / n - 0.12, h, 1.4, M.oak, p, x - w / 2 + (i + 0.5) * w / n, y, z);
      [-h * 0.3, h * 0.3].forEach((dy) => box(w, 1.6, 0.4, M.iron, p, x, y + dy, z + 0.85));
      for (let i = 0; i < n; i++) [-h * 0.3, h * 0.3].forEach((dy) => nail(p, x - w / 2 + (i + 0.5) * w / n, y + dy, z + 1.1, 0.42));
    }
    {
      const g = S.rom = new THREE.Group(); scene.add(g);
      oakDoor(g, 76, 90, -22, 0, -1.9);
      box(40, 90, 6, M.stone, g, 36, 0, -1.0);
      box(200, 2, 60, M.cobble, g, 0, -31, 0);
      g.userData.lock = makeWard(g); g.userData.lock.position.z = -0.5;
      // the file (rasp) and iron dust
      const f = new THREE.Group(); g.add(f); g.userData.file = f;
      box(0.22, 1.1, 6, M.nickel, f, 0, 0, 0); for (let i = 0; i < 20; i++) box(0.04, 1.1, 0.08, M.ironDark, f, -0.13, 0, -2.9 + i * 0.3);
      box(0.6, 1.0, 3.5, M.boltWood, f, 0, 0, 4.7);
      g.userData.dust = Array.from({ length: 18 }, (_, i) => { const d = box(0.12, 0.12, 0.12, M.ironCut, g, 0, 0, 0); d.castShadow = false; return d; });
    }
    // =============== STREET: a row of doors in a stone wall; one skeleton key opens each
    {
      const g = S.street = new THREE.Group(); scene.add(g); g.userData.doors = [];
      box(260, 20, 4, M.stone, g, 80, 35, -6);
      for (let i = -1; i < 5; i++) box(14, 50, 4, M.stone, g, i * 38 + 19, 0, -6);
      box(260, 50, 0.4, M.cavity, g, 80, 0, -10);
      box(400, 2, 120, M.cobble, g, 80, -26, 20);
      for (let i = 0; i < 5; i++) {
        const x = i * 38, hinge = new THREE.Group(); g.add(hinge); hinge.position.set(x - 11, 0, -3.2);
        const d = new THREE.Group(); hinge.add(d); oakDoor(d, 22, 50, 11, 0, 0);
        const L = makeWard(d); L.position.set(17.5, 0, 1.0); L.scale.setScalar(0.32); L.userData.bitFile.forEach((b) => (b.visible = false));
        hinge.userData.lock = L; g.userData.doors.push(hinge);
      }
    }
    // =============== LEV: 1778 lever lock (bolt along x at y 0; stump = z-pin on the bolt; 3 levers stacked in z)
    const NEED = [0.7, 1.4, 1.0];
    {
      const g = S.lev = new THREE.Group(); scene.add(g);
      box(15, 11.4, 0.4, M.brass, g, -1.2, -0.6, -1.3);                   // back plate
      [[-1.2, 5.0, 15, 0.4], [-1.2, -6.2, 15, 0.4], [-8.5, -0.6, 0.4, 11.4], [6.1, -0.6, 0.4, 11.4]].forEach(([x, y, w, h]) => box(w, h, 3.2, M.brassDark, g, x, y, 0.3));
      [[-7.9, 4.4], [5.5, 4.4], [-7.9, -5.6], [5.5, -5.6]].forEach(([x, y]) => nail(g, x, y, 1.95, 0.32));
      box(1.2, 2.4, 0.4, M.brassDark, g, 6.3, 0, -0.4).material = M.brassDark;   // bolt guide in the end plate
      const bolt = new THREE.Group(); g.add(bolt); g.userData.bolt = bolt;
      box(12, 1.8, 0.6, M.ironDark, bolt, 3.0, 0, -0.75);                    // x -3..9 (locked: sticks 3 out of the case)
      cylZ(0.34, 2.6, M.steel, bolt, 1.8, 0, 0.25, 20);                   // stump
      box(0.7, 0.5, 0.62, M.cavity, bolt, 4.5, 0.66, -0.75);              // detector notch in the bolt top
      cylZ(0.3, 2.6, M.steel, g, -7.0, 1.5, 0.3, 16);                     // lever pivot
      g.userData.levers = NEED.map((need, i) => {
        const c = -need, hole = [[-2.4, -2.4], [-1.2, -2.4], [-1.2, c - 0.42], [1.2, c - 0.42], [1.2, -2.4], [2.4, -2.4], [2.4, 0.42], [1.2, 0.42], [1.2, c + 0.42], [-1.2, c + 0.42], [-1.2, 0.42], [-2.4, 0.42]];
        const bot = -2.6 - 0.5 * (1.4 - need), geo = poly([[-7.8, bot + 0.4], [-4.6, bot], [-2.6, bot], [3.4, -2.6], [3.4, 3.2], [-7.8, 3.2]], [hole.slice().reverse()], 0.24);
        const piv = new THREE.Group(); g.add(piv); piv.position.set(-7.0, 1.5, 0.15 + i * 0.36);
        const m = mesh(geo, [M.levSteel, M.levSteel2, M.levSteel][i], piv, 7.0, -1.5, 0);
        return { piv, m, need };
      });
      // Chubb detector: a pawl that drops into the bolt notch when any lever is lifted too far
      const det = new THREE.Group(); g.add(det); det.position.set(4.8, 3.6, 1.3); g.userData.det = det;
      g.userData.detM = [box(0.5, 3.0, 0.3, M.steel, det, 0, -1.4, 0), box(0.9, 0.6, 0.3, M.steel, det, 0, -2.95, 0)]; cylZ(0.28, 0.5, M.steel, g, 4.8, 3.6, 1.3, 14);
      // key (turns about z at (-3.6,-3.6)); bit steps of 3 lengths, one per lever
      const k = new THREE.Group(); g.add(k); k.position.set(-3.6, -3.6, 0); g.userData.key = k;
      cylZ(0.45, 12, M.iron, k, 0, 0, 7.0); mesh(new THREE.TorusGeometry(1.6, 0.36, 14, 36), M.iron, k, 0, 0, 13.4);
      NEED.forEach((need, i) => { const len = (-2.6 - 0.5 * (1.4 - need)) + need + 3.4 - 0.2; box(0.6, len, 0.34, M.iron, k, 0, -len / 2 - 0.2, 0.15 + i * 0.36 + 0.12); });
      // picks (Hobbs / the patient thief): a thin hook + a tension bar
      const pk = new THREE.Group(); g.add(pk); g.userData.pick = pk; cylZ(0.09, 12, M.steel, pk, 0, 0, 6); box(0.12, 0.8, 0.12, M.steel, pk, 0, 0.4, 0.1); box(0.9, 0.5, 2.2, M.boltWood, pk, 0, 0, 12.5);
      const tw = new THREE.Group(); g.add(tw); g.userData.tw = tw; box(0.14, 0.14, 9, M.steel, tw, 0, 0, 4.5); box(0.14, 1.4, 0.14, M.steel, tw, 0, -0.7, 9);
    }
    {
      const g = S.levDoor = new THREE.Group(); scene.add(g);
      box(38, 90, 1.6, M.georgian, g, -11, 0, -2.4);
      [[-20, 24], [-3, 24], [-20, -22], [-3, -22]].forEach(([x, y]) => { const w = 14, h = 22; box(w, 0.7, 0.5, M.georgian, g, x, y + h / 2, -1.4); box(w, 0.7, 0.5, M.georgian, g, x, y - h / 2, -1.4); box(0.7, h, 0.5, M.georgian, g, x - w / 2, y, -1.4); box(0.7, h, 0.5, M.georgian, g, x + w / 2, y, -1.4); });
      box(3, 90, 3, M.frameWhite, g, 9.5, 0, -1.6); box(50, 90, 4, M.brick, g, 36, 0, -2.6);
      box(200, 2, 60, M.step, g, 0, -31, 0);
      box(3.2, 3.6, 2.4, M.brassDark, g, 9.8, 0, -0.9);                   // keeper on the frame
    }
    // =============== TABLE: 1851 display table (cloth) + a gold pocket watch
    {
      const g = S.table = new THREE.Group(); scene.add(g);
      box(60, 1.2, 30, M.tableWood, g, 0, -8.2, 0); box(58, 0.3, 28, M.cloth, g, 0, -7.45, 0);
      box(50, 60, 1, std(0x6b1f24, 0, 0.9), g, 0, 18, -39);              // red exhibition drape behind
      box(160, 1, 120, M.tableWood, g, 0, -30, 0); box(160, 70, 1, std(0x6b1f24, 0, 0.9), g, 0, 5, -40);   // hall floor + far drape
      box(16, 2, 4, M.tableWood, g, -1.2, -6.4, -1.5); box(58.6, 21, 0.4, M.cloth, g, 0, -18.4, 14.2);                    // lock stand
      const w = new THREE.Group(); g.add(w); w.position.set(7.5, -5.2, 6); w.rotation.x = -0.9; g.userData.watch = w;
      cylZ(3.0, 0.9, M.gold, w, 0, 0, 0, 48); const f = mesh(new THREE.CircleGeometry(2.7, 48), M.face, w, 0, 0, 0.47); f.castShadow = false;
      mesh(new THREE.TorusGeometry(0.7, 0.18, 10, 24), M.gold, w, 0, 3.75, 0); cyl(0.35, 0.7, M.gold, w, 0, 3.1, 0, 16);
      const mh = new THREE.Group(), hh = new THREE.Group(); w.add(mh); w.add(hh); mh.position.z = hh.position.z = 0.52;
      box(0.12, 2.2, 0.04, M.hand, mh, 0, 1.0, 0); box(0.18, 1.5, 0.04, M.hand, hh, 0, 0.65, 0.03); g.userData.mh = mh; g.userData.hh = hh;
    }
    // =============== PT: pin-tumbler cylinder cutaway (plug axis along x, pins vertical, shear line y = 2.2), inside a navy door
    const PX = [-4, -2, 0, 2, 4], LK = [1.6, 2.4, 1.2, 2.0, 1.4], SHEAR = 2.2, DRV = 1.6, TOP = 7.4, KEYBOT = -1.5;
    const KT = LK.map((l) => SHEAR - l);   // right key's height under each pin
    {
      const g = S.pt = new THREE.Group(); scene.add(g);
      box(60, 90, 1.0, M.navy, g, 0, 0, -6.5);                            // door face behind (painted)
      box(16, 16, 0.3, M.navyCut, g, 0, 2, -5.9);                         // the bore cut into the door
      // housing: back half of the shell around the plug + the pin tower (cut face at z = 0)
      const shell = mesh(new THREE.CylinderGeometry(3.4, 3.4, 13, 48, 1, true, Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: 0xd8ad4f, metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide }), g, -0.5, 0, 0); shell.rotation.z = Math.PI / 2;
      box(13, TOP - SHEAR + 1.2, 3.4, M.brass, g, -0.5, (TOP + 1.2 + SHEAR) / 2 - 0.6, -1.7);
      box(13, 8.0 - SHEAR, 0.02, M.brassCut, g, -0.5, (8.0 + SHEAR) / 2, 0.01);   // tower cut face
      box(13, 1.2, 0.02, M.brassCut, g, -0.5, -2.8, 0.01);                // shell cut face (bottom)
      PX.forEach((x) => box(1.1, TOP - SHEAR, 0.03, M.cavity, g, x, (TOP + SHEAR) / 2, 0.02));     // pin channels in the tower
      // plug (rotates about x)
      const plug = new THREE.Group(); g.add(plug); g.userData.plug = plug;
      const ph = mesh(new THREE.CylinderGeometry(2.2, 2.2, 13, 48, 1, false, Math.PI / 2, Math.PI), M.brassDark, plug, -0.5, 0, 0); ph.rotation.z = Math.PI / 2;
      box(13, 4.4, 0.02, M.brassCut, plug, -0.5, 0, 0.01);
      box(13, 2.6, 0.03, M.cavity, plug, -0.5, -0.4, 0.02);               // keyway (y -1.7..0.9)
      PX.forEach((x) => box(1.1, SHEAR - 0.9, 0.03, M.cavity, plug, x, (SHEAR + 0.9) / 2, 0.02));
      g.userData.kp = PX.map((x, i) => cyl(0.5, LK[i], M.brass, plug, x, 0, 0.05, 24));
      g.userData.dr = PX.map((x) => cyl(0.5, DRV, M.steel, g, x, 0, 0.05, 24));
      g.userData.sp = PX.map((x) => { const s = new THREE.Group(); g.add(s); const coil = mesh(new THREE.TorusGeometry(0.42, 0.07, 6, 18), M.steel, s, 0, 0, 0); coil.rotation.x = Math.PI / 2;
        for (let j = 1; j < 7; j++) { const c = coil.clone(); c.position.y = j / 6; s.add(c); } s.position.x = x; return s; });
      // key blade (profile = cuts), in front of the cut face
      const prof = (dk) => { const pts = [[6.5, KEYBOT], [-5.9, KEYBOT], [-5.9, -0.4], [-5.2, -0.4]];
        PX.forEach((x, i) => { const t = KT[i] + (dk[i] || 0); pts.push([x - 0.35, t], [x + 0.35, t]); }); pts.push([5.2, 0.9], [6.5, 0.9]); return pts; };
      const mkKey = (dk) => { const k = new THREE.Group(); plug.add(k); mesh(poly(prof(dk), null, 0.4), M.nickel, k, 0, 0, 0.05);
        mesh(poly([[6.4, -2.4], [9.8, -2.4], [10.4, 0], [9.8, 2.4], [6.4, 2.4]], null, 0.5), M.nickel, k, 0, 0, 0.0); k.userData.prof = prof(dk); return k; };
      g.userData.keys = { right: mkKey([]), low: mkKey([0, 0, -0.6, 0, 0]), high: mkKey([0, 0.6, 0, 0, 0]) };
      const sl = box(13.6, 0.08, 0.1, M.shine, g, -0.5, SHEAR, 0.6); sl.castShadow = false; g.userData.shear = sl;
      // ---- picking (pick Short, 2026-12-06): spool drivers (trick pins), a hook pick, a tension wrench in the plug
      const spProf = [[0, -0.8], [0.5, -0.8], [0.5, -0.5], [0.28, -0.36], [0.28, 0.36], [0.5, 0.5], [0.5, 0.8], [0, 0.8]].map(([r, y]) => new THREE.Vector2(r, y));
      g.userData.spool = PX.map((x) => { const m = mesh(new THREE.LatheGeometry(spProf, 32), M.steel, g, x, 0, 0.05); m.visible = false; return m; });
      const pk = new THREE.Group(); g.add(pk); g.userData.pk = pk;            // local: hook tip top at (0, HK), shaft along +x at y 0
      box(10, 0.5, 0.5, M.nickel, pk, 5.0, 0, 0); box(0.55, 1.1, 0.5, M.nickel, pk, 0.0, 0.5, 0);   // v6: thicker so it reads on a phone
      const ph2 = mesh(new THREE.CapsuleGeometry(0.55, 5, 8, 20), M.pickRed, pk, 12.8, 0, 0); ph2.rotation.z = Math.PI / 2;
      const tw2 = new THREE.Group(); plug.add(tw2); g.userData.tw = tw2;      // tension wrench: short leg in the keyway bottom, long arm down outside
      box(3.2, 0.18, 0.3, M.steel, tw2, 6.6, -1.45, 0.3); box(0.18, 6.0, 0.3, M.steel, tw2, 8.15, -4.4, 0.3);
    }
    // =============== MOD: modern front door (glossy navy, moulded panels), turned-brass cylinder rose + lever, pale wall
    {
      const g = S.mod = new THREE.Group(); scene.add(g);
      box(30, 66, 1.8, M.navy, g, 0, 0, -0.9);
      const moulding = (x, y, w, h) => { const t = 1.0, o = new THREE.Shape(), a = w / 2, b = h / 2, c = 0.6;
        o.moveTo(-a + c, -b); o.lineTo(a - c, -b); o.quadraticCurveTo(a, -b, a, -b + c); o.lineTo(a, b - c); o.quadraticCurveTo(a, b, a - c, b); o.lineTo(-a + c, b); o.quadraticCurveTo(-a, b, -a, b - c); o.lineTo(-a, -b + c); o.quadraticCurveTo(-a, -b, -a + c, -b);
        const hp = new THREE.Path(); hp.moveTo(-a + t, -b + t); hp.lineTo(a - t, -b + t); hp.lineTo(a - t, b - t); hp.lineTo(-a + t, b - t); hp.lineTo(-a + t, -b + t); o.holes.push(hp);
        const mg = new THREE.ExtrudeGeometry(o, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.22, bevelSize: 0.3, bevelSegments: 5, curveSegments: 12 }); mesh(mg, M.navy, g, x, y, -0.05);
        box(w - 2.2, h - 2.2, 0.25, M.navy, g, x, y, 0.08); };
      [[-6.5, 18], [6.5, 18], [-6.5, -14], [6.5, -14]].forEach(([x, y]) => moulding(x, y, 10.5, 22));
      box(2.2, 72, 3.0, M.frameWhite, g, -16.2, 2, -0.6); box(2.2, 72, 3.0, M.frameWhite, g, 16.2, 2, -0.6); box(34.6, 2.2, 3.0, M.frameWhite, g, 0, 36.1, -0.6);
      box(160, 110, 2, M.brickWall, g, 0, 12, -2.8);
      box(44, 3, 10, M.step, g, 0, -34.5, 3); box(200, 2, 80, M.step, g, 0, -37, 0);
      const L = new THREE.Group(); g.add(L); L.position.set(10.5, 2, 0);
      lathe([[0, 0], [1.75, 0], [1.78, 0.12], [1.7, 0.26], [1.5, 0.36], [1.32, 0.42], [1.28, 0.55], [1.18, 0.62], [1.05, 0.66], [1.0, 0.8], [0.92, 0.9], [0.86, 0.93], [0, 0.95]], M.brass, L, 0, 0, 0);
      const ring = mesh(new THREE.TorusGeometry(0.93, 0.04, 10, 60), M.brassDark, L, 0, 0, 0.88);
      box(0.2, 1.05, 0.06, M.keyway, L, 0, -0.08, 0.95); cylZ(0.13, 0.06, M.keyway, L, 0, 0.42, 0.95, 20);
      const h = new THREE.Group(); g.add(h); h.position.set(10.5, -4.2, 0);
      lathe([[0, 0], [1.45, 0], [1.48, 0.1], [1.35, 0.3], [1.0, 0.42], [0.55, 0.5], [0.5, 0.7], [0, 0.72]], M.brass, h, 0, 0, 0);
      cylZ(0.42, 1.9, M.brass, h, 0, 0, 1.6, 32); mesh(new THREE.SphereGeometry(0.5, 24, 16), M.brass, h, 0, 0, 2.55);
      const arm = mesh(new THREE.CapsuleGeometry(0.34, 5.0, 8, 20), M.brass, h, -2.9, 0, 2.55); arm.rotation.z = Math.PI / 2;
      const kg = new THREE.Group(); L.add(kg); kg.position.z = 0.95; g.userData.key = kg;
      box(0.14, 0.9, 4.2, M.brass, kg, 0, -0.08, 2.1);
      const bow = mesh(poly([[0, -1.1], [0, 1.1], [2.0, 1.35], [3.0, 0], [2.0, -1.35]], [[[2.2, 0], [1.85, 0.4], [1.5, 0], [1.85, -0.4]]], 0.22), M.brass, kg, 0, 0, 0); bow.rotation.y = -Math.PI / 2; bow.position.set(-0.11, -0.05, 4.1);
      // pick (red handle, steel hook) + tension wrench, like a real hobby pick set
      const pk = new THREE.Group(); L.add(pk); pk.position.z = 0.95; g.userData.pick = pk; const pin = new THREE.Group(); pk.add(pin); g.userData.pickIn = pin;
      cylZ(0.07, 4.5, M.steel, pin, 0, 0.18, 2.25, 12); box(0.12, 0.34, 0.12, M.steel, pin, 0, 0.32, 0.04);
      const hd = mesh(new THREE.CapsuleGeometry(0.34, 3.6, 8, 20), M.pickRed, pin, 0, 0.18, 6.3); hd.rotation.x = Math.PI / 2;
      const tw = new THREE.Group(); L.add(tw); tw.position.z = 0.95; g.userData.tw = tw;
      box(0.1, 0.12, 1.0, M.steel, tw, 0, -0.5, 0.5); box(0.1, 3.6, 0.12, M.steel, tw, 0, -2.3, 1.0);
      const lamp = new THREE.Group(); g.add(lamp); lamp.position.set(23, 20, 0); box(1.4, 3, 1.4, M.lamp, lamp, 0, 0, 0); box(2.6, 4.2, 2.6, M.bulb, lamp, 0, 3.4, 0); box(3.0, 0.4, 3.0, M.lamp, lamp, 0, 5.7, 0);
    }
    // =============== CROWD (1851 witnesses) — dark figures behind the display table, out of focus
    {
      const g = S.table, cr = new THREE.Group(); g.add(cr); g.userData.crowd = cr; const r = rng(77);
      const coat = [std(0x1d2230, 0, 0.85), std(0x2b211b, 0, 0.85), std(0x23262a, 0, 0.85)], skin = std(0x2e2421, 0, 0.8), hat = std(0x111114, 0, 0.6);
      for (let i = 0; i < 11; i++) {
        const f = new THREE.Group(); cr.add(f); const x = -30 + i * 6 + (r() - 0.5) * 2.5, z = -24 - (i % 3) * 5 - r() * 2, hgt = 0.9 + r() * 0.2;
        f.position.set(x, -30, z); f.scale.setScalar(hgt);
        mesh(new THREE.CapsuleGeometry(4.2, 20, 6, 16), coat[i % 3], f, 0, 16, 0); mesh(new THREE.SphereGeometry(2.6, 20, 14), skin, f, 0, 31, 0.3);
        if (i % 3 !== 1) { cyl(2.4, 0.4, hat, f, 0, 33.2, 0.3, 20); cyl(1.8, 4.2, hat, f, 0, 35.4, 0.3, 20); }
      }
    }
    // =============== DOCK: navy dockyard at night — quay wall, big plank gates with iron bands, lamp, ship masts, water
    {
      const g = S.dock = new THREE.Group(); scene.add(g); const u = g.userData;
      box(240, 60, 6, M.stone, g, 0, 10, -8);                                   // dockyard wall
      box(240, 4, 10, M.stone, g, 0, 42, -8);
      [-1, 1].forEach((sd) => {
        const hinge = new THREE.Group(); g.add(hinge); hinge.position.set(sd * 22, 0, -4.5); const leaf = new THREE.Group(); hinge.add(leaf);
        for (let k = 0; k < 6; k++) box(7.1, 46, 2.2, M.oak, leaf, -sd * (3.6 + k * 7.2), 3, 0);
        [-14, 6, 22].forEach((y) => box(43, 1.6, 0.6, M.ironDark, leaf, -sd * 21.6, y, 1.4));
        u[sd < 0 ? 'gL' : 'gR'] = hinge;
      });
      const box2 = makeWard(u.gR.children[0]); box2.position.set(-4, 2, 1.6); box2.scale.setScalar(0.55); u.glock = box2;
      box(400, 2, 160, M.cobble, g, 0, -21, 40);                               // quay
      const water = mesh(new THREE.PlaneGeometry(600, 300), std(0x0c1a26, 0.2, 0.15, { envMapIntensity: 0.6 }), g, 0, -24, 200); water.rotation.x = -Math.PI / 2;
      const post = new THREE.Group(); g.add(post); post.position.set(28, -20, 10); cyl(0.7, 34, M.lamp, post, 0, 17, 0, 12);
      box(3.4, 5, 3.4, M.bulb, post, 0, 36, 0); box(4.2, 0.6, 4.2, M.lamp, post, 0, 38.8, 0);
      const pl = new THREE.PointLight(0xffc77a, 0, 120, 1.6); post.add(pl); pl.position.set(0, 35, 3); u.lampLight = pl;
      [-60, -20, 30].forEach((x, i) => cyl(0.8, 95 + i * 10, std(0x1a140f, 0, 0.9), g, x, 30, -60, 10));   // masts behind the wall
      box(150, 1, 1, std(0x1a140f, 0, 0.9), g, -15, 62, -60);
    }
    const torch = new THREE.SpotLight(0xfff0d6, 0, 0, 0.16, 0.55, 0); scene.add(torch); scene.add(torch.target);
    const setCam = (tx, ty, tz, d0, az, el) => { const d = d0 * DK, a = (az * Math.PI) / 180, e = (el * Math.PI) / 180; camera.position.set(tx + d * Math.sin(a) * Math.cos(e), ty + d * Math.sin(e), tz + d * Math.cos(a) * Math.cos(e)); camera.lookAt(tx, ty, tz); camera.updateMatrixWorld(); };
    const v = new THREE.Vector3();
    const project = (x, y, z, obj) => { v.set(x, y, z); if (obj) obj.localToWorld(v); v.project(camera); return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H]; };
    const keyTopAt = (prof, x) => { // top edge of a key profile at local x (piecewise linear over the top points)
      const top = prof.slice(2, prof.length - 1); if (x < top[0][0] || x > top[top.length - 1][0]) return -99;
      for (let i = 0; i < top.length - 1; i++) { const [x0, y0] = top[i], [x1, y1] = top[i + 1]; if (x >= x0 && x <= x1) return x1 === x0 ? Math.max(y0, y1) : lerp(y0, y1, (x - x0) / (x1 - x0)); }
      return -99; };

    let lastDay = -1; const envDim = (day) => { if (Math.abs(day - lastDay) < 0.01) return; lastDay = day;
      scene.traverse((o) => { if (!o.material) return; const m = o.material; if (m.userData.env0 == null) m.userData.env0 = m.envMapIntensity == null ? 1 : m.envMapIntensity; m.envMapIntensity = m.userData.env0 * (1 - 0.92 * day); }); };
    function draw(st) {
      Object.keys(S).forEach((k) => { S[k].visible = !!(st.show || []).includes(k); });
      scene.background.set(st.sky || 0xb9cde3);
      const day = st.dusk || 0; renderer.toneMappingExposure = lerp(1.0, 0.45, day); sun.intensity = lerp(2.5, 0.1, day); hemi.intensity = lerp(0.6, 0.05, day); envDim(day); M.bulb.emissiveIntensity = lerp(1.2, 3.0, day);
      if (st.anc) {   // {keyIn, lift, slide, stick, stickIn, stickLift, drop (0 = resting), split 0..1, splitMat}
        const g = S.anc, u = g.userData, a = st.anc;
        const slide = -5 * (a.slide || 0); u.bolt.position.x = slide;
        const kIn = a.keyIn || 0, sIn = a.stickIn || 0;
        u.key.visible = kIn > 0.001; u.key.position.set(lerp(-22, 0, kIn) + slide, 1.22 * (a.lift || 0), 0);
        u.stick.visible = sIn > 0.001; u.stick.position.set(lerp(-22, 0, sIn) + slide, 2.1 * (a.stickLift || 0), 0);
        u.pins.forEach((p, i) => {
          let bottom = 0.4;                                                                        // shank bottom resting in the hole
          if (u.key.visible && kIn > 0.98) bottom = Math.max(bottom, 0.38 + 1.22 * (a.lift || 0));
          if (u.stick.visible && sIn > 0.98) bottom = Math.max(bottom, -1.82 + [2.1, 2.2, 2.0][i] + 2.1 * (a.stickLift || 0));
          if (Math.abs(slide) > 0.05) bottom = Math.max(bottom, 1.6);                              // holes moved: shanks ride on the bolt top
          bottom += 4.5 * (1 - (a.drop == null ? 1 : a.drop));
          const sp = 0.5 * (a.split || 0);
          p.userData.lo.position.y = bottom; p.userData.hi.position.y = bottom + sp;
          p.userData.loMesh.material = a.splitMat && a.split > 0.5 ? M.brass : M.pinWood; p.userData.hiMesh.material = a.splitMat && a.split > 0.5 ? M.steel : M.pinWood;
        });
      }
      if (st.rom) {   // {keyIn, turn, file (0..1), fileX (stroke), boltOut, dust 0..1}
        const g = S.rom, u = g.userData, w = st.rom, L = u.lock.userData;
        L.key.visible = (w.keyIn || 0) > 0.001 || !!w.hold; L.key.position.z = lerp(14, 0, w.keyIn || 0); L.key.rotation.z = -(w.turn || 0) * Math.PI / 180;
        L.bitFile.forEach((b) => { b.scale.z = Math.max(0.001, 1 - (w.file || 0)); b.visible = (w.file || 0) < 0.995; });
        L.bolt.position.x = 3.2 * (w.boltOut || 0);
        u.file.visible = !!w.fileOn; u.file.position.set(0.38, 1.9, 15.0 + (w.fileX || 0) * 1.6); u.file.rotation.set(0, 0, 0);
        u.dust.forEach((d, i) => { const ph = ((w.dust || 0) * 3 + i / 18) % 1; d.visible = (w.dust || 0) > 0 && (w.dust || 0) < 1; d.position.set(0.3 + Math.sin(i * 7) * 0.8, 1.0 - ph * 9, 15.5 + Math.cos(i * 3) * 1.5); });
      }
      if (st.street) S.street.userData.doors.forEach((d, i) => { const o = clamp01(st.street[i] || 0); d.rotation.y = -1.25 * Math.max(0, (o - 0.4) / 0.6); const L = d.userData.lock.userData; L.key.visible = true; L.key.position.z = 0; L.key.rotation.z = -Math.min(1, o / 0.4) * Math.PI * 2; L.bolt.position.x = 3.2 * clamp01((o - 0.2) / 0.2); });
      if (st.lev) {   // {keyIn, turn (0..1 lifts levers), lift:[h per lever] (override), boltOut, det 0..1, pick {on,x,y}, tw, flag:[i→'bad'/'ok']}
        const g = S.lev, u = g.userData, l = st.lev;
        u.key.visible = (l.keyIn || 0) > 0.001; u.key.position.z = lerp(14, 0, l.keyIn || 0); u.key.rotation.z = Math.PI * clamp01(l.turn || 0);
        u.levers.forEach((L, i) => { const h = l.lift ? l.lift[i] : L.need * clamp01(l.turn || 0); L.piv.rotation.z = Math.asin(Math.max(-0.4, Math.min(0.4, h / 7.0))); L.h = h;
          L.m.material = l.flag && l.flag[i] ? M[l.flag[i]] : (i === 1 ? M.levSteel2 : M.levSteel); });
        u.bolt.position.x = -3.6 * (l.boltOut || 0) + (l.jiggle || 0);
        u.det.rotation.z = 0; u.det.position.y = 3.6 + 1.0 * (1 - clamp01(l.det || 0)); u.detM.forEach((m) => (m.material = (l.det || 0) > 0.5 ? M.det : M.steel));
        u.pick.visible = !!l.pick; if (l.pick) u.pick.position.set(l.pick[0], l.pick[1], l.pick[2] == null ? 0.3 : l.pick[2]);
        u.tw.visible = l.tw != null; if (l.tw != null) u.tw.position.set(-1.0 + l.tw, -1.4, 0.0);
      }
      if (st.table) { const u = S.table.userData, m = st.table.min || 0; u.mh.rotation.z = -m / 60 * Math.PI * 2; u.hh.rotation.z = -(m / 720 + 10 / 12) * Math.PI * 2 - 0.3; }
      if (st.pt) {   // {key:'right'|'low'|'high'|null, keyIn 0..1, turn deg, shear 0..1, bad: index}
        const g = S.pt, u = g.userData, p = st.pt;
        Object.entries(u.keys).forEach(([n, k]) => { k.visible = n === p.key; });
        const k = u.keys[p.key]; const dx = k ? lerp(14, 0, p.keyIn || 0) : 0; if (k) k.position.x = dx;
        u.plug.rotation.x = (p.turn || 0) * Math.PI / 180;
        PX.forEach((x, i) => {
          let bot = -0.9;                                                            // key pin resting on the bottom of its hole
          if (k) bot = Math.max(bot, keyTopAt(k.userData.prof, x - dx));
          if (p.lift && p.lift[i] != null) bot = Math.max(bot, p.lift[i]);
          u.kp[i].position.y = bot + LK[i] / 2;
          let dBot = bot + LK[i]; if (p.set && p.set[i]) dBot = Math.max(dBot, SHEAR + 0.03);   // set: driver caught above the line
          if (p.spool === i && p.spoolY != null) dBot = Math.max(dBot, p.spoolY);
          u.dr[i].visible = p.spool !== i; u.spool[i].visible = p.spool === i; u.spool[i].position.y = dBot + DRV / 2;
          u.spool[i].material = p.flag && p.flag[i] ? M[p.flag[i]] : M.steel;
          u.dr[i].position.y = dBot + DRV / 2;
          const spBot = dBot + DRV; u.sp[i].position.y = spBot; u.sp[i].scale.y = Math.max(0.2, (TOP - spBot) / 1.0) / 1.0;
          u.dr[i].material = p.flag && p.flag[i] ? M[p.flag[i]] : M.steel; u.kp[i].material = p.flagK && p.flagK[i] ? M[p.flagK[i]] : M.brass;
        });
        M.shine.opacity = 0.9 * (p.shear || 0);
        u.pk.visible = !!p.pick; if (p.pick) {   // [x of the pin under the tip, tip height (= key pin bottom), in 0..1]
          const [px2, th, pin] = p.pick, HK = 0.95, Sx = px2 + 0.1, Sy = th - HK, Px = 7.0, Py = -1.3, a2 = Math.atan2(Py - Sy, Px - Sx), dd = lerp(16, 0, pin == null ? 1 : pin);
          u.pk.rotation.set(0, 0, a2); u.pk.position.set(Sx + Math.cos(a2) * dd, Sy + Math.sin(a2) * dd, 0.7); }   // v6: in front of the cut face, never hidden
        u.tw.visible = !!p.tw;
      }
      if (st.mod) {   // {keyIn, turn deg, pick 0..1 in, tw, jig}
        const u = S.mod.userData, m = st.mod;
        u.key.visible = (m.keyIn || 0) > 0.001; u.key.rotation.z = -(m.turn || 0) * Math.PI / 180;
        u.key.position.z = 0.95 + lerp(8, -3.6, m.keyIn || 0);
        u.pick.visible = (m.pick || 0) > 0.001; u.pick.position.set(0.05, 0.05 + (m.jig || 0) * 0.06, 0.95); u.pickIn.position.z = lerp(8, -1.0, m.pick || 0); u.pick.rotation.set(0.12 + (m.jig || 0) * 0.02, 1.05, 0);
        u.tw.visible = (m.tw || 0) > 0.001; u.tw.position.z = 0.95 + lerp(5, -0.9, m.tw || 0); u.tw.rotation.set(0, 0, 0.55 + 0.04 * (m.tw || 0));
      }
      S.table.userData.crowd.visible = !!(st.table && st.table.crowd);
      if (st.dock) { const u = S.dock.userData, d = st.dock; u.gL.rotation.y = -1.1 * (d.open || 0); u.gR.rotation.y = 1.1 * (d.open || 0); u.lampLight.intensity = d.lamp == null ? 3000 : d.lamp;
        const L = u.glock.userData; L.key.visible = (d.keyIn || 0) > 0.001; L.key.position.z = lerp(14, 0, d.keyIn || 0); L.key.rotation.z = -(d.turn || 0) * Math.PI / 180; L.bolt.position.x = 3.2 * clamp01((d.turn || 0) / 300); }
      Object.values(S).forEach((o) => { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); });
      if (st.place) Object.entries(st.place).forEach(([k, p]) => { S[k].position.set(p[0] || 0, p[1] || 0, p[2] || 0); S[k].rotation.set(p[4] || 0, p[3] || 0, 0); S[k].scale.setScalar(p[5] == null ? 1 : p[5]); });
      const c = st.cam; setCam(...c); win.intensity = st.window != null ? st.window : 0; if (win.intensity) { win.position.set(c[0] - 60, c[1] + 45, c[2] + 70); win.target.position.set(c[0] - 2, c[1] + 2, 0); } sun.target.position.set(c[0], c[1], c[2]); sun.position.set(c[0] - 60, c[1] + 80, c[2] + 90);
      if (st.torch) { const T = st.torch; torch.intensity = T[3] == null ? 85 : T[3]; torch.position.set(camera.position.x + 6, camera.position.y + 4, camera.position.z); torch.target.position.set(T[0], T[1], T[2]); } else torch.intensity = 0;
      bokeh.uniforms.focus.value = c[3] * DK * (st.focusK || 1); bokeh.uniforms.aperture.value = st.aperture != null ? st.aperture : 0.00012;
      sao.params.saoIntensity = st.ao != null ? st.ao : 0.0; grade.uniforms.seed.value = (st.seed || 0) % 97;
      composer.render();
    }
    return { draw, project, S, camera, NEED, PX, LK, SHEAR, KT };
  }
  return { mount };
})();
if (typeof window !== 'undefined') window.LockCopy = LockCopy;
