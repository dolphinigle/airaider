"""The designer's picks by ear (2026-12-29): python3 picks.py writes raw/library.json, the candidate catalogue made from the live one."""
import copy, json
from pathlib import Path
from add import H, ROOT, o, y
L = json.loads((ROOT / 'v6/apps/game/music/library.json').read_text()); R = L['raid']; dark = R['slavers']
assert dark['id'] == 'raid-youfulca-dark', 'the picks are already in'
R['slavers'] = y('deadly', 'Deadly Sins', '【通常戦闘】Deadly Sins')
B = {q['battle']['title']: q['battle'] for q in L['quest']}  # pieces the game already has
R['soldiers'], R['catfolk-bazaar'] = copy.deepcopy(B['Fantasy Armies']), copy.deepcopy(B['Folk Arabian'])
R['southern-isles'] = o('war-on-water', 'War on Water: Chapter 3', 'yd', 'CC0 1.0', 'war-on-water-tracks', 'WoWChapter3.ogg', 'war-on-water-tracks.ogg', 3.0)
R['greenskins'] = copy.deepcopy(R['beasts']); R['orc-horde'] = copy.deepcopy(R['wolfkin-tribes'])
L['hold'] += [{k: v for k, v in o('x', 'Raeuber', 'Jan125', 'CC BY 4.0', 'raeuber', 'raeuber.ogg', 'raeuber.ogg').items() if k != 'entry_seconds'} | dict(id='hold-jan125-raeuber', seasons=['winter'])]
# Grotesques Writhing in the Dark: every eldritch place, one score a terrain; two scores that only an eldritch place played go to a neighbour
Q = {q['id']: q for q in L['quest']}; T = L['routes']
old = {s: T[s] for s in T if s.endswith('/eldritch')}
for s, was in old.items():
    t = s.split('/')[0]; T[s] = f'{t}-eldritch'
    L['quest'].append(dict(id=T[s], terrain=t, exploration=copy.deepcopy(Q[was]['exploration']), battle=copy.deepcopy(dark)))
for s in ('ruins/cultists', 'otherworld/devils'): T[s] = old[s.split('/')[0] + '/eldritch']
L['credits'] |= {'Jan125': dict(label='Jan125 on OpenGameArt.org', url='https://opengameart.org/users/jan125'), 'yd': dict(label='yd on OpenGameArt.org', url='https://opengameart.org/users/yd')}
del L['credits']['Dizzy Crow']  # his one piece is out
(H / 'raw/library.json').write_text(json.dumps(L, indent=2, ensure_ascii=False) + '\n')
print(len(old), 'eldritch places;', {k: v['title'] for k, v in R.items()})
