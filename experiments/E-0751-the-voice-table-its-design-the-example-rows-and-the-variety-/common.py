"""What the sets lean on: the commonest lines of each kind, the commonest openings and three-word runs of their own lines"""
import collections, sys, write, variety as V
S = write.DONE | write.new()
for k in V.KINDS:
    c = collections.Counter(V.norm(t) for w in S if 'Gagged' not in w[0] for t, _ in S[w][k]); n = sum(c.values()); print(f'{k}: {len(c)} different of {n};', ' / '.join(f'{a} {b}' for a, b in c.most_common(14)))
for k in ['Hello', 'Given a job', 'Sent on a quest', 'Attacking', 'Knocked out']:
    g = collections.defaultdict(set)
    for w in S:
        for t, _ in S[w][k]:
            x = V.words(t)
            for i in range(len(x)-2): g[' '.join(x[i:i+3])].add(w)
    print('\nruns in', k+':', ' / '.join(f'{a} {len(b)}' for a, b in sorted(g.items(), key=lambda z: -len(z[1]))[:26]))
