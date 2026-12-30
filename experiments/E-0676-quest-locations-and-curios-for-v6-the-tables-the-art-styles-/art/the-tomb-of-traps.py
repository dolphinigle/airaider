# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Tomb doorway": "A square stone doorway in a grassy hillside, two stone dogs crouching beside it and its heavy slab pushed aside. Carved door posts, thorn bushes and old stone jars.",
"Corridor of arrows": ("A long, straight corridor of yellow stone with narrow slits in its walls, hundreds of old arrows stuck in the stone. Carved beasts' heads and broken shields.", "torches in iron rings"),
"Boulder passage": ("A round stone tunnel with deep grooves in its walls, a giant stone ball stuck in it further back. Carved ribs of stone, cracks and crushed helmets.", "torches in the deep grooves"),
"Spike pit hall": ("A wide stone hall with a deep pit full of iron spikes, three narrow stone beams crossing it. Carved pillars and stone beasts watching from the walls.", "fires in the stone beasts' mouths"),
"Hall of hanging axes": ("A narrow, very high stone hall with a row of giant axe blades hanging from its roof on iron rods. Deep scratches in the walls and carved beasts' faces.", "torches between the axes"),
"Room with closing walls": ("A small square room of bare grey stone with a wall of iron spikes on each side, held apart only by old wooden beams. Splinters and a bent shield.", "a forgotten robbers' lantern"),
"Falling sand room": ("A tall stone room with sand running from the mouths of four stone lions, high heaps of it against the walls. Half-buried jars and carved pillars.", "torches above the stone lions"),
"Room of sooty mouths": ("A round room whose whole wall is stone faces with wide open mouths, all black with soot. Scorched pillars and heaps of ash.", "small flames in some of the mouths"),
"Unlucky robbers' hall": ("A low stone hall with the skeletons of robbers sitting along its walls, still holding their lamps and sacks. Cobwebs, rusty swords and dented helmets.", "one old lamp still burning"),
"Trap machine room": ("A dark stone room full of great stone wheels, tight ropes and hanging weights as big as barrels. Iron levers, chains and cogs.", "oil lamps on the stone wheels"),
"Hall of crouching beasts": ("A long hall with two rows of crouching stone beasts and a great bronze door at its end. Painted pillars and carved wings along the walls.", "a bowl of fire on every beast's head"),
"Tomb of the winged king": ("A high, round tomb with a golden coffin on steps, under a stone beast whose wings cover the whole roof. Golden jars, black pillars and carved kneeling kings.", "a ring of fire bowls around the coffin"),
}
C = {
"Box with a hand hole": ("A stone box on short legs with a hole just big enough for a hand. Gold coins shine inside, and a sharp blade hangs above the hole in a groove.", "The sharp blade has dropped down over the hole, and the stone box is empty.", 1.2),
"Box between spikes": ("Two standing stone slabs full of iron spikes, facing each other. Between them, on a thin stone post, stands a small locked box.", "The two spiked slabs have clapped together, and the box is gone.", 1.6),
"Woman on a trap plate": ("A catfolk woman standing stiffly on a square stone plate that has sunk under her foot. Both arms spread, sweating, she does not dare to move.", "She stands beside the stone plate and laughs, wiping the sweat off her forehead.", None),
"Trap maker": ("A sly woman with a full tool belt, crouching under a heavy iron cage propped up on a stick. She lays out a gold coin as bait.", "The iron cage has dropped over her, and she sits in it with a sour face, her wrists tied to its bars.", 1.3),
"Trap wheel on rubies": ("A big stone wheel in a low wooden frame, turning on an axle of big, shining red rubies.", "The big stone wheel hangs crooked and still in its frame, without a single ruby.", 1.0),
"Unlucky robbers' packs": ("Five good, bulging backpacks in a neat row on a stone bench, grey with dust.", "The stone bench is bare except for one mouldy loaf.", 1.0),
"Arm with gold bracelets": ("A stone coffin with its lid a little open, a bony arm full of golden bracelets hanging out.", "The bony arm hangs out of the stone coffin without a single bracelet.", .95),
"Kind ghost healer": ("The pale blue, see-through ghost of a priestess, smiling kindly and holding out a bowl of softly glowing ointment.", "The pale blue ghost smiles with folded hands, the empty bowl at her feet.", None),
"Row of stone guards": ("Six stone guards with big axes, asleep on their feet in one long row, leaning close behind each other like dominoes.", "All six stone guards lie on top of each other in a row, broken in pieces.", 1.1),
"Pillar of four faces": ("A square stone pillar with four grinning faces, green poisoned darts flying out of their open mouths.", "All the open mouths of the stone pillar are stuffed full, and no dart comes out.", 1.8),
"Candle under a rope": ("A wooden frame in which a heavy stone hangs by a rope over a big bronze gong. A burning candle has almost burnt the rope through, its last threads snapping.", "The candle is out, and the heavy stone still hangs above the bronze gong.", 1.8),
"Stone reaper": ("A hooded stone reaper on a round turning plate, swinging a huge steel scythe in a wide sweep.", "The stone reaper stands still with an empty wooden handle, the steel blade lying at his feet.", 1.7, "figure"),
"Door with scales": ("A shut stone door in a heavy frame, big bronze scales fixed beside it. A stone heart weighs down one pan, and the other is empty.", "The stone door stands open in its frame, and the two pans of the bronze scales hang level.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman on a trap plate": ('A catfolk man, broad-shouldered, in a rolled-up linen shirt, standing stiffly on a square stone plate that has sunk under his foot. Both arms spread, sweating, he does not dare to move.', 'The broad-shouldered catfolk man in a rolled-up linen shirt stands beside the square stone plate and laughs, wiping the sweat off his forehead.', None),
 "Trap maker": ('A sly, handsome man with black curls and a full tool belt, crouching under a heavy iron cage propped up on a stick. He lays out a gold coin as bait.', 'The iron cage has dropped over a man with black curls, and he sits in it with a sour face, his wrists tied to its bars.', 1.3),
}
