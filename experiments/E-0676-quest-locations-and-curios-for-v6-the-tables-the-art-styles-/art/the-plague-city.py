# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Chained town gate": "A high stone city gate with crossed iron chains over its great doors, yellow flags on its towers and one small side door open. Rusty spikes and abandoned handcarts.",
"Street of red crosses": "A narrow street of tall, crooked timbered houses with a red cross on every door and pale lights behind the windows. Closed shutters, dead lanterns and an empty handcart.",
"Dead market square": "A market square of bare wooden stalls around a tall white stone column, its foot covered with burnt-down candles. Torn awnings, empty baskets and wilted flowers.",
"Deep back courtyard": "A deep, narrow courtyard between brick houses five floors high, grey washing still on the lines. Wooden balconies, a rusty pump and an empty barrel.",
"Old pharmacy": ("A dark wooden shop with walls of tiny drawers and painted jars, and a stuffed crocodile hanging from its beams. Brass scales, a stone mortar and dried herbs.", "a green glass lamp on the counter"),
"Plague hospital": ("A tall bare stone hall where narrow wooden sickbeds hang high in the air on ropes. Pulleys, long ladders, grey blankets and washbowls.", "small oil lamps on the pillars"),
"Bird mask room": ("A room panelled in dark wood, with a long row of black coats and white bird masks on hooks, like a row of people. Black hats, leather gloves and doctors' bags.", "tall candles on iron stands"),
"Green canal": "A still green canal between dark house fronts, black wooden barges tied up under a low stone bridge. Mooring posts, iron balconies and slimy steps.",
"City wall walk": "The top of a thick stone city wall, with a view over hundreds of dark roofs and small pale lights. Battlements, a round watchtower and a torn yellow flag.",
"Bricked-up gold room": ("A splendid golden room, its tall windows and all but one of its doors bricked up. Gilded walls, silk sofas, wine bottles and a dusty harp.", "candles in golden holders"),
"Black flag square": "A great square in front of a dark stone town hall, black flags hanging from every window down to the ground. Wide steps, dead street lanterns and a dry fountain.",
"Coffin cathedral": ("A huge dark stone cathedral, wooden coffins stacked along both sides up to its windows. A tall altar, thick pillars and burnt-down candles.", "a pale glow on the altar"),
}
C = {
"Vinegar stone": ("A big hollow stone full of brown vinegar, a heap of gold coins shining at its bottom.", "The hollow stone is empty and dry, with a brown edge.", .7),
"Ghost cats on a box": ("Three see-through ghost cats, asleep in a heap on top of a small locked box.", "The three ghost cats sit on the ground and lick their paws. The box is gone.", .6),
"Tired plague doctor": ("A dragonkin man in a long black coat, sitting on his doctor's bag, worn out, his head hanging. He holds a white bird mask in his hands.", "He sits up on his bag with clear eyes and a small smile, his sleeves rolled up.", None),
"Ring thief in a wheelbarrow": ("A smug wolfkin man in shabby clothes, sitting in a wooden wheelbarrow. He has stolen golden rings on all his fingers and polishes them on his sleeve.", "He lies in the wheelbarrow and glares, his hands tied, a washing line wound around him and the barrow.", None),
"Unicorn horn": ("A long, white, twisted unicorn horn, standing upright in a narrow locked glass case on iron feet and shimmering softly.", "The glass door stands open, and the case on its iron feet is empty.", 1.6),
"Tower of soap": ("A wooden stand with a tower of white and brown bars of soap on it, higher than a person.", "The wooden stand is bare except for one thin, used piece of soap.", 1.3),
"Ghost mayor": ("A see-through ghost mayor, an old man in a robe on a carved chair, bent low under the great golden chain around his neck. The chain is full of jewels.", "He sits upright on his chair with a peaceful smile, his neck bare. The chain is gone.", None),
"Travelling doctor's wagon": ("A small white covered wagon, open at its side, its shelves full of clean bandages, medicine bottles and folded blankets.", "The shelves of the wagon are empty, and a used bandage hangs from its side.", 1.9),
"Plague doctor's coat": ("A plague doctor's long black coat and beaked white mask on a wooden stand. Two armed ghost guards, see-through men, shrink back from it in terror.", "The coat and the mask hang on their stand alone. Two halberds and two helmets lie before them.", 1.2),
"Plague cart": ("A two-wheeled wooden cart piled high with dirty bedding, thick green fumes pouring down from it in a long, rolling cloud.", "The whole load on the cart is covered with thick white lime. The fumes are gone.", 1.5),
"Ghost painting red crosses": ("A see-through ghost man with a brush, painting a glowing red cross on a standing door. Armed ghosts climb out of the cross.", "There is a big red flower on the door, and no other ghost. He leans on his brush and nods.", 1.5),
"Ghost rat catcher": ("A wild-eyed, see-through ghost rat catcher, a man hung with cages, swinging a huge iron-rimmed net down with both hands.", "He kneels there beaming, a fat ghost rat wriggling in his net.", 1.3),
"Red cross fence": ("A high fence of rough boards nailed between two thick posts, a big red cross painted across it.", "Four boards are gone from the fence between its posts, and there is room to walk through.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Tired plague doctor": ("A slender dragonkin woman in a long black coat, sitting on her doctor's bag, worn out, her head hanging. She holds a white bird mask in her hands.", "A slender dragonkin woman in a long black coat sits up on her doctor's bag with clear eyes and a small smile, her sleeves rolled up.", None),
 "Ring thief in a wheelbarrow": ('A smug, wiry wolfkin woman in a shabby blouse and patched skirt, sitting in a wooden wheelbarrow. She has stolen golden rings on all her fingers and polishes them on her sleeve. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines, a tall, grown-up build.', 'A wiry wolfkin woman in a shabby blouse and patched skirt lies in a wooden wheelbarrow and glares, her hands tied, a washing line wound around her and the barrow. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines.', None),
}
