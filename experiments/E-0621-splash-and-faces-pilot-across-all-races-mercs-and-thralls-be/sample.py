"""E-0621: the sample, at random: two mercs (a fighter and a worker) and two thralls of each of the 16 new tables. Over the whole set the kinds follow the tables' own shares; no job twice in a gender and kind; never a large-bulge man (not drawn here). The two approved tables show two and two of the pictures they already have. -> sample.json {TABLE: {merc: [..], thrall: [..]}}"""
import json, random
import cross as c
r = random.Random(20261222); S = {}; J = set(); M = {'merc': ['movement'] * 16 + ['attitude'] * 13 + ['quiet'] * 3, 'thrall': ['movement'] * 13 + ['attitude'] * 11 + ['quiet'] * 8}; [r.shuffle(v) for v in M.values()]
for g in ('man', 'woman'):
    for q in c.RACES:
        t = f'{q}-{g}'; R = c.rows(t); S[t] = {}
        for k in ('merc', 'thrall'):
            L = c.lines(t, k)
            if t in c.DONE:
                D = [i for i in json.load(open(c.where(t, k) + '/sample.json')) if R[i].get('bulge') != 'large']; S[t][k] = r.sample(D, 2); J |= {(g, k, R[i]['group']) for i in S[t][k]}; continue
            S[t][k] = []; disp = set()
            for n in (0, 1):
                kind = M[k].pop(); ok = [i for i in L if L[i]['kind'] == kind and R[i].get('bulge') != 'large' and (g, k, R[i]['group']) not in J and (k == 'thrall' and R[i]['disposition'] not in disp or k == 'merc' and ('(work skill)' in R[i]['job']) == bool(n))]
                i = r.choice(ok); S[t][k].append(i); J.add((g, k, R[i]['group'])); disp.add(R[i].get('disposition'))
json.dump(S, open(c.H + '/sample.json', 'w'), indent=1)
for t, v in S.items():
    for k in v:
        for i in v[k]: x = c.lines(t, k)[i]; print(t, i, '|', x['kind'], '|', x['pose'], '|', x['place'], '|', x.get('res', ''), '| OUT', x['out'])
