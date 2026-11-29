/* Wing3D — reusable 3D wing slice with live airflow (Three.js, style v4). Units: arbitrary (chord 420).
 * A NACA 4412 section extruded over a short span (cut face in channel blue, brushed-aluminium skin), stream tubes + particles in
 * front of the cut face, a yellow LIFT arrow, low/high pressure glows, downwash arrows. Physics shown (NASA Glenn "What is Lift?"):
 * the tilted + curved wing turns the flow DOWN (downwash) → lift up; faster flow + lower pressure over the top; past the critical
 * angle the flow SEPARATES from the top surface (stall): the top streams stop following the curve, a turbulent wake forms, the
 * downwash and the lift collapse.
 *
 *   const wing = Wing3D.build(THREE, scene, { span: 110 });
 *   wing.update(t, { aoa: 6, stall: 0, turb: 0, flow: 1, lift: 1, liftScale: 1, pressure: 0, down: 0, dip: 0 });
 *   wing.pt.le / wing.pt.te / wing.pt.top(i) / wing.pt.bottom(i)  → [x, y, z] for labels (i = 0..80 along the chord)
 *   wing.streamY(x, y0) → height of the stream that starts at y0 (for labels on the air)
 * Shared by videos/airplane-short (inline copy) and videos/airplane-long.
 */
const Wing3D = (function () {
  const lerp = (a, b, u) => a + (b - a) * u;
  function build(THREE, scene, opts = {}) {
    const C = opts.chord ?? 420, SPAN = opts.span ?? 110, N = 80;
    function naca(xn) {
      const m = 0.04, p = 0.4, t = 0.12;
      const yt = 5 * t * (0.2969 * Math.sqrt(xn) - 0.126 * xn - 0.3516 * xn * xn + 0.2843 * xn ** 3 - 0.1036 * xn ** 4);
      const yc = xn < p ? m / (p * p) * (2 * p * xn - xn * xn) : m / ((1 - p) ** 2) * (1 - 2 * p + 2 * p * xn - xn * xn);
      return { yc, yt };
    }
    // un-rotated section (the whole wing group is rotated by the angle of attack)
    const UP0 = [], LO0 = [], CAM0 = [];
    for (let i = 0; i <= N; i++) { const xn = 0.5 - 0.5 * Math.cos((i / N) * Math.PI), { yc, yt } = naca(xn), x = (xn - 0.5) * C; UP0.push([x, (yc + yt) * C]); LO0.push([x, (yc - yt) * C]); CAM0.push([x, yc * C, yt * C]); }
    const root = new THREE.Group(); scene.add(root);
    const wing = new THREE.Group(); root.add(wing);
    const shp = new THREE.Shape(); UP0.forEach((p, i) => (i ? shp.lineTo(p[0], p[1]) : shp.moveTo(p[0], p[1]))); for (let i = N; i >= 0; i--) shp.lineTo(LO0[i][0], LO0[i][1]);
    const geo = new THREE.ExtrudeGeometry(shp, { depth: 2 * SPAN, bevelEnabled: false, curveSegments: 1 }); geo.translate(0, 0, -SPAN);
    const skin = new THREE.MeshStandardMaterial({ color: 0xc8ced6, metalness: 0.75, roughness: 0.32 }), cut = new THREE.MeshStandardMaterial({ color: 0x1e5bff, metalness: 0.1, roughness: 0.5 });
    const wm = new THREE.Mesh(geo, [cut, skin]); wm.castShadow = true; wing.add(wm);
    wing.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([...UP0, ...LO0.slice().reverse()].map((p) => new THREE.Vector3(p[0], p[1], SPAN + 0.5))), new THREE.LineBasicMaterial({ color: 0x121317 })));
    const ribbon = (pts, off, col) => { const pos = [], idx = []; pts.forEach((p, i) => { pos.push(p[0], p[1] + off, -SPAN, p[0], p[1] + off, SPAN); if (i) { const b = 2 * i; idx.push(b - 2, b - 1, b, b - 1, b + 1, b); } });
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setIndex(idx);
      const m = new THREE.Mesh(gg, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); wing.add(m); return m; };
    const glowTop = [8, 22, 40].map((o) => ribbon(UP0, o, 0x2f8bff)), glowBot = [-8, -20].map((o) => ribbon(LO0, o, 0xff8a2a));
    // lift arrow (world-vertical: lives in root, not in the rotated wing)
    const am = new THREE.MeshStandardMaterial({ color: 0xffd21f, emissive: 0xffb000, emissiveIntensity: 0.55, roughness: 0.4 });
    const arrow = new THREE.Group(), shaft = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 1, 24), am), head = new THREE.Mesh(new THREE.ConeGeometry(42, 90, 24), am);
    arrow.add(shaft); arrow.add(head); arrow.position.set(-60, 30, SPAN + 30); root.add(arrow);
    // air
    const Y0S = [560, 360, 220, 110, -110, -220, -360, -560], X0 = -1000, X1 = 1250, NP = 12, Z = SPAN + 30;
    const tubeMat = new THREE.MeshStandardMaterial({ color: 0x2f7bff, transparent: true, opacity: 0.55, roughness: 0.6, emissive: 0x1e5bff, emissiveIntensity: 0.25 });
    const tubes = Y0S.map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), tubeMat); root.add(m); return m; });
    const parts = new THREE.InstancedMesh(new THREE.SphereGeometry(13, 14, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x9fd0ff, emissiveIntensity: 0.6, roughness: 0.3 }), Y0S.length * NP); root.add(parts);
    // turbulent wake (stall): little swirl rings above/behind the wing
    const swirlM = new THREE.MeshStandardMaterial({ color: 0xe0393e, emissive: 0xe0393e, emissiveIntensity: 0.35, transparent: true, opacity: 0 });
    const swirls = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(34, 5, 8, 28, Math.PI * 1.6), swirlM); root.add(m); return m; });
    const dm = new THREE.MeshStandardMaterial({ color: 0x1e5bff, emissive: 0x1e5bff, emissiveIntensity: 0.4 });
    const down = [0, 1, 2].map((i) => { const a = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 130, 16), dm); sh.position.y = 65; a.add(sh); const hd = new THREE.Mesh(new THREE.ConeGeometry(28, 60, 16), dm); hd.rotation.z = Math.PI; a.add(hd); a.position.set(380 + 170 * i, -40 - 120 * i, Z); a.rotation.z = 0.45; root.add(a); return a; });
    const mtx = new THREE.Matrix4();
    // ---- flow model for a given angle of attack + stall amount
    let A = 6 * Math.PI / 180, ST = 0, WY = 0;
    const rot = (x, y) => [x * Math.cos(A) + y * Math.sin(A), -x * Math.sin(A) + y * Math.cos(A)];
    function camAt(x) {   // rotated camber height + half-thickness at world x (+ wing bob)
      let prev = null;
      for (let i = 0; i <= N; i++) { const c = rot(CAM0[i][0], CAM0[i][1]); if (prev && x >= prev[0] && x <= c[0]) { const u = (x - prev[0]) / ((c[0] - prev[0]) || 1); return [lerp(prev[1], c[1], u) + WY, lerp(prev[2], CAM0[i][2], u)]; } prev = [c[0], c[1], CAM0[i][2]]; }
      return null;
    }
    const ends = () => { const le = rot(CAM0[0][0], CAM0[0][1]), te = rot(CAM0[N][0], CAM0[N][1]); return { XLE: le[0], YLE: le[1] + WY, XTE: te[0], YTE: te[1] + WY }; };
    function streamY(x, y0, turb = 0, t = 0) {
      const { XLE, YLE, XTE, YTE } = ends();
      const g = Math.exp(-Math.abs(y0) / 460), g2 = Math.min(1, Math.exp(-(Math.abs(y0) - 90) / 220));
      const turn = (A / (6 * Math.PI / 180)) * (1 - 0.75 * ST);              // downwash grows with the angle, collapses in a stall
      let c, h = 0;
      if (x < XLE) c = YLE * Math.exp((x - XLE) / 260);
      else if (x <= XTE) { const q = camAt(x) || [YTE, 0]; c = q[0]; h = q[1]; }
      else c = YTE - 470 * Math.min(1.6, turn) * (1 - Math.exp(-(x - XTE) / 420));
      let y = y0 + g * c + Math.sign(y0) * g2 * h * 1.25;
      if (ST > 0 && y0 > 0) {   // separation: past ~25 % chord the top streams fly straight on, lifted clear of the skin
        const xs = lerp(XLE, XTE, 0.25), ys = (camAt(xs) || [YLE])[0];
        if (x > xs) { const straight = y0 + g * ys + g2 * 30 + (x - xs) * Math.sin(A) * 0.6 * g; y = lerp(y, straight, ST); y += ST * g * 35 * Math.sin(0.02 * x - 9 * t + y0 * 0.03) * Math.min(1, (x - xs) / 200); }
      }
      if (turb > 0) y += turb * 70 * Math.sin(0.006 * x - 5.5 * t + y0 * 0.013) * (0.6 + 0.4 * Math.sin(0.002 * x + t * 2.3));
      return y;
    }
    const speedK = (x, y0) => { const g = Math.exp(-Math.abs(y0) / 360), on = Math.exp(-Math.pow(x / 300, 2)); return y0 > 0 ? 1 + 0.6 * g * on * (1 - 0.8 * ST) : 1 - 0.25 * g * on; };
    const TAU = {}; Y0S.forEach((y0) => { const a = [0]; for (let x = X0; x < X1; x += 10) a.push(a[a.length - 1] + 10 / speedK(x + 5, y0)); TAU[y0] = a; });
    function xAtTau(y0, tau) { const a = TAU[y0]; let lo = 0, hi = a.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m] < tau) lo = m; else hi = m; } return X0 + 10 * (lo + (tau - a[lo]) / ((a[hi] - a[lo]) || 1)); }
    const api = {
      root, wing, streamY, C, SPAN, Z,
      pt: {
        get le() { const p = rot(UP0[0][0], UP0[0][1]); return [p[0], p[1] + WY, SPAN]; },
        get te() { const p = rot(UP0[N][0], UP0[N][1]); return [p[0], p[1] + WY, SPAN]; },
        top(i) { const p = rot(UP0[i][0], UP0[i][1]); return [p[0], p[1] + WY, SPAN]; },
        bottom(i) { const p = rot(LO0[i][0], LO0[i][1]); return [p[0], p[1] + WY, SPAN]; },
        get liftTip() { return [arrow.position.x, arrow.position.y + shaft.scale.y + 90, arrow.position.z]; },
      },
      update(t, o = {}) {
        A = ((o.aoa ?? 6) * Math.PI) / 180; ST = o.stall ?? 0; WY = (o.bob ?? 0) - 130 * (o.dip ?? 0);
        const turb = o.turb ?? 0, flow = o.flow ?? 1;
        wing.rotation.z = -A + (o.wobble ?? 0); wing.position.y = WY;
        const xEnd = lerp(X0 + 200, X1, flow);
        tubes.forEach((m, i) => {
          const y0 = Y0S[i]; m.visible = flow > 0.01; if (!m.visible) return;
          const pts = []; for (let x = X0; x <= xEnd; x += 40) pts.push(new THREE.Vector3(x, streamY(x, y0, turb, t), Z));
          if (pts.length < 2) { m.visible = false; return; }
          m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(8, pts.length * 2), 6, 8, false);
        });
        let k = 0;
        Y0S.forEach((y0) => { const a = TAU[y0], tot = a[a.length - 1];
          for (let j = 0; j < NP; j++) { const tau = (((t - (o.t0 ?? 0)) * 900 + (j / NP) * tot + (y0 + 600) * 0.37) % tot + tot) % tot, x = xAtTau(y0, tau);
            mtx.makeTranslation(x, streamY(x, y0, turb, t), Z); if (!(flow > 0.5 && x < xEnd)) mtx.makeScale(0.0001, 0.0001, 0.0001); parts.setMatrixAt(k++, mtx); } });
        parts.instanceMatrix.needsUpdate = true;
        // wake swirls
        const { XLE, XTE } = ends();
        swirlM.opacity = 0.85 * ST;
        swirls.forEach((m, i) => { const u = ((t * 0.35 + i / swirls.length) % 1), x = lerp(lerp(XLE, XTE, 0.3), XTE + 520, u), y = (camAt(Math.min(x, XTE)) || [ends().YTE])[0] + 60 + 90 * u + 25 * Math.sin(i * 2.1 + t * 3);
          m.visible = ST > 0.02; m.position.set(x, y, Z - 10); m.rotation.z = -t * 6 - i; m.scale.setScalar(0.6 + 0.8 * u); });
        // downwash arrows, lift arrow, pressure glows
        const dA = (o.down ?? 0) * (1 - 0.8 * ST);
        down.forEach((a, i) => { a.visible = dA > 0.02; a.scale.setScalar(Math.max(0.01, dA * (1 - 0.15 * i))); });
        const lA = o.lift ?? 0, len = Math.max(1, 420 * (o.liftScale ?? 1) * lA * (1 - 0.85 * ST));
        arrow.visible = lA > 0.02; shaft.scale.y = len; shaft.position.y = len / 2; head.position.y = len + 40; arrow.position.y = 30 + WY;
        const pA = (o.pressure ?? 0) * (1 - 0.7 * ST);
        glowTop.forEach((m, i) => { m.material.opacity = pA * (0.42 - 0.12 * i) * (0.85 + 0.15 * Math.sin(t * 6 + i)); });
        glowBot.forEach((m, i) => { m.material.opacity = pA * (0.32 - 0.1 * i); });
      },
    };
    return api;
  }
  return { build };
})();
if (typeof window !== 'undefined') window.Wing3D = Wing3D;
if (typeof module !== 'undefined') module.exports = Wing3D;
