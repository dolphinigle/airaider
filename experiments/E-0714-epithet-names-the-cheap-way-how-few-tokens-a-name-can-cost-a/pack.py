#!/usr/bin/env python3
"""python3 pack.py TAG  -> final/mercs.json and final/thralls.json: {"<archetype>|<m or w>": {"<deed>": ["Name|Name", one a skill, in the order of "skills"]}} ; and the checks of the whole"""
import json, sys, collections, random, os
from pathlib import Path
tag = sys.argv[1]; sys.argv = ['x', 'none']; import names as N
H = Path(__file__).resolve().parent; (H / 'final').mkdir(exist_ok=True); out = {'mercs': {}, 'thralls': {}}; tot = short = 0; gone = []; C = collections.Counter(); W = []
KEY = {'army': 'the Whole Army', 'hair': 'By a Hair', 'thunder': 'Thunderclap', 'pan': 'Frying Pan', 'last': 'Last Word', 'arm': 'One Good Arm', 'first': 'First Day', 'stayed': 'Could Have Run', 'brains': 'the Brains', 'odds': 'Against the Odds', 'lucky': 'Lucky Boot', 'butter': 'Butterfingers', 'rental': 'the Rental', 'nogood': 'Never Good at It', 'late': 'Late Bloomer', 'master': 'Master of a skill (level 21)', 'genius': 'the Genius', 'core': "their core epithet (twenty years)"}
AGE = N.re.compile(r'\b(old|older|gr[ae]y|years?|winters?|decades?|veteran|ancient|forever|long[- ]?(timer|serving))\b', N.re.I); age = []
for p in N.PEOPLE:
    f = N.RAW / tag / f'{N.slug(p)}.json'
    if not f.exists(): gone.append(p); continue
    n = json.loads(f.read_text())['names']; o = {}
    for d in N.deeds(p):
        L = []
        for i in N.IDX[d[2]]:
            v = [n[k] for k in (f'{d[0]}/{i + 1}/1', f'{d[0]}/{i + 1}/2') if k in n]; tot += len(v); short += 2 - len(v); C.update(x.lower() for x in v); L.append('|'.join(v))
            if d[0] == 'core': age += [(p, x) for x in v if AGE.search(x)]
        o[d[0]] = L
    out['thralls' if N.ENT[p.split('|')[0]]['thrall'] else 'mercs'][p] = o
    if N.worn(n): W.append((p, N.worn(n)))
for k, v in out.items():
    (H / 'final' / f'{k}.json').write_text(json.dumps({'skills': {'all': N.ALL, 'pan, brains': 'the first 17 (work skills)', 'arm': 'the 10 melee styles, from number 18'}, 'deeds': {d: KEY[d] for d in KEY if any(d in x for x in v.values())}, 'names': v}, ensure_ascii=False, indent=0, separators=(',', ':')))
    print(k, len(v), 'people', sum(len(x.split('|')) for o in v.values() for L in o.values() for x in L if x), 'names', (H / 'final' / f'{k}.json').stat().st_size // 1000, 'KB')
print(tot, 'names,', short, 'missing,', len(gone), 'people missing', gone[:5]); print(len(C), 'different; most shared', C.most_common(12)); print('one word too often:', W[:10]); print('twenty years, a word of age:', len(age), random.Random(1).sample(age, min(20, len(age))))
