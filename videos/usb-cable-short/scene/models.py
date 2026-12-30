"""Everything on the desk, built once and then moved by set_*(): phone, two plugs, wires, foil, chip.  1 unit = 1 cm.
Used by shots.py. Nothing here knows about the voice: timing lives in the shot table."""
import sys, os, math, bpy, bmesh
from mathutils import Vector
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, '../../traffic-jam-short/scene'))
import car as C, world as Wd
M, b = C.mat, Wd.box
FONT = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'
DESK = -.36
def link(o): bpy.context.scene.collection.objects.link(o); return o
def bsdf(m): return m.node_tree.nodes['Principled BSDF']
def glowmat(n, c, k=1.0):
    """flat colour that shines by itself (screen graphics, power pulses)"""
    m = bpy.data.materials.new(n); m.use_nodes = True; p = bsdf(m); p.inputs['Base Color'].default_value = (0, 0, 0, 1); p.inputs['Specular IOR Level'].default_value = 0; p.inputs['Emission Color'].default_value = (*c, 1); p.inputs['Emission Strength'].default_value = k; return m
def empty(n, loc=(0, 0, 0), parent=None): o = link(bpy.data.objects.new(n, None)); o.location = loc; o.parent = parent; return o
def hide(o, h):
    for c in [o, *o.children_recursive]: c.hide_render = h or c.name.startswith('cutter')      # cutting shapes never show
def smooth(o, seg=8):
    o.data.shade_smooth()
    if 'b' in o.modifiers: o.modifiers['b'].segments = seg
    q = o.modifiers.new('n', 'WEIGHTED_NORMAL'); q.keep_sharp = True; return o
def slab(x0, x1, y0, y1, z0, z1, r, mat, bev=0, seg=14, name='slab'):
    """rounded rectangle seen from above, r = corner radius, bev = soft top and bottom edge"""
    r = min(r, (x1-x0)/2-1e-4, (y1-y0)/2-1e-4); P = []
    for cx, cy, a0 in ((x1-r, y1-r, 0), (x0+r, y1-r, 90), (x0+r, y0+r, 180), (x1-r, y0+r, 270)): P += [(cx+r*math.cos(math.radians(a0+90*i/seg)), cy+r*math.sin(math.radians(a0+90*i/seg))) for i in range(seg+1)]
    n = len(P); V = [(*p, z0) for p in P] + [(*p, z1) for p in P]; F = [tuple(range(n))[::-1], tuple(range(n, 2*n))] + [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); me.materials.append(mat); o = link(bpy.data.objects.new(name, me))
    if bev: q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 5; q.limit_method = 'ANGLE'; q.angle_limit = math.radians(50); me.shade_smooth(); q = o.modifiers.new('n', 'WEIGHTED_NORMAL'); q.keep_sharp = True
    return o
def tube(pts, rad, mat, parent=None, name='t', order=4):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = rad; cu.bevel_resolution = 5; cu.use_fill_caps = True; s = cu.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u = True; s.order_u = min(order, len(pts))
    for q, a in zip(s.points, pts): q.co = (*a, 1)
    cu.materials.append(mat); o = link(bpy.data.objects.new(name, cu)); o.parent = parent; return o
def grow(o, k):
    """0..1: how much of a tube is there. Tubes run from far away to the plug, so they grow towards it"""
    o.data.bevel_factor_mapping_end = 'SPLINE'; o.data.bevel_factor_end = max(k, 1e-3); o.hide_render = k <= .002
def text(tx, x, y, z, size, mat, parent=None, al='CENTER'):
    cu = bpy.data.curves.new('x', 'FONT'); cu.body = tx; cu.size = size; cu.align_x = al; cu.align_y = 'CENTER'; cu.font = bpy.data.fonts.load(FONT, check_existing=True); cu.materials.append(mat); o = link(bpy.data.objects.new('x', cu)); o.location = (x, y, z); o.parent = parent; return o

def scene(W, H, spp, fast=True):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; c = sc.cycles; sc.render.engine = 'CYCLES'
    c.samples = spp; c.use_denoising = True; c.max_bounces = 4; sc.render.resolution_x, sc.render.resolution_y = W, H; sc.view_settings.view_transform = 'Standard'; sc.render.use_persistent_data = True
    if fast: c.max_bounces = 3; c.diffuse_bounces = 1; c.glossy_bounces = 2; c.transmission_bounces = 0; c.transparent_max_bounces = 12; c.caustics_reflective = c.caustics_refractive = False; c.use_adaptive_sampling = True; c.adaptive_threshold = .06; c.adaptive_min_samples = 4; c.denoising_prefilter = 'FAST'; c.seed = 7
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .68, .9, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
    for loc, e, s, col in (((-9, 4, 13), 1500, 5, (1, .94, .85)), ((10, -6, 9), 500, 7, (.75, .87, 1)), ((-3, 12, 9), 260, 6, (1, 1, 1))):
        l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.size = s; l.color = col; o = link(bpy.data.objects.new('a', l)); o.location = loc; o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    desk(); return sc
def desk():
    m = bpy.data.materials.new('wood'); m.use_nodes = True; nt = m.node_tree; p = bsdf(m); tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.045, .55, 1); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.2; n.inputs['Detail'].default_value = 8; n.inputs['Distortion'].default_value = 1.2
    r = nt.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .3; e[1].position = .72; e[0].color = (.16, .075, .032, 1); e[1].color = (.42, .23, .11, 1); lk = nt.links.new
    lk(tc.outputs['Object'], mp.inputs[0]); lk(mp.outputs[0], n.inputs[0]); lk(n.outputs['Fac'], r.inputs[0]); lk(r.outputs[0], p.inputs['Base Color']); p.inputs['Roughness'].default_value = .38; b(-60, 60, -40, 60, -1.2, DESK, m)

def warm(sc):
    """v4 look: warmer, brighter desk and light"""
    n = sc.world.node_tree.nodes['Background']; n.inputs[0].default_value = (1, .86, .70, 1); n.inputs[1].default_value = .62
    for o, (e, c) in zip([o for o in sc.objects if o.type == 'LIGHT'], ((1650, (1, .90, .74)), (520, (1, .84, .68)), (420, (1, .96, .90)))): o.data.energy = e; o.data.color = c
    sc.cycles.transparent_max_bounces = 48
    e = next(x for x in bpy.data.materials['wood'].node_tree.nodes if x.type == 'VALTORGB').color_ramp.elements; e[0].color = (.36, .18, .075, 1); e[1].color = (.68, .41, .20, 1)
class Phone:
    """generic phone lying on its back; the bottom edge with the port faces the plugs (towards -Y)"""
    W, L, T = 7.4, 15.6, .86
    def __init__(s, x=0, y=4.6, scale=1.0):
        R = s.root = empty('phone', (x, y, DESK)); R.scale = (scale,)*3; W, L, T = s.W, s.L, s.T; h = W/2; P = []
        frame = M('pframe', (.30, .33, .37), .26, 1); black = M('pglass', (.006, .007, .009), .05, 0, 1); hole = M('phole', (.004, .004, .005), .5); line = M('pline', (.09, .10, .11), .5); steel = M('steelp', (.72, .73, .75), .18, 1); tongue = M('ptongue', (.02, .02, .024), .4)
        body = slab(-h, h, 0, L, .02, T, 1.05, frame, .17, name='pbody'); mid = T/2+.01
        def cut(o):
            q = body.modifiers.new('c', 'BOOLEAN'); q.object = o; q.operation = 'DIFFERENCE'; q.solver = 'EXACT'; o.hide_render = True; P.append(o)
            body.modifiers.move(len(body.modifiers)-1, 1)
        port = b(-.47, .47, -.3, .75, mid-.175, mid+.175, hole, .172); port.name = 'cutter'; port.modifiers['b'].segments = 6; cut(port)
        P += [body, b(-.33, .33, .10, .72, mid-.04, mid+.04, tongue, .02)]
        ring = b(-.455, .455, .02, .74, mid-.165, mid+.165, steel, .16); ring.modifiers['b'].segments = 6; inner = b(-.415, .415, -.2, .70, mid-.13, mid+.13, hole, .125); inner.name = 'cutter'; inner.modifiers['b'].segments = 6; q = ring.modifiers.new('c', 'BOOLEAN'); q.object = inner; q.solver = 'EXACT'; inner.hide_render = True; P += [ring, inner]
        for i in range(6): P.append(b(-.28+i*.1, -.23+i*.1, .11, .5, mid+.03, mid+.05, M('gold', (.95, .60, .18), .22, 1)))
        def disc(x, r, mat, dep=.03, y=-.004):
            bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=dep, vertices=24, location=(x, y, mid), rotation=(math.pi/2, 0, 0)); o = bpy.context.object; o.data.materials.append(mat); P.append(o)
        for sx in (-1, 1):
            for i in range(5): disc(sx*(1.35+i*.27), .075, hole)          # speaker holes
            disc(sx*.86, .07, line)                                        # small screws
            P.append(b(sx*h-.012, sx*h+.012, 1.5, 1.56, .10, T-.10, line)); P.append(b(sx*2.62-.03, sx*2.62+.03, -.006, .05, .12, T-.12, line))   # antenna lines
        P.append(slab(h-.03, h+.045, 9.7, 11.3, mid-.13, mid+.13, .03, frame, .02)); P += [slab(-h-.045, -h+.03, a, a+1.05, mid-.13, mid+.13, .03, frame, .02) for a in (9.3, 10.6)]
        P.append(slab(-h+.10, h-.10, .10, L-.10, T-.06, T+.035, .97, black, .03))
        sx, z = h-.24, T+.037; s.scr = glowmat('pscr', (.022, .040, .10), 1); P.append(slab(-sx, sx, .24, L-.24, z, z+.002, .84, s.scr))
        # screen graphics: one group so it can be swapped or dimmed
        G = s.ui = empty('ui', (0, 0, z+.006)); P.append(G); s.white, s.red, s.green, s.grey = glowmat('uw', (.88, .91, .96), .95), glowmat('ur', (1, .035, .02), 1), glowmat('ug', (.05, .80, .16), 1), glowmat('uy', (.32, .39, .54), 1); card = glowmat('ucard', (.055, .085, .19), 1); s.card = card
        def g(o): o.parent = G; return o
        g(slab(-.34, .34, L-.92, L-.62, 0, .002, .15, hole))               # camera hole
        s.clock = text('7:50', 0, 12.55, .004, 2.1, s.white, G)      # big lock-screen clock
        y0, y1 = 7.0, 10.2; X = 2.55; s.X = X                              # battery outline + level + number
        g(slab(-X, X, y0, y1, 0, .004, .62, s.white)); g(slab(-X+.17, X-.17, y0+.17, y1-.17, .004, .007, .47, s.scr)); g(slab(X+.10, X+.36, 8.05, 9.15, 0, .004, .12, s.white))
        s.level = g(slab(0, 1, y0+.34, y1-.34, .007, .010, .001, s.red)); s.level.location.x = -X+.34; s.span = 2*X-.68
        s.num = text('2%', 0, 8.6, .016, 1.9, s.white, G)
        s.cardo = g(slab(-X, X, 2.6, 5.9, 0, .004, .45, card)); s.l1 = text('Battery low', 0, 5.0, .008, .72, s.white, G); s.l2 = text('plug in now', 0, 3.6, .008, 1.0, s.grey, G); g(slab(-1.2, 1.2, .55, .65, 0, .002, .05, s.white))
        for o in P:
            if o.parent is None: o.parent = R
        s.port = Vector((x, y, DESK + mid*scale)); s.scale = scale
    def set(s, pct, clock=None, charging=False, l1=None, l2=None, bright=1.0, card=True, l1m=None, l2m=None):
        for o in (s.cardo, s.l1, s.l2): o.hide_render = not card
        s.num.data.body = f'{round(pct)}%'; s.level.scale.x = max(.05, pct/100)*s.span; mt = s.green if charging else s.red; s.level.data.materials[0] = mt
        if clock: s.clock.data.body = clock
        if l1 is not None: s.l1.data.body = l1
        if l2 is not None: s.l2.data.body = l2
        s.l1.data.materials[0] = l1m or s.white; s.l2.data.materials[0] = l2m or s.grey
        for m, k in ((s.scr, 1), (s.white, .95), (s.red, 1), (s.green, 1), (s.grey, 1), (s.card, 1)): bsdf(m).inputs['Emission Strength'].default_value = k*bright

class Plug:
    """USB-C plug that can open and shut. Everything hangs on .root, so it can also slide into the phone.
    set(lid=0 open..1 shut, power, data, fast, foil = 0..1 grown, chip = 0 above..1 seated, chip_on = glow)"""
    Y0, Y1, TIP, DROP = -1.6, 1.6, 2.56, -.20      # DROP: sits a touch into the desk so the tip is level with the phone's port
    def __init__(s, x, name='p'):
        s.x = x; R = s.root = empty(name, (x, 0, s.DROP)); y0, y1 = s.Y0, s.Y1; P = []
        white = s.white = M('white', (.80, .81, .82), .38, 0, .4); steel = M('steelp', (.72, .73, .75), .18, 1); dark = M('inside', (.03, .032, .036), .6); pcb = M('pcb', (.01, .22, .09), .4, 0, .5); gold = M('gold', (.95, .60, .18), .22, 1); cop = M('cop', (.90, .36, .14), .25, 1); foil = s.foilmat()
        o = b(-.80, .80, y0, y1, -.30, .86, white, .26); c = b(-.60, .60, y0+.28, y1-.22, -.10, 2, white, .10); c.name = 'cutter'; c.hide_render = True
        q = o.modifiers.new('c', 'BOOLEAN'); q.object = c; q.operation = 'DIFFERENCE'; q.solver = 'EXACT'; smooth(o); s.open = o; s.whole = smooth(b(-.80, .80, y0, y1, -.30, .86, white, .26)); P += [o, c, s.whole]
        tip = b(-.43, .43, y1-.1, y1+.95, .28-.145, .28+.145, steel, .135); smooth(tip); P += [tip, b(-.34, .34, y1+.93, y1+.96, .21, .35, dark), b(-.52, .52, y0+.95, y1-.25, -.02, .08, pcb, .02)]
        P += [b(-.40+i*.145, -.33+i*.145, y1-.62, y1-.28, .08, .11, gold) for i in range(6)]
        # lid: closes the opening; when shut the plug looks whole
        L = s.lid = empty(name+'lid'); P.append(L); lid = smooth(b(-.615, .615, y0+.265, y1-.205, .60, .872, white, .10)); lid.parent = L
        # jacket: lower half always there, upper half slides on with the lid
        s.jac = [s.shell(math.pi, white), s.shell(0, white)]; P.append(s.jac[0]); s.top = empty(name+'top'); P.append(s.top); s.jac[1].parent = s.top
        for k in range(5):
            a = tube([(0, y0-.12-k*.17, .22), (0, y0-.155-k*.17, .22), (0, y0-.19-k*.17, .22)], .47-.012*k, white, s.top)
        red, blk = s.livewire(name), M('wblk', (.035, .035, .04), .35, 0, .4); s.power, s.data, s.fast, s.foil = [], [], [], []
        def wire(L_, dx, z, rad, mt, end):
            L_.append(tube([(dx, -14, z), (dx, -10, z), (dx, -6, z), (dx, -2.2, z), (end, -1.2, .20), (end, -.85, .16)], rad, mt, R)); L_.append(tube([(end, -.86, .16), (end, -.70, .13), (end, -.45, .11)], rad*.62, cop, R, 'copper'))
        wire(s.power, -.235, .13, .095, red, -.42); wire(s.power, .235, .13, .095, blk, .42)
        wire(s.data, -.05, .055, .05, M('wwht', (.85, .85, .85), .35, 0, .4), -.10); wire(s.data, .06, .055, .05, M('wgrn', (.02, .42, .08), .35, 0, .4), .10)
        for dx, a, c2 in ((-.105, 'wblu', (.02, .12, .75)), (.105, 'wyel', (.9, .6, .02))):
            for ph, mt in ((0, M(a, c2, .35, 0, .4)), (math.pi, M('wwht', (.85, .85, .85), .35, 0, .4))):
                T = 80; pts = [(dx+.045*math.cos(ph+t*.9), -14+t*.155, .30+.045*math.sin(ph+t*.9)) for t in range(T)]; s.fast.append(tube(pts + [(dx*2.4, -1.2, .20), (dx*2.4, -.75, .13)], .042, mt, R))
            s.foil.append(tube([(dx, -14, .30), (dx, -1.95, .30)], .104, foil, R, 'foil', 2))
        s.chip = empty(name+'chip'); P.append(s.chip); g = s.cm = bpy.data.materials.new('chip'); g.use_nodes = True; p = bsdf(g); p.inputs['Base Color'].default_value = (.95, .22, .01, 1); p.inputs['Roughness'].default_value = .25; p.inputs['Coat Weight'].default_value = .6; p.inputs['Emission Color'].default_value = (1, .28, .02, 1)
        for o in [b(-.27, .27, .08, .62, .08, .23, g, .03)] + [b(k*.31-.04, k*.31+.04, .13+i*.12, .19+i*.12, .08, .12, steel) for k in (-1, 1) for i in range(4)]: o.parent = s.chip
        l = s.cl = bpy.data.lights.new('c', 'POINT'); l.specular_factor = 0; l.color = (1, .4, .08); l.shadow_soft_size = .2; o = link(bpy.data.objects.new('c', l)); o.location = (0, .35, .8); P.append(o)
        # radio noise: rings that leave the cable and fade
        s.rings = []
        for i in range(6): bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=.022, major_segments=72, minor_segments=8, location=(0, -3.1-(i % 3)*1.15, .25), rotation=(math.pi/2, 0, 0)); o = bpy.context.object; o.data.materials.append(glowmat(f'{name}ring{i}', (1, .30, .04), 1.3)); o.visible_shadow = o.visible_glossy = o.visible_diffuse = False; P.append(o); s.rings.append(o)
        for o in P:
            if o.parent is None: o.parent = R
        s.set()
    def foilmat(s):
        m = bpy.data.materials.get('foil')
        if m: return m
        m = M('foil', (.80, .82, .86), .20, 1); nt = m.node_tree; t = nt.nodes.new('ShaderNodeTexCoord'); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 9; n.inputs['Detail'].default_value = 2; u = nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .35; u.inputs['Distance'].default_value = .02; nt.links.new(t.outputs['Object'], n.inputs[0]); nt.links.new(n.outputs['Fac'], u.inputs['Height']); nt.links.new(u.outputs[0], bsdf(m).inputs['Normal']); return m
    def livewire(s, name):
        """red wire with soft light pulses inside it: s.glow = (place, spacing, strength)"""
        m = bpy.data.materials.new(name+'red'); m.use_nodes = True; nt = m.node_tree; p = bsdf(m); p.inputs['Base Color'].default_value = (.75, .02, .015, 1); p.inputs['Roughness'].default_value = .35; p.inputs['Coat Weight'].default_value = .4; lk = nt.links.new
        def mth(op, x, y=None):
            n = nt.nodes.new('ShaderNodeMath'); n.operation = op
            for i, v in enumerate((x, y)):
                if v is None: continue
                if isinstance(v, (int, float)): n.inputs[i].default_value = v
                else: lk(v, n.inputs[i])
            return n.outputs[0]
        V = [nt.nodes.new('ShaderNodeValue') for _ in range(3)]; s.glow = [v.outputs[0] for v in V]; tc = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); lk(tc.outputs['Object'], sx.inputs[0])
        u = mth('SUBTRACT', sx.outputs['Y'], s.glow[0]); w = mth('ABSOLUTE', mth('SUBTRACT', mth('FLOORED_MODULO', mth('ADD', u, mth('MULTIPLY', s.glow[1], .5)), s.glow[1]), mth('MULTIPLY', s.glow[1], .5)))      # cm to the nearest pulse centre
        k = mth('POWER', mth('MAXIMUM', mth('SUBTRACT', 1, mth('DIVIDE', w, .95)), 0), 2); lk(mth('MULTIPLY', k, mth('MULTIPLY', s.glow[2], .28)), p.inputs['Emission Strength'])
        cr = nt.nodes.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements; e[0].color = (1, .10, .01, 1); e[1].color = (1, .62, .16, 1); e[1].position = .7; lk(k, cr.inputs[0]); lk(cr.outputs[0], p.inputs['Emission Color']); return m
    def shell(s, a0, mat):
        N = 28; V = []; F = []; k = N+1
        for yy in (s.Y0+.1, -14):
            for R in (.42, .355): V += [(R*math.cos(a0+math.pi*i/N), yy, .22+R*math.sin(a0+math.pi*i/N)) for i in range(k)]
        for i in range(N): F += [(i, i+1, 2*k+i+1, 2*k+i), (k+i, k+i+1, 3*k+i+1, 3*k+i), (i, i+1, k+i+1, k+i)]
        F += [(0, k, 3*k, 2*k), (N, k+N, 3*k+N, 2*k+N)]; me = bpy.data.meshes.new('j'); me.from_pydata(V, [], F); me.materials.append(mat); me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(40)); return link(bpy.data.objects.new('j', me))
    def set(s, lid=0, power=1, data=0, fast=0, foil=0, chip=None, chip_on=1.0, slide=0, flow=None, amount=9, noise=0, noise_t=0, msg=None):
        """lid 0 = off and out of view, 1 = shut.  flow = seconds (None = no power), amount = how many pulses on the wire"""
        s.root.location.y = slide; o = 1-lid; shut = lid >= .999; s.lid.location = (0, 0, 3.2*o); hide(s.lid, lid <= .001 or shut); s.top.location = (0, -9*o, 0); hide(s.top, lid <= .001); s.open.hide_render = shut; s.whole.hide_render = not shut
        for L, k in ((s.power, power), (s.data, data), (s.fast, fast)):
            for t in L: grow(t, max(0, (k-.93)/.07) if t.name.startswith('copper') else (.45+.55*min(1, k/.95) if k > 0 else 0))
        for t in s.foil: grow(t, .60+.40*foil if foil > 0 else 0)
        for i, q in enumerate(s.rings):
            u = (noise_t*1.1 + i/len(s.rings)) % 1; q.hide_render = noise <= .02; w = .55+2.6*u; q.scale = (w, w, w); bsdf(q.data.materials[0]).inputs['Alpha'].default_value = noise*min(u*6, 1)*(1-u)**1.3
        c = -1 if chip is None else chip; hide(s.chip, c < 0); s.chip.location.z = 3.2*(1-max(c, 0)); bsdf(s.cm).inputs['Emission Strength'].default_value = 1.1*chip_on; s.cl.energy = 5*chip_on if c >= .98 and lid < .9 else 0
        # power = light travelling inside the red wire. msg = y of one single pulse going back (the chip's message)
        on = (flow is not None or msg is not None) and lid < .5; s.glow[2].default_value = (9 if msg is None else 16) if on else 0
        if msg is not None: s.glow[0].default_value, s.glow[1].default_value = msg, 60
        elif flow is not None: s.glow[0].default_value, s.glow[1].default_value = flow*5.5, 12.2/max(amount, 1)
def group(P, n, parent=None):
    R = empty(n, parent=parent)
    for o in P:
        if o.parent is None: o.parent = R
    return R
def cyl(r, h, loc, mat, bev=0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=64, location=loc, rotation=rot); o = bpy.context.object; o.data.materials.append(mat); o.data.shade_smooth()
    if bev: q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 5; q.limit_method = 'ANGLE'
    q = o.modifiers.new('n', 'WEIGHTED_NORMAL'); q.keep_sharp = True; return o
def photo(n):
    """a little snapshot, 1 wide x 1.2 long, lying flat, facing up"""
    G = lambda a, c: glowmat(f'{n}{a}', c, .95); P = [slab(-.5, .5, -.6, .6, 0, .05, .07, G('w', (.9, .9, .9))), slab(-.42, .42, -.38, .52, .05, .06, .03, G('s', (.12, .42, .9)))]
    P += [cyl(.13, .012, (.2, .28, .066), G('y', (1, .72, .05)))]; V = [(-.42, -.38, .068), (.42, -.38, .068), (.42, -.12, .068), (.15, .1, .068), (-.05, -.08, .068), (-.2, .02, .068), (-.42, -.15, .068)]
    me = bpy.data.meshes.new('hill'); me.from_pydata(V, [], [tuple(range(7))]); me.materials.append(G('g', (.05, .38, .1))); P.append(link(bpy.data.objects.new('hill', me))); return group(P, n)
def note(n):
    m = glowmat(n, (1, .62, .04), 1.0); P = []
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.3, segments=24, ring_count=12); o = bpy.context.object; o.scale = (1.15, .8, .35); o.rotation_euler.z = .4; o.data.materials.append(m); P.append(o)
    P += [b(.24, .33, .05, 1.35, -.05, .05, m), tube([(.29, 1.33, 0), (.42, 1.05, 0), (.72, .95, 0), (.62, .55, 0)], .055, m)]
    R = group(P, n)
    for o in R.children: o.visible_shadow = False
    return R
class Padlock:
    """lands on the phone screen when full speed is locked; origin = middle of the body, lying flat"""
    def __init__(s, parent):
        body, st, dk = M('lbody', (.85, .03, .02), .3, 0, .6), M('steelp', (.72, .73, .75), .18, 1), M('inside', (.03, .032, .036), .6)
        P = [slab(-.85, .85, -.62, .62, 0, .5, .22, body, .1), cyl(.17, .02, (0, .08, .505), dk), b(-.07, .07, -.30, .08, .495, .515, dk)]; s.sh = tube([(-.52, .45, .25), (-.52, 1.0, .25), (-.52, 1.62, .25), (.52, 1.62, .25), (.52, 1.0, .25), (.52, .45, .25)], .13, st); s.root = group(P+[s.sh], 'padlock', parent)
class Headphones:
    """over-ear, wireless, lying flat on the desk"""
    def __init__(s):
        shell, band, foam, ring = M('hshell', (.03, .075, .26), .3, 0, .6), M('hband', (.03, .032, .04), .5), M('hfoam', (.02, .02, .024), .75), M('hring', (.95, .60, .02), .35, 0, .3); P = []; s.led = glowmat('hled', (.05, 1, .2), 2)
        for k in (-1, 1):
            P += [cyl(1.75, .85, (k*2.7, 0, .43), shell, .22), cyl(1.5, .3, (k*2.7, 0, .95), ring, .1)]
            bpy.ops.mesh.primitive_torus_add(major_radius=1.12, minor_radius=.42, major_segments=64, minor_segments=20, location=(k*2.7, 0, 1.12)); o = bpy.context.object; o.data.materials.append(foam); o.data.shade_smooth(); P += [o, cyl(.95, .1, (k*2.7, 0, 1.08), M('hmesh', (.08, .08, .09), .8))]
        P.append(tube([(-2.7, 1.5, .5), (-3.3, 3.6, .5), (-2.3, 6.3, .5), (0, 7.1, .5), (2.3, 6.3, .5), (3.3, 3.6, .5), (2.7, 1.5, .5)], .34, shell)); P.append(tube([(-2.1, 6.05, .6), (-1, 6.75, .6), (0, 6.75, .6), (1, 6.75, .6), (2.1, 6.05, .6)], .42, band))
        P.append(cyl(.13, .06, (-2.7, -1.62, .7), s.led, 0, (math.pi/2, 0, 0))); s.root = group(P, 'headphones'); s.notes = [note(f'note{i}') for i in range(5)]
    def set(s, t, cam, on=1.0, scale=.72):
        """on 1 = music flows, 0 = silent"""
        ok = on > .5; bsdf(s.led).inputs['Emission Color'].default_value = (.05, 1, .2, 1) if ok else (1, .03, .02, 1); s.root.scale = (scale,)*3; c = s.root.location; s.root.location.z = DESK + (.07*abs(math.sin(t*8)) if ok else 0)
        for i, o in enumerate(s.notes):
            u = (t*.55 + i/5) % 1; k = (-1, 1)[i % 2]; hide(o, not ok); o.location = (c.x + k*1.9*scale + .5*math.sin(u*7+i), c.y + .2 + u*1.6, .9 + 3.6*u); o.rotation_euler = cam.rotation_euler; o.rotation_euler.rotate_axis('Z', .25*math.sin(t*4+i)); z = .95*min(u*7, 1, (1-u)*5); o.scale = (z,)*3
class Charger:
    """big generic wall charger at the far end of the cable; origin = where the cable comes out"""
    def __init__(s):
        body, dark = M('cbody', (.80, .81, .82), .35, 0, .5), M('inside', (.03, .032, .036), .6); bl = slab(-2.7, 2.7, -5.6, 0, 0, 3.3, .7, body, .3); face = slab(-2.1, 2.1, -5.0, -.7, 3.3, 3.31, .4, M('cface', (.70, .72, .75), .4))
        s.led = glowmat('cled', (1, .04, .02), 1.6); s.w = text('45W', 0, -3.0, 3.33, 1.75, M('ctext', (.03, .035, .05), .5)); bar = slab(-1.5, 1.5, -1.45, -1.15, 3.31, 3.35, .14, s.led); s.root = group([bl, face, s.w, bar, b(-.6, .6, -.05, .03, .15, .95, dark, .1)], 'charger')
        s.gm = glowmat('gate', (1, .04, .02), 1); g = [slab(-.75, .75, -.09, .09, -.05, 1.25, .08, s.gm, .04)]; s.gate = group(g, 'gate')
    def set(s, ok, gate=0): bsdf(s.led).inputs['Emission Color'].default_value = (.05, .85, .16, 1) if ok else (1, .04, .02, 1); hide(s.gate, gate <= .01); s.gate.scale.z = max(gate, .01)
def camera(sc, lens=50):
    c = bpy.data.cameras.new('c'); o = link(bpy.data.objects.new('c', c)); c.lens = lens; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; sc.camera = o; return o
def look(o, loc, tgt, lens=None, f=None, focus=None):
    o.location = loc; o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); c = o.data
    if lens: c.lens = lens
    c.dof.use_dof = bool(f)
    if f: c.dof.aperture_fstop = f; c.dof.focus_distance = (Vector(focus)-Vector(loc)).length
