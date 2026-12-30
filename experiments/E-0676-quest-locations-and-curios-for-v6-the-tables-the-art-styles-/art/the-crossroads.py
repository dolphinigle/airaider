# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Hill of broken wheels": "A hill of broken wooden wagon wheels, higher than a house, beside a dusty road that runs on to the flat horizon. Snapped axles, dry thistles and a tipped-over cart.",
"Golden corn patch": "A dead brown plain with one fenced square of golden corn in it, growing as high as a house. Crooked fence posts, dry cracks and a broken plough.",
"Bridge over a dry river": "A big old stone bridge over a river that has dried up, stranded rowing boats on the cracked mud under its arches. Fish bones, dead reeds and a rusty anchor.",
"Lonely inn": "A tall crooked wooden inn alone on a dry plain, with red light in all its windows and a sign with a smiling devil. A hitching post, barrels and a dead tree.",
"Dusty inn yard": "A square inn yard with a dry stone well, empty stables and wagons without owners, thick with cobwebs. Broken harness, hay forks and a crooked wooden gallery.",
"Inn taproom": ("A low brown wooden taproom with an inkpot and a pen on every table, and signed papers pinned all over the beams. Beer barrels, stools and a stone hearth.", "the embers in the hearth"),
"Inn attic of boots": ("A long attic under a sloping plank roof, with twelve neatly made beds and an empty pair of boots before each one. Travel bags, cobwebs and coat hooks.", "a candle beside every bed"),
"Graveyard of hats": "A small graveyard with leaning wooden crosses and a hat on every cross, from straw hats to golden crowns. A crooked fence, thistles and a dead bush.",
"Boarded-up chapel": "A little white wooden chapel with planks nailed over its door and windows, and a rusty bell in its crooked tower. Peeling paint, dry weeds and worn wooden steps.",
"Hangman's cottage": ("A cosy little cottage with flowered curtains, coils of rope on every shelf and a knitted cover over an axe. An armchair, a teapot and a black hood on a hook.", "the fire in a small stove"),
"Gallows hill": "A bare hill under a colossal dead tree, with old ropes swinging from every one of its hundred branches. Twisted roots, thorns and broken wooden ladders.",
"Old crossroads": "Four dusty roads meeting on a bare plain at a wooden signpost as high as a tower, black candles burning in a ring around it. Melted wax, old wheel ruts and milestones.",
}
C = {
"Devil in a contract": ("A glowing contract on a writing desk, a big red devil with horns and a sword already climbing out of the paper, free down to his waist.", "The contract lies on the writing desk, torn in two halves and grey, and the devil is gone.", 1.9),
"Knight without trousers": ("A knight sitting on a milestone, in shining armour above and striped underpants below, blushing and waving for help.", "He stands there proudly in his armour and a checked kilt, one hand on his hip.", None),
"Soul salesman": ("A smiling man in a loud checked suit beside a huge open trunk full of glowing contracts, holding one out with a golden pen.", "He is strapped into the upright trunk like a coat, with only his sour face and his roped hands sticking out.", None),
"Purse on a small gallows": ("A person-high wooden gallows with a fat purse dangling from its rope as bait, gold coins peeping out of it.", "The rope hangs from the small wooden gallows, and nothing hangs on it any more.", 1.0),
"Cart with three wheels": ("A broken wooden cart with three wheels, its fourth corner resting on a small locked box, a new wheel lying in its bed.", "The wooden cart stands straight on four wheels, and the box under it is gone.", 1.0),
"Hoofprint full of crystals": ("A grey boulder with the deep print of a devil's hoof in it, full of glittering fire-red crystals.", "The grey boulder has only a deep, dark, empty hoofprint in it.", .9),
"Corn store on stilts": ("A little wooden corn store on stilts, filled to its roof with fat yellow cobs of corn.", "The little store on its stilts is empty, a few loose yellow kernels lying under it.", 1.7),
"Devil's golden fiddle": ("A golden fiddle on a wooden stand, playing all by itself, its golden bow dancing over the strings.", "Only the empty wooden stand is left, with one golden string curled over it.", 1.5),
"Swing seat with quilts": ("A wide wooden swing seat in its own frame, full of patchwork quilts, with a jug of cold lemonade at its feet.", "The quilts lie rumpled over the wooden swing seat, and the jug at its feet is empty.", 1.4),
"Devil caught by his tail": ("A red-skinned devil guard with horns and black armour, his long tail caught under the wheel of a heavy broken cart. He pulls in vain, his axe out of reach.", "He is roped to the cartwheel from his horns to his hooves and sulks, his axe in two pieces on the ground.", None),
"Wild wind wheel": ("A rusty iron wind wheel on a low tower, spinning wildly, its blades as sharp as axes breaking loose and flying off.", "The rusty wind wheel stands still on its tower, with half of its blades missing.", 2.0),
"Rattlesnake in a boot": ("A big rattlesnake darting out of an old leather boot with its fangs bared and its rattle raised.", "The old leather boot is laced up to the top, and only the tip of a rattle sticks out.", .6),
"Scarecrows arm in arm": ("Five straw scarecrows in black hats, standing arm in arm in a tight row, their eyes glowing red.", "Three heaps of straw and three black hats lie in a wide gap between the last two scarecrows.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Knight without trousers": ('A human woman, a fit knight with a blonde braid, sitting on a milestone, in shining armour above and striped knee-length bloomers below, blushing and waving for help.', 'A human woman, a fit knight with a blonde braid, stands proudly in shining armour and a checked kilt, one hand on her hip.', None),
 "Soul salesman": ('A smiling human woman with a neat black bob, in a loud checked jacket and skirt, beside a huge open trunk full of glowing contracts, holding one out with a golden pen.', 'A human woman with a neat black bob is strapped into a huge upright trunk like a coat, with only her sour face and her roped hands sticking out.', None),
}
