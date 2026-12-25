"""One plain sheet for a reviewer: every building's names, rooms and upgrades side by side.  python3 sheet.py > raw/sheet.txt; exits 1 on a rule code can check"""
import re, sys, json, collections, pathlib
from blind_names import load
H = pathlib.Path(__file__).resolve().parent
NOW = json.loads((H/'upgrades-today.json').read_text())
def ups():
    U, b = {}, None
    for l in (H/'upgrades.txt').read_text().splitlines():
        if l.startswith('= '): b = l[2:].strip(); U[b] = []
        elif l.strip() and l[0] != '#': t, old, new, see = [x.strip() for x in l.split(' | ')]; U[b].append((0 if t == 'gold' else int(t), old, old if new == '=' else new, see))
    return U
if __name__ == '__main__':
    B, U = load(), ups(); k = None; bad = []
    assert {b['now'] for b in B} == set(U)
    for b in B:
        if b['kind'] != k: k = b['kind']; print(f'\n######## {k}')
        print(f"\n== {b['name']}\n{b['what']} Where: {b['where']}."); [print(f'  Upgrade bought with gold, again and again: {x[2]}') for x in U[b['now']] if x[0] == 0]
        for i, (n, c) in enumerate(b['t'], 1):
            print(f'  Tier {i}: {n}. {c}'); [print(f'      upgrade: {x[2]} ({x[3]})') for x in U[b['now']] if x[0] == i]
    a = collections.Counter((t, o) for v in U.values() for t, o, *_ in v); c = collections.Counter([(t, n) for v in NOW.values() for t, n, _ in v['ups']]+[(0, v['gold']) for v in NOW.values() if v['gold']])
    bad += [f'missing or extra upgrade: {x}' for x in ((a-c)+(c-a))]
    C = collections.Counter(n.lower() for b in B for n, _ in b['t']); C.update(x[2].lower() for v in U.values() for x in v)
    bad += [f'twice: {n}' for n, v in C.items() if v > 1]
    for b in B:
        for i, (n, c) in enumerate(b['t'], 1):
            if not 11 <= len(c.split()) <= 24: bad.append(f'{n}: {len(c.split())} words')
            if i < 5 and re.search(r'\b(gold|golden|gilded|marble|granite)\b', c, re.I): bad.append(f'{n}: tier 5 material early: {c}')
            if i < 6 and re.search(r'\b(emerald|mithril)\b', c, re.I): bad.append(f'{n}: tier 6 material early')
    print('\n'.join(bad), file=sys.stderr); sys.exit(bool(bad))
