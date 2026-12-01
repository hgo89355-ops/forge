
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
