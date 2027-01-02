"""Burn captions: captions.py IN_DIR OUT_DIR [WIDTH].  Words and times come from the words file (timing.py). 2 to 4 words at a time, never across a full stop."""
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont
from timing import W, T, norm, FPS
inp, out = sys.argv[1:3]; WD = int(sys.argv[3]) if len(sys.argv) > 3 else 720; HT = WD*16//9; os.makedirs(out, exist_ok=True); FT = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
KEY = set("killed cable again three dollars almost seventy survives why two copper charges photos stuck inside thin move long video barely moves way faster headphones cut out screaming radio noise twist foil music's back giant power glow plastic melts smoke tiny chip limit hard yank wires snap rubber neck jacket knot still alive cheap".split())
def groups():
    S = [[]]
    for w in W:
        S[-1].append(w)
        if w[0][-1] in '.,:?!': S.append([])
    P = []      # short bits after a comma join the next bit
    for s in [s for s in S if s]:
        if P and len(P[-1]) + len(s) <= 4 and P[-1][-1][0][-1] in ',:' and len(P[-1]) < 2: P[-1] += s
        else: P.append(list(s))
    G = []
    for s in P:
        while s:
            n = len(s); k = n if n <= 3 or (n == 4 and sum(len(w[0]) for w in s) <= 15) else 2 if n == 4 else 3
            while k > 2 and sum(len(w[0]) for w in s[:k]) > 17: k -= 1
            G.append(s[:k]); s = s[k:]
    return G
G = groups()
def text(im, ws, y, size, pop=1):
    s = size
    while True:
        f = ImageFont.truetype(FT, max(8, round(s*pop))); gap = f.getlength(' '); w = sum(f.getlength(x) for x, _ in ws)+gap*(len(ws)-1)
        if w < WD*.86: break
        s *= .95
    d = ImageDraw.Draw(im); x = (WD-w)/2; sw = max(3, round(s*.09))
    for wd, k in ws: d.text((x, y), wd, font=f, anchor='lm', fill=(255, 209, 40) if k else (255, 255, 255), stroke_width=sw, stroke_fill=(8, 8, 10)); x += f.getlength(wd)+gap
if __name__ == '__main__':
    print(' | '.join(' '.join(w[0] for w in g) for g in G))
    for i, p in enumerate(sorted(glob.glob(inp + '/[0-9]*.png'))):
        t = int(os.path.basename(p)[:-4])/FPS; im = Image.open(p).convert('RGB').resize((WD, HT), Image.LANCZOS)
        if t < T['again']+.02: text(im, [('YOU', 0), ('KILLED', 1), ('IT!', 0)], HT*.066, WD*.135)
        for j, g in enumerate(G):
            a = g[0][1]; b = min(g[-1][2]+.35, G[j+1][0][1] if j+1 < len(G) else 1e9)
            if a <= t < b: text(im, [(w[0].rstrip('.,:'), norm(w[0]) in KEY) for w in g], HT*(.84 if t < T['that']-.04 or t >= T['but10']-.04 else .775), WD*.082, .88+.12*min(1, (t-a)/.1+.4))
        im.save(out + '/' + (os.path.basename(p)[:-4] if os.environ.get('NAMES') else f'{i:04d}') + '.jpg', quality=96)
