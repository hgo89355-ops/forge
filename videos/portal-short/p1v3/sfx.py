"""SFX for Portal Part 1 v3 (owner: NO music; storm, lightning, weird house sounds, comedic 'whoa' slide, 3D world). Times = P in scenes.js."""
import json, re, numpy as np, soundfile as sf, os
SR = 48000
_src = re.search(r'const P = (\{.*?\});', open('scenes.js').read(), re.S).group(1)
P = {}
for k, v in re.findall(r'(\w+): (\[[^\]]*\]|[0-9.]+)', _src): P[k] = json.loads(v)
out = np.zeros(int(SR * (P['END'] + 0.5))); rng = np.random.default_rng(7)
def t_(d): return np.arange(int(SR * d)) / SR
def env(d, a=0.002, dec=8.0): t = t_(d); return np.minimum(1, t / a) * np.exp(-t * dec)
def add(sig, t, g=1.0):
    i = max(0, int(t * SR)); j = min(len(out), i + len(sig)); out[i:j] += sig[:j - i] * g
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
def fade(d, a, b): t = t_(d); return np.clip(np.minimum(t / max(a, 1e-3), (d - t) / max(b, 1e-3)), 0, 1)
def noise(d): return rng.normal(0, 1, int(SR * d))
def thud(f=70, d=0.45): t = t_(d); return (np.sin(2 * np.pi * f * t) + 0.5 * noise(d) * np.exp(-t * 40)) * env(d, 0.002, 7)
def thunder(d=2.4):   # sharp crack + long rumble
    t = t_(d); crack = noise(d) * np.exp(-t * 18); rumble = lp(noise(d), 300) * 8 * (0.5 + 0.5 * np.sin(t * 9) ** 2) * np.exp(-t * 1.3)
    return crack * 0.9 + rumble
def rainbed(d): return lp(noise(d), 3) * 0.25 + lp(noise(d), 40) * 0.6
def wind(d, k=60): t = t_(d); return lp(noise(d), k) * (0.6 + 0.4 * np.sin(t * 1.7) * np.sin(t * 0.6 + 1))
def warble(d, f0=110):   # the weird portal sound from the house: detuned, wobbling, rising and falling
    t = t_(d); w = 1 + 0.08 * np.sin(2 * np.pi * 0.9 * t) + 0.03 * np.sin(2 * np.pi * 7 * t)
    return (np.sin(2 * np.pi * f0 * w * t) + 0.6 * np.sin(2 * np.pi * f0 * 1.51 * w * t) + 0.3 * np.sin(2 * np.pi * f0 * 2.97 * t)) * 0.35
def step(): return lp(noise(0.06), 12) * env(0.06, 0.001, 60) * 0.5
def splash(): return lp(noise(0.12), 4) * env(0.12, 0.001, 30) * 0.4
def slide(d, f0, f1):   # cartoon slide whistle ("whoa")
    t = t_(d); f = f0 + (f1 - f0) * (t / d) ** 1.3; ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.2 * np.sin(2 * ph)) * (1 + 0.15 * np.sin(2 * np.pi * 6 * t)) * fade(d, 0.03, 0.1) * 0.35
def pop(): t = t_(0.09); return np.sin(2 * np.pi * (700 + 2600 * t) * t) * env(0.09, 0.001, 40) * 0.6
def whoosh(d=0.4): n = noise(d); return lp(n, 40) * np.hanning(len(n)) * 0.7
def bonk(): t = t_(0.35); return np.sin(2 * np.pi * (520 - 300 * t) * t) * env(0.35, 0.001, 9) * 0.8
def chime(f0=880): t = t_(1.2); return sum(np.sin(2 * np.pi * f0 * r * t) * np.exp(-t * (3 + i)) for i, r in enumerate([1, 1.5, 2, 3])) * 0.25
# storm (outside): rain + wind + thunder; frame 1 already loud
d = P['slam']; add(rainbed(d) * fade(d, 0.01, 0.15), 0, 0.9); add(wind(d) * fade(d, 0.01, 0.15), 0, 0.8)
add(thunder(), 0.0, 0.8); add(thunder(2.8), P['bolt1'] - 0.03, 1.4); add(thud(40, 0.8), P['bolt1'], 1.2); add(thunder(2.2), P['bolt2'] - 0.03, 1.0)
for k in np.arange(0.05, P['porch'], 0.27): add(splash(), k, 0.8); add(splash(), k + 0.13, 0.6)   # running in puddles
add(warble(P['slam'] - P['wide'] + 0.3, 95) * fade(P['slam'] - P['wide'] + 0.3, 1.0, 0.2), P['wide'], 0.6)   # weird sounds from the house
for k in np.arange(P['porch'], P['push'], 0.11): add(thud(160, 0.05), k, 0.25)   # door rattling
add(thud(55, 0.6), P['slam'], 1.0)   # door slams shut behind them
# room: muffled storm + portal hum (warble), sneaky steps, the WHOA slide, snap, Gus thud
d = P['dive'] - P['room']; add(lp(rainbed(d), 30) * fade(d, 0.2, 0.3), P['room'], 0.35); add(warble(d, 70) * fade(d, 0.4, 0.3), P['room'], 0.8)
for k in np.arange(P['step'], P['step'] + 1.2, 0.35): add(step(), k, 0.5)
add(pop(), P['grab'], 0.4)
add(slide(0.5, 500, 1100), P['touch'] - 0.05, 0.9)                     # finger in: rising "whoa?"
add(slide(P['snap'] - P['suck'], 1100, 260), P['suck'], 1.0)           # hand sucked: long falling "whoaaaa"
add(lp(noise(P['snap'] - P['suck']), 20) * fade(P['snap'] - P['suck'], 0.3, 0.05), P['suck'], 0.5)
add(pop(), P['snap'], 1.0); add(thud(90, 0.5), P['fallBack'] + 0.2, 0.9)
add(whoosh(1.4), P['dive'], 1.0)
# 3D world: airy silence + debris, bonks, crash, discovery
add(whoosh(1.0) * 0.5, P['D3'], 0.6)
add(bonk(), P['bonk1'], 1.0); add(bonk(), P['bonk2'], 1.0)
add(thud(45, 0.9), P['crash'], 1.3); add(lp(noise(0.7), 6) * env(0.7, 0.002, 5), P['crash'] + 0.01, 0.8)
add(warble(1.6, 120) * fade(1.6, 0.3, 0.5), P['lookUp'] + 0.6, 0.35)
add(pop(), P['press1'], 0.6); add(chime(880), P['eq'], 1.0)
add(thud(120, 0.25), P['press2'], 0.8); add(whoosh(0.5), P['press2'], 0.8); add(chime(1320), P['press2'] + 0.1, 0.8)
add(pop(), P['part2'], 0.8)
# optional real "whoa" voice (owner): if videos/portal-short/voices/whoa.wav exists, lay it on the suck
wv = '../voices/whoa.wav'
if os.path.exists(wv):
    v, sr = sf.read(wv, dtype='float32'); v = v.mean(1) if v.ndim > 1 else v
    v = np.interp(np.arange(0, len(v), sr / SR), np.arange(len(v)), v); add(v / max(1e-6, np.abs(v).max()), P['suck'], 0.9)
out = out / max(1e-6, np.abs(out).max()) * 0.8
sf.write('audio/sfx.wav', out.astype(np.float32), SR); print('sfx', round(len(out) / SR, 2))
