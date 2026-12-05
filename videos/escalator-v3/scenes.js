/* EscMall — realistic escalator in a shopping mall (Three.js r158, lock v2 look: PBR metal, glass, soft shadows,
 * depth of field, vignette + grain). Units: cm. The escalator mechanism is Escalator3D (escalator3d.js).
 *   const S = EscMall.mount(canvas, { w, h }); S.draw(state)
 * state: { cam:[tx,ty,tz,dist,az,el], t (machine time s), clad 0..1, hl:{tracks,comb,gear,step,returnSteps},
 *          ghost:{on, tilt 0..1, slide 0..1}, cup:stepIndex, shoes:{step | at:[x,y,z]}, danger 0..1, aperture, focusK }
 */
const EscMall = (function () {
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const lerp = (a, b, u) => a + (b - a) * u;
  function rng(seed) { let r = seed || 7; return () => ((r = (r * 9301 + 49297) % 233280) / 233280); }
  function canvasTex(fn, w = 512, h = 512, rep = [1, 1]) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }

  function mount(canvas, opts) {
    const W = opts.w, H = opts.h, EX = window.EX;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1); renderer.setSize(W, H, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92; renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
    const BG = 0xcfc8bd;
    const scene = new THREE.Scene(); scene.background = new THREE.Color(BG); scene.fog = new THREE.Fog(BG, 2600, 7000);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new EX.RoomEnvironment(renderer), 0.04).texture;
    const FOV = 30;
    const camera = new THREE.PerspectiveCamera(FOV, W / H, 5, 12000);
    const hemi = new THREE.HemisphereLight(0xfff6ea, 0x8f8577, 0.35); scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff1dc, 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -700, right: 700, top: 700, bottom: -700, near: 50, far: 4000 }); sun.shadow.bias = -0.0003; sun.shadow.radius = 8; sun.shadow.blurSamples = 16;
    scene.add(sun); scene.add(sun.target);
    const fill = new THREE.DirectionalLight(0xdfe8ff, 0.45); fill.position.set(1200, 400, 1600); scene.add(fill);

    // post: multisampled HDR → depth of field → tone map → vignette + grain
    const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
    const composer = new EX.EffectComposer(renderer, rt); composer.setPixelRatio(1); composer.setSize(W, H);
    composer.addPass(new EX.RenderPass(scene, camera));
    const bokeh = new EX.BokehPass(scene, camera, { focus: 1000, aperture: 0.000012, maxblur: 0.009 }); composer.addPass(bokeh);
    composer.addPass(new EX.OutputPass());
    const grade = new EX.ShaderPass({ uniforms: { tDiffuse: { value: null }, seed: { value: 0 }, vig: { value: 0.26 }, grain: { value: 0.03 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform sampler2D tDiffuse; uniform float seed, vig, grain; varying vec2 vUv;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
        void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = vUv - 0.5; d.x *= 0.62; float v = 1.0 - vig * smoothstep(0.18, 0.62, length(d));
          c.rgb *= v; c.rgb += (h(vUv * 1000.0) - 0.5) * grain; gl_FragColor = c; }` });
    composer.addPass(grade);

    const std = (c, m, r, extra = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: c, metalness: m, roughness: r }, extra));
    const M = {
      tile: std(0xffffff, 0, 0.22, { clearcoat: 0.6, clearcoatRoughness: 0.15, map: canvasTex((g, w, h) => {
        g.fillStyle = '#d2c9bb'; g.fillRect(0, 0, w, h); const r = rng(3);
        for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const k = 206 + (r() * 16 | 0); g.fillStyle = `rgb(${k},${k - 6},${k - 14})`; g.fillRect(i * 256 + 3, j * 256 + 3, 250, 250);
          for (let n = 0; n < 220; n++) { g.fillStyle = `rgba(120,100,80,${0.03 + r() * 0.05})`; g.fillRect(i * 256 + r() * 250, j * 256 + r() * 250, 2 + r() * 10, 1 + r() * 3); } }
        g.fillStyle = '#b9b0a2'; g.fillRect(0, 0, w, 3); g.fillRect(0, 256, w, 3); g.fillRect(0, 0, 3, h); g.fillRect(256, 0, 3, h);
      }, 512, 512, [50, 50]) }),
      slabEdge: std(0xdcd5ca, 0, 0.6), column: std(0xe6e1d8, 0, 0.45), dark: std(0x2b2d31, 0.2, 0.7),
      rail: std(0xcfd4da, 1, 0.2), glass: new THREE.MeshPhysicalMaterial({ color: 0xe6f2f2, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false }),
      pit: std(0x3a3c40, 0.3, 0.8),
      cupW: std(0xf7f5f0, 0, 0.55), cupLid: std(0x3b2a20, 0, 0.5), sleeve: std(0xa8743f, 0, 0.8),
      shoe: std(0xf4f4f2, 0, 0.55), sole: std(0xdedbd4, 0, 0.7), lace: std(0x1d1f24, 0, 0.6), jeans: std(0x2f4a73, 0, 0.85),
      ghost: std(0xe0342b, 0.2, 0.45, { transparent: true, opacity: 0.55, emissive: 0xe0342b, emissiveIntensity: 0.35, depthWrite: false }),
      dangerRed: std(0xe0342b, 0.1, 0.4, { emissive: 0xe0342b, emissiveIntensity: 0.6 }),
    };
    const mesh = (g, m, p, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (p) p.add(o); return o; };
    const box = (w, h, d, m, p, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, p, x, y, z);
    const rbox = (w, h, d, r, m, p, x, y, z) => mesh(new EX.RoundedBoxGeometry(w, h, d, 4, r), m, p, x, y, z);

    // ---------------- the escalator
    const cladMap = canvasTex((g, w, h) => { g.fillStyle = '#dfe2e6'; g.fillRect(0, 0, w, h); const r = rng(11);
      for (let i = 0; i < 900; i++) { const k = 200 + (r() * 50 | 0); g.fillStyle = `rgba(${k},${k},${k + 4},0.35)`; g.fillRect(r() * w, r() * h, 40 + r() * 160, 1); }   // brushed grain
      g.fillStyle = '#8d939b'; g.fillRect(0, 0, 5, h); g.fillRect(w / 2, 0, 5, h); }, 512, 512, [1 / 240, 1 / 240]);
    const E = Escalator3D.build(THREE, scene, { rise: 300, angle: 30, cladMap });
    const { XT, XB, rise, Z } = E, X2 = E.run;
    E.M.yellowBase = E.M.yellow.clone();

    // ---------------- the mall
    const mall = new THREE.Group(); scene.add(mall);
    // lower floor with a pit opening under the bottom of the truss (x XB-60..280, |z| < Z+30)
    { const sh = new THREE.Shape([[-4000, -4000], [5000, -4000], [5000, 4000], [-4000, 4000]].map(([x, y]) => new THREE.Vector2(x, y)));
      sh.holes.push(new THREE.Path([[XB - 60, -(Z + 31)], [280, -(Z + 31)], [280, Z + 31], [XB - 60, Z + 31]].map(([x, y]) => new THREE.Vector2(x, y))));
      const fl = new THREE.Mesh(new THREE.ShapeGeometry(sh), M.tile); fl.rotation.x = -Math.PI / 2; fl.position.y = 14; fl.receiveShadow = true; mall.add(fl);
      // ShapeGeometry UVs are in cm → scale the map
      const uv = fl.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 9000 + 0.5, uv.getY(i) / 9000 + 0.5);
      box(400, 4, 2 * Z + 80, M.pit, mall, 90, -170, 0); }
    // upper floor slab: two side wings from the slab edge (x = X2+80), one full slab behind the truss end
    const EDGE = X2 + 80, SLT = rise + 14;
    [[-1, -(Z + 31) - 1500]].forEach(([sd, zc]) => { const sl = box(4000, 80, 3000, M.slabEdge, mall, EDGE + 2000, SLT - 40, sd * (Z + 31 + 1500)); sl.material = M.slabEdge;
      const top = new THREE.Mesh(new THREE.PlaneGeometry(4000, 3000), M.tile); top.rotation.x = -Math.PI / 2; top.position.set(EDGE + 2000, SLT + 0.3, sd * (Z + 31 + 1500)); top.receiveShadow = true; mall.add(top);
      // glass balustrade along the slab edge
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(1400, 100), M.glass); gl.rotation.y = Math.PI / 2; gl.position.set(EDGE - 6, SLT + 50, sd * (Z + 40 + 700)); mall.add(gl);
      const tr = mesh(new THREE.CylinderGeometry(2.5, 2.5, 1400, 12), M.rail, mall, EDGE - 6, SLT + 102, sd * (Z + 40 + 700)); tr.rotation.x = Math.PI / 2;
      for (let k = 0; k <= 7; k++) box(4, 100, 4, M.rail, mall, EDGE - 6, SLT + 50, sd * (Z + 40 + k * 200)); });
    box(3000, 80, 2 * (Z + 31), M.slabEdge, mall, XT + 140 + 1500, SLT - 40, 0);
    { const top = new THREE.Mesh(new THREE.PlaneGeometry(3000, 2 * (Z + 31)), M.tile); top.rotation.x = -Math.PI / 2; top.position.set(XT + 140 + 1500, SLT + 0.3, 0); mall.add(top); }
    // columns
    [[-700, -700], [1500, -700], [-700, 900], [2300, 900], [600, -1300]].forEach(([x, z]) => mesh(new THREE.CylinderGeometry(38, 38, 1200, 40), M.column, mall, x, 600, z));
    // shop fronts: back wall (z = -1500) two levels + left wall (x = -2200); warm windows and signs (unlit, so they glow through the blur)
    const shopTex = (seed, hue) => canvasTex((g, w, h) => {
      g.fillStyle = '#3a3633'; g.fillRect(0, 0, w, h); const r = rng(seed);
      g.fillStyle = `hsl(${hue},70%,62%)`; g.fillRect(40, 20, w - 80, 46);                           // sign band
      g.fillStyle = '#fff4e2'; g.font = '700 30px Arial'; g.textAlign = 'center'; g.fillText(['STORE', 'CAFÉ', 'SHOES', 'BOOKS', 'TECH'][seed % 5], w / 2, 54);
      const gr = g.createLinearGradient(0, 90, 0, h); gr.addColorStop(0, '#fff2d8'); gr.addColorStop(1, '#e8c79a'); g.fillStyle = gr; g.fillRect(20, 90, w - 40, h - 100);
      for (let i = 0; i < 9; i++) { g.fillStyle = `hsla(${(hue + r() * 80) | 0},45%,${40 + r() * 30 | 0}%,0.85)`; g.fillRect(40 + r() * (w - 120), 200 + r() * (h - 260), 30 + r() * 60, 40 + r() * 80); }
      g.fillStyle = 'rgba(40,36,33,0.9)'; for (let x = 20; x < w; x += 118) g.fillRect(x, 90, 6, h - 100);
    }, 512, 512);
    const shop = (x, y, z, ry, seed, hue) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(560, 280), new THREE.MeshBasicMaterial({ map: shopTex(seed, hue), fog: true })); m.position.set(x, y, z); m.rotation.y = ry; mall.add(m); };
    for (let i = 0; i < 9; i++) { shop(-2000 + i * 640, 14 + 150, -1500, 0, i, [200, 20, 340, 120, 45][i % 5]); shop(-2000 + i * 640, SLT + 160, -1500, 0, i + 3, [30, 190, 280, 90, 10][i % 5]); }
    for (let i = 0; i < 6; i++) { shop(-2200, 14 + 150, -1200 + i * 640, Math.PI / 2, i + 7, [10, 210, 50, 300][i % 4]); shop(-2200, SLT + 160, -1200 + i * 640, Math.PI / 2, i + 11, [160, 30, 250, 60][i % 4]); }
    box(7000, 1400, 20, M.slabEdge, mall, 1000, 600, -1530); box(20, 1400, 5000, M.slabEdge, mall, -2230, 600, 500);
    box(7000, 60, 40, M.slabEdge, mall, 1000, SLT - 30, -1480);   // upper-level floor edge along the back wall

    // ---------------- props: coffee cup, sneakers (+ legs), ghost single-track steps
    const cup = new THREE.Group(); scene.add(cup);
    { const pr = [[0, 0], [3.3, 0], [3.4, 0.4], [4.6, 11.5], [4.8, 11.8], [0, 11.8]].map(([r, y]) => new THREE.Vector2(r, y));
      mesh(new THREE.LatheGeometry(pr, 40), M.cupW, cup);
      mesh(new THREE.CylinderGeometry(4.5, 4.2, 4, 40), M.sleeve, cup, 0, 6, 0);
      mesh(new THREE.CylinderGeometry(4.9, 4.9, 1.3, 40), M.cupLid, cup, 0, 12.2, 0); mesh(new THREE.CylinderGeometry(3.6, 4.6, 1.2, 40), M.cupLid, cup, 0, 13.4, 0); }
    const shoe = (p, z) => { const s = new THREE.Group(); p.add(s); s.position.z = z;
      rbox(29, 3.2, 10.5, 1.4, M.sole, s, 0, 1.6, 0); rbox(25, 7, 9.4, 3.2, M.shoe, s, -1.5, 6, 0); rbox(9, 6, 8.6, 3, M.shoe, s, -10, 10.5, 0);
      for (let k = 0; k < 4; k++) box(1.0, 0.5, 6, M.lace, s, 2 - k * 3.2, 9.7 - k * 0.6, 0); return s; };
    const shoes = new THREE.Group(); scene.add(shoes); shoe(shoes, -11); shoe(shoes, 11);
    const legs = new THREE.Group(); shoes.add(legs);
    [-11, 11].forEach((z) => { const l = mesh(new THREE.CylinderGeometry(6.5, 5.2, 95, 24), M.jeans, legs, -10, 62, z); });
    const loneShoe = new THREE.Group(); scene.add(loneShoe); shoe(loneShoe, 0);
    // ghost steps riding ONE track (the "what if"): each one follows the track's slope, so it tilts on the incline
    const ghosts = []; for (let i = 0; i < 9; i++) { const g = new THREE.Group(); scene.add(g);
      box(39, 3, 96, M.ghost, g, -19.5, 10, 0); box(2, 22, 94, M.ghost, g, 0.5, -1, 0); box(36, 12, 2, M.ghost, g, -18, 2, -46); box(36, 12, 2, M.ghost, g, -18, 2, 46);
      g.traverse((o) => { if (o.isMesh) o.castShadow = false; }); ghosts.push(g); }
    const ghostTrack = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 120 }, (_, i) => { const x = XB + (XT - XB) * i / 119; return new THREE.Vector3(x, E.prof(x) - 4, 0); })), 200, 2.2, 8, false), M.ghost, scene);

    const setCam = (tx, ty, tz, d, az, el) => { const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180; camera.position.set(tx + d * Math.sin(a) * Math.cos(e), ty + d * Math.sin(e), tz + d * Math.cos(a) * Math.cos(e)); camera.lookAt(tx, ty, tz); camera.updateMatrixWorld(); };
    const v = new THREE.Vector3();
    const project = (x, y, z) => { v.set(x, y, z); v.project(camera); return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H]; };
    // place an object on a step's tread (local tread top y = 12.6; tread spans local x -39..0)
    const onStep = (obj, i, t, speed, lx, lz = 0) => { const p = E.stepPose(i, t, speed); const c = Math.cos(-p.flip), s = Math.sin(-p.flip);
      obj.position.set(p.x + lx * c - 12.6 * s, p.y + lx * s + 12.6 * c, lz); obj.rotation.set(0, 0, -p.flip); return p; };
    const slopeAng = (x) => Math.atan2(E.prof(x + 2) - E.prof(x - 2), 4);

    function draw(st) {
      const t = st.t || 0, speed = st.speed == null ? 50 : st.speed;
      E.update(t, { speed, hl: st.hl || {}, clad: st.clad == null ? 1 : st.clad, hideAll: !!(st.ghost && st.ghost.on) });
      M.dangerRed.emissiveIntensity = 0.6 * (st.danger || 0);
      E.M.yellow.emissive = E.M.yellow.emissive || new THREE.Color(); E.M.yellow.emissive.setHex(0xe0342b); E.M.yellow.emissiveIntensity = 1.4 * (st.danger || 0);
      E.M.yellow.color.setHex((st.danger || 0) > 0.05 ? 0xf06a3a : 0xf2c230);
      cup.visible = st.cup != null; if (cup.visible) { onStep(cup, st.cup, t, speed, -22, 18); cup.rotation.set(0, 0.6, 0); }
      shoes.visible = !!st.shoes; legs.visible = !!(st.shoes && st.shoes.legs);
      if (st.shoes) { if (st.shoes.step != null) { onStep(shoes, st.shoes.step, t, speed, -6); shoes.rotation.y = 0; } else { shoes.position.set(...st.shoes.at); shoes.rotation.set(0, st.shoes.ry || 0, 0); } }
      const G = st.ghost; ghostTrack.visible = !!(G && G.on); loneShoe.visible = false;
      ghosts.forEach((g, k) => { g.visible = !!(G && G.on); if (!g.visible) return;
        const x = XB - 170 + k * 82 + t * speed, y = E.prof(x), a = slopeAng(x) * (G.tilt == null ? 1 : G.tilt);
        g.position.set(x, y - 2, 0); g.rotation.set(0, 0, a);
        if (k === (G.shoeStep ?? 4)) { loneShoe.visible = true; const sl = clamp01(G.slide || 0);   // slides down the tilted tread, then falls off the back edge
          const lx = -14 - 34 * sl * sl, ca = Math.cos(a), sa = Math.sin(a), drop = Math.max(0, lx + 39) < 0 ? 0 : 0;
          loneShoe.position.set(x + lx * ca - 12.6 * sa, y - 2 + lx * sa + 12.6 * ca - 160 * Math.max(0, sl - 0.7) ** 2 - drop, 0);
          loneShoe.rotation.set(0, 0, a + 2.2 * Math.max(0, sl - 0.65)); } });
      const c = st.cam; setCam(...c);
      sun.target.position.set(c[0], c[1], c[2]); sun.position.set(c[0] - 500, c[1] + 1400, c[2] + 700);
      bokeh.uniforms.focus.value = c[3] * (st.focusK || 1); bokeh.uniforms.aperture.value = st.aperture != null ? st.aperture : 0.000012;
      grade.uniforms.seed.value = (st.seed || 0) % 97;
      composer.render();
    }
    const ghostX = (k, t, speed = 50) => XB - 170 + k * 82 + t * speed;
    return { draw, project, E, camera, onStep, M, ghostX };
  }
  return { mount };
})();
if (typeof window !== 'undefined') window.EscMall = EscMall;
