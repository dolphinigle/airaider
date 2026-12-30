# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Painted tree trail": "A forest trail between tall straight trees, each trunk painted with a red and white face. Ferns, feathers on cords and woven grass wreaths.",
"Canoe creek": "A clear forest creek with a row of upturned birch bark canoes on its far bank. Paddles, fish baskets, smooth stones and overhanging maples.",
"Sugar maple grove": "A grove of fiery red maple trees, a bark bucket on every trunk, and a small hut with boiling kettles. Sledges, stacked firewood and wooden ladles.",
"Field of hide frames": "A forest clearing full of deer and bear hides, stretched in wooden frames as high as doors. Bone scrapers, tubs and smoking racks.",
"Street of longhouses": "Two rows of long bark houses with round roofs and painted door posts, smoke rising from each. Drying corn, wooden racks and tall forest trees.",
"Canoe builder's shelter": "An open shelter with the wooden ribs of a half-built canoe and big rolls of white birch bark. Pots of tar, carved paddles and bundles of roots.",
"Corn house": ("A tall house of wooden slats, its walls stacked with red, yellow and blue corn. Clay jars, grinding stones and hanging braids of cobs.", "the sun shining in in stripes"),
"Inside a longhouse": ("A long dim bark hall with sleeping platforms full of furs on both sides. Hanging corn braids, snowshoes, painted baskets and clay pots.", "a row of small fires"),
"Healer's herb hut": ("A small round hut with so many bundles of herbs hanging in it that its roof cannot be seen. Clay pots, a grinding stone and bark boxes.", "a small clay hearth"),
"Council elm": "An enormous old elm, a half circle of carved log seats under its branches. Painted hides and bead belts hanging from them, and a cold ring of stones.",
"Great dancing ground": "A wide round dancing ground with a tall painted pole, between posts with big wooden masks. Hide drums, feather banners and bark longhouses behind.",
"Chief's longhouse": ("A huge bark hall with house posts carved as bears and ravens. A high carved chair, bear furs, painted shields and antlers.", "a great fire under the smoke hole"),
}
C = {
"Salmon with gold scales": ("A big wooden salmon on a painted post, gold coins nailed all over it for scales.", "The wooden salmon on its post is bare, full of little nail holes.", 1.5),
"Corn doll with box": ("A doll of plaited corn leaves as big as a person, both arms plaited tightly around a small box.", "The big corn leaf doll stands there with its arms wide open and empty.", 1.1),
"Sneezing warrior": ("A catfolk man in war paint and a huge feather headdress on a log, with a red nose and streaming eyes, sneezing into a cloth.", "He sits on the log and breathes in deeply with a smile, the feather headdress on the ground.", None),
"Greedy woman chief": ("A strong dragonkin woman in a chief's bear fur cloak, sitting on a carved wooden chair and gnawing at a whole roast goose.", "She sits there outraged, her arms and legs roped to the carved chair, her fur cloak over one eye.", None),
"Lump of red copper": ("A rough lump of pure, shining red copper as big as a cow, green at its edges.", "Only a flat green stump of the copper is left.", 1.1),
"Rack of coloured corn": ("A tall wooden rack hung with thick braids of red, yellow and blue corn.", "The tall wooden rack is bare, a few dry corn leaves below it.", 1.5),
"Raccoon washing a necklace": ("A fat raccoon washing a silver necklace with blue stones in a wooden bowl of water.", "The fat raccoon washes a red apple in the wooden bowl, very carefully.", .7),
"Corn cakes with syrup": ("A high stack of golden corn cakes on a tree stump, maple syrup running down it.", "Only crumbs and a few golden drops of syrup are left on the tree stump.", 1.0),
"Syrup over war axes": ("A big barrel leaking thick golden maple syrup over a heap of painted war axes, which already stick together.", "The barrel is empty. The axes are stuck fast in one big lump of hard, golden sugar.", 1.1),
"Masked club dancers": ("Three men in grinning wooden masks and body paint, dancing wildly and swinging heavy clubs.", "The three men sit there in surprise, their masks and clubs on the ground before them.", None),
"Dancer on a drum": ("A woman in war paint stamping hard on a drum as wide as a table, waving both arms and shouting.", "She sits on the edge of the silent drum, smiling and rubbing her feet.", 1.6),
"Moose in the washing": ("An angry moose charging with its head low, a torn washing line and three shirts tangled in its huge antlers.", "The moose stands there calmly with bare antlers, the shirts in a heap before its feet.", 1.5),
"Hill of pumpkins": ("A hill of fat orange pumpkins, heaped up higher than a person.", "The pumpkins lie in two heaps, with a clear way between them.", 1.5),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Sneezing warrior": ('A tall, muscular catfolk woman in her fifties with long grey-streaked hair and a weathered, wrinkled face with war paint, in a long hide coat and a huge feather headdress, sitting on a log with a red nose, sneezing into a big cloth.', 'The tall, muscular catfolk woman in her fifties with long grey-streaked hair, war paint and a long hide coat sits on the log and breathes in deeply with a smile, the feather headdress on the ground.', None),
 "Greedy woman chief": ("A strong dragonkin man in a chief's bear fur cloak and hide trousers, sitting on a carved wooden chair and gnawing at a whole roast goose.", 'The strong dragonkin man in hide trousers sits there outraged, his arms and legs roped to the carved chair, his bear fur cloak over one eye.', None),
}
