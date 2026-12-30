"""frames + voice + captions + soft sounds -> mp4.  python assemble_full.py FRAMES FPS OUT.mp4"""
import sys, os, json, subprocess, re, glob
import numpy as np
from PIL import Image, ImageDraw, ImageFont
fr, fps, outp = sys.argv[1], int(sys.argv[2]), sys.argv[3]; D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, '..', 'audio'); W = json.load(open(A + '/words_v6.json')); END = 44.85
FT = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'; KEY = set('jam you yep gap bus move zoom brakes rolling again brake lights stop stops next forward backward him hated slowly opens never nobody twice fixed mess stuck remember'.split())
G, cur = [], []      # caption groups: 2-4 words, never across a sentence
for w in W:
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
for t, d in ((2.35, .6), (9.2, .9), (13.7, .9), (42.6, .9)): add(t, whoosh(d), .16)
add(6.25, thump(), .5); add(7.0, whoosh(.4), .10)
for t in (11.5, 15.3, 19.75, 21.0, 22.45, 23.2): add(t, thump(.22), .28); add(t, tick(), .12)
add(34.4, whoosh(.8), .10); e = int(.02*SR); mix[-e:] *= np.linspace(1, 0, e)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', A + '/everygen_v6.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; v = np.frombuffer(raw, np.float32)[:len(mix)]; m = mix.copy(); m[:len(v)] += v; m = np.clip(m, -.97, .97).astype(np.float32)
open(outp + '.f32', 'wb').write(m.tobytes())
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1080x1920', '-r', str(fps), '-i', '-', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', outp + '.f32', '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ac', '2', '-t', str(END), '-movflags', '+faststart', outp], stdin=subprocess.PIPE)
N = [n for n in range(int(np.ceil(END*fps))) ]; miss = [n for n in N if not os.path.exists(f'{fr}/{n:04d}.png')]; print('missing', miss[:10], len(miss)); last = None
for n in N:
    q = f'{fr}/{n:04d}.png'; last = Image.open(q).convert('RGB').resize((1080, 1920), Image.LANCZOS) if os.path.exists(q) else last or Image.new('RGB', (1080, 1920)); im = last.copy(); t = n/fps
    if t < 2.35: text(im, [[('WHO', 0), ('DID', 0)], [('THIS?', 1)]], 230, 150)
    else:
        for a, b, g in Gs:
            if a <= t < b: text(im, [[(w[0], re.sub(r'[^a-z\']', '', w[0].lower()) in KEY) for w in g]], 330, 92, .88 + .12*min(1, (t-a)/.1))
    p.stdin.write(im.tobytes())
p.stdin.close(); p.wait(); os.remove(outp + '.f32'); print('done', outp, 'peak', float(np.abs(m).max()))
