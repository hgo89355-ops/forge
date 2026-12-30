"""All times come from the words file, so a new voice re-times the picture, captions and sounds.  WORDS=path to use another file"""
import json, os, re, subprocess
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, '../audio')
WORDS_FILE = os.environ.get('WORDS', os.path.join(A, 'words_v3.json')); VOICE = os.environ.get('VOICE', os.path.join(A, 'everygen_v3.mp3'))
W = [(w, float(a), float(b)) for w, a, b in json.load(open(WORDS_FILE))]; norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
# name = word(s) to find, in spoken order; '|' = or (line 7 may be re-recorded), 'a+b' = b right after a (gives a's time)
MARKS = '''L1=your fits=fits doesnt=doesn't works=works L2=and+the inside=inside snap=plug L3=your+phone's two=two leave=leave ten=ten minutes=minutes
L4=the+cheap copper=two+copper wires=wires charges=charges bit=bit cant=can't one=one photo=photo L4b=so+you thin=thin data=data L5=photos drip1=one drip2=drip drip3=time
L5b=so+you faster=faster headph=headphones cutting=cutting out=out L5c=fast+wires radio=radio noise=noise L6=so+you wrap=wrap foil=foil music=music's back=back
L7=but+get get7=this phone7=phone wont=won't|charges slow=slowly|speed L7b=the+charger's enough=enough holding=holding L7c=because tell=tell take7=take L8=so+you hide=hide chip=chip plug8=plug says=says ican=i take8=take
L8b=and+the floods=floods L9=you're door=door L9b=so+never trust=trust plug9=plug because=because'''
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
END = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', VOICE])); FPS = 24; N = int(END*FPS)
END = N/FPS; T['L1'] = 0
if __name__ == '__main__': print(END, T)
