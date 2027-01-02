"""The whole Short, moving.  python anim.py OUTDIR WxH SAMPLES [frames as 0,50,100 or 0-1045 or 0-1045/3]    POS=file.json: no pictures, only where things are on screen"""
import sys, os, json, math, random, time
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D); import motion as mo
out, res, spp = sys.argv[1:4]; FR = sys.argv[4] if len(sys.argv) > 4 else f'0-{mo.N-1}'
if ',' in FR or '-' not in FR: FR = [int(x) for x in FR.split(',')]
else: a, _, st = FR.partition('/'); a, b_ = a.split('-'); FR = list(range(int(a), int(b_)+1, int(st or 1)))
src = open(os.path.join(D, 'still.py')).read(); head = src.split('tool0 = set(')[0]; room = src.split('# ---- workbench, wall')[1].split('# ---- impact flash')[0]; room = '#' + room
sys.argv = ['x', 'first', 'o', res, spp]; g = {'__file__': os.path.join(D, 'still.py'), '__name__': 's', 'PZ': -9.2}; exec(head, g)
import bpy; from mathutils import Vector; from bpy_extras.object_utils import world_to_camera_view
globals().update({k: g[k] for k in 'sc M b lathe tube ring noisy rad cast cutf shell rubber steel dsteel chrome black orange cop lam rust plate C Wd'.split()}); PZ = -9.2; exec(room, g); BZ = PZ-1.5
bench = noisy(M('benchfront', (.1, .05, .02), .6), 2, (.07, .034, .015), (.15, .078, .034), .1, (.1, .7, .7)); b(-40, 40, -8.6, -8, -34, BZ-1.45, bench)
for x in (-13, 0, 13): b(x-6, x+6, -8.8, -8.5, BZ-7.6, BZ-2.4, g['wood'], .15); b(x-1.6, x+1.6, -9.4, -9.1, BZ-5.1, BZ-4.7, g['ts'], .15); [b(x+s-.15, x+s+.15, -9.2, -8.7, BZ-5.05, BZ-4.75, g['ts']) for s in (-1.4, 1.4)]
s_ = sc; c = s_.cycles; c.max_bounces = 4; c.diffuse_bounces = 1; c.glossy_bounces = 3; c.transmission_bounces = 0; c.transparent_max_bounces = 2; c.caustics_reflective = c.caustics_refractive = False; c.use_adaptive_sampling = True; c.adaptive_threshold = .05; c.adaptive_min_samples = 4; c.denoising_prefilter = 'FAST'; c.seed = 7; s_.render.use_persistent_data = True
class G:
    """a group of parts moved together: use as  with G('name') as x: ...build..."""
    def __init__(s, name, parent=None): s.e = bpy.data.objects.new(name, None); sc.collection.objects.link(s.e); s.e.parent = parent.e if parent else None; s.obs = []; s.kids = []; parent and parent.kids.append(s)
    def __enter__(s): s.was = set(bpy.data.objects); return s
    def __exit__(s, *a):
        for o in bpy.data.objects:
            if o not in s.was and o.parent is None and o is not s.e: o.parent = s.e; s.obs.append(o)
    def show(s, v): [setattr(o, 'hide_render', not v) for o in s.obs]; [k.show(v) for k in s.kids]
    def at(s, x=0, y=0, z=0, rz=0): s.e.location = (x, y, z); s.e.rotation_euler.z = rad(rz)
AW, JW = mo.AW, mo.JW
tool = G('tool')
# ---- parts that can turn, each built at angle 0
anvil = G('anvil', tool)
with anvil:
    lathe(ring(.01, .92, -3.9, .35), [steel], bev=.06); lathe(ring(.01, 1.25, -1.62, -1.40), [steel], bev=.05)
    for s in (0, 180): lathe(ring(.7, 2.45, -1.38, 0), [steel], -AW/2 + s, AW/2 + s, bev=.09)
    o = b(-.62, .62, -.62, .62, -5.0, -3.8, steel, .08); o.rotation_euler.z = rad(30)
socket = G('socket', tool)
with socket:
    hexr = lambda r, k, t: r / math.cos(((t + rad(30)) % rad(60)) - rad(30)) if k in (0, 5) else r
    lathe([(1.32, -7.95), (1.88, -7.95), (1.94, -7.85), (1.94, -6.2), (1.55, -5.7), (1.32, -6.0)], [chrome, cutf], -28, 208, seg=144, bev=.03, rmod=hexr)
    lathe([(.05, -6.0), (1.55, -6.0), (1.55, -3.75), (1.48, -3.65), (.05, -3.65)], [chrome], bev=.05); lathe(ring(1.5, 1.565, -5.0, -4.85), [black])
hammer = G('hammer', tool)
with hammer:
    z = .12; lathe([(.95, z), (2.72, z), (2.72, z+2.75), (2.2, z+2.75), (2.2, z+2.1), (.95, z+2.1)], [orange], bev=.09)
    for s in (0, 180): lathe(ring(1.25, 2.72, z-1.35, z+.1), [orange], -JW/2 + s, JW/2 + s, bev=.08)
    lathe(ring(2.6, 2.735, z+2.0, z+2.12), [black])
    for s in (90, 270): lathe(ring(2.6, 2.737, z+.5, z+1.6), [black], s-1.6, s+1.6)           # paint marks: turning is easy to see
spring = G('spring', tool)
with spring: sp = tube([(1, 0, i) for i in range(261)], .19, steel)
def set_spring(lift):
    z0, z1 = .12+lift+2.31, 6.09; T = 5.2
    for i, p in enumerate(sp.data.splines[0].points): a = i/260*T*2*math.pi; p.co = (1.78*math.cos(a), 1.78*math.sin(a), z0+(z1-z0)*i/260, 1)
carrier = G('carrier', tool)
with carrier:
    lathe(ring(.01, .85, .36, 6.6), [dsteel]); lathe(ring(.5, 2.55, 6.3, 6.75), [dsteel], bev=.07)
    for a in range(0, 360, 60): lathe(ring(.01, .16, 6.7, 6.79), [black]).location = (2.3*math.cos(rad(a)), 2.3*math.sin(rad(a)), 0)
def gear(r, z, h, n, mat): lathe(ring(.01, r, z, z+h), [mat], seg=n*8, rmod=lambda q, k, t: q if q < .1 else q + .10*max(-1, min(1, 2.2*math.cos(n*t)))); lathe(ring(.01, .2, z+h, z+h+.12), [steel])
planet = []
for i in range(3):
    p = G(f'planet{i}', carrier); a = rad(120*i); p.e.location = (1.42*math.cos(a), 1.42*math.sin(a), 0)
    with p: gear(.84, 6.8, .8, 14, steel)
    planet.append(p)
rotor = G('rotor', tool)
with rotor:
    gear(.48, 6.8, .85, 9, cop); lathe(ring(.01, .3, 7.5, 14), [steel]); lathe(ring(.01, 1.5, 8.7, 12), [lam], bev=.08)
    for i in range(12): a = i*30; lathe(ring(1.3, 1.545, 8.78, 11.92), [cop if i % 3 == 0 else dsteel], a-4, a+4)     # slots, so you see it spin
fixed = G('fixed', tool); cover = G('cover', tool)
def rim(prof, mats, bev):
    with fixed: lathe(prof, mats, -14, 194, bev=bev)
    with cover: lathe(prof, mats, 194.4, 345.6, bev=bev)
nose = [(1.3, -3.0), (1.75, -3.0), (1.85, -2.85), (1.95, -2.2), (3.05, -1.75), (3.45, -1.2), (3.5, 6.2), (3.5, 7.7), (2.95, 7.7), (2.95, -1.05), (2.75, -1.5), (1.0, -1.9), (1.0, -2.9)]
rim(nose, [cast, cutf], .07); rim(ring(3.35, 3.72, 6.7, 7.5), [rubber, rubber], .08)
rim([(2.95, 7.72), (3.55, 7.72), (3.6, 9), (3.55, 13), (3.0, 14.3), (.6, 14.6), (.6, 14.2), (2.7, 13.9), (3.0, 12.8)], [shell, M('cut2', (.10, .115, .14), .5)], .06)
with fixed:
    lathe(ring(1.7, 2.75, 8.9, 11.8), [lam, lam], -8, 188)
    for i in range(11):
        a = rad(4 + i*17.6)
        for zc in (8.62, 12.05): o = lathe([(.18*math.cos(q*math.pi/4)+.30, .26*math.sin(q*math.pi/4)) for q in range(8)], [cop], seg=20); o.location = (2.2*math.cos(a), 2.2*math.sin(a), zc); o.rotation_euler = (0, rad(90), a)
    for a in (40, 75, 105, 140): lathe(ring(3.4, 3.62, -.6, 6), [cast], a-3, a+3, bev=.08)
    for sx in (-1, 1): lathe(ring(.01, .42, 0, 1.0), [cast], bev=.06).location = (sx*3.62, .9, 5.4); lathe(ring(.01, .27, -.25, .05), [black], seg=6, smooth=False).location = (sx*3.62, .9, 5.4)
    h = b(3.0, 16, -1.25, 2.0, 8.3, 11.6, shell, .8); h.modifiers['b'].segments = 8; h.data.shade_smooth(); q = b(6.6, 16, -1.42, 2.15, 8.1, 11.8, rubber, .85); q.modifiers['b'].segments = 8; q.data.shade_smooth(); b(4.3, 6.4, -.55, 1.2, 7.55, 8.7, dsteel, .25)
# ---- the stuck nut on its bolt, the plate, two more rusty bolts
nut = G('nut')
with nut: lathe([(.715, PZ+.22), (1.30, PZ+.22), (1.30, PZ+1.80), (1.12, PZ+1.98), (.715, PZ+1.98)], [rust], 30, 390, seg=6, smooth=False, bev=.06)
lathe(ring(.01, 1.7, PZ, PZ+.2), [rust], bev=.06)
bolt = [(.01, PZ)]
for i in range(10): bolt += [(.60, PZ+.20+i*mo.PITCH), (.70, PZ+.20+(i+.5)*mo.PITCH)]
lathe(bolt + [(.52, PZ+2.78), (.01, PZ+2.80)], [noisy(M('boltm', (.4, .2, .1), .6, .5), 3, (.16, .10, .07), (.42, .27, .18), .3)])
b(-7.5, 7.5, -3.4, 4.5, PZ-1.5, PZ, plate, .12)
for x in (-5.4, 5.4): lathe([(.01, 0), (.95, 0), (.95, .7), (.8, .85), (.01, .85)], [rust], seg=6, smooth=False, bev=.06).location = (x, .3, PZ)
# ---- spanner
span = G('spanner')
with span: lathe([(1.55, 0), (2.75, 0), (2.75, .75), (1.55, .75)], [chrome], seg=72, bev=.1, rmod=lambda q, k, t: q if q > 2 else 1.32/math.cos(((t + rad(30) + rad(52)) % rad(60)) - rad(30))); b(2.5, 14, -.62, .62, .1, .65, chrome, .2); b(3.6, 13, -.3, .3, .62, .68, dsteel, .03)
# ---- the ordinary drill: pale body, round chuck, closed socket
pale = noisy(M('pale', (.6,)*3, .45), 10, (.50, .52, .50), (.56, .58, .56), .1); drill = G('drill'); chuck = G('chuck')
with drill:
    lathe([(.01, -.6), (1.9, -.6), (2.3, -.2), (2.45, 1.2), (2.45, 7.6), (2.2, 8.7), (1.5, 9.3), (.01, 9.4)], [pale], bev=.1); lathe(ring(2.3, 2.52, .5, 1.0), [rubber], bev=.06); lathe(ring(1.2, 1.75, -1.1, -.5), [black], bev=.05)
    for i in range(5): [lathe(ring(2.3, 2.47, 6.0+i*.42, 6.2+i*.42), [black], a-20, a+20) for a in (-90, 90, 180)]
    h = b(1.6, 13, -1.05, 1.05, 3.0, 5.6, rubber, .9); h.modifiers['b'].segments = 8; h.data.shade_smooth(); b(11.6, 15.6, -1.9, 1.9, 2.1, 6.4, rubber, .5); b(15.3, 15.7, -1.3, 1.3, 2.9, 5.6, pale, .15); b(11.9, 12.5, -1.98, 1.98, 2.4, 6.1, pale, .1); b(3.0, 5.0, -.5, .5, 2.4, 3.4, black, .3)
with chuck:
    lathe([(.01, -4.4), (.75, -4.4), (1.65, -3.0), (1.65, -1.1), (.01, -1.1)], [dsteel], bev=.08)
    for i in range(24): lathe(ring(1.6, 1.72, -2.9, -1.3), [black], i*15-2, i*15+2)
    lathe(ring(.01, .5, -5.4, -4.3), [steel], seg=6, smooth=False); lathe([(1.32, -7.95), (1.88, -7.95), (1.94, -7.85), (1.94, -5.6), (1.6, -5.2), (.01, -5.2), (.01, -6.2), (1.32, -6.2)], [chrome], seg=144, bev=.03, rmod=lambda r, k, t: r / math.cos(((t + rad(30)) % rad(60)) - rad(30)) if k in (0, 7) else r)
# ---- flash at the point of contact, rust chips
em = M('flash', (1, .9, .5), .5, emit=(1, .72, .22)); em.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 5; flash = G('flash'); random.seed(4)
with flash:
    for i in range(12):
        t = rad(i*30 + random.uniform(-8, 8)); L = random.uniform(.45, .8)*(1.25 if i % 2 else .8); d = Vector((math.cos(t), -.35, math.sin(t))); n = Vector((-math.sin(t), 0, math.cos(t)))*.055; q = d*.5
        me = bpy.data.meshes.new('s'); me.from_pydata([q+n, q-n, d*(.5+L)], [], [(0, 1, 2)]); me.materials.append(em); o = bpy.data.objects.new('s', me); sc.collection.objects.link(o); o.visible_shadow = False
a = rad(mo.A0-AW/2); FP = Vector((2.78*math.cos(a), 2.78*math.sin(a), -.68)); fl = bpy.data.lights.new('f', 'POINT'); fl.color = (1, .7, .3); fl.shadow_soft_size = .3; o = bpy.data.objects.new('f', fl); sc.collection.objects.link(o); o.location = FP + Vector((0, -.7, 0))
chips = []; random.seed(9)
for i in range(34): o = lathe([(.02, 0), (random.uniform(.05, .19), .04), (.02, .09)], [rust], seg=5, smooth=False, name='chip'); chips.append((o, random.uniform(0, 6.283), random.random(), random.random(), random.random()*9))
BIG = [mo.w('punch')+.08, mo.t_wham, mo.t_pop]; BURST = [(t, 12, 3.5) for t in mo.hits if t < mo.t_try and t not in BIG] + [(BIG[0], 26, 6), (BIG[1], 20, 5), (mo.t_nut+.5, 9, 1.6), (mo.w('stuck', 2), 8, 1.4), (mo.t_pop, 34, 8)] + [(t, 9, 3.5) for t in mo.hits if mo.t_hits < t < mo.t_pop-.5]; BURST.sort()
def set_chips(t):
    now = [x for x in BURST if x[0] <= t < x[0]+1.8]; e = now[-1] if now else None
    for i, (o, a, r1, r2, r3) in enumerate(chips):
        o.hide_render = not (e and i < e[1])
        if o.hide_render: continue
        u = t-e[0]; k = random.Random(int(e[0]*100)*50+i); a = k.uniform(0, 6.283); v = e[2]*(.35+.65*k.random()); up = e[2]*(.5+k.random()); r = 1.55+v*min(u, .9); z = max(PZ+1.0+k.random()+up*u-14*u*u, PZ+.02 if r < 3.3 else BZ+.02); o.location = (r*math.cos(a), r*math.sin(a), z); o.rotation_euler = (r1*6+u*9*(z > PZ+.1), r3+u*7*(z > PZ+.1), 0)
# ---- camera: (time, place, target, lens); 'cut' starts a new shot
FIRST = ((-3.2, -30, 5.0), (.9, 0, -3.7), 43); WIDE = ((-4.5, -44, 10), (3.6, -2, .6), 44); MOTOR = ((-3.0, -23, 11.5), (.3, 0, 8.4), 50); LOW = ((-2.6, -17, -3.5), (.1, 0, -6.7), 50); CLIMB = ((-2.2, -21, 5.2), (.1, 0, .9), 48); EDGE = ((-1.4, -16.5, 3.0), (.1, 0, -.6), 48); HIT = ((-1.8, -19, 4.2), (.1, 0, -.8), 50); NUTC = ((-3.0, -14, -4.6), (0, 0, -8.3), 48); MID = ((-3.0, -27, 3.0), (.5, 0, -3.7), 42); FREE = ((2.6, -20, 7.0), (0, 0, -.2), 48); POP = ((-3.2, -24, -1.5), (.2, 0, -5.9), 48); SPAN = ((-3.5, -23, 3.5), (2.4, -1.5, -9.0), 44); DR = ((-5.0, -40, 8), (3.4, -2, -1.6), 44); DR2 = ((-9, -36, 17), (2.2, -4, -1.6), 44); DN = ((-3.5, -17, -2.5), (.2, 0, -7.6), 48)
def off(c, dx=0, dy=0, dz=0, tz=0, dl=0): return ((c[0][0]+dx, c[0][1]+dy, c[0][2]+dz), (c[1][0], c[1][1], c[1][2]+tz), c[2]+dl)
m = mo; SHOTS = [
    [(0, FIRST), (m.w('nut'), off(FIRST, .3, 2.0)), (m.w('punch'), off(FIRST, .6, 3.6)), (m.t_but, off(FIRST, .5, 3.0)), (m.w('why')+.5, WIDE), (m.t_try, off(WIDE, .6, 3))],
    [(m.t_try, SPAN), (m.w('hand'), off(SPAN, .5, 2)), (m.t_drill, off(SPAN, 1.0, 4.5))],
    [(m.t_drill, DR), (m.t_ow-.2, off(DR, .6, 3)), (m.t_still, off(DR, .6, 1))],
    [(m.t_still, DN), (m.t_again, off(DN, .8, 2))],
    [(m.t_again, off(DR2, 0, 2)), (m.t_cheat, off(DR2, 1.5, 4))],
    # one unbroken camera move from here to the pop: it travels just before each sentence starts and drifts in between
    [(m.t_cheat, WIDE), (m.w('cheats')-.1, off(WIDE, .3, 1.5)), (m.w('hiding'), off(FIRST, .2, 1.5)), (m.t_stuck-.28, off(FIRST, .8, 5)),
     (m.t_stuck+.25, LOW), (m.w('stuck')+.12, off(LOW, .2, .5)), (m.w('motor')+.28, MOTOR), (m.w('turning')+.12, off(MOTOR, .3, .6)), (m.t_climb+.35, CLIMB), (m.t_high-.3, off(CLIMB, .8, 2.2)),
     (m.t_high+.2, EDGE), (m.t_slip, off(EDGE, .8, 1.2)), (m.t_wham-.05, off(EDGE, 2.2, 1.4, .8)), (m.t_wham+.08, HIT), (m.t_nut-.3, off(HIT, .8, 1.5)),
     (m.t_nut+.25, NUTC), (m.t_hits-.25, off(NUTC, 1.2, 1.6)), (m.t_hits+.25, MID), (m.w('often'), off(MID, .4, 1)), (m.t_arm-.25, off(MID, 1.0, 4)),
     (m.t_arm+.25, WIDE), (m.t_free-.22, off(WIDE, .3, 1.5)), (m.t_free+.28, FREE), (m.t_so-.25, off(FREE, -1.4, 1.3)), (m.t_so+.25, off(WIDE, .4, 2.5)), (m.t_58-.3, off(WIDE, 1.6, 6)),
     (m.t_58+.2, off(MID, 0, 2)), (m.w('fifty-nine'), off(MID, .4, 3.4, -1.2, -.8)), (m.t_60, off(MID, .3, 4.4, -2.4, -1.4)), (m.t_pop-.04, off(POP, .2, 3)), (m.t_pop+.1, off(POP, 0, -.5)), (m.t_pop+.62*m.OFF, off(POP, .6, 0, 1, 1.0)), (m.t_next-.14, off(POP, .7, -1, 2.0, 2.2)), (m.t_next, off(POP, .7, -1, 2.0, 2.2))],
    [(m.t_next, FIRST), (m.END, FIRST)]]
WHIP = [(m.t_try, 7), (m.t_drill, 7), (m.t_cheat, 7), (m.t_next, 13)]; CUTS = [s[0][0] for s in SHOTS]; PATH = [[m.K(*[(t, (list(c[0])+list(c[1])+[c[2]])[i]) for t, c in s]) for i in range(7)] for s in SHOTS]
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam; cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 36; cd.dof.use_dof = True; cd.dof.aperture_fstop = .2
def shot(t): return max(i for i, a in enumerate(CUTS) if a <= t+1e-6)
def camera(t):
    i = shot(t); v = [f(t) for f in PATH[i]]; L, T = Vector(v[:3]), Vector(v[3:6]); fd = (T-L).length-2
    for c, d in WHIP:                                                                    # a quick swing sideways joins two places, no dead stop
        if c-.13 <= t < c: T.x += d*((t-c+.13)/.13)**2
        elif c <= t < c+.2: T.x -= d*(1-(t-c)/.2)**2
    for h in reversed(m.hits + [m.t_ow-.18, m.t_again+.42, m.LAND]):                     # small shake after a hit
        if h <= t < h+.35: u = t-h; k = (.42 if h in BIG else .22 if h in (m.LAND, m.t_ow-.18, m.t_again+.42) else .10)*math.exp(-u*11); T += Vector((k*math.sin(u*75), 0, k*math.cos(u*62))); break
    cam.location = L; cam.rotation_euler = (T-L).to_track_quat('-Z', 'Y').to_euler(); cd.lens = v[6]; cd.dof.focus_distance = fd
def pose(t):
    s = m.state(t); i = shot(t); wrench = i not in (1, 2, 3, 4); tool.show(wrench); span.show(i == 1); drill.show(i in (2, 3, 4)); chuck.show(i in (2, 3, 4))
    if wrench:
        ho = [h for h in m.hits if h <= t < h+.2]; jolt = -1.1*math.exp(-(t-ho[-1])*20) if ho else 0
        tool.at(0, 0, s['tool'], 0); fixed.at(rz=jolt); anvil.at(rz=s['A']); socket.at(rz=s['nut']); hammer.at(z=s['lift'], rz=s['H']); spring.at(rz=s['H']); set_spring(s['lift']); S = s['S']; carrier.at(rz=S); sun = S*(1+37/9); rotor.at(rz=sun)
        for k, p in enumerate(planet): a = S+120*k; p.e.rotation_euler.z = rad(a-(180-9*(a-sun))/14-S)
        op = m.ease((t-(m.w('cheats')-.12))/.85); cover.show(m.t_cheat <= t and op < 1); cover.at(-15*op, -5*math.sin(min(op*2, 1)*math.pi/2), 0, -25*op)
    if i == 1: z, r = m.spanner(t); span.at(z=PZ+.55+z, rz=-52+r)
    if i in (2, 3, 4): d = 5*(1-m.ease((t-m.t_drill)/.4)) if i == 2 else 0; drill.at(z=d, rz=m.kick(t)); chuck.at(z=d)
    nut.at(z=s['nutz'], rz=s['nut']); set_chips(t)
    age = min([t-h for h in m.hits if h <= t+1e-6] or [9]); big = any(0 <= t-h < .3 for h in BIG); life = (.10 if t >= m.t_pop else .26) if big else (.041 if m.w('often')-.05 < t < m.t_arm else .085); on = wrench and age < life; flash.show(on); k = (1.25 if big else .62)*(.7+.5*age/life); flash.e.location = FP + Vector((0, 0, s['tool'])); flash.e.scale = (k,)*3; fl.energy = (45 if big else 14)*(1-age/life) if on else 0
    o = orange.node_tree.nodes['Principled BSDF']; o.inputs['Emission Color'].default_value = (1, .25, .02, 1); o.inputs['Emission Strength'].default_value = .5*math.exp(-((t-m.w('hammer')-.25)/.22)**2); camera(t)
ANCH = {'nut': (0, -1.3, PZ+1), 'washer': (0, -1.7, PZ), 'hammer': (0, -2.72, 1.5), 'hit': tuple(FP), 'handle': (13, -1.4, 10), 'handle_low': (10, -1.4, 8), 'motor': (0, -1.5, 10.3), 'spring': (1.8, -1.6, 4.3), 'side': (3.9, 0, 1.5), 'spanner': (9*math.cos(rad(-52)), 9*math.sin(rad(-52)), PZ+1), 'drill': (9, -1, 3)}
os.makedirs(out, exist_ok=True)
if os.environ.get('POS'):
    R = {}
    for f in range(m.N): t = f/m.FPS; camera(t); bpy.context.view_layer.update(); R[f] = {k: [round(q.x, 4), round(1-q.y, 4)] for k, p in ANCH.items() for q in [world_to_camera_view(sc, cam, Vector(p))]}
    json.dump(dict(cuts=[c for c, _ in WHIP], pos=R), open(os.environ['POS'], 'w')); sys.exit()
for f in FR:
    p = f'{out}/{f:04d}.png'
    if os.path.exists(p): continue
    pose(f/m.FPS); sc.render.filepath = p; t = time.time(); bpy.ops.render.render(write_still=True); print('T', f, round(time.time()-t, 1), flush=True)
