# E-0553, D-1103 points 3984 to 3986: python3 final_need.py -> what has to be written, by effect and star, and the shares it gives with the weights
import collections, json, os
os.environ.setdefault('EVD', 'table/run/')
import reward_table as T, fill as F, weights as W
Z = collections.Counter; G = {'good': 'up', 'bad': 'down'}; OUT = {'good': 'A building makes more', 'bad': 'A building makes less'}; FAV = {'good': 'Favour up', 'bad': 'Favour down'}
# at least so many events of each other effect at 2 to 5 stars; 0 = none on purpose. 1 star: nothing new but the buildings and factions
LEAST = dict(good={'Somebody works more': [40, 12, 6, 4], 'A need met free': [0, 10, 6, 4], 'XP': [45, 10, 6, 4], 'A recruit': [0, 18, 12, 8], 'A captive': [0, 18, 12, 8], 'An unknown relic': [40, 0, 12, 8], 'A lootbox': [40, 12, 10, 8], 'A healing potion': [30, 8, 5, 3], 'A skill item': [30, 10, 6, 4], "This week's quest pays more": [0, 0, 5, 3], 'An extra quest': [0, 10, 0, 0], "A land's good week": [15, 0, 0, 0], 'Captives trained sooner': [10, 0, 0, 0], 'A need used up slower': [15, 5, 3, 0]},
 bad={'Dread Fog effect: squad at half health, double pay': [20, 8, 5, 5], 'Blood Moon effect: stronger foes, higher pay': [20, 8, 5, 5], 'A land in danger': [15, 5, 0, 0], "This week's quest pays less": [0, 10, 5, 4], 'A need used up faster': [0, 12, 6, 8], 'Terror down': [0, 4, 3, 0], 'Captives trained later': [8, 0, 0, 0], 'Morale down': [0, 0, 3, 3]})
M = F.missing(); C = {s: {r[0]: r[1] for r in T.D[s]} for s in G}; add = {s: {x: [0] * 5 for x in C[s]} for s in G}
for k, x, st, by in M: s = 'good' if by == 'up' else 'bad'; add[s][(OUT if k == 'output' else FAV)[s]][st-1] += 1
for s in LEAST:
    for x, L in LEAST[s].items():
        for i, n in enumerate(L, 1): add[s][x][i] = max(0, n - C[s][x][i])
if __name__ == '__main__':
    print('\nNEED'); tot = Z()
    for s in G:
        cap = lambda k: W.CAPS(k); print('\n' + s, 'events now', T.D['n'][s]); sh = {}; new = [sum(add[s][x][i] for x in add[s]) for i in range(5)]
        for i in range(5):
            cnt = {x: C[s][x][i] + add[s][x][i] for x in C[s]}; w = dict.fromkeys(cnt, 1.0)
            for _ in range(300):
                S = sum(w[x] * cnt[x] for x in w)
                for x in w:
                    if x in cap(i+1) and cnt[x]: c = cap(i+1)[x]; w[x] = min(1, c / (1 - c) * (S - w[x] * cnt[x]) / cnt[x])
            S = sum(w[x] * cnt[x] for x in w); sh[i] = {x: 100 * w[x] * cnt[x] / S for x in w}; print('  weights', i+1, {x: round(v, 2) for x, v in w.items() if v < .98})
        for x in sorted(C[s], key=lambda x: -sum(add[s][x])): print(f'  {x[:30]:30}', ' '.join(f'{C[s][x][i]:4}+{add[s][x][i]:<3}{sh[i][x]:3.0f}%' for i in range(5)), '|', sum(add[s][x]))
        print('  to write', new, sum(new))
    R = [e for e in T.R]; print('needs free', Z((d['need'], d['who']) for e in R for d in e['does'] if d['t'] == 'need' and d['is'] == 'free').most_common()); print('needs faster', Z(d['need'] for e in R for d in e['does'] if d['t'] == 'need' and d['is'] == 'faster')); print('slower', Z(d['need'] for e in R for d in e['does'] if d['t'] == 'need' and d['is'] == 'slower'))
    print('works more', Z((d['who'], e['star']) for e in R for d in e['does'] if d['t'] == 'work' and d['by'] == 'up').most_common(12))
