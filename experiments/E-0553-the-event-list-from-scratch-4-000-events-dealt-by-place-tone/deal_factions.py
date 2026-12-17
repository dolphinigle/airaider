# E-0553: the factions' first-time events (D-1103 point 1657): 9 factions x 10 firsts, told 4 ways (favour 10), 3 ways (the first ones most
# games reach: the race blueprint, the recruit at 20, the gift at 40) or 2. python3 deal_factions.py -> deals-factions.jsonl (225 tellings).
import json, random, collections, os
here = os.path.dirname(os.path.abspath(__file__)); R = random.Random(1657); src = open(here + '/deal.py').read(); ns = {'__file__': here + '/deal.py'}; exec(src[:src.index('# The races are even')], ns)
N, PL = ns['N'], ns['PL']; BW = json.load(open(here + '/../E-0516-event-concepts-the-full-list-2-000-by-family-with-variations/body-weights.json'))
WHAT = {'quests': (4, 3, 'the company has earned enough favour (10) that the faction sends its first quest, this week'), 'race': (3, 3, 'the faction sends its search blueprint: how to find more of its people'), 't5': (2, 5, 'the faction sends the blueprint of the best upgrade for one building'),
        'recruit20': (3, 3, 'one of its own people comes to join the company: able'), 'recruit80': (2, 3, 'one of its own people comes to join: skilled'), 'recruit320': (2, 4, 'one of its own people comes to join: one of its best'), 'recruit1000': (2, 4, 'one of its own people comes to join: a legend at home'),
        'gift40': (3, 3, 'a first gift of goods, items or gold (the game rolls which)'), 'gift160': (2, 4, 'a big gift (the game rolls which)'), 'gift640': (2, 5, 'a gift fit for a ruler (the game rolls which)')}
rows = [(f, w, k) for f in N['factions'] for w in WHAT for k in range(WHAT[w][0])]; R.shuffle(rows); n = len(rows)
def bag(xs):
    out = []
    while len(out) < n: ys = list(xs); R.shuffle(ys); out += ys
    return out
places = bag([p['id'] for p in PL if p['where'] != 'quest'])
tones, kinds, lights, frames = (bag(ns[x]) for x in ('TONES', 'SHAPES', 'LIGHTS', 'FRAMES')); others = bag([1] * 8 + [2] * 7 + [3] * 3); g4 = bag(['man', 'woman']); dealt = collections.Counter()
def person(race=None, g=None):
    if not race:
        need = {(x, r): dealt[x, r] / (.5 if (x, r) == ('woman', 'orc') else 1) for x in ('man', 'woman') for r in N['races']}; low = min(need.values()); g, race = R.choice([x for x in need if need[x] <= low + 1]); dealt[g, race] += 1
    w = BW[f'{race}-{g}']; return {'gender': g, 'race': race, 'build': R.choices(list(w), weights=list(w.values()))[0]}
out = [{'id': f"FE-{f['id']}-{w}-{'abcd'[k]}", 'faction': f['id'], 'what': w, 'happens': WHAT[w][2], 'star': WHAT[w][1], 'place': places[i], 'tone': tones[i], 'kind': kinds[i], 'light': lights[i], 'frame': frames[i],
        'people': [person(f['race'], g4[i])] + [person() for _ in range(others[i])]} for i, (f, w, k) in enumerate(rows)]
out.sort(key=lambda x: x['id']); open(here + '/deals-factions.jsonl', 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in out))
print(n, 'tellings', len({x['place'] for x in out}), 'places', collections.Counter(x['people'][0]['gender'] for x in out))
