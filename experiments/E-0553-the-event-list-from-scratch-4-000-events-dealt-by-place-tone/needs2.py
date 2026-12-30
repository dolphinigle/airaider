# E-0553: python3 needs2.py -> how many new events each effect needs when every event of a star and side is equally likely, goods are weighted to 25% and every other outlier to its limit; one "makes more" and one "makes less" event a building with a worker and a star
import collections, json, sys
import retrofit as R
T, E = R.T, R.E; P, out, c, n, goods = R.allot(); GOODS = 25; BIG = {'A recruit': [0, 0, 0, 10, 8], 'A captive': [0, 0, 0, 10, 8], 'An unknown relic': [0, 0, 0, 10, 8], 'A lootbox': [0, 0, 10, 10, 8], 'Dread Fog effect: squad at half health, double pay': [0, 0, 5, 5, 5], 'Blood Moon effect: stronger foes, higher pay': [0, 0, 5, 5, 5]};  # the memorable ones stay visible at the big stars
 LIM = [25, 20, 15, 15, 15]; FLOOR = 3
C = json.load(open('raw/swap/cells.json')); L = json.load(open('table/buildings.json')); jobs = {w['is'] for e in E.values() for w in e['when'] if w['t'] == 'job'}; B = [b['first'].lower() for b in L if b['first'].lower() in jobs]
tot = {}
for s in ('good', 'bad'):
    rows = {}; g = 'Goods gained' if s == 'good' else 'Goods lost'; m = 'A building makes more' if s == 'good' else 'A building makes less'; print('\n' + s, 'events', n[s]); W = T.WANT[s]
    for k in range(5):
        G = c[s][g][k]; O = n[s][k] - G; Neff = O / .75; rest = {x: W[x][k] for x in W if x not in (g, m)}; f = 60 / sum(rest.values()) if sum(rest.values()) else 0  # goods 25, buildings 15, the rest shares 60
        for x in W:
            have = c[s][x][k]
            if x == g: need = 0
            elif x == m: need = have + sum(C.get(f'{b}|{k+1}|{s}', 0) == 0 for b in B)
            else: need = max(FLOOR, BIG.get(x, [0]*5)[k], round(rest[x] * f / 100 * Neff)) if rest[x] and k else 0
            rows.setdefault(x, []).append((have, need, max(0, need - have)))
    for x, r in sorted(rows.items(), key=lambda p: -sum(v[2] for v in p[1])): print(f'  {x[:34]:34}', ' '.join(f'{a:4}+{d:<3}' for a, _, d in r), '| new', sum(v[2] for v in r))
    new = [sum(r[k][2] for r in rows.values()) for k in range(5)]; print('  new by star', new, sum(new), '; not buildings', [new[k] - rows[m][k][2] for k in range(5)])
    for k in range(5):  # the weights: goods to 25%, every other effect over its limit down to it
        w = {x: 1.0 for x in rows}; cnt = {x: rows[x][k][0] + rows[x][k][2] for x in rows}
        for _ in range(200):
            S = sum(w[x] * cnt[x] for x in w)
            for x in w:
                if cnt[x]: cap = GOODS if x == g else LIM[k]; w[x] = min(1, cap / 100 * (S - w[x] * cnt[x]) / (1 - cap / 100) / cnt[x])
        S = sum(w[x] * cnt[x] for x in w); print(f'  {k+1} star: weights', {x: round(w[x], 2) for x in w if w[x] < .97}, 'shares', sorted(((round(100 * w[x] * cnt[x] / S), x[:22]) for x in w if cnt[x]), reverse=True)[:7])
