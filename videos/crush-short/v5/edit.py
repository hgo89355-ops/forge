"""Edit list for the crush Short v5: shot order + lengths, voice lines placed on the timeline, sound, captions.  python edit.py [voice name] -> build/mix.wav, build/captions.ass, build/edl.json
Sound: class laugh (4 real-sounding recorded laughs layered into a crowd) -> muffled when he sees her; code-made heartbeat (loud, audible on phones); one thud; heart stops; room returns. No music."""
import os, sys, json, subprocess, wave, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); os.chdir(H); os.makedirs('build', exist_ok=True)
V = sys.argv[1] if len(sys.argv) > 1 else 'liam_soft'; SR = 48000; FPS = 24
SHOTS = [('s1', 36), ('s2', 48), ('s3', 36), ('s4a', 24), ('s4b', 24), ('s4c', 30), ('s5', 48), ('s6', 60), ('s7a', 28), ('s7b', 24), ('s8', 96), ('s9', 30), ('s10', 24)]
T = {}; t = 0
for k, n in SHOTS: T[k] = t / FPS; t += n
END = t / FPS
# voice lines: [words], start in the recording, end, where it goes on the timeline
W = json.load(open(f'voice/{V}.words.json')); L = json.load(open('voice/lines.json'))
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def lp(x, hz, order=2):      # low-pass in the frequency domain
    f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(np.fft.rfft(x) / np.sqrt(1 + (f / hz) ** (2 * order)), len(x))
N = int(SR * (END + 0.02)); v = load(f'voice/{V}.mp3'); voice = np.zeros(N); words = []; wi = 0
for l in L:
    ws = W[wi:wi + l['n']]; wi += l['n']; a, b = ws[0]['s'] - 0.05, ws[-1]['e'] + 0.12; at = T[l['shot']] + l['dt']
    nxt = W[wi]['s'] - 0.03 if wi < len(W) else 1e9; b = min(b, nxt); seg = v[int(max(0, a) * SR):int(b * SR)].copy(); k = int(0.015 * SR); seg[:k] *= np.linspace(0, 1, k); seg[-k:] *= np.linspace(1, 0, k)
    i = int(at * SR); m = min(len(seg), N - i); voice[i:i + m] += seg[:m]; words += [dict(t=w['t'], s=round(w['s'] - max(0, a) + at, 3), e=round(w['e'] - max(0, a) + at, 3)) for w in ws]
    if m < len(seg): print('WARNING voice runs past the end', l)
for x, y in zip(words, words[1:]):
    if y['s'] < x['e'] - 0.06: print('WARNING overlapping words', x, y)
# class laugh: each recording several times, other pitch/speed/offset
rng = np.random.default_rng(5); room = np.zeros(N + SR * 10)
for p in ('m1', 'm2', 'f1', 'f2'):
    a = load(f'voice/laughs/{p}.mp3'); a /= np.abs(a).max()
    for r in rng.uniform(0.90, 1.14, 4):
        c = np.interp(np.arange(0, len(a) - 1, r), np.arange(len(a)), a); g = rng.uniform(0.25, 0.6); i0 = int(rng.uniform(0, 2.5) * SR); s = 0
        c = np.roll(c, -i0)          # already mid-laugh at frame 0
        while s < N: m = min(len(c), len(room) - s); room[s:s + m] += c[:m] * g; s += len(c) - int(0.4 * SR)
for d, g in ((0.031, .35), (0.047, .28), (0.071, .2), (0.103, .12)): i = int(d * SR); room[i:] += room[:-i] * g          # classroom echo
room = room[:N] / np.abs(room[:N]).max(); dull = lp(room, 420); dull /= np.abs(dull).max()
tt = np.arange(N) / SR
def env(pts): return np.interp(tt, [p[0] for p in pts], [p[1] for p in pts])
snap = T['s1'] + 0.60; drop = T['s6'] + 0.04; back = T['s8'] + 1.6
clear = env([(0, .62), (snap - .05, .62), (snap + .35, 0), (back, 0), (back + 2.6, .20), (END, .24)])
muf = env([(0, 0), (snap, 0), (snap + .35, .34), (T['s5'], .30), (T['s6'], .20), (drop, .16), (back, .10), (back + 2, 0), (END, 0)])
# heartbeat: starts when he sees her, gets faster, stops at the thud
def thump(f0, dur=0.22):
    x = np.arange(int(SR * dur)) / SR; ph = 2 * np.pi * np.cumsum(f0 * (1 + 0.8 * np.exp(-x * 25))) / SR; e = (1 - np.exp(-x * 500)) * np.exp(-x * 16)
    return np.tanh(2.2 * (np.sin(ph) + .8 * np.sin(2 * ph) + .6 * np.sin(3 * ph) + .35 * np.sin(4 * ph)) * e)
heart = np.zeros(N + SR); s = snap + 0.25
while s < drop - 0.45:
    k = (s - snap) / (drop - snap); g = 0.55 + 0.35 * k
    for dt, f, a in ((0, 95, 1.0), (0.22, 80, .75)): h = thump(f) * a * g; i = int((s + dt) * SR); heart[i:i + len(h)] += h
    s += 60 / (68 + 44 * k)
x = np.arange(int(0.9 * SR)) / SR; th = np.tanh(2.5 * np.sin(2 * np.pi * np.cumsum(46 + 90 * np.exp(-x / .04)) / SR) * np.exp(-x / .20)) + 0.5 * np.sin(2 * np.pi * 150 * x) * np.exp(-x / .06)
i = int(drop * SR); heart[i:i + len(th)] += th * 0.95; heart = heart[:N]
voice = voice / np.abs(voice).max(); duck = np.interp(tt, np.concatenate([[w['s'] - .12, w['s'], w['e'], w['e'] + .12] for w in words]) if 0 else [0, 1], [1, 1])
speaking = np.zeros(N)
for w in words: speaking[int(max(0, w['s'] - .1) * SR):int((w['e'] + .15) * SR)] = 1
speaking = lp(speaking, 6, 1); mix = voice * 0.92 + room * clear * (1 - 0.78 * speaking) + dull * muf * (1 - 0.45 * speaking) + heart * 0.62 * (1 - 0.30 * speaking)
np.clip(mix / max(1, np.abs(mix).max()) * 0.95, -1, 1).astype(np.float32).tofile('build/mix.f32')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', 'build/mix.f32', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'build/mix.wav'], check=True); os.remove('build/mix.f32')
# captions: small, readable, 1-4 words, low on the screen but above YouTube's buttons
def ts(t): return f'0:{int(t // 60):02d}:{t % 60:05.2f}'
out = ['[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n'
       'Style: Cap,Inter Display ExtraBold,66,&H00FFFFFF,&H00FFFFFF,&H00101010,&H78000000,0,0,0,0,100,100,0,0,1,5,2,2,120,120,520,1\nStyle: Hook,Inter Display Black,84,&H00FFFFFF,&H00FFFFFF,&H00101010,&H78000000,0,0,0,0,100,100,0,0,1,7,3,8,60,60,250,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n',
       f'Dialogue: 0,{ts(0)},{ts(T["s2"])},Hook,,0,0,0,,THE CRUSH TEST\n']
ch = []; cur = []
for w in words:
    cur.append(w)
    if w['t'][-1] in '.,…' or len(cur) == 4: ch.append(cur); cur = []
if cur: ch.append(cur)
fixed = []
for c in ch:       # no lonely one-word leftovers in the middle of a phrase
    if fixed and len(c) == 1 and fixed[-1][-1]['t'][-1] not in '.,…': c = [fixed[-1].pop()] + c
    fixed.append(c)
for i, c in enumerate(fixed):
    e = min(c[-1]['e'] + 0.45, fixed[i + 1][0]['s'] if i + 1 < len(fixed) else END); out.append(f"Dialogue: 0,{ts(c[0]['s'])},{ts(e)},Cap,,0,0,0,,{{\\fad(60,0)}}{' '.join(w['t'] for w in c)}\n")
open('build/captions.ass', 'w').write(''.join(out)); json.dump(dict(shots=SHOTS, start=T, end=END, fps=FPS, thud=drop), open('build/edl.json', 'w'))
print('length', round(END, 2), 's; thud at', round(drop, 2)); [print(f"{c[0]['s']:.2f}", ' '.join(w['t'] for w in c)) for c in fixed]
