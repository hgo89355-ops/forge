"""Crush Short v3 — Zack-D-Films look. Blender (bpy) scene: realistic people in a classroom, 10 shots.

  /home/user/bpyenv/bin/python videos/crush-short/v3/scene.py --still 120 --out /tmp/x.png   (test one frame)
  /home/user/bpyenv/bin/python videos/crush-short/v3/scene.py --render OUTDIR [--start 0 --end 429]
Timings come from the existing voice (audio/lines_timing.json): same script, same voice as v2.
"""
import sys, os, math, argparse
_HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(_HERE, '..', '..', '..', 'tools', 'human'))
import numpy as np
import bpy
from mathutils import Vector, Euler
import build_human as H

FPS = 30
END = 430                       # 14.33 s
SH = dict(eye=0, me1=67, wide=99, me2=169, trip=199, jake=247, mia=283, me3=320, tri=355, me4=398)
F = lambda t: int(round(t * FPS))
SEAT = 0.47


# ---------- room ----------
def mat(name, color, rough=0.6, metal=0.0, emit=None, strength=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1)
        b.inputs['Emission Strength'].default_value = strength
    return m


def wood(name, base=(0.32, 0.17, 0.08), scale=6.0):
    m = mat(name, base, 0.45)
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 12, 1)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    w = nt.nodes.new('ShaderNodeTexWave'); w.wave_type = 'RINGS'
    w.inputs['Scale'].default_value = scale; w.inputs['Distortion'].default_value = 6; w.inputs['Detail'].default_value = 4
    nt.links.new(mp.outputs['Vector'], w.inputs['Vector'])
    r = nt.nodes.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].color = (base[0] * 0.6, base[1] * 0.55, base[2] * 0.5, 1)
    r.color_ramp.elements[1].color = (min(1, base[0] * 1.5), base[1] * 1.45, base[2] * 1.4, 1)
    nt.links.new(w.outputs['Fac'], r.inputs['Fac']); nt.links.new(r.outputs['Color'], b.inputs['Base Color'])
    return m


def box(name, size, loc, m, bevel=0.004):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        bv = o.modifiers.new('b', 'BEVEL'); bv.width = bevel; bv.segments = 2
    o.data.materials.append(m)
    return o


def build_room():
    floor_m = wood('floor', (0.36, 0.22, 0.12), 3.0)
    wall_m = mat('wall', (0.80, 0.76, 0.66), 0.85)
    board_m = mat('board', (0.05, 0.12, 0.09), 0.7)
    frame_m = wood('frame', (0.40, 0.25, 0.12))
    desk_m = wood('desk', (0.55, 0.36, 0.18), 8.0)
    metal_m = mat('metal', (0.15, 0.16, 0.18), 0.35, 1.0)
    chair_m = mat('chairshell', (0.10, 0.25, 0.45), 0.5)
    sky_m = mat('window', (1, 1, 1), emit=(0.80, 0.90, 1.0), strength=2.5)
    box('floor', (9, 10, 0.02), (0, 0.5, -0.01), floor_m, 0)
    box('wall_front', (9, 0.1, 3.4), (0, -3.2, 1.7), wall_m, 0)
    box('wall_back', (9, 0.1, 3.4), (0, 4.2, 1.7), wall_m, 0)
    box('wall_right', (0.1, 10, 3.4), (3.0, 0.5, 1.7), wall_m, 0)
    box('ceiling', (9, 10, 0.05), (0, 0.5, 3.4), mat('ceil', (0.9, 0.9, 0.88), 0.9), 0)
    # left wall with windows
    for z0, z1 in ((0, 0.9), (2.6, 3.4)):
        box('wall_left_%d' % z0, (0.1, 10, z1 - z0), (-3.0, 0.5, (z0 + z1) / 2), wall_m, 0)
    for i, y in enumerate(np.arange(-2.6, 4.0, 1.3)):
        box('pillar%d' % i, (0.12, 0.18, 1.7), (-3.0, y, 1.75), wall_m, 0)
        g = box('glass%d' % i, (0.02, 1.1, 1.7), (-3.05, y + 0.65, 1.75), sky_m, 0)
        g.visible_shadow = False
    # sun through the windows
    bpy.ops.object.light_add(type='SUN', location=(-3, 0, 3))
    sun = bpy.context.active_object; sun.data.energy = 2.2; sun.data.angle = math.radians(8)
    sun.rotation_euler = Euler((math.radians(55), math.radians(-35), math.radians(-70)))
    sun.data.color = (1.0, 0.93, 0.82)
    # ceiling panels
    for x in (-1.2, 1.2):
        for y in (-1.5, 0.5, 2.5):
            bpy.ops.object.light_add(type='AREA', location=(x, y, 3.35))
            L = bpy.context.active_object; L.data.energy = 35; L.data.size = 1.0; L.data.color = (1, 0.97, 0.92)
    # chalkboard
    box('board', (3.4, 0.04, 1.2), (0, -3.13, 1.55), board_m, 0.01)
    box('board_frame', (3.55, 0.05, 1.32), (0, -3.15, 1.55), frame_m, 0.01)
    box('tray', (3.4, 0.08, 0.03), (0, -3.08, 0.94), frame_m)
    # chalk scribbles: thin emissive-ish curves
    chalk = mat('chalk', (0.85, 0.85, 0.8), 0.9)
    rng = np.random.default_rng(3)
    for k in range(6):
        y0 = 1.95 - k * 0.15
        x = -1.4
        while x < (0.9 if k % 2 else 0.3):
            w = rng.uniform(0.08, 0.28)
            box(f'chalk{k}_{x:.2f}', (w, 0.005, 0.018), (x + w / 2, -3.105, y0 + rng.normal(0, 0.006)), chalk, 0)
            x += w + rng.uniform(0.04, 0.08)
    # desks + chairs: rows facing the board (-Y)
    desks = []
    for row, y in enumerate((0.0, 1.15, 2.3)):
        for x in (-1.6, -0.55, 0.55, 1.6):
            desks.append((x, y))
            box(f'desktop_{row}_{x}', (0.68, 0.46, 0.03), (x, y - 0.42, 0.74), desk_m)
            for dx in (-0.3, 0.3):
                for dy in (-0.19, 0.19):
                    box(f'dleg_{row}_{x}_{dx}_{dy}', (0.025, 0.025, 0.73), (x + dx, y - 0.42 + dy, 0.365), metal_m, 0.003)
            box(f'seat_{row}_{x}', (0.42, 0.40, 0.03), (x, y + 0.02, SEAT - 0.02), chair_m, 0.01)
            box(f'back_{row}_{x}', (0.42, 0.03, 0.32), (x, y + 0.24, SEAT + 0.30), chair_m, 0.01)
            for dx in (-0.18, 0.18):
                for dy in (-0.16, 0.20):
                    box(f'cleg_{row}_{x}_{dx}_{dy}', (0.02, 0.02, SEAT), (x + dx, y + 0.02 + dy, SEAT / 2), metal_m, 0.003)
    # props on desks
    book_m = mat('book', (0.6, 0.1, 0.08), 0.6); paper_m = mat('paper', (0.92, 0.92, 0.88), 0.9)
    for i, (x, y) in enumerate(desks):
        if i % 3 == 0:
            box(f'book{i}', (0.22, 0.16, 0.03), (x - 0.15, y - 0.45, 0.77), book_m)
        box(f'paper{i}', (0.21, 0.29, 0.002), (x + 0.1, y - 0.40, 0.757), paper_m, 0)
    return desks


# ---------- people ----------
def place_seated(arm, x, y):
    H.pose_preset(arm, 'sit_desk')
    pel = arm.data.bones['pelvis'].head_local
    arm.location = (x - pel.x, y - pel.y + 0.02, SEAT + 0.06 - pel.z)


def place_standing(arm, x, y, rot_z=0.0):
    H.pose_preset(arm, 'stand')
    body = [c for c in arm.children if c.name.endswith('_body')][0]
    zmin = min(v.co.z for v in body.data.vertices)
    arm.location = (x, y, -zmin)
    arm.rotation_euler = (0, 0, rot_z)


def head_world(arm, eye_info=None):
    bpy.context.view_layer.update()
    eyes = [c for c in arm.children_recursive if '_eye_' in c.name]
    return (eyes[0].matrix_world.translation + eyes[1].matrix_world.translation) / 2


def key_bone(arm, bone, rots, frame):
    from mathutils import Quaternion
    pb = arm.pose.bones[bone]
    R = arm.data.bones[bone].matrix_local.to_3x3()
    q = Quaternion()
    for axis, deg in rots:
        ax = Vector({'X': (1, 0, 0), 'Y': (0, 1, 0), 'Z': (0, 0, 1)}[axis])
        q = Quaternion(R.inverted() @ ax, math.radians(deg)) @ q
    pb.rotation_mode = 'QUATERNION'
    pb.rotation_quaternion = q
    pb.keyframe_insert('rotation_quaternion', frame=frame)


def turn_head(arm, deg, frame, tilt=0.0):
    key_bone(arm, 'neck_01', [('Z', deg * 0.4), ('X', tilt * 0.4)], frame)
    key_bone(arm, 'head', [('Z', deg * 0.6), ('X', tilt * 0.6)], frame)


def expr_keys(arm, frame, values):
    body = [c for c in arm.children if c.name.endswith('_body')][0]
    kb = body.data.shape_keys.key_blocks
    for k in kb[1:]:
        k.value = values.get(k.name, 0.0)
        k.keyframe_insert('value', frame=frame)


def laugh(arm, f0, f1, amt=1.0, rate=5.5, phase=0.0):
    """laughing: laugh expression with the mouth pumping ~5 times a second."""
    base = H.EXPRESSIONS['laugh']
    for f in range(f0, f1 + 1, 2):
        t = (f - f0) / FPS
        ramp = min(1.0, (f - f0) / 6.0) * min(1.0, (f1 - f) / 6.0 + 0.0001) if f1 > f0 else 1
        pump = 0.5 + 0.5 * math.sin(2 * math.pi * rate * t + phase)
        v = {k: x * amt * max(ramp, 0) for k, x in base.items()}
        v['mouth-open'] = (0.3 + 0.45 * pump) * amt * max(ramp, 0)
        expr_keys(arm, f, v)


def hold_expr(arm, f, name, amt=1.0):
    expr_keys(arm, f, {k: x * amt for k, x in H.EXPRESSIONS[name].items()})


# ---------- cameras ----------
def cam(name, lens=50, fstop=None):
    c = bpy.data.cameras.new(name); c.lens = lens; c.sensor_width = 36
    o = bpy.data.objects.new(name, c); bpy.context.collection.objects.link(o)
    if fstop:
        c.dof.use_dof = True; c.dof.aperture_fstop = fstop
    return o


def aim(o, loc, target, frame=None, focus=None):
    o.location = Vector(loc)
    d = Vector(target) - o.location
    o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    if focus is not None:
        o.data.dof.focus_distance = focus
    elif o.data.dof.use_dof:
        o.data.dof.focus_distance = d.length
    if frame is not None:
        o.keyframe_insert('location', frame=frame); o.keyframe_insert('rotation_euler', frame=frame)
        if o.data.dof.use_dof:
            o.data.dof.keyframe_insert('focus_distance', frame=frame)


def build(args):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = H.setup_scene((args.w, args.h), args.samples)
    sc.render.fps = FPS
    sc.frame_start, sc.frame_end = 0, END - 1
    sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.55, 0.62, 0.70, 1)
    sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.35
    sc.render.use_persistent_data = True
    sc.cycles.max_bounces = 4
    sc.cycles.light_sampling_threshold = 0.05
    desks = build_room()
    hs = args.hair
    me, _ = H.build_person('teen_boy', seed=1, name='me', hair_scale=hs)
    mia, _ = H.build_person('teen_girl', seed=2, name='mia', hair_scale=hs)
    jake, _ = H.build_person('jake', seed=3, name='jake', hair_scale=hs)
    teach, _ = H.build_person('teacher', seed=4, name='teach', hair_scale=hs)
    g2, _ = H.build_person('girl2', seed=5, name='g2', hair_scale=hs * 0.6)
    b2, _ = H.build_person('boy2', seed=6, name='b2', hair_scale=hs * 0.6)
    # seats: Mia front-left-centre, Jake front-right-centre, me behind Mia
    place_seated(mia, -0.55, 0.0)
    place_seated(jake, 0.55, 0.0)
    place_seated(me, -0.55, 1.15)
    place_seated(g2, 1.6, 1.15)
    place_seated(b2, -1.6, 0.0)
    place_standing(teach, 0.3, -2.3, math.pi)
    people = dict(me=me, mia=mia, jake=jake, teach=teach, g2=g2, b2=b2)
    bpy.context.view_layer.update()
    HW = {k: head_world(a) for k, a in people.items()}

    # ---- default eyes: look at the board / teacher
    for k, a in people.items():
        if k != 'teach':
            H.look_at(a, HW['teach'], frame=0)
    H.look_at(teach, HW['jake'] + Vector((0, 0, 0)), frame=0)
    for a in people.values():
        hold_expr(a, 0, 'neutral')

    # ---- S1 eye macro (0-67): my eye drifts from the board to Mia
    H.look_at(me, HW['teach'], frame=20)
    H.look_at(me, HW['mia'], frame=34)
    hold_expr(me, 0, 'neutral'); hold_expr(me, 40, 'smile', 0.25)
    # ---- S2 me1 (67-99): smug, looking at camera-ish
    c2_loc = HW['me'] + Vector((0.32, -0.62, 0.02))
    H.look_at(me, c2_loc, frame=66); H.look_at(me, c2_loc, frame=99)
    hold_expr(me, 67, 'smile', 0.6)
    expr_keys(me, 80, {**{k: v * 0.6 for k, v in H.EXPRESSIONS['smile'].items()}, 'eyebrows-left-up': 0.7})
    # ---- S3 wide (99-169): the class laughs at the teacher's joke, eyes go to their crush
    for k, ph in (('mia', 0.0), ('jake', 1.3), ('g2', 2.1), ('b2', 0.7), ('me', 2.9)):
        laugh(people[k], 104, 166, 0.9, 5.0 + 0.3 * ph, ph)
    hold_expr(teach, 100, 'smile', 0.8)
    H.look_at(jake, HW['teach'], frame=110); H.look_at(jake, HW['mia'], frame=122)
    H.look_at(mia, HW['teach'], frame=112); H.look_at(mia, HW['jake'], frame=124)
    H.look_at(b2, HW['g2'], frame=126); H.look_at(g2, HW['b2'], frame=130)
    H.look_at(me, HW['teach'], frame=110); H.look_at(me, HW['mia'], frame=128)
    for k, deg in (('jake', -50), ('mia', 50)):
        turn_head(people[k], 0, 110); turn_head(people[k], deg, 124)
    # ---- S4 me2 (169-199): "So I tested it." grin
    hold_expr(me, 168, 'neutral'); hold_expr(me, 175, 'smile', 0.9)
    H.look_at(me, HW['me'] + Vector((0.2, -0.6, 0.0)), frame=169)
    for k in ('jake', 'mia'):
        turn_head(people[k], 0, 168)
        H.look_at(people[k], HW['teach'], frame=168)
    for k in ('g2', 'b2'):
        H.look_at(people[k], HW['teach'], frame=168)
    # ---- S5 trip (199-247): teacher trips forward and drops out of frame
    hold_expr(teach, 199, 'neutral'); hold_expr(teach, 208, 'shock')
    teach.keyframe_insert('location', frame=199); teach.keyframe_insert('rotation_euler', frame=199)
    teach.keyframe_insert('location', frame=210); teach.keyframe_insert('rotation_euler', frame=210)
    loc0 = teach.location.copy()
    teach.rotation_euler = (math.radians(-48), 0, math.pi)   # pitches toward the class (+Y)
    teach.location = loc0 + Vector((0, 0.35, -0.25))
    teach.keyframe_insert('location', frame=226); teach.keyframe_insert('rotation_euler', frame=226)
    teach.rotation_euler = (math.radians(-80), 0, math.pi)
    teach.location = loc0 + Vector((0, 0.9, -0.55))
    teach.keyframe_insert('location', frame=236); teach.keyframe_insert('rotation_euler', frame=236)
    key_bone(teach, 'upperarm_l', [('Y', 72)], 205); key_bone(teach, 'upperarm_r', [('Y', -72)], 205)
    key_bone(teach, 'upperarm_l', [('Y', 20), ('X', -60)], 222); key_bone(teach, 'upperarm_r', [('Y', -20), ('X', -60)], 222)
    # ---- the whole class laughs from the trip on
    for k, ph in (('mia', 0.4), ('jake', 1.1), ('g2', 2.3), ('b2', 0.2), ('me', 1.9)):
        laugh(people[k], 232, 352 if k != 'me' else 330, 1.0, 5.2 + 0.2 * ph, ph)
    # ---- S6 jake (247-283): laughing, turns to Mia
    turn_head(jake, 0, 250); turn_head(jake, -62, 262, -4)
    H.look_at(jake, HW['teach'] + Vector((0, 0.8, -0.5)), frame=250); H.look_at(jake, HW['mia'], frame=260)
    # ---- S7 mia (283-320): laughing, turns to Jake
    turn_head(mia, 0, 284); turn_head(mia, 62, 296, -4)
    H.look_at(mia, HW['teach'] + Vector((0, 0.8, -0.5)), frame=284); H.look_at(mia, HW['jake'], frame=294)
    # ---- S8 me3 (320-355): my laugh fades, I look at Mia
    H.look_at(me, HW['teach'] + Vector((0, 0.8, -0.5)), frame=320); H.look_at(me, HW['mia'], frame=330)
    turn_head(me, 0, 320); turn_head(me, -10, 332, -6)
    hold_expr(me, 334, 'smile', 0.7)
    hold_expr(me, 352, 'smile', 0.5)
    # ---- S10 me4 (398-430): smile drops
    hold_expr(me, 398, 'smile', 0.5); hold_expr(me, 410, 'sad', 0.8); hold_expr(me, 429, 'sad', 0.9)
    for k in ('mia', 'jake'):
        hold_expr(people[k], 360, 'smile', 0.8); hold_expr(people[k], 429, 'smile', 0.8)

    # ---- cameras + cuts
    cams = {}
    def HWf(k, f):
        sc.frame_set(f)
        return head_world(people[k]).copy()
    # S1 macro on my left eye (the one on screen-left), slow push
    eyes = sorted([c for c in me.children_recursive if '_eye_' in c.name], key=lambda e: e.matrix_world.translation.x)
    er = 0.0118
    ec = eyes[0].matrix_world.translation
    foc = ec + Vector((0, -er, 0.004))
    c = cam('c_eye', 100, 5.6); cams['eye'] = c
    aim(c, foc + Vector((0.012, -0.17, 0.012)), foc, 0, 0.17); aim(c, foc + Vector((0.01, -0.13, 0.01)), foc, 66, 0.13)
    c = cam('c_me1', 70, 2.8); cams['me1'] = c
    aim(c, HW['me'] + Vector((0.34, -0.66, 0.0)), HW['me'] + Vector((0, 0, -0.04)), 67)
    aim(c, HW['me'] + Vector((0.30, -0.58, 0.0)), HW['me'] + Vector((0, 0, -0.04)), 99)
    c = cam('c_wide', 26, 5.6); cams['wide'] = c
    aim(c, (1.25, -1.55, 1.55), (-0.25, 0.45, 0.95), 99, 2.3); aim(c, (1.15, -1.40, 1.52), (-0.25, 0.45, 0.95), 169, 2.15)
    c = cam('c_me2', 85, 2.2); cams['me2'] = c
    aim(c, HW['me'] + Vector((0.20, -0.70, -0.02)), HW['me'] + Vector((0, 0, -0.04)), 169)
    aim(c, HW['me'] + Vector((0.17, -0.60, -0.02)), HW['me'] + Vector((0, 0, -0.03)), 199)
    c = cam('c_trip', 40, 4.0); cams['trip'] = c
    th = HW['teach']
    aim(c, th + Vector((0.6, 1.5, -0.25)), th + Vector((0, 0, -0.15)), 199)
    aim(c, th + Vector((0.6, 1.5, -0.35)), th + Vector((0, 0.5, -0.55)), 236)
    aim(c, th + Vector((0.6, 1.5, -0.40)), th + Vector((0, 0.7, -0.75)), 246)
    c = cam('c_jake', 75, 2.4); cams['jake'] = c
    jA, jB = HWf('jake', 250), HWf('jake', 270)
    aim(c, jB + Vector((-0.40, -0.50, 0.0)), (jA + jB) / 2 + Vector((0, 0, -0.03)), 247)
    aim(c, jB + Vector((-0.36, -0.43, 0.0)), jB + Vector((0, 0, -0.03)), 283)
    c = cam('c_mia', 75, 2.4); cams['mia'] = c
    mA, mB = HWf('mia', 284), HWf('mia', 305)
    aim(c, mB + Vector((0.40, -0.50, 0.0)), (mA + mB) / 2 + Vector((0, 0, -0.03)), 283)
    aim(c, mB + Vector((0.36, -0.43, 0.0)), mB + Vector((0, 0, -0.03)), 320)
    c = cam('c_me3', 85, 2.4); cams['me3'] = c
    aim(c, HW['me'] + Vector((-0.2, -0.6, 0.0)), HW['me'] + Vector((0, 0, -0.03)), 320)
    aim(c, HW['me'] + Vector((-0.16, -0.5, 0.0)), HW['me'] + Vector((0, 0, -0.03)), 355)
    c = cam('c_tri', 35, 1.6); cams['tri'] = c
    # from Jake's side: Mia (sharp) looking at Jake, me behind her (blurred) looking at Mia -> focus racks to me
    mT, meT = HWf('mia', 370), HWf('me', 370)
    tri_loc = mT + Vector((0.62, -0.80, 0.03))
    tri_tgt = (mT * 0.55 + meT * 0.45) + Vector((0, 0, -0.03))
    dm = (mT - tri_loc).length; dme = (meT - tri_loc).length
    aim(c, tri_loc, tri_tgt, 355, dm); aim(c, tri_loc + Vector((0.01, 0.03, 0)), tri_tgt, 372, dm)
    aim(c, tri_loc + Vector((0.02, 0.05, 0)), tri_tgt, 384, dme); aim(c, tri_loc + Vector((0.03, 0.07, 0)), tri_tgt, 397, dme)
    c = cam('c_me4', 85, 2.4); cams['me4'] = c
    aim(c, HW['me'] + Vector((0.05, -0.52, 0.0)), HW['me'] + Vector((0, 0, -0.03)), 398)
    aim(c, HW['me'] + Vector((0.04, -0.42, 0.0)), HW['me'] + Vector((0, 0, -0.03)), 429)
    for k, f in SH.items():
        m = sc.timeline_markers.new(k, frame=f); m.camera = cams[k]
    sc.camera = cams['eye']
    # smooth (eased) motion everywhere, except constant-speed camera drifts
    for ob in bpy.data.objects:
        ad = ob.animation_data
        if ad and ad.action:
            for fc in getattr(ad.action, 'fcurves', []):
                for kp in fc.keyframe_points:
                    kp.interpolation = 'LINEAR' if ob.name.startswith('c_') else 'BEZIER'
    return sc


if __name__ == '__main__':
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    ap = argparse.ArgumentParser()
    ap.add_argument('--still', type=int, nargs='*')
    ap.add_argument('--out', default='/tmp/v3_%04d.png')
    ap.add_argument('--render')
    ap.add_argument('--start', type=int, default=0)
    ap.add_argument('--end', type=int, default=END - 1)
    ap.add_argument('--w', type=int, default=540)
    ap.add_argument('--h', type=int, default=960)
    ap.add_argument('--samples', type=int, default=16)
    ap.add_argument('--hair', type=float, default=1.0)
    ap.add_argument('--save')
    ap.add_argument('--threads', type=int, default=0)
    ap.add_argument('--step', type=int, default=1)
    ap.add_argument('--offset', type=int, default=0)
    a = ap.parse_args(argv)
    sc = build(a)
    if a.save:
        bpy.ops.wm.save_as_mainfile(filepath=a.save)
    if a.still is not None:
        for f in a.still:
            sc.frame_set(f)
            sc.render.filepath = a.out % f
            bpy.ops.render.render(write_still=True)
            print('WROTE', sc.render.filepath, flush=True)
    if a.render:
        os.makedirs(a.render, exist_ok=True)
        sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 93
        if a.threads:
            sc.render.threads_mode = 'FIXED'; sc.render.threads = a.threads
        for f in range(a.start + a.offset, a.end + 1, a.step):
            out = os.path.join(a.render, f'{f:04d}.jpg')
            if os.path.exists(out):
                continue
            sc.frame_set(f)
            sc.render.filepath = out
            bpy.ops.render.render(write_still=True)
            print('FRAME', f, flush=True)
