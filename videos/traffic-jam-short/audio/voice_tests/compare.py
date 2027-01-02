import subprocess,numpy as np
from PIL import Image,ImageDraw,ImageFont
SR=44100; rd=lambda p,*a: np.frombuffer(subprocess.run(['ffmpeg','-v','error',*a,'-i',p,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).copy()
cur=rd('/home/user/forge/videos/traffic-jam-short/audio/flow_v8.mp3')
import json; W=json.load(open('/home/user/forge/videos/traffic-jam-short/audio/words_v8.json')); T=W[49][2]+.05; cur=cur[:int(T*SR)]; print('current',round(T,2))
a=rd('alex.wav'); o=[];s=0      # Alex ran the sentences together: add the same small pauses
for t,g in ((1.99,.42),(2.45,.26),(3.187,.42),(6.80,.12),(7.303,.18)): e=int(t*SR); o+=[a[s:e],np.zeros(int(g*SR),np.float32)]; s=e
a=np.concatenate(o+[a[s:]]); a.tofile('alex.f32')
def fit(args,d): sp=max(1,d/T); print(args[-1],'speed x%.2f'%sp); return np.frombuffer(subprocess.run(['ffmpeg','-v','error',*args,'-af',f'atempo={sp}','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).copy()
V=[cur,fit(['-f','f32le','-ac','1','-ar',str(SR),'-i','alex.f32'],len(a)/SR),fit(['-i','dan.wav'],15.74),fit(['-i','story.wav'],13.42)]
def lv(x): e=np.sqrt(np.convolve(x**2,np.ones(4410)/4410,'same')); return np.sqrt(np.mean(x[e>e.max()*.15]**2))
N=[('1','CURRENT','Everygen'),('2','ALEX','casual, relaxed'),('3','DAN DAN','lively storyteller'),('4','STORY NARRATOR','deep, steady')]; F=lambda s,b='ExtraBold': ImageFont.truetype(f'/usr/share/fonts/opentype/inter/Inter-{b}.otf',s)
bg=Image.open('/home/user/w/out/n/0084.png').convert('RGB').resize((720,1280)); L=[];A=[]
for i,(v,(n,t,sub)) in enumerate(zip(V,N)):
    x=np.concatenate([np.zeros(int(.5*SR)),v*.112/lv(v),np.zeros(int(.7*SR))]).astype(np.float32); A.append(np.clip(x,-.95,.95)); im=bg.copy(); d=ImageDraw.Draw(im)
    d.rectangle((0,60,720,430),fill=(14,16,20)); d.text((360,150),n,font=F(130),fill=(255,209,40),anchor='mm'); d.text((360,275),t,font=F(64),fill='white',anchor='mm'); d.text((360,355),sub,font=F(38,'Bold'),fill=(190,195,205),anchor='mm'); im.save(f'c{i}.png'); L.append(f"file 'c{i}.png'\nduration {len(x)/SR:.4f}"); print(t,round(len(x)/SR,2),'peak',round(float(np.abs(x).max()),2))
open('l.txt','w').write('\n'.join(L)+"\nfile 'c3.png'\n"); np.concatenate(A).tofile('all.f32')
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-i','l.txt','-f','f32le','-ac','1','-ar',str(SR),'-i','all.f32','-vf','fps=24','-c:v','libx264','-crf','20','-preset','fast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart','/home/user/compare/voice_samples.mp4'],check=True)
