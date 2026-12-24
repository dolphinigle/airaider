# E-0650 round 10 (the knight alone, six steps from very vague to the full knight, two ways). Writes prompts/c10-*.txt and jobs10.txt
import os
H = os.path.dirname(os.path.abspath(__file__))
G = """Concept art for a desktop fantasy game, 16:9 landscape, with no interface at all: no panel, icon, letter or number. The place is the gatehouse hall of the first attached picture, calm and dim behind.

One and the same mysterious fighter stands six times side by side, evenly spaced, the same height, about three fifths of the picture tall, each whole from head to foot, a little turned to the right, calm. It is a scale: from left to right the figure goes in six even steps from very vague to fully shown. The first is as plain as the large grey figure of the second attached picture; the last is as detailed as the large knight of the third attached picture; each step in between adds a little and is clearly different from its neighbours. In all six the person is wholly hidden: the helm is closed with a dark eye slit, no skin, hair or eyes show, hands are in gauntlets, and a medium build leaves open whether it is a man or a woman. The same grey steel, the same dull grey cloth and the same purple trim run through all six.

"""
FIN = """

They are the game's sprites: solid near-black outlines, thickest round the outer silhouette, cel shading, opaque shapes, a grown person about five heads tall.

Background: opaque, painted to every edge.
"""
T = {
 'a-cloak': """From left to right:
1. a hooded cloak to the ground, black shadow under the hood, only the faint edge of a helm in it.
2. the hood is down on the shoulders: a smooth closed helm above the closed plain cloak.
3. the same, with plain steel shoulder plates over the cloak and a sword's hilt showing at its edge.
4. the cloak stands open a hand's width down the front: a plain breastplate, a belt and one gauntlet on the sword's hilt show.
5. the cloak hangs back from the shoulders: whole plain plate armour, a short surcoat, both gauntlets on a sword set point down.
6. the full knight of the third attached picture: worn full plate with all its straps and joints, a torn surcoat, a greatsword.""",
 'b-armour': """None of them wears a cloak. From left to right:
1. a closed helm over one long plain surcoat that falls straight to the ground and hides arms and legs, like a pillar.
2. the same with a plain mail collar and simple rounded shoulders of steel.
3. the surcoat ends at the shins over plain steel boots; the arms show as plain steel shapes at the sides.
4. a knee-long surcoat with a belt over smooth plain plate, both gauntlets on a simple sword set point down.
5. full plate with clear joints, a crest line on the helm, a short surcoat with a trim, a good sword.
6. the full knight of the third attached picture: worn full plate with all its straps and joints, a torn surcoat, a greatsword.""",
}
GB = G.replace("a little turned to the right, calm", "seen straight from behind, the back turned to the viewer, looking away into the hall, calm").replace("the helm is closed with a dark eye slit, no skin", "one sees only the back of the helm or hood, no skin")
assert GB.count("from behind") == 1 and GB.count("back of the helm") == 1
B = {'c-back': """All six are seen straight from behind. From left to right:
1. a hooded cloak to the ground, one plain shape, the hood up.
2. the hood lies down on the back: the smooth back of a closed helm above the closed plain cloak.
3. the same, with plain steel shoulder plates over the cloak and a long sword slung straight down the back in a plain scabbard.
4. a cloak half as wide hangs from one shoulder: on the other side a plain backplate, a belt and a steel arm show.
5. a short cape only: whole plain plate armour from behind, helm with a small crest, the sword across the back.
6. the full knight of the third attached picture as seen from behind: worn full plate with its straps and joints, a torn surcoat, a greatsword on the back."""}
ONE = """Concept art for a desktop fantasy game, 16:9 landscape, with no interface at all: no panel, icon, letter or number. The gatehouse hall of the first attached picture at dusk. One mysterious fighter stands alone in the middle of the floor with the back turned to the viewer, seen straight from behind, whole from head to foot, about two thirds of the picture tall, looking out through the open gate into the evening: a smooth closed helm, plain steel shoulder plates, a long worn grey cloak with a broad purple trim falling to the ground, a long sword slung straight down the back. No skin or hair shows, and a medium build leaves open whether it is a man or a woman. A soft purple light lies on the floor round the hem and a few purple sparks rise; the rest of the hall is dim. A held breath before they turn round."""
SIT = G.replace("stands six times side by side", "sits six times side by side").replace("about three fifths of the picture tall", "about half the picture tall").replace("a little turned to the right, calm", "each on the same plain low wooden crate, a little turned to the right, calm and waiting")
assert SIT.count("sits six") == 1 and SIT.count("wooden crate") == 1
B['e-sit'] = """All six sit, still wrapped in the cloak; since they sit, the cloak's lower edge parts or rides up and the steel greaves and armoured boots show under it. From left to right:
1. a hooded cloak drawn close round the whole body, black shadow under the hood, only the toes of two steel boots under the hem.
2. the same, the hood up with the edge of a helm in its shadow, the greaves showing to the shins.
3. the hood down, a smooth closed helm, the closed cloak over the body, the greaves showing to the knees, a sword in its scabbard leaning at the shoulder.
4. leaning forward, elbows on the knees, both gauntlets on the hilt of a sword standing point down between the boots, the cloak over shoulders and back, greaves and knee plates showing.
5. the cloak thrown back over one shoulder: plain breastplate, one steel arm on the knee, whole legs in plain plate, the sword across the lap.
6. the full knight of the third attached picture, sitting: worn full plate with its straps and joints, a torn surcoat, the greatsword held upright, the cloak only behind."""
J = []
for k, t in B.items(): open(f'{H}/prompts/c10-{k}.txt', 'w').write((SIT if k == 'e-sit' else GB) + t + FIN); J.append(f'c10-{k} raw/refs/bg-gate.jpg raw/refs/knight-vague.png raw/refs/knight-full.png')
open(f'{H}/prompts/c10-d-back-one.txt', 'w').write(ONE + FIN.replace("They are the game's sprites", "The fighter is the game's sprite")); J.append('c10-d-back-one raw/refs/bg-gate.jpg raw/refs/knight-vague.png')
open(f'{H}/jobs10b.txt', 'w').write('\n'.join(J) + '\n')
J = []
for k, t in T.items(): open(f'{H}/prompts/c10-{k}.txt', 'w').write(G + t + FIN); J.append(f'c10-{k} raw/refs/bg-gate.jpg raw/refs/knight-vague.png raw/refs/knight-full.png')
open(f'{H}/jobs10.txt', 'w').write('\n'.join(J) + '\n')
s = open(H + '/pack.py').read()
if 'c10-' not in s:
    s = s.replace("PIC = [(", "PIC = [('The knight, from very vague (1) to fully shown (6)', [('c10-a-cloak', 'A. The cloak opens step by step: 1 to 6, left to right'), ('c10-b-armour', 'B. No cloak, the armour gets plainer or fuller: 1 to 6, left to right')]), (", 1).replace('k[:3] in (', 'k.split("-")[0] + "-" in (').replace('"c9-")', '"c9-", "c10-")').replace("('As vague as the cloak'", "('Earlier: as vague as the cloak'")
    open(H + '/pack.py', 'w').write(s)
