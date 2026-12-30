# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Paper-wrapped columns": "A dark temple front of black stone with two rows of thick columns, wrapped from top to bottom in fluttering contracts with red seals. Golden doors and bowls of incense.",
"Avenue of golden pens": "A straight avenue between two rows of golden pens as tall as trees, their points stuck in the earth. Black hedges, puddles of ink and marble benches.",
"Contract corridor": ("A tall narrow corridor papered with thousands of yellow contracts, a red seal glowing on every one. Black pillars, golden doors and ladders.", "the glowing red seals"),
"Room of magnifying glasses": ("A round room with magnifying glasses as big as windows on brass arms, showing the tiny letters on its walls enormously large. Brass wheels, stools and dark wood.", "small brass lamps on the arms"),
"Court of the paper tree": "A square temple courtyard with a big black tree, contracts growing on its twigs instead of leaves. Black stone walls, golden rakes and drifts of fallen paper.",
"Paper drying loft": ("A long wooden loft with open shutters, hundreds of sheets of paper drying on lines under its roof. Paper presses, wooden tubs and baskets of rags.", "lanterns on the roof beams"),
"Ink cellar": ("A vaulted stone cellar with three round stone wells, one full of black ink, one of red and one of gold. Buckets on chains, funnels and shelves of bottles.", "the gleam of the golden ink"),
"Hall of brass seals": ("A high hall with brass seals as big as church bells, hanging from its beams on thick red ropes. Vats of red wax, winches and heaps of ribbon.", "the fires under the wax vats"),
"Hall of granted wishes": ("A long black marble hall of golden statues, each one a person hugging what they wished for, a crown, a ship or a huge cake. Black pillars and red velvet ropes.", "golden lamps at the statues' feet"),
"Hall of life candles": ("A dark stone dome with thousands of candles on ledges up to its top, some tall and new, some burnt right down. Hanging wax, iron ladders and snuffers.", "the thousands of candles"),
"Great signing hall": ("A gigantic red hall with a table as long as a ship and a golden inkpot as big as a pond. High black chairs, giant quills and golden devil statues.", "red and gold chandeliers"),
"Altar of the handshake": ("A vast golden temple hall with two giant golden hands shaking on a deal above its altar, under walls covered with contracts. Golden scales, black pillars and incense bowls.", "bowls of golden fire"),
}
C = {
"Guard asleep on scales": ("Golden scales twice as high as a person. A fat, red-skinned devil guard with horns and armour sleeps in the low pan, and the other pan is empty.", "The other pan is weighed down to the ground, and the devil guard dangles high up in the air, wide awake and helpless.", 2.0),
"Paper and ink stand": ("A tall wooden stand with thick rolls of cream-coloured paper and rows of ink bottles in black, red and gold.", "The tall wooden stand is empty except for one little bottle with smoke coming out of it.", 1.5),
"Forger with ten pens": ("A catfolk woman with ten pens stuck in her hair, grinning slyly at a desk as she copies a signature, a heap of forged papers beside her.", "She sits on her chair, wrapped in rope from her shoulders to her knees, with a blot of ink on her sulky face.", None),
"Man bound by a contract": ("A dragonkin man in a white shirt, wrapped tightly in a long paper contract whose glowing golden words bind his arms, straining to get free.", "He stands there with his arms spread wide, laughing, the torn dark contract around his feet.", None),
"Sack on a contract": ("A fat open sack of gold coins on a small table, on top of a glowing contract with an empty line at its foot.", "Only the contract lies on the small table, a cross face of red smoke rising from it.", 1.2),
"Box in the inkpot": ("A brass inkpot as big as a bathtub, full of black ink, the corner of a small locked box sticking out of it.", "The big brass inkpot lies on its side in a black puddle, with nothing in it.", .9),
"Goose with golden quills": ("A big black goose on a nest of torn paper, with shining golden quills in its wings.", "The goose sits on its paper nest and preens its wings, which are all black now.", .9),
"Statue with a diamond pen": ("A golden statue of a smiling devil with horns on a low block, holding out a pen with a diamond as big as an egg.", "The golden devil still smiles and holds out its hand, but two fingers and the pen are missing.", 1.5),
"Bed between life candles": ("A wide soft bed with white pillows, a tall candle glowing warmly at each of its four corners.", "The wide bed is rumpled, and the four candles at its corners have burned down to short stumps.", 1.1),
"Angry wax seal": ("A round seal of glowing red wax, as high as a person, standing in an iron ring and shooting out thick red lightning.", "The wax seal in its iron ring is dark and dull, with a deep crack right through its middle.", 1.2),
"Paper lion": ("A lion folded out of old yellow contracts, as big as a real one, slashing with sharp paper claws.", "Only a soggy heap of yellow paper is left, with one folded ear on top.", 1.1),
"Devil with a trumpet": ("A handsome red-skinned devil in a red suit with small horns, a contract under his arm, blowing a golden trumpet with all his might.", "He sits on the ground with his head in his hands, the contract crumpled and the trumpet lying beside him.", None),
"Giant roll of paper": ("A giant roll of cream-coloured paper lying on its side, thicker than a person is tall, tied with red ribbon.", "The giant paper roll lies there in two pieces, with a wide gap between them.", 1.3),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Forger with ten pens": ("A lean catfolk man in a clerk's waistcoat with ten pens stuck in his tousled hair, grinning slyly at a desk as he copies a signature, a heap of forged papers beside him.", "A lean catfolk man in a clerk's waistcoat, with ten pens stuck in his tousled hair, sits on his chair, wrapped in rope from his shoulders to his knees, with a blot of ink on his sulky face.", None),
 "Man bound by a contract": ('A dragonkin woman in a white blouse and long dark skirt, wrapped tightly in a long paper contract whose glowing golden words bind her arms, straining to get free.', 'A dragonkin woman in a white blouse and long dark skirt stands with her arms spread wide, laughing, the torn dark contract around her feet.', None),
}
