# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Barred cave mouth": "A giant cave mouth closed with rusty iron bars as thick as trees, only one small gate in them standing open. Bones, chains and claw marks.",
"Clawed tunnel": ("A high rock tunnel with claw marks as deep as a person's arm on its walls. Tufts of fur and fallen stones.", "iron lamps far up"),
"Row of beast gates": ("A long cave with a row of iron gates, the first as small as a door, the last as high as a house. Heavy bolts, feed buckets and hay forks.", "torches between the gates"),
"Giant beast's den": ("A round, low cave den with a bed of broken trees, old bones and heaps of shaggy brown fur. Scratched walls and a cracked stone trough.", "a dim iron lamp"),
"Meat hook cave": ("An icy blue cave where whole oxen hang on iron hooks from the roof, among walls of frost. Icicles, chopping blocks and salt barrels.", "cold lamps on the frosty walls"),
"Beast armour cave": ("A dry cave with iron helmets, leg plates and saddles on its walls, each big enough for an elephant. Ladders, leather straps and oil jars.", "lanterns between the armour"),
"Trampled training cave": ("A wide cave with trampled wooden castles and flattened straw soldiers, a hole in its roof. Splintered posts, giant paw prints and torn flags.", "a broad beam through the roof hole"),
"Beast washing cave": ("A bright cave with a waterfall splashing into a wide pool, among high wooden stands with ladders and soap tubs. Giant brushes, foam and wet ropes.", "many lamps on the wooden stands"),
"Dung cave": ("A steaming brown cave with hills of muck and straw, shovels stuck in them and pale mushrooms growing all over. Wheelbarrows and wooden planks.", "the pale glow of the mushrooms"),
"Pit ledge": ("A broad rock ledge over a round black pit, a dozen huge iron chains hanging down into the dark. Winches, iron rings and scratched stone.", "torches around the pit"),
"Monster gate": ("A cavern with a double iron gate as high as a cathedral, full of dents bulging outwards. Giant bolts, thick chains and fallen rocks.", "iron fire bowls beside the gate"),
"Lair of the biggest beast": ("A gigantic cave with a nest made of whole trees, crushed wagons and a church roof, and one broken chain. Huge bones and clumps of fur.", "glowing red cracks in the rock"),
}
C = {
"Chewed leather knight": ("A life-size stuffed leather knight, a beast's toy, sitting there chewed to rags. Gold coins fall out of a tear in its belly.", "The leather knight sits there flat and floppy, its belly open and empty.", 1.0),
"War hound with a box": ("A shaggy black hound as big as an ox, fast asleep with a small wooden box between its teeth like a bone.", "The shaggy black hound sleeps on with a smile, its mouth empty.", .9),
"Bitten beast feeder": ("A handsome man in a leather apron with torn sleeves and bite marks on his arms, sitting exhausted on an upturned bucket.", "He stands laughing with one foot on the bucket, his arms bandaged, his apron thrown away.", None),
"Beast keeper eating ham": ("An orc woman in a keeper's leather vest, sitting in the straw of an open iron cage and eating a huge ham.", "She sits in the locked cage with a sour face, her shackled hands sticking out between the bars.", 1.7),
"Half-filed beast horn": ("A giant beast's horn, glittering like black crystal, clamped upright in an iron frame. A big file lies beside it.", "The iron frame stands empty, black shavings and the big file beside it.", 1.8),
"Cart of combed fur": ("A wooden cart heaped high with soft clouds of brown and white fur, two giant combs stuck in it.", "The cart is empty except for a few loose hairs.", 1.4),
"Warchief's beast saddle": ("A saddle like a throne on a wooden stand, big enough for an elephant, with golden tusks on its sides.", "The big saddle on its stand has only holes where the golden tusks were.", 1.8),
"Beast with a healing tongue": ("A fat, friendly, shaggy beast as big as a cow, holding out a very long blue tongue that glows softly.", "The fat, shaggy beast lies there smiling, pleased with itself, its long blue tongue rolled in.", 1.3),
"Beast afraid of mice": ("A giant shaggy war beast in spiked armour, trembling with fear on a tiny stool, staring at one small white mouse.", "The beast lies flat on its belly, both paws over its eyes, white mice sitting all over its armour.", 2.4),
"Itchy war beast": ("A shaggy war beast as big as a cart, rolling on its itching back, its heavy hooves kicking wildly in all directions.", "The war beast sleeps on its side with a blissful face, its hooves quite still.", 1.5),
"Keeper at the gate lever": ("A scarred orc man hauling down a tall iron lever. Beside him a monster's huge claws push up a heavy iron gate from below.", "He sits against the foot of the lever with folded arms, shaking his head. The iron gate beside him is shut.", 2.2),
"Chained cave beast": ("A scaly green beast as big as a bull, leaping out on a long iron chain from an iron post, its jaws snapping.", "The scaly green beast lies on the ground, its chain slack, and gnaws on a huge bone.", 1.5),
"Gate with a tree bar": ("A rusty iron gate between two rocks, barred with a whole thick tree trunk.", "The iron gate stands wide open between the rocks, the tree trunk on the ground beside it.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Bitten beast feeder": ('A beautiful human woman with a messy blonde ponytail, in shirt, trousers and leather apron, with torn sleeves and bite marks on her arms, sitting exhausted on an upturned bucket.', 'The human woman with a messy blonde ponytail stands laughing in shirt and trousers with one foot on an upturned bucket, her arms bandaged, her leather apron thrown away.', None),
 "Beast keeper eating ham": ("An orc man, burly and handsome with a shaved head, in a keeper's leather vest and trousers, sitting in the straw of an open iron cage and eating a huge ham.", "The orc man with a shaved head, in a keeper's leather vest and trousers, sits in a locked iron cage with a sour face, his shackled hands sticking out between the bars.", 1.7),
}
