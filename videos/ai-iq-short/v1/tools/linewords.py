"""Word timings per line: transcribe each line's own span of audio/voice.wav → audio/words_whisper.json (absolute times)."""
import json, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
m = WhisperModel("small.en", device="cpu", compute_type="int8")
v, sr = sf.read('audio/voice.wav', dtype='float32'); T = json.load(open('audio/lines_timing.json'))
import subprocess
out = []
for k, (a, b) in T.items():
    seg = v[int(a * sr): int(b * sr) + int(0.05 * sr)]
    seg16 = np.interp(np.arange(0, len(seg), sr / 16000), np.arange(len(seg)), seg).astype(np.float32)
    segs, _ = m.transcribe(seg16, word_timestamps=True, language="en", vad_filter=False)
    for s in segs:
        for w in s.words: out.append({"text": w.word.strip(), "start": round(a + w.start, 3), "end": round(a + w.end, 3), "line": k})
json.dump(out, open('audio/words_whisper.json', 'w'), indent=0); print(len(out), 'words')
