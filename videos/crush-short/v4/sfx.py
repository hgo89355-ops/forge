"""Code-made sound effects for crush v4 (no samples, no downloads):
 - shoe squeak as he slips, a heavy body THUD on the wood floor (+ small bounce),
 - a loud classroom laugh: many local Kokoro voices laughing, pitch-shifted, staggered, with a little room echo.
   Loud right at the impact, then it fades to a low bed under the narration.
Writes sfx.wav (48 kHz mono). Usage: python sfx.py [impact_seconds] [duration]"""
import sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
SR = 48000
IMP = float(sys.argv[1]) if len(sys.argv) > 1 else 0.8
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 12.9
rng = np.random.default_rng(11)
out = np.zeros(int(SR * (DUR + 2)))

def add(y, t, g=1.0):
    i = int(t * SR); n = min(len(y), len(out) - i)
    if n > 0:
        out[i:i + n] += y[:n] * g

def lowpass(x, a):
    y = np.zeros_like(x); s = 0.0
    for i, v in enumerate(x):
        s += a * (v - s); y[i] = s
    return y

# ---- squeak (rubber sole sliding): chirp with fast vibrato
n = int(0.16 * SR); t = np.arange(n) / SR
f = 1900 + 900 * t / t[-1] + 120 * np.sin(2 * np.pi * 38 * t)
sq = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / t[-1]) ** 0.7
add(sq, IMP - 0.62, 0.22)

# ---- thud: low body hit + wood knock + slap noise, then a smaller bounce
def thud(gain):
    n = int(0.55 * SR); t = np.arange(n) / SR
    fr = 48 + 70 * np.exp(-t / 0.03)
    body = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / 0.12)
    knock = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.035) * 0.5
    nz = rng.normal(0, 1, n); slap = (nz - lowpass(nz, 0.08)) * np.exp(-t / 0.018) * 0.6
    thump = lowpass(rng.normal(0, 1, n), 0.02) * np.exp(-t / 0.06) * 6
    return (body + knock + slap + thump) * gain
add(thud(1.0), IMP)
add(thud(0.35), IMP + 0.11)

# ---- crowd laugh from local TTS voices
K = Kokoro('/home/user/kokoro/kokoro-v1.0.onnx', '/home/user/kokoro/voices-v1.0.bin')
voices = ['am_puck', 'am_adam', 'am_michael', 'am_echo', 'am_eric', 'am_liam', 'af_bella', 'af_nicole', 'af_sarah',
          'af_sky', 'af_heart', 'bf_emma', 'bm_lewis', 'af_nova', 'am_fenrir', 'bf_isabella']
texts = ['Ha ha ha ha ha!', 'Hahahaha!', 'Ahahaha ha ha!', 'Ha! Ha ha ha ha!', 'Hah hah hah hah!', 'Ahahahaha!',
         'Haha haha ha!', 'Heh heh heh heh!']
def resample(a, ratio):
    idx = np.arange(0, len(a) - 1, ratio); i0 = idx.astype(int); fr = idx - i0
    return a[i0] * (1 - fr) + a[i0 + 1] * fr
import os
CACHE = '/tmp/claude-0/crush_laugh_clips.npz'
clips = list(np.load(CACHE, allow_pickle=True)['c']) if os.path.exists(CACHE) else []
for v in ([] if clips else voices):
    for tx in rng.choice(texts, 2, replace=False):
        try:
            a, sr = K.create(str(tx), voice=v, speed=float(rng.uniform(1.15, 1.5)), lang='en-us')
        except Exception:
            continue
        a = a.astype(np.float64)
        a = resample(a, sr / SR * 2 ** (rng.uniform(-2.5, 3.0) / 12))      # to 48 kHz + random pitch
        a /= max(1e-6, np.abs(a).max())
        clips.append(a)
np.savez(CACHE, c=np.array(clips, dtype=object))
laugh = np.zeros(int(SR * (DUR + 2)))
def put(a, t, g):
    i = int(t * SR); n = min(len(a), len(laugh) - i)
    if n > 0:
        laugh[i:i + n] += a[:n] * g
for j, a in enumerate(clips):                     # burst right on the impact, everyone at once
    put(a, IMP + 0.05 + rng.uniform(0, 0.35), rng.uniform(0.5, 1.0))
for j in range(26):                               # people keep laughing (staggered), quieter over time
    tt = IMP + 0.8 + j * 0.33 + rng.uniform(0, 0.2)
    put(clips[rng.integers(len(clips))], tt, rng.uniform(0.35, 0.8))
# room: a few early reflections + soft tail
ir = np.zeros(int(0.45 * SR)); ir[0] = 1.0
for d, g in ((0.013, 0.5), (0.021, 0.4), (0.034, 0.3), (0.047, 0.25)):
    ir[int(d * SR)] += g
tail = rng.normal(0, 1, len(ir)) * np.exp(-np.arange(len(ir)) / (0.12 * SR)) * 0.06
ir += tail
laugh = np.convolve(laugh, ir)[:len(laugh)]
laugh = lowpass(laugh, 0.5)                       # a bit of distance (not in your ear)
laugh /= max(1e-6, np.abs(laugh).max())
# envelope: full at impact, holds through "Everyone's laughing", then a low bed under the voice
tt = np.arange(len(laugh)) / SR
env = np.interp(tt, [0, IMP, IMP + 0.1, IMP + 1.5, IMP + 2.6, IMP + 9.0, IMP + 10.5, DUR + 2],
                    [0, 0, 1.0, 0.9, 0.42, 0.32, 0.0, 0.0])
out += laugh * env * 1.6
out = out[:int(SR * DUR)]
out /= max(1e-6, np.abs(out).max()) / 0.95
sf.write('sfx.wav', out.astype(np.float32), SR)
print('sfx.wav', len(clips), 'laugh clips')
