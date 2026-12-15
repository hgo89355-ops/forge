"""Code-made sound effects for the crush intros (free, no stock audio).
heartbeat.wav  - loud 'lub-dub' thumps (low sine + click), ~70 bpm speeding up a little
whoosh.wav     - filtered-noise swish for the eye slide / whip pan
thud.wav       - body/bin hit for the teacher fall
flutter.wav    - paper flutter (amplitude-modulated noise bursts)
"""
import numpy as np, wave, os
SR = 44100
out = os.path.join(os.path.dirname(__file__), 'sfx')

def save(name, x):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.95
    with wave.open(os.path.join(out, name), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

def thump(f0=55, dur=0.22, amp=1.0):
    t = np.arange(int(SR*dur))/SR
    f = f0*(1+1.2*np.exp(-t*30))            # pitch drops = punch
    ph = 2*np.pi*np.cumsum(f)/SR
    env = (1-np.exp(-t*400))*np.exp(-t*14)
    body = np.sin(ph)*env + 0.35*np.sin(2*ph)*env
    click = np.random.randn(len(t))*np.exp(-t*300)*0.15
    return amp*(body+click)

def lowpass(x, a):
    y = np.zeros_like(x); acc = 0.0
    for i,v in enumerate(x):
        acc += a*(v-acc); y[i] = acc
    return y

def heartbeat(total=6.0, bpm0=66, bpm1=84):
    x = np.zeros(int(SR*total)); t = 0.15
    while t < total-0.5:
        bpm = bpm0 + (bpm1-bpm0)*t/total
        i = int(t*SR); a = thump(52, amp=1.0); b = thump(46, amp=0.7)
        x[i:i+len(a)] += a
        j = i+int(0.24*SR); x[j:j+len(b)] += b[:len(x)-j]
        t += 60/bpm
    return x

def whoosh(dur=0.5):
    n = int(SR*dur); t = np.arange(n)/SR
    noise = np.random.randn(n)
    env = np.sin(np.pi*t/dur)**2
    # sweep the low-pass cutoff up then down
    y = np.zeros(n); acc = 0.0
    for i in range(n):
        a = 0.02 + 0.25*env[i]
        acc += a*(noise[i]-acc); y[i] = acc
    return y*env

def thud(dur=0.5):
    t = np.arange(int(SR*dur))/SR
    lo = np.sin(2*np.pi*(70*np.exp(-t*6))*t)*np.exp(-t*12)
    crash = lowpass(np.random.randn(len(t)), 0.15)*np.exp(-t*18)*0.8
    return lo + crash

def flutter(dur=1.2):
    n = int(SR*dur); t = np.arange(n)/SR
    noise = np.random.randn(n) - lowpass(np.random.randn(n), 0.05)   # high-ish noise
    am = (np.sin(2*np.pi*(18+6*np.sin(2*np.pi*1.3*t))*t)*0.5+0.5)**3
    return noise*am*np.exp(-t*1.8)*0.6

np.random.seed(7)
save('heartbeat.wav', heartbeat())
save('whoosh.wav', whoosh())
save('thud.wav', thud())
save('flutter.wav', flutter())
print('ok')
