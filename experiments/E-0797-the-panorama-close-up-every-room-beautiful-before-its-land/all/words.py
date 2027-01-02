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
SCALE=''' The size of things: this piece shows a place only 4.9 metres wide and 2.4 metres high. A grown person standing here would be as tall as two thirds of the picture (there is none; paint none). %s The soft blobs in the attached picture are patches of many small plants, not single big ones: paint each patch as many small, fine plants in that patch's colour. All this fine growth stays quiet: within a patch the plants have nearly the same tone and melt into one soft surface, with no dark gaps between the leaves, no bright tips and no outlines round single leaves, so that from a few steps away one sees only calm, broad patches of colour.'''
GROUND='So the grass is fine and short: blades thin as threads, tufts only ankle-high, a twentieth of the picture\'s height. Ferns and herbs are at most knee-high, with small leaves no longer than a finger. Where the attached picture has a white, yellow or blue flower as large as a hand or a head, there are instead a few tiny flowers strewn in the grass, each a speck no wider than a thumbnail, a two-hundredth of the picture\'s width. Pebbles are as small as a walnut; only the few larger stones of the attached picture stay as large as they are.'
CROWNS='So the leaves and needles are small: a single leaf is no longer than a hand, a fiftieth of the picture\'s width, and a mass of leaves is made of very many of them, painted together as one calm shape with fine edges. Grass, ferns, moss and flowers at the trees\' feet are small and fine: blades thin as threads, flowers tiny specks.'
SAME='''Paint the same piece again as a sharp full-size final. Keep the layout exactly: %s in the same place, at the same size, in the same colours, in the same even daylight. What is cut off by the picture's edge stays cut off there. The flat magenta stays flat magenta, with clean edges against it.'''
EDGE='''One change: the outer edges of these trees were once cut out badly, with ragged bits, dark outlines and specks of a field's yellow along them. Paint every crown, branch and trunk whole, with a clean natural edge of its own leaves against the flat magenta: no dark outline, no fringe of another colour, no loose bits. A crown that ends in a straight line inside the picture is rounded off naturally.'''
def front(l,s): return f'''The attached picture is a small piece of our own painting, the background of our own side-on fantasy game, enlarged so much that it is blurred: what stands beside a fort in {LAND[l][0]}, {SEASON[s]}.

{SAME%"every trunk, branch, mass of leaves, rock and slope"}

{EDGE}

It is seen from very near, beside brightly painted rooms, so it must be calm: leaves, needles, grass and stone in clear simple shapes with clean edges, soft contrast, no single leaves that sparkle.{SCALE%CROWNS} Add nothing else.'''
def meadow(l,s): return f'''The attached picture is a small piece of our own painting, the background of our own side-on fantasy game, enlarged so much that it is blurred. It is the ground at the foot of a mercenaries' fort in {LAND[l][0]}, {SEASON[s]}, seen straight from the side, with the earth cut open below it.

Paint the same piece again as a sharp full-size final. Keep the layout exactly: the ground begins at the same height, the cut edge of the earth runs at the same height, the same stones in the same places, every patch of colour in its place, the same colours and the same even daylight. The flat magenta stays flat magenta, with clean edges against it.

This is seen from very near, behind and under rooms full of people, so it must be calm: {LAND[l][1]}, in soft broad patches of colour with little contrast. A worn footpath, where there is one, stays exactly where it is, with its width and its edges. Nothing stands taller than in the attached picture.{SCALE%GROUND} Add nothing else.'''
FAR={'close':'a twelfth','middle':'a twentieth','far':'a fiftieth','ground':'a fortieth'}
AWAY=''' The size of things: this is a wide country seen from far away. A grown person standing there would be only %s of the picture's height (there is none; paint none). So no single leaf, blade of grass or flower can be told apart: a tree's crown is a mass of colour with small soft clumps and fine edges, undergrowth and meadows are smooth soft surfaces.'''
def far(l,s,name='ground'): return f'''The attached picture is a piece of our own painting, the far landscape of our own side-on fantasy game, {LAND[l][0]}, {SEASON[s]}, enlarged so that it is a little blurred.

{SAME%"every peak, slope, shore, tree, rock, building and path"}

It lies far behind brightly painted rooms, so it must be calm: big clear shapes with clean edges, soft contrast, pale clear air.{AWAY%FAR[name]} Add nothing else.'''
def whole(l,s): return f'''The attached picture is a sheet of separate pieces of our own side-on fantasy game's landscape on flat magenta, from {LAND[l][0]}, {SEASON[s]}: trees, groups of trees, bushes, rocks, islands and the like. They were once cut apart where they overlapped, so some are damaged: a side that ends in a straight line, half a tree, a sliver of a neighbour, a trunk without a crown.

Paint the same sheet again as a sharp full-size final with every piece whole. Each piece stays in its place, of the same kind, at the same height and in the same colours, and stands on the same foot line. Where part of it is missing, paint the rest of it naturally; a tree has its crown on both sides and a trunk that reaches the ground. Where only a sliver of a neighbour is left, leave it out. A piece that is whole already stays as it is. Each piece is free on all sides, with flat magenta between it and the next.

They stand far behind brightly painted rooms, so they must be calm: clear simple shapes with clean edges, soft contrast, even daylight. Seen from so far, no single leaf or blade of grass can be told apart: crowns are masses of small soft clumps.{PALMS if l=="waterside" else ""} Flat magenta everywhere else. Add nothing else.'''
PALMS=' The palms are natural coconut palms: a slender, slightly curved trunk of one piece from the ground to the crown, a full crown of long green fronds that spread and hang on all sides, a few small brown nuts close under it.'
def big(l,s): return f'''The attached picture is a piece of our own painting on flat magenta, from the far landscape of our own side-on fantasy game, {LAND[l][0]}, {SEASON[s]}, enlarged so that it is a little blurred. Things that stood in front of it were once cut out of it, so here and there its edge may have a bite, a hole or a straight cut.

{SAME%"everything"} Only where a bite, a hole or a straight cut damages it, finish it naturally with more of what is beside it.

It lies far behind brightly painted rooms, so it must be calm: clear simple shapes with clean edges, soft contrast. Seen from so far, no single leaf or blade of grass can be told apart: crowns are masses of small soft clumps.{PALMS if l=="waterside" else ""} Add nothing else.'''
NOPATH=''' One change: the narrow winding path in this piece is gone. In its place grow the same bushes, trees and undergrowth as beside it, in the same colours, so that the wood is closed all along. No path, no road, no bare strip of earth or snow anywhere.'''
GROVE=''' One change: where palms or bushes are cut off at the left end of the grove, finish them naturally, with whole crowns that hang over on both sides; left of them only open sand and air.'''
FOOT=''' One change: at the foot of the mountains or hills the picture has soft blurred patches with no detail at all. Paint the land on there, as it is beside them: the same wooded slopes, meadows and pale misty valley, in the same colours, nothing dark and nothing that stands out.'''
BANK=''' One change: under the trees, and in the bites where things were cut out, the picture has soft blurred patches with no detail. Paint the wood on there, all along: low branches, trunks, bushes and undergrowth close together, and below them a grassy bank that runs out evenly at the lower edge, in the same colours. Nowhere under or between the trees is there a gap, a hole, water or a piece of tree that hangs in the air.'''
ON=''' One change: in its lower part the picture has soft blurred patches with no detail. Paint the same land on there, coming down towards us: where there is water, its near shore, and below it more of the same country, in the patches' colours, quiet and with nothing that stands out. Nobody can see where the patches began.'''
WOOD=''' One change: there is no open meadow, clearing or path in this piece. Where the attached picture has one, or a soft patch, the same bushes and trees grow as beside it, close together, in the same colours, so that the wood is closed all along. No path, no road, no bare strip of earth or grass anywhere.'''
FALLS=''' One change: the waterfalls. Down the broadest faces of this cliff range fall three or four whole white waterfalls: each comes over the rim from the ice or a brook above it, falls down the bare rock in one unbroken piece, a little wider towards its foot, and ends in a puff of spray at the cliff's foot. They are slim and quiet, seen from far away. A cliff that ends in a straight upright cut is finished with natural broken rock.'''
KEEPFALLS=''' The whole waterfalls in it stay as they are, each in its place: one unbroken white piece that goes on beyond the picture's edge where it meets the edge. Add no other waterfall and no white streaks.'''
NOFALLS=''' One change: no waterfalls. The thin upright white or striped streaks in this piece are remains of waterfalls whose cliffs are no longer there: in their place paint the rock, ice, water or meadow that lies beside them. Only low rapids within the bed of a river stay.'''
LANDON=''' One change: in the bites where things were cut out, and along the foot, the picture has soft blurred patches with no detail. Paint the land on there: the same cliffs, slopes and low growth as beside them, which run out evenly at the lower edge, in the same colours. Nowhere is there a gap, a hole or a piece that hangs in the air.'''
