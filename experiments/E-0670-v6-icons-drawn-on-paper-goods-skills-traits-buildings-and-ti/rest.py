"""What is drawn and where, and the prompts for all that is not: python3 rest.py -> prompts/z-*.txt, jobs-z.txt, where.json"""
import json, os, re, sys, prompts as p, table
from table import T
W = {}  # (group, name) -> picture id
def put(g, n, k): assert n in T[g], (g, n); W[g, n] = k
for i, (g, n, _) in enumerate(p.SAMPLES):
    if g in T and n in T[g] and n != 'Arm': put(g, n, f'k-{i % 8}-{i // 8}')
for i, (n, _) in enumerate(p.CON): put('Personality and mood', n, f'p-{i % 7}-{i // 7}')
for i, (n, k, _) in enumerate(p.FAC): put('Factions', n, {'jarldom': 'f-3-0', 'empire': 'f-3-1', 'throne': 'f-3-2'}.get(k, f'f-{i // 4}-{i % 4}'))
for n in T['Faction marks']: put('Faction marks', n, 'fac-mark-' + n.lower().replace(' ', '-') + '-full')  # many-coloured, lifted by E-0673 marks.py (point 2707); without -full: the one-colour ones of marks.py
put('Injuries', 'Arm', 'f-3-3'); put('Goods', 'Iron', 'w-mix-2'); put('Goods', 'Steel', 'w-mix-3'); put('Skills and attributes', 'Strength', 'w-mix-1')
for s, L in {'c4-farm1': 'Vegetables Grain Flax Fruit', 'c4-farm2': 'Flowers Smokeleaf - Mandrake'}.items():
    for c, n in enumerate(L.split()):
        if n != '-': put('Goods tiles', 'Farm: ' + n, f'{s}-{c}')
for s, L in {'c4-smithy1': ['Iron', 'Steel', 'Chains', 'Iron tools'], 'c4-smithy2': ['Steel tools', 'Cages', 'Armaments', 'Armour'], 'c4-smithy3': ['Fine armaments', None, 'Machinery']}.items():
    for c, n in enumerate(L):
        if n: put('Goods tiles', 'Smithy: ' + n, f'{s}-{c}')
put('Embassy, empty and winter tiles', 'Empty: Farm', 'c4-farm2-2'); put('Embassy, empty and winter tiles', 'Empty: Smithy', 'c4-smithy3-1')
for c, (g, n, _) in enumerate(p.TS):
    n = {'Embassy: Kingdom': 'Embassy wagons: Kingdom', 'Kitchen: Soup of fish': None}.get(n, n)
    if n: put(g, n, f'k-tiles-{c}')
for i, g, N in p.Q4:
    for c, n in enumerate(N): put(g, n, f'{i}-{c}')
for c, (g, n) in enumerate(p.RE): put(g, n, f'r-elf-{c}')
for i, _, _, N in p.FAM:
    for c, n in enumerate(N): put('Buildings', n, f'{i}-{c}')
# the designer's notes, first ideas until another is picked; Menus' two drawn beside the notice board
for g, n, k in [('Skills and attributes', 'Roguery', 'r-rog-0'), ('Backgrounds', 'Soldier', 'r-sol-0'), ('Needs', 'Discipline', 'r-dis-0'), ('Company numbers', 'Control', 'r-ctl-0'), ('Parts of the build menu and tabs', 'Captive buildings', 'r-cag-0'), ('Parts of the build menu and tabs', 'Quest buildings', 'r-qst-0'), ('Menus and layers', 'Quests', 'r-qst-2'), ('Menus and layers', 'Week plan', 'r-qst-3')]: put(g, n, k)
put('Prizes and items', 'Reroll orb', 'orb-0-0'); put('Prizes and items', 'Exalt orb', 'orb-0-1')  # point 3272
W.pop(('Buildings', 'Embassy')); W.pop(('Bonds', 'Married'), None)  # the blue flag was lost on the blue board; Married shares the wedding rings
FAMS = {'u-pre': 'Gate Library Colosseum Salon Tournament_Grounds Museum Garden Zoo Guild_Hall Armory Port', 'u-gat2': "Farm Pasture Hunter's_Lodge Work_Yard Mine", 'u-wrk': 'Workshop Tailor Smithy Alchemy_Lab Apothecary Kitchen Brewery Shrine Mage_Tower Scriptorium Atelier', 'u-mor': 'Mess_Hall Tavern Bathhouse Laundry Infirmary Common_Room Dormitory', 'u-cap': 'Prison Torture_Chamber Pillory_Hall Watchtower Thrall_Mess Discipline_Yard Captive_Yard Captive_Market Captive_Classroom', 'u-qst': 'War_Room Arsenal Inn Reliquary Training_Ground Training_Pit Market Contracts_Office Warehouse Embassy'}
FAMS = {k: [n.replace('_', ' ') for n in v.split()] for k, v in FAMS.items()}; assert sorted(sum(FAMS.values(), [])) == sorted(T['Buildings'])
S = []  # sheet, maker, [(group, name)]
def cut(items, tag, make, pad):
    for j in range(0, len(items), 4):
        b = items[j:j + 4]; b += [x for x in pad if x not in b][:4 - len(b)]; S.append((f'z-{tag}{j // 4:02}', make, b))
for f, N in FAMS.items():
    d = next(x[2] for x in p.FAM if x[0] == f); A = [('Buildings', n) for n in N]
    cut([x for x in A if x not in W], 's' + f[2:5], lambda L, d=d: p.famsign(d, L), [x for x in A if x in W])
own = [(g, n) for g in T for n in T[g] if T[g][n][:2] != '= ' and (g, n) not in W and g != 'Buildings']
A = [x for x in own if 'tiles' not in x[0]]; B = [x for x in own if 'tiles' in x[0]]
k = -(-len(A) // 4); A4 = [x for i in range(k) for x in A[i::k]]  # every k-th: a sheet mixes the groups, so its four are unlike one another
SA = [A[i::k] for i in range(k)]; kb = -(-len(B) // 4); SB = [B[i::kb] for i in range(kb)]
for i, b in enumerate(SA): S.append((f'z-i{i:03}', p.icons4, b))
for i, b in enumerate(SB): S.append((f'z-t{i:02}', p.tiles4, b))
for s, _, b in S:  # a short sheet is filled with a fresh take of something drawn before
    if len(b) < 4: b += ([('Company numbers', x) for x in ('Gold', 'Prestige', 'Morale', 'Terror')] if s[2] == 'i' else [('Goods tiles', x) for x in ('Farm: Flax', 'Smithy: Iron', 'Farm: Fruit')])[:4 - len(b)]
seen = {}
for s, m, b in S:
    assert len(b) == 4 and len(set(b)) == 4, (s, b)
    for c, x in enumerate(b):
        if x not in W: W[x] = f'{s}-{c}'
for c, x in enumerate(p.FIX): W[x] = f'r-fix{c // 4}-{c % 4}'
for i, x in enumerate(p.NEW): W[x] = f'n-{i % 5}-{i // 5}'
for i, x in enumerate(p.NT): W[x] = f'n-t-{i}'
W['Skills and attributes', 'Strength'] = 'r-str-0'
W['Menus and layers', 'Waiting list'] = 'waiting-1-2'  # D-1103 point 4610
PLAIN = {n: f'b-{i % 14:02}-{i // 14}' for i, n in enumerate(p.BLD)}  # every building without a sign
PLAIN |= {'Laundry': 'r-pal-0', 'Captive Classroom': 'r-pal-1'}
for n in p.BLD: W['Buildings', n] = 'on-' + n.lower().replace(' ', '-').replace("'", '')  # on its family's sign (signs.py)
for n in T['Faction marks']: W['Factions', n] = 'fac-emblem-' + n.lower().replace(' ', '-') + '-full'  # on the final cloth colours (points 2692, 2707)
for i, n in enumerate('Empire Tribes Woods Throne Horde Jarldom'.split()): W['Embassy, empty and winter tiles', 'Embassy wagons: ' + n] = f'wg-{i // 4}-{i % 4}'  # the final marks and colours (wagons.py, point 3667)
if __name__ == '__main__':
    for s, m, b in S:
        if not os.path.exists(f'raw/pics/{s}.png'): open(f'prompts/{s}.txt', 'w').write(m([T[g][n] for g, n in b]))
    open('jobs-z.txt', 'w').write(''.join(f'{s} 1024x1024\n' for s, _, _ in S)); json.dump({f'{g} / {n}': k for (g, n), k in W.items()}, open('where.json', 'w'), indent=0)
    miss = [(g, n) for g in T for n in T[g] if T[g][n][:2] != '= ' and (g, n) not in W]
    print(len(S), 'sheets', f'${len(S) * .0538:.2f}', 'drawn or planned', len(W), 'missing', miss)
