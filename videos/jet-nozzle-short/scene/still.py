"""Swivel nozzle stills. python still.py first|key out.png WxH spp     (1 unit = pipe radius)
Ring positions come from swivel.py (real maths), nothing is bent or faked."""
import sys, os, math, bpy, random
import numpy as np
from mathutils import Vector, Matrix
H_ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H_, os.path.join(H_, '../../traffic-jam-short/scene')]
import car as C, world as Wd, swivel as S
which, out, (W, H), spp = sys.argv[1], sys.argv[2], map(int, sys.argv[3].split('x')), int(sys.argv[4]); T = float(sys.argv[5]) if len(sys.argv) > 5 else 180
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; M = C.mat; b = Wd.box; tau = 2*math.pi
sc.render.engine = 'CYCLES'; sc.cycles.samples = spp; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.cycles.transparent_max_bounces = 12; sc.render.resolution_x, sc.render.resolution_y = W, H; sc.view_settings.view_transform = 'Standard'
def add(me, mats, mw=None, smooth=True):
    for m in mats: me.materials.append(m)
    o = bpy.data.objects.new('o', me); sc.collection.objects.link(o)
    if smooth: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(35))
    if mw is not None: o.matrix_world = mw
    return o
def mesh(V, F, mats, mw=None, smooth=True, mi=None):
    me = bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in V], [], F)
    o = add(me, mats, mw, smooth)
    if mi: me.polygons.foreach_set('material_index', mi)
    return o
def light(loc, at, e, s, col=(1, 1, 1)):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.size = s; l.color = col; o = bpy.data.objects.new('a', l); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(at)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
def cam(loc, at, lens):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(at)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); c.lens = lens; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; sc.camera = o
# ---------- the pipe ----------
N = 96; X = S.X
def circ(p, n, r, k=N):
    """a true circle on a slanted cut; u stays in the up-down plane so matching points line up"""
    n = np.array(n, float); y = np.array([0, 1., 0]); u = np.cross(y, n); return [np.array(p) + r*(math.cos(tau*i/k)*u + math.sin(tau*i/k)*y) for i in range(k)]
def lathe(rows, mats, mw, close=True, mi=None):
    V = [v for r in rows for v in r]; F = []; I = []; m = len(rows)
    for j in range(m if close else m-1):
        for i in range(N): q = (i+1) % N; j2 = (j+1) % m; F.append((j*N+i, j*N+q, j2*N+q, j2*N+i)); I.append(mi[j] if mi else 0)
    return mesh(V, F, mats, mw, True, I)
def ring(p0, n0, p1, n1, mw, m, steel, hot, stripe):
    p0, n0, p1, n1 = map(np.array, (p0, n0, p1, n1)); g = .015; f = .10
    a, z = p0 + n0*g, p1 - n1*g
    lathe([circ(a, n0, 1.14), circ(a+n0*f, n0, 1.14), circ(a+n0*(f+.02), n0, 1.0), circ(z-n1*(f+.02), n1, 1.0), circ(z-n1*f, n1, 1.14), circ(z, n1, 1.14), circ(z, n1, .93), circ(a, n0, .93)], [m, hot], mw, True, [0]*6+[1, 0])
    for p, n, s in ((a+n0*f, n0, 1), (z-n1*f, n1, -1)):       # bolts on the collars
        for v in circ(p, n, 1.075, 28):
            q = Vector(n*s).to_track_quat('Z', 'Y').to_matrix().to_4x4(); me = bpy.data.meshes.get('bolt')
            if not me: k = 6; me = bpy.data.meshes.new('bolt'); me.from_pydata([(.032*math.cos(tau*i/k), .032*math.sin(tau*i/k), h) for h in (-.005, .04) for i in range(k)], [], [(i, (i+1)%k, k+(i+1)%k, k+i) for i in range(k)]+[tuple(range(k, 2*k))]); me.materials.append(steel)
            o = bpy.data.objects.new('b', me); sc.collection.objects.link(o); o.matrix_world = mw @ Matrix.Translation(v) @ q
    # painted line: one straight line along the whole pipe when it is straight
    if stripe:
        w = 3; i0 = stripe; A0, A1 = circ(a+n0*(f+.02), n0, 1.006), circ(z-n1*(f+.02), n1, 1.006); V = [A0[(i0+i) % N] for i in range(-w, w+1)] + [A1[(i0+i) % N] for i in range(-w, w+1)]; k = 2*w+1
        mesh(V, [(i, i+1, k+i+1, k+i) for i in range(k-1)], [M('paint', (.9, .9, .88), .45)], mw)
def pipe(t, cols, steel, hot, petal, stripe=0, root=Matrix(), fire=1.0, plume=5.5):
    P = S.pose(t); Ls = (S.L1, S.L2, S.L3); ns = ((X, S.N2), (S.N2, S.N3), (S.N3, X)); mats = []
    for i, (R, p) in enumerate(P):
        mw = root @ Matrix.Translation(p) @ Matrix(R.tolist()).to_4x4(); mats.append(mw); ring((0, 0, 0), ns[i][0], X*Ls[i], ns[i][1], mw, cols[i], steel, hot, stripe)
        q = ns[i][0]; lathe([circ(q*-.02, q, 1.05), circ(q*.02, q, 1.05), circ(q*.02, q, 1.0), circ(q*-.02, q, 1.0)], [steel], mw)     # shiny bearing in the gap
    mw = mats[2]; n = 16; x0 = S.L3+.02                                   # end petals
    for k in range(n):
        for da, r0, r1, ln, mt in ((0, 1.03, .80, 1.0, petal[0]), (.5, .99, .765, .95, petal[1])):
            a = tau*(k+da)/n; h = tau/n*.46; V = []
            for dr in (0, -.035):
                for x, r in ((x0, r0), (x0+ln*.93, r1+.01), (x0+ln, r1)):
                    for s in ((-1, 0, 1) if x < x0+ln*.95 else (-.72, 0, .72)): V.append((x, (r+dr)*math.sin(a+s*h), (r+dr)*math.cos(a+s*h)))
            F = [(j*3+i, j*3+i+1, j*3+i+4, j*3+i+3) for j in (0, 1) for i in (0, 1)]; F += [tuple(9+v for v in f[::-1]) for f in F]; F += [(6, 7, 16, 15), (7, 8, 17, 16), (0, 3, 12, 9), (3, 6, 15, 12), (2, 11, 14, 5), (5, 14, 17, 8)]; mesh(V, F, [mt], mw, False)
    lathe([circ((x0-.05, 0, 0), X, .86), circ((x0+.95, 0, 0), X, .72)], [hot], mw, False)
    if fire:       # hot air: see-through glowing cone, fades with distance
        m = bpy.data.materials.new('plume'); m.use_nodes = True; nt = m.node_tree; lk = nt.links.new; tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); lk(tc.outputs['Object'], sp.inputs[0])
        r = nt.nodes.new('ShaderNodeValToRGB'); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = x0+.6; mr.inputs['From Max'].default_value = x0+plume; lk(sp.outputs[0], mr.inputs[0]); lk(mr.outputs[0], r.inputs[0]); e = r.color_ramp.elements; e[0].color = (1, .62, .22, 1); e[1].color = (1, .22, .03, 1)
        fa = nt.nodes.new('ShaderNodeLayerWeight'); fa.inputs[0].default_value = .5; mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'SUBTRACT'; mu.inputs[0].default_value = 1; lk(fa.outputs['Facing'], mu.inputs[1]); pw = nt.nodes.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 1.6; lk(mu.outputs[0], pw.inputs[0])
        no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 3; no.inputs['Detail'].default_value = 4; mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.25, 1.6, 1.6); lk(tc.outputs['Object'], mp.inputs[0]); lk(mp.outputs[0], no.inputs[0])
        fd = nt.nodes.new('ShaderNodeMapRange'); fd.inputs['To Min'].default_value = .62*fire; fd.inputs['To Max'].default_value = .0; fd.interpolation_type = 'SMOOTHSTEP'; lk(mr.outputs[0], fd.inputs[0]); m1 = nt.nodes.new('ShaderNodeMath'); m1.operation = 'MULTIPLY'; lk(pw.outputs[0], m1.inputs[0]); lk(fd.outputs[0], m1.inputs[1]); n2 = nt.nodes.new('ShaderNodeMapRange'); n2.inputs['From Min'].default_value = .3; n2.inputs['From Max'].default_value = .65; n2.inputs['To Min'].default_value = .35; lk(no.outputs['Fac'], n2.inputs[0]); m2 = nt.nodes.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; lk(m1.outputs[0], m2.inputs[0]); lk(n2.outputs[0], m2.inputs[1])
        em = nt.nodes.new('ShaderNodeEmission'); em.inputs[1].default_value = 1.5; lk(r.outputs[0], em.inputs[0]); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mx = nt.nodes.new('ShaderNodeMixShader'); lk(m2.outputs[0], mx.inputs[0]); lk(tr.outputs[0], mx.inputs[1]); lk(em.outputs[0], mx.inputs[2]); lk(mx.outputs[0], nt.nodes['Material Output'].inputs[0])
        for r0, r1 in ((.70, 1.15), (.45, .6)): o = lathe([circ((x0+.6+(plume-.6)*j/12, 0, 0), X, r0+(r1-r0)*j/12) for j in range(13)], [m], mw, False); o.visible_shadow = False
        l = bpy.data.lights.new('g', 'POINT'); l.energy = 260*fire; l.color = (1, .45, .12); l.shadow_soft_size = .3; o = bpy.data.objects.new('g', l); sc.collection.objects.link(o); o.location = mw @ Vector((x0-.2, 0, 0))
    return mats
def arrow(mw, xm, ln, sgn, m, a0=20, a1=125, R=1.42):
    """flat curved arrow round a ring, on the camera side; sgn = which way it spins"""
    V = []; F = []; n = 30; hw = .10; A = np.radians(np.linspace(a0, a1, n+1)); A = A if sgn > 0 else A[::-1]; body = n-8
    for i in range(n+1):
        w = hw if i <= body else .24*(n-i)/(n-body)
        for r in (R, R+.05):
            for s in (-1, 1): V.append((xm+s*w, -r*math.sin(A[i]), r*math.cos(A[i])))
        if i == body:
            for r in (R, R+.05):
                for s in (-1, 1): V.append((xm+s*.24, -r*math.sin(A[i]), r*math.cos(A[i])))
    k = len(V)//4
    for j in range(k-1): a, c = 4*j, 4*j+4; F += [(a, a+1, c+1, c), (a+2, c+2, c+3, a+3), (a, c, c+2, a+2), (a+1, a+3, c+3, c+1)]
    F += [(0, 2, 3, 1)]; mesh(V, F, [m], mw, False)
def tube(pts, rad, m):
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = rad; cu.bevel_resolution = 5; s = cu.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u = True; s.order_u = 3
    for q, a in zip(s.points, pts): q.co = (*a, 1)
    cu.materials.append(m); o = bpy.data.objects.new('t', cu); sc.collection.objects.link(o); return o
def cyl(x0, x1, r, m): return lathe([circ((x0, 0, 0), X, r*.9), circ((x0, 0, 0), X, r), circ((x1, 0, 0), X, r), circ((x1, 0, 0), X, r*.9)], [m], Matrix())
steel = M('steelp', (.70, .71, .73), .2, 1); dark = M('dark', (.10, .105, .115), .42, .8)
hot = M('hot', (.25, .12, .06), .5, .6, emit=(1, .30, .05)); hot.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 1.6
pet = (M('petal', (.46, .44, .42), .36, .85), M('petal2', (.13, .13, .14), .42, .9))
exec(open(os.path.join(H_, f'set_{which}.py')).read())
sc.render.filepath = out; bpy.ops.render.render(write_still=True)
