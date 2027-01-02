"""Script v5, moving: every few seconds something breaks, then gets fixed. All times come from timing.py (the words file).
python anim.py OUTDIR WxH SPP [STEP] [FIRST LAST | t=1.2,3.4]    frames numbered at 24 fps; STEP 1 = every frame; frames that exist are skipped"""
import sys, os, time, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, models as Mo, parts4 as P4; from mathutils import Vector; from timing import T, END, FPS, N
def E(x): return 0 if x <= 0 else 1 if x >= 1 else x*x*(3-2*x)
def Gk(x): x = min(max(x, 0), 1); return .7*x+.3*E(x)      # camera move that never stops at the end of a scene
def ramp(t, a, d): return E((t-a)/d)
def out(t, a, d): x = min(max((t-a)/d, 0), 1); return 1-(1-x)**3
def spring(t, a, w=17, z=7): u = t-a; return 0 if u <= 0 else 1-math.exp(-z*u)*math.cos(w*u)
def kick(t, a, w=26, z=8): u = t-a; return 0 if u <= 0 else math.exp(-z*u)*math.sin(w*u)
def mix(a, b, k): return Vector(a).lerp(Vector(b), k)
IN = 3.12; HP = Vector((3.55, -3.0, 0)); D = Mo.DESK
G0, G1 = T['giant'], T['chip']+.5
P4.Rig.phase = staticmethod(lambda t: 5.5*t+4.5*(min(max(t, G0), G1)-G0))
def run(t): a, b = T['B4'], T['data']; d = max(t-b, 0); return 5*(t-a)+6.5*(d*d/.8 if d < .4 else d-.2)      # how far the photo stream has come (cm), speeds up once, smoothly
DP = min(.145, (T['B3']-T['photos']-.45)/10); GLIDE = .46; CUTS = ('killed', 'two', 'knot', 'alive', 'cheapy')      # these start with a real cut; every other scene glides in from the last camera
class Film:
    def __init__(s, W, H, spp):
        s.sc = Mo.scene(W, H, spp); Mo.warm(s.sc); s.ph = Mo.Phone(0, 4.75); s.a = P4.Rig(1.45, 'cheap'); s.b = P4.Rig(-1.45, 'good'); s.hp = Mo.Headphones(); s.ch = Mo.Charger(); s.pics = [Mo.photo(f'pic{i}') for i in range(10)]; s.vid, s.bar = P4.video(); s.kn = P4.Knot()
        s.t3, s.t69 = P4.Tag('$3', (.95, .95, .93)), P4.Tag('$69', (1, .62, .03)); s.sm = P4.Puffs(18, (.20, .19, .19), 1); s.cam = Mo.camera(s.sc); s.pill(); s.vidui()
        S = [('B1', s.killed), ('that', s.price), ('B2', s.two), ('B3', s.thin), ('but3', s.stuck), ('B4', s.race), ('and4', s.silent), ('those', s.scream), ('B5', s.wrap), ('music', s.back), ('B6', s.slam), ('glow0', s.melt), ('B7', s.chip), ('charger', s.limit), ('B8', s.yank), ('and8', s.snap), ('B9', s.neck), ('knot0', s.knot), ('alive0', s.alive), ('but10', s.cheapy)]
        L = [max(T[k]-.04, 0) for k, _ in S] + [END]; s.S = [(L[i], L[i+1], f) for i, (_, f) in enumerate(S)]
    def pill(s):      # small battery at the bottom edge of the phone: green while charging, black when dead
        ui = s.ph.ui; Mo.hide(ui, True); s.pi = Mo.empty('pill', parent=ui); z = .02; s.pw, s.pg = Mo.glowmat('pw', (.88, .91, .96), .95), Mo.glowmat('pg', (.04, .85, .16), 1.1)
        for o in (Mo.slab(-1.9, 1.9, 1.1, 2.7, z, z+.004, .35, s.pw), Mo.slab(-1.74, 1.74, 1.26, 2.54, z+.004, z+.008, .24, s.ph.scr), Mo.slab(1.98, 2.18, 1.6, 2.2, z, z+.004, .07, s.pw)): o.parent = s.pi
        s.lv = Mo.slab(0, 1, 1.38, 2.42, z+.008, z+.012, .001, s.pg); s.lv.parent = s.pi; s.lv.location.x = -1.62
    def vidui(s):      # a long video on the phone, its bar stuck at 2%
        ui = s.ph.ui; z = .02; G = lambda n, c, k=1: Mo.glowmat(n, c, k); wt, sky, hill, sun, tr, blk, s.pr = G('bw', (.9, .92, .96)), G('bs', (.10, .30, .72)), G('bh', (.04, .30, .09)), G('by', (1, .68, .05)), G('bt', (.16, .20, .32)), G('bk', (.02, .02, .03)), G('pred', (1, .03, .02), 1.15)
        def poly(V, m): me = bpy.data.meshes.new('h'); me.from_pydata(V, [], [tuple(range(len(V)))]); me.materials.append(m); return Mo.link(bpy.data.objects.new('h', me))
        P = [Mo.slab(-3.0, 3.0, 3.1, 6.9, z, z+.004, .35, wt), Mo.slab(-2.86, 2.86, 3.24, 6.76, z+.004, z+.008, .26, sky), Mo.cyl(.42, .004, (1.7, 5.9, z+.011), sun), poly([(-2.86, 3.3, z+.014), (-2.7, 3.24, z+.014), (2.7, 3.24, z+.014), (2.86, 3.3, z+.014), (2.86, 4.3, z+.014), (1.4, 5.0, z+.014), (.2, 4.2, z+.014), (-1.3, 5.4, z+.014), (-2.86, 4.1, z+.014)], hill),
             Mo.cyl(.85, .006, (0, 5.0, z+.022), blk), poly([(-.28, 4.58, z+.03), (.50, 5.0, z+.03), (-.28, 5.42, z+.03)], wt), Mo.slab(-3.0, 3.0, 2.3, 2.72, z, z+.004, .2, tr)]
        s.vb = Mo.slab(-3.0, -2.6, 2.3, 2.72, z+.004, z+.008, .18, s.pr); s.vt = Mo.text('2%', 0, 1.35, z+.01, 1.35, wt); s.vu = Mo.empty('vidui', parent=ui)
        for o in P+[s.vb, s.vt]: o.parent = s.vu
    def phone(s, t, charging=1, bright=1, low=False, pill=(0, 0, 1)):
        Mo.hide(s.pi, bright <= .02); s.pi.location = (pill[0], pill[1], 0); s.pi.scale = (pill[2], pill[2], 1); s.lv.data.materials[0] = s.pr if low else s.pg; s.lv.hide_render = not charging or bright <= .02; s.lv.scale.x = .42 if low else 3.24*(.15+.85*((t*.7) % 1))
        for m, k in ((s.ph.scr, 1.5), (s.pw, .95), (s.pg, 1.1)): Mo.bsdf(m).inputs['Emission Strength'].default_value = k*bright
    def look(s, t, loc, tgt, lens=50, sh=0, f=None, focus=None):
        w = Vector((.05*math.sin(t*1.9), .04*math.sin(t*2.3+1), .05*math.sin(t*1.6+2))) + Vector((math.sin(t*23), math.sin(t*19+1), math.sin(t*27+2)))*sh; s.c = (Vector(loc), Vector(tgt), lens)
        if s.dry: return
        if s.pre: loc, tgt, lens = s.pre(t, *s.c)
        Mo.look(s.cam, tuple(Vector(loc)+w), tuple(Vector(tgt)+w*.4), lens, f, focus)
    def only(s, a=None, b=None):
        for p, x in ((s.a, a), (s.b, b)): Mo.hide(p.root, x is None); p.root.location = (x or 0, 0, p.DROP); p.root.rotation_euler = (0, 0, 0)
    dry = False; pre = None; cams = {}
    def glide(s, t):      # blend from where the last camera was heading into the new one
        i = next((i for i, q in enumerate(s.S) if q[0] <= t < q[1]), len(s.S)-1); a, _, f = s.S[i]
        if f.__name__ in CUTS or t-a >= GLIDE: return
        if i not in s.cams:
            s.dry = True; c = []
            for dt in (.05, .01): s.place(a-dt); x = s.ph.root.location.x; c.append([s.c[0]-Vector((x, 0, 0)), s.c[1]-Vector((x, 0, 0)), s.c[2]])
            s.dry = False; s.cams[i] = c
        p, q = s.cams[i]; u = t-a; k = E(u/GLIDE)
        def pre(t, l, g, lens): x = Vector((s.ph.root.location.x, 0, 0)); v = u*(1-.5*u/GLIDE)/.04; return mix(q[0]+(q[0]-p[0])*v+x, l, k), mix(q[1]+(q[1]-p[1])*v+x, g, k), q[2]+(lens-q[2])*k
        s.pre = pre
    def frame(s, t): s.pre = None; s.glide(t); p = s.pre; s.pre = None; n = s.place(t, p); return n
    def place(s, t, pre=None):
        s.pre = pre; a, e, f = next(q for q in s.S if q[0] <= t < q[1] or q[2] == s.cheapy); s.k = min((t-a)/(e-a), 1); s.t0 = a; s.ph.root.location = (0, 4.75, D)
        for o in s.pics + s.hp.notes + [s.vid, s.hp.root, s.ch.root, s.ch.gate, s.t3.root, s.t69.root, s.kn.w.o] + s.sm.o: Mo.hide(o, True)
        for o in s.pics + [s.vid]: o.rotation_euler = (0, 0, 0)
        Mo.hide(s.ph.root, False); Mo.hide(s.ph.ui, True); f(t); return f.__name__
    # ---------- 1 and the very end: the cheap cable dies. u = seconds from the loop point, so the last frame runs straight into frame 0
    PILL = (.62, .25, .80); PLAIN = None
    def cheap(s, t, slide, th, snap=(0, 0, 0), rot=0, x=0, power=1, spark=None, rig=None):
        s.a.set(t, slide=slide, lid=1, thin=1, th=th, snap=snap, power=power, spark=spark); s.a.root.rotation_euler.z = rot; s.a.root.location.x = x; o = s.a.ja.o
        if not s.PLAIN: s.PLAIN = Mo.M('cheapjacket', (.80, .81, .82), .38, 0, .4)
        o.hide_render = False; o.data.materials[0] = s.PLAIN; o.data.bevel_factor_start = 0; o.data.bevel_factor_end = .845      # jacket cut open at the neck
    def kill(s, t, u):
        p = E((u+.32)/.42); again = T['again']-.05; j2 = out(u, again, .16); S_ = (-.11, -.05, again); g = tuple(min(out(u, x, .14)*1.1+max(u-x, 0)*.3, 1.7) if u > x else 0 for x in S_); last = max([x for x in S_ if u > x], default=None)
        th = .22+.40*E((u+1.25)/.9)+.93*p+.10*kick(u, .02, 24, 6)+.16*kick(u, again, 24, 6)+.02*math.sin(u*31)*(1-p); o = 1.22*p+.35*j2+.16*min(max(u, 0), 2.4)/2.4; th += .10*math.sin(max(u, 0)*5.5)*E(u/.5); dead = E((u+.16)/.12)
        s.cheap(t, IN-o, th, g, -.34*p-.10*j2, .10*p+.12*j2, 1.2*(1-dead), None if last is None else u-last)
        s.phone(t, 1, (1-.62*dead)*(1-ramp(u, again, .2)) if u > -.5 else 1, low=u > -.11, pill=s.PILL)
    def killcam(s, t, u): return Vector((-1.15+.22*u, -4.4+.26*u, 9.5-.34*u)), Vector((.60, 1.80, .1))
    def tagb(s, tg, p, dz=0, rz=0, sc=.62): Mo.hide(tg.root, False); r = p.root.location; tg.root.location = (r.x, r.y+.05, .95+dz); tg.root.rotation_euler = (math.radians(38), 0, rz); tg.root.scale = (sc,)*3      # tag lying on a plug, seen from the cable side
    def killed(s, t):
        s.only(0); s.kill(t, t)
        if t < .7: s.tagb(s.t3, s.a, 0, 0, .56); s.t3.root.location += Vector((-5.5*t, 1.0*t, 7*t-5*t*t)); s.t3.root.rotation_euler = (math.radians(38)+5*t, 3*t, -.10-6*t)
        a, b = s.killcam(t, t); q = ramp(t, T['killed']+.15, .9); z = ramp(t, T['again']-.15, .5); s.look(t, mix(a, mix((-.9, -4.3, 8.5), (1.5, -4.8, 5.6), z)+Vector((.30, .12, -.22))*max(t-.6, 0), q), mix(b, mix((.6, 1.75, .1), (.7, .45, .1), z), q), 40, .05*math.exp(-5*t)+.05*(0 < t-T['again'] < .2))
    def price(s, t):      # the dead one is pushed aside, $3; the twin slides in, $69, gets yanked and holds
        k = ramp(t, s.t0, .55); s.only(0, 0); s.kill(T['that'], T['that']); th0 = 1.2; r = s.a.root; r.location.x += 2.45*k; r.location.y += .25*k; r.rotation_euler.z *= 1-.6*k
        a = T['this1']-.15; x = out(t, a, .5); y = T['surv']-.05; pl = out(t, y, .14)*(1-ramp(t, y+.42, .3)); y2 = T['surv']+.50; pl2 = out(t, y2, .12)*(1-ramp(t, y2+.22, .3)); w = T['why']-.10; s.phone(t, x > .98, .35*ramp(t, s.t0, .5)+.65*ramp(t, a+.42, .15), pill=s.PILL)
        if t > a: s.b.set(t, slide=IN-9*(1-x)-.10*(pl+pl2), lid=1, thin=1, twist=1, foil=1, chip=1, chip_on=2.2, jacket=1, collar=1, power=1.2, th=1.25*pl-1.1*pl2+.10*kick(t, y2+.3, 18, 4), lb=3.0); s.b.root.rotation_euler.z = -.09*(pl-pl2)
        else: Mo.hide(s.b.root, True)
        h = T['three']-.02; f = min(max((t-h+.28)/.28, 0), 1)
        if f > 0: s.tagb(s.t3, s.a, 5*(1-f*f)+.25*abs(kick(t, h, 16, 7))+.35*max(kick(t, w, 15, 5), 0), .25*kick(t, h, 15, 4)-.06+.25*kick(t, w, 17, 4), .74)
        h = T['sev']+.02; f = min(max((t-h+.28)/.28, 0), 1)
        if f > 0: s.tagb(s.t69, s.b, 5*(1-f*f)+.25*abs(kick(t, h, 16, 7))+.35*max(kick(t, w+.08, 15, 5), 0), .25*kick(t, h, 15, 4)+.3*(pl-pl2)-.25*kick(t, w, 17, 4), .74)
        q = ramp(t, a-.1, .6); z = ramp(t, y-.25, .5); v = ramp(t, w-.1, .45); g = t-s.t0
        s.look(t, mix(mix(mix((2.9, -5.0, 10.0), (1.0, -5.4, 11.4), q), (-1.0, -6.6, 10.6), z), (1.1, -3.7, 8.9), v)+Vector((.30, .22, -.20))*(g-2.5), mix(mix(mix((2.3, .9, .2), (1.15, 1.5, .2), q), (.5, .9, .2), z), (1.3, 2.6, .4), v), 40, .05*(0 < t-y < .2 or 0 < t-y2 < .2))
    # ---------- 2: two copper wires, photos stuck
    def pic(s, i, x, y, z, sc, rz=0, rx=0): o = s.pics[i]; Mo.hide(o, sc <= .01); o.location = (x, y, z); o.scale = (sc,)*3; o.rotation_euler = (rx, 0, rz)
    def pile(s, t, a, gone=None):
        """photos fall out of the phone into the plug, hit the closed end and pile up; gone = time when they start to leave"""
        import random; r = random.Random(4)
        for i in range(10):
            hit = a+.22+i*DP; x = min(max((t-hit+.30)/.30, 0), 1); R = [r.uniform(-1, 1) for _ in range(3)]; side = max(i-4, 0); P2 = Vector((R[0]*(.10+.13*side), IN-.72+.16*(i % 3)+R[1]*.12-.10*side, .18+.105*i)); jolt = sum(.13*max(kick(t, a+.22+j*DP, 24, 9), 0) for j in range(i+1, 10))+.3*max(kick(t, hit, 22, 6), 0)
            if x <= 0: continue
            p = mix((R[0]*.8, 7.2, 1.5), P2, x*x); rz = .5*R[2]*x; sz = .86
            if gone is not None and t > gone+(9-i)*.13: u = t-gone-(9-i)*.13; k = out(u, 0, .22); p = mix(p, (0, IN-.9, .5), k); p.y -= 7*max(u-.12, 0); sz = .86-.18*k; rz *= 1-k
            else: p.y += jolt; p.z += jolt*.4
            s.pic(i, p.x, p.y, p.z, sz, rz)
    def two(s, t):
        s.only(0); k = out(t, T['copper']-.12, .5); on = t > T['phone']-.02; s.a.set(t, slide=IN, cu=k if t > T['copper']-.12 else 0, power=ramp(t, T['phone']-.05, .15)*(1+.8*math.exp(-5*max(t-T['phone'], 0)))); s.phone(t, on, .35+.65*ramp(t, T['charges']-.45, .12)); s.pile(t, T['photos']-.10)
        q = ramp(t, T['phone']-.25, .7); z = ramp(t, T['photos']-.35, .6); j = .05*kick(t, T['copper']+.36, 45, 9)
        s.look(t, mix(mix((2.6, -5.0, 6.6), (-1.7, -4.6, 7.0), q), (1.3, -1.6, 6.4), z)+Vector((-1.5*s.k, .7*s.k, j-.9*s.k)), mix(mix((0, .4, .1), (0, 1.9, .2), q), (0, 2.6, .4), z), 44, .02*(t > T['photos'])*(1-min(max(t-T['stuck'], 0), 1)))
    # ---------- 3: thin wires; one long video, and the bar barely moves
    def thin(s, t):
        s.only(0); a = T['thin']-.18; k = out(t, a, .55); s.a.set(t, slide=IN, thin=k if t > a else 0, shake=.5*max(1-abs(t-a-.3)*3, 0)); s.phone(t); s.pile(t, -9, T['move']-.05); v = T['but3']+.10
        q = ramp(t, T['move']-.2, .6); z = ramp(t, v-.1, .55); s.look(t, mix(mix((-1.4, -2.7, 5.8), (1.5, -5.0, 6.6), q), (-2.1, -3.5, 6.8), z)+Vector((.7*s.k, 0, 0)), mix(mix((0, 1.1, .2), (0, -.4, .2), q), (0, 2.0, .5), z), 44)
    def card(s, t):      # the huge video on the thin wires
        a = T['long']-.05; k = out(t, a, .45); y = IN-2.05-.25*max(t-a-.45, 0); w = t > T['bar']; Mo.hide(s.vid, k <= 0); s.vid.location = (.02+.05*math.sin(t*17)*w, (IN+5.2)*(1-k)+y*k+.10*math.sin(t*9)*w, .62+2.2*math.sin(math.pi*k)); s.vid.rotation_euler = (.03, .05+.03*math.sin(t*13), .07+.04*math.sin(t*8)); z = .4+.64*k; s.vid.scale = (z*(1+.04*math.sin(t*10)*w), z*(1-.05*math.sin(t*10)*w), z); s.bar.scale.x = .05
    def stuck(s, t):
        s.only(0); s.a.set(t, slide=IN, thin=1, shake=.5*ramp(t, T['bar'], .4)); s.phone(t); u = T['but3']+.12; k = spring(t, u, 16, 8); Mo.hide(s.pi, t > u); Mo.hide(s.vu, t <= u); s.vu.scale = (max(k, .01),)*3; s.vu.location.y = 3.6*(1-max(k, .01)); s.card(t)
        b = T['barely']; n = ramp(t, T['video'], .25); s.vt.data.body = '0%' if n < .5 else '1%' if n < .95 else '2%'; s.vb.scale.x = .35+.65*n+.16*max(kick(t, b, 20, 4), 0); s.vb.location.x = -3.0*(1-s.vb.scale.x); z = 1+.28*max(kick(t, T['moves'], 14, 4), 0); s.vt.scale = (z,)*3; Mo.bsdf(s.pr).inputs['Emission Strength'].default_value = 1.15*(.65+.35*math.cos((t-b)*9)) if t > b else 1.15
        q = ramp(t, T['bar']-.15, .9); s.look(t, mix((-1.5, -6.1, 10.9), (1.1, -4.9, 10.9), q)+Vector((.7*s.k, .9*s.k, -1.1*s.k)), mix((-.1, 2.6, .2), (.25, 3.3, .2), q), 39)
        for i in range(9): s.pic(i, 0, IN-1.6-(t-T['but3'])*9-i*1.0, .5, .62 if IN-1.6-i > -6 else 0)
    def left(s, what, t, dy=0):      # things from the last scene stay until the camera has left them
        if t-s.t0 > GLIDE: return
        if what == 'phones': s.hp.root.location = HP+Vector((1+14*max(t-s.t0-.05, 0)**2, 0, 0)); Mo.hide(s.hp.root, False); b = t > T['back']; s.hp.set(t, s.cam, b, .66); s.notes(t, T['cut']-.02, T['back']-.35 if b else None)
        if what == 'charger': s.charge(-4.3-60*(t-s.t0)**2, s.ch.w.data.body, s.ch.ok)
    # ---------- 4: faster, and the headphones die
    def stream(s, t, x, v, y1=2.0):
        for i in range(9): s.pic(i, x, y1-((run(t)+i*2.3) % 20.7), .55, .62)
    def race(s, t):
        s.only(0); q = ramp(t, T['data']-.05, .5); s.a.set(t, slide=IN, thin=1, shake=.8*q); s.phone(t); s.stream(t, 0, 0); s.card(t); s.vid.location.y -= 34*(t-s.t0)**2; Mo.hide(s.vid, t-s.t0 > .7)
        s.look(t, mix((1.7, -1.2, 6.0), (-1.3, -6.6, 4.2), Gk(s.k*1.15)), mix((0, 1.4, .3), (0, -2.0, .3), Gk(s.k*1.15)), 42, .035*q)
    def notes(s, t, td, tr=None):
        """notes float up; at td they drop dead on the desk; at tr they jump back up"""
        import random; r = random.Random(8); dead = t > td and (tr is None or t < tr); m = s.hp.notes
        for i, o in enumerate(m):
            sd = (-1, 1)[i % 2]
            def alive(q): u = (q*.6+i/5) % 1; return Vector((HP.x+sd*1.7+.4*math.sin(u*7+i), HP.y+.3+u*1.3, 1.1+3.0*u)), .95*min(u*7, 1, (1-u)*5)
            g = Vector((HP.x+sd*(1.0+.5*(i % 3))+r.uniform(-.3, .3), HP.y-2.0-.55*(i//2)+r.uniform(-.2, .2), D+.12)); p, z = alive(t); lie = 0
            if t > td:
                p0, z0 = alive(td); u = t-td; fz = p0.z-13*u*u; fall = math.sqrt(max(p0.z-g.z, 0)/13); w = min(u/fall, 1); b = .5*abs(math.sin((u-fall)*11))*math.exp(-5*(u-fall)) if u > fall else 0; p = Vector((p0.x+(g.x-p0.x)*w, p0.y+(g.y-p0.y)*w, max(fz, g.z)+b)); lie = E(w); z = max(z0, .75)
                if tr is not None and t > tr: k = out(t, tr+.05*i, .45); pa, za = alive(t); p = mix(g, pa, k); p.z += 1.6*math.sin(math.pi*k); lie = 1-k; z = .75+(max(za, .1)-.75)*k
            Mo.hide(o, z <= .02); o.location = p; o.scale = (z,)*3; e = s.cam.rotation_euler; o.rotation_euler = (e.x*(1-lie), 0, e.z*(1-lie)+lie*(i*1.3-2.5)+(1-lie)*.25*math.sin(t*4+i))
            c = Vector((1, .62, .04)) if not dead else Vector((1, .62, .04)).lerp(Vector((.17, .18, .20)), min((t-td)*4, 1))
            for ch in o.children: Mo.bsdf(ch.data.materials[0]).inputs['Emission Color'].default_value = (*c, 1)
    def phones(s, t, on, x=-1.0): s.only(x); s.ph.root.location.x = x; s.phone(t); s.hp.root.location = HP; Mo.hide(s.hp.root, False); s.hp.set(t, s.cam, on, .66)
    def silent(s, t):
        td = T['cut']-.02; s.phones(t, 1 if t < td else 0); n = ramp(t, T['and4'], .35); s.a.set(t, slide=IN, thin=1, noise=n, shake=.8); s.stream(t, -1.0, 20); s.look(t, mix((3.6, -13.6, 9.4), (2.4, -12.6, 9.2), Gk(s.k)), mix((2.7, -2.7, .7), (3.1, -3.4, .4), s.k), 38, .02); s.notes(t, td); s.hp.root.location += Vector((.06*math.sin(t*34), 0, 0))*(td < t < td+.4)
    def scream(s, t):
        s.only(0); s.left('phones', t); s.phone(t); s.a.set(t, slide=IN, thin=1, noise=1, shake=1.5+.8*math.sin(t*20)); s.stream(t, 0, 20); s.look(t, mix((-2.8, -5.6, 4.0), (1.6, -6.4, 3.4), Gk(s.k)), mix((0, -.4, .3), (0, -1.6, .3), s.k), 40, .05)
    # ---------- 5: twist, foil, music back
    def wrap(s, t):
        s.only(0); s.phone(t); tw = out(t, T['twist']-.08, .55); f = ramp(t, T['wrap']-.05, T['foil']-T['wrap']+.25); q = 1-ramp(t, T['foil']-.25, .4); s.a.set(t, slide=IN, thin=1, twist=tw, foil=f, noise=.8*q, shake=.8*(1-tw)); s.look(t, mix((2.4, -4.6, 4.4), (-1.5, -5.4, 4.6), Gk(s.k)), mix((0, -.6, .2), (0, -.9, .2), s.k), 44)
    def back(s, t):
        s.phones(t, 1 if t > T['back']-.35 else 0); s.a.set(t, slide=IN, thin=1, twist=1, foil=1); tr = T['back']-.35; s.look(t, mix((1.0, -12.8, 8.4), (4.4, -12.6, 7.8), Gk(s.k)), (3.1, -2.9, .9), 38); s.notes(t, T['cut']-.02, tr)
    # ---------- 6: giant power, everything melts
    def charge(s, y, txt, ok, gate=0): s.ch.root.location = (0, y, D-.1); s.ch.root.scale = (1.15,)*3; Mo.hide(s.ch.root, False); s.ch.ok = ok; s.ch.set(ok, 0); s.ch.w.data.body = txt
    def slam(s, t):
        s.left('phones', t); hit = T['giant']+.06; x = min(max((t-hit+.32)/.32, 0), 1); s.only(0); s.phone(t); k = ramp(t, hit, .5); s.a.set(t, slide=IN, thin=1, twist=1, foil=1, power=1+1.8*k, rate=6+9*k, space=2.6-1.0*k, heat=.30*ramp(t, T['power'], .8), shake=.5*k, far=.45); s.charge(-4.3-11*(1-x*x)+.3*kick(t, hit, 24, 7), 'MAX', False)
        q = ramp(t, hit+.05, 1.0); s.look(t, mix((-4.6, -19.0, 12.5), (3.2, -17.6, 11.5), q)+Vector((.9*s.k, .6*s.k, .25*kick(t, hit, 40, 7))), mix((0, -6.0, .9), (0, -5.2, .9), q), 42, .06*math.exp(-3*max(t-hit, 0))*(t > hit))
    def melt(s, t):
        s.only(0); h = .30+.70*ramp(t, T['glow0']+.1, T['plastic']-T['glow0']); m = .9*ramp(t, T['plastic']-.05, T['smoke']-T['plastic']+.5); fl = 1 if t < T['melts'] else (.25+.75*E(.5+1.4*(math.sin(t*17)+math.sin(t*11)))); s.phone(t, 1, fl if t < T['smoke']+.35 else .0); s.ch.ok = False; s.left('charger', t)
        s.a.set(t, slide=IN, thin=1, twist=1, foil=1, power=2.2-1.5*h, rate=15, space=1.6, heat=h, melt=m, shake=.5, far=.45 if t-s.t0 < .25 else 0); s.sm.t0 = T['plastic']+.25; s.sm.set(t, s.cam, (0, IN-1.2, .8), .45+1.75*ramp(t, T['smoke']-.1, .35), 4.2, 1.0+.7*ramp(t, T['smoke']-.1, .35), .55, .9)
        z = ramp(t, T['plastic']-.2, .6); q = ramp(t, T['smoke']-.12, .7); s.look(t, mix(mix((-2.4, -4.6, 3.4), (2.6, -1.9, 4.6), z), (3.0, -3.8, 5.8), q)+Vector((.5*s.k, 0, 0)), mix(mix((0, -.3, .2), (0, 1.9, .2), z), (0, 2.1, .8), q), 42, .025)
    # ---------- 7: the chip
    def chip(s, t):
        s.only(0); land = T['chip']+.08; x = min(max((t-land+.5)/.5, 0), 1); c = None if x <= 0 else x*x if t < land else 1-.06*abs(math.sin((t-land)*14))*math.exp(-7*(t-land)); cool = ramp(t, land+.05, .9); s.phone(t, t > land, ramp(t, land+.1, .25))
        s.a.set(t, slide=IN, thin=1, twist=1, foil=1, chip=c, chip_on=.3+1.3*spring(t, land, 14, 5), heat=1-cool, melt=.9*(1-out(t, s.t0, .4)), power=2.6-1.6*cool, rate=15-9.5*cool*0, space=1.6 if t < land+.5 else 2.6, shake=.3*(1-cool)); s.sm.t0 = T['plastic']+.25; s.sm.set(t, s.cam, (0, IN-1.2, .8), 2.2*(1-ramp(t, s.t0, .8)), 4.2, 1.7, .55, .9)
        q = ramp(t, land, 1.3); s.look(t, mix((2.2, -.6, 5.2), (-1.6, -1.4, 5.0), q)+Vector((-.7*s.k, .5*s.k, .9*s.k+.10*kick(t, land, 45, 9))), mix((0, IN+.2, .3), (0, IN-.3, .1), q), 46)
    def limit(s, t):
        ok = t > T['limit']-.04; s.only(0); s.phone(t); u = (t-T['charger']+.1)/.75; p = ramp(t, T['limit']-.04, .15); s.a.set(t, slide=IN, thin=1, twist=1, foil=1, chip=1, chip_on=1.4, msg=16-13*u*u if u < 1 else None, power=1.3+1.2*math.exp(-4*max(t-T['limit'], 0))*(ok) if u >= 1 else 3, far=.45); s.charge(-4.3-9*(1-out(t, s.t0-.04, .42)), 'OK' if ok else 'MAX', ok); s.ch.root.scale = (1.15*(1+.06*kick(t, T['limit'], 24, 6)),)*3
        s.look(t, mix((3.6, -17.0, 11.2), (-3.0, -16.4, 10.6), Gk(s.k)), mix((0, -4.6, .9), (0, -5.4, .9), Gk(s.k)), 42)
    # ---------- 8: yanked by the cord, the wires snap
    ALL = dict(thin=1, twist=1, foil=1, chip=1)
    def yank(s, t):
        s.ch.ok = True; s.left('charger', t); a = T['yank']-.05; s.only(0); th = .30*ramp(t, s.t0+.05, .5)+.96*out(t, a, .15)+.14*kick(t, a, 22, 5); s.a.set(t, slide=IN-.12*out(t, a, .15), th=th, power=1.2, **s.ALL); s.a.root.rotation_euler.z = -.07*th; s.phone(t); s.look(t, mix((-2.2, -6.0, 6.8), (-.4, -4.4, 6.6), Gk(s.k)), mix((.5, .5, .1), (.6, .6, .1), s.k), 42, .05*(0 < t-a < .25))
    def snap(s, t):
        q = [T['snap']-.02, T['snap']+.26, T['inside8']+.05]; g = [min(out(t, x, .16)*1.0+max(t-x, 0)*.25, 1.5) if t > x else 0 for x in q]; last = max([x for x in q if t > x], default=None); th = 1.15+.10*sum(kick(t, x, 20, 6) for x in q)+.12*Gk(s.k); dead = g[1] > 0; fl = 1 if g[0] <= 0 else .35+.65*E(.5+1.5*math.sin(t*19))
        s.only(0); th = 1.26+(th-1.26)*out(t, s.t0, .3); s.a.set(t, slide=IN-.12, th=th, snap=g, spark=None if last is None else t-last, power=0 if dead else 1.4*fl, **s.ALL); s.phone(t, not dead, 0 if t > q[1]+.1 else fl); s.look(t, mix((-.7, -1.7, 5.4), (1.6, -2.2, 4.0), Gk(s.k)), mix((.4, .8, .1), (.45, .55, .1), s.k), 44, .05*(last is not None and t-last < .12))
    # ---------- 9: neck, jacket, knot
    def neck(s, t):
        s.only(0); c = out(t, T['rubber']-.12, .42); j = ramp(t, T['jacket']-.20, .75); s.phone(t, 1); land = T['rubber']+.22; o = 1-out(t, s.t0-.04, .34); s.a.set(t, slide=IN, th=1.27*o, snap=(1.2*o,)*3 if o > .03 else (0, 0, 0), collar=c if t > T['rubber']-.12 else 0, jacket=j, power=1.2, **s.ALL); s.look(t, mix((2.7, -4.6, 5.2), (-2.0, -6.4, 5.4), Gk(s.k))+Vector((0, 0, .07*kick(t, land, 45, 9))), mix((0, .2, .1), (0, -1.6, .1), Gk(s.k)), 44)
    def knot(s, t):
        s.only(); Mo.hide(s.ph.root, True); k = ramp(t, s.t0-.35, T['knot']-s.t0+.55); g = spring(t, T['knot']+.22, 14, 6); s.kn.set(k, g); s.look(t, mix((-3.2, -10.6, 9.0), (2.6, -9.8, 8.6), Gk(s.k)), mix((0, -1.3, .8), (0, -.9, .8), s.k), 42)
    # ---------- 10: yank the finished one, it lives; then the cheap one, and back to frame 0
    def alive(s, t):
        s.only(None, 0); y = T['yank10']-.05; y2 = y+.36; p = out(t, y, .13)*(1-out(t, y2-.05, .12)); p2 = out(t, y2, .14)*(1-ramp(t, T['still']-.12, .25)); al = T['alive']; hop = max(kick(t, al-.05, 15, 5), 0)
        s.b.set(t, slide=IN-.12*(p+p2), lid=1, thin=1, twist=1, foil=1, chip=1, jacket=1, collar=1, th=-.18*ramp(t, s.t0, .3)*(1-p)*(t < y)+1.4*p-1.3*p2+.22*kick(t, T['still']+.1, 16, 3.5), lb=3.0); s.b.root.rotation_euler.z = -.10*(p-p2); s.b.root.location.z += .22*hop; s.phone(t); s.tagb(s.t69, s.b, .5*hop+.12*abs(p-p2), .35*(p-p2)+.22*kick(t, al, 16, 3)+.06, .74*(1+.25*hop))
        q = ramp(t, T['still']-.15, .6); s.look(t, mix((2.4, -7.2, 10.2), (-1.3, -4.6, 8.8), q)+Vector((-.9*s.k, .3*s.k, 0)), mix((.1, .7, .2), (.05, 2.0, .3), q), 40, .07*(0 < t-y < .2 or 0 < t-y2 < .2))
    def cheapy(s, t):
        u = t-END; s.only(0); s.kill(t, u); s.tagb(s.t3, s.a, .5*max(kick(t, T['cheap']-.03, 15, 6), 0), .2*kick(t, T['cheap'], 16, 5)-.10, .56+.16*max(kick(t, T['cheap']-.03, 15, 6), 0)); a, b = s.killcam(t, u); q = E(-(u+.35)/1.0); s.look(u, a+Vector((1.3, -.8, .9))*q, b, 40, .05*max(0, 1+u/.2))
if __name__ == '__main__':
    o, (W, H), spp = sys.argv[1], map(int, sys.argv[2].split('x')), int(sys.argv[3]); step = int(sys.argv[4]) if len(sys.argv) > 4 else 1; r = sys.argv[5:]; os.makedirs(o, exist_ok=True)
    F = [round(float(x)*FPS) for x in r[0][2:].split(',')] if r and r[0].startswith('t=') else list(range(0, N, step)); F = [f for f in F if not (r and not r[0].startswith('t=')) or int(r[0]) <= f < int(r[1])]; M = Film(W, H, spp)
    for f in F:
        p = f'{o}/{f:04d}.png'
        if os.path.exists(p): continue
        n = M.frame(f/FPS); q = time.time(); M.sc.render.filepath = o + f'/.tmp{os.getpid()}.png'; bpy.ops.render.render(write_still=True); os.replace(M.sc.render.filepath, p); print('T', f, n, round(time.time()-q, 1), flush=True)
