# the key moment: engine on a test stand in a bright hangar, three coloured rings, pipe fully down
cols = [M('r1', (.95, .20, .015), .32, .25, .6), M('r2', (.02, .16, .80), .30, .25, .6), M('r3', (.02, .50, .10), .32, .25, .6)]
mw = pipe(T, cols, steel, hot, pet, fire=.55, plume=4.6)
wa = M('arrow', (.95, .95, .95), .4, emit=(1, 1, 1)); wa.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .35
# engine body
cyl(-7, -.02, 1.0, M('case', (.42, .43, .45), .34, .9)); 
for x in (-.12, -1.1, -2.2, -3.3): cyl(x-.09, x+.09, 1.14, steel)
for j, (r, z) in enumerate(((.05, .35), (.04, .1), (.06, -.2), (.04, -.45))): y = -math.sqrt(1.16**2 - z*z); tube([(-7, y, z), (-2.4, y, z), (-1.7, y, z+.2), (-.7, y, z+.2), (-.4, y+.1, z+.2)], r, (M('cop', (.75, .32, .14), .3, 1), steel)[j % 2])
b(-2.0, -1.3, -1.32, -1.1, -.9, -.55, dark, .04)
# yellow stand
ye = M('yellow', (.85, .48, .01), .4, .1, .3)
for y in (-1.25, 1.25): b(-3.1, -2.75, y-.12, y+.12, -5.2, .1, ye, .03); b(-4.6, -1.2, y-.14, y+.14, -5.35, -5.05, ye, .03)
b(-3.1, -2.75, -1.3, 1.3, -1.35, -1.1, ye, .03)
# hangar
fl = Wd.noisy('floor', (.20, .21, .22), (.30, .31, .32), .5, .28, 1e5); b(-40, 40, -30, 60, -5.6, -5.4, fl); b(-40, 40, .6, .8, -5.4, -5.395, ye); wl = M('wall', (.42, .48, .53), .6); wd = M('wall2', (.30, .36, .41), .6)
Wd.boxes([(x, x+.5, 24, 24.3, -5.4, 16) for x in range(-40, 40)], wl); b(-40, 40, 24.2, 24.5, -5.4, 16, wd)
b(-40, 40, 23.7, 24, -5.4, -3.4, M('band', (.12, .20, .30), .5))
wn = M('win', (.8, .9, 1), .3, emit=(.72, .87, 1)); wn.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .8
Wd.boxes([(x, x+3.4, 23.8, 23.95, 5.2, 9.6) for x in range(-38, 40, 4)], wn); Wd.boxes([(x+1.65, x+1.75, 23.7, 23.8, 5.2, 9.6) for x in range(-38, 40, 4)]+[(-40, 40, 23.7, 23.8, 7.3, 7.45)], wd)
tr = M('truss', (.55, .20, .08), .5)
for x in range(-36, 40, 9): b(x-.3, x+.3, 23, 23.7, -5.4, 16, tr)
for y in (6, 14, 22): b(-40, 40, y-.2, y+.2, 13, 13.7, tr)
# things in the back
b(6.5, 9.5, 16, 18, -5.4, -1.4, M('redbox', (.55, .03, .02), .35, .1, .3), .06); Wd.boxes([(6.6, 9.4, 15.93, 16, -5.1+i*.75, -4.45+i*.75) for i in range(5)], M('drawer', (.42, .02, .015), .35, .1))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.62, .74, .9, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .5
light((-5, -9, 9), (1, 0, -1), 1500, 5, (1, .95, .88)); light((9, -5, 3), (1.5, 0, -1), 500, 5, (.8, .9, 1)); light((5, 7, 8), (1.5, 0, 0), 700, 4); light((0, 16, 12), (0, 22, 0), 1500, 10)
arrow(mw[0], .5, 0, -1, wa, 50, 130, 1.22); arrow(mw[1], .78, 0, 1, wa, 222, 318, 1.12); arrow(mw[2], .62, 0, -1, wa, 45, 135, 1.12)   # ring 2 made half a turn, so its far side now faces us
cam((4.4, -15.5, .6), (1.15, 0, -.85), 58)
