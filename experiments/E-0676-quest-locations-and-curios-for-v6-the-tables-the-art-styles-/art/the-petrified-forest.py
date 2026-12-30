# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Field of stone stumps": "A wide dry plain covered with hundreds of flat grey stone tree stumps, like round tables in an enormous empty inn. Dust, stone splinters and thorny weeds.",
"Last standing stone trees": "A grove of tall grey stone trees that still stand upright, with every stone leaf in its place. Cracked trunks, stone roots and pale sand.",
"Rainbow logs": "Huge broken stone logs lying across a dry plain, their broken ends shining red, blue and yellow like cut jewels. Coloured splinters and dry grass.",
"Striped hills": "Round bare hills striped in purple, white and red, with a few stone roots sticking out of them. Cracked clay and small stone logs.",
"Stone log gully": "A deep dry gully with a giant stone log lying across it like a bridge. Layered red rock, loose boulders and dry thorn bushes.",
"Crystal-lined log": ("The inside of a hollow stone log as wide as a street, its walls covered with honey-yellow crystals. Stone bark, coloured rings and fallen crystal points.", "the honey-yellow glow of the crystals"),
"Basilisk's hollow": "A dusty hollow in front of a dark den, with stone deer, stone wolves and stone birds standing all around. Broken stone antlers and claw marks on the rock.",
"Green awning camp": "A desert camp with leaf-green awnings stretched between grey stone stumps, over low beds and mats. Clay water jars, bow racks and leaf-shaped lamps.",
"Drifts of stone leaves": "A wide dip with high drifts of thin stone leaves at its edges, red and gold like a frozen autumn. Bare stone trunks and flat grey rock.",
"Under the stone roots": "A high hollow under the upturned roots of a fallen stone tree, which spread overhead like a broken roof. Red earth, hanging pebbles and dry grass.",
"Great stone tree": "A single grey stone tree as high as a mountain, standing alone on a dry plain with bare spreading branches. Huge stone roots and fallen stone boughs.",
"Temple in the log": ("A long temple cut into a giant stone log, its thin walls glowing red and blue. Carved columns with coloured rings, a round altar and stone benches.", "sunlight glowing red and blue through the walls"),
}
C = {
"Stone money bag": ("A fat money bag turned to grey stone, gold coins shining through a long crack in its side.", "The stone bag lies in two hollow halves, without any gold.", .55),
"Stone bear with box": ("A bear turned to grey stone, standing on its hind legs and hugging a small locked wooden box.", "The stone bear stands there hugging nothing but air.", 1.4),
"Stone wolfkin warrior": ("A wolfkin woman in armour, turned all over to grey stone, crouching behind her shield. Only her curious eyes look over its edge.", "She stands there alive and laughing in a cloud of grey dust, her shield on her back.", None),
"Blindfolded warden": ("An elf woman in leaf-green leather, standing guard with a spear beside a stone block. A cloth is tied over her own eyes.", "She sits against the stone block, the cloth still over her eyes. Her wrists are in irons, one ankle chained to the block.", None),
"Rainbow stone stump": ("A thick stump of stone wood, its broken top glittering red, blue and gold like a heap of jewels.", "Only a dull grey stone stump is left, with a flat top.", .9),
"Rack of stone plates": ("A wooden rack full of polished stone dinner plates, each with thin rings in all colours like a cut log.", "The wooden rack is empty except for one broken plate.", 1.3),
"Stone picnic": ("A folding table with a tablecloth, bread and cheese, all turned to grey stone. A shining golden goblet is stuck fast among them.", "The grey stone picnic has a round hole where the goblet was.", .9),
"Sun-hot frying stone": ("A round slice of stone log on three rocks, shimmering with heat, a dozen eggs sizzling on it.", "The round stone is empty, with a heap of broken eggshells beside it.", .6),
"Crystal burning glass": ("A big round crystal on a wooden stand, throwing one hot, bright beam on a stack of elven bows and arrows. They begin to smoke and burn.", "The crystal is dull and sooty on its stand. Of the bows and arrows only a heap of ashes is left.", 1.4),
"Giant woodpecker": ("A huge red-headed woodpecker, hammering wildly at a grey stone tree trunk. A hail of sharp stone chips flies off.", "The huge woodpecker sits on a rotten log and swallows a fat beetle.", 1.8),
"Warden with ringing stones": ("An elf man in leaf-green leather behind a wooden frame of hanging stone bars, two hammers raised high to ring the alarm.", "He stands behind the stone bars with empty hands, both hammers on the ground.", None),
"Green basilisk": ("A big green lizard with a red rooster's comb, a yellow beam shooting from its eyes. A little bush in the beam is turning to grey stone.", "The green lizard lies curled up with a thick cloth over its eyes, fast asleep.", 1.1),
"Stone thorn hedge": ("A high, thick thorn hedge turned to grey stone, all spikes, between two stone tree stumps.", "The stone hedge has a wide gap in its middle, with a few stone thorns on the ground.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Stone wolfkin warrior": ('A wolfkin man in armour, turned all over to grey stone, crouching behind his shield. Only his curious eyes look over its edge.', 'He stands there alive and laughing in a cloud of grey dust, his shield on his back.', None),
 "Blindfolded warden": ('An elf man in leaf-green leather, standing guard with a spear beside a stone block. A cloth is tied over his own eyes.', 'He sits against the stone block, the cloth still over his eyes. His wrists are in irons, one ankle chained to the block.', None),
}
