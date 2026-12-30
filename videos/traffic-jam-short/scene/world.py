"""The place: a highway through green hills with a city far ahead. All made in code. Road runs along +Y."""
import bpy, math, random
import numpy as np
import car as C
from mathutils import Vector
LW = 3.5
def _n(nt, k, **kw):
    n = nt.nodes.new(k)
    for a, v in kw.items(): n.inputs[a.replace('_', ' ')].default_value = v
    return n
HAZE = [60]   # metres before the haze starts
def haze(m, far=900, col=(.50, .68, .90), top=.85):
    """distance haze: far things fade into the sky"""
    nt = m.node_tree; out = nt.nodes['Material Output']; sh = out.inputs[0].links[0].from_socket; cd = nt.nodes.new('ShaderNodeCameraData'); r = _n(nt, 'ShaderNodeMapRange', From_Min=HAZE[0], From_Max=far + HAZE[0], To_Min=0, To_Max=top); e = _n(nt, 'ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); x = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(cd.outputs['View Distance'], r.inputs['Value']); nt.links.new(r.outputs[0], x.inputs[0]); nt.links.new(sh, x.inputs[1]); nt.links.new(e.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], out.inputs[0]); return m
def sky(sc):
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; lk = nt.links.new; bg = nt.nodes['Background']; t = nt.nodes.new('ShaderNodeTexCoord'); s = nt.nodes.new('ShaderNodeSeparateXYZ'); lk(t.outputs['Generated'], s.inputs[0])
    cr = nt.nodes.new('ShaderNodeValToRGB'); lk(s.outputs['Z'], cr.inputs[0]); e = cr.color_ramp.elements; e[0].position = 0; e[0].color = (.60, .77, .95, 1); e[1].position = .55; e[1].color = (.05, .21, .62, 1); q = e.new(.16); q.color = (.22, .48, .88, 1)
    # clouds on a flat layer
    d = _n(nt, 'ShaderNodeVectorMath'); d.operation = 'DIVIDE'; ad = _n(nt, 'ShaderNodeMath'); ad.operation = 'ADD'; ad.inputs[1].default_value = .12; lk(s.outputs['Z'], ad.inputs[0]); cb = nt.nodes.new('ShaderNodeCombineXYZ'); [lk(ad.outputs[0], cb.inputs[i]) for i in range(3)]; lk(t.outputs['Generated'], d.inputs[0]); lk(cb.outputs[0], d.inputs[1])
    n = _n(nt, 'ShaderNodeTexNoise', Scale=1.5, Detail=9, Roughness=.55); lk(d.outputs[0], n.inputs['Vector']); r = _n(nt, 'ShaderNodeMapRange', From_Min=.52, From_Max=.70); lk(n.outputs['Fac'], r.inputs['Value']); x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; lk(r.outputs[0], x.inputs['Factor']); lk(cr.outputs[0], x.inputs['A']); x.inputs['B'].default_value = (.97, .98, 1, 1); lk(x.outputs['Result'], bg.inputs[0])
    lp = nt.nodes.new('ShaderNodeLightPath'); st = _n(nt, 'ShaderNodeMapRange', To_Min=.85, To_Max=1.0); lk(lp.outputs['Is Camera Ray'], st.inputs['Value']); lk(st.outputs[0], bg.inputs[1])
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = 4.6; l.angle = math.radians(1.2); l.color = (1, .93, .82); o = bpy.data.objects.new('sun', l); sc.collection.objects.link(o); o.rotation_euler = (math.radians(46), math.radians(-36), 0)
def box(x0, x1, y0, y1, z0, z1, m, bev=0):
    V = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]; me = bpy.data.meshes.new('b'); me.from_pydata(V, [], [(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]); me.materials.append(m); o = bpy.data.objects.new('b', me); bpy.context.collection.objects.link(o)
    if bev: q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 3
    return o
def boxes(L, m):
    """many boxes in one mesh"""
    V, F = [], []
    for x0, x1, y0, y1, z0, z1 in L: k = len(V); V += [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]; F += [tuple(k+i for i in f) for f in ((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3))]
    me = bpy.data.meshes.new('bs'); me.from_pydata(V, [], F); me.materials.append(m); o = bpy.data.objects.new('bs', me); bpy.context.collection.objects.link(o); return o
def asphalt():
    m = bpy.data.materials.new('asphalt'); m.use_nodes = True; nt = m.node_tree; lk = nt.links.new; b = nt.nodes['Principled BSDF']; t = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, .06, 1); lk(t.outputs['Object'], mp.inputs[0])
    g, tr, bl = _n(nt, 'ShaderNodeTexNoise', Scale=38, Detail=6), _n(nt, 'ShaderNodeTexNoise', Scale=1.3, Detail=4), _n(nt, 'ShaderNodeTexNoise', Scale=.22, Detail=5); lk(t.outputs['Object'], g.inputs[0]); lk(mp.outputs[0], tr.inputs[0]); lk(t.outputs['Object'], bl.inputs[0])
    a = _n(nt, 'ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = .35; lk(g.outputs['Fac'], a.inputs[0]); a2 = _n(nt, 'ShaderNodeMath'); a2.operation = 'MULTIPLY_ADD'; a2.inputs[1].default_value = .55; lk(tr.outputs['Fac'], a2.inputs[0]); lk(a2.outputs[0], a.inputs[2]); a3 = _n(nt, 'ShaderNodeMath'); a3.operation = 'MULTIPLY'; a3.inputs[1].default_value = .2; lk(bl.outputs['Fac'], a3.inputs[0]); lk(a3.outputs[0], a2.inputs[2])
    c = nt.nodes.new('ShaderNodeValToRGB'); e = c.color_ramp.elements; e[0].position = .32; e[0].color = (.035, .037, .041, 1); e[1].position = .75; e[1].color = (.125, .125, .125, 1); lk(a.outputs[0], c.inputs[0]); lk(c.outputs[0], b.inputs['Base Color'])
    r = _n(nt, 'ShaderNodeMapRange', From_Min=.42, From_Max=.60, To_Min=.62, To_Max=.16); lk(bl.outputs['Fac'], r.inputs['Value']); lk(r.outputs[0], b.inputs['Roughness']); bu = _n(nt, 'ShaderNodeBump', Strength=.15, Distance=.01); lk(g.outputs['Fac'], bu.inputs['Height']); lk(bu.outputs[0], b.inputs['Normal']); return haze(m)
def noisy(name, c0, c1, scale, rough=.9, far=900):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough; t = nt.nodes.new('ShaderNodeTexCoord'); n = _n(nt, 'ShaderNodeTexNoise', Scale=scale, Detail=10, Roughness=.7); nt.links.new(t.outputs['Object'], n.inputs[0]); c = nt.nodes.new('ShaderNodeValToRGB'); e = c.color_ramp.elements; e[0].position = .35; e[1].position = .68; e[0].color = (*c0, 1); e[1].color = (*c1, 1); nt.links.new(n.outputs['Fac'], c.inputs[0]); nt.links.new(c.outputs[0], b.inputs['Base Color'])
    bu = _n(nt, 'ShaderNodeBump', Strength=.5, Distance=.05); nt.links.new(n.outputs['Fac'], bu.inputs['Height']); nt.links.new(bu.outputs[0], b.inputs['Normal']); return haze(m, far)
def leaf(name, c):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .6; g = nt.nodes.new('ShaderNodeNewGeometry'); r = nt.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].color = (*[x*.45 for x in c], 1); e[1].color = (*[x*1.5 for x in c], 1); nt.links.new(g.outputs['Random Per Island'], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Base Color']); return haze(m)
def tree_mesh(i, seed):
    rg = np.random.default_rng(seed); h = rg.uniform(6, 9); V = []; F = []; MI = []
    for k in range(8): a = 2*math.pi*k/8; V += [(.18*math.cos(a), .18*math.sin(a), -1), (.10*math.cos(a), .10*math.sin(a), h*.65)]
    for k in range(8): j = (k+1) % 8; F.append((2*k, 2*j, 2*j+1, 2*k+1)); MI.append(0)
    B = [(rg.normal(0, 1.1), rg.normal(0, 1.1), h*rg.uniform(.42, .92), rg.uniform(1.1, 1.9)) for _ in range(11)]
    for x, y, z, r in B:
        n = 330; d = rg.normal(size=(n, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; p = d * r * rg.uniform(.75, 1.05, (n, 1)) + (x, y, z); u = np.cross(d, rg.normal(size=(n, 3))); u /= np.linalg.norm(u, axis=1)[:, None]; v = np.cross(d, u) + d * rg.uniform(-.6, .6, (n, 1)); s = rg.uniform(.11, .22, (n, 1))
        k = len(V); Q = np.stack([p - u*s, p + v*s, p + u*s, p - v*s], 1).reshape(-1, 3); V += Q.tolist(); F += [(k+4*q, k+4*q+1, k+4*q+2, k+4*q+3) for q in range(n)]; MI += [1] * n
    me = bpy.data.meshes.new(f'tree{i}'); me.from_pydata(V, [], F); me.materials.append(noisy('bark', (.05, .035, .025), (.12, .09, .06), 8)); me.materials.append(leaf(f'leaf{i}', [(.055, .16, .025), (.09, .20, .03), (.035, .12, .03), (.13, .19, .03)][i % 4])); me.polygons.foreach_set('material_index', MI); return me
def building(i, c, gl):
    m = bpy.data.materials.new(f'bld{i}'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; t = nt.nodes.new('ShaderNodeTexCoord'); s = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(t.outputs['Object'], s.inputs[0]); a = nt.nodes.new('ShaderNodeMath'); a.operation = 'ADD'; nt.links.new(s.outputs[0], a.inputs[0]); nt.links.new(s.outputs[1], a.inputs[1]); cb = nt.nodes.new('ShaderNodeCombineXYZ'); nt.links.new(a.outputs[0], cb.inputs[0]); nt.links.new(s.outputs[2], cb.inputs[1])
    k = _n(nt, 'ShaderNodeTexBrick', Scale=1, Brick_Width=2.6, Row_Height=3.6, Mortar_Size=.45); k.offset = 0; k.inputs['Color1'].default_value = (*gl, 1); k.inputs['Color2'].default_value = (*[x*.6 for x in gl], 1); k.inputs['Mortar'].default_value = (*c, 1); nt.links.new(cb.outputs[0], k.inputs[0]); nt.links.new(k.outputs[0], b.inputs['Base Color']); r = _n(nt, 'ShaderNodeMapRange', To_Min=.12, To_Max=.8); nt.links.new(k.outputs['Fac'], r.inputs['Value']); nt.links.new(r.outputs[0], b.inputs['Roughness']); return haze(m, 1100, top=.8)
def highway(sc, lanes=3, y0=-60, y1=700, sign_y=None, sign=('LEAVE', 'A GAP'), seed=3):
    R = random.Random(seed); sky(sc); w = lanes*LW/2; white = C.mat('line', (.75, .75, .72), .6); yel = C.mat('yline', (.75, .45, .03), .6); conc = noisy('conc', (.30, .29, .27), (.46, .45, .42), 1.2, .85); steel = C.mat('steel', (.45, .47, .49), .4, .8); A = asphalt()
    box(-w-2.6, w+2.6, y0, y1, -.4, 0, A); ox = -w - 4.2 - w - 2.6          # our side, then the other carriageway
    box(ox-w-2.6, ox+w+2.6, y0, y1, -.4, -.02, A)
    box(w+.05, w+.17, y0, y1, .001, .006, white); box(-w-.17, -w-.05, y0, y1, .001, .006, yel); box(ox-w-.17, ox-w-.05, y0, y1, -.018, -.014, white); box(ox+w+.05, ox+w+.17, y0, y1, -.018, -.014, yel)
    D = []; 
    for l in range(1, lanes):
        y = y0 + 2
        while y < min(y1, 420): D += [(-w+l*LW-.07, -w+l*LW+.07, y, y+3, .001, .006), (ox-w+l*LW-.07, ox-w+l*LW+.07, y, y+3, -.018, -.013)]; y += 9
    boxes(D, white)
    # middle wall
    xm = -w - 3.4; me = bpy.data.meshes.new('wall'); pr = [(-.32, 0), (-.30, .22), (-.13, .42), (-.10, .95), (.10, .95), (.13, .42), (.30, .22), (.32, 0)]; me.from_pydata([(xm+x, y, z) for y in (y0, y1) for x, z in pr], [], [(i, i+1, i+9, i+8) for i in range(7)]); me.materials.append(conc); sc.collection.objects.link(bpy.data.objects.new('wall', me))
    # guard rail on the right
    rx = w + 2.9; boxes([(rx-.03, rx+.05, y0, y1, .52, .62), (rx-.03, rx+.05, y0, y1, .68, .80), (rx+.01, rx+.05, y0, y1, .60, .70)] + [(rx+.05, rx+.17, y, y+.12, -.3, .74) for y in range(int(y0), 300, 3)], steel)
    # lamp posts on the middle wall
    boxes([b for y in range(int(y0)+20, 600, 42) for b in ((xm-.09, xm+.09, y-.09, y+.09, .9, 10), (xm-2.6, xm+2.6, y-.06, y+.06, 9.9, 10.05), (xm+1.9, xm+2.9, y-.16, y+.16, 9.82, 9.95), (xm-2.9, xm-1.9, y-.16, y+.16, 9.82, 9.95))], steel)
    # ground with rolling banks and far hills
    gx = np.concatenate([np.linspace(-520, -40, 60), np.linspace(-38, 38, 77), np.linspace(40, 520, 60)]); gy = np.concatenate([np.linspace(y0-40, 260, 90), np.linspace(270, 1500, 90)]); X, Y = np.meshgrid(gx, gy); el, er = ox - w - 2.6, w + 3.2
    d = np.maximum(np.maximum(el - X, X - er), 0); Z = -.45 + 2.6*(1-np.exp(-d/14)) + 1.2*np.sin(X*.05+1)*np.sin(Y*.021)*np.clip(d/30, 0, 1) + np.clip(d-60, 0, None)*.13*(1+.6*np.sin(Y*.006+X*.004)+.35*np.sin(Y*.017)); Z[d == 0] = -.45
    n0, n1 = X.shape; me = bpy.data.meshes.new('ground'); me.from_pydata(np.stack([X, Y, Z], -1).reshape(-1, 3).tolist(), [], [(i*n1+j, i*n1+j+1, (i+1)*n1+j+1, (i+1)*n1+j) for i in range(n0-1) for j in range(n1-1)]); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.materials.append(noisy('grass', (.045, .10, .018), (.16, .22, .05), .45)); sc.collection.objects.link(bpy.data.objects.new('ground', me))
    from scipy.interpolate import RegularGridInterpolator as RG
    hz = RG((gy, gx), Z); T = [tree_mesh(i, 11+i) for i in range(6)]
    for _ in range(520):
        side = R.choice((-1, 1)); y = y0 + (R.random()**1.5) * 900; off = 4 + R.random()**1.8 * 130; x = er + off if side > 0 else el - off
        if off < 9 and R.random() < .55: continue
        o = bpy.data.objects.new('t', T[R.randrange(6)]); sc.collection.objects.link(o); o.location = (x, y, float(hz((y, x))) - .1); s = R.uniform(.7, 1.35); o.scale = (s, s, s*R.uniform(.9, 1.15)); o.rotation_euler[2] = R.uniform(0, 6.3)
    # city far ahead
    M = [building(0, (.45, .44, .42), (.10, .17, .24)), building(1, (.30, .33, .37), (.06, .12, .20)), building(2, (.52, .44, .35), (.12, .15, .18)), building(3, (.20, .26, .33), (.10, .22, .34))]
    for i in range(70):
        x = R.gauss(30, 105); y = R.uniform(760, 1050); hgt = max(18, R.gauss(110, 45) * math.exp(-((x-30)/140)**2)); a, b = R.uniform(14, 28), R.uniform(14, 26); box(x-a/2, x+a/2, y-b/2, y+b/2, -5, hgt, R.choice(M))
        if hgt > 70 and R.random() < .6: box(x-a*.3, x+a*.3, y-b*.3, y+b*.3, hgt, hgt+R.uniform(5, 16), R.choice(M))
    if sign_y:
        g = C.mat('signgreen', (.005, .16, .07), .4); boxes([(rx+.6, rx+1.0, sign_y, sign_y+.35, -.3, 8.6), (xm-.18, xm+.18, sign_y, sign_y+.35, .9, 8.6), (xm, rx+1, sign_y+.02, sign_y+.3, 8.0, 8.25), (xm, rx+1, sign_y+.02, sign_y+.3, 6.6, 6.8)], steel); box(-3.6, 3.6, sign_y-.12, sign_y, 5.9, 9.0, g); boxes([(-3.45, 3.45, sign_y-.135, sign_y-.12, 8.82, 8.88), (-3.45, 3.45, sign_y-.135, sign_y-.12, 6.02, 6.08)], white)
        for i, tx in enumerate(sign):
            cu = bpy.data.curves.new('s', 'FONT'); cu.body = tx; cu.align_x = 'CENTER'; cu.size = 1.25; cu.font = bpy.data.fonts.load('/usr/share/fonts/opentype/inter/Inter-Bold.otf', check_existing=True); cu.materials.append(white); o = bpy.data.objects.new('s', cu); sc.collection.objects.link(o); o.location = (0, sign_y-.14, 7.65 - i*1.25); o.rotation_euler = (math.pi/2, 0, 0)
    return ox
