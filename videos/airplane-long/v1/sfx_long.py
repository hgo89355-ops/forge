"""Airplane LONG SFX (made in code, no samples, no music). Uses the Short's SFX kit, all made in code (no samples, no music). Writes audio/sfx.wav (48 kHz mono).
Times come from the same voice timings as the animation (audio/lines_timing.json + words.js), so a re-voice re-times them.
Writes audio/sfx.wav (48 kHz mono)."""
import json, re, numpy as np, soundfile as sf
SR = 48000
T = json.load(open('audio/lines_timing.json'))
W = json.loads(re.search(r'window\.LL_WORDS=(\[.*?\]);', open('words.js').read(), re.S).group(1))
END = T['j6'][1] + 1.0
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


def wind(d, k=1.0): t = t_(d); n = lp(rng.standard_normal(len(t)), 60) * 6; return n * (0.6 + 0.4*np.sin(2*np.pi*0.3*t)) * np.minimum(1, t/0.4) * np.minimum(1, (d-t)/0.4) * 0.12 * k
def splashS(): t = t_(1.1); n = rng.standard_normal(len(t)); return (lp(n, 3) * np.exp(-t*4) * 0.8 + lp(n, 30) * 4 * np.exp(-t*2.5) * 0.3)
def flapS(): t = t_(0.14); return lp(rng.standard_normal(len(t)), 10) * np.sin(np.pi*t/0.14)**2 * 0.6
def waves(d): t = t_(d); n = lp(rng.standard_normal(len(t)), 80) * 8 * (0.5 + 0.5*np.sin(2*np.pi*0.35*t)); return n * np.minimum(1, t/0.5) * np.minimum(1, (d-t)/0.5) * 0.1
def jet(d): t = t_(d); n = lp(rng.standard_normal(len(t)), 25) * 4; return (n + 0.2*np.sin(2*np.pi*110*t)) * np.minimum(1, t/0.6) * np.minimum(1, (d-t)/0.6) * 0.12
def beep(d=0.9): t = t_(d); return np.sign(np.sin(2*np.pi*900*t)) * (np.sin(2*np.pi*7*t) > 0) * 0.1
def ending(): return ting(1600) * 0.6
S_ = lambda k: T[k][0]
# owner 2026-11-29: the wind / air / water / crowd / hum beds and flutter loops were distracting: keep ONLY short hits
# (thuds, splashes, stamps, pops, the stall beep, the ending ting) so nothing competes with the voice.
_quiet = lambda d, *a, **k: np.zeros(int(SR * max(0.01, d)))
wind = waves = crowd = hum = jet = _quiet
flapS = lambda: np.zeros(10)
# room: quiet night hum; tower: wind, flaps, fall + thud
add(hum(at('p1', 'built'), 50, 0.5), 0.0)
add(wind(S_('p3') - at('p1', 'built') + 0.3, 1.2), at('p1', 'built') - 0.1); add(thud(90, 0.4), S_('p2b') - 0.1, 1.0); add(metal_tick(1200, 0.12), at('p2b', 'leg'), 0.7)
for k in range(8): add(flapS(), S_('p2') + 0.15 + k * 0.1, 0.8)
add(whoosh(0.6), S_('p2') + 0.5, 1.0); add(thud(70, 0.5), S_('p2') + 1.3, 1.1)
# monk: wind on the tower, glide whoosh, landing thud + crack
add(wind(S_('p7') - S_('p4'), 1.0), S_('p4')); add(whoosh(1.2), S_('p5'), 0.8); add(thud(80, 0.4), S_('p6') - 0.1, 1.0); add(metal_tick(1400, 0.1), S_('p6'), 0.6)
# map + ship
add(waves(S_('t1') - at('p7', 'without') + 0.2), at('p7', 'without') - 0.1); add(stamp(), at('p7', 'weeks'), 0.4)
# inventors' table: murmur, paper, X-stamps
add(crowd(S_('t2') - S_('t1'), 0.6), S_('t1')); add(wood(0.4), S_('t2'), 0.6)
for k in range(10): add(flapS(), S_('t2') + 0.2 + k * 0.22, 0.6)
add(wind(S_('t3') - S_('t2b'), 1.2), S_('t2b')); add(whoosh(0.6), S_('t3') + 0.6, 0.8); add(thud(70, 0.6), at('t3', 'smashed'), 1.0); add(metal_tick(900, 0.2), at('t3', 'smashed') + 0.05, 0.8)
for w_ in [('t2', 'weak'), ('t2b', 'wind'), ('t3', 'smashed')]: add(stamp(), at(*w_) + 0.1, 0.5)

# Lilienthal: wind on the hill, the stall, the fall, the WHY sting
add(wind(S_('l1') - S_('g1'), 1.3), S_('g1')); add(pop(), S_('g3'), 0.5); add(pop(), at('g4', 'two'), 0.5)
add(whoosh(0.8), S_('g6') - 0.1, 1.0); add(thud(60, 0.6), S_('g7') - 0.2, 1.0); add(ting(900), S_('g8'), 0.5); add(pop(), S_('g8b'), 0.4)
# Langley: river, catapult twang, splashes, newspaper slam
add(waves(S_('w1') - S_('l1')), S_('l1')); add(stamp(), at('l1', 'fifty'), 0.7)
for t0 in (S_('l2') + 0.5, S_('l5') + 0.3): add(buzz(0.25, 220), t0, 0.6); add(whoosh(0.5), t0, 0.7)
add(splashS(), S_('l3') - 0.05, 1.0); add(splashS(), S_('l6') - 0.1, 1.0); add(stamp(), S_('l4') - 0.05, 0.8)
# Wrights: sand wind, engine putter, shop clinks, wind-tunnel fan

def putter(d): return np.zeros(int(SR * d))
def _putter_unused(d): t = t_(d); return np.sign(np.sin(2*np.pi*14*t)) * lp(rng.standard_normal(len(t)), 4) * 0.25 * np.minimum(1, (d-t)/0.3)
add(putter(S_('f1') - S_('w8')), S_('w8'), 0.5)
add(pop(), at('w4', 'lift'), 0.5); add(buzz(0.3, 110), at('w4', 'control'), 0.5)
add(hum(S_('w8') - S_('w7'), 90, 0.8), S_('w7')); add(ting(2000), at('w8', 'twelve'), 0.5); 
# 3D wing: airflow hiss, pops on labels, the stall rumble
def air(d, k=1.0): return np.zeros(int(SR * d))
def _air_unused(d, k=1.0): t = t_(d); n = rng.standard_normal(len(t)); n = lp(n, 3) - lp(n, 40); return n * np.minimum(1, t/0.4) * np.minimum(1, (d-t)/0.4) * 0.16 * k
add(air(S_('j1') - S_('f3'), 1.0), S_('f3') - 0.1)
for w_ in [('f2', 'angle'), ('f2', 'curved'), ('f3', 'downward'), ('f4', 'up'), ('f6', 'pressure'), ('f7', 'more')]: add(pop(), at(*w_), 0.45)
add(thud(55, 0.7), S_('f9') - 0.1, 0.9); add(buzz(0.6, 80), S_('f10'), 0.6)
# jet, cockpit warning, Moon, cabin
add(jet(S_('j2') - S_('j1') + 0.3), S_('j1') - 0.2); add(beep(1.2), at('j2', 'stall') - 0.2, 0.8)
add(ting(1400), S_('j4') + 0.3, 0.4)
add(hum(END - S_('j5') + 0.2, 95, 0.6), S_('j5') - 0.2); add(ending(), END - 0.9, 0.6)
out = out[:int(SR * END)]
sf.write('audio/sfx.wav', (out / max(1e-6, np.abs(out).max()) * 0.8).astype(np.float32), SR); print('sfx', round(END, 2), 's')
