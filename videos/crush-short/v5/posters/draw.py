"""Draws the joke posters and the whiteboard writing (hand-drawn look).  python posters/draw.py -> posters/*.png   Fonts: Permanent Marker, Gochi Hand (free licences)."""
import math, os, random
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); K = 1400; S = 2        # pixels per metre, supersampling
INK = (28, 26, 30); R = random.Random(4)
def font(sz, f='marker'): return ImageFont.truetype(f'{H}/{f}.ttf', int(sz))
class P:
    def __init__(s, name, w, h, bg, pad=0.045):
        s.name = name; s.W, s.H = int(w * K) * S, int(h * K) * S; s.im = Image.new('RGB', (s.W, s.H), (232, 226, 208)); s.d = ImageDraw.Draw(s.im); p = int(pad * K * S * .7); s.d.rectangle([p, p, s.W - p, s.H - p], fill=bg)
    def text(s, t, x, y, w, col=INK, f='marker', rot=0, maxh=1):      # centred at x, y (0-1), as wide as w
        sz = 400; b = font(sz, f).getbbox(t); sz = min(sz * w * s.W / (b[2] - b[0]), sz * maxh * s.H / (b[3] - b[1])); F = font(sz, f); b = F.getbbox(t); q = 40
        l = Image.new('RGBA', (int(b[2] - b[0]) + 2 * q, int(b[3] - b[1]) + 2 * q), (0, 0, 0, 0)); ImageDraw.Draw(l).text((q - b[0], q - b[1]), t, font=F, fill=col); l = l.rotate(rot, expand=True, resample=Image.BICUBIC)
        s.im.paste(l, (int(x * s.W - l.width / 2), int(y * s.H - l.height / 2)), l)
    def line(s, pts, w=.012, col=INK, close=False):
        pts = [(x * s.W, y * s.H) for x, y in pts]; pts += pts[:1] if close else []; r = w * s.W; s.d.line(pts, fill=col, width=int(r), joint='curve'); [s.d.ellipse([x - r / 2, y - r / 2, x + r / 2, y + r / 2], fill=col) for x, y in pts]
    def ell(s, x, y, rx, ry, fill=None, w=.012, col=INK):      # radii both in parts of the width
        s.d.ellipse([x * s.W - rx * s.W, y * s.H - ry * s.W, x * s.W + rx * s.W, y * s.H + ry * s.W], fill=fill, outline=col if w else None, width=int(w * s.W))
    def save(s): s.im.resize((s.W // S, s.H // S), Image.LANCZOS).save(f'{H}/{s.name}.png')
W_, Y_, RD, BL, GR, OR, PU, PK = (246, 243, 232), (247, 205, 70), (214, 62, 48), (76, 140, 190), (112, 170, 92), (238, 142, 58), (150, 110, 180), (238, 150, 165)

p = P('b0', .6, .85, W_); p.text('WANTED', .5, .16, .8, RD); p.line([(.22, .27), (.78, .27), (.78, .62), (.22, .62)], close=True); p.text('?', .5, .445, .26, INK, maxh=.26); p.text('MY', .5, .70, .2); p.text('HOMEWORK', .5, .81, .82); p.save()
p = P('b1', .5, .7, Y_); p.text('PI', .30, .19, .30, maxh=.2); p.text('=', .60, .19, .16); p.text('PIE', .5, .84, .62, RD, maxh=.17)      # a slice of pie
p.d.polygon([(.16 * p.W, .40 * p.H), (.84 * p.W, .40 * p.H), (.5 * p.W, .72 * p.H)], fill=RD); p.line([(.16, .40), (.84, .40), (.5, .72)], .02, close=True); p.d.rounded_rectangle([.11 * p.W, .335 * p.H, .89 * p.W, .43 * p.H], .05 * p.W, fill=OR, outline=INK, width=int(.02 * p.W)); p.save()
p = P('b2', .62, .5, W_); p.text('MATH', .5, .21, .42, BL, maxh=.2); p.text('1+1=3', .5, .72, .80, RD, rot=2, maxh=.36); p.save()      # the sum sits low: the hook title covers the middle
p = P('b3', .55, .8, GR); p.text('DAYS', .5, .14, .62, W_, maxh=.13); p.text('WITHOUT', .5, .275, .78, W_, maxh=.13); p.text('A NAP', .5, .41, .66, W_, maxh=.13); p.d.rectangle([.24 * p.W, .52 * p.H, .76 * p.W, .90 * p.H], fill=W_, outline=INK, width=int(.02 * p.W)); p.text('0', .5, .71, .30, RD, maxh=.29); p.save()
p = P('b4', .6, .6, BL); p.text('2+2=', .5, .27, .72, W_, maxh=.26)       # fish
p.d.polygon([(.72 * p.W, .68 * p.H), (.90 * p.W, .54 * p.H), (.90 * p.W, .84 * p.H)], fill=OR); p.line([(.72, .68), (.90, .54), (.90, .84)], .018, close=True); p.ell(.46, .69, .31, .17, OR, .018); p.ell(.28, .65, .035, .035, W_, .012); p.ell(.275, .65, .012, .012, INK, 0); p.line([(.19, .75), (.26, .77)], .014); p.line([(.46, .62), (.52, .69), (.46, .76)], .014); p.save()
p = P('b5', .5, .75, PK)      # cat
p.d.polygon([(.20 * p.W, .42 * p.H), (.22 * p.W, .12 * p.H), (.46 * p.W, .27 * p.H)], fill=INK); p.d.polygon([(.80 * p.W, .42 * p.H), (.78 * p.W, .12 * p.H), (.54 * p.W, .27 * p.H)], fill=INK); p.ell(.5, .42, .33, .29, INK, 0)
for x in (.36, .64): p.ell(x, .39, .085, .085, Y_, 0); p.ell(x, .39, .025, .07, INK, 0)
p.d.polygon([(.46 * p.W, .475 * p.H), (.54 * p.W, .475 * p.H), (.5 * p.W, .505 * p.H)], fill=PK); [p.line([(.5 + a * .16, .50 + b), (.5 + a * .44, .48 + 2.4 * b)], .010, W_) for a in (-1, 1) for b in (-.012, .012)]
p.text('NO.', .5, .80, .62, INK, maxh=.19); p.save()
p = P('b6', .7, .55, PU); p.text('EARTH', .5, .19, .60, W_, maxh=.2); p.text('IS A DONUT', .5, .86, .80, W_, maxh=.16); p.ell(.5, .52, .17, .155, BL, .014); p.ell(.42, .47, .05, .035, GR, 0); p.ell(.60, .55, .045, .06, GR, 0); p.ell(.47, .65, .05, .025, GR, 0); p.ell(.5, .52, .055, .045, PU, .014); p.save()
p = P('l0', .6, .8, OR); p.text('LUNCH', .5, .22, .80, W_, maxh=.2); p.text('IS A', .5, .47, .42, INK, maxh=.13); p.text('SUBJECT', .5, .72, .82, W_, maxh=.2); p.save()
p = P('l1', .6, .8, W_); p.text('RULE #1', .5, .25, .78, RD, maxh=.18); p.text('NO', .5, .52, .42, maxh=.2); p.text('RULES', .5, .76, .76, maxh=.2); p.save()
p = P('l2', .6, .8, Y_); p.text('9+10', .5, .32, .74, maxh=.26); p.text('=21', .5, .66, .66, RD, maxh=.28); p.save()
p = P('wb', 3.3, 1.15, W_, 0); p.d.rectangle([0, 0, p.W, p.H], fill=(240, 243, 244)); bl, rd, gn = (30, 50, 140), (190, 40, 40), (30, 110, 50)
p.text('1 + 1 = 3', .24, .30, .36, bl, maxh=.34); p.text('(trust me)', .24, .60, .19, bl, 'gochi', 2); p.text('HOMEWORK:', .70, .24, .34, rd, maxh=.18); p.text('NO', .70, .52, .15, rd, maxh=.26); p.text('7 x 8 = ???', .70, .83, .30, gn, maxh=.16); p.line([(.08, .80), (.13, .74), (.18, .83), (.23, .75), (.28, .83), (.33, .76), (.38, .80)], .004, gn); p.save()
