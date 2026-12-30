from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
FT='/usr/share/fonts/opentype/inter/Inter-Black.otf'
def led(lines, width=880, amber=(255,176,32)):
    """overhead motorway message board: lines = [(text, colour or None)]; every line fits"""
    f0=ImageFont.truetype(FT,17); cols=int(max(max(f0.getlength(t) for t,_ in lines)+8, 106)); cell=width/cols
    f=ImageFont.truetype(FT,17); rows=20*len(lines)+3; m=Image.new('L',(cols,rows),0); c=np.zeros((rows,cols,3))
    for i,(t,k) in enumerate(lines):
        L=Image.new('L',(cols,rows),0); d=ImageDraw.Draw(L); d.fontmode='1'; w=d.textlength(t,font=f); d.text(((cols-w)//2,1+i*20),t,font=f,fill=255); a=np.asarray(L)>0; c[a]=k or amber; m.paste(255,mask=Image.fromarray((a*255).astype(np.uint8)))
    on=np.asarray(m)>0; S=2; W,H=int(cols*cell*S),int(rows*cell*S); dots=Image.new('RGB',(W,H),(13,14,16)); d=ImageDraw.Draw(dots); r=cell*S*.42
    for y in range(rows):
        for x in range(cols): cx,cy=(x+.5)*cell*S,(y+.5)*cell*S; d.ellipse((cx-r,cy-r,cx+r,cy+r),fill=tuple(int(v) for v in c[y,x]) if on[y,x] else (27,28,31))
    dots=dots.resize((W//S,H//S),Image.LANCZOS); glow=np.asarray(dots.filter(ImageFilter.GaussianBlur(11))).astype(float); g=np.clip(np.asarray(dots).astype(float)+np.clip(glow-22,0,255)*.75,0,255).astype(np.uint8)
    p=26; q=Image.new('RGBA',(W//S+2*p,H//S+2*p),(0,0,0,0)); d=ImageDraw.Draw(q); d.rounded_rectangle((0,0,q.width-1,q.height-1),24,fill=(44,47,52,255),outline=(92,97,104,255),width=5); q.paste(Image.fromarray(g),(p,p)); return q
def place(im, s, y=150, drop=0):
    x=(im.width-s.width)//2; d=ImageDraw.Draw(im); y-=drop
    if y > -10:
      for px in (x+150,x+s.width-190): d.rectangle((px,-10,px+40,y+20),fill=(70,74,80)); d.rectangle((px,-10,px+9,y+20),fill=(118,123,130))
    sh=Image.new('L',im.size,0); ImageDraw.Draw(sh).rounded_rectangle((x+8,y+16,x+s.width+8,y+s.height+16),24,fill=110); im.paste((0,0,0),(0,0),sh.filter(ImageFilter.GaussianBlur(14))); im.paste(s,(x,y),s)
