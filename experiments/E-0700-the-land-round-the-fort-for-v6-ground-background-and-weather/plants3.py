"""python3 plants3.py <picture> ...   plant heights near the front edge asked three times, five crops: the middle answer of each crop; and is the path there"""
import sys, re, numpy as np, look as K, scale as S, flowersize as F; from concurrent.futures import ThreadPoolExecutor as T
Q = 'A game landscape. The red bar is a grown person, the yellow bar a floor of a house; both stand on the front edge. Look only at living plants (grass, moss, flowers; NOT crystals, rocks or trees) rooted within one person of the front edge. How high is the tallest, in persons (0.1, 0.3, 1 ...; 0 if none)? Name it in three words. Answer exactly: high=<n>; plant=<words>'
C = ((0, 520), (450, 970), (900, 1420), (1360, 1880), (1812, 2332)); J = [(f, c, k) for f in sys.argv[1:] for c in C for k in range(3)]
with T(6) as e:
    p = {f: e.submit(K.L.ask, [S.crop(f, 900, 1420)], 'Is there a narrow footpath of bare earth or stone starting at the front edge near the middle of this picture, going away from us? How wide against the red bar (a person)? One sentence.') for f in sys.argv[1:]}
    R = list(e.map(lambda j: K.L.ask([S.crop(j[0], *j[1])], Q), J))
for f in sys.argv[1:]:
    o = []
    for c in C:
        a = [(float((re.search(r'high\s*=\s*([\d.]+)', r) or [0, 'nan'])[1]), (re.search(r'plant\s*=\s*(.*)', r) or [0, '?'])[1][:30]) for (g, d, _), r in zip(J, R) if g == f and d == c]; a.sort(); o.append(f'{c[0]}: {a[1][0]} {a[1][1]} ({a[0][0]}-{a[2][0]})')
    print('==', f.split('/')[-1], ' | '.join(o), '| PATH', p[f].result()[:260])
