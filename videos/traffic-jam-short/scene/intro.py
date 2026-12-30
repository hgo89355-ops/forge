"""First seconds of the Short, moving.  python intro.py OUTDIR WxH SAMPLES T_CUT T_END START STEP [only_frames]
shot 1 (0..T_CUT): you drive at us, the jam stays behind.  shot 2: the guy in front and his bus-sized gap."""
import sys, os, math, time
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
out, res, spp, TC, TE, st, step = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]), float(sys.argv[5]), int(sys.argv[6]), int(sys.argv[7]); only = [int(x) for x in sys.argv[8].split(',')] if len(sys.argv) > 8 else None
FPS = 24; N = round(TE*FPS); CUT = round(TC*FPS); os.makedirs(out, exist_ok=True); BUS_ON, BUS_LAND = 1.28, 1.72      # seconds into shot 2; lands on the word "bus"
src = open(os.path.join(D, 'stills3.py')).read().rsplit('sc.render.filepath = outp', 1)[0]
def setup(which):
    g = {'__file__': os.path.join(D, 'stills3.py'), '__name__': 's'}; sys.argv = ['x', which, 'o', res, spp]; exec(src, g); s = g['sc']; c = s.cycles; s.render.use_persistent_data = True
    c.max_bounces = 3; c.diffuse_bounces = 1; c.glossy_bounces = 2; c.transmission_bounces = 0; c.transparent_max_bounces = 4; c.caustics_reflective = c.caustics_refractive = False; c.use_adaptive_sampling = True; c.adaptive_threshold = .06; c.adaptive_min_samples = 4; c.denoising_prefilter = 'FAST'; c.seed = 7
    return g
def spin(o, d):
    from mathutils import Quaternion
    for ch in o.children:
        if ch.type == 'MESH' and ch.data.name == 'wheel': ch.rotation_euler.x = -d/.335 * (1 if ch.location.x > 0 else -1)
        if ch.type == 'EMPTY' and ch.name.startswith('Wheel'): ch.rotation_quaternion = Quaternion((1, 0, 0), d/.37)
        elif ch.type == 'EMPTY': spin(ch, d)
ease = lambda x: 0 if x <= 0 else 1 if x >= 1 else x*x*(3-2*x)
def aim(cm, tgt): cm.rotation_euler = (tgt - cm.location).to_track_quat('-Z', 'Y').to_euler()
def shot1(frames):
    import bpy; from mathutils import Vector
    g = setup('first'); s = g['sc']; h = bpy.data.objects['hero']; cm = s.camera; c0 = cm.location.copy(); jam = [(o, o.location.copy()) for o in bpy.data.objects if o.name.startswith('car') and o.type == 'MESH' and o.parent is None and abs(o.location.x) < 5.2]; print('jam', len(jam))
    for f in frames:
        t = f/FPS; d = 5.2*t; h.location.y = -d; spin(h, d); k = ease(t/max(TC, .1)); cm.location = c0 + Vector((-.6*k, -d - .4*k, .9*k)); aim(cm, Vector((.1, 4.2 - d + 2*k, 1.55)))
        for o, p in jam: q = .55*(1 - math.exp(-t*2.2)); o.location.y = p.y - q; spin(o, q)      # last little roll before they stand still
        save(s, f)
def shot2(frames):
    import bpy; from mathutils import Vector
    g = setup('gap'); s = g['sc']; cm = s.camera; B = g['BUS']; M = g['GAPM']; T0 = CUT/FPS; L = TE - T0
    for f in frames:
        t = f/FPS - T0; d = 3.4*t
        for o, p in g['ROLL']: o.location.y = p + d; spin(o, d)
        x = min(max((t - BUS_ON)/(BUS_LAND - BUS_ON), 0), 1); u = t - BUS_LAND; B.location = (0, g['BUSY'] + d, 9*(1 - x*x) if x < 1 else .12*abs(math.sin(u*15))*math.exp(-u*8))
        for c in B.children: c.hide_render = x <= 0
        m = ease((t - .55)/.45); M.location.y = 10.5 + d; M.scale.y = max(m, .001); M.hide_render = m <= 0
        q = ease(t/(L*.8)); cm.location = Vector((1.2, -7.6, 4.8)).lerp(Vector((2.6, -5.2, 11.6)), q) + Vector((0, d, 0)); aim(cm, Vector((.1, 8.5 + 3.2*q + d, .6))); save(s, f)
def save(s, f):
    import bpy; t = time.time(); s.render.filepath = f'{out}/{f:04d}.png'; bpy.ops.render.render(write_still=True); print('T', f, round(time.time()-t, 1), flush=True)
F = only or list(range(st, N, step)); F = [f for f in F if not os.path.exists(f'{out}/{f:04d}.png')]
a, b = [f for f in F if f < CUT], [f for f in F if f >= CUT]
if a: shot1(a)
if b: shot2(b)
