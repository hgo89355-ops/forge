"""Fit our rigged MakeHuman head onto a sculpted 3D head (a GLB, e.g. made from a reference picture),
so a character gets that head's shape and skin colours but keeps OUR eyeballs, eyelids, mouth, teeth,
expression shape keys and skeleton (so it can still laugh, blink, look and turn).

Used by build_human.build_person when a preset has wrap='path/to/head.glb' (or env WRAP_<PRESET>=path).
Steps: (1) find the scan's landmarks (irises, nose tip, lips) from its texture; (2) scale/move the scan so its
eyes and mouth line up with ours; (3) push each of our head-skin vertices onto the scan surface along its normal;
eyelids, inner lips, helpers and joints follow by smooth interpolation, fading out down the neck;
(4) the scan's hair (ponytail, loose strands) that sticks out past our skull is kept as its own piece;
(5) after the body mesh exists, bake() copies the scan's colours onto our UV map.
"""
import math
import numpy as np
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.spatial import cKDTree


def _group(Vb, groups, name):
    idx = []
    for a, b in groups[name]:
        idx += list(range(a, b + 1))
    P = Vb[idx]
    return P.mean(0), P


def load_scan(glb):
    """import the GLB, return (object, V, T, per-vertex colour)."""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=glb)
    obs = [o for o in bpy.data.objects if o not in before and o.type == 'MESH']
    ob = obs[0]
    for o in bpy.data.objects:
        if o not in before and o is not ob:
            o.hide_render = True
    me = ob.data
    bpy.context.view_layer.update()
    me.calc_loop_triangles()
    V = np.array([ob.matrix_world @ v.co for v in me.vertices])
    T = np.array([t.vertices[:] for t in me.loop_triangles])
    mat = me.materials[0]
    imgs = [n.image for n in mat.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image]
    base = [n.image for n in mat.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image
            and any(l.to_socket.name == 'Base Color' for l in n.outputs['Color'].links)]
    img = (base or imgs)[0]
    w, h = img.size
    px = np.array(img.pixels[:], dtype=np.float32).reshape(h, w, -1)[..., :3]
    li = np.array([l.vertex_index for l in me.loops])
    luv = np.array([d.uv[:] for d in me.uv_layers.active.data])
    vuv = np.zeros((len(V), 2)); vuv[li] = luv
    C = px[np.clip((vuv[:, 1] * (h - 1)).astype(int), 0, h - 1), np.clip((vuv[:, 0] * (w - 1)).astype(int), 0, w - 1)]
    # the scan faces -y like our people; drop its parent transforms so we can move it freely
    ob.parent = None
    ob.matrix_world = ob.matrix_world.copy()
    return ob, V, T, C


def landmarks(V, C, iris='blue'):
    lo, hi = V.min(0), V.max(0); mx = (lo[0] + hi[0]) / 2
    front = V[:, 1] < np.percentile(V[:, 1], 30)
    r, g, b = C[:, 0], C[:, 1], C[:, 2]
    isel = front & ((b > r + 0.12) & (b > 0.25) if iris == 'blue' else (r + g + b < 0.25))
    L = V[isel & (V[:, 0] < mx)]; R = V[isel & (V[:, 0] > mx)]
    el, er = L.mean(0), R.mean(0)
    ez = (el[2] + er[2]) / 2; ed = abs(er[0] - el[0])
    mid = front & (np.abs(V[:, 0] - mx) < ed * 0.12)
    nose = V[mid & (V[:, 2] < ez) & (V[:, 2] > ez - ed * 1.1)]
    nt = nose[np.argmin(nose[:, 1])]
    lips = front & (np.abs(V[:, 0] - mx) < ed * 0.5) & (V[:, 2] < nt[2]) & (V[:, 2] > nt[2] - ed) \
        & (r > g + 0.12) & (r > b + 0.12) & (V[:, 1] < nt[1] + ed * 0.45)
    return dict(eye_l=el, eye_r=er, nose=nt, mouth=V[lips].mean(0))


def vertex_normals(Vb, faces):
    N = np.zeros_like(Vb)
    for f in faces:
        q = list(f[0])
        for k in range(len(q)):
            a, b, c = Vb[q[k - 1]], Vb[q[k]], Vb[q[(k + 1) % len(q)]]
            N[q[k]] += np.cross(c - b, a - b)
    n = np.linalg.norm(N, axis=1, keepdims=True)
    return N / np.maximum(n, 1e-12)


def classify(G, C, lm):
    """per-vertex labels from the scan's colours: skin (incl. lips), hair, and 'paint' (brows, lashes, eye area:
    baked onto our skin but not used to shape it)."""
    r, g, b = C[:, 0], C[:, 1], C[:, 2]; mean = C.mean(1)
    el, er = lm['eye_l'], lm['eye_r']; ed = abs(er[0] - el[0])
    skin = (r > 0.62) & (r - g > 0.15) & (G[:, 2] > lm['mouth'][2] - ed * 1.6)
    hair = ~skin & (r - b > 0.08) & (mean < 0.62)
    front = G[:, 1] < lm['nose'][1] + ed * 0.9
    paint = np.zeros(len(G), bool)
    for e in (el, er):
        dx = np.abs(G[:, 0] - e[0]); dz = G[:, 2] - e[2]
        paint |= front & (dx < ed * 0.55) & (dz > -ed * 0.3) & (dz < ed * 0.62)      # eye + brow box
    mx = (el[0] + er[0]) / 2; m = lm['mouth']
    paint |= front & (np.abs(G[:, 0] - mx) < ed * 0.75) & (np.abs(G[:, 2] - m[2]) < ed * 0.4)   # lips/mouth line
    hair &= ~paint
    return skin, hair, paint


def tri_object(name, ob, G2, T, mask, tri_uv):
    """mesh from the scan's triangles selected by mask (same UVs + material)."""
    Tm = T[mask]
    if not len(Tm):
        return None
    used = np.unique(Tm); remap = -np.ones(len(G2), int); remap[used] = np.arange(len(used))
    nm = bpy.data.meshes.new(name)
    nm.from_pydata([tuple(G2[i]) for i in used], [], [tuple(remap[t]) for t in Tm])
    uvl = nm.uv_layers.new(name='UVMap')
    uvl.data.foreach_set('uv', tri_uv[mask].reshape(-1).astype(np.float32))
    for p in nm.polygons:
        p.use_smooth = True
    nm.materials.append(ob.data.materials[0])
    o = bpy.data.objects.new(name, nm)
    bpy.context.collection.objects.link(o)
    return o


def fit(Vb, groups, body_faces, glb, iris='blue', lid_r=1.45, neck_fade=0.05, icp=6):
    """returns (new Vb, per-vertex wrap weight (0..1), info dict)."""
    ob, G, T, C = load_scan(glb)
    lm = landmarks(G, C, iris)
    skin_v, hair_v, paint_v = classify(G, C, lm)
    skin_t = skin_v[T].sum(1) >= 2
    hair_t = hair_v[T].sum(1) >= 2
    bake_t = skin_t | ((skin_v | paint_v)[T].sum(1) >= 2)
    ob.data.calc_loop_triangles()
    uvd = ob.data.uv_layers.active.data
    tri_uv = np.array([[uvd[l].uv[:] for l in lt.loops] for lt in ob.data.loop_triangles])
    # ours
    ecl, Pl = _group(Vb, groups, 'helper-l-eye'); ecr, Pr = _group(Vb, groups, 'helper-r-eye')
    er = np.linalg.norm(Pl - ecl, axis=1).mean()
    ofront = (ecl + ecr) / 2 - np.array([0, er, 0])
    omouth = _group(Vb, groups, 'joint-mouth')[0]
    neck = _group(Vb, groups, 'joint-neck')[0]
    # scan -> our space: per-axis scale from eye spacing (x) and eyes-to-mouth (z)
    gmid = (lm['eye_l'] + lm['eye_r']) / 2
    sx = abs(ecr[0] - ecl[0]) / abs(lm['eye_r'][0] - lm['eye_l'][0])
    sz = ((ecl[2] + ecr[2]) / 2 - omouth[2]) / (gmid[2] - lm['mouth'][2])
    s = np.array([sx, (sx + sz) / 2, sz])
    tr = ofront.copy()
    U = G - gmid
    # refine: per-axis scale + shift so the scan's skin best matches our face (landmarks weighted in)
    Ts_ = T[skin_t]
    fsel = np.where((Vb[:, 1] < ofront[1] + er * 3) & (Vb[:, 2] > omouth[2] - er * 4) & (Vb[:, 2] < ofront[2] + er * 4)
                    & (np.abs(Vb[:, 0] - ofront[0]) < abs(ecr[0] - ecl[0])))[0]
    fsel = np.intersect1d(fsel, np.array(sorted({i for f in body_faces for i in f[0]})))
    fsel = np.array([i for i in fsel if min(np.linalg.norm(Vb[i] - e) for e in (ecl, ecr)) > er * lid_r])
    Lo = np.array([(ecl + ecr) / 2 - np.array([0, er, 0]), omouth]); Lu = np.array([gmid - gmid, lm['mouth'] - gmid])
    for it in range(icp):
        G2 = U * s + tr
        bv = BVHTree.FromPolygons([tuple(v) for v in G2], [tuple(t) for t in Ts_])
        P_, Q_ = [], []
        for i in fsel:
            loc, nrm, idx, dist = bv.find_nearest(Vector(Vb[i]), 0.03)
            if loc is not None:
                P_.append(Vb[i]); Q_.append(U[Ts_[idx][0]] + (np.array(loc) - G2[Ts_[idx][0]]) / s)
        P_ = np.array(list(P_) + [Lo[0]] * 200 + [Lo[1]] * 100); Q_ = np.array(list(Q_) + [Lu[0]] * 200 + [Lu[1]] * 100)
        for a in (0, 2):
            A = np.stack([Q_[:, a], np.ones(len(Q_))], 1)
            (s[a], tr[a]), *_ = np.linalg.lstsq(A, P_[:, a], rcond=None)
        s[1] = (s[0] + s[2]) / 2                       # depth follows width/height (else the face gets squashed)
        tr[1] = np.mean(P_[:, 1] - Q_[:, 1] * s[1])
        print(f'wrap icp {it}: n={len(P_)} scale={s.round(4)}')
    G2 = U * s + tr
    bvh = BVHTree.FromPolygons([tuple(v) for v in G2], [tuple(t) for t in T[skin_t]])
    # which of our vertices are head skin
    bidx = np.array(sorted({i for f in body_faces for i in f[0]}))
    N = vertex_normals(Vb, body_faces)
    t = np.clip((Vb[:, 2] - neck[2]) / neck_fade, 0, 1); t = t * t * (3 - 2 * t)
    eyes = [ecl, ecr]
    resolved = {}
    for i in bidx:
        if t[i] <= 0:
            continue
        p = Vb[i]
        if min(np.linalg.norm(p - e) for e in eyes) < er * lid_r:
            continue                       # eyelids: follow the skin around them
        n = Vector(N[i]); pv = Vector(p)
        best = None
        for d in (n, -n):
            hit = bvh.ray_cast(pv, d, 0.035)
            if hit[0] is not None and hit[1].dot(n) > 0.25:
                dist = (hit[0] - pv).length
                if best is None or dist < best[1]:
                    best = (hit[0], dist)
        if best is None:
            loc, nrm, _, dist = bvh.find_nearest(pv, 0.02)
            if loc is not None and nrm.dot(n) > 0.25:
                best = (loc, dist)
        if best is not None:
            resolved[i] = np.array(best[0]) - p
    ri = np.array(list(resolved.keys())); rd = np.array(list(resolved.values()))
    kd = cKDTree(Vb[ri])
    # light smoothing of the resolved offsets (scan noise), then interpolate everywhere else
    dd, jj = kd.query(Vb[ri], k=6)
    w = 1 / np.maximum(dd, 1e-4); rd_s = (rd[jj] * w[..., None]).sum(1) / w.sum(1)[:, None]
    rd = rd * 0.6 + rd_s * 0.4
    D = np.zeros_like(Vb)
    D[ri] = rd
    others = np.setdiff1d(np.where(t > 0)[0], ri)
    if len(others):
        dd, jj = kd.query(Vb[others], k=12)
        w = 1 / np.maximum(dd, 1e-4) ** 2
        D[others] = (rd[jj] * w[..., None]).sum(1) / w.sum(1)[:, None]
    Vn = Vb + D * t[:, None]
    print('wrap: resolved', len(ri), 'of', int((t[bidx] > 0).sum()), 'head verts; hair tris', int(hair_t.sum()))
    ob.hide_render = True; ob.hide_set(True)
    src = tri_object('scan_bake_src', ob, G2, T, bake_t, tri_uv)
    src.hide_render = True
    return Vn, t, dict(scan=ob, G2=G2, T=T, hair_tris=hair_t, tri_uv=tri_uv, bake_src=src, lm=lm)


def make_hair_piece(name, info):
    """the scan's hair (ponytail, loose strands, hair cap) as its own mesh, with the scan's material."""
    return tri_object(name, info['scan'], info['G2'], info['T'], info['hair_tris'], info['tri_uv'])


def bake(body, info, res=2048):
    """copy the scan's base colour onto our body UVs (selected-to-active bake). Returns the image."""
    scan = info['bake_src']
    sc = bpy.context.scene
    img = bpy.data.images.new(body.name + '_scancol', res, res, alpha=False)
    mat = body.data.materials[0]; nt = mat.node_tree
    tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = img; tn.location = (-900, -600)
    nt.nodes.active = tn
    # bake emission of the scan's base colour (no lighting)
    smat = scan.data.materials[0]; snt = smat.node_tree
    bsdf = [n for n in snt.nodes if n.type == 'BSDF_PRINCIPLED'][0]
    out = [n for n in snt.nodes if n.type == 'OUTPUT_MATERIAL'][0]
    em = snt.nodes.new('ShaderNodeEmission')
    src = bsdf.inputs['Base Color'].links[0].from_socket if bsdf.inputs['Base Color'].links else None
    if src is not None:
        snt.links.new(src, em.inputs['Color'])
    old = out.inputs['Surface'].links[0].from_socket
    snt.links.new(em.outputs['Emission'], out.inputs['Surface'])
    for o in bpy.context.view_layer.objects:
        o.select_set(False)
    hidden = scan.hide_render
    scan.hide_render = False; scan.hide_set(False)
    scan.select_set(True); body.select_set(True)
    bpy.context.view_layer.objects.active = body
    sc.render.engine = 'CYCLES'
    dev = sc.cycles.device; samples = sc.cycles.samples
    sc.cycles.samples = 1
    sc.render.bake.use_selected_to_active = True
    sc.render.bake.cage_extrusion = 0.02
    sc.render.bake.max_ray_distance = 0.08
    sc.render.bake.margin = 8
    bpy.ops.object.bake(type='EMIT')
    sc.cycles.samples = samples
    snt.links.new(old, out.inputs['Surface'])
    scan.hide_render = True
    nt.nodes.remove(tn)
    # fill spots the bake missed (pure black) with the nearest baked colour, so no black patches show
    from scipy import ndimage
    px = np.array(img.pixels[:], dtype=np.float32).reshape(res, res, 4)
    miss = px[..., :3].sum(2) < 0.015
    if miss.any() and (~miss).any():
        _, (iy, ix) = ndimage.distance_transform_edt(miss, return_indices=True)
        px[miss] = px[iy[miss], ix[miss]]
        img.pixels.foreach_set(px.ravel())
    img.pack()
    return img
