"""Soft real-sounding effects made in code + voice -> WAV.  python sounds.py OUT.wav    No music, no background hum, no beeps."""
import sys, subprocess, wave, numpy as np
from scipy.signal import butter, sosfilt, lfilter
import motion as m
SR = 48000; R = np.random.default_rng(3); L = int(m.END*SR); fx = np.zeros(L); w = m.w
def band(x, a, b): return sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def noise(d): return R.standard_normal(int(d*SR))
def nrm(x): return x/np.abs(x).max()
def env(n, a, d): t = np.arange(n)/SR; return np.minimum(t/a, 1)*np.exp(-np.maximum(t-a, 0)/d)
def metal(body=1., d=.05, pitch=1.):
    """steel on steel: a burst of noise ringing through several uneven, quickly dying tones (a clank, not a note)"""
    n = int(.4*SR); x = R.standard_normal(n)*env(n, .0006, .006); y = np.zeros(n)
    for f, g, q in ((410, .9, 1.2), (735, 1, 1), (1190, .8, .8), (1870, .6, .6), (2790, .45, .45), (4130, .25, .3)):
        f *= pitch*R.uniform(.97, 1.03); r = np.exp(-1/(SR*d*q)); y += g*nrm(lfilter([1], [1, -2*r*np.cos(2*np.pi*f/SR), r*r], x))
    lo = noise(.4); return nrm(nrm(y) + body*nrm(band(lo, 140, 480)*env(n, .001, .035)) + .5*nrm(band(x, 1500, 6000)))
def tick(): x = noise(.05); return nrm(band(x, 1400, 5200)*env(len(x), .0008, .005))
def thud(): x = noise(.28); return nrm(band(x, 130, 460)*env(len(x), .003, .05))
def pop(): x = noise(.2); return nrm(band(x, 260, 1100)*env(len(x), .003, .022) + .5*band(x, 900, 3500)*env(len(x), .001, .008))
def whoosh(d=.4, lo=300, hi=2200): n = int(d*SR); x = R.standard_normal(n); t = np.linspace(0, 1, n); return nrm((band(x, lo, lo*2.2)*(1-t) + band(x, lo*2, hi)*t)*np.sin(np.pi*t)**2)
def creak(d):
    n = int(d*SR); x = np.zeros(n); i = 0
    while i < n-2500: x[i:i+2400] += R.standard_normal(2400)*np.exp(-np.arange(2400)/260)*R.uniform(.4, 1); i += int(SR*R.uniform(.022, .05))
    return nrm(band(x, 500, 2400)*np.sin(np.pi*np.linspace(0, 1, n))**.5)
def whirr(d, r0=60, r1=95): n = int(d*SR); ph = np.cumsum(np.linspace(r0, r1, n))/SR; return nrm(band(R.standard_normal(n), 350, 2600)*(.45+.55*np.abs(np.sin(np.pi*ph)))*np.minimum(1, np.minimum(np.arange(n), np.arange(n)[::-1])/(.05*SR)))
def debris(d=.7):
    n = int(d*SR); x = np.zeros(n)
    for _ in range(int(26*d)): i = int(n*R.random()**1.6*.9); k = min(1500, n-i); x[i:i+k] += R.standard_normal(k)*np.exp(-np.arange(k)/170)*R.uniform(.2, 1)
    return nrm(band(x, 1500, 6500))
def put(t, x, g): i = max(int(t*SR), 0); x = x[:max(L-i, 0)]; fx[i:i+len(x)] += x*g
W_ = lambda t, d=.35, g=.28, lo=300, hi=2200: put(t, whoosh(d, lo, hi), g)
BIG = (w('punch')+.08, m.t_wham, m.t_pop)
for h in m.hits:                                      # every drawn hit is heard
    if h in BIG: put(h-.004, metal(1.4, .085, .85), 1.5 if h > m.t_try else 1.25); put(h, thud(), .9); put(h+.03, debris(.6), .22)
    else: put(h-.004, metal(.8, .035, R.uniform(.95, 1.12)), .30 if w('often')-.05 < h < m.t_arm else .34 if m.t_so < h < m.t_58 else .75)
t = m.t_stuck                                         # motor clicks round while the hammer climbs
while t < m.t_slip: put(t, tick(), .13); t += .115 if t < m.t_climb else .15
W_(m.t_but-.1, .6, .3, 220, 1500); W_(m.t_try-.12, .3, .3); put(m.t_try+.2, metal(.7, .05, 1.25), .75)
put(w('hand')-.05, creak(w('nope')-w('hand')+.15), .34); put(w('nope'), thud(), .55); W_(m.t_drill-.05, .4, .28); put(m.t_drill+.38, metal(.8, .04, 1.1), .6)
put(m.t_ow-.78, whirr(.64), .30); put(m.t_ow-.2, whoosh(.32, 300, 2600), .75); put(m.t_ow-.02, thud(), 1.1); W_(m.t_still-.1, .3, .25)
put(m.t_again-.02, whirr(.46), .26); put(m.t_again+.40, whoosh(.32, 300, 2600), .7); put(m.t_again+.60, thud(), 1.0)
W_(m.t_cheat-.1, .35, .25); put(w('cheats')-.12, metal(.5, .03, 1.3), .4); W_(w('cheats')-.1, .8, .42, 260, 1900); put(w('hammer'), thud(), .6)
W_(w('motor')-.2, .5, .22); put(w('climbs'), creak(m.t_high-w('climbs')-.1), .26); put(w('higher'), creak(.55), .22); put(w('higher', 2), creak(.7), .30); put(m.t_slip+.02, tick(), .7); put(m.t_slip+.1, whoosh(.65, 200, 1000), .30)
put(m.t_wham-.30, whoosh(.30, 300, 2600), .60); W_(w('hits')-.05, .5, .25); W_(m.t_nut-.12, .35, .28); put(m.t_nut+.5, debris(.8), .28); put(w('still', 2), thud(), .6); W_(m.t_arm-.1, .4, .26); W_(m.t_free-.1, .35, .24); put(w('swings')-.1, whoosh(1.0, 220, 1300), .30); W_(m.t_so-.1, .35, .24); put(w('punch', 2), thud(), .7); W_(m.t_58-.1, .35, .24)
put(m.t_60+.2, creak(.55), .18); put(m.t_pop, pop(), 1.1); put(m.t_pop+.05, debris(.9), .45)
for i in range(22): put(m.t_pop+.1+.68*m.OFF*(i/22)**.9, tick(), .34)                                                 # ratchet as the nut runs off its thread
W_(m.t_pop+.74*m.OFF, .4, .35); W_(m.t_next-.2, .42, .6, 300, 2600); put(m.LAND, metal(.8, .045, 1.05), .8); put(m.LAND, thud(), .5)
v = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', m.VOICE, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']), np.float32)[:L].astype(float); v = np.pad(v, (0, L-len(v))); v *= 10**(-1.5/20)/np.abs(v).max()
fx *= .32; x = v+fx; pk = np.abs(x).max(); x *= min(1, 10**(-1.5/20)/pk); n = int(.004*SR); x[-n:] *= np.linspace(1, 0, n)
sp = np.abs(v) > .03; rms = lambda q: 20*np.log10(np.sqrt((q**2).mean())+1e-9); print('voice', round(rms(v[sp]), 1), 'dB | effects under the voice', round(rms(fx[sp]), 1), 'dB | peak', round(20*np.log10(np.abs(x).max()), 2), 'dB | turned down by', round(20*np.log10(max(1, pk/10**(-1.5/20))), 1), 'dB')
s = (np.repeat(x[:, None], 2, 1)*32767).astype('<i2'); o = wave.open(sys.argv[1], 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes(s.tobytes())
