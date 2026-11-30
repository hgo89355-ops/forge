"""SFX for the AI IQ Short (owner: SFX only, no music; mixed at 0.3). Times come from words.js, so a re-voice re-times them."""
import json, re, numpy as np, soundfile as sf
SR = 48000
src = open('words.js').read()
W = json.loads(re.search(r'window\.LL_WORDS=(\[.*?\]);', src, re.S).group(1)); T = json.loads(re.search(r'window\.LL_LINES=(\{.*?\});', src, re.S).group(1))
def at(line, pre):
    for w in W:
        if w['line'] == line and re.sub(r'[^a-z0-9]', '', w['t'].lower()).startswith(pre): return w['s']
    return T[line][0]
T_TEST = T['q10'][1] + 0.02; T_12 = T_TEST + 0.9; T_PUNCH = T_12 + 0.6; END = T_PUNCH + 1.0
out = np.zeros(int(SR * (END + 0.5))); rng = np.random.default_rng(3)
def t_(d): return np.arange(int(SR * d)) / SR
def env(d, a=0.002, dec=8.0): t = t_(d); return np.minimum(1, t / a) * np.exp(-t * dec)
def add(sig, t, g=1.0):
    i = int(t * SR); j = min(len(out), i + len(sig)); out[i:j] += sig[:j - i] * g
def click(f=2600): return np.sin(2 * np.pi * f * t_(0.03)) * env(0.03, 0.0005, 160) * 0.6 + rng.normal(0, 0.15, int(SR * 0.03)) * env(0.03, 0.0005, 200)
def thud(f=70, d=0.45): t = t_(d); return (np.sin(2 * np.pi * f * t) + 0.5 * rng.normal(0, 1, len(t)) * np.exp(-t * 40)) * env(d, 0.002, 7)
def pop(): t = t_(0.09); return np.sin(2 * np.pi * (700 + 2600 * t) * t) * env(0.09, 0.001, 40) * 0.6
def whoosh(d=0.4): n = rng.normal(0, 1, int(SR * d)); k = np.hanning(len(n)); return np.convolve(n, np.ones(40) / 40, 'same') * k * 0.7
def tear(d=0.5): n = rng.normal(0, 1, int(SR * d)); return n * (0.5 + 0.5 * np.abs(np.sin(t_(d) * 90))) * env(d, 0.01, 3) * 0.5
def slide_down(d=0.8): t = t_(d); return np.sin(2 * np.pi * (520 - 300 * t / d) * t) * env(d, 0.01, 2.5) * 0.4
def tick(): return click(4200) * 0.5
AIS = [('q2', 'grok', 'q3', '142'), ('q4', 'chatgpt', 'q4', '144'), ('q5', 'gemini', 'q5', '145'), ('q6', 'claude', 'q6', '148')]
for i in range(4): add(pop(), 0.9 + i * 0.25, 0.5)                       # the logos bounce on frame 1
add(whoosh(0.35), T['q2'][0] - 0.05, 0.6)                                  # sits down
AIS2 = [('q8b', 'grok', 'q8b', '125'), ('q8b', 'chatgpt', 'q8b', '131'), ('q8b', 'gemini', 'q8b', '130'), ('q8b', 'claude', 'q8b', '128')]
for la, ka, lb, kb in AIS2: add(pop(), at(la, ka) - 0.1, 0.5); add(slide_down(0.5), at(lb, kb), 0.6)
for la, ka, lb, kb in AIS:
    t0, t1 = at(la, ka) - 0.15, at(lb, kb)
    add(pop(), t0, 0.7)
    k = t0 + 0.2
    while k < t1 - 0.1: add(click(), k, 0.55); k += 0.11 + rng.uniform(0, 0.05)
    add(thud(), t1 - 0.02, 1.0)
add(whoosh(0.5), at('q7', 'and') - 0.15, 0.8)                             # into the internet
add(whoosh(0.3), at('q7', 'answers') - 0.6, 0.5); add(thud(110, 0.25), at('q7', 'answers'), 0.8)
add(tear(), at('q8', 'brand') - 0.05, 0.9)
add(slide_down(), at('q8', 'every') + 0.1, 0.8)
pass
# ending (owner 2026-11-30, v5): short — frantic clicks → thud + short buzzer as 12 IQ lands → cut
k = T_TEST
while k < T_12 - 0.05: add(click(3000), k, 0.5); k += 0.07 + rng.uniform(0, 0.03)
def buzzer(d=0.3): t = t_(d); return np.sign(np.sin(2 * np.pi * 140 * t)) * 0.35 * env(d, 0.005, 5)
add(thud(60, 0.5), T_12, 1.0); add(buzzer(), T_12 + 0.03, 0.6)
def crack(d=0.6): n = rng.normal(0, 1, int(SR * d)); t = t_(d); return n * np.exp(-t * 9) * (0.6 + 0.4 * (np.sin(t * 700) > 0))
add(thud(48, 0.7), T_PUNCH, 1.0); add(crack(), T_PUNCH + 0.01, 0.9); add(tear(0.4), T_PUNCH + 0.05, 0.5)   # the desk smash
# whooshes on every scene cut (other chat's research: whooshes on cuts + quiet music bed)
add(whoosh(0.35), T['q8'][0] - 0.2, 0.6); add(whoosh(0.3), T['q10'][0] - 0.15, 0.5)
out = out / max(1e-6, np.abs(out).max()) * 0.8
sf.write('audio/sfx.wav', out.astype(np.float32), SR); print('sfx', round(len(out) / SR, 2), 's')
