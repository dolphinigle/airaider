# E-0553: python3 project.py -> the balance the retrofits would give (D-1103 point 3979): what the second reader has judged counts as judged, the rest passes at its star's rate so far; averaged over 20 draws
import random, collections, json, os, sys
import swap2 as X, swap as S
T, E = X.T, S.E; Z = collections.Counter; F = X.fits(); J = X.judged() if os.path.isdir('raw/swap/judge2') else {}
FIX = [float(x) for x in sys.argv[1:3]] or [0, 0]  # the share of events with one (two) weak stories that a second try at those stories saves: a guess
good = lambda j: {0: 1, 1: FIX[0], 2: FIX[1]}.get(sum(m < 4 for m in j['marks']), 0)
ok = Z(); al = Z()
for i, j in J.items():
    if i in F: k = (E[i]['side'], E[i]['star'] >= 3); al[k] += 1; ok[k] += good(j)
rate = {(s, h): (ok[s, h] + 3) / (al[s, h] + 4) for s in ('good', 'bad') for h in (False, True)}
def names(e): return {(T.GOOD if e['side'] == 'good' else T.BAD).get(T.key(d)) for d in e['does']} - {None}
def once(rnd):
    C = {s: {r[0]: list(r[1]) for r in T.D[s]} for s in ('good', 'bad')}; moved = Z(); L = [i for i in F if rnd.random() < (good(J[i]) if i in J else rate[E[i]['side'], E[i]['star'] >= 3])]; rnd.shuffle(L); passed = Z((E[i]['side'], E[i]['star']) for i in L)
    for loose in (1, 1.6):
        rest = []
        for i in L:
            e, r = E[i], F[i]; s, k = e['side'], e['star'] - 1; c = C[s]; n = T.D['n'][s][k]; W = T.WANT[s]; old = names(e); g = [o for o in old if o.startswith('Goods')] or [o for o in old if W[o][k] and c[o][k] > n * W[o][k] / 100]
            opts = [o for o in dict.fromkeys([r['to'], r.get('second')] + (r.get('also') or [])) if o in W and W[o][k] and o not in old and c[o][k] < min(loose * W[o][k], T.CAP[k]) * n / 100]
            if not opts or not g or c[g[0]][k] <= n * W[g[0]][k] / 100: rest.append(i); continue
            o = min(opts, key=lambda o: c[o][k] / W[o][k])
            for x in old: c[x][k] -= 1
            c[o][k] += 1; moved[s, k + 1] += 1
            if o == r['to'] and r.get('second') in W and r['second'] != o: c[r['second']][k] += 1
        L = rest
    return C, moved, passed
def main():
    R = [once(random.Random(i)) for i in range(20)]; avg = lambda f: round(sum(map(f, R)) / len(R)); out = {}
    print('read', len(S.got('propose')) + len(S.got('write2')), 'fit', len(F), 'judged', sum(al.values()), 'rate', {k: (round(v, 2), al[k]) for k, v in rate.items()})
    for s in ('good', 'bad'):
        n = T.D['n'][s]; print(f'\n{s}: events {n}; change', [avg(lambda r: r[1][s, i]) for i in range(1, 6)], 'pass', [avg(lambda r: r[2][s, i]) for i in range(1, 6)])
        for r in T.D[s]:
            a = [avg(lambda q: q[0][s][r[0]][i]) for i in range(5)]; out[f'{s}|{r[0]}'] = a
            print(f'  {r[0][:30]:30}', ' '.join(f'{100*r[1][i]/n[i]:3.0f}>{100*a[i]/n[i]:3.0f} ({r[4][i]:2})' for i in range(5)), '| missing', [max(0, r[6][i] - a[i]) for i in range(5)])
        print('  missing to the target', [sum(max(0, r[6][i] - out[f'{s}|{r[0]}'][i]) for r in T.D[s]) for i in range(5)])
    json.dump(out, open('raw/swap/project.json', 'w'))
if __name__ == '__main__': main()
