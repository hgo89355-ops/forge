"""Sound effects + a quiet music bed for the long lock video, all made in code (no samples).
Times come from the same voice timings as the animation (audio/lines_timing.json + words.js), so a re-voice re-times them.
Writes audio/sfx.wav (48 kHz mono)."""
import json, re, numpy as np, soundfile as sf
SR = 48000
T = json.load(open('audio/lines_timing.json'))
W = json.loads(re.search(r'window\.LL_WORDS=(\[.*?\]);', open('words.js').read(), re.S).group(1))
END = T['p6f'][1] + 0.8
out = np.zeros(int(SR * (END + 1))); bed = np.zeros_like(out); rng = np.random.default_rng(7)
def at(line, word):
    ws = [w for w in W if w['line'] == line]
    for w in ws:
        if re.sub(r'[^a-z0-9]', '', w['t'].lower()).startswith(word): return w['s']
    return T[line][0]
def t_(d): return np.arange(int(SR * d)) / SR
def add(sig, t, g=1.0, buf=None):
    b = out if buf is None else buf
    i = int(t * SR); j = min(len(b), i + len(sig))
    if 0 <= i < len(b): b[i:j] += sig[:j - i] * g
def env(d, a=0.002, dec=8.0): t = t_(d); return np.minimum(1, t / a) * np.exp(-t * dec)
def lp(x, n): return np.convolve(x, np.ones(n) / n, 'same')
def metal_tick(f=3200, d=0.12):
    t = t_(d); s = sum(np.sin(2*np.pi*f*m*t)/(i+1) for i, m in enumerate([1, 2.3, 3.9]))
    return (s * 0.6 + rng.standard_normal(len(t)) * np.exp(-t*120) * 0.8) * env(d, 0.0005, 45)
def scrape(d, bright=1.0):
    t = t_(d); n = rng.standard_normal(len(t)); n = n - lp(n, 6)
    am = 0.6 + 0.4 * np.sin(2*np.pi*31*t + 1.3) * np.sin(2*np.pi*7*t)
    return n * am * np.minimum(1, t/0.05) * np.minimum(1, (d - t)/0.08) * 0.25 * bright
def thud(f=90, d=0.3, noise=0.6):
    t = t_(d); return (np.sin(2*np.pi*f*t*(1-0.35*t)) + noise*lp(rng.standard_normal(len(t)), 8)*np.exp(-t*35)) * env(d, 0.002, 14)
def clack(): s = thud(170, 0.18, 1.2) * 0.7; c = metal_tick(1800, 0.1); s[:len(c)] += c * 0.6; return s
def click_big():
    s = metal_tick(2600, 0.15) * 1.4; c = metal_tick(4200, 0.08); s[:len(c)] += c * 0.8
    th = thud(140, 0.15, 0.8); s[:len(th)] += th * 0.5; return s
def whoosh(d=0.35):
    t = t_(d); n = lp(rng.standard_normal(len(t)), 30) * 5; return n * np.sin(np.pi * t / d) ** 2 * 0.5
def buzz(d=0.45, f=110):
    t = t_(d); sq = np.sign(np.sin(2*np.pi*f*t)) * 0.5 + np.sign(np.sin(2*np.pi*(f*1.055)*t)) * 0.5
    return lp(sq, 12) * 0.35 * np.minimum(1, t/0.01) * np.minimum(1, (d-t)/0.04)
def pop(): t = t_(0.08); return np.sin(2*np.pi*(900 - 3000*t)*t) * env(0.08, 0.001, 50) * 0.5
def wood(d=0.5):
    t = t_(d); n = lp(rng.standard_normal(len(t)), 14) * 2.2; return n * (0.5 + 0.5*np.sin(2*np.pi*13*t)) * np.minimum(1, t/0.04) * np.minimum(1, (d-t)/0.06) * 0.35
def knock(): return thud(210, 0.2, 1.0) * 0.8
def tiptoe(): return thud(260, 0.09, 1.4) * 0.5
def step(): return thud(150, 0.12, 1.0) * 0.6
def ting(f=2400): t = t_(0.9); return sum(np.sin(2*np.pi*f*m*t)/(i+1) for i, m in enumerate([1, 2.76, 5.4])) * env(0.9, 0.001, 5) * 0.25
def snore(d=1.2):
    t = t_(d); s = lp(np.sign(np.sin(2*np.pi*48*t)) + 0.4*rng.standard_normal(len(t)), 20)
    return s * np.sin(np.pi * t / d) ** 2 * 0.22
def flush(d=1.6):
    t = t_(d); n = lp(rng.standard_normal(len(t)), 6) * (0.6 + 0.4*np.sin(2*np.pi*5*t)); return n * np.minimum(1, t/0.1) * np.exp(-t*1.3) * 0.5
def crowd(d, k=1.0):
    t = t_(d); n = lp(rng.standard_normal(len(t)), 40) * 6 * (0.7 + 0.3*np.sin(2*np.pi*0.7*t)); return n * np.minimum(1, t/0.4) * np.minimum(1, (d-t)/0.4) * 0.08 * k
def rewind(d):
    t = t_(d); f = 300 + 900 * (t / d) ** 2; ph = np.cumsum(2*np.pi*f/SR); return (np.sin(ph) * 0.15 + lp(rng.standard_normal(len(t)), 4) * 0.08) * np.minimum(1, t/0.05) * np.minimum(1, (d-t)/0.1)
def stamp(): s = thud(80, 0.35, 1.4) * 1.1; return s

# ---------- shot cuts (soft whoosh) + year tags (pop) — same anchors as film.js
cuts = [T['h4'][1] + 0.15, T['h6'][0] - 0.35, T['h11'][1] + 0.4, T['m2'][1] + 0.3, T['n2'][0], T['n6'][0], T['b1'][0] - 0.1, T['b5'][0], T['s1'][0], T['w1'][0], T['w2'][0], T['y0'][0], T['y1'][0], T['y2'][0], T['y3'][0], T['y4'][0], T['p1'][0], T['p6'][0]]
for c in cuts: add(whoosh(0.3), c - 0.18, 0.3)
for c in [0.45, T['m2'][1] + 0.45, T['b1'][0] + 0.05, T['b5'][0] + 0.15, T['s1'][0] + 0.15, T['w1'][0] + 0.15, T['w2'][0] + 0.15, T['y2'][0] + 0.15, T['y3'][0] + 0.15, T['y4'][0] + 0.15, T['p1'][0] + 0.15, T['p6'][0] + 0.15]: add(pop(), c, 0.45)

# ---------- 1671 heist
tPeek = T['h2'][0] + 0.3; tGuard = T['h3'][0] - 0.2; tGo = T['h4'][0] - 0.15
add(pop(), tPeek + 0.5, 0.4); add(pop(), tPeek + 0.6, 0.4)                               # name tags
add(wood(0.4), tGuard - 0.1, 0.5)                                                       # bush rustle as they duck
for k in range(int((tGo - tGuard) / 0.42)): add(step(), tGuard + 0.1 + k * 0.42, 0.55)   # the guard's boots
for k in range(6): add(tiptoe(), tGo + 0.1 + k * 0.28, 0.5)
t0 = T['h4'][1] + 0.15
for k in range(5): add(tiptoe(), t0 + 0.55 + k * 0.25, 0.5)
tN6 = T['h6'][0]                                                                         # skeleton-key beat (owner 2026-11-29)
add(scrape(0.25, 1.4), tN6 - 1.25, 0.9)                                                  # key slides into the keyhole
add(metal_tick(2400, 0.12), tN6 - 0.82, 1.4); add(metal_tick(1500, 0.1), tN6 - 0.78, 1.0) # CLICK as it turns
add(wood(0.6), tN6 - 0.75, 0.7)                                                           # bedroom doors creak open
for k in range(5): add(snore(1.1), T['h6'][0] - 0.35 + k * 1.6, 0.8)
for k in range(5): add(tiptoe(), T['h6'][0] - 0.25 + k * 0.3, 0.4)
add(ting(2600), T['h8'][0] + 0.4, 0.8)                                                  # crown glint
add(metal_tick(2200, 0.2), T['h8'][0] + 0.95, 0.5)                                      # crown on his head
for k in range(int((T['h10'][0] - 0.4 - T['h9'][0]) / 0.14)): add(metal_tick(3800 + rng.uniform(-600, 600), 0.1), T['h9'][0] + k * 0.14, 0.4)
add(buzz(0.35, 70), T['h10'][0] - 0.4, 0.4)                                             # the King snorts
for k in range(3): add(step(), T['h10'][0] + 0.05 + k * 0.12, 0.5)
add(whoosh(0.4), T['h10'][0], 0.6); add(knock(), T['h10'][0] + 0.7, 0.6)
for k in range(3): add(snore(1.2), T['h11'][0] + k * 1.8, 0.6)
add(stamp(), T['h11'][0] + 0.25, 0.5)                                                   # wanted poster
# morning
add(ting(1500), T['m1b'][0] + 0.1, 0.6)
for k in range(4): add(thud(60, 0.4, 1.2), T['m1c'][0] - 0.25 + 0.35 * k, 0.8)   # the King stomps, furious
for k in range(6): add(step(), T['m2'][0] + 0.1 + k * 0.13, 0.4)

# ---------- nobody was safe
t1 = T['m2'][1] + 0.3
add(wood(0.6), t1 + 0.4, 0.6)
for k in range(10): add(metal_tick(900 + 200 * (k % 3), 0.15), t1 + 0.2 + k * 0.35, 0.25)   # crowbar on the door
for w_ in ['houses', 'shops', 'warehouses']: add(wood(0.5), at('n1', w_) - 0.4, 0.7)
add(clack(), at('n2', 'joke'), 0.6); add(metal_tick(1400, 0.2), at('n2', 'joke') + 0.05, 0.5)
add(pop(), T['n2b'][0] + 0.05, 0.6); add(ting(900), at('n2c', 'guess'), 0.35)
tR = at('n3b', 'right'); add(scrape(1.4), tR, 0.8); add(click_big(), tR + 1.4, 0.7)
add(ting(700), T['n4'][0], 0.3)
for k in range(int((T['n4c'][0] - T['n4b'][0]) / 0.14)): add(scrape(0.12, 1.8), T['n4b'][0] + k * 0.14, 0.9)
add(ting(3000), T['n4c'][0], 0.5)
add(scrape(1.1), T['n5'][0] + 0.2, 0.8); add(click_big(), T['n5'][0] + 1.3, 0.7)
for k in range(6): add(wood(0.3), T['n5b'][0] + 0.2 + k * 0.6, 0.6)
for k in range(8): add(step(), T['n5b'][0] - 0.1 + k * 0.32, 0.35)
add(wood(0.5), T['n6'][0] + 0.2, 0.9)
for i in range(3): add(knock(), T['n6b'][0] + 0.45 + i * 0.6, 0.9); add(knock(), T['n6b'][0] + 0.6 + i * 0.6, 0.7)
for k in range(10): add(metal_tick(5200, 0.04), T['n6b'][0] + 0.3 + k * 0.28, 0.2)

# ---------- Bramah
tT = at('b2b', 'toilet'); add(metal_tick(1500, 0.2), tT - 0.15, 0.5); add(flush(1.8), tT + 0.05, 1.0)
add(stamp(), at('b3b', 'patented') + 0.2, 0.9)
for k in range(5): add(step(), T['b4'][0] + 0.1 + k * 0.14, 0.4)
add(scrape(1.0, 0.7), at('b5', 'pushes'), 0.6)
for i in range(6): add(clack(), at('b5b', 'exactly') + 0.1 + i * 0.05, 0.25)
add(click_big(), T['b5b'][1] - 0.1, 0.8)
add(scrape(0.8, 0.7), T['b6'][0], 0.5); add(buzz(0.5), at('b6b', 'nothing'), 0.5)
# shop window + years
add(ting(2000), T['s1'][0] + 0.4, 0.4); add(pop(), T['s2'][0], 0.5)
for k in range(int((T['s5'][0] - T['s3'][0]) / 0.2)): add(metal_tick(3000 + rng.uniform(-900, 900), 0.06), T['s3'][0] + k * 0.2, 0.28)
for k in range(14): add(metal_tick(5200, 0.04), T['s3d'][0] + k * 0.25, 0.2)
add(snore(1.2), T['s4'][0] + 0.3, 0.45); add(snore(1.2), T['s4'][0] + 1.8, 0.45)

# ---------- lock war, 1851
for i in range(3): add(stamp(), T['w1'][0] + i * 0.3 + 0.1, 0.8)
tRaid = T['w1b'][0]; add(wood(0.6), tRaid + 0.2, 0.9)
for k in range(8): add(tiptoe(), tRaid + 0.6 + k * 0.33, 0.45)
add(clack(), at('w1b', 'jams'), 0.8); add(pop(), T['w1c'][0] + 0.45, 0.6); add(buzz(0.4, 180), T['w1c'][0] + 0.5, 0.4)
# (audit 2026-11-29 + owner rule: no ambient beds) crowd murmur under the whole 1851 scene removed; the gasp on the opening stays
for k in range(int((T['w3b'][0] + 0.7 - T['w3'][0]) / 0.09)): add(metal_tick(4200, 0.03), T['w3'][0] + k * 0.09, 0.3)
add(click_big(), T['w3b'][0] + 0.35, 0.8)
for k in range(10): add(wood(0.08), T['w3d'][0] - 0.1 + k * 0.06, 0.4)
add(thud(55, 0.6, 1.4), at('w3d', 'days'), 1.0)   # 16 DAYS! slam
# deep review 2026-11-29: the 3 s days-pass beat — a tick on every calendar flip, a tiny pick scrape under it
tD0, tD1 = at('w3d', 'days') + 0.5, T['w3e'][0] - 0.3
for k in range(1, 16): add(metal_tick(2400, 0.05), tD0 + (tD1 - tD0) * k / 16, 0.35)
for k in range(int((tD1 - tD0) / 0.11)): add(metal_tick(5200 + rng.uniform(-600, 600), 0.03), tD0 + k * 0.11, 0.15)
add(click_big(), T['w3e'][0] + 0.1, 1.0); add(crowd(1.6, 3.0), T['w3e'][0] + 0.2, 1.0)
add(stamp(), at('y0', 'expensive'), 0.5)

# ---------- rewind → ancient → Yale → your door → inside
add(rewind(T['y2'][0] - T['y1'][0]), T['y1'][0], 1.0)
tP = at('y2', 'wooden'); add(wood(0.5), T['y2'][0] + 0.3, 0.8)
for i in range(4): add(clack(), tP + 0.3 + i * 0.12, 0.5)
add(wood(0.6), at('y2', 'sliding'), 0.9)
add(whoosh(0.6), T['y3b'][0] - 0.1, 0.7); add(ting(2800), at('y3b', 'cylinder'), 0.6)
add(click_big(), at('y3c', 'line'), 0.6)
for i in range(6): add(pop(), T['y3d'][0] + 0.15 * i, 0.4)
add(whoosh(0.9), T['y4b'][0] + 0.4, 0.9)
add(scrape(0.3, 0.4), T['y5b'][0], 0.4); add(clack(), at('y5c', 'turn') - 0.2, 0.5); add(clack(), at('y5c', 'turn'), 0.5)
add(scrape(0.9), at('y6', 'right') - 0.1, 0.8)
for i in range(5): add(metal_tick(2900 + 100 * i), at('y6b', 'gaps') + i * 0.1, 0.45)
add(click_big(), T['y7'][0] + 0.05, 1.0)
add(scrape(0.55), T['y8'][0], 0.8)
for i in range(5): add(clack(), at('y8c', 'stuck') + i * 0.12, 0.45)
for i in range(5): add(pop(), at('y9', 'five') + i * 0.1, 0.4)
for i in range(30): add(metal_tick(3500 + 40 * i, 0.05), at('y9c', 'tens') + 0.02 * i, 0.15)

# ---------- payoff + epilogue
tp = T['p1'][0]
for k in range(10): add(tiptoe(), tp + 0.15 + k * 0.38, 0.5)
add(metal_tick(800, 0.4), T['p2'][0] + 0.35, 1.0); add(clack(), T['p2'][0] + 0.37, 0.6)
for k in range(int((T['p3'][0] - 0.45 - T['p2c'][0]) / 0.12)): add(wood(0.1), T['p2c'][0] + 0.15 + k * 0.12, 0.6)
add(thud(90, 0.4, 1.0), T['p3'][0] + 1.0, 0.7)
add(wood(0.9), T['p4'][0] + 0.15, 0.9); add(thud(70, 0.5, 1.2), T['p4'][0] + 0.55, 1.0)
for k in range(6): add(step(), T['p6'][0] + 0.2 + k * 0.14, 0.5)
add(stamp(), T['p6c'][0] - 0.1, 0.8); add(stamp(), T['p6d'][0] + 0.4, 0.7); add(pop(), T['p6e'][0] + 0.1, 0.5)
add(ting(1200), T['p6f'][0], 0.4)

# no music (owner 2026-11-28): sound effects only
out = out / max(1e-6, np.abs(out).max()) * 0.8
sf.write('audio/sfx.wav', out.astype(np.float32), SR)
print('sfx', round(len(out) / SR, 2), 's')
