# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Red dune road": "A wagon road between high dunes of dark red sand, marked by tall wooden poles with little golden dragons on top. A half-buried cart, dry bushes and red rocks.",
"Edge of the ruby pit": "The edge of an enormous stepped pit in a red desert, wooden ladders leading down from terrace to terrace, deeper and deeper. Winches, baskets and red flags.",
"Miners' clay huts": "Rows of round clay huts like red beehives, with striped awnings and big water jars. Woven mats, clay ovens and pickaxes leaning at the doors.",
"Walkway wall": "A sheer wall of red rock covered with zigzag wooden walkways, small black tunnel holes and hanging baskets. Ropes, pulleys and ladders.",
"Ruby washing troughs": "A row of long sloping wooden troughs with red gravel in them, under a tall wheel that lifts water in clay pots. Sieves, buckets and little glints of ruby.",
"Ruby cart tunnel": ("A straight tunnel through red rock, with iron rails and a line of carts full of glittering red stones. Wooden props, ruby veins and shovels.", "miners' lanterns on the props"),
"Rope lift shaft": ("A round shaft in red rock going down into the dark, with a wooden lift cage, a big rope wheel and lamps getting smaller far below. Thick ropes and beams.", "lamps down the shaft"),
"Red awning terrace": "A shady terrace high in a red pit wall, with a wide red awning, fat cushions and a low table with silver jugs. Golden dragon poles, rugs and palms in pots.",
"Gem sorting tent": ("A long white canvas tent with wooden tables full of small red heaps of rubies under big round lenses. Brass scales, velvet bags and stools.", "bright lamps over the tables"),
"Old pillar cave": ("A low, wide cave of red rock with thick crooked pillars left standing, a ring of iron lamps around each. Broken carts, old timber and rubble.", "the iron lamps around the pillars"),
"Bottom of the pit": "The deepest floor of a red desert pit, a digging wheel as high as a castle tower standing before the last red wall. Heavy chains, scaffolds and heaps of broken rock.",
"Ruby heart cave": ("A huge round cave whose whole back wall is one mass of giant rubies, glowing like a fire. Dark red pillars, ruby splinters and an old ladder.", "the glowing wall of rubies"),
}
C = {
"Miner with stuck hand": ("A muscular man kneeling at a boulder and pulling with all his might, his arm stuck in a narrow hole, a red gleam inside it.", "He kneels beside the boulder with a relieved laugh, wiggling the fingers of his free hand.", None),
"Ruby thief": ("An orc woman in dusty work clothes, sitting on a crate and hiding rubies in a hollow loaf of bread.", "She sits there like a scarecrow, a pickaxe handle through both her sleeves, her wrists roped to it, the loaf at her feet.", None),
"Ruby buyer": ("A dragonkin man in a gilded coat at a little folding table with stacks of gold coins, looking at a red stone through an eyeglass.", "He gazes lovingly at a lump of red bottle glass through his eyeglass, and his little table is bare.", None),
"Ostrich with a box": ("An ostrich with its head stuck in a heap of red sand, a small locked box between its feet.", "The ostrich still has its head in the heap of sand, and the box between its feet is gone.", 1.2),
"Vein of red iron": ("A black boulder as high as a person, with a jagged vein of iron through it that glows dark red.", "The black boulder is broken in two along an empty groove, and nothing in it glows.", 1.0),
"Barrel of pickled lemons": ("An open wooden barrel full of bright yellow lemons in salt, a wooden scoop hanging on its rim.", "The wooden barrel is empty except for a little cloudy water, the scoop lying beside it.", .9),
"Cluster of rubies": ("A cluster of long clear rubies, as thick as arms, growing out of a round, waist-high red rock.", "The round red rock is bare, with flat broken stumps where the rubies were.", 1.0),
"Water camel": ("A white camel kneeling on the ground, with a big dripping water barrel on each side of its saddle.", "The camel kneels there looking pleased, its two barrels empty and their taps open.", 1.4),
"Mirror blinding a guard": ("A round mirror on a stand, taller than a person, its blinding beam falling on a guard in gilded armour who covers his eyes, his halberd dropped.", "The round mirror stands there tilted and dull, only the guard's halberd lying before it.", 1.3),
"Burst sack of dust": ("A sack as high as a person, torn open down its side, a storm of sharp, glittering red dust blowing out of it.", "The tear in the tall sack is closed from top to bottom, and no more dust comes out.", 1.1),
"Meerkats digging out a guard": ("Three meerkats digging a buried guard out of a heap of red earth. He is free to his waist, glares and swings his sword.", "The meerkats are gone, and the guard sticks in the heap of red earth up to his neck and grumbles.", 1.0),
"Ruby miner with sieve": ("A dusty miner, shaking a sieve as big as a cartwheel so wildly that red gravel flies in all directions.", "He holds up one small ruby and beams, the empty sieve beside him.", None),
"Heap of ore carts": ("A heap of iron mine carts, crashed into each other and tangled up as high as two people.", "The iron mine carts stand in two groups, with a wide gap between them.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Miner with stuck hand": ('A muscular human woman with a dark braid, in a short top and work trousers, kneeling at a boulder and pulling with all her might, her arm stuck in a narrow hole, a red gleam inside it.', 'A muscular human woman with a dark braid, in a short top and work trousers, kneels beside a boulder with a relieved laugh, wiggling the fingers of her free hand.', None),
 "Ruby thief": ('An orc man, brawny, with a black topknot, in dusty long-sleeved work clothes, sitting on a crate and hiding rubies in a hollow loaf of bread.', 'A brawny orc man with a black topknot, in dusty long-sleeved work clothes, sits on a crate like a scarecrow, a pickaxe handle through both his sleeves, his wrists roped to it, a hollow loaf of bread at his feet.', None),
}
