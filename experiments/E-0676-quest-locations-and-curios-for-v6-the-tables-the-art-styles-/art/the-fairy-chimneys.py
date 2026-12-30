# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Valley of pointed rocks": "A dry valley full of tall, thin rocks of pale, pinkish stone with dark pointed caps, like a crowd of giants in hats. Thorny bushes and dry grass.",
"Street of rock houses": "A narrow street between pointed rocks that are houses, with painted doors, crooked little windows and flower pots right up to their tips. Outside stairs and washing lines.",
"Painted pigeon cliff": "A pale cliff with hundreds of small pigeon holes cut into it, each one framed with red and white patterns. Wooden perches and narrow steps in the rock.",
"White rock waves": "A gully of smooth white rock, lying in soft folds like whipped cream. A few dry shrubs in its creases.",
"Apricot roofs": "Flat clay roofs stepping up a hillside, covered with trays of bright orange apricots drying in the air. Short ladders, clay jars and small round chimneys.",
"Little rock vineyard": "Rows of low, crooked vines heavy with grapes between pointed pale rocks. A stone wine press, baskets and many tiny ladders.",
"Ladder chimney": ("The inside of a hollow pale rock, high and narrow. Wooden ladders lead from one little lit room up to the next, with tiny beds, shelves and rugs in them.", "lamps in the little rooms"),
"Shoemakers' cave": ("A cosy cave with thousands of leather shoes on its shelves, from shoes for mice up to shoes for giants. Low workbenches, wooden lasts and rolls of leather.", "small lamps on the workbenches"),
"Carpet makers' cave": ("A round cave with tall wooden looms, one endless red carpet running between them, folded in waves up to the roof. Baskets of wool and spindles.", "coloured glass lamps"),
"Round door tunnels": ("A low underground crossing cut into yellow rock, with three dark round tunnels. A round stone door like a millstone stands beside each one. Clay jars in small niches.", "oil lamps in the niches"),
"Painted star hall": ("A huge hall cut into the rock, with thick pillars and a blue ceiling painted with moons, stars and butterflies. Carved arches, balconies and stone benches.", "rings of oil lamps between the pillars"),
"Tallest fairy chimney": "One enormous pointed rock as high as a mountain, with a hundred lit windows, carved balconies and a golden cap. Winding stairs and little bridges around it.",
}
C = {
"Tiny fairy bank": ("A pointed rock cut into a tiny bank, with little columns, a small door and a barred window. Stacks of gold coins shine behind the bars.", "The little window of the rock bank is open, and the shelves behind it are bare.", 1.0),
"Box in a chimney": ("A little stone house, a small iron treasure box jammed in its chimney. Smoke puffs out of its windows instead.", "The smoke rises straight up out of the free chimney of the little house, and the box is gone.", 1.0),
"Orc sewing tiny shoes": ("A huge orc man hunched at a low bench, sewing a shoe as small as his thumb. A big heap of tiny shoe leather is still to do.", "He stretches his big arms with a happy grin, the needle thrown away and the bench empty.", None),
"Tail in a cupboard": ("A big painted cupboard with its doors closed, a long striped cat's tail sticking out between them.", "A chain holds the cupboard doors nearly shut. The sour face and roped hands of a catfolk man look out through the gap.", 1.2),
"Rock with a crystal cap": ("A thin, tall pale rock with a narrow neck, its pointed cap made of clear pink crystal.", "The thin rock has a flat top, and its crystal cap is gone.", 2.0),
"Trays of dried apricots": ("A wooden rack with ten trays in it, all full of bright orange dried apricots.", "All ten trays in the wooden rack are empty.", 1.0),
"Stamping boots": ("A pair of tall red boots covered with rubies and golden buckles, dancing on a wooden box with nobody in them.", "Only the wooden box is left, full of dents from the heels.", .8),
"Fairy in a bottle": ("A tiny grown woman with golden wings in a tall corked glass bottle, warm healing light shining from her hands. She smiles and knocks on the glass.", "The tiny woman with golden wings sits smiling on the neck of the open bottle, golden sparks floating around her.", .6),
"Troll in a chimney": ("A huge troll guard in armour, seen from behind, struggling with rage, his head stuck fast in the window of a pointed rock. His spiked club lies on the ground.", "The troll hangs limply in the rock window, still stuck, his wrists chained behind his back. The club is gone.", 2.1),
"Rolling stone door": ("A heavy round stone door like a millstone, rolling to and fro by itself, stone chips and dust flying up around it.", "The round stone door stands still, a thick wooden wedge stuck under its edge.", 1.4),
"Pied piper": ("A thin man in a coat half red, half yellow, playing a long pipe. An army of rats with tiny spears marches up around him.", "He bows with his pipe under his arm, and there is not one rat left.", None),
"Redcap with a sickle": ("An ugly old man in a blood-red cap and iron boots, no higher than a person's waist, grinning and slashing low with a big sickle.", "He crouches on the ground with his red cap pulled down over his ears, the sickle lying beside him.", .55),
"Too narrow gap": ("Two fat, pointed pale rocks standing so close together that only a cat could squeeze through between them.", "The two pointed rocks have a gap as wide as a door between them, with rubble at their feet.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Orc sewing tiny shoes": ('An orc woman, tall, strong and beautiful, with a thick black braid, hunched at a low bench and sewing a shoe as small as her thumb. A big heap of tiny shoe leather is still to do.', 'An orc woman with a thick black braid stretches her strong arms with a happy grin, the needle thrown away and the bench empty.', None),
 "Tail in a cupboard": ("A big painted cupboard with its doors closed, a long striped cat's tail sticking out between them.", 'A chain holds the cupboard doors nearly shut. The sour face and roped hands of a catfolk woman look out through the gap.', 1.2),
}
