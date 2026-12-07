"""SFX for the lock-picking Short — all made in code (helpers from lock-long v3/sfx_long.py) + a very quiet pad.
Times follow film.js (same word anchors). Writes audio/sfx.wav and audio/pad.wav (48 kHz)."""
import json, re, numpy as np, soundfile as sf
SR = 48000
T = json.load(open('audio/lines_timing.json'))
W = json.loads(re.search(r'window\.LW_WORDS=(\[.*?\]);', open('words.js').read(), re.S).group(1))
END = T['p9'][1] + 0.35   # v2: no spoken ending; last frame loops into the first
out = np.zeros(int(SR * (END + 1))); rng = np.random.default_rng(7)
src = open('../lock-long/v3/sfx_long.py').read()
exec(src[src.index('def t_(d)'):src.index('# ---------- shot cuts')])
def at(line, word):
    for w in [w for w in W if w['line'] == line]:
        if re.sub(r'[^a-z0-9]', '', w['t'].lower()).startswith(word): return w['s']
    return T[line][0]
L0 = lambda i: T[i][0]
def night(a, b, g):
    n = int((b - a) * SR); x = np.convolve(rng.standard_normal(n), np.ones(300) / 300, 'same'); tt = np.arange(n) / SR
    f = 0.4 if 0.05 < a and b < END - 0.05 else 0.02   # no fade at the loop point
    x *= np.minimum(1, tt / (0.02 if a < 0.05 else f)) * np.minimum(1, (b - a - tt) / (0.02 if b > END - 0.05 else f)); i = int(a * SR); out[i:i + n] += g * x / (np.abs(x).max() + 1e-9)
cuts = [L0('h2') - .1, L0('p1') - .1, L0('p2') - .05, L0('p3') - .1, L0('p5') - .1, L0('p6') - .05, L0('p7') - .05, L0('p8') - .15, L0('p9') - .1]
for c in cuts: add(whoosh(0.3), c - 0.15, 0.3)
# hook: night, wrench + pick slide in, jiggle
night(0, L0('p1'), 0.25); add(scrape(0.4, 1.6), 0.0, 0.45)
for k in range(14): add(metal_tick(3000 + 250 * (k % 3), 0.04), 0.05 + k * 0.165, 0.4)   # jiggle ticks from frame 0
add(whoosh(0.6), L0('h2') - 0.1, 0.6)
add(ting(2000), at('p1', 'two') - 0.05, 0.45)
s = L0('p2') - 0.05; add(scrape(0.4, 1.0), s, 0.5); add(metal_tick(1500, 0.08), s + 0.6, 0.4)
tj = at('p2', 'jam'); add(clack(), tj - 0.05, 0.9); [add(metal_tick(1700, 0.06), tj + 0.1 + k * 0.08, 0.35) for k in range(4)]
add(ting(1600), at('p4', 'holes'), 0.3); add(metal_tick(1400, 0.1), at('p4', 'one') - 0.05, 0.6)
# set 1 + 2: pick slides in, scrape up, CLICK
s = L0('p5') - 0.1; add(scrape(0.35, 1.4), s, 0.45); add(scrape(0.3, 2.0), at('p5', 'push'), 0.35); add(click_big(), at('p5', 'click') - 0.05, 1.0)
add(metal_tick(1700, 0.08), at('p6', 'jams') - 0.05, 0.5); add(scrape(0.3, 2.0), at('p6', 'push'), 0.35); add(click_big(), at('p6', 'click') - 0.05, 1.0)
# three quick clicks, then the plug turns
tf = at('p7', 'five') - 0.1
for n in range(3): add(click_big(), tf + n * 0.36 + 0.29, 0.75)
tt = at('p7', 'turns'); add(scrape(0.6, 0.8), tt - 0.15, 0.5); add(clack(), tt + 0.6, 1.0)
# spool: the fake click (a softer click + a dull give)
add(scrape(0.5, 1.6), at('p8', 'trick') - 0.2, 0.35); tf = at('p8', 'fake'); add(click_big(), tf - 0.05, 0.6); add(thud(90, 0.3, 1.2), tf + 0.05, 0.6)
# door again: night, picking ticks
s = L0('p9') - 0.1; night(s, END, 0.25)
for k in range(7): add(metal_tick(2800 + 300 * (k % 4), 0.04), s + 0.15 + k * 0.165, 0.35)
out = out / max(1e-6, np.abs(out).max()) * 0.8
sf.write('audio/sfx.wav', out.astype(np.float32), SR)
t = np.arange(len(out)) / SR; pad = np.zeros_like(t)
chords = [[110, 130.8, 164.8], [98, 123.5, 146.8], [87.3, 110, 130.8], [98, 116.5, 146.8]]
for i, ch in enumerate(chords * 3):
    a = i * 4.0; m = (t >= a) & (t < a + 5.0); tt = t[m] - a; e = np.minimum(1, tt / 1.2) * np.minimum(1, (5.0 - tt) / 1.0)
    for f in ch: pad[m] += e * (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt)) / 3
pad = np.convolve(pad, np.ones(40) / 40, 'same'); pad *= np.minimum(1, t / 0.3) * np.clip((END - t) / 0.3, 0, 1)
sf.write('audio/pad.wav', (pad / np.abs(pad).max() * 0.8).astype(np.float32), SR)
print('sfx', round(len(out) / SR, 2), 's, END', round(END, 2))
