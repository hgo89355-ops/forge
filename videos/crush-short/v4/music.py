"""Code-made background music (no samples): a light, sneaky pizzicato loop in A minor
(Karplus-Strong plucks + soft bass + brushed hat), 100 BPM. At the twist it stops and a sad
detuned 'womp' falls. Writes music.wav (48 kHz mono)."""
import numpy as np, wave, sys
SR = 48000
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 14.4
TWIST = float(sys.argv[2]) if len(sys.argv) > 2 else 11.85
rng = np.random.default_rng(3)
out = np.zeros(int(SR * (DUR + 1)))

def pluck(f, dur, amp, bright=0.5):
    n = int(SR * dur); p = max(2, int(SR / f))
    buf = rng.uniform(-1, 1, p) * amp
    buf = np.convolve(buf, np.ones(3) / 3, 'same') if bright < 0.5 else buf
    y = np.zeros(n)
    for i in range(n):
        y[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return y * np.exp(-np.arange(n) / (SR * dur * 0.35))

def add(y, t):
    i = int(t * SR); out[i:i + len(y)] += y[:len(out) - i]

def midi(m):
    return 440 * 2 ** ((m - 69) / 12)

beat = 60 / 100
# 2-bar sneaky riff (8th notes), A minor: A C E D# E . C A / G . B D . B G .
riff = [57, 60, 64, 63, 64, None, 60, 57, 55, None, 59, 62, None, 59, 55, None]
bass = [45, None, None, None, 45, None, None, None, 43, None, None, None, 43, None, 40, None]
t = 0.0; k = 0
while t < TWIST - 0.05:
    m = riff[k % 16]; b = bass[k % 16]
    if m: add(pluck(midi(m + 12), 0.35, 0.30), t)
    if b: add(np.sin(2 * np.pi * midi(b) * np.arange(int(SR * 0.4)) / SR) * np.exp(-np.arange(int(SR * 0.4)) / (SR * 0.15)) * 0.45, t)
    if k % 2 == 1:  # soft hat on the off-beats
        n = int(SR * 0.05); hat = rng.normal(0, 1, n) * np.exp(-np.arange(n) / (SR * 0.008))
        add(np.diff(hat, prepend=0) * 0.05, t)
    t += beat / 2; k += 1
# the twist: a falling, slightly out-of-tune 'womp' (two detuned sines, pitch sliding down)
n = int(SR * 1.6); tt = np.arange(n) / SR
f = midi(52) * 2 ** (-tt * 0.9)
ph = 2 * np.pi * np.cumsum(f) / SR
womp = (np.sin(ph) + 0.6 * np.sin(ph * 1.01) + 0.25 * np.sin(2 * ph)) * np.minimum(1, tt / 0.03) * np.exp(-tt / 0.7) * 0.35
add(womp, TWIST + 0.05)
out = out[:int(SR * DUR)]
fade = int(SR * 0.3); out[-fade:] *= np.linspace(1, 0, fade)
out /= np.abs(out).max() + 1e-9; out *= 0.8
with wave.open('music.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())
print('music.wav', DUR, 's')
