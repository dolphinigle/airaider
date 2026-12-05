"""E-0462 follow-up (models2): Haiku blind on the 4x face crops in art/models2/ (sharpblind.py's questions, unchanged; R = wolf4's face),
plus a blind style read on the 1:1 strips.
  pairs: each new sheet (F25-n, S26-n, F26-n; n = 1, 2) vs today's sunburst live transparent call #n, and vs the subscription sub-n;
         each pair shown twice with X/Y swapped, all in shuffled order (24 calls);
  rank:  eight faces (the six new, live transparent #1, sub-1) six times under new shuffles; mean place per face;
  style: per new sheet, R = wolf4's strip, X and Y = the live transparent call #n's strip and the new strip in random order: an open
         question for any obvious style difference (painterly, photoreal, chibi, line weight, colour, proportions) (6 calls).
  python3 models2blind.py  -> raw/models2/blind/, raw/models2/blind-key.json, blind-verdicts.json, rank-places.json"""
import json, os, random, shutil, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
sys.path.insert(0, '/home/irvan/airaider/4/v5/server/unitart')
import cut
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
src = open('sharpblind.py').read()
ASK_PAIR = src.split('ASK_PAIR = """')[1].split('"""')[0]
ASK_RANK = src.split('ASK_RANK = """')[1].split('"""')[0]
ASK_STYLE = """Three images: R, X and Y, each a strip of three frames (idle, hurt, attack) of the same game sprite character (a wolf-man with a two-handed sword) on grey, at 1:1. R is the reference: the finished in-game art.
Compare the art style of X and Y with R and with each other: rendering (flat cel shading or painterly or photoreal), line weight and colour, proportions (realistic or chibi, head size), colour palette, level of detail. Name only differences that are obvious.
Answer with only JSON: {"X_style": "<one short sentence>", "Y_style": "<one short sentence>", "closer_style": "X" or "Y" (whose style is closer to R), "obvious_difference": "<one short sentence: the most obvious style difference between X and Y, or 'none'>"}"""
SYSTEM = 'You compare game art crops and answer with JSON only.'
rng = random.Random(46207)
A = 'art/models2'; B = 'raw/models2/blind'; shutil.rmtree(B, ignore_errors=True); os.makedirs(B)
face = lambda id_: f'{A}/face-{id_}.png'
strip = lambda id_: f'{A}/strip-{id_}.png'
LIVE = 'P_live-T_tr-S_tr-B_tr-{}'; SUB = 'model-sub-{}'
NEW = [f'models2-{v}-{n}' for v in ('F25', 'S26', 'F26') for n in (1, 2)]
pairs = [(f, LIVE.format(f[-1])) for f in NEW] + [(f, SUB.format(f[-1])) for f in NEW]
jobs, key = [], {'pairs': {}, 'rank': {}, 'style': {}}
items = [(a, b, o) for a, b in pairs for o in (0, 1)]; rng.shuffle(items)
for i, (a, b, o) in enumerate(items):
    x, y = (a, b) if o == 0 else (b, a)
    d = f'{B}/q{i:02d}'; os.makedirs(d)
    for L, id_ in (('R', 'ref-wolf4'), ('X', x), ('Y', y)): shutil.copy(face(id_), f'{d}/{L}.png')
    key['pairs'][f'q{i:02d}'] = {'X': x, 'Y': y, 'first': a}
    jobs.append((f'q{i:02d}', [f'{d}/R.png', f'{d}/X.png', f'{d}/Y.png'], ASK_PAIR))
ids = NEW + [LIVE.format(1), SUB.format(1)]
for g in [f'rank{i}' for i in range(1, 7)]:
    s = ids[:]; rng.shuffle(s); letters = list('CDFHJKNP'); d = f'{B}/{g}'; os.makedirs(d)
    key['rank'][g] = dict(zip(letters, s))
    for L, id_ in zip(letters, s): shutil.copy(face(id_), f'{d}/{L}.png')
    shutil.copy(face('ref-wolf4'), f'{d}/R.png')
    jobs.append((g, [f'{d}/{L}.png' for L in letters] + [f'{d}/R.png'], ASK_RANK.format(letters=', '.join(letters))))
for i, f in enumerate(NEW):
    a, b = f, LIVE.format(f[-1]); x, y = (a, b) if rng.random() < 0.5 else (b, a)
    d = f'{B}/s{i}'; os.makedirs(d)
    for L, id_ in (('R', 'ref-wolf4'), ('X', x), ('Y', y)): shutil.copy(strip(id_), f'{d}/{L}.png')
    key['style'][f's{i}'] = {'X': x, 'Y': y, 'new': a}
    jobs.append((f's{i}', [f'{d}/R.png', f'{d}/X.png', f'{d}/Y.png'], ASK_STYLE))
json.dump(key, open('raw/models2/blind-key.json', 'w'), indent=1)


def run(job):
    name, paths, ask = job
    for _ in range(2):
        try:
            txt, _ = cut.haiku([(open(p, 'rb').read(), 'image/png') for p in paths], ask, SYSTEM)
            j = cut.first_json(txt)
            if j: return name, j
        except Exception as e: txt = f'error: {e}'
    return name, {'raw': txt}


with ThreadPoolExecutor(4) as ex: V = dict(ex.map(run, jobs))
json.dump(V, open('raw/models2/blind-verdicts.json', 'w'), indent=1)
tally = {}
for q, k in key['pairs'].items():
    v = V[q]; x, y = k['X'], k['Y']; a = k['first']; b = y if a == x else x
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
style = {}
for s, k in key['style'].items():
    v = V[s]; inv = {k['X']: 'X', k['Y']: 'Y'}; nl = inv[k['new']]; ol = 'Y' if nl == 'X' else 'X'
    style[k['new']] = {'new_style': v.get(f'{nl}_style'), 'live_style': v.get(f'{ol}_style'), 'new_closer_to_R': v.get('closer_style') == nl,
                       'obvious_difference': v.get('obvious_difference'), 'new_was': nl}
    print(k['new'], json.dumps(style[k['new']]))
json.dump({'tally': tally, 'places': res, 'style': style}, open('raw/models2/rank-places.json', 'w'), indent=1)
for q in sorted(key['pairs']): print(q, key['pairs'][q], V[q].get('sharper'), V[q].get('note'))
