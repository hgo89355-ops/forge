"""Build a stand-alone clip of the long lock video (v2, 2026-11-29).

Usage: python3 build.py heist|unpickable
Reads spec.json + the long's word timings (../v3/words.js) + new lines (audio/new/<id>.wav + audio/new_words.json)
and writes:
  data/<name>.js   window.CLIP_DATA = {segs, words, dur}  (read by clip.js: what to draw at each clip time + captions)
  audio/<name>.wav voice + SFX for the clip, mixed like the long (voice 1.0, SFX 0.38, loudnorm -14) + 1.6 s card tail

A segment is either
  {"lines": ["h1", "h10"]}                       a run of the long video (picture + voice + SFX), first..last line id
  {"lines": ["h11", "h11"], "upto": "1671."}     same, but stop after that word
  {"new": "c1", "shot": ["y4", "y4b"]}           a new voice line, played over the picture of those long-video lines
                                                  (stretched to the line's length; no SFX under it)
"""
import json, re, sys, subprocess, numpy as np, soundfile as sf

HERE = __file__.rsplit('/', 1)[0] or '.'
name = sys.argv[1]
spec = json.load(open(f'{HERE}/spec.json'))[name]
_src = open(f'{HERE}/../v3/words.js').read(); W = json.JSONDecoder().raw_decode(_src[_src.index('LL_WORDS=') + 9:])[0]
NEWW = json.load(open(f'{HERE}/audio/new_words.json'))
SR = 48000
PRE, POST = 0.08, 0.06      # keep a hair of air around each run's first/last word
GAP_IN, GAP_OUT = 0.22, 0.28  # owner 2026-11-30 Silence rule: no gap over ~0.3 s


def load(p):
    a, sr = sf.read(p, dtype='float32')
    if a.ndim > 1: a = a.mean(1)
    if sr != SR:
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
        a = np.frombuffer(raw, np.float32).copy()
    return a


voice, sfx = load(f'{HERE}/../v3/audio/voice.wav'), load(f'{HERE}/../v3/audio/sfx.wav')
order = []
for w in W:
    if w['line'] not in order: order.append(w['line'])


def run_words(a, b, upto=None):
    ids = order[order.index(a): order.index(b) + 1]
    ws = [w for w in W if w['line'] in ids]
    if upto:
        k = next(i for i, w in enumerate(ws) if w['t'] == upto)
        ws = ws[:k + 1]
    return ws


segs, words, vo, fx = [], [], [], []
t = 0.0
for i, sg in enumerate(spec['segs']):
    gap = sg.get('gap', spec.get('gap_out', GAP_OUT))
    if 'lines' in sg:
        ws = run_words(*sg['lines'], upto=sg.get('upto'))
        if 'words' in sg:   # measured word times (the long's word list is off for this line)
            ws = [{'t': w[0], 's': w[1], 'e': w[2], 'y': len(w) > 3, 'line': sg['lines'][0]} for w in sg['words']]
        if 'from' in sg: ws = ws[next(i for i, w in enumerate(ws) if w['t'] == sg['from']):]   # start at this word
        if 'from' in sg: ws = [dict(ws[0], t=ws[0]['t'][:1].upper() + ws[0]['t'][1:])] + ws[1:]   # new sentence → capital
        SQ = spec.get('squeeze')   # owner 2026-12-07: no stops — pauses inside a run fast-forward (picture keeps moving)
        groups = [[ws[0]]]
        for w in ws[1:]:
            if SQ and w['s'] - groups[-1][-1]['e'] > SQ['max_gap']: groups.append([w])
            else: groups[-1].append(w)
        for gi, gw in enumerate(groups):
            v0 = gw[0]['s'] - PRE
            v1 = sg.get('end', gw[-1]['e'] + POST) if gi == len(groups) - 1 else gw[-1]['e'] + POST
            d = v1 - v0; a0, a1 = int(v0 * SR), int(v1 * SR)
            vseg, fseg = voice[a0:a1].copy(), sfx[a0:a1].copy()
            for w in gw: words.append({'t': w['t'], 's': round(w['s'] - v0 + t, 3), 'e': round(w['e'] - v0 + t, 3), 'y': w['y'], 'line': w['line']})
            if gi == len(groups) - 1: break
            n = int(0.02 * SR)
            for x in (vseg, fseg):
                if len(x) > 2 * n: x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
            segs.append({'v0': round(v0, 3), 'v1': round(v1, 3), 'd': round(d, 3), 'vd': round(d, 3)})
            vo.append(vseg); fx.append(fseg); t += d
            # the pause: picture fast-forwards from v1 to the next run's start in T seconds; SFX = the loudest T-window of it
            p0, p1 = v1, groups[gi + 1][0]['s'] - PRE
            T = SQ['long_to'] if p1 - p0 > SQ['long'] else SQ['to']
            span = sfx[int(p0 * SR):int(p1 * SR)]; L = int(T * SR)
            if len(span) > L:
                e = np.convolve(np.abs(span), np.ones(L), 'valid'); k = int(np.argmax(e)); fs_ = span[k:k + L].copy()
            else: fs_ = np.zeros(L, np.float32)
            if len(fs_) > 2 * n: fs_[:n] *= np.linspace(0, 1, n); fs_[-n:] *= np.linspace(1, 0, n)
            segs.append({'v0': round(p0, 3), 'v1': round(p1, 3), 'd': round(T, 3), 'vd': round(T, 3)})
            vo.append(np.zeros(L, np.float32)); fx.append(fs_); t += T
    else:
        if 'v' in sg: v0, v1 = sg['v']
        else:
            ws = run_words(*sg['shot']); v0, v1 = ws[0]['s'] - PRE, ws[-1]['e'] + POST
        vseg = load(f"{HERE}/audio/new/{sg['new']}.wav")
        d = len(vseg) / SR
        fseg = np.zeros_like(vseg)
        for w in NEWW[sg['new']]: words.append({'t': w[0], 's': round(w[1] + t, 3), 'e': round(w[2] + t, 3), 'y': w[0].strip('?.,!').lower() in sg.get('yellow', []), 'line': sg['new']})
    # short fades so cuts never click
    n = int(0.02 * SR)
    for x in (vseg, fseg):
        if len(x) > 2 * n: x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    last = i == len(spec['segs']) - 1
    g = 0.0 if last else gap
    segs.append({'v0': round(v0, 3), 'v1': round(v1, 3), 'd': round(d + g, 3), 'vd': round(d, 3), **({'xf': sg['xf']} if 'xf' in sg and len(groups if 'lines' in sg else [0]) == 1 else {})})
    vo += [vseg, np.zeros(int(g * SR), np.float32)]; fx += [fseg, np.zeros(int(g * SR), np.float32)]
    t += d + g

for i in range(len(words) - 1):   # "Sixteen seventy-one." → "1671."
    if words[i]['t'] == 'Sixteen' and words[i + 1]['t'].startswith('seventy-one'):
        words[i]['t'] = '1671.'; words[i]['e'] = words[i + 1]['e']; words[i + 1]['t'] = None
words = [w for w in words if w['t']]
for w in words:
    if w['t'].lower().startswith('sixty'): w['t'] = '60' + w['t'][5:]
dur = round(t, 3)
tail = np.zeros(int(0.3 * SR), np.float32)   # owner 2026-11-30: end ≤ 0.3–0.4 s after the last word
V, F = np.concatenate(vo + [tail]), np.concatenate(fx + [tail])
sf.write('/tmp/claude-0/clip_v.wav', V, SR); sf.write('/tmp/claude-0/clip_f.wav', F, SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/claude-0/clip_v.wav', '-i', '/tmp/claude-0/clip_f.wav', '-filter_complex',
                '[0:a]volume=1.0[v];[1:a]volume=0.38[s];[v][s]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]',
                '-map', '[a]', '-ar', str(SR), f'{HERE}/audio/{name}.wav'], check=True)
import os
os.makedirs(f'{HERE}/data', exist_ok=True)
open(f'{HERE}/data/{name}.js', 'w').write('window.CLIP_DATA=' + json.dumps({'segs': segs, 'words': words, 'dur': dur, 'noCard': bool(spec.get('no_card'))}) + ';\n')
print(name, 'clip', dur, 's +0.4 s tail =', round(dur + 0.4, 2), 's;', len(segs), 'segments')
