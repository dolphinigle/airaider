# E-0650 round 13 (the reveal of a sitting knight in motion): the cut-out pictures the mock needs, on magenta, the trim blue for covers.py's dye. Writes prompts/c13-knight.txt
import os
H = os.path.dirname(os.path.abspath(__file__))
t = """The first attached picture shows a mysterious knight sitting against an upright greatsword. The second attached picture shows the finish and the cloak. Draw this very knight as a sheet of four separate game sprites side by side, evenly spaced, 16:9 landscape, all four at exactly the same scale and with their lowest points on one line.
1. The knight sitting on the ground, turned a little to the right, the back leaning against his greatsword, which stands planted upright behind him, point down; one knee drawn up, one leg forward, both whole; steel greaves and armoured boots show under the closed grey brown wool cloak; the hood is up over the closed great helm, whose form presses through the cloth and whose dim steel front with a dark eye slit is just visible in the shadow.
2. The same knight standing straight, the hood still up, the cloak still closed, steel greaves and boots showing under it, one gauntlet come out of the cloak and gripping its edge at the chest, about to throw it off. No sword.
3. The cloak alone, empty, nobody in it, whipped off and flying through the air to the upper left, spread wide open, its folds streaming, and close round it, loose in the air, the empty closed helm, one empty gauntlet and two empty greaves.
4. The greatsword alone, planted upright, point down.
Standing, the knight is about three quarters of the picture tall; sitting, clearly lower. A narrow plain trim runs along the cloak's lower hem and round the hood's edge: one flat vivid blue #0050FF, and no other blue is anywhere. No skin, hair or eyes show; a medium build. They are the game's sprites: solid near-black outlines, thickest round the outer silhouette, cel shading, opaque shapes, a grown person about five heads tall. No effects, no light, no shadow on the ground, no letters.
Background: solid uniform vivid magenta #FF00FF edge to edge behind everything, and also wherever one looks through a gap. No magenta on any thing.
"""
open(H + '/prompts/c13-knight.txt', 'w').write(t)
