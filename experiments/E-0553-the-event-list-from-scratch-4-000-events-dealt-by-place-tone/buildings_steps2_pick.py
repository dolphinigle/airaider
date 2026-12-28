"""The kept idea of each tier 2 story, with Claude's mends -> table/buildings/steps2.jsonl (buildings.py adds them as the fourth card)"""
import json
import buildings as Z
TWO = set('0005 0010 0022 0026 0069 0084 0138 0145 0152 0161 0178 0199 0245 0249 0254 0296 0339 0364 0373'.split())  # idea 2; the others idea 1
FIX = {'n0026-4': dict(text="We have a Skilled Herbalist now, with good new bandages. The old ones always slipped off by noon. Today a merc wore one through a whole day of drill, and it was still in place at supper."),
 'n0069-4': dict(text="Our clerk used to wait all morning for a single client. We have a Busy Contracts Office now, and today they kept coming. He ate his breakfast porridge at supper time, cold."),
 'n0083-4': dict(text="Our Alchemy Lab is a Busy Alchemy Lab now, and the alchemist hardly stops to eat. The cook brought him some stew. He stirred it, wrote down its colour, and went back to work."),
 'n0151-4': dict(title='Two Cooks, One Soup'), 'n0306-4': dict(title='They Can Only Guess'), 'n0373-4': dict(title='Even on His Boots'), 'n0386-4': dict(title='The Belly Trick')}
T = {e['id']: e['thing'] for e in map(json.loads, open('table/tiers/taken-out.jsonl')) if e['row'] == 'A building grows a step'}; out = []
for r in map(json.loads, open('table/buildings/steps2-raw.jsonl')):
    if (r['idea'] == 2) != (r['id'][1:5] in TWO): continue
    b = next(b for b in Z.B.values() if b['first'] == T[r['id'][:5]]); r = {**r, **FIX.get(r['id'], {}), 'to': b['tiers'][1]}; r.pop('idea'); assert r['to'] in r['text'] and len(r['text'].split()) <= 40 and isinstance(r['sprites'], dict), r; out.append(r)
assert len(out) == len({r['id'] for r in out}) == 53; open('table/buildings/steps2.jsonl', 'w').write(''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in out)); print(len(out))
