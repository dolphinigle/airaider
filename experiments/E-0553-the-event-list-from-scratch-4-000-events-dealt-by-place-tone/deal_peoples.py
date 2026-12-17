# E-0553 (the designer 2026-12-18: "like the dragonkin in winter one struck me really great, more of those kind of things pls", "because its
# very rpg ey"): a new family, a people of the company meeting the world: each of the nine peoples with the four seasons, three lands
# (biomes) and two of the fort's buildings, 90 events, mostly 1★ slices of life. python3 deal_peoples.py -> deals-peoples.jsonl, and its
# batches (p01..) added to raw/plan.json. Seeded; run once.
import json, os, random, collections
here = os.path.dirname(os.path.abspath(__file__)); src = open(here + '/deal.py').read(); ns = {'__file__': here + '/deal.py'}
exec(src[:src.index('\nout = []\nfor i, (s, st)')], ns)
R = random.Random(1725); N = ns['N']; GENTLE = ['funny', 'warm', 'tender', 'hopeful', 'rowdy', 'proud', 'cool', 'strange']
SHARED = ['Kitchen', 'Mess Hall', 'Tavern', 'Bathhouse', 'Laundry', 'Garden', 'Common Room', 'Dormitory', 'Shrine', 'Library', 'Farm', 'Pasture', 'Brewery', 'Market', 'Infirmary', 'Training Ground']
rows = []
for r in N['races']:
    rows += [(r, f'somebody is a {r}, and it is {x}', None) for x in ('spring', 'summer', 'autumn', 'winter')]
    rows += [(r, f'somebody is a {r}, and the fort stands in {x}', None) for x in R.sample(N['biomes'], 3)]
    rows += [(r, f'somebody is a {r}, and the {b} stands', b) for b in R.sample(SHARED, 2)]
stars = [1] * 78 + [2] * 12 + [1] * (len(rows) - 90); R.shuffle(stars); out = []
for i, ((r, trig, b), st) in enumerate(zip(rows, stars)):
    T = []; tones = R.sample(GENTLE, 4)
    for k, w in enumerate(ns['WHO']):
        c = ns['pick'](ns['casts']['mixed' if w == 'mixed' else 'alone or not'], {t['cast'] for t in T} | {ns['NOBODY']})
        T.append({'who': w, 'place': ns['place']('building' if b else 'people', b, k, [t['place'] for t in T]), 'tone': tones[k], 'kind': 'a slice of life',
                  **{f: ns['pick'](bg, {t[f] for t in T}) for f, bg in (('light', ns['lights']), ('frame', ns['frames']))}, 'cast': c, 'people': ns['people'](w, k, c, ('people', f'somebody is a {r}'))})
    out.append({'id': f'P{i + 1:03d}', 'star': st, 'side': 'good' if R.random() < .7 else 'bad', 'source': 'people and the world', 'trigger': trig, 'tellings': T})
from check import allowed, P as PLACES
for x in out:  # point 1688: a building place only where the trigger names it; else a shared place of another material
    for t in x['tellings']:
        if not allowed(t['place'], x['trigger']):
            no = {y['place'] for y in x['tellings']}; mats = {PLACES[y['place']]['material'] for y in x['tellings']}
            xs = [p for p in PLACES.values() if (p['where'] in ('around', 'town') or (p['where'] == 'fort' and allowed(p['id'], x['trigger']))) and p['id'] not in no]
            t['place'] = R.choice([p for p in xs if p['material'] not in mats] or xs)['id']
open(here + '/deals-peoples.jsonl', 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in out))
Q = json.load(open(here + '/raw/plan.json')); ids = [x['id'] for x in out]; R.shuffle(ids)
for k in range(0, len(ids), 12): Q[f'p{k // 12 + 1:02d}'] = ids[k:k + 12]
json.dump(Q, open(here + '/raw/plan.json', 'w'))
print(len(out), 'events,', collections.Counter(x['star'] for x in out), 'batches', [k for k in Q if k[0] == 'p'])
print('first people race ok', all(x['tellings'][0]['people'][0]['race'] == x['trigger'].split(',')[0].split()[-1] for x in out))
