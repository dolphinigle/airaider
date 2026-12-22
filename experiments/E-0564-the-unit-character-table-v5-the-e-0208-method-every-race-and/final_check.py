"""E-0564: the last code check over all 18 tables (2026-12-22): every countable rule of unit-art.md section 'How the table is written'. python3 final_check.py"""
import glob, json, os, re, sys
from collections import Counter, defaultdict
sys.argv = ['unit_table.py', '', 'elf-man']; import unit_table as U
H = U.HERE + '/tables'; T = {}
for d in sorted(glob.glob(H + '/*-*man/rows')): T[d.split('/')[-2]] = [x for f in sorted(glob.glob(d + '/*.json')) for x in json.load(open(f))]
A = [(t, x) for t, R in T.items() for x in R]; bad = defaultdict(list); key = lambda t, x: f'{t}/{x["id"]}'
print(len(T), 'tables', len(A), 'looks', Counter(x['kind'] for _, x in A))
NEED = ['name', 'archetypeFamily', 'twist', 'personality', 'expression', 'face', 'body', 'bodyText', 'heightCm', 'clothes', 'palette', 'kit', 'variant', 'work']
W = {'childlike': r'\b(petite|child\w*|kids?|teen\w*|loli|shota|schoolgirl\w*|schoolboy\w*|little (girl|boy)|baby-?faced?|girlish|boyish|lass|lassie)\b', 'modern': r'\b(zip\w*|latex|denim|jeans|tank top|lab coat|catsuit|spandex|nylon|sneakers?|t-shirt|hoodie|bikini|gunmetal|plastic|neon|stilettos?)\b',
     'fetish': r'\b(slave\w*|gag\w*|bondage|fetish\w*|nipple\w*|naked|nude|genital\w*|whip marks?)\b', 'missing limb': r'(missing|lost|severed|wooden|hook|peg)[ -](a |an |one |his |her )?(left |right )?(hand|arm|leg|foot)\b', 'writing': r'\b(reads|labell?ed|lettering|written on|numbered|spelling)\b'}
for t, x in A:
    k = key(t, x); txt = ' '.join(str(x.get(f, '')) for f in ('name', 'twist', 'personality', 'expression', 'face', 'bodyText', 'clothes', 'clothingSubtype', 'kit', 'variant', 'mark', 'restraint', 'before', 'jobPiece', 'keepsake', 'work', 'transform'))
    for f in NEED:
        if not x.get(f): bad['empty ' + f].append(k)
    for n, p in W.items():
        for m in re.finditer(p, txt, re.I): bad['word ' + n].append(f'{k}: ...{txt[max(0, m.start() - 35):m.end() + 25]}...')
    if len(x['palette']) != 3 or not all(re.fullmatch(r'#[0-9a-fA-F]{6}', c[1]) for c in x['palette']): bad['palette'].append(k)
    if x.get('bulge') == 'large' and (not x.get('lowerGarment') or x['clothes'].count(x['lowerGarment']) != 1): bad['lower garment'].append(k)
    if t.endswith('-woman') and x.get('bulge') not in (None, '', 'none'): bad['bulge on a woman'].append(k)
    if x['kind'] == 'merc' and not x['clothingFamily'] or x['clothingFamily'] == 'armored': bad['clothing family'].append(f'{k} {x["clothingFamily"]}')
    if x['kind'] == 'thrall':
        for f in ('disposition', 'before', 'clothesKind', 'restraint'):
            if not x.get(f): bad['empty ' + f].append(k)
        if re.search(r'\bleather', x['restraint'], re.I): bad['leather restraint'].append(f'{k}: {x["restraint"][:110]}')
        if x['clothesKind'] == 'rags' and not x.get('ragsCut'): bad['rags without cut'].append(k)
    if x['clothingFamily'].startswith('armored') and re.search(r'\bopen (over|at the chest|on|to the)|hangs? open|unbuckled|bare (belly|midriff|chest|stomach)', x['clothes'], re.I): bad['armour maybe open'].append(f'{k}: {x["clothes"][:230]}')
for t, R in T.items():
    g = defaultdict(list); [g[x['group']].append(x) for x in R]
    for n, v in g.items():
        if len({x['archetypeFamily'] for x in v}) < len(v): bad['same archetype in a job'].append(f'{t} {n}')
        c = Counter(x['clothingFamily'].split(',')[0] if x['clothingFamily'].startswith('armored') else x['clothingFamily'] for x in v if x['clothingFamily']); [bad['3 of one clothing family in a job'].append(f'{t} {n} {a} {b}') for a, b in c.items() if b > 2]
        want = (5 if n.startswith('thrall') or any('work skill' in x['job'] for x in v) else 4); [bad['looks in a job'].append(f'{t} {n} {len(v)}') for _ in [0] if len(v) != want]
    if len({x['id'] for x in R}) < len(R): bad['double id'].append(t)
    near = U.tooNear([x for x in R if x['kind'] == 'merc']); near and bad['schemes under 35'].append(f'{t} {near}')
for f in ('name', 'twist', 'face', 'clothes'):
    c = Counter((t.split('-')[1], x[f].lower()) for t, x in A); [bad['same ' + f].append(f'{k} x{n}') for k, n in c.items() if n > 1]
for t in T:
    L = [x['heightCm'] for x in T[t]]; print(t, len(L), 'heights', min(L), max(L), '| dispositions', len({x.get('disposition') for x in T[t] if x['kind'] == 'thrall'}), '| families', len({x['archetypeFamily'] for x in T[t]}))
for k, v in bad.items(): print(f'\n## {k}: {len(v)}'); [print('  ', y[:300]) for y in v[:14]]
