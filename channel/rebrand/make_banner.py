"""Compose YouTube banners: 2560x1440, all text inside the 1546x423 centre that every device shows.
usage: python3 make_banner.py BG.png OUT.png"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
bg, out = sys.argv[1], sys.argv[2]
W, H = 2560, 1440
SAFE = (507, 508, 2053, 931)
img = Image.open(bg).convert('RGB')
s = max(W/img.width, H/img.height)
img = img.resize((round(img.width*s), round(img.height*s)), Image.LANCZOS)
img = img.crop(((img.width-W)//2, (img.height-H)//2, (img.width-W)//2+W, (img.height-H)//2+H))
title_f = ImageFont.truetype('/usr/share/fonts/opentype/inter/InterDisplay-Black.otf', 210)
tag_f = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Bold.otf', 64)
sub_f = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-SemiBold.otf', 40)
cx = W//2
title, tag, sub = 'HABART', 'How everything really works', 'ENGINEERING  ·  THE BODY  ·  THE BRAIN  ·  EVERYDAY THINGS'
d = ImageDraw.Draw(img)
def size(t, f): b = d.textbbox((0, 0), t, font=f); return b[2]-b[0], b[3]-b[1], b
tw, th, tb = size(title, title_f); gw, gh, gb = size(tag, tag_f); sw, sh, sb = size(sub, sub_f)
total = th + 30 + gh + 34 + sh
y0 = (SAFE[1]+SAFE[3])//2 - total//2
# soft white glow behind the text block so it reads on any background
glow = Image.new('L', (W, H), 0); gd = ImageDraw.Draw(glow)
gd.rounded_rectangle([cx-max(tw, sw)//2-110, y0-60, cx+max(tw, sw)//2+110, y0+total+70], radius=90, fill=205)
glow = glow.filter(ImageFilter.GaussianBlur(60))
img = Image.composite(Image.new('RGB', (W, H), (235, 246, 255)), img, glow)
d = ImageDraw.Draw(img)
NAVY, BLUE, YEL = (11, 42, 74), (25, 118, 210), (255, 196, 36)
# title with a subtle drop shadow
sh_img = Image.new('L', (W, H), 0); ImageDraw.Draw(sh_img).text((cx-tw//2-tb[0]+6, y0-tb[1]+10), title, font=title_f, fill=110)
img.paste((20, 60, 120), (0, 0), sh_img.filter(ImageFilter.GaussianBlur(8)))
d = ImageDraw.Draw(img)
d.text((cx-tw//2-tb[0], y0-tb[1]), title, font=title_f, fill=NAVY)
y = y0 + th + 30
d.text((cx-gw//2-gb[0], y-gb[1]), tag, font=tag_f, fill=BLUE)
# yellow accent bar under the tagline
y += gh + 14; d.rounded_rectangle([cx-90, y, cx+90, y+8], radius=4, fill=YEL)
y += 20
d.text((cx-sw//2-sb[0], y-sb[1]), sub, font=sub_f, fill=NAVY)
img.save(out, quality=92)
# preview with the safe area marked (for checking only)
p = img.copy(); ImageDraw.Draw(p).rectangle(SAFE, outline=(255, 0, 0), width=4)
p.resize((1280, 720)).save(out.replace('.png', '_check.jpg'), quality=80)
print('ok', out)
