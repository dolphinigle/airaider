"""Round 4: legs swapped, no shade, two short lines; the character's own walk sentence says nothing about legs. python3 -B walkshort.py prep; then walkknee.py draw 6 leg2"""
import json, poses as Q
W = Q.W
OWN = {'catkin-woman/smithing-3': 'glowing blade laid across both raised palms like a crown, chin high.', 'wolfkin-man/intimidation-1': 'chin high, one hand behind his straight back, his whip trailing from the other.', 'westerner-woman/negotiation-1': 'nose in the air, wig stand balanced on one palm like a waiter\'s tray.',
 'elf-man/thrall-lore-3': 'bent forward under the tied books on his back, twine gripped over one shoulder, eyes downcast.', 'orc-man/doctor-2': 'leaning forward, rolled stretcher across his back, a steady look ahead.', 'orc-woman/thrall-cooking-1': 'fritter plate balanced on her head, skimmer swinging, mouth open in cheerful chatter.',
 'westerner-woman/thrall-melee-2': 'heavy shoulders rolling, hatchets low, long chains dragging behind her, teeth bared.', 'dragonkin-man/polearm-1': 'stiff as on parade, halberd upright on his shoulder, tail swinging, scowling straight ahead.', 'catkin-man/two-handed-heavy-3': 'belly first, giant cleaver upright on his shoulder, free fist swinging, glaring ahead.',
 'northerner-woman/elemental-2': 'bent over the tiny flame in her cupped hands, the raindrop bobbing behind.', 'catkin-man/bow-2': 'bow slung on his back, cradling his white quiver like a baby, brows worried.', 'westerner-woman/holy-3': 'standard upright before her, free arm waving everyone onward, cloak sailing, chin up.'}
J = {}
for x in json.load(open(Q.HERE + '/poses.json')):
    n = Q.Q8(x['id']); p = open(f'{Q.HERE}/prompts-walk/leg-{n}.txt').read(); i = p.index('Walking, first step.'); j = p.index('The wind-up. '); o = OWN[x['id']]
    p = p[:i] + f'Walk 1. A long step, the red leg in front, the blue leg behind; {o}\nWalk 2. The next long step, the blue leg in front, the red leg behind; {o}\n' + p[j:]
    p = p.replace('red and blue only mark which leg is which, the character keeps their own colours and even light.', 'its red leg and blue leg are the same two legs in both cells, painted in the character\'s own colours.')
    assert 'same two legs' in p; open(f'{Q.HERE}/prompts-walk/leg2-{n}.txt', 'w').write(p); J['leg2-' + n] = [W + '/in/template-leg.png', f'{W}/raw/inputs/{n}.png']
json.dump(J, open(W + '/jobs-leg2.json', 'w'), indent=1); print(len(J))
