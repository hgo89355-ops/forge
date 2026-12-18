import bpy, sys
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=sys.argv[-1])
for o in bpy.data.objects:
    print(o.name, o.type, tuple(round(v,3) for v in o.dimensions), [m.name for m in getattr(o.data,'materials',[]) or []] if o.type=='MESH' else '')
for m in bpy.data.materials:
    print('MAT', m.name, [(n.type, n.label or n.name, getattr(n,'image',None) and n.image.name) for n in m.node_tree.nodes])
for i in bpy.data.images: print('IMG', i.name, tuple(i.size))
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
for b in arm.data.bones: print('BONE', b.name, tuple(round(v,3) for v in (arm.matrix_world@b.head_local)), tuple(round(v,3) for v in (arm.matrix_world@b.tail_local)))
