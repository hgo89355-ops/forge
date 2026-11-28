"""python3 tools/save_batch.py BATCH_INDEX uuid1 uuid2 ... — record + download one ViewMax batch into audio/liam/<id>.wav"""
import json, sys, subprocess, os
k = int(sys.argv[1]); ids = json.load(open('audio/batches.json'))[k]; uu = sys.argv[2:]
assert len(ids) == len(uu), (len(ids), len(uu))
p = 'audio/liam_urls.json'; U = json.load(open(p)) if os.path.exists(p) else {}
U.update(dict(zip(ids, uu))); json.dump(U, open(p, 'w'), indent=0)
B = 'https://media.everygen.ai/users/O31JXsHQxmjuH1awgzS6zUT8Vya6nDj0/voiceover/'
for i, u in zip(ids, uu):
    r = subprocess.run(['curl', '-sSfL', '--retry', '3', '-o', f'audio/liam/{i}.wav', B + u + '.wav'], capture_output=True, text=True)
    print(i, 'ok' if r.returncode == 0 else r.stderr[:100])
