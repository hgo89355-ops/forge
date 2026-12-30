"""Our own generic cars, built from rings of points (no brand, no downloaded model). Units = metres, nose = +Y, wheels on z=0."""
import bpy, math, numpy as np
from mathutils import Vector
N = 150
def spline(pts, n):
    P = np.array(pts, float); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    T = np.linspace(0, t[-1], 2000); m = np.gradient(P, t, axis=0); m[0, 1] = 0 if P.shape[1] == 2 else m[0, 1]; out = []
    for a in T:
        i = min(max(np.searchsorted(t, a) - 1, 0), len(t) - 2); h = t[i+1] - t[i]; u = (a - t[i]) / h
        out.append((2*u**3-3*u**2+1)*P[i] + (u**3-2*u**2+u)*h*m[i] + (-2*u**3+3*u**2)*P[i+1] + (u**3-u**2)*h*m[i+1])
    out = np.array(out); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(out, axis=0), axis=1))]
    q = np.linspace(0, s[-1], n); return np.stack([np.interp(q, s, out[:, k]) for k in range(P.shape[1])], 1)
def ring(half):  # half outline front centre -> rear centre, mirrored to a closed loop
    m = half[1:-1][::-1] * np.array([1, -1]); return np.vstack([half, m])
def mat(name, col, rough=.5, metal=0, coat=0, emit=None, objcol=False, brake=False):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .04
    if objcol: o = nt.nodes.new('ShaderNodeObjectInfo'); nt.links.new(o.outputs['Color'], b.inputs['Base Color'])
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1)
    if brake:
        a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_type = 'OBJECT'; a.attribute_name = 'brake'; k = nt.nodes.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = .22; nt.links.new(a.outputs['Fac'], k.inputs[0]); nt.links.new(k.outputs[0], b.inputs['Emission Strength'])
    return m
def build(kind='sedan'):
    """returns the shared body mesh and wheel mesh"""
    if kind in bpy.data.meshes: return bpy.data.meshes[kind], bpy.data.meshes['wheel']
    K = {'sedan': dict(base=(1.12, -1.72), top=(.22, -.92), zt=1.44, sh=(.70, .90, .95, .97), wt=.60, lift=0),
         'suv': dict(base=(1.18, -2.12), top=(.42, -1.72), zt=1.70, sh=(.86, 1.03, 1.06, 1.08), wt=.66, lift=.06),
         'hatch': dict(base=(1.22, -1.98), top=(.35, -1.38), zt=1.50, sh=(.74, .93, .98, 1.0), wt=.61, lift=0)}[kind]
    # x here = along the car; swapped to Y at the end
    out = ring(spline([(2.26, 0), (2.20, .42), (2.04, .71), (1.70, .865), (1.1, .905), (0, .92), (-1.2, .905), (-1.85, .86), (-2.14, .72), (-2.27, .42), (-2.31, 0)], N))
    M = len(out); seams = []
    for X in ((.98, -.22, -1.12) if kind != 'suv' else (1.02, -.18, -1.22)):
        i = int(np.argmin(abs(out[:N, 0] - X))); seams.append(i)
        for a, b in ((i, i + 1), ((M - i) % M, M - i - 1)): d = out[b] - out[a]; out[b] = out[a] + d / np.linalg.norm(d) * .014
    x = out[:, 0]; V = []; F = []; MI = []
    sh = np.interp(x, [-2.3, -1.6, 1.1, 2.26][::1], [K['sh'][3], K['sh'][2], K['sh'][1], K['sh'][0]])
    zb = .24 + K['lift']
    def add(P): V.extend(P.tolist()); return len(V) - len(P)
    def scale(k, dx=0): return out * [k, 1] * [1, 1] + 0 if False else np.stack([out[:, 0] * k, out[:, 1] * (1 - (1 - k) * 2.2)], 1)
    lv = [(0, .965), (.05, .985), (.16, .995), (.32, 1), (.40, 1), (.44, .996), (.60, .994), (.66, .992), (.86, .985), (.94, .975), (.985, .960), (1.0, .945)]
    rings = []
    for v, k in lv:
        P = scale(k); rings.append(add(np.column_stack([P, zb + (sh - zb) * v])))
    half = lambda i: i if i < N else M - i     # index along the half outline
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(out[:N], axis=0), axis=1))]; L = s[-1]
    BODY, GLASS, DARK, HEAD, TAIL, PLATE, CHROME = range(7)
    for r in range(len(lv) - 1):
        v0 = lv[r][0]
        for i in range(M):
            j = (i + 1) % M; h = (half(i) + half(j if j else 0)) / 2; a = s[int(min(h, N-1))]; rear = L - a; m = BODY
            if v0 < .16: m = DARK
            if a < .66 and .16 <= v0 < .40: m = DARK          # lower grille
            if a < .42 and .44 <= v0 < .66: m = DARK          # upper grille
            if .50 < a < 1.08 and .60 <= v0 < .86: m = HEAD
            if .36 < rear < .98 and .60 <= v0 < .86: m = TAIL
            if rear < .26 and .32 <= v0 < .60: m = PLATE
            if rear < .62 and .16 <= v0 < .32: m = DARK
            if int(min(half(i), half(j))) in seams and v0 >= .16: m = DARK
            F.append((rings[r] + i, rings[r] + j, rings[r+1] + j, rings[r+1] + i)); MI.append(m)
    # deck (bonnet + boot lid) closing towards the middle
    prev = rings[-1]; top = scale(.945)
    for k in (.985, .94, .8, .6, .4, .2, .02):
        P = top * [1 if k > .9 else .97 + .03 * k, 1]; P = np.column_stack([top[:, 0] * (1 - (1-k) * .10), top[:, 1] * k, sh + .055 * (1 - k**2.5)])
        c = add(P)
        for i in range(M): j = (i + 1) % M; F.append((prev + i, prev + j, c + j, c + i)); MI.append(BODY)
        prev = c
    F.append(tuple(prev + i for i in range(M))); MI.append(BODY)
    F.append(tuple(rings[0] + i for i in reversed(range(M)))); MI.append(DARK)
    nb = len(F)
    # glasshouse (kept apart so the wheel cut does not touch it)
    nvb = len(V)
    bf, br = K['base']; tf, tr = K['top']; bw = .80; tw = K['wt']
    def gl(f, r, w, bow): c = (f - r); return ring(spline([(f, 0), (f - .03 * bow, w * .5), (f - .10 * bow, w * .82), (f - .26 * bow, w * .97), (f - c * .35, w), (r + c * .35, w), (r + .22, w * .97), (r + .07, w * .82), (r + .02, w * .5), (r, 0)], N))
    B, T = gl(bf, br, bw, 1.3), gl(tf, tr, tw, 1); zB = np.interp(B[:, 0], [-2.3, -1.6, 1.1, 2.26], [K['sh'][3], K['sh'][2], K['sh'][1], K['sh'][0]]) - .01
    gv = [0, .06, .10, .5, .86, .90, 1]; rg = []
    for v in gv:
        w = v; P = B * (1 - w) + T * w; P[:, 1] *= 1 + .05 * math.sin(math.pi * v); z = zB * (1 - v) + (K['zt'] - .07) * v; rg.append(add(np.column_stack([P, z])))
    sB = np.r_[0, np.cumsum(np.linalg.norm(np.diff(B[:N], axis=0), axis=1))]; xb = B[:, 0]
    mid = (bf + br) / 2 - .02
    for r in range(len(gv) - 1):
        for i in range(M):
            j = (i + 1) % M; h = int(min(half(i), N-1)); X = xb[i]; side = abs(B[i, 1]) > bw * .955; m = BODY
            g = .10 <= gv[r] < .86
            if g: m = GLASS
            pil = (bw * .86 < abs(B[i, 1]) <= bw * .955)
            if g and pil: m = BODY
            if g and side and abs(X - mid) < .06: m = DARK
            if gv[r] in (.06, .86): m = DARK if not pil else BODY
            F.append((rg[r] + i, rg[r] + j, rg[r+1] + j, rg[r+1] + i)); MI.append(m)
    prev = rg[-1]; cx = (tf + tr) / 2
    for k in (.96, .85, .65, .4, .15, .01):
        P = np.column_stack([cx + (T[:, 0] - cx) * k, T[:, 1] * k, np.full(M, K['zt'] - .07 + .075 * (1 - k**3))]); c = add(P)
        for i in range(M): j = (i + 1) % M; F.append((prev + i, prev + j, c + j, c + i)); MI.append(BODY)
        prev = c
    F.append(tuple(prev + i for i in range(M))); MI.append(BODY); F.append(tuple(rg[0] + i for i in reversed(range(M)))); MI.append(DARK)
    P = np.array(V); P = np.column_stack([-P[:, 1], P[:, 0], P[:, 2]])
    G = [tuple(i - nvb for i in f) for f in F[nb:]]; GM = MI[nb:]
    for sx in (-1, 1):       # mirrors + door handles
        for (cx_, cy, cz), (rx, ry, rz) in (((sx*.945, bf - .46, K['sh'][1] + .075), (.095, .05, .06)), ((sx*.918, -.02, K['sh'][1] - .13), (.012, .085, .014)), ((sx*.912, -.98, K['sh'][1] - .13), (.012, .085, .014))):
            k0 = len(P) - nvb; nu, nv = 14, 8; pts = [(cx_ + rx*math.sin(math.pi*b/nv)*math.cos(2*math.pi*a/nu), cy + ry*math.sin(math.pi*b/nv)*math.sin(2*math.pi*a/nu), cz + rz*math.cos(math.pi*b/nv)) for b in range(nv+1) for a in range(nu)]
            P = np.vstack([P, pts]); G += [(k0+b*nu+a, k0+b*nu+(a+1) % nu, k0+(b+1)*nu+(a+1) % nu, k0+(b+1)*nu+a) for b in range(nv) for a in range(nu)]; GM += [BODY] * (nu*nv)
    PG = P[nvb:]; P = P[:nvb]; F = F[:nb]; MI = MI[:nb]
    me = bpy.data.meshes.new(kind); me.from_pydata(P.tolist(), [], F)
    mats = [mat('paint', (.8, .8, .8), .28, .25, 1, objcol=True), mat('glass', (.012, .016, .022), .05, 0, 1), mat('dark', (.018, .018, .02), .55), mat('head', (.75, .8, .85), .08, .3, 1),
            mat('tail', (.30, .008, .008), .18, 0, 1, emit=(1, .008, .004), brake=True), mat('plate', (.8, .8, .78), .5), mat('chrome', (.7, .7, .72), .15, 1)]
    for m in mats: me.materials.append(m)
    me.polygons.foreach_set('material_index', MI); me.polygons.foreach_set('use_smooth', [True] * len(F)); me.update()
    import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    # wheel arches
    ob = bpy.data.objects.new('tmp', me); bpy.context.collection.objects.link(ob); cut = []
    for wy in (1.38, -1.40):
        bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.385, depth=3, location=(0, wy, .33 + K['lift']), rotation=(0, math.pi/2, 0)); c = bpy.context.object; c.data.materials.append(mats[2]); cut.append(c)
        q = ob.modifiers.new('b', 'BOOLEAN'); q.object = c; q.operation = 'DIFFERENCE'; q.solver = 'EXACT'; q.material_mode = 'TRANSFER'
    bpy.context.view_layer.update(); me2 = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.name = kind + '_raw'
    bm = bmesh.new(); bm.from_mesh(me2); g = bpy.data.meshes.new('g'); g.from_pydata(PG.tolist(), [], G); g.polygons.foreach_set('material_index', GM)
    b3 = bmesh.new(); b3.from_mesh(g); bmesh.ops.recalc_face_normals(b3, faces=b3.faces); b3.to_mesh(g); b3.free(); bm.from_mesh(g)
    for f in bm.faces: f.smooth = True
    bm.to_mesh(me2); bm.free(); me2.name = kind
    me2.set_sharp_from_angle(angle=math.radians(38))
    bpy.data.objects.remove(ob); [bpy.data.objects.remove(c) for c in cut]
    if 'wheel' not in bpy.data.meshes: _wheel(mats)
    return me2, bpy.data.meshes['wheel']
def _wheel(mats):
    prof = [(0, .035), (.045, .04), (.06, .055), (.065, .075), (.215, .085), (.232, .10), (.24, .105), (.245, .10), (.30, .108), (.325, .09), (.335, .05), (.335, -.09), (.30, -.11), (0, -.11)]; n = 90; V = []; F = []; MI = []
    for r, d in prof: V += [(d, r * math.cos(2*math.pi*i/n), r * math.sin(2*math.pi*i/n)) for i in range(n)]
    rub = mats[2]; al = mat('alloy', (.55, .56, .58), .28, .9)
    for k in range(len(prof) - 1):
        for i in range(n):
            j = (i+1) % n; F.append((k*n+i, (k+1)*n+i, (k+1)*n+j, k*n+j)); spoke = (i % 18) < 8
            MI.append(0 if k in (0, 1, 2, 4, 5, 6) or (k == 3 and spoke) else 1)
    me = bpy.data.meshes.new('wheel'); me.from_pydata(V, [], F); me.materials.append(al); me.materials.append(rub); me.polygons.foreach_set('material_index', MI); me.polygons.foreach_set('use_smooth', [True]*len(F)); me.set_sharp_from_angle(angle=math.radians(35)); me.update()
def extras(kind):
    """small parts that make a close-up read as a real car: third brake light, roof fin, rails, wiper, reflectors, exhaust"""
    n = kind + '_x'
    if n in bpy.data.meshes: return bpy.data.meshes[n]
    tr, zt, br = {'sedan': (-.92, 1.44, -1.72), 'suv': (-1.72, 1.70, -2.12), 'hatch': (-1.38, 1.50, -1.98)}[kind]; V = []; F = []; MI = []
    def b(cx, cy, cz, sx, sy, sz, m, tilt=0):
        k = len(V); c, q = math.cos(tilt), math.sin(tilt)
        for x in (-1, 1):
            for y in (-1, 1):
                for z in (-1, 1): Y, Z = y*sy/2, z*sz/2; V.append((cx + x*sx/2, cy + Y*c - Z*q, cz + Y*q + Z*c))
        for f in ((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)): F.append(tuple(k+i for i in f)); MI.append(m)
    b(0, tr - .03, zt - .075, .42, .05, .028, 1); b(0, tr + .30, zt + .035, .035, .17, .07, 0)
    for sx in (-1, 1):
        b(sx*.60, -2.19, .40, .22, .03, .035, 1); b(sx*.45, -2.20, .27, .13, .12, .05, 2)
        if kind == 'suv': b(sx*.57, (tr + .42)/2, zt - .005, .035, 1.75, .035, 0)
    if kind != 'sedan': zb_ = 1.10 if kind == 'suv' else 1.02; b(.12, br - .035, zb_ + .05, .52, .02, .022, 0, 0)
    me = bpy.data.meshes.new(n); me.from_pydata(V, [], F)
    for m in ('dark', 'tail', 'chrome'): me.materials.append(bpy.data.materials[m])
    me.polygons.foreach_set('material_index', MI); me.update(); return me
def car(kind='sedan', color=(.8, .8, .8), at=(0, 0), heading=0, brake=0.0):
    """heading in degrees, 0 = nose to +Y; brake = glow strength (0 off, ~4 tap, ~14 hard)"""
    b, w = build(kind); o = bpy.data.objects.new('car', b); bpy.context.collection.objects.link(o)
    o.location = (*at, 0); o.rotation_euler[2] = math.radians(heading); o.color = (*color, 1); o['brake'] = float(brake)
    x = bpy.data.objects.new('x', extras(kind)); bpy.context.collection.objects.link(x); x.parent = o; x['brake'] = float(brake)
    for sx in (-1, 1):
        for wy in (1.38, -1.40):
            q = bpy.data.objects.new('w', w); bpy.context.collection.objects.link(q); q.parent = o; q.location = (sx * .79, wy, .335); q.rotation_euler[2] = 0 if sx > 0 else math.pi
    if brake > 1.5:   # red spill on the road behind
        l = bpy.data.lights.new('b', 'AREA'); l.shape = 'RECTANGLE'; l.size = 1.5; l.size_y = .2; l.color = (1, .03, .015); l.energy = brake * 3.2
        q = bpy.data.objects.new('b', l); bpy.context.collection.objects.link(q); q.parent = o; q.location = (0, -2.42, .75); q.rotation_euler = (math.radians(-55), 0, 0)
    return o
