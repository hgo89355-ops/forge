import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = Kokoro('/home/user/kokoro/kokoro-v1.0.onnx', '/home/user/kokoro/voices-v1.0.bin')
SR=24000
def trim(a, thr=0.008):
    i=np.where(np.abs(a)>thr)[0]; return a if not len(i) else a[max(0,i[0]-int(.03*SR)):i[-1]+int(.06*SR)]
lines={'A':["When the whole class laughs...","watch where everyone looks."],
       'B':["The second the teacher fell...","everyone looked at their crush."],
       'C':["When everyone laughs...","the first person you look at...","is your crush."]}
for k,parts in lines.items():
    out=[]
    for p in parts:
        a,_=K.create(p,voice='am_fenrir',speed=1.0,lang='en-us'); out+= [trim(a.astype(np.float32)), np.zeros(int(.28*SR),np.float32)]
    v=np.concatenate(out[:-1]); sf.write(f'intros/vo_{k}.wav', v/np.abs(v).max()*0.9, SR); print(k, round(len(v)/SR,2),'s')
