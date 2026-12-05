"""E-0462 follow-up: four more blind rankings (rank3-rank6, new shuffles) of the same eight faces as sharpblind.py, appended to
raw/sharp/blind-key.json and blind-verdicts.json; then each face's mean place over all six rankings, per question.
  python3 sharprank.py"""
import json, os, random, shutil, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
sys.path.insert(0, '/home/irvan/airaider/4/v5/server/unitart')
import cut
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
src = open('sharpblind.py').read()
ASK_RANK = src.split('ASK_RANK = """')[1].split('"""')[0]
SYSTEM = 'You compare game art crops and answer with JSON only.'
A = 'art/sharp'; B = 'raw/sharp/blind'
key = json.load(open('raw/sharp/blind-key.json')); V = json.load(open('raw/sharp/blind-verdicts.json'))
ids = sorted(key['rank']['rank1'].values())
rng = random.Random(46203); jobs = []
for g in ('rank3', 'rank4', 'rank5', 'rank6'):
    if g in V: continue
    s = ids[:]; rng.shuffle(s); letters = list('CDFHJKNP'); d = f'{B}/{g}'; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    key['rank'][g] = dict(zip(letters, s))
    for L, id_ in zip(letters, s): shutil.copy(f'{A}/face-{id_}.png', f'{d}/{L}.png')
    shutil.copy(f'{A}/face-ref-wolf4.png', f'{d}/R.png')
    jobs.append((g, [f'{d}/{L}.png' for L in letters] + [f'{d}/R.png'], ASK_RANK.format(letters=', '.join(letters))))
def run(job):
    name, paths, ask = job
    txt, _ = cut.haiku([(open(p, 'rb').read(), 'image/png') for p in paths], ask, SYSTEM)
    return name, cut.first_json(txt) or {'raw': txt}
with ThreadPoolExecutor(4) as ex: V.update(dict(ex.map(run, jobs)))
json.dump(key, open('raw/sharp/blind-key.json', 'w'), indent=1); json.dump(V, open('raw/sharp/blind-verdicts.json', 'w'), indent=1)
pl = {i: {f: [] for f in ('sharp', 'lines', 'closer')} for i in ids}
for g, m in key['rank'].items():
    for f in ('sharp', 'lines', 'closer'):
        for p, L in enumerate(V[g].get(f, [])):
            if L in m: pl[m[L]][f].append(p + 1)
    print(g, [m.get(L) for L in V[g].get('sharp', [])])
res = {i: {f: round(float(np.mean(v)), 2) for f, v in d.items()} for i, d in pl.items()}
for i in sorted(res, key=lambda i: res[i]['sharp']): print(i, res[i])
json.dump(res, open('raw/sharp/rank-places.json', 'w'), indent=1)
