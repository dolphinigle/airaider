"""E-0676: which sheets the rest needs (rest.json): every room and curio of a place that the first set does not have. rest.py
A trap stands alone on a wide sheet (its slant), and so does a crowd; the others go two and two, the two as unlike as they can be."""
import json, re, runpy, yaml, set1 as S
CROWD = re.compile(r'\b(three|four|five|six|seven|eight|ten|dozen|crowd|crew|gang|troop|row) (?:of )?(?:\w+[ ,]+){0,3}?(men|women|people|pirates|soldiers|guards|goblins|orcs|dwarves|elves|robbers|knights|villagers|skeletons|zombies|monks|cultists|bandits|gnomes)\b', re.I)
TRAP = ('danger: everyone is hurt', 'danger: one injury'); STOP = set('the and with its his her their one two big small old from out over into that which who them they are has open front beside under around it an a of in on to at'.split())
def best(L, cost):   # the cheapest way to pair them all; one is left over when they are odd
    if len(L) < 2: return 0, [tuple(L)] if L else []
    a, r = L[0], L[1:]; O = []
    for b in r: c, p = best([x for x in r if x != b], cost); O.append((c + cost(a, b), [(a, b)] + p))
    if len(L) % 2: c, p = best(r, lambda x, y: cost(x, y)); O.append((c, [(a,)] + p))
    return min(O, key=lambda o: o[0])
OUT = {}; n = [0, 0, 0, 0]
for q, l in S.LOC.items():
    d = yaml.load(open(f'final/{l}.yaml'), Loader=yaml.CSafeLoader); A = runpy.run_path(f'art/{l}.py')['C']; done = {x for v in S.first(q).values() for x in v.split(' + ')}
    C = {c['name']: c for c in d['curios'] if c['name'] not in done}; W = {k: {w for w in re.findall(r'[a-z]{3,}', A[k][0].lower())} - STOP for k in C}
    trap = [k for k, c in C.items() if set(c['holds']) & set(TRAP)]; crowd = [k for k in C if k not in trap and CROWD.search(A[k][0])]
    cost = lambda a, b: len(W[a] & W[b]) + 2 * (C[a]['kind'] != 'thing' and C[a]['kind'] == C[b]['kind'])
    P = best([k for k in C if k not in trap + crowd], cost)[1]; OUT[q] = [r['name'] for r in d['rooms'] if r['name'] not in done] + [' + '.join(p) for p in P] + crowd + trap
    n[0] += len(d['rooms']) - 2; n[1] += len([p for p in P if len(p) == 2]); n[2] += len(crowd) + len([p for p in P if len(p) == 1]); n[3] += len(trap)
json.dump(OUT, open('rest.json', 'w'), ensure_ascii=False, indent=0); print('rooms, pairs, alone, traps', n, 'in all', sum(n))
