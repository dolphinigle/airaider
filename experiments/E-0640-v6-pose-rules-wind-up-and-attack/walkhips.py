"""Round 12 (the designer: "only the hips turn  work on all 6 from what i see? can you demo more just htat one"): the other nine people; a carrying hand stays still, the free arm swings. python3 -B walkhips.py; then walkknee.py draw 6 hip3"""
import json, poses as Q
W = Q.W; J = {}; ONE = ('Left arm forward.', 'Left arm back.'); TWO = ('Left arm forward.', 'Right arm forward.'); NO = ('', '')
HOLD = {'catkin-woman/smithing-3': (ONE, 'Glowing blade in her right hand.'), 'westerner-woman/negotiation-1': (ONE, 'Wig stand under her right arm.'), 'elf-man/thrall-lore-3': (ONE, 'Tied books over his right shoulder.'), 'orc-woman/thrall-cooking-1': (ONE, 'Skimmer in her right hand.'), 'westerner-woman/thrall-melee-2': (TWO, 'A hatchet in each hand.'),
 'catkin-man/two-handed-heavy-3': (ONE, 'Giant cleaver on his right shoulder.'), 'northerner-woman/elemental-2': (NO, 'Tiny flame in her cupped hands.'), 'catkin-man/bow-2': (TWO, 'Bow on his back.'), 'westerner-woman/holy-3': (ONE, 'Standard upright in her right hand.')}
for s, (arm, h) in HOLD.items():
    n = Q.Q8(s); p = open(f'{Q.HERE}/prompts-walk/leg3-{n}.txt').read(); i = p.index('Walking, right leg forward'); j = p.index('The wind-up. ')
    p = p[:i] + ''.join(f'Walking to the right, {l} LEG FORWARD. Side view, only the hips rotated, {l.lower()} hip forward. {a} {h}'.replace('  ', ' ') + '\n' for l, a in zip(('RIGHT', 'LEFT'), arm)) + p[j:]
    for a, b in ((' In the two walking cells it shows only the size; move the whole body freely.', ''), ('The character is turned to the right in three-quarter view, and', 'The character is turned to the right in three-quarter view; only the two walking pictures are a side view. In every picture')): assert p.count(a) == 1, (n, a); p = p.replace(a, b)
    open(f'{Q.HERE}/prompts-walk/hip3-{n}.txt', 'w').write(p); J['hip3-' + n] = [W + '/in/template.png', f'{W}/raw/inputs/{n}.png']
json.dump(J, open(W + '/jobs-hip3.json', 'w'), indent=1); print(len(J))
