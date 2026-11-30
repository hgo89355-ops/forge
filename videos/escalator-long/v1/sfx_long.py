"""Escalator LONG SFX (made in code, no samples, no music). Based on the Short's SFX kit, all made in code (no samples, no music). Writes audio/sfx.wav (48 kHz mono).
Times come from the same voice timings as the animation (audio/lines_timing.json + words.js), so a re-voice re-times them.
Writes audio/sfx.wav (48 kHz mono)."""
import json, re, numpy as np, soundfile as sf
SR = 48000
T = json.load(open('audio/lines_timing.json'))
W = json.loads(re.search(r'window\.LL_WORDS=(\[.*?\]);', open('words.js').read(), re.S).group(1))
END = T['p1'][1] + 0.06 + 0.35   # held deadpan stare at the end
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

def hum(d, f=55, k=1.0):   # escalator motor/chain hum with a slow wobble
    t = t_(d); s = np.sin(2*np.pi*f*t) + 0.5*np.sin(2*np.pi*2*f*t) + 0.25*lp(rng.standard_normal(len(t)), 40)*4
    return s * (0.8 + 0.2*np.sin(2*np.pi*0.7*t)) * np.minimum(1, t/0.3) * np.minimum(1, (d - t)/0.3) * 0.12 * k
def slosh(): t = t_(0.35); n = lp(rng.standard_normal(len(t)), 12); return n * np.sin(np.pi*t/0.35)**2 * 0.6
def pant(d=1.2):
    out = np.zeros(int(SR*d))
    for k in range(int(d/0.32)):
        t = t_(0.24); n = lp(rng.standard_normal(len(t)), 6) * np.sin(np.pi*t/0.24)**2 * (0.35 if k % 2 else 0.25)
        i = int(k*0.32*SR); out[i:i+len(n)] += n[:len(out)-i]
    return out


SH = {}   # chapter starts (same as film.js SHOTS)
SH['machine'] = T['m1'][0] - 0.3; SH['tracks'] = T['t0'][0] - 0.25; SH['safety'] = T['g1'][0] - 0.25; SH['stand'] = T['s1'][0] - 0.25
SH['giants'] = T['r1'][0] - 0.25; SH['history'] = T['x1'][0] - 0.25; SH['payoff'] = T['p1'][0] - 0.3
def chime(f1=784, f2=622):
    t = t_(1.2); a = np.sin(2*np.pi*f1*t) * env(1.2, 0.004, 3.5); b = np.zeros_like(a); k = int(0.35*SR); b[k:] = (np.sin(2*np.pi*f2*t) * env(1.2, 0.004, 3.5))[:len(t)-k]; return (a + b) * 0.2
def alarm(d=0.9): t = t_(d); return np.sign(np.sin(2*np.pi*880*t)) * (np.sin(2*np.pi*4*t) > 0) * 0.12 * np.minimum(1, (d - t)/0.05)
def clink(): return ting(3200) * 0.8 + ting(4100) * 0.4
def footsteps(d, rate=2.2, k=1.0):
    o = np.zeros(int(SR*d))
    for i in range(int(d*rate)):
        s = step() * (0.6 + 0.4*rng.random()); j = int(i/rate*SR + rng.random()*0.05*SR); o[j:j+len(s)] += s[:max(0, len(o)-j)]
    return o * k
def wind(d): t = t_(d); n = lp(rng.standard_normal(len(t)), 60) * 6; return n * (0.6 + 0.4*np.sin(2*np.pi*0.3*t)) * np.minimum(1, t/0.5) * np.minimum(1, (d-t)/0.5) * 0.12
# ---------- mall (hook + payoff): hum + step clacks, the seam at END/0 is seamless (both run through it)
# owner 2026-11-29: ambient beds are distracting: no hum / crowd / wind / footsteps / step-clack loops; only short hits
_q = lambda d, *a, **k: np.zeros(int(SR * max(0.01, d)))
hum = crowd = wind = footsteps = _q
add(hum(SH['machine'] + 0.3, 60, 1.0), 0.0); add(hum(END - SH['payoff'] + 0.5, 60, 1.0), SH['payoff'])
# (cut: ambient clack loop) for k in range(int(SH['machine'] / 0.8)): add(clack() * 0.3, 0.3 + k * 0.8, 0.45)
# (cut: ambient clack loop) for k in range(int((END - SH['payoff']) / 0.8)): add(clack() * 0.3, SH['payoff'] + 0.2 + k * 0.8, 0.45)
add(whoosh(0.5), at('h1', 'upside') - 0.35, 0.8); add(ting(1800), at('h1', 'upside'), 0.5)
for w_ in ['where', 'why']: add(pop(), at('h2', w_), 0.5)
add(whoosh(0.7), T['h3'][0] + 0.2, 1.0)
add(whoosh(0.5), SH['payoff'] - 0.2, 0.8); add(ting(1800), T['p1'][0] + 0.3, 0.4)
# ---------- 3D chapters: machine hum under everything, chain clacks, pops on labels
add(hum(SH['stand'] - SH['machine'], 48, 1.4), SH['machine'])
# (cut: ambient clack loop) for k in range(int((SH['stand'] - SH['machine']) / 0.45)): add(clack() * 0.35, SH['machine'] + 0.2 + k * 0.45, 0.35)
for w_ in [('m1', 'truss'), ('m2', 'motor'), ('m3', 'gear'), ('m3', 'chain'), ('m5', 'upside'), ('m6', 'gear'), ('m7', 'half'), ('t2', 'wheels'), ('t3', 'track'), ('t4', 'flat'), ('t6', 'together'), ('t6', 'floor'), ('t6', 'comb'), ('g2', 'grooves'), ('g3', 'comb'), ('g5', 'brushes'), ('g6', 'yellow'), ('g7', 'handrail'), ('g8', 'slips')]:
    add(pop(), at(*w_), 0.45)
add(rewind(T['m6'][1] - T['m5'][0]), T['m5'][0], 0.5)                     # the fast lap
add(thud(70, 0.4, 1.0), at('m5', 'upside'), 0.6)
add(clack(), at('g4', 'jam') - 0.05, 0.9); add(alarm(1.1), at('g4', 'stops'), 0.9); add(thud(60, 0.5), at('g4', 'stops'), 0.8)
add(buzz(0.5, 90), at('g8', 'stops'), 0.6)
for s_ in ['tracks', 'safety', 'stand', 'giants', 'history']: add(whoosh(0.45), SH[s_] - 0.25, 0.8)
# ---------- stand or walk: station crowd + footsteps of the walkers
add(crowd(SH['giants'] - SH['stand'], 1.4), SH['stand']); add(footsteps(T['s4'][0] - SH['stand'], 2.4, 0.5), SH['stand']); add(footsteps(T['s8'][0] - T['s7'][0], 2.4, 0.5), T['s7'][0])
add(chime(), T['s3'][0] + 0.2, 0.8); add(ting(2200), at('s6', '30'), 0.7); add(stamp(), at('s8', 'every'), 0.6)
# ---------- giants: deep rumble going down, wind on the Hong Kong hill
add(hum(T['r4'][0] - SH['giants'], 40, 1.6), SH['giants']); add(whoosh(1.2), T['r2'][0] + 0.2, 0.6)
for w_ in [('r2', '126'), ('r2', '740'), ('r3', 'three'), ('r4', '800')]: add(pop(), at(*w_), 0.5)
add(wind(SH['history'] - T['r4'][0]), T['r4'][0] - 0.2)
# ---------- history: seaside crowd at Coney Island, store murmur + glass clink at Harrods, a ting for the prize
add(crowd(T['x7'][0] - SH['history'], 1.2), SH['history']); add(wood(1.0), T['x3'][0], 0.6)
for w_ in [('x8', 'scala'), ('x8', 'elevator')]: add(pop(), at(*w_), 0.5)
add(ting(2400), at('x9', 'first'), 0.6); add(ting(3000), at('x9', 'first') + 0.12, 0.4)
for l, w_ in [('m5', 'upside'), ('m7', 'half'), ('t1', 'why'), ('g4', 'stops'), ('g8', 'stops'), ('s1', 'wrong'), ('s6', '30'), ('r4', 'hong'), ('x1', 'scarier'), ('x4', '75')]: add(pop(), at(l, w_) - 0.08, 0.35)
out = out[:int(SR * END)]
sf.write('audio/sfx.wav', (out / max(1e-6, np.abs(out).max()) * 0.8).astype(np.float32), SR); print('sfx', round(END, 2), 's')
