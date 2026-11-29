/* Vertical clips (1080×1920) cut from the long lock video: re-renders the long's own scenes (History2D/History2DB) with a
 * 9:16 camera, the long's mixed audio is cut to the same ranges (make_clip.sh), 9:16 captions, and the teaser end card
 * ("IF YOU WANT TO SEE THE WHOLE VIDEO, CLICK HERE" + arrow straight down at the Related-video link). */
(function () {
  const T = window.LL_LINES, WORDS = window.LL_WORDS, H = window.History2D, B = window.History2DB, F = window.FILM, G = window.Guide2D;
  const { f, clamp01, win, lerp, sp } = H.util;
  const INK = '#121317', W = 1080, HH = 1920, R_ = window.CLIP_RANGES;
  const DUR = R_.reduce((s, [a, b]) => s + b - a, 0), END = DUR + 2.2;
  window.CLIP = { DUR, END };
  const toLong = (tc) => { let acc = 0; for (const [a, b] of R_) { if (tc < acc + (b - a)) return a + (tc - acc); acc += b - a; } return R_[R_.length - 1][1] - 0.01; };
  const inRanges = (t) => R_.some(([a, b]) => t >= a && t < b);
  // per-scene 9:16 camera tweaks (the long's cameras were framed for 16:9): [zoom factor, x shift in world units]
  const ADJ = { gate: [0.95, 0], hall: [0.9, 60], chamber: [0.9, 0], morning: [0.85, 0], epilogue: [1.15, -40], shop: [0.85, 0], dockyard: [0.85, 0], hall1851: [0.8, 0], pricey: [0.85, 0], country: [0.85, 0], warded: [0.7, 115], scared: [0.9, 0], workshop: [0.85, 0], bramahModel: [0.72, 130] };
  // captions: only the words inside the clip's ranges, ≤ 3 words per chunk
  const WD = WORDS.filter((w) => inRanges(w.s));
  const chunks = []; { let cur = []; WD.forEach((w, i) => { cur.push(w); const n = WD[i + 1]; if (/[.,?!:;]$/.test(w.t) || cur.length >= 3 || !n || n.line !== w.line || (n.s - w.e) > 0.35) { chunks.push(cur); cur = []; } }); }
  function captions(t) {
    const c = chunks.find((ch, i) => t >= ch[0].s - 0.05 && t < (chunks[i + 1] ? Math.min(chunks[i + 1][0].s - 0.05, ch[ch.length - 1].e + 0.6) : ch[ch.length - 1].e + 0.6));
    if (!c) return '';
    const Y = 1280, pop = 0.9 + 0.1 * sp(win(t, c[0].s - 0.05, c[0].s + 0.3), 0.9);
    let o = `<g transform="translate(540 ${Y - 30}) scale(${f(pop)}) translate(-540 ${-(Y - 30)})"><text x="540" y="${Y}" font-family="Inter" font-weight="900" font-size="88" text-anchor="middle" stroke="#121317" stroke-width="18" stroke-linejoin="round" paint-order="stroke">`;
    c.forEach((w, i) => { const a = win(t, w.s - 0.06, w.s + 0.04); o += `<tspan fill="${w.y ? '#FFD21F' : '#FFFFFF'}" fill-opacity="${f(0.3 + 0.7 * a)}" stroke-opacity="${f(0.45 + 0.55 * a)}">${(i ? ' ' : '') + w.t.replace(/&/g, '&amp;')}</tspan>`; });
    return o + '</text></g>';
  }
  function endCard(tc) {
    const a = win(tc, DUR, DUR + 0.25); if (a <= 0) return '';
    const b = 26 * Math.abs(Math.sin((tc - DUR) * 7)), k = sp(win(tc, DUR, DUR + 0.4), 0.8);
    const line = (txt, y, size, col) => `<text x="0" y="${y}" font-family="Inter" font-weight="900" font-size="${size}" text-anchor="middle" fill="${col}" stroke="${INK}" stroke-width="18" paint-order="stroke">${txt}</text>`;
    let o = `<rect width="${W}" height="${HH}" fill="#0D1018" opacity="${f(0.72 * a)}"/>`;
    o += `<g transform="translate(540 430) scale(${f(k)})"><rect x="-470" y="-62" width="940" height="150" rx="22" fill="#FFFFFF" stroke="${INK}" stroke-width="8"/><text x="0" y="-6" font-family="Inter" font-weight="900" font-size="46" text-anchor="middle" fill="${INK}">THE FULL STORY OF</text><text x="0" y="56" font-family="Inter" font-weight="900" font-size="46" text-anchor="middle" fill="#1E5BFF">THE LOCK ON YOUR FRONT DOOR</text></g>`;
    o += `<g transform="translate(540 700) scale(${f(k)})">` + line('IF YOU WANT TO SEE', 0, 76, '#FFFFFF') + line('THE WHOLE VIDEO,', 100, 76, '#FFFFFF') + line('CLICK HERE', 240, 120, '#FFD21F') + '</g>';
    o += `<g transform="translate(0 ${f(b)})" opacity="${f(a)}"><path d="M540,1060 L540,1440" stroke="${INK}" stroke-width="64" stroke-linecap="round"/><path d="M540,1060 L540,1440" stroke="#FFD21F" stroke-width="40" stroke-linecap="round"/>`
      + H.Pth('M400,1420 L680,1420 L540,1620Z', '#FFD21F', 12) + '</g>';
    return o;
  }
  const svg = document.getElementById('s'), cv = document.getElementById('c'); cv.style.display = 'none';
  window.renderAt = function (tc) {
    const t = toLong(Math.min(tc, DUR - 0.001));
    const sh = F.SHOTS.find((s) => t >= s[1] && t < s[2]) || F.SHOTS[F.SHOTS.length - 1];
    const lib = B && B.SC[sh[0]] ? B : H;
    const S = lib.SC[sh[0]](t, T);
    const [kz, dx] = ADJ[sh[0]] || [0.85, 0];
    const cam = { cx: S.cam.cx + dx, cy: S.cam.cy, z: S.cam.z * kz };
    let o = H.view(S.world, cam, W, HH, S.bg || '#000');
    if (S.lights) o += H.lighting(S.lights, cam, W, HH, S.dark == null ? 0.6 : S.dark, S.tint);
    if (S.overlay) o += S.overlay;
    if (sh[3]) o += H.tag(sh[3], 1, W);
    if (tc < DUR) o += captions(t);
    o += endCard(tc);
    svg.innerHTML = o;
  };
})();
