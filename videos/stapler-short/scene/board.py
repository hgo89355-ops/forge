# Our own test board: arrows and words over the stills from still.py. The other channels' preview frames stay local, never commit them.
import re
src=open('/home/user/forge/videos/impact-wrench-short/scene/board.py').read(); exec(src[:src.index("def fr(n)")].replace("O='/home/user/w/iw/'","O='/home/user/w/iw/st/'"))
def fr(n): return Image.open(O+n+'.png').convert('RGB')
sh=[]
def add(n,cap,fn): im=fr(n); fn(ImageDraw.Draw(im)); sh.append((im,cap))
add('first','1  FIRST FRAME (hook)',lambda d:(txt(d,610,'A BLADE...',82),txt(d,705,'AND A SECRET',66,Y)))
add('chop','2  The blade drops and snaps one off',lambda d:(txt(d,700,'CHOP!',104,Y),arrow(d,[(470,190),(470,270)],18,RED)))
add('slip','3  Straight legs hold nothing',lambda d:txt(d,790,'OH NO.',96))
add('cut','4  Two grooves curl the legs in',lambda d:(txt(d,740,'LOCKED!',90,Y),arrow(d,arc(170,655,40,22,170,20),12,WH),arrow(d,arc(310,672,40,22,10,160),12,WH)))
add('rip','5  Wrong page? There goes the corner',lambda d:txt(d,60,'RIP!',110,Y))
add('turn','6  THE SECRET: the plate turns',lambda d:(txt(d,60,'SPIN IT!',96,Y),arrow(d,arc(255,520,235,150,150,60),20,WH)))
add('out','7  Now the legs bend out: pulls right out',lambda d:(txt(d,730,'SLIDES OUT!',72,Y),arrow(d,[(400,590),(400,480)],18,WH)))
add('first','8  LAST FRAME = first frame (loop)',lambda d:None)
pad=14; ch=54
B=Image.new('RGB',(4*W+5*pad,2*(H+ch)+3*pad),(20,22,26)); d=ImageDraw.Draw(B)
for i,(im,c) in enumerate(sh): x=pad+(i%4)*(W+pad); y=pad+(i//4)*(H+ch+pad); d.text((x+6,y+10),c,font=F(25,'Bold'),fill=WH); B.paste(im,(x,y+ch))
B.save('/home/user/compare/stapler_story.jpg',quality=90)
def fit(p):
    im=Image.open(p).convert('RGB'); r=max(W/im.width,H/im.height); im=im.resize((round(im.width*r),round(im.height*r))); l=(im.width-W)//2; return im.crop((l,0,l+W,H))
R='/home/user/w/iw/NR2WLoxadOc'; S=[(fit(R+'2.jpg'),'THEIRS: 3.8M views, 27K subs',WH),(sh[1][0],'OURS',Y),(fit(R+'3.jpg'),'THEIRS',WH),(sh[5][0],'OURS',Y)]
B=Image.new('RGB',(4*W+5*pad,H+ch+2*pad),(20,22,26)); d=ImageDraw.Draw(B)
for i,(im,c,k) in enumerate(S): x=pad+i*(W+pad); d.text((x+6,pad+10),c,font=F(28,'Bold'),fill=k); B.paste(im,(x,pad+ch))
B.save('/home/user/compare/stapler_vs_3_8M.jpg',quality=90)
