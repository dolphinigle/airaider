# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Valley of round hills": "A wide green valley whose round hills have stone shoulders, elbows and noses, with trees growing on their tops. Meadows, small streams and low stone walls.",
"Hut in stone hand": "A shepherd's wooden hut with a crooked chimney, standing in the palm of a huge mossy stone hand that lies open in the grass. A water barrel and a little fence.",
"Under the stone knee": "A high shady archway under a giant's bent stone knee, with a dry stone sheepfold at the back of it. A wooden gate, a water trough and tufts of wool.",
"Nose waterfall": "A giant mossy stone face lying on its side, with a stream running out of its nose into a round pool. Ferns, pebbles and small birches.",
"Between two backs": "A narrow green gap between two stone giants who sleep back to back, their mossy backbones rising like walls on both sides. Ferns, foxgloves and small pines.",
"Ear full of ferns": "The inside of a giant's stone ear, as big as a house, with ferns growing out of all its folds. Trickling water and small white mushrooms.",
"Stone arm path": "A giant's long stone arm leading up a green hillside like a road, with small pines growing along its sleeve. Huge stone fingers, heather and wild flowers.",
"Giant's wooded back": "The long back of a sleeping stone giant, covered with pine trees, its backbones sticking out in a row high above a valley. Fallen cones, berry bushes and boulders.",
"Cave under the beard": "A deep cave under a giant's stone chin, half hidden behind a beard of hanging green moss. Sandy earth, ferns and round stones.",
"Rune painters' camp": "Tents and paint barrels below a giant's stone forehead, with tall scaffolds and half-painted red runes on it. Long brushes, ladders and red-stained buckets.",
"Sitting giant's meadow": "A flower meadow in front of a stone giant as high as a mountain, asleep with his arms around his knees. Trees on his shoulders, and moss for his hair.",
"Half-risen giant": "A stone giant who has pushed himself halfway out of the ground, torn turf and trees sliding from his shoulders, red runes glowing on his chest. Broken earth and boulders.",
}
C = {
"Tub of gold paint": ("A wooden tub full of thick, shining paint of real gold, with brushes as long as spears standing in it.", "The tub holds only thin brown water, the long brushes standing in it.", 1.6),
"Fox with a box": ("A red fox sitting on a mossy tree stump, holding a small locked box by its handle in its mouth.", "The fox sits on the stump chewing a sausage, without any box.", 1.0),
"Drummer with chained drum": ("A sad catfolk woman on a tree stump beside her big drum, a heavy chain and padlock wound around it. She stretches out her hands for help.", "She sits there beaming, both drumsticks raised high over her drum, a travel bag on her back, the chain on the ground.", None),
"Rune painter": ("A grinning elf woman in a paint-spotted apron, painting an evil eye in glowing red on a boulder. A giant's old leather belt lies beside her.", "She sits buckled to the boulder with the giant's belt, her wrists tied, her sour face spotted with red paint.", 1.1),
"Lump of giant's earwax": ("A big, sticky lump of giant's earwax, honey yellow and shining like amber.", "Only a flat yellow stump of the wax is left.", .8),
"Strings of dried mushrooms": ("A wooden frame hung with long strings of dried brown mushrooms.", "The wooden frame is bare except for one red spotted mushroom.", 1.5),
"Golden chisel in boulder": ("A golden chisel stuck deep in a mossy boulder, a ring of blue runes glowing around it.", "The mossy boulder has a narrow empty slot, its runes dark.", 1.2),
"Stone with a giant's breath": ("A mossy stone with a round hole, warm steam curling out of it over a heap of soft furs and cushions.", "The furs and cushions lie rumpled, and only a last thin wisp of mist comes out of the stone.", 1.1),
"Stone that feeds golems": ("A tall standing stone with a burning red rune. Its red light streams into the chests of two mossy stone golem guards beside it.", "The standing stone is split and dark, the two golems beside it only heaps of mossy stones.", 1.9),
"Sneezing stone giant": ("A small mossy stone giant asleep on his side, wild flowers growing in his nose. A huge sneeze blasts out stones and dust.", "The small stone giant sleeps on with a calm face and his mouth shut, without any flowers in his nose.", 1.8),
"Wax man with trumpet": ("A spiteful little man of yellow wax, only knee-high, on a boulder. He puffs up his cheeks and lifts a trumpet to his lips.", "The wax man sits on the boulder with folded arms and sulks, his dented trumpet on the ground.", 1.2),
"Golem shepherd": ("A mossy stone golem in a straw hat, swinging a long shepherd's crook in a wide circle.", "The stone golem leans peacefully on its crook, chewing a blade of grass.", 1.6),
"Great stone block": ("A huge square stone block between two tall rocks, filling the gap completely, deep drag marks on the ground before it.", "The stone block stands behind one of the two rocks, the gap between them wide open.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Drummer with chained drum": ('A sad, broad-shouldered catfolk man in a blue waistcoat on a tree stump beside his big drum, a heavy chain and padlock wound around it. He stretches out his hands for help.', 'A broad-shouldered catfolk man in a blue waistcoat sits beaming on a tree stump, both drumsticks raised high over his big drum, a travel bag on his back, a heavy chain on the ground.', None),
 "Rune painter": ("A grinning elf man with long silver hair, in a shirt and paint-spotted apron, painting an evil eye in glowing red on a boulder. A giant's old leather belt lies beside him.", "An elf man with long silver hair, in a shirt and paint-spotted apron, sits buckled to a boulder with a giant's leather belt, his wrists tied, his sour face spotted with red paint.", 1.1),
}
