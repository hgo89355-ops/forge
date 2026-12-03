/* Lock copy v1 — shot-for-shot study of The Why Side's "Why Every Lock Ever Built Got Beaten" (their exact script, read by
 * our free Kokoro voice). Real settings, no studio void, no title tags, no labels; plain white word captions.
 * TEST ONLY — never published. window.renderAt(t) draws frame t (s). */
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
    ['anc1', 0], ['anc2', L0('a3') - 0.15], ['anc3', L0('a4') - 0.1],
    ['rom1', L0('b1') - 0.1], ['rom2', L0('b3') - 0.05], ['street', L0('b4') - 0.05],
    ['lev1', L0('c1') - 0.1], ['lev2', L0('c3') - 0.05], ['lev3', L0('c5') - 0.05], ['lev4', L0('d1') - 0.1],
    ['table', L0('d4') - 0.05], ['anc4', L0('e1') - 0.15], ['pt1', L0('e3') - 0.1], ['pt2', L0('e6') - 0.05],
    ['mod1', L0('f1') - 0.1], ['mod2', L0('f2') - 0.05], ['mod3', L0('f3') - 0.05], ['mod4', L0('f5') - 0.05],
  ];
  const END = L1('f5') + 0.6;
  const shotAt = (t) => { let k = 0; for (let i = 0; i < SH.length; i++) if (t >= SH[i][1]) k = i; return [SH[k][0], SH[k][1], k + 1 < SH.length ? SH[k + 1][1] : END]; };

  function state(t) {
    const [name, s0, s1] = shotAt(t), u = seg(t, s0, s1);
    switch (name) {
      case 'anc1': {   // hook: wooden lock on the door; the bolt rattles (locked); pins drop in on "dropped", jam on "jammed"
        const td = A('a2', 'dropped'), tj = A('a2', 'jammed');
        const jam = t > tj ? 0.3 * Math.max(0, Math.sin((t - tj) * 30)) * (1 - sm(seg(t, tj + 0.5, tj + 1.0))) : 0;   // bolt tugged → stopped by the pins
        const q = seg(t, td - 0.12, td + 0.22), drop = q * q;                                                      // pins fall (gravity)
        return { show: ['anc'], cam: cam([2, 1.5, 0, 54, -6, 3], [1.5, 3.0, 0, 42, 4, 1], u), anc: { slide: -jam / 5, drop } };
      }
      case 'anc2': {   // key slides in, lifts the pins exactly to the top of the bolt, the bolt slides
        const k = sm(seg(t, s0, s0 + 0.7)), l = io(seg(t, s0 + 0.75, s0 + 1.25)), sl = io(seg(t, s0 + 1.35, s0 + 1.9));
        return { show: ['anc'], cam: cam([-1, 1.5, 0, 40, -14, 3], [-0.5, 1.5, 0, 36, -6, 2], u), anc: { keyIn: k, lift: l, slide: sl } };
      }
      case 'anc3': {   // any stick: shove every pin all the way up → it still opens
        const tsh = A('a4', 'shoved'), tw = A('a4', 'worked');
        const k = sm(seg(t, s0 + 0.15, s0 + 0.9)), l = io(seg(t, tsh, tsh + 0.9)), sl = io(seg(t, tw - 0.15, tw + 0.45));
        return { show: ['anc'], cam: cam([0.5, 2.5, 0, 34, 12, 4], [0, 3.0, 0, 40, 4, 2], u), anc: { stickIn: k, stickLift: l, slide: sl } };
      }
      case 'rom1': {   // iron box lock with the maze of walls; a matching key turns
        const tk = L0('b2'), k = sm(seg(t, tk - 0.2, tk + 0.4)), tr = io(seg(t, tk + 0.45, L1('b2') + 0.1));
        return { show: ['rom'], cam: cam([0, 0.5, 0, 70, 18, 8], [0, 0.5, 2, 44, 28, 10], u), rom: { keyIn: k, turn: tr * 300, boltOut: sm(seg(tr, 0.55, 0.9)) } };
      }
      case 'rom2': {   // file most of the key away (iron dust), then the skeleton key slips past every wall
        const f = seg(t, s0 + 0.4, A('b3', 'slips') - 0.1), back2 = t > A('b3', 'slips') - 0.1;
        if (!back2) return { show: ['rom'], cam: cam([0, 2.2, 15, 15, 62, 22], [0, 2.2, 15, 12, 55, 18], u * 1.6), rom: { hold: 1, file: sm(f), fileOn: 1, fileX: Math.sin(t * 13), dust: f } };
        const tt = seg(t, A('b3', 'slips') - 0.1, L1('b3')), k = sm(seg(tt, 0, 0.4)), tr = io(seg(tt, 0.4, 1));
        return { show: ['rom'], cam: cam([0, 0.5, 2, 36, 32, 12], [0, 0.5, 1, 32, 24, 10], tt), rom: { keyIn: k, file: 1, turn: tr * 300, boltOut: sm(seg(tr, 0.55, 0.9)) } };
      }
      case 'street': {   // one skeleton key, every door — doors open one after another as the camera tracks
        const st = [0, 1, 2, 3, 4].map((i) => seg(t, s0 + 0.15 + i * 0.32, s0 + 0.95 + i * 0.32));
        return { show: ['street'], cam: cam([20, 2, 0, 120, -48, 5], [100, 2, 0, 125, -40, 5], u), street: st };
      }
      case 'lev1': {   // 1778: levers inside the lock (cover off), on a painted door
        return { show: ['lev', 'levDoor'], cam: cam([-1, -0.5, 0, 64, -8, 4], [-1, -0.2, 0, 40, 6, 3], u), lev: {} };
      }
      case 'lev2': {   // exact height; too low → blocked; too high → blocked
        const tl = L0('c3'), th = L0('c4');
        if (t < th) { const h = [0.7, 0.55 * sm(seg(t, tl - 0.05, tl + 0.3)), 1.0], jig = t > tl + 0.35 ? 0.28 * Math.max(0, Math.sin((t - tl - 0.35) * 22)) * (1 - sm(seg(t, tl + 0.8, th))) : 0;
          return { show: ['lev', 'levDoor'], cam: cam([-1, -0.3, 0, 36, 10, 4], [-0.5, -0.3, 0, 33, 14, 4], u), lev: { keyIn: 1, lift: h, jiggle: -jig, flag: [0, t > tl + 0.3 ? 'blocked' : 0, 0] } }; }
        const h = [0.7, lerp(0.55, 2.0, sm(seg(t, th - 0.05, th + 0.3))), 1.0], jig = t > th + 0.35 ? 0.28 * Math.max(0, Math.sin((t - th - 0.35) * 22)) : 0;
        return { show: ['lev', 'levDoor'], cam: cam([-1, -0.3, 0, 36, 10, 4], [-0.5, -0.3, 0, 33, 14, 4], u), lev: { keyIn: 1, lift: h, jiggle: -jig, flag: [0, t > th + 0.3 ? 'blocked' : 0, 0] } };
      }
      case 'lev3': {   // a patient thief feels each lever settle into place (pick lifts one at a time)
        const ph = (t - s0) / (s1 - s0) * 3.2, h = [0, 0, 0], NEED = LC.NEED; let px = -1.2, py = -2.4;
        for (let i = 0; i < 3; i++) { const q = clamp01(ph - i); h[i] = NEED[i] * sm(q); }
        const cur = Math.min(2, Math.floor(ph)); px = -2.6 + cur * 0.5; py = -2.95 + h[cur] + 0.1;
        return { show: ['lev', 'levDoor'], cam: cam([-1.5, -1.0, 0, 30, -16, 6], [-1.5, -0.8, 0, 27, -10, 5], u), lev: { lift: h, pick: [px, py, 0.15 + cur * 0.36 + 0.12], tw: 0, flag: h.map((x, i) => (ph - i > 1 ? 'okGlow' : 0)) } };
      }
      case 'lev4': {   // Chubb's trap: lift one lever too far → the detector drops and jams the bolt; 30 years unbeaten
        const t2 = L0('d2'), tj = A('d2', 'jams'), t3 = L0('d3');
        const over = lerp(1.4, 2.0, sm(seg(t, t2 + 0.6, tj - 0.1))), det = back(seg(t, tj - 0.15, tj + 0.2));
        const h = t < t3 ? [0.7, over, 1.0] : [0.7, over, 1.0];
        const c = t < t3 ? cam([1.5, 0.5, 0, 34, 16, 6], [1.5, 0.5, 0, 30, 10, 5], seg(t, s0, t3)) : cam([-1, -0.5, 0, 46, 0, 2], [-1, -0.5, 0, 70, -6, 3], seg(t, t3, s1));
        return { show: ['lev', 'levDoor'], cam: c, lev: { lift: t < t2 ? [0, 0, 0] : h, pick: t < t3 && t > t2 ? [-2.1, -2.95 + over + 0.1, 0.15 + 0.36 + 0.12] : null, det: t < tj - 0.15 ? 0 : det, flag: [0, t > tj ? 'blocked' : 0, 0] } };
      }
      case 'table': {   // 1851: Hobbs picks it in 25 minutes (watch hand sweeps), bolt slides back
        const p = seg(t, s0 + 0.3, s1 - 0.5), ph = p * 3, h = [0, 0, 0], NEED = LC.NEED;
        for (let i = 0; i < 3; i++) h[i] = NEED[i] * sm(clamp01(ph - i));
        const cur = Math.min(2, Math.floor(ph));
        return { show: ['lev', 'table'], place: { lev: [0, 1, 0] }, cam: cam([3, -1.5, 0, 72, -18, 14], [2, -1.5, 0, 56, -8, 10], u),
          lev: { lift: h, pick: p < 0.98 ? [-2.6 + cur * 0.5, -1.95 + h[cur] + 0.1, 0.15 + cur * 0.36 + 0.12] : null, tw: 0, boltOut: io(seg(t, s1 - 0.55, s1 - 0.1)) }, table: { min: 25 * io(p) } };
      }
      case 'anc4': {   // Yale: back to the very first lock … and cut every pin in two
        const ts = A('e2', 'cut'), sp = back(seg(t, ts + 0.1, ts + 0.6));
        return { show: ['anc'], cam: cam([2, 2.5, 0, 56, -4, 2], [1.0, 3.5, 0, 34, 2, 1], u), anc: { split: t > ts + 0.1 ? sp : 0, splitMat: 1 } };
      }
      case 'pt1': {   // the pin tumbler: every cut stops on the same line; too low / too high → blocked
        const tl = L0('e4'), th = L0('e5');
        if (t < tl - 0.05) return { show: ['pt'], cam: cam([-0.5, 2.5, 0, 40, 16, 6], [-0.5, 2.5, 0, 32, 22, 6], seg(t, s0, tl)), pt: { key: 'right', keyIn: 1, shear: sm(seg(t, A('e3', 'line') - 0.3, A('e3', 'line') + 0.2)) } };
        const low = t < th - 0.05, k = low ? 'low' : 'high', tt = low ? tl : th;
        const shake = t > tt + 0.45 ? 4 * Math.max(0, Math.sin((t - tt - 0.45) * 26)) : 0;
        return { show: ['pt'], cam: cam([-0.5, 2.5, 0, 30, 22, 6], [-0.5, 2.5, 0, 28, 26, 6], seg(t, tl, s1)), pt: { key: k, keyIn: sm(seg(t, tt - 0.05, tt + 0.35)), turn: -shake * 0.4, shear: 1,
          flag: low && t > tt + 0.3 ? [0, 0, 'blocked', 0, 0] : null, flagK: !low && t > tt + 0.3 ? [0, 'blocked', 0, 0, 0] : null } };
      }
      case 'pt2': {   // only one key lines them all up → the cylinder turns
        const ki = sm(seg(t, s0 + 0.05, s0 + 1.3)), tr = io(seg(t, A('e6', 'cylinder'), A('e6', 'turns') + 0.4));
        return { show: ['pt'], cam: cam([-0.5, 2.5, 0, 32, 24, 6], [-0.5, 1.5, 0, 36, 34, 14], u), pt: { key: 'right', keyIn: ki, turn: -35 * tr, shear: 1 - sm(seg(t, s0 + 1.4, s0 + 2.0)) * 0.6 } };
      }
      case 'mod1': {   // shrank into brass with a flat key for your pocket
        return { show: ['mod'], cam: cam([10.5, 2, 0, 24, -40, 10], [10.5, 2, 0, 15, -30, 6], u), mod: { keyIn: sm(seg(t, A('f1', 'brass') - 0.2, A('f1', 'pocket') + 0.2)) } };
      }
      case 'mod2': {   // it's on your front door right now (pull back, the key turns)
        return { show: ['mod'], cam: cam([8, 2, 0, 34, -12, 4], [3, 0, 0, 150, 0, 2], u), mod: { keyIn: 1, turn: 90 * io(seg(t, s0 + 0.2, s0 + 0.8)) } };
      }
      case 'mod3': {   // and yes, it can be beaten too (pick + tension wrench)
        const pk = sm(seg(t, s0 + 0.1, s0 + 0.9)), tw = sm(seg(t, s0, s0 + 0.5));
        return { show: ['mod'], cam: cam([10.5, 2, 0, 16, 28, 8], [10.5, 1.5, 0, 13, 20, 6], u), mod: { pick: pk, tw, jig: Math.sin(t * 17) * sm(seg(t, s0 + 1.0, s0 + 1.4)) } };
      }
      case 'mod4': {   // just to take longer than a thief can afford to wait — the pick gives up; evening falls
        const out = 1 - sm(seg(t, s0 + 0.6, s0 + 1.4));
        return { show: ['mod'], cam: cam([10, 1.5, 0, 16, 18, 6], [7, 4, 0, 150, 0, 2], seg(t, s0 + 0.2, s1)), mod: { pick: out, tw: out, jig: Math.sin(t * 9) * out },
          dusk: sm(seg(t, s0 + 0.8, s1)), sky: 0x1d2740 };
      }
    }
    return { show: [], cam: [0, 0, 0, 50, 0, 0] };
  }

  // ---------------- captions: white bold words, 1–3 at a time, lower middle (as theirs)
  const chunks = []; { let cur = []; WORDS.forEach((w, i) => { cur.push(w); const nx = WORDS[i + 1];
    if (cur.length >= 3 || !nx || nx.line !== w.line || /[.,]$/.test(w.t) || (nx.s - w.e) > 0.25) { chunks.push(cur); cur = []; } }); }
  function captions(t) {
    const c = chunks.find((ch, i) => t >= ch[0].s - 0.05 && t < (chunks[i + 1] ? Math.min(chunks[i + 1][0].s - 0.05, ch[ch.length - 1].e + 0.6) : ch[ch.length - 1].e + 0.6));
    if (!c) return '';
    const txt = c.map((w) => w.t).join(' ').replace(/[.,]$/, '').replace(/&/g, '&amp;');
    const pop = 0.92 + 0.08 * sm(seg(t, c[0].s - 0.05, c[0].s + 0.08));
    return `<g transform="translate(540 1455) scale(${pop})"><text x="0" y="0" text-anchor="middle" font-family="Montserrat, Inter, Arial, sans-serif" font-weight="800" font-size="74"
      fill="#fff" stroke="rgba(0,0,0,0.55)" stroke-width="7" paint-order="stroke" style="filter:drop-shadow(0 4px 6px rgba(0,0,0,0.45))">${txt}</text></g>`;
  }
  window.renderAt = (t) => {
    const st = state(t); LC.draw(st);
    let ov = captions(t);
    const k = SH.findIndex((s) => Math.abs(t - s[1]) < 0.1 && s[1] > 0);   // quick white flash on hard cuts (theirs cut hard; keep subtle)
    if (k >= 0) ov += `<rect width="1080" height="1920" fill="#fff" opacity="${0.18 * (1 - Math.abs(t - SH[k][1]) / 0.1)}"/>`;
    ov += `<rect width="1080" height="1920" fill="#000" opacity="${sm(seg(t, END - 0.35, END))}"/>`;
    svg.innerHTML = ov;
  };
  window.FILM_END = END;
})();
