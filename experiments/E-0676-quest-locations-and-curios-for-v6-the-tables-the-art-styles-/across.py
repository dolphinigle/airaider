#!/usr/bin/env python3
"""E-0676: every final table read together. across.py: counts (skills, poses, kinds, covers), what is missing, classics that nobody has, names that come often, sentences that are nearly the same. across.py names > a compact list for a reader; across.py pairs [n]: the nearest pairs of rooms and of curios."""
import sys, glob, json, re, collections, math
import final as F
D = [F.load(f) for f in sorted(glob.glob('final/*.yaml'))]; L = json.load(open('locations.json'))
R = [(d, r) for d in D for r in d['rooms']]; Q = [(d, q) for d in D for q in d['curios']]
STOP = set('a an the of in on with and to its it his her he she at by from for up out that is are as into over under two one big old small tall long around all full behind back who has their them'.split())
words = lambda t: [re.sub(r'(ing|ed|es|s)$', '', w) for w in re.findall(r'[a-z]+', t.lower()) if w not in STOP]
def pairs(X, n):   # nearest sentences of the whole set, rare words counting more
    T = [collections.Counter(words(x['name'] + ' ' + x['concept'])) for _, x in X]; df = collections.Counter(w for t in T for w in t); N = len(T); V = []
    for t in T: v = {w: math.log(N / df[w]) for w in t}; m = math.sqrt(sum(a * a for a in v.values())) or 1; V.append({w: a / m for w, a in v.items()})
    inv = collections.defaultdict(list); out = []
    for i, v in enumerate(V):
        s = collections.Counter()
        for w, a in v.items():
            for j, b in inv[w]: s[j] += a * b
            inv[w].append((i, a))
        out += [(c, j, i) for j, c in s.items() if c > .3]
    return sorted(out, reverse=True)[:n]
def lists(): return {k: [i.strip() for l in open(f'classics-{k}.txt') if '|' in l for i in l.split('|')[1].split(',')] for k in ('rooms', 'curios')}
if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['names']:
        for d in D: print(f"## {d['location']} ({d['enemy']}, {d['land']})\nrooms: {'; '.join(r['name'] for r in d['rooms'])}\ncurios: {'; '.join(q['name'] + ' [' + ', '.join(h.replace('danger: ', '!') for h in q['holds']) + ']' for q in d['curios'])}")
    elif a[:1] == ['pairs']:
        for k, X in (('ROOMS', R), ('CURIOS', Q)):
            print(k)
            for c, i, j in pairs(X, int((a + [60])[1])): print(f"{c:.2f} {X[i][0]['location']}: {X[i][1]['name']}. {X[i][1]['concept']}\n     {X[j][0]['location']}: {X[j][1]['name']}. {X[j][1]['concept']}")
    else:
        have = {d['location'] for d in D}; print(len(D), 'of', len(L), 'places,', len(R), 'rooms,', len(Q), 'curios; places without a table:', [l['name'] for l in L if l['name'] not in have][:12]); wrong = {}
        C = lambda it: dict(collections.Counter(it).most_common())
        sk = C(s for _, q in Q for s, *_ in q['skills']); print('skills', sk); print('poses', C(x[2] for _, q in Q for x in q['skills']), '\nkinds', C(q['kind'] for _, q in Q), 'cover', C(r['cover'] for _, r in R))
        for e in sorted({d['enemy'] for d in D}):
            for k, n, T in (('room', 'rooms', R), ('curio', 'curios', Q)): tw = [x for x, c in collections.Counter(z['name'].lower() for d, z in T if d['enemy'] == e).items() if c > 1]; tw and print(' twice in', e, k, tw)
        for k, T in (('rooms', R), ('curios', Q)): print(k, 'names used most', [(n, c) for n, c in collections.Counter(z['name'].lower() for _, z in T).most_common(45) if c > 2])
        for k, T in (('rooms', R), ('curios', Q)):
            got = collections.Counter(c.strip() for _, z in T for c in str(z.get('classic', '')).split(';') if c.strip()); W = lists()[k]; print(k, len(W), 'classics; nobody has:', [w for w in W if not got[w]], '| not in the list:', [g for g in got if g not in lists()['rooms'] + lists()['curios']])
        kid = re.compile(r"\b(child|children|boy|girl|kid|baby|babies|toddler|cub|puppy|pup|kitten|chick|foal|calf|fawn|lamb|young|little one|infant|nursery|hatchling|orphan)s?\b", re.I); print('children?', [(d['location'], z['name'], m[0]) for T in (R, Q) for d, z in T for m in [kid.search(json.dumps(z))] if m])
        man, wom = re.compile(r'\b(man|he|his|him)\b', re.I), re.compile(r'\b(woman|she|her)\b', re.I)
        for h in ('recruit', 'captive'): print(h, 'women', sum(bool(wom.search(q['concept'] + q['after'])) for _, q in Q if h in q['holds']), 'men', sum(bool(man.search(q['concept'] + q['after'])) and not wom.search(q['concept'] + q['after']) for _, q in Q if h in q['holds']))
