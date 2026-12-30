"""Soft red glow + caption.  python finish.py in.png out.png "TOP TEXT" "yellow words" y(0-1) size(0-1)"""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
i, o, txt, yel, y, sz = sys.argv[1:7]; im = Image.open(i).convert('RGB'); W, H = im.size; a = np.asarray(im).astype(float) / 255
m = np.clip((a[..., 0] - np.maximum(a[..., 1], a[..., 2]) - .62) * 3.5, 0, 1); g = Image.fromarray((m * 255).astype('uint8'))
for r, k in ((.008, .55), (.028, .45)): a[..., 0] += np.asarray(g.filter(ImageFilter.GaussianBlur(W * r))) / 255 * k; a[..., 1] += np.asarray(g.filter(ImageFilter.GaussianBlur(W * r))) / 255 * k * .06
im = Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')); d = ImageDraw.Draw(im); f = ImageFont.truetype(sys.argv[7], int(W * float(sz)))
Y = H * float(y)
for line in txt.split('|'):
    ws = line.split(); sp = d.textlength(' ', font=f); x = (W - sum(d.textlength(w, font=f) for w in ws) - sp * (len(ws) - 1)) / 2
    for w in ws: d.text((x, Y), w, font=f, fill=(255, 209, 40) if w in yel.split() else 'white', stroke_width=int(W * .009), stroke_fill=(12, 14, 20)); x += d.textlength(w, font=f) + sp
    Y += W * float(sz) * 1.12
im.save(o, quality=93)
