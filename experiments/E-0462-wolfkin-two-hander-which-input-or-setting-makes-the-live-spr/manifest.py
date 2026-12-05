"""E-0462: art/manifest.json for the artifact: one record per output and reference (measures.json, raw/headreads.jsonl, cost.jsonl).
headSharp, hardEdge: the mean of the idle, hurt and attack head bands at the sheet's own resolution (measure.py); frames: per frame.
headRatio: Haiku's ruler read of the idle (headread.py; chin - skull over feet - skull; 3.5 heads ~ 0.29); a read past 0.45 is dropped."""
import json, os, itertools
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
M = json.load(open('measures.json'))
HR = {}
for l in open('raw/headreads.jsonl'):
    j = json.loads(l); r = j['head_ratio']
    HR[j['file'].split('/')[2]] = r if r is not None and r <= 0.45 else None
cost = {}
for l in open('cost.jsonl'):
    j = json.loads(l); cost[f"{j['cell']}-{j['n']}"] = j['usd']
F = ('idle', 'hurt', 'attack')
NAME = {'P': {'old': 'old prompt', 'live': 'live prompt'}, 'T': {'mag': 'magenta template', 'tr': 't-v76 transparent template'},
        'S': {'mag': 'magenta splash', 'tr': 'keyed transparent splash'}, 'B': {'tr': 'transparent output', 'op': 'opaque output'}}
def rec(id_, label, factors=None, sample=None, note=None):
    m = M[id_]
    r = {'id': id_, 'label': label, 'factors': factors, 'sample': sample, 'face': f'face-{id_}.png', 'strip': f'strip-{id_}.png',
         'headSharp': round(float(np.mean([m[k]['headSharp'] for k in F]))), 'hardEdge': round(float(np.mean([m[k]['hardEdge'] for k in F])), 3),
         'headRatio': HR.get(id_), 'cost': cost.get(id_, 0), 'frames': {k: {'headSharp': round(m[k]['headSharp']), 'hardEdge': m[k]['hardEdge'], 'figSharp': round(m[k]['figSharp'])} for k in F}}
    if note: r['note'] = note
    return r
out = [
    rec('ref-ingame', 'In game now: the shared wolfkin-man two-handed-heavy webps', note='cut from E-0213 run wolf4 (quality HIGH); the cut enlarges the figure 1.63x, so its sharpness numbers are lower by resampling and not comparable to the sheets'),
    rec('ref-wolf4', 'Old sheet: E-0213 run wolf4, the in-game source', note='quality HIGH (1510 output tokens), old prompt, magenta template and splash, transparent requested but returned opaque RGB on magenta (2026-11-14)'),
    rec('ref-wolf1', 'Old sheet: E-0213 run wolf1, quality medium', note='the same recipe at medium, an earlier pose text; returned opaque RGB (2026-11-14)'),
    rec('ref-wolf2', 'Old sheet: E-0213 run wolf2, quality medium', note='as wolf1'),
    rec('ref-wolf3', 'Old sheet: E-0213 run wolf3, quality medium', note='as wolf1, its own splash'),
    rec('ref-full', 'Old sheet: E-0213 run full (Batch API), quality medium', note='the first full set; returned opaque RGB'),
    rec('ref-live-m1', 'Live run m1-mxa8nxg9 (another wolfkin greatsworder, today\'s pipeline)', note='a different character; today\'s sprites call (transparent output)'),
]
for B in ('tr', 'op'):
    for P, T, S in itertools.product(('old', 'live'), ('mag', 'tr'), ('mag', 'tr')):
        for n in (1, 2, 3):
            id_ = f'P_{P}-T_{T}-S_{S}-B_{B}-{n}'
            if id_ in M:
                f = {'P': P, 'T': T, 'S': S, 'B': B}
                out.append(rec(id_, ', '.join(NAME[k][v] for k, v in f.items()) + f' #{n}', f, n))
json.dump(out, open('art/manifest.json', 'w'), indent=1)
print(len(out), 'records; total cost $%.4f' % sum(r['cost'] for r in out))
