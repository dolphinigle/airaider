# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"White tree road": "A wide straight path between two rows of tall white trees, their silver leaves meeting high above it like a roof. White roots, silver ferns and low marble posts.",
"Kneeling angels' clearing": "A round clearing in a forest of white trees, ringed by kneeling marble angels, all of them hiding their faces in their hands. Ivy on their wings and white flowers.",
"Silver brook": "A shallow clear brook over white pebbles, the long silver branches of willows hanging down into it. Mossy stones, white irises and floating silver leaves.",
"Leaf sweepers' hut": "A small white wooden hut among white trees, with a row of rakes and brooms, and baskets of silver leaves as high as its roof. A wheelbarrow and a bench.",
"Hollow of broken angels": "A hollow of soft white moss where huge broken marble angels lie half sunk in the ground, a head here and a wing there. Silver ferns and pale mushrooms.",
"Grove of swings": "Tall white trees with a long row of white wooden swings hanging from their branches on golden ropes. Silver leaves, white flowers and a marble bench.",
"Mirror pond": "A round pond as smooth as a mirror, the white trees around it standing upside down in the water. White water lilies, reeds and silver leaves.",
"Owl hole trees": "Thick old white trees with dozens of round owl holes in their trunks. Drifts of white feathers, gnarled roots and silver leaves.",
"Chapel of living trees": "A small open chapel whose pillars and pointed arches have grown from living white trees, with a roof of silver leaves. A mossy marble altar and wooden benches.",
"White root cliff": "A grey cliff with the white roots of the trees above running down it like a frozen waterfall. Silver moss, fallen rocks and small dark hollows.",
"Great marble angel": "A wide glade with a marble angel as high as a castle, its spread wings reaching over the treetops. White trees, silver grass and birds' nests in the folds of its robe.",
"Oldest silver tree": "One colossal tree of shining silver, its trunk as wide as a castle, marble angels standing in rows between its roots. Low silver branches and drifts of fallen leaves.",
}
C = {
"Gold in silver leaves": ("A chest-high raked heap of silver leaves, gold coins shining everywhere between them.", "Only a low, loose heap of silver leaves is left, without a single coin.", .8),
"Angel with a box": ("A marble statue of an angel, standing proudly with one foot on a small treasure box with a big iron lock.", "The marble angel stands there with its foot in the air, and the box is gone.", 1.3),
"Dragonkin behind a tree": ("A huge dragonkin man with an axe, hiding in fear behind a far too thin white tree and waving for help.", "He stands beside the thin white tree with a big toothy grin and the axe over his shoulder.", 2.0),
"Leaf thief": ("A sly wolfkin woman in dark leather, stuffing shining silver leaves into a fat sack with both hands.", "She sits on the ground with a sour face, her roped hands tied to the neck of her own fat sack.", None),
"Nest of unicorn hair": ("A crooked white branch in a mossy stump, on it a round bird's nest woven from long shining strands of unicorn hair.", "A plain nest of yellow straw sits on the crooked white branch in the mossy stump.", 1.2),
"Rack of white bark": ("A wooden rack stacked with thick rolls of thin white birch bark, as fine as paper.", "The wooden rack is empty, with only a few curls of white bark left on it.", 1.2),
"Silver tree with pearls": ("A little tree of solid silver, as high as a person, with three fat shining pearls hanging on it like fruit.", "The little silver tree has three bare stalks, and the pearls are gone.", 1.0),
"Stone wing shelter": ("A kneeling marble angel, its great wings bent forward like a tent over a soft bed of dry leaves and blankets.", "The marble angel kneels over rumpled blankets, the bed of leaves under its wings pressed flat.", 1.5),
"Blessing statue": ("A marble angel on a low pedestal, holding out both open hands with a soft golden light in them.", "The marble angel stands on its pedestal with a smiling face, and the light is gone from its open hands.", 1.6),
"Burning white bush": ("A white bush in roaring white flames, its leaves unburnt, long tongues of fire shooting out of it.", "The bush stands there white and whole, without a single flame.", 1.4),
"Drumming winged hare": ("A white hare with little wings, beating the alarm on a big golden drum with both hind feet.", "The hare lies flat on the golden drum with its ears down, sleepy and content.", 1.2),
"Angry unicorn": ("An angry snow-white unicorn, stabbing with its long horn, two pierced wooden shields already stuck on it.", "The unicorn stands there calmly with its head high and its eyes half closed, the two pierced shields at its feet.", 1.5),
"Gate of marble wings": ("Two closed marble wings, twice as high as a person, standing upright between two white stones like a gate, a heavy stone bolt across them.", "The two marble wings stand wide open, and the stone bolt lies on the ground.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Dragonkin behind a tree": ('A huge dragonkin woman, strong and fit, in a leather top and trousers, with an axe, hiding in fear behind a far too thin white tree and waving for help.', 'A huge dragonkin woman, strong and fit, in a leather top and trousers, stands beside a thin white tree with a big toothy grin and an axe over her shoulder.', 2.0),
 "Leaf thief": ('A sly wolfkin man in his prime, broad-shouldered, in dark leather, stuffing shining silver leaves into a fat sack with both hands.', 'A broad-shouldered wolfkin man in his prime, in dark leather, sits on the ground with a sour face, his roped hands tied to the neck of his own fat sack of silver leaves.', None),
}
