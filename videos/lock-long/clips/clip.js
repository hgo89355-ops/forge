/* Vertical clips (1080×1920) of the long lock video, v2 (2026-11-29): each clip stands on its own.
 * window.CLIP_DATA (data/<name>.js, made by build.py) lists segments: each one plays a stretch of the long video's
 * picture (v0..v1, long-video seconds) for d clip-seconds. Runs of the long play at 1×; a new voice line plays over a
 * chosen shot, stretched to the line's length. The long's own scenes (History2D/History2DB) are re-rendered with a
 * 9:16 camera, 9:16 captions from CLIP_DATA.words, then the teaser end card
 * ("IF YOU WANT TO SEE THE WHOLE VIDEO, CLICK HERE" + arrow straight down at the Related-video link). */
(function () {
  const T = window.LL_LINES, H = window.History2D, B = window.History2DB, F = window.FILM;
  const { f, win, sp } = H.util;
  const INK = '#121317', W = 1080, HH = 1920, D = window.CLIP_DATA;
  const DUR = D.dur, END = DUR + 1.6;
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
  const ADJ = { gate: [0.95, 0], hall: [0.9, 60], chamber: [0.9, 0], morning: [0.85, 0], epilogue: [1.15, -40], shop: [0.85, 0], dockyard: [0.85, 0], hall1851: [0.8, 0], pricey: [0.85, 0], warded: [0.6, 0], bramahModel: [0.6, 0] };
  new URLSearchParams(location.search).getAll('adj').forEach((a) => { const [n, k, x] = a.split(':'); ADJ[n] = [+k, +x]; });   // test framings
  // captions: ≤ 3 words per chunk, words pop in as spoken
  const WD = D.words;
  const chunks = []; { let cur = []; WD.forEach((w, i) => { cur.push(w); const n = WD[i + 1]; if (/[.,?!:;]$/.test(w.t) || cur.length >= 3 || !n || n.line !== w.line || (n.s - w.e) > 0.35) { chunks.push(cur); cur = []; } }); }
  function captions(t) {
    const c = chunks.find((ch, i) => t >= ch[0].s - 0.05 && t < (chunks[i + 1] ? Math.min(chunks[i + 1][0].s - 0.05, ch[ch.length - 1].e + 0.6) : ch[ch.length - 1].e + 0.6));
    if (!c) return '';
    const chars = c.reduce((n, w) => n + w.t.length + 1, -1), fs = Math.min(88, Math.floor(980 / (0.6 * chars)));   // shrink to fit 1080 wide
    const Y = 1280, pop = 0.9 + 0.1 * sp(win(t, c[0].s - 0.05, c[0].s + 0.3), 0.9);
    let o = `<g transform="translate(540 ${Y - 30}) scale(${f(pop)}) translate(-540 ${-(Y - 30)})"><text x="540" y="${Y}" font-family="Inter" font-weight="900" font-size="${fs}" text-anchor="middle" stroke="#121317" stroke-width="18" stroke-linejoin="round" paint-order="stroke">`;
    c.forEach((w, i) => { const a = win(t, w.s - 0.06, w.s + 0.04); o += `<tspan fill="${w.y ? '#FFD21F' : '#FFFFFF'}" fill-opacity="${f(0.3 + 0.7 * a)}" stroke-opacity="${f(0.45 + 0.55 * a)}">${(i ? ' ' : '') + w.t.replace(/&/g, '&amp;')}</tspan>`; });
    return o + '</text></g>';
  }
  function endCard(tc) {
    const a = win(tc, DUR, DUR + 0.25); if (a <= 0) return '';
    const b = 26 * Math.abs(Math.sin((tc - DUR) * 7)), k = sp(win(tc, DUR, DUR + 0.4), 0.8);
    const line = (txt, y, size, col) => `<text x="0" y="${y}" font-family="Inter" font-weight="900" font-size="${size}" text-anchor="middle" fill="${col}" stroke="${INK}" stroke-width="18" paint-order="stroke">${txt}</text>`;
    let o = `<rect width="${W}" height="${HH}" fill="#0D1018" opacity="${f(0.72 * a)}"/>`;
    // what the full video is (from the other chat's v2, 2026-11-29): the viewer knows what they'd click on
    o += `<g transform="translate(540 430) scale(${f(k)})"><rect x="-470" y="-62" width="940" height="150" rx="22" fill="#FFFFFF" stroke="${INK}" stroke-width="8"/><text x="0" y="-6" font-family="Inter" font-weight="900" font-size="46" text-anchor="middle" fill="${INK}">THE FULL STORY OF</text><text x="0" y="56" font-family="Inter" font-weight="900" font-size="46" text-anchor="middle" fill="#1E5BFF">THE LOCK ON YOUR FRONT DOOR</text></g>`;
    o += `<g transform="translate(540 700) scale(${f(k)})">` + line('IF YOU WANT TO SEE', 0, 76, '#FFFFFF') + line('THE WHOLE VIDEO,', 100, 76, '#FFFFFF') + line('CLICK HERE', 240, 120, '#FFD21F') + '</g>';
    o += `<g transform="translate(0 ${f(b)})" opacity="${f(a)}"><path d="M540,1060 L540,1440" stroke="${INK}" stroke-width="64" stroke-linecap="round"/><path d="M540,1060 L540,1440" stroke="#FFD21F" stroke-width="40" stroke-linecap="round"/>`
      + H.Pth('M400,1420 L680,1420 L540,1620Z', '#FFD21F', 12) + '</g>';
    return o;
  }
  if (B && B.porchSize) B.porchSize(W, HH);
  const svg = document.getElementById('s'), cv = document.getElementById('c'); cv.style.display = 'none';
  // window.renderLong(t): draw the long video's picture at long-time t (9:16 camera) — used for stills when choosing shots
  function draw(t, tc) {
    const sh = F.SHOTS.find((s) => t >= s[1] && t < s[2]) || F.SHOTS[F.SHOTS.length - 1];
    const lib = B && B.SC[sh[0]] ? B : H;
    const S = lib.SC[sh[0]](t, T);
    if (typeof S === 'string') {   // porch scenes: drawn by Door2D straight at 9:16
      let o = S; if (sh[3]) o += H.tag(sh[3], 1, W);
      if (tc != null) { if (tc < DUR) o += captions(tc); o += endCard(tc); }
      svg.innerHTML = o; return;
    }
    const [kz, dx] = ADJ[sh[0]] || [0.85, 0];
    const cam = { cx: S.cam.cx + dx, cy: S.cam.cy, z: S.cam.z * kz };
    let o = H.view(S.world, cam, W, HH, S.bg || '#000');
    if (S.lights) o += H.lighting(S.lights, cam, W, HH, S.dark == null ? 0.6 : S.dark, S.tint);
    if (S.overlay) o += S.overlay;
    if (sh[3]) o += H.tag(sh[3], 1, W);
    if (tc != null) { if (tc < DUR) o += captions(tc); o += endCard(tc); }
    svg.innerHTML = o;
  }
  window.renderLong = (t) => draw(t, null);
  window.renderAt = (tc) => draw(toLong(Math.min(tc, DUR - 0.001)), tc);
})();
