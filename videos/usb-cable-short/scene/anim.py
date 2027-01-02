"""Script v4, moving: every few seconds something breaks, then gets fixed. All times come from timing.py (the words file).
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
IN = 3.12; HP = Vector((3.55, -3.0, 0)); PZ = Vector((4.3, -2.6, Mo.DESK)); D = Mo.DESK
G0, G1 = T['giant'], T['chip']+.5
P4.Rig.phase = staticmethod(lambda t: 5.5*t+4.5*(min(max(t, G0), G1)-G0))
def run(t): a, b = T['B4'], T['data']; d = max(t-b, 0); return 5*(t-a)+6.5*(d*d/.8 if d < .4 else d-.2)      # how far the photo stream has come (cm), speeds up once, smoothly
DP = min(.145, (T['B3']-T['photos']-.45)/10); GLIDE = .46; CUTS = ('hook', 'two', 'knot', 'built')      # these start with a real cut; every other scene glides in from the last camera
class Film:
    def __init__(s, W, H, spp):
        s.sc = Mo.scene(W, H, spp); Mo.warm(s.sc); s.ph = Mo.Phone(0, 4.75); s.a = P4.Rig(1.45, 'cheap'); s.b = P4.Rig(-1.45, 'good'); s.hp = Mo.Headphones(); s.ch = Mo.Charger(); s.pics = [Mo.photo(f'pic{i}') for i in range(10)]; s.vid, s.bar = P4.video(); s.pz = P4.pizza(); s.kn = P4.Knot()
        s.t3, s.t69 = P4.Tag('$3', (.95, .95, .93)), P4.Tag('$69', (1, .62, .03)); s.sm = P4.Puffs(18, (.20, .19, .19), 1); s.st = P4.Puffs(10, (.95, .95, .97), 2); s.cam = Mo.camera(s.sc); s.pill()
        S = [('B1', s.hook), ('B2', s.two), ('B3', s.thin), ('long', s.cold), ('B4', s.race), ('and4', s.silent), ('those', s.scream), ('B5', s.wrap), ('music', s.back), ('B6', s.slam), ('glow0', s.melt), ('B7', s.chip), ('charger', s.limit), ('B8', s.yank), ('and8', s.snap), ('B9', s.neck), ('tie', s.knot), ('B10', s.built)]
        L = [max(T[k]-.04, 0) for k, _ in S] + [END]; s.S = [(L[i], L[i+1], f) for i, (_, f) in enumerate(S)]
    def pill(s):      # small battery at the bottom edge of the phone: green while charging, black when dead
        ui = s.ph.ui; Mo.hide(ui, True); s.pi = Mo.empty('pill', parent=ui); z = .02; s.pw, s.pg = Mo.glowmat('pw', (.88, .91, .96), .95), Mo.glowmat('pg', (.04, .85, .16), 1.1)
        for o in (Mo.slab(-1.9, 1.9, 1.1, 2.7, z, z+.004, .35, s.pw), Mo.slab(-1.74, 1.74, 1.26, 2.54, z+.004, z+.008, .24, s.ph.scr), Mo.slab(1.98, 2.18, 1.6, 2.2, z, z+.004, .07, s.pw)): o.parent = s.pi
        s.lv = Mo.slab(0, 1, 1.38, 2.42, z+.008, z+.012, .001, s.pg); s.lv.parent = s.pi; s.lv.location.x = -1.62
    def phone(s, t, charging=1, bright=1):
        Mo.hide(s.pi, bright <= .02); s.lv.hide_render = not charging or bright <= .02; s.lv.scale.x = 3.24*(.15+.85*((t*.7) % 1))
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
        s.pre = pre; a, e, f = next(q for q in s.S if q[0] <= t < q[1] or q[2] == s.built); s.k = min((t-a)/(e-a), 1); s.t0 = a; s.ph.root.location = (0, 4.75, D)
        for o in s.pics + s.hp.notes + [s.vid, s.pz.root, s.hp.root, s.ch.root, s.ch.gate, s.t3.root, s.t69.root, s.kn.w.o] + s.sm.o + s.st.o: Mo.hide(o, True)
        for o in s.pics + [s.vid]: o.rotation_euler = (0, 0, 0)
        Mo.hide(s.ph.root, False); Mo.hide(s.ph.ui, True); f(t); return f.__name__
    # ---------- picture that starts and ends the video. u = 0 at the loop point, camera keeps its speed through it
    FA, FB = Vector((0, 13.6, 6.9)), Vector((0, 1.7, 1.2))
    def pair(s, u, t):
        s.only(1.45, -1.45); s.phone(t, 0, .6); s.ph.root.location.y = 5.2; s.pi.hide_render = True; Mo.hide(s.pi, True)
        for p in (s.a, s.b): p.set(t, lid=1, slide=1.9, cu=0, jacket=1, collar=1)
    def tag(s, tg, p, dz=0, rz=0, flip=0): Mo.hide(tg.root, False); r = p.root.location; tg.root.location = (r.x, r.y-.45, 1.36+dz); tg.root.rotation_euler = (math.radians(70), rz, math.pi+flip); tg.root.rotation_euler = (math.radians(68), 0, math.pi+flip); tg.root.rotation_euler.rotate_axis('Z', rz)
    def cam0(s, t, u): s.look(t if u >= 0 else t-END, s.FA+Vector((.35*u, -.32*u, -.10*u)), s.FB, 46)
    def hook(s, t):
        s.pair(t, t); h = lambda a: max(kick(t, a, 13, 5), 0); s.a.root.location.y += .5*h(T['plug1']-.05); s.b.root.location.y += .5*h(T['plug1']+.05)
        s.tag(s.t3, s.a, 1.5*h(T['three']-.08), .22*kick(t, T['three'], 16, 3)+.05*math.sin(t*3)*min(t, 1)); s.tag(s.t69, s.b, 2.0*h(T['sev']-.10), .30*kick(t, T['sev'], 16, 3)-.05*math.sin(t*3)*min(t, 1)); s.t69.root.scale = (1+.35*h(T['sev']-.1),)*3; s.t3.root.scale = (1+.25*h(T['three']-.08),)*3
        q = ramp(t, T['why']-.12, .45); s.a.root.rotation_euler.z = .22*kick(t, T['why'], 20, 4); s.b.root.rotation_euler.z = -.22*kick(t, T['why'], 20, 4)
        c = s.FA+Vector((.35*t, -.32*t, -.10*t)); s.look(t, mix(c, (.15, 12.0, 5.7), q), mix(s.FB, (0, 2.0, 1.1), q), 46)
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
        s.look(t, mix(mix((2.6, -5.0, 6.6), (-1.7, -4.6, 7.0), q), (1.3, -1.6, 6.4), z)+Vector((-.5*s.k, 0, j)), mix(mix((0, .4, .1), (0, 1.9, .2), q), (0, 2.6, .4), z), 44, .02*(t > T['photos'])*(1-min(max(t-T['stuck'], 0), 1)))
    # ---------- 3: thin wires; one video takes so long that the pizza goes cold
    def crawl(s, t, a, v):
        y = IN+1.4-v*(t-a); Mo.hide(s.vid, False); s.vid.location = (.05*math.sin(t*23), y, .72); s.vid.rotation_euler = (0, .03*math.sin(t*17), .05*math.sin(t*9)); s.vid.scale = (1+.05*math.sin(t*12), 1-.05*math.sin(t*12), 1); s.bar.scale.x = max(.02, 2.2*min((t-T['video'])*.035+.03, 1))
    def thin(s, t):
        s.only(0); a = T['thin']-.18; k = out(t, a, .55); s.a.set(t, slide=IN, thin=k if t > a else 0, shake=.5*max(1-abs(t-a-.3)*3, 0)); s.phone(t); s.pile(t, -9, T['move']-.05); v = T['but3']+.10
        if t > v: s.crawl(t, v, .55); s.vid.location.z += 3*(1-out(t, v, .3)); s.vid.location.y += 1.5*(1-out(t, v, .3))
        q = ramp(t, T['move']-.2, .6); z = ramp(t, v-.1, .55); s.look(t, mix(mix((-1.4, -2.7, 5.8), (1.5, -5.0, 6.6), q), (-2.1, -3.5, 6.8), z)+Vector((.7*s.k, 0, 0)), mix(mix((0, 1.1, .2), (0, -.4, .2), q), (0, 2.0, .5), z), 44)
    def cold(s, t):
        s.only(-.7); s.ph.root.location.x = -.7; s.a.set(t, slide=IN, thin=1); s.phone(t); s.crawl(t, T['but3']+.10, .55); s.vid.location.x -= .7; Mo.hide(s.pz.root, False); s.pz.root.location = PZ; c = ramp(t, T['cold']-.15, .45); s.pz.cold(c); s.st.set(t, s.cam, PZ+Vector((0, .2, .6)), 1.5, 3.0, 1.5, 1.3, .75, T['cold']-.5); [setattr(q, 'color', (1, 1, 1, q.color[3]*(1-ramp(t, T['cold']-.35, .45)))) for q in s.st.o]
        for i, e in enumerate(s.pz.sl): e.location = (0, 0, .10*max(kick(t, T['cold']+.02*i, 24, 7), 0))
        s.look(t, mix((4.6, -12.4, 10.0), (4.9, -10.6, 9.4), Gk(s.k)), mix((2.4, -1.8, .3), (3.7, -2.9, .3), Gk(s.k)), 38)
    def left(s, what, t, dy=0):      # things from the last scene stay until the camera has left them
        if t-s.t0 > GLIDE: return
        if what == 'pizza': Mo.hide(s.pz.root, False); s.pz.root.location = PZ+Vector((.7, 0, 0)); s.pz.cold(1)
        if what == 'phones': s.hp.root.location = HP+Vector((1+14*max(t-s.t0-.05, 0)**2, 0, 0)); Mo.hide(s.hp.root, False); b = t > T['back']; s.hp.set(t, s.cam, b, .66); s.notes(t, T['cut']-.02, T['back']-.35 if b else None)
        if what == 'charger': s.charge(-4.3-60*(t-s.t0)**2, s.ch.w.data.body, s.ch.ok)
    # ---------- 4: faster, and the headphones die
    def stream(s, t, x, v, y1=2.0):
        for i in range(9): s.pic(i, x, y1-((run(t)+i*2.3) % 20.7), .55, .62)
    def race(s, t):
        s.only(0); q = ramp(t, T['data']-.05, .5); s.a.set(t, slide=IN, thin=1, shake=.8*q); s.phone(t); s.stream(t, 0, 0); s.left('pizza', t); s.crawl(t, T['but3']+.10, .55); s.vid.location.y -= 34*(t-s.t0)**2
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
        q = ramp(t, hit+.05, 1.0); s.look(t, mix((-4.6, -19.0, 12.5), (3.2, -17.6, 11.5), q)+Vector((0, 0, .25*kick(t, hit, 40, 7))), mix((0, -6.0, .9), (0, -5.2, .9), q), 42, .06*math.exp(-3*max(t-hit, 0))*(t > hit))
    def melt(s, t):
        s.only(0); h = .30+.70*ramp(t, T['glow0']+.1, T['plastic']-T['glow0']); m = .9*ramp(t, T['plastic']-.05, T['smoke']-T['plastic']+.5); fl = 1 if t < T['melts'] else (.25+.75*E(.5+1.4*(math.sin(t*17)+math.sin(t*11)))); s.phone(t, 1, fl if t < T['smoke']+.35 else .0); s.ch.ok = False; s.left('charger', t)
        s.a.set(t, slide=IN, thin=1, twist=1, foil=1, power=2.2-1.5*h, rate=15, space=1.6, heat=h, melt=m, shake=.5, far=.45 if t-s.t0 < .25 else 0); s.sm.t0 = T['plastic']+.25; s.sm.set(t, s.cam, (0, IN-1.2, .8), .45+1.75*ramp(t, T['smoke']-.1, .35), 4.2, 1.0+.7*ramp(t, T['smoke']-.1, .35), .55, .9)
        z = ramp(t, T['plastic']-.2, .6); q = ramp(t, T['smoke']-.12, .7); s.look(t, mix(mix((-2.4, -4.6, 3.4), (2.6, -1.9, 4.6), z), (3.0, -3.8, 5.8), q)+Vector((.5*s.k, 0, 0)), mix(mix((0, -.3, .2), (0, 1.9, .2), z), (0, 2.1, .8), q), 42, .025)
    # ---------- 7: the chip
    def chip(s, t):
        s.only(0); land = T['chip']+.08; x = min(max((t-land+.5)/.5, 0), 1); c = None if x <= 0 else x*x if t < land else 1-.06*abs(math.sin((t-land)*14))*math.exp(-7*(t-land)); cool = ramp(t, land+.05, .9); s.phone(t, t > land, ramp(t, land+.1, .25))
        s.a.set(t, slide=IN, thin=1, twist=1, foil=1, chip=c, chip_on=.3+1.3*spring(t, land, 14, 5), heat=1-cool, melt=.9*(1-out(t, s.t0, .4)), power=2.6-1.6*cool, rate=15-9.5*cool*0, space=1.6 if t < land+.5 else 2.6, shake=.3*(1-cool)); s.sm.t0 = T['plastic']+.25; s.sm.set(t, s.cam, (0, IN-1.2, .8), 2.2*(1-ramp(t, s.t0, .8)), 4.2, 1.7, .55, .9)
        q = ramp(t, land, 1.3); s.look(t, mix((2.2, -.6, 5.2), (-1.6, -1.4, 5.0), q)+Vector((0, 0, .10*kick(t, land, 45, 9))), mix((0, IN+.2, .3), (0, IN-.3, .1), q), 46)
    def limit(s, t):
        ok = t > T['limit']-.04; s.only(0); s.phone(t); u = (t-T['charger']+.1)/.75; p = ramp(t, T['limit']-.04, .15); s.a.set(t, slide=IN, thin=1, twist=1, foil=1, chip=1, chip_on=1.4, msg=16-13*u*u if u < 1 else None, power=1.3+1.2*math.exp(-4*max(t-T['limit'], 0))*(ok) if u >= 1 else 3, far=.45); s.charge(-4.3-9*(1-out(t, s.t0-.04, .42)), 'OK' if ok else 'MAX', ok); s.ch.root.scale = (1.15*(1+.06*kick(t, T['limit'], 24, 6)),)*3
        s.look(t, mix((3.6, -17.0, 11.2), (-3.0, -16.4, 10.6), Gk(s.k)), mix((0, -4.6, .9), (0, -5.4, .9), Gk(s.k)), 42)
    # ---------- 8: yanked by the cord, the wires snap
    ALL = dict(thin=1, twist=1, foil=1, chip=1)
    def yank(s, t):
        s.ch.ok = True; s.left('charger', t); a, o = T['yank']-.05, T['outb']-.02; s.only(0); p = out(t, a, .35); go = max(t-o, 0); again = T['night']-.10; back = ramp(t, T['cord']+.05, .35); sl = IN-2.0*out(t, o, .18)*(1-back)-2.0*out(t, again, .18); th = 1.25*p*(1-.75*back)+.95*out(t, again-.25, .3)-.12*kick(t, o, 20, 5); inn = sl > IN-.4
        s.a.set(t, slide=sl, th=th, power=1.2 if inn else 0, **s.ALL); s.a.root.rotation_euler.z = -.10*th+.25*kick(t, o, 22, 5); s.phone(t, inn, 1 if inn else .5); s.look(t, mix((-2.2, -6.0, 6.8), (1.0, -6.6, 7.6), Gk(s.k)), mix((.7, .6, .1), (.9, .5, .1), s.k), 42, .03*(o < t < o+.25 or again < t < again+.25))
    def snap(s, t):
        q = [T['snap']-.02, T['snap']+.26, T['inside8']+.05]; g = [min(out(t, x, .16)*1.0+max(t-x, 0)*.25, 1.5) if t > x else 0 for x in q]; last = max([x for x in q if t > x], default=None); th = 1.15+.10*sum(kick(t, x, 20, 6) for x in q)+.12*Gk(s.k); dead = g[1] > 0; fl = 1 if g[0] <= 0 else .35+.65*E(.5+1.5*math.sin(t*19))
        s.only(0); th = 1.26+(th-1.26)*out(t, s.t0, .3); s.a.set(t, slide=IN-2.0*(1-out(t, s.t0-.04, .28)), th=th, snap=g, spark=None if last is None else t-last, power=0 if dead else 1.4*fl, **s.ALL); s.phone(t, not dead, 0 if t > q[1]+.1 else fl); s.look(t, mix((-.7, -1.7, 5.4), (1.6, -2.2, 4.0), Gk(s.k)), mix((.4, .8, .1), (.45, .55, .1), s.k), 44, .05*(last is not None and t-last < .12))
    # ---------- 9: neck, jacket, knot
    def neck(s, t):
        s.only(0); c = out(t, T['rubber']-.12, .42); j = ramp(t, T['jacket']-.20, .75); s.phone(t, 1); land = T['rubber']+.22; o = 1-out(t, s.t0-.04, .34); s.a.set(t, slide=IN, th=1.27*o, snap=(1.2*o,)*3 if o > .03 else (0, 0, 0), collar=c if t > T['rubber']-.12 else 0, jacket=j, power=1.2, **s.ALL); s.look(t, mix((2.7, -4.6, 5.2), (-2.0, -6.4, 5.4), Gk(s.k))+Vector((0, 0, .07*kick(t, land, 45, 9))), mix((0, .2, .1), (0, -1.6, .1), Gk(s.k)), 44)
    def knot(s, t):
        s.only(); Mo.hide(s.ph.root, True); k = ramp(t, s.t0-.35, T['knot']-s.t0+.55); g = spring(t, T['knot']+.22, 14, 6); s.kn.set(k, g); s.look(t, mix((-3.2, -10.6, 9.0), (2.6, -9.8, 8.6), Gk(s.k)), mix((0, -1.3, .8), (0, -.9, .8), s.k), 42)
    # ---------- 10: it is the expensive one; swing to the front = first frame
    def built(s, t):
        s.pair(t-END, t); lc = T['B10']+.42; lid = out(t, lc-.30, .30)**2; q = ramp(t, T['front0']-.10, END-T['front0']-.40); u = min(t-END, 0)
        if lid < 1: s.b.set(t, slide=1.9, lid=lid, cu=1, thin=1, twist=1, foil=1, chip=1, jacket=1, collar=1, power=1.2)
        hit = T['exp']+.10; x = min(max((t-hit+.35)/.35, 0), 1); w = E((END-t)/.8)
        s.b.root.location.z += .30*max(kick(t, T['built'], 20, 6), 0); s.b.root.location.y += .25*max(kick(t, lc, 20, 7), 0)
        s.a.root.location.x = 1.45+6*(1-out(t, T['one10']-.1, .5))
        if x > 0: s.tag(s.t69, s.b, 5*(1-x*x), (.3*kick(t, hit, 16, 3)-.05*math.sin(u*3)*0)); s.t69.root.scale = (1,)*3
        s.tag(s.t3, s.a, 0, .25*kick(t, T['one10']+.3, 14, 4)*w); s.t3.root.scale = (1,)*3
        a = math.pi*(1-q); c1 = s.FA+Vector((.35*u, -.32*u, -.10*u)); ctr = mix((-1.45, .3, 0), (0, 1.5, 0), q); R = 8.6+(c1.y-1.5-8.6)*q; loc = Vector((ctr.x-math.sin(a)*R*.9+c1.x*q+1.4*(1-q), ctr.y+math.cos(a)*R, 6.0+(c1.z-6.0)*q)); w0 = 1
        s.look(t-END, loc+Vector((-.3*(t-s.t0), .25*(t-s.t0), .0))*(1-q), mix((-1.45, .4, .6), s.FB, q), 46)
if __name__ == '__main__':
    o, (W, H), spp = sys.argv[1], map(int, sys.argv[2].split('x')), int(sys.argv[3]); step = int(sys.argv[4]) if len(sys.argv) > 4 else 1; r = sys.argv[5:]; os.makedirs(o, exist_ok=True)
    F = [round(float(x)*FPS) for x in r[0][2:].split(',')] if r and r[0].startswith('t=') else list(range(0, N, step)); F = [f for f in F if not (r and not r[0].startswith('t=')) or int(r[0]) <= f < int(r[1])]; M = Film(W, H, spp)
    for f in F:
        p = f'{o}/{f:04d}.png'
        if os.path.exists(p): continue
        n = M.frame(f/FPS); q = time.time(); M.sc.render.filepath = o + f'/.tmp{os.getpid()}.png'; bpy.ops.render.render(write_still=True); os.replace(M.sc.render.filepath, p); print('T', f, n, round(time.time()-q, 1), flush=True)
