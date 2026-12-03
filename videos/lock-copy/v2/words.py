"""Word times for captions: faster-whisper per line; shown text uses digits (1778, 33, 1851, 25)."""
import json, re, subprocess, numpy as np
from faster_whisper import WhisperModel
T = json.load(open('audio/lines_timing.json')); L = {l['id']: l['say'] for l in json.load(open('lines.json'))}
SHOW = {'c1': 'In 1778, Robert Barron added levers that had to rise to one exact height.', 'd3': '33 years, unbeaten.', 'd4': 'Until 1851, when an American named Hobbs opened it in front of witnesses, in 25 minutes.'}
M = WhisperModel('small.en', device='cpu', compute_type='int8'); out = []
for i, (a, b) in T.items():
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'audio/voice.wav', '-ss', str(a), '-to', str(b), '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout
    segs, _ = M.transcribe(np.frombuffer(pcm, np.int16).astype(np.float32) / 32768, word_timestamps=True, language='en')
    ws = [w for s in segs for w in s.words]; show = SHOW.get(i, L[i]).split()
    if len(ws) == len(show): times = [(a + w.start, a + w.end) for w in ws]
    else:
        s0, s1 = (a + ws[0].start, a + ws[-1].end) if ws else (a, b); tot = sum(len(x) + 2 for x in show); acc = 0; times = []
        for x in show: st = s0 + (s1 - s0) * acc / tot; acc += len(x) + 2; times.append((st, s0 + (s1 - s0) * acc / tot))
        print('proportional', i, len(ws), len(show))
    for x, (s, e) in zip(show, times): out.append({'t': x, 's': round(s, 3), 'e': round(e, 3), 'line': i})
open('words.js', 'w').write('window.LW_WORDS=' + json.dumps(out) + ';\nwindow.LW_LINES=' + json.dumps(T) + ';\n')
print(len(out), 'words'); print(json.dumps(T))
