const G = require('../../../../lib/components/guide2d.js');
const C = require('./cast-outfits.cjs');
let s = '<rect width="1920" height="1080" fill="#2A3048"/>';
const names = Object.keys(C);
names.forEach((n, i) => { s += G.draw({ x: 140 + i * 205, y: 900, s: 0.85, outfit: C[n], face: 0.3, expr: i % 3 ? 'neutral' : 'suspicious' }); s += `<text x="${140 + i * 205}" y="990" fill="#fff" font-size="26" font-family="sans-serif" text-anchor="middle">${n}</text>`; });
require('fs').writeFileSync('/tmp/claude-0/cast.svg', s);
