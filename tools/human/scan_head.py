"""Read a textured 3D head (GLB) and find its landmarks: eye centres (blue/brown irises on the surface),
mouth centre (lip colour), nose tip. Saves vertices, triangles and landmarks to an .npz for wrap_head.

  /home/user/bpyenv/bin/python tools/human/scan_head.py HEAD.glb OUT.npz [--iris blue|dark]
"""
import bpy, sys, numpy as np, argparse
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
ap = argparse.ArgumentParser(); ap.add_argument('glb'); ap.add_argument('out'); ap.add_argument('--iris', default='blue')
a = ap.parse_args(argv)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=a.glb)
ob = [o for o in bpy.context.scene.objects if o.type == 'MESH'][0]
me = ob.data; me.calc_loop_triangles()
V = np.array([ob.matrix_world @ v.co for v in me.vertices])
T = np.array([t.vertices[:] for t in me.loop_triangles])
# per-vertex colour from the base-colour texture
mat = me.materials[0]
img = [n.image for n in mat.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image and 'base' in (n.label + n.name + n.image.name).lower()]
img = img[0] if img else [n.image for n in mat.node_tree.nodes if n.type == 'TEX_IMAGE'][0]
w, h = img.size; px = np.array(img.pixels[:], dtype=np.float32).reshape(h, w, -1)[..., :3]
uv = me.uv_layers.active.data
li = np.array([l.vertex_index for l in me.loops]); luv = np.array([d.uv[:] for d in uv])
vuv = np.zeros((len(V), 2)); vuv[li] = luv
C = px[np.clip((vuv[:, 1] * (h - 1)).astype(int), 0, h - 1), np.clip((vuv[:, 0] * (w - 1)).astype(int), 0, w - 1)]
lo, hi = V.min(0), V.max(0); mx = (lo[0] + hi[0]) / 2
front = V[:, 1] < np.percentile(V[:, 1], 30)               # face side (faces -y)
r, g, b = C[:, 0], C[:, 1], C[:, 2]
if a.iris == 'blue':
    iris = front & (b > r + 0.12) & (b > 0.25)
else:
    iris = front & (r + g + b < 0.25)
L = V[iris & (V[:, 0] < mx)]; R = V[iris & (V[:, 0] > mx)]
eye_l, eye_r = L.mean(0), R.mean(0)                        # on the eye surface
ez = (eye_l[2] + eye_r[2]) / 2; ed = abs(eye_r[0] - eye_l[0])
mid = front & (np.abs(V[:, 0] - mx) < ed * 0.12)
nose = V[mid & (V[:, 2] < ez) & (V[:, 2] > ez - ed * 1.1)]
nose_tip = nose[np.argmin(nose[:, 1])]
lips = front & (np.abs(V[:, 0] - mx) < ed * 0.5) & (V[:, 2] < nose_tip[2]) & (V[:, 2] > nose_tip[2] - ed) & (r > g + 0.12) & (r > b + 0.12) & (V[:, 1] < nose_tip[1] + ed * 0.45)
mouth = V[lips].mean(0)
print('verts', len(V), 'iris', len(L), len(R), 'lips', lips.sum())
print('eye_l', eye_l, 'eye_r', eye_r, 'nose', nose_tip, 'mouth', mouth)
np.savez_compressed(a.out, V=V.astype(np.float32), T=T.astype(np.int32), eye_l=eye_l, eye_r=eye_r, nose=nose_tip, mouth=mouth)
