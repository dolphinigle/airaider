"""E-0613: ten mercs from the final table, at random: ten of the eighteen tables, five men and five women, six fighters and four workers (the table's own share), no archetype twice. Large-bulge men are left out (their prompt line is not used here). -> pick.json"""
import glob, json, random
R = random.Random(20261222); T = {}
for f in glob.glob('../E-0564-*/tables/*/rows/*.json'):
    t = f.split('/')[-3]; T.setdefault(t, []).extend(x for x in json.load(open(f)) if x['kind'] == 'merc')
races = sorted({t.rsplit('-', 1)[0] for t in T}); R.shuffle(races)
tabs = [r + '-' + g for r, g in zip(races + races[:1], ['man', 'woman'] * 5)]
if len(set(tabs)) < 10: tabs[-1] = races[0] + '-woman'
kinds = ['fight'] * 6 + ['work'] * 4; R.shuffle(kinds); out = []; seen = set()
for t, k in zip(tabs, kinds):
    c = [x for x in T[t] if x.get('bulge') != 'large' and x['archetypeFamily'] not in seen and ('fighting style' in x['job']) == (k == 'fight')]; x = R.choice(c); seen.add(x['archetypeFamily']); out.append(dict(table=t, id=x['id'], row=x))
json.dump(out, open('pick.json', 'w'), indent=1, ensure_ascii=False)
for x in out: r = x['row']; print(x['table'], x['id'], '|', r['name'], '|', r['archetypeFamily'], '|', r['body'], '|', r['clothingFamily'], '|', r['kit'], '|', r['twist'])
