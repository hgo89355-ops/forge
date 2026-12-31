"""One continuous take + small breaths + 1.15x -> audio/flow_v8.mp3 and words_v8.json.  Pauses are cut at the quietest point between two words."""
import json, subprocess, numpy as np, re, os
D = os.path.dirname(os.path.abspath(__file__)); A = D + '/../audio'; SR = 44100; SPEED = 1.15
rd = lambda f: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', A + f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).copy()
x, x2 = rd('/flow_raw.wav'), rd('/tail_raw.wav'); W = json.load(open(A + '/flow_raw_words.json'))[:136]; W2 = json.load(open(A + '/tail_raw_words.json'))
rms = lambda q: np.sqrt(np.mean(q[np.abs(q) > .02]**2)); cutA, cutB = int((W[-1][2]+.012)*SR), int((3.518+3.553)/2*SR); x2 = x2 * rms(x)/rms(x2); off = cutA/SR - cutB/SR      # new last sentence ("He passed you twice... and he still ...") after word 136
x = np.concatenate([x[:cutA], x2[cutB:]]); W += [[w, a+off, b+off] for w, a, b in W2]
P = {6: .40, 7: .28, 10: .40, 28: .34, 29: .16, 50: .14, 62: .20, 69: .10, 96: .20, 99: .10, 103: .05, 124: .14, 136: .16, 140: .30}      # after word number n: seconds (real time)
env = np.sqrt(np.convolve(x**2, np.ones(441)/441, 'same')); out = []; w2 = []; s = 0; t = 0; F = int(.008*SR)
for i, (w, a, b) in enumerate(W, 1):
    w2.append([w, a - s/SR + t, b - s/SR + t])
    if i in P or i == len(W):
        if i < len(W): c0, c1 = int((b-.05)*SR), int((W[i][1]+.03)*SR); e = c0 + int(np.argmin(env[c0:c1])); print(i, w, '|', W[i][0], 'level at cut %.3f' % env[e])
        else: e = len(x)
        c = x[s:e].copy(); c[:F] *= np.linspace(0, 1, F); c[-F:] *= np.linspace(1, 0, F); out += [c, np.zeros(int(P.get(i, 0)*SPEED*SR), np.float32)]; t += len(c)/SR + len(out[-1])/SR; s = e
y = np.concatenate(out); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-af', f'atempo={SPEED},loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', str(SR), '-b:a', '192k', A + '/flow_v8.mp3'], input=y.astype(np.float32).tobytes(), check=True)
json.dump([[w, round(a/SPEED, 3), round(b/SPEED, 3)] for w, a, b in w2], open(A + '/words_v8.json', 'w')); print('length', round(len(y)/SR/SPEED, 2), 'words', len(W))
