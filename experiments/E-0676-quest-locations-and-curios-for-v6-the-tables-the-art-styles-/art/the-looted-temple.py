# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Littered temple stairs": "The foot of wide white marble stairs up to a great temple of tall columns. Broken chests, torn books and bent candlesticks are strewn over the steps.",
"Bucket-headed guardians": "A marble temple porch with six giant stone guardians in a row, all of them wearing buckets, pots and baskets on their heads. Thick columns, painted tusks and torn garlands.",
"Hall of cooking fires": ("A high marble hall of thick pillars with smoky cooking fires between white statues, hams hanging from the statues' arms. Iron pots, spits and heaps of broken benches.", "the smoky cooking fires"),
"Swing chapel": ("A small round marble chapel under a dome painted with golden stars. Three big swings made of carved church doors hang on bell ropes. Bent candlesticks and beer mugs.", "candles in the bent candlesticks"),
"Trampled temple garden": "A square garden between white marble columns, its hedges torn out, its statues knocked off their stands. Split flower urns, a dry fountain and muddy footprints.",
"Muddy holy pool": "A long marble pool full of brown mud under an open roof, a diving board nailed to a stone saint. White columns, wet trousers and floating buckets.",
"Empty treasure room": ("A round stone room with rows of empty niches, a hole in its thick iron door in the exact shape of a running orc. Broken caskets, a few lost coins and torn velvet.", "dropped torches still burning"),
"Corridor of moustaches": ("A long painted temple corridor where every saint on the walls has a black moustache, tusks and a pig's nose daubed on. Paint buckets, big brushes and marble half columns.", "small golden temple lamps"),
"Torn book room": ("A high library with empty carved shelves, the books stacked up as walls, beds and a chimney. Loose torn pages, patched blankets and tin mugs.", "a fire under the book chimney"),
"Stripped temple roof": "A wide flat stone roof around a great dome, half of its golden plates torn off. Leaning wooden ladders, heaps of golden plates and stone angels.",
"Feast on the altar": ("A long, high marble hall with a huge round coloured window over an altar, which is piled with barrels, melons and dirty plates. Overturned benches and gnawed bones.", "a hundred stolen temple candles"),
"Hut in god's lap": ("A giant domed marble hall with a seated stone god as high as a tower, an orc chief's hide hut built in his lap. Ladders, skulls on poles and golden loot.", "big fire bowls at the god's feet"),
}
C = {
"Sawn golden elephant": ("A golden temple elephant as big as a pony, one of its ears missing, a big saw stuck halfway through its back.", "Only four golden feet are left in a row on the ground, the bent saw beside them.", 1.1),
"Table with box leg": ("A heavy marble table with a broken leg, one corner of it propped up on a small locked iron box.", "The marble table stands level on a short wooden log. The box is gone.", .6),
"Dishwashing priest": ("A handsome catfolk man in a priest's robe and wet apron, his sleeves rolled up, disgusted. He stands at a washtub behind a mountain of dirty dishes.", "He stands beside the washtub with a wide smile, his holy staff in his hand, the wet apron thrown over the dishes.", None),
"Looter among prayer flags": ("A greedy dragonkin man with a bulging sack, sitting in a heap of colourful prayer flags. He scratches the gold off a picture frame with a knife.", "He sits wrapped in the long string of prayer flags from his shoulders to his knees, his hands tied, his face sour.", None),
"Silver firewood": ("A stack of firewood with shining silver bark beside a chopping block, an axe stuck in the block.", "Only the chopping block is left, the axe and some grey splinters in it.", .9),
"Tower of prayer cushions": ("A swaying tower of thick, beautifully embroidered prayer cushions in red, blue and gold, twice as high as a person.", "Only one flat, dirty cushion is left on the ground.", 2.0),
"Idol with three toads": ("A small golden idol with glowing green eyes on a stone block. Three fat toads in goblin hats sit before it, touched by its green light.", "The stone block is bare. Three confused goblin men in the same hats sit before it.", 1.2),
"Ox on a spit": ("A whole ox roasting golden brown on a long spit over a fire, the spit held up by two kneeling stone angels.", "The two stone angels hold a bare spit over grey ashes.", 1.3),
"Goddess with pans": ("A statue of a white marble goddess, golden light streaming from her open hands. Frying pans and wet socks hang all over her.", "The marble goddess stands clean and white, shining with golden light from her head to her feet.", 1.8),
"Goblins on a swing": ("Three laughing green goblin men in iron boots on one long swing between two tall posts, swinging high and kicking out with their boots.", "The long swing hangs quite still between its posts, without a single goblin.", 1.9),
"Goblin choir": ("Three green goblin men in white choir robes on a wooden bench, their mouths wide open, bawling out a war song with raised fists.", "The three goblins sit on the bench with their eyes shut, their heads on each other's shoulders, asleep.", .8),
"Orc with incense burner": ("A laughing, burly green orc woman in a torn priest's robe, swinging a heavy, smoking brass incense burner on a long chain in a wide circle.", "She looks in surprise at the short piece of chain in her hand, the burner in pieces beside her.", None),
"Door with missing gems": ("A closed grey stone door in a white marble frame, three empty holes in the shape of cut gems in it, chisel marks around them.", "The stone door stands wide open in its white frame, three bright gems shining in its holes.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Dishwashing priest": ("A beautiful, slender catfolk woman in a priestess's robe and wet apron, her sleeves rolled up, disgusted. She stands at a washtub behind a mountain of dirty dishes.", "A beautiful, slender catfolk woman in a priestess's robe stands beside a washtub with a wide smile, her holy staff in her hand, the wet apron thrown over the dirty dishes.", None),
 "Looter among prayer flags": ('A greedy, tall dragonkin woman in a leather vest and trousers, with a bulging sack, sitting in a heap of colourful prayer flags. She scratches the gold off a picture frame with a knife.', 'A tall dragonkin woman in a leather vest and trousers sits wrapped in a long string of colourful prayer flags from her shoulders to her knees, her hands tied, her expression sour.', None),
}
