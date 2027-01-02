"""Look v3: realistic highway.  python stills3.py a|b|c out.png [WxH] [samples]"""
import sys, os, math, random, bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import car as C, world as Wd
from mathutils import Vector
which, outp = sys.argv[1], sys.argv[2]; W, H_ = map(int, (sys.argv[3] if len(sys.argv) > 3 else '540x960').split('x')); SPP = int(sys.argv[4]) if len(sys.argv) > 4 else 24
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; R = random.Random(5); LW = Wd.LW
sc.render.engine = 'CYCLES'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 7; sc.cycles.transparent_max_bounces = 12; sc.render.resolution_x, sc.render.resolution_y = W, H_; sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = .22
GREEN = (.02, .36, .09); COL = [(.60, .61, .62), (.75, .75, .74), (.22, .235, .25), (.012, .013, .016), (.03, .065, .16), (.02, .10, .13), (.28, .24, .17), (.10, .11, .12), (.70, .70, .69)]; last = [None]
def rnd(at, h=0, b=0):
    c = R.choice([g for g in COL if g != last[0]]); last[0] = c; return C.car(R.choice(['sedan', 'suv', 'hatch', 'sedan', 'suv']), c, at, h, b, spill=(Vector((*at, 0)).length < 60))
def cam(loc, tgt, lens, f=None, focus=None):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); c.lens = lens; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; c.clip_end = 4000; sc.camera = o
    if f: c.dof.use_dof = True; c.dof.aperture_fstop = f; c.dof.focus_distance = (Vector(focus) - Vector(loc)).length
def lane(l, y, y1, b=(8, 13), gap=(5.9, 6.9)):
    while y < y1: rnd((l*LW + R.uniform(-.12, .12), y), R.uniform(-1, 1), R.uniform(*b)); y += R.uniform(*gap)
def track(rad=36.6, w=2.3):
    """22 cars on a circle: a test track in a field with trees, cones and a shed"""
    Wd.HAZE[0] = 170; Wd.sky(sc); g = Wd.noisy('grass', (.045, .10, .018), (.16, .22, .05), .45); Wd.box(-900, 900, -900, 900, -.6, -.03, g)
    def ann(r0, r1, z, m, a0=0, a1=2*math.pi, n=240):
        V = [(r*math.cos(a0+(a1-a0)*i/n), r*math.sin(a0+(a1-a0)*i/n), z) for i in range(n+1) for r in (r0, r1)]; me = bpy.data.meshes.new('an'); me.from_pydata(V, [], [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(n)]); me.materials.append(m); sc.collection.objects.link(bpy.data.objects.new('an', me))
    wh = C.mat('line', (.75, .75, .72), .6); ann(rad-w-1.5, rad+w+1.5, 0, Wd.asphalt()); ann(rad-w-.15, rad-w, .008, wh); ann(rad+w, rad+w+.15, .008, wh)
    co = C.mat('cone', (1, .16, .01), .5); 
    for i in range(44):
        a = 2*math.pi*i/44
        for r in (rad-w-.9, rad+w+.9): bpy.ops.mesh.primitive_cone_add(vertices=20, radius1=.24, radius2=.04, depth=.75, location=(r*math.cos(a), r*math.sin(a), .37)); bpy.context.object.data.materials.append(co)
    T = [Wd.tree_mesh(i, 11+i) for i in range(6)]
    for _ in range(330):
        a = R.uniform(0, 6.283); r = 54 + R.random()**1.5 * 230; o = bpy.data.objects.new('t', T[R.randrange(6)]); sc.collection.objects.link(o); o.location = (r*math.cos(a), r*math.sin(a), 0); k = R.uniform(.8, 1.4); o.scale = (k,)*3; o.rotation_euler[2] = R.uniform(0, 6.3)
        if a > 3.6 and a < 5.8 and r < 95: bpy.data.objects.remove(o)
    n = 22; jam = 9; th = -math.pi/2 - jam*5.7/rad/2; free = (2*math.pi - (jam-1)*5.7/rad) / (n-jam+1)
    for i in range(n):
        b = 0 if i >= jam else 12 - i*.6; rnd((rad*math.cos(th), rad*math.sin(th)), math.degrees(th), b); th += 5.7/rad if i < jam-1 else free
ox = 0 if which == 'd' else Wd.highway(sc, sign_y={'a': 62, 'b': 75}.get(which))
for l in (() if which == 'd' else (-1, 0, 1)):           # a few cars on the other side, coming towards us
    y = 5 + R.uniform(0, 30)
    while y < 260: rnd((ox + l*LW, y), 0 if which in ('first', 'last') else 180, 0); y += R.uniform(22, 60)
if which == 'a':     # opening: you, stuck behind the guy with the gap
    C.hero(at=(0, 0), brake=6); C.car('suv', GREEN, (0, 8.2), 0, 0); lane(0, 31, 190); lane(-1, -1.5, 190); lane(1, 2.0, 190); cam((.9, -7.6, 3.1), (-.05, 7, 1.35), 30)
if which == 'b':     # the gap does its job
    C.car('suv', GREEN, (0, -1.5), 0, 0); rnd((0, -12), 0, 0); lane(0, 18, 190); lane(-1, -17, 190); lane(1, -15, 190); cam((0, -21, 11), (0, 9, 0), 36)
if which == 'c':     # each one brakes harder
    C.hero(at=(0, 13), brake=3)
    for y, b in ((3.2, 6), (-4.8, 11), (-11.3, 18)): rnd((0, y), 0, b)
    lane(-1, -10, 190, (0, .5), (14, 24)); cam((5.6, -18.5, 4.8), (-.1, 0, .5), 44)
if which == 'd': track(); cam((0, -92, 100), (0, 4, 0), 33)
if which in ('first', 'last'):     # the loop pair: same cars, same camera. last = you tap your brakes; first = everyone behind you is stuck, you are free
    on = which == 'first'; C.hero(at=(0, 0), heading=180 + (0 if on else 0), brake=0 if on else 22)      # seen from the front, coming at us; in 'last' the cars behind have not closed up yet
    for l in (-1, 0, 1):
        y = {-1: 8.6, 0: 10.4, 1: 7.9}[l]; k = 0
        while y < 230:
            g_ = R.uniform(5.5, 6.1); h_ = R.uniform(-1.5, 1.5); dx = R.uniform(-.15, .15); b_ = R.uniform(8, 13); rnd((l*LW + dx, y + (0 if on else 2.2 + k*.9)), 180 + h_, b_ if on else 0); y += g_; k += 1
    cam((1.5, -7.4, 3.5), (.1, 4.2, 1.55), 30)
def bus():
    """a plain yellow bus, 11 m, used to measure the gap"""
    r = bpy.data.objects.new('bus', None); sc.collection.objects.link(r); Y = C.mat('busy', (.95, .50, .01), .3, 0, 1); K = C.mat('busd', (.015, .017, .02), .08, 0, 1); T = C.mat('buslamp', (.5, .01, .01), .2, emit=(1, .02, .01)); W_ = C.mat('busw', (.85, .85, .83), .4); b = Wd.box
    P = [b(-1.22, 1.22, -5.5, 5.5, .45, 3.05, Y, .16), b(-1.235, 1.235, -5.0, 4.9, 1.72, 2.55, K, .05), b(-.95, .95, -5.53, 5.53, 1.65, 2.6, K, .06), b(-1.24, 1.24, -5.2, 5.2, 1.25, 1.31, K), b(-1.24, 1.24, -5.2, 5.2, .92, .98, K), b(-1.15, 1.15, -5.62, -5.3, .42, .68, K, .04), b(-1.05, 1.05, -4.6, 4.6, 3.0, 3.12, W_, .05)]
    P += [b(x-.13, x+.13, -5.56, -5.4, z-.12, z+.12, T, .04) for x in (-1.0, 1.0) for z in (1.2, 2.82)]
    P += [b(x-.03, x+.03, y-.05, y+.05, 1.7, 2.58, Y) for x in (-1.23, 1.23) for y in (-3.6, -2.2, -.8, .6, 2.0, 3.4)]
    for x in (-1.08, 1.08):
        for y in (-3.4, 3.5):
            for rr, dp, m in ((.48, .32, C.mat('dark', (.018, .018, .02), .55)), (.24, .36, W_)): bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=rr, depth=dp, location=(x, y, .48), rotation=(0, math.pi/2, 0)); o = bpy.context.object; o.data.materials.append(m); P.append(o)
    for o in P: o.parent = r
    return r
if which == 'gap':     # moving shot: you behind the guy with the gap; everything rolls slowly forward
    h = C.hero(at=(0, 0), brake=5); G_ = C.car('suv', GREEN, (0, 7.6), 0, 0, text='KFT 208'); ROLL = [(h, 0.0), (G_, 7.6)]; y = 26.5
    while y < 190: ROLL.append((rnd((R.uniform(-.1, .1), y), 0, R.uniform(7, 12)), y)); y += R.uniform(5.9, 6.7)
    for l in (-1, 1):
        y = -7 + l
        while y < 190: ROLL.append((rnd((l*LW + R.uniform(-.12, .12), y), R.uniform(-1, 1), R.uniform(7, 12)), y)); y += R.uniform(6, 6.9)
    g = C.mat('gap', (.05, .9, .25), .6, emit=(.05, .9, .25)); b_ = g.node_tree.nodes['Principled BSDF']; b_.inputs['Emission Strength'].default_value = .3; b_.inputs['Alpha'].default_value = .5; GAPM = box(-1.25, 1.25, 0, 12.6, .012, .016, g) if 'box' in globals() else Wd.box(-1.25, 1.25, 0, 12.6, .012, .016, g)
    BUS = bus(); BUSY = 16.9; BUS.location = (0, BUSY, 0); cam((2, -8.8, 4.4), (0, 8, .9), 30)
sc.render.filepath = outp; bpy.ops.render.render(write_still=True)
