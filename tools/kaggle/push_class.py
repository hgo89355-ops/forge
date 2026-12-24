"""Send the crush-Short classroom to Kaggle's free GPUs.  KAGGLE_USERNAME=name python3 push_class.py <blends dir> <shot:WxHxSAMPLES:a-b:outname> ...
Add --code-only to skip re-uploading the characters. Then: kg.py kernels status name/forge-class-render ; kg.py kernels output name/forge-class-render -p DIR"""
import os, sys, json, shutil, subprocess, tempfile, time, glob
H = os.path.dirname(os.path.abspath(__file__)); KG = [sys.executable, H + '/kg.py']; U = os.environ['KAGGLE_USERNAME']
av = [a for a in sys.argv[1:] if a != '--code-only']; code_only = '--code-only' in sys.argv
blends, jobs = av[0], [dict(zip(('shot', 'set', 'range', 'out'), x.split(':'))) for x in av[1:]]
def dataset(slug, files):
    ds = f'{U}/{slug}'; d = tempfile.mkdtemp(); [shutil.copy(f, d) for f in files]
    json.dump({'title': slug.replace('-', ' '), 'id': ds, 'licenses': [{'name': 'other'}]}, open(d + '/dataset-metadata.json', 'w'))
    new = subprocess.run(KG + ['datasets', 'status', ds], capture_output=True).returncode != 0
    subprocess.run(KG + (['datasets', 'create', '-p', d] if new else ['datasets', 'version', '-p', d, '-m', 'update']), check=True); shutil.rmtree(d)
    for _ in range(40):
        if 'ready' in subprocess.run(KG + ['datasets', 'status', ds], capture_output=True, text=True).stdout: return ds
        time.sleep(4)
    sys.exit(ds + ' never became ready')
A, B = f'{U}/forge-class-cast', f'{U}/forge-class-code'
if not code_only: dataset('forge-class-cast', sorted(glob.glob(blends + '/*.blend')))
dataset('forge-class-code', [H + '/../../videos/crush-short/v5/scene.py'])
NB = f'{U}/forge-class-render'; n = tempfile.mkdtemp(); cfg = dict(jobs=jobs, bpy='5.0.1')
open(n + '/render_class.py', 'w').write(open(H + '/render_class.py').read().replace('__CFG__', json.dumps(cfg)))
json.dump({'id': NB, 'title': 'forge class render', 'code_file': 'render_class.py', 'language': 'python', 'kernel_type': 'script', 'is_private': True,
           'enable_gpu': True, 'enable_internet': True, 'machine_shape': 'NvidiaTeslaT4', 'dataset_sources': [A, B]}, open(n + '/kernel-metadata.json', 'w'))
subprocess.run(KG + ['kernels', 'push', '-p', n], check=True)
