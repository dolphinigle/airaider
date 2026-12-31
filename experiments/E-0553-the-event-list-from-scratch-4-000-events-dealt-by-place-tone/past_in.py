"""Thirty events for the backgrounds Mercenary and Shaman (D-1103 point 4225): table/past/past.json (past_write.py). put_in() is called by finalize.py after homes_in: e8142 to e8171, p01 is e8142."""
import json
F = 'table/final/four.jsonl'; FIRST = 8142
def put_in():
    L = [json.loads(l) for l in open(F)]; drawn = set(json.load(open('table/cruel/drawn-new.json'))); R = json.load(open('table/past/past.json')); assert max(int(e['id'][1:]) for e in L if e['id'][0] == 'e' and e['id'][1:].isdigit()) == FIRST - 1
    for k, e in enumerate(R, FIRST):
        i = f'e{k}'; two = '{B}' in e['needs']; L.append(dict(id=i, src='past/' + e['id'], kind='drawn', cat='Two units' if two else "One unit's own nature", row='A small moment of two people' if two else 'What they were before', thing=e['thing'].capitalize(), star=e['star'], side=e['side'], needs=e['needs'], when=e['when'], general=e['general'], effect=e['effect'], does=e['does'], slot='random', cards=[{**c, **({} if f"{i}-{c['v']}" in drawn else {'new': 1})} for c in e['cards']]))
    open(F, 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in L); print('events of Mercenary and Shaman in:', len(R))
