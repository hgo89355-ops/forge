"""Hangs the joke posters (posters/*.png) on the classroom walls and writes on the whiteboard.  hang(bpy, mat) right after build_room.
ART=1: only() makes everything else cut-out, so just the posters are drawn on a clear picture; posters/lay.py puts them over finished frames (~10x quicker than a full render)."""
import os
H = os.path.dirname(os.path.abspath(__file__)); DARK = 0.50; X, F, B = 3.3, -4.4, 3.9; mine = []
def hang(bpy):
    for o in list(bpy.context.scene.objects):      # the old plain shapes
        n = o.data.materials[0].name if o.type == 'MESH' and len(o.data.materials) and o.data.materials[0] else ''
        if n[:3] == 'ink' or (n[0:1] == 'p' and n[1:].isdigit()): bpy.data.objects.remove(o)
    def decal(name, c, right, w, h, k):
        m = bpy.data.materials.new('art_' + name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = 0.8 if name != 'wb' else 0.3
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{H}/{name}.png'); g = nt.nodes.new('ShaderNodeHueSaturation'); g.inputs['Value'].default_value = k; nt.links.new(t.outputs['Color'], g.inputs['Color']); nt.links.new(g.outputs['Color'], b.inputs['Base Color'])
        r = [right[0] * w / 2, right[1] * w / 2]; v = [(c[0] - r[0], c[1] - r[1], c[2] - h / 2), (c[0] + r[0], c[1] + r[1], c[2] - h / 2), (c[0] + r[0], c[1] + r[1], c[2] + h / 2), (c[0] - r[0], c[1] - r[1], c[2] + h / 2)]
        me = bpy.data.meshes.new('art_' + name); me.from_pydata(v, [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', q) for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; me.materials.append(m)
        o = bpy.data.objects.new('art_' + name, me); bpy.context.scene.collection.objects.link(o); o.location = (0, 0, 0); mine.append(o); return o
    for i, (x, z, w, h) in enumerate(((2.5, 1.75, .6, .85), (1.7, 1.6, .5, .7), (0.95, 1.85, .62, .5), (0.1, 1.7, .55, .8), (-0.75, 1.62, .6, .6), (-1.55, 1.8, .5, .75), (-2.4, 1.7, .7, .55))): decal(f'b{i}', (x, B - 0.028, z), (1, 0), w, h, DARK)
    for i, (y, z) in enumerate(((0.9, 1.7), (1.8, 1.65), (2.8, 1.75))): decal(f'l{i}', (-X + 0.028, y, z), (0, 1), .6, .8, DARK)
    decal('wb', (0, F + 0.068, 1.55), (-1, 0), 3.3, 1.15, 0.88)
def only(bpy):
    sc = bpy.context.scene; sc.render.film_transparent = True; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    for o in sc.objects:
        if o not in mine: o.is_holdout = True
