"""Scratch narration with the free local Kokoro voice (until the owner picks the final voice): one clip per line in
audio/kokoro/<id>.wav, joined with each line's gap → audio/voice.wav + audio/lines_timing.json ({id: [start, end]})."""
import json, os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = Kokoro('/home/user/kokoro/kokoro-v1.0.onnx', '/home/user/kokoro/voices-v1.0.bin')
L = json.load(open('lines.json')); SR = 24000; os.makedirs('audio/kokoro', exist_ok=True)
def trim(a, thr=0.008):
    i = np.where(np.abs(a) > thr)[0]; return a if not len(i) else a[max(0, i[0] - int(0.03 * SR)): i[-1] + int(0.06 * SR)]
LEAD = 1.35  # the fall + laugh play first, voice comes in after
out = [np.zeros(int(LEAD * SR), np.float32)]; T = {}; t = LEAD
for l in L:
    a, sr = K.create(l['say'], voice=l['voice'], speed=l['speed'], lang='en-us'); a = trim(a.astype(np.float32))
    sf.write(f"audio/kokoro/{l['id']}.wav", a, SR)
    T[l['id']] = [round(t, 3), round(t + len(a) / SR, 3)]; out.append(a); t += len(a) / SR
    g = np.zeros(int(l['gap'] * SR), np.float32); out.append(g); t += len(g) / SR
v = np.concatenate(out); v = v / max(1e-6, np.abs(v).max()) * 0.89
sf.write('audio/voice.wav', v, SR); json.dump(T, open('audio/lines_timing.json', 'w'), indent=0)
print('total', round(t, 2), 's')
