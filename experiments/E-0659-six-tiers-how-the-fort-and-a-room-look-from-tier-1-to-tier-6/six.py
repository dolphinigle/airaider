"""The six tiers of the fort and of two rooms, each drawn from its accepted picture (the anchor).
  python3 six.py -> prompts/<id>.txt, jobs.txt (one line a drawing: id ref ref)"""
import pathlib
H = pathlib.Path(__file__).resolve().parent; (H/'prompts').mkdir(exist_ok=True)
STYLE = 'Style: Richly detailed Japanese mobile RPG anime art in vibrant colour. Smooth digital colouring, sharp controlled linework, hard-edged cel shadows. {what} brightly and clearly lit, its colours strong and clean. No text, letters or numbers anywhere.\n'
# what a tier is: (whose place it is, its materials) ; the materials are the accepted ones (scene-art.md; the foyers of pt 2298)
TIER = {1: ("a new company's first, rough and homemade, with few things in it", 'walls of round logs with moss in the gaps, a floor of uneven planks, furniture hammered together from rough boards'),
 2: ('well made and well kept', 'cream plaster between honey-coloured timber beams, a floor of terracotta tiles, neat carpentry with iron fittings'),
 3: ('solid and well furnished', 'dressed grey stone, round arches, large flagstones, heavy oak bound in iron'),
 4: ("a rich lord's, the finest in the land", 'finely carved pale stone, dark wood panels edged in gold, a floor of polished pale and dark stone'),
 5: ("a king's palace, everything in it the best there is", 'white marble and gold, tall round columns, a floor of polished white marble, royal blue velvet'),
 6: ('a wonder out of legend, quietly enchanted, its magic plain to see in the things themselves', 'dark green-black marble inlaid with bright glowing pale-blue lines, polished silver, floating orbs of pale light')}
# the Torture Chamber keeps its dread: the same ladder, below ground
DUNGEON = {1: ('a dug-out cellar, crude and homemade, with few things in it', 'bare earth and rock held up by rough log props, a floor of trodden earth, tools of rope, raw wood and rusty scrap iron'),
 2: ('a proper cellar, well made', 'dark red brick between tarred timber beams, a brick floor, sturdy tools of oak and black iron'),
 3: ('a solid castle dungeon, well equipped', 'heavy blocks of cold grey stone, round arches, large worn flagstones, forged iron'),
 5: ("a king's own dungeon, cruelly elegant", 'black marble veined with white, polished brass and gold, a floor of polished dark marble, every tool a masterpiece of polished steel'),
 6: ('a nightmare out of legend, enchanted, its magic plain to see in the tools themselves', 'dark green-black marble inlaid with bright glowing pale-blue lines, polished silver, ghostly blue fire in place of the coals')}
ROOM = """The attached {first}picture is a room of a fantasy mercenary company's fort: {name}. Draw the same room at another stage of the fort's life: {who}.

It is now built of {mat}. {ref}The room's own things are made anew to match: {things}. They keep their places, so that anyone would know it for the same room.

The camera, the scale and the open floor stay as they are: the scenery of a side-view game, seen straight on, as if the front wall were taken away. {top} The room's own floor, level and dry, fills the bottom to its very edge, open and empty across the whole front.

Mood: {mood}

{people} Wherever the outdoors would show through a window or an opening, paint flat, even magenta, #FF00FF, instead.

"""
REF = 'The second attached picture shows the fort at that stage: take from it only the building materials and their colours. '
TAV = dict(name='its tavern', things='the bar at the left with floor behind it, the shelves of bottles and two kegs on the wall behind it, the great hearth in the middle of the back wall, the tables and benches', mood='Rowdy, loud and warm. The great fire and the candles light the whole room in warm gold and orange, and everything in it is plain to see.', top='The picture shows the room only up to the upper panes of its windows: its top edge cuts straight through the chimney, the windows and the wall.', people="At the tables at the back sit and stand a handful of other guests, small in the distance, about half as tall as a person at the front: grown men and women between thirty and sixty, humans, orcs and elves, drinking, laughing and telling stories. Nobody is at the bar or on the open floor.")
TOR = dict(name='its torture chamber', things='the rack with its rollers, the spiked iron coffin standing open, the cage on its chain, the wall of hooks, tongs and blades, and the great open furnace in the middle of the back wall', mood='Dread. This room exists to break whoever is dragged into it. The fire lights the whole room fiercely against the cold colour of the walls, so that every cruel thing in it is plain to see. It is empty and scrubbed clean, waiting.', top='Walls and tall things run on up out of the picture.', people='Nobody is in the room.')
FORT = """The attached first picture is the whole home base of a fantasy mercenary company in a finished 2D side-view management game, at the fourth of its six stages. Draw the same base at its {nth} stage: {who}.

The second attached picture is a hall inside it at that stage: take from it only the building materials and their colours. The facade, the roofs, the Gate, the walkways, the rails and the stairs are all rebuilt: {mat}. {roof}

Everything else stays as it is in the first picture: the camera and its distance, the rows of wide rooms cut open from the side, every room with its own job plain at a glance, the walkway along the foot of every storey, the stairs, the basements dug into the cut-away earth, the small people at work, every one a grown adult and fully dressed, the blue banners with a silver stag. The rooms are richer to match, each keeping its own strong colour. It is a taller and prouder fort than before, still well inside the frame with open land on both sides.

{season}

"""
F = {5: ('fifth', 'The roofs are royal blue with golden ridges, and slim white towers and golden domes crown the columns.', 'It is a bright day in early summer, with white clouds, blossom and green hills.'),
     6: ('sixth and last', 'The roofs are silver, slender spires crown the columns, and the pale-blue lines run glowing up the whole front.', 'It is a clear early morning in spring, the sky wide and luminous in rose, gold and blue, the land bright and green.')}
J = []
def out(i, t, *refs): (H/f'prompts/{i}.txt').write_text(t); J.append(' '.join((i, *(f'raw/ref/{r}' for r in refs))))
for n, (who, mat) in TIER.items():
    if n != 3: out(f'tavern-T{n}', ROOM.format(first='first ', who=who, mat=mat, ref=REF, **TAV)+STYLE.format(what='The whole room is'), 'tavern-T3.png', f'fort-T{n}.jpg' if n < 5 else f'foyer-T{n}.jpg')
for n, (who, mat) in DUNGEON.items(): out(f'torture-T{n}', ROOM.format(first='', who=who, mat=mat, ref='', **TOR)+STYLE.format(what='The whole room is'), 'torture-T4.png')
for n, (nth, roof, season) in F.items(): out(f'fort-T{n}', FORT.format(nth=nth, who=TIER[n][0], mat=TIER[n][1], roof=roof, season=season)+STYLE.format(what='The whole picture is'), 'fort-T4.jpg', f'foyer-T{n}.jpg')
# round 2: a tier also adds or lacks things, not only another material (Haiku on round 1: "recolors of one template", 6 of 10 distinct); the weak ones again
J1 = J[:]; J.clear()
def two(i, base, n, who, mat, things, extra='', mood=None, ref=REF, *refs, top=None): d = dict(base, things=things); d['mood'] = mood or d['mood']; d['top'] = top or d['top']; out(i, ROOM.format(first='first ' if len(refs) > 1 else '', who=who, mat=mat, ref=ref, **d).replace('They keep their places, so', extra+'They keep their places, so')+STYLE.format(what='The whole room is'), *refs)
two('tavern-T1b', TAV, 1, "a new company's first, poor and homemade, and still half empty", TIER[1][1], "the bar at the left, now only planks laid over two barrels, with floor behind it; one keg and a few clay jugs on a shelf; a small hearth of rough fieldstones in the middle of the back wall; upturned crates, barrels and tree stumps to sit at", '', None, REF, 'tavern-T3.png', 'fort-T1.jpg')
two('tavern-T3b', TAV, 3, TIER[3][0], TIER[3][1], TAV['things'], '', None, REF, 'tavern-T3.png', 'fort-T3.jpg')
two('tavern-T5b', TAV, 5, TIER[5][0], TIER[5][1]+', bright polished gold everywhere', 'the bar at the left, of white marble and gold, with floor behind it; shelves of crystal bottles and two golden casks behind it; the great hearth in the middle of the back wall; the tables and cushioned benches', 'New at this stage: a fountain of red wine on the back wall. ', None, REF, 'tavern-T3.png', 'foyer-T5.jpg')
two('tavern-T6b', TAV, 6, 'a wonder out of legend, joyful and dazzling, its magic plain to see', 'deep green marble inlaid with bright glowing pale-blue and gold lines, polished silver, stained glass', 'the bar at the left with floor behind it; the shelves of bottles, glowing in every colour; two silver casks that pour by themselves; the great hearth in the middle of the back wall, its golden fire dancing in the shape of a dragon; the tables and benches', 'New at this stage: tankards and floating lights drift through the air above the guests. ', 'Rowdy, joyful and warm, like a feast in a fairy tale. The golden fire and hundreds of floating lights fill the whole room with bright warm light, and every corner of it is colourful and plain to see.', REF, 'tavern-T3.png', 'foyer-T6.jpg')
TT = "The picture shows the room only up to the tops of its tools: its top edge cuts straight through the wall, with plain wall behind everything up to the very edge."
two('torture-T1b', TOR, 1, DUNGEON[1][0]+', and still half empty', DUNGEON[1][1], 'a rack of raw logs and rope, an upright box of planks and nails in place of the coffin, a cage of tied branches on a rope, a few rusty hooks and tongs on the wall, and a rough open fire pit of fieldstones in the middle of the back wall', '', TOR['mood']+' The big fire fills the whole cellar with bright orange light.', '', 'torture-T4.png', top=TT)
two('torture-T2b', TOR, 2, DUNGEON[2][0], 'bright red brick with a timber frame, a floor of pale brick, sturdy tools of oak and black iron', TOR['things'], '', TOR['mood']+' The blazing furnace fills the whole room, into its corners, with bright orange light against cool blue shadows.', '', 'torture-T4.png', top=TT)
out('fort-T6b', FORT.format(nth='sixth and last', who='a wonder out of legend, far grander than any palace, and enchanted', mat='every wall and pier of the facade is deep green marble, almost emerald, with bright glowing pale-blue lines running through it and trims of polished silver and gold', roof='The roofs are of shining silver and turquoise crystal, slender spires crown the columns, and great glowing crystals float in the air above them.', season='It is a clear, luminous morning in spring, the sky wide in rose, gold and turquoise, the land bright green and full of blossom. The road still runs away over the land behind the open arch of the Gate.')+STYLE.format(what='The whole picture is'), 'fort-T4.jpg', 'foyer-T6.jpg')
two('torture-T1c', TOR, 1, DUNGEON[1][0]+', and still half empty', 'bare brown earth and rough rock, dug out by hand, a floor of trodden earth, tools of rope, raw wood and rusty scrap iron', 'a rack of raw logs and rope, an upright box of planks and nails in place of the coffin, a cage of tied branches on a rope, a few rusty hooks and tongs on the wall, and a rough open fire pit of fieldstones in the middle of the back wall', '', TOR['mood']+' The big fire fills the whole cellar with bright orange light.', '', 'torture-T4.png', top='The picture shows the room only up to a little above the tools: its top edge cuts straight through the earth wall, bare earth and rock from side to side up to the very edge.')
two('tavern-T3c', TAV, 3, 'a proud stone hall, solid and well furnished', 'dressed blue-grey stone, round arches over the windows and the hearth, large flagstones, heavy dark oak bound in iron', TAV['things'], 'New at this stage: long red banners, a big round iron chandelier full of candles, and hunting trophies on the stone. ', None, REF, 'tavern-T3.png', 'fort-T3.jpg', top='The picture shows the room only up to the upper panes of its windows: its top edge cuts straight through the chimney, the windows and the bare stone of the wall.')
(H/'jobs2.txt').write_text('\n'.join(J)+'\n'); J[:] = J1
(H/'jobs.txt').write_text('\n'.join(J)+'\n'); print(len(J), 'jobs')
