# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"High yellow dunes": "High yellow sand dunes with smooth pieces of green glass shining between them. Dry bushes, a bleached skull and wind ripples.",
"Green glass waves": "Huge waves of smooth green glass, standing still like a frozen stormy sea. Curled glass crests, trapped bubbles and drifts of yellow sand.",
"Glass needles": "A forest of thin, sharp green glass needles, as high as towers, standing close together. Broken tips and splinters in yellow sand.",
"Caravan in the glass": "A low hill of clear glass with a whole caravan locked inside it, wagons, barrels and all. Cracks, air bubbles and one wagon wheel sticking out.",
"Glassblowers' camp": "A camp of patched tents and round clay ovens, with long blowing pipes and sacks of white sand between them. Shelves of coloured bottles and heaps of splinters.",
"Green glass cave": ("A cave under a great curl of smooth green glass, with a glowing green roof. Hanging glass drops, trapped bubbles and mounds of sand.", "light falling green through the glass roof"),
"Deep glass crack": "A deep crack through a desert, its walls striped with green glass and yellow sand. Jagged glass edges and an old rope ladder.",
"Mirror cliff": "A high cliff of black glass, so smooth that the whole yellow desert is mirrored in it. Fallen black glass blocks and a few dry thorn bushes.",
"Sunken pillars": "The tops of old carved stone pillars and a stone lion's head, sticking out of a plain of green glass. Broken arches and drifts of sand.",
"Palm pond": "A small blue pond with a few palms, drops of green glass running down one side of their trunks. Reeds, clay jars and glass splinters.",
"Glowing crater": "A huge round crater with rings of black glass, its middle still glowing red. Sharp glass edges, thin smoke and melted drips.",
"Dragon's glass nest": "A ring of giant green glass spikes, all curved inwards like the petals of a flower, around a smooth hollow. Shed red scales and old bones.",
}
C = {
"Coins in glass": ("A round lump of clear green glass with hundreds of gold coins locked inside it.", "Only a heap of broken green glass is left, without a single coin.", .7),
"Vulture on a box": ("A big, grumpy vulture on a flat rock, sitting on a small iron box as if it were a cushion.", "The vulture sits on the bare rock with its eyes half closed. The box is gone.", .95),
"Thirsty traveller": ("An elf woman in white desert clothes, sitting on her pack with dry lips and drooping shoulders, an empty water bag in her lap.", "She sits up straight on her pack, laughing, and holds up a full, dripping water bag.", None),
"Thief in a sand heap": ("A catfolk man in dark clothes, standing up to his waist in a heap of sand and burying a sack of stolen silver cups.", "Only his sour face and his roped hands look out of the heap of sand.", .9),
"Silver mirror shards": ("A tall slab of silver mirror glass standing in a mound of sand, cracked into long pieces that sparkle like diamonds.", "Only a low, jagged edge of the silver slab is left in the mound of sand.", 1.3),
"Shelf of glassware": ("A wooden shelf on four feet, full of shining red, blue and green glass bottles, bowls and lamps.", "The shelf is empty except for one cracked green bowl.", 1.2),
"Diamond hourglass": ("A big golden hourglass with small sparkling diamonds running through it instead of sand.", "Both halves of the golden hourglass are empty, with a small hole in the lower one.", 1.0),
"Glass bathtub": ("A bathtub of thick green glass, full of cool, clear water in which pink water lilies float.", "The glass bathtub is empty except for a few pink petals.", .65),
"Drake in a bottle": ("An angry yellow drake, a small dragon squeezed into a giant glass bottle lying on its side, its teeth bared behind the glass. A cork as big as a barrel lies beside it.", "The big cork sits tight in the neck of the bottle, and the drake sulks behind the glass.", 1.3),
"Swelling glass bubble": ("A huge glowing orange bubble of hot glass on a long blowpipe between two iron forks. It bursts open, and hot splinters spray out of it.", "Only a small, cold lump of green glass sits on the end of the pipe between the two iron forks.", 1.7),
"Scout with a mirror": ("A dragonkin man in a sand-coloured cloak, holding up a round mirror that flashes a bright beam of sunlight up into the air.", "He stands there puzzled with empty hands, the mirror lying face down at his feet.", None),
"Glass tumbleweed": ("A round tumbleweed of long, sharp green glass thorns, rolling along with splinters flying from it.", "The tumbleweed lies still, tied up tightly in a thick cloth.", 1.0),
"Row of glass spikes": ("A row of tall, sharp green glass spikes, standing as close together as a fence.", "The row of glass spikes has a wide gap in it, with short broken stumps and splinters on the ground.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Thirsty traveller": ('An elf man with long copper-red hair, in white desert clothes, sitting on his pack with dry lips and drooping shoulders, an empty water bag in his lap.', 'An elf man with long copper-red hair, in white desert clothes, sits up straight on his pack, laughing, and holds up a full, dripping water bag.', None),
 "Thief in a sand heap": ('A catfolk woman in dark clothes, standing up to her waist in a heap of sand and burying a sack of stolen silver cups.', 'A catfolk woman buried in a heap of sand, only her sour face and her roped hands looking out of it.', 0.9),
}
