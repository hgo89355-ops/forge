"""Send Jake (or another 3D character) to Kaggle's free GPUs.  KAGGLE_USERNAME=name python3 tools/kaggle/push_jake.py <glb> <WxHxSAMPLES:f<a>-<b>:outname> ...
Then: kg.py kernels status name/forge-jake-render ; kg.py kernels output name/forge-jake-render -p DIR"""
import os, sys, json, shutil, subprocess, tempfile, time
H = os.path.dirname(os.path.abspath(__file__)); KG = [sys.executable, H + '/kg.py']; U = os.environ['KAGGLE_USERNAME']
glb, jobs = sys.argv[1], [dict(zip(('set', 'range', 'out'), x.split(':'))) for x in sys.argv[2:]]
DS, NB = f'{U}/forge-jake-code', f'{U}/forge-jake-render'
d = tempfile.mkdtemp()
for f in (H + '/../jake3d/jake_scene.py', glb, os.path.splitext(glb)[0] + '.face.json'): shutil.copy(f, d)
json.dump({'title': 'forge jake code', 'id': DS, 'licenses': [{'name': 'other'}]}, open(d + '/dataset-metadata.json', 'w'))
new = subprocess.run(KG + ['datasets', 'status', DS], capture_output=True).returncode != 0
subprocess.run(KG + (['datasets', 'create', '-p', d] if new else ['datasets', 'version', '-p', d, '-m', 'update']), check=True)
for _ in range(30):
    if 'ready' in subprocess.run(KG + ['datasets', 'status', DS], capture_output=True, text=True).stdout: break
    time.sleep(4)
n = tempfile.mkdtemp(); cfg = dict(glb=os.path.basename(glb), jobs=jobs, bpy='5.0.1')
open(n + '/render_jake.py', 'w').write(open(H + '/render_jake.py').read().replace('__CFG__', json.dumps(cfg)))
json.dump({'id': NB, 'title': 'forge jake render', 'code_file': 'render_jake.py', 'language': 'python', 'kernel_type': 'script', 'is_private': True,
           'enable_gpu': True, 'enable_internet': True, 'machine_shape': 'NvidiaTeslaT4', 'dataset_sources': [DS]}, open(n + '/kernel-metadata.json', 'w'))
subprocess.run(KG + ['kernels', 'push', '-p', n], check=True)
