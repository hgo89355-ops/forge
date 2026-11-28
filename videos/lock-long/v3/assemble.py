"""ViewMax voices (Liam narrator, Brian = King, Alex = Otto): join audio/liam/<id>.wav with each line's gap → audio/voice.wav + lines_timing.json."""
import json, os, subprocess, numpy as np, soundfile as sf
L = json.load(open('lines.json')); SR = 44100
def trim(a, thr=0.01):
    idx = np.where(np.abs(a) > thr)[0]
    return a if not len(idx) else a[max(0, idx[0] - int(0.03 * SR)): idx[-1] + int(0.06 * SR)]
out = [np.zeros(int(0.35 * SR), np.float32)]; T = {}; t = 0.35
for l in L:
    src = f"audio/liam/{l.get('clip', l['id'])}.wav"; tp = l.get('tempo', 1.0)
    if tp != 1.0:   # speed up without changing pitch
        os.makedirs('audio/fast', exist_ok=True); dst = f"audio/fast/{l['id']}.wav"
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-filter:a', f'atempo={tp}', '-ar', str(SR), dst], check=True); src = dst
    a, sr = sf.read(src, dtype='float32'); assert sr == SR
    if a.ndim > 1: a = a.mean(1)
    a = trim(a); T[l['id']] = [round(t, 3), round(t + len(a) / SR, 3)]
    out.append(a); t += len(a) / SR
    g = np.zeros(int(l.get('gap', 0.15) * SR), np.float32); out.append(g); t += len(g) / SR
v = np.concatenate(out); v = v / max(1e-6, np.abs(v).max()) * 0.89
sf.write('audio/voice.wav', v, SR); json.dump(T, open('audio/lines_timing.json', 'w'), indent=0)
print('total', round(t, 2), 's')
