"""A right hand + forearm cut from the free (CC0) human model, posed in numpy.
hand(curl) -> object whose local frame is: +X = across the knuckles (index -> little finger), +Y = towards the fingertips,
+Z = out of the back of the hand; origin = middle knuckle; 1 unit = 1 cm."""
import sys, os, json, math
import numpy as np, bpy
from mathutils import Matrix, Vector
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../tools/human'))
import build_human as H
_c = {}
def _base(years=30, muscle=.62, weight=.5):
    if _c: return _c
    V, VT, F = H.load_obj(); H.macro(V, 1.0, years, muscle, weight); Vb = H.to_blender(V)
    rj = json.load(open(f'{H.DATA}/rigs/standard/rig.default.json')); wj = json.load(open(f'{H.DATA}/rigs/standard/weights.default.json'))['weights']
    gv = {}
    for vs, ts, g in F: gv.setdefault(g, set()).update(vs)
    def jp(s): return Vb[sorted(gv[s['cube_name']])].mean(0) if s['strategy'] == 'CUBE' else Vb[s['vertex_indices']].mean(0)
    bones = [b for b in rj if b.endswith('.R') and any(k in b for k in ('finger', 'wrist', 'metacarpal', 'lowerarm'))]
    J = {b: (jp(rj[b]['head']), jp(rj[b]['tail'])) for b in bones}
    W = np.zeros((len(Vb), len(bones)))
    for i, b in enumerate(bones):
        for vi, w in wj.get(b, []): W[int(vi), i] = w
    keep = W.sum(1) > .5
    faces = [f for f in F if f[2] == 'body' and all(keep[v] for v in f[0])]
    _c.update(V=Vb, W=W, J=J, bones=bones, par={b: rj[b]['parent'] for b in bones}, faces=faces, VT=VT); return _c
def rot(ax, deg): return np.array(Matrix.Rotation(math.radians(deg), 3, Vector(ax)))
def hand(name='hand', curl=None, spread=0, thumb=((0, 0, 0), (0, 0, 0), (0, 0, 0)), wrist=(0, 0, 0), tone=(.86, .62, .50), sleeve=None):
    """curl = {2:(mcp,pip,dip) index ... 5: little}; thumb = 3 joints of (x,y,z) degrees in the hand frame."""
    B = _base(); J = B['J']; W = B['W'].copy(); V = B['V']
    k2, k5, k3 = (J[f'finger{i}-1.R'][0] for i in (2, 5, 3)); wr = J['wrist.R'][0]
    y = k3 - wr; y /= np.linalg.norm(y); x = k5 - k2; x -= y * x.dot(y); x /= np.linalg.norm(x); z = np.cross(x, y)
    R = np.stack([x, y, z]); loc = lambda p: (np.asarray(p) - k3) @ R.T * 100
    P = loc(V); L = {b: (loc(h), loc(t)) for b, (h, t) in J.items()}
    M = {}
    def get(b):
        if b in M: return M[b]
        p = B['par'][b]; A, o = get(p) if p in L else (np.eye(3), np.zeros(3))
        h, t = L[b]; r = np.eye(3)
        if b.startswith('finger'):
            f, s = int(b[6]), int(b[8]) - 1
            d = t - h; d /= np.linalg.norm(d)
            if f == 1: r = rot((1, 0, 0), thumb[s][0]) @ rot((0, 1, 0), thumb[s][1]) @ rot((0, 0, 1), thumb[s][2])
            else:
                ax = np.cross(d, (0, 0, 1)); ax /= np.linalg.norm(ax)
                r = rot(ax, -(curl or {}).get(f, (0, 0, 0))[s])
                if s == 0: r = r @ rot((0, 0, 1), -(f - 3.5) * spread)
        if b == 'wrist.R': r = np.eye(3)
        if b.startswith('lowerarm') and b == 'lowerarm01.R': pass
        M[b] = (A @ r, A @ (h - r @ h) + o); return M[b]
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9); Q = np.zeros_like(P)
    for i, b in enumerate(B['bones']):
        A, o = get(b); Q += W[:, i:i+1] * (P @ A.T + o)
    # bend the forearm at the wrist (hand stays put)
    if any(wrist):
        A = rot((1, 0, 0), wrist[0]) @ rot((0, 1, 0), wrist[1]) @ rot((0, 0, 1), wrist[2]); w0 = L['wrist.R'][0]
        a = sum(W[:, i] for i, b in enumerate(B['bones']) if b.startswith('lowerarm'))[:, None]
        Q = Q * (1 - a) + a * ((Q - w0) @ A.T + w0)
    ob = H.mesh_from(name, Q, [f for f in B['faces']] if False else [(list(f[0]), list(f[1]), f[2]) for f in B['faces']], B['VT']) if False else _mesh(name, Q, B)
    s = ob.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 2
    ob['joints'] = json.dumps({b: [list(map(float, get(b)[0] @ q + get(b)[1])) for q in L[b]] for b in L})
    ob.data.materials.append(skin(tone, B, P)); return ob
def _mesh(name, Q, B):
    used = sorted({v for f in B['faces'] for v in f[0]}); m = {v: i for i, v in enumerate(used)}
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(Q[v]) for v in used], [], [[m[v] for v in f[0]] for f in B['faces']])
    uv = me.uv_layers.new(name='UV'); k = 0
    for f in B['faces']:
        for t in f[1]: uv.data[k].uv = B['VT'][t]; k += 1
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.update()
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); return ob
def skin(tone, B, P):
    m = bpy.data.materials.new('skin'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; lk = nt.links.new
    r = [c ** 2.2 for c in tone]
    b.inputs['Subsurface Weight'].default_value = .25; b.inputs['Subsurface Radius'].default_value = (1, .35, .18); b.inputs['Subsurface Scale'].default_value = .35
    b.inputs['Roughness'].default_value = .47
    tc = nt.nodes.new('ShaderNodeTexCoord')
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .45; n.inputs['Detail'].default_value = 5; lk(tc.outputs['Object'], n.inputs['Vector'])
    cr = nt.nodes.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements; e[0].position = .3; e[1].position = .7
    e[0].color = (r[0]*.86, r[1]*.68, r[2]*.62, 1); e[1].color = (r[0]*1.04, r[1]*1.03, r[2], 1); lk(n.outputs['Fac'], cr.inputs['Fac']); lk(cr.outputs['Color'], b.inputs['Base Color'])
    v = nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 9; lk(tc.outputs['Object'], v.inputs['Vector'])
    n2 = nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 2.2; n2.inputs['Detail'].default_value = 8; lk(tc.outputs['Object'], n2.inputs['Vector'])
    ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .35; lk(v.outputs['Distance'], ad.inputs[0]); lk(n2.outputs['Fac'], ad.inputs[2])
    bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .35; bu.inputs['Distance'].default_value = .06; lk(ad.outputs[0], bu.inputs['Height']); lk(bu.outputs['Normal'], b.inputs['Normal'])
    return m
if __name__ == '__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = H.setup_scene((900, 900), 24); sc.view_settings.look = 'None'; sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = .6
    fist = {i: (62, 78, 42) for i in (2, 3, 4, 5)}
    th = eval(os.environ.get('THUMB', '((0,0,0),(0,0,0),(0,0,0))'))
    a = hand('a'); a.location = (-14, 0, 0)
    b = hand('b', curl=fist, thumb=th); b.location = (14, 0, 0)
    print('J', {k: [np.round(p, 1).tolist() for p in v] for k, v in json.loads(b['joints']).items() if 'finger' in k and k[8] in '13'})
    c = hand('c', curl=fist, thumb=th); c.rotation_euler = (0, math.pi, 0); c.location = (14, -28, 0)
    d = hand('d', curl=fist, thumb=th); d.rotation_euler = (0, math.pi/2, 0); d.location = (-14, -28, 0)
    bpy.ops.object.light_add(type='AREA', location=(-30, 20, 60)); L = bpy.context.object; L.data.energy = 60000; L.data.size = 30; L.rotation_euler = (-L.location.normalized()).to_track_quat('-Z', 'Y').to_euler()
    cam = H.camera((0, -20, 100), (0, -20, 0), 45); cam.data.clip_end = 1000
    sc.render.filepath = '/home/user/w/out/hand.png'; bpy.ops.render.render(write_still=True)
