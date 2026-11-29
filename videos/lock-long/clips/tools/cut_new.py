"""Cut the new-lines take into audio/new/<id>.wav (pauses inside a line shrunk to 0.28 s), then word-time each line."""
import json, subprocess, sys, numpy as np, soundfile as sf
SR = 48000
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
a = np.frombuffer(raw, np.float32).copy()
CUTS = {'c1': (0.0, 3.36), 'c2': (3.96, 7.14), 'c3': (7.66, 10.4), 'c4': (10.98, 11.62)}
win = int(0.02 * SR)
def shrink(x, maxgap=0.28, thr=0.012):
    e = np.array([np.abs(x[i:i + win]).max() for i in range(0, len(x), win)])
    loud = e > thr; out = []; i = 0
    while i < len(loud):
        j = i
        while j < len(loud) and loud[j] == loud[i]: j += 1
        seg = x[i * win: j * win]
        if not loud[i] and 0 < i and j < len(loud) and (j - i) * 0.02 > maxgap:
            k = int(maxgap * SR); seg = np.concatenate([seg[:k // 2], seg[-(k - k // 2):]])
        out.append(seg); i = j
    return np.concatenate(out)
for k, (s, e) in CUTS.items():
    x = a[max(0, int((s - 0.06) * SR)): int((e + 0.1) * SR)]
    idx = np.where(np.abs(x) > 0.01)[0]; x = x[max(0, idx[0] - int(0.03 * SR)): idx[-1] + int(0.06 * SR)]
    x = shrink(x); sf.write(f'audio/new/{k}.wav', x, SR); print(k, round(len(x) / SR, 2), 's')
