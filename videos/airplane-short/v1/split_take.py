"""Cut the one ElevenLabs take (audio/take1.mp3) into audio/liam/<id>.wav (inner pauses ≤ 0.2 s) and write lines.json."""
import json, subprocess, numpy as np, soundfile as sf
SR=44100
raw=subprocess.run(['ffmpeg','-v','error','-i','audio/take1.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
a=np.frombuffer(raw,np.float32).copy()
L=[('a1',0.0,2.56,"Thirty-five thousand feet up, the plane suddenly drops.","35,000 feet up, the plane suddenly drops.",0.45),
('a2',3.42,6.08,"And then, just like that, it's smooth again.",None,0.4),
('a3',7.24,7.58,"But wait.",None,0.22),
('a3b',8.7,10.42,"This plane weighs almost four hundred tons.","This plane weighs almost 400 tons.",0.2),
('a3c',11.54,12.58,"How is it even staying up?",None,0.35),
('a4',13.2,13.76,"Look at the wing.",None,0.2),
('a4b',14.3,15.96,"It's tilted up a little, and it's curved.",None,0.3),
('a5',16.76,20.68,"Racing forward at over five hundred miles an hour, it throws a huge river of air downward.","Racing forward at over 500 miles an hour, it throws a huge river of air downward.",0.3),
('a6',21.3,23.56,"Push air down, and the air pushes the wing up.",None,0.2),
('a6b',24.6,25.28,"That's lift.",None,0.38),
('a7',26.52,31.04,"On top, the air speeds up and the pressure drops, so the wing gets pulled up too.",None,0.38),
('a8',32.26,33.5,"Turbulence is just rough air.",None,0.22),
('a8b',34.5,36.36,"For a moment, the lift jumps up and down.",None,0.2),
('a8c',37.24,38.28,"That's the drop you feel.",None,0.35),
('a9',39.0,43.12,"But the wing never stops throwing air down, and it's built to take far bigger hits than that.",None,0.4),
('a10',44.2,47.14,"Now Otto knows all of this, so he's totally calm.",None,0.18),
('a10b',48.36,49.0,"Until,",None,0.0)]
win=int(0.02*SR)
def shrink(x,maxgap=0.2,thr=0.012):
    e=np.array([np.abs(x[i:i+win]).max() for i in range(0,len(x),win)]); loud=e>thr; out=[]; i=0
    while i<len(loud):
        j=i
        while j<len(loud) and loud[j]==loud[i]: j+=1
        seg=x[i*win:j*win]
        if not loud[i] and 0<i and j<len(loud) and (j-i)*0.02>maxgap:
            k=int(maxgap*SR); seg=np.concatenate([seg[:k//2],seg[-(k-k//2):]])
        out.append(seg); i=j
    return np.concatenate(out)
lines=[]
for id_,s,e,say,show,gap in L:
    x=a[max(0,int((s-0.06)*SR)):int((e+0.1)*SR)]
    sf.write(f'audio/liam/{id_}.wav',shrink(x),SR)
    d={'id':id_,'say':say,'gap':gap,'voice':'liam','tempo':1.2}
    if show: d['show']=show
    lines.append(d)
json.dump(lines,open('lines.json','w'),indent=1)
