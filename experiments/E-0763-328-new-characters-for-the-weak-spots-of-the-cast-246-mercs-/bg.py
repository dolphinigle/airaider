"""The background of each of the 325, by the rule page of E-0710 backgrounds/ (assign.py's words): python3 -B bg.py -> backgrounds.json {id: [background, fit]}, added to E-0710 backgrounds/map.json"""
import json, re, sys, glob, concurrent.futures as cf, collections; from join import people, X, H, TH
sys.path.insert(0, X(553)); from llm import ask
B7 = X(710) + '/backgrounds/'; T = [l.strip().split('|') for l in open(B7 + 'defs.txt') if l.strip()]; B = {t[1] for t in T}; M = json.load(open(B7 + 'map.json')); R, _ = people(); assert set(M.values()) <= B
def part(L):
    m = 'In a medieval-fantasy game every person has one background: what they were in life. The backgrounds, and what each covers:\n' + '\n'.join(f'- {t[1]}: {t[2]} Covers {t[3]}.' for t in T) + '\n\nThe people ("thrall" only says they are a captive now: go by the trade or life they had. "Freed Thrall" is only for somebody whose own line says they were freed or escaped):\n' + '\n'.join(f"{n}. {R[i]['name']} ({R[i]['group'].replace('thrall-', '').replace('-', ' ')}): {R[i]['twist']}" + (f" Before: {R[i]['before']}." if TH(i) else '') for n, i in enumerate(L)) + '\n\nGive each person the one background that says best what they are. Go by who the person is, not by the weapon or the skill. "Apprentice" only when learning is what they are.\nHow well: 2 = right, a player nods; 1 = passes; 0 = none fits.\nOne line of JSON: [[number,"background",fit],...], every person once, in order.'
    for _ in range(4):
        q = {a[0]: a[1:] for a in json.loads(re.search(r'\[\s*\[.*\]\s*\]', ask('You sort the cast of a role-playing game by its rule book. You judge honestly.', m, effort='low', writes=False)[0], re.S).group())}
        if set(q) == set(range(len(L))) and all(a[0] in B for a in q.values()): return {L[n]: a for n, a in q.items()}
    raise SystemExit('no whole answer')
I = sorted(R); D = {}
with cf.ThreadPoolExecutor(4) as ex: [D.update(x) for x in ex.map(part, [I[k::4] for k in range(4)])]
json.dump(D, open(H + '/backgrounds.json', 'w'), indent=0, ensure_ascii=False); raw = open(B7 + 'map.json').read(); M.update({i: a[0] for i, a in D.items()})
json.dump(dict(sorted(M.items())) if list(M)[:50] == sorted(M)[:50] else M, open(B7 + 'map.json', 'w'), indent=(len(re.match(r'\{\n( *)', raw)[1]) if raw[1] == '\n' else None), ensure_ascii=False); print(len(D), collections.Counter(a[1] for a in D.values()), [(i, R[i]['twist'], a) for i, a in D.items() if a[1] < 2][:12], len(M))
