"""Upload our scene code to Kaggle (private dataset) and start the GPU render notebook.
  KAGGLE_USERNAME=name python3 tools/kaggle/push_render.py bench [--frames 50 100 140 300]
  KAGGLE_USERNAME=name python3 tools/kaggle/push_render.py full
  KAGGLE_USERNAME=name python3 tools/kaggle/push_render.py status | fetch DIR
Options: --w 1080 --h 1920 --samples 128 --nodenoise
"""
import os, sys, json, shutil, subprocess, argparse, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
FORGE = os.path.dirname(os.path.dirname(HERE))
KG = [sys.executable, os.path.join(HERE, 'kg.py')]
U = os.environ.get('KAGGLE_USERNAME') or sys.exit('set KAGGLE_USERNAME')
DS, NB = f'{U}/forge-crush-code', f'{U}/forge-crush-render'
CODE = ['tools/human', 'videos/crush-short/v3/scene.py', 'videos/crush-short/v4/scene.py']


def kg(*a, check=True):
    print('kaggle', *a, flush=True)
    return subprocess.run(KG + list(a), check=check)


def push_code():
    d = tempfile.mkdtemp()
    for c in CODE:
        s, t = os.path.join(FORGE, c), os.path.join(d, c)
        os.makedirs(os.path.dirname(t), exist_ok=True)
        (shutil.copytree if os.path.isdir(s) else shutil.copy)(s, t)
    json.dump({'title': 'forge crush code', 'id': DS, 'licenses': [{'name': 'other'}]}, open(f'{d}/dataset-metadata.json', 'w'))
    exists = subprocess.run(KG + ['datasets', 'status', DS], capture_output=True, text=True).returncode == 0
    if exists:
        kg('datasets', 'version', '-p', d, '-m', 'update', '--dir-mode', 'zip')
    else:
        kg('datasets', 'create', '-p', d, '--dir-mode', 'zip')


def push_notebook(cfg):
    d = tempfile.mkdtemp()
    src = open(os.path.join(HERE, 'render_crush.py')).read().replace('__CFG__', json.dumps(cfg))
    open(f'{d}/render_crush.py', 'w').write(src)
    json.dump({'id': NB, 'title': 'forge crush render', 'code_file': 'render_crush.py', 'language': 'python',
               'kernel_type': 'script', 'is_private': True, 'enable_gpu': True, 'enable_internet': True,
               'machine_shape': 'NvidiaTeslaT4', 'dataset_sources': [DS], 'competition_sources': [], 'kernel_sources': []},
              open(f'{d}/kernel-metadata.json', 'w'))
    kg('kernels', 'push', '-p', d)


ap = argparse.ArgumentParser()
ap.add_argument('cmd', choices=['bench', 'full', 'status', 'fetch'])
ap.add_argument('dir', nargs='?')
ap.add_argument('--frames', type=int, nargs='*', default=[50, 100, 140, 300])
ap.add_argument('--w', type=int, default=1080); ap.add_argument('--h', type=int, default=1920)
ap.add_argument('--samples', type=int, default=128)
ap.add_argument('--nodenoise', action='store_true')
ap.add_argument('--start', type=int, default=0); ap.add_argument('--end', type=int, default=386)
ap.add_argument('--bpy', default='5.0.1')
ap.add_argument('--no-code', action='store_true', help='skip re-uploading the code dataset')
a = ap.parse_args()
if a.cmd == 'status':
    kg('kernels', 'status', NB)
elif a.cmd == 'fetch':
    os.makedirs(a.dir, exist_ok=True); kg('kernels', 'output', NB, '-p', a.dir)
else:
    if not a.no_code:
        push_code()
    push_notebook(dict(mode=a.cmd, frames=a.frames, w=a.w, h=a.h, samples=a.samples, nodenoise=a.nodenoise,
                       start=a.start, end=a.end, bpy=a.bpy))
