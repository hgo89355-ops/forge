/* Lock v2 — "The 2,700-Year War Between Locks and Thieves". Our own script (SCRIPT.md), realistic code-built 3D,
 * real settings, plain white word captions. window.renderAt(t) draws frame t (s). */
(function () {
  const LC = window.LC = LockCopy.mount(document.getElementById('c'), { w: 1080, h: 1920 });
  const svg = document.getElementById('s'), WORDS = window.LW_WORDS, T = window.LW_LINES;
  const clamp01 = (x) => Math.max(0, Math.min(1, x)), lerp = (a, b, u) => a + (b - a) * u;
  const sm = (u) => { u = clamp01(u); return u * u * (3 - 2 * u); };
  const io = (u) => { u = clamp01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const seg = (t, a, b) => clamp01((t - a) / (b - a));
  const back = (u) => { u = clamp01(u); const c = 1.4; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };   // slight overshoot
  const A = (line, word) => { const w = WORDS.filter((x) => x.line === line); const f = w.find((x) => x.t.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(word)); return f ? f.s : T[line][0]; };
  const cam = (c0, c1, u) => c0.map((v, i) => lerp(v, c1[i], io(u)));
  const L0 = (id) => T[id][0], L1 = (id) => T[id][1];

  // ---------------- shots (start times; each ends where the next begins)
  const SH = [
    ['hook', 0], ['whip', L0('h2') - 0.05], ['anc1', L0('a1') - 0.1], ['anc2', L0('a2') - 0.1],
    ['rom1', L0('b1') - 0.1], ['rom2', L0('b2') - 0.05], ['street', L0('b3') - 0.05],
    ['lev1', L0('c1') - 0.1], ['lev2', L0('c2a') - 0.05], ['lev3', L0('c3') - 0.05], ['dock', L0('d1') - 0.1], ['lev4', L0('d2') - 0.05],
    ['table', L0('d3') - 0.05], ['hobbs', L0('d4') - 0.05], ['anc4', L0('e1') - 0.1], ['pt1', L0('e2') - 0.05],
    ['mod2', L0('f1') - 0.1], ['mod3', L0('f2') - 0.05], ['mod4', L0('f3') - 0.05],
  ];
  const END = L1('f4') + 0.7;
  const shotAt = (t) => { let k = 0; for (let i = 0; i < SH.length; i++) if (t >= SH[i][1]) k = i; return [SH[k][0], SH[k][1], k + 1 < SH.length ? SH[k + 1][1] : END]; };
  const NIGHT = 0x0d1422;
  const NOPUNCH = ['hook', 'whip', 'street', 'dock', 'mod2', 'mod4', 'table', 'lev3'];
  const wob = (t, a) => [Math.sin(t * 2.3) * a, Math.sin(t * 1.7 + 1) * a * 0.7];   // hand-held torch wobble

  function state(t) {
    const [name, s0, s1] = shotAt(t), u = seg(t, s0, s1);
    switch (name) {
      case 'hook': {   // night: a torch beam finds OUR front door; the pick and wrench slide in, jiggle … click
        const pk = sm(seg(t, 0.15, 0.9)), tw = sm(seg(t, 0.05, 0.6)), jig = Math.sin(t * 19) * sm(seg(t, 0.9, 1.2)) * (1 - sm(seg(t, 1.75, 1.9))), w = wob(t, 0.35);
        return { show: ['mod'], cam: cam([11.5, 1.2, 0, 30, 26, 6], [10.8, 1.6, 0, 21, 20, 5], u), mod: { pick: pk, tw, jig }, dusk: 1, sky: NIGHT, torch: [10.5 + w[0], 2 + w[1], 0], aperture: 0.0002 };
      }
      case 'whip': {   // "and every time, locksmiths fought back" — two 0.6 s flash-forwards (Roman maze, Chubb jam), then rush back to the first lock
        if (t < s0 + 0.6) return state(L0('b1') + 1.0 + (t - s0));
        if (t < s0 + 1.2) return state(A('d2', 'jams') + 0.2 + (t - s0 - 0.6));
        return { show: ['anc'], cam: cam([2, 2.5, 0, 140, -18, 6], [1.5, 2.5, 0, 62, -8, 3], io(seg(t, s0 + 1.2, s1))), anc: {}, window: 45 };
      }
      case 'anc1': {   // the wooden bolt; pins drop in on "dropped", the bolt is held on "locked"
        const td = A('a1', 'dropped'), tj = A('a1', 'locked');
        const jam = t > tj ? 0.3 * Math.max(0, Math.sin((t - tj) * 30)) * (1 - sm(seg(t, tj + 0.5, tj + 1.0))) : 0;
        const q = seg(t, td - 0.12, td + 0.22), drop = q * q;
        return { show: ['anc'], cam: cam([2, 1.5, 0, 54, -6, 3], [1.5, 3.0, 0, 42, 4, 1], u), anc: { slide: -jam / 5, drop }, window: 45 };
      }
      case 'anc2': {   // key with pegs lifts the pins, bolt slides … "but so did any stick"
        const tb = A('a2', 'but');
        if (t < tb - 0.1) { const k = sm(seg(t, s0, s0 + 0.6)), l = io(seg(t, s0 + 0.65, s0 + 1.1)), sl = io(seg(t, s0 + 1.15, s0 + 1.6));
          return { show: ['anc'], cam: cam([-1, 1.5, 0, 40, -14, 3], [-0.5, 1.5, 0, 36, -6, 2], seg(t, s0, tb)), anc: { keyIn: k, lift: l, slide: sl }, window: 45 }; }
        const ts = A('a2', 'stick'), k = sm(seg(t, tb - 0.1, tb + 0.5)), l = io(seg(t, ts - 0.2, ts + 0.4)), sl = io(seg(t, ts + 0.45, ts + 0.95));
        return { show: ['anc'], cam: cam([0.5, 2.5, 0, 34, 12, 4], [0, 3.0, 0, 40, 4, 2], seg(t, tb, s1)), anc: { stickIn: k, stickLift: l, slide: sl }, window: 45 };
      }
      case 'rom1': {   // Roman iron lock, the maze of walls; a matching key goes in and turns
        const tk = A('b1', 'maze'), k = sm(seg(t, tk - 0.2, tk + 0.4)), tr = io(seg(t, tk + 0.45, s1));
        return { show: ['rom'], cam: cam([0, 0.5, 0, 70, 18, 8], [0, 0.5, 2, 44, 28, 10], u), rom: { keyIn: k, turn: tr * 300, boltOut: sm(seg(tr, 0.55, 0.9)) }, window: 45, aperture: 0.0001 };
      }
      case 'rom2': {   // thieves file a key down to the bone … it slips past every wall
        const tsl = A('b2', 'slipped') - 0.15;
        if (t < tsl) return { show: ['rom'], cam: cam([0, 2.2, 15, 15, 62, 22], [0, 2.2, 15, 12, 55, 18], seg(t, s0, tsl)), rom: { hold: 1, file: sm(seg(t, s0 + 0.3, tsl - 0.1)), fileOn: 1, fileX: Math.sin(t * 13), dust: seg(t, s0 + 0.3, tsl) }, window: 45 };
        const tt = seg(t, tsl, s1), k = sm(seg(tt, 0, 0.35)), tr = io(seg(tt, 0.35, 1));
        return { show: ['rom'], cam: cam([0, 0.5, 2, 36, 32, 12], [0, 0.5, 1, 32, 24, 10], tt), rom: { keyIn: k, file: 1, turn: tr * 300, boltOut: sm(seg(tr, 0.55, 0.9)) }, window: 45 };
      }
      case 'street': {   // one skeleton key — door after door
        const st = [0, 1, 2, 3, 4].map((i) => seg(t, s0 + 0.15 + i * 0.36, s0 + 0.95 + i * 0.36));
        return { show: ['street'], cam: cam([20, 2, 0, 120, -48, 5], [100, 2, 0, 125, -40, 5], u), street: st };
      }
      case 'lev1': {   // 1778: Barron's levers; the key lifts each to one exact height
        const tk = A('c1', 'levers'), te = A('c1', 'exact'), NEED = LC.NEED, l = io(seg(t, te - 0.3, te + 0.5));
        return { show: ['lev', 'levDoor'], cam: cam([-1, -0.5, 0, 64, -8, 4], [-1, -0.3, 0, 38, 8, 4], u), lev: { keyIn: sm(seg(t, tk - 0.2, tk + 0.5)), lift: NEED.map((n) => n * l) }, window: 45 };
      }
      case 'lev2': {   // too low → stuck; too high → stuck
        const tl = L0('c2b') - 0.1, th = L0('c2d') - 0.1;   // the block lands on each "stuck" (after the pause)
        if (t < th - 0.15) { const h = [0.7, 0.55 * sm(seg(t, tl - 0.15, tl + 0.2)), 1.0], jig = t > tl + 0.3 ? 0.28 * Math.max(0, Math.sin((t - tl - 0.3) * 22)) * (1 - sm(seg(t, tl + 0.7, th - 0.15))) : 0;
          return { show: ['lev', 'levDoor'], cam: cam([-1, -0.3, 0, 36, 10, 4], [-0.5, -0.3, 0, 33, 14, 4], u), lev: { keyIn: 1, lift: h, jiggle: -jig, flag: [0, t > tl + 0.2 ? 'blocked' : 0, 0] }, window: 45 }; }
        const h = [0.7, lerp(0.55, 2.0, sm(seg(t, th - 0.15, th + 0.2))), 1.0], jig = t > th + 0.3 ? 0.28 * Math.max(0, Math.sin((t - th - 0.3) * 22)) : 0;
        return { show: ['lev', 'levDoor'], cam: cam([-1, -0.3, 0, 36, 10, 4], [-0.5, -0.3, 0, 33, 14, 4], u), lev: { keyIn: 1, lift: h, jiggle: -jig, flag: [0, t > th + 0.2 ? 'blocked' : 0, 0] }, window: 45 };
      }
      case 'lev3': {   // a patient thief feels each lever click (pick lifts one at a time; each glows when set)
        const ph = (t - s0) / (s1 - s0) * 3.2, h = [0, 0, 0], NEED = LC.NEED;
        for (let i = 0; i < 3; i++) h[i] = NEED[i] * sm(clamp01(ph - i));
        const cur = Math.min(2, Math.floor(ph)), px = -2.6 + cur * 0.5, py = -2.95 + h[cur] + 0.1;
        return { show: ['lev', 'levDoor'], cam: cam([-1.5, -1.0, 0, 30, -16, 6], [-1.5, -0.8, 0, 27, -10, 5], u), lev: { lift: h, pick: [px, py, 0.15 + cur * 0.36 + 0.12], tw: 0, flag: h.map((x, i) => (ph - i > 1 ? 'okGlow' : 0)) }, window: 45 };
      }
      case 'dock': {   // 1817: thieves rob a navy dockyard with fake keys (night, lamp; the gate lock turns, the gate creaks open)
        const tf = A('d1', 'fake'), k = sm(seg(t, tf - 0.3, tf + 0.3)), tr = io(seg(t, tf + 0.3, tf + 1.0));
        return { show: ['dock'], cam: cam([0, 4, 0, 170, -14, 7], [8, 3, 0, 120, -8, 5], u), dock: { keyIn: k, turn: tr * 300, open: 0.25 * sm(seg(t, tf + 1.0, s1 + 0.3)) }, dusk: 1, sky: NIGHT, aperture: 0.00008 };
      }
      case 'lev4': {   // Chubb's trap: push one lever too far → the detector drops, the lock jams itself
        const tp = A('d2', 'push'), tj = A('d2', 'jams');
        const over = lerp(1.4, 2.0, sm(seg(t, tp, tj - 0.1))), det = back(seg(t, tj - 0.15, tj + 0.2));
        return { show: ['lev', 'levDoor'], cam: cam([1.5, 0.5, 0, 38, 18, 6], [1.5, 0.5, 0, 30, 10, 5], u), lev: { lift: t < tp - 0.3 ? [0, 0, 0] : [0.7, over, 1.0], pick: t > tp - 0.3 ? [-2.1, -2.95 + over + 0.1, 0.15 + 0.36 + 0.12] : null, det: t < tj - 0.15 ? 0 : det, flag: [0, t > tj ? 'blocked' : 0, 0] }, window: 45 };
      }
      case 'table': {   // 33 years unbeaten: the lock on display, untouched
        return { show: ['lev', 'table'], place: { lev: [0, 1, 0] }, cam: cam([3, -1.5, 0, 90, -24, 16], [3, -1.5, 0, 76, -18, 14], u), lev: {}, table: { min: 0 }, window: 45 };
      }
      case 'hobbs': {   // 1851: Hobbs picks it in front of witnesses — the watch runs to 25 minutes, the bolt slides back
        const p = seg(t, s0 + 0.4, s1 - 0.6), ph = p * 3, h = [0, 0, 0], NEED = LC.NEED;
        for (let i = 0; i < 3; i++) h[i] = NEED[i] * sm(clamp01(ph - i));
        const cur = Math.min(2, Math.floor(ph));
        return { show: ['lev', 'table'], place: { lev: [0, 1, 0] }, cam: cam([3, -1.5, 0, 72, -18, 14], [2, -1.5, 0, 56, -8, 10], u), window: 45,
          lev: { lift: h, pick: p < 0.98 ? [-2.6 + cur * 0.5, -1.95 + h[cur] + 0.1, 0.15 + cur * 0.36 + 0.12] : null, tw: 0, boltOut: io(seg(t, s1 - 0.65, s1 - 0.15)) }, table: { min: 25 * io(p) } };
      }
      case 'anc4': {   // the Yales go back to the first wooden lock … and split every pin in two
        const ts = A('e1', 'split'), sp = back(seg(t, ts + 0.1, ts + 0.6));
        return { show: ['anc'], cam: cam([2, 2.5, 0, 56, -4, 2], [1.0, 3.5, 0, 34, 2, 1], u), anc: { split: t > ts + 0.1 ? sp : 0, splitMat: 1 }, window: 45 };
      }
      case 'pt1': {   // every split lands on one thin line … miss by a hair and it won't turn
        const tl = A('e2', 'line'), tm = A('e2', 'miss');
        if (t < tm - 0.1) { const tr = io(seg(t, tl + 0.35, tm - 0.2));
          return { show: ['pt'], cam: cam([-0.5, 2.5, 0, 40, 16, 6], [-0.5, 2.5, 0, 32, 22, 6], seg(t, s0, tm)), pt: { key: 'right', keyIn: sm(seg(t, s0, s0 + 0.9)), shear: sm(seg(t, tl - 0.3, tl + 0.2)), turn: -35 * tr }, window: 45 }; }
        const shake = t > tm + 0.5 ? 4 * Math.max(0, Math.sin((t - tm - 0.5) * 26)) : 0;
        return { show: ['pt'], cam: cam([-0.5, 2.5, 0, 30, 22, 6], [-0.5, 2.5, 0, 28, 26, 6], seg(t, tm, s1)), pt: { key: 'high', keyIn: sm(seg(t, tm - 0.1, tm + 0.3)), turn: -shake * 0.4, shear: 1, flagK: t > tm + 0.35 ? [0, 'blocked', 0, 0, 0] : null }, window: 45 };
      }
      case 'mod2': {   // that's the lock on your front door right now — pull back to the door on the brick wall, evening, lamp on
        return { show: ['mod'], cam: cam([9, 2, 0, 30, -14, 4], [4, 0, 0, 150, -6, 2], u), mod: { keyIn: sm(seg(t, s0, s0 + 0.5)), turn: 90 * io(seg(t, s0 + 0.55, s0 + 1.1)) }, dusk: 0.55 + 0.25 * u, sky: 0x2a3550, window: 25 };
      }
      case 'mod3': {   // and a skilled picker can still open it — night, torch, pick + wrench
        const pk = sm(seg(t, s0, s0 + 0.6)), tw = sm(seg(t, s0, s0 + 0.4)), w = wob(t, 0.35);
        return { show: ['mod'], cam: cam([10.5, 2, 0, 18, 28, 8], [10.5, 1.5, 0, 14, 22, 6], u), mod: { pick: pk, tw, jig: Math.sin(t * 17) * sm(seg(t, s0 + 0.7, s0 + 1.0)) }, dusk: 1, sky: NIGHT, torch: [10.5 + w[0], 2 + w[1], 0], aperture: 0.0002 };
      }
      case 'mod4': {   // never meant to stop a thief … (pause) it was just meant to send him to another house: the pick slides out, the torch beam leaves
        const out = 1 - sm(seg(t, s0 + 0.8, s0 + 1.6)), tx = lerp(10.5, 40, sm(seg(t, A('f4', 'another') - 0.4, s1))), w = wob(t, 0.35);
        return { show: ['mod'], cam: cam([10.5, 1.5, 0, 20, 18, 6], [8, 3, 0, 110, 8, 3], seg(t, s0 + 0.3, s1)), mod: { pick: out, tw: out, jig: Math.sin(t * 9) * out * 0.5 }, dusk: 1, sky: NIGHT, torch: [tx + w[0], 2 + w[1], 0, lerp(85, 35, seg(t, s0 + 0.3, s1))] };
      }
    }
    return { show: [], cam: [0, 0, 0, 50, 0, 0] };
  }

  // 1851 witnesses: dark, out-of-focus heads and shoulders in the foreground (cinematic crowd)
  function crowd(t, s0) {
    const a = sm(seg(t, s0, s0 + 0.5)); if (a <= 0) return '';
    let g = `<defs><filter id="cb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter></defs><g filter="url(#cb)" opacity="${0.92 * a}" fill="#07080b">`;
    [[90, 1760, 1.15, 1], [330, 1820, 1.0, 0], [600, 1790, 1.1, 1], [860, 1830, 1.05, 0], [1040, 1750, 1.2, 1]].forEach(([x, y, k, hat], i) => {
      const dx = Math.sin(t * 0.8 + i) * 6;
      g += `<ellipse cx="${x + dx}" cy="${y + 230 * k}" rx="${190 * k}" ry="${190 * k}"/><circle cx="${x + dx}" cy="${y - 20 * k}" r="${78 * k}"/>`;
      if (hat) g += `<rect x="${x + dx - 70 * k}" y="${y - 210 * k}" width="${140 * k}" height="${120 * k}" rx="10"/><rect x="${x + dx - 105 * k}" y="${y - 98 * k}" width="${210 * k}" height="${22 * k}" rx="8"/>`;
    });
    return g + '</g>';
  }

  // ---------------- captions: white bold words, 1–3 at a time, lower middle (as theirs)
  const chunks = []; { let cur = []; WORDS.forEach((w, i) => { cur.push(w); const nx = WORDS[i + 1];
    if (cur.length >= 3 || !nx || nx.line !== w.line || /[.,]$/.test(w.t) || (nx.s - w.e) > 0.25) { chunks.push(cur); cur = []; } }); }
  function captions(t) {
    const c = chunks.find((ch, i) => t >= (i === 0 ? 0 : ch[0].s - 0.05) && t < (chunks[i + 1] ? Math.min(chunks[i + 1][0].s - 0.05, ch[ch.length - 1].e + 0.6) : ch[ch.length - 1].e + 0.6));
    if (!c) return '';
    const txt = c.map((w) => w.t).join(' ').replace(/[.,]+$/, '').replace(/\.\.\./g, '…').replace(/&/g, '&amp;');
    const pop = 0.92 + 0.08 * sm(seg(t, c[0].s - 0.05, c[0].s + 0.08));
    return `<g transform="translate(540 1455) scale(${pop})"><text x="0" y="0" text-anchor="middle" font-family="Montserrat, Inter, Arial, sans-serif" font-weight="800" font-size="74"
      fill="#fff" stroke="rgba(0,0,0,0.55)" stroke-width="7" paint-order="stroke" style="filter:drop-shadow(0 4px 6px rgba(0,0,0,0.45))">${txt}</text></g>`;
  }
  window.renderAt = (t) => {
    const st = state(t); { const [n, s0, s1] = shotAt(t), m = (s0 + s1) / 2;
      if (s1 - s0 > 3.6 && !NOPUNCH.includes(n) && t >= m) st.cam = [st.cam[0], st.cam[1], st.cam[2], st.cam[3] * 0.78, st.cam[4] + 13, st.cam[5] + 3];
      const d = st.cam[3] * 0.006; st.cam = [st.cam[0] + Math.sin(t * 0.9) * d, st.cam[1] + Math.sin(t * 0.7 + 1.3) * d * 0.7, st.cam[2], st.cam[3], st.cam[4] + Math.sin(t * 0.5) * 0.6, st.cam[5]]; }
    LC.draw(st);
    let ov = '';
    { const [n, s0] = shotAt(t); if (n === 'hobbs') ov += crowd(t, s0); }
    ov += captions(t);
    const CUTS = SH.map((x) => x[1]).concat(SH.map((x, i) => { const s1 = i + 1 < SH.length ? SH[i + 1][1] : END; return s1 - x[1] > 3.6 && !NOPUNCH.includes(x[0]) ? (x[1] + s1) / 2 : -9; }));
    { const w = SH.find((x) => x[0] === 'whip')[1]; CUTS.push(w + 0.6, w + 1.2); }
    const k = CUTS.findIndex((c) => Math.abs(t - c) < 0.1 && c > 0);   // quick white flash on hard cuts (theirs cut hard; keep subtle)
    if (k >= 0) ov += `<rect width="1080" height="1920" fill="#fff" opacity="${0.18 * (1 - Math.abs(t - CUTS[k]) / 0.1)}"/>`;
    ov += `<rect width="1080" height="1920" fill="#000" opacity="${sm(seg(t, END - 0.35, END))}"/>`;
    svg.innerHTML = ov;
  };
  window.FILM_END = END;
})();
