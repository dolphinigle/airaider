"""read16.py's question with the loudness, on the demo's 20 people -> raw/20-loud.json.  python3 -B loud20.py"""
import json, sys; sys.argv = ['x', 'low']; import read16 as r, wish as w
from concurrent.futures import ThreadPoolExecutor
O = json.load(open(w.H + '/raw/16-low.json')); K = [x['id'] for x in O]
with ThreadPoolExecutor(3) as ex: A = {x['id']: x for a, u in ex.map(lambda i: r.call(r.RULES + '\n\n'.join(map(r.text, K[i:i + 7])), 'low'), (0, 7, 14)) for x in a}
json.dump([dict(A[k], name=o['name'], art=o['art']) for k, o in zip(K, O)], open(w.H + '/raw/20-loud.json', 'w'), indent=1)
for o in O:
    n = A[o['id']]; a = n['attack']; d = lambda x, y: x if x == y else f'{x} -> {y}'
    print(f"{o['name']:42} ATT {a['loud']:7}{a['start']}, {a['blow']}, {a['touches']}, {a['along']} | WORK {n['work loud']:7}{d(o['work'], n['work'])} | LEIS {n['leisure'] or '-'} <- {o['art']['leisure'][:70]} | beside {n['work beside'] or '-'}")
