# E-0553: more places, so the 4,000 events do not share 260 (D-1103 points 1648, 1677). python3 places_more.py PART -> raw/places-PART.jsonl
import json, sys, os, collections
from llm import ask, lines
here = os.path.dirname(os.path.abspath(__file__)); P = [json.loads(l) for l in open(here + '/places.jsonl')]
B = [g for g in dict.fromkeys(p['group'] for p in P if p['where'] == 'fort') if g not in ('Around the fort', 'Town and road')]
half = len(B) // 2; part = sys.argv[1]
WANT = {'b1': (B[:half], 'fort', 3), 'b2': (B[half:], 'fort', 3),
        'out': (['Around the fort', 'The wild near the fort', 'Town and road'], None, 0)}[part]
old = '\n'.join(json.dumps({k: p[k] for k in ('group', 'name', 'material', 'look')}, ensure_ascii=False) for p in P if p['group'] in WANT[0] or part == 'out' and p['where'] in ('around', 'town'))
SYS = 'You design places for a dark fantasy game about a mercenary company and its fort. You answer with JSON lines only.'
ASK = f'''Each place is the set of event pictures, so each must be recognisable at a glance by its own shape, main material, colours and two or three objects nobody else has. The designer complained that everything looked like the same plain wooden fort.

These exist already:
{old}

Write ''' + (f'three MORE places for each of these buildings of the fort: {", ".join(WANT[0])}. Another room, corner, yard, roof, cellar or grander stage of that building, where its work or life goes on; nothing like the three it has.' if part != 'out' else 'more places: 50 of the group "Around the fort" ("where":"around"; corners of the fort and its outworks: kilns, cisterns, towers, yards, crypts, kennels, forecourts), 60 of the group "The wild near the fort" ("where":"around"; within a day\'s walk: woods, gorges, shores, moors, ruins, hot springs, caves, standing stones, battlefields, in every kind of land) and 40 of the group "Town and road" ("where":"town"; towns, harbours, courts, inns on the way, shops, bridges, camps, temples, of all nine peoples\' styles).') + f'''
Rules: medieval fantasy, candles, torches, lanterns and fires for light, no machines that look modern. Spread the materials widely: stone, metal, cloth, plants, plaster, wood (at most 1 in 12), rock, tile, brick, earth, paper, water, glass, marble, sand, bone, crystal, snow, ice, salt, leather. Plenty should have some menace or grandeur. No two names alike. No people in the look.
One JSON line each: {{"group":"...","where":"{WANT[1] or 'around|town'}","name":"The ... (2-4 words)","material":"one word","inside":true|false,"look":"20-35 words, plain and concrete"}}'''
t, n = ask(SYS, ASK, writes=False); xs = lines(t); os.makedirs(here + '/raw', exist_ok=True)
open(f'{here}/raw/places-{part}.jsonl', 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in xs)); print(part, len(xs), n, collections.Counter(x['material'] for x in xs).most_common(30))
