# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Cage wagon road": "A muddy forest road with a long row of wagons along it, each one a big wooden cage on wheels with its door open. Straw, chains and dark firs.",
"Birches with nets": "White birches standing close together, rope nets as big as sails stretched from trunk to trunk. Ferns, wooden pegs and torn scraps of clothes in the nets.",
"Field of pits": "A flat forest clearing with a dozen deep square pits dug in rows. Ladders, spades, heaps of fresh earth and bundles of sharpened stakes between them.",
"Snare thicket": "A dark thicket of bent hazel trees, a loop of rope dangling from every one of them. Brambles, gnarled roots and little wooden trigger sticks.",
"Funnel of fences": "Two long fences of woven branches running through high ferns, closer and closer together, to one small dark opening. Tall firs, and rags tied to the fence.",
"False picnic": "A small forest glade with a laid table, soft cushions and lanterns, a net as big as a house hidden in the branches above. Cakes, fruit, wine and thin ropes in the grass.",
"Tree of caught things": "A huge old beech with bulging rope nets in its crown, full of hats, backpacks, a lute and even a handcart. Dangling ropes and thick roots.",
"Barred cave": ("A wide dry rock cave with five smaller caves in it, each one closed with thick wooden bars. Straw, water bowls, coils of rope and iron hooks.", "a small campfire"),
"Net maker's hut": ("A low round wooden hut hung all over with half-knotted nets, wooden needles and balls of cord. A stool, baskets of hooks and a thatched roof.", "a lantern on the roof pole"),
"Log pen": "A round pen of sharpened logs as high as a house, with an iron ring on every log and one heavy gate. Trampled straw, chains and a feeding trough.",
"Giant pit": "A forest clearing around a pit as big as a house, a wooden crane above it with an iron cage on its rope. Broken branches, winches and heaps of earth.",
"Lodge on wheels": "A timber lodge two floors high, standing on ten giant wagon wheels in the forest, hung with lanterns, chains and empty cages. Carved gables and antlers.",
}
C = {
"Ranger with dug-up traps": ("An elf woman in ranger's green, sitting worn out on the ground, a spade in her lap, beside a man-high heap of rusty iron traps.", "She sits on top of the heap of traps, laughing, her bow over her shoulder and a travel bag on her back.", 1.1),
"Trapper with bird whistles": ("A catfolk man in trapper's leathers with snare ropes on his belt, sitting on a tree stump and blowing one of a row of wooden bird whistles.", "He sits tied to the stump with his own snare ropes, hands and feet, a wooden whistle stuck in his sour mouth.", None),
"Straw traveller": ("A straw figure in a fine cloak and hat, sitting on a log, a fat purse of gold coins in its hand and a thin rope tied to its wrist.", "The straw figure sits on its log with an empty hand and a crooked hat.", None),
"Baited cage": ("A big wooden cage, its heavy door pulled up on a rope, a small locked box inside.", "The heavy door of the wooden cage has fallen shut, and the cage is empty.", 1.6),
"Emerald vine": ("An old tree stump with a thick vine around it, its leaves shining and glittering like cut emeralds.", "The old stump is bare, one small shining leaf at its foot.", 1.0),
"Barrel of bird seed": ("An open wooden barrel heaped with sunflower seeds and yellow corn.", "The open barrel is empty except for a few husks.", .8),
"Hound with a slipper": ("A big spotted hound lying down and chewing on a lady's slipper covered with sparkling diamonds.", "The hound lies there happily chewing on a big bone. The slipper is gone.", .6),
"Kettle of willow tea": ("A black kettle steaming on three poles over a small fire, a bundle of willow bark and tin cups beside it.", "The black kettle hangs empty over cold ashes, and the bark is gone.", 1.1),
"Trappers in their net": ("Three trappers squeezed together in their own big net, hanging from a bent young birch. Their spears lie on the ground below.", "The three trappers hang there with sulky faces, the net knotted twice, and the spears are gone.", 2.1),
"Net trap": ("A rope net full of iron hooks between two bent posts, whipping up and down.", "The two posts stand straight and bare, the net lying loose at the foot of one.", 1.6),
"Bush with boots": ("A leafy bush with two big boots under it, a man's face between its leaves and a signal horn already at his lips.", "The horn lies on the ground, and two hands stick up high out of the leafy bush.", 1.2),
"Pit under leaves": ("A low mound of earth, sharp wooden stakes stabbing up through its cover of leaves and branches.", "The mound is flat, firm earth, the leafy branches lying in a heap on it.", .7),
"Willow fence": ("A high fence of living willow branches with green leaves, woven tightly without a gap between two thick willow trunks.", "The willow fence has a wide gap in it, loose branches on the ground.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Ranger with dug-up traps": ("An elf man in ranger's green, broad-shouldered, with long silver-blond hair, sitting worn out on the ground, a spade in his lap, beside a man-high heap of rusty iron traps.", "An elf man in ranger's green, with long silver-blond hair, sits on top of a heap of rusty iron traps, laughing, his bow over his shoulder and a travel bag on his back.", 1.1),
 "Trapper with bird whistles": ("A catfolk woman in trapper's leathers, athletic, with a short ponytail and snare ropes on her belt, sitting on a tree stump and blowing one of a row of wooden bird whistles.", "A catfolk woman in trapper's leathers, with a short ponytail, sits tied to a tree stump with her own snare ropes, hands and feet, a wooden whistle stuck in her sour mouth.", None),
}
