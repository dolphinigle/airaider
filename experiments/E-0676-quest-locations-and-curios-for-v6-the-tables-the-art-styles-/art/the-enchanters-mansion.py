# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Mansion drive": "The front of a grand mansion of dark stone, with tall lit windows, purple flags and wide steps. A row of golden coaches, clipped bushes and iron lamp posts.",
"Purple staircase hall": ("A high entrance hall with two sweeping marble staircases, purple carpets running down them. Golden banisters, tall vases of purple roses and velvet curtains.", "golden lamps all the way up the stairs"),
"Hall of mirrors": ("A long hall with golden-framed mirrors up to the ceiling on all sides, a faint purple spiral turning in each one. Gilded pillars and crystal candlesticks.", "candles in the crystal candlesticks"),
"Dressing room": ("A bright dressing room with racks of royal robes, wigs on wooden stands and three make-up tables with round mirrors. Hat boxes, folding screens and velvet stools.", "little lamps around the round mirrors"),
"Gallery of crowns": ("A long, dark gallery of glass cases, a golden crown on a velvet cushion in each. Dark wood panels and heavy purple curtains.", "a small lamp in every glass case"),
"Silver tray kitchen": ("A big vaulted kitchen with a hundred identical silver trays laid out in dead straight lines on long tables. Black iron stoves, copper pots and stone sinks.", "the purple fire in the stoves"),
"Music salon": ("A round golden room with tall harps, curved velvet sofas and painted clouds on its ceiling. A white piano, gilded wall panels and flower vases.", "golden wall candles"),
"Purple library": ("A dark oak library two floors high, its shelves full of purple leather books. Rolling ladders, a carved gallery and a spell book as big as a door on its stand.", "purple glass reading lamps"),
"Enchanters' card room": ("A small room with walls of black silk and round card tables covered in green cloth. High-backed velvet chairs, wine glasses and little stacks of gold coins.", "low lamps shaped like dragons"),
"Servants' attic": ("A long, bare attic under a leaking wooden roof, with rows of narrow iron beds and identical uniforms on pegs. Tin buckets under the drips.", "a few cheap candles"),
"Royal dining hall": ("A splendid dining hall with a very long table, its chairs all stolen thrones, of gold, oak, bone and ivory, every one different. Purple tablecloth, silver dishes and marble pillars.", "tall candlesticks along the table"),
"Crystal chandelier hall": ("A round domed hall under a purple crystal chandelier as big as a ship. Threads of light run from it out through every door, between marble pillars and velvet curtains.", "the purple crystal chandelier"),
}
C = {
"King at cards": ("A blank-eyed king with a golden crown and a silver collar, playing cards against himself at a small table heaped high with gold coins.", "He goes on playing against himself with the same blank eyes, nothing but cards left on the table.", None),
"Hollow bust": ("A marble bust of a proud man on a pillar. Through a wide crack in its chest one sees a small locked box inside.", "The chest of the marble bust stands open like a cupboard, and there is nothing inside.", 1.6),
"Exiled noble": ("A proud dragonkin woman in a royal coat with torn-off badges, sitting on a stool and polishing a black boot. She looks up with pleading eyes.", "She sits on the stool as proud as a queen, shining badges on her coat, the black boots kicked over.", None),
"Queen with a mirror": ("A cold, beautiful queen in black velvet and gold, sitting on a stool. She holds a hand mirror in one hand and a glowing purple collar ready in the other.", "She sits there with a measuring tape wound tightly around her wrists, her crown slipped down over her eyes.", None),
"Humming tuning fork": ("A huge tuning fork of glowing white silver, stuck upright in a wooden block, the air trembling around it.", "Only the wooden block is left, with a deep hole in it.", 1.0),
"Locked wardrobe": ("A tall purple wardrobe with a golden lock, so full that silk gowns and fur coats burst out between its bulging doors.", "Both doors of the purple wardrobe stand open, and only empty hangers are left inside.", 1.4),
"Jewelled tortoise": ("A giant tortoise, its whole shell covered with glued-on rubies, emeralds and gold.", "The giant tortoise stretches its neck happily, its shell plain and brown again.", .55),
"Sofa with hot chocolate": ("A broad velvet sofa with soft pillows and blankets. On a little table beside it stand a steaming pot of hot chocolate and a plate of cakes.", "The pot and the plate on the little table are empty, and the pillows and blankets on the sofa are crumpled.", 1.0),
"Guard with too many plates": ("A scowling guard in armour, holding a leaning tower of china plates on both hands, his knees trembling. His spear leans on a stand far out of his reach.", "He sits dazed in a heap of broken plates up to his chest, a soup bowl over his eyes.", None),
"Staring portrait": ("A painting of a haughty woman in black velvet on a wooden easel, burning purple rays shooting out of her painted eyes.", "A thick black stripe of paint covers the painted woman's eyes, and the rays are gone.", 1.6),
"Snapping fox fur": ("A dress stand with a red fox fur around its shoulders that has come alive. Its head darts far out and snaps with sharp teeth.", "The red fur hangs limp around the dress stand, its mouth shut and its glass eyes dull.", 1.5),
"Lady putting on a collar": ("An old woman in purple silk, closing a silver collar around the neck of a big knight with a sword. One of his eyes already glows purple.", "The collar lies open on the ground. The knight rubs his neck, his eyes clear, and the old woman looks the other way.", None),
"Footmen at the door": ("Two tall, blank-eyed footmen in purple tailcoats and silver collars. They lean with their backs against a closed double door of dark wood in its frame.", "The double door is wide open in its frame. The two footmen bow deeply, one on each side of it.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Exiled noble": ('A proud dragonkin man, broad-shouldered, in a royal coat with torn-off badges, sitting on a stool and polishing a black boot. He looks up with pleading eyes.', 'He sits on the stool as proud as a king, shining badges on his coat, the black boots kicked over.', None),
 "Queen with a mirror": ('A cold, handsome king with a short black beard, in black velvet and gold, sitting on a stool. He holds a hand mirror in one hand and a glowing purple collar ready in the other.', 'He sits there with a measuring tape wound tightly around his wrists, his crown slipped down over his eyes.', None),
}
