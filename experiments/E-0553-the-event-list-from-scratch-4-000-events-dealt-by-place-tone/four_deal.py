"""The deal of the four-variant pilot (D-1103 points 2027, 2029): 100 events of the 18 kinds that have four variants -> four-deal.json; one event of every other kind on top (a card each) -> ones-deal.json. python3 four_deal.py [SEED]"""
import json, random, sys
import pilot_all as A
from full_deal import deal
FOUR = {'drawn': {'Two units': 18, 'On the quest': 10, 'Anybody, any week': 10, "One unit's own nature": 10, 'Work at a building': 8, 'The factions': 6, 'Rare and huge (4★ and 5★ only)': 6, 'The whole company': 6, 'The thralls': 5, 'A need or a comfort in use': 4, 'One of the nine peoples': 3},
        'big': {'Something is brewing between two factions': 2, 'A building opens': 2, 'The Embassy opens': 2, 'Raiders are coming': 2, 'The raid hit us': 2, 'A faction comes to collect': 2, 'A captive or thrall escapes': 2}}
ONES = {'big': {k: 1 for k in ('A faction does something for us for the first time', 'Two factions start a conflict or an alliance', 'A conflict or an alliance ends', 'A faction may start raiding us')},
        'small': {k: 1 for k in ('The fort grows', 'Between two units', 'People come and go', 'One unit', 'Quests and raids', 'Side quests done', 'Our name and the factions', 'The year and the stores')}}
if __name__ == '__main__':
    rng = random.Random(int(sys.argv[1]) if len(sys.argv) > 1 else 4); used = {(s['cat'], s['row']) for s in A.S} | {(s['cat'], s['row']) for b in ('two', 'three') for s in json.load(open(f'table/p100/{b}-deal.json'))}
    for name, D, sx in (('four', FOUR, True), ('ones', ONES, False)):
        S = deal(rng, used, D, sx); json.dump(S, open(f'table/p100/{name}-deal.json', 'w'), indent=0, ensure_ascii=False); print(name, len(S))
        for s in S: print(f"{s['n']} [{s['cat'][:22]}: {s['row'][:40]}] {s['pick'] or s['own'] or s['star']} {s['side']} | {s['cast']} | {s['seed'][:210]}")
