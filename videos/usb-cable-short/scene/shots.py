"""Single test pictures of each shot (no voice timing yet).  python shots.py OUTDIR WxH SPP name[:k],name[:k]...   k = 0..1 through the action"""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, models as Mo; from mathutils import Vector
E = lambda x: 0 if x <= 0 else 1 if x >= 1 else x*x*(3-2*x)
def mix(a, b, k): return tuple(Vector(a).lerp(Vector(b), k))
FULL = dict(power=1, fast=1, foil=.15, chip=1)
class Set:
    def __init__(s, W, H, spp): s.sc = Mo.scene(W, H, spp); s.ph = Mo.Phone(0, 4.75); s.a = Mo.Plug(-1.6, 'cheap'); s.b = Mo.Plug(1.6, 'good'); s.cam = Mo.camera(s.sc)
    def first(s, k):      # frame 0: both open, slow push in
        s.a.set(); s.b.set(**FULL); s.ph.set(2, '11:52', card=False); Mo.look(s.cam, mix((0, -8.6, 11.2), (.15, -8.0, 10.5), k), (0, .55, .1), 50)
    def lids(s, k):       # tease: push in on the chip, lid shuts
        s.a.set(lid=E((k-.5)/.4)); s.b.set(lid=E((k-.5)/.4), **FULL); s.ph.set(2, '11:52'); Mo.look(s.cam, mix((.6, -6.5, 9), (1.6, -3.4, 6.2), E(k*1.6)), mix((.6, .4, .1), (1.6, .2, .2), E(k*1.6)), 50)
    def phone(s, k):      # the phone, 2 percent, seen from above its port
        s.a.set(lid=1, slide=1.5); s.b.set(lid=1); s.ph.set(2, '11:52'); s.a.root.location.x = 0; s.b.root.location.x = 30; Mo.look(s.cam, mix((1.4, -4.2, 14.5), (.5, -1.5, 14.8), k), mix((.05, 9.4, .4), (.05, 10.4, .4), k), 40)
    def plugin(s, k):     # plug slides into the port
        s.b.root.location.x = 30; s.a.root.location.x = 0; s.a.set(lid=1, slide=1.0+2.12*E(k)); s.ph.set(2, '11:52'); Mo.look(s.cam, (3.6, -1.6, 5.0), (0, 4.3, .2), 45)
    def wires(s, k):      # power wires, then two data wires, then the fast pairs grow in
        s.a.root.location.x = 0; s.b.root.location.x = 30; s.a.set(power=E(k*3), data=E(k*3-1), fast=E(k*3-2)); s.ph.set(2, '11:53'); Mo.look(s.cam, (.9, -7.2, 7.6), (0, -.9, .1), 50)
    def foil(s, k):       # foil rolls on
        s.a.root.location.x = 0; s.b.root.location.x = 30; s.a.set(fast=1, foil=E(k), noise=1-E(k*1.6), noise_t=k*2); s.ph.set(1, '11:56'); Mo.look(s.cam, (2.6, -8.4, 5.2), (0, -3.0, .35), 50)
    def chip(s, k):       # chip drops in and lights up
        s.b.root.location.x = 0; s.a.root.location.x = 30; s.b.set(fast=1, foil=1, chip=1-(1-min(k/.55, 1))**2, chip_on=E((k-.55)/.2)); s.ph.set(1, '11:58'); Mo.look(s.cam, (1.5, -2.9, 3.9), (.02, .25, .1), 52, .35, (0, .35, .2))
    def flood(s, k):      # power runs in, battery climbs
        s.b.root.location.x = 0; s.a.root.location.x = 30; s.b.set(fast=1, foil=1, chip=1, flow=k*2, slide=3.12); s.ph.set(1+60*E(k), '11:58', charging=True, l1='Charging', l2='full speed'); Mo.look(s.cam, (1.3, -4.4, 13.2), (.1, 7.6, .2), 40)
if __name__ == '__main__':
    out, (W, H), spp = sys.argv[1], map(int, sys.argv[2].split('x')), int(sys.argv[3]); os.makedirs(out, exist_ok=True); S = Set(W, H, spp)
    for it in sys.argv[4].split(','):
        n, _, k = it.partition(':'); S.a.root.location.x, S.b.root.location.x = -1.6, 1.6; getattr(S, n)(float(k or 0)); t = time.time(); S.sc.render.filepath = f'{out}/{n}_{k or 0}.png'; bpy.ops.render.render(write_still=True); print('T', n, k, round(time.time()-t, 1), flush=True)
