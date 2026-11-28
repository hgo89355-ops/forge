"""Kokoro narration for the long lock video: one clip per line, joined with the line's gap.
Writes audio/voice.wav and audio/lines_timing.json ({id: [start, end]})."""
import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = Kokoro('/home/user/kokoro/kokoro-v1.0.onnx', '/home/user/kokoro/voices-v1.0.bin')
L = json.load(open('lines.json'))
SR = 24000; out = [np.zeros(int(0.35 * SR), np.float32)]; T = {}; t = 0.35
def trim(a, thr=0.008):
    idx = np.where(np.abs(a) > thr)[0]
    if not len(idx): return a
    return a[max(0, idx[0] - int(0.03 * SR)): idx[-1] + int(0.06 * SR)]
for l in L:
    a, sr = K.create(l['say'], voice=l.get('voice', 'am_fenrir'), speed=l.get('speed', 1.0), lang=l.get('lang', 'en-us'))
    assert sr == SR
    a = trim(a.astype(np.float32))
    if l.get('voice') == 'bm_george': a = a * 1.15
    T[l['id']] = [round(t, 3), round(t + len(a) / SR, 3)]
    out.append(a); t += len(a) / SR
    g = np.zeros(int(l.get('gap', 0.15) * SR), np.float32); out.append(g); t += len(g) / SR
v = np.concatenate(out); v = v / max(1e-6, np.abs(v).max()) * 0.89
sf.write('audio/voice.wav', v, SR)
json.dump(T, open('audio/lines_timing.json', 'w'), indent=0)
print('total', round(t, 2), 's')
