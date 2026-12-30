"""N stories by chance from the batches written after stories.py was last changed, mercs and captives, women and men evenly: python3 pilot.py [N] [seed]"""
import glob, os, random, sys
from collections import defaultdict
from stories import calls, prompt, read, H
t = os.path.getmtime(H + '/stories.py'); D = defaultdict(list); B = set()
for f in sorted(glob.glob(H + '/raw/stories/bulk/*.txt')):
    if os.path.getmtime(f) < t: continue
    b, n = os.path.basename(f)[:-4].rsplit('-', 1); L = prompt(b, calls(b)[int(n)])[1]; G = read(f, L); B.add(b + n)
    for i in G: D[L[i - 1][1]].append((b, *L[i - 1], *G[i]))
r = random.Random(int(sys.argv[2]) if len(sys.argv) > 2 else 5); N = int(sys.argv[1]) if len(sys.argv) > 1 else 20
print(B, {k: len(v) for k, v in D.items()})
for k in ('mw', 'mm', 'cw', 'cm'):
    for x in r.sample(D[k], N // 4): print(f"\n{x[0]}: {x[4]} | {x[1]}, {k} | {x[5]} || {x[6]}")
