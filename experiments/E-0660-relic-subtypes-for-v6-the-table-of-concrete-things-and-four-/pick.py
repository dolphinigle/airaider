"""Which of each eight v6 draws: the first (the most typical), moved only where the 264 would lack one of the 34 kinds at a star (the gift events ask for each kind at each of 2 to 5 stars). Moves the picked line, and its tag, to the front."""
import collections, os
os.chdir(os.path.dirname(os.path.abspath(__file__))); import table, tag
LOCK = {('morale', 2), ('hp', 3), ('intelligence', 4), ('crafting', 5), ('arena', 2), ('artistry', 3), ('farm', 4), ('ranged', 5), ('scribes-room', 2), ('training-hall', 3), ('survival', 4), ('constitution', 5)}  # shown in the demo
F = {k: [open(f'raw/table/{k}.{x}').read().strip('\n').split('\n') for x in ('txt', 'tags')] for k in table.EFF}; moved = 0
for s in (2, 3, 4, 5):
    b = (s - 2) * 8; P = {k: 0 for k in F}; no = set()
    while True:
        C = collections.Counter(F[k][1][b + P[k]] for k in F); miss = [t for t in tag.OF if not C[t] and t not in no]
        if not miss: break
        hard = min(miss, key=lambda t: sum(t in F[k][1][b:b + 8] for k in F))  # the scarcest kind first
        c = [(C[F[k][1][b + P[k]]], -n, k, n) for k in F for n in range(8) if F[k][1][b + n] == hard and P[k] != n and (k, s) not in LOCK and C[F[k][1][b + P[k]]] > 1]
        if not c: print('no room for', hard, 'at', s, [(k, n + 1) for k in F for n in range(8) if F[k][1][b + n] == hard]); no.add(hard); continue
        _, _, k, n = max(c); P[k] = n
    for k, n in P.items():
        if n:
            moved += 1
            for L in F[k]: L.insert(b, L.pop(b + n))
for k, (a, t) in F.items(): open(f'raw/table/{k}.txt', 'w').write('\n'.join(a) + '\n'); open(f'raw/table/{k}.tags', 'w').write('\n'.join(t) + '\n')
print('moved', moved); [print(s, len({F[k][1][(s - 2) * 8] for k in F}), 'of 34 kinds drawn') for s in (2, 3, 4, 5)]
