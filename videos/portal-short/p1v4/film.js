/* PORTAL Part 1 v4 — HOOK TEST (first 7 s) for the owner's ✓ before the full rebuild.
 * Owner 2026-12-01: full-speed sprint, seen from the FRONT and really close, storm + lightning, urgency; they open the door
 * with a hand and both run through it; Becker-style weight and speed; no stares, no cute.                                  */
(function () {
  const H = window.History2D, G = window.Guide2D;
  const { f, clamp01, win, lerp, io, sp, hash } = H.util;
  const { R, Pth, Circ, Txt, view, lighting } = H;
  const INK = '#121317', W = 1080, HH = 1920, OTTO = { gear: true }, GUS = H.OUT.buddy;
  const T = { bolt: 0.45, side: 1.6, house: 4.0, knob: 5.0, open: 5.35, burst: 5.9, shove: 6.35, slam: 6.85, turn: 7.15, pan: 7.4, END: 9.0 };
  window.FILM = { END: T.END }; window.P1 = T;
  const cs = (k) => `stroke="${INK}" stroke-width="${k}" paint-order="stroke" stroke-linejoin="round"`;
  const shake = (t, t0, k, d = 4) => (t > t0 ? k * Math.exp(-(t - t0) * d) : 0);
  function boltPath(x0, y0, x1, y1, seed, a, wd = 1) {
    if (a <= 0.01) return '';
    let d = `M${f(x0)},${f(y0)}`; const n = 10;
    for (let i = 1; i <= n; i++) { const u = i / n; d += ` L${f(lerp(x0, x1, u) + (i < n ? (hash(seed + i) - 0.5) * 120 * wd : 0))},${f(lerp(y0, y1, u))}`; }
    return `<g opacity="${f(a)}"><path d="${d}" stroke="#AFC3FF" stroke-width="${70 * wd}" fill="none" opacity="0.35"/><path d="${d}" stroke="#FFFFFF" stroke-width="${14 * wd}" fill="none"/></g>`;
  }
  function rain(t, a = 1, slant = -36) { let o = `<g opacity="${f(0.5 * a)}" stroke="#D4DEFF" stroke-width="3" stroke-linecap="round">`; for (let i = 0; i < 110; i++) { const ph = (t * (2.6 + hash(i)) + hash(i * 3)) % 1, x = -200 + hash(i * 7) * 1500 + ph * 200, y = -150 + ph * 2200; o += `<path d="M${f(x)},${f(y)} l${slant},100"/>`; } return o + '</g>'; }
  // ---------- front sprint: perspective street rushing away behind them (camera dollies back as fast as they run) ----------
  const VPX = 540, VPY = 700, FOC = 900, CAMY = 170;
  const proj = (X, Y, Z) => [VPX + X * FOC / Z, VPY + (CAMY - Y) * FOC / Z];
  function frontStreet(t) {
    let o = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151827"/><stop offset="1" stop-color="#3A4064"/></linearGradient></defs><rect width="1080" height="${VPY + 4}" fill="url(#sky)"/>`;
    for (let i = 0; i < 9; i++) o += `<ellipse cx="${f(80 + i * 130 + 30 * Math.sin(t + i))}" cy="${f(160 + 70 * hash(i))}" rx="${f(220 + 60 * hash(i * 2))}" ry="${f(70 + 30 * hash(i))}" fill="${i % 2 ? '#262B45' : '#1E2238'}"/>`;
    o += `<rect y="${VPY}" width="1080" height="${HH - VPY}" fill="#2B2C34"/>`;
    const road = [proj(-260, 0, 60), proj(260, 0, 60), proj(260, 0, 9000), proj(-260, 0, 9000)];
    o += `<path d="M${road.map((p) => p.map(f).join(',')).join(' L')}Z" fill="#33343C"/>`;
    const speed = 900;   // cm/s the world rushes away
    for (let k = 0; k < 16; k++) {   // dashed centre line + sidewalk joints streaming toward the vanishing point
      const z = 80 + ((k * 260 + t * speed) % 4200);
      const [a1, b1] = proj(-6, 0, z), [a2, b2] = proj(6, 0, z + 110), [c1, d1] = proj(6, 0, z), [c2] = proj(-6, 0, z + 110);
      o += `<path d="M${f(a1)},${f(b1)} L${f(c1)},${f(d1)} L${f(a2)},${f(b2)} L${f(c2)},${f(b2)}Z" fill="#D9D3B8" opacity="0.8"/>`;
    }
    for (let side of [-1, 1]) for (let k = 0; k < 9; k++) {   // houses both sides, sliding away
      const z = 160 + ((k * 520 + t * speed + (side > 0 ? 260 : 0)) % 4700), X0 = side * 420, X1 = side * 1100, hgt = 520 + 140 * hash(k * 3 + side);
      const p1 = proj(X0, 0, z), p2 = proj(X0, hgt, z), p3 = proj(X0, hgt, z + 420), p4 = proj(X0, 0, z + 420), q = proj(X1, hgt, z);
      const col = ['#3E3A55', '#463F5A', '#3A3E58'][k % 3];
      o += `<path d="M${p1.map(f)} L${p2.map(f)} L${p3.map(f)} L${p4.map(f)}Z" fill="${col}" stroke="${INK}" stroke-width="${f(Math.max(1, 900 / z * 3))}"/>`;
      o += `<path d="M${p2.map(f)} L${f(q[0])},${f(p2[1])} L${f(q[0])},${f(p1[1])} L${p1.map(f)}Z" fill="#2E2B42"/>`;
      if (hash(k + side * 5) > 0.5) { const w1 = proj(X0, hgt * 0.55, z + 120), w2 = proj(X0, hgt * 0.75, z + 240); o += `<path d="M${f(w1[0])},${f(w1[1])} L${f(w1[0])},${f(w2[1])} L${f(w2[0])},${f(w2[1] + (w1[1] - w2[1]) * 0.1)} L${f(w2[0])},${f(w1[1])}Z" fill="#E9C46A" opacity="0.9"/>`; }
    }
    return o;
  }
  function speedLines(t, a) {   // Becker-style radial streaks from the vanishing point
    let o = `<g opacity="${f(a)}" stroke="#FFFFFF" stroke-linecap="round">`;
    for (let i = 0; i < 26; i++) { const ang = hash(i) * Math.PI * 2, ph = (t * 2.2 + hash(i * 3)) % 1, r0 = 300 + ph * 900, r1 = r0 + 160 + 120 * hash(i);
      o += `<path d="M${f(VPX + Math.cos(ang) * r0)},${f(VPY + Math.sin(ang) * r0 * 1.4)} L${f(VPX + Math.cos(ang) * r1)},${f(VPY + Math.sin(ang) * r1 * 1.4)}" stroke-width="${f(2 + 4 * hash(i * 5))}" opacity="${f(0.5 * (1 - ph))}"/>`; }
    return o + '</g>';
  }
  function frontRunner(t, outfit, phase, expr, mouthOpen) {   // full sprint, facing camera: knees up, fists pumping, body bouncing
    const ph = t * 10.5 + phase, u = Math.sin(ph), L = Math.max(0, u), Rr = Math.max(0, -u);
    return { x: 0, y: 0, s: 1, dir: 1, face: 0.06 * Math.sin(ph * 0.5), outfit, expr, blink: 0, look: [0, 0], mouth: mouthOpen ? 'scream' : undefined,
      legL: { x: -30 + 8 * L, y: 150 - 120 * L, bend: 0.65 * L }, legR: { x: 30 - 8 * Rr, y: 150 - 120 * Rr, bend: -0.65 * Rr },
      armL: { x: -70 + 30 * Rr, y: 90 - 150 * Rr, bend: 0.5 }, armR: { x: 70 - 30 * L, y: 90 - 150 * L, bend: -0.5 }, handL: 'fist', handR: 'fist',
      bob: 22 * Math.abs(Math.cos(ph)), lean: 0.04, headTilt: 0.06 * Math.sin(ph) };
  }
  // ---- a real sprint cycle (side view): stance → heel kicks up behind → knee drives forward → reach → contact ----
  function sprint(t, o = {}, period = 0.38) {
    const ph = t / period, dr = o.dir || 1, out = {};
    let flight = 0;
    ['legR', 'legL'].forEach((k, i) => {
      const u = ((ph + i * 0.5) % 1 + 1) % 1; let x, y, b;
      if (u < 0.32) { const v = u / 0.32; x = lerp(78, -70, v); y = 150; b = -0.12; }                                  // stance: foot pushes back
      else if (u < 0.6) { const v = (u - 0.32) / 0.28; x = lerp(-70, -78, v) - 18 * Math.sin(Math.PI * v); y = 150 - 95 * Math.sin(Math.PI * v * 0.5 + 0.0) ; b = -0.95 * Math.sin(Math.PI * v * 0.9 + 0.2); }   // heel kicks up behind
      else if (u < 0.86) { const v = (u - 0.6) / 0.26; x = lerp(-78, 62, io(v)); y = lerp(55, 70, v); b = -0.9; }      // knee drives forward, high
      else { const v = (u - 0.86) / 0.14; x = lerp(62, 78, v); y = lerp(70, 150, io(v)); b = lerp(-0.9, -0.12, v); }   // reach and plant
      out[k] = { x: dr * x, y, bend: b };
      if (u > 0.32 && u < 0.5) flight = Math.max(flight, Math.sin(Math.PI * (u - 0.32) / 0.18));
    });
    const sw = Math.sin(ph * Math.PI * 2);
    Object.assign(out, { lean: 0.38, crouch: 0.12, bob: 16 * flight, squash: 1 - 0.05 * (1 - flight), headDX: 12,
      armR: { x: dr * 58 * sw, y: 55 - 35 * Math.abs(sw), bend: -0.9 }, armL: { x: -dr * 58 * sw, y: 55 - 35 * Math.abs(sw), bend: 0.9 }, handR: 'fist', handL: 'fist' });
    return Object.assign(out, o);
  }
  function shotRun(t) {
    const flash = Math.max(t < 0.18 ? 1 - t / 0.18 : 0, t > T.bolt ? Math.exp(-(t - T.bolt) * 6) : 0);
    const d = 760 * t, ox = d, gx = d - 230;
    let w = R(ox - 4000, -4000, 8000, 4000, '#1A1E33', 0);
    for (let i = 0; i < 12; i++) w += `<ellipse cx="${f(ox * 0.85 - 1400 + i * 300)}" cy="${f(-1150 + 80 * hash(i))}" rx="${f(260)}" ry="90" fill="${i % 2 ? '#262B45' : '#20243A'}"/>`;
    for (let i = -8; i < 40; i++) { const x = i * 420 + ox * 0.35, hgt = 520 + 160 * hash(i * 3.1); w += R(x, -hgt - 120, 360, hgt, '#3A3653', 0) + Pth(`M${x - 20},${-hgt - 120} L${x + 180},${-hgt - 290} L${x + 380},${-hgt - 120}Z`, '#2E2A45', 0) + R(x + 70, -hgt + 30, 70, 80, hash(i) > 0.6 ? '#E9C46A' : '#24213A', 0, 6); }
    w += R(ox - 4000, -120, 8000, 120, '#334A33', 0) + R(ox - 4000, -40, 8000, 140, '#6A665F', 6) + R(ox - 4000, 100, 8000, 900, '#2B2C34', 0);
    for (let i = -20; i < 120; i++) w += `<path d="M${i * 160},-40 L${i * 160 - 30},100" stroke="#55524C" stroke-width="5"/>`;
    // the lamp post right behind them gets struck
    const LX = 420, hit = t > T.bolt, k = hit ? t - T.bolt : 0;
    w += `<g transform="rotate(${f(hit ? -22 * Math.min(1, k * 2.2) : 0)} ${LX} -40)"><path d="M${LX},-40 L${LX},-700 L${LX + 90},-700" stroke="#1C1E26" stroke-width="18" fill="none"/>` + Circ(LX + 95, -690, 22, hit ? '#FFF6C9' : '#F2C230', 5) + '</g>';
    if (hit) for (let i = 0; i < 24; i++) { const a = -Math.PI * hash(i), dd = 40 + k * (400 + 800 * hash(i * 2)); w += Circ(LX + 90 + Math.cos(a) * dd, -690 + Math.sin(a) * dd * 0.8 + 700 * k * k, 6 + 8 * hash(i * 3), i % 3 ? '#FFD27A' : '#FFFFFF', 0, `opacity="${f(Math.max(0, 1 - k))}"`); }
    w += boltPath(LX + 60, -2600, LX + 95, -690, 9, hit ? Math.exp(-k * 4) : 0, 1.5);
    const startle = hit && k < 0.5;
    const po = sprint(t, { x: ox, y: 0, s: 1, dir: 1, face: 0.55, outfit: OTTO, expr: startle ? 'panic' : 'determined', blink: 0, look: startle ? [-1, -0.3] : [1, 0] });
    const pg = sprint(t + 0.17, { x: gx, y: 0, s: 1, dir: 1, face: 0.45, outfit: GUS, expr: 'panic', blink: 0, look: [1, 0] });
    for (const [x, c] of [[ox, '#1E5BFF'], [gx, '#3F7A5A']]) for (let i = 0; i < 5; i++) w += `<path d="M${f(x - 90 - i * 30)},${f(-320 + i * 55)} l${f(-170 - 40 * i)},0" stroke="${i < 2 ? c : '#FFFFFF'}" stroke-width="${f(9 - i)}" stroke-linecap="round" opacity="${f(0.5 - i * 0.08)}"/>`;
    w += H.who('buddy', pg) + G.draw(po);
    const sh = shake(t, T.bolt, 26) * Math.sin(t * 85);
    const cam = { cx: ox + 40 + sh, cy: -420 + sh * 0.5, z: 1.3 };
    let o = view(w, cam, W, HH, '#1A1E33') + rain(t, 1, -60);
    if (t > T.side - 0.2 && t < T.side + 1.1) o += `<text x="540" y="1640" font-family="Inter" font-weight="900" font-size="120" text-anchor="middle" fill="#9BE3B5" ${cs(20)}>FASTER!!</text>`;
    if (flash > 0.01) o += `<rect width="1080" height="1920" fill="#E8EEFF" opacity="${f(0.8 * flash)}"/>`;
    return o;
  }

  // ---------------- Otto's room (side wall-on view) ----------------
  const DESK = { x0: 60, x1: 700, top: -190 }, SCR = { x: 210, y: -600, w: 400, h: 290 };   // monitor screen (world)
  function room(t, night = 0, brk = null, scrIn = '') {   // brk (0..1) + scrIn: the desk smash at the end (owner 2026-11-30)
    let o = R(-1600, -1700, 3600, 1700, '#B9C7D8', 0);                                       // wall
    for (let x = -1600; x < 2000; x += 160) o += `<path d="M${x},-1700 L${x},0" stroke="#AEBCCE" stroke-width="4"/>`;
    o += R(-1600, -90, 3600, 90, '#9AA8BA', 0) + `<path d="M-1600,-90 L2000,-90" stroke="#7E8BA0" stroke-width="6"/>`;   // skirting
    // window (evening sky) + curtains
    o += R(-720, -1180, 420, 460, night ? '#1C2448' : '#F2B880', 9) + `<path d="M-510,-1180 L-510,-720 M-720,-950 L-300,-950" stroke="${INK}" stroke-width="12"/>`;
    o += Circ(-380, -1090, 40, '#FFE9B0', 5);
    o += Pth('M-760,-1220 L-680,-1220 L-700,-700 L-790,-690Z', '#3B5BA8', 6) + Pth('M-340,-1220 L-260,-1220 L-230,-690 L-320,-700Z', '#3B5BA8', 6);
    // poster + shelf with books
    o += R(-180, -1240, 230, 300, '#F4F1EA', 7, 6) + Txt(-65, -1130, 'IQ', 90, '#E0393E') + Txt(-65, -1030, 'TEST', 44, INK) + Txt(-65, -980, 'CHAMP', 32, INK);
    o += R(800, -980, 420, 26, '#8C6A45', 6);
    ['#E0393E', '#3B7BF6', '#F2C230', '#1E9E57', '#7A3A6A', '#E07A1F'].forEach((c, i) => { o += R(820 + i * 58, -1150 + (i % 2) * 18, 46, 170 - (i % 2) * 18, c, 5, 3); });
    // floor
    o += R(-1600, 0, 3600, 900, '#9C7A55', 0) + `<path d="M-1600,2 L2000,2" stroke="${INK}" stroke-width="8"/>`;
    for (let x = -1600; x < 2000; x += 210) o += `<path d="M${x},2 L${x - 150},900" stroke="#87664A" stroke-width="5"/>`;
    // bed (left)
    o += R(-1500, -230, 760, 120, '#6B4423', 7, 8) + R(-1480, -310, 720, 90, '#3B7BF6', 7, 14) + R(-1470, -360, 220, 70, '#F4F1EA', 6, 20) + R(-1520, -520, 60, 520, '#6B4423', 7, 8);
    // desk + lamp + monitor + keyboard (when brk != null: the desk top splits where Otto's fists land and both halves cave in)
    const legs = R(DESK.x0 + 20, DESK.top + 40, 30, -DESK.top - 40, '#6B4423', 6) + R(DESK.x1 - 50, DESK.top + 40, 30, -DESK.top - 40, '#6B4423', 6);
    const XS = 290, b = brk || 0, a1 = 30 * b, a2 = -24 * b;
    const leftTop = R(DESK.x0, DESK.top, XS - DESK.x0, 40, '#8C6A45', 7, 6) + R(140, DESK.top - 22, 240, 22, '#E4E7EC', 6, 6);
    const rightTop = R(XS, DESK.top, DESK.x1 - XS, 40, '#8C6A45', 7, 6) + R(420, DESK.top - 16, 46, 16, '#E4E7EC', 5, 8)
      + R(SCR.x + SCR.w / 2 - 20, SCR.y + SCR.h, 40, DESK.top - SCR.y - SCR.h, '#3A3E48', 6) + R(SCR.x + SCR.w / 2 - 90, DESK.top - 18, 180, 18, '#3A3E48', 6, 6)
      + R(SCR.x - 18, SCR.y - 18, SCR.w + 36, SCR.h + 36, '#2A2C31', 8, 14) + scrIn
      + `<path d="M640,${DESK.top} L640,-420 L560,-470" stroke="${INK}" stroke-width="14" fill="none"/><path d="M640,${DESK.top} L640,-420 L560,-470" stroke="#F2C230" stroke-width="6" fill="none"/>` + Pth('M520,-500 L600,-500 L580,-450 L540,-450Z', '#F2C230', 6);
    if (brk == null) o += legs + leftTop + rightTop;
    else {
      o += legs + `<g transform="rotate(${f(a1)} ${DESK.x0 + 35} ${DESK.top + 40})">${leftTop}</g>` + `<g transform="rotate(${f(a2)} ${DESK.x1 - 35} ${DESK.top + 40})">${rightTop}</g>`;
      if (b > 0.02) for (let i = 0; i < 9; i++) {   // splinters + dust from the break
        const ang = -Math.PI * (0.15 + 0.7 * ((i * 37) % 9) / 9), d = 40 + 260 * Math.min(1, b * 1.3) * (0.5 + ((i * 53) % 7) / 10);
        const x = XS + Math.cos(ang) * d, y = DESK.top + 20 + Math.sin(ang) * d + 220 * b * b;
        o += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(i * 47 + b * 400)})" opacity="${f(1 - 0.6 * b)}">` + Pth('M-22,-5 L22,-8 L18,6 L-20,4Z', '#C8A472', 4) + '</g>';
        o += `<circle cx="${f(XS + (i - 4) * 40)}" cy="${f(DESK.top + 30 - 60 * b)}" r="${f(20 + 50 * b)}" fill="#D9D2C5" opacity="${f(0.5 * (1 - b))}"/>`;
      }
    }
    return o;
  }
  // chair (behind Otto)
  const chair = (x) => R(x - 110, -470, 36, 360, '#3A3E48', 7, 10) + R(x - 110, -132, 200, 34, '#4A4E58', 7, 10) + R(x - 22, -98, 22, 80, '#2A2C31', 5) + R(x - 100, -22, 180, 22, '#2A2C31', 5, 8);

  // ---------------- what's on the monitor ----------------
  function portal(cx, cy, r, t, a = 1) {
    if (a <= 0.01 || r < 2) return '';
    let o = `<defs><radialGradient id="pg"><stop offset="0" stop-color="#05030F"/><stop offset="0.55" stop-color="#2B1466"/><stop offset="0.8" stop-color="#7A4CFF"/><stop offset="1" stop-color="#7A4CFF" stop-opacity="0"/></radialGradient></defs>`;
    o += `<g opacity="${f(a)}"><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r * 1.25)}" ry="${f(r * 1.35)}" fill="url(#pg)"/>`;
    for (let i = 0; i < 7; i++) {
      const rr = r * (0.35 + i * 0.12), rot = (t * (60 + i * 25) * (i % 2 ? -1 : 1)) % 360;
      o += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rr)}" ry="${f(rr * 1.08)}" fill="none" stroke="${['#C9B6FF', '#7FE7FF', '#9F7BFF'][i % 3]}" stroke-width="${f(r * 0.03)}" stroke-dasharray="${f(rr * 1.4)} ${f(rr * 0.9)}" stroke-linecap="round" transform="rotate(${f(rot)} ${f(cx)} ${f(cy)})" opacity="${f(0.85 - i * 0.07)}"/>`;
    }
    for (let i = 0; i < 16; i++) {   // sparks spiralling in
      const ph = ((t * 0.6 + hash(i * 5)) % 1), ang = hash(i) * 6.28 + ph * 5, rr = r * 1.6 * (1 - ph);
      o += Circ(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr * 1.08, r * 0.025 * (1 - ph) + 2, '#E8E0FF', 0, `opacity="${f(1 - ph)}"`);
    }
    return o + '</g>';
  }
  // ---------- Otto's room (room() from the AI Shorts) + a door on the right ----------

  // ---------- inside: they burst into Otto's room; Gus frantically shoves the door shut against the wind; the portal is RIGHT THERE ----------
  const DX = 1180, PX2 = -380, PY2 = -430, PR2 = 125;
  function shotInside(t) {
    let w = room(t, 1);
    const shut = io(win(t, T.shove, T.slam)), bang = t > T.slam ? 1 : 0;
    // doorway (storm outside) + the door swinging shut on its hinge at DX+260
    w += R(DX, -820, 260, 820, '#262A44', 0) + rain(t, 0.35).replace('<g ', `<g transform="translate(${DX} -820) scale(0.24 0.43)" `);
    const dw = 260 * shut; w += R(DX + 260 - dw, -820, Math.max(6, dw), 820, '#6B3E2A', 7, 4);
    w += portal(PX2, PY2, PR2 * (0.95 + 0.05 * Math.sin(t * 9)), t, 1);
    // Otto runs in, skids to a stop; Gus runs in behind him, spins round and shoves the door with both hands
    const inK = io(win(t, T.burst, T.burst + 0.5));
    const ox = lerp(DX + 120, 560, inK), gx = lerp(DX + 300, DX - 130, io(win(t, T.burst + 0.1, T.shove)));
    const po = Object.assign(inK < 1 ? sprint(t, { dir: -1 }) : H.standLegs(30), { x: ox, y: 0, s: 1, dir: -1, face: 0.6, outfit: OTTO, expr: 'determined', blink: 0, look: [1, 0] });
    if (inK >= 1) Object.assign(po, { lean: -0.12, crouch: 0.15 });   // skid
    if (t > T.turn) { po.expr = t > T.pan ? 'bugeyed' : 'surprised'; po.look = [1, 0]; po.lean = -0.18; po.armL = { x: -40, y: 20, bend: 0.3 }; po.armR = { x: 40, y: 20, bend: -0.3 }; po.handL = po.handR = 'open'; }
    const pg = Object.assign(t < T.shove - 0.1 ? sprint(t + 0.2, { dir: -1 }) : H.standLegs(34), { x: gx, y: 0, s: 1, dir: t < T.shove - 0.1 ? -1 : 1, face: 0.6, outfit: GUS, expr: 'panic', blink: 0, look: [1, 0] });
    if (t >= T.shove - 0.1) {   // both hands on the door, leaning into it; two frantic shoves; then back against it, panting
      const doorX = DX + 260 - dw + 10, push = Math.sin(Math.min(1, win(t, T.shove, T.slam)) * Math.PI * 2) * 0.1;
      pg.lean = 0.45 + push; pg.crouch = 0.25; pg.expr = t > T.slam ? 'worried' : 'maxEffort';
      pg.armR = { x: doorX - gx - 20, y: 0, stretch: 1.4 }; pg.armL = { x: doorX - gx - 40, y: 20, stretch: 1.4 }; pg.handR = pg.handL = 'open';
      if (t > T.turn) { pg.dir = -1; pg.lean = -0.1; pg.crouch = 0.1; pg.expr = t > T.pan ? 'bugeyed' : 'worried'; pg.armR = { x: 30, y: 80 }; pg.armL = { x: -20, y: 90 }; }
    }
    w += H.who('buddy', pg) + G.draw(po);
    // camera: on the door + Gus → whip-pan left to the portal → both of them frozen in front of it
    let cam;
    if (t < T.pan) cam = { cx: lerp(DX - 100, DX - 40, win(t, T.burst, T.slam)), cy: -400, z: 1.3 };
    else { const k = io(win(t, T.pan, T.pan + 0.35)); cam = { cx: lerp(DX - 40, (PX2 + ox) / 2 - 40, k), cy: lerp(-400, -440, k), z: lerp(1.3, 0.82, k) }; }
    if (t > T.slam && t < T.slam + 0.4) { cam.cx += 18 * Math.sin(t * 90); cam.cy += 10 * Math.cos(t * 80); }
    if (t > T.pan && t < T.pan + 0.35) w += '';
    let o = view(w, cam, W, HH, '#1C2448') + lighting([[PX2, PY2, 620, 1.0, '#A98BFF'], [DX, -500, 600, 0.35]], cam, W, HH, 0.48, '#03050D');
    if (t > T.pan && t < T.pan + 0.3) o += `<rect width="1080" height="1920" fill="#FFFFFF" opacity="${f(0.12 * (1 - win(t, T.pan, T.pan + 0.3)))}"/>`;
    return o;
  }
  const place = (p, x, y, s) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})">${G.draw(p)}</g>`;
  function shotFront(t) {
    const flash = Math.max(t < 0.18 ? 1 - t / 0.18 : 0, t > T.bolt ? Math.exp(-(t - T.bolt) * 6) : 0);
    let o = frontStreet(t);
    // the strike: a bolt hits the street lamp right behind them; sparks + glass fly at the camera
    const lampZ = 520, lb = proj(-300, 0, lampZ), lt = proj(-300, 560, lampZ);
    const hit = t > T.bolt, k = hit ? (t - T.bolt) : 0;
    o += `<g transform="rotate(${f(hit ? -16 * Math.min(1, k * 2.5) : 0)} ${f(lb[0])} ${f(lb[1])})"><path d="M${f(lb[0])},${f(lb[1])} L${f(lt[0])},${f(lt[1])}" stroke="#20222B" stroke-width="16"/>` + Circ(lt[0], lt[1], 18, hit ? '#FFF3B0' : '#F2C230', 4) + '</g>';
    o += boltPath(lt[0] + 30, -100, lt[0], lt[1], 7, hit ? Math.exp(-k * 4) : 0, 1.4);
    if (hit) for (let i = 0; i < 22; i++) { const a = hash(i) * Math.PI * 2, d = 40 + k * (500 + 900 * hash(i * 2)), x = lt[0] + Math.cos(a) * d, y = lt[1] + Math.sin(a) * d * 0.7 + 600 * k * k; o += Circ(x, y, 5 + 10 * hash(i * 3) * (1 + k * 2), i % 3 ? '#FFD27A' : '#FFFFFF', 0, `opacity="${f(Math.max(0, 1 - k * 0.9))}"`); }
    o += speedLines(t, 0.8);
    // the runners: Gus a step behind (smaller, higher), Otto big in front — camera close, low
    const sh = shake(t, T.bolt, 28) * Math.sin(t * 90);
    const look = hit && k < 0.6;   // they flinch at the strike, keep sprinting
    o += `<g transform="translate(${f(sh)} ${f(sh * 0.5)})">`;
    o += place(Object.assign(frontRunner(t, GUS, 1.3, look ? 'panic' : 'determined', look), { headTilt: look ? -0.25 : 0.05 }), 760, 1190, 1.65);
    o += place(Object.assign(frontRunner(t, OTTO, 0, look ? 'panic' : 'determined', look), { headTilt: look ? 0.22 : 0 }), 430, 1500, 2.35);
    o += '</g>';
    o += rain(t, 1);
    if (flash > 0.01) o += `<rect width="1080" height="1920" fill="#E8EEFF" opacity="${f(0.85 * flash)}"/>`;
    return o;
  }
  // ---------- side tracking: extreme close, legs a blur, Gus yells ----------
  function shotSide(t) {
    const d = 900 * (t - T.side), ox = d, gx = d - 210;
    let w = R(ox - 3000, -3000, 6000, 3000, '#1E2238', 0);
    for (let i = -6; i < 40; i++) { const x = i * 300 - ox * 0.0; w += R(x, -900, 240, 860, i % 2 ? '#3A3E58' : '#33374F', 0) + R(x + 60, -700, 90, 110, hash(i) > 0.6 ? '#E9C46A' : '#262A40', 0, 6); }
    w += R(ox - 3000, -40, 6000, 140, '#5E5B57', 0) + R(ox - 3000, 100, 6000, 900, '#2B2C34', 0);
    for (let i = -10; i < 80; i++) w += `<path d="M${i * 140},-40 L${i * 140 - 30},100" stroke="#4A4743" stroke-width="5"/>`;
    const po = H.gait(d * 0.9, 'run', t, { x: ox, y: 0, s: 1, dir: 1, face: 0.55, outfit: OTTO, expr: 'determined', blink: 0, lean: 0.42, crouch: 0.22 });
    const pg = H.gait(d * 0.9 + 70, 'run', t, { x: gx, y: 0, s: 1, dir: 1, face: 0.4, outfit: GUS, expr: 'panic', blink: 0, lean: 0.4, crouch: 0.2, mouth: t > T.side + 0.3 && t < T.side + 1.2 ? 'scream' : undefined });
    // smears: motion streaks behind both runners
    for (const [x, c] of [[ox, '#1E5BFF'], [gx, '#3F7A5A']]) for (let i = 0; i < 6; i++) w += `<path d="M${f(x - 60 - i * 40)},${f(-330 + i * 50)} l${f(-180 - 40 * i)},0" stroke="${i < 3 ? c : '#FFFFFF'}" stroke-width="${f(10 - i)}" stroke-linecap="round" opacity="${f(0.55 - i * 0.07)}"/>`;
    w += H.who('buddy', pg) + G.draw(po);
    const cam = { cx: ox - 110 + 8 * Math.sin(t * 40), cy: -300 + 6 * Math.sin(t * 33), z: 2.25 };
    let o = view(w, cam, W, HH, '#1E2238') + rain(t, 1, -70);
    if (t > T.side + 0.3 && t < T.side + 1.4) o += `<text x="540" y="1640" font-family="Inter" font-weight="900" font-size="120" text-anchor="middle" fill="#9BE3B5" ${cs(20)}>FASTER!!</text>`;
    return o;
  }
  // ---------- the house, low angle: purple light pulsing, they sprint up the path ----------
  function shotHouse(t) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 12) * Math.sin(t * 3.1), u = win(t, T.house, T.knob);
    let o = `<rect width="1080" height="1920" fill="#171A2B"/>`;
    o += boltPath(900, -50, 820, 700, 31, t > T.house + 0.35 ? Math.exp(-(t - T.house - 0.35) * 5) : 0, 1.2);
    // house seen from below (low angle, wide lens): big, looming
    o += Pth('M60,980 L540,520 L1020,980Z', '#5C3328', 9) + R(110, 960, 860, 960, '#8F8370', 9);
    for (const x of [170, 690]) o += R(x, 1080, 220, 220, '#7A4CFF', 7, 8) + `<rect x="${x}" y="1080" width="220" height="220" rx="8" fill="#EADFFF" opacity="${f(0.7 * pulse)}"/>`;
    o += R(420, 1400, 240, 520, '#5A3424', 8, 6) + Circ(625, 1660, 14, '#F2C230', 4) + `<rect x="420" y="1900" width="240" height="20" fill="#B79BFF" opacity="${f(0.8 * pulse)}"/>`;
    // purple light leaking under the door + around the frame
    o += `<rect x="410" y="1390" width="260" height="540" fill="none" stroke="#B79BFF" stroke-width="10" opacity="${f(0.6 * pulse)}"/>`;
    // the two of them racing into frame from the bottom (backs to camera), shrinking toward the door
    const s = lerp(1.7, 0.95, io(u)), y = lerp(2150, 1930, io(u));
    const back = (outfit, ph) => Object.assign(frontRunner(t, outfit, ph, 'determined', false), { face: 0 });
    o += place(Object.assign(back(GUS, 1.3), { alpha: 1 }), lerp(820, 640, io(u)), y + 40, s * 0.92) + place(back(OTTO, 0), lerp(300, 470, io(u)), y, s);
    o += rain(t, 0.9);
    return o;
  }
  // ---------- close: Otto's hand grabs the knob, twists, the door flies open — purple wind hits their faces ----------
  function shotKnob(t) {
    const open = sp(win(t, T.open, T.open + 0.35), 0.5);
    let w = R(-3000, -3000, 6000, 6000, '#8F8370', 0) + R(-160, -900, 320, 900, '#B79BFF', 0);   // doorway glowing purple behind the door
    w += `<g transform="translate(-160 -900) scale(${f(1 - 0.92 * open)} 1)">` + R(0, 0, 320, 900, '#5A3424', 8, 6) + Circ(270, 460, 18, '#F2C230', 5) + '</g>';
    const p = { x: 380, y: 60, s: 1, dir: -1, face: 0.7, outfit: OTTO, expr: open > 0.3 ? 'shocked' : 'determined', blink: 0, look: [1, 0], lean: 0.15 + (open > 0.3 ? -0.2 : 0),
      armR: G.reach ? undefined : undefined, handR: 'fist', ...H.standLegs(30) };
    const knob = [-160 + 270 * (1 - 0.92 * open), -440];
    p.armR = { x: knob[0] - 380 + 40, y: knob[1] + 290 - 60, stretch: 2 }; if (G.handPos) for (let i = 0; i < 3; i++) { const hp = G.handPos(p, 'R'); p.armR = Object.assign({}, p.armR, { x: p.armR.x + knob[0] - hp[0], y: p.armR.y + knob[1] - hp[1] }); }
    if (open > 0.3) p.armR = { x: -60, y: -60, bend: 0.3 };   // throws his arm up against the blast
    w += G.draw(p);
    if (open > 0.05) for (let i = 0; i < 14; i++) { const ph = ((t - T.open) * 2 + hash(i)) % 1; w += `<path d="M${f(-100 + ph * 700)},${f(-800 + hash(i * 3) * 700)} l160,${f(-10 + 20 * hash(i))}" stroke="#E8DDFF" stroke-width="${f(4 + 6 * hash(i))}" stroke-linecap="round" opacity="${f(0.8 * (1 - ph))}"/>`; }
    const cam = { cx: lerp(40, 160, io(win(t, T.knob, T.open))), cy: -400, z: lerp(1.7, 1.4, open) };
    cam.cx += shake(t, T.open, 20) * Math.sin(t * 80);
    return view(w, cam, W, HH, '#8F8370') + rain(t, 0.4);
  }
  // ---------- from inside the hallway: both burst through the doorway toward the camera; the wind slams the door behind them ----------
  function shotBurst(t) {
    const u = win(t, T.burst, T.slam), slam = sp(win(t, T.slam, T.slam + 0.25), 0.6);
    let o = `<rect width="1080" height="1920" fill="#2A2440"/>`;
    o += `<path d="M0,1920 L380,1240 L700,1240 L1080,1920Z" fill="#4A3A2E"/>` + `<path d="M0,0 L380,520 L380,1240 L0,1920Z" fill="#3A3354"/><path d="M1080,0 L700,520 L700,1240 L1080,1920Z" fill="#332D4C"/>`;
    o += R(400, 640, 280, 600, '#262A44', 7) + rain(t * 0.5, 0.5);   // the open front door at the end of the hall, storm outside
    o += `<g transform="translate(400 640) scale(${f(slam)} 1)">` + R(0, 0, 280, 600, '#5A3424', 7, 4) + '</g>';
    o += `<rect width="1080" height="1920" fill="#9D72FF" opacity="${f(0.18 + 0.1 * Math.sin(t * 12))}"/>`;   // purple light from the room behind the camera
    const s = lerp(0.5, 1.9, io(u)), y = lerp(1240, 2100, io(u));
    if (u < 1) o += place(frontRunner(t, GUS, 1.3, 'shocked', false), lerp(600, 900, io(u)), y - 60 * s, s * 0.95) + place(frontRunner(t, OTTO, 0, 'determined', false), lerp(480, 300, io(u)), y, s);
    o += `<g transform="translate(${f(shake(t, T.slam, 22) * Math.sin(t * 90))} 0)"></g>`;
    return o;
  }
  const svg = document.getElementById('s');
  window.renderAt = function (t) {
    svg.innerHTML = t < T.house ? shotRun(t) : t < T.knob ? shotHouse(t) : t < T.burst ? shotKnob(t) : shotInside(t);
  };
})();
