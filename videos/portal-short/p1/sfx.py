"""SFX for Portal Part 1 (all made in code). Times = P1 in scenes.js."""
import numpy as np, soundfile as sf
SR = 48000
P = dict(windIn=3.0, look=4.3, door=7.0, enter=8.6, room=9.6, reveal=10.2, step=14.2, reach=20.8, touch=22.2, yank=23.4, gone=24.1, space=24.5,
         bonk1=27.3, bonk2=29.6, crash=32.4, sit=34.2, lookUp=35.6, poke1=40.6, eq=41.0, stare=42.6, poke2=44.0, grin=45.6, part2=47.4, END=49.6)
out = np.zeros(int(SR * (P['END'] + 0.5))); rng = np.random.default_rng(11)
def t_(d): return np.arange(int(SR * d)) / SR
def env(d, a=0.002, dec=8.0): t = t_(d); return np.minimum(1, t / a) * np.exp(-t * dec)
def add(sig, t, g=1.0):
    i = max(0, int(t * SR)); j = min(len(out), i + len(sig)); out[i:j] += sig[:j - i] * g
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
def fade(d, a, b): t = t_(d); return np.clip(np.minimum(t / max(a, 1e-3), (d - t) / max(b, 1e-3)), 0, 1)
def thud(f=70, d=0.45): t = t_(d); return (np.sin(2 * np.pi * f * t) + 0.5 * rng.normal(0, 1, len(t)) * np.exp(-t * 40)) * env(d, 0.002, 7)
def pop(): t = t_(0.09); return np.sin(2 * np.pi * (700 + 2600 * t) * t) * env(0.09, 0.001, 40) * 0.6
def whoosh(d=0.4): n = rng.normal(0, 1, int(SR * d)); return lp(n, 40) * np.hanning(len(n)) * 0.7
def step(): return lp(rng.normal(0, 1, int(SR * 0.06)), 12) * env(0.06, 0.001, 60) * 0.5
def wind(d, k=60): n = rng.normal(0, 1, int(SR * d)); t = t_(d); return lp(n, k) * (0.6 + 0.4 * np.sin(t * 1.7) * np.sin(t * 0.6 + 1)) 
def hum(d, f0=55): t = t_(d); w = 1 + 0.03 * np.sin(2 * np.pi * 0.7 * t); return (np.sin(2 * np.pi * f0 * w * t) + 0.5 * np.sin(2 * np.pi * f0 * 2.01 * t) + 0.25 * np.sin(2 * np.pi * f0 * 3.03 * w * t)) * 0.4
def chime(f0=880): t = t_(1.2); return sum(np.sin(2 * np.pi * f0 * r * t) * np.exp(-t * (3 + i)) for i, r in enumerate([1, 1.5, 2, 3])) * 0.25
def bonk(): t = t_(0.35); return np.sin(2 * np.pi * (520 - 300 * t) * t) * env(0.35, 0.001, 9) * 0.8 + np.pad(thud(160, 0.2), (0, len(t) - int(SR * 0.2))) * 0.5
def creak(d=1.1): t = t_(d); return np.sin(2 * np.pi * (180 + 260 * t / d + 12 * np.sin(t * 60)) * t) * fade(d, 0.1, 0.1) * 0.25
# walk: footsteps (both) + distant weird hum + wind rising
for k in np.arange(0.15, P['door'], 0.43): add(step(), k, 0.6); add(step(), k + 0.21, 0.45)
add(hum(P['room'] - P['windIn'], 70) * fade(P['room'] - P['windIn'], 2.0, 0.2), P['windIn'], 0.35)
add(wind(P['room'] - P['windIn']) * fade(P['room'] - P['windIn'], 1.5, 0.3), P['windIn'], 0.9)
add(thud(60, 0.6), P['door'], 1.0); add(whoosh(0.5), P['door'] - 0.05, 0.8)   # door bangs open
# room: strong wind + loud portal hum, sneaky steps, finger zap, stretch creak, YANK
d = P['gone'] - P['room']; add(hum(d, 48) * fade(d, 0.3, 0.2), P['room'], 0.9); add(wind(d, 30) * fade(d, 0.3, 0.2), P['room'], 0.7)
add(whoosh(0.6), P['reveal'] - 0.2, 0.8)
for k in np.arange(P['step'], P['step'] + 1.4, 0.35): add(step(), k, 0.5)
for k in np.arange(20.4, P['reach'] + 0.8, 0.35): add(step(), k, 0.5)
t = t_(0.25); add(np.sin(2 * np.pi * 1800 * t * (1 + t)) * env(0.25, 0.002, 12) * 0.5, P['touch'])
add(creak(P['yank'] - P['touch']), P['touch'] + 0.05, 0.9)
add(whoosh(0.7), P['yank'] - 0.05, 1.2); add(pop(), P['gone'], 0.8)
# space: slow airy fall, two bonks, crash, dazed, look up
add(whoosh(1.2) * 0.6, P['space'], 0.7)
add(bonk(), P['bonk1'], 1.0); add(bonk(), P['bonk2'], 1.0)
add(thud(45, 0.9), P['crash'], 1.2); add(lp(rng.normal(0, 1, int(SR * 0.7)), 6) * env(0.7, 0.002, 5), P['crash'] + 0.01, 0.8)
for i in range(3): add(chime(1500 + 300 * i) * 0.4, P['sit'] + 0.25 * i, 0.35)   # dazed tweets
add(whoosh(1.0), P['lookUp'] + 0.3, 0.5); add(hum(1.6, 90) * fade(1.6, 0.3, 0.5), P['lookUp'] + 0.8, 0.4)
# discovery
add(pop(), P['poke1'], 0.7); add(chime(880), P['eq'], 1.0); add(whoosh(0.3), P['eq'] - 0.1, 0.4)
add(thud(120, 0.25), P['poke2'], 0.8); add(whoosh(0.5), P['poke2'], 0.9); add(chime(1320), P['poke2'] + 0.12, 0.9)
add(pop(), P['part2'], 0.8)
out = out / max(1e-6, np.abs(out).max()) * 0.8
sf.write('audio/sfx.wav', out.astype(np.float32), SR); print('sfx', round(len(out) / SR, 2))
