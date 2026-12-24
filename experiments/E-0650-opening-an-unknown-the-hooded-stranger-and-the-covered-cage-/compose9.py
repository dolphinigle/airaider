# E-0650 round 9 (as vague as the first cloak): eight leans, Melee in four star versions, the four tied. Writes prompts/c9-*.txt and jobs9.txt
import os
H = os.path.dirname(os.path.abspath(__file__))
GATE, PENS, CLOAK = 'raw/refs/bg-gate.jpg', 'raw/refs/bg-pens.jpg', 'raw/refs/cloak.png'
def G(place): return f"Concept art for a desktop fantasy game, 16:9 landscape, with no interface at all: no panel, icon, letter or number. The place is the {place} of the first attached picture, calm and dim behind.\n\n"
VAGUE = """The second attached picture is the model: a hooded cloak, one big plain shape from head to ground in one dull colour, a few large folds, black emptiness for a face, one plain coloured trim, and nothing else. Every figure here is exactly as plain, as quiet and as mysterious as that cloak: one large simple garment that falls to the ground and hides arms, hands, legs and feet, broad flat areas of one muted colour, a handful of big folds, one narrow plain trim, and only one single sign of who it may be. No belts, buckles, pouches, straps, patterns, embroidery, jewellery or small objects. The outline alone must tell them apart. No skin, hair or eyes show, and nobody can tell a man from a woman: a medium build, soft sloping shoulders."""
FIN = "They are the game's sprites: solid near-black outlines, thickest round the outer silhouette, simple cel shading in two tones, opaque shapes, in the finish of the second attached picture. All stand still, evenly spaced, each whole, the same height, about three fifths of the picture tall."
T = {
 'v1': (G('gatehouse hall') + VAGUE + """

Four stand side by side, from left to right, each with its one sign:
1. fighter: a smooth closed steel helm with one dark slit, above a plain long grey surcoat cloak. Green trim.
2. cook: a plain long cream linen cloak whose ordinary round soft hood hangs low over black shadow; one big black iron pan is slung on the back, its round edge and handle showing past the shoulder. Blue trim.
3. mage: a plain long dusk blue-grey robe with a very deep wide hood, straight and simple, over black shadow in which one small dim violet spark floats, one plain wooden staff beside it. Purple trim.
4. wolfkin: a plain long grey fur mantle, its hood standing up in two pointed ears over black shadow. Amber gold trim.

""" + FIN, f'{GATE} {CLOAK}'),
 'v2': (G('gatehouse hall') + VAGUE + """

Four stand side by side, from left to right, each with its one sign:
1. doctor: a plain long black coat cloak, a plain pale beaked mask under a flat black hat. Green trim.
2. smith: a plain long scorched brown leather cloak with an ordinary deep hood over black shadow, one great plain iron hammer standing head down on the floor before it. Blue trim.
3. from the eastern lands: a plain long straight indigo robe, a deep woven straw basket hat over the whole head down to the shoulders. Purple trim.
4. dragonkin: a plain long charcoal mantle, its hood pushed up by two swept back horn shapes over black shadow. Amber gold trim.

""" + FIN, f'{GATE} {CLOAK}'),
 'v-stars': (G('gatehouse hall') + VAGUE + """

One and the same fighter four times side by side, in the same stance and with nearly the same outline, the one sign being the closed helm with one dark slit above a plain long surcoat cloak. The versions differ only in cloth, metal and trim, from left to right:
1. a dull dented iron helm, a coarse frayed grey cloak, a thin green trim.
2. a clean steel helm, a whole heavy grey-blue cloak, a clear blue trim.
3. a dark blackened helm with a thin silver edge, a deep dark velvet cloak, a broad purple trim that glows softly.
4. a pale gold helm, a heavy white cloak falling in long folds, a broad amber gold trim that shines and lights the floor round it.

""" + FIN, f'{GATE} {CLOAK}'),
 'v-tied': (G('prison hall') + VAGUE + """

Four captives stand side by side. Each is bound over the garment with one thick plain rope wound three times round the chest and arms, its end hanging to the floor, so that the cloth is drawn in and one sees at once that it is a prisoner; the rope is the only thing added. From left to right, each with its one sign:
1. fighter: a smooth closed steel helm with one dark slit, above a plain long grey surcoat cloak. Green trim.
2. cook: a plain long cream linen cloak whose ordinary round soft hood hangs low over black shadow; one big black iron pan is slung on the back, its round edge and handle showing past the shoulder. Blue trim.
3. mage: a plain long dusk blue-grey robe with a very deep wide hood, straight and simple, over black shadow in which one small dim violet spark floats. Purple trim.
4. wolfkin: a plain long grey fur mantle, its hood standing up in two pointed ears over black shadow. Amber gold trim.

""" + FIN, f'{PENS} {CLOAK}'),
}
J = []
for k, (t, r) in T.items(): open(f'{H}/prompts/c9-{k}.txt', 'w').write(t + "\n\nBackground: opaque, painted to every edge.\n"); J.append(f'c9-{k} {r}')
open(f'{H}/jobs9.txt', 'w').write('\n'.join(J) + '\n')
s = open(H + '/pack.py').read()
if 'c9-' not in s:
    s = s.replace("PIC = [(", "PIC = [('As vague as the cloak', [('c9-v1', 'Melee, Cooking, Magic, Wolfkin'), ('c9-v2', 'Doctor, Smithing, Eastern human, Dragonkin'), ('c9-v-stars', 'Four star versions (Melee)'), ('c9-v-tied', 'Captives, tied: Melee, Cooking, Magic, Wolfkin')]), (", 1).replace('"c8-")', '"c8-", "c9-")').replace("('Recruits: the person hidden", "('Earlier: the person hidden").replace("('Captives: tied up", "('Earlier: captives, tied up")
    open(H + '/pack.py', 'w').write(s)
