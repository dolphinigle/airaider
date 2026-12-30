# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Stair of small bells": "A wide wooden stairway climbing a green hill, with hundreds of small bronze bells hanging from both of its red railings. Ferns, stone lanterns and bent pines.",
"Red bell maples": "Old maple trees with bright red leaves, bronze bells of every size hanging in their branches like fruit. Mossy roots, drifting leaves and a low bamboo fence.",
"Two-storey temple gate": "A heavy wooden temple gate with two curved tiled roofs, one above the other, and a green bronze bell hanging in its open upper floor. Red pillars and paper lanterns.",
"Walkway of bells": "A long roofed walkway of polished wood beside a garden pond, one bronze bell hanging between every two of its red posts. Water lilies, clipped pines and round stones.",
"Temple kitchen": ("A high, smoky temple kitchen with a row of iron rice pots as big as bathtubs on a long clay stove. Bamboo steamers, wooden ladles and sacks of rice.", "the fires in the clay stove"),
"Bell foundry": ("A bell maker's workshop with a brick furnace, a wooden crane and a row of tall clay moulds. A shining new bronze bell, long tongs and heaps of charcoal.", "the glowing brick furnace"),
"Silent prayer hall": ("A long, plain prayer hall of pale wood with paper windows and rows of round cushions. A low altar with incense bowls, straw mats and white flowers.", "tall paper lamps"),
"Yard of cracked bells": "A walled temple yard where old cracked bronze bells lie and lean everywhere, green with age. Tall grass growing out of the cracks, moss and small bamboo.",
"Bell rope room": ("A small temple room with rows of round holes in its painted ceiling, a red or white rope with a fat tassel hanging from each. Carved panels and a bench.", "paper lamps along the walls"),
"Wooden bell tower": "The top floor of an open wooden tower with one huge green bell and a log on ropes to strike it. Carved red beams, and wooded hills all around.",
"Thousand bell hall": ("A vast dark hall whose ceiling is hidden by thousands of golden bells, hanging lower and lower towards a golden altar. Black pillars, silk banners and incense smoke.", "candles on the golden altar"),
"House-sized bell": "The top of a temple hill with a mossy bronze bell as big as a house, hanging under a great curved roof on red pillars. Thick ropes, incense bowls and old pines.",
}
C = {
"Man under a bell": ("A big bronze bell standing on the ground, a good-natured orc man caught under its edge, his head and one arm out, waving for help.", "The bell lies on its side. The orc man sits in its opening, grinning, a finger in his ear.", 1.4),
"Bell metal dealer": ("A greedy woman with a fat money belt, kneeling on a red carpet and pulling woollen socks over a heap of stolen bronze bells.", "She lies rolled up in the red carpet, tied with a rope, only her sour face and her bound hands looking out.", None),
"Upside-down bell": ("A big bronze bell standing upside down in a wooden frame, filled to the edge with gold coins.", "The upside-down bell stands in its wooden frame, empty to the bottom.", 1.1),
"Bell with a box": ("A bronze bell in a low wooden frame, a small locked box hanging out of it on a string where the clapper should be.", "The bronze bell hangs in its low wooden frame with nothing inside it.", 1.3),
"Humming bamboo": ("A dense clump of sky-blue bamboo, softly shining, its stems swaying and giving off little rings of light.", "Only short, dull blue stumps are left of the clump.", 2.1),
"Rack of paper umbrellas": ("A long wooden rack full of bright paper umbrellas in red, yellow and blue, some of them open.", "The long wooden rack is empty except for one torn umbrella without a handle.", 1.1),
"Seven bell puzzle": ("A carved chest with seven little golden bells on top, a ruby as big as a fist sparkling behind the golden bars of its door.", "The golden bars of the carved chest stand open, with an empty velvet hollow behind them.", .9),
"Singing bowl": ("A brass bowl as big as a bathtub on a red cushion, rings of golden light rising out of it.", "The brass bowl sits dull and quiet on its red cushion, without any light.", 1.0),
"Bell log and guard": ("A thick log on ropes in a wooden frame, pulled far back and hooked fast. It is aimed at a fierce red temple guard carved of wood, a spear in his fist.", "The log hangs still in its frame before a heap of red wooden splinters.", 1.7),
"Wild bell": ("A heavy green bronze bell swinging wildly by itself in a thick wooden frame, hurling out rings of blue thunder.", "The bell hangs still in its wooden frame, thick cloth wrapped around its clapper.", 1.9),
"Monk at the alarm bell": ("A living monk made entirely of carved wood, lifting a big hammer to strike the bronze alarm bell on the post beside him.", "The wooden monk stands still beside the silent bell with only one arm. The other lies on the ground, the hammer still in its hand.", 1.6),
"Tiger of red leaves": ("A tiger made all of red maple leaves, snarling and slashing with long claws of sharp bark.", "The leaf tiger lies on its back with all four paws in the air, purring with closed eyes.", 1.1),
"Red wooden guardian": ("A fierce giant carved of red wood, with bulging muscles, sitting with crossed arms before a small closed gate between two posts.", "The giant sits beside the gate with a broad smile and holds it wide open.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man under a bell": ('A big bronze bell standing on the ground, a good-natured orc woman with a long dark braid caught under its edge, her head and one arm out, waving for help.', 'A big bronze bell lies on its side. An orc woman with a long dark braid, in a linen shirt and trousers, sits in its opening, grinning, a finger in her ear.', 1.4),
 "Bell metal dealer": ('A greedy, handsome man with a trimmed black beard and a fat money belt, kneeling on a red carpet and pulling woollen socks over a heap of stolen bronze bells.', 'The man with a trimmed black beard lies rolled up in the red carpet, tied with a rope, only his sour face and his bound hands looking out.', None),
}
