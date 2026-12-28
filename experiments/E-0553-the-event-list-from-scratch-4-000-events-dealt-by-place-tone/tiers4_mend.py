"""Mends to the tier-ups' picture plans after the readers and my own read: python3 tiers4_mend.py (safe to run twice). A number is a person's place in the row; 'place' as a pair replaces a piece of it"""
import json, re, glob
M = {
 'n0293t3': {'place': ('a grand grey stone stable', 'one shaggy long-horned red cow in front with a hind leg still raised, a grand grey stone stable')},
 'n0022t4': {0: 'the guard with the king puppet on one hand and the bear puppet on the other, making them talk', 1: 'a thrall watching through the bars, a hand over his mouth', 'view': "from inside the yard, her at the little stage, the watching faces behind the bars at the back"},
 'n0083t2': {0: 'the alchemist, stirring a bowl of stew with a glass rod and writing in his notebook', 1: 'the cook with the empty tray, staring at him'},
 'n0098t4': {1: 'his friend, wet from the rain, hanging her dripping cloak over his armored shoulder'},
 'n0034t2': {0: 'the farmer cutting one yellow pear into very thin slices', 'place': ('red apples, yellow pears and purple plums', 'red apples, purple plums and hard green pears')},
 'n0145t3': {0: 'the old thrall, worn out, an iron ball chained to his ankle', 1: 'the thrall woman behind him, secretly pushing his iron ball along with her foot'},
 'n0287t4': {0: 'the old countess, smiling politely, dropping half a bun into the goldfish basin behind her back'},
 'n0530t4': {'place': ('a huge woven battle tapestry', 'a huge woven tapestry of a battle, a brave knight in front and one man running away at its edge,')},
 'n0176t4': {1: 'the startled thrall sitting on the grass below, an arrow standing in the ground right beside him'},
 'n0314t4': {'view': 'low and wide, from the side, the five windows towering behind them'},
 'n0183t2': {0: 'the carpenter, carrying the front end of a fine cupboard through the door', 1: "his helper, carrying the cupboard's other end"},
 'n0245t3': {0: 'the old merc, dancing on top of a sturdy oak table'},
 'n0306t4': {0: 'the thrall in front, on tiptoe, carrying one end of the tall black cabinet of blades', 1: 'the thrall behind, on tiptoe, carrying its other end', 'place': (', a tall black cabinet lined with red velvet, blades gleaming inside', '')},
 'n0386t2': {'view': 'full figure, from the side, the new trousers in plain sight'},
 'n0022t2': {0: 'the old thrall, shivering on his own woven rug', 1: 'the thrall woman next to him, laying her own woven rug over him'},
 'n0124t4': {'place': ('one enormous painting of a phoenix,', 'one enormous painting of a phoenix with one wing clearly longer than the other,')},
 'n0287t2': {'place': 'a broad brown stone stable with worn, patched leaf green walls, roomy straw-deep pens along the back, one long feeding trough in front of them, a great stag with wide antlers, two bright blue and green peacocks, a sheep and a small red fox all eating from it side by side'},
 'n0161t3': {1: 'the proud cook, holding out a plate with one plain salted fish on it'},
 'n0005t4': {0: 'the visitor, pouring water from a silver watering can over a great crystal'},
 'n0271t4': {0: 'the captain, frowning at a letter covered in little drawings of onions, eggs and a fish'},
 'n0083t3': {'view': 'past the end of a glass tube with one bright drop hanging from it, faces in a row'},
 'n0124t2': {1: 'a guilty painter with a cracked egg over her paint bowl, eggshells beside it'},
 'n0254t3': {0: 'an eager merc, hand thrust up', 1: 'a merc pushing forward, hand up', 2: 'a merc on tiptoe, waving a raised hand', 'view': 'past the steaming kettle in front, down onto the raised hands'},
 'n0043t3': {0: "the mage, standing on a broad orc merc's shoulders, stretching for the top scroll", 1: 'a merc holding him up by one leg', 2: 'a merc holding him up by the other leg'},
 'n0296t2': {'place': ('on its crossbars', "on its crossbars, one arrow right in the middle of the yellow one")},
 'n0128t2': {'view': 'from outside the bars, past the jailer, onto the captive and the loose board'},
 'n0384t2': {'mood': 'playful, cozy delight'},
 'n0034t3': {'view': 'wide, down the sunflower row along the rope, one single sunflower standing out of line'},
 'n0124t3': {0: 'the captain, asleep in his chair, mouth open', 1: 'the artist, painting him just so, open mouth and all'},
 'n0340t3': {0: 'the short guest, feet dangling above the floor', 1: 'our envoy, her own feet pulled up off the floor too'},
 'n0026t4': {0: 'the merc who pretended to be ill, his face screwed up, already running for the door', 1: 'the apothecary, spoon still in the air', 'view': 'wide, him in front, her behind the counter'},
 'n0199t4': {'view': "over the keeper's shoulder at the big merc bending down to her"},
 'n0110t4': {'view': 'from the end of the table, along the row of faces'},
 'n0339t2': {0: 'our merc in a long nightshirt, stretching lazily under the blanket', 'tone': 'middle'},
 'n0083t4': {'place': ('a table of perfume bottles on the left', 'a table of perfume bottles on the left, a black flame burning in a lidded glass jar on a stand in the middle')},
 'n0084t4': {'add': ['a visitor bowing deeply to them, 45', 'orc', 'man', 'burly', ''], 'view': 'from beside the bowing visitor, looking up at the two in the box'},
 'n0339t4': {'view': 'from the side, both armchairs and both faces in the firelight'},
 'n0348t2': {'view': 'from the side of the round table, both faces and her winning cards in sight'},
 'n0010t4': {'view': 'from the side, low over the clean floor, the mercs at the threshold on one side, the steaming pool beyond on the other'},
 'n0152t3': {'place': ('at the back, stacks', 'at the back, a block of pale stone hanging from its rope with her lunch bundle on top, stacks')},
 'n0069t3': {'behind': 'nobody', 'others': []},
 'n0026t3': {0: 'the bashful snorer, a big merc, holding a steaming cup of herb tea while his comrades thank him'},
 'n0145t4': {'kind0': 'brown dragon, tail with a curved blade tip'}}
if __name__ == '__main__':
    n = 0
    for f in sorted(glob.glob('table/art/tu?.jsonl')):
        L = [json.loads(l) for l in open(f)]
        for r in L:
            for k, v in M.get(r['id'][:-2], {}).items():
                if isinstance(k, int):
                    if k >= len(r['people']): print('no person', r['id'], k, r['people']); continue
                    a = re.search(r', ([a-z-]+|\d+)$', r['people'][k][0]); r['people'][k][0] = v + a[0]
                elif k == 'add':
                    if v not in r['people']: r['people'].append(v)
                elif k == 'kind0': r['people'][0][4] = v
                elif isinstance(v, tuple):
                    if v[1] and v[1] in r[k]: continue
                    if v[0] not in r[k]: print('not found', r['id'], v[0]) if v[1] else None; continue
                    r[k] = r[k].replace(v[0], v[1])
                else: r[k] = v
                n += 1
        open(f, 'w').write(''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in L))
    print(n, 'mends in', len(M), 'rows')
