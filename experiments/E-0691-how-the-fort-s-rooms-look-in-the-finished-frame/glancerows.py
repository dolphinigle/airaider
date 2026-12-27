"""The first-glance test on the rows: Haiku gets only each room's main thing, shuffled, and the list of the 53 buildings, and says which it is.  python3 glancerows.py -> raw/glance-rows.txt, the misses"""
import sys, glob, re, random; sys.path.insert(0, glob.glob('../E-0674-*')[0]); import look as L, rows as W; from concurrent.futures import ThreadPoolExecutor as X
I = [(b, t, u, r['big'][0][0]) for u in (False, True) for (b, t), r in W.rows(u).items()]; random.Random(4).shuffle(I); N = sorted({b for b, *_ in I}|{'Smithy'}); C = [I[i:i+20] for i in range(0, len(I), 20)]
def ask(c):
    a = L.ask([], 'Buildings of a fantasy fort: '+', '.join(N)+'.\n\nBelow, the ONE big thing somebody sees at first glance in a room. For each, name the building it most likely is, then a second guess, from the list only. Answer one line each: number | first | second\n\n'+'\n'.join(f'{i+1}. {x[3]}' for i, x in enumerate(c)))
    G = {}
    for l in a.split('\n'):
        q = [x.strip(' *.`') for x in l.strip().strip('|').split('|')]; m = re.match(r'\W*(\d+)[.):]*\s*(.*)', q[0])
        if m and len(q) > 1: z = ([m[2]] if m[2] else [])+q[1:]; G[int(m[1])] = (z[0], z[1] if len(z) > 1 else '?')
    return [(x, G.get(i+1, ('?', '?'))) for i, x in enumerate(c)]
if __name__ == '__main__':
    with X(6) as x: R = [q for c in x.map(ask, C) for q in c]
    ok = sum(g[0] == x[0] for x, g in R); two = sum(x[0] in g for x, g in R); print(len(R), 'rows; first guess right', ok, '; in two', two, '; no answer', sum(g[0] == '?' for _, g in R))
    O = sorted((x[2], x[0], x[1], x[3], g) for x, g in R if x[0] not in g); open('raw/glance-rows.txt', 'w').write('\n'.join(f"{'under' if u else 'above'} {b} {t} | {s} | taken for {g[0]}, {g[1]}" for u, b, t, s, g in O))
