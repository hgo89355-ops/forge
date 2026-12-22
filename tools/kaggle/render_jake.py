"""Kaggle GPU notebook for tools/jake3d/jake_scene.py `anim`. Pushed by push_jake.py, which fills in CFG.
CFG = {"glb": name, "jobs": [{"set": "1080x1920x64", "range": "f74-85", "out": "hd"}], "bpy": "5.0.1"}; frames are split over the GPUs."""
import os, subprocess, glob, time, json
CFG = json.loads('''__CFG__''')
def sh(c, **k): print('$', c, flush=True); return subprocess.run(c, shell=True, check=True, **k)
t0 = time.time(); sh('nvidia-smi -L || true')
ngpu = int(subprocess.run('nvidia-smi -L 2>/dev/null | wc -l', shell=True, capture_output=True, text=True).stdout.strip() or 0)
sh('apt-get -qq update >/dev/null 2>&1; apt-get -qq install -y libxrender1 libxi6 libxkbcommon0 libsm6 libgl1 libxxf86vm1 libxfixes3 >/dev/null 2>&1 || true')
sh('pip -q install uv; uv venv -q -p 3.11 /kaggle/tmp/bpy; uv pip install -q -p /kaggle/tmp/bpy/bin/python bpy==%s numpy' % CFG['bpy'])
scene = glob.glob('/kaggle/input/**/jake_scene.py', recursive=True)[0]
glb = glob.glob('/kaggle/input/**/' + CFG['glb'], recursive=True)[0]
rep = [f'gpus {ngpu}, setup {time.time() - t0:.0f} s']
for j in CFG['jobs']:
    out = f"/kaggle/working/{j['out']}"; os.makedirs(out, exist_ok=True); t = time.time(); ps = []
    a, b = (int(x) for x in j['range'][1:].split('-')); n = max(1, ngpu)
    for g in range(n):
        env = dict(os.environ, CYCLES_DEVICE='GPU', CUDA_VISIBLE_DEVICES=str(g), ANIM_SET=j['set'], STEP=str(n))
        ps.append(subprocess.Popen(f'/kaggle/tmp/bpy/bin/python {scene} -- {glb} anim {out}/f_ f{a + g}-{b} > /kaggle/working/log_{j["out"]}_{g}.txt 2>&1', shell=True, env=env))
    for p in ps: p.wait()
    fr = sorted(glob.glob(out + '/*.jpg'), key=os.path.getmtime); span = os.path.getmtime(fr[-1]) - os.path.getmtime(fr[0]) if fr else 0
    rep.append(f"{j['set']}: {len(fr)} frames, total {time.time() - t:.0f} s, steady {span / max(1, len(fr) - n):.2f} s per frame (all GPUs together)")
    print(rep[-1], flush=True)
open('/kaggle/working/bench.txt', 'w').write('\n'.join(rep) + '\n')
