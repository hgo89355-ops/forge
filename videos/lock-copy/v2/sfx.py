"""SFX for lock v2 — all made in code (helpers from lock-long v3/sfx_long.py) + a very quiet warm pad (theirs has
soft music under the voice). Times follow film.js (same word anchors). Writes audio/sfx.wav and audio/pad.wav (48 kHz)."""
import json, re, numpy as np, soundfile as sf
SR = 48000
T = json.load(open('audio/lines_timing.json'))
W = json.loads(re.search(r'window\.LW_WORDS=(\[.*?\]);', open('words.js').read(), re.S).group(1))
END = T['f4'][1] + 0.7
out = np.zeros(int(SR * (END + 1))); rng = np.random.default_rng(7)
src = open('../../lock-long/v3/sfx_long.py').read()
exec(src[src.index('def t_(d)'):src.index('# ---------- shot cuts')])
def at(line, word):
    for w in [w for w in W if w['line'] == line]:
        if re.sub(r'[^a-z0-9]', '', w['t'].lower()).startswith(word): return w['s']
    return T[line][0]
L0 = lambda i: T[i][0]; L1 = lambda i: T[i][1]
cuts = [L0('h2') - .05, L0('a1') - .1, L0('a2') - .1, L0('b1') - .1, L0('b2') - .05, L0('b3') - .05, L0('c1') - .1, L0('c2a') - .05, L0('c3') - .05,
        L0('d1') - .1, L0('d2') - .05, L0('d3') - .05, L0('d4') - .05, L0('e1') - .1, L0('e2') - .05, L0('f1') - .1, L0('f2') - .05, L0('f3') - .05]
for c in cuts: add(whoosh(0.3), c - 0.15, 0.3)
def night(a, b, g):   # soft low wind for night shots
    n = int((b - a) * SR); x = np.convolve(rng.standard_normal(n), np.ones(300) / 300, 'same'); tt = np.arange(n) / SR
    x *= np.minimum(1, tt / 0.4) * np.minimum(1, (b - a - tt) / 0.4); i = int(a * SR); out[i:i + n] += g * x / (np.abs(x).max() + 1e-9)
# hook: night, pick + wrench in, jiggle, CLICK
night(0, L0('h2') - 0.05, 0.25); add(scrape(0.35, 1.3), 0.1, 0.5); add(scrape(0.5, 1.6), 0.25, 0.5)
for k in range(6): add(metal_tick(3000 + 250 * (k % 3), 0.04), 0.95 + k * 0.13, 0.45)
add(click_big(), 1.8, 1.0)
add(whoosh(0.6), L0('h2') - 0.3, 0.7)
# wooden lock
td = at('a1', 'dropped'); [add(thud(170 + 30 * i, 0.2, 1.0), td + 0.1 + i * 0.03, 0.8) for i in range(3)]
tj = at('a1', 'locked'); [add(knock(), tj + k * 0.21, 0.6) for k in range(3)]
s = L0('a2') - 0.1; add(wood(0.6), s, 0.8); add(thud(130, 0.25, 1.0), s + 0.65, 0.7); add(wood(0.5), s + 1.15, 1.0)
tb = at('a2', 'but'); add(wood(0.6), tb, 0.7); ts = at('a2', 'stick'); add(thud(110, 0.3, 1.2), ts, 0.8); add(wood(0.55), ts + 0.45, 1.0); add(knock(), ts + 0.95, 0.6)
# Roman iron lock
tk = at('b1', 'maze'); add(scrape(0.4, 0.9), tk - 0.2, 0.7)
for k in range(8): add(metal_tick(1300 + 90 * (k % 3), 0.08), tk + 0.5 + k * 0.14, 0.4)
add(clack(), L1('b1') - 0.1, 0.9)
s = L0('b2') - 0.05; sl = at('b2', 'slipped') - 0.15; x = s + 0.3
while x < sl - 0.1: add(scrape(0.11, 1.6), x, 0.55); x += 0.24
add(scrape(0.3, 0.9), sl, 0.6); add(clack(), sl + 1.0, 0.9)
s = L0('b3') - 0.05
for i in range(5): add(click_big(), s + 0.35 + i * 0.36, 0.5); add(wood(0.5), s + 0.6 + i * 0.36, 0.35)
# Barron's levers
tk = at('c1', 'levers'); add(scrape(0.4, 1.0), tk - 0.2, 0.5); te = at('c1', 'exact'); [add(metal_tick(2000 - 200 * i, 0.09), te - 0.2 + i * 0.25, 0.6) for i in range(3)]
for tt in (L0('c2b') - 0.1, L0('c2d') - 0.1): add(metal_tick(1600, 0.1), tt, 0.5); add(clack(), tt + 0.3, 0.7)
s = L0('c3') - 0.05; d = L0('d1') - 0.1 - s
for i in range(3): add(metal_tick(2600, 0.06), s + (i + 0.6) * d / 3.2, 0.5); add(metal_tick(3400, 0.05), s + (i + 0.95) * d / 3.2, 0.7)
# dockyard at night: wind, key, gate creak
s = L0('d1') - 0.1; night(s, L0('d2') - 0.05, 0.35); tf = at('d1', 'fake'); add(scrape(0.4, 0.8), tf - 0.3, 0.6)
for k in range(5): add(metal_tick(1200, 0.08), tf + 0.35 + k * 0.14, 0.4)
add(clack(), tf + 1.0, 0.8); add(scrape(1.2, 0.35), tf + 1.1, 0.5)
# Chubb's trap
tp = at('d2', 'push'); add(scrape(0.3, 1.2), tp, 0.5); add(metal_tick(2400, 0.08), tp + 0.6, 0.5)
tj = at('d2', 'jams'); add(clack(), tj - 0.05, 1.1); add(thud(80, 0.35, 1.3), tj, 0.8)
# 33 years: slow watch ticks; Hobbs: fast ticks + picks + bolt
s = L0('d3') - 0.05; x = s + 0.2
while x < L0('d4') - 0.1: add(metal_tick(4200, 0.03), x, 0.3); x += 0.5
s = L0('d4') - 0.05; e = L0('e1') - 0.1; x = s + 0.4
while x < e - 0.6: add(metal_tick(4200, 0.03), x, 0.25); x += 0.125
for k in range(8): add(metal_tick(2800, 0.05), s + 0.6 + k * 0.6, 0.4)
add(clack(), e - 0.45, 1.0)
# Yale: split every pin in two
tc = at('e1', 'split'); add(scrape(0.25, 2.0), tc, 0.6); add(ting(2200), tc + 0.35, 0.5)
add(ting(1800), at('e2', 'line') - 0.1, 0.4); tm = at('e2', 'miss'); add(scrape(0.3, 1.0), tm - 0.1, 0.5); [add(clack(), tm + 0.5 + k * 0.2, 0.55) for k in range(3)]
# your front door; the picker; he leaves
s = L0('f1') - 0.1; add(scrape(0.4, 1.1), s + 0.05, 0.6); add(click_big(), s + 1.0, 1.0)
s = L0('f2') - 0.05; night(s, END, 0.25); add(scrape(0.4, 1.4), s + 0.05, 0.5)
for k in range(8): add(metal_tick(3000 + 300 * (k % 4), 0.04), s + 0.7 + k * 0.2, 0.35)
add(scrape(0.5, 1.0), L0('f3') + 0.8, 0.45); add(wood(0.4), L0('f4') + 0.6, 0.25)
out = out / max(1e-6, np.abs(out).max()) * 0.8
sf.write('audio/sfx.wav', out.astype(np.float32), SR)
# quiet warm pad: slow minor chords, soft attack, low-passed
t = np.arange(len(out)) / SR; pad = np.zeros_like(t)
chords = [[110, 130.8, 164.8], [98, 123.5, 146.8], [87.3, 110, 130.8], [98, 116.5, 146.8]]
for i, ch in enumerate(chords * 5):
    a = i * 4.0; m = (t >= a) & (t < a + 5.0); tt = t[m] - a; e = np.minimum(1, tt / 1.2) * np.minimum(1, (5.0 - tt) / 1.0)
    for f in ch: pad[m] += e * (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt)) / 3
pad = np.convolve(pad, np.ones(40) / 40, 'same'); pad *= np.minimum(1, t / 1.5) * np.clip((END - t) / 1.0, 0, 1)
sf.write('audio/pad.wav', (pad / np.abs(pad).max() * 0.8).astype(np.float32), SR)
print('sfx', round(len(out) / SR, 2), 's')
