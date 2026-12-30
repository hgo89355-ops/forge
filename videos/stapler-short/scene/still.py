"""Stapler Short stills.  python still.py hook|cut|first|chop|stab|out|slip|rip|turn out.png WxH spp      1 unit = 1 cm, x = across, y = back along the stapler, z = up.
The wire is drawn about twice as thick as a real staple so it reads on a phone."""
import sys, math, bpy, random, time
from mathutils import Vector
which, out, (W, H), spp = sys.argv[1], sys.argv[2], map(int, sys.argv[3].split('x')), int(sys.argv[4])
random.seed(4); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.samples = spp; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5
sc.render.resolution_x, sc.render.resolution_y = W, H; sc.view_settings.view_transform = 'Standard'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.72, .80, .95, 1); bg.inputs[1].default_value = .45

def mat(name, col, rough=.4, metal=0, coat=0):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*col, 1); p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal; p.inputs['Coat Weight'].default_value = coat; return m
def link(o): sc.collection.objects.link(o); return o
def mesh(V, F, m, smooth=False, bev=0, fix=True):
    me = bpy.data.meshes.new('m'); me.from_pydata(V, [], F); me.validate(); me.materials.append(m); o = link(bpy.data.objects.new('m', me))
    import bmesh; b = bmesh.new(); b.from_mesh(me); fix and bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free()
    if bev: q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 3; q.limit_method = 'ANGLE'
    if smooth or bev: me.shade_smooth(); n = o.modifiers.new('n', 'WEIGHTED_NORMAL'); n.keep_sharp = True
    return o
def box(x0, x1, y0, y1, z0, z1, m, bev=.02):
    return mesh([(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, bev=bev)
def loft(sections, m, caps=True, bev=0):          # list of (y, [(x, z), ...]) with the same number of points
    n = len(sections[0][1]); V = [(x, y, z) for y, P in sections for x, z in P]; F = [(a*n+i, a*n+(i+1) % n, (a+1)*n+(i+1) % n, (a+1)*n+i) for a in range(len(sections)-1) for i in range(n)]
    if caps: F += [tuple(range(n)), tuple(range((len(sections)-1)*n, len(sections)*n))]
    return mesh(V, F, m, bev=bev)
def rrect(x, z0, z1, r, rb=None, k=8):            # rounded rectangle; r = top corners, rb = bottom corners
    rb = r if rb is None else rb; P = []
    for cx, cz, a0, q in ((x, z1, 0, r), (-x, z1, 90, r), (-x, z0, 180, rb), (x, z0, 270, rb)):
        for i in range(k+1): a = math.radians(a0 + 90*i/k); P.append((cx - math.copysign(q, cx) + q*math.cos(a), cz - (q if cz == z1 else -q) + q*math.sin(a)))
    return P
def arch(x, z0, z1, r, t, k=8):                   # upside-down U shell
    o = [(x, z0)] + [(x-r+r*math.cos(math.radians(a)), z1-r+r*math.sin(math.radians(a))) for a in [90*i/k for i in range(k+1)]]; o += [(-a, b) for a, b in reversed(o)]
    X, Z, R = x-t, z1-t, max(r-t, .02); i = [(X, z0)] + [(X-R+R*math.cos(math.radians(a)), Z-R+R*math.sin(math.radians(a))) for a in [90*i/k for i in range(k+1)]]; i += [(-a, b) for a, b in reversed(i)]
    return o + i[::-1]
def wire(P, y, m, ww=.05, th=.045, rot=None):     # flat wire along a path in the x-z plane, rounded corners
    Q = [Vector((*p, 0)) for p in P]; N = []
    for i, p in enumerate(Q): t = (Q[min(i+1, len(Q)-1)] - Q[max(i-1, 0)]).normalized(); N.append(Vector((-t.y, t.x, 0)))
    V = []; F = []
    for p, n in zip(Q, N):
        for s, u in ((-1, -1), (1, -1), (1, 1), (-1, 1)): V.append((p.x + n.x*th*s, y + ww*u, p.y + n.y*th*s))
    for a in range(len(Q)-1): F += [(a*4+i, a*4+(i+1) % 4, a*4+4+(i+1) % 4, a*4+4+i) for i in range(4)]
    F += [(0, 1, 2, 3), tuple(range(len(V)-4, len(V)))]; return mesh(V, F, m, bev=.012)
def corner(cx, cz, r, a0, a1, k=8): return [(cx + r*math.cos(math.radians(a0+(a1-a0)*i/k)), cz + r*math.sin(math.radians(a0+(a1-a0)*i/k))) for i in range(k+1)]
def staple(z, leg=.60, hw=.60): return [(-hw, z-leg)] + corner(-hw+.09, z-.09, .09, 180, 90) + corner(hw-.09, z-.09, .09, 90, 0) + [(hw, z-leg)]
def coil(y0, y1, r, n, z, x, m, rad=.028):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = rad; cu.bevel_resolution = 4; s = cu.splines.new('POLY'); K = n*24; s.points.add(K)
    for i, p in enumerate(s.points): a = i/24*2*math.pi; p.co = (x + r*math.cos(a), y0 + (y1-y0)*i/K, z + r*math.sin(a), 1)
    cu.materials.append(m); return link(bpy.data.objects.new('c', cu))
def light(loc, at, e, size, col=(1, 1, 1)):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.size = size; l.color = col; o = link(bpy.data.objects.new('a', l)); o.location = loc; o.rotation_euler = (Vector(at)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
def camera(loc, at, lens, f, focus):
    c = bpy.data.cameras.new('c'); o = link(bpy.data.objects.new('c', c)); o.location = loc; o.rotation_euler = (Vector(at)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); c.lens = lens; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; c.clip_start = .05; c.clip_end = 500
    c.dof.use_dof = True; c.dof.aperture_fstop = f; c.dof.focus_distance = (Vector(focus)-Vector(loc)).length; sc.camera = o
def wood():
    m = bpy.data.materials.new('wood'); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']; N = nt.nodes.new; lk = nt.links.new
    tc = N('ShaderNodeTexCoord'); mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.05, .6, 1); n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.6; n.inputs['Detail'].default_value = 8; n.inputs['Distortion'].default_value = 1.1
    r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .3; e[1].position = .72; e[0].color = (.30, .15, .065, 1); e[1].color = (.58, .35, .18, 1)
    lk(tc.outputs['Object'], mp.inputs[0]); lk(mp.outputs[0], n.inputs[0]); lk(n.outputs['Fac'], r.inputs[0]); lk(r.outputs[0], p.inputs['Base Color']); p.inputs['Roughness'].default_value = .42; return m

steel = mat('steel', (.70, .72, .75), .24, 1); steel2 = mat('steel2', (.50, .52, .56), .32, 1); teal = mat('teal', (.0, .30, .33), .28, 0, .6); cutf = mat('cutface', (.10, .62, .62), .55)
hot = mat('hot', (.95, .075, .0), .36, 0, .25); paper = mat('paper', (.86, .86, .84), .75); paper2 = mat('paper2', (.74, .75, .76), .8); ink = mat('ink', (.30, .32, .37), .8); rub = mat('rubber', (.03, .032, .036), .6)

def full_stapler(ox, oy, oz, ang, scale=1, open_=9):
    """whole stapler, nose at local y=0, for backgrounds"""
    before = set(bpy.data.objects)
    ys = [0, .15, .5, 2, 6, 11, 13.2, 13.8, 14]
    loft([(y, rrect(1.55*k, 0, .85, .30, .08)) for y, k in zip(ys, (.72, .84, .95, 1, 1, 1, .95, .85, .72))], teal, bev=.02)
    box(-.95, .95, .5, 3.2, .84, .93, steel, .03); box(-1.3, 1.3, .3, 13.6, -.12, .02, rub, .05)
    up = set(bpy.data.objects)
    loft([(y, rrect(.80, 0, .95, .12)) for y in (0, 12.6)], steel, bev=.03); box(-.86, .86, -.06, .1, .0, 1.5, steel2, .04)
    m = [o for o in set(bpy.data.objects) - up]; h0 = set(bpy.data.objects)
    loft([(y, rrect(1.18*k, .55+dz, 2.1*h, .48*k, .1)) for y, k, h, dz in ((-.35, .62, .80, .45), (-.2, .82, .92, .3), (.3, .97, 1.0, .15), (2, 1, 1.05, 0), (7, 1, 1.02, 0), (11.5, 1, .95, 0), (13, .92, .85, 0), (13.6, .72, .72, 0))], teal, bev=.02)
    h = [o for o in set(bpy.data.objects) - h0]; import mathutils
    piv = Vector((0, 12.8, 1.0))
    for grp, a in ((m, open_*.6), (h, open_)):
        for o in grp: o.matrix_world = mathutils.Matrix.Translation(piv) @ mathutils.Matrix.Rotation(-math.radians(a), 4, 'X') @ mathutils.Matrix.Translation(Vector((0, -12.8, 0)))
    T = mathutils.Matrix.Translation(Vector((ox, oy, oz))) @ mathutils.Matrix.Rotation(math.radians(ang), 4, 'Z') @ mathutils.Matrix.Scale(scale, 4)
    for o in set(bpy.data.objects) - before: o.matrix_world = T @ o.matrix_world
def sheet(cx, cy, z, wx, wy, ang, m, lines=True, lift=None, th=.012, start=0):
    """one page with soft bend + grey print lines"""
    import mathutils; n = 60; T = mathutils.Matrix.Translation(Vector((cx, cy, 0))) @ mathutils.Matrix.Rotation(math.radians(ang), 4, 'Z'); hz = lift or (lambda x, y: 0)
    V = [(-wx/2+wx*i/n, -wy/2+wy*j/n, z+hz(-wx/2+wx*i/n, -wy/2+wy*j/n)) for j in range(n+1) for i in range(n+1)]; F = [(j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i) for j in range(n) for i in range(n)]
    o = mesh(V, F, m, smooth=True, fix=False); o.modifiers.clear(); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = th; s.offset = -1; o.matrix_world = T
    if lines:
        y = -wy/2 + 1.6 + start
        while y < wy/2-1:
            x = -wx/2+1.4; end = wx/2-1.4 - (random.random()*3 if random.random() < .3 else 0)
            while x < end:
                l = random.uniform(.18, .75); k = 5; X = [x+min(l, end-x)*i/k for i in range(k+1)]
                q = mesh([(a, y+d, z+.004+hz(a, y+d)) for d in (0, .10) for a in X], [(i, i+1, k+2+i, k+1+i) for i in range(k)], ink); q.matrix_world = T; x += l+.10
            y += .44
def mug(x, y, z, r, h, m):
    n = 48; prof = [(0, 0), (r*.9, 0), (r, .3), (r, h), (r*.88, h), (r*.88, .6), (0, .6)]; V = [(x+a*math.cos(2*math.pi*i/n), y+a*math.sin(2*math.pi*i/n), z+b) for a, b in prof for i in range(n)]
    mesh(V, [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(len(prof)-1) for i in range(n)], m, smooth=True)
def room(z=0):
    box(-120, 120, -60, 70, z-6, z, wood(), .1)
    mug(-9, 34, z, 4, 9, mat('mug', (.90, .88, .84), .3, 0, .5)); mug(11, 40, z, 3.6, 10, mat('pot', (.80, .30, .16), .5))
    for i in range(7): mug(11+1.6*math.cos(i*2.4), 40+1.6*math.sin(i*2.4), z+3, .38, 13+i % 3*1.6, mat('pen%d' % (i % 3), [(.95, .70, .10), (.10, .30, .75), (.15, .55, .30)][i % 3], .4))
    for i, c in enumerate(((.12, .25, .50), (.75, .60, .30), (.55, .12, .14), (.85, .84, .80), (.16, .42, .38))): box(-34+i*3.2, -31+i*3.2, 44, 60, z, z+21+i % 3*2.5, mat('book%d' % i, c, .6), .15); wl = mat('wall', (.70, .78, .80), .9); wp = wl.node_tree.nodes['Principled BSDF']; wp.inputs['Emission Color'].default_value = (.62, .74, .80, 1); wp.inputs['Emission Strength'].default_value = .30; mesh([(-160, 110, -80), (160, 110, -80), (160, 110, 160), (-160, 110, 160)], [(0, 1, 2, 3)], wl)
    # soft window glow, mug, plant pot, books far behind
    m = mat('win', (1, .97, .9)); p = m.node_tree.nodes['Principled BSDF']; p.inputs['Emission Color'].default_value = (1, .95, .85, 1); p.inputs['Emission Strength'].default_value = 1.1; box(-55, -8, 108, 109, 25, 110, m, 0)

if which == 'hook':
    room()
    lift = lambda x, y: .10 + .035*max(0, 4.5-(x+10.5)-(y+14.85)*.6)**1.7      # top page peels up at the corner
    sheet(8.9, 13.1, .03, 21, 29.7, 2, paper2, start=-.4); sheet(8.6, 13.8, .05, 21, 29.7, -5, paper, lift=lambda x, y: .02+.012*max(0, 3.2-(x+10.5))**2.2, start=.2)
    full_stapler(-5.6, 18, .10, -60, open_=11)
    # the failed wire: left leg folded under, right leg splayed, crown tilted; stands on the page
    P = [(-1.05, .09), (-.80, .05), (-.52, .09), (-.44, .22), (-.56, .36), (-.61, .49), (-.52, .60), (-.36, .635), (0, .69), (.36, .745), (.54, .73), (.62, .60), (.66, .40), (.78, .20), (.85, .05)]
    Q = []                                                                      # smooth the path
    for i in range(len(P)-1):
        p0, p1, p2, p3 = P[max(i-1, 0)], P[i], P[i+1], P[min(i+2, len(P)-1)]
        for k in range(6): t = k/6; Q.append(tuple(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3) for a, b, c, d in zip(p0, p1, p2, p3)))
    s = wire([(x*1.0, z+.05) for x, z in Q+[P[-1]]], 0, hot, .055, .042); s.rotation_euler = (0, 0, math.radians(-8)); s.location = (.35, 1.0, .05)
    light((-9, 6, 13), (0, 0, 0), 1150, 5, (1, .93, .82)); light((8, -9, 9), (0, 0, 0), 300, 6, (.8, .9, 1)); light((3, 14, 10), (0, 3, 0), 500, 4)
    camera((.55, -4.6, 3.0), (.36, 2.3, 1.15), 38, .5, (.35, 1.0, .4))
elif which in ('cut', 'first', 'chop', 'stab', 'out'):
    room(-1.0)
    legs, zc, gap = {'cut': ('in', .405, .0), 'first': ('straight', 1.02, .55), 'chop': ('straight', .80, 0), 'stab': ('straight', .50, 0), 'out': ('out', .235, 1.0)}[which]; dz = zc+gap-.405      # staple height, blade above it, handle moves with the blade
    ZP = .16                                                       # paper thickness, crown still this far above the paper
    # base + bending plate, all cut on the staple's own plane (y = 0)
    base = loft([(y, rrect(1.62, -1.0, -.16, .16, .10)) for y in (0, 15)], teal, bev=.01); box(-1.60, 1.60, -.006, .01, -.97, -.18, cutf, .0)
    g0 = .50 if legs == 'out' else .10; g = lambda x: -.215*math.sin(math.pi*min(max((abs(x)-g0)/.60, 0), 1))**.75
    X = [-1.15+2.3*i/160 for i in range(161)]; prof = [(x, g(x)) for x in X] + [(1.15, -.34), (-1.15, -.34)]
    box(-1.17, 1.17, -.012, .02, -.36, -.17, rub, 0); loft([(-.03, prof), (.13, prof)], steel); loft([(-.034, prof), (-.031, prof)], mat('platecut', (.66, .69, .74), .5)); box(-1.15, 1.15, .13, 3, -.34, 0, steel, .01)
    for i in range(8): z = i*ZP/8; box(-4.4+.05*random.random(), 4.4, -.02, 9, z+.002, z+ZP/8-.003, paper if i % 2 else paper2, 0)
    # hero staple: crown above paper, legs through it, tips curling inwards along the grooves
    q = [(-.60, zc-.2)] + corner(-.51, zc-.09, .09, 180, 90); leg = [(-.60, .02), (-.595, -.08), (-.55, -.145), (-.47, -.165), (-.39, -.150)]
    if legs == 'out': leg = [(-1.2-x, z) for x, z in leg]
    if legs == 'straight': leg = [(-.60, zc-.60)]
    half = leg[::-1] + ([(-.60, .1)] if legs != 'straight' else []) + q; path = half + [(-a, b) for a, b in reversed(half)]; wire(path, -.055, hot, .05, .045)
    # strip of staples waiting on the rail
    zs = 1.02; n = 34
    for i in range(n): wire(staple(zs), .16+i*.104, steel, .050, .045)
    box(-.50, .50, .12, 12, .42, .95, steel2, .02); yb = .16+n*.104
    box(-.66, .66, yb, yb+.55, .44, 1.10, mat('pusher', (.93, .70, .08), .4, 0, .3), .05); coil(yb+.55, 11, .17, 26, 1.17, 0, steel)
    box(-.78, -.70, .02, 12, .36, 1.16, steel, .01); box(.70, .78, 6, 12, .36, 1.16, steel, .01)     # side walls: near one cut open
    box(.70, .78, .10, 6, .36, .50, steel, .01)
    # blade + handle
    box(-.60, .60, -.10, -.005, zc+gap+.045, 2.42+dz, mat('blade', (.62, .66, .72), .38, .55), .012)
    loft([(y, arch(1.25, 1.62+dz, 2.75+dz+.04*y, .42, .16)) for y in (0, .02, 4, 9, 15)], teal, bev=.008); loft([(y, arch(1.243, 1.625+dz, 2.742+dz, .42, .146)) for y in (-.006, .01)], cutf); box(-.95, .95, .02, .5, 2.25+dz, 2.5+dz, steel2, .03)
    light((-6, -5, 9), (0, 0, 1), 520, 4, (1, .94, .85)); light((7, -6, 4), (0, 0, .5), 260, 5, (.82, .9, 1)); light((4, 9, 9), (0, 3, 1), 420, 4)
    camera((2.7, -7.6, 2.5), (.12, .5, .80), 50, .45, (0, 0, .3))
elif which == 'turn':                      # the plate, lifted and half way round. Two pairs of grooves: one bends legs in, the other out
    room(-1.0); import mathutils
    loft([(y, rrect(1.62, -1.0, -.16, .16, .10)) for y in (-1.5, 15)], teal, bev=.03); box(-1.25, 1.25, -1.2, 1.2, -.17, -.14, rub, 0)
    n = 170; R = 1.12
    def dep(x, y):
        d = 0
        for yy, a in ((-.5, .10), (.5, .50)):
            u = (abs(x)-a)/.60; v = (y-yy)/.13
            if 0 < u < 1 and abs(v) < 1: d = -.17*math.sin(math.pi*u)**.6*(1-v*v)**.5
        return d
    V = [(-R+2*R*i/n, -R+2*R*k/n, dep(-R+2*R*i/n, -R+2*R*k/n)) for k in range(n+1) for i in range(n+1)]; o = mesh(V, [(k*(n+1)+i, k*(n+1)+i+1, (k+1)*(n+1)+i+1, (k+1)*(n+1)+i) for k in range(n) for i in range(n)], mat('plate', (.62, .64, .68), .30, .9), smooth=True, fix=False); o.modifiers.clear()
    e = box(-R, R, -R, R, -.26, -.19, steel, 0); fr = [box(-R-.03, -R, -R, R, -.26, 0, steel, 0), box(R, R+.03, -R, R, -.26, 0, steel, 0), box(-R, R, -R-.03, -R, -.26, 0, steel, 0), box(-R, R, R, R+.03, -.26, 0, steel, 0)]
    pin = mug(0, 0, -.9, .22, .66, steel2); T = mathutils.Matrix.Translation(Vector((0, 0, .42))) @ mathutils.Matrix.Rotation(math.radians(58), 4, 'Z')
    for q in [o, e]+fr: q.matrix_world = T
    light((-6, -5, 9), (0, 0, 0), 420, 3, (1, .94, .85)); light((6, 5, 6), (0, 0, 0), 420, 4, (.82, .9, 1)); camera((1.3, -5.6, 5.0), (.0, .15, .1), 50, .6, (0, 0, .4))
elif which == 'slip':                      # straight legs hold nothing: pages slide apart, the staple drops out
    room(); import mathutils
    sheet(6, 14, .03, 21, 29.7, 3, paper2, start=.2)
    for i, (x, y, z, a, tx, ty) in enumerate(((2.0, 7.5, 2.0, 14, 8, -10), (-2.5, 8.0, 5.0, -20, -14, 12), (3.0, 9.5, 8.2, 30, 12, 16))):
        o0 = set(bpy.data.objects); sheet(0, 0, 0, 10, 14, 0, paper, lift=lambda x, y: .018*x*x*(1 if x > 0 else .4))
        M = mathutils.Matrix.Translation(Vector((x, y, z))) @ mathutils.Euler((math.radians(tx), math.radians(ty), math.radians(a))).to_matrix().to_4x4()
        for o in set(bpy.data.objects)-o0: o.matrix_world = M @ o.matrix_world
    st = wire([(x*1.5, z*1.5) for x, z in staple(0)+[(.60, -.60)]], 0, hot, .075, .068); st.rotation_euler = (math.radians(24), math.radians(-28), math.radians(12)); st.location = (.1, -2.0, 2.6)
    [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type == 'MESH' and o.data.materials and o.data.materials[0].name == 'win']
    light((-9, 2, 16), (0, 5, 3), 1700, 6, (1, .93, .82)); light((9, -9, 9), (0, 3, 3), 500, 6, (.8, .9, 1)); camera((0, -13, 6.0), (0, 5, 4.2), 36, 1.2, (.1, -2, 2.6))
elif which == 'rip':                       # closed staple pulled out: the corner goes with it
    room(); import mathutils; random.seed(3); J = [(3.4*(1-t)+random.uniform(-.16, .16), 3.0*t+random.uniform(-.16, .16)) for t in [k/16 for k in range(17)]]; J[0] = (3.4, 0); J[-1] = (0, 3.0)
    sheet(10.5, -14.4, .02, 21, 29.7, 1.5, paper2, lines=False)
    def slab(P, z, t, m):
        n = len(P); return mesh([(x, -y, z) for x, y in P]+[(x, -y, z+t) for x, y in P], [tuple(range(n)), tuple(range(n, 2*n))]+[(k, (k+1) % n, (k+1) % n+n, k+n) for k in range(n)], m)
    body = J+[(0, 30), (21, 30), (21, 0)]
    for k in range(3): slab([(x+.07*k*(1 if j < 17 else 0), y+.05*k*(1 if j < 17 else 0)) for j, (x, y) in enumerate(body)], .05-.014*k, .012, paper if k == 0 else paper2)
    y = 1.0
    while y < 14:
        x = max(3.9-1.1*y, 1.2)+.5
        while x < 14: l = random.uniform(.3, .9); box(x, x+l, -y-.13, -y, .063, .066, ink, 0); x += l+.16
        y += .55
    o0 = set(bpy.data.objects)
    for k in range(3): slab([(0, 0)]+[(x-.05*k, y-.04*k) for x, y in J], -.014*k, .012, paper)
    st = wire([(-.9, -.13), (-.9, .09), (.9, .09), (.9, -.13)], 0, hot, .075, .06); st.rotation_euler = (0, 0, math.radians(42)); st.location = (1.25, -1.1, .02)
    bpy.context.view_layer.update(); M = mathutils.Matrix.Translation(Vector((-1.0, .5, 1.5))) @ mathutils.Euler((math.radians(26), math.radians(16), math.radians(10))).to_matrix().to_4x4()
    for o in set(bpy.data.objects)-o0: o.matrix_world = M @ o.matrix_world
    light((-7, 5, 12), (1, -2, 0), 1000, 4, (1, .93, .82)); light((9, -7, 8), (1, -2, 0), 350, 6, (.8, .9, 1)); camera((1.5, -11.5, 8.2), (1.5, -.9, .7), 42, .9, (.5, -.6, 1.4))
t = time.time(); sc.render.filepath = out; bpy.ops.render.render(write_still=True); print('SECONDS', round(time.time()-t, 1))
