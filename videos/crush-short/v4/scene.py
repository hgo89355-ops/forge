"""Crush Short v4 — action cold open (the teacher slams to the floor, the class explodes), then the crush story.
Same classroom, people and helpers as v3 (imported), new shot list timed to v4/audio/lines_timing.json:
  l1 1.35-2.18 "Everyone's laughing,"  l2 2.23-4.01 "and you look straight at your crush of three years."
  l3 4.16-5.31 "But she's not looking at you."  l4 5.39-6.32 "She's looking at Jake."
  l5 6.52-9.83 "Because when something's funny, you usually look at the person you like first."
  l6 10.03-10.63 "And Jake?"  l7 10.75-12.03 "Jake's looking right back at her."

  /home/user/bpyenv/bin/python videos/crush-short/v4/scene.py --still 20 120 --out /tmp/v4_%04d.png
  /home/user/bpyenv/bin/python videos/crush-short/v4/scene.py --render OUTDIR [--threads 2 --step 2 --offset 0]
"""
import sys, os, math, argparse
_HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(_HERE, '..', '..', '..', 'tools', 'human'))
sys.path.insert(0, os.path.join(_HERE, '..', 'v3'))
import numpy as np
import bpy
from mathutils import Vector
import build_human as H
import scene as S3
from scene import (FPS, build_room, place_seated, place_standing, head_world, key_bone, turn_head, expr_keys,
                   laugh, hold_expr, cam, aim)

END = 387                       # 12.9 s
SH = dict(trip=0, wide=44, me1=66, eye=96, mia=125, tri=160, blue1=195, blue2=228, me2=262, jake=295, jake2=318, me3=362)
IMPACT = 24                     # frame the teacher hits the floor
DROP = float(os.environ.get('DROP', 0.78))


def shake(o, f0, f1, amp):
    """hard camera jolt at impact that dies out (keys on top of the existing aim keys)."""
    rng = np.random.default_rng(7)
    bpy.context.scene.frame_set(f0)
    base_l, base_r = o.location.copy(), o.rotation_euler.copy()
    for f in range(f0, f1 + 1, 2):
        k = amp * math.exp(-(f - f0) / 4.0)
        o.location = base_l + Vector(rng.normal(0, k, 3))
        o.rotation_euler = (base_r.x + rng.normal(0, k * 2), base_r.y + rng.normal(0, k * 2), base_r.z + rng.normal(0, k * 2))
        o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_euler', frame=f)
    o.location, o.rotation_euler = base_l, base_r
    o.keyframe_insert('location', frame=f1 + 2); o.keyframe_insert('rotation_euler', frame=f1 + 2)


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
    build_room()
    hs = args.hair
    me, _ = H.build_person('teen_boy', seed=1, name='me', hair_scale=hs)
    mia, _ = H.build_person('teen_girl', seed=2, name='mia', hair_scale=hs)
    jake, _ = H.build_person('jake', seed=3, name='jake', hair_scale=hs)
    teach, _ = H.build_person('teacher', seed=4, name='teach', hair_scale=hs)
    g2, _ = H.build_person('girl2', seed=5, name='g2', hair_scale=hs * 0.6)
    b2, _ = H.build_person('boy2', seed=6, name='b2', hair_scale=hs * 0.6)
    place_seated(mia, -0.55, 0.0)
    place_seated(jake, 0.55, 0.0)
    place_seated(me, -0.55, 1.15)
    place_seated(g2, 1.6, 1.15)
    place_seated(b2, -1.6, 0.0)
    place_standing(teach, 0.3, -2.3, math.pi)
    people = dict(me=me, mia=mia, jake=jake, teach=teach, g2=g2, b2=b2)
    bpy.context.view_layer.update()
    HW = {k: head_world(a) for k, a in people.items()}
    floor_hit = HW['teach'] + Vector((0, 0.8, -0.6))

    for k, a in people.items():
        if k != 'teach':
            H.look_at(a, HW['teach'], frame=0)
        hold_expr(a, 0, 'neutral')
    H.look_at(teach, HW['jake'], frame=0)

    # ---- TRIP (0-44): mid-step, the foot catches, he launches forward and SLAMS flat on the floor
    hold_expr(teach, 0, 'neutral'); hold_expr(teach, 6, 'shock'); hold_expr(teach, IMPACT + 2, 'shock', 1.0)
    loc0 = teach.location.copy()
    def tkey(f, pitch, dy, dz):
        teach.rotation_euler = (math.radians(pitch), 0, math.pi)
        teach.location = loc0 + Vector((0, dy, dz))
        teach.keyframe_insert('location', frame=f); teach.keyframe_insert('rotation_euler', frame=f)
    tkey(0, 0, -0.05, 0); tkey(4, -6, 0.02, 0); tkey(10, -30, 0.25, -0.12); tkey(17, -62, 0.6, -0.5)
    tkey(IMPACT, -88, 0.95, -DROP)                    # impact: flat on his back
    tkey(IMPACT + 3, -82, 0.93, -DROP + 0.09)         # bounce
    tkey(IMPACT + 7, -89, 0.95, -DROP); tkey(43, -88, 0.95, -DROP)
    key_bone(teach, 'upperarm_l', [('Y', 0)], 0); key_bone(teach, 'upperarm_r', [('Y', 0)], 0)
    key_bone(teach, 'upperarm_l', [('Y', 80), ('X', -30)], 8); key_bone(teach, 'upperarm_r', [('Y', -80), ('X', -30)], 8)
    key_bone(teach, 'upperarm_l', [('Y', 40), ('X', -110)], 18); key_bone(teach, 'upperarm_r', [('Y', -40), ('X', -110)], 18)
    key_bone(teach, 'upperarm_l', [('Y', 30), ('X', -150)], IMPACT + 4); key_bone(teach, 'upperarm_r', [('Y', -60), ('X', -90)], IMPACT + 4)

    # ---- the whole class explodes laughing at impact, and keeps going
    for k, ph in (('mia', 0.4), ('jake', 1.1), ('g2', 2.3), ('b2', 0.2), ('me', 1.9)):
        laugh(people[k], IMPACT + 3, 300 if k not in ('me',) else 250, 1.0, 5.2 + 0.2 * ph, ph)
    for k in ('mia', 'jake', 'g2', 'b2', 'me'):
        H.look_at(people[k], HW['teach'], frame=8); H.look_at(people[k], floor_hit, frame=IMPACT + 4)
    # ---- me1 (66-96): laughing at the teacher... then my eyes go to Mia
    H.look_at(me, floor_hit, frame=72); H.look_at(me, HW['mia'], frame=86)
    turn_head(me, 0, 66); turn_head(me, -8, 88, -8)
    # ---- eye macro (96-125): my eye locked on her
    H.look_at(me, HW['mia'], frame=125)
    # ---- mia (125-160): laughing, NOT looking back at me (eyes on the teacher on the floor)
    H.look_at(mia, floor_hit, frame=126); H.look_at(mia, floor_hit + Vector((0.1, 0, 0)), frame=158)
    turn_head(mia, 0, 125); turn_head(mia, 8, 158)
    # ---- tri (160-195): "She's looking at Jake" - she turns to Jake; me blurred behind her
    turn_head(mia, 8, 162); turn_head(mia, 62, 178, -4)
    H.look_at(mia, floor_hit, frame=163); H.look_at(mia, HW['jake'], frame=176)
    # ---- Zack-style explainer beat on the sky-blue backdrop (the classroom is hidden behind a gradient card):
    # blue1 (195-228) me laughing, my eyes slide to her; blue2 (228-262) Mia laughing, her eyes on Jake
    turn_head(me, -8, 195, -8); turn_head(me, 0, 200, 0)
    H.look_at(me, HW['me'] + Vector((0.0, -0.6, 0.0)), frame=196); H.look_at(me, HW['mia'] + Vector((0.15, 0, 0)), frame=212)
    def card(center, dist, f0, f1):
        bd = H.blue_backdrop(center, dist, 4)
        for f, hide in ((0, True), (f0, False), (f1, True)):
            bd.hide_render = hide; bd.keyframe_insert('hide_render', frame=f)
        return bd
    card(HW['me'] + Vector((0, 0, -0.1)), 0.55, 195, 228)
    card(HW['mia'] + Vector((0, 0, -0.1)), 0.42, 228, 262)
    # ---- me2 (262-295): I'm still looking at her, soft smile
    hold_expr(me, 262, 'smile', 0.8); hold_expr(me, 292, 'smile', 0.7)
    H.look_at(me, HW['mia'], frame=262); H.look_at(me, HW['mia'], frame=295)
    # ---- jake (295-318): "And Jake?" laughing toward the teacher
    turn_head(jake, 0, 296)
    H.look_at(jake, floor_hit, frame=296); H.look_at(jake, floor_hit, frame=316)
    # ---- jake2 (318-362): he turns and looks right back at her
    turn_head(jake, 0, 320); turn_head(jake, -62, 334, -4)
    H.look_at(jake, floor_hit, frame=320); H.look_at(jake, HW['mia'], frame=332)
    for k in ('mia', 'jake'):
        hold_expr(people[k], 301, 'laugh', 0.6); hold_expr(people[k], 340, 'smile', 0.9); hold_expr(people[k], END - 1, 'smile', 0.9)
    # ---- me3 (362-387): my smile drops. Deadpan.
    hold_expr(me, 362, 'smile', 0.6); hold_expr(me, 372, 'neutral'); hold_expr(me, 380, 'sad', 0.6); hold_expr(me, END - 1, 'sad', 0.7)
    H.look_at(me, HW['mia'], frame=362); H.look_at(me, HW['me'] + Vector((0.03, -0.5, 0.0)), frame=376)

    # ---- cameras
    cams = {}
    def HWf(k, f):
        sc.frame_set(f)
        return head_world(people[k]).copy()
    th = HW['teach']
    c = cam('c_trip', 22, 5.6); cams['trip'] = c                    # side view: the whole fall, head to toe
    mid = Vector((th.x, th.y + 0.75, 0.55))
    aim(c, Vector((th.x + 2.55, th.y + 0.55, 0.95)), mid + Vector((0, -0.35, 0.25)), 0, 2.55)
    aim(c, Vector((th.x + 2.4, th.y + 0.6, 0.72)), mid + Vector((0, -0.12, -0.15)), IMPACT, 2.4)
    aim(c, Vector((th.x + 2.2, th.y + 0.65, 0.62)), mid + Vector((0, -0.05, -0.2)), 44, 2.2)
    shake(c, IMPACT, IMPACT + 12, 0.025)
    c = cam('c_wide', 26, 5.6); cams['wide'] = c
    aim(c, (1.25, -1.55, 1.55), (-0.25, 0.45, 0.95), 44, 2.3); aim(c, (1.18, -1.45, 1.52), (-0.25, 0.45, 0.95), 66, 2.2)
    c = cam('c_me1', 70, 2.8); cams['me1'] = c
    aim(c, HW['me'] + Vector((0.34, -0.66, 0.0)), HW['me'] + Vector((0, 0, -0.04)), 66)
    aim(c, HW['me'] + Vector((0.28, -0.56, 0.0)), HW['me'] + Vector((0, 0, -0.04)), 96)
    eyes = sorted([o for o in me.children_recursive if '_eye_' in o.name], key=lambda e: e.matrix_world.translation.x)
    er = 0.0118
    sc.frame_set(110)
    ec = eyes[0].matrix_world.translation.copy()
    foc = ec + Vector((0, -er, 0.004))
    c = cam('c_eye', 100, 5.6); cams['eye'] = c
    aim(c, foc + Vector((0.012, -0.16, 0.012)), foc, 96, 0.16); aim(c, foc + Vector((0.01, -0.12, 0.01)), foc, 125, 0.12)
    c = cam('c_mia', 75, 2.4); cams['mia'] = c
    mA = HWf('mia', 140)
    aim(c, mA + Vector((0.38, -0.52, 0.0)), mA + Vector((0, 0, -0.03)), 125)
    aim(c, mA + Vector((0.34, -0.45, 0.0)), mA + Vector((0, 0, -0.03)), 160)
    c = cam('c_tri', 35, 1.6); cams['tri'] = c
    mT, meT = HWf('mia', 185), HWf('me', 185)
    tri_loc = mT + Vector((0.62, -0.80, 0.03))
    tri_tgt = (mT * 0.55 + meT * 0.45) + Vector((0, 0, -0.03))
    dm = (mT - tri_loc).length
    aim(c, tri_loc, tri_tgt, 160, dm); aim(c, tri_loc + Vector((0.02, 0.06, 0)), tri_tgt, 195, dm)
    c = cam('c_blue1', 70, 4.0); cams['blue1'] = c
    mE = HWf('me', 210)
    aim(c, mE + Vector((0.06, -0.62, 0.0)), mE + Vector((0, 0, -0.05)), 195)
    aim(c, mE + Vector((0.05, -0.54, 0.0)), mE + Vector((0, 0, -0.05)), 228)
    c = cam('c_blue2', 70, 4.0); cams['blue2'] = c
    mM = HWf('mia', 245)
    aim(c, mM + Vector((0.22, -0.60, 0.0)), mM + Vector((0, 0, -0.05)), 228)
    aim(c, mM + Vector((0.19, -0.52, 0.0)), mM + Vector((0, 0, -0.05)), 262)
    c = cam('c_me2', 85, 2.2); cams['me2'] = c
    aim(c, HW['me'] + Vector((-0.20, -0.62, -0.02)), HW['me'] + Vector((0, 0, -0.04)), 262)
    aim(c, HW['me'] + Vector((-0.17, -0.53, -0.02)), HW['me'] + Vector((0, 0, -0.03)), 295)
    c = cam('c_jake', 75, 2.4); cams['jake'] = c
    jA = HWf('jake', 305)
    aim(c, jA + Vector((0.10, -0.62, 0.0)), jA + Vector((0, 0, -0.03)), 295)
    aim(c, jA + Vector((0.08, -0.55, 0.0)), jA + Vector((0, 0, -0.03)), 318)
    c = cam('c_jake2', 75, 2.4); cams['jake2'] = c
    jB = HWf('jake', 345)
    aim(c, jB + Vector((-0.40, -0.50, 0.0)), jB + Vector((0, 0, -0.03)), 318)
    aim(c, jB + Vector((-0.34, -0.42, 0.0)), jB + Vector((0, 0, -0.03)), 362)
    c = cam('c_me3', 85, 2.4); cams['me3'] = c
    aim(c, HW['me'] + Vector((0.05, -0.52, 0.0)), HW['me'] + Vector((0, 0, -0.03)), 362)
    aim(c, HW['me'] + Vector((0.04, -0.44, 0.0)), HW['me'] + Vector((0, 0, -0.03)), END - 1)
    for k, f in SH.items():
        m = sc.timeline_markers.new(k, frame=f); m.camera = cams[k]
    sc.camera = cams['trip']
    for ob in bpy.data.objects:
        ad = ob.animation_data
        if ad and ad.action:
            for fc in getattr(ad.action, 'fcurves', []):
                for kp in fc.keyframe_points:
                    if ob.name == 'c_trip':
                        kp.interpolation = 'LINEAR'
                    elif ob.name.startswith('c_'):
                        kp.interpolation = 'LINEAR'
                    elif ob is teach and fc.data_path in ('location', 'rotation_euler'):
                        kp.interpolation = 'QUAD'; kp.easing = 'EASE_IN'   # gravity: accelerates into the floor
                    else:
                        kp.interpolation = 'BEZIER'
    return sc


if __name__ == '__main__':
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    ap = argparse.ArgumentParser()
    ap.add_argument('--still', type=int, nargs='*')
    ap.add_argument('--out', default='/tmp/v4_%04d.png')
    ap.add_argument('--render')
    ap.add_argument('--start', type=int, default=0)
    ap.add_argument('--end', type=int, default=END - 1)
    ap.add_argument('--w', type=int, default=540)
    ap.add_argument('--h', type=int, default=960)
    ap.add_argument('--samples', type=int, default=16)
    ap.add_argument('--hair', type=float, default=1.0)
    ap.add_argument('--threads', type=int, default=0)
    ap.add_argument('--step', type=int, default=1)
    ap.add_argument('--offset', type=int, default=0)
    a = ap.parse_args(argv)
    sc = build(a)
    if a.threads:
        sc.render.threads_mode = 'FIXED'; sc.render.threads = a.threads
    if a.still is not None:
        for f in a.still:
            sc.frame_set(f)
            sc.render.filepath = a.out % f
            bpy.ops.render.render(write_still=True)
            print('WROTE', sc.render.filepath, flush=True)
    if a.render:
        os.makedirs(a.render, exist_ok=True)
        sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 93
        for f in range(a.start + a.offset, a.end + 1, a.step):
            out = os.path.join(a.render, f'{f:04d}.jpg')
            if os.path.exists(out):
                continue
            sc.frame_set(f)
            sc.render.filepath = out
            bpy.ops.render.render(write_still=True)
            print('FRAME', f, flush=True)
