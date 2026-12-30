# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"First prayer flags": "A mountain path climbing in zigzags up a bare rocky slope, a long line of coloured prayer flags above it. Small heaps of stones and thorny bushes.",
"Stone yak pens": "A steep green mountain meadow with round pens of piled-up stones, and small haystacks tied down with nets. Water troughs, tufts of wool and snowy peaks beyond.",
"Tea house terrace": "A small tea house of dark wood on the edge of a cliff, with red paper lanterns and a valley of clouds below. Low tables, cushions and copper kettles.",
"Wall of prayer wheels": "A long white wall with a row of copper prayer wheels as tall as people, under a narrow painted roof. Butter lamps, white scarves and carved beams.",
"Planks on the cliff": "A sheer grey cliff with a walkway of planks fixed to it, winding from corner to corner high above the clouds. Rusty chains, iron pegs and small crooked pines.",
"Hermit's cave": ("A small dry cave made into a home, with a straw bed, a shelf of old books and a round window in the rock. Clay pots, a patched blanket and dried herbs.", "a butter lamp on the shelf"),
"Flag makers' hut": ("A low wooden hut full of bright cloth in five colours, with a long sewing bench and half-finished flags hanging from the beams. Dye pots, spools and big scissors.", "oil lamps on the sewing bench"),
"Windy flag pass": "A gap between two sharp rock needles, hundreds of torn prayer flags strung across it from one to the other. Loose stones, frayed ropes and snowy peaks far below.",
"Painted prayer cave": ("A wide low cave whose walls are painted all over with blue mountains, golden clouds and many-armed gods. Bronze bowls, prayer cushions and small golden statues.", "rows of butter lamps"),
"Snowy lantern stairs": "A steep white stairway cut into a snow slope, small stone lanterns glowing beside its steps. Snowdrifts, dark rocks and a rope railing with icicles.",
"Great flag mast": "A round stone terrace with a wooden mast as high as a tower, ropes of coloured prayer flags running down from its top on all sides. White stone cairns and incense burners.",
"Shrine on the peak": "A small red and gold shrine on the very top of a rocky mountain, its curved roof almost hidden under hundreds of prayer flags. Bronze bells and snowy peaks all around.",
}
C = {
"Lonely hermit": ("A fit, grey-haired woman in a hermit's patched robe, sitting at a small board game, waving and pointing hopefully at the empty cushion across from her.", "She stands there laughing, a travel bag over her shoulder and the board game under her arm.", None),
"False pilgrim": ("A sly man in a pilgrim's cloak, kneeling at a life-size wooden donkey and picking the silver bells off its harness.", "He sits backwards on the wooden donkey with a sour face, his hands roped to its tail.", 1.3),
"Rattling prayer wheel": ("A copper prayer wheel as tall as a person on a wooden stand, gold coins shining through the slits in its side.", "The copper prayer wheel stands on its stand, dark and empty behind its slits.", 1.3),
"Kite with a box": ("A big red paper kite caught in a bare thorn tree, a small box tied to its long tail.", "The red kite hangs in the bare thorn tree with only a short torn tail.", 2.0),
"Skull with crystal horns": ("The skull of a giant yak on a heap of stones, with two long curved horns of clear blue crystal.", "The skull lies on its heap of stones with only two short blue stumps on its head.", 1.3),
"Frame of tea cakes": ("A wooden carrying frame as tall as a person, packed with round cakes of dried tea in red paper.", "The wooden carrying frame is empty except for a scrap of red paper.", 1.0),
"Monk of golden light": ("The see-through ghost of an old man in a monk's robe, made of golden light, sitting cross-legged and holding up a string of green jade beads.", "He sits there smiling, his empty hands folded in his lap.", None),
"Warm tea table": ("A low table with a steaming teapot and cups, a thick quilt hanging down all around it and hot coals glowing underneath.", "The cups on the low table are empty, the quilt is thrown back, and the coals underneath are grey.", .6),
"Snow lion in ropes": ("A white snow lion with a blue mane, tied to a post with prayer flag ropes, a snarling spirit wolf of ice pinned flat under its paw.", "The snow lion stands free and proud, torn ropes around its neck, splinters of ice under its paw.", 1.3),
"Frozen prayer flags": ("A wooden frame full of prayer flags frozen as hard as iron, lashing about like knives, sharp bits of ice flying off them.", "The prayer flags hang down soft and wet in their wooden frame, dripping.", 1.9),
"Snow eagle": ("A great white eagle of snow and light on a rock, its wings spread and its beak wide open, screaming an alarm.", "The white eagle sits on the rock with folded wings and closed eyes.", 1.7),
"Shivering yeti": ("A furious white yeti with a bald, shorn belly, blue with cold, stamping and throwing big lumps of ice.", "The yeti sits there with a blissful smile, wrapped up to the chin in a blanket of coloured flags.", 1.7),
"Knot of flag ropes": ("Hundreds of torn prayer flags and ropes, tangled into one thick wall between two tall poles.", "The two tall poles stand there with a few flags hanging from them, and the way between them is open.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Lonely hermit": ("A fit, broad-shouldered man with a long dark beard, in a hermit's patched robe, sitting at a small board game, waving and pointing hopefully at the empty cushion across from him.", 'The broad-shouldered man with the long dark beard stands there laughing in his patched robe, a travel bag over his shoulder and the board game under his arm.', None),
 "False pilgrim": ("A sly, beautiful woman with a long black braid, in a pilgrim's cloak, kneeling at a life-size wooden donkey and picking the silver bells off its harness.", "The woman with the long black braid sits backwards on the life-size wooden donkey in her pilgrim's cloak, her face sour, both her wrists tied with thick rope to the donkey's wooden tail in front of her.", 1.3),
}
