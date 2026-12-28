"""Ears and horns on all the tier-ups' pictures: tiers4_zoom.ears once each, twice more where a head shows only one -> raw/tiers/all/ears.jsonl. python3 tiers4_ears.py [ID ..]; waits for pictures still being drawn. Tested: finds the one-eared wolf of raw/epithets/v1 (two of two), clears its good redraw"""
import json, os, sys, time, tiers4_zoom as Z
from concurrent.futures import ThreadPoolExecutor
I = [i for i in (sys.argv[1:] or sorted(Z.R, key=lambda i: not os.path.exists(f'{Z.B}pics/{i}.png'))) if any(p[1] in ('wolfkin', 'catfolk', 'dragonkin') for p in Z.R[i]['people']) or any(isinstance(o, list) for o in Z.R[i]['others'])]; F = Z.B + 'ears.jsonl'; have = {json.loads(l)['id'] for l in open(F)} if os.path.exists(F) else set()
bad = lambda a: [f"{h['who']} ({h['missing_place']})" for h in (a or {}).get('heads', []) if h['left'] != h['right'] and 'bare' in str(h['missing_place'])]
def go(i):
    while not os.path.exists(f'{Z.B}pics/{i}.png'): time.sleep(15)
    b = [bad(Z.ears(i))]
    if b[0]: b += [bad(Z.ears(i)), bad(Z.ears(i))]
    open(F, 'a').write(json.dumps(dict(id=i, runs=b), ensure_ascii=False) + '\n')
with ThreadPoolExecutor(4) as ex: list(ex.map(go, [i for i in I if i not in have]))
for l in open(F):
    r = json.loads(l)
    if sum(bool(b) for b in r['runs']) > 1: print(r['id'], r['runs'])
print(len(I), 'looked at')
