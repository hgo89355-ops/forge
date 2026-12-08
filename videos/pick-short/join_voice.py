"""Join audio/<dir>/<id>.wav (any voice source) with each line's gap from lines.json
-> audio/voice.wav + audio/lines_timing.json. Usage: python join_voice.py brian"""
import json, sys, numpy as np, soundfile as sf, librosa
SR = 24000; d = sys.argv[1]
L = json.load(open('lines.json'))
import os; LEAD = float(os.environ.get("LEAD", 0.3))
out = [np.zeros(int(LEAD * SR), np.float32)]; T = {}; t = LEAD
for l in L:
    a, sr = sf.read(f'audio/{d}/{l["id"]}.wav', dtype='float32')
    if a.ndim > 1: a = a.mean(1)
    if sr != SR: a = librosa.resample(a, orig_sr=sr, target_sr=SR)
    T[l['id']] = [round(t, 3), round(t + len(a) / SR, 3)]; out.append(a); t += len(a) / SR
    g = np.zeros(int(l['gap'] * SR), np.float32); out.append(g); t += len(g) / SR
v = np.concatenate(out); v = v / max(1e-6, np.abs(v).max()) * 0.95
sf.write('audio/voice.wav', v, SR); json.dump(T, open('audio/lines_timing.json', 'w'), indent=0)
print(T, 'total', round(t, 2))
