"""The finished stories as the game's data: python3 pack.py -> final/<Background>.json, one line an archetype:
{archetype: {"mw"|"mm"|"cw"|"cm": [[job, story, last sentence], [..]]}}; m/c merc or captive, w/m woman or man. A captive's last sentence is shown only by where the company got them (D-1103 point 3959)"""
import json, os
from actor import BG, H, KIND, jobs
from flag import allof
from pilot3 import A
V = allof(); O = H + '/final'; os.makedirs(O, exist_ok=True); n = 0
for b in BG:
    T = {}
    for a in sorted(A):
        r = {k: [[j, *V[f'{a}|{k}|{b}|{i}'][:2]] for q, i, j in jobs(a, k) if q == b] for k in KIND}; r = {k: v for k, v in r.items() if v}
        assert r and all(len(v) == 2 for v in r.values()), (a, b, r); n += sum(map(len, r.values())); T[a] = r
    open(f'{O}/{b}.json', 'w').write('{\n' + ',\n'.join(json.dumps(a, ensure_ascii=False) + ': ' + json.dumps(r, ensure_ascii=False) for a, r in T.items()) + '\n}\n'); json.load(open(f'{O}/{b}.json'))
print(n, 'stories in', len(BG), 'files', sum(os.path.getsize(f'{O}/{x}') for x in os.listdir(O)) >> 10, 'KB'); assert n == 47880
