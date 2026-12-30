# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Lightning-struck wood": ("A path through a wood of tall pines, every one of them split and blackened by lightning. Charred stumps and glowing cracks in the bark, under dark storm clouds full of lightning.", "flashes of blue-white lightning", "dark storm clouds full of lightning"),
"Dragon post gate": ("A gate of two huge black wooden posts carved as dragons, their heads meeting high above the way. Iron rings and red cords, under dark storm clouds full of lightning.", "flashes of blue-white lightning", "dark storm clouds full of lightning"),
"Hill of iron rods": ("A bare hill planted with hundreds of iron rods as tall as masts, small blue sparks on their tips. Scorched stones, under dark storm clouds full of lightning.", "blue sparks and flashes of lightning", "dark storm clouds full of lightning"),
"Grove of little hammers": ("Old oak trees with thousands of little iron hammers hanging from their branches on red cords. Gnarled roots and mossy stones, under dark storm clouds full of lightning.", "flashes of blue-white lightning", "dark storm clouds full of lightning"),
"Temple front": ("A tall black wooden temple with roof upon steep roof, a carved dragon head on every gable. Iron-bound doors and fire bowls, under dark storm clouds full of lightning.", "fire bowls and flashes of lightning", "dark storm clouds full of lightning"),
"Rain court": ("A small inner court of black timber where rainwater pours from the mouths of wooden dragons into a long stone basin. Dripping shingles, under dark storm clouds full of lightning.", "lanterns under the eaves", "dark storm clouds full of lightning"),
"Hall of thunder balls": ("A wide timber hall with a wooden track zigzagging down its wall, on which iron balls as big as wagons roll. Thick beams, ropes and pulleys.", "iron lanterns on the beams"),
"Thunder chariot shed": ("A high timber shed around a giant bronze chariot, with harness for two goats as big as elephants. Spare wheels, bronze bells and heaps of hay.", "a faint glow from the bronze"),
"Storm bottle store": ("A narrow room of black timber with shelves up to the roof, full of bottles in which small storms flicker blue and violet. Corks, sealing wax and a ladder.", "the flickering storms in the bottles"),
"Copper passage": ("A long, narrow corridor of black wood with bright copper bands along its walls, small sparks running down them. Copper nails and carved thunderbolts.", "blue sparks on the copper"),
"Hall of the iron hammer": ("A dark timber hall as high as a temple, with an iron hammer as big as a ship standing in it. Carved black pillars, huge chains and offerings of old helmets.", "fire bowls around the hammer"),
"Temple roof in the storm": ("A broad wooden platform high between black dragon gables, under a whirl of dark storm clouds full of lightning. Iron rods, wet shingles and rattling chains.", "flash after flash of lightning", "dark storm clouds full of lightning"),
}
C = {
"Sparking helmet of coins": ("A giant's iron helmet standing upside down, full of gold coins, blue sparks jumping all over it.", "The giant helmet stands there upside down, empty and dark.", .9),
"Drum with a box": ("A big wooden drum on its side with a tear in its hide, a small locked box showing inside.", "The hide hangs from the drum in one loose flap, and the inside is empty.", 1.1),
"Woman struck by lightning": ("A dazed woman in smoking, scorched leather armour, sitting on a stone. Every hair on her head stands on end, and she holds a bent sword.", "She sits there with a wild grin and one fist up, her hair still standing on end.", None),
"Priestess with a knife": ("A grim woman in a black robe, a priestess with lightning painted on her face, sharpening a crooked knife. Beside her lie a wooden yoke and two buckets.", "She sits there furious, the yoke across her shoulders and both wrists roped to it. The buckets are tipped over.", None),
"Crate of bottled lightning": ("A wooden crate of straw with a dozen small green bottles, a tiny bolt of lightning flickering in every one.", "There is nothing but straw left in the crate.", .6),
"Priests' raincoats": ("A wooden coat stand hung with oiled leather raincoats and wide hats, dripping wet.", "The wooden coat stand is bare, a small puddle under it.", 1.9),
"Hammer nobody can lift": ("A silver war hammer with a golden handle and big blue jewels, lying on a block of stone that has cracked under its weight.", "The cracked stone block is bare, with a deep dent in its top.", .9),
"Pilgrims' rain shelter": ("A little wooden roof on four posts with a bench under it, thick blankets and a steaming jug of milk on the bench.", "The blankets lie in a heap on the bench under the little roof, and the jug is upside down.", 2.1),
"Great bronze war horn": ("A bronze war horn as big as a cannon on two wheels, a ball of blue lightning crackling in its mouth. Before it cower two armed temple guards.", "The horn's mouth is black, empty and smoking. The two guards sit dazed on the ground, their hair on end.", 1.5),
"Goat with sparking horns": ("A bronze statue of a goat as big as a horse, bolts of blue lightning shooting from its long horns.", "A copper wire leads from the bronze goat's horns down into the ground, and there are no sparks left.", 1.8, "figure"),
"Storm-calling priest": ("An old man in a black robe, a priest with raised arms. A giant of black storm cloud rises behind him, just opening its glowing eyes.", "He stands alone, looks upwards with a puzzled face and shrugs with empty hands.", 2.3),
"Shield-biting warrior": ("A wild, bearded man in a grey wolf skin, biting the edge of his wooden shield and swinging his fist.", "He sits there quietly with the chewed shield on his knees, looking a little ashamed.", None),
"Door with a hammer bolt": ("A black wooden double door in its frame, held shut by a huge iron bolt shaped like a hammer.", "Both doors stand wide open in the frame, the great bolt lying on the ground.", 2.3),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman struck by lightning": ('A dazed, clean-shaven man in smoking, scorched leather armour, sitting on a stone. Every brown hair on his head stands on end, and he holds a bent sword.', 'He sits there with a wild grin and one fist up, his hair still standing on end.', None),
 "Priestess with a knife": ('A grim man with a shaved head, in a black robe, a priest with lightning painted on his face, sharpening a crooked knife. Beside him lie a wooden yoke and two buckets.', 'He sits there furious, the yoke across his shoulders and both wrists roped to it. The buckets are tipped over.', None),
}
