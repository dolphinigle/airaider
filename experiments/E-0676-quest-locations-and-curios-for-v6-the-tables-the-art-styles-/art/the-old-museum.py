# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Museum front": "The front of a grand old museum of white stone with cracked columns, a fallen gable and two stone lions without heads. Broad steps, broken lamps and weeds.",
"Domed entrance hall": ("A round entrance hall under a cracked dome, with a marble ticket counter and dead palms in brass pots. Dusty columns, velvet ropes and fallen plaster.", "old brass lamps on the counter"),
"Hall of marble heroes": ("A long, bright hall with white marble heroes on high bases, most of them missing a nose, an arm or a head. Grand columns and red velvet benches.", "tall lamps between the heroes"),
"Giant bone hall": ("A very high hall with the skeleton of a dragon in it, as long as a ship, held up by iron posts. Smaller skeletons, glass cases and iron galleries.", "big lamps hanging on chains"),
"Room of strange things": ("A crowded, dark room with tall wooden shelves of masks, fossils, strange hats and odd machines, right up to the ceiling. Stuffed birds and shells in jars.", "a green glass lamp"),
"Armour gallery": ("A long gallery with red walls and suits of steel armour lined up by size, from one fit for a cat to one fit for a giant. Crossed swords and faded banners.", "golden wall lamps"),
"Planet room": ("A round, dark blue room with big painted planets hanging on wires around the sun, a golden lamp. Brass telescopes and curved wooden benches.", "the golden lamp that is the sun"),
"Temple in a hall": ("A plain, wide hall with a whole small temple of yellow stone built up again inside it. Painted pillars, stone cats and wooden packing cases.", "lamps between the temple's pillars"),
"Cellar of bad copies": ("A low brick cellar full of failed plaster copies of famous statues, kings with three ears and lions with silly grins. Dust sheets, straw and wooden crates.", "a bare lamp on a hook"),
"Statue repair workshop": ("A workshop with long shelves of stone noses, hands and ears, and half-mended marble statues on wooden tables. Plaster buckets, clamps and small hammers.", "oil lamps over the wooden tables"),
"Hall of the great wrestler": "A huge hall under a broken glass roof, with a marble giant as high as a house wrestling a marble bull. Cracked columns, curved balconies and creeping ivy.",
"Gargoyles' hall": ("A dark, round hall with a ring of high stone bases, all of them empty, and deep claw marks leading up the walls. Black pillars and broken glass cases.", "blue flames in iron bowls"),
}
C = {
"Coin collection": ("A flat glass case on carved wooden legs, with rows of old gold coins on blue velvet and a strong lock.", "The glass lid stands open, and the blue velvet has only rows of round empty dents.", 1.0),
"Globe with a box": ("A big old globe on a brass stand, its two halves open by a gap, a small locked box showing inside.", "The old globe stands wide open in two halves, and it is empty.", 1.0),
"Bone scholar": ("A big orc man in round glasses before the crooked skeleton of a giant lizard. He holds its last bone in his hand and looks around helplessly.", "He stands beside the finished skeleton with both arms in the air and a beaming smile.", None),
"Crooked curator": ("A dragonkin man in a fine velvet coat, kneeling in a tall, open glass case and dusting it with a sly smile. Beside him lies a sack of stolen golden masks.", "The glass case is locked. He kneels in it like a part of the collection, his hands roped and his face sour.", 1.6),
"Monster's eye in a jar": ("A monster's huge eye, golden and sparkling like a jewel, floating in a round glass jar on an iron stand.", "The glass jar on its stand is empty except for a little cloudy water.", 1.2),
"Shelf of painted pots": ("A wooden shelf full of old clay pots and vases, painted with runners, horses and dancers.", "The wooden shelf is empty except for one broken handle.", 1.4),
"Glowing sword in a case": ("A sword with a golden handle full of rubies, glowing bright blue and floating upright in a tall glass case with three locks.", "The tall glass case stands open, dark and empty.", 1.6),
"Ancient honey pot": ("A glass case with an ancient, painted clay pot in it, full to the edge with shining golden honey.", "The glass case stands open, and the ancient pot is scraped clean.", 1.2),
"Stone guard in pieces": ("A big stone guard in pieces, its growling head, its arms and its legs lying in a heap around its body.", "The stone guard is put together all wrong, its arms where its legs should be and its head upside down.", 1.0),
"Wrestling marble heroes": ("Two living marble heroes locked in a furious wrestling match, rolling over and over, broken stone flying around them.", "The two marble heroes stand side by side and shake hands.", None),
"Dancing music box": ("A golden music box as big as a chest, a little dancer turning in it. The two stone knights beside it raise their heads, their eyes beginning to glow.", "The lid of the golden music box is shut, and the two stone knights stand still with bowed heads.", 1.6),
"Mummy in a coffin": ("A mummy leaning out of a painted, upright coffin, its long bandaged arms grabbing far out.", "The painted coffin stands shut, a long bandage tied around it in a neat bow.", 1.7, "figure"),
"Stuffed mammoth": ("A huge stuffed mammoth with moth holes and glass eyes, wedged between two marble pillars.", "The mammoth between its pillars has a hole as big as a door through its belly, a heap of straw beside it.", 2.3),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Bone scholar": ('An orc woman, tall and strong with a long black braid, in round glasses and a brown jacket, before the crooked skeleton of a giant lizard. She holds its last bone in her hand and looks around helplessly.', 'The orc woman with round glasses and a long black braid stands beside the finished skeleton of a giant lizard, with both arms in the air and a beaming smile.', None),
 "Crooked curator": ('A dragonkin woman in a fine velvet coat and a long skirt, kneeling in a tall, open glass case and dusting it with a sly smile. Beside her lies a sack of stolen golden masks.', 'The glass case is locked. The dragonkin woman in the velvet coat kneels in it like a part of the collection, her hands roped and her face sour.', 1.6),
}
