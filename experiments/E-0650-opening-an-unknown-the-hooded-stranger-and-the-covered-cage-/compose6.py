# E-0650 round 6 (arms at most, nothing cheesy, no forced cloaks): recruits three natural ways and the believable cages, the same four leans (Melee, Cooking, Magic, Wolfkin). Writes prompts/c6-*.txt and jobs6.txt
import os
H = os.path.dirname(os.path.abspath(__file__))
GATE, PENS, SHEET = 'raw/refs/bg-gate.jpg', 'raw/refs/bg-pens.jpg', 'raw/pics/c1-cage.png'
FIN = "They are the game's sprites: solid near-black outlines, thickest round the outer silhouette, cel shading, opaque shapes, in the finish of the second attached picture."
def G(place, tone): return f"Concept art for a desktop fantasy game, 16:9 landscape, with no interface at all: no panel, icon, letter or number. The place is {place} of the first attached picture, calm behind. Four things stand side by side on the floor, evenly spaced, each whole and apart from the others. {tone}\n\n"
REAL = "Everything is sober and believable, built the way real craftsmen of a medieval world would build it for use, worn by travel: nothing is a joke, a costume or an oversized object."
OUT = "\n\nIn or behind each somebody is hidden, and nothing of them shows but at most a gloved hand or forearm where it is named: no face, no head, no figure, no shadow of a body."
T = {
 'r1-own': (G('the gatehouse hall', REAL) + """Each is a newcomer hidden by their own trade or people's gear, about half the picture tall, from left to right:
1. a fighter behind a tall battered tower shield planted on the floor, wide enough to hide a whole person, a sword's hilt and a spear's point rising behind it; one mailed hand rests on the shield's edge. Painted band green.
2. a cook behind a travelling field kitchen: an iron stove on wheels with a big steaming pot, hanging pans and strings of onions, thick white steam hiding everything behind it; one hand holds a ladle in the pot out of the steam. Enamel blue.
3. a mage behind a standing curtain of slowly turning pages and pale rune light, like a folding screen of parchment in the air, a staff leaning at its side. The light purple.
4. a wolfkin's sleeping place: a heavy pile of thick furs over a low sledge, a bone handled axe and a wolf totem stuck beside it, the furs bulging over somebody asleep beneath, nothing showing. Amber gold cord.""" + OUT + "\n\n" + FIN, f'{GATE} {SHEET}'),
 'r2-wagon': (G('the gatehouse hall', REAL) + """Each is the small two or four wheeled travelling wagon a newcomer arrived in, closed, with one door or shutter at the front, about three fifths of the picture tall, from left to right:
1. a fighter's war cart: iron bound oak sides, arrow scarred, shields racked along them, a barrel of spears. Painted band green.
2. a cook's kitchen wagon: a small chimney with a thread of smoke, a counter flap folded shut, copper pans and dried herbs under the eaves. Painted band blue.
3. a mage's caravan: dark wood carved with constellations, a round window of coloured glass glowing from inside, a brass star globe on the roof. Trim purple.
4. a wolfkin's hunting sledge cabin: rough logs and hides, a carved wolf's head at the prow, furs and antlers, runners in place of wheels. Trim amber gold.
Each door stands a hand's width open on darkness, and four fingers of a hand hold its edge from inside.""" + OUT + "\n\n" + FIN, f'{GATE} {SHEET}'),
 'r3-tent': (G('the gatehouse hall', REAL) + """Each is the small camp tent a newcomer has put up while waiting, tall enough to stand in, its flap closed, about three fifths of the picture tall, from left to right:
1. a fighter's campaign tent: red and white faded stripes, a weapon rack and a dented shield at the entrance, a pennant. Trim green.
2. a cook's tent: plain canvas with a smoke hole, a kettle on a tripod over embers, hanging pans, a chopping block. Trim blue.
3. a mage's round pavilion: midnight blue cloth with embroidered constellations, glowing faintly from inside, books and a star globe at the entrance. Trim purple.
4. a wolfkin's hide tent: tall poles, painted hides, a fur over the entrance, a carved wolf totem, claw marked posts. Trim amber gold.
From behind each flap a hand has just taken hold of its edge to pull it aside.""" + OUT + "\n\n" + FIN, f'{GATE} {SHEET}'),
 'k-real': (G('the prison hall', REAL) + """Each is a prison cage, plainly a cage at first glance, about three fifths of the picture tall, tall enough for a grown person to stand in, thick upright iron bars across its whole front, no cloth on it, from left to right:
1. for a fighter: iron bound, hung all round with the captured shields of a beaten company, a sword thrust through its bolt as a lock. Painted band green.
2. for a cook: a big iron larder cage from a castle kitchen on small wheels, meat hooks and sausages, garlic and a cleaver hanging from its roof rail, sooty from the hearth. Enamel band blue.
3. for a mage: a warded cage, runes cut into every bar and glowing, silver chains drawn crosswise to four seal stones on its corners, candles burnt down round its foot. Glow purple.
4. for a wolfkin: a kennel of heavy logs and iron, the wood deeply clawed, one bar bent, a thick chain, a tuft of grey fur caught on it. Painted band amber gold.
The inside of each is deep black darkness. Out of it two forearms reach through between the bars to the elbow, a grown person's, in dark silhouette with a thin rim of light, the hands closed round the bars or hanging tired over the crossbar, each cage differently. Nothing else of the prisoner shows: no head, no body, no eyes.""" + "\n\n" + FIN, f'{PENS} {SHEET}'),
}
J = []
for k, (t, r) in T.items(): open(f'{H}/prompts/c6-{k}.txt', 'w').write(t + "\n\nBackground: opaque, painted to every edge.\n"); J.append(f'c6-{k} {r}')
open(f'{H}/jobs6.txt', 'w').write('\n'.join(J) + '\n')
s = open(H + '/pack.py').read()
if 'c6-' not in s:
    s = s.replace("PIC = [(", "PIC = [('Believable covers, arms at most (Melee, Cooking, Magic, Wolfkin)', [('c6-r1-own', 'Recruits 1. Behind their own gear'), ('c6-r2-wagon', 'Recruits 2. In the wagon they came in'), ('c6-r3-tent', 'Recruits 3. In their tent'), ('c6-k-real', 'Captives: cages, only the arms')]), (", 1).replace('"c5-")', '"c5-", "c6-")').replace("('Captives: a cage, somebody", "('Earlier: a cage, somebody").replace("('One cover, four", "('Earlier: one cover, four").replace("('First cover ideas'", "('Earlier: first cover ideas'")
    open(H + '/pack.py', 'w').write(s)
