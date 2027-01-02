"""Three test pictures for the new hook and the shot that replaces the pizza.  python stills5.py OUTDIR WxH SPP [first,bar,last]"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, models as Mo, parts4 as P4, anim as A; from mathutils import Vector
out, (W, H), spp = sys.argv[1], map(int, sys.argv[2].split('x')), int(sys.argv[3]); which = sys.argv[4].split(',') if len(sys.argv) > 4 else ['first', 'bar', 'last']; os.makedirs(out, exist_ok=True)
F = A.Film(W, H, spp); IN = A.IN; F.place(8.0)
plain = Mo.M('cheapjacket', (.80, .81, .82), .38, 0, .4); red = Mo.glowmat('pred', (1, .03, .02), 1.15)
l = bpy.data.lights.new('flash', 'POINT'); l.color = (1, .55, .18); l.shadow_soft_size = .15; fl = Mo.link(bpy.data.objects.new('flash', l)); l.energy = 0
CAM = ((-1.2, -3.9, 9.3), (.55, 2.35, .1), 40)
def cheap(slide, th, snap, rot=0, x=0, power=1):
    """the cheap cable: shut plug, plain jacket, cut open only at the neck"""
    F.only(0); F.a.set(8.0, slide=slide, lid=1, thin=1, th=th, snap=snap, jacket=0, power=power, spark=.09 if snap[0] else None); F.a.root.rotation_euler.z = rot; F.a.root.location.x = x
    j = F.a.ja.o; j.hide_render = False; j.data.materials[0] = plain; j.data.bevel_factor_start = 0; j.data.bevel_factor_end = .845
def first():
    cheap(IN-1.25, 1.55, (1.6, 1.3, 0), -.34, .10, .6); F.phone(8.0, 1, .32); F.lv.data.materials[0] = red; F.lv.scale.x = .42; Mo.bsdf(F.pw).inputs['Emission Strength'].default_value = .75
    import random; q = random.Random(3); c = Vector((.15, -2.9, .35))
    for o in F.a.sparks:      # streaks flying away from the break
        v = Vector((q.uniform(-1, .7), q.uniform(-1, .6), q.uniform(.1, .9))).normalized(); o.hide_render = False; o.location = c+v*q.uniform(.35, 1.25); o.rotation_euler = v.to_track_quat('Z', 'Y').to_euler(); o.scale = (.55, .55, q.uniform(2.5, 6.5))
    fl.location = (.4, IN-4.1, .8); l.energy = 60; F.look(0, *CAM)
def last():
    cheap(IN, .62, (0, 0, 0)); F.phone(8.0, 1, 1); F.lv.data.materials[0] = F.pg; F.lv.scale.x = 2.4; l.energy = 0
    t = F.t3.root; Mo.hide(t, False); t.location = (0, IN+.05, .95); t.scale = (.56,)*3; t.rotation_euler = (math.radians(38), 0, -.10); F.look(0, *CAM)
def bar():
    F.only(0); F.a.set(8.0, slide=IN, thin=1); F.phone(8.0, 0, 1); Mo.hide(F.pi, True); l.energy = 0; ui = F.ph.ui; z = .02; P = []
    G = lambda n, c, k=1: Mo.glowmat(n, c, k); wt, sky, hill, sun, tr = G('bw', (.9, .92, .96)), G('bs', (.10, .30, .72)), G('bh', (.04, .30, .09)), G('by', (1, .68, .05)), G('bt', (.16, .20, .32))
    P += [Mo.slab(-3.0, 3.0, 3.1, 6.9, z, z+.004, .35, wt), Mo.slab(-2.86, 2.86, 3.24, 6.76, z+.004, z+.008, .26, sky), Mo.cyl(.42, .004, (1.7, 5.9, z+.011), sun)]
    V = [(-2.86, 3.3, z+.014), (-2.7, 3.24, z+.014), (2.7, 3.24, z+.014), (2.86, 3.3, z+.014), (2.86, 4.3, z+.014), (1.4, 5.0, z+.014), (.2, 4.2, z+.014), (-1.3, 5.4, z+.014), (-2.86, 4.1, z+.014)]; me = bpy.data.meshes.new('h'); me.from_pydata(V, [], [tuple(range(9))]); me.materials.append(hill); P.append(Mo.link(bpy.data.objects.new('h', me)))
    P.append(Mo.cyl(.85, .006, (0, 5.0, z+.022), G('bk', (.02, .02, .03)))); me = bpy.data.meshes.new('p'); me.from_pydata([(-.28, 4.58, z+.03), (.50, 5.0, z+.03), (-.28, 5.42, z+.03)], [], [(0, 1, 2)]); me.materials.append(wt); P.append(Mo.link(bpy.data.objects.new('p', me)))
    P += [Mo.slab(-3.0, 3.0, 2.3, 2.72, z, z+.004, .2, tr), Mo.slab(-3.0, -2.62, 2.3, 2.72, z+.004, z+.008, .18, red), Mo.text('2%', 0, 1.35, z+.01, 1.35, wt)]
    for o in P: o.parent = ui
    v = F.vid; Mo.hide(v, False); v.location = (.02, IN-3.05, .62); v.rotation_euler = (.03, .05, .07); v.scale = (1.04,)*3; F.bar.scale.x = .05; F.look(0, (-1.3, -6.1, 10.9), (-.15, 2.6, .2), 39)
    return P
for n in which:
    for o in (F.t3.root, F.t69.root, F.vid): Mo.hide(o, True)
    for o in F.pics: Mo.hide(o, True)
    P = globals()[n](); F.sc.render.filepath = f'{out}/v5_{n}.png'; bpy.ops.render.render(write_still=True)
    for o in P or []: o.hide_render = True
