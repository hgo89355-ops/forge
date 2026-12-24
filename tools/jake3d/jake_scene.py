"""Jake (Higgsfield/Meshy rigged GLB) -> Blender test shots.
Run:  ~/bpy-venv/bin/python jake_scene.py -- <glb> <shot> <out.png> [preview]
shots: tpose_face | desk | laugh | glance
Adds: per-part materials (skin SSS, matte cotton, denim, hair), real glossy eyeballs in cut eye holes,
Zack-like light (warm soft key, fill, bright rim), simple classroom backdrop, seated poses, DOF camera.
"""
import bpy, bmesh, sys, math, os
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index('--') + 1:]
GLB, SHOT, OUT = argv[0], argv[1], argv[2]
PREVIEW = len(argv) > 3 and argv[3] == 'preview'
ANIM_SAMPLES, ANIM_RES = 16, (576, 1024)
if os.environ.get('ANIM_SET'): _w, _h, ANIM_SAMPLES = (int(x) for x in os.environ['ANIM_SET'].split('x')); ANIM_RES = (_w, _h)   # e.g. 1080x1920x64

# measured on the front ortho render of jake2 (tools/jake3d/face_ortho.py): eye opening ellipses (world x, z, half w, half h)
EYES = {'R': (-0.0402, 1.5077, 0.0180, 0.0071), 'L': (0.0393, 1.5077, 0.0180, 0.0071)}

import json, os
# per-character face points (measured with face_ortho.py), kept next to the GLB as <name>.face.json
FACE = {'eyes': {'R': [-0.0402, 1.5080, 0.0172, 0.0070], 'L': [0.0393, 1.5080, 0.0172, 0.0070]},
        'mouth': {'R': [-0.0375, 1.4405], 'L': [0.036, 1.4405]}, 'lower_lip_z': 1.4325, 'brow_z': 1.535,
        'brow_x': 0.017, 'iris_r': 0.0085, 'pupil_r': 0.0034, 'smile_band': [1.38, 1.50], 'sad_band': [1.38, 1.58]}
_fj = os.path.splitext(GLB)[0] + '.face.json'
if os.path.exists(_fj): FACE.update(json.load(open(_fj)))

CH = None
if os.environ.get('CHAR', 'jake') != 'jake':          # Mia / Leo = Jake's model with other colours, hair and small face changes
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import cast
    CH = cast.CAST[os.environ['CHAR']]
    for _e in FACE['eyes'].values(): _e[2] *= CH['eye_scale'][0]; _e[3] *= CH['eye_scale'][1]
    FACE.update(CH.get('face', {}))                    # e.g. a smaller laughing mouth for Mia
if os.environ.get('FACE_JSON'): FACE.update(json.loads(os.environ['FACE_JSON']))   # try variants without editing

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=GLB)
for o in list(bpy.data.objects):
    if o.name.startswith('Icosphere'):
        bpy.data.objects.remove(o)
arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
arm.animation_data_clear()   # the GLB ships a clip that would override our poses at render time
for pb in arm.pose.bones:
    pb.matrix_basis = Matrix.Identity(4)
body = bpy.data.objects['char1']
ARM_LOC0 = arm.location.copy()


def rest_mw():
    """body matrix as when standing: face shape keys are placed in standing coordinates even after sit()"""
    cur = arm.location.copy(); arm.location = ARM_LOC0; bpy.context.view_layer.update()
    m = body.matrix_world.copy(); arm.location = cur; bpy.context.view_layer.update()
    return m
sc = bpy.context.scene
vl = bpy.context.view_layer


# ---------------------------------------------------------------- materials
def body_material():
    m = body.data.materials[0]
    nt = m.node_tree; N = nt.nodes; L = nt.links
    bsdf = N['Principled BSDF']
    tex = [n for n in N if n.type == 'TEX_IMAGE' and n.image and n.image.name == 'Image_0'][0]
    # drop metallic/roughness texture: we set them per part
    for lk in list(bsdf.inputs['Metallic'].links) + list(bsdf.inputs['Roughness'].links):
        L.remove(lk)
    bsdf.inputs['Metallic'].default_value = 0.0
    sep = N.new('ShaderNodeSeparateColor'); sep.mode = 'RGB'
    L.new(tex.outputs['Color'], sep.inputs['Color'])
    hsv = N.new('ShaderNodeSeparateColor'); hsv.mode = 'HSV'
    L.new(tex.outputs['Color'], hsv.inputs['Color'])

    def math(op, a, b=None, clamp=True):
        n = N.new('ShaderNodeMath'); n.operation = op; n.use_clamp = clamp
        for i, x in enumerate([a, b] if b is not None else [a]):
            if isinstance(x, (int, float)): n.inputs[i].default_value = x
            else: L.new(x, n.inputs[i])
        return n.outputs[0]
    R, G, B = sep.outputs[0], sep.outputs[1], sep.outputs[2]
    S, V = hsv.outputs[1], hsv.outputs[2]
    gr = math('DIVIDE', G, math('MAXIMUM', R, 0.001), clamp=False)
    tee = math('LESS_THAN', gr, 0.16)                                  # red cotton
    jeans = math('GREATER_THAN', B, math('MULTIPLY', R, 1.1, clamp=False))
    hair = math('LESS_THAN', V, FACE.get('hair_v', 0.035))              # hair + brows (per character)
    white = math('MULTIPLY', math('LESS_THAN', S, 0.22), math('GREATER_THAN', V, 0.25))
    cloth = math('MAXIMUM', tee, jeans)
    skin = math('MULTIPLY', math('SUBTRACT', 1.0, math('MAXIMUM', cloth, math('MAXIMUM', hair, white))), 1.0)

    def blend(base, pairs):
        out = base
        for mask, val in pairs:
            mix = N.new('ShaderNodeMix'); mix.data_type = 'FLOAT'
            L.new(mask, mix.inputs['Factor'])
            if isinstance(out, (int, float)): mix.inputs['A'].default_value = out
            else: L.new(out, mix.inputs['A'])
            mix.inputs['B'].default_value = val
            out = mix.outputs['Result']
        return out
    L.new(blend(0.62, [(tee, 0.93), (jeans, 0.82), (hair, 0.62), (white, 0.6)]), bsdf.inputs['Roughness'])
    L.new(blend(0.0, [(skin, 0.06)]), bsdf.inputs['Subsurface Weight'])
    bsdf.inputs['Subsurface Radius'].default_value = (1.0, 0.35, 0.18)
    bsdf.inputs['Subsurface Scale'].default_value = 0.003
    L.new(blend(0.4, [(cloth, 0.15), (hair, FACE.get('hair_spec', 0.3))]), bsdf.inputs['Specular IOR Level'])
    # hair: fuzzy strand-ish bump + sheen so the curls stop looking like clay
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 900; nz.inputs['Detail'].default_value = 4
    tcn = N.new('ShaderNodeTexCoord'); L.new(tcn.outputs['Object'], nz.inputs['Vector'])
    bump = N.new('ShaderNodeBump'); bump.inputs['Distance'].default_value = 0.0008
    L.new(hair, bump.inputs['Strength']); L.new(nz.outputs['Fac'], bump.inputs['Height'])
    nm = bsdf.inputs['Normal'].links[0].from_socket if bsdf.inputs['Normal'].links else None
    if nm: L.new(nm, bump.inputs['Normal'])
    L.new(bump.outputs['Normal'], bsdf.inputs['Normal'])
    L.new(blend(0.0, [(cloth, 0.1), (hair, FACE.get('hair_sheen', 0.12))]), bsdf.inputs['Sheen Weight'])   # sheen greys out a buzz cut
    bsdf.inputs['Sheen Roughness'].default_value = 0.45
    # tee: slightly deeper, less loud red
    hs = N.new('ShaderNodeHueSaturation')
    hs.inputs['Saturation'].default_value = 0.88; hs.inputs['Value'].default_value = 0.82
    L.new(tee, hs.inputs['Fac']); L.new(tex.outputs['Color'], hs.inputs['Color'])
    # skin: keep his real (deeper) tone; the lighting + SSS had lifted it toward orange
    sk = N.new('ShaderNodeHueSaturation')
    sk.inputs['Saturation'].default_value = 1.0; sk.inputs['Value'].default_value = 0.58
    L.new(skin, sk.inputs['Fac']); L.new(hs.outputs['Color'], sk.inputs['Color'])
    hd = N.new('ShaderNodeHueSaturation')
    hd.inputs['Saturation'].default_value = 0.8; hd.inputs['Value'].default_value = FACE.get('hair_value', 1.0)
    L.new(hair, hd.inputs['Fac']); L.new(sk.outputs['Color'], hd.inputs['Color'])
    L.new(hd.outputs['Color'], bsdf.inputs['Base Color'])
    if CH:
        L.new(cast.recolor(m, tex, CH, FACE), bsdf.inputs['Base Color'])
        L.new(blend(0.55, [(cloth, 0.93)]), bsdf.inputs['Roughness'])
        L.remove(bump.inputs['Strength'].links[0]); bump.inputs['Strength'].default_value = 0.0   # no hair fuzz on brows
        L.new(blend(0.0, [(skin, 0.10)]), bsdf.inputs['Subsurface Weight'])


# ---------------------------------------------------------------- eyes
def ray_front(x, z):
    dg = bpy.context.evaluated_depsgraph_get()
    hit, loc, *_ = sc.ray_cast(dg, Vector((x, -1.0, z)), Vector((0, 1, 0)))
    return loc if hit else None


def eye_material():
    m = bpy.data.materials.new('Eyeball'); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord')
    sxyz = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sxyz.inputs[0])
    # angle from the eyeball's forward axis (-Y local, unit sphere)
    neg = N.new('ShaderNodeMath'); neg.operation = 'MULTIPLY'; neg.inputs[1].default_value = -1.0
    L.new(sxyz.outputs['Y'], neg.inputs[0])
    ac = N.new('ShaderNodeMath'); ac.operation = 'ARCCOSINE'; L.new(neg.outputs[0], ac.inputs[0])
    noise = N.new('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value = 60
    L.new(tc.outputs['Object'], noise.inputs['Vector'])
    ramp = N.new('ShaderNodeValToRGB')
    mul = N.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = 1.0 / 1.6
    L.new(ac.outputs[0], mul.inputs[0]); L.new(mul.outputs[0], ramp.inputs[0])
    cr = ramp.color_ramp; cr.interpolation = 'EASE'
    # stops in radians from the eye's forward axis: pupil, iris (lighter middle, dark limbal ring), sclera
    stops = [(0.0, (0.004, 0.003, 0.003, 1)), (0.155, (0.006, 0.004, 0.003, 1)), (0.17, (0.055, 0.02, 0.007, 1)),
             (0.34, (0.12, 0.05, 0.017, 1)), (0.44, (0.03, 0.011, 0.005, 1)), (0.47, (0.5, 0.45, 0.4, 1)),
             (0.95, (0.44, 0.38, 0.33, 1)), (1.6, (0.3, 0.22, 0.2, 1))]
    while len(cr.elements) < len(stops):
        cr.elements.new(0.5)
    for e, (p, c) in zip(cr.elements, stops):
        e.position = p / 1.6; e.color = c
    # subtle iris fibres
    mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'
    mix.inputs['Factor'].default_value = 0.35
    L.new(ramp.outputs['Color'], mix.inputs['A']); L.new(noise.outputs['Color'], mix.inputs['B'])
    L.new(mix.outputs['Result'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.5
    b.inputs['Coat Weight'].default_value = 0.45
    b.inputs['Coat Roughness'].default_value = 0.03
    b.inputs['Coat IOR'].default_value = 1.33
    b.inputs['Subsurface Weight'].default_value = 0.1
    return m


# Painted-on but live eyes: drawn by the skin shader in rest-pose space, so they can't poke through the face
EYE_DRAW = {k: tuple(v) for k, v in FACE['eyes'].items()}
IRIS_R, PUPIL_R = (FACE[k] * (CH.get('iris_scale', 1.0) if CH else 1.0) for k in ('iris_r', 'pupil_r'))


def shader_eyes():
    body.add_rest_position_attribute = True
    m = body.data.materials[0]; nt = m.node_tree; N = nt.nodes; L = nt.links
    bsdf = N['Principled BSDF']

    def M(op, a, b=None, clamp=False):
        n = N.new('ShaderNodeMath'); n.operation = op; n.use_clamp = clamp
        for i, x in enumerate([a, b] if b is not None else [a]):
            if isinstance(x, (int, float)): n.inputs[i].default_value = x
            else: L.new(x, n.inputs[i])
        return n.outputs[0]

    def val(name, v):
        n = N.new('ShaderNodeValue'); n.name = n.label = name; n.outputs[0].default_value = v
        return n.outputs[0]
    LX, LZ, BL = val('LOOK_X', 0.0), val('LOOK_Z', 0.0), val('BLINK', 0.0)
    LO = val('LOWER', 0.0)                                   # lower lids up: happy / laughing crescent eyes
    SIDE = {'L': val('LID_L', 0.0), 'R': val('LID_R', 0.0)}  # extra upper lid per eye (smirk, suspicious)
    at = N.new('ShaderNodeAttribute'); at.attribute_name = 'rest_position'
    sx = N.new('ShaderNodeSeparateXYZ'); L.new(at.outputs['Vector'], sx.inputs[0])
    X, Y, Z = M('MULTIPLY', sx.outputs[0], 0.01), M('MULTIPLY', sx.outputs[1], 0.01), M('MULTIPLY', sx.outputs[2], 0.01)
    front = M('LESS_THAN', Y, -0.05)

    color_in = bsdf.inputs['Base Color'].links[0].from_socket
    out_col = color_in; coat = 0.0; lidcov = 0.0; rough = bsdf.inputs['Roughness'].links[0].from_socket
    dark_lid, skin_lid = (0.075, 0.03, 0.016, 1), (0.235, 0.09, 0.045, 1)
    if CH: dark_lid, skin_lid = (*CH['lid_dark'], 1), (*CH['lid_skin'], 1)
    # K: 0 = shaded half-lid (sad / deadpan, owner-approved look), 1 = skin-coloured lid + lash line (laugh squint, blinks)
    K = M('MAXIMUM', M('MULTIPLY', M('SUBTRACT', LO, 0.1), 4.0, clamp=True), M('MULTIPLY', M('SUBTRACT', BL, 0.4), 5.0, clamp=True))
    for k, (cx, cz, a, b) in EYE_DRAW.items():
        ex = M('DIVIDE', M('SUBTRACT', X, cx), a); ez = M('DIVIDE', M('SUBTRACT', Z, cz), b)
        r2 = M('ADD', M('MULTIPLY', ex, ex), M('MULTIPLY', ez, ez))
        opening = M('MULTIPLY', M('SUBTRACT', 1.0, M('DIVIDE', M('SUBTRACT', r2, 0.82), 0.18), clamp=True), front)
        # iris centre follows LOOK_X/Z (sits a little high, tucked under the upper lid like real eyes)
        ix = M('ADD', cx, M('MULTIPLY', LX, a * 0.5)); iz = M('ADD', cz + b * 0.12, M('MULTIPLY', LZ, b * 0.45))
        dx = M('SUBTRACT', X, ix); dz = M('SUBTRACT', Z, iz)
        d = M('DIVIDE', M('SQRT', M('ADD', M('MULTIPLY', dx, dx), M('MULTIPLY', dz, dz))), IRIS_R)
        ramp = N.new('ShaderNodeValToRGB'); L.new(M('MULTIPLY', d, 1 / 1.3), ramp.inputs[0])
        cr = ramp.color_ramp; cr.interpolation = 'EASE'
        stops = [(0.0, (0.003, 0.002, 0.002, 1)), (PUPIL_R / IRIS_R, (0.004, 0.003, 0.002, 1)),
                 (PUPIL_R / IRIS_R + 0.04, (*(CH['iris'][0] if CH else (0.11, 0.045, 0.015)), 1)), (0.8, (*(CH['iris'][1] if CH else (0.075, 0.03, 0.01)), 1)),
                 (0.94, (0.02, 0.008, 0.004, 1)), (1.0, (0.5, 0.45, 0.4, 1)), (1.3, (0.46, 0.4, 0.35, 1))]
        while len(cr.elements) < len(stops): cr.elements.new(0.5)
        for e, (p, c) in zip(cr.elements, stops): e.position = p / 1.3; e.color = c
        # iris fibres
        nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3000; L.new(at.outputs['Vector'], nz.inputs['Vector'])
        fib = N.new('ShaderNodeMix'); fib.data_type = 'RGBA'; fib.blend_type = 'MULTIPLY'
        L.new(M('MULTIPLY', M('LESS_THAN', d, 0.95), 0.35), fib.inputs['Factor'])
        L.new(ramp.outputs['Color'], fib.inputs['A']); L.new(nz.outputs['Color'], fib.inputs['B'])
        # upper-lid shadow + darker corners
        shade = M('SUBTRACT', 1.0, M('ADD', M('MULTIPLY', M('POWER', M('MAXIMUM', ez, 0.0), 1.6), 0.5),
                                        M('MULTIPLY', M('SUBTRACT', M('ABSOLUTE', ex), 0.55, clamp=True), 0.6)), clamp=True)
        sh = N.new('ShaderNodeMix'); sh.data_type = 'RGBA'; sh.blend_type = 'MULTIPLY'
        sh.inputs['Factor'].default_value = 1.0; L.new(fib.outputs['Result'], sh.inputs['A'])
        # laughing squint (LOWER > 0.26, so never the sad/deadpan looks): whites get softer and darker toward the corners
        soft = M('MULTIPLY', M('SUBTRACT', LO, 0.26, clamp=True), 12.0, clamp=True)
        white_k = M('MULTIPLY', soft, M('ADD', 0.3, M('MULTIPLY', M('MULTIPLY', ex, ex), 0.45)))
        shade = M('MULTIPLY', shade, M('SUBTRACT', 1.0, M('MULTIPLY', white_k, M('GREATER_THAN', d, 0.97)), clamp=True))
        cs = N.new('ShaderNodeCombineColor'); [L.new(shade, cs.inputs[i]) for i in range(3)]
        L.new(cs.outputs[0], sh.inputs['B'])
        # upper lid comes down from the top (blink + per-eye squint); lower lid rises in a crescent (smile)
        bl_k = M('ADD', BL, SIDE[k])
        t_up = M('ADD', M('SUBTRACT', 1.0, M('MULTIPLY', bl_k, 2.1)), M('MULTIPLY', M('MULTIPLY', ex, ex), M('MULTIPLY', bl_k, 0.5)))
        lid_up = M('ADD', M('MULTIPLY', M('SUBTRACT', ez, t_up), 12.0), 0.5, clamp=True)
        t_lo = M('SUBTRACT', M('ADD', -1.0, M('MULTIPLY', LO, 2.0)), M('MULTIPLY', M('MULTIPLY', ex, ex), M('MULTIPLY', LO, 0.9)))
        lid_lo = M('ADD', M('MULTIPLY', M('SUBTRACT', t_lo, ez), 12.0), 0.5, clamp=True)
        lid = M('MAXIMUM', lid_up, lid_lo)
        mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'; L.new(opening, mix.inputs['Factor'])
        L.new(out_col, mix.inputs['A']); L.new(sh.outputs['Result'], mix.inputs['B'])
        # skin lids reach a bit past the drawn eye (hides the texture's own eye white); the lash line sits where the
        # lids meet, so a laugh squint reads as a happy upward arc
        cover = M('MULTIPLY', M('SUBTRACT', 1.0, M('DIVIDE', M('SUBTRACT', r2, 1.25), 0.45), clamp=True), front)
        area = M('ADD', M('MULTIPLY', opening, M('SUBTRACT', 1.0, K)), M('MULTIPLY', cover, K))
        lcol = N.new('ShaderNodeMix'); lcol.data_type = 'RGBA'; L.new(K, lcol.inputs['Factor'])
        lcol.inputs['A'].default_value = dark_lid; lcol.inputs['B'].default_value = skin_lid
        lc = N.new('ShaderNodeMix'); lc.data_type = 'RGBA'; L.new(M('MULTIPLY', lid, area), lc.inputs['Factor'])
        L.new(mix.outputs['Result'], lc.inputs['A']); L.new(lcol.outputs['Result'], lc.inputs['B'])
        line = M('MAXIMUM', M('MAXIMUM', t_up, t_lo), M('ADD', -0.8, M('MULTIPLY', M('MULTIPLY', ex, ex), 0.6)))
        edge = M('SUBTRACT', M('SUBTRACT', 1.9, M('MULTIPLY', M('POWER', M('ABSOLUTE', ex), 3.0), 1.7)), M('MULTIPLY', M('ABSOLUTE', M('SUBTRACT', ez, line)), 5.0), clamp=True)   # tapers to the corners
        lash = M('MULTIPLY', M('MULTIPLY', edge, M('LESS_THAN', M('ABSOLUTE', ex), 1.0)), M('MULTIPLY', K, front))
        lsh = N.new('ShaderNodeMix'); lsh.data_type = 'RGBA'; L.new(M('MULTIPLY', lash, 0.97), lsh.inputs['Factor'])
        L.new(lc.outputs['Result'], lsh.inputs['A']); lsh.inputs['B'].default_value = (0.012, 0.006, 0.004, 1)
        out_col = lsh.outputs['Result']
        if CH and CH['lash']:                         # upper lashes: dark rim over the open eye, thicker at the outer corner
            sg = 1.0 if cx > 0 else -1.0
            rim = M('SUBTRACT', 1.0, M('DIVIDE', M('ABSOLUTE', M('SUBTRACT', r2, M('ADD', 1.0, M('MULTIPLY', M('MULTIPLY', ex, sg), 0.12)))), M('ADD', 0.40, M('MULTIPLY', M('MULTIPLY', ex, sg), 0.20))), clamp=True)
            rim = M('MULTIPLY', rim, M('MULTIPLY', M('LESS_THAN', M('ABSOLUTE', ex), 1.35), M('LESS_THAN', ez, 1.4)))
            rim = M('MULTIPLY', M('MULTIPLY', rim, 2.6, clamp=True), M('MULTIPLY', M('MULTIPLY', M('ADD', ez, 0.05), 3.0, clamp=True), M('MULTIPLY', front, M('SUBTRACT', 1.0, K))))
            rl = N.new('ShaderNodeMix'); rl.data_type = 'RGBA'; L.new(M('MULTIPLY', rim, 0.93), rl.inputs['Factor'])
            L.new(out_col, rl.inputs['A']); rl.inputs['B'].default_value = (0.02, 0.009, 0.006, 1); out_col = rl.outputs['Result']
        lidc = M('MULTIPLY', M('MULTIPLY', lid, cover), K); lidcov = lidc if lidcov == 0.0 else M('MAXIMUM', lidcov, lidc)
        wet = M('MULTIPLY', opening, M('SUBTRACT', 1.0, lid))
        coat = wet if coat == 0.0 else M('MAXIMUM', coat, wet)
        rm = N.new('ShaderNodeMix'); rm.data_type = 'FLOAT'; L.new(wet, rm.inputs['Factor'])
        L.new(rough, rm.inputs['A']); rm.inputs['B'].default_value = 0.25; rough = rm.outputs['Result']
    L.new(out_col, bsdf.inputs['Base Color'])
    keep = M('SUBTRACT', 1.0, lidcov, clamp=True)   # flatten the model's built-in eye relief under a closed lid
    for n in N:
        if n.bl_idname == 'ShaderNodeNormalMap':
            L.new(M('MULTIPLY', keep, n.inputs['Strength'].default_value), n.inputs['Strength'])
        if n.bl_idname == 'ShaderNodeBump':
            si = n.inputs['Strength']
            L.new(M('MULTIPLY', keep, si.links[0].from_socket) if si.is_linked else M('MULTIPLY', keep, si.default_value), si)
    L.new(M('MULTIPLY', coat, 0.22), bsdf.inputs['Coat Weight'])
    bsdf.inputs['Coat Roughness'].default_value = 0.1
    L.new(rough, bsdf.inputs['Roughness'])
    return {'x': N['LOOK_X'], 'z': N['LOOK_Z'], 'blink': N['BLINK'], 'lower': N['LOWER'], 'lid_L': N['LID_L'], 'lid_R': N['LID_R']}


def add_eyes():
    me = body.data
    mw = body.matrix_world; mwi = mw.inverted()
    centers = {k: ray_front(x, z) for k, (x, z, a, b) in EYES.items()}
    bm = bmesh.new(); bm.from_mesh(me)

    def inside(f, scale):
        c = mw @ f.calc_center_median()
        if c.y > -0.05: return False
        for (x, z, a, b) in EYES.values():
            if ((c.x - x) / (a * scale)) ** 2 + ((c.z - z) / (b * scale)) ** 2 < 1: return True
        return False
    near = [f for f in bm.faces if inside(f, 2.2)]
    edges = list({e for f in near for e in f.edges})
    bmesh.ops.subdivide_edges(bm, edges=edges, cuts=2, use_grid_fill=True)
    cut = [f for f in bm.faces if inside(f, 0.86)]
    bmesh.ops.delete(bm, geom=cut, context='FACES')
    bm.to_mesh(me); bm.free(); me.update()

    mat = eye_material()
    eyes = {}
    for k, (x, z, a, b) in EYES.items():
        r = 0.027
        s = centers[k]
        bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=1.0)
        e = bpy.context.active_object; e.name = 'Eye_' + k
        bpy.ops.object.shade_smooth()
        e.data.materials.append(mat)
        e.scale = (r, r, r)
        e.location = (x, s.y + r + 0.0028, z)
        vl.update()
        wm = e.matrix_world.copy()
        e.parent = arm; e.parent_type = 'BONE'; e.parent_bone = 'Head'
        vl.update(); e.matrix_world = wm
        eyes[k] = e
    return eyes


# ---------------------------------------------------------------- face shape keys
MOUTH = {k: tuple(v) for k, v in FACE['mouth'].items()}


def add_smile():
    me = body.data; mw = rest_mw(); mwi3 = mw.inverted().to_3x3()
    if not me.shape_keys: body.shape_key_add(name='Basis')
    k = body.shape_key_add(name='smile', from_mix=False)
    for v in me.vertices:
        p = mw @ v.co
        if p.y > -0.03 or p.z < FACE['smile_band'][0] or p.z > FACE['smile_band'][1]: continue
        d = Vector((0, 0, 0))
        for side, (x, z) in MOUTH.items():
            sg = 1 if x > 0 else -1
            r2 = (p.x - x) ** 2 + (p.z - z) ** 2
            w = math.exp(-r2 / (2 * 0.011 ** 2))
            d += Vector((sg * 0.005, 0.004, 0.0095)) * w               # corners: up, out, back
            cx, cz = x + sg * 0.012, z + 0.022                            # cheek apples lift
            wc = math.exp(-((p.x - cx) ** 2 + (p.z - cz) ** 2) / (2 * 0.013 ** 2))
            d += Vector((sg * 0.0015, -0.002, 0.0045)) * wc
        # lower lip stretches slightly wider/flatter
        wl = math.exp(-((p.x / 0.03) ** 2 + ((p.z - FACE['lower_lip_z']) / 0.006) ** 2))
        d += Vector((0, 0.0008, 0.0012)) * wl
        k.data[v.index].co = v.co + mwi3 @ d
    return k


def add_sad():
    me = body.data; mw = rest_mw(); mwi3 = mw.inverted().to_3x3()
    if not me.shape_keys: body.shape_key_add(name='Basis')
    k = body.shape_key_add(name='sad', from_mix=False)
    for v in me.vertices:
        p = mw @ v.co
        if p.y > -0.03 or p.z < FACE['sad_band'][0] or p.z > FACE['sad_band'][1]: continue
        d = Vector((0, 0, 0))
        for side, (x, z) in MOUTH.items():
            sg = 1 if x > 0 else -1
            w = math.exp(-((p.x - x) ** 2 + (p.z - z) ** 2) / (2 * 0.011 ** 2))
            d += Vector((-sg * 0.0015, 0.001, -0.0045)) * w             # corners down, slightly in
            bx, bz = sg * FACE['brow_x'], FACE['brow_z']                                    # inner brows up (worried)
            wb = math.exp(-((p.x - bx) ** 2 + (p.z - bz) ** 2) / (2 * 0.009 ** 2))
            d += Vector((-sg * 0.0008, 0.0, 0.0045)) * wb
        k.data[v.index].co = v.co + mwi3 @ d
    return k


# Painted open mouth (teeth + dark inside) for grins/laughs: the Meshy mesh has no mouth cavity, so the
# opening is drawn by the skin shader in rest-pose space (moves with the smile/jaw shape keys). GRIN 0..1.
def shader_mouth():
    m = body.data.materials[0]; nt = m.node_tree; N = nt.nodes; L = nt.links
    bsdf = N['Principled BSDF']

    def M(op, a, b=None, clamp=False):
        n = N.new('ShaderNodeMath'); n.operation = op; n.use_clamp = clamp
        for i, x in enumerate([a, b] if b is not None else [a]):
            if isinstance(x, (int, float)): n.inputs[i].default_value = x
            else: L.new(x, n.inputs[i])
        return n.outputs[0]

    def smooth(x, w):    # 0..1 ramp over width w, centred on 0
        return M('ADD', M('MULTIPLY', x, 1.0 / w), 0.5, clamp=True)

    G = N.new('ShaderNodeValue'); G.name = G.label = 'GRIN'; G.outputs[0].default_value = 0.0; G = G.outputs[0]
    at = N.new('ShaderNodeAttribute'); at.attribute_name = 'rest_position'
    sx = N.new('ShaderNodeSeparateXYZ'); L.new(at.outputs['Vector'], sx.inputs[0])
    X, Y, Z = (M('MULTIPLY', sx.outputs[i], 0.01) for i in range(3))
    (xr, zr), (xl, zl) = MOUTH['R'], MOUTH['L']
    cx, cz, mw = (xr + xl) / 2, (zr + zl) / 2 + FACE.get('mouth_dz', 0.0), (xl - xr) / 2 * FACE.get('grin_w', 1.0)
    u = M('DIVIDE', M('SUBTRACT', X, cx), mw); u2 = M('MULTIPLY', u, u)
    side = M('SUBTRACT', 1.0, u2, clamp=True)                       # 1 in the middle, 0 at the corners
    h = M('MULTIPLY', G, FACE.get('grin_h', 0.014))                  # how far the mouth opens
    z_top = M('ADD', M('ADD', cz + 0.0008, M('MULTIPLY', u2, 0.0012)), M('MULTIPLY', G, 0.0018))
    z_bot = M('SUBTRACT', z_top, M('MULTIPLY', h, M('POWER', side, 0.25)))
    inside = M('MULTIPLY', M('MULTIPLY', smooth(M('SUBTRACT', z_top, Z), 0.0007), smooth(M('SUBTRACT', Z, z_bot), 0.0007)),
               M('MULTIPLY', M('LESS_THAN', u2, 1.0), M('LESS_THAN', Y, -0.03)))
    inside = M('MULTIPLY', inside, M('GREATER_THAN', G, 0.02))
    # upper teeth: band under the top lip, ~55% of the opening; faint gaps between teeth; darker to the corners
    tooth_line = M('SUBTRACT', z_top, M('MULTIPLY', h, M('MULTIPLY', M('POWER', side, 0.4), FACE.get('teeth_h', 0.36))))
    teeth = smooth(M('SUBTRACT', Z, tooth_line), FACE.get('tooth_soft', 0.0006))
    gaps = M('POWER', M('ABSOLUTE', M('COSINE', M('MULTIPLY', u, 3.14159 * 4.5))), FACE.get('tooth_gap', 0.15))
    shade = M('SUBTRACT', 1.0, M('MULTIPLY', M('POWER', M('ABSOLUTE', u), 1.6), 0.85), clamp=True)
    tv = M('MULTIPLY', M('MULTIPLY', gaps, shade), M('ADD', 0.75, M('MULTIPLY', smooth(M('SUBTRACT', Z, M('ADD', tooth_line, 0.0015)), 0.002), 0.25)))
    tc = N.new('ShaderNodeCombineColor')
    for i, k in enumerate((0.58, 0.54, 0.47)): L.new(M('MULTIPLY', tv, k), tc.inputs[i])
    # mouth inside: dark, a little tongue red at the bottom
    tongue = smooth(M('SUBTRACT', M('ADD', z_bot, M('MULTIPLY', h, 0.3)), Z), 0.003)
    ins = N.new('ShaderNodeMix'); ins.data_type = 'RGBA'; L.new(tongue, ins.inputs['Factor'])
    ins.inputs['A'].default_value = (0.022, 0.005, 0.005, 1); ins.inputs['B'].default_value = (0.13, 0.025, 0.025, 1)
    tm = N.new('ShaderNodeMix'); tm.data_type = 'RGBA'; L.new(teeth, tm.inputs['Factor'])
    L.new(ins.outputs['Result'], tm.inputs['A']); L.new(tc.outputs[0], tm.inputs['B'])
    color_in = bsdf.inputs['Base Color'].links[0].from_socket
    if CH and FACE.get('lip_ring'):     # cast: paint the lips around the open mouth (the stretched texture loses the upper lip and leaves dark corner dots)
        w = 1.10; v = M('DIVIDE', u, w); sd = M('SUBTRACT', 1.0, M('MULTIPLY', v, v), clamp=True); lh = FACE['lip_ring']
        bow = M('SUBTRACT', 1.0, M('MULTIPLY', FACE.get('lip_bow', 0.10), M('POWER', 2.718, M('MULTIPLY', M('MULTIPLY', u, u), -40.0))))       # small dip in the middle of the upper lip
        up = M('ADD', z_top, M('MULTIPLY', M('MULTIPLY', M('POWER', sd, 0.55), bow), lh)); dn = M('SUBTRACT', M('SUBTRACT', z_top, M('MULTIPLY', h, M('POWER', sd, 0.25))), M('MULTIPLY', M('POWER', sd, 0.5), FACE.get('lip_low', 0.0012)))
        ring = M('MULTIPLY', M('MULTIPLY', smooth(M('SUBTRACT', up, Z), 0.0014), smooth(M('SUBTRACT', Z, dn), 0.0014)), M('MULTIPLY', M('LESS_THAN', M('ABSOLUTE', v), 1.0), M('LESS_THAN', Y, -0.03)))
        ring = M('MULTIPLY', ring, M('MULTIPLY', G, 4.0, clamp=True))
        lm = N.new('ShaderNodeMix'); lm.data_type = 'RGBA'; L.new(ring, lm.inputs['Factor']); L.new(color_in, lm.inputs['A']); lc = N.new('ShaderNodeMix'); lc.data_type = 'RGBA'; L.new(smooth(M('SUBTRACT', M('SUBTRACT', z_top, M('MULTIPLY', h, 0.5)), Z), 0.003), lc.inputs['Factor'])      # upper lip a bit darker than the lower one
        lc.inputs['A'].default_value = (*(c * 0.86 for c in CH['lips']), 1); lc.inputs['B'].default_value = (*(c * 1.12 for c in CH['lips']), 1); L.new(lc.outputs['Result'], lm.inputs['B']); color_in = lm.outputs['Result']
    mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'; L.new(inside, mix.inputs['Factor'])
    L.new(color_in, mix.inputs['A']); L.new(tm.outputs['Result'], mix.inputs['B'])
    L.new(mix.outputs['Result'], bsdf.inputs['Base Color'])
    rough = bsdf.inputs['Roughness'].links[0].from_socket
    rm = N.new('ShaderNodeMix'); rm.data_type = 'FLOAT'; L.new(inside, rm.inputs['Factor'])
    L.new(rough, rm.inputs['A']); rm.inputs['B'].default_value = 0.75; L.new(rm.outputs['Result'], bsdf.inputs['Roughness'])
    # no subsurface glow inside the mouth
    for nm in ('Subsurface Weight',):
        if bsdf.inputs[nm].links:
            sw = M('MULTIPLY', bsdf.inputs[nm].links[0].from_socket, M('SUBTRACT', 1.0, inside)); L.new(sw, bsdf.inputs[nm])
    return N['GRIN']


def add_jaw():
    """jaw drop: lower lip + chin move down (and a touch back) together with the painted opening"""
    me = body.data; mw_ = rest_mw(); mwi3 = mw_.inverted().to_3x3()
    if not me.shape_keys: body.shape_key_add(name='Basis')
    k = body.shape_key_add(name='jaw', from_mix=False)
    (xr, zr), (xl, zl) = MOUTH['R'], MOUTH['L']
    cx, cz, half = (xr + xl) / 2, (zr + zl) / 2, (xl - xr) / 2
    drop = FACE.get('grin_h', 0.014) * 0.55
    for v in me.vertices:
        p = mw_ @ v.co
        if p.y > -0.01 or p.z > cz + 0.002 or p.z < cz - 0.09: continue
        wx = math.exp(-((p.x - cx) / (half * 1.9)) ** 4)
        wz_top = min(1.0, max(0.0, (cz + 0.002 - p.z) / 0.004))          # lips part at the lip line
        wz_bot = min(1.0, max(0.0, (p.z - (cz - 0.09)) / 0.04))          # fades out under the chin
        w = wx * wz_top * wz_bot
        k.data[v.index].co = v.co + mwi3 @ (Vector((0, 0.002, -drop)) * w)
    return k


# ---------------------------------------------------------------- face rig v2: big, readable shapes (owner: v1 read as no expression)
def g2(p, cx, cz, sx, sz=None):
    sz = sz or sx
    return math.exp(-(((p.x - cx) / sx) ** 2 + ((p.z - cz) / sz) ** 2) / 2)


def add_face_rig():
    """shape keys: smile_L/R (corner + cheek + lower-lid push), frown, pout, jaw, brow_sad, brow_up_L/R, brow_down"""
    me = body.data; mw_ = rest_mw(); mwi3 = mw_.inverted().to_3x3()
    if not me.shape_keys: body.shape_key_add(name='Basis')
    (xr, zr), (xl, zl) = MOUTH['R'], MOUTH['L']
    cz = (zr + zl) / 2
    ez_ = FACE['eyes']['R'][1]; zb = FACE['brow_z']; bi = FACE['brow_x']
    pts = [(v.index, v.co.copy(), mw_ @ v.co) for v in me.vertices]
    pts = [t for t in pts if t[2].y < -0.02 and cz - 0.07 < t[2].z < zb + 0.05 and abs(t[2].x) < 0.08]
    keys = {}

    def make(name, fn):
        k = body.shape_key_add(name=name, from_mix=False); k.slider_max = 2.0
        for i, co, p in pts:
            d = fn(p)
            if d is not None: k.data[i].co = co + mwi3 @ d
        keys[name] = k

    def brow_v(p):       # vertical weight around the brow line, kept off the eye below
        w = math.exp(-(((p.z - zb) / 0.014) ** 2) / 2)
        if p.z < zb - 0.006: w *= math.exp(-(((p.z - (zb - 0.006)) / 0.0035) ** 2) / 2)
        return w

    for side, sg, (cx0, cz0) in (('L', 1, MOUTH['L']), ('R', -1, MOUTH['R'])):
        def smile(p, sg=sg, cx0=cx0, cz0=cz0):
            d = Vector((sg * 0.0045, 0.004, 0.0115)) * g2(p, cx0, cz0, 0.010)            # corner up + out + back
            d += Vector((sg * 0.002, 0.001, 0.005)) * g2(p, cx0 - sg * 0.012, cz0 + 0.002, 0.008, 0.006)  # upper lip side lifts
            d += Vector((sg * 0.002, -0.004, 0.0075)) * g2(p, sg * 0.033, cz0 + 0.03, 0.015)  # cheek apple up + forward
            d += Vector((0, -0.001, 0.0035)) * g2(p, sg * 0.036, ez_ - 0.013, 0.012, 0.005)   # pushes the lower lid up
            d += Vector((0, 0.001, -0.002)) * g2(p, sg * 0.01, cz0 - 0.012, 0.012, 0.006)     # lower lip side stretches
            return d
        def smile_safe(p, f=smile):
            d = f(p)
            nose = math.exp(-(((p.x) / 0.016) ** 2) / 2) * (1.0 if p.z > cz + 0.008 else 0.0)
            return d * (1.0 - nose)
        make('smile_' + side, smile_safe)

        def brow_up(p, sg=sg):
            return Vector((0, 0, 0.0085)) * math.exp(-(((p.x - sg * 0.037) / 0.024) ** 2) / 2) * brow_v(p)
        make('brow_up_' + side, brow_up)

    def frown(p):
        d = Vector((0, 0, 0))
        for sg, (cx0, cz0) in ((1, MOUTH['L']), (-1, MOUTH['R'])):
            d += Vector((-sg * 0.001, 0.002, -0.008)) * g2(p, cx0, cz0, 0.010)           # corners pulled down
            d += Vector((0, 0, -0.002)) * g2(p, sg * 0.028, cz0 - 0.02, 0.012)          # sag beside the chin
        return d
    make('frown', frown)

    def pout(p):        # lower lip pushed up and out, chin bunches: the "about to cry" mouth
        d = Vector((0, -0.0025, 0.0035)) * g2(p, 0, FACE['lower_lip_z'] - 0.002, 0.014, 0.006)
        d += Vector((0, -0.0015, 0.003)) * g2(p, 0, cz - 0.035, 0.014, 0.01)
        return d
    make('pout', pout)

    def brow_sad(p):    # inner ends shoot up and together, outer ends drop: unmistakable worry/sad
        w = brow_v(p); d = Vector((0, 0, 0))
        for sg in (1, -1):
            d += Vector((-sg * 0.0018, -0.0005, 0.0105)) * math.exp(-(((p.x - sg * (bi + 0.004)) / 0.011) ** 2) / 2) * w
            d += Vector((0, 0, -0.0035)) * math.exp(-(((p.x - sg * 0.058) / 0.012) ** 2) / 2) * w
        d += Vector((0, -0.0006, 0.004)) * math.exp(-((p.x / 0.008) ** 2) / 2) * w     # skin between brows bunches up
        return d
    make('brow_sad', brow_sad)

    def brow_down(p):   # inner ends down + together: annoyed / suspicious
        w = brow_v(p); d = Vector((0, 0, 0))
        for sg in (1, -1):
            d += Vector((-sg * 0.0025, -0.001, -0.0065)) * math.exp(-(((p.x - sg * (bi + 0.006)) / 0.013) ** 2) / 2) * w
            d += Vector((0, 0, 0.0015)) * math.exp(-(((p.x - sg * 0.058) / 0.012) ** 2) / 2) * w
        return d
    make('brow_down', brow_down)
    keys['jaw'] = add_jaw(); keys['jaw'].slider_max = 2.0
    return keys


EXPR = {   # still-test poses: shape keys, grin, eyes (blink, lower, lid_L, lid_R, look x, look z), head (yaw, pitch, roll)
    'neutral': ({}, 0.0, (0, 0, 0, 0, 0, 0), (0, 0, 0)),
    'smirk':   ({'smile_L': 1.15, 'brow_up_R': 1.1, 'brow_down': 0.3}, 0.0, (0.18, 0.25, 0.2, 0.05, -18, 0), (-8, -3, 4)),
    'laugh':   ({'smile_L': 0.62, 'smile_R': 0.62, 'jaw': 1.0, 'brow_up_L': 0.45, 'brow_up_R': 0.45}, 0.8, (0.18, 0.36, 0, 0, 0, 0), (4, 10, -6)),   # owner: friendly; eyes stay a little open
    'sad':     ({'frown': 1.4, 'pout': 1.0, 'brow_sad': 1.3}, 0.0, (0.3, 0.0, 0, 0, 4, -22), (6, -14, 4)),
    'deadpan': ({'brow_down': 0.35}, 0.0, (0.34, 0.08, 0, 0, 0, 0), (0, 0, 0)),
}


if CH: EXPR.update(CH.get('expr', {}))
if os.environ.get('EXPR_JSON'): EXPR.update(json.loads(os.environ['EXPR_JSON']))   # try variants without editing


def set_expr(keys, eyes, grin, name):
    sk, gr, (bl, lo, l_l, l_r, lx, lz), _ = EXPR[name]
    for k, kb in keys.items(): kb.value = sk.get(k, 0.0)
    grin.outputs[0].default_value = gr
    eyes['blink'].outputs[0].default_value = bl; eyes['lower'].outputs[0].default_value = lo
    eyes['lid_L'].outputs[0].default_value = l_l; eyes['lid_R'].outputs[0].default_value = l_r
    look(eyes, lx, lz)


# ---------------------------------------------------------------- posing (world-space rotations about each bone's head)
def rot(bone, axis, deg):
    pb = arm.pose.bones[bone]
    vl.update()
    Mw = arm.matrix_world @ pb.matrix
    h = Mw.to_translation()
    R = Matrix.Translation(h) @ Matrix.Rotation(math.radians(deg), 4, axis) @ Matrix.Translation(-h)
    pb.matrix = arm.matrix_world.inverted() @ (R @ Mw)
    vl.update()


def bone_head(name):
    vl.update()
    return arm.matrix_world @ arm.pose.bones[name].head


def aim(bone, child, target):
    """rotate `bone` so its child's head points at world point `target` (keeps bone length)"""
    h = bone_head(bone); c = bone_head(child)
    q = (c - h).normalized().rotation_difference((Vector(target) - h).normalized())
    pb = arm.pose.bones[bone]
    Mw = arm.matrix_world @ pb.matrix
    R = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h)
    pb.matrix = arm.matrix_world.inverted() @ (R @ Mw)
    vl.update()


def look(eyes, yaw, pitch):
    """yaw + = toward the character's left (+X), pitch + = up; ~30 deg = fully to the side"""
    eyes['x'].outputs[0].default_value = max(-1, min(1, yaw / 30))
    eyes['z'].outputs[0].default_value = max(-1, min(1, pitch / 30))


SEAT_DROP = 0.43   # how far the body is lowered when sitting


def sit():
    arm.location.z -= SEAT_DROP
    for side, s in (('Left', 1), ('Right', -1)):
        rot(side + 'UpLeg', 'X', -88)
        rot(side + 'Leg', 'X', 84)
        rot(side + 'Foot', 'X', 4)


DESK_TOP = 0.68


def arms_on_desk(lean=10, elbow=(0.21, -0.20), hand=(0.07, -0.43), hand_r=None):
    """forearms resting on the desk; elbow/hand = (x, y) for the left side, mirrored for the right"""
    rot('Spine02', 'X', -lean * 0.4); rot('Spine01', 'X', -lean * 0.3); rot('Spine', 'X', -lean * 0.3)
    z = DESK_TOP + 0.028
    for side, s in (('Left', 1), ('Right', -1)):
        hx, hy = (hand_r if (hand_r and s < 0) else hand)
        aim(side + 'Arm', side + 'ForeArm', (s * elbow[0], elbow[1], z))
        aim(side + 'ForeArm', side + 'Hand', (s * hx, hy, z))
        e = bone_head(side + 'ForeArm'); hnd = bone_head(side + 'Hand')
        aim(side + 'Hand', side + 'Hand', hnd + (hnd - e).normalized() * 0.1) if False else None


def head(yaw=0, pitch=0, roll=0):
    rot('neck', 'Z', yaw * 0.4); rot('Head', 'Z', yaw * 0.6)
    rot('neck', 'X', -pitch * 0.4); rot('Head', 'X', -pitch * 0.6)
    if roll: rot('Head', 'Y', roll)


# ---------------------------------------------------------------- set: classroom corner
def mat_simple(name, color, rough=0.6, metal=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    return m


def box(name, loc, size, mat):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    bev = o.modifiers.new('bev', 'BEVEL'); bev.width = min(0.006, min(size) * 0.3); bev.segments = 2
    o.data.materials.append(mat)
    return o


def desk_and_chair(y_hip):
    wood = mat_simple('wood', (0.55, 0.36, 0.2), 0.45)
    metal = mat_simple('metal', (0.08, 0.09, 0.1), 0.35, 0.8)
    seat_mat = mat_simple('seat', (0.12, 0.28, 0.45), 0.5)
    # desk in front
    dy = y_hip - 0.42
    box('desk_top', (0, dy, 0.68), (0.75, 0.48, 0.025), wood)
    for sx in (-0.34, 0.34):
        for sy in (-0.2, 0.2):
            box('desk_leg', (sx, dy + sy, 0.34), (0.025, 0.025, 0.68), metal)
    box('desk_shelf', (0, dy, 0.55), (0.7, 0.4, 0.015), metal)
    # chair under him
    cy = y_hip - 0.12
    box('chair_seat', (0, cy, 0.42), (0.42, 0.40, 0.03), seat_mat)
    box('chair_back', (0, y_hip + 0.12, 0.68), (0.42, 0.025, 0.28), seat_mat)
    for sx in (-0.19, 0.19):
        for sy in (-0.17, 0.17):
            box('chair_leg', (sx, cy + sy, 0.21), (0.022, 0.022, 0.42), metal)


def room():
    wall = mat_simple('wall', (0.45, 0.68, 0.82), 0.85)   # brighter sky-blue wall, more colour
    floor = mat_simple('floor', (0.42, 0.3, 0.2), 0.5)
    board = mat_simple('board', (0.06, 0.18, 0.12), 0.7)
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, 0)); bpy.context.active_object.data.materials.append(floor)
    box('wall', (0, 2.6, 2), (12, 0.05, 4), wall)
    box('board', (0.8, 2.56, 1.45), (2.6, 0.02, 1.1), board)
    # other desks behind (blurred)
    wood = bpy.data.materials['wood']; metal = bpy.data.materials['metal']
    for x, y in ((-1.3, 1.4), (1.3, 1.4), (-1.3, 0.0), (1.4, -0.2)):
        box('desk2', (x, y, 0.69), (0.75, 0.48, 0.025), wood)
        for sx in (-0.34, 0.34):
            box('leg2', (x + sx, y, 0.34), (0.025, 0.4, 0.68), metal)


# ---------------------------------------------------------------- light + camera
def light(name, kind, loc, target, power, size, color):
    d = bpy.data.lights.new(name, kind); d.energy = power; d.color = color
    if kind == 'AREA': d.size = size
    o = bpy.data.objects.new(name, d); sc.collection.objects.link(o); o.location = loc
    c = o.constraints.new('TRACK_TO'); c.target = target; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
    return o


def setup_light_cam(focus, cam_loc, lens):
    dz = FACE['eyes']['R'][1] - 1.508          # shots were framed on jake2: follow a taller/shorter head
    focus = (focus[0], focus[1], focus[2] + dz); cam_loc = (cam_loc[0], cam_loc[1], cam_loc[2] + dz)
    tgt = bpy.data.objects.new('focus', None); sc.collection.objects.link(tgt); tgt.location = focus
    f = Vector(focus)
    light('key', 'AREA', f + Vector((-1.1, -1.3, 0.9)), tgt, 125, 1.5, (1.0, 0.93, 0.84))
    light('fill', 'AREA', f + Vector((1.4, -1.2, 0.2)), tgt, 40, 2.0, (0.85, 0.92, 1.0))
    light('rim', 'AREA', f + Vector((0.9, 1.1, 0.9)), tgt, 26 if CH else 130, 0.7, (1.0, 0.97, 0.94))
    light('rim2', 'AREA', f + Vector((-0.9, 1.0, 0.6)), tgt, 50, 0.7, (0.9, 0.95, 1.0))
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.62, 0.6, 0.55, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = 0.45
    cd = bpy.data.cameras.new('cam'); cd.lens = lens
    cd.dof.use_dof = True; cd.dof.focus_object = tgt; cd.dof.aperture_fstop = 2.2
    co = bpy.data.objects.new('cam', cd); sc.collection.objects.link(co); sc.camera = co
    co.location = cam_loc
    c = co.constraints.new('TRACK_TO'); c.target = tgt; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'


def use_device():
    """CPU here; on Kaggle CYCLES_DEVICE=GPU switches to OptiX (or CUDA)"""
    sc.cycles.device = 'CPU'
    if os.environ.get('CYCLES_DEVICE') != 'GPU': return
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for t in ('OPTIX', 'CUDA'):
        try: prefs.compute_device_type = t; prefs.get_devices()
        except Exception: continue
        gpus = [d for d in prefs.devices if d.type == t]
        if gpus:
            for d in prefs.devices: d.use = d.type == t
            sc.cycles.device = 'GPU'; print('DEVICE', t, [d.name for d in gpus], flush=True); return
    print('DEVICE CPU (no GPU found)', flush=True)


def render(res=(720, 1280), samples=96):
    sc.render.engine = 'CYCLES'; use_device()
    sc.cycles.samples = 16 if PREVIEW else samples
    sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.resolution_percentage = 50 if PREVIEW else 100
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'Medium High Contrast'; sc.view_settings.exposure = -0.15
    sc.render.filepath = OUT
    bpy.ops.render.render(write_still=True)


# ---------------------------------------------------------------- 9-second expression test (24 fps), face rig v2
FPS = 24


def P(name, head_=None, spine=0.0, **over):
    """a key pose = an EXPR entry with optional overrides (shape-key values, grin=, eyes=, look=)"""
    sk, gr, eyes_, hd = EXPR[name]
    sk = dict(sk); eyes_ = list(eyes_)
    for k, v in over.items():
        if k == 'grin': gr = v
        elif k == 'look': eyes_[4], eyes_[5] = v
        elif k == 'lids': eyes_[0], eyes_[1] = v
        else: sk[k] = v
    return sk, gr, tuple(eyes_), head_ if head_ is not None else hd, spine


KEYS = [
    (1,   P('neutral', (0, 0, 0))),
    (26,  P('neutral', (2, 1, 0))),
    (32,  P('neutral', (2, 1, 0), look=(-24, 0))),                    # eyes dart to someone first...
    (44,  P('smirk', (-10, -3, 4))),                                   # ...then the sly one-sided smirk
    (66,  P('smirk', (-13, -4, 6), smile_L=1.3, brow_up_R=1.25)),
    (78,  P('laugh', (2, 6, -3), jaw=0.6, grin=0.6, spine=1.0)),       # it turns into a laugh
    (85,  P('laugh', (4, 12, -6), spine=-2.5)),                        # head back
    (91,  P('laugh', (3, 5, -3), jaw=0.9, spine=1.5)),                 # ha
    (97,  P('laugh', (4, 12, -7), spine=-2.5)),                        # ha
    (103, P('laugh', (3, 5, -3), jaw=0.9, spine=1.5)),                 # ha
    (109, P('laugh', (4, 11, -6), spine=-2.0)),
    (118, P('laugh', (2, 4, -2), jaw=0.3, grin=0.25, smile_L=0.45, smile_R=0.45, lids=(0.12, 0.2), spine=0.5)),
    (130, P('sad', (4, -6, 2), frown=0.8, pout=0.5, brow_sad=0.9, look=(2, -10))),   # it hits him: sad
    (146, P('sad', (7, -16, 4))),
    (168, P('sad', (8, -17, 4), brow_sad=1.45, frown=1.5)),
    (186, P('deadpan', (0, 0, 0))),                                    # slowly up: deadpan stare into the lens
    (216, P('deadpan', (0, 0.5, 0), brow_down=0.45)),
]
BLINKS = [(18, 4), (60, 4), (140, 5), (196, 10)]   # (start frame, length): the last one slow and deadpan


def blink_base(f):
    for (f0, k0), (f1, k1) in zip(KEYS, KEYS[1:]):
        if f0 <= f <= f1: return k0[2][0] + (k1[2][0] - k0[2][0]) * (f - f0) / (f1 - f0)
    return KEYS[-1][1][2][0]


def animate(eyes, grin, cam_obj):
    keys = add_face_rig()
    vl.update()
    bones = ('neck', 'Head', 'Spine02')
    base = {b: arm.pose.bones[b].matrix_basis.copy() for b in bones}
    for f, (sk, gr, (bl, lo, l_l, l_r, lx, lz), (yw, pt, rl), spine) in KEYS:
        for b, m in base.items(): arm.pose.bones[b].matrix_basis = m.copy()
        vl.update(); head(yw, pt, rl)
        if spine: rot('Spine02', 'X', -spine)
        for b in bones:
            pb = arm.pose.bones[b]; pb.rotation_mode = 'QUATERNION'; pb.keyframe_insert('rotation_quaternion', frame=f)
        for k, kb in keys.items():
            kb.value = sk.get(k, 0.0); kb.keyframe_insert('value', frame=f)
        grin.outputs[0].default_value = gr; grin.outputs[0].keyframe_insert('default_value', frame=f)
        for nm, v in (('lower', lo), ('lid_L', l_l), ('lid_R', l_r)):
            eyes[nm].outputs[0].default_value = v; eyes[nm].outputs[0].keyframe_insert('default_value', frame=f)
        look(eyes, lx, lz)
        eyes['x'].outputs[0].keyframe_insert('default_value', frame=f)
        eyes['z'].outputs[0].keyframe_insert('default_value', frame=f)
    bl = eyes['blink'].outputs[0]
    bkeys = {f: k[2][0] for f, k in KEYS}
    for f0, n in BLINKS:
        for f in list(bkeys):
            if f0 - 1 <= f <= f0 + n: del bkeys[f]
        bkeys[f0 - 1] = blink_base(f0 - 1); bkeys[f0 + n // 2] = 1.0; bkeys[f0 + n] = blink_base(f0 + n)
    for f, v in sorted(bkeys.items()):
        bl.default_value = v; bl.keyframe_insert('default_value', frame=f)
    # focus rides on the head (at the eyes) so the face stays sharp while he moves
    vl.update()
    ef = bpy.data.objects.new('eye_focus', None); sc.collection.objects.link(ef)
    ex_, ez_ = (FACE['eyes']['R'][0] + FACE['eyes']['L'][0]) / 2, FACE['eyes']['R'][1]
    rest_eye = Vector((ex_, -0.08, ez_))
    hb = arm.pose.bones['Head']; arm_rest = arm.data.bones['Head'].matrix_local
    world_eye = arm.matrix_world @ (hb.matrix @ (arm_rest.inverted() @ (arm.matrix_world.inverted() @ rest_eye)))
    ef.parent = arm; ef.parent_type = 'BONE'; ef.parent_bone = 'Head'
    vl.update(); ef.matrix_world = Matrix.Translation(world_eye)
    cam_obj.data.dof.focus_object = ef; cam_obj.data.dof.aperture_fstop = 4.0
    c0 = cam_obj.location.copy(); tgt = bpy.data.objects['focus'].location
    cam_obj.keyframe_insert('location', frame=1)
    cam_obj.location = c0 + (tgt - c0) * 0.08; cam_obj.keyframe_insert('location', frame=216)


# ---------------------------------------------------------------- shots
body_material()
eyes = shader_eyes()
grin = shader_mouth()
hip_y = 0.019
if CH:
    cast.reshape(body, rest_mw(), CH, FACE, arm)
    HAIR = cast.build_hair(body, arm, rest_mw(), CH)

if SHOT == 'export':          # save this character (materials, hair, face shapes) as a .blend that classroom scenes can load many times
    add_face_rig(); body['expr'] = json.dumps(EXPR); body['face'] = json.dumps(FACE); body['mouth'] = json.dumps(MOUTH)
    for c in list(sc.collection.objects):
        if c.type in ('LIGHT', 'CAMERA'): bpy.data.objects.remove(c)
    bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=OUT, compress=True); print('DONE', OUT); sys.exit(0)

if SHOT == 'expr_sheet':      # standing close-ups of each expression, one render each (argv[2] = output prefix)
    keys = add_face_rig()
    _l, _r, _s = (int(x) for x in os.environ.get('SHEET', '85x720x48').split('x'))     # lens x size x samples
    setup_light_cam((0, -0.1, 1.53 - (0.03 if _l > 100 else 0)), (0.2, -0.95, 1.57), _l)
    vl.update(); base = {b: arm.pose.bones[b].matrix_basis.copy() for b in ('neck', 'Head')}
    for name in (argv[3].split(',') if len(argv) > 3 and argv[3] != 'preview' else EXPR):
        for b, m in base.items(): arm.pose.bones[b].matrix_basis = m.copy()
        vl.update(); head(*EXPR[name][3]); set_expr(keys, eyes, grin, name)
        OUT0 = OUT; OUT = OUT0 + name + '.png'; render((_r, _r), _s); OUT = OUT0
    print('DONE'); sys.exit(0)

if SHOT in ('tpose_face', 'grin_face'):
    look(eyes, 0, 0)
    if SHOT == 'grin_face':
        add_smile().value = 1.0; add_jaw().value = 1.0; grin.outputs[0].default_value = 1.0
    setup_light_cam((0, -0.1, 1.53), (0.25, -0.95, 1.58), 85)
    render((720, 720))
else:
    sit()
    desk_and_chair(hip_y)
    room()
    if SHOT == 'desk':        # sad slump, looking ahead at Mia
        k = add_sad(); k.slider_max = 2.5; k.value = 2.2
        arms_on_desk(lean=14)
        head(yaw=-12, pitch=-4)
        look(eyes, -14, 2)
        setup_light_cam((0, -0.08, 1.08), (-0.55, -1.25, 1.18), 50)
    elif SHOT.startswith('dbg'):
        arms_on_desk(lean=14); head(yaw=-12, pitch=-4)
        cam = {'dbg_side': (-1.0, -0.25, 0.95), 'dbg_front': (0.3, -2.4, 1.1)}[SHOT]
        setup_light_cam((0, -0.2, 0.75), cam, 35)
    elif SHOT == 'laugh':     # open-mouth grin + chin up
        add_smile().value = 1.0
        add_jaw().value = 1.0; grin.outputs[0].default_value = 1.0
        arms_on_desk(lean=4)
        rot('Spine02', 'X', 6)
        head(yaw=10, pitch=5, roll=-5)
        look(eyes, 6, 3)
        setup_light_cam((0, -0.1, 1.12), (0.3, -1.05, 1.14), 70)
    elif SHOT == 'anim':      # 9 s expression test; argv[3] = 'f<start>-<end>' (and optional 'preview' after it)
        arms_on_desk(lean=6)
        setup_light_cam((0.0, -0.1, 1.10), (0.12, -0.98, 1.15), 62)
        animate(eyes, grin, sc.camera)
        if os.environ.get('DBG'):
            for f in (66, 97, 168):
                sc.frame_set(f)
                print('DBG', f, {k.name: round(k.value, 2) for k in body.data.shape_keys.key_blocks if k.value}, 'grin', round(grin.outputs[0].default_value, 2))
            sys.exit(0)
        sc.render.fps = FPS
        fs, fe = (int(x) for x in argv[3][1:].split('-'))
        PREVIEW = 'preview' in argv[4:]
        sc.render.engine = 'CYCLES'; use_device(); sc.cycles.samples = 8 if PREVIEW else ANIM_SAMPLES
        sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'
        sc.render.resolution_x, sc.render.resolution_y = ANIM_RES; sc.render.resolution_percentage = 100
        sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'Medium High Contrast'; sc.view_settings.exposure = -0.15
        sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 92
        sc.frame_start, sc.frame_end = fs, fe; sc.frame_step = int(os.environ.get('STEP', 1))
        sc.render.filepath = OUT
        bpy.ops.render.render(animation=True)
        print('DONE', OUT); sys.exit(0)
    elif SHOT == 'glance':    # eyes lead: big eye turn, small head turn
        arms_on_desk(lean=8)
        head(yaw=10, pitch=-2)
        look(eyes, 28, -2)
        setup_light_cam((0.0, -0.1, 1.1), (-0.35, -0.85, 1.16), 70)
    render()
print('DONE', OUT)
