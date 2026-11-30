"""Liam (vidIQ voiceover, owner-approved voice) per-line MP3s → trimmed, ×TEMPO (pitch kept), joined with each line's gap
→ audio/voice.wav + audio/lines_timing.json."""
import json, subprocess, numpy as np, soundfile as sf
L = json.load(open('lines.json')); SR = 48000; TEMPO = 1.1
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-af', f'atempo={TEMPO}', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()
def trim(a, thr=0.01):
    i = np.where(np.abs(a) > thr)[0]; return a if not len(i) else a[max(0, i[0] - int(0.02 * SR)): i[-1] + int(0.05 * SR)]
out = [np.zeros(int(0.25 * SR), np.float32)]; T = {}; t = 0.25
for l in L:
    a = trim(load(f"audio/liam/{l['id']}.mp3")); T[l['id']] = [round(t, 3), round(t + len(a) / SR, 3)]; out.append(a); t += len(a) / SR
    g = np.zeros(int(l['gap'] * SR), np.float32); out.append(g); t += len(g) / SR
v = np.concatenate(out); v = v / max(1e-6, np.abs(v).max()) * 0.89
sf.write('audio/voice.wav', v, SR); json.dump(T, open('audio/lines_timing.json', 'w'), indent=0); print('voice', round(t, 2), 's')
