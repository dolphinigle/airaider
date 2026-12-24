# E-0650: the art the reveal needs whoever is under the cover: the two covers and the two places. Writes prompts/c1-*.txt and jobs.txt
import os
H = os.path.dirname(os.path.abspath(__file__))
SPR = """The attached picture is a sheet of small game sprites from this very game: take its finish and its proportions of a person, never its people: solid near-black outlines, thickest round the outer silhouette, cel shading, opaque shapes.
"""
END = """
The trim is one flat vivid blue #0050FF, about as wide as a hand, a plain band with no pattern, and no other blue is anywhere. Every thing is drawn whole, apart from the others, with free magenta on all sides. No effects, no light, no lines, no letters.
Background: solid uniform vivid magenta #FF00FF edge to edge behind everything, and also wherever one looks through a gap. No magenta on any thing.
"""
ROOM = """A painted background for a desktop game, 16:9 landscape, 1920 x 1080: {0}

The attached pictures are finished screens of the same game: paint this place as they paint their rooms, the same stone, wood, light and brush, as rich and as sharp, but with no interface at all: no panel, button, card, icon, letter or number.

{1} Nobody is there. The place is seen straight from the front at a standing person's eye height. Its level floor fills the lowest quarter of the picture from side to side and runs to the bottom edge, empty and clear, so that people can be set on it later; the middle of the picture is calm and a little darker than the sides.

Background: opaque, painted to every edge.
"""
T = {
 'stranger': (SPR + """
A sheet of three pictures side by side, evenly spaced, 16:9 landscape.
1. A traveller standing still, turned to the right in three-quarter view, wholly wrapped in one long heavy travelling cloak that falls straight from the hood to the ground like a bell: it hides the shoulders, chest, waist, hands and feet, so that nobody can tell whether it is a man or a woman, or how strong, or of which people. The wide deep hood is pulled far forward and hangs low; under it is only flat black shadow, no face, no chin, no hair, no eyes. The cloak is rough undyed grey brown wool with a round plain clasp at the neck. Along its lower hem and round the hood's edge runs the trim, and the clasp has the same colour.
2. The same cloak alone, empty, nobody in it, whipped off and flying through the air, spread wide open with its folds streaming to the upper left.
3. The same cloak alone, empty, lying on the ground in a soft heap.
""" + END, 'raw/refs/sprites.png'),
 'cage': (SPR + """
A sheet of three pictures side by side, 16:9 landscape, the first two of exactly the same size and shape.
1. A tall transport cage on four small wooden wheels, seen straight from the front, wholly covered by one heavy cloth that hangs over its top and all its sides down to the wheels in thick folds: nothing shows of what is inside, no hand, no foot, no shadow of a body. The cloth is rough undyed grey brown wool, tied round once with a rope. Along its lower edge runs the trim.
2. The same cage without the cloth, seen straight from the front, empty: a strong frame of dark oak beams with iron corners, a flat roof, a thick plank floor and the four wheels, its front seven thin upright iron bars, wide apart. Between the bars, where one looks through, is flat magenta. It is taller than wide: a tall person could stand upright in it.
3. The same cloth alone, pulled off and flying through the air to the upper left, spread wide open, its folds streaming.
""" + END, 'raw/refs/sprites.png'),
 'gate': (ROOM.format('the inside of a mercenary fort\'s gatehouse at dusk, where newcomers wait.', 'A high stone hall. At the back a tall round arched gateway stands open to a road and a violet evening sky; torches burn on both side walls; a bench, a few travel packs, a weapon rack with spears and a hanging red banner stand along the sides.'), 'raw/refs/building-15-gate.jpg raw/refs/building-9-prison.jpg'),
 'pens': (ROOM.format('the arrival hall of a mercenary fort\'s prison, where captives are brought in.', 'A low vaulted stone hall. At the back a broad ramp comes down from a heavy iron bound door that stands ajar, letting in cold blue daylight; braziers glow along both side walls; upright iron bars of cells, chains on hooks and a rough table with a ledger stand along the sides.'), 'raw/refs/building-9-prison.jpg raw/refs/building-15-gate.jpg'),
}
J = []
for k, (t, r) in T.items(): open(f'{H}/prompts/c1-{k}.txt', 'w').write(t); J.append(f'c1-{k} {r}')
open(f'{H}/jobs.txt', 'w').write('\n'.join(J) + '\n')
