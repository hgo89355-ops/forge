"""Sound effects + a quiet music bed for the long lock video, all made in code (no samples).
Times come from the same voice timings as the animation (audio/lines_timing.json + words.js), so a re-voice re-times them.
Writes audio/sfx.wav (48 kHz mono)."""
import json, re, numpy as np, soundfile as sf
SR = 48000
T = json.load(open('audio/lines_timing.json'))
W = json.loads(re.search(r'window\.LL_WORDS=(\[.*?\]);', open('words.js').read(), re.S).group(1))
END = T['p6'][1] + 2.6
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

# ---------- shot cuts: a soft whoosh on each new scene
cuts = [T['h3'][0] - 0.25, T['h5'][0] - 0.8, T['h8'][1] + 0.45, T['m2'][1] + 0.45, T['n2'][0], T['n6'][0], T['b1'][0] - 0.1, T['b5'][0], T['s1'][0], T['w1'][0], T['w2'][0], T['y1'][0], T['y2'][0], T['y3'][0], T['y4'][0], T['p1'][0], T['p6'][0]]
for c in cuts: add(whoosh(0.3), c - 0.18, 0.35)
for c in [0.45, T['m2'][1] + 0.6, T['b1'][0] + 0.05, T['b5'][0] + 0.15, T['s1'][0] + 0.15, T['w1'][0] + 0.15, T['w2'][0] + 0.15, T['y2'][0] + 0.15, T['y3'][0] + 0.15, T['y4'][0] + 0.15, T['p1'][0] + 0.15, T['p6'][0] + 0.15]: add(pop(), c, 0.5)   # year tags

# ---------- 1671 heist
for k in range(12): add(step(), 0.15 + k * 0.26, 0.35)                             # guards' boots
tGo = T['h2'][0] + 1.5
for k in range(int((T['h3'][0] - 0.25 - tGo) / 0.33)): add(tiptoe(), tGo + 0.2 + k * 0.33, 0.5)
t0 = T['h3'][0] - 0.2
for k in range(3): add(tiptoe(), t0 + 0.1 + k * 0.15, 0.5)
add(buzz(0.25, 220), t0 + 0.48, 0.25)                                               # freeze sting
for k in range(4): add(tiptoe(), t0 + 1.25 + k * 0.3, 0.5)
tIn = T['h5'][0] - 0.35; tCrown = T['h6'][0]; tGold = tCrown + 1.0; tRun = T['h7'][0] - 0.05
for k in range(4): add(snore(1.1), tIn - 0.6 + k * 1.5, 0.8)
for k in range(5): add(tiptoe(), tIn + 0.95 + k * 0.32, 0.45)
add(ting(2600), tCrown + 0.25, 0.8)
for k in range(int((tRun - 0.6 - tGold) / 0.14)): add(metal_tick(3800 + rng.uniform(-600, 600), 0.1), tGold + k * 0.14, 0.45)
add(buzz(0.35, 70), tRun - 0.55, 0.6)                                               # SNORT
for k in range(6): add(step(), tRun + 0.05 + k * 0.12, 0.5)
add(whoosh(0.4), tRun, 0.6); add(knock(), tRun + 0.55, 0.9)                          # door slams after them
# morning
tLook = T['m1'][0] + 0.6; add(ting(1500), tLook + 0.6, 0.6); add(thud(60, 0.5, 1.2), T['k1'][0] - 0.25, 0.8)

# ---------- nobody is safe
for w_ in ['thieves', 'walking', 'into', 'houses', 'shops', 'warehouses']: add(stamp(), at('n1', w_) + 0.1, 0.5)
tStreet = at('n1', 'like') - 0.15
for k in range(int((T['n2'][0] - tStreet) / 0.37)): add(step(), tStreet + 0.1 + k * 0.37, 0.35)
add(metal_tick(900, 0.3), at('n2', 'joke'), 0.5); add(clack(), at('n2', 'joke') + 0.1, 0.4)
tR = at('n3', 'right'); add(scrape(1.3), tR, 0.8); add(click_big(), tR + 1.3, 0.7)
tF = at('n4', 'file'); tS = at('n4', 'skeleton')
for k in range(int((tS - tF) / 0.14)): add(scrape(0.12, 1.8), tF + k * 0.14, 0.9)
add(ting(3000), tS, 0.5)
add(scrape(1.0), T['n5'][0], 0.8); add(click_big(), T['n5'][0] + 1.0, 0.7)
tAny = at('n5', 'one')
for k in range(4): add(wood(0.3), tAny + 0.25 + k * 1.15, 0.8); add(click_big(), tAny + 0.2 + k * 1.15, 0.4)
# scared
add(wood(0.5), T['n6'][0] + 0.2, 0.9); tY = at('n6', 'and')
for i in range(3): add(knock(), tY + 0.45 + i * 0.5, 0.9); add(knock(), tY + 0.6 + i * 0.5, 0.7)
for k in range(10): add(metal_tick(5200, 0.04), tY + 0.3 + k * 0.28, 0.25)
add(ting(1200), T['n7'][0], 0.35)

# ---------- Bramah
tT = at('b2', 'toilet'); add(metal_tick(1500, 0.2), tT - 0.15, 0.5); add(flush(1.8), tT + 0.05, 1.0)
add(stamp(), at('b3', 'patented') + 0.2, 0.9)
add(scrape(1.0, 0.7), at('b5', 'pushes'), 0.6)
for i in range(6): add(clack(), at('b5', 'exactly') + 0.1 + i * 0.05, 0.25)
add(click_big(), at('b5', 'all'), 0.8)
add(scrape(0.6, 0.7), T['b6'][0], 0.5); add(buzz(0.5), at('b6', 'nothing'), 0.5)
# shop window + years
add(ting(2000), T['s1'][0] + 0.4, 0.4); add(pop(), T['s2'][0], 0.5)
for k in range(int((T['s5'][0] - T['s3'][0]) / 0.2)): add(metal_tick(3000 + rng.uniform(-900, 900), 0.06), T['s3'][0] + k * 0.2, 0.3)
for k in range(14): add(metal_tick(5200, 0.04), at('s3', 'our') + 0.3 + k * 0.25, 0.2)
add(snore(1.2), T['s4'][0] + 0.3, 0.5); add(snore(1.2), T['s4'][0] + 1.8, 0.5)

# ---------- lock war, 1851
for i in range(3): add(stamp(), T['w1'][0] + i * 0.35 + 0.1, 0.8)
tRaid = at('w1', 'after'); add(wood(0.6), tRaid + 0.2, 0.9)
for k in range(8): add(tiptoe(), tRaid + 0.3 + k * 0.33, 0.45)
tJam = at('w1', 'jams'); add(clack(), tJam, 0.8); add(pop(), at('w1', 'shows'), 0.6); add(buzz(0.4, 180), at('w1', 'shows') + 0.05, 0.4)
add(crowd(T['w4'][0] - T['w2'][0] + 0.5), T['w2'][0], 1.0)
tC = T['w3'][0]
for k in range(int((at('w3', 'minutes') - tC) / 0.09)): add(metal_tick(4200, 0.03), tC + k * 0.09, 0.3)
add(click_big(), at('w3', 'minutes'), 0.8)
for k in range(16): add(wood(0.08), at('w3', 'bramahs') + k * 0.08, 0.5)
add(click_big(), at('w3', 'but') + 0.15, 1.0); add(crowd(1.6, 3.0), at('w3', 'but') + 0.2, 1.0)
# ---------- rewind → ancient → Yale → your door → inside
add(rewind(T['y2'][0] - T['y1'][0]), T['y1'][0], 1.0)
tP = at('y2', 'wooden'); add(wood(0.5), T['y2'][0] + 0.3, 0.8)
for i in range(4): add(clack(), tP + 0.3 + i * 0.12, 0.5)
add(wood(0.6), at('y2', 'sliding'), 0.9)
add(whoosh(0.6), at('y3', 'shrank') - 0.1, 0.7); add(ting(2800), at('y3', 'cylinder'), 0.6)
add(whoosh(0.9), at('y4', 'heres') + 0.2, 0.9)
t3 = T['y5'][0]
add(scrape(0.3, 0.4), at('y5', 'springs'), 0.4)
add(clack(), at('y5', 'turning') - 0.2, 0.5); add(clack(), at('y5', 'turning'), 0.5)
add(scrape(0.9), at('y6', 'right') - 0.1, 0.8)
for i in range(5): add(metal_tick(2900 + 100 * i), at('y6', 'gaps') + i * 0.1, 0.45)
add(click_big(), T['y7'][0] + 0.05, 1.0)
add(scrape(0.55), T['y8'][0], 0.8)
for i in range(5): add(clack(), at('y8', 'stuck') + i * 0.12, 0.45)
for i in range(5): add(pop(), at('y9', 'five') + i * 0.1, 0.4)
for i in range(30): add(metal_tick(3500 + 40 * i, 0.05), at('y9', 'tens') + 0.02 * i, 0.15)

# ---------- payoff + epilogue
tp = T['p1'][0]
for k in range(7): add(tiptoe(), tp + 0.15 + k * 0.3, 0.5)
add(metal_tick(800, 0.4), T['p2'][0] + 0.35, 1.0); add(clack(), T['p2'][0] + 0.37, 0.6)   # CLANK
tM = at('p2', 'pure')
for k in range(int((T['p3'][0] - tM) / 0.12)): add(wood(0.1), tM + 0.15 + k * 0.12, 0.6)
add(thud(90, 0.4, 1.0), T['p3'][0] + 0.7, 0.7)                                       # slump
add(wood(0.9), T['p4'][0] + 0.05, 0.9); add(thud(70, 0.5, 1.2), T['p4'][0] + 0.45, 1.0)    # door swings, they fall
for k in range(6): add(step(), T['p6'][0] + 0.2 + k * 0.14, 0.5)
add(stamp(), at('p6', 'caught') - 0.2, 0.8); add(stamp(), at('p6', 'king') + 0.2, 0.7); add(pop(), at('p6', 'even'), 0.5)
add(ting(1200), at('p6', 'nobody'), 0.4)

# name tags + the mystery 'fixer' portrait
add(pop(), T['h2'][0] + 0.6, 0.5); add(pop(), T['h2'][0] + 0.7, 0.5)
add(pop(), T['n2b'][0] + 0.1, 0.6); add(ting(900), at('n2b', 'guess'), 0.35)

# ---------- music bed: quiet plucked pizzicato (sneaky minor groove), D minor, 100 bpm, ducked under the voice later
def pluck(f, d=0.5):
    n = int(SR / f); buf = rng.uniform(-1, 1, n); outp = np.zeros(int(SR * d))
    for i in range(len(outp)): outp[i] = buf[i % n]; buf[i % n] = 0.5 * (buf[i % n] + buf[(i + 1) % n]) * 0.996
    return outp * env(d, 0.002, 6)
beat = 60 / 100 / 2
bass = [73.42, 73.42, 87.31, 73.42, 98.0, 87.31, 65.41, 69.3]   # D2 D2 F2 D2 G2 F2 C2 C#2
mel = [293.66, 0, 349.23, 0, 440.0, 392.0, 0, 349.23, 293.66, 0, 261.63, 0, 277.18, 0, 293.66, 0]
cache = {}
def pl(f, d=0.45):
    if (f, d) not in cache: cache[(f, d)] = pluck(f, d)
    return cache[(f, d)]
k = 0; t = 0.0
sneaky = [(0, T['h8'][1] + 0.4), (T['n6'][0], T['b1'][0]), (T['s3'][0], T['w1'][0]), (T['p1'][0], T['p3'][0])]
while t < END - 1.5:
    g = 1.0 if any(a <= t < b for a, b in sneaky) else 0.55
    add(pl(bass[(k // 2) % 8] * (1 if k % 2 == 0 else 2), 0.4), t, 0.5 * g, bed)
    m = mel[k % 16]
    if m and g > 0.9: add(pl(m, 0.3), t + 0.02, 0.22 * g, bed)
    t += beat; k += 1
fade = np.minimum(1, np.maximum(0, (END - 1.0 - np.arange(len(bed)) / SR) / 1.5)); bed *= fade
out = out / max(1e-6, np.abs(out).max()) * 0.8; bed = bed / max(1e-6, np.abs(bed).max()) * 0.8
sf.write('audio/sfx.wav', out.astype(np.float32), SR); sf.write('audio/music.wav', bed.astype(np.float32), SR)
print('sfx + music', round(len(out) / SR, 2), 's')
