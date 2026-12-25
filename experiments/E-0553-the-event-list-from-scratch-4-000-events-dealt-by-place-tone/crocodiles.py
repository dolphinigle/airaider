"""True crocodiles among the planned dragonkin men (D-1103 point 2512): about 6 of 100 over ALL dragonkin men of the plans, changed only in pictures that are not drawn yet. MEN ONLY (the designer): never a woman, and behind only where the story has men.
python3 crocodiles.py ask -> table/art/recast/crocNN.jsonl (Opus chooses who) ; put -> writes them into run/ and rest/ (people, and the painter's choices behind) ; count"""
import collections, glob, json, os, random, sys
from concurrent.futures import ThreadPoolExecutor
import art_lean as A
from recast import FILES, O
DRAWN = set(json.load(open('table/art/drawn.json'))); E = {f'{e["id"]}-{k + 1}': (e, c) for e in A.everything() for k, c in enumerate(e.get('cards') or [e])}
RS = {f: A.load(f) for f in FILES}; LIVE = [r for f in FILES for r in RS[f] if r['id'] in E]
men = lambda L: [(f'{r["id"]}.{i}', r, p) for r in L for i, p in enumerate(r['people']) if p[1] == 'dragonkin' and p[2] == 'man']
Q = '''Some of the dragonkin men in our event pictures are to be true crocodiles: a crocodile man, no dragon, with a long, broad, heavy snout, bony ridges, no horns, no hair and a heavy ridged tail. Below are planned dragonkin men: id | who he is | his build now | the picture's tone | who else is in it | the story.

Choose about {n} of these {m}. A crocodile man is cool and dangerous: a sellsword, a hunter, a guard, a pit fighter, a raider, a sailor, a smith or miner, a proud or silent man, a strong thrall. Choose the men the picture gains by, spread over the whole list and over many kinds of roles. Leave the cooks, the fools and the butts of a joke, a man who is a relative of another dragonkin in the story, and every man whose story gives him horns, hair, wings, fire or a dragon's nature.

For each give his look: "crocodile", then his scales, his belly or throat, and his tail, 8 to 16 words: "crocodile, dark olive scales, a pale yellow belly, a heavy ridged tail". The whole range of colours a crocodile could have in a colourful fantasy game (olive, moss green, swamp brown, charcoal, black, slate blue, deep teal, sand, rust red, bone white ..), no two neighbours alike. And his build: "bara" (huge muscles) for nearly all; "musclegut" (huge muscles and a big round belly) for about one in eight, where it suits him.

One JSON line each, nothing else: {{"id":"...","kind":"crocodile, ...","build":"bara"}}

'''
if __name__ == '__main__':
    U = men([r for r in LIVE if r['id'] not in DRAWN]); a = men(LIVE); goal = round(.06 * len(a)); print(len(a), 'dragonkin men,', len(U), 'undrawn, goal', goal)
    if sys.argv[1] == 'ask':
        N = 5; T = [U[k::N] for k in range(N)]
        def ask(k):
            f = f'{O}croc{k + 1:02}.jsonl'
            if os.path.exists(f): return
            line = lambda i, r, p: f'{i} | {p[0]} | {p[3]} | {r["tone"]} | {"; ".join(f"{q[0]} ({q[1]} {q[2]})" for q in r["people"] if q is not p) or "nobody"} | {E[r["id"]][1]["title"]}: {E[r["id"]][1]["text"]}'
            t, c = A.ask('You are the art director of a fantasy RPG.', Q.format(n=round(goal / N), m=len(T[k])) + '\n'.join(line(*x) for x in T[k]), 'medium', 1500, writes=False); ids = {x[0] for x in T[k]}
            L = [x for x in A.lines(t) if x.get('id') in ids and x['kind'].startswith('crocodile, ') and 'tail' in x['kind'] and x['build'] in A.BODY]
            open(f, 'w').write('\n'.join(json.dumps(x, ensure_ascii=False) for x in L) + '\n'); print(k + 1, len(L), 'of', len(T[k]), c, 'tokens', flush=True)
        with ThreadPoolExecutor(N) as ex: list(ex.map(ask, range(N)))
    if sys.argv[1] == 'put':
        N = {x['id']: x for f in sorted(glob.glob(O + 'croc*.jsonl')) for x in A.load(f)}; R = random.Random(2508); c = collections.Counter()
        kinds = lambda L: [(o, r) for r in L if E[r['id']][1].get('v') != 2 for o in r['others'] if isinstance(o, list) and o[0] == 'dragonkin']; every = sum(len(o[1].split(', ')) for o, _ in kinds(LIVE))
        for i, r, p in U:
            if i in N: p[4], p[3] = N[i]['kind'], N[i]['build']; c[p[3]] += 1
        free = [o for o, r in kinds([r for r in LIVE if r['id'] not in DRAWN]) if 'crocodile' not in o[1] and not any(p[4].startswith('crocodile') for p in r['people'])]; have = sum('crocodile' in o[1] for o, _ in kinds(LIVE))
        for o in R.sample(free, max(0, round(.06 * every) - have)): k = o[1].split(', '); k[-1] = 'crocodile'; o[1] = ', '.join(k); c['behind'] += 1  # one of the three or four the painter picks from
        for f in FILES: open(f, 'w').write('\n'.join(json.dumps(r, ensure_ascii=False) for r in RS[f]) + '\n')
        print(dict(c))
    cr = [p for _, _, p in men(LIVE) if p[4].startswith('crocodile')]; b = [k for r in LIVE if E[r['id']][1].get('v') != 2 for o in r['others'] if isinstance(o, list) and o[0] == 'dragonkin' for k in o[1].split(', ')]
    assert not [r['id'] for r in LIVE for p in r['people'] if p[2] == 'woman' and p[4].startswith('crocodile')] + [r['id'] for r in LIVE if E[r['id']][1].get('v') == 2 and 'crocodile' in str(r['others'])], 'crocodiles are men only'
    print('crocodiles', len(cr), 'of', len(a), f'= {100 * len(cr) / len(a):.1f}%', dict(collections.Counter(p[3] for p in cr)), '| behind', b.count('crocodile'), 'of', len(b), f'= {100 * b.count("crocodile") / len(b):.1f}%', '| in drawn pictures', sum(p[4].startswith('crocodile') for _, _, p in men([r for r in LIVE if r['id'] in DRAWN])))
