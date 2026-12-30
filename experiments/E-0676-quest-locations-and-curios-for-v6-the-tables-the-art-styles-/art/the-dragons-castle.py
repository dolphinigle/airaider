# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Burned gatehouse": "A great castle gatehouse black with soot, behind a wide moat with a half-burned drawbridge across it. Broken towers, thick chains and a melted portcullis.",
"Knights' camp": "A camp of torn striped tents and broken lances below a high castle wall. Painted shields, cold campfires and a trampled flag.",
"Clawed courtyard": "A castle courtyard between black walls, with a wall broken in and deep claw marks on every tower. Fallen stones, an old well and a crushed wagon.",
"Burned stable": "A long stable with charred wooden stalls, a few roof beams left above it and heaps of old hay. Horseshoes, iron rings and a stone trough.",
"Castle kitchen": ("A large vaulted stone kitchen with a hearth as big as a room, long tables and rows of dented copper pots. Chopping blocks, baskets and hanging hams.", "the fire in the big hearth"),
"Kobold bunk room": ("A low guard room of grey stone with rows of tiny hammocks, three above each other, and little shields beside them. Small spears, tin bowls and gnawed bones.", "small oil lamps between the hammocks"),
"Melted armoury": ("A long stone armoury where swords and shields have melted together on the walls in shining lumps. Sagging iron racks, bent helmets and spilled steel.", "torches between the melted lumps"),
"Clawed tower room": ("A round tower room of grey stone with five long slits torn through its thick wall by one blow of a dragon's claw. A broken bed and a toppled bookcase.", "a dented lantern on a hook"),
"Castle chapel": ("A small high stone chapel with stone knights along its walls and one tall coloured window still whole. Burnt benches, an altar and iron candle stands.", "a few candles on the altar"),
"Catapult wall": "The top of a wide castle wall, with a row of burned catapults behind its stone teeth and green hills below. Heaps of stone balls, ropes and charred wheels.",
"Jousting yard": "A long jousting yard with burned wooden stands on its far side and scorched flags above the king's box. A painted wooden rail and broken lances.",
"Nest in the great hall": "The roofless great hall of a castle, with a giant nest of banners, beams and shields between its tall stone pillars. Broken arches, scorched walls and heaps of armour.",
}
C = {
"Kobolds at dice": ("Three small lizard kobolds sitting around an old drum, excitedly throwing dice for a heap of gold coins.", "The three kobolds sit around the bare drum with long faces, their empty pockets turned out.", .8),
"Fallen chandelier": ("An iron chandelier as wide as a cart, crashed to the ground, a small locked box caught under its arms.", "One side of the iron chandelier is bent up, and there is nothing under it.", .8),
"Squire without a knight": ("An elf man in a squire's red tunic, sitting on a wooden box and sadly hugging a knight's big dented helmet.", "He sits up proudly on the box, the shining helmet on his head and a big smile under it.", None),
"Robber stuck in armour": ("A big orc man in a shining suit of armour far too small for him, his arms and legs sticking out stiffly. A sack of stolen silver lies beside him.", "He stands stiff in the armour with a sour face, his iron gloves locked together by a big padlock.", None),
"Dragon's blood": ("A broken lance standing in a block of stone, glowing red dragon's blood running down it into an upturned helmet.", "The lance is dry, and the helmet below it is empty.", 1.4),
"Knights' saddles": ("A long wooden rail with four fine leather saddles on it, with silver buckles and coloured blankets.", "The long wooden rail is bare.", 1.0),
"Boots with golden spurs": ("A pair of burnt iron boots standing there without their knight, still smoking a little, shining golden spurs on their heels.", "The two burnt iron boots stand there without their spurs.", .45),
"Dragon-toasted lunch": ("A wooden table, burnt black at one end, laid with warm bread and golden melted cheese in long strings, apples and jugs.", "Only crumbs and strings of cheese are left on the half-burnt table.", .85),
"Drake snoring fire": ("A small red dragon, asleep beside a rack of little spears. It snores flames onto them, and the first two are already on fire.", "The small red dragon sleeps on beside a burnt black rack, a heap of ashes under it instead of spears.", 1.0),
"Bursting bread oven": ("A round brick oven stuffed with far too much swelling dough, red-hot bricks and burning loaves shooting out of it.", "The dough hangs out of the oven door, flat and tired, and the bricks lie still.", 1.5),
"Kobold with a claw file": ("A small lizard kobold sitting before a big red drake, a dragon as big as a horse, and filing its claws as sharp as knives.", "The drake stares sadly at its round, blunt claws. The kobold holds up its file with pride.", 1.3),
"Kobold with fishing rod": ("A giggling little lizard kobold on a heap of stones, swinging a long fishing rod with a big, sharp iron hook.", "The kobold sits on the stones and happily gnaws a thick sausage off its own hook.", 1.5),
"Fallen roof beams": ("A high heap of charred roof beams and broken tiles between two stumps of wall, wedged together and smoking.", "The charred beams lie in two heaps, with a clear path between them.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Squire without a knight": ("An elf woman with a long blonde braid, in a squire's red tunic and trousers, sitting on a wooden box and sadly hugging a knight's big dented helmet.", "An elf woman in a squire's red tunic sits up proudly on a wooden box, a shining helmet on her head, a long blonde braid and a big smile under it.", None),
 "Robber stuck in armour": ('A tall, strong orc woman with a black ponytail, in a shining suit of armour far too small for her, her arms and legs sticking out stiffly. A sack of stolen silver lies beside her.', 'A tall, strong orc woman with a black ponytail stands stiff in a tight suit of armour with a sour face, her iron gloves locked together by a big padlock.', None),
}
