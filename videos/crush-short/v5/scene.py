"""Crush Short v5: the classroom, with Jake / Mia / Leo and classmates (all saved by tools/jake3d/jake_scene.py `export`).
Run:  python scene.py -- <blends dir> still <shot>[:frame] <out.jpg>      one picture
      python scene.py -- <blends dir> anim <shot> <out prefix> [a-b]      frames
env: ANIM_SET=WxHxSAMPLES, STEP=n, CYCLES_DEVICE=GPU
Room: students face -Y (the board). Seen from the back, column 1 is on the left (= +X, windows), column 4 on the right (door).
Owner's plan: Leo row 1 col 1, Mia row 1 col 4, Jake row 4 col 2, 16 desks. All angles are world headings: 0 = facing the board, +90 = facing the windows."""
import bpy, sys, os, math, json, random
from mathutils import Vector, Matrix, Quaternion
import numpy as np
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
SHOULDERS = ('LeftShoulder', 'RightShoulder')
def spring(u, hz, zeta, dt=1 / 24, sub=6):
    """follow u (frames x dims) like a weight on a spring: soft start, small overshoot, settle"""
    w = 2 * math.pi * hz; x = u[0].copy(); v = np.zeros_like(x); out = np.empty_like(u); h = dt / sub
    for i in range(len(u)):
        for _ in range(sub): v += (w * w * (u[i] - x) - 2 * zeta * w * v) * h; x = x + v * h
        out[i] = x
    return out


def shift(u, k):      # k > 0: earlier by k frames
    i = np.clip(np.arange(len(u)) + k, 0, len(u) - 1); return u[i]


def dense(fc, F, v):
    p = fc.keyframe_points; p.clear(); p.add(len(F)); p.foreach_set('co', np.stack([F, v], 1).astype(np.float32).ravel())
    for k in p: k.interpolation = 'LINEAR'
    fc.update()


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
        if who == 'mia': self.polish(N)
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
        self.base = {b: self.arm.pose.bones[b].matrix_basis.copy() for b in self.bones}; self.shake = []
        for b in SHOULDERS: self.arm.pose.bones[b].rotation_mode = 'QUATERNION'
        self.inv = {b: (self.arm.matrix_world @ self.arm.pose.bones[b].matrix).to_3x3().normalized().inverted() for b in self.bones + SHOULDERS}
        self.place()

    def polish(self, N):
        """2026-12-25, seen only at full size: the wet layer mirrored the room (slit pupils), and the lip colour stayed flat under a smile's raised corners"""
        L = N.id_data.links; bs = N['Principled BSDF']; bs.inputs['Coat Roughness'].default_value = 0.42
        for n in N:
            if n.type == 'MIX' and n.data_type == 'FLOAT' and abs(n.inputs['B'].default_value - 0.25) < 1e-4: n.inputs['B'].default_value = 0.6
        cut = [n for n in N if n.type == 'MATH' and n.operation == 'LESS_THAN' and any(not i.is_linked and abs(i.default_value - 0.97) < 1e-4 for i in n.inputs[:2])][0]
        u = cut.inputs[0].links[0].from_node.inputs[0].links[0].from_socket
        mid = [n for n in N if n.type == 'MATH' and n.operation == 'SUBTRACT' and not n.inputs[1].is_linked and abs(n.inputs[1].default_value - (sum(self.face['mouth'][k][1] for k in 'LR') / 2 - 0.0035)) < 2e-5][0]
        sq = N.new('ShaderNodeMath'); sq.operation = 'MULTIPLY'; L.new(u, sq.inputs[0]); L.new(u, sq.inputs[1])
        up = N.new('ShaderNodeMath'); up.operation = 'MULTIPLY_ADD'; L.new(sq.outputs[0], up.inputs[0]); up.inputs[1].default_value = 0.0045; up.inputs[2].default_value = mid.inputs[1].default_value
        L.new(up.outputs[0], mid.inputs[1])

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

    def life(self, n, seed):
        """owner 2026-12-25 "movement is blocky": every part used to start and stop on the same frame. Eyes now lead, the head follows, the back
        drags behind and settles (springs), brows move before the mouth; plus breathing, tiny drift, eye darts, and a real ha-ha-ha shake for laughs."""
        F = np.arange(-12, n + 7); t = F / FPS; rg = np.random.default_rng(seed); X, Y, Z = Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))
        def wob(*hz): return sum(np.sin(2 * math.pi * h * t + rg.uniform(0, 6.28)) / (1 + i) for i, h in enumerate(hz))
        ha, lean = np.zeros(len(F)), np.zeros(len(F)); off = rg.uniform(0, 0.5)
        for f0, f1, k in self.shake:
            # owner 2026-12-26 "shakes aggressively and robotically": it was an even 4.6 Hz buzz. Now separate soft breaths: uneven gaps, each weaker than the last, then an inhale
            on = np.clip((F - f0) / 5, 0, 1) * np.clip((f1 - F) / 8, 0, 1) * k; s = f0 / FPS - (off if f0 < 2 else 0); stop = min(f1 / FPS, F[-1] / FPS)
            while s < stop:
                m = int(rg.integers(3, 6)); g = 1.0
                for _ in range(m):
                    u = t - s; ha += on * g * rg.uniform(.75, 1.1) * np.where(u < 0, np.exp(-(u / .050) ** 2), np.exp(-(u / .105) ** 2)); s += rg.uniform(.21, .33); g *= .80
                gap = rg.uniform(.45, .75); lean += on * np.exp(-((t - s - gap / 2) / (gap * .55)) ** 2); s += gap
        hb = np.interp(t - 0.06, t, ha)      # the head follows the chest a moment later
        breath = wob(0.27); D = {'Spine02': (0.5 * breath + 1.1 * lean - 0.45 * ha, 0.7 * wob(0.21, 0.5), 0.6 * wob(0.17, 0.4)), 'Spine01': (0.5 * breath + 0.8 * lean - 0.35 * ha, 0.4 * wob(0.3), 0),
             'neck': (0.4 * wob(0.31, 0.8), 0.5 * wob(0.23), 0.7 * wob(0.26, 0.7)), 'Head': (0.6 * wob(0.37, 0.9) + 1.5 * lean - 0.55 * hb, 0.8 * wob(0.29, 0.6), 0.9 * wob(0.33, 0.8)), 'LeftShoulder': (0, -0.7 * breath - 1.0 * ha, 0), 'RightShoulder': (0, 0.7 * breath + 1.0 * ha, 0)}
        act = self.arm.animation_data.action; by = {}
        for b in SHOULDERS: self.arm.pose.bones[b].keyframe_insert('rotation_quaternion', frame=1)
        for c in fcurves(act):
            if c.data_path.endswith('rotation_quaternion'): by.setdefault(c.data_path.split('"')[1], {})[c.array_index] = c
        lag = {'Head': (2, 2.7, .62), 'neck': (1, 2.4, .66), 'Spine01': (-1, 1.9, .7), 'Spine02': (-2, 1.7, .72)}
        for b, cs in by.items():
            q = np.stack([[cs[i].evaluate(f) for i in range(4)] for f in F])
            for i in range(1, len(q)):
                if q[i] @ q[i - 1] < 0: q[i] *= -1
            k, hz, ze = lag.get(b, (0, 2.0, .78)); q = spring(shift(q, k), hz, ze); q /= np.linalg.norm(q, axis=1, keepdims=True)
            if b in D:
                dx, dy, dz = (np.broadcast_to(np.radians(-v if j == 0 else v), len(F)) for j, v in enumerate(D[b])); ax = [self.inv[b] @ a for a in (X, Y, Z)]
                q = np.array([Quaternion(q[i]) @ Quaternion(ax[0], dx[i]) @ Quaternion(ax[1], dy[i]) @ Quaternion(ax[2], dz[i]) for i in range(len(F))])
            for i in range(4): dense(cs[i], F, q[:, i])
        for c in fcurves(self.body.data.shape_keys.animation_data.action):
            nm = c.data_path.split('"')[1]; u = np.array([[c.evaluate(f)] for f in F]); k = 3 if nm.startswith('brow') else 1 if nm == 'smile_R' else 2
            v = np.maximum(0, spring(shift(u, k), 3.2, .8)[:, 0]); v = v * (1 + 0.16 * ha) if nm == 'jaw' else v * (1 + 0.05 * lean) if nm.startswith('smile') else v; dense(c, F, v)
        for c in fcurves(self.N.id_data.animation_data.action):
            nm = c.data_path.split('"')[1]
            if nm in ('LOOK_X', 'LOOK_Z'):
                u = shift(np.array([c.evaluate(f) for f in F]), 3); hold = np.repeat(rg.uniform(-1, 1, len(F) // 11 + 1), 11)[:len(F)]; dense(c, F, np.clip(u + hold * (0.03 if nm == 'LOOK_X' else 0.02), -1, 1))
            elif nm == 'GRIN': u = np.array([[c.evaluate(f)] for f in F]); dense(c, F, np.maximum(0, spring(shift(u, 2), 3.2, .85)[:, 0]) * (1 + 0.08 * ha))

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


def chuckle(a, f0, f1, head, look=None, seed=1, mood='laugh', k=1.0, arms=None, spine=0.0, pitch=2.5, **over):
    """natural laugh: only the slow drift is posed here, the ha-ha-ha shake of chest and shoulders is added in life()"""
    r = random.Random(seed); p1, p2 = r.uniform(0, 6), r.uniform(0, 6); fs = list(range(f0, f1, 7)) + [f1]
    for f in fs:
        t = f / FPS; a.pose(f, mood, (head + 5 * math.sin(1.7 * t + p1), pitch + 3 * math.sin(2.1 * t + p2), -2 + 4 * math.sin(1.3 * t + p1)), look=(head if look is None else look), spine=spine, arms=arms, **over)
    a.shake.append((f0 if f0 > 1 else -12, f1 if f1 <= 200 else 999, k))


def laughing(a, n, look_h, seed, pitch=5):
    """classmates: most chuckle, every third one only smiles along"""
    chuckle(a, -(seed % 3), n + 6, look_h, seed=seed, mood='soft' if seed % 3 == 0 else 'laugh', k=0.35 if seed % 3 == 0 else 1.0)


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


def camera(at, loc, lens, fstop, move=None, n=1, focus=None, keys=None, whip=(0, 0), hand=1.0):
    """keys = [(frame, loc, at, lens)]: one flowing move with a little hand-held life. whip = (in, out) degrees: the shot starts / ends inside a
    fast pan to the left, so two shots join in the blur. focus = object, point, or [(frame, point)] to pull focus."""
    cd = bpy.data.cameras.new('cam'); cd.clip_start = 0.05; co = bpy.data.objects.new('cam', cd); sc.collection.objects.link(co); sc.camera = co
    t = bpy.data.objects.new('tgt', None); sc.collection.objects.link(t); c = co.constraints.new('TRACK_TO'); c.target = t; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
    if not keys: keys = [(1, loc, at, lens), (n, Vector(loc) + (Vector(at) - Vector(loc)) * (move or 0), at, lens)]
    F = np.arange(-1, n + 3); fk = [k[0] for k in keys]; V = np.array([[*k[1], *k[2], k[3]] for k in keys], float); P = np.empty((len(F), 7))
    for i, f in enumerate(F):
        j = max(0, min(len(fk) - 2, sum(f >= x for x in fk) - 1)); u = max(0, min(1, (f - fk[j]) / (fk[j + 1] - fk[j]))); e = u * u * (3 - 2 * u); u = e * 0.75 + u * 0.25; P[i] = V[j] * (1 - u) + V[j + 1] * u
    if len(keys) > 2: P = spring(shift(P, 3), 1.9, .95)
    s = F / FPS; dist = np.linalg.norm(P[:, 3:6] - P[:, :3], axis=1); w = lambda h, p: np.sin(2 * math.pi * h * s + p) + 0.5 * np.sin(2 * math.pi * h * 2.3 * s + 2 * p)
    for a, (h, p) in enumerate(((.45, 1), (.38, 2.5), (.52, 4))): P[:, a] += 0.004 * hand * w(h, p); P[:, 3 + a] += 0.0035 * hand * dist * w(h * 1.2, p + 1)
    ang = np.radians(whip[1]) * np.clip((F - (n - 6)) / 6, 0, 1.4) ** 2.2 - np.radians(whip[0]) * np.clip(1 - (F - 1) / 8, 0, 1.3) ** 2.6
    for i, f in enumerate(F):
        l = Vector(P[i, :3]); co.location = l; t.location = l + Matrix.Rotation(ang[i], 3, 'Z') @ (Vector(P[i, 3:6]) - l); cd.lens = P[i, 6]
        co.keyframe_insert('location', frame=int(f)); t.keyframe_insert('location', frame=int(f)); cd.keyframe_insert('lens', frame=int(f))
    if focus is None: focus = [(1, keys[0][2]), (n, keys[-1][2])] if len(keys) > 2 else at
    if isinstance(focus, (Vector, tuple)): focus = [(1, focus)]
    if isinstance(focus, list):
        fo = bpy.data.objects.new('fo', None); sc.collection.objects.link(fo)
        for f, p in focus: fo.location = p; fo.keyframe_insert('location', frame=f)
    else: fo = focus
    cd.dof.use_dof = True; cd.dof.focus_object = fo; cd.dof.aperture_fstop = fstop; return co


# ================================================================ cast + shots
def cast_all(only=None):
    A = {}; away = name == 's9'
    def add(name, who, pos, **k):
        if only is None or name in only: A[name] = Actor(who, pos, name=name, **k)
    add('jake', 'jake', seat(4, 2), yaw=40 if away else 0, tee=(0.80, 0.012, 0.018), arms='lap' if away else 'desk', lean=12 if away else 8)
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


SHOT_LEN = {'s1': 48, 's2': 40, 's3': 36, 's4': 82, 's5': 44, 's6': 56, 's7': 30, 's8': 58, 's9': 36}      # keep in step with edit.py
def shot(name):
    """returns (frames, still frame); builds poses + camera"""
    n = SHOT_LEN.get(name, 48)
    A = cast_all(); acted = set()
    def act(a): acted.add(a); return A[a]
    def crowd():
        for i, (k, a) in enumerate(A.items()):
            if k not in acted: laughing(a, n, CROWD[k], 11 + i)
            a.life(n, 31 + i)
    def close(a, f, az, dist, lens, up=0.04, fstop=2.8, push=0.05, drop=0.035, k=1.0, rim=40):
        """camera at world heading `az` as seen from the face"""
        sc.frame_set(f); e = A[a].eye(); hc = A[a].bone('Head') + Vector((0, 0, 0.10)); r = math.radians(az); e = Vector((*e.lerp(hc, 0.65).xy, e.z)); dist += 0.06; at = e + Vector((0, 0, -drop)); loc = e + Vector((math.sin(r) * dist, -math.cos(r) * dist, up))
        camera(at, loc, lens, fstop, push, n); face_light(at, loc, k, rim)
    def spot(p):
        o = bpy.data.objects.new('fo', None); sc.collection.objects.link(o); o.location = p; return o
    def hide(*ks): [setattr(o, 'hide_render', True) for k in ks for o in A[k].objs]
    def open_front():      # camera stands where the front wall is
        for o in sc.objects:
            if o.name.startswith('art_wb') or o.type == 'MESH' and (o.location.y < -4.15 or (o.location - Vector((2.3, -3.45, 0.5))).length < 0.5): o.hide_render = True
        hide('max2')
    def heroes_lit():
        for k in HERO: e = A[k].eye(); light('AREA', e + Vector((-0.5, -1.0, 0.9)), e, 26, 0.7, (1, 0.96, 0.9))
    still = n // 2
    if name == 'wide':
        crowd(); still = 12; sc.frame_set(12)
        for a, h in (('mia', None), ('leo', None)): pass
        camera((0.0, -1.2, 0.95), (0.35, 3.75, 2.15), 27, 8); light('AREA', (0, 1.5, 2.9), (0, -1.5, 0.8), 60, 3, (1, 0.96, 0.9))
    elif name == 's1':      # HOOK: we fly in on Jake laughing with everybody; his laugh catches, his eyes snap to one side and the camera whips after them
        A['ana2'].pos = Vector((1.10, 2.90, 0)); A['ana2'].yaw = -25; A['nina2'].pos = Vector((0.42, 3.15, 0)); A['nina2'].yaw = 25; [A[k].place() for k in ('ana2', 'nina2')]
        for k, h, sd, ar in (('ana2', -15, 3, 'mouth/belly'), ('nina2', 20, 8, 'belly/point')): chuckle(act(k), 1, 54, h, seed=sd, k=1.4, arms=ar, spine=5)
        j = act('jake'); chuckle(j, 1, 24, -8, seed=4, k=1.0, pitch=6, jaw=0.42, grin=0.5); j.pose(30, 'grin', (0, 4, -3), look=J2M, lids=(0.0, 0.05), jaw=0.3, grin=0.3); j.pose(37, 'soft', (-22, 2, -4), look=J2M, lids=(0, 0)); j.pose(48, 'soft', (-30, 1, -4), look=J2M, lids=(0, 0))
        crowd(); still = 6; hide('max2'); sc.frame_set(12); e = A['jake'].eye(); dn = Vector((0, 0, -0.10))
        camera(0, 0, 0, 4.5, n=n, whip=(0, 75), focus=e, keys=[(1, e + Vector((-0.62, -1.50, 0.26)), e + Vector((0.02, 0, -0.13)), 34), (18, e + Vector((-0.20, -1.05, 0.08)), e + dn, 36), (48, e + Vector((-0.10, -0.88, 0.05)), e + dn * 0.7, 38)])
        face_light(e, e + Vector((-0.2, -1, 0.1)), 1.0, 45); [light('AREA', A[k].eye() + Vector((0, -1.0, 0.8)), A[k].eye(), 14, 0.8, (1, 0.96, 0.9)) for k in ('ana2', 'nina2')]
    elif name == 's2':      # the whip lands on her, over his shoulder, and closes in: she is who he looks at
        j = act('jake'); j.pose(1, 'soft', (J2M + 8, 1, -2), look=J2M); j.pose(40, 'hope', (J2M + 2, 2, -5), look=J2M)
        m = act('mia'); chuckle(m, 1, 48, 96, seed=3, k=1.2)
        crowd(); hide('ana2', 'nina2'); still = 26; sc.frame_set(16); je, me = A['jake'].eye(), A['mia'].eye(); d = je - me; d.z = 0; d.normalize(); q = Vector((-d.y, d.x, 0)); loc = je + d * 1.42 - q * 0.27 + Vector((0, 0, 0.15))
        camera(0, 0, 0, 5.0, n=n, whip=(75, 0), focus=me, keys=[(1, loc, me + q * 0.36 + Vector((0, 0, -0.18)), 72), (22, loc - d * 0.10, me + q * 0.20 + Vector((0, 0, -0.14)), 125), (40, loc - d * 0.16, me + q * 0.17 + Vector((0, 0, -0.12)), 140)]); face_light(me, je, 0.7, 25)
    elif name == 's3':      # the other way round: past her, to him, already smiling at her
        j = act('jake'); j.pose(1, 'soft', (J2M + 10, 0, -1), look=J2M); j.pose(12, 'soft', (J2M + 4, -2, -6), look=J2M, smile_L=0.4, smile_R=0.36, spine=3); j.pose(30, 'hope', (J2M, 4, -9), look=J2M, smile_L=0.56, smile_R=0.52, spine=5); j.blinks(9)
        m = act('mia'); chuckle(m, 1, 42, 100, seed=5)
        crowd(); hide('sam', 'max2'); still = 26; sc.frame_set(24); je, me = A['jake'].eye(), A['mia'].eye(); d = me - je; d.z = 0; d.normalize(); q = Vector((-d.y, d.x, 0)); loc = me + d * 1.75 + q * 0.125 + Vector((0, 0, 0.16))
        camera(0, 0, 0, 5.0, n=n, focus=je, keys=[(1, loc, je + q * 0.12 + Vector((0, 0, -0.14)), 88), (36, loc - d * 0.35, je + q * 0.05 + Vector((0, 0, -0.08)), 150)]); face_light(je, me, 1.0, 30)
    elif name == 's4':      # one flight: the whole class (Mia left, Leo right, Jake far back) and in to Mia, who bursts out laughing at "make them laugh"; Jake behind her
        j = act('jake'); j.pose(1, 'soft', (J2M + 4, 1, -3), look=J2M); j.pose(40, 'hope', (J2M + 2, 2, -5), look=J2M); j.pose(82, 'hope', (J2M - 2, 4, -8), look=J2M, smile_L=0.55, smile_R=0.5); j.blinks(20, 62)
        m = act('mia'); ar = os.environ.get('MIAARMS', 'fold'); m.pose(1, 'soft', (30, 0, -3), look=30, arms=ar); m.pose(24, 'soft', (12, 1, -5), look=4, arms=ar); m.pose(40, 'grin', (-4, 0, -4), look=-8, jaw=0.25, grin=0.25, arms=ar)
        chuckle(m, 53, 90, -14, seed=9, k=1.0, spine=3, pitch=6, arms=ar); chuckle(act('leo'), 1, 90, -12, seed=6)
        crowd(); still = 64; open_front(); sc.frame_set(64); je, me = A['jake'].eye(), A['mia'].eye(); d = me - je; d.z = 0; d.normalize(); q = Vector((-d.y, d.x, 0)); end = me + d * 1.30 + q * 0.30 + Vector((0, 0, 0.09)); to = me + q * 0.10 + Vector((0, 0, -0.08))
        camera(0, 0, 0, 7.0, n=n, focus=[(1, (-0.6, -1.5, 1)), (38, me)], keys=[(1, (-0.55, -6.3, 1.95), (-0.62, -0.6, 0.98), 27), (9, (-0.72, -5.95, 1.80), (-0.70, -0.6, 1.0), 28), (45, end + d * 0.12, to, 42), (82, end - d * 0.12, to, 46)])
        heroes_lit(); face_light(me, end, 0.7, 25)
    elif name == 's5':      # "then watch their eyes": the laugh runs out, her eyes open and slide away; the camera closes in on them
        m = act('mia'); chuckle(m, 1, 10, 20, seed=8, k=0.9, pitch=4); m.pose(16, 'grin', (21, 1, -3), look=20, jaw=0.3, grin=0.3, lids=(0.05, 0.15))
        m.pose(23, 'soft', (22, 0, -2), look=20); m.pose(28, 'soft', (24, 0, -2), look=M2L - 26); m.pose(44, 'shy', (36, 0, -5), look=M2L - 10, smile_L=0.46, smile_R=0.42); m.blinks(19)
        crowd(); still = 34; sc.frame_set(26); e = A['mia'].eye(); az = math.radians(28); o = Vector((math.sin(az), -math.cos(az), 0))
        camera(0, 0, 0, 3.2, n=n, focus=e, keys=[(1, e + o * 0.92 + Vector((0, 0, 0.05)), e + Vector((0, 0, -0.05)), 52), (18, e + o * 0.78 + Vector((0, 0, 0.04)), e + Vector((0, 0, -0.03)), 68), (44, e + o * 0.66 + Vector((0, 0, 0.02)), e + Vector((0, 0, -0.012)), 80)]); face_light(e, e + o, 0.78, 18)
    elif name == 's6':      # "great..." she glows; "until..." the camera whips along her look, past Jake at the back, to Leo grinning at her
        j = act('jake'); j.pose(1, 'hope', (J2M + 6, 2, -4), look=J2M); j.pose(56, 'soft', (J2M + 8, 0, -1), look=J2M)
        m = act('mia'); m.pose(1, 'soft', (20, 0, -2), look=36); m.pose(10, 'shy', (30, -3, -6), look=(40, -8), smile_L=0.5, smile_R=0.45); m.pose(26, 'shy', (60, 2, -8), look=M2L, smile_L=0.6, smile_R=0.55, spine=4); m.pose(56, 'shy', (66, 2, -8), look=M2L, smile_L=0.6, smile_R=0.55); m.blinks(12)
        l = act('leo'); ar = os.environ.get('LEOARMS', 'desk'); l.pose(1, 'soft', (-30, 0, 2), look=-40, arms=ar); l.pose(32, 'soft', (-40, -1, 2), look=L2M, arms=ar); l.pose(41, 'grin', (-62, 5, 8), look=L2M, jaw=0.35, grin=0.4, spine=4, arms=ar); l.pose(56, 'soft', (-64, 1, 6), look=L2M, smile_L=0.6, smile_R=0.55, spine=2, arms=ar)
        crowd(); still = 24; hide('max2'); sc.frame_set(16); me = A['mia'].eye(); sc.frame_set(46); le = A['leo'].eye(); c0 = Vector((-0.70, -4.05, me.z + 0.06)); dn = Vector((0, 0, -0.06))
        camera(0, 0, 0, 3.2, n=n, focus=[(1, me), (31, me), (39, le)], keys=[(1, c0, me + dn, 52), (30, c0 + (me - c0) * 0.16, me + dn, 60), (39, c0 + (le - c0) * 0.16, le + dn, 58), (56, c0 + (le - c0) * 0.30, le + dn, 62)])
        face_light(me, c0, 0.9, 30); face_light(le, c0, 0.9, 30)
    elif name == 's7':      # what Jake sees: the two of them, only looking at each other, and his head sinking between them
        m = act('mia'); m.pose(1, 'shy', (66, 1, -5), look=M2L, smile_L=0.58, smile_R=0.52); m.pose(30, 'shy', (69, 3, -9), look=M2L, smile_L=0.62, smile_R=0.56, spine=4)
        l = act('leo'); l.pose(1, 'soft', (-62, 1, 4), look=L2M, smile_L=0.5, smile_R=0.46); l.pose(26, 'grin', (-68, 4, 8), look=L2M, jaw=0.35, grin=0.4, spine=5)
        j = act('jake'); j.pose(1, 'soft', (J2M + 14, 3, 0), look=J2M, brow_sad=0.4); j.pose(12, 'hurt', (J2M + 14, 0, 2), look=J2M); j.pose(30, 'hurt', (J2M + 18, -12, 5), look=J2M, spine=7)
        crowd(); still = 14; hide('ana2', 'nina2', 'max2'); sc.frame_set(14); je, me, le = (A[k].eye() for k in ('jake', 'mia', 'leo')); loc = Vector((1.18, 3.62, je.z + 0.17)); at = Vector((-0.66, -2.0, me.z - 0.14))
        camera(0, 0, 0, 5.0, n=n, focus=me.lerp(le, 0.5), keys=[(1, loc + (at - loc) * 0.10, at, 37), (30, loc, at + Vector((0.03, 0, 0)), 32)]); face_light(me, (0, -1, 1.2), 0.9, 30); face_light(le, (0, -1, 1.2), 0.9, 30)
    elif name == 's8':      # his smile dies, he looks down (the approved sad face), slumping
        j = act('jake'); j.pose(1, 'hope', (-24, 2, -4), look=J2M); j.pose(9, 'soft', (-22, 1, -3), look=J2M, smile_L=0.2, smile_R=0.2, brow_sad=0.3); j.pose(20, 'hurt', (-20, -2, -2), look=J2M); j.pose(34, 'sad', (-2, -16, 3), look=(0, -22), spine=5); j.pose(58, 'sad', (2, -18, 5), look=(0, -22), spine=8); j.blinks(26)
        crowd(); still = 40; close('jake', 34, 8, 0.98, 56, push=0.24, drop=0.06)
    elif name == 's9':      # TWIST, in one picture: he has turned away, sad, close to us; far behind him she turns round and looks straight at him
        j = act('jake'); j.pose(1, 'sad', (118, -15, 4), look=(112, -20), spine=6, twist=24); j.pose(36, 'sad', (120, -18, 6), look=(112, -22), spine=8, twist=24); j.blinks(9)
        m = act('mia'); m.pose(1, 'soft', (M2L + 6, 0, -3), look=M2L); m.pose(6, 'soft', (M2L + 14, 0, -3), look=M2L + 20); m.pose(13, 'soft', (M2J - 16, 0, -2), look=M2J, twist=40, smile_L=0.10, smile_R=0.10, brow_up_L=0.55, brow_up_R=0.55, lids=(0.0, 0.0)); m.pose(18, 'soft', (M2J - 13, -1, -4), look=M2J, twist=41, smile_L=0.14, smile_R=0.14, brow_up_L=0.5, brow_up_R=0.5, lids=(0.0, 0.05))
        e_ = dict(b=dict(smile_L=.42, smile_R=.42, jaw=.2, grin=.30, brow_sad=.35, brow_up_L=.35, brow_up_R=.35), c=dict(smile_L=.50, smile_R=.50, jaw=.3, grin=.40, brow_sad=.2, brow_up_L=.5, brow_up_R=.5))[os.environ.get('MIAEND', 'c')]
        m.pose(27, 'soft', (M2J - 9, 2, -8), look=M2J, twist=42, lids=(0.10, 0.22), **e_); m.pose(36, 'soft', (M2J - 8, 2, -10), look=M2J, twist=42, lids=(0.12, 0.25), **e_)
        crowd(); hide('ana2', 'nina2', 'sam', 'omar2', 'max2'); still = 30; sc.frame_set(18); me, je = A['mia'].eye(), A['jake'].eye(); d = je - me; d.z = 0; d.normalize(); q = Vector((-d.y, d.x, 0)); loc = je + d * 1.75 + Vector((0, 0, 0.16)); up = Vector((0, 0, -0.10))
        mix = lambda k, w: loc + ((je - loc).normalized() * (1 - k) + (me - loc).normalized() * k + q * w).normalized() * 4
        camera(0, 0, 0, 3.0, n=n, focus=[(1, je), (7, je), (14, me)], keys=[(1, loc - q * 0.10, mix(0.2, 0) + up, 62), (9, loc - q * 0.16, mix(0.5, 0) + up, 72), (18, loc - q * 0.24, me + Vector((0, 0, -0.14)), 120), (36, loc - q * 0.30, me + Vector((0, 0, -0.17)), 215)])
        face_light(je, loc, 0.8, 30); face_light(me, je, 1.0, 25)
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
if name == 's9': CHAIRS[(4, 2)] = 40
build_room(CHAIRS); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'posters')); import hang; hang.hang(bpy); daylight(); n, still, A = shot(name)
sc.render.engine = 'CYCLES'; use_device(); sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'
sc.cycles.max_bounces = 6; sc.cycles.diffuse_bounces = 2; sc.cycles.sample_clamp_indirect = 4
sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.resolution_percentage = 100; sc.render.fps = FPS; sc.render.use_persistent_data = MODE == 'anim'
sc.render.use_motion_blur = os.environ.get('BLUR', '1') == '1'; sc.render.motion_blur_shutter = 0.5
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'Medium High Contrast'; sc.view_settings.exposure = -0.15
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 92; sc.render.filepath = OUT
if os.environ.get('CROP'): sc.render.use_border = sc.render.use_crop_to_border = True; sc.render.border_min_x, sc.render.border_min_y, sc.render.border_max_x, sc.render.border_max_y = (float(v) for v in os.environ['CROP'].split(','))
if os.environ.get('ART'): hang.only(bpy)      # posters alone, to lay over finished frames
if MODE == 'still': sc.frame_set(int(fr) if fr else still); bpy.ops.render.render(write_still=True)
else:
    a, b = (int(x) for x in argv[4].split('-')) if len(argv) > 4 else (1, n)
    sc.frame_start, sc.frame_end = a, b; sc.frame_step = int(os.environ.get('STEP', 1)); bpy.ops.render.render(animation=True)
print('DONE', OUT)
