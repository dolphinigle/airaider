"""One opening event of the Embassy a faction (D-1103 point below): it opens once a game, and gives favour with one faction. The other 18 go to table/cut.jsonl."""
import json
KEEP = {'e0105': 'Wolfkin Tribes', 'e0317': 'Orc Horde', 'e0666': 'Catfolk Bazaar', 'e0881': 'Southern Isles', 'e3161': 'Western Kingdom', 'e1187': 'Eastern Empire', 'e1384': 'Elven Woods', 'e2684': 'Dragon Throne', 'e3750': 'Northern Jarldom'}
p = 'table/final/four.jsonl'; L = [json.loads(l) for l in open(p) if l.strip()]; out = []; cut = []
for e in L:
    if e['cat'] != 'The Embassy opens': out.append(e); continue
    if e['id'] not in KEEP: cut.append(e); continue
    f = KEEP[e['id']]; assert f in e['effect']; print(e['id'], e['when'], e['does'])
    out.append({**e, 'needs': f'our new Embassy opens; the {f} {"send" if f[-1] == "s" else "sends"} the first envoy', 'when': [{'t': 'opens', 'is': 'embassy'}, {'t': 'envoy', 'f': f.lower()}], 'effect': f'+10 favour with the {f}'})
assert len(cut) in (18, 0) and len(out) + len(cut) == len(L)
if cut:
    open('table/cut.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in cut)); open(p, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in out))
print(len(L), '->', len(out))
