import bpy, sys, numpy as np, colorsys
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=sys.argv[-1])
me=bpy.data.objects['char1']; mesh=me.data
img=bpy.data.images['Image_0']; W,H=img.size
px=np.array(img.pixels[:]).reshape(H,W,4)
uv=mesh.uv_layers.active.data
mw=me.matrix_world
res={}
for poly in mesh.polygons:
    for li in poly.loop_indices:
        v=mesh.loops[li].vertex_index
        co=mw@mesh.vertices[v].co
        if co.z<1.50 or co.z>1.62 or co.y>-0.02: continue
        u,vv=uv[li].uv; c=px[min(H-1,int(vv*H)),min(W-1,int(u*W))][:3]
        h,s,val=colorsys.rgb_to_hsv(*c)
        res.setdefault(v,(tuple(co),s,val))
pts=np.array([r[0] for r in res.values()]); s=np.array([r[1] for r in res.values()]); val=np.array([r[2] for r in res.values()])
print('verts in face band', len(pts))
white=(s<0.25)&(val>0.55)
dark=(val<0.12)
for name,mask in [('white',white),('dark',dark)]:
    for side in ('L','R'):
        m=mask&((pts[:,0]>0) if side=='L' else (pts[:,0]<0))&(np.abs(pts[:,0])<0.07)
        if m.sum(): print(name,side,m.sum(),'min',pts[m].min(0).round(4),'max',pts[m].max(0).round(4),'mean',pts[m].mean(0).round(4))
