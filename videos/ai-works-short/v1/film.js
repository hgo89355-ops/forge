/* "How AI Actually Works in 30 Seconds" — Short, 1080×1920. window.renderAt(t). Script: ../SCRIPT.md (lines a1..a7). */
(function () {
  const T = window.LL_LINES, WORDS = window.LL_WORDS, H = window.History2D, G = window.Guide2D;
  const { f, clamp01, win, lerp, io, sp, bump, noise, blinkAt } = H.util;
  const { R, Pth, Circ, Txt, view, lighting } = H;
  const INK = '#121317', W = 1080, HH = 1920;
  const S = (id, k = 0) => T[id][k];
  const wordT = (id, txt) => { const w = WORDS.find((q) => q.line === id && q.t.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(txt)); return w ? w.s : T[id][0]; };
  const OTTO = { gear: true };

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
  const SEATY = -70;
  const seat = (x, extra) => Object.assign({ x, y: SEATY, s: 1, dir: 1, face: 0.35, sit: 1, legL: { x: 95, y: 150 - SEATY, bend: 0.5 }, legR: { x: 125, y: 150 - SEATY, bend: 0.5 }, outfit: OTTO }, extra);
  // ===== "How AI Actually Works in 30 Seconds" — scenes (lines a1..a7) =====
  const tType = S('a1'), tDone = wordT('a1', 'two'), tHow = S('a2'), tRead = S('a3'), tGame = S('a4'), tDials = S('a5'), tPredict = S('a6'), tMakes = S('a7'), tPaper = S('a7', 1) + 0.04, tCheese = tPaper + 0.18;
  const END = tPaper + 0.85;   // owner 2026-12-01: the homework flash is VERY short (rewatch bait)
  window.FILM_NOCAP = tPaper;
  window.FILM_PUNCH = tCheese;   // the music's beat drop lands on the F slam
  const SHOTS = [['desk', 0, tRead - 0.05], ['brain', tRead - 0.05, tGame - 0.05], ['game', tGame - 0.05, tDials - 0.05], ['dials', tDials - 0.05, tPredict - 0.05], ['desk2', tPredict - 0.05, tPaper], ['paper', tPaper, END]];
  window.FILM = { SHOTS, END, T };
  const ESSAY = ['The Moon orbits Earth', 'every 27 days.', 'It is made of cheese,', 'mostly cheddar.'];   // the screen only ever shows the TRUE first sentence
  function chatScreen(t, u, typing) {   // the chat app on Otto's monitor: his prompt, then the essay (u = 0..1 written)
    const { x, y, w, h } = SCR; let o = R(x, y, w, h, '#F7F8FA', 0) + R(x, y, w, 34, '#3B5BA8', 0) + Txt(x + 60, y + 24, 'AI CHAT', 18, '#FFFFFF');
    const q = 'write my essay'.slice(0, Math.floor(typing * 14));
    o += R(x + w - 230, y + 46, 210, 40, '#DDE6FF', 0, 12) + Txt(x + w - 125, y + 72, q, 18, INK);
    const nWords = Math.floor(u * 7); let k = 0;
    ESSAY.forEach((ln, i) => { const ws = ln.split(' '), shown = ws.filter(() => k++ < nWords).join(' '); if (shown) o += `<text x="${x + 24}" y="${y + 120 + i * 30}" font-family="Inter" font-weight="700" font-size="20" fill="#3A3E48">${shown}</text>`; });
    return o;
  }
  function sceneDesk(t, second) {
    let w = room(t);
    const p = seat(-10, { expr: 'smug', blink: blinkAt(t, 2.4), look: [1, -0.2] });
    const typing = second ? 1 : clamp01((t - tType) / 1.2), u = second ? io(win(t, tPredict, tPredict + 3.6)) : io(win(t, tDone - 0.1, tDone + 0.6));
    p.armR = G.reach(p, 'R', [220 + 14 * Math.sin(t * 20) * (typing < 1 ? 1 : 0.2), DESK.top - 30]); p.armL = G.reach(p, 'L', [170, DESK.top - 26]); p.handR = p.handL = 'grip';
    let scr = chatScreen(t, u, typing), over = '';
    let cam = { cx: 230, cy: -430, z: 1.32 };
    if (!second) {
      if (t > tDone + 0.3) p.expr = 'smug';
      if (t > tHow - 0.1) { p.expr = 'suspicious'; const k = io(win(t, tHow, tRead - 0.05)); cam = { cx: lerp(230, SCR.x + SCR.w / 2, k), cy: lerp(-430, SCR.y + SCR.h / 2, k), z: lerp(1.32, 3.2, k) }; }
      else cam = { cx: lerp(260, 230, io(win(t, 0, 1.5))), cy: -430, z: lerp(1.45, 1.32, io(win(t, 0, 1.5))) };
      if (t > tDone - 0.05 && t < tHow) over += Txt(540, 420, '2 SECONDS', 96, '#FFD21F', `stroke="${INK}" stroke-width="14" paint-order="stroke" opacity="${f(win(t, tDone, tDone + 0.2) * (1 - win(t, tHow - 0.3, tHow)))}"`);
    } else {
      // "It predicts them, one word at a time": close on the screen, each new word pops big
      const k = io(win(t, tPredict, tPredict + 0.6)); cam = { cx: lerp(230, SCR.x + SCR.w / 2, k * 0.8), cy: lerp(-430, -470, k), z: lerp(1.32, 2.0, k) };
      const words = ESSAY.join(' ').split(' '), n = Math.floor(u * 7), cur = words[Math.max(0, n - 1)];
      if (t < tMakes && n > 0) over += Txt(540, 470, cur.toUpperCase(), 110, '#FFFFFF', `stroke="${INK}" stroke-width="16" paint-order="stroke"`);
      if (t > tMakes) { p.expr = 'worried'; over += Txt(540, 430, 'IT MAKES THINGS UP', 70, '#E0393E', `stroke="${INK}" stroke-width="12" paint-order="stroke" opacity="${f(win(t, tMakes, tMakes + 0.2))}"`); }
    }
    w += chair(-30) + scr + G.draw(p);
    if (G.drawHands) w += G.drawHands(p);
    return { world: w, cam, bg: '#B9C7D8', lights: [[160, -700, 900, 0.85], [SCR.x + SCR.w / 2, SCR.y + SCR.h / 2, 500, 0.5, '#9DB4FF']], dark: 0.2, over };
  }
  // inside the AI: a glowing brain-box; books and pages pour in from everywhere
  function brainBox(cx, cy, s, glow) {
    let o = `<g transform="translate(${cx} ${cy}) scale(${s})">` + R(-200, -150, 400, 300, '#1B2550', 9, 40) + `<rect x="-200" y="-150" width="400" height="300" rx="40" fill="none" stroke="#8FB2FF" stroke-width="6" opacity="${f(0.4 + 0.6 * glow)}"/>`;
    for (let i = 0; i < 18; i++) { const x = -150 + (i % 6) * 60, y = -90 + Math.floor(i / 6) * 90; o += Circ(x, y, 12, (i * 7) % 3 ? '#8FB2FF' : '#FFD21F', 3); if (i % 6 < 5) o += `<path d="M${x + 12},${y} L${x + 48},${y}" stroke="#4E6BC4" stroke-width="4"/>`; }
    return o + '</g>';
  }
  function sceneBrain(t) {
    const u = t - tRead; let w = R(-3000, -3000, 6000, 6000, '#0E1633', 0);
    for (let i = 0; i < 40; i++) {   // pages and books flying into the box
      const ph = ((u * 0.9 + i / 40) % 1), ang = i * 2.399, r0 = 1100, r = lerp(r0, 60, io(ph));
      const x = Math.cos(ang) * r, y = Math.sin(ang) * r * 1.4, rot = (i * 53 + u * 120) % 360, book = i % 3 === 0;
      w += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(lerp(2.0, 0.4, ph))})" opacity="${f(1 - ph * 0.6)}">` + (book ? R(-50, -36, 100, 72, ['#E0393E', '#3B7BF6', '#1E9E57'][i % 3], 5, 6) + R(-44, -28, 10, 56, '#F4F1EA', 0) : R(-40, -52, 80, 104, '#F7F8FA', 5, 6) + R(-28, -36, 56, 6, '#9AA3AD', 0) + R(-28, -22, 44, 6, '#9AA3AD', 0) + R(-28, -8, 52, 6, '#9AA3AD', 0)) + '</g>';
    }
    w += brainBox(0, 0, 1.9 + 0.08 * Math.sin(u * 8), 0.5 + 0.5 * Math.sin(u * 6));
    const life = Math.round(lerp(1, 3000, io(win(t, wordT('a3', 'thousands') - 0.3, wordT('a3', 'thousands') + 0.9))));
    let over = Txt(540, 380, life.toLocaleString('en-US') + ' LIFETIMES', 80, '#FFD21F', `stroke="${INK}" stroke-width="12" paint-order="stroke" opacity="${f(win(t, wordT('a3', 'thousands') - 0.3, wordT('a3', 'thousands')))}"`);
    ['BOOKS', 'WEBSITES', 'EVERYTHING'].forEach((s, i) => { const tw = wordT('a3', s.toLowerCase()), a = win(t, tw - 0.05, tw + 0.15); if (a > 0) over += Txt(540, 1380, s, 96, '#FFFFFF', `stroke="${INK}" stroke-width="12" paint-order="stroke" opacity="${f(a * (1 - win(t, tw + 0.6, tw + 0.8)))}"`); });
    return { world: w, cam: { cx: 0, cy: -60, z: lerp(0.8, 1.0, io(win(t, tRead, tGame))) }, bg: '#0E1633', lights: [[0, 0, 1200, 0.8, '#8FB2FF']], dark: 0.1, over };
  }
  // the guessing game: many quick rounds flick by ("billions of times"), then one slowed down:
  // "The cat sat on the [hidden]" → DOG ✗, MOON ✗, MAT ✓
  const ROUNDS = [['Once upon a', 'TIME'], ['Thank you very', 'MUCH'], ['The sky is', 'BLUE'], ['Happy birthday to', 'YOU'], ['Peanut butter and', 'JELLY'], ['See you', 'LATER']];
  function sceneGame(t) {
    let w = R(-3000, -3000, 6000, 6000, '#13204A', 0);
    const tHide = wordT('a4', 'hide'), tG = [wordT('a4', 'word'), wordT('a4', 'and') + 0.1, S('a4', 1) - 0.3];
    let over = '';
    if (t < tHide - 0.1) {   // fast rounds: sentence + its answer, flipping every 0.33 s
      const fast = clamp01((t - wordT('a4', 'guessing')) / 0.3), per = fast > 0 ? 0.33 : 99, i = Math.floor(Math.max(0, t - wordT('a4', 'guessing')) / per) % ROUNDS.length;
      const [sen, ans] = fast > 0 ? ROUNDS[i] : ['The cat sat on the', '?'], ph = fast > 0 ? ((t - wordT('a4', 'guessing')) / per) % 1 : 1;
      w += `<g transform="translate(0 ${f(-340)}) scale(${f(0.92 + 0.08 * sp(ph, 0.8))})">` + R(-480, -120, 960, 240, '#F7F8FA', 8, 26) + Txt(-90, 20, sen, 64, INK) + R(260, -50, 200, 90, ans === '?' ? '#FFE38A' : '#1E9E57', 6, 14) + Txt(360, 22, ans, ans.length > 4 ? 40 : 54, ans === '?' ? INK : '#FFFFFF') + '</g>';
      const reps = Math.round(lerp(1, 1e9, Math.pow(io(win(t, wordT('a4', 'billions') - 0.2, tHide)), 2)));
      if (t > wordT('a4', 'billions') - 0.2) over += Txt(540, 520, 'GAME #' + reps.toLocaleString('en-US'), 76, '#FFD21F', `stroke="${INK}" stroke-width="12" paint-order="stroke"`);
    } else {
      const cover = sp(win(t, tHide - 0.1, tHide + 0.25), 0.7);
      w += `<g transform="translate(0 -340)">` + R(-480, -120, 960, 240, '#F7F8FA', 8, 26) + Txt(-90, 20, 'The cat sat on the', 64, INK) + R(260, -50, 200, 90, '#1E9E57', 6, 14) + Txt(360, 22, 'MAT', 54, '#FFFFFF');
      w += `<g transform="translate(360 ${f(lerp(-260, -5, cover))})">` + R(-112, -55, 224, 110, '#FFE38A', 7, 14) + Txt(0, 22, '?', 64, INK) + '</g></g>';
      over += Txt(540, 520, 'HIDE THE NEXT WORD', 60, '#FFD21F', `stroke="${INK}" stroke-width="10" paint-order="stroke" opacity="${f(win(t, tHide - 0.1, tHide + 0.1))}"`);
      [['DOG', false], ['MOON', false], ['MAT', true]].forEach(([wd, ok], i) => {
        const tg = tG[i], k = sp(win(t, tg, tg + 0.3), 0.6), out = !ok && tG[i + 1] ? win(t, tG[i + 1] - 0.05, tG[i + 1] + 0.1) : 0; if (k <= 0.01) return;
        w += `<g transform="translate(${-260 + i * 260} 60) scale(${f(k)})" opacity="${f(1 - 0.65 * out)}">` + R(-115, -60, 230, 120, ok ? '#1E9E57' : '#F7F8FA', 7, 18) + Txt(0, 22, wd, 58, ok ? '#FFFFFF' : INK) + Txt(0, 170, ok ? '✓' : '✗', 120, ok ? '#3FD47F' : '#E0393E', `stroke="${INK}" stroke-width="6" paint-order="stroke"`) + '</g>';
      });
    }
    return { world: w, cam: { cx: 0, cy: -150, z: 0.95 + 0.06 * io(win(t, tGame, tDials)) }, bg: '#13204A', lights: [[0, -200, 1300, 0.8, '#C8D6FF']], dark: 0.08, over };
  }
  // billions of tiny dials, nudged by every wrong guess
  function sceneDials(t) {
    let w = R(-3000, -3000, 6000, 6000, '#0E1633', 0);
    const flash = Math.floor((t - tDials) * 2.2) % 2 === 0 && t < wordT('a5', 'until');
    for (let r = 0; r < 9; r++) for (let c = 0; c < 6; c++) {
      const x = -500 + c * 200, y = -900 + r * 200, seed = r * 6 + c, a = Math.sin(seed * 1.7) * 1.2 + (t - tDials) * (0.8 + (seed % 5) * 0.3) * (seed % 2 ? 1 : -1);
      w += Circ(x, y, 74, '#1B2550', 6) + Circ(x, y, 60, '#22306A', 0) + `<path d="M${x},${y} L${f(x + 56 * Math.sin(a))},${f(y - 56 * Math.cos(a))}" stroke="#FFD21F" stroke-width="10" stroke-linecap="round"/>` + Circ(x, y, 10, '#FFD21F', 3);
    }
    let over = '';
    if (flash) over += Txt(540, 520, 'WRONG', 120, '#E0393E', `stroke="${INK}" stroke-width="14" paint-order="stroke"`);
    const good = io(win(t, wordT('a5', 'until') - 0.1, S('a5', 1)));
    over += R(190, 1180, 700, 54, '#1B2550', 6, 27) + R(196, 1186, 688 * good, 42, '#1E9E57', 0, 21) + Txt(540, 1160, 'GUESSES: ' + (good > 0.9 ? 'REALLY GOOD' : good > 0.4 ? 'BETTER' : 'BAD'), 46, '#FFFFFF', `stroke="${INK}" stroke-width="8" paint-order="stroke"`);
    return { world: w, cam: { cx: 0, cy: lerp(-560, -300, io(win(t, tDials, tPredict))), z: lerp(1.15, 0.9, io(win(t, tDials, tPredict))) }, bg: '#0E1633', lights: [[0, -400, 1200, 0.8, '#8FB2FF']], dark: 0.1, over };
  }
  // the payoff: the essay printed, the teacher's red pen circles "made of cheese" → big red F → Otto deadpan
  function scenePaper(t) {
    let w = room(t);
    const p = seat(-10, { expr: 'deadpan', blink: blinkAt(t, 2.6), look: [0, 0], face: 0 });
    p.armR = { x: 30, y: 100 }; p.armL = { x: -30, y: 100 };
    w += chair(-30) + chatScreen(t, 1, 1) + G.draw(p);
    let over = '';
    const k = sp(win(t, tCheese - 0.05, tCheese + 0.25), 0.55);
    const zin = sp(win(t, tPaper, tPaper + 0.2), 0.8);
    over += `<g transform="translate(540 800) scale(${f(0.85 + 0.15 * zin)}) rotate(-3)">` + R(-400, -400, 800, 800, '#FFFFFF', 7, 10) + Txt(0, -300, 'MY HOMEWORK — Otto', 34, '#7C8290');
    ESSAY.forEach((ln, i) => { over += Txt(0, -200 + i * 90 + (i > 1 ? 20 : 0), ln, 56, '#3A3E48'); });
    const circ = io(win(t, tPaper, tPaper + 0.22));   // the WHOLE false statement gets circled
    over += `<ellipse cx="0" cy="-2" rx="340" ry="115" fill="none" stroke="#E0393E" stroke-width="12" stroke-dasharray="${f(1600 * circ)} 2000" transform="rotate(-2)"/>`;
    if (k > 0.01) over += `<g transform="translate(230 370) scale(${f(0.35 + 0.5 * k)}) rotate(-12)" opacity="${f(clamp01(k * 2))}">` + Txt(0, 0, 'F', 360, '#E0393E', `stroke="#7A1E2A" stroke-width="6" paint-order="stroke"`) + '</g>';
    over += '</g>';
    return { world: w, cam: { cx: 0, cy: -470, z: 2.2 }, bg: '#B9C7D8', lights: [[160, -700, 900, 0.8]], dark: 0.25, over };
  }
  const scene = (sh, t) => sh === 'desk' ? sceneDesk(t, false) : sh === 'brain' ? sceneBrain(t) : sh === 'game' ? sceneGame(t) : sh === 'dials' ? sceneDials(t) : sh === 'desk2' ? sceneDesk(t, true) : scenePaper(t);

  // ---------------- captions: 1–2 words, lower third (measured leaders, docs/NICHE_PLAYBOOK.md) ----------------
  const chunks = []; { let cur = []; WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (/[.,?!:;]$/.test(w.t) || cur.length >= 2 || !n || n.line !== w.line || (n.s - w.e) > 0.3) { chunks.push(cur); cur = []; } }); }
  function captions(t) {
    const c = chunks.find((ch, i) => t >= ch[0].s - 0.05 && t < (chunks[i + 1] ? Math.min(chunks[i + 1][0].s - 0.05, ch[ch.length - 1].e + 0.5) : ch[ch.length - 1].e + 0.5));
    if (!c) return '';
    const chars = c.reduce((n, w) => n + w.t.length + 1, -1), fs = Math.min(118, Math.floor(980 / (0.6 * chars)));
    const Y = 1640, pop = 0.88 + 0.12 * sp(win(t, c[0].s - 0.05, c[0].s + 0.25), 0.9);
    let o = `<g transform="translate(540 ${Y - 40}) scale(${f(pop)}) translate(-540 ${-(Y - 40)})"><text x="540" y="${Y}" font-family="Inter" font-weight="900" font-size="${fs}" text-anchor="middle" stroke="${INK}" stroke-width="20" stroke-linejoin="round" paint-order="stroke">`;
    c.forEach((w, i) => { const a = win(t, w.s - 0.06, w.s + 0.04); o += `<tspan fill="${w.y ? '#FFD21F' : '#FFFFFF'}" fill-opacity="${f(0.62 + 0.38 * a)}" stroke-opacity="1">${(i ? ' ' : '') + w.t.replace(/&/g, '&amp;')}</tspan>`; });
    return o + '</text></g>';
  }
  const tag = () => `<g transform="translate(36 70)"><rect x="0" y="-38" width="430" height="56" rx="12" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/><rect x="0" y="-38" width="14" height="56" rx="6" fill="#3B7BF6"/><text x="30" y="2" font-family="Inter" font-weight="800" font-size="26" fill="${INK}">REAL SCORES · TrackingAI</text></g>`;

  const svg = document.getElementById('s');
  window.renderAt = function (t) {
    const sh = SHOTS.find((x) => t >= x[1] && t < x[2]) || SHOTS[SHOTS.length - 1];
    const Sx = scene(sh[0], t);
    let o = view(Sx.world, Sx.cam, W, HH, Sx.bg) + lighting(Sx.lights, Sx.cam, W, HH, Sx.dark, '#03050D') + (Sx.over || '');
    if (!(window.FILM_NOCAP && t >= window.FILM_NOCAP)) o += captions(t);
    svg.innerHTML = o;
  };
})();
