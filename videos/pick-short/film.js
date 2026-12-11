/* Lock-picking Short (2026-12-06; v6 2026-12-08: reference script, 2 cuts, Alex voice, no sfx) — "Two bits of metal can open your front door." Realistic code-built 3D (engine from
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
  // v6 (owner 2026-12-08): the reference's script line by line, ONLY 2 HARD CUTS like the reference:
  // door (hook) → push into the keyhole → CUT 1 → one long continuous cutaway (all the picking) → CUT 2 → door (end = frame 0, loops)
  // v14 (owner 2026-12-11 "you didn't even change the start"): open IN THE MIDDLE — frame 0 is the bright cutaway with the
  // jammed pin already fighting the pick ("That one pin is jammed tight… the binding pin"), THEN the promise; the end dives
  // back into the keyhole on "So..." so the loop lands on frame 0.
  const CUT1 = 0, CUT2 = L0('e1') - 0.15, END = Math.min(36.0, L1('e1') + 0.25), DIVE = A('e1', 'so') - 0.1;
  const SH = [['inside', 0], ['door', CUT2], ['dive', DIVE]];
  const EDGE = (t) => Math.min(1, t / 0.6, (END - t) / 0.6);   // drift fades to 0 at both ends → last frame IS the first frame
  const shotAt = (t) => { let k = 0; for (let i = 0; i < SH.length; i++) if (t >= SH[i][1]) k = i; return [SH[k][0], SH[k][1], k + 1 < SH.length ? SH[k + 1][1] : END]; };
  const NIGHT = 0x0d1422;
  const wob = (t, a) => [Math.sin(t * 2.3) * a * EDGE(t), Math.sin(t * 1.7 + 1) * a * 0.7 * EDGE(t)];
  const I0 = ORDER[0], I1 = ORDER[1], REST = -0.9;
  // one continuous camera path through the cutaway (eased between keys, never jumps)
  const KEYS = [
    [0, [0, 1.3, 0, 27, 7, 3]], [L0('h1') - 0.2, [0, 1.2, 0, 31, 6, 3]], [L1('h1'), [0, 1.6, 0, 58, 24, 8]],
    [A('p1', 'wrench'), [0, 0.8, 0, 42, 10, 3]], [A('p1', 'except'), [0, 1.0, 0, 38, 8, 3]],
    [A('p3', 'binding'), [0, 1.2, 0, 32, 6, 3]], [A('p3', 'push'), [0, 1.0, 0, 28, 10, 3]], [A('p4', 'click') + 0.6, [0, 1.0, 0, 27, 12, 3]],
    [A('p5', 'different'), [-1.2, 1.0, 0, 29, 14, 3]], [A('p6', 'too') + 0.3, [-1.5, 1.0, 0, 28, 16, 3]],
    [A('p7', 'every'), [-1.0, 0.9, 0, 32, 14, 4]], [A('p7', 'turn') - 0.1, [0, 0.8, 0, 38, 14, 5]], [L1('p7'), [-0.5, 0.5, 0, 50, 30, 12]], [CUT2, [-0.5, 0.45, 0, 52, 31, 12]]];
  function camAt(t) {
    if (t <= KEYS[0][0]) return KEYS[0][1].slice();
    for (let k = 0; k < KEYS.length - 1; k++) if (t < KEYS[k + 1][0]) return cam(KEYS[k][1], KEYS[k + 1][1], seg(t, KEYS[k][0], KEYS[k + 1][0]));
    return KEYS[KEYS.length - 1][1].slice();
  }
  const near = (i) => KT[i] + 0.25;   // an easy pin pushes right up (past the line), then springs back down

  function inside(t) {
    const set = PX.map(() => false), lift = PX.map(() => null), flag = PX.map(() => 0);
    let px = PX[0], ph = REST, pin = 1, label = null, shear = 0;
    const tw = 1, turn0 = -4;
    // HOOK (frame 0): the pick shoves the binding pin and it won't budge (shaking, red)
    const H1 = L0('h1');
    if (t < L1('h1')) { px = PX[I0]; const strain = 1 - sm(seg(t, H1 - 0.2, H1 + 0.3)); ph = REST + (0.13 + 0.035 * Math.sin(t * 47)) * strain; if (strain > 0) lift[I0] = REST + (0.07 + 0.05 * Math.sin(t * 47)) * strain; }
    if (t >= L1('h1')) px = lerp(PX[I0], PX[0], io(seg(t, L1('h1'), A('p1', 'they') - 0.2)));
    flag[I0] = 'blocked';
    // "they all push up easily": the pick bumps pins 0,1,3,4 and each springs straight back down
    const ta = A('p1', 'they'), tb = A('p1', 'except'), easy = [0, 1, 3, 4], dt = (tb - ta) / easy.length;
    easy.forEach((k, n) => { const a = ta + n * dt, u = seg(t, a, a + dt);
      if (t >= a - dt * 0.3) px = lerp(n ? PX[easy[n - 1]] : PX[0], PX[k], io(seg(t, a - dt * 0.3, a)));
      if (u > 0 && u < 1) { ph = lerp(REST, near(k), Math.sin(Math.PI * u)); lift[k] = ph; } });
    // "except one": the pick slides to the binding pin and it won't move
    if (t >= tb - 0.05) { px = lerp(PX[4], PX[I0], io(seg(t, tb - 0.05, tb + 0.35))); ph = REST + 0.15 * Math.sin(Math.PI * seg(t, tb + 0.35, tb + 0.75)); }
    if (t >= A('p1', 'one') - 0.05) flag[I0] = 'blocked';
    if ((t >= A('p2', 'binding') - 0.1 && t < H1 - 0.05) || (t >= A('p3', 'binding') - 0.1 && t < A('p4', 'click'))) label = ['BINDING PIN', I0];
    // "push it up with the pick" … "you'll hear a click" → set
    const tp = A('p3', 'push'), tc = A('p4', 'click');
    if (t >= tp && t < tc) { ph = lerp(REST, KT[I0] - 0.12, io(seg(t, tp, A('p3', 'pick') + 0.4))); lift[I0] = ph; }
    if (t >= tc) { set[I0] = true; flag[I0] = 'okGlow'; ph = REST; shear = sm(seg(t, tc, tc + 0.2)) * (1 - sm(seg(t, tc + 0.9, tc + 1.4))); }
    // "a different pin starts binding" → "back and forth" → "push it up too" → set
    const td = A('p5', 'different'), tbk = A('p6', 'back'), tn = A('p6', 'next'), tp2 = A('p6', 'push'), tt = A('p6', 'too') + 0.25;
    if (t >= td - 0.05) flag[I1] = t >= tt ? 'okGlow' : 'blocked';
    if (t >= tbk) { const u = seg(t, tbk, tn); px = lerp(PX[I0], PX[I1], io(u)) + 1.1 * Math.sin(u * Math.PI * 4) * (1 - u); ph = REST + 0.18 * Math.abs(Math.sin(u * Math.PI * 4)) * (1 - u); }
    if (t >= tp2 && t < tt) { ph = lerp(REST, KT[I1], io(seg(t, tp2, tt))); lift[I1] = ph; }
    if (t >= tt) { set[I1] = true; ph = REST; }
    // "once every pin has clicked, one by one" → the last three, quick
    const tr0 = A('p7', 'every'), tr1 = A('p7', 'the') - 0.1, rest3 = [ORDER[2], ORDER[3], ORDER[4]], d3 = (tr1 - tr0) / 3;
    rest3.forEach((i, n) => { const a = tr0 + n * d3, b = a + d3 * 0.75, prev = n ? PX[rest3[n - 1]] : PX[I1];
      if (t >= a - d3 * 0.25) px = lerp(prev, PX[i], io(seg(t, a - d3 * 0.25, a)));
      if (t >= a && t < b) { ph = lerp(REST, KT[i], io(seg(t, a, b))); lift[i] = ph; }
      if (t >= b) { set[i] = true; flag[i] = 'okGlow'; if (n === 2) ph = REST; } });
    PX.forEach((x, k) => { if (set[k]) flag[k] = 'okGlow'; });
    // "the wrench can finally turn, and the lock opens" (pick slides out first)
    const tT = A('p7', 'turn'), all = set.every(Boolean), out = sm(seg(t, tT - 0.5, tT - 0.15));
    const turn = all ? lerp(-7, -90, io(seg(t, tT - 0.1, tT + 0.8))) : turn0 + (set[I0] ? -1 : 0) + (set[I1] ? -1 : 0);
    if (all) shear = Math.max(shear, 1 - sm(seg(t, tT + 0.6, A('p7', 'magic') + 0.4)));
    return { show: ['pt'], cam: camAt(t), pt: { tw, turn, lift, set, pick: out < 1 ? [px, ph, pin * (1 - out)] : null, flag, shear }, window: 45, label };
  }

  function state(t) {
    const [name, s0, s1] = shotAt(t), u = seg(t, s0, s1);
    const night = (c) => ({ dusk: 1, sky: NIGHT, torch: [10.5 + wob(t, 0.35)[0], 2 + wob(t, 0.35)[1], 0], aperture: 0.0002, cam: c });
    switch (name) {
      case 'hook':   // frame 0: tools already in OUR door's keyhole, raking (data: viewers leave in second 1)
        return Object.assign(night(cam([11.0, 1.4, 0, 24, 24, 6], [10.8, 1.6, 0, 17, 18, 5], u)), { show: ['mod'], mod: { pick: 0.86 + 0.14 * Math.cos(t * 9), tw: 1, jig: 3.2 * Math.sin(t * 19) } });
      case 'dive':   // "So..." — push into the keyhole → loops to frame 0 (inside)
        return Object.assign(night(cam([10.8, 1.6, 0, 17, 18, 5], [10.5, 2.0, 0, 5, 4, 1], u)), { show: ['mod'], mod: { pick: 1, tw: 1, jig: Math.sin(t * 19) * 0.6 } });
      case 'inside': return inside(t);
      case 'door':   // "Now you can break into Ethan's room easily." — back outside; ends EXACTLY on the hook's first frame (loop)
        return Object.assign(night(cam([11.0, 1.4, 0, 24, 24, 6], [10.8, 1.6, 0, 17, 18, 5], u)), { show: ['mod'], mod: { pick: 0.86 + 0.14 * Math.cos(t * 9), tw: 1, jig: 3.2 * Math.sin(t * 19) } });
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
  const YEL = ['pick', 'wrench', 'binding', 'seconds', '20', '30', 'five', 'one', 'jammed', 'click', 'clicked', 'unlocked', 'different', 'turn', 'opens', 'magic', 'ethans', 'moms'];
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
  // v12 hook (2026-12-08): the promise is READABLE on frame 0 (big title, same words as the thumbnail), so a viewer who
  // decides in the first second knows exactly what they get. Word captions stay off while it is up.
  const TITLE_IN = L0('h1') - 0.1, TITLE_END = L1('h1') + 0.15;
  function title(t) {
    if (t < TITLE_IN || t >= TITLE_END + 0.2) return '';
    const out = seg(t, TITLE_END, TITLE_END + 0.2), sc = (0.6 + 0.4 * back(seg(t, TITLE_IN, TITLE_IN + 0.3)) + 0.025 * Math.sin(t * 6)) * (1 - 0.35 * out), op = sm(seg(t, TITLE_IN, TITLE_IN + 0.12)) * (1 - out);
    const T1 = (str, c, y, fs) => `<text x="540" y="${y}" text-anchor="middle" font-family="Inter, Arial" font-weight="900" font-size="${fs}" fill="${c}" stroke="#121317" stroke-width="24" paint-order="stroke">${str}</text>`;
    return `<g opacity="${op}" transform="translate(540 390) scale(${sc}) rotate(-3) translate(-540 -390)">${T1('HOW TO PICK A LOCK', '#FFFFFF', 345, 92)}${T1('IN 30 SECONDS', '#FFD21F', 465, 112)}</g>`;
  }
  function hookText(t) {
    const a = 1 - sm(seg(t, L0('h1') - 0.25, L0('h1') - 0.05)); if (a <= 0) return '';
    const sc = 1 + 0.03 * Math.sin(t * 7), [x, y] = LC.project(PX[I0], SHEAR + 3.4, 0.6, LC.S.pt), by = 410 + 14 * Math.sin(t * 8);
    const T1 = (str, c, yy, fs) => `<text x="540" y="${yy}" text-anchor="middle" font-family="Inter, Arial" font-weight="900" font-size="${fs}" fill="${c}" stroke="#121317" stroke-width="22" paint-order="stroke">${str}</text>`;
    let o = `<g opacity="${a}"><g transform="translate(540 260) scale(${sc}) rotate(-2) translate(-540 -260)">${T1("YOUR LOCK'S", '#FFFFFF', 230, 104)}${T1('WEAK SPOT', '#FFD21F', 345, 124)}</g>`;
    if (!(t >= A('p2', 'binding') - 0.1)) o += `<path d="M${x} ${by} L${x} ${Math.max(by + 40, y - 70)}" stroke="#FFD21F" stroke-width="16" stroke-linecap="round" style="filter:drop-shadow(0 3px 4px rgba(0,0,0,.6))"/><path d="M${x - 40} ${Math.max(by + 40, y - 70) - 20} L${x} ${Math.max(by + 40, y - 70) + 30} L${x + 40} ${Math.max(by + 40, y - 70) - 20}" fill="#FFD21F" stroke="#121317" stroke-width="5"/>`;
    return o + '</g>';
  }
  // v13 (hook playbook 2026-12-11): a MECHANISM that pulls to the end — a 30-second countdown (real seconds of the 1.2× final)
  // + five pin dots that turn green as each pin clicks. When the lock opens the clock stops green: "beat the clock".
  const SPEED = 1.2, T_OPEN = A('p7', 'opens');
  function hud(t, st) {
    const a = sm(seg(t, TITLE_END - 0.1, TITLE_END + 0.25)) * (1 - sm(seg(t, END - 0.4, END - 0.05))); if (a <= 0) return '';
    const tt = Math.max(0, Math.min(t, T_OPEN) - TITLE_END), rem = Math.max(0, Math.ceil(30 - tt / SPEED - 1e-6)), open = t >= T_OPEN;
    const n = st.pt && st.pt.set ? st.pt.set.filter(Boolean).length : (t >= CUT2 ? 5 : 0);
    const pop = open ? 1 + 0.18 * Math.sin(Math.PI * seg(t, T_OPEN, T_OPEN + 0.35)) : 1 + 0.06 * Math.max(0, 1 - ((30 - tt / SPEED) % 1) * 4);
    const col = open ? '#2FBF71' : (rem <= 5 ? '#E0393E' : '#121317');
    let o = `<g opacity="${a}" font-family="Inter, Arial" transform="translate(540 250) scale(${pop})">`;
    o += `<rect x="-200" y="-62" width="400" height="124" rx="62" fill="#fff" stroke="#121317" stroke-width="7"/>`;
    o += `<circle cx="-128" cy="0" r="36" fill="none" stroke="${col}" stroke-width="8"/><line x1="-128" y1="0" x2="-128" y2="-24" stroke="${col}" stroke-width="7" stroke-linecap="round" transform="rotate(${(tt / SPEED) * 12} -128 0)"/><rect x="-138" y="-50" width="20" height="10" rx="4" fill="${col}"/>`;
    o += `<text x="40" y="30" text-anchor="middle" font-weight="900" font-size="86" fill="${col}">0:${String(rem).padStart(2, '0')}</text></g>`;
    o += `<g opacity="${a}" transform="translate(540 362)">`;
    for (let k = 0; k < 5; k++) { const on = k < n; o += `<circle cx="${(k - 2) * 62}" cy="0" r="${on ? 22 : 19}" fill="${on ? '#2FBF71' : 'rgba(255,255,255,0.35)'}" stroke="#121317" stroke-width="5"/>`; }
    return o + `</g>`;
  }
  window.renderAt = (t) => {
    const st = state(t); { const [n, s0, s1] = shotAt(t), m = (s0 + s1) / 2;
            const d = st.cam[3] * 0.006 * EDGE(t); st.cam = [st.cam[0] + Math.sin(t * 0.9) * d, st.cam[1] + Math.sin(t * 0.7 + 1.3) * d * 0.7, st.cam[2], st.cam[3], st.cam[4] + Math.sin(t * 0.5) * 0.6 * EDGE(t), st.cam[5]]; }
    LC.draw(st);
    let ov = ''; const [n, s0] = shotAt(t);
        if (st.label) ov += label(st.label[0], st.label[1]);
    ov += hookText(t); ov += title(t); if (t < TITLE_IN || t >= TITLE_END) ov += captions(t);
    ov += hud(t, st);
    const CUTS = [CUT2], k = CUTS.findIndex((c) => Math.abs(t - c) < 0.1);
    if (k >= 0) ov += `<rect width="1080" height="1920" fill="#fff" opacity="${0.2 * (1 - Math.abs(t - CUTS[k]) / 0.1)}"/>`;
    if (t > END - 0.12) ov += `<rect width="1080" height="1920" fill="#fff" opacity="${0.25 * seg(t, END - 0.12, END)}"/>`;
    svg.innerHTML = ov;
  };
  window.FILM_END = END; window.SHOTS = SH;
})();
