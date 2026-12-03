"""Caption words: old lines reuse lock-long v3 word times (shifted); new lines (N*) get faster-whisper word times."""
import json, re, subprocess, numpy as np
T = json.load(open('audio/timing.json'))
src = open('../../lock-long/v3/words.js').read()
LW = json.loads(re.search(r'LL_WORDS=(\[.*?\]);', src, re.S).group(1)); LT = json.loads(re.search(r'LL_LINES=(\{.*?\});', src, re.S).group(1))
SHOW = {'N1': 'Your front door lock is a 2,700-year-old trick.', 'N2': 'But for centuries, most locks used something much weaker.',
        'N3': 'an American locksmith named Alfred Hobbs took the challenge.', 'N4': 'So tonight, two burglars try your front door.'}
YEL = set('2,700-year-old trick weaker hobbs challenge burglars door'.split())
from faster_whisper import WhisperModel
M = WhisperModel('small.en', device='cpu', compute_type='int8')
out = []
for i, (a, b) in T.items():
    if i in SHOW:
        pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'audio/voice.wav', '-ss', str(a), '-to', str(b), '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout
        aud = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
        segs, _ = M.transcribe(aud, word_timestamps=True, language='en')
        ws = [w for s in segs for w in s.words]; show = SHOW[i].split()
        if len(ws) != len(show): print('mismatch', i, [w.word for w in ws]); 
        if len(ws) == len(show): times = [(a + w.start, a + w.end) for w in ws]
        else:
            tot = sum(len(x) + 2 for x in show); acc = 0; times = []
            for x in show: st = a + (b - a) * acc / tot; acc += len(x) + 2; times.append((st, a + (b - a) * acc / tot))
        for x, (s, e) in zip(show, times):
            k = re.sub(r"[^a-z0-9,\-]", '', x.lower()).strip(',')
            out.append({'t': x, 's': round(s, 3), 'e': round(e, 3), 'line': i, 'y': k in YEL})
    else:
        d = a - LT[i][0]
        for w in LW:
            if w['line'] == i: out.append({'t': w['t'], 's': round(w['s'] + d, 3), 'e': round(w['e'] + d, 3), 'line': i, 'y': w['y']})
open('words.js', 'w').write('window.LW_WORDS=' + json.dumps(out) + ';\nwindow.LW_LINES=' + json.dumps(T) + ';\n')
print(len(out), 'words')
