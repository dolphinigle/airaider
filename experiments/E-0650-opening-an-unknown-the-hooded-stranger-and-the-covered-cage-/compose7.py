# E-0650 round 7 (recruits wear their cover: real gear that hides the person): eight leans, one in four star versions, the opening. Writes prompts/c7-*.txt and jobs7.txt
import os
H = os.path.dirname(os.path.abspath(__file__))
GATE, CLOAK = 'raw/refs/bg-gate.jpg', 'raw/pics/c1-stranger.png'
G = "Concept art for a desktop fantasy game, 16:9 landscape, with no interface at all: no panel, icon, letter or number. The place is the gatehouse hall of the first attached picture at dusk, calm and dim behind.\n\n"
ROW = "Four mysterious newcomers stand side by side on the floor, evenly spaced, each whole from head to foot, about three fifths of the picture tall, in a calm, sure stance, a little turned. "
HID = "Each wears real, heavy, well-worn gear, the kind such a person would truly travel and work in, and it covers them wholly: no skin, no hair and no eyes show anywhere, hands in gloves, feet in boots, and where the face would be there is only metal, cloth or deep black shadow. The gear is broad and bulky, so nobody can tell a man from a woman. They look serious, cool and a little dangerous; nothing is a joke or a costume."
FIN = "They are the game's sprites: solid near-black outlines, thickest round the outer silhouette, cel shading, opaque shapes, a grown person about five heads tall, in the finish of the second attached picture's first figure."
S = lambda t: (G + ROW + HID + " From left to right:\n" + t + "\n\n" + FIN, f'{GATE} {CLOAK}')
T = {
 'w1': S("""1. a fighter: full dark plate armour, a closed great helm with a narrow black eye slit, a torn surcoat, gauntlets resting on the pommel of a greatsword set point down. Green cloth.
2. a travelling cook: a thick quilted long coat and leather apron, a wide scarf wound up over mouth and nose, a broad felt hat pulled low so that all between is black shadow, oven gloves, a tall pack frame on the back hung with iron pans, a stock pot, herbs and garlic, a cleaver in a belt sheath. Blue scarf.
3. a mage: heavy layered robes with worn silver embroidery, a deep hood in which only blackness shows, a high collar, long gloves, thick spell books chained at the belt, a tall gnarled staff with a dim stone. Purple lining.
4. a wolfkin hunter from the snows: a thick fur and leather coat to the shins, the big fur ruffed hood raised with two ear shapes standing in it, a carved bone face guard, fur mittens, a wolf tail hanging at the back, a long hunting spear. Amber gold cords."""),
 'w2': S("""1. a plague doctor: a long waxed black coat, a wide flat hat, a beaked leather mask with dark round glass eyes, thick gloves, a medicine case, bundles of herbs and small bottles on a bandolier. Green ribbon.
2. a smith: a heavy scorched leather coat and apron, a riveted iron forge mask with a dark slit, thick gauntlets, a great hammer over a coal-stained belt, tongs, embers glowing faintly in the seams. Blue cloth.
3. an eastern warrior: full laced lacquer armour, a horned helmet with a neck guard, a scowling iron face mask, dark cloth over the throat and eyes, two sheathed curved swords. Purple lacing.
4. a dragonkin knight: armour of overlapping black scale plates, a closed helm shaped round two swept back horns, a plated tail behind, clawed gauntlets, a long halberd, a thread of smoke from the helm's slits. Amber gold trim."""),
 'w-stars': (G + """One newcomer in four versions, from humble to legendary, stands side by side on the floor, evenly spaced, each whole from head to foot in the same calm stance: a fighter in full armour with a closed helmet, both gauntlets on the pommel of a greatsword set point down. """ + HID.replace('Each wears', 'Every version wears') + """ From left to right they grow a little taller and much richer:
1. a dented rusty bucket helm, patched mail and mismatched plates, a chipped sword, a ragged green scarf.
2. clean steel plate, a closed great helm with a short crest, a good sword, a whole blue surcoat.
3. dark blackened plate with silver engraving, a winged closed helm, a rune cut greatsword, a long purple cape, faint purple light in the eye slit.
4. legendary gold and white plate of masterful make, a tall crowned closed helm with a lion's face, a blazing greatsword, a long amber gold cape moving in its own wind, golden light in the eye slit and round the feet.

""" + FIN, f'{GATE} {CLOAK}'),
 'w-opens': (G + """A moment of surprise: a suit of full dark plate armour with a closed great helm has just burst off its wearer. In the middle of the floor stands the grown woman of the third attached picture, exactly her face, hair, clothes and weapons, whole from head to foot, about three fifths of the picture tall, in the glad pose of her right-hand figure. Round her in the air fly the empty pieces of the armour, helm, breastplate, shoulder plates, gauntlets, greaves and torn purple surcoat, outward in a ring, all hollow. Broad purple rays and sparks burst from behind her and light the dark hall. """ + FIN.replace("They are", "She and the pieces are"), f'{GATE} {CLOAK} raw/refs/who/meera.png'),
}
J = []
for k, (t, r) in T.items(): open(f'{H}/prompts/c7-{k}.txt', 'w').write(t + "\n\nBackground: opaque, painted to every edge.\n"); J.append(f'c7-{k} {r}')
open(f'{H}/jobs7.txt', 'w').write('\n'.join(J) + '\n')
s = open(H + '/pack.py').read()
if 'c7-' not in s:
    s = s.replace("PIC = [(", "PIC = [('Recruits: the person hidden in their own gear', [('c7-w1', 'Melee, Cooking, Magic, Wolfkin'), ('c7-w2', 'Doctor, Smithing, Eastern human, Dragonkin'), ('c7-w-stars', 'Four star versions (Melee)'), ('c7-w-opens', 'It opens')]), (", 1).replace('"c6-")', '"c6-", "c7-")').replace("('Believable covers, arms", "('Earlier: believable covers, arms")
    open(H + '/pack.py', 'w').write(s)
