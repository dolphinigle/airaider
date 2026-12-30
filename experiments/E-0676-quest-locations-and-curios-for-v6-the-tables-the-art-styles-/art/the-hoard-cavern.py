# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Scorched cave mouth": "A huge cave mouth of black, melted rock, with heaps of burned shields and broken spears. Claw marks, charred bones and a few lost gold coins.",
"Tunnel of empty armour": ("A long tunnel of grey rock with hundreds of empty suits of steel armour leaning against both walls. Old banners, helmets and rusty swords.", "torches held by the empty iron gloves"),
"Kobold sorting cave": ("A low cave full of little shelves and baskets, with stolen cups, spoons and candlesticks sorted by size. Tiny ladders, small stools and brass scales.", "candles in stolen candlesticks"),
"Hall of statues": ("A wide cave where stolen statues of kings and heroes stand in rows, in marble, bronze and gold. Broken bases, ropes and wooden rollers.", "fire bowls between the statues"),
"Golden stream": ("A cave with an underground stream so full of gold coins that its water shines yellow. Smooth rocks, small waterfalls and stranded golden cups.", "the golden shine of the stream"),
"Heap of thrones": ("A round cave of brown rock with the thrones of twenty kings thrown on one heap up to its roof. Gold, carved wood, ivory and torn velvet.", "torches on the cave walls"),
"Purple crystal crack": ("A narrow, very high crack in dark rock, its walls covered with big purple crystals. Broken crystals, small pools and dripping water.", "the purple glow of the crystals"),
"Dragon's bath": ("A cave with a steaming round pool with a golden rim, and scrubbing brushes as big as brooms beside it. Heaps of towels, buckets and giant soap.", "golden lamps around the pool"),
"Stolen paintings cave": ("A cave with huge paintings of landscapes and ships in golden frames leaning against its walls, one before the other. Rolled carpets and easels.", "golden candle stands"),
"Melted gold cave": ("A cave whose walls are covered with melted gold that has run down and set in thick drips. Half-melted crowns and cups stick out of it.", "a few fires, shining on the gold"),
"Cave of crowns": ("A high round cave of black rock with ledges cut into its walls all the way up, and jewelled crowns standing on every ledge. Velvet cushions and narrow ladders.", "a candle beside every crown"),
"Dragon's hoard": ("A vast cavern with hills of gold coins, and among them a hollow shaped like a sleeping dragon. Crowns, golden armour, chests and jewelled swords.", "fire bowls, shining on the gold"),
}
C = {
"Kobold coin counter": ("A little table piled up with high towers of gold coins. A tiny lizard kobold with round glasses and a feather pen bends over a thick book behind them.", "The kobold bends over its book with its nose on the page. The towers of coins are gone.", .9),
"Stone king with a box": ("A stone statue of a bearded king with a crown, holding a small iron box tightly in both hands.", "The stone king holds out two hands without fingers, and the box is gone.", 1.3),
"Man turned to gold": ("A wolfkin man, a warrior turned into solid, shining gold. Only one hand is still alive and waves for help.", "He stands there alive and laughing, with thin flakes of gold around his feet.", None),
"Thief with three crowns": ("An elf man in dark clothes, kneeling with three crowns on his head and filling his own boots with gold coins.", "He kneels there barefoot and sour, a thick golden chain wound around his chest and wrists, the crowns still on his head.", None),
"Dragon's handkerchief": ("A fiery red silk handkerchief as big as a sail with a lace edge, hung on a wooden frame and glittering all over with gold dust.", "The wooden frame is bare.", 1.6),
"Kings' cloaks": ("A long wooden clothes rack with splendid kings' cloaks of red and blue velvet, trimmed with white fur.", "The long wooden clothes rack is empty.", 1.1),
"Crown on a skull": ("A king's skull on a stone pillar, with glowing green eyes and a golden crown full of jewels.", "The skull sits on its pillar without the crown, its eyes dark.", 1.2),
"Throne with hot water bottles": ("A wide red velvet throne, heaped with fat steaming hot water bottles, pillows and a soft fur cloak.", "The bottles lie flat and cold on the rumpled velvet of the throne.", 1.2),
"Drake in the dinner bowl": ("A fat green drake, a small dragon asleep on its back in a golden bowl as big as a bathtub, its belly round, gnawed bones all around.", "The drake snores in the golden bowl with red cheeks, its snout tied shut with a big white napkin.", .9),
"Dancing swords": ("Five enchanted swords in a row, whirling on their points with blue sparks and slashing in all directions.", "The five swords lie still in a heap on the ground.", 1.2),
"Shouting harp": ("A golden harp with a woman's head, her eyes angry and her mouth wide open, shouting at the top of her voice. Its strings shake.", "The golden woman smiles with her eyes and her mouth closed, and the strings of the harp are still.", 1.2),
"Chest that bites": ("A wooden treasure chest come to life, leaping forward with long sharp teeth in its open lid and a thick red tongue.", "Two leather belts hold the lid of the chest shut, the tip of the red tongue hanging out.", .8, "figure"),
"Golden barred gate": ("A gate of thick golden bars with a heavy lock, between two stone posts.", "The golden bars are bent wide apart, with an opening big enough to walk through.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man turned to gold": ('A wolfkin woman, a tall, athletic warrior in armour, turned into solid, shining gold. Only one hand is still alive and waves for help.', 'A wolfkin woman, a tall, athletic warrior in armour, stands there alive and laughing, with thin flakes of gold around her feet.', None),
 "Thief with three crowns": ('An elf woman with a long black braid, in dark clothes, kneeling with three crowns on her head and filling her own boots with gold coins.', 'An elf woman with a long black braid, in dark clothes, kneels barefoot and sour, a thick golden chain wound around her chest and wrists, three crowns still on her head.', None),
}
