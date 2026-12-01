"""Hook test SFX (owner 2026-12-01): ONLY rain + thunder."""
import numpy as np, soundfile as sf
SR = 48000; END = 9.0; out = np.zeros(int(SR * (END + 0.3))); rng = np.random.default_rng(3)
def t_(d): return np.arange(int(SR * d)) / SR
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
def noise(d): return rng.normal(0, 1, int(SR * d))
def add(sig, t, g=1.0):
    i = max(0, int(t * SR)); j = min(len(out), i + len(sig)); out[i:j] += sig[:j - i] * g
def thunder(d=3.0, sharp=1.0):
    t = t_(d); crack = noise(d) * np.exp(-t * 14) * sharp; rumble = lp(noise(d), 400) * 10 * (0.5 + 0.5 * np.sin(t * 7 + 1) ** 2) * np.exp(-t * 0.9)
    return crack + rumble
rain = lp(noise(END + 0.3), 2) * 0.22 + lp(noise(END + 0.3), 30) * 0.5
rain *= np.clip(t_(END + 0.3) / 0.02, 0, 1); rain[int(6.85 * SR):] *= 0.18   # the door slams: the storm is suddenly muffled
add(rain, 0, 0.9)
add(thunder(2.0, 0.6), 0.0, 0.7); add(thunder(3.2, 1.3), 0.43, 1.4); add(thunder(2.6, 1.0), 4.33, 1.1)
def slam(): d = 0.5; t = t_(d); return (np.sin(2 * np.pi * 55 * t) + 0.6 * noise(d) * np.exp(-t * 35)) * np.exp(-t * 8)
add(slam(), 6.85, 1.0)
t = t_(1.6); add((np.sin(2 * np.pi * 52 * t * (1 + 0.04 * np.sin(4 * t))) + 0.4 * np.sin(2 * np.pi * 104.5 * t)) * np.clip(t / 0.4, 0, 1) * 0.3, 7.4, 1.0)   # the portal's low hum
out = out / np.abs(out).max() * 0.85; sf.write('audio/sfx.wav', out.astype(np.float32), SR); print('ok')
