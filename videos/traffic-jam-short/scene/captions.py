"""burn captions on frames: captions.py IN_DIR OUT_DIR FPS SPEEDUP words.json   (white, black outline, yellow keywords; big hook words first)"""
import sys, json, os, glob
from PIL import Image, ImageDraw, ImageFont
inp, out, fps, sp, wj = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), json.load(open(sys.argv[5])); os.makedirs(out, exist_ok=True)
FT = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'; KEY = set(wj['key'])
def text(im, lines, y, size, pop=1):
    f = ImageFont.truetype(FT, max(8, round(size*pop))); d = ImageDraw.Draw(im); sw = max(3, round(size*.09)); lh = size*1.14
    for i, ws in enumerate(lines):
        gap = f.getlength(' '); w = sum(f.getlength(x) for x, _ in ws) + gap*(len(ws)-1); x = (im.width - w)/2
        for wd, k in ws: d.text((x, y + i*lh), wd, font=f, anchor='lm', fill=(255, 209, 40) if k else (255, 255, 255), stroke_width=sw, stroke_fill=(8, 8, 10)); x += f.getlength(wd) + gap
for p in sorted(glob.glob(inp + '/*.png')):
    n = int(os.path.basename(p)[:4]); t = n/fps; im = Image.open(p).convert('RGB').resize((1080, 1920), Image.LANCZOS)
    if t < wj['hook_until']: text(im, [[('YOU', 0), ('CAUSED', 0)], [('THIS', 1)]], 200, 140)
    for g in wj['groups']:
        a, b = g['a']/sp, g['b']/sp
        if a <= t < b: k = min(1, (t - a)/.1); text(im, [[(w, w.strip('.,').lower() in KEY) for w in g['t'].split()]], wj['y'], 84, .88 + .12*k)
    im.save(f'{out}/{n:04d}.jpg', quality=95)
