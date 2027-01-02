"""ONE continuous take -> OUT.mp3 + OUT_words.json.  python one_take.py RAW.wav RAW_words.json GAPS.json OUT
GAPS.json: {"gaps": {"word number": seconds of silence after it}, "cap": .14, "speed": 1.15}. RAW_words.json: [[word, start, end], ...] and is also the script.
Gaps are set to an exact real length: silence the take already has is trimmed or topped up, so a pause is never too long or too short."""
import json, re, subprocess, sys, os, difflib, numpy as np
C = json.load(open(sys.argv[3])); OUT = sys.argv[4]; SR = 44100; TARGET = C.get('target', 39.0); BIAS = float(os.environ.get('BIAS', 0))      # speech recognition marks word starts ~0.1 s early (measured on flow_v8)
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).copy()
R = json.load(open(sys.argv[2])); T = [q[0].replace('on...', 'on,') for q in R]; nz = lambda s: re.sub(r"[^a-z']", '', s.lower())
W = [None]*len(T)
for i, j, n in difflib.SequenceMatcher(None, [nz(s) for s in T], [nz(r[0]) for r in R], False).get_matching_blocks():
    for k in range(n): W[i+k] = [min(R[j+k][1]+BIAS, R[j+k][2]-.02), R[j+k][2]]
miss = [T[i] for i in range(len(T)) if W[i] is None]; print('words heard %d of %d, not matched: %s' % (len(T)-len(miss), len(T), miss))
if len(miss) > 8: sys.exit('the take does not say the script')
i = 0
while i < len(T):      # spread unmatched words over the space between their neighbours
    if W[i] is None:
        j = i
        while j < len(T) and W[j] is None: j += 1
        a = W[i-1][1] if i else 0; b = W[j][0] if j < len(T) else len(x)/SR
        for k in range(i, j): W[k] = [a + (b-a)*(k-i)/(j-i), a + (b-a)*(k-i+1)/(j-i)]
        i = j
    i += 1
# wanted silence AFTER word n, real seconds (owner's notes)
G = {int(k): v for k, v in C['gaps'].items()}; CAP = C.get('cap', .14)      # CAP: longest silence anywhere else
H = int(.005*SR); e = np.sqrt(np.convolve(x**2, np.ones(2*H)/(2*H), 'same')); TH = np.percentile(e, 95)*.03
def quiet(i):      # the silent stretch between word i and i+1 (1-based), in samples
    a, b = int((W[i-1][0]+W[i-1][1])/2*SR), int((W[i][0]+min(W[i][1], W[i][0]+.12))/2*SR); q = e[a:b] < TH; best = (0, 0); s = None
    for k in range(len(q)+1):
        if k < len(q) and q[k]: s = k if s is None else s
        elif s is not None:
            if k-s > best[1]-best[0]: best = (s, k)
            s = None
    if best[1] == best[0]: m = a + int(np.argmin(e[a:b])); return m, m
    return a+best[0], a+best[1]
Q = {i: quiet(i) for i in range(1, len(T))}; on = int(np.argmax(e > TH)); start = max(0, on-int(.02*SR)); last = len(x) - int(np.argmax(e[::-1] > TH)) + int(.04*SR)
sil = lambda i: (Q[i][1]-Q[i][0])/SR
speech = (last-start)/SR - sum(max(0, sil(i)-(0 if i in G else CAP)) for i in Q if i in G or sil(i) > CAP); real = sum(G.values())
SPEED = C.get('speed', 0) or min(1.25, max(1.0, speech/(TARGET-real))); print('take %.2f s, speed %.3f' % (len(x)/SR, SPEED))
out = []; cut = []; s = start; t = 0; shift = [(start, start)]; F = int(.006*SR)
for i in Q:
    want = G.get(i, None); g = sil(i)
    if want is None and g*1.0 <= CAP*SPEED: continue
    n = int((want if want is not None else CAP)*SPEED*SR); a, b = Q[i]; keep = min(n, b-a); l = a + keep//2; r = b - (keep - keep//2)
    c = x[s:l].copy(); c[:F] *= np.linspace(0, 1, F); c[-F:] *= np.linspace(1, 0, F); out += [c, np.zeros(n-keep, np.float32)]; t += len(c)+n-keep; s = r; shift.append((r, r-t))
c = x[s:last].copy(); c[:F] *= np.linspace(0, 1, F); c[-F:] *= np.linspace(1, 0, F); out.append(c); y = np.concatenate(out)
def new(sec): p = sec*SR; o = [d for r, d in shift if r <= p+int(.06*SR)] or [start]; return max(0, (p-o[-1])/SR/SPEED)
starts = [max(W[0][0], start/SR)] + [Q[i][1]/SR if sil(i) > .03 else W[i][0] for i in Q]; ends = [Q[i][0]/SR if sil(i) > .03 else W[i-1][1] for i in Q] + [last/SR]
N = [[T[i], round(new(starts[i]), 3), 0] for i in range(len(T))]
for i in range(len(T)): N[i][2] = round(max(N[i][1]+.03, N[i+1][1] - (G.get(i+1, min(sil(i+1)/SPEED, CAP))) if i < len(T)-1 else len(y)/SR/SPEED), 3)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-af', f'atempo={SPEED},loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', str(SR), '-b:a', '192k', OUT + '.mp3'], input=y.astype(np.float32).tobytes(), check=True)
json.dump(N, open(OUT + '_words.json', 'w')); print('length %.2f' % (len(y)/SR/SPEED)); print('gaps', {T[i-1]: (round(sil(i), 2), G[i]) for i in G}); 
