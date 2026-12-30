# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Road of bare trees": "A village road between two rows of leafless, gnawed trees, with drifts of dead brown locusts along the wooden fences. Broken gates, a stone trough and an abandoned hay cart.",
"Eaten cornfield": "A wide field of bare corn stalks, thousands of thin dry sticks without one leaf or cob. A broken plough, a crooked wooden fence and dead locusts on the ground.",
"Roofless village square": "A village square with a stone well, among timbered cottages whose thatched roofs are eaten down to the bare beams. Chewed shutters, empty flower pots and a stone bench.",
"Pond of drowned locusts": "A round village pond covered from edge to edge with drowned brown locusts, among willows without a single leaf. A little wooden washing jetty, an upturned tub and bare reeds.",
"Empty granary": ("A high wooden granary with its grain bins all empty, thin sunbeams falling through hundreds of small holes in the planks. A wooden grain chute, shovels and chewed sacks.", "thin sunbeams through the holes"),
"Pickle cellar": ("A low stone cellar with wooden shelves full of pickle jars, the cracks of its hatch stuffed with rags. Clay crocks, a wooden stool and small barrels.", "one oil lamp among the jars"),
"Peeled orchard": "Rows of apple trees eaten so bare that even their bark is gone, their branches as white as bones. Empty fruit baskets, a picking ladder and a low stone wall.",
"Church without benches": ("A small whitewashed village church with a coloured window, where only the iron feet of the benches are left, row after row. A stone altar, a font and brass candlesticks.", "candles on the stone altar"),
"Torn net garden": "A large vegetable garden under nets on tall wooden poles, all of them bitten into hanging rags. Bare bean poles, chewed cabbage stumps, a wheelbarrow and a garden shed.",
"Farmhouse without walls": "A farmhouse with its plank walls eaten away, so that the iron stove, the wooden beds and the stairs stand in the open. Bare timber posts, copper pots and a brick chimney.",
"Barn of dead locusts": ("A gigantic timber barn with dead brown locusts piled against its walls up to the hayloft, golden dust hanging in the air. Heavy beams, pitchforks, ladders and an old wagon.", "lanterns hanging from the heavy beams"),
"Locusts' feeding hill": "A bare hill with a mountain of chewed wood piled up on its top: carts, doors, fences and church benches. Gnawed tree stumps, loose wheels and heaps of splinters.",
}
C = {
"Farmer in a harness": ("A huge wolfkin man in a farmer's patched shirt, sitting on the ground in the leather harness of his own iron plough and staring sadly at his empty hands.", "He stands beside the plough with a broad smile, his sleeves rolled up, the harness thrown over his shoulder.", None),
"Greedy seed dealer": ("A smug woman in a fine green coat, sitting on a wheelbarrow full of seed sacks and biting on a gold coin.", "She sits in the wheelbarrow, stuffed up to her neck into a sack and roped to the handles, glaring.", None),
"Mayor buying locusts": ("A tired old man with a mayor's golden chain, at a small table with a heap of gold coins. A big empty basket stands beside him, and he holds up one dead locust.", "He smiles at the basket, now full of dead locusts. His table is bare.", None),
"Bed without a mattress": ("A brass bed eaten down to its bare metal springs, a small iron box stuck between them.", "Only the bare brass bed with its springs is left. The box is gone.", .8),
"Dead giant locust": ("A dead brown locust as big as a horse, lying on its belly, its long jumping legs as hard and shiny as steel.", "The dead locust lies there without its two long jumping legs.", 1.1),
"Barrel of pickles": ("An open oak barrel, full to the brim with sour green pickles.", "The oak barrel holds only green water and one last pickle.", .85),
"Eaten painting": ("A heavy, richly carved golden frame on a wooden easel, only a few rags of its painting left in it.", "The wooden easel is bare, with a few painted rags at its foot.", 1.4),
"Old cook with soup": ("A kind old woman in a white apron, sitting beside a big steaming iron pot of turnip soup with a ladle in her hand and a stack of wooden bowls.", "She sits beside the empty pot with her hands folded on her belly and a proud smile.", None),
"Rack of giant swatters": ("A wooden rack of giant fly swatters with handles as long as spears. A flattened giant locust still sticks to one of them.", "The wooden rack is empty, and only the flattened locust lies in front of the bare pegs.", 1.6),
"Locusts on a cart": ("A wooden farm cart black with fat locusts, which shoot off it in a thick, whirring swarm.", "The farm cart stands there chewed and bare, without a single locust.", 1.3),
"Fiddling grasshopper": ("A green grasshopper as tall as a person, fiddling on its own long legs with great feeling. A thick cloud of locusts already whirls around it.", "The green grasshopper goes on fiddling with shiny, slippery legs and looks puzzled. The locusts are gone.", 1.3),
"Moving scarecrow": ("A scarecrow on a pole, its old coat bulging with live locusts, its straw arms swinging a rusty pitchfork in a wide sweep.", "The scarecrow hangs limp and thin on its pole, the pitchfork on the ground.", 1.5, "figure"),
"Drift of dead locusts": ("A drift of dead brown locusts, higher than a person, filling the whole space between two stone gateposts.", "The two stone gateposts stand free, with a clear path between two heaps of dead locusts.", 1.6),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Farmer in a harness": ("A tall, strong wolfkin woman in a farmer's patched blouse and long skirt, sitting on the ground in the leather harness of her own iron plough and staring sadly at her empty hands.", 'A tall, strong wolfkin woman in a patched blouse and long skirt stands beside the iron plough with a broad smile, her sleeves rolled up, the harness thrown over her shoulder.', None),
 "Greedy seed dealer": ('A smug, handsome man with slick blond hair and a trim moustache, in a fine green coat, sitting on a wheelbarrow full of seed sacks and biting on a gold coin.', 'A man with slick blond hair and a trim moustache sits in the wheelbarrow, stuffed up to his neck into a sack and roped to the handles, glaring.', None),
}
