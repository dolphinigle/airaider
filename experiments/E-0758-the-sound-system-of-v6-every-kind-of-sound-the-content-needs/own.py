"""Which sound of the closed list do we own already? By NAME only, nothing listened to: Opus matches our 292 game clips and the 3,564 library files.  python3 -B own.py -> raw/own.json"""
import sys, json, re, pathlib, glob, concurrent.futures as cf; sys.argv = ['x', 'count']
import importlib; p = importlib.import_module('pass'); import hunt; H = p.w.H; clips = [c for c in json.load(open(glob.glob(H + '/../E-0757-*/raw/clips.json')[0]))]
files = sorted({f[0].split('/')[-1] for f in hunt.F}); ALL = set(files) | {'game:' + c for c in clips}; S = [('effect', y) for v in p.SOUND.values() for y in v] + [('ambience', y) for v in p.AMB.values() for y in v]
def job(N):
    a, u = p.r.call('''A painted fantasy game needs the sounds under WANTED. We own the recordings under FILES (names only; "game:" are the game's own, made earlier). For each wanted sound name up to three files that by their name really are that sound (an effect: a short single act; ambience: something that can run on). Be strict: a file that is only a cousin does not count. If none is that sound, say how to get it: "find" (an ordinary real sound that any free library has) or "make" (unreal, or so special that it has to be built from others).
Answer with only one JSON list, one object for every wanted sound: {"sound": "<exactly>", "pool": "effect|ambience", "files": ["<exact file name>"], "else": "find|make, or empty when files are named"}

FILES
''' + '\n'.join(['game:' + c for c in clips] + files) + '\n\nWANTED\n' + '\n'.join(f'{a}: {b}' for a, b in N), 'low'); return a, u
O = {}; usd = 0; ch = [S[i:i + 65] for i in range(0, len(S), 65)]
with cf.ThreadPoolExecutor(5) as X:
    for a, u in X.map(job, ch):
        usd += u
        for x in a: f = [y for y in x['files'] if y in ALL]; O[x['pool'] + '/' + x['sound']] = {'files': f, 'else': '' if f else x['else'] or 'find'}
json.dump(O, open(H + '/raw/own.json', 'w'), indent=0, ensure_ascii=False); import collections
print(round(usd, 2), len(O), 'missing', [s for s in S if '/'.join(s) not in O]); print(collections.Counter((k.split('/')[0], 'have' if v['files'] else v['else']) for k, v in O.items()))
for w in ('find', 'make'): print(w, '; '.join(k.split('/', 1)[1] for k, v in O.items() if v['else'] == w))
import random; random.seed(2); [print(k, v['files']) for k, v in random.sample([z for z in O.items() if z[1]['files']], 25)]
