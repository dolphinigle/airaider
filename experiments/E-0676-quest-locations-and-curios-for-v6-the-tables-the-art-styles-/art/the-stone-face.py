# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Road of stone heads": "A desert road between two rows of unfinished heads of yellow stone, as high as houses, all with the same proud face. Rubble, chisel marks and dry thorn bushes.",
"Stepped quarry": "A huge pit cut into yellow rock like giant stairs, with ramps, ropes and wooden lifts. Cut blocks on sledges, ladders and cranes.",
"Thralls' hat wall": "A long wall of mud bricks with hundreds of wooden pegs, the same grey sun hat and tin cup hanging on every one. Water jars and wooden benches.",
"Yard of sawn blocks": "A yard of half-cut blocks of yellow stone as high as houses, long saws still stuck in them. Sun sails on poles, wooden rollers and heaps of stone chips.",
"Field of failed noses": "A dusty field where giant stone noses, lips and ears lie about, every one of them a little crooked or cracked. Dry grass and broken sledges.",
"Cliff scaffolds": "Wooden scaffolds with ladders and pulleys, climbing up a sheer yellow cliff to a giant carved stone chin far above. Hanging baskets, ropes and canvas sun sails.",
"Overseers' terrace": "A shady rock terrace with purple awnings, silk cushions and big feather fans, looking out over a huge yellow quarry. Low tables, fruit bowls and water jugs.",
"Tool cave": ("A square cave cut into yellow rock, with long racks of pickaxes, coils of rope and shelves of clay lamps. Baskets, wheelbarrows and stacked iron wedges.", "a few burning clay lamps"),
"Rock cistern": ("A deep, cool hall cut out of the rock, with rows of square stone pillars standing in still green water. Buckets on ropes and wet stone steps.", "torches on the square pillars"),
"Sculptor's workshop": ("A white, dusty workshop full of plaster heads, from tiny ones up to giants, all with the same proud face. Plaster buckets, chisels and wooden stands.", "white lamps over the workbenches"),
"Stone mouth hall": "A hall hollowed out behind the open lips of a giant stone face, with stone teeth like a row of white columns. A vaulted roof of yellow rock and purple hangings.",
"Giant stone face": "A yellow desert cliff carved into one enormous proud face, higher than a castle, with threads of light coming out of its eyes. Purple banners, broad stone steps and heaps of rubble.",
}
C = {
"Stone eye with gold": ("A giant eyeball of pale stone, its round iris a thick plate of pure gold.", "The giant stone eyeball has only a round, empty hole where its golden iris was.", .85),
"Nose with a box": ("A giant stone nose standing on the ground, with a small iron box stuck high up in one nostril.", "The giant stone nose stands there with two empty nostrils.", 1.2),
"Spellbound stone carver": ("A tired dragonkin man, his hands bound to a hammer by glowing purple threads, hammering at a stone stump. He looks up, begging for help.", "He leans on the stone stump, laughing with clear eyes, his hammer over his shoulder and the threads gone.", None),
"Jailer lifting iron balls": ("A bald, grinning jailer in black leather, cracking a whip with one hand. With the other he lifts a big iron ball on a chain like a weight.", "He sits on the ground with a sour face, his wrists in irons and the big iron ball chained to his ankle.", None),
"Saw with diamond teeth": ("A long stonecutter's saw standing in a wooden frame, a clear diamond glittering on every one of its teeth.", "The long saw stands in its wooden frame with bare, blunt teeth.", 1.0),
"Rack of feather dusters": ("A wooden rack full of big, fluffy feather dusters with very long handles.", "The wooden rack is bare except for one grey feather.", 1.5),
"Golden model head": ("A shining golden head of a proud man with a crooked nose, held on a wooden sculptor's stand by an iron strap and a lock.", "The sculptor's stand is empty, the open iron strap hanging from it.", 1.5),
"Melons in cold water": ("A stone trough of cold water with six big watermelons floating in it, one of them cut open, red and juicy.", "Only green rinds float in the stone trough.", .7),
"Spears in wet plaster": ("A wooden tub of wet white plaster with a guards' bundle of spears and whips stuck in it. The plaster has already turned hard around the first ones.", "The tub is one hard white block, only the tips of the spears sticking out of it.", 1.4),
"Stone block on crane": ("A wooden crane with a huge stone block on a long rope, swinging far out with great force.", "The stone block rests on the ground under the wooden crane, and its rope hangs slack.", 2.3),
"Nose polisher": ("A blank-eyed woman in a silver collar and a dusty smock, scrubbing wildly with a rough piece of sandstone. Her other hand reaches out to grab the next nose.", "She sits there and contentedly polishes a big stone nose in her lap.", None),
"Vain architect": ("An annoyed elf man in a purple coat, chiselling an armed guard out of a stone block. The guard's head and spear arm are already alive, the rest is still stone.", "He measures the guard's nose with a folding ruler, his chisel on the ground. The guard is stiff grey stone all over.", None),
"Fallen stone ear": ("A giant carved ear of yellow stone, standing upright on the ground like a wall.", "The giant stone ear has a hole as big as a door right through it, with rubble beside it.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Spellbound stone carver": ('A tired dragonkin woman in a dusty sleeveless top and work trousers, her hands bound to a hammer by glowing purple threads, hammering at a stone stump. She looks up, begging for help.', 'She leans on the stone stump in a dusty sleeveless top and work trousers, laughing with clear eyes, her hammer over her shoulder and the threads gone.', None),
 "Jailer lifting iron balls": ('A strong, grinning woman jailer with a tight blonde plait, in black leather, cracking a whip with one hand. With the other she lifts a big iron ball on a chain like a weight.', 'She sits on the ground with a sour face, her wrists in irons and the big iron ball chained to her ankle.', None),
}
