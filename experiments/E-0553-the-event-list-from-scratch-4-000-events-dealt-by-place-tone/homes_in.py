"""One event for each of the 43 homes of a retired merc (D-1103 point 4199): table/homes/homes.json (homes_write.py). put_in() is called by finalize.py after rooms_in: e8099 to e8141, r01 is e8099. {A} is the retired merc, by name."""
import json
F = 'table/final/four.jsonl'; FIRST = 8099
def put_in():
    L = [json.loads(l) for l in open(F)]; drawn = set(json.load(open('table/cruel/drawn-new.json'))); R = json.load(open('table/homes/homes.json')); assert max(int(e['id'][1:]) for e in L if e['id'][0] == 'e' and e['id'][1:].isdigit()) == FIRST - 1
    for k, e in enumerate(R, FIRST):
        i = f'e{k}'; L.append(dict(id=i, src='homes/' + e['id'], kind='drawn', cat='One unit', row=e['row'], thing=e['thing'], star=e['star'], side=e['side'], needs=e['needs'], when=e['when'], general=e['general'], effect=e['effect'], does=e['does'], slot='random', cards=[{**c, **({} if f"{i}-{c['v']}" in drawn else {'new': 1})} for c in e['cards']]))
    open(F, 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in L); print('events of the retired, by home, in:', len(R))
