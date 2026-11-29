"""python tools/split_take.py TAKE.mp3 PREFIX first-word,first-word,... — cut a one-read take into lines (by each line's first
word, from whisper word times), shrink pauses inside a line to 0.28 s, speed ×TEMPO (env, default 1.1 = the long's pace),
write audio/new/<PREFIX><n>.wav and add word times to audio/new_words.json."""
import json, os, subprocess, sys, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
take, pre, starts = sys.argv[1], sys.argv[2], sys.argv[3].split(','); TEMPO = float(os.environ.get('TEMPO', 1.1)); SR = 48000
dec = lambda p, sr: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(sr), '-'], capture_output=True).stdout, np.float32).copy()
m = WhisperModel('small.en', device='cpu', compute_type='int8')
wt = lambda a: [[w.word.strip(), w.start, w.end] for s in m.transcribe(a, word_timestamps=True, language='en')[0] for w in s.words]
W = wt(dec(take, 16000)); a = dec(take, SR)
idx = []; k = 0
for i, w in enumerate(W):
    if k < len(starts) and w[0].lower().strip('.,?!') == starts[k].lower(): idx.append(i); k += 1
assert len(idx) == len(starts), (idx, [w[0] for w in W])
win = int(0.02 * SR)
def shrink(x, maxgap=0.28, thr=0.012):
    e = np.array([np.abs(x[i:i + win]).max() for i in range(0, len(x), win)]); loud = e > thr; out = []; i = 0
    while i < len(loud):
        j = i
        while j < len(loud) and loud[j] == loud[i]: j += 1
        seg = x[i * win: j * win]
        if not loud[i] and 0 < i and j < len(loud) and (j - i) * 0.02 > maxgap: n = int(maxgap * SR); seg = np.concatenate([seg[:n // 2], seg[-(n - n // 2):]])
        out.append(seg); i = j
    return np.concatenate(out)
NW = json.load(open('audio/new_words.json'))
for n, i0 in enumerate(idx):
    i1 = idx[n + 1] if n + 1 < len(idx) else len(W)
    s, e = W[i0][1] - 0.08, W[i1 - 1][2] + 0.25
    x = a[max(0, int(s * SR)): int(e * SR)]; nz = np.where(np.abs(x) > 0.01)[0]; x = x[max(0, nz[0] - int(0.03 * SR)): nz[-1] + int(0.08 * SR)]
    x = shrink(x); name = f'{pre}{n + 1}'; raw = f'/tmp/{name}_raw.wav'; sf.write(raw, x, SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-filter:a', f'atempo={TEMPO}', '-ar', str(SR), f'audio/new/{name}.wav'], check=True)
    NW[name] = [[w, round(st, 3), round(en, 3)] for w, st, en in wt(dec(f'audio/new/{name}.wav', 16000))]
    print(name, round(len(x) / SR / TEMPO, 2), 's', ' '.join(w[0] for w in NW[name]))
json.dump(NW, open('audio/new_words.json', 'w'))
