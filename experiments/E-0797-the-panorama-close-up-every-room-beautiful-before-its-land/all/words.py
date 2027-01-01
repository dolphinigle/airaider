"""What the artist is told of each land. One plain phrase each; the layout and the colours come from the attached piece."""
LAND={
'taiga':('the cold north, a country of pines and birches','short grass with a few low stones'),
'mountains':('a high mountain country','short mountain grass and low stones'),
'plains':('wide open farm country','short meadow grass'),
'wasteland':('a dead land of old battlefields and a ruined city','dry cracked earth, dust and a few dead stalks'),
'riverlands':('a country of rivers and water meadows','short wet grass at the water'),
'forest':('an old deep broadleaf forest','forest grass, moss and low ferns'),
'hills':('a country of green rolling hills','short hill grass with a few low stones'),
'jungle':('a hot, thick jungle','low jungle plants and moss'),
'savanna':('a dry savanna with a few wide trees','short dry grass'),
'tundra':('a cold treeless tundra with ice and low plants','low moss, lichen and frost'),
'volcanic':('a burned land of black rock and lava','black ash and broken lava stone'),
'desert':('a desert of sand and red rock','sand with a few low stones'),
'marsh':('an eerie marsh of pools and crooked trees','wet moss, reeds and mud'),
'waterside':('a mild sea coast with islands and beaches','short coast grass and sand')}
SEASON={'spring':'in spring','summer':'in summer','autumn':'in autumn','winter':'in winter'}
SAME='''Paint the same piece again as a sharp full-size final. Keep the layout exactly: %s in the same place, at the same size, in the same colours, in the same even daylight. What is cut off by the picture's edge stays cut off there. The flat magenta stays flat magenta, with clean edges against it.'''
def front(l,s): return f'''The attached picture is a small piece of our own painting, the background of our own side-on fantasy game, enlarged so much that it is blurred: what stands beside a fort in {LAND[l][0]}, {SEASON[s]}.

{SAME%"every trunk, branch, mass of leaves, rock and slope"}

It is seen from very near, beside brightly painted rooms, so it must be calm: leaves, needles, grass and stone in clear simple shapes with clean edges, soft contrast, no single leaves that sparkle. Add nothing else.'''
def meadow(l,s): return f'''The attached picture is a small piece of our own painting, the background of our own side-on fantasy game, enlarged so much that it is blurred. It is the ground at the foot of a mercenaries' fort in {LAND[l][0]}, {SEASON[s]}, seen straight from the side, with the earth cut open below it.

Paint the same piece again as a sharp full-size final. Keep the layout exactly: the ground begins at the same height, the cut edge of the earth runs at the same height, the same stones and plants in the same places, the same colours and the same even daylight. The flat magenta stays flat magenta, with clean edges against it.

This is seen from very near, behind and under rooms full of people, so it must be calm: {LAND[l][1]}, in soft broad shapes painted with clean edges. A worn footpath, where there is one, stays exactly where it is, with its width and its edges. Nothing stands taller than in the attached picture. Add nothing else.'''
def far(l,s): return f'''The attached picture is a piece of our own painting, the far landscape of our own side-on fantasy game, {LAND[l][0]}, {SEASON[s]}, enlarged so that it is a little blurred.

{SAME%"every peak, slope, shore, tree, rock, building and path"}

It lies far behind brightly painted rooms, so it must be calm: big clear shapes with clean edges, soft contrast, pale clear air. Add nothing else.'''
def whole(l,s): return f'''The attached picture is a sheet of separate pieces of our own side-on fantasy game's landscape on flat magenta, from {LAND[l][0]}, {SEASON[s]}: trees, groups of trees, bushes, rocks, islands and the like. They were once cut apart where they overlapped, so some are damaged: a side that ends in a straight line, half a tree, a sliver of a neighbour, a trunk without a crown.

Paint the same sheet again as a sharp full-size final with every piece whole. Each piece stays in its place, of the same kind, at the same height and in the same colours, and stands on the same foot line. Where part of it is missing, paint the rest of it naturally; a tree has its crown on both sides and a trunk that reaches the ground. Where only a sliver of a neighbour is left, leave it out. A piece that is whole already stays as it is. Each piece is free on all sides, with flat magenta between it and the next.

They stand far behind brightly painted rooms, so they must be calm: clear simple shapes with clean edges, soft contrast, even daylight.{PALMS if l=="waterside" else ""} Flat magenta everywhere else. Add nothing else.'''
PALMS=' The palms are natural coconut palms: a slender, slightly curved trunk of one piece from the ground to the crown, a full crown of long green fronds that spread and hang on all sides, a few small brown nuts close under it.'
def big(l,s): return f'''The attached picture is a piece of our own painting on flat magenta, from the far landscape of our own side-on fantasy game, {LAND[l][0]}, {SEASON[s]}, enlarged so that it is a little blurred. Things that stood in front of it were once cut out of it, so here and there its edge may have a bite, a hole or a straight cut.

{SAME%"everything"} Only where a bite, a hole or a straight cut damages it, finish it naturally with more of what is beside it.

It lies far behind brightly painted rooms, so it must be calm: clear simple shapes with clean edges, soft contrast.{PALMS if l=="waterside" else ""} Add nothing else.'''
NOPATH=''' One change: the narrow winding path in this piece is gone. In its place grow the same bushes, trees and undergrowth as beside it, in the same colours, so that the wood is closed all along. No path, no road, no bare strip of earth or snow anywhere.'''
