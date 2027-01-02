"""All times come from the words file, so a new voice re-times the picture, captions and sounds.  WORDS=path VOICE=path to use other files"""
import json, os, re, subprocess
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, '../audio')
WORDS_FILE = os.environ.get('WORDS', os.path.join(A, 'words_v6.json')); VOICE = os.environ.get('VOICE', os.path.join(A, 'alex_v6.mp3'))
W = [(w, float(a), float(b)) for w, a, b in json.load(open(WORDS_FILE))]; norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
# name = word(s) to find, in spoken order; '|' = or, 'a+b' = b right after a (gives a's time)
MARKS = '''B1=you killed=killed again=again
that=that+one three=three this1=this+one sev=almost surv=survives why=why
B2=start copper=two+copper wires=wires phone=your+phone charges=charges photos=photos stuck=stuck inside=inside
B3=so thin=two+thin wires3=wires move=photos+move but3=but long=long video=video bar=the+bar barely=barely moves=moves
B4=so data=data faster=faster and4=and head=headphones cut=cut out=out those=those scream=screaming noise=noise
B5=so twist=twist wrap=wrap foil=foil music=and+the back=back
B6=now giant=giant power=power glow0=the+wires glow=glow plastic=the+plastic melts=melts smoke=smoke
B7=so hide=hide chip=chip plug7=plug tells=it+tells charger=charger my=my limit=limit
B8=but yank=yank and8=and+the snap=snap inside8=inside
B9=so rubber=rubber neck=neck jacket=jacket could=could knot=knot
B10=now yank10=yank still=still alive=alive but10=but cheap=cheap one10=one'''
T = {}; j = 0; miss = []
for m in MARKS.split():
    n, k = m.split('='); hit = None
    for i in range(j, len(W)):
        if any(all(i+q < len(W) and norm(W[i+q][0]) == x for q, x in enumerate(alt.split('+'))) for alt in k.split('|')): hit = i; break
    if hit is None or hit - j > 14: miss.append(n); T[n] = None
    else: T[n] = W[hit][1]; j = hit+1
names = list(T)
for i, n in enumerate(names):      # a missing word: halfway between its neighbours
    if T[n] is None: a = T[names[i-1]] if i else 0; b = next((T[x] for x in names[i+1:] if T[x] is not None), W[-1][2]); T[n] = (a+b)/2
if miss: print('WARNING, words not found (time guessed):', miss, flush=True)
END = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', VOICE])); FPS = int(os.environ.get('FPS', 24)); N = int(END*FPS); END = N/FPS; T['B1'] = 0
T['knot0'] = T['could']-.17; T['alive0'] = T['B10']+.17      # the knot picture stays a little longer than its words
if __name__ == '__main__': print(END, T)
