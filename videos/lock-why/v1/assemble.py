"""Lock 'why' Short: old Liam lines (lock-long v3, already 1.1x) + 4 new vidIQ Liam lines → audio/voice.wav + audio/timing.json."""
import json, os, subprocess, numpy as np, soundfile as sf
SR = 44100; CLIP = {l['id']: l.get('clip', l['id']) for l in json.load(open('../../lock-long/v3/lines.json'))}; OLD = '../../lock-long/v3/audio/fast'
SEQ = [('N1',.25),('y2',.3),('N2',.2),('n3',.12),('n3b',.25),('n4b',.12),('n4c',.25),('n5',.12),('n5b',.35),
 ('b1',.12),('b2b',.3),('b5',.1),('b5b',.3),('s1',.12),('s2',.1),('s2c',.25),('s4b',.35),
 ('w2',.1),('N3',.25),('w3d',.25),('w3e',.4),('y3',.1),('y3b',.2),('y4',.3),
 ('y5',.1),('y5b',.08),('y5c',.2),('y6',.15),('y6c',.25),('y7',.1),('y7b',.4),
 ('N4',.15),('p2',.1),('p2b',.3),('p3',.1),('p4',.25),('p5',.35)]
def trim(a, thr=0.01):
    idx = np.where(np.abs(a) > thr)[0]
    return a if not len(idx) else a[max(0, idx[0] - int(0.03 * SR)): idx[-1] + int(0.06 * SR)]
def load(i):
    if i.startswith('N'):
        dst = f'audio/new/{i}.fast.wav'
        subprocess.run(['ffmpeg','-v','error','-y','-i',f'audio/new/{i}.mp3','-filter:a','atempo=1.1','-ar',str(SR),'-ac','1',dst],check=True); src = dst
    else:
        src = f'{OLD}/{i}.wav'
        if not os.path.exists(src): src = '../../lock-long/v3/audio/liam/' + CLIP.get(i, i) + '.wav'
    a, sr = sf.read(src, dtype='float32'); assert sr == SR, (src, sr)
    return a.mean(1) if a.ndim > 1 else a
rms = lambda a: float(np.sqrt(np.mean(a[np.abs(a) > 0.02] ** 2)))
ref = np.median([rms(trim(load(i))) for i, _ in SEQ if not i.startswith('N')])
out = [np.zeros(int(0.12 * SR), np.float32)]; T = {}; t = 0.12
for i, g in SEQ:
    a = trim(load(i))
    if i.startswith('N'): a = a * (ref / rms(a))
    T[i] = [round(t, 3), round(t + len(a) / SR, 3)]; out.append(a); t += len(a) / SR
    out.append(np.zeros(int(g * SR), np.float32)); t += g
v = np.concatenate(out); v = v / max(1e-6, np.abs(v).max()) * 0.89
sf.write('audio/voice.wav', v, SR); json.dump(T, open('audio/timing.json', 'w'), indent=0)
print('total', round(t, 2), 's')
