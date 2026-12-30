"""Soft short effects made in code + voice -> mix.wav.  python sounds.py OUT.wav   (needs numpy, scipy). No music, no hum, no beeps."""
import sys, subprocess, numpy as np
from scipy.signal import butter, sosfilt
from timing import T, END, VOICE
SR = 48000; R = np.random.default_rng(3); L = int(END*SR); fx = np.zeros(L)
def band(x, a, b): return sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def noise(d): return R.standard_normal(int(d*SR))
def nrm(x): return x/np.abs(x).max()
def env(n, a, d): t = np.arange(n)/SR; return np.minimum(t/a, 1)*np.exp(-np.maximum(t-a, 0)/d)
def click(): x = noise(.12); return nrm(band(x, 900, 5000)*env(len(x), .001, .007) + .9*band(x, 180, 600)*env(len(x), .002, .022))
def tick(): x = noise(.06); return nrm(band(x, 1500, 6000)*env(len(x), .001, .005))
def pop(): x = noise(.12); return nrm(band(x, 300, 1200)*env(len(x), .004, .018))
def thud(): x = noise(.25); return nrm(band(x, 120, 420)*env(len(x), .003, .045))
def whoosh(d=.4, lo=350, hi=2400):
    n = int(d*SR); x = R.standard_normal(n); t = np.linspace(0, 1, n); return nrm((band(x, lo, lo*2.2)*(1-t) + band(x, lo*2, hi)*t)*np.sin(np.pi*t)**2)
def foil(d=.7):
    n = int(d*SR); x = np.zeros(n)
    for _ in range(int(70*d)): i = R.integers(0, n-1500); m = R.integers(300, 1400); x[i:i+m] += R.standard_normal(m)*np.exp(-np.arange(m)/(m*.25))*R.uniform(.2, 1)
    return nrm(band(x, 1800, 8000)*np.sin(np.pi*np.linspace(0, 1, n))**.5)
def crackle(d=.35): x = foil(d); return nrm(band(x, 700, 3500))
def put(t, x, g):
    i = max(int(t*SR), 0); x = x[:max(L-i, 0)]; fx[i:i+len(x)] += x*g
put(T['fits']-.16, tick(), .5); put(T['L2']-.05, whoosh(.5), .30); put(T['snap']+.02, click(), .9); put(T['L3']-.1, whoosh(.3), .25); put(T['leave']-.05, pop(), .6); put(T['minutes']+.25, whoosh(.35), .25); put(T['minutes']+.72, click(), .8)
put(T['copper']-.3, whoosh(.5, 250, 1500), .28); put(T['cant'], whoosh(.35), .25); put(T['photo']+.10, thud(), .95); put(T['thin']-.3, whoosh(.5, 400, 2000), .28)
for k in ('L5', 'drip1', 'drip2', 'drip3'): put(T[k], pop(), .5)
put(T['faster']-.1, whoosh(.5, 400, 3000), .35); put(T['headph']-.2, whoosh(.3), .25); put(T['cutting'], crackle(.3), .35); put(T['out'], crackle(.25), .35); put(T['L5c']-.15, whoosh(.6, 300, 1500), .22)
put(T['wrap']-.05, foil(max(T['foil']-T['wrap']+.35, .4)), .5); put(T['music']-.2, whoosh(.35), .22); put(T['L7']-.08, whoosh(.3), .25); put(T['get7']-.1, pop(), .5); put(T['wont']-.28, whoosh(.3), .2); put(T['wont']+.04, thud(), .9); put(T['wont']+.04, click(), .8); put(T['slow'], tick(), .5); put(T['L7b']-.1, whoosh(.35), .25); put(T['holding']-.10, thud(), .9); put(T['L7c']+.12, pop(), .6)
put(T['chip']-.45, whoosh(.5), .22); put(T['chip']+.12, click(), 1.0); put(T['says'], pop(), .5); put(T['ican'], whoosh(.6, 300, 2000), .25); put(T['L8b'], whoosh(.9, 220, 2600), .45); put(T['L9']+.02, click(), .7); put(T['door']-.1, whoosh(.55), .35); put(T['L9b'], whoosh(.6, 300, 1600), .28); put(T['because'], click(), .55); put(T['because']+.05, whoosh(.45), .28)
v = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', VOICE, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']), np.float32)[:L].astype(float); v = np.pad(v, (0, L-len(v)))
v *= 10**(-1.5/20)/np.abs(v).max() if np.abs(v).max() else 1; fx *= .24; m = v+fx; pk = np.abs(m).max(); m *= min(1, 10**(-1.2/20)/pk); n = int(.004*SR); m[-n:] *= np.linspace(1, 0, n)
sp = np.abs(v) > .03; rms = lambda x: 20*np.log10(np.sqrt((x**2).mean())+1e-9); print('voice rms', round(rms(v[sp]), 1), 'dB | effects rms while they sound', round(rms(fx[np.abs(fx) > .003]), 1), 'dB | peak', round(20*np.log10(np.abs(m).max()), 2), 'dB')
s = (np.repeat(m[:, None], 2, 1)*32767).astype('<i2'); import wave; w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(s.tobytes())
