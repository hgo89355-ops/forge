"""Words, arrows and captions over the pictures.  python overlay.py IN_DIR OUT_DIR POS.json [WIDTH]"""
import sys, os, glob, json, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import motion as m
inp, out, pos = sys.argv[1:4]; WD = int(sys.argv[4]) if len(sys.argv) > 4 else 720; HT = WD*16//9; os.makedirs(out, exist_ok=True); PJ = json.load(open(pos)); POS = PJ['pos']; CUTS = PJ['cuts']
FT = '/usr/share/fonts/opentype/inter/Inter-Black.otf'; FC = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'; Y_, W_, R_, K_ = (255, 210, 40), (255, 255, 255), (240, 45, 30), (10, 10, 12); w = m.w
KEY = set("can't nut punch twist arm off hand nope strong drill ow still twists you cheats hammer hiding stuck motor climbs squashes spring free wham sideways again thirty second free hits punch motor fifty-eight fifty-nine sixty pop off next".split())
back = lambda x: 1+2.7*(x-1)**3+1.7*(x-1)**2 if x < 1 else 1                      # pops a little too big, then settles
def pop(t, a, d=.16): return max(.05, back(min(1, max(0, (t-a)/d+.25))))
def big(im, y, s, size, col=W_, k=1, x=.5):
    f = ImageFont.truetype(FT, max(8, round(WD*size*k))); ImageDraw.Draw(im).text((WD*x, HT*y), s, font=f, anchor='mm', fill=col, stroke_width=max(3, round(WD*size*k*.09)), stroke_fill=K_)
def arrow(im, pts, wd, col, grow=1):
    """curve through pts (0-1 screen places), drawn on up to 'grow'"""
    if grow <= .03: return
    p = [(x*WD, y*HT) for x, y in pts]; n = max(2, round(len(p)*grow)); p = p[:n]; d = ImageDraw.Draw(im); a, b = p[-2], p[-1]; an = math.atan2(b[1]-a[1], b[0]-a[0]); wd *= WD
    for g, c in ((WD*.009, K_), (0, col)):
        ww = wd+2*g; [d.ellipse((x-ww/2, y-ww/2, x+ww/2, y+ww/2), fill=c) for x, y in p[:-1]]; d.line(p, fill=c, width=round(ww), joint='curve'); L = wd*1.9+g*2.2; q = wd*1.35+g*1.9; bx, by = b[0]-math.cos(an)*g, b[1]-math.sin(an)*g
        d.polygon([(b[0]+math.cos(an)*L, b[1]+math.sin(an)*L), (bx-math.sin(an)*q, by+math.cos(an)*q), (bx+math.sin(an)*q, by-math.cos(an)*q)], fill=c)
def arc(cx, cy, rx, ry, a0, a1, n=30): return [(cx+rx*math.cos(math.radians(a0+(a1-a0)*i/n)), cy+ry*math.sin(math.radians(a0+(a1-a0)*i/n))) for i in range(n+1)]
def line(x0, y0, x1, y1, n=20): return [(x0+(x1-x0)*i/n, y0+(y1-y0)*i/n) for i in range(n+1)]
def groups():
    S = [[]]
    for x in m.W:
        S[-1].append(x)
        if x[0][-1] in '.,:?!': S.append([])
    G = []
    for s in [s for s in S if s]:
        while s:
            n = len(s); k = n if n <= 3 or (n == 4 and sum(len(q[0]) for q in s) <= 15) else 2 if n == 4 else 3
            while k > 2 and sum(len(q[0]) for q in s[:k]) > 16: k -= 1
            G.append(s[:k]); s = s[k:]
    return G
G = groups(); ALONE = {'nope', 'ow', 'higher', 'wham', 'pop', 'fifty-eight', 'fifty-nine', 'sixty'}     # these are already on screen as big words or on the counter
def caption(im, t):
    for j, g in enumerate(G):
        a = g[0][1]; b = min(g[-1][2]+.3, G[j+1][0][1]-.02 if j+1 < len(G) else 1e9)       # never two captions at once
        if not a-.02 <= t < b or (len(g) == 1 and m.norm(g[0][0]) in ALONE) or [m.norm(x[0]) for x in g] == ['still', 'stuck']: continue
        cy = .845 if m.t_so <= t < m.t_58 else .805
        ws = [(x[0].rstrip('.,'), m.norm(x[0]) in KEY) for x in g]; s = WD*.083*(.86+.14*min(1, (t-a)/.1+.4))
        while True:
            f = ImageFont.truetype(FC, round(s)); gp = f.getlength(' '); wd = sum(f.getlength(x) for x, _ in ws)+gp*(len(ws)-1)
            if wd < WD*.86: break
            s *= .95
        x = (WD-wd)/2; d = ImageDraw.Draw(im)
        for q, k in ws: d.text((x, HT*cy), q, font=f, anchor='lm', fill=Y_ if k else W_, stroke_width=max(3, round(s*.1)), stroke_fill=K_); x += f.getlength(q)+gp
def draw(im, f):
    t = f/m.FPS; A = POS[str(f)]; e = m.ease; wob = math.sin(t*9)
    if t < m.t_but: big(im, .085, 'STUCK?', .165); big(im, .175, 'PUNCH IT!', .165, Y_, 1+.07*max(0, 1-abs(t-w('punch')-.1)/.13))
    if w('why') <= t < m.t_try:
        x, y = A['handle_low']; big(im, .105, '?', .30, R_, pop(t, w('twist', 2))) if t > w('twist', 2) else None; x = min(x, .80); arrow(im, arc(x-.12, y+.03, .17, .075, -15, 80), .032, R_, e((t-w('why')-.1)/.35))
    if w('try')+.45 <= t < m.t_drill and t < w('nope')-.05: x, y = A['spanner']; o = .006*wob; arrow(im, line(min(x, .82)+.07, y-.02+o, min(x, .82)+.02, y-.13+o), .032, R_, e((t-w('try')-.45)/.25))
    if w('nope') <= t < m.t_drill: big(im, .13, 'NOPE.', .19, W_, pop(t, w('nope')))
    if m.t_ow-.02 <= t < m.t_still: big(im, .12, 'OW!', .23, Y_, pop(t, m.t_ow))
    if m.t_ow-.12 <= t < m.t_still: arrow(im, arc(.55, .335, .30, .075, -10, 75), .034, R_, e((t-m.t_ow+.12)/.2))
    if w('nut', 2) <= t < m.t_again: x, y = A['nut']; big(im, .115, 'NUT: 0 TURNS', .095, W_, pop(t, w('nut', 2))); arrow(im, line(x-.36, y+.065, x-.215+.008*wob, y+.028), .030, Y_, e((t-w('nut', 2))/.2))
    if m.t_again+.42 <= t < m.t_cheat: big(im, .115, 'YOU: SPUN!', .105, Y_, pop(t, w('twists'))) if t > w('twists') else None; arrow(im, arc(.50, .40, .36, .10, -20, 60), .034, R_, e((t-m.t_again-.42)/.2))
    if w('hammer') <= t < m.t_stuck: x, y = A['hammer']; big(im, .115, 'HAMMER', .13, Y_, pop(t, w('hammer'))); arrow(im, line(.90, y-.10, x+.245+.008*wob, y-.012), .030, Y_, e((t-w('hammer'))/.2))
    if w('nut', 3) <= t < w('motor')-.15: x, y = A['nut']; big(im, .12, 'STUCK', .15, R_, pop(t, w('nut', 3)))
    if w('motor')+.35 <= t < w('turning', end=True)-.1: x, y = A['motor']; arrow(im, arc(x, y, .20, .035, 165, 20), .028, Y_, e((t-w('motor')-.35)/.35))
    if w('climbs') <= t < m.t_high: x, y = A['side']; o = .012*wob; arrow(im, line(min(x+.075, .93), y+.10+o, min(x+.075, .93), y-.07+o), .032, Y_, e((t-w('climbs'))/.3))
    if w('squashes') <= t < m.t_high: big(im, .115, 'SPRING: SQUASHED', .078, W_, pop(t, w('squashes')))
    if w('higher') <= t < m.t_slip-.1: two = t >= w('higher', 2); big(im, .115, 'HIGHER...', .16 if two else .125, Y_ if two else W_, pop(t, w('higher', 2) if two else w('higher')))
    if m.t_wham <= t < w('it', 4)-.05: big(im, .115, 'WHAM!', .215, Y_, pop(t, m.t_wham))
    if w('hits') <= t < m.t_nut: x, y = A['hammer']; arrow(im, [(x-.19+.34*i/20, y+.008*math.sin(math.pi*i/20)) for i in range(21)], .036, W_, e((t-w('hits'))/.3))
    if w('still', 2) <= t < m.t_hits: big(im, .13, 'STILL STUCK', .125, R_, pop(t, w('still', 2)))
    if m.t_hits <= t < m.t_next-.14:
        c = m.count(t); up = t >= m.t_pop; ts = next((q/m.FPS for q in range(f, int(m.t_hits*m.FPS)-1, -1) if m.count(q/m.FPS) != c), m.t_hits); slow = t >= m.t_58 or t < m.t_hits+2; k = 1+(.22 if slow else .08)*max(0, 1-(t-ts)/.14)
        if up: big(im, .073, 'POP!', .22, Y_, pop(t, m.t_pop)); big(im, .872, f'HITS: {c}', .085)
        else: big(im, .095 if not m.t_so <= t < m.t_58 else .055, f'HITS: {c}', .135 if not m.t_so <= t < m.t_58 else .095, Y_ if t >= m.t_60 else W_, k)
    if w('arm', 2) <= t < m.t_free: big(im, .19, 'YOUR ARM?', .10, R_, pop(t, w('arm', 2))); arrow(im, line(.80, .36, .80, .30+.004*wob), .030, R_, e((t-w('arm', 2))/.2))
    if w('free', 2) <= t < m.t_so: big(im, .185, 'SWINGS FREE', .10, Y_, pop(t, w('free', 2))); x, y = A['hammer']; arrow(im, arc(x, y-.01, .24, .045, 160, 25), .028, W_, e((t-w('free', 2))/.35))
    if w('nut', 5) <= t < m.t_58:
        x, y = A['nut']; q = pop(t, w('gets')) if t >= w('gets') else 0; arrow(im, arc(x, y+.005, .235, .042, 170, 15), .044, Y_, e((t-w('nut', 5))/.3)); q and big(im, .675, 'BIG PUNCH', .080, Y_, q, .70)
    if w('you', 3) <= t < m.t_58: x, y = A['handle_low']; big(im, .15, 'SMALL PUSH', .068, W_, pop(t, w('you', 3)), .72); arrow(im, arc(min(x, .84)-.07, y+.035, .07, .028, -15, 80), .017, W_, e((t-w('you', 3))/.3))
    caption(im, t)
if __name__ == '__main__':
    for p in sorted(glob.glob(inp + '/[0-9]*.png')):
        f = int(os.path.basename(p)[:-4]); im = Image.open(p).convert('RGB').resize((WD, HT), Image.LANCZOS); t = f/m.FPS
        blur = max(max(1-abs(t-c)/.15, 0) for c in CUTS)*(.10 if t > m.t_pop else .06)                                       # sideways smear hides the jump to the next nut
        if blur > .01: k = max(3, int(WD*blur)); im = im.resize((max(4, WD//k), HT), Image.BOX).resize((WD, HT), Image.BICUBIC)
        draw(im, f); im.save(f'{out}/{f:04d}.jpg', quality=94)
