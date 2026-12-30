"""Closes the lists after the full reading.  python3 -B close.py propose|map|count
propose: Opus reads all names not joined yet and says which new sounds the list needs -> raw/close-<pool>.json
map: every name -> one name of the closed list, 170 a call, side by side -> raw/joined.json, grown.json
count: how often each listed sound is used, counted over all answers -> raw/uses.json; rare new ones are named"""
import collections, concurrent.futures as cf, glob, json, sys; MODE = sys.argv[1]; sys.argv = ['x', '10']
import join; from join import p; H = p.w.H; POOLS = {'sounds': p.SOUND, 'ambience': p.AMB}; W = {'sounds': 'EFFECTS: what somebody does, one stroke or one act', 'ambience': 'AMBIENCE: what goes on sounding by itself beside people and in places'}
J = json.load(open(H + '/raw/joined.json')); C, ex = join.words(); G = json.load(open(H + '/grown.json')); save = lambda f, x: json.dump(x, open(H + f, 'w'), indent=1, ensure_ascii=False)
def show(L): return '\n'.join(f'  {g}: ' + '; '.join(v) for g, v in L.items())
def propose(pool):
    N = [(k, n) for k, n in C[pool].most_common() if k not in J[pool]]
    q = f'''The sound list of a painted 2D fantasy game, {W[pool]}. One name = one recording that has to be found or made, so the list stays as short as it can while the pictures still sound right.
An AI has read 20,000 things of the game. Where nothing on the list fitted it wrote a name of its own; they stand below with how often. Many mean the same sound in other words.
Say which NEW sounds the list needs. Gather the names that mean about the same sound and judge the whole group:
- needed: together about 8 or more things ask for it, and no listed sound is near enough that a player would accept it at a glance;
- or fewer, when it is so special that every listed sound would be plainly wrong and it comes back at least 4 times;
- everything else is left to its nearest listed sound: do not name it.
A new name is short, plain, what is heard, in the style of the list, general enough for its whole group. Never a noise of a human mouth or throat.
Answer with only one JSON list: {{"name": "<new name>", "group": "<one of: {' | '.join(POOLS[pool])}>", "about": <how many ask for it, added up>, "covers": ["<three to six of the names>"]}}

LIST
{show(POOLS[pool])}

NAMES
''' + '; '.join(f'{k} ({n})' for k, n in N)
    a, usd = p.r.call(q, 'medium'); save(f'/raw/close-{pool}.json', a); return pool, len(N), usd, a
def mapping(pool, N, L):
    q = f'''The closed sound list of a painted 2D fantasy game, {W[pool]}. For every name below give the sound of the LIST a player would accept in its place: the nearest in what is heard (hard or soft, wet or dry, metal or wood, one blow or going on). A noise of a human mouth or throat: "". When truly nothing comes near: "" as well, silence is better than a wrong sound.
Answer with only one JSON list, a pair for every name: [["<name exactly>", "<name from the LIST exactly>"], …]

LIST
{show(L)}

NAMES
''' + '\n'.join(N)
    a, usd = p.r.call(q, 'low'); return pool, N, {x[0]: x[1] for x in a if len(x) == 2}, usd
if MODE == 'propose':
    with cf.ThreadPoolExecutor(2) as T:
        for pool, n, usd, a in T.map(propose, POOLS): print('\n', pool, n, 'names', round(usd, 2), 'USD', len(a), 'new:', '; '.join(f"{x['name']} {x['about']}" for x in a))
if MODE == 'map':
    jobs = []
    for pool in POOLS:
        for x in json.load(open(H + f'/raw/close-{pool}.json')):
            if x['name'] not in p.OK['work' if pool == 'sounds' else 'heard'] and x['name'] not in G[pool].setdefault(x['group'], []): G[pool][x['group']].append(x['name']); POOLS[pool][x['group']] = [*POOLS[pool][x['group']], x['name']] if x['name'] not in POOLS[pool][x['group']] else POOLS[pool][x['group']]
        flat = {y for v in POOLS[pool].values() for y in v}; J[pool].update({k: k for k in C[pool] if k in flat}); N = [k for k in C[pool] if k not in J[pool]]; jobs += [(pool, N[i:i + 170], POOLS[pool]) for i in range(0, len(N), 170)]
    save('/grown.json', G); bad = []; usd = 0; print(len(jobs), 'calls', flush=True)
    with cf.ThreadPoolExecutor(5) as T:
        for f in cf.as_completed([T.submit(mapping, *j) for j in jobs]):
            pool, N, a, u = f.result(); usd += u; flat = {y for v in POOLS[pool].values() for y in v}
            for k in N:
                if a.get(k, 0) == '' or a.get(k) in flat: J[pool][k] = a[k]
                else: bad.append((k, a.get(k)))
            save('/raw/joined.json', J)
    print(round(usd, 2), 'USD; not placed', len(bad), bad[:12])
if MODE == 'count':
    U = {'sounds': collections.Counter(), 'ambience': collections.Counter()}; by = collections.defaultdict(collections.Counter); E = collections.defaultdict(list); left = collections.Counter()
    def see(x, i, kind):
        for k, v in x.items():
            if k == 'skills': [see(y, i, kind) for y in v]
            elif k in p.OPEN:
                for y in (v if isinstance(v, list) else [v]):
                    pool = 'sounds' if k in join.EFF else 'ambience'
                    if y.startswith('new: '): y = J[pool].get(y[5:]); left[pool] += y is None
                    if y: U[pool][y] += 1; by[pool + '/' + y][kind] += 1; E[pool + '/' + y].append(i)
    for f in glob.glob(p.O + '/*/*.json'): [see(x, x['id'], f.split('/')[-2]) for x in json.load(open(f))]
    save('/raw/uses.json', {k: {'n': sum(v.values()), 'by': v, 'ids': E[k]} for k, v in by.items()}); print('left', dict(left))
    for pool in POOLS:
        L = [y for v in POOLS[pool].values() for y in v]; new = {y for v in G[pool].values() for y in v}; print('\n', pool, len(L), 'names', sum(U[pool].values()), 'uses; off list', set(U[pool]) - set(L)); print('NEW', '; '.join(f'{y} {U[pool][y]}' for y in sorted(new, key=lambda y: -U[pool][y]))); print('OLD, under 12:', '; '.join(f'{y} {U[pool][y]}' for y in sorted(set(L) - new, key=lambda y: U[pool][y]) if U[pool][y] < 12))
