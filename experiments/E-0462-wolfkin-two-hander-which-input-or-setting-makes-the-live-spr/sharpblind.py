"""E-0462 follow-up: Haiku blind on the 4x face crops (art/sharp/face-*.png). R = wolf4's face (the in-game art's source sheet).
  pairs: L-n vs K-n and M-n vs K-n (does the template lift the transparent output), M-n vs the cleanest opaque cell's sample n
         (P_old-T_tr-S_tr-B_op-n), each shown twice, X/Y swapped, under random pair ids;
  rank:  the six outputs + one earlier transparent (P_live-T_tr-S_tr-B_tr-1, today's live call) + one opaque (P_old-T_tr-S_tr-B_op-1)
         under shuffled letters, twice with different shuffles.
Note M's template is the in-game art itself, so "closer to R" is not blind to that for M.
  python3 sharpblind.py   -> raw/sharp/blind/ (images), raw/sharp/blind-key.json, raw/sharp/blind-verdicts.json"""
import json, os, random, shutil, sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, '/home/irvan/airaider/4/v5/server/unitart')
import cut
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
rng = random.Random(46202)
A = 'art/sharp'; B = 'raw/sharp/blind'; shutil.rmtree(B, ignore_errors=True); os.makedirs(B)
face = lambda id_: f'{A}/face-{id_}.png'
R = face('ref-wolf4')
SYSTEM = 'You compare game art crops and answer with JSON only.'
ASK_PAIR = """Three images: R, X and Y, each a 4x pixel zoom of a game sprite's face (a wolf-man character) on grey. R is the reference: the crisp finished in-game art.
Compare X with Y. Judge the drawing itself (ignore any small difference in crop position or pose).
Answer with only JSON: {"sharper": "X" or "Y", "lines": "X" or "Y" (which has cleaner, harder lineart), "closer": "X" or "Y" (which is closer to R in sharpness and line quality), "note": "<one short sentence>"}"""
ASK_RANK = """The images are 4x pixel zooms of game sprite faces (the same wolf-man character) on grey, labelled {letters}, then R. R is the reference: the crisp finished in-game art.
Rank the labelled images (not R). Judge the drawing itself (ignore small differences in crop position or pose).
Answer with only JSON: {{"sharp": [letters, sharpest first], "lines": [letters, cleanest and hardest lineart first], "closer": [letters, closest to R in sharpness and line quality first], "note": "<one short sentence>"}}"""
jobs, key = [], {'pairs': {}, 'rank': {}}
pairs = []
for n in (1, 2):
    pairs += [(f'sharp-L-{n}', f'sharp-K-{n}'), (f'sharp-M-{n}', f'sharp-K-{n}'), (f'sharp-M-{n}', f'P_old-T_tr-S_tr-B_op-{n}')]
items = [(a, b, o) for a, b in pairs for o in (0, 1)]
rng.shuffle(items)
for i, (a, b, o) in enumerate(items):
    x, y = (a, b) if o == 0 else (b, a)
    d = f'{B}/q{i:02d}'; os.makedirs(d)
    for L, id_ in (('R', 'ref-wolf4'), ('X', x), ('Y', y)): shutil.copy(face(id_), f'{d}/{L}.png')
    key['pairs'][f'q{i:02d}'] = {'X': x, 'Y': y}
    jobs.append((f'q{i:02d}', [f'{d}/R.png', f'{d}/X.png', f'{d}/Y.png'], ASK_PAIR))
ids = [f'sharp-{t}-{n}' for t in 'KLM' for n in (1, 2)] + ['P_live-T_tr-S_tr-B_tr-1', 'P_old-T_tr-S_tr-B_op-1']
for g in ('rank1', 'rank2'):
    s = ids[:]; rng.shuffle(s); letters = list('CDFHJKNP'); d = f'{B}/{g}'; os.makedirs(d)
    key['rank'][g] = dict(zip(letters, s))
    for L, id_ in zip(letters, s): shutil.copy(face(id_), f'{d}/{L}.png')
    shutil.copy(R, f'{d}/R.png')
    jobs.append((g, [f'{d}/{L}.png' for L in letters] + [f'{d}/R.png'], ASK_RANK.format(letters=', '.join(letters))))
json.dump(key, open('raw/sharp/blind-key.json', 'w'), indent=1)


def run(job):
    name, paths, ask = job
    txt, _ = cut.haiku([(open(p, 'rb').read(), 'image/png') for p in paths], ask, SYSTEM)
    return name, cut.first_json(txt) or {'raw': txt}


with ThreadPoolExecutor(4) as ex: V = dict(ex.map(run, jobs))
json.dump(V, open('raw/sharp/blind-verdicts.json', 'w'), indent=1)
# tally: per pair (a, b) how often a wins each question
tally = {}
for q, k in key['pairs'].items():
    v = V[q]; x, y = k['X'], k['Y']; a, b = sorted([x, y], key=lambda s: not s.startswith('sharp-M') and not s.startswith('sharp-L'))
    t = tally.setdefault(f'{a} vs {b}', {'sharper': 0, 'lines': 0, 'closer': 0, 'n': 0, 'X_picked': 0}); t['n'] += 1
    for f in ('sharper', 'lines', 'closer'): t[f] += (k.get(v.get(f)) == a)
    t['X_picked'] += v.get('sharper') == 'X'
print(json.dumps(tally, indent=1))
for g in ('rank1', 'rank2'):
    v = V[g]; m = key['rank'][g]
    print(g, {f: [m.get(L, L) for L in v.get(f, [])] for f in ('sharp', 'lines', 'closer')}, v.get('note'))
for q in sorted(key['pairs']): print(q, key['pairs'][q], V[q].get('note'))
