  function portal(cx, cy, r, t, a = 1) {
    if (a <= 0.01 || r < 2) return '';
    let o = `<defs><radialGradient id="pg"><stop offset="0" stop-color="#05030F"/><stop offset="0.55" stop-color="#2B1466"/><stop offset="0.8" stop-color="#7A4CFF"/><stop offset="1" stop-color="#7A4CFF" stop-opacity="0"/></radialGradient></defs>`;
    o += `<g opacity="${f(a)}"><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r * 1.25)}" ry="${f(r * 1.35)}" fill="url(#pg)"/>`;
    for (let i = 0; i < 7; i++) {
      const rr = r * (0.35 + i * 0.12), rot = (t * (60 + i * 25) * (i % 2 ? -1 : 1)) % 360;
      o += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rr)}" ry="${f(rr * 1.08)}" fill="none" stroke="${['#C9B6FF', '#7FE7FF', '#9F7BFF'][i % 3]}" stroke-width="${f(r * 0.03)}" stroke-dasharray="${f(rr * 1.4)} ${f(rr * 0.9)}" stroke-linecap="round" transform="rotate(${f(rot)} ${f(cx)} ${f(cy)})" opacity="${f(0.85 - i * 0.07)}"/>`;
    }
    for (let i = 0; i < 16; i++) {   // sparks spiralling in
      const ph = ((t * 0.6 + hash(i * 5)) % 1), ang = hash(i) * 6.28 + ph * 5, rr = r * 1.6 * (1 - ph);
      o += Circ(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr * 1.08, r * 0.025 * (1 - ph) + 2, '#E8E0FF', 0, `opacity="${f(1 - ph)}"`);
    }
    return o + '</g>';
  }
  // ---------- Otto's room (room() from the AI Shorts) + a door on the right ----------
