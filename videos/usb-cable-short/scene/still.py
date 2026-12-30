"""frame 0: two USB-C plugs, same outside, cut open. python still.py out.png WxH spp first|last|chip|laptop   (1 unit = 1 cm)"""
import sys, os, math, bpy
from mathutils import Vector
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../traffic-jam-short/scene')); import car as C, world as Wd
out, (W, H), spp = sys.argv[1], map(int, sys.argv[2].split('x')), int(sys.argv[3]); mode = sys.argv[4] if len(sys.argv) > 4 else 'first'
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; M = C.mat; b = Wd.box
sc.render.engine = 'CYCLES'; sc.cycles.samples = spp; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4; sc.render.resolution_x, sc.render.resolution_y = W, H; sc.view_settings.view_transform = 'Standard'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .68, .9, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
for loc, e, s, col in (((-9, 4, 13), 1500, 5, (1, .94, .85)), ((10, -6, 9), 500, 7, (.75, .87, 1)), ((-3, 12, 9), 260, 6, (1, 1, 1))):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.size = s; l.color = col; o = bpy.data.objects.new('a', l); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
# wooden desk
m = bpy.data.materials.new('wood'); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']; tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.045, .55, 1); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.2; n.inputs['Detail'].default_value = 8; n.inputs['Distortion'].default_value = 1.2; r = nt.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .3; e[1].position = .72; e[0].color = (.16, .075, .032, 1); e[1].color = (.42, .23, .11, 1); lk = nt.links.new
lk(tc.outputs['Object'], mp.inputs[0]); lk(mp.outputs[0], n.inputs[0]); lk(n.outputs['Fac'], r.inputs[0]); lk(r.outputs[0], p.inputs['Base Color']); p.inputs['Roughness'].default_value = .38; b(-60, 60, -40, 60, -1.2, -.36, m)
alu = M('alu', (.12, .13, .15), .5, .35); steel = M('steelp', (.72, .73, .75), .18, 1); white = M('white', (.80, .81, .82), .38, 0, .4); gold = M('gold', (.95, .60, .18), .22, 1); pcb = M('pcb', (.01, .22, .09), .4, 0, .5); foil = M('foil', (.78, .80, .84), .22, 1); dark = M('inside', (.03, .032, .036), .6); cop = M('cop', (.90, .36, .14), .25, 1)
# laptop edge the plugs point at
b(-9, 9, 4.6, 22, -.36, 1.3, alu, .28); 
for x in (-1.6, 1.6): b(x-.52, x+.52, 4.55, 5.2, .28-.19, .28+.19, dark, .15)
b(-6.2, 6.2, 8.2, 20, 1.28, 1.32, M('keysbed', (.10, .105, .115), .5))
for i in range(9):
    for j in range(4): b(-5.9+i*1.32, -5.9+i*1.32+1.16, 8.5+j*1.32, 8.5+j*1.32+1.16, 1.3, 1.42, M('key', (.025, .026, .03), .45), .06)
def tube(pts, rad, mat, taper=None):
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = rad; cu.bevel_resolution = 6; cu.use_fill_caps = True; s = cu.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u = True; s.order_u = 4
    for q, a in zip(s.points, pts): q.co = (*a, 1)
    cu.materials.append(mat); o = bpy.data.objects.new('t', cu); sc.collection.objects.link(o); return o
def plug(x, good, lid=False):
    y0, y1 = -1.6, 1.6     # body
    o = b(x-.80, x+.80, y0, y1, -.30, .86, white, .26); c = b(x-.60, x+.60, y0+.28, y1-.22, -.10, 2, white, .10)
    if lid:      # shut: both look exactly the same
        c.hide_render = True; o.modifiers['b'].segments = 8; o.data.shade_smooth(); z_ = o.modifiers.new('n', 'WEIGHTED_NORMAL'); z_.keep_sharp = True
        b(x-.43, x+.43, y1-.1, y1+.95, .28-.145, .28+.145, steel, .135); b(x-.34, x+.34, y1+.93, y1+.96, .28-.07, .28+.07, dark); tube([(x, -14, .22), (x, -6, .22), (x, y0+.1, .24)], .42, white)
        for k in range(5): tube([(x, y0-.12-k*.17, .24), (x, y0-.19-k*.17, .24), (x, y0-.22-k*.17, .24)], .47-.012*k, white)
        return
    bpy.context.view_layer.update(); q = o.modifiers.new('c', 'BOOLEAN'); q.object = c; q.operation = 'DIFFERENCE'; q.solver = 'EXACT'; c.hide_render = True; o.modifiers['b'].segments = 8; o.data.shade_smooth(); z_ = o.modifiers.new('n', 'WEIGHTED_NORMAL'); z_.keep_sharp = True
    b(x-.43, x+.43, y1-.1, y1+.95, .28-.145, .28+.145, steel, .135); b(x-.34, x+.34, y1+.93, y1+.96, .28-.07, .28+.07, dark)
    b(x-.52, x+.52, y0+.95, y1-.25, -.02, .08, pcb, .02)      # little board
    for i in range(6): b(x-.40+i*.145, x-.33+i*.145, y1-.62, y1-.28, .08, .11, gold)
    # half open jacket
    N = 28; V = []; F = []; R0, R1 = .42, .34
    for yy in (y0+.1, -14):
        for R in (R0, R1): V += [(x + R*math.cos(math.pi*(1 + (i/N)*1.0) ), yy, .22 + R*math.sin(math.pi*(1 + i/N))) for i in range(N+1)]
    k = N+1
    for i in range(N): F += [(i, i+1, 2*k+i+1, 2*k+i), (k+i, k+i+1, 3*k+i+1, 3*k+i), (i, i+1, k+i+1, k+i)]
    F += [(0, k, 3*k, 2*k), (N, k+N, 3*k+N, 2*k+N)]; me = bpy.data.meshes.new('j'); me.from_pydata(V, [], F); me.materials.append(white); sc.collection.objects.link(bpy.data.objects.new('j', me))
    red, blk = M('wred', (.75, .02, .015), .35, 0, .4), M('wblk', (.02, .02, .024), .35, 0, .4)
    def wire(dx, z, rad, mt, end): tube([(x+dx, -14, z), (x+dx, -6, z), (x+dx, -2.2, z), (x+end, -1.2, .20), (x+end, -.85, .16)], rad, mt); tube([(x+end, -.86, .16), (x+end, -.70, .13), (x+end, -.45, .11)], rad*.62, cop)
    if not good: wire(-.13, .24, .115, red, -.22); wire(.13, .24, .115, blk, .22)
    else:
        wire(-.21, .20, .10, red, -.40); wire(.21, .20, .10, blk, .40)
        for dx, z, a, c2 in ((-.09, .34, 'wblu', (.02, .12, .75)), (.10, .34, 'wyel', (.9, .6, .02))):      # twisted pairs, foil further back
            for ph, mt in ((0, M(a, c2, .35, 0, .4)), (math.pi, M('wwht', (.85, .85, .85), .35, 0, .4))): tube([(x+dx+.045*math.cos(ph+t*.9), -4.6+t*.155, z+.045*math.sin(ph+t*.9)) for t in range(20)] + [(x+dx*1.6, -1.2, .20), (x+dx*1.6, -.75, .13)], .042, mt)
            tube([(x+dx, -14, z), (x+dx, -8, z), (x+dx, -4.5, z)], .10, foil)
        g = M('chip', (.95, .22, .01), .25, 0, .6, emit=(1, .28, .02)); g.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 1.1; b(x-.27, x+.27, .08, .62, .08, .23, g, .03)
        for i in range(4): b(x-.35, x-.27, .13+i*.12, .19+i*.12, .08, .12, steel); b(x+.27, x+.35, .13+i*.12, .19+i*.12, .08, .12, steel)
        l = bpy.data.lights.new('c', 'POINT'); l.energy = 5; l.specular_factor = 0; l.color = (1, .4, .08); l.shadow_soft_size = .2; o = bpy.data.objects.new('c', l); sc.collection.objects.link(o); o.location = (x, .35, .8)
def glow(m, k): m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = k; m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .1; return m
def cam(loc, tgt, lens, f=None, focus=None):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(tgt) - o.location).to_track_quat('-Z', 'Y').to_euler(); c.lens = lens; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; sc.camera = o
    if f: c.dof.use_dof = True; c.dof.aperture_fstop = f; c.dof.focus_distance = (Vector(focus) - o.location).length
if mode in ('first', 'last'): plug(-1.6, False, mode == 'last'); plug(1.6, True, mode == 'last'); cam((0, -8.6, 11.2), (0, .55, .1), 50)
if mode == 'chip': plug(-1.6, False); plug(1.6, True); cam((3.1, -2.9, 3.9), (1.62, .25, .1), 52, .35, (1.6, .35, .2))
if mode == 'laptop':
    plug(1.6, False, True); em = lambda n, c, e=1: glow(M(n, c, .6, emit=c), .35 if n in ('scr', 'card') else 1.6); S = bpy.data.objects.new('S', None); sc.collection.objects.link(S); S.location = (0, 21.6, 1.3); S.rotation_euler = (math.radians(-14), 0, 0); P = []
    def E(*a): o = b(*a); P.append(o); return o
    E(-9, 9, 0, .45, 0, 15.5, alu, .15); bg = em('scr', (.035, .06, .13)); E(-8.5, 8.5, -.03, .0, .6, 15, bg)
    rd, wt, gy = em('rd', (1, .03, .02)), em('wt', (.9, .92, .95)), em('gy', (.30, .36, .48))
    E(-3.3, 3.1, -.06, -.03, 9.3, 12.3, wt); E(-3.0, 2.8, -.08, -.06, 9.6, 12.0, bg); E(3.1, 3.55, -.06, -.03, 10.2, 11.4, wt); E(-2.8, -2.45, -.10, -.08, 9.8, 11.8, rd)
    def T(tx, x, z, sz, m, al='CENTER'):
        cu = bpy.data.curves.new('x', 'FONT'); cu.body = tx; cu.size = sz; cu.align_x = al; cu.font = bpy.data.fonts.load('/usr/share/fonts/opentype/inter/Inter-Bold.otf', check_existing=True); cu.materials.append(m); o = bpy.data.objects.new('x', cu); sc.collection.objects.link(o); o.location = (x, -.12, z); o.rotation_euler = (math.pi/2, 0, 0); P.append(o)
    T('2%', .15, 10.05, 2.0, rd); E(-3.9, 3.9, -.06, -.03, 3.2, 8.2, em('card', (.10, .15, .27))); T('Homework', 0, 6.7, 1.05, wt); T('due 12:00', 0, 5.4, .95, gy); T('now 11:52', 0, 4.0, 1.05, rd)
    for o in P: o.parent = S
    cam((1.2, -12.5, 12.6), (.3, 11.0, 5.6), 40)
sc.render.filepath = out; bpy.ops.render.render(write_still=True)
