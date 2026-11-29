/* Escalator Short v2 — 1080×1920. window.renderAt(t) draws frame t (s). 2D mall (SVG, Guide2D Otto) + 3D cutaway (Escalator3D).
 * Scale: 1 m ≈ 250 units (Otto ≈ 430). Escalator 30°, rise 4 m (1000 u), steps 0.4 m deep, 0.5 m/s. */
(function () {
  const T = window.LL_LINES, WORDS = window.LL_WORDS, H = window.History2D, G = window.Guide2D;
  const { f, clamp01, win, lerp, io, o3, sp, bump, noise, blinkAt } = H.util;
  const { R, Pth, Circ, Txt, gait, standLegs, label, view, lighting, speedLines } = H;
  const INK = '#121317', W = 1080, HH = 1920;
  const END = T.e10[1] + 0.6;
  const S = (id, k = 0) => T[id][k];
  const wordT = (id, txt) => { const w = WORDS.find((q) => q.line === id && q.t.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(txt)); return w ? w.s : T[id][0]; };
  const SHOTS = [['ride', 0, S('e2') - 0.15], ['xray', S('e2') - 0.15, S('e3') - 0.2], ['cut3d', S('e3') - 0.2, S('e9') - 0.12], ['jump', S('e9') - 0.12, T.e10[1] + 0.08], ['loop', T.e10[1] + 0.08, END]];   // loop: the last frames = the first frames (sneakers on the moving steps)
  window.FILM = { SHOTS, END, T };

  // ---------------- 2D: the mall escalator (side view) ----------------
  const TAN = Math.tan(Math.PI / 6), RISE = 1000, RUN = RISE / TAN, SD = 100, SPEED = 125 * Math.cos(Math.PI / 6);   // horizontal step speed (u/s)
  const lineY = (x) => (x <= 0 ? 0 : x >= RUN ? -RISE : -x * TAN);
  const OTTO = { gear: true };
  const SHOP1 = { tee: '#B0262B', teeD: '#8A1E22', gear: false, phones: false, hair: 'long', hairCol: '#5A3E2B' };
  const SHOP2 = { tee: '#2E8B57', teeD: '#226B43', gear: false, phones: false, hair: 'short', hairCol: '#2B2E36' };
  const SHOP3 = { tee: '#7A3A6A', teeD: '#5A2A4E', gear: false, phones: false, hair: 'short', hairCol: '#8A5A30', hat: 'beanie', hatCol: '#E0A030' };
  function mallBack(t, camx) {
    let o = R(-3000, -3200, 9000, 3200, '#3A3346', 0);
    // ceiling lights + upper floor balcony (behind)
    for (let i = -4; i < 12; i++) { const x = i * 520 + 0.0 * camx; o += R(x - 90, -2880, 180, 26, '#FFE9B0', 0) + `<ellipse cx="${x}" cy="-2840" rx="200" ry="60" fill="#FFE9B0" opacity="0.12"/>`; }
    // storefronts (lower floor) and (upper floor) — glowing windows + signs
    const shops = [['COFFEE', '#C86B2A'], ['SHOES', '#1E5BFF'], ['BOOKS', '#1E9E57'], ['TOYS', '#B0262B'], ['PHONES', '#7A3A6A'], ['BAKERY', '#E0A030']];
    for (let i = -2; i < 9; i++) for (const [fy, h] of [[0, 900], [-1000, 900]]) {
      const x = i * 620 - 200, [n, c] = shops[((i + 9) * (fy ? 2 : 1)) % shops.length];
      o += R(x, fy - h, 560, h, '#4A4258', 6) + R(x + 40, fy - h + 220, 480, h - 260, '#F6D9A0', 6) + R(x + 30, fy - h + 80, 500, 110, c, 6, 10) + Txt(x + 280, fy - h + 158, n, 62, '#FFFFFF');
      o += `<path d="M${x + 280},${fy - h + 220} L${x + 280},${fy - 40}" stroke="#4A4258" stroke-width="10"/>`;
    }
    o += R(-3000, -1000, 9000, 70, '#5A5068', 0) + R(-3000, -1260, 9000, 260, '#DFF0FF', 0, 0, 'opacity="0.18"') + `<path d="M-3000,-1260 L6000,-1260" stroke="#C7CDD4" stroke-width="14"/>`;
    for (let x = -3000; x < 6000; x += 300) o += `<path d="M${x},-1260 L${x},-1000" stroke="#9AA3AD" stroke-width="6"/>`;
    o += R(-3000, 0, 9000, 1200, '#8C7E70', 0) + `<path d="M-3000,2 L6000,2" stroke="${INK}" stroke-width="8"/>`;
    for (let x = -3000; x < 6000; x += 240) o += `<path d="M${x},2 L${x - 160},1200" stroke="#7C6E60" stroke-width="5"/>`;
    return o;
  }
  // the escalator itself; xr = x-ray amount (0..1) of the side panel; tt = time for the moving steps
  function escalator(tt, xr) {
    const ph = ((tt * SPEED) % SD + SD) % SD;
    let o = '';
    // truss side panel (stainless) under the steps — becomes see-through for the x-ray
    const panel = `M-260,70 L-60,70 L${f(RUN)},${f(-RISE + 70 - 60 * TAN)} L${f(RUN + 330)},${-RISE + 70} L${f(RUN + 330)},${-RISE + 420} L${f(RUN + 80)},${-RISE + 420} L${f(-60 + 350 / TAN * 0 + 260)},${f(420 - 260 * 0)} L-260,420Z`;
    // inside (visible through the x-ray): dark cavity, chain, return run of UPSIDE-DOWN steps moving back down
    if (xr > 0.01) {
      o += `<g opacity="${f(xr)}"><path d="${panel}" fill="#1A2030"/>`;
      const off = 190;   // return run sits ~0.76 m below the working steps
      for (let k = -6; k < 24; k++) {
        const x = k * SD - ph, y = lineY(x) + off; if (x < -150 || x > RUN + 160) continue;
        // upside-down step: tread facing DOWN, cleats underneath, riser up; wheels on top
        o += `<g transform="translate(${f(x)} ${f(y)})"><path d="M0,0 L${SD - 6},0 L${SD - 6},${f(-26)} L0,${f(-26 + 0)}Z" fill="#C9CED4" stroke="${INK}" stroke-width="5"/>`;
        for (let c = 8; c < SD - 10; c += 12) o += `<path d="M${c},0 L${c},10" stroke="#9AA1AA" stroke-width="5"/>`;
        o += `<path d="M${SD - 6},-26 L${SD - 6},10" stroke="#F2C230" stroke-width="7"/>` + Circ(14, -40, 15, '#1F4FE0', 5) + Circ(SD - 30, -34, 13, '#4FA3E8', 5) + '</g>';
      }
      o += `<path d="M-60,${off - 60} L${f(RUN)},${f(-RISE + off - 60)}" stroke="#5D636C" stroke-width="10" stroke-dasharray="20 10"/>`;
      // the two tracks (blue / light blue) under the working steps
      o += `<path d="M-60,70 L${f(RUN)},${f(-RISE + 70)}" stroke="#1F4FE0" stroke-width="10"/><path d="M-60,96 L${f(RUN)},${f(-RISE + 96)}" stroke="#4FA3E8" stroke-width="10"/>`;
      o += '</g>';
    }
    o += `<path d="${panel}" fill="#B9C0C8" stroke="${INK}" stroke-width="7" opacity="${f(1 - 0.85 * xr)}"/>`;
    if (xr < 0.99) for (let x = 0; x < RUN; x += 260) o += `<path d="M${x},${f(lineY(x) + 150)} L${x + 160},${f(lineY(x + 160) + 150)}" stroke="#D5DBE1" stroke-width="10" opacity="${f(1 - xr)}"/>`;
    // working steps (sawtooth) — the noses sit on the 30° line; flat at both landings
    for (let k = -6; k < 24; k++) {
      const x = k * SD + ph, y = lineY(x); if (x < -250 || x > RUN + 250) continue;
      const y2 = lineY(x + SD);
      o += Pth(`M${f(x)},${f(y)} L${f(x + SD)},${f(y)} L${f(x + SD)},${f(y2)} L${f(x + SD)},${f(y2 + 40)} L${f(x)},${f(y + 40)}Z`, '#C9CED4', 5);
      o += `<path d="M${f(x + 2)},${f(y)} L${f(x + 14)},${f(y)}" stroke="#F2C230" stroke-width="8"/>`;
    }
    // landings + comb plates
    o += R(-700, -4, 470, 16, '#9AA3AD', 5) + R(RUN + 230, -RISE - 4, 600, 16, '#9AA3AD', 5) + R(-250, -8, 40, 16, '#F2C230', 4) + R(RUN + 200, -RISE - 8, 40, 16, '#F2C230', 4);
    // glass balustrade + handrail
    o += Pth(`M-200,-30 L0,-30 L${f(RUN)},${f(-RISE - 30)} L${f(RUN + 230)},${-RISE - 30} L${f(RUN + 230)},${-RISE - 260} L${f(RUN)},${f(-RISE - 260)} L0,-260 L-200,-260Z`, '#DFF0FF', 4, 'fill-opacity="0.16"');
    o += `<path d="M-230,-245 L0,-245 L${f(RUN)},${f(-RISE - 245)} L${f(RUN + 260)},${-RISE - 245}" stroke="${INK}" stroke-width="30" fill="none" stroke-linejoin="round"/><path d="M-230,-245 L0,-245 L${f(RUN)},${f(-RISE - 245)} L${f(RUN + 260)},${-RISE - 245}" stroke="#2A2C31" stroke-width="18" fill="none" stroke-linejoin="round"/>`;
    return o;
  }
  // a coffee cup held in a hand (cup centre at hand)
  function cup(x, y, s = 1, tilt = 0, slosh = 0) {
    let o = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(tilt)}) scale(${s})">`;
    o += Pth('M-26,-70 L26,-70 L20,10 L-20,10Z', '#F4F1EA', 5) + R(-30, -84, 60, 16, '#5A3A22', 4, 4) + R(-22, -40, 44, 26, '#C86B2A', 0);
    if (slosh > 0) for (let k = 0; k < 3; k++) o += Circ((k - 1) * 22, -100 - slosh * (40 + k * 25), 9 - k * 2, '#7A4A22', 3);
    return o + '</g>';
  }
  // Otto riding: stands on the step whose nose started at x0 (moves with it)
  const OTTO_X0 = 360;
  function ottoOnStep(tt) { const x = OTTO_X0 + tt * SPEED; return { x: x + SD / 2, y: lineY(x) }; }
  function drawOttoRide(tt, expr, extra = {}) {
    const q = ottoOnStep(tt);
    const p = Object.assign({ x: q.x, y: q.y, s: 1, dir: 1, face: 0.55, expr, blink: blinkAt(tt, 2.6), outfit: OTTO, ...standLegs(24) }, extra);
    p.armL = G.reach(p, 'L', [q.x + 40, lineY(q.x + 40) - 236]); p.handL = 'grip';          // left hand resting on the handrail
    const cupAt = [q.x + 78, q.y - 232 + (extra.cupDy || 0)];
    p.armR = G.reach(p, 'R', [cupAt[0] - 2, cupAt[1] - 4]); p.handR = 'grip';
    return G.draw(p) + cup(cupAt[0], cupAt[1] + 28, 0.9, extra.tilt || 0, extra.slosh || 0) + G.drawHands(p);
  }
  // shoppers riding behind / ahead (feel alive; real faces)
  function riders(tt) {
    let o = '';
    [[OTTO_X0 - 400, SHOP1, 'curious'], [OTTO_X0 + 500, SHOP2, 'smile']].forEach(([x0, out, ex], i) => {
      const x = x0 + tt * SPEED, y = lineY(x); if (x > RUN + 100) return;
      const p = { x: x + SD / 2, y, s: 1, dir: 1, face: 0.5, expr: ex === 'smile' ? 'neutral' : ex, outfit: out, ...standLegs(24), blink: blinkAt(tt, 2.2 + i, i) };
      p.armL = G.reach(p, 'L', [x + 120, y - 250]); p.handL = 'grip';
      o += G.draw(p);
    });
    return o;
  }
  const lights2d = (camx) => [[200, -2600, 1400, 0.7, '#FFE2A0'], [1400, -2600, 1400, 0.7, '#FFE2A0'], [2600, -2600, 1400, 0.7, '#FFE2A0'], [-800, -2600, 1200, 0.6, '#FFE2A0']];

  function sceneRide(t) {
    const tt = t + 6;                              // he's already mid-ride at the start
    const q = ottoOnStep(tt);
    const look = win(t, wordT('e1b', 'under') - 0.3, wordT('e1b', 'under') + 0.1);
    const expr = t < wordT('e1', 'thousand') ? 'unimpressed' : t < S('e1b') - 0.1 ? 'unimpressed' : look > 0.5 ? 'curious' : 'unimpressed';
    let w = mallBack(t, q.x) + riders(tt) + escalator(tt, 0);
    w += drawOttoRide(tt, expr, { look: look > 0.5 ? [0.6, 1] : [0.6, 0], face: 0.55, headTilt: 0.12 * look });
    // vidIQ pattern (escalator outliers 31×/24×/12×): open on ONE small visible detail — the moving steps under his sneakers —
    // then tilt up to Otto's bored face as the story starts (frame 1 already moves; no static title card)
    const up = io(win(t, 0.5, 1.7));
    const cam = { cx: q.x + lerp(70, 0, up), cy: lerp(q.y + 10, q.y - 330, up), z: lerp(3.4, 1.5, up) };
    return { world: w, cam, lights: lights2d(), bg: '#3A3346', dark: 0.28, tint: '#140E08' };
  }
  function sceneXray(t) {
    const t0 = S('e2') - 0.15, tt = t + 6, q = ottoOnStep(tt);
    const xr = io(win(t, wordT('e2', 'steps') - 0.2, wordT('e2', 'upside') - 0.1));
    const jump = bump(t, wordT('e2', 'upside') - 0.05, wordT('e2', 'upside') + 0.55);
    let w = mallBack(t, q.x) + escalator(tt, xr) + riders(tt);
    w += drawOttoRide(tt, xr > 0.5 ? 'bugeyed' : 'surprised', { bob: -70 * jump, look: [0.3, 1], face: 0.35, tilt: 18 * Math.sin(t * 18) * jump, slosh: jump, armLift: 1 });
    if (xr > 0.3) w += label('UPSIDE DOWN', q.x + 160, q.y + 260, xr, { size: 52, color: '#E0393E' });
    // pull back to show the x-ray, then dive into the truss (toward the 3D cutaway)
    const dive = win(t, S('e3') - 0.75, S('e3') - 0.2);
    let cam = { cx: lerp(q.x, q.x - 60, io(win(t, t0, t0 + 0.6))), cy: lerp(q.y - 330, q.y - 120, io(win(t, t0, t0 + 0.6))), z: lerp(1.5, 1.05, io(win(t, t0, t0 + 0.6))) };
    if (dive > 0) cam = { cx: lerp(cam.cx, q.x + 100, io(dive)), cy: lerp(cam.cy, q.y + 200, io(dive)), z: cam.z * Math.pow(6, dive * dive) };
    return { world: w, cam, lights: lights2d(), bg: '#3A3346', dark: 0.28, tint: '#140E08', flash: win(t, S('e3') - 0.3, S('e3') - 0.2) };
  }
  // stairs payoff: escalator (left) full of happy riders, Otto stomps up the stairs (right), wheezing at the top
  function sceneStairs(t) {
    const t0 = S('e9') - 0.12, tTop = S('e10') - 0.25;
    const tt = t + 3;
    let w = mallBack(t, 0) + escalator(tt, 0);
    // riders behind (on the escalator): one right beside Otto, relaxed, sipping coffee; one further ahead
    const X0 = 520, dist = Math.min(tTop - t0, Math.max(0, t - t0)) * SPEED * 1.35;   // Otto climbs about as fast as the escalator — and it shows
    const rx = X0 + 200 + (t - t0) * SPEED * 1.35 * (t < tTop ? 1 : 0.4) + (t > tTop ? (tTop - t0) * SPEED * 1.35 * 0.6 : 0);
    [[rx, SHOP1, 'confident', true], [rx + 560, SHOP2, 'neutral', false]].forEach(([x, out, ex, coffee], i) => {
      const y = lineY(x - 50); const p = { x, y, s: 1, dir: 1, face: 0.45, expr: ex, outfit: out, ...standLegs(24), blink: blinkAt(t, 2.2 + i, i) };
      p.armL = G.reach(p, 'L', [x + 40, lineY(x + 40) - 236]); p.handL = 'grip';
      if (coffee) { const sip = bump(t, tTop - 0.1, tTop + 0.7); const ca = [x + 60 - 20 * sip, y - 232 - 110 * sip]; p.armR = G.reach(p, 'R', ca); p.handR = 'grip'; w += G.draw(p) + cup(ca[0], ca[1] + 28, 0.9, -25 * sip) + G.drawHands(p); }
      else w += G.draw(p);
    });
    // the stairs in front: same slope, solid side panel (hides the escalator truss)
    let st = Pth(`M-300,60 L0,60 L${f(RUN)},${f(-RISE + 60)} L${f(RUN + 400)},${-RISE + 60} L${f(RUN + 400)},${-RISE + 700} L-300,700Z`, '#B8AC9E', 7);
    for (let k = 0; k < 18; k++) { const x = k * SD, y = lineY(x); st += Pth(`M${f(x)},${f(y + 2)} L${f(x + SD)},${f(y + 2)} L${f(x + SD)},${f(y - SD * TAN + 2)} L${f(x + SD)},${f(y + 60)} L${f(x)},${f(y + 60)}Z`, '#CFC4B6', 7) + `<path d="M${f(x + 4)},${f(y + 6)} L${f(x + SD - 4)},${f(y + 6)}" stroke="#E6DDD0" stroke-width="8"/>`; }
    w += st;
    // Otto: stomps up, glaring at the escalator; at the top he's bent over, wheezing
    const sx = X0 + dist, sy = lineY(Math.floor(sx / SD) * SD);
    const p = gait(dist, 'walk', t, { x: sx, y: sy, s: 1, dir: 1, face: 0.2, look: [-0.6, -0.4], expr: t < tTop ? 'annoyed' : 'embarrassed', outfit: OTTO });
    p.lean = 0.14;
    if (t > tTop) { Object.assign(p, standLegs(30), { crouch: 0.3, lean: 0.38, face: 0.3, look: [0.3, 0.6], bob: Math.sin(t * 14) * 6 }); p.armR = G.reach(p, 'R', [sx + 60, sy - 140]); p.armL = G.reach(p, 'L', [sx + 30, sy - 140]); p.handR = p.handL = 'grip'; }
    w += G.draw(p);
    if (t > tTop) for (let k = 0; k < 3; k++) { const a = ((t * 2 + k / 3) % 1); w += Pth(`M${f(sx + 80 + k * 30)},${f(sy - 420 + a * 60)} q8,14 0,22 q-8,-8 0,-22Z`, '#8FD3FF', 3, `opacity="${f(1 - a)}"`); }
    const cam = { cx: sx + 120, cy: sy - 280, z: lerp(1.35, 1.65, io(win(t, t0, t0 + 1.2))) };
    return { world: w, cam, lights: lights2d(), bg: '#3A3346', dark: 0.28, tint: '#140E08' };
  }
  // payoff: now scared of being flipped, Otto rides the last steps crouched and nervous, does a huge action-hero leap off
  // at the top, lands in a superhero crouch, stands up proud… and his coffee comes down on his head ("Just in case.")
  function sceneJump(t) {
    const t0 = S('e9') - 0.12, tLeap = wordT('e9', 'jumps') - 0.05, tLand = tLeap + 0.62, tUp = tLand + 0.45, tCup = wordT('e9b', 'case') + 0.05;
    const xT = RUN + 70, xL = xT + 470, FL = -RISE;
    const tt = t + 30;
    let w = mallBack(t, 0) + escalator(tt, 0);
    // the shopper riding behind him: sees the leap, jaw drops
    { const x = xT - 380 - (tLeap - t) * SPEED, y = lineY(Math.min(x, RUN + 300) - 50); const p = { x: Math.min(x, RUN + 300), y: x > RUN + 100 ? FL : y, s: 1, dir: 1, face: 0.5, expr: t > tLeap + 0.1 ? 'shocked' : 'neutral', outfit: SHOP1, ...standLegs(24), blink: blinkAt(t, 2.3) };
      p.armL = G.reach(p, 'L', [p.x + 40, lineY(p.x + 40) - 236]); p.handL = 'grip'; if (t > tLeap + 0.2) { p.armR = { x: -10, y: -40, bend: 0.2 }; p.handR = 'open'; } w += G.draw(p); }
    // a man on the upper floor stops and stares
    { const k = win(t, t0, tLeap + 0.3), x = xL + 520 - 260 * io(k); const p = gait(260 * io(k), 'walk', t, { x, y: FL, s: 1, dir: -1, face: -0.5, outfit: SHOP2, expr: t > tLand ? 'bugeyed' : 'neutral' });
      if (k >= 1) Object.assign(p, standLegs(26), { bob: 0 }); w += G.draw(p); }
    let p, cupXY = null, cupRot = 0;
    if (t < tLeap) {                                   // the last steps: crouched, eyeing the comb plate
      const x = xT - (tLeap - t) * SPEED, y = lineY(x);
      p = { x: x + 30, y, s: 1, dir: 1, ...standLegs(26), crouch: 0.35, lean: 0.1, face: 0.7, look: [0.6, 0.7], expr: 'worried', outfit: OTTO, bob: noise(t * 25, 3) * 3 };
      cupXY = [x + 110, y - 210]; p.armR = G.reach(p, 'R', [cupXY[0] - 2, cupXY[1] - 4]); p.handR = 'grip'; p.armL = { x: -40, y: 60, bend: 0.2 };
    } else if (t < tLand) {                            // the leap: arms flung up, legs tucked, determined face
      const u = (t - tLeap) / (tLand - tLeap), x = lerp(xT + 30, xL, u), y = FL - 280 * Math.sin(Math.PI * u);
      p = { x, y, s: 1, dir: 1, face: 0.6, expr: 'determined', outfit: OTTO, lean: 0.15,
        legL: { x: -40, y: 110, bend: 0.5 }, legR: { x: 50, y: 100, bend: -0.5 }, armL: { x: -60, y: -120, bend: 0.1 }, armR: { x: 80, y: -110, bend: -0.1 }, handL: 'open', handR: 'open' };
    } else {                                           // superhero landing → stands up proud → coffee on the head
      const up = io(win(t, tUp, tUp + 0.35));
      p = { x: xL, y: FL, s: 1, dir: 1, ...standLegs(lerp(46, 26, up)), crouch: lerp(0.55, 0, up), lean: lerp(0.35, 0, up), face: lerp(0.6, 0.1, up),
        expr: t > tCup ? 'embarrassed' : up > 0.5 ? 'smug' : 'determined', outfit: OTTO, look: t > tCup ? [0, 0.3] : [0.3, 0] };
      if (up < 0.5) { p.armR = G.reach(p, 'R', [xL + 90, FL - 8]); p.handR = 'fist'; p.armL = { x: -110, y: 10, bend: 0.2 }; }
      else if (t < tCup) { p.armR = { x: 40, y: 20, bend: -0.2 }; p.armL = { x: -40, y: 20, bend: 0.2 }; p.handR = p.handL = 'fist'; }   // hands on hips
    }
    w += G.draw(p);
    // the coffee: leaves his hand at the leap, tumbles up, lands upside down on his head on "case"
    if (t >= tLeap) {
      const rel = [xT + 140, lineY(xT) - 210], head = [xL + 6, FL - 452];
      if (t < tCup) { const u = clamp01((t - tLeap) / (tCup - tLeap)); cupXY = [lerp(rel[0], head[0], u), lerp(rel[1], head[1], u) - 700 * Math.sin(Math.PI * u) * (1 - 0.3 * u)]; cupRot = u * 540; }
      else { cupXY = [head[0], head[1]]; cupRot = 180;
        for (let k = 0; k < 4; k++) { const a = ((t - tCup) * 1.6 + k / 4) % 1; w += Pth(`M${f(head[0] - 48 + k * 30)},${f(FL - 390 + a * 150)} q7,12 0,20 q-7,-7 0,-20Z`, '#7A4A22', 3, `opacity="${f(1 - a)}"`); } }
      w += cup(cupXY[0], cupXY[1] + (cupRot === 180 ? 0 : 28), 0.9, cupRot);
      if (t >= tCup && t < tCup + 0.3) w += Txt(head[0] + 150, FL - 560, 'SPLAT', 64, '#FFFFFF', `stroke="${INK}" stroke-width="10" paint-order="stroke" opacity="${f(bump(t, tCup, tCup + 0.3))}"`);
    } else w += cup(cupXY[0], cupXY[1] + 28, 0.9, 0) + G.drawHands(p);
    const cx = t < tLeap ? xT : t < tLand ? lerp(xT, xL, io((t - tLeap) / (tLand - tLeap))) : xL;
    const cam = { cx: cx + 60, cy: FL - 330 + (t < tLeap ? lineY(xT - (tLeap - t) * SPEED) - FL : 0), z: t < tLand ? 1.35 : lerp(1.35, 1.6, io(win(t, tLand, tCup))) };
    return { world: w, cam, lights: lights2d(), bg: '#3A3346', dark: 0.28, tint: '#140E08' };
  }

  // ---------------- 3D: the cutaway ----------------
  let E = null;
  function mount3d(canvas) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(W, HH, false);
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = THREE.SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    const s = new THREE.Scene(); s.background = new THREE.Color(0xdfe3e8);
    { const env = new THREE.Scene(); env.add(new THREE.Mesh(new THREE.BoxGeometry(100, 100, 100), new THREE.MeshBasicMaterial({ color: 0x9aa1aa, side: THREE.BackSide })));
      const lt = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })); lt.position.set(-30, 40, 20); lt.lookAt(0, 0, 0); env.add(lt);
      s.environment = new THREE.PMREMGenerator(r).fromScene(env, 0.02).texture; }
    s.add(new THREE.HemisphereLight(0xffffff, 0x8a9099, 0.6));
    const k = new THREE.DirectionalLight(0xffffff, 2.2); k.position.set(-300, 700, 600); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -700, right: 700, top: 700, bottom: -700, near: 10, far: 3000 }); s.add(k);
    const fl = new THREE.DirectionalLight(0xffffff, 0.7); fl.position.set(500, 200, 400); s.add(fl);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000), new THREE.ShadowMaterial({ opacity: 0.15 })); g.rotation.x = -Math.PI / 2; g.position.y = -140; g.receiveShadow = true; s.add(g);
    const esc = Escalator3D.build(THREE, s, { rise: 300, angle: 30 });
    const cam = new THREE.PerspectiveCamera(32, W / HH, 1, 10000);
    // shared materials of the wheels+tracks (blue = step wheels + track 1, light blue = trailer wheels + track 2)
    const mats = {}; esc.root.traverse((o) => { if (o.isMesh && o.material && o.material.color) { const h = o.material.color.getHex(); if (h === 0x1f4fe0) mats.blue = o.material; if (h === 0x4fa3e8) mats.light = o.material; } });
    // a highlight material for the followed step's tread + a coffee cup that rides it
    const hl = new THREE.MeshStandardMaterial({ color: 0xffd21f, metalness: 0.2, roughness: 0.4, emissive: 0xffb000, emissiveIntensity: 0.6 });
    const cupG = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(5, 4, 12, 24), new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.5 })); c.position.y = 6; cupG.add(c);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 5.4, 1.6, 24), new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.6 })); lid.position.y = 12.6; cupG.add(lid);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.6, 4, 24), new THREE.MeshStandardMaterial({ color: 0xc86b2a, roughness: 0.6 })); band.position.y = 6; cupG.add(band); cupG.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
    s.add(cupG);
    // loop length / where things are: find loop positions by sampling
    const L = esc.LOOP, P = esc.PITCH;
    const findS = (pred) => { for (let q = 0; q < L; q += 0.5) if (pred(esc.at(q))) return q; return 0; };
    const sTopFlat = findS((p) => p.x > esc.XT - 70 && p.flip === 0);
    const sBottomRet = findS((p) => p.flip > 3 && p.x < esc.XB + 90);
    return { r, s, esc, cam, mats, hl, cupG, L, P, sTopFlat, sBottomRet, v: new THREE.Vector3() };
  }
  const HI = 0;   // the followed step is step 0; all steps move together, so we drive the whole loop by its position s
  function render3d(t) {
    const { r, s, esc, cam, mats, hl, cupG, sTopFlat, sBottomRet } = E;
    // where the followed step is along the loop (cm). Continuous within a shot; cuts may jump.
    const tA = S('e3') - 0.2, t6 = S('e6'), t7 = S('e7'), t8 = S('e8') - 0.2;
    let sPos;
    if (t < t6) sPos = sTopFlat - 50 * (t6 - t);                    // 0.5 m/s, arrives at the top as "gear" is said
    else if (t < t7) sPos = sTopFlat + 50 * (t - t6);
    else if (t < t8) sPos = sTopFlat + 50 * (t7 - t6) + 120 * (t - t7);   // fast-forward around the gear and under
    else sPos = sBottomRet + 45 * (t - t8);                           // cut: arriving at the bottom gear, flips back up
    const D = sPos - HI * E.P;
    esc.update(D / 50, { speed: 50 });
    // highlight the followed step's tread
    const st = esc.steps[HI]; for (let k = 0; k <= 18; k++) st.children[k].material = hl;   // tread + cleats glow yellow
    const pose = esc.at(((sPos % E.L) + E.L) % E.L);
    // coffee cup on the followed step during "stays flat" only
    const cupOn = t > S('e4') - 0.3 && t < S('e5') + 0.4;
    cupG.visible = cupOn; if (cupOn) { cupG.position.set(pose.x - 22, pose.y + 12, 10); cupG.rotation.set(0, 0, 0); }
    // glow: blue pair on "step wheels / track", light-blue pair on "each pair… own track"
    const gb = t > S('e3') && t < S('e3b') + 0.6 ? 0.6 * bump(t, S('e3'), S('e3b') + 0.6) : 0;
    const gl = t > S('e3b') - 0.1 && t < S('e4') + 1.5 ? 0.6 * bump(t, S('e3b') - 0.1, S('e4') + 1.5) : 0;
    mats.blue.emissive = new THREE.Color(0x1f4fe0); mats.blue.emissiveIntensity = gb + 0.4 * (t > S('e4') && t < S('e5') ? 1 : 0);
    mats.light.emissive = new THREE.Color(0x4fa3e8); mats.light.emissiveIntensity = gl;
    // camera: [target x, y, z, dist, az°, el°]
    let c;
    const fol = (dx, dy, dz, d, az, el) => [pose.x + dx, pose.y + dy, dz, d, az, el];
    const lerpC = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
    if (t < S('e4') - 0.2) { const u = io(win(t, tA, S('e3b') + 0.5)); c = lerpC(fol(-20, 5, -10, 420, 32, 14), fol(-20, -5, -20, 330, 18, 8), u); }
    else if (t < S('e5') - 0.2) { const u = io(win(t, S('e4') - 0.2, S('e4') + 1.2)); c = lerpC(fol(-20, -5, -20, 330, 18, 8), fol(-40, 0, -10, 520, 4, 4), u); }
    else if (t < t6) { const u = io(win(t, S('e5') - 0.2, S('e5') + 1.6)); c = lerpC([esc.XT - 120, esc.rise - 20, 0, 560, 14, 12], [esc.XT - 60, esc.rise - 20, 0, 460, 22, 18], u); }
    else if (t < t7) { const u = io(win(t, t6, t7)); c = lerpC([esc.XT + 20, esc.rise - 40, -40, 520, 8, 4], [esc.XT + 10, esc.rise - 50, -40, 460, 4, 2], u); }
    else if (t < t8) c = fol(-10, -10, -30, 460, 4, 2);
    else { const u = io(win(t, t8, S('e9') - 0.2)); c = lerpC([esc.XB + 20, -30, -30, 460, 8, 4], [esc.XB + 60, -10, -30, 520, 12, 8], u); }
    const a = (c[4] * Math.PI) / 180, e = (c[5] * Math.PI) / 180;
    cam.position.set(c[0] + c[3] * Math.sin(a) * Math.cos(e), c[1] + c[3] * Math.sin(e), c[2] + c[3] * Math.cos(a) * Math.cos(e)); cam.lookAt(c[0], c[1], c[2]);
    r.render(s, cam);
    // labels (SVG) at projected points
    const pr = (x, y, z) => { E.v.set(x, y, z).project(cam); return [(E.v.x * 0.5 + 0.5) * W, (-E.v.y * 0.5 + 0.5) * HH]; };
    const lab = (text, p3, bx, by, a, col) => { if (a <= 0.01) return ''; const p = pr(...p3), fs = 46, w = text.length * fs * 0.62 + 46, h = fs + 30, k = 0.75 + 0.25 * sp(a, 0.8);
      return `<g opacity="${f(clamp01(a * 2))}"><path d="M${f(bx)},${f(by)} L${f(p[0])},${f(p[1])}" stroke="${INK}" stroke-width="4"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="10" fill="${col || INK}" stroke="${INK}" stroke-width="3"/><g transform="translate(${f(bx)} ${f(by)}) scale(${f(k)})"><rect x="${f(-w / 2)}" y="${f(-h / 2)}" width="${f(w)}" height="${f(h)}" rx="14" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/><text x="0" y="${f(fs * 0.36)}" font-family="Inter" font-weight="900" font-size="${fs}" fill="${col || INK}" text-anchor="middle">${text}</text></g></g>`; };
    const rot = (v, ang) => [v[0] * Math.cos(ang) - v[1] * Math.sin(ang), v[0] * Math.sin(ang) + v[1] * Math.cos(ang)];
    const tw = rot([-30, -9], -pose.flip);
    let o = '';
    const lw = win(t, wordT('e3', 'wheels') - 0.3, wordT('e3', 'wheels')) * (1 - win(t, S('e4') - 0.3, S('e4')));
    o += lab('STEP WHEELS', [pose.x, pose.y, -52], 300, 560, lw, '#1F4FE0') + lab('TRAILER WHEELS', [pose.x + tw[0], pose.y + tw[1], -44], 780, 1520, lw, '#2F86D8');
    const lt = win(t, wordT('e3b', 'track') - 0.3, wordT('e3b', 'track')) * (1 - win(t, S('e4') + 1.6, S('e4') + 1.9));
    o += lab('TRACK 1', [pose.x - 60, pose.y - 60 * 0.577 - 6.5, -52], 260, 1360, lt, '#1F4FE0') + lab('TRACK 2', [pose.x - 90, pose.y - 90 * 0.577 - 15.5, -44], 800, 380, lt, '#2F86D8');
    const ll = win(t, wordT('e4', 'flat') - 0.3, wordT('e4', 'flat')) * (1 - win(t, S('e5') - 0.3, S('e5')));
    o += lab('STAYS LEVEL', [pose.x - 22, pose.y + 26, 10], 540, 520, ll, '#1E9E57');
    const lc = win(t, wordT('e5', 'together') - 0.3, wordT('e5', 'together')) * (1 - win(t, t6 - 0.2, t6));
    o += lab('TRACKS MEET', [esc.XT - 70, esc.rise - 14, -48], 330, 520, lc, '#1F4FE0') + lab('FLAT FLOOR', [esc.XT - 90, esc.rise + 14, 0], 760, 1480, win(t, wordT('e5', 'floor') - 0.3, wordT('e5', 'floor')) * (1 - win(t, t6 - 0.2, t6)), INK);
    const lg = win(t, wordT('e6', 'gear') - 0.3, wordT('e6', 'gear')) * (1 - win(t, t7 + 0.6, t7 + 0.9));
    o += lab('DRIVE GEAR', esc.points.driveGear.toArray(), 300, 520, lg, '#D7262B') + lab('MOTOR', esc.points.motor.toArray(), 800, 1450, lg, '#F08A24');
    const lu = win(t, wordT('e7', 'upside') - 0.3, wordT('e7', 'upside')) * (1 - win(t, t8 - 0.1, t8));
    o += lab('UPSIDE DOWN', [pose.x - 20, pose.y - 10, 0], 540, 480, lu, '#E0393E');
    const lf = win(t, wordT('e8', 'flips') - 0.3, wordT('e8', 'flips'));
    o += lab('FLIPS BACK', [pose.x - 20, pose.y + 5, 0], 540, 480, lf, '#1E9E57');
    return o;
  }

  // ---------------- captions (≤ 4 words, word pop) ----------------
  const chunks = []; { let cur = []; WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (/[.,?!:;]$/.test(w.t) || cur.length >= 3 || !n || n.line !== w.line || (n.s - w.e) > 0.35) { chunks.push(cur); cur = []; } }); }
  function captions(t) {
    const c = chunks.find((ch, i) => t >= ch[0].s - 0.05 && t < (chunks[i + 1] ? Math.min(chunks[i + 1][0].s - 0.05, ch[ch.length - 1].e + 0.6) : ch[ch.length - 1].e + 0.6));
    if (!c) return '';
    const Y = 1240, pop = 0.9 + 0.1 * sp(win(t, c[0].s - 0.05, c[0].s + 0.3), 0.9);
    let o = `<g transform="translate(540 ${Y - 30}) scale(${f(pop)}) translate(-540 ${-(Y - 30)})"><text x="540" y="${Y}" font-family="Inter" font-weight="900" font-size="88" text-anchor="middle" stroke="#121317" stroke-width="18" stroke-linejoin="round" paint-order="stroke">`;
    c.forEach((w, i) => { const a = win(t, w.s - 0.06, w.s + 0.04); o += `<tspan fill="${w.y ? '#FFD21F' : '#FFFFFF'}" fill-opacity="${f(0.3 + 0.7 * a)}" stroke-opacity="${f(0.45 + 0.55 * a)}">${(i ? ' ' : '') + w.t.replace(/&/g, '&amp;')}</tspan>`; });
    return o + '</text></g>';
  }

  const svg = document.getElementById('s'), cv = document.getElementById('c');
  window.renderAt = function (t) {
    const sh = SHOTS.find((x) => t >= x[1] && t < x[2]) || SHOTS[SHOTS.length - 1];
    let o = '';
    if (sh[0] === 'cut3d') {
      if (!E) E = mount3d(cv);
      cv.style.display = 'block'; o += render3d(t);
      const fin = 1 - win(t, sh[1], sh[1] + 0.15); if (fin > 0) o += `<rect width="${W}" height="${HH}" fill="#FFFFFF" opacity="${f(fin)}"/>`;
    } else {
      cv.style.display = 'none';
      const Sx = sh[0] === 'ride' ? sceneRide(t) : sh[0] === 'loop' ? sceneRide(t - END) : sh[0] === 'xray' ? sceneXray(t) : sceneJump(t);
      o += view(Sx.world, Sx.cam, W, HH, Sx.bg) + lighting(Sx.lights, Sx.cam, W, HH, Sx.dark, Sx.tint);
      if (Sx.flash) o += `<rect width="${W}" height="${HH}" fill="#FFFFFF" opacity="${f(Sx.flash)}"/>`;
    }
    if (sh[0] !== 'loop') o += captions(t);   // clean loop frames
    svg.innerHTML = o;
  };
})();
