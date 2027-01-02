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
def snap_(): x = noise(.09); return nrm(band(x, 700, 6500)*env(len(x), .0008, .009) + .7*band(x, 250, 900)*env(len(x), .001, .02))
def hiss(d): n = int(d*SR); x = R.standard_normal(n); return nrm(band(x, 1200, 5200)*np.sin(np.pi*np.linspace(0, 1, n))**.8)
DP = min(.145, (T['B3']-T['photos']-.45)/10); W_ = lambda t, d=.35, g=.25, lo=300, hi=2200: put(t, whoosh(d, lo, hi), g)
put(T['plug1']-.02, click(), .7); put(T['plug1']+.09, click(), .6); put(T['three']-.05, pop(), .8); put(T['sev']-.06, thud(), .9); W_(T['why']-.15, .4)
W_(T['B2']-.15); W_(T['copper']-.15, .45, .3); put(T['copper']+.33, click(), .9); put(T['phone'], pop(), .6); W_(T['phone'], .6, .25)
for i in range(10): put(T['photos']+.12+i*DP, thud() if i % 3 == 0 else pop(), .55)
W_(T['B3']-.12); W_(T['thin']-.18, .5, .3); put(T['thin']+.3, click(), .6)
for i in range(6): put(T['move']-.05+i*.13, pop(), .35)
W_(T['but3'], .5, .3, 200, 1200); put(T['but3']+.38, thud(), .8); W_(T['pizza']-.15, .4); put(T['pizza'], hiss(T['cold']-T['pizza']), .10); put(T['cold'], crackle(.4), .3)
W_(T['B4']-.12); W_(T['data']-.05, .9, .4, 400, 3200); W_(T['and4']-.1); put(T['cut'], crackle(.35), .5)
for i in range(5): put(T['cut']+.38+i*.07, pop(), .5)
put(T['those'], crackle(T['noise']-T['those']+.3), .26); W_(T['B5']-.12); W_(T['twist']-.1, .5, .3); put(T['wrap']-.05, foil(T['foil']-T['wrap']+.3), .5); W_(T['music']-.1)
for i in range(5): put(T['back']-.35+i*.05, pop(), .4)
W_(T['B6']-.12); W_(T['giant']-.28, .35, .4, 200, 1500); put(T['giant']+.06, thud(), 1.4); W_(T['power'], 1.0, .4, 180, 2000); put(T['glow0'], hiss(max(T['B7']-T['glow0']-.1, .5)), .13); put(T['plastic'], crackle(1.1), .35); W_(T['smoke']-.1, .7, .5, 250, 1800)
W_(T['B7']-.12); W_(T['chip']-.4, .45, .25); put(T['chip']+.08, click(), 1.1); put(T['chip']+.1, hiss(.8), .12); W_(T['charger']-.1, .7, .28); put(T['limit'], click(), .9)
W_(T['B8']-.12); W_(T['yank']-.1, .35, .45); put(T['outb'], click(), 1.0); put(T['cord']+.3, click(), .7); W_(T['night']-.2, .35, .4); put(T['night'], click(), .8); W_(T['and8']-.12); put(T['snap']-.02, snap_(), 1.3); put(T['snap']+.26, snap_(), 1.3); put(T['inside8']+.05, snap_(), 1.4)
W_(T['B9']-.12); W_(T['rubber']-.15, .4, .3); put(T['rubber']+.22, thud(), .9); put(T['jacket']-.2, foil(.75), .28); W_(T['tie']-.1, .7, .35); put(T['knot']+.22, thud(), .7); W_(T['B10']-.12); put(T['B10']+.42, click(), 1.0); put(T['built']+.05, pop(), .5); put(T['exp']+.10, thud(), 1.2); W_(T['front0']-.05, 1.0, .35)
v = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', VOICE, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']), np.float32)[:L].astype(float); v = np.pad(v, (0, L-len(v)))
v *= 10**(-1.5/20)/np.abs(v).max() if np.abs(v).max() else 1; fx *= .24; m = v+fx; pk = np.abs(m).max(); m *= min(1, 10**(-1.2/20)/pk); n = int(.004*SR); m[-n:] *= np.linspace(1, 0, n)
sp = np.abs(v) > .03; rms = lambda x: 20*np.log10(np.sqrt((x**2).mean())+1e-9); print('voice rms', round(rms(v[sp]), 1), 'dB | effects rms while they sound', round(rms(fx[np.abs(fx) > .003]), 1), 'dB | peak', round(20*np.log10(np.abs(m).max()), 2), 'dB')
s = (np.repeat(m[:, None], 2, 1)*32767).astype('<i2'); import wave; w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(s.tobytes())
