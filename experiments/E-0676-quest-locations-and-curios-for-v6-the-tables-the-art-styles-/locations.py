#!/usr/bin/env python3
"""E-0676: the 360 locations. Reads locations.txt, joins the old names from v5's data, checks, writes locations.json (enemy, land, mark, was, name, concept)."""
import json, os, re, collections as c
H = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(H + '/../../v5/src/engine/data/locations.json'))['locations']
LANDS = ['Wilderness', 'Mountains', 'Caves', 'Waterside', 'Wastes', 'Ruins', 'Settlement', 'Stronghold', 'Sanctum', 'Otherworld']; MARK = {'K': 'kept', 'R': 'renamed', 'N': 'new'}
old = {('Fae' if l['enemy'] == 'Unknown' else l['enemy'], l['type'].split(' /')[0]): l['name'] for l in D}  # the Fae took Unknown's place (D-1103 point 2697)
def load():
    out, e = [], None
    for l in open(H + '/locations.txt').read().split('\n'):
        if l.startswith('## '): e = l[3:]
        elif l and l[0] != '#':
            t, m, n, x = l.split(' | '); out.append({'enemy': e, 'land': t, 'mark': MARK[m], 'was': old[e, t], 'name': n, 'concept': x})
    return out
if __name__ == '__main__':
    R = load(); bad = []
    if {(r['enemy'], r['land']) for r in R} != set(old) or len(R) != 360: bad.append(('slots', len(R), set(old) - {(r['enemy'], r['land']) for r in R}))
    for r in R:
        if (r['mark'] == 'kept') != (r['name'] == r['was']): bad.append(('mark', r['name'], r['was'], r['mark']))
        if not 7 <= len(r['concept'].split()) <= 24 or not r['concept'].endswith('.'): bad.append(('length', len(r['concept'].split()), r['name']))
    N = c.Counter(r['name'].lower() for r in R); bad += [('twice', n) for n, k in N.items() if k > 1]
    on = {v.lower() for v in old.values()}; bad += [('an old name on another place', r['name'], '<', r['was']) for r in R if r['mark'] != 'kept' and r['name'].lower() in on]
    for b in bad: print('BAD', *b)
    W = [w for r in R for w in set(re.findall(r"[a-z'-]+", (r['name'] + ' ' + r['concept']).lower()))]
    print(len(R), c.Counter(r['mark'] for r in R), 'old 230:', c.Counter(r['mark'] for r in R if R.index(r) < 230)); print([x for x in c.Counter(W).most_common(75) if x[1] > 11])
    HN = c.Counter(re.sub(r'^the ', '', r['name'].lower()).split()[-1] for r in R); print([x for x in HN.most_common(30) if x[1] > 2])
    json.dump(R, open(H + '/locations.json', 'w'), ensure_ascii=False, indent=0)
