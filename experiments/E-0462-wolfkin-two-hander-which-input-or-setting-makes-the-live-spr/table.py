"""E-0462: measure every sheet (measure.py; cut figures in raw/cut/<id>/), the references, and the factorial's main effects.
  python3 table.py   -> measures.json, table.md"""
import glob, json, os, itertools
import numpy as np
from measure import run_sheet, run_webp
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
E213 = '/home/irvan/airaider-data/experiments/E-0213-unit-art-full-set-poses-for-all-540-e-0208-rows-variety-pass/raw/'
GEN = '/home/irvan/airaider/1/v5/public/img/gen/'
cost = {}
for l in open('cost.jsonl'):
    j = json.loads(l); cost[f"{j['cell']}-{j['n']}"] = j['usd']
old = json.load(open('measures.json')) if os.path.exists('measures.json') else {}
M = {}
def get(id_, fn, *a):
    M[id_] = old[id_] if id_ in old else fn(*a)
for d in sorted(glob.glob('raw/P_*-[0-9]')):
    id_ = os.path.basename(d)
    if os.path.exists(f'{d}/sheet.png'): get(id_, run_sheet, f'{d}/sheet.png', f'raw/cut/{id_}')
for r in ['wolf4', 'wolf1', 'wolf2', 'wolf3', 'full']:
    get(f'ref-{r}', run_sheet, f'{E213}{r}/wolfkin-man__two-handed-heavy-sheet.png', f'raw/cut/ref-{r}')
get('ref-ingame', run_webp, '/home/irvan/airaider/1/v5/public/img/units/wolfkin-man/two-handed-heavy', 'raw/cut/ref-ingame')
get('ref-live-m1', run_sheet, f'{GEN}m1-mxa8nxg9/sheet.png', 'raw/cut/ref-live-m1')
json.dump(M, open('measures.json', 'w'), indent=1)

F = ['idle', 'hurt', 'attack']
hs = lambda m: float(np.mean([m[k]['headSharp'] for k in F]))      # head sharpness, the mean of the three frames
he = lambda m: float(np.mean([m[k]['hardEdge'] for k in F]))
cells = {}
for id_, m in M.items():
    if id_.startswith('P_'):
        cells.setdefault(id_.rsplit('-', 1)[0], []).append(m)
lines = ['| cell | n | idle head | hurt head | attack head | mean head sharp | hard edge (mean) |', '|---|---|---|---|---|---|---|']
for c in sorted(cells, key=lambda c: -np.mean([hs(m) for m in cells[c]])):
    ms = cells[c]
    f = lambda k: '/'.join(str(round(m[k]['headSharp'])) for m in ms)
    lines.append(f"| {c} | {len(ms)} | {f('idle')} | {f('hurt')} | {f('attack')} | {np.mean([hs(m) for m in ms]):.0f} | {np.mean([he(m) for m in ms]):.3f} |")
lines += ['', '| reference | idle head | hurt head | attack head | mean head sharp | hard edge |', '|---|---|---|---|---|---|']
for id_ in ['ref-wolf4', 'ref-wolf1', 'ref-wolf2', 'ref-wolf3', 'ref-full', 'ref-ingame', 'ref-live-m1']:
    m = M[id_]; lines.append(f"| {id_} | {m['idle']['headSharp']:.0f} | {m['hurt']['headSharp']:.0f} | {m['attack']['headSharp']:.0f} | {hs(m):.0f} | {he(m):.3f} |")
# main effects: every output (samples pooled), each factor's mean with level a vs level b
recs = []
for c, ms in cells.items():
    lv = dict(x.split('_') for x in c.split('-'))
    for m in ms: recs.append((lv, hs(m), he(m)))
LV = {'P': ('old', 'live'), 'T': ('mag', 'tr'), 'S': ('mag', 'tr'), 'B': ('tr', 'op')}
lines += ['', '| factor | level | mean head sharp | hard edge | level | mean head sharp | hard edge | ratio |', '|---|---|---|---|---|---|---|---|']
eff = {}
for k, (a, b) in LV.items():
    A = [r for r in recs if r[0][k] == a]; Bv = [r for r in recs if r[0][k] == b]
    ma, mb = np.mean([r[1] for r in A]), np.mean([r[1] for r in Bv])
    eff[k] = (a, ma, b, mb)
    lines.append(f"| {k} | {a} | {ma:.0f} | {np.mean([r[2] for r in A]):.3f} | {b} | {mb:.0f} | {np.mean([r[2] for r in Bv]):.3f} | {mb / ma:.2f} |")
# two-way interactions on log head sharpness (a 2x2 contrast: (ab - aB) - (Ab - AB))
lines += ['', '| interaction | log-sharp contrast (0 = none) |', '|---|---|']
lg = lambda sel: np.mean([np.log(r[1]) for r in recs if all(r[0][k] == v for k, v in sel.items())])
inter = []
for k1, k2 in itertools.combinations('PTSB', 2):
    (a1, b1), (a2, b2) = LV[k1], LV[k2]
    x = (lg({k1: b1, k2: b2}) - lg({k1: a1, k2: b2})) - (lg({k1: b1, k2: a2}) - lg({k1: a1, k2: a2}))
    inter.append((abs(x), k1 + 'x' + k2, x))
for _, n, x in sorted(inter, reverse=True): lines.append(f'| {n} | {x:+.3f} |')
# B within each slice
lines += ['', '| slice (P, T, S) | B tr | B op | op / tr |', '|---|---|---|---|']
for P, T, S in itertools.product(('old', 'live'), ('mag', 'tr'), ('mag', 'tr')):
    t = np.mean([hs(m) for m in cells[f'P_{P}-T_{T}-S_{S}-B_tr']]); o = np.mean([hs(m) for m in cells[f'P_{P}-T_{T}-S_{S}-B_op']])
    lines.append(f'| P_{P} T_{T} S_{S} | {t:.0f} | {o:.0f} | {o / t:.2f} |')
open('table.md', 'w').write('\n'.join(lines) + '\n')
print('\n'.join(lines))
