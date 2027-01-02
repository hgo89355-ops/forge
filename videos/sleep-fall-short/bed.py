# Jake in bed: python bed.py -- GLB SHOT OUT [preview]   SHOT = sleep | fall | bed
import sys,math
SRC='/home/user/forge/tools/jake3d/jake_scene.py'
code=open(SRC).read().split("\nif SHOT == 'export':")[0]
exec(compile(code,SRC,'exec'))
import numpy as np
keys=add_face_rig(); vl.update()
H=0.0
def smooth(o):
    for p in o.data.polygons: p.use_smooth=True
def grid(name,fn,nu,nv,mat,th=.03,sub=1):
    V=[fn(i/(nu-1),j/(nv-1)) for j in range(nv) for i in range(nu)]
    F=[(j*nu+i,j*nu+i+1,(j+1)*nu+i+1,(j+1)*nu+i) for j in range(nv-1) for i in range(nu-1)]
    m=bpy.data.meshes.new(name); m.from_pydata(V,[],F); o=bpy.data.objects.new(name,m); sc.collection.objects.link(o); m.materials.append(mat); smooth(o)
    s=o.modifiers.new('s','SOLIDIFY'); s.thickness=th; s.offset=1
    u=o.modifiers.new('u','SUBSURF'); u.levels=u.render_levels=sub; return o
def soft(name,loc,size,mat,r,lv=3):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc); o=bpy.context.active_object; o.name=name; o.scale=size; bpy.ops.object.transform_apply(scale=True)
    b=o.modifiers.new('b','BEVEL'); b.width=r; b.segments=8; o.data.materials.append(mat); smooth(o); return o
white=mat_simple('sheet',(.86,.88,.92),.8); blue=mat_simple('blanket',(.03,.16,.62),.85); wood=mat_simple('bedwood',(.50,.25,.10),.5)
parts=[]
TOP=.50     # mattress top
parts+= [soft('mattress',(0,.95,TOP-.11),(1.05,2.05,.22),white,.07), soft('frame',(0,.95,.24),(1.12,2.12,.12),wood,.03),
         soft('headboard',(0,2.03,.58),(1.16,.07,.95),wood,.035), soft('footboard',(0,-.12,.36),(1.16,.07,.48),wood,.035)]
for x in(-.5,.5):
    for y in(-.1,2.0): parts.append(soft('leg',(x,y,.1),(.08,.08,.2),wood,.02))
bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,location=(0,1.72,TOP+.055)); pil=bpy.context.active_object
for v in pil.data.vertices:      # superellipsoid pillow
    x,y,z=v.co; f=lambda a,e:math.copysign(abs(a)**e,a); k=1/max(1e-6,(abs(x)**4+abs(y)**4)**.25) if abs(z)<.999 else 1
    r=math.sqrt(x*x+y*y); v.co=(x*r*k if r else 0,y*r*k if r else 0,z)
pil.scale=(.34,.21,.085); pil.data.materials.append(white); smooth(pil); parts.append(pil)
# ---- character lies on his back, head at +Y
if SHOT!='bed':
    for s,sg in(('Left',1),('Right',-1)):
        a=bone_head(s+'Arm')
        if SHOT=='sleep': aim(s+'Arm',s+'ForeArm',(sg*.215,a.y+.0,a.z-.25)); e=bone_head(s+'ForeArm'); aim(s+'ForeArm',s+'Hand',(e.x-sg*.05,e.y-.03,e.z-.25))
        else:
            aim(s+'Arm',s+'ForeArm',(a.x+sg*.20,a.y-.17,a.z+(.12 if sg>0 else .05))); e=bone_head(s+'ForeArm'); aim(s+'ForeArm',s+'Hand',(e.x+sg*.07,e.y-.16,e.z+.20))
    if SHOT=='fall':
        rot('LeftUpLeg','X',-42); rot('LeftLeg','X',52); rot('RightUpLeg','X',-24); rot('RightLeg','X',30); head(-6,-14,5)
    for k,kb in keys.items(): kb.value=0
    if SHOT=='sleep':
        eyes['blink'].outputs[0].default_value=1.0; look(eyes,0,0)
        for k in('smile_L','smile_R'):
            if k in keys: keys[k].value=.25
    else:
        eyes['blink'].outputs[0].default_value=0.0; look(eyes,0,0)
        for nm in('lower','lid_L','lid_R'): eyes[nm].outputs[0].default_value=0.0
        for k,v in(('jaw',1.9),('frown',.9),('brow_up_L',1.6),('brow_up_R',1.6),('brow_sad',.9)):
            if k in keys: keys[k].value=v
        grin.outputs[0].default_value=.55
    lift=(.0 if SHOT=='sleep' else .13)
    M=Matrix.Translation((0,.12,TOP+.115+lift))@Matrix.Rotation(math.radians(-90),4,'X')
    arm.matrix_world=M@arm.matrix_world; vl.update()
rng=np.random.default_rng(3)
def bump(x,c,w): return math.exp(-((x-c)/w)**2)
if SHOT in('sleep','bed'):
    top=1.22 if SHOT=='sleep' else 1.38
    def bl(u,v):
        x=(u-.5)*1.34; y=-.075+v*(top+.075); z=TOP+.012
        if SHOT=='sleep': z+=.25*math.exp(-(abs(x)/.335)**4)+.17*bump(y,.16,.17)*math.exp(-(abs(x)/.30)**4)
        z+=.012*math.sin(9*x+4*y)+.010*math.sin(5*y-7*x+1)+.006*math.sin(17*y)
        d=abs(x)-.53
        if d>0: z-=d*2.3+.0; x=math.copysign(.53+d*.35,x)
        return (x,y,z)
    def fold(u,v):
        x=(u-.5)*1.30; y=top-.16+v*.20; a=bl((x/1.34)+.5,min(1,(y+.075)/(top+.075))); return (a[0]*1.005,y,a[2]+.035)
    parts+=[grid('blanket',bl,60,80,blue,.03), grid('fold',fold,60,10,white,.025)]
else:
    def bl(u,v):      # held at the foot end, the rest flies up
        x=(u-.5)*1.30; t=v
        y=-.10+.80*t+.05*math.sin(6*t+2*x); z=TOP+.20+.42*math.sin(1.5*t+.25)+.35*t*t+.07*math.sin(7*t+4*x)+.05*math.sin(8*x+2)*(.3+t)
        return (x*(1+.08*t)+.16*t*t,y,z)
    parts.append(grid('blanket',bl,50,60,blue,.03))
# ---- surroundings
root=bpy.data.objects.new('root',None); sc.collection.objects.link(root)
for o in parts+([arm] if SHOT!='bed' else []):
    if o.parent is None: mw=o.matrix_world.copy(); o.parent=root; o.matrix_world=mw
if SHOT=='bed': body.hide_render=True
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']
tgt=bpy.data.objects.new('focus',None); sc.collection.objects.link(tgt)
cd=bpy.data.cameras.new('cam'); co=bpy.data.objects.new('cam',cd); sc.collection.objects.link(co); sc.camera=co
c=co.constraints.new('TRACK_TO'); c.target=tgt; c.track_axis='TRACK_NEGATIVE_Z'; c.up_axis='UP_Y'
if SHOT=='fall':
    vl.update(); root.matrix_world=Matrix.Translation((0,1,.6))@Matrix.Rotation(math.radians(20),4,'X')@Matrix.Rotation(math.radians(-13),4,'Y')@Matrix.Translation((0,-1,-.6))
    sky=mat_simple('sky',(.03,.10,.42),1); N=sky.node_tree.nodes; L=sky.node_tree.links; em=N.new('ShaderNodeEmission'); tc=N.new('ShaderNodeTexCoord'); sp=N.new('ShaderNodeSeparateXYZ'); r=N.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].color=(.10,.34,.85,1); r.color_ramp.elements[1].color=(.015,.05,.28,1); L.new(tc.outputs['Window'],sp.inputs[0]); L.new(sp.outputs['Y'],r.inputs[0]); L.new(r.outputs[0],em.inputs[0]); L.new(em.outputs[0],N['Material Output'].inputs[0])
    bpy.ops.mesh.primitive_uv_sphere_add(radius=30,location=(0,0,0)); bpy.context.active_object.data.materials.append(sky); bpy.context.active_object.visible_shadow=False
    cl=mat_simple('cloud',(.9,.93,1),1); b=cl.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=(.6,.75,1,1); b.inputs['Emission Strength'].default_value=.25
    for cx,cy,cz,s in((-2.6,3.2,-1.5,.5),(1.9,3.8,-1.6,.5),(-2.1,.4,-1.9,.45),(-1.9,4.9,-.6,.45),(1.5,-.3,-2.2,.45)):
        for k in range(7):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=s*(.45+.35*rng.random()),location=(cx+(k-3)*s*.42,cy+rng.random()*.3,cz+.25*s*rng.random()*(3-abs(k-3)))); o=bpy.context.active_object; o.data.materials.append(cl); smooth(o)
    tgt.location=(.02,1.10,.80); co.location=(1.25,-1.15,3.55); cd.lens=43
else:
    wall=mat_simple('wallb',(.07,.17,.48),.9); fl=mat_simple('floorb',(.30,.20,.14),.6)
    bpy.ops.mesh.primitive_plane_add(size=14); bpy.context.active_object.data.materials.append(fl)
    box('wallb',(0,2.25,2),(9,.1,4),wall); box('wallc',(2.3,0,2),(.1,9,4),wall)
    frm=mat_simple('winframe',(.9,.9,.92),.6); ng=mat_simple('night',(.02,.04,.2),.9); g=ng.node_tree.nodes['Principled BSDF']; g.inputs['Emission Color'].default_value=(.03,.08,.38,1); g.inputs['Emission Strength'].default_value=1
    box('win',(-1.15,2.19,1.72),(.78,.05,.98),frm); box('glass',(-1.15,2.17,1.72),(.66,.04,.86),ng); box('bar',(-1.15,2.145,1.72),(.04,.03,.86),frm)
    moon=mat_simple('moon',(1,1,.9),1); q=moon.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value=(1,1,.85,1); q.inputs['Emission Strength'].default_value=1.2
    bpy.ops.mesh.primitive_cylinder_add(radius=.09,depth=.02,location=(-.98,2.14,1.93),rotation=(math.pi/2,0,0),vertices=64); bpy.context.active_object.data.materials.append(moon)
    soft('table',(.92,1.85,.27),(.42,.4,.54),wood,.02)
    bpy.ops.mesh.primitive_cylinder_add(radius=.035,depth=.22,location=(.92,1.85,.65)); bpy.context.active_object.data.materials.append(frm)
    sh=mat_simple('shade',(1,.8,.4),.9); q=sh.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value=(1,.68,.28,1); q.inputs['Emission Strength'].default_value=1.1
    bpy.ops.mesh.primitive_cone_add(radius1=.16,radius2=.10,depth=.2,location=(.92,1.85,.84),vertices=64,end_fill_type='NOTHING'); o=bpy.context.active_object; o.data.materials.append(sh); smooth(o)
    tgt.location=(-.02,1.28,.74); co.location=(-.75,-.85,2.45); cd.lens=33
F=tgt.location
light('key','AREA',F+Vector((-1.6,-1.6,2.4)),tgt,135,1.6,(1,.95,.88)); light('fill','AREA',F+Vector((2.0,-1.8,1.4)),tgt,70,2.2,(.85,.92,1)); light('rim','AREA',F+Vector((1.0,.9 if SHOT!='fall' else 2.2,2.0)),tgt,45,.8,(1,.97,.94))
bg.inputs[0].default_value=(.55,.66,.9,1); bg.inputs[1].default_value=.5
if SHOT=='fall': bg.inputs[1].default_value=.55
render((1080,1920),int(os.environ.get('SPP','20'))); print('DONE',OUT)
