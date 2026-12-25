"""Table 1: reads identity.txt and checks it.  python3 identity.py  (exit 1 on a fault)"""
import re, sys, pathlib, collections as C; H = pathlib.Path(__file__).resolve().parent
def load():
    out, k = [], ''
    for l in (H/'identity.txt').read_text().splitlines():
        if l.startswith('== '): k = l[3:]
        elif l and l[0] != '#': p = [x.strip() for x in l.split('|')]; assert len(p) == 7, l; out.append(dict(kind=k, was=p[0], life=p[1], do=[x.strip() for x in p[2].split(';')], at=p[3].split(), only=p[4], space=p[5], near=p[6].split(':')[0].strip(), apart=p[6].split(':', 1)[1].strip()))
    return out
if __name__ == '__main__':
    from blind_names import load as names
    R = load(); N = {b['now']: b for b in names()}; bad = []
    firsts = {b['t'][0][0] for b in N.values()} | {b['t'][3][0] for b in N.values()}
    if {r['was'] for r in R} != set(N): bad.append(('buildings differ', {r['was'] for r in R} ^ set(N)))
    for r in R:
        if len(r['do']) != 5 or len(set(r['do'])) != 5: bad.append((r['was'], 'not five things to do', r['do']))
        if r['near'] not in firsts and r['near'] not in N: bad.append((r['was'], 'unknown neighbour', r['near']))
    for r in R:
        P = [(int(a[0]), a[1], a[2:]) for a in r['at']]
        if len(P) != 5 or any(not re.fullmatch('[1-9][nmf][ub]?', a) for a in r['at']): bad.append((r['was'], 'places', r['at']))
        for i, a in enumerate(P):
            for b in P[i+1:]:
                if abs(a[0]-b[0]) < (2 if a[1] == b[1] else 1): bad.append((r['was'], 'two stand on each other', a, b))
        if len({a[1] for a in P}) < 2: bad.append((r['was'], 'all in one line'))
    c = C.defaultdict(list); [c[tuple(sorted(a[:2] for a in r['at']))].append(r['was']) for r in R]; bad += [('the same arrangement', x) for x in c.values() if len(x) > 1]
    d = C.Counter(x.lower() for r in R for x in r['do']); bad += [('done in several buildings', x, [r['was'] for r in R if x in map(str.lower, r['do'])]) for x, n in d.items() if n > 1]
    for f in ('only', 'space', 'life'):
        c = C.Counter(r[f] for r in R); bad += [(f, 'twice', x) for x, n in c.items() if n > 1]
    print(len(R), 'buildings'); [print('  ', *b) for b in bad]; sys.exit(bool(bad))
