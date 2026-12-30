# first frame: the back of a landing jet above a runway, pipe pointing down
G = 9.0   # height of the pipe above the ground
grey = [M('ti1', (.50, .47, .43), .30, 1), M('ti2', (.36, .40, .50), .28, 1), M('ti3', (.52, .43, .33), .30, 1)]
mw = pipe(T, grey, steel, hot, pet, plume=8.6, fire=.75)
skin = M('skin', (.27, .30, .33), .38, .2, .3); skin2 = M('skin2', (.17, .19, .215), .45, .2)
def sect(x, w, h, zc, p=2.6, k=64): return [(x, w*math.copysign(abs(math.cos(tau*i/k))**(2/p), math.cos(tau*i/k)), zc + h*math.copysign(abs(math.sin(tau*i/k))**(2/p), math.sin(tau*i/k))) for i in range(k)]
def loft(rows, m, cap=True):
    k = len(rows[0]); V = [v for r in rows for v in r]; F = [(j*k+i, j*k+(i+1) % k, (j+1)*k+(i+1) % k, (j+1)*k+i) for j in range(len(rows)-1) for i in range(k)]
    if cap: F.append(tuple(range(k)))
    return mesh(V, F, [m])
loft([sect(-30, .3, .3, .2), sect(-27, 1.5, 1.2, .3), sect(-22, 2.6, 1.9, .6), sect(-15, 3.4, 2.0, .5), sect(-7, 3.2, 1.8, .3), sect(-3, 2.2, 1.55, .15), sect(-.6, 1.36, 1.3, .02, 2.1), sect(-.25, 1.22, 1.22, 0, 2), sect(-.25, 1.05, 1.05, 0, 2), sect(-2, 1.05, 1.05, 0, 2)], skin)
def slab(P, th, m):       # flat wing with thin edges
    P = [Vector(p) for p in P]; n = (P[1]-P[0]).cross(P[2]-P[0]).normalized(); c = sum(P, Vector())/len(P); k = len(P); V = P + [c+(p-c)*.82+n*th for p in P] + [c+(p-c)*.82-n*th for p in P]; F = []
    for o in (k, 2*k): F += [(i, (i+1) % k, o+(i+1) % k, o+i) for i in range(k)] + [tuple(range(o, o+k))]
    mesh(V, F, [m], None, False)
for s in (-1, 1):
    slab([(-17, s*2.8, .5), (-10, s*13, .3), (-7.6, s*13, .3), (-6, s*2.8, .5)], .16, skin); slab([(-6.4, s*2.3, .2), (-2.2, s*6.6, .1), (-.4, s*6.4, .1), (-1.6, s*1.7, .2)], .10, skin2); slab([(-8.5, s*2.2, 1.4), (-4.2, s*4.2, 6.6), (-2.2, s*4.2, 6.6), (-2.6, s*1.9, 1.3)], .12, skin)
    b(-14.3, -13.9, s*2.6-.14, s*2.6+.14, -6.0, -1, steel, .05); o = lathe([circ((-.35, 0, 0), X, .9), circ((-.35, 0, 0), X, 1.3), circ((.35, 0, 0), X, 1.3), circ((.35, 0, 0), X, .9)], [M('tyre', (.02, .02, .022), .7)], Matrix.Translation((-14.1, s*2.6, -6.3)) @ Matrix.Rotation(math.pi/2, 4, 'Z')); 
lathe([circ((-.24, 0, 0), X, 1.21), circ((-.24, 0, 0), X, 1.01)], [dark], Matrix(), False)     # dark seal round the pipe
cyl(-2, -.02, 1.0, dark)      # pipe going into the jet
# airfield
Wd.sky(sc); sun = bpy.data.objects['sun']; sun.rotation_euler = (math.radians(50), math.radians(12), math.radians(20)); sun.data.energy = 4.2
Wd.HAZE[0] = 90; g = -G
b(-900, 900, -14, 60, g-.3, g, Wd.asphalt()); wh = M('line', (.78, .78, .75), .6); Wd.boxes([(-900, 900, -11, -10.4, g, g+.01), (-900, 900, 57, 57.6, g, g+.01)] + [(x, x+14, 22.5, 23.3, g, g+.01) for x in range(-600, 600, 26)], wh)
b(-900, 900, 60, 700, g-.4, g-.05, Wd.noisy('grass', (.05, .11, .02), (.15, .21, .05), .12)); b(-900, 900, -400, -14, g-.4, g-.05, Wd.noisy('grass', (.05, .11, .02), (.15, .21, .05), .12))
hb = [M('h1', (.55, .60, .64), .6), M('h2', (.38, .45, .52), .6), M('h3', (.62, .58, .50), .6)]
for i, x in enumerate(range(-150, 190, 46)):       # hangars
    k = 20; h = 11 + 3*(i % 3); prof = [(x+19*math.cos(math.pi*j/k), g + h*(.35 + .65*math.sin(math.pi*j/k)) if 0 < j < k else g) for j in range(k+1)]; V = [(q, y, z) for y in (170, 215) for q, z in prof]; mesh(V, [(j, j+1, k+1+j+1, k+1+j) for j in range(k)] + [tuple(range(k+1))], [hb[i % 3]], None, False); b(x-12, x+12, 169.4, 170, g, g+h*.62, M('door', (.12, .16, .20), .5))
b(58, 62, 150, 154, g, g+26, hb[2]); b(55.5, 64.5, 147.5, 156.5, g+26, g+31, M('tower', (.05, .10, .14), .1)); b(55, 65, 147, 157, g+31, g+32, hb[0])
tm = [Wd.tree_mesh(i, 11+i) for i in range(4)]; R = random.Random(2)
for _ in range(170): o = bpy.data.objects.new('t', tm[R.randrange(4)]); sc.collection.objects.link(o); o.location = (R.uniform(-260, 300), R.uniform(225, 270), g-.2); s = R.uniform(1.5, 2.6); o.scale = (s, s, s)
light((3, -14, -4), (1, 0, -1), 1500, 6, (1, .96, .9)); light((9, -3, 2), (2, 0, -1), 500, 4, (.85, .92, 1))
gl = bpy.data.lights.new('gl', 'SPOT'); gl.energy = 9000; gl.color = (1, .42, .10); gl.spot_size = math.radians(50); gl.spot_blend = 1; o = bpy.data.objects.new('gl', gl); sc.collection.objects.link(o); o.location = mw[2] @ Vector((2.2, 0, 0))
cam((9.5, -13.5, -2.6), (.55, 0, -1.2), 40)
