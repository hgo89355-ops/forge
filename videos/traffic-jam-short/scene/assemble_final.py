"""FINAL, 1080x1920. Frames: F30 (one exact picture per 1/30 s, from full.py + final_times.json). python assemble_final.py times writes that list.
Version 4 (Alex voice, v9 audio). Version 3: ONE continuous voice take; the pictures follow it (smooth time map), scenes sweep into each other instead of hard cuts.
python assemble_v4.py OUT.mp4 [plan]   'plan' only prints the time map. Uses the frames in /home/user/w/out/j (24 per scene second); nearest frame, 60 per second out."""
import sys, os, json, subprocess, re
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from sign import led, place
outp = sys.argv[1]; D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, '..', 'audio'); W = json.load(open(A + '/alex_v11_words.json')); J = '/home/user/w/out/j'; SR = 44100; RED = (255, 74, 54); fps = 60
w = lambda i: W[i-1][1]; END = W[-1][2] + .2
# scenes: (first new second, [(new second, scene second)...]); scene seconds are the times in full.py; cuts come a touch BEFORE the sentence
c = [0, w(11)-.10, w(30)-.10, w(64)-.05, w(87)-.12, w(97)-.12, w(125)-.10, w(137)-.10, w(147)-.05, END]
SC = [[(0, 0), (c[1], min(c[1], 3.46))],      # opening N: real seconds, 30 per second
      [(c[1], 4.09), (w(18), 5.24), (w(23)+.12, 6.25), (c[2], 8.83)],
      [(c[2], 8.87), (w(42), 11.5), (w(50), 13.3), (w(56), 15.25), (w(62), 16.95), (c[3], 17.93)],
      [(c[3], 17.97), (w(72)+.05, 19.75), (w(82)+.05, 22.45), (c[4], 23.27)],
      [(c[4], 23.32), (c[5], 27.93)],
      [(c[5], 27.97), (w(106), 31.0), (w(118), 34.0), (w(121), 34.6), (c[6], 35.73)],
      [(c[6], 35.77), (c[7], 39.32)],
      [(c[7], 39.37), (c[8], 42.43)],
      [(c[8], 10), (END, 12.4)]]
def pchip(P):
    x, y = map(np.array, zip(*P)); h = np.diff(x); d = np.diff(y)/h; m = np.empty(len(x)); m[0], m[-1] = d[0], d[-1]
    for i in range(1, len(x)-1): a, b = 2*h[i]+h[i-1], h[i]+2*h[i-1]; m[i] = (a+b)/(a/d[i-1] + b/d[i])
    def f(t): i = min(max(int(np.searchsorted(x, t, 'right'))-1, 0), len(h)-1); u = (t-x[i])/h[i]; return (1+2*u)*(1-u)**2*y[i] + u*(1-u)**2*h[i]*m[i] + u*u*(3-2*u)*y[i+1] + u*u*(u-1)*h[i]*m[i+1]
    return f
M = [pchip(P) for P in SC]
def seg(t): return min(max(int(np.searchsorted(c, t, 'right'))-1, 0), len(M)-1)
def at(t, k=None): k = seg(t) if k is None else k; return M[k](min(max(t, c[k]), c[k+1]))
def new(old): return next((q for q in np.arange(0, END, 1/240) if at(q) >= old), END)      # when a scene moment happens in the new video
TIMES = [[n, seg(n/30), 'NBCDEFHFN'[seg(n/30)], round(float(at(n/30)), 4)] for n in range(int(np.ceil(END*30)))]; RNG = [(min(q[0] for q in TIMES if q[1] == k), max(q[0] for q in TIMES if q[1] == k)) for k in range(len(SC))]
if outp == 'times': json.dump(TIMES, open(D + '/final_times.json', 'w')); print(len(TIMES), RNG); sys.exit()
if 'plan' in sys.argv:
    for k, P in enumerate(SC): print(k, 'new %.2f-%.2f' % (c[k], c[k+1]), 'speed', [round((b[1]-a[1])/(b[0]-a[0]), 2) for a, b in zip(P, P[1:])])
    print('END', round(END, 2)); sys.exit()
SIGNS = [(0, w(8)-.03, [('CAUSED BY', None), ('???', RED)]), (w(8)-.03, c[1]+.22, [('CAUSED BY', None), ('YOU!', RED)])]
VO = [(0, None)]
FT = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'; KEY = set('beside jam you yep gap bus move zoom brakes rolling again brake lights stop stops next forward backward him hated slowly opens never nobody twice fixed mess stuck remember'.split())
OFF = SIGNS[-1][1]; G, cur = [], []      # caption groups: 2-4 words, never across a sentence
for ww in [[q[0][:-3] if q[0].endswith('...') else q[0]] + q[1:] for q in W if q[1] >= OFF - .12]:
    cur.append(ww)
    if ww[0][-1] in '.!?:,' or len(cur) == 4 or len(' '.join(x[0] for x in cur)) > 15: G.append(cur); cur = []
if cur: G.append(cur)
Gs = [(g[0][1], min(g[-1][2] + .25, G[i+1][0][1] if i+1 < len(G) else END), g) for i, g in enumerate(G)]
def text(im, lines, y, size, pop=1):
    f = ImageFont.truetype(FT, round(size*pop)); d = ImageDraw.Draw(im); sw = round(size*.09)
    for i, ws in enumerate(lines):
        gap = f.getlength(' '); x = (im.width - sum(f.getlength(a) for a, _ in ws) - gap*(len(ws)-1))/2
        for a, k in ws: d.text((x, y + i*size*1.14), a, font=f, anchor='lm', fill=(255, 209, 40) if k else (255, 255, 255), stroke_width=sw, stroke_fill=(8, 8, 10)); x += f.getlength(a) + gap
SR = 44100; mix = np.zeros(int(END*SR)); R = np.random.default_rng(3)
def add(t, x, v): i = int(t*SR); n = min(len(x), len(mix)-i); mix[i:i+n] += x[:n]*v
def lp(x, k): c = np.ones(k)/k; return np.convolve(np.convolve(x, c, 'same'), c, 'same')
def whoosh(d): n = int(d*SR); u = np.linspace(0, 1, n); x = lp(R.normal(size=n), 14) ; return x/np.abs(x).max()*np.sin(np.pi*u)**2
def thump(d=.35): t = np.arange(int(d*SR))/SR; return np.sin(2*np.pi*(52*t + 26*(1-np.exp(-t*22))/22*2))*np.exp(-t*13)
def tick(): t = np.arange(int(.05*SR))/SR; return lp(R.normal(size=len(t)), 5)*np.exp(-t*90)*2
for x in c[1:-1]: add(x-.16, whoosh(.36), .13)
add(w(7)-.12, whoosh(.5), .14); add(new(6.25), thump(), .5); add(new(7.0), whoosh(.35), .08); add(new(34.4), whoosh(.7), .08); add(SIGNS[1][0], tick(), .16)
for t in (11.5, 15.3, 19.75, 21.0, 22.45, 23.2): add(new(t), thump(.22), .28); add(new(t), tick(), .12)
v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', A + '/alex_v11.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32); m = mix.copy(); n = min(len(v), len(m)); m[:n] += v[:n]
e = int(.02*SR); m[-e:] *= np.linspace(1, 0, e); m = np.clip(m, -.97, .97).astype(np.float32); open(outp + '.f32', 'wb').write(m.tobytes())
F30 = os.environ.get('F30', '/home/user/w/out/fq'); WD, HT = 1080, 1920; S = [(a, b, led(l)) for a, b, l in SIGNS]; small = {}; ease = lambda x: 0 if x <= 0 else 1 if x >= 1 else x*x*(3-2*x); cache = {}
def frame(k, t):
    n = min(max(int(t*30 + 1e-6), RNG[k][0]), RNG[k][1]); q = f'{F30}/{n:04d}.png'
    if q not in cache:
        if len(cache) > 40: cache.pop(next(iter(cache)))
        cache[q] = np.asarray(Image.open(q).convert('RGB').resize((WD, HT), Image.LANCZOS))
    return cache[q]
def sweep(x, k, t):       # x = -1..1 around the cut: old picture leaves upward, new one follows from below, with motion blur
    p = ease((x+1)/2); a, b = (frame(k-1, t), frame(k, t)); both = np.concatenate([a, b]); sp = 1.5*(1-x*x)*HT/ (2*HALF*fps); N = 28; acc = np.zeros((HT, WD, 3), np.float32)
    for j in range(N): o = int(min(max(p*HT + (j/(N-1)-.5)*sp, 0), HT)); acc += both[o:o+HT]
    return (acc/N).astype(np.uint8)
HALF = .11
def words(im, t):
    big = Image.new('RGBA', (1080, 460), (0, 0, 0, 0))
    for a, b, g in Gs:
        if a <= t < b: text(big, [[(q[0], re.sub(r'[^a-z\']', '', q[0].lower()) in KEY) for q in g]], 330, 92, .88 + .12*min(1, (t-a)/.1)); im.paste(big, (0, 0), big); return
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{WD}x{HT}', '-r', str(fps), '-i', '-', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', outp + '.f32', '-af', 'volume=1dB', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ac', '2', '-movflags', '+faststart', outp], stdin=subprocess.PIPE)
def sign(im, s, drop):
    q = s if id(s) not in small else small[id(s)]; small[id(s)] = q; place(im, q, 150, drop)
for n in range(int(END*fps)):
    t = n/fps; k = seg(t); near = min(range(1, len(c)-1), key=lambda i: abs(c[i]-t)); x = (t-c[near])/HALF
    im = Image.fromarray(sweep(x, near, t) if abs(x) < 1 else frame(k, t)); back = ease((t-(END-.32))/.28)
    if t < SIGNS[1][1]: sign(im, next(s for a, b, s in S if a <= t < b), int(705*ease((t-(c[1]-.06))/.24)))
    elif back > 0: sign(im, S[0][2], int(705*(1-back)))
    else: words(im, t)
    p.stdin.write(im.tobytes())
p.stdin.close(); p.wait(); os.remove(outp + '.f32'); print('done', outp, round(END, 2), 's peak', float(np.abs(m).max()))
