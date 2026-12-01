"""E-0428: build pub/index.html from slice.html, data.json and ../cost.json (the pictures are in pub/img from assets.py)."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(H, 'data.json'))); cost = json.load(open(os.path.join(H, '..', 'cost.json')))
seen = {}
for r in cost:
    seen[r['job']] = seen.get(r['job'], 0) + 1
    if r['job'] in ('room-dormitory', 'pano') and seen[r['job']] == 1: r['note'] = 'round 1, replaced'
d['cost'] = [{'job': r['job'] + ' · ' + r['quality'], 'size': r['size'], 'cost': r['cost'], **({'note': r['note']} if 'note' in r else {})} for r in cost]
d['cost'].append({'job': 'total', 'size': f'{len(cost)} calls', 'cost': round(sum(r['cost'] for r in cost), 3)})
s = open(os.path.join(H, 'slice.html')).read().replace('/*DATA*/null', json.dumps(d).replace('<', '\\u003c'))
open(os.path.join(H, 'pub', 'index.html'), 'w').write(s); print('built', len(s), 'total', d['cost'][-1])
