"""Profile picture option 1 (code-made, free): white 'H' whose crossbar is a yellow gear, on blueprint blue."""
from PIL import Image, ImageDraw, ImageFilter
import math
S = 4; N = 800*S
img = Image.new('RGB', (N, N))
d = ImageDraw.Draw(img)
# radial-ish vertical gradient: sky blue top -> deeper blue bottom
for y in range(N):
    t = y/N; c = (int(66+(18-66)*t), int(170+(110-170)*t), int(245+(220-245)*t)); d.line([(0,y),(N,y)], fill=c)
# faint blueprint grid
g = Image.new('L', (N, N), 0); gd = ImageDraw.Draw(g)
for k in range(0, N, 50*S): gd.line([(k,0),(k,N)], fill=40, width=S); gd.line([(0,k),(N,k)], fill=40, width=S)
img = Image.composite(Image.new('RGB',(N,N),(255,255,255)), img, g)
d = ImageDraw.Draw(img)
cx = cy = N//2
W, H = 120*S, 430*S; gap = 150*S
def shadowed(draw_fn):
    sh = Image.new('L', (N,N), 0); draw_fn(ImageDraw.Draw(sh), 255)
    sh = sh.filter(ImageFilter.GaussianBlur(14*S))
    img.paste((10,50,110), (0, 0), sh.point(lambda v: int(v*0.45)).transform((N,N), Image.AFFINE, (1,0,-10*S,0,1,-16*S)))
def pillars(dr, col):
    for sx in (-1, 1):
        x0 = cx + sx*(gap+W//2) - W//2
        dr.rounded_rectangle([x0, cy-H//2, x0+W, cy+H//2], radius=34*S, fill=col)
def gear(dr, col, hole=None):
    R, r, teeth = 118*S, 92*S, 10
    pts = []
    for i in range(teeth*4):
        a = 2*math.pi*i/(teeth*4) - math.pi/2
        rr = R if (i % 4) in (1, 2) else r
        pts.append((cx + rr*math.cos(a), cy + rr*math.sin(a)))
    dr.polygon(pts, fill=col)
    dr.ellipse([cx-r*0.98, cy-r*0.98, cx+r*0.98, cy+r*0.98], fill=col)
    if hole: dr.ellipse([cx-40*S, cy-40*S, cx+40*S, cy+40*S], fill=hole)
def bars(dr, col):  # short stubs joining pillars to the gear
    dr.rectangle([cx-gap-10*S, cy-40*S, cx-90*S, cy+40*S], fill=col)
    dr.rectangle([cx+90*S, cy-40*S, cx+gap+10*S, cy+40*S], fill=col)
shadowed(lambda dr, v: (pillars(dr, v), bars(dr, v), gear(dr, v)))
pillars(d, (255,255,255)); bars(d, (255,255,255))
gear(d, (255, 200, 40), hole=(40, 120, 225))
# tiny highlight ring on the gear hub
d.ellipse([cx-40*S, cy-40*S, cx+40*S, cy+40*S], outline=(255,255,255), width=8*S)
img = img.resize((800, 800), Image.LANCZOS)
img.save('pfp1_logo_h_gear.png')
# circular preview (how YouTube shows it)
m = Image.new('L', (800,800), 0); ImageDraw.Draw(m).ellipse([0,0,799,799], fill=255)
prev = Image.new('RGB', (800,800), (255,255,255)); prev.paste(img, (0,0), m); prev.save('pfp1_preview_circle.png')
print('ok')
