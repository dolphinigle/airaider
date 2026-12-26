"""What is still short after the last reading, with what was tried: python3 left.py TAG group,group   -> raw/TAG/left.txt"""
import json, sys, collections, lines as L
from write import RAW, slug
d = RAW / sys.argv[1]; G = sys.argv[2].split(','); D = collections.defaultdict(list); out = []; n = m = 0
for r in map(json.loads, (d / 'dropped.jsonl').read_text().splitlines()): D[r['v'], r['k']].append(f"{r['t']} ({r['why'][:90]})")
for v in L.SPEAK:
    p = d / f'{slug(v)}.jsonl'
    if not p.exists(): continue
    c = collections.Counter(json.loads(l)['k'] for l in p.read_text().splitlines())
    for k in L.keys(v):
        if k.split('/')[0] in G and c[k] < L.wants(k) and any(x.startswith(k.split('/')[0]) for x in c): n += 1; m += L.wants(k) - c[k]; out.append(f"{v} | {k} | {L.wants(k) - c[k]} short | " + ' / '.join(D[v, k][-3:]))
(d / 'left.txt').write_text('\n'.join(out)); print(n, 'moments short,', m, 'lines: raw/%s/left.txt' % sys.argv[1])
