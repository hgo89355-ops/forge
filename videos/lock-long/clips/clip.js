/* Vertical clips (1080×1920) of the long lock video, v2 (2026-11-29): each clip stands on its own.
 * window.CLIP_DATA (data/<name>.js, made by build.py) lists segments: each one plays a stretch of the long video's
 * picture (v0..v1, long-video seconds) for d clip-seconds. Runs of the long play at 1×; a new voice line plays over a
 * chosen shot, stretched to the line's length. The long's own scenes (History2D/History2DB) are re-rendered with a
 * 9:16 camera, 9:16 captions from CLIP_DATA.words, and (v3) a small "FULL VIDEO DOWN HERE" label + arrow in the last 2 s. */
(function () {
  const T = window.LL_LINES, H = window.History2D, B = window.History2DB, F = window.FILM;
  const { f, win, sp } = H.util;
  const INK = '#121317', W = 1080, HH = 1920, D = window.CLIP_DATA;
  const DUR = D.dur, END = DUR + 0.3;
  window.CLIP = { DUR, END };
  // clip time → long-video time
  const starts = []; { let acc = 0; D.segs.forEach((s) => { starts.push(acc); acc += s.d; }); }
  const toLong = (tc) => {
    let i = starts.findIndex((st, k) => tc >= st && (k === starts.length - 1 || tc < starts[k + 1]));
    if (i < 0) i = starts.length - 1;
    const s = D.segs[i], k = (s.v1 - s.v0) / s.vd;           // 1 for runs of the long, stretch factor for new lines
    const u = tc - starts[i];
    return u < s.vd ? s.v0 + u * k : s.v1 + (u - s.vd);   // after the line: keep playing at 1× through the pause
  };
  // per-scene 9:16 camera tweaks (the long's cameras were framed for 16:9): [zoom factor, x shift in world units]
  const ADJ = { gate: [0.95, 0], hall: [0.9, 60], chamber: [0.9, 0], morning: [0.85, 0], epilogue: [1.15, -40], shop: [0.85, 0], dockyard: [0.85, 0], hall1851: [1.0, 0], pricey: [0.85, 0], warded: [0.9, 0], bramahModel: [1.0, -80, 400] };
  new URLSearchParams(location.search).getAll('adj').forEach((a) => { const [n, k, x, y] = a.split(':'); ADJ[n] = [+k, +x, +(y || 0)]; });   // test framings
  // captions: ≤ 3 words per chunk, words pop in as spoken
  const WD = D.words;
  const chunks = []; { let cur = []; WD.forEach((w, i) => { cur.push(w); const n = WD[i + 1]; if (/[.,?!:;]$/.test(w.t) || cur.length >= 3 || !n || n.line !== w.line || (n.s - w.e) > 0.35) { chunks.push(cur); cur = []; } }); }
  function captions(t) {
    const c = chunks.find((ch, i) => t >= ch[0].s - 0.05 && t < (chunks[i + 1] ? Math.min(chunks[i + 1][0].s - 0.05, ch[ch.length - 1].e + 0.6) : ch[ch.length - 1].e + 0.6));
    if (!c) return '';
    const chars = c.reduce((n, w) => n + w.t.length + 1, -1), fs = Math.min(88, Math.floor(980 / (0.6 * chars)));   // shrink to fit 1080 wide
    const Y = 1280, pop = 0.9 + 0.1 * sp(win(t, c[0].s - 0.05, c[0].s + 0.3), 0.9);
    let o = `<g transform="translate(540 ${Y - 30}) scale(${f(pop)}) translate(-540 ${-(Y - 30)})"><text x="540" y="${Y}" font-family="Inter" font-weight="900" font-size="${fs}" text-anchor="middle" stroke="#121317" stroke-width="18" stroke-linejoin="round" paint-order="stroke">`;
    c.forEach((w, i) => { const a = win(t, w.s - 0.06, w.s + 0.04); o += `<tspan fill="${w.y ? '#FFD21F' : '#FFFFFF'}" fill-opacity="${f(0.62 + 0.38 * a)}" stroke-opacity="1">${(i ? ' ' : '') + w.t.replace(/&/g, '&amp;')}</tspan>`; });
    return o + '</text></g>';
  }
  // owner 2026-11-29: no end card. In the last ~2 s, while the story keeps playing, a small label near the bottom
  // ("FULL VIDEO DOWN HERE" + arrow straight down at the Related-video link). Keeps the loop open for re-watches.
  function endCard(tc) {
    if (D.noCard) return '';   // owner 2026-12-07: no channel label
    const a = win(tc, DUR - 2.0, DUR - 1.75); if (a <= 0) return '';
    const k = 0.85 + 0.15 * sp(win(tc, DUR - 2.0, DUR - 1.6), 0.8), b = 16 * Math.abs(Math.sin((tc - DUR) * 6));
    let o = `<g opacity="${f(a)}" transform="translate(540 1430) scale(${f(k)})">`;
    // owner 2026-12-06: Related video needs advanced features → point to the channel instead (no arrow)
    o += `<rect x="-420" y="-50" width="840" height="100" rx="50" fill="#FFFFFF" stroke="${INK}" stroke-width="7"/>`;
    o += `<text x="0" y="18" font-family="Inter" font-weight="900" font-size="50" text-anchor="middle" fill="${INK}">FULL VIDEO ON MY CHANNEL</text></g>`;
    return o;
  }
  if (B && B.porchSize) B.porchSize(W, HH);
  const svg = document.getElementById('s'), cv = document.getElementById('c'); cv.style.display = 'none';
  // window.renderLong(t): draw the long video's picture at long-time t (9:16 camera) — used for stills when choosing shots
  function draw(t, tc, ret) {
    const sh = F.SHOTS.find((s) => t >= s[1] && t < s[2]) || F.SHOTS[F.SHOTS.length - 1];
    const lib = B && B.SC[sh[0]] ? B : H;
    const S = lib.SC[sh[0]](t, T);
    if (typeof S === 'string') {   // porch scenes: drawn by Door2D straight at 9:16
      let o = S; if (sh[3]) o += H.tag(sh[3], 1, W);
      if (ret) return o;
      if (tc != null) { if (tc < DUR) o += captions(tc); o += endCard(tc); }
      svg.innerHTML = o; return;
    }
    let [kz, dx, dy = 0] = ADJ[sh[0]] || [0.85, 0];
    if (sh[0] === 'warded') {   // per part of the wards shot (deep review 2026-11-29: the diagram was tiny and dark on a phone)
      if (S.part === 'lock') { kz = 1.0; dx = -60; dy = 150; }        // the lock fills the width; labels sit above/below it
      else if (S.part === 'file') { kz = 0.95; dx = 60; dy = 10; }    // Otto filing the key at his bench, clear of the captions
      else if (S.cam.z < 1) kz = 1.3;                                   // the street: close enough to SEE the doors open (review #4)
    }
    const cam = { cx: S.cam.cx + dx, cy: S.cam.cy + dy, z: S.cam.z * kz };
    let o = H.view(S.world, cam, W, HH, S.bg || '#000');
    const dk = S.dark == null ? 0.6 : S.dark;   // audit: the night gate read as a black screen on a phone → lighter in clips
    if (S.lights) o += H.lighting(S.lights, cam, W, HH, sh[0] === 'gate' ? Math.min(dk, 0.32) : dk, S.tint);
    if (S.overlay) o += S.overlay;
    if (ret) return o;
    if (sh[3]) o += H.tag(sh[3], 1, W);
    if (tc != null) { if (tc < DUR) o += captions(tc); o += endCard(tc); }
    svg.innerHTML = o;
  }
  window.renderLong = (t) => draw(t, null);
  // owner 2026-12-07: a segment with xf fades in over the end of the pause before it (no hard cut)
  window.renderAt = (tc) => {
    const i = D.segs.findIndex((s, k) => s.xf && tc > starts[k] - s.xf * 0.7 && tc < starts[k] + s.xf * 0.3);
    if (i < 0) return draw(toLong(Math.min(tc, DUR - 0.001)), tc);
    const s = D.segs[i], a = Math.min(1, Math.max(0, (tc - (starts[i] - s.xf * 0.7)) / s.xf)), e = a * a * (3 - 2 * a);
    const tOut = tc < starts[i] ? toLong(tc) : (D.segs[i - 1].v1 + (tc - starts[i - 1] - D.segs[i - 1].vd)), tIn = s.v0 + Math.max(0.1, tc - starts[i]);   // +0.1: skip the pre-roll (it can sit in the previous scene)
    let o = `<g>${draw(tOut, null, true)}</g><g opacity="${(e).toFixed(3)}">${draw(tIn, null, true)}</g>`;
    const sh = F.SHOTS.find((x) => tIn >= x[1] && tIn < x[2]); if (sh && sh[3]) o += H.tag(sh[3], 1, W);
    if (tc < DUR) o += captions(tc); o += endCard(tc); svg.innerHTML = o;
  };
})();
