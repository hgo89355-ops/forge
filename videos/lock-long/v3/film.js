/* Long lock video v3 — 1920×1080 film. window.renderAt(t) draws frame t (seconds). Shots anchored to voice lines. */
(function () {
  const T = window.LL_LINES, WORDS = window.LL_WORDS, H = window.History2D;
  const { f, clamp01, win, lerp, io, o3, sp } = H.util;
  const END = T.p6f[1] + 0.35;   // owner 2026-11-30: end ≤ 0.3–0.4 s after the last word
  const S = (id, k = 0) => T[id][k];
  // [scene, start, end, year tag]
  const SHOTS = [
    ['gate', 0, S('h4', 1) + 0.15, '1671'],
    ['hall', S('h4', 1) + 0.15, S('h6') - 0.35, '1671'],   // the skeleton-key beat sits in the gap after h5
    ['chamber', S('h6') - 0.35, S('h11', 1) + 0.4, '1671'],
    ['morning', S('h11', 1) + 0.4, S('m2', 1) + 0.3, '1671'],
    ['country', S('m2', 1) + 0.3, S('n2'), '1700s'],
    ['warded', S('n2'), S('n6'), '1700s'],
    ['scared', S('n6'), S('b1') - 0.1, null],
    ['workshop', S('b1') - 0.1, S('b5'), '1778'],
    ['bramahModel', S('b5'), S('s1'), '1784'],
    ['shop', S('s1'), S('w1'), '1790'],
    ['dockyard', S('w1'), S('w2'), '1818'],
    ['hall1851', S('w2'), S('y0'), '1851'],
    ['pricey', S('y0'), S('y1'), null],
    ['rewind', S('y1'), S('y2'), null],
    ['ancient', S('y2'), S('y3'), '700 BC'],
    ['yale', S('y3'), S('y4'), '1860s'],
    ['porchDive', S('y4'), S('y5') - 0.1, 'TODAY'],
    ['inside3d', S('y5') - 0.1, S('p1'), null],
    ['payoff', S('p1'), S('p6'), 'TONIGHT'],
    ['epilogue', S('p6'), END, '1671'],
  ];
  // YouTube chapters (also shown on screen): [start, title]
  const CHAPTERS = [[0, 'The Heist'], [S('m2', 1) + 0.3, 'Nobody Was Safe'], [S('b1') - 0.1, 'The Toilet Guy'], [S('s1'), 'The 60-Year Challenge'], [S('w1'), 'The Lock War'], [S('y0'), 'The 2,700-Year-Old Trick'], [S('y5') - 0.1, 'Inside Your Lock'], [S('p1'), 'Your Front Door']];
  window.FILM = { SHOTS, END, T, CHAPTERS };
  // ---------- captions: chunks of ≤ 4 words (break after punctuation), words pop in as spoken
  const chunks = []; {
    let cur = [];
    WORDS.forEach((w, i) => {
      cur.push(w);
      const next = WORDS[i + 1], brk = /[.,?!:;]$/.test(w.t) || cur.length >= 4 || !next || next.line !== w.line || (next.s - w.e) > 0.35;
      if (brk) { chunks.push(cur); cur = []; }
    });
  }
  function captions(t) {
    const c = chunks.find((ch, i) => t >= ch[0].s - 0.05 && t < (chunks[i + 1] ? Math.min(chunks[i + 1][0].s - 0.05, ch[ch.length - 1].e + 0.6) : ch[ch.length - 1].e + 0.6));
    if (!c) return '';
    const fs = 78, last = c[c.length - 1], pop = 0.9 + 0.1 * sp(win(t, c[0].s - 0.05, c[0].s + 0.3), 0.9);
    let o = `<g transform="translate(960 935) scale(${f(pop)}) translate(-960 -935)"><text x="960" y="960" font-family="Inter" font-weight="900" font-size="${fs}" text-anchor="middle" stroke="#121317" stroke-width="16" stroke-linejoin="round" paint-order="stroke">`;
    c.forEach((w, i) => {
      const a = win(t, w.s - 0.06, w.s + 0.04);
      o += `<tspan fill="${w.y ? '#FFD21F' : '#FFFFFF'}" fill-opacity="${f(0.62 + 0.38 * a)}" stroke-opacity="1">${(i ? ' ' : '') + w.t.replace(/&/g, '&amp;')}</tspan>`;
    });
    o += '</text></g>';
    return o;
  }
  const svg = document.getElementById('s'), cv = document.getElementById('c');
  let L3 = null;
  window.renderAt = function (t) {
    const sh = SHOTS.find((s) => t >= s[1] && t < s[2]) || SHOTS[SHOTS.length - 1];
    let o = '';
    const use3d = sh[0] === 'inside3d';
    if (use3d) {
      if (!L3) L3 = window.Lock3DLong.mount(cv, { w: 1920, h: 1080 });
      cv.style.display = 'block';
      o += L3.renderAt(t, T, sh[1], sh[2]);
    } else {
      cv.style.display = 'none';
      const fn = (window.History2DB && window.History2DB.SC[sh[0]]) ? window.History2DB : (H.SC[sh[0]] ? H : null);
      o += fn ? fn.scene(sh[0], t, T) : `<rect width="1920" height="1080" fill="#222"/><text x="960" y="540" fill="#fff" font-size="60" text-anchor="middle">${sh[0]}</text>`;
    }
    // year tag: springs in at the first shot of each year
    if (sh[3]) { const first = SHOTS.find((s) => s[3] === sh[3]); o += H.tag(sh[3], win(t, first[1] + 0.15, first[1] + 0.5), 1920); }
    // chapter title under the tag for the first ~3 s of each chapter
    const ch = CHAPTERS.filter((c) => t >= c[0]).pop();
    if (ch && sh[0] !== 'inside3d') { const a = win(t, ch[0] + 0.3, ch[0] + 0.6) * (1 - win(t, ch[0] + 3.4, ch[0] + 3.8)); if (a > 0.01) o += `<text x="${f(78 - 30 * (1 - o3(a)))}" y="${sh[0] === 'inside3d' ? 186 : 196}" font-family="Inter" font-weight="900" font-size="44" fill="#FFFFFF" stroke="#121317" stroke-width="10" paint-order="stroke" opacity="${f(a)}">${ch[1]}</text>`; }
    o += captions(t);
    // quick flash-to-black at the start of each shot (hard cuts) — 2 frames of fade only where marked
    svg.innerHTML = o;
  };
})();
