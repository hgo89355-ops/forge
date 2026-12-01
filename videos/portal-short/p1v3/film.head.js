/* PORTAL — Part 1 v3 (owner 2026-12-01): normal world 2D (storm hook), portal world 3D (white universe). window.renderAt(t). */
(function () {
  const H = window.History2D, G = window.Guide2D;
  const { f, clamp01, win, lerp, io, sp, bump, noise, blinkAt } = H.util;
  const { R, Pth, Circ, Txt, view, lighting } = H;
  const INK = '#121317', W = 1080, HH = 1920;
  const OTTO = { gear: true };
