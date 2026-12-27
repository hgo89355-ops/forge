"""Edit list for the crush Short v5: shot order + lengths, voice lines placed on the timeline, sound, captions.  python edit.py [voice name] -> build/mix.wav, build/captions.ass, build/edl.json
Sound: recorded class laughter at natural pitch, a soft recorded heartbeat only while he looks at her, quiet room. No music, no synthetic tones (they beep on phones)."""
import os, sys, json, subprocess, wave, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); os.chdir(H); os.makedirs('build', exist_ok=True)
V = sys.argv[1] if len(sys.argv) > 1 else 'liam_soft'; SR = 48000; FPS = 24
SHOTS = [('s1', 48), ('s2', 40), ('s3', 36), ('s4', 82), ('s5', 44), ('s6', 56), ('s7', 22), ('s8', 50), ('s9', 40)]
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
    if 'end' in l: b = l['end']; ws = ws[:-1] + [dict(ws[-1], e=min(ws[-1]['e'], b))]      # the word list says a word lasts longer than it sounds
    nxt = W[wi]['s'] - 0.03 if wi < len(W) else 1e9; b = min(b, nxt); seg = v[int(max(0, a) * SR):int(b * SR)].copy(); k = int(0.015 * SR); seg[:k] *= np.linspace(0, 1, k); seg[-k:] *= np.linspace(1, 0, k)
    i = int(at * SR); m = min(len(seg), N - i); voice[i:i + m] += seg[:m]; words += [dict(t=w['t'], s=round(w['s'] - max(0, a) + at, 3), e=round(w['e'] - max(0, a) + at, 3)) for w in ws]
    if m < len(seg): print('WARNING voice runs past the end', l)
for x, y in zip(words, words[1:]):
    if y['s'] < x['e'] - 0.06: print('WARNING overlapping words', x, y)
# class laugh: real crowd laughter at natural pitch (owner 2026-12-25: slowed / muffled laughs sounded demonic, so never pitch down)
rng = np.random.default_rng(5); room = np.zeros(N + SR * 12)
def lay(a, at, g):
    i = int(at * SR); room[i:i + len(a)] += a[:len(room) - i] * g
def norm(a): return a / np.abs(a).max()
def natural(p): return norm(load(p))
c3, c4 = natural('voice/sfx/crowd3.wav')[int(0.25 * SR):], natural('voice/sfx/crowd4.wav')[int(0.12 * SR):]      # two real crowds only; single voices sounded weird
for at in (0.0, 2.3, T['s4'] - 0.1, T['s4'] + 1.9): lay(c3, at, 0.75); lay(c4, at + 0.18, 0.85)
for d, g in ((0.031, .22), (0.047, .16)): i = int(d * SR); room[i:] += room[:-i] * g
room = norm(room[:N])
hum = norm(lp(load('voice/sfx/murmur.wav')[:int(8.4 * SR)], 3000)); hum = np.tile(hum, 4)[:N]          # quiet empty-room air
tt = np.arange(N) / SR
def env(pts): return np.interp(tt, [p[0] for p in pts], [p[1] for p in pts])
look = T['s6'] + 33 / FPS          # the moment she turns to Leo
clear = env([(0, .62), (T['s2'] - .1, .50), (T['s2'] + .3, .26), (T['s3'] + .8, .10), (T['s4'], .28), (T['s4'] + 2.2, .50), (T['s5'] + .2, .28), (T['s5'] + .9, 0), (END, 0)])
# heartbeat, only while he looks at her; stops when she turns to Leo. Owner 2026-12-26: "the heartbeat is bad": version 2 played one knock twice.
# Now a real recorded heart (Epidemic Sound "Human, Heartbeat", through the owner's Higgsfield plan): every beat is one whole "lub-dub" from the recording, a different one each time.
# The recording is licensed per video and must not be shared as a file (public repo), so it is not in git: HEART=<file> points at it. Phones cannot play its deep part, so warm() adds overtones.
def warm(x, drive=3.0, top=460):
    x = norm(x); y = np.tanh(drive * (x + .18)) - np.tanh(drive * .18); y = y - lp(y, 25); y = lp(y, top, 2); y = norm(y); return norm(norm(x) * .5 + y + 7.0 * (y - lp(y, 150, 3)))
hr = load(os.environ.get('HEART', 'voice/sfx/heart_human.wav')); wr = warm(hr); BEATS = []
for k in range(7):
    i = int((1.26 + 1.226 * k) * SR); i += int(np.argmax(np.abs(hr[i - int(.06 * SR):i + int(.12 * SR)]))) - int(.06 * SR) - int(.045 * SR); s = wr[i:i + int(.66 * SR)].copy(); f = int(.012 * SR); s[:f] *= np.linspace(0, 1, f) ** 2; r = int(.12 * SR); s[-r:] *= np.linspace(1, 0, r); BEATS.append(norm(s))
heart = np.zeros(N + SR); nb = 0
def beat(at, g):
    global nb
    x = BEATS[nb % len(BEATS)]; nb += 1; i = max(0, int((at - .045) * SR)); heart[i:i + len(x)] += x * g
t = T['s2'] + 0.1
while t < T['s4'] - .3: beat(t, .75); t += .92
t = T['s5'] + 0.35
while t < look - .45: beat(t, .85); t += .84
for f_, g_ in ((2, .65), (24, .85)): beat(T['s9'] + f_ / FPS, g_)      # his heart at the end: quiet, then loud and quicker once she looks at him
heart = heart[:N]; drop = look
# real air whooshes under the two camera whips
air = np.zeros(N + SR * 2); sw = norm(load('voice/sfx/swish.wav')); lowair = norm(load('voice/sfx/lowair.wav'))
for c, g in ((T['s2'], .8), (T['s6'] + 34 / FPS, .7)):
    for a, k in ((sw, 1.0), (lowair, .6)): i = max(0, int(c * SR) - int(np.abs(a).argmax())); air[i:i + len(a)] += a[:len(air) - i] * g * k
air = air[:N]
voice = voice / np.abs(voice).max(); duck = np.interp(tt, np.concatenate([[w['s'] - .12, w['s'], w['e'], w['e'] + .12] for w in words]) if 0 else [0, 1], [1, 1])
speaking = np.zeros(N)
for w in words: speaking[int(max(0, w['s'] - .1) * SR):int((w['e'] + .15) * SR)] = 1
speaking = lp(speaking, 6, 1); mix = voice * 0.92 + room * clear * (1 - 0.62 * speaking) + hum * 0.016 + heart * 1.05 * (1 - 0.25 * speaking) + air * 0.20
np.clip(mix / max(1, np.abs(mix).max()) * 0.95, -1, 1).astype(np.float32).tofile('build/mix.f32')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', 'build/mix.f32', '-af', 'acompressor=threshold=-22dB:ratio=3:attack=8:release=160:makeup=4,alimiter=limit=0.84:level=false,loudnorm=I=-11.5:TP=-1.2:LRA=4', '-ar', '48000', 'build/mix.wav'], check=True); os.remove('build/mix.f32')
# captions: small, readable, 1-4 words, low on the screen but above YouTube's buttons
def ts(t): return f'0:{int(t // 60):02d}:{t % 60:05.2f}'
out = ['[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n'
       'Style: Cap,Inter Display ExtraBold,86,&H00FFFFFF,&H00FFFFFF,&H00101010,&H78000000,0,0,0,0,100,100,0,0,1,5,2,2,120,120,520,1\nStyle: Hook,Inter Display Black,92,&H00FFFFFF,&H00FFFFFF,&H00101010,&H78000000,0,0,0,0,100,100,0,0,1,9,3,8,30,30,165,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n',
       f'Dialogue: 0,{ts(0)},{ts(T["s3"])},Hook,,0,0,0,,HOW TO SPOT A {{\\c&H28D2FF&}}CRUSH\n']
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

def band(x, a, b): X = lp(x, 6000) - lp(x, 180, 4); return 10 * np.log10(np.mean(X[int(a * SR):int(b * SR)] ** 2) + 1e-12)
for nm, a, b in (('s2-s3', T['s2'], T['s4'] - .3), ('s5-s6', T['s5'] + .35, look - .45), ('s9', T['s9'], END)): print(nm, 'what a phone can play (dB): heart %.1f voice %.1f laughs %.1f air %.1f' % tuple(band(x, a, b) for x in (heart * 1.05 * (1 - .25 * speaking), voice * .92, room * clear * (1 - .62 * speaking), air * .2)))
