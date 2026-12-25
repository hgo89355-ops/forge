"""Crush Short v5: the classroom, with Jake / Mia / Leo and classmates (all saved by tools/jake3d/jake_scene.py `export`).
Run:  python scene.py -- <blends dir> still <shot>[:frame] <out.jpg>      one picture
      python scene.py -- <blends dir> anim <shot> <out prefix> [a-b]      frames
env: ANIM_SET=WxHxSAMPLES, STEP=n, CYCLES_DEVICE=GPU
Room: students face -Y (the board). Seen from the back, column 1 is on the left (= +X, windows), column 4 on the right (door).
Owner's plan: Leo row 1 col 1, Mia row 1 col 4, Jake row 4 col 2, 16 desks. All angles are world headings: 0 = facing the board, +90 = facing the windows."""
import bpy, sys, os, math, json, random
from mathutils import Vector, Matrix
argv = sys.argv[sys.argv.index('--') + 1:]
BL, MODE, WHAT, OUT = argv[:4]
W, H, SAMPLES = (int(x) for x in os.environ.get('ANIM_SET', '576x1024x16').split('x'))
FPS = 24
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; vl = bpy.context.view_layer
COLX = {1: 1.875, 2: 0.625, 3: -0.625, 4: -1.875}; ROWY = {1: -2.0, 2: -0.65, 3: 0.70, 4: 2.05}
DROP, TOP = 0.43, 0.68


NUDGE = {(1, 4): -0.10, (1, 2): 0.10}      # an empty desk between Mia and Leo (owner: way more spaced out)
def seat(r, c): return Vector((COLX[c] + NUDGE.get((r, c), 0), ROWY[r], 0))


def heading(a, b):
    d = Vector(b) - Vector(a); return math.degrees(math.atan2(d.x, -d.y))


# ================================================================ characters
class Actor:
    def __init__(self, who, pos, yaw=0, stand=False, arms='desk', tee=None, size=1.0, lean=6, name=None):
        with bpy.data.libraries.load(f'{BL}/{who}.blend') as (src, dst): dst.objects = list(src.objects)
        self.objs = [o for o in dst.objects if o]
        for o in self.objs: sc.collection.objects.link(o)
        self.who, self.name = who, name or who
        self.arm = [o for o in self.objs if o.type == 'ARMATURE'][0]
        self.body = [o for o in self.objs if o.type == 'MESH' and o.data.shape_keys][0]
        self.keys = {k.name: k for k in self.body.data.shape_keys.key_blocks if k.name != 'Basis'}
        N = self.body.data.materials[0].node_tree.nodes; self.N = N
        self.val = {k: N[k].outputs[0] for k in ('LOOK_X', 'LOOK_Z', 'BLINK', 'LOWER', 'LID_L', 'LID_R', 'GRIN')}
        if tee and 'TEE' in N: N['TEE'].outputs[0].default_value = (*tee, 1)
        self.expr = {k: v for k, v in json.loads(self.body['expr']).items()}; self.expr.update(MOODS)
        self.face = json.loads(self.body['face'])
        self.expr['laugh'] = LAUGH_GIRL if self.face.get('lip_ring') else LAUGH_BOY
        for pb in self.arm.pose.bones: pb.rotation_mode = 'QUATERNION'
        self.pos, self.yaw, self.stand = Vector(pos), yaw, stand
        if not stand:
            self.arm.location.z -= DROP
            for s in ('Left', 'Right'): self.rot(s + 'UpLeg', 'X', -88); self.rot(s + 'Leg', 'X', 84); self.rot(s + 'Foot', 'X', 4)
        for b in ('Spine02', 'Spine01', 'Spine'): self.rot(b, 'X', -lean / 3)
        self.arms(arms)
        self.root = bpy.data.objects.new('root_' + self.name, None); sc.collection.objects.link(self.root)
        self.arm.parent = self.root; self.size = size; vl.update()
        self.bones = ('Spine02', 'Spine01', 'neck', 'Head', 'LeftArm', 'LeftForeArm', 'RightArm', 'RightForeArm')
        self.base = {b: self.arm.pose.bones[b].matrix_basis.copy() for b in self.bones}
        self.place()

    def place(self, home=False):
        self.root.location = (0, 0, 0) if home else self.pos; self.root.rotation_euler = (0, 0, 0 if home else math.radians(self.yaw))
        self.root.scale = (1, 1, 1) if home else (self.size,) * 3; vl.update()

    def rot(self, bone, axis, deg):
        if not deg: return
        pb = self.arm.pose.bones[bone]; vl.update(); Mw = self.arm.matrix_world @ pb.matrix; h = Mw.to_translation()
        R = Matrix.Translation(h) @ Matrix.Rotation(math.radians(deg), 4, axis) @ Matrix.Translation(-h)
        pb.matrix = self.arm.matrix_world.inverted() @ (R @ Mw); vl.update()

    def bone(self, n): vl.update(); return self.arm.matrix_world @ self.arm.pose.bones[n].head

    def aim(self, bone, child, target):
        h, c = self.bone(bone), self.bone(child); q = (c - h).normalized().rotation_difference((Vector(target) - h).normalized())
        pb = self.arm.pose.bones[bone]; Mw = self.arm.matrix_world @ pb.matrix
        pb.matrix = self.arm.matrix_world.inverted() @ (Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ Mw); vl.update()

    def arms(self, how):
        """'desk' or 'left/right' (character's own sides), e.g. 'lap/up'"""
        l, r = how.split('/') if '/' in how else (how, how); z0 = DROP if self.stand else 0
        for side, s, h in (('Left', 1, l), ('Right', -1, r)):
            e, w = ARMS[h]; e = Vector((s * e[0], e[1], e[2] + z0)); w = Vector((s * w[0], w[1], w[2] + z0))
            self.aim(side + 'Arm', side + 'ForeArm', e); self.aim(side + 'ForeArm', side + 'Hand', w)

    def pose(self, f, mood, head=(None, 0, 0), look=None, spine=0, twist=None, arms=None, lids=None, blink=None, **over):
        """key pose at frame f. head = (world heading, pitch up, roll); look = world heading of the eyes (or (heading, pitch));
        twist = part of the turn done by the back (degrees)"""
        self.place(home=True)
        for b, m in self.base.items(): self.arm.pose.bones[b].matrix_basis = m.copy()
        vl.update(); sk, gr, ey, _ = self.expr[mood]; sk = dict(sk); ey = list(ey); gr = over.pop('grin', gr); sk.update(over)
        if self.face.get('lip_ring') and gr > 0:      # girls: the mouth opens by drawing (GRIN), not by stretching the jaw, so the teeth stay even
            if mood == 'laugh': j = min(1.0, over.get('jaw', 1.0)); gr *= 0.45 + 0.55 * j; sk['jaw'] = 0.10 * j
            else: sk['jaw'] = sk.get('jaw', 0.0) * 0.35
        yw = 0 if head[0] is None else (head[0] - self.yaw + 180) % 360 - 180
        tw = max(-30, min(30, yw * 0.35)) if twist is None else twist
        self.rot('Spine02', 'Z', tw * 0.5); self.rot('Spine01', 'Z', tw * 0.5)
        if spine: self.rot('Spine02', 'X', -spine)
        if arms: self.arms(arms)
        hy = max(-62, min(62, yw - tw)); self.rot('neck', 'Z', hy * 0.4); self.rot('Head', 'Z', hy * 0.6)
        fwd = Matrix.Rotation(math.radians(hy + tw), 3, 'Z')          # pitch / roll about the turned head's own axes
        for b, k in (('neck', 0.4), ('Head', 0.6)):
            self.rotv(b, fwd @ Vector((1, 0, 0)), -head[1] * k)
        self.rotv('Head', fwd @ Vector((0, 1, 0)), head[2])
        for b in self.bones: self.arm.pose.bones[b].keyframe_insert('rotation_quaternion', frame=f)
        for k, kb in self.keys.items():
            if k in ('smile', 'sad'): continue
            kb.value = sk.get(k, 0.0); kb.keyframe_insert('value', frame=f)
        if look is not None:
            lh, lp = look if isinstance(look, tuple) else (look, 0)
            ey[4] = (lh - self.yaw - hy - tw + 180) % 360 - 180; ey[5] = lp
        if lids: ey[0], ey[1] = lids
        if blink is not None: ey[0] = blink
        for nm, v in (('BLINK', ey[0]), ('LOWER', ey[1]), ('LID_L', ey[2]), ('LID_R', ey[3]), ('LOOK_X', max(-1, min(1, ey[4] / 30))), ('LOOK_Z', max(-1, min(1, ey[5] / 30))), ('GRIN', gr)):
            self.val[nm].default_value = v; self.val[nm].keyframe_insert('default_value', frame=f)
        self.place()

    def rotv(self, bone, axis, deg):
        if not deg: return
        pb = self.arm.pose.bones[bone]; vl.update(); Mw = self.arm.matrix_world @ pb.matrix; h = Mw.to_translation()
        pb.matrix = self.arm.matrix_world.inverted() @ (Matrix.Translation(h) @ Matrix.Rotation(math.radians(deg), 4, axis) @ Matrix.Translation(-h) @ Mw); vl.update()

    def blinks(self, *fs):
        """quick blinks on top of the posed lids"""
        for f in fs:
            o = self.val['BLINK']; act = self.N.id_data.animation_data.action
            fc = [c for c in fcurves(act) if 'BLINK' in c.data_path][0]
            a, b = fc.evaluate(f - 2), fc.evaluate(f + 3); fc.keyframe_points.insert(f - 2, a); fc.keyframe_points.insert(f, 1.0); fc.keyframe_points.insert(f + 3, b)

    def eye(self):
        vl.update(); (xr, z, *_), (xl, *_) = self.face['eyes']['R'], self.face['eyes']['L']
        r = Vector(((xr + xl) / 2, -0.08, z)); hb = self.arm.pose.bones['Head']
        base = self.arm.data.bones['Head'].matrix_local; a0 = Matrix.Translation((0, 0, DROP if not self.stand else 0)) @ self.arm.matrix_basis
        return self.arm.matrix_world @ (hb.matrix @ (base.inverted() @ (a0.inverted() @ r)))


def fcurves(act):
    try: return list(act.fcurves)
    except AttributeError: return [c for l in act.layers for s in l.strips for b in s.channelbags for c in b.fcurves]


ARMS = {   # (elbow, hand) for the left side when seated, mirrored for the right: x out, y back, z up
    'desk': ((0.21, -0.20, TOP + 0.028), (0.07, -0.43, TOP + 0.028)), 'lap': ((0.25, -0.03, 0.74), (0.13, -0.28, 0.63)),
    'up': ((0.36, -0.06, 1.12), (0.33, -0.10, 1.40)), 'point': ((0.30, -0.24, 0.96), (0.36, -0.50, 1.04)),
    'belly': ((0.29, -0.05, 0.75), (0.05, -0.22, 0.76)), 'hang': ((0.23, 0.03, 0.70), (0.25, -0.05, 0.44)),
    'mouth': ((0.17, -0.25, 0.80), (0.05, -0.20, 1.02)), 'fold': ((0.24, -0.16, TOP + 0.03), (-0.06, -0.34, TOP + 0.03)),
}
# owner 2026-12-25: staring half-open eyes + wide mouth looked demonic. A real laugh squeezes the eyes shut, soft brows, smaller mouth.
LAUGH_GIRL = ({'smile_L': 0.50, 'smile_R': 0.50, 'jaw': 0.10, 'brow_up_L': 0.35, 'brow_up_R': 0.35, 'brow_sad': 0.30}, 0.42, (0.50, 0.62, 0, 0, 0, 0), None)
LAUGH_BOY = ({'smile_L': 0.50, 'smile_R': 0.50, 'jaw': 0.32, 'brow_up_L': 0.35, 'brow_up_R': 0.35, 'brow_sad': 0.30}, 0.38, (0.50, 0.62, 0, 0, 0, 0), None)
MOODS = {
    'soft':  ({'smile_L': 0.36, 'smile_R': 0.32, 'brow_up_L': 0.25, 'brow_up_R': 0.25}, 0.0, (0.10, 0.12, 0, 0, 0, 0), None),
    'hope':  ({'smile_L': 0.40, 'smile_R': 0.38, 'brow_up_L': 0.30, 'brow_up_R': 0.30, 'brow_sad': 0.35}, 0.0, (0.05, 0.08, 0, 0, 0, 0), None),
    'shy':   ({'smile_L': 0.38, 'smile_R': 0.30, 'brow_sad': 0.30, 'brow_up_L': 0.2, 'brow_up_R': 0.2}, 0.0, (0.16, 0.12, 0, 0, 0, 0), None),
    'grin':  ({'smile_L': 0.45, 'smile_R': 0.45, 'jaw': 0.5, 'brow_up_L': 0.3, 'brow_up_R': 0.3}, 0.5, (0.10, 0.2, 0, 0, 0, 0), None),
    'hurt':  ({'frown': 0.35, 'brow_sad': 0.65}, 0.0, (0.12, 0.0, 0, 0, 0, 0), None),
}


def chuckle(a, f0, f1, head, look=None, seed=1, mood='laugh', k=1.0):
    """natural laugh (owner 2026-12-25: big nodding laughs looked weird): the head drifts slowly, the shoulders shake quickly and only a little"""
    r = random.Random(seed); p1, p2 = r.uniform(0, 6), r.uniform(0, 6); f = f0; up = r.random() < 0.5; girl = bool(a.face.get('lip_ring'))
    while f <= f1:
        t = f / FPS; s = 1 if up else -1; h = head + 4 * math.sin(1.7 * t + p1)
        j = {} if mood != 'laugh' else dict(jaw=(0.92 + 0.08 * s) if girl else 0.30 + 0.03 * s)
        a.pose(f, mood, (h, 2.5 + 3 * math.sin(2.1 * t + p2) + 0.9 * s * k, -2 + 3 * math.sin(1.3 * t + p1)), look=(head if look is None else look), spine=1.0 * s * k, **j); f += 3; up = not up


def laughing(a, n, look_h, seed, pitch=5):
    """classmates: most chuckle, every third one only smiles along"""
    chuckle(a, -(seed % 3), n + 4, look_h, seed=seed, mood='soft' if seed % 3 == 0 else 'laugh', k=0.35 if seed % 3 == 0 else 1.0)


HERO = ('jake', 'mia', 'leo')
def fade(a, sat=0.62, val=0.46):
    """classmates sink into the background: darker and greyer skin, hair and clothes"""
    for m in {sl.material for o in a.objs for sl in o.material_slots if sl.material}:
        nt = m.node_tree
        for b in [x for x in nt.nodes if x.type in ('BSDF_PRINCIPLED', 'BSDF_HAIR_PRINCIPLED')]:
            inp = b.inputs['Base Color' if 'Base Color' in b.inputs else 'Color']; h = nt.nodes.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = sat; h.inputs['Value'].default_value = val
            if inp.is_linked: l = inp.links[0]; nt.links.new(l.from_socket, h.inputs['Color'])
            else: h.inputs['Color'].default_value = inp.default_value
            nt.links.new(h.outputs['Color'], inp)
            if 'Specular IOR Level' in b.inputs and not b.inputs['Specular IOR Level'].is_linked: b.inputs['Specular IOR Level'].default_value *= 0.5


# ================================================================ room
def mat(name, col, rough=0.6, metal=0.0, emit=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    return m


_mesh = {}
def box(loc, size, m, yaw=0, bev=0.005, pivot=None):
    key = (tuple(round(s, 4) for s in size), m.name)
    if key not in _mesh:
        bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.active_object; o.scale = size; bpy.ops.object.transform_apply(scale=True)
        if bev:
            b = o.modifiers.new('b', 'BEVEL'); b.width = min(bev, min(size) * 0.3); b.segments = 2; bpy.ops.object.modifier_apply(modifier='b')
        o.data.materials.append(m); _mesh[key] = o.data
    else: o = bpy.data.objects.new('box', _mesh[key]); sc.collection.objects.link(o)
    v = Vector(loc)
    if pivot is not None: v = Vector(pivot) + Matrix.Rotation(math.radians(yaw), 3, 'Z') @ (v - Vector(pivot))
    o.location = v; o.rotation_euler = (0, 0, math.radians(yaw)); return o


def build_room(chair_yaw):
    wood, metal, blue = mat('wood', (0.27, 0.19, 0.125), 0.5), mat('metal', (0.10, 0.11, 0.13), 0.35, 0.7), mat('chair', (0.07, 0.085, 0.11), 0.5)
    wall, low, white = mat('wall', (0.30, 0.345, 0.385), 0.9), mat('low', (0.125, 0.17, 0.21), 0.85), mat('trim', (0.80, 0.80, 0.78), 0.5)
    floor = mat('floor', (0.42, 0.36, 0.29), 0.38); nt = floor.node_tree; br = nt.nodes.new('ShaderNodeTexBrick'); tc = nt.nodes.new('ShaderNodeTexCoord')
    br.offset = 0; br.inputs['Scale'].default_value = 1.0; br.inputs['Brick Width'].default_value = 0.6; br.inputs['Row Height'].default_value = 0.6; br.inputs['Mortar Size'].default_value = 0.004
    br.inputs['Color1'].default_value = (0.27, 0.245, 0.215, 1); br.inputs['Color2'].default_value = (0.245, 0.22, 0.19, 1); br.inputs['Mortar'].default_value = (0.15, 0.13, 0.11, 1)
    nt.links.new(tc.outputs['Object'], br.inputs['Vector']); nt.links.new(br.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color'])
    X, F, B, Z = 3.3, -4.4, 3.9, 3.0
    bpy.ops.mesh.primitive_plane_add(size=14); bpy.context.active_object.data.materials.append(floor)
    mid, ln = (F + B) / 2, B - F
    for y, s in ((F, -1), (B, 1)): box((0, y + s * 0.05, Z / 2), (2 * X + 0.2, 0.1, Z), wall, bev=0); box((0, y - s * 0.012, 0.45), (2 * X, 0.024, 0.9), low, bev=0)
    box((-X - 0.05, mid, Z / 2), (0.1, ln, Z), wall, bev=0); box((-X + 0.012, mid, 0.45), (0.024, ln, 0.9), low, bev=0)
    # window wall (+X): sill, lintel, pillars, frames, bright sky + trees outside
    box((X + 0.05, mid, 0.475), (0.1, ln, 0.95), low, bev=0); box((X + 0.05, mid, 2.75), (0.1, ln, 0.5), wall, bev=0)
    wins = (-2.7, -0.25, 2.2); edges = [F] + [e for w in wins for e in (w - 0.95, w + 0.95)] + [B]
    for a, b in zip(edges[::2], edges[1::2]): box((X + 0.05, (a + b) / 2, 1.725), (0.1, b - a, 1.55), wall, bev=0)
    for w in wins:
        for dy in (-0.93, 0, 0.93): box((X + 0.03, w + dy, 1.725), (0.05, 0.05, 1.55), white)
        for z in (0.97, 1.9, 2.48): box((X + 0.03, w, z), (0.05, 1.9, 0.05), white)
        box((X - 0.05, w, 0.95), (0.2, 2.0, 0.035), white)
    sky = mat('sky', (0.55, 0.80, 1.0), 1, emit=1.5); tree = mat('tree', (0.17, 0.33, 0.12), 1, emit=0.4); r = random.Random(3)
    box((X + 5, mid, 2.5), (0.05, 26, 9), sky, bev=0).visible_shadow = False
    for i in range(16):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=r.uniform(0.6, 1.3), location=(X + 4 + r.uniform(-0.4, 0.4), mid - 8 + i * 1.05, r.uniform(0.1, 1.1)))
        o = bpy.context.active_object; o.data.materials.append(tree); o.visible_shadow = False
    # ceiling: only the camera sees it, so daylight still fills the room; tall blocker keeps the sun from coming over the window wall
    c = box((0, mid, Z + 0.05), (2 * X, ln, 0.1), white, bev=0); lamp = mat('lamp', (1, 0.98, 0.94), 1, emit=3)
    ghosts = [c] + [box((x, y, Z - 0.01), (0.3, 1.2, 0.03), lamp, bev=0) for x in (-1.6, 1.6) for y in (-2.6, -0.2, 2.2)]
    for o in ghosts: o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
    o = box((X + 0.05, mid, 6.1), (0.1, ln + 6, 6.2), wall, bev=0); o.visible_camera = o.visible_diffuse = o.visible_glossy = False
    # front: whiteboard + tray, scribbles, clock, teacher's desk; back: posters; right: door
    wb = mat('wboard', (0.86, 0.88, 0.89), 0.25); box((0, F + 0.03, 1.55), (3.4, 0.04, 1.25), white); box((0, F + 0.055, 1.55), (3.3, 0.02, 1.15), wb); box((0, F + 0.10, 0.93), (3.3, 0.1, 0.03), metal)
    ink = [mat('ink%d' % i, c, 0.6) for i, c in enumerate(((0.02, 0.05, 0.30), (0.45, 0.03, 0.03), (0.02, 0.22, 0.06)))]
    for i in range(16): box((r.uniform(-1.4, 1.2), F + 0.068, 1.98 - (i % 8) * 0.12), (r.uniform(0.15, 0.6), 0.004, 0.018), ink[i % 3], bev=0)
    pc = [(0.75, 0.22, 0.10), (0.06, 0.35, 0.45), (0.80, 0.52, 0.06), (0.22, 0.42, 0.12), (0.35, 0.12, 0.40), (0.72, 0.70, 0.64)]; pm = [mat('p%d' % i, tuple(0.45 * (0.55 * sum(c) / 3 + 0.45 * x) for x in c), 0.8) for i, c in enumerate(pc)]
    for i, (x, z, w, h) in enumerate(((2.5, 1.75, .6, .85), (1.7, 1.6, .5, .7), (0.95, 1.85, .62, .5), (0.1, 1.7, .55, .8), (-0.75, 1.62, .6, .6), (-1.55, 1.8, .5, .75), (-2.4, 1.7, .7, .55))):
        box((x, B - 0.02, z), (w, 0.012, h), pm[5]); box((x, B - 0.03, z + h * .08), (w * .86, 0.01, h * .62), pm[i % 5]); box((x, B - 0.036, z + h * .1), (w * .3, 0.01, w * .3), pm[(i + 2) % 5], bev=0)
        box((x, B - 0.03, z - h * .36), (w * .7, 0.01, 0.03), pm[(i + 1) % 5], bev=0)
    for i, (y, z) in enumerate(((0.9, 1.7), (1.8, 1.65), (2.8, 1.75))): box((-X + 0.02, y, z), (0.012, 0.6, 0.8), pm[5]); box((-X + 0.03, y, z + .06), (0.01, 0.5, 0.5), pm[(i + 1) % 5])
    box((-X + 0.03, -2.6, 1.05), (0.06, 1.0, 2.1), mat('door', (0.19, 0.125, 0.08), 0.5)); box((-X + 0.07, -2.6, 1.5), (0.01, 0.35, 0.6), wb)
    box((2.3, F + 0.95, 0.74), (1.3, 0.6, 0.04), wood); box((2.3, F + 0.95, 0.37), (1.2, 0.5, 0.7), low)
    # 16 desks + chairs, a few things on them
    paper, books = mat('paper', (0.82, 0.82, 0.80), 0.8), [mat('bk%d' % i, tuple(0.5 * (0.5 * sum(c) / 3 + 0.5 * x) for x in c), 0.6) for i, c in enumerate(((0.5, 0.05, 0.05), (0.05, 0.2, 0.45), (0.75, 0.45, 0.04), (0.06, 0.3, 0.12)))]
    for rw in ROWY:
        for c in COLX:
            p = seat(rw, c) + Vector((0, 0.019, 0)); d = p + Vector((0, -0.42, 0)); box(d + Vector((0, 0, TOP)), (0.75, 0.48, 0.025), wood); box(d + Vector((0, 0, 0.55)), (0.68, 0.4, 0.015), metal)
            for sx in (-.34, .34):
                for sy in (-.2, .2): box(d + Vector((sx, sy, .34)), (.025, .025, .68), metal)
            y = chair_yaw.get((rw, c), 0); cb = 0.07 if (rw, c) == (1, 4) else 0.0; box(p + Vector((0, -.12, .42)), (.42, .40, .03), blue, y, .01, p); box(p + Vector((0, .185 + cb, .68)), (.42, .025, .26), blue, y, .01, p)
            for sx in (-.19, .19):
                box(p + Vector((sx, .165 + cb, .60)), (.02, .02, .36), metal, y, pivot=p)
                for sy in (-.17, .17): box(p + Vector((sx, -.12 + sy, .21)), (.022, .022, .42), metal, y, pivot=p)
            if (rw, c) != (4, 2) and r.random() < 0.8: box(d + Vector((r.uniform(-.22, .22), -.08, TOP + .035)), (.2, .27, .035), books[r.randrange(4)], r.uniform(-25, 25))
            if r.random() < 0.6: box(d + Vector((r.uniform(-.2, .2), r.uniform(-.1, .05), TOP + .016)), (.21, .29, .003), paper, r.uniform(-30, 30), bev=0)
    for i in range(9): box((r.uniform(-2.6, 2.6), r.uniform(-2.6, 3), 0.006), (.21, .29, .003), paper, r.uniform(0, 180), bev=0)      # chaos: papers on the floor


def light(kind, loc, tgt, power, size, col):
    d = bpy.data.lights.new('l', kind); d.energy = power; d.color = col; o = bpy.data.objects.new('l', d); sc.collection.objects.link(o); o.location = loc
    if kind == 'AREA': d.size = size
    if kind == 'SUN': d.angle = math.radians(size)
    o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; return o


def daylight():
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (0.80, 0.86, 0.92, 1); b.inputs[1].default_value = 0.40
    light('SUN', (6, 1.0, 7.0), (2.3, 0, 0), 3.2, 1.5, (1.0, 0.90, 0.74))
    for y in (-2.7, -0.25, 2.2): light('AREA', (3.15, y, 1.75), (0, y, 0.7), 24, 1.5, (0.93, 0.97, 1.0))


def face_light(at, cam, k=1.0, rim=40):
    """soft key from camera-left, fill, and a back light, always around the face the shot is about (same look as the approved tests)"""
    d = (Vector(cam) - Vector(at)); d.z = 0; d.normalize(); r = Vector((-d.y, d.x, 0)); u = Vector((0, 0, 1)); p = Vector(at)
    light('AREA', p + d * 1.25 - r * 1.05 + u * 0.95, p, 72 * k, 1.4, (1.0, 0.93, 0.84)); light('AREA', p + d * 1.15 + r * 1.3 + u * 0.2, p, 22 * k, 1.8, (0.85, 0.92, 1.0))
    light('AREA', p - d * 1.0 + r * 0.8 + u * 0.9, p, rim, 0.7, (1.0, 0.97, 0.94))


def camera(at, loc, lens, fstop, move=None, n=1, focus=None):
    cd = bpy.data.cameras.new('cam'); cd.lens = lens; cd.clip_start = 0.05; co = bpy.data.objects.new('cam', cd); sc.collection.objects.link(co); sc.camera = co
    t = bpy.data.objects.new('tgt', None); sc.collection.objects.link(t); t.location = at; co.location = loc
    c = co.constraints.new('TRACK_TO'); c.target = t; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
    fo = t
    if focus: fo = focus
    cd.dof.use_dof = True; cd.dof.focus_object = fo; cd.dof.aperture_fstop = fstop
    if move:       # slow push toward the target (fraction of the distance)
        co.keyframe_insert('location', frame=1); co.location = Vector(loc) + (Vector(at) - Vector(loc)) * move; co.keyframe_insert('location', frame=n)
    return co


# ================================================================ cast + shots
def cast_all(only=None):
    A = {}
    def add(name, who, pos, **k):
        if only is None or name in only: A[name] = Actor(who, pos, name=name, **k)
    add('jake', 'jake', seat(4, 2), tee=(0.80, 0.012, 0.018), arms='desk', lean=8)
    add('mia', 'mia', seat(1, 4), yaw=42, tee=(0.78, 0.37, 0.006), arms='lap', size=0.97, lean=3)
    add('leo', 'leo', seat(1, 2), yaw=-45, tee=(0.008, 0.20, 0.90), arms='lap', lean=3)
    add('zoe', 'zoe', seat(2, 1), yaw=0, arms='desk', size=0.97); add('sam', 'sam', seat(2, 3), yaw=40, arms='lap/belly')
    add('nina', 'nina', seat(2, 4), yaw=0, arms='mouth/desk', size=0.97)
    add('max', 'max', seat(3, 1), yaw=0, arms='desk'); add('omar', 'omar', seat(3, 4), yaw=40, arms='lap/belly')
    add('ana', 'ana', seat(3, 3), yaw=0, arms='desk', size=0.96)
    add('omar2', 'omar', seat(4, 1), yaw=0, arms='belly/desk', tee=(0.30, 0.31, 0.33)); add('zoe2', 'zoe', seat(4, 3), yaw=75, arms='lap', tee=(0.50, 0.10, 0.16), size=0.96)
    add('sam2', 'sam', seat(4, 4), yaw=0, arms='desk', tee=(0.42, 0.42, 0.40))
    # out of their seats
    add('max2', 'max', (0.15, -3.55, 0), yaw=165, stand=True, arms='up/hang', tee=(0.34, 0.33, 0.30), lean=0)
    add('ana2', 'ana', (1.62, 3.0, 0), yaw=-70, stand=True, arms='belly/hang', tee=(0.04, 0.16, 0.36), size=0.96, lean=2)
    add('nina2', 'nina', (-0.35, 3.1, 0), yaw=65, stand=True, arms='hang/belly', tee=(0.42, 0.40, 0.36), size=0.97, lean=-2)
    for k, a in A.items():
        if k not in HERO: fade(a)
    return A


CHAIRS = {(1, 4): 42, (1, 1): 20, (2, 3): 40, (3, 4): 40, (4, 3): 75, (1, 2): -45, (1, 3): 10, (2, 2): -15, (3, 2): 12}
CROWD = {'zoe': 60, 'sam': 40, 'nina': 0, 'max': 20, 'omar': 60, 'ana': 35, 'omar2': 25, 'zoe2': 100, 'sam2': 50, 'max2': 140, 'ana2': -90, 'nina2': 80, 'leo': -60, 'mia': 140, 'jake': -10}
J, M, L = seat(4, 2), seat(1, 4), seat(1, 2)
J2M, M2J, M2L, L2M = heading(J, M), heading(M, J), heading(M, L), heading(L, M)


def shot(name):
    """returns (frames, still frame); builds poses + camera"""
    n = {'wide': 48, 's1': 36, 's2': 48, 's3': 36, 's4a': 42, 's4b': 36, 's5': 48, 's6': 60, 's7': 52, 's8': 96, 's9': 30, 's10': 24}[name]
    A = cast_all(); acted = set()
    def act(a): acted.add(a); return A[a]
    def crowd():
        for i, (k, a) in enumerate(A.items()):
            if k not in acted: laughing(a, n, CROWD[k], 11 + i)
    def close(a, f, az, dist, lens, up=0.04, fstop=2.8, push=0.05, drop=0.035, k=1.0, rim=40):
        """camera at world heading `az` as seen from the face"""
        sc.frame_set(f); e = A[a].eye(); hc = A[a].bone('Head') + Vector((0, 0, 0.10)); r = math.radians(az); e = Vector((*e.lerp(hc, 0.65).xy, e.z)); dist += 0.06; at = e + Vector((0, 0, -drop)); loc = e + Vector((math.sin(r) * dist, -math.cos(r) * dist, up))
        camera(at, loc, lens, fstop, push, n); face_light(at, loc, k, rim)
    def spot(p):
        o = bpy.data.objects.new('fo', None); sc.collection.objects.link(o); o.location = p; return o
    def hide(*ks): [setattr(o, 'hide_render', True) for k in ks for o in A[k].objs]
    def open_front():      # camera stands where the front wall is
        for o in sc.objects:
            if o.type == 'MESH' and (o.location.y < -4.15 or (o.location - Vector((2.3, -3.45, 0.5))).length < 0.5): o.hide_render = True
        hide('max2')
    def heroes_lit():
        for k in HERO: e = A[k].eye(); light('AREA', e + Vector((-0.5, -1.0, 0.9)), e, 26, 0.7, (1, 0.96, 0.9))
    def behind(f, who, push, lens, side):
        """over Jake's shoulder: the back of his head on one side, the one(s) he looks at sharp"""
        hide('ana2', 'nina2'); sc.frame_set(f); je, me, le = (A[k].eye() for k in ('jake', 'mia', 'leo')); tg = me if who == 'mia' else me.lerp(le, 0.5); d = (je - tg); d.z = 0; d.normalize(); r = Vector((-d.y, d.x, 0))
        at = tg + r * (0.33 if who == 'mia' else 0.34) + Vector((0, 0, -0.16)); loc = je + d * 1.42 - r * (0.27 if who == 'mia' else 0.31) + Vector((0, 0, 0.15)); camera(at, loc, lens, 5.0, push, n, focus=spot(tg)); face_light(tg, je, 0.7 if who == 'mia' else 1.0, 25)
    def front(f, lens, push):
        """past Mia's shoulder: Jake sharp behind her, eyes on her"""
        sc.frame_set(f); je, me = A['jake'].eye(), A['mia'].eye(); d = (me - je); d.z = 0; d.normalize(); r = Vector((-d.y, d.x, 0))
        at = je + r * 0.10 + Vector((0, 0, -0.12)); loc = me + d * 1.75 + r * 0.125 + Vector((0, 0, 0.16)); camera(at, loc, lens, 5.0, push, n, focus=spot(je)); face_light(je, me, 1.0, 30); hide('max2')
    def pair(f, k, lens, push):
        """Mia and Leo from the front of the room; k = 1: from the line through Jake, so he sits in the gap"""
        hide('max2'); sc.frame_set(f); je, me, le = (A[x].eye() for x in ('jake', 'mia', 'leo')); mid = me.lerp(le, 0.5); d = mid - je; d.z = 0; d.normalize(); d = (Vector((0, -1, 0)) * (1 - k) + d * k).normalized()
        camera(mid + Vector((0, 0, -0.10)), mid + d * 1.95 + Vector((0, 0, 0.12)), lens, 5.0, push, n, focus=spot(me.lerp(le, 0.5))); face_light(mid, mid + d, 1.0, 30)
    still = n // 2
    if name == 'wide':
        crowd(); still = 12; sc.frame_set(12)
        for a, h in (('mia', None), ('leo', None)): pass
        camera((0.0, -1.2, 0.95), (0.35, 3.75, 2.15), 27, 8); light('AREA', (0, 1.5, 2.9), (0, -1.5, 0.8), 60, 3, (1, 0.96, 0.9))
    elif name == 's1':      # hook: the whole class is laughing, Jake in the middle of them; his laugh fades and he turns to her
        j = act('jake'); chuckle(j, 1, 14, 0, seed=4)
        j.pose(20, 'grin', (-4, 4, -3), look=J2M, lids=(0.05, 0.12), jaw=0.3, grin=0.3); j.pose(28, 'soft', (-20, 2, -3), look=J2M); j.pose(36, 'soft', (-26, 1, -3), look=J2M)
        crowd(); still = 5; sc.frame_set(5); e = A['jake'].eye(); at = e + Vector((-0.05, 0, -0.12)); hide('max2')      # starts on the whole class, glides in to him
        camera(at, (-0.85, -4.2, 1.85), 36, 8, 0.56, n, focus=spot(e)); heroes_lit()
    elif name == 's2':      # over his shoulder: he is turned to her, she is the sharp one
        j = act('jake'); j.pose(1, 'soft', (J2M + 8, 1, -2), look=J2M); j.pose(48, 'hope', (J2M + 2, 2, -4), look=J2M)
        m = act('mia'); chuckle(m, 1, 50, 100, seed=3)
        crowd(); still = 13; behind(13, 'mia', 0.08, 92, 0.10)
    elif name == 's3':      # the other way round: her in front (soft), him behind, looking straight at her
        j = act('jake'); j.pose(1, 'soft', (J2M + 6, 1, -2), look=J2M); j.pose(14, 'hope', (J2M + 4, 2, -4), look=J2M); j.pose(36, 'hope', (J2M + 2, 3, -6), look=J2M, smile_L=0.5, smile_R=0.48); j.blinks(9)
        m = act('mia'); chuckle(m, 1, 13, 102, seed=5); m.pose(36, 'soft', (98, 1, -2), look=95)
        crowd(); hide('sam'); still = 24; front(24, 112, 0.05)
    elif name == 's4a':     # everybody in one picture: Mia left, Leo right, Jake at the back can only look one way
        j = act('jake'); j.pose(1, 'soft', (J2M + 4, 1, -3), look=J2M); j.pose(42, 'hope', (J2M + 2, 2, -5), look=J2M); j.blinks(20)
        chuckle(act('mia'), 1, 44, 20, seed=2); chuckle(act('leo'), 1, 44, -12, seed=6)
        crowd(); still = 20; open_front(); at = Vector((-0.66, 0.5, 1.02)); loc = Vector((-0.72, -6.4, 1.75)); camera(at, loc, 26, 8, 0.07, n); heroes_lit()
    elif name == 's4b':     # "make them laugh": Mia laughing in front, Jake behind her in red, watching
        chuckle(act('mia'), 1, 38, -22, seed=9); j = act('jake'); j.pose(1, 'hope', (J2M, 1, -3), look=J2M); j.pose(36, 'hope', (J2M - 2, 3, -6), look=J2M, smile_L=0.5, smile_R=0.48); j.blinks(16)
        crowd(); hide('max2', 'leo'); still = 13; sc.frame_set(13); je, me = A['jake'].eye(), A['mia'].eye(); d = (me - je); d.z = 0; d.normalize(); r = Vector((-d.y, d.x, 0))
        loc = me + d * 1.45 + r * 0.34 + Vector((0, 0, 0.10)); at = me + r * 0.115 + Vector((0, 0, -0.09)); camera(at, loc, 46, 7.0, 0.06, n, focus=spot(me)); face_light(me, loc, 0.8, 30); face_light(je, me, 0.8, 25)
    elif name == 's5':      # "watch their eyes": the laugh ends, her eyes open and slide to one side
        m = act('mia'); chuckle(m, 1, 9, 20, seed=8); m.pose(15, 'grin', (21, 1, -3), look=20, jaw=0.3, grin=0.3, lids=(0.1, 0.15))
        m.pose(22, 'soft', (22, 0, -2), look=20); m.pose(30, 'soft', (26, 0, -2), look=M2L - 24); m.pose(48, 'shy', (40, 0, -4), look=M2L - 10, smile_L=0.46, smile_R=0.42); m.blinks(19)
        crowd(); still = 40; close('mia', 26, 30, 0.72, 66, rim=18, push=0.10, k=0.78)
    elif name == 's6':      # she turns, and the camera swings along her look, past Jake at the back, to Leo smiling at her
        j = act('jake'); j.pose(1, 'hope', (J2M + 6, 2, -4), look=J2M); j.pose(60, 'soft', (J2M + 8, 0, -1), look=J2M)
        m = act('mia'); m.pose(1, 'soft', (18, 0, -2), look=30); m.pose(12, 'soft', (24, 0, -2), look=60); m.pose(28, 'shy', (62, 1, -5), look=M2L, smile_L=0.55, smile_R=0.5); m.pose(60, 'shy', (66, 2, -7), look=M2L, smile_L=0.6, smile_R=0.55); m.blinks(20)
        l = act('leo'); l.pose(1, 'soft', (-30, 0, 2), look=-40); l.pose(20, 'soft', (-48, 1, 3), look=L2M); l.pose(38, 'grin', (-62, 3, 6), look=L2M, jaw=0.3, grin=0.35); l.pose(60, 'soft', (-64, 1, 5), look=L2M, smile_L=0.55, smile_R=0.5)
        crowd(); still = 26; hide('max2'); sc.frame_set(1); me, le = A['mia'].eye(), A['leo'].eye(); loc = Vector((-0.62, -4.12, me.z + 0.06))
        co = camera(me, loc, 47, 3.2); t = co.constraints[0].target; dn = Vector((0, 0, -0.08))          # the camera follows her look across the empty desk to him
        for f, p in ((1, me), (20, me), (38, le), (60, le)): t.location = p + dn; t.keyframe_insert('location', frame=f)
        face_light(me, loc, 0.9, 30); face_light(le, loc, 0.9, 30)
    elif name == 's7':      # what Jake sees: the two of them, only looking at each other
        m = act('mia'); m.pose(1, 'shy', (66, 1, -5), look=M2L, smile_L=0.58, smile_R=0.52); m.pose(20, 'shy', (62, -5, -6), look=(M2L - 8, -14), lids=(0.25, 0.12)); m.pose(38, 'shy', (68, 1, -7), look=M2L, smile_L=0.62, smile_R=0.56); m.pose(52, 'shy', (69, 1, -7), look=M2L, smile_L=0.62, smile_R=0.56); m.blinks(17)
        l = act('leo'); l.pose(1, 'soft', (-62, 1, 4), look=L2M, smile_L=0.5, smile_R=0.46); l.pose(26, 'grin', (-66, 4, 7), look=L2M, jaw=0.35, grin=0.4); l.pose(52, 'soft', (-68, 1, 5), look=L2M, smile_L=0.55, smile_R=0.5)
        j = act('jake'); j.pose(1, 'soft', (J2M + 14, 0, 0), look=J2M, smile_L=0.1, smile_R=0.1, brow_sad=0.4); j.pose(52, 'hurt', (J2M + 14, -3, 2), look=J2M)
        crowd(); still = 34; hide('ana2', 'nina2', 'max2'); sc.frame_set(34); je, me, le = (A[k].eye() for k in ('jake', 'mia', 'leo'))      # Jake's head right between the two of them
        loc = Vector((1.18, 3.62, je.z + 0.17)); at = Vector((-0.66, -2.0, me.z - 0.14)); camera(at, loc, 33.5, 5.0, 0.05, n, focus=spot(me.lerp(le, 0.5))); face_light(me, (0, -1, 1.2), 0.9, 30); face_light(le, (0, -1, 1.2), 0.9, 30)
    elif name == 's8':      # the smile dies; down at the desk; one last look up; gives up
        j = act('jake'); j.pose(1, 'hope', (-24, 2, -4), look=J2M); j.pose(16, 'soft', (-22, 1, -3), look=J2M, smile_L=0.2, smile_R=0.2, brow_sad=0.3); j.pose(34, 'hurt', (-20, -2, -2), look=J2M)
        j.pose(52, 'sad', (-2, -16, 3), look=(0, -22)); j.pose(66, 'sad', (0, -17, 4), look=(0, -22)); j.pose(76, 'hurt', (-16, -8, 0), look=(J2M, 4), brow_sad=1.0); j.pose(84, 'hurt', (-16, -8, 0), look=(J2M, 4), brow_sad=1.1); j.pose(96, 'sad', (6, -15, 5), look=(10, -18)); j.blinks(44, 71)
        crowd(); still = 60; close('jake', 34, 8, 0.90, 60, push=0.10, drop=0.06)
    elif name == 's9':      # twist: he has looked away, and she glances at him
        j = act('jake'); j.pose(1, 'sad', (22, -20, 5), look=(20, -18)); j.pose(30, 'sad', (24, -21, 6), look=(20, -18))
        m = act('mia'); m.pose(1, 'soft', (M2L + 10, 0, -3), look=M2L); m.pose(9, 'soft', (M2J - 20, -1, -4), look=M2J); m.pose(21, 'shy', (M2J - 16, -2, -5), look=M2J); m.pose(28, 'soft', (M2L + 14, 0, -3), look=M2L)
        [setattr(o, 'hide_render', True) for k in ('ana2', 'nina2') for o in A[k].objs]      # they would stand in front of the lens
        crowd(); still = 16; sc.frame_set(16); me, je = A['mia'].eye(), A['jake'].eye(); d = (je - me).normalized(); r = Vector((-d.y, d.x, 0))
        at = me + r * 0.52 + Vector((0, 0, -0.12)); fo = bpy.data.objects.new('fo', None); sc.collection.objects.link(fo); fo.location = me
        camera(at, je + d * 1.45 - r * 0.27 + Vector((0, 0, 0.16)), 68, 5.6, 0.03, n, focus=fo); face_light(me, je, 0.9, 25)
    elif name == 's10':     # a beat too late he looks up again: she has turned away
        j = act('jake'); j.pose(1, 'sad', (4, -15, 4), look=(6, -18)); j.pose(10, 'hurt', (-18, -3, -2), look=J2M, brow_sad=0.9); j.pose(24, 'hurt', (-20, -2, -2), look=J2M)
        crowd(); still = 18; close('jake', 18, 12, 0.92, 60)
    return n, still, A


def use_device():
    sc.cycles.device = 'CPU'
    if os.environ.get('CYCLES_DEVICE') != 'GPU': return
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for t in ('OPTIX', 'CUDA'):
        try: prefs.compute_device_type = t; prefs.get_devices()
        except Exception: continue
        g = [d for d in prefs.devices if d.type == t]
        if g:
            for d in prefs.devices: d.use = d.type == t
            sc.cycles.device = 'GPU'; print('DEVICE', t, len(g), flush=True); return
    print('DEVICE CPU (no GPU found)', flush=True)


name, _, fr = WHAT.partition(':')
build_room(CHAIRS); daylight(); n, still, A = shot(name)
sc.render.engine = 'CYCLES'; use_device(); sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'
sc.cycles.max_bounces = 6; sc.cycles.diffuse_bounces = 2; sc.cycles.sample_clamp_indirect = 4
sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.resolution_percentage = 100; sc.render.fps = FPS; sc.render.use_persistent_data = MODE == 'anim'
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'Medium High Contrast'; sc.view_settings.exposure = -0.15
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 92; sc.render.filepath = OUT
if MODE == 'still': sc.frame_set(int(fr) if fr else still); bpy.ops.render.render(write_still=True)
else:
    a, b = (int(x) for x in argv[4].split('-')) if len(argv) > 4 else (1, n)
    sc.frame_start, sc.frame_end = a, b; sc.frame_step = int(os.environ.get('STEP', 1)); bpy.ops.render.render(animation=True)
print('DONE', OUT)
