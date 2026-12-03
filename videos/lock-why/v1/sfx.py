"""SFX for the lock 'why' Short — all synthesized in code (helpers reused from lock-long v3/sfx_long.py). No music.
Times come from audio/timing.json + words.js (same anchors as film.js). Writes audio/sfx.wav (48 kHz mono)."""
import json, re, numpy as np, soundfile as sf
SR = 48000
T = json.load(open('audio/timing.json'))
W = json.loads(re.search(r'window\.LW_WORDS=(\[.*?\]);', open('words.js').read(), re.S).group(1))
END = T['p5'][1] + 0.3
out = np.zeros(int(SR * (END + 1))); rng = np.random.default_rng(7)
src = open('../../lock-long/v3/sfx_long.py').read()
exec(src[src.index('def t_(d)'):src.index('# ---------- shot cuts')])
def at(line, word):
    for w in [w for w in W if w['line'] == line]:
        if re.sub(r'[^a-z0-9,]', '', w['t'].lower()).startswith(word): return w['s']
    return T[line][0]
io = lambda u: 4*u**3 if u < .5 else 1 - (-2*u + 2)**3 / 2
# cuts (soft whoosh) — film.js SHOTS
cuts = [at('N1', '2,700') - 0.08, at('N2', 'something') - 0.1, T['n5b'][0], T['b1'][0] - 0.05, T['s1'][0], T['w2'][0], T['y3'][0], T['y3b'][0] + 0.9, T['N4'][0] - 0.05]
for c in cuts: add(whoosh(0.3), c - 0.18, 0.35)
# hook: key slides in, lock turns
add(scrape(0.45, 0.8), 0.05, 0.6); add(click_big(), 0.75, 0.9)
# wood lock
tr = at('N1', 'trick'); [add(thud(150 + 30 * i, 0.25, 1.0), tr - 0.05 + i * 0.06, 0.8) for i in range(3)]
td = at('y2', 'dropped'); [add(thud(160 + 30 * i, 0.22, 1.0), td + 0.12 + i * 0.05, 0.7) for i in range(3)]
tb = at('y2', 'sliding'); [add(knock(), tb + 0.25 + k * 0.1, 0.6) for k in range(6)]
tk = T['N2'][0] - 0.05; add(wood(0.5), tk, 0.9); add(thud(120, 0.3, 1.0), tk + 0.85, 0.8); add(wood(0.45), tk + 1.05, 1.0); add(knock(), tk + 1.5, 0.7)
# ward lock
tw = at('n3', 'wards'); add(pop(), tw, 0.6)
tR = T['n3b'][0]; add(scrape(0.5, 0.9), tR, 0.7)
for k in range(9): add(metal_tick(1400 + 80 * (k % 3), 0.08), tR + 0.85 + k * (T['n3b'][1] - tR - 1.0) / 9, 0.45)
add(clack(), tR + 0.8 + (T['n3b'][1] - 0.1 - tR - 0.8) * 0.55, 0.9)
tF = T['n4b'][0]
for k in range(7): add(scrape(0.16, 1.6), tF + 0.35 + k * 0.2, 0.8)
add(ting(2000), at('n4c', 'skeleton'), 0.5)
tG = T['n5'][0]; add(scrape(0.35, 0.9), tG - 0.1, 0.6); add(clack(), tG + 0.4 + (T['n5'][1] + 0.25 - tG - 0.4) * 0.55, 0.9)
for i in range(6): add(clack(), T['n5b'][0] + 0.15 + i * 0.22 + 0.5, 0.6)
# Bramah + toilet
add(pop(), T['b2b'][0] + 0.05, 0.6); add(flush(1.4), T['b2b'][0] + 0.35, 0.9)
tK = T['b5'][0]; add(scrape(0.9, 1.0), tK + 0.1, 0.6)
for k in range(7): add(metal_tick(2200 + 150 * k, 0.07), tK + 1.2 + k * 0.28, 0.4)
add(click_big(), T['b5b'][1] + 0.08, 1.0)
# shop + 60 years (clock ticks)
add(ting(1500), at('s2', '200'), 0.4)
for k in range(int((T['w2'][0] - T['s4b'][0]) / 0.09)): add(metal_tick(3000, 0.04), T['s4b'][0] + k * 0.09, 0.25)
# Hobbs: picking ticks, day counter, the pop
tH = at('N3', 'alfred'); tO = T['w3e'][0]; pd = (tO - tH - 0.4) / 7
for j in range(7):
    for k in range(3): add(metal_tick(3400, 0.05), tH + 0.4 + j * pd + k * pd / 3, 0.3)
for k in range(16): add(pop(), T['w3d'][0] - 0.1 + 0.85 * io(k / 15), 0.25)
add(click_big(), tO + 0.05, 1.0); add(ting(1800), tO + 0.1, 0.5)
# Yale: shrink whoosh
add(rewind(0.6), at('y3b', 'shrank'), 0.6)
# pin tumbler (Lock3DVert shots)
add(click_big(), at('y4', 'door'), 0.8)
add(buzz(0.25, 220), at('y5b', 'springs'), 0.25)
add(scrape(0.6, 0.9), at('y6', 'right') - 0.1, 0.6); add(ting(2600), at('y6c', 'shear'), 0.35)
add(click_big(), T['y7'][0] + 0.05, 1.1)
# payoff (2D): sneak, CLANK, slump, door swings
for k in range(6): add(tiptoe(), T['N4'][0] + 0.2 + k * 0.38, 0.5)
add(metal_tick(800, 0.4), T['p2'][0] + 0.35, 1.0); add(clack(), T['p2'][0] + 0.37, 0.6)
add(thud(90, 0.4, 1.0), T['p3'][0] + 1.0, 0.7)
add(wood(0.9), T['p4'][0] + 0.15, 0.9); add(thud(70, 0.5, 1.2), T['p4'][0] + 0.55, 1.0)
out = out / max(1e-6, np.abs(out).max()) * 0.8
sf.write('audio/sfx.wav', out.astype(np.float32), SR); print('sfx', round(len(out) / SR, 2), 's')
