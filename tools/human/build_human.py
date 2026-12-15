"""Realistic human builder (Zack-D-Films look) — our own code, reads only CC0 data files.

Data: MakeHuman hm08 base mesh + targets (CC0, from the MPFB2 repo's data folder). We do NOT run the
MPFB add-on: this script parses the .obj / .target.gz files itself and builds everything in bpy.

Usage (inside the bpy venv):
  /home/user/bpyenv/bin/python tools/human/build_human.py --preset teen_boy --out still.png [--res 540x960] [--samples 64]
Or import and call build_person(preset) from a scene script.
"""
import bpy, bmesh, gzip, math, random, sys, os, argparse
from mathutils import Vector, Matrix
import numpy as np
import os as _os, sys as _sys
_sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))

DATA = os.environ.get('MPFB_DATA', '/home/user/mpfb2/src/mpfb/data')
SCALE = 0.1  # obj units are decimetres -> metres


# ---------- parsing ----------
def load_obj():
    V, VT, F = [], [], []
    g = None
    with open(f'{DATA}/3dobjs/base.obj') as fh:
        for line in fh:
            if line.startswith('v '):
                V.append([float(x) for x in line.split()[1:4]])
            elif line.startswith('vt '):
                VT.append([float(x) for x in line.split()[1:3]])
            elif line.startswith('g '):
                g = line.split()[1]
            elif line.startswith('f '):
                vs, ts = [], []
                for tok in line.split()[1:]:
                    a = tok.split('/')
                    vs.append(int(a[0]) - 1)
                    ts.append(int(a[1]) - 1 if len(a) > 1 and a[1] else -1)
                F.append((vs, ts, g))
    return np.array(V, dtype=np.float64), np.array(VT), F


_tcache = {}
def target(path):
    if path not in _tcache:
        idx, d = [], []
        with gzip.open(f'{DATA}/targets/{path}.target.gz', 'rt') as fh:
            for line in fh:
                if line[0] in '#\n':
                    continue
                p = line.split()
                idx.append(int(p[0])); d.append([float(p[1]), float(p[2]), float(p[3])])
        _tcache[path] = (np.array(idx, dtype=np.int64), np.array(d, dtype=np.float64).reshape(-1, 3))
    return _tcache[path]


def apply(V, path, w):
    if abs(w) < 1e-6:
        return
    i, d = target(path)
    V[i] += w * d


def age_parts(age):
    """MakeHuman age slider 0..1 -> weights of baby/child/young/old."""
    if age < 0.1875:
        t = age / 0.1875; return {'baby': 1 - t, 'child': t}
    if age < 0.5:
        t = (age - 0.1875) / 0.3125; return {'child': 1 - t, 'young': t}
    t = (age - 0.5) / 0.5; return {'young': 1 - t, 'old': t}


def years_to_age(y):
    if y < 11: return y / 11 * 0.1875
    if y < 25: return 0.1875 + (y - 11) / 14 * 0.3125
    return 0.5 + (y - 25) / 65 * 0.5


def macro(V, gender=1.0, years=25, muscle=0.5, weight=0.5, race=None):
    race = race or {'caucasian': 1.0}
    G = {'female': 1 - gender, 'male': gender}
    A = age_parts(years_to_age(years))
    M = ({'minmuscle': 1 - muscle * 2, 'averagemuscle': muscle * 2} if muscle < 0.5
         else {'averagemuscle': 2 - muscle * 2, 'maxmuscle': muscle * 2 - 1})
    W = ({'minweight': 1 - weight * 2, 'averageweight': weight * 2} if weight < 0.5
         else {'averageweight': 2 - weight * 2, 'maxweight': weight * 2 - 1})
    for r, rw in race.items():
        for g, gw in G.items():
            for a, aw in A.items():
                apply(V, f'macrodetails/{r}-{g}-{a}', rw * gw * aw)
    for g, gw in G.items():
        for a, aw in A.items():
            for m, mw in M.items():
                for w_, ww in W.items():
                    apply(V, f'macrodetails/universal-{g}-{a}-{m}-{w_}', gw * aw * mw * ww)


def to_blender(V):
    # MakeHuman: y up, +z = front.  Blender: z up, character faces -Y.
    return np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1) * SCALE


# ---------- materials ----------
def node(nt, kind, loc=(0, 0), **kw):
    n = nt.nodes.new(kind); n.location = loc
    for k, v in kw.items():
        n.inputs[k].default_value = v
    return n


def img(path, noncolor=True):
    im = bpy.data.images.load(path, check_existing=True)
    if noncolor:
        im.colorspace_settings.name = 'Non-Color'
    return im


def skin_material(name, tone=(0.80, 0.56, 0.44), seed=0, maps=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = node(nt, 'ShaderNodeOutputMaterial', (900, 0))
    bsdf = node(nt, 'ShaderNodeBsdfPrincipled', (600, 0))
    bsdf.inputs['Subsurface Weight'].default_value = 0.35
    bsdf.inputs['Subsurface Radius'].default_value = (1.0, 0.35, 0.18)
    bsdf.inputs['Subsurface Scale'].default_value = 0.012
    bsdf.inputs['IOR'].default_value = 1.4
    tc = node(nt, 'ShaderNodeTexCoord', (-900, 0))
    uv = node(nt, 'ShaderNodeUVMap', (-900, -300))
    # blotchy colour variation
    n1 = node(nt, 'ShaderNodeTexNoise', (-600, 200), Scale=18.0, Detail=6.0, Roughness=0.6)
    nt.links.new(tc.outputs['Object'], n1.inputs['Vector'])
    ramp = node(nt, 'ShaderNodeValToRGB', (-350, 200))
    r = tuple(c ** 2.2 for c in tone)  # presets are sRGB, shader wants linear
    ly = 0.3 * r[0] + 0.59 * r[1] + 0.11 * r[2]
    r = tuple(0.8 * c + 0.2 * ly for c in r)      # less orange, more like real skin
    ramp.color_ramp.elements[0].color = (r[0] * 0.80, r[1] * 0.68, r[2] * 0.66, 1)
    ramp.color_ramp.elements[1].color = (min(1, r[0] * 1.05), r[1] * 1.02, r[2] * 1.0, 1)
    nt.links.new(n1.outputs['Fac'], ramp.inputs['Fac'])
    col = ramp.outputs['Color']
    # redness masks (lips, cheeks/ears area, eyelids) from MakeHuman CC0 UV masks
    for i, (tex, tint, amt) in enumerate([('mpfb_lips.jpg', (0.42, 0.10, 0.09, 1), 0.85),
                                         ('mpfb_ears.jpg', (0.78, 0.38, 0.32, 1), 0.35),
                                         ('mpfb_eyelids.jpg', (0.62, 0.38, 0.34, 1), 0.3),
                                         ('mpfb_inside-mouth.jpg', (0.22, 0.05, 0.05, 1), 0.85)]):
        t = nt.nodes.new('ShaderNodeTexImage'); t.location = (-600, -200 - 250 * i)
        t.image = img(f'{DATA}/textures/{tex}')
        nt.links.new(uv.outputs['UV'], t.inputs['Vector'])
        mul = node(nt, 'ShaderNodeMath', (-350, -200 - 250 * i)); mul.operation = 'MULTIPLY'
        mul.inputs[1].default_value = amt
        nt.links.new(t.outputs['Color'], mul.inputs[0])
        mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.location = (-100, -200 - 250 * i)
        nt.links.new(mul.outputs[0], mix.inputs['Factor'])
        nt.links.new(col, mix.inputs['A'])
        mix.inputs['B'].default_value = tint
        col = mix.outputs['Result']
    if maps:      # baked face maps: colour zones, wrinkles, shine, pore strength
        def mt(key, loc):
            t_ = nt.nodes.new('ShaderNodeTexImage'); t_.location = loc; t_.image = maps[key]
            t_.interpolation = 'Cubic'
            nt.links.new(uv.outputs['UV'], t_.inputs['Vector']); return t_
        cm = mt('color', (-350, -1300))
        mm = nt.nodes.new('ShaderNodeMix'); mm.data_type = 'RGBA'; mm.blend_type = 'MULTIPLY'; mm.location = (100, -300)
        mm.inputs['Factor'].default_value = 1.0
        nt.links.new(col, mm.inputs['A']); nt.links.new(cm.outputs['Color'], mm.inputs['B'])
        col = mm.outputs['Result']
    nt.links.new(col, bsdf.inputs['Base Color'])
    # roughness variation + pores bump
    n2 = node(nt, 'ShaderNodeTexNoise', (-600, 500), Scale=60.0, Detail=4.0)
    nt.links.new(tc.outputs['Object'], n2.inputs['Vector'])
    rr = node(nt, 'ShaderNodeMapRange', (-350, 500)); rr.inputs['To Min'].default_value = 0.30; rr.inputs['To Max'].default_value = 0.55
    nt.links.new(n2.outputs['Fac'], rr.inputs['Value']); nt.links.new(rr.outputs['Result'], bsdf.inputs['Roughness'])
    if maps:
        rm = mt('rough', (-350, -1550)); nt.links.new(rm.outputs['Color'], bsdf.inputs['Roughness'])
    pores = node(nt, 'ShaderNodeTexVoronoi', (-600, 800), Scale=900.0)
    nt.links.new(tc.outputs['Object'], pores.inputs['Vector'])
    fine = node(nt, 'ShaderNodeTexNoise', (-600, 1050), Scale=300.0, Detail=8.0)
    nt.links.new(tc.outputs['Object'], fine.inputs['Vector'])
    pr = node(nt, 'ShaderNodeMapRange', (-400, 800)); pr.inputs['From Min'].default_value = 0.0
    pr.inputs['From Max'].default_value = 0.22; pr.inputs['To Min'].default_value = 0.0; pr.inputs['To Max'].default_value = 1.0
    nt.links.new(pores.outputs['Distance'], pr.inputs['Value'])   # small dark dots = pores
    fs = node(nt, 'ShaderNodeMath', (-400, 1050)); fs.operation = 'MULTIPLY'; fs.inputs[1].default_value = 0.6
    nt.links.new(fine.outputs['Fac'], fs.inputs[0])
    add0 = node(nt, 'ShaderNodeMath', (-250, 900)); add0.operation = 'ADD'
    nt.links.new(pr.outputs['Result'], add0.inputs[0]); nt.links.new(fs.outputs[0], add0.inputs[1])
    lump = node(nt, 'ShaderNodeTexNoise', (-600, 1300), Scale=45.0, Detail=5.0, Roughness=0.65)
    nt.links.new(tc.outputs['Object'], lump.inputs['Vector'])
    grain = node(nt, 'ShaderNodeTexNoise', (-800, 1300), Scale=220.0, Detail=6.0, Roughness=0.7)
    nt.links.new(tc.outputs['Object'], grain.inputs['Vector'])
    lumpg = node(nt, 'ShaderNodeMath', (-500, 1350)); lumpg.operation = 'ADD'
    nt.links.new(grain.outputs['Fac'], lumpg.inputs[0])
    lm = node(nt, 'ShaderNodeMath', (-400, 1300)); lm.operation = 'MULTIPLY'; lm.inputs[1].default_value = 0.6
    nt.links.new(lump.outputs['Fac'], lumpg.inputs[1]); nt.links.new(lumpg.outputs[0], lm.inputs[0])
    add = node(nt, 'ShaderNodeMath', (-150, 950)); add.operation = 'ADD'
    nt.links.new(add0.outputs[0], add.inputs[0]); nt.links.new(lm.outputs[0], add.inputs[1])
    bump = node(nt, 'ShaderNodeBump', (300, 600), Strength=0.75, Distance=0.0009)
    hgt = add.outputs[0]
    if maps:
        pm = mt('pore', (-350, -1800))
        pmul = node(nt, 'ShaderNodeMath', (0, 1100)); pmul.operation = 'MULTIPLY'
        nt.links.new(hgt, pmul.inputs[0]); nt.links.new(pm.outputs['Color'], pmul.inputs[1])
        hm = mt('height', (-350, -2050))
        hs = node(nt, 'ShaderNodeMath', (0, 1250)); hs.operation = 'MULTIPLY'; hs.inputs[1].default_value = 2.2
        nt.links.new(hm.outputs['Color'], hs.inputs[0])
        ha = node(nt, 'ShaderNodeMath', (150, 1150)); ha.operation = 'ADD'
        nt.links.new(pmul.outputs[0], ha.inputs[0]); nt.links.new(hs.outputs[0], ha.inputs[1])
        hgt = ha.outputs[0]
    nt.links.new(hgt, bump.inputs['Height']); nt.links.new(bump.outputs['Normal'], bsdf.inputs['Normal'])
    bsdf.inputs['Specular IOR Level'].default_value = 0.45
    bsdf.inputs['Coat Weight'].default_value = 0.08
    bsdf.inputs['Coat Roughness'].default_value = 0.3
    nt.links.new(bsdf.outputs['BSDF'], out.inputs['Surface'])
    return m


def eye_material(name, iris=(0.25, 0.14, 0.06)):
    """Sphere in its own local space, front = -Y. Procedural sclera/iris/pupil + glassy coat."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = node(nt, 'ShaderNodeOutputMaterial', (900, 0))
    bsdf = node(nt, 'ShaderNodeBsdfPrincipled', (600, 0))
    bsdf.inputs['Roughness'].default_value = 0.25
    bsdf.inputs['Coat Weight'].default_value = 1.0
    bsdf.inputs['Coat Roughness'].default_value = 0.0
    bsdf.inputs['Subsurface Weight'].default_value = 0.1
    tc = node(nt, 'ShaderNodeTexCoord', (-1000, 0))
    sep = node(nt, 'ShaderNodeSeparateXYZ', (-800, 0))
    nt.links.new(tc.outputs['Object'], sep.inputs['Vector'])
    # radial distance from the front axis, in units of radius (object coords are normalized: radius 1)
    sx = node(nt, 'ShaderNodeMath', (-600, 100)); sx.operation = 'MULTIPLY'
    nt.links.new(sep.outputs['X'], sx.inputs[0]); nt.links.new(sep.outputs['X'], sx.inputs[1])
    sz = node(nt, 'ShaderNodeMath', (-600, -100)); sz.operation = 'MULTIPLY'
    nt.links.new(sep.outputs['Z'], sz.inputs[0]); nt.links.new(sep.outputs['Z'], sz.inputs[1])
    s = node(nt, 'ShaderNodeMath', (-450, 0)); s.operation = 'ADD'
    nt.links.new(sx.outputs[0], s.inputs[0]); nt.links.new(sz.outputs[0], s.inputs[1])
    rad = node(nt, 'ShaderNodeMath', (-300, 0)); rad.operation = 'SQRT'
    nt.links.new(s.outputs[0], rad.inputs[0])
    # back half stays white: add (Y>0) * 2
    gt = node(nt, 'ShaderNodeMath', (-450, -250)); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = 0.0
    nt.links.new(sep.outputs['Y'], gt.inputs[0])
    gt2 = node(nt, 'ShaderNodeMath', (-300, -250)); gt2.operation = 'MULTIPLY'; gt2.inputs[1].default_value = 2.0
    nt.links.new(gt.outputs[0], gt2.inputs[0])
    r2 = node(nt, 'ShaderNodeMath', (-150, 0)); r2.operation = 'ADD'
    nt.links.new(rad.outputs[0], r2.inputs[0]); nt.links.new(gt2.outputs[0], r2.inputs[1])
    # iris fibres
    ang = node(nt, 'ShaderNodeMath', (-450, 300)); ang.operation = 'ARCTAN2'
    nt.links.new(sep.outputs['Z'], ang.inputs[0]); nt.links.new(sep.outputs['X'], ang.inputs[1])
    angm = node(nt, 'ShaderNodeMath', (-380, 380)); angm.operation = 'MULTIPLY'; angm.inputs[1].default_value = 9.0
    nt.links.new(ang.outputs[0], angm.inputs[0])
    cmb = node(nt, 'ShaderNodeCombineXYZ', (-300, 300))
    nt.links.new(angm.outputs[0], cmb.inputs['X']); nt.links.new(rad.outputs[0], cmb.inputs['Y'])
    fib = node(nt, 'ShaderNodeTexNoise', (-150, 300), Scale=5.0, Detail=10.0, Roughness=0.7)
    nt.links.new(cmb.outputs['Vector'], fib.inputs['Vector'])
    ramp = node(nt, 'ShaderNodeValToRGB', (50, 0))
    cr = ramp.color_ramp; cr.interpolation = 'EASE'
    e = cr.elements
    e[0].position = 0.0; e[0].color = (0.005, 0.005, 0.005, 1)          # pupil
    e[1].position = 1.0; e[1].color = (0.92, 0.88, 0.84, 1)            # sclera
    il = [c_ ** 2.2 for c_ in iris]; gy = sum(il) / 3
    il = [0.45 * c_ + 0.55 * gy for c_ in il]                       # real irises are less saturated
    amber = (0.20, 0.11, 0.035)
    e[1].color = (0.56, 0.49, 0.46, 1)
    for pos, c in [(0.175, (0.004, 0.004, 0.004, 1)), (0.21, (*[0.5 * a + 0.5 * b for a, b in zip(il, amber)], 1)),
                   (0.30, (*[c_ * 1.5 for c_ in il], 1)), (0.42, (*[c_ * 1.1 for c_ in il], 1)),
                   (0.475, (*[c_ * 0.35 for c_ in il], 1)), (0.505, (0.03, 0.03, 0.03, 1)), (0.55, (0.55, 0.46, 0.43, 1)),
                   (0.80, (0.56, 0.49, 0.46, 1))]:
        el = cr.elements.new(pos); el.color = c
    nt.links.new(r2.outputs[0], ramp.inputs['Fac'])
    mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.location = (350, 0)
    mix.blend_type = 'OVERLAY'; mix.inputs['Factor'].default_value = 0.7
    nt.links.new(ramp.outputs['Color'], mix.inputs['A']); nt.links.new(fib.outputs['Color'], mix.inputs['B'])
    # pinker, veiny corners of the white
    ax = node(nt, 'ShaderNodeMath', (-450, -450)); ax.operation = 'ABSOLUTE'
    nt.links.new(sep.outputs['X'], ax.inputs[0])
    axr = node(nt, 'ShaderNodeMapRange', (-300, -450)); axr.inputs['From Min'].default_value = 0.45; axr.inputs['From Max'].default_value = 0.95
    nt.links.new(ax.outputs[0], axr.inputs['Value'])
    vein = node(nt, 'ShaderNodeTexNoise', (-300, -650), Scale=14.0, Detail=12.0, Roughness=0.75)
    nt.links.new(tc.outputs['Object'], vein.inputs['Vector'])
    vr = node(nt, 'ShaderNodeMapRange', (-150, -650)); vr.inputs['From Min'].default_value = 0.55; vr.inputs['From Max'].default_value = 0.75
    nt.links.new(vein.outputs['Fac'], vr.inputs['Value'])
    vm_ = node(nt, 'ShaderNodeMath', (0, -550)); vm_.operation = 'MULTIPLY'
    nt.links.new(vr.outputs['Result'], vm_.inputs[0]); nt.links.new(axr.outputs['Result'], vm_.inputs[1])
    pk = node(nt, 'ShaderNodeMath', (0, -400)); pk.operation = 'MULTIPLY'; pk.inputs[1].default_value = 0.55
    nt.links.new(axr.outputs['Result'], pk.inputs[0])
    pkt = node(nt, 'ShaderNodeMath', (100, -450)); pkt.operation = 'ADD'
    nt.links.new(pk.outputs[0], pkt.inputs[0]); nt.links.new(vm_.outputs[0], pkt.inputs[1])
    pmix = nt.nodes.new('ShaderNodeMix'); pmix.data_type = 'RGBA'; pmix.location = (480, -200)
    nt.links.new(pkt.outputs[0], pmix.inputs['Factor']); nt.links.new(mix.outputs['Result'], pmix.inputs['A'])
    pmix.inputs['B'].default_value = (0.62, 0.30, 0.28, 1)
    nt.links.new(pmix.outputs['Result'], bsdf.inputs['Base Color'])
    nt.links.new(bsdf.outputs['BSDF'], out.inputs['Surface'])
    return m


def simple_mat(name, color, rough=0.5, sss=0.0, sheen=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Subsurface Weight'].default_value = sss
    b.inputs['Sheen Weight'].default_value = sheen
    return m


def fabric_mat(name, color):
    m = simple_mat(name, color, rough=0.85, sheen=0.6)
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = node(nt, 'ShaderNodeTexCoord', (-800, -300))
    w = node(nt, 'ShaderNodeTexWave', (-500, -300), Scale=900.0, Distortion=1.5)
    nt.links.new(tc.outputs['Object'], w.inputs['Vector'])
    bump = node(nt, 'ShaderNodeBump', (-200, -300), Strength=0.25, Distance=0.0005)
    nt.links.new(w.outputs['Fac'], bump.inputs['Height']); nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    return m


def hair_mat(name, melanin=0.85, red=0.15, rough=0.45):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = node(nt, 'ShaderNodeOutputMaterial', (400, 0))
    h = nt.nodes.new('ShaderNodeBsdfHairPrincipled'); h.location = (100, 0)
    h.parametrization = 'MELANIN'
    h.inputs['Melanin'].default_value = melanin
    h.inputs['Melanin Redness'].default_value = red
    h.inputs['Roughness'].default_value = rough
    h.inputs['Random Roughness'].default_value = 0.3
    h.inputs['Random Color'].default_value = 0.25
    nt.links.new(h.outputs['BSDF'], out.inputs['Surface'])
    return m


# ---------- geometry helpers ----------
def mesh_from(name, Vb, faces, uvs=None, smooth=True):
    used = sorted({i for f in faces for i in f[0]})
    remap = {o: n for n, o in enumerate(used)}
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(Vb[i]) for i in used], [], [[remap[i] for i in f[0]] for f in faces])
    if uvs is not None:
        uvl = me.uv_layers.new(name='UVMap')
        k = 0
        for f in faces:
            for t in f[1]:
                uvl.data[k].uv = uvs[t] if t >= 0 else (0, 0)
                k += 1
    for p in me.polygons:
        p.use_smooth = smooth
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    return ob, remap


def group_center(Vb, groups, name):
    idx = []
    for a, b in groups[name]:
        idx += list(range(a, b + 1))
    P = Vb[idx]
    c = P.mean(0)
    return c, P


def sample_surface(P, tris, n, rng):
    a, b, c = P[tris[:, 0]], P[tris[:, 1]], P[tris[:, 2]]
    cr = np.cross(b - a, c - a)
    area = np.linalg.norm(cr, axis=1)
    nrm = cr / np.maximum(area[:, None], 1e-12)
    pick = rng.choice(len(tris), n, p=area / area.sum())
    u, v = rng.random(n), rng.random(n)
    flip = u + v > 1; u[flip], v[flip] = 1 - u[flip], 1 - v[flip]
    pts = a[pick] + (b[pick] - a[pick]) * u[:, None] + (c[pick] - a[pick]) * v[:, None]
    return pts, nrm[pick]


def curves_object(name, strands, radius_root, radius_tip, mat):
    """strands: list of (k,3) arrays (same k)."""
    k = len(strands[0])
    cv = bpy.data.hair_curves.new(name)
    cv.add_curves([k] * len(strands))
    pos = np.concatenate(strands).astype(np.float32)
    cv.attributes['position'].data.foreach_set('vector', pos.ravel())
    rad = np.tile(np.linspace(radius_root, radius_tip, k).astype(np.float32), len(strands))
    if 'radius' not in cv.attributes:
        cv.attributes.new('radius', 'FLOAT', 'POINT')
    cv.attributes['radius'].data.foreach_set('value', rad)
    cv.materials.append(mat)
    ob = bpy.data.objects.new(name, cv)
    bpy.context.collection.objects.link(ob)
    return ob


EXPRESSION_UNITS = ['mouth-corner-puller', 'mouth-open', 'mouth-elevation', 'mouth-depression', 'mouth-pursing',
                    'mouth-retraction', 'mouth-upward-retraction', 'eye-left-slit', 'eye-right-slit',
                    'eye-left-closure', 'eye-right-closure', 'eye-left-opened-up', 'eye-right-opened-up',
                    'eyebrows-left-up', 'eyebrows-right-up', 'eyebrows-left-down', 'eyebrows-right-down',
                    'eyebrows-left-inner-up', 'eyebrows-right-inner-up', 'nose-left-elevation', 'nose-right-elevation']

EXPRESSIONS = {
    'neutral': {},
    # smile/laugh from the CC0 muscle units (natural on the wrapped head); 'grin' = our optional sculpted extra
    'laugh': {'mouth-corner-puller': 1.1, 'mouth-upward-retraction': 0.55, 'mouth-open': 0.3, 'eye-left-slit': 0.5, 'eye-right-slit': 0.5, 'eyebrows-left-up': 0.2, 'eyebrows-right-up': 0.2},
    'smile': {'mouth-corner-puller': 1.0, 'eye-left-slit': 0.3, 'eye-right-slit': 0.3},
    'shock': {'mouth-open': 0.7, 'eye-left-opened-up': 0.8, 'eye-right-opened-up': 0.8, 'eyebrows-left-up': 0.9,
              'eyebrows-right-up': 0.9},
    'sad': {'mouth-depression': 0.6, 'eyebrows-left-inner-up': 0.8, 'eyebrows-right-inner-up': 0.8},
    'embarrassed': {'mouth-corner-puller': 0.35, 'mouth-pursing': 0.3, 'eyebrows-left-inner-up': 0.6,
                    'eyebrows-right-inner-up': 0.6, 'eye-left-slit': 0.3, 'eye-right-slit': 0.3},
}


if os.environ.get('EXPR_EXTRA'):       # quick experiments: EXPR_EXTRA='{"l1": {"mouth-open": 0.3}}' then --shots face:l1
    import json as _je
    EXPRESSIONS.update(_je.loads(os.environ['EXPR_EXTRA']))


def set_expression(root, expr, frame=None, amount=1.0):
    body = [c for c in root.children_recursive if c.name.endswith('_body')][0]
    keys = body.data.shape_keys.key_blocks
    want = EXPRESSIONS[expr]
    for kb in keys[1:]:
        kb.value = want.get(kb.name, 0.0) * amount
        if frame is not None:
            kb.keyframe_insert('value', frame=frame)


# ---------- presets ----------
PRESETS = {
    'teen_boy':  dict(gender=1.0, years=15, muscle=0.5, weight=0.45, tone=(0.90, 0.62, 0.47), hair='short_messy',
                      hair_mel=0.8, hair_red=0.22, iris=(0.20, 0.12, 0.05), shirt=(0.10, 0.26, 0.16)),
    'teen_girl': dict(gender=0.0, years=15, muscle=0.5, weight=0.45, tone=(0.89, 0.61, 0.48), hair='ponytail',
                      hair_mel=0.72, hair_red=0.28, iris=(0.10, 0.30, 0.62), shirt=(0.85, 0.80, 0.72),
                      face={'head/head-oval': 0.4, 'mouth/mouth-upperlip-volume-incr': 0.4, 'chin/chin-width-decr': 0.3}),
    'teacher':   dict(gender=1.0, years=48, muscle=0.5, weight=0.7, tone=(0.86, 0.56, 0.42), hair='balding', long_sleeves=True,
                      pants=(0.25, 0.22, 0.18), shoes=(0.12, 0.08, 0.05),
                      hair_mel=0.5, hair_red=0.03, iris=(0.14, 0.32, 0.60), shirt=(0.62, 0.66, 0.70)),
    'girl2':     dict(gender=0.0, years=15, muscle=0.5, weight=0.55, tone=(0.70, 0.50, 0.38), hair='ponytail',
                      hair_mel=0.97, hair_red=0.1, iris=(0.24, 0.13, 0.05), shirt=(0.55, 0.20, 0.35),
                      face={'head/head-round': 0.4}),
    'boy2':      dict(gender=1.0, years=15, muscle=0.4, weight=0.4, tone=(0.91, 0.65, 0.50), hair='short_messy',
                      hair_mel=0.35, hair_red=0.25, iris=(0.12, 0.34, 0.55), shirt=(0.20, 0.20, 0.24)),
    'jake':      dict(gender=1.0, years=15, muscle=0.6, weight=0.5, tone=(0.62, 0.40, 0.28), hair='short_messy',
                      hair_mel=1.0, iris=(0.26, 0.14, 0.05), shirt=(0.75, 0.15, 0.12)),
}


def build_person(preset='teen_boy', seed=1, big_head=1.02, location=(0, 0, 0), name=None, hair_scale=1.0):
    P = PRESETS[preset]; rng = np.random.default_rng(seed)
    name = name or preset
    V, VT, F = load_obj()
    macro(V, P['gender'], P['years'], P['muscle'], P['weight'])
    # no 'mouse' look (owner 2026-12-15): the old big eyes + forward nose/upper lip + small chin read as a snout.
    # Now: normal-size eyes a bit closer, mouth and nose pulled back, short upper lip, a real chin, slimmer cheeks.
    face = {'eyes/l-eye-scale-incr': 0.35, 'eyes/r-eye-scale-incr': 0.35,
            'eyes/l-eye-trans-in': 0.35, 'eyes/r-eye-trans-in': 0.35,
            'eyes/l-eye-height2-incr': 0.3, 'eyes/r-eye-height2-incr': 0.3,
            'nose/nose-trans-backward': 0.2,
            'mouth/mouth-scale-depth-decr': 0.6, 'mouth/mouth-trans-backward': 0.4, 'mouth/mouth-trans-up': 0.5,
            'mouth/mouth-upperlip-height-decr': 0.5, 'mouth/mouth-scale-horiz-incr': 0.2,
            'chin/chin-prominent-incr': 0.7, 'chin/chin-height-incr': 0.2,
            'forehead/forehead-trans-forward': 0.4,
            'head/head-fat-decr': 0.4, 'head/head-scale-horiz-decr': 0.15,
            'cheek/l-cheek-volume-decr': 0.4, 'cheek/r-cheek-volume-decr': 0.4,
            'cheek/l-cheek-bones-incr': 0.3, 'cheek/r-cheek-bones-incr': 0.3,
            'mouth/mouth-upperlip-volume-incr': 0.2, 'mouth/mouth-lowerlip-volume-incr': 0.4}
    if P['gender'] < 0.5:      # teens in loose tops: no anatomy showing through the cloth
        face.update({'breast/nipple-point-decr': 1.0, 'breast/nipple-size-decr': 1.0, 'breast/breast-point-decr': 0.6})
    face.update(P.get('face', {}))
    if os.environ.get('WRAP_' + preset.upper(), P.get('wrap')):
        # wrapped (cartoon) heads: round, full face (owner 2026-12-15: "her face is too narrow")
        face.update({'head/head-fat-decr': 0, 'head/head-scale-horiz-decr': 0, 'cheek/l-cheek-volume-decr': 0,
                     'cheek/r-cheek-volume-decr': 0, 'chin/chin-width-decr': 0, 'head/head-oval': 0,
                     'cheek/l-cheek-volume-incr': 0.4, 'cheek/r-cheek-volume-incr': 0.4, 'head/head-round': 0.4})
    if os.environ.get('FACE_TRY'):          # quick experiments: FACE_TRY='{"chin/chin-prominent-incr": 0.5}'
        import json as _j
        face.update(_j.loads(os.environ['FACE_TRY']))
    big_head = float(os.environ.get('BIG_HEAD', big_head))
    for tp, tw in face.items():
        apply(V, tp, tw)
    Vb = to_blender(V)
    import json
    groups = json.load(open(f'{DATA}/mesh_metadata/basemesh_vertex_groups.json'))
    # caricature: slightly bigger head (Zack's characters have big heads + eyes)
    neck_c, _ = group_center(Vb, groups, 'joint-neck')
    headc, _ = group_center(Vb, groups, 'joint-head')
    z0 = neck_c[2]
    t = np.clip((Vb[:, 2] - z0) / 0.06, 0, 1)
    t = t * t * (3 - 2 * t)
    s_head = 1 + (big_head - 1) * t
    piv = np.array([headc[0], headc[1], z0])
    Vb = piv + (Vb - piv) * s_head[:, None]
    # caricature: bigger eyes (Zack's faces have big, glassy eyes) - grow each eye region around its centre
    for side in 'lr':
        ec, epts = group_center(Vb, groups, f'helper-{side}-eye')
        er = np.linalg.norm(epts - ec, axis=1).mean()
        d = np.linalg.norm(Vb - ec, axis=1)
        w_ = np.clip(1 - (d - er * 1.2) / (er * 1.6), 0, 1); w_ = w_ * w_ * (3 - 2 * w_)
        f_ = 1 + (float(os.environ.get('EYE_GROW', P.get('eye_grow', 1.0))) - 1) * w_
        Vb = ec + (Vb - ec) * f_[:, None]
        s_head = s_head * f_

    if P['gender'] < 0.5:
        # girls: soften the chest of the (hidden) body itself so the top drapes smoothly - no points show through
        pz_ = group_center(Vb, groups, 'joint-pelvis')[0][2]; sz2 = group_center(Vb, groups, 'joint-l-clavicle')[0][2]
        R_ = np.where((Vb[:, 2] > pz_ + 0.06) & (Vb[:, 2] < sz2 - 0.03) & (np.abs(Vb[:, 0]) < 0.2)
                      & (Vb[:, 1] < neck_c[1] - 0.02))[0]
        if len(R_):
            Q_ = Vb[R_]
            dd = (Q_[:, None, 0] - Q_[None, :, 0]) ** 2 + (Q_[:, None, 2] - Q_[None, :, 2]) ** 2
            Wq = np.exp(-dd / (2 * 0.04 ** 2))
            yq = (Wq @ Q_[:, 1]) / Wq.sum(1)
            eq = np.clip((Q_[:, 2] - pz_ - 0.06) / 0.05, 0, 1) * np.clip((sz2 - 0.03 - Q_[:, 2]) / 0.05, 0, 1) \
                 * np.clip((0.2 - np.abs(Q_[:, 0])) / 0.05, 0, 1) * np.clip((neck_c[1] - 0.02 - Q_[:, 1]) / 0.03, 0, 1)
            Vb[R_, 1] = Q_[:, 1] + (yq - Q_[:, 1]) * eq
    body_faces = [f for f in F if f[2] == 'body']
    # sculpted head from a 3D scan (e.g. made from a reference picture): take its shape + colours, keep our rig
    wrapglb = os.environ.get('WRAP_' + preset.upper(), P.get('wrap'))
    WX = None
    if wrapglb:
        import wrap_head as WH
        Vb, wrapw, WX = WH.fit(Vb, groups, body_faces, wrapglb, iris=P.get('wrap_iris', 'blue'))
    body, bremap = mesh_from(name + '_body', Vb, body_faces, VT)
    # facial expression units (CC0 targets) as shape keys, so scenes can animate laughs/looks
    race = 'caucasian'
    body.shape_key_add(name='Basis')
    bidx_arr = np.array(sorted(bremap.keys()))
    scale_v = np.array([s[i] for i in bidx_arr]) if False else None
    for unit in EXPRESSION_UNITS:
        ti, td = target(f'expression/units/{race}/{unit}')
        sk = body.shape_key_add(name=unit, from_mix=False)
        co = np.empty(len(bremap) * 3); sk.data.foreach_get('co', co); co = co.reshape(-1, 3)
        for i, d in zip(ti, td):
            j = bremap.get(int(i))
            if j is not None:
                db = np.array([d[0], -d[2], d[1]]) * SCALE * s_head[int(i)]
                co[j] += db
        sk.data.foreach_set('co', co.ravel())
    add_grin_key(body, float(os.environ.get('GRIN_AMT', 1.0)))
    # relaxed upper lids at rest (Zack-style faces never stare): fold a bit of the lid-closure shape into every key
    rest_lid = float(os.environ.get('REST_LID', P.get('rest_lid', 0.3 if WX else 0.0)))
    if rest_lid:
        kb_ = body.data.shape_keys.key_blocks
        n_ = len(kb_['Basis'].data)
        base_ = np.empty(n_ * 3); kb_['Basis'].data.foreach_get('co', base_)
        add_ = np.zeros(n_ * 3)
        for side in ('left', 'right'):
            c_ = np.empty(n_ * 3); kb_[f'eye-{side}-closure'].data.foreach_get('co', c_)
            add_ += (c_ - base_) * rest_lid
        for kb in kb_:
            c_ = np.empty(n_ * 3); kb.data.foreach_get('co', c_); kb.data.foreach_set('co', c_ + add_)
        body.data.update()
    maps = None
    if P.get('detail', True) and not WX:
        import face_maps as FM
        ecs = [group_center(Vb, groups, f'helper-{sd}-eye')[0] for sd in 'lr']
        em_ = (ecs[0] + ecs[1]) / 2
        cand = np.where((np.abs(Vb[:, 0] - em_[0]) < 0.012) & (Vb[:, 2] < em_[2] - 0.01) & (Vb[:, 2] > em_[2] - 0.09))[0]
        cand = [i for i in cand if i < len(Vb) and any(True for _ in [0])]
        bset = {i for f in body_faces for i in f[0]}
        cand = [i for i in cand if i in bset]
        ntip = Vb[min(cand, key=lambda i: Vb[i, 1])]
        lm = dict(eye_l=ecs[0], eye_r=ecs[1], nose_tip=ntip, mouth=group_center(Vb, groups, 'joint-mouth')[0],
                  neck_z=neck_c[2])
        age = P.get('age_look', float(np.clip((P['years'] - 18) / 45, 0, 1)))
        beard = P.get('beard', 0.8 if (P['gender'] > 0.5 and P['years'] > 25) else (0.12 if P['gender'] > 0.5 else 0.0))
        res_ = P.get('map_res', 2048)
        Mx = FM.bake(Vb, body_faces, VT, lm, age=age, male=P['gender'], beard=beard, res=res_, seed=seed)
        maps = {}
        for key in ('color', 'height', 'rough', 'pore'):
            arr = Mx[key]
            if arr.ndim == 2:
                arr = np.repeat(arr[..., None], 3, axis=2)
            rgba = np.concatenate([arr, np.ones(arr.shape[:2] + (1,), np.float32)], axis=2)
            im_ = bpy.data.images.new(f'{name}_{key}', res_, res_, alpha=False, float_buffer=True)
            im_.colorspace_settings.name = 'Non-Color'
            im_.pixels.foreach_set(rgba.astype(np.float32).ravel())
            im_.pack()
            maps[key] = im_
    body.data.materials.append(skin_material(name + '_skin', P['tone'], seed, maps))
    if WX:
        sub0 = body.modifiers.new('sub', 'SUBSURF'); sub0.levels = 1
        scimg = WH.bake(body, WX)
        body.modifiers.remove(sub0)
        used_ = sorted(bremap.keys()); wv = np.zeros(len(used_), np.float32)
        for o, nidx in bremap.items():
            wv[nidx] = float(np.clip((wrapw[o] - 0.2) / 0.6, 0, 1))
        body.data.attributes.new('wrapw', 'FLOAT', 'POINT').data.foreach_set('value', wv)
        ev = np.ones(len(used_), np.float32)
        for o, nidx in bremap.items():
            ev[nidx] = float(WX['eyefade'][o])
        body.data.attributes.new('wrape', 'FLOAT', 'POINT').data.foreach_set('value', ev)
        nt_ = body.data.materials[0].node_tree; bs_ = nt_.nodes['Principled BSDF']
        src_ = bs_.inputs['Base Color'].links[0].from_socket
        ti_ = nt_.nodes.new('ShaderNodeTexImage'); ti_.image = scimg; ti_.location = (-200, 1100)
        aw_ = nt_.nodes.new('ShaderNodeAttribute'); aw_.attribute_name = 'wrapw'; aw_.location = (-200, 1300)
        mw_ = nt_.nodes.new('ShaderNodeMix'); mw_.data_type = 'RGBA'; mw_.location = (300, 1100)
        # scan colour where the bake hit (alpha) and away from the lids (wrape); the scan's average skin elsewhere;
        # our own procedural skin only where wrapw fades (lips/mouth zone, neck)
        ae_ = nt_.nodes.new('ShaderNodeAttribute'); ae_.attribute_name = 'wrape'; ae_.location = (-200, 1500)
        ma_ = nt_.nodes.new('ShaderNodeMath'); ma_.operation = 'MULTIPLY'; ma_.location = (100, 1500)
        nt_.links.new(ae_.outputs['Fac'], ma_.inputs[0]); nt_.links.new(ti_.outputs['Alpha'], ma_.inputs[1])
        mf_ = nt_.nodes.new('ShaderNodeMix'); mf_.data_type = 'RGBA'; mf_.location = (100, 1100)
        mf_.inputs['A'].default_value = WX.get('skin_rgb', (0.8, 0.6, 0.5, 1))
        if WX.get('avg_img') is not None:          # local average of the scan's skin (smooth, no seams)
            tav_ = nt_.nodes.new('ShaderNodeTexImage'); tav_.image = WX['avg_img']; tav_.location = (-200, 900)
            nt_.links.new(tav_.outputs['Color'], mf_.inputs['A'])
        nt_.links.new(ma_.outputs[0], mf_.inputs['Factor']); nt_.links.new(ti_.outputs['Color'], mf_.inputs['B'])
        nt_.links.new(aw_.outputs['Fac'], mw_.inputs['Factor']); nt_.links.new(src_, mw_.inputs['A'])
        nt_.links.new(mf_.outputs['Result'], mw_.inputs['B']); nt_.links.new(mw_.outputs['Result'], bs_.inputs['Base Color'])
        WH.make_hair_piece(name + '_scanhair', WX)
    sub = body.modifiers.new('sub', 'SUBSURF'); sub.levels = 1; sub.render_levels = 2

    # eyes: fit spheres to the helper eye geometry
    eyes = []
    for side in 'lr':
        c, pts = group_center(Vb, groups, f'helper-{side}-eye')
        r = np.linalg.norm(pts - c, axis=1).mean()
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=1.0, location=tuple(c))
        e = bpy.context.active_object; e.name = f'{name}_eye_{side}'
        e.scale = (r * 1.0,) * 3
        bpy.ops.object.shade_smooth()
        e.data.materials.append(eye_material(f'{name}_eyemat_{side}', P['iris']))
        eyes.append(e)
    eye_r = r
    # eyelashes (helper planes) dark
    lash = [f for f in F if f[2] and 'eyelashes' in f[2]]
    # upper lashes only: the lower row read as heavy eyeliner in close-ups
    ez = np.mean([e.location[2] for e in eyes])
    lash = [f for f in lash if Vb[list(f[0])][:, 2].mean() > ez]
    if lash:
        lo, _ = mesh_from(name + '_lashes', Vb, lash)
        lmat = simple_mat(name + '_lashmat', (0.03, 0.02, 0.015), 0.6)
        lmat.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = 0.45 if P['gender'] < 0.5 else 0.3
        lo.data.materials.append(lmat)
    # teeth: a row of rounded teeth along each helper arc (the helper itself is a crude slab)
    tmat = simple_mat(name + '_teethmat', (0.86, 0.84, 0.78), 0.25, sss=0.15)   # clean white (cartoon teeth)
    lower_teeth = []
    for gname, down in (('helper-upper-teeth', 1), ('helper-lower-teeth', -1)):
        _, tp = group_center(Vb, groups, gname)
        x = tp[:, 0]
        cy = np.polyfit(x, tp[:, 1], 2); cz = np.polyfit(x, tp[:, 2], 1)
        xs = np.linspace(x.min() * 0.92, x.max() * 0.92, 10)
        for k, xx in enumerate(xs):
            front = 1 - abs(k - 4.5) / 4.5
            w = (xs[1] - xs[0]) * 1.04                  # touching: a neat row, no dark gaps
            hh = (0.0105 if down > 0 else 0.0085) * big_head * (0.75 + 0.25 * front)
            hh *= 0.93 + 0.12 * rng.random()
            loc = (xx, np.polyval(cy, xx) + 0.0002, np.polyval(cz, xx) - down * hh * 0.1 - (0.0018 if down > 0 else 0))
            bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
            tooth = bpy.context.active_object; tooth.name = f'{name}_tooth_{gname[7]}{k}'
            tooth.scale = (w, w * 0.7, hh)
            slope = 2 * cy[0] * xx + cy[1]
            tooth.rotation_euler = (0, 0, math.atan(slope))
            bv = tooth.modifiers.new('bev', 'BEVEL'); bv.width = w * 0.2; bv.segments = 4
            tooth.modifiers.new('sub', 'SUBSURF').levels = 2
            tooth.data.materials.append(tmat)
            bpy.ops.object.shade_smooth()
            if down < 0:
                lower_teeth.append(tooth)
    # lower teeth ride with the jaw: one object with a 'drop' shape key driven by the body's mouth-open value
    if lower_teeth:
        kb_ = body.data.shape_keys.key_blocks
        n_ = len(kb_['Basis'].data)
        b_ = np.empty(n_ * 3); kb_['Basis'].data.foreach_get('co', b_); b_ = b_.reshape(-1, 3)
        o_ = np.empty(n_ * 3); kb_['mouth-open'].data.foreach_get('co', o_); o_ = o_.reshape(-1, 3)
        dz_ = o_ - b_
        top = np.argsort(dz_[:, 2])[:40]                      # the verts that drop most = lower lip / chin front
        drop = dz_[top].mean(0) * 0.85
        for o in bpy.context.view_layer.objects:
            o.select_set(False)
        for t_ in lower_teeth:
            t_.select_set(True)
        bpy.context.view_layer.objects.active = lower_teeth[0]
        if len(lower_teeth) > 1:
            bpy.ops.object.join()
        lt = bpy.context.active_object; lt.name = f'{name}_teeth_lower'
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        lt.shape_key_add(name='Basis')
        kd_ = lt.shape_key_add(name='drop', from_mix=False)
        co_ = np.empty(len(lt.data.vertices) * 3); kd_.data.foreach_get('co', co_)
        kd_.data.foreach_set('co', (co_.reshape(-1, 3) + drop).ravel())
        fc_ = kd_.driver_add('value'); dv_ = fc_.driver; dv_.type = 'AVERAGE'
        var_ = dv_.variables.new(); var_.type = 'SINGLE_PROP'
        var_.targets[0].id_type = 'KEY'; var_.targets[0].id = body.data.shape_keys
        var_.targets[0].data_path = 'key_blocks["mouth-open"].value'
        print('lower teeth drop per mouth-open:', np.round(drop * 1000, 1), 'mm')
    # ---- shirt: torso/arms part of the body pushed out
    bidx = sorted({i for f in body_faces for i in f[0]})
    shoulder_z = group_center(Vb, groups, 'joint-l-clavicle')[0][2]
    pelvis_z = group_center(Vb, groups, 'joint-pelvis')[0][2]
    elbow_x = abs(group_center(Vb, groups, 'joint-l-elbow')[0][0])
    wrist_x = abs(group_center(Vb, groups, 'joint-l-hand')[0][0])
    ankle_z = group_center(Vb, groups, 'joint-l-ankle')[0][2]
    sleeve_x = (wrist_x - 0.02) if P.get('long_sleeves') else (elbow_x * 0.55 + abs(group_center(Vb, groups, 'joint-l-shoulder')[0][0]) * 0.45)
    sh_j = group_center(Vb, groups, 'joint-l-shoulder')[0]; wr_j = group_center(Vb, groups, 'joint-l-hand')[0]
    shirt_faces, pant_faces, shoe_faces = [], [], []
    for f in body_faces:
        zc = Vb[f[0], 2].mean()
        xc = abs(Vb[f[0], 0].mean())
        if zc > z0 - 0.02:
            continue
        if xc > 0.2:
            armz = sh_j[2] + (xc - abs(sh_j[0])) * (wr_j[2] - sh_j[2]) / (abs(wr_j[0]) - abs(sh_j[0]))
            on_arm = abs(zc - armz) < 0.1
        else:
            on_arm = False
        # shirt hangs over the waistband (overlap) so no skin shows when arms go up
        if zc > pelvis_z - 0.10 and ((xc < 0.2) or (on_arm and xc < sleeve_x + 0.03)):
            shirt_faces.append(f)
        if ankle_z + 0.025 < zc < pelvis_z + 0.05 and xc < 0.3 and not on_arm:
            pant_faces.append(f)
        if zc <= ankle_z + 0.025:
            shoe_faces.append(f)
    clothes = []
    for nm_, fl, colr, th, push in (('_pants', pant_faces, P.get('pants', (0.06, 0.08, 0.14)), 0.005, 0.005),
                                     ('_shoes', shoe_faces, P.get('shoes', (0.9, 0.9, 0.88)), 0.008, 0.008)):
        co_, _ = mesh_from(name + nm_, Vb, fl)
        co_.data.materials.append(fabric_mat(name + nm_ + 'mat', colr) if nm_ == '_pants' else simple_mat(name + nm_ + 'mat', colr, 0.5))
        sl = co_.modifiers.new('thick', 'SOLIDIFY'); sl.thickness = th; sl.offset = 1; sl.use_rim = True
        dp = co_.modifiers.new('push', 'DISPLACE'); dp.strength = push; dp.mid_level = 0
        co_.modifiers.new('sub', 'SUBSURF').levels = 1
        clothes.append(co_)
    so, _ = mesh_from(name + '_shirt', Vb, shirt_faces)
    bm = bmesh.new(); bm.from_mesh(so.data)
    nc = np.array(neck_c)
    girl_ = P['gender'] < 0.5
    co = Vector((nc[0], nc[1] - 0.02, nc[2] - (0.012 if girl_ else 0.035)))
    nn = Vector((0, -0.3 if girl_ else -0.45, 1)).normalized()      # front of the collar sits lower
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=nn, clear_outer=True)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=Vector((0, 0, pelvis_z - 0.08)),
                           plane_no=Vector((0, 0, -1)), clear_outer=True)
    ad_ = Vector((abs(wr_j[0]) - abs(sh_j[0]), 0, wr_j[2] - sh_j[2])).normalized()
    sz_ = sh_j[2] + (sleeve_x - abs(sh_j[0])) * ad_.z / max(ad_.x, 1e-6)
    for sg_ in (1, -1):
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=Vector((sg_ * sleeve_x, 0, sz_)),
                               plane_no=Vector((sg_ * ad_.x, 0, ad_.z)), clear_outer=True)
    if P['gender'] < 0.5:      # cloth hides anatomy: smooth only the inner chest verts (edges stay put)
        chest = [v for v in bm.verts if not v.is_boundary and abs(v.co.x) < 0.17
                 and pelvis_z + 0.08 < v.co.z < shoulder_z - 0.04 and v.co.y < 0.02]
        for _ in range(30):
            bmesh.ops.smooth_vert(bm, verts=chest, factor=0.6, use_axis_x=True, use_axis_y=True, use_axis_z=True)
        # broad blur of the depth (y) over the chest: removes any small bump, keeps the overall torso shape
        C_ = np.array([v.co[:] for v in chest])
        if len(C_):
            dxz = ((C_[:, None, 0] - C_[None, :, 0]) ** 2 + (C_[:, None, 2] - C_[None, :, 2]) ** 2)
            W_ = np.exp(-dxz / (2 * 0.045 ** 2))
            yb = (W_ @ C_[:, 1]) / W_.sum(1)
            yn = np.minimum(yb, C_[:, 1]) - 0.002        # never pull cloth into the body
            ew = np.clip((C_[:, 2] - pelvis_z - 0.08) / 0.05, 0, 1) * np.clip((shoulder_z - 0.04 - C_[:, 2]) / 0.05, 0, 1) \
                 * np.clip((0.17 - np.abs(C_[:, 0])) / 0.04, 0, 1)
            bm.normal_update()
            ew = ew * np.clip((-np.array([v.normal.y for v in chest]) - 0.55) / 0.3, 0, 1)   # front-facing only
            for v, y0_, y1_, e_ in zip(chest, C_[:, 1], yn, ew):
                v.co.y = y0_ + (y1_ - y0_) * e_
    bm.to_mesh(so.data); bm.free()
    so.data.materials.append(fabric_mat(name + '_shirtmat', P['shirt']))
    sol = so.modifiers.new('thick', 'SOLIDIFY'); sol.thickness = 0.006; sol.offset = 1; sol.use_rim = True
    disp = so.modifiers.new('push', 'DISPLACE'); disp.strength = 0.006 if P['gender'] >= 0.5 else 0.010; disp.mid_level = 0
    so.modifiers.new('sub', 'SUBSURF').levels = 1

    if not WX:
        # ---- hair (strands we generate ourselves)
        eye_z = group_center(Vb, groups, 'joint-l-eye')[0][2]
        eye_y = group_center(Vb, groups, 'joint-l-eye')[0][1]
        style = P['hair']
        headv = Vb[Vb[:, 2] > z0 + 0.03]
        C = (headv.min(0) + headv.max(0)) / 2
        halfw = (headv[:, 0].max() - headv[:, 0].min()) / 2

        def scalp_margin(c):
            """how far (m) the point is inside the hair area; negative = outside."""
            dy = c[1] - C[1]; dx = c[0] - C[0]
            a = -dy / max(1e-6, math.hypot(dx, dy))
            if style in ('long', 'ponytail'):
                hl = eye_z + (0.05 - 0.03 * min(1, (dx / halfw) ** 2) if a > 0.3 else -0.02 + 0.07 * max(a, -1) if a > -0.2 else -0.075)
            else:
                hl = eye_z + (0.055 if a > 0.55 else (0.02 if a > -0.2 else -0.055))
            m = c[2] - hl
            if abs(dx) > halfw * 0.8 and eye_z - 0.065 < c[2] < eye_z + 0.025 and -0.045 < dy < 0.03:
                m = min(m, -0.01)
            if style == 'balding' and (a > 0.3 or (c[2] > eye_z + 0.065 and dy < 0.06)):
                m = -0.01
            return m

        def scalp_ok(c, slack=0.0):
            dy = c[1] - C[1]; dx = c[0] - C[0]
            a = -dy / max(1e-6, math.hypot(dx, dy))          # 1 = front, -1 = back
            if style in ('long', 'ponytail'):
                hl = eye_z + (0.05 - 0.03 * min(1, (dx / halfw) ** 2) if a > 0.3 else -0.02 + 0.07 * max(a, -1) if a > -0.2 else -0.075)
            else:
                hl = eye_z + (0.055 if a > 0.55 else (0.02 if a > -0.2 else -0.055))
            if c[2] < hl - slack:
                return False
            # ears
            if abs(dx) > halfw * 0.8 and eye_z - 0.065 < c[2] < eye_z + 0.025 and -0.045 < dy < 0.03:
                return False
            if style == 'balding' and (a > 0.3 or (c[2] > eye_z + 0.065 and dy < 0.06)):
                return False
            return True
        hair_faces = [f for f in body_faces if Vb[f[0], 2].mean() > z0 + 0.03 and any(scalp_ok(Vb[i], 0.012) for i in f[0])]
        tris = []
        for f in hair_faces:
            q = f[0]
            tris.append([q[0], q[1], q[2]])
            if len(q) == 4:
                tris.append([q[0], q[2], q[3]])
        tris = np.array(tris)
        n = {'short_messy': 90000, 'long': 70000, 'balding': 15000, 'ponytail': 90000}[style]
        pts, nrm = sample_surface(Vb, tris, int(n * 1.3 * hair_scale), rng)
        okm = np.array([scalp_ok(q) for q in pts])
        pts, nrm = pts[okm], nrm[okm]
        marg = np.array([scalp_margin(q) for q in pts])
        keep = rng.random(len(pts)) < np.clip(marg / 0.016, 0.06, 1.0)     # sparse, soft hairline
        pts, nrm = pts[keep], nrm[keep]
        out_ = np.sign(((pts - C) * nrm).sum(1))[:, None]
        nrm = nrm * out_
        crown = C + np.array([0, 0.035, 0.10])
        L = {'short_messy': 0.038, 'long': 0.30, 'balding': 0.025, 'ponytail': 0.2}[style]
        K = 8 if style not in ('long', 'ponytail') else 14
        tie = C + np.array([0, 0.088, -0.005])
        r0_tail = np.linalg.norm(Vb[Vb[:, 2] > z0 + 0.03] - C, axis=1).max() * 0.98
        def grow(p, nm, r0, ln, jit):
            if style == 'ponytail':
                a0 = (p - C) / np.linalg.norm(p - C); a1 = (tie - C) / np.linalg.norm(tie - C)
                om = math.acos(np.clip(a0 @ a1, -1, 1))
                arr = []
                for k in range(K):
                    t_ = k / (K - 1)
                    if om < 1e-4:
                        dirv = a0
                    else:
                        dirv = (math.sin((1 - t_) * om) * a0 + math.sin(t_ * om) * a1) / math.sin(om)
                    rr = r0 + 0.004 + 0.008 * math.sin(math.pi * t_) + 0.003 * t_
                    arr.append(C + dirv * rr)
                return np.array(arr)
            flow = p - crown
            if style == 'short_messy' and p[1] < C[1]:
                flow = flow + np.array([0.6, -0.3, 0.35])  # fringe swept to the side, off the eyes
            if style == 'long':
                sx = 1.0 if p[0] >= C[0] else -1.0
                flow = np.array([sx * 1.0, 0.5, -0.2]) if p[1] < C[1] + 0.02 else np.array([sx * 0.3, 0.6, -1.0])
            flow -= nm * (flow @ nm)
            fl = np.linalg.norm(flow)
            flow = flow / fl if fl > 1e-6 else np.array([0, 0, -1.0])
            d = nm * (0.16 if style == 'short_messy' else 0.07 if style != 'long' else 0.12) + flow
            d /= np.linalg.norm(d)
            q = p.copy(); arr = [q.copy()]
            for k in range(1, K):
                grav = np.array([0, 0, -1.0]) * (0.15 if style != 'long' else 1.6)
                fk = 0.25 if style != 'long' else 0.25 * max(0.0, 1 - 2.5 * k / K)
                d = d + flow * fk + grav * (k / K) + jit * 0.08
                d /= np.linalg.norm(d)
                q = q + d * ln / (K - 1)
                v = q - C; rv = np.linalg.norm(v)
                minr = r0 + 0.003 + 0.008 * k / K
                if rv < minr:
                    q = C + v / rv * minr
                if style == 'long' and q[2] < eye_z + 0.07 and q[1] < C[1] + 0.02:
                    dx_ = q[0] - C[0]
                    if abs(dx_) < halfw * 1.05:
                        q[0] = C[0] + (1 if dx_ >= 0 else -1) * halfw * 1.05
                arr.append(q.copy())
            return np.array(arr)
        # guides
        ng = max(1500, len(pts) // 12)
        ng = min(ng, len(pts))
        gi = rng.choice(len(pts), ng, replace=False)
        guides = []
        for j in gi:
            p, nm = pts[j], nrm[j]
            side = 1.0 if style == 'long' else (0.55 if abs(p[0] - C[0]) > halfw * 0.7 and p[2] < eye_z + 0.04 else 1.0)
            ln = L * side * (0.75 + 0.5 * rng.random())
            guides.append(grow(p, nm, np.linalg.norm(p - C), ln, rng.normal(0, 0.2, 3)))
        guides = np.array(guides)
        groots = guides[:, 0]
        # children follow nearest guide, converge toward it at the tips (clumps)
        strands = []
        tK = np.linspace(0, 1, K)[:, None]
        clump = 0.72
        for p in pts:
            j = np.argmin(((groots - p) ** 2).sum(1))
            off = p - groots[j]
            g = guides[j]
            child = g + off[None, :] * (1 - clump * tK) + rng.normal(0, 0.0006 if style != 'ponytail' else 0.0012, (K, 3)) * tK
            child[0] = p
            if rng.random() < 0.04:            # flyaways: a few loose strands break the clean shell
                child = child + rng.normal(0, 0.004, 3)[None, :] * tK ** 1.5
                child[0] = p
            strands.append(child)
        if style == 'ponytail':
            # the tail itself, falling from the tie
            tg = []
            for j in range(400):
                ang = rng.random() * 2 * math.pi; rr = 0.009 * math.sqrt(rng.random())
                p0 = tie + np.array([math.cos(ang) * rr, 0.01, math.sin(ang) * rr])
                d = np.array([rng.normal(0, 0.15), 0.8, -0.2]); q = p0.copy(); arr = [q.copy()]
                ln = 0.22 * (0.7 + 0.5 * rng.random())
                for k in range(1, K):
                    d = d + np.array([0, 0, -1.0]) * 0.5; d /= np.linalg.norm(d)
                    q = q + d * ln / (K - 1)
                    v = q - C; rv = np.linalg.norm(v)
                    if rv < r0_tail:
                        q = C + v / rv * r0_tail
                    arr.append(q.copy())
                tg.append(np.array(arr))
            tg = np.array(tg)
            for i in range(int(12000 * hair_scale)):
                j = rng.integers(len(tg)); off = rng.normal(0, 0.003, 3)
                strands.append(tg[j] + off[None, :] * (1 - 0.5 * tK) + rng.normal(0, 0.0008, (K, 3)) * tK)
        hm = hair_mat(name + '_hairmat', P['hair_mel'], P.get('hair_red', 0.15), 0.32)
        hair = curves_object(name + '_hair', strands, 0.0005, 0.00012, hm)
        # base cap under the hair so no scalp shows through
        cap_faces = [f for f in hair_faces if all(scalp_ok(Vb[i] + np.array([0, 0, -0.008])) for i in f[0])]
        cap, _ = mesh_from(name + '_cap', Vb, cap_faces or hair_faces)
        cd = cap.modifiers.new('push', 'DISPLACE'); cd.strength = 0.0015; cd.mid_level = 0
        hm_ = 1 - P['hair_mel']
        capm = simple_mat(name + '_capmat', (0.16 * hm_ + 0.012, 0.08 * hm_ + 0.008, 0.035 * hm_ + 0.005), 0.8)
        cap.data.materials.append(capm)
        cap.hide_render = True   # replaced by the painted scalp below (smooth hairline)
        # paint the scalp under the hair in hair colour, fading out at the hairline
        used = sorted(bremap.keys())
        vals = np.zeros(len(used), dtype=np.float32)
        for o, nidx in bremap.items():
            c = Vb[o]
            if c[2] > z0 + 0.02:
                m = scalp_margin(c)
                vals[nidx] = float(np.clip(m / 0.016, 0, 1)) ** 1.5
        ca = body.data.color_attributes.new('scalp', 'FLOAT', 'POINT')
        ca.data.foreach_set('value', vals) if hasattr(ca.data[0], 'value') else None
        if not hasattr(ca.data[0], 'value'):
            fa = body.data.attributes['scalp']
            fa.data.foreach_set('value', vals)
        sm = body.data.materials[0]; nt = sm.node_tree
        bsdf = nt.nodes['Principled BSDF']
        src = bsdf.inputs['Base Color'].links[0].from_socket
        at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'scalp'; at.location = (100, 400)
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.location = (350, 300)
        nt.links.new(at.outputs['Fac'], mx.inputs['Factor']); nt.links.new(src, mx.inputs['A'])
        hmc = 1 - min(1, P['hair_mel'] + 0.05)
        mx.inputs['B'].default_value = (0.07 * hmc + 0.006, 0.045 * hmc + 0.005, 0.025 * hmc + 0.004, 1)
        nt.links.new(mx.outputs['Result'], bsdf.inputs['Base Color'])

        # ---- eyebrows: short strands on the body surface above each eye
        btris = []
        for f in body_faces:
            q = f[0]
            btris.append([q[0], q[1], q[2]])
            if len(q) == 4:
                btris.append([q[0], q[2], q[3]])
        btris = np.array(btris)
        bstr = []
        for ei, e in enumerate(eyes):
            ec = np.array(e.location)
            cen = Vb[btris].mean(1)
            sx = 1 if ec[0] > 0 else -1
            rel = cen - ec
            u = rel[:, 0] * sx  # + = outward (temple)
            arc_z = eye_r * 1.42 + 0.25 * eye_r * np.cos(np.clip(u / (eye_r * 1.6), -1.5, 1.5)) - eye_r * 0.25
            bw = 1.0 if P['gender'] > 0.5 else 0.6
            sel = (u > -eye_r * 1.05) & (u < eye_r * 1.55) & (np.abs(rel[:, 2] - arc_z) < bw * eye_r * (0.32 - 0.12 * np.clip(u / (eye_r * 1.5), 0, 1))) & (rel[:, 1] < 0)
            bt = btris[sel]
            if len(bt) == 0:
                continue
            p2, n2 = sample_surface(Vb, bt, 2400 if P['gender'] > 0.5 else 1600, rng)
            n2 = n2 * np.sign(((p2 - ec) * n2).sum(1))[:, None]
            for p, nm in zip(p2, n2):
                uu = (p[0] - ec[0]) * sx
                dirx = np.array([sx, 0, 0.35 if uu < eye_r * 0.5 else -0.25])
                dirx -= nm * (dirx @ nm); dirx /= np.linalg.norm(dirx)
                d = dirx * 0.95 + nm * 0.06
                ln = eye_r * (0.20 + 0.16 * rng.random())
                arr = [p.copy()]
                q = p.copy()
                for k in range(1, 5):
                    d = d - nm * 0.18; d /= np.linalg.norm(d)
                    q = q + d * ln / 4
                    arr.append(q.copy())
                bstr.append(np.array(arr))
        if bstr:
            curves_object(name + '_brows', bstr, 0.00007, 0.000015, hair_mat(name + '_browmat', min(1, P['hair_mel'] + 0.2), 0.05, 0.4))
        # painted brows under the strands (Zack's brows read as a solid, textured shape, not loose hairs)
        bvals = np.zeros(len(used), dtype=np.float32)
        bw = 1.0 if P['gender'] > 0.5 else 0.7
        for e in eyes:
            ec = np.array(e.location); sx = 1 if ec[0] > 0 else -1
            for o, nidx in bremap.items():
                rel = Vb[o] - ec
                if rel[1] > 0 or abs(rel[0]) > eye_r * 3:
                    continue
                u = rel[0] * sx
                if u < -eye_r * 1.15 or u > eye_r * 1.7:
                    continue
                arc_z = eye_r * 1.42 + 0.25 * eye_r * math.cos(max(-1.5, min(1.5, u / (eye_r * 1.6)))) - eye_r * 0.25
                half = bw * eye_r * (0.30 - 0.13 * max(0.0, min(1.0, u / (eye_r * 1.5))))
                dz = abs(rel[2] - arc_z) / half
                fu = min(1.0, (u + eye_r * 1.15) / (eye_r * 0.35), (eye_r * 1.7 - u) / (eye_r * 0.5))
                bvals[nidx] = max(bvals[nidx], float(np.clip(1.3 - dz, 0, 1)) * fu)
        body.data.attributes.new('brow', 'FLOAT', 'POINT').data.foreach_set('value', bvals)
        nt = body.data.materials[0].node_tree; bsdf = nt.nodes['Principled BSDF']
        src = bsdf.inputs['Base Color'].links[0].from_socket
        ab = nt.nodes.new('ShaderNodeAttribute'); ab.attribute_name = 'brow'; ab.location = (100, 700)
        tcb = nt.nodes.new('ShaderNodeTexCoord'); tcb.location = (-300, 900)
        mp = nt.nodes.new('ShaderNodeMapping'); mp.location = (-100, 900); mp.inputs['Scale'].default_value = (160, 160, 160)
        nt.links.new(tcb.outputs['Object'], mp.inputs['Vector'])
        st = nt.nodes.new('ShaderNodeTexNoise'); st.location = (100, 900); st.inputs['Detail'].default_value = 3
        nt.links.new(mp.outputs['Vector'], st.inputs['Vector'])
        m1 = nt.nodes.new('ShaderNodeMath'); m1.operation = 'MULTIPLY'; m1.location = (300, 800)
        m1.use_clamp = True
        nt.links.new(ab.outputs['Fac'], m1.inputs[0]); nt.links.new(st.outputs['Fac'], m1.inputs[1])
        m2 = nt.nodes.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; m2.location = (450, 800); m2.inputs[1].default_value = 0.6
        m2.use_clamp = True
        nt.links.new(m1.outputs[0], m2.inputs[0])
        mb = nt.nodes.new('ShaderNodeMix'); mb.data_type = 'RGBA'; mb.location = (500, 500)
        hm2 = 1 - min(1, P['hair_mel'] + 0.15)
        mb.inputs['B'].default_value = (0.10 * hm2 + 0.008, 0.055 * hm2 + 0.005, 0.025 * hm2 + 0.003, 1)
        nt.links.new(m2.outputs[0], mb.inputs['Factor']); nt.links.new(src, mb.inputs['A'])
        nt.links.new(mb.outputs['Result'], bsdf.inputs['Base Color'])

    arm = rig_person(name, Vb, groups, bremap, body, [so] + clothes, eyes)
    arm.location = location
    info = dict(eye_l=np.array(eyes[0].matrix_world.translation), eye_r=np.array(eyes[1].matrix_world.translation),
                eye_radius=eye_r, head=headc, neck=neck_c, eyes=eyes, body=body)
    root = arm
    return root, info


# ---------- rig (MakeHuman CC0 "game_engine" skeleton + weights, built by our own code) ----------
RIG = 'game_engine'


def rig_person(name, Vb, groups, bremap, body, clothes, eyes):
    import json
    from mathutils.kdtree import KDTree
    rj = json.load(open(f'{DATA}/rigs/standard/rig.{RIG}.json'))
    wj = json.load(open(f'{DATA}/rigs/standard/weights.{RIG}.json'))['weights']

    def jpos(spec):
        if spec['strategy'] == 'CUBE':
            return group_center(Vb, groups, spec['cube_name'])[0]
        return Vb[spec['vertex_indices']].mean(0)
    ad = bpy.data.armatures.new(name + '_rig')
    arm = bpy.data.objects.new(name, ad)
    bpy.context.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='EDIT')
    for bn, b in rj.items():
        eb = ad.edit_bones.new(bn)
        eb.head = Vector(jpos(b['head'])); eb.tail = Vector(jpos(b['tail']))
        if (eb.tail - eb.head).length < 1e-4:
            eb.tail = eb.head + Vector((0, 0, 0.01))
        eb.roll = b.get('roll', 0.0)
    for bn, b in rj.items():
        if b.get('parent'):
            ad.edit_bones[bn].parent = ad.edit_bones[b['parent']]
            ad.edit_bones[bn].use_connect = b.get('use_connect', False)
    bpy.ops.object.mode_set(mode='OBJECT')
    # body weights
    for bn, lst in wj.items():
        vg = body.vertex_groups.new(name=bn)
        for vi, w in lst:
            j = bremap.get(int(vi))
            if j is not None:
                vg.add([j], w, 'REPLACE')
    def add_arm_mod(ob):
        m = ob.modifiers.new('rig', 'ARMATURE'); m.object = arm
        while ob.modifiers[0] != m:
            bpy.ops.object.modifier_move_up({'object': ob}, modifier=m.name) if False else None
            ob.modifiers.move(len(ob.modifiers) - 1, 0)
    add_arm_mod(body)
    # shirt: copy weights from the nearest body vertex
    bco = [v.co for v in body.data.vertices]
    kd = KDTree(len(bco))
    for i, c in enumerate(bco):
        kd.insert(c, i)
    kd.balance()
    bw = {}
    for vg in body.vertex_groups:
        bw[vg.index] = vg.name
    vmap = [[] for _ in bco]
    for v in body.data.vertices:
        vmap[v.index] = [(bw[g.group], g.weight) for g in v.groups]
    for shirt in clothes:
        for v in shirt.data.vertices:
            _, j, _ = kd.find(v.co)
            for gname, w in vmap[j]:
                vg = shirt.vertex_groups.get(gname) or shirt.vertex_groups.new(name=gname)
                vg.add([v.index], w, 'REPLACE')
        add_arm_mod(shirt)
    for ob in [body] + list(clothes):
        ob.parent = arm
    # rigid parts follow the head bone
    bpy.context.view_layer.update()
    for ob in list(bpy.context.collection.objects):
        if ob.name.startswith(name + '_') and ob.parent is None and ob not in (arm,):
            mw = ob.matrix_world.copy()
            ob.parent = arm; ob.parent_type = 'BONE'; ob.parent_bone = 'head'
            bpy.context.view_layer.update()
            ob.matrix_world = mw
    # eye look targets
    tgt = bpy.data.objects.new(name + '_look', None)
    bpy.context.collection.objects.link(tgt)
    mid = (eyes[0].matrix_world.translation + eyes[1].matrix_world.translation) / 2
    tgt.location = mid + Vector((0, -2.0, 0))
    tgt.parent = arm
    for e in eyes:
        c = e.constraints.new('DAMPED_TRACK'); c.target = tgt; c.track_axis = 'TRACK_NEGATIVE_Y'
    for pb in arm.pose.bones:
        pb.rotation_mode = 'XYZ'
    return arm


def bone_rot(arm, bone, axis, deg, frame=None):
    """Rotate a bone about an armature-space axis (as seen in the rest pose)."""
    from mathutils import Quaternion
    pb = arm.pose.bones[bone]
    R = arm.data.bones[bone].matrix_local.to_3x3()
    ax = Vector({'X': (1, 0, 0), 'Y': (0, 1, 0), 'Z': (0, 0, 1)}[axis]) if isinstance(axis, str) else Vector(axis)
    q = Quaternion(R.inverted() @ ax, math.radians(deg))
    pb.rotation_mode = 'QUATERNION'
    pb.rotation_quaternion = q @ pb.rotation_quaternion
    if frame is not None:
        pb.keyframe_insert('rotation_quaternion', frame=frame)


def reset_pose(arm):
    for pb in arm.pose.bones:
        pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = (1, 0, 0, 0)


def pose_preset(arm, kind):
    reset_pose(arm)
    if kind in ('sit', 'sit_desk'):
        for s_ in 'lr':
            bone_rot(arm, f'thigh_{s_}', 'X', 90)
            bone_rot(arm, f'calf_{s_}', 'X', -90)
    if kind in ('stand', 'sit', 'sit_desk', 'arms_down'):
        bone_rot(arm, 'upperarm_l', 'Y', 72); bone_rot(arm, 'upperarm_r', 'Y', -72)
    if kind == 'sit_desk':
        for s_, sg in (('l', 1), ('r', -1)):
            bone_rot(arm, f'upperarm_{s_}', 'X', 25)
            bone_rot(arm, f'lowerarm_{s_}', 'X', 80)
            bone_rot(arm, f'lowerarm_{s_}', 'Z', sg * 30)


def look_at(arm, point, frame=None):
    """Point the eyes at a world point (eyes are damped-tracked to the look empty)."""
    tgt = [c for c in arm.children if c.name.endswith('_look')][0]
    tgt.matrix_world.translation = Vector(point)
    if frame is not None:
        bpy.context.view_layer.update()
        tgt.keyframe_insert('location', frame=frame)


# ---------- scene ----------
def use_gpu(sc, kind='GPU'):
    """Render on NVIDIA cards (e.g. Kaggle's free T4/P100). kind: GPU (try OPTIX, then CUDA), OPTIX or CUDA.
    CUDA_VISIBLE_DEVICES picks which card a process uses."""
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for k in (['OPTIX', 'CUDA'] if kind == 'GPU' else [kind]):
        try:
            prefs.compute_device_type = k
            prefs.refresh_devices()
            devs = [d for d in prefs.devices if d.type == k]
        except Exception:
            devs = []
        if devs:
            for d in prefs.devices:
                d.use = d.type == k
            sc.cycles.device = 'GPU'
            print('GPU render:', k, [d.name for d in devs], flush=True)
            return k
    print('WARNING: no GPU found, rendering on CPU', flush=True)
    return None


def add_grin_key(body, amt=1.0):
    """our own smile shape key 'grin', sculpted from the face itself: mouth corners go out, up and back around
    the face, the upper lip lifts a little to show the top teeth, the cheek 'apples' push up and out.
    The corners are found as the vertices the CC0 corner-puller moves most."""
    kb = body.data.shape_keys.key_blocks
    n = len(kb['Basis'].data)
    B = np.empty(n * 3); kb['Basis'].data.foreach_get('co', B); B = B.reshape(-1, 3)
    C = np.empty(n * 3); kb['mouth-corner-puller'].data.foreach_get('co', C); C = C.reshape(-1, 3)
    O = np.empty(n * 3); kb['mouth-open'].data.foreach_get('co', O); O = O.reshape(-1, 3)
    dc = np.linalg.norm(C - B, axis=1)
    mov = np.linalg.norm(O - B, axis=1)
    lip = mov > mov.max() * 0.5                                   # lips/jaw front: move most when opening
    mxc = np.median(B[lip, 0]); front_y = B[lip, 1].min()
    corners = []
    for sgn in (-1, 1):
        side = (np.sign(B[:, 0] - mxc) == sgn) & (dc > dc.max() * 0.6)
        corners.append(B[side][np.argmax(np.abs(B[side, 0] - mxc))])
    cl, cr = corners
    mz = (cl[2] + cr[2]) / 2
    mhw = abs(cr[0] - cl[0]) / 2
    # the corner-puller also moves cheek skin beyond the lips: take the lip corners from the lips themselves
    lz = lip & (np.abs(B[:, 2] - mz) < 0.012) & (B[:, 1] < front_y + 0.02)
    if lz.sum() > 4:
        lw = np.percentile(np.abs(B[lz, 0] - mxc), 98)
        print(f'grin: lip half-width from lips {lw * 1000:.1f} mm vs corner-puller {mhw * 1000:.1f} mm')
        if os.environ.get('GRIN_LIPW', '1') != '0':
            mhw = lw
    D = np.zeros_like(B)
    # one smooth field (no blobs, so no folds): the mouth line bends into a U (corners up), stretches wider,
    # wraps back around the face at the corners; broad soft cheek lift; upper lip lifts a little for the top teeth.
    xn = (B[:, 0] - mxc) / mhw; zr = (B[:, 2] - mz) / mhw
    yfade = np.clip((front_y + mhw * 1.8 - B[:, 1]) / (mhw * 0.8), 0, 1)
    su, sd = float(os.environ.get('GRIN_SU', 0.8)), float(os.environ.get('GRIN_SD', 0.7))
    wz = np.where(zr > 0, np.exp(-(zr / su) ** 2), np.exp(-(zr / sd) ** 2))
    ax = np.abs(xn)
    wx = np.where(ax < 1, 1.0, np.exp(-((ax - 1) / 0.9) ** 2))
    W = wz * wx * yfade
    s_ = np.minimum(ax, 1.0) ** 2
    k = float(os.environ.get('GRIN_UP', 0.34)); kx = float(os.environ.get('GRIN_WIDE', 0.20)); kb = float(os.environ.get('GRIN_BACK', 0.22))
    D[:, 2] += W * s_ * k * mhw
    D[:, 0] += W * np.clip(xn, -1.2, 1.2) * kx * mhw
    D[:, 1] += W * s_ * kb * mhw
    # cheek apples: wide gaussians, small amplitude
    for sgn in (-1, 1):
        ap = np.array([mxc + sgn * 1.2 * mhw, front_y + 0.5 * mhw, mz + 1.05 * mhw])
        g = np.exp(-(np.linalg.norm(B - ap, axis=1) / (mhw * 1.05)) ** 2) * yfade
        D += g[:, None] * np.array([sgn * 0.06, -0.15, 0.28]) * mhw * float(os.environ.get('GRIN_CHEEK', 1.0))
    # upper lip: lift (top teeth show), most in the middle, only just above the mouth line
    ul = (zr > -0.02) * np.exp(-(np.clip(zr, 0, None) / 0.45) ** 2) * np.clip(1 - ax ** 2, 0, 1) * yfade
    D[:, 2] += ul * float(os.environ.get('GRIN_LIP', 0.10)) * mhw
    sk = body.shape_key_add(name='grin', from_mix=False)
    sk.data.foreach_set('co', (B + D * amt).ravel())
    print(f'grin: mouth half-width {mhw * 1000:.1f} mm, corners {np.round(cl, 3)} {np.round(cr, 3)}, lip centre x {mxc:.3f} '
          f'front_y {front_y:.3f}, max move {np.linalg.norm(D, axis=1).max() * 1000:.1f} mm, moved verts {(np.linalg.norm(D, axis=1) > 1e-4).sum()}')
    return sk


def setup_scene(res=(1080, 1920), samples=64):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    if os.environ.get('CYCLES_DEVICE', 'CPU').upper() in ('CUDA', 'OPTIX', 'GPU'):
        use_gpu(sc, os.environ['CYCLES_DEVICE'].upper())
    sc.cycles.samples = samples
    sc.cycles.use_denoising = not os.environ.get('NODENOISE')
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.resolution_percentage = 100
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Medium High Contrast'
    sc.cycles.max_bounces = 6
    if os.environ.get('CLAY'):            # geometry check: everything plain grey
        m = bpy.data.materials.new('clay'); m.use_nodes = True
        m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.3, 0.3, 0.3, 1)
        m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.6
        bpy.context.view_layer.material_override = m
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.35, 0.62, 0.95, 1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.25
    return sc


def blue_backdrop(center, dist=1.5, size=6):
    """Zack-style sky-blue gradient card behind the subject (emission, not lit)."""
    bpy.ops.mesh.primitive_plane_add(size=size, location=(center[0], center[1] + dist, center[2]), rotation=(math.pi / 2, 0, 0))
    p = bpy.context.active_object; p.name = 'backdrop'
    m = bpy.data.materials.new('backdrop'); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = node(nt, 'ShaderNodeOutputMaterial', (600, 0))
    em = node(nt, 'ShaderNodeEmission', (400, 0), Strength=1.0)
    tc = node(nt, 'ShaderNodeTexCoord', (-400, 0))
    sep = node(nt, 'ShaderNodeSeparateXYZ', (-200, 0))
    nt.links.new(tc.outputs['UV'], sep.inputs['Vector'])
    ramp = node(nt, 'ShaderNodeValToRGB', (0, 0))
    ramp.color_ramp.elements[0].color = (0.10, 0.38, 0.85, 1)
    ramp.color_ramp.elements[1].color = (0.35, 0.70, 1.0, 1)
    nt.links.new(sep.outputs['Y'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], em.inputs['Color'])
    nt.links.new(em.outputs['Emission'], out.inputs['Surface'])
    p.data.materials.append(m)
    p.visible_shadow = False
    return p


def studio_lights(target):
    t = Vector(target)
    def area(name, loc, energy, size, color=(1, 1, 1)):
        bpy.ops.object.light_add(type='AREA', location=loc)
        L = bpy.context.active_object; L.name = name
        L.data.energy = energy; L.data.size = size; L.data.color = color
        d = t - L.location; L.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
        return L
    bpy.ops.object.light_add(type='AREA', location=t + Vector((-0.15, -1.2, 0.25)))
    E = bpy.context.active_object; E.name = 'eyelight'; E.data.energy = 3; E.data.size = 0.25
    d = t - E.location; E.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    area('key', t + Vector((-1.1, -0.75, 0.5)), 85, 0.6, (1.0, 0.93, 0.85))
    area('fill', t + Vector((1.1, -0.9, 0.0)), 5, 1.5, (0.85, 0.92, 1.0))
    area('rim', t + Vector((0.7, 0.9, 0.5)), 30, 0.8, (0.8, 0.9, 1.0))


def camera(loc, target, lens=85, fstop=None, focus=None):
    bpy.ops.object.camera_add(location=loc)
    cam = bpy.context.active_object
    d = Vector(target) - cam.location
    cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    cam.data.lens = lens
    cam.data.sensor_width = 36
    if fstop:
        cam.data.dof.use_dof = True
        cam.data.dof.aperture_fstop = fstop
        cam.data.dof.focus_distance = focus or d.length
    bpy.context.scene.camera = cam
    return cam


if __name__ == '__main__':
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    ap = argparse.ArgumentParser()
    ap.add_argument('--preset', default='teen_boy')
    ap.add_argument('--out', default='/tmp/human.png')
    ap.add_argument('--res', default='540x960')
    ap.add_argument('--samples', type=int, default=48)
    ap.add_argument('--shot', default='portrait')
    ap.add_argument('--expr', default='neutral')
    ap.add_argument('--pose', default='arms_down')
    ap.add_argument("--detail", type=int, default=1)
    ap.add_argument('--shots', default='', help='several renders from one build, e.g. face:neutral,side:neutral,face:laugh')
    a = ap.parse_args(argv)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    w, h = map(int, a.res.split('x'))
    setup_scene((w, h), a.samples)
    if os.environ.get('NODENOISE'):
        bpy.context.scene.cycles.use_denoising = False
    root, info = build_person(a.preset)
    def shoot(shot, expr, out):
        set_expression(root, expr)
        a.shot = shot
        if a.pose != 'none':
            pose_preset(root, a.pose)
        eye_mid = (info['eye_l'] + info['eye_r']) / 2
        tgt = eye_mid + np.array([0, 0, -0.03])
        if a.shot == 'portrait':
            camera(tuple(tgt + np.array([0.12, -0.75, 0.02])), tuple(tgt), lens=70, fstop=2.8)
        elif a.shot == 'face':
            camera(tuple(tgt + np.array([0.10, -0.80, 0.0])), tuple(tgt + np.array([0, 0, -0.03])), lens=110, fstop=11)
        elif a.shot == 'side':
            camera(tuple(tgt + np.array([0.80, 0.0, 0.0])), tuple(tgt), lens=85, fstop=11)
        elif a.shot == 'tq':
            camera(tuple(tgt + np.array([0.45, -0.62, 0.03])), tuple(tgt + np.array([0.0, 0.03, 0])), lens=70, fstop=2.8)
        elif a.shot == 'eyes':
            el = info['eye_l'] if info['eye_l'][0] < info['eye_r'][0] else info['eye_r']
            er = info['eye_radius']
            foc = el + np.array([0.0, -er, 0.004])
            off = np.array([0.01, -0.14, 0.01])
            camera(tuple(foc + off), tuple(foc), lens=100, fstop=5.6, focus=float(np.linalg.norm(off)))
        else:
            camera(tuple(tgt + np.array([1.6, -2.6, -0.5])), tuple(tgt + np.array([0, 0, -0.7])), lens=35)
        blue_backdrop(tgt)
        studio_lights(tgt)
        bpy.context.scene.render.filepath = out
        bpy.ops.render.render(write_still=True)
        print('WROTE', out)
    if a.shots:
        base, ext = os.path.splitext(a.out)
        for k, sp in enumerate(a.shots.split(',')):
            sh, ex = sp.split(':')
            for ob in [o for o in bpy.data.objects if o.type in ('CAMERA', 'LIGHT') or o.name.startswith('backdrop')]:
                bpy.data.objects.remove(ob)
            shoot(sh, ex, f'{base}_{k}_{sh}_{ex}{ext}')
    else:
        shoot(a.shot, a.expr, a.out)

