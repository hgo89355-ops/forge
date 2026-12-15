from PIL import Image, ImageDraw, ImageFont
F="/usr/share/fonts/opentype/inter/"
fb=ImageFont.truetype(F+"Inter-Bold.otf",44); fs=ImageFont.truetype(F+"Inter-SemiBold.otf",30)
W=2200; sheet=Image.new("RGB",(W,2780),(245,247,250)); d=ImageDraw.Draw(sheet)
def circ(p,s):
    im=Image.open(p).convert("RGB"); m=min(im.size)
    im=im.crop(((im.width-m)//2,(im.height-m)//2,(im.width+m)//2,(im.height+m)//2)).resize((s,s),Image.LANCZOS)
    mask=Image.new("L",(s,s),0); ImageDraw.Draw(mask).ellipse((0,0,s,s),fill=255)
    out=Image.new("RGB",(s,s),(245,247,250)); out.paste(im,(0,0),mask); return out
d.text((60,40),"PROFILE PICTURE OPTIONS (as YouTube shows them)",font=fb,fill=(11,42,74))
items=[("pfp1_logo_h_gear.png","1. Logo: H + gear (made in code)"),("pfp2_mia.png","2. Mia + glowing gear"),("pfp3_h_cutaway.png","3. 3D H, engineering cutaway")]
for i,(p,l) in enumerate(items):
    x=60+i*720; c=circ(p,560); sheet.paste(c,(x+40,130))
    sm=circ(p,88); sheet.paste(sm,(x+40,710)); d.text((x+145,735),"small size",font=fs,fill=(90,100,115))
    d.text((x+40,830),l,font=fs,fill=(11,42,74))
y=920
for p,l in [("banner1_machines.png","BANNER A: machines + body (desktop view)"),("banner2_mia.png","BANNER B: machines + Mia (desktop view)")]:
    d.text((60,y),l,font=fb,fill=(11,42,74)); b=Image.open(p).convert("RGB")
    bw=1400; bh=int(b.height*bw/b.width); sheet.paste(b.resize((bw,bh),Image.LANCZOS),(60,y+70))
    ph=b.crop((507,508,2053,931)); pw=640; sheet.paste(ph.resize((pw,int(ph.height*pw/ph.width)),Image.LANCZOS),(1500,y+70))
    d.text((1500,y+70+int(423*pw/1546)+15),"phone view (centre only)",font=fs,fill=(90,100,115))
    y+=70+bh+60
sheet.save("REBRAND_PREVIEW.jpg",quality=90); print(sheet.size,y)
