"""Airplane Short SFX, all made in code (no samples, no music) → audio/sfx.wav (48 kHz mono). Times follow the voice timings.
Cabin hum runs under both cabin scenes; the drop (rumble + seat-belt chime + rattle) starts at t = 0 so the loop seam is seamless."""
import json, re, numpy as np, soundfile as sf
SR = 48000
T = json.load(open('audio/lines_timing.json'))
W = json.loads(re.search(r'window\.LL_WORDS=(\[.*?\]);', open('words.js').read(), re.S).group(1))
END = T['a10b'][1] + 0.04; T3 = T['a4'][0] - 0.06; T3E = T['a10'][0] - 0.1
out = np.zeros(int(SR * (END + 0.5))); rng = np.random.default_rng(11)
def at(line, word):
    for w in W:
        if w['line'] == line and re.sub(r'[^a-z0-9]', '', w['t'].lower()).startswith(word): return w['s']
    return T[line][0]
def t_(d): return np.arange(int(SR * d)) / SR
def add(sig, t, g=1.0):
    i = int(t * SR); j = min(len(out), i + len(sig))
    if 0 <= i < len(out): out[i:j] += sig[:j - i] * g
def lp(x, n): return np.convolve(x, np.ones(n) / n, 'same')
def env(d, a=0.002, dec=8.0): t = t_(d); return np.minimum(1, t / a) * np.exp(-t * dec)
def fade(x, a=0.2, b=0.3): n = len(x); t = np.arange(n) / SR; return x * np.minimum(1, t / a) * np.minimum(1, (n / SR - t) / b)
def cabin_hum(d): t = t_(d); return fade(lp(rng.standard_normal(len(t)), 60) * 3.0 + 0.15 * np.sin(2 * np.pi * 95 * t), 0.05, 0.05) * 0.18
def rumble(d):   # turbulence: low rumble with hard bumps
    t = t_(d); n = lp(rng.standard_normal(len(t)), 120) * 9
    bumps = 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3.1 * t) * np.sin(2 * np.pi * 1.7 * t + 1))
    return n * bumps * np.minimum(1, t / 0.03) * np.clip((d - t) / 0.9, 0, 1) * 0.55
def thud(f=70, d=0.35): t = t_(d); return (np.sin(2 * np.pi * f * t * (1 - 0.3 * t)) + 0.6 * lp(rng.standard_normal(len(t)), 10) * np.exp(-t * 30)) * env(d, 0.002, 10)
def chime(): t = t_(1.4); s = np.sin(2 * np.pi * 784 * t) * env(1.4, 0.004, 3.2); s2 = np.zeros_like(s); k = int(0.45 * SR); s2[k:] = np.sin(2 * np.pi * 622 * t[:len(t) - k]) * env(1.4, 0.004, 3.2)[:len(t) - k]; return (s + s2) * 0.22
def rattle(d=0.8): t = t_(d); n = rng.standard_normal(len(t)); n = n - lp(n, 5); return n * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 23 * t))) * np.exp(-t * 3) * 0.12
def slosh(): t = t_(0.4); return lp(rng.standard_normal(len(t)), 14) * np.sin(np.pi * t / 0.4) ** 2 * 0.9
def whoosh(d=0.45): t = t_(d); return lp(rng.standard_normal(len(t)), 30) * 5 * np.sin(np.pi * t / d) ** 2 * 0.5
def pop(): t = t_(0.08); return np.sin(2 * np.pi * (900 - 3000 * t) * t) * env(0.08, 0.001, 50) * 0.5
def air(d, k=1.0): t = t_(d); n = rng.standard_normal(len(t)); n = lp(n, 3) - lp(n, 40); return fade(n * (0.8 + 0.2 * np.sin(2 * np.pi * 0.5 * t)), 0.4, 0.4) * 0.16 * k
def sip(): t = t_(0.35); return lp(rng.standard_normal(len(t)), 8) * np.sin(np.pi * t / 0.35) ** 2 * 0.25
def boom(): return thud(55, 0.6) * 1.0
# --- the drop (t = 0)
add(cabin_hum(T3 + 0.1), 0.0); add(cabin_hum(END - T3E + 0.1), T3E)
add(rumble(2.7), 0.0, 1.0); add(thud(60, 0.5), 0.02, 1.1); add(thud(75, 0.4), 0.9, 0.7); add(thud(65, 0.4), 1.6, 0.5)
add(chime(), 0.3, 1.0); add(rattle(1.2), 0.1, 1.0); add(slosh(), 0.15, 0.8); add(slosh(), 1.45, 0.6)
add(boom(), at('a3b', '400'), 0.9)
add(whoosh(0.55), T3 - 0.45, 1.0)                                                  # into the window
# --- 3D
add(air(T3E - at('a5', 'racing') + 0.2, 1.0), at('a5', 'racing') - 0.1)
for w_ in [('a4b', 'tilted'), ('a4b', 'curved'), ('a5b', 'downward'), ('a6b', 'lift'), ('a7', 'pressure'), ('a9', 'built')]: add(pop(), at(*w_), 0.5)
add(whoosh(0.4), at('a6', 'pushes'), 0.6)
add(rumble(T['a8c'][1] - T['a8'][0] + 0.6) * 0.5, T['a8'][0], 0.7); add(thud(70, 0.4), at('a8c', 'drop'), 0.8)
add(whoosh(0.4), T3E - 0.3, 0.8)                                                   # back to the cabin
add(sip(), T['a10'][0] + 0.55, 1.0)
out = out[:int(SR * END)]
sf.write('audio/sfx.wav', (out / max(1e-6, np.abs(out).max()) * 0.8).astype(np.float32), SR); print('sfx', round(END, 2), 's')
