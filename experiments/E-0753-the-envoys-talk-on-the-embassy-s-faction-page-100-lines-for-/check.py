"""Counts over the greetings: python3 check.py"""
import collections, re, sys, os
sys.argv = ['x', 'prompt', 'jarldom']; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import embassy as e
W = e.o.W; ALL = collections.Counter()
for v in e.o.V:
    R = e.load(v); n = len(R); c = collections.Counter(r['f'] for r in R); op = collections.Counter(' '.join(W(r['t'])[:2]) for r in R); L = [e.o.q.words(r['t']) for r in R]; ALL.update({r['t'].lower().strip('.!?') for r in R})
    top = max((k * 100 / c[f], f, w) for f in c for w, k in collections.Counter(' '.join(W(r['t'])[:2]) for r in R if r['f'] == f).items())
    print(f"{v}: {n}, steps short {[f for f, *_ in e.STEPS if c[f] < 100]}, doubled {n - len({r['t'] for r in R})}, faults {sum(bool(e.fault(r['t'], v)) for r in R)}, words {sum(L) / max(1, n):.1f}; open {'; '.join(f'{a} {b * 100 / n:.1f}%' for a, b in op.most_common(4))}; one step's worst {top[2]} {top[0]:.0f}% at {top[1]}")
print('the same line at two factions:', [(t, k) for t, k in ALL.most_common(200) if k > 1][:25], sum(k > 1 for k in ALL.values()))
T = [r['t'] for v in e.o.V for r in e.load(v)]
for w in ('tired', 'eaten|eating', 'guards', 'chair|seat', 'thank you for|thanks for', 'yesterday|last week|last time', 'winter|summer|snow|rain|sun|cold day|morning|evening|night'): print(w, sum(bool(re.search(r'\b(' + w + r')\b', t, re.I)) for t in T))
