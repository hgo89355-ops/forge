"""The whole Short, moving.  python full.py OUTDIR WxH SAMPLES FPS [scene letters|all] [seconds,seconds..]   times = seconds of audio/words_v6.json"""
import sys, os, math, time, random
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import numpy as np
from scipy.interpolate import PchipInterpolator as PC
out, res, spp, FPS = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]); want = sys.argv[5] if len(sys.argv) > 5 else 'all'; only = [float(x) for x in sys.argv[6].split(',')] if len(sys.argv) > 6 else None
os.makedirs(out, exist_ok=True); END = 44.85; src = open(os.path.join(D, 'stills3.py')).read().rsplit('sc.render.filepath = outp', 1)[0]
import bpy; from mathutils import Vector, Quaternion
TM = {}      # final render: output frame -> exact scene second
def setup(which):
    g = {'__file__': os.path.join(D, 'stills3.py'), '__name__': 's'}; sys.argv = ['x', which, 'o', res, spp]; exec(src, g); s = g['sc']; c = s.cycles; s.camera or g['cam']((0, -10, 5), (0, 0, 0), 32); s.render.use_persistent_data = True
    c.max_bounces = 3; c.diffuse_bounces = 1; c.glossy_bounces = 2; c.transmission_bounces = 0; c.transparent_max_bounces = 4; c.caustics_reflective = c.caustics_refractive = False; c.use_adaptive_sampling = True; c.adaptive_threshold = .06; c.adaptive_min_samples = 4; c.denoising_prefilter = 'FAST'; c.seed = 7; return g
def K(*p): t, v = zip(*p); f = PC(t, v); return lambda x: float(f(min(max(x, t[0]), t[-1])))
def V(*p): t = [q[0] for q in p]; f = [PC(t, [q[1][i] for q in p]) for i in range(3)]; return lambda x: Vector([float(h(min(max(x, t[0]), t[-1]))) for h in f])
ease = lambda x: 0 if x <= 0 else 1 if x >= 1 else x*x*(3-2*x)
def spin(o, d):
    for ch in o.children:
        if ch.type == 'MESH' and ch.data.name == 'wheel': ch.rotation_euler.x = -d/.335 * (1 if ch.location.x > 0 else -1)
        if ch.type == 'EMPTY' and ch.name.startswith('Wheel'): ch.rotation_quaternion = Quaternion((1, 0, 0), d/.37)
        elif ch.type == 'EMPTY': spin(ch, d)
def put(o, y): spin(o, y); o.location.y = y
def brake(o, v):
    for c in [o] + list(o.children):
        if 'brake' in c: c['brake'] = float(v); c.update_tag()
        if c.type == 'LIGHT': c.data.energy = v*3.2
    if o.name.startswith('hero'):
        b = next(x for x in bpy.data.materials['Brakelight'].node_tree.nodes if x.type == 'BSDF_PRINCIPLED'); b.inputs['Emission Strength'].default_value = .3 + v*.45; bpy.data.materials['tailhero'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .03 + v*.16
def camera(s, loc, tgt, lens=None):
    c = s.camera; c.location = loc; c.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    if lens: c.data.lens = lens
def crash(t, lim=4.5):      # CHECK=1: no pictures, only lists cars that sit inside each other
    o = [(c.name, c.location.x, c.location.y) for c in bpy.data.objects if c.parent is None and c.name.startswith(('car', 'hero')) and abs(c.location.z) < 5 and not c.hide_render]
    for i, a in enumerate(o):
        for b in o[i+1:]:
            if abs(a[1]-b[1]) < 1.6 and abs(a[2]-b[2]) < lim: print('CRASH', round(t, 2), a[0], b[0], 'x %.1f' % a[1], 'y %.1f' % a[2], 'apart %.1f' % abs(a[2]-b[2]), flush=True)
    return len(o)
def run(g, frames, f):
    s = g['sc']
    if os.environ.get('CHECK'):
        for n in frames[::6]: t = TM.get(n, n/FPS); f(t); k = crash(t)
        return print('CHECKED', len(frames), 'frames', k, 'cars', flush=True)
    for n in frames:
        t = TM.get(n, n/FPS); f(t); s.render.filepath = f'{out}/{n:04d}.png'; a = time.time(); bpy.ops.render.render(write_still=True); print('T', n, round(time.time()-a, 1), flush=True)
def marker(g, col=(.05, .9, .25), w=1.25, name='gapm', a=.5):
    m = g['C'].mat(name, col, .6, emit=col); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Strength'].default_value = .3; b.inputs['Alpha'].default_value = a; return g['Wd'].box(-w, w, 0, 1, .012, .016, m)
def span(m, y0, y1): m.location.y = y0; m.scale.y = max(y1-y0, .001); m.hide_render = y1-y0 < .3

# ---- A: the wall of cars (start and end of the loop)
def A(fr):
    g = setup('first'); h = bpy.data.objects['hero']; jam = [(o, o.location.copy()) for o in bpy.data.objects if o.name.startswith('car') and o.type == 'MESH' and o.parent is None and abs(o.location.x) < 5.2]
    P0, Q0 = (.9, 1.6, 2.5), (-.1, 14, 1.0)
    cl = V((0, P0), (2.35, (.7, 2.9, 2.2)), (2.95, (1.5, -7.4, 3.5)), (4.1, (1.1, -9.4, 4.0))); ct = V((0, Q0), (2.35, (-.1, 14, 1.0)), (2.95, (.1, 4.2, 1.55)), (4.1, (.1, 2.6, 1.5)))
    el = V((42.45, (-3.2, 9.0, 7.4)), (43.7, (.2, 3.6, 4.0)), (END, P0)); et = V((42.45, (.4, 26, .4)), (43.7, (0, 16, .8)), (END, Q0))
    def f(t):
        last = t > 10; d = 0 if last else -1.15*max(t-2.9, 0); h.hide_render = False; put(h, d) if not last else put(h, -4)
        for o, p in jam: q = 0 if last else .5*(1-math.exp(-t*2)); o.location.y = p.y - q + (0 if not last else 0); spin(o, q)
        camera(g['sc'], el(t) if last else cl(t), et(t) if last else ct(t))
    run(g, fr, f)
# ---- B: the gap and the bus
def B(fr):
    g = setup('gap'); BUS, M = g['BUS'], g['GAPM']; T0, LAND = 4.07, 6.25; hero = g['ROLL'][0][0]
    cl = V((T0, (1.2, -7.6, 4.8)), (6.6, (2.6, -5.2, 11.6)), (7.4, (2.3, -7.4, 6.0)), (8.9, (1.5, -7.2, 3.3))); ct = V((T0, (.1, 8.5, .6)), (6.6, (.1, 11.7, .6)), (7.4, (.1, 9, .7)), (8.9, (0, 8, .9)))
    def f(t):
        d = 2.0*(t-T0)
        for o, p in g['ROLL']: put(o, p + d)
        n = .55*max(0, math.sin((t-7.5)*9))*(7.5 < t < 8.6); put(hero, d + n); brake(hero, 6 if not 7.5 < t < 8.6 else 6*(math.sin((t-7.5)*9) < 0))      # nosing forward: come on, move!
        x = min(max((t-LAND+.45)/.45, 0), 1); u = t-LAND; up = ease((t-7.0)/.4); BUS.location = (0, g['BUSY'] + d, 9*(1-x*x) if x < 1 else .12*abs(math.sin(u*15))*math.exp(-u*8) + 14*up)
        for c in BUS.children: c.hide_render = x <= 0 or up >= 1
        m = ease((t-4.9)/.45); M.location.y = 10.5 + d; M.scale.y = max(m, .001); M.hide_render = m <= 0; camera(g['sc'], cl(t) + Vector((0, d, 0)), ct(t) + Vector((0, d, 0)))
    run(g, fr, f)
# ---- G: new hook "Don't pass this guy!" (frames 0-117) and the loop back into it (1019-1076). Same scene as B, run backward in time so B carries on from frame 159
def Gg(fr):
    g = setup('gap'); BUS, M = g['BUS'], g['GAPM']; T0, LAND = 4.07, 6.05; Z = 41/24; P0, Q0 = (2.2, -7.4, 9.6), (.1, 12.2, .6)
    cl = V((Z-2.42, (1.5, -9.2, 3.0)), (Z-1.3, (1.9, -8.8, 5.6)), (Z, P0), (6.6, (2.6, -5.2, 11.6))); ct = V((Z-2.42, (0, 7, .9)), (Z-1.3, (0, 9.4, .8)), (Z, Q0), (6.6, (.1, 11.7, .6)))
    def f(n):
        t = (n*24 + 41 - (1077 if n*24 > 900 else 0))/24; d = 2.0*(t-T0)
        for o, p in g['ROLL']: put(o, p + d)
        brake(g['ROLL'][0][0], 6); x = min(max((t-LAND+.45)/.45, 0), 1); u = t-LAND; BUS.location = (0, g['BUSY'] + d, 9*(1-x*x) if x < 1 else .12*abs(math.sin(u*15))*math.exp(-u*8))
        for c in BUS.children: c.hide_render = x <= 0
        M.location.y = 10.5 + d; M.scale.y = 1; M.hide_render = False; camera(g['sc'], cl(t) + Vector((0, d, 0)), ct(t) + Vector((0, d, 0)))
    run(g, fr, f)
# ---- N: opening where YOUR car hides in the jam, and the ending that comes back to it. Real seconds at 30 fps: 0-3.4 opening, 10-12.4 ending (last frame = frame 0)
HX, HY = float(os.environ.get('HX', '-1')), float(os.environ.get('HY', '19.7'))
def Nn(fr):
    g = setup('first'); h = bpy.data.objects['hero']; LW = g['LW']; jam = [(o, o.location.copy()) for o in bpy.data.objects if o.name.startswith('car') and o.type == 'MESH' and o.parent is None and abs(o.location.x) < 5.2]
    lane = sorted([j for j in jam if abs(j[1].x - HX*LW) < 1.2], key=lambda j: abs(j[1].y - HY)); print('LANE', sorted(round(j[1].y, 1) for j in lane)[:9], flush=True); o, p = lane[0]; X, Y0 = p.x, p.y; jam.remove(lane[0]); o.location.z = -60
    for c in o.children: c.hide_render = True
    P0, Q0 = (.9, 1.6, 2.5), (-.1, 14, 1.0); GO, IN = 2.02, 2.78      # the flight over the grey cars starts on "Yep", lands on "you"
    cl = V((0, P0), (GO, (.8, 2.6, 2.45)), (GO+.40, (X+1.0, Y0-11.5, 5.6)), (IN, (X+1.5, Y0-7.6, 3.1)), (3.5, (X+1.3, Y0-6.9, 2.8))); ct = V((0, Q0), (GO, (-.1, 14, 1.05)), (GO+.40, (X, Y0, .9)), (IN, (X, Y0+.3, .75)), (3.5, (X, Y0+.3, .75)))
    el = V((10, (-3.2, 9.0, 7.4)), (11.1, (.2, 3.6, 4.0)), (12.4, P0)); et = V((10, (.4, 26, .4)), (11.1, (0, 16, .8)), (12.4, Q0))
    def f(t):
        last = t > 9; q = 0 if last else .5*(1-math.exp(-t*2)); put(h, Y0 - q); h.location.x = X; h.hide_render = False; brake(h, 4)
        for o, p in jam: o.location.y = p.y - q; spin(o, q)
        camera(g['sc'], el(t) if last else cl(t), et(t) if last else ct(t))
    run(g, fr, f)
def lanes(g, l, ys, br=(8, 12), jit=.1): return [g['rnd']((l*g['LW'] + g['R'].uniform(-jit, jit), y), 0, g['R'].uniform(*br)) for y in ys]
# ---- C: you pass him, brakes, he rolls up; twice
def Cc(fr):
    g = setup('x'); C, R, LW = g['C'], g['R'], g['LW']; T0 = 8.85; G = C.car('suv', g['GREEN'], (0, 0), 0, 0, text='KFT 208'); h = C.hero(at=(0, -8), brake=6); lw = -LW
    H = K((T0, -8), (9.3, -5.6), (11.3, 19.2), (11.65, 20.2), (13.55, 20.4), (13.95, 22), (15.1, 35.2), (15.45, 36.3), (18.1, 36.5)); X = K((T0, 0), (9.05, 0), (9.85, lw), (18.1, lw)); Y = lambda t: 4.0*(t-T0)
    a = K((T0, 24), (10.2, 14), (11.3, 6.6), (18.1, 6.6)); ahead = lanes(g, -1, [100+6.4*i for i in range(16)]); behind = lanes(g, -1, [-100-6.4*i for i in range(4)]); front = lanes(g, 0, [200+6.5*i for i in range(16)], (4, 8)); back = lanes(g, 0, [-200-6.5*i for i in range(5)], (0, 1)); right = lanes(g, 1, [300+6.5*i for i in range(24)])
    sl = V((T0, (1.8, -21, 8.2)), (11.0, (3.6, -13, 6.8)), (13.4, (4.6, -11.5, 5.6)), (15.2, (3.4, -13, 7.2)), (18.1, (4.4, -10, 5.0))); cy = K((T0, 0), (11.6, 14.5), (13.5, 18.8), (15.4, 30), (18.1, 36))
    def f(t):
        y, hy = Y(t), H(t); G.location.y = 0; put(G, y); put(h, hy); h.location.x = X(t); v = (H(t+.05)-H(t-.05))/.1; h.rotation_euler[2] = math.pi + math.atan2(-(X(t+.05)-X(t-.05)), max(H(t+.05)-H(t-.05), .25))*.8; stop = v < 1.5 and t > 11; brake(h, 20 if stop else 0)
        for i, o in enumerate(ahead): put(o, hy + a(t) + 6.4*i); brake(o, 14 if stop else 3)
        for i, o in enumerate(behind): put(o, min(hy - 8.5 - 6.6*i, H(max(t-.25*(i+1), T0)) - 8 - 6.6*i) - (9 if t < 9.9 else 9*(1-ease((t-9.9)/1.3)))); brake(o, 12 if stop else 2)
        for i, o in enumerate(front): put(o, y + 17 + 6.6*i)
        for i, o in enumerate(back): put(o, y - (15.5 if t < 10 else 15.5 - 7*ease((t-10)/2)) - 6.8*i)
        for i, o in enumerate(right): put(o, -26 + 6.5*i + 2.6*(t-T0))
        c = sl(t); camera(g['sc'], c + Vector((0, cy(t), 0)), (-1.5, cy(t)+5.5, .6), 32)
    run(g, fr, f)
# ---- D: brake lights, one after another
def Dd(fr):
    g = setup('x'); C, R, LW = g['C'], g['R'], g['LW']; T0 = 17.95; h = C.hero(at=(0, 0), brake=6); L = [h] + lanes(g, 0, [-9-7.5*i for i in range(7)], (6, 7), .05); hit = [19.75, 21.0, 22.45, 23.2, 23.5, 23.8, 24.1, 24.4]; y0 = [8 - 7*i - 6.0*(hit[i]-hit[0]) for i in range(8)]; left = lanes(g, -1, [-6+13*i for i in range(12)], (0, 1)); right = lanes(g, 1, [2+15*i for i in range(9)], (0, 1)); ah = lanes(g, 0, [40+11*i for i in range(9)], (0, 1)); v = 6.0
    def pos(i, t): s = hit[i]; u = t-T0; ts = s-T0; return y0[i] + (v*u if t < s else v*ts + v*.55*(1-math.exp(-(t-s)/.55)))
    cl = V((T0, (2.9, -4.0, 2.1)), (19.6, (3.0, -1.5, 2.0)), (21.0, (4.8, -15, 5.0)), (23.4, (5.6, -26, 8.4))); ct = V((T0, (0, 9, .8)), (19.6, (0, 10, .7)), (21.0, (-.2, 1, .7)), (23.4, (-.4, -6, .6))); yy = lambda t: pos(0, t) - 8
    def f(t):
        for i, o in enumerate(L): put(o, pos(i, t)); brake(o, (0 if t < hit[i] else 14 + 3*min(i, 3)))
        for o, y in zip(left, range(-40, 200, 13)): put(o, y + 6*(t-T0))
        for o, y in zip(right, (-34, 30, 45, 60, 75, 90, 105, 120, 135)): put(o, y + 6*(t-T0))
        for o, y in zip(ah, range(24, 200, 11)): put(o, y + 6.5*(t-T0))
        camera(g['sc'], cl(t) + Vector((0, yy(t), 0)), ct(t) + Vector((0, yy(t), 0)), 36)
    run(g, fr, f)
# ---- E: the stop rolls backward, straight at him
def E(fr):
    g = setup('x'); C, R, LW = g['C'], g['R'], g['LW']; T0 = 23.3; v = 4.5; S, G0, O = 6.3, 8.0, 130; cars = []
    for l in (-1, 0, 1):
        for i in range(-10, 15):
            if l == 0 and i > 8: continue
            cars.append((lanes(g, l, [900+i*7+l*300])[0], i, l))
    G = C.car('suv', g['GREEN'], (0, -900), 0, 0, text='KFT 208'); red = marker(g, (1, .04, .02), 5.1, 'redm', .42); tail_ = lanes(g, 0, [-1200-7*i for i in range(4)], (0, 1))
    def when(i, l): return max((i + 3 + .35*l)*(G0-S)/v, -9)     # seconds after T0 when car i has to stop
    def f(t):
        u = t-T0; edge = None
        for o, i, l in cars:
            w = when(i, l); y = -S*i + (0 if u >= w else -v*(w-u)); d = u-w; y += -.6*math.exp(-abs(d)/.3)*0; put(o, y + O); on = d > -.35; brake(o, 14 if on else 0)
        f_ = u*v/(G0-S) - 3; edge = -S*f_ - 2.6; span(red, edge + O, 110 + O); gy = -S*8 - 24 - v*(5.6-u)*.8; put(G, gy + O)
        for k, o in enumerate(tail_): put(o, gy + O - 8 - 8*k)
        q = ease(u/4.5); camera(g['sc'], Vector((9, -34 + O, 24)).lerp(Vector((8, -93 + O, 19)), q), Vector((-.6, 2 + O, 0)).lerp(Vector((-.4, -64 + O, 0)), q), 34)
    run(g, fr, f)
# ---- F: he never stops
def F(fr):
    g = setup('x'); C, R, LW = g['C'], g['R'], g['LW']; T0 = 27.95; G = C.car('suv', g['GREEN'], (0, 0), 0, 0, text='KFT 208'); h = C.hero(at=(-LW, 30), brake=14); M = marker(g)
    Y = K((27.9, -2), (33.8, 11.2), (34.9, 13.6), (36.5, 19), (39.3, 32), (42.6, 52)); Fr = K((27.9, 26), (34.3, 26), (35.4, 28.5), (37, 37), (39.3, 53), (42.6, 85)); front = lanes(g, 0, [100+6.4*i for i in range(16)], (12, 12.1)); back = lanes(g, 0, [-100-6.8*i for i in range(8)], (0, .1)); sl = [y for y in np.arange(-34, 170, 6.4)]; left = lanes(g, -1, [y+400 for y in sl]); right = lanes(g, 1, [y+800 for y in sl]); hi = min(range(len(sl)), key=lambda i: abs(sl[i]-40)); left[hi].location.z = -50
    cam1 = V((27.9, (2.4, -13, 5.0)), (30.4, (2.9, -9, 5.2)), (33.6, (5.2, -11, 11.5)), (35.75, (4.6, -12, 12))); tg1 = V((27.9, (-.2, 5, .6)), (30.4, (-.1, 8, .6)), (33.6, (0, 5.5, .4)), (35.75, (0, 7, .4)))
    def f(t):
        y, fy = Y(t), Fr(t); put(G, y); put(h, sl[hi])
        for i, o in enumerate(front): put(o, fy + 6.4*i + max(0, (fy-26))*.12*i); brake(o, 13 if t < 34.2 else 0)
        for i, o in enumerate(back): put(o, y - 7.6 - 7.2*i)
        for i, o in enumerate(left):
            put(o, sl[i])
            if i == hi: o.location.z = -50
        for i, o in enumerate(right): put(o, sl[i] + 1.5)
        a, b = y + 2.5, fy - 2.6; span(M, a, b); M.hide_render = t < 30.7 or t > 39.3
        if t < 35.75: camera(g['sc'], cam1(t) + Vector((0, y, 0)), tg1(t) + Vector((0, y, 0)), 32)
        else: u = t-39.35; camera(g['sc'], (1.0 + .2*u, 28.0 + .7*u, 3.3 + .5*u), (-1.9, 42 + 1.6*u, .7), 28)
    run(g, fr, f)
# ---- H: his whole lane flows (seen from the front; cars drive towards us, so the sun is behind the camera)
def Hh(fr):
    g = setup('first'); T0 = 35.75; LW = g['LW']
    for o in list(bpy.data.objects):
        if o.name.startswith('car') and o.type == 'MESH' and o.parent is None and abs(o.location.x) < 1.2: o.location.z = -60
    bpy.data.objects['hero'].location.z = -60; R = g['R']; G = g['C'].car('suv', g['GREEN'], (0, 0), 180, 0, text='KFT 208'); back = [g['rnd']((R.uniform(-.1, .1), 7.6 + 7.2*i), 180, 0) for i in range(24)]
    cl = V((T0, (1.9, -8.5, 3.3)), (39.35, (2.4, -9.5, 7.2))); ct = V((T0, (0, 4, .9)), (39.35, (-.1, 7, .4)))
    def f(t):
        d = 4.6*(t-T0); G.location.y = 12 - d; spin(G, d)
        for i, o in enumerate(back): o.location.y = 19.6 + 7.2*i - d; spin(o, d)
        camera(g['sc'], cl(t) + Vector((0, 12 - d*.92, 0)), ct(t) + Vector((0, 12 - d*.92, 0)), 30)
    run(g, fr, f)
RA, RB = map(float, os.environ.get('RANGE', '0,999').split(','))      # RANGE=8.85,19.95 renders only those seconds (one part per machine)
CUTS = [('A', A, 0, 4.07), ('B', B, 4.07, 8.85), ('C', Cc, 8.85, 17.95), ('D', Dd, 17.95, 23.3), ('E', E, 23.3, 27.95), ('F', F, 27.95, 35.75), ('H', Hh, 35.75, 39.35), ('F', F, 39.35, 42.45), ('A', A, 42.45, END)]
if want == 'G': CUTS = [('G', Gg, 0, 118/24), ('G', Gg, 1019/24, 1077/24)]
if want == 'N': CUTS = [('N', Nn, 0, 3.5), ('N', Nn, 10, 12.41)]
if want.endswith('.json'):      # final render: python full.py OUT 1080x1920 SAMPLES 30 final_times.json ; PART=first,last output frames (one part per machine)
    import json
    PA, PB = map(int, os.environ.get('PART', '0,99999').split(',')); STEP = int(os.environ.get('STEP', '1')); L = [q for q in json.load(open(want)) if PA <= q[0] <= PB and (q[0]-PA) % STEP == 0 and not os.path.exists(f'{out}/{q[0]:04d}.png')]; FN = dict(N=Nn, B=B, C=Cc, D=Dd, E=E, F=F, H=Hh)
    for k in sorted({q[1] for q in L}):
        q = [x for x in L if x[1] == k]; TM.clear(); TM.update({x[0]: x[3] for x in q}); print('SCENE', k, q[0][2], len(q), flush=True); FN[q[0][2]]([x[0] for x in q])
    sys.exit()
for n, fn, a, b in CUTS:
    if want != 'all' and n not in want: continue
    fr = [k for k in ([round(x*FPS) for x in only] if only else range(math.ceil(a*FPS), math.ceil(b*FPS))) if a <= k/FPS + 1e-6 < b and RA <= k/FPS + 1e-6 < RB and not os.path.exists(f'{out}/{k:04d}.png')]
    if fr: fn(fr)
