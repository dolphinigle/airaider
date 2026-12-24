# E-0650 round 8 (captives: covered and tied, as an alternative to the cage): the same four leans, and the opening. Writes prompts/c8-*.txt and jobs8.txt
import os
H = os.path.dirname(os.path.abspath(__file__))
PENS, CLOAK = 'raw/refs/bg-pens.jpg', 'raw/pics/c1-stranger.png'
G = "Concept art for a desktop fantasy game, 16:9 landscape, with no interface at all: no panel, icon, letter or number. The place is the prison hall of the first attached picture, calm and dim behind.\n\n"
FIN = "They are the game's sprites: solid near-black outlines, thickest round the outer silhouette, cel shading, opaque shapes, a grown person about five heads tall, in the finish of the second attached picture's first figure."
T = {
 't1-tied': (G + """Four mysterious captives stand side by side on the floor, evenly spaced, each whole from head to foot, about three fifths of the picture tall, upright and unbowed, a little turned. Each still wears the real, heavy, battle-worn gear they were caught in, and it covers them wholly: no skin, no hair and no eyes show anywhere, hands in gloves, feet in boots, and where the face would be there is only metal, cloth or deep black shadow. The gear is broad and bulky, so nobody can tell a man from a woman. All are plainly prisoners: arms bound to the body with several turns of thick rope or chain round chest and upper arms, wrists shackled in front, a chain running down to an iron ball or a ring in the floor. They look serious and dangerous; nothing is a joke or a costume. From left to right:
1. a fighter: dented full plate with a closed great helm, a slashed surcoat, an empty scabbard, heavy chains. Green cloth.
2. a cook from an enemy camp: a thick quilted coat and stained leather apron, a wide scarf wound over mouth and nose, a broad felt hat pulled low over black shadow, a few pans and an empty knife belt at the waist, thick rope. Blue scarf.
3. a mage: layered robes with a deep hood in which only blackness shows, spell books chained shut at the belt, silver chains with faintly glowing runes. Purple lining.
4. a wolfkin hunter: a long fur and leather coat, the big fur hood raised with two ear shapes standing in it, a carved bone face guard, a wolf tail behind, rope and iron both, one rope already half torn. Amber gold cords.

""" + FIN, f'{PENS} {CLOAK}'),
 't2-tied-opens': (G + """A moment of surprise: a captive's whole cover has just flown off. In the middle of the floor stands the grown man of the third attached picture, exactly his face, hair and clothes, whole from head to foot, about three fifths of the picture tall, in the angry pose of his right-hand figure, his wrists still in their irons. He is a man of about thirty-five: a strong jaw with short stubble, a hard adult face, broad shoulders, a thick neck, his mouth shut in a scowl with nothing in it or near it. Round him in the air fly the empty pieces of a dented suit of plate, a closed helm, breastplate, shoulder plates, gauntlets and a torn blue surcoat, all hollow, with snapped ropes and burst chain links, outward in a ring. Broad blue rays and sparks burst from behind him and light the dark hall. """ + FIN.replace("They are", "He and the pieces are"), f'{PENS} {CLOAK} raw/refs/who/radek.png'),
}
J = []
for k, (t, r) in T.items(): open(f'{H}/prompts/c8-{k}.txt', 'w').write(t + "\n\nBackground: opaque, painted to every edge.\n"); J.append(f'c8-{k} {r}')
open(f'{H}/jobs8.txt', 'w').write('\n'.join(J) + '\n')
s = open(H + '/pack.py').read()
if 'c8-' not in s:
    s = s.replace("PIC = [(", "PIC = [('Captives: tied up, or in a cage', [('c8-t1-tied', 'Tied: Melee, Cooking, Magic, Wolfkin'), ('c8-t2-tied-opens', 'Tied: it opens'), ('c6-k-real', 'In a cage: Melee, Cooking, Magic, Wolfkin')]), (", 1).replace('"c7-")', '"c7-", "c8-")').replace(", ('c6-k-real', 'Captives: cages, only the arms')]", "]")
    a = s.index("('Captives: tied up"); b = s.index("('Recruits: the person"); c = s.index("]), (", b) + 5; s = s[:a] + s[b:c] + s[a:b] + s[c:]
    open(H + '/pack.py', 'w').write(s)
