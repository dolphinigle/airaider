# E-0650 round 11 (cloak over all, the legs show below, the headgear's shape shows a little): the knight in six poses, then eight leans. Writes prompts/c11-*.txt and jobs11.txt
import os
H = os.path.dirname(os.path.abspath(__file__))
R = 'raw/refs/bg-gate.jpg raw/refs/cloak.png'
def G(n): return f"""Concept art for a desktop fantasy game, 16:9 landscape, with no interface at all: no panel, icon, letter or number. The place is the gatehouse hall of the first attached picture, calm and dim behind. {n}

Every figure wears the same kind of cloak as the second attached picture: a plain heavy wool travelling cloak in one dull grey brown, big quiet folds, one narrow coloured trim, its hood up over the whole head and pulled low, so that the face is only black shadow. The cloak is closed and covers head, shoulders, arms, hands and body. Only two things tell who it may be: what shows under the lower edge of the cloak, the lower legs and feet, clearly and in good detail; and the shape of the headgear or head under the hood: the hood lies close over it, so the cloth itself clearly takes on its outline, and in the hood's opening, half lost in black shadow, one dim sliver of it is just visible. It is always covered by the hood, never bare. No skin, hair or eyes show, and a medium build leaves open whether it is a man or a woman. Nothing hangs on the cloak and nothing lies beside it.

"""
FIN = """

They are the game's sprites: solid near-black outlines, thickest round the outer silhouette, cel shading, opaque shapes, a grown person about five heads tall, in the finish of the second attached picture. Each is whole, evenly spaced, apart from the others.

Background: opaque, painted to every edge.
"""
SIT = "Four sit side by side, each on the same plain low wooden crate, turned a little to the right, knees apart, the cloak drawn round them and its lower edge riding up to just below the knees. From left to right, each with what shows below and the shape under the hood:\n"
T = {
 'a-knight': (G("One and the same knight, six times side by side in six poses, about half the picture tall."), """Below the cloak show steel greaves and armoured boots; the hood lies over a closed great helm: its flat top edge and hard round form press through the cloth, and in the opening of the hood one sees, dim in the shadow, the steel front of the helm with its cross-shaped ridge and dark eye slit, only its lower half catching a little light. This helm is in all the figures that face the viewer; from behind only its hard shape shows under the cloth. Purple trim. From left to right:
1. sitting on a low crate, upright, facing a little right, greaves showing to the knees.
2. sitting, leaning forward with the elbows on the knees under the cloak, head bowed, greaves to the knees.
3. sitting on the ground against a post, one knee drawn up, one leg stretched out, both greaves showing.
4. sitting on the crate with the back turned to the viewer, looking over the shoulder into shadow, the heels and calves of the greaves showing.
5. standing with the back turned, the cloak ending at the calves above steel heels.
6. standing, one foot forward on a low step, so that the cloak parts at the bottom over one whole greave."""),
 'b-leans': (G("Four newcomers, about half the picture tall."), SIT + """1. a cook: plain baggy linen trousers dusted with flour, a corner of a stained apron between the knees, worn wooden clogs; under the hood the round shape of a tied kerchief and, dim in the shadow, a scarf over mouth and nose. Green trim.
2. a mage: dark violet cloth leg wraps with faint glowing runes and soft pointed boots; under the hood a high stiff collar's shape, and in the shadow two dim violet sparks for eyes. Blue trim.
3. a doctor: black polished boots with waxed black gaiters; the hood lies over a long beaked mask, so the cloth runs out to a point in front, and only the very tip of the beak peeks out of the shadow. Purple trim.
4. a smith: heavy scorched work boots with iron toe caps and a thick leather apron's edge with burn marks; under the hood the square blunt shape of a forge mask, only a dim orange glow in a narrow slit showing in the shadow. Amber gold trim."""),
 'c-leans': (G("Four newcomers, about half the picture tall."), SIT + """1. a wolfkin: big grey furred wolf feet with dark claws and wrapped shins, the tip of a bushy tail on the floor behind; under the hood two pointed ears push the cloth up. Green trim.
2. a dragonkin: scaled dark legs ending in strong clawed feet, the end of a scaled tail on the floor; under the hood two swept back horns push the cloth up. Blue trim.
3. an eastern warrior: laced lacquer shin guards, split toed socks and straw sandals; the hood lies over a warrior's helmet, so the cloth flares wide at the sides and rises in a small crest in front; only the dim lower edge of an iron mask shows in the shadow. Purple trim.
4. a northerner: thick fur boots bound with crossed leather thongs, snow on them; under the hood the round shape of a fur cap. Amber gold trim."""),
}
J = []
for k, (g, t) in T.items(): open(f'{H}/prompts/c11-{k}.txt', 'w').write(g + t + FIN); J.append(f'c11-{k} {R}')
open(f'{H}/jobs11.txt', 'w').write('\n'.join(J) + '\n')
s = open(H + '/pack.py').read()
if 'c11-' not in s:
    s = s.replace("PIC = [(", "PIC = [('Cloak over all: the legs show, the shape under the hood shows a little', [('c11-a-knight', 'The knight in six poses'), ('c11-b-leans', 'Cooking, Magic, Doctor, Smithing'), ('c11-c-leans', 'Wolfkin, Dragonkin, Eastern human, Northern human')]), (", 1).replace('"c10-")', '"c10-", "c11-")').replace("('The knight, from very", "('Earlier: the knight, from very")
    open(H + '/pack.py', 'w').write(s)
