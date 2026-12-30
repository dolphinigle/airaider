# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Snowy bath road": "A mountain road between high snowdrifts, with marble pillars that carry bowls of purple fire. A white marble dome far above, snowy pines and rocky peaks.",
"Bathhouse front": "The front of a grand white marble bathhouse with golden domes, steam rising from its roof. Long icicles on its columns, broad steps and heaps of snow.",
"Changing hall": ("A long hall of cream marble with hundreds of small niches in its walls, a pair of shoes and a folded coat in each. Marble benches and purple curtains.", "round glass lamps on the walls"),
"Hot spring": "A natural pool of steaming purple water among grey rocks, with marble steps leading down into it. A row of marble benches deep in snow, and snowy pines.",
"Steam room": ("A round room of green tiles with a ring of brass fish heads puffing white steam, and one huge, warm stone table. Tiled benches and copper water bowls.", "dim lamps in the steam"),
"Boiler cellar": ("A dark brick cellar with one copper boiler as big as a house, shaped like a fat teapot. Thick pipes, iron wheels, shovels and heaps of coal.", "the fire under the boiler"),
"Cold pool": ("A round room of blue tiles with a deep pool of icy water, blocks of ice floating in it. Thick frost on the walls, silver rails and icicles.", "pale blue lamps behind the ice"),
"Massage room": ("A quiet room of pink marble with folding screens of purple silk. Shelves of oil bottles, stacks of white towels and potted palms.", "round paper lamps"),
"Perfume store": ("A narrow, very high room of dark wood, its shelves filled up to the ceiling with thousands of little coloured glass bottles. Rolling ladders and brass scales.", "lamps shining through the coloured glass"),
"Towel laundry": ("A big, bright washroom with wooden tubs and long lines of white and purple towels hanging under the roof. Wicker baskets, washboards and heaps of soap suds.", "bright lamps on the roof beams"),
"Great purple bath": ("A vast marble hall with a steaming purple pool as big as a lake, two rows of giant columns and a golden ceiling. Marble dolphins and golden taps.", "golden lamps on the columns"),
"Cloud terrace baths": "An open terrace of white marble with round steaming pools one above the other, high over a sea of clouds and snowy peaks. Little waterfalls, marble railings and golden bowls.",
}
C = {
"Thrall with a coin bowl": ("A blank-eyed elf man in a white tunic and a silver collar, smiling politely behind a small table. On it stands a big bowl of gold coins.", "He sits behind the table with the same polite smile, and the big bowl is empty.", None),
"Bathing snow monkey": ("A white monkey with a red face, sitting in a steaming wooden tub. It holds a small locked box on top of its head with both hands.", "The monkey leans back in its tub with closed eyes and its arms over the edge, and the box is gone.", .9),
"Half-frozen climber": ("A wolfkin woman in climbing clothes with a rope and an ice axe, sitting on a rock. She is white with frost, hugs herself and shivers.", "She sits on the rock rosy and grinning, wrapped in a warm blanket, the ice axe over her shoulder.", None),
"Spy in the curtain": ("A golden stand with a long purple curtain, a sly catfolk man peeping out of its folds with a notebook in his hand.", "He stands before the bare golden stand, rolled up in the purple curtain and tied with golden cord, only his annoyed face looking out.", 1.3),
"Purple salt chimney": ("A steaming chimney of rock, covered all over with shining purple salt crystals.", "Only a bare grey stump of rock is left, without crystals or steam.", 1.0),
"Perfume cart": ("A small golden cart with two shelves of perfume bottles in every colour, each with a silk bow around its neck.", "The two shelves of the golden cart are empty, with one silk bow left on them.", 1.1),
"Golden swan tap": ("A marble washbasin on a pillar, with a heavy tap of pure gold shaped like a swan with ruby eyes.", "The marble basin has only a hole with a rag stuffed in it where the golden swan was.", 1.3),
"Massage bench": ("A marble bench with a rolled white towel, a row of smooth, steaming stones and a few bottles of golden oil.", "The towel on the marble bench is crumpled, the oil bottles are empty, and the stones lie in a cold heap.", .8),
"Nymph with golden water": ("A marble water nymph in a long robe, pouring shining golden water from her jug over a sword at her feet. Its blade glows like the sun.", "The marble nymph's jug is empty, and the sword at her feet is plain, dull steel.", 1.5),
"Sliding bathtubs": ("Three marble bathtubs full of hot, steaming water, sliding wildly along and crashing into each other, the water splashing high.", "The three marble bathtubs lie upside down and still, with puddles of water all around them.", .9),
"Whipping towels": ("A tall wooden towel stand, its wet white towels alive with purple threads of light and cracking out like whips.", "The white towels hang limp and neat on the wooden stand, without any threads of light.", 1.6),
"Enchantress with perfume": ("A red-haired woman in purple velvet, spraying purple perfume from a glass bottle over two sleepy bath servants in white. Their eyes already glow purple, and they lift their spears.", "She sits there with bulging cheeks and a box of toffee in her lap, the bottle closed beside her. The two servants sleep.", None),
"Bronze wheel door": ("A heavy, round-topped bronze door in a marble frame, locked with three big iron wheels like a boiler.", "The bronze door stands wide open in its marble frame.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Half-frozen climber": ('A wolfkin man, young and athletic, in climbing clothes with a rope and an ice axe, sitting on a rock. He is white with frost, hugs himself and shivers.', 'He sits on the rock rosy and grinning, wrapped in a warm blanket, the ice axe over his shoulder.', None),
 "Spy in the curtain": ('A golden stand with a long purple curtain, a sly catfolk woman peeping out of its folds with a notebook in her hand.', 'She stands before the bare golden stand, rolled up in the purple curtain and tied with golden cord, only her annoyed face looking out.', 1.3),
}
