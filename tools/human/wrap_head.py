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
import os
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


def our_nose_tip(Vb, groups, body_faces):
    ecs = [_group(Vb, groups, f'helper-{sd}-eye')[0] for sd in 'lr']
    em = (ecs[0] + ecs[1]) / 2
    bset = np.array(sorted({i for f in body_faces for i in f[0]}))
    P = Vb[bset]
    c = bset[(np.abs(P[:, 0] - em[0]) < 0.012) & (P[:, 2] < em[2] - 0.01) & (P[:, 2] > em[2] - 0.09)]
    return Vb[c[np.argmin(Vb[c, 1])]]


def move_features(Vb, groups, body_faces, xf, lm, eye_scale_max=1.3):
    """move OUR eyes, nose and mouth to where the scan has them (a cartoon's eyes sit wider apart, its nose and
    mouth at other heights), so the skin can then be wrapped without tearing. Each feature region moves rigidly
    with a smooth falloff; the eye regions also grow so our eyeballs fill the scan's (bigger) eye sockets."""
    U, s, tr = xf
    gmid = (lm['eye_l'] + lm['eye_r']) / 2
    to_ours = lambda p: (p - gmid) * s + tr
    ecl = _group(Vb, groups, 'helper-l-eye')[0]; ecr = _group(Vb, groups, 'helper-r-eye')[0]
    ed = abs(ecr[0] - ecl[0])
    S_el, S_er = to_ours(lm['eye_l']), to_ours(lm['eye_r'])
    if (S_el[0] < S_er[0]) != (ecl[0] < ecr[0]):          # pair the eyes by side (x), not by name
        S_el, S_er = S_er, S_el
    # the scan's landmark is the iris SURFACE; our eye landmark is the eyeball CENTRE -> keep our depth offset
    er_ = np.linalg.norm(_group(Vb, groups, 'helper-l-eye')[1] - ecl, axis=1).mean()
    S_el[1] += er_; S_er[1] += er_
    eye_s = float(np.clip(abs(S_er[0] - S_el[0]) / ed, 1.0, eye_scale_max))
    nose_o = our_nose_tip(Vb, groups, body_faces); nose_s = to_ours(lm['nose'])
    mouth_o = _group(Vb, groups, 'joint-mouth')[0]; mouth_s = to_ours(lm['mouth'])
    mouth_s[1] = mouth_o[1] + (nose_s[1] - nose_o[1]) * 0.5          # mouth depth: follow the nose half-way
    feats = [(ecl, S_el, 0.42 * ed, eye_s), (ecr, S_er, 0.42 * ed, eye_s),
             (nose_o, nose_s, 0.30 * ed, 1.0), (mouth_o, mouth_s, 0.36 * ed, 1.0)]
    W = []; Dp = []
    for (o, tgt, r, sc_) in feats:
        d = np.linalg.norm(Vb - o, axis=1)
        w = np.clip(1 - (d - r) / r, 0, 1); w = w * w * (3 - 2 * w)          # 1 within r, fades to 0 at 2r
        disp = (tgt - o) + (Vb - o) * (sc_ - 1)
        W.append(w); Dp.append(disp)
    W = np.array(W); Dp = np.array(Dp)
    tot = W.sum(0)
    nrm = np.maximum(tot, 1.0)                                            # overlapping falloffs: average, don't add
    D = (W[..., None] * Dp).sum(0) / nrm[:, None]
    head = Vb[:, 2] > mouth_o[2] - ed * 1.2
    Vn = Vb + D * head[:, None]
    print(f'wrap features: eye scale {eye_s:.2f}, eye move {np.round(S_el - ecl, 4)}, nose {np.round(nose_s - nose_o, 4)},'
          f' mouth {np.round(mouth_s - mouth_o, 4)}')
    return Vn, dict(eye_scale=eye_s)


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
    skin = (r > 0.62) & (r - g > 0.15) & (G[:, 2] > lm['mouth'][2] - ed * 2.1)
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


def fit(Vb, groups, body_faces, glb, iris='blue', lid_r=1.45, neck_fade=0.05, icp=6, mouth_rx=0.62, mouth_rz=0.36, eye_scale_max=float(os.environ.get('WRAP_EYE_MAX', 1.3)), eye_keep=1.3, widen=1.18):
    """returns (new Vb, per-vertex colour weight (0..1: how much of the scan's colour to use), info dict)."""
    ob, G, T, C = load_scan(glb)
    lm = landmarks(G, C, iris)
    skin_v, hair_v, paint_v = classify(G, C, lm)
    skin_t = skin_v[T].sum(1) >= 2
    hair_t = hair_v[T].sum(1) >= 2
    # eye whites + irises are NOT copied onto our skin (our own eyeballs are there; their white showed as pale patches)
    mx_, mn_ = C.max(1), C.min(1)
    eyeball_v = paint_v & (((C.mean(1) > 0.55) & (mx_ - mn_ < 0.16)) | ((C[:, 2] > C[:, 0] + 0.08) & (C[:, 2] > 0.2)))
    scalp_t = hair_t & (G[T].mean(1)[:, 2] > (lm['eye_l'][2] + lm['eye_r'][2]) / 2
                        + abs(lm['eye_r'][0] - lm['eye_l'][0]) * 0.9)      # hair over the skull -> colours our scalp
    if os.environ.get('WRAP_SCALP', '1') == '0':
        scalp_t = scalp_t & False
    bake_t = ((skin_t | ((skin_v | paint_v)[T].sum(1) >= 2)) & ~(eyeball_v[T].sum(1) >= 1)) | scalp_t
    ob.data.calc_loop_triangles()
    uvd = ob.data.uv_layers.active.data
    tri_uv = np.array([[uvd[l].uv[:] for l in lt.loops] for lt in ob.data.loop_triangles])
    # ours
    eye_keep = float(os.environ.get('WRAP_EYE_KEEP', eye_keep))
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
    Vb, feat = move_features(Vb, groups, body_faces, (U, s, tr), lm, eye_scale_max)
    ecl, Pl = _group(Vb, groups, 'helper-l-eye'); ecr, Pr = _group(Vb, groups, 'helper-r-eye')
    er = np.linalg.norm(Pl - ecl, axis=1).mean()
    omouth = _group(Vb, groups, 'joint-mouth')[0]
    bvh = BVHTree.FromPolygons([tuple(v) for v in G2], [tuple(t) for t in T[skin_t]])
    # which of our vertices are head skin
    bidx = np.array(sorted({i for f in body_faces for i in f[0]}))
    N = vertex_normals(Vb, body_faces)
    t = np.clip((Vb[:, 2] - neck[2]) / neck_fade, 0, 1); t = t * t * (3 - 2 * t)
    eyes = [ecl, ecr]
    # mouth zone: keep OUR lips (they carry the talk/laugh shape keys) and just carry them along with the face.
    # The scan's lips are red (not 'skin'), so projecting them pulled our lips apart (teeth showed, chin smeared).
    oed = abs(ecr[0] - ecl[0]); mxo = (ecl[0] + ecr[0]) / 2
    me_ = ((Vb[:, 0] - mxo) / (oed * mouth_rx)) ** 2 + ((Vb[:, 2] - omouth[2]) / (oed * mouth_rz)) ** 2
    mzone = (me_ < 1) & (Vb[:, 1] < omouth[1] + oed * 0.5)
    mfade = np.clip((1.6 - me_) / 0.6, 0, 1) * (Vb[:, 1] < omouth[1] + oed * 0.6)   # 1 inside, 0 beyond 1.6
    resolved = {}
    for i in bidx:
        if t[i] <= 0:
            continue
        p = Vb[i]
        if min(np.linalg.norm(p - e) for e in eyes) < er * eye_keep or mzone[i]:
            continue                       # eyelids / lips: follow the skin around them
        n = Vector(N[i]); pv = Vector(p)
        best = None
        for d in (n, -n):
            hit = bvh.ray_cast(pv, d, float(os.environ.get('WRAP_RAY', 0.06)))
            if hit[0] is not None and hit[1].dot(n) > 0.1:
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
    # the scan has wrinkles/creases on its chin: smooth the offsets there much more (wide neighbourhood, resolved only)
    # ...and around our eye sockets (where our own socket skin meets the scan: a ridge showed under the eyes)
    dE = np.minimum(np.linalg.norm(Vb[ri] - ecl, axis=1), np.linalg.norm(Vb[ri] - ecr, axis=1))
    ring = dE < er * (eye_keep + 1.2)
    if ring.any():
        dd, jj = kd.query(Vb[ri[ring]], k=28)
        w = np.exp(-(dd / (oed * 0.16)) ** 2)
        sm = (rd[jj] * w[..., None]).sum(1) / w.sum(1)[:, None]
        bl = np.clip((er * (eye_keep + 1.2) - dE[ring]) / (er * 1.0), 0, 1)[:, None]   # fade out: a hard edge made a 'goggle' rim
        rd[ring] = rd[ring] * (1 - bl) + sm * bl
    chin = (me_[ri] < 3.2) & (Vb[ri, 2] < omouth[2])
    if chin.any():
        dd, jj = kd.query(Vb[ri[chin]], k=28)
        w = np.exp(-(dd / (oed * 0.18)) ** 2)
        rd[chin] = (rd[jj] * w[..., None]).sum(1) / w.sum(1)[:, None]
    D = np.zeros_like(Vb)
    D[ri] = rd
    others = np.setdiff1d(np.where(t > 0)[0], ri)
    if len(others):
        dd, jj = kd.query(Vb[others], k=24)
        w = np.exp(-(dd / np.maximum(dd[:, :1] * 2.5, oed * 0.08)) ** 2)      # smooth (no steps at the boundary)
        D[others] = (rd[jj] * w[..., None]).sum(1) / w.sum(1)[:, None]
    # smooth the offsets around the mouth/chin (where 'carried along' lips meet projected skin), else a crease shows
    band = np.where((me_ < 3.0) & (t > 0) & (Vb[:, 1] < omouth[1] + oed * 0.35) & (Vb[:, 2] > omouth[2] - oed * 0.75))[0]
    if len(band) and os.environ.get('WRAP_SMOOTH', '0') != '0':
        nb = {}
        for f in body_faces:
            q = list(f[0])
            for k in range(len(q)):
                a_, b_ = q[k], q[(k + 1) % len(q)]
                nb.setdefault(a_, set()).add(b_); nb.setdefault(b_, set()).add(a_)
        lam = np.clip((3.0 - me_[band]) / 1.5, 0, 1) * 0.6
        for _ in range(12):
            avg = np.array([D[list(nb[i])].mean(0) if i in nb else D[i] for i in band])
            D[band] = D[band] * (1 - lam[:, None]) + avg * lam[:, None]
    Vn = Vb + D * t[:, None]
    # optional: fuller/wider lower face (cheeks + jaw), fading out above the eyes and toward the back of the head
    widen = float(os.environ.get('WRAP_WIDEN', widen))
    if widen != 1.0:
        ez_ = (ecl[2] + ecr[2]) / 2
        wz = np.clip((ez_ + oed * 0.35 - Vn[:, 2]) / (oed * 0.8), 0, 1) * np.clip((Vn[:, 2] - (omouth[2] - oed * 1.6)) / (oed * 0.4), 0, 1)
        wy = np.clip(((omouth[1] + oed * 1.6) - Vn[:, 1]) / (oed * 0.8), 0, 1)
        f = 1 + (widen - 1) * wz * wy * t
        Vn[:, 0] = mxo + (Vn[:, 0] - mxo) * f
    # natural, not a Barbie (owner 2026-12-15): a wider, rounder chin/jaw and some soft 'baby fat' on the lower face
    chin_w = float(os.environ.get('WRAP_CHIN', 0.35))
    if chin_w:
        zc = np.clip(((omouth[2] + oed * 0.25) - Vn[:, 2]) / (oed * 0.8), 0, 1); zc = zc * zc * (3 - 2 * zc)
        wy_ = np.clip(((omouth[1] + oed * 1.5) - Vn[:, 1]) / (oed * 0.8), 0, 1)
        Vn[:, 0] = mxo + (Vn[:, 0] - mxo) * (1 + chin_w * zc * wy_ * t)
    fat = float(os.environ.get('WRAP_FAT', 0.003))
    if fat:
        Nn = vertex_normals(Vn, body_faces)
        hc = np.array([mxo, omouth[1] + oed * 1.2, omouth[2] + oed * 0.6])
        sel = (t > 0.5) & (Vn[:, 1] < omouth[1])
        if (((Vn[sel] - hc) * Nn[sel]).sum(1)).mean() < 0:
            Nn = -Nn                                                                     # make them point outward
        de0 = np.minimum(np.linalg.norm(Vn - ecl, axis=1), np.linalg.norm(Vn - ecr, axis=1))
        ezz = (ecl[2] + ecr[2]) / 2
        wf = np.clip((de0 - er * 1.3) / (er * 0.8), 0, 1)                               # not on the lids
        wf *= np.clip(((ezz - oed * 0.1) - Vn[:, 2]) / (oed * 0.9), 0, 1)                # below the eyes (slow fade)
        wf *= np.clip((Vn[:, 2] - (omouth[2] - oed * 1.3)) / (oed * 0.4), 0, 1)          # down to under the chin
        wf *= np.clip(((omouth[1] + oed * 1.6) - Vn[:, 1]) / (oed * 0.6), 0, 1)          # front/sides, not the back
        wf *= 1 - np.exp(-((Vn[:, 0] - mxo) / (oed * 0.2)) ** 2) * (Vn[:, 2] > omouth[2] + oed * 0.15)   # not the nose
        wf *= 1 - 0.7 * mfade                                                            # little on the lips
        # smooth the weight itself (wide kNN) so the padding has no edges/lumps; smooth the normals too
        kq = cKDTree(Vn); dd, jj = kq.query(Vn, k=40)
        g_ = np.exp(-(dd / (oed * 0.25)) ** 2)
        wf = (wf[jj] * g_).sum(1) / g_.sum(1)
        Ns = (Nn[jj] * g_[..., None]).sum(1); Ns /= np.maximum(np.linalg.norm(Ns, axis=1, keepdims=True), 1e-9)
        Vn += Ns * (fat * wf * t)[:, None]
    # soften the face: Taubin smoothing (shrink-free) of the final positions over cheeks, jaw and chin
    # (shrink-free) of the final positions over the cheeks, keeping eyes, lips and nose as they are.
    cs = float(os.environ.get('WRAP_CHEEK_SMOOTH', 1.0))
    if cs > 0:
        de_ = np.minimum(np.linalg.norm(Vn - ecl, axis=1), np.linalg.norm(Vn - ecr, axis=1))
        ez_ = (ecl[2] + ecr[2]) / 2
        wq = np.clip((de_ - er * float(os.environ.get('WRAP_CHEEK_IN', 1.15))) / (er * float(os.environ.get('WRAP_CHEEK_RAMP', 0.55))), 0, 1)
        wq *= (1 - mfade)
        wq *= np.clip((Vb[:, 2] - (omouth[2] - oed * 1.4)) / (oed * 0.3), 0, 1) * np.clip(((ez_ + oed * 0.5) - Vb[:, 2]) / (oed * 0.3), 0, 1)
        wq *= np.clip(((omouth[1] + oed * 1.2) - Vb[:, 1]) / (oed * 0.4), 0, 1)
        wq *= 1 - np.exp(-((Vb[:, 0] - mxo) / (oed * 0.22)) ** 2) * (Vb[:, 2] > omouth[2] + oed * 0.25)
        wq *= t * cs
        idx = np.where(wq > 0.01)[0]
        if len(idx):
            nb = {}
            for f in body_faces:
                q = list(f[0])
                for k in range(len(q)):
                    a_, b_ = q[k], q[(k + 1) % len(q)]
                    nb.setdefault(a_, set()).add(b_); nb.setdefault(b_, set()).add(a_)
            nbl = [np.array(list(nb.get(i, {i}))) for i in idx]
            lw = wq[idx][:, None]
            for it in range(int(os.environ.get('WRAP_CHEEK_IT', 40))):
                for fac in (0.5, -0.53):
                    avg = np.array([Vn[j].mean(0) for j in nbl])
                    Vn[idx] = Vn[idx] + (avg - Vn[idx]) * fac * lw
            print('wrap: cheek smoothing on', len(idx), 'verts')
    print('wrap: resolved', len(ri), 'of', int((t[bidx] > 0).sum()), 'head verts; hair tris', int(hair_t.sum()))
    ob.hide_render = True; ob.hide_set(True)
    src = tri_object('scan_bake_src', ob, G2, T, bake_t, tri_uv)
    src.hide_render = True
    # no scan colour on our lids (its lashes/eye whites sat elsewhere and showed as smudges)
    de = np.minimum(np.linalg.norm(Vb - ecl, axis=1), np.linalg.norm(Vb - ecr, axis=1))
    efade = np.clip((de - er * 1.25) / (er * 0.45), 0, 1)
    # the scan's chin has wrinkle lines painted into its colours: plain skin there
    ce = ((Vb[:, 0] - mxo) / (oed * 0.55)) ** 2 + ((Vb[:, 2] - (omouth[2] - oed * 0.55)) / (oed * 0.38)) ** 2
    efade = efade * np.clip(ce - 0.6, 0, 1)
    colw = t * (1 - mfade)
    return Vn, colw, dict(scan=ob, G2=G2, T=T, hair_tris=hair_t, tri_uv=tri_uv, bake_src=src, lm=lm, feat=feat, eyefade=efade)


def make_hair_piece(name, info):
    """the scan's hair (ponytail, loose strands, hair cap) as its own mesh, with the scan's material."""
    return tri_object(name, info['scan'], info['G2'], info['T'], info['hair_tris'], info['tri_uv'])


def bake(body, info, res=2048):
    """copy the scan's base colour onto our body UVs (selected-to-active bake). Returns the image."""
    scan = info['bake_src']
    sc = bpy.context.scene
    img = bpy.data.images.new(body.name + '_scancol', res, res, alpha=True)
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
    # spots the bake missed (pure black: under the chin, eye sockets...) get alpha 0 = keep OUR skin colour there.
    # Colours are still filled in from the nearest hit so the soft alpha edge has no dark fringe.
    from scipy import ndimage
    px = np.array(img.pixels[:], dtype=np.float32).reshape(res, res, 4)
    miss = px[..., :3].sum(2) < 0.015
    if miss.any() and (~miss).any():
        _, (iy, ix) = ndimage.distance_transform_edt(miss, return_indices=True)
        px[miss] = px[iy[miss], ix[miss]]
        hit = px[~miss][:, :3]; lum = hit.mean(1)
        mid = hit[(lum > np.percentile(lum, 30)) & (lum < np.percentile(lum, 70))]      # plain skin, no lashes/highlights
        srgb = np.median(mid, 0)                     # image buffer is sRGB-encoded; shader defaults are linear
        lin = np.where(srgb <= 0.04045, srgb / 12.92, ((srgb + 0.055) / 1.055) ** 2.4)
        info['skin_rgb'] = tuple(float(x) for x in lin) + (1.0,)
        print('wrap: scan skin (linear)', np.round(lin, 3))
        a = (~ndimage.binary_dilation(miss, iterations=3)).astype(np.float32)
        px[..., 3] = np.clip(ndimage.gaussian_filter(a, res / 512), 0, 1)
        img.pixels.foreach_set(px.ravel())
        hitf = (~miss).astype(np.float32); sg = res / 48
        num = np.stack([ndimage.gaussian_filter(px[..., k] * hitf, sg) for k in range(3)], -1)
        den = ndimage.gaussian_filter(hitf, sg)[..., None]
        avg = np.where(den > 1e-3, num / np.maximum(den, 1e-3), np.array(info['skin_rgb'][:3]) ** (1 / 2.2))
        a2 = np.concatenate([avg, np.ones((res, res, 1), np.float32)], -1).astype(np.float32)
        avgimg = bpy.data.images.new(body.name + '_scanavg', res, res, alpha=False)
        avgimg.pixels.foreach_set(a2.ravel()); avgimg.pack()
        info['avg_img'] = avgimg
    img.pack()
    return img
