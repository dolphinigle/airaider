# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Green hill door": "A grassy hill shaped like a pyramid, with a dark stone doorway in it between two weathered stone warriors. Worn steps, small bent pines and broken roof tiles.",
"Yellow clay ramp": ("A broad ramp coming down from a bright doorway far above, between high walls of smooth yellow clay. Bronze lamps on the walls, and old wooden cart wheels leaning on them.", "the bronze lamps on the walls"),
"Animal tile floor": ("A wide stone hall with a floor of painted animal tiles, tigers, cranes and turtles, some of them fallen into black depths. Red pillars and carved stone walls.", "bronze oil lamps on the pillars"),
"Clay head workshop": ("A long workshop with a row of unfinished clay soldiers without heads. Shelves of clay heads, each with a different face, tubs of wet clay and wooden modelling tools.", "clay oil lamps on the shelves"),
"Clay horse stable": ("A vaulted brick stable with a long row of painted clay horses looking out over the doors of their stalls. Bronze harness on pegs, and clay hay in stone troughs.", "bronze lamps between the stalls"),
"Trench of clay archers": ("A deep, narrow trench of stamped earth with three rows of kneeling clay archers, green and red paint still on their coats. Heavy roof beams and rotten wooden bows.", "torches on the earth walls"),
"Bronze chariot room": ("A high, narrow stone room with four bronze horses in front of a covered bronze chariot, all of it green with age. Bronze tassels, spare wheels and painted clouds on the walls.", "tall bronze lamps"),
"Quicksilver rivers": ("A wide dark cave with a model of a whole empire, small stone mountains and tiny walled cities between shining rivers of quicksilver. Little bronze bridges and jade trees.", "the silver glow of the rivers"),
"Clay musicians' hall": ("A round painted hall where clay musicians, dancers and cooks stand around a long stone dinner table. Clay dishes, bronze bells on a frame and faded red walls.", "a ring of bronze oil lamps"),
"Kiln cave": ("A warm cave with a row of brick kilns like giant beehives, fire glowing behind their small doors. Stacked firewood, heaps of ash and broken clay arms.", "the fire in the kilns"),
"Hall of clay soldiers": ("A vast underground hall whose end is lost in the dark, with painted clay soldiers standing in row after row after row. Bronze spears, clay horses and massive roof beams.", "long rows of bronze lamps"),
"Emperor's pearl tomb": ("A huge bronze dome set with pearls like stars, above a golden coffin on the back of a stone dragon. Jade pillars, bronze cranes and chests of treasure.", "the glow of the pearls"),
}
C = {
"Forgotten statue model": ("A catfolk woman in eastern armour, standing stiffly on a low wooden stand like a statue. She sweats, and her eyes beg for help.", "She sits on the edge of the stand, laughing and stretching out her legs.", None),
"Clay head forger": ("A sly dragonkin man sitting and painting the face of a clay head. The big hollow body of a clay soldier hangs from a small wooden crane right above him.", "He is stuck in the hollow clay body, his own sour face on top. His roped hands stick out in front.", 1.9),
"Cracked clay horse": ("A painted clay war horse with a long crack in its round belly, gold coins trickling out of it.", "The clay horse has a big hole in its belly, with nothing inside.", 1.5),
"Burial urn": ("A tall burial urn of green glazed clay with dragon handles, badly cracked. The corner of a small box looks out through a hole in its side.", "The urn has a square hole in its side, with nothing but darkness inside.", 1.3),
"Bronze tree": ("A tall bronze tree with bronze birds on its branches and leaves of shining green jade.", "The bronze tree stands there bare, without a single bird or leaf.", 2.0),
"Rack of burial silk": ("A lacquered rack with thick rolls of red, gold and green silk, their ends embroidered with dragons.", "The rack is empty except for a few moth-eaten scraps of silk.", 1.3),
"Suit of jade": ("A burial suit made of small green jade plates sewn together with gold thread. It sits upright and empty on a stone chair.", "The stone chair is bare.", 1.4),
"Kiln with sweet potatoes": ("A small round brick kiln, its coals glowing, with a row of steaming sweet potatoes baking in its open door.", "The kiln is cold and dark, with a heap of potato skins in front of its door.", 1.1),
"Melting clay general": ("A huge clay general stuck in a stone basin of water, his legs melting into brown mud. His sword arm is just dropping off, and he looks horrified.", "Only a heap of wet brown mud is left in the basin, with his helmet lying on top.", 1.8),
"Emperor's curse tablet": ("A tall red stone tablet carved with golden squiggles, which fly out of it like burning arrows.", "The golden squiggles stand still in neat rows on the red stone, cold and dull.", 2.0),
"Sorceress with a brush": ("A court sorceress in eastern silk, painting the eyes on a sitting clay soldier with a long brush. One finished eye already glows, and his hand lifts his sword.", "She leans back with a smile, the brush behind her ear. The clay soldier sits there stiff, with one dull eye.", None),
"Waking clay warrior": ("A cracked clay warrior in painted eastern armour, his eyes glowing, swinging his bronze sword in a wide stroke.", "The clay warrior stands stiff and still, his eyes shut and his sword lowered.", 1.1, "figure"),
"Heap of broken soldiers": ("A high heap of broken painted clay soldiers, all arms, legs, helmets and heads, piled up like a wall.", "Patched clay soldiers stand upright in two neat lines, with a wide open way between them.", 1.7),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Forgotten statue model": ('A broad-shouldered, handsome catfolk man in eastern armour, standing stiffly on a low wooden stand like a statue. He sweats, and his eyes beg for help.', 'A broad-shouldered catfolk man in eastern armour sits on the edge of a low wooden stand, laughing and stretching out his legs.', None),
 "Clay head forger": ('A sly dragonkin woman in a paint-stained smock, sitting and painting the face of a clay head. The big hollow body of a clay soldier hangs from a small wooden crane right above her.', 'A dragonkin woman is stuck in the hollow body of a clay soldier, her own sour face on top. Her roped hands stick out in front.', 1.9),
}
