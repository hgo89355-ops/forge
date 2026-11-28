/* Ancient2D — the 2,700-year-old palace lock (Khorsabad, Assyria), flat 2D, same look as Door2D (thick outlines,
 * night, warm practical light = torches). Pure functions → SVG strings in world units (ground y = 0).
 *   Ancient2D.palace(opts)  — stone palace doorway + torches + the wooden bolt-and-pin lock in cutaway
 *   opts: { boltX: 0..1 (0 = locked, 1 = slid open), pinsUp: [0..1]×4 (pin lift), keyIn: 0..1, keyLift: 0..1, xray: 0..1 }
 * Mechanism (Britannica / Wikipedia "Pin tumbler lock"): a wooden bolt with holes; loose wooden pins drop from a
 * housing into the holes and stop the bolt; a wooden key with pegs slides into the bolt's hollow and lifts the pins.
 */
const Ancient2D = (function () {
  const INK = '#121317';
  const f = (n) => (Math.round(n * 10) / 10).toString();
  const C = { stone: '#5B4E43', stoneHi: '#6E5F51', mortar: '#3E352E', wood: '#8A5A30', woodHi: '#A8723F', woodDk: '#5E3C1E',
    pin: '#C49A5B', pinDk: '#8C6A3A', door: '#4A3424', sky: '#141A2E', fire: '#FFB347', fireHi: '#FFE28A' };
  function wall() {
    let o = `<rect x="-2400" y="-1600" width="4800" height="1700" fill="${C.stone}"/>`;
    for (let r = 0; r < 30; r++) {
      const y = -1600 + r * 60, off = (r % 2) * 70;
      o += `<path d="M-2400,${y} L2400,${y}" stroke="${C.mortar}" stroke-width="5"/>`;
      for (let x = -2400 + off; x < 2400; x += 140) o += `<path d="M${x},${y} L${x},${y + 60}" stroke="${C.mortar}" stroke-width="5"/>`;
    }
    return o;
  }
  function torch(x, y, t) {
    const fl = 1 + 0.08 * Math.sin(t * 17) + 0.05 * Math.sin(t * 29);
    return `<circle cx="${x}" cy="${y - 40}" r="${f(260 * fl)}" fill="${C.fire}" opacity="0.12"/>` +
      `<path d="M${x - 14},${y} L${x + 14},${y} L${x + 8},${y + 90} L${x - 8},${y + 90} Z" fill="${C.woodDk}" stroke="${INK}" stroke-width="6"/>` +
      `<path d="M${x - 24},${y + 4} Q${x - 30},${f(y - 60 * fl)} ${x},${f(y - 110 * fl)} Q${x + 30},${f(y - 60 * fl)} ${x + 24},${y + 4} Z" fill="${C.fire}" stroke="${INK}" stroke-width="6"/>` +
      `<path d="M${x - 10},${y} Q${x - 12},${f(y - 40 * fl)} ${x},${f(y - 70 * fl)} Q${x + 12},${f(y - 40 * fl)} ${x + 10},${y} Z" fill="${C.fireHi}"/>`;
  }
  // the lock, seen in cutaway on the door's face: housing (fixed) on top, bolt (slides) below, 4 pins
  function lock(o = {}) {
    const bx = (o.boltX || 0) * 220, up = o.pinsUp || [0, 0, 0, 0], X0 = -260, Y0 = -560;
    let s = '';
    s += `<rect x="${X0}" y="${Y0 - 120}" width="420" height="120" rx="10" fill="${C.wood}" stroke="${INK}" stroke-width="7"/>`;   // pin housing
    s += `<g transform="translate(${f(bx)} 0)"><rect x="${X0 - 160}" y="${Y0}" width="640" height="100" rx="12" fill="${C.woodHi}" stroke="${INK}" stroke-width="7"/>`;   // bolt
    for (let i = 0; i < 4; i++) s += `<rect x="${X0 + 50 + i * 90}" y="${Y0}" width="40" height="44" fill="${C.woodDk}" stroke="${INK}" stroke-width="5"/>`;   // holes in the bolt
    s += `<rect x="${X0 - 150}" y="${Y0 + 44}" width="620" height="44" fill="${C.woodDk}" opacity="0.55"/></g>`;   // hollow for the key
    for (let i = 0; i < 4; i++) {   // pins: fall into the holes when locked, lifted by the key's pegs
      const lift = up[i] * 46;
      s += `<rect x="${X0 + 54 + i * 90}" y="${f(Y0 - 104 - lift + 44)}" width="32" height="104" rx="6" fill="${C.pin}" stroke="${INK}" stroke-width="5"/>`;
    }
    if (o.keyIn > 0) {   // the giant wooden key ("like a toothbrush"): a stick with pegs, slid in then lifted
      const kx = -900 + o.keyIn * 640, ky = -(o.keyLift || 0) * 46;
      s += `<g transform="translate(${f(kx)} ${f(ky)})"><rect x="-120" y="${Y0 + 52}" width="760" height="30" rx="10" fill="#B9844A" stroke="${INK}" stroke-width="6"/>`;
      for (let i = 0; i < 4; i++) s += `<rect x="${58 + i * 90}" y="${Y0 + 36}" width="24" height="20" fill="#B9844A" stroke="${INK}" stroke-width="5"/>`;
      s += `</g>`;
    }
    return s;
  }
  function palace(o = {}) {
    let s = wall();
    s += `<rect x="-520" y="-1180" width="1040" height="1180" fill="${C.mortar}" stroke="${INK}" stroke-width="8"/>`;   // doorway
    s += `<rect x="-470" y="-1130" width="940" height="1130" fill="${C.door}" stroke="${INK}" stroke-width="7"/>`;
    for (let x = -470; x < 470; x += 94) s += `<path d="M${x},-1130 L${x},0" stroke="#3A281B" stroke-width="5"/>`;
    s += `<path d="M-560,-1200 L560,-1200 L520,-1260 L-520,-1260 Z" fill="${C.stoneHi}" stroke="${INK}" stroke-width="7"/>`;   // lintel
    s += torch(-760, -820, o.t || 0) + torch(760, -820, (o.t || 0) + 1.3);
    s += lock(o);
    s += `<rect x="-2400" y="0" width="4800" height="600" fill="#2E2620"/><path d="M-2400,2 L2400,2" stroke="${INK}" stroke-width="7"/>`;
    return s;
  }
  return { palace, lock, C };
})();
if (typeof window !== 'undefined') window.Ancient2D = Ancient2D;
if (typeof module !== 'undefined') module.exports = Ancient2D;
