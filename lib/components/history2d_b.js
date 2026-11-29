/* History2D part B (v4, owner notes 2026-11-28) — the rest of the long lock video's 2D scenes at REAL SCALE
 * (1 m ≈ 250 units; a character ≈ 1.72 m; bench/table top at −190; doors ≈ 2.1 m; houses 2–3 storeys).
 * Natural arms (short reaches), expressions everywhere, characters talk on their voice lines.
 * Word anchors come from window.LL_WORDS (spoken-word timings): at(line, word, T).
 */
const History2DB = (function () {
  const H = window.History2D, G = window.Guide2D, D2 = window.Door2D, A2 = window.Ancient2D;
  const { f, clamp01, win, lerp, io, o3, sp, bump, hash, noise, blinkAt } = H.util;
  const { R, Pth, Circ, Txt, who, gait, standLegs, label, crown, coins, sack, stoneWall, arch, torch, zzz, dust, speedLines, talkMouth, OUT } = H;
  const INK = '#121317', TOP = -190;   // bench / table top height
  function wt(id, n, T) { const ws = (window.LL_WORDS || []).filter((w) => w.line === id); return ws.length ? ws[Math.min(n, ws.length - 1)].s : T[id][0]; }
  const wordIdx = (id, txt) => { const ws = (window.LL_WORDS || []).filter((w) => w.line === id); const i = ws.findIndex((w) => w.t.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(txt)); return Math.max(0, i); };
  const at = (id, txt, T) => wt(id, wordIdx(id, txt), T);
  const SC = {};
  const P = (o) => Object.assign({ s: 1, dir: 1, face: 0.5, ...standLegs(28) }, o);

  // ---------- sets at real scale
  // a street of tall timber-framed buildings (2–3 storeys ≈ 1700–2000 units); kinds: house | shop | ware
  const STREET = [['house', 0], ['shop', 760], ['house', 1520], ['ware', 2280], ['house', 3240], ['shop', 4000], ['house', 4760]];
  function building(kind, x, i, lit, doorOpen = 0) {
    let o = '';
    if (kind === 'ware') {   // a brick warehouse with big doors
      o += R(x, -1500, 880, 1500, '#6A4038', 7) + Pth(`M${x - 20},-1500 L${x + 440},-1760 L${x + 900},-1500Z`, '#3A2A26', 7);
      for (let y = -1480; y < 0; y += 60) o += `<path d="M${x},${y} L${x + 880},${y}" stroke="#5A342E" stroke-width="4"/>`;
      o += R(x + 250, -720, 380, 720, '#2A1C14', 7) + (doorOpen > 0.05 ? R(x + 250, -720, 380, 720, '#F3C98A', 0, 0, `opacity="${f(0.8 * doorOpen)}"`) : '') + Pth(`M${x + 250},-720 L${f(x + 250 + 190 * (1 - 0.8 * doorOpen))},${f(-720 - 30 * doorOpen)} L${f(x + 250 + 190 * (1 - 0.8 * doorOpen))},${f(30 * doorOpen)} L${x + 250},0Z`, '#5E4632', 7);
      o += R(x + 160, -1180, 560, 120, '#2A2A30', 6) + Txt(x + 440, -1100, 'WAREHOUSE', 64, '#E8C35A');
      return o;
    }
    const h = 1650 + (i % 3) * 160, wallC = ['#8C7A5E', '#7E6E54', '#958362'][i % 3], W = 700;
    o += R(x, -h, W, h, wallC, 7) + Pth(`M${x - 30},${-h} L${x + W / 2},${-h - 360} L${x + W + 30},${-h}Z`, '#4A3A34', 7);
    for (const xx of [x + 20, x + W - 20]) o += `<path d="M${xx},${-h} L${xx},0" stroke="#3E2A1C" stroke-width="24"/>`;
    for (const yy of [-h * 0.62, -h * 0.3]) o += `<path d="M${x},${yy} L${x + W},${yy}" stroke="#3E2A1C" stroke-width="22"/>`;
    // windows: two per upper floor (≈ 0.9 × 1.1 m)
    for (const [yy, k] of [[-h * 0.62 + 90, 0], [-h * 0.3 - 360, 1]]) for (const xx of [x + 110, x + W - 330]) {
      const glow = lit ? lit(i, k, xx) : (hash(i * 7 + k + xx) > 0.5);
      o += R(xx, yy, 220, 270, glow ? '#F2C46A' : '#2A3050', 6) + `<path d="M${xx + 110},${yy} L${xx + 110},${yy + 270} M${xx},${yy + 135} L${xx + 220},${yy + 135}" stroke="${INK}" stroke-width="6"/>`;
    }
    if (kind === 'shop') {   // ground floor: big shop window + sign + door
      o += R(x + 60, -520, 380, 360, '#F2C46A', 7) + `<path d="M${x + 250},-520 L${x + 250},-160" stroke="${INK}" stroke-width="7"/>` + R(x + 40, -600, 620, 70, '#B0262B', 6) + Txt(x + 350, -550, i % 2 ? 'SILVERSMITH' : 'GROCER', 44, '#F4F1EA');
      o += R(x + 480, -520, 180, 520, '#2A1C14', 7) + (doorOpen > 0.05 ? R(x + 480, -520, 180, 520, '#F3C98A', 0, 0, `opacity="${f(0.8 * doorOpen)}"`) : '') + Pth(`M${x + 480},-520 L${f(x + 480 + 180 * (1 - 0.8 * doorOpen))},${f(-520 - 24 * doorOpen)} L${f(x + 480 + 180 * (1 - 0.8 * doorOpen))},${f(24 * doorOpen)} L${x + 480},0Z`, '#4E3424', 7);
    } else {
      o += R(x + 220, -540, 260, 540, '#2A1C14', 7) + (doorOpen > 0.05 ? R(x + 220, -540, 260, 540, '#F3C98A', 0, 0, `opacity="${f(0.8 * doorOpen)}"`) : '') + Pth(`M${x + 220},-540 L${f(x + 220 + 260 * (1 - 0.8 * doorOpen))},${f(-540 - 30 * doorOpen)} L${f(x + 220 + 260 * (1 - 0.8 * doorOpen))},${f(30 * doorOpen)} L${x + 220},0Z`, '#4E3424', 7) + Circ(x + 440 - 200 * 0.8 * doorOpen, -270, 10, '#C7A45A', 4);
      o += R(x + 40, -440, 140, 200, '#2A3050', 6) + R(x + 520, -440, 140, 200, hash(i) > 0.4 ? '#F2C46A' : '#2A3050', 6);
    }
    return o;
  }
  function streetGround(x0, x1) {
    let o = R(x0 - 400, 0, x1 - x0 + 800, 900, '#2B2A30', 0) + `<path d="M${x0 - 400},2 L${x1 + 400},2" stroke="${INK}" stroke-width="8"/>`;
    for (let i = 0; i < 60; i++) o += `<ellipse cx="${f(x0 + hash(i * 2) * (x1 - x0))}" cy="${f(40 + hash(i * 11) * 500)}" rx="${f(40 + hash(i) * 30)}" ry="12" fill="#35343C" stroke="#222127" stroke-width="4"/>`;
    return o;
  }
  function streetLamp(x, t) { return R(x - 10, -900, 20, 900, '#2A2C31', 5) + Pth(`M${x - 40},-1000 L${x + 40},-1000 L${x + 30},-900 L${x - 30},-900Z`, '#FFE07A', 6) + Pth(`M${x - 50},-1000 L${x + 50},-1000 L${x},-1040Z`, '#2A2C31', 5); }
  // wooden workshop at real scale: bench top at y = −190, tool wall, window, lantern
  function workshopSet(t, tint) {
    let o = R(-2400, -1600, 4800, 1600, tint || '#6A4E36', 0);
    for (let x = -2400; x < 2400; x += 120) o += `<path d="M${x},-1600 L${x},0" stroke="#523B28" stroke-width="5"/>`;
    o += R(-1500, -900, 380, 340, '#1C2848', 8) + `<path d="M-1310,-900 L-1310,-560 M-1500,-730 L-1120,-730" stroke="${INK}" stroke-width="12"/>` + Circ(-1200, -820, 22, '#F3EED8', 4);
    o += R(-700, -900, 900, 420, '#8C6A45', 7, 6);   // tool wall
    for (let i = 0; i < 7; i++) { const x = -640 + i * 125; o += Circ(x, -860, 7, INK, 0) + (i % 3 === 0 ? Pth(`M${x - 12},-850 L${x + 12},-850 L${x + 6},-620 L${x - 6},-620Z`, '#9AA3AD', 5) + R(x - 22, -870, 44, 40, '#6B4423', 5, 6) : i % 3 === 1 ? R(x - 8, -850, 16, 180, '#6B4423', 5) + R(x - 34, -860, 68, 40, '#5A5F6B', 5, 4) : Pth(`M${x},-850 L${x + 40},-680 L${x - 40},-680Z`, '#C7CDD4', 5)); }
    o += R(-2400, 0, 4800, 700, '#4A3424', 0) + `<path d="M-2400,2 L2400,2" stroke="${INK}" stroke-width="8"/>`;
    for (let x = -2400; x < 2400; x += 220) o += `<path d="M${x},2 L${x - 140},700" stroke="#3A2618" stroke-width="5"/>`;
    o += R(-900, TOP, 1300, 50, '#9C7448', 7, 6) + R(-860, TOP + 50, 46, -TOP - 50, '#6E4A2A', 6) + R(314, TOP + 50, 46, -TOP - 50, '#6E4A2A', 6);   // bench (0.75 m)
    o += `<path d="M300,-1600 L300,-1100" stroke="${INK}" stroke-width="6"/>` + Pth('M262,-1100 L338,-1100 L330,-1010 L270,-1010Z', '#FFD27A', 6) + Pth('M252,-1100 L348,-1100 L300,-1140Z', '#2A2C31', 5);
    return o;
  }
  // the 1778 water closet at real scale: bowl ≈ 0.4 m, high cistern ≈ 2.2 m, pull chain to ≈ 1.4 m
  function toilet(x, flush, pull) {
    let o = R(x - 90, -620, 180, 100, '#6E4A2A', 7, 8) + `<path d="M${x + 60},-520 L${x + 60},${-330 + 30 * pull}" stroke="${INK}" stroke-width="5"/>` + Circ(x + 60, -322 + 30 * pull, 14, '#C7CDD4', 5);
    o += `<path d="M${x - 40},-520 L${x - 40},-100" stroke="${INK}" stroke-width="20"/><path d="M${x - 40},-520 L${x - 40},-100" stroke="#B9BFC7" stroke-width="10"/>`;
    o += Pth(`M${x - 110},-110 L${x + 110},-110 Q${x + 100},-40 ${x + 40},-25 L${x + 50},0 L${x - 50},0 L${x - 40},-25 Q${x - 100},-40 ${x - 110},-110Z`, '#F4F1EA', 7) + R(x - 118, -122, 236, 22, '#8C6A45', 6, 10);
    if (flush > 0 && flush < 1) { const a = flush * 12; o += `<g opacity="${f(Math.sin(flush * Math.PI))}"><path d="M${x - 60},-105 Q${x},${-80 + 10 * Math.sin(a)} ${x + 60},-105" stroke="#4FA8E8" stroke-width="10" fill="none"/>` + Circ(x + 30 * Math.cos(a), -95, 8, '#8FD3FF', 3) + Circ(x - 30 * Math.cos(a), -95, 6, '#8FD3FF', 3) + '</g>'; }
    return o;
  }
  // a big old iron lock (≈ 30 cm)
  function oldLock(x, y, s = 1, open = 0) { return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">` + `<path d="M-44,-60 Q-44,${f(-130 - 50 * open)} 0,${f(-130 - 50 * open)} Q44,${f(-130 - 50 * open)} 44,${f(-60 - 50 * open)}" stroke="${INK}" stroke-width="22" fill="none"/><path d="M-44,-60 Q-44,${f(-130 - 50 * open)} 0,${f(-130 - 50 * open)} Q44,${f(-130 - 50 * open)} 44,${f(-60 - 50 * open)}" stroke="#7C8290" stroke-width="10" fill="none"/>` + R(-70, -60, 140, 120, '#4A4E58', 6, 14) + Pth('M-10,-12 A12,12 0 1 1 10,-12 L16,30 L-16,30Z', INK, 0) + '</g>'; }
  function mysteryCard(x, y, a, title) { if (a <= 0.01) return ''; return `<g transform="translate(${f(x)} ${f(y)}) rotate(4) scale(${f(a)})">` + R(-170, -220, 340, 440, '#F1E6C8', 9, 10) + R(-140, -190, 280, 300, '#3A3240', 6) + Circ(0, -110, 70, '#1A161E', 0) + Pth('M-110,110 Q0,-40 110,110Z', '#1A161E', 0) + Txt(0, -60, '?', 150, '#FFD21F', `stroke="${INK}" stroke-width="8" paint-order="stroke"`) + Txt(0, 175, title, 46, '#5E3C1E') + '</g>'; }
  function calendar(x, y, txt, s = 1) { return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">` + R(-130, -110, 260, 230, '#F4F1EA', 7, 10) + R(-130, -110, 260, 56, '#B0262B', 7, 10) + Txt(0, 80, txt, 80, INK) + '</g>'; }

  // ---- nobody was safe: a night street; thieves breaking into houses, a shop and a warehouse, carrying loot out
  SC.country = (t, T) => {
    const t0 = T.m2[1] + 0.3, tEnd = T.n2[0], u = win(t, t0, tEnd);
    let w = `<rect x="-3000" y="-3000" width="12000" height="3000" fill="#0E1428"/>`;
    for (let i = 0; i < 40; i++) w += `<circle cx="${f(-1000 + hash(i) * 7000)}" cy="${f(-2800 + hash(i * 7) * 800)}" r="${f(3 + hash(i * 3) * 3)}" fill="#E8ECF5" opacity="0.6"/>`;
    const tH = at('n1', 'houses', T), tS = at('n1', 'shops', T), tW = at('n1', 'warehouses', T);
    STREET.forEach(([k, x], i) => {
      const open = k === 'house' && i === 0 ? io(win(t, t0 + 0.3, t0 + 0.8)) : k === 'shop' && i === 1 ? io(win(t, tS - 0.6, tS - 0.2)) : k === 'ware' ? io(win(t, tW - 0.6, tW - 0.1)) : k === 'house' && i === 2 ? io(win(t, tH - 0.5, tH)) : 0;
      w += building(k, x, i, null, open);
    });
    w += streetGround(-600, 5600) + streetLamp(700, t) + streetLamp(2200, t) + streetLamp(3900, t);
    const crooks = [];
    // 1. a crook pries a door with a crowbar (house 0)
    { const p = P({ x: 160, y: 40, dir: 1, face: 0.7, crouch: 0.2, lean: 0.25, expr: 'effort', outfit: OUT.crook, bob: noise(t * 20, 1) * 3 });
      p.armR = G.reach(p, 'R', [240, -260]); p.handR = 'grip'; p.armL = G.reach(p, 'L', [230, -230]); p.handL = 'grip';
      crooks.push(G.draw(p) + `<path d="M190,-300 L270,-180" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M190,-300 L270,-180" stroke="#7C8290" stroke-width="8" stroke-linecap="round"/>`); }
    // 2. Otto & Gus run out of the silversmith's with candlesticks and a sack (shop 1)
    { const dd = Math.max(0, t - tS) * 420;
      const g = gait(dd, 'run', t, { x: 1250 + dd * 0.2, y: 60, dir: 1, face: 0.6, expr: 'smug', outfit: OUT.guide }), b = gait(dd + 60, 'run', t, { x: 1080 + dd * 0.2, y: 70, dir: 1, face: 0.6, expr: 'joy', outfit: OUT.buddy });
      if (t < tS) { Object.assign(g, standLegs(26), { x: 1250, crouch: 0.3, expr: 'sneaky', face: 0.3 }); Object.assign(b, standLegs(26), { x: 1080, crouch: 0.3, expr: 'sneaky', face: 0.6 }); }
      const hg = G.handPos(g, 'R'), hb = G.handPos(b, 'R');
      crooks.push(G.draw(b) + sack(hb[0], hb[1] - 10, 0.9, '£') + G.draw(g) + `<g transform="translate(${f(hg[0])} ${f(hg[1])})">` + Pth('M-6,0 L6,0 L10,-110 L-10,-110Z', '#F2C230', 5) + Circ(0, -118, 14, '#F2C230', 5) + '</g>'); }
    // 3. a thief climbs out of an upstairs window with a sack (house 2), a neighbour in her nightcap sees him
    // 3. a thief climbs down a ladder from an upstairs window with a sack (house 2) — feet on the rungs
    { const LX = 2000, top = -700, k = io(win(t, tH - 0.6, tH + 1.0));
      let lad = `<path d="M${LX - 70},${top - 40} L${LX - 110},0 M${LX + 70},${top - 40} L${LX + 30},0" stroke="${INK}" stroke-width="20"/><path d="M${LX - 70},${top - 40} L${LX - 110},0 M${LX + 70},${top - 40} L${LX + 30},0" stroke="#8C6A45" stroke-width="10"/>`;
      for (let y = top; y < -20; y += 85) { const sx = (y - top) / -top * 40; lad += `<path d="M${f(LX - 70 - sx)},${y} L${f(LX + 70 - sx)},${y}" stroke="${INK}" stroke-width="14"/><path d="M${f(LX - 70 - sx)},${y} L${f(LX + 70 - sx)},${y}" stroke="#A07C52" stroke-width="6"/>`; }
      const fy = lerp(top + 85 * 2, -85, k), step = Math.sin(k * 14);
      const p = P({ x: LX - 20 - (fy - top) / -top * 40, y: fy, dir: -1, face: -0.6, expr: 'sneaky', outfit: OUT.crook, legL: { x: -18, y: 150 + 30 * step, bend: 0.2 }, legR: { x: 22, y: 150 - 30 * step, bend: -0.2 } });
      p.armL = G.reach(p, 'L', [LX - 60, fy - 520]); p.handL = 'grip'; p.armR = { x: 40, y: 60 }; p.handR = 'grip'; const hp = G.handPos(p, 'R');
      crooks.push(lad + G.draw(p) + sack(hp[0] + 10, hp[1] - 10, 0.8)); }
    // 4. two thieves roll a barrel out of the warehouse
    { const dd = Math.max(0, t - tW) * 300;
      const a = gait(dd, 'walk', t, { x: 2600 - dd, y: 50, dir: -1, face: -0.6, expr: 'effort', outfit: OUT.crook }), b = gait(dd + 80, 'walk', t, { x: 2850 - dd, y: 60, dir: -1, face: -0.6, expr: 'effort', outfit: Object.assign({}, OUT.crook, { tee: '#5A4A3A', hat: 'beanie', hatCol: '#3A3E47' }) });
      a.armL = G.reach(a, 'L', [2700 - dd, -120]); b.armR = G.reach(b, 'R', [2760 - dd, -120]);
      crooks.push(G.draw(a) + H.barrel(2730 - dd, 40, 0.8) + G.draw(b)); }
    // 5. a woman in a nightcap leans out of a window, horrified, holding a candle
    const wp = P({ x: 1520 + 220, y: -470, s: 0.9, dir: 1, face: 0.6, look: [1, 0.3], expr: 'shocked', outfit: { tee: '#E9E2D0', teeD: '#C9C0AA', gear: false, phones: false, hair: 'long', hairCol: '#8A5A30', hat: 'nightcap' } });
    w += `<defs><clipPath id="hbw"><rect x="${1520 + 110}" y="${f(-1970 * 0.3 - 360)}" width="220" height="270"/></clipPath></defs><g clip-path="url(#hbw)">${G.draw(wp)}</g>`;
    w += crooks.join('');
    const lights = [[700, -950, 700, 0.8], [2200, -950, 700, 0.8], [3900, -950, 700, 0.8], [1250, -300, 500, 0.5], [2700, -400, 500, 0.5]];
    const cam = { cx: lerp(300, 2700, io(u)), cy: lerp(-520, -460, io(u)), z: lerp(0.82, 0.9, u) };
    return { world: w, cam, lights, bg: '#0E1428', dark: 0.5 };
  };

  // ---- the old locks: a joke / the mystery fixer / wards + the right key / the skeleton key / every door opens
  function wardLock(cx, cy, ang, kind, hit) {
    let o = Circ(cx, cy, 330, '#3A3E48', 9) + Circ(cx, cy, 300, '#4A4E58', 0);
    for (let i = 0; i < 6; i++) o += Circ(cx + 300 * Math.cos(i * 1.047 + 0.5), cy + 300 * Math.sin(i * 1.047 + 0.5), 12, '#7C8290', 4);
    const arc = (r, col) => { const a0 = Math.PI / 2 + 0.35, a1 = Math.PI / 2 - 0.35 + Math.PI * 2; const p = (a) => `${f(cx + r * Math.cos(a))},${f(cy + r * Math.sin(a))}`; return `<path d="M${p(a0)} A${r},${r} 0 1 1 ${p(a1)}" stroke="${INK}" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M${p(a0)} A${r},${r} 0 1 1 ${p(a1)}" stroke="${col}" stroke-width="18" fill="none" stroke-linecap="round"/>`; };
    o += arc(120, hit ? '#E0393E' : '#C7CDD4') + arc(205, hit ? '#E0393E' : '#C7CDD4');
    const c = Math.cos(ang), s = Math.sin(ang), Pt = (r, w) => [cx + c * r - s * w, cy + s * r + c * w];
    const seg = (r0, r1, col) => { const a = Pt(r0, -22), b = Pt(r1, -22), cc = Pt(r1, 22), d = Pt(r0, 22); return Pth(`M${f(a[0])},${f(a[1])} L${f(b[0])},${f(b[1])} L${f(cc[0])},${f(cc[1])} L${f(d[0])},${f(d[1])}Z`, col, 6); };
    const col = kind === 'skeleton' ? '#E8C35A' : '#D3D9E0';
    if (kind === 'skeleton') { o += seg(255, 290, col); const a = Pt(30, 0), b = Pt(255, 0); o += `<path d="M${f(a[0])},${f(a[1])} L${f(b[0])},${f(b[1])}" stroke="${INK}" stroke-width="12"/><path d="M${f(a[0])},${f(a[1])} L${f(b[0])},${f(b[1])}" stroke="${col}" stroke-width="4"/>`; }
    else o += seg(30, 95, col) + seg(145, 180, col) + seg(230, 290, col);
    o += Circ(cx, cy, 44, col, 7) + Circ(cx, cy, 14, INK, 0);
    return o;
  }
  SC.warded = (t, T) => {
    const tFix = T.n2b[0], tWards = T.n3[0], tRight = at('n3b', 'right', T), tTrick = T.n4[0], tFile = T.n4b[0], tSkel = T.n4c[0], tSkips = T.n5[0], tAny = T.n5b[0];
    // (a) "locks back then were a joke": Otto shakes an old lock and the shackle pops open by itself; deadpan
    if (t < tWards) {
      let w = workshopSet(t, '#4E3A2A');
      const joke = at('n2', 'joke', T), pop = sp(win(t, joke - 0.15, joke + 0.15), 0.6);
      const p = P({ x: -60, y: 60, s: 1.1, face: t > joke + 0.3 ? 0 : 0.5, expr: t > joke + 0.3 ? 'smug' : 'sneaky', blink: blinkAt(t, 2.4) });
      p.armR = { x: 70 + 6 * Math.sin(t * 30) * (t < joke ? 1 : 0), y: 20, bend: -0.1 }; p.handR = 'grip';
      const hp = G.handPos(p, 'R');
      w += who('guide', p) + oldLock(hp[0] + 30, hp[1] + 40, 1.2, pop);
      if (pop > 0.3 && t < tFix) w += Txt(hp[0] + 140, hp[1] - 150, 'CLICK', 40, '#FFFFFF', `stroke="${INK}" stroke-width="6" paint-order="stroke" opacity="${f(bump(t, joke, joke + 0.9))}"`);
      // "and the man who finally fixed them? You'd never guess his day job."
      if (t > tFix) { const a = sp(win(t, tFix + 0.05, tFix + 0.4), 0.8); w += mysteryCard(420, -560, a, 'THE FIXER'); p.face = 0.5; }
      if (t > T.n2c[0]) { /* Otto scratches his chin, curious */ }
      return { world: w, cam: { cx: lerp(40, 180, io(win(t, tFix, tFix + 0.5))), cy: -380, z: 1.2 }, lights: [[300, -1100, 900, 0.8], [0, -400, 600, 0.5]], bg: '#1A1410', dark: 0.45 };
    }
    // (b–d) the lock end-on: wards + the right key sweeps round; the file; the skeleton key sweeps through every wall
    if (t < tAny - 0.1) {
      let w = R(-2000, -1200, 4000, 2400, '#2C3240', 0);
      const cx = -60, cy = -40;
      if (t >= tTrick && t < tSkips) {   // deep review 2026-11-29 ("put Gus/Otto INSIDE the explanation"): Otto files a big key down at his bench
        let w = workshopSet(t, '#4E3A2A');
        const u = win(t, tFile, tSkel - 0.1), cut = clamp01(u * 1.1), KX = 170, KY = TOP - 70, ks = 0.55;
        const filing = t > tFile - 0.1 && t < tSkel - 0.1;
        const p = P({ x: -80, y: 60, s: 1.1, face: 0.35, look: [0.6, 0.5], lean: 0.08, expr: t < tFile ? 'sneaky' : t < tSkel ? 'determined' : 'smug', blink: blinkAt(t, 2.3) });
        const h = lerp(0, 170, cut), bit = `M-160,-40 L140,-40 L140,240 L-160,240Z` + (h > 1 ? ` M-160,40 L100,40 L100,${f(40 + h)} L-160,${f(40 + h)}Z` : '');
        // the key is clamped in a vice by its bow (right), bit toward Otto (mirrored)
        const key = `<g transform="translate(${KX} ${KY}) scale(${-ks} ${ks})">` + R(-700, -40, 560, 80, '#E8C35A', 7, 14) + Circ(-760, 0, 90, '#E8C35A', 8) + Circ(-790, 0, 30, '#4E3A2A', 6) + `<path d="${bit}" fill="#E8C35A" fill-rule="evenodd" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` + '</g>';
        const VX = KX + ks * 760;
        const vice = R(VX - 70, KY - 70, 140, 140, '#6B7280', 7, 8) + R(VX - 90, TOP - 20, 180, 30, '#4B5160', 6, 4) + R(VX - 12, KY - 120, 24, 60, '#4B5160', 5, 4);
        const fx = KX + ks * (10 + 100 * Math.sin(t * 22) * (filing ? 1 : 0)), fy = KY + ks * (60 + cut * 150);
        if (filing) { p.armR = G.reach(p, 'R', [fx - ks * 230, fy + 6]); p.armL = G.reach(p, 'L', [fx + ks * 200, fy - 6]); p.handR = p.handL = 'grip'; }
        else { p.armR = G.reach(p, 'R', [KX - ks * 120, KY + 40]); p.handR = 'grip'; p.armL = { x: -40, y: 90 }; }
        w += vice + key + who('guide', p);
        if (filing) { w += `<g transform="translate(${f(fx)} ${f(fy)}) rotate(6) scale(${ks})">` + R(-100, -18, 360, 36, '#7C8290', 6, 6) + R(-300, -24, 200, 48, '#6B4423', 6, 10) + '</g>';
          for (let i = 0; i < 6; i++) { const a = hash(Math.floor(t * 30) + i) * Math.PI - Math.PI; w += `<path d="M${f(fx + 20)},${f(fy)} l${f(Math.cos(a) * 60)},${f(Math.sin(a) * 60)}" stroke="#FFD27A" stroke-width="5" stroke-linecap="round"/>`; } }
        if (G.drawHands) w += G.drawHands(p);
        if (t < tFile) w += Txt(150, -760, 'THE TRICK', 90, '#FFD21F', `stroke="${INK}" stroke-width="10" paint-order="stroke" opacity="${f(win(t, tTrick, tTrick + 0.2))}"`);
        w += label('SKELETON KEY', KX + 120, KY - 330, win(t, tSkel - 0.1, tSkel + 0.2), { size: 56, color: '#B8860B', dot: [KX, KY + 30] });
        return { world: w, cam: { cx: lerp(160, 220, win(t, tTrick, tSkips)), cy: -290, z: lerp(1.25, 1.4, io(win(t, tTrick, tSkips))) }, lights: [[KX, KY - 300, 800, 0.85], [-80, -700, 700, 0.6]], bg: '#1A1410', dark: 0.35, part: 'file' };
      }
      let kind = 'right', ang = Math.PI / 2;
      if (t < tTrick) ang = Math.PI / 2 - Math.PI * 2 * io(win(t, tRight, tRight + 1.4));
      else { kind = 'skeleton'; ang = Math.PI / 2 - Math.PI * 2 * io(win(t, tSkips + 0.2, tSkips + 1.3)); }
      w += wardLock(cx, cy, ang, kind, false);
      const PORT = typeof window !== 'undefined' && window.CLIP;   // 9:16 clips: labels above/below the lock so the lock can fill the frame
      w += label('WARDS', PORT ? cx + 190 : cx + 560, PORT ? cy - 400 : cy - 260, win(t, at('n3', 'wards', T) - 0.1, at('n3', 'wards', T) + 0.15), { size: PORT ? 64 : 56, dot: [cx + 145, cy - 160] });
      w += label(kind === 'skeleton' ? 'SKELETON KEY' : 'THE RIGHT KEY', PORT ? cx - 210 : cx - 520, PORT ? cy - 400 : cy + 300, win(t, kind === 'skeleton' ? tSkips : tRight - 0.1, (kind === 'skeleton' ? tSkips : tRight) + 0.2), { size: 48, color: kind === 'skeleton' ? '#B8860B' : '#1E9E57' });
      const bolt = kind === 'skeleton' ? io(win(t, tSkips + 1.2, tSkips + 1.5)) : io(win(t, tRight + 1.3, tRight + 1.6));
      w += PORT ? R(cx + 250 - 80 * (1 - bolt), cy + 120, 120, 60, '#9AA3AD', 7, 8) : R(cx + 340 - 120 * (1 - bolt), cy + 120, 300, 70, '#9AA3AD', 7, 8);
      return { world: w, cam: { cx: cx + 60, cy: cy + 40, z: 1.12 }, lights: [[cx, cy, 900, 0.7]], bg: '#2C3240', dark: 0.2, part: 'lock' };
    }
    // (e) "and almost every door on the street opens": Otto strolls past; each door swings open as he passes
    const u = t - (tAny - 0.1);
    let w = `<rect x="-3000" y="-3000" width="12000" height="3000" fill="#0E1428"/>`;
    const x = 200 + u * 950;   // faster stroll so 3–4 doors pop open during the line (fresh-eyes review 2026-11-29: "no doors visibly open")
    let pops = '';
    STREET.forEach(([k, bx], i) => {
      const dx = k === 'shop' ? bx + 570 : k === 'ware' ? bx + 440 : bx + 350, op = sp(win(x, dx - 420, dx - 220), 0.7);
      w += building(k, bx, i, null, op);
      const tp = win(x, dx - 430, dx - 130);   // "click!" pops over each door as it opens
      if (tp > 0 && tp < 1) pops += `<g opacity="${f(1 - tp)}" transform="translate(${dx} ${f(-820 - 80 * tp)}) scale(${f(0.7 + 0.5 * tp)})">` + Txt(0, 0, 'click!', 90, '#FFD21F', `stroke="${INK}" stroke-width="14" paint-order="stroke"`) + '</g>';
    });
    w += streetGround(-600, 5600) + streetLamp(700, t) + streetLamp(2200, t);
    const g = gait(u * 950, 'walk', t, { x, y: 60, dir: 1, face: 0.5, expr: 'confident', armR: { x: 60, y: 60, bend: -0.1 }, handR: 'fist', blink: blinkAt(t, 2.0) });
    const hp = G.handPos(g, 'R');
    w += who('guide', g) + `<g transform="translate(${f(hp[0])} ${f(hp[1])}) rotate(-40)">` + Circ(0, 0, 18, '#E8C35A', 5) + R(14, -5, 70, 10, '#E8C35A', 4) + R(76, -5, 10, 22, '#E8C35A', 3) + '</g>';
    w += pops;
    return { world: w, cam: { cx: x + 120, cy: -560, z: 0.8 }, lights: [[x + 100, -600, 800, 0.5, '#9DB4FF'], [700, -950, 700, 0.8], [2200, -950, 700, 0.8]], bg: '#0E1428', dark: 0.5 };
  };

  // ---- scared: a man in a nightcap barricades his door; the calendar runs 1671 → 1784; "so who finally fixed it?"
  SC.scared = (t, T) => {
    const tYears = T.n6b[0], tWho = T.n7[0];
    let w = stoneWall(-2400, 2400, -1600, 0, '#4A4050', '#3C3442', 160, 64);
    w += R(-2400, 0, 4800, 700, '#4A3424', 0) + `<path d="M-2400,2 L2400,2" stroke="${INK}" stroke-width="8"/>`;
    w += R(300, -540, 270, 540, '#5E3C1E', 7, 4) + Circ(520, -270, 11, '#C7A45A', 5);   // door ≈ 2.1 m
    const chair = io(win(t, T.n6[0] + 0.2, T.n6[0] + 0.7));
    w += `<g transform="translate(${f(lerp(-200, 470, chair))} 0) rotate(${f(lerp(0, 18, chair))})">` + R(-50, -115, 16, 115, '#6E4A2A', 5) + R(34, -115, 16, 115, '#6E4A2A', 5) + R(-60, -125, 120, 22, '#8C6A45', 5) + R(-50, -320, 16, 200, '#6E4A2A', 5) + '</g>';
    [0, 1, 2].forEach((i) => { const a = sp(win(t, tYears + 0.4 + i * 0.6, tYears + 0.6 + i * 0.6), 0.8); if (a > 0) w += `<g transform="translate(435 ${-430 + i * 160}) rotate(${-12 + i * 10}) scale(${f(a)})">` + R(-190, -22, 380, 44, '#9C7448', 6, 4) + '</g>'; });
    const yr = Math.round(lerp(1671, 1784, io(win(t, tYears + 0.2, tWho - 0.2))));
    w += calendar(-520, -720, yr);
    const shrug = io(win(t, tWho, tWho + 0.3));
    const p = P({ x: -60, y: 60, s: 1, face: lerp(0.6, 0, shrug), expr: shrug > 0.5 ? 'annoyed' : 'worried', bob: noise(t * 25, 3) * 3 * (1 - shrug), armR: { x: 40, y: 50, bend: -0.1 }, handR: 'grip', armL: { x: -30, y: 90 }, blink: blinkAt(t, 1.7), outfit: OUT.citizen });
    if (t > tYears && t < tWho) { p.face = 0.8; p.look = [1, 0]; }
    if (shrug > 0) { p.armR = { x: lerp(40, 90, shrug), y: lerp(50, -10, shrug), bend: -0.1 }; p.armL = { x: lerp(-30, -90, shrug), y: lerp(90, -10, shrug), bend: 0.1 }; p.handR = p.handL = 'open'; }
    w += G.draw(p);
    const hp = G.handPos(p, 'R');
    if (shrug < 0.5) w += R(hp[0] - 10, hp[1] - 60, 20, 60, '#EDE6D6', 4, 4) + Pth(`M${f(hp[0] - 8)},${f(hp[1] - 60)} Q${f(hp[0] - 10)},${f(hp[1] - 86)} ${f(hp[0])},${f(hp[1] - 104)} Q${f(hp[0] + 10)},${f(hp[1] - 86)} ${f(hp[0] + 8)},${f(hp[1] - 60)}Z`, '#FFB347', 4);
    if (shrug > 0) w += Txt(-60, -560, '?', 130, '#FFD21F', `stroke="${INK}" stroke-width="8" paint-order="stroke" opacity="${f(shrug)}"`);
    return { world: w, cam: { cx: lerp(80, -40, win(t, T.n6[0], tWho)), cy: -380, z: lerp(1.05, 1.2, io(win(t, T.n6[0], T.n7[1]))) }, lights: [[hp[0], hp[1] - 80, 600, shrug < 0.5 ? 0.9 : 0.4], [-520, -700, 400, 0.3]], bg: '#141018', dark: 0.6 };
  };

  // ---- Bramah's workshop: the toilet, the patent, then he turns to the lock
  SC.workshop = (t, T) => {
    const tFame = T.b2[0], tToilet = at('b2b', 'toilet', T), tSer = T.b3[0], tPat = at('b3b', 'patented', T), tLockT = T.b4[0];
    let w = workshopSet(t);
    const pull = bump(t, tToilet - 0.2, tToilet + 0.5), flush = win(t, tToilet, tToilet + 1.8);
    w += toilet(720, flush, pull);
    w += oldLock(-500, TOP - 60, 0.9);
    let p = P({ x: 300, y: 60, s: 1.05, dir: -1, face: -0.3, expr: 'confident', blink: blinkAt(t, 2.5), outfit: OUT.bramah });
    if (t < tFame) { const turn = io(win(t, T.b1[0], T.b1[0] + 0.4)); p.face = lerp(-0.6, 0.1, turn); }
    else if (t < tToilet - 0.3) { p.face = 0; p.expr = 'proud'; p.armR = { x: 40, y: -40, bend: 0 }; p.handR = 'point'; p.dir = 1; }   // "his big claim to fame?" — chest out
    else if (t < tLockT) { p.dir = 1; p.x = 560; p.face = 0.4; p.expr = 'proud'; p.armR = G.reach(p, 'R', [780, -322 + 30 * pull]); p.handR = 'grip'; }
    else { const u = io(win(t, tLockT, tLockT + 0.6)); p.dir = -1; p.x = lerp(560, -260, u); p.face = -0.5; p.expr = 'determined';
      if (u > 0 && u < 1) Object.assign(p, gait((1 - u) * 820, 'walk', t, { x: p.x, dir: -1, face: -0.5, expr: 'determined', outfit: OUT.bramah }));
      else if (u >= 1) { p.lean = 0.15; p.armR = G.reach(p, 'R', [-470, TOP - 60]); p.armL = G.reach(p, 'L', [-530, TOP - 50]); p.handR = p.handL = 'grip'; } }
    w += who('bramah', p);
    const la = win(t, T.b1[0] + 0.3, T.b1[0] + 0.6) * (1 - win(t, tFame + 0.4, tFame + 0.7));
    w += label('JOSEPH BRAMAH', 300, -700, la, { size: 50 }) + label('cabinet-maker', 300, -610, la * win(t, at('b1', 'cabinet', T), at('b1', 'cabinet', T) + 0.3), { size: 34 });
    // Otto peeks in from the right: deadpan stare on "Seriously."
    const pk = io(win(t, tToilet + 0.2, tToilet + 0.6)) * (1 - io(win(t, tPat + 0.3, tPat + 0.7)));
    if (pk > 0) w += who('guide', P({ x: lerp(1500, 1080, pk), y: 60, dir: -1, face: lerp(-0.6, 0, io(win(t, tSer - 0.2, tSer + 0.1))), expr: t > tSer - 0.2 ? 'unimpressed' : 'surprised', blink: 0 }));
    const pa = sp(win(t, tPat - 0.15, tPat + 0.35), 0.8) * (1 - win(t, tLockT - 0.2, tLockT));
    if (pa > 0) w += `<g transform="translate(150 -620) scale(${f(pa)}) rotate(-4)">` + R(-300, -200, 600, 400, '#F1E6C8', 8, 10) + Txt(0, -110, 'PATENT', 70, '#5E3C1E') + Txt(0, -30, 'WATER CLOSET', 44, '#5E3C1E') + Txt(0, 60, '1778', 80, '#B0262B') + Circ(200, 130, 56, '#B0262B', 6) + Txt(200, 148, 'J.B.', 38, '#F1E6C8') + '</g>';
    let cam = { cx: 300, cy: -380, z: 1.2 };
    if (t > tFame) cam = { cx: lerp(380, 620, io(win(t, tFame, tToilet))), cy: -380, z: lerp(1.1, 1.0, io(win(t, tFame, tToilet))) };
    if (t > tToilet + 0.2) cam = { cx: lerp(620, 860, io(win(t, tToilet + 0.2, tSer))), cy: -380, z: 0.95 };
    if (t > tSer - 0.2 && t < tPat - 0.2) cam = { cx: 1080, cy: -360, z: 1.7 };   // Otto's deadpan close-up
    if (t > tPat - 0.2) cam = { cx: 200, cy: -460, z: 0.95 };
    if (t > tLockT) cam = { cx: lerp(200, -380, io(win(t, tLockT, tLockT + 0.8))), cy: -360, z: lerp(0.95, 1.3, io(win(t, tLockT, T.b4[1]))) };
    return { world: w, cam, lights: [[300, -1050, 1000, 0.85], [-300, -300, 700, 0.5], [-1310, -730, 400, 0.4, '#9DB4FF']], bg: '#1A1410', dark: 0.5 };
  };

  // ---- the Bramah lock idea, as a simple model: the key pushes sliders down; every notch must meet the line
  SC.bramahModel = (t, T) => {
    const tPush = at('b5', 'pushes', T), tExact = at('b5b', 'exactly', T), tWrong = T.b6[0], tNo = at('b6b', 'nothing', T), tAll = T.b5b[1] - 0.1;
    let w = R(-2000, -1200, 4000, 2400, '#2A2E3A', 0);
    for (let i = 0; i < 30; i++) w += `<path d="M${-2000 + i * 140},-1200 L${-2000 + i * 140},1200" stroke="#323748" stroke-width="3"/>`;
    const N = 6, X0 = -500, DX = 200, GATE = 40, need = [120, 60, 170, 90, 140, 40];
    const wrong = t > tWrong - 0.1, keyD = wrong ? [120, 60, 230, 90, 80, 40] : need;
    const k = wrong ? io(win(t, tWrong, tWrong + 0.8)) : io(win(t, tPush, tExact + 0.3));
    const tube = lerp(-980, -500, k), downs = keyD.map((d) => Math.max(0, tube + 500 + d)), done = k > 0.98;
    const allOK = done && downs.every((d, i) => Math.abs(d - need[i]) < 4), turnOK = allOK && t > tAll;
    const tr = turnOK ? io(win(t, tAll, tAll + 0.5)) : (wrong && t > tNo ? 0.05 * Math.sin((t - tNo) * 40) * Math.exp(-(t - tNo) * 2) : 0);
    w += `<g transform="rotate(${f(tr * 18)} 0 ${GATE})">` + R(-640, -460, 1280, 820, '#C49A5B', 9, 30) + `<path d="M-640,${GATE} L640,${GATE}" stroke="#FFD21F" stroke-width="16" stroke-dasharray="40 18"/>`;
    for (let i = 0; i < N; i++) {
      const x = X0 + i * DX, down = downs[i], notchY = GATE - need[i] + down, ok = Math.abs(notchY - GATE) < 4;
      let sp_ = `M${x},300`; for (let j = 0; j < 8; j++) sp_ += ` L${x + (j % 2 ? 30 : -30)},${f(lerp(300, 120 + down, (j + 1) / 8))}`;
      w += `<path d="${sp_}" stroke="${INK}" stroke-width="9" fill="none"/><path d="${sp_}" stroke="#9AA3AD" stroke-width="4" fill="none"/>`;
      w += R(x - 34, -360 + down, 68, 480, done ? (ok ? '#1E9E57' : '#E0393E') : '#D3D9E0', 7, 8) + R(x - 40, notchY - 18, 80, 36, '#3A2A1A', 0);
      if (done && !ok) w += Txt(x + 70, notchY + 18, '✕', 56, '#E0393E', `stroke="${INK}" stroke-width="5" paint-order="stroke"`);
    }
    w += '</g>' + R(-640, tube - 120, 1280, 120, '#D3D9E0', 8, 20);
    for (let i = 0; i < N; i++) w += R(X0 + i * DX - 22, tube, 44, 140 + keyD[i], '#D3D9E0', 6, 6);
    const PORT = typeof window !== 'undefined' && window.CLIP;   // 9:16 clips: the model fills the width, labels above/below it (deep review)
    w += label('SLIDERS', PORT ? -330 : 820, PORT ? -580 : -300, win(t, at('b5', 'sliders', T) - 0.1, at('b5', 'sliders', T) + 0.2), { size: PORT ? 56 : 48, dot: PORT ? [X0 + DX, -360] : [X0 + 5 * DX + 34, -200] });
    w += label('THE LINE', PORT ? 330 : 830, PORT ? -580 : GATE, win(t, tExact - 0.1, tExact + 0.2), { size: PORT ? 56 : 48, color: '#B8860B', dot: PORT ? [560, GATE] : [640, GATE] });
    if (turnOK && !wrong) w += label('TURNS!', 0, -720, win(t, tAll + 0.2, tAll + 0.4), { size: 64, color: '#1E9E57' });
    if (wrong && t > tNo) w += label('NOTHING TURNS', 0, -720, win(t, tNo, tNo + 0.2), { size: 60, color: '#E0393E' });
    if (wrong && t > T.b6[0] + 0.9 && t < tNo) w += label('TOO FAR', PORT ? -300 : -100, PORT ? 450 : 560, 1, { size: 44, color: '#E0393E' }) + label('NOT FAR ENOUGH', PORT ? 260 : 400, PORT ? 450 : 560, 1, { size: 44, color: '#E0393E' });
    return { world: w, cam: { cx: 80, cy: -140, z: lerp(0.76, 0.82, win(t, T.b5[0], T.b6b[1])) }, lights: [[0, -200, 1300, 0.8]], bg: '#2A2E3A', dark: 0.2 };
  };

  // ---- the shop-window challenge, then inside: thieves try, locksmiths try, Otto tries for years (seasons pass)
  function challengeLock(x, y, s, glow) {
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">` + (glow ? Circ(0, 0, 150, '#FFE28A', 0, `opacity="${f(0.35 * glow)}"`) : '') + `<path d="M-60,-40 Q-60,-150 0,-150 Q60,-150 60,-40" stroke="${INK}" stroke-width="30" fill="none"/><path d="M-60,-40 Q-60,-150 0,-150 Q60,-150 60,-40" stroke="#C7CDD4" stroke-width="16" fill="none"/>` +
      Circ(0, 20, 95, '#D8AD4F', 8) + Circ(0, 20, 30, '#8C6A3A', 6) + Circ(0, 20, 12, INK, 0) + '</g>';
  }
  function shopFront(t, glow, priceTag, stamp = 0) {   // Georgian shop front: ≈ 4 storeys of town house above, big window at street level
    let o = R(-2400, -3000, 4800, 3000, '#0E1428', 0) + stoneWall(-2400, -1000, -2600, 0, '#3A3E4E', '#2B2E3B') + stoneWall(1000, 2400, -2600, 0, '#3A3E4E', '#2B2E3B');
    o += R(-1000, -2600, 2000, 2600, '#5A4A44', 8);
    for (const yy of [-2400, -1800]) for (const xx of [-800, -200, 400]) o += R(xx, yy, 260, 360, '#2A3050', 6);
    o += R(-1000, -1150, 2000, 1150, '#2F4A3E', 8) + R(-940, -1120, 1880, 150, '#1E3A30', 6) + Txt(0, -1020, 'J. BRAMAH · LOCKS', 84, '#E8C35A');
    o += R(-900, -880, 1000, 640, '#F2C46A', 8) + `<path d="M-400,-880 L-400,-240 M-900,-560 L100,-560" stroke="${INK}" stroke-width="12"/>` + R(-920, -260, 1040, 60, '#5E3C1E', 7);
    o += R(300, -560, 280, 560, '#5E3C1E', 8, 6) + Circ(530, -280, 12, '#C7A45A', 5);   // door ≈ 2.2 m
    o += R(-2400, 0, 4800, 800, '#2B2A30', 0) + `<path d="M-2400,2 L2400,2" stroke="${INK}" stroke-width="8"/>`;
    o += Pth('M-760,-270 Q-640,-330 -520,-270Z', '#7C2CB5', 6) + challengeLock(-640, -330, 0.75, glow);
    o += `<g transform="translate(-160 -480) rotate(${f(3 + 4 * stamp)}) scale(${f(1 + 0.35 * stamp)})">` + R(-170, -130, 340, 260, '#F4F1EA', 7, 6) + Txt(0, -60, '200', 80, '#B0262B') + Txt(0, 0, 'GUINEAS', 46, INK) + Txt(0, 50, 'to whoever can', 26, INK) + Txt(0, 88, 'PICK THIS LOCK', 32, INK) + '</g>';
    if (priceTag) o += `<g transform="translate(-520 -300) rotate(${f(8 * Math.sin(t * 3))} 0 -40)"><path d="M0,-40 L0,0" stroke="${INK}" stroke-width="4"/>` + R(-80, 0, 160, 90, '#F4F1EA', 6, 8) + Txt(0, 62, '£££', 54, '#B0262B') + '</g>';
    return o;
  }
  SC.shop = (t, T) => {
    const tIn = T.s3[0] - 0.1, tSmith = T.s3b[0], tOur = T.s3c[0], tYears = T.s3d[0], tWho = T.s5[0];
    if (t < tIn) {
      // deep review 2026-11-29: the zoomed sign sat still for ~4 s → the "200" stamps in, passers-by stop and point, and the
      // camera pans from the sign to the lock on "…whoever could pick it"
      const t2 = T.s2[0], t2b = T.s2b[0], t2c = T.s2c[0];
      const stamp = t > t2 - 0.1 ? Math.max(0, 1 - sp(win(t, t2 - 0.1, t2 + 0.35), 0.55)) * (t < t2 + 0.6 ? 1 : 0) : 0;
      let w = shopFront(t, bump(t, T.s1[0] + 0.3, T.s1[0] + 1.3) + bump(t, t2c, tIn), false, stamp);
      const p = P({ x: 760, y: 60, s: 1.0, dir: -1, face: -0.3, expr: 'confident', armR: { x: -110, y: 20, bend: 0 }, handR: 'point', blink: blinkAt(t, 2.3), outfit: OUT.bramah });
      w += G.draw(p);
      // two passers-by walk up to the window and stare; one points at the sign
      [[OUT.citizen, 120, t2 - 1.7, 1.0, 'shocked']].forEach(([out, x1, t0, sc, ex], i) => {
        const u = io(win(t, t0, t0 + 0.9)); if (u <= 0) return;
        const x = lerp(x1 + 700, x1, u);
        let q = u < 1 ? gait((1 - u) * 700, 'walk', t, { x, y: 70, s: sc, dir: -1, face: -0.5, expr: 'neutral', outfit: out }) : P({ x, y: 70, s: sc, dir: -1, face: -0.4, look: [-1, -0.4], expr: ex, outfit: out, blink: blinkAt(t, 2.1 + i) });
        if (u >= 1 && i === 0) { q.armR = G.reach(q, 'R', [-60, -470]); q.handR = 'point'; }
        w += G.draw(q); });
      const z0 = lerp(0.82, 1.12, io(win(t, T.s1[0], t2)));   // slow push-in while the challenge is set up
      let cam = { cx: lerp(-60, -160, win(t, T.s1[0], t2)), cy: lerp(-560, -500, win(t, T.s1[0], t2)), z: z0 };
      if (t > t2 - 0.2) { const zi = io(win(t, t2 - 0.2, t2 + 0.4)), pan = io(win(t, t2c - 0.1, t2c + 0.7));
        cam = { cx: lerp(-160, -560, pan), cy: lerp(lerp(-500, -470, zi), -380, pan), z: lerp(z0, 2.2, zi) + 0.15 * win(t, t2 + 0.4, t2c) }; }
      return { world: w, cam, lights: [[-400, -560, 900, 0.9], [700, -1200, 500, 0.3, '#9DB4FF']], bg: '#0E1428', dark: 0.55 };
    }
    // inside the shop: the lock clamped on the counter; window behind with the seasons; calendar on the wall
    const years = win(t, tYears - 0.2, T.s4b[1]);
    const season = Math.floor(years * 14) % 4;
    let w = workshopSet(t, '#5E4632');
    const sky = ['#6FA8DC', '#D08C4A', '#C9D3E0', '#9CCB7A'][season];
    w += R(-1080, -900, 380, 330, sky, 8);
    if (season === 2) for (let i = 0; i < 12; i++) w += Circ(-1080 + hash(i + Math.floor(t * 6)) * 380, -900 + ((hash(i * 3) * 330 + t * 160) % 330), 7, '#FFFFFF', 0);
    if (season === 1) for (let i = 0; i < 6; i++) w += Circ(-1080 + hash(i * 5) * 380, -900 + ((hash(i * 7) * 330 + t * 120) % 330), 10, '#B0472A', 3);
    w += `<path d="M-890,-900 L-890,-570 M-1080,-735 L-700,-735" stroke="${INK}" stroke-width="12"/>`;
    w += calendar(-420, -760, Math.round(lerp(1790, 1850, io(years))));
    w += R(-330, TOP - 70, 90, 70, '#5A5F6B', 6) + challengeLock(-285, TOP - 120, 0.6, 0);   // vice + lock on the counter
    w += `<g transform="translate(80 -560) rotate(-3)">` + R(-130, -80, 260, 150, '#F4F1EA', 6, 6) + Txt(0, -20, '200', 56, '#B0262B') + Txt(0, 36, 'GUINEAS', 34, INK) + '</g>';
    const web = win(t, tYears, T.s4b[1]);
    if (web > 0) w += `<g opacity="${f(web)}" stroke="#C9CED6" stroke-width="3" fill="none"><path d="M-900,${TOP} l90,0 M-900,${TOP} l0,90 M-900,${TOP} l75,75 M-870,${TOP} q15,25 0,32 M-840,${TOP} q30,40 0,64"/></g>`;
    // the challenger, standing at the counter (real height: the counter is at his waist)
    let who_ = 'crook', expr = 'determined';
    if (t >= tSmith && t < tOur) { who_ = 'locksmith'; expr = t > tOur - 0.4 ? 'worried' : 'effort'; }
    if (t >= tOur) { who_ = 'guide'; expr = years < 0.3 ? 'maxEffort' : years < 0.7 ? 'strain' : 'annoyed'; }
    if (who_ === 'crook' && t > tSmith - 0.4) expr = 'annoyed';
    const p = P({ x: -470, y: 60, face: 0.6, crouch: 0.12, lean: 0.12, expr, bob: noise(t * 10, 4) * 2, blink: blinkAt(t, 2.4) });
    p.armR = G.reach(p, 'R', [-285 + 6 * Math.sin(t * 9), TOP - 100 + 4 * Math.cos(t * 11)]); p.handR = 'grip';
    p.armL = G.reach(p, 'L', [-310, TOP - 80]); p.handL = 'grip';
    if (who_ === 'guide' && years > 0.75 && t < tWho) { p.crouch = 0.25; p.lean = 0.3; p.headTilt = 0.15; p.expr = 'annoyed'; }   // exhausted, head drooping
    if (who_ === 'guide' && t > tWho) { const k = io(win(t, tWho, tWho + 0.3)); p.face = lerp(0.6, 0, k); p.look = [0, 0]; p.lean = lerp(0.3, 0, k); p.crouch = 0; p.headTilt = 0; p.expr = 'unimpressed'; p.armR = { x: 30, y: 100 }; p.armL = { x: -30, y: 100 }; p.handR = p.handL = 'open'; }
    w += who(who_, p);
    if (t > T.s4[0]) w += who('buddy', P({ x: 300, y: 80, s: 0.95, dir: -1, face: -0.2, expr: 'deadpan', blink: 1, sit: 1, legL: { x: -90, y: 140, rot: -0.5 }, legR: { x: -50, y: 140, rot: -0.5 }, lean: -0.2 })) + zzz(330, -330, t);
    const cam = t < tOur ? { cx: -420, cy: -360, z: 1.35 } : { cx: lerp(-480, -500, win(t, tOur, T.s5[1])), cy: lerp(-400, -380, win(t, tOur, T.s5[1])), z: lerp(1.3, 0.95, io(win(t, tYears, T.s4[0]))) + (t > tWho ? 0.6 * io(win(t, tWho, tWho + 0.6)) : 0) };
    return { world: w, cam, lights: [[300, -1050, 900, 0.8], [-285, -330, 500, 0.6], [-890, -735, 420, 0.6, season === 0 ? '#FFE2A0' : '#9DB4FF']], bg: '#1A1410', dark: 0.45 };
  };

  // ---- the dockyard raid → Chubb's detector lock jams and shows a red flag
  SC.dockyard = (t, T) => {
    const tRaid = T.w1b[0], tChubb = at('w1b', 'jeremiah', T), tJam = at('w1b', 'jams', T), tShows = T.w1c[0];
    if (t < tRaid) {   // "other inventors joined in": three locks slam in
      let w = R(-2000, -1200, 4000, 2400, '#1C2030', 0);
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + t * 0.2; w += `<path d="M0,-200 L${f(Math.cos(a) * 3000)},${f(-200 + Math.sin(a) * 3000)}" stroke="#242A3E" stroke-width="80"/>`; }
      [[-600, 'lever'], [0, 'bramah'], [600, 'chubb']].forEach(([x, k], i) => { const a = sp(win(t, T.w1[0] + i * 0.3, T.w1[0] + i * 0.3 + 0.4), 0.7); if (a > 0) w += `<g transform="translate(${x} -200) scale(${f(a)})">` + (k === 'bramah' ? challengeLock(0, 0, 1.2, 0) : oldLock(0, 60, 1.6)) + '</g>'; });
      return { world: w, cam: { cx: 0, cy: -180, z: 1.0 }, lights: [[0, -200, 1200, 0.7]], bg: '#1C2030', dark: 0.3 };
    }
    if (t < tChubb - 0.1) {   // night dockyard: thieves with fake keys walk out of the stores with loot
      let w = R(-3000, -3000, 6000, 3000, '#0E1428', 0);
      for (let i = 0; i < 4; i++) { const x = -2300 + i * 500; w += `<path d="M${x},-200 L${x},-2000 M${x - 200},-1600 L${x + 200},-1600 M${x - 150},-1200 L${x + 150},-1200" stroke="${INK}" stroke-width="14"/><path d="M${x},-200 L${x},-2000" stroke="#4A3A2A" stroke-width="7"/>` + Pth(`M${x - 360},-200 L${x + 360},-200 L${x + 260},-20 L${x - 260},-20Z`, '#3A2A1E', 7); }
      w += R(-3000, -20, 2400, 900, '#16233A', 0);
      w += R(-500, -1500, 2400, 1500, '#5A5048', 8) + Pth('M-560,-1500 L700,-1850 L1960,-1500Z', '#3E3430', 8) + R(-200, -1400, 1200, 130, '#2A2A30', 6) + Txt(400, -1310, 'NAVY DOCKYARD STORES', 64, '#E8C35A');
      const open = io(win(t, tRaid + 0.2, tRaid + 0.6));
      w += R(400, -700, 420, 700, '#1A140E', 7) + Pth(`M400,-700 L${f(400 + 420 * (1 - 0.85 * open))},${f(-700 - 40 * open)} L${f(400 + 420 * (1 - 0.85 * open))},${f(40 * open)} L400,0Z`, '#5E3C1E', 7);
      w += R(-600, 0, 3600, 800, '#2B2A30', 0) + `<path d="M-600,2 L3000,2" stroke="${INK}" stroke-width="8"/>`;
      const u = Math.max(0, t - tRaid - 0.5);
      const p1 = gait(u * 300, 'sneak', t, { x: 560 - u * 300, y: 60, dir: -1, face: -0.7, look: [-1, 0], outfit: OUT.crook });
      const p2 = gait(u * 300 + 60, 'sneak', t, { x: 820 - u * 300, y: 70, dir: -1, face: -0.7, look: [-1, 0], expr: 'confident', outfit: Object.assign({}, OUT.crook, { tee: '#5A4A3A', hat: 'beanie', hatCol: '#3A3E47' }) });
      const h1 = G.handPos(p1, 'R');
      w += G.draw(p2) + H.barrel(G.handPos(p2, 'R')[0], G.handPos(p2, 'R')[1] + 60, 0.45) + G.draw(p1) + `<g transform="translate(${f(h1[0])} ${f(h1[1])}) rotate(-40)">` + Circ(0, 0, 16, '#9AA3AD', 5) + R(12, -5, 60, 10, '#9AA3AD', 4) + '</g>';
      w += label('FAKE KEYS', h1[0] - 40, h1[1] - 280, win(t, at('w1b', 'fake', T) - 0.1, at('w1b', 'fake', T) + 0.2), { size: 44, color: '#E0393E', dot: [h1[0], h1[1]] });
      return { world: w, cam: { cx: 420 - u * 100, cy: -520, z: 0.95 }, lights: [[600, -350, 700, 0.8], [-1200, -1600, 900, 0.2, '#9DB4FF']], bg: '#0E1428', dark: 0.55 };
    }
    // Chubb + his detector lock on the bench: the crook tries to pick it → it jams, a red flag pops up — caught
    let w = workshopSet(t, '#4E4A52');
    const jam = t > tJam, flag = sp(win(t, tShows + 0.4, tShows + 0.8), 0.8);
    w += R(-180, TOP - 200, 220, 200, '#C7A45A', 8, 16) + Circ(-70, TOP - 110, 26, INK, 0) + Pth(`M-80,${TOP - 110} L-60,${TOP - 110} L-52,${TOP - 60} L-88,${TOP - 60}Z`, INK, 0);
    if (flag > 0) w += `<g transform="translate(60 ${TOP - 200}) scale(${f(flag)})"><path d="M0,0 L0,-200" stroke="${INK}" stroke-width="10"/>` + Pth('M0,-200 L180,-170 L0,-130Z', '#E0393E', 6) + Txt(80, -240, 'TAMPERED', 44, '#E0393E', `stroke="${INK}" stroke-width="6" paint-order="stroke"`) + '</g>';
    const cp = P({ x: -330, y: 60, face: 0.6, crouch: 0.1, lean: 0.15, expr: jam ? (flag > 0.5 ? 'shocked' : 'effort') : 'determined', bob: jam && flag < 0.5 ? noise(t * 30, 2) * 3 : 0, outfit: OUT.crook });
    cp.armR = G.reach(cp, 'R', [-80 + (jam ? 0 : 5 * Math.sin(t * 12)), TOP - 105]); cp.handR = 'grip';
    if (flag > 0.5) { cp.lean = -0.1; cp.face = 0; cp.armR = { x: 70, y: -50 }; cp.armL = { x: -70, y: -50 }; cp.handR = cp.handL = 'open'; }
    w += G.draw(cp);
    const ch = P({ x: 460, y: 60, s: 1.02, dir: -1, face: -0.4, expr: flag > 0.5 ? 'confident' : 'neutral', armR: { x: -30, y: 100 }, blink: blinkAt(t, 2.2), outfit: OUT.chubb });
    if (flag > 0.5) { ch.armR = { x: -130, y: -10, bend: 0 }; ch.handR = 'point'; }
    w += G.draw(ch);
    w += label('JEREMIAH CHUBB', 460, -720, win(t, tChubb, tChubb + 0.3), { size: 46 });
    w += label('DETECTOR LOCK', -420, -760, win(t, at('w1b', 'lock', T) - 0.1, at('w1b', 'lock', T) + 0.2), { size: 44, color: '#1E5BFF' });
    return { world: w, cam: { cx: lerp(40, 0, win(t, tChubb, T.w1c[1])), cy: -400, z: lerp(1.05, 1.15, win(t, tChubb, T.w1c[1])) }, lights: [[300, -1050, 900, 0.8], [-60, TOP - 100, 500, 0.6]], bg: '#1A1410', dark: 0.45 };
  };

  // ---- 1851, the Great Exhibition: a crowd of real characters reacting; Hobbs opens both; Otto stressed, then deadpan
  SC.hall1851 = (t, T) => {
    const tHobbs = T.w2b[0], tC = T.w3[0], tC2 = T.w3b[0], tB = T.w3c[0], tB2 = T.w3d[0], tOpen = T.w3e[0], tLesson = T.w4[0], tSafe = T.w4[1] + 9, tDays = at('w3d', 'days', T);
    let w = R(-3000, -2600, 6000, 2600, '#B9C9D9', 0);
    for (let i = -6; i <= 6; i++) w += `<path d="M${i * 420},0 L${i * 420},-1300 Q${i * 420},-2100 ${i * 420 + 210},-2200" stroke="#5A6A7E" stroke-width="14" fill="none"/>`;
    w += `<path d="M-3000,-1300 Q0,-2800 3000,-1300" stroke="#5A6A7E" stroke-width="22" fill="none"/>`;
    for (let y = -2500; y < -100; y += 160) w += `<path d="M-3000,${y} L3000,${y}" stroke="#9FB2C6" stroke-width="5"/>`;
    for (let i = 0; i < 8; i++) { const x = -1700 + i * 480; w += `<path d="M${x},-1700 L${x},-1400" stroke="${INK}" stroke-width="6"/>` + Pth(`M${x},-1700 L${x + 120},-1660 L${x},-1620Z`, ['#B0262B', '#1E5BFF', '#F2C230', '#1E9E57'][i % 4], 5); }
    w += R(-900, -1500, 1800, 170, '#B0262B', 8, 10) + Txt(0, -1390, 'GREAT EXHIBITION · 1851', 84, '#F4F1EA');
    w += R(-3000, 0, 6000, 900, '#8C7A64', 0) + `<path d="M-3000,2 L3000,2" stroke="${INK}" stroke-width="8"/>`;
    // the crowd: real characters behind the rope, reacting (curious → leaning in → gasp when it opens)
    const crowdOut = [OUT.citizen, OUT.adviser, OUT.adviser2, OUT.crook, OUT.locksmith, OUT.yaleSon, OUT.chubb, { tee: '#7A3A6A', teeD: '#5A2A4E', gear: false, phones: false, hair: 'long', hairCol: '#5A3E2B' }, OUT.hobbs, OUT.citizen];
    const gasp = t > tOpen + 0.1 && t < tLesson + 0.2;
    let crowd = '';
    for (let i = 0; i < 12; i++) {
      const x = -1900 + i * 330 + (i % 2) * 60; if (Math.abs(x - 900) < 140) continue;
      const o = Object.assign({}, crowdOut[i % crowdOut.length]); if (o.hat === 'tophat' && i % 3) o.hat = null;
      const leanIn = t > tC && t < tOpen ? 0.1 : 0;
      crowd += G.draw(P({ x, y: -330 - (i % 2) * 25, s: 0.78, dir: x < 0 ? 1 : -1, face: x < 0 ? 0.4 : -0.4, lean: leanIn, expr: gasp ? (i % 3 ? 'surprised' : 'joy') : (t > tC ? (i % 2 ? 'curious' : 'suspicious') : 'neutral'), blink: blinkAt(t, 2.1 + (i % 4) * 0.3, i), outfit: o,
        armR: gasp && i % 2 ? { x: 30, y: -60 } : { x: 25, y: 100 }, armL: gasp && i % 2 ? { x: -30, y: -60 } : { x: -25, y: 100 }, handR: gasp ? 'open' : 'open' }));
    }
    w += crowd + R(-3000, -320, 6000, 330, '#8C7A64', 0) + `<path d="M-3000,-318 L3000,-318" stroke="#6E5E4A" stroke-width="5"/>` + `<path d="M-2600,-240 Q-1300,-200 0,-240 Q1300,-200 2600,-240" stroke="#B0262B" stroke-width="12" fill="none"/>`;
    for (let x = -2400; x <= 2400; x += 800) w += R(x - 10, -300, 20, 110, '#C7A45A', 5);
    // the table (0.75 m) + the two locks on it
    w += R(-560, TOP, 1120, 44, '#6B4423', 7, 6) + R(-520, TOP + 44, 36, -TOP - 44, '#5E3C1E', 6) + R(484, TOP + 44, 36, -TOP - 44, '#5E3C1E', 6);
    const chubbOpen = sp(win(t, tC2 + 0.3, tC2 + 0.6), 0.7), bramahOpen = sp(win(t, tOpen + 0.1, tOpen + 0.4), 0.7);
    w += `<g transform="translate(-250 ${TOP - 70}) scale(0.7)">` + `<path d="M-60,-40 L-60,${f(-140 - 50 * chubbOpen)} Q0,${f(-200 - 50 * chubbOpen)} 60,${f(-140 - 50 * chubbOpen)} L60,-40" stroke="${INK}" stroke-width="28" fill="none"/><path d="M-60,-40 L-60,${f(-140 - 50 * chubbOpen)} Q0,${f(-200 - 50 * chubbOpen)} 60,${f(-140 - 50 * chubbOpen)} L60,-40" stroke="#C7CDD4" stroke-width="14" fill="none"/>` + R(-110, -60, 220, 160, '#C7A45A', 8, 16) + '</g>';
    w += `<g transform="translate(250 ${TOP - 70 - 40 * bramahOpen})">` + challengeLock(0, 0, 0.7, 0) + '</g>';
    const PORT51 = typeof window !== 'undefined' && window.CLIP;   // 9:16: only the lock being picked gets its label, kept inside the frame
    if (!PORT51) w += label("CHUBB'S LOCK", -250, TOP + 110, win(t, tHobbs, tHobbs + 0.3) * (1 - win(t, tC2 + 0.6, tC2 + 0.9)), { size: 54 }) + label("BRAMAH'S LOCK", 250, TOP + 110, win(t, tHobbs + 0.2, tHobbs + 0.5) * (1 - win(t, tB2 - 0.2, tB2 + 0.1)), { size: 54 });
    if (PORT51) { const onB = t > tB - 0.2; w += label(onB ? "BRAMAH'S LOCK" : "CHUBB'S LOCK", onB ? 250 : -250, -440, win(t, tHobbs + 0.3, tHobbs + 0.6) * (1 - win(t, onB ? tB2 - 0.2 : tC2 + 0.6, onB ? tB2 + 0.1 : tC2 + 0.9)) + (onB && t < tB2 ? win(t, tB - 0.2, tB) : 0) * 0, { size: 50 }); }
    // Hobbs: walks to the table, picks Chubb's (25 min), then Bramah's (16 days)
    const hp = P({ x: lerp(-1500, -380, io(win(t, tHobbs - 0.4, tHobbs + 1.2))), y: 70, s: 1.0, face: 0.5, expr: 'confident', blink: blinkAt(t, 2.1), outfit: OUT.hobbs });
    if (t < tHobbs + 1.2) Object.assign(hp, gait(hp.x + 1500, 'walk', t, { x: hp.x, dir: 1, face: 0.5, expr: 'confident', outfit: OUT.hobbs }));
    if (t > tC - 0.2 && t < tOpen + 0.3) {
      const tx = t < tB ? -250 : 250; hp.x = tx - 190; hp.crouch = 0.12; hp.lean = 0.15;
      hp.expr = t < tB ? 'determined' : (t < tOpen - 0.3 ? 'effort' : 'maxEffort');
      hp.armR = G.reach(hp, 'R', [tx + 4 * Math.sin(t * 14) - 30, TOP - 80]); hp.handR = 'grip'; hp.armL = G.reach(hp, 'L', [tx - 60, TOP - 60]); hp.handL = 'grip';
      if (t > tB) hp.bob = noise(t * 20, 3) * 2;
    } else if (t >= tOpen + 0.3) { hp.x = 60; hp.expr = 'confident'; hp.armR = { x: 30, y: -120, bend: 0 }; hp.handR = 'fist'; }
    w += G.draw(hp);
    w += label('ALFRED HOBBS', hp.x + 40, -680, win(t, at('w2b', 'alfred', T), at('w2b', 'alfred', T) + 0.3) * (1 - win(t, tC, tC + 0.2)), { size: 56, dot: [hp.x, -470] });   // deep review: the tag floated over a bystander
    // the clock (25 minutes) and the calendar (16 days)
    if (t > tC && t < tB) { const u = win(t, tC2 - 0.1, tC2 + 0.6); w += Circ(-640, -720, 120, '#F4F1EA', 8) + `<path d="M-640,-720 L${f(-640 + 95 * Math.sin(u * Math.PI * 2 * 5))},${f(-720 - 95 * Math.cos(u * Math.PI * 2 * 5))}" stroke="${INK}" stroke-width="8"/><path d="M-640,-720 L${f(-640 + 60 * Math.sin(u * Math.PI * 0.83))},${f(-720 - 60 * Math.cos(u * Math.PI * 0.83))}" stroke="${INK}" stroke-width="12"/>` + Txt(-640, -540, Math.round(25 * u) + ' MIN', 60, INK, `stroke="#fff" stroke-width="8" paint-order="stroke"`); }
    // deep review 2026-11-29 ("the climax gets 6 s"): a 3 s silent beat after "Sixteen days!" — the calendar runs DAY 1 → 16 while
    // day and night pass over the hall, Hobbs sweats, Otto bites his knuckle; then the click
    const uD = win(t, tDays + 0.5, tOpen - 0.3), night = t > tDays + 0.5 && t < tOpen - 0.3 ? 0.5 - 0.5 * Math.cos(2 * Math.PI * 4 * uD) : 0;
    if (t > tB && t < tOpen + 0.5) { const d = Math.min(16, 1 + Math.floor(16 * uD)); w += calendar(640, -760, 'DAY ' + d, 0.9 + 0.08 * bump(((16 * uD) % 1), 0, 0.3)); }
    if (t > tDays + 0.5 && t < tOpen) for (let k = 0; k < 3; k++) { const ph = ((t - tDays) * 1.6 + k / 3) % 1, sx = 110 + 30 * k, sy = -470 + 130 * ph;
      w += `<g opacity="${f(1 - ph)}">` + Pth(`M${f(sx)},${f(sy)} Q${f(sx + 16)},${f(sy + 26)} ${f(sx)},${f(sy + 36)} Q${f(sx - 16)},${f(sy + 26)} ${f(sx)},${f(sy)}Z`, '#7EC8FF', 4) + '</g>'; }
    // "Sixteen… DAYS!": the number slams in big, with a shake
    if (t > tDays - 0.05 && t < tDays + 1.3) { const k = sp(win(t, tDays - 0.05, tDays + 0.25), 0.6) * (1 - io(win(t, tDays + 1.0, tDays + 1.3))), sh = noise(t * 40, 4) * 10 * (1 - win(t, tDays + 0.3, tDays + 0.8));
      w += `<g transform="translate(${f(240 + sh)} -900) rotate(-6) scale(${f(k)})">` + Txt(0, 0, '16 DAYS!', 190, '#E0393E', `stroke="${INK}" stroke-width="16" paint-order="stroke"`) + '</g>'; }
    if (bramahOpen > 0.3) w += Txt(250, -620, 'OPEN!', 90, '#1E9E57', `stroke="${INK}" stroke-width="10" paint-order="stroke" opacity="${f(bramahOpen * (1 - win(t, tLesson, tLesson + 0.3)))}"`);
    // Otto in the crowd (right): nervous while Hobbs picks, jaw drops when it opens, deadpan on the lesson
    const ot = P({ x: 900, y: -40, s: 0.95, dir: -1, face: -0.4, expr: t < tC ? 'curious' : t < tDays ? 'worried' : t < tOpen ? 'bugeyed' : 'shocked', blink: blinkAt(t, 2.7), bob: t > tB && t < tOpen ? noise(t * 25, 8) * 2 : 0 });
    if (t > tB && t < tOpen) { ot.armR = { x: -20, y: -40, bend: 0.1 }; ot.handR = 'fist'; }   // biting his knuckle
    if (t > tSafe - 0.2) { ot.face = lerp(-0.4, 0, io(win(t, tSafe - 0.2, tSafe + 0.1))); ot.look = [0, 0]; }
    w += G.draw(ot);
    let cam = { cx: 0, cy: lerp(-1200, -560, io(win(t, T.w2[0], tHobbs))), z: lerp(0.55, 0.95, io(win(t, T.w2[0], tHobbs))) };
    if (t > tHobbs) { const k = io(win(t, tHobbs, tHobbs + 0.9)); cam = { cx: lerp(0, Math.min(hp.x + 260, -120), k), cy: lerp(-560, -460, k), z: lerp(0.95, 1.25, k) }; }   // follow Hobbs in (deep review: tiny in the wide shot)
    if (t > tC - 0.2) cam = { cx: t < tB ? -280 : 240, cy: -420, z: 1.15 };
    if (t > tDays - 0.05 && t < tOpen) { const pk = sp(win(t, tDays - 0.05, tDays + 0.3), 0.7), pi = io(win(t, tDays + 0.9, tOpen)); cam = { cx: lerp(240, 120, pi), cy: lerp(lerp(-420, -560, pk), -440, pi), z: lerp(lerp(1.15, 0.95, pk), 1.45, pi) }; }
    if (t > tOpen) cam = { cx: lerp(240, 400, io(win(t, tOpen, tLesson))), cy: -440, z: lerp(1.15, 0.95, io(win(t, tOpen, tLesson))) };
    if (t > tLesson) cam = { cx: lerp(400, 880, io(win(t, tLesson, tLesson + 0.6))), cy: -420, z: lerp(0.95, 1.6, io(win(t, tLesson, tLesson + 0.6))) };
    return { world: w, cam, lights: [[0, -1400, 2400, 0.6, '#FFF1C2'], [250, -260, 500 + 300 * night, 0.7 * night, '#FFD27A']], bg: '#B9C9D9', dark: 0.12 + 0.42 * night, tint: '#1A2030' };
  };

  // ---- "Bramah's lock was complicated, and expensive": a customer reads the price tag and walks off
  SC.pricey = (t, T) => {
    const t0 = T.y0[0], tExp = at('y0', 'expensive', T);
    let w = shopFront(t, 0, true);
    const look = t < tExp + 0.2;
    const p = P({ x: lerp(220, look ? 220 : -1200, io(win(t, tExp + 0.3, T.y0[1] + 0.5))), y: 60, s: 1, dir: look ? -1 : -1, face: look ? -0.5 : -0.6, expr: t > tExp ? 'shocked' : 'curious', blink: blinkAt(t, 2.2), outfit: OUT.citizen });
    if (!look) Object.assign(p, gait((220 - p.x), 'walk', t, { x: p.x, dir: -1, face: -0.6, expr: 'annoyed', outfit: Object.assign({}, OUT.citizen, { hat: 'tophat', gown: null, coat: '#3A3E47' }) }));
    else p.outfit = Object.assign({}, OUT.citizen, { hat: 'tophat', gown: null, coat: '#3A3E47' });
    w += G.draw(p);
    w += label('COMPLICATED', -640, -760, win(t, at('y0', 'complicated', T) - 0.1, at('y0', 'complicated', T) + 0.2), { size: 44 }) + label('EXPENSIVE', -470, -675, win(t, tExp - 0.1, tExp + 0.2), { size: 48, color: '#B0262B' });
    return { world: w, cam: { cx: -480, cy: -420, z: 1.3 }, lights: [[-400, -560, 900, 0.9]], bg: '#0E1428', dark: 0.5 };
  };

  // ---- rewind → the ancient palace (Assyria): the wooden pin lock opens with its wooden key
  SC.rewind = (t, T) => {
    const u = win(t, T.y1[0], T.y2[0] - 0.8), yr = Math.round(lerp(1851, -700, Math.pow(u, 1.6)));   // lands on 700 BC and holds (audit 2026-11-29)
    let w = R(-2000, -1200, 4000, 2400, '#141822', 0);
    for (let i = 0; i < 12; i++) { const y = ((i * 200 + t * 2400) % 2400) - 1200; w += `<path d="M-2000,${f(y)} L2000,${f(y)}" stroke="#2A3040" stroke-width="${6 + (i % 3) * 6}"/>`; }
    w += Txt(0, 0, yr < 0 ? `${-yr} BC` : `${yr}`, 260, '#FFD21F', `stroke="${INK}" stroke-width="16" paint-order="stroke"`) + Txt(0, 200, '◀◀', 140, '#FFFFFF', `opacity="${f(0.5 + 0.5 * Math.sin(t * 12))}"`);
    return { world: w, cam: { cx: 0, cy: -60, z: 1.0 + 0.04 * Math.sin(t * 20) }, lights: [], bg: '#141822', dark: 0 };
  };
  SC.ancient = (t, T) => {
    const tOld = T.y2[0], tPins = at('y2', 'wooden', T), tBolt = at('y2', 'sliding', T);
    const keyIn = io(win(t, tOld + 0.3, tPins)), lift = io(win(t, tPins + 0.3, tPins + 0.9)), bolt = io(win(t, tBolt, tBolt + 0.6));
    let w = A2.palace({ t, keyIn, keyLift: lift, pinsUp: [lift, lift, lift, lift], boltX: bolt });
    w += who('guide', P({ x: 760, y: 0, s: 1.4, dir: -1, face: -0.5, expr: bolt > 0.5 ? 'confident' : 'curious', blink: blinkAt(t, 2.3) }));
    w += label('ABOUT 2,700 YEARS AGO', 0, -1380, win(t, tOld, tOld + 0.3), { size: 50 });
    w += label('WOODEN PINS', 420, -820, win(t, tPins, tPins + 0.3), { size: 44, color: '#8A5A30', dot: [-90, -640] });
    w += label('BOLT', -620, -380, win(t, tBolt - 0.1, tBolt + 0.2), { size: 44, color: '#8A5A30', dot: [-380, -510] });
    return { world: w, cam: { cx: lerp(0, -60, win(t, tOld, T.y2[1])), cy: lerp(-700, -640, win(t, tOld, T.y2[1])), z: lerp(0.82, 1.0, io(win(t, tOld, tPins + 0.5))) }, lights: [[-760, -860, 600, 0.9], [760, -860, 600, 0.9], [-60, -560, 600, 0.5]], bg: '#141018', dark: 0.5 };
  };

  // ---- the Yales: the big wooden lock shrinks into a small, cheap cylinder; same trick as Bramah; cheap enough for every door
  SC.yale = (t, T) => {
    const tShrink = T.y3b[0], tCyl = at('y3b', 'cylinder', T), tSame = T.y3c[0], tDoors = T.y3d[0];
    if (t < tSame) {
      let w = workshopSet(t, '#5A4A3A');
      const sh = io(win(t, tShrink, tCyl + 0.2));
      const s = lerp(0.42, 0.0, sh);
      if (s > 0.02) w += `<g transform="translate(-200 ${TOP}) scale(${f(s)}) translate(260 560)">` + A2.lock({ boltX: 0, pinsUp: [0, 0, 0, 0] }) + '</g>';
      const cyl = sp(win(t, tCyl - 0.2, tCyl + 0.3), 0.8);
      if (cyl > 0) w += `<g transform="translate(-60 ${TOP - 260}) scale(${f(cyl)})">` + Circ(0, 0, 90, '#B8902F', 8) + Circ(0, 0, 70, '#D8AD4F', 6) + Circ(0, 0, 50, '#E9C979', 0) + `<path d="M0,-40 L0,30" stroke="#1A1209" stroke-width="12" stroke-linecap="round"/>` + '</g>' + label('CHEAP', 160, TOP - 420, win(t, at('y3b', 'cheap', T), at('y3b', 'cheap', T) + 0.25), { size: 46, color: '#1E9E57' });
      const fa = P({ x: -560, y: 60, s: 1.05, face: 0.5, expr: sh > 0.5 ? 'confident' : 'curious', blink: blinkAt(t, 2.6), outfit: OUT.yale });
      fa.armR = G.reach(fa, 'R', [-380, TOP - 40]); fa.handR = 'grip';
      const so = P({ x: 360, y: 60, s: 1.0, dir: -1, face: -0.5, expr: cyl > 0.5 ? 'proud' : 'neutral', blink: blinkAt(t, 2.1, 2), outfit: OUT.yaleSon });
      if (cyl > 0.3) { so.armR = G.reach(so, 'R', [190, TOP - 260]); so.handR = 'point'; }
      w += G.draw(fa) + G.draw(so);
      w += label('LINUS YALE', -560, -700, win(t, at('y3', 'linus', T), at('y3', 'linus', T) + 0.3) * (1 - win(t, tShrink, tShrink + 0.3)), { size: 44 }) + label('& SON', 360, -700, win(t, at('y3', 'son', T), at('y3', 'son', T) + 0.3) * (1 - win(t, tShrink, tShrink + 0.3)), { size: 44 });
      return { world: w, cam: { cx: lerp(-100, -60, win(t, T.y3[0], tSame)), cy: lerp(-420, -380, win(t, tShrink, tCyl)), z: lerp(0.95, 1.2, io(win(t, tShrink, tCyl + 0.4))) }, lights: [[300, -1050, 900, 0.8], [-60, TOP - 260, 500, 0.6]], bg: '#1A1410', dark: 0.45 };
    }
    // same trick as Bramah (side by side), then a row of front doors each getting a cylinder
    let w = R(-2400, -1600, 4800, 1600, '#2A2E3A', 0);
    if (t < tDoors) {
      const a = win(t, tSame, tSame + 0.3), line = io(win(t, at('y3c', 'line', T) - 0.2, at('y3c', 'line', T) + 0.3));
      w += Txt(-500, -820, 'BRAMAH', 70, '#E8C35A', `opacity="${f(a)}"`) + Txt(500, -820, 'YALE', 70, '#E8C35A', `opacity="${f(a)}"`);
      for (let i = 0; i < 4; i++) { const x = -720 + i * 140, need = [80, 30, 120, 60][i], d = need * line; w += R(x - 30, -600 + d, 60, 360, line > 0.95 ? '#1E9E57' : '#D3D9E0', 6, 6) + R(x - 34, -600 + 120 - need + d + 60, 68, 26, '#3A2A1A', 0); }
      // Yale: key pins (blue, different lengths) get lifted until every top sits on the shear line (S)
      const S = -470;
      for (let i = 0; i < 4; i++) { const x = 290 + i * 140, off = [60, 110, 40, 90][i], L = [150, 200, 130, 180][i], top = S + off * (1 - line); w += R(x - 28, top, 56, L, '#1F4FE0', 6, 10) + R(x - 28, top - 150, 56, 150, '#D7262B', 6, 10); }
      // Bramah: each slider's notch (brown) ends up on the line (y = -407)
      w += `<path d="M-820,-407 L-180,-407 M200,${S} L840,${S}" stroke="#FFD21F" stroke-width="12" stroke-dasharray="30 14" opacity="${f(a)}"/>`;
      w += label('EVERY PART LINES UP', 0, -700, win(t, at('y3c', 'every', T), at('y3c', 'every', T) + 0.3), { size: 50, color: '#1E9E57' });
      return { world: w, cam: { cx: 0, cy: -460, z: 0.95 }, lights: [[0, -500, 1400, 0.7]], bg: '#2A2E3A', dark: 0.2 };
    }
    w = R(-3000, -3000, 9000, 3000, '#6FA8DC', 0) + R(-3000, 0, 9000, 900, '#7A8A5A', 0) + `<path d="M-3000,2 L6000,2" stroke="${INK}" stroke-width="8"/>`;
    for (let i = 0; i < 6; i++) { const x = -1400 + i * 620, pop = sp(win(t, tDoors + 0.15 * i, tDoors + 0.15 * i + 0.3), 0.8);
      w += R(x - 280, -1500, 560, 1500, ['#C9B48A', '#B9A47C', '#D2BE93'][i % 3], 7) + Pth(`M${x - 300},-1500 L${x},-1780 L${x + 300},-1500Z`, '#7A3A2A', 7) + R(x - 130, -540, 260, 540, ['#2E7258', '#7A1E2A', '#1E3A6A'][i % 3], 7, 4);
      if (pop > 0) w += `<g transform="translate(${x + 80} -300) scale(${f(pop)})">` + Circ(0, 0, 26, '#D8AD4F', 5) + `<path d="M0,-12 L0,10" stroke="#1A1209" stroke-width="6"/></g>`; }
    return { world: w, cam: { cx: lerp(0, 600, io(win(t, tDoors, T.y4[0]))), cy: -700, z: 0.6 }, lights: [], bg: '#6FA8DC', dark: 0 };
  };

  // ---- your front door tonight (Door2D night porch) → dive into the keyhole
  let PW = 1920, PH = 1080;   // porch scenes' frame size (9:16 clips set 1080×1920 via porchSize)
  function porch(t, T, custom) { return D2.render('none', t, { W: PW, H: PH, custom }); }
  SC.porchDive = (t, T) => {
    const t0 = T.y4[0], tIn = T.y4b[0], T1 = T.y5[0] - 0.1;
    return porch(t, T, (tt, A) => {
      const zu = win(tt, tIn + 0.4, T1), ze = zu * zu * (1.2 - 0.2 * zu);
      const c0 = { cx: lerp(-160, -60, io(win(tt, t0, tIn))), cy: -320, z: lerp(1.05, 1.6, io(win(tt, t0, tIn + 0.3))) };
      const cam = { cx: lerp(c0.cx, A.LK0[0], o3(Math.min(1, zu * 1.6))), cy: lerp(c0.cy, A.LK0[1] + 6, o3(Math.min(1, zu * 1.6))), z: c0.z * Math.pow(95 / c0.z, ze) };
      return { cam, dark: win(tt, T1 - 0.18, T1 - 0.02) };
    });
  };

  // ---- payoff: Otto and Gus at your door; skeleton key useless, they PULL (it's a push door), Otto grumbles, they slump… it opens
  SC.payoff = (t, T) => {
    const t0 = T.p1[0], tSk = T.p2[0], tMus = T.p2c[0], tUgh = T.p3[0] - 0.35, tSlump = T.p3[0], tOpen = T.p4[0], tYou = T.p5[0];
    return porch(t, T, (tt, A) => {
      const poses = [];
      let open = 0, fx = '';
      const doorX = A.STAND[0], gy = A.STAND[1], OUTG = OUT.guide, OUTB = OUT.buddy;
      if (tt < tSk) {   // they sneak in from the left and stop at the door
        const u = io(win(tt, t0, T.p1b[1])), dist = u * 900;
        const b = gait(dist, 'sneak', tt, { x: doorX - 900 + dist - 150, y: gy + 10, s: 1.15, dir: 1, face: 0.85, look: [1, 0.1], outfit: OUTB });
        const g = gait(dist + 50, 'sneak', tt, { x: doorX - 900 + dist, y: gy, s: 1.15, dir: 1, face: 0.85, look: [1, 0.1], outfit: OUTG });
        if (u >= 1) { Object.assign(b, standLegs(26), { crouch: 0.25, expr: 'sneaky', bob: 0 }); Object.assign(g, standLegs(26), { crouch: 0.25, expr: 'smug', bob: 0, face: 0.3 }); }
        poses.push(b, g);
        const na = win(tt, t0 + 0.7, t0 + 0.95) * (1 - win(tt, tSk - 0.3, tSk));   // audit: remind viewers who these two are (after the pan, both in frame)
        const fx = label('GUS', b.x + 70, gy - 470, na, { size: 46 }) + label('OTTO', g.x + 80, gy - 520, na, { size: 46 });
        return { poses, front: fx, cam: { cx: lerp(-500, -120, u), cy: -300, z: 1.75 } };
      }
      if (tt < tMus) {   // the skeleton key: far too big for a modern keyhole — CLANK
        const g = A.standPose({ s: 1.15, expr: tt > T.p2b[0] ? 'annoyed' : 'smug', outfit: OUTG });
        const bonk = sp(win(tt, tSk + 0.35, tSk + 0.6), 0.6), kp = [A.LK0[0] - 20 - 40 * bonk, A.LK0[1] - 6];
        A.withGrip(g, 'R', kp, 1);
        fx += `<g transform="translate(${f(kp[0])} ${f(kp[1])}) rotate(${f(-10 - 30 * bonk)})">` + Circ(-34, 0, 26, '#E8C35A', 6) + R(-12, -9, 70, 18, '#E8C35A', 5) + R(50, -9, 16, 40, '#E8C35A', 4) + '</g>';
        if (bonk > 0.2) fx += Txt(A.LK0[0] + 40, A.LK0[1] - 70, 'CLANK', 40, '#FFFFFF', `stroke="${INK}" stroke-width="6" paint-order="stroke" opacity="${f(bump(tt, tSk + 0.35, tSk + 0.9))}"`);
        poses.push(A.standPose({ x: doorX - 150, y: gy + 10, s: 1.15, expr: tt > T.p2b[0] ? 'annoyed' : 'sneaky', face: tt > T.p2b[0] ? 0.3 : 0.85, outfit: OUTB }), g);
        return { poses, fx, cam: { cx: -80, cy: -330, z: 1.85 } };
      }
      if (tt < tSlump) {   // pure muscle: both PULL the handle (it opens inwards), then Otto: "Ugh. This lock is way too good."
        const pulling = tt < tUgh - 0.1;
        const ramp = o3(win(tt, tMus, tMus + 0.25)) * (pulling ? 1 : 1 - io(win(tt, tUgh - 0.1, tUgh + 0.2))), k = (Math.sin(tt * 26) * 0.5 + 0.5);
        const hdl = A.P3(A.LKW[0] + 50, A.LKW[1] + 58, 16);
        const g = A.standPose({ s: 1.15, x: A.STAND[0] - 14 * ramp - 10 * k * ramp, lean: -0.24 * ramp - 0.1 * k * ramp, crouch: 0.2 * ramp, expr: pulling ? 'maxEffort' : 'annoyed', bob: noise(tt * 45, 4) * 3 * ramp, outfit: OUTG,
          legL: { x: -80 * ramp - 30, y: 150, bend: 0.06 }, legR: { x: 46, y: 150, bend: -0.3 }, face: pulling ? 0.85 : lerp(0.85, 0.2, io(win(tt, tUgh - 0.1, tUgh + 0.2))) });
        if (ramp > 0.05) { A.withGrip(g, 'R', hdl, 1); A.withGrip(g, 'L', [hdl[0] - 10, hdl[1] + 18], ramp); }
        else { g.armR = { x: 40, y: 20 }; g.armL = { x: -40, y: 20 }; g.handR = g.handL = 'open'; }   // throws his hands up
        const b = A.standPose({ s: 1.15, x: g.x - 130, y: gy + 6, lean: -0.3 * ramp, crouch: 0.2 * ramp, expr: pulling ? 'maxEffort' : 'annoyed', bob: noise(tt * 45, 7) * 3 * ramp, outfit: OUTB, legL: { x: -70, y: 150 }, legR: { x: 40, y: 150, bend: -0.3 } });
        if (ramp > 0.05) { const gh = G.handPos(g, 'L'); A.withGrip(b, 'R', [gh[0] - 60, gh[1] + 30], ramp); }
        poses.push(b, g);
        fx += Txt(A.LK0[0] + 150, A.LK0[1] - 160, 'PUSH', 46, '#FFFFFF', `stroke="${INK}" stroke-width="7" paint-order="stroke" opacity="${f(win(tt, tMus + 0.5, tMus + 0.7))}" transform="rotate(-8 ${f(A.LK0[0] + 150)} ${f(A.LK0[1] - 160)})"`);
        return { poses, fx, cam: { cx: -140 + noise(tt * 30, 7) * 4 * ramp, cy: -290 + noise(tt * 30, 8) * 4 * ramp, z: 1.75 } };
      }
      // they turn, lean back against the door and slide down → it swings open → they fall in → deadpan stare at you
      open = Math.min(1, sp(win(tt, tOpen + 0.15, tOpen + 0.7), 0.55));
      const sl = io(win(tt, tSlump, tSlump + 1.2)), fall = io(win(tt, tOpen + 0.2, tOpen + 0.55)), stare = io(win(tt, tYou - 0.2, tYou + 0.1));
      const base = (x, out, i) => {
        const p = { x: x + 60 * fall, y: gy + i * 8 - 30 * fall, s: 1.15, dir: -1, face: lerp(-0.4, 0, stare), expr: fall > 0.5 ? (stare > 0.5 ? (i ? 'shocked' : 'embarrassed') : 'panic') : 'annoyed', blink: stare > 0.5 ? blinkAt(tt, 2.4, i) : 0,
          sit: 0.9 * sl, lean: lerp(0, -0.25, sl) - 1.2 * fall, crouch: 0, outfit: out,
          legL: { x: lerp(-20, -110, sl), y: lerp(150, 140, sl), bend: 0.2, rot: -0.5 * sl - 0.6 * fall }, legR: { x: lerp(30, -70, sl), y: lerp(150, 130, sl), bend: 0.15, rot: -0.5 * sl - 0.6 * fall },
          armL: { x: 40, y: 90 }, armR: { x: -40, y: 90 } };
        return p;
      };
      poses.push(base(A.STAND[0] - 110, OUTB, 1), base(A.STAND[0] + 30, OUTG, 0));
      return { poses, open, cam: { cx: lerp(-100, -60, sl), cy: -280, z: lerp(1.75, 1.6, sl) } };
    });
  };

  // ---- epilogue: the real Colonel Blood — caught at the gate, pardoned, given land. The King shrugs.
  SC.epilogue = (t, T) => {
    const tName = T.p6b[0], tCaught = T.p6c[0], tPardon = T.p6d[0], tLand = T.p6e[0], tWhy = T.p6f[0], END = window.FILM ? window.FILM.END : T.p6f[1] + 0.8;
    let w = H.SC.gate ? '' : '';
    w += R(-4000, -3000, 8000, 3000, '#2E3E66', 0) + stoneWall(-4000, 4000, -1250, 0, '#4A4E5E', '#363A48', 170, 72);
    for (let x = -4000; x < 4000; x += 190) w += R(x, -1340, 110, 92, '#4A4E5E', 6);
    w += arch(500, 0, 520, 760, '#14161E') + R(-4000, 0, 8000, 900, '#2B2E38', 0) + `<path d="M-4000,2 L4000,2" stroke="${INK}" stroke-width="8"/>`;
    const BLOOD = { tee: '#2A2A30', teeD: '#1E1E22', gear: false, phones: false, hair: 'long', hairCol: '#5A3E2B', coat: '#1E1E22', hat: 'tricorn', mustache: true, cravat: true };
    let cam;
    if (t < tPardon) {   // Blood runs for the gate with the crown under his coat; guards grab him
      const u = win(t, T.p6[0], tCaught), bx = lerp(-900, 250, io(u));
      const bp = gait(u * 1100, 'run', t, { x: bx, y: 60, dir: 1, face: 0.6, outfit: BLOOD });
      if (t > tCaught) Object.assign(bp, standLegs(30), { x: 250, crouch: 0.1, lean: -0.1, expr: 'surprised', face: 0.2, armR: { x: 60, y: 20 }, armL: { x: -60, y: 20 }, handR: 'open', handL: 'open', bob: 0 });
      // the crown is clutched in both hands in front of him (body → crown → fingers over it)
      const cc = [bp.x + 75, bp.y - 195 + (bp.bob || 0)];
      if (t <= tCaught) { bp.armR = G.reach(bp, 'R', [cc[0] + 40, cc[1] + 16]); bp.armL = G.reach(bp, 'L', [cc[0] - 40, cc[1] + 16]); bp.handR = bp.handL = 'grip'; }
      w += G.draw(bp) + (t <= tCaught ? crown(cc[0], cc[1] + 28, 0.7) + G.drawHands(bp) : crown(bp.x + 30, -30, 0.7));   // caught: he drops it
      if (t > tCaught - 0.3) { const g = io(win(t, tCaught - 0.3, tCaught + 0.1)); w += who('guard', P({ x: lerp(900, 420, g), y: 60, dir: -1, face: -0.5, expr: 'annoyed', armR: { x: -110, y: 10 }, handR: 'grip' })) + who('guard', P({ x: lerp(-600, 80, g), y: 70, dir: 1, face: 0.5, expr: 'annoyed', armR: { x: 110, y: 10 }, handR: 'grip' })); }
      w += label('COLONEL BLOOD', bp.x, -660, win(t, tName, tName + 0.3), { size: 46 }) + label('CAUGHT', 260, -820, win(t, tCaught + 0.4, tCaught + 0.6), { size: 60, color: '#E0393E' });
      cam = { cx: lerp(-400, 260, io(u)), cy: -420, z: 1.0 };
      return { world: w, cam, lights: [[300, -500, 900, 0.6, '#FFE2A0']], bg: '#2E3E66', dark: 0.25 };
    }
    const kp = P({ x: 420, y: 60, s: 1.12, dir: -1, face: -0.3, expr: t > tWhy ? 'oops' : 'confident', blink: blinkAt(t, 2.5), outfit: OUT.king, ...standLegs(36) });
    const give = io(win(t, tPardon + 0.3, tPardon + 0.7)), shrug = io(win(t, tWhy, tWhy + 0.35));
    kp.armR = { x: lerp(-30, -120, give), y: lerp(100, 10, give), bend: 0.1 }; kp.handR = 'grip';
    if (shrug > 0) { kp.face = lerp(-0.3, 0, shrug); kp.armR = { x: 100, y: -30 * shrug + 10 }; kp.armL = { x: -100, y: -30 * shrug + 10 }; kp.handR = kp.handL = 'open'; }
    const bp = P({ x: -120, y: 60, face: 0.5, expr: give > 0.5 ? 'proud' : 'worried', blink: blinkAt(t, 2.0, 2), outfit: BLOOD });
    w += G.draw(bp) + G.draw(kp);
    const hp = G.handPos(kp, 'R');
    if (shrug < 0.3) { const doc = t < tLand ? ['PARDON', '#F1E6C8'] : ['LAND', '#DCEBC8']; w += `<g transform="translate(${f(hp[0] - 70)} ${f(hp[1] - 60)}) rotate(-6) scale(${f(sp(win(t, tPardon + 0.3, tPardon + 0.6), 0.8))})">` + R(-90, -60, 180, 120, doc[1], 6, 8) + Txt(0, 14, doc[0], 36, '#5E3C1E') + Circ(60, 40, 22, '#B0262B', 4) + '</g>'; }
    if (shrug > 0) w += Txt(420, -700, '?', 130, '#FFD21F', `stroke="${INK}" stroke-width="8" paint-order="stroke" opacity="${f(shrug)}"`);
    const pk = io(win(t, tLand + 0.2, tLand + 0.6));   // Otto and Gus pop up behind the barrels: jaw-dropped, then jealous
    w += who('buddy', P({ x: -820, y: lerp(260, 60, pk), face: 0.4, look: [1, 0], expr: t > tWhy + 0.3 ? 'annoyed' : 'shocked', crouch: 1 })) + who('guide', P({ x: -660, y: lerp(260, 60, pk), face: t > tWhy + 0.3 ? 0 : 0.5, look: [1, 0], expr: t > tWhy + 0.3 ? 'unimpressed' : 'bugeyed', crouch: 1, blink: blinkAt(t, 3.1) }));
    w += H.barrel(-640, 40, 1.05) + H.barrel(-830, 50, 0.95);
    cam = { cx: lerp(100, -100, io(win(t, tWhy, tWhy + 0.8))), cy: -420, z: 1.0 };
    const fade = win(t, END - 0.3, END - 0.05);   // end on the shrug, not a black screen (audit 2026-11-29)
    return { world: w, cam, lights: [[300, -500, 1000, 0.6, '#FFE2A0']], bg: '#2E3E66', dark: 0.25, overlay: fade > 0 ? `<rect width="1920" height="1080" fill="#000" opacity="${f(fade)}"/>` : '' };
  };

  function scene(name, t, T, W = 1920, H_ = 1080) {
    const S = SC[name](t, T);
    if (typeof S === 'string') return S;
    let o = H.view(S.world, S.cam, W, H_, S.bg || '#000');
    if (S.lights && S.lights.length) o += H.lighting(S.lights, S.cam, W, H_, S.dark == null ? 0.6 : S.dark, S.tint);
    if (S.overlay) o += S.overlay;
    return o;
  }
  return { scene, SC, wt, at, porchSize: (w, h) => { PW = w; PH = h; } };
})();
if (typeof window !== 'undefined') window.History2DB = History2DB;
