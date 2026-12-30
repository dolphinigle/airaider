# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Stairs to the dark sea": ("Broad natural steps of grey rock leading down through a cave mouth to an endless black sea. Hanging stone teeth, boulders and an old rope railing.", "pale blue glowing mushrooms on the rock"),
"Black sand shore": ("A long curved beach of black sand on a still, dark sea, which reaches away under a cave roof until it is lost. Pale driftwood, white shells and black rocks.", "faint blue glowing foam along the water"),
"Glowing fish bay": ("A small round cave bay full of glowing blue and green fish, their light moving in waves over the low rock roof. Smooth boulders and dark seaweed.", "the glowing blue and green fish"),
"Forest of sea pillars": ("Dozens of stone pillars as thick as towers, rising out of shallow black water up to a cave roof, blue mussels around their feet. Low stone arches and dripping rock.", "green glowing moss on the pillars"),
"Lantern landing": ("An old stone landing stage on a dark underground sea, with tall posts full of hanging lanterns and a row of flat black boats. Mooring rings, oars and stone steps.", "the many hanging lanterns"),
"Cave fishers' huts": ("A row of small round huts of black stone, roofed with giant fish skins, round a tiny harbour in a cave. Drying fish, nets and little boats.", "a warm glow in every hut door"),
"Net wall": ("A high wall of black cave rock hung with brown fishing nets from top to bottom, hundreds of glass floats glowing in them. Ladders, baskets and wooden pegs.", "the glowing glass floats"),
"Stone shell gallery": ("A long low cave passage whose walls are full of ancient sea shells and fish bones turned to stone, some as big as wagon wheels. Layers of pale rock and fallen slabs.", "clay lamps on small rock ledges"),
"Ship under dripstone": ("An ancient wooden ship high and dry on the rocks of a cave, white dripstone grown over its deck and masts like candle wax. Rotten ropes, spilled jars and stone teeth.", "white glowing crystals in the dripstone"),
"Island of daylight": ("A small green island with one tree in the middle of a black underground sea, lit by a single shaft of daylight from far above. Grass, ferns and white flowers.", "a single shaft of daylight"),
"Pillar palace": ("A gigantic stone pillar in a cave, carved into a palace, with hundreds of lit windows from the black water up to the roof. Balconies, winding stairs and carved fish.", "hundreds of lit palace windows"),
"Black oyster hall": ("A wide hall of polished black stone, lit by blue glowing jars, with a throne in the open shell of a giant black oyster. Black pearls, smooth pillars and still pools.", "the blue glowing jars"),
}
C = {
"Dripstone full of coins": ("A fat white dripstone as high as a person, grown over hundreds of old gold coins, which sparkle through its skin.", "The white dripstone is full of little round holes, without a single coin.", 1.1),
"Penguin on a box": ("A big snow-white penguin sitting on a small locked box and looking very proud of its find.", "The penguin sits very contentedly on a smooth, round white stone.", .8),
"Castaway with returned letters": ("An elf woman in rags with wild hair, sitting sadly in a big heap of glass bottles, each with a rolled letter in it.", "She stands laughing beside the heap of bottles with a packed bundle on her back.", None),
"Lying cave guide": ("A smiling woman with a lantern, hiding a club behind her back, a heap of stolen hats, boots and purses behind her.", "She stands there with roped hands and a sour face, her own lantern hanging around her neck.", None),
"Basin of cave pearls": ("A natural stone basin on a thick foot, full of clear water and round, shining white pearls.", "The stone basin on its thick foot holds only clear water.", .9),
"Fish-skin raincoats": ("A wooden stand with four shining raincoats of silver fish skin and tall boots to match.", "The wooden stand is bare.", 1.3),
"Bronze lantern fish": ("A bronze statue of an ugly deep-sea fish on a stone block, with a long feeler on its forehead. A bright diamond is the lamp at its tip.", "The bronze fish on its stone block stares up at the empty end of its feeler.", 1.4),
"Hot sand bath": ("A long wooden box full of steaming hot black sand, with folded white towels and two wooden headrests.", "The black sand in the long box is full of the hollows of bodies, and the towels lie in a heap.", .5),
"Guard under a mushroom": ("A merfolk man in guard's armour, nodding off on his feet under a giant glowing blue mushroom, which sprinkles sparkling blue dust on him.", "He lies flat on his back and snores, covered with blue dust, under the mushroom, which has stopped glowing.", 1.6),
"Row of snapping clams": ("Five giant clams in a row, their sharp shells snapping open and shut.", "All five giant shells stand wide open, a thick piece of driftwood jammed in each.", .6),
"Merwoman calling a kraken": ("A merfolk woman with green hair on a rock, waving a glowing blue jar high above her head. The first huge tentacles of a kraken already rise behind her.", "She sits on her rock and shrugs, the dark jar in her lap. The tentacles are gone.", 1.9),
"Fisher with a net": ("A proud merfolk man on a rock, throwing a wide fishing net with stone weights, which flies open in the air.", "He stands on his rock laughing and holds up a net full of shining fish.", 1.7),
"Ferryman who wants a shell": ("A broad merfolk man on his flat black boat, which lies there like a barrier. He holds out one open hand and points at the gap in his shell necklace.", "He wears a full necklace with a new white shell, his boat turned lengthwise, and waves with a smile.", 1.4),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Castaway with returned letters": ('An elf man in a ragged shirt and trousers, with wild blond hair, sitting sadly in a big heap of glass bottles, each with a rolled letter in it.', 'He stands laughing beside the heap of glass bottles in his ragged shirt and trousers, with a packed bundle on his back.', None),
 "Lying cave guide": ('A smiling, handsome man with dark curls and a lantern, hiding a club behind his back, a heap of stolen hats, boots and purses behind him.', 'He stands there with roped hands and a sour face, his own lantern hanging around his neck.', None),
}
