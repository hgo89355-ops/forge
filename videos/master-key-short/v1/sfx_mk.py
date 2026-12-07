"""Master-key teaser SFX, all made in code (no music). Writes audio/sfx.wav.
Times come from the same voice timings as the animation (audio/lines_timing.json + words.js), so a re-voice re-times them.
Writes audio/sfx.wav (48 kHz mono)."""
import json, re, numpy as np, soundfile as sf
SR = 48000
T = json.load(open('audio/lines_timing.json'))
W = json.loads(re.search(r'window\.LL_WORDS=(\[.*?\]);', open('words.js').read(), re.S).group(1))
END = T['k9b'][1] + 0.15 + 1.6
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

def jingle():
    o = np.zeros(int(SR * 0.6))
    for k in range(7):
        s = metal_tick(3000 + 700 * (k % 3), 0.12) * (0.6 + 0.4 * rng.random()); i = int((0.04 + 0.07 * k) * SR); o[i:i + len(s)] += s[:len(o) - i]
    return o * 0.6
def creak(d=0.5):
    t = t_(d); f = 300 + 120 * np.sin(2*np.pi*3*t); s = np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)) * 0.2
    return lp(s, 6) * np.sin(np.pi*t/d) * 0.5
def drill(d=0.8):
    t = t_(d); s = np.sin(2*np.pi*(180 + 40*np.sin(2*np.pi*9*t))*t) + 0.3*lp(rng.standard_normal(len(t)), 3)
    return s * np.minimum(1, t/0.05) * np.minimum(1, (d-t)/0.05) * 0.18

# hallway
# owner 2026-12-07 hook: key turns → CLICK → doors burst open one after another (whoosh pans) → glint on the ring → doors slam
add(scrape(0.12), 0.0, 0.5); add(click_big(), 0.1, 1.0)
for i, h in enumerate([0.42, 0.8, 1.12, 1.45]):
    if i: add(click_big() * 0.8, h - 0.28, 0.7)
    add(creak(0.3), h, 0.5); add(knock(), h + 0.22, 0.9)
add(whoosh(0.5), 0.5, 0.7); add(whoosh(0.35), 1.58, 0.8); add(ting(2600), 1.68, 0.5)
for i in range(4): add(knock() * 0.9, 2.2 + i * 0.03, 0.8)
for w_ in ['k2', 'k2b', 'k2c']: add(click_big() * 0.7, T[w_][0] - 0.05, 0.7); add(creak(0.45), T[w_][0] + 0.12, 0.6)
add(pop(), at('k3', 'own'), 0.4); add(whoosh(0.6), T['k3b'][0] + 0.1, 1.0)
# 3D lock
for i in range(5): add(metal_tick(2600 + 120 * i, 0.08), at('k4', 'pins') + i * 0.08, 0.4)
add(scrape(0.8), T['k5'][0], 0.8); add(click_big(), at('k5', 'turns'), 1.0)
add(ting(1900), at('k6', 'tiny'), 0.6); add(pop(), at('k7', 'two'), 0.5); add(pop(), at('k7', 'keys'), 0.5)
add(click_big() * 0.8, T['k8'][0] + 0.25, 0.8); add(scrape(0.5), T['k8b'][0], 0.7); add(click_big(), at('k8b', 'other'), 1.0)
for i in range(20): add(pop(), at('k8b', 'every') + i * 0.05, 0.25)
# re-keying + locked out
add(drill(0.9), T['k9'][0] + 0.1, 0.8); add(drill(0.9), T['k9'][0] + 2.45, 0.8); add(clack(), T['k9'][0] + 1.0, 0.5)
for i in range(6): add(clack() * 0.7, T['k9b'][0] + i * 0.06, 0.6)
add(buzz(0.35, 140), T['k9b'][0] + 0.2, 0.5)

out = out / max(1e-6, np.abs(out).max()) * 0.8
sf.write('audio/sfx.wav', out.astype(np.float32), SR)
print('sfx', round(len(out) / SR, 2), 's')
