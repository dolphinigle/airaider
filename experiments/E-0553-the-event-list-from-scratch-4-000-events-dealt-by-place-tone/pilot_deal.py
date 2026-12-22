"""The pilot of 100 before the full writing, over EVERY category (the designer, 2026-12-22: "do not make the same mistake where you only pilot one category, the 100 should span allt he categories").
python3 pilot_deal.py -> prints the deal and stops if any category of plan.json is missing. The pilot's writer reads DEAL from here and nowhere else."""
import json
P = json.load(open('table/plan.json'))
DRAWN = {'Two units': 8, 'On the quest': 5, 'Anybody, any week': 5, "One unit's own nature": 5, 'Work at a building': 4, 'The factions': 4, 'Rare and huge (4★ and 5★ only)': 3, 'The whole company': 3, 'The thralls': 4, 'A need or a comfort in use': 3, 'One of the nine peoples': 3}
BIG = {'We become more famous': 2, 'A faction does something for us for the first time': 2, 'Two factions start a conflict or an alliance': 2, 'Something is brewing between two factions': 2, 'A building opens': 2, 'The Embassy opens': 1, 'Raiders are coming': 2, 'The raid hit us': 2,
       'A conflict or an alliance ends': 2, 'A faction may start raiding us': 1, 'A faction comes to collect': 1, 'A captive or thrall escapes': 2}  # 'The first autumn' is one event and written
SMALL = {g: 4 for g in dict.fromkeys(r['cat'] for r in P['small'])}  # the rows with no sample yet come first
DEAL = dict(drawn=DRAWN, big=BIG, small=SMALL)
assert set(DRAWN) == {r['cat'] for r in P['random']}, set(DRAWN) ^ {r['cat'] for r in P['random']}
assert set(BIG) == {r['what'] for r in P['fixed']} - {'The first autumn'}, set(BIG) ^ {r['what'] for r in P['fixed']}
assert len(SMALL) == 8 and all(n >= 1 for d in DEAL.values() for n in d.values())
if __name__ == '__main__':
    for k, d in DEAL.items(): print(k, len(d), 'categories,', sum(d.values()), 'events:', d)
    N = sum(sum(d.values()) for d in DEAL.values()); assert N == 100, N; print(N)
