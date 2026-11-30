  // ===== "How ChatGPT Picks the Next Word" — scenes (lines b1..b7) =====
  const tNobody = wordT('b2', 'nobody'), tEvery = wordT('b2', 'every'), tWord = wordT('b2', 'word'), tReads = wordT('b3', 'reads'), tScores = wordT('b3', 'scores'),
    tMat = wordT('b4', 'mat'), tRug = wordT('b4', 'rug'), tMoon = wordT('b4', 'moon'), tPicks = wordT('b5', 'picks'), tNot = wordT('b5', 'but'), tThats = wordT('b5', 'thats'),
    tAdds = wordT('b6', 'adds'), tAgain = wordT('b6', 'starts'), tDozens = wordT('b6', 'dozens'), tUnder = S('b7'), tDesk = wordT('b7', 'desk');
  const END = S('b7', 1) + 0.5;
  window.FILM_PUNCH = tUnder;   // the music's beat drop lands on the under-the-desk reveal
  const SHOTS = [['desk', 0, S('b3') - 0.05], ['inside', S('b3') - 0.05, tUnder], ['under', tUnder, END]];
  window.FILM = { SHOTS, END, T };
  const REPLY = 'The sky looks blue because air scatters blue light more than red light.'.split(' ');
  const cs = (k) => `stroke="${INK}" stroke-width="${k}" paint-order="stroke"`;
  function gptScreen(t, nWords, q) {   // the chat app on Otto's monitor
    const { x, y, w, h } = SCR; let o = R(x, y, w, h, '#FFFFFF', 0) + R(x, y, w, 36, '#F1F3F5', 0);
    o += `<image href="${LOGO.chatgpt}" x="${x + 10}" y="${y + 4}" width="28" height="28"/>` + `<text x="${x + 46}" y="${y + 26}" font-family="Inter" font-weight="800" font-size="18" fill="${INK}">ChatGPT</text>`;
    o += R(x + w - 250, y + 48, 232, 40, '#E9EEF6', 0, 14) + Txt(x + w - 134, y + 74, q, 18, INK);
    const lines = []; let cur = ''; REPLY.slice(0, nWords).forEach((wd) => { if ((cur + ' ' + wd).length > 26) { lines.push(cur); cur = wd; } else cur = cur ? cur + ' ' + wd : wd; }); if (cur) lines.push(cur);
    lines.forEach((ln, i) => { o += `<text x="${x + 24}" y="${y + 126 + i * 30}" font-family="Inter" font-weight="700" font-size="21" fill="#30343C">${ln}</text>`; });
    return o;
  }
  // the imaginary tiny typist (Otto's theory), drawn in a thought bubble
  function bubble(t, a, popK) {
    if (a <= 0.01) return '';
    const sc = (0.6 + 0.4 * sp(a, 0.7)) * (1 + 0.5 * popK), op = clamp01(a * 3) * (1 - popK), fast = t > wordT('b1', 'typing') ? 1 : 0;
    let o = `<g opacity="${f(op)}" transform="translate(600 560) scale(${f(sc)})">`;
    o += Circ(-250, 330, 22, '#FFFFFF', 6) + Circ(-205, 270, 34, '#FFFFFF', 6);
    o += `<path d="M-230,-150 C-330,-150 -330,10 -240,40 C-250,150 -60,190 0,130 C80,200 260,160 250,60 C340,20 330,-130 230,-150 C210,-250 40,-260 0,-200 C-60,-260 -220,-250 -230,-150Z" fill="#FFFFFF" stroke="${INK}" stroke-width="8"/>`;
    // a mini monitor; inside it a tiny guy at a tiny keyboard, typing like mad
    o += R(-170, -170, 340, 250, '#2A2C31', 7, 14) + R(-150, -150, 300, 210, '#DDE6FF', 0);
    const hop = Math.abs(Math.sin(t * (fast ? 40 : 18))) * (fast ? 10 : 5);
    o += Circ(0, -70 - hop, 34, '#FFFFFF', 6) + Circ(-11, -74 - hop, 5, INK, 0) + Circ(11, -74 - hop, 5, INK, 0) + Pth(`M-12,${f(-56 - hop)} Q0,${f(-50 - hop)} 12,${f(-56 - hop)}`, 'none', 4);
    o += R(-18, -38 - hop, 36, 50, '#3B7BF6', 5, 14) + R(-80, 20, 160, 26, '#9AA3AD', 5, 6);
    const ax = 18 * Math.sin(t * (fast ? 60 : 25)); o += `<path d="M-14,${f(-24 - hop)} L${f(-40 + ax)},18 M14,${f(-24 - hop)} L${f(40 - ax)},18" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
    if (fast) for (let i = 0; i < 3; i++) o += Pth(`M${50 + i * 14},${-90 - i * 18} q8,-12 0,-24`, 'none', 4) + Circ(-60 - i * 10, -110 + i * 14, 5, '#7FB2FF', 3);   // speed lines + sweat
    return o + '</g>';
  }
  function sceneDesk(t) {
    let w = room(t);
    const p = seat(-10, { expr: 'smug', blink: blinkAt(t, 2.4), look: [1, -0.2] });
    p.armR = G.reach(p, 'R', [220 + 14 * Math.sin(t * 20) * (t < 1.6 ? 1 : 0.1), DESK.top - 30]); p.armL = G.reach(p, 'L', [170, DESK.top - 26]); p.handR = p.handL = 'grip';
    const q = 'why is the sky blue?'.slice(0, Math.floor(clamp01(t / 1.4) * 20));
    let n = t < tEvery ? Math.floor(clamp01((t - 1.5) / 1.2) * REPLY.length) : Math.floor(clamp01((t - tEvery) / 2.1) * REPLY.length);
    let cam = { cx: 230, cy: -430, z: 1.32 }, over = '';
    if (t > 0.8) p.expr = 'suspicious', p.face = 0.6, p.look = [1, 0];
    if (t > wordT('b1', 'typing')) p.lean = 0.12 * io(win(t, 3.3, 3.8));   // leans in, squinting at the screen
    const popK = io(win(t, tNobody, tNobody + 0.25));
    over += bubble(t, win(t, wordT('b1', 'tiny') - 0.2, wordT('b1', 'tiny') + 0.25), popK);
    if (t > tNobody) { p.expr = 'surprised'; }
    if (t > tNobody + 0.25 && t < tEvery) over += Txt(540, 520, 'NOBODY', 120, '#FFFFFF', cs(16) + ` opacity="${f(win(t, tNobody + 0.1, tNobody + 0.3))}"`);
    if (t > tEvery - 0.1) {   // close on the screen; each new word pops big
      const k = io(win(t, tEvery - 0.1, tEvery + 0.5)); cam = { cx: lerp(230, SCR.x + SCR.w / 2, k), cy: lerp(-430, SCR.y + SCR.h / 2 + 20, k), z: lerp(1.32, 2.4, k) };
      if (n > 0 && t < S('b3') - 0.2) over += Txt(540, 470, REPLY[n - 1].replace(/[.,]/g, '').toUpperCase(), 100, '#FFD21F', cs(14));
      if (t > tWord - 0.1) over += Txt(540, 1330, 'ONE WORD AT A TIME', 62, '#FFFFFF', cs(12) + ` opacity="${f(win(t, tWord - 0.1, tWord + 0.15))}"`);
    }
    w += chair(-30) + gptScreen(t, n, q) + G.draw(p);
    if (G.drawHands) w += G.drawHands(p);
    return { world: w, cam, bg: '#B9C7D8', lights: [[160, -700, 900, 0.85], [SCR.x + SCR.w / 2, SCR.y + SCR.h / 2, 500, 0.5, '#9DB4FF']], dark: 0.2, over };
  }
  // ---- inside the machine: the sentence card, candidate words, the bars, the wheel ----
  const CANDS = ['MAT', 'RUG', 'FLOOR', 'SOFA', 'BED', 'CHAIR', 'MOON', 'ROOF', 'LAP', 'PIZZA', 'BOX', 'PIANO'];
  const BARS = [['MAT', 62, '#1E9E57', tMat], ['RUG', 21, '#E07A1F', tRug], ['MOON', 0.01, '#7C8290', tMoon]];
  function sentence(t, txt, blank, y = -560, pulse = 0) {
    let o = `<g transform="translate(0 ${y})">` + R(-500, -100, 1000, 200, '#F7F8FA', 8, 26) + `<text x="-460" y="22" font-family="Inter" font-weight="900" font-size="62" fill="${INK}">${txt}</text>`;
    if (blank) o += R(270, -48, 200, 92, blank === '?' ? '#FFE38A' : '#1E9E57', 6, 14) + Txt(370, 22, blank, blank.length > 4 ? 42 : 56, blank === '?' ? INK : '#FFFFFF');
    return o + '</g>';
  }
  function wheel(t, spin, land) {   // probability wheel: MAT 62% · RUG 21% · rest 17%
    const segs = [['MAT', 0.62, '#1E9E57'], ['RUG', 0.21, '#E07A1F'], ['OTHERS', 0.17, '#9AA3AD']]; let a0 = 0, o = `<g transform="translate(0 -10) rotate(${f(spin)})">`;
    segs.forEach(([nm, fr, c]) => { const a1 = a0 + fr * 360, r = 280, p0 = [Math.sin(a0 * Math.PI / 180) * r, -Math.cos(a0 * Math.PI / 180) * r], p1 = [Math.sin(a1 * Math.PI / 180) * r, -Math.cos(a1 * Math.PI / 180) * r];
      o += `<path d="M0,0 L${f(p0[0])},${f(p0[1])} A${r},${r} 0 ${fr > 0.5 ? 1 : 0} 1 ${f(p1[0])},${f(p1[1])}Z" fill="${c}" stroke="${INK}" stroke-width="8"/>`;
      const am = (a0 + a1) / 2 * Math.PI / 180; o += `<g transform="translate(${f(Math.sin(am) * 170)} ${f(-Math.cos(am) * 170)}) rotate(${f(-spin)})">` + Txt(0, 18, nm, nm.length > 4 ? 40 : 58, '#FFFFFF', cs(8)) + '</g>'; a0 = a1; });
    o += Circ(0, 0, 40, '#FFFFFF', 8) + '</g>' + Pth('M-40,-340 L40,-340 L0,-268Z', '#E0393E', 7, '') ;
    return o;
  }
  // spin so the pointer (top) lands inside a segment: MAT spans 0..223°, RUG 223..299°
  const landAngle = (deg) => 360 - deg;
  function sceneInside(t) {
    let w = R(-3000, -3000, 6000, 6000, '#13204A', 0), over = '';
    if (t < tPicks - 0.1) {
      // b3: reads everything so far (highlight sweep) → scores every possible word (cloud) → b4: bars
      w += sentence(t, 'The cat sat on the', '?');
      const sw = io(win(t, tReads, tReads + 1.0)); if (sw > 0 && sw < 1) w += `<rect x="${f(-480 + 700 * sw - 60)}" y="-650" width="120" height="180" fill="#FFD21F" opacity="0.45"/>`;
      if (t > tReads - 0.1 && t < tScores) over += Txt(540, 1470, 'READS EVERYTHING SO FAR', 54, '#FFD21F', cs(10) + ` opacity="${f(win(t, tReads - 0.1, tReads + 0.1))}"`);
      const toBars = io(win(t, tMat - 0.4, tMat));
      CANDS.forEach((c, i) => { const ti = tScores + i * 0.12, k = sp(win(t, ti, ti + 0.3), 0.6); if (k <= 0.01 || toBars >= 1) return;
        const x = -380 + (i % 4) * 255 + 30 * Math.sin(i * 2.1), y = -260 + Math.floor(i / 4) * 170 + 20 * Math.cos(i * 1.3 + t * 2), sc = Math.round(((i * 37) % 90) / (i + 1)) + 1;
        w += `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k * (1 - toBars))})">` + R(-105, -46, 210, 92, '#F7F8FA', 6, 14) + Txt(0, 0, c, 40, INK) + Txt(0, 34, (i === 0 ? 62 : i === 1 ? 21 : i === 6 ? 0.01 : Math.max(0.1, sc / 10)).toString() + '%', 24, '#5A606C') + '</g>'; });
      if (t > tMat - 0.4) {
        BARS.forEach(([nm, pc, col, tb], i) => { const k = sp(win(t, tb - 0.05, tb + 0.35), 0.6); if (k <= 0.01) return;
          const x = -300 + i * 300, hgt = Math.max(6, 6.5 * pc) * k;
          w += R(x - 90, 200 - hgt, 180, hgt, col, 7, 10) + Txt(x, 258, nm, 54, '#FFFFFF', cs(10)) + Txt(x, 200 - hgt - 30, (pc < 1 ? '0.01' : pc) + '%', 60, '#FFFFFF', cs(10)); });
        over += Txt(540, 1480, '(example numbers)', 30, '#AFC2FF');
        [['VERY LIKELY', tMat + 0.7, '#3FD47F'], ['MAYBE', tRug + 0.5, '#FFB15C'], ['ALMOST NEVER', tMoon + 0.45, '#E0393E']].forEach(([s, ts, c], i) => {
          const nx = BARS[i + 1] ? BARS[i + 1][3] : tPicks; if (t > ts - 0.1 && t < nx) over += Txt(540, 300, s, 96, c, cs(14) + ` opacity="${f(win(t, ts - 0.1, ts + 0.1))}"`); });
      }
    } else if (t < tAdds - 0.15) {
      // b5: it picks one — usually the top one (spin 1 → MAT), but not always (spin 2 → RUG) → two different answers
      w += sentence(t, 'The cat sat on the', '?', -620);
      const s1 = io(win(t, tPicks, tPicks + 0.8)), s2 = io(win(t, tNot, tNot + 0.85));
      const spin = lerp(0, 720 + landAngle(110), s1) + lerp(0, 720 + landAngle(258) - landAngle(110), s2);
      if (t < tThats - 0.1) {
        w += wheel(t, spin);
        if (s1 >= 1 && t < tNot) over += Txt(540, 300, 'MAT', 120, '#3FD47F', cs(16));
        if (s2 >= 1) over += Txt(540, 300, 'RUG?!', 120, '#FFB15C', cs(16));
        if (t > wordT('b5', 'usually') - 0.1 && t < tNot) over += Txt(540, 1490, 'USUALLY THE TOP ONE', 56, '#FFFFFF', cs(10) + ` opacity="${f(win(t, wordT('b5', 'usually') - 0.1, wordT('b5', 'usually') + 0.1))}"`);
        if (t > tNot + 0.1) over += Txt(540, 1490, 'BUT NOT ALWAYS', 64, '#FFB15C', cs(12));
      } else {
        const k1 = sp(win(t, tThats, tThats + 0.3), 0.6), k2 = sp(win(t, tThats + 0.35, tThats + 0.65), 0.6);
        const card = (y, ans, c, k) => k <= 0.01 ? '' : `<g transform="translate(0 ${y}) scale(${f(k)})">` + R(-470, -90, 940, 180, '#FFFFFF', 7, 22) + `<image href="${LOGO.chatgpt}" x="-440" y="-36" width="72" height="72"/>` + `<text x="-340" y="20" font-family="Inter" font-weight="800" font-size="52" fill="${INK}">…sat on the <tspan fill="${c}">${ans}</tspan>.</text></g>`;
        w += card(-150, 'mat', '#1E9E57', k1) + card(150, 'rug', '#E07A1F', k2);
        if (t > wordT('b5', 'different') - 0.1) over += Txt(540, 1490, 'SAME QUESTION, DIFFERENT ANSWERS', 46, '#FFD21F', cs(10));
      }
    } else {
      // b6: adds that word → starts again → dozens of times a second
      const fly = io(win(t, tAdds - 0.1, tAdds + 0.35));
      if (t < tAgain) w += sentence(t, 'The cat sat on the', fly >= 1 ? 'MAT' : '?') + (fly < 1 ? `<g transform="translate(${f(lerp(0, 370, fly))} ${f(lerp(100, -560, fly))}) scale(${f(lerp(1.4, 1, fly))})">` + R(-100, -46, 200, 92, '#1E9E57', 6, 14) + Txt(0, 20, 'MAT', 56, '#FFFFFF') + '</g>' : '');
      else {
        const fast = t > tDozens - 0.1, rate = fast ? 18 : 3.5, n = Math.floor((t - tAgain) * rate);
        const words = 'The cat sat on the mat and looked at the dog like it owned the whole house because honestly it did and nobody argued with it ever again'.split(' ');
        const shown = words.slice(0, Math.min(words.length, 6 + n)), lines = []; let cur = '';
        shown.forEach((wd) => { if ((cur + ' ' + wd).length > 22) { lines.push(cur); cur = wd; } else cur = cur ? cur + ' ' + wd : wd; }); lines.push(cur);
        w += R(-500, -700, 1000, 120 + lines.length * 80, '#F7F8FA', 8, 26);
        lines.forEach((ln, i) => { w += `<text x="-460" y="${-610 + i * 80}" font-family="Inter" font-weight="900" font-size="60" fill="${INK}">${ln}</text>`; });
        w += R(-460 + 0, -700 + 120 + lines.length * 80 - 30, 0, 0, 'none', 0);
        // the loop arrow: read → score → pick → add
        const ang = (t - tAgain) * (fast ? 900 : 260);
        w += `<g transform="translate(0 180) rotate(${f(ang)})"><path d="M0,-120 A120,120 0 1 1 -85,-85" fill="none" stroke="#FFD21F" stroke-width="22" stroke-linecap="round"/>` + Pth('M-125,-115 L-50,-125 L-88,-50Z', '#FFD21F', 0) + '</g>';
        if (fast) over += Txt(540, 290, 'DOZENS PER SECOND', 80, '#FFD21F', cs(12));
        else over += Txt(540, 290, 'AGAIN', 90, '#FFFFFF', cs(12));
      }
    }
    return { world: w, cam: { cx: 0, cy: -150, z: 1.0 }, bg: '#13204A', lights: [[0, -200, 1300, 0.8, '#C8D6FF']], dark: 0.08, over };
  }
  // b7: Otto under the desk with a flashlight, checking for the tiny person → deadpan stare at camera
  function sceneUnder(t) {
    let w = room(t, 1);
    w += R(DESK.x0 + 50, DESK.top + 40, DESK.x1 - DESK.x0 - 100, -DESK.top - 40, '#1A1C22', 0);   // the dark space under the desk
    const look = t > tDesk - 0.15;
    const p = { x: 170, y: 110, s: 1, dir: 1, crouch: 1, lean: 1.1, face: look ? 0 : 0.85, look: look ? [0, 0] : [1, 0], expr: look ? 'deadpan' : 'suspicious', ...H.standLegs(34), outfit: OTTO, blink: 0, headTilt: look ? -0.25 : 0 };
    p.armR = { x: 80, y: 20, bend: -0.2 }; p.handR = 'grip'; p.armL = { x: -40, y: 80 };
    const hp = G.handPos ? G.handPos(p, 'R') : [260, -60];
    const sweep = Math.sin((t - tUnder) * 5) * 0.25;
    w += `<path d="M${f(hp[0])},${f(hp[1])} L${f(hp[0] + 520)},${f(hp[1] - 120 + 160 * sweep)} L${f(hp[0] + 520)},${f(hp[1] + 60 + 160 * sweep)}Z" fill="#FFF3A8" opacity="0.55"/>`;
    w += G.draw(p);
    if (G.drawHands) w += G.drawHands(p);
    w += `<g transform="translate(${f(hp[0])} ${f(hp[1])}) rotate(${f(10 + 20 * sweep)})">` + R(-4, -14, 64, 28, '#3A3E48', 5, 6) + R(56, -18, 18, 36, '#F2C230', 5, 4) + '</g>';
    const cam = { cx: lerp(330, 300, io(win(t, tUnder, END))), cy: -60, z: lerp(1.75, 1.95, io(win(t, tUnder, END))) };
    return { world: w, cam, bg: '#B9C7D8', lights: [[450, -100, 500, 0.9, '#FFF3A8'], [400, -800, 900, 0.5]], dark: 0.45, over: '' };
  }
  const scene = (sh, t) => sh === 'desk' ? sceneDesk(t) : sh === 'inside' ? sceneInside(t) : sceneUnder(t);
