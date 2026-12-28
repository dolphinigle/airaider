"""The reader's finds in more2/ (lineread.py) and the missing work picture, by hand."""
import json, glob
M = {('catkin-man/faith-4', 'leisure'): 'He paints a wobbly golden eye onto a wooden plate with one thick finger, tongue out, delighted.',
 ('elf-man/crossbow-1', 'windup'): 'He crouches back on his heel, crossbow drawn up beside his cheek in both hands, eyes gone cold.',
 ('elf-man/crossbow-1', 'attack'): 'He strides forward and fires the crossbow at full arm\'s reach, coat skirts flying, face merciless.',
 ('dragonkin-woman/crossbow-2', 'talk'): 'She proclaims with one hand spread on her chest, the other sweeping wide, chin high.',
 ('westerner-woman/crossbow-2', 'sad'): 'She runs a thumb over seven notches cut in the stock of her crossbow, haunted.',
 ('southerner-man/fire-4', 'windup'): 'He draws both hands close to his lips, cupping the bright flame, chest filled with breath, smiling.',
 ('southerner-man/fire-4', 'attack'): 'He blows across his open palms, a long ribbon of flame coiling out ahead of him, eyes gleaming.',
 ('northerner-woman/dark-4', 'idle'): 'She leans her cheek on the top of her raised spiral lantern, half asleep on her feet, smiling.',
 ('northerner-woman/dark-4', 'talk'): 'She offers a big iron key on her open palm with a cosy, sleepy smile.'}
W = {('dragonkin-woman/crossbow-2', 'a'): 'She holds a blank scroll before a kneeling thrall, one clawed finger raised high above her horns, solemn.'}
n = 0
for p, T in (('lines', M), ('bigwork/work', W)):
    for f in glob.glob(f'more2/{p}/*.json'):
        q = json.load(open(f))
        for x in q:
            for (i, k), v in T.items():
                if x['id'] == i: x[k] = v; n += 1
        json.dump(q, open(f, 'w'), indent=0, ensure_ascii=False)
have = {x['id'] for f in glob.glob('more2/bigwork/work/*.json') for x in json.load(open(f))}; i = 'southerner-woman/lore-1'
if i not in have: json.dump([dict(id=i, where='station', work='pricking a new blinking star into a globe of the heavens', other='', a='She peers through her brass quadrant at a small star globe on its stand, one eye shut, spellbound.', b='She leans in and sets a tiny gold star on the globe with one fingertip, smiling dreamily.')], open('more2/bigwork/work/hand.json', 'w'), indent=0)
print(n, 'of', len(M) + len(W))
