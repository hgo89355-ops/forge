"""Caption words per line: each 'show' word gets its time from the matching whisper word inside the line (difflib match on
normalised text); words with no match are placed between their matched neighbours (never spread evenly over the whole
line: that caused the lock video's h11 caption bug). Output words.js: window.LL_WORDS = [{t, s, e, line, y}] and
window.LL_LINES = {id: [start, end]}."""
import json, re, difflib
L = json.load(open('lines.json')); T = json.load(open('audio/lines_timing.json')); W = json.load(open('audio/words_whisper.json'))
YEL = set('pyramids wings jumped thousand 1010 eilmer legs egypt weeks crash otto lilienthal 2,000 1896 stall fifteen died langley fifty 50,000 river twice million nine bicycle ohio wright control twist wrong tunnel 200 1903 twelve seconds 120 jumbo down up lift car pressure tilt peels collapses stall four 400 tons moon sixty-five armrest'.split())
norm = lambda x: re.sub(r'[^a-z0-9]', '', x.lower())
out, bad = [], []
for l in L:
    a, b = T[l['id']]; ws = [w for w in W if w.get('line') == l['id']]; show = l['show'].split()
    sm = difflib.SequenceMatcher(a=[norm(x) for x in show], b=[norm(w['text']) for w in ws], autojunk=False)
    tm = [None] * len(show)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size): tm[blk.a + k] = (ws[blk.b + k]['start'], ws[blk.b + k]['end'])
    if None in tm: bad.append(l['id'])
    for i in range(len(show)):            # fill gaps from neighbours
        if tm[i] is None:
            prev = next((tm[j][1] for j in range(i - 1, -1, -1) if tm[j]), a)
            j2 = next((j for j in range(i + 1, len(show)) if tm[j]), None); nxt = tm[j2][0] if j2 is not None else b
            n = (j2 if j2 is not None else len(show)) - i; step = (nxt - prev) / (n + 0)
            for k in range(n): tm[i + k] = (prev + step * k, prev + step * (k + 1))
    for x, (st, en) in zip(show, tm):
        out.append({'t': x, 's': round(st, 3), 'e': round(en, 3), 'line': l['id'], 'sp': None, 'y': norm(x) in {norm(y) for y in YEL}})
open('words.js', 'w').write('window.LL_WORDS=' + json.dumps(out) + ';\nwindow.LL_LINES=' + json.dumps(T) + ';\n')
print(len(out), 'caption words; lines with words filled from neighbours:', bad)
