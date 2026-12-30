# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"White mine mouth": "A square tunnel mouth in a snow-white hillside of salt, a heavy timber frame around it and rails leading out. Tipped carts, heaps of salt and coils of chain.",
"Salt cart tunnel": ("A long tunnel cut through white salt, a row of wooden rail carts heaped with salt on its rails. Thick wooden props, shovels and hanging chains.", "lanterns on the wooden props"),
"White stair shaft": ("A deep square shaft with a wide staircase cut out of its white salt walls, turning down and down. Rope railings, wooden beams and salt sacks.", "lamps in the salt walls"),
"Pickaxe room": ("A narrow room cut into rock, with hundreds of pickaxes chained up in rows on its walls, behind a barred window. Iron rings, padlocks and leather gloves.", "one miner's lantern"),
"Salt pillar hall": ("A low, very wide hall where square pillars of grey salt as thick as houses hold up the roof. Wooden ladders, broken salt and forgotten baskets.", "small lanterns on the pillars"),
"Salt boiling hall": ("A smoky brick hall with huge flat iron pans of salt water steaming over fires, long wooden rakes beside them. White crusts, firewood and heaps of fresh salt.", "the fires under the iron pans"),
"Homesick carvings": ("A quiet tunnel of white salt, its wall carved all over with little houses, trees and smiling faces. Worn chisels, tin cups and dried flowers.", "candle stubs before the carvings"),
"Green salt lake": ("A still green lake in a cave of white salt, with sparkling salt crystals all over its shore and a small sunken boat. White dripstones and a rotten landing.", "lanterns on the old landing"),
"Salt lamp cave": ("A round salt cave with hundreds of carved lamps of pink salt on its ledges, each glowing softly from a candle inside. Pink crystals and smooth pillars.", "the glowing salt lamps"),
"Salt mountain hall": ("A high round hall with a mountain of loose white salt in it, plank paths leading up in zigzags to its top. Wheelbarrows, shovels and rope lifts.", "lanterns along the plank paths"),
"Great salt church": ("An underground church carved out of pure white salt, with salt saints, salt stairs and glittering salt chandeliers. Tall arches, carved pillars and a salt altar.", "candles in the salt chandeliers"),
"Great lift shaft": ("A round shaft in white salt, as wide as a market square, with a wooden wheel as high as a house and cage lifts on chains. Beams, pulleys and salt sacks.", "lanterns on the cage lifts"),
}
C = {
"Runaway in the salt": ("A small wooden mine cart heaped with white salt. A frightened catfolk woman hides in it, only her eyes, cat ears and fingertips looking out of the salt.", "A catfolk woman in ragged clothes stands in the cart with a wide smile, shaking the salt out of her hair.", .9),
"Saboteur": ("An elf man in black clothes, kneeling at a thick wooden roof prop and secretly sawing it through.", "He sits roped to the wooden prop by his chest and wrists, looking up with a very worried face.", 1.7),
"Pony with money bags": ("A shaggy white mine pony with two leather saddlebags, so full that gold coins stick out of them.", "The pony stands there with closed eyes and a happy face. The saddlebags are gone.", .9),
"Box in salt crystals": ("A thick cluster of big white salt crystals, waist-high, grown around a small locked wooden box.", "The white crystals stand around a square hole, and the box is gone.", .6),
"Blue star salt": ("A white salt boulder with star-shaped blue crystals growing out of it, each as big as a hand, sparkling.", "The white boulder is bare, with small holes where the stars were.", .9),
"Trough of salted hams": ("A long wooden trough on four legs, full of white salt, with big hams sticking out of it.", "Only salt is left in the wooden trough, with holes in the shape of hams.", .8),
"Rude salt statue": ("A white salt statue of a very fat man with a huge nose and a whip, a real golden chain around its neck.", "The fat salt statue has a neck as thin as a carrot, and the golden chain is gone.", 1.2),
"Warm bench of salt": ("A bench cut from one block of pink salt, warm and glowing from the little lamps that burn inside it.", "The little lamps have burned out, and the bench of salt is dark and dull.", .6),
"Rebel thralls' leader": ("A strong, grey-haired orc woman in rags, a broken shackle on her wrist, trampling a slavers' flag with a whip on it and lifting her pickaxe high.", "She stands on an upturned mine cart, shouting and laughing, a torn piece of the flag in her raised fist.", None),
"Breaking mine props": ("A mine frame of thick wooden beams, bending and breaking with flying splinters, heavy blocks of salt crashing down from it.", "The wooden frame stands firm on two new beams, all the salt blocks tight in the roof.", 2.0),
"Overseer's high chair": ("A stern overseer with a whip, sitting on a wooden chair with legs as long as a person, a silver whistle already at his lips.", "He clings to the seat of the high chair with both arms. The silver whistle lies on the ground below him.", 1.9),
"Miner mad with thirst": ("A ragged miner with cracked lips and wild eyes, an iron ring on his ankle, swinging his pickaxe in a wide stroke.", "He sits on the ground with a peaceful smile, a full cup in his hands, the pickaxe beside him.", None),
"Wall of salt blocks": ("A high wall of big white salt blocks, stacked tightly between two wooden props.", "The salt wall has a hole in it, big enough to walk through.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Runaway in the salt": ('A small wooden mine cart heaped with white salt. A frightened catfolk man hides in it, only his eyes, cat ears and fingertips looking out of the salt.', 'A catfolk man, lean and handsome, in a ragged shirt and trousers, stands in the cart with a wide smile, shaking the salt out of his shaggy hair.', 0.9),
 "Saboteur": ('An elf woman in black clothes, slim, with a long dark braid, kneeling at a thick wooden roof prop and secretly sawing it through.', 'An elf woman in black clothes, with a long dark braid, sits roped to the wooden prop by her chest and wrists, looking up with a very worried face.', 1.7),
}
