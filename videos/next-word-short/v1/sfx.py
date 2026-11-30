"""SFX for "How ChatGPT Picks the Next Word" (mixed at 0.3 under the voice; music added by mix_music.sh). Times come from words.js."""
import json, re, numpy as np, soundfile as sf
SR = 48000
src = open('words.js').read()
W = json.loads(re.search(r'window\.LL_WORDS=(\[.*?\]);', src, re.S).group(1)); T = json.loads(re.search(r'window\.LL_LINES=(\{.*?\});', src, re.S).group(1))
def at(line, pre):
    for w in W:
        if w['line'] == line and re.sub(r'[^a-z0-9]', '', w['t'].lower()).startswith(pre): return w['s']
    return T[line][0]
END = T['b7'][1] + 0.5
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
def scribble(d=0.9): n = rng.normal(0, 1, int(SR * d)); return n * (0.4 + 0.6 * np.abs(np.sin(t_(d) * 30))) * env(d, 0.01, 1.5) * 0.25
# b1: typing the question; the thought bubble pops up; the tiny guy types like mad
k = 0.1
while k < 1.4: add(click(), k, 0.4); k += 0.08 + rng.uniform(0, 0.04)
add(pop(), at('b1', 'tiny') - 0.15, 0.6)
k = at('b1', 'typing')
while k < at('b2', 'nobody'): add(click(3400), k, 0.3); k += 0.045 + rng.uniform(0, 0.02)
# b2: the bubble POPS; reply builds word by word
add(pop(), at('b2', 'nobody'), 1.0); add(thud(140, 0.2), at('b2', 'nobody'), 0.5)
add(whoosh(0.4), at('b2', 'every') - 0.15, 0.6)
for i in range(13): add(pop(), at('b2', 'every') + i * 2.1 / 13, 0.25)
# b3: inside; highlight sweep; candidate words pop in
add(whoosh(0.5), T['b3'][0] - 0.15, 0.8); add(whoosh(0.6), at('b3', 'reads'), 0.4)
for i in range(12): add(pop(), at('b3', 'scores') + i * 0.12, 0.35)
# b4: three bars rise
for w_ in ('mat', 'rug', 'moon'): add(whoosh(0.25), at('b4', w_) - 0.05, 0.5); add(thud(160 if w_ != 'moon' else 300, 0.2), at('b4', w_) + 0.25, 0.5)
# b5: wheel spins (ratchet ticks slowing), lands MAT → spins again → RUG
def spin(t0, d, g=0.5):
    k = 0.0
    while k < d: add(tick(), t0 + k, g); k += 0.03 + 0.17 * (k / d) ** 2
spin(at('b5', 'picks'), 0.8); add(ding(), at('b5', 'picks') + 0.8, 0.6)
spin(at('b5', 'but'), 0.85); add(buzz(0.2), at('b5', 'but') + 0.85, 0.5)
add(pop(), at('b5', 'thats'), 0.6); add(pop(), at('b5', 'thats') + 0.35, 0.6)
# b6: word flies in; loop; fast stream
add(whoosh(0.35), at('b6', 'adds') - 0.1, 0.6); add(thud(150, 0.2), at('b6', 'adds') + 0.3, 0.6)
k = at('b6', 'starts')
while k < T['b6'][1]: add(click(3000), k, 0.35); k += (1 / 18 if k > at('b6', 'dozens') - 0.1 else 1 / 3.5)
# b7: cut to under the desk; flashlight click
add(click(1800), T['b7'][0] + 0.05, 0.9); add(thud(60, 0.4), T['b7'][0], 0.6)
out = out / max(1e-6, np.abs(out).max()) * 0.8
sf.write('audio/sfx.wav', out.astype(np.float32), SR); print('sfx', round(len(out) / SR, 2), 's')
