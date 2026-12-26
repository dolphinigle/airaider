"""E-0676: ten random rooms of the 360 tables, each with one random curio that can stand in it (the designer: "ok pilot 10 random rooms and 10 random curios inside it"). -> raw/play/pick10.json"""
import glob, json, random, final as F
D = [d for d in map(F.load, sorted(glob.glob('final/*.yaml'))) if d['location'] not in ('The spider caves', 'The festival village')]
random.seed(2768); out = []
for d in random.sample(D, 10):
    r = random.choice([r for r in d['rooms'] if 'curio' in r['holds']]); q = random.choice([q for q in d['curios'] if r['name'] in q['rooms']]); out.append(dict(place=d['location'], enemy=d['enemy'], land=d['land'], room=r, curio=q))
json.dump(out, open('raw/play/pick10.json', 'w'), ensure_ascii=False, indent=1)
for o in out: print(f"{o['place']} ({o['enemy']}, {o['land']})\n  ROOM {o['room']['name']}: {o['room']['concept']} [{o['room']['ground']}; {o['room']['cover']}]\n  CURIO {o['curio']['name']} {o['curio']['holds']} {o['curio']['kind']}: {o['curio']['concept']} AFTER {o['curio']['after']} | {'; '.join(s[0]+': '+s[1] for s in o['curio']['skills'])}")
