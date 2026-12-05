/* Escalator v3 — "Half the steps on this escalator are upside down" (SCRIPT_v3.md, owner ✓ 2026-12-05). Realistic
 * code-built 3D mall escalator; caption from frame 0; one highlight colour (orange); ≤ 2 labels; loops.
 * window.renderAt(t) draws frame t (s). */
(function () {
  const S = window.ES = EscMall.mount(document.getElementById('c'), { w: 1080, h: 1920 });
  const E = S.E, svg = document.getElementById('s'), WORDS = window.LW_WORDS, T = window.LW_LINES;
  const clamp01 = (x) => Math.max(0, Math.min(1, x)), lerp = (a, b, u) => a + (b - a) * u;
  const sm = (u) => { u = clamp01(u); return u * u * (3 - 2 * u); };
  const io = (u) => { u = clamp01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const seg = (t, a, b) => clamp01((t - a) / (b - a));
  const A = (line, word) => { const w = WORDS.filter((x) => x.line === line); const f = w.find((x) => x.t.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(word)); return f ? f.s : T[line][0]; };
  const cam = (c0, c1, u) => c0.map((v, i) => lerp(v, c1[i], io(u)));
  const L0 = (id) => T[id][0], L1 = (id) => T[id][1];
  const V = 50, P = E.PITCH, N = E.NSTEP, XT = E.XT, XB = E.XB, RISE = E.rise, R = E.R, Z = E.Z;

  // loop positions (s along the chain) → which step index is where at a given time
  const sFind = (f) => { for (let s = 0; s < E.LOOP; s += 1) if (f(E.at(s))) return s; return 0; };
  const S_TOPARC = sFind((p) => p.flip > 0.02), S_BOTARC = sFind((p) => p.flip > Math.PI + 0.02);
  const sAtX = (x) => sFind((p) => p.flip < 0.01 && p.x >= x);
  const idx = (s, t) => ((Math.round((s - t * V) / P) % N) + N) % N;
  const pose = (i, t) => E.stepPose(i, t, V);

  // ---------------- shots
  const SH = [
    ['hook', 0], ['now', L0('h2') - 0.05], ['tip', L0('a1') - 0.1], ['tracks', L0('b1') - 0.1], ['trip', L0('c1') - 0.1], ['merge', L0('c2') - 0.05],
    ['comb', L0('d1') - 0.1], ['teeth', L0('d2') - 0.05], ['gear', L0('e1') - 0.1], ['flip', L0('e2') - 0.05], ['feet', L0('e3') - 0.05],
  ];
  const END = L1('e3') + 0.2;
  const shotAt = (t) => { let k = 0; for (let i = 0; i < SH.length; i++) if (t >= SH[i][1]) k = i; return [SH[k][0], SH[k][1], k + 1 < SH.length ? SH[k + 1][1] : END]; };
  const NOPUNCH = ['hook', 'now', 'feet', 'gear'];

  const CUP = idx(sAtX(160), A('b2', 'split'));                  // the cup's step reaches the lower bend as the tracks split
  const WALK = idx(sAtX(XT - 70), L1('c2'));                     // the sneakers' step nears the top as "flat floor" ends
  const G1 = idx(S_TOPARC, A('e1', 'drags') + 0.2);              // your step starts round the big gear on "drags"
  const G2 = idx(S_BOTARC, L0('e2') + 0.25);                     // a step starts its flip at the bottom on "flips"
  const G3 = idx(sAtX(XB + 75), L0('e3'));                       // the step under the sneakers at the end

  // sneakers ride WALK's step, then step off onto the top floor plate past the comb
  const walkShoes = (t, legs = true) => { const p = pose(WALK, t), x = p.x - 6;
    return x > XT + 4 ? { at: [XT + 4, RISE + 14, 0], legs } : { step: WALK, legs }; };

  function state(t) {
    const [name, s0, s1] = shotAt(t), u = seg(t, s0, s1);
    const base = { t, speed: V };
    switch (name) {
      case 'hook': {   // frame 0: the real escalator, big; on "upside down" its side goes see-through: the return run, upside down, in orange
        const tu = A('h1', 'upside'), x = sm(seg(t, tu - 0.35, tu + 0.25));
        return { ...base, cam: cam([240, 165, 0, 1350, -28, 14], [260, 170, 0, 1150, -22, 11], u), clad: 1 - 0.9 * x, hl: { returnSteps: x > 0.02, amt: x } };
      }
      case 'now': {   // "Right now." — close on the top: orange steps tipping over the gear, upside down underneath
        return { ...base, cam: cam([XT - 90, RISE - 70, 0, 560, 16, 5], [XT - 110, RISE - 75, 0, 500, 22, 6], u), clad: 0.1, hl: { returnSteps: true, amt: 1 } };
      }
      case 'tip': {   // WHAT IF one track: every step follows the slope and tilts; the sneaker slides off
        const tt = A('a1', 'tip'), tl = sm(seg(t, s0 + 0.2, tt + 0.3)), sl = seg(t, A('a2', 'throw') - 0.25, s1 + 0.2);
        const gx = S.ghostX(3, t), gy = E.prof(gx);
        return { ...base, cam: cam([gx - 20, gy + 25, 0, 420, 8, 6], [gx - 30, gy + 20, 0, 360, 14, 7], u), clad: 0, ghost: { on: 1, tilt: tl, slide: sl, shoeStep: 3 } };
      }
      case 'tracks': {   // two tracks glow; they split on the slope; the cup on your step stays level
        const p = pose(CUP, t), tw = A('b1', 'two');
        return { ...base, cam: cam([p.x - 10, p.y + 10, 0, 480, 16, 14], [p.x - 10, p.y + 5, 0, 430, 20, 9], u), clad: 0.08, cup: CUP,
          hl: { tracks: sm(seg(t, tw - 0.2, tw + 0.3)) }, label: t > tw ? 'tracks' : null };
      }
      case 'trip': {   // a moving stair at the top would trip you: the step edges flash red near the sneakers
        const sh = walkShoes(t), p = pose(WALK, t), tr = A('c1', 'trip');
        return { ...base, cam: cam([p.x, p.y + 45, 0, 360, -62, 16], [p.x, p.y + 40, 0, 310, -54, 14], u), clad: 1, shoes: sh,
          danger: sm(seg(t, tr - 0.25, tr + 0.1)) * (0.6 + 0.4 * Math.sin(t * 18)) };
      }
      case 'merge': {   // the tracks come back together and the stairs melt into a flat floor
        const sh = walkShoes(t), tk = A('c2', 'tracks'), x = sm(seg(t, s0, tk));
        return { ...base, cam: cam([E.run + 40, RISE - 10, 0, 640, 8, 4], [XT - 60, RISE + 5, 0, 560, 14, 5], u), clad: 1 - 0.92 * x, shoes: sh, hl: { tracks: sm(seg(t, tk - 0.1, tk + 0.4)) } };
      }
      case 'comb': {   // "and where the floor disappears?" — looking down at the comb plate as the steps slide under it
        return { ...base, cam: cam([XT - 30, RISE + 14, 0, 340, 62, 26], [XT - 28, RISE + 14, 5, 260, 56, 22], u), clad: 1, shoes: walkShoes(t, false) };
      }
      case 'teeth': {   // "Teeth." — the comb lights up; low macro: the teeth sit in the step grooves
        const tg = A('d3', 'grooves');
        if (t < L0('d3') + 0.6) return { ...base, cam: cam([XT - 32, RISE + 12, 0, 210, 78, 34], [XT - 32, RISE + 12, 0, 170, 72, 30], seg(t, s0, L0('d3') + 0.6)), clad: 1, hl: { comb: sm(seg(t, s0, s0 + 0.25)) }, label: 'comb' };
        return { ...base, cam: cam([XT - 34, RISE + 12, 20, 120, 64, 26], [XT - 34, RISE + 12, 20, 95, 56, 22], seg(t, L0('d3') + 0.6, s1)), clad: 1, hl: { comb: 1 }, label: t < tg + 1.6 ? 'comb' : null };
      }
      case 'gear': {   // a giant gear drags your step underneath, upside down (follow the orange step around the top)
        const p = pose(G1, t), tg = A('e1', 'gear');
        return { ...base, cam: cam([XT - 60, RISE - 60, 0, 600, 12, 4], [lerp(XT - 60, p.x, 0.5), p.y - 10, 0, 560, 16, 3], u), clad: 0.06,
          hl: { step: G1, gear: sm(seg(t, tg - 0.15, tg + 0.25)) } };
      }
      case 'flip': {   // … and at the bottom, it flips back
        return { ...base, cam: cam([XB + 10, -40, 0, 520, 10, 3], [XB + 20, -30, 0, 470, 16, 4], u), clad: 0.06, floorX: 1, hl: { step: G2, gear: 0.6 } };
      }
      case 'feet': {   // … right under your feet
        const p = pose(G3, t);
        return { ...base, cam: cam([p.x - 10, 45, 0, 300, -72, 8], [p.x - 10, 50, 0, 260, -64, 9], u), clad: 1, shoes: { step: G3, legs: true }, hl: { step: G3, amt: 0.6 } };
      }
    }
    return { ...base, cam: [0, 0, 0, 1000, 0, 0] };
  }

  // ---------------- labels (v4: white rounded box, thin line to a dot on the part; ≤ 2 at once)
  function label(txt, x, y, px, py, a) {
    if (a <= 0) return ''; const w = txt.length * 30 + 56;
    return `<g opacity="${a}"><line x1="${x}" y1="${y}" x2="${px}" y2="${py}" stroke="#fff" stroke-width="5"/><circle cx="${px}" cy="${py}" r="13" fill="#ff7a1a" stroke="#fff" stroke-width="5"/>
      <g transform="translate(${x} ${y}) scale(${0.85 + 0.15 * a})"><rect x="${-w / 2}" y="-40" width="${w}" height="80" rx="22" fill="#fff" style="filter:drop-shadow(0 6px 10px rgba(0,0,0,0.3))"/>
      <text x="0" y="16" text-anchor="middle" font-family="Montserrat, Inter, Arial, sans-serif" font-weight="800" font-size="46" fill="#15171b">${txt}</text></g></g>`;
  }
  function labels(t, st) {
    const [n, s0] = shotAt(t); if (!st.label) return '';
    const a = sm(seg(t, st.label === 'tracks' ? A('b1', 'two') : s0, (st.label === 'tracks' ? A('b1', 'two') : s0) + 0.3));
    if (st.label === 'tracks') { const p = pose(CUP, t), d = S.project(p.x, p.y, Z + 2), q = S.project(p.x - 30, p.y - 9, Z - 6);
      return label('TWO TRACKS', 540, 560, d[0], d[1], a) + `<line x1="540" y1="560" x2="${q[0]}" y2="${q[1]}" stroke="#fff" stroke-width="5" opacity="${a}"/><circle cx="${q[0]}" cy="${q[1]}" r="13" fill="#ff7a1a" stroke="#fff" stroke-width="5" opacity="${a}"/>`; }
    if (st.label === 'comb') { const c = S.project(XT - 30, RISE + 13, 0); return label('COMB PLATE', 540, 540, c[0], c[1], a); }
    return '';
  }

  // ---------------- captions: big white words, yellow keywords, lower third, from frame 0
  const KEY = /^(half|upside|down|tip|throw|two|tracks|flat|trip|floor|teeth|grooves|gear|flips|feet)/i;
  const chunks = []; { let cur = []; WORDS.forEach((w, i) => { cur.push(w); const nx = WORDS[i + 1];
    if (cur.length >= 3 || !nx || nx.line !== w.line || /[.,?]$/.test(w.t) || (nx.s - w.e) > 0.25) { chunks.push(cur); cur = []; } }); }
  function captions(t) {
    const c = chunks.find((ch, i) => t >= (i === 0 ? 0 : ch[0].s - 0.05) && t < (chunks[i + 1] ? Math.min(chunks[i + 1][0].s - 0.05, ch[ch.length - 1].e + 0.6) : END + 1));
    if (!c) return '';
    const pop = 0.9 + 0.1 * sm(seg(t, c[0].s - 0.05, c[0].s + 0.08));
    const spans = c.map((w) => { const s = w.t.replace(/[.,]+$/, '').replace(/\.\.\./g, '…').replace(/&/g, '&amp;').toUpperCase(); return `<tspan fill="${KEY.test(w.t) ? '#ffd21f' : '#fff'}">${s}</tspan>`; }).join(' ');
    return `<g transform="translate(540 1440) scale(${pop})"><text x="0" y="0" text-anchor="middle" font-family="Montserrat, Inter, Arial, sans-serif" font-weight="900" font-size="88"
      stroke="#000" stroke-width="14" stroke-linejoin="round" paint-order="stroke" style="filter:drop-shadow(0 5px 8px rgba(0,0,0,0.45))">${spans}</text></g>`;
  }

  window.renderAt = (t) => {
    const st = state(t); { const [n, s0, s1] = shotAt(t), m = (s0 + s1) / 2;
      if (s1 - s0 > 3.6 && !NOPUNCH.includes(n) && t >= m) st.cam = [st.cam[0], st.cam[1], st.cam[2], st.cam[3] * 0.8, st.cam[4] + 10, st.cam[5] + 2];
      const d = st.cam[3] * 0.004; st.cam = [st.cam[0] + Math.sin(t * 0.9) * d, st.cam[1] + Math.sin(t * 0.7 + 1.3) * d * 0.7, st.cam[2], st.cam[3], st.cam[4] + Math.sin(t * 0.5) * 0.5, st.cam[5]]; }
    st.seed = Math.floor(t * 30);
    S.draw(st);
    let ov = labels(t, st) + captions(t);
    const CUTS = SH.map((x) => x[1]).concat(SH.map((x, i) => { const s1 = i + 1 < SH.length ? SH[i + 1][1] : END; return s1 - x[1] > 3.6 && !NOPUNCH.includes(x[0]) ? (x[1] + s1) / 2 : -9; }));
    const k = CUTS.findIndex((c) => Math.abs(t - c) < 0.1 && c > 0);
    if (k >= 0) ov += `<rect width="1080" height="1920" fill="#fff" opacity="${0.16 * (1 - Math.abs(t - CUTS[k]) / 0.1)}"/>`;
    svg.innerHTML = ov;
  };
  window.FILM_END = END;
})();
