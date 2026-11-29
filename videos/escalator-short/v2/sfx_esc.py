"""Escalator Short SFX, all made in code (no samples, no music). Writes audio/sfx.wav (48 kHz mono).
Times come from the same voice timings as the animation (audio/lines_timing.json + words.js), so a re-voice re-times them.
Writes audio/sfx.wav (48 kHz mono)."""
import json, re, numpy as np, soundfile as sf
SR = 48000
T = json.load(open('audio/lines_timing.json'))
W = json.loads(re.search(r'window\.LL_WORDS=(\[.*?\]);', open('words.js').read(), re.S).group(1))
END = T['e10'][1] + 0.6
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

# ---------- the mall ride (2D) + x-ray
add(hum(T['e2'][0] + 0.3, 60, 1.0), 0.0, 1.0)
for k in range(int(T['e2'][0] / 0.8)): add(clack() * 0.35, 0.3 + k * 0.8, 0.5)          # steps passing the comb plate
add(whoosh(0.5), at('e2', 'steps') - 0.2, 0.8); add(ting(1800), at('e2', 'upside') - 0.05, 0.6)
add(slosh(), at('e2', 'upside'), 0.9); add(pop(), at('e2', 'down'), 0.5)
add(whoosh(0.6), T['e3'][0] - 0.6, 1.0)                                                    # dive into the cutaway
# ---------- 3D cutaway: machine hum, wheel ticks, gear clank, flip clunks
add(hum(T['e9'][0] - T['e3'][0], 48, 1.4), T['e3'][0] - 0.2, 1.0)
for k in range(8): add(metal_tick(2200 + 80 * k, 0.06), at('e3', 'wheels') + k * 0.09, 0.25)
for w_ in [('e3b', 'track'), ('e4', 'flat'), ('e5', 'floor')]: add(pop(), at(*w_), 0.45)
for k in range(10): add(clack() * 0.6, at('e6', 'gear') + k * 0.22, 0.45)                   # gear teeth
add(thud(70, 0.4, 1.0), at('e7', 'upside'), 0.7); add(thud(80, 0.35, 1.0), at('e8', 'flips'), 0.8); add(ting(2600), at('e8', 'next'), 0.4)
# ---------- payoff: the leap off the top + coffee on the head
tJ = at('e9', 'jumps') - 0.05
for k in range(3): add(clack() * 0.35, T['e9'][0] - 0.1 + k * 0.4, 0.5)
add(whoosh(0.6), tJ, 1.0); add(thud(65, 0.45, 1.3), tJ + 0.62, 1.0)                        # leap + superhero landing
add(whoosh(0.3), at('e9b', 'just'), 0.5); add(slosh(), at('e9b', 'case'), 1.0); add(thud(140, 0.15, 1.0), at('e9b', 'case'), 0.6)   # splat
add(hum(END - T['e9'][0], 60, 0.7), T['e9'][0] - 0.1, 1.0)
out = out / max(1e-6, np.abs(out).max()) * 0.8
sf.write('audio/sfx.wav', out.astype(np.float32), SR)
print('sfx', round(len(out) / SR, 2), 's')
