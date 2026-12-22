"""E-0613 round 2 (the designer: "pls redo the 50 by picking sample another 5. the attitude, add one bara man"): five new big movements, three of them workers at a trade with a big movement in it (one a smith), two fighters; and one bara man for the attitude group. Random within that; no table, archetype or trade of the five kept pictures or of each other; nobody drawn before. -> pick2.json"""
import glob, json, os, random
R = random.Random(20261223); T = {}; P1 = json.load(open('pick.json')); L1 = json.load(open('lines.json'))
for f in glob.glob('../E-0564-*/tables/*/rows/*.json'):
    t = f.split('/')[-3]; T.setdefault(t, []).extend(x for x in json.load(open(f)) if x['kind'] == 'merc')
kept = [x for x, l in zip(P1, L1) if l['kind'] != 'movement']; seen = {x['row']['archetypeFamily'] for x in kept}; used = {x['table'] for x in kept}; old = {x['table'] + x['id'] for x in P1}
drawn = lambda t, i: t + i in old or any(os.path.exists(f'{d}/{i}.png') for d in glob.glob(f'../E-0564-*/raw/{t}*'))
TR = ['Mining', 'Cooking', 'Crafting', 'Alchemy', 'Athletics', 'Nature']; R.shuffle(TR)
SLOT = [('movement', 'woman', 'Smithing'), ('movement', 'man', TR[0]), ('movement', 'woman', TR[1]), ('movement', 'man', 'fighting style'), ('movement', 'woman', 'fighting style'), ('attitude', 'man', '')]
out = []; races = set()
for kind, g, j in SLOT:
    c = [(t, x) for t in sorted(T) if t.endswith('-' + g) and t not in used and t.rsplit('-', 1)[0] not in races for x in T[t] if x.get('bulge') != 'large' and x['archetypeFamily'] not in seen and j in x['job'] and (x['body'] == 'bara') == (kind == 'attitude') and not drawn(t, x['id'])]
    t = R.choice(sorted({t for t, _ in c})); x = R.choice([x for u, x in c if u == t]); used.add(t); races.add(t.rsplit('-', 1)[0]); seen.add(x['archetypeFamily']); out.append(dict(table=t, id=x['id'], kind=kind, row=x))
json.dump(out, open('pick2.json', 'w'), indent=1, ensure_ascii=False)
for x in out: r = x['row']; print(x['kind'], '|', x['table'], x['id'], '|', r['name'], '|', r['archetypeFamily'], '|', r['body'], '|', r['clothingFamily'], '|', r['kit'], '|', r['twist'], '|', r.get('work'))
