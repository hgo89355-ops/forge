/* Master-key teaser — 1080×1920. window.renderAt(t). 2D apartment hallway (Otto, Guide2D) → 3D lock with master wafers
 * (Lock3DMaster) → hallway: the locks get changed → teaser end card ("WATCH THE WHOLE VIDEO HERE" + arrow to the
 * Related-video link, bottom-left). Scale: 1 m ≈ 250 u (Otto ≈ 430 u, doors 2.1 m = 525 u). */
(function () {
  const CARD = !window.NO_END_CARD && !new URLSearchParams(location.search).has('plain');   // ?plain = no ending
  const T = window.LL_LINES, WORDS = CARD && window.CTA ? window.LL_WORDS.concat(window.CTA.words) : window.LL_WORDS, H = window.History2D, G = window.Guide2D;
  const { f, clamp01, win, lerp, io, o3, sp, bump, noise, blinkAt } = H.util;
  const { R, Pth, Circ, Txt, standLegs, label, view, lighting } = H;
  const INK = '#121317', W = 1080, HH = 1920;
  const tEnd = (CARD && window.CTA ? window.CTA.e : T.k9b[1]) + 0.1, END = tEnd + 0.2;   // owner 2026-11-30: end ≤ 0.3 s after the last word
  const S = (id, k = 0) => T[id][k];
  const wordT = (id, txt) => { const w = WORDS.find((q) => q.line === id && q.t.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(txt)); return w ? w.s : T[id][0]; };
  const SHOTS = [['hall', 0, S('k4') - 0.2], ['lock3d', S('k4') - 0.2, S('k9') - 0.12], ['rekey', S('k9') - 0.12, END]];
  window.FILM = { SHOTS, END, T };
  const OTTO = { gear: true };
  const SMITH = { tee: '#2E5A8A', teeD: '#234870', gear: false, phones: false, hair: 'short', hairCol: '#5A3E2B', hat: 'beanie', hatCol: '#E0A030' };

  // ---------------- hallway set ----------------
  const DOORS = [[-560, '4A'], [0, '4B'], [560, '4C'], [1120, 'JANITOR']];
  const DW = 230, DH = 525, LOCK = [DW - 50, -300];   // lock cylinder (door-local, from the hinge side)
  function hallBack(t) {
    let o = R(-2400, -1500, 5200, 1500, '#C9B79A', 0) + R(-2400, -1500, 5200, 120, '#B8A588', 0);
    for (let x = -2200; x < 2800; x += 560) o += R(x - 40, -1440, 80, 30, '#FFF3C8', 0) + `<ellipse cx="${x}" cy="-1380" rx="260" ry="90" fill="#FFF3C8" opacity="0.15"/>`;   // ceiling lamps
    o += R(-2400, -110, 5200, 110, '#9C8A70', 0) + `<path d="M-2400,-110 L2800,-110" stroke="#7E6E58" stroke-width="8"/>`;       // skirting
    o += R(-2400, 0, 5200, 900, '#6E5A48', 0) + `<path d="M-2400,2 L2800,2" stroke="${INK}" stroke-width="8"/>`;
    for (let x = -2400; x < 2800; x += 200) o += `<path d="M${x},2 L${x - 120},900" stroke="#5E4C3C" stroke-width="5"/>`;
    return o;
  }
  // a door: open = 0..1 (swings in), inner = what is behind it (svg in door-local coords), cyl = cylinder colour
  function door(x, name, open, inner = '', cyl = '#D8AD4F') {
    let o = R(x - 20, -DH - 30, DW + 40, DH + 30, '#8C7A62', 7);                   // frame
    o += R(x, -DH, DW, DH, '#1A1410', 0) + `<g transform="translate(${x} 0)">${inner}</g>`;   // dark room behind
    const w = DW * (1 - 0.82 * open);
    o += Pth(`M${x},${-DH} L${f(x + w)},${f(-DH - 24 * open)} L${f(x + w)},${f(24 * open)} L${x},0Z`, name === 'JANITOR' ? '#5A6470' : '#7A4A2E', 7);
    if (open < 0.5) { const lx = x + LOCK[0] * (1 - 0.82 * open);
      o += R(lx - 26, -262, 52, 16, '#C7CDD4', 5, 6) + Circ(lx, LOCK[1], 15, cyl, 5) + `<path d="M${lx},${LOCK[1] - 8} L${lx},${LOCK[1] + 6}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`; }
    o += R(x + DW / 2 - 70, -DH - 90, 140, 50, '#F4F1EA', 5, 8) + Txt(x + DW / 2, -DH - 52, name, name.length > 3 ? 32 : 40, INK);
    return o;
  }
  const cat = () => `<g transform="translate(70 0)"><ellipse cx="40" cy="-40" rx="55" ry="38" fill="#E0A030" stroke="${INK}" stroke-width="6"/><circle cx="0" cy="-95" r="40" fill="#E0A030" stroke="${INK}" stroke-width="6"/>`
    + Pth('M-34,-118 L-30,-152 L-8,-128Z', '#E0A030', 6) + Pth('M34,-118 L30,-152 L8,-128Z', '#E0A030', 6) + Circ(-14, -98, 9, '#FFFFFF', 4) + Circ(14, -98, 9, '#FFFFFF', 4) + Circ(-13, -97, 4, INK, 0) + Circ(15, -97, 4, INK, 0)
    + `<path d="M-7,-80 L7,-80" stroke="${INK}" stroke-width="4"/></g>`;
  const closet = () => R(30, -330, 26, 330, '#8C6A45', 5) + Pth('M10,-40 L76,-40 L60,0 L26,0Z', '#C7CDD4', 5) + R(120, -170, 80, 170, '#2E5A8A', 5, 6) + Txt(160, -70, 'MOP', 26, '#F4F1EA') + R(100, -420, 110, 60, '#F2C230', 5, 6);
  // the janitor's ring: a big steel ring with keys, the brass master key glinting
  function keyRing(x, y, glint, s = 1) {
    let o = `<g transform="translate(${f(x)} ${f(y)}) scale(${s})"><circle cx="0" cy="0" r="42" fill="none" stroke="${INK}" stroke-width="14"/><circle cx="0" cy="0" r="42" fill="none" stroke="#B9BFC7" stroke-width="7"/>`;
    [[-30, '#C7CDD4'], [10, '#C7CDD4'], [40, '#D8AD4F'], [70, '#C7CDD4']].forEach(([a, c]) => { o += `<g transform="rotate(${a + 90}) translate(0 40)">` + Circ(0, 16, 15, c, 5) + Pth('M-7,28 L7,28 L7,92 L2,98 L7,104 L-3,110 L-7,110Z', c, 5) + '</g>'; });
    if (glint > 0) o += `<g transform="translate(-60 80) scale(${f(glint)})"><path d="M0,-34 L8,-8 L34,0 L8,8 L0,34 L-8,8 L-34,0 L-8,-8Z" fill="#FFF6C8" stroke="${INK}" stroke-width="4"/></g>`;
    return o + '</g>';
  }
  // a single key held up (for "his own key only opens one")
  const oneKey = (x, y, c, rot = 0, s = 1) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${s})">` + Circ(0, 0, 24, c, 6) + Circ(0, 0, 8, '#1A1410', 0) + Pth('M18,-8 L110,-8 L110,4 L102,12 L94,4 L86,14 L78,4 L70,10 L18,8Z', c, 6) + '</g>';

  function sceneHall(t) {
    const tDoor = S('k2'), tNei = S('k2b'), tClo = S('k2c'), tOwn = S('k3'), tHow = S('k3b');
    const o1 = sp(win(t, tDoor + 0.1, tDoor + 0.45), 0.7), o2 = sp(win(t, tNei, tNei + 0.35), 0.7), o3_ = sp(win(t, tClo + 0.1, tClo + 0.5), 0.7);
    let w = hallBack(t);
    // owner 2026-12-07 hook: frame 1 = the gold key turning in 4A → CLICK! → every door bursts open down the hall (domino)
    const HO = [0.42, 0.8, 1.12, 1.45], hO = (i) => (t < tDoor ? Math.min(1, sp(win(t, HO[i], HO[i] + 0.3), 0.7)) * (1 - io(win(t, 2.02, 2.3))) : 0);
    w += door(-560, '4A', hO(0)) + door(0, '4B', Math.max(hO(1), o1 * (1 - win(t, tOwn - 0.3, tOwn)))) + door(560, '4C', Math.max(hO(2), o2 * (1 - win(t, tOwn - 0.3, tOwn))), cat()) + door(1120, 'JANITOR', Math.max(hO(3), o3_), closet());
    if (t < tDoor) DOORS.forEach(([x], i) => { const a = win(t, HO[i] - 0.3, HO[i] - 0.22) * (1 - win(t, HO[i] + 0.1, HO[i] + 0.2)); if (a > 0) { const k = sp(win(t, HO[i] - 0.3, HO[i] - 0.1), 0.6);
      w += `<g opacity="${f(a)}" transform="translate(${x + LOCK[0] - 50} ${LOCK[1] - 150}) scale(${f((i ? 0.75 : 1) * (0.6 + 0.4 * k))}) rotate(-8)">` + Txt(0, 0, 'CLICK!', 80, '#FFD21F', `stroke="${INK}" stroke-width="14" paint-order="stroke"`) + '</g>'; } });
    // Otto: where he stands for each beat
    let ox = -240, p, extra = '';
    if (t < tDoor) {                                      // hook: key already in 4A's lock → turn → CLICK; later he holds the ring up, smug
      ox = -720; const lx = -560 + LOCK[0], ly = LOCK[1];
      p = { x: ox, y: 0, s: 1, dir: 1, face: t < 1.6 ? 0.7 : 0.3, look: t < 1.6 ? [1, 0.1] : [0, 0], ...standLegs(26), expr: t < 0.42 ? 'sneaky' : 'smug', outfit: OTTO, blink: blinkAt(t, 2.6) };
      if (t < 0.42) {
        p.armR = G.reach(p, 'R', [lx - 125, ly + 4]); p.handR = 'grip';
        const sq = Math.cos(Math.PI * 0.5 * io(win(t, 0.02, 0.14)));
        extra = `<g transform="translate(${lx - 112} ${ly}) scale(1 ${f(Math.max(0.25, sq))})">` + oneKey(0, 0, '#D8AD4F', 0, 1) + '</g>';
      } else if (t < 1.6) { p.armR = { x: 30, y: 90 }; extra = ''; }
      else {
        const rp = [ox + 165, -470 + 6 * Math.sin(t * 6)]; p.armR = G.reach(p, 'R', [rp[0] - 8, rp[1] - 34]); p.handR = 'grip';
        extra = keyRing(rp[0], rp[1], bump(t, 1.65, 2.25), 1) + label('MASTER KEY', rp[0] + 10, rp[1] - 190, win(t, 1.7, 1.9), { size: 34, color: '#B8860B' });
      }
    } else if (t < tOwn) {                                // walks the doors: key in the lock (hand at the cylinder)
      const at = t < tNei ? 0 : t < tClo ? 560 : 1120, k = io(win(t, t < tNei ? tDoor - 0.15 : t < tClo ? tNei - 0.15 : tClo - 0.15, (t < tNei ? tDoor : t < tClo ? tNei : tClo) + 0.1));
      ox = at - 150; p = { x: ox, y: 0, s: 1, dir: 1, face: 0.6, ...standLegs(26), expr: t < tClo ? 'sneaky' : 'smug', outfit: OTTO, look: [1, 0.2] };
      const lk = [at + LOCK[0] - 30, LOCK[1] + 10]; if (at === 1120 && t > tClo + 0.3) { p.armR = { x: 30, y: 100 }; p.face = 0.1; } else { p.armR = G.reach(p, 'R', lk); p.handR = 'grip'; }
      p.armL = G.reach(p, 'L', [ox + 40, -240]); p.handL = 'grip'; extra = keyRing(ox + 40, -200, 0, 0.6);
    } else {                                              // both keys side by side: his small silver one vs the brass master
      ox = 240; p = { x: ox, y: 0, s: 1, dir: 1, face: 0.1, ...standLegs(26), expr: 'curious', outfit: OTTO, look: [0, -0.4] };
      p.armR = G.reach(p, 'R', [ox + 95, -300]); p.armL = G.reach(p, 'L', [ox - 95, -300]); p.handR = p.handL = 'grip';
      extra = oneKey(ox + 95, -330, '#C7CDD4', -80, 1.0) + oneKey(ox - 95, -330, '#D8AD4F', -80, 1.15) + (t > tHow - 0.3 ? Txt(ox, -740, '?', 140, '#FFD21F', `stroke="${INK}" stroke-width="10" paint-order="stroke" opacity="${f(win(t, tHow - 0.3, tHow))}"`) : '');
      extra += label('HIS KEY', ox + 150, -460, win(t, tOwn + 0.1, tOwn + 0.3), { size: 34 }) + label('MASTER', ox - 150, -460, win(t, tOwn + 0.1, tOwn + 0.3), { size: 34, color: '#B8860B' });
    }
    w += G.draw(p) + extra + G.drawHands(p);
    // camera: punchy cuts per beat; the end dives into door 4B's lock
    let cam;
    if (t < tDoor) {   // hook camera: tight on the lock → pull back + whip down the hall as the doors burst open → whip back to Otto
      const shake = [0, 1, 2, 3].reduce((a, i) => a + 14 * bump(t, HO[i], HO[i] + 0.12), 0);
      if (t < 0.42) cam = { cx: -400, cy: -300, z: lerp(2.7, 2.9, win(t, 0, 0.42)) };
      else if (t < 1.6) cam = { cx: lerp(-400, 1240, io(win(t, 0.5, 1.5))), cy: lerp(-300, -330, win(t, 0.42, 0.7)), z: lerp(2.9, 1.35, io(win(t, 0.42, 0.7))) };
      else cam = { cx: lerp(1240, -560, io(win(t, 1.6, 1.78))), cy: lerp(-330, -400, win(t, 1.6, 1.78)), z: lerp(1.35, 1.95, io(win(t, 1.6, 1.78))) };
      cam.cy += shake;
    }
    else if (t < tNei) cam = { cx: LOCK[0] - 40, cy: -300, z: 2.6 };
    else if (t < tClo) cam = { cx: 560 + 100, cy: -260, z: 2.0 };
    else if (t < tOwn) cam = { cx: 1120 + 20, cy: -330, z: 1.6 };
    else cam = { cx: 240, cy: -440, z: 2.0 };
    const dive = win(t, tHow + 0.15, S('k4') - 0.2);
    if (dive > 0) cam = { cx: lerp(cam.cx, LOCK[0], io(dive)), cy: lerp(cam.cy, LOCK[1], io(dive)), z: cam.z * Math.pow(14, dive * dive) };
    if (dive > 0) w += door(0, '4B', 0);   // the lock we dive into is in front
    return { world: w, cam, lights: [[-560, -1300, 700, 0.8, '#FFE9B0'], [0, -1300, 700, 0.8, '#FFE9B0'], [560, -1300, 700, 0.8, '#FFE9B0'], [1120, -1300, 700, 0.8, '#FFE9B0']], bg: '#2A2420', dark: 0.3, tint: '#140E08', black: win(t, S('k4') - 0.45, S('k4') - 0.2) };
  }
  // the locks get changed: the locksmith swaps cylinders down the hall, Otto hides the ring; then his own key won't turn
  function sceneRekey(t) {
    const t0 = S('k9') - 0.12, tIncl = S('k9b');
    let w = hallBack(t);
    // 4A + the janitor's closet are already done (silver); he swaps 4C, then moves to Otto's door 4B
    const tC = t0 + 1.0, tB = t0 + 2.5;
    const isNew = (n) => n === '4A' || n === 'JANITOR' || (n === '4C' && t > tC) || (n === '4B' && t > tB);
    DOORS.forEach(([x, n]) => { w += door(x, n, 0, '', isNew(n) ? '#E9EEF4' : '#D8AD4F'); });
    w += R(820, -120, 180, 120, '#A0784A', 6, 6) + Txt(910, -45, 'NEW LOCKS', 26, '#FFFFFF');
    const dx = t < tC + 0.3 ? 560 : 0, walk = win(t, tC + 0.3, tC + 0.9), lsx = lerp(560 + DW + 150, DW + 150, io(walk));
    const ls = { x: lsx, y: 0, s: 1, dir: -1, face: -0.6, ...standLegs(26), expr: 'determined', outfit: SMITH, blink: blinkAt(t, 2.2) };
    if (walk <= 0 || walk >= 1) { ls.armR = G.reach(ls, 'R', [dx + LOCK[0] + 6 * Math.sin(t * 18), LOCK[1]]); ls.handR = 'grip'; }
    if (t > tIncl) { ls.armR = { x: 20, y: 100 }; ls.face = -0.3; ls.expr = 'unimpressed'; ls.x = DW + 230; }
    w += G.draw(ls);
    // Otto: hides the ring behind his back (worried) → then tries his own door: the key won't turn
    let p;
    if (t < tIncl) { p = { x: -90, y: 0, s: 1, dir: 1, face: 0.5, ...standLegs(26), expr: 'worried', outfit: OTTO, look: [1, 0], blink: blinkAt(t, 2.0) }; p.armR = { x: -50, y: 80, bend: 0.3 }; p.armL = { x: -60, y: 90, bend: 0.3 }; w += keyRing(-170, -230, 0, 0.6) + G.draw(p); }
    else { const fight = win(t, tIncl, tIncl + 0.25), stare = win(t, tIncl + 0.45, tIncl + 0.6);
      p = { x: -150, y: 0, s: 1, dir: 1, face: lerp(0.6, 0, stare), ...standLegs(28), expr: stare > 0.5 ? 'annoyed' : 'effort', outfit: OTTO, bob: noise(t * 30, 2) * 3 * fight * (1 - stare), look: stare > 0.5 ? [0, 0] : [1, 0] };
      p.armR = G.reach(p, 'R', [LOCK[0] - 20 + 4 * Math.sin(t * 40) * fight * (1 - stare), LOCK[1] + 6]); p.handR = 'grip';
      /* audit: the ending was a static pose: he lets go and stares at us */ if (stare > 0.5) { p.armR = { x: 25, y: 100, bend: -0.1 }; p.handR = 'open'; p.expr = 'deadpan'; } w += G.draw(p) + oneKey(LOCK[0] - 18, LOCK[1] + 4, '#C7CDD4', 0, 0.5) + G.drawHands(p);
      if (fight > 0.5 && stare < 0.5) w += Txt(LOCK[0] + 40, LOCK[1] - 90, '✕', 90, '#E0393E', `stroke="${INK}" stroke-width="8" paint-order="stroke"`); }
    const cam = t < tIncl ? { cx: lerp(640, 160, io(win(t, tC, tC + 1.0))), cy: -380, z: 1.3 } : { cx: 40, cy: -360, z: lerp(1.6, 1.9, win(t, tIncl, tEnd)) };
    return { world: w, cam, lights: [[-560, -1300, 700, 0.8, '#FFE9B0'], [0, -1300, 700, 0.8, '#FFE9B0'], [560, -1300, 700, 0.8, '#FFE9B0'], [1120, -1300, 700, 0.8, '#FFE9B0']], bg: '#2A2420', dark: 0.3, tint: '#140E08' };
  }
  // teaser end card (owner 2026-11-29): "IF YOU WANT TO SEE THE WHOLE VIDEO, CLICK HERE" + an arrow pointing straight DOWN
  // at the Related-video link (it sits just above the title at the bottom of the Shorts player)
  // owner 2026-11-29: no end card. The narrator says "If you want to watch the full video, click here." (words_cta.js, the
  // shared calm line cta2) while a small "FULL VIDEO: CLICK HERE" label + arrow shows
  // straight down at the Related-video link (teasers only; the plain version sets NO_END_CARD).
  function endCard(t) {
    if (!CARD) return '';
    const a = win(t, tEnd - 2.0, tEnd - 1.75); if (a <= 0) return '';
    const k = 0.85 + 0.15 * sp(win(t, tEnd - 2.0, tEnd - 1.6), 0.8), b = 16 * Math.abs(Math.sin((t - tEnd) * 6));
    let o = `<g opacity="${f(a)}" transform="translate(540 1430) scale(${f(k)})">`;
    // owner 2026-12-06: Related video needs advanced features → "FULL VIDEO ON MY CHANNEL", no arrow (b unused)
    o += `<rect x="-420" y="-50" width="840" height="100" rx="50" fill="#FFFFFF" stroke="${INK}" stroke-width="7"/>`;
    o += `<text x="0" y="18" font-family="Inter" font-weight="900" font-size="50" text-anchor="middle" fill="${INK}">FULL VIDEO ON MY CHANNEL</text></g>`;
    return o;
  }

  // ---------------- 3D ----------------
  let L3 = null;
  // ---------------- captions ----------------
  const chunks = []; { let cur = []; WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (/[.,?!:;]$/.test(w.t) || cur.length >= 3 || !n || n.line !== w.line || (n.s - w.e) > 0.35) { chunks.push(cur); cur = []; } }); }
  function captions(t) {
    const c = chunks.find((ch, i) => t >= ch[0].s - 0.05 && t < (chunks[i + 1] ? Math.min(chunks[i + 1][0].s - 0.05, ch[ch.length - 1].e + 0.6) : ch[ch.length - 1].e + 0.6));
    if (!c) return '';
    const Y = 1240, pop = 0.9 + 0.1 * sp(win(t, c[0].s - 0.05, c[0].s + 0.3), 0.9);
    let o = `<g transform="translate(540 ${Y - 30}) scale(${f(pop)}) translate(-540 ${-(Y - 30)})"><text x="540" y="${Y}" font-family="Inter" font-weight="900" font-size="88" text-anchor="middle" stroke="#121317" stroke-width="18" stroke-linejoin="round" paint-order="stroke">`;
    c.forEach((w, i) => { const a = win(t, w.s - 0.06, w.s + 0.04); o += `<tspan fill="${w.y ? '#FFD21F' : '#FFFFFF'}" fill-opacity="${f(0.62 + 0.38 * a)}" stroke-opacity="1">${(i ? ' ' : '') + w.t.replace(/&/g, '&amp;')}</tspan>`; });
    return o + '</text></g>';
  }
  const svg = document.getElementById('s'), cv = document.getElementById('c');
  window.renderAt = function (t) {
    const sh = SHOTS.find((x) => t >= x[1] && t < x[2]) || SHOTS[SHOTS.length - 1];
    let o = '';
    if (sh[0] === 'lock3d') {
      if (!L3) L3 = window.Lock3DMaster.mount(cv, { w: W, h: HH });
      cv.style.display = 'block'; o += L3.renderAt(t, T, sh[1], sh[2]);
      // owner 2026-12-07: no Otto in the 3D explanation (machine only)
    } else {
      cv.style.display = 'none';
      const Sx = sh[0] === 'hall' ? sceneHall(t) : sceneRekey(t);
      o += view(Sx.world, Sx.cam, W, HH, Sx.bg) + lighting(Sx.lights, Sx.cam, W, HH, Sx.dark, Sx.tint);
      if (Sx.black) o += `<rect width="${W}" height="${HH}" fill="#0B0906" opacity="${f(Sx.black)}"/>`;
    }
    if (t < tEnd) o += captions(t);
    o += endCard(t);
    svg.innerHTML = o;
  };
})();
