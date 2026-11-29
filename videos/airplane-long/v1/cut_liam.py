"""Cut the one Liam take (audio/liam_take.mp3) into audio/liam/<id>.wav at real silences (never inside a word), using the
whisper words of the take to find each line's last word. Owner 2026-11-29: no clipped words → every cut sits in the
longest quiet run between two lines (10 ms RMS envelope)."""
import json, re, subprocess, numpy as np, soundfile as sf
SR = 44100
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'audio/liam_take.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
A = np.frombuffer(raw, np.float32).copy()
L = json.load(open('lines.json')); W = json.load(open('audio/liam_words.json'))
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
SPECIAL = {'dollars': '000', 'rail': 'guardrail', '1903': '1903', '1010': '1010'}
ends, k = [], 0
for l in L:
    last = norm(l['say'].split()[-1]); last = SPECIAL.get(last, last)
    while k < len(W) and not norm(W[k][0]).endswith(last): k += 1
    assert k < len(W), (l['id'], last)
    ends.append(k); k += 1
HOP = int(0.01 * SR); e = np.array([np.sqrt(np.mean(A[i:i + HOP] ** 2)) for i in range(0, len(A) - HOP, HOP)])
thr = max(0.004, np.percentile(e, 20) * 2.5)
def quiet_mid(t0, t1):
    i0, i1 = max(0, int(t0 * 100)), min(len(e) - 1, int(t1 * 100)); best, cur, bs = (0, i0), 0, i0
    for i in range(i0, i1 + 1):
        if e[i] < thr:
            if cur == 0: bs = i
            cur += 1
            if cur > best[0]: best = (cur, bs)
        else: cur = 0
    return (best[1] + best[0] / 2) / 100 if best[0] else (t0 + t1) / 2
bounds = [0.0]
for j in range(len(L) - 1):
    a = W[ends[j]][2]; b = W[ends[j] + 1][1]
    bounds.append(quiet_mid(a - 0.05, b + 0.05))
bounds.append(len(A) / SR)
for j, l in enumerate(L):
    sf.write(f"audio/liam/{l['id']}.wav", A[int(bounds[j] * SR): int(bounds[j + 1] * SR)], SR)
    l['voice'] = 'liam'; l['tempo'] = 1.1
json.dump(L, open('lines.json', 'w'), indent=1)
print('cut', len(L), 'lines')
