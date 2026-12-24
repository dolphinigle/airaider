# E-0650 round 14 (the first mock's cloak and cage with one little flair per lean): two sheets on magenta, blue trim for the dye. Writes prompts/c14-*.txt and jobs14.txt
import os
H = os.path.dirname(os.path.abspath(__file__))
END = """
The trim is one flat vivid blue #0050FF, a plain narrow band, and no other blue is anywhere. All four stand on one line at exactly the same scale and height, each whole, apart from the others, with free magenta on all sides. No effects, no shadow on the ground, no letters.
Background: solid uniform vivid magenta #FF00FF edge to edge behind everything. No magenta on any thing.
"""
T = {
 'cloak': """The attached picture shows one game sprite: a person wholly hidden in a plain hooded travelling cloak. Draw this very sprite four times side by side, evenly spaced, 16:9 landscape: the same cloak, the same folds, colour, clasp, trim, pose and size each time, the same solid near-black outlines and simple cel shading, black emptiness under the hood, nothing of the wearer showing. Each of the four gets one small addition and nothing else, worn on the back over the cloak on a simple leather strap across the chest, so that it shows past the shoulder:
1. a plain longsword in a worn scabbard, slung slantwise, its hilt and crossguard standing up over the shoulder.
2. a woodcutter's felling axe, slung slantwise, its plain steel head standing up over the shoulder.
3. a gnarled wooden mage's staff, slung slantwise, its curled top with a small dull violet stone standing up over the shoulder.
4. a black iron frying pan, slung by its handle, about half of its round showing past the shoulder.
""",
 'cage': """The attached picture shows one game sprite: a tall wheeled cage wholly covered by a heavy cloth tied round once with a rope. Draw this very sprite four times side by side, evenly spaced, 16:9 landscape: the same cloth, folds, colour, trim, wheels and size each time, the same solid near-black outlines and simple cel shading, nothing of the inside showing. Only the rope differs, one small change each and nothing else:
1. for a dangerous fighter: a heavy iron chain in place of the rope, wound round twice and closed in front with one big plain padlock.
2. for somebody very strong: a ship's thick hawser in place of the rope, wound round three times and pulled so tight that the cloth bulges, with one huge knot in front.
3. for a mage: the same rope with five paper seals hanging from it, each with a red wax stamp and a simple rune sign, one bigger wax seal on the knot.
4. for a cook: the same rope with a tin bowl and a wooden spoon tied to its knot.
""",
}
for k, t in T.items(): open(f'{H}/prompts/c14-{k}.txt', 'w').write(t + END)
LOOSE = '''The two attached pictures are sheets of game sprites. Draw eight loose things from them as separate game sprites in two rows of four, large, evenly spaced, 16:9 landscape, exactly the same things in the same solid near-black outlines and simple cel shading, each alone, nobody holding it, tilted as if flying through the air, its strap or end swinging free.
Upper row: 1. the longsword in its scabbard with its leather strap. 2. the woodcutter's axe with its leather strap. 3. the gnarled staff with its strap. 4. the black iron frying pan with its strap.
Lower row: 5. the heavy iron chain, burst open, its two ends flying apart, with the open padlock on it. 6. the thick ship's hawser, snapped, its frayed ends flying. 7. the rope with the paper seals and wax seals, snapped, the seals fluttering on it. 8. the rope with the tin bowl and the wooden spoon, snapped.
No effects, no shadow, no letters.
Background: solid uniform vivid magenta #FF00FF edge to edge behind everything. No magenta on any thing.
'''
open(f'{H}/prompts/c14-loose.txt', 'w').write(LOOSE)
open(f'{H}/jobs14.txt', 'w').write('c14-cloak raw/refs/cloak.png\nc14-cage raw/refs/cage.png\nc14-loose raw/pics/c14-cloak.png raw/pics/c14-cage.png\n')
