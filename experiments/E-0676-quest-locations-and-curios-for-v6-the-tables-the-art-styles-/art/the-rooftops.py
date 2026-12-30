# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Attic window roof": "A steep slate roof with three rows of little attic windows, a small stone monster above each of them. Copper gutters, brick chimneys and flower boxes.",
"Washing line roof": "A roof between tall brick gables, criss-crossed by washing lines full of white sheets, striped shirts and red socks. Wooden posts, wicker baskets and pigeon lofts.",
"Chimney forest": "A crowd of brick chimneys on a tiled roof, tall and short, straight and crooked, with tin hats and thin blue smoke. Iron ladders and sooty pots.",
"View over the roofs": "An endless sea of steep slate roofs and pointed towers, narrow wooden walkways running along their tops. Chimneys, weathercocks and little lit attic windows.",
"Roof garden": "A small green garden between two brick chimneys, with bean poles, sunflowers and tomatoes growing in broken chimney pots. Watering cans and an old wooden bench.",
"Gap over the street": "A deep, dark gap between two rows of tall old houses, plank bridges and ropes crossing it at all heights. Shuttered windows, balconies and hanging lanterns.",
"Green copper dome": "A great dome of green copper with a ring of stone owls around its foot, rising out of steep slate roofs. A golden lantern tower and round windows.",
"Weathercock attic": ("A long, dusty attic full of old weathercocks, golden roosters, ships, fish and dragons on iron rods. Oak beams, cobwebs and wooden chests.", "an old lantern on an oak beam"),
"Seamstress's attic": ("A sloping attic room with dress dummies, rolls of bright cloth and three sewing tables under one long, slanted window. Baskets of buttons and spools of thread.", "oil lamps on the sewing tables"),
"Glass market roof": "The long, arched glass roof of a market hall, warm light shining up through it from below. Green iron ribs, open panes and rows of brick chimneys.",
"Clock tower face": "The giant round face of a clock tower high above slate roofs, with stone monsters sitting on its ledges. Big iron hands, carved stone and little doors.",
"Highest roof": "The highest roof of an old city, an enormous stone monster on each corner and a whole city of slate roofs far below. Carved railings and tall iron spikes.",
}
C = {
"Stocking on a weather vane": ("An iron weather vane with a rooster on a tall pole. A long red stocking, bulging with gold coins, is tied to its top.", "The iron weather vane stands alone, with only a bit of red wool fluttering at its top.", 2.2),
"Box in a rain pipe": ("A bent copper rain pipe on a brick post, a small locked box stuck fast in its open end.", "The open end of the copper pipe is empty, with one last drop falling out of it.", 1.4),
"Retired assassin": ("A silver-haired woman in worn black leathers, lying bored in a deck chair, six daggers stuck in the tomato pot beside her. She waves eagerly.", "She sits up in the deck chair with a sharp smile, all six daggers back in her belt.", None),
"Cat burglar": ("A catfolk man in tight black clothes, sitting on the edge of a wide brick chimney. Grinning, he empties a jewel box into his sack.", "He is stuck in the brick chimney up to his chest, his hands roped together, with soot on his nose and a sour face.", 1.6),
"Lightning rod": ("A twisted lightning rod of glittering blue crystal on a brick base, little sparks running over it.", "Only a short black stump of iron is left on the brick base.", 1.6),
"Copper for the roof": ("A wooden pallet stacked with rolls and sheets of shining new copper.", "Only a few bent copper nails are left on the wooden pallet.", .8),
"Gargoyle with a tiara": ("A fat little living stone gargoyle sitting on a chimney pot, very proud of the diamond tiara on its horns.", "The gargoyle wears a velvet hat with a long feather and looks even prouder than before.", 1.3),
"Tray of cooling buns": ("A big tray of golden buns, still steaming, on two wooden crates, beside a jug of milk.", "The tray on the crates has only crumbs on it, and the jug is empty.", .8),
"Underpants slingshot": ("A giant slingshot made of two chimney pots and a pair of long red underpants, pulled back and loaded with a brick. It is aimed at a sleeping stone gargoyle.", "The red underpants flutter empty between the chimney pots. The gargoyle is only a heap of rubble with a brick on top.", 1.2),
"Sliding roof slates": ("A steep piece of slate roof on low brick walls, its loose slates shooting down one after another and shattering.", "All the slates left on the steep roof sit tight in their rows, and not one of them slides.", 1.7),
"Black cat": ("A black cat with an arched back on a low brick wall, yowling loudly. The stone gargoyle beside it just opens its glowing eyes.", "The black cat lies purring on its back on the wall, and the stone gargoyle beside it has shut its eyes.", 1.3),
"Grabbing washing": ("A washing line between two posts, its wet shirts and long underpants alive, grabbing wildly with their empty sleeves and legs.", "The shirts and long underpants hang still on the line between the two posts, dripping quietly.", 1.9),
"Angry landlady": ("A broad orc woman in hair curlers and a flowered apron, holding her broom crosswise before a narrow closed iron gate. She scowls.", "She holds the iron gate wide open with a smile, her broom leaning on the post.", 1.7),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Retired assassin": ('A handsome, lean man with swept-back silver hair and a short beard, in worn black leathers, lying bored in a deck chair, six daggers stuck in the tomato pot beside him. He waves eagerly.', 'A lean, silver-bearded man in worn black leathers sits up in the deck chair with a sharp smile, all six daggers back in his belt.', None),
 "Cat burglar": ('A catfolk woman in tight black clothes and a dark red headscarf, sitting on the edge of a wide brick chimney. Grinning, she empties a jewel box into her sack. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines, a tall, grown-up build.', 'The catfolk woman in tight black clothes and a dark red headscarf is stuck in the brick chimney up to her chest, her hands roped together, with soot on her nose and a sour face. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines.', 1.6),
}
