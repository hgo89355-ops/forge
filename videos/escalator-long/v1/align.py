"""Per line: caption words (the 'show' text) get times from whisper words inside the line's window.
Output words.js: window.LL_WORDS = [{t, s, e, line, y}] and window.LL_LINES = {id: [start, end]}."""
import json, re
L = json.load(open('lines.json')); T = json.load(open('audio/lines_timing.json')); W = json.load(open('audio/words_whisper.json'))
YEL = set('half upside down otto brandy truss motor gear chain hidden clever two wheels track tracks different flat coffee together floor comb grooves teeth sensor stops brushes yellow handrail 1896 coney ramp slats 75,000 harrods smelling salts seeberger scala elevator first prize 1900 paris wrong london stand walk holborn both 30% rush gaps every monsters moscow 126 740 three hong kong 800 downhill uphill'.split())
out = []
for l in L:
    a, b = T[l['id']]
    ws = [w for w in W if w.get('line') == l['id']]
    show = (l.get('show') or l['say']).split()
    if ws:
        s0, e0 = ws[0]['start'], ws[-1]['end']
    else:
        s0, e0 = a, b
    if len(ws) == len(show):
        times = [(w['start'], w['end']) for w in ws]
    else:   # distribute by length over the spoken span
        tot = sum(len(x) + 2 for x in show); acc = 0; times = []
        for x in show:
            st = s0 + (e0 - s0) * acc / tot; acc += len(x) + 2; times.append((st, s0 + (e0 - s0) * acc / tot))
    for x, (st, en) in zip(show, times):
        key = re.sub(r"[^a-z0-9,]", '', x.lower()).strip(',')
        out.append({'t': x, 's': round(st, 3), 'e': round(en, 3), 'line': l['id'], 'sp': l.get('speaker'), 'y': key in YEL or key.rstrip('s') in YEL})
open('words.js', 'w').write('window.LL_WORDS=' + json.dumps(out) + ';\nwindow.LL_LINES=' + json.dumps(T) + ';\n')
print(len(out), 'caption words; mismatched lines:', [l['id'] for l in L if len([w for w in W if w.get('line') == l['id']]) != len((l.get('show') or l['say']).split())])
