"""Cards of the full writing for the designer to look at with pictures (2026-12-23: "demo 5-10 with images"): python3 demo_pick.py NAME N SEED TABLE... -> table/p100/NAME-final.jsonl, N cards at random, each from another category."""
import json, random, sys
from four import sexes
name, n, seed, T = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]; R = random.Random(seed); L = []
for t in T:
    rd = lambda f: [json.loads(l) for l in open(f'table/run/{t}-{f}.jsonl')]
    E = {e['n']: e for e in rd('events')}; S = {s['n']: s for s in json.load(open(f'table/run/{t}-deal.json'))}
    for c in rd('cards'):
        e = E[c['n']]; L.append(dict(n=0, title=c['title'], text=c['text'], sprites=c['sprites'], who=sexes(S[c['n']])[c['v'] - 1] + '; ' + e['needs'], star=e['star'], side=e['side'], needs=e['needs'], effect=e['effect'], cat=e['cat'], table=t, event=c['n'], v=c['v']))
R.shuffle(L); O = []
for c in L:
    if len(O) < n and c['cat'] not in [o['cat'] for o in O]: O.append(dict(c, n=len(O) + 1))
open(f'table/p100/{name}-final.jsonl', 'w').write(''.join(json.dumps(o, ensure_ascii=False) + '\n' for o in O))
for o in O: print(o['n'], o['table'], o['cat'], '|', '★' * o['star'], o['side'], o['effect'], '|', o['who'], '|', o['title'] + ':', o['text'])
