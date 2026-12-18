"""Fit, per eye, an affine map UV -> world (x, z) at rest, so the shader can draw eyes in real-world units."""
import bpy, sys, json, numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=sys.argv[-2])
EYES = json.loads(sys.argv[-1])
body = bpy.data.objects['char1']; me = body.data; mw = body.matrix_world
uvl = me.uv_layers.active.data
out = {}
for k, (cx, cz, a, b) in EYES.items():
    U = []; X = []
    for poly in me.polygons:
        for li in poly.loop_indices:
            p = mw @ me.vertices[me.loops[li].vertex_index].co
            if p.y > -0.05: continue
            if ((p.x - cx) / (a * 1.6)) ** 2 + ((p.z - cz) / (b * 2.2)) ** 2 < 1:
                u, v = uvl[li].uv; U.append([u, v, 1.0]); X.append([p.x, p.z])
    U = np.array(U); X = np.array(X)
    coef, res, *_ = np.linalg.lstsq(U, X, rcond=None)
    err = np.abs(U @ coef - X).max()
    out[k] = {'x': coef[:, 0].tolist(), 'z': coef[:, 1].tolist(), 'n': len(U), 'maxerr_mm': float(err * 1000)}
print('FIT', json.dumps(out))
