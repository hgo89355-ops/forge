"""Mia and Leo built from Jake's own 3D model (owner 2026-12-22: "make Mia and Leo exactly like him, different skin and longer hair").
Same mesh, skeleton, face rig and shaders; this file only holds the differences. Used by jake_scene.py when env CHAR=mia or CHAR=leo.
Coordinates: metres, standing rest pose, face looks along -Y, eyes at z = 1.554."""
import bpy, math
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

CAST = {
    'mia': dict(skin=(0.415, 0.205, 0.138), tee=(0.40, 0.335, 0.245), hair=(0.072, 0.0135, 0.0038), brow=(0.080, 0.024, 0.010),
                iris=((0.10, 0.22, 0.42), (0.05, 0.12, 0.27)), lid_dark=(0.15, 0.065, 0.045), lid_skin=(0.39, 0.185, 0.125),
                lips=(0.38, 0.110, 0.092), blush=0.42, lash=1.0, brow_soft=0.075, style='ponytail', body=0.955, eye_scale=(1.12, 1.24), iris_scale=1.16,
                face=dict(teeth_h=0.50, grin_w=1.0, grin_h=0.016, lip_ring=0.0040, lip_low=0.0050, tooth_gap=0.06, tooth_soft=0.0008), scalp=1.5,   # owner 2026-12-24: her laugh = painted lips around the opening, happy half-closed eyes
                expr=dict(laugh=({'smile_L': 0.50, 'smile_R': 0.50, 'jaw': 0.30, 'brow_up_L': 0.42, 'brow_up_R': 0.42}, 0.95, (0.13, 0.37, 0, 0, 0, 0), (4, 5, -6))),
                shape=dict(nose_w=0.36, nose_out=0.006, jaw=0.045, cheek=0.0036, chin_up=0.004, neck=0.13, shoulder=0.016, arm=0.24)),
    'leo': dict(skin=(0.395, 0.200, 0.130), tee=(0.135, 0.145, 0.165), hair=(0.040, 0.0165, 0.0062), brow=(0.075, 0.036, 0.016),
                iris=((0.10, 0.20, 0.17), (0.05, 0.11, 0.095)), lid_dark=(0.14, 0.062, 0.042), lid_skin=(0.37, 0.18, 0.118),
                lips=(0.33, 0.110, 0.085), blush=0.15, lash=0.0, style='short', body=1.0, eye_scale=(1.0, 1.05),
                shape=dict(nose_w=0.15, nose_out=0.002, jaw=0.0, cheek=0.0, chin_up=0.0, neck=0.0, shoulder=0.0, arm=0.0)),
}


def _kid(skin, tee, hair, brow, iris, style, girl, **k):
    """classmates: same model again, light on hair strands because they are mostly blurred in the background"""
    base = CAST['mia' if girl else 'leo']; d = {x: base[x] for x in base if x not in ('iris_scale',)}
    d.update(skin=skin, tee=tee, hair=hair, brow=brow, iris=iris, style=style, strands=0.45, lid_skin=tuple(x * 0.93 for x in skin),
             lid_dark=tuple(x * 0.34 for x in skin), lips=(skin[0] * 0.92, skin[1] * 0.55, skin[2] * 0.62), blush=0.2); d.update(k)
    return d


BROWN, BLUE, GREEN = ((0.11, 0.045, 0.015), (0.06, 0.025, 0.01)), ((0.09, 0.17, 0.30), (0.05, 0.10, 0.2)), ((0.09, 0.15, 0.08), (0.05, 0.08, 0.04))
CAST.update(
    ana=_kid((0.33, 0.150, 0.085), (0.23, 0.10, 0.36), (0.010, 0.006, 0.005), (0.018, 0.010, 0.007), BROWN, 'long', True),
    zoe=_kid((0.44, 0.235, 0.165), (0.05, 0.30, 0.30), (0.150, 0.085, 0.032), (0.13, 0.070, 0.03), BLUE, 'long', True),
    nina=_kid((0.150, 0.062, 0.034), (0.55, 0.36, 0.05), (0.007, 0.005, 0.004), (0.012, 0.007, 0.005), BROWN, 'ponytail', True),
    sam=_kid((0.38, 0.195, 0.115), (0.06, 0.25, 0.10), (0.009, 0.007, 0.006), (0.015, 0.010, 0.008), BROWN, 'short', False),
    max=_kid((0.43, 0.225, 0.155), (0.035, 0.07, 0.22), (0.130, 0.072, 0.028), (0.12, 0.065, 0.03), BLUE, 'short', False),
    omar=_kid((0.230, 0.098, 0.052), (0.55, 0.17, 0.035), (0.010, 0.007, 0.006), (0.014, 0.008, 0.006), BROWN, 'buzz', False),
)
JAKE_SKIN = (0.434, 0.159, 0.078); JAKE_TEE = 0.479


def nodes(nt):
    """tiny math helper bound to one node tree"""
    N, L = nt.nodes, nt.links

    def M(op, a, b=None, clamp=False):
        n = N.new('ShaderNodeMath'); n.operation = op; n.use_clamp = clamp
        for i, x in enumerate([a, b] if b is not None else [a]):
            if isinstance(x, (int, float)): n.inputs[i].default_value = x
            else: L.new(x, n.inputs[i])
        return n.outputs[0]

    def mix(f, a, b):
        n = N.new('ShaderNodeMix'); n.data_type = 'RGBA'
        for k, x in (('Factor', f), ('A', a), ('B', b)):
            if hasattr(x, 'links'): L.new(x, n.inputs[k])
            else: n.inputs[k].default_value = x if k == 'Factor' else (*x[:3], 1)
        return n.outputs['Result']

    def scale(col, s):    # colour * socket
        c = N.new('ShaderNodeCombineColor')
        for i in range(3): L.new(M('MULTIPLY', s, col[i]), c.inputs[i])
        return c.outputs[0]
    return M, mix, scale


def recolor(mat, tex, ch, face):
    """Jake's texture -> this character: keeps every painted detail (pores, folds, creases), swaps the colours"""
    nt = mat.node_tree; N, L = nt.nodes, nt.links; M, mix, scale = nodes(nt)
    sep = N.new('ShaderNodeSeparateColor'); L.new(tex.outputs['Color'], sep.inputs[0]); R, G, B = (sep.outputs[i] for i in range(3))
    at = N.new('ShaderNodeAttribute'); at.attribute_name = 'rest_position'
    sx = N.new('ShaderNodeSeparateXYZ'); L.new(at.outputs['Vector'], sx.inputs[0])
    X, Y, Z = (M('MULTIPLY', sx.outputs[i], 0.01) for i in range(3))
    # skin: per-channel ratio to Jake's average skin, softened, times the new skin tone
    c = N.new('ShaderNodeCombineColor')
    for i, ch_ in enumerate((R, G, B)):
        r = M('POWER', M('MAXIMUM', M('DIVIDE', ch_, JAKE_SKIN[i]), 0.02), 0.5)
        L.new(M('MULTIPLY', M('MINIMUM', r, 1.25), ch['skin'][i]), c.inputs[i])
    col = c.outputs[0]

    def blob(cx, cz, sx_, sz_):
        a = M('DIVIDE', M('SUBTRACT', X, cx), sx_); b = M('DIVIDE', M('SUBTRACT', Z, cz), sz_)
        return M('MULTIPLY', M('EXPONENT', M('MULTIPLY', M('ADD', M('MULTIPLY', a, a), M('MULTIPLY', b, b)), -1.0)), M('LESS_THAN', Y, -0.03))
    (xr, zr), (xl, zl) = face['mouth']['R'], face['mouth']['L']; mz = (zr + zl) / 2
    # cheeks and nose tip a little pinker; lips: his painted lips, new colour
    for s in (-1, 1): col = mix(M('MULTIPLY', blob(s * 0.047, mz + 0.035, 0.022, 0.018), ch['blush']), col, (0.52, 0.17, 0.12))
    u = M('DIVIDE', M('SUBTRACT', X, (xr + xl) / 2), (xl - xr) / 2 * 0.98)
    half = M('MULTIPLY', M('SUBTRACT', 1.0, M('MULTIPLY', u, u), clamp=True), 0.0125)
    lip = M('MULTIPLY', M('SUBTRACT', 1.0, M('DIVIDE', M('ABSOLUTE', M('SUBTRACT', Z, mz - 0.0035)), M('ADD', half, 0.0004)), clamp=True), 2.2, clamp=True)
    lip = M('MULTIPLY', lip, M('MULTIPLY', M('LESS_THAN', Y, -0.05), M('LESS_THAN', M('ABSOLUTE', u), 0.97)))
    lum = M('POWER', M('MAXIMUM', M('DIVIDE', R, JAKE_SKIN[0]), 0.05), 0.6)
    col = mix(M('MULTIPLY', lip, 0.9), col, scale(ch['lips'], lum))
    # hair, brows, painted lashes: dark texture = this character's hair colour (soft edge, so no speckles)
    V = M('MAXIMUM', R, M('MAXIMUM', G, B))
    scalp = M('GREATER_THAN', M('ADD', Z, M('MULTIPLY', Y, 0.6)), 1.565)
    soft = M('ADD', ch.get('brow_soft', 0.13), M('MULTIPLY', scalp, 0.13 - ch.get('brow_soft', 0.13)))      # small = thinner brows
    dark = M('SUBTRACT', 1.0, M('DIVIDE', M('SUBTRACT', V, 0.04), soft), clamp=True)
    col = mix(M('MULTIPLY', dark, 0.92), col, mix(scalp, ch['brow'], tuple(x * ch.get('scalp', 0.55) for x in ch['hair'])))
    # shirt: everything clearly red below the neck
    gr = M('DIVIDE', G, M('MAXIMUM', R, 0.001))
    tee = M('MULTIPLY', M('SUBTRACT', 1.0, M('DIVIDE', M('SUBTRACT', gr, 0.21), 0.11), clamp=True), M('LESS_THAN', Z, 1.43))
    tc = N.new('ShaderNodeRGB'); tc.name = tc.label = 'TEE'; tc.outputs[0].default_value = (*ch['tee'], 1)      # shirt colour can be changed per copy
    tsep = N.new('ShaderNodeSeparateColor'); L.new(tc.outputs[0], tsep.inputs[0]); tcmb = N.new('ShaderNodeCombineColor'); fold = M('POWER', M('DIVIDE', R, JAKE_TEE), 0.55)
    for i in range(3): L.new(M('MULTIPLY', fold, tsep.outputs[i]), tcmb.inputs[i])
    col = mix(tee, col, tcmb.outputs[0])
    jeans = M('MULTIPLY', M('GREATER_THAN', B, M('MULTIPLY', R, 1.1)), M('LESS_THAN', Z, 1.05))
    white = M('LESS_THAN', Z, 0.10)
    return mix(M('MAXIMUM', jeans, white), col, tex.outputs['Color'])


def reshape(body, mw, ch, face, arm=None):
    """small changes to the shared head: softer nose/jaw/neck. Eyes and mouth stay where the face rig expects them"""
    s = ch['shape']; mwi = mw.inverted().to_3x3(); mz = face['mouth']['R'][1]
    sm = lambda x: max(0.0, min(1.0, x)) ** 2 * (3 - 2 * max(0.0, min(1.0, x)))
    for v in body.data.vertices:
        p = mw @ v.co; d = Vector((0, 0, 0))
        wn = math.exp(-(((p.z - (mz + 0.026)) / 0.013) ** 2)) * sm((-p.y - 0.085) / 0.012) * sm((0.034 - abs(p.x)) / 0.012)
        d.x -= p.x * s['nose_w'] * wn; d.y += s['nose_out'] * wn * math.exp(-((p.x / 0.012) ** 2))
        wj = math.exp(-(((p.z - (mz - 0.035)) / 0.024) ** 2)) * sm((0.05 - p.y) / 0.05)
        d.x -= p.x * s['jaw'] * wj
        if p.y < 0:
            for sg in (-1, 1):
                w = math.exp(-(((p.x - sg * 0.055) / 0.02) ** 2 + ((p.z - (mz + 0.022)) / 0.022) ** 2)); d += Vector((sg * 0.6, -0.8, 0)) * s['cheek'] * w
            d.z += s['chin_up'] * sm((mz - 0.018 - p.z) / 0.03) * sm((p.z - (mz - 0.085)) / 0.03)
        wk = sm((p.z - 1.36) / 0.03) * sm((mz - 0.035 - p.z) / 0.03) * sm((0.075 - abs(p.x)) / 0.02)
        d.x -= p.x * s['neck'] * wk; d.y -= (p.y - 0.045) * s['neck'] * 0.6 * wk
        if p.z < 1.40 and s['shoulder']: d.x -= math.copysign(s['shoulder'], p.x) * sm((abs(p.x) - 0.05) / 0.12)
        if d.length > 1e-6: v.co = v.co + mwi @ d
    if arm and s.get('arm'):          # girls: slimmer arms and hands (pulled toward the arm bones)
        aw = arm.matrix_world
        for side in ('Left', 'Right'):
            pts = [aw @ arm.data.bones[side + b].head_local for b in ('Arm', 'ForeArm', 'Hand')]; pts.append(pts[2] + (pts[2] - pts[1]).normalized() * 0.20)
            gi = {body.vertex_groups[side + b].index for b in ('Arm', 'ForeArm', 'Hand') if side + b in body.vertex_groups}
            for v in body.data.vertices:
                w = sum(g.weight for g in v.groups if g.group in gi)
                if w < 0.02: continue
                p = mw @ v.co; best = None
                for a, b in zip(pts, pts[1:]):
                    t = max(0.0, min(1.0, (p - a).dot(b - a) / (b - a).length_squared)); q = a + (b - a) * t; d = (p - q).length
                    if best is None or d < best[0]: best = (d, q)
                far = sm(((p - pts[0]).length - 0.03) / 0.12)
                v.co = v.co + mwi @ ((best[1] - p) * s['arm'] * w * far)
    body.data.update()


# ---------------------------------------------------------------- hair (real strands)
def curves_object(name, P, rad, mat, origin=(0, 0, 0)):
    """P: (strands, points, 3) world positions; rad: (strands, points)"""
    k, n, _ = P.shape; cu = bpy.data.hair_curves.new(name); cu.add_curves([n] * k)
    cu.points.foreach_set('position', (P - np.array(origin)).astype(np.float32).ravel()); cu.points.foreach_set('radius', rad.astype(np.float32).ravel())
    cu.materials.append(mat); o = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(o); o.location = origin
    return o


def hair_material(ch, name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links; M, mix, scale = nodes(nt)
    for n in list(N):
        if n.type == 'BSDF_PRINCIPLED': N.remove(n)
    h = N.new('ShaderNodeBsdfHairPrincipled'); h.model = 'CHIANG'; h.parametrization = 'COLOR'
    info = N.new('ShaderNodeHairInfo')
    L.new(scale(ch['hair'], M('ADD', 0.72, M('MULTIPLY', info.outputs['Random'], 0.65))), h.inputs['Color'])
    h.inputs['Roughness'].default_value = 0.45; h.inputs['Radial Roughness'].default_value = 0.6; h.inputs['Coat'].default_value = 0.0; h.inputs['IOR'].default_value = 1.45
    L.new(h.outputs[0], N['Material Output'].inputs['Surface'])
    return m


def scalp_roots(body, mw, k, rng, ch_long=False):
    """random points on the part of the head Jake's texture paints as hair"""
    me = body.data; im = [i for i in bpy.data.images if i.name == 'Image_0'][0]; W, H = im.size
    px = np.array(im.pixels[:]).reshape(H, W, 4)[:, :, :3]; me.calc_loop_triangles()
    A, tris, nor = [], [], []
    uv = me.uv_layers[0].data
    for t in me.loop_triangles:
        c = mw @ t.center
        if c.z < 1.49 or abs(c.x) > 0.13: continue
        u = sum((uv[l].uv for l in t.loops), Vector((0, 0))) / 3
        v = px[min(H - 1, int(u.y % 1 * H)), min(W - 1, int(u.x % 1 * W))].max()
        if v > (0.45 if abs(c.x) > 0.078 and ch_long else 0.27) or (c.y < -0.03 and c.z < 1.615 and abs(c.x) < 0.078): continue        # sRGB value: skip skin and eyebrows
        q = [mw @ me.vertices[i].co for i in t.vertices]
        tris.append(q); A.append(((q[1] - q[0]).cross(q[2] - q[0])).length); nor.append((mw.to_3x3() @ t.normal).normalized())
    A = np.array(A); tris = np.array(tris); nor = np.array(nor)
    i = rng.choice(len(A), k, p=A / A.sum()); r1 = np.sqrt(rng.random(k))[:, None]; r2 = rng.random(k)[:, None]; T = tris[i]
    return (1 - r1) * T[:, 0] + r1 * (1 - r2) * T[:, 1] + r1 * r2 * T[:, 2], nor[i]


def smoothpath(ctrl, n):
    """Catmull-Rom through control points, n samples"""
    c = np.array(ctrl, float); c = np.vstack([2 * c[0] - c[1], c, 2 * c[-1] - c[-2]]); out = []
    for t in np.linspace(0, len(c) - 3 - 1e-6, n):
        i = int(t); f = t - i; a, b, d, e = c[i:i + 4]
        out.append(0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f ** 2 + (3 * b - a - 3 * d + e) * f ** 3))
    return np.array(out)


def lock(ctrl, k, r0, rng, n=22, wave=0.0, clumps=1, spread=None):
    """a tapered lock of k strands around a centre path"""
    c = smoothpath(ctrl, n); t = np.linspace(0, 1, n); tan = np.gradient(c, axis=0); tan /= np.linalg.norm(tan, axis=1)[:, None]
    ref = np.array([1.0, 0.0, 0.0]) if abs(tan[:, 0]).mean() < 0.8 else np.array([0, 1.0, 0]); a = np.cross(tan, ref); a /= np.linalg.norm(a, axis=1)[:, None]; b = np.cross(tan, a)
    prof = np.interp(t, *spread) if spread else np.interp(t, [0, 0.25, 0.7, 1], [0.7, 1, 0.8, 0.12])
    cid = rng.integers(0, clumps, k); ca = rng.random(clumps) * 2 * np.pi; cr = np.sqrt(rng.random(clumps)) * (0.75 if clumps > 1 else 0); cp = rng.random(clumps) * 6.3
    ang = rng.random(k) * 2 * np.pi; rr = np.sqrt(rng.random(k)); own = 1.0 if clumps == 1 else 0.42
    du = cr[cid] * np.cos(ca[cid]) + own * rr * np.cos(ang); dv = cr[cid] * np.sin(ca[cid]) + own * rr * np.sin(ang)
    P = c[None] + (a[None] * du[:, None, None] + b[None] * dv[:, None, None]) * (prof * r0)[None, :, None]
    if wave:
        w = wave * t[None] * np.sin(t[None] * 11 + cp[cid][:, None]); P += a[None] * w[..., None]
    end = 1 - 0.22 * rng.random(k) ** 2                                  # uneven tips
    for i in range(k):
        s = np.linspace(0, end[i], n) * (n - 1); j = np.minimum(s.astype(int), n - 2); f = (s - j)[:, None]; P[i] = P[i][j] * (1 - f) + P[i][j + 1] * f
    return P


def build_hair(body, arm, mw, ch):
    if ch['style'] == 'buzz': return []
    rng = np.random.default_rng(7); mat = hair_material(ch, 'hair_' + ch['style']); objs = []; dens = ch.get('strands', 1.0); fat = dens ** -0.5
    bvh = BVHTree.FromPolygons([mw @ v.co for v in body.data.vertices], [p.vertices[:] for p in body.data.polygons])
    C = Vector((0, 0.022, 1.585))

    def skull(d):       # head surface point in direction d from the middle of the head
        hit = bvh.ray_cast(C + d * 0.165, -d); return hit[0] if hit[0] else C + d * 0.11
    if ch['style'] == 'ponytail':
        T = Vector((0.006, 0.158, 1.662)); k = int(26000 * dens); n = 14; roots, _ = scalp_roots(body, mw, k, rng, True); P = np.zeros((k, n, 3)); td = (T - C).normalized()
        g = rng.random((420, 3)) * [0.2, 0.26, 0.2] + [-0.1, -0.11, 1.5]    # clump centres: combed-back ridges
        cid = np.argmin(((roots[:, None] - g[None]) ** 2).sum(2), 1); lift_c = rng.random(420); lay = rng.random(k); roots = roots + rng.normal(size=roots.shape) * 0.0012
        for i, r in enumerate(roots):
            d0 = (Vector(r) - C).normalized(); front = max(0.0, min(1.0, (-r[1] + 0.02) / 0.09)); ring = rng.random() * 6.283
            e = T + Vector((math.cos(ring) * 0.011, 0, math.sin(ring) * 0.011)) * math.sqrt(rng.random())
            for j in range(n):
                t = j / (n - 1); s = t ** 0.92; h = 0.0006 + math.sin(math.pi * min(1, t * 1.05)) * (0.005 + 0.012 * front + 0.0035 * lift_c[cid[i]] + 0.004 * lay[i]) + 0.0015 * lay[i]
                q = d0.slerp(td, s, None) if d0.angle(td) < 3.1 else d0; q = skull(q) + q * h
                w = max(0.0, (t - 0.72) / 0.28) ** 1.6; P[i, j] = q * (1 - w) + e * w
        objs.append(curves_object('hair_top', P, np.tile(np.interp(np.linspace(0, 1, n), [0, 0.15, 1], [0.00008, 0.00024, 0.00024]) * fat, (k, 1)), mat))
        tail = lock([T, T + Vector((0.010, 0.040, 0.012)), (0.035, 0.222, 1.625), (0.062, 0.215, 1.545), (0.088, 0.175, 1.455), (0.102, 0.135, 1.375), (0.098, 0.115, 1.315)],
                    5200, 0.034, rng, n=26, wave=0.009, clumps=16, spread=([0, 0.12, 0.35, 0.7, 1], [0.34, 0.75, 1.0, 0.8, 0.12]))
        objs.append(curves_object('hair_tail', tail, np.tile(np.linspace(0.00028, 0.00013, 26), (len(tail), 1)), mat, origin=T))
        # loose front strands: thin wisps that leave the hairline at the temple and hug the cheek (not two fat locks)
        for s, dz in ((1, 0.0), (-1, -0.010)):
            for w, (dx, dy, k_, r_, cut) in enumerate(((0.0, 0.0, 260, 0.0048, 0), (0.004, 0.006, 150, 0.0036, 1), (-0.003, -0.002, 70, 0.0022, 2))):
                ctrl = [(s * 0.052, -0.020, 1.668), (s * 0.068, -0.050, 1.648), (s * (0.080 + dx), -0.062 + dy, 1.620), (s * (0.087 + dx), -0.060 + dy, 1.585),
                        (s * (0.088 + dx), -0.055 + dy, 1.548), (s * (0.083 + dx), -0.056 + dy, 1.512), (s * (0.077 + dx), -0.062 + dy, 1.482 + dz), (s * (0.080 + dx), -0.068 + dy, 1.456 + dz)]
                f = lock(ctrl[:len(ctrl) - cut], k_, r_, rng, n=28, wave=0.003, clumps=5, spread=([0, 0.2, 0.5, 0.8, 1], [1.6, 1.2, 0.9, 0.7, 0.15]))
                objs.append(curves_object('hair_lock', f, np.tile(np.linspace(0.00022, 0.00009, 28), (len(f), 1)), mat))
        bpy.ops.mesh.primitive_torus_add(major_radius=0.0125, minor_radius=0.0042, location=T + Vector((0.001, 0.006, 0.002)), rotation=(math.radians(82), 0, 0))
        tie = bpy.context.active_object; tm = bpy.data.materials.new('tie'); tm.use_nodes = True; tm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.02, 0.05, 0.12, 1)
        tie.data.materials.append(tm); objs.append(tie)
    elif ch['style'] == 'long':        # middle part, hair falls behind the face to the shoulders
        k = int(26000 * dens); n = 18; roots, _ = scalp_roots(body, mw, k, rng, True); P = np.zeros((k, n, 3)); lay = rng.random(k)
        g = rng.random((260, 3)) * [0.2, 0.26, 0.2] + [-0.1, -0.11, 1.5]; cid = np.argmin(((roots[:, None] - g[None]) ** 2).sum(2), 1); ph = rng.random(260) * 6.3; ln = rng.random(260)
        for i, r in enumerate(roots):
            d0 = (Vector(r) - C).normalized(); sg = 1.0 if r[0] >= 0 else -1.0
            az = math.atan2(d0.x, -d0.y)                                              # 0 = front, +-pi = back
            a = max(1.25, min(3.05, abs(az) * 0.75 + 0.95 + 0.25 * (lay[i] - 0.5))); td = Vector((sg * math.sin(a), -math.cos(a), -0.18)).normalized()
            for j in range(n):
                t = j / (n - 1); s = min(1.0, t / 0.5); q = skull(d0.slerp(td, s)); d_ = (q - C).normalized()
                q = q + d_ * (0.001 + (0.010 + 0.006 * lay[i]) * math.sin(math.pi * 0.5 * s))
                if t > 0.5:
                    f = (t - 0.5) / 0.5; q = q + Vector((d_.x * 0.012, d_.y * 0.012 + 0.012 * f, 0)) * f; q.z -= f * (0.150 + 0.045 * ln[cid[i]])
                    q.x += 0.005 * f * math.sin(f * 6 + ph[cid[i]])
                P[i, j] = q
        objs.append(curves_object('hair_top', P, np.tile(np.interp(np.linspace(0, 1, n), [0, 0.15, 0.7, 1], [0.0001, 0.00024, 0.00024, 0.0001]) * fat, (k, 1)), mat))
    else:
        k = int(20000 * dens); n = 9; roots, nor = scalp_roots(body, mw, k, rng); gi = rng.choice(k, 300, replace=False); G = roots[gi]
        cid = np.argmin(((roots[:, None] - G[None]) ** 2).sum(2), 1); jit = rng.normal(size=(300, 3)) * 0.22; clen = 0.8 + 0.45 * rng.random(300)

        def strand(r, nr, c, own):
            top = min(1.0, max(0.0, (r[2] - 1.628) / 0.032)); top = top * top * (3 - 2 * top); front = min(1.0, max(0.0, (-r[1] + 0.01) / 0.07))
            L_ = (0.009 + top * (0.026 + 0.013 * front)) * clen[c] * own
            a = np.array(nr) * (0.35 + 0.75 * top) + top * (np.array([0.30, -0.25 + 0.1 * front, 0.55 + 0.35 * front]) + jit[c]) + (1 - top) * np.array([0, 0.35, -0.75])
            a /= np.linalg.norm(a); bend = top * np.array([0.45, 0.10 + 0.55 * front, -0.35]) + (1 - top) * (-0.3 * np.array(nr))
            t = np.linspace(0, 1, n)[:, None]; return r + a * t * L_ + bend * t ** 2 * L_ * 0.55
        gs = np.array([strand(G[c], nor[gi[c]], c, 1.0) for c in range(300)]); P = np.zeros((k, n, 3)); t = np.linspace(0, 1, n)[:, None]
        for i in range(k):
            top = min(1.0, max(0.0, (roots[i][2] - 1.628) / 0.032)); s = strand(roots[i], nor[i], cid[i], 0.85 + 0.3 * rng.random()); P[i] = s + (gs[cid[i]] - s) * (t ** 1.3) * 0.72 * top
        objs.append(curves_object('hair_top', P, np.tile(np.linspace(0.00036, 0.00016, n) * fat, (k, 1)), mat))
    vl = bpy.context.view_layer; vl.update()
    for o in objs:
        w = o.matrix_world.copy(); o.parent = arm; o.parent_type = 'BONE'; o.parent_bone = 'Head'; vl.update(); o.matrix_world = w
    return objs
