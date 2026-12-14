"""Kaggle GPU notebook: render the crush Short (videos/crush-short/v4/scene.py) with Blender on Kaggle's free GPUs.
Pushed by tools/kaggle/push_render.py, which fills in the SETTINGS block. Output (in /kaggle/working):
  frames/####.jpg, bench.txt (seconds per frame), log_gpu*.txt
"""
import os, sys, subprocess, glob, time, shutil, json

# ---- SETTINGS (filled in by push_render.py) ----
CFG = json.loads('''__CFG__''')
# -------------------------------------------------


def sh(cmd, **kw):
    print('$', cmd, flush=True)
    return subprocess.run(cmd, shell=True, check=True, **kw)


t0 = time.time()
sh('nvidia-smi || true')
ngpu = int(subprocess.run("nvidia-smi -L 2>/dev/null | wc -l", shell=True, capture_output=True, text=True).stdout.strip() or 0)
print('GPUs:', ngpu, flush=True)

# our code (private Kaggle dataset) -> /kaggle/tmp/forge
src = glob.glob('/kaggle/input/**/tools/human/build_human.py', recursive=True)
assert src, 'forge code dataset not attached'
root = os.path.dirname(os.path.dirname(os.path.dirname(src[0])))
FORGE = '/kaggle/tmp/forge'
shutil.rmtree(FORGE, ignore_errors=True); shutil.copytree(root, FORGE)

# Blender as a Python module needs Python 3.11 + a few X libraries
sh('apt-get -qq update >/dev/null 2>&1; apt-get -qq install -y libxrender1 libxi6 libxkbcommon0 libsm6 libgl1 libxxf86vm1 libxfixes3 >/dev/null 2>&1 || true')
sh('pip -q install uv')
sh('uv venv -q -p 3.11 /kaggle/tmp/bpy')
sh(f'uv pip install -q -p /kaggle/tmp/bpy/bin/python bpy=={CFG["bpy"]} numpy scipy')
# MakeHuman CC0 data (we only read its data files; its add-on code is never run)
sh('git clone -q --depth 1 https://github.com/makehumancommunity/mpfb2 /kaggle/tmp/mpfb2')
print('setup took', round(time.time() - t0), 's', flush=True)

env = dict(os.environ, MPFB_DATA='/kaggle/tmp/mpfb2/src/mpfb/data', CYCLES_DEVICE='GPU')
if CFG.get('nodenoise'):
    env['NODENOISE'] = '1'
PY = '/kaggle/tmp/bpy/bin/python'
SCENE = f'{FORGE}/videos/crush-short/v4/scene.py'
OUT = '/kaggle/working/frames'
os.makedirs(OUT, exist_ok=True)
common = f'--w {CFG["w"]} --h {CFG["h"]} --samples {CFG["samples"]}'

if CFG['mode'] == 'bench':
    # a few test frames (wide, eye macro, close-up) -> sent to the owner as a check sheet, with timings
    t = time.time()
    sh(f'{PY} {SCENE} --still {" ".join(map(str, CFG["frames"]))} --out {OUT}/%04d.png {common}', env=env)
    open('/kaggle/working/bench.txt', 'w').write(f'{(time.time() - t) / len(CFG["frames"]):.1f} s per frame incl. scene build\n')
else:
    n = max(1, ngpu)
    procs = []
    for g in range(n):
        e = dict(env, CUDA_VISIBLE_DEVICES=str(g)) if ngpu else env
        log = open(f'/kaggle/working/log_gpu{g}.txt', 'w')
        procs.append(subprocess.Popen(f'{PY} {SCENE} --render {OUT} --start {CFG["start"]} --end {CFG["end"]} '
                                      f'--step {n} --offset {g} {common}', shell=True, env=e, stdout=log, stderr=subprocess.STDOUT))
    for p in procs:
        p.wait()
    print('frames:', len(glob.glob(f'{OUT}/*.jpg')), flush=True)
print('total', round(time.time() - t0), 's', flush=True)
