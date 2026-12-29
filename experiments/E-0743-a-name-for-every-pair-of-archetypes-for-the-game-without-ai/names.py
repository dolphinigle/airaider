#!/usr/bin/env python3
"""E-0743: a name for every ORDERED pair of archetypes (the first is the dominant one): its describing word + the second one's noun.
python3 names.py            checks everything and writes names.json (key "first+second": a string, or {man, woman} when they differ)
python3 names.py sample S N N random names, seed S (default 200)
python3 names.py words S    each describing word with six random nouns, seed S
python3 names.py echoes     names that say one word twice, for exceptions.txt"""
import json, random, re, sys
from collections import defaultdict
from pathlib import Path
HERE = Path(__file__).resolve().parent
G = ('man', 'woman')

def rows(f):
    for n, l in enumerate((HERE / f).read_text().splitlines(), 1):
        if l.strip() and not l.startswith('#'): yield n, [x.strip() for x in l.split('|')]
def forms(s):
    p = [x.strip() for x in s.split(' / ')]
    assert len(p) <= 2 and all(p), s
    return {'man': p[0], 'woman': p[-1]}

T = {}
for n, r in rows('table.txt'):
    assert len(r) == 4 and r[1] in ('any', *G) and r[0] not in T, f'table.txt line {n}: {r}'
    T[r[0]] = (G if r[1] == 'any' else (r[1],), forms(r[2]), forms(r[3]))
EXC = {}
for n, r in rows('exceptions.txt'):
    a, b = [x.strip() for x in r[0].split(' + ')]
    assert len(r) == 2 and a in T and b in T and (a, b) not in EXC, f'exceptions.txt line {n}: {r}'
    EXC[a, b] = forms(r[1])

NAMES = {}
for a in T:
    for b in T:
        g = [x for x in T[a][0] if x in T[b][0]]
        if a != b and g: NAMES[a, b] = {x: EXC[a, b][x] if (a, b) in EXC else f'{T[a][1][x]} {T[b][2][x]}' for x in g}
show = lambda v: ' / '.join(dict.fromkeys(v.values()))

def main():
    # the archetypes are those of the core document
    doc = (HERE / '../../docs/design/archetypes.md').read_text().split('## Kind hearts')[1].split('## Thralls: who')[0]
    want = {}
    for h in re.findall(r'^### (.+)$', doc, re.M):
        m = re.search(r' \((man|woman) only\)$', h); want[re.sub(r' \(.*', '', h)] = (m[1],) if m else G
    bad = [f'not as in archetypes.md: {x}' for x in sorted(set(want) | set(T)) if want.get(x) != (T[x][0] if x in T else None)]
    for i, what in ((1, 'describing word'), (2, 'noun')):
        own = defaultdict(set)
        for a, t in T.items():
            for x in t[0]: own[t[i][x].lower()].add(a)
        bad += [f'shared {what} "{w}": {sorted(s)}' for w, s in own.items() if len(s) > 1]
    seen = defaultdict(set)
    for p, v in NAMES.items():
        for x in v.values():
            seen[x.lower()].add(p)
            if not 2 <= len(x.split()) <= 3: bad.append(f'{p}: "{x}" is not two or three words')
            if x[1:] != x[1:].lower() or not x[0].isupper(): bad.append(f'{p}: "{x}" is not in sentence case')
    bad += [f'the same name "{n}": {sorted(s)}' for n, s in seen.items() if len(s) > 1]
    both = [p for p in NAMES if set(NAMES[p].values()) & set(NAMES[p[::-1]].values())]
    bad += [f'the same both ways round: {p}' for p in both]
    dead = [p for p in EXC if p not in NAMES]
    bad += [f'exception for a pair that cannot be: {p}' for p in dead]
    n = len(T); one = {g: sum(t[0] == (g,) for t in T.values()) for g in G}
    expect = n * (n - 1) - 2 * one['man'] * one['woman']
    if len(NAMES) != expect: bad.append(f'{len(NAMES)} pairs, {expect} expected')
    long = max((x for v in NAMES.values() for x in v.values()), key=len)
    print(f"{n} archetypes ({one['man']} man only, {one['woman']} woman only)")
    print(f'{len(NAMES)} ordered pairs ({expect} expected), {sum(len(v) for v in NAMES.values())} pair and gender cases, all named')
    print(f'{sum(len(set(v.values())) == 2 for v in NAMES.values())} pairs with a different name for a man and a woman; {len(seen)} different names; {len(EXC)} exceptions')
    print(f'the same name both ways round: {len(both)}; longest: "{long}" ({len(long)}); over 28: {sum(len(x) > 28 for x in seen)}')
    print('\n'.join(bad) if bad else 'all checks pass')
    out = {f'{a}+{b}': (list(v.values())[0] if len(set(v.values())) == 1 else v) for (a, b), v in NAMES.items()}
    (HERE / 'names.json').write_text(json.dumps(out, ensure_ascii=False, indent=0) + '\n')
    sys.exit(bool(bad))

cmd = sys.argv[1] if len(sys.argv) > 1 else ''
if cmd == 'sample':
    for a, b in random.Random(int(sys.argv[2])).sample(list(NAMES), int((sys.argv + ['200'])[3])): print(f'{a} + {b} = {show(NAMES[a, b])}')
elif cmd == 'words':
    r = random.Random(int(sys.argv[2]))
    for a in T: print(f'{a}: ' + ', '.join(show(NAMES[p]) for p in r.sample([p for p in NAMES if p[0] == a], 6)))
elif cmd == 'echoes':
    stem = lambda s: {w[:4].lower() for w in re.split(r'[ -]', s) if len(w) > 2 and w not in ('one', 'type', 'the')}
    for p, v in NAMES.items():
        for x in dict.fromkeys(v.values()):
            i = x.index(' ')
            if stem(x[:i]) & stem(x[i:]): print(f'{p[0]} + {p[1]} = {x}')
else: main()
