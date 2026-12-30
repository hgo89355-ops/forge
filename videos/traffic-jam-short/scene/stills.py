"""Stills for the owner's OK.  python stills.py a|b|c|d|test out.png [WxH] [samples]"""
import sys, os, math, random, bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import car as C
from mathutils import Vector
which, outp = sys.argv[1], sys.argv[2]; W, H_ = map(int, (sys.argv[3] if len(sys.argv) > 3 else '540x960').split('x')); SPP = int(sys.argv[4]) if len(sys.argv) > 4 else 32
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; R = random.Random(7)
sc.render.engine = 'CYCLES'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6; sc.render.resolution_x, sc.render.resolution_y = W, H_
sc.view_settings.view_transform = 'Standard'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; lk = nt.links.new; out = nt.nodes['World Output']; n = nt.nodes.new
lp, mix, bg, li, tc, sp, cr = n('ShaderNodeLightPath'), n('ShaderNodeMixShader'), n('ShaderNodeBackground'), nt.nodes['Background'], n('ShaderNodeTexCoord'), n('ShaderNodeSeparateXYZ'), n('ShaderNodeValToRGB')
lk(tc.outputs['Window'], sp.inputs[0]); lk(sp.outputs['Y'], cr.inputs[0]); e = cr.color_ramp.elements; e[0].color = (.02, .14, .50, 1); e[1].color = (.09, .38, .88, 1); lk(cr.outputs[0], bg.inputs['Color'])
# light + reflections: bright softbox sky above, blue below
t2, s2, r2 = n('ShaderNodeTexCoord'), n('ShaderNodeSeparateXYZ'), n('ShaderNodeValToRGB'); lk(t2.outputs['Generated'], s2.inputs[0]); mr = n('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -1; lk(s2.outputs['Z'], mr.inputs['Value']); lk(mr.outputs[0], r2.inputs[0])
g = r2.color_ramp.elements; g[0].position = .45; g[0].color = (.05, .16, .4, 1); g[1].position = .53; g[1].color = (.38, .52, .72, 1); q = g.new(.9); q.color = (1, 1, 1, 1); lk(r2.outputs[0], li.inputs['Color']); li.inputs['Strength'].default_value = .62
lk(lp.outputs['Is Camera Ray'], mix.inputs[0]); lk(li.outputs[0], mix.inputs[1]); lk(bg.outputs[0], mix.inputs[2]); lk(mix.outputs[0], out.inputs[0])
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.0; sun.angle = math.radians(4); sun.color = (1, .95, .88); so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(38), math.radians(-32), 0)
ORANGE = (1, .20, .005); GREEN = (.03, .50, .10); GREYS = [(.02, .13, .17), (.30, .26, .18), (.80, .80, .79), (.03, .06, .16), (.42, .43, .45), (.62, .63, .64), (.13, .14, .16), (.025, .027, .032), (.24, .25, .27), (.05, .075, .12), (.33, .31, .27)]
def asphalt():
    m = C.mat('asphalt', (.05, .052, .056), .85); nt = m.node_tree; b = nt.nodes['Principled BSDF']; t = nt.nodes.new('ShaderNodeTexCoord')
    a, d = nt.nodes.new('ShaderNodeTexNoise'), nt.nodes.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value = 45; a.inputs['Detail'].default_value = 6; d.inputs['Scale'].default_value = .5; d.inputs['Detail'].default_value = 4
    for x in (a, d): nt.links.new(t.outputs['Object'], x.inputs['Vector'])
    r = nt.nodes.new('ShaderNodeMix'); r.data_type = 'RGBA'; r.inputs['A'].default_value = (.012, .013, .015, 1); r.inputs['B'].default_value = (.040, .041, .045, 1); ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .5
    nt.links.new(a.outputs['Fac'], ad.inputs[0]); hf = nt.nodes.new('ShaderNodeMath'); hf.operation = 'MULTIPLY'; hf.inputs[1].default_value = .5; nt.links.new(d.outputs['Fac'], hf.inputs[0]); nt.links.new(hf.outputs[0], ad.inputs[2]); nt.links.new(ad.outputs[0], r.inputs['Factor']); nt.links.new(r.outputs['Result'], b.inputs['Base Color'])
    w_ = nt.nodes.new('ShaderNodeTexNoise'); w_.inputs['Scale'].default_value = .16; w_.inputs['Detail'].default_value = 3; nt.links.new(t.outputs['Object'], w_.inputs['Vector'])   # damp patches
    rr = nt.nodes.new('ShaderNodeMapRange'); rr.inputs['From Min'].default_value = .40; rr.inputs['From Max'].default_value = .58; rr.inputs['To Min'].default_value = .60; rr.inputs['To Max'].default_value = .10; nt.links.new(w_.outputs['Fac'], rr.inputs['Value']); nt.links.new(rr.outputs[0], b.inputs['Roughness'])
    bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .12; bu.inputs['Distance'].default_value = .01; nt.links.new(a.outputs['Fac'], bu.inputs['Height']); nt.links.new(bu.outputs[0], b.inputs['Normal']); return m
def box(x0, x1, y0, y1, z0, z1, m, bev=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0+x1)/2, (y0+y1)/2, (z0+z1)/2)); o = bpy.context.object; o.scale = (x1-x0, y1-y0, z1-z0); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.data.materials.append(m)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3
    return o
white = C.mat('line', (.82, .82, .8), .6); conc = C.mat('conc', (.42, .43, .44), .8); steel = C.mat('steel', (.6, .62, .64), .35, .9)
LW = 3.5
def road(lanes, y0, y1):
    w = lanes * LW / 2; box(-w - .9, w + .9, y0, y1, -.35, 0, asphalt()); 
    for s in (-1, 1):
        box(s*(w+.05)-.07, s*(w+.05)+.07, y0, y1, .001, .006, white); a = sorted((s*(w+.9), s*(w+1.35))); box(*a, y0, y1, -.5, .55, conc, .06)
    for l in range(1, lanes):
        y = y0 + 2
        while y < y1: box(-w + l*LW - .06, -w + l*LW + .06, y, y + 3, .001, .006, white); y += 9
def cam(loc, tgt, lens, fstop=None, focus=None):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); c.lens = lens; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; c.clip_end = 2000; sc.camera = o
    if fstop: c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = (Vector(focus) - Vector(loc)).length
KN = ['sedan', 'suv', 'hatch', 'sedan', 'suv']
last = [None]
def rnd(at, h=0, b=0):
    c = R.choice([g for g in GREYS if g != last[0]]); last[0] = c; return C.car(R.choice(KN), c, at, h, b)
if which == 'test':
    road(3, -12, 14); C.car('sedan', ORANGE, (0, 0), 0, 8); C.car('suv', GREYS[1], (3.5, 5), 0, 0); C.car('hatch', GREYS[5], (-3.5, 4), 180, 0); cam((5.5, -9, 3.4), (0, 1.5, .6), 40)
if which == 'a':     # the jam, and you driving away
    road(3, -30, 150)
    for l in (-1, 0, 1):
        y = -9 + R.uniform(0, 2.5)
        while y < 20 + (l == 0) * 3: rnd((l*LW + R.uniform(-.12, .12), y), R.uniform(-1, 1), R.uniform(9, 15)); y += R.uniform(5.7, 6.5)
    C.car('sedan', ORANGE, (0, 36), 0, 0); cam((1.0, -17, 9.5), (0, 16, 0), 42)
if which == 'b':     # tap, harder, harder, stop  (you = front, nearest the top)
    road(2, -40, 40); gaps = [0, 11.0, 19.3, 26.3, 32.2]; br = [2.2, 5, 9, 15, 22]
    for i, (y, b) in enumerate(zip(gaps, br)):
        if i == 0: C.car('sedan', ORANGE, (LW/2, 14 - y), 0, b)
        else: rnd((LW/2, 14 - y), 0, b)
    cam((11.5, -29, 10), (-.2, -1.6, .3), 39)
if which == 'c':     # 22 cars on a circle
    RR = 230 / (2 * math.pi); bpy.ops.mesh.primitive_cylinder_add(vertices=256, radius=RR + 3.2, depth=.6, location=(0, 0, -.3)); d = bpy.context.object; d.data.materials.append(asphalt())
    for r0, r1, z0, z1, m in ((RR+3.2, RR+3.7, -.65, .5, conc), (RR-3.7, RR-3.2, -.65, .5, conc), (RR+2.2, RR+2.35, .001, .008, white), (RR-2.35, RR-2.2, .001, .008, white)):
        n_ = 256; V = [(r*math.cos(2*math.pi*i/n_), r*math.sin(2*math.pi*i/n_), z) for r, z in ((r0, z0), (r1, z0), (r1, z1), (r0, z1)) for i in range(n_)]; F = [(k*n_+i, k*n_+(i+1) % n_, ((k+1) % 4)*n_+(i+1) % n_, ((k+1) % 4)*n_+i) for k in range(4) for i in range(n_)]
        me = bpy.data.meshes.new('r'); me.from_pydata(V, [], F); me.materials.append(m); o = bpy.data.objects.new('r', me); sc.collection.objects.link(o)
    bpy.ops.mesh.primitive_cylinder_add(vertices=256, radius=RR - 3.65, depth=.5, location=(0, 0, .02)); bpy.context.object.data.materials.append(C.mat('inner', (.10, .33, .75), .8))
    # 7 cars jammed (6.2 m apart), the other 15 spread out; driving anticlockwise
    jam = 7; gap = [6.2]*jam + [(230 - 6.2*jam)/15]*15; s = 0
    for i, g_ in enumerate(gap):
        a = s / RR + math.radians(-118); s += g_; b = [11, 13, 13, 13, 12, 8, 0][i] if i < jam else (6 if i == 21 else 0)
        o = rnd((RR*math.cos(a), RR*math.sin(a)), math.degrees(a), b)
    m = C.mat('jam', (1, .03, .02), .6, emit=(1, .03, .02)); b_ = m.node_tree.nodes['Principled BSDF']; b_.inputs['Emission Strength'].default_value = .35; b_.inputs['Alpha'].default_value = .5
    a0, a1 = math.radians(-118) - 3.6/RR, math.radians(-118) + (6.2*6 + 3.4)/RR; k = 60; V = [((r)*math.cos(a0+(a1-a0)*i/k), r*math.sin(a0+(a1-a0)*i/k), .012) for r in (RR-1.7, RR+1.7) for i in range(k+1)]
    me = bpy.data.meshes.new('j'); me.from_pydata(V, [], [(i, k+1+i, k+2+i, i+1) for i in range(k)]); me.materials.append(m); sc.collection.objects.link(bpy.data.objects.new('j', me))
    cam((0, -90, 112), (0, -3, 0), 35)
if which == 'd':     # you leave a gap: red ahead, nobody behind you brakes
    road(3, -60, 160)
    for l in (-1, 0, 1):
        y = 24 if l == 0 else 22 + R.uniform(-2, 3) - (l != 0) * 29
        while y < 95: rnd((l*LW, y), 0, R.uniform(9, 14)); y += R.uniform(5.8, 6.6)
    C.car('sedan', ORANGE, (0, 1), 0, 0)
    for y in (-8.5, -18.5): rnd((0, y), 0, 0)
    g = C.mat('gap', (.05, .9, .25), .6, emit=(.05, .9, .25)); b_ = g.node_tree.nodes['Principled BSDF']; b_.inputs['Emission Strength'].default_value = .25; b_.inputs['Alpha'].default_value = .34
    box(-1.25, 1.25, 4.2, 20.9, .008, .012, g)
    cam((0, -27, 15.5), (0, 8, 0), 40)
if which == 'e':     # opening v2: the gap guy close up, the jam ahead, you getting away
    road(3, -30, 170)
    for l in (-1, 0, 1):
        y = (15.5 if l == 0 else -7 + R.uniform(0, 2))
        while y < 25 + l * 1.5: rnd((l*LW + R.uniform(-.1, .1), y), R.uniform(-1, 1), R.uniform(9, 14)); y += R.uniform(5.9, 6.7)
    C.car('suv', GREEN, (0, -4.5), 0, 0); C.car('sedan', ORANGE, (0, 36), 0, 0)
    cam((.5, -16.5, 8.6), (0, 7.5, 0), 36)
if which == 'f':     # the gap v2: green rolls, nobody behind him brakes, both side lanes stand still
    road(3, -60, 170)
    for l in (-1, 0, 1):
        y = 19 if l == 0 else -16 + R.uniform(0, 3)
        while y < 100: rnd((l*LW, y), 0, R.uniform(9, 14)); y += R.uniform(5.9, 6.7)
    C.car('suv', GREEN, (0, -1.5), 0, 0); rnd((0, -11.5), 0, 0)
    g = C.mat('gap', (.05, .9, .25), .6, emit=(.05, .9, .25)); b_ = g.node_tree.nodes['Principled BSDF']; b_.inputs['Emission Strength'].default_value = .25; b_.inputs['Alpha'].default_value = .34
    box(-1.2, 1.2, 1.6, 16, .008, .012, g); cam((0, -20.5, 12.5), (0, 5.5, 0), 38)
sc.render.filepath = outp; bpy.ops.render.render(write_still=True)
