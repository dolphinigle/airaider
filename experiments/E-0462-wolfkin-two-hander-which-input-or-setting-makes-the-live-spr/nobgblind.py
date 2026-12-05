"""E-0462 follow-up (no background words): Haiku blind on the 4x face crops in art/nobg/. R = wolf4's face (the in-game source).
  pairs: N-n vs K-n (sharp follow-up control), N-n vs today's earlier live transparent call #n, N-n vs the opaque anchor #n
         (P_old-T_tr-S_tr-B_op-n), each shown twice with X/Y swapped, under shuffled ids;
  rank:  eight faces (N-1, N-2, Nop-1, K-1, K-2, live transparent #1 and #2, opaque anchor #1) six times under new shuffles;
         mean place per face per question.
  python3 nobgblind.py  -> raw/nobg/blind/, raw/nobg/blind-key.json, blind-verdicts.json, rank-places.json"""
import json, os, random, shutil, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
sys.path.insert(0, '/home/irvan/airaider/4/v5/server/unitart')
import cut
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
src = open('sharpblind.py').read()
ASK_PAIR = src.split('ASK_PAIR = """')[1].split('"""')[0]
ASK_RANK = src.split('ASK_RANK = """')[1].split('"""')[0]
SYSTEM = 'You compare game art crops and answer with JSON only.'
rng = random.Random(46204)
A = 'art/nobg'; B = 'raw/nobg/blind'; shutil.rmtree(B, ignore_errors=True); os.makedirs(B)
face = lambda id_: f'{A}/face-{id_}.png'
jobs, key = [], {'pairs': {}, 'rank': {}}
pairs = []
for n in (1, 2):
    pairs += [(f'nobg-N-{n}', f'sharp-K-{n}'), (f'nobg-N-{n}', f'P_live-T_tr-S_tr-B_tr-{n}'), (f'nobg-N-{n}', f'P_old-T_tr-S_tr-B_op-{n}')]
items = [(a, b, o) for a, b in pairs for o in (0, 1)]; rng.shuffle(items)
for i, (a, b, o) in enumerate(items):
    x, y = (a, b) if o == 0 else (b, a)
    d = f'{B}/q{i:02d}'; os.makedirs(d)
    for L, id_ in (('R', 'ref-wolf4'), ('X', x), ('Y', y)): shutil.copy(face(id_), f'{d}/{L}.png')
    key['pairs'][f'q{i:02d}'] = {'X': x, 'Y': y}
    jobs.append((f'q{i:02d}', [f'{d}/R.png', f'{d}/X.png', f'{d}/Y.png'], ASK_PAIR))
ids = ['nobg-N-1', 'nobg-N-2', 'nobg-Nop-1', 'sharp-K-1', 'sharp-K-2', 'P_live-T_tr-S_tr-B_tr-1', 'P_live-T_tr-S_tr-B_tr-2', 'P_old-T_tr-S_tr-B_op-1']
for g in [f'rank{i}' for i in range(1, 7)]:
    s = ids[:]; rng.shuffle(s); letters = list('CDFHJKNP'); d = f'{B}/{g}'; os.makedirs(d)
    key['rank'][g] = dict(zip(letters, s))
    for L, id_ in zip(letters, s): shutil.copy(face(id_), f'{d}/{L}.png')
    shutil.copy(face('ref-wolf4'), f'{d}/R.png')
    jobs.append((g, [f'{d}/{L}.png' for L in letters] + [f'{d}/R.png'], ASK_RANK.format(letters=', '.join(letters))))
json.dump(key, open('raw/nobg/blind-key.json', 'w'), indent=1)


def run(job):
    name, paths, ask = job
    txt, _ = cut.haiku([(open(p, 'rb').read(), 'image/png') for p in paths], ask, SYSTEM)
    return name, cut.first_json(txt) or {'raw': txt}


with ThreadPoolExecutor(4) as ex: V = dict(ex.map(run, jobs))
json.dump(V, open('raw/nobg/blind-verdicts.json', 'w'), indent=1)
tally = {}
for q, k in key['pairs'].items():
    v = V[q]; x, y = k['X'], k['Y']; a = x if x.startswith('nobg-N') else y; b = y if a == x else x
    t = tally.setdefault(f'{a} vs {b}', {'sharper': 0, 'lines': 0, 'closer': 0, 'n': 0, 'X_picked': 0}); t['n'] += 1
    for f in ('sharper', 'lines', 'closer'): t[f] += (k.get(v.get(f)) == a)
    t['X_picked'] += v.get('sharper') == 'X'
print(json.dumps(tally, indent=1))
pl = {i: {f: [] for f in ('sharp', 'lines', 'closer')} for i in ids}
for g, m in key['rank'].items():
    for f in ('sharp', 'lines', 'closer'):
        for p, L in enumerate(V[g].get(f, [])):
            if L in m: pl[m[L]][f].append(p + 1)
    print(g, [m.get(L) for L in V[g].get('sharp', [])], V[g].get('note'))
res = {i: {f: round(float(np.mean(v)), 2) if v else None for f, v in d.items()} for i, d in pl.items()}
for i in sorted(res, key=lambda i: res[i]['sharp'] or 9): print(i, res[i])
json.dump({'tally': tally, 'places': res}, open('raw/nobg/rank-places.json', 'w'), indent=1)
for q in sorted(key['pairs']): print(q, key['pairs'][q], V[q].get('sharper'), V[q].get('note'))
