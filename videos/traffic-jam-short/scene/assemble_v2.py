"""Version 2: new openings, tighter gaps, road sign instead of floating words, faster.
python assemble_v2.py old|new SPEED OUT.mp4   (frames: /home/user/w/out/j, new opening and ending: /home/user/w/out/g)"""
import sys, os, json, subprocess, re
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from sign import led, place
mode, SPEED, outp = sys.argv[1], float(sys.argv[2]), sys.argv[3]; D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, '..', 'audio'); W0 = json.load(open(A + '/words_v6.json')); J, GD = '/home/user/w/out/j', '/home/user/w/out/g'; SR = 44100; RED, GREEN = (255, 74, 54), (80, 255, 120)
def wav(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).copy()
def loud(x): e = np.sqrt(np.convolve(x**2, np.ones(4410)/4410, 'same')); return np.sqrt(np.mean(x[e > e.max()*.15]**2))
v0 = wav(A + '/everygen_v6.mp3'); F = int(.006*SR)
def cut(a, b): c = v0[int(a*SR):int(b*SR)].copy(); c[:F] *= np.linspace(0, 1, F); c[-F:] *= np.linspace(1, 0, F); return c
VO = []; W = []; FR = []     # voice pieces (start, sound), words, frame files
if mode == 'old':            # same words, pause before "Yep" 0.76 -> 0.34 s, before "The guy" 0.53 -> 0.24 s
    KEEP = [(0, 47), (57, 91), (98, 1077)]; AU = [(0, 1.9583), (2.375, 3.73), (4.0217, 44.85)]; t = 0
    for (a, b), (x, y) in zip(KEEP, AU): FR += [f'{J}/{n:04d}.png' for n in range(a, b)]; VO.append((t, cut(x, y))); W += [[w, p - x + t, q - x + t] for w, p, q in W0 if x <= p < y]; t += y - x
    CUT = lambda s: s - 10/24 - 7/24
    SIGNS = [(0, 2.13, [('CAUSED BY', None), ('???', RED)]), (2.13, 3.79, [('CAUSED BY', None), ('YOU!', RED)])]
else:                        # "Don't pass this guy! You'll regret it." + "He's leaving a gap big enough for a bus."
    k = loud(v0); n1, n2 = wav(A + '/n1.wav'), wav(A + '/n2.wav'); n1 *= k/loud(n1); n2 *= k/loud(n2); SP = 1.12
    VO = [(0, n1[:int(SP*SR)]), (1.42, n1[int(SP*SR):]), (2.55, n2), (6.62 - 41/24, cut(6.62, 44.85))]; q = 1.42 - SP
    W = [["Don't", 0, .279], ['pass', .325, .569], ['this', .604, .743], ['guy!', .801, 1.103], ["You'll", 1.138+q, 1.382+q], ['regret', 1.44+q, 1.788+q], ['it.', 1.834+q, 2.043+q]] + [[w, a+2.55, b+2.55] for w, a, b in (("He's", 0, .221), ('leaving', .279, .58), ('a', .627, .662), ('gap', .72, .952), ('big', 1.022, 1.196), ('enough', 1.231, 1.451), ('for', 1.486, 1.614), ('a', 1.672, 1.707), ('bus.', 1.765, 2.322))] + [[w, a - 41/24, b - 41/24] for w, a, b in W0 if a > 6.7]
    FR = [f'{GD}/{n:04d}.png' for n in range(118)] + [f'{J}/{n:04d}.png' for n in range(159, 1019)] + [f'{GD}/{n:04d}.png' for n in range(1019, 1077)]
    CUT = lambda s: s - 41/24
    SIGNS = [(0, 1.42, [("DON'T PASS", None), ('THIS GUY', GREEN)]), (1.42, 2.6, [("YOU'LL", None), ('REGRET IT', RED)])]
miss = [f for f in FR if not os.path.exists(f)]; print('missing', len(miss), miss[:2]); END = len(FR)/24; fps = 24
FT = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'; KEY = set('jam you yep gap bus move zoom brakes rolling again brake lights stop stops next forward backward him hated slowly opens never nobody twice fixed mess stuck remember'.split())
OFF = SIGNS[-1][1]; G, cur = [], []      # caption groups: 2-4 words, never across a sentence
for w in [w for w in W if w[1] >= OFF - .06]:
    cur.append(w)
    if w[0][-1] in '.!?:,' or len(cur) == 4 or len(' '.join(x[0] for x in cur)) > 15: G.append(cur); cur = []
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
for t, d in ((9.2, .9), (13.7, .9)): add(CUT(t), whoosh(d), .16)
if mode == 'old': add(1.95, whoosh(.6), .16); add(CUT(42.6), whoosh(.9), .16)
add(CUT(6.25), thump(), .5); add(CUT(7.0), whoosh(.4), .10)
for t in (11.5, 15.3, 19.75, 21.0, 22.45, 23.2): add(CUT(t), thump(.22), .28); add(CUT(t), tick(), .12)
for t in [s[0] for s in SIGNS[1:]]: add(t, tick(), .16)
add(CUT(34.4), whoosh(.8), .10); m = mix.copy()
for t, x in VO: i = int(t*SR); n = min(len(x), len(m)-i); m[i:i+n] += x[:n]
e = int(.02*SR); m[-e:] *= np.linspace(1, 0, e); m = np.clip(m, -.97, .97).astype(np.float32); open(outp + '.f32', 'wb').write(m.tobytes())
S = [(a, b, led(l)) for a, b, l in SIGNS]; WD, HT = 720, 1280; ease = lambda x: 0 if x <= 0 else 1 if x >= 1 else x*x*(3-2*x)
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1080x1920', '-r', str(24*SPEED), '-i', '-', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', outp + '.f32', '-filter_complex', f'[0:v]scale={WD}:{HT}[v];[1:a]atempo={SPEED},volume=1dB[a]', '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '21', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ac', '2', '-movflags', '+faststart', outp], stdin=subprocess.PIPE)
last = None
for n, q in enumerate(FR):
    last = Image.open(q).convert('RGB').resize((1080, 1920), Image.LANCZOS) if os.path.exists(q) else last; im = last.copy(); t = n/fps; back = ease((t - (END - .34))/.3)
    if t < OFF:
        s = next(s for a, b, s in S if a <= t < b); place(im, s, 150, int(700*ease((t - (OFF - .22))/.22)))
    elif back > 0: place(im, S[0][2], 150, int(700*(1 - back)))
    else:
        for a, b, g in Gs:
            if a <= t < b: text(im, [[(w[0], re.sub(r'[^a-z\']', '', w[0].lower()) in KEY) for w in g]], 330, 92, .88 + .12*min(1, (t-a)/.1))
    p.stdin.write(im.tobytes())
p.stdin.close(); p.wait(); os.remove(outp + '.f32'); print('done', outp, round(END/SPEED, 2), 's peak', float(np.abs(m).max()))
