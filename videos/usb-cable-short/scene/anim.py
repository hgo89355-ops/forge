"""The whole Short, moving. All times come from timing.py (the words file).
python anim.py OUTDIR WxH SPP [STEP] [FIRST LAST | t=1.2,3.4]    frames are numbered at 24 fps; STEP 2 = 12 fps; frames that exist are skipped"""
import sys, os, time, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, models as Mo; from mathutils import Vector; from timing import T, END, FPS, N
def E(x): return 0 if x <= 0 else 1 if x >= 1 else x*x*(3-2*x)
def ramp(t, a, d): return E((t-a)/d)
def out(t, a, d): x = min(max((t-a)/d, 0), 1); return 1-(1-x)**3
def spring(t, a, w=17, z=7): u = t-a; return 0 if u <= 0 else 1-math.exp(-z*u)*math.cos(w*u)
def kick(t, a, w=26, z=8): u = t-a; return 0 if u <= 0 else math.exp(-z*u)*math.sin(w*u)
def mix(a, b, k): return Vector(a).lerp(Vector(b), k)
IN, FULL = 3.12, dict(power=1, fast=1, foil=.15, chip=1)
class Film:
    def __init__(s, W, H, spp):
        s.sc = Mo.scene(W, H, spp); s.ph = Mo.Phone(0, 4.75); s.a = Mo.Plug(-1.6, 'cheap'); s.b = Mo.Plug(1.6, 'good'); s.hp = Mo.Headphones(); s.ch = Mo.Charger(); s.pics = [Mo.photo(f'pic{i}') for i in range(6)]; s.cam = Mo.camera(s.sc)
        s.qm = Mo.text('?', 0, 0, 0, 1.9, Mo.glowmat('qm', (1, .62, .04), 1)); s.qm.data.extrude = .06; s.lock = Mo.Padlock(s.ph.root)
        S = [(0, s.hook), (T['L2'], s.tease), (T['L3'], s.stakes), (T['L4'], s.cheap), (T['L5'], s.drip), (T['headph']-.12, s.noise), (T['L6'], s.foil), (T['L7'], s.locked), (T['L7b'], s.charger), (T['L7c'], s.unknown), (T['L8'], s.chip), (T['L8b'], s.flood), (T['L9'], s.door), (T['L9b'], s.loop), (END, None)]
        s.S = [(a-.04 if a else 0, S[i+1][0]-.04, f) for i, (a, f) in enumerate(S[:-1])]; s.S[-1] = (s.S[-1][0], END, s.loop)
    def look(s, loc, tgt, lens=50, f=None, focus=None): Mo.look(s.cam, tuple(loc), tuple(tgt), lens, f, focus)
    def only(s, a=None, b=None):      # x of each plug, None = out of the way
        for p, x in ((s.a, a), (s.b, b)): p.root.location = (0 if x is None else x, 0, p.DROP); Mo.hide(p.root, x is None)
    def frame(s, t):
        a, e, f = next(q for q in s.S if q[0] <= t < q[1] or q[2] == s.loop); s.k = (t-a)/(e-a); s.ph.root.location = (0, 4.75, Mo.DESK); s.ph.root.rotation_euler = (0, 0, 0)
        for o in s.pics + s.hp.notes + [s.hp.root, s.ch.root, s.ch.gate, s.qm, s.lock.root]: Mo.hide(o, True); o.rotation_euler = (0, 0, 0)
        f(t); return f.__name__
    # --- the picture that starts and ends the video: u runs through 0 at the loop point, camera keeps the same speed on both sides
    def base(s, u): d = .30*u; s.only(-1.6, 1.6); s.ph.set(2, '7:50', card=False); s.look(mix((0, -8.6, 11.2), (.1, -7.95, 10.4), d), (0, .55, .1), 50)
    def hook(s, t):
        s.base(t); y = .42*(spring(t, T['fits']-.16) - ramp(t, T['doesnt'], .35)); w = .05*kick(t, T['works'], 40, 6)
        s.a.set(slide=y); s.b.set(slide=y, chip_on=1+.5*math.sin(t*5)*min(t, 1), **FULL); s.a.root.location.x += w; s.b.root.location.x -= w
    def tease(s, t):
        k = E((t-T['L2'])/(T['snap']-T['L2']-.1)); lid = out(t, T['snap']-.20, .24)**2; s.only(-1.6, 1.6); s.a.set(lid=lid); s.b.set(lid=lid, chip_on=1+.6*k, **FULL); s.ph.set(2, '7:50', card=False)
        j = .06*kick(t, T['snap']+.04, 45, 9); s.look(mix((.35, -7.0, 9.6), (1.6, -3.4, 6.0), k)+Vector((0, 0, j)), mix((.2, .5, .1), (1.6, .05, .2), k), 50)
    def stakes(s, t):
        s.only(0); sl = 1.3+(IN-1.3)*out(t, T['minutes']+.25, .55); s.a.set(lid=1, slide=sl); c = t >= T['leave']-.05; p = spring(t, T['leave']-.05)
        flash = .55+.45*math.cos((t-T['two'])*9) if t > T['two'] else 1; s.ph.set(2, '7:50', l1='Leave', l2='8:00', card=c, l2m=s.ph.white); Mo.bsdf(s.ph.red).inputs['Emission Strength'].default_value = .25+.9*flash
        for o in (s.ph.cardo, s.ph.l1, s.ph.l2): o.scale = (max(p, .01),)*3
        s.ph.cardo.location.y = 4.25*(1-max(p, .01)); q = ramp(t, T['leave']-.2, 1.0); z = ramp(t, T['minutes']+.1, .9)
        s.look(mix(mix((1.5, -1.2, 14.4), (.7, .8, 13.4), s.k*2), (2.8, -2.2, 10.6), z), mix(mix((.05, 11.0, .4), (.05, 9.6, .4), q), (0, 6.6, .2), z), 40)
    def pic(s, i, x, y, z, sc, rz=0, rx=0): o = s.pics[i]; Mo.hide(o, sc <= .01); o.location = (x, y, z); o.scale = (sc,)*3; o.rotation_euler = (rx, 0, rz)
    def cheap(s, t):
        s.only(0); pw = ramp(t, T['copper']-.35, .85); da = ramp(t, T['thin']-.30, .85); fl = (t-T['charges']) if T['charges'] < t < T['cant']+.2 else None
        s.a.set(slide=IN, power=pw, data=da, flow=fl, amount=3); s.ph.set(2 if t < T['charges'] else 3, '7:51', l1='Charging', l2='a bit')
        hit = T['photo']+.10; a = T['cant']-.05; x = min(max((t-a)/(hit-a), 0), 1); P0, P1, P2 = Vector((0, 7.3, .9)), Vector((0, IN+.65, .40)), Vector((0, IN-.62, .34))
        if t >= a:
            u = x*x; p = mix(P0, P1, u/.6) if u < .6 else mix(P1, P2, (u-.6)/.4); sz = 1.5+(.82-1.5)*min(u/.6, 1); bump = 0
            if t > hit: bump = .42*abs(math.sin((t-hit)*9))*math.exp(-2.6*(t-hit))
            s.pic(0, .05*kick(t, hit, 40, 5), p.y+bump, p.z+bump*.5, sz*min(1, (t-a)*8+.2), .3*kick(t, hit, 22, 4), 0)
        s.look(mix((1.5, -4.0, 9.6), (.5, -4.9, 9.0), E(s.k)), mix((0, 1.6, 0), (0, .9, 0), E(s.k)), 46)
    def drip(s, t):
        s.only(0); f = ramp(t, T['faster']-.1, .55); s.a.set(slide=IN, data=1, fast=f, noise=0); s.ph.set(5, '7:53', l1='Sending', l2='photos')
        if f < .85:      # one step per word
            st = sum(out(t, T[n]-.03, .2) for n in ('L5', 'drip1', 'drip2', 'drip3'))
            for i in range(4):
                q = st-i*1.0
                if q > 0: s.pic(i, 0, IN-.62-1.25*(q-1) if q > 1 else IN+.7-1.32*q, .36+.12*math.sin(math.pi*min(q % 1, 1)), .74)
        else:
            for i in range(6): s.pic(i, 0, IN-1.0-((t*17+i*2.05) % 12.3), .62, .70)
        s.look(mix((-1.5, -6.4, 8.4), (-.6, -7.6, 8.8), s.k), mix((0, -.6, 0), (0, -1.1, 0), s.k), 46)
    HP = Vector((3.95, -4.0, 0))
    def noise(s, t):      # cable left, headphones right
        s.only(-.6); s.hp.root.location = s.HP; Mo.hide(s.hp.root, False); r = max(ramp(t, T['headph'], .5)*.55, ramp(t, T['L5c']-.1, .4)); s.a.set(slide=IN, data=1, fast=1, noise=r, noise_t=t*.9); s.ph.root.location.x = -.6; s.ph.set(8, '7:55', l1='Sending', l2='photos')
        for i in range(6): s.pic(i, -.6, IN-1.0-((t*17+i*2.05) % 12.3), .62, .70)
        q = ramp(t, T['L5c']-.25, .8); s.look(mix((4.3, -15.0, 13.0), (1.6, -15.8, 13.4), q), mix((3.4, -4.2, .8), (2.3, -4.0, .3), q), 44); cut = t > T['cutting']-.08; on = 1 if not cut else (1 if math.sin(t*31)+math.sin(t*19) > .7 and t < T['out']+.15 else 0); s.hp.set(t, s.cam, on)
    def foil(s, t):
        s.only(-.6); s.hp.root.location = s.HP; Mo.hide(s.hp.root, False); f = ramp(t, T['wrap']-.05, T['foil']-T['wrap']+.35); s.a.set(slide=IN, data=1, fast=1, foil=f, noise=1-ramp(t, T['foil']-.2, .4), noise_t=t*.9); s.ph.root.location.x = -.6; s.ph.set(9, '7:56', l1='Sending', l2='photos')
        q = ramp(t, T['music']-.25, .5); s.look(mix(mix((-.2, -8.6, 7.2), (.2, -8.9, 7.0), s.k), (3.6, -14.4, 12.4), q), mix((-.4, -1.9, .2), (3.0, -4.2, .8), q), 45); s.hp.set(t, s.cam, 1 if t > T['music']-.05 else 0)
    def locked(s, t):      # it charges fine, just not at full speed: the padlock slams on "won't"
        s.only(0); s.a.set(lid=1, slide=IN); c = T['get7']-.10; hit = T['wont']+.04; full = t >= c; lk = t >= hit
        p = spring(t, c) if full else spring(t, T['L7']); s.ph.set(13 if t < c else 14, '7:57', charging=True, l1='FULL SPEED' if full else 'Charging', l2='LOCKED' if lk else 'tap to start' if full else '', l2m=s.ph.red if lk else s.ph.green if full else None)
        k = 1+.22*math.exp(-7*(t-hit)) if lk else 1; j = .16*kick(t, hit, 42, 7) + .13*kick(t, T['slow'], 42, 7)
        for o in (s.ph.cardo, s.ph.l1, s.ph.l2): o.scale = ((.72+.28*p)*(k if o == s.ph.l2 else 1),)*3
        s.ph.l2.scale = tuple(v*(1 if lk else .72) for v in s.ph.l2.scale); s.ph.cardo.location.y = 4.25*(.28-.28*p); x = min(max((t-hit+.30)/.30, 0), 1)
        if x > 0: s.padlock(5.5*(1-x*x), .5*(1-x)+j)
        q = ramp(t, c-.2, .6); z = ramp(t, hit-.35, .5); s.ph.root.location.x = .35*j
        s.look(mix(mix((-3.4, -3.2, 14.4), (-1.4, -1.0, 12.8), q), (.5, -1.6, 10.2), z)+Vector((.5*s.k, 0, .05*kick(t, hit, 45, 8))), mix(mix((0, 9.8, .4), (0, 8.6, .4), q), (0, 6.6, .4), z), 40)
    def rig(s): s.ch.root.location = (0, IN-14.0, Mo.DESK-.1); s.ch.gate.location = (0, IN-13.2, Mo.DESK); Mo.hide(s.ch.root, False)
    def charger(s, t):
        s.only(0); g = spring(t, T['holding']-.12, 20, 9); s.a.set(slide=IN, data=1, fast=1, foil=1, flow=t*.45, amount=3); s.rig(); s.padlock(); s.ch.set(t < T['holding']-.12, g); s.ph.set(14, '7:57', charging=True, l1='FULL SPEED', l2='LOCKED', l2m=s.ph.red); s.normcard()
        q = ramp(t, T['holding']-.3, .8); s.look(mix((-5.0, -27.0, 14.5), (-3.0, -23.5, 12.5), q)+Vector((1.1*s.k, 0, 0)), mix((0, -12.0, .8), (0, -12.6, .8), q), 42)
    def padlock(s, z=0, r=0): Mo.hide(s.lock.root, False); s.lock.root.location = (0, 1.52, s.ph.T+.04+z); s.lock.root.rotation_euler = (0, 0, r); s.lock.root.scale = (.88,)*3
    def normcard(s):
        for o in (s.ph.cardo, s.ph.l1, s.ph.l2): o.scale = (1,)*3
        s.ph.cardo.location.y = 0
    def unknown(s, t):
        s.only(0); s.a.set(slide=IN, data=1, fast=1, foil=1, flow=t*.45, amount=3); s.ph.set(14, '7:57', charging=True, l1='FULL SPEED', l2='LOCKED', l2m=s.ph.red); s.normcard()
        s.padlock(); s.look(mix((1.9, -1.9, 7.2), (1.0, -1.0, 6.2), E(s.k)), mix((0, 3.0, .2), (0, 3.15, .3), s.k), 46); p = spring(t, T['L7c']+.12); Mo.hide(s.qm, p <= .01); s.qm.location = (.0, IN-.05, .95+.10*math.sin(t*5)); s.qm.rotation_euler = s.cam.rotation_euler; s.qm.rotation_euler.rotate_axis('Z', .18*math.sin(t*4)); s.qm.scale = (max(p, .01)*(1+.18*math.exp(-6*abs(t-T['take7']))),)*3
    def chip(s, t):
        s.only(None, 0); land = T['chip']+.12; a = land-.62; x = min(max((t-a)/.62, 0), 1); on = .25+1.1*spring(t, T['says'], 14, 5) if t > land else .25; c = None if t < a else x*x if t < land else 1-.05*abs(math.sin((t-land)*14))*math.exp(-7*(t-land))
        s.b.set(slide=IN, fast=1, foil=1, chip=c, chip_on=on); s.ph.set(14, '7:58', charging=True, l1='FULL SPEED', l2='LOCKED', l2m=s.ph.red); s.normcard(); s.padlock()
        if t > T['ican']-.05:      # the chip's message runs back down the cable
            u = (t-T['ican']+.05)/.9; s.b.set(slide=IN, fast=1, foil=1, chip=c, chip_on=on, msg=-.6-9*u*u if u < 1 else None)
        q = ramp(t, T['says']-.3, 1.2); s.look(mix((1.5, .2, 4.1), (1.5, -1.9, 6.4), q)+Vector((-.5*s.k, 0, .04*kick(t, land, 45, 9))), mix((.02, IN+.25, .1), (0, IN-.5, .1), q), 50, .5 if q < .5 else None, (0, IN+.35, .2))
    def flood(s, t):
        s.only(None, 0); g = 1-ramp(t, T['L8b']+.05, .25); fl = max(t-T['L8b']-.1, 0); s.b.set(slide=IN, fast=1, foil=1, chip=1, chip_on=1.3, flow=fl*2.4 if fl else None); s.rig(); s.ch.set(True, 0); k = ramp(t, T['floods'], END*0+.95)
        s.ph.set(14+4*k, '7:58' if k < .5 else '7:59', charging=True, l1='FULL SPEED', l2='ON', l2m=s.ph.green); s.normcard(); s.ph.cardo.scale = s.ph.l2.scale = (1,)*3
        s.look(mix((2.2, -4.4, 9.0), (.8, -2.4, 12.8), E(s.k*1.2)), mix((0, 1.4, 0), (.05, 7.3, .3), E(s.k*1.2)), 40)
    def door(s, t):      # unplug and go
        p = ramp(t, T['L9']+.02, .35); g = max(t-T['door']+.12, 0); s.only(None, 0); s.b.set(lid=1, slide=IN-2.6*p); s.ph.set(20, '8:00', charging=False, l1='Leave', l2='now!', l2m=s.ph.white); s.ph.level.data.materials[0] = s.ph.green; s.normcard()
        s.ph.root.location = (1.0*g, 4.75+9*g*g+.4*p, Mo.DESK+1.2*p+7*g*g); s.ph.root.rotation_euler = (.12*p+.35*g, 0, -.35*g); s.look(mix((.8, -2.6, 14.0), (.4, -3.4, 14.2), s.k), (.05, 8.6, .4), 40)
    def loop(s, t):
        s.base(t-END); a = T['because']-.02; o = ramp(t, a, min(.55, END-a-.06)); lid = 1-o; f = dict(FULL); w = .0
        x = math.pi*E((t-T['L9b'])/max(T['plug9']-T['L9b']+.05, .1))      # shut plugs swap places: you can't tell them apart
        s.a.set(lid=lid); s.b.set(lid=lid, chip_on=1, **f)
        if t < T['plug9']+.05: ca, sa = math.cos(x), math.sin(x); s.a.root.location.x, s.b.root.location.x = 1.6*ca, -1.6*ca; s.a.root.location.y, s.b.root.location.y = -.9*sa, .55*sa; s.b.root.location.z += 1.3*sa
        # they start swapped and end on their own side
if __name__ == '__main__':
    o, (W, H), spp = sys.argv[1], map(int, sys.argv[2].split('x')), int(sys.argv[3]); step = int(sys.argv[4]) if len(sys.argv) > 4 else 2; r = sys.argv[5:]; os.makedirs(o, exist_ok=True)
    F = [round(float(x)*FPS) for x in r[0][2:].split(',')] if r and r[0].startswith('t=') else list(range(0, N, step)); F = [f for f in F if not (r and not r[0].startswith('t=')) or int(r[0]) <= f < int(r[1])]; M = Film(W, H, spp)
    for f in F:
        p = f'{o}/{f:04d}.png'
        if os.path.exists(p): continue
        n = M.frame(f/FPS); q = time.time(); M.sc.render.filepath = o + f'/.tmp{os.getpid()}.png'; bpy.ops.render.render(write_still=True); os.replace(M.sc.render.filepath, p); print('T', f, n, round(time.time()-q, 1), flush=True)
