import subprocess,sys,numpy as np
def load(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-vf','scale=108:192','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
    return np.frombuffer(r,np.uint8).reshape(-1,192,108).astype(float)
for p in sys.argv[1:]:
    a=load(p); d=np.abs(np.diff(a,axis=0)).mean((1,2)); m=np.array([np.median(np.r_[d[max(0,i-3):i],d[i+1:i+4]]) for i in range(len(d))])
    print(p[-10:],len(a),'repeats',int((d<.05).sum()),'min',d.min().round(2),'| sudden jumps (frame,size,usual)',[(i+1,round(d[i],1),round(m[i],1)) for i in range(len(d)) if d[i]>2.2*m[i]+4],'| stalls',[(i+1,round(d[i],1),round(m[i],1)) for i in range(len(d)) if d[i]<.35*m[i] and m[i]>3])
