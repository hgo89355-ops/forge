"""Zack-style captions: 1-3 word chunks, big white bold text with a thick black outline,
lower-middle of the frame, a quick pop-in. Writes captions.ass from ../words.js."""
import json, re, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(HERE, 'words.js')).read()
s = s[s.index('['):]
words = json.JSONDecoder().raw_decode(s)[0]
KEY = {'crush', 'three', 'years', 'jake', 'jakes', 'funny', 'first', 'laughing', 'not'}

# split into phrases at punctuation, then into balanced pieces of at most 3 words
phrases, cur = [], []
for w in words:
    cur.append(w)
    if re.search(r'[.,!?]$', w['t']):
        phrases.append(cur); cur = []
if cur:
    phrases.append(cur)
chunks = []
for ph in phrases:
    n = len(ph); k = -(-n // 3)
    sizes = [n // k + (1 if i < n % k else 0) for i in range(k)]
    i = 0
    for z in sizes:
        chunks.append(ph[i:i + z]); i += z

def ts(t):
    t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); sec = t % 60
    return f'{h}:{m:02d}:{sec:05.2f}'

head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Inter Display ExtraBold,70,&H00FFFFFF,&H00FFFFFF,&H50000000,&H78000000,-1,0,0,0,100,100,0,0,1,1.2,3,2,60,60,420,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
out = [head]
for i, c in enumerate(chunks):
    st = c[0]['s']
    en = chunks[i + 1][0]['s'] if i + 1 < len(chunks) else c[-1]['e'] + 0.6
    en = min(en, c[-1]['e'] + 0.6)
    parts = []
    for w in c:
        t = re.sub(r'[,.?]$', '', w['t']).lower()   # Zack: plain lowercase, all white
        parts.append(t)
    pop = ''   # Zack's captions just cut on, no pop
    out.append(f'Dialogue: 0,{ts(st)},{ts(en)},Cap,,0,0,0,,{pop}{" ".join(parts)}\n')
open(os.path.join(HERE, 'captions.ass'), 'w').write(''.join(out))
print(len(chunks), 'chunks')
