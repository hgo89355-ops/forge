"""Re-cut the escalator-long voice lines from the two Liam takes at real SILENCES (owner 2026-11-29: words were clipped at line
starts, e.g. "Otto has ridden" → "has ridden", "Staff" → "half"). Boundary = middle of the longest quiet run between two
sentences (10 ms RMS envelope), never inside a word. Writes audio/liam/<id>.wav (44.1 kHz). Lines cut by the owner (brandy,
coffee) are simply not mapped."""
import json, numpy as np, soundfile as sf, subprocess
SR = 44100
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()
HOP = int(0.01 * SR)
def env(a): return np.array([np.sqrt(np.mean(a[i:i + HOP] ** 2)) for i in range(0, len(a) - HOP, HOP)])
def cut_between(e, t_end, t_start, thr):
    """middle of the longest quiet run in [t_end - 0.15, t_start + 0.15] (seconds)"""
    i0, i1 = max(0, int((t_end - 0.15) * 100)), min(len(e) - 1, int((t_start + 0.15) * 100))
    best, cur, bs = (0, i0), 0, i0
    for i in range(i0, i1 + 1):
        if e[i] < thr: 
            if cur == 0: bs = i
            cur += 1
            if cur > best[0]: best = (cur, bs)
        else: cur = 0
    n, s = best
    return (s + n / 2) / 100 if n else (t_end + t_start) / 2
def sentences(fn): return [(s[0][1], s[-1][2], s) for s in json.load(open(fn))]
FULL, ADD = load('audio/full.wav'), load('audio/add.wav')
plans = {
  'full': (FULL, sentences('audio/sentences.json'), ['h1', 'h2', 'h3', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 't0', 't1', 't2', 't3', 't4', None, 't6', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8', 'x1', 'x2', 'x3', 'x4', None, None, 'x7', 'x8', '+x8', 'x9', 'p1']),
  'add': (ADD, sentences('audio/add_sentences.json'), ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 'r1', 'r2', 'r3', 'r4', 'r5']),
}
for name, (A, S, ids) in plans.items():
    e = env(A); thr = max(0.004, np.percentile(e, 20) * 2.5)
    bounds = [0.0] + [cut_between(e, S[i][1], S[i + 1][0], thr) for i in range(len(S) - 1)] + [len(A) / SR]
    segs = {}
    for i, k in enumerate(ids):
        if k is None: continue
        if k.startswith('+'): segs[k[1:]][1] = bounds[i + 1]; continue
        segs[k] = [bounds[i], bounds[i + 1]]
    # h2: the owner cut the brandy part → end at the silence after "shoes,"
    if 'h2' in segs:
        ws = S[1][2]; k = next(j for j, w in enumerate(ws) if w[0].startswith('shoes'))
        segs['h2'][1] = cut_between(e, ws[k][2], ws[k + 1][1], thr)
    for k, (a, b) in segs.items():
        x = A[int(a * SR): int(b * SR)]
        sf.write(f'audio/liam/{k}.wav', x, SR)
        print(name, k, round(a, 2), round(b, 2))
