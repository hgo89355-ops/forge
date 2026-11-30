"""Owner rule 2026-11-30 (docs/OWNER_TASTE.md "Silence"): no pause between words longer than ~0.3 s unless asked for.

Shortens every voice gap longer than --target down to --target by CUTTING the quiet middle of the gap out of the audio files
and SHIFTING every later time (word timings, line timings, clip-spec `v` times, CTA words) back by the same amount, so the
animation (keyed to those timings) stays in sync. Run it before rendering.

usage: python squeeze_gaps.py --words words.js --audio audio/voice.wav [--audio audio/sfx.wav ...]
         [--timing audio/lines_timing.json] [--js-extra words_cta.js] [--spec ../clips/spec.json]
         [--keep 8.76,122.18] [--target 0.32] [--dry]
--keep: gap start times (s, ±0.1) to leave alone (owner-approved beats). Prints every cut.
"""
import argparse, json, re, numpy as np, soundfile as sf

ap = argparse.ArgumentParser()
ap.add_argument('--words', required=True); ap.add_argument('--audio', action='append', required=True)
ap.add_argument('--timing'); ap.add_argument('--js-extra', action='append', default=[]); ap.add_argument('--spec')
ap.add_argument('--keep', default=''); ap.add_argument('--target', type=float, default=0.32); ap.add_argument('--dry', action='store_true')
A = ap.parse_args()
keep = [float(x) for x in A.keep.split(',') if x]

src = open(A.words).read()
W = json.JSONDecoder().raw_decode(src[src.index('LL_WORDS=') + 9:])[0]
v, sr = sf.read(A.audio[0], dtype='float32'); mono = v if v.ndim == 1 else v.mean(1)
F = int(0.01 * sr)
def quiet_span(t0, t1):   # longest run of 10 ms frames with RMS < 0.01 inside [t0, t1]
    a, b = int(t0 * sr), int(t1 * sr); seg = mono[a:b]; k = len(seg) // F
    if k <= 0: return None
    q = np.sqrt((seg[:k * F].reshape(k, F) ** 2).mean(1)) < 0.01
    best, i = None, 0
    while i < k:
        if q[i]:
            j = i
            while j < k and q[j]: j += 1
            if not best or j - i > best[1] - best[0]: best = (i, j)
            i = j
        else: i += 1
    return None if not best else (t0 + best[0] * 0.01, t0 + best[1] * 0.01)

cuts = []
for p, n in zip(W, W[1:]):
    g = n['s'] - p['e']
    if g <= A.target or any(abs(p['e'] - k) < 0.1 for k in keep): continue
    qs = quiet_span(p['e'], n['s'])
    if not qs: continue
    ql = qs[1] - qs[0]; d = min(g - A.target, ql - 0.06)   # never cut sound; leave a hair of the quiet run
    if d < 0.05: continue
    x = qs[0] + (ql - d) / 2
    cuts.append((round(x, 3), round(d, 3), p['t'], n['t']))
print(len(cuts), 'cuts, total', round(sum(c[1] for c in cuts), 2), 's')
for c in cuts: print('  at %.2f  -%.2f s   %s | %s' % c)
if A.dry: raise SystemExit

def shift(t):   # new time for an old time t
    s = t
    for x, d, *_ in cuts:
        if t > x + d: s -= d
        elif t > x: s -= (t - x)
    return round(s, 3)

for path in A.audio:
    a, r = sf.read(path, dtype='float32'); keepm = np.ones(len(a), bool)
    for x, d, *_ in cuts: keepm[int(x * r):int((x + d) * r)] = False
    sf.write(path, a[keepm], r)
def shift_js(text, name):
    k = text.index(f'window.{name}=') + len(name) + 8
    obj, end = json.JSONDecoder().raw_decode(text[k:])
    def walk(o):
        if isinstance(o, list):
            return [walk(x) for x in o] if not all(isinstance(x, (int, float)) for x in o) else [shift(x) for x in o]
        if isinstance(o, dict): return {kk: (shift(vv) if kk in ('s', 'e') and isinstance(vv, (int, float)) else walk(vv)) for kk, vv in o.items()}
        return o
    return text[:k] + json.dumps(walk(obj)) + text[k + end:]
for name in ('LL_WORDS', 'LL_LINES'):
    if f'window.{name}=' in src: src = shift_js(src, name)
open(A.words, 'w').write(src)
for path in A.js_extra:
    t = open(path).read()
    for name in re.findall(r'window\.(\w+)=', t): t = shift_js(t, name)
    open(path, 'w').write(t)
if A.timing:
    T = json.load(open(A.timing)); json.dump({k: [shift(x) for x in vs] for k, vs in T.items()}, open(A.timing, 'w'))
if A.spec:
    sp = json.load(open(A.spec))
    for c in sp.values():
        for s in c.get('segs', []):
            if 'v' in s: s['v'] = [shift(x) for x in s['v']]
    json.dump(sp, open(A.spec, 'w'), indent=1, ensure_ascii=False)
print('applied')
