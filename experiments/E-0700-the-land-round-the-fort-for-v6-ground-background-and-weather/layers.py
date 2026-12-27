"""One country in separate layers for the parallax, without a sky (point 3067): python3 layers.py -> prompts/lay-<layer>-<season>.txt. Summer is drawn first, with the accepted-looking painting for its hand; the other seasons are edits of the summer layer, so every hill and tree keeps its place."""
import words as W; r = W.L['Forest']; ST = 'Style: Japanese mobile RPG anime art: bold dark outlines, sharp controlled linework, clean digital colouring, hard-edged cel shadows. Vibrant colors.'
L = {'far': ('the FAR land only: three ridges of wooded hills, one behind the other, with pale blue mountains behind them', 'The hills run gently up and down over the whole width, with no big peak in the middle. Thin outlines, soft pale colours, as things far away look. The hills fill the lower two thirds of the picture down to its bottom edge.', 'upper third'),
     'mid': ('the MIDDLE land only: rolling meadow with groups of old oaks and beeches, a small lake at the right of the middle, a stream', 'Its top line is the crowns of the trees, groups of different heights with low open gaps between them. Medium outlines, clear colours, a little softer than things close by. Trees and meadow fill the lower half of the picture down to its bottom edge.', 'upper half'),
     'near': ('the NEAR land only: a lush strip of meadow with ferns, bluebells, bushes and mossy stones, and a few big old oaks', 'The big trees stand only at the far left and the far right, in the outer fifths of the width; between them there are only low bushes and ferns, no higher than a quarter of the picture. Bold outlines, strong colours. The meadow fills the lowest quarter down to the bottom edge.', 'rest'),
     'ground': ('the GROUND only, cut straight through like a slice of cake and seen from the side: ' + r['below'], 'Its top edge is a level straight line across the whole width at one tenth from the top of the picture, where a thin edge of the surface lies and hangs over a little: ' + r['ground'] + '. Under it only solid earth, one calm mass in large simple shapes, that darkens a little downward and runs to the bottom edge.', 'top tenth, above that line')}
SE = {'spring': r['spring'] + '; fresh light green grass', 'autumn': r['autumn'] + '; fallen leaves on the ground', 'winter': r['winter'] + '; deep clean snow on the ground, water frozen pale blue'}
for k, (what, how, up) in L.items():
    open(f'{W.H}/prompts/lay-{k}-summer.txt', 'w').write(f"""One layer of a game's background, a very wide strip, three times as wide as high: {what}. A forest country in summer, deep green, in the middle of the day, in even light.

{how} It runs on past the left and right edges.

The {up} of the picture is flat pure magenta (#FF00FF), where the game puts its own sky and the other layers: no sky, no clouds, no mist, no glow there, and a crisp edge against it. No magenta or pink in the land itself.

The attached picture shows the look of the game: take its hand and drawing style only, not its season, its fort or its layout. {ST}

No buildings, no people, no animals, no writing.
""")
    for s, t in SE.items(): open(f'{W.H}/prompts/lay-{k}-{s}.txt', 'w').write(f"""The attached picture is one layer of a game's background, a forest country in summer. Paint the very same picture in {s}: {t}.

Every hill, tree, bush, stone and shoreline keeps its exact place, size and outline; only the season changes{', and the trees have lost their leaves' if s == 'winter' and k != 'ground' else ''}. {'Only the thin surface edge at the top changes; the earth below it stays exactly as it is. ' if k == 'ground' else ''}The flat pure magenta (#FF00FF) area stays flat pure magenta, with no sky, falling snow, falling leaves, mist or glow in it, and a crisp edge against it. No magenta or pink in the land. The light stays even, as at midday. The same style.
""")
open(f'{W.H}/prompts/clouds-1.txt', 'w').write(f"""A sheet of clouds for a game's sky, on flat pure magenta (#FF00FF): twelve separate white clouds in three rows of four, well apart, none touching another or the edge. Top row: four big towering summer clouds, each a different shape. Middle row: four long low clouds. Bottom row: four small puffs. White with light blue-grey cel-shaded undersides, lit from the upper left, flat clean shapes with crisp edges, no outline. {ST.replace('bold dark outlines, ', '')} No magenta or pink in the clouds, no glow, no writing.
""")

r2 = 'fresh green grass, moss and small ferns'; J = "The flat pure magenta (#FF00FF) area at the top stays flat pure magenta, with a crisp edge against it, no sky and no glow in it. No magenta or pink in the land. The same style."
for s, t in (('summer', r2+', deep summer green, with a few small white flowers'), ('spring', 'fresh light green grass, bluebells and small ferns')): open(f'{W.H}/prompts/lay-ground-{s}2.txt', 'w').write(f"""The attached picture is the ground of a forest in a game, cut straight through and seen from the side. Change only the thin surface edge along the top: {t}, and no fallen leaves. It stays level, at the same height, and hangs over the cut earth in uneven tufts, some short and some long, so that its lower edge is ragged. The earth, roots and stones below stay exactly as they are.

{J}
""")
