"""Extra parts for script v4: a cable that can heat up, melt, bend, snap and be repaired, plus tags, pizza, smoke, knot."""
import math, random, bpy, numpy as np
from mathutils import Vector
import models as Mo
from models import M, b, slab, tube, cyl, empty, link, bsdf, hide, smooth, glowmat, group, text, DESK
Y_FAR, Y_TIP, NP = -16.0, -.45, 64; YB = -1.62            # wires run from far away to the plug; they bend just behind the body
def new_math(nt):
    def f(op, x, y=None):
        n = nt.nodes.new('ShaderNodeMath'); n.operation = op
        for i, v in enumerate((x, y)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: nt.links.new(v, n.inputs[i])
        return n.outputs[0]
    return f
def copper(name):
    """bare copper with light running inside it. .glow = (place cm, spacing cm, strength), .heat = (colour, strength)"""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; lk = nt.links.new; p = bsdf(m); p.inputs['Base Color'].default_value = (.93, .38, .15, 1); p.inputs['Metallic'].default_value = 1; p.inputs['Roughness'].default_value = .24; f = new_math(nt)
    V = [nt.nodes.new('ShaderNodeValue').outputs[0] for _ in range(5)]; V[4].default_value = 1; tc = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); lk(tc.outputs['UV'], sx.inputs[0]); L = Y_TIP-Y_FAR
    d = f('ABSOLUTE', f('SUBTRACT', f('FLOORED_MODULO', f('SUBTRACT', f('MULTIPLY', f('ADD', f('MULTIPLY', sx.outputs['X'], V[4]), V[3]), L), V[0]), V[1]), f('MULTIPLY', V[1], .5))); k = f('POWER', f('MAXIMUM', f('SUBTRACT', 1, f('DIVIDE', d, 1.0)), 0), 1.6)
    cr = nt.nodes.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements; e[0].color = (1, .22, .02, 1); e[1].color = (1, .72, .22, 1); e[1].position = .75; lk(k, cr.inputs[0])
    e1 = nt.nodes.new('ShaderNodeEmission'); lk(cr.outputs[0], e1.inputs[0]); lk(f('MULTIPLY', k, V[2]), e1.inputs[1]); e2 = nt.nodes.new('ShaderNodeEmission'); e2.inputs[1].default_value = 0
    a1, a2 = nt.nodes.new('ShaderNodeAddShader'), nt.nodes.new('ShaderNodeAddShader'); lk(p.outputs[0], a1.inputs[0]); lk(e1.outputs[0], a1.inputs[1]); lk(a1.outputs[0], a2.inputs[0]); lk(e2.outputs[0], a2.inputs[1]); lk(a2.outputs[0], nt.nodes['Material Output'].inputs[0]); return m, V, e2
def braid(name):
    """returns (material, start, length): the visible part of the cable, so the pattern stays put while it grows"""
    m = M(name, (.80, .81, .83), .55); nt = m.node_tree; f = new_math(nt); lk = nt.links.new; tc = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); lk(tc.outputs['UV'], sx.inputs[0]); st, ln = (nt.nodes.new('ShaderNodeValue').outputs[0] for _ in range(2)); st.default_value, ln.default_value = 0, 1; u, v = f('MULTIPLY', f('ADD', f('MULTIPLY', sx.outputs['X'], ln), st), 450.), f('MULTIPLY', sx.outputs['Y'], math.tau*10)
    k = f('MULTIPLY', f('SINE', f('ADD', u, v)), f('SINE', f('SUBTRACT', u, v))); h = f('ADD', f('MULTIPLY', k, .5), .5); cr = nt.nodes.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements; e[0].position = .25; e[0].color = (.36, .39, .45, 1); e[1].position = .6; e[1].color = (.86, .87, .89, 1); lk(h, cr.inputs[0]); lk(cr.outputs[0], bsdf(m).inputs['Base Color'])
    bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .5; bu.inputs['Distance'].default_value = .03; lk(h, bu.inputs['Height']); lk(bu.outputs[0], bsdf(m).inputs['Normal']); return m, st, ln
def bend(P, th, lb=1.5):
    """P = points of a straight cable; behind the plug it turns sideways by th (radians)"""
    if abs(th) < 1e-4: return P
    d = np.maximum(YB-P[:, 1], 0); g = np.linspace(0, 16, 1601); x = np.clip(g/lb, 0, 1); ph = th*x*x*(3-2*x); cx = np.concatenate([[0], np.cumsum(np.sin(ph[:-1]))])*.01; cy = np.concatenate([[0], np.cumsum(np.cos(ph[:-1]))])*.01
    a = np.interp(d, g, ph); Q = P.copy(); m = P[:, 1] < YB; Q[m, 0] = (np.interp(d, g, cx)+P[:, 0]*np.cos(a))[m]; Q[m, 1] = (YB-np.interp(d, g, cy)+P[:, 0]*np.sin(a))[m]; return Q
class Strand:
    """one wire whose shape is a function of (bend, twist); can break at a place"""
    def __init__(s, root, name, rest, rad, mat, stub=True):
        s.rest = np.array(rest, float); s.o = tube([tuple(p) for p in s.rest], rad, mat, root, name); s.st = tube([tuple(p) for p in s.rest], rad, mat, root, name+'stub') if stub else None; s.root = root; s.key = None; s.L = s.rest[-1, 1]-s.rest[0, 1]
        for o in (s.o, s.st):
            if o: o.data.bevel_factor_mapping_end = o.data.bevel_factor_mapping_start = 'SPLINE'; o.data.splines[0].use_endpoint_u = True; o.data.resolution_u = 4
    def shape(s, P):
        P = np.asarray(P); k = P.tobytes()
        if k == s.key: return
        s.key = k; A = np.c_[P, np.ones(len(P))].astype(np.float32).ravel()
        for o in (s.o, s.st):
            if o: o.data.splines[0].points.foreach_set('co', A); o.data.update_tag()
    def cut(s, k, at=-2.7):
        """k = 0 whole, >0 the ends spring apart"""
        u = (at-s.rest[0, 1])/s.L; s.o.data.bevel_factor_end = 1 if k <= 0 else u-.022*k-.004
        if s.st: s.st.hide_render = k <= 0; s.st.data.bevel_factor_start = min(u+.014*k+.004, .99)
def path(cx, z, end, n=NP):
    y = np.linspace(Y_FAR, Y_TIP, n); q = np.clip((y+2.3)/1.2, 0, 1); q = q*q*(3-2*q); return np.c_[cx+(end-cx)*q, y, z+(.14-z)*q]
class Rig:
    """the plug we build. set(...) says what is there right now"""
    DROP = -.20; phase = staticmethod(lambda t: t*5.5)      # where the running light is (cm); must never jump or move more than a quarter of its spacing per frame
    def __init__(s, x, name):
        R = s.root = empty(name, (x, 0, s.DROP)); P = []; y0, y1 = -1.6, 1.6; s.pl = bpy.data.materials.new(name+'plastic'); s.pl.use_nodes = True; q = bsdf(s.pl); q.inputs['Roughness'].default_value = .36; q.inputs['Coat Weight'].default_value = .4; W = s.pl
        steel, dark, pcb, gold, rub = M('steelp', (.72, .73, .75), .18, 1), M('inside', (.03, .032, .036), .6), M('pcb', (.01, .24, .10), .4, 0, .5), M('gold', (.95, .60, .18), .22, 1), M('rubber', (.62, .64, .67), .6)
        o = b(-.80, .80, y0, y1, -.30, .86, W, .26); c = b(-.60, .60, y0+.28, y1-.22, -.10, 2, W, .10); c.name = 'cutter'; c.hide_render = True; m = o.modifiers.new('c', 'BOOLEAN'); m.object = c; m.operation = 'DIFFERENCE'; m.solver = 'EXACT'; m = o.modifiers.new('sub', 'SUBSURF'); m.subdivision_type = 'SIMPLE'; m.levels = m.render_levels = 0; smooth(o); s.open = o
        la = bpy.data.lattices.new(name+'lat'); la.points_u, la.points_v, la.points_w = 4, 7, 3; s.lat = link(bpy.data.objects.new(name+'lat', la)); s.lat.scale = (1.7, 3.3, 1.2); s.lat.location = (0, 0, .28); m = o.modifiers.new('melt', 'LATTICE'); m.object = s.lat; s.rest = [Vector(p.co) for p in la.points]
        s.whole = smooth(b(-.80, .80, y0, y1, -.30, .86, W, .26)); tip = smooth(b(-.43, .43, y1-.1, y1+.95, .135, .425, steel, .135)); P += [o, c, s.lat, s.whole, tip, b(-.34, .34, y1+.93, y1+.962, .21, .35, dark), b(-.28, .28, y1+.90, y1+.97, .265, .295, gold), b(-.52, .52, y0+.95, y1-.25, -.02, .08, pcb, .02)]
        P += [b(-.40+i*.145, -.33+i*.145, y1-.62, y1-.28, .08, .11, gold) for i in range(6)]
        L = s.lid = empty(name+'lid'); lid = smooth(b(-.615, .615, y0+.265, y1-.205, .60, .872, W, .10)); lid.parent = L; P.append(L)
        s.cm, s.glow, s.heat = copper(name+'cu'); s.cu = [Strand(R, f'{name}cu{i}', path(k*.31, .16, k*.42), .125, s.cm) for i, k in enumerate((-1, 1))]
        for w in s.cu: w.st.data.materials[0] = M('cop', (.90, .36, .14), .25, 1)
        s.th = [Strand(R, f'{name}th{i}', path(k*.065, .2, k*.13), .058, mt) for i, (k, mt) in enumerate(((-1, M('wwht', (.85, .85, .85), .35, 0, .4)), (1, M('wgrn', (.02, .42, .08), .35, 0, .4))))]
        y = np.linspace(Y_FAR, -1.75, NP); s.fo = Strand(R, name+'foil', np.c_[y*0, y, y*0+.2], .172, Mo.Plug.foilmat(None)); y = np.linspace(Y_FAR, -1.9, NP); s.bm, s.js, s.jl = braid(name+'braid'); s.ja = Strand(R, name+'jacket', np.c_[y*0, y, y*0+.19], .47, s.bm, False)
        s.col = empty(name+'collar'); P.append(s.col)
        s.cr = [tube([(0, .09, 0), (0, 0, 0), (0, -.09, 0)], .62-.022*i, rub, s.col) for i in range(6)]; y = np.linspace(y0-1.35, y0+.1, 24); s.core = Strand(s.col, name+'core', np.c_[y*0, y, y*0+.19], .53, rub, False)
        s.chip = empty(name+'chip'); P.append(s.chip); g = s.chm = bpy.data.materials.new('chip'); g.use_nodes = True; p = bsdf(g); p.inputs['Base Color'].default_value = (.95, .22, .01, 1); p.inputs['Roughness'].default_value = .25; p.inputs['Coat Weight'].default_value = .6; p.inputs['Emission Color'].default_value = (1, .28, .02, 1)
        for o in [b(-.30, .30, .02, .62, .08, .25, g, .03)] + [b(k*.34-.04, k*.34+.04, .09+i*.14, .15+i*.14, .08, .12, steel) for k in (-1, 1) for i in range(4)]: o.parent = s.chip
        l = s.cl = bpy.data.lights.new('c', 'POINT'); l.specular_factor = 0; l.color = (1, .4, .08); l.shadow_soft_size = .2; o = link(bpy.data.objects.new('c', l)); o.location = (0, .35, .8); P.append(o)
        s.hl = bpy.data.lights.new('h', 'POINT'); s.hl.color = (1, .30, .06); s.hl.shadow_soft_size = .5; o = link(bpy.data.objects.new('h', s.hl)); o.location = (0, -2.6, 1.2); P.append(o)
        s.rings = []
        for i in range(7): bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=.026, major_segments=72, minor_segments=8, location=(0, -2.6-(i % 4)*1.1, .25), rotation=(math.pi/2, 0, 0)); o = bpy.context.object; o.data.materials.append(glowmat(f'{name}ring{i}', (1, .30, .04), 1.4)); o.visible_shadow = o.visible_glossy = o.visible_diffuse = False; P.append(o); s.rings.append(o)
        s.drips = []
        for i in range(9): bpy.ops.mesh.primitive_uv_sphere_add(radius=.12, segments=20, ring_count=12); o = bpy.context.object; o.data.materials.append(W); o.data.shade_smooth(); P.append(o); s.drips.append(o)
        s.fray = []
        for i in range(4):
            e = empty(f'{name}fray{i}'); P.append(e); s.fray.append(e); rr = random.Random(i); cu = M('cop', (.90, .36, .14), .25, 1)
            for j in range(7): a = j*math.tau/7; r = .05; k = rr.uniform(.10, .24); tube([(r*math.cos(a), 0, r*math.sin(a)), (r*1.6*math.cos(a), .14, r*1.6*math.sin(a)), (k*math.cos(a), .34+rr.uniform(-.06, .1), k*math.sin(a))], .022, cu, e)
        s.sm = glowmat(name+'spark', (1, .62, .15), 6); s.sparks = []
        for i in range(14): bpy.ops.mesh.primitive_ico_sphere_add(radius=.032, subdivisions=1); o = bpy.context.object; o.data.materials.append(s.sm); o.visible_shadow = False; P.append(o); s.sparks.append(o)
        for o in P:
            if o.parent is None: o.parent = R
    def set(s, t=0, slide=0, lid=0, cu=1, thin=0, twist=0, foil=0, jacket=0, collar=0, chip=None, chip_on=1, power=1, rate=5.5, space=2.6, heat=0, melt=0, noise=0, th=0, snap=(0, 0, 0), spark=None, msg=None, shake=0, far=0, lb=1.5):
        """cu, thin 0..1 slid in; power = brightness of the running light; heat, melt 0..1; th = bend; snap = age of each break (left, right, pair); spark = seconds since the last snap"""
        bend = lambda P, a: globals()['bend'](P, a, lb); s.ja.o.data.materials[0] = s.bm
        s.root.location.y = slide; shut = lid >= .999; s.lid.location = (0, 0, 3.4*(1-lid)); hide(s.lid, lid <= .001 or shut); s.open.hide_render = shut; s.whole.hide_render = not shut
        for k, w in enumerate(s.cu):
            P = w.rest.copy(); P[:, 2] += shake*.05*np.sin(P[:, 1]*3+t*36+k); w.shape(bend(P, th)); q = -9*(1-cu); w.o.location.y = w.st.location.y = q; w.o.hide_render = cu <= 0 or (shut and jacket > .9); g = snap[k]; w.cut(g, -2.75-.15*k)
            if w.o.hide_render: w.st.hide_render = True
        yy = s.th[0].rest[:, 1]; am = np.clip((-1.3-yy)/.6, 0, 1); a = twist*(yy+1.3)*3.4
        for k, w in enumerate(s.th):
            P = w.rest.copy(); sg = (-1, 1)[k]; r = .072; P[:, 0] = P[:, 0]*(1-am)+am*(sg*r*np.cos(a)+shake*.05*np.sin(yy*3+t*38)); P[:, 2] += am*(sg*r*np.sin(a)+shake*.06*np.sin(yy*3.4+t*33)); w.shape(bend(P, th)); q = -9*(1-thin); w.o.location.y = w.st.location.y = q; w.o.hide_render = thin <= 0 or (shut and jacket > .9); w.cut(snap[2], -2.95+.2*k)
            if w.o.hide_render: w.st.hide_render = True
        w = s.fo; w.shape(bend(w.rest, th)); w.o.hide_render = foil <= 0 or (shut and jacket > .9)
        if snap[2] > 0: w.cut(snap[2], -2.9)
        else: w.cut(0); w.o.data.bevel_factor_end = .52+.48*foil
        w.st.hide_render = w.o.hide_render or snap[2] <= 0
        for w in (*s.cu, *s.th, s.fo): w.o.data.bevel_factor_start = far      # cable ends inside the charger
        s.ja.shape(bend(s.ja.rest, th)); s.ja.o.hide_render = jacket <= 0; s.ja.o.data.bevel_factor_start = max(0, .58*(1-jacket)) if 0 < jacket < 1 else 0; s.ja.o.data.bevel_factor_end = 1
        if 0 < jacket < 1: s.ja.o.data.bevel_factor_start = 1-.62*jacket
        a = s.ja.o.data.bevel_factor_start; s.js.default_value, s.jl.default_value = a, 1-a; a = s.cu[0].o.data.bevel_factor_start; s.glow[3].default_value, s.glow[4].default_value = a, s.cu[0].o.data.bevel_factor_end-a
        s.core.shape(bend(s.core.rest, th))
        for i, o in enumerate(s.cr): q = bend(np.array([[0, -1.67-i*.23, .19], [0, -1.72-i*.23, .19]]), th); o.location = q[0]; o.rotation_euler.z = math.atan2(q[1][0]-q[0][0], q[0][1]-q[1][1])
        hide(s.col, collar <= 0); s.col.location.y = -9*(1-collar)
        s.glow[0].default_value = s.phase(t) if msg is None else msg; s.glow[1].default_value = 2.6 if msg is None else 60; s.glow[2].default_value = 1.9*power; h = heat; col = Vector((1, .03, .0)).lerp(Vector((1, .24, .02)), h/.72) if h < .72 else Vector((1, .24, .02)).lerp(Vector((1, .80, .48)), (h-.72)/.28); s.heat.inputs[0].default_value = (*col, 1); s.heat.inputs[1].default_value = 1.25*h**1.2; s.hl.energy = 38*h*h
        v = Vector((.82, .82, .82)).lerp(Vector((.30, .17, .08)), melt**1.4); bsdf(s.pl).inputs['Base Color'].default_value = (*v, 1)
        for p, c in zip(s.lat.data.points, s.rest):
            y = c.y*2; e = .5+.5*math.sin(c.y*9+1.3); w = 1.75*melt*(.40+.60*max(-y*.5+.5, 0)); p.co_deform = c+Vector((c.x*.55*w*(1-c.z), .05*math.sin(c.x*7)*w, (-.42*e*w if c.z > 0 else -.16*e*w if c.z == 0 else 0)*(1.25 if c.x > 0 else .8)))
        for i, o in enumerate(s.drips):
            u = min(max(melt*1.7-.09*i-.12, 0), 1); o.hide_render = u <= 0; sd = (-1, 1)[i % 2]; o.location = (sd*(.80+.17*u), -1.35+.33*i, .30-.40*u); o.scale = (.8+.9*u, .9+1.3*u, 1.9-1.1*u)
        c = -1 if chip is None else chip; hide(s.chip, c < 0 or shut); s.chip.location.z = 3.6*(1-max(c, 0)); bsdf(s.chm).inputs['Emission Strength'].default_value = 1.1*chip_on; s.cl.energy = 6*chip_on if c >= .9 and not shut else 0
        for i, q in enumerate(s.rings):
            u = (t*.62+i/len(s.rings)) % 1; q.hide_render = noise <= .02; r = .45+3.6*u; q.scale = (r, r, r); bsdf(q.data.materials[0]).inputs['Alpha'].default_value = min(noise*min(u*6, 1)*(1-u)**1.1, 1)
        for i, e in enumerate(s.fray):
            k, end = i // 2, i % 2; hide(e, snap[k] <= 0 or cu <= 0)
            if snap[k] > 0:
                at = -2.75-.15*k + (-(.022*snap[k]+.004) if end == 0 else .014*snap[k]+.004)*15.55; P = np.array([[(-.31, .31)[k], at, .16], [(-.31, .31)[k], at+.05*(1, -1)[end], .16]]); Q = bend(P, th); e.location = Q[0]; v = Q[1]-Q[0]; e.rotation_euler = (0, 0, math.atan2(-v[0], v[1]))
        rr = random.Random(5)
        for o in s.sparks:
            vx, vy, vz, l = rr.uniform(-4, 4), rr.uniform(-4, 4), rr.uniform(2, 6), rr.uniform(.2, .45); o.hide_render = spark is None or not 0 <= spark < l
            if not o.hide_render: v = Vector((vx, vy, vz-18*spark)); o.location = (.1+vx*spark, -2.85+vy*spark, .3+vz*spark-9*spark**2); o.rotation_euler = v.to_track_quat('Z', 'Y').to_euler(); o.scale = (.7, .7, 1.2+.75*v.length)
class Tag:
    """price tag that stands on a plug; readable from both sides"""
    def __init__(s, tx, col):
        m, k = M('tag'+tx, col, .5), M('tagink', (.02, .02, .025), .6); w = 1.3 if len(tx) > 2 else 1.1; s.root = empty('tag'+tx); P = [slab(-w, w, -.72, .72, -.05, .05, .2, m, .03)]
        for sg in (1, -1): t = text(tx, 0, -.02, .056*sg, 1.45, k); t.rotation_euler = (0, 0 if sg > 0 else math.pi, 0); P.append(t)
        for o in P: o.parent = s.root
class Puffs:
    """soft clouds that always face the camera (smoke, steam)"""
    def __init__(s, n, col, seed=0):
        m = bpy.data.materials.new('puff'); m.use_nodes = True; nt = m.node_tree; lk = nt.links.new; f = new_math(nt); em = nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (*col, 1); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mx = nt.nodes.new('ShaderNodeMixShader'); tc = nt.nodes.new('ShaderNodeTexCoord'); oi = nt.nodes.new('ShaderNodeObjectInfo')
        ln = nt.nodes.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; lk(tc.outputs['Object'], ln.inputs[0]); no = nt.nodes.new('ShaderNodeTexNoise'); no.noise_dimensions = '4D'; no.inputs['Scale'].default_value = 1.7; no.inputs['Detail'].default_value = 3; lk(tc.outputs['Object'], no.inputs[0]); lk(f('MULTIPLY', oi.outputs['Random'], 50.), no.inputs['W'])
        a = f('MULTIPLY', f('MAXIMUM', f('SUBTRACT', 1, ln.outputs['Value']), 0), f('MAXIMUM', f('MULTIPLY', f('SUBTRACT', no.outputs['Fac'], .32), 3.2), 0)); lk(f('MINIMUM', f('MULTIPLY', a, oi.outputs['Alpha']), 1), mx.inputs[0]); lk(tr.outputs[0], mx.inputs[1]); lk(em.outputs[0], mx.inputs[2]); lk(mx.outputs[0], nt.nodes['Material Output'].inputs[0]); s.o = []; s.r = random.Random(seed)
        for i in range(n): me = bpy.data.meshes.new('q'); me.from_pydata([(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [], [(0, 1, 2, 3)]); me.materials.append(m); o = link(bpy.data.objects.new('puff', me)); o.visible_shadow = o.visible_diffuse = o.visible_glossy = False; o['s'] = [s.r.uniform(-1, 1) for _ in range(4)]; s.o.append(o)
    def set(s, t, cam, at, on, rise=3.2, size=1.3, spread=.7, rate=.7, stop=None):
        """stop = time when no new puffs are born"""
        for i, o in enumerate(s.o):
            ph = t*rate+i/len(s.o); u = ph % 1; born = t-u/rate; h = on <= 0 or born < s.t0 or (stop is not None and born > stop); o.hide_render = h
            if not h: r = o['s']; o.location = (at[0]+spread*r[0]*(1+u)+.25*math.sin(u*5+i), at[1]+spread*r[1], at[2]+rise*u); z = size*(.35+u*(1+.3*r[2])); o.scale = (z, z, z); o.rotation_euler = cam.rotation_euler; o.rotation_euler.rotate_axis('Z', r[3]*3+t*.4*r[2]); o.color = (1, 1, 1, on*min(u*8, 1)*(1-u))
    t0 = -99
def pizza():
    P = []; s = type('Pz', (), {})(); s.ch = bpy.data.materials.new('cheese'); s.ch.use_nodes = True; s.pp = bpy.data.materials.new('pepp'); s.pp.use_nodes = True; s.cr = bpy.data.materials.new('crust'); s.cr.use_nodes = True; bsdf(s.ch).inputs['Roughness'].default_value = .35; bsdf(s.ch).inputs['Coat Weight'].default_value = .4; bsdf(s.pp).inputs['Roughness'].default_value = .4; bsdf(s.cr).inputs['Roughness'].default_value = .7
    nt = s.ch.node_tree; n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.2; u = nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .5; u.inputs['Distance'].default_value = .15; tc = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'], n.inputs[0]); nt.links.new(n.outputs['Fac'], u.inputs['Height']); nt.links.new(u.outputs[0], bsdf(s.ch).inputs['Normal'])
    plate = M('plate', (.10, .22, .42), .25, 0, .6); s.root = empty('pizza'); cyl(3.0, .14, (0, 0, .07), plate, .06).parent = s.root; s.sl = []
    for i in range(8):      # eight slices
        a0, a1 = i*math.tau/8+.02, (i+1)*math.tau/8-.02; E = empty('slice', parent=s.root); s.sl.append(E); A = [a0+(a1-a0)*j/8 for j in range(9)]; V = [(.03*math.cos((a0+a1)/2), .03*math.sin((a0+a1)/2), z) for z in (.16, .34)]; F = []
        for z in (.16, .34): V += [(2.35*math.cos(a), 2.35*math.sin(a), z) for a in A]
        F = [(1, 11+j, 12+j) for j in range(8)] + [(2+j, 3+j, 12+j, 11+j) for j in range(8)] + [(0, 2, 11, 1), (0, 1, 19, 10)]; me = bpy.data.meshes.new('sl'); me.from_pydata(V, [], F); me.materials.append(s.ch); o = link(bpy.data.objects.new('sl', me)); o.parent = E
        tube([(2.42*math.cos(a), 2.42*math.sin(a), .33) for a in A], .25, s.cr, E)
        for r, da in ((1.6, -.16), (1.05, .14), (1.95, .2)): a = (a0+a1)/2+da; cyl(.27, .06, (r*math.cos(a), r*math.sin(a), .365), s.pp, .02).parent = E
    def cold(k):
        L = lambda a, c: (*Vector(a).lerp(Vector(c), k), 1); bsdf(s.ch).inputs['Base Color'].default_value = L((.95, .58, .10), (.42, .50, .56)); bsdf(s.pp).inputs['Base Color'].default_value = L((.62, .05, .02), (.22, .16, .22)); bsdf(s.cr).inputs['Base Color'].default_value = L((.62, .30, .09), (.30, .30, .33))
    s.cold = cold; cold(0); return s
def video():
    """a huge video file: film frame with play button and progress bar, lying flat"""
    k, w, r, g = glowmat('vk', (.02, .02, .03), 1), glowmat('vw', (.9, .9, .92), .95), glowmat('vr', (1, .04, .03), 1.1), glowmat('vg', (.10, .22, .50), 1); P = [slab(-1.3, 1.3, -.95, .95, 0, .12, .1, k, .02), slab(-1.18, 1.18, -.55, .62, .12, .13, .05, g)]
    me = bpy.data.meshes.new('pl'); me.from_pydata([(-.24, -.26, .14), (-.24, .34, .14), (.34, .04, .14)], [], [(0, 2, 1)]); me.materials.append(w); P.append(link(bpy.data.objects.new('pl', me)))
    for i in range(8): P += [slab(-1.17+i*.3, -1.0+i*.3, y, y+.15, .12, .13, .03, w) for y in (.72, )]
    P.append(slab(-1.1, 1.1, -.80, -.68, .12, .13, .05, glowmat('vb', (.3, .3, .34), 1))); bar = slab(0, 1, -.81, -.67, .13, .14, .001, r); bar.location.x = -1.1; P.append(bar); R = group(P, 'video'); return R, bar
class Knot:
    """braided cable that snakes along an overhand knot, then pulls tight"""
    def __init__(s):
        T = np.linspace(math.pi+.45, 3*math.pi-.45, 74); K = np.c_[np.sin(T)+2*np.sin(2*T), np.cos(T)-2*np.cos(2*T), -np.sin(3*T)*1.0]; n = 16; u = np.linspace(1, 0, n, endpoint=False)[:, None]
        def leg(p, sx): return np.array([[p[0]+sx*(.9*a+.8*a*a), p[1]-9*a, p[2]*(1-a)-.0*a] for a in u[:, 0]])
        s.K = np.r_[leg(K[0], 1), K, leg(K[-1], -1)[::-1]]; s.mid = np.r_[np.zeros(n), np.sin(np.linspace(0, math.pi, 74))**.5, np.zeros(n)]; s.w = Strand(None, 'knot', s.K, .43, *s.mat(), False)
    def mat(s): m, s.st, s.ln = braid('kbraid'); return (m,)
    def set(s, k, tight):
        z = 1.22-.45*tight; P = s.K.copy(); P[:, :2] *= z; P[:, 1] += .5*(1-z); P[:, 2] = P[:, 2]*(.78)+DESK+1.35; s.w.shape(P); s.w.o.hide_render = k <= 0; s.w.o.data.bevel_factor_end = s.ln.default_value = max(k, .01)
