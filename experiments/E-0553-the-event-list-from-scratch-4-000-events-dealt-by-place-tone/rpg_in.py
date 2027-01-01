"""The 92 classic RPG events, e8204 to e8295 (D-1103 points 4317 to 4334), from table/rpg/written.jsonl, written2.jsonl, written3.jsonl. put_in() is called by finalize.py after admirers_in; python3 rpg_in.py puts them into the list as it is. New to the game: the effects injury (4319) and heal (4329), the trigger injured."""
import json
F = 'table/final/four.jsonl'; FIRST = 8204
def put_in():
    E = [json.loads(l) for f in ('written', 'written2', 'written3') for l in open(f'table/rpg/{f}.jsonl')]; ids = [f'e{FIRST + n}' for n in range(len(E))]; assert len(E) == 92
    L = [e for e in map(json.loads, open(F)) if e['id'] not in ids]; assert max(int(e['id'][1:]) for e in L if e['id'][0] == 'e' and e['id'][1:].isdigit() and int(e['id'][1:]) < FIRST + 92) == FIRST - 1; drawn = set(json.load(open('table/art/drawn.json')))
    at = next(n for n, e in enumerate(L) if e['id'] == 'e8203') + 1; N = []
    for i, e in zip(ids, E):
        N.append(dict(id=i, src='rpg', kind='drawn', cat='Classic adventures', row='One of our company', thing=e['pick'], star=e['star'], side=e['side'], needs=e['needs'], when=e['when'], general=e['general'], effect=e['effect'], does=e['does'], slot=e['slot'],
            cards=[{**c, **({} if f"{i}-{c['v']}" in drawn else {'new': 1})} for c in e['cards']]))
    open(F, 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in L[:at] + N + L[at:]); print('classic RPG events:', len(N))
if __name__ == '__main__': put_in()
