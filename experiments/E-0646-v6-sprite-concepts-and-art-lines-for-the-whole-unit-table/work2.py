"""The work pictures, third time (the designer, 2026-12-28): the fighters' buildings were one picture each (pillory 90%). Half of the fighters at the building, half practising; everybody else three quarters at the building, one quarter at another honest job.
  RUN=1 python3 -B work2.py grow | pilot | show"""
import collections, concurrent.futures as cf, glob, json, os, random, re, sys
if os.environ.get('OLD'): sys.path[0] = glob.glob(os.environ['OLD'] + '/experiments/E-0646-*')[0]   # a sparse checkout: the old scripts of a full one, read only
import table as T, work as K
HERE = os.path.dirname(os.path.abspath(__file__)); P = T.P; SHARE = {'fighter': .5, 'job': .75}
BUILD = {
 'punisher': ('the Pillory Hall', 'a yard where the melee fighters of the company punish thralls and frighten them into obedience. The punishment is anything stern, inventive and a little funny: useless hard labour, tests of balance and patience, a contest of stares, shows of strength, shame, noise, water, heights, waiting. The pillory itself is only one old thing in a corner of the yard.', 'melee fighters training: drills, forms, dummies, sparring, strength, footwork, tricks, care of their own weapon'),
 'overseer': ('the Watchtower', 'a tall tower and the guard posts round it, where the ranged fighters of the company guard and punish the thralls and keep watch: looking far with field glasses and other instruments, keeping guard over thralls, inspecting them, warning and punishing shirkers from afar, signals, reports, the long bored hours of the watch, the big engines and birds of the tower.', 'archers, gunners and throwers training: targets, trick shots, loading, aiming, making and mending arrows, bolts, shot and throwing blades, care of their own weapon'),
 'priest': ('the Shrine', 'the holy place of the company, where spirit people make candles, incense, holy water, charms and spirit essence, keep the bees, and deal with the other world: spirits, ghosts, ancestors, omens, blessings, curses, exorcisms, offerings, healing.', 'spirit people at their own art, each by their own faith: calling, bargaining with and commanding spirits, trances, prayer, healing light, totems, bones, beasts of the spirit world'),
 'mage': ('the Mage Tower', 'the workshop of the mages, where they make scrolls, wands, runestones, potions and bottled essences of fire, frost, lightning and shadow, and enchant things.', 'mages at their own magic: studying, reading, channelling, meditating, conjuring, spell practice, experiments that go right or slightly wrong, stars, circles, familiars, floating books, each with their own element'),
 'gladiator': ('the Colosseum', 'where thralls fight for the crowd against people, beasts and machines, and put on a show.', 'arena thralls training: drills, dummies, weights, sparring, balance, showmanship, care of their own weapon'),
 'marksman': ('the Tournament Grounds', 'where thralls shoot and throw for the gentry: targets of every kind, contests, stunts, bets, games of skill.', 'thralls who shoot and throw, training: aim, loading, trick shots, making and mending arrows and blades, care of their own weapon')}
MISC = 'other honest jobs that a big company of mercenaries always needs somebody for, away from the usual workplace: hauling, fetching, cleaning, repairs, building, errands, the stores, the yard, the gate, the road, the animals, the laundry, the garden, the harvest, the weather'
SY = open(HERE + '/work2.md').read().split('WHERE THEY ARE')[0]
def pool(): return json.load(open(HERE + '/pool/work2.json')) if os.path.exists(HERE + '/pool/work2.json') else {}
def grow(n=60):
    D = pool(); WANT = lambda k: 420 if k == 'misc out' else 240; J = [(f'{t} {w}', (f'{b[0][0].upper() + b[0][1:]}: {b[1]}' if w == 'station' else b[2])) for t, b in BUILD.items() for w in ('station', 'out')] + [('misc out', MISC)]; J = [j for j in J if len(D.get(j[0], [])) < WANT(j[0]) - 30]
    def go(z):
        k, d = z; L = list(D.get(k, []))
        while len(L) < WANT(k) - 30:
            def ask():
                q = P.lastjson(P.ask(SY, f'THE WORK: {d}\n\nFill a book of ideas for the artists, for hundreds of different people, from a jolly brute to an icy lady. One idea is 5 to 14 plain words: what they do, with what, to whom, as a movement seen twice. Go far; think of every fantasy role-playing game, castle, circus, army camp and old print you know. Two ideas that would look alike count as one. Nobody bleeds, whips themselves, rides or runs away; no young people or young animals.' + ('\n\nALREADY IN THE BOOK:\n' + '\n'.join('- ' + x for x in L) if L else '') + f'\n\nReply with {n} new ideas, each on ONE line: {{"see": "..."}}.', effort='low', writes=False)[0], n); return [x['see'] for x in q]
            L += P.tries(ask, k)
        return k, L
    with cf.ThreadPoolExecutor(8) as ex:
        for k, L in ex.map(go, J): D[k] = L; json.dump(D, open(HERE + '/pool/work2.json', 'w'), indent=1, ensure_ascii=False)
    print({k: len(v) for k, v in D.items()})
def row(s):
    r = T.get(s)[0]; return json.dumps({'id': s, 'name': r['name'], 'who': r['twist'], 'job': r.get('work', ''), 'gear': r['kit'], **({'restraints': T.get(s)[1].get('res', '')} if r['kind'] == 'thrall' else {})}, ensure_ascii=False)
def bad(x):
    o = x['other'].strip(); b = [f for f in ('a', 'b') if not 6 <= K.N(x[f]) <= 21] + ([] if 2 <= K.N(x['work']) <= 11 else ['work']) + (['where'] if x['where'] not in ('station', 'out') else []) + (['young'] if T.YOUNG.search(' '.join((x['a'], x['b'], o))) else [])
    if o and not K.both(o, x['a'], x['b']): b.append('other in both, same word')
    return b
def write(ids, seed):
    D = pool(); t = T.trade(T.get(ids[0])[0]); r = random.Random(f'{seed}{ids[0]}'); f = t in BUILD; n = round(len(ids) * SHARE['fighter' if f else 'job'])
    if f: head = f'THE STATION is {BUILD[t][0]}: {BUILD[t][1]}\nOUT is {BUILD[t][2]}.\n'; I = r.sample(D[t + ' station'], 9) + r.sample(D[t + ' out'], 9)
    else: head = f"THE STATION is each person's own workplace, at their own \"job\".\nOUT is {MISC}.\n"; I = r.sample(D['misc out'], 9)
    r.shuffle(I); msg = head + f'\nTHIS BATCH: {len(ids)} people, {n} at the station and {len(ids) - n} out.\n' + '\n'.join(map(row, ids)) + '\n\nIDEAS:\n' + '\n'.join('- ' + x for x in I) + '\n\nReply with one JSON object per character, in this order, each on ONE line: {"id", "where", "work", "a", "b", "other"}.'
    def go():
        q = P.lastjson(P.ask(open(HERE + '/work2.md').read(), msg, effort='low', writes=False)[0], len(ids)); assert [x['id'] for x in q] == ids, 'ids'; m = [(x['id'], bad(x)) for x in q if bad(x)]; assert not m, m[:3]; c = sum(x['where'] == 'station' for x in q); assert abs(c - n) <= 1, ('station', c, n); return q
    return P.tries(go, f'{t} {ids[0]}')
if __name__ == '__main__':
    a = sys.argv[1]
    if a == 'grow': grow()
    if a == 'pilot':
        dr = lambda s: os.path.exists('/mnt/work/airaider-splash/pages/pose10/out/' + s.replace('/', '--') + '.png'); G = collections.defaultdict(list); [G[T.trade(T.get(s)[0])].append(s) for s in sorted(K.A) if not dr(s)]; r = random.Random(28); B = []
        for t in ('punisher', 'overseer', 'priest', 'mage'): B.append(r.sample(G[t], 10))
        J = sorted(t for t in G if t not in BUILD); r.shuffle(J); B.append([r.choice(G[t]) for t in J[:12]])
        with cf.ThreadPoolExecutor(5) as ex: Q = list(ex.map(lambda b: write(b, 1), B))
        json.dump(Q, open(HERE + '/work2-pilot.json', 'w'), indent=1, ensure_ascii=False)
        for q in Q:
            print('\n##', T.trade(T.get(q[0]['id'])[0]))
            for x in q: print(f"{T.get(x['id'])[0]['name']} [{x['where']}] {x['work']} | {x['a']} | {x['b']} | {x['other']}")
