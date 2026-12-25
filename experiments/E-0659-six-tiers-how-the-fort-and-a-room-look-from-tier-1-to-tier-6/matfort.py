"""Round 6: the whole fort, each tier out of the materials the game builds with at that tier (balance.md R122), and a deep underground of its own (pt 2357). Tiers 1-4 from words alone; 5 and 6 keep their accepted upper half and get a new underground."""
import pathlib
H = pathlib.Path(__file__).resolve().parent; X = (next(H.parent.glob('E-0605-*'))/'prompts/final/X4.txt').read_text(); (H/'prompts/mat').mkdir(exist_ok=True)
people = X[X.index('Every room but the Gate holds'):X.index('Behind the fort the land')].strip().replace("The Infirmary's healer wears a plain white apron. ", '').replace('Captives stand behind the bars in the prisons, each in a plain knee-length linen shift.', 'The captives behind the bars are all men, each in a plain knee-length linen shift. There is no infirmary and no healer in this picture.')
style = X[X.index('Style: Richly detailed'):].strip().replace("Light and colours match the scene's mood, weather and hour.", 'The whole picture, the underground too, is brightly and clearly lit, its colours strong and clean.')
GRID = 'Rooms are wide and low, about twice as wide as tall, each lit and its job plain at a glance, each a different colour. An open walkway with a low rail runs along the foot of every storey, and a few broad stairs join the storeys.'
FULL = """The whole home base of a mercenary company that keeps some thralls, game scene art from a finished 2D side-view fantasy management game, the scene only, no interface. The view is zoomed all the way out: the whole fort stands in the frame, cut open and seen straight from the side, its land open on both sides. The ground line runs across the frame at about {g}% of the way down.

{who}

Above the ground: {up} The Gate is an open arch on the ground floor, a road winding away over the land behind it. The company's banner, blue with a silver stag, hangs on two of the bays.

Below the ground, as important as what stands above it: {down}

{grid}

{people}

{land}

{style}
"""
UNDER = """The attached picture is the upper half of a game's fort, cut open and seen straight from the side; the flat grey below it is still unpainted. Keep the upper half exactly as it is, and paint the grey: everything that lies under this fort, the earth cut away so that its underground rooms show, from the ground line down to the bottom edge and from side to side.

{down}

{grid}

{people}

{style}
"""
A = {
 1: (45, 'The fort is at the first of its six stages, a frontier camp that has just dug itself in, and it is made of raw wood: whole logs with the bark still on, branches, rope lashings, stretched hides, thatch.', 'a low, ragged, sprawling huddle, one storey with a second here and there: log cabins under shaggy thatch, a lookout on stilts, hide awnings, a palisade of sharpened trunks. A kitchen, a smithy under an awning, a bunk cabin and a map tent.',
     'two storeys of burrows, seven rooms in all, dug by hand into warm brown earth: crooked round-cornered hollows with packed-clay walls, great tree roots growing through them, log props, hide curtains, oil lamps. A pit prison with wooden bars, a mine, a root cellar, a den of bunks, a mushroom patch, a still, a store of furs.', 'It is spring, a fresh clear morning: blossom, bright green fields, dark pine woods and pale mountains.'),
 2: (42, 'The fort is at the second of its six stages, a busy works town, and it is made of brick: red and orange brick everywhere, with sawn planks and black iron.', 'three storeys of brick halls with stepped gables, round arches, tall smoking chimneys and a fat bottle-shaped kiln, tiled roofs, iron balconies. A forge, a bakery, a library, a laundry, a tavern, a dormitory, a training yard.',
     'three storeys of brick vaults, eleven rooms in all, every one a long barrel vault of patterned brick, with a canal of clear green water and little barges running through the lowest storey. A prison with iron bars, a row of glowing furnaces, a brewery of copper kettles, a warehouse, a bathhouse, a mine with a rail track, a fighting pit.', 'It is high summer, a golden late afternoon: ripe wheat, a deep blue sky.'),
 3: (42, 'The fort is at the third of its six stages, a proud castle of light, and it is made of pale stone, steel and glass: the walls are as much window as stone.', 'four storeys, tall and slender: soaring pointed arches, flying buttresses, whole walls of coloured glass, glasshouses full of plants, a round glass dome, thin steel ribs. A library, a glass garden, an alchemist\'s laboratory, a great hall, a kitchen, an armoury, an observatory.',
     'three storeys and more, twelve rooms in all, hewn into a cliff of pale blue-grey rock around one great cavern with a clear blue lake: carved pillars, waterfalls, and shafts of glass that bring the daylight down. An underground harbour with a ship on the lake, a prison of steel cages, a mine, a glassblowers\' hall, a wine cellar, a sunken bath, a hall of statues.', 'It is autumn, a bright clear afternoon: woods in rust and gold.'),
 4: (40, 'The fort is at the fourth of its six stages, rich, worldly and a little wicked, and it is made of dark polished hardwood and velvet: carved mahogany and ebony, crimson and plum velvet, thick patterned rugs, brass machinery.', 'five broad storeys like a grand hotel or an opera house: carved wooden galleries, bay windows, curling eaves, velvet drapes in every arch, a great brass clock with its wheels showing. A war room, a ballroom, a feast hall, a velvet lounge, a library, a clockmaker\'s workshop, a treasury.',
     'four storeys, fifteen rooms in all, a hidden pleasure city panelled in dark wood and hung with velvet, brass lamps glowing everywhere, a brass lift and turning gears joining its storeys. A theatre with a red curtain, a gambling hall, an auction hall, a fighting arena with boxes, a wine vault, a perfumed bath, a prison with gilded bars, a hall of great brass engines, a mine.', 'It is winter, a sparkling clear day: deep snow on every roof, and the warm lights glowing against it.')}
U = {5: 'This is the fifth of the fort\'s six stages, a king\'s palace of white marble and gold, and below it lies a sunken royal city of the same white marble, gold and lapis blue: four storeys, fifteen rooms in all, between tall columns and mosaic walls, no bare earth and no timber anywhere. A long turquoise river with a golden barge flows through the lowest storey. A treasury heaped with gold, royal baths, a temple-like hall of golden statues, a banquet hall, an indoor palm garden, an arena, a prison with golden bars, a menagerie, a marble quarry.',
 6: 'This is the last of the fort\'s six stages, a wonder out of legend, and below it the earth itself is enchanted: no brown soil and no rows of boxes, but a vast glowing cavern of emerald, turquoise and violet crystal, through which the silver roots of a giant tree wind down. In it hang four or five storeys of rooms, fifteen in all, like split-open geodes, some floating free, joined by walkways of light, above a shining sea of stars. A garden of luminous giant mushrooms, a crystal mine, a forge of blue fire, a library in a hollow silver root, a moonlit bath, a prison of light bars, an arena on a floating disc, a dragon\'s hoard.'}
for n, (g, w, u, d, l) in A.items(): (H/f'prompts/mat/fort-T{n}.txt').write_text(FULL.format(g=g, who=w, up=u, down=d, grid=GRID, people=people, land=l, style=style))
for n, d in U.items(): (H/f'prompts/mat/fort-T{n}.txt').write_text(UNDER.format(down=d, grid=GRID, people=people, style=style))
# second draw of 1-4: an outline of its own for each (3 and 4 were both an upright front with the gate in the middle), and undergrounds that share fewer rooms (1 and 2 both had barrels and stills)
B = {1: [("a pit prison with wooden bars, a mine, a root cellar, a den of bunks, a mushroom patch, a still, a store of furs", '')],
 2: [('three storeys of brick halls with stepped gables, round arches, tall smoking chimneys and a fat bottle-shaped kiln, tiled roofs, iron balconies.', 'a long, wide works with a saw-tooth line of steep gables, two and three storeys high, a whole row of tall smoking chimneys and at the right end a fat bottle-shaped kiln as tall as the roofs. Round arches, red tiles, iron balconies. The Gate stands far to the left.'),
     ('with a canal of clear green water and little barges running through the lowest storey', 'and the lowest storey is one long, high brick tunnel with a broad canal of clear green water, barges, cranes and brick bridges')],
 3: [('four storeys, tall and slender: soaring pointed arches, flying buttresses, whole walls of coloured glass, glasshouses full of plants, a round glass dome, thin steel ribs.', 'a lopsided outline that climbs like a mountain: low glasshouses full of plants at the left, then higher and higher halls, up to one immensely tall, slender glass tower at the right end. Pointed arches, flying buttresses, whole walls of coloured glass, thin steel ribs, hardly a roof to be seen. The Gate stands left of the middle.')],
 4: [('five broad storeys like a grand hotel or an opera house: carved wooden galleries, bay windows, curling eaves, velvet drapes in every arch, a great brass clock with its wheels showing.', 'four storeys that swell outward as they rise, each wider than the one below it, like the carved stern of an enormous galleon turned into a mansion: rounded bays, long curved galleries, rows of bulging windows, carved sea beasts and lions at the corners, velvet awnings and drapes in crimson and plum, a great brass clock with its wheels showing, a low curved copper roof. No stone at all.')]}
B[1] = [('A pit prison with wooden bars, a mine, a root cellar, a den of bunks, a mushroom patch, a still, a store of furs.', 'A pit prison with wooden bars, a mine with hand picks and baskets, a den of bunks under furs, a mushroom patch, a hide tannery with skins on frames, a hot spring in a mud basin, a beast trophy den with antlers and a campfire.')]
for n, R in B.items():
    t = (H/f'prompts/mat/fort-T{n}.txt').read_text()
    for x, y in R: assert t.count(x) == 1, (n, x[:40]); t = t.replace(x, y)
    (H/f'prompts/mat/fort-T{n}b.txt').write_text(t)
# tier 5 again: the first one zoomed in and lost the gate
t = (H/'prompts/mat/fort-T5.txt').read_text(); x = 'Keep the upper half exactly as it is, and paint the grey:'; assert t.count(x) == 1
t = t.replace(x, 'Keep the picture\'s framing: the whole palace stays where it is, at exactly the size it has, every dome, wing and room of it, with the open Gate arch and its road at the ground line and the sky and hills at both sides. Keep all of that exactly as it is. Paint only the grey, the lower half of the picture:')
for s in 'bc': (H/f'prompts/mat/fort-T5{s}.txt').write_text(t)
