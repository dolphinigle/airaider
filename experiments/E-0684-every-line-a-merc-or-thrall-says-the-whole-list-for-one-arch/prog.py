"""How far the parallel run is: python3 prog.py   lines kept (of what is wanted), pace, dollars, meter, processes"""
import json, glob, collections, time, os, subprocess, lines as L
from write import slug
N = {slug(v): v for v in L.SPEAK}; H = collections.defaultdict(collections.Counter); G = collections.defaultdict(lambda: [0, 0]); usd = 0; now = time.time(); rec = [0, 0, 0]; drop = collections.Counter()
for d in ['raw/bulk'] + sorted(glob.glob('raw/b3-*')):
    for f in glob.glob(d + '/*.jsonl'):
        b = os.path.basename(f)[:-6]
        if b in N:
            for l in open(f):
                try: H[b][json.loads(l)['k']] += 1
                except Exception: pass
        elif b == 'calls' and 'b3' in d:
            for l in open(f):
                j = json.loads(l); usd += j['usd'] or 0
                if j['at'] > now - 600: rec[0] += j['kept']; rec[1] += 1; rec[2] += j['sec']
    if os.path.exists(d + '/read/calls.log') and 'b3' in d: usd += sum(json.loads(l).get('usd') or 0 for l in open(d + '/read/calls.log'))
for s, v in N.items():
    for k in L.keys(v): w = L.wants(k); g = k.split('/')[0]; G[g][1] += w; G[g][0] += min(w, H[s][k])
a, b = map(sum, zip(*G.values())); m = open('raw/meter.jsonl').read().splitlines()[-1] if os.path.exists('raw/meter.jsonl') else ''
print(time.strftime('%H:%M'), f'{a} of {b} ({a*100/b:.1f}%)', {g: f'{x*100//y}%' for g, (x, y) in G.items()}); print(f'last 10 min: {rec[0]} kept, {rec[1]} calls, {rec[2]/max(1,rec[1]):.0f} s a call; ${usd:.0f}; meter {m}')
