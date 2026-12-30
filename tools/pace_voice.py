"""Join voice takes and put real pauses between sentences.
python pace_voice.py job.json   job = {"out": x.mp3, "words": x.json, "pause": .2, "parts": [{"wav":..,"words":[[w,a,b]..],"after":.3}], "special": {"sentence ending words": seconds}}
Cuts sit in the gap between two sentences; 6 ms fades avoid clicks."""
import sys, json, subprocess, numpy as np
j = json.load(open(sys.argv[1])); SR = 44100; out = []; W = []; t = 0.0; F = int(.006*SR)
for p in j['parts']:
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p['wav'], '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).copy(); ws = p['words']; s = 0; first = 0
    for i, (w, x, y) in enumerate(ws):
        last = i == len(ws)-1
        if last or w.rstrip('"')[-1] in '.!?:':
            e = len(a) if last else int((y + ws[i+1][1])/2*SR); c = a[s:e].copy(); c[:F] *= np.linspace(0, 1, F); c[-F:] *= np.linspace(1, 0, F)
            W += [[w2, round(x2 - s/SR + t, 3), round(y2 - s/SR + t, 3)] for w2, x2, y2 in ws[first:i+1]]
            key = ' '.join(q[0] for q in ws[max(first, i-2):i+1]); g = next((v for k, v in j.get('special', {}).items() if key.endswith(k)), p.get('after', j['pause']) if last else j['pause'])
            out += [c, np.zeros(int(g*SR), np.float32)]; t += len(c)/SR + int(g*SR)/SR; s = e; first = i+1
x = np.concatenate(out); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', str(SR), '-b:a', '192k', j['out']], input=x.astype(np.float32).tobytes(), check=True)
json.dump(W, open(j['words'], 'w')); print(j['out'], round(t, 2), 's', len(W), 'words')
