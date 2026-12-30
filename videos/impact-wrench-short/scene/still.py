"""Impact wrench cut open on a workbench.  python still.py first|spanner|kick|calm|climb|hit|off out.png WxH spp     (1 unit = about 1 cm, tool points down, camera at -y)
Pose: LIFT = how far the hammer has slid back, GAP = degrees the hammer still has to turn before it hits the anvil (0 = touching)."""
import sys, os, math, random, time, bpy
from mathutils import Vector
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../traffic-jam-short/scene')); import car as C, world as Wd
shot, out, (W, H), spp = sys.argv[1], sys.argv[2], map(int, sys.argv[3].split('x')), int(sys.argv[4])
LIFT, GAP, WING = {'first': (0, 34, -40), 'hit': (0, 0, -66), 'climb': (1.5, -38, -60), 'off': (0, 20, -40), 'spanner': (0, 34, -40), 'kick': (0, 34, -40), 'calm': (0, 34, -40)}[shot]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; M = C.mat; b = Wd.box; rad = math.radians; random.seed(4)
sc.render.engine = 'CYCLES'; sc.cycles.samples = spp; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.render.resolution_x, sc.render.resolution_y = W, H; sc.view_settings.view_transform = 'Standard'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background'].inputs; bg[0].default_value = (.62, .70, .85, 1); bg[1].default_value = .42
def area(loc, e, s, col, to=(0, 0, 0)):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.size = s; l.color = col; o = bpy.data.objects.new('a', l); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
area((-13, -15, 13), 3300, 7, (1, .95, .87)); area((14, -11, 3), 1300, 5, (.80, .89, 1)); area((-9, 9, 10), 1500, 5, (1, .85, .65)); area((10, 10, 12), 1300, 5, (.7, .84, 1)); area((0, -9, -7), 160, 4, (1, .93, .85), (0, 0, -8))

def noisy(m, scale, c0, c1, bump=0, stretch=(1, 1, 1), lo=.35, hi=.68):
    nt = m.node_tree; p = nt.nodes['Principled BSDF']; lk = nt.links.new; tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 7; r = nt.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = lo, hi; e[0].color, e[1].color = (*c0, 1), (*c1, 1)
    lk(tc.outputs['Object'], mp.inputs[0]); lk(mp.outputs[0], n.inputs[0]); lk(n.outputs['Fac'], r.inputs[0]); lk(r.outputs[0], p.inputs['Base Color'])
    if bump: q = nt.nodes.new('ShaderNodeBump'); q.inputs['Strength'].default_value = bump; q.inputs['Distance'].default_value = .05; lk(n.outputs['Fac'], q.inputs['Height']); lk(q.outputs[0], p.inputs['Normal'])
    return m
cast = noisy(M('cast', (.4,)*3, .42, .75), 9, (.20, .215, .235), (.30, .315, .335), .25)
cutf = M('cutface', (.62, .65, .69), .45, .35); shell = noisy(M('shell', (.03,)*3, .55), 14, (.022, .026, .033), (.04, .046, .056), .3); rubber = M('rubber', (.012, .013, .015), .7)
steel = M('steel', (.66, .68, .71), .22, 1); dsteel = M('dsteel', (.22, .235, .26), .30, 1); chrome = M('chrome', (.80, .82, .85), .10, 1); black = M('blk', (.02, .021, .024), .4)
orange = M('orange', (.92, .17, .008), .30, .0, .5); cop = M('cop', (.85, .32, .12), .28, 1); lam = M('lam', (.30, .31, .33), .4, .9)
rust = noisy(M('rust', (.3, .1, .04), .85, .1), 2.6, (.20, .072, .028), (.46, .19, .07), .3); plate = noisy(M('plate', (.2,)*3, .5, .7), 1.6, (.10, .10, .105), (.25, .24, .235), .3)

def lathe(prof, mats, a0=0, a1=360, z=0, seg=96, bev=0, name='l', smooth=True, rmod=None):
    """closed (r, z) outline spun from a0 to a1 degrees; mats = [skin, cut face]. rmod(r, k, angle) can reshape the radius of outline point k"""
    full = a1 - a0 >= 360; n = max(4, int(seg * (a1 - a0) / 360)); k = len(prof); V = []; F = []; R = n if full else n + 1
    for i in range(R):
        t = rad(a0 + (a1 - a0) * i / n)
        for q, (r, zz) in enumerate(prof): r = rmod(r, q, t) if rmod else r; V.append((r * math.cos(t), r * math.sin(t), zz + z))
    for i in range(n):
        for q in range(k): F.append((i*k + q, ((i+1) % R)*k + q, ((i+1) % R)*k + (q+1) % k, i*k + (q+1) % k))
    c = len(F)
    if not full: F += [tuple(range(k)), tuple((R-1)*k + q for q in reversed(range(k)))]
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); [me.materials.append(m) for m in mats]
    if not full and len(mats) > 1: me.polygons[c].material_index = me.polygons[c+1].material_index = 1
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(False)
    if bev: q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 3; q.limit_method = 'ANGLE'; q.angle_limit = rad(30)
    if smooth: o.data.shade_smooth(); e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = rad(32)
    return o
def tube(pts, r, mat):
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 5; cu.use_fill_caps = True; s = cu.splines.new('POLY'); s.points.add(len(pts) - 1)
    for q, a in zip(s.points, pts): q.co = (*a, 1)
    s.use_smooth = True; cu.materials.append(mat); o = bpy.data.objects.new('t', cu); sc.collection.objects.link(o); return o
def ring(r0, r1, z0, z1): return [(r0, z0), (r1, z0), (r1, z1), (r0, z1)]

tool0 = set(bpy.data.objects)
# ---- anvil: shaft, two wings, square drive
AW, JW = 44, 46
lathe(ring(.01, .92, -3.9, .35), [steel], bev=.06)
lathe(ring(.01, 1.25, -1.62, -1.40), [steel], bev=.05)
for s in (0, 180): lathe(ring(.7, 2.45, -1.38, 0), [steel], WING - AW/2 + s, WING + AW/2 + s, bev=.09)
sq = b(-.62, .62, -.62, .62, -5.0, -3.8, steel, .08); sq.rotation_euler.z = rad(WING + 30)
# ---- hammer: heavy drum with two jaws (the bright part)
HA = WING - (AW + JW) / 2 - GAP; hz = .12 + LIFT
lathe([(.95, hz), (2.72, hz), (2.72, hz+2.75), (2.2, hz+2.75), (2.2, hz+2.1), (.95, hz+2.1)], [orange], bev=.09)
for s in (0, 180): lathe(ring(1.25, 2.72, hz-1.35, hz+.1), [orange], HA - JW/2 + s, HA + JW/2 + s, bev=.08)
lathe(ring(2.6, 2.735, hz+2.0, hz+2.12), [black])          # groove line so the turning is easy to see
# ---- spindle, spring, carrier, gears
lathe(ring(.01, .85, .3, 6.6), [dsteel])
z0, z1 = hz + 2.2, 6.15; T = 5.2; tube([(1.78*math.cos(a), 1.78*math.sin(a), z0 + (z1-z0)*i/360) for i in range(361) for a in [i/360*T*2*math.pi - 1]], .20, steel)
lathe(ring(.5, 2.55, 6.3, 6.75), [dsteel], bev=.07)
def gear(cx, cy, r, z, h, n, mat):
    o = lathe(ring(.01, r, 0, h), [mat], seg=n*8, bev=0, rmod=lambda q, k, t: q if q < .1 else q + .13*max(-1, min(1, 2.2*math.cos(n*t)))); o.location = (cx, cy, z); lathe(ring(.01, .2, h, h+.12), [steel]).location = (cx, cy, z)
for i in range(3): a = rad(-90 + 120*i); gear(1.42*math.cos(a), 1.42*math.sin(a), .82, 6.8, .8, 14, steel)
gear(0, 0, .5, 6.8, .85, 9, cop)
# ---- motor
lathe(ring(.01, .3, 7.5, 14), [steel]); lathe(ring(.01, 1.5, 8.7, 12), [lam], bev=.08)
for i in range(13): lathe(ring(1.4, 1.53, 8.8+i*.25, 8.87+i*.25), [dsteel])
lathe(ring(1.7, 2.75, 8.9, 11.8), [lam, lam], -8, 188)
for i in range(11):
    a = rad(4 + i*17.6)
    for zc in (8.62, 12.05):
        o = lathe([(.0+.18*math.cos(q*math.pi/4)+.30, .26*math.sin(q*math.pi/4)) for q in range(8)], [cop], seg=20); o.location = (2.2*math.cos(a), 2.2*math.sin(a), zc); o.rotation_euler = (0, rad(90), a)
# ---- housing: front half taken away
A0, A1 = (0, 360) if shot in ('kick', 'calm') else (-14, 194)
nose = [(1.3, -3.0), (1.75, -3.0), (1.85, -2.85), (1.95, -2.2), (3.05, -1.75), (3.45, -1.2), (3.5, 6.2), (3.5, 7.7), (2.95, 7.7), (2.95, -1.05), (2.75, -1.5), (1.0, -1.9), (1.0, -2.9)]
lathe(nose, [cast, cutf], A0, A1, bev=.07); lathe(ring(3.35, 3.72, 6.7, 7.5), [rubber, rubber], A0, A1, bev=.08)
lathe([(2.95, 7.72), (3.55, 7.72), (3.6, 9), (3.55, 13), (3.0, 14.3), (.6, 14.6), (.6, 14.2), (2.7, 13.9), (3.0, 12.8)], [shell, M('cut2', (.10, .115, .14), .5)], A0, A1, bev=.06)
for a in (40, 75, 105, 140): lathe(ring(3.4, 3.62, -.6, 6), [cast], a-3, a+3, bev=.08)
for sx in (-1, 1): lathe(ring(.01, .42, 0, 1.0), [cast], bev=.06).location = (sx*3.62, .9, 5.4); lathe(ring(.01, .27, -.25, .05), [black], seg=6, smooth=False).location = (sx*3.62, .9, 5.4)
# handle goes off to the right, with trigger
h = b(3.0, 16, -1.25, 2.0, 8.3, 11.6, shell, .8); h.modifiers['b'].segments = 8; h.data.shade_smooth()
g = b(6.6, 16, -1.42, 2.15, 8.1, 11.8, rubber, .85); g.modifiers['b'].segments = 8; g.data.shade_smooth(); b(4.3, 6.4, -.55, 1.2, 7.55, 8.7, dsteel, .25)
# ---- socket (window cut in it), rusty nut and bolt, thick plate
hexr = lambda r, k, t: r / math.cos(((t + rad(30)) % rad(60)) - rad(30)) if k in (0, 5) else r
sk = lathe([(1.20, -7.95), (1.86, -7.95), (1.92, -7.85), (1.92, -6.2), (1.55, -5.7), (1.20, -6.0)], [chrome, cutf], -28, 208, seg=144, bev=.03, rmod=hexr)
lathe([(.05, -6.0), (1.55, -6.0), (1.55, -3.75), (1.48, -3.65), (.05, -3.65)], [chrome], bev=.05); lathe(ring(1.5, 1.565, -5.0, -4.85), [black])
PZ = -9.2; tool = [o for o in bpy.data.objects if o not in tool0]; n0 = set(bpy.data.objects)
lathe([(.6, PZ+.22), (1.30, PZ+.22), (1.30, PZ+1.80), (1.12, PZ+1.98), (.6, PZ+1.98)], [rust], 30, 390, seg=6, smooth=False, bev=.06); nut = [o for o in bpy.data.objects if o not in n0]; lathe(ring(.01, 1.7, PZ, PZ+.2), [rust], bev=.06)
lathe([(.01, PZ)] + [(.62 + .075*(i % 2), PZ + 1.9 + i*.085) for i in range(10)] + [(.01, PZ + 2.75)], [rust])
b(-7.5, 7.5, -3.4, 4.5, PZ-1.5, PZ, plate, .12)
for x in (-5.4, 5.4): lathe([(.01, 0), (.95, 0), (.95, .7), (.8, .85), (.01, .85)], [rust], seg=6, smooth=False, bev=.06).location = (x, .3, PZ)
# ---- story poses
def group(obs, loc=(0, 0, 0), rz=0):
    e = bpy.data.objects.new('grp', None); sc.collection.objects.link(e)
    for o in obs: o.parent = e
    e.location = loc; e.rotation_euler.z = rad(rz); return e
if shot == 'spanner':
    for o in tool: bpy.data.objects.remove(o)
    zz = PZ + .55; sp = [lathe([(1.55, 0), (2.75, 0), (2.75, .75), (1.55, .75)], [chrome], seg=72, bev=.1, rmod=lambda q, k, t: q if q > 2 else 1.32/math.cos(((t + rad(30)) % rad(60)) - rad(30)))]
    sp.append(b(2.5, 14, -.62, .62, .1, .65, chrome, .2)); sp.append(b(3.6, 13, -.3, .3, .62, .68, dsteel, .03)); group(sp, (0, 0, zz), -52)
if shot == 'kick': group(tool, (0, 0, 0), -58)
if shot == 'off':
    group(tool, (0, 0, 2.1)); group(nut, (0, 0, 2.1), 25); lathe(ring(.55, .74, PZ + .2, PZ + 3.9), [steel]); random.seed(9)
    for i in range(22): x = lathe([(.02, 0), (random.uniform(.06, .2), .04), (.02, .09)], [rust], seg=5, smooth=False); a = random.uniform(0, 6.28); q = random.uniform(1.9, 3.6); x.location = (q*math.cos(a), q*math.sin(a), PZ + random.uniform(.05, 2.2)); x.rotation_euler = (random.random()*3, random.random()*3, 0)
# ---- workbench, wall with tools, shelf
wood = noisy(M('wood', (.3, .17, .08), .5), 2.2, (.17, .080, .032), (.44, .25, .115), .12, (.08, .7, .7), .3, .72); BZ = PZ - 1.5
for i in range(7): b(-40, 40, -9 + i*4.2, -9 + i*4.2 + 4.12, BZ-1.5, BZ, wood, .07)
peg = noisy(M('peg', (.10, .17, .22), .7), 3, (.045, .085, .115), (.065, .115, .15)); WY = 21; b(-50, 50, WY, WY+1, -14, 46, peg)
hole = M('hole', (.012, .02, .025), .9); Wd.boxes([(x*2-.16, x*2+.16, WY-.02, WY, z*2-.16, z*2+.16) for x in range(-12, 13) for z in range(-4, 16)], hole)
hw = noisy(M('handlewood', (.5, .27, .1), .5), 3, (.42, .21, .075), (.6, .34, .14)); ts = M('toolsteel', (.55, .57, .6), .3, 1); blue = M('tblue', (.03, .10, .26), .45); gr = M('tgreen', (.03, .17, .10), .45)
def up(x, z, r, h, m): o = lathe(ring(.01, r, 0, h), [m], bev=.12); o.location = (x, WY-1.1, z)
for x, z, m in ((-7.6, 4.5, blue), (-5.0, 4.5, gr), (6.6, -1.5, blue), (8.8, -1.5, gr)): up(x, z, .62, 3.4, m); up(x, z-4, .2, 4, ts)
up(-8.8, -7.5, .5, 7.5, hw); b(-11, -6.6, WY-1.9, WY-.4, -.4, 1.4, ts, .2)                 # hand hammer
for x, l in ((5.6, 6.5), (8.0, 8)):                                                         # spanners
    b(x-.38, x+.38, WY-.7, WY-.35, 9.5-l, 9.5, ts, .1)
    for z in (9.7, 9.3-l): o = lathe(ring(.55, 1.15, -.22, .22), [ts], bev=.06); o.location = (x, WY-.55, z); o.rotation_euler.x = rad(90)
b(-14, 14, WY-5, WY, 11.5, 12.1, wood, .06)
for x, m, hh in ((-9, M('can', (.38, .30, .08), .4), 3.6), (-5.6, blue, 2.8), (5.5, M('can2', (.3, .32, .34), .3, .8), 3.8), (9.0, gr, 3)): o = lathe(ring(.01, 1.4, 0, hh), [m], bev=.15); o.location = (x, WY-2.6, 12.1)
# bench bits: a few loose nuts and a cup of rags
for x, y in ((-5.6, -6.6), (5.0, -6.9)): lathe(ring(.42, .85, 0, .62), [ts], seg=6, smooth=False, bev=.05).location = (x, y, BZ)
# ---- impact flash at the point where jaw meets wing
if shot == 'hit':
    a = rad(WING - AW/2); p = Vector((2.78*math.cos(a), 2.78*math.sin(a), -.68))
    em = M('flash', (1, .9, .5), .5, emit=(1, .72, .22)); em.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 5
    for i in range(12):
        t = rad(i*30 + random.uniform(-8, 8)); L = random.uniform(.45, .8) * (1.25 if i % 2 else .8); d = Vector((math.cos(t), -.35, math.sin(t))); n = Vector((-math.sin(t), 0, math.cos(t))) * .055
        s = p + d*.5; me = bpy.data.meshes.new('s'); me.from_pydata([s+n, s-n, p+d*(.5+L)], [], [(0, 1, 2)]); me.materials.append(em); o = bpy.data.objects.new('s', me); sc.collection.objects.link(o); o.visible_shadow = False
    wh = M('arrow', (.95, .95, .95), .5, emit=(1, 1, 1)); wh.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .35      # which way it turns
    pt = lambda deg, z: (2.75*math.cos(rad(deg)), 2.75*math.sin(rad(deg)), hz + z); V = [pt(-132 + i*3, z) for i in range(17) for z in (.78, 1.12)] + [pt(-84, .48), pt(-84, 1.42), pt(-66, .95)] + [pt(-78, .636), pt(-78, 1.264), pt(-72, .793), pt(-72, 1.107)]
    me = bpy.data.meshes.new('ar'); me.from_pydata(V, [], [(2*i, 2*i+2, 2*i+3, 2*i+1) for i in range(16)] + [(34, 37, 38, 35), (37, 39, 40, 38), (39, 36, 40)]); me.materials.append(wh); sc.collection.objects.link(bpy.data.objects.new('ar', me))
    l = bpy.data.lights.new('f', 'POINT'); l.energy = 25; l.color = (1, .7, .3); l.shadow_soft_size = .3; o = bpy.data.objects.new('f', l); sc.collection.objects.link(o); o.location = p + Vector((0, -.7, 0))
# ---- camera
loc, to, lens = {'first': ((-3.2, -30, 5.5), (1.0, 0, .75), 45), 'hit': ((-2.2, -21, 5.2), (.1, 0, .1), 53), 'climb': ((-2.2, -21, 5.2), (.1, 0, 1.2), 50), 'off': ((-3.2, -24, -1.5), (.2, 0, -5.2), 50), 'spanner': ((-3.5, -23, 3.5), (2.6, -1.5, -8.0), 46), 'kick': ((-4.5, -44, 11), (2.4, -2, 1.6), 45), 'calm': ((-4.5, -44, 11), (4.2, -2, 1.6), 45)}[shot]
c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(to) - o.location).to_track_quat('-Z', 'Y').to_euler(); c.lens = lens; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; sc.camera = o
c.dof.use_dof = True; c.dof.focus_distance = (Vector(to) - o.location).length - 2; c.dof.aperture_fstop = .16
sc.render.filepath = os.path.abspath(out); t = time.time(); bpy.ops.render.render(write_still=True); print('RENDER SECONDS %.1f' % (time.time() - t))
