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
    // owner 2026-11-29: the old King read as a queen (long curly hair, white nightgown, floor-length red robe). Now: short dark hair,
    // trimmed beard + moustache, crown, red royal coat with ermine trim; SAME head asleep and awake.
    king: { tee: '#9C1C2C', teeD: '#7A1220', gear: false, phones: false, hair: 'short', hairCol: '#3A2A20', beard: 0.5, beardCol: '#3A2A20', mustache: true, hat: 'crown', coat: '#7A1220', robe: '#9C1C2C', bodyW: 1.3 },
    kingNight: { tee: '#EDE6D6', teeD: '#CFC6B2', gear: false, phones: false, hair: 'short', hairCol: '#3A2A20', beard: 0.5, beardCol: '#3A2A20', mustache: true, hat: 'nightcap', bodyW: 1.3 },
    adviser: { tee: '#EDE6D6', teeD: '#CFC6B2', gear: false, phones: false, hair: 'wig', coat: '#2E3A5C', cravat: true },
    adviser2: { tee: '#EDE6D6', teeD: '#CFC6B2', gear: false, phones: false, hair: 'wig', hairCol: '#CFC9BD', coat: '#4B2E4F', cravat: true },
    bramah: { tee: '#C9B48A', teeD: '#A8936A', gear: false, phones: false, hair: 'wig', coat: '#5A4632', apron: '#B9A27A', cravat: true },
    chubb: { tee: '#E9E2D0', teeD: '#C9C0AA', gear: false, phones: false, hair: 'short', hairCol: '#5A3E2B', coat: '#2C3445', hat: 'tophat', cravat: true },
    hobbs: { tee: '#D9D2C0', teeD: '#B9B19E', gear: false, phones: false, hair: 'short', hairCol: '#4A3426', coat: '#4A4A50', hat: 'tophat', hatCol: '#3A3A40', mustache: true },
    yale: { tee: '#D9D2C0', teeD: '#B9B19E', gear: false, phones: false, hair: 'short', hairCol: '#8E8A84', beard: 0.3, beardCol: '#E4DFD4', mustache: true, coat: '#3B3026', cravat: true },   // audit: the full grey beard read as a burglar's mask
    yaleSon: { tee: '#E9E2D0', teeD: '#C9C0AA', gear: false, phones: false, hair: 'short', hairCol: '#3A2A20', mustache: true, coat: '#38465C', cravat: true },
    citizen: { tee: '#E9E2D0', teeD: '#C9C0AA', gear: false, phones: false, hair: 'short', hat: 'nightcap', gown: '#E9E2D0' },
    locksmith: { tee: '#C8C0AE', teeD: '#A79F8C', gear: false, phones: false, hair: 'bald', hairCol: '#6A6E76', apron: '#5E4A38', mustache: true },
    crook: { tee: '#4A4E58', teeD: '#383B43', gear: false, phones: false, hair: 'short', hat: 'tricorn', stubble: true },
  };
  const who = (name, pose) => G.draw(Object.assign({ outfit: OUT[name] }, pose));

  // ---------- poses (side view, dir ±1)
  const blinkAt = (t, period = 2.7, seed = 0) => ((((t + seed * 1.3) % period) + period) % period) < 0.09;   // wrap negatives (a negative seed used to mean 'always blinking')
  // walk/sneak/run cycle without foot sliding: stance foot moves back exactly as fast as the body moves forward
  function gait(dist, kind, t, o = {}) {
    const S = kind === 'run' ? 260 : kind === 'sneak' ? 120 : 170;   // stride (body travel per full cycle)
    const ph = dist / S, out = {}, dr = o.dir || 1;   // stride and arm swing follow the facing direction (no moonwalking)
    const lift = kind === 'run' ? 60 : kind === 'sneak' ? 34 : 26;
    let bob = 0;
    ['legR', 'legL'].forEach((k, i) => {
      const u = ((ph + i * 0.5) % 1 + 1) % 1;
      let x, y = 150, rot = 0;
      if (u < 0.5) { x = S * (0.25 - u); }               // stance: foot planted, slides back relative to the hip
      else { const v = (u - 0.5) * 2; x = S * (-0.25 + 0.5 * io(v)); y = 150 - Math.sin(Math.PI * v) * lift; rot = kind === 'sneak' ? 0.35 : 0.15 * Math.sin(Math.PI * v); bob = Math.max(bob, Math.sin(Math.PI * v)); }
      out[k] = { x: dr * (x - (kind === 'run' ? 8 : 0)), y, bend: -0.15 - (150 - y) / 200, rot };
    });
    const sw = Math.sin(ph * Math.PI * 2);
    if (kind === 'sneak') Object.assign(out, { crouch: 0.62, lean: 0.3, bob: 4 * bob, headDX: 14, expr: 'suspicious',
      armR: { x: dr * (40 + 6 * sw), y: 40, bend: -0.3 }, handR: 'fist', armL: { x: dr * (24 - 6 * sw), y: 50, bend: 0.3 }, handL: 'open', handRotL: 1.1 });
    else if (kind === 'run') Object.assign(out, { crouch: 0.18, lean: 0.28, bob: 14 * bob, headDX: 10, expr: 'surprised',
      armR: { x: dr * 60 * sw, y: 80 - 20 * Math.abs(sw), bend: -0.3 }, handR: 'fist', armL: { x: -dr * 60 * sw, y: 80 - 20 * Math.abs(sw), bend: 0.3 }, handL: 'fist' });
    else Object.assign(out, { bob: 6 * bob, armR: { x: dr * (14 + 30 * sw), y: 110, bend: -0.1 }, armL: { x: dr * (-14 - 30 * sw), y: 110, bend: 0.1 } });
    return Object.assign(out, o);
  }
  // mouth while a character speaks one of the voice lines (T[id]): alternates open/closed shapes
  const talkMouth = (t, T, id) => (T[id] && t >= T[id][0] && t <= T[id][1] ? (Math.sin((t - T[id][0]) * 23) > -0.1 ? 'o' : 'tight') : null);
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

  // ===== v4 (owner notes 2026-11-28): real scale (1 m ≈ 250 units, a character ≈ 1.72 m), cinematic sneak-in,
  // the King asleep WEARING his crown, characters talk (mouths move on their voice lines).
  function bushBig(x, y, w, h, wob, seed) {   // a big garden bush (screen space, base centre x,y)
    const C = [], n = 9;
    for (let i = 0; i < n; i++) { const a = Math.PI * (1 + i / (n - 1)), r = w * (0.2 + hash(i + seed) * 0.05); C.push([x + Math.cos(a) * (w / 2 - r * 0.7) + Math.sin(wob * 20 + i) * wob * 10, y + Math.sin(a) * (h - r * 0.9) - r * 0.15, r]); }
    for (let i = 0; i < 4; i++) C.push([x - w * 0.3 + i * w * 0.2, y - h * 0.35 + hash(i + seed + 3) * 20, w * 0.2]);
    let o = C.map(([cx, cy, r]) => Circ(cx, cy, r + 7, INK, 0)).join('') + R(x - w / 2 + 8, y - h * 0.45, w - 16, h * 0.45, INK, 0);
    o += C.map(([cx, cy, r]) => Circ(cx, cy, r, '#2F5A36', 0)).join('') + R(x - w / 2 + 14, y - h * 0.45, w - 28, h * 0.45 - 6, '#2F5A36', 0);
    o += C.filter((_, i) => i % 2 === 0).map(([cx, cy, r]) => Circ(cx - r * 0.22, cy - r * 0.25, r * 0.55, '#3D7244', 0)).join('');
    return o;
  }
  function palaceExterior(t) {
    const C = { stone: '#3A3E4E', mortar: '#2B2E3B', sky: '#0E1428', ground: '#25272F' };
    let w = `<rect x="-4000" y="-3000" width="8000" height="3000" fill="${C.sky}"/>` + Circ(900, -1700, 90, '#F3EED8', 6) + Circ(930, -1720, 18, '#DCD5BA', 0);
    for (let i = 0; i < 50; i++) w += `<circle cx="${f(-3600 + hash(i) * 7200)}" cy="${f(-2900 + hash(i * 7) * 1400)}" r="${f(3 + hash(i * 3) * 4)}" fill="#E8ECF5" opacity="${f(0.5 + 0.4 * hash(i * 9))}"/>`;
    // the keep (≈ 27 m tall, seen far behind the wall) with corner turrets + lead domes
    w += R(-2100, -2300, 1500, 1200, '#3E4252', 6) + stoneWall(-2094, -606, -2294, -1106, '#3E4252', '#33364A', 170, 70);
    for (const tx of [-2160, -540]) { w += R(tx - 80, -2500, 160, 1400, '#444858', 6) + Pth(`M${tx - 90},-2500 Q${tx - 90},-2640 ${tx},-2710 Q${tx + 90},-2640 ${tx + 90},-2500Z`, '#5B6170', 6) + `<path d="M${tx},-2710 L${tx},-2780" stroke="${INK}" stroke-width="8"/>`; }
    for (let i = 0; i < 5; i++) w += arch(-1850 + i * 260, -1800, 70, 150, '#F2C46A');
    // the outer wall (≈ 5 m) with battlements and the gate (≈ 3 m tall, 2 m wide)
    w += stoneWall(-4000, 4000, -1250, 0, C.stone, C.mortar, 170, 72) + `<path d="M-4000,-1250 L4000,-1250" stroke="${INK}" stroke-width="8"/>`;
    for (let x = -4000; x < 4000; x += 190) w += R(x, -1340, 110, 92, C.stone, 6);
    w += arch(500, 0, 520, 760, '#0B0C12');
    w += `<g opacity="0.95">${(() => { let g = ''; for (let x = 270; x <= 730; x += 58) g += `<path d="M${x},-760 L${x},-640" stroke="${INK}" stroke-width="16"/><path d="M${x},-760 L${x},-640" stroke="#5A5F6B" stroke-width="7"/>`; return g; })()}</g>`;
    w += torch(170, -620, t) + torch(830, -620, t + 1.1);
    w += R(-4000, 0, 8000, 1200, C.ground, 0) + `<path d="M-4000,2 L4000,2" stroke="${INK}" stroke-width="8"/>`;
    for (let i = 0; i < 80; i++) w += `<ellipse cx="${f(-3600 + hash(i * 2) * 7200)}" cy="${f(40 + hash(i * 11) * 600)}" rx="${f(40 + hash(i) * 30)}" ry="${f(12 + hash(i * 4) * 6)}" fill="#2F313B" stroke="#1E2027" stroke-width="4"/>`;
    return w;
  }
  // ---- 1. outside the palace: they hide behind a bush, a guard passes and leaves, they slip through the gate
  SC.gate = (t, T) => {
    const tPeek = T.h2[0] + 0.3, tGuard = T.h3[0] - 0.2, tGo = T.h4[0] - 0.15;
    let w = palaceExterior(t);
    const lights = [[170, -680, 560, 0.85], [830, -680, 560, 0.85], [900, -1700, 700, 0.25, '#9DB4FF']];
    // the guard: patrols from the gate toward the camera side, passes the bush and leaves (left)
    const gu = win(t, tGuard, tGo - 0.1), gx = lerp(1300, -2200, gu);
    if (gu > 0 && gu < 1) {
      const gp = gait((gx - 1300) * -1, 'walk', t, { x: gx, y: 220, s: 1.04, dir: -1, face: -0.6, expr: 'determined', blink: blinkAt(t, 2.3), armR: { x: 40, y: 50, bend: 0 }, handR: 'fist' });
      const hp = G.handPos(gp, 'R');
      w += handTorch(hp[0], hp[1], t, 0.15) + who('guard', gp);
      lights.push([hp[0] - 14, hp[1] - 150, 520, 0.9]);
    }
    // the thieves behind the bush (x ≈ -700): peek → duck while the guard passes → peek → sneak to the gate
    const hide = (n, x0, dl, fl) => {
      const ducked = t > tGuard - 0.1 && t < tGo - 0.25;
      const rise = ducked ? 0 : o3(win(t, tPeek + dl, tPeek + 0.4 + dl));
      if (t < tGo + dl) {
        const lookAtGuard = gu > 0 && gu < 1 ? (gx < x0 ? -1 : 1) : 1;
        return who(n, { x: x0, y: 160, s: 1, dir: 1, crouch: 1, bob: lerp(-150, -20, rise), face: 0.6 * lookAtGuard, look: [lookAtGuard, 0.1], expr: ducked ? 'worried' : 'sneaky', headDX: 6,
          armL: { x: 20, y: 40, bend: 0.2 }, armR: { x: 40, y: 30, bend: -0.2 }, handR: 'fist', legL: { x: -34, y: 150, bend: 0.3 }, legR: { x: 30, y: 150, bend: -0.3 }, blink: blinkAt(t, 2.1, x0), outfit: fl });
      }
      const dd = Math.max(0, (t - tGo - dl)) * 520, x = x0 + dd;
      const p = gait(dd, 'sneak', t, { x, y: 160 - Math.min(140, dd * 0.12), s: 1, dir: 1, face: 0.85, look: [1, 0.1], outfit: fl });
      p.alpha = 1 - win(x, 380, 520);   // they vanish into the dark gateway
      return p.alpha > 0 ? G.draw(p) : '';
    };
    w += hide(null, -760, 0.12, OUT.buddy) + hide(null, -600, 0, OUT.guide);
    w += bushBig(-680, 220, 560, 300, bump(t, tGo - 0.2, tGo + 0.4) * 0.6, 4) + bushBig(-1350, 240, 420, 240, 0, 9);
    { const na = win(t, tPeek + 0.5, tPeek + 0.8) * (1 - win(t, tGuard - 0.3, tGuard)); w += label('GUS', -790, -330, na, { size: 46 }) + label('OTTO', -600, -330, na, { size: 46, color: '#1E5BFF' }); }
    lights.push([-680, -120, 420, 0.35]);
    let cam = { cx: lerp(-200, -560, io(win(t, 0, tPeek))), cy: lerp(-1100, -270, io(win(t, 0.4, tPeek + 0.4))), z: lerp(0.5, 1.35, io(win(t, 0.4, tPeek + 0.6))) };
    if (t > tGuard - 0.2) cam = { cx: lerp(-560, -380, io(win(t, tGuard - 0.2, tGo))), cy: lerp(-270, -380, io(win(t, tGuard - 0.2, tGuard + 0.4))), z: lerp(1.35, 1.0, io(win(t, tGuard - 0.2, tGuard + 0.4))) };
    if (t > tGo) cam = { cx: lerp(-380, 280, io(win(t, tGo, tGo + 1.0))), cy: -400, z: 1.0 };
    return { world: w, cam, lights, bg: '#0E1428', dark: 0.55 };
  };

  // ---- 2. inside: they hide behind a pillar, wait for the guard to walk off, then creep through the bedroom door
  SC.hall = (t, T) => {
    const t0 = T.h4[1] + 0.15, tGo = t0 + 0.5, tDoor = T.h5[1] - 0.45;
    // owner 2026-11-29: the heist must beat a LOCK. In the silent beat before h6 Otto opens the bedroom door with a filed-down
    // skeleton key: pull it out → into the keyhole → turn → CLICK → doors swing open → they slip in (cut at h6 − 0.35).
    const tN = T.h6[0], tPull = tN - 1.75, tReach = tN - 1.35, tInK = tN - 1.05, tClick = tN - 0.8, tOpen0 = tN - 0.75, tOpen1 = tN - 0.45, tEnter = tN - 0.5;
    const C = { stone: '#4E4A52', mortar: '#3A363E', floor: '#3A3030' };
    let w = stoneWall(-3000, 4000, -1600, 0, C.stone, C.mortar, 160, 66);
    for (let k = -3; k < 7; k++) { const x = k * 700; if (k % 2) w += Pth(`M${x - 70},-1250 L${x + 70},-1250 L${x + 70},-860 L${x},-800 L${x - 70},-860Z`, '#8E1E2A', 6); else w += torch(x, -760, t + k); }
    // the King's bedroom door (double doors ≈ 2.6 m) with the royal crest
    const DX = 900, open = io(win(t, tOpen0, tOpen1)), KH = [DX + 34, -250];   // keyhole on the right leaf, ~1 m up (real lock height)
    w += R(DX - 230, -700, 460, 700, '#120D0A', 8) + crown(DX, -760, 0.55);
    w += Pth(`M${DX - 220},-690 L${f(DX - 220 + 210 * (1 - 0.85 * open))},${f(-690 - 30 * open)} L${f(DX - 220 + 210 * (1 - 0.85 * open))},${f(30 * open)} L${DX - 220},0Z`, '#6B4423', 7);
    w += Pth(`M${DX + 220},-690 L${f(DX + 220 - 210 * (1 - 0.85 * open))},${f(-690 - 30 * open)} L${f(DX + 220 - 210 * (1 - 0.85 * open))},${f(30 * open)} L${DX + 220},0Z`, '#6B4423', 7);
    if (open > 0.2) w += R(DX - 120, -600, 240, 600, '#F3C98A', 0, 0, `opacity="${f(0.5 * open)}"`);
    if (open < 0.3) w += `<g opacity="${f(1 - open / 0.3)}">` + R(KH[0] - 22, KH[1] - 40, 44, 84, '#C9A043', 5, 10) + Circ(KH[0], KH[1] - 8, 8, '#120D0A', 0) + Pth(`M${KH[0] - 5},${KH[1] - 4} L${KH[0] + 5},${KH[1] - 4} L${KH[0] + 3},${KH[1] + 18} L${KH[0] - 3},${KH[1] + 18}Z`, '#120D0A', 0) + '</g>';
    w += R(-3000, 0, 7000, 700, C.floor, 0) + `<path d="M-3000,2 L4000,2" stroke="${INK}" stroke-width="8"/>` + R(-3000, 120, 7000, 110, '#7E1E26', 0);
    const lights = []; for (let k = -2; k < 7; k += 2) lights.push([k * 700, -800, 560, 0.9]);
    if (open > 0.2) lights.push([DX, -300, 500, 0.8 * open]);
    // the guard: back to us, then walks off to the far right
    const gl = win(t, t0 + 0.05, tGo + 0.5), gx = lerp(700, 2600, io(gl));
    const gp = gl > 0 ? gait((gx - 700), 'walk', t, { x: gx, y: 50, s: 1.04, dir: 1, face: 0.7, expr: 'determined', armR: { x: 30, y: 60 }, handR: 'fist' }) : { x: gx, y: 50, s: 1.04, dir: 1, face: 0.6, expr: 'determined', ...standLegs(28), armR: { x: 30, y: 60 }, handR: 'fist', bob: Math.sin(t * 3) * 2, blink: blinkAt(t, 2.2) };
    const ghp = G.handPos(gp, 'R');
    w += halberd(ghp[0] - 20, ghp[1] + 40, 0.03) + who('guard', gp);
    // the pillar they hide behind (foreground, x ≈ 0)
    const thief = (fl, x0, dl, face, stopX, keyHolder) => {
      if (t < tGo + dl) { const peek = io(win(t, t0 + dl * 0.5, t0 + 0.3 + dl * 0.5)); return G.draw({ x: x0 + 60 * peek, y: 60, s: 1, dir: 1, crouch: 0.35, lean: 0.2 * peek, face, look: [1, 0], expr: 'sneaky', ...standLegs(26), armR: { x: 30, y: 40, bend: -0.2 }, armL: { x: 20, y: 60 }, blink: blinkAt(t, 2.4, x0), outfit: fl }); }
      const ddStop = stopX - (x0 + 60), tStop = tGo + dl + ddStop / 720;
      if (t < tStop) { const dd = (t - tGo - dl) * 720; return G.draw(gait(dd, 'sneak', t, { x: x0 + 60 + dd, y: 60, s: 1, dir: 1, face: 0.85, look: [1, 0.1], outfit: fl })); }
      if (t < tEnter) {   // waiting at the door (buddy keeps watch; Otto works the lock)
        const p = { x: stopX, y: 60, s: 1, dir: 1, crouch: 0.3, lean: 0.12, face: keyHolder ? 0.8 : -0.6, look: keyHolder ? [1, 0.05] : [-1, 0], expr: keyHolder ? (t > tClick ? 'smug' : 'determined') : 'sneaky', ...standLegs(26), blink: blinkAt(t, 2.4, x0), outfit: fl, armL: { x: 20, y: 60 }, armR: { x: 25, y: 70 } };
        let key = '', tagK = '';
        if (keyHolder && t > tPull) {
          const hold = [stopX + 80, -170], reachW = io(win(t, tReach, tInK)), hp0 = [lerp(hold[0], KH[0] - 70, reachW), lerp(hold[1], KH[1] - 6, reachW)];
          p.armR = G.reach(p, 'R', hp0); p.handR = 'grip';
          if (t < tReach) p.face = lerp(0.8, -0.2, bump(t, tPull, tReach));   // quick smug glance at us with the key
          const turn = win(t, tInK + 0.05, tClick), ins = io(win(t, tReach + 0.15, tInK)), hp = G.handPos(p, 'R');
          const bx = hp[0] + 6, by = hp[1], tip = 70 * (0.55 + 0.45 * ins), sq = Math.cos(turn * Math.PI * 0.5);   // the bow narrows as it turns
          key = `<g><path d="M${f(bx)},${f(by)} L${f(bx + tip)},${f(by)}" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M${f(bx)},${f(by)} L${f(bx + tip)},${f(by)}" stroke="#B8B2A4" stroke-width="7" stroke-linecap="round"/>`
            + (ins < 0.9 ? `<path d="M${f(bx + tip)},${f(by)} L${f(bx + tip)},${f(by + 16)}" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M${f(bx + tip)},${f(by)} L${f(bx + tip)},${f(by + 16)}" stroke="#B8B2A4" stroke-width="5"/>` : '')
            + `<ellipse cx="${f(bx - 14)}" cy="${f(by)}" rx="${f(5 + 13 * sq)}" ry="18" fill="none" stroke="${INK}" stroke-width="13"/><ellipse cx="${f(bx - 14)}" cy="${f(by)}" rx="${f(5 + 13 * sq)}" ry="18" fill="none" stroke="#B8B2A4" stroke-width="6"/></g>`;
          if (t > tReach - 0.1 && t < tClick) tagK = label('SKELETON KEY', hp[0] - 60, hp[1] + 120, win(t, tReach - 0.1, tReach + 0.15) * (1 - win(t, tClick - 0.15, tClick)), { size: 34 });
        }
        return G.draw(p) + key + (keyHolder ? G.drawHands(p) : '') + tagK;
      }
      const dd = (stopX - x0 - 60) + (t - tEnter) * 900, p = gait(dd, 'sneak', t, { x: x0 + 60 + dd, y: 60, s: 1, dir: 1, face: 0.85, look: [1, 0.1], outfit: fl });
      p.alpha = 1 - win(p.x, DX - 60, DX + 60); return p.alpha > 0 ? G.draw(p) : '';
    };
    w += thief(OUT.buddy, -230, 0.1, 0.5, DX - 380, false) + thief(OUT.guide, -90, 0, 0.7, DX - 170, true);
    if (t > tClick - 0.02 && t < tClick + 0.45) { const k = sp(win(t, tClick - 0.02, tClick + 0.15), 0.6), a = 1 - win(t, tClick + 0.3, tClick + 0.45); w += `<g opacity="${f(a)}" transform="translate(${KH[0] + 190} ${KH[1] - 70}) scale(${f(0.6 + 0.4 * k)}) rotate(-8)">` + Txt(0, 0, 'CLICK!', 80, '#FFD21F', `stroke="${INK}" stroke-width="14" paint-order="stroke"`) + '</g>'; }
    w += R(-60, -1600, 260, 1730, '#3E3A44', 8) + R(-90, -1600, 320, 90, '#48444F', 7) + R(-90, 40, 320, 100, '#48444F', 7);   // owner 2026-12-07: pillar reaches the near floor so the thieves' feet don't poke out under it (looked like walking through the wall)
    const push = io(win(t, tPull, tInK)) * (1 - io(win(t, tClick + 0.1, tOpen1)) * 0.6);   // push in on the keyhole, ease back as the doors open
    const cx = lerp(t < tGo ? 260 : lerp(260, 760, io(win(t, tGo, tDoor))), KH[0] - 120, push);
    return { world: w, cam: { cx, cy: lerp(-380, -330, push), z: lerp(1.05, 1.7, push) }, lights, bg: '#141018', dark: 0.5 };
  };

  // ---- 3. the King's bedroom at real scale: bed ≈ 0.6 m high, four posts ≈ 2.4 m, door ≈ 2.4 m
  const BED = { x0: 700, x1: 1300, top: -150 };
  function chamberSet(t, day) {
    const C = day ? { wall: '#8A7C76', mortar: '#776A66', floor: '#7A5236' } : { wall: '#4A4250', mortar: '#3C3542', floor: '#4E3424' };
    let w = stoneWall(-2600, 2600, -1600, 0, C.wall, C.mortar, 170, 70);
    w += R(-1700, -1300, 420, 560, day ? '#A0303C' : '#7A1E2A', 7, 6) + `<path d="M-1670,-1270 L-1310,-1270 L-1310,-770 L-1670,-770Z" stroke="#E0B040" stroke-width="6" fill="none"/>` + crown(-1490, -980, 0.8);
    w += arch(-200, -560, 300, 620, day ? '#F6D9A0' : '#1C2848') + `<path d="M-200,-1180 L-200,-560 M-350,-860 L-50,-860" stroke="${INK}" stroke-width="12"/>`;
    w += day ? Circ(-260, -1000, 50, '#FFF1C2', 5) : Circ(-140, -1020, 30, '#F3EED8', 5);
    w += R(-2600, 0, 5200, 800, C.floor, 0) + `<path d="M-2600,2 L2600,2" stroke="${INK}" stroke-width="8"/>`;
    for (let x = -2600; x < 2600; x += 200) w += `<path d="M${x},2 L${x - 120},800" stroke="#3A2618" stroke-width="5"/>`;
    w += `<ellipse cx="-200" cy="150" rx="700" ry="100" fill="${day ? '#2E5A8A' : '#22406A'}" stroke="${INK}" stroke-width="7"/>`;
    // the door they come in / run out through
    w += arch(-1000, 0, 300, 600, '#2A1C14') + R(-1140, -450, 280, 450, '#5E3C1E', 6) + `<path d="M-1070,-450 L-1070,0 M-1000,-450 L-1000,0 M-930,-450 L-930,0" stroke="#3E2814" stroke-width="5"/>`;
    // the four-poster bed
    w += R(BED.x0 - 20, -620, 30, 620, '#5E3C1E', 6) + R(BED.x1 - 10, -620, 30, 620, '#5E3C1E', 6) + R(BED.x0 - 40, -670, BED.x1 - BED.x0 + 80, 70, '#8E1E2A', 7, 8);
    w += Pth(`M${BED.x0 - 40},-600 Q${BED.x0 + 40},-500 ${BED.x0 + 10},-300 L${BED.x0 - 40},-300Z`, '#A0303C', 6) + Pth(`M${BED.x1 + 40},-600 Q${BED.x1 - 40},-500 ${BED.x1 - 10},-300 L${BED.x1 + 40},-300Z`, '#A0303C', 6);
    w += R(BED.x0 - 30, -330, 50, 330, '#6E4A2A', 6, 6);   // headboard
    w += R(BED.x0, BED.top, BED.x1 - BED.x0, 150, '#6E4A2A', 7, 8) + R(BED.x0 + 10, BED.top - 40, BED.x1 - BED.x0 - 20, 46, '#F4F1EA', 6, 20);
    w += R(BED.x0 + 20, BED.top - 90, 150, 70, '#FFFFFF', 6, 30);   // pillow
    // bedside table with a candle
    w += R(BED.x0 - 260, -180, 160, 180, '#5E3C1E', 6, 6) + R(BED.x0 - 195, -260, 30, 80, '#EDE6D6', 5, 4) + Pth(`M${BED.x0 - 190},-260 Q${BED.x0 - 194},-290 ${BED.x0 - 180},-310 Q${BED.x0 - 166},-290 ${BED.x0 - 170},-260Z`, '#FFB347', 5);
    return w;
  }
  // the King lying on his back (head on the pillow, at the left end of the bed); wake 0..1 sits him up
  function lyingKing(t, wake, outfit, mouth, pat = 0, stir = 0) {
    const sit = io(clamp01(wake));
    const p = { x: 0, y: 0, s: 0.95, dir: 1, face: lerp(0.15, 0.2, sit), expr: wake > 0.05 ? 'neutral' : stir > 0.3 ? 'suspicious' : 'deadpan', blink: wake < 0.05 && stir <= 0.3 ? 1 : blinkAt(t, 2.5, 3), mouth,
      armL: { x: lerp(-6, -30, sit), y: lerp(118, 90, sit), bend: 0.1 }, armR: { x: lerp(lerp(6, 30, sit), 20, pat), y: lerp(lerp(118, 90, sit), -150, pat), bend: -0.1 }, ...standLegs(18), outfit };
    if (pat > 0.5) { p.expr = 'shocked'; p.handR = 'open'; }
    // lying: rotate -90° about the feet so the head points to −x; the head lands on the pillow
    const ang = lerp(-90, -3, sit) + 5 * Math.sin(stir * Math.PI), hx = lerp(BED.x0 + 430, BED.x0 + 140, sit), hy = lerp(BED.top - 55, BED.top + 5, sit);
    let o = `<g transform="translate(${f(hx)} ${f(hy)}) rotate(${f(ang)})">${G.draw(p)}</g>`;
    const bx = lerp(BED.x0 + 170, BED.x0 + 60, sit);
    o += Pth(`M${f(bx)},${BED.top - 20} Q${f(bx + 40)},${f(BED.top - 110 - Math.sin(t * 2.2) * 10 * (1 - sit))} ${f(bx + 260)},${BED.top - 105} Q${BED.x1 - 60},${BED.top - 110} ${BED.x1},${BED.top - 50} L${BED.x1},${BED.top + 60} L${f(bx)},${BED.top + 60}Z`, '#2E5A8A', 7) + `<path d="M${f(bx)},${BED.top - 5} L${BED.x1},${BED.top - 5}" stroke="#E0B040" stroke-width="6"/>`;
    return o;
  }
  // where the sleeping King's crown sits (world), so Otto can lift it off
  const CROWN_ON_HEAD = [BED.x0 + 430 - 0.95 * 440, BED.top - 50];
  SC.chamber = (t, T) => {
    const tIn = T.h6[0] - 0.35, tAsleep = T.h6[0] - 0.2, tCrownLine = T.h7[0] - 0.1, tSay = T.h8[0], tCrown = T.h8[0], tGold = T.h9[0], tRun = T.h10[0], tReal = T.h11[0];
    let w = chamberSet(t, false);
    const crownTaken = t > tCrown + 0.25;
    w += chest(380, 40, 1, clamp01(1 - win(t, tGold + 0.1, tGold + 0.9)));
    // near miss (deep review 2026-11-29: "no tension"): as Otto reaches, the King snorts and an eye cracks open; Otto freezes
    const tStir = tCrownLine + 0.5, stir = win(t, tStir, tStir + 0.9) > 0 && t < tStir + 0.9 ? Math.sin(Math.PI * win(t, tStir, tStir + 0.9)) : 0;
    w += lyingKing(t, 0, Object.assign({}, OUT.kingNight, { hat: crownTaken ? 'nightcap' : 'crown' }), undefined, 0, stir);
    if (stir <= 0.05) w += zzz(BED.x0 + 30, BED.top - 200, t, 1);
    let tw = '', fxw = '', handsOver = null;
    // Otto: comes in through the door, creeps to the bedside, leans over the King, lifts the crown, wears it, runs
    {
      const OX = BED.x0 - 120;
      let p;
      if (t < tCrownLine) {
        const x = lerp(-1000, OX, io(win(t, tIn, tAsleep + 1.2)));
        p = gait(x + 1000, 'sneak', t, { x, y: 50, s: 1, dir: 1, face: 0.8, look: [1, 0], outfit: OUT.guide });
        if (t > tAsleep + 1.2) Object.assign(p, standLegs(28), { crouch: 0.25, lean: 0.15, expr: 'sneaky', bob: 0, face: 0.7, look: [1, 0.3] });
      } else if (t < tCrown) {   // eyes on the crown: smug; reaches… the King stirs → freeze (sweat), then reaches again
        p = { x: OX, y: 50, s: 1, dir: 1, ...standLegs(28), crouch: 0.2, lean: 0.12, outfit: OUT.guide, blink: blinkAt(t, 2.6), expr: 'smug', face: 0.7, look: [1, 0.4] };
        const r1 = io(win(t, tCrownLine, tStir)), back = io(win(t, tStir, tStir + 0.25)) * (1 - io(win(t, tStir + 0.9, tSay))), reach = clamp01(0.75 * r1 - 0.35 * back + 0.25 * io(win(t, tStir + 0.9, tSay)));
        p.armR = G.reach(p, 'R', [lerp(OX + 70, CROWN_ON_HEAD[0] - 20, reach), lerp(-200, CROWN_ON_HEAD[1] - 10, reach)]); p.handR = 'open';
        if (t > tStir && t < tStir + 1.0) { p.expr = 'shocked'; p.blink = 0; const hx = OX + 120, hy = -540 + 40 * win(t, tStir, tStir + 1.0); fxw += `<g opacity="${f(bump(t, tStir, tStir + 1.0))}">` + Pth(`M${hx},${f(hy)} Q${hx + 22},${f(hy + 34)} ${hx},${f(hy + 46)} Q${hx - 22},${f(hy + 34)} ${hx},${f(hy)}Z`, '#7EC8FF', 4) + '</g>'; }
        handsOver = p;
      } else if (t < tRun) {   // lifts the crown off the sleeping King's head and holds it up in both hands, admiring it
        const lift = io(win(t, tCrown, tCrown + 0.5));
        p = { x: OX, y: 50, s: 1, dir: 1, ...standLegs(28), crouch: 0.15 * (1 - lift), lean: 0.1, expr: lift > 0.6 ? 'smug' : 'sneaky', face: 0.6, look: [1, -0.3], outfit: OUT.guide };
        const c = [lerp(CROWN_ON_HEAD[0], OX + 120, lift), lerp(CROWN_ON_HEAD[1], -300, lift)], cs = lerp(0.42, 0.75, lift);
        fxw += crown(c[0], c[1] + 30, cs, bump(t, tCrown + 0.5, tCrown + 0.9));
        p.armR = G.reach(p, 'R', [c[0] + 44 * cs / 0.75, c[1] + 18]); p.armL = G.reach(p, 'L', [c[0] - 44 * cs / 0.75, c[1] + 18]); p.handR = p.handL = 'grip';
        if (t > tRun - 0.3) { p.face = -0.4; p.look = [-1, 0]; p.expr = 'surprised'; }
        handsOver = p;
      } else {   // a quick getaway: two or three strides, crown clutched in both hands in front of him
        const dd = (t - tRun) * 1400;
        p = gait(dd, 'run', t, { x: OX - dd, y: 50, s: 1, dir: -1, face: -0.7, look: [-1, 0], expr: 'sneaky', outfit: OUT.guide });
        p.alpha = 1 - win(p.x, -500, -700);
        const c = [p.x - 90, p.y - 230 + (p.bob || 0)];
        p.armR = G.reach(p, 'R', [c[0] + 44, c[1] + 18]); p.armL = G.reach(p, 'L', [c[0] - 44, c[1] + 18]); p.handR = p.handL = 'grip';
        if (p.alpha > 0) fxw += `<g opacity="${f(p.alpha)}">` + crown(c[0], c[1] + 30, 0.75, 0) + '</g>';
        handsOver = p;
        fxw += speedLines(p.x, -200, -1, win(t, tRun, tRun + 0.2) * p.alpha);
      }
      if (!p.alpha || p.alpha > 0) tw += G.draw(p);
    }
    // Gus: in behind Otto, goes to the chest, scoops the gold into a sack, runs
    {
      let p; const GX = 220;
      if (t < tGold) {
        const x = lerp(-1050, GX, io(win(t, tIn + 0.2, tAsleep + 1.5)));
        p = gait(x + 1050, 'sneak', t, { x, y: 70, s: 1, dir: 1, face: 0.8, look: [1, 0], outfit: OUT.buddy });
        if (t > tAsleep + 1.5) Object.assign(p, standLegs(28), { crouch: 0.15, lean: 0.08, bob: 0, expr: 'sneaky', face: 0.8, look: [1, 0] });
      } else if (t < tRun) {
        p = { x: GX, y: 70, s: 1, dir: 1, ...standLegs(32), crouch: 0.3, lean: 0.3, expr: 'joy', face: 0.8, look: [1, 0.4], outfit: OUT.buddy };
        const sc = (t - tGold) * 8;
        p.armR = G.reach(p, 'R', [400 + 40 * Math.sin(sc), -150]); p.handR = 'grip'; p.armL = { x: 40, y: 70 };
        const hp = G.handPos(p, 'L'); fxw += sack(hp[0], hp[1] - 10, 0.8 + 0.4 * win(t, tGold, tGold + 0.8), '£');
        for (let k = 0; k < 3; k++) { const u = ((t - tGold) * 2.4 + k / 3) % 1; fxw += coins(lerp(380, hp[0], u), lerp(-130, hp[1], u) - Math.sin(u * Math.PI) * 90, 1, 20 + k, 0.7); }
        if (t > tRun - 0.4) { p.face = 0.1; p.expr = 'surprised'; }
      } else {
        const dd = Math.max(0, (t - tRun - 0.06) * 1400);
        p = gait(dd, 'run', t, { x: GX - dd, y: 70, s: 1, dir: -1, face: -0.7, look: [-1, 0], expr: 'sneaky', outfit: OUT.buddy });
        p.alpha = 1 - win(p.x, -500, -700);
        const hp = G.handPos(p, 'R'); if (p.alpha > 0) fxw += sack(hp[0] - 10, hp[1] - 20, 1.1, '£');
      }
      if (!p.alpha || p.alpha > 0) tw += G.draw(p);
    }
    if (stir > 0.05) { const a = sp(win(t, tStir, tStir + 0.25), 0.7) * (1 - win(t, tStir + 0.7, tStir + 0.9)); w += `<g transform="translate(${CROWN_ON_HEAD[0] + 210} ${CROWN_ON_HEAD[1] - 120}) rotate(-8) scale(${f(0.6 + 0.4 * a)})" opacity="${f(a)}">` + Txt(0, 0, 'SNORT!', 64, '#FFFFFF', `stroke="${INK}" stroke-width="12" paint-order="stroke"`) + '</g>'; }
    w += tw + fxw + (handsOver && G.drawHands ? G.drawHands(handsOver) : '') + dust(-1000, 0, win(t, tRun + 0.5, tRun + 1.0), 1.2);
    // the real thief: a wanted poster slides in while the King sleeps on
    if (t > tReal + 0.2) { const a = sp(win(t, tReal + 0.2, tReal + 0.6), 0.8); w += `<g transform="translate(-480 -620) rotate(-3) scale(${f(a)})">` + R(-210, -280, 420, 560, '#E9DDBE', 9, 8) + Txt(0, -190, 'WANTED', 70, '#7A1E2A') + R(-150, -150, 300, 250, '#3A3240', 6) + Circ(0, -60, 70, '#1A161E', 0) + Pth('M-120,100 Q0,-40 120,100Z', '#1A161E', 0) + Txt(0, -20, '?', 120, '#FFD21F', `stroke="${INK}" stroke-width="8" paint-order="stroke"`) + Txt(0, 170, 'THE REAL THIEF', 40, '#5E3C1E') + Txt(0, 230, '1671', 52, '#7A1E2A') + '</g>'; }
    const lights = [[-200, -900, 520, 0.5, '#9DB4FF'], [BED.x0 - 180, -320, 520, 0.85], [380, -150, 360, 0.6], [BED.x0 + 300, -500, 500, 0.35, '#FFD27A']];
    let cam;
    if (t < tAsleep) cam = { cx: lerp(-700, -300, io(win(t, tIn, tAsleep))), cy: -380, z: 1.0 };                                         // they creep in
    else if (t < tCrownLine) cam = { cx: lerp(700, 820, io(win(t, tAsleep, tCrownLine))), cy: -330, z: lerp(1.05, 1.15, io(win(t, tAsleep, tCrownLine))) };   // the sleeping King
    else if (t < tSay - 0.15) cam = { cx: lerp(820, 800, io(win(t, tCrownLine, tSay))), cy: lerp(-200, -210, io(win(t, tCrownLine, tSay))), z: lerp(2.3, 2.6, io(win(t, tCrownLine, tSay))) };   // close: the crown on his head
    else if (t < tGold) cam = { cx: 620, cy: -380, z: 1.35 };
    else if (t < tRun) cam = { cx: 330, cy: -330, z: 1.35 };                                                                           // Gus at the gold
    else if (t < tReal) cam = { cx: lerp(330, -100, io(win(t, tRun, tRun + 0.5))), cy: -380, z: lerp(1.35, 1.0, io(win(t, tRun, tRun + 0.5))) };
    else { const p1 = io(win(t, tReal, tReal + 2.6)), p2 = io(win(t, tReal + 3.0, tReal + 5.8));   // push in on the WANTED poster, then pan to the sleeping King (audit: 6 s static)
      cam = { cx: lerp(lerp(-100, -440, p1), 250, p2), cy: lerp(lerp(-420, -560, p1), -400, p2), z: lerp(lerp(0.95, 1.45, p1), 1.05, p2) }; }
    return { world: w, cam, lights, bg: '#141018', dark: 0.5 };
  };

  // ---- 4. next morning: the King wakes, reaches for his crown — gone. Stands, furious: "I command you to fix it!"
  SC.morning = (t, T) => {
    const t0 = T.m1[0] - 0.3, tGone = T.m1b[0], tRage = T.m1c[0] - 0.25, tWin = T.m2[0];
    let w = chamberSet(t, true);
    w += chest(380, 40, 1, 0);
    const lights = [[-200, -900, 900, 0.9, '#FFE2A0'], [600, -500, 900, 0.5, '#FFE2A0']];
    let cam;
    if (t < tRage) {
      const wake = io(win(t, t0, t0 + 0.9));
      w += lyingKing(t, wake, Object.assign({}, OUT.kingNight, { hat: null }), null, t > tGone - 0.3 ? io(win(t, tGone - 0.3, tGone + 0.1)) : 0);
      // his hand pats the top of his head: no crown → eyes wide
      if (t > tGone - 0.2) w += Txt(BED.x0 + 260, -560, '!', 130, '#E0393E', `stroke="${INK}" stroke-width="8" paint-order="stroke" opacity="${f(sp(win(t, tGone, tGone + 0.3)))}"`);
      cam = { cx: lerp(700, 860, io(win(t, t0, tRage))), cy: -380, z: lerp(1.1, 1.3, io(win(t, t0, tRage))) };
      if (t > tGone - 0.1) cam = { cx: BED.x0 + 180, cy: -360, z: 1.35 };
    } else {
      const shake = noise(t * 40, 2) * 6, stomp = Math.abs(Math.sin((t - tRage) * 9)) * 10;
      const kp = { x: 350, y: 80, s: 1.08, dir: 1, face: 0.5, expr: 'furious', ...standLegs(40), bob: shake - stomp, blink: blinkAt(t, 2.4),
        armR: { x: 100, y: 20 + 14 * Math.sin(t * 18), bend: -0.2 }, handR: 'fist', armL: { x: -90, y: 30 + 14 * Math.sin(t * 16), bend: 0.2 }, handL: 'fist',
        outfit: Object.assign({}, OUT.king, { hat: null, flush: 0.75 * win(t, tRage, tRage + 0.4) }) };
      kp.armR = { x: 110, y: -60 + 30 * Math.sin(t * 20), bend: -0.1 }; kp.armL = { x: -110, y: -60 + 30 * Math.sin(t * 20 + 1), bend: 0.1 };   // fists shaking in the air
      w += who('king', kp);
      [['adviser', 780, 0], ['adviser2', 1000, 1]].forEach(([n, x, i]) => {
        const cower = io(win(t, tRage + 0.1 + i * 0.1, tRage + 0.4 + i * 0.1)), salute = 0;
        const p = { x, y: 60 + i * 20, s: 1.0, dir: -1, face: -0.5, expr: cower > 0.5 ? (i ? 'panic' : 'shocked') : 'worried', ...standLegs(30), crouch: 0.2 * cower * (1 - salute), lean: -0.18 * cower * (1 - salute), bob: noise(t * 30, 5 + i) * 7 * cower,
          armR: { x: -30, y: lerp(100, -20, cower), bend: 0.2 }, handR: 'open', armL: { x: 30, y: lerp(100, -10, cower), bend: -0.2 }, handL: 'open', blink: blinkAt(t, 1.9, i) };
        if (t > tWin) { Object.assign(p, gait((t - tWin) * 800, 'run', t, { x: x + (t - tWin) * 800, dir: 1, face: 0.6, outfit: OUT[n] })); p.expr = 'panic'; }
        w += who(n, p);
      });
      // anger marks + steam puffs over his head
      { const a = 0.6 + 0.4 * Math.sin(t * 14); w += `<g stroke="#E0393E" stroke-width="9" stroke-linecap="round" opacity="${f(a)}"><path d="M470,-640 l30,30 M500,-640 l-30,30 M530,-700 l24,-34"/></g>`;
        for (let k = 0; k < 3; k++) { const u = ((t - tRage) * 1.6 + k / 3) % 1; w += `<circle cx="${f(330 + (k - 1) * 70 + 20 * Math.sin(u * 6))}" cy="${f(-560 - u * 220)}" r="${f(20 + u * 30)}" fill="#F4F1EA" stroke="${INK}" stroke-width="5" opacity="${f(0.8 * (1 - u))}"/>`; } }
      cam = { cx: lerp(560, 660, io(win(t, tRage, tWin))) + shake * 0.4, cy: -380, z: lerp(1.15, 1.0, io(win(t, tRage, tWin))) };
      if (t > tWin) cam = { cx: lerp(660, -200, io(win(t, tWin + 0.3, tWin + 1.4))), cy: lerp(-380, -860, io(win(t, tWin + 0.3, tWin + 1.4))), z: lerp(1.0, 2.6, Math.pow(win(t, tWin + 0.5, tWin + 1.6), 2)) };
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
  return { scene, SC, OUT, who, gait, standLegs, talkMouth, tag, label, torch, crown, coins, sack, chest, stoneWall, arch, barrel, view, lighting, zzz, dust, speedLines, Txt, R, Pth, Circ, util: { f, clamp01, win, lerp, io, o3, sp, bump, hash, noise, blinkAt, flick } };
})();
if (typeof window !== 'undefined') window.History2D = History2D;
if (typeof module !== 'undefined') module.exports = History2D;
