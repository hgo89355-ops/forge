/* History2D — story scenes for the long lock video (16:9), flat 2D in the Door2D/Ancient2D look:
 * thick #121317 outlines, night palette, warm practical lights (torches, candles), darkness falloff.
 * Pure functions of time → SVG strings. Characters = Guide2D with outfits (our guy, the buddy, guards, the King…).
 *
 * World units: ground at y = 0, up is negative; a character is ~430 units tall at s = 1.
 * Every scene: History2D.scene(name, t, T, W, H) → full-frame SVG; T = line timings {id: [start, end]}.
 */
const History2D = (function () {
  const G = (typeof window !== 'undefined' && window.Guide2D) || (typeof require !== 'undefined' ? require('./guide2d.js') : null);
  const INK = '#121317';
  const f = (n) => (Math.round(n * 10) / 10).toString();
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const win = (t, a, b) => clamp01((t - a) / (b - a));
  const lerp = (a, b, u) => a + (b - a) * u;
  const io = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const o3 = (u) => 1 - Math.pow(1 - u, 3);
  const sp = (u, k = 1) => (u <= 0 ? 0 : 1 - Math.exp(-6 * u) * Math.cos(11 * k * u));
  const bump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin(((t - a) / (b - a)) * Math.PI));
  const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  const noise = (t, seed) => { const i = Math.floor(t), fr = t - i, a = hash(i + seed * 17.3), b = hash(i + 1 + seed * 17.3), u = fr * fr * (3 - 2 * fr); return a + (b - a) * u - 0.5; };
  const R = (x, y, w, h, fill, sw = 6, rx = 0, extra = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${rx}" fill="${fill}" stroke="${sw ? INK : 'none'}" stroke-width="${sw}" ${extra}/>`;
  const Pth = (d, fill, sw = 6, extra = '') => `<path d="${d}" fill="${fill}" stroke="${sw ? INK : 'none'}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const Circ = (x, y, r, fill, sw = 6, extra = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" stroke="${sw ? INK : 'none'}" stroke-width="${sw}" ${extra}/>`;
  const Txt = (x, y, s, size, fill, extra = '') => `<text x="${f(x)}" y="${f(y)}" font-family="Inter, 'Arial Black', sans-serif" font-weight="900" font-size="${size}" fill="${fill}" text-anchor="middle" ${extra}>${s}</text>`;

  // ---------- cast (same rig, different clothes)
  const OUT = {
    guide: {},
    buddy: { tee: '#3F7A5A', teeD: '#2F6146', gear: false, phones: false, hair: 'short', hat: 'beanie', hatCol: '#8E3A31', stubble: true },
    guard: { tee: '#B0262B', teeD: '#8A1C20', gear: false, phones: false, hair: 'short', hat: 'bonnet', mustache: true, emblem: '#F2C230' },
    king: { tee: '#6E1A2A', teeD: '#52121F', gear: false, phones: false, hair: 'long', hat: 'crown', mustache: true, robe: '#9C1C2C', bodyW: 1.35 },
    kingNight: { tee: '#EDE6D6', teeD: '#CFC6B2', gear: false, phones: false, hair: 'long', hat: 'nightcap', mustache: true, gown: '#EDE6D6', bodyW: 1.35 },
    adviser: { tee: '#EDE6D6', teeD: '#CFC6B2', gear: false, phones: false, hair: 'wig', coat: '#2E3A5C', cravat: true },
    adviser2: { tee: '#EDE6D6', teeD: '#CFC6B2', gear: false, phones: false, hair: 'wig', hairCol: '#CFC9BD', coat: '#4B2E4F', cravat: true },
    bramah: { tee: '#C9B48A', teeD: '#A8936A', gear: false, phones: false, hair: 'wig', coat: '#5A4632', apron: '#B9A27A', cravat: true },
    chubb: { tee: '#E9E2D0', teeD: '#C9C0AA', gear: false, phones: false, hair: 'short', hairCol: '#5A3E2B', coat: '#2C3445', hat: 'tophat', cravat: true },
    hobbs: { tee: '#D9D2C0', teeD: '#B9B19E', gear: false, phones: false, hair: 'short', hairCol: '#4A3426', coat: '#4A4A50', hat: 'tophat', hatCol: '#3A3A40', mustache: true },
    yale: { tee: '#D9D2C0', teeD: '#B9B19E', gear: false, phones: false, hair: 'short', hairCol: '#6A6E76', beard: 0.75, beardCol: '#6A6E76', coat: '#3B3026' },
    yaleSon: { tee: '#E9E2D0', teeD: '#C9C0AA', gear: false, phones: false, hair: 'short', hairCol: '#3A2A20', mustache: true, coat: '#38465C', cravat: true },
    citizen: { tee: '#E9E2D0', teeD: '#C9C0AA', gear: false, phones: false, hair: 'short', hat: 'nightcap', gown: '#E9E2D0' },
    locksmith: { tee: '#C8C0AE', teeD: '#A79F8C', gear: false, phones: false, hair: 'bald', hairCol: '#6A6E76', apron: '#5E4A38', mustache: true },
    crook: { tee: '#4A4E58', teeD: '#383B43', gear: false, phones: false, hair: 'short', hat: 'tricorn', stubble: true },
  };
  const who = (name, pose) => G.draw(Object.assign({ outfit: OUT[name] }, pose));

  // ---------- poses (side view, dir ±1)
  const blinkAt = (t, period = 2.7, seed = 0) => ((t + seed * 1.3) % period) < 0.09;
  // walk/sneak/run cycle without foot sliding: stance foot moves back exactly as fast as the body moves forward
  function gait(dist, kind, t, o = {}) {
    const S = kind === 'run' ? 260 : kind === 'sneak' ? 120 : 170;   // stride (body travel per full cycle)
    const ph = dist / S, out = {};
    const lift = kind === 'run' ? 60 : kind === 'sneak' ? 34 : 26;
    let bob = 0;
    ['legR', 'legL'].forEach((k, i) => {
      const u = ((ph + i * 0.5) % 1 + 1) % 1;
      let x, y = 150, rot = 0;
      if (u < 0.5) { x = S * (0.25 - u); }               // stance: foot planted, slides back relative to the hip
      else { const v = (u - 0.5) * 2; x = S * (-0.25 + 0.5 * io(v)); y = 150 - Math.sin(Math.PI * v) * lift; rot = kind === 'sneak' ? 0.35 : 0.15 * Math.sin(Math.PI * v); bob = Math.max(bob, Math.sin(Math.PI * v)); }
      out[k] = { x: x - (kind === 'run' ? 8 : 0), y, bend: -0.25 - (150 - y) / 150, rot };
    });
    const sw = Math.sin(ph * Math.PI * 2);
    if (kind === 'sneak') Object.assign(out, { crouch: 0.62, lean: 0.3, bob: 4 * bob, headDX: 14, expr: 'suspicious',
      armR: { x: 44 + 6 * sw, y: 26, bend: -0.8 }, handR: 'fist', armL: { x: 22 - 6 * sw, y: 34, bend: 0.8 }, handL: 'open', handRotL: 1.1 });
    else if (kind === 'run') Object.assign(out, { crouch: 0.18, lean: 0.28, bob: 14 * bob, headDX: 10, expr: 'surprised',
      armR: { x: 50 * sw, y: 70 - 20 * Math.abs(sw), bend: -0.6 }, handR: 'fist', armL: { x: -50 * sw, y: 70 - 20 * Math.abs(sw), bend: 0.6 }, handL: 'fist' });
    else Object.assign(out, { bob: 6 * bob, armR: { x: 20 + 26 * sw, y: 108, bend: -0.25 }, armL: { x: -20 - 26 * sw, y: 108, bend: 0.25 } });
    return Object.assign(out, o);
  }
  const standLegs = (w = 30) => ({ legL: { x: -w, y: 150, bend: 0.1 }, legR: { x: w, y: 150, bend: -0.12 } });

  // ---------- camera + lighting
  function view(world, cam, W, H, bg) {
    const tf = `translate(${W / 2} ${H / 2}) scale(${cam.z.toFixed(4)}) translate(${f(-cam.cx)} ${f(-cam.cy)})`;
    return `<rect x="0" y="0" width="${W}" height="${H}" fill="${bg}"/><g transform="${tf}">${world}</g>`;
  }
  let LID = 0;
  // darkness everywhere except warm pools of light (owner: night, moody, falloff into shadow). lights: [[x, y, r, k, warmCol?]]
  function lighting(lights, cam, W, H, dark = 0.62, tint = '#03050D') {
    const id = 'L' + (LID++);
    const sc = (x, y) => [W / 2 + (x - cam.cx) * cam.z, H / 2 + (y - cam.cy) * cam.z];
    let defs = `<radialGradient id="${id}h"><stop offset="0" stop-color="#000"/><stop offset="0.45" stop-color="#000" stop-opacity="0.75"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`;
    let mask = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`, warm = '';
    lights.forEach(([x0, y0, r0, k, col], i) => {
      const [x, y] = sc(x0, y0), r = r0 * cam.z;
      mask += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 1.5)}" fill="url(#${id}h)" opacity="${f(Math.min(1, k))}"/>`;
      const c = col || '#FFB45C';
      defs += `<radialGradient id="${id}w${i}" gradientUnits="userSpaceOnUse" cx="${f(x)}" cy="${f(y)}" r="${f(r)}"><stop offset="0" stop-color="${c}" stop-opacity="${f(0.7 * k)}"/><stop offset="0.45" stop-color="${c}" stop-opacity="${f(0.28 * k)}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
      warm += `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#${id}w${i})" style="mix-blend-mode:overlay"/>`;
    });
    return `<defs>${defs}<mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">${mask}</mask></defs>` +
      `<rect x="0" y="0" width="${W}" height="${H}" fill="${tint}" opacity="${f(dark)}" mask="url(#${id}m)"/>` + warm;
  }
  const flick = (t, s) => 1 + 0.07 * Math.sin(t * 17 + s) + 0.05 * Math.sin(t * 29 + s * 2);

  // ---------- props
  function torch(x, y, t, s = 1) {   // wall torch (bracket + flame); y = bracket top
    const fl = flick(t, x * 0.01);
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">` + Pth(`M-14,0 L14,0 L8,80 L-8,80Z`, '#5E3C1E', 6) + R(-20, 34, 40, 12, '#2A2C31', 5, 4) +
      Pth(`M-24,4 Q-30,${f(-60 * fl)} 0,${f(-110 * fl)} Q30,${f(-60 * fl)} 24,4Z`, '#FFB347', 6) + Pth(`M-10,0 Q-12,${f(-40 * fl)} 0,${f(-70 * fl)} Q12,${f(-40 * fl)} 10,0Z`, '#FFE28A', 0) + '</g>';
  }
  function handTorch(x, y, t, ang = -0.2) {   // carried torch: stick from hand (x,y) upward
    const fl = flick(t, x * 0.013), c = Math.cos(ang), s = Math.sin(ang), tip = [x + s * 120, y - c * 120];
    return `<path d="M${f(x - s * 20)},${f(y + c * 20)} L${f(tip[0])},${f(tip[1])}" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M${f(x - s * 20)},${f(y + c * 20)} L${f(tip[0])},${f(tip[1])}" stroke="#6B4423" stroke-width="10" stroke-linecap="round"/>` +
      `<g transform="translate(${f(tip[0])} ${f(tip[1])})">` + Pth(`M-22,6 Q-28,${f(-50 * fl)} 0,${f(-96 * fl)} Q28,${f(-50 * fl)} 22,6Z`, '#FFB347', 6) + Pth(`M-9,2 Q-11,${f(-34 * fl)} 0,${f(-60 * fl)} Q11,${f(-34 * fl)} 9,2Z`, '#FFE28A', 0) + '</g>';
  }
  function halberd(x, y, ang = 0.05) {   // pole arm held at hand (x, y)
    const c = Math.cos(ang), s = Math.sin(ang), top = [x + s * 330, y - c * 330], bot = [x - s * 160, y + c * 160];
    let o = `<path d="M${f(bot[0])},${f(bot[1])} L${f(top[0])},${f(top[1])}" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M${f(bot[0])},${f(bot[1])} L${f(top[0])},${f(top[1])}" stroke="#7A5230" stroke-width="7" stroke-linecap="round"/>`;
    o += `<g transform="translate(${f(top[0])} ${f(top[1])}) rotate(${f((ang * 180) / Math.PI)})">` + Pth('M0,-60 L10,-20 L44,-10 Q52,20 40,40 L6,22 L0,30 L-8,10 L-22,4 L-8,-6Z', '#C7CDD4', 5.5) + '</g>';
    return o;
  }
  function stoneWall(x0, x1, y0, y1, c1, c2, bw = 150, bh = 64) {
    let o = R(x0, y0, x1 - x0, y1 - y0, c1, 0);
    for (let r = 0, y = y0; y < y1; r++, y += bh) {
      o += `<path d="M${f(x0)},${f(y)} L${f(x1)},${f(y)}" stroke="${c2}" stroke-width="5"/>`;
      for (let x = x0 + (r % 2) * bw * 0.5; x < x1; x += bw) o += `<path d="M${f(x)},${f(y)} L${f(x)},${f(Math.min(y1, y + bh))}" stroke="${c2}" stroke-width="5"/>`;
    }
    return o;
  }
  function crown(x, y, s = 1, glint = 0) {   // standalone crown (St Edward's-like: arches + cross)
    let o = `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">`;
    o += Pth('M-60,0 L60,0 L56,-34 L-56,-34Z', '#F2C230', 6) + Pth('M-56,-34 Q-50,-96 0,-100 Q50,-96 56,-34', '#A3192C', 6) + Pth('M-56,-34 Q-40,-110 0,-104 Q40,-110 56,-34', 'none', 8);
    o += `<path d="M-56,-34 Q-40,-110 0,-104 Q40,-110 56,-34" stroke="#F2C230" stroke-width="7" fill="none"/><path d="M0,-34 L0,-104" stroke="${INK}" stroke-width="13"/><path d="M0,-34 L0,-104" stroke="#F2C230" stroke-width="6"/>`;
    o += Circ(0, -110, 10, '#F2C230', 5) + Pth('M-7,-120 L7,-120 L7,-128 L14,-128 L14,-140 L7,-140 L7,-150 L-7,-150 L-7,-140 L-14,-140 L-14,-128 L-7,-128Z', '#F2C230', 4);
    o += R(-62, -12, 124, 16, '#F4F1EA', 5, 6) + Circ(-30, -22, 7, '#2E8BFF', 4) + Circ(0, -22, 9, '#E0393E', 4) + Circ(30, -22, 7, '#1E9E57', 4);
    if (glint > 0) o += `<g opacity="${f(glint)}" transform="translate(40 -70)"><path d="M0,-34 L6,-6 L34,0 L6,6 L0,34 L-6,6 L-34,0 L-6,-6Z" fill="#FFFFFF" stroke="${INK}" stroke-width="3"/></g>`;
    return o + '</g>';
  }
  function orb(x, y, s = 1) { return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">` + Circ(0, -36, 36, '#F2C230', 6) + `<path d="M-36,-36 L36,-36 M0,-72 L0,0" stroke="${INK}" stroke-width="5"/>` + Pth('M-5,-72 L5,-72 L5,-80 L11,-80 L11,-90 L5,-90 L5,-98 L-5,-98 L-5,-90 L-11,-90 L-11,-80 L-5,-80Z', '#F2C230', 4) + Circ(-14, -48, 6, '#E0393E', 3.5) + '</g>'; }
  function sceptre(x, y, ang = -0.5, s = 1) { return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f((ang * 180) / Math.PI)}) scale(${s})"><path d="M0,0 L0,-190" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M0,0 L0,-190" stroke="#F2C230" stroke-width="8" stroke-linecap="round"/>` + Circ(0, -200, 16, '#7C3AED', 5) + Pth('M-4,-216 L4,-216 L4,-232 L-4,-232Z', '#F2C230', 3.5) + '</g>'; }
  function coins(x, y, n, seed = 0, s = 1) { let o = ''; for (let i = 0; i < n; i++) { const a = hash(i + seed), b = hash(i * 3 + seed); o += `<ellipse cx="${f(x + (a - 0.5) * 120 * s)}" cy="${f(y - b * 30 * s)}" rx="${f(17 * s)}" ry="${f(11 * s)}" fill="#F2C230" stroke="${INK}" stroke-width="4"/>`; } return o; }
  function chest(x, y, open = 1, fill = 1) {   // treasure chest of gold coins, lid tipped back
    let o = Pth(`M${x - 112},${y - 120} L${x + 112},${y - 120} L${x + 124},${y - 120 - 120 * open} L${x - 100},${y - 120 - 120 * open}Z`, '#5A3A1E', 6);   // open lid (inside)
    o += R(x - 110, y - 120, 220, 120, '#7A4A26', 6, 8) + R(x - 110, y - 70, 220, 14, '#3F2A18', 0) + R(x - 14, y - 88, 28, 32, '#F2C230', 5, 4);
    o += R(x - 104, y - 126, 208, 14, '#2A1A0E', 0);
    if (fill > 0) { o += Pth(`M${x - 104},${y - 118} Q${x},${y - 118 - 70 * fill} ${x + 104},${y - 118}Z`, '#F2C230', 6); o += coins(x, y - 126 - 30 * fill, Math.round(9 * fill), 3); }
    return o;
  }
  function sack(x, y, size, label) {   // loot sack held at the top (x, y = the knot)
    const w = 60 * size, h = 90 * size;
    return Pth(`M${f(x - 12)},${f(y)} Q${f(x - w)},${f(y + h * 0.3)} ${f(x - w * 0.9)},${f(y + h)} Q${f(x)},${f(y + h * 1.15)} ${f(x + w * 0.9)},${f(y + h)} Q${f(x + w)},${f(y + h * 0.3)} ${f(x + 12)},${f(y)}Z`, '#B48A55', 6) + `<path d="M${f(x - 14)},${f(y + 4)} L${f(x + 14)},${f(y + 4)}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` + (label ? Txt(x, y + h * 0.75, label, 46 * size, '#5E3C1E') : '');
  }
  function zzz(x, y, t, a = 1) { let o = ''; for (let i = 0; i < 3; i++) { const u = ((t * 0.7 + i / 3) % 1); o += Txt(x + u * 60 + Math.sin(u * 6) * 10, y - u * 140, 'Z', 30 + 26 * u, '#E8ECF5', `opacity="${f(a * Math.sin(u * Math.PI))}" stroke="${INK}" stroke-width="3"`); } return o; }
  function speedLines(x, y, dir, a) { if (a <= 0.02) return ''; let o = `<g opacity="${f(a)}" stroke="#E8ECF5" stroke-width="7" stroke-linecap="round">`; for (let i = 0; i < 4; i++) o += `<path d="M${f(x - dir * (60 + i * 14))},${f(y - 140 + i * 70)} l${f(-dir * (90 + 30 * (i % 2)))},0"/>`; return o + '</g>'; }
  function dust(x, y, a, s = 1) { if (a <= 0.02) return ''; let o = ''; for (let i = 0; i < 5; i++) o += Circ(x + (i - 2) * 34 * s * (1 + a), y - 10 - (i % 2) * 18, (18 + i * 3) * s * (0.6 + a), '#B9B2A6', 4, `opacity="${f(1 - a)}"`); return o; }
  function arch(x, y, w, h, fill) { return Pth(`M${f(x - w / 2)},${f(y)} L${f(x - w / 2)},${f(y - h + w / 2)} A${f(w / 2)},${f(w / 2)} 0 0 1 ${f(x + w / 2)},${f(y - h + w / 2)} L${f(x + w / 2)},${f(y)}Z`, fill, 7); }
  function barrel(x, y, s = 1) { return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">` + Pth('M-70,0 Q-86,-90 -70,-180 L70,-180 Q86,-90 70,0Z', '#7A4F2A', 6) + `<path d="M-80,-40 Q0,-30 80,-40 M-80,-140 Q0,-150 80,-140" stroke="#3A3E47" stroke-width="12" fill="none"/>` + `<path d="M-30,-176 L-30,-4 M25,-176 L25,-4" stroke="#5E3C1E" stroke-width="4"/>` + '</g>'; }
  function stars(W, H, n, seed) { let o = ''; for (let i = 0; i < n; i++) o += `<circle cx="${f(hash(i + seed) * W)}" cy="${f(hash(i * 7 + seed) * H * 0.6)}" r="${f(1.5 + hash(i * 3) * 2.5)}" fill="#E8ECF5" opacity="${f(0.4 + hash(i * 5) * 0.5)}"/>`; return o; }

  // ---------- title tag (CLAUDE.md style: white rounded box with a blue accent bar), top-left
  function tag(text, a, W, sub) {
    if (a <= 0.01) return '';
    const sx = lerp(-40, 0, o3(a)), w = 40 + text.length * 44;
    return `<g transform="translate(${f(56 + sx)} 52)" opacity="${f(clamp01(a * 2))}"><rect x="0" y="0" width="${w}" height="96" rx="18" fill="#FFFFFF" stroke="${INK}" stroke-width="6"/><rect x="0" y="0" width="22" height="96" rx="10" fill="#1E5BFF"/><text x="${f(w / 2 + 10)}" y="70" font-family="Inter, 'Arial Black', sans-serif" font-weight="900" font-size="64" fill="${INK}" text-anchor="middle">${text}</text>` +
      (sub ? `<text x="34" y="138" font-family="Inter, sans-serif" font-weight="800" font-size="34" fill="#FFFFFF" stroke="${INK}" stroke-width="7" paint-order="stroke">${sub}</text>` : '') + '</g>';
  }
  function label(text, x, y, a, opt = {}) {   // white rounded label box (+ optional line to a dot)
    if (a <= 0.01) return '';
    const fs = opt.size || 40, w = text.length * fs * 0.6 + 44, h = fs + 30, k = 0.7 + 0.3 * sp(a, 0.8);
    let o = `<g opacity="${f(clamp01(a * 2))}">`;
    if (opt.dot) o += `<path d="M${f(x)},${f(y)} L${f(opt.dot[0])},${f(opt.dot[1])}" stroke="${INK}" stroke-width="4"/>` + Circ(opt.dot[0], opt.dot[1], 9, opt.color || '#1E5BFF', 4);
    o += `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})"><rect x="${f(-w / 2)}" y="${f(-h / 2)}" width="${f(w)}" height="${f(h)}" rx="14" fill="#FFFFFF" stroke="${INK}" stroke-width="5"/>` +
      `<text x="0" y="${f(fs * 0.36)}" font-family="Inter, 'Arial Black', sans-serif" font-weight="900" font-size="${fs}" fill="${opt.color || INK}" text-anchor="middle">${text}</text></g></g>`;
    return o;
  }

  // =====================================================================================================
  // SCENES. Each returns { world, cam, lights, bg, dark, overlay, tint }
  // =====================================================================================================
  const SC = {};

  // ---- 1. palace gate at night: guards with torches pass, two thieves peek from behind barrels, then sneak in
  SC.gate = (t, T) => {
    const C = { stone: '#3A3E4E', mortar: '#2B2E3B', sky: '#0E1428', ground: '#25272F' };
    let w = '';
    // sky details
    w += `<rect x="-3000" y="-2400" width="6000" height="2400" fill="${C.sky}"/>` + Circ(620, -1240, 80, '#F3EED8', 6) + Circ(650, -1260, 16, '#DCD5BA', 0) + Circ(595, -1215, 11, '#DCD5BA', 0);
    for (let i = 0; i < 40; i++) w += `<circle cx="${f(-2600 + hash(i) * 5200)}" cy="${f(-2300 + hash(i * 7) * 1200)}" r="${f(3 + hash(i * 3) * 4)}" fill="#E8ECF5" opacity="${f(0.5 + 0.4 * hash(i * 9))}"/>`;
    // the keep with corner turrets + domes (a Tower-of-London-like silhouette) behind the wall
    w += R(-1500, -1500, 1100, 900, '#3E4252', 6) + stoneWall(-1494, -406, -1494, -606, '#3E4252', '#33364A', 170, 70);
    for (const tx of [-1560, -460]) { w += R(tx - 70, -1720, 140, 1100, '#444858', 6); w += Pth(`M${tx - 80},${-1720} Q${tx - 80},${-1840} ${tx},${-1900} Q${tx + 80},${-1840} ${tx + 80},${-1720}Z`, '#5B6170', 6) + `<path d="M${tx},-1900 L${tx},-1960" stroke="${INK}" stroke-width="8"/>` + Pth(`M${tx},-1960 L${tx + 50},-1945 L${tx},-1930Z`, '#C7CDD4', 4); }
    for (let i = 0; i < 4; i++) w += arch(-1300 + i * 240, -1160, 60, 120, '#F2C46A');
    // curtain wall + battlements + the gate
    w += stoneWall(-3000, 3000, -820, 0, C.stone, C.mortar, 170, 72) + `<path d="M-3000,-820 L3000,-820" stroke="${INK}" stroke-width="8"/>`;
    for (let x = -3000; x < 3000; x += 180) w += R(x, -900, 100, 82, C.stone, 6);
    w += arch(420, 0, 420, 620, '#14161E') + `<g opacity="0.95">` + (() => { let g = ''; for (let x = 230; x <= 610; x += 54) g += `<path d="M${x},-560 L${x},-380" stroke="${INK}" stroke-width="16"/><path d="M${x},-560 L${x},-380" stroke="#5A5F6B" stroke-width="7"/>`; for (let y = -540; y <= -380; y += 54) g += `<path d="M230,${y} L610,${y}" stroke="${INK}" stroke-width="14"/><path d="M230,${y} L610,${y}" stroke="#5A5F6B" stroke-width="6"/>`; return g; })() + '</g>';
    w += Pth('M190,-610 L650,-610', 'none', 10);
    w += torch(120, -520, t) + torch(720, -520, t + 1.1);
    // cobbles
    w += R(-3000, 0, 6000, 900, C.ground, 0) + `<path d="M-3000,2 L3000,2" stroke="${INK}" stroke-width="8"/>`;
    for (let i = 0; i < 70; i++) w += `<ellipse cx="${f(-2600 + hash(i * 2) * 5200)}" cy="${f(40 + hash(i * 11) * 500)}" rx="${f(40 + hash(i) * 30)}" ry="${f(12 + hash(i * 4) * 6)}" fill="#353845" stroke="#22242D" stroke-width="4"/>`;
    // guards: walk from the gate to the right, torches up (0 → ~3.3 s)
    const lights = [[120, -560, 520, 0.85], [720, -560, 520, 0.85], [620, -1240, 600, 0.25, '#9DB4FF']];
    let gw = '';
    [[0, 0], [1, 0.55]].forEach(([i, dl]) => {
      const tt = Math.max(0, t - dl), x = 380 - i * 320 + tt * 330 + dl * 330;
      const p = gait(tt * 330, 'walk', tt, { x, y: 30 + i * 10, s: 1.02, dir: 1, face: 0.6 + 0.1 * Math.sin(tt * 2 + i), expr: 'deadpan', blink: blinkAt(tt, 2.3, i), armR: { x: 34, y: 20, bend: -0.6 }, handR: 'fist' });
      const hp = G.handPos(p, 'R');
      if (i === 1) { gw += halberd(hp[0] - 30, hp[1] + 40, 0.04) + who('guard', p); }
      else { gw += who('guard', p) + handTorch(hp[0], hp[1], t + i, 0.12); lights.push([hp[0] + 14, hp[1] - 150, 460, 0.9]); }
    });
    // thieves behind barrels (x ≈ -700): peek on "crew of thieves", sneak to the gate once the guards are gone
    const tPeek = T.h2[0] + 0.1, tGo = T.h2[0] + 1.5, d = Math.max(0, t - tGo) * 300;
    let tw = '';
    const thief = (name, x0, delay) => {
      const dd = Math.max(0, (t - tGo - delay) * 300);
      if (t < tGo + delay) {   // hiding / peeking
        const rise = o3(win(t, tPeek + delay * 0.5, tPeek + 0.35 + delay * 0.5));
        const look = t < tPeek + 0.9 ? 1 : t < tPeek + 1.1 ? -0.6 : 0.85;
        return who(name, { x: x0, y: 0, s: 1, dir: 1, crouch: 1, sit: 0.12 * (1 - rise), bob: lerp(-120, 0, rise), face: 0.7 * look, look: [look, 0.1], expr: rise > 0.5 ? 'suspicious' : 'neutral', headDX: 6,
          armL: { x: 14, y: 30, bend: 0.8 }, armR: { x: 44, y: 18, bend: -0.8 }, handR: 'fist', legL: { x: -34, y: 150, bend: 0.4 }, legR: { x: 30, y: 150, bend: -0.4 }, blink: blinkAt(t, 2.1, x0) });
      }
      return who(name, gait(dd, 'sneak', t, { x: x0 + dd, y: 0, s: 1, dir: 1, face: 0.85, look: [1, 0.1] }));
    };
    tw += thief('buddy', -860, 0.12) + thief('guide', -700, 0);
    { const na = win(t, tPeek + 0.5, tPeek + 0.8) * (1 - win(t, tGo + 0.4, tGo + 0.7)); tw += label('GUS', -860, -600, na, { size: 46 }) + label('OTTO', -690, -600, na, { size: 46, color: '#1E5BFF' }); }
    w += tw;
    w += barrel(-640, 40, 1.05) + barrel(-470, 50, 0.95) + barrel(-560, -140, 0.9);   // barrels in front of the thieves
    w += gw;
    lights.push([-560, -260, 380, 0.35]);
    // camera: low, slow push; then follow the sneak toward the gate
    const follow = o3(win(t, tGo, tGo + 1.2));
    const cam = { cx: lerp(lerp(-250, -120, io(win(t, 0, tGo))), -700 + d + 260, follow), cy: lerp(-760, -420, io(win(t, 0.6, tGo + 0.8))), z: lerp(0.74, 1.15, io(win(t, 0.3, tGo + 1.2))) };
    return { world: w, cam, lights, bg: C.sky, dark: 0.55 };
  };

  // ---- 2. torch-lit hall: a guard with his back turned; they tiptoe past, freeze when he shifts, carry on
  SC.hall = (t, T) => {
    const t0 = T.h3[0] - 0.2;
    const C = { stone: '#4E4A52', mortar: '#3A363E', floor: '#3A3030' };
    let w = stoneWall(-3000, 4000, -1400, 0, C.stone, C.mortar, 160, 66);
    // banners + torches every 600 units
    for (let k = -3; k < 7; k++) {
      const x = k * 600;
      if (k % 2) w += Pth(`M${x - 70},-1150 L${x + 70},-1150 L${x + 70},-760 L${x},-700 L${x - 70},-760Z`, '#8E1E2A', 6) + crown(x, -880, 0.5);
      else w += torch(x, -760, t + k);
    }
    w += R(-3000, 0, 7000, 700, C.floor, 0) + `<path d="M-3000,2 L4000,2" stroke="${INK}" stroke-width="8"/>`;
    for (let x = -3000; x < 4000; x += 260) w += `<path d="M${x},2 L${x - 160},700" stroke="#2C2424" stroke-width="5"/>`;
    w += R(-3000, 120, 7000, 110, '#7E1E26', 0) + `<path d="M-3000,120 L4000,120 M-3000,230 L4000,230" stroke="${INK}" stroke-width="6"/>`;   // red carpet
    const lights = []; for (let k = -2; k < 7; k += 2) lights.push([k * 600, -800, 520, 0.9]);
    // the guard (x = 900) faces right (away); on "guards" he starts to turn his head → they freeze → he looks back
    const gx = 950, turn = bump(t, t0 + 0.35, t0 + 1.25);
    const gp = { x: gx, y: 60, s: 1.02, dir: 1, face: lerp(0.6, -0.5, clamp01(turn * 1.4)), look: [lerp(1, -1, turn), 0], expr: turn > 0.3 ? 'suspicious' : 'deadpan', ...standLegs(28),
      armR: { x: 30, y: 30, bend: -0.6 }, handR: 'fist', bob: Math.sin(t * 3) * 2 };
    const hp = G.handPos(gp, 'R');
    // thieves: sneak, freeze (0.45 → 1.15 s after t0), then continue
    const moveT = (tt) => (tt < 0.45 ? tt : tt < 1.15 ? 0.45 + (tt - 0.45) * 0.05 : 0.485 + (tt - 1.15));
    const frozen = t > t0 + 0.45 && t < t0 + 1.15;
    let tw = '';
    [['buddy', -150, 0.1], ['guide', 0, 0]].forEach(([n, off, dl]) => {
      const dd = Math.max(0, moveT(t - t0 - dl)) * 330, x = 300 + off + dd;
      const p = gait(dd, 'sneak', t, { x, y: 40, s: 1, dir: 1, face: frozen ? 0.2 : 0.85, look: frozen ? [0.4, 0] : [1, 0.1] });
      if (frozen) { p.expr = 'surprised'; p.crouch = 0.74; p.blink = 0; }
      tw += who(n, p);
    });
    w += tw + halberd(hp[0] - 26, hp[1] + 40, 0.03) + who('guard', gp);
    if (frozen) w += Txt(gx - 110, -560, '?', 90, '#FFFFFF', `stroke="${INK}" stroke-width="6" opacity="${f(win(t, t0 + 0.5, t0 + 0.6))}"`);
    const cx = 420 + Math.max(0, moveT(t - t0)) * 330 + 120;
    return { world: w, cam: { cx: cx + 60, cy: -360, z: 1.18 }, lights, bg: '#141018', dark: 0.5 };
  };

  // ---- 3. the King's chamber: snoring King; crown, orb, sceptre on a cushion; a chest of gold. Grab and run.
  function chamberSet(t, day) {
    const C = day ? { wall: '#8A7C76', mortar: '#776A66', floor: '#7A5236' } : { wall: '#4A4250', mortar: '#3C3542', floor: '#4E3424' };
    let w = stoneWall(-2600, 2600, -1500, 0, C.wall, C.mortar, 170, 70);
    // tapestry
    w += R(-1500, -1300, 520, 760, day ? '#A0303C' : '#7A1E2A', 7, 6) + R(-1460, -1260, 440, 680, 'none', 0) + `<path d="M-1460,-1260 L-1020,-1260 L-1020,-580 L-1460,-580Z" stroke="#E0B040" stroke-width="6" fill="none"/>` + crown(-1240, -880, 0.9) + `<path d="M-1500,-1300 L-980,-1300" stroke="${INK}" stroke-width="16"/>`;
    // arched window (moon / morning sky)
    w += arch(-300, -620, 300, 560, day ? '#F6D9A0' : '#1C2848') + `<path d="M-300,-1180 L-300,-620 M-450,-880 L-150,-880" stroke="${INK}" stroke-width="12"/>`;
    if (!day) w += Circ(-230, -1020, 34, '#F3EED8', 5);
    else w += Circ(-360, -960, 60, '#FFF1C2', 5);
    // floor + rug
    w += R(-2600, 0, 5200, 800, C.floor, 0) + `<path d="M-2600,2 L2600,2" stroke="${INK}" stroke-width="8"/>`;
    for (let x = -2600; x < 2600; x += 200) w += `<path d="M${x},2 L${x - 120},800" stroke="#3A2618" stroke-width="5"/>`;
    w += `<ellipse cx="-250" cy="160" rx="760" ry="110" fill="${day ? '#2E5A8A' : '#22406A'}" stroke="${INK}" stroke-width="7"/><ellipse cx="-250" cy="160" rx="680" ry="84" fill="none" stroke="#E0B040" stroke-width="6"/>`;
    // the door they come in / run out through (left)
    w += arch(-2050, 0, 360, 760, '#2A1C14') + R(-2210, -600, 320, 600, '#5E3C1E', 6, 0) + `<path d="M-2130,-600 L-2130,0 M-2050,-600 L-2050,0 M-1970,-600 L-1970,0" stroke="#3E2814" stroke-width="5"/>`;
    // the four-poster bed (right)
    w += R(780, -1180, 30, 1180, '#5E3C1E', 6) + R(1960, -1180, 30, 1180, '#5E3C1E', 6) + R(760, -1240, 1250, 90, '#8E1E2A', 7, 8) + Pth('M760,-1150 Q860,-1000 820,-560 L760,-560Z', '#A0303C', 6) + Pth('M2010,-1150 Q1910,-1000 1950,-560 L2010,-560Z', '#A0303C', 6);
    w += R(800, -1000, 60, 760, '#6E4A2A', 6, 6) + R(810, -380, 1170, 230, '#6E4A2A', 7, 10) + R(820, -440, 1150, 90, '#F4F1EA', 6, 30);
    return w;
  }
  function pedestal(x, has) {   // velvet cushion on a stand with the crown jewels
    let o = R(x - 30, -330, 60, 330, '#5E3C1E', 6) + R(x - 120, -40, 240, 40, '#5E3C1E', 6, 6) + Pth(`M${x - 160},-330 Q${x},-390 ${x + 160},-330 Q${x + 170},-300 ${x + 150},-290 Q${x},-270 ${x - 150},-290 Q${x - 170},-300 ${x - 160},-330Z`, '#7C2CB5', 6);
    for (const k of [-1, 1]) o += `<path d="M${x + k * 158},-300 l${k * 10},34" stroke="#F2C230" stroke-width="8" stroke-linecap="round"/>`;
    if (has.crown) o += crown(x - 20, -340, 0.9, has.glint || 0);
    if (has.orb) o += orb(x + 100, -330, 0.8);
    if (has.sceptre) o += sceptre(x - 110, -330, -0.45, 0.8);
    return o;
  }
  function lyingKing(t, wake, outfit) {   // the King asleep in bed, head on the pillow; wake 0..1 sits him up
    const sit = io(clamp01(wake));
    const p = { x: 0, y: 0, s: 1.05, dir: -1, face: lerp(0.0, -0.4, sit), expr: wake > 0.1 ? 'deadpan' : 'deadpan', blink: wake < 0.05 ? 1 : blinkAt(t, 2.5, 3),
      armL: { x: lerp(-8, -40, sit), y: lerp(116, 80, sit), bend: 0.15 }, armR: { x: lerp(8, 40, sit), y: lerp(116, 80, sit), bend: -0.15 }, ...standLegs(20), outfit: OUT[outfit] };
    p.dir = 1; p.face = lerp(0.35, -0.4, sit);
    const ang = lerp(-90, -4, sit), hx = lerp(1300, 1150, sit), hy = lerp(-410, -230, sit);
    let o = `<g transform="translate(${hx} ${hy}) rotate(${f(ang)}) translate(0 0)">${G.draw(Object.assign(p, { x: 0, y: 0 }))}</g>`;
    // blanket over the body
    const bx = lerp(1010, 1080, sit);
    o += Pth(`M${f(bx)},-350 Q${f(bx + 40)},${f(-470 - Math.sin(t * 2.2) * 14 * (1 - sit))} 1300,-460 Q1700,-470 1900,-400 Q1960,-370 1960,-330 L1960,-170 L${f(bx)},-170Z`, '#2E5A8A', 7) + `<path d="M${f(bx)},-310 L1960,-310" stroke="#E0B040" stroke-width="6"/>`;
    return o;
  }
  SC.chamber = (t, T) => {
    const tIn = T.h5[0] - 0.35, tCrown = T.h6[0], tGold = T.h6[0] + 1.0, tRun = T.h7[0] - 0.05;
    let w = chamberSet(t, false);
    const has = { crown: t < tCrown + 0.05, orb: t < tCrown + 0.6, sceptre: t < tCrown + 0.6, glint: bump(t, tIn + 0.6, tIn + 1.2) };
    w += pedestal(-250, has);
    const gold = clamp01(1 - win(t, tGold, tGold + 0.8));
    w += chest(320, 40, 1, gold);
    w += lyingKing(t, 0, 'kingNight');
    w += zzz(930, -520, t, 1);
    // thieves: enter from the door (x -2000) → stand at the pedestal (guide at -420, buddy at 160 by the chest)
    const arrive = (x0, x1, a, b, tt) => lerp(x0, x1, io(win(tt, a, b)));
    let tw = '', fxw = '';
    // guide
    {
      let p;
      if (t < tCrown - 0.15) {
        const x = arrive(-1900, -520, tIn, tIn + 1.6, t);
        p = gait(x + 1900, 'sneak', t, { x, y: 60, s: 1.02, dir: 1, face: 0.85, look: [1, -0.1] });
        if (t > tIn + 1.6) Object.assign(p, standLegs(30), { crouch: 0.3, lean: 0.12, expr: 'confident', face: 0.7, look: [1, -0.3], bob: 0 });
      } else if (t < tRun) {   // lifts the crown, admires it, pops it on his own head
        const lift = io(win(t, tCrown - 0.15, tCrown + 0.25)), onHead = io(win(t, tCrown + 1.2, tCrown + 1.55));
        p = { x: -520, y: 60, s: 1.02, dir: 1, face: 0.6, ...standLegs(30), crouch: 0.1, expr: onHead > 0.5 ? 'confident' : 'surprised', look: [1, -0.6 * (1 - onHead)] };
        const target = onHead > 0 ? null : [lerp(-270, -300, lift), lerp(-380, -500, lift)];
        if (target) { p.armR = G.reach(p, 'R', target); p.armL = G.reach(p, 'L', [target[0] - 60, target[1] + 10]); p.handR = p.handL = 'grip'; fxw += crown(target[0] - 30, target[1] + 40, 0.9, bump(t, tCrown + 0.25, tCrown + 0.7)); }
        else { p.armR = { x: 40, y: -40 * (1 - onHead) + 100 * onHead, bend: -0.3 }; p.handR = 'fist'; p.outfit = Object.assign({}, OUT.guide, { hat: 'crown' }); p.armL = { x: -20, y: 108, bend: 0.25 }; }
        // freeze + look at the King when he snorts (just before the run)
        if (t > tRun - 0.55) { p.face = -0.2; p.look = [-1, 0]; p.expr = 'surprised'; }
      } else {
        const dd = (t - tRun) * 900;
        p = gait(dd, 'run', t, { x: -520 - dd, y: 60, s: 1.02, dir: -1, face: -0.6, look: [-1, 0], outfit: Object.assign({}, OUT.guide, { hat: 'crown' }) });
        fxw += speedLines(-520 - dd, -200, -1, win(t, tRun, tRun + 0.2));
      }
      tw += who('guide', p);
    }
    // buddy
    {
      let p;
      if (t < tGold - 0.1) {
        const x = arrive(-2050, 60, tIn + 0.2, tIn + 2.0, t);
        p = gait(x + 2050, 'sneak', t, { x, y: 50, s: 1.0, dir: 1, face: 0.85, look: [1, 0] });
        if (t > tIn + 2.0) Object.assign(p, standLegs(30), { crouch: 0.2, lean: 0.1, expr: 'suspicious', face: lerp(0.85, -0.2, bump(t, tCrown + 0.3, tCrown + 0.9)), bob: 0 });
      } else if (t < tRun) {   // scoops the coins into his sack
        const sc = (t - tGold) * 7;
        p = { x: 60, y: 50, s: 1.0, dir: 1, face: 0.8, ...standLegs(34), crouch: 0.35, lean: 0.3, expr: 'confident', look: [1, 0.4] };
        p.armR = G.reach(p, 'R', [230 + 40 * Math.sin(sc), -190 + 20 * Math.cos(sc)]); p.handR = 'grip';
        p.armL = { x: 34, y: 50, bend: 0.4 };
        const hp = G.handPos(p, 'L');
        fxw += sack(hp[0], hp[1] - 10, 1.0 + 0.6 * win(t, tGold, tGold + 0.8), '£');
        for (let k = 0; k < 3; k++) { const u = ((t - tGold) * 2.2 + k / 3) % 1; if (t < tRun - 0.6) fxw += coins(lerp(300, hp[0], u), lerp(-200, hp[1], u) - Math.sin(u * Math.PI) * 120, 1, 20 + k, 0.8); }
        if (t > tRun - 0.55) { p.face = 0.2; p.look = [1, -0.3]; p.expr = 'surprised'; p.lean = 0.05; }
      } else {
        const dd = (t - tRun - 0.08) * 900, x = 60 - Math.max(0, dd);
        p = gait(Math.max(0, dd), 'run', t, { x, y: 50, s: 1.0, dir: -1, face: -0.6, look: [-1, 0] });
        const hp = G.handPos(p, 'R');
        fxw += sack(hp[0] + 20, hp[1] - 30, 1.3, '£');
      }
      tw += who('buddy', p);
    }
    w += tw + fxw;
    // a snort: the King shifts (they freeze) right before they run
    if (t > tRun - 0.55 && t < tRun) w += Txt(1200, -470, 'SNORT', 54, '#FFFFFF', `stroke="${INK}" stroke-width="7" paint-order="stroke" opacity="${f(bump(t, tRun - 0.55, tRun + 0.05))}"`);
    // the door slams after them: dust
    w += dust(-2000, 0, win(t, tRun + 0.55, tRun + 1.1), 1.4);
    const lights = [[-400, -1000, 520, 0.55, '#9DB4FF'], [-250, -420, 420, 0.65, '#FFD27A'], [320, -160, 360, 0.65], [1300, -640, 520, 0.35, '#FFD27A']];
    lights.push([680, -420, 420, 0.8]);
    w += `<g>${(() => { let c = ''; c += R(620, -230, 120, 230, '#5E3C1E', 6, 6); for (const [x, y] of [[680, -340]]) c += R(x - 18, y, 36, 110, '#EDE6D6', 5, 6) + Pth(`M${x - 10},${y} Q${x - 14},${y - 30} ${x},${y - 56} Q${x + 14},${y - 30} ${x + 10},${y}Z`, '#FFB347', 5); return c; })()}</g>`;
    // camera: wide on the room as they enter → in close on the grab → whip left with the run
    let cam = { cx: lerp(-560, -200, io(win(t, tIn + 0.9, tCrown))), cy: -470, z: lerp(0.86, 0.98, io(win(t, tIn + 0.9, tCrown))) };
    if (t < tIn + 0.9) cam = { cx: lerp(1250, 1180, win(t, tIn - 0.4, tIn + 0.9)), cy: lerp(-470, -500, win(t, tIn - 0.4, tIn + 0.9)), z: lerp(1.05, 1.15, win(t, tIn - 0.4, tIn + 0.9)) };   // open on the snoring King
    if (t > tRun - 0.55 && t < tRun) cam = { cx: 1150, cy: -480, z: 1.2 };   // cut: the King snorts
    if (t > tCrown - 0.3) cam = { cx: lerp(cam.cx, -200, io(win(t, tCrown - 0.3, tCrown + 0.2))), cy: lerp(-460, -470, 1), z: lerp(cam.z, 1.08, io(win(t, tCrown - 0.3, tCrown + 0.3))) };
    if (t > tRun) cam = { cx: lerp(-200, -1500, io(win(t, tRun, tRun + 0.6))), cy: -440, z: lerp(1.08, 0.82, io(win(t, tRun, tRun + 0.6))) };
    if (t > tRun + 1.1) cam = { cx: lerp(-1500, 1150, io(win(t, tRun + 1.1, tRun + 2.3))), cy: lerp(-440, -480, io(win(t, tRun + 1.1, tRun + 2.3))), z: lerp(0.82, 1.15, io(win(t, tRun + 1.1, tRun + 2.3))) };   // back to the King, still snoring
    lights.push([-160, -480, 260, 0.6, '#FFD27A']);
    return { world: w, cam, lights, bg: '#141018', dark: 0.5 };
  };

  // ---- 4. next morning: the King wakes, sees the empty cushion, double-take, FURIOUS at his advisers
  SC.morning = (t, T) => {
    const t0 = T.h8[1] + 0.45, tLook = T.m1[0] + 0.6, tRage = T.k1[0] - 0.25, tPoint = T.m2[0] + 0.6;
    let w = chamberSet(t, true);
    w += pedestal(-250, {}) + coins(-250, -330, 1, 9, 0.9) + chest(320, 40, 1, 0);
    const lights = [[-330, -900, 900, 0.9, '#FFE2A0'], [400, -500, 900, 0.5, '#FFE2A0']];
    let cam;
    if (t < tRage) {   // in bed: wakes, stretches, looks at the cushion, double-take
      const wake = io(win(t, t0, t0 + 0.7));
      w += lyingKing(t, wake, 'kingNight');
      // eyes: deadpan → glance → wide
      const dt = t - tLook;
      if (dt > 0.6) w += Txt(1180, -720, '!', 120, '#E0393E', `stroke="${INK}" stroke-width="7" paint-order="stroke" opacity="${f(sp(win(t, tLook + 0.6, tLook + 0.9)))}"`);
      cam = { cx: lerp(700, 860, io(win(t, t0, tRage))), cy: -520, z: lerp(0.82, 0.95, io(win(t, t0, tRage))) };
    } else {   // standing, furious, shouting at two cowering advisers
      const shake = (t < T.k1[1] + 0.2 ? 1 : 0.3) * noise(t * 40, 2) * 6, shout = bump(t, tRage, T.k1[1] + 0.25);
      const kp = { x: 300, y: 80, s: 1.12, dir: 1, face: 0.55 + 0.25 * Math.sin(t * 3), expr: t < T.k1[0] + 0.15 ? 'surprised' : 'annoyed', ...standLegs(40), lean: 0.08 * shout, bob: shake,
        armR: { x: 130, y: 6 + 16 * Math.sin(t * 18) * shout, bend: -0.35 }, handR: 'fist', armL: { x: -130, y: 10 + 16 * Math.sin(t * 16) * shout, bend: 0.35 }, handL: 'fist',
        outfit: Object.assign({}, OUT.kingNight, { flush: 0.75 * win(t, tRage, tRage + 0.4) }) };
      if (t > tPoint) { kp.armR = { x: -110, y: -60, bend: 0.2 }; kp.handR = 'point'; kp.dir = -1; kp.face = -0.6; kp.expr = 'annoyed'; }
      w += who('king', kp);
      if (shout > 0.2 && t < T.k1[1] + 0.2) { w += `<g stroke="${INK}" stroke-width="6" stroke-linecap="round" opacity="${f(shout)}"><path d="M560,-620 l60,-30 M575,-560 l70,0 M560,-500 l60,30"/></g>`; }
      // advisers cower (lean back, hands up)
      [['adviser', 820, 0], ['adviser2', 1050, 1]].forEach(([n, x, i]) => {
        const cower = io(win(t, tRage + 0.1 + i * 0.1, tRage + 0.4 + i * 0.1));
        w += who(n, { x, y: 60 + i * 20, s: 1.0, dir: -1, face: -0.5, expr: 'worried', ...standLegs(30), crouch: 0.25 * cower, lean: -0.22 * cower, bob: noise(t * 30, 5 + i) * 3 * cower,
          armR: { x: -40, y: -30 * cower + 100 * (1 - cower), bend: 0.5 }, handR: 'open', armL: { x: 30, y: -10 * cower + 100 * (1 - cower), bend: -0.5 }, handL: 'open', blink: blinkAt(t, 1.9, i) });
      });
      cam = { cx: lerp(560, 640, io(win(t, tRage, tPoint))) + shake * 0.5, cy: -420, z: lerp(1.05, 0.95, io(win(t, tRage, tPoint + 1))) };
      if (t > tPoint) cam = { cx: lerp(cam.cx, -280, io(win(t, tPoint + 0.4, tPoint + 1.6))), cy: lerp(-420, -880, io(win(t, tPoint + 0.4, tPoint + 1.6))), z: lerp(cam.z, 2.4, Math.pow(win(t, tPoint + 0.5, tPoint + 1.6), 2)) };
    }
    return { world: w, cam, lights, bg: '#2A2228', dark: 0.25, tint: '#1A1008' };
  };

  // ---------- frame
  function scene(name, t, T, W = 1920, H = 1080) {
    LID = 0;
    const S = SC[name](t, T);
    let o = view(S.world, S.cam, W, H, S.bg || '#000');
    if (S.lights) o += lighting(S.lights, S.cam, W, H, S.dark == null ? 0.6 : S.dark, S.tint);
    if (S.overlay) o += S.overlay;
    return o;
  }
  return { scene, SC, OUT, who, gait, standLegs, tag, label, torch, crown, coins, sack, chest, stoneWall, arch, barrel, view, lighting, zzz, dust, speedLines, Txt, R, Pth, Circ, util: { f, clamp01, win, lerp, io, o3, sp, bump, hash, noise, blinkAt, flick } };
})();
if (typeof window !== 'undefined') window.History2D = History2D;
if (typeof module !== 'undefined') module.exports = History2D;
