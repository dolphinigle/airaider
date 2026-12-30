"""Every job of the finished tables, with how often; then the jobs that stand in several backgrounds: python3 readjobs.py [Background ...]"""
import json, glob, os, sys
from collections import Counter, defaultdict
from jobs import KEYS, A, keys
W = defaultdict(Counter)
for f in sorted(glob.glob('raw/jobs/table/*.json')):
    b = os.path.basename(f)[:-5]; R = json.load(open(f)); J = Counter(j.lower() for r in R.values() for v in r.values() for j in v)
    for j, n in J.items(): W[j][b] += n
    if not sys.argv[1:] or b in sys.argv[1:]:
        bad = [a for a in A if a not in R or sorted(R[a]) != sorted(keys(a)) or any(len(v) != 2 for v in R[a].values())]
        print(f"\n{b} ({len(J)} different, {sum(J.values())}; wrong rows {bad}): " + ', '.join(f'{j} {n}' for j, n in J.most_common()))
if not sys.argv[1:]: print('\nIN SEVERAL BACKGROUNDS: ' + '; '.join(f"{j}: {', '.join(f'{b} {n}' for b, n in c.items())}" for j, c in sorted(W.items(), key=lambda x: -len(x[1])) if len(c) > 1))
