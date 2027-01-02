"""All movement of the impact wrench Short as plain maths (no Blender). Times come from the spoken words, so a new voice re-times everything.
python motion.py = overlap check over every frame (no pictures)."""
import json, os, re, math, subprocess
from bisect import bisect_right
from scipy.interpolate import PchipInterpolator as PC
D = os.path.dirname(os.path.abspath(__file__)); A_ = os.path.join(D, '../audio')
WORDS = os.environ.get('WORDS', os.path.join(A_, 'words_v3.json')); VOICE = os.environ.get('VOICE', os.path.join(A_, 'alex_v3.mp3'))
W = [(w, float(a), float(b)) for w, a, b in json.load(open(WORDS))]; norm = lambda w: re.sub(r"[^a-z0-9'-]", '', w.lower())
def w(word, nth=1, end=False):
    hit = [x for x in W if norm(x[0]) == word]; return hit[nth-1][2 if end else 1]
FPS = 24; N = int(float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', VOICE]))*FPS); END = N/FPS
def K(*p): t, v = zip(*p); f = PC(t, v); return lambda x: float(f(min(max(x, t[0]), t[-1])))
def ease(x): return 0. if x <= 0 else 1. if x >= 1 else x*x*(3-2*x)
# ---- key moments
t_but = w('but') - .08; t_try = w('try') - .06; t_drill = w('try', 2) - .06; t_ow = w('ow'); t_still = w('the') - .08; t_again = w('drill', 2) - .28; t_cheat = w('so', 3) - .06; t_stuck = w('the', 3) - .06; t_climb = w('so', 4)
t_high = w('higher') - .06; t_slip = w('slips'); t_wham = w('wham'); t_nut = w('and', 3) - .06; t_hits = w('so', 5) - .06; t_arm = w('and', 5) - .06; t_free = w('the', 7) - .06; t_so = w('so', 6) - .06
t_58 = w('fifty-eight') - .06; t_60 = w('sixty'); t_pop = w('pop'); t_next = w('next') - .12; OFF = t_next-.06-t_pop       # OFF = time the nut has to come off and leave the picture
LAND = END - .28
# ---- shape numbers (same as still.py): AW, JW = width of an anvil wing and a hammer jaw in degrees; A0 = where the wing stands
AW, JW, A0 = 44, 46, -60; LM = 1.34; CL = .45; PITCH = .26; RISE = 2.62; PRE = .068
def ham(ph):
    """phase -> degrees turned past the last hit, lift. One cycle: ride up against the wing, clear it, swing round half a turn, hit."""
    p = max(0., ph - math.floor(ph+1e-9))
    if p < CL: return 0., LM*p/CL
    q = (p-CL)/(1-CL); return 180*q**1.6, LM*(1-ease((q-.67)/.19))
H = [(0, 0), (.17, .068), (w('nut')-.06, 1.068), (w('nut', end=True)+.3, 1.35), (w('punch')+.08, 2.068)]      # (time, phase + PRE): whole number + PRE = a hit
def run(t0, p0, times): return [(t, p0+i+1+PRE) for i, t in enumerate(times)]
H += run(0, 2, [t_but+.02+(t_try-t_but-.14)*i/4 for i in range(5)])                                         # phase 7
n = 7; H += [(t_cheat, n+PRE+.001), (t_stuck, n+PRE+.03), (t_climb, n+PRE+.11), (w('spring', end=True), n+PRE+.29), (t_high, n+PRE+.31), (w('higher', 2), n+PRE+.375), (t_slip-.05, n+PRE+.445), (w('and', 2), n+PRE+.70), (t_wham, n+PRE+1)]; n += 1
WHAM = len([1 for t, p in H if abs((p-PRE) % 1) < 1e-6]); H += [(t_nut, n+PRE+.02), (t_hits, n+PRE+.16)]      # the motor never stops: the hammer creeps up again
fast = [w('hits', 2)+.1, w('again', 2)+.12]; m = 10; a, b = w('often'), t_arm-.02; fast += [a + (b-a)*i/m for i in range(m+1)]; fast += [t_arm+.24, t_arm+.5, t_arm+.78]
H += run(0, n, fast); n += len(fast); t_h = w('hits', 3); H += [(t_free+.1, n+PRE+.12), (w('swings'), n+PRE+.5), (t_h+.05, n+PRE+1)]; n += 1
m = 11; a, b = t_so+.12, t_58-.3; slow = [a+(b-a)*i/(m-1) for i in range(m)]; H += run(0, n, slow); n += m
H += run(0, n, [t_58+.22, w('fifty-nine')+.16]); n += 2; H += [(t_60+.25, n+PRE+.42), (t_pop-.42, n+PRE+.6), (t_pop, n+PRE+1)]; n += 1
H += [(LAND-.05, n+PRE+.35), (END, n+1.)]                             # last picture runs into the first one
phase_ = K(*H); phase = lambda t: phase_(t) - PRE
hits = [t for t, p in H if abs((p-PRE)-round(p-PRE)) < 1e-6 and 0 < t < t_pop+.01]
# ---- counter on screen: the wham is hit 1, then a race, then 58, 59, 60 on the words
def count(t):
    k = [(t_wham, 1), (fast[0], 2), (fast[1], 3), (w('often'), 4), (t_arm, 40), (t_free, 42), (t_h+.05, 43), (t_so, 43), (t_58-.25, 57), (w('fifty-eight')+.12, 58), (w('fifty-nine')+.10, 59), (t_60, 60)]
    if t >= t_60: return 60
    i = bisect_right([x[0] for x in k], t)-1; (a, p), (b, q) = k[i], k[i+1]; return p if q-p == 1 else int(p+(q-p)*(t-a)/(b-a))
# ---- the nut: does not move at all before the pop, then climbs its thread
rise_ = K((t_pop, 0), (t_pop+.08*OFF, .10), (t_pop+.74*OFF, RISE), (t_pop+.78*OFF, RISE)); rise = lambda t: rise_(t) if t < t_next else 0.
def state(t):
    """anvil angle, hammer angle, lift, motor carrier angle, nut angle, nut rise, tool height, shot"""
    ph = phase(t); g, lift = ham(ph); r = rise(t); turn = r/PITCH*360; loose = t_pop <= t < t_next
    if loose: g, lift, ph = 0, 0, round(phase(t_pop)); up = 0
    c = math.floor(ph+1e-9) if not loose else ph; hammer = A0-(AW+JW)/2-.25+180*c+g
    off = 6*ease((t-t_pop-.75*OFF)/(.25*OFF))**1.3 if loose else 0
    down = 7*(1-ease((t-(LAND-.36))/.36)) if t >= t_next else 0
    return dict(A=A0+turn, H=hammer+turn, lift=lift, S=180*ph+turn, nut=turn, rise=r, tool=r+off+down, nutz=r+off, ph=ph)
def kick(t):
    """ordinary drill: how far its body has whipped round (the nut and its socket never move)"""
    a = t_ow-.18 if t < t_still else t_again+.42; u = t-a
    if u < 0: return .9*math.sin(t*70)*ease((t-(a-.55))/.2)
    return -82*(1-math.exp(-u*13)*math.cos(u*15)) + .8*math.sin(t*63)*math.exp(-u*2)
def spanner(t):
    """(height above the nut, wobble in degrees; the loose fit allows 1.5)"""
    z = 4.5*(1-ease((t-t_try)/.24)); u = t-t_try-.35; return z, 0 if u < 0 else 1.3*(.5+.5*math.sin(u*21)) if t > w('hand') else 1.3*ease(u/.2)
def check():
    bad = []; low = 9
    for f in range(N*4):                                  # four looks per frame
        t = f/FPS/4; s = state(t); say = lambda m: bad.append((round(t, 3), m)); hz = .12+s['lift']
        if hz-1.35 < 0:                                   # jaws are as low as the wings: they must stand clear of each other
            d = abs((s['H']-s['A']+90) % 180-90); low = min(low, d-(AW+JW)/2)
            if d < (AW+JW)/2: say(f'jaw inside wing by {(AW+JW)/2-d:.2f} deg')
        if hz+2.75 > 6.3: say('hammer hits the plate above')
        if (6.1-(hz+2.3))/5.2 < .4: say('spring coils touch')
        if hz-1.35 < -1.40: say('jaw touches the anvil flange')
        if t < t_pop and (s['nut'] or s['rise'] or s['A'] != A0): say('nut or anvil moves before the pop')
        if s['rise'] > 0 and abs(s['nut']/360*PITCH-s['rise']) > 1e-6: say('nut does not follow its thread')
        if s['tool'] < s['nutz']-1e-9 and t < t_next: say('socket pushed into the nut')
        if t_try < t < t_drill and abs(spanner(t)[1]) > 1.5: say('spanner cuts into the nut')
    a, b = state(0), state(END); same = abs(((a['H']-b['H']+90) % 180)-90) < .01 and abs(a['lift']-b['lift']) < .01 and b['tool'] < 1e-6 and abs(((a['S']-b['S']+90) % 180)-90) < .01
    turns = [state(t)['H'] for t in [i/48 for i in range(int(t_next*48))]]
    back = sum(y < x-1e-6 for x, y in zip(turns, turns[1:]))
    print(f'{N} frames, {END:.3f} s | {len(hits)} drawn hits | smallest gap jaw to wing {low:.2f} deg | loop closes: {same} | turning backwards: {back} | problems: {len(bad)}'); [print(' ', *x) for x in bad[:12]]; return not bad and same and not back
if __name__ == '__main__': raise SystemExit(0 if check() else 1)
