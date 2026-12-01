"""SFX for "How AI Actually Works" (mixed at 0.3 under the voice; music added by mix_music.sh). Times come from words.js."""
import json, re, numpy as np, soundfile as sf
SR = 48000
src = open('words.js').read()
W = json.loads(re.search(r'window\.LL_WORDS=(\[.*?\]);', src, re.S).group(1)); T = json.loads(re.search(r'window\.LL_LINES=(\{.*?\});', src, re.S).group(1))
def at(line, pre):
    for w in W:
        if w['line'] == line and re.sub(r'[^a-z0-9]', '', w['t'].lower()).startswith(pre): return w['s']
    return T[line][0]
TP = T['a7'][1] + 0.04; END = TP + 0.65   # owner 2026-12-01: homework flash right after "...makes things up."
out = np.zeros(int(SR * (END + 0.5))); rng = np.random.default_rng(5)
def t_(d): return np.arange(int(SR * d)) / SR
def env(d, a=0.002, dec=8.0): t = t_(d); return np.minimum(1, t / a) * np.exp(-t * dec)
def add(sig, t, g=1.0):
    i = max(0, int(t * SR)); j = min(len(out), i + len(sig)); out[i:j] += sig[:j - i] * g
def click(f=2600): return np.sin(2 * np.pi * f * t_(0.03)) * env(0.03, 0.0005, 160) * 0.6 + rng.normal(0, 0.15, int(SR * 0.03)) * env(0.03, 0.0005, 200)
def thud(f=70, d=0.45): t = t_(d); return (np.sin(2 * np.pi * f * t) + 0.5 * rng.normal(0, 1, len(t)) * np.exp(-t * 40)) * env(d, 0.002, 7)
def pop(): t = t_(0.09); return np.sin(2 * np.pi * (700 + 2600 * t) * t) * env(0.09, 0.001, 40) * 0.6
def whoosh(d=0.4): n = rng.normal(0, 1, int(SR * d)); return np.convolve(n, np.ones(40) / 40, 'same') * np.hanning(len(n)) * 0.7
def ding(): t = t_(0.5); return (np.sin(2 * np.pi * 1320 * t) + 0.5 * np.sin(2 * np.pi * 1980 * t)) * env(0.5, 0.002, 6) * 0.4
def buzz(d=0.22): t = t_(d); return np.sign(np.sin(2 * np.pi * 150 * t)) * 0.3 * env(d, 0.004, 6)
def flick(): return whoosh(0.12) * 0.6
def tick(): return click(4200) * 0.45
# a1: typing, then the essay appears ("two seconds later")
k = at('a1', 'write') - 0.1
while k < at('a1', 'homework') + 0.4: add(click(), k, 0.45); k += 0.08 + rng.uniform(0, 0.04)
add(whoosh(0.3), at('a1', 'two') - 0.1, 0.5); add(ding(), at('a1', 'done'), 0.6)
add(whoosh(0.5), T['a2'][0] + 0.1, 0.6)                                    # zoom into the screen
add(whoosh(0.5), T['a3'][0] - 0.1, 0.8)                                    # inside the AI
for i in range(14): add(flick(), T['a3'][0] + 0.2 + i * 0.37, 0.5)          # pages flying in
add(pop(), at('a3', 'books'), 0.6); add(pop(), at('a3', 'websites'), 0.6); add(pop(), at('a3', 'everything'), 0.8)
# a4: fast rounds flick by, then hide + DOG ✗ MOON ✗ MAT ✓
k = at('a4', 'guessing')
while k < at('a4', 'hide') - 0.15: add(flick(), k, 0.6); add(tick(), k + 0.02, 0.6); k += 0.33
add(thud(120, 0.25), at('a4', 'hide'), 0.7)
add(pop(), at('a4', 'word'), 0.6); add(buzz(), at('a4', 'and') + 0.05, 0.6)
add(pop(), at('a4', 'and') + 0.1, 0.6); add(buzz(), T['a4'][1] - 0.35, 0.6)
add(pop(), T['a4'][1] - 0.3, 0.6); add(ding(), T['a4'][1] - 0.25, 0.7)
# a5: dials ratchet, WRONG buzzes, good → ding
add(whoosh(0.4), T['a5'][0] - 0.1, 0.6)
k = T['a5'][0]
while k < T['a5'][1]: add(tick(), k, 0.4); k += 0.09 + rng.uniform(0, 0.03)
k = T['a5'][0]
while k < at('a5', 'until'): add(buzz(0.15), k, 0.35); k += 1 / 1.1
add(ding(), T['a5'][1] - 0.2, 0.7)
# a6: back at the desk, each word pops
add(whoosh(0.4), T['a6'][0] - 0.1, 0.6)
for i in range(22): add(pop(), T['a6'][0] + i * 3.6 / 22, 0.25)
# a7: red pen scribble, the F slam on "cheese"
def scribble(d=0.9): n = rng.normal(0, 1, int(SR * d)); return n * (0.4 + 0.6 * np.abs(np.sin(t_(d) * 30))) * env(d, 0.01, 1.5) * 0.25
add(whoosh(0.25), TP - 0.08, 0.6); add(scribble(0.3), TP, 0.8)
add(thud(55, 0.6), TP + 0.18, 1.0); add(buzz(0.3), TP + 0.2, 0.5)
out = out / max(1e-6, np.abs(out).max()) * 0.8
sf.write('audio/sfx.wav', out.astype(np.float32), SR); print('sfx', round(len(out) / SR, 2), 's')
