"""Bigger idea pools for the whole table, from the same research readings as E-0639 (Fire Emblem Heroes, chat stickers, the census of Live A Hero, NIKKE and FGO, the books of trades), in fewer words.
  python3 -B grow.py feel | work | fighters | blows  -> pool/*.json (E-0639's ideas first, then the new ones)"""
import collections, concurrent.futures as cf, glob, json, os, random, sys
HERE = os.path.dirname(os.path.abspath(__file__)); O = glob.glob(HERE + '/../E-0639-*')[0]; sys.path.insert(0, O); import pool, pool_calm as PC, pool_work as PW, pool_blows as PB
S = pool.S; P = S.P; os.makedirs(HERE + '/pool', exist_ok=True); J = lambda f: json.load(open(f)); old = lambda f: J(f'{O}/pool/{f}.json')
def save(f, d): json.dump(d, open(f'{HERE}/pool/{f}.json', 'w'), indent=0, ensure_ascii=False)
SHORT = '\nEach idea is ONE thing in 4 to 9 plain words, a verb and what it is done to or with, that an artist can draw and several different people could make their own: "hides behind the shield, one eye peeking". Leave the rest of the body to the artist. Safe for work.'
def sysfor(f): return (pool.SYS if f in pool.WHAT else PC.SYS).split('Each idea is one plain phrase')[0].rstrip() + SHORT
HINT = {'leisure': 'Spread the pleasures wide: games of skill and chance, snacks, drinks, sweets, music, handcrafts, small animals and insects, plants, books and maps, tricks, collecting, grooming, dancing, vanity, daydreaming, sports, vices, childish joys, secret softness.', 'rest': 'Only what they carry on the road or would find on the way.', 'surprised': 'Their clothes are torn; leave the tears to the artist, give the body: hit, startled, guarding, clutching, still fighting, a little daring.'}
def feel(f, n=5):
    A = [dict(x, src='E-0639') for x in old(f)]; L = pool.lines(f) if f in pool.WHAT else PC.D[f][1]; W = pool.WHAT[f] if f in pool.WHAT else PC.D[f][0]
    for k in range(n):
        r = random.Random(f'{f}{k}'); see = r.sample(L, min(220, len(L)))
        msg = f'THE POSE: {W}\n{HINT.get(f, "")}\n\nWHAT THE READER SAW ({len(see)}):\n' + '\n'.join('- ' + l for l in see) + f'\n\nALREADY IN THE COLLECTION ({len(A)}); every new idea is something else:\n' + '\n'.join('- ' + x['idea'] for x in A) + '\n\nReply with 60 new ideas, one JSON object on ONE line each: {"tone": "one word", "idea": "..."}.'
        def ask(): q = P.lastjson(P.ask(sysfor(f), msg, effort='low', writes=False)[0], 60); assert all(x.get('idea') for x in q); return q
        A += P.tries(ask, f'{f} {k}'); save(f, A)
    return f, len(A)
BUILD = {'mage': ('Mage at the Mage Tower', 'a mage of the company makes magic goods there: reads the stars, charges crystals and orbs, stirs a glowing cauldron, copies runes, tames a flying book, binds a spark in a jar, enchants a blade or a ring, feeds a floating flame'),
 'priest': ('Priest at the Shrine', 'a priest of the company carves and blesses wooden charms there and tends the shrine: rings the bell, lights candles and incense, ties prayer ribbons, pours water over the stone, carves a small spirit, sweeps the steps, blesses a kneeling visitor'),
 'punisher': ('Punisher at the Pillory Hall', 'a fighter of the company keeps the thralls in the pillories meek there: shuts and locks the board, hoists a chain, cracks a whip, throws a rotten cabbage, tickles, scolds, stares down, drags in a sack-headed newcomer; stern, never bloody. The thrall is a dark silhouette, a grown adult, who answers with the whole body'),
 'overseer': ('Overseer at the Watchtower', 'a marksman of the company watches over the thralls from the top of a stone tower: leans over the parapet, looks through a spyglass, blows a horn, rings the alarm bell, points out a shirker, loads the big mounted crossbow, sweeps a lantern, whistles through the fingers, whips a flag about'),
 'gladiator': ('Gladiator at the Colosseum', 'a thrall who fights for the crowd there: salutes the stands, plays to the crowd, rattles the gate, clashes a sword on a shield, stands on a beaten foe, swings a net; the foe, when there is one, is a dark silhouette, a grown adult, never bleeding'),
 'marksman': ('Marksman at the Tournament Grounds', 'a thrall who shoots and throws for the gentry there: splits an apple on a post, hits the round straw target, shoots backwards over the shoulder, spins the weapon, pulls the arrow out of the bullseye, bows to the stands')}
def work():
    D = old('work'); W = PW.W; T = PW.T; SY = PW.SYS.split('Each picture is one plain phrase')[0].rstrip() + '\nEach picture is ONE thing in 4 to 10 plain words that an artist can draw; leave the rest of the body to the artist. In work done to or with another person (intimidation, negotiation, leadership, the doctor), that person is a dark silhouette, named in the phrase. Safe for work, nobody bleeding.'
    def go(ts):
        r = random.Random(ts[0]); see = r.sample(PW.L, min(150, len(PW.L))); jobs = '\n'.join(f'- {t}: ' + '; '.join(r.sample(W[t], min(24, len(W[t])))) for t in ts) if ts[0] in W else '\n'.join(f'- {t} ({BUILD[t][0]}): {BUILD[t][1]}' for t in ts); have = '\n'.join(f"- {t}: {x['a']} / {x['b']}" for t in ts for x in D.get(t, []))
        n = 40; msg = f'THE TRADES, and what people in them do:\n{jobs}\n\nWHAT THE READER SAW IN THE OLD BOOKS (all trades, {len(see)}):\n' + '\n'.join(f"- {x['trade']}, {x['tool']}: {x['pose']} [{x['idea']}]" for x in see) + (f'\n\nALREADY IN THE COLLECTION; every new one is something else:\n{have}' if have else '') + f'\n\nReply with {n} new movements for each of the {len(ts)} trades ({", ".join(ts)}), one JSON object on ONE line each: {{"trade": "...", "a": "the start", "b": "the finish"}}.'
        def ask():
            q = P.lastjson(P.ask(SY, msg, effort='low', writes=False)[0], n * len(ts)); c = collections.Counter(x['trade'] for x in q); assert all(c[t] >= n - 3 for t in ts), c; return q
        return P.tries(ask, '+'.join(ts))
    G = [T[i:i + 2] for i in range(0, len(T), 2)] + [['mage', 'priest'], ['punisher', 'overseer'], ['gladiator', 'marksman']]; O2 = {t: list(D.get(t, [])) for g in G for t in g}
    with cf.ThreadPoolExecutor(4) as ex:
        for q in ex.map(go, G): [O2[x['trade']].append({'a': x['a'], 'b': x['b']}) for x in q]
    save('work', O2); print({t: len(v) for t, v in O2.items()})
THEME = {'idle': ['with the weapon or tool', 'with clothes, hair, ears, tail, horns or jewels', 'habits and small vanities, empty-handed'], 'sad': ['with a thing in the hands', 'hiding, folding up, turning away', 'proud or funny people being sad'], 'leisure': ['games, tricks, sports and music', 'food, drink, plants and small animals', 'crafts, collections, books, vanity, childish and secret joys'], 'rest': ['asleep in odd ways', 'eating, drinking, washing, mending on the road', 'sore, out of breath, too tired to move, cooling down or warming up'], 'talk': ['telling, bragging, joking, acting it out', 'confiding, pleading, comforting, confessing, shy', 'ordering, bargaining, teaching, arguing, with a thing in the hand'], 'angry': ['cold, polite or silent anger', 'hot, loud, comic rage', 'sulking, offended, protective, with their own things'], 'surprised': ['knocked about, falling, flying, tumbling', 'guarding, clutching, still fighting on', 'startled, embarrassed or caught out in torn clothes'], 'celebrate': ['quiet, private or dignified joy', 'dancing, leaping, wild joy', 'with their own weapon, tool, food, drink or clothes']}
def more(z, n=3):
    """the pool was still too small: hundreds of people drew the same lines. Three themes a pose, side by side"""
    f, k = z; th = THEME[f][k]; A = J(f'{HERE}/pool/{f}.json'); N = []; L = pool.lines(f) if f in pool.WHAT else PC.D[f][1]; W = pool.WHAT[f] if f in pool.WHAT else PC.D[f][0]
    for j in range(n):
        see = random.Random(f'{f}{k}{j}').sample(L, min(120, len(L)))
        msg = f'THE POSE: {W}\n{HINT.get(f, "")}\nTHIS TIME ONLY: {th}.\n\nWHAT THE READER SAW ({len(see)}):\n' + '\n'.join('- ' + l for l in see) + f'\n\nALREADY IN THE COLLECTION; every new idea is something else, not the same thing in other words:\n' + '\n'.join('- ' + x['idea'] for x in A + N) + '\n\nReply with 60 new ideas, one JSON object on ONE line each: {"tone": "one word", "idea": "..."}.'
        def ask(): q = P.lastjson(P.ask(sysfor(f), msg, effort='low', writes=False)[0], 60); assert all(x.get('idea') for x in q); return q
        N += [dict(x, src=th) for x in P.tries(ask, f'{f} {k} {j}')]
    json.dump(N, open(f'{HERE}/pool/more-{f}-{k}.json', 'w'), indent=0, ensure_ascii=False)
def mores():
    with cf.ThreadPoolExecutor(8) as ex: list(ex.map(more, [(f, k) for k in range(3) for f in THEME if not os.path.exists(f'{HERE}/pool/more-{f}-{k}.json')]))
    for f in THEME:
        A = J(f'{HERE}/pool/{f}.json'); ws = lambda s: frozenset(w.rstrip('s') for w in s.lower().replace(',', ' ').split() if len(w) > 3); S2 = [ws(x['idea']) for x in A]
        for k in range(3):
            for x in J(f'{HERE}/pool/more-{f}-{k}.json'):
                w = ws(x['idea']); 
                if w and max(len(w & o) / len(w | o) for o in S2 if o) < .5: A.append(x); S2.append(w)
            os.remove(f'{HERE}/pool/more-{f}-{k}.json')
        save(f, A); print(f, len(A))
def fighters(n=40):
    """2,017 fighters share four buildings: two more helpings for each"""
    A = J(HERE + '/pool/work.json'); SY = PW.SYS.split('Each picture is one plain phrase')[0].rstrip() + '\nEach picture is ONE thing in 4 to 10 plain words that an artist can draw; leave the rest of the body to the artist. Somebody else in the picture is a dark silhouette, named in the phrase, always a grown adult. Safe for work, nobody bleeding.'
    def go(t):
        for k in range(2):
            see = random.Random(t + str(k)).sample(PW.L, min(150, len(PW.L)))
            msg = f'THE JOB: {BUILD[t][0]}. {BUILD[t][1][0].upper() + BUILD[t][1][1:]}.\nHundreds of different people do this job, from a jolly brute to an icy lady, each in their own way: go far beyond the usual movements, with every thing such a place could hold.\n\nWHAT THE READER SAW IN THE OLD BOOKS (all trades, {len(see)}):\n' + '\n'.join(f"- {x['trade']}, {x['tool']}: {x['pose']} [{x['idea']}]" for x in see) + '\n\nALREADY IN THE COLLECTION; every new one is something else:\n' + '\n'.join(f"- {x['a']} / {x['b']}" for x in A[t]) + f'\n\nReply with {n} new movements, one JSON object on ONE line each: {{"a": "the start", "b": "the finish"}}.'
            def ask(): q = P.lastjson(P.ask(SY, msg, effort='low', writes=False)[0], n); assert all(x.get('a') and x.get('b') for x in q); return q
            A[t] += P.tries(ask, f'{t} {k}')
    with cf.ThreadPoolExecutor(4) as ex: list(ex.map(go, ['mage', 'priest', 'punisher', 'overseer']))
    save('work', A); print({t: len(v) for t, v in A.items()})
def blows():
    D = old('blows'); SY = PB.SYS.split('Each picture is one plain phrase')[0].rstrip() + '\nEach picture is ONE thing in 4 to 10 plain words that an artist can draw and anyone with such a weapon could make their own. Leave the rest of the body to the artist. Safe for work.'
    def go(f):
        A = list(D[f]); L = [f"{x['moment']}, {x['level']}: {x['pose']} [{x['idea']}]" for x in PB.A if any(x['weapon'].startswith(w) for w in PB.FAM[f])]
        for k in range(2):
            see = random.Random(f'{f}{k}').sample(L, min(170, len(L)))
            msg = f'THE WEAPONS: {f}\n{PB.ODD if "odd" in f else ""}\nWHAT THE READER SAW ({len(see)}):\n' + '\n'.join('- ' + l for l in see) + '\n\nALREADY IN THE COLLECTION; every new blow is something else:\n' + '\n'.join(f"- {x['windup']} / {x['attack']}" for x in A) + '\n\nReply with 45 new blows, one JSON object on ONE line each: {"windup": "...", "attack": "..."}.'
            def ask(): q = P.lastjson(P.ask(SY, msg, effort='low', writes=False)[0], 45); assert all(x.get('windup') and x.get('attack') for x in q); return q
            A += P.tries(ask, f'{f} {k}')
        return f, A
    with cf.ThreadPoolExecutor(3) as ex: R = dict(ex.map(go, PB.FAM))
    save('blows', R); print({f: len(v) for f, v in R.items()})
if __name__ == '__main__':
    if sys.argv[1] == 'feel':
        with cf.ThreadPoolExecutor(4) as ex: print(list(ex.map(feel, sys.argv[2:] or ['idle', 'sad', 'leisure', 'rest', 'talk', 'angry', 'surprised', 'celebrate'])))
    else: {'work': work, 'blows': blows, 'fighters': fighters, 'more': mores}[sys.argv[1]]()
