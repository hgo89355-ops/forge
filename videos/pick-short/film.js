/* Lock-picking Short (2026-12-06) — "Two bits of metal can open your front door." Realistic code-built 3D (engine from
 * lock-copy v2), real mechanism: tension → one binding pin → lift to the shear line → set (driver caught above, key pin
 * falls) → next pin binds → all set → plug turns. Then the spool (trick) pin false set. window.renderAt(t) draws frame t. */
(function () {
  const LC = window.LC = LockCopy.mount(document.getElementById('c'), { w: 1080, h: 1920 });
  const svg = document.getElementById('s'), WORDS = window.LW_WORDS, T = window.LW_LINES;
  const clamp01 = (x) => Math.max(0, Math.min(1, x)), lerp = (a, b, u) => a + (b - a) * u;
  const sm = (u) => { u = clamp01(u); return u * u * (3 - 2 * u); };
  const io = (u) => { u = clamp01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const seg = (t, a, b) => clamp01((t - a) / (b - a));
  const back = (u) => { u = clamp01(u); const c = 1.6; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
  const A = (line, word) => { const w = WORDS.filter((x) => x.line === line); const f = w.find((x) => x.t.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(word)); return f ? f.s : T[line][0]; };
  const cam = (c0, c1, u) => c0.map((v, i) => lerp(v, c1[i], io(u)));
  const L0 = (id) => T[id][0], L1 = (id) => T[id][1];
  const PX = LC.PX, KT = LC.KT, SHEAR = LC.SHEAR, ORDER = [2, 0, 3, 1, 4];   // binding order (from the holes' tiny misalignment)

  const SH = [['hook', 0], ['dive', L0('h2') - 0.1], ['pins', L0('p1') - 0.1], ['tension', L0('p2') - 0.05], ['flaw', L0('p3') - 0.1],
    ['set1', L0('p5') - 0.1], ['set2', L0('p6') - 0.05], ['open', L0('p7') - 0.05], ['spool', L0('p8') - 0.15], ['door', L0('p9') - 0.1]];
  const END = L1('cta') + 0.45;
  const shotAt = (t) => { let k = 0; for (let i = 0; i < SH.length; i++) if (t >= SH[i][1]) k = i; return [SH[k][0], SH[k][1], k + 1 < SH.length ? SH[k + 1][1] : END]; };
  const NIGHT = 0x0d1422, NOPUNCH = ['hook', 'dive', 'door', 'open'];
  const wob = (t, a) => [Math.sin(t * 2.3) * a, Math.sin(t * 1.7 + 1) * a * 0.7];
  const CUT = [0, 0.8, 0, 42, 10, 3];   // the cutaway, whole lock in frame

  // lifting pin i to its shear height over [a, b] then "click" at b: returns {lift, set}
  function pickPin(t, i, a, b) { const u = seg(t, a, b); return { h: lerp(-0.9, KT[i], io(u)), done: t >= b }; }

  function state(t) {
    const [name, s0, s1] = shotAt(t), u = seg(t, s0, s1);
    const night = (c) => ({ dusk: 1, sky: NIGHT, torch: [10.5 + wob(t, 0.35)[0], 2 + wob(t, 0.35)[1], 0], aperture: 0.0002, cam: c });
    switch (name) {
      case 'hook': {   // frame 0: the torch is already on OUR door, the pick already at the keyhole; wrench + pick slide in, jiggle
        const pk = lerp(0.35, 1, sm(seg(t, 0.0, 0.9))), tw = sm(seg(t, 0.25, 1.0)), jig = Math.sin(t * 19) * sm(seg(t, 1.1, 1.4));
        return Object.assign(night(cam([11.0, 1.4, 0, 24, 24, 6], [10.8, 1.6, 0, 17, 18, 5], u)), { show: ['mod'], mod: { pick: pk, tw, jig } });
      }
      case 'dive': {   // "Here's how." — push into the keyhole
        return Object.assign(night(cam([10.8, 1.6, 0, 17, 18, 5], [10.5, 2.0, 0, 5, 4, 1], u)), { show: ['mod'], mod: { pick: 1, tw: 1, jig: Math.sin(t * 19) * 0.6 } });
      }
      case 'pins': {   // five pins, each cut in two (the line glows on "two")
        const tt = A('p1', 'two');
        return { show: ['pt'], cam: cam([0, 1.6, 0, 58, 24, 8], CUT, u), pt: { shear: sm(seg(t, tt - 0.1, tt + 0.2)) * (1 - sm(seg(t, s1 - 0.3, s1))) }, window: 45 };
      }
      case 'tension': {   // the wrench goes in and turns the plug a hair … every driver jams (red flash)
        const tw = sm(seg(t, s0, s0 + 0.5)), tj = A('p2', 'jam'), turn = -4 * sm(seg(t, s0 + 0.6, s0 + 1.1));
        const jam = t > tj - 0.05 ? 1 - sm(seg(t, tj + 0.6, s1)) : 0, shake = t > tj - 0.05 ? Math.sin((t - tj) * 40) * 0.8 * (1 - sm(seg(t, tj, tj + 0.4))) : 0;
        return { show: ['pt'], cam: cam(CUT, [0, 1.2, 0, 36, 12, 4], u), pt: { tw, turn: turn + shake, flag: jam > 0.5 ? PX.map(() => 'blocked') : null }, window: 45 };
      }
      case 'flaw': {   // no lock is perfect: the holes are a hair out of line → only ONE pin jams first
        const to = A('p4', 'one');
        return { show: ['pt'], cam: cam([0, 1.2, 0, 36, 12, 4], [0, 1.5, 0, 32, 6, 3], u), pt: { tw: 1, turn: -4, flag: t > to - 0.1 ? PX.map((x, i) => (i === ORDER[0] ? 'blocked' : 0)) : null }, window: 45 };
      }
      case 'set1': {   // push that one up … click (green) — its top half stays above the line, the bottom half drops back
        const tp = A('p5', 'push'), tc = A('p5', 'click'), i = ORDER[0], p = pickPin(t, i, tp, tc - 0.05), pin = sm(seg(t, s0, tp));
        const lift = PX.map(() => null); if (!p.done) lift[i] = p.h;
        const ts = A('p5', 'stuck');
        return { show: ['pt'], cam: cam([0, 1.2, 0, 32, 6, 3], [0, 1.0, 0, 27, 12, 3], u), pt: { tw: 1, turn: p.done ? -5 : -4, lift, set: PX.map((x, k) => k === i && p.done), pick: [PX[i], p.done ? -0.9 : p.h, pin],
          flag: PX.map((x, k) => (k === i ? (p.done ? 'okGlow' : 'blocked') : 0)), shear: sm(seg(t, ts, ts + 0.3)) }, window: 45, label: !p.done ? ['BINDING PIN', i] : null };
      }
      case 'set2': {   // now the next one jams. push … click
        const tj = A('p6', 'jams'), tp = A('p6', 'push'), tc = A('p6', 'click'), i = ORDER[1], j0 = ORDER[0];
        const p = pickPin(t, i, tp, tc - 0.05), mv = io(seg(t, tj, tp)), px = lerp(PX[j0], PX[i], mv);
        const lift = PX.map(() => null); if (!p.done && t > tp) lift[i] = p.h;
        return { show: ['pt'], cam: cam([0, 1.0, 0, 27, 12, 3], [-1.5, 1.0, 0, 27, 16, 3], u), pt: { tw: 1, turn: p.done ? -6 : -5, lift, set: PX.map((x, k) => k === j0 || (k === i && p.done)),
          pick: [px, t > tp && !p.done ? p.h : -0.9, 1], flag: PX.map((x, k) => (k === j0 || (k === i && p.done) ? 'okGlow' : k === i && t > tj - 0.1 ? 'blocked' : 0)) }, window: 45 };
      }
      case 'open': {   // five clicks (3 quick ones) … nothing's holding it … it turns
        const tf = A('p7', 'five') - 0.1, tt = A('p7', 'turns'), rest = [ORDER[2], ORDER[3], ORDER[4]], dt = 0.36;
        const set = PX.map((x, k) => k === ORDER[0] || k === ORDER[1]), lift = PX.map(() => null); let px = PX[ORDER[1]], ph = -0.9;
        rest.forEach((i, n) => { const a = tf + n * dt, b = a + dt * 0.8, prev = n ? PX[rest[n - 1]] : PX[ORDER[1]];
          if (t >= a - dt * 0.2) px = lerp(prev, PX[i], io(seg(t, a - dt * 0.2, a))); if (t >= a && t < b) { ph = lerp(-0.9, KT[i], io(seg(t, a, b))); lift[i] = ph; } if (t >= b) set[i] = true; });
        const allSet = set.every(Boolean), turn = allSet ? lerp(-7, -90, io(seg(t, tt - 0.15, tt + 0.7))) : -6, out = sm(seg(t, tt - 0.4, tt - 0.1));
        return { show: ['pt'], cam: cam([-1.5, 1.0, 0, 30, 14, 3], [-0.5, 0.5, 0, 50, 30, 12], seg(t, tt - 0.4, s1)), pt: { tw: 1, turn, lift, set, pick: out < 1 ? [px, ph, 1 - out] : null,
          flag: PX.map((x, k) => (set[k] ? 'okGlow' : 0)), shear: allSet ? 1 - sm(seg(t, tt + 0.5, s1)) : 0 }, window: 45 };
      }
      case 'spool': {   // good locks hide trick pins that fake the click: the spool's thin waist catches, the plug gives a little … and stops
        const ttr = A('p8', 'trick'), tf = A('p8', 'fake'), i = 3, h0 = -0.6;   // h0 puts the spool's waist on the line
        const lift = PX.map(() => null), hh = lerp(-0.9, h0, io(seg(t, ttr - 0.2, tf - 0.1))); lift[i] = hh;
        const fake = t > tf - 0.05, turn = fake ? -5 - 9 * back(seg(t, tf - 0.05, tf + 0.35)) : -5;
        return { show: ['pt'], cam: cam([2, 1.4, 0, 34, -12, 4], [2, 1.4, 0, 26, -16, 3], u), pt: { tw: 1, turn, lift, spool: i, spoolY: fake ? SHEAR - 0.8 : null, set: PX.map((x, k) => k !== i),
          pick: [PX[i], hh, sm(seg(t, s0, s0 + 0.5))], flag: PX.map((x, k) => (k === i ? (fake ? 'det' : 0) : 'okGlow')) }, window: 45, label: t > ttr - 0.1 ? ['TRICK PIN', i] : null };
      }
      case 'door': {   // would you notice? — back outside, night, the pick working in your lock; full video on the channel
        return Object.assign(night(cam([10.8, 2.0, 0, 34, 30, 7], [10.6, 1.8, 0, 22, 22, 5], u)), { show: ['mod'], mod: { pick: 1, tw: 1, jig: Math.sin(t * 15) * 0.8 } });
      }
    }
    return { show: [], cam: [0, 0, 0, 50, 0, 0] };
  }

  // white rounded label box + thin line to a dot on the part (channel style)
  function label(txt, i) {
    const [x, y] = LC.project(PX[i], SHEAR + 1.6, 0.6, LC.S.pt), bx = Math.min(840, Math.max(240, x)), by = 520, w = txt.length * 34 + 70;
    return `<g font-family="Inter, Montserrat, Arial, sans-serif"><line x1="${bx}" y1="${by + 46}" x2="${x}" y2="${y}" stroke="#fff" stroke-width="5"/><circle cx="${x}" cy="${y}" r="13" fill="#fff" stroke="#121317" stroke-width="5"/>
      <rect x="${bx - w / 2}" y="${by - 46}" width="${w}" height="92" rx="46" fill="#fff" stroke="#121317" stroke-width="6"/>
      <text x="${bx}" y="${by + 17}" text-anchor="middle" font-weight="900" font-size="50" fill="#121317">${txt}</text></g>`;
  }
  // "a hair out of line": the five drill lines, each tilted a little (exaggerated)
  function drillLines(t, s0) {
    const a = sm(seg(t, A('p4', 'holes') - 0.1, A('p4', 'holes') + 0.3)); if (a <= 0) return '';
    const tilt = [0.12, -0.18, 0.2, -0.1, 0.16]; let g = `<g opacity="${a}" stroke="#ffd43b" stroke-width="5" stroke-linecap="round">`;
    PX.forEach((x, i) => { const [x0, y0] = LC.project(x - tilt[i] * 3, -2.4, 0.6, LC.S.pt), [x1, y1] = LC.project(x + tilt[i] * 3, 8.2, 0.6, LC.S.pt); g += `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke-dasharray="18 12"/>`; });
    return g + `</g><text x="540" y="300" text-anchor="middle" font-family="Inter, Arial" font-weight="800" font-size="40" fill="#ffd43b" opacity="${a}" style="filter:drop-shadow(0 3px 4px rgba(0,0,0,.6))">(exaggerated)</text>`;
  }

  // captions: white bold words, 1–3 at a time, keywords yellow
  const YEL = ['metal', 'two', 'jam', 'perfect', 'one', 'click', 'jams', 'five', 'clicks', 'turns', 'trick', 'fake', 'notice', 'channel'];
  const chunks = []; { let cur = []; WORDS.forEach((w, i) => { cur.push(w); const nx = WORDS[i + 1];
    if (cur.length >= 3 || !nx || nx.line !== w.line || /[.,?]$/.test(w.t) || (nx.s - w.e) > 0.25) { chunks.push(cur); cur = []; } }); }
  function captions(t) {
    const c = chunks.find((ch, i) => t >= (i === 0 ? 0 : ch[0].s - 0.05) && t < (chunks[i + 1] ? Math.min(chunks[i + 1][0].s - 0.05, ch[ch.length - 1].e + 0.6) : ch[ch.length - 1].e + 0.6));
    if (!c) return '';
    const txt = c.map((w) => { const k = w.t.toLowerCase().replace(/[^a-z]/g, ''), s = w.t.replace(/\.\.\./g, '…').replace(/[.,]+$/, '').replace(/&/g, '&amp;');
      return YEL.includes(k) ? `<tspan fill="#ffd43b">${s}</tspan>` : s; }).join(' ');
    const pop = 0.9 + 0.1 * back(seg(t, c[0].s - 0.05, c[0].s + 0.12));
    return `<g transform="translate(540 1455) scale(${pop})"><text x="0" y="0" text-anchor="middle" font-family="Montserrat, Inter, Arial, sans-serif" font-weight="800" font-size="78"
      fill="#fff" stroke="rgba(0,0,0,0.6)" stroke-width="8" paint-order="stroke" style="filter:drop-shadow(0 4px 6px rgba(0,0,0,0.45))">${txt}</text></g>`;
  }
  function endCard(t) {   // owner 2026-12-06: no Related video → "FULL VIDEO ON MY CHANNEL"
    const a = back(seg(t, L0('cta') - 0.1, L0('cta') + 0.3)); if (t < L0('cta') - 0.1) return '';
    return `<g transform="translate(540 1640) scale(${a})"><rect x="-420" y="-50" width="840" height="100" rx="50" fill="#fff" stroke="#121317" stroke-width="7"/>
      <text x="0" y="18" font-family="Inter" font-weight="900" font-size="50" text-anchor="middle" fill="#121317">FULL VIDEO ON MY CHANNEL</text></g>`;
  }
  window.renderAt = (t) => {
    const st = state(t); { const [n, s0, s1] = shotAt(t), m = (s0 + s1) / 2;
      if (s1 - s0 > 3.6 && !NOPUNCH.includes(n) && t >= m) st.cam = [st.cam[0], st.cam[1], st.cam[2], st.cam[3] * 0.82, st.cam[4] + 10, st.cam[5] + 2];
      const d = st.cam[3] * 0.006; st.cam = [st.cam[0] + Math.sin(t * 0.9) * d, st.cam[1] + Math.sin(t * 0.7 + 1.3) * d * 0.7, st.cam[2], st.cam[3], st.cam[4] + Math.sin(t * 0.5) * 0.6, st.cam[5]]; }
    LC.draw(st);
    let ov = ''; const [n, s0] = shotAt(t);
    if (n === 'flaw') ov += drillLines(t, s0);
    if (st.label) ov += label(st.label[0], st.label[1]);
    ov += captions(t) + endCard(t);
    const CUTS = SH.map((x) => x[1]).filter((c) => c > 0), k = CUTS.findIndex((c) => Math.abs(t - c) < 0.1);
    if (k >= 0) ov += `<rect width="1080" height="1920" fill="#fff" opacity="${0.2 * (1 - Math.abs(t - CUTS[k]) / 0.1)}"/>`;
    svg.innerHTML = ov;
  };
  window.FILM_END = END; window.SHOTS = SH;
})();
