"""The events of the Holiday Room, the Mail Room and people on vacation (D-1103 point 4164): table/rooms/pilot.json (five, accepted) and rest.json (nine). put_in() is called by finalize.py after pairs_in.
table/rooms/tiers.json: the 12 tier-ups, two a tier, ids as n0898t2 and n0898t2b. RUN=1 python3 rooms_in.py twins IDFILE: repeats against the whole list"""
import json, os, sys
F = 'table/final/'; FIRST = 8088  # e8088 on; the two built ones follow the last n of one.jsonl
def rooms(): return [e for f in ('pilot', 'rest') for e in json.load(open(f'table/rooms/{f}.json'))]
def put_in():
    rd = lambda f: [json.loads(l) for l in open(F + f)]; four, one = rd('four.jsonl'), rd('one.jsonl'); drawn = set(json.load(open('table/cruel/drawn-new.json'))); k = FIRST; n = max(int(e['id'][1:5]) for e in one if e['id'][0] == 'n') + 1; assert not any(int(e['id'][1:]) >= FIRST for e in four if e['id'][0] == 'e' and e['id'][1:].isdigit())
    ids = {}
    for e in rooms():
        built = e['row'] == 'A new building stands'; i = f'n{n:04}' if built else f'e{k}'; n, k = n + built, k + (not built); ids[e['id']] = i; mark = lambda c: {} if f"{i}-{c['v']}" in drawn else {'new': 1}; thing = e['thing'].split(',')[0]
        if built: one.append(dict(id=i, kind='small', cat='The fort grows', row=e['row'], thing=thing, star=3, does=[], cards=[{**{a: b for a, b in c.items() if a != 'v'}, 'src': 'rooms/' + e['id'], 'who': 'nobody named', **mark({**c, 'v': 1})} for c in e['cards']], slot='minor', head=e['head']))
        else: four.append(dict(id=i, src='rooms/' + e['id'], kind='drawn', cat='The whole company', row=e['row'], thing=thing, star=e['star'], side=e['side'], needs=e['needs'], when=e['when'], general=e['general'], effect=e['effect'], does=e['does'], slot='random', cards=[{**c, **mark(c)} for c in e['cards']]))
    base = {e['thing'].split(',')[0]: ids[e['id']] for e in rooms() if e['row'] == 'A new building stands'}; seen = {}
    for e in json.load(open('table/rooms/tiers.json')):
        t = next(b['tiers'] for b in json.load(open('table/buildings.json')) if b['v5'] == e['thing']).index(e['to']) + 1; i = f"{base[e['thing']]}t{t}" + ('b' if (e['thing'], t) in seen else ''); seen[e['thing'], t] = ids[e['id']] = i
        one.append(dict(id=i, kind='small', cat='The fort grows', row=e['row'], thing=e['thing'], tier=t, to=e['to'], star=1, does=[], cards=[{**c, 'src': 'rooms/' + e['id'], **({} if f"{i}-{c['v']}" in drawn else {'new': 1})} for c in e['cards']], slot='minor', head=e['head']))
    for f, L in (('four.jsonl', four), ('one.jsonl', one)): open(F + f, 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in L)
    print('Holiday Room and Mail Room events in:', ids)
def twins():
    import pairs_in as P; P.events = lambda: [{**e, 'src': {'r': 'homes/', 'p': 'past/'}.get(e['id'][0], 'rooms/') + e['id']} for e in (json.load(open(sys.argv[3])) if len(sys.argv) > 3 else rooms())]; P.twins()
if __name__ == '__main__': globals()[sys.argv[1]]()
