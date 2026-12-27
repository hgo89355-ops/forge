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

# Owner 2026-12-27: fewer joke posters (3 of 10: 1+1=3, 2+2=fish, the cat), the rest are ordinary school posters, and the board is full of real, correct math.
p = P('b0', .6, .85, W_); p.text('TRIANGLES', .5, .13, .80, BL); p.d.polygon([(.24 * p.W, .62 * p.H), (.24 * p.W, .25 * p.H), (.78 * p.W, .62 * p.H)], fill=Y_); p.line([(.24, .62), (.24, .25), (.78, .62)], .018, close=True); p.line([(.24, .565), (.315, .565), (.315, .62)], .012)
p.text('a', .17, .44, .05, INK, 'gochi'); p.text('b', .48, .665, .05, INK, 'gochi'); p.text('c', .57, .40, .05, INK, 'gochi'); p.text('a² + b² = c²', .5, .83, .74, RD, 'gochi'); p.save()
p = P('b1', .5, .7, Y_); p.text('READ', .5, .19, .60, RD, maxh=.17)      # an open book
p.d.polygon([(x * p.W, y * p.H) for x, y in ((.5, .46), (.14, .40), (.14, .76), (.5, .83), (.86, .76), (.86, .40))], fill=W_); p.line([(.5, .46), (.14, .40), (.14, .76), (.5, .83), (.86, .76), (.86, .40)], .018, close=True); p.line([(.5, .46), (.5, .83)], .018); [p.line([(.21, y), (.43, y + .035)], .010, BL) or p.line([(.79, y), (.57, y + .035)], .010, BL) for y in (.49, .56, .63, .70)]; p.save()
p = P('b2', .62, .5, W_); p.text('MATH', .5, .21, .42, BL, maxh=.2); p.text('1+1=3', .5, .72, .80, RD, rot=2, maxh=.36); p.save()      # the sum sits low: the hook title covers the middle
p = P('b3', .55, .8, GR); p.text('WEATHER', .5, .14, .74, W_, maxh=.13)      # hangs behind his sad face: a rain cloud
[p.ell(x, y, r, r, W_, 0) for x, y, r in ((.32, .47, .13), (.48, .40, .17), (.66, .45, .14), (.50, .49, .13))]; p.d.rounded_rectangle([.20 * p.W, .46 * p.H, .80 * p.W, .565 * p.H], .05 * p.W, fill=W_); [p.line([(x, .63 + d), (x - .035, .70 + d)], .022, (60, 110, 200)) for x, d in ((.30, 0), (.44, .06), (.58, 0), (.72, .06), (.36, .15), (.50, .19), (.64, .14))]; p.save()
p = P('b4', .6, .6, BL); p.text('2+2=', .5, .27, .72, W_, maxh=.26)       # fish
p.d.polygon([(.72 * p.W, .68 * p.H), (.90 * p.W, .54 * p.H), (.90 * p.W, .84 * p.H)], fill=OR); p.line([(.72, .68), (.90, .54), (.90, .84)], .018, close=True); p.ell(.46, .69, .31, .17, OR, .018); p.ell(.28, .65, .035, .035, W_, .012); p.ell(.275, .65, .012, .012, INK, 0); p.line([(.19, .75), (.26, .77)], .014); p.line([(.46, .62), (.52, .69), (.46, .76)], .014); p.save()
p = P('b5', .5, .75, PK)      # cat
p.d.polygon([(.20 * p.W, .42 * p.H), (.22 * p.W, .12 * p.H), (.46 * p.W, .27 * p.H)], fill=INK); p.d.polygon([(.80 * p.W, .42 * p.H), (.78 * p.W, .12 * p.H), (.54 * p.W, .27 * p.H)], fill=INK); p.ell(.5, .42, .33, .29, INK, 0)
for x in (.36, .64): p.ell(x, .39, .085, .085, Y_, 0); p.ell(x, .39, .025, .07, INK, 0)
p.d.polygon([(.46 * p.W, .475 * p.H), (.54 * p.W, .475 * p.H), (.5 * p.W, .505 * p.H)], fill=PK); [p.line([(.5 + a * .16, .50 + b), (.5 + a * .44, .48 + 2.4 * b)], .010, W_) for a in (-1, 1) for b in (-.012, .012)]
p.text('NO.', .5, .80, .62, INK, maxh=.19); p.save()
p = P('b6', .7, .55, (44, 52, 96)); p.text('THE PLANETS', .5, .19, .72, W_, maxh=.18); p.d.pieslice([-.16 * p.W, .36 * p.H, .14 * p.W, .36 * p.H + .30 * p.W], -90, 90, fill=Y_)
for x, r, c in ((.20, .014, (180, 170, 160)), (.27, .022, OR), (.35, .024, BL), (.425, .018, RD), (.53, .058, (214, 170, 120)), (.68, .046, Y_), (.80, .032, (150, 210, 220)), (.89, .030, (80, 110, 210))): p.ell(x, .60, r, r, c, 0)
p.ell(.68, .60, .075, .014, None, .007, W_); p.save()
p = P('l0', .6, .8, OR); p.text('ATOMS', .5, .16, .66, W_, maxh=.14)      # atom
o = Image.new('RGBA', (p.W, p.W), (0, 0, 0, 0)); d = ImageDraw.Draw(o); d.ellipse([.12 * p.W, .39 * p.W, .88 * p.W, .61 * p.W], outline=W_, width=int(.018 * p.W))
for a in (0, 60, 120): r = o.rotate(a, resample=Image.BICUBIC); p.im.paste(r, (0, int(.58 * p.H - p.W / 2)), r)
p.ell(.5, .58, .07, .07, INK, 0); [p.ell(x, y, .032, .032, INK, 0) for x, y in ((.86, .58), (.32, .355), (.32, .805))]; p.save()
p = P('l1', .6, .8, W_); p.text('SCIENCE', .5, .24, .76, BL, maxh=.18); p.text('FAIR', .5, .46, .46, BL, maxh=.18); p.text('FRIDAY', .5, .75, .56, RD, maxh=.14); p.save()
p = P('l2', .6, .8, Y_); p.text('PLANTS', .5, .16, .68, INK, maxh=.14); p.line([(.5, .84), (.49, .60), (.5, .42)], .026, (60, 120, 60)); [p.d.ellipse([(x - .15) * p.W, (y - .05) * p.H, (x + .15) * p.W, (y + .05) * p.H], fill=(80, 150, 80)) for x, y in ((.34, .62), (.66, .54))]; [p.ell(.5 + .10 * math.cos(a), .40 + .075 * math.sin(a), .06, .06, RD, 0) for a in [k * math.pi / 3 for k in range(6)]]; p.ell(.5, .40, .05, .05, W_, 0); p.line([(.2, .85), (.8, .85)], .03, (120, 80, 50)); p.save()

# whiteboard 3.3 x 1.15 m. Everything on it is true.
p = P('wb', 3.3, 1.15, W_, 0); p.d.rectangle([0, 0, p.W, p.H], fill=(240, 243, 244)); bl, rd, gn, bk = (30, 50, 140), (190, 40, 40), (30, 110, 50), (40, 40, 48); g = 'gochi'; A = p.H / p.W
def w(t, x, y, h, col=bl):      # left edge x, middle y, letter height h (part of the board height); returns the right edge
    F = font(h * p.H * 1.16, g); b = F.getbbox(t); p.d.text((x * p.W - b[0], y * p.H - F.getbbox('0')[1] - (F.getbbox('0')[3] - F.getbbox('0')[1]) / 2), t, font=F, fill=col); return x + (b[2] - b[0]) / p.W
def ln(pts, col=bl, k=.0028): p.line(pts, k, col)
def root(x0, x1, y, h, col=bl): ln([(x0 - .012, y + h * .1), (x0 - .007, y + h * .55), (x0, y - h * .62), (x1, y - h * .62)], col)
def pi(x, y, h, col=bl): s = h * A; ln([(x, y - h * .25), (x + s, y - h * .3)], col); ln([(x + s * .3, y - h * .27), (x + s * .22, y + h * .45)], col); ln([(x + s * .72, y - h * .28), (x + s * .74, y + h * .3), (x + s * .92, y + h * .45)], col); return x + s
# left: a quadratic solved step by step
w('Solve:  x² - 5x + 6 = 0', .025, .10, .085, rd); w('(x - 2)(x - 3) = 0', .055, .235, .085); w('x = 2   or   x = 3', .055, .37, .085); ln([(.052, .435), (.262, .43)], rd)
w('x =', .025, .60, .085, bk); e = w('-b ± ', .088, .525, .075, bk); e2 = w('b² - 4ac', e + .024, .53, .070, bk); root(e + .018, e2 + .004, .525, .085, bk); ln([(.080, .605), (e2 + .008, .605)], bk); w('2a', .150, .69, .075, bk)
w('5² - 4·6 = 25 - 24 = 1', .025, .84, .075, gn)
# middle: parabola of the same quadratic, y = x² - 5x + 6
ox, oy, ux, uy = .345, .74, .030, .085; ln([(ox - .02, oy), (ox + 5.6 * ux, oy)], bk); ln([(ox, oy + .16), (ox, .10)], bk); ln([(ox + 5.45 * ux, oy - .02), (ox + 5.6 * ux, oy), (ox + 5.45 * ux, oy + .02)], bk); ln([(ox - .006, .13), (ox, .10), (ox + .006, .13)], bk)
ln([(ox + x / 10 * ux, oy - ((x / 10) ** 2 - 5 * x / 10 + 6) * uy) for x in range(-1, 52)], rd, .0036); [ln([(ox + k * ux, oy - .015), (ox + k * ux, oy + .015)], bk) for k in range(1, 6)]; w('2', ox + 2 * ux - .010, oy + .075, .06, bk); w('3', ox + 3 * ux + .003, oy + .075, .06, bk); w('y = x² - 5x + 6', ox + .050, .075, .065, rd)
# right: circle, slope, triangle, derivative
e = w('A = ', .555, .10, .085, gn); e = pi(e + .004, .10, .085, gn); w('r²', e + .006, .10, .085, gn); e = w('C = 2', .555, .235, .085, gn); e = pi(e + .004, .235, .085, gn); w('r', e + .006, .235, .085, gn); p.ell(.735, .165, .036, .036, None, .003, gn); ln([(.735, .165), (.771, .165)], gn); w('r', .749, .125, .05, gn)
w('m =', .555, .455, .08, bk); ln([(.606, .455), (.700, .455)], bk)
for v, y in (('y', .39), ('x', .525)): e = w(v, .612, y, .065, bk); e = w('2', e + .001, y + .03, .035, bk); e = w('-', e + .010, y, .065, bk); e = w(v, e + .010, y, .065, bk); w('1', e + .001, y + .03, .035, bk)
ln([(.80, .44), (.80, .13), (.93, .44), (.80, .44)], bl); ln([(.80, .40), (.814, .40), (.814, .44)], bl); w('3', .782, .285, .065); w('4', .858, .505, .065); w('5', .872, .245, .065); w('3² + 4² = 5²', .80, .615, .07)
w('sin² x + cos² x = 1', .555, .69, .08, bl); e = w('f(x) = x³', .555, .84, .08, rd); w("f '(x) = 3x²", e + .03, .84, .08, rd); w('7 × 8 = 56', .845, .72, .07, gn); p.save()
