"""Five more "raiders are coming" for each of the six kinds (D-1103 point 4238): table/raids/raids.json (raids_write.py). put_in() is called by finalize.py after past_in: e8172 to e8201, q01 is e8172."""
import json
F = 'table/final/four.jsonl'; FIRST = 8172
def put_in():
    L = [json.loads(l) for l in open(F)]; drawn = set(json.load(open('table/cruel/drawn-new.json'))); R = json.load(open('table/raids/raids.json')); assert max(int(e['id'][1:]) for e in L if e['id'][0] == 'e' and e['id'][1:].isdigit()) == FIRST - 1
    for k, e in enumerate(R, FIRST):
        i = f'e{k}'; L.append(dict(id=i, src='raids/' + e['id'], kind='big', cat='Raiders are coming', row='Raiders are coming', thing=e['thing'], star=e['star'], side=e['side'], needs=e['needs'], when=e['when'], general=e['general'], effect=e['effect'], does=e['does'], slot='must', cards=[{**c, **({} if f"{i}-{c['v']}" in drawn else {'new': 1})} for c in e['cards']]))
    open(F, 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in L); print('raiders are coming, five more a kind:', len(R))
