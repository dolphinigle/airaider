# E-0553: the 280 "one of each" events (D-1103 point 1656): every race x gender as a merc and as a captive, and every relic subtype, at 2-5 stars.
# One telling each. python3 deal_gifts.py -> deals-gifts.jsonl. Every orc woman is in (the designer: "this is an exception, they get everything"); the half lean holds for the others in the picture.
import json, random, collections, os
here = os.path.dirname(os.path.abspath(__file__)); R = random.Random(1656); src = open(here + '/deal.py').read()
ns = {'__file__': here + '/deal.py'}; exec(src[:src.index('# The races are even')], ns)                          # the same tones, kinds, frames, lights and places
N, PL = ns['N'], ns['PL']; BW = json.load(open(here + '/../E-0516-event-concepts-the-full-list-2-000-by-family-with-variations/body-weights.json'))
SUB = {'Furniture': ['Chair', 'Table', 'Storage', 'Bed', 'Lighting'], 'Clothing': ['Cape', 'Hat', 'Boots', 'Gloves', 'Clothes', 'Accessory'],
       'Metalwork': ['Melee Weapon', 'Ranged Weapon', 'Firearm', 'Armour', 'Restraints', 'Tool', 'Tableware', 'Contraption'], 'Baubles': ['Valuables', 'Curio', 'Ingredient', 'Potion', 'Material'],
       'Literature': ['Scroll', 'Map', 'Book', 'Journal', 'Recipes'], 'Artwork': ['Painting', 'Statue', 'Tapestry', 'Instruments', 'Trophy']}   # engine/data/content.ts RELIC_SUBTYPES
G = [{'kind': k, 'race': r, 'gender': g} for k in ('merc', 'captive') for r in N['races'] for g in ('man', 'woman')] + [{'kind': 'relic', 'type': t, 'subtype': x} for t, xs in SUB.items() for x in xs]
rows = [(g, star) for g in G for star in (2, 3, 4, 5)]; R.shuffle(rows); n = len(rows)
def bag(xs):
    out = []
    while len(out) < n: ys = list(xs); R.shuffle(ys); out += ys
    return out
home = [p['id'] for p in PL if p['where'] != 'quest']; tones, kinds, lights, frames, places = (bag(x) for x in (ns['TONES'], ns['SHAPES'], ns['LIGHTS'], ns['FRAMES'], home))
others = bag([0] * 8 + [1] * 7 + [2] * 5); dealt = collections.Counter()
def person(race=None, g=None):
    if not race:
        need = {(g2, r): dealt[g2, r] / (.5 if (g2, r) == ('woman', 'orc') else 1) for g2 in ('man', 'woman') for r in N['races']}; low = min(need.values()); g, race = R.choice([x for x in need if need[x] <= low + 1]); dealt[g, race] += 1
    w = BW[f'{race}-{g}']; return {'gender': g, 'race': race, 'build': R.choices(list(w), weights=list(w.values()))[0]}
out = []
for i, (g, star) in enumerate(rows):
    ppl = ([] if g['kind'] == 'relic' else [person(g['race'], g['gender'])]) + [person() for _ in range(others[i])]
    out.append({'id': f'G{i + 1:03d}', 'star': star, 'side': 'good', 'source': 'one of each', 'trigger': None, 'gives': g,
                'tellings': [{'who': 'any', 'place': places[i], 'tone': tones[i], 'kind': kinds[i], 'light': lights[i], 'frame': frames[i], 'cast': f'{len(ppl)} people' + (', the newcomer first' if g['kind'] != 'relic' else ' and the relic'), 'people': ppl}]})
open(here + '/deals-gifts.jsonl', 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in out))
C = collections.Counter; print(n, C((x['gives']['kind'], x['star']) for x in out)); print(C(len(x['tellings'][0]['people']) for x in out), len({x['tellings'][0]['place'] for x in out}), 'places'); print(dict(dealt))
