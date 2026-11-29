"""Clips v3 (2026-11-29): cut the new-lines take C (audio/takeC.mp3) into audio/new/<id>.wav, inner pauses shrunk to 0.25 s,
sped up x1.1 (atempo, pitch kept) to match the long's narration speed, then word-time each line into audio/new_words.json."""
import json, subprocess, numpy as np, soundfile as sf, os
os.environ['HF_HUB_DISABLE_XET'] = '1'
SR = 48000
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'audio/takeC.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
a = np.frombuffer(raw, np.float32).copy()
CUTS = {'a1': (0.0, 5.80), 'a2': (6.66, 9.04), 'a4': (9.60, 13.98), 'u1': (14.94, 18.72), 'u3': (19.90, 24.64), 'u4': (25.72, 29.60)}
win = int(0.02 * SR)
def shrink(x, maxgap=0.25, thr=0.012):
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
from faster_whisper import WhisperModel
m = WhisperModel('small.en', compute_type='int8')
NW = json.load(open('audio/new_words.json'))
for k, (s, e) in CUTS.items():
    x = a[max(0, int((s - 0.06) * SR)): int((e + 0.12) * SR)]
    idx = np.where(np.abs(x) > 0.01)[0]; x = x[max(0, idx[0] - int(0.03 * SR)): idx[-1] + int(0.06 * SR)]
    x = shrink(x); tmp = f'/tmp/claude-0/{k}_raw.wav'; sf.write(tmp, x, SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'atempo=1.1', '-ar', str(SR), f'audio/new/{k}.wav'], check=True)
    y, _ = sf.read(f'audio/new/{k}.wav', dtype='float32')
    y16 = np.interp(np.arange(0, len(y), 3), np.arange(len(y)), y).astype(np.float32)
    segs, _ = m.transcribe(y16, word_timestamps=True, language='en')
    NW[k] = [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for sg in segs for w in sg.words]
    print(k, round(len(y) / SR, 2), 's |', ' '.join(w[0] for w in NW[k]))
json.dump(NW, open('audio/new_words.json', 'w'))
