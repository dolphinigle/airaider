"""The twelve icons Haiku named as another object, with a look that shows the thing's working shape: python3 again.py
Changes the look in raw/table/EFFECT.txt, and adds the sheets ic-65 to ic-67 to icons.json (a relic on two sheets: the later one wins when cut in order)."""
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
NEW = {
 'smithy-5-1': 'A great sharpening wheel of white stone, thick as a millstone, standing upright on an axle in a silver trestle shaped as two wolves, with a long crank handle at the side and a small water trough below.',
 'smithy-4-1': 'A straight black iron fire poker with a pointed tip and a small side hook just above it, the whole tip end glowing bright orange, and a short handle at the other end shaped as a ram\'s head.',
 'roguery-2-1': 'A plain, thin gold finger ring, scratched and slightly bent, standing upright, with two tiny clasped hands on its front like a signet.',
 'constitution-3-1': 'An empty bear skin hanging flat from a wooden peg like a cloak on a wall, shaggy and dark brown, the head a limp hood with no eyes, broad paws dangling, rust-red wool lining showing at the open front, and a bronze claw clasp.',
 'whipping-yard-3-1': 'Wooden stocks for the feet: two long red-brown oak planks set on edge one above the other between two short posts, two big round ankle holes cut where the planks meet, black iron hinge at one end and a big padlock at the other.',
 'torture-room-4-1': 'A long, narrow, empty table frame of dark oak on four legs, a thick wooden roller across each end with a spoked hand wheel at its side, ropes running from both rollers to iron cuffs lying in the middle, and purple light glowing on the wheels.',
 'smithy-3-1': 'Fireplace bellows seen from the side, held half open: two pear-shaped boards of dark ship\'s timber with two handles at the wide end, deep cream sailcloth folds between them, a long brass nozzle at the narrow end, and a brass anchor on the top board.',
 'all-skills-5-1': 'A long, broad crimson silk ribbon sash, tied in one loop as worn from shoulder to hip, its two gold-fringed ends hanging, set along its length with a row of small round jewelled badges, and a great gold star at the knot.',
 'magic-2-1': 'A short, slim magic wand of honey-brown willow, no longer than a forearm and slightly crooked, thick at the handle and thin at the tip, with uneven knife marks, a strip of green bark round the handle and one tiny leaf sprouting near the tip.',
 'magic-3-1': 'A short, slim magic wand, straight and glossy black, with a smooth silver cap at its tip, a rounded white bone handle, and a row of tiny silver hats inlaid along it.',
 'pasture-4-1': 'A round white-wood milk pail with silver hoops and a curved carrying handle, tipped right over on its side, thick glowing white milk standing in its open mouth like a frozen wave that does not fall.',
 'torture-room-2-1': 'A small thumbscrew of dark grey iron: two short flat bars, one above the other, with two thumb-sized notches between them, joined by three upright screws, the middle one topped with a big butterfly-shaped turning handle.',
}
SHEETS = {'ic-65': ['smithy-5-1', 'magic-2-1', 'constitution-3-1', 'torture-room-2-1'], 'ic-66': ['smithy-4-1', 'roguery-2-1', 'whipping-yard-3-1', 'pasture-4-1'], 'ic-67': ['smithy-3-1', 'all-skills-5-1', 'magic-3-1', 'torture-room-4-1']}
for i, look in NEW.items():
    k, s, n = i.rsplit('-', 2); f = f'raw/table/{k}.txt'; L = open(f).read().split('\n'); j = (int(s) - 2) * 8 + int(n) - 1
    p = L[j].split(' | '); assert p[0] == s and len(p) == 5, (i, L[j]); p[4] = look; L[j] = ' | '.join(p); open(f, 'w').write('\n'.join(L))
S = json.load(open('icons.json')); S.update(SHEETS); json.dump(S, open('icons.json', 'w'), indent=0)
print(len(NEW), 'looks changed;', len(S), 'sheets')
