# Our own test board: arrows and words drawn over the stills from still.py. a2/a3.jpg are the other channel's preview frames: local only, never commit them.
from PIL import Image, ImageDraw, ImageFont
import math
O='/home/user/w/iw/'; W,H=540,960
F=lambda s,b='Black': ImageFont.truetype(__import__('glob').glob(f'/usr/share/fonts/opentype/inter/Inter-{b}.otf')[0],s)
Y=(255,210,40); WH=(255,255,255); RED=(240,40,30)
def txt(d,y,s,size,col=WH):
    f=F(size); w=d.textlength(s,font=f); d.text(((W-w)/2,y),s,font=f,fill=col,stroke_width=max(4,size//11),stroke_fill=(10,10,12))
def arrow(d,pts,w,col):
    # pts = curve points, head at the end
    a,b=pts[-2],pts[-1]; an=math.atan2(b[1]-a[1],b[0]-a[0])
    for ww,c,g in ((w+10,(10,10,12),6),(w,col,0)):
        d.line(pts,fill=c,width=ww,joint='curve'); L=w*2.1+g*1.6; q=w*1.35+g*1.4; e=(b[0]+math.cos(an)*L,b[1]+math.sin(an)*L); s=(b[0]-math.cos(an)*g,b[1]-math.sin(an)*g)
        d.polygon([e,(s[0]-math.sin(an)*q,s[1]+math.cos(an)*q),(s[0]+math.sin(an)*q,s[1]-math.cos(an)*q)],fill=c)
def arc(cx,cy,rx,ry,a0,a1): return [(cx+rx*math.cos(math.radians(a0+(a1-a0)*i/24)),cy+ry*math.sin(math.radians(a0+(a1-a0)*i/24))) for i in range(25)]
def fr(n): return Image.open(O+n+'.png').convert('RGB')
sh=[]
def add(n,cap,fn):
    im=fr(n); d=ImageDraw.Draw(im); fn(d); sh.append((im,cap))
def f1(d): txt(d,70,'STUCK?',86); txt(d,165,'PUNCH IT!',86,Y)
add('first','1  FIRST FRAME (hook)',f1)
add('spanner','2  By hand: it will not move',lambda d:(txt(d,70,'NOPE.',92),arrow(d,[(500,560),(480,520),(452,484)],16,RED)))
add('kick','3  Strong drill: it twists YOU',lambda d:(txt(d,70,'OW!',92,Y),arrow(d,arc(330,335,150,75,-15,70),18,RED)))
add('climb','4  The hammer climbs, spring squeezed',lambda d:(txt(d,760,'HIGHER...',80),arrow(d,[(485,560),(485,480),(485,400)],16,Y)))
def f5(d): txt(d,745,'WHAM!',104,Y)
add('hit','5  It slips free and hits sideways',f5)
def f6(d):
    txt(d,70,'YOU: SMALL PUSH',46); txt(d,800,'NUT: BIG PUNCH',50,Y); arrow(d,arc(400,318,42,24,-15,80),8,WH) ; arrow(d,arc(205,715,120,36,165,40),20,Y)
add('calm','6  Why your arm is fine',f6)
def f7(d): txt(d,70,'POP!',104,Y); txt(d,800,'HITS: 60',70)
add('off','7  Only now the nut comes off',f7)
add('first','8  LAST FRAME = first frame (loop)',lambda d:None)
pad=14; ch=54; B=Image.new('RGB',(4*W+5*pad,2*(H+ch)+3*pad),(20,22,26)); d=ImageDraw.Draw(B)
for i,(im,c) in enumerate(sh):
    x=pad+(i%4)*(W+pad); y=pad+(i//4)*(H+ch+pad); d.text((x+6,y+10),c,font=F(26,'Bold'),fill=WH); B.paste(im,(x,y+ch)); im.save(O+f'f{i+1}.jpg',quality=92)
B.save('/home/user/compare/wrench_story.jpg',quality=90)
# side by side with the two proven videos
def fit(p):
    im=Image.open(p).convert('RGB'); r=max(W/im.width,H/im.height); im=im.resize((round(im.width*r),round(im.height*r))); l=(im.width-W)//2; t=(im.height-H)//2; return im.crop((l,t,l+W,t+H))
S=[(fit(O+'a2.jpg'),'THEIRS: 714K views, 3.3K subs',WH),(sh[3][0],'OURS',Y),(fit(O+'a3.jpg'),'THEIRS',WH),(sh[4][0],'OURS',Y)]
B=Image.new('RGB',(4*W+5*pad,H+ch+2*pad),(20,22,26)); d=ImageDraw.Draw(B)
for i,(im,c,k) in enumerate(S): x=pad+i*(W+pad); d.text((x+6,pad+10),c,font=F(28,'Bold'),fill=k); B.paste(im,(x,pad+ch))
B.save('/home/user/compare/wrench_vs_714k.jpg',quality=90)
